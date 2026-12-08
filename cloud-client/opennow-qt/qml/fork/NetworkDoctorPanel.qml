import QtQuick
import OpenNOW

// Fork: the network doctor on the Network settings page. It starts a test
// and turns the report of the core into sentences (see NetworkDoctor.qml).
DesktopSettingsPanel {
    id: panel
    objectName: "networkDoctorPanel"
    paperStyle: true

    readonly property bool running: NetworkDoctor.running
    readonly property var report: running ? null : NetworkDoctor.report
    readonly property bool hasReport: report !== null && report !== undefined
    readonly property var verdict: hasReport && report.verdict ? report.verdict : ({})
    readonly property var router: hasReport && report.router ? report.router : ({})
    readonly property var server: hasReport && report.server ? report.server : ({})
    readonly property var witness: hasReport && report.witness ? report.witness : ({})
    readonly property var incidents: hasReport && report.incidents ? report.incidents : ({})
    readonly property bool steady: verdict.grade === "good"
    // A steady server can still be far: distance is graded apart.
    readonly property bool far: hasReport && !!verdict.latency && verdict.latency !== "good"
    // The worst of the two, or nothing when nothing could be judged.
    readonly property string overall: !hasReport ? "" : !steady ? String(verdict.grade || "")
        : far ? String(verdict.latency) : verdict.cause === "none" ? "good" : ""
    readonly property var adviceLines: hasReport ? (report.advice || []).map(code => adviceText(code))
        .filter(line => line !== "") : []
    property bool copied: false

    // One decimal below ten milliseconds, none above: finer than that is noise.
    function ms(value) {
        const number = Number(value)
        if (value === null || value === undefined || !isFinite(number)) return "–"
        return number < 10 ? number.toLocaleString(Qt.locale(), "f", 1) : String(Math.round(number))
    }

    function percent(value) {
        const number = Number(value) || 0
        return number === 0 ? "0" : number.toLocaleString(Qt.locale(), "f", 1)
    }

    function gradeLabel(grade) {
        return grade === "good" ? qsTr("Good") : grade === "fair" ? qsTr("Fair")
            : grade === "bad" ? qsTr("Bad") : qsTr("Not tested")
    }

    function gradeColor(grade) {
        return grade === "good" ? DesktopTokens.flightReady : grade === "fair" ? DesktopTokens.flightWarning
            : grade === "bad" ? DesktopTokens.flightDeclined : Theme.textMuted
    }

    function liveText() {
        if (NetworkDoctor.phase !== "measuring")
            return qsTr("Choosing the servers to test…")
        const live = NetworkDoctor.live || {}
        const parts = []
        if (live.routerMs !== null && live.routerMs !== undefined)
            parts.push(qsTr("Router %1 ms").arg(ms(live.routerMs)))
        if (live.serverMs !== null && live.serverMs !== undefined)
            parts.push(qsTr("Game server %1 ms").arg(ms(live.serverMs)))
        if (live.witnessMs !== null && live.witnessMs !== undefined)
            parts.push(qsTr("Second server %1 ms").arg(ms(live.witnessMs)))
        return parts.length ? parts.join(" · ") : qsTr("Waiting for the first answers…")
    }

    function failureText(code) {
        if (code === "core_unavailable")
            return qsTr("The application core is not ready. Try again in a moment.")
        if (code === "doctor_busy")
            return qsTr("A network test is already running.")
        if (code === "deadline_exceeded")
            return qsTr("The test did not finish in time. Try again.")
        return qsTr("Something went wrong (%1). Try again.").arg(code)
    }

    function headline() {
        if (!hasReport) return ""
        switch (verdict.cause) {
        case "none":
            if (!server.measured) return qsTr("Your home network is steady")
            return verdict.latency && verdict.latency !== "good"
                ? qsTr("Your connection is steady, but the game server is far")
                : qsTr("No lag source found: your connection is steady")
        case "home": return qsTr("The hiccups come from your home network")
        case "line": return qsTr("The hiccups come from your internet line")
        case "server": return qsTr("The hiccups come from the game server")
        case "home_or_line": return qsTr("The hiccups come from your side, not from the server")
        case "line_or_server": return qsTr("The hiccups come from outside your home")
        }
        return steady ? qsTr("Nothing could be measured")
            : qsTr("Hiccups were seen, but their source could not be found")
    }

    function explanation() {
        if (!hasReport) return ""
        let text = ""
        switch (verdict.cause) {
        case "none":
            text = !server.measured ? qsTr("Only your router could be tested, and it answered steadily.")
                : router.measured && witness.measured
                ? qsTr("Your router, your internet line and the game server all answered steadily during the test.")
                : qsTr("Everything that could be tested answered steadily.")
            break
        case "home":
            text = qsTr("Your router itself answered late or not at all. The trouble is between this computer and the router.")
            break
        case "line":
            text = qsTr("Your router answered well, but both servers slowed down at the same moments. The trouble is between your router and the internet.")
            break
        case "server":
            text = qsTr("Your home network and your internet line stayed steady. Only this server slowed down.")
            break
        case "home_or_line":
            text = qsTr("Both servers slowed down at the same moments, so the server is not the cause. Your router could not be tested, so the test cannot tell your home network from your internet line.")
            break
        case "line_or_server":
            text = qsTr("Your router answered well. With only one server to test, the test cannot tell your internet line from the server.")
            break
        default:
            text = steady
                ? qsTr("Neither your router nor a game server could be tested. The lines below say why.")
                : qsTr("Neither your router nor a second server could be tested, so the hiccups cannot be placed.")
        }
        if (verdict.grade === "fair")
            text += " " + qsTr("These hiccups are small: you may only notice them in fast games.")
        else if (verdict.grade === "bad")
            text += " " + qsTr("These hiccups are strong enough to be felt in most games.")
        return text
    }

    function adviceText(code) {
        const faster = report.faster || {}
        switch (code) {
        case "disable_vpn": return qsTr("Turn off your VPN while you play: it adds a detour.")
        case "use_cable": return qsTr("Connect this computer to the router with a network cable. It is the most effective fix.")
        case "move_closer": return qsTr("If a cable is not possible, move closer to the router or use its 5 GHz network.")
        case "pause_downloads": return qsTr("Pause downloads, videos and updates on the other devices of your home.")
        case "check_cable": return qsTr("Check the network cable, or try another cable and another port on the router.")
        case "restart_router": return qsTr("Restart your router: unplug it for 30 seconds.")
        case "contact_provider": return qsTr("If it keeps happening, contact your internet provider: the line itself is unsteady.")
        case "other_server": return qsTr("Try another server region in the list above.")
        case "closer_server":
            return qsTr("A closer server exists: %1 answers in %2 ms instead of %3 ms. Choose it in the list above.")
                .arg(faster.name || "").arg(ms(faster.ms)).arg(ms(faster.serverMs))
        case "server_distance":
            return qsTr("The game server is far (%1 ms) and no closer one answered. Fast games will feel a slight delay.")
                .arg(ms(server.medianMs))
        }
        return ""
    }

    function linkLabel() {
        const kind = hasReport && report.link ? report.link.kind : ""
        return kind === "wifi" ? qsTr("Wi-Fi") : kind === "ethernet" ? qsTr("Network cable")
            : kind === "vpn" ? qsTr("VPN") : kind === "cellular" ? qsTr("Mobile network") : ""
    }

    function stats(part) {
        return qsTr("Jitter %1 ms · %2 % lost · worst %3 ms")
            .arg(ms(part.jitterMs)).arg(percent(part.lossPercent)).arg(ms(part.maxMs))
    }

    function hiccups(count) {
        return count > 0 ? [qsTr("Hiccups: %1").arg(count)] : []
    }

    function homeDescription() {
        if (!hasReport) return ""
        const head = []
        if (linkLabel() !== "") head.push(linkLabel())
        if (report.link && report.link.speedMbps) head.push(qsTr("%1 Mbps").arg(report.link.speedMbps))
        if (router.address) head.push(qsTr("router %1").arg(router.address))
        const lines = head.length ? [head.join(" · ")] : []
        if (router.measured)
            return lines.concat(hiccups(incidents.home).concat([stats(router)]).join(" · ")).join("\n")
        const reason = router.reason === "not_permitted" ? qsTr("This system did not let the application send pings.")
            : router.reason === "vpn" ? qsTr("A VPN is active, so the router cannot be reached directly.")
            : router.reason === "no_router" ? qsTr("No router was found on this computer's connection.")
            : router.reason === "direct" ? qsTr("This computer is connected straight to your provider's equipment: there is no home router to test.")
            : qsTr("Your router did not answer the test. Some routers ignore pings: this is not a fault.")
        return lines.concat([reason]).join("\n")
    }

    function lineDescription() {
        if (!hasReport) return ""
        if (!verdict.line) return qsTr("Two servers are needed to judge the line.")
        const lines = [qsTr("Judged by comparing two servers: when both slow down at the same moment, the line is the cause.")]
        const detail = hiccups(incidents.line)
        if (witness.measured)
            detail.push(qsTr("Compared with %1 (%2 ms)").arg(witness.name || "").arg(ms(witness.medianMs)))
        if (detail.length) lines.push(detail.join(" · "))
        return lines.join("\n")
    }

    function serverDescription() {
        if (!hasReport) return ""
        if (server.measured)
            return [server.name || ""].concat([hiccups(incidents.server).concat([stats(server)]).join(" · ")])
                .filter(line => line !== "").join("\n")
        return server.reason === "not_tested"
            ? qsTr("The game servers were not tested: their list was not available. Sign in, then run the test again.")
            : server.reason === "unreachable" ? qsTr("No game server answered. Check that this computer is connected to the internet.")
            : qsTr("The server stopped answering during the test.")
    }

    // Plain figures for whoever helps with a connection problem. Not
    // translated, so that a report reads the same whatever the language.
    function reportText() {
        if (!hasReport) return ""
        const part = (label, measured) => measured.measured
            ? label + ": median " + measured.medianMs + " ms, average " + measured.averageMs + ", p95 " + measured.p95Ms
                + ", max " + measured.maxMs + ", jitter " + measured.jitterMs + ", lost " + measured.lossPercent
                + " % (" + measured.received + "/" + measured.sent + " answered), late " + measured.spikes
                + ", grade " + measured.grade
            : label + ": not measured (" + (measured.reason || "unknown") + ")"
        const link = report.link || {}
        const lines = [
            "Network doctor report - " + Math.round((report.durationMs || 0) / 1000) + " s",
            "Link: " + (link.kind || "unknown") + (link.name ? " \"" + link.name + "\"" : "")
                + (link.speedMbps ? " " + link.speedMbps + " Mbps" : ""),
            "Verdict: " + verdict.cause + " (" + verdict.grade + ") home=" + verdict.home + " line=" + verdict.line
                + " server=" + verdict.server + " latency=" + verdict.latency,
            "Hiccups: home " + (incidents.home || 0) + ", line " + (incidents.line || 0)
                + ", server " + (incidents.server || 0),
            part("Router" + (router.address ? " " + router.address : ""), router),
            part("Server" + (server.name ? " " + server.name : ""), server),
            part("Second server" + (witness.name ? " " + witness.name : ""), witness)
        ]
        if (report.faster)
            lines.push("Faster server: " + report.faster.name + " " + report.faster.ms + " ms (current "
                + report.faster.serverMs + " ms)")
        lines.push("Advice: " + ((report.advice || []).join(", ") || "none"))
        const regions = report.regions || []
        if (report.regionsAsked)
            lines.push("Regions (" + regions.length + " of " + report.regionsAsked + " answered): "
                + regions.map(region => region.name + " " + region.ms).join(", "))
        // When each late answer was asked for and how long it took, to see
        // which parts slowed down together.
        const late = (label, measured) => {
            const answers = measured.measured ? (measured.late || []) : []
            if (answers.length)
                lines.push(label + " late (ms from start:ms taken, x = no answer): "
                    + answers.map(answer => answer[0] + ":" + (answer[1] === null ? "x" : answer[1])).join(" "))
        }
        late("Router", router)
        late("Server", server)
        late("Second server", witness)
        return lines.join("\n")
    }

    Connections {
        target: NetworkDoctor
        function onRunningChanged() { panel.copied = false }
    }

    property Timer copiedReset: Timer {
        interval: 2500
        onTriggered: panel.copied = false
    }

    // Inline components do not see the ids of this file: what they show is
    // handed to them.
    component GradePill: Rectangle {
        id: pill
        property color tone: Theme.textMuted
        property string label: ""
        implicitWidth: pillLabel.implicitWidth + DesktopTokens.px(30)
        implicitHeight: DesktopTokens.px(24)
        radius: height / 2
        color: Qt.rgba(tone.r, tone.g, tone.b, 0.12)
        border.width: 1
        border.color: Qt.rgba(tone.r, tone.g, tone.b, 0.45)
        Accessible.role: Accessible.StaticText
        Accessible.name: pill.label
        Rectangle {
            x: DesktopTokens.px(10)
            anchors.verticalCenter: parent.verticalCenter
            width: DesktopTokens.px(8); height: width; radius: width / 2
            color: pill.tone
        }
        Text {
            id: pillLabel
            x: DesktopTokens.px(23)
            anchors.verticalCenter: parent.verticalCenter
            text: pill.label
            color: Theme.label
            font.family: Theme.bodyFont
            font.pixelSize: DesktopTokens.px(12)
            font.weight: Font.Bold
        }
    }

    // One of the three parts of the connection, with its grade.
    component Part: DesktopSettingsRow {
        id: part
        property string grade: ""
        property color tone: Theme.textMuted
        property string gradeText: ""
        paperStyle: true
        GradePill { objectName: "networkDoctorGrade"; tone: part.tone; label: part.gradeText }
    }

    DesktopSettingsSection { text: qsTr("NETWORK DOCTOR") }

    DesktopSettingsRow {
        objectName: "networkDoctorStatus"
        width: parent.width; paperStyle: true; glyph: "wave"
        showDivider: !panel.running && (panel.hasReport || NetworkDoctor.failure !== "")
        title: !panel.running ? qsTr("Find where lag comes from")
            : NetworkDoctor.phase === "measuring" ? qsTr("Measuring… %1 s left").arg(NetworkDoctor.secondsLeft)
            : qsTr("Preparing the test…")
        description: panel.running ? panel.liveText()
            : qsTr("Measures your home network, your internet line and the game server at the same time, then tells you which one causes the hiccups.")
        DesktopSettingsButton {
            objectName: "networkDoctorLong"
            visible: !panel.running
            text: qsTr("Long test (60 s)")
            onClicked: {
                const focused = activeFocus
                if (NetworkDoctor.start(NetworkDoctor.longSeconds) && focused)
                    actionButton.forceActiveFocus()
            }
        }
        DesktopSettingsButton {
            id: actionButton
            objectName: "networkDoctorAction"
            primary: !panel.running
            text: panel.running ? qsTr("Stop") : panel.hasReport ? qsTr("Run again") : qsTr("Start test")
            onClicked: panel.running ? NetworkDoctor.stop() : NetworkDoctor.start(NetworkDoctor.quickSeconds)
        }
    }

    Item {
        objectName: "networkDoctorProgress"
        visible: panel.running
        width: parent.width
        height: DesktopTokens.px(20)
        Rectangle {
            x: DesktopTokens.settingsLabelInset
            width: parent.width - x - DesktopTokens.settingsInset
            height: DesktopTokens.px(4)
            radius: height / 2
            color: DesktopTokens.raised
            Rectangle {
                width: parent.width * NetworkDoctor.progress
                height: parent.height
                radius: parent.radius
                color: Theme.focus
                Behavior on width {
                    enabled: !AppController.reducedMotion
                    NumberAnimation { duration: 500 }
                }
            }
        }
    }

    DesktopSettingsRow {
        objectName: "networkDoctorFailure"
        visible: !panel.running && NetworkDoctor.failure !== ""
        width: parent.width; paperStyle: true; glyph: "info"
        showDivider: false
        title: qsTr("The test did not finish")
        description: panel.failureText(NetworkDoctor.failure)
    }

    DesktopSettingsRow {
        objectName: "networkDoctorVerdict"
        visible: panel.hasReport
        width: parent.width; paperStyle: true
        readonly property color tone: panel.gradeColor(panel.overall)
        glyph: panel.overall === "good" ? "check" : "info"
        leadingColor: panel.overall === "" ? DesktopTokens.raised : Qt.rgba(tone.r, tone.g, tone.b, 0.14)
        leadingInk: panel.overall === "" ? Theme.label : tone
        showDivider: panel.adviceLines.length === 0
        title: panel.headline()
        description: panel.explanation()
        DesktopSettingsButton {
            objectName: "networkDoctorCopy"
            compact: true
            text: panel.copied ? qsTr("Report copied") : qsTr("Copy report")
            onClicked: {
                panel.copied = AppController.writeClipboardText(panel.reportText())
                if (panel.copied) panel.copiedReset.restart()
            }
        }
    }

    Item {
        objectName: "networkDoctorAdvice"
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
                        objectName: "networkDoctorAdviceLine"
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

    Part {
        objectName: "networkDoctorHome"
        visible: panel.hasReport
        width: parent.width; glyph: "monitor"
        title: qsTr("Home network")
        description: panel.homeDescription()
        value: panel.router.measured ? panel.ms(panel.router.medianMs) + " ms" : ""
        grade: panel.verdict.home || ""
        tone: panel.gradeColor(grade); gradeText: panel.gradeLabel(grade)
    }
    Part {
        objectName: "networkDoctorLine"
        visible: panel.hasReport
        width: parent.width; glyph: "arrows"
        title: qsTr("Internet line")
        description: panel.lineDescription()
        grade: panel.verdict.line || ""
        tone: panel.gradeColor(grade); gradeText: panel.gradeLabel(grade)
    }
    Part {
        objectName: "networkDoctorServer"
        visible: panel.hasReport
        width: parent.width; glyph: "globe"
        showDivider: false
        title: qsTr("Game server")
        description: panel.serverDescription()
        value: panel.server.measured ? panel.ms(panel.server.medianMs) + " ms" : ""
        grade: panel.verdict.server || ""
        // A steady server that is far says so instead of "Good".
        readonly property bool steadyButFar: grade === "good" && panel.far
        tone: panel.gradeColor(steadyButFar ? panel.verdict.latency : grade)
        gradeText: steadyButFar ? qsTr("Far") : panel.gradeLabel(grade)
    }
}
