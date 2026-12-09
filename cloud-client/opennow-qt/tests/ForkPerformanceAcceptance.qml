import QtQuick
import OpenNOW

// Fork: the performance options, driven with OpenNOW's own settings object
// fed with made-up memberships, and a stand-in for the core. Nothing here
// reaches an account or the network, and nothing is written to disk.
//
// `--fork-state custom|competitive|quality|elsewhere` chooses what is left on
// screen for a capture. The checks are the same whatever the state.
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
            const id = "performance-fixture-" + (calls.length + 1)
            calls = calls.concat([{id: id, method: method, params: params, timeout: timeout}])
            return id
        }
        function cancel(id) {
            requestFailed(id, "cancelled", "Request cancelled")
            return true
        }
    }

    // The settings object of OpenNOW itself: its lists of resolutions and
    // frame rates for a membership are the ones the modes must respect.
    property var membership: null
    property QtObject quiet: QtObject { property bool enabled: false }
    property SettingsState owner: SettingsState {
        coreClient: test.client
        appController: AppController
        i18n: I18n
        ready: true
        subscription: test.membership
        authSession: null
        nativeRuntimeReady: false
        nativeRuntimeCapabilities: ({})
        refreshAccountServices: (function() {})
        refreshStreamerDetection: (function() {})
        syncDiscordPresence: (function() {})
        lastError: ""
        awdlController: test.quiet
    }
    // Stands in for the two switches of the fork, as on Windows.
    property QtObject switches: QtObject {
        property bool available: true
        property bool highPriority: false
        property bool instantImages: false
        property bool raised: false
    }
    // The real switches. Outside Windows they never act.
    property PerformanceBoost boost: PerformanceBoost {}

    function entitled(rows) {
        return rows.map(row => ({width: row[0], height: row[1], fps: row[2]}))
    }
    readonly property var free: ({membershipTier: "FREE", entitledResolutions: entitled([
        [1280, 720, 60], [1366, 768, 60], [1600, 900, 60], [1920, 1080, 60]])})
    readonly property var performance: ({membershipTier: "PERFORMANCE", entitledResolutions: entitled([
        [1280, 720, 60], [1920, 1080, 60], [2560, 1440, 60], [2560, 1080, 60], [3440, 1440, 60],
        [1280, 800, 60], [1920, 1200, 60], [2560, 1600, 60]])})
    readonly property var ultimate: ({membershipTier: "ULTIMATE", entitledResolutions: entitled([
        [1280, 720, 120], [1920, 1080, 360], [2560, 1440, 240], [3840, 2160, 120], [2560, 1080, 120],
        [3440, 1440, 120], [1680, 720, 120], [1920, 1200, 240], [2560, 1600, 120]])})

    function display(width, height, hz) { return {width: width, height: height, hz: hz} }
    readonly property var fullHd: display(1920, 1080, 60)
    readonly property var quadHd: display(2560, 1440, 144)
    readonly property var ultraHd: display(3840, 2160, 120)
    readonly property var ultrawide: display(3440, 1440, 144)

    function check(ok, message) { if (!ok) throw new Error("Performance: " + message) }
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
    function option(name, fallback) {
        const index = Qt.application.arguments.indexOf(name)
        return index >= 0 && index + 1 < Qt.application.arguments.length ? Qt.application.arguments[index + 1] : fallback
    }
    function writes() { return client.calls.filter(call => call.method === "settings.set") }
    // The core accepts every write it has not answered yet, as it would.
    property int answered: 0
    function answer() {
        const asked = writes()
        while (answered < asked.length) {
            const call = asked[answered]
            answered += 1
            owner.acceptResponse(call.id, {value: call.params.value, changes: {}})
        }
    }
    function sorted(values) {
        const result = {}
        for (const key of Object.keys(values).sort()) result[key] = values[key]
        return result
    }

    // What a mode asks for: [resolution, images per second, Mbit/s].
    function stream(mode, screen) {
        const values = Performance.recipe(mode, screen)
        return [values.resolution, values.fps, values.maxBitrateMbps]
    }
    function streams(screen) { return Performance.modes.map(mode => stream(mode, screen)) }

    function checkRecipes() {
        // A free membership offers 1080p at 60 images per second and no more.
        membership = free
        same(streams(fullHd), [["1920x1080", 60, 30], ["1920x1080", 60, 40], ["1920x1080", 60, 60],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "free membership on a 1080p screen")
        // A larger and faster screen does not get it more than it offers.
        same(streams(ultraHd), [["1920x1080", 60, 30], ["1920x1080", 60, 40], ["1920x1080", 60, 60],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "free membership on a 4K screen")
        // A small laptop screen is not sent more than it can show.
        same(streams(display(1366, 768, 60)), [["1366x768", 60, 30], ["1366x768", 60, 40],
            ["1366x768", 60, 60], ["1280x720", 60, 10], ["1280x720", 60, 15]], "free membership on a small screen")
        // Without the shape of the screen on offer, the nearest that fits.
        same(stream("competitive", display(1920, 1200, 60)), ["1920x1080", 60, 30], "free membership on a 16:10 screen")

        membership = performance
        same(streams(quadHd), [["1920x1080", 60, 30], ["2560x1440", 60, 50], ["2560x1440", 60, 75],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "performance membership on a 1440p screen")
        same(streams(display(1920, 1200, 60)), [["1920x1200", 60, 40], ["1920x1200", 60, 50],
            ["1920x1200", 60, 75], ["1280x720", 60, 10], ["1280x720", 60, 15]],
            "performance membership on a 16:10 screen")

        membership = ultimate
        same(streams(quadHd), [["1920x1080", 120, 40], ["2560x1440", 120, 65], ["2560x1440", 60, 75],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "ultimate membership on a 1440p screen")
        same(streams(ultraHd), [["1920x1080", 120, 40], ["2560x1440", 120, 65], ["3840x2160", 60, 100],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "ultimate membership on a 4K screen")
        same(streams(ultrawide), [["2560x1080", 120, 50], ["3440x1440", 120, 75], ["3440x1440", 60, 100],
            ["1680x720", 60, 10], ["1680x720", 60, 15]], "ultimate membership on an ultrawide screen")
        // 360 images per second stay locked on the Stream page until the
        // computer is known to manage them: a mode does not pick them either.
        same(owner.selectableFpsValues("1920x1080"), [30, 60, 120, 240], "the frame rates of the Stream page")
        same(streams(display(1920, 1080, 360)), [["1920x1080", 240, 50], ["1920x1080", 120, 50],
            ["1920x1080", 60, 60], ["1280x720", 60, 10], ["1280x720", 60, 15]],
            "ultimate membership on a 360 Hz screen")
        // A screen size rebuilt from scaled units can be a pixel off.
        same(streams(display(2561, 1441, 143.86)), streams(quadHd), "a screen size one pixel off")
        // Without a known screen: 1080p, and 120 images at most when speed matters.
        same(streams(null), [["1920x1080", 120, 40], ["1920x1080", 60, 40], ["1920x1080", 60, 60],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "an unknown screen")
        same(streams(display(0, 0, 0)), streams(null), "an empty screen")

        // Before the membership is known, the Stream page locks nothing but 360.
        membership = null
        same(streams(quadHd), [["1920x1080", 144, 50], ["2560x1440", 120, 65], ["2560x1440", 60, 75],
            ["1280x720", 60, 10], ["1280x720", 60, 15]], "an unknown membership")

        // Everything a mode sets.
        membership = ultimate
        const upscaler = Qt.platform.os === "osx" ? "metalfx" : "fsr1"
        same(sorted(Performance.recipe("competitive", quadHd)), sorted({resolution: "1920x1080", fps: 120,
            maxBitrateMbps: 40, colorQuality: "8bit_420", enableHdr: false, saveBandwidth: true,
            enableCloudGsync: true, upscaling: "off", frameGeneration: "off", frameGenerationMode: "off",
            instantImages: true}), "the competitive mode")
        // Only the competitive mode asks for Reflex and G-Sync.
        same(sorted(Performance.recipe("balanced", quadHd)), sorted({resolution: "2560x1440", fps: 120,
            maxBitrateMbps: 65, saveBandwidth: true, instantImages: false}), "the balanced mode")
        same(sorted(Performance.recipe("quality", quadHd)), sorted({resolution: "2560x1440", fps: 60,
            maxBitrateMbps: 75, saveBandwidth: false, upscaling: upscaler, instantImages: false}),
            "the best picture mode")
        same(sorted(Performance.recipe("weakNetwork", quadHd)), sorted({resolution: "1280x720", fps: 60,
            maxBitrateMbps: 10, colorQuality: "8bit_420", enableHdr: false, saveBandwidth: true,
            upscaling: upscaler, instantImages: false}), "the weak connection mode")
        same(sorted(Performance.recipe("slowComputer", quadHd)), sorted({resolution: "1280x720", fps: 60,
            maxBitrateMbps: 15, colorQuality: "8bit_420", enableHdr: false, upscaling: "off",
            frameGeneration: "off", frameGenerationMode: "off", instantImages: false}), "the slow computer mode")
        // Where images cannot be shown at once, no mode speaks of it.
        switches.available = false
        check(Performance.recipe("competitive", quadHd).instantImages === undefined
            && Performance.recipe("balanced", quadHd).instantImages === undefined, "a mode sets a switch that is not there")
        check(Performance.extras("competitive").indexOf("V-Sync") < 0, "a mode speaks of a switch that is not there")
        switches.available = true
        check(Performance.extras("competitive").indexOf(qsTr("V-Sync is turned off: each image is shown at once.")) > 0
            && Performance.extras("quality").indexOf(qsTr("V-Sync stays on.")) > 0, "the modes do not say what they do to V-Sync")
        same(Performance.summary("competitive", quadHd), qsTr("%1 · %2 FPS · %3 Mbit/s").arg("1920×1080").arg(120).arg(40),
            "the summary of a mode")
        for (const mode of Performance.modes) {
            check(Performance.title(mode) !== "" && Performance.purpose(mode) !== "" && Performance.extras(mode) !== ""
                && Performance.glyph(mode) !== "", "the " + mode + " mode lacks a text")
        }
        // No membership at all offers nothing: a mode then leaves the resolution alone.
        membership = {membershipTier: "FREE", entitledResolutions: []}
        check(Performance.recipe("quality", quadHd).resolution === undefined, "a resolution was picked out of nothing")
        membership = ultimate
    }

    function checkWrites() {
        // The player's own mix: 1440p, HDR, sharpening and frame generation.
        owner.settings = {resolution: "2560x1440", fps: 60, maxBitrateMbps: 90, colorQuality: "10bit_420",
            enableHdr: true, saveBandwidth: false, enableCloudGsync: false, upscaling: "fsr1",
            frameGeneration: "2x", frameGenerationMode: "multiplier", codec: "av1"}
        const mine = JSON.stringify(sorted(owner.settings))
        check(Performance.active(quadHd) === "" && Performance.undo === null, "a mode is on before any was picked")
        check(writes().length === 0, "a setting was written before a mode was picked")

        Performance.apply("nonsense", quadHd)
        check(writes().length === 0 && Performance.undo === null, "an unknown mode wrote something")

        Performance.apply("competitive", quadHd)
        // The resolution goes first, then the frame rate, then the rest.
        same(writes().map(call => [call.params.key, call.params.value]), [["resolution", "1920x1080"], ["fps", 120],
            ["maxBitrateMbps", 40], ["colorQuality", "8bit_420"], ["enableHdr", false], ["saveBandwidth", true],
            ["enableCloudGsync", true], ["upscaling", "off"], ["frameGeneration", "off"],
            ["frameGenerationMode", "off"]], "what the competitive mode wrote")
        check(switches.instantImages, "the competitive mode left V-Sync on")
        answer()
        check(Performance.active(quadHd) === "competitive", "the competitive mode is not seen as on")
        check(owner.settings.codec === "av1", "a mode touched the codec")
        check(Performance.undo !== null && Performance.undo.mode === "competitive", "the mode cannot be undone")

        // Picking the mode that is on already does nothing.
        const before = writes().length
        Performance.apply("competitive", quadHd)
        check(writes().length === before && Performance.undo.mode === "competitive", "a mode was applied twice")

        // A setting changed by hand ends the mode; the others stay.
        owner.setSetting("maxBitrateMbps", 55)
        answer()
        check(Performance.active(quadHd) === "", "a mode is still on after a change by hand")
        owner.setSetting("maxBitrateMbps", 40)
        answer()
        check(Performance.active(quadHd) === "competitive", "the mode is not back with its value")
        // So does the V-Sync switch, which is part of this mode.
        switches.instantImages = false
        check(Performance.active(quadHd) === "", "the competitive mode is on with V-Sync on")
        switches.instantImages = true

        // Undo puts back exactly what the mode changed.
        Performance.revert()
        answer()
        same(JSON.stringify(sorted(owner.settings)), mine, "what undo put back")
        check(!switches.instantImages && Performance.undo === null && Performance.active(quadHd) === "",
            "undo left something of the mode")
        Performance.revert()
        check(writes().length === answered, "undo did something twice")

        // From one mode to another: only what differs is written.
        Performance.apply("quality", quadHd)
        same(writes().slice(answered).map(call => [call.params.key, call.params.value]),
            [["maxBitrateMbps", 75]], "what the best picture mode wrote")
        answer()
        check(Performance.active(quadHd) === "quality" && owner.settings.enableHdr === true
            && owner.settings.colorQuality === "10bit_420" && owner.settings.enableCloudGsync === false,
            "the best picture mode touched what it does not set")
        const first = writes().length
        Performance.apply("balanced", quadHd)
        same(writes().slice(first).map(call => [call.params.key, call.params.value]),
            [["fps", 120], ["maxBitrateMbps", 65], ["saveBandwidth", true]], "what the balanced mode wrote")
        answer()
        check(Performance.active(quadHd) === "balanced" && owner.settings.upscaling === "fsr1"
            && owner.settings.frameGeneration === "2x", "the balanced mode touched what it does not set")
        // A setting a mode does not set can change by hand: the mode stays on.
        owner.setSetting("enableCloudGsync", true)
        answer()
        check(Performance.active(quadHd) === "balanced", "a setting the balanced mode does not set ended it")
        Performance.apply("slowComputer", quadHd)
        answer()
        check(Performance.active(quadHd) === "slowComputer" && owner.settings.frameGenerationMode === "off"
            && owner.settings.enableHdr === false && owner.settings.enableCloudGsync === true,
            "the slow computer mode is not as written")
        Performance.apply("weakNetwork", quadHd)
        answer()
        check(Performance.active(quadHd) === "weakNetwork" && owner.settings.maxBitrateMbps === 10
            && owner.settings.resolution === "1280x720", "the weak connection mode is not as written")
        // The same settings are another mode, or none, on another screen.
        check(Performance.active(ultrawide) === "", "a mode is on for a screen it does not fit")
    }

    function checkSwitches() {
        // The real switches start off and never act outside a game.
        check(!boost.highPriority && !boost.instantImages && !boost.raised && !boost.remembered && !boost.playing,
            "the switches do not start off")
        boost.highPriority = true
        check(!boost.raised, "the priority was raised outside a game")
        boost.playing = true
        check(boost.raised === boost.available, "the priority does not follow the game")
        boost.playing = false
        check(!boost.raised, "the priority stayed raised after the game")
        boost.highPriority = false
        boost.instantImages = true
        check(boost.instantImages, "the V-Sync switch did not turn")
        boost.instantImages = false
    }

    function run(host) {
        const screen = find(host, "desktopSettingsScreen")
        check(screen !== null, "the desktop settings screen is missing")
        const panel = find(screen, "performancePanel")
        check(panel !== null, "the Stream page does not show the performance options")
        check(find(screen, "desktopStreamSettings") !== null && find(screen, "desktopFrameRateControl") !== null,
            "the Stream page lost its own settings")
        const undo = find(panel, "performanceUndo")
        const priorityRow = find(panel, "performancePriorityRow")
        const priority = find(panel, "performancePriorityToggle")
        const instantRow = find(panel, "performanceInstantRow")
        const instant = find(panel, "performanceInstantToggle")
        check(undo && priorityRow && priority && instantRow && instant, "a part of the panel is missing")
        const tile = mode => find(panel, "performanceMode-" + mode)
        const summary = mode => find(panel, "performanceSummary-" + mode)
        for (const mode of Performance.modes)
            check(tile(mode) !== null && summary(mode) !== null, "the " + mode + " mode has no tile")

        Performance.store = owner
        Performance.boost = switches
        Performance.undo = null
        check(writes().length === 0, "opening the page wrote a setting")

        checkRecipes()
        checkWrites()
        checkSwitches()

        // The panel: five modes for this screen, and the two switches.
        membership = ultimate
        panel.screenInfo = quadHd
        Performance.undo = null
        owner.settings = {resolution: "2560x1440", fps: 60, maxBitrateMbps: 75, colorQuality: "8bit_420",
            enableHdr: false, saveBandwidth: false, enableCloudGsync: false, upscaling: "off",
            frameGeneration: "off", frameGenerationMode: "off"}
        switches.instantImages = false
        switches.highPriority = false
        check(panel.activeMode === "" && !undo.visible, "the panel shows a mode before one was picked")
        same(Performance.modes.map(mode => summary(mode).text), Performance.modes.map(mode =>
            Performance.summary(mode, quadHd)), "the summaries on the tiles")
        check(summary("competitive").text === qsTr("%1 · %2 FPS · %3 Mbit/s").arg("1920×1080").arg(120).arg(40),
            "the competitive tile")
        check(!tile("competitive").chosen && !tile("quality").chosen, "a tile is lit before a mode was picked")

        tile("competitive").clicked()
        answer()
        check(panel.activeMode === "competitive" && tile("competitive").chosen && !tile("balanced").chosen
            && undo.visible && instant.checked, "the competitive tile did not turn its mode on")
        undo.clicked()
        answer()
        check(panel.activeMode === "" && !undo.visible && !instant.checked && owner.settings.resolution === "2560x1440",
            "undo on the panel did not put the settings back")

        // The switches write nothing to the settings of OpenNOW.
        const settled = writes().length
        priority.valueChangedByUser(true)
        check(switches.highPriority && priority.checked, "the priority switch did not turn on")
        instant.valueChangedByUser(true)
        check(switches.instantImages && instant.checked, "the V-Sync switch did not turn on")
        check(writes().length === settled, "a switch wrote a setting")
        check(priorityRow.badge === "", "the priority is said raised outside a game")
        switches.raised = true
        check(priorityRow.badge === qsTr("On now"), "the raised priority is not shown")
        switches.raised = false
        priority.valueChangedByUser(false)
        instant.valueChangedByUser(false)
        check(!switches.highPriority && !switches.instantImages, "the switches did not turn off")

        // Elsewhere than on Windows both switches are greyed and say why.
        switches.available = false
        check(!priorityRow.enabled && !instantRow.enabled && priorityRow.description === qsTr("Only on Windows.")
            && instantRow.description === qsTr("Only on Windows."), "the switches look usable where they are not")
        switches.available = true
        check(priorityRow.enabled && instantRow.enabled, "the switches stayed greyed")

        const state = option("--fork-state", "competitive")
        check(["custom", "competitive", "quality", "elsewhere"].indexOf(state) >= 0, "unknown state " + state)
        if (state === "competitive" || state === "quality") {
            tile(state).clicked()
            answer()
            check(panel.activeMode === state, "the " + state + " mode is not on for the capture")
            if (state === "competitive") priority.valueChangedByUser(true)
        } else if (state === "elsewhere") {
            switches.available = false
        }
        // The rows of the Stream page below follow, as they do in the application.
        for (const key of Object.keys(owner.settings)) ShellStore.applySetting(key, owner.settings[key])
        return true
    }
}
