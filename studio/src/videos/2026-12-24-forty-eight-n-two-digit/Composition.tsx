import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-forty-eight-n-two-digit';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const tg = (t: string) => T`\textcolor{#0cc281}{${t}}`;
const tr = (t: string) => T`\textcolor{#ef4343}{${t}}`;
const CHOICES = ['150', '159', '162', '165', '210'];
const KEEP = [12, 27, 48, 75];

// ---------- building blocks ----------
const Rw: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; size?: number; color?: string; box?: string }> = ({ x, y, s, e = INF, tex, size = 64, color = C.ink, box }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, s, 8) * (1 - ease(f, e - 7, 7)), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`,
      ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '4px 26px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '0 0', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)),
      background: '#fff', color, border: `5px solid ${color}`, borderRadius: 24, padding: '6px 22px', fontSize: size, lineHeight: 1.15, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

/** A prime tile (number in a rounded square). */
const PTile: React.FC<{ x: number; y: number; s: number; v: number; color?: string; dashed?: boolean; dx?: number }> = ({ x, y, s, v, color = VIO, dashed = false, dx = 0 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: x + dx, top: y, width: 120, height: 120, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color,
      background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{v}</div>
  );
};
/** Bracket under a span of tiles. */
const Clip: React.FC<{ x1: number; x2: number; y: number; s: number; color?: string }> = ({ x1, x2, y, s, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const p = ease(f, s, 12);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <path d={`M ${x1} ${y} L ${x1} ${y + 22} L ${x2} ${y + 22} L ${x2} ${y}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ w?: number; variant?: boolean; chipAt?: (i: number) => number; markAt?: number[]; pulse?: number[] }> = ({ w = 1600, variant = false, chipAt = () => 0, markAt = [0, 0], pulse = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: w > 1300 ? 160 : 60, top: 140, width: w, height: variant ? 460 : 560, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 38, fontWeight: 800 }}>{variant ? 'Your turn' : 'AMC 8-style'}</div>
      {variant ? (
        <>
          <div style={{ position: 'absolute', left: 40, top: 110, whiteSpace: 'nowrap' }}><Tex tex={T`20n\text{ is a perfect square.}`} size={80} /></div>
          <div style={{ position: 'absolute', left: 40, top: 270, fontSize: 56, fontWeight: 700, whiteSpace: 'nowrap', opacity: ease(f, markAt[0] - 6, 10) }}>
            <Mark on={markAt[1]}>Two-digit n: sum = ?</Mark>
          </div>
        </>
      ) : (
        <>
          <div style={{ position: 'absolute', left: 40, top: 100, width: w - 80, fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
            What is the sum of all <Mark on={markAt[0]}>two-digit positive integers</Mark> <i>n</i> such that <Mark on={markAt[1]}><i>48n</i> is a perfect square</Mark>?
          </div>
          <div style={{ position: 'absolute', left: 40, top: 360, display: 'flex', gap: 20 }}>
            {CHOICES.map((c, i) => {
              const p = pulse[i] ? 1 + 0.12 * Math.sin(Math.PI * clamp01((f - pulse[i]) / 20)) : 1;
              return (
                <div key={i} style={{ ...fadeUp(f, chipAt(i), 10), background: C.bg, borderRadius: 18, padding: '12px 24px', fontSize: 52, fontWeight: 800, transform: `scale(${p})` }}>
                  <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- scenes ----------
const SAFE = [31, 86, 59, 94, 23, 67, 19, 52, 38, 91, 45, 73, 16, 88, 64, 29, 97, 35, 82, 56];
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const d = SAFE[Math.floor(f / 3) % SAFE.length];
  const blur = Math.min(5, 3 + 0.001 * f);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, opacity: ease(f, 0, 8) }}>
      <Tex tex={T`48\times`} size={120} />
      <div style={{ width: 230, height: 150, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRadius: 26, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: VIO, filter: `blur(${blur}px)`, letterSpacing: 6 }}>{d}</div>
      <Tex tex={T`=${tg(T`\square`)}^2`} size={120} />
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <QCard markAt={[at(scene, 2, 0.15), at(scene, 2, 0.5)]} chipAt={() => 0} pulse={[0, 1, 2, 3, 4].map((i) => at(scene, 4, 0.14 + i * 0.16))} />
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const p = ease(f, L1 + 4, 40);
  const X0 = 160, X1 = 1700;
  return (
    <>
      <Rw x={160} y={140} s={at(scene, 0, 0.1)} tex={T`48n=48\times n`} size={70} />
      <Rw x={160} y={260} s={at(scene, 0, 0.5)} tex={T`9=3\times3`} size={70} />
      <Rw x={760} y={260} s={at(scene, 0, 0.8)} tex={T`400=20\times20`} size={70} />
      {f >= L1 - 2 && (
        <div style={{ opacity: ease(f, L1, 10) }}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={X0} y1={620} x2={X1} y2={620} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
            <line x1={X0} y1={620} x2={X0 + (X1 - X0) * p} y2={620} stroke={GRN} strokeWidth={22} strokeLinecap="round" />
            <circle cx={X0} cy={620} r={20} fill={GRN} /><circle cx={X1} cy={620} r={20} fill={GRN} />
          </svg>
          <Label x={X0} y={660} start={L1} size={56} center color={GRN}>10</Label>
          <Label x={X1} y={660} start={L1} size={56} center color={GRN}>99</Label>
          <Label x={960} y={500} start={at(scene, 1, 0.45)} size={64} center color={VIO}>find every n</Label>
          <Chip x={765} y={720} start={at(scene, 1, 0.75)} color={VIO} size={52}>then add them</Chip>
        </div>
      )}
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} chipAt={() => 0} markAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} variant markAt={[0, 0]} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

const TX = [200, 350, 500, 650, 800];
const SolPrimes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const shake = f >= L2 + 20 && f < L2 + 50 ? Math.sin((f - L2) * 1.6) * 9 : 0;
  return (
    <>
      <Rw x={200} y={110} s={4} tex={T`48=16\times3`} size={64} />
      {[0, 1, 2, 3].map((i) => <PTile key={i} x={TX[i]} y={280} s={at(scene, 0, 0.45 + i * 0.1)} v={2} />)}
      <PTile x={TX[4]} y={280} s={at(scene, 0, 0.88)} v={3} color={GRN} dx={shake} />
      <Tag x={200} y={470} start={L1 + 6} color={VIO} size={52}>every prime: even count</Tag>
      <Clip x1={TX[0] + 6} x2={TX[1] + 114} y={420} s={L2 + 4} />
      <Clip x1={TX[2] + 6} x2={TX[3] + 114} y={420} s={L2 + 10} />
      <PTile x={950} y={280} s={L2 + 56} v={3} color={RED} dashed />
      <Label x={950} y={462} start={L2 + 62} size={44} color={RED}>from n</Label>
      <Clip x1={TX[4] + 6} x2={1064} y={420} s={L2 + 84} color={GRN} />
      <Rw x={200} y={620} s={L3 + 6} tex={T`n=${tg('3')}\times(\text{perfect square})`} size={84} />
    </>
  );
};

const CX = (i: number) => 440 + i * 200;
const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = [1, 4, 9, 16, 25, 36];
  const when = [at(scene, 0, 0.15), at(scene, 1, 0.1), at(scene, 1, 0.55), at(scene, 2, 0.1), at(scene, 2, 0.55), at(scene, 3, 0.15)];
  const lift = ease(f, at(scene, 4, 0.2), 14);
  const L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const big = pop(f, at(scene, 6, 0.55));
  return (
    <>
      <Label x={60} y={175} start={4} size={46} color={MET}>squares</Label>
      <Label x={60} y={305} start={4} size={46} color={MET}>× 3</Label>
      {sq.map((v, i) => {
        const keep = i >= 1 && i <= 4;
        const grey = i === 0 || i === 5;
        const s = when[i];
        return (
          <div key={i}>
            <Rw x={CX(i) - 40} y={150} s={s} tex={`${v}`} size={80} color={VIO} />
            <Rw x={CX(i) - 70} y={280} s={s + 12} tex={`${3 * v}`} size={80} color={grey ? MET : C.ink} />
            {keep && f >= at(scene, 4, 0.2) && <div style={{ position: 'absolute', left: CX(i) - 115, top: 272, width: 190, height: 130, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderRadius: 22, opacity: lift }} />}
          </div>
        );
      })}
      <Label x={CX(0) - 70} y={395} start={at(scene, 0, 0.7)} size={44} color={MET}>1 digit</Label>
      <Label x={CX(5) - 90} y={395} start={at(scene, 3, 0.5)} size={44} color={MET}>3 digits</Label>
      {KEEP.map((v, i) => <Rw key={v} x={200 + i * 190} y={520} s={at(scene, 4, 0.3 + i * 0.12)} tex={`${v}`} size={84} color={GRN} />)}
      <Rw x={200} y={650} s={L5 + 6} tex={T`12+48=60`} size={64} />
      <Rw x={760} y={650} s={at(scene, 5, 0.5)} tex={T`27+75=102`} size={64} />
      <div style={{ position: 'absolute', left: 1330, top: 480, whiteSpace: 'nowrap', opacity: clamp01(big * 2), transform: `scale(${big})`, transformOrigin: '0 50%' }}>
        <Tex tex={tg('162')} size={190} />
      </div>
      <Chime start={lineEnd(scene, 6)} />
      <Chip x={1330} y={730} start={L7 + 6} color={OK} size={60}>C ✓</Chip>
      {void L6}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const rows = [at(scene, 3, 0.15), at(scene, 3, 0.6), at(scene, 4, 0.1), at(scene, 4, 0.4), at(scene, 4, 0.7)];
  return (
    <>
      <Rw x={160} y={120} s={4} tex={T`48n=\text{root}^2`} size={70} />
      <Rw x={160} y={230} s={L1 + 4} tex={T`\text{root}=2\times2\times3\times\cdots`} size={70} />
      <Win from={L2} to={L3}>
        <Tag x={160} y={350} start={L2 + 4} color={VIO} size={56}>multiple of 12</Tag>
        <Rw x={160} y={480} s={at(scene, 2, 0.4)} tex={T`12^2=144=48\times3`} size={70} />
        <Rw x={160} y={600} s={at(scene, 2, 0.75)} tex={T`n=3`} size={70} color={MET} />
        <Label x={420} y={612} start={at(scene, 2, 0.8)} size={48} color={MET}>too small</Label>
      </Win>
      <Win from={L3} to={L5}>
        {rows.map((s, i) => {
          const grey = i === 4, k = i + 2; // root 12k → n = 3k²
          return (
            <div key={k}>
              <Rw x={160} y={330 + i * 100} s={s} tex={T`\text{root }12\times${k}=${12 * k}\;\to\;n=3\times${k * k}=${3 * k * k}`} size={60} color={grey ? MET : C.ink} />
              {grey && <Label x={1420} y={342 + i * 100} start={s + 10} size={46} color={MET}>too big</Label>}
            </div>
          );
        })}
      </Win>
      <Tag x={160} y={380} start={L5 + 8} color={GRN} size={60}>the same four numbers</Tag>
      <Rw x={160} y={520} s={at(scene, 5, 0.4)} tex={T`12,\;27,\;48,\;75`} size={80} color={GRN} />
      <Label x={160} y={680} start={at(scene, 5, 0.7)} size={52} color={MET}>shows you the squares themselves</Label>
    </>
  );
};

const NumTile: React.FC<{ x: number; y: number; s: number; e?: number; v: number | string; color?: string; dy?: number }> = ({ x, y, s, e = INF, v, color = GRN, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: 190, height: 110, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color,
      background: '#fff', border: `6px solid ${color}`, borderRadius: 24, opacity: ease(f, s, 6) * (1 - ease(f, e - 8, 8)), transform: `scale(${pop(f, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{v}</div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const drop = ease(f, L1 + 30, 16);
  const chips: [string, string, number][] = [['D', '165', at(scene, 0, 0.05)], ['A', '150', L1 + 4], ['E', '210', L2 + 4], ['B', '159', L4 + 4]];
  return (
    <>
      {chips.map(([l, v, s], i) => <Chip key={l} x={120 + i * 400} y={120} start={s} color={RED} size={52}>{l} · {v}</Chip>)}
      <NumTile x={300} y={300} s={4} e={L1 + 52} v={12} dy={drop * 160} color={drop > 0 ? RED : GRN} />
      <NumTile x={300} y={300} s={L2} v={12} />
      <NumTile x={560} y={300} s={4} v={27} />
      <NumTile x={820} y={300} s={4} v={48} />
      <NumTile x={1080} y={300} s={4} v={75} />
      {/* only while exactly the four right tiles are on screen */}
      <Label x={1340} y={322} start={4} end={at(scene, 0, 0.35)} size={64} color={GRN}>= 162</Label>
      <Label x={1340} y={322} start={L3 + 40} size={64} color={GRN}>= 162</Label>
      <NumTile x={60} y={300} s={at(scene, 0, 0.35)} e={L1} v={3} color={RED} />
      <NumTile x={820} y={450} s={L2 + 30} e={L3 + 40} v={48} color={RED} />
      <Rw x={300} y={620} s={at(scene, 0, 0.6)} e={L1} tex={T`162+3=${tr('165')}`} size={72} />
      <Rw x={300} y={620} s={at(scene, 1, 0.55)} e={L2} tex={T`162-12=${tr('150')}`} size={72} />
      <Rw x={300} y={620} s={at(scene, 2, 0.6)} e={L3} tex={T`162+48=${tr('210')}`} size={72} />
      <Rw x={300} y={620} s={L3 + 10} e={L4} tex={T`48\times48=48^2\;${tg(T`\checkmark`)}`} size={72} />
      <Chip x={1180} y={632} start={at(scene, 3, 0.65)} end={L4} color={GRN} size={50}>once</Chip>
      <Rw x={300} y={620} s={L4 + 10} e={L5} tex={T`159=3\times53`} size={72} color={RED} />
      <Rw x={300} y={600} s={L5 + 6} tex={T`4+9+16+25=54`} size={68} />
      <Rw x={300} y={710} s={at(scene, 5, 0.55)} tex={T`3\times54=162`} size={68} color={GRN} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <QCard w={1600} variant markAt={[at(scene, 1, 0), at(scene, 1, 0.5)]} />;

const SolVar: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L4 = at(scene, 4);
  const cell = (i: number, tex: string, s: number, grey = false) => <Rw key={i} x={100 + i * 340} y={470} s={s} tex={tex} size={48} color={grey ? MET : C.ink} />;
  return (
    <>
      {[0, 1].map((i) => <PTile key={i} x={200 + i * 150} y={135} s={at(scene, 0, 0.3 + i * 0.1)} v={2} />)}
      <PTile x={500} y={135} s={at(scene, 0, 0.5)} v={5} color={GRN} />
      <PTile x={650} y={135} s={at(scene, 0, 0.7)} v={5} color={RED} dashed />
      <Label x={650} y={265} start={at(scene, 0, 0.75)} size={44} color={RED}>from n</Label>
      <Rw x={200} y={330} s={at(scene, 0, 0.82)} tex={T`n=${tg('5')}\times(\text{perfect square})`} size={64} />
      {cell(0, T`5\times1=5`, L1 + 4, true)}
      <Label x={100} y={545} start={L1 + 10} size={42} color={MET}>1 digit</Label>
      {cell(1, T`5\times4=20`, at(scene, 2, 0.2))}
      {cell(2, T`5\times9=45`, at(scene, 2, 0.45))}
      {cell(3, T`5\times16=80`, at(scene, 2, 0.7))}
      {cell(4, T`5\times25=125`, at(scene, 3, 0.15), true)}
      <Label x={1460} y={545} start={at(scene, 3, 0.2)} size={42} color={MET}>too big</Label>
      <Rw x={160} y={650} s={at(scene, 3, 0.6)} tex={T`20+45+80`} size={72} />
      <div style={{ position: 'absolute', left: 900, top: 620, opacity: clamp01(pop(useCurrentFrame(), L4 + 2) * 2), transform: `scale(${pop(useCurrentFrame(), L4 + 2)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
        <Tex tex={T`=${tg('145')}`} size={150} />
      </div>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const slide = interpolate(useCurrentFrame(), [at(scene, 0, 0.3), at(scene, 0, 0.3) + 25], [300, 0], clamp);
  return (
    <>
      <Win to={L2 + 8}>
        <PTile x={760} y={190} s={6} v={3} color={VIO} />
        <PTile x={930} y={190} s={at(scene, 0, 0.3)} v={3} color={GRN} dx={slide} />
        <Clip x1={766} x2={1044} y={320} s={at(scene, 0, 0.3) + 26} />
        <Label x={960} y={380} start={at(scene, 0, 0.5)} center size={52} color={VIO}>primes with no partner</Label>
        <Label x={160} y={470} start={L1 + 4} size={50} color={MET}>squares</Label>
        <Label x={160} y={560} start={L1 + 4} size={50} color={MET}>× 3</Label>
        {[1, 4, 9, 16, 25, 36].map((v, i) => <Rw key={v} x={470 + i * 200} y={455} s={L1 + 8 + i * 4} tex={`${v}`} size={64} color={VIO} />)}
        {[3, 12, 27, 48, 75, 108].map((v, i) => <Rw key={v} x={470 + i * 200} y={545} s={L1 + 18 + i * 4} tex={`${v}`} size={64} color={i === 0 || i === 5 ? MET : GRN} />)}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-primes': SolPrimes,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': SolVar,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "48 × _ _ = ▢²" with an empty two-digit slot.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What Can', <span key="u">Go <span style={{ color: RED }}>Here?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <Tex tex={T`48\times`} size={110} />
        {[0, 1].map((i) => <div key={i} style={{ width: 100, height: 140, boxSizing: 'border-box', border: `8px dashed ${VIO}`, borderRadius: 22, background: '#fff' }} />)}
      </div>
      <Tex tex={T`=${tg(T`\square`)}^2`} size={120} />
    </div>
  </ThumbFrame>
);
export type { Scene };
