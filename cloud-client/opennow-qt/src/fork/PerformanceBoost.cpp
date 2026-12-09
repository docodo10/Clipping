// Fork: see PerformanceBoost.h.

#include "fork/PerformanceBoost.h"

#include <QCoreApplication>
#include <QDir>
#include <QSettings>
#include <QStandardPaths>
#include <QStringList>
#include <QtQml/qqml.h>

#ifdef Q_OS_WIN
#include <qt_windows.h>
#endif

namespace {

// Registered the way the application registers its own types, but from here,
// so that no file of OpenNOW has to know about this one.
void registerPerformanceBoost()
{
    qmlRegisterType<ForkPerformanceBoost>("OpenNOW", 1, 0, "PerformanceBoost");
}

QString choicesFile()
{
    return QDir(QStandardPaths::writableLocation(QStandardPaths::AppDataLocation))
        .filePath(QStringLiteral("fork-performance.ini"));
}

const QString highPriorityKey = QStringLiteral("performance/highPriority");
const QString instantImagesKey = QStringLiteral("performance/instantImages");

#ifdef Q_OS_WIN

// Older Windows kits do not name the timer part of the power saving.
#ifndef PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION
#define PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION 0x4
#endif

// Tells Windows whether it decides by itself to slow this process down to
// save power (`managed`), or never does: full speed for its threads, and its
// precise timers kept even when its window is hidden.
bool setPowerSaving(bool managed)
{
    PROCESS_POWER_THROTTLING_STATE state{};
    state.Version = PROCESS_POWER_THROTTLING_CURRENT_VERSION;
    state.ControlMask = managed ? 0
        : PROCESS_POWER_THROTTLING_EXECUTION_SPEED | PROCESS_POWER_THROTTLING_IGNORE_TIMER_RESOLUTION;
    state.StateMask = 0;
    if (SetProcessInformation(GetCurrentProcess(), ProcessPowerThrottling, &state, sizeof(state)))
        return true;
    if (managed) return false;
    // Windows 10 does not know the timer part and refuses the whole request.
    state.ControlMask = PROCESS_POWER_THROTTLING_EXECUTION_SPEED;
    return SetProcessInformation(GetCurrentProcess(), ProcessPowerThrottling, &state, sizeof(state));
}

// The order in which the graphics card serves the programs
// (D3DKMT_SCHEDULINGPRIORITYCLASS). The two calls live in gdi32.dll and are
// looked up by name, so that no header of the driver kit is needed.
constexpr int GraphicsNormal = 2;
constexpr int GraphicsHigh = 4;

struct GraphicsKernel
{
    using Get = LONG (WINAPI *)(HANDLE, int *);
    using Set = LONG (WINAPI *)(HANDLE, int);
    Get get = nullptr;
    Set set = nullptr;

    GraphicsKernel()
    {
        const HMODULE gdi = LoadLibraryExW(L"gdi32.dll", nullptr, LOAD_LIBRARY_SEARCH_SYSTEM32);
        if (!gdi) return;
        get = reinterpret_cast<Get>(reinterpret_cast<void *>(
            GetProcAddress(gdi, "D3DKMTGetProcessSchedulingPriorityClass")));
        set = reinterpret_cast<Set>(reinterpret_cast<void *>(
            GetProcAddress(gdi, "D3DKMTSetProcessSchedulingPriorityClass")));
    }
};

const GraphicsKernel &graphicsKernel()
{
    static const GraphicsKernel kernel;
    return kernel;
}

bool belowHigh(DWORD priorityClass)
{
    return priorityClass == IDLE_PRIORITY_CLASS || priorityClass == BELOW_NORMAL_PRIORITY_CLASS
        || priorityClass == NORMAL_PRIORITY_CLASS || priorityClass == ABOVE_NORMAL_PRIORITY_CLASS;
}

#endif // Q_OS_WIN

} // namespace

Q_COREAPP_STARTUP_FUNCTION(registerPerformanceBoost)

std::atomic_bool ForkPerformanceBoost::s_instantImages{false};

ForkPerformanceBoost::ForkPerformanceBoost(QObject *parent)
    : QObject(parent)
{
}

ForkPerformanceBoost::~ForkPerformanceBoost()
{
    if (m_raised) restore();
}

bool ForkPerformanceBoost::remembered() const
{
    return m_remembered;
}

void ForkPerformanceBoost::setRemembered(bool remembered)
{
    if (m_remembered == remembered) return;
    m_remembered = remembered;
    if (m_remembered) load();
    emit rememberedChanged();
}

bool ForkPerformanceBoost::highPriority() const
{
    return m_highPriority;
}

void ForkPerformanceBoost::setHighPriority(bool highPriority)
{
    if (m_highPriority == highPriority) return;
    m_highPriority = highPriority;
    store(highPriorityKey, highPriority);
    apply();
    emit highPriorityChanged();
}

bool ForkPerformanceBoost::instantImages() const
{
    return m_instantImages;
}

void ForkPerformanceBoost::setInstantImages(bool instantImages)
{
    if (m_instantImages == instantImages) return;
    m_instantImages = instantImages;
    s_instantImages.store(instantImages && available(), std::memory_order_relaxed);
    store(instantImagesKey, instantImages);
    emit instantImagesChanged();
}

bool ForkPerformanceBoost::playing() const
{
    return m_playing;
}

void ForkPerformanceBoost::setPlaying(bool playing)
{
    if (m_playing == playing) return;
    m_playing = playing;
    apply();
    emit playingChanged();
}

bool ForkPerformanceBoost::available() const
{
#ifdef Q_OS_WIN
    return true;
#else
    return false;
#endif
}

bool ForkPerformanceBoost::raised() const
{
    return m_raised;
}

QString ForkPerformanceBoost::outcome() const
{
    return m_outcome;
}

void ForkPerformanceBoost::load()
{
    const QSettings file(choicesFile(), QSettings::IniFormat);
    setHighPriority(file.value(highPriorityKey, false).toBool());
    setInstantImages(file.value(instantImagesKey, false).toBool());
}

void ForkPerformanceBoost::store(const QString &key, bool value) const
{
    if (!m_remembered) return;
    QSettings file(choicesFile(), QSettings::IniFormat);
    if (file.value(key, false).toBool() != value) file.setValue(key, value);
}

void ForkPerformanceBoost::apply()
{
    const bool wanted = m_highPriority && m_playing && available();
    if (wanted == m_raised) return;
    if (wanted) raise();
    else restore();
    emit raisedChanged();
}

void ForkPerformanceBoost::raise()
{
    m_raised = true;
#ifdef Q_OS_WIN
    const HANDLE self = GetCurrentProcess();
    m_previousClass = GetPriorityClass(self);
    // A process its owner already set higher is left where it is.
    m_classRaised = belowHigh(m_previousClass) && SetPriorityClass(self, HIGH_PRIORITY_CLASS);
    m_powerRaised = setPowerSaving(false);
    const auto &graphics = graphicsKernel();
    int current = GraphicsNormal;
    m_graphicsRaised = graphics.get && graphics.set && graphics.get(self, &current) >= 0
        && current < GraphicsHigh && graphics.set(self, GraphicsHigh) >= 0;
    m_previousGraphics = current;
#endif
    m_outcome = QStringLiteral("priority=%1 power=%2 graphics=%3")
        .arg(int(m_classRaised)).arg(int(m_powerRaised)).arg(int(m_graphicsRaised));
    qInfo("Fork performance boost on: %s", qPrintable(m_outcome));
}

void ForkPerformanceBoost::restore()
{
    m_raised = false;
#ifdef Q_OS_WIN
    const HANDLE self = GetCurrentProcess();
    // Only what was raised here, and only while it still is what was set.
    if (m_classRaised && GetPriorityClass(self) == HIGH_PRIORITY_CLASS)
        SetPriorityClass(self, m_previousClass);
    if (m_powerRaised) setPowerSaving(true);
    if (m_graphicsRaised) graphicsKernel().set(self, m_previousGraphics);
#endif
    m_classRaised = false;
    m_powerRaised = false;
    m_graphicsRaised = false;
    qInfo("Fork performance boost off");
}

bool ForkPerformanceBoost::selfTest(QString *report)
{
    QStringList lines;
    bool passed = true;
    const auto check = [&](const QString &what, bool good) {
        lines.append(QStringLiteral("%1: %2").arg(what, good ? QStringLiteral("ok") : QStringLiteral("FAILED")));
        passed = passed && good;
    };
    ForkPerformanceBoost boost;
    check(QStringLiteral("starts off"), !boost.raised() && !boost.highPriority() && !boost.instantImages());
    boost.setHighPriority(true);
    check(QStringLiteral("stays off outside a game"), !boost.raised());
#ifdef Q_OS_WIN
    const HANDLE self = GetCurrentProcess();
    const DWORD before = GetPriorityClass(self);
    int graphicsBefore = -1;
    const auto &graphics = graphicsKernel();
    const bool graphicsRead = graphics.get && graphics.get(self, &graphicsBefore) >= 0;
    lines.append(QStringLiteral("before: class=0x%1 graphics=%2")
        .arg(before, 0, 16).arg(graphicsRead ? graphicsBefore : -1));

    boost.setPlaying(true);
    lines.append(QStringLiteral("during: %1").arg(boost.outcome()));
    check(QStringLiteral("raised in a game"), boost.raised());
    if (belowHigh(before)) {
        check(QStringLiteral("process priority is high"),
            boost.m_classRaised && GetPriorityClass(self) == HIGH_PRIORITY_CLASS);
    }
    check(QStringLiteral("power saving is off"), boost.m_powerRaised);
    int graphicsDuring = -1;
    if (graphicsRead && graphics.get(self, &graphicsDuring) >= 0 && boost.m_graphicsRaised)
        check(QStringLiteral("graphics priority is high"), graphicsDuring == GraphicsHigh);
    else
        lines.append(QStringLiteral("graphics priority: not offered by this machine"));

    boost.setPlaying(false);
    check(QStringLiteral("lowered after the game"), !boost.raised());
    check(QStringLiteral("process priority is back"), GetPriorityClass(self) == before);
    int graphicsAfter = -1;
    if (graphicsRead && graphics.get(self, &graphicsAfter) >= 0)
        check(QStringLiteral("graphics priority is back"), graphicsAfter == graphicsBefore);

    // Turning the choice off in the middle of a game lowers at once too.
    boost.setPlaying(true);
    boost.setHighPriority(false);
    check(QStringLiteral("lowered when turned off in a game"),
        !boost.raised() && GetPriorityClass(self) == before);
#else
    boost.setPlaying(true);
    check(QStringLiteral("never raised outside Windows"), !boost.raised() && !boost.available());
#endif
    boost.setInstantImages(true);
    check(QStringLiteral("instant images follow the choice"), presentsAtOnce() == boost.available());
    boost.setInstantImages(false);
    check(QStringLiteral("instant images turn off"), !presentsAtOnce());
    if (report) *report = lines.join(QLatin1Char('\n'));
    return passed;
}
