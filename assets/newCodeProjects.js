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
//   href: 'https://...',                   // optional: any other link (App Store, or a page on this site)
// }
//
// Link priority: buyUrl, then href, then /code/<slug> for a web app.

const newCodeProjects = [
  {
    slug: 'scroll-speedometer',
    title: 'Scroll Speedometer',
    description: 'See how fast you scroll. Go too fast and you get a speeding ticket.',
    cover: '/covers/scroll-speedometer.png',
    kind: 'web',
  },
  {
    slug: 'pregnant-cursor',
    title: 'Pregnant Cursor',
    description: 'Copy something and your cursor gets pregnant. Paste it and everything goes back to normal.',
    cover: '/covers/pregnant-cursor.png',
    kind: 'desktop',
    href: '/code/pregnant-cursor',
  },
]

export default newCodeProjects
