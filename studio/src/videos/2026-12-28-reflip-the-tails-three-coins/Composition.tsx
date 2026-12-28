import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-reflip-the-tails-three-coins';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GRY = '#c9ced6';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === word.toLowerCase() && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- generic blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** KaTeX drops the space around an operator at the edge of a part: give it empty neighbours. */
const opSpace = (t: string) => t.replace(/^(\+|-|=|\\times)(?=\s)/, '{}$1').replace(/([-+=:])$/, '$1{}');
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF, gap = 4,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={opSpace(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A fraction (KaTeX) + a text, on one row; both fade in at their own frames. */
const Note: React.FC<{ x: number; y: number; frac: string; fracAt: number; text: string; textAt: number; color: string; end?: number; size?: number }> = ({ x, y, frac, fracAt, text, textAt, color, end = INF, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < fracAt || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      <span style={{ opacity: ease(f, fracAt, 8), transform: `translateY(${(1 - ease(f, fracAt, 10)) * 12}px)` }}><Tex tex={frac} size={size} color={color} /></span>
      <span style={{ opacity: ease(f, textAt, 8), fontSize: 50, fontWeight: 900, color, transform: `translateY(${(1 - ease(f, textAt, 10)) * 12}px)` }}>{text}</span>
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- coins and the rows ----------
const Coin: React.FC<{ x?: number; y?: number; cs: number; v: string; fs?: number; o?: number; sc?: number; glow?: boolean; abs?: boolean }> = ({ x = 0, y = 0, cs, v, fs, o = 1, sc = 1, glow = false, abs = true }) => (
  <div style={{ position: abs ? 'absolute' : 'relative', left: abs ? x : undefined, top: abs ? y : undefined, flex: 'none', width: cs, height: cs, borderRadius: '50%', background: v === 'H' ? GRN : GRY, color: v === 'H' ? '#fff' : '#4b5260', display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: fs ?? (cs >= 64 ? 48 : Math.round(cs * 0.62)), fontWeight: 900, lineHeight: 1, opacity: o, transform: `scale(${sc})`, boxShadow: glow ? `0 0 34px 10px rgba(33,196,93,0.65)` : '0 3px 8px rgba(30,40,80,0.18)', border: glow ? `5px solid ${OK}` : 'none', boxSizing: 'border-box' }}>
    {v}
  </div>
);

/** A coin's row: its flips, then (once it shows heads) a faint H that is not flipped again. */
const ROWS_A = [['T', 'T', 'T', 'T', 'H'], ['H'], ['T', 'H']];
const TL: React.FC<{
  x: number; y: number; cs: number; gap: number; rp: number; rows?: string[][]; per?: number; t0?: number; lineAt?: number; fs?: number; glow?: boolean; o?: number;
}> = ({ x, y, cs, gap, rp, rows = ROWS_A, per = 0, t0 = -100, lineAt = -100, fs, glow = false, o = 1 }) => {
  const f = useCurrentFrame();
  const pitch = cs + gap;
  const n = Math.max(...rows.map((r) => r.length));
  const lh = 2 * rp + cs + 28;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {rows.map((r, ri) => {
        const cy = y + ri * rp;
        const stopAt = t0 + r.length * per;
        return (
          <React.Fragment key={ri}>
            {range(n).map((c) => {
              const px = x + c * pitch;
              if (c < r.length) {
                const s = t0 + c * per;
                if (f < s) return null;
                const e = per ? ease(f, s, 8) : 1;
                return <Coin key={c} x={px} y={cy + (1 - e) * -50} cs={cs} v={r[c]} fs={fs} o={e} sc={per ? 0.7 + 0.3 * pop(f, s) : 1} glow={glow && ri === 0 && c === r.length - 1} />;
              }
              return <Coin key={c} x={px} y={cy} cs={cs} v="H" fs={fs} o={0.28 * ease(f, stopAt, 8)} />;
            })}
          </React.Fragment>
        );
      })}
      {f >= lineAt && (
        <div style={{ position: 'absolute', left: x + n * pitch - gap / 2 - 4, top: y - 14, width: 8, height: lh * ease(f, lineAt, 14), borderRadius: 4, background: OK }} />
      )}
    </div>
  );
};

// ---------- the ladder ----------
const LX = 150, LW = 400, LH = 90;
const LY = (n: number) => 130 + (3 - n) * 170;
const lbl = (n: number) => (n === 0 ? 'all heads' : `${n} tail${n > 1 ? 's' : ''} left`);
const Ladder: React.FC<{ lit: Record<number, number>; tags?: Record<number, [string, number]>; pulses?: Record<number, number[]>; loops?: Record<number, number> }> = ({ lit, tags = {}, pulses = {}, loops = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 10) }}>
      {[3, 2, 1, 0].map((n) => {
        const l = lit[n] ?? INF;
        const lp = ease(f, l, 10);
        const pl = (pulses[n] ?? []).reduce((a, p) => Math.max(a, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
        const tg = tags[n];
        const lo = loops[n];
        return (
          <React.Fragment key={n}>
            <div style={{ position: 'absolute', left: LX, top: LY(n), width: LW, height: LH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: lp > 0.5 ? '#fff' : '#eceff5', border: `5px solid ${pl > 0.05 ? AMB : lp > 0.5 ? GRN : '#d5d9e4'}`, opacity: 0.45 + 0.55 * lp, transform: `scale(${1 + 0.07 * pl})`, boxShadow: lp > 0.5 ? '0 4px 14px rgba(30,40,80,0.10)' : 'none' }}>
              <span style={{ fontSize: 48, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{lbl(n)}</span>
            </div>
            {tg && <div style={{ position: 'absolute', left: LX + LW + 22, top: LY(n) + 14, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, tg[1], 8), whiteSpace: 'nowrap' }}>{tg[0]}</div>}
            {lo !== undefined && f >= lo && (
              <svg width={96} height={LH} viewBox="0 0 96 90" style={{ position: 'absolute', left: LX - 100, top: LY(n), opacity: ease(f, lo, 10), overflow: 'visible' }}>
                <path d="M94 22 C 2 -14, 2 104, 82 72" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" />
                <path d="M64 58 L86 72 L62 86" stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </React.Fragment>
        );
      })}
      {[3, 2, 1].map((n) => (
        <div key={n} style={{ position: 'absolute', left: LX + LW / 2 - 3, top: LY(n) + LH + 8, width: 6, height: 54, borderRadius: 3, background: '#cfd4e2', opacity: ease(f, 0, 10) }} />
      ))}
    </div>
  );
};

/** "W" with the chip under it ("2 coins"). */
const WBlock: React.FC<{ chipAt: number; wAt: number; label: string; x?: number; y?: number }> = ({ chipAt, wAt, label, x = 1700, y = 130 }) => (
  <>
    <Label x={x} y={y} start={wAt} size={96} weight={900} color={VIO} center>W</Label>
    <Chip x={x} y={y + 120} start={chipAt} color={VIO} size={48} center>{label}</Chip>
  </>
);

// ---------- question card, choices ----------
const CHOICES: [string, string][] = [['A', T`\dfrac87`], ['B', T`\dfrac52`], ['C', T`\dfrac{22}{7}`], ['D', T`\dfrac72`], ['E', T`\dfrac{11}{3}`]];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Three fair coins')} are flipped in round 1. In each later round, every coin {mk(m2, 'still showing tails')} is flipped again. This stops after the first round in which {mk(m3, 'all three coins show heads')}. What is the {mk(m4, 'expected number of rounds')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([L, tex], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{L}</span>
            <Tex tex={tex} size={size} />
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// small mini rows for the card scenes
const MiniTL: React.FC<{ y: number; lineAt?: number }> = ({ y, lineAt }) => <TL x={300} y={y} cs={64} gap={10} rp={74} lineAt={lineAt} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const all = wd(scene, 0, 'all');
  const gu = wd(scene, 0, 'guess');
  return (
    <>
      <TL x={300} y={260} cs={90} gap={16} rp={140} per={24} t0={20} lineAt={all} />
      <Label x={1360} y={300} start={gu} size={230} weight={900} color={VIO} center>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const k = ease(useCurrentFrame(), 0, 26);
  const pulses = [wd(scene, 4, 'eight'), wd(scene, 4, 'five'), wd(scene, 4, 'twenty-two'), wd(scene, 5, 'seven'), wd(scene, 5, 'eleven')];
  return (
    <>
      <TL x={300} y={260 - 130 * k} cs={90 - 26 * k} gap={16 - 6 * k} rp={140 - 66 * k} />
      <QCard x={60} y={365} w={1800} sz={48} m1={wd(scene, 0, 'three')} m2={wd(scene, 1, 'still')} m3={wd(scene, 2, 'all')} m4={wd(scene, 3, 'expected')} />
      <ChoiceRow x={60} y={640} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wd(scene, 0, 'expected');
  const lk = wd(scene, 0, 'stays');
  const arrowAt = wd(scene, 1, 'last');
  return (
    <>
      <MiniTL y={130} lineAt={arrowAt} />
      <QCard x={60} y={365} w={1800} sz={48} />
      <ChoiceRow x={60} y={640} size={48} />
      <Label x={900} y={130} start={a1} size={48} weight={900} color={GRN}>Expected = average</Label>
      {f >= lk && (
        <div style={{ position: 'absolute', left: 900, top: 205, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, lk, 10) }}>
          <Coin cs={64} v="H" abs={false} />
          <div style={{ position: 'relative', width: 44, height: 56 }}>
            <div style={{ position: 'absolute', left: 8, top: 0, width: 28, height: 30, boxSizing: 'border-box', border: `7px solid ${C.ink}`, borderBottom: 'none', borderRadius: '16px 16px 0 0' }} />
            <div style={{ position: 'absolute', left: 0, top: 26, width: 44, height: 30, borderRadius: 8, background: C.ink }} />
          </div>
          <span style={{ fontSize: 48, fontWeight: 900, color: C.ink }}>stays heads</span>
        </div>
      )}
      {f >= arrowAt && (
        <div style={{ position: 'absolute', left: 690, top: 238, width: 100, height: 14, opacity: ease(f, arrowAt, 10) }}>
          <svg width={100} height={40} viewBox="0 0 100 40" style={{ position: 'absolute', left: 0, top: -10 }}>
            <path d="M96 20 L14 20 M32 6 L12 20 L32 34" stroke={OK} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      )}
      <Label x={820} y={285} start={arrowAt} size={48} weight={900} w={1000}>The rounds stop at the LAST head</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1300} sz={48} />
    <ChoiceRow x={60} y={450} size={48} />
    <MiniTL y={606} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: one coin ----------
const S1One: SceneComponent = ({ scene }) => {
  const oneF = wd(scene, 0, 'one');
  const half = wd(scene, 0, 'half');
  const twoR = wd(scene, 1, 'two');
  const start = wd(scene, 1, 'start');
  const w1 = wd(scene, 1, 'w');
  return (
    <>
      <Ladder lit={{ 1: oneF, 0: half }} tags={{ 1: ['2 rounds', twoR] }} pulses={{ 0: [half], 1: [start] }} loops={{ 1: start }} />
      <WBlock chipAt={oneF} wAt={w1} label="1 coin" />
      <Win from={oneF}>
        <Coin x={1470} y={232} cs={90} v="T" />
      </Win>
      <Win from={half}>
        <div style={{ position: 'absolute', left: 580, top: 336, width: 580, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${OK}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px', whiteSpace: 'nowrap' }}>
          <Coin cs={90} v="H" abs={false} fs={56} />
          <Tex tex={T`\dfrac12`} size={48} color={OK} />
          <span style={{ fontSize: 48, fontWeight: 900, color: OK }}>→ all heads</span>
        </div>
      </Win>
      <Win from={start}>
        <div style={{ position: 'absolute', left: 1190, top: 336, width: 680, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${AMB}`, borderRadius: 30, display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px', whiteSpace: 'nowrap' }}>
          <Coin cs={90} v="T" abs={false} fs={56} />
          <Tex tex={T`\dfrac12`} size={48} color={AMB} />
          <div style={{ lineHeight: 1.15, fontSize: 48, fontWeight: 900, color: AMB }}>↺ 1 tail left<br />start over</div>
        </div>
      </Win>
      <Chip x={860} y={515} start={wd(scene, 1, 'average')} color={VIO} soft size={48}>W = average number of rounds</Chip>
      <EqSplit x={600} y={620} size={62} parts={[[T`W =`, w1], [T`1`, wd(scene, 1, 'one')], [T`+ \dfrac12 W`, wd(scene, 1, 'plus')]]} />
      <EqSplit x={1250} y={625} size={88} color={GRN} parts={[[T`W = 2`, twoR]]} />
      <Label x={600} y={782} start={wd(scene, 1, 'one')} size={48} color={C.muted} weight={700}>1 = this round</Label>
    </>
  );
};

// ---------- solution 1: two coins ----------
const PAIRS: [string, number, number][] = [['TT', 0, 0], ['TH', 1, 0], ['HT', 0, 1], ['HH', 1, 1]];
const S1Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wd(scene, 0, 'two');
  const wAt = wd(scene, 0, 'w');
  const four = wd(scene, 0, 'four');
  const hh = wd(scene, 1, 'head');
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const exact = wd(scene, 2, 'exactly');
  const GX = 900, GY = 250;
  const cellApp = [four, four + 12, four + 24, four + 36];
  const hot = (i: number) => {
    if (i === 0) return f >= wd(scene, 1, 'tails') && f < hh - 4;
    if (i === 3) return f >= hh && f < L3;
    return f >= exact + 20 && f < L4;
  };
  const colr = (i: number) => (i === 0 ? AMB : i === 3 ? OK : VIO);
  return (
    <>
      <Ladder lit={{ 2: 0, 1: 0, 0: 0 }} tags={{ 1: ['2 rounds', -1], 2: ['8/3 rounds', wd(scene, 4, 'eight')] }} pulses={{ 2: [wd(scene, 1, 'back')], 0: [wd(scene, 1, 'done')], 1: [wd(scene, 2, 'two', 1)] }} loops={{ 2: wd(scene, 1, 'back') }} />
      <WBlock chipAt={tw} wAt={wAt} label="2 coins" />
      {PAIRS.map(([p, c, r], i) => {
        const s = cellApp[i];
        if (f < s) return null;
        const pp = pop(f, s);
        const h = hot(i);
        return (
          <div key={p} style={{ position: 'absolute', left: GX + c * 190, top: GY + r * 112, width: 170, height: 100, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${h ? colr(i) : '#e3e6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: ease(f, s, 6), transform: `scale(${Math.min(1, pp) * (h ? 1.05 : 1)})`, boxShadow: h ? `0 0 0 6px ${colr(i)}22` : '0 4px 14px rgba(30,40,80,0.08)' }}>
            <Coin cs={56} v={p[0]} abs={false} fs={48} />
            <Coin cs={56} v={p[1]} abs={false} fs={48} />
          </div>
        );
      })}
      <Note x={1300} y={318} frac={T`\dfrac14`} fracAt={wd(scene, 1, 'one')} text="↺ start over" textAt={wd(scene, 1, 'back')} color={AMB} end={L3} />
      <Note x={1300} y={494} frac={T`\dfrac14`} fracAt={wd(scene, 1, 'one', 1)} text="→ all heads" textAt={wd(scene, 1, 'done')} color={OK} end={L3} />
      <Note x={1300} y={670} frac={T`\dfrac24`} fracAt={wd(scene, 2, 'two')} text="→ 1 tail left" textAt={wd(scene, 2, 'then')} color={VIO} end={L3} />
      <EqSplit x={860} y={490} size={60} parts={[[T`W =`, wd(scene, 3, 'w')], [T`1`, wd(scene, 3, 'one')], [T`+ \dfrac14 W`, wd(scene, 3, 'plus')], [T`+ \dfrac12 \times 2`, wd(scene, 3, 'plus', 1)]]} />
      <EqSplit x={860} y={675} size={60} parts={[[T`\dfrac34 W = 2`, wd(scene, 4, 'three')]]} />
      <EqSplit x={1300} y={662} size={72} color={GRN} parts={[[T`W = \dfrac83`, wd(scene, 4, 'eight')]]} />
    </>
  );
};

// ---------- solution 1: three coins ----------
const GROUPS: string[][] = [['TTT'], ['HTT', 'THT', 'TTH'], ['HHT', 'HTH', 'THH'], ['HHH']];
const GCOL = [AMB, VIO, GRN, OK];
const GROW0 = [130, 236, 450, 664];
const S1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const each = wd(scene, 0, 'eight');
  const act: [number, number][] = [[L2, wd(scene, 1, 'three', 1) - 6], [L3, L4], [L4, L5], [wd(scene, 1, 'three', 1) - 6, L3]];
  let idx = 0;
  const rowsEls = GROUPS.map((g, gi) =>
    g.map((r, ri) => {
      const s = each + idx++ * 7;
      const y = GROW0[gi] + ri * 64;
      if (f < s) return null;
      const p = pop(f, s);
      return (
        <div key={`${gi}${ri}`} style={{ position: 'absolute', left: 592, top: y, width: 184, height: 56, opacity: ease(f, s, 6), transform: `scale(${Math.min(1, p)})` }}>
          {r.split('').map((v, ci) => <Coin key={ci} x={ci * 64} y={0} cs={56} v={v} fs={48} />)}
        </div>
      );
    }),
  );
  const gcenter = (gi: number) => GROW0[gi] + (GROUPS[gi].length * 64 - 8) / 2;
  const ans = wd(scene, 8, 'twenty-two', 0, 6);
  const end7 = lineEnd(scene, 8);
  return (
    <>
      <Ladder lit={{ 3: 0, 2: 0, 1: 0, 0: 0 }} pulses={{ 3: [wd(scene, 1, 'back')], 0: [wd(scene, 1, 'done')], 2: [wd(scene, 2, 'two')], 1: [wd(scene, 3, 'one')] }} loops={{ 3: wd(scene, 1, 'back') }} />
      <WBlock chipAt={wd(scene, 0, 'three')} wAt={wd(scene, 0, 'w')} label="3 coins" />
      <Win from={each - 4} to={L5}>
        {GROUPS.map((g, gi) => {
          const [a, b] = act[gi];
          const on = f >= a && f < b;
          return (
            <React.Fragment key={gi}>
              <div style={{ position: 'absolute', left: 580, top: GROW0[gi] - 4, width: 208, height: g.length * 64 - 0, borderRadius: 22, background: on ? `${GCOL[gi]}26` : 'transparent', border: on ? `4px solid ${GCOL[gi]}` : '4px solid transparent', boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: 806, top: GROW0[gi] + 2, width: 8, height: g.length * 64 - 12, borderRadius: 4, background: GCOL[gi], opacity: 0.7 }} />
            </React.Fragment>
          );
        })}
        {rowsEls}
      </Win>
      <Win from={0} to={L5}>
        <Note x={832} y={gcenter(0) - 66} frac={T`\dfrac18`} fracAt={wd(scene, 1, 'one')} text="↺ 3 tails left" textAt={wd(scene, 1, 'back')} color={AMB} end={L3} size={56} />
        <Note x={832} y={gcenter(3) - 66} frac={T`\dfrac18`} fracAt={wd(scene, 1, 'one', 1)} text="→ all heads" textAt={wd(scene, 1, 'done')} color={OK} end={L3} size={56} />
        <Note x={832} y={gcenter(1) - 66} frac={T`\dfrac38`} fracAt={wd(scene, 2, 'three')} text="→ 2 tails left" textAt={wd(scene, 2, 'two')} color={VIO} end={L4} size={56} />
        <Label x={1262} y={gcenter(1) - 28} start={wd(scene, 2, 'eight', 1)} end={L4} size={50} weight={900} color={VIO}>8/3 rounds</Label>
        <Note x={832} y={gcenter(2) - 66} frac={T`\dfrac38`} fracAt={wd(scene, 3, 'three')} text="→ 1 tail left" textAt={wd(scene, 3, 'one')} color={GRN} end={L5} size={56} />
        <Label x={1262} y={gcenter(2) - 28} start={wd(scene, 3, 'two', 1)} end={L5} size={50} weight={900} color={GRN}>2 rounds</Label>
      </Win>
      <EqSplit x={580} y={130} size={56} end={at(scene, 8) + 4} parts={[
        [T`W =`, wd(scene, 4, 'w')],
        [T`1`, wd(scene, 4, 'one')],
        [T`+ \dfrac18 W`, wd(scene, 4, 'eighth')],
        [T`+ \dfrac38`, wd(scene, 5, 'three')],
        [T`\times \dfrac83`, wd(scene, 5, 'eight')],
        [T`+ \dfrac38`, wd(scene, 5, 'three', 2)],
        [T`\times 2`, wd(scene, 5, 'two')],
      ]} />
      <EqSplit x={580} y={295} size={56} end={at(scene, 8) + 4} parts={[[T`\dfrac78 W =`, wd(scene, 6, 'seven')], [T`1 + 1 + \dfrac34`, wd(scene, 6, 'seven', 0, 12)]]} />
      <EqSplit x={580} y={460} size={56} end={at(scene, 8) + 4} parts={[[T`\dfrac78 W = \dfrac{11}{4}`, wd(scene, 6, 'eleven')]]} />
      <EqSplit x={580} y={625} size={56} end={at(scene, 8) + 4} parts={[[T`W = \dfrac{11}{4}`, wd(scene, 7, 'multiply')], [T`\times \dfrac87`, wd(scene, 7, 'eight')]]} />
      <EqSplit x={580} y={230} size={130} color={OK} parts={[[T`W = \dfrac{22}{7}`, ans]]} />
      <ChoiceRow x={600} y={680} size={48} start={wd(scene, 8, 'twenty-two')} greenAt={wd(scene, 8, 'c')} />
      <Confetti x={1000} y={420} start={ans} seed={7} />
      <Chime start={end7} />
    </>
  );
};

// ---------- solution 2: add up the chances ----------
const BARS = [1, 7 / 8, 37 / 64, 169 / 512, 721 / 4096, 2977 / 32768];
const BarChart: React.FC<{ x: number; base: number; maxH: number; bw: number; gap: number; axisAt: number; barAt: number; per: number; end?: number; titleAt?: number; title?: boolean }> = ({ x, base, maxH, bw, gap, axisAt, barAt, per, end = INF, titleAt = INF, title = false }) => {
  const f = useCurrentFrame();
  if (f < axisAt || f >= end) return null;
  const W = BARS.length * (bw + gap) + gap;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, axisAt, 10) * (1 - ease(f, end - 8, 8)) }}>
      <div style={{ position: 'absolute', left: x, top: base - maxH - 20, width: 6, height: maxH + 20, background: '#8d9ab3', borderRadius: 3 }} />
      <div style={{ position: 'absolute', left: x, top: base, width: W * ease(f, axisAt, 16), height: 6, background: '#8d9ab3', borderRadius: 3 }} />
      {BARS.map((v, i) => {
        const s = barAt + i * per;
        const h = maxH * v * ease(f, s, 14);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x + gap + i * (bw + gap) + 6, top: base - h, width: bw, height: h, borderRadius: '10px 10px 0 0', background: i === 0 ? GRN : `rgba(12,194,129,${0.9 - i * 0.08})` }} />
            <div style={{ position: 'absolute', left: x + gap + i * (bw + gap) + 6, top: base + 14, width: bw, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, s, 10) }}>{i + 1}</div>
          </React.Fragment>
        );
      })}
      {title && f >= titleAt && <div style={{ position: 'absolute', left: x, top: base - maxH - 164, fontSize: 50, fontWeight: 900, lineHeight: 1.2, opacity: ease(f, titleAt, 10), whiteSpace: 'nowrap' }}>Chance that we need<br />round m</div>}
    </div>
  );
};

const ROWS_S = [['T', 'T', 'T', 'H'], ['H'], ['T', 'H']];
const S2Tail: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9);
  const RX = 900;
  const cnt = [wd(scene, 1, 'one'), wd(scene, 1, 'two'), wd(scene, 1, 'three'), wd(scene, 1, 'and', 0, 10)];
  const kx = (k: number) => 160 + k * 300;
  return (
    <>
      <BarChart x={100} base={740} maxH={440} bw={90} gap={22} axisAt={wd(scene, 0, 'add')} barAt={wd(scene, 0, 'round')} per={10} end={L7} titleAt={wd(scene, 0, 'chance')} title />
      <Win from={L2} to={L3}>
        <TL x={1010} y={200} cs={80} gap={16} rp={100} rows={ROWS_S} />
        {range(4).map((c) => {
          const s = cnt[c];
          if (f < s) return null;
          return (
            <React.Fragment key={c}>
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 190, width: 96, height: 320, borderRadius: 20, background: 'rgba(123,97,255,0.14)', border: `4px solid ${VIO}`, opacity: ease(f, s, 8), boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 126, width: 96, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, s, 8) }}>{c + 1}</div>
              <div style={{ position: 'absolute', left: 1010 + c * 96 - 8, top: 520, width: 96, textAlign: 'center', fontSize: 52, fontWeight: 900, color: OK, opacity: ease(f, s + 4, 8), transform: `translateY(${(1 - ease(f, s + 4, 10)) * -16}px)` }}>+1</div>
            </React.Fragment>
          );
        })}
        <Label x={1010} y={620} start={wd(scene, 1, 'counted')} size={60} weight={900} color={OK}>counted 4 times</Label>
      </Win>
      <Win from={L3} to={L7}>
        <Label x={RX} y={150} start={wd(scene, 2, 'more')} size={52}>We need more than k rounds</Label>
        <Label x={RX} y={218} start={wd(scene, 2, 'unless')} size={52}>unless all 3 got a head in k flips</Label>
      </Win>
      <Win from={L4} to={L7}>
        <EqSplit x={RX} y={300} size={68} parts={[[T`x =`, wd(scene, 3, 'x')], [T`\left(\dfrac12\right)^k`, wd(scene, 3, 'one', 1)]]} />
        <Label x={RX} y={530} start={wd(scene, 3, 'one')} size={48} color={C.muted}>chance one coin has no head yet</Label>
      </Win>
      <Win from={L5} to={L7}>
        <EqSplit x={RX} y={600} size={60} parts={[
          [T`\text{need it} =`, wd(scene, 4, 'chance')],
          [T`1 -`, wd(scene, 4, 'one')],
          [<Tex key="e" tex={f >= wd(scene, 4, 'cubed') ? T`(1 - x)^3` : T`(1 - x)^{\textcolor{transparent}{3}}`} size={60} />, wd(scene, 4, 'one', 1)],
        ]} />
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={RX} y={700} size={64} parts={[[T`= 3x`, wd(scene, 5, 'three')], [T`- 3x^2`, wd(scene, 5, 'minus')], [T`+ x^3`, wd(scene, 5, 'plus')]]} />
      </Win>
      <Win from={L7} to={L10 + 600}>
        <Eq x={160} y={130} start={L7} tex={T`\text{need it} = 3x - 3x^2 + x^3`} size={60} />
      </Win>
      <Win from={L7} to={L9}>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: kx(k), top: 235, width: 260, height: 250, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${VIO}`, opacity: ease(f, wd(scene, 6, ['zero', 'one', 'two'][k]), 8), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={`k = ${k}`} size={54} color={VIO} />
            <span style={{ height: 140, display: 'flex', alignItems: 'center', opacity: ease(f, wd(scene, 6, 'one', k + 1), 8) }}>
              <Tex tex={k === 0 ? T`x = 1` : k === 1 ? T`x = \dfrac12` : T`x = \dfrac14`} size={50} />
            </span>
          </div>
        ))}
        <Eq x={1060} y={295} start={wd(scene, 6, 'fourth', 0, 14)} tex={T`\dots`} size={80} />
        <EqSplit x={1220} y={305} size={72} color={GRN} parts={[[T`x : \text{sum} = 2`, wd(scene, 6, 'total')]]} />
      </Win>
      <Win from={L8} to={L9}>
        <EqSplit x={160} y={520} size={64} parts={[[T`x^2 :`, wd(scene, 7, 'x')], [T`\text{sum} = \dfrac43`, wd(scene, 7, 'four')]]} />
        <Eq x={160} y={708} start={wd(scene, 7, 'four', 0, 20)} tex={T`1 + \dfrac14 + \dfrac1{16} + \dots = \dfrac43`} size={48} color={C.muted} />
        <Eq x={960} y={708} start={wd(scene, 7, 'eight', 0, 20)} tex={T`1 + \dfrac18 + \dfrac1{64} + \dots = \dfrac87`} size={48} color={C.muted} />
        <EqSplit x={960} y={520} size={64} parts={[[T`x^3 :`, wd(scene, 7, 'x', 1)], [T`\text{sum} = \dfrac87`, wd(scene, 7, 'eight')]]} />
      </Win>
      <Win from={L9} to={L10 + 600}>
        <EqSplit x={160} y={280} size={72} parts={[[T`3 \times 2`, wd(scene, 8, 'three')], [T`- 3 \times \dfrac43`, wd(scene, 8, 'minus')], [T`+ \dfrac87`, wd(scene, 8, 'plus')]]} />
        <EqSplit x={940} y={235} size={110} color={OK} parts={[[T`= \dfrac{22}{7}`, wd(scene, 8, 'twenty-two')]]} />
      </Win>
      <Win from={L10} to={L10 + 600}>
        <Label x={160} y={560} start={wd(scene, 9, 'choose')} size={50} color={C.muted}>When to use it</Label>
        <Chip x={160} y={630} start={wd(scene, 9, 'many')} color={GRN} soft size={50}>many coins → one formula, no chain of cases</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; on: [number, number]; letter: string; val: string; strike?: number; children: React.ReactNode }> = ({ x, y, w, h, start, on, letter, val, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = f >= on[0] && f < on[1];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (act ? 1 : 0.4), transform: `scale(${act ? 1 : 0.985})` }}>
      <div style={{ position: 'absolute', left: 26, top: 14, display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{letter}</div>
        <div style={{ position: 'relative', marginLeft: 24 }}>
          <Tex tex={val} size={64} color={RED} />
          {f >= strike && <div style={{ position: 'absolute', left: -16, top: '62%', width: `${ease(f, strike, 12) * 140}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-32deg)', transformOrigin: '0 50%' }} />}
        </div>
      </div>
      {children}
    </div>
  );
};
const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; o?: number }> = ({ x, y, children, o = 1 }) => <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap' }}>{children}</div>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const aOn: [number, number] = [L(0), L(1)], bOn: [number, number] = [L(1), L(4)], dOn: [number, number] = [L(4), L(6)], eOn: [number, number] = [L(6), INF];
  const fade = (s: number) => ease(f, s, 8);
  const TY = 160, TH = 590;
  // card E, to scale (120 px = 1 round): the amber "whole round" shrinks to what the third coin really adds, 10/21 of a round
  const shrink = ease(f, wd(scene, 7, 'less'), 20);
  const amberW = 120 * (1 - shrink * (1 - 10 / 21));
  const loopX = wd(scene, 1, 'start-over');
  const tailsAt = wd(scene, 3, 'tails');
  const txt = (color: string): React.CSSProperties => ({ fontSize: 52, fontWeight: 900, color });
  return (
    <>
      <Win to={L(4)}>
        <TCard x={40} y={TY} w={880} h={TH} start={wd(scene, 0, 'choice')} on={aOn} letter="A" val={T`\dfrac87`} strike={wd(scene, 0, 'not')}>
          <Abs x={270} y={26} o={fade(wd(scene, 0, 'least'))}>
            <div style={{ display: 'flex', gap: 10 }}>
              <Coin cs={64} v="H" abs={false} /><Coin cs={64} v="T" abs={false} /><Coin cs={64} v="T" abs={false} />
            </div>
          </Abs>
          <Abs x={270} y={104} o={fade(wd(scene, 0, 'least'))}><span style={txt(RED)}>at least 1 head</span></Abs>
          <EqSplit x={40} y={230} size={60} parts={[[T`W = 1 + \dfrac18 W`, wd(scene, 0, 'average')], [T`\;\Rightarrow\; W = \dfrac87`, wd(scene, 0, 'wait', 0, 10)]]} />
          <Abs x={40} y={440} o={fade(wd(scene, 0, 'not'))}><span style={txt(RED)}>not all 3</span></Abs>
        </TCard>
        <TCard x={940} y={TY} w={930} h={TH} start={wd(scene, 1, 'choice')} on={bOn} letter="B" val={T`\dfrac52`} strike={wd(scene, 3, 'longer')}>
          {f < tailsAt && [0, 1].map((i) => (
            <Abs key={i} x={270 + i * 300} y={50} o={fade(wd(scene, 1, 'left'))}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, fontSize: 48, fontWeight: 900, color: C.ink, height: 66 }}>
                {3 - i} tails{' '}
                <span style={{ position: 'relative', color: AMB, fontSize: 60 }}>
                  ↺
                  {f >= loopX && <span style={{ position: 'absolute', left: -8, top: '76%', width: `${ease(f, loopX, 12) * 160}%`, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-40deg)', transformOrigin: '0 50%' }} />}
                </span>
              </div>
            </Abs>
          ))}
          {f >= tailsAt && (
            <Abs x={250} y={50} o={fade(tailsAt)}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 66 }}>
                <Coin cs={56} fs={48} v="T" abs={false} /><Coin cs={56} fs={48} v="T" abs={false} /><Coin cs={56} fs={48} v="T" abs={false} />
                <span style={{ fontSize: 56, fontWeight: 900, color: AMB, margin: '0 8px' }}>↺</span>
                <span style={{ fontSize: 48, fontWeight: 900, color: RED, opacity: fade(wd(scene, 3, 'longer')) }}>5/2 is too short</span>
              </div>
            </Abs>
          )}
          <EqSplit x={40} y={182} size={56} parts={[[T`2 \text{ coins}:`, wd(scene, 2, 'two')], [T`1 + \dfrac12 \times 2`, wd(scene, 2, 'need')], [T`= 2`, wd(scene, 2, 'rounds')]]} />
          <EqSplit x={40} y={350} size={56} parts={[[T`3 \text{ coins}:`, wd(scene, 2, 'three')], [T`1`, wd(scene, 2, 'one')], [T`+ \dfrac34`, wd(scene, 2, 'three', 1)], [T`+ \dfrac34`, wd(scene, 2, 'three', 2)], [T`= \dfrac52`, wd(scene, 2, 'three', 2, 24)]]} />
          <Abs x={40} y={502} o={fade(wd(scene, 2, 'three', 2))}><span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>each 3/4 is 3/8 × 2</span></Abs>
        </TCard>
      </Win>
      <Win from={L(4)}>
        <TCard x={40} y={TY} w={880} h={TH} start={wd(scene, 4, 'choice')} on={dOn} letter="D" val={T`\dfrac72`} strike={wd(scene, 5, 'not')}>
          <EqSplit x={270} y={14} size={64} parts={[[T`2`, wd(scene, 4, 'two', 1)], [T`+ 1`, wd(scene, 4, 'plus')], [T`+ \dfrac12`, wd(scene, 4, 'plus', 1)], [T`= \dfrac72`, wd(scene, 4, 'half', 0, 6)]]} />
          <EqSplit x={40} y={230} size={64} parts={[[T`2 \text{ coins}:`, wd(scene, 5, 'second')], [T`2`, wd(scene, 5, 'coin')], [T`+ \dfrac23`, wd(scene, 5, 'two')], [T`= \dfrac83`, wd(scene, 5, 'eight')]]} />
          <Abs x={40} y={440} o={fade(wd(scene, 5, 'not'))}><span style={txt(RED)}>not 3</span></Abs>
        </TCard>
        <TCard x={940} y={TY} w={930} h={TH} start={wd(scene, 6, 'choice')} on={eOn} letter="E" val={T`\dfrac{11}{3}`} strike={wd(scene, 7, 'less', 0, 6)}>
          <div style={{ position: 'absolute', left: 270, top: 60, width: 320, height: 64, borderRadius: 14, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fade(wd(scene, 6, 'third')) }}>8/3</div>
          <div style={{ position: 'absolute', left: 594, top: 60, width: amberW, height: 64, borderRadius: 14, background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: fade(wd(scene, 6, 'whole')), overflow: 'hidden' }}>{shrink < 0.1 ? '+1' : ''}</div>
          <EqSplit x={40} y={230} size={64} parts={[[T`\dfrac83`, wd(scene, 7, 'eight')], [T`+ 1`, wd(scene, 7, 'plus')], [T`= \dfrac{11}{3}`, wd(scene, 7, 'one', 0, 10)]]} />
          {f >= wd(scene, 7, 'together') && (
            <div style={{ position: 'absolute', left: 770, top: 40, width: 100, boxSizing: 'border-box', border: `5px solid ${VIO}`, borderRadius: 22, padding: 13, display: 'flex', flexDirection: 'column', gap: 10, opacity: fade(wd(scene, 7, 'together')) }}>
              <Coin cs={64} v="T" abs={false} /><Coin cs={64} v="T" abs={false} /><Coin cs={64} v="T" abs={false} />
            </div>
          )}
          <Abs x={40} y={440} o={fade(wd(scene, 7, 'less'))}><span style={txt(RED)}>adds less than 1 round</span></Abs>
        </TCard>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; sz: number }> = ({ w, x, y, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Same three coins, reflipping only the tails. Stop after the first round in which <span style={{ color: VIO, fontWeight: 900 }}>at least two</span> coins show heads. Expected number of rounds?
    </div>
  );
};
const Coins3: React.FC<{ x: number; y: number; at?: number; vals?: string; cs?: number }> = ({ x, y, at: a = 0, vals = 'TTT', cs = 90 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.split('').map((v, i) => <Coin key={i} x={x + i * (cs + 16)} y={y} cs={cs} v={v} o={ease(f, a + i * 6, 8)} sc={0.7 + 0.3 * pop(f, a + i * 6)} />)}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const sm = wd(scene, 0, 'same');
  const lt = wd(scene, 0, 'least');
  return (
    <>
      <VCard x={160} y={170} w={1600} sz={56} />
      <Coins3 x={160} y={560} at={sm} />
      <Label x={560} y={580} start={wd(scene, 0, 'reflips')} size={52} weight={900} color={VIO}>reflip only the tails</Label>
      <Chip x={160} y={720} start={sm + 12} end={lt} color={GRN} soft size={52}>stop: all 3 heads</Chip>
      <Chip x={160} y={720} start={lt} color={VIO} size={52}>stop: at least 2 heads</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={170} w={1280} sz={52} />
    <Coins3 x={60} y={600} />
    <Countdown scene={scene} seconds={5} x={1650} y={600} tick={TICK} />
  </>
);

const GROUPS_V: string[][] = [['TTT'], ['HTT', 'THT', 'TTH'], ['HHT', 'HTH', 'THH', 'HHH']];
const GCOL_V = [AMB, VIO, OK];
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3), L5 = at(scene, 5);
  const ans = wd(scene, 7, 'twelve', 0, 8);
  const end8 = lineEnd(scene, 7);
  const gy = (gi: number) => GROW0[gi];
  const gh = (gi: number) => GROUPS_V[gi].length * 64;
  const gcenter = (gi: number) => gy(gi) + (gh(gi) - 8) / 2;
  const starts = [wd(scene, 3, 'three'), wd(scene, 4, 'one'), wd(scene, 4, 'otherwise')];
  return (
    <>
      <Win from={0} to={L3 + 6}>
        <Coins3 x={160} y={140} at={wd(scene, 0, 'already')} vals="HTT" />
        <Chip x={560} y={160} start={wd(scene, 0, 'need')} color={VIO} soft size={48}>need 1 more head</Chip>
        <Note x={760} y={290} frac={T`\dfrac14`} fracAt={wd(scene, 1, 'one')} text="TT: start over" textAt={wd(scene, 1, 'start')} color={AMB} />
        <EqSplit x={160} y={280} size={64} parts={[[T`W =`, wd(scene, 1, 'w')], [T`1`, wd(scene, 1, 'one', 1)], [T`+ \dfrac14 W`, wd(scene, 1, 'plus')]]} />
        <EqSplit x={160} y={450} size={64} parts={[[T`\dfrac34 W = 1`, at(scene, 2)]]} />
        <EqSplit x={160} y={630} size={88} color={GRN} parts={[[T`W = \dfrac43`, wd(scene, 2, 'four')]]} />
        <Label x={700} y={690} start={wd(scene, 2, 'three')} size={48} weight={900} color={VIO}>1 head so far: 4/3 rounds</Label>
        <WBlock chipAt={wd(scene, 0, 'already')} wAt={wd(scene, 1, 'w')} label="1 head" />
      </Win>
      <Win from={L3 - 4} to={L5}>
        <WBlock chipAt={wd(scene, 3, 'start')} wAt={wd(scene, 3, 'w')} label="start" />
        {GROUPS_V.map((g, gi) => {
          const s = starts[gi];
          if (f < s) return null;
          return (
            <React.Fragment key={gi}>
              <div style={{ position: 'absolute', left: 548, top: gy(gi) - 4, width: 208, height: gh(gi), borderRadius: 22, boxSizing: 'border-box', border: `4px solid ${GCOL_V[gi]}`, background: `${GCOL_V[gi]}26`, opacity: ease(f, s, 8) }} />
              {g.map((r, ri) => (
                <div key={ri} style={{ position: 'absolute', left: 560, top: gy(gi) + ri * 64, width: 184, height: 56, opacity: ease(f, s + ri * 5, 6) }}>
                  {r.split('').map((v, ci) => <Coin key={ci} x={ci * 64} y={0} cs={56} v={v} fs={48} />)}
                </div>
              ))}
            </React.Fragment>
          );
        })}
        <Note x={800} y={gcenter(0) - 66} frac={T`\dfrac18`} fracAt={wd(scene, 3, 'one')} text="↺ start over" textAt={wd(scene, 3, 'start', 1)} color={AMB} size={56} />
        <Note x={800} y={gcenter(1) - 66} frac={T`\dfrac38`} fracAt={wd(scene, 4, 'three')} text="→ 4/3 rounds" textAt={wd(scene, 4, 'four')} color={VIO} size={56} />
        <Label x={800} y={gcenter(2) - 28} start={wd(scene, 4, 'otherwise')} size={56} weight={900} color={OK}>→ done</Label>
      </Win>
      <EqSplit x={160} y={125} size={60} parts={[[T`W =`, wd(scene, 5, 'w')], [T`1`, wd(scene, 5, 'one')], [T`+ \dfrac18 W`, wd(scene, 5, 'eighth')], [T`+ \dfrac38`, wd(scene, 5, 'three')], [T`\times \dfrac43`, wd(scene, 5, 'four')]]} />
      <EqSplit x={160} y={300} size={60} parts={[[T`\dfrac78 W =`, wd(scene, 6, 'seven')], [T`1 + \dfrac12`, wd(scene, 6, 'seven', 0, 12)]]} />
      <EqSplit x={160} y={475} size={60} parts={[[T`\dfrac78 W = \dfrac32`, wd(scene, 6, 'three')]]} />
      <EqSplit x={160} y={650} size={60} parts={[[T`W = \dfrac32 \times \dfrac87`, wd(scene, 6, 'answer')]]} />
      <EqSplit x={900} y={470} size={120} color={OK} parts={[[T`W = \dfrac{12}{7}`, ans]]} />
      <Confetti x={1100} y={420} start={ans} seed={11} />
      <Chime start={end8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const fl = wd(scene, 1, 'flip');
  const toss = ['H', 'T', 'H'];
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={100} y={190} start={wd(scene, 0, 'average')} size={88} weight={900} color={GRN}>Average rounds</Label>
        <Label x={100} y={310} start={wd(scene, 0, 'add')} size={56} weight={800}>= add up, over every round,</Label>
        <Label x={100} y={400} start={wd(scene, 0, 'chance')} size={56} weight={800} color={VIO}>the chance that we need that round</Label>
        <BarChart x={1160} base={720} maxH={360} bw={70} gap={14} axisAt={wd(scene, 0, 'add')} barAt={wd(scene, 0, 'add', 0, 6)} per={7} />
      </Win>
      {f >= fl && f < at(scene, 1, 0.6) && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 460, display: 'flex', justifyContent: 'center', gap: 30 }}>
          {toss.map((v, i) => <Coin key={i} cs={120} fs={72} abs={false} v={f < fl + 24 + i * 6 ? 'T' : v} o={ease(f, fl + i * 6, 8)} />)}
        </div>
      )}
      <SignOff start={at(scene, 1, 0.6)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  's1-one': S1One,
  's1-two': S1Two,
  's1-three': S1Three,
  's2-tail': S2Tail,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three coin rows, the last tail about to be reflipped. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['All', 'Heads', <span key="u" style={{ color: RED }}>Yet?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 440 }}>
      <TL x={40} y={90} cs={100} gap={10} rp={126} fs={72} glow />
      <svg width={160} height={90} viewBox="0 0 160 90" style={{ position: 'absolute', left: 404, top: 0 }}>
        <path d="M16 80 C 24 6, 128 6, 136 64" stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M110 54 L138 74 L148 40" stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
