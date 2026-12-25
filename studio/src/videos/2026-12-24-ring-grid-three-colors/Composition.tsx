import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, XMark } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ring-grid-three-colors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const BAD = C.red;
const GREY = '#c9cdd8';
const COL: Record<string, string> = { R: '#ef4343', B: '#3b82f6', G: '#159c48', Y: '#e59a00' };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json). Throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
/** Several parts on one line, each fading in at its own frame. Strings are KaTeX. */
type Part = [string | React.ReactNode, number];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; last?: string; end?: number }> = ({ x, y, parts, size = 64, center = true, color = C.ink, last, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && last ? last : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.82), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = GREY }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, color = VIO, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** One square of the puzzle as SVG: fill letter (R/B/G/Y) or blank, optional text. */
const Sq: React.FC<{ x: number; y: number; s: number; c?: string | null; p?: number; text?: React.ReactNode; textColor?: string; fill?: string; o?: number; stroke?: string; sw?: number }> = ({ x, y, s, c, p = 1, text, textColor, fill = '#fff', o = 1, stroke = C.ink, sw = 4 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={s} height={s} fill={fill} />
    {c && <rect x={x + 3} y={y + 3} width={s - 6} height={s - 6} fill={COL[c]} opacity={p} />}
    <rect x={x} y={y} width={s} height={s} fill="none" stroke={stroke} strokeWidth={sw} />
    {(text !== undefined || c) && (
      <text x={x + s / 2} y={y + s / 2 + 3} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(48, s * 0.42)} fill={textColor ?? (c ? '#fff' : C.ink)} opacity={text !== undefined ? 1 : p}>
        {text !== undefined ? text : c}
      </text>
    )}
  </g>
);

// ring order: TL, TM, TR, RM, BR, BM, BL, LM  [row, col]
const RING: [number, number][] = [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [2, 0], [1, 0]];
const centre = (x: number, y: number, s: number, i: number): [number, number] => [x + RING[i][1] * s + s / 2, y + RING[i][0] * s + s / 2];
type Cells = Record<number, { c?: string | null; p?: number; text?: React.ReactNode; textColor?: string; tint?: string }>;
const Grid: React.FC<{ x: number; y: number; s: number; cells?: Cells; pulse?: number }> = ({ x, y, s, cells = {}, pulse = 0 }) => (
  <g>
    {RING.map(([r, c], i) => {
      const v = cells[i] ?? {};
      return <Sq key={i} x={x + c * s} y={y + r * s} s={s} c={v.c} p={v.p} text={v.text} textColor={v.textColor} fill={v.tint ?? '#fff'} />;
    })}
    <rect x={x + s} y={y + s} width={s} height={s} fill={GREY} stroke={C.ink} strokeWidth={4} />
    {pulse > 0 && <rect x={x + s - 8 * pulse} y={y + s - 8 * pulse} width={s + 16 * pulse} height={s + 16 * pulse} fill="none" stroke={VIO} strokeWidth={10} opacity={pulse} />}
  </g>
);
const Outline: React.FC<{ x: number; y: number; s: number; i: number; color?: string; o?: number }> = ({ x, y, s, i, color = VIO, o = 1 }) => {
  const [cx, cy] = centre(x, y, s, i);
  return <rect x={cx - s / 2 + 7} y={cy - s / 2 + 7} width={s - 14} height={s - 14} rx={12} fill="none" stroke={color} strokeWidth={12} opacity={o} />;
};
const colorCells = (seq: string): Cells => Object.fromEntries(seq.split('').map((c, i) => [i, { c }]));
const BG = <><tspan fill={COL.B}>B</tspan><tspan fill={C.muted}>/</tspan><tspan fill={COL.G}>G</tspan></>;
const RG = <><tspan fill={COL.R}>R</tspan><tspan fill={C.muted}>/</tspan><tspan fill={COL.G}>G</tspan></>;

const Swatches: React.FC<{ x: number; y: number; letters: string[]; starts: number[]; names?: boolean; s?: number; gap?: number }> = ({ x, y, letters, starts, s = 100, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {letters.map((c, i) => f >= starts[i] && <Sq key={c} x={x + i * (s + gap)} y={y} s={s} c={c} p={ease(f, starts[i], 8)} o={ease(f, starts[i], 6)} />)}
    </Stage>
  );
};

const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['126', '128', '192', '256', '258'];
const Choices: React.FC<{ x: number; y: number; start?: number; greenAt?: number }> = ({ x, y, start = 0, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {VAL.map((v, i) => {
        const green = i === 4 && f >= greenAt;
        return (
          <div key={v} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.1, pop(f, greenAt)) : 1})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

// ---------- intro ----------
const LEGAL = ['RBGRBGRB', 'BGRBGRBG', 'GRBGRBGR', 'RGRGRGRG', 'BRGBRGBG'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wf(scene, 0, 'how');
  const seq = LEGAL[Math.floor(Math.max(0, f - 8) / 18) % LEGAL.length];
  return (
    <>
      <Stage>
        <g opacity={ease(f, 0, 8)}>
          <Grid x={180} y={170} s={210} cells={colorCells(seq)} />
          <text x={180 + 315} y={170 + 320} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={140} fill={C.ink} opacity={ease(f, how, 10)}>?</text>
        </g>
      </Stage>
      <Label x={1360} y={300} start={0} size={90} weight={900}>The middle is empty.</Label>
      <Label x={1360} y={480} start={how} size={84} weight={900} color={VIO}>How many ways?</Label>
    </>
  );
};

// ---------- question ----------
const PromptCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the <Tex tex={'3 \\times 3'} size={48} /> grid shown, {mk(0, 'the shaded center square is left blank')}. Each of the other 8 squares is {mk(1, 'colored red, blue or green')}. {mk(2, 'Squares that share a side must be different colors.')} {mk(3, 'Not every color has to be used.')} {mk(4, 'How many colorings are there?')}
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = 60, y = 150, s = 170;
  const share = wf(scene, 3, 'share');
  const must = wf(scene, 3, 'must');
  const diff = wf(scene, 3, 'different');
  const pulseAt = wf(scene, 1, 'center');
  const pulse = f >= pulseAt && f < pulseAt + 50 ? Math.abs(Math.sin((Math.PI * (f - pulseAt)) / 25)) : 0;
  const cells: Cells = f >= share ? { 0: { c: 'R', p: ease(f, share, 8) }, 1: { c: f >= diff ? 'B' : 'R', p: ease(f, f >= diff ? diff : share, 8) } } : {};
  return (
    <>
      <Stage>
        <Grid x={x} y={y} s={s} cells={cells} pulse={pulse} />
        <XMark at={[x + s, y + s / 2]} size={70} opacity={ease(f, must, 8) * (1 - ease(f, diff - 6, 6))} />
      </Stage>
      <Swatches x={x + 60} y={y + 3 * s + 34} letters={['R', 'B', 'G']} starts={[wf(scene, 2, 'red'), wf(scene, 2, 'blue'), wf(scene, 2, 'green')]} />
      <PromptCard x={660} y={140} w={1220} m={[wf(scene, 1, 'shaded'), wf(scene, 2, 'colored'), share, wf(scene, 3, 'not every'), wf(scene, 4, 'how')]} />
      <Choices x={700} y={700} start={30} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const t0 = wf(scene, 0, 'trace');
  const two = wf(scene, 0, 'two');
  const turn = wf(scene, 1, 'turned');
  const x = 90, y = 180, s = 180;
  const u = ((Math.max(0, f - t0) / 14) % 8);
  const i = Math.floor(u);
  const a = centre(x, y, s, i), b = centre(x, y, s, (i + 1) % 8), k = u - i;
  const q = 'RBGRBGRB';
  // quarter turn (clockwise) moves ring square i to ring square i + 2
  const turned = q.split('').map((_, j) => q[(j + 6) % 8]).join('');
  return (
    <>
      <Stage>
        <Grid x={x} y={y} s={s} />
        {f >= two && f < L2 && (
          <g opacity={ease(f, two, 8)}>
            <Outline x={x} y={y} s={s} i={1} color={C.primary} />
            <Outline x={x} y={y} s={s} i={0} />
            <Outline x={x} y={y} s={s} i={2} />
          </g>
        )}
        {f >= t0 && f < L2 && <circle cx={a[0] + (b[0] - a[0]) * k} cy={a[1] + (b[1] - a[1]) * k} r={30} fill={VIO} stroke="#fff" strokeWidth={7} />}
        {f >= L2 && (
          <g opacity={ease(f, L2, 10)}>
            <Grid x={800} y={270} s={130} cells={colorCells(q)} />
            <g opacity={ease(f, turn, 10)}>
              <Grid x={1430} y={270} s={130} cells={colorCells(turned)} />
            </g>
          </g>
        )}
      </Stage>
      <Label x={1300} y={300} start={two} end={L2} size={64} color={C.primary}>each square touches</Label>
      <Label x={1300} y={400} start={two} end={L2} size={96} weight={900} color={VIO}>just 2 others</Label>
      <Label x={1310} y={420} start={turn} size={100} weight={900} color={BAD}>≠</Label>
      <Label x={995} y={690} start={L2} size={52}>one coloring</Label>
      <Label x={1625} y={690} start={turn} size={52}>turned: another one</Label>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Grid x={60} y={200} s={160} />
    </Stage>
    <PromptCard x={580} y={140} w={820} />
    <Countdown scene={scene} seconds={5} x={1650} y={420} tick={TICK} />
    <Choices x={600} y={740} />
  </>
);

// ---------- solution 1: cut ----------
const ROW = (i: number): [number, number] => [200 + i * 190, 330];
const CutRing: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const ring = wf(scene, 0, 'ring');
  const last = wf(scene, 0, 'last');
  const first = wf(scene, 0, 'first');
  const cut = wf(scene, 1, 'cut');
  const unroll = wf(scene, 1, 'now');
  const three = wf(scene, 2, 'three');
  const two = wf(scene, 2, 'two');
  const m = ease(f, unroll, 36);
  const gx = 660, gy = 180, gs = 190;
  return (
    <>
      <Stage>
        {RING.map(([r, c], i) => {
          const [rx, ry] = ROW(i);
          const px = gx + c * gs + (rx - gx - c * gs) * m;
          const py = gy + r * gs + (ry - gy - r * gs) * m;
          const s = gs - 30 * m;
          return (
            <g key={i}>
              <Sq x={px} y={py} s={s} />
              {((i === 7 && f >= last) || (i === 0 && f >= first)) && f < L[2] && <rect x={px + 8} y={py + 8} width={s - 16} height={s - 16} rx={12} fill="none" stroke={VIO} strokeWidth={12} />}
              {f >= (i === 0 ? three : two + (i - 1) * 3) && (
                <text x={px + s / 2} y={py + s / 2 + 3} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={90} fill={i === 0 ? BAD : VIO} opacity={ease(f, i === 0 ? three : two + (i - 1) * 3, 8)}>{i === 0 ? 3 : 2}</text>
              )}
            </g>
          );
        })}
        <rect x={gx + gs} y={gy + gs} width={gs} height={gs} fill={GREY} stroke={C.ink} strokeWidth={4} opacity={1 - ease(f, unroll, 10)} />
        {f < unroll + 20 && (
          <path d={`M ${gx + gs / 2} ${gy + gs / 2} H ${gx + 2.5 * gs} V ${gy + 2.5 * gs} H ${gx + gs / 2} Z`} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="22 16" opacity={ease(f, ring, 10) * (1 - ease(f, unroll, 10))} />
        )}
        {f >= cut && f < unroll + 12 && <line x1={gx - 60} y1={gy + gs} x2={gx + gs + 30} y2={gy + gs} stroke={BAD} strokeWidth={14} strokeDasharray="24 14" opacity={ease(f, cut, 8) * (1 - ease(f, unroll, 12))} />}
      </Stage>
      <Label x={360} y={gy + gs - 34} start={cut} end={unroll + 12} size={64} color={BAD}>cut!</Label>
      <Label x={ROW(0)[0] + 80} y={530} start={L[2] + 4} size={48} color={C.muted}>1st</Label>
      <Label x={ROW(7)[0] + 80} y={530} start={L[2] + 4} size={48} color={C.muted}>8th</Label>
      <Eq x={960} y={660} size={90} parts={[['3', wf(scene, 3, 'three')], ['{}\\times 2^{7}', wf(scene, 3, 'seven')], ['=\\ 384', wf(scene, 3, 'three hundred')], [<span>rows</span>, wf(scene, 3, 'rows')]]} />
    </>
  );
};

// ---------- solution 1: glue ----------
const BADROW = 'RBGBRGBR';
const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const bend = wf(scene, 0, 'bend');
  const match = wf(scene, 0, 'match');
  const glue = wf(scene, 1, 'glue');
  const splits = wf(scene, 2, 'splits');
  const m = ease(f, glue, 34) * (1 - ease(f, splits, 30));
  const row = (i: number): [number, number] => [300 + i * 170, 440];
  const circ = (i: number): [number, number] => {
    const a = ((-90 + (i * 360) / 7) * Math.PI) / 180;
    return [960 + 270 * Math.cos(a) - 65, 450 + 270 * Math.sin(a) - 65];
  };
  const fade = 1 - ease(f, L[3] - 4, 8);
  return (
    <>
      <Stage>
        <g opacity={fade}>
          {[7, 0, 1, 2, 3, 4, 5, 6].map((i) => {
            const [rx, ry] = row(i);
            const [cx, cy] = circ(i % 7);
            return <Sq key={i} x={rx + (cx - rx) * m} y={ry + (cy - ry) * m} s={130} c={BADROW[i]} />;
          })}
          {f >= bend && f < L[1] && <path d={`M ${row(0)[0] + 65} 420 C 500 130, 1420 130, ${row(7)[0] + 65} 420`} fill="none" stroke={VIO} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, bend, 30)} />}
          <XMark at={[960, 225]} size={90} opacity={ease(f, match, 8) * (1 - ease(f, L[1] - 8, 8))} />
          {m > 0.95 && <rect x={circ(0)[0] - 14} y={circ(0)[1] - 14} width={158} height={158} rx={16} fill="none" stroke={VIO} strokeWidth={10} />}
        </g>
      </Stage>
      <Label x={960} y={640} start={match} end={L[1]} size={64} color={BAD}>both ends red: a bad row</Label>
      <Label x={960} y={650} start={wf(scene, 1, 'how many')} end={wf(scene, 1, 'glue')} size={64} color={BAD}>how many bad rows?</Label>
      <Label x={960} y={410} start={wf(scene, 2, 'ring of seven')} end={splits} size={64} color={VIO}>ring of 7</Label>
      <Label x={960} y={640} start={wf(scene, 2, 'one bad')} end={L[3]} size={64}>one ring of 7 ↔ one bad row of 8</Label>
      <Box x={210} y={260} w={1500} h={430} start={L[3]} color={VIO} />
      <Label x={960} y={310} start={L[3]} size={64} color={C.muted}>To count a ring:</Label>
      <Eq x={960} y={440} size={72} parts={[[<span>ring</span>, wf(scene, 3, 'ring')], [<span>= its rows</span>, wf(scene, 3, 'its rows')], [<span style={{ color: BAD }}>− the ring one smaller</span>, wf(scene, 3, 'take away')]]} />
      <Label x={960} y={590} start={wf(scene, 3, 'the count')} size={52} color={C.muted}>the bad rows = a ring one square smaller</Label>
    </>
  );
};

// ---------- solution 1: climb ----------
const Climb: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const n = f >= L[4] ? 7 : f >= L[3] ? 6 : f >= L[2] ? 5 : f >= L[1] ? 4 : 3;
  const tri: [number, number][] = [[340, 300], [280, 420], [400, 420]];
  const poly: [number, number][] = Array.from({ length: n }, (_, i) => {
    const a = ((-90 - (n === 4 ? 45 : 0) + (i * 360) / n) * Math.PI) / 180;
    const R = n === 4 ? 148 : 225;
    return [400 + R * Math.cos(a) - 65, 460 + R * Math.sin(a) - 65];
  });
  const abc = [wf(scene, 0, 'three times', 0), wf(scene, 0, 'two', 0), wf(scene, 0, 'one', 0)];
  const COLS = [930, 1160, 1420, 1690];
  const rows: { n: string; rows: Part; minus: Part; res: Part }[] = [
    { n: '3', rows: ['3 \\cdot 2 \\cdot 1', abc[0]], minus: ['', INF], res: ['6', wf(scene, 0, 'six')] },
    { n: '4', rows: ['24', wf(scene, 1, 'twenty-four')], minus: ['-\\,6', wf(scene, 1, 'six')], res: ['18', wf(scene, 1, 'eighteen')] },
    { n: '5', rows: ['48', wf(scene, 2, 'forty-eight')], minus: ['-\\,18', wf(scene, 2, 'eighteen')], res: ['30', wf(scene, 2, 'thirty')] },
    { n: '6', rows: ['96', wf(scene, 3, 'ninety-six')], minus: ['-\\,30', wf(scene, 3, 'thirty')], res: ['66', wf(scene, 3, 'sixty-six')] },
    { n: '7', rows: ['192', wf(scene, 4, 'one hundred ninety-two')], minus: ['-\\,66', wf(scene, 4, 'sixty-six')], res: ['126', wf(scene, 4, 'one hundred twenty-six')] },
  ];
  const starts = [wf(scene, 0, 'three', 1), wf(scene, 1, 'four'), wf(scene, 2, 'five'), wf(scene, 3, 'six'), wf(scene, 4, 'seven')];
  return (
    <>
      <Stage>
        {n === 3
          ? tri.map(([x, y], i) => <Sq key={i} x={x} y={y} s={120} text={f >= abc[i] ? String(3 - i) : ''} textColor={VIO} />)
          : poly.map(([x, y], i) => <Sq key={i} x={x} y={y} s={130} text={n === 4 ? (f >= wf(scene, 1, 'three') + i * 14 ? (i === 0 ? '3' : '2') : '') : ''} textColor={i === 0 ? BAD : VIO} />)}
      </Stage>
      <Label x={400} y={n === 3 ? 600 : 425} start={0} size={52} color={C.muted}>ring of {n}</Label>
      <Box x={760} y={140} w={1110} h={660} />
      {['ring', 'rows', 'take away', 'ring count'].map((h, i) => <Label key={h} x={[860, 1140, 1420, 1680][i]} y={165} size={48} color={C.muted}>{h}</Label>)}
      {rows.map((r, k) => {
        const y = 270 + k * 102;
        return (
          <div key={r.n}>
            <Label x={860} y={y} start={starts[k]} size={60} color={VIO}>{r.n}</Label>
            {r.rows[1] < INF && <Eq x={k ? 1140 : 1280} y={y} size={60} parts={[r.rows]} />}
            {r.minus[1] < INF && <Eq x={COLS[2]} y={y} size={60} color={BAD} parts={[r.minus]} />}
            <Eq x={1680} y={y} size={66} color={C.primary} parts={[r.res]} />
          </div>
        );
      })}
    </>
  );
};

// ---------- solution 1: reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const two58 = wf(scene, 1, 'two hundred');
  return (
    <>
      <Label x={960} y={160} size={64} weight={900} color={VIO}>Our ring of 8</Label>
      <Eq x={760} y={320} size={120} last={OK} parts={[['384', wf(scene, 0, 'three hundred')], ['-\\ 126', wf(scene, 0, 'minus')], ['=', wf(scene, 0, 'is')]]} />
      <Label x={560} y={480} start={wf(scene, 0, 'three hundred')} size={52} color={C.muted}>rows of 8</Label>
      <Label x={880} y={480} start={wf(scene, 0, 'one hundred')} size={52} color={C.muted}>ring of 7</Label>
      <Badge x={1400} y={380} value="258" start={two58} />
      <Confetti x={1400} y={380} start={two58} seed={4} />
      <Choices x={400} y={680} greenAt={wf(scene, 1, 'e')} />
      <Label x={1400} y={540} start={L1} size={52} color={C.muted}>ring of 8</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const G2 = { x: 90, y: 190, s: 190 };
const TINT_T = 'rgba(123,97,255,0.20)';
const TINT_B = 'rgba(245,159,10,0.24)';
const Sides: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <Outline {...G2} i={7} color={C.ink} />
    <Outline {...G2} i={3} color={C.ink} />
  </g>
);
const Line2: React.FC<{ y: number; label: React.ReactNode; tex: string; start: number; value: number; end?: number; color?: string }> = ({ y, label, tex, start, value, end, color = C.ink }) => (
  <>
    <Label x={800} y={y} start={start} end={end} center={false} size={52}>{label}</Label>
    <Eq x={1520} y={y - 4} size={64} center={false} color={color} end={end} parts={[[tex, value]]} />
  </>
);
const Dt: React.FC<{ c: string }> = ({ c }) => <span style={{ color: COL[c] }}>{c}</span>;
const Match: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const red = wf(scene, 1, 'red');
  const mid = wf(scene, 1, 'middle');
  const corners = wf(scene, 1, 'corner');
  const blue = wf(scene, 2, 'blue');
  const green = wf(scene, 2, 'green');
  const swap = wf(scene, 2, 'swap');
  const cells: Cells = {};
  const top = f >= wf(scene, 0, 'top');
  const bot = f >= wf(scene, 0, 'bottom');
  if (top) for (const i of [0, 1, 2]) cells[i] = { tint: TINT_T };
  if (bot) for (const i of [4, 5, 6]) cells[i] = { tint: TINT_B };
  if (f >= red && f < L[3]) {
    cells[7] = { c: 'R', p: ease(f, red, 8) };
    cells[3] = { c: 'R', p: ease(f, red, 8) };
  }
  if (f >= mid && f < L[3]) {
    let m = 'R', corner: React.ReactNode = f >= corners ? BG : '';
    if (f >= blue) { m = 'B'; corner = ''; }
    if (f >= green) corner = <tspan fill={COL.G}>G</tspan>;
    if (f >= swap) corner = '';
    if (f >= wf(scene, 2, 'blue', 1)) { m = 'G'; corner = <tspan fill={COL.B}>B</tspan>; }
    cells[1] = { c: m };
    cells[0] = { tint: TINT_T, text: corner };
    cells[2] = { tint: TINT_T, text: corner };
  }
  return (
    <>
      <Stage>
        <Grid {...G2} cells={cells} />
        <Sides o={ease(f, wf(scene, 0, 'left'), 10)} />
      </Stage>
      <Label x={1330} y={200} start={0} end={L[1]} size={64} color={VIO}>left and right middle first</Label>
      <Label x={1330} y={360} start={wf(scene, 0, 'top')} end={L[1]} size={60}>then the top row</Label>
      <Label x={1330} y={470} start={wf(scene, 0, 'bottom')} end={L[1]} size={60} color={'#b86e00'}>and the bottom row</Label>
      <Label x={1330} y={150} start={L[1]} end={L[3]} size={56} color={VIO}>sides match: <Dt c="R" /> and <Dt c="R" /></Label>
      <Label x={1330} y={150} start={L[3]} size={56} color={VIO}>sides match: any color</Label>
      <Line2 y={260} start={mid} end={L[3]} label={<>top middle <Dt c="R" />: corners 2, 2</>} tex={'2 \\times 2 = 4'} value={wf(scene, 1, 'four')} />
      <Line2 y={370} start={blue} end={L[3]} label={<>top middle <Dt c="B" />: corners <Dt c="G" /></>} tex={'1'} value={wf(scene, 2, 'green')} />
      <Line2 y={480} start={wf(scene, 2, 'blue', 1)} end={L[3]} label={<>top middle <Dt c="G" />: corners <Dt c="B" /></>} tex={'1'} value={wf(scene, 2, 'green', 1)} />
      <Eq x={1330} y={620} size={80} end={L[3]} last={VIO} parts={[['4+1+1', wf(scene, 2, 'six')], ['=6', wf(scene, 2, 'six')]]} />
      <Label x={1330} y={280} start={L[3]} size={60}>top: 6 ways, bottom: 6 ways</Label>
      <Eq x={1330} y={440} size={96} last={C.primary} parts={[['3', wf(scene, 3, 'three')], ['{}\\times 6', wf(scene, 3, 'six')], ['{}\\times 6', wf(scene, 3, 'six', 1)], ['=108', wf(scene, 3, 'one hundred')]]} />
      <Label x={1330} y={590} start={wf(scene, 3, 'three')} size={48} color={C.muted}>3 matching colors</Label>
    </>
  );
};

const Differ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const left = wf(scene, 0, 'red');
  const right = wf(scene, 0, 'blue');
  const topR = wf(scene, 0, 'top');
  const lc = wf(scene, 0, 'two');
  const rc = wf(scene, 0, 'one');
  const topB = wf(scene, 1, 'blue');
  const topG = wf(scene, 1, 'green');
  const cells: Cells = {};
  if (f < L[2]) {
    if (f >= left) cells[7] = { c: 'R', p: ease(f, left, 8) };
    if (f >= right) cells[3] = { c: 'B', p: ease(f, right, 8) };
    if (f >= topR) {
      cells[1] = { c: 'R' };
      cells[0] = { text: f >= lc ? BG : '' };
      cells[2] = { text: f >= rc ? <tspan fill={COL.G}>G</tspan> : '' };
      if (f >= topB) {
        cells[1] = { c: 'B' };
        cells[0] = { text: <tspan fill={COL.G}>G</tspan> };
        cells[2] = { text: RG };
      }
      if (f >= topG) {
        cells[1] = { c: 'G' };
        cells[0] = { text: <tspan fill={COL.B}>B</tspan> };
        cells[2] = { text: <tspan fill={COL.R}>R</tspan> };
      }
    }
  }
  const split = wf(scene, 4, 'two squares');
  return (
    <>
      <Stage>
        <Grid {...G2} cells={cells} />
        <Sides o={f >= L[4] ? ease(f, split, 10) : 1} />
      </Stage>
      <Label x={1330} y={150} start={left} end={L[2]} size={56} color={VIO}>sides differ: <Dt c="R" /> and <Dt c="B" /></Label>
      <Label x={1330} y={150} start={L[2]} end={L[3]} size={56} color={VIO}>sides differ: any two colors</Label>
      <Line2 y={260} start={topR} end={L[2]} label={<>top middle <Dt c="R" />: corners 2, 1</>} tex={'2 \\times 1 = 2'} value={wf(scene, 0, 'right', 1)} />
      <Line2 y={370} start={topB} end={L[2]} label={<>top middle <Dt c="B" />: corners 1, 2</>} tex={'2'} value={wf(scene, 1, 'two')} />
      <Line2 y={480} start={topG} end={L[2]} label={<>top middle <Dt c="G" />: both forced</>} tex={'1'} value={wf(scene, 1, 'corners')} />
      <Eq x={1330} y={620} size={80} end={L[2]} last={VIO} parts={[['2+2+1', wf(scene, 1, 'five')], ['=5', wf(scene, 1, 'five')]]} />
      <Eq x={1330} y={300} size={80} end={L[3]} parts={[['3 \\times 2 = 6', wf(scene, 2, 'six')]]} />
      <Label x={1330} y={400} start={wf(scene, 2, 'six')} end={L[3]} size={48} color={C.muted}>ways for left and right to differ</Label>
      <Eq x={1330} y={520} size={96} end={L[3]} last={C.primary} parts={[['6', wf(scene, 2, 'six', 1)], ['{}\\times 5', wf(scene, 2, 'five')], ['{}\\times 5', wf(scene, 2, 'five', 1)], ['=150', wf(scene, 2, 'one hundred')]]} />
      <Label x={1330} y={680} start={wf(scene, 2, 'six', 1)} end={L[3]} size={48} color={C.muted}>top: 5 ways, bottom: 5 ways</Label>
      <Eq x={1330} y={380} size={110} end={L[4]} last={OK} parts={[['108', wf(scene, 3, 'one hundred')], ['+\\,150', wf(scene, 3, 'plus')], ['=258', wf(scene, 3, 'two hundred')]]} />
      <Label x={985} y={540} start={wf(scene, 3, 'one hundred')} end={L[4]} size={48} color={C.muted}>sides match</Label>
      <Label x={1320} y={540} start={wf(scene, 3, 'plus')} end={L[4]} size={48} color={C.muted}>sides differ</Label>
      <Box x={760} y={240} w={1100} h={430} start={L[4]} color={VIO} />
      <Label x={1310} y={290} start={L[4]} size={64} color={VIO} weight={900}>When to use it</Label>
      <Label x={1310} y={420} start={split} w={960} size={60}>Two squares split the shape into separate halves.</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
const Row: React.FC<{ y: number; items: { c?: string; text?: string; dash?: boolean; color?: string }[]; s?: number; x0?: number }> = ({ y, items, s = 120, x0 }) => {
  const left = x0 ?? 960 - (items.length * (s + 20) - 20) / 2;
  return (
    <Stage>
      {items.map((it, i) =>
        it.dash ? (
          <rect key={i} x={left + i * (s + 20)} y={y} width={s} height={s} fill="none" stroke={BAD} strokeWidth={6} strokeDasharray="16 12" />
        ) : (
          <Sq key={i} x={left + i * (s + 20)} y={y} s={s} c={it.c} text={it.text} textColor={it.color} />
        ),
      )}
    </Stage>
  );
};
const Strike: React.FC<{ y: number; w: number; p: number }> = ({ y, w, p }) =>
  p <= 0 ? null : <line x1={960 - w / 2 - 40} y1={y} x2={960 - w / 2 - 40 + (w + 80) * p} y2={y} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const hdr = (l: string, v: string, a: number, b: number, e: number) => (
    <>
      <Chip x={150} y={200} start={a} end={e} color={BAD}>{l}</Chip>
      <Chip x={290} y={200} start={b} end={e} color={BAD}>{v}</Chip>
    </>
  );
  const first = wf(scene, 2, 'first');
  const two = wf(scene, 4, 'two hundred');
  const all = wf(scene, 4, 'two choices');
  const three = wf(scene, 5, 'three');
  const fits = wf(scene, 5, 'fit');
  const ring8 = (i: number): [number, number] => {
    const a = ((-90 + (i * 360) / 8) * Math.PI) / 180;
    return [620 + 200 * Math.cos(a) - 55, 530 + 200 * Math.sin(a) - 55];
  };
  return (
    <>
      <Box x={100} y={160} w={1720} h={680} color={BAD} />
      {hdr('A', '126', wf(scene, 0, 'choice a'), wf(scene, 0, 'one hundred'), L[1])}
      {f < L[1] && (
        <>
          <Row y={390} items={BADROW.split('').map((c) => ({ c }))} />
          <Stage>
            <Strike y={450} w={8 * 140 - 20} p={ease(f, wf(scene, 0, 'throw'), 12)} />
          </Stage>
          <Label x={960} y={580} start={wf(scene, 0, 'bad')} size={64} color={BAD}>126 bad rows: ends match</Label>
          <Label x={960} y={690} start={wf(scene, 0, 'throw')} size={56}>subtract them, don't keep them</Label>
        </>
      )}
      {f >= L[1] && f < L[2] && (
        <>
          {hdr('C', '192', wf(scene, 1, 'choice c'), wf(scene, 1, 'one hundred'), L[2])}
          <Row y={390} items={[...Array.from({ length: 7 }, (_, i) => ({ text: String(i ? 2 : 3), color: VIO })), { dash: true }]} />
          <Eq x={960} y={600} size={80} parts={[['3 \\times 2^{6} = 192', wf(scene, 1, 'leaves')]]} />
          <Label x={960} y={730} start={wf(scene, 1, 'only')} size={56} color={BAD}>a row of only 7</Label>
        </>
      )}
      {f >= L[2] && f < L[4] && (
        <>
          {hdr('B', '128', wf(scene, 2, 'choice b'), wf(scene, 2, 'one hundred'), L[4])}
          <Row y={390} items={[{ text: f >= first ? '?' : '', color: BAD }, ...Array.from({ length: 7 }, () => ({ text: '2', color: VIO }))]} />
          <Label x={960} y={580} start={first} size={60} color={BAD}>the first square's 3 colors are missing</Label>
          <Eq x={960} y={690} size={80} parts={[['2^{7} = 128', wf(scene, 3, 'seven')]]} />
        </>
      )}
      {f >= L[4] && (
        <>
          {hdr('D', '256', wf(scene, 4, 'choice d'), two, INF)}
          <Stage>
            {Array.from({ length: 8 }, (_, i) => {
              const [x, y] = ring8(i);
              const t = i === 0 && f >= three ? '3' : '2';
              return (
                <g key={i}>
                  <Sq x={x} y={y} s={110} text={f >= all ? t : ''} textColor={t === '3' ? BAD : VIO} />
                  {i === 7 && f >= fits && <rect x={x - 10} y={y - 10} width={130} height={130} rx={14} fill="none" stroke={BAD} strokeWidth={10} />}
                </g>
              );
            })}
          </Stage>
          <Eq x={1340} y={380} size={90} parts={[['2^{8} = 256', wf(scene, 4, 'eight')]]} />
          <Label x={1340} y={520} start={three} size={56} color={BAD}>the first has 3 choices</Label>
          <Label x={1340} y={640} start={fits} size={56} color={BAD}>the last must fit both sides</Label>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const STONE = (i: number, cx: number, cy: number, R: number): [number, number] => {
  const a = ((-90 + (i * 360) / 5) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const Pond: React.FC<{ cx: number; cy: number; start?: number; q?: number }> = ({ cx, cy, start = -99, q = INF }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <circle cx={cx} cy={cy} r={150} fill="rgba(60,131,246,0.20)" stroke="#3c83f6" strokeWidth={6} />
      <text x={cx} y={cy + 4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill="#2563c9">pond</text>
      {Array.from({ length: 5 }, (_, i) => {
        const [x, y] = STONE(i, cx, cy, 235);
        const s = start + i * 4;
        return (
          <g key={i} opacity={ease(f, s, 8)}>
            <circle cx={x} cy={y} r={70} fill="#e8eaf1" stroke={C.ink} strokeWidth={5} />
            {f >= q && <text x={x} y={y + 4} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={70} fill={VIO}>?</text>}
          </g>
        );
      })}
    </Stage>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const c = wf(scene, 0, 'four colors');
  return (
    <>
      <Chip x={60} y={150} color={C.primary}>Your turn!</Chip>
      <Pond cx={520} cy={530} start={wf(scene, 0, 'five')} q={wf(scene, 1, 'how')} />
      <Label x={1340} y={250} start={c} size={64} weight={900}>4 colors</Label>
      <Swatches x={1085} y={350} letters={['R', 'B', 'G', 'Y']} starts={[c, c + 5, c + 10, c + 15]} />
      <Label x={1340} y={510} start={wf(scene, 1, 'different')} size={56}>neighbors must differ</Label>
      <Label x={1340} y={610} start={wf(scene, 1, 'skip')} size={56}>colors can be skipped</Label>
      <Label x={1340} y={720} start={wf(scene, 1, 'how')} size={72} weight={900} color={VIO}>How many ways?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} color={C.primary}>Your turn!</Chip>
    <Pond cx={400} cy={565} q={-99} />
    <Box x={730} y={160} w={640} h={650} />
    <Label x={1050} y={190} w={580} size={52}>5 stones ring a pond. Each gets 1 of 4 colors. Neighbors must differ; colors can be skipped. How many ways?</Label>
    <Swatches x={820} y={680} letters={['R', 'B', 'G', 'Y']} starts={[0, 0, 0, 0]} />
    <Countdown scene={scene} seconds={5} x={1630} y={450} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const four = wf(scene, 0, 'four');
  const three = wf(scene, 0, 'three');
  const ans = wf(scene, 5, 'two hundred');
  const cut = [-126, 160, 325].map((v, i) => (i ? v : (v * Math.PI) / 180));
  return (
    <>
      {f < L[1] && (
        <>
          <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.87)', transformOrigin: '960px 560px' }}>
          <Pond cx={960} cy={560} />
          <Stage>
            <line x1={960 + cut[1] * Math.cos(cut[0])} y1={560 + cut[1] * Math.sin(cut[0])} x2={960 + cut[2] * Math.cos(cut[0])} y2={560 + cut[2] * Math.sin(cut[0])} stroke={BAD} strokeWidth={14} strokeDasharray="24 14" opacity={ease(f, wf(scene, 0, 'cut'), 8)} />
          </Stage>
          </div>
          <Label x={640} y={330} size={64} color={BAD}>cut!</Label>
        </>
      )}
      <Row y={140} s={130} items={Array.from({ length: 5 }, (_, i) => ({ text: i === 0 ? (f >= four ? '4' : '') : f >= three + (i - 1) * 5 ? '3' : '', color: i === 0 ? BAD : VIO }))} />
      <Label x={400} y={320} start={L[1]} center={false} size={52} color={C.muted}>rows of 5</Label>
      <Eq x={820} y={310} center={false} size={64} parts={[['4 \\times 3^{4}', wf(scene, 1, 'four')], ['= 324', wf(scene, 1, 'three hundred')]]} />
      <Label x={400} y={430} start={L[2]} center={false} size={52} color={C.muted}>ring of 3</Label>
      <Eq x={820} y={420} center={false} size={64} parts={[['4 \\times 3 \\times 2', wf(scene, 2, 'four')], ['= 24', wf(scene, 2, 'twenty-four')]]} />
      <Label x={400} y={540} start={L[3]} center={false} size={52} color={C.muted}>ring of 4</Label>
      <Eq x={820} y={530} center={false} size={64} parts={[['4 \\times 3^{3} = 108', wf(scene, 3, 'one hundred')], [<span style={{ marginLeft: 50 }}><Tex tex="108 - 24" size={64} /></span>, wf(scene, 3, 'take away')], ['= 84', wf(scene, 3, 'eighty-four')]]} />
      <Label x={400} y={690} start={L[4]} center={false} size={56} color={VIO}>ring of 5</Label>
      <Eq x={820} y={680} center={false} size={76} last={OK} parts={[['324', wf(scene, 4, 'three hundred')], ['-\\,84', wf(scene, 4, 'minus')], ['= 240', ans]]} />
      <Badge x={1610} y={330} value="240" start={ans} />
      <Confetti x={1610} y={330} start={ans} seed={9} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const take = wf(scene, 0, 'take away');
  return (
    <>
      <Label x={960} y={190} start={0} size={72} weight={900} color={VIO}>Cut the ring into a row</Label>
      <Row y={420} items={BADROW.split('').map((c) => ({ c }))} />
      <Stage>
        <Strike y={480} w={8 * 140 - 20} p={ease(f, wf(scene, 0, 'ends'), 12)} />
      </Stage>
      <Label x={960} y={640} start={take} size={64} color={BAD}>take away rows whose ends match</Label>
      <SignOff start={L2} text="Happy coloring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cut': CutRing,
  'sol1-glue': Glue,
  'sol1-climb': Climb,
  'sol1-reveal': Reveal,
  'sol2-match': Match,
  'sol2-differ': Differ,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Neighbors', <span key="c" style={{ color: BAD }}>Can't Match</span>]}>
    <svg viewBox="0 0 600 600" style={{ width: 620, height: 620 }}>
      <Grid x={6} y={6} s={196} cells={{ 0: { c: 'R' }, 1: { c: 'B' }, 7: { c: 'G' } }} />
    </svg>
  </ThumbFrame>
);
