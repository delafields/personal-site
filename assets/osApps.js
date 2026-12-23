// Jeremy OS app list. Each entry is one card on /os.
// Add an app only when it is ready. See jeremy-os/README.md.
//
// {
//   slug: 'yell-racer',                    // also the folder name: app/os/<slug>
//   title: 'Yell Racer',
//   description: 'A race game for friends. The louder you shout, the faster your car goes.',
//   cover: '/os/covers/yell-racer.png',    // set by scripts/os-cover.mjs pick
//   kind: 'web',                           // 'web' | 'desktop' | 'extension' | 'mobile'
//   buyUrl: 'https://buy.stripe.com/...',  // optional: paid app, Stripe Payment Link
//   price: '$3',                           // optional: shown next to "Buy"
//   href: 'https://...',                   // optional: any other link (App Store and so on)
// }
//
// Link priority: buyUrl, then href, then /os/<slug> for a web app.

const osApps = []

export default osApps
