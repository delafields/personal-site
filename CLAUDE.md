# Personal site

Next.js app router site with Tailwind 4. Run `npm run dev`.

## Code Builds (`/code`)

The page shows new builds first, then a separator, then the older projects.

| Path | What it holds |
| --- | --- |
| `assets/newCodeProjects.js` | New builds, above the separator. One entry per build. |
| `assets/codeProjects.js` | Older projects, below the separator. |
| `components/CodeTile.js` | The card for a new build. |
| `components/BreakSeparator.js` | The separator. Its text is in `app/code/page.js`. |
| `public/covers/` | The cover image for each new build, named `<slug>.<ext>`. |
| `scripts/cover.mjs` | Makes cover options and sets the selected one. |
| `scripts/cover-styles/` | Style reference images for cover art. |
| `scripts/cover-options/` | Generated cover options. Not committed. |

## How to add a new code build

1. Build the app first. Give Jeremy a test link, then stop and wait. Jeremy plays
   with the app and gives feedback, and this is the most important step. Change
   the app until Jeremy says that it is good. Before that, do not start the cover
   and do not ask to publish.
2. Agree on the cover idea before you make images. Show Jeremy two or three
   ideas, each with the exact description that you will send. Each idea is one
   scene that makes sense without an explanation. Ask for feedback or for a
   different idea. Do not run `generate` before Jeremy approves an idea.
3. Make cover options. The script makes one option for each image in
   `scripts/cover-styles/`. It sends the description and that one style image
   to Nano Banana through OpenRouter. It does not mix styles. The style can be
   different for each build.

   ```
   # OPENROUTER_API_KEY is in .env (not committed)
   node --env-file=.env scripts/cover.mjs generate <slug> "<what the build is>"
   ```

   Options: `--per-style 2` (more options for each style),
   `--styles file1.jpg,file2.jpg` (only these styles), `--aspect 4:3`,
   `--model <openrouter model id>`, `--dry-run`.

   On a Mac, the script then opens `scripts/cover-options/<slug>/` in Finder.
   In a Terminal, it then asks "Which one?". Type a number to do step 4
   immediately. Press Return to keep all the options and exit.
4. If you did not select an option in step 3, look at the options in
   `scripts/cover-options/<slug>/`. Show all the images to Jeremy in the chat, and
   Jeremy selects one.

   ```
   node scripts/cover.mjs pick <slug> <option number>
   ```

   This copies the option to `public/covers/` and prints the `cover` path. After
   a good copy, it deletes `scripts/cover-options/<slug>/`. The options for other
   builds stay.
5. Add an entry to `assets/newCodeProjects.js` with that `cover` path.
6. A web app goes in `app/code/<slug>/page.js`. Other builds get a `buyUrl`
   (Stripe Payment Link) or an `href`.

Chrome extensions live in `extensions/<slug>/`. `extensions/scroll-speedometer/hud.js`
is also used by its page. After a change to that folder, run its `build.sh`, which
makes the zip in `public/downloads/`.

Do not add a build to `assets/newCodeProjects.js` before it is ready. The page
has no "coming soon" cards.

## Tunes (`/tunes`)

The page reads Spotify through `lib/spotify.js`. It needs `SPOTIFY_CLIENT_ID`,
`SPOTIFY_CLIENT_SECRET`, and `SPOTIFY_REFRESH_TOKEN` in `.env` and in Vercel.

Spotify refresh tokens expire 6 months after authorization. The server log then
shows `invalid_grant`. To get a new token:

1. Make sure that the Spotify app has the redirect URI `http://127.0.0.1:8888/callback`.
2. Run `node --env-file=.env scripts/spotify-token.mjs` and open the link.
3. Copy `SPOTIFY_REFRESH_TOKEN` from `.env` to Vercel, then redeploy.
