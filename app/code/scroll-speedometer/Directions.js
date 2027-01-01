const SOURCE = 'https://github.com/delafields/personal-site/tree/main/extensions/scroll-speedometer'

export default function Directions() {
  const heading = 'text-xl font-bold tracking-tight'
  const list = 'mt-3 space-y-2 list-decimal pl-5'

  return (
    <>
      <div className="w-full max-w-3xl p-5 space-y-3 bg-white border-l-8 shadow-poster border-racered">
        <h3 className={heading}>Chrome will say it can read your sites. Here&apos;s why.</h3>
        <p>
          The speedometer has to be on a page to see it scroll, and Chrome has one warning for that. It reads how far you scroll and the name of the site for your ticket. It doesn&apos;t read what&apos;s on the page, and it doesn&apos;t send anything anywhere. <a href={SOURCE} target="_blank" rel="noreferrer" className="font-bold underline hover:text-racered">The code is public</a> if you want to check.
        </p>
      </div>
      <div className="grid w-full gap-10 pt-6 md:grid-cols-2">
        <div>
          <h3 className={heading}>How to add it</h3>
          <ol className={list}>
            <li>Click Download for Chrome.</li>
            <li>Double-click <b>ScrollSpeedometer.zip</b>. Move the <b>Scroll Speedometer</b> folder somewhere it can stay.</li>
            <li>In Chrome, go to <b>chrome://extensions</b>.</li>
            <li>Turn on <b>Developer mode</b> at the top right.</li>
            <li>Click <b>Load unpacked</b> and pick the folder.</li>
            <li>Reload any tab and scroll.</li>
          </ol>
        </div>
        <div>
          <h3 className={heading}>How to use it</h3>
          <ul className="pl-5 mt-3 space-y-2 list-disc">
            <li>Click the dial to see how far you scrolled today.</li>
            <li>Click <b>Sound off</b> to hear the engine. Chrome plays it after your first click in a tab.</li>
            <li>Drag the speedometer to any corner.</li>
            <li>Click its icon in the Chrome toolbar to turn it off or on.</li>
            <li>Scroll for five minutes without a break and you get a doomscrolling ticket, even if you go slow.</li>
            <li>To remove it, go to <b>chrome://extensions</b> and click <b>Remove</b>.</li>
          </ul>
        </div>
      </div>
    </>
  )
}
