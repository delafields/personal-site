import { cursorMarkup } from './cursorArt'

const icon = { __html: cursorMarkup(1, 'menubar') }

// A drawing of the app's menu. Keep the words the same as in PregnantCursor.swift.
function MenuPicture() {
  return (
    <div
      role="img"
      aria-label="The pregnant cursor icon in the Mac menu bar, with its menu open and Quit Pregnant Cursor selected"
      className="w-full max-w-sm pb-6 border-8 border-white shadow-poster bg-[#f2b632] text-[13px] select-none"
    >
      <div className="flex items-center justify-end h-8 gap-4 px-3 text-white bg-ink">
        <span className="flex items-center self-stretch px-2 bg-white/25">
          <svg viewBox="-10 -10 160 220" className="h-5" aria-hidden="true"><g dangerouslySetInnerHTML={icon} /></svg>
        </span>
        <span>Thu 9:41 AM</span>
      </div>
      <div className="w-56 p-1 ml-auto mr-10 bg-white rounded-b-md shadow-poster">
        <p className="px-2 py-1 text-slate-400">Clipboard: full</p>
        <p className="px-2 py-1">Make the cursor normal</p>
        <p className="px-2 py-1 my-1 border-y border-slate-200">Open at login</p>
        <p className="px-2 py-1 text-white rounded bg-[#2f6fde]">Quit Pregnant Cursor</p>
      </div>
    </div>
  )
}

export default function Directions() {
  const heading = 'text-xl font-bold tracking-tight'
  const list = 'mt-3 space-y-2 list-decimal pl-5'

  return (
    <div className="grid w-full gap-10 pt-6 md:grid-cols-2">
      <div>
        <h3 className={heading}>How to open it</h3>
        <ol className={list}>
          <li>Click Download for Mac.</li>
          <li>Open your Downloads folder and double-click <b>PregnantCursor.zip</b>.</li>
          <li>Drag <b>Pregnant Cursor</b> into your Applications folder and double-click it.</li>
          <li>If macOS asks whether you&apos;re sure, click <b>Open</b>.</li>
          <li>macOS will ask to let the app receive keystrokes. Click <b>Open System Settings</b> and turn on Pregnant Cursor.</li>
          <li>If macOS says to quit and reopen the app, do that. Then copy something.</li>
        </ol>
        <p className="mt-4 text-sm text-slate-600">
          Why keystrokes? That&apos;s how it knows you pasted. It only looks for Command-V. It never reads what you copied, and it doesn&apos;t save or send anything.
        </p>
      </div>
      <div>
        <h3 className={heading}>How to close it</h3>
        <ol className={`${list} mb-6`}>
          <li>Click the little pregnant cursor at the top right of your screen.</li>
          <li>Click <b>Quit Pregnant Cursor</b>. Your normal cursor comes right back.</li>
        </ol>
        <MenuPicture />
        <p className="mt-6 text-sm text-slate-600">
          Pasted from a menu and it&apos;s still pregnant? Click <b>Make the cursor normal</b> in the same menu. To remove the app, quit it and drag it to the Trash.
        </p>
      </div>
    </div>
  )
}
