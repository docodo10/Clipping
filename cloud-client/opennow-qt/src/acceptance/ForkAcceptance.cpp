// Fork: runs the acceptance fixture of one of this fork's own features.
//
// `--smoke-fork <Name>` loads tests/Fork<Name>Acceptance.qml. A fixture is a
// QtObject with a `run(host)` function that returns true or throws. When it
// has a `client` property, that object stands in for the core, so nothing a
// fixture does reaches an account or the network.

#include "acceptance/AcceptanceSession.h"

#include <QDebug>
#include <QFileInfo>
#include <QGuiApplication>
#include <QQmlApplicationEngine>
#include <QQmlComponent>
#include <QQmlContext>
#include <QQuickItem>
#include <QQuickWindow>
#include <QRegularExpression>
#include <QTimer>

#include <cstdlib>

using namespace Qt::StringLiterals;

int AcceptanceSession::startForkWorkload()
{
    const auto option = m_arguments.indexOf(u"--smoke-fork"_s);
    const auto name = option + 1 < m_arguments.size() ? m_arguments.at(option + 1) : QString{};
    static const QRegularExpression plainName(u"^[A-Za-z0-9]+$"_s);
    if (!plainName.match(name).hasMatch()) {
        qCritical("--smoke-fork needs the name of a fixture");
        return EXIT_FAILURE;
    }
    QQmlComponent component(&m_engine, QUrl(u"qrc:/acceptance/Fork%1Acceptance.qml"_s.arg(name)));
    auto *fixture = component.create();
    if (!fixture) {
        qCritical() << component.errors();
        return EXIT_FAILURE;
    }
    fixture->setParent(&m_engine);
    if (auto *client = fixture->property("client").value<QObject *>())
        m_engine.rootContext()->setContextProperty(u"CoreClient"_s, client);
    QTimer::singleShot(300, this, [this, fixture] {
        auto *window = qobject_cast<QQuickWindow *>(m_engine.rootObjects().value(0));
        QVariant passed;
        const bool valid = window
            && QMetaObject::invokeMethod(fixture, "run", Q_RETURN_ARG(QVariant, passed),
                   Q_ARG(QVariant, QVariant::fromValue(window->contentItem())))
            && passed.toBool();
        if (!valid || m_qmlWarningOccurred) {
            qCritical("Fork acceptance failed");
            m_application.exit(EXIT_FAILURE);
            return;
        }
        // Let the last state settle on screen before it is captured.
        QTimer::singleShot(250, this, [this, window] {
            const auto screenshot = m_arguments.indexOf(u"--screenshot"_s);
            const bool saved = screenshot < 0
                || (screenshot + 1 < m_arguments.size()
                    && QFileInfo(m_arguments.at(screenshot + 1)).isAbsolute()
                    && window->grabWindow().save(m_arguments.at(screenshot + 1)));
            m_application.exit(saved && !m_qmlWarningOccurred ? EXIT_SUCCESS : EXIT_FAILURE);
        });
    });
    return EXIT_SUCCESS;
}
