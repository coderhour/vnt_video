import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-n-over-n-fourth-plus-four-forever';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const G = C.primary;
const V = C.violet;
const R = C.red;
const GS = 'rgba(12,194,129,0.15)';
const VS = 'rgba(123,97,255,0.15)';
const GOLD = '#f5b50a';
const col = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const sub = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame where a spoken phrase starts in line i (throws when it is not spoken). */
const wp = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean }> = ({
  x, y, tex, at: a, out, size = 56, color, center,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths that changes step by step: shows the latest item whose start frame has passed. */
const Swap: React.FC<{ x: number; y: number; items: [number, string][]; size?: number; out?: number }> = ({ x, y, items, size = 56, out }) => {
  const f = useCurrentFrame();
  let cur = -1;
  items.forEach((it, i) => { if (f >= it[0]) cur = i; });
  if (cur < 0) return null;
  const [a, tex] = items[cur];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, a, 8) * (out === undefined ? 1 : 1 - ease(f, out, 12)) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean; weight?: number }> = ({
  x, y, at: a, out, size = 48, color = C.muted, children, center, weight = 800,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode }> = ({ color, bg, children }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '6px 22px', display: 'inline-flex', alignItems: 'center' }}>{children}</div>
);

const Slot: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode; gap?: number }> = ({ x, y, at: a, out, children, gap = 14 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const GreenCheck: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at: a, size = 64 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={G} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- figure 1: the fraction cards (intro, try1, thumb) ----------
const CARDS = [
  { tag: 'n = 1', tex: T`\dfrac{1}{5}`, w: 150 },
  { tag: 'n = 2', tex: T`\dfrac{2}{20}`, w: 170 },
  { tag: 'n = 3', tex: T`\dfrac{3}{85}`, w: 170 },
  { tag: 'n = 4', tex: T`\dfrac{4}{260}`, w: 210 },
];
const PLUS = 56;
const CX0 = 160;
const cardX = (i: number) => CX0 + CARDS.slice(0, i).reduce((a, c) => a + c.w + PLUS, 0);
const DOTS_X = cardX(4); // the cdots card
const FAINT = [
  { tex: T`\dfrac{5}{629}`, w: 210, x: DOTS_X + 110 + PLUS, o: 0.4 },
  { tex: T`\dfrac{6}{1300}`, w: 250, x: DOTS_X + 110 + PLUS + 210 + PLUS, o: 0.18 },
];

const Card: React.FC<{ x: number; y: number; w: number; tex: string; o?: number; tag?: string; dx?: number }> = ({ x, y, w, tex, o = 1, tag, dx = 0 }) => (
  <>
    <div style={{ position: 'absolute', left: x + dx, top: y, width: w, height: 180, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>
      <Tex tex={tex} size={60} />
    </div>
    {tag && <div style={{ position: 'absolute', left: x + dx, top: y - 66, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{tag}</div>}
  </>
);
const PlusSign: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y + 46, width: PLUS, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>+</div>
);

/** Cards 1..4 from frame 0; `dots` = frame the cdots card slides on (never = not shown); faint cards run off to the right. */
const CardRow: React.FC<{ y: number; dots?: number; faint?: boolean }> = ({ y, dots = 99999, faint = true }) => {
  const f = useCurrentFrame();
  const d = ease(f, dots, 16);
  return (
    <>
      {CARDS.map((c, i) => (
        <React.Fragment key={i}>
          <Card x={cardX(i)} y={y} w={c.w} tex={c.tex} tag={c.tag} />
          <PlusSign x={cardX(i) + c.w} y={y} />
        </React.Fragment>
      ))}
      <Card x={DOTS_X} y={y} w={110} tex={T`\cdots`} o={d} dx={(1 - d) * 120} />
      {faint && FAINT.map((c, i) => (
        <React.Fragment key={i}>
          <PlusSign x={c.x - PLUS} y={y} o={d * c.o * 2} />
          <Card x={c.x} y={y} w={c.w} tex={c.tex} o={ease(f, dots + 14 + i * 8, 14) * c.o} />
        </React.Fragment>
      ))}
    </>
  );
};

// ---------- figure 2: the domino tile ----------
const L_ = (a: string) => `+\\dfrac{1}{${a}}`;
const R_ = (b: string) => `-\\dfrac{1}{${b}}`;

type TileP = {
  x: number; y: number; w?: number; h?: number; fs?: number; tag?: string; L: string; R: string; o?: number; dx?: number; dy?: number;
  lo?: number; ro?: number; ls?: number; rs?: number; lg?: number; rg?: number; rot?: number; dashed?: boolean; ghost?: string; rsc?: number; ring?: number;
};
const TH = 156;
const Tile: React.FC<TileP> = ({ x, y, w = 300, h = TH, fs = 52, tag, L, R: Rt, o = 1, dx = 0, dy = 0, lo = 1, ro = 1, ls = 0, rs = 0, lg = 0, rg = 0, rot = 0, dashed, ghost, rsc = 0, ring = 0 }) => {
  if (o <= 0) return null;
  const hw = w / 2;
  const half = (left: boolean, tex: string, op: number, st: number, gd: number) => (
    <div style={{ position: 'absolute', left: left ? 0 : hw, top: 0, width: hw, height: h, background: ghost ? 'transparent' : left ? GS : VS, borderRadius: left ? '16px 0 0 16px' : '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: op * (left ? 1 : 1 - rsc), display: ghost ? 'none' : 'block', transform: left ? undefined : `translateX(${rsc * 80}px) scale(${1 - 0.8 * rsc})` }}><Tex tex={tex} size={fs} /></div>
      {st > 0 && <div style={{ position: 'absolute', left: 14, top: h / 2 - 3, width: (hw - 28) * st, height: 7, borderRadius: 4, background: R, transform: 'rotate(-32deg)' }} />}
      {gd > 0 && <div style={{ position: 'absolute', inset: -4, border: `7px solid ${GOLD}`, borderRadius: left ? '18px 0 0 18px' : '0 18px 18px 0', opacity: gd, boxShadow: `0 0 24px ${GOLD}` }} />}
      {left && ring > 0 && <div style={{ position: 'absolute', inset: -10, border: `6px solid ${R}`, borderRadius: 40, opacity: ring }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, transformOrigin: 'bottom left' }}>
      {tag && <div style={{ position: 'absolute', left: 0, width: w, top: -58, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{tag}</div>}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `3px ${dashed ? 'dashed' : 'solid'} ${dashed ? R : C.muted}`, boxShadow: dashed ? 'none' : '0 5px 14px rgba(30,40,80,0.10)', background: dashed ? 'transparent' : C.card }} />
      {half(true, L, lo, ls, lg)}
      {half(false, Rt, ro, rs, rg)}
      <div style={{ position: 'absolute', left: hw - 2, top: 0, width: 4, height: h, background: C.muted, opacity: ghost ? 0 : 0.6 }} />
      {ghost && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: R, textAlign: 'center', lineHeight: 1.1 }}>{ghost}</div>}
    </div>
  );
};

/** Arc between two x positions at height y; negative dip bends it up. */
const Arc: React.FC<{ x1: number; x2: number; y: number; p: number; dip?: number; color?: string; dash?: boolean }> = ({ x1, x2, y, p, dip = 56, color = R, dash }) => {
  if (p <= 0) return null;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={dash ? undefined : 1} strokeDasharray={dash ? '14 18' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />;
};

// domino-row geometry: four tiles + cdots
const TX = [150, 474, 798, 1122];
const CD = 1446;
const TY = 320;
const rightC = (x: number) => x + 225;
const leftC = (x: number) => x + 75;
const UP = -90; // arcs above the tiles (peak y 230, clear of the tags at y ~270 and the chip row above)
const arcP = (p: number) => sub(p, 0, 0.4);
const strikeP = (p: number) => sub(p, 0.4, 0.65);
const fadeP = (p: number) => sub(p, 0.65, 1);
const fadeOp = (p: number) => 1 - 0.75 * fadeP(p);
const tipRot = (p: number) => (p > 0 && p < 1 ? 5 * Math.sin(Math.PI * p) : 0);

const Cdots: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at: a }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y + 30, width: 90, textAlign: 'center', opacity: ease(f, a, 14) }}><Tex tex={T`\cdots`} size={70} /></div>;
};

// ---------- question card (prompt + choices) ----------
const TERMS = [T`\dfrac{1}{5}`, T`\dfrac{2}{20}`, T`\dfrac{3}{85}`];
const promptTex = (h: number) =>
  T`\displaystyle\sum_{n=1}^{\infty}\dfrac{n}{n^4+4}=` + TERMS.map((t, i) => (i < h ? col(G, t) : t)).join('+') + T`+\cdots`;
const CH_TEX = [T`\dfrac{1}{4}`, T`\dfrac{3}{8}`, T`\dfrac{1}{2}`, T`\dfrac{3}{4}`, T`\dfrac{3}{2}`];
const CH_X = (i: number) => 125 + i * 350;

const QPrompt: React.FC<{ start: number; h?: number; flash?: number }> = ({ start, h = 0, flash = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 122, width: 1680, height: 220, background: C.card, borderRadius: 24, boxShadow: `0 8px 28px rgba(30,40,80,0.10), 0 0 0 ${flash * 8}px rgba(123,97,255,${0.35 * flash})`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={promptTex(h)} size={56} />
    </div>
  );
};

const QChoices: React.FC<{ y: number; start: number; pul?: number[]; win?: number }> = ({ y, start, pul = [0, 0, 0, 0, 0], win = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_TEX.map((t, i) => {
        const hit = i === 1 ? win : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 152, boxSizing: 'border-box', background: hit > 0 ? 'rgba(33,196,93,0.18)' : C.card, borderRadius: 18, border: `4px solid ${hit > 0 ? G : pul[i] > 0 ? V : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start + i * 3, 12), transform: `translateY(${(1 - ease(f, start + i * 3, 12)) * 24}px) scale(${1 + 0.07 * pul[i]})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={52} />
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const q = at(s, 1);
  return (
    <>
      <CardRow y={330} dots={wp(s, 0, 'never')} />
      <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${0.6 + 0.4 * ease(f, q, 12)})`, opacity: ease(f, q, 10), background: V, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>= ?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tA = [wp(s, 4, 'choice a'), wp(s, 4, 'choice b'), wp(s, 4, 'choice c'), wp(s, 5, 'choice d'), wp(s, 5, 'choice e')];
  const pul = tA.map((a) => pulse(f, a, a + 40));
  const h = [wp(s, 3, 'one over five'), wp(s, 3, 'two over twenty'), wp(s, 3, 'three over eighty five')].filter((a) => f >= a).length;
  const fe = ease(f, wp(s, 1, 'forever'), 12);
  return (
    <>
      <QPrompt start={10} h={h} />
      <QChoices y={354} start={10} pul={pul} />
      <Note x={1290} y={595} at={wp(s, 1, 'forever')} size={52} color="#fff" weight={900}><span style={{ background: V, borderRadius: 999, padding: '8px 38px', display: 'inline-block', transform: `scale(${0.8 + 0.2 * fe})` }}>never ends: forever</span></Note>
      <div style={{ position: 'absolute', left: 120, top: 530, width: 1120, height: 200, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 56, ...fadeUp(f, wp(s, 2, 'over'), 14) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each term</div>
        <Tex tex={T`\dfrac{n}{n^4+4}`} size={68} />
        <div style={{ opacity: ease(f, wp(s, 2, 'for n equals'), 12) }}><Tex tex={T`n=1,2,3,\ldots`} size={56} /></div>
      </div>
    </>
  );
};

// running-total sketch, off-scale on purpose: measured against the first bar (1/5) the mark reads 0.54, nearest to choice C, never 3/8 (verify.py)
const BX = 160;
const STEP_W = [420, 290, 190, 120, 75];
const STEP_X = STEP_W.map((_, i) => BX + STEP_W.slice(0, i).reduce((a, b) => a + b, 0));
const TAIL_X = BX + STEP_W.reduce((a, b) => a + b, 0);
const LIMIT_X = TAIL_X + 45;

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t0 = wp(s, 0, 'shrink');
  const BYY = 580;
  return (
    <>
      <QPrompt start={0} />
      <QChoices y={354} start={0} />
      {STEP_W.map((w, i) => {
        const p = ease(f, t0 + i * 22, 14);
        return <div key={i} style={{ position: 'absolute', left: STEP_X[i], top: BYY, width: Math.max(0, w * p - 4), height: 64, borderRadius: 8, background: i % 2 === 0 ? G : '#0a9e68', opacity: p }} />;
      })}
      <div style={{ position: 'absolute', left: TAIL_X, top: BYY, width: (LIMIT_X - TAIL_X - 2) * ease(f, t0 + 5 * 22, 20), height: 64, borderRadius: 8, background: 'rgba(12,194,129,0.4)' }} />
      <div style={{ position: 'absolute', left: LIMIT_X, top: BYY - 40, width: 0, height: 150, borderLeft: `7px dashed ${V}`, opacity: ease(f, wp(s, 0, 'closes in'), 12) }} />
      <Note x={BX} y={BYY + 90} at={t0} color={C.muted}>running total (not to scale)</Note>
      <Note x={LIMIT_X} y={BYY + 120} at={wp(s, 1, 'find')} color={V} center weight={900}>find this number</Note>
      <Note x={760} y={750} at={wp(s, 1, 'shortcut')} size={54} color={G} center weight={900}>a shortcut?</Note>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  if (variant) {
    return (
      <>
        <VariantCard start={0} />
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 640px' }}>
          <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
        </div>
      </>
    );
  }
  return (
    <>
      <QPrompt start={0} />
      <QChoices y={354} start={0} />
      <CardRow y={580} faint={false} dots={0} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.64)', transformOrigin: '1560px 675px' }}>
        <Countdown scene={scene} seconds={5} x={1560} y={675} tick={TICK} />
      </div>
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ----- Solution 1: the list -----
const Sol1List: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const hdr = ease(f, at(s, 2), 14);
  const RY = [368, 466, 564, 662];
  const X = { n: 150, bot: 400, ab: 640, gap: 1000, alt: 1400 };
  const gapItems = (y: number, plain: string, rich: string, t1: number, t0: number) => <Swap x={X.gap} y={y} items={[[t0, plain], [t1, rich]]} />;
  const fourFour = wp(s, 7, 'two hundred');
  return (
    <>
      <Slot x={740} y={180} at={wp(s, 0, 'turn')} out={at(s, 1)}>
        <div style={{ background: V, color: '#fff', borderRadius: 999, padding: '12px 40px', fontSize: 64, fontWeight: 900 }}>turn + into −</div>
      </Slot>
      <Tx x={960} y={380} center tex={T`\dfrac{n}{n^4+4}\;\to\;\dfrac{1}{?}-\dfrac{1}{?}`} at={wp(s, 0, 'subtraction')} out={at(s, 1)} size={88} />
      <Tx x={150} y={134} tex={T`\dfrac{1}{A}-\dfrac{1}{B}=\dfrac{${col(G, 'B-A')}}{${col(V, T`A\times B`)}}`} at={wp(s, 1, 'one over a')} size={48} />
      <Note x={640} y={134} at={wp(s, 1, 'gap')} color={G} weight={900}>gap</Note>
      <Note x={640} y={194} at={wp(s, 1, 'product')} color={V} weight={900}>product</Note>
      {/* table */}
      <div style={{ position: 'absolute', left: 150, top: 356, width: 1620 * hdr, height: 4, background: C.line }} />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: hdr }}>
        <div style={{ position: 'absolute', left: X.n, top: 286, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>n (top)</div>
        <div style={{ position: 'absolute', left: X.bot, top: 286, fontSize: 48, fontWeight: 800, color: C.muted }}>bottom</div>
        <div style={{ position: 'absolute', left: X.ab, top: 276, whiteSpace: 'nowrap' }}><Tex tex={T`A\times B`} size={56} color={C.muted} /></div>
        <div style={{ position: 'absolute', left: X.gap, top: 286, fontSize: 48, fontWeight: 800, color: C.muted }}>gap</div>
      </div>
      {/* row n = 1 */}
      <Tx x={X.n} y={RY[0]} tex="1" at={wp(s, 3, 'first bottom')} size={56} />
      <Tx x={X.bot} y={RY[0]} tex="5" at={wp(s, 3, 'five')} size={56} />
      <Tx x={X.ab} y={RY[0]} tex={T`1\times5`} at={wp(s, 3, 'one times five')} size={56} />
      {gapItems(RY[0], '4', T`4=4\times1`, wp(s, 6, 'four times the top'), wp(s, 3, 'gap'))}
      {/* row n = 2 */}
      <Tx x={X.n} y={RY[1]} tex="2" at={wp(s, 4, 'twenty')} size={56} />
      <Tx x={X.bot} y={RY[1]} tex="20" at={wp(s, 4, 'twenty')} size={56} />
      <Tx x={X.alt} y={RY[1]} tex={col('#a4abb9', T`1\times20,\;4\times5`)} at={wp(s, 4, 'a few pairs')} size={52} />
      <Tx x={X.ab} y={RY[1]} tex={T`2\times10`} at={wp(s, 4, 'two times ten')} size={56} />
      {gapItems(RY[1], '8', T`8=4\times2`, wp(s, 6, 'four times the top', 0, 8), wp(s, 4, 'gap'))}
      {/* row n = 3 */}
      <Tx x={X.n} y={RY[2]} tex="3" at={wp(s, 5, 'eighty five')} size={56} />
      <Tx x={X.bot} y={RY[2]} tex="85" at={wp(s, 5, 'eighty five')} size={56} />
      <Tx x={X.ab} y={RY[2]} tex={T`5\times17`} at={wp(s, 5, 'five times seventeen')} size={56} />
      {gapItems(RY[2], '12', T`12=4\times3`, wp(s, 6, 'four times the top', 0, 16), wp(s, 5, 'gap'))}
      {/* row n = 4 */}
      <Tx x={X.n} y={RY[3]} tex="4" at={wp(s, 6, 'n equals four')} size={56} />
      <Tx x={X.bot} y={RY[3]} tex={col(V, '?')} at={wp(s, 6, 'n equals four')} out={wp(s, 7, 'two hundred', 1)} size={56} />
      <Tx x={X.bot} y={RY[3]} tex="260" at={wp(s, 7, 'two hundred', 1)} size={56} />
      <Tx x={X.ab} y={RY[3]} tex={col(V, '?')} at={wp(s, 6, 'n equals four')} out={wp(s, 7, 'ten times')} size={56} />
      <Tx x={X.ab} y={RY[3]} tex={T`10\times26`} at={wp(s, 7, 'ten times')} size={56} />
      <Swap x={X.gap} y={RY[3]} items={[[wp(s, 8, 'gap'), '16'], [wp(s, 8, 'sixteen', 1), T`16=4\times4`]]} />
      <GreenCheck x={1400} y={RY[3] - 4} at={wp(s, 8, 'holds')} size={64} />
      <Swap x={150} y={764} size={56} items={[
        [fourFour - 14, T`4^4=256`],
        [wp(s, 7, 'add'), T`4^4+4=256+4`],
        [wp(s, 7, 'two hundred', 1), T`4^4+4=256+4=260`],
        [wp(s, 7, 'ten times'), T`4^4+4=256+4=260=10\times26`],
      ]} />
    </>
  );
};

const Sol1Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const eq2 = wp(s, 0, 'quarter');
  const rows = [
    { a: wp(s, 1, 'one over one'), L: '1', R: '5', tex: T`\dfrac{1}{5}=\dfrac{1}{4}\left(\dfrac{1}{1}-\dfrac{1}{5}\right)` },
    { a: wp(s, 2, 'one over two'), L: '2', R: '10', tex: T`\dfrac{2}{20}=\dfrac{1}{4}\left(\dfrac{1}{2}-\dfrac{1}{10}\right)` },
    { a: wp(s, 3, 'one over five'), L: '5', R: '17', tex: T`\dfrac{3}{85}=\dfrac{1}{4}\left(\dfrac{1}{5}-\dfrac{1}{17}\right)` },
  ];
  return (
    <>
      <Tx x={160} y={125} tex={T`\dfrac{1}{A}-\dfrac{1}{B}=\dfrac{4n}{n^4+4}`} at={4} out={eq2} size={52} />
      <Tx x={160} y={125} tex={T`\dfrac{n}{n^4+4}=\dfrac{1}{4}\left(\dfrac{1}{A}-\dfrac{1}{B}\right)`} at={eq2 + 12} size={52} />
      {rows.map((r, i) => {
        const o = ease(f, r.a, 14);
        return (
          <React.Fragment key={i}>
            <Note x={150} y={344 + i * 180} at={r.a} color={C.muted}>{`n = ${i + 1}`}</Note>
            <Tile x={400} y={298 + i * 180} L={L_(r.L)} R={R_(r.R)} o={o} dy={(1 - o) * 40} />
            <Tx x={760} y={308 + i * 180} tex={r.tex} at={r.a + 6} size={52} />
          </React.Fragment>
        );
      })}
    </>
  );
};

const Sol1Chain: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(wp(s, 0, 'meets'));
  const p2 = pp(wp(s, 1, 'cancels'));
  const t4 = ease(f, at(s, 1), 14);
  const gold = ease(f, wp(s, 2, 'only'), 14);
  const shr = ease(f, wp(s, 3, 'shrink'), 40);
  const wait = ease(f, at(s, 3), 12) * (1 - ease(f, wp(s, 3, 'shrink'), 8)); // arcs to partners still off screen
  const tag3 = wp(s, 3, 'toward');
  const L4 = at(s, 4);
  const win = ease(f, wp(s, 4, 'choice b'), 10);
  return (
    <>
      <Slot x={150} y={124} at={4} gap={26}>
        <Boxed color={V} bg={VS}><Tex tex={T`\dfrac{1}{4}\times`} size={52} /></Boxed>
        <span style={{ alignSelf: 'flex-start', fontSize: 48, fontWeight: 800, color: C.muted }}>in front of every tile</span>
      </Slot>
      <Tile x={TX[0]} y={TY} L={L_('1')} R={R_('5')} lg={gold} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={TX[1]} y={TY} L={L_('2')} R={R_('10')} lg={gold} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <Tile x={TX[2]} y={TY} L={L_('5')} R={R_('17')} lo={fadeOp(p1)} ls={strikeP(p1)} rsc={shr} />
      <Tile x={TX[3]} y={TY} L={L_('10')} R={R_('26')} o={t4} dy={(1 - t4) * 50} lo={fadeOp(p2)} ls={strikeP(p2)} rsc={shr} />
      <Cdots x={CD} y={TY} at={at(s, 1)} />
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[2])} y={TY} dip={UP} p={arcP(p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[3])} y={TY + TH} dip={40} p={arcP(p2)} />
        <Arc x1={rightC(TX[2])} x2={CD + 45} y={TY} dip={UP} p={wait} dash color={C.muted} />
        <Arc x1={rightC(TX[3])} x2={CD + 225} y={TY + TH} dip={40} p={wait} dash color={C.muted} />
      </Svg>
      <Note x={rightC(TX[1]) + 249} y={TY + 215} at={wp(s, 1, 'two terms later')} out={tag3} color={R} center weight={900}>2 terms later</Note>
      <Note x={CD + 45} y={TY + 170} at={tag3} color={C.muted} center weight={900}>toward 0</Note>
      <Swap x={150} y={542} items={[[wp(s, 4, 'one plus'), T`1+\dfrac{1}{2}`], [wp(s, 4, 'three over two'), T`1+\dfrac{1}{2}=\dfrac{3}{2}`]]} />
      <Swap x={830} y={542} items={[[wp(s, 4, 'quarter'), T`\dfrac{1}{4}\times\dfrac{3}{2}`], [wp(s, 4, 'three over eight'), T`\dfrac{1}{4}\times\dfrac{3}{2}=${col(G, T`\dfrac{3}{8}`)}`]]} />
      <QChoices y={704} start={L4} win={win} />
      <GreenCheck x={CH_X(1) + 262} y={674} at={wp(s, 4, 'choice b')} size={56} />
      <Chime at={lineEnd(s, 4)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2Factor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const out4 = wp(s, 4, 'difference') - 20;
  const move = ease(f, out4, 18);
  const finalY = 520 + (125 - 520) * move;
  const line3 = wp(s, 3, 'take it away');
  return (
    <>
      <Tx x={260} y={136} tex={T`\dfrac{n}{${col(V, T`\boxed{n^4+4}`)}}`} at={4} out={out4} size={48} />
      <Note x={560} y={165} at={wp(s, 0, 'bottom')} out={out4} color={V}>the bottom</Note>
      <Swap x={260} y={304} out={out4} items={[
        [wp(s, 1, 'add'), T`n^4+4${col(G, '+4n^2')}`],
        [wp(s, 2, 'is n squared'), T`n^4+4n^2+4=(n^2+2)^2`],
      ]} />
      <Tx x={260} y={400} tex={T`n^4+4=(n^2+2)^2${col(R, '-4n^2')}`} at={line3} out={out4} size={60} />
      <Tx x={1250} y={410} tex={T`4n^2=(2n)^2`} at={wp(s, 3, 'is two n')} out={out4} size={56} />
      <Tx x={260} y={finalY} tex={T`n^4+4=(n^2+2)^2-(2n)^2`} at={wp(s, 3, 'squared', 2)} size={60} />
      <div style={{ position: 'absolute', left: 260, top: 270, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 30px', opacity: ease(f, wp(s, 4, 'difference'), 14) }}>
        <Tex tex={T`p^2-q^2=(p-q)(p+q)`} size={56} color={C.muted} />
      </div>
      <Tx x={260} y={395} tex={T`p=n^2+2,\quad q=2n`} at={wp(s, 4, 'p squared', 0, 30)} size={56} color={C.muted} />
      <Slot x={260} y={520} at={wp(s, 5, 'so')} gap={16}>
        <Tex tex={T`n^4+4=`} size={60} />
        <Boxed color={G} bg={GS}><Tex tex={T`(n^2-2n+2)`} size={60} /></Boxed>
        <Boxed color={V} bg={VS}><Tex tex={T`(n^2+2n+2)`} size={60} /></Boxed>
      </Slot>
      <Tx x={260} y={650} tex={T`n=2:\;\;4-4+2=2,\;\;4+4+2=10`} at={wp(s, 6, 'check')} size={56} />
      <Check x={260} y={750} start={wp(s, 6, 'two times ten')}><Tex tex={T`2\times10=20=2^4+4`} size={56} /></Check>
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const hop = (a: number) => ease(f, a, 16);
  const NLY = 680;
  const nx = [500, 960, 1420];
  const hopArc = (x1: number, x2: number, p: number) => (p > 0 ? <path d={`M ${x1} ${NLY} Q ${(x1 + x2) / 2} ${NLY - 130} ${x2} ${NLY}`} fill="none" stroke={V} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /> : null);
  return (
    <>
      <Slot x={160} y={125} at={wp(s, 0, 'call')} gap={80}>
        <Boxed color={G} bg={GS}><Tex tex={T`A=n^2-2n+2`} size={56} /></Boxed>
        <Boxed color={V} bg={VS}><Tex tex={T`B=n^2+2n+2`} size={56} /></Boxed>
      </Slot>
      <Tx x={160} y={245} tex={T`B-A=4n`} at={wp(s, 0, 'gap')} size={60} />
      <Note x={560} y={258} at={wp(s, 0, 'four times')} color={G} weight={900}>= 4 × the top</Note>
      <Tx x={160} y={325} tex={T`A=n^2-2n+1+1=(n-1)^2+1`} at={wp(s, 1, 'a is')} size={56} />
      <Tx x={160} y={405} tex={T`B=n^2+2n+1+1=(n+1)^2+1`} at={wp(s, 1, 'b is')} size={56} />
      <Svg>
        <line x1={300} y1={NLY} x2={1620} y2={NLY} stroke={C.muted} strokeWidth={5} strokeLinecap="round" opacity={ease(f, wp(s, 2, 'from'), 12)} />
        {nx.map((x, i) => <line key={i} x1={x} y1={NLY - 16} x2={x} y2={NLY + 16} stroke={C.muted} strokeWidth={6} opacity={ease(f, wp(s, 2, 'from'), 12)} />)}
        {hopArc(nx[0], nx[1], hop(wp(s, 2, 'one')))}
        {hopArc(nx[1], nx[2], hop(wp(s, 2, 'steps') - 18))}
      </Svg>
      {[T`n-1`, 'n', T`n+1`].map((t, i) => <Tx key={i} x={nx[i]} y={NLY + 24} center tex={t} at={wp(s, 2, 'from')} size={56} />)}
      <Note x={960} y={NLY - 140} at={wp(s, 2, 'two steps')} color={V} center weight={900}>2 steps</Note>
      <Note x={960} y={NLY + 92} at={wp(s, 2, 'so each')} size={52} color={C.ink} center weight={900}>B of term n = A of term n + 2</Note>
    </>
  );
};

const Sol2Finish: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const BY = 400;
  const bx = (k: number) => 150 + k * 162;
  const lit = (k: number, left: boolean) => (left ? k < 2 : k > 7);
  const litAt = (k: number, left: boolean) => (left ? (k === 0 ? wp(s, 0, 'one over one') : wp(s, 0, 'one over two')) : wp(s, 0, 'two minus pieces'));
  const base = ease(f, 6, 14);
  const shr = ease(f, wp(s, 2, 'tiny'), 30);
  const end = lineEnd(s, 3);
  return (
    <>
      {range(10).map((k) => (
        <div key={k} style={{ position: 'absolute', left: bx(k), top: BY, width: 150, height: 100, opacity: base, transform: `translateY(${(1 - base) * 24}px)` }}>
          {[true, false].map((left) => {
            const on = lit(k, left) ? ease(f, litAt(k, left), 12) : 0;
            return <div key={String(left)} style={{ position: 'absolute', left: left ? 0 : 75, top: 0, width: 75, height: 100, borderRadius: left ? '14px 0 0 14px' : '0 14px 14px 0', background: left ? GS : VS, border: `3px solid ${C.muted}`, boxSizing: 'border-box', opacity: 0.28 + 0.72 * on, boxShadow: on > 0 ? `0 0 0 6px ${GOLD}` : 'none' }} />;
          })}
        </div>
      ))}
      <Tx x={bx(0) + 37} y={BY - 150} center tex={T`+\dfrac{1}{1}`} at={wp(s, 0, 'one over one')} size={56} />
      <Tx x={bx(1) + 37} y={BY - 150} center tex={T`+\dfrac{1}{2}`} at={wp(s, 0, 'one over two')} size={56} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - shr, transform: `translateX(${shr * 50}px) scale(${1 - 0.35 * shr})`, transformOrigin: '1640px 700px' }}>
      <Tx x={1525} y={BY + 125} center tex={T`-\dfrac{1}{101}`} at={wp(s, 1, 'one hundred one')} size={56} />
      <Tx x={1745} y={BY + 125} center tex={T`-\dfrac{1}{122}`} at={wp(s, 1, 'one hundred twenty two')} size={56} />
      <Tx x={1525} y={BY + 290} center tex={T`10^2+1`} at={wp(s, 1, 'one hundred one')} size={48} color={C.muted} />
      <Tx x={1745} y={BY + 290} center tex={T`11^2+1`} at={wp(s, 1, 'one hundred twenty two')} size={48} color={C.muted} />
      </div>
      <Note x={960} y={BY + 125} at={wp(s, 0, 'ten terms')} center>10 terms</Note>
      <Note x={960} y={BY + 205} at={wp(s, 2, 'tiny')} color={R} center weight={900}>shrink toward 0</Note>
      <Swap x={150} y={580} items={[
        [wp(s, 2, 'quarter'), T`\dfrac{1}{4}\times\dfrac{3}{2}`],
        [wp(s, 3, 'three over eight'), T`\dfrac{1}{4}\times\dfrac{3}{2}=${col(G, T`\dfrac{3}{8}`)}`],
      ]} />
      <Slot x={150} y={750} at={wp(s, 3, 'pick')}>
        <div style={{ background: V, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 48, fontWeight: 900 }}>to be sure it never breaks</div>
      </Slot>
      <Chime at={end} />
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; letter: string; at: number; children: React.ReactNode; head: string; headAt: number }> = ({ x, y, letter, at: a, children, head, headAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 345, borderRadius: 22, background: C.card, border: `4px solid ${R}`, boxShadow: '0 8px 22px rgba(239,67,67,0.14)', opacity: o, transform: `translateY(${(1 - o) * 26}px)` }}>
      <div style={{ position: 'absolute', left: 18, top: 24, width: 64, height: 64, borderRadius: '50%', background: R, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 104, top: 14, whiteSpace: 'nowrap', opacity: ease(f, headAt, 12) }}><Tex tex={head} size={56} /></div>
      {children}
    </div>
  );
};
const Rel: React.FC<{ x: number; y: number; at: number; children: React.ReactNode }> = ({ x, y, at: a, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, display: 'flex', alignItems: 'center', gap: 14, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};
const TileIn: React.FC<{ at: number; x: number; y: number; L: string; R: string; lg?: number; ring?: number }> = ({ at: a, x, y, L, R: Rt, lg = 0, ring = 0 }) => {
  const f = useCurrentFrame();
  return <Tile x={x} y={y} w={280} h={144} fs={48} L={L} R={Rt} o={ease(f, a, 12)} lg={lg} ring={ring} />;
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const X0 = 80, X1 = 1000, Y0 = 126, Y1 = 488;
  const gold = ease(f, wp(s, 1, 'survive'), 14);
  return (
    <>
      <TrapCard x={X0} y={Y0} letter="A" at={at(s, 0)} head={T`\dfrac{1}{4}\times1=\dfrac{1}{4}`} headAt={wp(s, 0, 'one over four')}>
        <TileIn at={at(s, 1)} x={20} y={170} L={L_('1')} R={R_('5')} lg={gold} />
        <TileIn at={at(s, 1)} x={320} y={170} L={L_('2')} R={R_('10')} lg={gold} ring={gold} />
        <Rel x={640} y={200} at={wp(s, 1, 'survive')}><span style={{ fontSize: 48, fontWeight: 900, color: R }}>missed!</span></Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y0} letter="E" at={at(s, 2)} head={T`1+\dfrac{1}{2}=\dfrac{3}{2}`} headAt={wp(s, 2, 'three over two')}>
        <Rel x={20} y={170} at={wp(s, 2, 'forgot')}>
          <div style={{ border: `4px dashed ${R}`, borderRadius: 16, padding: '4px 24px' }}><Tex tex={col('#a4abb9', T`\dfrac{1}{4}\times`)} size={56} /></div>
          <span style={{ fontSize: 48, fontWeight: 900, color: R }}>forgot!</span>
        </Rel>
      </TrapCard>
      <TrapCard x={X0} y={Y1} letter="D" at={at(s, 3)} head={T`\dfrac{1}{2}\times\dfrac{3}{2}=\dfrac{3}{4}`} headAt={wp(s, 3, 'three over four')}>
        <Rel x={20} y={190} at={wp(s, 3, 'gap')}><Tex tex={T`B-A=4n`} size={56} /></Rel>
        <Rel x={460} y={190} at={wp(s, 3, 'not two n')}><Tex tex={col(R, T`\cancel{2n}`)} size={56} /></Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y1} letter="C" at={at(s, 4)} head={T`\dfrac{1}{2}\times1=\dfrac{1}{2}`} headAt={wp(s, 4, 'one over two')}>
        <Rel x={20} y={170} at={wp(s, 4, 'a half in front')}><span style={{ fontSize: 48, fontWeight: 900, color: R }}>slip 1: half in front</span></Rel>
        <Rel x={20} y={240} at={wp(s, 4, 'only the first piece')}><span style={{ fontSize: 48, fontWeight: 900, color: R }}>slip 2: only one piece</span></Rel>
      </TrapCard>
    </>
  );
};

// ----- variant -----
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 122, width: 1680, height: 220, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={T`\displaystyle\sum_{n=2}^{\infty}\dfrac{8n}{n^4+4}=\dfrac{16}{20}+\dfrac{24}{85}+\cdots`} size={56} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a8 = ease(f, wp(s, 0, 'eight n'), 12);
  const a2 = ease(f, wp(s, 0, 'n equals two'), 12);
  return (
    <>
      <VariantCard start={4} />
      <div style={{ position: 'absolute', left: 260, top: 400, opacity: a8, transform: `translateY(${(1 - a8) * 18}px)` }}>
        <Boxed color={G} bg={GS}><Tex tex={T`8n`} size={72} /></Boxed>
      </div>
      <Note x={470} y={425} at={wp(s, 0, 'eight n')} color={G} weight={900}>new top</Note>
      <div style={{ position: 'absolute', left: 960, top: 400, opacity: a2, transform: `translateY(${(1 - a2) * 18}px)` }}>
        <Boxed color={V} bg={VS}><Tex tex={T`n=2`} size={72} /></Boxed>
      </div>
      <Note x={1260} y={425} at={wp(s, 0, 'n equals two')} color={V} weight={900}>starts here</Note>
      <Note x={960} y={640} at={wp(s, 1, 'new tops')} size={54} color={C.ink} center weight={900}>same bottoms, new top, new start</Note>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(wp(s, 2, 'two terms apart'));
  const p2 = pp(wp(s, 2, 'two terms apart', 0, 14));
  const gold = ease(f, wp(s, 2, 'survive'), 14);
  const a2 = ease(f, wp(s, 1, 'one over two'), 14);
  const a3 = ease(f, wp(s, 1, 'one over five'), 14);
  const a45 = ease(f, at(s, 2), 14);
  return (
    <>
      <Tx x={150} y={125} tex={T`8n=2\times4n`} at={wp(s, 0, 'eight n')} size={56} />
      <Tx x={960} y={122} tex={T`\dfrac{8n}{n^4+4}=2\left(\dfrac{1}{A}-\dfrac{1}{B}\right)`} at={wp(s, 0, 'a two in front')} size={48} />
      <Tile x={TX[0]} y={TY} tag="n = 2" L={L_('2')} R={R_('10')} o={a2} dy={(1 - a2) * 40} lg={gold} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={TX[1]} y={TY} tag="n = 3" L={L_('5')} R={R_('17')} o={a3} dy={(1 - a3) * 40} lg={gold} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <Tile x={TX[2]} y={TY} tag="n = 4" L={L_('10')} R={R_('26')} o={a45} dy={(1 - a45) * 40} lo={fadeOp(p1)} ls={strikeP(p1)} />
      <Tile x={TX[3]} y={TY} tag="n = 5" L={L_('17')} R={R_('37')} o={a45} dy={(1 - a45) * 40} lo={fadeOp(p2)} ls={strikeP(p2)} />
      <Cdots x={CD} y={TY} at={at(s, 2)} />
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[2])} y={TY} dip={UP} p={arcP(p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[3])} y={TY + TH} dip={40} p={arcP(p2)} />
      </Svg>
      <Swap x={150} y={590} items={[[wp(s, 3, 'together'), T`\dfrac{1}{2}+\dfrac{1}{5}`], [wp(s, 3, 'seven over ten'), T`\dfrac{1}{2}+\dfrac{1}{5}=\dfrac{7}{10}`]]} />
      <Swap x={900} y={590} items={[[wp(s, 3, 'double'), T`2\times\dfrac{7}{10}`], [wp(s, 3, 'seven over five'), T`2\times\dfrac{7}{10}=${col(G, T`\dfrac{7}{5}`)}`]]} />
      <Chime at={lineEnd(s, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(wp(s, 1, 'how far'));
  const gold = ease(f, wp(s, 1, 'survive'), 14);
  const Y = 470;
  const o2 = ease(f, at(s, 1), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 122, width: 1680, height: 206, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 6, 14) }}>
        <Note x={40} y={14} at={6} color={V}>Rule 1: add and subtract a square</Note>
        <Tx x={60} y={90} tex={T`n^4+4=(n^2+2)^2-(2n)^2`} at={wp(s, 0, 'add')} size={62} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 350, width: 1680, height: 360, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: o2 }} />
      <Note x={160} y={366} at={at(s, 1)} color={V}>Rule 2: how far apart are the partners?</Note>
      <Tile x={TX[0]} y={Y} L={L_('1')} R={R_('5')} o={o2} lg={gold} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={TX[1]} y={Y} L={L_('2')} R={R_('10')} o={o2} lg={gold} />
      <Tile x={TX[2]} y={Y} L={L_('5')} R={R_('17')} o={o2} lo={fadeOp(p1)} ls={strikeP(p1)} />
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[2])} y={Y + TH} p={arcP(p1)} />
      </Svg>
      <Note x={1260} y={500} at={wp(s, 1, 'how far')} color={C.ink} weight={900}>partners 2 apart</Note>
      <Note x={1260} y={580} at={wp(s, 1, 'survive')} color={G} weight={900}>2 pieces survive</Note>
      <SignOff start={at(s, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-split': Sol1Split,
  'sol1-chain': Sol1Chain,
  'sol2-factor': Sol2Factor,
  'sol2-split': Sol2Split,
  'sol2-finish': Sol2Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the endless sum, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['What’s the', <span style={{ color: C.red }}>Total?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 48, alignItems: 'flex-start' }}>
      <Tex tex={T`\dfrac{1}{5}+\dfrac{2}{20}+\dfrac{3}{85}`} size={66} />
      <Tex tex={T`+\dfrac{4}{260}+\cdots`} size={66} />
    </div>
  </ThumbFrame>
);

export type { Scene };
