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

**Twemoji** graphics are used for the theme cards, the math objects, home screen and button icons, and some picture card and ASL pictures.

- Files: `assets/emoji/*.svg` (only the ones the app uses; regenerate with `scripts/build-emoji.mjs`)
- Copyright Twitter, Inc and other contributors
- License: Creative Commons Attribution 4.0 International (CC-BY 4.0),
  https://creativecommons.org/licenses/by/4.0/
- Source: https://github.com/jdecked/twemoji (v15), via the optimized `@twemoji/svg` npm package (v15.0.0)

Emoji not found in the bundle fall back to the device's own emoji font.

The picture cards also use these Twemoji pictures (CC-BY 4.0, as above). All of them are safe for commercial use:
🛑 Stop, 🧸 Toy, 🙏 Press hands together.

## Picture cards: ARASAAC pictograms (NON-COMMERCIAL)

> **⚠ Non-commercial license.** The pictograms below are licensed **CC BY-NC-SA 4.0**. They may be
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
| `assets/cards/picture-cards/i-want.png` | I want | [36518 want](https://arasaac.org/pictograms/en/36518) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/bathroom.png` | Bathroom | [2430 toilet](https://arasaac.org/pictograms/en/2430) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/help.png` | Help | [7171 I need help](https://arasaac.org/pictograms/en/7171) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/eat.png` | Eat | [6456 eat](https://arasaac.org/pictograms/en/6456) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/drink.png` | Drink | [6061 drink](https://arasaac.org/pictograms/en/6061) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/water.png` | Water | [2248 water](https://arasaac.org/pictograms/en/2248) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/ask-break.png` | Break | [24503 rest](https://arasaac.org/pictograms/en/24503) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/all-done.png` | All done | [28429 finish](https://arasaac.org/pictograms/en/28429) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/more.png` | More | [32753 I want more](https://arasaac.org/pictograms/en/32753) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/squeeze-pillow.png` | Squeeze a pillow | [3264 cushion](https://arasaac.org/pictograms/en/3264) | CC BY-NC-SA 4.0 (NC) |
| `assets/cards/picture-cards/deep-breaths.png` | Take deep breaths | [34377 breathe](https://arasaac.org/pictograms/en/34377) | CC BY-NC-SA 4.0 (NC) |

## ASL sign clips (full edition only)

Each card in the **ASL** deck, apart from two ([see below](#no-clip-yet-2-signs)), has a silent clip and a poster still taken from it: `assets/cards/asl/<card>.mp4` and
`<card>.jpg`. The open-art edition leaves all of them out (`commercial: false`): most are licensed for
non-commercial use only, and no signer has signed a release for this app. To fill those cards, replace them with
clips of signers who have signed a release (see [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md)).

### ASL Signbank (497 clips, NON-COMMERCIAL)

Source (ASL Signbank, 2026): *Hochgesang, J. A., Crasborn, O., & Lillo-Martin, D. (2017-2026). ASL Signbank.
https://aslsignbank.com. https://doi.org/10.6084/m9.figshare.9741788*

- License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 (CC BY-NC-SA 4.0),
  https://creativecommons.org/licenses/by-nc-sa/4.0/. The [conditions of use](https://aslsignbank.com/about/conditions/)
  (read 2026-12-23) say "You are welcome to re-use and share the images and videos on this website", with this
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
| `need` | Need | [NEED](https://aslsignbank.com/dictionary/gloss/194.html) |
| `have` | Have | [HAVE](https://aslsignbank.com/dictionary/gloss/1779.html) |
| `can` | Can | [CAN](https://aslsignbank.com/dictionary/gloss/426.html) |
| `cant` | Can't | [CANNOT](https://aslsignbank.com/dictionary/gloss/427.html) |
| `break-time` | Break time | [BREAKTIMEpro](https://aslsignbank.com/dictionary/gloss/421.html) |
| `take-turns` | Take turns | [TAKE-TURN](https://aslsignbank.com/dictionary/gloss/1172.html) |
| `share` | Share | [SHARE](https://aslsignbank.com/dictionary/gloss/251.html) |
| `with` | With | [WITH](https://aslsignbank.com/dictionary/gloss/323.html) |
| `welcome` | Welcome | [INVITE](https://aslsignbank.com/dictionary/gloss/773.html) |
| `excuse-me` | Excuse me | [EXCUSE](https://aslsignbank.com/dictionary/gloss/833.html) |
| `meet` | Meet | [MEET](https://aslsignbank.com/dictionary/gloss/1620.html) |
| `baby` | Baby | [BABY](https://aslsignbank.com/dictionary/gloss/407.html) |
| `brother` | Brother | [BROTHERth](https://aslsignbank.com/dictionary/gloss/3013.html) |
| `sister` | Sister | [SISTERth](https://aslsignbank.com/dictionary/gloss/260.html) |
| `grandma` | Grandma | [GRANDMOTHER](https://aslsignbank.com/dictionary/gloss/1862.html) |
| `grandpa` | Grandpa | [GRANDFATHER](https://aslsignbank.com/dictionary/gloss/1863.html) |
| `family` | Family | [FAMILYf](https://aslsignbank.com/dictionary/gloss/1379.html) |
| `parents` | Parents | [PARENTS](https://aslsignbank.com/dictionary/gloss/696.html) |
| `aunt` | Aunt | [AUNTtwist](https://aslsignbank.com/dictionary/gloss/24.html) |
| `uncle` | Uncle | [UNCLE](https://aslsignbank.com/dictionary/gloss/559.html) |
| `son` | Son | [SONb](https://aslsignbank.com/dictionary/gloss/1095.html) |
| `daughter` | Daughter | [DAUGHTER](https://aslsignbank.com/dictionary/gloss/1211.html) |
| `boy` | Boy | [BOY](https://aslsignbank.com/dictionary/gloss/377.html) |
| `girl` | Girl | [GIRL](https://aslsignbank.com/dictionary/gloss/465.html) |
| `man` | Man | [MAN5](https://aslsignbank.com/dictionary/gloss/503.html) |
| `woman` | Woman | [WOMAN5](https://aslsignbank.com/dictionary/gloss/1443.html) |
| `child` | Child | [CHILD](https://aslsignbank.com/dictionary/gloss/75.html) |
| `people` | People | [PEOPLEdis](https://aslsignbank.com/dictionary/gloss/570.html) |
| `teacher` | Teacher | [TEACHER](https://aslsignbank.com/dictionary/gloss/792.html) |
| `student` | Student | [STUDENTneut](https://aslsignbank.com/dictionary/gloss/828.html) |
| `doctor` | Doctor | [DOCTORd](https://aslsignbank.com/dictionary/gloss/573.html) |
| `police` | Police | [POLICEc](https://aslsignbank.com/dictionary/gloss/346.html) |
| `firefighter` | Firefighter | [FIREFIGHTERb](https://aslsignbank.com/dictionary/gloss/133.html) |
| `deaf` | Deaf | [DEAFdown](https://aslsignbank.com/dictionary/gloss/103.html) |
| `we` | We | [WEix](https://aslsignbank.com/dictionary/gloss/1416.html) |
| `feel` | Feel | [FEEL](https://aslsignbank.com/dictionary/gloss/624.html) |
| `love` | Love | [LOVEs](https://aslsignbank.com/dictionary/gloss/179.html) |
| `excited` | Excited | [EXCITED](https://aslsignbank.com/dictionary/gloss/1344.html) |
| `proud` | Proud | [PRIDE](https://aslsignbank.com/dictionary/gloss/2172.html) |
| `fine` | Fine | [FINEstr](https://aslsignbank.com/dictionary/gloss/3822.html) |
| `surprise` | Surprise | [SURPRISE](https://aslsignbank.com/dictionary/gloss/611.html) |
| `bored` | Bored | [BORED](https://aslsignbank.com/dictionary/gloss/2124.html) |
| `worried` | Worried | [WORRYb](https://aslsignbank.com/dictionary/gloss/850.html) |
| `confused` | Confused | [CONFUSEDix](https://aslsignbank.com/dictionary/gloss/2320.html) |
| `frustrated` | Frustrated | [FRUSTRATED](https://aslsignbank.com/dictionary/gloss/1506.html) |
| `silly` | Silly | [SILLY](https://aslsignbank.com/dictionary/gloss/259.html) |
| `quiet` | Quiet | [QUIET](https://aslsignbank.com/dictionary/gloss/233.html) |
| `cry` | Cry | [CRY](https://aslsignbank.com/dictionary/gloss/437.html) |
| `laugh` | Laugh | [LAUGH](https://aslsignbank.com/dictionary/gloss/380.html) |
| `hug` | Hug | [HUG](https://aslsignbank.com/dictionary/gloss/154.html) |
| `apple` | Apple | [APPLEx](https://aslsignbank.com/dictionary/gloss/406.html) |
| `banana` | Banana | [BANANAix](https://aslsignbank.com/dictionary/gloss/2089.html) |
| `fruit` | Fruit | [FRUITflex](https://aslsignbank.com/dictionary/gloss/1505.html) |
| `egg` | Egg | [EGG](https://aslsignbank.com/dictionary/gloss/447.html) |
| `cheese` | Cheese | [CHEESE](https://aslsignbank.com/dictionary/gloss/430.html) |
| `soup` | Soup | [SOUPcir](https://aslsignbank.com/dictionary/gloss/386.html) |
| `sandwich` | Sandwich | [SANDWICHb](https://aslsignbank.com/dictionary/gloss/993.html) |
| `hamburger` | Hamburger | [HAMBURGER](https://aslsignbank.com/dictionary/gloss/1844.html) |
| `hot-dog` | Hot dog | [HOTDOGs](https://aslsignbank.com/dictionary/gloss/372.html) |
| `pizza` | Pizza | [PIZZA](https://aslsignbank.com/dictionary/gloss/904.html) |
| `candy` | Candy | [CANDYtwist](https://aslsignbank.com/dictionary/gloss/67.html) |
| `chocolate` | Chocolate | [CHOCOLATE](https://aslsignbank.com/dictionary/gloss/77.html) |
| `cookie` | Cookie | [COOKIE](https://aslsignbank.com/dictionary/gloss/435.html) |
| `breakfast` | Breakfast | [BREAKFAST](https://aslsignbank.com/dictionary/gloss/50.html) |
| `lunch` | Lunch | [LUNCH](https://aslsignbank.com/dictionary/gloss/181.html) |
| `dinner` | Dinner | [DINNER](https://aslsignbank.com/dictionary/gloss/108.html) |
| `cup` | Cup | [CUP](https://aslsignbank.com/dictionary/gloss/388.html) |
| `fork` | Fork | [FORKpa](https://aslsignbank.com/dictionary/gloss/136.html) |
| `spoon` | Spoon | [SPOON](https://aslsignbank.com/dictionary/gloss/3132.html) |
| `thirsty` | Thirsty | [THIRSTY](https://aslsignbank.com/dictionary/gloss/293.html) |
| `full` | Full | [FULL](https://aslsignbank.com/dictionary/gloss/139.html) |
| `meat` | Meat | [MEAT](https://aslsignbank.com/dictionary/gloss/1622.html) |
| `home` | Home | [HOME](https://aslsignbank.com/dictionary/gloss/152.html) |
| `house` | House | [HOUSE](https://aslsignbank.com/dictionary/gloss/486.html) |
| `kitchen` | Kitchen | [KITCHEN](https://aslsignbank.com/dictionary/gloss/557.html) |
| `door` | Door | [DOORb](https://aslsignbank.com/dictionary/gloss/116.html) |
| `window` | Window | [WINDOW](https://aslsignbank.com/dictionary/gloss/322.html) |
| `light` | Light | [LIGHT](https://aslsignbank.com/dictionary/gloss/497.html) |
| `table` | Table | [TABLE](https://aslsignbank.com/dictionary/gloss/661.html) |
| `chair` | Chair | [CHAIR](https://aslsignbank.com/dictionary/gloss/378.html) |
| `bed` | Bed | [BEDpa](https://aslsignbank.com/dictionary/gloss/384.html) |
| `clean` | Clean | [CLEAN](https://aslsignbank.com/dictionary/gloss/431.html) |
| `dirty` | Dirty | [DIRTY](https://aslsignbank.com/dictionary/gloss/109.html) |
| `trash` | Trash | [TRASH](https://aslsignbank.com/dictionary/gloss/2107.html) |
| `phone` | Phone | [TELEPHONE](https://aslsignbank.com/dictionary/gloss/546.html) |
| `tv` | TV | [TVrep](https://aslsignbank.com/dictionary/gloss/4414.html) |
| `computer` | Computer | [COMPUTER-ARMhand](https://aslsignbank.com/dictionary/gloss/791.html) |
| `toy` | Toy | [TOY](https://aslsignbank.com/dictionary/gloss/307.html) |
| `game` | Game | [GAME](https://aslsignbank.com/dictionary/gloss/463.html) |
| `school` | School | [SCHOOL](https://aslsignbank.com/dictionary/gloss/247.html) |
| `learn` | Learn | [LEARN](https://aslsignbank.com/dictionary/gloss/170.html) |
| `book` | Book | [BOOK](https://aslsignbank.com/dictionary/gloss/418.html) |
| `read` | Read | [READ](https://aslsignbank.com/dictionary/gloss/341.html) |
| `write` | Write | [WRITEbo](https://aslsignbank.com/dictionary/gloss/1467.html) |
| `draw` | Draw | [DRAW](https://aslsignbank.com/dictionary/gloss/444.html) |
| `paper` | Paper | [PAPER](https://aslsignbank.com/dictionary/gloss/588.html) |
| `picture` | Picture | [PICTURE](https://aslsignbank.com/dictionary/gloss/215.html) |
| `color` | Color | [COLOR](https://aslsignbank.com/dictionary/gloss/433.html) |
| `math` | Math | [MATH](https://aslsignbank.com/dictionary/gloss/2163.html) |
| `homework` | Homework | [HOMEWORK](https://aslsignbank.com/dictionary/gloss/2937.html) |
| `backpack` | Backpack | [BACKPACKa](https://aslsignbank.com/dictionary/gloss/408.html) |
| `sign` | Sign | [SIGN](https://aslsignbank.com/dictionary/gloss/256.html) |
| `ask` | Ask | [ASKix](https://aslsignbank.com/dictionary/gloss/22.html) |
| `question` | Question | [QUESTION](https://aslsignbank.com/dictionary/gloss/3775.html) |
| `eyes` | Eyes | [EYES](https://aslsignbank.com/dictionary/gloss/1374.html) |
| `teeth` | Teeth | [TEETH](https://aslsignbank.com/dictionary/gloss/1187.html) |
| `stomach` | Stomach | [STOMACH](https://aslsignbank.com/dictionary/gloss/1128.html) |
| `sick` | Sick | [SICKstr](https://aslsignbank.com/dictionary/gloss/255.html) |
| `hurt` | Hurt | [PAIN](https://aslsignbank.com/dictionary/gloss/489.html) |
| `headache` | Headache | [HEADACHE](https://aslsignbank.com/dictionary/gloss/1997.html) |
| `cough` | Cough | [COUGH](https://aslsignbank.com/dictionary/gloss/1169.html) |
| `fever` | Fever | [FEVERpro](https://aslsignbank.com/dictionary/gloss/2390.html) |
| `throw-up` | Throw up | [VOMIT](https://aslsignbank.com/dictionary/gloss/3152.html) |
| `medicine` | Medicine | [MEDICINE](https://aslsignbank.com/dictionary/gloss/1621.html) |
| `hospital` | Hospital | [HOSPITAL](https://aslsignbank.com/dictionary/gloss/1759.html) |
| `sleep` | Sleep | [SLEEPo](https://aslsignbank.com/dictionary/gloss/709.html) |
| `wash-hands` | Wash hands | [WASH-HANDS](https://aslsignbank.com/dictionary/gloss/2553.html) |
| `brush-teeth` | Brush teeth | [TOOTHBRUSH](https://aslsignbank.com/dictionary/gloss/303.html) |
| `glasses` | Glasses | [GLASSES](https://aslsignbank.com/dictionary/gloss/467.html) |
| `hearing-aid` | Hearing aid | [HEARING-AIDx](https://aslsignbank.com/dictionary/gloss/1772.html) |
| `safe` | Safe | [SAFE](https://aslsignbank.com/dictionary/gloss/562.html) |
| `danger` | Danger | [DANGEROUSsym](https://aslsignbank.com/dictionary/gloss/591.html) |
| `emergency` | Emergency | [EMERGENCY](https://aslsignbank.com/dictionary/gloss/3525.html) |
| `careful` | Careful | [CAREFUL](https://aslsignbank.com/dictionary/gloss/68.html) |
| `lost` | Lost | [LOST5](https://aslsignbank.com/dictionary/gloss/178.html) |
| `come` | Come | [COMEstr](https://aslsignbank.com/dictionary/gloss/434.html) |
| `walk` | Walk | [WALKb](https://aslsignbank.com/dictionary/gloss/314.html) |
| `run` | Run | [RUNasym](https://aslsignbank.com/dictionary/gloss/243.html) |
| `open` | Open | [OPEN](https://aslsignbank.com/dictionary/gloss/520.html) |
| `close` | Close | [CLOSE](https://aslsignbank.com/dictionary/gloss/87.html) |
| `give` | Give | [GIVEo](https://aslsignbank.com/dictionary/gloss/466.html) |
| `find` | Find | [FIND](https://aslsignbank.com/dictionary/gloss/2916.html) |
| `look` | Look | [LOOK](https://aslsignbank.com/dictionary/gloss/500.html) |
| `see` | See | [SEE](https://aslsignbank.com/dictionary/gloss/538.html) |
| `listen` | Listen | [LISTENthree](https://aslsignbank.com/dictionary/gloss/478.html) |
| `talk` | Talk | [TALK](https://aslsignbank.com/dictionary/gloss/289.html) |
| `make` | Make | [MAKEstr](https://aslsignbank.com/dictionary/gloss/2954.html) |
| `cook` | Cook | [COOK](https://aslsignbank.com/dictionary/gloss/2584.html) |
| `work` | Work | [WORK](https://aslsignbank.com/dictionary/gloss/1450.html) |
| `wash` | Wash | [WASH](https://aslsignbank.com/dictionary/gloss/316.html) |
| `change` | Change | [CHANGEx](https://aslsignbank.com/dictionary/gloss/1053.html) |
| `drive` | Drive | [DRIVEpro](https://aslsignbank.com/dictionary/gloss/445.html) |
| `fall-down` | Fall down | [FALLb](https://aslsignbank.com/dictionary/gloss/450.html) |
| `wake-up` | Wake up | [AWAKE](https://aslsignbank.com/dictionary/gloss/2354.html) |
| `store` | Store | [SHOP](https://aslsignbank.com/dictionary/gloss/1039.html) |
| `restaurant` | Restaurant | [RESTAURANT](https://aslsignbank.com/dictionary/gloss/969.html) |
| `library` | Library | [LIBRARY](https://aslsignbank.com/dictionary/gloss/567.html) |
| `movie` | Movie | [MOVIE](https://aslsignbank.com/dictionary/gloss/590.html) |
| `outside` | Outside | [OUTSIDE](https://aslsignbank.com/dictionary/gloss/209.html) |
| `inside` | Inside | [INSIDE](https://aslsignbank.com/dictionary/gloss/490.html) |
| `here` | Here | [HERE](https://aslsignbank.com/dictionary/gloss/484.html) |
| `car` | Car | [CAR](https://aslsignbank.com/dictionary/gloss/428.html) |
| `bicycle` | Bicycle | [BICYCLE](https://aslsignbank.com/dictionary/gloss/379.html) |
| `airplane` | Airplane | [AIRPLANE](https://aslsignbank.com/dictionary/gloss/401.html) |
| `now` | Now | [NOW](https://aslsignbank.com/dictionary/gloss/517.html) |
| `later` | Later | [LATERb](https://aslsignbank.com/dictionary/gloss/1688.html) |
| `soon` | Soon | [SOONch](https://aslsignbank.com/dictionary/gloss/266.html) |
| `today` | Today | [TODAY](https://aslsignbank.com/dictionary/gloss/299.html) |
| `tomorrow` | Tomorrow | [TOMORROW](https://aslsignbank.com/dictionary/gloss/301.html) |
| `yesterday` | Yesterday | [YESTERDAYy](https://aslsignbank.com/dictionary/gloss/328.html) |
| `morning` | Morning | [MORNING](https://aslsignbank.com/dictionary/gloss/190.html) |
| `afternoon` | Afternoon | [AFTERNOON](https://aslsignbank.com/dictionary/gloss/6.html) |
| `day` | Day | [DAYdown](https://aslsignbank.com/dictionary/gloss/102.html) |
| `week` | Week | [WEEK](https://aslsignbank.com/dictionary/gloss/1418.html) |
| `monday` | Monday | [MONDAY](https://aslsignbank.com/dictionary/gloss/1597.html) |
| `tuesday` | Tuesday | [TUESDAY](https://aslsignbank.com/dictionary/gloss/665.html) |
| `wednesday` | Wednesday | [WEDNESDAY](https://aslsignbank.com/dictionary/gloss/1417.html) |
| `thursday` | Thursday | [THURSDAYh](https://aslsignbank.com/dictionary/gloss/1228.html) |
| `friday` | Friday | [FRIDAY](https://aslsignbank.com/dictionary/gloss/558.html) |
| `saturday` | Saturday | [SATURDAY](https://aslsignbank.com/dictionary/gloss/997.html) |
| `sunday` | Sunday | [SUNDAY8](https://aslsignbank.com/dictionary/gloss/676.html) |
| `weekend` | Weekend | [WEEKENDw](https://aslsignbank.com/dictionary/gloss/1419.html) |
| `before` | Before | [BEFORE](https://aslsignbank.com/dictionary/gloss/37.html) |
| `again` | Again | [AGAIN](https://aslsignbank.com/dictionary/gloss/400.html) |
| `always` | Always | [ALWAYS](https://aslsignbank.com/dictionary/gloss/265.html) |
| `never` | Never | [NEVER](https://aslsignbank.com/dictionary/gloss/1575.html) |
| `sometimes` | Sometimes | [SOMETIME](https://aslsignbank.com/dictionary/gloss/1094.html) |
| `not-yet` | Not yet | [NOT-YET](https://aslsignbank.com/dictionary/gloss/200.html) |
| `every-day` | Every day | [DAILY](https://aslsignbank.com/dictionary/gloss/1203.html) |
| `birthday` | Birthday | [BIRTHDAY](https://aslsignbank.com/dictionary/gloss/412.html) |
| `hot` | Hot | [HOT](https://aslsignbank.com/dictionary/gloss/485.html) |
| `cold` | Cold | [COLD](https://aslsignbank.com/dictionary/gloss/432.html) |
| `warm` | Warm | [WARM](https://aslsignbank.com/dictionary/gloss/1410.html) |
| `sun` | Sun | [SUNo5](https://aslsignbank.com/dictionary/gloss/678.html) |
| `rain` | Rain | [RAIN](https://aslsignbank.com/dictionary/gloss/1011.html) |
| `snow` | Snow | [SNOWstr](https://aslsignbank.com/dictionary/gloss/686.html) |
| `spring` | Spring | [SPRING](https://aslsignbank.com/dictionary/gloss/1105.html) |
| `summer` | Summer | [SUMMER](https://aslsignbank.com/dictionary/gloss/668.html) |
| `autumn` | Autumn | [AUTUMN](https://aslsignbank.com/dictionary/gloss/451.html) |
| `tree` | Tree | [TREE](https://aslsignbank.com/dictionary/gloss/342.html) |
| `flower` | Flower | [FLOWER](https://aslsignbank.com/dictionary/gloss/381.html) |
| `animal` | Animal | [ANIMAL](https://aslsignbank.com/dictionary/gloss/16.html) |
| `dog` | Dog | [DOGsnap](https://aslsignbank.com/dictionary/gloss/376.html) |
| `cat` | Cat | [CATf](https://aslsignbank.com/dictionary/gloss/1037.html) |
| `bird` | Bird | [BIRD](https://aslsignbank.com/dictionary/gloss/361.html) |
| `fish` | Fish | [FISH](https://aslsignbank.com/dictionary/gloss/387.html) |
| `horse` | Horse | [HORSE](https://aslsignbank.com/dictionary/gloss/391.html) |
| `cow` | Cow | [COW](https://aslsignbank.com/dictionary/gloss/436.html) |
| `pig` | Pig | [PIG](https://aslsignbank.com/dictionary/gloss/525.html) |
| `sheep` | Sheep | [SHEEP](https://aslsignbank.com/dictionary/gloss/390.html) |
| `bug` | Bug | [BUG](https://aslsignbank.com/dictionary/gloss/422.html) |
| `clothes` | Clothes | [CLOTHES](https://aslsignbank.com/dictionary/gloss/91.html) |
| `shirt` | Shirt | [SHIRT](https://aslsignbank.com/dictionary/gloss/92.html) |
| `pants` | Pants | [PANTSb](https://aslsignbank.com/dictionary/gloss/871.html) |
| `shoes` | Shoes | [SHOES](https://aslsignbank.com/dictionary/gloss/393.html) |
| `socks` | Socks | [SOCKS](https://aslsignbank.com/dictionary/gloss/1093.html) |
| `coat` | Coat | [JACKETy](https://aslsignbank.com/dictionary/gloss/95.html) |
| `underwear` | Underwear | [UNDERWEAR](https://aslsignbank.com/dictionary/gloss/1358.html) |
| `hat` | Hat | [HAT](https://aslsignbank.com/dictionary/gloss/477.html) |
| `blue` | Blue | [BLUE](https://aslsignbank.com/dictionary/gloss/417.html) |
| `green` | Green | [GREEN](https://aslsignbank.com/dictionary/gloss/475.html) |
| `orange` | Orange | [ORANGE](https://aslsignbank.com/dictionary/gloss/521.html) |
| `purple` | Purple | [PURPLE](https://aslsignbank.com/dictionary/gloss/989.html) |
| `pink` | Pink | [PINKp](https://aslsignbank.com/dictionary/gloss/903.html) |
| `black` | Black | [BLACK](https://aslsignbank.com/dictionary/gloss/415.html) |
| `white` | White | [WHITE](https://aslsignbank.com/dictionary/gloss/568.html) |
| `brown` | Brown | [BROWN](https://aslsignbank.com/dictionary/gloss/53.html) |
| `gray` | Gray | [GRAY](https://aslsignbank.com/dictionary/gloss/1857.html) |
| `one` | One | [ONE](https://aslsignbank.com/dictionary/gloss/519.html) |
| `two` | Two | [TWO](https://aslsignbank.com/dictionary/gloss/1336.html) |
| `three` | Three | [THREE](https://aslsignbank.com/dictionary/gloss/1216.html) |
| `four` | Four | [FOUR](https://aslsignbank.com/dictionary/gloss/461.html) |
| `five` | Five | [FIVE](https://aslsignbank.com/dictionary/gloss/459.html) |
| `six` | Six | [SIX](https://aslsignbank.com/dictionary/gloss/603.html) |
| `seven` | Seven | [SEVEN](https://aslsignbank.com/dictionary/gloss/641.html) |
| `eight` | Eight | [EIGHT](https://aslsignbank.com/dictionary/gloss/635.html) |
| `nine` | Nine | [NINE](https://aslsignbank.com/dictionary/gloss/1570.html) |
| `ten` | Ten | [TEN](https://aslsignbank.com/dictionary/gloss/612.html) |
| `many` | Many | [MANY](https://aslsignbank.com/dictionary/gloss/504.html) |
| `all` | All | [ALL](https://aslsignbank.com/dictionary/gloss/11.html) |
| `some` | Some | [SOME](https://aslsignbank.com/dictionary/gloss/264.html) |
| `big` | Big | [BIGix](https://aslsignbank.com/dictionary/gloss/772.html) |
| `small` | Small | [SMALL](https://aslsignbank.com/dictionary/gloss/174.html) |
| `new` | New | [NEW](https://aslsignbank.com/dictionary/gloss/195.html) |
| `old` | Old | [OLD](https://aslsignbank.com/dictionary/gloss/202.html) |
| `easy` | Easy | [EASY](https://aslsignbank.com/dictionary/gloss/684.html) |
| `hard` | Hard | [HARD](https://aslsignbank.com/dictionary/gloss/146.html) |
| `same` | Same | [SAME](https://aslsignbank.com/dictionary/gloss/534.html) |
| `different` | Different | [DIFFERENTstr](https://aslsignbank.com/dictionary/gloss/106.html) |
| `wrong` | Wrong | [WRONG](https://aslsignbank.com/dictionary/gloss/326.html) |
| `correct` | Correct | [RIGHT](https://aslsignbank.com/dictionary/gloss/533.html) |
| `favorite` | Favorite | [FAVORITE](https://aslsignbank.com/dictionary/gloss/225.html) |
| `ready` | Ready | [READY](https://aslsignbank.com/dictionary/gloss/33.html) |
| `fast` | Fast | [FASTflick](https://aslsignbank.com/dictionary/gloss/1388.html) |
| `funny` | Funny | [FUNNYu](https://aslsignbank.com/dictionary/gloss/142.html) |
| `fun` | Fun | [FUN](https://aslsignbank.com/dictionary/gloss/141.html) |
| `when` | When | [WHEN](https://aslsignbank.com/dictionary/gloss/1426.html) |
| `which` | Which | [WHICH](https://aslsignbank.com/dictionary/gloss/1428.html) |
| `how-many` | How many | [HOW-MANY](https://aslsignbank.com/dictionary/gloss/2542.html) |
| `know` | Know | [KNOWb](https://aslsignbank.com/dictionary/gloss/3168.html) |
| `think` | Think | [THINK](https://aslsignbank.com/dictionary/gloss/398.html) |
| `remember` | Remember | [REMEMBERsym](https://aslsignbank.com/dictionary/gloss/532.html) |
| `forget` | Forget | [FORGET](https://aslsignbank.com/dictionary/gloss/565.html) |
| `maybe` | Maybe | [MAYBE](https://aslsignbank.com/dictionary/gloss/505.html) |
| `not` | Not | [NOT](https://aslsignbank.com/dictionary/gloss/515.html) |
| `dont-want` | Don't want | [DON'T-WANT](https://aslsignbank.com/dictionary/gloss/442.html) |
| `enough` | Enough | [ENOUGH](https://aslsignbank.com/dictionary/gloss/1314.html) |
| `other` | Other | [OTHER](https://aslsignbank.com/dictionary/gloss/522.html) |
| `borrow` | Borrow | [BORROW](https://aslsignbank.com/dictionary/gloss/2126.html) |
| `use` | Use | [USEb](https://aslsignbank.com/dictionary/gloss/313.html) |
| `dont-need` | Don't need | [DON'T-NEED](https://aslsignbank.com/dictionary/gloss/1272.html) |
| `congratulations` | Congratulations | [CONGRATULATIONS](https://aslsignbank.com/dictionary/gloss/2545.html) |
| `yay` | Yay | [YAY](https://aslsignbank.com/dictionary/gloss/1468.html) |
| `promise` | Promise | [PROMISE](https://aslsignbank.com/dictionary/gloss/674.html) |
| `husband` | Husband | [HUSBANDb](https://aslsignbank.com/dictionary/gloss/1753.html) |
| `wife` | Wife | [WIFEb](https://aslsignbank.com/dictionary/gloss/2237.html) |
| `children` | Children | [CHILDREN](https://aslsignbank.com/dictionary/gloss/76.html) |
| `cousin` | Cousin | [COUSIN](https://aslsignbank.com/dictionary/gloss/1171.html) |
| `grandparents` | Grandparents | [GRANDPARENTS](https://aslsignbank.com/dictionary/gloss/1995.html) |
| `your` | Your | [POSS](https://aslsignbank.com/dictionary/gloss/919.html) |
| `our` | Our | [OUR](https://aslsignbank.com/dictionary/gloss/206.html) |
| `person` | Person | [PERSONp](https://aslsignbank.com/dictionary/gloss/888.html) |
| `hearing` | Hearing | [HEARING](https://aslsignbank.com/dictionary/gloss/1773.html) |
| `hard-of-hearing` | Hard of hearing | [HARD-OF-HEARING](https://aslsignbank.com/dictionary/gloss/1839.html) |
| `interpreter` | Interpreter | [INTERPRETER](https://aslsignbank.com/dictionary/gloss/1722.html) |
| `nurse` | Nurse | [NURSE](https://aslsignbank.com/dictionary/gloss/343.html) |
| `hope` | Hope | [HOPEnoix](https://aslsignbank.com/dictionary/gloss/1760.html) |
| `lonely` | Lonely | [LONELY](https://aslsignbank.com/dictionary/gloss/2058.html) |
| `shy` | Shy | [SHY](https://aslsignbank.com/dictionary/gloss/1046.html) |
| `embarrassed` | Embarrassed | [EMBARRASS](https://aslsignbank.com/dictionary/gloss/2756.html) |
| `nervous` | Nervous | [NERVOUS](https://aslsignbank.com/dictionary/gloss/3618.html) |
| `enjoy` | Enjoy | [ENJOY](https://aslsignbank.com/dictionary/gloss/574.html) |
| `comfortable` | Comfortable | [COMFORTABLE](https://aslsignbank.com/dictionary/gloss/2039.html) |
| `overwhelmed` | Overwhelmed | [OVERWHELM](https://aslsignbank.com/dictionary/gloss/1524.html) |
| `smile` | Smile | [SMILEb](https://aslsignbank.com/dictionary/gloss/1077.html) |
| `coffee` | Coffee | [COFFEE](https://aslsignbank.com/dictionary/gloss/2035.html) |
| `butter` | Butter | [BUTTER](https://aslsignbank.com/dictionary/gloss/2144.html) |
| `peanut-butter` | Peanut butter | [PEANUT-BUTTER](https://aslsignbank.com/dictionary/gloss/880.html) |
| `cake` | Cake | [CAKEup](https://aslsignbank.com/dictionary/gloss/62.html) |
| `ice-cream` | Ice cream | [ICECREAM](https://aslsignbank.com/dictionary/gloss/371.html) |
| `french-fries` | French fries | [FRENCH-FRIES](https://aslsignbank.com/dictionary/gloss/2357.html) |
| `potato` | Potato | [POTATO](https://aslsignbank.com/dictionary/gloss/922.html) |
| `vegetable` | Vegetable | [VEGETABLE](https://aslsignbank.com/dictionary/gloss/793.html) |
| `carrot` | Carrot | [CARROTstr](https://aslsignbank.com/dictionary/gloss/1025.html) |
| `corn` | Corn | [CORNix](https://aslsignbank.com/dictionary/gloss/2167.html) |
| `tomato` | Tomato | [TOMATOo](https://aslsignbank.com/dictionary/gloss/3145.html) |
| `strawberry` | Strawberry | [STRAWBERRYstr](https://aslsignbank.com/dictionary/gloss/2020.html) |
| `popcorn` | Popcorn | [POPCORN](https://aslsignbank.com/dictionary/gloss/363.html) |
| `delicious` | Delicious | [DELICIOUS](https://aslsignbank.com/dictionary/gloss/105.html) |
| `knife` | Knife | [KNIFEix](https://aslsignbank.com/dictionary/gloss/2880.html) |
| `plate` | Plate | [PLATE](https://aslsignbank.com/dictionary/gloss/906.html) |
| `bowl` | Bowl | [BOWL](https://aslsignbank.com/dictionary/gloss/48.html) |
| `napkin` | Napkin | [NAPKINrub](https://aslsignbank.com/dictionary/gloss/3010.html) |
| `smell` | Smell | [SMELL](https://aslsignbank.com/dictionary/gloss/1076.html) |
| `room` | Room | [ROOMb](https://aslsignbank.com/dictionary/gloss/242.html) |
| `bedroom` | Bedroom | [BEDROOM](https://aslsignbank.com/dictionary/gloss/2403.html) |
| `bath` | Bath | [BATH](https://aslsignbank.com/dictionary/gloss/31.html) |
| `soap` | Soap | [SOAP](https://aslsignbank.com/dictionary/gloss/1086.html) |
| `refrigerator` | Refrigerator | [REFRIGERATOR](https://aslsignbank.com/dictionary/gloss/952.html) |
| `key` | Key | [KEY](https://aslsignbank.com/dictionary/gloss/491.html) |
| `money` | Money | [MONEYb](https://aslsignbank.com/dictionary/gloss/670.html) |
| `calendar` | Calendar | [CALENDAR](https://aslsignbank.com/dictionary/gloss/747.html) |
| `ball` | Ball | [BALL](https://aslsignbank.com/dictionary/gloss/382.html) |
| `party` | Party | [PARTYp](https://aslsignbank.com/dictionary/gloss/874.html) |
| `gift` | Gift | [PRESENT](https://aslsignbank.com/dictionary/gloss/226.html) |
| `text` | Text | [TEXT](https://aslsignbank.com/dictionary/gloss/1196.html) |
| `class` | Class | [CLASS](https://aslsignbank.com/dictionary/gloss/585.html) |
| `study` | Study | [STUDYwig](https://aslsignbank.com/dictionary/gloss/1139.html) |
| `test` | Test | [TEST](https://aslsignbank.com/dictionary/gloss/553.html) |
| `practice` | Practice | [PRACTICE](https://aslsignbank.com/dictionary/gloss/839.html) |
| `teach` | Teach | [TEACHneut](https://aslsignbank.com/dictionary/gloss/291.html) |
| `answer` | Answer | [ANSWER](https://aslsignbank.com/dictionary/gloss/2228.html) |
| `attention` | Pay attention | [ATTENTION](https://aslsignbank.com/dictionary/gloss/756.html) |
| `story` | Story | [STORYb](https://aslsignbank.com/dictionary/gloss/277.html) |
| `fingerspell` | Fingerspell | [FINGERSPELL](https://aslsignbank.com/dictionary/gloss/621.html) |
| `number` | Number | [NUMBER](https://aslsignbank.com/dictionary/gloss/782.html) |
| `count` | Count | [COUNT](https://aslsignbank.com/dictionary/gloss/609.html) |
| `music` | Music | [MUSIC](https://aslsignbank.com/dictionary/gloss/1584.html) |
| `pencil` | Pencil | [PENCIL](https://aslsignbank.com/dictionary/gloss/2388.html) |
| `scissors` | Scissors | [SCISSORS](https://aslsignbank.com/dictionary/gloss/248.html) |
| `paint` | Paint | [PAINTb](https://aslsignbank.com/dictionary/gloss/675.html) |
| `head` | Head | [HEAD](https://aslsignbank.com/dictionary/gloss/1777.html) |
| `face` | Face | [FACEix](https://aslsignbank.com/dictionary/gloss/1375.html) |
| `hair` | Hair | [HAIR](https://aslsignbank.com/dictionary/gloss/1848.html) |
| `nose` | Nose | [NOSE](https://aslsignbank.com/dictionary/gloss/514.html) |
| `hands` | Hands | [HANDS](https://aslsignbank.com/dictionary/gloss/389.html) |
| `body` | Body | [BODY](https://aslsignbank.com/dictionary/gloss/788.html) |
| `tissue` | Tissue | [TISSUE](https://aslsignbank.com/dictionary/gloss/1242.html) |
| `sneeze` | Sneeze | [SNEEZEix](https://aslsignbank.com/dictionary/gloss/2193.html) |
| `breathe` | Breathe | [BREATHE](https://aslsignbank.com/dictionary/gloss/2135.html) |
| `rest` | Rest | [REST](https://aslsignbank.com/dictionary/gloss/352.html) |
| `healthy` | Healthy | [HEALTH](https://aslsignbank.com/dictionary/gloss/765.html) |
| `strong` | Strong | [STRONG](https://aslsignbank.com/dictionary/gloss/1132.html) |
| `brush-hair` | Brush hair | [BRUSH-HAIRx](https://aslsignbank.com/dictionary/gloss/54.html) |
| `poop` | Poop | [POOP](https://aslsignbank.com/dictionary/gloss/916.html) |
| `diaper` | Diaper | [DIAPER](https://aslsignbank.com/dictionary/gloss/794.html) |
| `bring` | Bring | [BRING](https://aslsignbank.com/dictionary/gloss/51.html) |
| `take` | Take | [TAKE](https://aslsignbank.com/dictionary/gloss/1159.html) |
| `buy` | Buy | [BUYb](https://aslsignbank.com/dictionary/gloss/424.html) |
| `pay` | Pay | [PAYix](https://aslsignbank.com/dictionary/gloss/878.html) |
| `move` | Move | [MOVE](https://aslsignbank.com/dictionary/gloss/528.html) |
| `stay` | Stay | [STAY](https://aslsignbank.com/dictionary/gloss/543.html) |
| `visit` | Visit | [VISITalt](https://aslsignbank.com/dictionary/gloss/836.html) |
| `watch` | Watch | [WATCH](https://aslsignbank.com/dictionary/gloss/317.html) |
| `touch` | Touch | [TOUCH](https://aslsignbank.com/dictionary/gloss/305.html) |
| `tell` | Tell | [TELL](https://aslsignbank.com/dictionary/gloss/1189.html) |
| `show` | Show | [SHOW](https://aslsignbank.com/dictionary/gloss/254.html) |
| `fix` | Fix | [REPAIR](https://aslsignbank.com/dictionary/gloss/239.html) |
| `break` | Break | [BREAK](https://aslsignbank.com/dictionary/gloss/420.html) |
| `cut` | Cut | [SCISSORS-CUT](https://aslsignbank.com/dictionary/gloss/99.html) |
| `look-for` | Look for | [SEARCH](https://aslsignbank.com/dictionary/gloss/537.html) |
| `hide` | Hide | [HIDEmo](https://aslsignbank.com/dictionary/gloss/147.html) |
| `kiss` | Kiss | [KISSck](https://aslsignbank.com/dictionary/gloss/2986.html) |
| `dance` | Dance | [DANCE](https://aslsignbank.com/dictionary/gloss/1207.html) |
| `swim` | Swim | [SWIM](https://aslsignbank.com/dictionary/gloss/1153.html) |
| `start` | Start | [START](https://aslsignbank.com/dictionary/gloss/619.html) |
| `hurry` | Hurry | [HURRY](https://aslsignbank.com/dictionary/gloss/155.html) |
| `train` | Train | [TRAIN](https://aslsignbank.com/dictionary/gloss/368.html) |
| `boat` | Boat | [BOAT](https://aslsignbank.com/dictionary/gloss/44.html) |
| `vacation` | Vacation | [VACATION5](https://aslsignbank.com/dictionary/gloss/2983.html) |
| `up` | Up | [UP](https://aslsignbank.com/dictionary/gloss/1362.html) |
| `down` | Down | [DOWN](https://aslsignbank.com/dictionary/gloss/443.html) |
| `left` | Left | [LEFT-HAND](https://aslsignbank.com/dictionary/gloss/1683.html) |
| `right` | Right | [RIGHT-HAND](https://aslsignbank.com/dictionary/gloss/977.html) |
| `near` | Near | [NEAR](https://aslsignbank.com/dictionary/gloss/193.html) |
| `far` | Far | [FAR](https://aslsignbank.com/dictionary/gloss/699.html) |
| `on` | On | [ON](https://aslsignbank.com/dictionary/gloss/203.html) |
| `under` | Under | [UNDER](https://aslsignbank.com/dictionary/gloss/310.html) |
| `front` | Front | [FRONT](https://aslsignbank.com/dictionary/gloss/138.html) |
| `behind` | Behind | [BEHIND](https://aslsignbank.com/dictionary/gloss/38.html) |
| `out` | Out | [OUT](https://aslsignbank.com/dictionary/gloss/208.html) |
| `time` | Time | [TIME](https://aslsignbank.com/dictionary/gloss/1233.html) |
| `minute` | Minute | [MINUTEb](https://aslsignbank.com/dictionary/gloss/1606.html) |
| `hour` | Hour | [HOURneut](https://aslsignbank.com/dictionary/gloss/1757.html) |
| `month` | Month | [MONTH](https://aslsignbank.com/dictionary/gloss/1595.html) |
| `year` | Year | [YEARs](https://aslsignbank.com/dictionary/gloss/656.html) |
| `all-day` | All day | [ALL-DAY](https://aslsignbank.com/dictionary/gloss/7.html) |
| `early` | Early | [EARLY-TIME](https://aslsignbank.com/dictionary/gloss/592.html) |
| `late` | Late | [LATE](https://aslsignbank.com/dictionary/gloss/1689.html) |
| `first` | First | [FIRSTtwist](https://aslsignbank.com/dictionary/gloss/458.html) |
| `next` | Next | [NEXT](https://aslsignbank.com/dictionary/gloss/197.html) |
| `last` | Last | [LAST](https://aslsignbank.com/dictionary/gloss/168.html) |
| `still` | Still | [STILL](https://aslsignbank.com/dictionary/gloss/1118.html) |
| `christmas` | Christmas | [CHRISTMAS](https://aslsignbank.com/dictionary/gloss/1064.html) |
| `weather` | Weather | [WEATHER](https://aslsignbank.com/dictionary/gloss/2268.html) |
| `wind` | Wind | [WIND](https://aslsignbank.com/dictionary/gloss/321.html) |
| `cloud` | Cloud | [CLOUDneut](https://aslsignbank.com/dictionary/gloss/93.html) |
| `moon` | Moon | [MOON](https://aslsignbank.com/dictionary/gloss/1594.html) |
| `star` | Star | [STAR](https://aslsignbank.com/dictionary/gloss/274.html) |
| `rainbow` | Rainbow | [RAINBOW](https://aslsignbank.com/dictionary/gloss/745.html) |
| `ocean` | Ocean | [OCEAN](https://aslsignbank.com/dictionary/gloss/555.html) |
| `grass` | Grass | [GRASSc](https://aslsignbank.com/dictionary/gloss/474.html) |
| `plant` | Plant | [PLANT](https://aslsignbank.com/dictionary/gloss/220.html) |
| `pet` | Pet | [PET](https://aslsignbank.com/dictionary/gloss/891.html) |
| `rabbit` | Rabbit | [RABBIT](https://aslsignbank.com/dictionary/gloss/59.html) |
| `wear` | Wear | [WEAR5](https://aslsignbank.com/dictionary/gloss/1246.html) |
| `dress` | Dress | [DRESS](https://aslsignbank.com/dictionary/gloss/118.html) |
| `sweater` | Sweater | [SWEATER](https://aslsignbank.com/dictionary/gloss/336.html) |
| `gloves` | Gloves | [GLOVE](https://aslsignbank.com/dictionary/gloss/2926.html) |
| `bag` | Bag | [BAG](https://aslsignbank.com/dictionary/gloss/2086.html) |
| `zero` | Zero | [ZERO](https://aslsignbank.com/dictionary/gloss/1478.html) |
| `better` | Better | [BETTER](https://aslsignbank.com/dictionary/gloss/409.html) |
| `important` | Important | [IMPORTANTarc](https://aslsignbank.com/dictionary/gloss/1746.html) |
| `true` | True | [REAL](https://aslsignbank.com/dictionary/gloss/530.html) |
| `tall` | Tall | [TALL](https://aslsignbank.com/dictionary/gloss/1174.html) |
| `short` | Short | [SHORT](https://aslsignbank.com/dictionary/gloss/252.html) |
| `long` | Long | [LONG](https://aslsignbank.com/dictionary/gloss/177.html) |
| `heavy` | Heavy | [HEAVY](https://aslsignbank.com/dictionary/gloss/480.html) |
| `soft` | Soft | [SOFT](https://aslsignbank.com/dictionary/gloss/542.html) |
| `wet` | Wet | [WETch](https://aslsignbank.com/dictionary/gloss/2234.html) |
| `dry` | Dry | [DRY](https://aslsignbank.com/dictionary/gloss/122.html) |
| `dark` | Dark | [DARKb](https://aslsignbank.com/dictionary/gloss/100.html) |
| `pretty` | Pretty | [PRETTY](https://aslsignbank.com/dictionary/gloss/227.html) |
| `cute` | Cute | [CUTEnoth](https://aslsignbank.com/dictionary/gloss/438.html) |
| `smart` | Smart | [SMART](https://aslsignbank.com/dictionary/gloss/710.html) |
| `free` | Free | [FREEf](https://aslsignbank.com/dictionary/gloss/681.html) |
| `busy` | Busy | [BUSY](https://aslsignbank.com/dictionary/gloss/1981.html) |
| `stuck` | Stuck | [STUCK](https://aslsignbank.com/dictionary/gloss/545.html) |
| `nothing` | Nothing | [NOTHING](https://aslsignbank.com/dictionary/gloss/1556.html) |
| `something` | Something | [SOMETHING](https://aslsignbank.com/dictionary/gloss/2488.html) |
| `everything` | Everything | [EVERYTHING](https://aslsignbank.com/dictionary/gloss/1334.html) |
| `both` | Both | [BOTH](https://aslsignbank.com/dictionary/gloss/2128.html) |
| `together` | Together | [TOGETHER](https://aslsignbank.com/dictionary/gloss/300.html) |
| `alone` | Alone | [ALONE](https://aslsignbank.com/dictionary/gloss/2065.html) |
| `and` | And | [ANDasym](https://aslsignbank.com/dictionary/gloss/14.html) |
| `but` | But | [BUT](https://aslsignbank.com/dictionary/gloss/61.html) |
| `or` | Or | [ORix](https://aslsignbank.com/dictionary/gloss/1532.html) |
| `if` | If | [SUPPOSE](https://aslsignbank.com/dictionary/gloss/279.html) |
| `because` | Because | [BECAUSEb](https://aslsignbank.com/dictionary/gloss/34.html) |
| `about` | About | [ABOUTix](https://aslsignbank.com/dictionary/gloss/2043.html) |
| `for` | For | [FOR](https://aslsignbank.com/dictionary/gloss/135.html) |
| `from` | From | [FROM](https://aslsignbank.com/dictionary/gloss/1502.html) |
| `believe` | Believe | [BELIEVEnoix](https://aslsignbank.com/dictionary/gloss/576.html) |
| `misunderstand` | Misunderstand | [MISUNDERSTAND](https://aslsignbank.com/dictionary/gloss/2374.html) |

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
