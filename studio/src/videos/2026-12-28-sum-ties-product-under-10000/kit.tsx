import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';

type Words = Record<string, [string, number][]>;
// hyphenated words are split: "twenty-eight" is two tokens, so a cue on "six" can also match "thirty-six"
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame where the spoken phrase starts in line i (throws when it is not there). `nth` = which match, `off` = frames. */
export const W = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (match ${nth}) not in ${s.id} line ${i}`);
};

/** Frames of a run of spoken words in order (other words in between are skipped), searched after `after`. */
export const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) {
        cur = k + t.length;
        break;
      }
    }
    if (!cur) throw new Error(`after "${after}" not in ${s.id} line ${i}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in ${s.id} line ${i}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};

/** Frame just after the last spoken word of line i (answer chimes go here). */
export const endV = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
