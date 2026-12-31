# Help wanted: things only people can do

heyBuddy! works today, but some of it can't be finished with code. This is the to-do list. Pick anything, then open an
issue to say you're working on it. Please read [CONTRIBUTING.md](../CONTRIBUTING.md) first, and **never include learner
information**.

## 1. Signs that need a clip

Each of these needs a short clip of a fluent signer who has signed a consent form. Until then, **OK** shows the alphabet
drawings of O and K, and **Don't understand** shows **Photo coming soon**.

In December 2026 we looked for clips we may share and could add none. ASL Signbank has a NOT-UNDERSTAND entry without a
public video, and no fingerspelled O-K. The [Sem-Lex Benchmark](https://github.com/leekezar/SemLex) (CC BY-NC-SA 4.0) may
have both, but the person who downloads it must first agree to its terms.

| Done | Word on the card | Intended sign | Notes | File names |
| --- | --- | --- | --- | --- |
| ☐ | **OK** | "OK" as in *all right* or *I'm fine with that*: fingerspelled O, then K | Show both letters clearly at a calm speed. Not the thumb-and-finger "OK" gesture. | `ok.mp4`, `ok.jpg` |
| ☐ | **Don't understand** | "I don't understand": UNDERSTAND at the forehead, with a headshake | The headshake and facial expression carry the "don't", so keep the whole face in view. It must look clearly different from the **Understand** card. | `dont-understand.mp4`, `dont-understand.jpg` |

The intended signs are starting points written by the project, not by a Deaf reviewer. If you would sign it differently,
please say so: your judgment matters more than this table.

### How to record one

- Landscape **4:3**, 1 to 3 seconds, hands at rest at the start and end.
- Plain background, even light, plain clothes. Whole face and both hands in view, from about the waist up.
- No sound, captions, logos or flashing. Nobody else in the shot, and nothing that shows where you are.
- File formats, sizes and the conversion command are in [REPLACING-IMAGES.md](REPLACING-IMAGES.md#clips).

### When a clip is ready

1. Add the clip and its still to `assets/cards/asl/`, and edit that folder's `manifest.ts`, with its
   [credit](REPLACING-IMAGES.md#steps).
2. Remove the sign from `SIGNS_WITHOUT_CLIP` (or, for OK, `SIGNS_AS_DRAWINGS`) in `tests/picture-decks.test.ts`, and run
   `npm test`.
3. Add the clip to [CREDITS.md](../CREDITS.md), and tick or remove its row here.

## 2. Open versions of the other 498 signs

The other signs have clips, but we have no signed release for this app from those signers, and 497 of the clips are for
non-commercial use only. The open-art edition leaves them all out. New clips of consenting signers, shared under an open
license such as CC BY 4.0, would let everyone use them. A matching set by one or two signers would be ideal.

- [ ] **Asking:** restroom, more, help, stop, please, all done, yes, no, want, play, wait, go, like, don't like, need,
  have, can, can't, break time, take turns, share, with, don't want, enough, other, borrow, use, don't need
- [ ] **Greetings:** hello, goodbye, I love you, name, nice, sorry, thank you, welcome, excuse me, meet,
  congratulations, yay, promise
- [ ] **People:** me, you, my, mom, dad, friend, baby, brother, sister, grandma, grandpa, family, parents, aunt,
  uncle, son, daughter, boy, girl, man, woman, child, people, teacher, student, doctor, police, firefighter, deaf, we,
  husband, wife, children, cousin, grandparents, your, our, person, hearing, hard of hearing, interpreter, nurse
- [ ] **Feelings:** sleepy, happy, sad, angry, tired, scared, feel, love, excited, proud, fine, surprise, bored,
  worried, confused, frustrated, silly, quiet, cry, laugh, hug, hope, lonely, shy, embarrassed, nervous, enjoy,
  comfortable, overwhelmed, smile
- [ ] **Food:** hungry, water, eat, drink, food, milk, apple, banana, fruit, egg, cheese, soup, sandwich, hamburger,
  hot dog, pizza, candy, chocolate, cookie, breakfast, lunch, dinner, cup, fork, spoon, thirsty, full, meat, coffee,
  butter, peanut butter, cake, ice cream, french fries, potato, vegetable, carrot, corn, tomato, strawberry, popcorn,
  delicious, knife, plate, bowl, napkin, smell
- [ ] **Home:** shower, home, house, kitchen, door, window, light, table, chair, bed, clean, dirty, trash, phone, TV,
  computer, toy, game, room, bedroom, bath, soap, refrigerator, key, money, calendar, ball, party, gift, text
- [ ] **School:** school, learn, book, read, write, draw, paper, picture, color, math, homework, backpack, sign, ask,
  question, class, study, test, practice, teach, answer, pay attention, story, fingerspell, number, count, music,
  pencil, scissors, paint
- [ ] **Health and safety:** eyes, teeth, stomach, sick, hurt, headache, cough, fever, throw up, medicine, hospital,
  sleep, wash hands, brush teeth, glasses, hearing aid, safe, danger, emergency, careful, lost, head, face, hair,
  nose, hands, body, tissue, sneeze, breathe, rest, healthy, strong, brush hair, poop, diaper
- [ ] **Doing:** sit, stand, come, walk, run, open, close, give, find, look, see, listen, talk, make, cook, work,
  wash, change, drive, fall down, wake up, bring, take, buy, pay, move, stay, visit, watch, touch, tell, show, fix,
  break, cut, look for, hide, kiss, dance, swim, start, hurry
- [ ] **Places:** store, restaurant, library, movie, outside, inside, here, car, bicycle, airplane, train, boat,
  vacation, up, down, left, right, near, far, on, under, front, behind, out
- [ ] **Time:** now, later, soon, today, tomorrow, yesterday, morning, afternoon, day, week, Monday, Tuesday,
  Wednesday, Thursday, Friday, Saturday, Sunday, weekend, before, again, always, never, sometimes, not yet, every day,
  birthday, time, minute, hour, month, year, all day, early, late, first, next, last, still, Christmas
- [ ] **Animals and nature:** hot, cold, warm, sun, rain, snow, spring, summer, autumn, tree, flower, animal, dog,
  cat, bird, fish, horse, cow, pig, sheep, bug, weather, wind, cloud, moon, star, rainbow, ocean, grass, plant, pet,
  rabbit
- [ ] **Clothes:** clothes, shirt, pants, shoes, socks, coat, underwear, hat, wear, dress, sweater, gloves, bag
- [ ] **Colors and numbers:** red, yellow, blue, green, orange, purple, pink, black, white, brown, gray, one, two,
  three, four, five, six, seven, eight, nine, ten, zero
- [ ] **Describing:** slow, good, bad, many, all, some, big, small, new, old, easy, hard, same, different, wrong,
  correct, favorite, ready, fast, funny, fun, better, important, true, tall, short, long, heavy, soft, wet, dry, dark,
  pretty, cute, smart, free, busy, stuck, nothing, something, everything, both, together, alone
- [ ] **Questions:** what, where, who, why, how, understand, don't know, when, which, how many, know, think, remember,
  forget, maybe, not, and, but, or, if, because, about, for, from, believe, misunderstand

[CREDITS.md](../CREDITS.md) links the dictionary entry for the sign each Signbank clip shows.

## Consent for recordings of people

Every person who can be recognized in a new photo or video must sign a consent form (a "model release") **before** it is
submitted. A Creative Commons license is not enough: it covers copyright, not the person. The form should say, in plain
language, that the signer:

- is an adult. If not, a parent or guardian signs, and the young person agrees too
- agrees to their face and signing being published in heyBuddy!, a free, public, open-source app
- understands that anyone can copy, change and reuse the clip under the license named on the form, **including in paid
  products** if that license allows it
- understands that public files are copied and may be used to train AI, so a clip can be removed from the project later,
  but not from every copy
- has chosen how to be credited: by name, by another name or not at all

It should also name the clips, and have a date and signature. If the signer was paid, or owns no rights in the recording,
the person who filmed it must agree to the license too.

**Keep the signed form yourself, somewhere safe. Never upload it here.** In the pull request, write that you have it. Learners
should never be recorded for the built-in decks. This is a practical checklist, not legal advice.

## 3. Reviews by people who know

- [ ] **A Deaf or fluent ASL signer** to check all 498 clips against their English words, the two intended signs above and the
      26 alphabet drawings. Is the sign right, clear and common? Which regional signs should we mention?
- [ ] **A Deaf or fluent ASL signer** to check the talk board's sentences and replies in `src/data/sentences.ts`. The project
      wrote them from beginner ASL guides, and nobody fluent has checked them. Is each order of signs natural? Is each reply
      one that people would give? The clips can't show facial expression, so yes/no questions end in *You* (*Want play you*)
      or start with *Can me* (*Can me play*, *Cookie can me have*), and *How* comes last (*Me can help you how*): is that
      clear enough, or should some sentences go?
- [ ] **Autistic people** to review the whole app: wording, pictures, motion and colors.
- [ ] **Nonspeaking people, including AAC users,** to say what is useful, what is missing and what feels childish or wrong.
      The *Picture cards* deck and the *Ask* screen need this most: are the cards, their order, their sentences and
      the three steps right?
      Reviewers can answer in any way that works for them, with support if they want it.
- [ ] **People who use screen readers, switches or other access tools** to try the app on real devices.

Please pay reviewers when you can. Reviews can be shared as an issue, without any learner information.

## 4. Open pictures

- [ ] Openly licensed drawings to replace the 11 non-commercial ARASAAC pictograms, listed in [CREDITS.md](../CREDITS.md).

## 5. Jobs for the maintainer

- [ ] **Hear back from ASL Signbank.** The license allows sharing the clips, but the people in them deserve to be asked. An
      email about the first 53 clips went out on 2026-12-18, with no reply yet. The app now uses 497, so write again through
      [their site](https://aslsignbank.com). A draft:

  > Hello. We wrote on 18 December about heyBuddy!, a free, open-source flashcard app for nonspeaking, autistic and
  > neurodivergent learners. It now uses 497 short clips from ASL Signbank, up from 53, under CC BY-NC-SA 4.0, with your
  > citation and a link to each entry. We trimmed and cropped them, removed the sound and made a still from each one. The
  > stills don't carry your logo.
  >
  > Are you and the signers comfortable with this use? The files are in a public GitHub repository, where anyone can copy
  > them and where they may be used to train AI. Your site says it is not a teaching resource: are you comfortable with the
  > clips being used to teach words? Is our credit right, and would you like the logo on the stills? We will remove any clip
  > you or a signer would rather not have included.

- [ ] **Replace the app icon and splash screen** in `assets/images/` and `assets/expo.icon/`. They are Expo template
      placeholders that show Expo's logo. This needs an original, calm design with a license we can record.
- [ ] **Set up a project email**, then replace the `[PROJECT EMAIL: placeholder...]` text in
      [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md) and [SECURITY.md](../SECURITY.md).
