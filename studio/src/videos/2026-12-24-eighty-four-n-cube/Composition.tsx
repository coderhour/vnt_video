import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eighty-four-n-cube';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.green;
const RED = C.red;
const MUT = '#8d9ab3';
const PRIM = '#0cc281';

// ---------- building blocks ----------
const Item: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; bump?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, center = false, bump = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const sc = bump ? pop(f, start) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 8, 8)), transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 18}px) scale(${sc})`, transformOrigin: center ? '50% 50%' : '0 50%' }}>
      {children}
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ tex, size = 56, color, ...r }) => (
  <Item {...r}>
    <Tex tex={tex} size={size} color={color} />
  </Item>
);
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ size = 42, color = C.ink, weight = 800, children, ...r }) => (
  <Item {...r}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </Item>
);
const Ok: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={GRN} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const No: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M18 18 L36 36 M36 18 L18 36" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; s?: number }> = ({ ok, s = 54, ...r }) => (
  <Item {...r} bump>
    {ok ? <Ok s={s} /> : <No s={s} />}
  </Item>
);
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; center?: boolean; pad?: string; children?: React.ReactNode }> = ({
  w, h, color = C.line, fill = '#fff', dashed = false, pad = '10px 26px', children, ...r
}) => (
  <Item {...r}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, padding: pad, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
  </Item>
);
const Pill: React.FC<{ x?: number; y?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = 820, y = 44, start, end, color = VIO, children }) => (
  <Item x={x} y={y} start={start} end={end}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 36, fontWeight: 900 }}>{children}</div>
  </Item>
);
const Num: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; size?: number; color?: string; fill?: string; tex: string }> = ({ w, h = 100, size = 58, tex, ...r }) => (
  <Box {...r} w={w} h={h} pad="0">
    <Tex tex={tex} size={size} />
  </Box>
);
const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at: a, src, vol = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);

// ---------- prime tray: solid = blocks 84 already has, violet = blocks n adds ----------
const Tray: React.FC<{ x: number; y: number; p: string; solid: number; vio?: number[]; over?: number; start: number; end?: number; sz?: number; slots?: number; ok?: number; flag?: boolean }> = ({
  x, y, p, solid, vio = [], over = 0, start, end = INF, sz = 100, slots = 3, ok, flag,
}) => {
  const f = useCurrentFrame();
  const gap = Math.round(sz * 0.14);
  const blk = (i: number, col: string, st: number, dashed = false, txtCol = '#fff') => (
    <div key={i} style={{ position: 'absolute', left: i * (sz + gap), top: 0, width: sz, height: sz, boxSizing: 'border-box', borderRadius: sz * 0.2, background: dashed ? '#fff5f5' : col, border: dashed ? `5px dashed ${RED}` : 'none', color: txtCol, fontSize: sz * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 10)) * -40}px) scale(${0.8 + 0.2 * ease(f, st, 10)})` }}>
      {p}
    </div>
  );
  const W = slots * (sz + gap) - gap;
  const n = Math.max(slots, solid + vio.length + over);
  return (
    <Item x={x} y={y} start={start} end={end}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: sz * 0.6, fontSize: sz * 0.55, fontWeight: 900, color: MUT, textAlign: 'right' }}>{p}</div>
        <div style={{ position: 'relative', width: n * (sz + gap) - gap, height: sz }}>
          {Array.from({ length: n }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: i * (sz + gap), top: 0, width: sz, height: sz, boxSizing: 'border-box', borderRadius: sz * 0.2, border: `4px dashed ${C.line}`, background: '#f7f8fb' }} />
          ))}
          {Array.from({ length: solid }, (_, i) => blk(i, PRIM, -100))}
          {vio.map((st, j) => blk(solid + j, VIO, st))}
          {Array.from({ length: over }, (_, j) => blk(solid + vio.length + j, RED, -100, true, RED))}
        </div>
        {ok !== undefined && ok > 0 && (
          <div style={{ opacity: ease(f, ok, 8), transform: `scale(${pop(f, ok)})` }}>
            <Ok s={sz * 0.55} />
          </div>
        )}
        {flag && <No s={sz * 0.55} />}
      </div>
      <span style={{ display: 'none' }}>{W}</span>
    </Item>
  );
};

// ---------- isometric cube figure ----------
const CubeFig: React.FC<{ s: number; hole?: boolean; k?: number }> = ({ s, hole = false, k = 2 }) => {
  const c = 0.866 * s;
  const W = 2 * k * c + 20;
  const H = (k * 1.0 + k) * s + 20;
  const cx = W / 2;
  const cy = 10 + k * s;
  const P = (x: number, y: number, z: number) => `${cx + (x - y) * c},${cy + (x + y) * 0.5 * s - z * s}`;
  const polys: React.ReactNode[] = [];
  const cubes: [number, number, number][] = [];
  for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) for (let z = 0; z < k; z++) cubes.push([i, j, z]);
  cubes.sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]));
  const draw = (i: number, j: number, z: number, fills: [string, string, string], stroke: string, dash?: string) => {
    const key = `${i}${j}${z}`;
    polys.push(
      <g key={key} stroke={stroke} strokeWidth={4} strokeLinejoin="round" strokeDasharray={dash}>
        <polygon points={[P(i, j, z + 1), P(i + 1, j, z + 1), P(i + 1, j + 1, z + 1), P(i, j + 1, z + 1)].join(' ')} fill={fills[0]} />
        <polygon points={[P(i + 1, j, z + 1), P(i + 1, j + 1, z + 1), P(i + 1, j + 1, z), P(i + 1, j, z)].join(' ')} fill={fills[1]} />
        <polygon points={[P(i, j + 1, z + 1), P(i + 1, j + 1, z + 1), P(i + 1, j + 1, z), P(i, j + 1, z)].join(' ')} fill={fills[2]} />
      </g>,
    );
  };
  for (const [i, j, z] of cubes) {
    if (hole && i === k - 1 && j === k - 1 && z === k - 1) continue;
    draw(i, j, z, ['#ffffff', '#dfe3f0', '#c9cfe4'], MUT);
  }
  if (hole) draw(k - 1, k - 1, k - 1, ['rgba(123,97,255,0.18)', 'rgba(123,97,255,0.30)', 'rgba(123,97,255,0.42)'], VIO, '12 8');
  return (
    <svg width={W} height={H}>
      {polys}
    </svg>
  );
};

// ---------- the full question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; v?: boolean; m?: [number, number, number] }> = ({ x, y, w, size, v = false, m = [INF, INF, INF] }) => (
  <Item x={x} y={y} start={0}>
    <div style={{ width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      Let <i>n</i> be the <Mark on={m[0]}>smallest positive integer</Mark> such that <Mark on={m[1]}>{v ? '120' : '84'}<i>n</i> is a perfect cube</Mark>. How many <Mark on={m[2]}>positive divisors</Mark> does <i>n</i> have?
    </div>
  </Item>
);
const CHOICES = ['6', '9', '12', '18', '27'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => (
  <>
    <Item x={170} y={300} start={0}>
      <div style={{ width: 520, height: 300, background: '#fff', border: `6px solid ${C.line}`, borderRadius: 32, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>84</div>
    </Item>
    <Item x={760} y={250} start={0}>
      <CubeFig s={150} hole k={2} />
    </Item>
    <Lbl x={1560} y={440} start={at(s, 0, 0.6)} center size={150} color={VIO}>?</Lbl>
  </>
);

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={160} y={150} w={1600} size={56} m={[at(s, 1, 0.7), at(s, 2, 0.2), at(s, 3, 0.4)]} />
    <Choices x={300} y={560} start={(i) => at(s, 4, 0.0 + i * 0.16)} items={CHOICES} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Item x={300} y={150} start={0}>
      <CubeFig s={130} k={2} />
    </Item>
    <Eq x={900} y={300} start={at(s, 0, 0.35)} tex={T`8=2\times2\times2`} size={78} />
    <Lbl x={900} y={420} start={at(s, 0, 0.7)} size={44} color={VIO}>a perfect cube</Lbl>
    <Box x={900} y={510} start={at(s, 1, 0.15)} color={PRIM} fill="#f1fbf5" pad="8px 30px">
      <span style={{ fontSize: 52, fontWeight: 800 }}>1. find <i>n</i></span>
    </Box>
    <Box x={900} y={640} start={at(s, 1, 0.55)} color={VIO} fill="#f6f3ff" pad="8px 30px">
      <span style={{ fontSize: 52, fontWeight: 800 }}>2. count its divisors</span>
    </Box>
  </>
);

const Pause1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={80} y={150} w={1180} size={46} />
    <Choices x={80} y={560} start={() => 0} items={CHOICES} />
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolFind: SceneComponent = ({ scene: s }) => {
  const t = (i: number, q: number) => at(s, i, q);
  return (
    <>
      <Eq x={60} y={130} start={t(0, 0.3)} tex={T`84=2^{2}\times3\times7`} size={64} />
      <Eq x={60} y={235} start={t(1, 0.25)} tex={T`(2^{2})^{3}=2^{2}\times2^{2}\times2^{2}=2^{6}`} size={60} />
      <Pill x={960} y={242} start={t(1, 0.65)} color={PRIM}>exponent = multiple of 3</Pill>
      <Tray x={20} y={360} p="2" solid={2} vio={[t(2, 0.5)]} start={t(2, 0.0)} ok={t(4, 0.3)} />
      <Tray x={640} y={360} p="3" solid={1} vio={[t(3, 0.1), t(3, 0.2)]} start={t(2, 0.0)} ok={t(4, 0.45)} />
      <Tray x={1260} y={360} p="7" solid={1} vio={[t(3, 0.6), t(3, 0.7)]} start={t(2, 0.0)} ok={t(4, 0.6)} />
      <Eq x={60} y={540} start={t(5, 0.15)} tex={T`n=2\times3^{2}\times7^{2}`} size={64} />
      <Eq x={60} y={650} start={t(5, 0.7)} tex={T`n=882`} size={72} color={VIO} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = (i: number, q: number) => at(s, i, q);
  const bs = t(4, 0.1);
  const chips = (xs: number, y: number, vals: string[], st: number) =>
    vals.map((v, i) => <Num key={`${y}${v}`} x={xs + i * 130} y={y} w={110} h={90} start={st + i * 5} color={VIO} fill="#f6f3ff" tex={v} size={56} />);
  return (
    <>
      <Eq x={60} y={120} start={t(0, 0.2)} tex={T`n=2\times3^{2}\times7^{2}`} size={60} />
      <Lbl x={1000} y={128} start={t(0, 0.6)} size={44} color={MUT}>pick how many of each prime</Lbl>
      <Lbl x={60} y={265} start={t(1, 0.1)} size={52}>2s:</Lbl>
      {chips(260, 245, ['0', '1'], t(1, 0.3))}
      <Lbl x={640} y={265} start={t(1, 0.6)} size={46} color={VIO}>2 choices</Lbl>
      <Lbl x={60} y={390} start={t(2, 0.0)} size={52}>3s:</Lbl>
      {chips(260, 370, ['0', '1', '2'], t(2, 0.15))}
      <Lbl x={720} y={390} start={t(2, 0.5)} size={46} color={VIO}>3 choices</Lbl>
      <Lbl x={60} y={515} start={t(2, 0.62)} size={52}>7s:</Lbl>
      {chips(260, 495, ['0', '1', '2'], t(2, 0.7))}
      <Lbl x={720} y={515} start={t(2, 0.9)} size={46} color={VIO}>3 choices</Lbl>
      <Eq x={60} y={650} start={t(3, 0.45)} tex={T`2\times3\times3=\ ?`} size={72} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 900, top: 636, transform: `scale(${pop(f, bs)})`, transformOrigin: '0 50%', background: GRN, color: '#fff', borderRadius: 30, padding: '4px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>18 divisors</div>
      )}
      <Mk x={1480} y={646} start={t(4, 0.3)} ok />
      <Item x={1560} y={330} start={t(4, 0.3)} bump>
        <div style={{ background: GRN, color: '#fff', borderRadius: 24, padding: '8px 34px', fontSize: 64, fontWeight: 900 }}>D ✓</div>
      </Item>
      <Sfx at={bs} src={CHIME} />
      <Confetti x={1000} y={680} start={bs} seed={3} />
    </>
  );
};

const ODD = ['1', '3', '7', '9', '21', '49', '63', '147', '441'];
const DBL = ['2', '6', '14', '18', '42', '98', '126', '294', '882'];
const Sol2: SceneComponent = ({ scene: s }) => {
  const t = (i: number, q: number) => at(s, i, q);
  const a3 = t(3, 0);
  const a4 = t(4, 0);
  const a7 = t(7, 0);
  const x0 = 221;
  const bw = 150;
  const g = 16;
  return (
    <>
      <Pill start={0} end={a7}>Find the cube root</Pill>
      <Pill start={a7} color="#f59f0a">Use it if you see the cube root</Pill>
      <Eq x={60} y={150} start={t(0, 0.4)} end={a3} tex={T`84n=\square^{3}`} size={72} />
      {['2', '3', '7'].map((p, i) => (
        <Num key={p} x={560 + i * 150} y={290} w={120} start={t(1, 0.3 + i * 0.2)} end={t(2, 0)} color={PRIM} fill="#f1fbf5" tex={p} size={64} />
      ))}
      <Lbl x={60} y={310} start={t(1, 0.2)} end={t(2, 0)} size={44} color={MUT}>the box needs</Lbl>
      <Eq x={60} y={290} start={t(2, 0.15)} end={a3} tex={T`2\times3\times7=42`} size={64} />
      <Eq x={60} y={400} start={t(2, 0.6)} end={a3} tex={T`84n=42^{3}`} size={72} color={VIO} />
      <Eq x={60} y={150} start={a3} end={a4} tex={T`84n=42^{3}`} size={72} color={VIO} />
      <Eq x={60} y={265} start={t(3, 0.05)} end={a4} tex={T`84=2\times42`} size={64} />
      <Eq x={60} y={370} start={t(3, 0.3)} end={a4} tex={T`n=\dfrac{42\times42\times\cancel{42}}{2\times\cancel{42}}`} size={64} />
      <Eq x={60} y={580} start={t(3, 0.5)} end={a4} tex={T`n=42^{2}\div2`} size={64} />
      <Eq x={60} y={685} start={t(3, 0.78)} end={a4} tex={T`n=882`} size={72} color={VIO} />
      {ODD.map((v, i) => (
        <Num key={v} x={x0 + i * (bw + g)} y={150} w={bw} h={90} start={t(4, 0.1 + i * 0.07)} color={PRIM} fill="#f1fbf5" tex={v} size={54} />
      ))}
      <Lbl x={60} y={254} start={t(4, 0.8)} size={40} color={PRIM}>odd divisors: 9</Lbl>
      {DBL.map((v, i) => (
        <Num key={v} x={x0 + i * (bw + g)} y={340} w={bw} h={90} start={t(5, 0.2 + i * 0.07)} color={VIO} fill="#f6f3ff" tex={v} size={54} />
      ))}
      <Pill x={60} y={450} start={t(5, 0.7)}>just one 2 in n: double each</Pill>
      <Eq x={960} y={590} center start={t(6, 0.1)} tex={T`9+9=18`} size={96} color={GRN} />
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; tex: string; trays: [string, number][]; note?: string }> = ({ x, y, start, letter, tex, trays, note }) => (
  <Box x={x} y={y} w={860} h={300} start={start} color={RED} fill="#fff5f5" pad="0">
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div style={{ position: 'absolute', left: 24, top: 24, width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 116, top: 20 }}>
        <Tex tex={tex} size={50} />
      </div>
      <div style={{ position: 'absolute', left: 24, top: 130, display: 'flex', gap: 22, alignItems: 'center' }}>
        {trays.map(([p, k]) => (
          <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 40, fontWeight: 900, color: MUT, width: 30, textAlign: 'right' }}>{p}</span>
            <div style={{ display: 'flex', gap: 8, width: 126 }}>
              {Array.from({ length: k }, (_, i) => (
                <div key={i} style={{ width: 56, height: 56, borderRadius: 12, background: VIO, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {note && (
        <div style={{ position: 'absolute', left: 24, top: 216 }}>
          <Tex tex={note} size={48} color={RED} />
        </div>
      )}
    </div>
  </Box>
);
const Traps: SceneComponent = ({ scene: s }) => (
  <>
    <TrapCard x={50} y={130} start={at(s, 0, 0.35)} letter="A" tex={T`n=98\ \to\ 6\text{ divisors}`} trays={[['2', 1], ['3', 0], ['7', 2]]} note={T`84n\text{ has only one 3: not a cube}`} />
    <TrapCard x={970} y={130} start={at(s, 1, 0.15)} letter="B" tex={T`n=441\ \to\ 9\text{ divisors}`} trays={[['2', 0], ['3', 2], ['7', 2]]} note={T`84n\text{ has only two 2s: not a cube}`} />
    <TrapCard x={50} y={450} start={at(s, 2, 0.15)} letter="C" tex={T`n=126\ \to\ 12\text{ divisors}`} trays={[['2', 1], ['3', 2], ['7', 1]]} note={T`84n\text{ has only two 7s: not a cube}`} />
    <TrapCard x={970} y={450} start={at(s, 3, 0.1)} letter="E" tex={T`3\times3\times3=27`} trays={[['2', 2], ['3', 2], ['7', 2]]} note={T`2^{2}\times2^{2}=2^{4}\ \text{too many}`} />
  </>
);

const VCard: React.FC<{ w: number; size: number; x: number; y: number; mark?: number }> = ({ w, size, x, y, mark = INF }) => (
  <Item x={x} y={y} start={0}>
    <div style={{ width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      Let <i>n</i> be the smallest positive integer such that <Mark on={mark}>120<i>n</i> is a perfect cube</Mark>. How many positive divisors does <i>n</i> have?
    </div>
  </Item>
);
const Variant: SceneComponent = ({ scene: s }) => <VCard x={160} y={250} w={1600} size={58} mark={at(s, 0, 0.5)} />;
const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <VCard x={80} y={200} w={1180} size={50} />
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = (i: number, q: number) => at(s, i, q);
  const bs = t(3, 0.1);
  return (
    <>
      <Eq x={60} y={130} start={t(0, 0.3)} tex={T`120=2^{3}\times3\times5`} size={64} />
      <Tray x={20} y={260} p="2" solid={3} start={t(0, 0.5)} ok={t(0, 0.8)} />
      <Tray x={640} y={260} p="3" solid={1} vio={[t(1, 0.1), t(1, 0.2)]} start={t(0, 0.5)} />
      <Tray x={1260} y={260} p="5" solid={1} vio={[t(1, 0.45), t(1, 0.55)]} start={t(0, 0.5)} />
      <Eq x={60} y={440} start={t(1, 0.6)} tex={T`n=3^{2}\times5^{2}`} size={64} />
      <Eq x={760} y={440} start={t(1, 0.85)} tex={T`n=225`} size={72} color={VIO} />
      <Eq x={60} y={560} start={t(2, 0.3)} tex={T`3\times3=\ ?`} size={72} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 560, top: 548, transform: `scale(${pop(f, bs)})`, transformOrigin: '0 50%', background: GRN, color: '#fff', borderRadius: 30, padding: '4px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>9 divisors</div>
      )}
      <Sfx at={bs} src={CHIME} />
      <Eq x={60} y={690} start={t(4, 0.2)} tex={T`120\times225=27000=30^{3}`} size={64} />
      <Mk x={1180} y={700} start={t(4, 0.85)} ok s={50} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Tray x={20} y={160} p="2" solid={2} vio={[at(s, 0, 0.2)]} start={at(s, 0, 0.0)} />
    <Tray x={640} y={160} p="3" solid={1} vio={[at(s, 0, 0.35), at(s, 0, 0.45)]} start={at(s, 0, 0.0)} />
    <Tray x={1260} y={160} p="7" solid={1} vio={[at(s, 0, 0.6), at(s, 0, 0.7)]} start={at(s, 0, 0.0)} />
    <Lbl x={960} y={330} start={at(s, 0, 0.75)} center size={46} color={MUT}>every prime now appears 3 times</Lbl>
    <Box x={960} y={470} center start={at(s, 1, 0.2)} color={VIO} fill="#f6f3ff" pad="18px 54px">
      <Tex tex={T`n=2^{a}\,3^{b}\,7^{c}\ \Rightarrow\ (a+1)(b+1)(c+1)`} size={64} />
    </Box>
    <SignOff start={at(s, 2, 0.1)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-find': SolFind,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "84 ×  ?" beside a cube with a missing violet corner. No primes, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Missing', <span key="r" style={{ color: RED }}>Piece?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ fontSize: 120, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
        84 × <span style={{ color: VIO }}>?</span>
      </div>
      <CubeFig s={118} hole k={2} />
    </div>
  </ThumbFrame>
);
