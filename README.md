# heyBuddy!

**Try it:** https://bxant.github.io/heybuddy/ (the full edition, in your browser; nothing to install)

A calm, picture-first flashcard app made for **nonspeaking, autistic and neurodivergent learners**, and for the families,
caregivers, teachers and therapists who learn with them. It is free and open source.

- **Letters, colors, numbers and math**, with big chalk letters and friendly pictures
- **American Sign Language**: 500 everyday signs, nearly all shown in short clips, the ASL alphabet, and a
  talk board with ready-made sentences and replies
- **Picture cards** for asking: flashcards that explain each picture, and an *Ask* screen for giving one to someone
- **Your own sets**, made from your own words and photos mixed with any built-in card
- **A profile for each learner**, with its own sets, photos and practice notes, that you can move to another device in a file
- **Calm by design**: no timers, scores, ads or sound
- **Private**: no accounts and no analytics. Profiles, sets and photos stay on your device

heyBuddy! was created by **Bryant Flores**. It runs in a web browser today, and the same code (Expo, React Native and
TypeScript) can be built for iOS and Android.

> heyBuddy! is a learning aid, not a medical device or therapy. It makes no clinical claims and doesn't replace advice from
> a qualified professional. Sign choices vary; check with a Deaf or fluent signer.

## Help wanted

Two ASL signs still need a clip of a signer who has agreed to be shown.
**[docs/HELP-WANTED.md](docs/HELP-WANTED.md)** lists those signs and everything else that needs people, such as reviews by
Deaf, autistic and nonspeaking people. To take part, read [CONTRIBUTING.md](CONTRIBUTING.md) and the
[Code of Conduct](CODE_OF_CONDUCT.md). Please never post a learner's information.

## Run it

You need [Node.js](https://nodejs.org) **24**.

```bash
npm ci
npm run web
```

Expo prints a local address (normally http://localhost:8081). Open it in a browser.

Before sending a change, run `npm test` (type check and logic tests).

### Keep a copy on your computer

```bash
npm ci                   # once
npm run build:personal   # once, and again after you change the app
npm run serve:personal   # then open http://localhost:8090
```

This copy runs from `dist/personal/` without the Expo dev server and without internet. Only this computer can
open it.

**Always open it at `http://localhost:8090`.** The browser saves your own sets separately for each address, so
sets made at another address, such as the dev server's `localhost:8081`, don't show up here.

### The hosted copy

Every push to `main` runs `.github/workflows/pages.yml`: it tests the app, builds the full edition and publishes it
to https://bxant.github.io/heybuddy/ on GitHub Pages. Sets made there are saved in that browser only, like any other
address. To build that copy yourself, set `HEYBUDDY_BASE_URL=/heybuddy` (read by `app.config.js`) before
`npm run build:personal`; leave it unset for everything else.

## Editions

Most people want the **full edition**, which is the default. The other one is for anyone who can't use non-commercial art.

| Edition | What's in it | Name in commands | Address |
| --- | --- | --- | --- |
| **Full** (default) | Every deck, picture and clip | `personal` | http://localhost:8090 |
| **Open-art** (optional) | The same app without art that isn't cleared for commercial use. Those cards, including every ASL word sign except *OK*, show **Photo coming soon** | `commercial` | http://localhost:8091 |

The names used in commands are older than the edition names. To build the open-art edition:

```bash
npm run build:commercial
npm run serve:commercial
HEYBUDDY_EDITION=commercial npm run web # or use the dev server
```

`HEYBUDDY_EDITION` is the only edition setting, and only `edition.js` reads it. Phone builds use it too. Each file in a
card manifest has a `commercial: true` or `false` flag, and the open-art build skips files that aren't marked `true`. The
build commands then check the finished build and fail if a picture is in the wrong edition. To clear a card, replace its
picture (see [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md)).

## Licenses

- **Code and original documentation:** [MIT](LICENSE), copyright 2026 Bryant Flores.
- **Pictures, clips and the font are not covered by the MIT license.** Each keeps its own license, and **some are for
  non-commercial use only**: the ARASAAC pictograms on the picture cards and most of the ASL clips (both CC BY-NC-SA 4.0).

Read [ASSETS-LICENSE.md](ASSETS-LICENSE.md) for a summary by folder, and [CREDITS.md](CREDITS.md) for every source, before
you reuse or sell anything.

## Features

**Learner view**

- **Home screen**: one strip that scrolls sideways and holds the whole app, always in the same order: *Letters & colors*,
  *Numbers & math*, *Picture cards* (the flashcards and *Ask*), *Signs & Talk*, *My sets* (once you have made one), *Profile & more* (on a phone: a small **☰** menu in the bottom right corner instead). One board color flows into the next, and a
  chalk line runs from one big round button to the next. It moves one screen at a time and always stops with every picture and
  name whole, never cut off at an edge. A long set name wraps to as many as four lines under a smaller picture; only an
  extremely long one, well over 60 characters, ends in "…". Swipe, turn the mouse wheel, or use **←** / **→** or Tab. The bar at the bottom has
  previous / next arrows, shows which part you are in and jumps to any part. Coming back from a deck returns to the same
  place. How many buttons a screen holds follows from its size and from large text (`src/lib/strip.ts`). To add
  something to home, add it to the list in `src/lib/home-parts.ts`.
- **Menu on a phone**: when the window is under 600 px wide, or under 600 px high and under 1050 px wide, the profile, *Edit sets* and *Credits* are behind the
  **☰** button in the corner of the bar, so the strip holds only learning activities. Tapping outside the menu, the button
  again or Escape closes it, and home stays where it was (`src/components/home-menu.tsx`).
- **Alphabet decks**: a huge chalk-style letter, each in its own bright color, on a chalkboard. Tap to flip
  to 1-3 pictures, each with its word underneath (each word appears once). Built-in themes: **Animals** and **Food**.
  The font's capital J (a thin stroke with a tiny hook) and I (a bare bar that looks like l or 1) are
  replaced by hand-drawn chalk-style versions (`src/components/chalk-letter.tsx`) so every letter reads
  clearly at card size.
- **Colors deck**: the front is only the color, filling the whole card, with no words. The back shows the answer, the color word big in chalk, with
  real things of that color underneath.
- **Numbers deck**: counting cards from 1 to 10. The front shows that many objects in rows of up to five,
  with a different object on each card (apples, bananas, cherries, trucks...). The back shows the big chalk
  numeral with the words underneath (3 / three cherries).
- **Math flashcards**: the same tap-to-flip pattern. The front shows the problem as pictures, two groups
  with a big + or − between them (🍎🍎 + 🍎). The back shows the total as pictures with the numbers
  underneath: ( 2 + 1 = 3 ). Choose **Add**, **Take away** or **Both**, and **Easy** (the default) or
  **Hard**. Easy adds two numbers from 1 to 4, or takes away from 5 or less, with the cards running from the
  smallest numbers up. Hard has results up to 10. Each deck has 10 different problems. There are no answer
  choices and no right/wrong feedback.
- **Picture cards**: a deck of things to ask for (*Bathroom*, *Help*, *Eat*, *Break*), the most needed first. Show the picture,
  tap to flip, read the word, and explain it with the short sentence under it (*I need to stop and rest.*). Edit the words and
  sentences in `src/data/picture-cards.ts`. No card shows or names self-injury, blood or an injury.
- **Ask**: the learner gives a picture to another person to ask for something, and that person gives them the item. It uses
  the same pictures, in three steps an adult picks (the app remembers which): **One card** (the adult chooses a picture with
  the arrows, the learner taps it to give it), **Choose** (tap the picture they want) and **Sentence** (put *I want* and then
  one picture on a strip, then **Give**). What is given fills the screen for the other person, and **Done** goes
  back. A card whose picture this edition leaves out shows a camera over its word. Inspired by the picture-exchange approach; heyBuddy! is not affiliated with PECS.
- **ASL deck** (American Sign Language): one deck of 500 everyday signs, from needs, people and feelings to food, school,
  places, time and animals ([how the words were chosen](#how-the-asl-words-were-chosen)).
  The front shows a short clip of a signer. It repeats after a short rest. The back
  shows the English word, sometimes with a small picture. With the system's *reduce motion* setting on, the front
  shows a still of the sign and a play button that plays the clip once. Two signs are waiting for a clip: *OK* shows
  drawings of the letters O and K, in order, and *Don't understand* shows **Photo coming soon**. Real signers vary: a learner's teacher or
  Deaf community may use a different sign for a word.
- **A hand of signs at a time**: the ASL deck is studied 25 cards at a time, not all at once. **−** and **+** change the
  number: 25, 50, 100, 200 or all of them, as far as the deck goes. The number under the card is the place in this hand.
  - *Shuffle off*: hands follow the deck's normal order. **Next cards** goes to the next group, and after the last one
    **First cards** goes back to the start.
  - *Shuffle on*: each hand is drawn at random from the whole deck. **New cards** deals signs that have not been dealt
    yet, so every sign comes up once before any comes up again. The last hand of a round can be smaller. The next round then
    starts, with other signs than the hand just studied where the deck has enough.
  - The number and the round are remembered for each learner. Opening the deck again brings back the same hand. Changing the
    number, or a new version of the app with more signs, keeps the round going. The logic is in `src/lib/hands.ts`; any deck of
    more than 25 cards can use it by giving `CardDeck` its card ids (`handIds`).
  - A possible next step, not made yet: dealing cards noted as *Needs practice* more often.
- **ASL ABC deck**: the ASL alphabet, A to Z, separate from the word signs. The front shows a drawing of the
  handshape. The back shows the big chalk letter from the ABC decks. J
  and Z are signed with a movement, which the drawing shows.
- **Talk board**: choose a topic (*I want*, *I need*, *Can I* and *How can I* come first), then a sentence such as *Can I
  play?* Each sign's clip plays once, large, in ASL order, with its word under it and the whole order below (beside it on a
  phone held sideways), so it can be compared with the English. Tapping a word in the order goes back (or ahead) to its sign
  and plays on from there. A sentence that invites an answer then offers 2 to 4 replies, which play the same way: a short
  conversation of up to 4 turns. **Again** replays, **Done** goes back to the sentences at any time. The sentences are plain
  data in `src/data/sentences.ts`.
  - **Make your own** opens the signs by topic: tap up to 5 (*Me*, *Want*, *Water*), then **Sign it**. **Undo** takes off the
    last one. A sign without a clip shows its drawings or its "coming soon" card.
    Names wrap between words and are never cut off: long words and large text get fewer, wider tiles (`src/lib/sign-tiles.ts`).
  - Only the clip that is playing is loaded. The edition without sign clips lists no sentences and says why.
  - These are separate clips, so facial expression and flow are missing. ASL marks a question with the face as well as the
    signs. No Deaf reviewer has checked the sentences yet ([help wanted](docs/HELP-WANTED.md#3-reviews-by-people-who-know)).
- **Replaceable pictures**: every *Picture cards* and ASL picture comes from its deck's media manifest
  (`assets/cards/<deck>/manifest.ts`). Swapping in your own photos means adding a file, editing one line of
  the manifest, and adding who made them to the app's credits. A card can show a picture, 2-3 stills in order, an emoji or a short clip. See [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md).
- **Credits**: a button at the end of the home strip (on a phone, in its **☰** menu) shows the credit and license of each art source and the font. It also links
  every ARASAAC pictogram, ASL clip and alphabet drawing in this edition, read from the media manifests.
- **No sound**: the app never speaks or plays sound, and clips are silent.
- **Moving around**: big arrow buttons below the card go to the previous / next card.
  On a computer keyboard (web): **←** previous card, **→** next card, **Space** flips the card (and back). A **← Back** button on every screen goes to the
  previous screen.
- **Look**: one borderless style on every screen after home (tokens in `src/constants/theme.ts`); home has its own board
  colors and round buttons. All cards
  (letters, colors, numbers, math, picture cards, ASL) are the same rounded board-green slab with a soft shadow and
  no outline. Buttons are borderless rounded fills:
  quiet ones in a lighter green, and a toggle that is on (Shuffle on, a math level or mode) lights up
  in chalk, like the previous / next arrows.
- **Shuffle**: every deck (letters, colors, numbers, math, picture cards, ASL and your own sets) has a **🔀 Shuffle** toggle that
  mixes up the card order. Turning it off goes back to the normal order. It is off by default and is
  remembered for each deck. In the ASL deck it also changes how each hand is chosen (see *A hand of signs at a time*, above).
- **Calm by design**: no timers, no scores, no red X. Slow ~600 ms card flip. The flip becomes an instant swap
  when the system's *reduce motion* setting is on. Nothing flashes.
- **Accessible**: every control has an accessibility label, tap targets are at least 64 px, and colors are
  high contrast.

**Make & edit sets** (**Edit sets**, at the end of the home strip or in the **☰** menu on a phone; a therapist or caregiver can use the app together with
a learner, so there is no lock)

- Create, rename and delete named sets. A new set starts empty, and one set can mix any kind of card:
  - **Cards from the app's decks:** ABC (each theme), Colors, Numbers, Math (every problem with an answer from 0 to
    10), Picture cards, ASL signs and ASL ABC. Choose a deck or search every deck, tap a card to
    preview it (tap the preview to flip it), then add the chosen cards or the whole deck. These cards look, flip
    and play exactly as in their own deck. The set stores only which card it is, so it can be removed but not
    edited.
  - **Your own cards:** a word or short phrase on the front, up to **3** pictures (from the built-in gallery or
    a photo from the device), and an optional ASL sign on the back. Choose the sign from the app's ASL word signs:
    search or choose a topic, watch it, then use it. It can mean something different from the word; the card then shows the sign's
    meaning under it.
- One list shows every card in the set with a small picture. Move cards up and down, edit your own cards, and
  remove any card.
- A built-in card the app no longer has is marked in the editor and skipped when playing. That includes most cards of the
  earlier behavior decks. Four of them (break, squeeze a pillow, deep breaths, press hands together) are now *Picture cards* and still
  play in sets that have them. A card whose picture this
  edition leaves out is marked too, and plays with its "coming soon" placeholder.
- Sets made before sets could be mixed (letters, colors or words) still load and play as before, with every word,
  picture, photo and sign. Their letter and color cards can still be edited. They are saved in the new form under a new storage key; the old copy is left untouched.
- Changes save automatically to local storage (AsyncStorage, which uses `localStorage` on web). Sets stay on
  this device. If a change can't be saved, for example because the storage is full, a message says so.
- Custom sets show up under **My sets** on the home screen.

**Profiles** (the button with the learner's picture and nickname at the end of the home strip, or **Profile** in the **☰** menu on a phone)

- Each learner on the device has a profile: a nickname and a picture chosen from the app's own (no photo of the learner is
  needed). Add, switch, edit and delete profiles there. Deleting asks first.
- **Edit profile**, next to each learner, changes the nickname and picture and has three optional short texts: *How I
  communicate*, *Things I like* and *What helps me*. The filled ones show on the profile. They stay on the device and in saved
  progress files. Leave out full names, addresses and medical records.
- Each profile has its own sets, cards, photos, shuffle and hand settings, *Ask* step and practice notes (below). The app never scores a learner.
- Sets made before the app had profiles become the first profile, *Learner 1*, by themselves. They stay where they were
  stored.

**Needs practice** (for the teacher, therapist or caregiver)

- Every card has a small, faint flag in its bottom corner. One tap notes, for the current profile, that this card is hard
  right now. The flag fills in for a few seconds, and a second tap in that time undoes it. There is no sound, color or
  message, so the learner doesn't see it as a mistake.
- **Needs practice** (in *Make & edit sets*, and in *Profiles*) lists the noted cards by deck, the most noted first, with how
  many times and when last. Clear one card or all of them.
- **Practice all** or **Practice these** puts the cards in a set called *Practice* and starts it. The next time, the same set
  gets the new cards. It only points to the cards, which stay in their own decks and sets, so it can't be edited, and
  a card you delete from its set leaves *Practice* too.

## Profiles stay on the device

There is no cloud and no account. To move a profile to another device, you make a file yourself:

1. On the old device, open **Profiles** and choose **Save progress** next to the learner. A browser
   downloads the file; a phone or tablet opens its share sheet.
2. Move the file to the other device in any way you trust.
3. There, open **Profiles**, choose **Load progress** and pick the file. Add the learner as a new profile, or replace one
   that is already there (the app asks first).

Each file holds exactly one learner, so it never carries another learner's data. If the other device already has a
profile with the same nickname, the loaded one becomes *Sam (2)*.

**Moving to a new phone works the same way.** Use **Save progress** and **Load progress**. The Android app turns off
Android's cloud backup, so profiles are not copied to a Google account. Some Android phones can still copy app data
straight to a new phone during setup. Fully excluding profiles from that phone-to-phone transfer is planned with the mobile
app work.

The file is a backup too. It is one `.json` file with the nickname, the optional texts about the learner, sets,
cards, photos, settings and practice notes inside. **It isn't encrypted**: anyone who has it can open it, so share it with care
and delete copies you don't need. Changes made later are not in it, and devices don't stay in step with each other. The
app checks a file before loading it, and changes nothing if the file is damaged or not a heyBuddy! file.

## Project layout

```
src/app/            screens (Expo Router): home, deck/[id], numbers, math, cards/[deck] (picture cards + ASL), ask (picture exchange),
                    talk (ASL sentences), make-phrase (your own ASL phrase), credits, profiles (learners, save and load
                    progress), profile/[id] (edit a learner), practice (cards noted as needing practice),
                    caregiver/ (sets list), caregiver/[id] (set editor)
src/components/     home strip, its bar and phone menu, card deck + flipper, built-in card faces (built-in-cards.tsx), set cards and editors, buttons, emoji/picture rendering, screen shell
src/data/           built-in themes, colors, picture card + ASL card words, talk board sentences, ASL letters, credit sources, generated emoji asset map
src/lib/            pure logic (what is on home and its layout, sets and the built-in card catalog, picture exchange, talk board sentences and phrases, hands of cards, numbers, math problems, credits, storage,
                    profiles, practice notes, progress files, photo picking)
src/state/          app state (current profile, sets, practice notes, shuffle, hand and Ask settings)
assets/fonts/       Cabin Sketch (OFL), the chalk font
assets/emoji/       bundled Twemoji SVGs (CC-BY 4.0)
assets/cards/       picture card + ASL pictures and clips, one folder and media manifest per deck
docs/               HELP-WANTED.md (what needs people), REPLACING-IMAGES.md (swapping in your own photos)
scripts/            build-web.mjs + serve-web.mjs (standalone web copy), build-emoji.mjs (re-bundles emoji after
                    theme edits)
edition.js          full / open-art edition setting and picture clearance, used by metro.config.js
tests/              logic tests
```

### How the ASL words were chosen

The words in `src/data/asl.ts` come from published lists of common ASL, not from a review of this deck. The first 56 are the
needs, requests, feelings and people the app started with. Each of the other 444 fits at least one of these:

- It is taught in the ASL 1 or ASL 2 lessons (1 to 30) of
  [ASL University](https://www.lifeprint.com/asl101/lessons/lessons.htm), a beginner course that says ASL 1 teaches 300 of the
  most frequently used signs, or is on its [First 100 Signs](https://www.lifeprint.com/asl101/pages-layout/concepts.htm) list.
- Signers rated it 4 or more out of 7 for how often it is used, in [ASL-LEX 2.0](https://osf.io/zpha4/) (Sehyr, Caselli,
  Cohen-Goldberg & Emmorey, 2021; data under CC BY 4.0).
- It names a basic need: health, safety, or asking for something.

The deck first had 311 signs. The 189 added later come after them, and are less common on average.

Which sign to show for a word is another choice: many words have more than one sign, and signs vary by region. **No Deaf
reviewer has checked this deck yet.** [docs/HELP-WANTED.md](docs/HELP-WANTED.md) asks for that review.

### Adding pictures to a built-in theme

Edit `src/data/themes.ts`, then re-bundle the emoji artwork so the new pictures also work offline:

```bash
npm pack @twemoji/svg && tar xzf twemoji-svg-*.tgz   # in a scratch folder
node scripts/build-emoji.mjs <that-folder>/package
```

## Notes

- Photos picked in the set editor are shrunk and stored inside the set as image data. Browsers limit local
  storage to about 5 MB, which is plenty for a few dozen photos but not hundreds. All profiles share that space.
- Out of scope for this version: any backend or sync, and accounts.
