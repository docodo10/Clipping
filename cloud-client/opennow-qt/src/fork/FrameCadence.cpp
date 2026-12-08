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

double ForkFrameCadence::nowMs() const
{
    return static_cast<double>(m_clock.nsecsElapsed()) / 1'000'000.0;
}

void ForkFrameCadence::restart()
{
    m_lastMs = -1;
}

QVariantList ForkFrameCadence::take()
{
    QVariantList taken;
    taken.reserve(m_pending.size());
    for (const auto &hitch : std::as_const(m_pending))
        taken.append(QVariant(QVariantList{hitch.atMs, hitch.gapMs}));
    m_pending.clear();
    return taken;
}

void ForkFrameCadence::observe(double atMs)
{
    if (m_lastMs >= 0 && atMs - m_lastMs >= m_hitchMs && m_pending.size() < MaximumPending)
        m_pending.append({atMs, atMs - m_lastMs});
    m_lastMs = atMs;
}

void ForkFrameCadence::frame()
{
    observe(nowMs());
}
