import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Choices, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-three-reds-strip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const NEVER = 1e9;
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const PUR = '#7b61ff';
const GRN = '#0cc281';
const DK = '#333333';
const GREY = '#8a91a0';
const FILL: Record<string, string> = { R: '#ef4343', B: '#3b82f6', W: '#ffffff', '.': '#e5e7eb' };

// ---------------------------------------------------------------- squares and strips
type SqP = { x: number; y: number; s: number; ch: string; start?: number; end?: number; letter?: boolean; q?: boolean; drop?: boolean; inst?: boolean };
const Sq: React.FC<SqP> = ({ x, y, s, ch, start = -999, end, letter, q, drop, inst }) => {
  const f = useCurrentFrame();
  if (f < start || (end !== undefined && f >= end)) return null;
  const p = inst ? 1 : ease(f, start, 6);
  const yy = y + (drop ? (1 - p) * -40 : 0);
  const sw = s >= 60 ? 4 : 2.5;
  const showL = letter ?? s >= 60;
  return (
    <g opacity={p}>
      <rect x={x} y={yy} width={s} height={s} fill={FILL[ch]} stroke={DK} strokeWidth={sw} />
      {showL && ch !== '.' && (
        <text x={x + s / 2} y={yy + s / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, Math.round(s * 0.46))} fontWeight={900} fill={ch === 'W' ? DK : '#fff'}>
          {ch}
        </text>
      )}
      {showL && ch === '.' && q && (
        <text x={x + s / 2} y={yy + s / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={Math.max(48, Math.round(s * 0.46))} fontWeight={900} fill={GREY}>
          ?
        </text>
      )}
    </g>
  );
};

type RowP = { x: number; y: number; s: number; str: string; start?: number; end?: number; stag?: number; only?: boolean; letter?: boolean; q?: boolean; drop?: boolean; inst?: boolean };
const Row: React.FC<RowP> = ({ x, y, s, str, start = -999, end, stag = 0, only, letter, q, drop, inst }) => (
  <g>
    {[...str].map((ch, i) => (only && ch === '.' ? null : <Sq key={i} x={x + i * s} y={y} s={s} ch={ch} start={start + stag * i} end={end} letter={letter} q={q} drop={drop} inst={inst} />))}
  </g>
);

const Box: React.FC<{ x: number; y: number; s: number; a: number; b: number; color?: string; start: number; end?: number; w?: number }> = ({ x, y, s, a, b, color = PUR, start, end, w }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  const v = s * 0.08;
  const pad = s * 0.04;
  return <rect x={x + (a - 1) * s + pad} y={y - v} width={(b - a + 1) * s - 2 * pad} height={s + 2 * v} rx={s * 0.12} fill={color === PUR ? 'rgba(123,97,255,0.07)' : 'rgba(12,194,129,0.07)'} stroke={color} strokeWidth={w ?? (s >= 100 ? 7 : 4)} opacity={o} />;
};

/** Block outlines (1-based inclusive ranges) with an optional ×2 chip above each. */
const Blocks: React.FC<{ x: number; y: number; s: number; list: [number, number][]; start: number; end?: number; chipAt?: number }> = ({ x, y, s, list, start, end, chipAt }) => {
  const f = useCurrentFrame();
  const co = chipAt === undefined ? 0 : win(f, chipAt, end);
  const v = s * 0.08;
  return (
    <>
      {list.map(([a, b], i) => (
        <g key={i}>
          <Box x={x} y={y} s={s} a={a} b={b} start={start} end={end} />
          {co > 0.01 && (
            <g opacity={co}>
              <rect x={x + ((a + b - 1) / 2) * s - 62} y={y - v - 74} width={124} height={62} rx={31} fill={PUR} />
              <text x={x + ((a + b - 1) / 2) * s} y={y - v - 42} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill="#fff">×2</text>
            </g>
          )}
        </g>
      ))}
    </>
  );
};

const Ring: React.FC<{ x: number; y: number; s: number; i: number; start: number; end?: number }> = ({ x, y, s, i, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0.01) return null;
  return <rect x={x + i * s - 6} y={y - 10} width={s + 12} height={s + 20} rx={s * 0.14} fill="none" stroke={PUR} strokeWidth={10} opacity={o * (0.55 + 0.45 * Math.sin(f * 0.3))} />;
};

const Nums: React.FC<{ x: number; y: number; s: number; start: number; n?: number }> = ({ x, y, s, start, n = 8 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {range(n).map((i) => (
        <text key={i} x={x + (i + 0.5) * s} y={y + s + 60} textAnchor="middle" fontSize={48} fontWeight={800} fill={GREY}>
          {i + 1}
        </text>
      ))}
    </g>
  );
};

const XMk: React.FC<{ cx: number; cy: number; start: number; end?: number; r?: number }> = ({ cx, cy, start, end, r = 30 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} stroke={C.red} strokeWidth={13} strokeLinecap="round">
      <circle cx={cx} cy={cy} r={r + 18} fill="#fff" stroke="none" opacity={0.85} />
      <line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} />
      <line x1={cx + r} y1={cy - r} x2={cx - r} y2={cy + r} />
    </g>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);

// ---------------------------------------------------------------- HTML helpers
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; center?: boolean }> = ({ x, y, start, end, children, center }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; solid?: boolean; size?: number; center?: boolean; glow?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, solid, size = 48, center, glow, children }) => {
  const f = useCurrentFrame();
  return (
    <Fade x={x} y={y} start={start} end={end} center={center}>
      <div style={{ display: 'inline-block', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: glow ? `0 0 ${24 + 16 * Math.sin(f * 0.3)}px ${color}` : undefined }}>{children}</div>
    </Fade>
  );
};

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 64, color }) => (
  <Fade x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = DK, center, children }) => (
  <Fade x={x} y={y} start={start} end={end} center={center}>
    <div style={{ fontSize: size, fontWeight: 900, color }}>{children}</div>
  </Fade>
);

const Reveal: React.FC<{ x: number; y: number; start: number; chimeAt: number; children: React.ReactNode }> = ({ x, y, start, chimeAt, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${0.7 + 0.3 * p})`, opacity: p, transformOrigin: 'left top', background: C.green, color: '#fff', borderRadius: 36, padding: '6px 54px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {children}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- constants and shared pieces
const X0 = 360;
const Y0 = 205;
const S = 150;
const CH5 = ['20', '160', '176', '320', '640'];

const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Each square of a <Tex tex="1\times 8" size={size} /> strip is colored red, white or blue. <Mark on={marks[0]}>Squares that share a side must be different colors,</Mark> and <Mark on={marks[1]}>exactly 3 squares are red.</Mark> How many colorings are possible?
  </div>
);

const Swatch: React.FC<{ x: number; y: number; ch: string; start: number; label: string }> = ({ x, y, ch, start, label }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <div style={{ width: 64, height: 64, background: FILL[ch], border: `4px solid ${DK}`, boxSizing: 'border-box' }} />
      <div style={{ fontSize: 52, fontWeight: 800 }}>{label}</div>
    </div>
  </Fade>
);

const CaseList: React.FC<{ starts: number[]; y?: number }> = ({ starts, y = 760 }) => (
  <>
    {['Case 1: 64', 'Case 2: 96', 'Case 3: 16'].map((t, i) => (
      <Txt key={i} x={120 + i * 440} y={y} start={starts[i] ?? NEVER} size={56} color={PUR}>{t}</Txt>
    ))}
  </>
);

const enum1 = (): string[] => {
  const out: string[] = [];
  for (const a of ['W', 'B']) for (const b of ['W', 'B']) for (const c of ['WB', 'BW']) for (const d of ['W', 'B']) out.push(`${a}R${b}R${c}R${d}`);
  return out;
};
const enum2 = (): string[] => {
  const out: string[] = [];
  for (const p of ['WB', 'BW']) for (const q of ['WB', 'BW']) for (const d of ['W', 'B']) out.push(`R${p}R${q}R${d}`);
  return out;
};

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = L(scene, 0, 0.55);
  const A = enum1();
  const B = enum2();
  const fo = 1 - ease(f, slide, 10);
  return (
    <>
      <Svg>
        <Row x={X0} y={Y0} s={S} str=".R.R..R." end={slide} inst />
        <Row x={X0} y={Y0} s={S} str="R..R..R." start={slide} inst />
        {A.map((str, i) => {
          const x = X0 + (i % 4) * 280;
          const y = 440 + Math.floor(i / 4) * 70;
          const st = 4 + i * 3;
          return (
            <g key={i} opacity={i < 8 ? 1 : fo}>
              <Row x={x} y={y} s={30} str={str} start={st} end={i < 8 ? slide : undefined} />
              {i < 8 && <Row x={x} y={y} s={30} str={B[i]} start={slide} inst />}
            </g>
          );
        })}
      </Svg>
      <Chip x={X0} y={90} start={L(scene, 1, 0.05)} color={C.red} solid size={52}>3 reds</Chip>
      <Txt x={1470} y={520} start={L(scene, 1, 0.45)} size={120} color={PUR}>Why?</Txt>
    </>
  );
};

// ================================================================ question
const QY = 440;
const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard x={120} y={110} w={1680} size={42} marks={[L(scene, 1, 0.3), L(scene, 1, 0.75)]} />
      <Svg>
        <Row x={X0} y={QY} s={S} str="........" />
        <Row x={X0 + 3 * S} y={QY} s={S} str="BB" start={L(scene, 1, 0.12)} end={L(scene, 1, 0.65)} inst />
        <XMk cx={X0 + 4 * S} cy={QY + S / 2} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.65)} />
      </Svg>
      <Chip x={X0} y={QY - 86} start={L(scene, 0, 0.45)} color={PUR} solid size={52}>1 × 8</Chip>
      <Swatch x={120} y={640} ch="R" start={L(scene, 0, 0.55)} label="red" />
      <Swatch x={340} y={640} ch="W" start={L(scene, 0, 0.7)} label="white" />
      <Swatch x={640} y={640} ch="B" start={L(scene, 0, 0.85)} label="blue" />
      <Chip x={900} y={632} start={L(scene, 1, 0.7)} color={C.red} solid size={52}>exactly 3 red</Chip>
      <Txt x={1300} y={630} start={L(scene, 2, 0.2)} size={64} color={PUR}>How many?</Txt>
      <Choices x={120} y={750} start={(i) => (i < 3 ? L(scene, 4, [0.1, 0.4, 0.75][i]) : L(scene, 5, [0.1, 0.55][i - 3]))} items={CH5} />
    </>
  );
};

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const pairs = ['R', 'W', 'B'];
  const t = [0.3, 0.55, 0.8];
  return (
    <>
      <Svg>
        {pairs.map((ch, i) => {
          const cx = 360 + i * 600;
          return (
            <g key={ch}>
              <Row x={cx - 130} y={290} s={130} str={ch + ch} start={L(scene, 0, t[i])} />
              <XMk cx={cx} cy={290 + 65} start={L(scene, 0, t[i] + 0.1)} />
            </g>
          );
        })}
      </Svg>
      <Chip x={360} y={560} start={L(scene, 1, 0.05)} color={C.red} solid size={52} glow>exactly 3 red</Chip>
      <Chip x={800} y={560} start={L(scene, 1, 0.4)} color={GREY} size={48}>white: not told</Chip>
      <Chip x={1290} y={560} start={L(scene, 1, 0.55)} color={GREY} size={48}>blue: not told</Chip>
    </>
  );
};

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={110} w={1680} size={42} />
    <Svg>
      <Row x={120} y={440} s={100} str="........" />
    </Svg>
    <Choices x={120} y={640} start={() => -999} items={CH5} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ================================================================ sol1-block
const Sol1Block: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row x={X0} y={Y0} s={S} str="........" />
      <Row x={X0} y={Y0} s={S} str=".R.R..R." only drop start={L(scene, 0, 0.1)} stag={9} />
      <Blocks x={X0} y={Y0} s={S} list={[[1, 1], [3, 3], [5, 6], [8, 8]]} start={L(scene, 0, 0.6)} chipAt={L(scene, 3, 0.1)} />
      {/* four-square demo block */}
      <Row x={300} y={520} s={110} str="...." start={L(scene, 1, 0)} />
      <Row x={300} y={520} s={110} str="WW" only start={L(scene, 1, 0.15)} end={L(scene, 1, 0.5)} inst />
      <XMk cx={410} cy={575} start={L(scene, 1, 0.22)} end={L(scene, 1, 0.5)} />
      <Row x={300} y={520} s={110} str="WBWB" start={L(scene, 1, 0.55)} stag={8} />
      <Row x={1000} y={520} s={110} str="...." start={L(scene, 2, 0.2)} />
      <Row x={1000} y={520} s={110} str="BWBW" start={L(scene, 2, 0.35)} stag={8} />
      <Sq x={860} y={690} s={90} ch="W" start={L(scene, 3, 0.45)} />
      <Sq x={980} y={690} s={90} ch="B" start={L(scene, 3, 0.45) + 8} />
    </Svg>
    <Chip x={300} y={670} start={L(scene, 3, 0.1)} color={PUR} solid size={52}>2 colorings</Chip>
    <Chip x={1110} y={690} start={L(scene, 3, 0.6)} color={PUR} size={52}>1 square: also 2</Chip>
  </>
);

// ================================================================ sol1-ends
const Sol1Ends: SceneComponent = ({ scene }) => {
  const x0 = 420;
  const s = 110;
  const ys = [160, 400, 640];
  return (
    <>
      <Svg>
        {/* row 1 */}
        <Row x={x0} y={ys[0]} s={s} str="........" start={L(scene, 0, 0.02)} />
        <Row x={x0} y={ys[0]} s={s} str=".R.R..R." only start={L(scene, 0, 0.05)} />
        <Nums x={x0} y={ys[0]} s={s} start={L(scene, 0, 0.05)} />
        <Ring x={x0} y={ys[0]} s={s} i={0} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} />
        <Ring x={x0} y={ys[0]} s={s} i={7} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} />
        <Blocks x={x0} y={ys[0]} s={s} list={[[1, 1], [3, 3], [5, 6], [8, 8]]} start={L(scene, 1, 0.1)} />
        {/* row 2 */}
        <Row x={x0} y={ys[1]} s={s} str="........" start={L(scene, 2, 0)} />
        <Row x={x0} y={ys[1]} s={s} str=".R.R..R." only start={L(scene, 2, 0.02)} end={L(scene, 2, 0.3)} inst />
        <Row x={x0} y={ys[1]} s={s} str="R..R..R." only start={L(scene, 2, 0.3)} inst />
        <Nums x={x0} y={ys[1]} s={s} start={L(scene, 2, 0)} />
        <Blocks x={x0} y={ys[1]} s={s} list={[[2, 3], [5, 6], [8, 8]]} start={L(scene, 2, 0.4)} />
        {/* row 3 */}
        <Row x={x0} y={ys[2]} s={s} str="........" start={L(scene, 3, 0)} />
        <Row x={x0} y={ys[2]} s={s} str="R..R...R" only start={L(scene, 3, 0.02)} />
        <Nums x={x0} y={ys[2]} s={s} start={L(scene, 3, 0)} />
        <Blocks x={x0} y={ys[2]} s={s} list={[[2, 3], [5, 7]]} start={L(scene, 3, 0.15)} />
      </Svg>
      <Txt x={1340} y={ys[0] + 10} start={L(scene, 1, 0.3)} color={PUR}>4 blocks</Txt>
      <Txt x={1340} y={ys[1] - 10} start={L(scene, 2, 0.5)} color={PUR}>3 blocks</Txt>
      <Chip x={1340} y={ys[1] + 60} start={L(scene, 2, 0.75)} color={C.red} size={48}>half the colorings</Chip>
      <Txt x={1340} y={ys[2] + 10} start={L(scene, 3, 0.2)} color={PUR}>2 blocks</Txt>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={110} y={ys[i] + 22} start={L(scene, 3, 0.45 + 0.12 * i)} color={GRN} solid size={48}>Case {i + 1}</Chip>
      ))}
    </>
  );
};

// ================================================================ sol1-case0
const Sol1Case0: SceneComponent = ({ scene }) => {
  const minis = [['.R.R.R..', '2-4-6'], ['.R.R..R.', '2-4-7'], ['.R..R.R.', '2-5-7'], ['..R.R.R.', '3-5-7']];
  return (
    <>
      <Svg>
        <Row x={X0} y={Y0} s={S} str="........" />
        <Nums x={X0} y={Y0} s={S} start={-999} />
        <Box x={X0} y={Y0} s={S} a={2} b={7} color={GRN} start={L(scene, 0, 0.45)} end={L(scene, 2, 0)} />
        <XMk cx={X0 + S / 2} cy={Y0 + S / 2} start={L(scene, 0, 0.4)} end={L(scene, 2, 0)} />
        <XMk cx={X0 + 7.5 * S} cy={Y0 + S / 2} start={L(scene, 0, 0.45)} end={L(scene, 2, 0)} />
        <Row x={X0} y={Y0} s={S} str=".R.R..R." only drop start={L(scene, 2, 0.0)} stag={8} />
        <Blocks x={X0} y={Y0} s={S} list={[[1, 1], [3, 3], [5, 6], [8, 8]]} start={L(scene, 2, 0.35)} chipAt={L(scene, 2, 0.55)} />
        {minis.map(([str], i) => (
          <Row key={i} x={120 + i * 430} y={450} s={48} str={str} start={L(scene, 1, 0.25 + 0.17 * i)} />
        ))}
      </Svg>
      <Txt x={X0 + S / 2} y={105} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} size={48} color={C.red} center>no red</Txt>
      <Txt x={X0 + 7.5 * S} y={105} start={L(scene, 0, 0.55)} end={L(scene, 2, 0)} size={48} color={C.red} center>no red</Txt>
      {minis.map(([, lab], i) => (
        <Txt key={i} x={120 + i * 430} y={505} start={L(scene, 1, 0.25 + 0.17 * i)} size={48} color={DK}>{lab}</Txt>
      ))}
      <Chip x={120} y={600} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} color={GRN} size={52}>4 placements</Chip>
      <Chip x={600} y={600} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} color={PUR} size={52}>4 blocks</Chip>
      <TexAt x={120} y={600} start={L(scene, 3, 0.1)} tex="2\times 2\times 2\times 2=16" size={72} />
      <TexAt x={1000} y={600} start={L(scene, 3, 0.55)} tex="4\times 16=64" size={72} />
      <CaseList starts={[L(scene, 3, 0.8)]} />
    </>
  );
};

// ================================================================ sol1-case1
const Sol1Case1: SceneComponent = ({ scene }) => {
  const groups: [string, string][][] = [
    [['R.R.R...', '3-5'], ['R.R..R..', '3-6'], ['R.R...R.', '3-7']],
    [['R..R.R..', '4-6'], ['R..R..R.', '4-7']],
    [['R...R.R.', '5-7']],
  ];
  const mid = L(scene, 3, 0.4);
  return (
    <>
      <Svg>
        <Row x={X0} y={Y0} s={S} str="........" />
        <Nums x={X0} y={Y0} s={S} start={-999} />
        {/* line 0-3: red on square 1, then mirror at square 8 */}
        <Row x={X0} y={Y0} s={S} str="R......." only drop start={L(scene, 0, 0.4)} end={mid} />
        <Row x={X0} y={Y0} s={S} str=".......R" only start={mid} end={L(scene, 4, 0)} inst />
        <XMk cx={X0 + 1.5 * S} cy={Y0 + S / 2} start={L(scene, 1, 0.35)} end={mid} />
        <XMk cx={X0 + 7.5 * S} cy={Y0 + S / 2} start={L(scene, 1, 0.4)} end={mid} />
        <Box x={X0} y={Y0} s={S} a={3} b={7} color={GRN} start={L(scene, 1, 0.5)} end={mid} />
        <XMk cx={X0 + 6.5 * S} cy={Y0 + S / 2} start={mid} end={L(scene, 4, 0)} />
        <XMk cx={X0 + 0.5 * S} cy={Y0 + S / 2} start={mid} end={L(scene, 4, 0)} />
        <Box x={X0} y={Y0} s={S} a={2} b={6} color={GRN} start={mid} end={L(scene, 4, 0)} />
        {/* line 4: three blocks */}
        <Row x={X0} y={Y0} s={S} str="R..R..R." only start={L(scene, 4, 0)} inst />
        <Blocks x={X0} y={Y0} s={S} list={[[2, 3], [5, 6], [8, 8]]} start={L(scene, 4, 0.05)} chipAt={L(scene, 4, 0.15)} />
        {/* list of placements */}
        {groups.map((g, gi) =>
          g.map(([str], k) => (
            <Row key={`${gi}${k}`} x={120 + gi * 500} y={460 + k * 66} s={40} str={str} start={L(scene, 2, 0.28 + 0.2 * gi + 0.05 * k)} end={L(scene, 4, 0)} />
          )),
        )}
      </Svg>
      {groups.map((g, gi) =>
        g.map(([, lab], k) => (
          <Txt key={`${gi}${k}`} x={460 + gi * 500} y={452 + k * 66} start={L(scene, 2, 0.28 + 0.2 * gi + 0.05 * k)} end={L(scene, 4, 0)} size={48}>{lab}</Txt>
        )),
      )}
      <Txt x={1640} y={470} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} size={150} color={GRN}>6</Txt>
      <Chip x={1620} y={650} start={mid} end={L(scene, 4, 0)} color={PUR} size={48}>mirror</Chip>
      <TexAt x={120} y={640} start={L(scene, 3, 0.65)} tex="6+6=12" size={72} />
      <TexAt x={120} y={540} start={L(scene, 4, 0.3)} tex="2\times 2\times 2=8" size={80} />
      <TexAt x={800} y={540} start={L(scene, 4, 0.6)} tex="12\times 8=96" size={80} />
      <CaseList starts={[-999, L(scene, 4, 0.8)]} />
    </>
  );
};

// ================================================================ sol1-case2
const Sol1Case2: SceneComponent = ({ scene }) => {
  const steps = ['R.R....R', 'R..R...R', 'R...R..R', 'R....R.R'];
  const ts = [0.1, 0.32, 0.54, 0.76];
  const end1 = L(scene, 2, 0);
  return (
    <>
      <Svg>
        <Row x={X0} y={Y0} s={S} str="........" />
        <Nums x={X0} y={Y0} s={S} start={-999} />
        <Row x={X0} y={Y0} s={S} str="R......R" only drop start={L(scene, 0, 0.35)} stag={8} end={L(scene, 1, ts[0])} />
        <XMk cx={X0 + 1.5 * S} cy={Y0 + S / 2} start={L(scene, 0, 0.65)} end={end1} />
        <XMk cx={X0 + 6.5 * S} cy={Y0 + S / 2} start={L(scene, 0, 0.7)} end={end1} />
        {steps.map((str, i) => (
          <Row key={i} x={X0} y={Y0} s={S} str={str} only start={L(scene, 1, ts[i])} end={i < 3 ? L(scene, 1, ts[i + 1]) : end1} inst />
        ))}
        <Row x={X0} y={Y0} s={S} str="R..R...R" only start={end1} inst />
        <Blocks x={X0} y={Y0} s={S} list={[[2, 3], [5, 7]]} start={L(scene, 2, 0.05)} chipAt={L(scene, 2, 0.15)} />
      </Svg>
      <Txt x={120} y={470} start={L(scene, 1, 0.05)} end={end1} size={64}>placements:</Txt>
      {steps.map((_, i) => (
        <Txt key={i} x={560} y={462} start={L(scene, 1, ts[i])} end={i < 3 ? L(scene, 1, ts[i + 1]) : end1} size={80} color={GRN}>{i + 1}</Txt>
      ))}
      <TexAt x={120} y={540} start={L(scene, 2, 0.35)} tex="2\times 2=4" size={80} />
      <TexAt x={800} y={540} start={L(scene, 2, 0.65)} tex="4\times 4=16" size={80} />
      <CaseList starts={[-999, -999, L(scene, 2, 0.85)]} />
    </>
  );
};

// ================================================================ sol1-total
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = L(scene, 1, 0.5);
  return (
    <>
      <CaseList y={140} starts={[L(scene, 0, 0.1), L(scene, 0, 0.25), L(scene, 0, 0.4)]} />
      <TexAt x={560} y={270} start={L(scene, 0, 0.6)} end={done} tex="64+96+16" size={130} />
      <TexAt x={430} y={270} start={done} tex="64+96+16=176" size={130} color={C.green} />
      <Reveal x={700} y={450} start={L(scene, 1, 0.6)} chimeAt={L(scene, 1, 0.9)}>176</Reveal>
      <Choices x={120} y={720} start={() => -999} items={CH5.map((v) => (v === '176' && f >= done ? <span key={v} style={{ color: C.green }}>{v} ✓</span> : v))} />
      <Confetti x={960} y={500} start={L(scene, 1, 0.62)} seed={7} />
    </>
  );
};

// ================================================================ sol2-idea
const GX = [410, 630, 850, 1070, 1290, 1510];
const SQX = (i: number) => 455 + 220 * i;
const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = L(scene, 3, 0.2);
  const cells = (str: string, start: number, end?: number) => [...str].map((ch, i) => <Sq key={i} x={SQX(i)} y={200} s={130} ch={ch} start={start + 8 * i} end={end} />);
  return (
    <>
      <Svg>
        {cells('WBBWB', L(scene, 0, 0.3), swap)}
        {cells('BWWBW', swap)}
        {GX.map((x, i) => {
          const o = ease(f, L(scene, 1, 0.2 + 0.1 * i), 8);
          return (
            <g key={i} opacity={o}>
              <path d={`M${x} 434 L${x} 380`} stroke={PUR} strokeWidth={9} strokeLinecap="round" />
              <polygon points={`${x - 18},384 ${x + 18},384 ${x},352`} fill={PUR} />
              <text x={x} y={490} textAnchor="middle" fontSize={48} fontWeight={800} fill={GREY}>{i + 1}</text>
            </g>
          );
        })}
        {/* line 2: one red per gap */}
        <Sq x={810} y={225} s={80} ch="R" start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} letter />
        <g opacity={0.55}>
          <Sq x={810} y={105} s={80} ch="R" start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} letter />
        </g>
        <XMk cx={925} cy={145} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} r={22} />
        {/* line 3: forced red */}
        <rect x={800} y={340} width={100} height={150} rx={20} fill="none" stroke={PUR} strokeWidth={9} opacity={win(f, L(scene, 3, 0.4)) * (0.55 + 0.45 * Math.sin(f * 0.3))} />
        <Sq x={810} y={225} s={80} ch="R" start={L(scene, 3, 0.65)} letter />
      </Svg>
      <Chip x={455} y={560} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.5)} color={PUR} size={52}>white and blue first</Chip>
      <Chip x={120} y={560} start={L(scene, 1, 0.85)} color={PUR} solid size={52}>6 gaps</Chip>
      <Chip x={560} y={560} start={L(scene, 2, 0.6)} color={C.red} size={52}>RR ✗</Chip>
      <Chip x={1000} y={560} start={L(scene, 3, 0.7)} color={GRN} solid size={52}>forced</Chip>
    </>
  );
};

// ================================================================ sol2 table
const TAB = [['0', '2', '20', '40'], ['1', '8', '10', '80'], ['2', '12', '4', '48'], ['3', '8', '1', '8'], ['4', '–', 'needs 4 reds ✗', '0']];
const COLX = [290, 570, 920, 1280];
const Tbl: React.FC<{ st: (r: number, c: number) => number }> = ({ st }) => (
  <>
    {['matching pairs', 'rows', 'ways to add reds', 'total'].map((h, c) => (
      <Txt key={c} x={COLX[c]} y={128} start={st(-1, c)} size={48} color={GREY} center>{h}</Txt>
    ))}
    {TAB.map((row, r) =>
      row.map((v, c) => (
        <Txt key={`${r}${c}`} x={COLX[c]} y={200 + 66 * r} start={st(r, c)} size={56} color={c === 3 ? PUR : v.includes('✗') ? C.red : v === '–' ? GREY : DK} center>{v}</Txt>
      )),
    )}
  </>
);

const Sol2None: SceneComponent = ({ scene }) => {
  const st = (r: number, c: number) => (r === -1 ? L(scene, 0, 0.05) : r === 0 ? [L(scene, 0, 0.25), L(scene, 0, 0.75), L(scene, 1, 0.2), L(scene, 1, 0.75)][c] : NEVER);
  return (
    <>
      <Tbl st={st} />
      <Svg>
        <Row x={120} y={575} s={70} str="WBWBW" start={L(scene, 0, 0.4)} stag={5} />
        <Row x={520} y={575} s={70} str="BWBWB" start={L(scene, 0, 0.6)} stag={5} />
        <Row x={1000} y={575} s={60} str="RWBRWBRW" start={L(scene, 1, 0.1)} stag={4} letter={false} />
      </Svg>
      <TexAt x={120} y={665} start={L(scene, 1, 0.3)} tex="\dfrac{6\times 5\times 4}{3\times 2\times 1}=20" size={64} />
      <TexAt x={1100} y={700} start={L(scene, 1, 0.7)} tex="2\times 20=40" size={64} />
    </>
  );
};

const Sol2One: SceneComponent = ({ scene }) => {
  const st = (r: number, c: number) => (r <= 0 ? -999 : r === 1 ? [L(scene, 0, 0.2), L(scene, 0, 0.8), L(scene, 1, 0.55), L(scene, 1, 0.85)][c] : NEVER);
  const rows = ['WWBWB', 'WBBWB', 'WBWWB', 'WBWBB'];
  const pos = [1, 2, 3, 4];
  const ts = [0.15, 0.3, 0.45, 0.6];
  return (
    <>
      <Tbl st={st} />
      <Svg>
        {rows.map((str, i) => (
          <g key={i}>
            <Row x={120} y={575} s={70} str={str} start={L(scene, 0, ts[i])} end={i < 3 ? L(scene, 0, ts[i + 1]) : L(scene, 1, 0)} inst />
            <Box x={120} y={575} s={70} a={pos[i]} b={pos[i] + 1} start={L(scene, 0, ts[i])} end={i < 3 ? L(scene, 0, ts[i + 1]) : L(scene, 1, 0)} />
          </g>
        ))}
        <Row x={120} y={575} s={70} str="WBRBWB" start={L(scene, 1, 0.1)} stag={4} />
      </Svg>
      <TexAt x={640} y={575} start={L(scene, 0, 0.75)} end={L(scene, 1, 0)} tex="4\times 2=8" size={72} />
      <Chip x={120} y={690} start={L(scene, 1, 0.2)} color={GRN} size={48}>1 red forced, 5 gaps left</Chip>
      <TexAt x={720} y={575} start={L(scene, 1, 0.45)} tex="\dfrac{5\times 4}{2}=10" size={64} />
      <TexAt x={1250} y={610} start={L(scene, 1, 0.8)} tex="8\times 10=80" size={72} />
    </>
  );
};

const twoPairs = () => {
  const out: string[] = [];
  const combos: [number, number][] = [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]];
  for (const [a, b] of combos) {
    let c = 'W';
    let str = 'W';
    for (let j = 1; j <= 4; j++) {
      c = j === a || j === b ? c : c === 'W' ? 'B' : 'W';
      str += c;
    }
    out.push(str);
  }
  return out;
};

const Sol2More: SceneComponent = ({ scene }) => {
  const st = (r: number, c: number) =>
    r <= 1 ? -999 : r === 2 ? [L(scene, 0, 0.2), L(scene, 0, 0.85), L(scene, 1, 0.6), L(scene, 1, 0.9)][c] : r === 3 ? [L(scene, 2, 0.1), L(scene, 2, 0.35), L(scene, 2, 0.45), L(scene, 2, 0.6)][c] : [L(scene, 2, 0.7), L(scene, 2, 0.72), L(scene, 2, 0.75), L(scene, 2, 0.9)][c];
  const pats = twoPairs();
  return (
    <>
      <Tbl st={st} />
      <Svg>
        {pats.map((str, i) => (
          <Row key={i} x={120 + (i % 3) * 360} y={575 + Math.floor(i / 3) * 70} s={44} str={str} start={L(scene, 0, 0.3 + 0.08 * i)} end={L(scene, 2, 0)} stag={3} letter={false} />
        ))}
        <Row x={1250} y={575} s={70} str="WWWWW" start={L(scene, 2, 0.7)} stag={4} />
      </Svg>
      <TexAt x={1200} y={575} start={L(scene, 0, 0.8)} end={L(scene, 2, 0)} tex="6\times 2=12" size={72} />
      <Chip x={120} y={730} start={L(scene, 1, 0.15)} end={L(scene, 2, 0)} color={GRN} size={48}>2 reds forced, 4 gaps left</Chip>
      <TexAt x={1200} y={675} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} tex="12\times 4=48" size={72} />
      <TexAt x={120} y={575} start={L(scene, 2, 0.1)} tex="4\times 2=8" size={72} />
      <TexAt x={560} y={575} start={L(scene, 2, 0.45)} tex="8\times 1=8" size={72} />
      <Chip x={120} y={700} start={L(scene, 2, 0.4)} color={GRN} size={48}>all reds forced</Chip>
      <Chip x={1100} y={690} start={L(scene, 2, 0.8)} color={C.red} size={48}>needs 4 reds ✗</Chip>
    </>
  );
};

const Sol2Total: SceneComponent = ({ scene }) => (
  <>
    <Tbl st={() => -999} />
    <TexAt x={120} y={590} start={L(scene, 0, 0.5)} tex="40+80+48+8=176" size={96} color={C.green} />
    <Txt x={1330} y={590} start={L(scene, 0, 0.85)} size={110} color={C.green}>✓</Txt>
    <Chip x={120} y={740} start={L(scene, 1, 0.3)} color={PUR} size={48}>short list → Solution 1</Chip>
    <Chip x={800} y={740} start={L(scene, 1, 0.65)} color={GRN} size={48}>double-check → Solution 2</Chip>
  </>
);

// ================================================================ traps
const Card: React.FC<{ x: number; y: number; start: number; title: string }> = ({ x, y, start, title }) => (
  <Fade x={x} y={y} start={start}>
    <div style={{ width: 880, height: 340, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '16px 30px', boxSizing: 'border-box', fontSize: 48, fontWeight: 900 }}>{title}</div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const s = 72;
  const pos: [number, number][] = [[60, 125], [980, 125], [60, 485], [980, 485]];
  const sx = (i: number) => pos[i][0] + 30;
  const sy = (i: number) => pos[i][1] + 95;
  return (
    <>
      <Card x={pos[0][0]} y={pos[0][1]} start={L(scene, 0, 0.05)} title="B: always 3 blocks" />
      <Card x={pos[1][0]} y={pos[1][1]} start={L(scene, 1, 0.05)} title="D: always 4 blocks" />
      <Card x={pos[2][0]} y={pos[2][1]} start={L(scene, 2, 0.05)} title="A: only the red places" />
      <Card x={pos[3][0]} y={pos[3][1]} start={L(scene, 3, 0.05)} title="E: all five others free" />
      <Svg>
        <Row x={sx(0)} y={sy(0)} s={s} str="WRWRBWRB" start={L(scene, 0, 0.2)} />
        <Blocks x={sx(0)} y={sy(0)} s={s} list={[[1, 1], [3, 3], [5, 6], [8, 8]]} start={L(scene, 0, 0.3)} />
        <Row x={sx(1)} y={sy(1)} s={s} str="RWBRWBRW" start={L(scene, 1, 0.2)} />
        <Blocks x={sx(1)} y={sy(1)} s={s} list={[[2, 3], [5, 6], [8, 8]]} start={L(scene, 1, 0.3)} />
        <Row x={sx(2)} y={sy(2)} s={s} str=".R.R..R." q start={L(scene, 2, 0.2)} />
        <Row x={sx(3)} y={sy(3)} s={s} str="BRWWRBRW" start={L(scene, 3, 0.2)} />
        <Box x={sx(3)} y={sy(3)} s={s} a={3} b={4} color={C.red} start={L(scene, 3, 0.55)} w={6} />
      </Svg>
      <Chip x={pos[0][0] + 630} y={pos[0][1] + 96} start={L(scene, 0, 0.35)} color={PUR} size={48}>really 4</Chip>
      <Chip x={pos[1][0] + 630} y={pos[1][1] + 96} start={L(scene, 1, 0.35)} color={PUR} size={48}>really 3</Chip>
      <Chip x={pos[3][0] + 620} y={pos[3][1] + 96} start={L(scene, 3, 0.55)} color={C.red} solid size={48} glow>✗ touch</Chip>
      <TexAt x={pos[0][0] + 30} y={pos[0][1] + 195} start={L(scene, 0, 0.55)} tex="20\times 8=160" size={72} color={C.red} />
      <TexAt x={pos[1][0] + 30} y={pos[1][1] + 195} start={L(scene, 1, 0.55)} tex="20\times 16=320" size={72} color={C.red} />
      <TexAt x={pos[2][0] + 30} y={pos[2][1] + 195} start={L(scene, 2, 0.5)} tex="4+12+4=20" size={72} color={C.red} />
      <TexAt x={pos[3][0] + 30} y={pos[3][1] + 180} start={L(scene, 3, 0.3)} tex="2\times 2\times 2\times 2\times 2=32" size={52} />
      <TexAt x={pos[3][0] + 30} y={pos[3][1] + 250} start={L(scene, 3, 0.6)} tex="20\times 32=640" size={64} color={C.red} />
    </>
  );
};

// ================================================================ variant
const VX = 510;
const VY = 215;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row x={VX} y={VY} s={S} str="......" />
    </Svg>
    <Chip x={VX} y={450} start={L(scene, 0, 0.2)} color={PUR} solid size={52}>1 × 6</Chip>
    <Chip x={VX + 240} y={450} start={L(scene, 0, 0.7)} color={C.red} solid size={52}>exactly 2 red</Chip>
    <Chip x={VX} y={560} start={L(scene, 1, 0.1)} color={GRN} size={52}>neighbors differ</Chip>
    <Txt x={VX} y={670} start={L(scene, 1, 0.55)} size={84} color={PUR}>How many?</Txt>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row x={VX} y={VY} s={S} str="......" />
    </Svg>
    <Chip x={VX} y={450} start={-999} color={PUR} solid size={52}>1 × 6</Chip>
    <Chip x={VX + 240} y={450} start={-999} color={C.red} solid size={52}>exactly 2 red</Chip>
    <Chip x={VX} y={560} start={-999} color={GRN} size={52}>neighbors differ</Chip>
    <Txt x={VX} y={670} start={-999} size={84} color={PUR}>How many?</Txt>
    <Countdown scene={scene} seconds={5} x={1650} y={580} tick={TICK} />
  </>
);

// ================================================================ variant-answer
const MiniList: React.FC<{ list: [string, string][]; y: number; start: (i: number) => number; end?: number }> = ({ list, y, start, end }) => (
  <>
    <Svg>
      {list.map(([str], i) => (
        <Row key={i} x={120 + (i % 3) * 420} y={y + Math.floor(i / 3) * 80} s={44} str={str} start={start(i)} end={end} letter={false} />
      ))}
    </Svg>
    {list.map(([, lab], i) => (
      <Txt key={i} x={400 + (i % 3) * 420} y={y - 8 + Math.floor(i / 3) * 80} start={start(i)} end={end} size={48}>{lab}</Txt>
    ))}
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row x={VX} y={VY} s={S} str="......" />
      <Row x={VX} y={VY} s={S} str="R....R" only drop start={L(scene, 0, 0.2)} stag={9} end={L(scene, 1, 0)} />
      <Row x={VX} y={VY} s={S} str="R..R.." only start={L(scene, 1, 0)} end={L(scene, 2, 0)} inst />
      <Row x={VX} y={VY} s={S} str=".R..R." only start={L(scene, 2, 0)} inst />
      <Nums x={VX} y={VY} s={S} start={-999} n={6} />
      <Blocks x={VX} y={VY} s={S} list={[[2, 5]]} start={L(scene, 0, 0.5)} chipAt={L(scene, 0, 0.6)} end={L(scene, 1, 0) - 8} />
      <Blocks x={VX} y={VY} s={S} list={[[2, 3], [5, 6]]} start={L(scene, 1, 0.05)} chipAt={L(scene, 1, 0.15)} end={L(scene, 2, 0) - 8} />
      <Blocks x={VX} y={VY} s={S} list={[[1, 1], [3, 4], [6, 6]]} start={L(scene, 2, 0.05)} chipAt={L(scene, 2, 0.15)} />
    </Svg>
    <TexAt x={VX} y={470} start={L(scene, 0, 0.75)} end={L(scene, 1, 0)} tex="1\times 2=2" size={80} />
    <MiniList list={[['R.R...', '1-3'], ['R..R..', '1-4'], ['R...R.', '1-5'], ['.R...R', '2-6'], ['..R..R', '3-6'], ['...R.R', '4-6']]} y={470} start={(i) => L(scene, 1, 0.12 + 0.1 * i)} end={L(scene, 2, 0)} />
    <TexAt x={1420} y={470} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} tex="2\times 2=4" size={72} />
    <TexAt x={1420} y={570} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)} tex="6\times 4=24" size={72} />
    <MiniList list={[['.R.R..', '2-4'], ['.R..R.', '2-5'], ['..R.R.', '3-5']]} y={470} start={(i) => L(scene, 2, 0.12 + 0.15 * i)} />
    <TexAt x={120} y={570} start={L(scene, 2, 0.4)} tex="2\times 2\times 2=8" size={72} />
    <TexAt x={700} y={570} start={L(scene, 2, 0.65)} tex="3\times 8=24" size={72} />
    <TexAt x={120} y={700} start={L(scene, 3, 0.25)} tex="2+24+24=50" size={100} color={C.green} />
    <Reveal x={1110} y={690} start={L(scene, 3, 0.55)} chimeAt={L(scene, 3, 0.9)}>50</Reveal>
    <Confetti x={1150} y={760} start={L(scene, 3, 0.57)} seed={11} />
  </>
);

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Row x={X0} y={Y0} s={S} str="........" />
      <Row x={X0} y={Y0} s={S} str=".R.R..R." only drop start={L(scene, 0, 0.3)} stag={10} />
      <Blocks x={X0} y={Y0} s={S} list={[[1, 1], [3, 3], [5, 6], [8, 8]]} start={L(scene, 0, 0.7)} chipAt={L(scene, 1, 0.1)} />
      <Ring x={X0} y={Y0} s={S} i={0} start={L(scene, 1, 0.55)} />
      <Ring x={X0} y={Y0} s={S} i={7} start={L(scene, 1, 0.55)} />
    </Svg>
    <Txt x={X0} y={480} start={L(scene, 0, 0.45)} size={64} color={GRN}>Place the limited color first</Txt>
    <Txt x={X0} y={590} start={L(scene, 1, 0.3)} size={64} color={PUR}>2 per block, then check the ends</Txt>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-block': Sol1Block,
  'sol1-ends': Sol1Ends,
  'sol1-case0': Sol1Case0,
  'sol1-case1': Sol1Case1,
  'sol1-case2': Sol1Case2,
  'sol1-total': Sol1Total,
  'sol2-idea': Sol2Idea,
  'sol2-none': Sol2None,
  'sol2-one': Sol2One,
  'sol2-more': Sol2More,
  'sol2-total': Sol2Total,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: strip with reds on 1, 4, 7, other squares white with "?", curved arrow for a red sliding 2 → 1. No answer. */
export const Thumb: React.FC = () => {
  const s = 80;
  const x0 = 10;
  const y0 = 120;
  const reds = [0, 3, 6];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Think It&apos;s</span>, <span key="b"><span style={{ color: C.red }}>160</span>?</span>]}>
      <svg width={660} height={300} style={{ overflow: 'visible' }}>
        {range(8).map((i) => (
          <g key={i}>
            <rect x={x0 + i * s} y={y0} width={s} height={s} fill={reds.includes(i) ? FILL.R : '#fff'} stroke={DK} strokeWidth={6} />
            {!reds.includes(i) && <text x={x0 + i * s + s / 2} y={y0 + s / 2 + 3} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={GREY}>?</text>}
          </g>
        ))}
        <rect x={x0 + s + 8} y={y0 - 100} width={s - 16} height={s - 16} rx={8} fill="rgba(239,67,67,0.25)" stroke={C.red} strokeWidth={6} strokeDasharray="12 8" />
        <path d={`M${x0 + s + 12} ${y0 - 70} C ${x0 + 50} ${y0 - 120}, ${x0 + 10} ${y0 - 80}, ${x0 + s / 2} ${y0 - 14}`} fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${x0 + s / 2 - 18},${y0 - 26} ${x0 + s / 2 + 18},${y0 - 26} ${x0 + s / 2},${y0 + 4}`} fill={C.red} />
      </svg>
    </ThumbFrame>
  );
};
