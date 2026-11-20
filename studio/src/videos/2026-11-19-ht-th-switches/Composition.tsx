import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import SEGS_RAW from './segs.json';

export const SLUG = '2026-11-19-ht-th-switches';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SEGS = SEGS_RAW as Record<string, number[][]>;
const HC = '#f5b301';
const TC = '#9aa8b8';
const GRN = C.primary;
const PUR = C.violet;
const RED = C.red;
const OK = C.green;
const AMB = '#f59f0a';
const INK = C.ink;

// ---------- timing ----------
/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const segs = SEGS[`${scene.id}:${i}`] ?? [[0, line.frames]];
  const tot = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let fr = segs[segs.length - 1][1];
  for (const [x, y] of segs) {
    if (rem <= y - x) {
      fr = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(fr) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const segs = SEGS[`${scene.id}:${i}`];
  return line.from + (segs ? segs[segs.length - 1][1] : line.frames) + off;
};

// ---------- generic pieces ----------
const FD: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; a: number; b?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, a, b, size = 52, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o }}>{children}</div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = '#5b6475', size = 46, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 14}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; a: number; b?: number; tex: string; size?: number; color?: string; strike?: number }> = ({ x, y, a, b, tex, size = 64, color = INK, strike }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, whiteSpace: 'nowrap', opacity: o * (1 - 0.5 * sp) }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: '100%', top: '50%', marginLeft: 22, transform: 'translateY(-50%)', fontSize: size * 0.9, fontWeight: 900, color: RED, lineHeight: 1, opacity: sp }}>✗</div>}
      </div>
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - p) * 24}px)`, opacity: o, ...style }}>
      {children}
    </div>
  );
};

/** A row of children centred on the screen at y. */
const Mid: React.FC<{ y: number; a: number; b?: number; gap?: number; cx?: number; children: React.ReactNode }> = ({ y, a, b, gap = 30, cx = 960, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 900, top: y, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - p) * 16}px)` }}>{children}</div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins ----------
const Coin: React.FC<{ x: number; y: number; r: number; ch: string; o?: number; ring?: string; sx?: number; glow?: string }> = ({ x, y, r, ch, o = 1, ring, sx = 1, glow }) => {
  if (o < 0.01) return null;
  const q = ch === '?';
  const bg = q ? '#e3e6ee' : ch === 'H' ? HC : TC;
  return (
    <div
      style={{
        position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: bg,
        border: `${Math.max(3, r * 0.08)}px solid ${q ? '#c4cad6' : ch === 'H' ? '#d99a00' : '#7f8da0'}`,
        boxShadow: ring ? `0 0 0 ${Math.max(4, r * 0.14)}px ${ring}` : glow ? `0 0 28px 8px ${glow}` : '0 3px 10px rgba(30,40,80,0.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.18, fontWeight: 900, lineHeight: 1,
        color: q ? C.muted : ch === 'H' ? '#3a2a00' : '#1f2a37', opacity: o, transform: `scaleX(${sx})`,
      }}
    >
      {ch}
    </div>
  );
};

const xs = (n: number, cx: number, r: number, gap: number) => Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * (2 * r + gap));

const CoinRow: React.FC<{ L: string; cx: number; y: number; r: number; gap?: number; o?: number; ring?: number[]; ringC?: string }> = ({ L, cx, y, r, gap = 30, o = 1, ring = [], ringC = C.blue }) => {
  const X = xs(L.length, cx, r, gap);
  return (
    <>
      {[...L].map((c, i) => (
        <Coin key={i} x={X[i]} y={y} r={r} ch={c} o={o} ring={ring.includes(i) ? ringC : undefined} />
      ))}
    </>
  );
};

/** Switch markers in the gaps between coins whose faces differ. `plain(g)` = frame an amber "changes face" bar appears; `col(g)` = frame it turns green (HT) / purple (TH) and gets its label. */
const SwBars: React.FC<{ L: string; cx: number; y: number; r: number; gap?: number; lab?: number; thick?: number; col?: (g: number) => number | undefined; plain?: (g: number) => number | undefined; o?: number }> = ({
  L, cx, y, r, gap = 30, lab = 0, thick = 12, col, plain, o = 1,
}) => {
  const f = useCurrentFrame();
  const X = xs(L.length, cx, r, gap);
  return (
    <>
      {[...L].slice(0, -1).map((c, g) => {
        const d = L[g + 1];
        if (c === d || c === '?' || d === '?') return null;
        const k = c === 'H' ? 'HT' : 'TH';
        const cc0 = k === 'HT' ? GRN : PUR;
        const tp = plain ? plain(g) : undefined;
        const tc = col ? col(g) : undefined;
        const pl = tp === undefined ? 0 : ease(f, tp, 10);
        const cc = tc === undefined ? 0 : ease(f, tc, 10);
        if (pl < 0.01 && cc < 0.01) return null;
        const w = 2 * r + gap - Math.max(18, r * 0.5);
        const mx = (X[g] + X[g + 1]) / 2;
        return (
          <React.Fragment key={g}>
            <div style={{ position: 'absolute', left: mx - w / 2, top: y + r + 10, width: w, height: thick, borderRadius: thick, background: AMB, opacity: o * pl * (1 - cc) }} />
            <div style={{ position: 'absolute', left: mx - w / 2, top: y + r + 10, width: w, height: thick, borderRadius: thick, background: cc0, opacity: o * cc }} />
            {lab > 0 && cc > 0.01 && (
              <div style={{ position: 'absolute', left: mx - w / 2 - 20, width: w + 40, top: y + r + 10 + thick + 2, textAlign: 'center', fontSize: lab, fontWeight: 900, color: cc0, opacity: o * cc }}>{k}</div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

const CPill: React.FC<{ x: number; y: number; a: number; b?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color, size = 54, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  const o = p * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, ${(1 - p) * 16}px)`, background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
};

const SChip: React.FC<{ k: 'HT' | 'TH'; ghost?: boolean; size?: number; o?: number }> = ({ k, ghost, size = 48, o = 1 }) => {
  const c = k === 'HT' ? GRN : PUR;
  return (
    <div style={{ background: ghost ? 'transparent' : c, color: ghost ? c : '#fff', border: `5px ${ghost ? 'dashed' : 'solid'} ${c}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900, opacity: o * (ghost ? 0.7 : 1), whiteSpace: 'nowrap' }}>{k}</div>
  );
};

// ---------- question card + choices ----------
const FR = ['\\dfrac{1}{4}', '\\dfrac{3}{8}', '\\dfrac{1}{2}', '\\dfrac{5}{8}', '\\dfrac{3}{4}'];
const QS = ['A fair coin is flipped 7 times.', ' Count the places where a head is followed right away by a tail,', ' and the places where a tail is followed right away by a head.', ' What is the probability that the two counts are equal?'];

/** Full question card; sentence k is dimmed until frame lit[k]. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; a?: number; lit: number[] }> = ({ x, y, w, size, a = -10, lit }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} a={a} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
      {QS.map((s, k) => (
        <span key={k} style={{ opacity: 0.35 + 0.65 * ease(f, lit[k], 10), color: INK }}>
          {s}
        </span>
      ))}
    </Card>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; o?: number; pulse?: number; hi?: number; hiAt?: number; gap?: number }> = ({ x, y, size, o = 1, pulse, hi, hiAt = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {FR.map((c, i) => {
        const on = hi === i ? h : 0;
        const pu = pulse !== undefined ? ease(f, pulse + i * 4, 6) * (1 - ease(f, pulse + i * 4 + 8, 14)) : 0;
        return (
          <div key={i} style={{ background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on > 0.02 ? OK : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.07 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- 16-row block ----------
const R4 = Array.from({ length: 16 }, (_, k) => k.toString(2).padStart(4, '0').replace(/0/g, 'H').replace(/1/g, 'T'));
const cnts = (s: string): [number, number] => {
  let a = 0;
  let b = 0;
  for (let i = 0; i < s.length - 1; i++) {
    if (s[i] === 'H' && s[i + 1] === 'T') a++;
    if (s[i] === 'T' && s[i + 1] === 'H') b++;
  }
  return [a, b];
};
const KEPT4 = R4.map((s, i) => ({ s, i, e: cnts(s)[0] === cnts(s)[1] })).filter((o) => o.e).map((o) => o.i);

type RS = { mark?: number; count?: number; fade?: number; ring?: number; red?: number; cross?: number; show?: number };
const Block16: React.FC<{ x0: number; dx: number; y0: number; dy: number; r: number; gap: number; st: (i: number) => RS; thick?: number; countSize?: number }> = ({ x0, dx, y0, dy, r, gap, st, thick = 7, countSize = 36 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {R4.map((s, i) => {
        const q = st(i);
        const cx = x0 + (i % 4) * dx;
        const y = y0 + Math.floor(i / 4) * dy;
        const wRow = 4 * 2 * r + 3 * gap;
        const sh = q.show === undefined ? 1 : ease(f, q.show, 10);
        const o = sh * (q.fade === undefined ? 1 : 1 - 0.8 * ease(f, q.fade, 12));
        if (o < 0.01) return null;
        const red = q.red === undefined ? 0 : ease(f, q.red, 10);
        const ring = q.ring !== undefined && f >= q.ring ? [0, 3] : [];
        const [a, b] = cnts(s);
        return (
          <React.Fragment key={i}>
            {red > 0.01 && <div style={{ position: 'absolute', left: cx - wRow / 2 - 12, top: y - r - 10, width: wRow + 24, height: 2 * r + 20, borderRadius: 16, background: 'rgba(239,67,67,0.14)', border: `4px solid ${RED}`, opacity: red }} />}
            <CoinRow L={s} cx={cx} y={y} r={r} gap={gap} o={o} ring={ring} ringC={C.blue} />
            <SwBars L={s} cx={cx} y={y} r={r} gap={gap} thick={thick} o={o} col={() => q.mark} />
            {q.count !== undefined && (
              <div style={{ position: 'absolute', left: cx + wRow / 2 + 14, top: y - 22, fontSize: countSize, fontWeight: 900, opacity: o * ease(f, q.count, 10), whiteSpace: 'nowrap' }}>
                <span style={{ color: GRN }}>{a}</span>
                <span style={{ color: C.muted }}>–</span>
                <span style={{ color: PUR }}>{b}</span>
              </div>
            )}
            {q.cross !== undefined && <div style={{ position: 'absolute', left: cx + wRow / 2 + 12, top: y - 26, fontSize: 40, fontWeight: 900, color: RED, opacity: o * ease(f, q.cross, 10) }}>✗</div>}
          </React.Fragment>
        );
      })}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;

// =============== INTRO ===============
const IL = 'HHTHTTT';
const Intro: SceneComponent = ({ scene }) => {
  const tn = W(scene, 0, 'Seven');
  const tTie = W(scene, 0, 'tie');
  return (
    <Bg>
      <CoinRow L={IL} cx={960} y={400} r={60} gap={30} />
      <SwBars L={IL} cx={960} y={400} r={60} gap={30} lab={40} thick={14} col={() => 14} />
      <Say x={960} y={240} a={tn} size={56}>7 flips</Say>
      <CPill x={720} y={620} a={14} color={GRN}>HT</CPill>
      <CPill x={1200} y={620} a={14} color={PUR}>TH</CPill>
      <Say x={960} y={620} a={tTie} size={80} color={INK} weight={900}>= ?</Say>
    </Bg>
  );
};

// =============== QUESTION ===============
const QL = 'HHTHTTT';
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = [at(scene, 0, 0), at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)];
  const co = 0.7 + 0.3 * ease(f, at(scene, 3, 0), 10);
  return (
    <Bg>
      <QCard x={150} y={150} w={1620} size={48} lit={lit} />
      <CoinRow L={QL} cx={960} y={520} r={44} gap={30} />
      <SwBars L={QL} cx={960} y={520} r={44} gap={30} lab={36} thick={12} col={(g) => (g === 1 ? at(scene, 1, 0.5) : g === 2 ? at(scene, 2, 0.5) : undefined)} />
      <ChoiceRow x={470} y={650} size={52} o={co} pulse={W(scene, 3, 'Here are')} />
    </Bg>
  );
};

// =============== ASKED ===============
const AL = 'HHTHTTT';
const Asked: SceneComponent = ({ scene }) => {
  const X = xs(7, 960, 60, 32);
  const tSeven = W(scene, 0, 'seven');
  const tHT = W(scene, 1, 'Heads to tails');
  const tTH = W(scene, 1, 'Tails to heads');
  return (
    <Bg>
      <CoinRow L={AL} cx={960} y={380} r={60} gap={32} />
      {X.map((x, i) => (
        <Say key={i} x={x} y={270} a={tSeven + i * 3} size={38} color={C.muted} weight={700}>
          {i + 1}
        </Say>
      ))}
      <SwBars L={AL} cx={960} y={380} r={60} gap={32} lab={40} thick={14} plain={(g) => W(scene, 0, 'Every place') + g * 8} col={(g) => (g === 2 ? tTH : tHT)} />
      <Tag x={960} y={540} a={W(scene, 0, 'switch.')} b={at(scene, 3, 0)}>switch = the face changes</Tag>
      <CPill x={720} y={640} a={W(scene, 2, 'two')} b={at(scene, 3, 0)} color={GRN}>HT: 2</CPill>
      <CPill x={1200} y={640} a={W(scene, 2, 'and one')} b={at(scene, 3, 0)} color={PUR}>TH: 1</CPill>
      <Goal a={at(scene, 3, 0.05)} />
    </Bg>
  );
};

const Goal: React.FC<{ a: number }> = ({ a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  if (p < 0.01) return null;
  const pill = (c: string, t: string) => <span style={{ background: c, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 54, fontWeight: 900 }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: 160, top: 590, width: 1600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, fontSize: 54, fontWeight: 800 }}>
      <span>Chance that</span>
      {pill(GRN, 'HT count')}
      <span style={{ fontSize: 64 }}>=</span>
      {pill(PUR, 'TH count')}
      <span>?</span>
    </div>
  );
};

// =============== TRY 1 ===============
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={150} w={1200} size={44} lit={[-100, -100, -100, -100]} />
    <CoinRow L={QL} cx={700} y={560} r={40} gap={26} />
    <ChoiceRow x={100} y={680} size={46} gap={16} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </Bg>
);

// =============== SOLUTION 1: START SMALL ===============
const CHAIN = [2, 4, 8, 16, 32, 64, 128];
const S1S: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = W(scene, 0, 'Each flip');
  const tB = W(scene, 0, 'Seven flips');
  const d = Math.max(6, Math.round((tB - tA) / 6));
  const t4 = W(scene, 1, 'four flips');
  const tR = W(scene, 1, 'sixteen rows');
  const tMark = W(scene, 2, 'mark the switches');
  const tKeep = W(scene, 3, 'Now keep');
  const t8 = W(scene, 3, 'Eight of');
  const tSame = W(scene, 4, 'Each one');
  const dimAt = at(scene, 1, 0.1);
  const st = (i: number): RS => {
    const kept = KEPT4.includes(i);
    return { show: tR + i * 4, mark: tMark + i * 5, count: tMark + i * 5 + 6, fade: kept ? undefined : tKeep + 20 + i * 2, ring: kept ? tSame : undefined };
  };
  return (
    <Bg>
      {CHAIN.map((v, k) => {
        const ta = k === 0 ? tA : tA + (k - 1) * d + 6;
        const hi = k === 3;
        const o = ease(f, ta, 10) * (k === 3 ? 1 : 1 - 0.7 * ease(f, dimAt, 12));
        const x = 160 + k * 245;
        return (
          <React.Fragment key={k}>
            {k > 0 && (
              <div style={{ position: 'absolute', left: x - 75, top: 178, width: 75, textAlign: 'center', fontSize: 40, fontWeight: 900, color: PUR, opacity: o }}>
                ×2
                <div style={{ marginTop: -6, fontSize: 44, color: C.muted }}>→</div>
              </div>
            )}
            <div style={{ position: 'absolute', left: x, top: 170, width: 170, height: 92, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `5px solid ${hi && f >= t4 ? GRN : k === 6 && f < dimAt ? PUR : '#c4cad6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, opacity: o, transform: `translateY(${(1 - ease(f, ta, 10)) * 18}px)` }}>
              {v}
            </div>
          </React.Fragment>
        );
      })}
      <Say x={960} y={290} a={tB} b={t4 - 4} size={56} color={PUR}>7 flips: 128 rows</Say>
      <Say x={960} y={290} a={t4} size={56} color={GRN}>4 flips: 16 rows</Say>
      <Block16 x0={250} dx={300} y0={420} dy={105} r={22} gap={8} st={st} />
      <Say x={1660} y={430} a={tMark + 20} size={44}>
        <span style={{ color: GRN }}>HT</span>
        <span style={{ color: C.muted }}> – </span>
        <span style={{ color: PUR }}>TH</span>
      </Say>
      <Tag x={1660} y={560} a={t8} color={OK} size={56}>8 of 16</Tag>
      <Tag x={1610} y={680} a={tSame} color={C.blue} size={40}>same face at both ends!</Tag>
    </Bg>
  );
};

// =============== SOLUTION 1: WHY ===============
const WL = 'HHTTTHH';
const stepIdx = (f: number, keys: [number, number][]) => {
  let v = keys[0][1];
  for (const [t, i] of keys) if (f >= t) v = i;
  return v;
};
const S1W: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = xs(7, 960, 60, 32);
  const tWalk = W(scene, 0, 'Walk along');
  const tHT = W(scene, 0, 'H T switch');
  const tTails = W(scene, 0, 'on tails');
  const t1 = W(scene, 1, 'next switch');
  const tTH = W(scene, 1, 'to be T H');
  const tG1 = W(scene, 1, 'Then H T');
  const tG2 = W(scene, 1, 'then T H');
  const tTurns = W(scene, 1, 'take turns');
  const e2 = at(scene, 2, 0);
  const e3 = at(scene, 3, 0);
  const e4 = at(scene, 4, 0);
  const e5 = at(scene, 5, 0);
  const e6 = at(scene, 6, 0);
  const mk = stepIdx(f, [[0, 0], [tWalk, 1], [tHT + 12, 2], [t1, 3], [t1 + 14, 4], [tTH + 10, 5]]);
  const col = (g: number) => (g === 1 ? tHT : g === 4 ? tTH : undefined);
  // toggle row
  const tg = W(scene, 3, 'each switch');
  const TX = [0, 1, 2, 3, 4].map((i) => 960 + (i - 2) * 280);
  const TL = 'HTHTH';
  // last-coin spin
  const spin = f >= e5 && f < e6 ? Math.cos((f - e5) * 0.32) : 1;
  const spinCh = f >= e5 && f < e6 ? (spin >= 0 ? 'H' : 'T') : '?';
  const X5 = xs(7, 760, 60, 32);
  const tM = W(scene, 6, 'matches');
  const tFrac = W(scene, 6, 'one over two');
  const tAns = endV(scene, 6);
  return (
    <Bg>
      <FD b={e2}>
        <CoinRow L={WL} cx={960} y={400} r={60} gap={32} />
        <SwBars L={WL} cx={960} y={400} r={60} gap={32} lab={40} thick={14} col={col} />
        <div style={{ position: 'absolute', left: X[mk] - 30, top: 400 - 60 - 66, width: 60, textAlign: 'center', fontSize: 50, color: INK, lineHeight: 1 }}>▼</div>
        <Tag x={X[2]} y={560} a={tTails} b={t1 - 6} color={C.blue}>now on tails</Tag>
        <Mid y={190} a={tHT} gap={22}>
          <SChip k="HT" />
          <SChip k="TH" o={ease(f, tTH, 10)} />
          <SChip k="HT" ghost o={ease(f, tG1, 10)} />
          <SChip k="TH" ghost o={ease(f, tG2, 10)} />
        </Mid>
        <Tag x={960} y={600} a={tTurns} color={PUR}>they take turns</Tag>
      </FD>
      <FD a={e2} b={e3}>
        <Mid y={290} a={W(scene, 2, 'equal exactly')} gap={28}>
          <span style={{ fontSize: 60, fontWeight: 900, color: OK, width: 170 }}>even</span>
          <SChip k="HT" />
          <SChip k="TH" />
          <span style={{ fontSize: 56, fontWeight: 900, color: OK, marginLeft: 20 }}>✓ equal</span>
        </Mid>
        <Mid y={450} a={W(scene, 2, 'is even')} gap={28}>
          <span style={{ fontSize: 60, fontWeight: 900, color: RED, width: 170 }}>odd</span>
          <SChip k="HT" />
          <SChip k="TH" />
          <SChip k="HT" />
          <span style={{ fontSize: 56, fontWeight: 900, color: RED, marginLeft: 20 }}>✗ not equal</span>
        </Mid>
        <Tag x={960} y={620} a={W(scene, 2, 'exactly')} color={'#5b6475'}>equal counts = even number of switches</Tag>
      </FD>
      <FD a={e3} b={e4}>
        {TX.map((x, i) => {
          const t = tg + i * 18;
          return (
            <React.Fragment key={i}>
              <Coin x={x} y={400} r={52} ch={TL[i]} o={ease(f, t, 10)} ring={i === 0 || i === 4 ? (f >= W(scene, 3, 'starting face') ? C.blue : undefined) : undefined} />
              {i > 0 && (
                <div style={{ position: 'absolute', left: x - 140, top: 400 - 30, transform: 'translateX(-50%)', opacity: ease(f, t - 8, 10) }}>
                  <SChip k={TL[i - 1] === 'H' ? 'HT' : 'TH'} size={44} />
                </div>
              )}
            </React.Fragment>
          );
        })}
        <Tag x={960} y={560} a={W(scene, 3, 'even number')} color={C.blue}>even changes: back where you started</Tag>
      </FD>
      <FD a={e4} b={e5}>
        <Card x={210} y={330} w={1500} a={e4 + 4} color={OK} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
          Equal counts exactly when <span style={{ color: C.blue }}>first flip = last flip</span>
        </Card>
      </FD>
      <FD a={e5}>
        <CoinRow L="H??????" cx={760} y={420} r={60} gap={32} />
        <Coin x={X5[6]} y={420} r={60} ch={spinCh} sx={Math.abs(spin)} o={f < e6 ? 1 : 0} />
        <Say x={760} y={250} a={W(scene, 5, 'Back to')} b={e6} size={56}>7 flips</Say>
      </FD>
      <FD a={e6}>
        <Coin x={X5[6]} y={420} r={60} ch="?" o={0} />
        <div style={{ position: 'absolute', left: X5[6] + 70, top: 420 - 4, width: 150, height: 6, background: C.muted, transform: 'rotate(-26deg)', transformOrigin: 'left center', opacity: ease(f, tM, 10) }} />
        <div style={{ position: 'absolute', left: X5[6] + 70, top: 420 - 2, width: 150, height: 6, background: C.muted, transform: 'rotate(26deg)', transformOrigin: 'left center', opacity: ease(f, tM, 10) }} />
        <Coin x={1530} y={300} r={46} ch="H" o={ease(f, tM, 10)} ring={OK} />
        <Coin x={1530} y={540} r={46} ch="T" o={ease(f, tM, 10)} ring={RED} />
        <Say x={1640} y={270} a={tM} size={60} color={OK}>✓</Say>
        <Say x={1640} y={510} a={tM} size={60} color={RED}>✗</Say>
        <Eq x={1760} y={265} a={tFrac} tex={'\\dfrac{1}{2}'} size={64} />
        <Eq x={1760} y={505} a={tFrac} tex={'\\dfrac{1}{2}'} size={64} />
        <ChoiceRow x={480} y={150} size={44} gap={16} hi={2} hiAt={tAns} />
        <Confetti x={760} y={700} start={tAns} seed={7} />
        <Answer x={760} y={690} value="1/2" start={tAns} chime={CHIME} />
      </FD>
    </Bg>
  );
};

// =============== SOLUTION 2 ===============
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = at(scene, 1, 0);
  const e2 = at(scene, 2, 0);
  const e3 = at(scene, 3, 0);
  const e4 = at(scene, 4, 0);
  const tChg = W(scene, 0, 'change only');
  const X = xs(7, 960, 60, 32);
  const pf = ease(f, tChg + 10, 18);
  const lastCh = pf < 0.5 ? 'H' : 'T';
  const arc = ease(f, tChg, 20);
  const Pair: React.FC<{ cx: number; a: number; L1: string; L2: string; ok1: boolean }> = ({ cx, a, L1, L2, ok1 }) => (
    <>
      <FD a={a} b={e2}>
        <CoinRow L={L1} cx={cx} y={330} r={32} gap={10} ring={[0, 6]} />
        <Say x={cx + 330} y={290} a={a + 8} size={56} color={ok1 ? OK : RED}>{ok1 ? '✓' : '✗'}</Say>
        <Say x={cx} y={410} a={a + 6} size={64} color={C.muted}>⇅</Say>
        <CoinRow L={L2} cx={cx} y={530} r={32} gap={10} ring={[0, 6]} />
        <Say x={cx + 330} y={490} a={a + 20} size={56} color={ok1 ? RED : OK}>{ok1 ? '✗' : '✓'}</Say>
        <Say x={cx} y={600} a={a + 8} size={42} color={ok1 ? OK : RED}>{ok1 ? 'ends match → ends differ' : 'ends differ → ends match'}</Say>
      </FD>
    </>
  );
  // dots 128 -> 64 pairs
  const tPair = W(scene, 2, 'pair up');
  const tEach = W(scene, 2, 'Each pair');
  const p = ease(f, tPair, 24);
  return (
    <Bg>
      <FD b={e1}>
        <CoinRow L="HTTHTHH" cx={960} y={400} r={60} gap={32} o={1} />
        <Coin x={X[6]} y={400} r={60} ch={lastCh} sx={Math.max(0.05, Math.abs(Math.cos(pf * Math.PI)))} o={1} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${X[6] - 40} 310 C ${X[6] - 40} 230 ${X[6] + 50} 230 ${X[6] + 50} 306`} fill="none" stroke={PUR} strokeWidth={9} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - arc)} />
          <polygon points={`${X[6] + 34},290 ${X[6] + 50},318 ${X[6] + 68},292`} fill={PUR} opacity={arc > 0.9 ? 1 : 0} />
        </svg>
        <Tag x={X[6] - 190} y={140} a={tChg} color={PUR}>change only the last flip</Tag>
      </FD>
      <Pair cx={500} a={e1 + 4} L1="HTTHTHH" L2="HTTHTHT" ok1={true} />
      <Pair cx={1380} a={W(scene, 1, "If they didn't")} L1="THHTTTH" L2="THHTTTT" ok1={false} />
      <FD a={e2} b={e3}>
        {Array.from({ length: 128 }, (_, i) => {
          const col = i % 16;
          const row = Math.floor(i / 16);
          const xa = 960 + (col - 7.5) * 44;
          const xb = 960 - 432 + (col >> 1) * 108 + (col & 1) * 44;
          const x = xa + (xb - xa) * p;
          const y = 330 + row * 46;
          const left = (col & 1) === 0;
          const eq = left && f >= tEach;
          return (
            <React.Fragment key={i}>
              {!left && p > 0.5 && <div style={{ position: 'absolute', left: x - 22, top: y - 3, width: 22, height: 6, background: C.line, opacity: ease(f, tPair + 12, 12) }} />}
              <div style={{ position: 'absolute', left: x - 14, top: y - 14, width: 28, height: 28, borderRadius: '50%', background: eq ? OK : p > 0.5 && !left ? '#c4cad6' : '#9aa8b8' }} />
            </React.Fragment>
          );
        })}
        <Say x={960} y={230} a={e2 + 4} b={W(scene, 2, 'sixty-four pairs') - 2} size={60} color={INK}>128 rows</Say>
        <Say x={960} y={230} a={W(scene, 2, 'sixty-four pairs')} size={60} color={GRN}>64 pairs</Say>
      </FD>
      <FD a={e3} b={e4}>
        <Eq x={960} y={330} a={e3 + 4} tex={'\\dfrac{64}{128} = \\dfrac{1}{2}'} size={90} />
        <Mid y={610} a={W(scene, 3, 'again')} gap={20}>
          <svg width={64} height={64} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GRN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 56, fontWeight: 800 }}>again!</span>
        </Mid>
      </FD>
      <FD a={e4}>
        <Mid y={250} a={e4 + 4} gap={0}>
          <div style={{ background: C.card, border: `5px solid ${GRN}`, borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 800 }}>Solution 1: start small, find the pattern</div>
        </Mid>
        <Mid y={370} a={e4 + 14} gap={0}>
          <div style={{ background: C.card, border: `5px solid ${PUR}`, borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 800 }}>Solution 2: change the last flip</div>
        </Mid>
        <Tag x={960} y={540} a={W(scene, 4, 'rather count')} color={C.blue}>count, don't think about chances</Tag>
      </FD>
    </Bg>
  );
};

// =============== TRAPS ===============
const TrapCard: React.FC<{ letter: string; tex: string; a: number; b?: number }> = ({ letter, tex, a, b }) => (
  <Card x={150} y={170} w={560} a={a} b={b} color={RED} style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '16px 34px' }}>
    <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>Choice {letter}</span>
    <Tex tex={tex} size={76} color={INK} />
  </Card>
);

const Strike: React.FC<{ cx: number; y: number; w: number; a: number }> = ({ cx, y, w, a }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 14);
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', left: cx - w / 2 - 14, top: y - 5, width: (w + 28) * p, height: 10, borderRadius: 5, background: RED }} />;
};

const IC = 1340;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0) => at(scene, i, t);
  const chain = (y: number, a: number, labels: string[], b?: number) => (
    <Mid y={y} a={a} b={b} cx={IC} gap={16}>
      {labels.map((t, k) => (
        <React.Fragment key={k}>
          {k > 0 && <span style={{ fontSize: 44, color: C.muted, fontWeight: 900 }}>→</span>}
          <div style={{ background: C.card, border: '4px solid #c4cad6', borderRadius: 20, padding: '6px 24px', fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap' }}>{t}</div>
        </React.Fragment>
      ))}
    </Mid>
  );
  const S4 = KEPT4.map((i) => R4[i]);
  const tK = W(scene, 6, 'four flips');
  const tF = W(scene, 6, 'found the');
  const tOut = W(scene, 6, 'threw out');
  const tBack = W(scene, 7, 'zero and zero');
  const slide = (i: number) => (i === 0 || i === 7 ? ease(f, tOut, 18) : 0);
  const come = (i: number) => (i === 0 || i === 7 ? ease(f, tBack, 18) : 0);
  const gx = (i: number) => 900 + (i % 2) * 340;
  const gy = (i: number) => 330 + Math.floor(i / 2) * 110;
  const oneSw = [1, 3, 7, 8, 12, 13];
  const tOne = W(scene, 9, 'One switch');
  const tTimes = W(scene, 9, 'starting with');
  const tLeaves = W(scene, 9, 'That leaves');
  const tTen = W(scene, 9, 'ten of');
  const e11 = e(10, 0);
  const st = (i: number): RS => ({
    show: -1,
    mark: -1,
    red: oneSw.includes(i) ? tOne + oneSw.indexOf(i) * 7 : i === 5 || i === 10 ? W(scene, 10, 'three switches') : undefined,
  });
  return (
    <Bg>
      {/* ---- A ---- */}
      <TrapCard letter="A" tex={'\\dfrac{1}{4}'} a={e(0, 0)} b={e(3, 0)} />
      <FD a={e(0, 0.3)} b={e(3, 0)}>
        <CoinRow L="H?????H" cx={IC} y={420} r={44} gap={14} />
      </FD>
      <FD a={e(1, 0)} b={e(2, 0)}>{null}</FD>
      {chain(540, W(scene, 1, 'Half'), ['128 rows', 'start H: 64', 'end H: 32'], e(2, 0))}
      <Eq x={IC} y={480} a={e(2, 0.05)} b={e(3, 0)} tex={'\\dfrac{32}{128} = \\dfrac{1}{4}'} size={56} strike={W(scene, 2, 'But tails') + 14} />
      <FD a={W(scene, 2, 'But tails')} b={e(3, 0)}>
        <CoinRow L="T?????T" cx={IC} y={700} r={44} gap={14} />
      </FD>
      <Tag x={IC} y={765} a={W(scene, 2, 'But tails') + 8} b={e(3, 0)} color={OK}>also equal!</Tag>

      {/* ---- E ---- */}
      <TrapCard letter="E" tex={'\\dfrac{3}{4}'} a={e(3, 0)} b={e(6, 0)} />
      <FD a={e(3, 0.3)} b={W(scene, 5, 'But tails-first')}>
        <CoinRow L="H?????T" cx={IC} y={420} r={44} gap={14} o={1} />
        <FD a={W(scene, 3, 'threw out')}>
          <Strike cx={IC} y={420} w={700} a={W(scene, 3, 'threw out')} />
        </FD>
      </FD>
      <Tag x={IC} y={310} a={W(scene, 3, 'threw out')} b={e(4, 0)} color={RED}>thrown out</Tag>
      {chain(540, W(scene, 4, 'Half'), ['128 rows', 'start H: 64', 'end T: 32'], e(6, 0))}
      <Eq x={1090} y={650} a={W(scene, 4, 'One hundred')} b={e(6, 0)} tex={'128 - 32 = 96'} size={56} strike={W(scene, 5, 'But tails-first') + 14} />
      <Eq x={1590} y={630} a={e(5, 0.05)} b={e(6, 0)} tex={'\\dfrac{96}{128} = \\dfrac{3}{4}'} size={56} strike={W(scene, 5, 'But tails-first') + 14} />
      <FD a={W(scene, 5, 'But tails-first')} b={e(6, 0)}>
        <CoinRow L="T?????H" cx={IC} y={420} r={44} gap={14} />
      </FD>
      <Tag x={IC} y={310} a={W(scene, 5, 'But tails-first') + 6} b={e(6, 0)} color={RED}>fails too!</Tag>

      {/* ---- B ---- */}
      <TrapCard letter="B" tex={'\\dfrac{3}{8}'} a={e(6, 0)} b={e(8, 0)} />
      <FD a={e(6, 0)} b={e(8, 0)}>
        <Say x={1070} y={230} a={tK} b={tF} size={52}>4 flips</Say>
        <Say x={1070} y={230} a={tF} size={52}>8 equal rows</Say>
        {S4.map((s, i) => {
          const sl = slide(i);
          const cb = come(i);
          const away = sl * (1 - cb);
          return (
            <FD key={i} a={tF + i * 3}>
              <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - 0.85 * away }}>
                {away > 0.02 && <div style={{ position: 'absolute', left: gx(i) - 110, top: gy(i) - 5, width: 220 * away, height: 10, borderRadius: 5, background: RED }} />}
                <CoinRow L={s} cx={gx(i)} y={gy(i)} r={24} gap={6} />
                <SwBars L={s} cx={gx(i)} y={gy(i)} r={24} gap={6} thick={7} col={() => 0} />
                {(i === 0 || i === 7) && cb > 0.2 && <div style={{ position: 'absolute', left: gx(i) - 100, top: gy(i) + 34, width: 200, textAlign: 'center', fontSize: 38, fontWeight: 900, color: OK, opacity: cb }}>0 = 0 ✓</div>}
              </div>
            </FD>
          );
        })}
        <Eq x={1640} y={430} a={e(7, 0.05)} b={e(8, 0)} tex={'\\dfrac{6}{16} = \\dfrac{3}{8}'} size={56} strike={W(scene, 7, 'But zero') + 10} />
      </FD>

      {/* ---- D ---- */}
      <TrapCard letter="D" tex={'\\dfrac{5}{8}'} a={e(8, 0)} b={e(11, 0)} />
      <FD a={e(8, 0)} b={e(11, 0)}>
        <Block16 x0={830} dx={215} y0={310} dy={68} r={18} gap={5} thick={6} st={(i) => ({ ...st(i), show: e(8, 0.1) + i * 3, mark: e(8, 0.1) + i * 3 })} />
        <Tag x={1190} y={200} a={W(scene, 8, 'only one-switch')} b={tOne - 6} color={RED}>only 1-switch rows fail?</Tag>
        <Tag x={1190} y={200} a={e11} color={RED}>3 switches: not equal ✗</Tag>
        <Eq x={1030} y={565} a={tTimes} tex={'3 \\times 2 = 6'} size={58} />
        <Eq x={1470} y={565} a={tLeaves} tex={'16 - 6 = 10'} size={58} />
        <Eq x={1190} y={665} a={tTen} tex={'\\dfrac{10}{16} = \\dfrac{5}{8}'} size={60} strike={e11 + 20} />
      </FD>
      <FD a={e(11, 0)}>
        <Card x={310} y={330} w={1300} a={e(11, 0) + 4} color={C.blue} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
          Switches take turns? Compare the <span style={{ color: C.blue }}>start</span> and the <span style={{ color: C.blue }}>end</span>.
        </Card>
      </FD>
    </Bg>
  );
};

// =============== VARIANT ===============
const VL = 'HTHHTTHT';
const TL7 = 'HHTHTTT';
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Card x={x} y={y} w={w} a={-10} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3 }}>
    8 fair flips. Chance that <span style={{ color: GRN, fontWeight: 900 }}>HT count</span> = <span style={{ color: PUR, fontWeight: 900 }}>TH count</span>, and each count is at least 2?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={210} y={200} w={1500} size={62} />
    <CoinRow L={VL} cx={960} y={560} r={46} gap={30} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={100} y={200} w={1200} size={54} />
    <CoinRow L={VL} cx={700} y={560} r={42} gap={26} />
    <Countdown scene={scene} seconds={5} x={1610} y={560} tick={TICK} />
  </Bg>
);
const VA: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1, 0);
  const e2 = at(scene, 2, 0);
  const e3 = at(scene, 3, 0);
  const e4 = at(scene, 4, 0);
  const tAns = endV(scene, 4);
  const f = useCurrentFrame();
  const g = ease(f, tAns, 10);
  const out = (a: number) => 1 - 0.65 * ease(f, a, 12);
  return (
    <Bg>
      <FD b={e4}>
        <Say x={960} y={170} a={W(scene, 0, 'Equal counts')} size={56}>equal counts = ends match</Say>
        <Eq x={960} y={260} a={W(scene, 0, "That's half")} tex={'\\dfrac{256}{2} = 128'} size={84} />
        <FD a={e1} b={e2}>
          <div style={{ opacity: out(W(scene, 1, 'That'))}}>
            <CoinRow L="HHHHHHHH" cx={560} y={540} r={32} gap={10} />
            <CoinRow L="TTTTTTTT" cx={560} y={630} r={32} gap={10} />
          </div>
          <Tag x={1150} y={520} a={W(scene, 1, 'no switches')} color={RED}>no switches</Tag>
          <Say x={1150} y={605} a={W(scene, 1, 'That')} size={64} color={RED}>2 rows ✗</Say>
        </FD>
        <FD a={e2} b={e4}>
          <CoinRow L="HHTTTHHH" cx={560} y={560} r={32} gap={10} />
          <SwBars L="HHTTTHHH" cx={560} y={560} r={32} gap={10} lab={30} thick={10} col={() => W(scene, 2, 'exactly')} />
          <Tag x={560} y={690} a={W(scene, 2, 'only one')} color={RED}>one HT, one TH ✗</Tag>
          <Eq x={1380} y={540} a={W(scene, 2, 'seven times')} tex={'\\dfrac{7 \\times 6}{2} = 21'} size={64} />
        </FD>
        <Eq x={1380} y={700} a={e3 + 4} tex={'21 \\times 2 = 42'} size={64} />
      </FD>
      <FD a={e4}>
        <Eq x={960} y={200} a={e4 + 4} tex={'128 - 2 - 42 = 84'} size={80} />
        <div style={{ position: 'absolute', left: 500, top: 340, width: 920, height: 330, borderRadius: 36, background: 'rgba(33,196,93,0.16)', border: `6px solid ${OK}`, opacity: g }} />
        <Eq x={960} y={400} a={W(scene, 4, 'Eighty-four over')} tex={'\\dfrac{84}{256} = \\color{#21c45d}{\\dfrac{21}{64}}'} size={100} />
        <Chime at={tAns} />
      </FD>
    </Bg>
  );
};

// =============== RECAP ===============
const Recap: SceneComponent = ({ scene }) => {
  const e1 = at(scene, 1, 0);
  return (
    <Bg>
      <Card x={260} y={190} w={1400} a={2} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        <span style={{ color: GRN }}>HT</span> and <span style={{ color: PUR }}>TH</span> switches take turns, so the counts are never more than 1 apart
      </Card>
      <Mid y={400} a={W(scene, 0, 'switches take turns')} gap={20}>
        <SChip k="HT" />
        <SChip k="TH" />
        <SChip k="HT" />
      </Mid>
      <Card x={180} y={540} w={1560} a={e1 + 4} color={OK} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, flexWrap: 'wrap' }}>
        <span>Equal exactly when first flip = last flip:</span>
        <Tex tex={'\\dfrac{1}{2}'} size={64} color={OK} />
        <span style={{ fontSize: 44, color: C.muted }}>(2 or more flips)</span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Count your own switches!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': S1S,
  'sol1-why': S1W,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 7 coins with the HT / TH switches marked ----------
export const Thumb: React.FC = () => {
  const r = 42;
  const gap = 8;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: GRN }}>HT</span> vs <span style={{ color: PUR }}>TH</span>:</span>, <span key="b">Tied?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <CoinRow L={TL7} cx={330} y={170} r={r} gap={gap} />
        <SwBars L={TL7} cx={330} y={170} r={r} gap={gap} lab={52} thick={16} col={() => -20} />
        <div style={{ position: 'absolute', left: 0, top: 380, width: 660, display: 'flex', justifyContent: 'center', gap: 30 }}>
          <SChip k="HT" size={72} />
          <SChip k="TH" size={72} />
        </div>
      </div>
    </ThumbFrame>
  );
};
