import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Pill } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-freeze-ann-bo-cy';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const ANN = '#0cc281';
const BO = '#7b61ff';
const CY = '#f5a524';
/** Darker orange for text, so it reads on white. */
const tc = (col: string) => (col === CY ? '#c77700' : col);

// ---------- word cues (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a later match. Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const from = (s: Scene, i: number) => s.lines[i].from;
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Disc: React.FC<{ x: number; y: number; r?: number; col: string; ch: string }> = ({ x, y, r = 28, col, ch }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={col} stroke="#fff" strokeWidth={3} />
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.25} fontWeight={900} fill="#fff">{ch}</text>
  </g>
);
const Finish: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => {
  const n = Math.round((y1 - y0) / 14);
  const h = (y1 - y0) / n;
  return (
    <g>
      <rect x={x - 14} y={y0} width={28} height={y1 - y0} fill="#fff" stroke={C.ink} strokeWidth={2} />
      {Array.from({ length: n }, (_, k) => <rect key={k} x={x - 14 + (k % 2) * 14} y={y0 + k * h} width={14} height={h} fill={C.ink} />)}
    </g>
  );
};

/** p = share of the lane run. `cover`: the lane is hidden behind a "?" from that frame until `coverTo`. */
type Runner = { n: string; col: string; p?: number; lab?: string; labFrom?: number; showFrom?: number; cover?: number; coverTo?: number; glow?: number };
/** A gap drawn on a lane, from a to b (shares of the lane), label above it (or below). */
type Gap = { row: number; a: number; b: number; label: string; col: string; from?: number; to?: number; below?: boolean };

const Lanes: React.FC<{ x0: number; len: number; ys: number[]; rows: Runner[]; gaps?: Gap[]; brk?: boolean; children?: React.ReactNode }> = ({ x0, len, ys, rows, gaps = [], brk = false, children }) => {
  const f = useCurrentFrame();
  const X = (p: number) => x0 + p * len;
  const last = brk ? rows.reduce((m, w, i) => ((w.showFrom ?? 0) <= f ? i : m), 0) : rows.length - 1;
  const rowO = (w: Runner) => ease(f, w.showFrom ?? -30, 10);
  return (
    <g>
      <Finish x={X(1)} y0={ys[0] - 40} y1={ys[last] + 40} />
      {rows.map((w, i) => (
        <g key={i} opacity={rowO(w)}>
          <line x1={x0} x2={X(1)} y1={ys[i]} y2={ys[i]} stroke="#d5dae6" strokeWidth={10} strokeLinecap="round" />
          {brk && (
            <g>
              <rect x={X(0.36) - 14} y={ys[i] - 14} width={28} height={28} fill={C.card} />
              <path d={`M${X(0.36) - 20} ${ys[i]} l8 -20 l12 40 l12 -40 l8 20`} stroke={C.muted} strokeWidth={5} fill="none" strokeLinejoin="round" />
            </g>
          )}
          <text x={x0 - 45} y={ys[i]} textAnchor="end" dominantBaseline="central" fontSize={48} fontWeight={900} fill={tc(w.col)}>{w.n}</text>
        </g>
      ))}
      {children}
      {gaps.map((g, i) => {
        const o = ease(f, g.from ?? -30, 10) * (1 - ease(f, g.to ?? INF, 8));
        if (o <= 0) return null;
        const y = ys[g.row];
        const mid = (X(g.a) + X(g.b)) / 2;
        const lx = g.b === 1 && !g.below ? Math.min(X(1) - 76, Math.max(mid, X(g.a) + 135)) : mid; // clear of the finish line and of the runner's own label
        return (
          <g key={i} opacity={o}>
            <path d={`M${X(g.a)} ${y} H${X(g.b)} M${X(g.a)} ${y - 26} v52 M${X(g.b)} ${y - 26} v52`} stroke={g.col} strokeWidth={9} fill="none" />
            <text x={lx} y={g.below ? y + 74 : y - 40} textAnchor="middle" fontSize={48} fontWeight={900} fill={tc(g.col)}>{g.label}</text>
          </g>
        );
      })}
      {rows.map((w, i) => {
        const y = ys[i];
        const cov = w.cover === undefined ? 0 : ease(f, w.cover, 10) * (1 - ease(f, w.coverTo ?? INF, 10));
        const g = w.glow === undefined || f < w.glow ? 0 : Math.sin(Math.PI * Math.min(1, (f - w.glow) / 40));
        return (
          <g key={i} opacity={rowO(w)}>
            {w.p !== undefined && cov < 1 && <Disc x={X(w.p)} y={y} col={w.col} ch={w.n[0]} />}
            {w.p !== undefined && w.lab && (
              <text x={w.p > 0.97 ? X(1) + 42 : X(w.p)} y={w.p > 0.97 ? y + 17 : y - 40} textAnchor={w.p > 0.97 ? 'start' : 'middle'} fontSize={48} fontWeight={900} fill={tc(w.col)} opacity={ease(f, w.labFrom ?? -30, 8)}>{w.lab}</text>
            )}
            {cov > 0 && (
              <g opacity={cov}>
                <rect x={x0 - 14} y={y - 34} width={len - 4} height={68} rx={20} fill="#fff4e0" stroke={CY} strokeWidth={4 + 5 * g} strokeDasharray="16 10" />
                <text x={X(0.48)} y={y} textAnchor="middle" dominantBaseline="central" fontSize={54 + 14 * g} fontWeight={900} fill={tc(CY)}>?</text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from: a = -30, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, to - 8, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
type Part = [string, number, string?];
/** KaTeX parts on one line, each fading in when said: [tex, frame, colour]. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; to?: number }> = ({ x, y, parts, size = 84, to = INF }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, to - 8, 8);
  if (f < parts[0][1] || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'baseline', opacity: o }}>
      {parts.map(([t, s, col], i) => <span key={i} style={{ display: 'inline-block', ...fadeUp(f, s, 10) }}><Tex tex={t} size={size} color={col ?? C.ink} /></span>)}
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, from: a, to = INF, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, to - 8, 8));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.25, color, opacity: o }}>{children}</div>;
};
/** "Bo 4 m → Cy 3 m": the halves fade in at their own frames. */
const Tile: React.FC<{ x: number; y: number; l: [string, number, string?]; r: [string, number, string?]; to?: number }> = ({ x, y, l, r, to = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, l[1], 10) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  const part = ([t, s, col]: [string, number, string?]) => <span style={{ color: tc(col ?? C.ink), opacity: ease(f, s, 8) }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.line}`, borderRadius: 24, padding: '12px 32px', fontSize: 60, fontWeight: 900, opacity: o }}>
      {part(l)} <span style={{ color: C.muted, opacity: ease(f, r[1], 8) }}>→</span> {part(r)}
    </div>
  );
};
/** n blocks of `unit` metres under a lane. */
const Strip: React.FC<{ x0: number; ppm: number; y: number; unit: number; n: number; col: string; a: number; b: number }> = ({ x0, ppm, y, unit, n, col, a, b }) => {
  const f = useCurrentFrame();
  const w = unit * ppm;
  return (
    <g>
      {Array.from({ length: n }, (_, k) => (
        <g key={k} opacity={ease(f, a + (k * (b - a)) / n, 6)}>
          <rect x={x0 + k * w + 1.5} y={y} width={w - 3} height={54} rx={7} fill={col} fillOpacity={0.16} stroke={col} strokeWidth={3} />
          <text x={x0 + (k + 0.5) * w} y={y + 28} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={tc(col)}>{unit}</text>
        </g>
      ))}
    </g>
  );
};

// ---------- the two off-scale snapshot cards (before each pause) ----------
// Gap widths as shares of a lane: not to scale on purpose, but the longer gap is drawn longer (both checked in verify.py).
const G1 = 0.17, G2 = 0.37;
const shares = (N: Names) => (N === GHI ? [0.42, 0.17] : [G1, G2]);
const Snap: React.FC<{ x: number; y: number; w?: number; title: string; rows: Runner[]; gap: Gap; start?: number; hl?: string; third?: number }> = ({ x, y, w = 880, title, rows, gap, start = -30, hl, third }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const h = 275 + (third === undefined ? 0 : 100 * ease(f, third, 10));
  return (
    <g opacity={o} transform={`translate(${x},${y + (1 - o) * 18})`}>
      <rect width={w} height={h} rx={26} fill={C.card} stroke={hl ?? C.line} strokeWidth={hl ? 7 : 3} />
      <text x={32} y={60} fontSize={48} fontWeight={900} fill={C.ink}>{title}</text>
      <Lanes x0={195} len={w - 250} ys={[125, 225, 325]} rows={rows} gaps={[gap]} brk />
    </g>
  );
};
type Names = [string, string, string];
const ABC: Names = ['Ann', 'Bo', 'Cy'];
const GHI: Names = ['Gus', 'Hana', 'Ivy'];
type SnapOpts = { x: number; y: number; w?: number; title?: string; start?: number; hl?: string; gapFrom?: number };
const snap1 = (N: Names, label: string, { title, gapFrom, third, glow, ...o }: SnapOpts & { third?: number; glow?: number }) => (
  <Snap {...o} third={third} title={title ?? `${N[0]} finishes`} gap={{ row: 1, a: 1 - shares(N)[0], b: 1, label, col: ANN, from: gapFrom }}
    rows={[{ n: N[0], col: ANN, p: 1 }, { n: N[1], col: BO, p: 1 - shares(N)[0] }, ...(third === undefined ? [] : [{ n: N[2], col: CY, showFrom: third, cover: third, glow }])]} />
);
const snap2 = (N: Names, label: string, { title, gapFrom, ...o }: SnapOpts) => (
  <Snap {...o} title={title ?? `${N[1]} finishes`} gap={{ row: 1, a: 1 - shares(N)[1], b: 1, label, col: BO, from: gapFrom }}
    rows={[{ n: N[1], col: BO, p: 1 }, { n: N[2], col: CY, p: 1 - shares(N)[1] }]} />
);

/** Highlighter that keeps the font weight, so the words never move. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 60, top: 122, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '14px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const QCard: React.FC<{ marks?: number[] }> = ({ marks = [INF, INF, INF, INF] }) => (
  <QBox>
    In a 100-meter race, <Mark on={marks[0]}>when Ann finishes, Bo is 20 meters behind her</Mark>. <Mark on={marks[1]}>When Bo finishes, Cy is 25 meters behind him</Mark>.
    Each runner runs at a <Mark on={marks[2]}>steady speed</Mark>. How many meters behind Ann is Cy <Mark on={marks[3]}>when Ann finishes</Mark>?
  </QBox>
);
const VCard: React.FC = () => (
  <QBox>
    In a 60-meter race, when Gus finishes, Hana is 12 meters behind him. When Hana finishes, Ivy is 10 meters behind her.
    All speeds are steady. How many meters behind Gus is Ivy when Gus finishes?
  </QBox>
);

const CHOICES = ['5', '35', '40', '45', '60'];
/** pulse[i] = frame a chip is read out; red[i] = frame it is ruled out; green = frame C lights up. */
const ChoiceRow: React.FC<{ y: number; gap?: number; pulse?: number[]; red?: (number | undefined)[]; green?: number }> = ({ y, gap = 26, pulse = [], red = [], green = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => {
        const t = pulse[i] === undefined ? 0 : (f - pulse[i]) / 24;
        const on = t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
        const bad = red[i] !== undefined && f >= red[i]!;
        const good = i === 2 && f >= green;
        const col = good ? C.green : bad ? C.red : on > 0.01 ? C.violet : C.line;
        return (
          <div key={c} style={{ background: bad ? '#fde8e8' : good ? '#e3f8ea' : C.card, border: `4px solid ${col}`, borderRadius: 18, padding: '4px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: bad ? C.red : good ? C.green : C.ink, transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: bad ? C.red : good ? C.green : C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- true-scale track: 100 m = 1400 px ----------
const X0 = 260, LEN = 1400;
const YW = [215, 365, 515]; // roomy
const YC = [195, 310, 425]; // compact: room for work below
const YB = [195, 320, 505]; // room for block strips under lanes 2 and 3
const mixY = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const ann = (o: Partial<Runner> = {}): Runner => ({ n: 'Ann', col: ANN, p: 1, lab: '100 m', ...o });
const bo = (o: Partial<Runner> = {}): Runner => ({ n: 'Bo', col: BO, p: 0.8, lab: '80 m', ...o });
const cy = (o: Partial<Runner> = {}): Runner => ({ n: 'Cy', col: CY, p: 0.6, lab: '60 m', ...o });

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = wf(scene, 0, 'race');
  const t = interpolate(f, [2, win], [0.05, 1], clamp);
  const third = wf(scene, 0, 'third');
  const cut = ease(f, win, 14); // the tape falls when Ann reaches it
  return (
    <Svg>
      <rect x={60} y={170} width={1800} height={620} rx={32} fill={C.card} stroke={C.line} strokeWidth={3} />
      <Lanes x0={X0} len={LEN} ys={[300, 480, 660]} brk rows={[{ n: 'Ann', col: ANN, p: t }, { n: 'Bo', col: BO, p: t * (1 - G1) }, { n: 'Cy', col: CY, cover: -30, glow: third }]}>
        <g stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={1 - 0.9 * cut}>
          <line x1={X0 + LEN + 14} y1={255} x2={X0 + LEN + 14 + 70 * cut} y2={298 - 40 * cut} />
          <line x1={X0 + LEN + 14} y1={345} x2={X0 + LEN + 14 + 70 * cut} y2={302 + 40 * cut} />
        </g>
      </Lanes>
    </Svg>
  );
};

const CARD_Y = 352;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 2, 'when ann'), c2 = wf(scene, 3, 'when bo'), st = wf(scene, 4, 'steady speed'), ask = wf(scene, 4, 'how many');
  const ch = [wf(scene, 5, 'five'), wf(scene, 5, 'thirty five'), wf(scene, 5, 'forty'), wf(scene, 5, 'forty five'), wf(scene, 5, 'sixty')];
  return (
    <>
      <QCard marks={[c1, c2, st, wf(scene, 4, 'when ann')]} />
      <Svg>
        <Fade2 to={c1 + 8}><Lanes x0={X0} len={LEN} ys={[410, 500, 590]} rows={ABC.map((n, i) => ({ n, col: [ANN, BO, CY][i], p: 0 }))} /></Fade2>
        {snap1(ABC, '20 m', { x: 60, y: CARD_Y, start: c1, gapFrom: wf(scene, 2, 'twenty'), hl: (f >= c1 && f < c2) || f >= ask ? ANN : undefined })}
        {snap2(ABC, '25 m', { x: 980, y: CARD_Y, start: c2, gapFrom: wf(scene, 3, 'twenty five'), hl: f >= c2 && f < st ? BO : undefined })}
      </Svg>
      <ChoiceRow y={680} pulse={ch} />
      <Fade from={st}><Pill x={1370} y={682} color={C.violet} style={{ fontSize: 50, whiteSpace: 'nowrap' }}>Steady speeds</Pill></Fade>
    </>
  );
};
/** SVG version of Fade. */
const Fade2: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from: a = -30, to = INF, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, to - 8, 8));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = wf(scene, 0, 'two different'), g = wf(scene, 1, 'gap');
  const T1 = f >= m ? 'Moment 1: Ann finishes' : 'Ann finishes', T2 = f >= m ? 'Moment 2: Bo finishes' : 'Bo finishes';
  return (
    <>
      <QCard marks={[INF, INF, INF, wf(scene, 1, 'first moment')]} />
      <Svg>
        {snap1(ABC, '20 m', { x: 60, y: CARD_Y, title: T1, third: g, glow: wf(scene, 1, 'cy'), hl: f >= m ? ANN : undefined })}
        {snap2(ABC, '25 m', { x: 980, y: CARD_Y, title: T2, hl: f >= m && f < from(scene, 1) ? BO : undefined })}
      </Svg>
      <ChoiceRow y={741} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Svg>
      {snap1(ABC, '20 m', { x: 60, y: CARD_Y, w: 620 })}
      {snap2(ABC, '25 m', { x: 700, y: CARD_Y, w: 620 })}
    </Svg>
    <ChoiceRow y={680} />
    <Countdown scene={scene} seconds={5} x={1626} y={594} tick={TICK} />
  </>
);

const Freeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stop = wf(scene, 0, 'ann');
  const t = interpolate(f, [4, stop], [0, 1], clamp);
  const s = pop(f, stop);
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={YW} gaps={[{ row: 1, a: 0.8, b: 1, label: '20 m', col: ANN, from: wf(scene, 1, 'twenty') }]}
          rows={[ann({ p: t, labFrom: wf(scene, 1, 'one hundred') }), bo({ p: 0.8 * t, labFrom: wf(scene, 1, 'eighty') }), { n: 'Cy', col: CY, cover: -30, glow: wf(scene, 1, "where's") }]} />
      </Svg>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${s})`, background: C.blue, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 60, fontWeight: 900 }}>❚❚ Freeze: Ann finishes</div>
        </div>
      )}
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fin = wf(scene, 0, 'one hundred');
  const t = interpolate(f, [16, fin], [0, 1], clamp);
  const d = wf(scene, 1, 'divide'), four = wf(scene, 2, 'four'), three = wf(scene, 2, 'three');
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={mixY(YW, YC, ease(f, 0, 16))} gaps={[{ row: 1, a: 0.8, b: 1, label: '20 m', col: ANN }]} rows={[ann(), bo(), { n: 'Cy', col: CY, cover: -30 }]} />
        <Fade2 from={8}>
          <g transform="translate(60,500)">
            <rect width={1060} height={328} rx={26} fill={C.card} stroke={BO} strokeWidth={5} />
            <text x={32} y={62} fontSize={48} fontWeight={900} fill={C.ink}>Bo finishes</text>
            <Lanes x0={170} len={680} ys={[125, 235]} gaps={[{ row: 1, a: 0.75, b: 1, label: '25 m', col: BO, below: true, from: wf(scene, 0, 'twenty five') }]}
              rows={[{ n: 'Bo', col: BO, p: t, lab: '100 m', labFrom: fin }, { n: 'Cy', col: CY, p: 0.75 * t, lab: '75 m', labFrom: wf(scene, 0, 'seventy five') }]} />
          </g>
        </Fade2>
      </Svg>
      <Eq x={1190} y={490} size={76} parts={[['100\\div 25', d, BO], ['=4', four, BO]]} />
      <Eq x={1190} y={600} size={76} parts={[['75\\div 25', d + 8, tc(CY)], ['=3', three, tc(CY)]]} />
      <Tile x={1190} y={728} l={['Bo 4 m', four, BO]} r={['Cy 3 m', three, CY]} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eighty = wf(scene, 0, 'eighty'), l1 = from(scene, 1), sixty = wf(scene, 1, 'sixty'), l2 = from(scene, 2), forty = wf(scene, 3, 'forty');
  const ys = mixY(YC, YB, ease(f, 0, 16));
  const a = wf(scene, 1, 'twenty'), b = sixty - 6;
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={ys} rows={[ann(), bo(), cy({ p: 0.6 * interpolate(f, [a, b], [0, 1], clamp), labFrom: sixty, cover: -30, coverTo: l1 })]}
          gaps={[{ row: 2, a: 0.6, b: 1, label: '? m', col: C.red, from: wf(scene, 2, 'behind'), to: forty }, { row: 2, a: 0.6, b: 1, label: '40 m', col: C.green, from: forty }]}>
          <Strip x0={X0} ppm={14} y={ys[1] + 36} unit={4} n={20} col={BO} a={eighty} b={wf(scene, 0, 'four')} />
          <Strip x0={X0} ppm={14} y={ys[2] + 36} unit={3} n={20} col={CY} a={a} b={b} />
        </Lanes>
      </Svg>
      <Note x={1400} y={ys[1] + 32} from={wf(scene, 0, 'four')} color={BO}>20 × 4</Note>
      <Note x={1120} y={ys[2] + 32} from={wf(scene, 1, 'three')} color={tc(CY)}>20 × 3 <span style={{ opacity: ease(f, sixty, 8) }}>= 60</span></Note>
      <Tile x={X0} y={690} l={['Bo 4 m', -30, BO]} r={['Cy 3 m', -30, CY]} to={l2 + 8} />
      <Eq x={X0} y={680} size={96} parts={[['100', wf(scene, 2, 'one hundred')], ['-\\;60', wf(scene, 2, 'sixty')], f < forty ? ['=\\;?', wf(scene, 2, 'behind'), C.red] : ['=40', wf(scene, 2, 'behind'), C.green]]} />
      <Answer x={1700} y={722} value="C" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start = wf(scene, 1, 'start'), grow = wf(scene, 1, 'grows'), full = wf(scene, 2, 'one hundred');
  const l3 = from(scene, 3), l4 = from(scene, 4), e1 = wf(scene, 4, 'eighty'), g20 = wf(scene, 4, 'twenty'), l5 = from(scene, 5), l6 = from(scene, 6);
  // Bo's distance; Cy keeps 3/4 of it, Ann 5/4 of it until she finishes
  const m = interpolate(f, [start - 14, start, grow, full, l4 + 4, e1], [0.4, 0, 0, 1, 1, 0.8], clamp);
  const zero = wf(scene, 1, 'zero');
  const ys = mixY(YW, YC, ease(f, l3 - 18, 16)); // roomy until the working appears
  const mid = (X0 + 0.875 * m * LEN);
  const t25 = Math.max(full, wf(scene, 2, 'twenty five'));
  const lab = f >= g20 ? '20 m' : f >= t25 && f < l4 ? '25 m' : f < start - 14 || (f >= grow + 24 && f < l4) ? 'gap' : '';
  const b2 = wf(scene, 5, 'bo is twenty'), forty = wf(scene, 5, 'forty');
  const X = (p: number) => X0 + p * LEN;
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={ys} rows={[
          { n: 'Ann', col: ANN, p: Math.min(1, m * 1.25) },
          { n: 'Bo', col: BO, p: m, lab: f >= e1 ? '80 m' : f >= full && f < l4 ? '100 m' : undefined },
          { n: 'Cy', col: CY, p: 0.75 * m },
        ]} gaps={[{ row: 2, a: 0.8, b: 1, label: '20 m', col: ANN, from: b2 }]}>
          <line x1={X(m)} x2={X(m)} y1={ys[1]} y2={ys[2] + 30} stroke={BO} strokeWidth={5} strokeDasharray="12 10" />
          <Fade2 from={b2}><line x1={X(1)} x2={X(1)} y1={ys[0]} y2={ys[2]} stroke={ANN} strokeWidth={5} /></Fade2>
          <path d={`M${X(0.75 * m)} ${ys[2]} H${X(m)}`} stroke={BO} strokeWidth={11} />
          <text x={mid} y={ys[2] - 40} textAnchor="middle" fontSize={48} fontWeight={900} fill={BO}>{lab}</text>
        </Lanes>
        <Fade2 from={zero} to={grow + 14}><text x={X0 + 60} y={ys[2] - 40} fontSize={48} fontWeight={900} fill={BO}>gap 0 m</text></Fade2>
      </Svg>
      <Eq x={X0} y={510} parts={[['100', wf(scene, 3, 'one hundred')], ['=4\\times 25', wf(scene, 3, 'four')]]} to={l4 + 4} />
      <Tile x={X0} y={660} l={['Bo +4 m', wf(scene, 3, 'every four'), BO]} r={['gap +1 m', wf(scene, 3, 'every four') + 8]} to={l5 + 4} />
      <Eq x={X0} y={510} parts={[['80\\div 4', wf(scene, 4, 'eighty', 1)], ['=20', g20, BO]]} to={wf(scene, 5, 'twenty')} />
      <Eq x={X0} y={510} size={100} parts={[['20', wf(scene, 5, 'twenty'), BO], ['+\\;20', b2, ANN], ['=40', forty, C.green]]} />
      <Fade from={l6}>
        <div style={{ position: 'absolute', left: X0, top: 690, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${C.violet}`, borderRadius: 26, padding: '16px 36px', fontSize: 52, fontWeight: 800 }}>
          <b style={{ color: C.violet }}>When to use it:</b> you only need gaps, not positions
        </div>
      </Fade>
    </>
  );
};

const Struck: React.FC<{ x: number; y: number; tex: string; from: number; strike: number; to?: number; w: number }> = ({ x, y, tex, from: a, strike, to = INF, w }) => {
  const f = useCurrentFrame();
  return (
    <Fade from={a} to={to}>
      <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}><Tex tex={tex} size={96} /></div>
      <div style={{ position: 'absolute', left: x - 14, top: y + 66, width: w * ease(f, strike, 12), height: 11, borderRadius: 6, background: C.red, transform: 'rotate(-5deg)', transformOrigin: '50% 50%' }} />
    </Fade>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => from(scene, i));
  const g65 = wf(scene, 4, 'sixty five'), run = wf(scene, 3, 'sixty'), beh = wf(scene, 3, 'how far', 1);
  const X = (p: number) => X0 + p * LEN;
  const x65 = ease(f, g65 + 20, 12);
  const later = f >= g65 - 6;
  const IY = 690;
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={YC} rows={[ann(), bo(), cy({ lab: later ? '60' : '60 m' })]} gaps={[
          { row: 2, a: 0.6, b: 0.8, label: '20 m', col: BO, from: wf(scene, 1, 'when ann'), to: L[3] - 8 },
          { row: 1, a: 0.8, b: 1, label: '20 m', col: ANN, from: wf(scene, 0, 'twenty'), to: L[3] - 8 },
          { row: 2, a: 0, b: 0.6, label: '60 m run', col: CY, from: run, to: L[4] - 8 },
          { row: 2, a: 0.6, b: 1, label: '40 m behind', col: C.green, from: beh, to: L[4] - 8 },
        ]}>
          <Fade2 from={g65}>
            <circle cx={X(0.65)} cy={YC[2]} r={28} fill="#fff" stroke={C.red} strokeWidth={5} strokeDasharray="9 7" />
            <text x={X(0.65)} y={YC[2] - 40} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.red}>65</text>
            <path d={`M${X(0.65) - 20} ${YC[2] - 20} l40 40 M${X(0.65) + 20} ${YC[2] - 20} l-40 40`} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={x65} />
          </Fade2>
        </Lanes>
      </Svg>
      <ChoiceRow y={530} gap={60} red={[wf(scene, 2, 'five'), wf(scene, 4, 'thirty five'), undefined, wf(scene, 0, 'forty five'), wf(scene, 3, 'sixty')]} green={-1} />
      <Struck x={X0} y={IY} tex="20+25" w={410} from={wf(scene, 0, 'twenty')} strike={wf(scene, 1, "isn't")} to={L[2]} />
      <Note x={720} y={IY + 32} from={wf(scene, 1, 'when ann')} to={L[2]} color={BO}>Bo–Cy gap at this moment: 20 m, not 25 m</Note>
      <Struck x={X0} y={IY} tex="25-20" w={410} from={wf(scene, 2, 'subtracts')} strike={wf(scene, 2, 'but')} to={L[3]} />
      <Note x={720} y={IY + 32} from={wf(scene, 2, 'cy must')} to={L[3]} color={tc(CY)}>Cy is more than 20 m behind Ann</Note>
      <Note x={X0} y={IY + 32} from={run} to={L[4]} color={tc(CY)} size={56}>60 m is how far Cy ran, <span style={{ color: C.green, opacity: ease(f, beh, 8) }}>not how far behind</span></Note>
      <Eq x={X0} y={IY} size={88} parts={[['100-35', wf(scene, 4, 'thirty five'), C.red], ['=65', g65, C.red]]} />
      <Note x={960} y={IY + 32} from={wf(scene, 4, 'but')} color={tc(CY)}>but Cy is at 60 m</Note>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 0, 'when gus'), c2 = from(scene, 1), q = wf(scene, 2, 'ivy');
  return (
    <>
      <VCard />
      <Svg>
        <Fade2 to={c1 + 8}><Lanes x0={X0} len={LEN} ys={[410, 500, 590]} rows={GHI.map((n, i) => ({ n, col: [ANN, BO, CY][i], p: 0 }))} /></Fade2>
        {snap1(GHI, '12 m', { x: 60, y: CARD_Y, start: c1, gapFrom: wf(scene, 0, 'twelve'), third: q, glow: q + 12, hl: f < c2 || f >= from(scene, 2) ? ANN : undefined })}
        {snap2(GHI, '10 m', { x: 980, y: CARD_Y, start: c2, gapFrom: wf(scene, 1, 'ten'), hl: f >= c2 && f < from(scene, 2) ? BO : undefined })}
      </Svg>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Svg>
      {snap1(GHI, '12 m', { x: 60, y: CARD_Y, w: 620, third: -30 })}
      {snap2(GHI, '10 m', { x: 700, y: CARD_Y, w: 620 })}
    </Svg>
    <Countdown scene={scene} seconds={5} x={1626} y={594} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = 20, L = 60 * P;
  const l1 = from(scene, 1), l2 = from(scene, 2), l3 = from(scene, 3), n48 = wf(scene, 0, 'forty eight'), n40 = wf(scene, 2, 'forty', 1), ans = wf(scene, 4, 'twenty');
  const a = wf(scene, 2, 'eight groups', 1), b = n40 - 6;
  const six = wf(scene, 1, 'six'), five = wf(scene, 1, 'five');
  const t = interpolate(f, [2, wf(scene, 0, 'hana')], [0, 1], clamp);
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={L} ys={YB} rows={[
          { n: 'Gus', col: ANN, p: t, lab: '60 m', labFrom: wf(scene, 0, 'sixty') },
          { n: 'Hana', col: BO, p: 0.8 * t, lab: '48 m', labFrom: n48 },
          { n: 'Ivy', col: CY, p: (40 / 60) * interpolate(f, [a, b], [0, 1], clamp), lab: '40 m', labFrom: n40, cover: -30, coverTo: a - 10 },
        ]} gaps={[
          { row: 1, a: 0.8, b: 1, label: '12 m', col: ANN, from: wf(scene, 0, 'twelve') },
          { row: 2, a: 40 / 60, b: 1, label: '? m', col: C.red, from: wf(scene, 3, 'behind'), to: ans },
          { row: 2, a: 40 / 60, b: 1, label: '20 m', col: C.green, from: ans },
        ]}>
          <Strip x0={X0} ppm={P} y={YB[1] + 36} unit={6} n={8} col={BO} a={wf(scene, 2, 'forty eight')} b={wf(scene, 2, 'six')} />
          <Strip x0={X0} ppm={P} y={YB[2] + 36} unit={5} n={8} col={CY} a={a} b={b} />
        </Lanes>
      </Svg>
      <Note x={X0 + 48 * P + 24} y={YB[1] + 32} from={wf(scene, 2, 'six')} color={BO}>8 × 6</Note>
      <Note x={X0 + 40 * P + 24} y={YB[2] + 32} from={wf(scene, 2, 'five')} color={tc(CY)}>8 × 5 <span style={{ opacity: ease(f, n40, 8) }}>= 40</span></Note>
      <Eq x={X0} y={680} size={96} parts={[['60', wf(scene, 0, 'sixty')], ['-\\;12', wf(scene, 0, 'twelve')], ['=48', n48, BO]]} to={l1 + 4} />
      <Tile x={X0} y={690} l={['Hana 60 m', wf(scene, 1, 'sixty'), BO]} r={['Ivy 50 m', wf(scene, 1, 'fifty'), CY]} to={l3 + 6} />
      <Tile x={1060} y={690} l={['Hana 6 m', six, BO]} r={['Ivy 5 m', five, CY]} to={l3 + 6} />
      <Eq x={X0} y={680} size={96} parts={[['60-40', wf(scene, 3, 'sixty')], f < ans ? ['=\\;?', wf(scene, 3, 'behind'), C.red] : ['=20', wf(scene, 3, 'behind'), C.green]]} />
      <Note x={620} y={612} from={wf(scene, 1, 'fifty')} to={l2 + 8} color={tc(CY)}>60 − 10 = 50</Note>
      <Answer x={1700} y={722} value="20" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = from(scene, 1), back = wf(scene, 1, 'scale it back');
  const m = interpolate(f, [l1 - 8, l1 + 6, back + 8, back + 34], [0.8, 1, 1, 0.8], clamp);
  const lab = m > 0.999 ? '25 m' : m < 0.801 ? '20 m' : '';
  const X = (p: number) => X0 + p * LEN;
  const later = f >= l1 && f < back + 20;
  return (
    <>
      <Svg>
        <Lanes x0={X0} len={LEN} ys={YW} rows={[ann({ lab: undefined }), bo({ p: m, lab: undefined }), cy({ p: 0.75 * m, lab: undefined })]}>
          <line x1={X(m)} x2={X(m)} y1={YW[1]} y2={YW[2] + 30} stroke={BO} strokeWidth={5} strokeDasharray="12 10" />
          <path d={`M${X(0.75 * m)} ${YW[2]} H${X(m)}`} stroke={BO} strokeWidth={11} />
          <text x={X(0.875 * m)} y={YW[2] - 40} textAnchor="middle" fontSize={48} fontWeight={900} fill={BO}>{lab}</text>
        </Lanes>
      </Svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center', opacity: ease(f, wf(scene, 0, 'compare'), 10) }}>
        <div style={{ background: later ? BO : C.blue, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 60, fontWeight: 900 }}>{later ? 'Later: Bo finishes' : '❚❚ Same moment: Ann finishes'}</div>
      </div>
      <SignOff start={from(scene, 2)} text="See you at the next race!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-freeze': Freeze,
  'sol1-ratio': Ratio,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the two moments (20 m, 25 m), "?" for how far back Cy is; off-scale, no answer.
export const Thumb: React.FC = () => {
  const card = (y: number, a: [string, string], b: [string, string], g: number, label: string) => {
    const x = 610 - g * 540;
    return (
      <g>
        <rect x={10} y={y} width={660} height={270} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
        <Finish x={610} y0={y + 20} y1={y + 180} />
        {[60, 140].map((dy) => <line key={dy} x1={60} x2={610} y1={y + dy} y2={y + dy} stroke="#d5dae6" strokeWidth={9} strokeLinecap="round" />)}
        <Disc x={610} y={y + 60} r={34} col={a[0]} ch={a[1]} />
        <Disc x={x} y={y + 140} r={34} col={b[0]} ch={b[1]} />
        <path d={`M${x} ${y + 184} v18 H610 v-18`} stroke={a[0]} strokeWidth={7} fill="none" />
        <text x={(x + 610) / 2} y={y + 254} textAnchor="middle" fontSize={54} fontWeight={900} fill={a[0]}>{label}</text>
      </g>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Far,', 'Third', <span style={{ color: C.red }}>Place?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {card(20, [ANN, 'A'], [BO, 'B'], G1, '20 m')}
        {card(330, [BO, 'B'], [CY, 'C'], G2, '25 m')}
        <text x={330} y={584} textAnchor="middle" fontSize={110} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};
