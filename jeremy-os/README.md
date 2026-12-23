# Jeremy OS

The `/os` page of this site. It shows one card for each small app.
A card has the app name and one line of text, then a cover image below.

## Where things are

| Path | What it holds |
| --- | --- |
| `assets/osApps.js` | The list of apps on the page. One entry per app. |
| `app/os/page.js` | The page. |
| `components/OsTile.js` | The card. |
| `public/os/covers/` | The cover image for each app, named `<slug>.<ext>`. |
| `jeremy-os/style-inspiration/` | Style reference images for cover art. |
| `jeremy-os/cover-options/` | Generated cover options. Not committed. |
| `scripts/os-cover.mjs` | Makes cover options and sets the selected one. |

## How to add a new app

1. Each image in `jeremy-os/style-inspiration/` is one style. No one style is
   final. The style can be different for each app.
2. Make cover options. The script makes one option for each style. It sends
   the app description and that one style image to Nano Banana through
   OpenRouter. It does not mix styles.

   ```
   # OPENROUTER_API_KEY is in .env (not committed)
   node --env-file=.env scripts/os-cover.mjs generate <slug> "<what the app is>"
   ```

   Options: `--per-style 2` (more options for each style),
   `--styles file1.jpg,file2.jpg` (only these styles), `--aspect 4:3`,
   `--model <openrouter model id>`, `--dry-run`.
   Each option file has the style name in it: `<number>-<style>.png`.
3. Look at the options in `jeremy-os/cover-options/<slug>/` and select one.

   ```
   node scripts/os-cover.mjs pick <slug> <option number>
   ```

   This copies the option to `public/os/covers/` and prints the `cover` path.
4. Add an entry to `assets/osApps.js` with that `cover` path.
5. A web app goes in `app/os/<slug>/page.js`. Other apps get a `buyUrl`
   (Stripe Payment Link) or an `href`.

Do not add an app to `assets/osApps.js` before it is ready. The page has no
"coming soon" cards.
