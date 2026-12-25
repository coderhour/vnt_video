import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-four-shaded-tile-turns';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const VIO = C.violet;
const ORANGE = '#f97316';
const BLUE = C.blue;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ------------------------------------------------------------------ the tile (cells 1..9 row by row; clockwise quarter turn)
const F4 = [1, 2, 3, 4];
const K = [1, 3, 7, 9];
const M = [2, 4, 6, 8];
const P = [1, 2, 8, 9];
const P2 = [3, 4, 6, 7];
const Q = [1, 4, 6, 9];
const Q2 = [2, 3, 7, 8];
const cellXY = (i: number) => ({ r: Math.floor((i - 1) / 3), c: (i - 1) % 3 });

type TileProps = {
  cx: number; cy: number; cell: number; set?: number[]; angle?: number; dot?: boolean; out?: Record<number, string>;
  paint?: (i: number) => number; dim?: number; pins?: boolean; clipHalf?: boolean; grey?: number[]; id?: string;
};
/** One tile as an SVG group; the whole tile (cells + the orange dot) turns rigidly by `angle` degrees. */
const Tile: React.FC<TileProps> = ({ cx, cy, cell, set = [], angle = 0, dot = true, out = {}, paint, dim = 1, pins, clipHalf, grey = [], id = 't' }) => {
  const x0 = cx - 1.5 * cell, y0 = cy - 1.5 * cell;
  const sw = cell >= 100 ? 4 : cell >= 50 ? 3 : 2.5;
  const ow = cell >= 100 ? 9 : cell >= 50 ? 6 : 4;
  const dr = Math.max(5, cell * 0.11);
  return (
    <g opacity={dim} transform={`rotate(${angle} ${cx} ${cy})`}>
      {clipHalf && <defs><clipPath id={`hc-${id}`}><rect x={x0 - 20} y={y0 - 20} width={1.5 * cell + 20} height={3 * cell + 40} /></clipPath></defs>}
      <g clipPath={clipHalf ? `url(#hc-${id})` : undefined}>
        {Array.from({ length: 9 }, (_, k) => k + 1).map((i) => {
          const { r, c } = cellXY(i);
          const sh = set.includes(i);
          const o = sh ? (paint ? paint(i) : 1) : 0;
          return (
            <g key={i}>
              <rect x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell} fill="#fff" stroke="#333" strokeWidth={sw} />
              {o > 0 && <rect x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell} fill={VIO} opacity={o} stroke="#333" strokeWidth={sw} />}
              {grey.includes(i) && <rect x={x0 + c * cell} y={y0 + r * cell} width={cell} height={cell} fill="#c8cddb" opacity={0.7} stroke="#333" strokeWidth={sw} />}
            </g>
          );
        })}
        {Object.entries(out).map(([k, col]) => {
          const { r, c } = cellXY(Number(k));
          return <rect key={k} x={x0 + c * cell + ow / 2} y={y0 + r * cell + ow / 2} width={cell - ow} height={cell - ow} fill="none" stroke={col} strokeWidth={ow} />;
        })}
        <rect x={x0} y={y0} width={3 * cell} height={3 * cell} fill="none" stroke="#333" strokeWidth={ow} />
      </g>
      {pins && [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => <circle key={`${a}${b}`} cx={x0 + a * 3 * cell} cy={y0 + b * 3 * cell} r={16} fill="#9aa1b3" stroke="#333" strokeWidth={4} />)}
      {dot && <circle cx={x0 - cell * 0.3} cy={y0 - cell * 0.3} r={dr} fill={ORANGE} stroke="#fff" strokeWidth={2} />}
    </g>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <Stage>{children}</Stage>;
const BIG = { cx: 480, cy: 460, cell: 140 };
/** Angle that eases 90 degrees at each start frame (rigid clockwise quarter turns). */
const turned = (f: number, starts: number[], dur = 26) => starts.reduce((a, s) => a + 90 * ease(f, s, dur), 0);

// ------------------------------------------------------------------ small pieces
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};
const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color }}>{children}</div>;
};
/** A Tex that steps through `stages`, each shown from its start frame. */
const TexSeq: React.FC<{ x: number; y: number; stages: [number, string][]; size?: number; end?: number }> = ({ x, y, stages, size = 64, end }) => {
  const f = useCurrentFrame();
  const cur = stages.filter(([s]) => f >= s).pop();
  if (!cur) return null;
  const o = ease(f, stages[0][0], 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap' }}><Tex tex={cur[1]} size={size} /></div>;
};
const Hl: React.FC<{ start: number; color?: string; under?: boolean; children: React.ReactNode }> = ({ start, color = C.amber, under, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return <span style={under ? { borderBottom: `6px solid ${color}`, paddingBottom: 2, borderBottomColor: o > 0.5 ? color : 'transparent' } : { background: `linear-gradient(90deg, ${color}66 ${o * 100}%, transparent ${o * 100}%)`, borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};
const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Arrow from (x1,y1) to (x2,y2), drawn to progress p, tip at the end (and the start when both). */
const Arr: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; p: number; w?: number; both?: boolean; op?: number }> = ({ x1, y1, x2, y2, color, p, w = 9, both, op = 1 }) => {
  if (p <= 0) return null;
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  const ex = x1 + dx * p, ey = y1 + dy * p;
  const head = (x: number, y: number, sx: number, sy: number) => `${x},${y} ${x - sx * 30 - sy * 16},${y - sy * 30 + sx * 16} ${x - sx * 30 + sy * 16},${y - sy * 30 - sx * 16}`;
  return (
    <g opacity={op}>
      <line x1={x1} y1={y1} x2={ex - ux * 20} y2={ey - uy * 20} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.95 && <polygon points={head(ex, ey, ux, uy)} fill={color} />}
      {both && p > 0.95 && <polygon points={head(x1, y1, -ux, -uy)} fill={color} />}
    </g>
  );
};
const cc = (i: number) => { const { r, c } = cellXY(i); return { x: BIG.cx + (c - 1) * BIG.cell, y: BIG.cy + (r - 1) * BIG.cell }; };
const seg = (a: number, b: number, shrink = 40) => {
  const p = cc(a), q = cc(b), d = Math.hypot(q.x - p.x, q.y - p.y), ux = (q.x - p.x) / d, uy = (q.y - p.y) / d;
  return { x1: p.x + ux * shrink, y1: p.y + uy * shrink, x2: q.x - ux * shrink, y2: q.y - uy * shrink };
};

// question card text (shared by question / try1 / variant)
const QTEXT = 'Four of the nine squares in a 3×3 grid are shaded. Two shadings count as the same if one can be turned to match the other. (Flipping over is not allowed.) How many different shadings are there?';
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlStart?: number; size?: number }> = ({ x, y, start, hl = -1, hlStart = 0, size = 46 }) => {
  const f = useCurrentFrame();
  const vals = ['23', '31', '33', '34', '126'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {vals.map((v, i) => {
        const g = i === hl ? ease(f, hlStart, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0.5 ? C.green : C.card, color: g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * g})` }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ the tick table (sol2)
const TX0 = 420, CW = 330;
const COLS = [['0', 'stay put'], ['¼', 'quarter'], ['½', 'half'], ['¾', 'three-quarter']];
const THead: React.FC<{ x0?: number; cw?: number; y?: number; lit: (i: number) => number; glow?: number; fs?: number; h?: number }> = ({ x0 = TX0, cw = CW, y = 120, lit, glow, fs = 38, h = 120 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {COLS.map(([sym, name], i) => {
        const o = ease(f, lit(i), 10);
        const g = glow === i ? 0.5 + 0.5 * Math.sin(f / 4) ** 2 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * cw + 6, top: y, width: cw - 12, height: h, borderRadius: 18, background: o > 0.5 ? C.violetSoft : '#fff', border: `4px solid ${o > 0.5 ? VIO : C.line}`, boxShadow: g ? `0 0 ${20 + 30 * g}px ${VIO}` : 'none', textAlign: 'center', fontWeight: 900, color: C.ink }}>
            <div style={{ fontSize: h * 0.5, lineHeight: 1.05 }}>{sym}</div>
            <div style={{ fontSize: fs, color: o > 0.5 ? VIO : C.muted, lineHeight: 1 }}>{name}</div>
          </div>
        );
      })}
    </>
  );
};
const Grid: React.FC<{ x0?: number; cw?: number; y0: number; y1: number; rows: number; start: number; end?: number; hdr?: number }> = ({ x0 = TX0, cw = CW, y0, y1, rows, start, end, hdr = 130 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  const rh = (y1 - y0) / rows;
  return (
    <Svg>
      <g opacity={o} stroke="#c8cddb" strokeWidth={3}>
        <rect x={x0 - hdr} y={y0} width={4 * cw + hdr} height={y1 - y0} rx={14} fill="none" />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={x0 + i * cw} x2={x0 + i * cw} y1={y0} y2={y1} />)}
        {Array.from({ length: rows - 1 }, (_, k) => <line key={k} x1={x0 - hdr} x2={x0 + 4 * cw} y1={y0 + (k + 1) * rh} y2={y0 + (k + 1) * rh} />)}
      </g>
    </Svg>
  );
};
const colX = (i: number, x0 = TX0, cw = CW) => x0 + i * cw + cw / 2;

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = 8, step = Math.round(scene.lines[0].frames * 0.12);
  const paint = (i: number) => ease(f, t0 + (i - 1) * step, 8);
  const ang = 90 * ease(f, L(scene, 1, 0.08), 32);
  return (
    <>
      <Svg>
        <Tile {...BIG} set={F4} paint={paint} angle={ang} />
      </Svg>
      <Chip x={315} y={712} start={L(scene, 1, 0.3)} color={VIO} solid size={60}>same tile!</Chip>
      {/* no lines = no highlights yet: the same card the next scene opens with */}
      <div style={{ opacity: ease(f, L(scene, 1, 0.4), 10) }}><QCard scene={{ ...scene, lines: [] }} mode="full" /></div>
      <Note x={900} y={250} start={L(scene, 0, 0.35)} end={L(scene, 1, 0.25)} size={56} color={VIO}>4 painted squares</Note>
    </>
  );
};

const QCard: React.FC<{ scene: Scene; mode: 'full' | 'compact'; left?: number }> = ({ scene, mode, left = 900 }) => {
  const full = mode === 'full';
  const s = (i: number, t = 0) => (full ? L(scene, i, t) : 0);
  return (
    <div style={{ position: 'absolute', left, top: full ? 120 : 110, width: full ? 940 : 640, fontSize: full ? 44 : 40, fontWeight: 700, lineHeight: 1.35, color: C.ink, background: '#fff', borderRadius: 24, padding: '22px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      {full ? (
        <>
          <Hl start={s(0, 0.55)} under color={VIO}>Four of the nine squares</Hl> in a 3×3 grid are shaded. Two shadings count as the same if one can be <Hl start={s(1, 0.5)}>turned to match</Hl> the other. <Hl start={s(2, 0.05)} color={C.red}>(Flipping over is not allowed.)</Hl> <Hl start={s(2, 0.55)} color={C.primary}>How many different shadings are there?</Hl>
        </>
      ) : QTEXT}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ang = 90 * ease(f, L(scene, 1, 0.3), 32);
  const flip = ease(f, L(scene, 2, 0.1), 12);
  return (
    <>
      <Svg>
        <Tile {...BIG} set={F4} angle={ang} />
        {flip > 0 && (
          <g opacity={flip} transform="translate(480 770)">
            <line x1={-44} y1={-14} x2={36} y2={-14} stroke="#333" strokeWidth={8} strokeLinecap="round" /><polygon points="52,-14 30,-28 30,0" fill="#333" />
            <line x1={44} y1={16} x2={-36} y2={16} stroke="#333" strokeWidth={8} strokeLinecap="round" /><polygon points="-52,16 -30,2 -30,30" fill="#333" />
            <circle r={62} fill="none" stroke={C.red} strokeWidth={9} /><line x1={-44} y1={-44} x2={44} y2={44} stroke={C.red} strokeWidth={9} />
          </g>
        )}
      </Svg>
      <QCard scene={scene} mode="full" />
      <ChoiceRow x={880} y={650} start={(i) => (i < 3 ? L(scene, 3, 0.1 + i * 0.3) : L(scene, 4, 0.1 + (i - 3) * 0.4))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base = L(scene, 1, 0.1);
  const turnAt = [L(scene, 1, 0.1), L(scene, 1, 0.2), L(scene, 1, 0.3)];
  const xs = [1010, 1260, 1510, 1760];
  return (
    <>
      <Svg>
        <Tile {...BIG} set={F4} angle={turned(f, turnAt.map((t, k) => t + k * 0))} dim={0.35 + 0.65 * ease(f, 0, 8)} />
        {xs.map((x, k) => (
          <g key={k} opacity={ease(f, base + k * 14, 12)}>
            <Tile cx={x} cy={450} cell={60} set={F4} angle={90 * k} />
            {k < 3 && <polygon points={`${x + 108},438 ${x + 128},450 ${x + 108},462`} fill={ORANGE} />}
          </g>
        ))}
        <g opacity={ease(f, L(scene, 1, 0.5), 14)} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d="M940 570 V600 H1830 V570" />
        </g>
      </Svg>
      <Chip x={900} y={140} start={L(scene, 0, 0.25)} color={ORANGE} size={46}>look = what you see right now</Chip>
      <Chip x={900} y={240} start={L(scene, 0, 0.6)} color={VIO} size={46}>design = a look with all its turns</Chip>
      <Note x={1270} y={610} start={L(scene, 1, 0.5)} color={VIO} size={60}>1 design</Note>
      <Chip x={1105} y={715} start={L(scene, 1, 0.75)} color={C.primary} solid size={56}>How many designs?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tile {...BIG} set={F4} /></Svg>
    <QCard scene={scene} mode="compact" left={740} />
    <ChoiceRow x={740} y={740} start={() => 0} size={42} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

const SolLooks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = [0.12, 0.34, 0.56, 0.78].map((t) => L(scene, 1, t));
  const paint = (i: number) => ease(f, st[i - 1], 8);
  return (
    <>
      <Svg><Tile {...BIG} set={f >= L(scene, 1, 0) ? F4 : []} paint={paint} pins /></Svg>
      <Note x={290} y={730} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} color={C.muted} size={44}>no turning yet</Note>
      <TexSeq x={900} y={170} size={80} stages={[[st[0], '9'], [st[1], '9\\times 8'], [st[2], '9\\times 8\\times 7'], [st[3], '9\\times 8\\times 7\\times 6']]} end={L(scene, 2, 0.05)} />
      <TexRow x={900} y={330} tex="\dfrac{9\cdot8\cdot7\cdot6}{4\cdot3\cdot2\cdot1}=\dfrac{3024}{24}=126" size={64} start={L(scene, 2, 0.1)} />
      <Chip x={900} y={560} start={L(scene, 2, 0.75)} color={VIO} solid size={64}>126 looks</Chip>
      <TexRow x={900} y={700} tex="4\cdot3\cdot2\cdot1=24\text{ orders}" size={52} start={L(scene, 2, 0.35)} />
    </>
  );
};

const SolFamily: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [0.25, 0.42, 0.56, 0.74].map((t) => L(scene, 0, t));
  const xs = [1010, 1260, 1510, 1760];
  const home = win(f, ts[3] + 24, L(scene, 1, 0));
  return (
    <>
      <Svg>
        <Tile {...BIG} set={F4} angle={turned(f, ts)} />
        {xs.map((x, k) => {
          const o = k === 0 ? 1 : ease(f, ts[k - 1] + 14, 10);
          return (
            <g key={k}>
              <rect x={x - 100} y={200} width={200} height={200} rx={16} fill="none" stroke={C.line} strokeWidth={4} strokeDasharray="10 8" />
              <g opacity={o} transform={`translate(0 ${(1 - o) * -30})`}><Tile cx={x} cy={300} cell={60} set={F4} angle={90 * k} /></g>
              {k === 0 && home > 0 && <rect x={x - 106} y={194} width={212} height={212} rx={18} fill="none" stroke={C.primary} strokeWidth={8} opacity={home} />}
            </g>
          );
        })}
        <g opacity={ease(f, L(scene, 1, 0.1), 12)} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round"><path d="M910 420 V450 H1850 V420" /></g>
      </Svg>
      {home > 0 && <Note x={952} y={134} start={ts[3] + 24} end={L(scene, 1, 0)} color={C.primary} size={44}>home</Note>}
      <Note x={900} y={530} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} color={C.muted} size={46}>the dot tracks the turn,<br />it is not part of the tile</Note>
      <Note x={1450} y={460} start={L(scene, 1, 0.2)} color={VIO} size={56}>4 looks</Note>
      <TexRow x={900} y={535} tex="126\div4=\,?" size={64} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.05)} />
      <TexRow x={900} y={535} tex="126\div4=31\,{\color{#ef4343}\dfrac12}" size={64} start={L(scene, 2, 0.12)} />
      <Svg><g opacity={ease(f, L(scene, 2, 0.2), 12)}><Tile cx={1700} cy={600} cell={44} set={F4} clipHalf dot={false} id="half" /></g></Svg>
      <Chip x={900} y={720} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.15)} color={C.red} size={46}>some families are smaller</Chip>
      <Chip x={900} y={720} start={L(scene, 3, 0.25)} color={VIO} solid size={50}>Which looks don't change?</Chip>
    </>
  );
};

const SolQuarter: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cyc = (cells: number[], color: string, line: number) => cells.map((a, k) => {
    const b = cells[(k + 1) % 4];
    return <Arr key={k} {...seg(a, b)} color={color} p={ease(f, L(scene, line, 0.1 + k * 0.2), 14)} />;
  });
  const out: Record<number, string> = {};
  if (f >= L(scene, 0, 0.05)) K.forEach((i) => (out[i] = ORANGE));
  if (f >= L(scene, 1, 0.05)) M.forEach((i) => (out[i] = BLUE));
  const glow = win(f, L(scene, 1, 0.5), L(scene, 2, 0));
  const turn = ease(f, L(scene, 4, 0.2), 28);
  const kmSet = f < L(scene, 3, 0) ? [] : null;
  return (
    <>
      <Svg>
        <Tile {...BIG} out={out} grey={[5]} angle={0} />
        {glow > 0 && <rect x={BIG.cx - 70} y={BIG.cy - 70} width={140} height={140} fill="none" stroke={C.primary} strokeWidth={10} opacity={glow} />}
        {cyc([1, 3, 9, 7], ORANGE, 0)}
        {cyc([2, 6, 8, 4], BLUE, 1)}
        {kmSet === null && (
          <>
            <g opacity={ease(f, L(scene, 3, 0.1), 12)}><Tile cx={1055} cy={470} cell={60} set={K} angle={90 * turn} /></g>
            <g opacity={ease(f, L(scene, 3, 0.55), 12)}><Tile cx={1555} cy={470} cell={60} set={M} angle={90 * turn} /></g>
          </>
        )}
      </Svg>
      <Note x={380} y={720} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} color={C.primary} size={44}>stays put</Note>
      <Note x={900} y={150} start={L(scene, 2, 0.25)} color={ORANGE} size={54}>4 corners: all or none</Note>
      <Note x={900} y={235} start={L(scene, 2, 0.6)} color={BLUE} size={54}>4 edges: all or none</Note>
      <TexRow x={880} y={600} tex="4+0+0=4" size={50} start={L(scene, 3, 0.35)} />
      <TexRow x={1380} y={600} tex="0+4+0=4" size={50} start={L(scene, 3, 0.8)} />
      <Note x={900} y={680} start={L(scene, 3, 0.35)} color={C.muted} size={46}>corners + edges + center</Note>
      <Chip x={900} y={760} start={L(scene, 4, 0.5)} color={VIO} solid size={52}>2 looks → 2 designs</Chip>
    </>
  );
};

const PAIRS: [number, number, string][] = [[1, 9, ORANGE], [3, 7, BLUE], [2, 8, '#d946ef'], [4, 6, '#14b8a6']];
const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const grid = [[K, 1010, 320], [P, 1260, 320], [P2, 1560, 320], [M, 1010, 610], [Q, 1260, 610], [Q2, 1560, 610]] as const;
  const showTiles = f >= l(3, 0.35);
  const tilesEnd = l(3, 0.35);
  const out: Record<number, string> = {};
  if (f < tilesEnd) PAIRS.forEach(([a, b, c]) => { out[a] = c; out[b] = c; });
  const paint = (i: number) => ([1, 9].includes(i) ? ease(f, l(1, 0.25), 10) : ease(f, l(1, 0.6), 10));
  const bigSet = f >= l(1, 0.2) ? [1, 9, 2, 8] : [];
  const lineOp = f < l(1, 0) ? 1 : 0.3;
  const dimK = 1 - 0.65 * ease(f, l(4, 0.2), 12);
  const arrP = ease(f, l(5, 0.1), 14), arrQ = ease(f, l(5, 0.35), 14);
  return (
    <>
      <Svg>
        <Tile {...BIG} set={bigSet} paint={paint} out={out} />
        {PAIRS.map(([a, b, c], k) => <Arr key={k} {...seg(a, b, 30)} color={c} p={ease(f, l(0, 0.15 + k * 0.17), 14)} both w={8} op={lineOp} />)}
        {f >= l(2, 0.15) && f < tilesEnd && (
          <g opacity={ease(f, l(2, 0.15), 10)}>
            <line x1={BIG.cx - 40} y1={BIG.cy - 40} x2={BIG.cx + 40} y2={BIG.cy + 40} stroke="#6b7280" strokeWidth={14} strokeLinecap="round" />
            <line x1={BIG.cx + 40} y1={BIG.cy - 40} x2={BIG.cx - 40} y2={BIG.cy + 40} stroke="#6b7280" strokeWidth={14} strokeLinecap="round" />
          </g>
        )}
        {showTiles && grid.map(([s, x, y], k) => {
          const counted = k === 0 || k === 3;
          return <g key={k} opacity={ease(f, l(3, 0.4 + k * 0.05), 10) * (counted ? dimK : 1)}><Tile cx={x} cy={y} cell={60} set={[...s]} dot={false} /></g>;
        })}
        {showTiles && (
          <>
            <Arr x1={1364} y1={320} x2={1456} y2={320} color={ORANGE} p={arrP} both w={7} />
            <Arr x1={1364} y1={610} x2={1456} y2={610} color={ORANGE} p={arrQ} both w={7} />
          </>
        )}
      </Svg>
      <Note x={900} y={190} start={l(2, 0.3)} end={tilesEnd} size={50} color={C.ink}>2 + 2 = 4: the center would make it odd</Note>
      <TexRow x={900} y={110} tex="4\cdot3\div2=6" size={64} start={l(3, 0.3)} />
      <Chip x={1664} y={430} start={l(3, 0.7)} end={l(5, 0)} color={VIO} size={44}>6 looks</Chip>
      <Chip x={870} y={428} start={l(4, 0.35)} color={C.muted} size={36}>already counted</Chip>
      <Chip x={870} y={720} start={l(4, 0.6)} color={C.muted} size={36}>already counted</Chip>
      <Note x={1270} y={435} start={l(5, 0.15)} color={ORANGE} size={42}>↔ quarter turn</Note>
      <Note x={1680} y={290} start={l(5, 0.5)} color={VIO} size={44}>1 design</Note>
      <Note x={1680} y={580} start={l(5, 0.6)} color={VIO} size={44}>1 design</Note>
      <Chip x={1250} y={735} start={l(5, 0.75)} color={VIO} solid size={50}>4 looks → 2 designs</Chip>
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e3 = l(3, 0);
  const tab = (y: number, a: string, b: string, t: number, col = C.ink) => <Note x={900} y={y} start={t} color={col} size={54}>{a} <span style={{ color: VIO }}>{b}</span></Note>;
  return (
    <>
      <Svg><Tile {...BIG} set={F4} angle={turned(f, [l(1, 0.1), l(1, 0.3)])} /></Svg>
      <Note x={270} y={735} start={l(1, 0.45)} end={l(2, 0)} color={VIO} size={48}>half turn: new look</Note>
      <TexRow x={900} y={130} tex="126-6=120" size={76} start={l(0, 0.3)} end={e3} />
      <TexRow x={900} y={250} tex="\text{quarter}+\text{quarter}=\text{half}" size={52} start={l(1, 0.15)} end={e3} />
      <TexRow x={900} y={340} tex="\text{half changes it}\Rightarrow\text{quarter changes it}" size={50} start={l(1, 0.5)} end={e3} />
      <TexRow x={900} y={480} tex="120\div4=30" size={76} start={l(2, 0.35)} end={e3} />
      {tab(150, 'families of 4:', '30', l(3, 0.05))}
      {tab(230, 'families of 2:', '2', l(3, 0.15))}
      {tab(310, 'families of 1:', '2', l(3, 0.25))}
      <TexSeq x={900} y={410} size={84} stages={[[l(3, 0.05), '30+2+2'], [l(3, 0.8), '30+2+2=34']]} />
      <ChoiceRow x={880} y={690} start={() => 0} hl={3} hlStart={l(4, 0.85)} />
      <Chime start={l(4, 1)} />
    </>
  );
};

type RowDef = { set: number[]; ticks: number[]; turnAt?: number };
const Rows: React.FC<{ rows: RowDef[]; y0: number; rh: number; cell: number; start: number; end?: number; tickStart?: (r: number, c: number) => number }> = ({ rows, y0, rh, cell, start, end, tickStart }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return (
    <>
      <Svg>
        {rows.map((r, k) => (
          <g key={k} opacity={o}>
            <Tile cx={TX0 - 65} cy={y0 + rh * k + rh / 2} cell={cell} set={r.set} dot={false} angle={r.turnAt === undefined ? 0 : 90 * ease(f, r.turnAt, 24)} />
          </g>
        ))}
      </Svg>
      {o > 0.2 && rows.map((r, k) => r.ticks.map((c) => <Tick key={`${k}${c}`} x={colX(c)} y={y0 + rh * k + rh / 2} start={tickStart ? tickStart(k, c) : start + 10 + k * 6} size={Math.min(54, rh - 20)} />))}
    </>
  );
};

const Sol2Ticks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lits = [0.25, 0.42, 0.6, 0.82].map((t) => l(1, t));
  const rows: RowDef[] = [{ set: F4, ticks: [] }, { set: P, ticks: [], turnAt: l(2, 0.62) }, { set: K, ticks: [] }];
  const qno = ease(f, l(2, 0.7), 10);
  return (
    <>
      <THead lit={(i) => lits[i]} />
      <Rows rows={rows} y0={270} rh={150} cell={36} start={l(0, 0.1)} />
      <Grid y0={270} y1={720} rows={3} start={l(0, 0.55)} />
      <Tick x={colX(0)} y={270 + 225} start={l(2, 0.3)} />
      <svg style={{ position: 'absolute', left: colX(1) - 30, top: 270 + 225 - 30, opacity: qno }} width={60} height={60} viewBox="0 0 60 60"><path d="M12 12 L48 48 M48 12 L12 48" stroke="#b0b5c3" strokeWidth={8} strokeLinecap="round" /></svg>
      <Note x={TX0} y={760} start={l(2, 0.3)} color={C.muted} size={40}>a tick = the turn leaves the look unchanged</Note>
    </>
  );
};

const Sol2Four: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const e1 = l(1, 0), e2 = l(2, 0);
  const f4 = [F4, [2, 3, 6, 9], [6, 7, 8, 9], [1, 4, 7, 8]].map((set) => ({ set, ticks: [0] }));
  return (
    <>
      <THead lit={() => 0} />
      <Rows rows={f4} y0={260} rh={90} cell={28} start={l(0, 0.1)} end={e1} />
      <Grid y0={260} y1={620} rows={4} start={l(0, 0.1)} end={e1} />
      <Grid y0={260} y1={440} rows={2} start={e1 + 2} end={e2} />
      <Grid y0={260} y1={350} rows={1} start={e2 + 2} />
      <Chip x={TX0 + 2 * CW - 140} y={650} start={l(0, 0.7)} end={e1} color={VIO} solid size={54}>4 ticks</Chip>
      <Rows rows={[{ set: P, ticks: [0, 2] }, { set: P2, ticks: [0, 2] }]} y0={260} rh={90} cell={28} start={e1 + 2} end={e2} />
      <Chip x={TX0 + 2 * CW - 140} y={480} start={l(1, 0.65)} end={e2} color={VIO} solid size={54}>4 ticks</Chip>
      <Rows rows={[{ set: K, ticks: [0, 1, 2, 3] }]} y0={260} rh={90} cell={28} start={e2 + 2} tickStart={(_, c) => l(2, 0.1 + c * 0.1)} />
      <Chip x={TX0 + 2 * CW - 140} y={380} start={l(2, 0.5)} color={VIO} solid size={54}>4 ticks</Chip>
      <div style={{ position: 'absolute', left: 420, top: 520, width: 1320, textAlign: 'center', fontSize: 66, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 28, padding: '24px 0', opacity: ease(useCurrentFrame(), l(2, 0.65), 12) }}>every design = exactly 4 ticks</div>
    </>
  );
};

const GridsFor: React.FC<{ y0: number; y1: number }> = ({ y0, y1 }) => <Grid y0={y0} y1={y1} rows={1} start={0} />;

const TotalBox: React.FC<{ c: number; y: number; start: number; v: string; size?: number; color?: string }> = ({ c, y, start, v, size = 80, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0.01) return null;
  return <div style={{ position: 'absolute', left: colX(c) - 150, top: y, width: 300, textAlign: 'center', fontSize: size, fontWeight: 900, color, transform: `scale(${s})` }}>{v}</div>;
};

const Sol2Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e4 = l(4, 0);
  const lit = [l(0, 0.4), l(1, 0.1), l(1, 0.5), l(2, 0.1)];
  const sm = (set: number[], x: number, y: number, t: number, cell = 28) => <g opacity={ease(f, t, 10)}><Tile cx={x} cy={y} cell={cell} set={set} dot={false} /></g>;
  return (
    <>
      <THead lit={(i) => lit[i]} />
      <GridsFor y0={250} y1={360} />
      <TotalBox c={0} y={262} start={l(0, 0.5)} v="126" />
      <TotalBox c={1} y={262} start={l(1, 0.2)} v="2" />
      <TotalBox c={2} y={262} start={l(1, 0.7)} v="6" />
      <TotalBox c={3} y={262} start={l(2, 0.4)} v="2" />
      <Svg>
        {sm(K, colX(1) - 55, 450, l(1, 0.25))}{sm(M, colX(1) + 55, 450, l(1, 0.35))}
        {[K, M, P, P2, Q, Q2].map((s, k) => sm(s, colX(2) - 100 + (k % 3) * 100, 430 + Math.floor(k / 3) * 100, l(1, 0.72 + k * 0.04), 26))}
        <g opacity={ease(f, l(2, 0.25), 12)}>
          <path d={`M${colX(3) + 64} 410 A90 90 0 0 0 ${colX(3) - 58} 405`} fill="none" stroke={ORANGE} strokeWidth={8} />
          <polygon points={`${colX(3) - 82},430 ${colX(3) - 72},393 ${colX(3) - 45},420`} fill={ORANGE} />
        </g>
        {sm(K, colX(3) - 55, 505, l(2, 0.45))}{sm(M, colX(3) + 55, 505, l(2, 0.5))}
      </Svg>
      <Note x={1190} y={590} start={l(2, 0.3)} end={l(3, 0)} color={ORANGE} size={40}>¾ clockwise = ¼ the other way</Note>
      <TexRow x={420} y={600} tex="126+2+6+2=136" size={76} start={l(3, 0.1)} end={e4} />
      <TexSeq x={420} y={710} size={76} stages={[[l(3, 0.45), '136\\div4'], [l(3, 0.72), '136\\div4=34']]} end={e4} />
      <Chime start={l(3, 1)} />
      <div style={{ position: 'absolute', left: 420, top: 640, width: 1320, textAlign: 'center', opacity: win(useCurrentFrame(), l(4, 0.15)) }}>
        <div style={{ display: 'inline-block', fontSize: 58, fontWeight: 900, color: '#fff', background: VIO, borderRadius: 28, padding: '22px 50px' }}>Families getting messy? Count ticks.</div>
      </div>
      <Note x={760} y={770} start={l(4, 0.5)} color={C.muted} size={40}>This is called Burnside's lemma</Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e = (i: number) => l(i, 0) - 2;
  const e4 = l(4, 0);
  const card = (i: number, t: string) => <Chip x={900} y={130} start={l(i, 0.05)} end={e(i + 1)} color={C.red} solid size={56}>{t}</Chip>;
  const turnAt = [0.25, 0.45, 0.65, 0.85].map((t) => l(4, t));
  return (
    <>
      <Svg><g opacity={win(f, 0, e4)}><Tile {...BIG} set={F4} /></g></Svg>
      {card(0, 'E: 126')}
      <Note x={900} y={260} start={l(0, 0.3)} end={e(1)} size={52}>126 looks, 0 turns used</Note>
      <Svg>
        {[0, 1, 2, 3].map((k) => <g key={k} opacity={win(f, l(0, 0.5 + k * 0.1), e(1))}><Tile cx={1010 + k * 250} cy={470} cell={44} set={F4} angle={90 * k} /></g>)}
      </Svg>
      <Note x={1130} y={590} start={l(0, 0.8)} end={e(1)} color={C.red} size={52}>counted 4 times</Note>

      {card(1, 'B: 31')}
      <TexRow x={900} y={260} tex="126\div4=31\,{\color{#ef4343}\cancel{\dfrac12}}" size={72} start={l(1, 0.25)} end={e(2)} />
      <TexRow x={900} y={400} tex="\to\ 31" size={72} start={l(1, 0.6)} end={e(2)} />
      <Note x={900} y={520} start={l(1, 0.7)} end={e(2)} size={48}>the half means smaller families</Note>

      {card(2, 'C: 33')}
      <TexRow x={900} y={260} tex="(126+6)\div4=132\div4=33" size={56} start={l(2, 0.25)} end={e(3)} />
      <TexRow x={900} y={400} tex="{\color{#ef4343}\text{missing }2+2}" size={70} start={l(2, 0.6)} end={e(3)} />

      {card(3, 'A: 23')}
      <Note x={900} y={245} start={l(3, 0.15)} end={e4 - 2} size={52} color={VIO}>flips merge mirror twins</Note>
      <Note x={900} y={345} start={l(3, 0.3)} end={e4 - 2} size={50}>12 designs match their own twin</Note>
      <Note x={900} y={425} start={l(3, 0.45)} end={e4 - 2} size={50}>the other 22 pair up into 11</Note>
      <TexRow x={900} y={530} tex="34\ \to\ 12+11=23" size={72} start={l(3, 0.6)} end={e4 - 2} />

      <Svg>
        <g opacity={win(f, l(4, 0))}>
          <Tile cx={600} cy={400} cell={70} set={F4} angle={turned(f, turnAt)} />
          <line x1={960} y1={230} x2={960} y2={600} stroke={VIO} strokeWidth={6} strokeDasharray="14 12" />
          <Tile cx={1320} cy={400} cell={70} set={[1, 2, 3, 6]} dot={false} />
        </g>
      </Svg>
      <Note x={765} y={625} start={l(4, 0.5)} color={C.red} size={52}>no turn matches</Note>
      <Chip x={802} y={710} start={l(4, 0.75)} color={VIO} solid size={56}>2 designs</Chip>
    </>
  );
};

const VARIANT_TEXT = (
  <>Three of the nine squares are shaded. Turns count as the same. Flips are not allowed. How many different shadings?</>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tile {...BIG} set={[1, 2, 6]} /></Svg>
    <div style={{ position: 'absolute', left: 900, top: 160, width: 940, fontSize: 52, fontWeight: 700, lineHeight: 1.35, background: '#fff', borderRadius: 24, padding: '24px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
      <Hl start={L(scene, 0, 0.5)} color={VIO}><span style={{ fontWeight: 900 }}>Three</span></Hl> of the nine squares are shaded. <Hl start={L(scene, 1, 0.1)} color={C.primary}>Turns count as the same.</Hl> <Hl start={L(scene, 1, 0.3)} color={C.red}>Flips are not allowed.</Hl> How many different shadings?
    </div>
    <Chip x={900} y={620} start={L(scene, 1, 0.7)} color={VIO} solid size={56}>count the ticks</Chip>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Tile cx={480} cy={300} cell={100} set={[1, 2, 6]} dot={false} /></Svg>
    <div style={{ position: 'absolute', left: 700, top: 110, width: 640, fontSize: 42, fontWeight: 700, lineHeight: 1.35, background: '#fff', borderRadius: 24, padding: '22px 30px' }}>{VARIANT_TEXT}</div>
    <THead x0={100} cw={215} y={520} lit={() => 0} fs={26} h={110} />
    <Grid x0={100} cw={215} y0={640} y1={780} rows={1} start={0} hdr={0} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e2 = l(2, 0), e3 = l(3, 0);
  const sm = (set: number[], x: number, t: number) => <g key={x} opacity={win(f, t, e3)}><Tile cx={x} cy={520} cell={40} set={set} dot={false} /></g>;
  const mins = [[1, 5, 9], [3, 5, 7], [2, 5, 8], [4, 5, 6]];
  return (
    <>
      <THead lit={() => 0} />
      <GridsFor y0={250} y1={350} />
      <TotalBox c={0} y={252} start={l(0, 0.75)} v="84" size={72} />
      <TotalBox c={1} y={252} start={l(1, 0.8)} v="0" size={72} />
      <TotalBox c={2} y={252} start={l(2, 0.75)} v="4" size={72} />
      <TotalBox c={3} y={252} start={l(1, 0.9)} v="0" size={72} />
      <TexRow x={420} y={400} tex="\dfrac{9\cdot8\cdot7}{3\cdot2\cdot1}=\dfrac{504}{6}=84" size={60} start={l(0, 0.25)} end={l(1, 0.05)} />
      <TexRow x={420} y={510} tex="\text{corners }0\text{ or }4,\ \text{edges }0\text{ or }4,\ \text{center }0\text{ or }1" size={48} start={l(1, 0.15)} end={e2} />
      <TexRow x={420} y={610} tex="\text{totals: }0,\,1,\,4,\,5,\,8,\,9\quad{\color{#ef4343}\cancel{3}}" size={60} start={l(1, 0.5)} end={e2} />
      <Svg>{mins.map((s, k) => sm(s, 520 + k * 310, l(2, 0.3 + k * 0.12)))}</Svg>
      <Note x={420} y={620} start={l(2, 0.3)} end={e3} color={VIO} size={46}>center + one pair</Note>
      <TexRow x={420} y={420} tex="84+0+4+0=88" size={84} start={l(3, 0.1)} />
      <TexSeq x={420} y={560} size={96} stages={[[l(3, 0.45), '88\\div4'], [l(3, 0.88), '88\\div4=22']]} />
      <Chime start={l(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const step = (n: number, y: number, txt: string, t: number) => <Note x={900} y={y} start={t} size={46}><span style={{ color: VIO }}>{n}.</span> {txt}</Note>;
  return (
    <>
      <Svg><Tile {...BIG} set={F4} /></Svg>
      {step(1, 150, 'each turn: count the unchanged looks', l(0, 0.15))}
      {step(2, 260, 'add them up', l(0, 0.5))}
      {step(3, 370, 'divide by the number of turns', l(0, 0.75))}
      <THead x0={900} cw={240} y={520} lit={() => 0} glow={0} fs={30} h={110} />
      <Note x={900} y={670} start={l(1, 0.2)} color={VIO} size={48}>staying put counts as a turn too</Note>
      <SignOff start={l(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-looks': SolLooks,
  'sol1-family': SolFamily,
  'sol1-quarter': SolQuarter,
  'sol1-half': SolHalf,
  'sol1-finish': SolFinish,
  'sol2-ticks': Sol2Ticks,
  'sol2-four': Sol2Four,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: the tile {1,2,3,4}, a thick orange clockwise arrow, and its quarter turn {2,3,6,9}. No numbers, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Same</span>, <span key="b" style={{ whiteSpace: 'nowrap', color: C.red }}>Tile?</span>]}>
    <svg viewBox="0 0 660 660" width={640} height={640}>
      <Tile cx={170} cy={170} cell={88} set={F4} dot={false} id="th1" />
      <Tile cx={490} cy={490} cell={88} set={[2, 3, 6, 9]} dot={false} id="th2" />
      <path d="M345 90 Q560 70 560 270" fill="none" stroke={ORANGE} strokeWidth={26} strokeLinecap="round" />
      <polygon points="560,330 520,262 600,262" fill={ORANGE} />
    </svg>
  </ThumbFrame>
);
