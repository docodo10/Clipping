import QtQuick
import OpenNOW

// Fork: the network doctor panel of the Network settings page, driven with a
// stand-in for the core. Nothing here reaches an account or the network.
//
// `--fork-state idle|running|home|steady|unplaced` chooses what is left on
// screen for a capture. The checks are the same whatever the state.
QtObject {
    id: test

    property QtObject client: QtObject {
        property string state: "ready"
        property string lastError: ""
        property bool available: true
        property var calls: []
        property var cancelled: []
        signal responseReceived(string requestId, var result)
        signal requestFailed(string requestId, string code, string message)
        signal eventReceived(string name, var payload)
        function markUiReady() {}
        function logShellDiagnostic(message) {}
        function request(method, params, timeout) {
            if (!available) return ""
            const id = "doctor-fixture-" + (calls.length + 1)
            calls = calls.concat([{id: id, method: method, params: params, timeout: timeout}])
            return id
        }
        function cancel(id) {
            cancelled = cancelled.concat([id])
            requestFailed(id, "cancelled", "Request cancelled")
            return true
        }
    }

    readonly property var regions: [
        {name: "EU West", url: "https://west.example.invalid/"},
        {name: "EU Central", url: "https://central.example.invalid/"},
        {name: "US East", url: "https://east.example.invalid/"}
    ]

    function measured(name, median, jitter, loss, worst, spikes, grade) {
        return {measured: true, reason: "", name: name, url: name ? "https://fixture.example.invalid/" : null,
            sent: 240, received: Math.round(240 * (1 - loss / 100)), lossPercent: loss, medianMs: median,
            averageMs: median + jitter, p95Ms: median + jitter * 4, maxMs: worst, jitterMs: jitter,
            spikes: spikes, grade: grade}
    }
    function missing(reason) { return {measured: false, reason: reason, sent: 0, received: 0, name: null, url: null} }

    // Wi-Fi trouble: the router itself answers late.
    readonly property var homeReport: ({
        durationMs: 60000,
        link: {kind: "wifi", name: "Wi-Fi", speedMbps: 866},
        router: Object.assign(measured("", 3.24, 11.3, 2.5, 212.4, 41, "bad"),
            {address: "192.168.1.1", late: [[1200, 45.2], [3400, null], [3500, 212.4]]}),
        server: Object.assign(measured("EU Central", 24.3, 12.9, 0.8, 236.5, 17, "bad"), {late: [[1250, 71.9], [3500, 236.5]]}),
        witness: measured("EU West", 29.8, 12.1, 0.4, 229.0, 15, "bad"),
        faster: null,
        regions: [{name: "EU Central", ms: 23.9}, {name: "EU West", ms: 29.1}],
        regionsAsked: 3,
        incidents: {home: 9, line: 0, server: 0},
        verdict: {cause: "home", grade: "bad", home: "bad", line: "good", server: "good", latency: "good"},
        advice: ["use_cable", "move_closer", "pause_downloads"]
    })
    // A steady cable connection to a server that is far.
    readonly property var steadyReport: ({
        durationMs: 20000,
        link: {kind: "ethernet", name: "Ethernet", speedMbps: 1000},
        router: Object.assign(measured("", 0.4, 0.1, 0, 1.2, 0, "good"), {address: "192.168.1.1"}),
        server: measured("EU Central", 96.2, 0.9, 0, 101.4, 0, "good"),
        witness: measured("EU West", 18.2, 0.7, 0, 21.0, 0, "good"),
        faster: {name: "EU West", url: "https://west.example.invalid/", ms: 18.2, serverMs: 96.2},
        incidents: {home: 0, line: 0, server: 0},
        verdict: {cause: "none", grade: "good", home: "good", line: "good", server: "good", latency: "bad"},
        advice: ["closer_server"]
    })
    // Signed out: only the router can be tested.
    readonly property var routerOnlyReport: ({
        durationMs: 20000,
        link: {kind: "unknown", name: "", speedMbps: null},
        router: Object.assign(measured("", 1.1, 0.2, 0, 2.0, 0, "good"), {address: "10.0.0.138"}),
        server: missing("not_tested"),
        witness: missing("not_tested"),
        faster: null,
        incidents: {home: 0, line: 0, server: 0},
        verdict: {cause: "none", grade: "good", home: "good", line: null, server: null, latency: null},
        advice: []
    })
    // A router that ignores pings, behind a VPN, with hiccups on both servers.
    readonly property var unplacedReport: ({
        durationMs: 20000,
        link: {kind: "vpn", name: "WireGuard Tunnel", speedMbps: null},
        router: Object.assign(missing("vpn"), {address: null}),
        server: measured("EU Central", 62.4, 9.2, 0, 201.7, 6, "fair"),
        witness: measured("EU West", 66.1, 8.8, 0, 198.3, 6, "fair"),
        faster: null,
        incidents: {home: 0, line: 3, server: 0},
        verdict: {cause: "home_or_line", grade: "fair", home: null, line: "fair", server: "good", latency: "fair"},
        advice: ["disable_vpn", "use_cable", "restart_router", "pause_downloads", "server_distance"]
    })

    function check(ok, message) { if (!ok) throw new Error("Network doctor: " + message) }
    function find(item, name) {
        if (item.objectName === name) return item
        for (const child of item.children || []) {
            const found = find(child, name)
            if (found) return found
        }
        return null
    }
    function findAll(item, name, found) {
        if (item.objectName === name) found.push(item)
        for (const child of item.children || []) findAll(child, name, found)
        return found
    }
    function option(name, fallback) {
        const index = Qt.application.arguments.indexOf(name)
        return index >= 0 && index + 1 < Qt.application.arguments.length ? Qt.application.arguments[index + 1] : fallback
    }
    function lastTest() {
        const tests = client.calls.filter(call => call.method === "doctor.run")
        return tests.length ? tests[tests.length - 1] : null
    }
    function testCount() { return client.calls.filter(call => call.method === "doctor.run").length }

    function run(host) {
        const screen = find(host, "desktopSettingsScreen")
        check(screen !== null, "the desktop settings screen is missing")
        const panel = find(screen, "networkDoctorPanel")
        check(panel !== null, "the Network page does not show the doctor")
        const status = find(panel, "networkDoctorStatus")
        const action = find(panel, "networkDoctorAction")
        const longTest = find(panel, "networkDoctorLong")
        const progress = find(panel, "networkDoctorProgress")
        const failure = find(panel, "networkDoctorFailure")
        const verdict = find(panel, "networkDoctorVerdict")
        const advice = find(panel, "networkDoctorAdvice")
        const home = find(panel, "networkDoctorHome")
        const line = find(panel, "networkDoctorLine")
        const server = find(panel, "networkDoctorServer")
        const copy = find(panel, "networkDoctorCopy")
        check(status && action && longTest && progress && failure && verdict && advice && home && line && server && copy,
            "a part of the panel is missing")
        const grade = part => find(part, "networkDoctorGrade").label
        const adviceShown = () => findAll(advice, "networkDoctorAdviceLine", []).map(item => item.text)

        // Nothing runs and nothing is shown until the player asks.
        check(!NetworkDoctor.running && testCount() === 0, "a test started on its own")
        check(action.text === qsTr("Start test") && action.primary && longTest.visible, "idle actions")
        check(status.title === qsTr("Find where lag comes from"), "idle title")
        check(!progress.visible && !failure.visible && !verdict.visible && !advice.visible
            && !home.visible && !line.visible && !server.visible, "idle shows results")

        // Signed out there is no server list: only the router is tested.
        ShellStore.regions = []
        action.clicked()
        let sent = lastTest()
        check(sent !== null && sent.params.durationSeconds === 20 && sent.params.regions.length === 0
            && sent.params.selected === "", "router-only request")
        check(sent.timeout === 50000, "the request must outlast the test")
        check(NetworkDoctor.running && action.text === qsTr("Stop") && !action.primary && !longTest.visible
            && progress.visible, "running state")
        check(status.title === qsTr("Preparing the test…")
            && status.description === qsTr("Choosing the servers to test…"), "preparing text")

        client.eventReceived("doctor.progress", {requestId: sent.id, phase: "measuring", elapsedMs: 0,
            durationMs: 20000, routerMs: null, serverMs: null, witnessMs: null})
        check(status.description === qsTr("Waiting for the first answers…"), "no answer yet")
        client.eventReceived("doctor.progress", {requestId: sent.id, phase: "measuring", elapsedMs: 5000,
            durationMs: 20000, routerMs: 2.14, serverMs: 24.3, witnessMs: null})
        check(status.title === qsTr("Measuring… %1 s left").arg(15), "time left: " + status.title)
        check(status.description === qsTr("Router %1 ms").arg(panel.ms(2.14)) + " · "
            + qsTr("Game server %1 ms").arg("24"), "live values: " + status.description)
        check(Math.abs(NetworkDoctor.progress - 0.25) < 0.001, "progress")
        client.eventReceived("doctor.progress", {requestId: "another-test", phase: "measuring", elapsedMs: 19000,
            durationMs: 20000, routerMs: 99, serverMs: 99, witnessMs: 99})
        check(NetworkDoctor.secondsLeft === 15, "progress of another request was applied")

        // Stopping cancels the request and shows neither a result nor an error.
        action.clicked()
        check(!NetworkDoctor.running && client.cancelled.indexOf(sent.id) >= 0, "stop did not cancel")
        check(!failure.visible && !verdict.visible && !progress.visible && action.text === qsTr("Start test"),
            "a stopped test left something on screen")
        client.responseReceived(sent.id, routerOnlyReport)
        check(NetworkDoctor.report === null && !verdict.visible, "the answer of a stopped test was shown")

        action.clicked()
        client.responseReceived(lastTest().id, routerOnlyReport)
        check(verdict.visible && verdict.title === qsTr("Your home network is steady"), "router-only verdict")
        check(panel.overall === "good" && verdict.glyph === "check", "a steady result is not marked as one")
        check(!advice.visible && grade(home) === qsTr("Good") && home.value === panel.ms(1.1) + " ms", "router-only home")
        check(home.description.indexOf("10.0.0.138") >= 0, "the router is named")
        check(grade(line) === qsTr("Not tested") && grade(server) === qsTr("Not tested") && server.value === "",
            "untested parts are graded")
        check(server.description === qsTr("The game servers were not tested: their list was not available. Sign in, then run the test again."),
            "missing servers are explained")
        check(action.text === qsTr("Run again"), "a finished test can be run again")

        // Signed in: every region is sent, the chosen one first and by address.
        ShellStore.authSession = {user: {id: "doctor-fixture", userId: "doctor-fixture", displayName: "Doctor Test"},
            provider: {idpId: "doctor-provider", code: "ALLIANCE"}}
        ShellStore.settings = {region: "EU Central", regionProviderIdpId: "doctor-provider"}
        ShellStore.regions = regions
        check(ShellStore.selectedRegion === "EU Central", "the fixture's region is not selected")
        longTest.clicked()
        sent = lastTest()
        check(sent.params.durationSeconds === 60 && sent.timeout === 90000, "long test")
        check(sent.params.regions.length === 3 && sent.params.regions[0].url === regions[1].url
            && sent.params.regions[0].name === "EU Central" && sent.params.selected === regions[1].url,
            "regions of the request: " + JSON.stringify(sent.params))
        check(!verdict.visible && !home.visible, "the previous report stayed during a new test")
        const before = testCount()
        NetworkDoctor.start(20)
        check(testCount() === before, "a second test started while one was running")

        client.responseReceived(sent.id, homeReport)
        check(!NetworkDoctor.running && verdict.visible
            && verdict.title === qsTr("The hiccups come from your home network"), "home verdict")
        check(verdict.description.indexOf(qsTr("These hiccups are strong enough to be felt in most games.")) > 0, "severity")
        check(panel.overall === "bad" && verdict.glyph === "info", "hiccups are marked as a steady result")
        check(advice.visible && adviceShown().length === 3
            && adviceShown()[0] === qsTr("Connect this computer to the router with a network cable. It is the most effective fix."),
            "home advice: " + JSON.stringify(adviceShown()))
        check(grade(home) === qsTr("Bad") && grade(line) === qsTr("Good") && grade(server) === qsTr("Good"), "home grades")
        check(home.value === panel.ms(3.24) + " ms" && server.value === "24 ms", "medians")
        check(home.description.indexOf(qsTr("Wi-Fi")) === 0 && home.description.indexOf("192.168.1.1") > 0
            && home.description.indexOf(qsTr("Hiccups: %1").arg(9)) > 0, "home details: " + home.description)
        check(server.description.indexOf("EU Central") === 0, "the server is named")
        check(line.description.indexOf(qsTr("Compared with %1 (%2 ms)").arg("EU West").arg("30")) > 0,
            "the second server is named: " + line.description)
        const text = panel.reportText()
        check(text.indexOf("Verdict: home (bad)") > 0 && text.indexOf("Router 192.168.1.1: median 3.24 ms") > 0
            && text.indexOf("Advice: use_cable, move_closer, pause_downloads") > 0, "report text: " + text)
        check(text.indexOf("Regions (2 of 3 answered): EU Central 23.9, EU West 29.1") > 0
            && text.indexOf("Router late (ms from start:ms taken, x = no answer): 1200:45.2 3400:x 3500:212.4") > 0
            && text.indexOf("Server late") > 0 && text.indexOf("Second server late") < 0, "report details: " + text)

        // The result must fit its panel at this width.
        for (const item of [status, verdict, advice, home, line, server]) {
            check(item.width === panel.width && item.height > 0, item.objectName + " is not laid out")
        }
        for (const item of [action, copy, find(home, "networkDoctorGrade")]) {
            const left = item.mapToItem(panel, 0, 0).x
            check(left >= 0 && left + item.width <= panel.width, item.objectName + " leaves the panel")
        }

        // A far server is its own matter.
        action.clicked()
        client.responseReceived(lastTest().id, steadyReport)
        check(verdict.title === qsTr("Your connection is steady, but the game server is far"), "far verdict")
        check(adviceShown().length === 1 && adviceShown()[0].indexOf("EU West") > 0
            && adviceShown()[0].indexOf("96") > 0, "closer server advice: " + JSON.stringify(adviceShown()))
        check(home.description.indexOf(qsTr("Network cable")) === 0, "cable link")
        check(grade(home) === qsTr("Good") && grade(server) === qsTr("Far") && server.value === "96 ms",
            "a steady server that is far must say so: " + grade(server))
        check(panel.overall === "bad" && verdict.glyph === "info", "a far server is marked as a steady result")

        // A VPN hides the router: the test says what it cannot tell.
        action.clicked()
        client.responseReceived(lastTest().id, unplacedReport)
        check(verdict.title === qsTr("The hiccups come from your side, not from the server"), "undecided verdict")
        check(grade(home) === qsTr("Not tested") && home.value === ""
            && home.description.indexOf(qsTr("A VPN is active, so the router cannot be reached directly.")) > 0,
            "hidden router: " + home.description)
        check(adviceShown().length === 5 && adviceShown()[0] === qsTr("Turn off your VPN while you play: it adds a detour."),
            "VPN advice")
        check(grade(line) === qsTr("Fair") && grade(server) === qsTr("Far") && panel.overall === "fair",
            "undecided grades: " + grade(line) + " / " + grade(server) + " / " + panel.overall)

        // Failures are said plainly and leave the test ready to run again.
        action.clicked()
        client.requestFailed(lastTest().id, "doctor_busy", "A network test is already running.")
        check(!NetworkDoctor.running && failure.visible && !verdict.visible
            && failure.description === qsTr("A network test is already running."), "busy failure")
        action.clicked()
        check(!failure.visible, "an old failure stayed during a new test")
        client.requestFailed(lastTest().id, "deadline_exceeded", "Core request timed out")
        check(failure.description === qsTr("The test did not finish in time. Try again."), "timeout failure")
        client.available = false
        action.clicked()
        check(!NetworkDoctor.running && failure.visible
            && failure.description === qsTr("The application core is not ready. Try again in a moment."), "core unavailable")
        client.available = true

        // Leave the asked state on screen.
        const state = option("--fork-state", "home")
        if (state === "running") {
            longTest.clicked()
            client.eventReceived("doctor.progress", {requestId: lastTest().id, phase: "measuring", elapsedMs: 22000,
                durationMs: 60000, routerMs: 2.1, serverMs: 24.3, witnessMs: 29.8})
        } else if (state !== "idle") {
            action.clicked()
            client.responseReceived(lastTest().id, state === "steady" ? steadyReport
                : state === "unplaced" ? unplacedReport : homeReport)
        } else {
            NetworkDoctor.failure = ""
        }
        const content = find(screen, "desktopSettingsContent")
        if (content) {
            const top = panel.mapToItem(content.contentItem, 0, 0).y - 12
            content.contentY = Math.max(0, Math.min(top, content.contentHeight - content.height))
        }
        return true
    }
}
