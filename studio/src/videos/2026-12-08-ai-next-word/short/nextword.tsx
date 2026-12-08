// "The Math Inside AI" ep 7 short, "What does the tiny guesser write?" (1080x1920), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-08-ai-next-word-zh/short/Short.tsx). Text and data in T, every in-scene timing from at().
// Data (verify.py): EN story = 3 sentences; after "the": cat 3, dog 2, bird 1 (cat = 3/6 = 50 %); after cat: saw (2 of 2); after saw: always the (3 of 3);
// greedy from "the" -> "the cat saw the cat saw the cat...". zh: 6 sentences, after 看见: 小猫 3, 小狗 2, 小鸟 1; after 小猫 always 看见; greedy from 小猫 -> 小猫看见小猫看见...
import React from 'react';
import { Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-08-ai-next-word', zh: '2026-12-08-ai-next-word-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const ERR = '#ef4343';
const BLUE = '#6aa2ff';
const LILAC = '#c9a7ff';
const SOFT = '#c9d2ff';

const T = {
  en: {
    badge: 'Math Inside AI', head: 'Its whole library:', prompt: 'Tell me a story about a cat', next: 'Next word?',
    story: [['The', 'cat', 'saw', 'the', 'dog'], ['The', 'dog', 'saw', 'the', 'cat'], ['The', 'cat', 'saw', 'the', 'bird']],
    reply: ['The', 'cat', 'saw', 'the', 'cat'], join: ' ', cat: 'cat', dog: 'dog', bird: 'bird', saw: 'saw', key: 'the',
    chips: ['The cat saw the dog.', 'The dog saw the bird.', 'The cat saw the cat saw the cat…'], rule: 'always the tallest bar', guess: 'Comment your guess!',
    loop: ['cat', 'saw', 'the', 'cat', 'saw', 'the'], forever: 'forever!', mem1: 'one word back', memN: 'much further back',
    cta: 'Practice more at vantee.ai', cover: ['It’s ', 'GUESSING', '?'], coverChat: ['The', 'cat', 'saw', 'the'], fs: 44, bw: 100,
  },
  zh: {
    badge: 'AI里的数学', head: '它读过的全部内容：', prompt: '给我讲个小猫的故事', next: '下一个词？',
    story: [['小猫', '看见', '小狗'], ['小狗', '看见', '小猫'], ['小猫', '看见', '小鸟'], ['小鸟', '看见', '小猫'], ['小狗', '看见', '小猫'], ['小猫', '看见', '小狗']],
    reply: ['小猫', '看见', '小猫', '看见', '小猫'], join: '', cat: '小猫', dog: '小狗', bird: '小鸟', saw: '看见', key: '看见',
    chips: ['小猫看见小狗。', '小狗看见小鸟。', '小猫看见小猫看见小猫……'], rule: '每次选最高的柱子', guess: '评论区写下你的猜测！',
    loop: ['小猫', '看见', '小猫', '看见', '小猫', '看见'], forever: '绕个没完！', mem1: '只记前一个词', memN: '能往回看得远得多',
    cta: '练习更多题，就在 vantee.ai', cover: ['它在', '猜', '？'], coverChat: ['小猫', '看见'], fs: 42, bw: 92,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- the story strip ----------
type Pos = { x: number; y: number; w: number; h: number };
const BH = 68, PITCH = 125, SY = 480;
const posOf = (lang: Lang, s: number, i: number): Pos => {
  const t = T[lang];
  if (lang === 'en') {
    const row = t.story[s];
    const wOf = (w: string) => (w.length > 3 ? 126 : 100);
    let x = 470;
    for (let k = 0; k < i; k++) x += wOf(row[k]) + 10;
    return { x, y: SY + s * PITCH, w: wOf(row[i]), h: BH };
  }
  const col = s % 2, r = Math.floor(s / 2);
  return { x: 440 + col * 308 + i * 98, y: SY + r * PITCH, w: 92, h: BH };
};
const kind = (lang: Lang, w: string): 'cat' | 'dog' | 'bird' | 'saw' | 'other' => {
  const t = T[lang]; const l = w.toLowerCase();
  return l === t.cat ? 'cat' : l === t.dog ? 'dog' : l === t.bird ? 'bird' : l === t.saw ? 'saw' : 'other';
};
const COL = { cat: AI.glow, dog: BLUE, bird: AI.amber, saw: LILAC, other: SOFT };
type Pair = [number, number]; // [sentence, index] of the first word; the second is index + 1
const pairsWhere = (lang: Lang, pred: (a: string, b: string) => boolean): Pair[] => {
  const out: Pair[] = [];
  T[lang].story.forEach((row, s) => row.forEach((w, i) => { if (i + 1 < row.length && pred(w.toLowerCase(), row[i + 1].toLowerCase())) out.push([s, i]); }));
  return out;
};

type Fill = { at: number; color: string };
const Block: React.FC<{ s: number; i: number; o?: number; fill?: Fill; slide?: number }> = ({ s, i, o = 1, fill, slide = 0 }) => {
  const f = useCurrentFrame();
  const lang = useLang();
  const p = posOf(lang, s, i);
  const w = T[lang].story[s][i];
  const on = fill && f >= fill.at;
  return (
    <div style={{ position: 'absolute', left: p.x + slide, top: p.y, width: p.w, height: p.h, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', fontSize: T[lang].fs, fontWeight: 800, opacity: o,
      background: on ? fill!.color : 'rgba(255,255,255,0.1)', color: on ? '#06102b' : '#e8ecff', border: `3px solid ${on ? fill!.color : 'rgba(170,180,255,0.4)'}`, boxShadow: on ? `0 0 ${24 * ease(f, fill!.at, 10)}px ${fill!.color}` : undefined }}>{w}</div>
  );
};
const Strip: React.FC<{ o?: number; fills?: Map<string, Fill>; stagger?: boolean }> = ({ o = 1, fills, stagger }) => {
  const f = useCurrentFrame();
  const lang = useLang();
  const t = T[lang];
  return (
    <>
      {t.story.map((row, s) => {
        const k = stagger ? ease(f, s * 4, 10) : 1;
        return row.map((_, i) => <Block key={`${s}-${i}`} s={s} i={i} o={o * (0.75 + 0.25 * k)} slide={(1 - k) * 24} fill={fills?.get(`${s}-${i}`)} />);
      })}
    </>
  );
};
const Ring: React.FC<{ s: number; i: number; start: number; end: number; color?: string }> = ({ s, i, start, end, color = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = posOf(useLang(), s, i);
  const k = pop(f, start);
  return <div style={{ position: 'absolute', left: p.x - 6, top: p.y - 6, width: p.w + 12, height: p.h + 12, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), transform: `scale(${1 + (1 - k) * 0.25})`, boxShadow: `0 0 20px ${color}` }} />;
};
const Hop: React.FC<{ s: number; i: number; start: number; color?: string }> = ({ s, i, start, color = AI.amber }) => {
  const f = useCurrentFrame();
  const lang = useLang();
  if (f < start || f > start + 40) return null;
  const a = posOf(lang, s, i), b = posOf(lang, s, i + 1);
  const x1 = a.x + a.w / 2, x2 = b.x + b.w / 2, y = a.y;
  const p = ease(f, start, 12);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - ease(f, start + 30, 8) }} width={1080} height={1920}>
      <path d={`M${x1} ${y - 4} Q${(x1 + x2) / 2} ${y - 56} ${x2 - 6} ${y - 6}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} style={{ filter: `drop-shadow(0 0 6px ${color})` }} />
      <path d={`M${x2 - 26} ${y - 24} L${x2 - 6} ${y - 6} L${x2 - 28} ${y + 2}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};

// ---------- phone + chat ----------
const PD = 600, POX = 50, POY = 370;
const SCR = { x: POX + (307 * PD) / 2048, y: POY + (371 * PD) / 2048, w: (617 * PD) / 2048, h: (1242 * PD) / 2048 };
const Chat: React.FC<{ words: number; ring?: number; scr?: { x: number; y: number; w: number; h: number }; fs?: number; kidFs?: number; hideKid?: boolean }> = ({ words, ring = -1, scr = SCR, fs = 40, kidFs = 18 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const blink = Math.floor(f / 14) % 2 === 0;
  const pulse = ring >= 0 && f >= ring && f < ring + 24 ? 1 + 0.12 * Math.sin(((f - ring) / 24) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: scr.x - 1, top: scr.y - 1, width: scr.w + 2, height: scr.h + 2, overflow: 'hidden', background: '#fff', borderRadius: 6 }}>
      <div style={{ padding: `${kidFs}px 8px`, display: 'flex', flexDirection: 'column', boxSizing: 'border-box', height: '100%' }}>
        <div style={{ alignSelf: 'flex-end', background: '#d7dae3', color: '#444', fontSize: kidFs, fontWeight: 700, lineHeight: 1.2, borderRadius: 14, padding: '6px 10px', maxWidth: '92%' }}>{t.prompt}</div>
        <div style={{ alignSelf: 'flex-start', marginTop: kidFs, background: '#eef0f6', border: '2px solid #d3d8e6', color: '#1f2433', fontSize: fs, fontWeight: 800, lineHeight: 1.15, borderRadius: 18, padding: '6px 10px', maxWidth: '100%', transform: `scale(${pulse})`, transformOrigin: '0 0', boxShadow: pulse > 1 ? `0 0 0 4px ${AI.glow}` : undefined, wordBreak: 'break-word' }}>
          {t.reply.slice(0, Math.floor(words)).map((w, k) => <span key={k} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{w}{k < Math.floor(words) - 1 ? t.join : ''}</span>)}
          {blink && <span style={{ display: 'inline-block', width: 6, height: fs * 0.85, background: '#1f2433', marginLeft: 5, verticalAlign: 'middle', borderRadius: 3 }} />}
        </div>
      </div>
    </div>
  );
};
const Phone: React.FC<{ words: number; ring?: number }> = ({ words, ring }) => (
  <>
    <div style={{ position: 'absolute', left: 20, top: 446, width: 430, height: 450, overflow: 'hidden', borderRadius: 32, boxShadow: `0 0 30px ${AI.glow}33` }}>
      <Img src={staticFile(`${SLUGS[useLang()]}/phone.jpg`)} style={{ position: 'absolute', left: POX - 20, top: POY - 446, width: PD, height: PD }} />
    </div>
    <Chat words={words} ring={ring} />
  </>
);

// ---------- pieces ----------
const Bg: React.FC = () => <AIPanel style={{ fontFamily: undefined }} />;
const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 330, textAlign: 'center', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>{useT().head}</div>
);
const Head: React.FC = () => <><Bg /><Chip /><Headline /></>;
const NextLabel: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1030, textAlign: 'center', fontSize: 100, fontWeight: 900, color: AI.amber, opacity: o, textShadow: `0 0 30px ${AI.amber}88`, whiteSpace: 'nowrap' }}>{useT().next}</div>
);

const CH_Y = [920, 1045, 1170];
const LET = ['A', 'B', 'C'];
const LCOL = [AI.glow, BLUE, AI.amber];
const GuessChip: React.FC<{ i: number; s?: number; o?: number }> = ({ i, s = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: 60, top: CH_Y[i], width: 860, height: 110, boxSizing: 'border-box', borderRadius: 30, background: 'rgba(24,34,100,0.94)', border: `6px solid ${LCOL[i]}`, boxShadow: `0 0 26px ${LCOL[i]}66`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', transform: `scale(${s})`, opacity: o }}>
    <div style={{ width: 70, height: 70, borderRadius: 35, background: LCOL[i], color: '#06102b', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{LET[i]}</div>
    <div style={{ fontSize: 44, fontWeight: 800, color: '#fff', whiteSpace: 'nowrap' }}>{useT().chips[i]}</div>
  </div>
);

// bars (3 : 2 : 1)
const BASE = 1230, BH_MAX = 230, SLOT = 230, BX = 490;
const barX = (i: number) => BX - (3 * SLOT) / 2 + (i + 0.5) * SLOT;
const Bars: React.FC<{ starts: number[]; hi?: number; hiAt?: number; flash?: number; o?: number }> = ({ starts, hi, hiAt = 0, flash = -99, o = 1 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const items = [{ w: t.cat, n: 3, c: AI.glow }, { w: t.dog, n: 2, c: BLUE }, { w: t.bird, n: 1, c: AI.amber }];
  const fl = f >= flash && f < flash + 20 ? 1 + 0.08 * Math.sin(((f - flash) / 20) * Math.PI) : 1;
  return (
    <div style={{ opacity: o, transform: `scale(${fl})`, transformOrigin: `${BX}px ${BASE}px` }}>
      <div style={{ position: 'absolute', left: BX - 345, top: BASE, width: 690, height: 6, borderRadius: 3, background: 'rgba(170,180,255,0.55)' }} />
      {items.map((it, i) => {
        if (f < starts[i]) return null;
        const h = (it.n / 3) * BH_MAX * ease(f, starts[i], 20);
        const isHi = hi === i && f >= hiAt;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: barX(i) - 70, top: BASE - h, width: 140, height: h, borderRadius: '24px 24px 0 0', background: `linear-gradient(${it.c}, ${it.c}bb)`, boxShadow: isHi ? `0 0 50px 8px ${it.c}` : `0 0 28px ${it.c}aa`, border: isHi ? '4px solid #fff' : undefined, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: barX(i) - SLOT / 2, top: BASE + 14, width: SLOT, textAlign: 'center', fontSize: 56, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', opacity: ease(f, starts[i] + 6, 8) }}>{it.w}</div>
            {f >= starts[i] + 14 && (
              <div style={{ position: 'absolute', left: barX(i) - SLOT / 2, top: BASE - h - 84, width: SLOT, textAlign: 'center', fontSize: 66, fontWeight: 900, color: it.c, whiteSpace: 'nowrap', transform: `scale(${pop(f, starts[i] + 14)})`, textShadow: `0 0 18px ${it.c}aa` }}>{isHi ? <span>{it.n}</span> : it.n}</div>
            )}
          </div>
        );
      })}
      {hi !== undefined && f >= hiAt && (
        <div style={{ position: 'absolute', left: barX(hi) - 85, top: BASE - BH_MAX / 2 - 42, width: 170, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', transform: `scale(${pop(f, hiAt)})`, background: 'rgba(8,10,44,0.95)', border: `5px solid #fff`, borderRadius: 26, boxShadow: `0 0 30px ${AI.glow}` }}>50%</div>
      )}
    </div>
  );
};

// a word flying to the phone's reply bubble
const Fly: React.FC<{ word: string; from: [number, number]; start: number; color: string }> = ({ word, from, start, color }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 22) return null;
  const k = ease(f, start, 16);
  const x = from[0] + (SCR.x + 90 - from[0]) * k, y = from[1] + (SCR.y + 150 - from[1]) * k - Math.sin(k * Math.PI) * 70;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${1 - 0.35 * k})`, opacity: 1 - ease(f, start + 16, 6), background: color, color: '#06102b', fontSize: 56, fontWeight: 900, borderRadius: 22, padding: '2px 22px', whiteSpace: 'nowrap', boxShadow: `0 0 26px ${color}` }}>{word}</div>;
};

// ---------- hook ----------
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringAt = at(scene, 0, 0.6);
  return (
    <>
      <Head />
      <PushIn frames={30} origin="230px 650px"><Phone words={1} ring={ringAt} /></PushIn>
      <Strip stagger />
      <NextLabel />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((s) => <Sfx key={s} at={s * 4} src={SFX.click} volume={0.22} />)}
      <Sfx at={ringAt} src={SFX.click} volume={0.25} />
      {void f}
    </>
  );
};

// ---------- guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const L = [0.5, 0.58, 0.66].map((x) => at(scene, 0, x));
  const tag = at(scene, 0, 0.2);
  return (
    <>
      <Head />
      <Phone words={1} />
      <Strip o={0.45} />
      {f >= tag && (
        <div style={{ position: 'absolute', left: 60, width: 860, top: 835, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, tag)})` }}>
          <div style={{ background: 'rgba(24,34,100,0.94)', border: `4px solid ${AI.amber}`, borderRadius: 999, padding: '0 30px', fontSize: 46, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{t.rule}</div>
        </div>
      )}
      {[0, 1, 2].map((i) => f >= L[i] ? <GuessChip key={i} i={i} s={pop(f, L[i]) * choicePulse(f - L[i], i)} /> : null)}
      <Sequence from={at(scene, 0, 0.62)} layout="none"><CommentBubble text={t.guess} choices={3} y={560} /></Sequence>
      {L.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.28} />)}
      <Sfx at={tag} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- aha ----------
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lang = useLang();
  const t = useT();
  const en = lang === 'en';
  const A = (l: number, x = 0) => at(scene, l, x);
  const sp = (n: number, l: number, a: number, b: number) => range(n).map((k) => A(l, a + ((b - a) * k) / Math.max(1, n - 1)));
  const fills = new Map<string, Fill>();
  const rings: React.ReactNode[] = [];
  const sfx: number[] = [];
  const hopSet = (pairs: Pair[], l: number, a: number, b: number, colorFor: (w: string) => string) => {
    const st = sp(pairs.length, l, a, b);
    pairs.forEach(([s, i], k) => {
      rings.push(<Ring key={`r${l}-${s}-${i}`} s={s} i={i} start={st[k]} end={st[k] + 26} />);
      rings.push(<Hop key={`h${l}-${s}-${i}`} s={s} i={i} start={st[k] + 3} />);
      fills.set(`${s}-${i + 1}`, { at: st[k] + 14, color: colorFor(t.story[s][i + 1]) });
      sfx.push(st[k] + 3);
    });
  };
  const byKind = (w: string) => COL[kind(lang, w)];
  const flies: { word: string; from: [number, number]; at: number; color: string }[] = [];
  const blockC = (s: number, i: number): [number, number] => { const p = posOf(lang, s, i); return [p.x + p.w / 2, p.y + p.h / 2]; };
  const bar0: [number, number] = [barX(0), BASE - BH_MAX];
  let starts: number[] = [1e9, 1e9, 1e9];
  let hi = -99;
  let flash = -99;
  let loopAt = 1e9;
  if (en) {
    const the = pairsWhere('en', (a) => a === 'the');
    hopSet(the, 0, 0.08, 0.5, byKind);
    starts = [A(0, 0.6), A(0, 0.74), A(0, 0.88)];
    hi = A(1, 0.55);
    flies.push({ word: 'cat', from: bar0, at: A(1, 0.84), color: AI.glow });
    const catSaw = pairsWhere('en', (a, b) => a === 'cat' && b === 'saw');
    hopSet(catSaw, 2, 0.04, 0.26, () => LILAC);
    flies.push({ word: 'saw', from: blockC(0, 2), at: A(2, 0.4), color: LILAC });
    const sawThe = pairsWhere('en', (a, b) => a === 'saw' && b === 'the');
    hopSet(sawThe, 2, 0.5, 0.74, () => SOFT);
    flies.push({ word: 'the', from: blockC(0, 3), at: A(2, 0.84), color: SOFT });
    flash = A(3, 0.2);
    flies.push({ word: 'cat', from: bar0, at: A(3, 0.62), color: AI.glow });
    loopAt = A(3, 0.78);
  } else {
    const catSaw = pairsWhere('zh', (a, b) => a === '小猫' && b === '看见');
    hopSet(catSaw, 0, 0.12, 0.45, () => LILAC);
    flies.push({ word: '看见', from: blockC(0, 1), at: A(0, 0.72), color: LILAC });
    const sawX = pairsWhere('zh', (a) => a === '看见');
    hopSet(sawX, 1, 0.1, 0.5, byKind);
    starts = [A(1, 0.6), A(1, 0.74), A(1, 0.88)];
    hi = A(2, 0.45);
    flies.push({ word: '小猫', from: bar0, at: A(2, 0.84), color: AI.glow });
    flies.push({ word: '看见', from: [barX(0), BASE - 100], at: A(4, 0.15), color: LILAC });
    flies.push({ word: '小猫', from: bar0, at: A(4, 0.55), color: AI.glow });
    flash = A(3, 0.1);
    loopAt = A(4, 0.8);
  }
  const base = 1;
  const words = base + flies.filter((x) => f >= x.at + 14).length;
  const chipsOut = 1 - ease(f, 0, 10);
  const clearFill = (en ? A(1) : A(2)) - 2; // the strip dims a little when the bars are done
  void clearFill;
  return (
    <>
      <Head />
      <Phone words={words} />
      <Strip fills={fills} />
      {rings}
      {chipsOut > 0.01 && [0, 1, 2].map((i) => <GuessChip key={i} i={i} o={chipsOut} s={1 - 0.1 * (1 - chipsOut)} />)}
      <Bars starts={starts} hi={f >= hi ? 0 : undefined} hiAt={hi} flash={flash} />
      {flies.map((x, k) => <Fly key={k} word={x.word} from={x.from} start={x.at} color={x.color} />)}
      {f >= loopAt && (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, loopAt, 8) }}>
          <path d={`M${SCR.x + 150} ${SCR.y + 230} C${SCR.x + 260} ${SCR.y + 300} ${SCR.x + 260} ${SCR.y + 110} ${SCR.x + 120} ${SCR.y + 110}`} fill="none" stroke={ERR} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, loopAt, 14)} style={{ filter: `drop-shadow(0 0 8px ${ERR})` }} />
          <text x={SCR.x + 285} y={SCR.y + 215} fontSize={64} fontWeight={900} fill={ERR}>↻</text>
        </svg>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      {sfx.map((s, k) => <Sfx key={k} at={s} src={SFX.click} volume={0.2} />)}
      {starts.map((s, k) => <Sfx key={`b${k}`} at={s} src={SFX.click} volume={0.25} />)}
      {flies.map((x, k) => <Sfx key={`f${k}`} at={x.at + 14} src={SFX.click} volume={0.28} />)}
      <Sfx at={hi} src={SFX.click} volume={0.3} />
      <Sfx at={Math.max(0, scene.frames - 17)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const LOOP_POS = [[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5]];
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lang = useLang();
  const t = useT();
  const win = at(scene, 0, lang === 'en' ? 0.12 : 0.18);
  const chime = at(scene, 0, 0.95);
  const l1 = at(scene, 1);
  const cx = 490, cy = 1150, rx = 300, ry = 90;
  const keys = pairsWhere(lang, (a) => a === t.key.toLowerCase()).map(([s, i]) => [s, i] as Pair);
  const keyAt = at(scene, 1, 0.38);
  const stretchAt = lang === 'en' ? at(scene, 1, 0.66) : at(scene, 2, 0.05);
  const stretch = ease(f, stretchAt, 18);
  const memI = Math.min(4, Math.floor(ease(f, l1 + 6, 40) * 4.99));
  const row = t.story[0];
  const p0 = posOf(lang, 0, Math.min(memI, row.length - 1));
  const first = posOf(lang, 0, 0), lastS = t.story.length - 1;
  const lastP = posOf(lang, lastS, t.story[lastS].length - 1);
  const wx = p0.x - 8 - stretch * (p0.x - 8 - 120), ww = p0.w + 16 + stretch * (1000 - p0.w - 16 - 0);
  void first; void lastP;
  const dimK = 1 - 0.6 * ease(f, win, 8);
  const memShow = ease(f, l1 + 4, 8);
  return (
    <>
      <Head />
      <Phone words={t.reply.length} />
      <Strip />
      {/* letter badges: C wins */}
      {[0, 1, 2].map((i) => {
        const won = i === 2;
        return (
          <div key={i} style={{ position: 'absolute', left: 60 + i * 120, top: 925, width: 96, height: 96, borderRadius: 48, background: LCOL[i], color: '#06102b', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: won ? 1 : dimK, transform: `scale(${won ? 1 + 0.15 * pop(f, win) : 1})`, boxShadow: won && f >= win ? `0 0 40px ${LCOL[2]}` : undefined }}>
            {LET[i]}
            {f >= win && <div style={{ position: 'absolute', right: -14, top: -16, width: 48, height: 48, borderRadius: 24, background: won ? AI.glow : ERR, color: won ? '#06102b' : '#fff', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, win)})` }}>{won ? '✓' : '✕'}</div>}
          </div>
        );
      })}
      {/* the loop as a ring of words */}
      <div style={{ opacity: 1 - 0.55 * ease(f, l1 - 4, 10) }}>
        {t.loop.map((w, k) => {
          const st = at(scene, 0, 0.3 + (0.6 * k) / 5);
          if (f < st) return null;
          const [ux, uy] = LOOP_POS[k];
          const col = COL[kind(lang, w)];
          return <div key={k} style={{ position: 'absolute', left: cx + ux * rx, top: cy + uy * ry, transform: `translate(-50%,-50%) scale(${pop(f, st)})`, background: col, color: '#06102b', fontSize: 52, fontWeight: 900, borderRadius: 22, padding: '2px 22px', whiteSpace: 'nowrap', boxShadow: `0 0 20px ${col}99` }}>{w}</div>;
        })}
        {f >= at(scene, 0, 0.3) && f < at(scene, 0, 0.8) && <div style={{ position: 'absolute', left: cx, top: cy, transform: 'translate(-50%,-50%)', fontSize: 80, fontWeight: 900, color: ERR, textShadow: `0 0 16px ${ERR}` }}>↻</div>}
        {f >= at(scene, 0, 0.8) && <div style={{ position: 'absolute', left: cx - 200, width: 400, top: cy - 36, textAlign: 'center', fontSize: 62, fontWeight: 900, color: AI.amber, whiteSpace: 'nowrap', transform: `scale(${pop(f, at(scene, 0, 0.8))})` }}>{t.forever}</div>}
      </div>
      {/* one-word memory window */}
      {f >= l1 && (
        <>
          <div style={{ position: 'absolute', left: wx, top: p0.y - 8, width: ww, height: p0.h + 16, boxSizing: 'border-box', border: `6px solid ${AI.amber}`, borderRadius: 24, boxShadow: `0 0 30px ${AI.amber}`, opacity: memShow * (1 - 0.35 * stretch) }} />
          <div style={{ position: 'absolute', left: 440, width: 600, top: 812, textAlign: 'center', fontSize: 46, fontWeight: 900, color: AI.amber, opacity: memShow, whiteSpace: 'nowrap' }}>{stretch > 0.5 ? t.memN : t.mem1}</div>
          {keys.map(([s, i]) => <Ring key={`${s}-${i}`} s={s} i={i} start={keyAt} end={keyAt + 40} color={AI.glow} />)}
        </>
      )}
      <Sfx at={Math.max(0, win - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={win} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={400} y={1100} start={chime} seed={73} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={keyAt} src={SFX.click} volume={0.25} />
      <Sfx at={stretchAt} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

// ---------- end: back to the hook layout ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <Head />
      <Phone words={1} />
      <Strip />
      <NextLabel o={1 - 0.0} />
      <div style={{ opacity: fadeTo(f, scene.frames - 34, 0, 12) }}>
        <CtaPill start={at(scene, 0)} y={1150} text={t.cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const NextWordShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the phone with "The cat saw the ▍" and the three glowing bars, 50% over cat only. */
export const NextWordCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const D = 900, ox = 90, oy = 360;
  const scr = { x: ox + (307 * D) / 2048, y: oy + (371 * D) / 2048, w: (617 * D) / 2048, h: (1242 * D) / 2048 };
  const bars = [{ w: t.cat, n: 3, c: AI.glow }, { w: t.dog, n: 2, c: BLUE }, { w: t.bird, n: 1, c: AI.amber }];
  const base = 1450, H = 190, slot = 250, cx0 = 540 - 375;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 150, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 240, textAlign: 'center', fontSize: 118, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]}<span style={{ color: AI.amber, textShadow: `0 0 30px ${AI.amber}88` }}>{t.cover[1]}</span>{t.cover[2]}
        </div>
        <div style={{ position: 'absolute', left: 90, top: 450, width: 900, height: 700, overflow: 'hidden', borderRadius: 40, boxShadow: `0 0 50px ${AI.glow}44` }}>
          <Img src={staticFile(`${SLUGS[lang]}/phone.jpg`)} style={{ position: 'absolute', left: 0, top: oy - 450, width: D, height: D }} />
        </div>
        <div style={{ position: 'absolute', left: scr.x, top: scr.y, width: scr.w, height: scr.h, background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
          <div style={{ margin: 10, marginTop: 120, background: '#eef0f6', border: '3px solid #d3d8e6', borderRadius: 24, padding: '8px 14px', fontSize: 50, fontWeight: 800, lineHeight: 1.15, color: '#1f2433' }}>
            {t.coverChat.join(t.join)}<span style={{ display: 'inline-block', width: 9, height: 52, background: '#1f2433', marginLeft: 6, verticalAlign: 'middle', borderRadius: 4 }} />
          </div>
        </div>
        <div style={{ position: 'absolute', left: scr.x, width: scr.w, top: scr.y + scr.h - 20, height: 14, background: AI.glow, boxShadow: `0 0 30px 10px ${AI.glow}` }} />
        <div style={{ position: 'absolute', left: cx0, top: base, width: 750, height: 6, background: 'rgba(170,180,255,0.55)' }} />
        {bars.map((b, i) => {
          const h = (b.n / 3) * H;
          const x = cx0 + (i + 0.5) * slot;
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: x - 70, top: base - h, width: 140, height: h, borderRadius: '24px 24px 0 0', background: `linear-gradient(${b.c}, ${b.c}bb)`, boxShadow: `0 0 36px ${b.c}aa` }} />
              <div style={{ position: 'absolute', left: x - slot / 2, top: base + 12, width: slot, textAlign: 'center', fontSize: 70, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{b.w}</div>
              {i === 0 && <div style={{ position: 'absolute', left: x - 85, top: base - h / 2 - 44, width: 170, height: 88, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: '#fff', background: 'rgba(8,10,44,0.95)', border: '5px solid #fff', borderRadius: 26, boxShadow: `0 0 30px ${AI.glow}` }}>50%</div>}
            </div>
          );
        })}
      </AIPanel>
    </LangCtx.Provider>
  );
};
