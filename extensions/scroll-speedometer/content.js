// Puts the speedometer on the page. The toolbar button turns it on and off.
// Nothing leaves the browser. chrome.storage keeps the corner, the ticket count, and on/off.
let speedometer = null

function show(saved) {
  if (saved.off) {
    speedometer?.destroy()
    speedometer = null
  } else if (!speedometer) {
    speedometer = globalThis.ScrollSpeedometer.create({
      saved,
      // After an update of the extension, old tabs lose chrome.storage. The speedometer still operates.
      save: (changes) => { try { chrome.storage.local.set(changes) } catch {} },
    })
  }
}

const load = () => chrome.storage.local.get(['off', 'corner', 'tickets']).then(show)

// The page of the speedometer has its own.
if (!document.querySelector('[data-scroll-speedometer]')) {
  load()
  chrome.storage.onChanged.addListener((changes) => { if (changes.off) load() })
}
