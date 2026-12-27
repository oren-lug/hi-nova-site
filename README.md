# hi-nova.com

Nova's public site: the one-screen homepage, "More about Nova", the privacy policy, an invite-link fallback (404), and two files in `/.well-known/`, `assetlinks.json` (Android) and `apple-app-site-association` (iPhone), which say that hi-nova.com and the Nova app belong together (invite links open the app; passkeys work).

- Edit `src/` (page bodies, `style.css`, and `story.css` / `story.js` for the homepage), then run `python3 build.py`. It writes `docs/`, which GitHub Pages serves at hi-nova.com.
- The app's signing certificates for `assetlinks.json` are `SIGNING_CERTS` in `build.py`. Add Google Play's app-signing key there once Play Console shows it.
- `film/` is the source of the "Nova in action" clips (`src/img/action-he.mp4`, `action-en.mp4`): `film.html` draws any moment of the clip, and `make.sh` renders and encodes both languages. It needs macOS, Google Chrome and `playwright-core` (or `PLAYWRIGHT_CORE=/path/to/it`). Copy the results into `src/img/`.
- The homepage (`index.body.html`) is eight fixed scenes; one swipe, scroll or key press moves one scene. Links to the old homepage's sections (`#privacy`, `#delete`, ...) go to `about.html`.
- `art/` is the source of the homepage's pictures. `scenes.html` holds the 3D scenes. Run `npm i` in `art/`, serve it with `python3 -m http.server 8961`, then for each of storm, share, thought, voice, bell, vault and stack:
  `node render.cjs out/storm-w.png "s=storm&w=1760&h=1100&n=110" 200` and `node render.cjs out/storm-p.png "s=storm&w=860&h=1720&n=110" 200`. `node convert.cjs` writes the webp files into `src/img/`. Render one at a time: two at once starve the graphics card. Avoid `clearcoat` materials: they render black.
- `test/` checks the built site. Serve `docs/` with `python3 -m http.server 8974`, then in `test/`: `node test.cjs desk` (also `consent`, `phone`, `form`, `other`, `fall`), `node shot.cjs name 390 800 390 he` for pictures of every scene, `node perf.cjs` and `node hitch.cjs` for speed. Analytics and Nova's API are blocked, so tests never count as visits or sign-ups. Same Chrome and `playwright-core` needs as `film/`.
