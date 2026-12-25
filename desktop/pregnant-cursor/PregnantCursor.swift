// Pregnant Cursor for macOS.
//
// Copy: the cursor becomes pregnant. Paste: it goes back to normal.
// The app never reads the clipboard data. It looks only at the change counter
// and the list of data types.
//
// While the cursor is pregnant, the app hides the real cursor and draws its own
// in a small window that follows the mouse. When the cursor is normal, the app
// draws nothing and the real cursor is in use.

import AppKit
import ImageIO
import QuartzCore
import ServiceManagement

// MARK: - Art

/// The animation frames, drawn by render_art.py. Keep the numbers the same there.
@MainActor
struct Frames {
    static let count = 49
    static let columns = 7
    static let step = 0.025
    static let unitsWide: CGFloat = 160
    static let unitsHigh: CGFloat = 220
    static let margin: CGFloat = 10
    static let pointsPerUnit: CGFloat = 0.125

    let images: [CGImage]

    init?() {
        guard let url = Bundle.main.url(forResource: "frames", withExtension: "png"),
              let source = CGImageSourceCreateWithURL(url as CFURL, nil),
              let sheet = CGImageSourceCreateImageAtIndex(source, 0, nil) else { return nil }
        let width = sheet.width / Frames.columns
        let rows = (Frames.count + Frames.columns - 1) / Frames.columns
        let height = sheet.height / rows
        var list: [CGImage] = []
        for n in 0..<Frames.count {
            let box = CGRect(x: (n % Frames.columns) * width, y: (n / Frames.columns) * height,
                             width: width, height: height)
            guard let image = sheet.cropping(to: box) else { return nil }
            list.append(image)
        }
        images = list
    }

    /// t: 0 is normal, 1 is fully pregnant. A value above 1 is the bounce.
    func index(for t: Double) -> Int {
        max(0, min(Frames.count - 1, Int((t / Frames.step).rounded())))
    }
}

// MARK: - Real cursor

/// Hides and shows the real cursor in all apps.
///
/// macOS lets only the front app hide the cursor. A private window server
/// property ("SetsCursorInBackground") removes that limit. The function is
/// looked up at run time, so the app still opens if Apple removes it.
@MainActor
final class RealCursor {
    private var hidden = false
    private(set) var canHideInBackground = false

    init() {
        typealias MainConnection = @convention(c) () -> Int32
        typealias SetProperty = @convention(c) (Int32, Int32, CFString, CFTypeRef) -> Int32
        let everywhere = UnsafeMutableRawPointer(bitPattern: -2) // RTLD_DEFAULT
        guard let mainSymbol = dlsym(everywhere, "CGSMainConnectionID"),
              let setSymbol = dlsym(everywhere, "CGSSetConnectionProperty") else { return }
        let connection = unsafeBitCast(mainSymbol, to: MainConnection.self)()
        let setProperty = unsafeBitCast(setSymbol, to: SetProperty.self)
        let result = setProperty(connection, connection, "SetsCursorInBackground" as CFString, kCFBooleanTrue)
        canHideInBackground = result == 0
    }

    func hide() {
        guard !hidden else { return }
        hidden = CGDisplayHideCursor(CGMainDisplayID()) == .success
    }

    func show() {
        guard hidden else { return }
        CGDisplayShowCursor(CGMainDisplayID())
        hidden = false
    }
}

// MARK: - Overlay

/// A panel that macOS does not move away from the menu bar or the screen edges.
final class FreePanel: NSPanel {
    override func constrainFrameRect(_ frameRect: NSRect, to screen: NSScreen?) -> NSRect { frameRect }
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}

/// The small window that holds the drawn cursor.
@MainActor
final class Overlay {
    private let frames: Frames
    private let panel: FreePanel
    private let layer = CALayer()
    private var shownIndex = -1
    private var scale: CGFloat = 1

    init(frames: Frames) {
        self.frames = frames
        panel = FreePanel(contentRect: NSRect(x: 0, y: 0, width: 20, height: 28),
                          styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        panel.isOpaque = false
        panel.backgroundColor = .clear
        panel.hasShadow = false
        panel.ignoresMouseEvents = true
        panel.hidesOnDeactivate = false
        panel.isReleasedWhenClosed = false
        panel.animationBehavior = .none
        panel.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.assistiveTechHighWindow)))
        panel.collectionBehavior = [.canJoinAllSpaces, .stationary, .fullScreenAuxiliary, .ignoresCycle]

        let view = NSView(frame: NSRect(x: 0, y: 0, width: 20, height: 28))
        layer.contentsGravity = .resizeAspect
        layer.actions = ["contents": NSNull(), "bounds": NSNull(), "position": NSNull()]
        view.layer = layer
        view.wantsLayer = true
        panel.contentView = view
    }

    func show() {
        // The pointer size from System Settings > Accessibility > Display.
        let setting = UserDefaults(suiteName: "com.apple.universalaccess")?.double(forKey: "mouseDriverCursorSize") ?? 1
        scale = CGFloat(max(1, min(4, setting)))
        panel.setContentSize(NSSize(width: Frames.unitsWide * Frames.pointsPerUnit * scale,
                                    height: Frames.unitsHigh * Frames.pointsPerUnit * scale))
        follow(NSEvent.mouseLocation)
        panel.orderFrontRegardless()
    }

    func hide() { panel.orderOut(nil) }

    func draw(_ t: Double) {
        let index = frames.index(for: t)
        guard index != shownIndex else { return }
        shownIndex = index
        layer.contents = frames.images[index]
    }

    /// Puts the tip of the drawn cursor at the mouse location.
    func follow(_ mouse: NSPoint) {
        let inset = Frames.margin * Frames.pointsPerUnit * scale
        let origin = NSPoint(x: mouse.x - inset, y: mouse.y - panel.frame.height + inset)
        if origin != panel.frame.origin { panel.setFrameOrigin(origin) }
    }
}

// MARK: - Paste

/// Listens for Command-V in all apps. Needs the Input Monitoring permission.
@MainActor
final class PasteListener {
    private var tap: CFMachPort?
    private let onPaste: () -> Void

    init(onPaste: @escaping () -> Void) { self.onPaste = onPaste }

    var isRunning: Bool { tap != nil }

    /// Returns true if the listener is in operation.
    @discardableResult
    func start() -> Bool {
        if tap != nil { return true }
        guard CGPreflightListenEventAccess() else { return false }
        let mask = CGEventMask(1 << CGEventType.keyDown.rawValue)
        let me = Unmanaged.passUnretained(self).toOpaque()
        guard let port = CGEvent.tapCreate(
            tap: .cgSessionEventTap, place: .headInsertEventTap, options: .listenOnly,
            eventsOfInterest: mask, callback: pasteCallback, userInfo: me) else { return false }
        let source = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, port, 0)
        CFRunLoopAddSource(CFRunLoopGetMain(), source, .commonModes)
        CGEvent.tapEnable(tap: port, enable: true)
        tap = port
        return true
    }

    func pasted() { onPaste() }

    /// macOS stops a listener that is slow. Start it again.
    func resume() {
        if let tap { CGEvent.tapEnable(tap: tap, enable: true) }
    }
}

private func pasteCallback(proxy: CGEventTapProxy, type: CGEventType, event: CGEvent,
                           info: UnsafeMutableRawPointer?) -> Unmanaged<CGEvent>? {
    let pass = Unmanaged.passUnretained(event)
    guard let info else { return pass }
    if type == .tapDisabledByTimeout || type == .tapDisabledByUserInput {
        DispatchQueue.main.async {
            Unmanaged<PasteListener>.fromOpaque(info).takeUnretainedValue().resume()
        }
        return pass
    }
    // Command-V, and the "paste without format" versions with Shift or Option.
    guard type == .keyDown, event.flags.contains(.maskCommand),
          let key = NSEvent(cgEvent: event)?.charactersIgnoringModifiers?.lowercased(),
          key == "v" else { return pass }
    DispatchQueue.main.async {
        Unmanaged<PasteListener>.fromOpaque(info).takeUnretainedValue().pasted()
    }
    return pass
}

// MARK: - App

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate, NSMenuDelegate {
    private let realCursor = RealCursor()
    private var overlay: Overlay?
    private var paste: PasteListener?
    private var statusItem: NSStatusItem?

    private var changeCount = -1
    private var pregnant = false
    private var t = 0.0
    private var speed = 0.0
    private var lastTick = 0.0
    private var animation: Timer?

    func applicationDidFinishLaunching(_ notification: Notification) {
        guard let frames = Frames() else {
            NSLog("Pregnant Cursor: frames.png is missing")
            NSApp.terminate(nil)
            return
        }
        overlay = Overlay(frames: frames)
        paste = PasteListener { [weak self] in self?.setPregnant(false) }

        let item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        let icon = NSImage(cgImage: frames.images[frames.index(for: 1)], size: NSSize(width: 13, height: 18))
        icon.accessibilityDescription = "Pregnant Cursor"
        item.button?.image = icon
        let menu = NSMenu()
        menu.delegate = self
        item.menu = menu
        statusItem = item

        if !CGPreflightListenEventAccess() { CGRequestListenEventAccess() }
        paste?.start()

        checkClipboard()
        let poll = Timer(timeInterval: 0.15, target: self, selector: #selector(checkClipboard), userInfo: nil, repeats: true)
        poll.tolerance = 0.05
        RunLoop.main.add(poll, forMode: .common)
    }

    func applicationWillTerminate(_ notification: Notification) { realCursor.show() }

    // MARK: Clipboard

    @objc private func checkClipboard() {
        if paste?.isRunning == false { paste?.start() }
        let board = NSPasteboard.general
        guard board.changeCount != changeCount else { return }
        changeCount = board.changeCount
        setPregnant(!(board.types ?? []).isEmpty)
    }

    // MARK: Animation

    private func setPregnant(_ value: Bool) {
        guard value != pregnant else { return }
        pregnant = value
        speed = 0
        if NSWorkspace.shared.accessibilityDisplayShouldReduceMotion { t = value ? 1 : 0 }
        guard animation == nil else { return }
        overlay?.draw(t)
        overlay?.show()
        realCursor.hide()
        lastTick = CACurrentMediaTime()
        let timer = Timer(timeInterval: 1.0 / 120.0, target: self, selector: #selector(tick), userInfo: nil, repeats: true)
        RunLoop.main.add(timer, forMode: .common)
        animation = timer
    }

    @objc private func tick() {
        let now = CACurrentMediaTime()
        let dt = min(0.04, now - lastTick)
        lastTick = now
        if pregnant {
            // A spring, so that the belly bounces. The web page uses the same numbers.
            if abs(1 - t) > 0.001 || abs(speed) > 0.01 {
                for _ in 0..<4 {
                    speed += ((1 - t) * 70 - speed * 9) * (dt / 4)
                    t += speed * (dt / 4)
                }
            } else {
                t = 1
                speed = 0
            }
        } else {
            t = max(0, t - dt / 0.45)
        }
        overlay?.draw(t)
        overlay?.follow(NSEvent.mouseLocation)

        if !pregnant && t == 0 {
            animation?.invalidate()
            animation = nil
            realCursor.show()
            overlay?.hide()
        }
    }

    // MARK: Menu

    func menuNeedsUpdate(_ menu: NSMenu) {
        menu.removeAllItems()
        let state = NSMenuItem(title: pregnant ? "Clipboard: full" : "Clipboard: empty", action: nil, keyEquivalent: "")
        state.isEnabled = false
        menu.addItem(state)
        if pregnant { add("Make the cursor normal", #selector(makeNormal), to: menu) }
        menu.addItem(.separator())
        if paste?.isRunning != true { add("Allow paste detection…", #selector(openPrivacySettings), to: menu) }
        if !realCursor.canHideInBackground {
            let note = NSMenuItem(title: "This macOS does not let the app hide the cursor", action: nil, keyEquivalent: "")
            note.isEnabled = false
            menu.addItem(note)
        }
        let login = add("Open at login", #selector(toggleLogin), to: menu)
        login.state = SMAppService.mainApp.status == .enabled ? .on : .off
        menu.addItem(.separator())
        add("Quit Pregnant Cursor", #selector(quit), to: menu)
    }

    @discardableResult
    private func add(_ title: String, _ action: Selector, to menu: NSMenu) -> NSMenuItem {
        let item = NSMenuItem(title: title, action: action, keyEquivalent: "")
        item.target = self
        menu.addItem(item)
        return item
    }

    @objc private func makeNormal() { setPregnant(false) }
    @objc private func quit() { NSApp.terminate(nil) }

    @objc private func openPrivacySettings() {
        CGRequestListenEventAccess()
        if let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent") {
            NSWorkspace.shared.open(url)
        }
    }

    @objc private func toggleLogin() {
        do {
            if SMAppService.mainApp.status == .enabled {
                try SMAppService.mainApp.unregister()
            } else {
                try SMAppService.mainApp.register()
            }
        } catch {
            NSLog("Pregnant Cursor: open at login failed: \(error)")
        }
    }
}

@main
@MainActor
struct PregnantCursorApp {
    static let delegate = AppDelegate()

    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        app.delegate = delegate
        app.run()
    }
}
