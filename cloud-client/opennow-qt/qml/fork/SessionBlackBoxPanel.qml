import QtQuick
import OpenNOW

// Fork: the review of the last game on the Network settings page. The black
// box recorded and reviewed it (SessionBlackBox.qml); this panel shows it.
DesktopSettingsPanel {
    id: panel
    objectName: "sessionBlackBoxPanel"
    paperStyle: true

    readonly property bool reviewing: SessionBlackBox.phase === "reviewing"
    readonly property var report: reviewing ? null : SessionBlackBox.report
    readonly property bool hasReport: report !== null && report !== undefined && !!report.verdict
    readonly property var router: hasReport && report.router ? report.router : ({})
    readonly property string grade: hasReport ? SessionBlackBox.grade(report) : ""
    readonly property string sourcesText: hasReport ? SessionBlackBox.sourcesText(report) : ""
    readonly property string slowText: hasReport ? SessionBlackBox.slowText(report) : ""
    readonly property string streamText: hasReport ? SessionBlackBox.streamText(report) : ""
    readonly property var adviceLines: hasReport ? SessionBlackBox.adviceLines(report) : []
    property bool copied: false

    function gradeColor(grade) {
        return grade === "good" ? DesktopTokens.flightReady : grade === "fair" ? DesktopTokens.flightWarning
            : grade === "bad" ? DesktopTokens.flightDeclined : Theme.textMuted
    }

    onReportChanged: copied = false
    // The review kept from an earlier run is only asked for once it is looked at.
    Component.onCompleted: SessionBlackBox.wantLast()

    property Timer copiedReset: Timer {
        interval: 2500
        onTriggered: panel.copied = false
    }

    DesktopSettingsSection { text: qsTr("LAST GAME") }

    DesktopSettingsRow {
        objectName: "sessionBlackBoxEmpty"
        visible: !panel.hasReport
        width: parent.width; paperStyle: true; glyph: "clock"
        showDivider: false
        title: panel.reviewing ? qsTr("Looking at the hiccups of this game…")
            : SessionBlackBox.phase === "watching" ? qsTr("The black box is watching this game")
            : qsTr("No game reviewed yet")
        description: panel.reviewing ? ""
            : qsTr("While you play, the black box notes every hiccup of the picture and checks your router at the same moment. After a game of at least one minute, it tells you here where the hiccups came from.")
    }

    DesktopSettingsRow {
        objectName: "sessionBlackBoxVerdict"
        visible: panel.hasReport
        width: parent.width; paperStyle: true
        readonly property color tone: panel.gradeColor(panel.grade)
        glyph: panel.grade === "good" ? "check" : "info"
        leadingColor: Qt.rgba(tone.r, tone.g, tone.b, 0.14)
        leadingInk: tone
        showDivider: panel.adviceLines.length === 0
        title: panel.hasReport ? SessionBlackBox.headline(panel.report) : ""
        description: panel.hasReport
            ? SessionBlackBox.gameText(panel.report) + "\n" + SessionBlackBox.explanation(panel.report) : ""
        DesktopSettingsButton {
            objectName: "sessionBlackBoxCopy"
            compact: true
            text: panel.copied ? qsTr("Report copied") : qsTr("Copy report")
            onClicked: {
                panel.copied = AppController.writeClipboardText(SessionBlackBox.reportText(panel.report))
                if (panel.copied) panel.copiedReset.restart()
            }
        }
    }

    Item {
        objectName: "sessionBlackBoxAdvice"
        visible: panel.hasReport && panel.adviceLines.length > 0
        width: parent.width
        height: adviceColumn.implicitHeight + DesktopTokens.px(18)
        Column {
            id: adviceColumn
            x: DesktopTokens.settingsLabelInset
            width: Math.min(DesktopTokens.px(640), parent.width - x - DesktopTokens.settingsInset)
            spacing: DesktopTokens.px(6)
            Text {
                width: parent.width
                text: qsTr("What to try")
                color: Theme.label
                font.family: Theme.bodyFont
                font.pixelSize: DesktopTokens.captionSize
                font.weight: Font.ExtraBold
                wrapMode: Text.WordWrap
            }
            Repeater {
                model: panel.adviceLines
                Row {
                    id: adviceLine
                    required property string modelData
                    required property int index
                    width: adviceColumn.width
                    spacing: DesktopTokens.px(8)
                    Text {
                        id: adviceNumber
                        text: (adviceLine.index + 1) + "."
                        color: Theme.textMuted
                        font.family: Theme.bodyFont
                        font.pixelSize: DesktopTokens.captionSize
                        font.weight: Font.Bold
                    }
                    Text {
                        objectName: "sessionBlackBoxAdviceLine"
                        width: adviceLine.width - adviceNumber.width - adviceLine.spacing
                        text: adviceLine.modelData
                        color: Theme.textMuted
                        font.family: Theme.bodyFont
                        font.pixelSize: DesktopTokens.captionSize
                        font.weight: Font.DemiBold
                        wrapMode: Text.WordWrap
                    }
                }
            }
        }
        Rectangle {
            anchors.left: parent.left; anchors.right: parent.right; anchors.bottom: parent.bottom
            height: 1
            color: DesktopTokens.seamSoft
        }
    }

    DesktopSettingsRow {
        objectName: "sessionBlackBoxSources"
        visible: panel.hasReport && (panel.sourcesText !== "" || panel.slowText !== "")
        width: parent.width; paperStyle: true; glyph: "arrows"
        title: qsTr("Where the hiccups came from")
        description: [panel.sourcesText, panel.slowText].filter(line => line !== "").join("\n")
    }

    DesktopSettingsRow {
        id: routerRow
        objectName: "sessionBlackBoxRouter"
        visible: panel.hasReport
        width: parent.width; paperStyle: true; glyph: "monitor"
        showDivider: panel.streamText !== ""
        readonly property string routerGrade: panel.router.measured ? String(panel.router.grade || "") : ""
        title: qsTr("Home network during the game")
        description: panel.hasReport ? [SessionBlackBox.linkLabel(panel.report), SessionBlackBox.routerText(panel.report)]
            .filter(line => line !== "").join(" · ") : ""
        NetworkDoctorPanel.GradePill {
            objectName: "sessionBlackBoxRouterGrade"
            tone: panel.gradeColor(routerRow.routerGrade)
            label: SessionBlackBox.gradeLabel(routerRow.routerGrade)
        }
    }

    DesktopSettingsRow {
        objectName: "sessionBlackBoxStream"
        visible: panel.hasReport && panel.streamText !== ""
        width: parent.width; paperStyle: true; glyph: "wave"
        showDivider: false
        title: qsTr("Video stream")
        description: panel.streamText
    }
}
