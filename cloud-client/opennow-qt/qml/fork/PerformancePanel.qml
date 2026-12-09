import QtQuick
import QtQuick.Controls
import QtQuick.Window
import OpenNOW

// Fork: the performance options at the top of the Stream settings page. The
// rules are in Performance.qml; this panel shows the modes and the two
// switches of this fork.
DesktopSettingsPanel {
    id: panel
    objectName: "performancePanel"
    paperStyle: true

    // The screen this window is on, in real pixels, and how often it refreshes.
    property var screenInfo: ({
        width: Math.round(Screen.width * Screen.devicePixelRatio),
        height: Math.round(Screen.height * Screen.devicePixelRatio),
        hz: Number(ShellStore.settingsOwnerState.detectedDisplayHz || 0)
    })
    readonly property string activeMode: Performance.active(screenInfo)
    readonly property bool canUndo: Performance.undo !== null && Performance.undo.mode === activeMode
    readonly property bool boostAvailable: Performance.boost.available

    DesktopSettingsSection {
        text: qsTr("PERFORMANCE")
        description: panel.activeMode !== ""
            ? qsTr("%1 mode is on. %2").arg(Performance.title(panel.activeMode)).arg(Performance.extras(panel.activeMode))
            : qsTr("Pick how your games should run: one click sets the stream settings below. They apply to the next game you start.")
        DesktopSettingsButton {
            objectName: "performanceUndo"
            visible: panel.canUndo
            compact: true
            text: qsTr("Undo")
            Accessible.name: qsTr("Undo the last mode")
            onClicked: Performance.revert()
        }
    }

    Item {
        width: parent.width
        implicitHeight: tiles.implicitHeight + DesktopTokens.px(18)
        Flow {
            id: tiles
            objectName: "performanceModes"
            x: DesktopTokens.settingsInset
            y: DesktopTokens.px(2)
            width: parent.width - DesktopTokens.settingsInset * 2
            spacing: DesktopTokens.px(8)
            readonly property int fitting: Math.max(1, Math.min(Performance.modes.length,
                Math.floor((width + spacing) / (DesktopTokens.px(176) + spacing))))
            // Five tiles, four across, would leave one alone on its row.
            readonly property int columns: fitting === 4 && Performance.modes.length === 5 ? 3 : fitting
            Repeater {
                model: Performance.modes
                delegate: AbstractButton {
                    id: tile
                    required property string modelData
                    readonly property bool chosen: panel.activeMode === modelData
                    objectName: "performanceMode-" + modelData
                    width: Math.floor((tiles.width - (tiles.columns - 1) * tiles.spacing) / tiles.columns)
                    height: DesktopTokens.px(104)
                    hoverEnabled: true
                    Accessible.name: Performance.title(modelData) + ". " + Performance.purpose(modelData) + " "
                        + Performance.summary(modelData, panel.screenInfo)
                    onClicked: Performance.apply(modelData, panel.screenInfo)
                    Keys.onReturnPressed: event => { tile.clicked(); event.accepted = true }
                    Keys.onEnterPressed: event => { tile.clicked(); event.accepted = true }
                    background: Rectangle {
                        radius: DesktopTokens.px(12)
                        color: tile.chosen ? Theme.focus : tile.hovered || tile.down ? DesktopTokens.raisedStrong : DesktopTokens.raised
                        border.width: tile.activeFocus ? 2 : 1
                        border.color: tile.activeFocus ? Theme.focus : DesktopTokens.seamSoft
                    }
                    contentItem: Item {
                        DesktopSettingsIcon {
                            id: tileIcon
                            x: DesktopTokens.px(12); y: DesktopTokens.px(12)
                            width: DesktopTokens.px(18); height: width
                            glyph: Performance.glyph(tile.modelData)
                            ink: tile.chosen ? Theme.focusText : Theme.label
                        }
                        Text {
                            id: tileTitle
                            x: DesktopTokens.px(38); y: DesktopTokens.px(11)
                            width: parent.width - x - DesktopTokens.px(10)
                            text: Performance.title(tile.modelData)
                            color: tile.chosen ? Theme.focusText : Theme.label
                            font.family: Theme.bodyFont; font.pixelSize: DesktopTokens.px(14); font.weight: Font.ExtraBold
                            elide: Text.ElideRight
                        }
                        Text {
                            id: tilePurpose
                            x: DesktopTokens.px(12); y: DesktopTokens.px(38)
                            width: parent.width - DesktopTokens.px(24)
                            text: Performance.purpose(tile.modelData)
                            color: tile.chosen ? Theme.focusText : Theme.textMuted
                            font.family: Theme.bodyFont; font.pixelSize: DesktopTokens.px(12)
                            wrapMode: Text.WordWrap; maximumLineCount: 2; elide: Text.ElideRight
                        }
                        Text {
                            objectName: "performanceSummary-" + tile.modelData
                            x: DesktopTokens.px(12)
                            anchors.bottom: parent.bottom; anchors.bottomMargin: DesktopTokens.px(10)
                            width: parent.width - DesktopTokens.px(24)
                            text: Performance.summary(tile.modelData, panel.screenInfo)
                            color: tile.chosen ? Theme.focusText : Theme.label
                            font.family: Theme.bodyFont; font.pixelSize: DesktopTokens.px(11); font.weight: Font.DemiBold
                            elide: Text.ElideRight
                        }
                    }
                }
            }
        }
    }

    DesktopSettingsRow {
        objectName: "performancePriorityRow"
        width: parent.width; paperStyle: true; glyph: "speed"
        title: qsTr("High priority while playing")
        badge: Performance.boost.raised ? qsTr("On now") : ""
        description: panel.boostAvailable
            ? qsTr("During a game, Windows serves this application before your other programs: high priority for the processor and the graphics card, and no power saving. Everything goes back to normal when the game ends.")
            : qsTr("Only on Windows.")
        enabled: panel.boostAvailable
        opacity: enabled ? 1 : 0.45
        DesktopSettingsToggle {
            objectName: "performancePriorityToggle"
            checked: Performance.boost.highPriority
            Accessible.name: qsTr("High priority while playing")
            onValueChangedByUser: value => Performance.boost.highPriority = value
        }
    }
    DesktopSettingsRow {
        objectName: "performanceInstantRow"
        width: parent.width; paperStyle: true; glyph: "bolt"
        title: qsTr("V-Sync off")
        badge: qsTr("Experimental")
        description: panel.boostAvailable
            ? qsTr("Each image of the game is shown the moment it is ready, without waiting for the screen. Less delay between your hand and the picture, but the picture can tear. Can be changed during a game.")
            : qsTr("Only on Windows.")
        showDivider: false
        enabled: panel.boostAvailable
        opacity: enabled ? 1 : 0.45
        DesktopSettingsToggle {
            objectName: "performanceInstantToggle"
            checked: Performance.boost.instantImages
            Accessible.name: qsTr("V-Sync off")
            onValueChangedByUser: value => Performance.boost.instantImages = value
        }
    }
}
