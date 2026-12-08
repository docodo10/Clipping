// Fork: times the images of the stream as they reach the interface.
//
// A new image normally arrives every few milliseconds. When none comes for a
// while the picture stands still: that is what a player calls a hiccup. This
// object notes every such standstill with the moment it ended, so the black
// box (qml/fork/SessionBlackBox.qml) can ask what the network did then.
//
// It listens to the `frameAvailable()` signal of whatever object it is given
// (the stream runtime in the application), on the interface thread, and does
// nothing else for an image than read a clock.
//
// The stream runtime also sends that signal to ask for a repaint without a
// new image: when a stream starts, when it stops, and for a screenshot. This
// object cannot tell them apart; whoever reads it leaves out the moments
// where they are (see `warmupMs` and `closingMs` in SessionBlackBox.qml).
//
// While `probing` it also looks, every 10 ms, whether the interface thread
// still runs. A thread that stayed silent for 35 ms was stuck, and no image
// can be shown meanwhile whatever the network does. Every standstill comes
// with how much of it the interface was stuck, so that a busy computer is
// not taken for a late network. OpenNOW times its interface the same way for
// its log (StreamVideoItem.cpp, "gui-stall").

#pragma once

#include <QElapsedTimer>
#include <QList>
#include <QObject>
#include <QPointer>
#include <QTimer>
#include <QVariantList>

// Not `final`: QML derives from the types it creates.
class ForkFrameCadence : public QObject
{
    Q_OBJECT
    Q_PROPERTY(QObject *source READ source WRITE setSource NOTIFY sourceChanged)
    // A gap between two images counts as a standstill from this length on.
    Q_PROPERTY(int hitchMs READ hitchMs WRITE setHitchMs NOTIFY hitchMsChanged)
    // Whether the interface thread is timed as well.
    Q_PROPERTY(bool probing READ probing WRITE setProbing NOTIFY probingChanged)

public:
    // What `take()` hands over at most: more standstills than this between
    // two calls means the stream is broken, not that it hiccups.
    static constexpr qsizetype MaximumPending = 64;
    // How often the interface thread is looked at, and the silence from
    // which it counts as stuck: what OpenNOW uses for its own probe.
    static constexpr int ProbeMs = 10;
    static constexpr int StuckMs = 35;

    explicit ForkFrameCadence(QObject *parent = nullptr);

    [[nodiscard]] QObject *source() const;
    void setSource(QObject *source);
    [[nodiscard]] int hitchMs() const;
    void setHitchMs(int hitchMs);
    [[nodiscard]] bool probing() const;
    void setProbing(bool probing);

    // The clock the standstills are timed with, in milliseconds.
    Q_INVOKABLE double nowMs() const;
    // Forgets the last image, so that a pause is not taken for a standstill.
    Q_INVOKABLE void restart();
    // The standstills noted since the last call, oldest first, each as
    // [the moment it ended, how long it lasted, how much of it the interface
    // was stuck], in milliseconds.
    Q_INVOKABLE QVariantList take();
    // An image arrived at `atMs` on the clock above.
    Q_INVOKABLE void observe(double atMs);
    // The interface thread ran at `atMs`.
    Q_INVOKABLE void tick(double atMs);

public slots:
    void frame();

signals:
    void sourceChanged();
    void hitchMsChanged();
    void probingChanged();

private:
    struct Hitch
    {
        double atMs = 0;
        double gapMs = 0;
        double stuckMs = 0;
    };

    QPointer<QObject> m_source;
    QMetaObject::Connection m_connection;
    QElapsedTimer m_clock;
    int m_hitchMs = 50;
    double m_lastMs = -1;
    QTimer m_probe;
    double m_lastTickMs = -1;
    // How long the interface was stuck since the last image.
    double m_stuckMs = 0;
    QList<Hitch> m_pending;
};
