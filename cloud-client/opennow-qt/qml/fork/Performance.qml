pragma Singleton
import QtQuick
import OpenNOW

// Fork: the performance options of this fork (PerformancePanel.qml shows them).
//
// A mode sets in one click the stream settings of OpenNOW that decide how
// fast or how fine a game is shown: resolution, frame rate, bitrate and a few
// switches. It writes them the way the Stream page does, so the page below
// shows the new values and each one can still be changed by hand.
//
// A mode only picks among the resolutions and frame rates the Stream page
// offers for the player's membership. It cannot ask for more than the
// membership allows.
//
// Two more choices are this fork's own (src/fork/PerformanceBoost.h): the
// high priority while a game is played, and images shown at once ("V-Sync
// off").
QtObject {
    id: root

    // The application's settings. A fixture puts its own stand-in here.
    property var store: ShellStore
    property QtObject boost: PerformanceBoost {
        remembered: true
        playing: root.playing
    }
    // Some tests of OpenNOW put a stand-in runtime in place that does not say
    // whether it is streaming: nothing is being played then.
    property bool playing: Boolean(NativeStreamRuntime && NativeStreamRuntime.streaming)

    readonly property var modes: ["competitive", "balanced", "quality", "weakNetwork", "slowComputer"]

    // What a mode has changed last, to put it back: {mode, values}.
    property var undo: null

    // The bitrate asked for, by how much picture is sent each second (see
    // `step`). A lower ceiling makes smaller images, which arrive and decode
    // sooner; a higher one makes finer images.
    readonly property var bitrates: ({
        competitive: [15, 30, 40, 50, 60],
        balanced: [20, 40, 50, 65, 75],
        quality: [35, 60, 75, 100, 100]
    })
    readonly property int weakNetworkMbps: 10
    readonly property int slowComputerMbps: 15

    // What OpenNOW uses for a setting it has not stored yet.
    readonly property var fallbacks: ({
        resolution: "1920x1080", fps: 60, maxBitrateMbps: 75, colorQuality: "8bit_420", enableHdr: false,
        saveBandwidth: false, enableCloudGsync: false, upscaling: "off", frameGeneration: "off",
        frameGenerationMode: "off"
    })

    function title(mode) {
        return mode === "competitive" ? qsTr("Competitive")
            : mode === "balanced" ? qsTr("Balanced")
            : mode === "quality" ? qsTr("Best picture")
            : mode === "weakNetwork" ? qsTr("Weak connection")
            : mode === "slowComputer" ? qsTr("Slow computer")
            : ""
    }

    function purpose(mode) {
        return mode === "competitive" ? qsTr("The fastest response.")
            : mode === "balanced" ? qsTr("Sharp and smooth, for most games.")
            : mode === "quality" ? qsTr("The finest picture.")
            : mode === "weakNetwork" ? qsTr("Busy Wi-Fi or a small connection.")
            : mode === "slowComputer" ? qsTr("When this computer struggles.")
            : ""
    }

    function glyph(mode) {
        return mode === "competitive" ? "bolt" : mode === "balanced" ? "check" : mode === "quality" ? "sun"
            : mode === "weakNetwork" ? "wave" : "chip"
    }

    // The other switches a mode sets, in words.
    function extras(mode) {
        const sync = !boost.available ? ""
            : " " + (mode === "competitive" ? qsTr("V-Sync is turned off: each image is shown at once.")
                : qsTr("V-Sync stays on."))
        if (mode === "competitive")
            return qsTr("Also asks for Reflex and G-Sync, lets the server lower the picture rather than the frame rate, and turns off HDR, upscaling and frame generation.") + sync
        if (mode === "balanced")
            return qsTr("Also lets the server lower the picture rather than the frame rate.") + sync
        if (mode === "quality")
            return qsTr("Also asks the server to never lower the picture, and sharpens an enlarged picture.") + sync
        if (mode === "weakNetwork")
            return qsTr("Also lets the server lower the picture rather than the frame rate, sharpens the enlarged picture and turns off HDR.") + sync
        if (mode === "slowComputer")
            return qsTr("Also turns off HDR, upscaling and frame generation, which all cost this computer time.") + sync
        return ""
    }

    // The screen the game is shown on, in real pixels: {width, height, hz}.
    // Without one, the most common screen; `hz` 0 means not known.
    function screenOf(screen) {
        const width = Math.round(Number(screen && screen.width) || 0)
        const height = Math.round(Number(screen && screen.height) || 0)
        const hz = Math.round(Number(screen && screen.hz) || 0)
        const known = width >= 640 && height >= 360
        return {width: known ? width : 1920, height: known ? height : 1080, hz: hz >= 50 ? hz : 0}
    }

    // The resolutions the Stream page offers and the membership allows.
    function choices() {
        const found = []
        const items = store.resolutionItems() || []
        for (let index = 0; index < items.length; ++index) {
            const item = items[index]
            if (item.kind !== "choice" || item.disabled) continue
            const parts = String(item.value).split("x")
            const width = Number(parts[0])
            const height = Number(parts[1])
            if (width > 0 && height > 0) found.push({value: String(item.value), width: width, height: height})
        }
        return found
    }

    // The highest frame rate the Stream page offers at this resolution, up
    // to `wanted`. When all of them are higher, the lowest one.
    function rate(resolution, wanted) {
        const offered = store.selectableFpsValues(resolution) || []
        let best = 0
        let least = 0
        for (let index = 0; index < offered.length; ++index) {
            const value = Math.trunc(Number(offered[index]) || 0)
            if (value <= 0) continue
            if (value <= wanted && value > best) best = value
            if (least === 0 || value < least) least = value
        }
        return best > 0 ? best : least > 0 ? least : wanted
    }

    // The offered resolution to use on this screen, under `maximumHeight`
    // lines: the one with the most images per second when `wantedFps` is
    // given, then the one shaped like the screen, then the largest. A screen
    // size rebuilt from scaled units can be a few pixels off, hence the 4.
    function pickResolution(view, maximumHeight, wantedFps) {
        const list = choices()
        if (list.length === 0) return ""
        const shape = view.width / view.height
        const lines = Math.min(view.height, maximumHeight)
        let fitting = list.filter(item => item.width <= view.width + 4 && item.height <= lines + 4)
        if (fitting.length === 0) {
            // Nothing offered is that small: the smallest there is.
            fitting = [list.reduce((least, item) =>
                item.width * item.height < least.width * least.height ? item : least)]
        }
        // 21:9 screens come in several close shapes (2.33 to 2.4): 4 % apart is the same shape.
        const rank = item => [wantedFps > 0 ? rate(item.value, wantedFps) : 0,
            Math.abs(item.width / item.height / shape - 1) < 0.04 ? 1 : 0, item.width * item.height]
        let best = fitting[0]
        let bestRank = rank(best)
        for (let index = 1; index < fitting.length; ++index) {
            const candidate = rank(fitting[index])
            for (let part = 0; part < 3; ++part) {
                if (candidate[part] === bestRank[part]) continue
                if (candidate[part] > bestRank[part]) {
                    best = fitting[index]
                    bestRank = candidate
                }
                break
            }
        }
        return best.value
    }

    // How much picture a stream carries each second, in five steps: up to
    // 720p60, 1080p60, 1440p60 or 1080p120, 4K60 or 1440p120, and above.
    function step(resolution, fps) {
        const parts = String(resolution).split("x")
        const megapixels = Number(parts[0]) * Number(parts[1]) * fps / 1e6
        return megapixels <= 60 ? 0 : megapixels <= 130 ? 1 : megapixels <= 250 ? 2 : megapixels <= 500 ? 3 : 4
    }

    // Everything a mode sets, for this screen and this membership.
    function recipe(mode, screen) {
        const view = screenOf(screen)
        const upscaler = Qt.platform.os === "osx" ? "metalfx" : "fsr1"
        const values = {}
        let resolution = ""
        let fps = 60
        if (mode === "competitive") {
            // No more images than the screen can show; 120 when it is not known.
            const most = view.hz > 0 ? view.hz : 120
            resolution = pickResolution(view, 1200, most)
            fps = rate(resolution || current("resolution"), most)
        } else if (mode === "balanced") {
            resolution = pickResolution(view, 1440, 0)
            fps = rate(resolution || current("resolution"), view.hz > 0 ? Math.min(view.hz, 120) : 60)
        } else if (mode === "quality") {
            resolution = pickResolution(view, 100000, 0)
            fps = rate(resolution || current("resolution"), 60)
        } else {
            resolution = pickResolution(view, 720, 0)
            fps = rate(resolution || current("resolution"), 60)
        }
        if (resolution !== "") values.resolution = resolution
        const shown = resolution || String(current("resolution"))
        values.fps = fps
        if (mode === "competitive") {
            values.maxBitrateMbps = bitrates.competitive[step(shown, fps)]
            values.colorQuality = "8bit_420"
            values.enableHdr = false
            values.saveBandwidth = true
            // The "Reflex low latency" row of the Stream page. Only this mode
            // sets it: it also asks the server for G-Sync, which is not known
            // to be smooth on a screen without variable refresh.
            values.enableCloudGsync = true
            values.upscaling = "off"
            values.frameGeneration = "off"
            values.frameGenerationMode = "off"
        } else if (mode === "balanced") {
            values.maxBitrateMbps = bitrates.balanced[step(shown, fps)]
            values.saveBandwidth = true
        } else if (mode === "quality") {
            values.maxBitrateMbps = bitrates.quality[step(shown, fps)]
            values.saveBandwidth = false
            values.upscaling = upscaler
        } else if (mode === "weakNetwork") {
            values.maxBitrateMbps = weakNetworkMbps
            values.colorQuality = "8bit_420"
            values.enableHdr = false
            values.saveBandwidth = true
            values.upscaling = upscaler
        } else {
            values.maxBitrateMbps = slowComputerMbps
            values.colorQuality = "8bit_420"
            values.enableHdr = false
            values.upscaling = "off"
            values.frameGeneration = "off"
            values.frameGenerationMode = "off"
        }
        if (boost.available) values.instantImages = mode === "competitive"
        return values
    }

    function current(key) {
        if (key === "instantImages") return Boolean(boost.instantImages)
        const value = store.settings ? store.settings[key] : undefined
        return value === undefined || value === null || value === "" ? fallbacks[key] : value
    }

    function same(left, right) {
        if (typeof right === "number") return Math.abs(Number(left) - right) < 0.005
        if (typeof right === "boolean") return Boolean(left) === right
        return String(left) === String(right)
    }

    function matches(mode, screen) {
        const values = recipe(mode, screen)
        const keys = Object.keys(values)
        for (let index = 0; index < keys.length; ++index) {
            if (!same(current(keys[index]), values[keys[index]])) return false
        }
        return true
    }

    // The mode the settings are in right now, or "" when they are the
    // player's own mix.
    function active(screen) {
        for (let index = 0; index < modes.length; ++index) {
            if (matches(modes[index], screen)) return modes[index]
        }
        return ""
    }

    // "1920×1080 · 120 FPS · 50 Mbit/s"
    function summary(mode, screen) {
        const values = recipe(mode, screen)
        return qsTr("%1 · %2 FPS · %3 Mbit/s")
            .arg(String(values.resolution || current("resolution")).replace("x", "×"))
            .arg(values.fps).arg(values.maxBitrateMbps)
    }

    function write(values) {
        // The resolution first, then the frame rate: the rates offered depend on it.
        const first = ["resolution", "fps"]
        const keys = first.filter(key => values[key] !== undefined)
            .concat(Object.keys(values).filter(key => first.indexOf(key) < 0))
        for (let index = 0; index < keys.length; ++index) {
            const key = keys[index]
            if (same(current(key), values[key])) continue
            if (key === "instantImages") boost.instantImages = Boolean(values[key])
            else store.setSetting(key, values[key])
        }
    }

    function apply(mode, screen) {
        if (modes.indexOf(mode) < 0) return
        const values = recipe(mode, screen)
        const before = {}
        const keys = Object.keys(values)
        let changed = false
        for (let index = 0; index < keys.length; ++index) {
            before[keys[index]] = current(keys[index])
            changed = changed || !same(before[keys[index]], values[keys[index]])
        }
        if (!changed) return
        write(values)
        undo = {mode: mode, values: before}
    }

    // Puts back what the last mode changed.
    function revert() {
        if (undo === null) return
        const values = undo.values
        undo = null
        write(values)
    }
}
