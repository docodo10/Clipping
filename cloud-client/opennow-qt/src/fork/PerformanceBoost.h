// Fork: two things this fork does for the speed of a game on this computer.
//
// `highPriority`: while a game is played, Windows is asked to serve this
// application before the other programs. Its process gets the "high"
// priority, Windows may no longer slow its threads down to save power, and
// its work on the graphics card passes first. Everything is put back the
// moment the game stops, and nothing is touched outside a game.
//
// `instantImages`: an image of the game goes to the screen as soon as it is
// decoded, without waiting for the next refresh of the display ("V-Sync
// off"). That removes up to one refresh of delay, and the picture may tear.
// The stream presentation reads the choice (StreamPresentation.cpp).
//
// Both choices are off until the player turns them on, and are kept in a
// file of their own next to the application's data: the settings of OpenNOW
// refuse the keys they do not know.
//
// Only Windows is served. Elsewhere `available` is false and nothing happens.

#pragma once

#include <QObject>
#include <QString>

#include <atomic>

// Not `final`: QML derives from the types it creates.
class ForkPerformanceBoost : public QObject
{
    Q_OBJECT
    // Whether the two choices are read from, and written to, the file.
    Q_PROPERTY(bool remembered READ remembered WRITE setRemembered NOTIFY rememberedChanged)
    Q_PROPERTY(bool highPriority READ highPriority WRITE setHighPriority NOTIFY highPriorityChanged)
    Q_PROPERTY(bool instantImages READ instantImages WRITE setInstantImages NOTIFY instantImagesChanged)
    // A game is being played: the only time the priority is raised.
    Q_PROPERTY(bool playing READ playing WRITE setPlaying NOTIFY playingChanged)
    Q_PROPERTY(bool available READ available CONSTANT)
    // The priority is raised right now.
    Q_PROPERTY(bool raised READ raised NOTIFY raisedChanged)
    // What Windows accepted the last time, for the log and the self-test.
    Q_PROPERTY(QString outcome READ outcome NOTIFY raisedChanged)

public:
    explicit ForkPerformanceBoost(QObject *parent = nullptr);
    ~ForkPerformanceBoost() override;

    [[nodiscard]] bool remembered() const;
    void setRemembered(bool remembered);
    [[nodiscard]] bool highPriority() const;
    void setHighPriority(bool highPriority);
    [[nodiscard]] bool instantImages() const;
    void setInstantImages(bool instantImages);
    [[nodiscard]] bool playing() const;
    void setPlaying(bool playing);
    [[nodiscard]] bool available() const;
    [[nodiscard]] bool raised() const;
    [[nodiscard]] QString outcome() const;

    // Read on the render thread for every image, hence a plain atomic.
    [[nodiscard]] static bool presentsAtOnce()
    {
        return s_instantImages.load(std::memory_order_relaxed);
    }

    // Raises and restores once and tells what happened. For a check on a real
    // Windows machine (tests/fork_boost_selftest.cpp): returns whether every
    // step the system is known to support went through and was undone.
    [[nodiscard]] static bool selfTest(QString *report);

signals:
    void rememberedChanged();
    void highPriorityChanged();
    void instantImagesChanged();
    void playingChanged();
    void raisedChanged();

private:
    void load();
    void store(const QString &key, bool value) const;
    void apply();
    void raise();
    void restore();

    // Defined here, by the header alone: the stream presentation that reads it
    // is also built into tests of OpenNOW, which do not have PerformanceBoost.cpp.
    static inline std::atomic_bool s_instantImages{false};

    bool m_remembered = false;
    bool m_highPriority = false;
    bool m_instantImages = false;
    bool m_playing = false;
    bool m_raised = false;
    QString m_outcome;
    // What was there before, to put it back.
    unsigned long m_previousClass = 0;
    bool m_classRaised = false;
    bool m_powerRaised = false;
    int m_previousGraphics = -1;
    bool m_graphicsRaised = false;
};
