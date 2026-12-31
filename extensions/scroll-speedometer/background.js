// The toolbar button turns the speedometer on and off in all tabs.
async function badge() {
  const { off } = await chrome.storage.local.get('off')
  await chrome.action.setBadgeBackgroundColor({ color: '#161616' })
  await chrome.action.setBadgeText({ text: off ? 'off' : '' })
}

chrome.action.onClicked.addListener(async () => {
  const { off } = await chrome.storage.local.get('off')
  await chrome.storage.local.set({ off: !off })
  badge()
})
chrome.runtime.onInstalled.addListener(badge)
chrome.runtime.onStartup.addListener(badge)
