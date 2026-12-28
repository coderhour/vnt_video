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

export const SLUG = '2026-12-28-twenty-fractions-near-half';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const V = C.violet;
const R = C.red;
const GS = 'rgba(12,194,129,0.15)';
const VS = 'rgba(123,97,255,0.15)';
const GOLD = '#f5b50a';
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const sub = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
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

/** Absolutely placed KaTeX that fades in at `at` (scene frame) and optionally out at `out`. */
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

/** Maths that changes step by step: shows the latest item whose start frame has passed (fades in once, at the first). */
const Swap: React.FC<{ x: number; y: number; items: [number, string, string?][]; size?: number; out?: number }> = ({ x, y, items, size = 56, out }) => {
  const f = useCurrentFrame();
  let cur = -1;
  items.forEach((it, i) => { if (f >= it[0]) cur = i; });
  if (cur < 0) return null;
  const [, tex, color] = items[cur];
  const o = ease(f, items[0][0], 8) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Text note / tag that fades up. */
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

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode; tall?: boolean }> = ({ color, bg, children, tall }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: tall ? '14px 22px' : '6px 22px', display: 'inline-flex', alignItems: 'center' }}>{children}</div>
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

// ---------- the fraction-card row (intro, asked, thumb) ----------
const CARDS = [
  { tag: 'k = 1', tex: '\\dfrac{1}{3}', w: 150 },
  { tag: 'k = 2', tex: '\\dfrac{2}{21}', w: 170 },
  { tag: 'k = 3', tex: '\\dfrac{3}{91}', w: 170 },
  { tag: '', tex: '\\cdots', w: 110 },
  { tag: 'k = 20', tex: '\\dfrac{20}{160401}', w: 330 },
];
const PLUS = 60;
const CARD_ROW_W = CARDS.reduce((a, c) => a + c.w, 0) + PLUS * 4; // 1170

const CardRow: React.FC<{ x0: number; y: number; wobble?: number; o?: number; h?: number; size?: number; tags?: boolean }> = ({ x0, y, wobble = 99999, o = 1, h = 190, size = 60, tags = true }) => {
  const f = useCurrentFrame();
  let x = x0;
  const out: React.ReactNode[] = [];
  CARDS.forEach((c, i) => {
    const t = f - wobble - i * 9;
    const wob = t > 0 && t < 40 ? Math.sin(t / 2.2) * 6 * (1 - t / 40) : 0;
    const big = i === 4 ? 1 + 0.06 * pulse(f, wobble + 36, wobble + 90) : 1;
    out.push(
      <div key={`c${i}`} style={{ position: 'absolute', left: x, top: y, width: c.w, height: h, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 2) * 0.8 + wob}deg) scale(${big})`, opacity: o * ease(f, 2 + i * 3, 10) }}>
        <Tex tex={c.tex} size={size} />
      </div>,
    );
    if (tags && c.tag) out.push(<div key={`t${i}`} style={{ position: 'absolute', left: x, top: y - 74, width: c.w, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{c.tag}</div>);
    x += c.w;
    if (i < CARDS.length - 1) {
      out.push(<div key={`p${i}`} style={{ position: 'absolute', left: x, top: y + h / 2 - 44, width: PLUS, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>+</div>);
      x += PLUS;
    }
  });
  return <>{out}</>;
};

const Calculator: React.FC<{ x: number; y: number; scale?: number; o?: number; dead?: number }> = ({ x, y, scale = 1, o = 1, dead = 0 }) => {
  const f = useCurrentFrame();
  const lit = f < dead - 12 || (f < dead && f % 3 === 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 300, height: 420, transform: `scale(${scale})`, transformOrigin: 'center', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 38, background: 'linear-gradient(160deg,#c9cfdb,#9ba3b4)', boxShadow: '0 16px 36px rgba(30,40,80,0.22)' }} />
      <div style={{ position: 'absolute', left: 28, top: 30, width: 244, height: 104, borderRadius: 14, background: lit ? '#3a5a4a' : '#23272f', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={110} height={50} viewBox="0 0 110 50">
          <rect x={4} y={6} width={90} height={38} rx={7} fill="none" stroke="#7f8796" strokeWidth={4} />
          <rect x={96} y={18} width={9} height={14} rx={2} fill="#7f8796" />
          <rect x={10} y={12} width={10} height={26} rx={2} fill={R} />
        </svg>
      </div>
      {range(16).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 28 + (i % 4) * 63, top: 168 + Math.floor(i / 4) * 58, width: 52, height: 44, borderRadius: 12, background: i % 4 === 3 ? '#f2a43a' : '#e9ecf3', boxShadow: '0 3px 0 rgba(0,0,0,0.18)' }} />
      ))}
    </div>
  );
};

// ---------- the domino tile ----------
const L_ = (a: string) => `+\\dfrac{1}{${a}}`;
const R_ = (b: string) => `-\\dfrac{1}{${b}}`;

type TileP = {
  x: number; y: number; w?: number; h?: number; fs?: number; tag?: string; L: string; R: string; o?: number; dx?: number; dy?: number;
  lo?: number; ro?: number; ls?: number; rs?: number; lg?: number; rg?: number; rot?: number;
};
const Tile: React.FC<TileP> = ({ x, y, w = 232, h = 160, fs = 48, tag, L, R: Rt, o = 1, dx = 0, dy = 0, lo = 1, ro = 1, ls = 0, rs = 0, lg = 0, rg = 0, rot = 0 }) => {
  if (o <= 0) return null;
  const hw = w / 2;
  const half = (left: boolean, tex: string, op: number, st: number, gd: number) => (
    <div style={{ position: 'absolute', left: left ? 0 : hw, top: 0, width: hw, height: h, background: left ? GS : VS, borderRadius: left ? '16px 0 0 16px' : '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: op }}><Tex tex={tex} size={fs} /></div>
      {st > 0 && <div style={{ position: 'absolute', left: 10, top: h / 2 - 3, width: (hw - 20) * st, height: 7, borderRadius: 4, background: R, transform: 'rotate(-28deg)' }} />}
      {gd > 0 && <div style={{ position: 'absolute', inset: -4, border: `7px solid ${GOLD}`, borderRadius: left ? '18px 0 0 18px' : '0 18px 18px 0', opacity: gd, boxShadow: `0 0 24px ${GOLD}` }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, transformOrigin: 'bottom left' }}>
      {tag && <div style={{ position: 'absolute', left: 0, width: w, top: -72, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted }}>{tag}</div>}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `3px solid ${C.muted}`, boxShadow: '0 5px 14px rgba(30,40,80,0.10)', background: C.card }} />
      {half(true, L, lo, ls, lg)}
      {half(false, Rt, ro, rs, rg)}
      <div style={{ position: 'absolute', left: hw - 2, top: 0, width: 4, height: h, background: C.muted, opacity: 0.6 }} />
    </div>
  );
};

const Arc: React.FC<{ x1: number; x2: number; y: number; p: number; dip?: number }> = ({ x1, x2, y, p, dip = 56 }) => {
  if (p <= 0) return null;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}`;
  return <path d={d} fill="none" stroke={R} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

// domino-row geometry (sol2-chain)
const TX = [260, 506, 752];
const WIDE = 320; // tiles with 3-digit bottoms
const ELL = 996;
const T19 = 1092;
const T20 = 1426;
const TY = 300;
const TH = 160;
const rightC = (x: number, w = 232) => x + w * 0.75;
const leftC = (x: number, w = 232) => x + w * 0.25;

// cancel progress helpers: p = 0..1 over a pair
const arcP = (p: number) => sub(p, 0, 0.4);
const strikeP = (p: number) => sub(p, 0.4, 0.65);
const fadeP = (p: number) => sub(p, 0.65, 1);
const fadeOp = (p: number) => 1 - 0.75 * fadeP(p);
const tipRot = (p: number) => (p > 0 && p < 1 ? 5 * Math.sin(Math.PI * p) : 0);

// ---------- question card (prompt + choices) ----------
const CH_TEX = ['\\dfrac{20}{41}', '\\dfrac{419}{840}', '\\dfrac{210}{421}', '\\dfrac{1}{2}', '\\dfrac{211}{421}'];
const CH_X = (i: number) => 125 + i * 350;

const QPrompt: React.FC<{ start: number; flash?: number }> = ({ start, flash = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 124, width: 980, height: 330, background: C.card, borderRadius: 24, boxShadow: `0 8px 28px rgba(30,40,80,0.10), 0 0 0 ${flash * 8}px rgba(123,97,255,${0.35 * flash})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...fadeUp(f, start, 14), transform: `scale(${1 + 0.02 * flash})` }}>
      <Tex tex={'\\text{What is the value of}'} size={48} />
      <Tex tex={'\\displaystyle\\sum_{k=1}^{20}\\dfrac{k}{k^4+k^2+1}\\,?'} size={58} />
    </div>
  );
};

const QChoices: React.FC<{ y: number; start: number; pul?: number[] }> = ({ y, start, pul = [0, 0, 0, 0, 0] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_TEX.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 154, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `4px solid ${pul[i] > 0 ? V : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start + i * 3, 12), transform: `translateY(${(1 - ease(f, start + i * 3, 12)) * 24}px) scale(${1 + 0.07 * pul[i]})` }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={50} />
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t2 = at(s, 1);
  const died = wf(s, 0, 'died');
  const q = wf(s, 1, 'finish');
  return (
    <>
      <Calculator x={120} y={230} dead={died} />
      <Note x={270} y={160} at={died} center>dead battery</Note>
      <CardRow x0={560} y={360} wobble={t2} />
      <div style={{ position: 'absolute', left: 560, top: 180, opacity: ease(f, wf(s, 0, 'twenty fractions'), 8), transform: `scale(${0.6 + 0.4 * ease(f, wf(s, 0, 'twenty fractions'), 12)})`, transformOrigin: 'left center', background: V, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 48, fontWeight: 900 }}>20 fractions</div>
      <div style={{ position: 'absolute', left: 560 + CARD_ROW_W + 20, top: 400, width: 110, height: 110, borderRadius: '50%', background: V, color: '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, q, 10), transform: `scale(${0.5 + 0.5 * ease(f, q, 12)})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const calc = 1 - ease(f, 0, 8);
  const pa = [wf(s, 4, 'choice a'), wf(s, 4, 'choice b'), wf(s, 5, 'choice c'), wf(s, 5, 'choice d'), wf(s, 6, 'choice e')];
  const pul = pa.map((a) => pulse(f, a, a + 60));
  const termAt = wf(s, 2, 'each');
  const rangeAt = wf(s, 2, 'for k from');
  const firstAt = wf(s, 3, 'one over three');
  const lastAt = wf(s, 3, 'twenty over');
  return (
    <>
      <Calculator x={120} y={230} scale={calc} o={calc} />
      <CardRow x0={560} y={360} o={calc} />
      <QPrompt start={-2} />
      <QChoices y={478} start={-12} pul={pul} />
      <div style={{ position: 'absolute', left: 1150, top: 124, width: 720, height: 330, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, ...fadeUp(f, termAt, 14) }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>general term</div>
        <Tex tex={'\\dfrac{k}{k^4+k^2+1}'} size={52} />
        <div style={{ opacity: ease(f, rangeAt, 12) }}><Tex tex={'k=1,2,\\ldots,20'} size={48} /></div>
      </div>
      <Slot x={300} y={660} at={firstAt}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>first:</div>
        <Tex tex={col(G, '\\dfrac{1}{3}')} size={64} />
      </Slot>
      <Slot x={1000} y={660} at={lastAt}>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>last:</div>
        <Tex tex={col(G, '\\dfrac{20}{160401}')} size={64} />
      </Slot>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = at(s, 1);
  const close = wf(s, 0, 'close to');
  const exact = wf(s, 0, 'exact sum');
  const br = ease(f, close, 16);
  return (
    <>
      <QPrompt start={0} flash={pulse(f, exact, exact + 40)} />
      <QChoices y={478} start={0} />
      <Svg>
        <path d={`M ${CH_X(0)} 642 V 664 H ${CH_X(4) + 330} V 642`} fill="none" stroke={V} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - br} />
      </Svg>
      <Slot x={CH_X(0) + 40} y={690} at={close + 6} out={L1} gap={16}>
        <span style={{ fontSize: 56, fontWeight: 800, color: V }}>all five are close to 1/2</span>
      </Slot>
      <Note x={1270} y={694} at={exact} out={L1} size={52} color={R} weight={900}>exact sum needed</Note>
      <CardRow x0={690} y={688} h={148} size={48} tags={false} wobble={wf(s, 1, 'shortcut')} o={ease(f, L1 + 8, 14)} />
      <Note x={190} y={718} at={wf(s, 1, 'shortcut')} size={64} color={G} weight={900}>shortcut?</Note>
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
      <QChoices y={684} start={0} />
      <Countdown scene={scene} seconds={5} x={1500} y={420} tick={TICK} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ----- Solution 1: the list -----
const Sol1List: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const RY = [200, 385, 570];
  const hdr = ease(f, 0, 14);
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, opacity: hdr, fontSize: 48, fontWeight: 800, color: C.muted }}>
        <span style={{ position: 'absolute', left: 0 }}>k</span>
        <span style={{ position: 'absolute', left: 130 }}>term</span>
        <span style={{ position: 'absolute', left: 850 }}>running total</span>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 188, width: 1620 * hdr, height: 4, background: C.line }} />
      {RY.map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: y + 174, width: 1620 * hdr, height: 3, background: C.line }} />
      ))}
      <Note x={150} y={RY[0] + 40} at={w(1, 'when k is one')} size={56} color={C.ink} weight={900}>1</Note>
      <Note x={150} y={RY[1] + 40} at={w(2, 'when k is two')} size={56} color={C.ink} weight={900}>2</Note>
      <Note x={150} y={RY[2] + 40} at={w(4, 'when k is three')} size={56} color={C.ink} weight={900}>3</Note>
      <Swap x={280} y={RY[0] + 10} items={[
        [w(1, 'over'), '\\dfrac{1}{1+1+1}'],
        [w(1, "that's"), '\\dfrac{1}{1+1+1}=\\dfrac{1}{3}'],
      ]} />
      <Swap x={280} y={RY[1] + 10} items={[
        [w(2, 'over'), '\\dfrac{2}{16+4+1}'],
        [w(2, "that's"), '\\dfrac{2}{16+4+1}=\\dfrac{2}{21}'],
      ]} />
      <Swap x={280} y={RY[2] + 10} items={[
        [w(4, 'over'), '\\dfrac{3}{81+9+1}'],
        [w(4, "that's"), '\\dfrac{3}{81+9+1}=\\dfrac{3}{91}'],
      ]} />
      <Tx x={1000} y={RY[0] + 10} tex={'\\dfrac{1}{3}'} at={w(1, 'three', 0, 0, 0)} size={56} />
      <Swap x={1000} y={RY[1] + 10} items={[
        [w(3, 'seven'), '\\dfrac{1}{3}=\\dfrac{7}{21}'],
        [w(3, 'add two'), '\\dfrac{7}{21}+\\dfrac{2}{21}'],
        [w(3, 'nine'), '\\dfrac{7}{21}+\\dfrac{2}{21}=\\dfrac{9}{21}'],
        [w(3, 'three over seven', 0), '\\dfrac{7}{21}+\\dfrac{2}{21}=\\dfrac{9}{21}=' + col(G, '\\dfrac{3}{7}')],
      ]} />
      <Swap x={1000} y={RY[2] + 10} items={[
        [w(5, 'thirty-nine'), '\\dfrac{3}{7}=\\dfrac{39}{91}'],
        [w(5, 'add three'), '\\dfrac{39}{91}+\\dfrac{3}{91}'],
        [w(5, 'forty-two'), '\\dfrac{39}{91}+\\dfrac{3}{91}=\\dfrac{42}{91}'],
        [w(5, 'six over'), '\\dfrac{39}{91}+\\dfrac{3}{91}=\\dfrac{42}{91}=' + col(G, '\\dfrac{6}{13}')],
      ]} />
    </>
  );
};

const TriDots: React.FC<{ x: number; y: number; k: number; at: number; sp?: number; r?: number }> = ({ x, y, k, at: a, sp = 36, r = 12 }) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      {range(k).flatMap((j) => range(j + 1).map((i) => {
        const p = ease(f, a + j * 6 + i * 2, 8);
        return <circle key={`${j}-${i}`} cx={x + (i - j / 2) * sp} cy={y + j * sp} r={r * p} fill={G} />;
      }))}
    </Svg>
  );
};

const Sol1Pattern: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const RY = [130, 290, 450];
  const top = [1, 3, 6];
  const bot = [3, 7, 13];
  const topAt = [w(0, 'one', 0, 0, 0), w(0, 'three'), w(0, 'six')];
  const botAt = [w(1, 'three'), w(1, 'seven'), w(1, 'thirteen')];
  const sums = ['1', '1+2=3', '1+2+3=6'];
  const sumAt = [w(0, 'one', 0, 0, 1), w(0, 'then one plus two'), w(0, 'then one plus two plus three', 0, 0, 0)];
  const eqs = ['3=2\\cdot1+1', '7=2\\cdot3+1', '13=2\\cdot6+1'];
  const L3 = at(s, 3);
  const dashEnd = w(3, 'ten over', 0);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L3, 14) }}>
        {top.map((t, i) => (
          <React.Fragment key={i}>
            <Note x={150} y={RY[i] + 40} at={4 + i * 10} size={48} color={C.muted}>{`k = ${i + 1}`}</Note>
            <Swap x={400} y={RY[i]} items={[
              [4 + i * 10, `\\dfrac{${t}}{${bot[i]}}`],
              [topAt[i], `\\dfrac{${col(G, String(t))}}{${bot[i]}}`],
              [botAt[i], `\\dfrac{${col(G, String(t))}}{${col(V, String(bot[i]))}}`],
            ]} size={52} />
            <TriDots x={700} y={RY[i] + 30} k={i + 1} at={w(0, 'triangle') + i * 14} />
            <Tx x={800} y={RY[i] + 36} tex={sums[i]} at={sumAt[i]} size={52} />
            <Tx x={1400} y={RY[i] + 36} tex={eqs[i]} at={botAt[i]} size={52} color={V} />
          </React.Fragment>
        ))}
      </div>
      {/* k = 4 prediction */}
      <Note x={150} y={658} at={w(2, 'test')} size={48} color={C.muted}>k = 4</Note>
      <TriDots x={700} y={640} k={4} at={w(2, 'next triangle')} sp={34} r={11} />
      <Tx x={800} y={655} tex={'1+2+3+4=10'} at={w(2, 'ten')} size={52} />
      <Slot x={390} y={607} at={w(2, 'expect')} gap={20}>
        <div style={{ border: `4px dashed ${V}`, borderRadius: 18, padding: '14px 20px', background: f >= dashEnd + 12 ? GS : 'transparent' }}>
          <Tex tex={'\\dfrac{10}{21}'} size={56} />
        </div>
        {f < dashEnd + 12 ? <span style={{ fontSize: 70, fontWeight: 900, color: V }}>?</span> : null}
      </Slot>
      <Tx x={1400} y={655} tex={'2\\cdot10+1=21'} at={w(2, 'over')} size={52} color={V} />
      <GreenCheck x={545} y={662} at={dashEnd + 12} size={60} />
      <Swap x={150} y={220} size={56} items={[
        [w(3, 'four over'), '\\dfrac{6}{13}+\\dfrac{4}{273}'],
        [w(3, 'add'), '\\dfrac{6}{13}+\\dfrac{4}{273}=\\dfrac{126}{273}+\\dfrac{4}{273}'],
        [w(3, 'add', 0, 40), '\\dfrac{6}{13}+\\dfrac{4}{273}=\\dfrac{126}{273}+\\dfrac{4}{273}=\\dfrac{130}{273}'],
        [dashEnd, '\\dfrac{6}{13}+\\dfrac{4}{273}=\\dfrac{126}{273}+\\dfrac{4}{273}=\\dfrac{130}{273}=' + col(G, '\\dfrac{10}{21}')],
      ]} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const pairs = range(10).map((i) => [i + 1, 20 - i]);
  const pairsAt = w(0, 'pairs');
  const choose = w(2, 'choice c');
  return (
    <>
      <Tx x={960} y={70} center tex={'1+2+\\cdots+20'} at={w(0, 'add', 0, 0, 0)} size={60} />
      {pairs.map(([a, b], i) => {
        const st = w(0, 'one plus two') + i * 6;
        const o = ease(f, st, 10);
        const sumO = ease(f, pairsAt + i * 3, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: 85 + (i % 5) * 350, top: 170 + Math.floor(i / 5) * 130, width: 338, height: 110, borderRadius: 18, background: VS, border: `3px solid ${V}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, whiteSpace: 'nowrap' }}>
            <div style={{ flexShrink: 0 }}><Tex tex={`${a}+${b}`} size={48} /></div>
            <div style={{ opacity: sumO, flexShrink: 0 }}><Tex tex={'=21'} size={48} color={V} /></div>
          </div>
        );
      })}
      <Tx x={960} y={440} center tex={'10\\times21=210'} at={w(0, 'two hundred ten')} size={62} />
      <Swap x={150} y={560} size={58} items={[
        [w(1, 'double'), '2\\times210'],
        [w(1, 'four hundred twenty'), '2\\times210=420'],
      ]} />
      <Tx x={750} y={560} tex={'420+1=421'} at={w(1, 'four hundred twenty-one')} size={58} />
      <Note x={1230} y={570} at={w(1, 'add one')} size={48}>+1 for the bottom</Note>
      <Tx x={110} y={680} tex={col(G, '\\dfrac{210}{421}')} at={w(2, 'two hundred ten')} size={64} />
      {CH_TEX.map((t, i) => {
        const win = i === 2;
        const on = win && f >= choose;
        return (
          <div key={i} style={{ position: 'absolute', left: 520 + i * 260, top: 690, width: 250, height: 150, boxSizing: 'border-box', borderRadius: 16, background: on ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${on ? G : 'transparent'}`, boxShadow: '0 4px 12px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: ease(f, w(2, 'so'), 12) }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} />
          </div>
        );
      })}
      <GreenCheck x={520 + 2 * 260 + 215} y={664} at={choose} size={56} />
      <Chime at={lineEnd(s, 2)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2Factor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const out4 = at(s, 4) - 4;
  const move = ease(f, out4 + 12, 18);
  const rowY = 505 + (130 - 505) * move;
  const fin = w(3, 'all squared');
  return (
    <>
      <Tx x={260} y={136} tex={col(V, '\\boxed{k^4+k^2+1}')} at={w(0, 'see')} out={out4} size={64} />
      <Note x={760} y={160} at={w(0, 'why')} out={out4} color={V} size={56}>why?</Note>
      <Tx x={260} y={278} tex={'(k^2+1)^2'} at={w(1, 'all squared')} out={out4} size={64} />
      <Swap x={260} y={278} out={out4} size={64} items={[
        [w(2, 'plus'), '(k^2+1)^2=k^4+2k^2+1'],
        [w(2, 'one k squared too many'), '(k^2+1)^2=k^4+k^2+' + col(R, 'k^2') + '+1'],
      ]} />
      <Swap x={260} y={392} out={out4} size={64} items={[
        [w(3, 'add'), 'k^4+k^2+1' + col(G, '+k^2')],
        [w(3, 'take it away'), 'k^4+k^2+1' + col(G, '+k^2') + col(R, '-k^2')],
      ]} />
      <Tx x={260} y={rowY} tex={'k^4+k^2+1=(k^2+1)^2-k^2'} at={fin} size={64} />
      <div style={{ position: 'absolute', left: 260, top: 250, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 30px', opacity: ease(f, w(4, 'p squared'), 14) }}>
        <Tex tex={'p^2-q^2=(p-q)(p+q)'} size={56} color={C.muted} />
      </div>
      <Tx x={260} y={370} tex={'p=k^2+1,\\quad q=k'} at={w(4, 'p squared', 0, 70)} size={56} color={C.muted} />
      <Slot x={260} y={500} at={w(5, 'k squared minus')} gap={16}>
        <Tex tex={'k^4+k^2+1='} size={60} />
        <Boxed color={G} bg={GS}><Tex tex={'(k^2-k+1)'} size={60} /></Boxed>
        <Boxed color={V} bg={VS}><Tex tex={'(k^2+k+1)'} size={60} /></Boxed>
      </Slot>
      <Tx x={260} y={640} tex={'k=2:\\;\\;4-2+1=3'} at={w(6, 'three', 0, 0, 0)} size={56} />
      <Tx x={1020} y={640} tex={'4+2+1=7'} at={w(6, 'seven', 0, 0, 0)} size={56} />
      <Check x={260} y={745} start={w(6, 'three times seven')}><Tex tex={'3\\times7=21=16+4+1'} size={56} /></Check>
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const out2 = at(s, 2);
  const slide = ease(f, out2, 20);
  const idY = 485 + (128 - 485) * slide;
  const half = ease(f, w(2, 'half'), 14);
  return (
    <>
      <Slot x={160} y={130} at={w(0, 'call')} out={out2}>
        <Boxed color={G} bg={GS}><Tex tex={'A=k^2-k+1'} size={54} /></Boxed>
        <div style={{ width: 80 }} />
        <Boxed color={V} bg={VS}><Tex tex={'B=k^2+k+1'} size={54} /></Boxed>
      </Slot>
      <Tx x={160} y={326} tex={'B-A=2k'} at={w(0, 'gap')} out={out2} size={62} />
      <Note x={570} y={337} at={w(0, 'double')} out={out2} size={48}>= 2 × the top of</Note>
      <Tx x={1000} y={262} tex={'\\dfrac{' + col(G, '\\boxed{k}') + '}{k^4+k^2+1}'} at={w(0, 'top')} out={out2} size={60} />
      <Tx x={160} y={idY} tex={'\\dfrac{1}{A}-\\dfrac{1}{B}=\\dfrac{B-A}{AB}=\\dfrac{2k}{k^4+k^2+1}'} at={w(1, 'one over a')} size={50} />
      <Tx x={160} y={276} tex={'\\dfrac{k}{k^4+k^2+1}=' + col(V, '\\dfrac{1}{2}') + '\\left(\\dfrac{1}{A}-\\dfrac{1}{B}\\right)'} at={w(2, 'half')} size={56} />
      <Swap x={160} y={456} size={56} items={[
        [w(3, 'half'), '\\dfrac{1}{2}\\left(\\phantom{\\dfrac{1}{1}}-\\phantom{\\dfrac{1}{3}}\\right)'],
        [w(3, 'one over one'), '\\dfrac{1}{2}\\left(\\dfrac{1}{1}-\\phantom{\\dfrac{1}{3}}\\right)'],
        [w(3, 'one over three'), '\\dfrac{1}{2}\\left(\\dfrac{1}{1}-\\dfrac{1}{3}\\right)'],
        [w(3, 'we get'), '\\dfrac{1}{2}\\left(\\dfrac{1}{1}-\\dfrac{1}{3}\\right)=\\dfrac{1}{2}\\cdot\\dfrac{2}{3}'],
        [w(3, 'one over three', 0, 0, 1), '\\dfrac{1}{2}\\left(\\dfrac{1}{1}-\\dfrac{1}{3}\\right)=\\dfrac{1}{2}\\cdot\\dfrac{2}{3}=' + col(G, '\\dfrac{1}{3}')],
      ]} />
      <Swap x={160} y={640} size={56} items={[
        [w(4, 'half'), '\\dfrac{1}{2}\\left(\\phantom{\\dfrac{1}{3}}-\\phantom{\\dfrac{1}{7}}\\right)'],
        [w(4, 'one over three'), '\\dfrac{1}{2}\\left(\\dfrac{1}{3}-\\phantom{\\dfrac{1}{7}}\\right)'],
        [w(4, 'seven'), '\\dfrac{1}{2}\\left(\\dfrac{1}{3}-\\dfrac{1}{7}\\right)'],
        [w(4, 'we get'), '\\dfrac{1}{2}\\left(\\dfrac{1}{3}-\\dfrac{1}{7}\\right)=\\dfrac{1}{2}\\cdot\\dfrac{4}{21}'],
        [w(4, 'two over twenty-one'), '\\dfrac{1}{2}\\left(\\dfrac{1}{3}-\\dfrac{1}{7}\\right)=\\dfrac{1}{2}\\cdot\\dfrac{4}{21}=' + col(G, '\\dfrac{2}{21}')],
      ]} />
    </>
  );
};

const Sol2Chain: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const pp = (start: number) => sub(f, start, start + 40);
  const L2 = at(s, 2);
  const canc = w(2, 'cancels');
  const st = { p1: pp(w(0, 'meets')), p2: pp(canc), p3a: pp(canc + 16), p3b: pp(canc + 32), p4: pp(canc + 48) };
  const goldL = ease(f, w(2, 'first piece'), 14);
  const goldR = ease(f, w(2, 'very last'), 14);
  const t1 = ease(f, 8, 14);
  const t2 = ease(f, 24, 14);
  const t3 = ease(f, L2 + 4, 14);
  const e = ease(f, L2 + 10, 14);
  const t19 = ease(f, L2 + 16, 14);
  const t20 = ease(f, L2 + 22, 14);
  const front = ease(f, w(0, 'half'), 14);
  const arcY = TY + TH;
  const b3 = at(s, 3);
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: TY + 12, opacity: front }}><Tex tex={'\\dfrac12\\times'} size={48} /></div>
      <Svg>
        <path d={`M 245 ${TY - 10} H 225 V ${TY + TH + 10} H 245`} fill="none" stroke={C.ink} strokeWidth={6} opacity={front} />
        <path d={`M 1775 ${TY - 10} H 1795 V ${TY + TH + 10} H 1775`} fill="none" stroke={C.ink} strokeWidth={6} opacity={front} />
      </Svg>
      <Tile x={TX[0]} y={TY} tag="k = 1" L={L_('1')} R={R_('3')} o={t1} lg={goldL} ro={fadeOp(st.p1)} rs={strikeP(st.p1)} rot={tipRot(st.p1)} />
      <Tile x={TX[1]} y={TY} tag="k = 2" L={L_('3')} R={R_('7')} o={t2} lo={fadeOp(st.p1)} ls={strikeP(st.p1)} ro={fadeOp(st.p2)} rs={strikeP(st.p2)} rot={tipRot(st.p2)} />
      <Tile x={TX[2]} y={TY} tag="k = 3" L={L_('7')} R={R_('13')} o={t3} dy={(1 - t3) * 50} lo={fadeOp(st.p2)} ls={strikeP(st.p2)} ro={fadeOp(st.p3a)} rs={strikeP(st.p3a)} rot={tipRot(st.p3a)} />
      <div style={{ position: 'absolute', left: ELL, top: TY + 30, width: 80, textAlign: 'center', opacity: e }}><Tex tex={'\\cdots'} size={60} /></div>
      <Tile w={WIDE} x={T19} y={TY} tag="k = 19" L={L_('343')} R={R_('381')} o={t19} dy={(1 - t19) * 50} lo={fadeOp(st.p3b)} ls={strikeP(st.p3b)} ro={fadeOp(st.p4)} rs={strikeP(st.p4)} rot={tipRot(st.p4)} />
      <Tile w={WIDE} x={T20} y={TY} tag="k = 20" L={L_('381')} R={R_('421')} o={t20} dx={(1 - t20) * 120} lo={fadeOp(st.p4)} ls={strikeP(st.p4)} rg={goldR} />
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[1])} y={arcY} p={arcP(st.p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[2])} y={arcY} p={arcP(st.p2)} />
        <Arc x1={rightC(TX[2])} x2={ELL + 40} y={arcY} p={arcP(st.p3a)} dip={34} />
        <Arc x1={ELL + 40} x2={leftC(T19, WIDE)} y={arcY} p={arcP(st.p3b)} dip={34} />
        <Arc x1={rightC(T19, WIDE)} x2={leftC(T20, WIDE)} y={arcY} p={arcP(st.p4)} />
      </Svg>
      <Note x={ELL + 40} y={TY + 204} at={canc} size={48} color={R} center>all cancel</Note>
      <Tx x={260} y={575} tex={'\\text{next }A=(k+1)^2-(k+1)+1'} at={w(1, 'put')} out={b3} size={52} />
      <Tx x={260} y={648} tex={'=k^2+2k+1-k-1+1=k^2+k+1=B'} at={w(1, 'you get')} out={b3} size={52} />
      <Note x={260} y={735} at={w(1, 'you get')} out={b3} size={52} color={V}>next A = this B</Note>
      <Swap x={260} y={575} size={56} items={[
        [w(3, 'four hundred'), 'B_{20}=400+20+1'],
        [w(3, "that's"), 'B_{20}=400+20+1=421'],
      ]} />
      <Swap x={260} y={682} size={54} items={[
        [w(4, 'one minus'), '1-\\dfrac{1}{421}'],
        [w(4, 'four hundred twenty over'), '1-\\dfrac{1}{421}=\\dfrac{420}{421}'],
      ]} />
      <Slot x={900} y={664} at={w(4, 'half')}>
        <Boxed color={G} bg={GS} tall>
          <Tex tex={'\\dfrac{1}{2}\\cdot\\dfrac{420}{421}' + (f >= w(4, 'two hundred ten') ? '=\\dfrac{210}{421}' : '')} size={54} />
        </Boxed>
      </Slot>
      <Slot x={440} y={125} at={at(s, 5)}>
        <div style={{ background: V, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 48, fontWeight: 900 }}>bottom factors + gap = number × top → split</div>
      </Slot>
      <Chime at={lineEnd(s, 4)} />
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; letter: string; at: number; children: React.ReactNode; head: string }> = ({ x, y, letter, at: a, children, head }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 355, borderRadius: 22, background: C.card, border: `4px solid ${R}`, boxShadow: '0 8px 22px rgba(239,67,67,0.14)', opacity: o, transform: `translateY(${(1 - o) * 26}px)` }}>
      <div style={{ position: 'absolute', left: 18, top: 20, width: 66, height: 66, borderRadius: '50%', background: R, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 100, top: 20, fontSize: 48, fontWeight: 900, color: C.ink }}>{head}</div>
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

const TOT = [
  { t: '\\dfrac{1}{3}', v: 1 / 3 },
  { t: '\\dfrac{3}{7}', v: 3 / 7 },
  { t: '\\dfrac{6}{13}', v: 6 / 13 },
  { t: '\\dfrac{10}{21}', v: 10 / 21 },
];

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const X0 = 80, X1 = 1000, Y0 = 122, Y1 = 488;
  const dotY = (v: number) => 94 + (0.5 - v) * 600;
  return (
    <>
      <TrapCard x={X0} y={Y0} letter="B" at={at(s, 0)} head="419/840">
        <Rel x={24} y={92} at={w(0, 'uses')}><Tex tex={'\\dfrac{1}{2}\\left(1-\\dfrac{1}{' + col(R, '420') + '}\\right)=\\dfrac{419}{840}'} size={48} /></Rel>
        <Rel x={24} y={255} at={w(0, 'twenty squared')}><Tex tex={'20^2+20=420'} size={48} /></Rel>
        <Rel x={440} y={250} at={w(0, 'forgets')}><Tex tex={col(G, '+1')} size={48} /><span style={{ fontSize: 48, fontWeight: 800, color: G }}>missing</span></Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y0} letter="D" at={at(s, 1)} head="1/2">
        <svg width={840} height={355} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={40} y1={94} x2={800} y2={94} stroke={C.muted} strokeWidth={4} strokeDasharray="14 10" />
          {TOT.map((d, i) => (
            <circle key={i} cx={120 + i * 150} cy={dotY(d.v)} r={9 * ease(f, w(1, 'creep') + i * 14, 10)} fill={G} />
          ))}
        </svg>
        {TOT.map((d, i) => (
          <Rel key={i} x={60 + i * 150} y={212} at={w(1, 'creep') + i * 14}><div style={{ width: 120, textAlign: 'center' }}><Tex tex={d.t} size={48} /></div></Rel>
        ))}
        <Rel x={690} y={240} at={w(1, 'creep') + 60}><Tex tex={'\\cdots'} size={56} /></Rel>
      </TrapCard>
      <TrapCard x={X0} y={Y1} letter="E" at={at(s, 2)} head="211/421">
        <Rel x={24} y={92} at={w(2, 'adding')}><Tex tex={'\\dfrac{1}{2}\\left(1' + col(R, '+') + '\\dfrac{1}{421}\\right)=\\dfrac{211}{421}'} size={48} /></Rel>
        <Rel x={24} y={250} at={w(2, 'minus')}>
          <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>last piece:</span>
          <Tex tex={col(G, '-1/421')} size={48} />
        </Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y1} letter="A" at={at(s, 3)} head="20/41">
        <Rel x={24} y={96} at={w(3, 'using')}><Tex tex={'\\dfrac{' + col(R, '20') + '}{2\\cdot20+1}=\\dfrac{20}{41}'} size={48} /></Rel>
        <Rel x={24} y={250} at={w(3, 'one plus two')}><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>top:</span><Tex tex={col(G, '1+2+\\cdots+20=210')} size={48} /></Rel>
      </TrapCard>
    </>
  );
};

// ----- variant -----
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 520, top: 120, width: 880, height: 270, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={'\\displaystyle\\sum_{k=1}^{10}\\dfrac{2k}{k^4+k^2+1}'} size={64} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const dbl = w(1, 'doubled');
  return (
    <>
      <VariantCard start={4} />
      <Tx x={300} y={418} tex={'\\dfrac{2k}{k^4+k^2+1},\\quad k=1,\\ldots,10'} at={w(0, 'two k')} size={64} />
      <Tx x={200} y={620} tex={col('#a4abb9', '\\dfrac{k}{k^4+k^2+1}')} at={w(1, 'same')} size={56} />
      <Note x={650} y={655} at={w(1, 'same')} size={48}>before</Note>
      <Note x={880} y={650} at={w(1, 'every top')} size={56}>→</Note>
      <Tx x={1000} y={620} tex={'\\dfrac{' + col(G, '\\boxed{2k}') + '}{k^4+k^2+1}'} at={w(1, 'every top')} size={56} />
      <div style={{ position: 'absolute', left: 1400, top: 655, background: G, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 48, fontWeight: 900, opacity: ease(f, dbl, 10), transform: `scale(${0.6 + 0.4 * ease(f, dbl, 12)})` }}>doubled</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const vx = [160, 406];
  const e10 = 652;
  const t10 = 746;
  const Y = 525;
  const pp = (start: number) => sub(f, start, start + 40);
  const dom = w(2, 'dominoes');
  const p1 = pp(dom + 20);
  const p2 = pp(dom + 40);
  const p3 = pp(dom + 60);
  const gold = ease(f, w(2, 'we get'), 14);
  const tOn = ease(f, dom - 12, 14);
  const lastB = f >= w(3, 'eleven') ? '111' : 'B_{10}';
  return (
    <>
      <Tx x={160} y={145} tex={'B-A=2k'} at={w(0, 'two k')} size={60} />
      <Note x={560} y={155} at={w(0, 'exactly')} size={48}>= the top of</Note>
      <Tx x={890} y={82} tex={'\\dfrac{' + col(G, '\\boxed{2k}') + '}{k^4+k^2+1}'} at={w(0, 'our top')} size={60} />
      <Tx x={160} y={285} tex={'\\dfrac{2k}{k^4+k^2+1}=\\dfrac{1}{A}-\\dfrac{1}{B}'} at={w(1, 'one over a')} size={56} />
      <Tile x={vx[0]} y={Y} tag="k = 1" L={L_('1')} R={R_('3')} o={tOn} lg={gold} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={vx[1]} y={Y} tag="k = 2" L={L_('3')} R={R_('7')} o={tOn} lo={fadeOp(p1)} ls={strikeP(p1)} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <div style={{ position: 'absolute', left: e10, top: Y + 30, width: 80, textAlign: 'center', opacity: tOn }}><Tex tex={'\\cdots'} size={60} /></div>
      <Tile w={WIDE} x={t10} y={Y} tag="k = 10" L={L_('91')} R={R_(lastB)} o={tOn} lo={fadeOp(p3)} ls={strikeP(p3)} rg={gold} />
      <Svg>
        <Arc x1={rightC(vx[0])} x2={leftC(vx[1])} y={Y + TH} p={arcP(p1)} />
        <Arc x1={rightC(vx[1])} x2={e10 + 40} y={Y + TH} p={arcP(p2)} dip={34} />
        <Arc x1={e10 + 40} x2={leftC(t10, WIDE)} y={Y + TH} p={arcP(p3)} dip={34} />
      </Svg>
      <Swap x={160} y={755} size={56} items={[
        [w(3, 'one hundred'), 'B_{10}=100+10+1'],
        [w(3, 'one hundred eleven'), 'B_{10}=100+10+1=111'],
      ]} />
      <Slot x={1200} y={518} at={w(4, 'one hundred ten')}>
        <Boxed color={G} bg={GS} tall><Tex tex={'1-\\dfrac{1}{111}=\\dfrac{110}{111}'} size={52} /></Boxed>
      </Slot>
      <Chime at={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, off = 0, nth = 0) => wf(s, i, p, skip, off, nth);
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(w(1, 'pieces'));
  const p2 = pp(w(1, 'pieces', 0, 24));
  const Y = 500;
  const o2 = ease(f, at(s, 1), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 124, width: 1680, height: 206, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 6, 14) }}>
        <Note x={40} y={14} at={6} size={48} color={V}>Rule 1: add and subtract a square</Note>
        <Tx x={60} y={86} tex={'k^4+k^2+1=(k^2+1)^2-k^2'} at={w(0, 'add')} size={62} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 350, width: 1680, height: 480, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: o2 }} />
      <Note x={160} y={362} at={at(s, 1)} size={48} color={V}>Rule 2: each B is the next A</Note>
      <div style={{ position: 'absolute', left: 134, top: Y + 12, opacity: o2 }}><Tex tex={'\\dfrac12\\times'} size={48} /></div>
      <Tile x={TX[0]} y={Y} tag="k = 1" L={L_('1')} R={R_('3')} o={o2} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={TX[1]} y={Y} tag="k = 2" L={L_('3')} R={R_('7')} o={o2} lo={fadeOp(p1)} ls={strikeP(p1)} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <Tile x={TX[2]} y={Y} tag="k = 3" L={L_('7')} R={R_('13')} o={o2} lo={fadeOp(p2)} ls={strikeP(p2)} />
      <div style={{ position: 'absolute', left: ELL, top: Y + 30, opacity: o2 }}><Tex tex={'\\cdots'} size={60} /></div>
      <Svg>
        <path d={`M 250 ${Y - 10} H 236 V ${Y + TH + 10} H 250 M 1096 ${Y - 10} H 1110 V ${Y + TH + 10} H 1096`} fill="none" stroke={C.ink} strokeWidth={6} opacity={o2} />
        <Arc x1={rightC(TX[0])} x2={leftC(TX[1])} y={Y + TH} p={arcP(p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[2])} y={Y + TH} p={arcP(p2)} />
      </Svg>
      <Note x={1170} y={530} at={w(1, 'each b')} size={48} color={C.ink} weight={900}>each B = the next A</Note>
      <Note x={1170} y={610} at={w(1, 'pieces')} size={48} color={G} weight={900}>pieces cancel</Note>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-pattern': Sol1Pattern,
  'sol1-answer': Sol1Answer,
  'sol2-factor': Sol2Factor,
  'sol2-split': Sol2Split,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the fraction cards, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Dead', <span style={{ color: C.red }}>Calculator!</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <Tex tex={'\\dfrac{1}{3}+\\dfrac{2}{21}+\\dfrac{3}{91}'} size={80} />
      <Tex tex={'+\\cdots+\\dfrac{20}{160401}\\;' + col(V, '=\\,\\mathbf{?}')} size={80} />
    </div>
  </ThumbFrame>
);

export type { Scene };
