# A Small Reminder for Cem

An interactive Christmas art exhibition built with Three.js, Vite, Diorama's classic pixel rendering approach and Tone.js.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build, run `npm run build` and `npm run preview`.

## Explore

- Drag to orbit and scroll or pinch to zoom.
- Walk with WASD or arrow keys, or click the courtyard and gallery floor.
- Hold Alt with the arrow keys to orbit from the focused canvas. Press R to reset.
- Select paintings to read their notes or replace their images.
- Clear the four clouds to unlock the gift. Select the mailbox or Santa to read the letters.
- Use **Keep a Spark** for a warm particle celebration.
- **Curator mode** edits the recipient, artwork captions, images and Santa’s reply. Changes are saved in local browser storage.
- **Audio** plays a locally uploaded track using Tone.js with looping and fades. Audio starts only after a user gesture. Uploaded tracks stay in the current session.

The gallery is silent until a track is provided. A generated ambient soundtrack is not included.

## Structure

- `src/scene.js` builds the authored miniature, characters, lighting and deterministic snow.
- `src/pixel.js` implements the low-resolution, 64-color pixel pass.
- `src/effects.js` renders depth-tested, world-space pixel particles, embers and bursts.
- `src/companion.js` builds the rounded, articulated winter companion.
- `src/art.js` creates starter paintings and converts uploaded photos to pixel textures.
- `src/main.js` handles interaction, camera transitions, playback and curator settings.
- `src/vendor/` retains the adapted Diorama orbit helper and the previously integrated PixelFX source. The current effects use Three.js.

## Verification

With the development server running on port 5173, run `npm run qa`. The Playwright script uses Microsoft Edge by default. Set `BROWSER_PATH` to another Chromium executable if needed. It checks the artwork dialog, camera presets, cloud unlock, curator workflow and mobile overflow, and writes desktop and mobile screenshots.

For frame inspection, the browser console exposes `window.galleryQA`. Call `galleryQA.setTime(4)` to freeze the scene at four seconds and `galleryQA.resume()` to continue.

See [CREDITS.md](CREDITS.md) for third-party licenses.
