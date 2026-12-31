# Replacing picture card and ASL pictures

Every picture on a Picture cards or ASL card comes from its deck's **media manifest**. To swap a picture, you add
a file and edit one line of the manifest. Art from a new source also needs that source added to the app's credits (step 3).

| Deck | Folder (files + `manifest.ts`) | Card ids and words |
| --- | --- | --- |
| Picture cards | `assets/cards/picture-cards/` | `src/data/picture-cards.ts` (`REQUEST_CARDS`), with the sentence on the back. The *Ask* screen uses the same cards, and `I_WANT` |
| ASL | `assets/cards/asl/` | `src/data/asl.ts` (`ASL_STARTER`, the first five, `ASL_ESSENTIALS`, then `ASL_MORE` by topic) |
| ASL ABC | `assets/cards/asl-alphabet/` | `src/data/asl-alphabet.ts` (ids `a` to `z`) |

## Steps

1. **Name the file** after the card id, in lowercase with dashes: `water.jpg`, `thank-you.jpg`. For a sign
   that moves, use 2-3 stills numbered in order, from where the sign starts to where it ends:
   `thank-you-1.jpg`, `thank-you-2.jpg`.
2. **Drop the file(s)** into the deck's folder (see the table).
3. **Edit that folder's `manifest.ts`**. Find the line with the card's id and change it to one of these:

   ```ts
   water: { type: 'image', src: require('./water.jpg'), credit: signbank(1414, 'WATER'), commercial: false },
   'thank-you': { type: 'sequence', frames: [require('./thank-you-1.jpg'), require('./thank-you-2.jpg')], credit: signbank(1198, 'THANK-YOU'), commercial: false },
   hungry: { type: 'emoji', emoji: '😋' },        // a bundled Twemoji picture (see below)
   'dont-understand': { type: 'placeholder' },    // shows "Photo coming soon" + the word
   ```

   Write each path as a plain `require('./file')` string. The app bundles the file at build time, so the path
   can't be built from variables.

   **`credit`** says where the file came from. The app's Credits screen is built from it, so every file needs one.
   Import the helper for its source from `@/data/credit-sources`: `arasaac(3264, 'cushion')` for an ARASAAC pictogram,
   `signbank(1414, 'WATER')` for an ASL Signbank clip, and so on. If your file has another source, such as your own
   photo, first add that source in `src/data/credit-sources.ts`: an id, a helper, and a section that names who made it
   and its license, with a link to the license. Don't put a web address or `{}` in the manifest's `credit`.

   **`commercial`** says whether the file may be used in the open-art edition. Write `true` only if the license
   allows commercial use **and** every real person in the picture signed a release. Otherwise write `false`: the
   full edition still shows the picture, and the open-art edition leaves the file out and shows "Photo
   coming soon". When you replace a file, check this flag again, even if the file name stays the same. Emoji and
   placeholder entries don't need it.
4. **Remove the old file** if nothing else uses it. Then update **CREDITS.md**: delete the old picture's line
   and add one for the new picture (who made it, source and license). If you took the photo yourself, write that.
5. Run `npm test`. It checks that every card has exactly one manifest entry, that every file named in a
   manifest exists, and that every picture and clip is credited the same way in the app and in CREDITS.md.
   `npm run build:commercial` checks that no uncleared picture is in the open-art build.

## Recommended size and format

- **Photos (signs, real people):** JPG, portrait, about **3:4** (for example 600 x 800 px), under ~150 KB.
  Use a plain, calm, uncluttered background. Show the signer from about the waist up with the whole face and both
  hands in the frame. Use even light and no text on clothing.
- **Pictures and drawings (Picture cards):** PNG or SVG, square, about **500 x 500 px**, on a white or
  transparent background. They sit on a white rounded plate.
  Use one still picture or an emoji: the *Ask* screen shows a camera in place of a sequence or clip.
- **ASL letters:** PNG or SVG on a white or transparent background. They sit on the same white plate. J and Z must
  show the movement.
- **Sequences:** 2-3 stills of the same size, framed the same way, taken from the same spot.
- **Never** use a picture that shows self-injury, blood or an injury.

## Clips

A clip is the best way to show a sign that moves. The ASL deck uses them
([HELP-WANTED.md](HELP-WANTED.md) lists the signs that still need one):

```ts
water: { type: 'video', src: require('./water.mp4'), poster: require('./water.jpg'), credit: signbank(1414, 'WATER'), commercial: false },
```

- **Clip:** H.264 MP4 (it plays in browsers and on iOS and Android), landscape **4:3**, about 640 x 480 px, 1-3 seconds,
  under 300 KB. Start and end with the hands at rest. The app adds the pause between repeats.
- **Poster:** a JPG of the same shape showing the clearest moment of the sign. Learners who use *reduce motion* see it
  instead of the moving clip.
- **No sound, no captions, no flashing.** A caption would give the answer away on the front of the card.

This [ffmpeg](https://ffmpeg.org) command trims, crops and shrinks a video and removes its sound and metadata. Change
the start and end times (in seconds) to fit your video:

```bash
ffmpeg -ss 0.5 -to 2.5 -i original.mov -an -map_metadata -1 \
  -vf "crop='min(iw,ih*4/3)':'min(ih,iw*3/4)',scale=640:480,format=yuv420p" -fpsmax 30 \
  -c:v libx264 -crf 23 -movflags +faststart water.mp4
ffmpeg -ss 1.0 -i water.mp4 -frames:v 1 -q:v 4 water.jpg
```

Use only clips of a fluent signer making the ASL sign for the meaning on the card.

## Emoji pictures

`type: 'emoji'` uses the bundled Twemoji artwork. After adding a new emoji to any manifest, re-bundle the
emoji so it also works offline (see "Adding pictures to a built-in theme" in README.md):

```bash
node scripts/build-emoji.mjs <folder with the Twemoji SVGs>
```

## Photos of real people: signed consent required

Each real person who can be recognized in a **new** photo or video **must sign a consent form (model release)** before you
add it. If the person is a child, a parent or guardian signs too. [HELP-WANTED.md](HELP-WANTED.md#consent-for-recordings-of-people)
says what it must cover. Keep the signed forms safe and outside the repository.

The 498 ASL clips from ASL Signbank and PopSign are used under those projects' sharing licenses. Their signers signed no
release for heyBuddy, and the maintainer accepts this. A clip is removed if its signer or the source asks. New recordings
of people still need a signed release.

Never put a learner's photo in the built-in decks. The *Make & edit sets* screen keeps personal photos on the device.
