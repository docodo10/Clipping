import QtQuick
import OpenNOW

// Fork: what the black box found, on the end-of-session screen
// (see SessionBlackBox.qml). Shown only for a game that was just reviewed.
GlassPanel {
    id: card
    objectName: "sessionBlackBoxCard"

    readonly property bool reviewing: SessionBlackBox.phase === "reviewing"
    readonly property var report: SessionBlackBox.fresh ? SessionBlackBox.report : null
    readonly property bool hasReport: report !== null && report !== undefined && !!report.verdict
    readonly property string grade: hasReport ? SessionBlackBox.grade(report) : ""
    readonly property color tone: grade === "good" ? Theme.mint : grade === "fair" ? Theme.yellow
        : grade === "bad" ? Theme.coral : Theme.textMuted
    readonly property string sourcesText: hasReport ? SessionBlackBox.sourcesText(report) : ""
    readonly property string slowText: hasReport ? SessionBlackBox.slowText(report) : ""
    readonly property var adviceLines: hasReport ? SessionBlackBox.adviceLines(report) : []

    visible: reviewing || hasReport
    height: contents.implicitHeight + 36
    panelRadius: 22

    Column {
        id: contents
        x: 22
        y: 18
        width: parent.width - 44
        spacing: 8
        Row {
            spacing: 9
            Rectangle {
                anchors.verticalCenter: parent.verticalCenter
                width: 9; height: 9; radius: 4.5
                color: card.tone
            }
            Text {
                text: qsTr("HICCUPS")
                color: card.tone
                font.family: Theme.monoFont; font.pixelSize: 13; font.weight: Font.Black; font.letterSpacing: 1.5
            }
        }
        Text {
            objectName: "sessionBlackBoxHeadline"
            width: parent.width
            text: card.hasReport ? SessionBlackBox.headline(card.report) : qsTr("Looking at the hiccups of this game…")
            textFormat: Text.PlainText
            color: Theme.label
            font.family: Theme.bodyFont; font.pixelSize: 21; font.weight: Font.Black
            wrapMode: Text.Wrap
        }
        Text {
            objectName: "sessionBlackBoxExplanation"
            visible: card.hasReport
            width: parent.width
            text: card.hasReport ? SessionBlackBox.explanation(card.report) : ""
            textFormat: Text.PlainText
            color: Theme.textMuted
            font.family: Theme.bodyFont; font.pixelSize: 15
            wrapMode: Text.Wrap
        }
        Text {
            objectName: "sessionBlackBoxSources"
            visible: card.sourcesText !== ""
            width: parent.width
            text: card.sourcesText
            textFormat: Text.PlainText
            color: Theme.label
            font.family: Theme.monoFont; font.pixelSize: 14; font.weight: Font.Bold
            wrapMode: Text.Wrap
        }
        Text {
            visible: card.slowText !== ""
            width: parent.width
            text: card.slowText
            textFormat: Text.PlainText
            color: Theme.textMuted
            font.family: Theme.bodyFont; font.pixelSize: 13
            wrapMode: Text.Wrap
        }
        Column {
            objectName: "sessionBlackBoxAdvice"
            visible: card.adviceLines.length > 0
            width: parent.width
            topPadding: 4
            spacing: 4
            Text {
                text: qsTr("What to try")
                color: Theme.label
                font.family: Theme.bodyFont; font.pixelSize: 15; font.weight: Font.ExtraBold
            }
            Repeater {
                model: card.adviceLines
                Text {
                    required property string modelData
                    required property int index
                    objectName: "sessionBlackBoxAdviceLine"
                    width: contents.width
                    text: (index + 1) + ". " + modelData
                    textFormat: Text.PlainText
                    color: Theme.textMuted
                    font.family: Theme.bodyFont; font.pixelSize: 15
                    wrapMode: Text.Wrap
                }
            }
        }
        Text {
            visible: card.hasReport
            width: parent.width
            text: qsTr("The details stay in Settings, Network, under Last game.")
            color: Theme.textMuted
            font.family: Theme.bodyFont; font.pixelSize: 13
            wrapMode: Text.Wrap
        }
    }
}
