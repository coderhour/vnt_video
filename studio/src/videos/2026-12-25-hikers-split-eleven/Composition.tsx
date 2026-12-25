import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Mark, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-hikers-split-eleven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PX = '#7b61ff'; // x / hiker 1
const PY = '#0cc281'; // y / hiker 2
const PZ = '#f59e0b'; // z / hiker 3
const COL = [PX, PY, PZ];
const RED = '#ef4343';
const OK = '#21c45d';
const INK = C.ink;
const MUT = C.muted;
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;
const TXC = (s: string) => tc(PX, s);
const TYC = (s: string) => tc(PY, s);
const TZC = (s: string) => tc(PZ, s);

// ---------- basic blocks ----------
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));
const bump = (f: number, s: number) => Math.max(0, 1 - Math.abs(f - s) / 9);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; o?: number }> = ({ x, y, tex, start, end = INF, size = 56, color = INK, center = false, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = INK, weight = 800, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 56, border, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '22px 34px', background: C.card, borderRadius: 28, border: border ? `6px solid ${border}` : 'none', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.45, opacity: fade(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number }> = ({ x, y, value, start, r = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.72, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Num: React.FC<{ size?: number; col: string; children: React.ReactNode }> = ({ size = 56, col, children }) => <span style={{ fontSize: size, fontWeight: 900, color: col }}>{children}</span>;

// ---------- hikers ----------
const Hiker: React.FC<{ X: number; Y?: number; s?: number; col: string; letter?: string; o?: number; chip?: string; chipO?: number; q?: boolean; packH?: number; packT?: string; packSize?: number }> = ({ X, Y = 700, s = 1, col, letter, o = 1, chip, chipO = 1, q = false, packH = 130, packT, packSize = 64 }) => {
  if (o <= 0) return null;
  const txt = packT ?? letter;
  return (
    <g transform={`translate(${X} ${Y}) scale(${s})`} opacity={o}>
      <line x1={-12} y1={-110} x2={-24} y2={0} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <line x1={14} y1={-110} x2={26} y2={0} stroke={INK} strokeWidth={18} strokeLinecap="round" />
      <rect x={-125} y={-120 - packH} width={90} height={packH} rx={16} fill={col} />
      {txt && <text x={-80} y={-120 - packH / 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={packSize} fill="#fff">{txt}</text>}
      <rect x={-34} y={-250} width={68} height={150} rx={26} fill="#fff" />
      <rect x={-34} y={-250} width={68} height={150} rx={26} fill={col} opacity={0.55} stroke={col} strokeWidth={6} />
      <line x1={10} y1={-225} x2={44} y2={-175} stroke={col} strokeWidth={16} strokeLinecap="round" />
      <circle cx={0} cy={-292} r={38} fill="#f3c9a5" stroke={INK} strokeWidth={5} />
      <path d="M -42 -300 A 42 42 0 0 1 42 -300 Z" fill={col} />
      {q && (
        <g>
          <circle cx={-80} cy={-120 - packH - 34} r={30} fill="#fff" stroke={col} strokeWidth={5} />
          <text x={-80} y={-120 - packH - 33} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill={col}>?</text>
        </g>
      )}
      {chip && chipO > 0 && (
        <g opacity={chipO}>
          <rect x={-70} y={-440} width={140} height={74} rx={37} fill="#fff" stroke={col} strokeWidth={6} />
          <text x={0} y={-402} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={col}>{chip}</text>
        </g>
      )}
    </g>
  );
};

// ---------- price stacks ----------
const PR = [[1, 3, 5, 7, 9, 11, 13], [2, 6, 10, 14], [3, 9, 15]];
const TXS = [230, 470, 710];
type BS = { a: number; p?: number; lit?: number; grey?: number; glow?: number };
const Towers: React.FC<{ cfg: (t: number, n: number) => BS | null; tf?: string; fs?: number; ground?: boolean; letters?: boolean }> = ({ cfg, tf, fs = 52, ground = true, letters = true }) => {
  const f = useCurrentFrame();
  return (
    <g transform={tf}>
      {ground && <line x1={100} y1={770} x2={800} y2={770} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      {letters && TXS.map((X, t) => <text key={t} x={X} y={818} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={COL[t]}>{'xyz'[t]}</text>)}
      {PR.map((col, t) =>
        col.map((price, i) => {
          const n = i + 1;
          const b = cfg(t, n);
          if (!b || f < b.a) return null;
          const lit = ease(f, b.lit ?? INF, 8);
          const grey = ease(f, b.grey ?? INF, 8);
          const glow = ease(f, b.glow ?? INF, 10);
          const y = 770 - 84 * n;
          const drop = (1 - ease(f, b.a, 12)) * -70;
          const pOn = b.p !== undefined && f >= b.p;
          return (
            <g key={`${t}-${n}`} transform={`translate(0 ${drop})`} opacity={ease(f, b.a, 8)}>
              <rect x={TXS[t] - 95} y={y} width={190} height={78} rx={14} fill="#fff" stroke={COL[t]} strokeWidth={5} />
              <rect x={TXS[t] - 95} y={y} width={190} height={78} rx={14} fill={COL[t]} opacity={lit} />
              <rect x={TXS[t] - 95} y={y} width={190} height={78} rx={14} fill="#d9dce3" stroke="#c4c8d2" strokeWidth={5} opacity={grey} />
              {glow > 0 && <rect x={TXS[t] - 100} y={y - 5} width={200} height={88} rx={18} fill="none" stroke={OK} strokeWidth={10} opacity={glow} />}
              {pOn && <text x={TXS[t]} y={y + 40} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={b.lit !== undefined && f >= b.lit ? '#fff' : grey > 0.5 ? '#9aa0ae' : INK}>{price}</text>}
            </g>
          );
        }),
      )}
    </g>
  );
};

// ---------- balance scale ----------
const Balance: React.FC<{ cx: number; cy: number; col: string; left: string; right: string; start: number; tilt?: number }> = ({ cx, cy, col, left, right, start, tilt = 8 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const rot = (1 - ease(f, start + 6, 22)) * tilt;
  const dx = 150 * Math.cos((rot * Math.PI) / 180);
  const dy = 150 * Math.sin((rot * Math.PI) / 180);
  return (
    <>
      <Ov>
        <g opacity={o}>
          <path d={`M ${cx} ${cy} L ${cx - 44} ${cy + 120} L ${cx + 44} ${cy + 120} Z`} fill="#d9dce3" />
          <line x1={cx - dx} y1={cy - dy} x2={cx + dx} y2={cy + dy} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <line x1={cx - dx} y1={cy - dy} x2={cx - dx} y2={cy - dy + 56} stroke={INK} strokeWidth={5} />
          <line x1={cx + dx} y1={cy + dy} x2={cx + dx} y2={cy + dy + 56} stroke={INK} strokeWidth={5} />
        </g>
      </Ov>
      <div style={{ position: 'absolute', left: cx - dx, top: cy - dy + 56, transform: 'translateX(-50%)', opacity: o, background: '#fff', border: `5px solid ${col}`, borderRadius: 22, padding: '2px 22px', whiteSpace: 'nowrap' }}><Tex tex={left} size={54} color={col} /></div>
      <div style={{ position: 'absolute', left: cx + dx, top: cy + dy + 56, transform: 'translateX(-50%)', opacity: o, background: '#fff', border: `5px solid ${INK}`, borderRadius: 22, padding: '2px 22px', whiteSpace: 'nowrap' }}><Tex tex={right} size={54} color={INK} /></div>
    </>
  );
};

const QTEX = T`x^2 + 2y^2 + 3z^2`;
const EXPR = T`${TXC('x^2')} + ${TYC('2y^2')} + ${TZC('3z^2')}`;
const ChoiceRow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={(i) => start + i * 4} items={['33', '40', '55', '66', '121']} />
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const split = ease(f, c(1, 0.1), 22);
  const blocks: [number, number][] = [[-160, 318], [0, 318], [160, 318], [-80, 254], [80, 254], [0, 190]];
  const target = (i: number) => [400 + 560 * Math.floor(i / 2), 200] as const;
  return (
    <>
      <Ov>
        {blocks.map(([dx, y], i) => {
          const [tx, ty] = target(i);
          const X = 960 + dx + (tx + (i % 2 ? 40 : -40) - (960 + dx)) * split;
          const Y = y + (ty - y) * split;
          return <rect key={i} x={X - 75} y={Y - 32} width={150} height={64} rx={14} fill="#fff" stroke={INK} strokeWidth={5} opacity={(1 - split) * 0.85 + 0.15 * (1 - ease(f, c(1, 0.5), 8)) * split} />;
        })}
        {range(3).map((i) => (
          <g key={i} opacity={ease(f, c(1, 0.25 + 0.1 * i), 10)}>
            <rect x={[400, 960, 1520][i] - 90} y={150} width={180} height={100} rx={20} fill="#fff" stroke={COL[i]} strokeWidth={6} />
            <text x={[400, 960, 1520][i]} y={202} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={COL[i]}>?</text>
          </g>
        ))}
        {range(3).map((i) => <Hiker key={i} X={[400, 960, 1520][i]} col={COL[i]} letter={'xyz'[i]} chip={`×${i + 1}`} chipO={ease(f, c(1, 0.65 + 0.08 * i), 10)} />)}
      </Ov>
      <Label x={960} y={50} center start={2} size={84} weight={900} end={c(1, 0.2)}>11 kg</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pz = (s: number): React.CSSProperties => ({ display: 'inline-block', transform: `scale(${1 + 0.16 * bump(f, s)})` });
  return (
    <>
      <Card x={120} y={150} w={1680} start={4} size={56}>
        Real numbers <Tex tex={TXC('x')} size={56} />, <Tex tex={TYC('y')} size={56} /> and <Tex tex={TZC('z')} size={56} /> have{' '}
        <Mark on={c(0, 0.62)}><Tex tex="x + y + z = 11" size={56} /></Mark>. What is the <Mark on={c(1, 0.08)}>smallest possible value</Mark> of{' '}
        <span style={pz(c(1, 0.5))}><Tex tex={TXC('x^2')} size={56} /></span> + <span style={pz(c(1, 0.62))}><Tex tex={TYC('2y^2')} size={56} /></span> +{' '}
        <span style={pz(c(1, 0.78))}><Tex tex={TZC('3z^2')} size={56} /></span>?
      </Card>
      <ChoiceRow x={120} y={470} start={c(2, 0)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const XS = [400, 960, 1520];
  const flyP = (i: number) => ease(f, c(1, 0.55 + 0.12 * i), 22);
  const pieces: [string, number, string][] = [['x^2', 660, PX], ['+', 755, INK], ['2', 850, PY], ['y^2', 945, PY], ['+', 1040, INK], ['3', 1135, PZ], ['z^2', 1230, PZ]];
  return (
    <>
      <Ov>
        {range(3).map((i) => <Hiker key={i} X={XS[i]} col={COL[i]} letter={'xyz'[i]} o={i === 0 ? ease(f, 4, 10) : ease(f, c(1, 0), 10)} chip={`×${i + 1}`} chipO={i === 0 ? ease(f, c(1, 0.2), 10) : i === 1 ? flyP(0) > 0.9 ? 1 : 0 : flyP(1) > 0.9 ? 1 : 0} />)}
        {/* ring around the weights */}
        {[850, 1135].map((x, i) => <circle key={i} cx={x} cy={193} r={42} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, c(1, 0.22), 8) * (1 - flyP(i))} />)}
      </Ov>
      {/* L0 example */}
      <Label x={400} y={252} center start={c(0, 0.12)} end={c(1, 0.05)} size={64} weight={900} color={PX}>{f < c(0, 0.45) ? '1 kg' : '2 kg'}</Label>
      <Eq x={600} y={150} start={c(0, 0.15)} end={c(1, 0.05)} size={64} tex={f < c(0, 0.55) ? T`1^2 = 1` : T`2^2 = 4`} color={PX} />
      <Chip x={600} y={250} start={c(0, 0.62)} end={c(1, 0.05)} color={PX} size={44}>2× load, 4× score</Chip>
      {/* L1 expression */}
      {pieces.map(([t, x, col], i) => {
        const op = ease(f, c(1, 0.05 + 0.03 * i), 8) * (1 - ease(f, c(2, 0), 8));
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 150, transform: 'translateX(-50%)', opacity: op, whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={64} color={col} />
          </div>
        );
      })}
      {/* copies of the weights fly to the hikers' chips */}
      {[pieces[2], pieces[5]].map(([t, x, col], i) => {
        const p = flyP(i);
        return p <= 0 || p > 0.9 ? null : (
          <div key={i} style={{ position: 'absolute', left: x + (XS[i + 1] - x) * p, top: 150 + 105 * p, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            <Tex tex={t} size={64} color={col} />
          </div>
        );
      })}
      <Chip x={1330} y={155} start={c(1, 0.33)} end={c(2, 0)} color={RED} size={42} soft>weights</Chip>
      <Label x={960} y={766} center start={c(0, 0.3)} size={40} color={MUT} weight={700}>our story</Label>
      {/* L2 goals */}
      <Chip x={120} y={120} start={c(2, 0.15)} color={INK} size={50}><Tex tex="x + y + z = 11" size={52} color="#fff" /></Chip>
      <Chip x={800} y={120} start={c(2, 0.6)} color={PZ} size={46} soft>lowest tiredness score: <Tex tex={EXPR} size={52} /></Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={130} w={1100} start={4} size={52}>
        Real numbers <Tex tex="x" size={52} />, <Tex tex="y" size={52} /> and <Tex tex="z" size={52} /> have <Tex tex="x + y + z = 11" size={52} />. What is the smallest possible value of <Tex tex={QTEX} size={52} />?
      </Card>
      <div style={{ opacity: ease(f, 10, 10) }}><ChoiceRow x={100} y={520} start={10} /></div>
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
    </>
  );
};

const Costs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const xa = [c(0, 0.3), c(1, 0.4), c(1, 0.7), c(2, 0.2), c(2, 0.85), c(2, 0.88), c(2, 0.91)];
  const xp = [c(2, 0.45), c(2, 0.55), c(2, 0.65), c(2, 0.75), c(2, 0.85), c(2, 0.88), c(2, 0.91)];
  const ya = [c(0, 0.5), c(3, 0.15), c(3, 0.3), c(3, 0.45)];
  const za = [c(0, 0.7), c(4, 0.2), c(4, 0.4)];
  const cfg = (t: number, n: number): BS | null => {
    const i = n - 1;
    if (t === 0) return { a: xa[i], p: xp[i], glow: n === 1 ? c(5, 0.4) : undefined };
    if (t === 1) return { a: ya[i], p: i === 0 ? c(3, 0.1) : ya[i], glow: n === 1 ? c(5, 0.4) : undefined };
    return { a: za[i], p: i === 0 ? c(4, 0.1) : za[i], glow: n === 1 ? c(5, 0.4) : undefined };
  };
  const rows = [T`1^2 = 1`, T`2^2 = 4`, T`3^2 = 9`, T`4^2 = 16`];
  const rs = [c(1, 0.35), c(1, 0.55), c(1, 0.75), c(2, 0.15)];
  const tags = ['+1', '+3', '+5', '+7'];
  const ty = [190, 245, 345, 445];
  const tstart = [c(2, 0.3), c(2, 0.38), c(2, 0.46), c(2, 0.54)];
  const arrowX = [350, 590, 830];
  return (
    <>
      <Ov><Towers cfg={cfg} /></Ov>
      {rows.map((tx, i) => <Eq key={i} x={920} y={150 + 100 * i} start={rs[i]} end={c(5, 0)} tex={tx} size={60} color={PX} />)}
      {tags.map((tg, i) => <Chip key={i} x={1250} y={ty[i] - 28} start={tstart[i]} end={xp[i] + 6} color={PX} size={44}>{tg}</Chip>)}
      <Eq x={920} y={535} start={c(2, 0.85)} end={c(3, 0)} tex={T`+9,\ +11,\ +13,\ \dots`} size={56} color={PX} />
      <Eq x={920} y={560} start={c(3, 0.2)} end={c(5, 0)} tex={T`2 \times (1, 3, 5, 7)`} size={60} color={PY} />
      <Eq x={920} y={660} start={c(4, 0.2)} end={c(5, 0)} tex={T`3 \times (1, 3, 5)`} size={60} color={PZ} />
      <Ov>
        {arrowX.map((x, i) => (
          <g key={i} opacity={ease(f, c(5, 0.1 + 0.1 * i), 10)}>
            <line x1={x} y1={760} x2={x} y2={[420, 540, 540][i]} stroke={OK} strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${x - 22} ${[420, 540, 540][i] + 30} L ${x} ${[420, 540, 540][i]} L ${x + 22} ${[420, 540, 540][i] + 30}`} fill="none" stroke={OK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Ov>
      <Card x={920} y={230} w={900} start={c(5, 0.3)} size={54} border={OK}>a cheap kilo is never stuck under a dearer one</Card>
    </>
  );
};

const Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  // lit times by (tower, block)
  const lit: Record<string, number> = {
    '0-1': c(0, 0.25), '1-1': c(0, 0.42), '0-2': c(0, 0.6), '2-1': c(0, 0.78),
    '0-3': c(1, 0.12), '1-2': c(1, 0.25), '0-4': c(1, 0.37), '0-5': c(1, 0.52), '2-2': c(1, 0.62), '1-3': c(1, 0.72), '0-6': c(1, 0.85),
  };
  const gr = c(1, 0.93);
  const cfg = (t: number, n: number): BS => ({ a: 0, p: 0, lit: lit[`${t}-${n}`], grey: lit[`${t}-${n}`] === undefined ? gr : undefined });
  const n = Object.values(lit).filter((v) => f >= v).length;
  const cnt = [6, 3, 2];
  const bs = [c(2, 0.2), c(2, 0.5), c(2, 0.75)];
  const eqs = [T`x = 6`, T`y = 3`, T`z = 2`];
  const prod = [T`6^2 = 36`, T`2 \cdot 3^2 = 18`, T`3 \cdot 2^2 = 12`];
  const ps = [c(3, 0.15), c(3, 0.4), c(3, 0.65)];
  return (
    <>
      <Ov>
        <Towers cfg={cfg} />
        {cnt.map((k, t) => f < bs[t] ? null : <rect key={t} x={TXS[t] - 102} y={770 - 84 * k - 6} width={204} height={84 * k + 12} rx={20} fill="none" stroke={COL[t]} strokeWidth={8} strokeDasharray="2 0" opacity={ease(f, bs[t], 10)} />)}
      </Ov>
      <Label x={900} y={110} start={4} size={70} weight={900}>kilos: {n} of 11</Label>
      {eqs.map((e, i) => <Eq key={i} x={900} y={220 + 100 * i} start={bs[i]} tex={e} size={64} color={COL[i]} />)}
      {prod.map((e, i) => <Eq key={i} x={1180} y={220 + 100 * i} start={ps[i]} tex={e} size={60} color={COL[i]} />)}
      <Eq x={900} y={560} start={c(4, 0.2)} tex={T`${TXC('36')} + ${TYC('18')} + ${TZC('12')} = 66`} size={80} />
      <Chip x={900} y={680} start={c(4, 0.6)} color={MUT} size={44} soft>whole kilos</Chip>
    </>
  );
};

const Nudge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const nx = (v: number) => 200 + 150 * (v + 2);
  const R3: [number, number, number][] = [[400, 3, 0], [480, 4, 1], [560, 5, 2]];
  const A = [T`(6+p)^2`, T`2(3+q)^2`, T`3(2+r)^2`];
  const B = ['', T`= 2(9 + 6q + q^2)`, T`= 3(4 + 4r + r^2)`];
  const C0 = [T`= 36`, T`= 18`, T`= 12`];
  const C1 = [T`+ 12p`, T`+ 12q`, T`+ 12r`];
  const C2 = [T`+ p^2`, T`+ 2q^2`, T`+ 3r^2`];
  const ringO = ease(f, c(6, 0.05), 10);
  const colO = 1 - 0.55 * ease(f, c(6, 0.85), 10); // dimmed, not removed: each row must stay true
  return (
    <>
      <Ov>
        <g opacity={ease(f, 6, 10) * (1 - ease(f, c(1, 0.05), 8))}>
          <line x1={150} y1={400} x2={1750} y2={400} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {range(11).map((i) => <line key={i} x1={nx(i - 2)} y1={380} x2={nx(i - 2)} y2={420} stroke={INK} strokeWidth={7} />)}
          {range(21).map((i) => <line key={i} x1={nx(-2 + i / 2)} y1={388} x2={nx(-2 + i / 2)} y2={412} stroke={MUT} strokeWidth={4} opacity={i % 2 ? 1 : 0} />)}
          {[-1.5, 2.5, 0.5].map((v, i) => <circle key={i} cx={nx(v)} cy={400} r={14} fill={RED} opacity={ease(f, c(0, 0.5 + 0.1 * i), 8)} />)}
        </g>
        <rect x={1138} y={390} width={212} height={250} rx={20} fill="none" stroke={RED} strokeWidth={7} opacity={ringO} />
      </Ov>
      {range(11).map((i) => (
        <Label key={i} x={nx(i - 2)} y={440} center start={6} end={c(1, 0.05)} size={48} color={MUT} weight={800}>{i - 2}</Label>
      ))}
      <Label x={960} y={200} center start={c(0, 0.4)} end={c(1, 0.05)} size={70} weight={900} color={RED}>not only whole!</Label>
      <Label x={960} y={580} center start={c(0, 0.65)} end={c(1, 0.05)} size={64}>lower than 66?</Label>
      <Eq x={120} y={140} start={c(1, 0.3)} tex={TXC('x = 6 + p')} size={58} />
      <Eq x={520} y={140} start={c(1, 0.5)} tex={TYC('y = 3 + q')} size={58} />
      <Eq x={920} y={140} start={c(1, 0.7)} tex={TZC('z = 2 + r')} size={58} />
      <Eq x={120} y={230} start={c(2, 0.15)} tex={T`${TXC('(6 + p)')} + ${TYC('(3 + q)')} + ${TZC('(2 + r)')} = 11`} size={56} />
      <Eq x={120} y={315} start={c(2, 0.65)} tex={T`p + q + r = 0`} size={56} />
      {R3.map(([y, , k], i) => {
        const s = [c(3, 0.12), c(4, 0.12), c(5, 0.12)][i];
        const co = COL[i];
        return (
          <div key={i}>
            <Eq x={120} y={y} start={s} tex={tc(co, A[i])} size={52} />
            {B[i] && <Eq x={400} y={y} start={s + 24} tex={tc(co, B[i])} size={52} />}
            <Eq x={980} y={y} start={s + 40} tex={tc(co, C0[i])} size={52} />
            <Eq x={1170} y={y} start={s + 55} o={colO} tex={tc(co, C1[i])} size={52} />
            <Eq x={1370} y={y} start={s + 70} tex={tc(co, C2[i])} size={52} />
          </div>
        );
      })}
      <Eq x={120} y={650} start={c(6, 0.3)} tex={T`12p + 12q + 12r = 12(p + q + r) = 12 \cdot 0 = 0`} size={52} />
      <Eq x={120} y={745} start={c(7, 0.2)} tex={T`66 + ${TXC('p^2')} + ${TYC('2q^2')} + ${TZC('3r^2')} \ge 66`} size={60} />
      <Chip x={980} y={750} start={c(7, 0.55)} color={OK} size={44} soft><Tex tex={T`= 66 \text{ when } p = q = r = 0`} size={48} /></Chip>
      <Badge x={1700} y={250} value="D 66" start={c(7, 0.9)} />
      <Chime start={c(7, 1)} />
    </>
  );
};

const Balance1: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const XS = [400, 960, 1520];
  const L = [T`1 \cdot 6`, T`2 \cdot 3`, T`3 \cdot 2`];
  return (
    <>
      {range(3).map((i) => <Balance key={i} cx={XS[i]} cy={330} col={COL[i]} left={L[i]} right="6" start={c(0, 0.15 + 0.2 * i)} tilt={i % 2 ? -9 : 9} />)}
      <Card x={410} y={130} w={1100} start={c(1, 0.1)} size={56} border={OK}>Balance rule: weight × number matches</Card>
      <Eq x={960} y={580} center start={c(1, 0.5)} tex={T`${TXC('x')} = ${TYC('2y')} = ${TZC('3z')}`} size={96} />
    </>
  );
};

const BX = 160;
const PARTS = [{ n: 6, w: 72 }, { n: 3, w: 108 }, { n: 2, w: 117 }];
const BY = [260, 420, 580];
const Bars: React.FC<{ cuts: number; letters?: [number, number, number]; fly?: boolean }> = ({ cuts, letters = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <Ov>
      {PARTS.map((p, t) => (
        <g key={t}>
          <rect x={BX} y={BY[t]} width={p.n * p.w} height={90} rx={14} fill={COL[t]} />
          {range(p.n - 1).map((j) => <line key={j} x1={BX + (j + 1) * p.w} y1={BY[t] + 3} x2={BX + (j + 1) * p.w} y2={BY[t] + 87} stroke="#fff" strokeWidth={6} opacity={ease(f, cuts, 10)} />)}
          {range(p.n).map((j) => <text key={j} x={BX + j * p.w + p.w / 2} y={BY[t] + 46} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill="#fff" opacity={ease(f, letters[t] + 3 * j, 8)}>{'uvw'[t]}</text>)}
          <text x={100} y={BY[t] + 46} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={COL[t]}>{'xyz'[t]}</text>
        </g>
      ))}
    </Ov>
  );
};

const Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const div = [T`6 \div \boxed{1} = 6`, T`6 \div \boxed{2} = 3`, T`6 \div \boxed{3} = 2`];
  const ex = [T`${TXC('x = 6u')}`, T`${TYC('y = 3v')}`, T`${TZC('z = 2w')}`];
  const sq = [T`${TXC('x^2 = 36u^2')}`, T`${TYC('y^2 = 9v^2')}`, T`${TZC('z^2 = 4w^2')}`];
  const w2 = [null, T`${TYC('2y^2 = 18v^2')}`, T`${TZC('3z^2 = 12w^2')}`];
  const rs = [c(3, 0.15), c(4, 0.15), c(5, 0.15)];
  // L6: parts fly to the tray
  const tray: [number, number][] = [];
  range(11).forEach((k) => tray.push([300 + 120 * k, 790]));
  const src: [number, number][] = [];
  PARTS.forEach((p, t) => range(p.n).forEach((j) => src.push([BX + j * p.w + p.w / 2, BY[t] + 45])));
  return (
    <>
      <Bars cuts={c(2, 0.15)} letters={[c(3, 0.5), c(4, 0.5), c(5, 0.5)]} />
      <Eq x={160} y={150} start={c(0, 0.3)} tex={T`${TXC('x')} + ${TYC('y')} + ${TZC('z')} = 11`} size={56} />
      <Chip x={700} y={152} start={c(0, 0.5)} color={MUT} size={42} soft>example lengths</Chip>
      {div.map((d, i) => <Eq key={i} x={800} y={BY[i] + 12} start={c(1, 0.2 + 0.22 * i)} end={c(3, 0)} tex={tc(COL[i], d)} size={60} />)}
      <Chip x={160} y={700} start={c(1, 0.05)} end={c(2, 0)} color={INK} size={48} soft>1, 2 and 3 all go into 6</Chip>
      <Eq x={800} y={690} start={c(2, 0.5)} end={c(3, 0)} tex={T`${TXC('6')} + ${TYC('3')} + ${TZC('2')} = 11 \text{ parts}`} size={60} />
      <Chip x={160} y={700} start={c(2, 0.7)} end={c(3, 0)} color={INK} size={42} soft>equal inside each bar</Chip>
      {range(3).map((i) => (
        <div key={i}>
          <Eq x={700} y={BY[i] + 12} start={rs[i]} end={c(6, 0)} tex={ex[i]} size={58} />
          <Eq x={1000} y={BY[i] + 12} start={rs[i] + 24} end={c(6, 0)} tex={sq[i]} size={58} />
          {w2[i] && <Eq x={1400} y={BY[i] + 12} start={rs[i] + 50} end={c(6, 0)} tex={w2[i] as string} size={58} />}
        </div>
      ))}
      <Eq x={160} y={685} start={c(6, 0.1)} tex={T`${TXC('36u^2')} + ${TYC('18v^2')} + ${TZC('12w^2')} = 6(${TXC('6u^2')} + ${TYC('3v^2')} + ${TZC('2w^2')})`} size={54} />
      {src.map((s, k) => {
        const t0 = c(6, 0.35 + 0.025 * k);
        const p = ease(f, t0, 22);
        const t = k < 6 ? 0 : k < 9 ? 1 : 2;
        const x = s[0] + (tray[k][0] - s[0]) * p;
        const y = s[1] + (tray[k][1] - s[1]) * p;
        return f < t0 ? null : (
          <div key={k} style={{ position: 'absolute', left: x, top: y - 32, transform: 'translateX(-50%)', opacity: ease(f, t0, 6), whiteSpace: 'nowrap' }}>
            <Tex tex={`${'uvw'[t]}^2`} size={52} color={COL[t]} />
          </div>
        );
      })}
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const slide = ease(f, c(3, 0.75), 30);
  let x0 = 0;
  const parts = range(11).map((j) => {
    const t = j < 6 ? 0 : j < 9 ? 1 : 2;
    const w = PARTS[t].w;
    const left = BX + x0;
    x0 += w;
    const L = left + (BX + 90 * j - left) * slide;
    return { t, L, W: w + (90 - w) * slide };
  });
  return (
    <>
      <Ov>
        {parts.map((p, j) => (
          <g key={j} opacity={ease(f, 4 + j * 2, 8)}>
            <rect x={p.L + 2} y={150} width={p.W - 4} height={90} rx={12} fill={COL[p.t]} />
            <text x={p.L + p.W / 2} y={196} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill="#fff" opacity={ease(f, c(3, 0.95), 8)}>1</text>
          </g>
        ))}
      </Ov>
      <Chip x={1200} y={156} start={c(0, 0.3)} color={INK} size={46}>sum = 11</Chip>
      <Label x={160} y={265} start={c(0, 0.55)} end={c(1, 0.0)} size={52} weight={800}>goal: smallest sum of squares</Label>
      <Card x={160} y={310} w={760} start={c(1, 0.25)} end={c(2, 0)} size={52}><Tex tex={T`1 + 1 = 2`} size={56} /><br /><Tex tex={T`1^2 + 1^2 = 2`} size={56} /></Card>
      <Card x={980} y={310} w={760} start={c(1, 0.55)} end={c(2, 0)} size={52} border={RED}><Tex tex={T`2 + 0 = 2`} size={56} /><br /><Tex tex={T`2^2 + 0^2 = 4`} size={56} /></Card>
      <Chip x={980} y={560} start={c(1, 0.85)} end={c(2, 0)} color={RED} size={44} soft>uneven costs more!</Chip>
      <Eq x={160} y={330} start={c(2, 0.25)} end={c(4, 0)} tex={T`(1 + d)^2 = 1`} size={64} />
      <Eq x={640} y={330} start={c(2, 0.4)} end={c(4, 0)} o={1 - 0.8 * ease(f, c(3, 0.2), 10)} tex={tc(RED, T`+ 2d`)} size={64} />
      <Eq x={880} y={330} start={c(2, 0.55)} end={c(4, 0)} tex={T`+ d^2`} size={64} />
      <Chip x={160} y={440} start={c(2, 0.7)} end={c(4, 0)} color={INK} size={44} soft>d = how far above or below 1</Chip>
      <Chip x={160} y={540} start={c(3, 0.15)} end={c(4, 0)} color={RED} size={46} soft>all eleven d's add to 0</Chip>
      <Eq x={160} y={640} start={c(3, 0.45)} end={c(4, 0)} tex={T`11 + (\text{all the } d^2) \ge 11`} size={58} />
      <Eq x={160} y={340} start={c(4, 0.2)} end={c(5, 0)} tex={T`6 \times 11 = 66`} size={96} />
      <Eq x={160} y={490} start={c(4, 0.5)} end={c(5, 0)} tex={T`${TXC('x = 6')},\ ${TYC('y = 3')},\ ${TZC('z = 2')}`} size={64} />
      <Chip x={160} y={610} start={c(4, 0.7)} end={c(5, 0)} color={OK} size={44} soft>same split</Chip>
      <Chime start={c(4, 0.95)} />
      <Card x={160} y={340} w={1500} start={c(5, 0.2)} size={56} border={PY}>weights 1, 2, 3 all go into 6 → cut into equal parts</Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const items = [['A', '33', 4], ['B', '40', 1], ['C', '55', 3], ['D', '66', -1], ['E', '121', 0]] as const;
  const act = (l: number) => f >= c(l, 0) && f < c(l + 1, 0);
  const lit10: Record<string, number> = { '0-1': 0, '0-2': 0, '0-3': 0, '0-4': 0, '0-5': 0, '1-1': 0, '1-2': 0, '1-3': 0, '2-1': 0, '2-2': 0 };
  const cfg = (t: number, n: number): BS => ({ a: c(3, 0.05), p: c(3, 0.05), lit: lit10[`${t}-${n}`] !== undefined ? c(3, 0.1 + 0.02 * n) : undefined, grey: n === 7 || (t === 1 && n === 4) || (t === 2 && n === 3) ? c(3, 0.3) : undefined });
  const xs = [620, 960, 1300];
  return (
    <>
      {items.map(([L, v], i) => {
        const on = items[i][2] >= 0 && act(items[i][2] as number) || (L === 'B' && act(2));
        return (
          <div key={L} style={{ position: 'absolute', left: 120, top: 150 + 95 * i, width: 300, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 50, fontWeight: 800, border: `6px solid ${on ? RED : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: ease(f, 4 + i * 3, 10) }}>
            <span style={{ color: MUT, fontSize: 36, marginRight: 14 }}>{L}</span>{v}
          </div>
        );
      })}
      <Ov>
        {range(3).map((i) => <Hiker key={i} X={xs[i]} Y={800} s={0.95} col={i === 2 && f >= c(2, 0.7) ? RED : COL[i]} letter={'xyz'[i]} packSize={60} chip={`×${i + 1}`} o={ease(f, c(2, 0.05), 10) * (1 - ease(f, c(3, 0), 8))} />)}
        <g opacity={ease(f, c(3, 0.05), 10) * (1 - ease(f, c(4, 0), 8))}>
          <Towers cfg={cfg} tf="translate(405 12) scale(0.75)" fs={64} letters={false} />
        </g>
        {f >= c(4, 0.3) && f < INF && (
          <g opacity={ease(f, c(4, 0.3), 10)}>
            <rect x={900} y={430} width={396} height={60} rx={12} fill={RED} />
            <text x={1100} y={461} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">33</text>
            <line x1={1692} y1={380} x2={1692} y2={540} stroke={OK} strokeWidth={8} strokeDasharray="14 10" />
            <text x={1692} y={590} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={OK}>floor: 66</text>
            <line x1={900} y1={520} x2={1692} y2={520} stroke={MUT} strokeWidth={5} />
          </g>
        )}
      </Ov>
      <Eq x={900} y={170} start={c(0, 0.3)} end={c(1, 0)} tex={T`(11, 0, 0):\ 11^2 = 121`} size={66} />
      <Eq x={900} y={150} start={c(1, 0.3)} end={c(2, 0)} tex={T`3 \times \left(\dfrac{11}{3}\right)^2 = \dfrac{121}{3} = 40\dfrac13`} size={58} />
      <Chip x={900} y={340} start={c(1, 0.7)} end={c(2, 0)} color={MUT} size={44} soft>no weights</Chip>
      <Eq x={900} y={170} start={c(2, 0.3)} end={c(3, 0)} tex={T`(1 + 2 + 3) \times \dfrac{121}{9} = 80\dfrac23`} size={58} />
      <Eq x={480} y={610} start={c(3, 0.45)} end={c(4, 0)} tex={T`1 + 2 + 3 + 3 + 5 + 6 + 7 + 9 + 9 + 10 = 55`} size={50} />
      <Eq x={480} y={700} start={c(3, 0.8)} end={c(4, 0)} tex={T`55 + 11 = 66`} size={62} />
      <Eq x={900} y={170} start={c(4, 0.15)} tex={T`11 \times 3 = 33`} size={66} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <Card x={120} y={200} w={1680} start={4} size={56}>
      Real numbers <Tex tex="x" size={56} />, <Tex tex="y" size={56} /> and <Tex tex="z" size={56} /> have <Tex tex="x + y + z =" size={56} /> <Mark on={c(0, 0.65)}><Tex tex="14" size={56} /></Mark>. What is the smallest possible value of{' '}
      <Tex tex={T`x^2 + 2y^2 +`} size={56} /> <Mark on={c(1, 0.65)}><Tex tex="4z^2" size={56} /></Mark>?
    </Card>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={130} w={1680} start={4} size={52}>
      Real numbers <Tex tex="x" size={52} />, <Tex tex="y" size={52} /> and <Tex tex="z" size={52} /> have <Tex tex="x + y + z = 14" size={52} />. What is the smallest possible value of <Tex tex={T`x^2 + 2y^2 + 4z^2`} size={52} />?
    </Card>
    <Countdown scene={scene} seconds={5} x={960} y={610} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows = [{ t: 0, n: 4, y: 235 }, { t: 1, n: 2, y: 345 }, { t: 2, n: 1, y: 455 }];
  const W = 120;
  const lab = [T`x = 8`, T`y = 4`, T`z = 2`];
  const ls = [c(2, 0.55), c(2, 0.65), c(2, 0.75)];
  return (
    <>
      <Eq x={160} y={125} start={c(0, 0.3)} tex={T`${TXC('x')} = ${TYC('2y')} = ${TZC('4z')}`} size={64} />
      <Ov>
        {rows.map((r) => {
          const t0 = c(1, 0.25 + 0.2 * (2 - r.t));
          return f < t0 ? null : (
            <g key={r.t} opacity={ease(f, t0, 10)}>
              <rect x={160} y={r.y} width={r.n * W} height={90} rx={14} fill={COL[r.t]} />
              {range(r.n - 1).map((j) => <line key={j} x1={160 + (j + 1) * W} y1={r.y + 3} x2={160 + (j + 1) * W} y2={r.y + 87} stroke="#fff" strokeWidth={6} />)}
              <text x={100} y={r.y + 46} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={COL[r.t]}>{'xyz'[r.t]}</text>
              {f >= c(2, 0.2) && range(r.n).map((j) => <text key={j} x={160 + j * W + W / 2} y={r.y + 46} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill="#fff" opacity={ease(f, c(2, 0.2), 8)}>2</text>)}
            </g>
          );
        })}
      </Ov>
      <Eq x={1000} y={235} start={c(1, 0.8)} tex={T`4 + 2 + 1 = 7 \text{ parts}`} size={60} />
      <Eq x={1000} y={345} start={c(2, 0.2)} tex={T`14 \div 7 = 2`} size={60} />
      {lab.map((l, i) => <Eq key={i} x={[680, 440, 320][i]} y={rows[i].y + 12} start={ls[i]} tex={tc(COL[i], l)} size={58} />)}
      <Eq x={1000} y={455} start={c(2, 0.82)} tex={T`1 \cdot 8 = 2 \cdot 4 = 4 \cdot 2 = 8`} size={52} />
      <Eq x={160} y={590} start={c(3, 0.1)} tex={T`${TXC('8^2 = 64')}`} size={56} />
      <Eq x={480} y={590} start={c(3, 0.38)} tex={TYC(T`2 \cdot 4^2 = 2 \cdot 16 = 32`)} size={56} />
      <Eq x={1200} y={590} start={c(3, 0.66)} tex={TZC(T`4 \cdot 2^2 = 4 \cdot 4 = 16`)} size={56} />
      <Eq x={160} y={705} start={c(4, 0.1)} tex={T`${TXC('64')} + ${TYC('32')} + ${TZC('16')} = 112`} size={80} />
      <Chime start={c(4, 0.9)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const XS = [400, 960, 1520];
  const H = [180, 90, 60];
  const L = [T`1 \cdot 6`, T`2 \cdot 3`, T`3 \cdot 2`];
  return (
    <>
      <Ov>
        {range(3).map((i) => <Hiker key={i} X={XS[i]} col={COL[i]} packT={['6', '3', '2'][i]} packH={H[i]} packSize={i === 2 ? 46 : 64} o={ease(f, c(0, 0.1 + 0.15 * i), 12) * (1 - ease(f, c(1, 0.1), 10))} />)}
      </Ov>
      {range(3).map((i) => <Balance key={i} cx={XS[i]} cy={330} col={COL[i]} left={L[i]} right="6" start={c(1, 0.15 + 0.15 * i)} tilt={i % 2 ? -9 : 9} />)}
      <Card x={595} y={130} w={730} start={c(1, 0.5)} size={54} border={OK}>weight × number matches</Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-costs': Costs,
  'sol1-pick': Pick,
  'sol1-nudge': Nudge,
  'sol1-balance': Balance1,
  'sol2-parts': Parts,
  'sol2-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Equal / Shares?", three hikers with equal "?" packs, sweat 1-2-3 and the 11 kg tag. No split, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Equal', <span style={{ color: RED }}>Shares?</span>]}>
    <svg viewBox="-370 -560 760 640" style={{ width: '100%', height: '100%' }}>
      <rect x={-110} y={-545} width={220} height={90} rx={45} fill={INK} />
      <text x={0} y={-499} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill="#fff">11 kg</text>
      {range(3).map((i) => <Hiker key={i} X={[-230, 20, 270][i]} Y={0} col={COL[i]} letter={'xyz'[i]} q chip={`×${i + 1}`} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
