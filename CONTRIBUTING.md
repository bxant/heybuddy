# Contributing to heyBuddy!

Thank you for helping. You don't need to write code: signers, artists, reviewers, families and therapists are all needed.
[docs/HELP-WANTED.md](docs/HELP-WANTED.md) lists the work that needs people. Autistic, nonspeaking, Deaf and disabled
contributors are especially welcome, and so is hearing that something here is wrong or uncomfortable.

## Never include learner information

This applies to issues, pull requests, commits, test data and screenshots. **Never** include:

- a learner's name, initials, age, school, location, diagnosis, goals or progress
- photos, videos or voice recordings of a learner
- screenshots of personal sets (your own word sets, with their words and photos)
- files made with **Save progress**

Describe the problem in general terms, and take screenshots using only the built-in cards. If you post something private
by mistake, follow [SECURITY.md](SECURITY.md).

## Changing the code

1. Install **Node.js 24**, then run `npm ci`.
2. Start the app with `npm run web`.
3. Make your change. Keep the app calm: no sound, timers, scores, flashing or red X's.
4. Run **`npm test`** (type check and logic tests). It must pass.
5. Open a pull request that says what changed and why.

heyBuddy! works without accounts, network calls or analytics. Please keep it that way.

## Adding or replacing a picture, clip or font

**Every asset needs a source and a license.** In the same pull request:

- Add a row to [CREDITS.md](CREDITS.md): who made it, where it came from, its license and what you changed. If you made
  it yourself, say so and choose a license (CC BY 4.0 is a good default).
- Update [ASSETS-LICENSE.md](ASSETS-LICENSE.md) if the folder's license summary changes.
- Follow [docs/REPLACING-IMAGES.md](docs/REPLACING-IMAGES.md) for file names, sizes and the manifest.

"Found on the internet" is not a license. Please don't submit files if you can't name their source.

## Photos and videos of people

Every person who can be recognized in a **new** photo, video or recording must give **signed consent before it is
submitted**. [docs/HELP-WANTED.md](docs/HELP-WANTED.md#consent-for-recordings-of-people) says what the consent must cover.

- Say in the pull request that you have the signed consent. **Don't upload the form**: it contains personal details.
- A Creative Commons license on a photo is not consent from the person in it.
- Learners' photos never go in the built-in decks, even with consent.

## Licensing your contribution

By contributing code or documentation, you agree to share it under the [MIT license](LICENSE). Art keeps the license you
record in CREDITS.md.

Everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).
