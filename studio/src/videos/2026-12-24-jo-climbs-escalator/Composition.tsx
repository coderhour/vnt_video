import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-jo-climbs-escalator';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const SLOW = C.violet;
const FAST = C.primary;
const ESC = C.amber;
const ERR = C.red;
const OK = C.green;
const GREY = '#8a91a0';
const AM = (s: string) => `\\textcolor{#f59f0a}{${s}}`;
const SL = (s: string) => `\\textcolor{#7b61ff}{${s}}`;
const FA = (s: string) => `\\textcolor{#0cc281}{${s}}`;
const RD = (s: string) => `\\textcolor{#ef4343}{${s}}`;
const GN = (s: string) => `\\textcolor{#21c45d}{${s}}`;
const X = (s: string) => `\\text{${s}}`;

// ---------- word timing ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth time a phrase is spoken in line i; `skip` = which word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, style, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};
/** A span that fades in at its own frame, keeping its place. */
const At: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color, children }) => (
  <span style={{ opacity: ease(useCurrentFrame(), on, 10), color }}>{children}</span>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = SLOW, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 40, padding: '7px 26px', fontSize: 48, fontWeight: 800, whiteSpace: 'pre', lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** KaTeX parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number }> = ({ x, y, parts, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^(\+|-|\\div)/.test(t) ? `{}${t}` : t} size={size} color={C.ink} />
        </span>
      ))}
    </div>
  );
};

/** Visible between frames a and b (fades). */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = INF, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b - 8, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Hl: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string }> = ({ x, y, w, h = 76, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 6, top: y - 6, width: w + 12, height: h + 12, boxSizing: 'border-box', border: `7px dashed ${color}`, borderRadius: 16, opacity: o }} />;
};

const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

type Ph = [number, React.ReactNode][];
const pick = (f: number, ph: Ph) => {
  let r: React.ReactNode = null;
  for (const [a, n] of ph) if (f >= a) r = n;
  return r;
};

// ---------- Figure B: the step bars ----------
const BX = 980;
const BW = 860;
/** `own` = the rider's share of the bar. Until `solved` the bars use OFF shares: a true-scale bar would show the answer. */
const OFF = { slow: 0.39, fast: 0.52 };
const VOFF = { slow: 0.4, fast: 0.6 };
const Bar: React.FC<{ y: number; own: number; off?: number; solved?: number; col: string; at: number; escAt?: number; ownLab?: Ph; escLab?: Ph }> = ({
  y, own, off = own, solved = 0, col, at: a, escAt = a, ownLab = [], escLab = [],
}) => {
  const f = useCurrentFrame();
  const o1 = ease(f, a, 12);
  const k = (off + (own - off) * ease(f, solved, 24)) * BW;
  const lab = (n: React.ReactNode) => <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{n}</div>;
  return (
    <>
      <div style={{ position: 'absolute', left: BX, top: y, width: BW, height: 76, borderRadius: 18, background: '#dfe3ec', opacity: o1 }} />
      <div style={{ position: 'absolute', left: BX, top: y, width: k, height: 76, borderRadius: '18px 0 0 18px', background: col, opacity: o1 }}>{lab(pick(f, ownLab))}</div>
      <div style={{ position: 'absolute', left: BX + k, top: y, width: BW - k, height: 76, borderRadius: '0 18px 18px 0', background: ESC, opacity: ease(f, escAt, 12) }}>{lab(pick(f, escLab))}</div>
    </>
  );
};

const Brace: React.FC<{ y: number; start: number; ph?: Ph; color?: string }> = ({ y, start, ph = [[0, 'stopped steps']], color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: BX, top: y, width: BW, opacity: ease(f, start, 12) }}>
      <div style={{ textAlign: 'center', fontSize: 50, fontWeight: 800, color, height: 60, lineHeight: '60px' }}>{pick(f, ph)}</div>
      <div style={{ height: 18, border: `6px solid ${color}`, borderBottom: 'none', borderRadius: '10px 10px 0 0' }} />
    </div>
  );
};

const Time: React.FC<{ y: number; w: number; start: number; color: string; children: React.ReactNode }> = ({ y, w, start, color, children }) => {
  const o = ease(useCurrentFrame(), start, 12);
  return (
    <div style={{ position: 'absolute', left: BX, top: y, width: w * o, boxSizing: 'border-box', height: 60, borderRadius: 30, border: `5px solid ${color}`, opacity: o, background: C.card, color, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- Figure A: the escalator (schematic: 8 visible steps, never the real number) ----------
type G = { s: number; tx: number; ty: number };
const LEFT: G = { s: 0.8, tx: 40, ty: 180 };
const PAUSE: G = { s: 0.53, tx: 40, ty: 428 };
/** Rider centre: on the bottom landing (p < 0), standing on the steps, then on the top landing. */
const riderXY = (p: number): [number, number] => [140 + 720 * p, Math.min(750, Math.max(210, 716.25 - 540 * p))];

const StairsArt: React.FC<{ phase?: number; label?: string; labelColor?: string }> = ({ phase = 0, label = '', labelColor = C.ink }) => {
  let d = '';
  for (let i = -1; i < 9; i++) {
    const x = 140 + 90 * (i + phase);
    const y = Math.max(240, 780 - 67.5 * (i + 1 + phase));
    d += `${d ? 'L' : 'M'}${x} ${y} L${x + 90} ${y} `;
  }
  return (
    <g>
      <clipPath id="esc-steps"><rect x={137} y={200} width={726} height={583} /></clipPath>
      <path clipPath="url(#esc-steps)" d={`${d} L1100 780 L50 780 Z`} fill="#dfe3ec" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d="M40 780 L860 780 L860 240 L960 240" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <line x1={140} y1={630} x2={860} y2={90} stroke="#b9bfcb" strokeWidth={12} strokeLinecap="round" />
      <text x={650} y={700} fontSize={62} fontWeight={800} fill={labelColor} textAnchor="middle">{label}</text>
    </g>
  );
};

/** The escalator runs up all the time, except between the two `off` frames. */
const Esc: React.FC<{ g: G; off?: [number, number]; label?: boolean; children?: React.ReactNode }> = ({ g, off = [INF, INF], label = true, children }) => {
  const f = useCurrentFrame();
  const isOff = f >= off[0] && f < off[1];
  const run = f < off[0] ? f : isOff ? off[0] : f - (off[1] - off[0]);
  return (
    <Stage>
      <g transform={`translate(${g.tx} ${g.ty}) scale(${g.s})`}>
        <StairsArt phase={(run * 0.03) % 1} label={label ? (isOff ? 'off' : '↑ moving') : ''} labelColor={isOff ? GREY : C.ink} />
        {children}
      </g>
    </Stage>
  );
};

/** Rides from the bottom landing to `to` between frames a and b; hidden before `show`. */
const Rider: React.FC<{ show?: number; a: number; b: number; from?: number; to?: number; color: string; letter: string }> = ({ show = 0, a, b, from = -0.015, to = 1, color, letter }) => {
  const f = useCurrentFrame();
  const k = Math.max(0, Math.min(1, (f - a) / (b - a)));
  const [x, y] = riderXY(from + (to - from) * k);
  return (
    <g opacity={ease(f, show, 8)}>
      <circle cx={x} cy={y - 5} r={36} fill={color} stroke="#fff" strokeWidth={4} />
      <text x={x} y={y + 16} fontSize={60} fontWeight={900} fill="#fff" textAnchor="middle">{letter}</text>
    </g>
  );
};
/** Steps counted so far on a ride from frame a to b. */
const tally = (f: number, a: number, b: number, n: number) => Math.round(n * Math.max(0, Math.min(1, (f - a) / (b - a))));

/** A coloured stripe along the stairs from p0 to p1. */
const Seg: React.FC<{ p0: number; p1: number; color: string; start: number; dur?: number }> = ({ p0, p1, color, start, dur = 24 }) => {
  const k = ease(useCurrentFrame(), start, dur);
  if (k <= 0) return null;
  const P = (p: number): [number, number] => [140 + 720 * p, 780 - 540 * p + 45];
  const a = P(p0);
  const b = P(p0 + (p1 - p0) * k);
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={26} clipPath="url(#esc-steps)" />;
};

/** Bottom-to-top arrow with "?" along the escalator (screen px, for the LEFT figure). */
const Climb: React.FC<{ start: number }> = ({ start }) => {
  const k = ease(useCurrentFrame(), start, 30);
  if (k <= 0) return null;
  const [x0, y0, x1, y1] = [120, 615, 680, 195];
  return (
    <Stage>
      <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * k} y2={y0 + (y1 - y0) * k} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      {k > 0.98 && <path d="M660 180 L710 172 L688 217 Z" fill={C.ink} />}
    </Stage>
  );
};

// ---------- choices ----------
type St = { from: number; to?: number; kind: 'red' | 'amber' | 'green' | 'lit' };
const VALS = [35, 50, 60, 70, 120];
const CRow: React.FC<{ x: number; y: number; start?: number; st?: Record<number, St[]> }> = ({ x, y, start = -20, st = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {VALS.map((v, i) => {
        const k = (st[i] ?? []).filter((s) => f >= s.from && f < (s.to ?? INF)).pop();
        const bd = k ? { red: ERR, amber: ESC, green: OK, lit: C.ink }[k.kind] : 'transparent';
        const col = k?.kind === 'green' ? '#fff' : k?.kind === 'red' ? ERR : C.ink;
        const bg = k?.kind === 'red' ? '#fdeaea' : k?.kind === 'green' ? OK : C.card;
        const sc = k?.kind === 'green' ? 1 + 0.08 * pop(f, k.from) : 1;
        return (
          <div key={v} style={{ opacity: ease(f, start + 3 * i, 10), background: bg, border: `5px solid ${bd}`, borderRadius: 18, padding: '4px 18px', fontSize: 50, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${sc})` }}>
            <span style={{ color: k?.kind === 'green' ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}{k?.kind === 'green' ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

type M = { slow?: number; twice?: number; fast?: number; same?: number; ask?: number };
const Q1: React.FC<{ m?: M }> = ({ m = {} }) => (
  <>
    Jo walks up an escalator that moves up. She walks at a steady speed and takes <Mark on={m.slow ?? INF}>30 steps</Mark> to reach the top. Another time she walks up at <Mark on={m.twice ?? INF}>twice that speed</Mark> and takes{' '}
    <Mark on={m.fast ?? INF}>40 steps</Mark>. The escalator runs at the <Mark on={m.same ?? INF}>same speed both times</Mark>, and Jo climbs one step at a time.{' '}
    <Mark on={m.ask ?? INF}>If the escalator were stopped, how many steps would she climb to reach the top?</Mark>
  </>
);
const QV: React.FC<{ m?: M }> = ({ m = {} }) => (
  <>
    At a steady speed, Ravi takes <Mark on={m.slow ?? INF}>28 steps</Mark> to climb another escalator that moves up. Another time, Ravi walks up it at <Mark on={m.twice ?? INF}>twice that speed</Mark> and takes{' '}
    <Mark on={m.fast ?? INF}>42 steps</Mark>. The escalator's <Mark on={m.same ?? INF}>speed stays the same</Mark>. <Mark on={m.ask ?? INF}>If it were stopped, how many steps would Ravi climb?</Mark>
  </>
);
const QCard: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Card x={840} y={112} w={1030} start={-20} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28, padding: '16px 35px 16px 30px' }}>{children}</Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'escalator');
  const b = wf(scene, 0, 'counts'); // slow ride; the fast one takes two thirds of the time
  const c = a + Math.round((b - a) * (2 / 3));
  return (
    <AbsoluteFill>
      <Esc g={{ s: 0.92, tx: 20, ty: 110 }}><Rider a={a} b={b} color={SLOW} letter="J" /></Esc>
      <Esc g={{ s: 0.92, tx: 960, ty: 110 }}><Rider a={a} b={c} color={FAST} letter="J" /></Esc>
      <Chip x={100} y={190} start={-20} color={SLOW}>{`${tally(f, a, b, 30)} steps`}</Chip>
      <Chip x={1040} y={190} start={-20} color={FAST}>{`${tally(f, a, c, 40)} steps`}</Chip>
    </AbsoluteFill>
  );
};

/** Two walks up the left escalator with counting chips (question and variant). */
const TwoWalks: React.FC<{ letter: string; slow: [number, number, number]; fast: [number, number, number] }> = ({ letter, slow: [a, b, n], fast: [c, d, m] }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Esc g={LEFT}>
        <Rider show={a - 20} a={a} b={b} to={1.1} color={SLOW} letter={letter} />
        <Rider show={c - 20} a={c} b={d} color={FAST} letter={letter} />
      </Esc>
      <Chip x={60} y={130} start={a} color={SLOW}>{`${tally(f, a, b, n)} steps`}</Chip>
      <Chip x={60} y={212} start={c} color={FAST}>{`2× speed · ${tally(f, c, d, m)} steps`}</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const lit = ['thirty five', 'fifty', 'sixty', 'seventy', 'one hundred'].map((p) => wf(s, 5, p));
  return (
    <AbsoluteFill>
      <TwoWalks letter="J" slow={[wf(s, 1, 'up'), wf(s, 1, 'thirty'), 30]} fast={[wf(s, 2, 'at'), wf(s, 2, 'forty'), 40]} />
      <QCard><Q1 m={{ slow: wf(s, 1, 'thirty'), twice: wf(s, 2, 'twice'), fast: wf(s, 2, 'forty'), same: wf(s, 3, 'same speed'), ask: wf(s, 4, 'if') }} /></QCard>
      <CRow x={850} y={680} start={16} st={Object.fromEntries(lit.map((a, i) => [i, [{ from: a, to: lit[i + 1] ?? INF, kind: 'lit' as const }]]))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => {
  const off = wf(s, 0, 'switched');
  const l1 = s.lines[1].from;
  const a = wf(s, 1, 'climb');
  const b = wf(s, 1, 'shorter');
  return (
    <AbsoluteFill>
      <Esc g={LEFT} off={[off, l1]}>
        <Rider show={l1} a={a} b={b} to={1.1} color={SLOW} letter="J" />
        <Rider show={l1} a={a} b={a + Math.round((b - a) * (2 / 3))} from={-0.115} color={FAST} letter="J" />
      </Esc>
      <Vis b={l1}><Climb start={wf(s, 0, 'steps')} /></Vis>
      <Chip x={60} y={130} start={off} end={l1 - 10} color={GREY}>switched off</Chip>
      <Chip x={60} y={212} start={wf(s, 0, 'steps')} end={l1 - 10} color={C.ink}>? steps</Chip>
      <Chip x={60} y={130} start={l1 + 4} color={SLOW}>first walk</Chip>
      <Chip x={60} y={212} start={wf(s, 1, 'twice')} color={FAST}>2× speed</Chip>
      <Chip x={60} y={294} start={wf(s, 1, 'ride')} color={FAST}>shorter ride</Chip>
      <QCard><Q1 /></QCard>
      <CRow x={850} y={680} />
    </AbsoluteFill>
  );
};

// ---------- pause cards ----------
const Pause: React.FC<{ scene: Scene; choices?: boolean; children: React.ReactNode }> = ({ scene, choices, children }) => (
  <AbsoluteFill>
    <Card x={60} y={118} w={1800} start={-20} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28, padding: '14px 32px' }}>{children}</Card>
    <Esc g={PAUSE} label={false} off={[0, INF]}>
      <Rider a={0} b={1} to={0.31} color={SLOW} letter="" />
      <Rider a={0} b={1} to={0.69} color={FAST} letter="" />
    </Esc>
    {choices && <CRow x={590} y={620} />}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '1680px 662px' }}>
      <Countdown scene={scene} seconds={5} x={1680} y={662} tick={TICK} />
    </div>
  </AbsoluteFill>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} choices><Q1 /></Pause>;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene}><QV /></Pause>;

// ---------- sol1-picture ----------
const Pic: SceneComponent = ({ scene: s }) => {
  const rise = wf(s, 0, 'rise');
  const feet = wf(s, 1, 'feet');
  const carry = wf(s, 1, 'carries');
  return (
    <AbsoluteFill>
      <Esc g={LEFT} label={false}>
        <Seg p0={0} p1={1} color={GREY} start={rise} dur={36} />
        <Seg p0={0} p1={0.4} color={SLOW} start={feet} />
        <Seg p0={0.4} p1={1} color={ESC} start={carry} />
        <Rider a={wf(s, 0, 'one')} b={rise + 36} color={GREY} letter="" />
      </Esc>
      <Chip x={60} y={130} start={rise} end={s.lines[1].from - 8} color={GREY}>the whole staircase</Chip>
      <Chip x={60} y={130} start={feet} color={SLOW}>your feet</Chip>
      <Chip x={60} y={212} start={carry} color={ESC}>the escalator</Chip>
      <Brace y={150} start={feet} />
      <Bar y={236} own={0.4} col={SLOW} at={feet} escAt={carry} ownLab={[[feet, 'your steps']]} escLab={[[carry, "escalator's steps"]]} />
      <Card x={BX} y={400} w={880} start={wf(s, 2, 'steps')}>
        <div>stopped steps =</div>
        <div><At on={wf(s, 2, 'own')} color={SLOW}>your steps</At> <At on={wf(s, 2, 'plus')}>+</At> <At on={wf(s, 2, 'escalator', 0, 1)} color={ESC}>escalator's steps</At></div>
      </Card>
    </AbsoluteFill>
  );
};

// ---------- the home-made clock ----------
const Metronome: React.FC<{ size?: number }> = ({ size = 150 }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 150 150">
      <path d="M52 12 L98 12 L130 140 L20 140 Z" fill="#ece8ff" stroke={SLOW} strokeWidth={8} strokeLinejoin="round" />
      <line x1={32} y1={108} x2={118} y2={108} stroke={SLOW} strokeWidth={6} />
      <g transform={`rotate(${24 * Math.sin((f * Math.PI) / 20)} 75 108)`}>
        <line x1={75} y1={108} x2={75} y2={26} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <circle cx={75} cy={50} r={11} fill={ESC} />
      </g>
    </svg>
  );
};

// ---------- sol1-times ----------
const Times: SceneComponent = ({ scene: s }) => {
  const clock = wf(s, 0, 'make');
  const own1 = wf(s, 3, 'count is thirty', 2);
  const esc1 = wf(s, 3, 'thirty x');
  const own2 = wf(s, 4, 'forty');
  const esc2 = wf(s, 4, 'twenty x', 0, 1);
  return (
    <AbsoluteFill>
      <Vis b={s.lines[1].from}>
        <Eq x={80} y={300} parts={[[SL(X('slow ride: ? seconds')), wf(s, 0, 'how')]]} />
        <Eq x={80} y={400} parts={[[FA(X('fast ride: ? seconds')), wf(s, 0, 'each')]]} />
      </Vis>
      <div style={{ position: 'absolute', left: 80, top: 126, ...fadeUp(useCurrentFrame(), clock) }}><Metronome /></div>
      <Chip x={260} y={165} start={clock} color={SLOW}>our own clock</Chip>
      <Eq x={80} y={300} parts={[[X('1 beat'), wf(s, 1, 'one beat')], [`= ${X('1 slow step')}`, wf(s, 1, 'one step')]]} />
      <Eq x={80} y={400} parts={[[SL(X('slow: 30 steps')), wf(s, 1, 'thirty')], [`\\to ${SL(X('30 beats'))}`, wf(s, 1, 'thirty beats')]]} />
      <Eq x={80} y={500} parts={[[FA(X('fast: 2 steps per beat')), wf(s, 2, 'two')]]} />
      <Eq x={80} y={600} parts={[[FA('40'), wf(s, 2, 'forty')], ['\\div 2', wf(s, 2, 'divided')], [`= ${FA(X('20 beats'))}`, wf(s, 2, 'twenty beats')]]} />
      <Eq x={80} y={720} parts={[[AM(X('escalator: }x\\text{ steps per beat')), wf(s, 3, 'x')]]} />
      <Brace y={130} start={wf(s, 3, 'count')} />
      <Bar y={216} own={OFF.slow} col={SLOW} at={own1} escAt={esc1} ownLab={[[own1, '30']]} escLab={[[esc1, '30x']]} />
      <Eq x={BX} y={310} size={68} parts={[[SL('30'), own1], [`+ ${AM('30x')}`, esc1]]} />
      <Chip x={1390} y={312} start={esc1} color={ESC}>30 beats × x</Chip>
      <Bar y={480} own={OFF.fast} col={FAST} at={own2} escAt={esc2} ownLab={[[own2, '40']]} escLab={[[esc2, '20x']]} />
      <Eq x={BX} y={574} size={68} parts={[[FA('40'), own2], [`+ ${AM('20x')}`, esc2]]} />
      <Chip x={1390} y={576} start={wf(s, 4, 'twenty x')} color={ESC}>20 beats × x</Chip>
    </AbsoluteFill>
  );
};

// ---------- sol1-solve ----------
const Solve: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const done = wf(s, 4, 'sixty');
  const x1 = wf(s, 2, 'one step');
  const col = f >= done ? OK : C.ink;
  return (
    <AbsoluteFill>
      <Eq x={80} y={130} parts={[[SL('30'), wf(s, 0, 'thirty')], [`+ ${AM('30x')}`, wf(s, 0, 'thirty x')], [`= ${FA('40')}`, wf(s, 0, 'equals')], [`+ ${AM('20x')}`, wf(s, 0, 'twenty x')]]} />
      <Eq x={80} y={235} parts={[['30', wf(s, 1, 'thirty')], [`+ ${AM('10x')}`, wf(s, 1, 'ten x')], ['= 40', wf(s, 1, 'equals')]]} />
      <Chip x={600} y={236} start={wf(s, 1, 'twenty x')} color={ESC}>− 20x</Chip>
      <Eq x={80} y={340} parts={[[AM('10x'), wf(s, 2, 'ten x')], ['= 10', wf(s, 2, 'equals')]]} />
      <Chip x={600} y={341} start={wf(s, 2, 'thirty')} color={C.ink}>− 30</Chip>
      <Eq x={80} y={445} parts={[[AM('x = 1'), x1], [AM(X('step per beat')), wf(s, 2, 'step')]]} />
      <Eq x={80} y={580} parts={[[SL('30'), wf(s, 3, 'thirty')], [`+ 30 \\times ${AM('1')}`, wf(s, 3, 'thirty', 0, 1)], [`= ${GN('60')}`, done]]} size={68} />
      <Eq x={80} y={710} parts={[[FA('40'), wf(s, 5, 'forty')], [`+ 20 \\times ${AM('1')}`, wf(s, 5, 'twenty')], [`= 60\\ ${GN('\\checkmark')}`, wf(s, 5, 'sixty')]]} size={68} />
      <Brace y={130} start={-20} ph={[[-INF, 'stopped steps'], [done, '60 stopped steps']]} color={col} />
      <Bar y={216} own={0.5} off={OFF.slow} solved={done} col={SLOW} at={-20} ownLab={[[0, '30']]} escLab={[[0, '30x'], [done, '30']]} />
      <Bar y={350} own={2 / 3} off={OFF.fast} solved={done} col={FAST} at={-20} ownLab={[[0, '40']]} escLab={[[0, '20x'], [wf(s, 5, 'twenty'), '20']]} />
      <CRow x={960} y={560} st={{ 2: [{ from: wf(s, 4, 'choice'), kind: 'green' }] }} />
      <Chime from={lineEnd(s, 4)} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene: s }) => {
  const PX = BW / 60;
  const side = wf(s, 0, 'side');
  const fewer = wf(s, 2, 'ten fewer');
  return (
    <AbsoluteFill>
      <Chip x={80} y={130} start={wf(s, 0, 'no')} color={C.violet}>no letters: compare the rides</Chip>
      <Brace y={120} start={side} />
      <Bar y={204} own={0.5} col={SLOW} at={side} ownLab={[[side, 'slow'], [wf(s, 1, 'thirty'), 'slow 30']]} escLab={[[wf(s, 5, 'thirty steps'), '30']]} />
      <Bar y={376} own={2 / 3} col={FAST} at={side} ownLab={[[side, 'fast'], [wf(s, 1, 'forty'), 'fast 40']]} />
      <Hl x={BX + 30 * PX} y={376} w={10 * PX} start={wf(s, 1, 'ten')} end={s.lines[2].from} />
      <Hl x={BX + 30 * PX} y={204} w={10 * PX} start={fewer} end={wf(s, 5, 'it')} />
      <Time y={290} w={BW} start={wf(s, 3, 'thirty')} color={SLOW}>30 beats</Time>
      <Time y={462} w={BW * (2 / 3)} start={wf(s, 3, 'twenty')} color={FAST}>20 beats</Time>
      <Chip x={BX} y={556} start={wf(s, 1, 'thirty')} color={FAST}>{'40 − 30 = 10 more steps'}</Chip>
      <Chip x={BX} y={642} start={fewer} color={ESC}>escalator: 10 fewer steps</Chip>
      <Chip x={BX} y={728} start={wf(s, 3, 'ten beats')} color={C.ink}>{'30 − 20 = 10 beats shorter'}</Chip>
      <Card x={80} y={240} w={780} start={wf(s, 4, 'ten steps')}>
        <div>10 steps <At on={wf(s, 4, 'ten beats')}>in 10 beats</At></div>
        <div style={{ color: ESC }}><At on={wf(s, 4, 'one step')}>→ 1 step per beat</At></div>
      </Card>
      <Eq x={90} y={455} size={72} parts={[[AM('30'), wf(s, 5, 'thirty steps')], [`+ ${SL('30')}`, wf(s, 5, 'own')], [`= ${GN('60')}`, wf(s, 5, 'sixty')]]} />
      <Card x={80} y={600} w={780} start={wf(s, 6, 'two trips')}>
        <div>Two trips, one total?</div>
        <div style={{ color: C.primary }}><At on={wf(s, 6, 'look')}>Look at what changed.</At></div>
      </Card>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene: s }) => {
  const L = s.lines.map((l) => l.from);
  const PX = BW / 60;
  const bars = (slowY?: number, fastY?: number) => (
    <>
      <Brace y={260} start={-20} />
      {slowY && <Bar y={slowY} own={0.5} col={SLOW} at={-20} ownLab={[[0, 'slow 30']]} escLab={[[0, '30']]} />}
      {fastY && <Bar y={fastY} own={2 / 3} col={FAST} at={-20} ownLab={[[0, 'fast 40']]} escLab={[[0, '20']]} />}
    </>
  );
  return (
    <AbsoluteFill>
      <CRow x={80} y={130} st={{ 0: [{ from: L[0], kind: 'red' }], 3: [{ from: L[2], kind: 'red' }], 1: [{ from: L[3], kind: 'red' }], 4: [{ from: L[4], kind: 'amber' }, { from: wf(s, 6, "can't"), kind: 'red' }] }} />
      <Vis a={L[0]} b={L[2]}>
        {bars(undefined, 346)}
        <Hl x={BX + 40 * PX} y={346} w={20 * PX} start={wf(s, 0, 'leaves')} end={L[1]} />
        <Hl x={BX} y={346} w={40 * PX} start={wf(s, 1, 'only')} />
        <Eq x={80} y={300} size={68} parts={[['(30', wf(s, 0, 'thirty', 0, 1)], ['+\\ 40) \\div 2 = 35', wf(s, 0, 'forty')]]} />
        <Chip x={80} y={420} start={wf(s, 0, 'leaves')} color={ERR}>no escalator steps in it</Chip>
        <Chip x={80} y={530} start={wf(s, 1, 'only')} color={FAST}>40 = only Jo's part</Chip>
        <Chip x={80} y={640} start={wf(s, 1, 'more')} color={C.ink}>{'so stopped steps > 40'}</Chip>
      </Vis>
      <Vis a={L[2]} b={L[3]}>
        {bars(346, 460)}
        <Eq x={80} y={300} size={68} parts={[[`${SL('30')} + ${FA('40')} = 70`, wf(s, 2, 'adds')]]} />
        <Chip x={80} y={420} start={wf(s, 2, 'each')} color={ERR}>two separate walks</Chip>
        <Chip x={80} y={530} start={wf(s, 2, 'whole')} color={C.ink}>1 walk = whole staircase</Chip>
      </Vis>
      <Vis a={L[3]} b={L[4]}>
        {bars(346, 460)}
        <Hl x={BX} y={346} w={30 * PX} start={wf(s, 3, 'thirty')} />
        <Hl x={BX + 40 * PX} y={460} w={20 * PX} start={wf(s, 3, 'twenty')} />
        <Eq x={80} y={300} size={68} parts={[[SL('30'), wf(s, 3, 'thirty')], [`+ ${AM('20')} = 50`, wf(s, 3, 'twenty')]]} />
        <Chip x={80} y={420} start={wf(s, 3, 'twenty')} color={ERR}>parts of two different rides</Chip>
      </Vis>
      <Vis a={L[4]}>
        <Chip x={BX} y={135} start={wf(s, 4, 'one hundred')} color={ESC}>test: 120 stopped steps?</Chip>
        <Chip x={80} y={258} start={wf(s, 4, 'take')} color={SLOW}>slow ride</Chip>
        <Eq x={80} y={350} size={68} parts={[['120', wf(s, 4, 'take')], ['- 30', wf(s, 4, 'thirty')], [`= ${AM('90')}`, wf(s, 4, 'ninety')]]} />
        <Eq x={80} y={450} size={68} parts={[[`${AM('90')} \\div 30`, wf(s, 5, 'thirty')], [`= ${RD('3')}\\ ${X('per beat')}`, wf(s, 5, 'three')]]} />
        <Chip x={BX} y={258} start={wf(s, 5, 'fast')} color={FAST}>fast ride</Chip>
        <Eq x={BX} y={350} size={68} parts={[['120 - 40', wf(s, 5, 'it')], [`= ${AM('80')}`, wf(s, 5, 'eighty')]]} />
        <Eq x={BX} y={450} size={68} parts={[[`${AM('80')} \\div 20`, wf(s, 5, 'twenty')], [`= ${RD('4')}\\ ${X('per beat')}`, wf(s, 5, 'four')]]} />
        <Chip x={80} y={600} start={wf(s, 6, 'same')} color={C.ink}>same speed both times</Chip>
        <Eq x={BX} y={590} size={84} parts={[[RD('3 \\neq 4'), wf(s, 6, 'same')]]} />
      </Vis>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const b = wf(s, 0, 'twenty eight');
  const c = wf(s, 1, 'at');
  const d = wf(s, 1, 'forty two');
  const a = b - Math.round((d - c) * (28 / 21)); // 28 beats against 21
  return (
    <AbsoluteFill>
      <TwoWalks letter="R" slow={[a, b, 28]} fast={[c, d, 42]} />
      <Chip x={60} y={294} start={wf(s, 2, 'how')} color={C.ink}>stopped: ?</Chip>
      <QCard><QV m={{ slow: wf(s, 0, 'twenty eight'), twice: wf(s, 1, 'twice'), fast: wf(s, 1, 'forty two'), same: wf(s, 2, 'speed'), ask: wf(s, 2, 'if') }} /></QCard>
    </AbsoluteFill>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const done = wf(s, 4, 'eighty four');
  const own1 = wf(s, 0, 'twenty eight');
  const own2 = wf(s, 0, 'forty two');
  const chk = lineEnd(s, 4) + 6;
  return (
    <AbsoluteFill>
      <Eq x={80} y={124} parts={[[X('1 beat = 1 slow step'), wf(s, 0, 'one slow')]]} />
      <Eq x={80} y={214} parts={[[SL(X('slow: 28 beats')), own1]]} />
      <Eq x={80} y={304} parts={[[FA(X('fast: }42\\text{')), own2], ['\\div 2', wf(s, 0, 'over')], [`= ${FA(X('21 beats'))}`, wf(s, 0, 'twenty one')]]} />
      <Eq x={80} y={414} parts={[[`28 - 21 = 7${X(' beats shorter')}`, wf(s, 2, 'seven')]]} />
      <Eq x={80} y={504} parts={[['14 \\div 7', wf(s, 2, 'seven', 0, 1)], [`= ${AM(X('2 per beat'))}`, wf(s, 2, 'two')]]} />
      <Eq x={80} y={614} parts={[[`28 \\times ${AM('2')}`, wf(s, 3, 'twenty eight')], [`= ${AM('56')}`, wf(s, 3, 'fifty six')]]} />
      <Eq x={80} y={714} size={72} parts={[[AM('56'), wf(s, 3, 'fifty six')], [`+ ${SL('28')}`, wf(s, 3, 'plus')], [`= ${GN('84')}`, done]]} />
      <Brace y={130} start={own1} ph={[[0, 'stopped steps'], [done, '84 stopped steps']]} color={f >= done ? OK : C.ink} />
      <Bar y={216} own={1 / 3} off={VOFF.slow} solved={done} col={SLOW} at={own1} ownLab={[[own1, 'slow 28']]} escLab={[[wf(s, 3, 'fifty six'), '56']]} />
      <Bar y={340} own={1 / 2} off={VOFF.fast} solved={done} col={FAST} at={own2} ownLab={[[own2, <span style={{ paddingRight: 172 }}>fast 42</span>]]} escLab={[[chk, '42']]} />
      <Hl x={BX + VOFF.slow * BW} y={340} w={(VOFF.fast - VOFF.slow) * BW} start={wf(s, 1, 'fourteen')} end={wf(s, 1, 'so')} />
      <Hl x={BX + VOFF.slow * BW} y={216} w={(VOFF.fast - VOFF.slow) * BW} start={wf(s, 1, 'fourteen', 0, 1)} end={s.lines[2].from} />
      <Chip x={BX} y={460} start={wf(s, 1, 'fourteen')} color={FAST}>{'42 − 28 = 14 more steps'}</Chip>
      <Chip x={BX} y={546} start={wf(s, 1, 'fourteen', 0, 1)} color={ESC}>escalator: 14 fewer steps</Chip>
      <Eq x={BX} y={714} parts={[[`${FA('42')} + 21 \\times ${AM('2')} = 84\\ ${GN('\\checkmark')}`, chk]]} />
      <Chime from={lineEnd(s, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Icon: React.FC<{ rects: [number, number, number, number, string][] }> = ({ rects }) => (
  <svg width={190} height={110} viewBox="0 0 190 110" style={{ flexShrink: 0 }}>
    {rects.map(([x, y, w, h, c], i) => <rect key={i} x={x} y={y} width={w} height={h} rx={8} fill={c} />)}
  </svg>
);
const Recap: SceneComponent = ({ scene: s }) => {
  const row = (y: number, start: number, icon: React.ReactNode, children: React.ReactNode) => (
    <Card x={160} y={y} w={1600} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36 }}>{icon}<div>{children}</div></Card>
  );
  return (
    <AbsoluteFill>
      {row(140, wf(s, 0, 'count'), <Icon rects={[[10, 14, 170, 30, SLOW], [10, 64, 170, 30, FAST]]} />, <>Count the stopped steps two ways.<br /><At on={wf(s, 0, 'set')} color={C.primary}>Set the counts equal.</At></>)}
      {row(370, wf(s, 1, 'walking'), <Icon rects={[[10, 34, 70, 42, SLOW], [80, 34, 100, 42, ESC]]} />, <>Walking up: <At on={wf(s, 1, 'your')} color={SLOW}>your steps</At> <At on={wf(s, 1, 'plus')}>+<br /><span style={{ color: ESC }}>the escalator's steps</span> during your ride.</At></>)}
      {row(600, wf(s, 2, 'if'), <div style={{ width: 190, textAlign: 'center', flexShrink: 0, height: 130 }}><Metronome size={130} /></div>, <>No clock in the problem?<br /><At on={wf(s, 2, 'clock')} color={SLOW}>Make your own: 1 beat = 1 step.</At></>)}
      <SignOff start={wf(s, 2, 'see')} text="Make your own clock!" />
    </AbsoluteFill>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-picture': Pic,
  'sol1-times': Times,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['30 steps,', <span key="b" style={{ color: ERR }}>then 40?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(0 130) scale(0.66)">
        <StairsArt />
        {([[0.31, SLOW], [0.81, FAST]] as const).map(([p, c]) => (
          <g key={p}>
            <circle cx={riderXY(p)[0]} cy={riderXY(p)[1]} r={46} fill={c} stroke="#fff" strokeWidth={5} />
            <text x={riderXY(p)[0]} y={riderXY(p)[1] + 23} fontSize={66} fontWeight={900} fill="#fff" textAnchor="middle">J</text>
          </g>
        ))}
        <text x={650} y={730} fontSize={230} fontWeight={900} fill={ERR} textAnchor="middle">?</text>
      </g>
      <rect x={10} y={10} width={250} height={72} rx={36} fill={SLOW} />
      <text x={135} y={63} fontSize={48} fontWeight={800} fill="#fff" textAnchor="middle">30 steps</text>
      <rect x={10} y={94} width={530} height={72} rx={36} fill={FAST} />
      <text x={275} y={147} fontSize={48} fontWeight={800} fill="#fff" textAnchor="middle">2× speed · 40 steps</text>
    </svg>
  </ThumbFrame>
);
