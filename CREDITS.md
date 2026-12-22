# Credits and licenses

heyBuddy! was created by Bryant Flores. Its code is under the [MIT license](LICENSE). The art and font below are **not**:
each keeps its own license. [ASSETS-LICENSE.md](ASSETS-LICENSE.md) is a short summary by folder.

All artwork and fonts are bundled with the app, so it works offline.

## Font

**Cabin Sketch Bold**, used for the chalk-style letters and headings.

- File: `assets/fonts/CabinSketch_700Bold.ttf`
- Copyright 2011 The Cabin Project Authors (impallari@gmail.com)
- License: SIL Open Font License 1.1. Full text: `assets/fonts/OFL-CabinSketch.txt`
- Source: Google Fonts, via the `@expo-google-fonts/cabin-sketch` package (v0.4.1)

## Pictures

**Twemoji** graphics are used for the theme cards, the math objects, home screen and button icons, and some behavior and ASL pictures.

- Files: `assets/emoji/*.svg` (only the ones the app uses; regenerate with `scripts/build-emoji.mjs`)
- Copyright Twitter, Inc and other contributors
- License: Creative Commons Attribution 4.0 International (CC-BY 4.0),
  https://creativecommons.org/licenses/by/4.0/
- Source: https://github.com/jdecked/twemoji (v15), via the optimized `@twemoji/svg` npm package (v15.0.0)

Emoji not found in the bundle fall back to the device's own emoji font.

The Behavior decks also use these Twemoji pictures (CC-BY 4.0, as above). All of them are safe for commercial use:
🙏 Press hands together, 🙋 Ask for a break, 😮‍💨 Take deep breaths, 🫶 Gentle hands, 🤫 Quiet voice, 👂 Listen.

## Behavior pictures: ARASAAC pictograms (NON-COMMERCIAL)

> **⚠ Non-commercial license.** The behavior pictograms below are licensed **CC BY-NC-SA 4.0**. They may be
> used in this app only while it is **free and non-commercial**. The open-art edition leaves every file in
> this section out (`commercial: false` in the deck's manifest). To fill those cards, replace the files (see
> [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md)) or get permission from ARASAAC.

Attribution required by ARASAAC: *The pictographic symbols used are the property of the Government of
Aragón and have been created by Sergio Palao for ARASAAC (https://arasaac.org), that distributes them
under Creative Commons License BY-NC-SA.*

- Author: Sergio Palao. Owner: Government of Aragón (Spain).
- License: Creative Commons Attribution-NonCommercial-ShareAlike (CC BY-NC-SA; version 4.0 per the Global Symbols listing of ARASAAC),
  https://creativecommons.org/licenses/by-nc-sa/4.0/. The files are unchanged copies of the 500 px PNGs from
  `https://static.arasaac.org/pictograms/<id>/<id>_500.png`.

| File | Card | ARASAAC pictogram | License |
| --- | --- | --- | --- |
| `assets/cards/okay-behaviors/squeeze-pillow.png` | Squeeze a pillow | [3264 cushion](https://arasaac.org/pictograms/en/3264) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/okay-behaviors/wait-turn.png` | Wait my turn | [8109 wait](https://arasaac.org/pictograms/en/8109) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/okay-behaviors/sit-down.png` | Sit down | [25082 sit down](https://arasaac.org/pictograms/en/25082) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/okay-behaviors/share.png` | Share | [15361 share](https://arasaac.org/pictograms/en/15361) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/okay-behaviors/feet-on-floor.png` | Feet on the floor | [37227 feet](https://arasaac.org/pictograms/en/37227) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/okay-behaviors/walking-feet.png` | Walking feet | [3251 walk](https://arasaac.org/pictograms/en/3251) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/hitting.png` | Hitting | [24254 fight](https://arasaac.org/pictograms/en/24254) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/kicking.png` | Kicking | [15463 hit / kick](https://arasaac.org/pictograms/en/15463) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/pushing.png` | Pushing | [15375 push](https://arasaac.org/pictograms/en/15375) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/throwing.png` | Throwing things | [6542 throw](https://arasaac.org/pictograms/en/6542) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/yelling.png` | Yelling | [31125 shout](https://arasaac.org/pictograms/en/31125) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/grabbing.png` | Grabbing | [15469 take from / snatch](https://arasaac.org/pictograms/en/15469) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/spitting.png` | Spitting | [15447 spit](https://arasaac.org/pictograms/en/15447) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/running-away.png` | Running away | [31015 flee](https://arasaac.org/pictograms/en/31015) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/not-okay-behaviors/breaking-things.png` | Breaking things | [4735 break](https://arasaac.org/pictograms/en/4735) | CC BY-NC-SA 4.0 (NC) |

**Biting others** has no picture yet. It shows "Photo coming soon": the open pictograms for biting either
look like biting oneself or show a mark on the skin.

## ASL sign clips (full edition only)

Each card in the **ASL** deck, apart from two ([see below](#no-clip-yet-2-signs)), has a silent clip and a poster still taken from it: `assets/cards/asl/<card>.mp4` and
`<card>.jpg`. The open-art edition leaves all of them out (`commercial: false`): most are licensed for
non-commercial use only, and no signer has signed a release for this app. To fill those cards, replace them with
clips of signers who have signed a release (see [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md)).

### ASL Signbank (53 clips, NON-COMMERCIAL)

Source (ASL Signbank, 2026): *Hochgesang, J. A., Crasborn, O., & Lillo-Martin, D. (2017-2026). ASL Signbank.
https://aslsignbank.com. https://doi.org/10.6084/m9.figshare.9741788*

- License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 (CC BY-NC-SA 4.0),
  https://creativecommons.org/licenses/by-nc-sa/4.0/. The [conditions of use](https://aslsignbank.com/about/conditions/)
  (read 2026-12-10) say "You are welcome to re-use and share the images and videos on this website", with this
  citation and a link to each video's entry.
- Signers: the site doesn't name the signer of each clip. It
  [credits its actors](https://aslsignbank.com/about/copyright/) together: Felicia Williams, Nayo Franck, Paige Hawkins,
  Renca Dunn, Mari Klassen, Franklin Jones Jr, April Jackson-Woodard, Conrad Baer, Norma Moran, Yvans Cator Jr,
  Raychelle Harris, Gabriel Arellano, Andrew Morrill, Debbie Colbert, Leticia Arellano, Debbie Peterson,
  Carmelina Kennedy, Jonathan McMillan, Brenda Perrodin, Lourdes Valenzuela, Miranda Medugno, Lettie Nazloo,
  Kurt Gagne, Cody Pederson, Arlene B. Kelly, LeeAnn Tang, Nageena Ahmadzai, Giovanni Maucere, Ashley Clark, Wink,
  Julie A. Hochgesang.
- Changes: trimmed to the sign, cropped to 4:3, re-encoded at 30 frames per second or less, audio and metadata
  removed, and one frame saved as the poster. The changed clips and posters keep the same license (CC BY-NC-SA 4.0).

| File | Card | ASL Signbank entry |
| --- | --- | --- |
| `hungry` | Hungry | [DESIRE](https://aslsignbank.com/dictionary/gloss/488.html) |
| `sleepy` | Sleepy | [SLEEPY](https://aslsignbank.com/dictionary/gloss/3450.html) |
| `shower` | Shower | [SHOWER](https://aslsignbank.com/dictionary/gloss/340.html) |
| `restroom` | Restroom | [BATHROOM](https://aslsignbank.com/dictionary/gloss/32.html) |
| `water` | Water | [WATER](https://aslsignbank.com/dictionary/gloss/1414.html) |
| `hello` | Hello | [HELLO](https://aslsignbank.com/dictionary/gloss/482.html) |
| `goodbye` | Goodbye | [BYE-BYE](https://aslsignbank.com/dictionary/gloss/425.html) |
| `i-love-you` | I love you | [I-LOVE-YOU](https://aslsignbank.com/dictionary/gloss/156.html) |
| `name` | Name | [NAME](https://aslsignbank.com/dictionary/gloss/511.html) |
| `nice` | Nice | [NICE](https://aslsignbank.com/dictionary/gloss/198.html) |
| `sorry` | Sorry | [SORRY](https://aslsignbank.com/dictionary/gloss/566.html) |
| `more` | More | [MORE](https://aslsignbank.com/dictionary/gloss/508.html) |
| `help` | Help | [HELPstr](https://aslsignbank.com/dictionary/gloss/483.html) |
| `stop` | Stop | [STOP](https://aslsignbank.com/dictionary/gloss/544.html) |
| `please` | Please | [PLEASE](https://aslsignbank.com/dictionary/gloss/527.html) |
| `thank-you` | Thank you | [THANK-YOU](https://aslsignbank.com/dictionary/gloss/1198.html) |
| `all-done` | All done | [FINISH](https://aslsignbank.com/dictionary/gloss/456.html) |
| `yes` | Yes | [YES](https://aslsignbank.com/dictionary/gloss/1472.html) |
| `no` | No | [NO](https://aslsignbank.com/dictionary/gloss/512.html) |
| `want` | Want | [WANT](https://aslsignbank.com/dictionary/gloss/1409.html) |
| `eat` | Eat | [EAT](https://aslsignbank.com/dictionary/gloss/399.html) |
| `drink` | Drink | [DRINKc](https://aslsignbank.com/dictionary/gloss/119.html) |
| `milk` | Milk | [MILKasym](https://aslsignbank.com/dictionary/gloss/506.html) |
| `play` | Play | [PLAY](https://aslsignbank.com/dictionary/gloss/526.html) |
| `wait` | Wait | [WAIT](https://aslsignbank.com/dictionary/gloss/1405.html) |
| `go` | Go | [GOix](https://aslsignbank.com/dictionary/gloss/469.html) |
| `sit` | Sit | [SIT](https://aslsignbank.com/dictionary/gloss/541.html) |
| `stand` | Stand | [STAND](https://aslsignbank.com/dictionary/gloss/273.html) |
| `slow` | Slow | [SLOW](https://aslsignbank.com/dictionary/gloss/261.html) |
| `happy` | Happy | [HAPPY](https://aslsignbank.com/dictionary/gloss/476.html) |
| `sad` | Sad | [SAD](https://aslsignbank.com/dictionary/gloss/245.html) |
| `angry` | Angry | [ANGRY](https://aslsignbank.com/dictionary/gloss/15.html) |
| `tired` | Tired | [TIRED](https://aslsignbank.com/dictionary/gloss/297.html) |
| `scared` | Scared | [SCARED5](https://aslsignbank.com/dictionary/gloss/246.html) |
| `good` | Good | [GOOD](https://aslsignbank.com/dictionary/gloss/472.html) |
| `bad` | Bad | [BAD](https://aslsignbank.com/dictionary/gloss/29.html) |
| `like` | Like | [LIKE](https://aslsignbank.com/dictionary/gloss/498.html) |
| `dont-like` | Don't like | [DON'T-LIKE](https://aslsignbank.com/dictionary/gloss/114.html) |
| `me` | Me | [IX_1](https://aslsignbank.com/dictionary/gloss/1711.html) |
| `you` | You | [IX](https://aslsignbank.com/dictionary/gloss/1712.html) |
| `my` | My | [POSS_1](https://aslsignbank.com/dictionary/gloss/2154.html) |
| `mom` | Mom | [MOTHERstr](https://aslsignbank.com/dictionary/gloss/1590.html) |
| `dad` | Dad | [FATHERwig](https://aslsignbank.com/dictionary/gloss/452.html) |
| `friend` | Friend | [FRIEND](https://aslsignbank.com/dictionary/gloss/462.html) |
| `what` | What | [WHAT-PU](https://aslsignbank.com/dictionary/gloss/1423.html) |
| `where` | Where | [WHERE](https://aslsignbank.com/dictionary/gloss/1427.html) |
| `who` | Who | [WHOflex](https://aslsignbank.com/dictionary/gloss/2236.html) |
| `why` | Why | [WHY](https://aslsignbank.com/dictionary/gloss/1431.html) |
| `how` | How | [HOW](https://aslsignbank.com/dictionary/gloss/487.html) |
| `understand` | Understand | [UNDERSTAND](https://aslsignbank.com/dictionary/gloss/311.html) |
| `dont-know` | Don't know | [DON'T-KNOWrot](https://aslsignbank.com/dictionary/gloss/113.html) |
| `red` | Red | [RED](https://aslsignbank.com/dictionary/gloss/531.html) |
| `yellow` | Yellow | [YELLOW](https://aslsignbank.com/dictionary/gloss/1470.html) |

### PopSign ASL v1.0 (1 clip)

- File: `food` (Food). Original: `gtsignstudy4a.8039-food-2023_01_23_11_05_12.080-0.mp4`, in
  `https://signdata.cc.gatech.edu/data/popsign_v1_0/game/test/food.tar`.
- Source: [PopSign ASL v1.0](https://signdata.cc.gatech.edu/view/datasets/popsign_v1_0/index.html), Georgia Institute of
  Technology and the Deaf Professional Arts Network. The signer is published only as participant 8039.
- License: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/. The signers
  consented to publication in presentations and public databases. That is not a release for a commercial app.
- Changes: trimmed, cropped, scaled down, re-encoded, audio and metadata removed, poster saved.

### No clip yet (2 signs)

Both wait for a clip of a signer who has agreed to it. See [docs/HELP-WANTED.md](docs/HELP-WANTED.md).

- **OK** shows two of the ASL alphabet drawings below, in order: Sign language O.svg, Sign language K.svg
  (public domain, in both editions). The sign is usually fingerspelled O-K.
- **Don't understand** shows "Photo coming soon".

The small pictures on the back of ASL cards (💧, 🚿, 😴...) are Twemoji (CC-BY 4.0, see above).

## ASL alphabet drawings: Wikimedia Commons (public domain)

The **ASL ABC** deck's 26 handshape drawings. The **OK** card in the ASL deck also uses O and K. They are cleared for commercial use.

- Source: [WPClipart, American ABCs](http://www.wpclipart.com/sign_language/American_ABCs/index.html), via Wikimedia
  Commons, [Category:ASL letters](https://commons.wikimedia.org/wiki/Category:ASL_letters). Uploaded to Commons by
  Mx. Granger.
- License: **Public domain**, as listed on each Commons file page (checked 2026-12-10). No attribution is required.
- Changes: none, apart from the file names. Each drawing was checked against its letter.

| File (in `assets/cards/asl-alphabet/`) | Letter | Commons file | License |
| --- | --- | --- | --- |
| `a.svg` | A | [Sign language A.svg](https://commons.wikimedia.org/wiki/File:Sign_language_A.svg) | Public domain |
| `b.svg` | B | [Sign language B.svg](https://commons.wikimedia.org/wiki/File:Sign_language_B.svg) | Public domain |
| `c.svg` | C | [Sign language C.svg](https://commons.wikimedia.org/wiki/File:Sign_language_C.svg) | Public domain |
| `d.svg` | D | [Sign language D.svg](https://commons.wikimedia.org/wiki/File:Sign_language_D.svg) | Public domain |
| `e.svg` | E | [Sign language E.svg](https://commons.wikimedia.org/wiki/File:Sign_language_E.svg) | Public domain |
| `f.svg` | F | [Sign language F.svg](https://commons.wikimedia.org/wiki/File:Sign_language_F.svg) | Public domain |
| `g.svg` | G | [Sign language G.svg](https://commons.wikimedia.org/wiki/File:Sign_language_G.svg) | Public domain |
| `h.svg` | H | [Sign language H.svg](https://commons.wikimedia.org/wiki/File:Sign_language_H.svg) | Public domain |
| `i.svg` | I | [Sign language I.svg](https://commons.wikimedia.org/wiki/File:Sign_language_I.svg) | Public domain |
| `j.svg` | J | [Sign language J.svg](https://commons.wikimedia.org/wiki/File:Sign_language_J.svg) | Public domain |
| `k.svg` | K | [Sign language K.svg](https://commons.wikimedia.org/wiki/File:Sign_language_K.svg) | Public domain |
| `l.svg` | L | [Sign language L.svg](https://commons.wikimedia.org/wiki/File:Sign_language_L.svg) | Public domain |
| `m.svg` | M | [Sign language M.svg](https://commons.wikimedia.org/wiki/File:Sign_language_M.svg) | Public domain |
| `n.svg` | N | [Sign language N.svg](https://commons.wikimedia.org/wiki/File:Sign_language_N.svg) | Public domain |
| `o.svg` | O | [Sign language O.svg](https://commons.wikimedia.org/wiki/File:Sign_language_O.svg) | Public domain |
| `p.svg` | P | [Sign language P.svg](https://commons.wikimedia.org/wiki/File:Sign_language_P.svg) | Public domain |
| `q.svg` | Q | [Sign language Q.svg](https://commons.wikimedia.org/wiki/File:Sign_language_Q.svg) | Public domain |
| `r.svg` | R | [Sign language R.svg](https://commons.wikimedia.org/wiki/File:Sign_language_R.svg) | Public domain |
| `s.svg` | S | [Sign language S.svg](https://commons.wikimedia.org/wiki/File:Sign_language_S.svg) | Public domain |
| `t.svg` | T | [Sign language T.svg](https://commons.wikimedia.org/wiki/File:Sign_language_T.svg) | Public domain |
| `u.svg` | U | [Sign language U.svg](https://commons.wikimedia.org/wiki/File:Sign_language_U.svg) | Public domain |
| `v.svg` | V | [Sign language V.svg](https://commons.wikimedia.org/wiki/File:Sign_language_V.svg) | Public domain |
| `w.svg` | W | [Sign language W.svg](https://commons.wikimedia.org/wiki/File:Sign_language_W.svg) | Public domain |
| `x.svg` | X | [Sign language X.svg](https://commons.wikimedia.org/wiki/File:Sign_language_X.svg) | Public domain |
| `y.svg` | Y | [Sign language Y.svg](https://commons.wikimedia.org/wiki/File:Sign_language_Y.svg) | Public domain |
| `z.svg` | Z | [Sign language Z.svg](https://commons.wikimedia.org/wiki/File:Sign_language_Z.svg) | Public domain |

## App template

The project was scaffolded with `create-expo-app` (Expo SDK 58). The app icons in `assets/images/` and
`assets/expo.icon/` are the template's placeholder icons.
