# Pregnant Cursor for macOS

The cursor becomes pregnant when you copy. It goes back to normal when you paste.
Needs macOS 13 or later.

## Test on your Mac

1. Open Terminal in this folder.
2. Run `bash build.sh`.
3. Run `open "build/Pregnant Cursor.app"`.
4. When macOS asks, allow Input Monitoring for Pregnant Cursor. If macOS asks
   you to quit and open the app again, do that.
5. Copy some text. Then paste it with Command-V.

The app has an icon in the menu bar. Quit the app from there.

macOS connects the permission to one build. After you build again, remove
Pregnant Cursor from System Settings > Privacy & Security > Input Monitoring,
then allow it again.

## Limits

- The app detects a paste from the keyboard. It does not detect a paste from a
  menu. For that, select "Make the cursor normal" in the menu bar menu.
- macOS does not send key presses from password fields to other apps, so a paste
  in a password field is not detected.
- The pregnant cursor is always the arrow, also on top of text and links.
- The app uses a private macOS function to hide the real cursor. The Mac App
  Store does not accept this. A notarized download from the site is possible.

## Files

| File | What it is |
| --- | --- |
| `PregnantCursor.swift` | The app. |
| `build.sh` | Builds the app. `bash build.sh release` signs and notarizes it. |
| `render_art.py` | Draws `Resources/` from the web page's cursor art. |
