pragma Singleton
import QtQuick
import OpenNOW

// Fork: the interface side of the network doctor. The measuring is done by
// the core (native/opennow-core/src/doctor/). This object starts a test,
// follows its progress and keeps the last report while the application runs.
QtObject {
    id: root

    readonly property int quickSeconds: 20
    readonly property int longSeconds: 60
    // The core tests at most this many regions (MAX_REGIONS in doctor/mod.rs).
    readonly property int maximumRegions: 64

    property string requestId: ""
    readonly property bool running: requestId !== ""
    // How long the running test lasts, or how long the last one lasted.
    property int durationSeconds: quickSeconds
    // "preparing" while the servers are chosen, then "measuring".
    property string phase: ""
    property real progress: 0
    property int secondsLeft: 0
    // The latest answer of each target in milliseconds, or null.
    property var live: ({routerMs: null, serverMs: null, witnessMs: null})
    // The report of the last finished test, as the core sent it.
    property var report: null
    // Why the last test gave no report: an error code, or "".
    property string failure: ""

    signal finished()

    // The regions to test, the one in use first so that it is never cut off.
    function regionsToTest() {
        const known = (ShellStore.regions || []).filter(region => region && region.url)
            .map(region => ({url: String(region.url), name: String(region.name || region.url)}))
        const chosen = selectedUrl()
        return known.filter(region => region.url === chosen)
            .concat(known.filter(region => region.url !== chosen)).slice(0, maximumRegions)
    }

    // The region setting holds a name or an address: the core wants the address.
    function selectedUrl() {
        const chosen = String(ShellStore.selectedRegion || "")
        if (chosen === "") return ""
        const region = (ShellStore.regions || []).find(item => item && (item.url === chosen || item.name === chosen))
        return region ? String(region.url) : ""
    }

    function start(seconds) {
        if (running) return false
        failure = ""
        report = null
        progress = 0
        durationSeconds = seconds
        secondsLeft = seconds
        live = {routerMs: null, serverMs: null, witnessMs: null}
        // The core needs a moment before and after the measurement itself.
        const id = CoreClient.request("doctor.run", {
            durationSeconds: seconds,
            regions: regionsToTest(),
            selected: selectedUrl()
        }, (seconds + 30) * 1000)
        if (id === "") {
            failure = "core_unavailable"
            return false
        }
        phase = "preparing"
        requestId = id
        return true
    }

    function stop() {
        const id = requestId
        if (id === "") return
        requestId = ""
        phase = ""
        CoreClient.cancel(id)
    }

    property Connections core: Connections {
        target: CoreClient
        function onResponseReceived(id, result) {
            if (id === "" || id !== root.requestId) return
            root.requestId = ""
            root.phase = ""
            root.progress = 1
            root.report = result
            root.finished()
        }
        function onRequestFailed(id, code, message) {
            if (id === "" || id !== root.requestId) return
            root.requestId = ""
            root.phase = ""
            root.failure = String(code || "failed")
        }
        function onEventReceived(name, payload) {
            if (name !== "doctor.progress" || root.requestId === "" || !payload
                    || String(payload.requestId) !== root.requestId) return
            root.phase = String(payload.phase || "")
            const total = Number(payload.durationMs) || root.durationSeconds * 1000
            const elapsed = Math.max(0, Math.min(total, Number(payload.elapsedMs) || 0))
            root.progress = total > 0 ? elapsed / total : 0
            root.secondsLeft = Math.ceil((total - elapsed) / 1000)
            if (root.phase === "measuring") {
                root.live = {
                    routerMs: typeof payload.routerMs === "number" ? payload.routerMs : null,
                    serverMs: typeof payload.serverMs === "number" ? payload.serverMs : null,
                    witnessMs: typeof payload.witnessMs === "number" ? payload.witnessMs : null
                }
            }
        }
    }
}
