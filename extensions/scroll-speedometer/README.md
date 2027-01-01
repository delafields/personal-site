# Scroll Speedometer

A speedometer for your scrolling, with six gears and speeding tickets.

`hud.js` is the full speedometer. The page `/code/scroll-speedometer` and the
Chrome extension both use it.

## How it measures

- The screen is a 1:18 scale road. 94 pixels a second is 1 mph.
- Only scrolling that a person starts counts. A jump of more than 1.5 screens in
  one step does not count.
- The limit is 55 mph. After 2.5 seconds above it, the police lights come on.
  The ticket prints when you stop.
- Five minutes of scrolling, with no break of 30 seconds, gives a doomscrolling ticket.
- The meter on the dial shows the miles for today, from all tabs. It starts again
  at midnight.
- The engine sound is made with Web Audio. It is off until you turn it on. A new
  tab needs one click or key press before Chrome plays it.
- After a ticket closes, there is no new ticket for 60 seconds.

## Test in Chrome

1. Open `chrome://extensions` and turn on Developer mode.
2. Click Load unpacked and select this folder.

After a change, run `bash build.sh`. It makes the zip that the page downloads.

## Files

| File | What it is |
| --- | --- |
| `hud.js` | The speedometer, the gears, and the tickets. |
| `content.js` | Puts the speedometer on each page. |
| `background.js` | The toolbar button (on and off). |
| `icons/icon.svg` | The source of the PNG icons. |
