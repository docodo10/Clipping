pragma Singleton
import QtQuick
import OpenNOW

// Fork: the black box of a game session.
//
// While a game is streamed this object keeps what the stream measures each
// second and every moment the picture stood still, with how much of it the
// interface of the application was stuck (FrameCadence), and asks the core
// to watch the home router. When the game ends it hands everything
// to the core, which says where each standstill came from
// (native/opennow-core/src/doctor/session.rs and review.rs).
//
// It only listens: nothing here changes how a game is streamed. And it asks
// the core nothing before a game starts or a screen wants the last review.
QtObject {
    id: root

    // What is watched. Bound to the application; a fixture sets them itself.
    property string sessionId: String(ShellStore.activeSession && ShellStore.activeSession.sessionId || "")
    property bool streaming: ShellStore.activeSession !== null && ShellStore.streamerStatus === "streaming"
        && !ShellStore.streamerStopExpected
    property real fps: Number(ShellStore.negotiatedStreamProfile.fps || 0)
    property string title: String(ShellStore.selectedGame && ShellStore.selectedGame.title || "")
    property bool decoderLimited: ShellStore.connectionHealth.decoderLimited
    property bool coreReady: ShellStore.ready
    // A picture is only seen while the application is in front.
    property bool inFront: Qt.application.state === Qt.ApplicationActive
    property var cadence: FrameCadence {
        source: NativeStreamRuntime
        hitchMs: root.hitchMs
        // The interface is only timed while a game is recorded.
        probing: root.phase === "watching"
    }

    // No new image for this long is a standstill a player can see: two and a
    // half images late, and never less than 50 ms.
    readonly property int hitchMs: Math.max(50, Math.round(2500 / (fps > 0 ? fps : 60)))
    // What is not judged. A stream that starts has no steady pace yet. And
    // the recorder hears every repaint the application asks for, not only
    // new images: as a stream stops there are several, far apart, and the
    // last image of a game is followed by its end, not by a standstill.
    readonly property int warmupMs: 2000
    readonly property int closingMs: 500
    // The core takes this many rows in one request (MAX_ROWS in session.rs)
    // and keeps this much of a game (MAX_SECONDS, MAX_HITCHES).
    readonly property int maximumRows: 2000
    readonly property int maximumSeconds: 12 * 3600
    readonly property int maximumHitches: 20000

    // "idle", "watching" while a game is recorded, "reviewing" while the core
    // goes through it.
    property string phase: "idle"
    // The session being recorded, or "".
    property string watching: ""
    // The review of the last game: the one that just ended, or the one the
    // core kept from an earlier run of the application.
    property var report: null
    // True when the review is about a game that ended since the application
    // started: the end-of-session screen shows it.
    property bool fresh: false

    // True once a screen wants the review the core kept from an earlier run.
    property bool lastWanted: false

    property string watchId: ""
    property string watchedTitle: ""
    // When the watch began, and when its stream last stopped (0 while it
    // runs), on the cadence clock.
    property real beganMs: 0
    property real stoppedMs: 0
    // The moment the core started its watch, on the cadence clock, and how
    // far off that may be: the core says how long its watch has run, but not
    // how long its answer took to arrive.
    property real zeroMs: 0
    property real clockSlackMs: 0
    property var seconds: []
    property var hitches: []
    property int drops: 0
    property string startRequest: ""
    property string lastRequest: ""
    // What is left to hand over once a game ended, and the request doing it.
    property var handover: null
    property string handoverRequest: ""
    property bool handoverFinal: false

    onSessionIdChanged: sync()
    onStreamingChanged: {
        if (phase === "watching")
            stoppedMs = streaming ? 0 : cadence.nowMs()
        sync()
    }
    onInFrontChanged: {
        if (phase !== "watching")
            return
        if (inFront) {
            // Whatever happened behind another window was not seen.
            collectHitches(false)
            cadence.restart()
        } else {
            collectHitches(true)
        }
    }
    onPhaseChanged: sync()
    onCoreReadyChanged: {
        sync()
        askLast()
    }
    Component.onCompleted: sync()

    function sync() {
        if (watching !== "" && sessionId !== watching)
            end()
        if (watching === "" && phase === "idle" && streaming && sessionId !== "" && coreReady)
            begin()
    }

    // Called by a screen that shows the last review.
    function wantLast() {
        lastWanted = true
        askLast()
    }

    function askLast() {
        if (lastWanted && coreReady && report === null && lastRequest === "")
            lastRequest = CoreClient.request("doctor.session.last", {}, 15000)
    }

    function begin() {
        watching = sessionId
        watchedTitle = title
        watchId = ""
        seconds = []
        hitches = []
        drops = 0
        fresh = false
        // The pause before a game is not a standstill.
        cadence.restart()
        cadence.take()
        zeroMs = cadence.nowMs()
        clockSlackMs = 0
        beganMs = zeroMs
        stoppedMs = 0
        phase = "watching"
        startRequest = CoreClient.request("doctor.session.start", {}, 15000)
    }

    // Takes what the recorder found since the last time. `seen` is false
    // for what the player could not see.
    function collectHitches(seen) {
        const taken = cadence.take()
        if (!seen)
            return
        for (let index = 0; index < taken.length && hitches.length < maximumHitches; ++index) {
            const at = Number(taken[index][0])
            const gap = Number(taken[index][1])
            if (at - gap >= beganMs + warmupMs)
                hitches.push([at, gap, Number(taken[index][2]) || 0])
        }
    }

    function acceptEvent(event) {
        if (phase !== "watching" || !event)
            return
        if (event.sessionId && String(event.sessionId) !== watching)
            return
        if (event.event === "queue-dropped") {
            const count = Number(event.count)
            if (event.unit === "frames" && Number.isSafeInteger(count) && count > 0)
                drops += count
            return
        }
        if (event.type !== "telemetry" || !streaming)
            return
        collectHitches(inFront)
        if (seconds.length >= maximumSeconds)
            return
        // A measurement the stream did not give stays unknown, never zero.
        const measured = value => value === null || value === undefined
            || !Number.isFinite(Number(value)) ? null : Math.round(Number(value) * 100) / 100
        seconds.push([cadence.nowMs(), measured(event.framesPerSecond), measured(event.pingMs),
            measured(event.jitterMs), measured(event.packetLossPercent), measured(event.decodeTimeMs),
            measured(event.bitrateMbps), drops,
            (event.transportFrameProgressStalled === true ? 1 : 0) + (decoderLimited ? 2 : 0)])
        drops = 0
    }

    function end() {
        collectHitches(inFront)
        // The game ended with its stream.
        const endMs = stoppedMs > 0 ? stoppedMs : cadence.nowMs()
        handover = {
            watchId: watchId,
            title: watchedTitle,
            endMs: endMs,
            seconds: seconds,
            hitches: hitches.filter(row => row[0] < endMs - closingMs)
        }
        watching = ""
        watchId = ""
        seconds = []
        hitches = []
        drops = 0
        phase = "reviewing"
        step()
    }

    // Hands the game over piece by piece, then asks for the review.
    function step() {
        // The answer to `start` names the watch and sets the clock: wait for it.
        if (!handover || handoverRequest !== "" || startRequest !== "")
            return
        const pack = handover
        const zero = zeroMs
        const since = value => Math.max(0, Math.round(Number(value) - zero))
        const rows = list => list.map(row => [since(row[0])].concat(row.slice(1)))
        const length = value => Math.max(0, Math.round(Number(value) || 0))
        const standstills = list => list.map(row => [since(row[0]), length(row[1]), length(row[2])])
        let large = pack.seconds.length > maximumRows || pack.hitches.length > maximumRows
        if (large && pack.watchId === "") {
            // Without a watch the core takes no pieces: the end of the game
            // is reviewed alone.
            pack.seconds = pack.seconds.slice(-maximumRows)
            pack.hitches = pack.hitches.slice(-maximumRows)
            large = false
        }
        handoverFinal = !large
        handoverRequest = large
            ? CoreClient.request("doctor.session.feed", {
                watchId: pack.watchId,
                seconds: rows(pack.seconds.splice(0, maximumRows)),
                hitches: standstills(pack.hitches.splice(0, maximumRows))
            }, 30000)
            : CoreClient.request("doctor.session.finish", {
                watchId: pack.watchId,
                title: pack.title,
                durationMs: since(pack.endMs),
                clockSlackMs: Math.ceil(clockSlackMs),
                seconds: rows(pack.seconds),
                hitches: standstills(pack.hitches)
            }, 30000)
        if (handoverRequest === "")
            abandon()
    }

    // Gives up on a review. A watch whose name is known is ended all the
    // same, so that the core does not keep pinging the router for nothing.
    function abandon() {
        const pack = handover
        handover = null
        handoverRequest = ""
        if (pack && pack.watchId !== "")
            CoreClient.request("doctor.session.finish", {watchId: pack.watchId, seconds: [], hitches: []}, 15000)
        phase = "idle"
    }

    property Connections stream: Connections {
        target: NativeStreamRuntime
        function onEventReceived(event) { root.acceptEvent(event) }
    }

    property Connections core: Connections {
        target: CoreClient
        function onResponseReceived(id, result) {
            if (id === "")
                return
            if (id === root.startRequest) {
                root.startRequest = ""
                // The watch started after the request left and before
                // "now less its age": the middle is off by half the gap at most.
                const elapsed = Number(result && result.elapsedMs)
                if (Number.isFinite(elapsed) && elapsed >= 0) {
                    const latest = Math.max(root.zeroMs, root.cadence.nowMs() - elapsed)
                    root.clockSlackMs = (latest - root.zeroMs) / 2
                    root.zeroMs += root.clockSlackMs
                }
                const name = String(result && result.watchId || "")
                if (root.handover)
                    root.handover.watchId = name
                else
                    root.watchId = name
                root.step()
            } else if (id === root.handoverRequest) {
                root.handoverRequest = ""
                if (!root.handoverFinal) {
                    root.step()
                    return
                }
                root.handover = null
                if (result && result.report) {
                    root.report = result.report
                    root.fresh = true
                }
                root.phase = "idle"
            } else if (id === root.lastRequest) {
                root.lastRequest = ""
                if (root.report === null && result && result.report)
                    root.report = result.report
            }
        }
        function onRequestFailed(id, code, message) {
            if (id === "")
                return
            if (id === root.startRequest) {
                // The game is recorded all the same, without the router.
                root.startRequest = ""
                root.step()
            } else if (id === root.handoverRequest) {
                root.handoverRequest = ""
                if (!root.handoverFinal && code === "no_watch" && root.handover) {
                    // The core lost the watch: review what is left without it.
                    root.handover.watchId = ""
                    root.step()
                } else {
                    root.abandon()
                }
            } else if (id === root.lastRequest) {
                root.lastRequest = ""
            }
        }
    }

    // --- What a review says, in words. Shared by the end-of-session screen
    // --- and the Network settings page.

    function ms(value) {
        const number = Number(value)
        if (value === null || value === undefined || !isFinite(number)) return "–"
        return number < 10 ? number.toLocaleString(Qt.locale(), "f", 1) : String(Math.round(number))
    }

    function percent(value) {
        const number = Number(value) || 0
        return number === 0 ? "0" : number.toLocaleString(Qt.locale(), "f", 1)
    }

    // How long a game lasted.
    function played(value) {
        const minutes = Math.max(1, Math.round(Number(value || 0) / 60000))
        return minutes < 60 ? qsTr("%1 min").arg(minutes)
            : qsTr("%1 h %2 min").arg(Math.floor(minutes / 60)).arg(String(minutes % 60).padStart(2, "0"))
    }

    // How long the picture stood still.
    function frozen(value) {
        const number = Math.max(0, Number(value || 0))
        if (number < 950) return qsTr("%1 ms").arg(Math.round(number))
        return qsTr("%1 s").arg(number < 9950 ? (number / 1000).toLocaleString(Qt.locale(), "f", 1)
            : String(Math.round(number / 1000)))
    }

    function count(found, part) {
        return Number(found && found.hitches && found.hitches[part] && found.hitches[part].count || 0)
    }

    function grade(found) {
        return String(found && found.verdict && found.verdict.grade || "")
    }

    function gradeLabel(grade) {
        return grade === "good" ? qsTr("Good") : grade === "fair" ? qsTr("Fair")
            : grade === "bad" ? qsTr("Bad") : qsTr("Not tested")
    }

    // Which game a review is about: its name, when it ended and how long it lasted.
    function gameText(found) {
        if (!found) return ""
        const parts = found.title ? [String(found.title)] : []
        if (found.endedAt)
            parts.push(new Date(Number(found.endedAt) * 1000).toLocaleString(Qt.locale(), Locale.ShortFormat))
        parts.push(qsTr("%1 played").arg(played(found.durationMs)))
        return parts.join(" · ")
    }

    function headline(found) {
        if (!found || !found.verdict) return ""
        const total = Number(found.hitches && found.hitches.count || 0)
        if (found.verdict.grade === "good" || found.verdict.cause === "none")
            return total === 0 ? qsTr("No hiccup during this game") : qsTr("Almost no hiccup during this game")
        switch (found.verdict.cause) {
        case "home": return qsTr("The hiccups came from your home network")
        case "outside": return qsTr("The hiccups did not come from your home network")
        case "computer": return qsTr("This computer had trouble keeping up with the stream")
        case "mixed": return qsTr("The hiccups had more than one source")
        }
        return qsTr("Hiccups were seen, but their source could not be found")
    }

    function explanation(found) {
        if (!found || !found.verdict) return ""
        const hitches = found.hitches || {}
        const total = Number(hitches.count || 0)
        const lines = [total === 0 ? qsTr("The picture never stood still long enough to be noticed.")
            : total === 1 ? qsTr("The picture stood still once, for %1.").arg(frozen(hitches.frozenMs))
            : qsTr("The picture stood still %1 times, for %2 in all. The longest lasted %3.")
                .arg(total).arg(frozen(hitches.frozenMs)).arg(frozen(hitches.longestMs))]
        if (found.verdict.grade === "good" || found.verdict.cause === "none")
            return lines[0]
        switch (found.verdict.cause) {
        case "home":
            lines.push(qsTr("Your router answered late at the same moments: the trouble is between this computer and the router."))
            break
        case "outside":
            lines.push(qsTr("Your router kept answering on time, so your home network is not the cause. It can be your internet line, the game server, the game itself or this computer."))
            break
        case "computer":
            lines.push(qsTr("At those moments this computer was too busy to decode and show the images in time."))
            break
        case "mixed":
            lines.push(qsTr("No single source explains most of them."))
            break
        default:
            // Watched, but late or silent too often all game long for a
            // late answer to mean anything (LUCK_LIMIT in review.rs).
            lines.push(found.router && found.router.measured
                ? qsTr("Your router often answered late during the whole game, so its late answers cannot be tied to the hiccups.")
                : qsTr("Your router could not be watched during the game, so the hiccups cannot be placed."))
        }
        return lines.join(" ")
    }

    // Where the hiccups came from, as "label number" pairs worth showing.
    function sources(found) {
        return [
            {key: "home", label: qsTr("Home network")},
            {key: "outside", label: qsTr("Elsewhere")},
            {key: "computer", label: qsTr("This computer")},
            {key: "unknown", label: qsTr("Unknown")}
        ].map(part => ({key: part.key, label: part.label, count: count(found, part.key)}))
            .filter(part => part.count > 0)
    }

    function sourcesText(found) {
        return sources(found).map(part => part.label + " " + part.count).join(" · ")
    }

    function slowText(found) {
        const slow = found && found.hitches && found.hitches.slow || {}
        return Number(slow.count || 0) > 0
            ? qsTr("Not counted: %1 when the game itself sent few images, as in a loading screen.")
                .arg(frozen(slow.frozenMs))
            : ""
    }

    function linkLabel(found) {
        const kind = found && found.link ? found.link.kind : ""
        return kind === "wifi" ? qsTr("Wi-Fi") : kind === "ethernet" ? qsTr("Network cable")
            : kind === "vpn" ? qsTr("VPN") : kind === "cellular" ? qsTr("Mobile network") : ""
    }

    function routerText(found) {
        const router = found && found.router || {}
        if (router.measured)
            return qsTr("Router %1: usually %2 ms · late answers: %3 · lost: %4 %")
                .arg(router.address || "").arg(ms(router.medianMs)).arg(Number(router.spikes || 0))
                .arg(percent(router.lossPercent))
        return router.reason === "not_permitted" ? qsTr("This system did not let the application send pings.")
            : router.reason === "vpn" ? qsTr("A VPN is active, so the router cannot be reached directly.")
            : router.reason === "no_router" ? qsTr("No router was found on this computer's connection.")
            : router.reason === "direct" ? qsTr("This computer is connected straight to your provider's equipment: there is no home router to test.")
            : router.reason === "not_watched" ? qsTr("The router could not be watched during this game.")
            : qsTr("Your router did not answer. Some routers ignore pings: this is not a fault.")
    }

    function streamText(found) {
        const stream = found && found.stream || {}
        const parts = []
        if (stream.fps !== null && stream.fps !== undefined)
            parts.push(qsTr("%1 images per second").arg(Math.round(Number(stream.fps))))
        if (stream.pingMs !== null && stream.pingMs !== undefined)
            parts.push(qsTr("ping %1 ms").arg(ms(stream.pingMs)))
        if (Number(stream.lossySeconds || 0) > 0)
            parts.push(qsTr("lost packets during %1 s").arg(Number(stream.lossySeconds)))
        // Whichever part comes first starts the line.
        const line = parts.join(" · ")
        return line.charAt(0).toUpperCase() + line.slice(1)
    }

    function adviceText(code) {
        switch (code) {
        case "disable_vpn": return qsTr("Turn off your VPN while you play: it adds a detour.")
        case "use_cable": return qsTr("Connect this computer to the router with a network cable. It is the most effective fix.")
        case "move_closer": return qsTr("If a cable is not possible, move closer to the router or use its 5 GHz network.")
        case "pause_downloads": return qsTr("Pause downloads, videos and updates on the other devices of your home.")
        case "check_cable": return qsTr("Check the network cable, or try another cable and another port on the router.")
        case "restart_router": return qsTr("Restart your router: unplug it for 30 seconds.")
        case "run_test": return qsTr("Run the network test (Settings, Network) at a moment when the game stutters: it can tell your internet line from the game server.")
        case "lighter_stream": return qsTr("This computer struggled to keep up with the stream: lower the resolution or the frame rate in Settings, Stream.")
        case "close_programs": return qsTr("Close the other programs that use the processor or the graphics card while you play.")
        }
        return ""
    }

    function adviceLines(found) {
        return (found && found.advice || []).map(code => adviceText(code)).filter(line => line !== "")
    }

    // Plain figures for whoever helps with a connection problem. Not
    // translated, so that a report reads the same whatever the language.
    function reportText(found) {
        if (!found || !found.verdict) return ""
        const hitches = found.hitches || {}
        const router = found.router || {}
        const stream = found.stream || {}
        const link = found.link || {}
        const part = name => {
            const counted = hitches[name] || {}
            return name + " " + (counted.count || 0) + "/" + (counted.frozenMs || 0) + " ms"
        }
        // What was not measured is a dash, never a zero.
        const shown = value => value === null || value === undefined || value === "" ? "-" : value
        const ended = found.endedAt ? Qt.formatDateTime(new Date(Number(found.endedAt) * 1000), "yyyy-MM-dd hh:mm") : "?"
        const lines = [
            "Session black box report - " + (found.title || "?") + " - " + Math.round((found.durationMs || 0) / 1000)
                + " s (ended " + ended + ", clocks within " + (found.clockSlackMs || 0) + " ms)",
            "Link: " + (link.kind || "unknown") + (link.name ? " \"" + link.name + "\"" : "")
                + (link.speedMbps ? " " + link.speedMbps + " Mbps" : ""),
            "Verdict: " + found.verdict.cause + " (" + found.verdict.grade + ")",
            "Standstills: " + (hitches.count || 0) + ", frozen " + (hitches.frozenMs || 0) + " ms, longest "
                + (hitches.longestMs || 0) + " ms, interface stuck " + (hitches.stuckMs || 0) + " ms - "
                + ["home", "outside", "computer", "unknown", "slow"].map(part).join(", "),
            router.measured
                ? "Router " + (router.address || "") + ": median " + router.medianMs + " ms, p95 " + router.p95Ms
                    + ", max " + router.maxMs + ", jitter " + router.jitterMs + ", lost " + router.lossPercent
                    + " % (" + router.received + "/" + router.sent + " answered), late " + router.spikes
                    + ", hiccups " + router.hiccups + ", grade " + router.grade
                : "Router: not measured (" + (router.reason || "unknown") + ", " + (router.sent || 0) + " sent)",
            "Stream: " + (stream.seconds || 0) + " s, fps " + shown(stream.fps) + ", ping " + shown(stream.pingMs)
                + " ms, jitter " + shown(stream.jitterMs) + " ms, bitrate " + shown(stream.bitrateMbps)
                + " Mbps, decode " + shown(stream.decodeMs)
                + " ms, lossy " + (stream.lossySeconds || 0) + " s (worst " + (stream.worstLossPercent || 0)
                + " %), dropped images " + (stream.drops || 0) + ", stalled " + (stream.stalledSeconds || 0)
                + " s, decoder limited " + (stream.limitedSeconds || 0) + " s",
            "Advice: " + ((found.advice || []).join(", ") || "none")
        ]
        const incidents = found.incidents || []
        if (incidents.length) {
            lines.push("Incidents (" + incidents.length + " of " + (found.incidentsTotal || incidents.length)
                + "; start s: frozen ms/standstills cause r=worst late router answer (late/pings around),"
                + " ui=ms the interface was stuck, marks, loss %, ping ms, fps):")
            for (const incident of incidents)
                lines.push(" " + (Number(incident.atMs) / 1000).toFixed(1) + ": " + incident.frozenMs + "/" + incident.gaps
                    + " " + incident.cause + " r=" + shown(incident.router)
                    + (incident.routerPings ? " (" + (incident.routerLate || 0) + "/" + incident.routerPings + ")" : "")
                    + (incident.stuckMs ? " ui=" + incident.stuckMs : "")
                    + " " + shown(incident.marks)
                    + " " + shown(incident.lossPercent) + " " + shown(incident.pingMs) + " " + shown(incident.fps))
        }
        return lines.join("\n")
    }
}
