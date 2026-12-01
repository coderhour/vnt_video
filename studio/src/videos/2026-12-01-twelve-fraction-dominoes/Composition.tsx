import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-twelve-fraction-dominoes';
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

// ---------- small building blocks ----------

/** Absolutely placed KaTeX that fades in at `at` (scene frame) and optionally out at `out`. */
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean; dy?: number; w?: number }> = ({
  x, y, tex, at: a, out, size = 56, color, center, dy = 0,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths that changes step by step: shows the latest item whose start frame has passed. */
const Swap: React.FC<{ x: number; y: number; items: [number, string, string?][]; size?: number }> = ({ x, y, items, size = 56 }) => {
  const f = useCurrentFrame();
  let cur = -1;
  items.forEach((it, i) => { if (f >= it[0]) cur = i; });
  if (cur < 0) return null;
  const [a, tex, color] = items[cur];
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, a, 8) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Text note / tag that fades up. */
const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean; weight?: number }> = ({
  x, y, at: a, out, size = 40, color = C.muted, children, center, weight = 800,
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

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode; o?: number }> = ({ color, bg, children, o = 1 }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '6px 22px', opacity: o, display: 'inline-flex', alignItems: 'center' }}>{children}</div>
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

// ---------- the fraction-card row (intro, thumb) ----------
const CARDS = [
  { tag: 'n = 1', tex: '\\dfrac{4}{5}', w: 150 },
  { tag: 'n = 2', tex: '\\dfrac{8}{65}', w: 170 },
  { tag: 'n = 3', tex: '\\dfrac{12}{325}', w: 210 },
  { tag: '', tex: '\\cdots', w: 110 },
  { tag: 'n = 12', tex: '\\dfrac{48}{82945}', w: 290 },
];
const PLUS = 56;

const CardRow: React.FC<{ x0: number; y: number; wobble?: number; o?: number }> = ({ x0, y, wobble = 99999, o = 1 }) => {
  const f = useCurrentFrame();
  let x = x0;
  const out: React.ReactNode[] = [];
  CARDS.forEach((c, i) => {
    const t = f - wobble - i * 9;
    const wob = t > 0 && t < 40 ? Math.sin(t / 2.2) * 6 * (1 - t / 40) : 0;
    const big = i === 4 ? 1 + 0.06 * pulse(f, wobble + 36, wobble + 90) : 1;
    out.push(
      <div key={`c${i}`} style={{ position: 'absolute', left: x, top: y, width: c.w, height: 140, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${(i - 2) * 0.8 + wob}deg) scale(${big})`, opacity: o * ease(f, 2 + i * 3, 10) }}>
        <Tex tex={c.tex} size={60} />
      </div>,
    );
    if (c.tag) out.push(<div key={`t${i}`} style={{ position: 'absolute', left: x, top: y - 50, width: c.w, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: o }}>{c.tag}</div>);
    x += c.w;
    if (i < CARDS.length - 1) {
      out.push(<div key={`p${i}`} style={{ position: 'absolute', left: x, top: y + 30, width: PLUS, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.muted, opacity: o }}>+</div>);
      x += PLUS;
    }
  });
  return <>{out}<div style={{ display: 'none' }}>{x}</div></>;
};
const CARD_ROW_END = 480 + CARDS.reduce((a, c) => a + c.w, 0) + PLUS * 4;

const Calculator: React.FC<{ x: number; y: number; scale?: number; o?: number }> = ({ x, y, scale = 1, o = 1 }) => {
  const f = useCurrentFrame();
  const lit = f < 4 && f % 2 === 0;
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
  lo?: number; ro?: number; ls?: number; rs?: number; lg?: number; rg?: number; rot?: number; dashed?: boolean; ghost?: string;
};
const Tile: React.FC<TileP> = ({ x, y, w = 300, h = 140, fs = 52, tag, L, R: Rt, o = 1, dx = 0, dy = 0, lo = 1, ro = 1, ls = 0, rs = 0, lg = 0, rg = 0, rot = 0, dashed, ghost }) => {
  if (o <= 0) return null;
  const hw = w / 2;
  const half = (left: boolean, tex: string, op: number, st: number, gd: number) => (
    <div style={{ position: 'absolute', left: left ? 0 : hw, top: 0, width: hw, height: h, background: ghost ? 'transparent' : left ? GS : VS, borderRadius: left ? '16px 0 0 16px' : '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: op, display: ghost ? 'none' : 'block' }}><Tex tex={tex} size={fs} /></div>
      {st > 0 && <div style={{ position: 'absolute', left: 14, top: h / 2 - 3, width: (hw - 28) * st, height: 7, borderRadius: 4, background: R }} />}
      {gd > 0 && <div style={{ position: 'absolute', inset: -4, border: `7px solid ${GOLD}`, borderRadius: left ? '18px 0 0 18px' : '0 18px 18px 0', opacity: gd, boxShadow: `0 0 24px ${GOLD}` }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`, transformOrigin: 'bottom left' }}>
      {tag && <div style={{ position: 'absolute', left: 0, width: w, top: -50, textAlign: 'center', fontSize: 38, fontWeight: 800, color: C.muted }}>{tag}</div>}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `3px ${dashed ? 'dashed' : 'solid'} ${dashed ? C.red : C.muted}`, boxShadow: dashed ? 'none' : '0 5px 14px rgba(30,40,80,0.10)', background: dashed ? 'transparent' : C.card }} />
      {half(true, L, lo, ls, lg)}
      {half(false, Rt, ro, rs, rg)}
      <div style={{ position: 'absolute', left: hw - 2, top: 0, width: 4, height: h, background: C.muted, opacity: ghost ? 0 : 0.6 }} />
      {ghost && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, color: R, textAlign: 'center', lineHeight: 1.1 }}>{ghost}</div>}
    </div>
  );
};

const Arc: React.FC<{ x1: number; x2: number; y: number; p: number; dip?: number; color?: string; dash?: boolean }> = ({ x1, x2, y, p, dip = 56, color = R, dash }) => {
  if (p <= 0) return null;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}`;
  return <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={dash ? '0.03 0.025' : 1} strokeDashoffset={dash ? 0 : 1 - p} opacity={dash ? p : 1} />;
};

// domino-row geometry
const TX = [150, 474, 798];
const ELL = 1122;
const T11 = 1236;
const T12 = 1560;
const TY = 300;
const rightC = (x: number) => x + 225;
const leftC = (x: number) => x + 75;

// cancel progress helpers: p = 0..1 over a pair
const arcP = (p: number) => sub(p, 0, 0.4);
const strikeP = (p: number) => sub(p, 0.4, 0.65);
const fadeP = (p: number) => sub(p, 0.65, 1);
const fadeOp = (p: number) => 1 - 0.75 * fadeP(p);
const tipRot = (p: number) => (p > 0 && p < 1 ? 5 * Math.sin(Math.PI * p) : 0);

// ---------- question card (prompt + choices) ----------
const PROMPT = (hl: boolean) => {
  const g = (s: string) => (hl ? col(G, s) : s);
  return [
    `${g('\\dfrac{4\\cdot1}{4\\cdot1^4+1}')}+\\dfrac{4\\cdot2}{4\\cdot2^4+1}+\\dfrac{4\\cdot3}{4\\cdot3^4+1}`,
    `+\\cdots+${g('\\dfrac{4\\cdot12}{4\\cdot12^4+1}')}`,
  ];
};
const CH_TEX = ['\\dfrac{156}{157}', '\\dfrac{264}{265}', '\\dfrac{288}{289}', '\\dfrac{312}{313}', '\\dfrac{625}{626}'];
const CH_X = (i: number) => 125 + i * 350;

const QPrompt: React.FC<{ start: number; hl?: boolean; flash?: number }> = ({ start, hl = false, flash = 0 }) => {
  const f = useCurrentFrame();
  const rows = PROMPT(hl);
  return (
    <div style={{ position: 'absolute', left: 120, top: 108, width: 980, height: 276, background: C.card, borderRadius: 24, boxShadow: `0 8px 28px rgba(30,40,80,0.10), 0 0 0 ${flash * 8}px rgba(123,97,255,${0.35 * flash})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, ...fadeUp(f, start, 14), transform: `scale(${1 + 0.02 * flash})` }}>
      {rows.map((r, i) => <Tex key={i} tex={r} size={50} />)}
    </div>
  );
};

const QChoices: React.FC<{ y: number; start: number; pul?: number[] }> = ({ y, start, pul = [0, 0, 0, 0, 0] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_TEX.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 100, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `4px solid ${pul[i] > 0 ? V : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start + i * 3, 12), transform: `translateY(${(1 - ease(f, start + i * 3, 12)) * 24}px) scale(${1 + 0.07 * pul[i]})` }}>
          <span style={{ color: C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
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
  return (
    <>
      <Calculator x={120} y={230} />
      <Note x={270} y={170} at={4} size={34} center>dead battery</Note>
      <CardRow x0={480} y={360} wobble={t2} />
      <div style={{ position: 'absolute', left: 520, top: 232, opacity: ease(f, 14, 8), transform: `scale(${0.6 + 0.4 * ease(f, 14, 12)})`, transformOrigin: 'left center', background: V, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 44, fontWeight: 900 }}>12 fractions</div>
      <div style={{ position: 'absolute', left: CARD_ROW_END + 20, top: 372, width: 110, height: 110, borderRadius: '50%', background: V, color: '#fff', fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t2 + 50, 10), transform: `scale(${0.5 + 0.5 * ease(f, t2 + 50, 12)})` }}>?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const calc = 1 - ease(f, 0, 22);
  const pul = [0, 1, 2, 3, 4].map((i) => {
    const line = i < 2 ? 4 : i < 4 ? 5 : 6;
    const len = s.lines[line]?.frames ?? 100;
    const share = i < 2 ? 0.5 : i < 4 ? 0.5 : 1;
    const idx = i < 2 ? i : i < 4 ? i - 2 : 0;
    const a = at(s, line) + Math.round(len * (idx * share));
    return pulse(f, a, a + Math.round(len * share * 0.8));
  });
  const L3 = at(s, 2);
  const L4 = at(s, 3);
  return (
    <>
      <Calculator x={120} y={230} scale={calc} o={calc} />
      <CardRow x0={480} y={360} o={calc} />
      <QPrompt start={10} hl={f >= L4 + 20} />
      <QChoices y={415} start={10} pul={pul} />
      <div style={{ position: 'absolute', left: 1150, top: 108, width: 720, height: 276, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4, ...fadeUp(f, L3 + 10, 14) }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>general term</div>
        <Tex tex={'\\dfrac{4n}{4n^4+1}'} size={52} />
        <Tex tex={'n=1,2,\\ldots,12'} size={48} />
      </div>
      <Slot x={300} y={580} at={L4 + 30}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>first:</div>
        <div style={{ position: 'relative' }}><Tex tex={col(G, '\\dfrac{4}{5}')} size={64} /></div>
      </Slot>
      <Slot x={1000} y={580} at={L4 + 120}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>last:</div>
        <Tex tex={col(G, '\\dfrac{48}{82945}')} size={64} />
      </Slot>
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L1 = at(s, 0);
  const L2 = at(s, 1);
  const bottoms = ['157', '265', '289', '313', '626'];
  return (
    <>
      <QPrompt start={0} hl={false} flash={pulse(f, L2 + 20, L2 + 60)} />
      <QChoices y={415} start={0} />
      {bottoms.map((b, i) => (
        <Tx key={i} x={CH_X(i) + 165} y={545} center tex={col('#7b8190', `1-\\dfrac{1}{\\boxed{${b}}}`)} size={50} at={L1 + 40 + i * 14} />
      ))}
      <Note x={1000} y={700} at={L1 + 140} size={44} color={V} center>find the bottom!</Note>
      <Note x={960} y={760} at={L2 + 20} size={54} color={G} center weight={900}>a shortcut?</Note>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  if (variant) {
    return (
      <>
        <VariantCard start={0} />
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 640px' }}>
          <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
        </div>
        <div style={{ display: 'none' }}>{f}</div>
      </>
    );
  }
  return (
    <>
      <QPrompt start={0} />
      <QChoices y={700} start={0} />
      <Countdown scene={scene} seconds={5} x={1500} y={420} tick={TICK} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ----- Solution 1: the list -----
const Sol1List: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const RY = [200, 370, 540];
  const hdr = ease(f, 0, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 120, width: 1620, opacity: hdr, fontSize: 40, fontWeight: 800, color: C.muted }}>
        <span style={{ position: 'absolute', left: 0 }}>n</span>
        <span style={{ position: 'absolute', left: 130 }}>term</span>
        <span style={{ position: 'absolute', left: 840 }}>running total</span>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 180, width: 1620 * hdr, height: 4, background: C.line }} />
      {RY.map((y, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: y + 158, width: 1620 * hdr, height: 3, background: C.line }} />
      ))}
      {[1, 2, 3].map((n, i) => (
        <Note key={n} x={150} y={RY[i] + 40} at={c(i === 0 ? 1 : i === 1 ? 2 : 4)} size={56} color={C.ink} weight={900}>{n}</Note>
      ))}
      <Tx x={280} y={RY[0] + 10} tex={'\\dfrac{4}{4+1}=\\dfrac{4}{5}'} at={c(1, 0.15)} size={56} />
      <Tx x={280} y={RY[1] + 10} tex={'\\dfrac{8}{4\\cdot16+1}=\\dfrac{8}{65}'} at={c(2, 0.25)} size={56} />
      <Tx x={280} y={RY[2] + 10} tex={'\\dfrac{12}{4\\cdot81+1}=\\dfrac{12}{325}'} at={c(4, 0.3)} size={56} />
      <Tx x={900} y={RY[0] + 10} tex={'\\dfrac{4}{5}'} at={c(1, 0.8)} size={56} />
      <Swap x={900} y={RY[1] + 10} items={[
        [c(3, 0), '\\dfrac{4}{5}=\\dfrac{52}{65}'],
        [c(3, 0.35), '\\dfrac{52}{65}+\\dfrac{8}{65}=\\dfrac{60}{65}'],
        [c(3, 0.72), '\\dfrac{52}{65}+\\dfrac{8}{65}=\\dfrac{60}{65}=' + col(G, '\\dfrac{12}{13}')],
      ]} />
      <Swap x={900} y={RY[2] + 10} items={[
        [c(5, 0.2), '\\dfrac{12}{13}=\\dfrac{300}{325}'],
        [c(6, 0), '\\dfrac{300}{325}+\\dfrac{12}{325}'],
        [c(6, 0.3), '\\dfrac{300}{325}+\\dfrac{12}{325}=' + col('#a4abb9', '\\dfrac{312}{325}')],
        [c(6, 0.6), '\\dfrac{300}{325}+\\dfrac{12}{325}=' + col('#a4abb9', '\\dfrac{312}{325}') + '=' + col(G, '\\mathbf{\\dfrac{24}{25}}')],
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
  const c = (i: number, t = 0) => at(s, i, t);
  const RY = [160, 330, 500];
  const totals = ['\\dfrac{4}{5}', '\\dfrac{12}{13}', '\\dfrac{24}{25}'];
  const oneMinus = ['1-\\dfrac{1}{5}', '1-\\dfrac{1}{13}', '1-\\dfrac{1}{25}'];
  const plus1 = ['4+1=5', '12+1=13', '24+1=25'];
  const tops = ['4=4\\times1', '12=4\\times3', '24=4\\times6'];
  const sums = ['1', '1+2', '1+2+3'];
  const tri = [1, 2, 3];
  const L5 = c(4);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L5, 14) }}>
      {totals.map((t, i) => (
        <React.Fragment key={i}>
          <Tx x={150} y={RY[i]} tex={t} at={4 + i * 10} size={52} />
          <Tx x={300} y={RY[i]} tex={'=' + col(G, oneMinus[i])} at={c(0, 0.3 + i * 0.2)} size={52} />
          <Tx x={580} y={RY[i] + 20} tex={plus1[i]} at={c(0, 0.3 + i * 0.2)} size={48} color={C.muted} />
          <Tx x={920} y={RY[i] + 10} tex={col(G, tops[i])} at={c(1, 0.45 + i * 0.12)} size={52} />
          <TriDots x={1290} y={RY[i] + 20} k={tri[i]} at={c(2, 0.2 + i * 0.25)} />
          <Tx x={1420} y={RY[i] + 20} tex={sums[i] + (i === 0 ? '' : '=' + [1, 3, 6][i])} at={c(2, 0.3 + i * 0.25)} size={48} color={C.ink} />
        </React.Fragment>
      ))}
      </div>
      {/* n = 4 prediction */}
      <Note x={150} y={675} at={c(3)} size={40} color={C.muted}>n = 4</Note>
      <Slot x={300} y={660} at={c(3, 0.3)} gap={20}>
        <Tex tex={'4\\times10=40\\;\\Rightarrow\\;\\dfrac{40}{41}'} size={52} />
        {f < L5 + 190 ? <span style={{ fontSize: 70, fontWeight: 900, color: V }}>?</span> : null}
      </Slot>
      <GreenCheck x={870} y={690} at={L5 + 190} size={60} />
      <TriDots x={1290} y={660} k={4} at={c(3, 0.2)} sp={34} r={11} />
      <Tx x={1410} y={680} tex={'1+2+3+4=10'} at={c(3, 0.3)} size={48} />
      <Swap x={150} y={250} size={56} items={[
        [L5 + 10, '\\dfrac{24}{25}+\\dfrac{16}{1025}'],
        [L5 + 60, '\\dfrac{24}{25}+\\dfrac{16}{1025}=\\dfrac{984}{1025}+\\dfrac{16}{1025}'],
        [L5 + 110, '\\dfrac{24}{25}+\\dfrac{16}{1025}=\\dfrac{984}{1025}+\\dfrac{16}{1025}=\\dfrac{1000}{1025}'],
        [L5 + 160, '\\dfrac{24}{25}+\\dfrac{16}{1025}=\\dfrac{984}{1025}+\\dfrac{16}{1025}=\\dfrac{1000}{1025}=' + col(G, '\\dfrac{40}{41}')],
      ]} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const pairs = [[1, 12], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
  const dEnd = c(2, 0.88);
  return (
    <>
      <Tx x={960} y={90} center tex={'1+2+\\cdots+12'} at={4} size={60} />
      {pairs.map(([a, b], i) => {
        const st = c(0, 0.22 + i * 0.1);
        const o = ease(f, st, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 190 + i * 270, top: 200, width: 240, height: 150, borderRadius: 18, background: VS, border: `3px solid ${V}`, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={`${a}+${b}`} size={54} />
            <Tex tex={'=13'} size={54} color={V} />
          </div>
        );
      })}
      <Tx x={960} y={380} center tex={'=6\\times13=78'} at={c(0, 0.78)} size={62} />
      <Tx x={150} y={500} tex={'4\\times78=312'} at={c(1, 0.1)} size={58} />
      <Tx x={750} y={500} tex={'312+1=313'} at={c(1, 0.55)} size={58} />
      <Note x={1230} y={525} at={c(1, 0.55)} size={38}>one more for the bottom</Note>
      <Tx x={170} y={630} tex={col(G, '\\dfrac{312}{313}')} at={c(2, 0.2)} size={62} />
      {CH_TEX.map((t, i) => {
        const win = i === 3;
        const o = ease(f, c(2, 0.45), 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 620 + i * 240, top: 650, width: 220, height: 100, boxSizing: 'border-box', borderRadius: 16, background: win && f >= dEnd - 20 ? 'rgba(33,196,93,0.18)' : C.card, border: `4px solid ${win && f >= dEnd - 20 ? G : 'transparent'}`, boxShadow: '0 4px 12px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: o }}>
            <span style={{ color: C.muted, fontSize: 32, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} />
          </div>
        );
      })}
      <GreenCheck x={620 + 3 * 240 + 160} y={625} at={dEnd - 20} size={56} />
      <Chime at={dEnd} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2Factor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const out4 = c(4, 0.1);
  const move = ease(f, out4, 18);
  const r3bY = 590 + (112 - 590) * move;
  return (
    <>
      <Tx x={260} y={112} tex={'\\dfrac{4n}{' + col(V, '\\boxed{4n^4+1}') + '}'} at={4} out={out4} size={48} />
      <Note x={620} y={160} at={c(0, 0.3)} out={out4} size={40} color={V}>the bottom</Note>
      <Tx x={260} y={270} tex={'4n^4=(2n^2)^2'} at={c(1, 0.3)} out={out4} size={60} />
      <Note x={760} y={290} at={c(1, 0.6)} out={out4} size={38}>add 4n² to make a perfect square</Note>
      <Tx x={260} y={375} tex={'4n^4' + col(G, '+4n^2') + '+1=(2n^2+1)^2'} at={c(2, 0.3)} out={out4} size={60} />
      <Tx x={260} y={480} tex={'4n^4+1=(2n^2+1)^2' + col(R, '-4n^2')} at={c(3, 0.0)} out={out4} size={60} />
      <Tx x={1150} y={480} tex={'4n^2=(2n)^2'} at={c(3, 0.45)} out={out4} size={56} />
      <Tx x={260} y={r3bY} tex={'4n^4+1=(2n^2+1)^2-(2n)^2'} at={c(3, 0.62)} size={60} />
      {/* rule chip */}
      <div style={{ position: 'absolute', left: 260, top: 280, background: C.card, border: `3px solid ${C.line}`, borderRadius: 18, padding: '8px 30px', opacity: ease(f, c(4, 0.1), 14) }}>
        <Tex tex={'p^2-q^2=(p-q)(p+q)'} size={56} color={C.muted} />
      </div>
      <Tx x={260} y={390} tex={'p=2n^2+1,\\quad q=2n'} at={c(4, 0.35)} size={52} color={C.muted} />
      <Slot x={260} y={520} at={c(5, 0.15)} gap={16}>
        <Tex tex={'4n^4+1='} size={60} />
        <Boxed color={G} bg={GS}><Tex tex={'(2n^2-2n+1)'} size={60} /></Boxed>
        <Boxed color={V} bg={VS}><Tex tex={'(2n^2+2n+1)'} size={60} /></Boxed>
      </Slot>
      <Tx x={260} y={640} tex={'n=2:\\;\\;(8-4+1)(8+4+1)'} at={c(6, 0.3)} size={56} />
      <Check x={260} y={745} start={c(7, 0.1)}><Tex tex={'5\\times13=65=4\\cdot16+1'} size={56} /></Check>
    </>
  );
};

type ChainState = { p1: number; p2: number; p3a: number; p3b: number; p4: number };
const tilesFor = (st: ChainState, gold: number, vis: { t3: number; e: number; t11: number; t12: number }): React.ReactNode => (
  <>
    <Tile x={TX[0]} y={TY} tag="n = 1" L={L_('1')} R={R_('5')} lg={gold} ro={fadeOp(st.p1)} rs={strikeP(st.p1)} rot={tipRot(st.p1)} lo={1} />
    <Tile x={TX[1]} y={TY} tag="n = 2" L={L_('5')} R={R_('13')} lo={fadeOp(st.p1)} ls={strikeP(st.p1)} ro={fadeOp(st.p2)} rs={strikeP(st.p2)} rot={tipRot(st.p2)} />
    <Tile x={TX[2]} y={TY} tag="n = 3" L={L_('13')} R={R_('25')} o={vis.t3} dy={(1 - vis.t3) * 50} lo={fadeOp(st.p2)} ls={strikeP(st.p2)} ro={fadeOp(st.p3a)} rs={strikeP(st.p3a)} rot={tipRot(st.p3a)} />
    <Tile x={T11} y={TY} tag="n = 11" L={L_('221')} R={R_('265')} o={vis.t11} dy={(1 - vis.t11) * 50} lo={fadeOp(st.p3b)} ls={strikeP(st.p3b)} ro={fadeOp(st.p4)} rs={strikeP(st.p4)} rot={tipRot(st.p4)} />
    <Tile x={T12} y={TY} tag="n = 12" L={L_('265')} R={R_('313')} o={vis.t12} dx={(1 - vis.t12) * 120} lo={fadeOp(st.p4)} ls={strikeP(st.p4)} rg={gold} />
  </>
);

const Sol2Split: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const out2 = c(2, 0);
  const slide = ease(f, out2, 20);
  const idY = 430 + (112 - 430) * slide;
  const t1 = ease(f, c(2, 0.05), 14);
  const t2 = ease(f, c(3, 0.05), 14);
  return (
    <>
      <Slot x={160} y={118} at={c(0, 0.1)} out={out2}>
        <Boxed color={G} bg={GS}><Tex tex={'A=2n^2-2n+1'} size={54} /></Boxed>
        <div style={{ width: 80 }} />
        <Boxed color={V} bg={VS}><Tex tex={'B=2n^2+2n+1'} size={54} /></Boxed>
      </Slot>
      <Tx x={160} y={265} tex={'B-A=4n'} at={c(0, 0.45)} out={out2} size={62} />
      <Note x={580} y={282} at={c(0, 0.6)} out={out2} size={56} color={C.muted}>→</Note>
      <Tx x={680} y={235} tex={'\\dfrac{' + col(G, '\\boxed{4n}') + '}{4n^4+1}'} at={c(0, 0.6)} out={out2} size={60} />
      <Note x={1010} y={280} at={c(0, 0.75)} out={out2} size={38}>the top of the term</Note>
      <Tx x={160} y={idY} tex={'\\dfrac{1}{A}-\\dfrac{1}{B}=\\dfrac{B-A}{AB}=\\dfrac{4n}{4n^4+1}'} at={c(1, 0.1)} size={50} />
      <Tile x={TX[0]} y={TY} tag="n = 1" L={L_('1')} R={R_('5')} o={t1} dy={(1 - t1) * 40} />
      <Tile x={TX[1]} y={TY} tag="n = 2" L={L_('5')} R={R_('13')} o={t2} dy={(1 - t2) * 40} />
      <Tx x={150} y={520} tex={'\\dfrac{4}{5}=\\dfrac{1}{1}-\\dfrac{1}{5}'} at={c(2, 0.45)} size={58} />
      <Tx x={150} y={670} tex={'\\dfrac{8}{65}=\\dfrac{1}{5}-\\dfrac{1}{13}'} at={c(3, 0.35)} size={58} />
    </>
  );
};

const Sol2Chain: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const pp = (start: number) => sub(f, start, start + 40);
  const st: ChainState = { p1: pp(140), p2: pp(185), p3a: pp(c(1, 0.05)), p3b: pp(c(1, 0.05) + 10), p4: pp(c(1, 0.3)) };
  const gold = ease(f, c(1, 0.62), 14);
  const vis = { t3: ease(f, 10, 14), e: ease(f, 32, 14), t11: ease(f, 54, 14), t12: ease(f, 76, 14) };
  const dimAll = gold; // after the survivors are marked everything else is already faded
  const survive = (x: number) => x; void dimAll; void survive;
  const arcY = TY + 140;
  return (
    <>
      {tilesFor(st, gold, vis)}
      <div style={{ position: 'absolute', left: ELL, top: TY + 20, width: 90, textAlign: 'center', opacity: vis.e, fontSize: 70, fontWeight: 900 }}><Tex tex={'\\cdots'} size={70} /></div>
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[1])} y={arcY} p={arcP(st.p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[2])} y={arcY} p={arcP(st.p2)} />
        <Arc x1={rightC(TX[2])} x2={ELL + 45} y={arcY} p={arcP(st.p3a)} dip={34} />
        <Arc x1={ELL + 45} x2={leftC(T11)} y={arcY} p={arcP(st.p3b)} dip={34} />
        <Arc x1={rightC(T11)} x2={leftC(T12)} y={arcY} p={arcP(st.p4)} />
      </Svg>
      <Note x={ELL + 45} y={TY + 195} at={c(1, 0.05)} size={32} color={R} center>all cancel</Note>
      <Tx x={260} y={555} tex={'B_{12}=2\\cdot144+24+1=313'} at={c(2, 0.35)} size={54} />
      <Slot x={260} y={660} at={c(3, 0.45)}>
        <Boxed color={G} bg={GS}><Tex tex={'1-\\dfrac{1}{313}=\\dfrac{312}{313}'} size={54} /></Boxed>
      </Slot>
      <Slot x={960 - 520} y={125} at={c(4, 0.2)}>
        <div style={{ background: V, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 42, fontWeight: 900 }}>factors differ by the top → split &amp; cancel</div>
      </Slot>
      <Chime at={c(3, 0.9)} />
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; letter: string; at: number; children: React.ReactNode; head: string }> = ({ x, y, letter, at: a, children, head }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 370, borderRadius: 22, background: C.card, border: `4px solid ${R}`, boxShadow: '0 8px 22px rgba(239,67,67,0.14)', opacity: o, transform: `translateY(${(1 - o) * 26}px)` }}>
      <div style={{ position: 'absolute', left: 18, top: 24, width: 58, height: 58, borderRadius: '50%', background: R, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 96, top: 14 }}><Tex tex={head} size={48} /></div>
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

const Traps: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  const X0 = 80, X1 = 1000, Y0 = 100, Y1 = 480;
  return (
    <>
      <TrapCard x={X0} y={Y0} letter="B" at={c(0)} head={'\\dfrac{264}{265}=1-\\dfrac{1}{265}'}>
        <TileIn at={c(1, 0.08)} x={20} y={155} L={L_('221')} R={R_('265')} />
        <TileIn at={c(1, 0.55)} x={320} y={155} L="" R="" dashed ghost="forgot n = 12" />
        <Rel x={20} y={292} at={c(1, 0.3)}><Tex tex={'B_{11}=2\\cdot121+22+1=265'} size={48} /></Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y0} letter="C" at={c(2)} head={'\\dfrac{288}{289}=1-\\dfrac{1}{289}'}>
        <Rel x={20} y={135} at={c(2, 0.45)}><Tex tex={'2\\cdot12^2+1=289'} size={48} /></Rel>
        <Rel x={480} y={135} at={c(2, 0.7)}><Tex tex={col(R, '\\cancel{(2n^2+1)}')} size={48} /></Rel>
        <Rel x={20} y={215} at={c(3, 0.15)}><span style={{ fontSize: 36, fontWeight: 800, color: R }}>the halfway square, not a factor</span></Rel>
        <Rel x={20} y={270} at={c(3, 0.5)}>
          <Tex tex={col(G, '2n^2')} size={48} />
          <div style={{ border: `5px solid ${R}`, borderRadius: 30, padding: '0 14px' }}><Tex tex={col(G, '+2n')} size={48} /></div>
          <Tex tex={col(G, '+1')} size={48} />
          <span style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginLeft: 8 }}>the missing +2n</span>
        </Rel>
      </TrapCard>
      <TrapCard x={X0} y={Y1} letter="A" at={c(4)} head={'\\dfrac{156}{157}=1-\\dfrac{1}{157}'}>
        <Rel x={20} y={145} at={c(4, 0.2)}><Tex tex={'2n^2+2n+1\\to' + col(R, '\\cancel{2}') + 'n^2+' + col(R, '\\cancel{2}') + 'n+1'} size={48} /></Rel>
        <Rel x={20} y={250} at={c(4, 0.6)}><Tex tex={'12^2+12+1=157'} size={48} /></Rel>
      </TrapCard>
      <TrapCard x={X1} y={Y1} letter="E" at={c(5)} head={'\\dfrac{625}{626}=1-\\dfrac{1}{626}'}>
        <Rel x={20} y={145} at={c(5, 0.3)}><Tex tex={col(R, '626=2\\times313')} size={48} /></Rel>
        <Rel x={20} y={225} at={c(5, 0.65)}>
          <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>the true last piece:</span>
          <Tex tex={col(G, '\\dfrac{1}{313}')} size={48} />
        </Rel>
      </TrapCard>
    </>
  );
};
const TileIn: React.FC<{ at: number; x: number; y: number; L: string; R: string; dashed?: boolean; ghost?: string }> = ({ at: a, x, y, L, R: Rt, dashed, ghost }) => {
  const f = useCurrentFrame();
  return <Tile x={x} y={y} w={280} h={120} fs={48} L={L} R={Rt} dashed={dashed} ghost={ghost} o={ease(f, a, 12)} />;
};

// ----- variant -----
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: 112, width: 1680, height: 160, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={'\\dfrac{2\\cdot1}{4\\cdot1^4+1}+\\dfrac{2\\cdot2}{4\\cdot2^4+1}+\\cdots+\\dfrac{2\\cdot9}{4\\cdot9^4+1}'} size={48} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <VariantCard start={4} />
      <Tx x={300} y={310} tex={'\\dfrac{2n}{4n^4+1},\\quad n=1,\\ldots,9'} at={c(0, 0.5)} size={60} />
      <Tx x={300} y={550} tex={col('#a4abb9', '\\dfrac{4n}{4n^4+1}')} at={c(1, 0.05)} size={50} />
      <Note x={640} y={575} at={c(1, 0.05)} size={40}>before</Note>
      <Note x={820} y={560} at={c(1, 0.3)} size={56}>→</Note>
      <Tx x={940} y={550} tex={'\\dfrac{' + col(G, '\\boxed{2n}') + '}{4n^4+1}'} at={c(1, 0.3)} size={50} />
      <div style={{ position: 'absolute', left: 1270, top: 575, background: G, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: 44, fontWeight: 900, opacity: ease(f, c(1, 0.5), 10), transform: `scale(${0.6 + 0.4 * ease(f, c(1, 0.5), 12)})` }}>half as big</div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const vx = [300, 624];
  const e9 = 948;
  const t9 = 1062;
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(c(1, 0.15));
  const p2 = pp(c(1, 0.3));
  const p3 = pp(c(1, 0.45));
  const gold = ease(f, c(1, 0.8), 14);
  const tOn = ease(f, c(1, 0.0), 14);
  const lastB = f >= c(2, 0.55) ? '181' : 'B_9';
  const arcY = TY + 140 - 120;
  const Y = 300;
  return (
    <>
      <Tx x={260} y={112} tex={'\\dfrac{2n}{4n^4+1}=\\dfrac{1}{2}\\left(\\dfrac{1}{A}-\\dfrac{1}{B}\\right)'} at={c(0, 0.45)} size={48} />
      <Tile x={vx[0]} y={Y} tag="n = 1" L={L_('1')} R={R_('5')} o={tOn} lg={gold} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={vx[1]} y={Y} tag="n = 2" L={L_('5')} R={R_('13')} o={tOn} lo={fadeOp(p1)} ls={strikeP(p1)} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <div style={{ position: 'absolute', left: e9, top: Y + 20, width: 90, textAlign: 'center', opacity: tOn }}><Tex tex={'\\cdots'} size={70} /></div>
      <Tile x={t9} y={Y} tag="n = 9" L={L_('145')} R={R_(lastB)} o={tOn} lo={fadeOp(p3)} ls={strikeP(p3)} rg={gold} />
      <Svg>
        <Arc x1={rightC(vx[0])} x2={leftC(vx[1])} y={Y + 140} p={arcP(p1)} />
        <Arc x1={rightC(vx[1])} x2={e9 + 45} y={Y + 140} p={arcP(p2)} dip={34} />
        <Arc x1={e9 + 45} x2={leftC(t9)} y={Y + 140} p={arcP(p3)} dip={34} />
      </Svg>
      <Note x={e9 + 45} y={Y + 195} at={c(1, 0.3)} size={32} color={R} center>all cancel</Note>
      <Tx x={150} y={540} tex={'B_9=2\\cdot81+18+1=181'} at={c(2, 0.4)} size={48} />
      <Tx x={1000} y={525} tex={'1-\\dfrac{1}{181}=\\dfrac{180}{181}'} at={c(3, 0.4)} size={48} />
      <Slot x={300} y={670} at={c(4, 0.45)}>
        <Boxed color={G} bg={GS}><Tex tex={'\\dfrac{1}{2}\\times\\dfrac{180}{181}=\\dfrac{90}{181}'} size={52} /></Boxed>
      </Slot>
      <Chime at={c(4, 0.92)} />
      <div style={{ display: 'none' }}>{arcY}</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(c(1, 0.3));
  const p2 = pp(c(1, 0.55));
  const Y = 470;
  const o2 = ease(f, c(1, 0.0), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 112, width: 1680, height: 210, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 6, 14) }}>
        <Note x={40} y={20} at={6} size={38} color={V}>Rule 1: add and subtract a square</Note>
        <Tx x={60} y={86} tex={'4n^4+1=(2n^2+1)^2-(2n)^2'} at={c(0, 0.3)} size={62} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 350, width: 1680, height: 440, borderRadius: 24, background: C.card, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', opacity: o2 }} />
      <Note x={160} y={366} at={c(1, 0.0)} size={38} color={V}>Rule 2: the gap equals the top</Note>
      <Tile x={TX[0]} y={Y} tag="n = 1" L={L_('1')} R={R_('5')} o={o2} ro={fadeOp(p1)} rs={strikeP(p1)} rot={tipRot(p1)} />
      <Tile x={TX[1]} y={Y} tag="n = 2" L={L_('5')} R={R_('13')} o={o2} lo={fadeOp(p1)} ls={strikeP(p1)} ro={fadeOp(p2)} rs={strikeP(p2)} rot={tipRot(p2)} />
      <Tile x={TX[2]} y={Y} tag="n = 3" L={L_('13')} R={R_('25')} o={o2} lo={fadeOp(p2)} ls={strikeP(p2)} />
      <Svg>
        <Arc x1={rightC(TX[0])} x2={leftC(TX[1])} y={Y + 140} p={arcP(p1)} />
        <Arc x1={rightC(TX[1])} x2={leftC(TX[2])} y={Y + 140} p={arcP(p2)} />
      </Svg>
      <Note x={1180} y={500} at={c(1, 0.45)} size={48} color={C.ink} weight={900}>gap = top</Note>
      <Note x={1180} y={570} at={c(1, 0.6)} size={48} color={G} weight={900}>pieces cancel</Note>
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap + the fraction cards, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>288/289?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <Tex tex={'\\dfrac{4}{5}+\\dfrac{8}{65}'} size={66} />
      <Tex tex={'+\\dfrac{12}{325}+\\cdots'} size={66} />
      <Tex tex={'+\\dfrac{48}{82945}\\;' + col(V, '=\\,\\mathbf{?}')} size={66} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void Text; void clamp;
