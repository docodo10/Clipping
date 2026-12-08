import QtQuick
import OpenNOW

// Fork: the black box of a game session, driven with a stand-in for the core
// and for the stream. Nothing here reaches an account or the network.
//
// `--fork-state home|outside|clean|unknown|empty|overlay` chooses what is
// left on screen for a capture. The checks are the same whatever the state.
QtObject {
    id: test

    property QtObject client: QtObject {
        property string state: "ready"
        property string lastError: ""
        property var calls: []
        signal responseReceived(string requestId, var result)
        signal requestFailed(string requestId, string code, string message)
        signal eventReceived(string name, var payload)
        function markUiReady() {}
        function logShellDiagnostic(message) {}
        function request(method, params, timeout) {
            const id = "box-fixture-" + (calls.length + 1)
            calls = calls.concat([{id: id, method: method, params: params, timeout: timeout}])
            return id
        }
        function cancel(id) {
            requestFailed(id, "cancelled", "Request cancelled")
            return true
        }
    }

    // Stands in for the frame recorder, with a clock the checks move.
    property QtObject cadence: QtObject {
        property real clock: 5000
        property var pending: []
        property int restarts: 0
        function nowMs() { return clock }
        function restart() { restarts += 1 }
        function take() {
            const taken = pending
            pending = []
            return taken
        }
        // A standstill of this length ended now. For `stuck` of it the
        // interface did not run.
        function stood(length, stuck) { pending = pending.concat([[clock, length, stuck || 0]]) }
    }

    // The real frame recorder, fed by hand and by a signal.
    property QtObject frames: QtObject { signal frameAvailable() }
    property FrameCadence recorder: FrameCadence { source: test.frames; hitchMs: 60 }

    function counted(count, frozenMs) { return {count: count, frozenMs: frozenMs} }
    function watchedRouter(median, late, loss, worst, grade, hiccups) {
        return {measured: true, reason: "", address: "192.168.1.1", sent: 28200,
            received: Math.round(28200 * (1 - loss / 100)), lossPercent: loss, medianMs: median, p95Ms: median * 3,
            maxMs: worst, jitterMs: median / 2, spikes: late, grade: grade, hiccups: hiccups}
    }
    function steadyStream(lossy) {
        return {seconds: 2815, fps: 59.4, pingMs: 21.3, jitterMs: 2.2, bitrateMbps: 38.4, decodeMs: 3.2,
            lossySeconds: lossy, worstLossPercent: lossy > 0 ? 6.5 : 0, drops: lossy * 2, stalledSeconds: 0,
            limitedSeconds: 0}
    }

    // Wi-Fi trouble: the router answered late when the picture stood still.
    readonly property var homeReport: ({
        title: "Fixture Game", endedAt: 1796764440, durationMs: 2820000, clockSlackMs: 3,
        link: {kind: "wifi", name: "Wi-Fi", speedMbps: 866},
        router: watchedRouter(2.8, 64, 0.3, 412.5, "fair", 11),
        stream: steadyStream(14),
        hitches: {count: 12, frozenMs: 3460, longestMs: 820, stuckMs: 36, home: counted(9, 2890),
            outside: counted(3, 570), computer: counted(0, 0), unknown: counted(0, 0), slow: counted(1, 5200)},
        incidents: [
            {atMs: 61200, lengthMs: 420, frozenMs: 420, longestMs: 420, gaps: 1, cause: "home", router: 212.4,
                routerLate: 3, routerPings: 13, stuckMs: 0, lossPercent: 2.5, pingMs: 48, jitterMs: 12, fps: 41,
                drops: 4, marks: "lp"},
            {atMs: 95400, lengthMs: 820, frozenMs: 820, longestMs: 820, gaps: 1, cause: "home", router: "lost",
                routerLate: 9, routerPings: 17, stuckMs: 0, lossPercent: 6.5, pingMs: null, jitterMs: null, fps: 22.5,
                drops: 0, marks: "l"},
            {atMs: 301000, lengthMs: 190, frozenMs: 190, longestMs: 190, gaps: 1, cause: "outside", router: null,
                routerLate: 0, routerPings: 0, stuckMs: 36, lossPercent: 0, pingMs: 21.3, jitterMs: 2, fps: 58.9,
                drops: 0, marks: ""}
        ],
        incidentsTotal: 13,
        verdict: {grade: "bad", cause: "home"},
        advice: ["use_cable", "move_closer", "pause_downloads"]
    })
    // A cable connection whose router stayed steady while the picture stood still.
    readonly property var outsideReport: ({
        title: "Fixture Game", endedAt: 1796764440, durationMs: 5460000,
        link: {kind: "ethernet", name: "Ethernet", speedMbps: 1000},
        router: watchedRouter(0.4, 0, 0, 1.9, "good", 0),
        stream: steadyStream(6),
        hitches: {count: 5, frozenMs: 1240, longestMs: 410, home: counted(0, 0), outside: counted(5, 1240),
            computer: counted(0, 0), unknown: counted(0, 0), slow: counted(0, 0)},
        incidents: [], incidentsTotal: 5,
        verdict: {grade: "fair", cause: "outside"},
        advice: ["run_test", "pause_downloads"]
    })
    // Nothing to report.
    readonly property var cleanReport: ({
        title: "", endedAt: 1796764440, durationMs: 660000,
        link: {kind: "ethernet", name: "Ethernet", speedMbps: 1000},
        router: watchedRouter(0.4, 0, 0, 1.9, "good", 0),
        stream: steadyStream(0),
        hitches: {count: 0, frozenMs: 0, longestMs: 0, home: counted(0, 0), outside: counted(0, 0),
            computer: counted(0, 0), unknown: counted(0, 0), slow: counted(0, 0)},
        incidents: [], incidentsTotal: 0,
        verdict: {grade: "good", cause: "none"},
        advice: []
    })
    // A router that ignores pings: the hiccups cannot be placed.
    readonly property var unknownReport: ({
        title: "Fixture Game", endedAt: 1796764440, durationMs: 1500000,
        link: {kind: "unknown", name: "", speedMbps: null},
        router: {measured: false, reason: "no_reply", address: "10.0.0.138", sent: 15000, received: 0},
        stream: Object.assign(steadyStream(3), {fps: null, pingMs: null, limitedSeconds: 14}),
        hitches: {count: 4, frozenMs: 980, longestMs: 400, home: counted(0, 0), outside: counted(0, 0),
            computer: counted(1, 180), unknown: counted(3, 800), slow: counted(0, 0)},
        incidents: [], incidentsTotal: 4,
        verdict: {grade: "fair", cause: "unknown"},
        advice: ["run_test", "lighter_stream"]
    })

    function check(ok, message) { if (!ok) throw new Error("Session black box: " + message) }
    function same(found, wanted, message) {
        check(JSON.stringify(found) === JSON.stringify(wanted),
            message + ": " + JSON.stringify(found) + " instead of " + JSON.stringify(wanted))
    }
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
    function capital(text) { return text.charAt(0).toUpperCase() + text.slice(1) }
    function calls(method) { return client.calls.filter(call => call.method === method) }
    function last(method) {
        const found = calls(method)
        return found.length ? found[found.length - 1] : null
    }
    // The only request the core has not answered yet.
    function pending(method, answered) {
        check(calls(method).length === answered + 1, method + " was asked " + calls(method).length
            + " times instead of " + (answered + 1))
        return last(method)
    }

    function telemetry(extra) {
        return Object.assign({type: "telemetry", framesPerSecond: 60.019, pingMs: 18.24, jitterMs: 1.4,
            packetLossPercent: 0, decodeTimeMs: 3.126, bitrateMbps: 42.5, transportFrameProgressStalled: false},
            extra || {})
    }
    // One second of play.
    function second(extra) {
        cadence.clock += 1000
        SessionBlackBox.acceptEvent(telemetry(extra))
    }
    function play(seconds) {
        for (let index = 0; index < seconds; ++index) second()
    }
    function startGame(name) {
        SessionBlackBox.sessionId = name
        SessionBlackBox.streaming = true
    }
    function endGame() {
        SessionBlackBox.streaming = false
        SessionBlackBox.sessionId = ""
    }
    // Waits without letting the application run, so that nothing else happens.
    function wait(ms) {
        const until = Date.now() + ms
        while (Date.now() < until) {}
    }

    function checkRecorder() {
        // By hand: a gap counts from 60 ms on, and a pause is not a gap.
        recorder.observe(1000)
        recorder.observe(1016)
        recorder.observe(1100)
        same(recorder.take(), [[1100, 84, 0]], "a late image")
        same(recorder.take(), [], "standstills are handed over once")
        recorder.restart()
        recorder.observe(5000)
        recorder.observe(5059)
        recorder.observe(5119)
        same(recorder.take(), [[5119, 60, 0]], "a pause is not a standstill, a gap of the limit is one")
        // A broken stream does not fill the memory.
        for (let index = 1; index <= 200; ++index) recorder.observe(5119 + index * 100)
        check(recorder.take().length === 64, "too many standstills are kept")
        recorder.hitchMs = 1
        check(recorder.hitchMs === 10, "the limit can be set too low")
        recorder.hitchMs = 60

        // The interface is looked at every 10 ms. While it runs, a late
        // image is the doing of something else.
        const ticks = (from, to) => { for (let at = from; at <= to; at += 10) recorder.tick(at) }
        recorder.restart()
        recorder.observe(30000)
        ticks(30000, 30290)
        recorder.observe(30300)
        same(recorder.take(), [[30300, 300, 0]], "a late image while the interface ran")
        // Stuck from 30310 to 30500, and seen running again before the image.
        ticks(30300, 30310)
        recorder.observe(30316)
        recorder.tick(30500)
        recorder.observe(30501)
        same(recorder.take(), [[30501, 185, 184]], "a stuck interface, seen before the image")
        // Stuck from 30510 to 30700, and the image is handled first: what
        // comes after it belongs to the next gap.
        recorder.tick(30510)
        recorder.observe(30517)
        recorder.observe(30700)
        recorder.tick(30701)
        ticks(30710, 30990)
        recorder.observe(31000)
        same(recorder.take(), [[30700, 183, 183], [31000, 300, 1]], "a stuck interface, seen after the image")
        // Stuck for 40 ms of a long gap; 34 ms of silence is not stuck.
        ticks(31000, 31020)
        ticks(31060, 31290)
        recorder.observe(31300)
        recorder.tick(31300)
        ticks(31334, 31394)
        recorder.observe(31400)
        same(recorder.take(), [[31300, 300, 40], [31400, 100, 0]], "a short block, and a silence under the limit")
        // A pause forgets what the interface did before it.
        recorder.tick(31400)
        recorder.tick(31500)
        recorder.restart()
        recorder.tick(31510)
        recorder.observe(31515)
        ticks(31520, 31610)
        recorder.observe(31615)
        same(recorder.take(), [[31615, 100, 0]], "the interface before a pause")

        // By the signal of the stream, on the recorder's own clock. Nobody
        // looks at the interface: it is not said to be stuck.
        recorder.probing = true
        recorder.probing = false
        recorder.restart()
        const before = recorder.nowMs()
        frames.frameAvailable()
        frames.frameAvailable()
        wait(90)
        frames.frameAvailable()
        const found = recorder.take()
        check(found.length === 1 && found[0][1] >= 85 && found[0][1] < 2000
            && found[0][0] >= before + 85 && found[0][0] <= recorder.nowMs() && found[0][2] === 0,
            "the signal of the stream is not timed: " + JSON.stringify(found))
        // With the probe on, this wait keeps the interface from running for
        // real: the standstill is its doing from end to end.
        recorder.probing = true
        check(recorder.probing, "the probe did not start")
        recorder.restart()
        frames.frameAvailable()
        wait(90)
        frames.frameAvailable()
        const stuck = recorder.take()
        check(stuck.length === 1 && stuck[0][1] >= 85 && stuck[0][2] >= 85 && stuck[0][2] <= stuck[0][1],
            "a stuck interface is not seen: " + JSON.stringify(stuck))
        recorder.probing = false
        check(!recorder.probing, "the probe did not stop")
    }

    function run(host) {
        const screen = find(host, "desktopSettingsScreen")
        check(screen !== null, "the desktop settings screen is missing")
        check(find(screen, "networkDoctorPanel") !== null, "the network doctor left the Network page")
        const panel = find(screen, "sessionBlackBoxPanel")
        check(panel !== null, "the Network page does not show the last game")
        const empty = find(panel, "sessionBlackBoxEmpty")
        const verdict = find(panel, "sessionBlackBoxVerdict")
        const advice = find(panel, "sessionBlackBoxAdvice")
        const sources = find(panel, "sessionBlackBoxSources")
        const router = find(panel, "sessionBlackBoxRouter")
        const stream = find(panel, "sessionBlackBoxStream")
        const copy = find(panel, "sessionBlackBoxCopy")
        const pill = find(panel, "sessionBlackBoxRouterGrade")
        check(empty && verdict && advice && sources && router && stream && copy && pill, "a part of the panel is missing")
        const adviceShown = () => findAll(advice, "sessionBlackBoxAdviceLine", []).map(item => item.text)
        const box = SessionBlackBox

        checkRecorder()

        // Without a game nothing is watched: only the last review is asked for.
        check(box.phase === "idle" && calls("doctor.session.start").length === 0, "a watch started without a game")
        const asked = pending("doctor.session.last", 0)
        check(empty.visible && empty.title === qsTr("No game reviewed yet") && empty.description !== ""
            && !verdict.visible && !advice.visible && !sources.visible && !router.visible && !stream.visible,
            "the empty state")
        client.responseReceived(asked.id, {report: null})
        check(box.report === null && empty.visible, "no review is not a review")

        // The limit of a standstill follows the image rate.
        box.cadence = cadence
        box.inFront = true
        box.decoderLimited = false
        box.title = "Fixture Game"
        box.fps = 30
        check(box.hitchMs === 83, "limit at 30 images per second: " + box.hitchMs)
        box.fps = 240
        check(box.hitchMs === 50, "limit at 240 images per second: " + box.hitchMs)
        box.fps = 60

        // A game is watched from its first image.
        box.sessionId = "session-1"
        check(box.phase === "idle" && calls("doctor.session.start").length === 0, "a watch started before the stream")
        box.streaming = true
        let start = pending("doctor.session.start", 0)
        check(box.phase === "watching" && start.timeout === 15000 && cadence.restarts === 1, "the start of a watch")
        check(empty.visible && empty.title === qsTr("The black box is watching this game"), "the watching state")
        // The core answers 40 ms after its watch started: that moment is zero.
        cadence.clock = 5040
        client.responseReceived(start.id, {watchId: "watch-7", elapsedMs: 40,
            link: {kind: "wifi", name: "Wi-Fi", speedMbps: 866}, router: {address: "192.168.1.1", reason: ""}})

        second()
        box.acceptEvent({type: "log", event: "queue-dropped", media: "video-decode", unit: "frames", count: 3})
        box.acceptEvent({type: "log", event: "queue-dropped", media: "audio", unit: "packets", count: 9})
        second({packetLossPercent: 2.5, transportFrameProgressStalled: true})
        cadence.clock += 400
        cadence.stood(180, 150.4)
        cadence.clock -= 400
        box.decoderLimited = true
        second({pingMs: null, decodeTimeMs: undefined, jitterMs: NaN})
        box.decoderLimited = false
        box.acceptEvent(telemetry({sessionId: "another-session"}))
        // The stream drops and comes back in the same game: one watch, and
        // the standstill across the cut is kept.
        box.streaming = false
        box.acceptEvent(telemetry())
        cadence.clock += 4000
        box.streaming = true
        check(calls("doctor.session.start").length === 1 && cadence.restarts === 1, "a reconnection restarted the watch")
        cadence.stood(4200)
        play(87)
        check(calls("doctor.session.feed").length + calls("doctor.session.finish").length === 0,
            "the core was asked something during the game")

        // The game ends: everything is handed over at once and reviewed.
        cadence.clock += 500
        endGame()
        let finish = pending("doctor.session.finish", 0)
        check(box.phase === "reviewing" && finish.timeout === 30000 && calls("doctor.session.feed").length === 0,
            "the end of a short game")
        check(finish.params.watchId === "watch-7" && finish.params.title === "Fixture Game"
            && finish.params.durationMs === 94540 && finish.params.clockSlackMs === 0,
            "what is said of the game: " + JSON.stringify([finish.params.watchId, finish.params.title,
            finish.params.durationMs, finish.params.clockSlackMs]))
        check(finish.params.seconds.length === 90, "seconds handed over: " + finish.params.seconds.length)
        same(finish.params.seconds.slice(0, 4), [
            [1040, 60.02, 18.24, 1.4, 0, 3.13, 42.5, 0, 0],
            [2040, 60.02, 18.24, 1.4, 2.5, 3.13, 42.5, 3, 1],
            [3040, 60.02, null, null, 0, null, 42.5, 0, 2],
            [8040, 60.02, 18.24, 1.4, 0, 3.13, 42.5, 0, 0]
        ], "the seconds of the game")
        same(finish.params.hitches, [[2440, 180, 150], [7040, 4200, 0]], "the standstills of the game")
        check(empty.visible && empty.title === qsTr("Looking at the hiccups of this game…") && !verdict.visible,
            "the reviewing state")
        client.responseReceived(finish.id, {report: homeReport})
        check(box.phase === "idle" && box.fresh && box.report.verdict.cause === "home", "the review was not kept")

        // The review, in words.
        check(!empty.visible && verdict.visible && advice.visible && sources.visible && router.visible && stream.visible,
            "the review is not shown")
        check(verdict.title === qsTr("The hiccups came from your home network") && verdict.glyph === "info",
            "home verdict: " + verdict.title)
        check(verdict.description.indexOf("Fixture Game · ") === 0
            && verdict.description.indexOf(qsTr("%1 played").arg(qsTr("%1 min").arg(47))) > 0
            && verdict.description.indexOf(qsTr("The picture stood still %1 times, for %2 in all. The longest lasted %3.")
                .arg(12).arg(box.frozen(3460)).arg(qsTr("%1 ms").arg(820))) > 0
            && verdict.description.indexOf(qsTr("Your router answered late at the same moments: the trouble is between this computer and the router.")) > 0,
            "home explanation: " + verdict.description)
        same(adviceShown(), [
            qsTr("Connect this computer to the router with a network cable. It is the most effective fix."),
            qsTr("If a cable is not possible, move closer to the router or use its 5 GHz network."),
            qsTr("Pause downloads, videos and updates on the other devices of your home.")
        ], "home advice")
        check(sources.description.indexOf(qsTr("Home network") + " 9 · " + qsTr("Elsewhere") + " 3") === 0
            && sources.description.indexOf(qsTr("Not counted: %1 when the game itself sent few images, as in a loading screen.")
                .arg(box.frozen(5200))) > 0, "sources: " + sources.description)
        check(router.description.indexOf(qsTr("Wi-Fi") + " · ") === 0 && router.description.indexOf("192.168.1.1") > 0
            && router.description.indexOf("64") > 0 && pill.label === qsTr("Fair"), "router: " + router.description)
        check(stream.description === qsTr("%1 images per second").arg(59) + " · " + qsTr("ping %1 ms").arg(21)
            + " · " + qsTr("lost packets during %1 s").arg(14), "stream: " + stream.description)
        check(box.frozen(820) === qsTr("%1 ms").arg(820) && box.frozen(12400) === qsTr("%1 s").arg(12)
            && box.played(20000) === qsTr("%1 min").arg(1)
            && box.played(5460000) === qsTr("%1 h %2 min").arg(1).arg("31"), "lengths of time")
        const text = box.reportText(box.report)
        check(text.indexOf("Session black box report - Fixture Game - 2820 s") === 0
            && text.indexOf("clocks within 3 ms)") > 0
            && text.indexOf("Link: wifi \"Wi-Fi\" 866 Mbps") > 0 && text.indexOf("Verdict: home (bad)") > 0
            && text.indexOf("Standstills: 12, frozen 3460 ms, longest 820 ms, interface stuck 36 ms - home 9/2890 ms,"
                + " outside 3/570 ms") > 0
            && text.indexOf("slow 1/5200 ms") > 0 && text.indexOf("Router 192.168.1.1: median 2.8 ms") > 0
            && text.indexOf("late 64, hiccups 11, grade fair") > 0 && text.indexOf("lossy 14 s (worst 6.5 %)") > 0
            && text.indexOf("Advice: use_cable, move_closer, pause_downloads") > 0
            && text.indexOf("Incidents (3 of 13") > 0 && text.indexOf(" 61.2: 420/1 home r=212.4 (3/13) lp 2.5 48 41") > 0
            && text.indexOf(" 95.4: 820/1 home r=lost (9/17) l 6.5 - 22.5") > 0
            && text.indexOf(" 301.0: 190/1 outside r=- ui=36 - 0 21.3 58.9") > 0, "report text:\n" + text)

        // The result must fit its panel at this width.
        for (const item of [verdict, advice, sources, router, stream]) {
            check(item.width === panel.width && item.height > 0, item.objectName + " is not laid out")
        }
        for (const item of [copy, pill]) {
            const left = item.mapToItem(panel, 0, 0).x
            check(left >= 0 && left + item.width <= panel.width, item.objectName + " leaves the panel")
        }

        // A game too short to judge leaves the last review in place.
        startGame("session-2")
        start = pending("doctor.session.start", 1)
        check(!box.fresh && cadence.restarts === 2, "a new game did not start a new watch")
        // This answer took 20 ms to come: the watch started somewhere in
        // between, and the core is told how unsure that is.
        cadence.clock += 30
        client.responseReceived(start.id, {watchId: "watch-8", elapsedMs: 10})
        play(5)
        endGame()
        finish = pending("doctor.session.finish", 1)
        check(finish.params.watchId === "watch-8" && finish.params.seconds.length === 5
            && finish.params.clockSlackMs === 10 && finish.params.seconds[0][0] === 1020,
            "the short game: " + JSON.stringify([finish.params.clockSlackMs, finish.params.seconds[0]]))
        client.responseReceived(finish.id, {report: null, reason: "too_short"})
        check(box.phase === "idle" && !box.fresh && box.report.verdict.cause === "home" && verdict.visible,
            "a short game replaced the last review")

        // A long game is handed over piece by piece.
        startGame("session-3")
        start = pending("doctor.session.start", 2)
        client.responseReceived(start.id, {watchId: "watch-9", elapsedMs: 0})
        const zero = cadence.clock
        for (let index = 0; index < 4500; ++index) {
            if (index >= 3 && index < 2103) cadence.stood(100)
            second()
        }
        endGame()
        let feed = pending("doctor.session.feed", 0)
        check(feed.params.watchId === "watch-9" && feed.params.seconds.length === 2000
            && feed.params.hitches.length === 2000 && feed.params.seconds[0][0] === 1000
            && feed.params.hitches[0][0] === 3000 && feed.timeout === 30000 && calls("doctor.session.finish").length === 2,
            "the first piece of a long game")
        client.responseReceived(feed.id, {seconds: 2000, hitches: 2000})
        feed = pending("doctor.session.feed", 1)
        check(feed.params.seconds.length === 2000 && feed.params.hitches.length === 100
            && feed.params.seconds[0][0] === 2001000 && feed.params.hitches[0][0] === 2003000,
            "the second piece of a long game")
        client.responseReceived(feed.id, {seconds: 4000, hitches: 2100})
        finish = pending("doctor.session.finish", 2)
        check(finish.params.watchId === "watch-9" && finish.params.seconds.length === 500
            && finish.params.hitches.length === 0 && finish.params.seconds[499][0] === 4500000
            && finish.params.durationMs === cadence.clock - zero, "the end of a long game")
        client.responseReceived(finish.id, {report: outsideReport})
        check(box.fresh && verdict.title === qsTr("The hiccups did not come from your home network"), "outside verdict")
        same(adviceShown(), [
            qsTr("Run the network test (Settings, Network) at a moment when the game stutters: it can tell your internet line from the game server."),
            qsTr("Pause downloads, videos and updates on the other devices of your home.")
        ], "outside advice")
        check(sources.description === qsTr("Elsewhere") + " 5" && pill.label === qsTr("Good")
            && router.description.indexOf(qsTr("Network cable") + " · ") === 0, "outside details")

        // The core lost its watch (it was restarted): the rest is reviewed alone.
        startGame("session-4")
        start = pending("doctor.session.start", 3)
        client.responseReceived(start.id, {watchId: "watch-10", elapsedMs: 0})
        play(2500)
        endGame()
        feed = pending("doctor.session.feed", 2)
        client.requestFailed(feed.id, "no_watch", "No such watch")
        finish = pending("doctor.session.finish", 3)
        check(box.phase === "reviewing" && finish.params.watchId === "" && finish.params.seconds.length === 500,
            "a lost watch stops the review")
        client.responseReceived(finish.id, {report: cleanReport})
        check(box.fresh && verdict.title === qsTr("No hiccup during this game") && verdict.glyph === "check"
            && !advice.visible && !sources.visible && verdict.description.indexOf(" · ") > 0
            && verdict.description.indexOf(qsTr("The picture never stood still long enough to be noticed.")) > 0,
            "clean verdict: " + verdict.title + " / " + verdict.description)

        // A watch that could not start: the game is reviewed without the
        // router, and only its end when it is long.
        startGame("session-5")
        start = pending("doctor.session.start", 4)
        client.requestFailed(start.id, "internal_error", "No watch")
        play(2300)
        endGame()
        finish = pending("doctor.session.finish", 4)
        check(calls("doctor.session.feed").length === 3 && finish.params.watchId === ""
            && finish.params.seconds.length === 2000 && finish.params.seconds[0][0] === 301000,
            "a game without a watch")
        client.responseReceived(finish.id, {report: unknownReport})
        check(verdict.title === qsTr("Hiccups were seen, but their source could not be found")
            && pill.label === qsTr("Not tested")
            && router.description === qsTr("Your router did not answer. Some routers ignore pings: this is not a fault.")
            && stream.description === capital(qsTr("lost packets during %1 s").arg(3)),
            "unknown verdict: " + router.description + " / " + stream.description)
        check(sources.description === qsTr("This computer") + " 1 · " + qsTr("Unknown") + " 3", "unknown sources")
        check(adviceShown().length === 2 && adviceShown()[1].indexOf(qsTr("Settings")) > 0, "decoder advice")
        check(verdict.description.indexOf(qsTr("Your router could not be watched during the game, so the hiccups cannot be placed.")) > 0,
            "unknown explanation: " + verdict.description)
        // A router that was watched but is late all the time says nothing either.
        box.report = Object.assign({}, unknownReport, {router: watchedRouter(3.1, 9400, 31.5, 480, "bad", 2600)})
        check(verdict.description.indexOf(qsTr("Your router often answered late during the whole game, so its late answers cannot be tied to the hiccups.")) > 0
            && pill.label === qsTr("Bad"), "explanation with a router that is often late: " + verdict.description)
        // A computer that was too busy is named, with what to try first.
        box.report = Object.assign({}, unknownReport, {verdict: {grade: "fair", cause: "computer"},
            advice: ["close_programs", "lighter_stream"]})
        check(verdict.title === qsTr("This computer had trouble keeping up with the stream")
            && verdict.description.indexOf(qsTr("At those moments this computer was too busy to decode and show the images in time.")) > 0,
            "computer explanation: " + verdict.title + " / " + verdict.description)
        same(adviceShown(), [
            qsTr("Close the other programs that use the processor or the graphics card while you play."),
            qsTr("This computer struggled to keep up with the stream: lower the resolution or the frame rate in Settings, Stream.")
        ], "computer advice")
        box.report = unknownReport

        // The answer to `start` may come after the game: the review waits for it.
        startGame("session-6")
        start = pending("doctor.session.start", 5)
        play(70)
        endGame()
        check(box.phase === "reviewing" && calls("doctor.session.finish").length === 5, "the review did not wait")
        client.responseReceived(start.id, {watchId: "watch-12", elapsedMs: 70000})
        finish = pending("doctor.session.finish", 5)
        check(finish.params.watchId === "watch-12" && finish.params.seconds[0][0] === 1000
            && finish.params.durationMs === 70000, "a late start answer: " + JSON.stringify(finish.params.seconds[0]))
        // A review that fails leaves the last one, and the watch is ended.
        client.requestFailed(finish.id, "internal_error", "The review failed")
        const closing = pending("doctor.session.finish", 6)
        check(box.phase === "idle" && box.report.verdict.cause === "unknown" && closing.params.watchId === "watch-12"
            && closing.params.seconds.length === 0, "a failed review")
        client.responseReceived(closing.id, {report: null, reason: "too_short"})
        check(box.report.verdict.cause === "unknown", "the closing answer was taken for a review")

        // A game that starts during a review is watched once the review is over.
        startGame("session-7")
        start = pending("doctor.session.start", 6)
        client.responseReceived(start.id, {watchId: "watch-13", elapsedMs: 0})
        play(70)
        endGame()
        finish = pending("doctor.session.finish", 7)
        startGame("session-8")
        check(box.phase === "reviewing" && calls("doctor.session.start").length === 7, "a watch started during a review")
        client.responseReceived(finish.id, {report: homeReport})
        start = pending("doctor.session.start", 7)
        check(box.phase === "watching" && box.watching === "session-8", "the next game is not watched")
        client.responseReceived(start.id, {watchId: "watch-14", elapsedMs: 0})
        // A game replaced by another one ends the first watch.
        play(3)
        box.sessionId = "session-9"
        finish = pending("doctor.session.finish", 8)
        check(finish.params.watchId === "watch-14" && box.phase === "reviewing", "a replaced game")
        client.responseReceived(finish.id, {report: null, reason: "too_short"})
        start = pending("doctor.session.start", 8)
        client.responseReceived(start.id, {watchId: "watch-15", elapsedMs: 0})
        endGame()
        finish = pending("doctor.session.finish", 9)
        client.responseReceived(finish.id, {report: null, reason: "too_short"})

        // What is not a standstill: the first moments of a stream, what
        // happens behind another window, and the end of a game.
        startGame("session-10")
        start = pending("doctor.session.start", 9)
        client.responseReceived(start.id, {watchId: "watch-16", elapsedMs: 0})
        const restarts = cadence.restarts
        cadence.clock += 1900
        cadence.stood(300)
        second()
        cadence.stood(300)
        second()
        // Seen until the application leaves the front, then not.
        cadence.stood(150)
        box.inFront = false
        cadence.clock += 2000
        cadence.stood(1800)
        second()
        cadence.stood(400)
        check(cadence.restarts === restarts, "the recorder restarted too early")
        box.inFront = true
        check(cadence.restarts === restarts + 1, "coming back to the front did not restart the recorder")
        play(3)
        cadence.clock += 1900
        cadence.stood(200, 120.6)
        // The stream ends: its last image stays until the application
        // repaints, and it repaints again once the stream has stopped.
        cadence.clock += 700
        cadence.stood(650)
        box.streaming = false
        cadence.clock += 700
        cadence.stood(700)
        box.sessionId = ""
        finish = pending("doctor.session.finish", 10)
        same(finish.params.hitches, [[2900, 300, 0], [3900, 150, 0], [11800, 200, 121]], "what is not a standstill")
        check(finish.params.durationMs === 12500 && finish.params.seconds.length === 6
            && finish.params.seconds[2][0] === 6900, "the game around what is not a standstill: "
            + JSON.stringify([finish.params.durationMs, finish.params.seconds.length]))
        client.responseReceived(finish.id, {report: null, reason: "too_short"})
        check(box.phase === "idle" && calls("doctor.session.last").length === 1, "the end of the checks")

        // Leave the asked state on screen.
        const state = option("--fork-state", "home")
        box.report = state === "empty" ? null : state === "outside" ? outsideReport : state === "clean" ? cleanReport
            : state === "unknown" ? unknownReport : homeReport
        box.fresh = state !== "empty"
        const content = find(screen, "desktopSettingsContent")
        if (content) {
            const top = panel.mapToItem(content.contentItem, 0, 0).y - 12
            content.contentY = Math.max(0, Math.min(top, content.contentHeight - content.height))
        }
        if (state === "overlay") {
            ShellStore.lastSessionReport = {gameTitle: "Fixture Game", durationMs: 2820000, transport: "NVST",
                mediaBackend: "D3D11VA", firstFrameLatencyMs: 812, recoveries: 0, decoderErrors: 0, outputErrors: 0,
                drops: {videoDropCount: 31}}
            AppController.showOverlay("session-report")
            const report = find(host, "desktopSessionReport")
            check(report !== null, "the end-of-session screen is not shown")
            const card = find(report, "sessionBlackBoxCard")
            check(card !== null && card.visible && card.height > 0, "the end-of-session screen has no black box card")
            check(find(card, "sessionBlackBoxHeadline").text === qsTr("The hiccups came from your home network")
                && findAll(card, "sessionBlackBoxAdviceLine", []).length === 3
                && find(card, "sessionBlackBoxSources").text.indexOf(qsTr("Home network") + " 9") === 0,
                "the card of the end-of-session screen")
            // Nothing to say about a game that was not reviewed.
            box.fresh = false
            check(!card.visible, "the card shows a review that is not about this game")
            box.fresh = true
        }
        return true
    }
}
