// Fork: see FrameCadence.h.

#include "fork/FrameCadence.h"

#include <QCoreApplication>
#include <QtQml/qqml.h>

#include <algorithm>

namespace {

// Registered the way the application registers its own types, but from here,
// so that no file of OpenNOW has to know about this one.
void registerFrameCadence()
{
    qmlRegisterType<ForkFrameCadence>("OpenNOW", 1, 0, "FrameCadence");
}

} // namespace

Q_COREAPP_STARTUP_FUNCTION(registerFrameCadence)

ForkFrameCadence::ForkFrameCadence(QObject *parent)
    : QObject(parent)
{
    m_clock.start();
    m_probe.setTimerType(Qt::PreciseTimer);
    m_probe.setInterval(ProbeMs);
    connect(&m_probe, &QTimer::timeout, this, [this] { tick(nowMs()); });
}

QObject *ForkFrameCadence::source() const
{
    return m_source;
}

void ForkFrameCadence::setSource(QObject *source)
{
    if (m_source == source) return;
    if (m_connection) disconnect(m_connection);
    m_connection = {};
    m_source = source;
    m_lastMs = -1;
    // By name: any object with this signal will do, which keeps this file
    // free of the stream runtime's header.
    if (source && source->metaObject()->indexOfSignal("frameAvailable()") >= 0)
        m_connection = connect(source, SIGNAL(frameAvailable()), this, SLOT(frame()));
    emit sourceChanged();
}

int ForkFrameCadence::hitchMs() const
{
    return m_hitchMs;
}

void ForkFrameCadence::setHitchMs(int hitchMs)
{
    hitchMs = std::clamp(hitchMs, 10, 10'000);
    if (m_hitchMs == hitchMs) return;
    m_hitchMs = hitchMs;
    emit hitchMsChanged();
}

bool ForkFrameCadence::probing() const
{
    return m_probe.isActive();
}

void ForkFrameCadence::setProbing(bool probing)
{
    if (m_probe.isActive() == probing) return;
    // What the interface did before, or does once nobody looks, is unknown.
    m_lastTickMs = probing ? nowMs() : -1;
    m_stuckMs = 0;
    if (probing)
        m_probe.start();
    else
        m_probe.stop();
    emit probingChanged();
}

double ForkFrameCadence::nowMs() const
{
    return static_cast<double>(m_clock.nsecsElapsed()) / 1'000'000.0;
}

void ForkFrameCadence::restart()
{
    m_lastMs = -1;
    m_stuckMs = 0;
}

QVariantList ForkFrameCadence::take()
{
    QVariantList taken;
    taken.reserve(m_pending.size());
    for (const auto &hitch : std::as_const(m_pending))
        taken.append(QVariant(QVariantList{hitch.atMs, hitch.gapMs, hitch.stuckMs}));
    m_pending.clear();
    return taken;
}

void ForkFrameCadence::observe(double atMs)
{
    if (m_lastMs >= 0 && atMs - m_lastMs >= m_hitchMs && m_pending.size() < MaximumPending) {
        const double gapMs = atMs - m_lastMs;
        // An interface that was stuck until this very image has not been
        // seen running again yet: that silence counts as well.
        const double open = m_lastTickMs >= 0 && atMs - m_lastTickMs >= StuckMs
            ? atMs - std::max(m_lastTickMs, m_lastMs) : 0;
        m_pending.append({atMs, gapMs, std::clamp(m_stuckMs + open, 0.0, gapMs)});
    }
    m_lastMs = atMs;
    m_stuckMs = 0;
}

void ForkFrameCadence::tick(double atMs)
{
    // Only what came after the last image belongs to the gap that is open.
    if (m_lastTickMs >= 0 && m_lastMs >= 0 && atMs - m_lastTickMs >= StuckMs)
        m_stuckMs += std::max(0.0, atMs - std::max(m_lastTickMs, m_lastMs));
    m_lastTickMs = atMs;
}

void ForkFrameCadence::frame()
{
    observe(nowMs());
}
