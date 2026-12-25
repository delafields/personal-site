// New code builds. Each entry is one card above the separator on /code.
// Add a build only when it is ready. Older projects are in codeProjects.js. See CLAUDE.md.
//
// {
//   slug: 'yell-racer',                    // also the folder name: app/code/<slug>
//   title: 'Yell Racer',
//   description: 'A race game for friends. The louder you shout, the faster your car goes.',
//   cover: '/covers/yell-racer.png',       // set by scripts/cover.mjs pick
//   kind: 'web',                           // 'web' | 'desktop' | 'extension' | 'mobile'
//   buyUrl: 'https://buy.stripe.com/...',  // optional: paid app, Stripe Payment Link
//   price: '$3',                           // optional: shown next to "Buy"
//   href: 'https://...',                   // optional: any other link (App Store and so on)
// }
//
// Link priority: buyUrl, then href, then /code/<slug> for a web app.

const newCodeProjects = [
  {
    slug: 'queueple',
    title: 'Queueple',
    description: 'For couples who can never decide. Make a list each, then take turns to pick dinner, a movie, or a date.',
    cover: '/covers/queueple.png',
    kind: 'web',
    href: 'https://queueple.vercel.app',
  },
]

export default newCodeProjects
