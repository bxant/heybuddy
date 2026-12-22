// Media manifest for the "ASL" deck: one entry per card id (see src/data/asl.ts).
// Each sign is a short silent clip plus a poster still. Until there is a clip of a signer who agreed to it, a sign is
// drawings in order or a placeholder ("Photo coming soon"). Sources and licenses: CREDITS.md.
// To swap a sign: drop the clip and its poster in this folder, point the entry at them, set `credit` and `commercial`,
// and update CREDITS.md. See docs/REPLACING-IMAGES.md.
// commercial: false = left out of the open-art edition: most clips are licensed for non-commercial use only,
// and no signer's release for this app is on file.
import { commonsLetters, popsign, signbank } from '@/data/credit-sources';
import type { MediaManifest } from '@/lib/card-media';

const manifest: MediaManifest = {
  // The first five signs.
  hungry: { type: 'video', src: require('./hungry.mp4'), poster: require('./hungry.jpg'), credit: signbank(488, 'DESIRE'), commercial: false },
  sleepy: { type: 'video', src: require('./sleepy.mp4'), poster: require('./sleepy.jpg'), credit: signbank(3450, 'SLEEPY'), commercial: false },
  shower: { type: 'video', src: require('./shower.mp4'), poster: require('./shower.jpg'), credit: signbank(340, 'SHOWER'), commercial: false },
  restroom: { type: 'video', src: require('./restroom.mp4'), poster: require('./restroom.jpg'), credit: signbank(32, 'BATHROOM'), commercial: false },
  water: { type: 'video', src: require('./water.mp4'), poster: require('./water.jpg'), credit: signbank(1414, 'WATER'), commercial: false },
  // Everyday signs.
  hello: { type: 'video', src: require('./hello.mp4'), poster: require('./hello.jpg'), credit: signbank(482, 'HELLO'), commercial: false },
  goodbye: { type: 'video', src: require('./goodbye.mp4'), poster: require('./goodbye.jpg'), credit: signbank(425, 'BYE-BYE'), commercial: false },
  'i-love-you': { type: 'video', src: require('./i-love-you.mp4'), poster: require('./i-love-you.jpg'), credit: signbank(156, 'I-LOVE-YOU'), commercial: false },
  name: { type: 'video', src: require('./name.mp4'), poster: require('./name.jpg'), credit: signbank(511, 'NAME'), commercial: false },
  nice: { type: 'video', src: require('./nice.mp4'), poster: require('./nice.jpg'), credit: signbank(198, 'NICE'), commercial: false },
  sorry: { type: 'video', src: require('./sorry.mp4'), poster: require('./sorry.jpg'), credit: signbank(566, 'SORRY'), commercial: false },
  more: { type: 'video', src: require('./more.mp4'), poster: require('./more.jpg'), credit: signbank(508, 'MORE'), commercial: false },
  help: { type: 'video', src: require('./help.mp4'), poster: require('./help.jpg'), credit: signbank(483, 'HELPstr'), commercial: false },
  stop: { type: 'video', src: require('./stop.mp4'), poster: require('./stop.jpg'), credit: signbank(544, 'STOP'), commercial: false },
  please: { type: 'video', src: require('./please.mp4'), poster: require('./please.jpg'), credit: signbank(527, 'PLEASE'), commercial: false },
  'thank-you': { type: 'video', src: require('./thank-you.mp4'), poster: require('./thank-you.jpg'), credit: signbank(1198, 'THANK-YOU'), commercial: false },
  'all-done': { type: 'video', src: require('./all-done.mp4'), poster: require('./all-done.jpg'), credit: signbank(456, 'FINISH'), commercial: false },
  yes: { type: 'video', src: require('./yes.mp4'), poster: require('./yes.jpg'), credit: signbank(1472, 'YES'), commercial: false },
  no: { type: 'video', src: require('./no.mp4'), poster: require('./no.jpg'), credit: signbank(512, 'NO'), commercial: false },
  want: { type: 'video', src: require('./want.mp4'), poster: require('./want.jpg'), credit: signbank(1409, 'WANT'), commercial: false },
  eat: { type: 'video', src: require('./eat.mp4'), poster: require('./eat.jpg'), credit: signbank(399, 'EAT'), commercial: false },
  drink: { type: 'video', src: require('./drink.mp4'), poster: require('./drink.jpg'), credit: signbank(119, 'DRINKc'), commercial: false },
  food: { type: 'video', src: require('./food.mp4'), poster: require('./food.jpg'), credit: popsign('8039'), commercial: false },
  milk: { type: 'video', src: require('./milk.mp4'), poster: require('./milk.jpg'), credit: signbank(506, 'MILKasym'), commercial: false },
  play: { type: 'video', src: require('./play.mp4'), poster: require('./play.jpg'), credit: signbank(526, 'PLAY'), commercial: false },
  wait: { type: 'video', src: require('./wait.mp4'), poster: require('./wait.jpg'), credit: signbank(1405, 'WAIT'), commercial: false },
  go: { type: 'video', src: require('./go.mp4'), poster: require('./go.jpg'), credit: signbank(469, 'GOix'), commercial: false },
  sit: { type: 'video', src: require('./sit.mp4'), poster: require('./sit.jpg'), credit: signbank(541, 'SIT'), commercial: false },
  stand: { type: 'video', src: require('./stand.mp4'), poster: require('./stand.jpg'), credit: signbank(273, 'STAND'), commercial: false },
  slow: { type: 'video', src: require('./slow.mp4'), poster: require('./slow.jpg'), credit: signbank(261, 'SLOW'), commercial: false },
  happy: { type: 'video', src: require('./happy.mp4'), poster: require('./happy.jpg'), credit: signbank(476, 'HAPPY'), commercial: false },
  sad: { type: 'video', src: require('./sad.mp4'), poster: require('./sad.jpg'), credit: signbank(245, 'SAD'), commercial: false },
  angry: { type: 'video', src: require('./angry.mp4'), poster: require('./angry.jpg'), credit: signbank(15, 'ANGRY'), commercial: false },
  tired: { type: 'video', src: require('./tired.mp4'), poster: require('./tired.jpg'), credit: signbank(297, 'TIRED'), commercial: false },
  scared: { type: 'video', src: require('./scared.mp4'), poster: require('./scared.jpg'), credit: signbank(246, 'SCARED5'), commercial: false },
  good: { type: 'video', src: require('./good.mp4'), poster: require('./good.jpg'), credit: signbank(472, 'GOOD'), commercial: false },
  bad: { type: 'video', src: require('./bad.mp4'), poster: require('./bad.jpg'), credit: signbank(29, 'BAD'), commercial: false },
  like: { type: 'video', src: require('./like.mp4'), poster: require('./like.jpg'), credit: signbank(498, 'LIKE'), commercial: false },
  'dont-like': { type: 'video', src: require('./dont-like.mp4'), poster: require('./dont-like.jpg'), credit: signbank(114, "DON'T-LIKE"), commercial: false },
  // Fingerspelled O, K with the ASL ABC deck's drawings, until there is a clip: docs/HELP-WANTED.md
  ok: { type: 'sequence', frames: [require('../asl-alphabet/o.svg'), require('../asl-alphabet/k.svg')], credit: commonsLetters('OK'), commercial: true },
  me: { type: 'video', src: require('./me.mp4'), poster: require('./me.jpg'), credit: signbank(1711, 'IX_1'), commercial: false },
  you: { type: 'video', src: require('./you.mp4'), poster: require('./you.jpg'), credit: signbank(1712, 'IX'), commercial: false },
  my: { type: 'video', src: require('./my.mp4'), poster: require('./my.jpg'), credit: signbank(2154, 'POSS_1'), commercial: false },
  mom: { type: 'video', src: require('./mom.mp4'), poster: require('./mom.jpg'), credit: signbank(1590, 'MOTHERstr'), commercial: false },
  dad: { type: 'video', src: require('./dad.mp4'), poster: require('./dad.jpg'), credit: signbank(452, 'FATHERwig'), commercial: false },
  friend: { type: 'video', src: require('./friend.mp4'), poster: require('./friend.jpg'), credit: signbank(462, 'FRIEND'), commercial: false },
  what: { type: 'video', src: require('./what.mp4'), poster: require('./what.jpg'), credit: signbank(1423, 'WHAT-PU'), commercial: false },
  where: { type: 'video', src: require('./where.mp4'), poster: require('./where.jpg'), credit: signbank(1427, 'WHERE'), commercial: false },
  who: { type: 'video', src: require('./who.mp4'), poster: require('./who.jpg'), credit: signbank(2236, 'WHOflex'), commercial: false },
  why: { type: 'video', src: require('./why.mp4'), poster: require('./why.jpg'), credit: signbank(1431, 'WHY'), commercial: false },
  how: { type: 'video', src: require('./how.mp4'), poster: require('./how.jpg'), credit: signbank(487, 'HOW'), commercial: false },
  understand: { type: 'video', src: require('./understand.mp4'), poster: require('./understand.jpg'), credit: signbank(311, 'UNDERSTAND'), commercial: false },
  'dont-understand': { type: 'placeholder' }, // needs a clip of a consenting signer: docs/HELP-WANTED.md
  'dont-know': { type: 'video', src: require('./dont-know.mp4'), poster: require('./dont-know.jpg'), credit: signbank(113, "DON'T-KNOWrot"), commercial: false },
  red: { type: 'video', src: require('./red.mp4'), poster: require('./red.jpg'), credit: signbank(531, 'RED'), commercial: false },
  yellow: { type: 'video', src: require('./yellow.mp4'), poster: require('./yellow.jpg'), credit: signbank(1470, 'YELLOW'), commercial: false },
};

export default manifest;
