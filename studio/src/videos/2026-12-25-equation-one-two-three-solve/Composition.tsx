import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-equation-one-two-three-solve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GL = '#0cc281'; // left side of the equation
const VR = '#7b61ff'; // right side
const RED = '#ef4343';
const OK = C.green;
const BLUE = C.blue;
const ORG = '#f59f0a';
const GREY = '#8d9ab3';
const NEU = '#e8eaf1';
const SH = '0 6px 24px rgba(30,40,80,0.08)';

const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const LCM = (a: number | string, b: number | string) => T`\operatorname{lcm}(${a},${b})`;
const GCF = (a: number | string, b: number | string) => T`\operatorname{gcf}(${a},${b})`;
const EQ1218 = gc(T`2${LCM('n', 18)}`) + T`\,=\,` + vc(T`3${LCM('n', 12)}`);

// ---------- building blocks ----------
/** KaTeX at a position; `center` centres it on x. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start = 0, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Plain text label. */
const Lb: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start?: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; color?: string; start?: number; end?: number; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, color = C.line, start = 0, end = INF, bg = '#fff', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 28, boxShadow: SH, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TCOL = (p: number) => (p === 2 ? BLUE : p === 3 ? ORG : GREY);
/** A prime tile: 2 blue, 3 orange, any other grey. */
const Tile: React.FC<{ x: number; y: number; p: number; start?: number; end?: number; s?: number; ghost?: boolean }> = ({ x, y, p, start = 0, end = INF, s = 76, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: 16, background: ghost ? '#fff' : TCOL(p), border: ghost ? `5px dashed ${TCOL(p)}` : 'none', color: ghost ? TCOL(p) : '#fff', fontSize: s * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{p}</div>
  );
};
const TileRow: React.FC<{ x: number; y: number; ps: number[]; start?: number; gap?: number; s?: number; end?: number }> = ({ x, y, ps, start = 0, gap = 14, s = 76, end = INF }) => (
  <>{ps.map((p, i) => <Tile key={i} x={x + i * (s + gap)} y={y} p={p} start={start + i * 6} s={s} end={end} />)}</>
);

// ---------- equation header, question card, choices ----------
/** The equation, small, on top of the solution scenes. */
const Mini: React.FC<{ y?: number; size?: number; label?: boolean }> = ({ y = 120, size = 60, label = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}><Tex tex={EQ1218} size={size} /></div>
      {label && <Lb x={960} y={y + size * 1.7} size={48} color={C.muted} weight={700}>How many whole numbers n from 1 to 100?</Lb>}
    </>
  );
};

const CH = ['64', '66', '72', '75', '89'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; greenAt?: number; pulse?: Record<number, number> }> = ({ x, y, size, starts = [0, 0, 0, 0, 0], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `${fadeUp(f, starts[i], 10).transform} scale(${green ? Math.min(1.12, pop(f, greenAt)) : 1})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the balance ----------
const HALF = 400;
const panPos = (cx: number, cy: number, deg: number) => {
  const r = (deg * Math.PI) / 180;
  return { l: { x: cx - HALF * Math.cos(r), y: cy + HALF * Math.sin(r) }, r: { x: cx + HALF * Math.cos(r), y: cy - HALF * Math.sin(r) } };
};
/** Beam + pivot + two pans; deg > 0 tips the LEFT side down. */
const Balance: React.FC<{ cx: number; cy: number; deg: number; hang?: number; children?: (p: ReturnType<typeof panPos>) => React.ReactNode }> = ({ cx, cy, deg, hang = 110, children }) => {
  const p = panPos(cx, cy, deg);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <polygon points={`${cx},${cy} ${cx - 70},${cy + 200} ${cx + 70},${cy + 200}`} fill="#cfd4e2" />
        <line x1={p.l.x} y1={p.l.y} x2={p.r.x} y2={p.r.y} stroke="#6f84aa" strokeWidth={18} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={22} fill="#6f84aa" />
        {[p.l, p.r].map((q, i) => (
          <g key={i}>
            <line x1={q.x} y1={q.y} x2={q.x - 110} y2={q.y + hang} stroke="#6f84aa" strokeWidth={5} />
            <line x1={q.x} y1={q.y} x2={q.x + 110} y2={q.y + hang} stroke="#6f84aa" strokeWidth={5} />
            <rect x={q.x - 140} y={q.y + hang} width={280} height={26} rx={13} fill={i === 0 ? GL : VR} />
          </g>
        ))}
      </svg>
      {children?.(p)}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = at(scene, 1, 0.45);
  const tilt = 11 * ease(f, t4, 16) * (1 + 0.12 * Math.sin((f - t4) / 3) * (1 - ease(f, t4 + 10, 20)));
  const xs = [640, 860, 1080];
  return (
    <>
      <E x={960} y={150} center tex={EQ1218} size={96} />
      <Balance cx={960} cy={520} deg={tilt} />
      {xs.map((x, i) => (
        <Chip key={i} x={x} y={740} start={at(scene, 0, 0.3 + i * 0.22)} color={OK} soft size={42}>n = {i + 1} ✓</Chip>
      ))}
      <Chip x={1300} y={740} start={t4} color={RED} soft size={42}>n = 4 ✗</Chip>
    </>
  );
};

// ---------- question ----------
const QEq: React.FC<{ y: number; size: number; l: number; r: number }> = ({ y, size, l, r }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
      <Tex tex={(f >= l ? gc(T`2${LCM('n', 18)}`) : T`2${LCM('n', 18)}`) + T`\,=\,` + (f >= r ? vc(T`3${LCM('n', 12)}`) : T`3${LCM('n', 12)}`) + T`\ ?`} size={size} />
    </div>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [0.05, 0.25, 0.45, 0.63, 0.8].map((t) => at(scene, 2, t));
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 1740, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', boxShadow: SH, fontSize: 60, fontWeight: 700, lineHeight: 1.5, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, 0, 8) }}>
        For how many whole numbers n from <Mark on={at(scene, 0, 0.55)}>1 to 100</Mark> is
        <div style={{ height: 170 }} />
      </div>
      <QEq y={290} size={100} l={at(scene, 1, 0.3)} r={at(scene, 1, 0.68)} />
      <ChoiceRow x={150} y={600} size={72} starts={starts} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m4 = [4, 8, 12], m6 = [6, 12];
  const ring = at(scene, 0, 0.55);
  const cell = (v: number, x: number, y: number, ringed: boolean, s: number) => (
    <div key={`${y}-${v}`} style={{ position: 'absolute', left: x, top: y, width: 110, height: 76, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${ringed && f >= ring ? ORG : C.line}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8), transform: ringed && f >= ring ? `scale(${1 + 0.1 * Math.sin(Math.PI * Math.min(1, (f - ring) / 20))})` : 'none' }}>{v}</div>
  );
  const s0 = at(scene, 0, 0.35);
  return (
    <>
      <Mini y={130} size={56} />
      <Chip x={960} y={250} center start={at(scene, 0, 0.05)} color={VR} size={58}>LCM = least common multiple</Chip>
      <Lb x={170} y={380} center={false} size={48} start={s0} color={C.muted}>multiples of 4</Lb>
      <Lb x={170} y={470} center={false} size={48} start={s0} color={C.muted}>multiples of 6</Lb>
      {m4.map((v, i) => cell(v, 560 + i * 130, 372, v === 12, s0 + i * 5))}
      {m6.map((v, i) => cell(v, 560 + i * 130, 462, v === 12, s0 + 8 + i * 5))}
      <E x={1280} y={385} start={ring} tex={T`${LCM(4, 6)}=12`} size={64} />
      <Win from={at(scene, 1, 0.05)}>
        <Chip x={960} y={570} center start={at(scene, 1, 0.05)} color={GL} size={56}>how many n work?</Chip>
        <div style={{ position: 'absolute', left: 160, top: 690, width: 1600 * ease(f, at(scene, 1, 0.3), 24), height: 70, borderRadius: 18, background: NEU, border: '6px solid #cfd4e2', boxSizing: 'border-box' }} />
        <Lb x={160} y={775} center={false} size={56} start={at(scene, 1, 0.35)}>1</Lb>
        <Lb x={1760} y={775} size={56} start={at(scene, 1, 0.6)}>100</Lb>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Mini y={130} size={64} label />
    <div style={{ position: 'absolute', left: 60, top: 400, fontSize: 52, fontWeight: 800, color: C.muted }}>Which choice?</div>
    <ChoiceRow x={60} y={490} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test ----------
const COLX = [120, 380, 960, 1500];
const Test: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const row = (y: number, n: number, l: string, r: string, a: [number, number], b: [number, number], v: React.ReactNode, vAt: number, ok: boolean) => (
    <>
      <E x={COLX[0]} y={y} start={a[0]} tex={`n=${n}`} size={60} />
      <E x={COLX[1]} y={y} start={a[0]} end={a[1]} tex={LCM(n, 18) + '=' + l.split('|')[0]} size={56} />
      <E x={COLX[1]} y={y} start={a[1]} tex={gc(l.split('|')[1])} size={60} />
      <E x={COLX[2]} y={y} start={b[0]} end={b[1]} tex={LCM(n, 12) + '=' + r.split('|')[0]} size={56} />
      <E x={COLX[2]} y={y} start={b[1]} tex={vc(r.split('|')[1])} size={60} />
      <Chip x={COLX[3]} y={y} start={vAt} color={ok ? OK : RED} size={56} soft>{v}</Chip>
    </>
  );
  return (
    <>
      <Mini y={110} size={52} />
      <E x={COLX[0] + 40} y={250} tex={'n'} size={56} color={C.muted} />
      <E x={COLX[1]} y={250} tex={gc(T`2${LCM('n', 18)}`)} size={52} />
      <E x={COLX[2]} y={250} tex={vc(T`3${LCM('n', 12)}`)} size={52} />
      <div style={{ position: 'absolute', left: 100, top: 335, width: 1700, height: 5, background: C.line }} />
      {row(380, 1, '18|2\\times18=36', '12|3\\times12=36', [s(0, 0.3), s(1, 0.08)], [s(0, 0.6), s(1, 0.4)], '✓', s(1, 0.75), true)}
      {row(580, 4, '36|2\\times36=72', '12|3\\times12=36', [s(2, 0.15), s(3, 0.05)], [s(2, 0.55), s(3, 0.45)], '72 ≠ 36', s(3, 0.8), false)}
    </>
  );
};

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const slide = ease(f, s(2, 0.6), 18);
  return (
    <>
      <Mini y={110} size={52} />
      <Win to={s(2, 0)}>
        <E x={150} y={260} start={s(0, 0.1)} tex={'4='} size={80} />
        <TileRow x={310} y={262} ps={[2, 2]} start={s(0, 0.2)} s={84} />
        <Lb x={640} y={266} center={false} size={80} start={s(0, 0.55)} color={RED}>?</Lb>
        <E x={150} y={400} start={s(1, 0.4)} tex={'18='} size={80} />
        <TileRow x={380} y={402} ps={[2, 3, 3]} start={s(1, 0.45)} s={84} />
        <E x={150} y={540} start={s(1, 0.7)} tex={'12='} size={80} />
        <TileRow x={380} y={542} ps={[2, 2, 3]} start={s(1, 0.75)} s={84} />
      </Win>
      <Win from={s(2, 0)} to={s(3, 0)}>
        <Lb x={640} y={225} size={56} color={BLUE}>factors of 2</Lb>
        <Lb x={1300} y={225} size={56} color={ORG}>factors of 3</Lb>
        <E x={110} y={330} start={s(2, 0.1)} tex={'n=4'} size={60} />
        <E x={110} y={450} start={s(2, 0.2)} tex={'18'} size={60} />
        <E x={110} y={595} start={s(2, 0.55)} tex={'\\text{LCM}'} size={52} />
        <TileRow x={560} y={325} ps={[2, 2]} start={s(2, 0.1)} />
        <Lb x={1300} y={340} size={48} color={C.muted} start={s(2, 0.12)}>none</Lb>
        <TileRow x={600} y={445} ps={[2]} start={s(2, 0.2)} />
        <TileRow x={1180} y={445} ps={[3, 3]} start={s(2, 0.25)} />
        <div style={{ position: 'absolute', left: 0, top: -(1 - slide) * 120, opacity: ease(f, s(2, 0.55), 10) }}>
          <TileRow x={560} y={585} ps={[2, 2]} start={s(2, 0.55)} />
          <TileRow x={1180} y={585} ps={[3, 3]} start={s(2, 0.55)} />
        </div>
        <E x={960} y={700} center start={s(2, 0.75)} tex={`${LCM(4, 18)}=2\\cdot2\\cdot3\\cdot3=36`} size={60} />
      </Win>
      <Win from={s(3, 0)}>
        <Chip x={960} y={300} center start={s(3, 0.15)} color={VR} size={60}>equal numbers = the same count of every prime</Chip>
        <E x={560} y={470} start={s(3, 0.45)} tex={'18='} size={72} />
        <TileRow x={750} y={474} ps={[2, 3, 3]} start={s(3, 0.5)} s={70} />
        <E x={1130} y={470} start={s(3, 0.55)} tex={'18='} size={72} />
        <TileRow x={1320} y={474} ps={[2, 3, 3]} start={s(3, 0.6)} s={70} />
      </Win>
    </>
  );
};

// ---------- panels for twos / threes ----------
const PW = 800, PH = 495, PY = 330, PXL = 100, PXR = 1020;
type Tot = [number, string];
const Panel: React.FC<{ left: boolean; p: number; title: string; lcm: number[]; front: number[]; zeroFront?: number; frontLabel: string; totals: Tot[]; start: number; end?: number }> = ({
  left, p, title, lcm, front, zeroFront = INF, frontLabel, totals, start, end = INF,
}) => {
  const f = useCurrentFrame();
  const x0 = left ? PXL : PXR;
  const col = left ? GL : VR;
  const tot = [...totals].reverse().find(([s]) => f >= s);
  const S = 66, G = 6, base = PY + 340;
  const stack = (xc: number, starts: number[]) => starts.map((s, i) => <Tile key={i} x={xc} y={base - (i + 1) * (S + G)} p={p} start={s} s={S} end={end} />);
  return (
    <>
      <Box x={x0} y={PY} w={PW} h={PH} color={col} start={start} end={end} />
      <E x={x0 + PW / 2} y={PY + 12} center start={start} end={end} tex={left ? gc(T`2${LCM('n', 18)}`) : vc(T`3${LCM('n', 12)}`)} size={50} />
      <Lb x={x0 + 210} y={PY + 345} size={40} color={C.muted} start={start} end={end}>from the LCM</Lb>
      <Lb x={x0 + 560} y={PY + 345} size={40} color={C.muted} start={start} end={end}>{frontLabel}</Lb>
      {stack(x0 + 210 - S / 2, lcm)}
      {stack(x0 + 560 - S / 2, front)}
      {zeroFront < INF && <Lb x={x0 + 560} y={base - 90} size={60} color={GREY} start={zeroFront} end={end}>adds 0</Lb>}
      {tot && <E x={x0 + PW / 2} y={PY + 402} center start={tot[0]} end={end} tex={tot[1]} size={56} color={col} />}
    </>
  );
};
const Verdict: React.FC<{ items: [number, string, string][]; end?: number }> = ({ items, end = INF }) => {
  const f = useCurrentFrame();
  const v = [...items].reverse().find(([s]) => f >= s);
  if (!v || f >= end) return null;
  return <Chip x={1180} y={228} start={v[0]} color={v[2]} size={52} soft end={end}>{v[1]}</Chip>;
};
const NRow: React.FC<{ ps: [number, number][]; tags: [number, string][]; end?: number }> = ({ ps, tags, end = INF }) => {
  const f = useCurrentFrame();
  const tag = [...tags].reverse().find(([s]) => f >= s);
  return (
    <>
      <E x={100} y={235} tex={'n:'} size={60} end={end} />
      {ps.map(([p, s], i) => <Tile key={i} x={230 + i * 92} y={235} p={p} start={s} s={74} end={end} />)}
      {tag && <Lb x={560} y={245} center={false} size={46} color={C.muted} start={tag[0]} end={end}>{tag[1]}</Lb>}
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const e = s(5, 0);
  return (
    <>
      <Mini y={110} size={50} />
      <Win to={e}>
        <Lb x={960} y={186} size={46} color={BLUE} start={0}>factors of 2</Lb>
        <NRow ps={[[2, s(3, 0.1)], [2, s(4, 0.08)], [2, s(4, 0.74)]]} tags={[[s(0, 0.4), 'n odd'], [s(3, 0.1), 'one 2'], [s(4, 0.08), 'two or more']]} />
        <Panel left p={2} title="" lcm={[s(1, 0.15), s(4, 0.22), s(4, 0.8)]} front={[s(1, 0.45)]} frontLabel="the 2 in front" start={s(0, 0.55)}
          totals={[[s(1, 0.8), '1+1=2'], [s(4, 0.35), '2+1=3'], [s(4, 0.88), '3+1=4']]} />
        <Panel left={false} p={2} title="" lcm={[s(2, 0.15), s(2, 0.3), s(4, 0.8)]} front={[]} zeroFront={s(2, 0.45)} frontLabel="the 3 in front" start={s(0, 0.55)}
          totals={[[s(2, 0.75), '2+0=2'], [s(4, 0.88), '3+0=3']]} />
        <Verdict items={[[s(2, 0.85), '2 = 2', OK], [s(4, 0.45), '3 ≠ 2', RED], [s(4, 0.9), '4 ≠ 3: always one extra', RED]]} />
      </Win>
      <Win from={e}>
        <E x={960} y={280} center start={s(5, 0.2)} tex={T`2\times2=4`} size={110} />
        <Chip x={960} y={500} center start={s(5, 0.6)} color={BLUE} size={64}>n is not a multiple of 4</Chip>
      </Win>
    </>
  );
};

const Threes: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const e = s(3, 0), g = s(4, 0);
  return (
    <>
      <Mini y={110} size={50} />
      <Win to={e}>
        <Lb x={960} y={186} size={46} color={ORG} start={0}>factors of 3</Lb>
        <NRow ps={[[3, s(0, 0.45)], [3, s(2, 0.1)]]} tags={[[0, 'n has no 3'], [s(0, 0.45), 'one 3'], [s(2, 0.1), 'two or more']]} />
        <Panel left p={3} title="" lcm={[s(0, 0.6), s(0, 0.75)]} front={[]} zeroFront={s(0, 0.82)} frontLabel="the 2 in front" start={0}
          totals={[[s(0, 0.9), '2+0=2']]} />
        <Panel left={false} p={3} title="" lcm={[s(1, 0.15), s(2, 0.3)]} front={[s(1, 0.4)]} frontLabel="the 3 in front" start={0}
          totals={[[s(1, 0.65), '1+1=2'], [s(2, 0.45), '2+1=3']]} />
        <Verdict items={[[s(1, 0.8), '2 = 2', OK], [s(2, 0.55), '2 ≠ 3', RED]]} />
      </Win>
      <Win from={e} to={g}>
        <E x={960} y={260} center start={s(3, 0.1)} tex={T`3\times3=9`} size={110} />
        <Chip x={110} y={470} start={s(3, 0.02)} color={BLUE} size={52}>n is not a multiple of 4</Chip>
        <Chip x={990} y={470} start={s(3, 0.5)} color={ORG} size={52}>n is not a multiple of 9</Chip>
      </Win>
      <Win from={g}>
        <E x={110} y={260} start={g} tex={'n:'} size={60} />
        <Tile x={240} y={262} p={5} start={s(4, 0.1)} />
        <Tile x={340} y={262} p={7} start={s(4, 0.55)} />
        <Box x={100} y={400} w={800} h={320} color={GL} start={s(4, 0.1)} />
        <Box x={1020} y={400} w={800} h={320} color={VR} start={s(4, 0.1)} />
        <Lb x={500} y={415} size={46} color={C.muted} start={s(4, 0.1)}>left LCM</Lb>
        <Lb x={1420} y={415} size={46} color={C.muted} start={s(4, 0.1)}>right LCM</Lb>
        <Tile x={420} y={540} p={5} start={s(4, 0.25)} /><Tile x={1340} y={540} p={5} start={s(4, 0.25)} />
        <Tile x={520} y={540} p={7} start={s(4, 0.68)} /><Tile x={1440} y={540} p={7} start={s(4, 0.68)} />
        <Chip x={960} y={735} center start={s(4, 0.8)} color={C.muted} size={52} soft>same on both sides</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const GX = 100, GY = 120, CS = 70;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const m4 = (n: number) => n % 4 === 0;
  const m9 = (n: number) => n % 9 === 0;
  const pulseAt = s(2, 0.45);
  const both = (n: number) => n === 36 || n === 72;
  const pul = (n: number) => (both(n) && f >= pulseAt ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, (f - pulseAt) / 24)) : 1);
  const ans = s(4, 0.05);
  return (
    <>
      {Array.from({ length: 100 }, (_, k) => {
        const n = k + 1, x = GX + (k % 10) * CS, y = GY + Math.floor(k / 10) * CS;
        const a4 = s(0, 0.3 + 0.6 * (n / 100));
        const a9 = s(1, 0.2 + 0.7 * (n / 100));
        const hot = both(n) && f >= pulseAt;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: CS, height: CS, boxSizing: 'border-box', border: `3px solid ${hot ? ORG : '#cfd4e2'}`, background: hot ? '#fff3d6' : '#fff', fontSize: 38, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.ink, transform: `scale(${pul(n)})`, zIndex: hot ? 2 : 0, opacity: ease(f, 0, 6) }}>
            {n}
            <svg width={CS} height={CS} style={{ position: 'absolute', left: -3, top: -3 }}>
              {m4(n) && f >= a4 && <line x1={6} y1={CS - 6} x2={CS - 6} y2={6} stroke={BLUE} strokeWidth={7} strokeLinecap="round" />}
              {m9(n) && f >= a9 && <line x1={6} y1={6} x2={CS - 6} y2={CS - 6} stroke={ORG} strokeWidth={7} strokeLinecap="round" />}
            </svg>
          </div>
        );
      })}
      <Chip x={1000} y={130} start={s(0, 0.05)} color={BLUE} size={44}>multiples of 4</Chip>
      <E x={1000} y={205} start={s(0, 0.55)} tex={T`100\div4=25`} size={64} />
      <Chip x={1000} y={300} start={s(1, 0.05)} color={ORG} size={44}>multiples of 9</Chip>
      <E x={1000} y={375} start={s(1, 0.3)} tex={T`9\times11=99`} size={64} />
      <E x={1500} y={375} start={s(1, 0.6)} tex={T`\to 11`} size={64} />
      <Lb x={1000} y={490} center={false} size={50} start={s(2, 0.3)}>36, 72: subtracted twice</Lb>
      <E x={1620} y={475} start={s(2, 0.7)} tex={T`\to +2`} size={64} />
      <Win from={s(3, 0.1)}>
        <E x={1000} y={600} start={s(3, 0.1)} end={ans} tex={T`100-25-11+2=\,?`} size={64} />
      </Win>
      <E x={1000} y={600} start={ans} tex={T`100-25-11+2=\,\textcolor{#21c45d}{66}`} size={64} />
      {f >= ans && <Chip x={1000} y={730} start={ans} color={OK} size={64}>B ✓ 66</Chip>}
      <Confetti x={1400} y={600} start={ans} seed={7} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- solution 2: swap ----------
const Swap: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const sh = s(1, 0.3);
  return (
    <>
      <E x={960} y={90} center start={s(0, 0.2)} tex={T`${LCM('a', 'b')}=\dfrac{a\times b}{${GCF('a', 'b')}}`} size={60} />
      <Win from={s(1, 0)} to={s(2, 0)}>
        <E x={960} y={330} center start={s(1, 0.1)} end={sh} tex={T`4\times6=(2\cdot\textcolor{#f59f0a}{2})(\textcolor{#f59f0a}{2}\cdot3)`} size={78} />
        <E x={960} y={330} center start={sh} tex={T`4\times6=(2\cdot\textcolor{#f59f0a}{2})(\cancel{\textcolor{#f59f0a}{2}}\cdot3)`} size={78} />
        <E x={960} y={500} center start={s(1, 0.65)} tex={T`24\div2=12`} size={90} />
        {f >= s(1, 0.1) && f < sh && <Lb x={960} y={425} size={44} color={ORG} start={s(1, 0.1)}>the shared 2</Lb>}
      </Win>
      <E x={960} y={330} center start={s(2, 0.1)} end={s(4, 0)} tex={gc(T`2\cdot\dfrac{18n}{${GCF('n', 18)}}=\dfrac{36n}{${GCF('n', 18)}}`)} size={68} />
      <E x={960} y={545} center start={s(3, 0.1)} end={s(4, 0)} tex={vc(T`3\cdot\dfrac{12n}{${GCF('n', 12)}}=\dfrac{36n}{${GCF('n', 12)}}`)} size={68} />
      <Win from={s(4, 0)}>
        <E x={960} y={320} center start={s(4, 0)} end={s(4, 0.3)} tex={gc(T`\dfrac{36n}{${GCF('n', 18)}}`) + T`=` + vc(T`\dfrac{36n}{${GCF('n', 12)}}`)} size={72} />
        <E x={960} y={320} center start={s(4, 0.3)} tex={gc(T`\dfrac{\boxed{36n}}{${GCF('n', 18)}}`) + T`=` + vc(T`\dfrac{\boxed{36n}}{${GCF('n', 12)}}`)} size={72} />
        <Lb x={960} y={580} size={48} color={C.muted} start={s(4, 0.3)}>the tops match</Lb>
        <E x={960} y={660} center start={s(4, 0.55)} tex={gc(GCF('n', 18)) + T`=` + vc(GCF('n', 12))} size={90} />
      </Win>
    </>
  );
};

// ---------- solution 2: divisors (Venn) ----------
const VX1 = 700, VX2 = 1060, VY = 500, VR_ = 260;
const Num: React.FC<{ x: number; y: number; v: number; start: number; color?: string; ring?: number; dim?: number; glow?: number }> = ({ x, y, v, start, color = C.ink, ring = INF, dim = INF, glow = INF }) => {
  const f = useCurrentFrame();
  const r = f >= ring, d = f >= dim, g = f >= glow;
  return (
    <div style={{ position: 'absolute', left: x - 60, top: y - 36, width: 120, height: 72, boxSizing: 'border-box', borderRadius: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: r ? RED : color, border: `5px solid ${r ? RED : g ? ORG : 'transparent'}`, background: g ? '#fff3d6' : 'transparent', opacity: ease(f, start, 8) * (d ? 0.25 : 1), transform: `scale(${pop(f, start)})` }}>{v}</div>
  );
};
const Venn: React.FC<{ r1: number; r2: number; l1: string; l2: string; start: number; end?: number; cy?: number; rad?: number; x1?: number; x2?: number }> = ({ l1, l2, start, end = INF, cy = VY, rad = VR_, x1 = VX1, x2 = VX2 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={x1} cy={cy} r={rad} fill="rgba(12,194,129,0.12)" stroke={GL} strokeWidth={7} />
        <circle cx={x2} cy={cy} r={rad} fill="rgba(123,97,255,0.12)" stroke={VR} strokeWidth={7} />
      </svg>
      <Lb x={x1 - 100} y={cy - rad - 60} size={44} color={GL}>{l1}</Lb>
      <Lb x={x2 + 100} y={cy - rad - 60} size={44} color={VR}>{l2}</Lb>
    </div>
  );
};
const Divisors: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const end = s(4, 0);
  const sh = s(0, 0.55), r4 = s(1, 0.4), r9 = s(2, 0.4), dim = s(3, 0.05);
  const cx = (VX1 + VX2) / 2;
  return (
    <>
      <Win to={end}>
        <Venn r1={18} r2={12} l1="divisors of 18" l2="divisors of 12" start={0} />
        {[1, 2, 3, 6].map((v, i) => <Num key={v} x={cx} y={370 + i * 90} v={v} start={s(0, 0.55 + i * 0.07)} glow={sh} />)}
        <Num x={VX1 - 105} y={440} v={9} start={s(0, 0.12)} ring={r9} dim={dim} color={GL} />
        <Num x={VX1 - 105} y={560} v={18} start={s(0, 0.2)} ring={r9} dim={dim} color={GL} />
        <Num x={VX2 + 105} y={440} v={4} start={s(0, 0.28)} ring={r4} dim={dim} color={VR} />
        <Num x={VX2 + 105} y={560} v={12} start={s(0, 0.36)} ring={r4} dim={dim} color={VR} />
        <Chip x={1380} y={420} start={s(1, 0.5)} end={dim} color={RED} size={44} soft>multiples of 4</Chip>
        <Chip x={70} y={620} start={s(2, 0.5)} end={dim} color={RED} size={44} soft>multiples of 9</Chip>
        <E x={1100} y={62} center start={s(3, 0.1)} tex={gc(GCF('n', 18)) + T`=` + vc(GCF('n', 12))} size={56} />
        <E x={1390} y={440} start={s(3, 0.55)} tex={T`n=10`} size={60} />
        <E x={1390} y={520} start={s(3, 0.6)} tex={T`\operatorname{gcf}(10,18)=2`} size={52} />
        <E x={1390} y={595} start={s(3, 0.65)} tex={T`\operatorname{gcf}(10,12)=2`} size={52} />
        <Chip x={1390} y={675} start={s(3, 0.7)} color={OK} size={48} soft>✓</Chip>
      </Win>
      <Win from={end}>
        <E x={960} y={260} center start={s(4, 0.1)} tex={T`100-25-11+2=\textcolor{#21c45d}{66}\ \checkmark`} size={100} />
        <Chip x={960} y={500} center start={s(4, 0.45)} color={VR} size={54}>Use it when the tops match: 2 × 18 = 3 × 12</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w?: number; h?: number; head: string; at_: number; dim: number; children: React.ReactNode }> = ({ x, y, w = 870, h = 330, head, at_, dim, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, at_, 10) * (f >= dim ? 0.35 : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: SH, opacity: o, transform: `translateY(${(1 - ease(f, at_, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 28, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const d = [s(1, 0), s(2, 0), s(3, 0), s(4, 0)]; // a card dims when the next is voiced
  const big = s(4, 0);
  const strip = [[s(4, 0.1), '1–36', 560, GL], [s(4, 0.25), '37–72', 560, GL]] as const;
  return (
    <>
      <Win to={big}>
        <TCard x={60} y={130} head="A  64" at_={0} dim={d[0]}>
          <E x={50} y={100} start={s(0, 0.15)} tex={T`100-25-11=64`} size={62} />
          <div style={{ position: 'absolute', left: 50, top: 205, border: `4px dashed ${RED}`, borderRadius: 16, padding: '4px 18px', fontSize: 46, fontWeight: 800, color: RED, opacity: ease(f, s(0, 0.6), 10) }}>+ 2 (36 and 72) missing</div>
        </TCard>
        <TCard x={990} y={130} head="D  75" at_={s(1, 0)} dim={d[1]}>
          <E x={50} y={100} start={s(1, 0.15)} tex={T`100-25=75`} size={62} />
          <Lb x={50} y={205} center={false} size={48} color={RED} start={s(1, 0.55)} w={780}>but n = 9: 2·18 = 36, 3·36 = 108</Lb>
        </TCard>
        <TCard x={60} y={490} head="E  89" at_={s(2, 0)} dim={d[2]}>
          <E x={50} y={100} start={s(2, 0.15)} tex={T`100-11=89`} size={62} />
          <Lb x={50} y={205} center={false} size={48} color={RED} start={s(2, 0.45)}>but n = 4: 72 ≠ 36</Lb>
        </TCard>
        <TCard x={990} y={490} head="C  72" at_={s(3, 0)} dim={INF}>
          <E x={50} y={100} start={s(3, 0.3)} tex={T`36-9-4+1=24`} size={56} />
          <E x={50} y={190} start={s(3, 0.65)} tex={T`3\times24=72`} size={56} />
        </TCard>
      </Win>
      <Win from={big}>
        <TCard x={60} y={130} w={1800} h={700} head="C  72" at_={big} dim={INF}>
          <E x={50} y={90} start={big} tex={T`36-9-4+1=24`} size={56} />
          <E x={700} y={90} start={big} tex={T`3\times24=72`} size={56} />
          {strip.map(([st, t, w], i) => (
            <div key={i} style={{ position: 'absolute', left: 50 + i * 600, top: 220, width: w, height: 100, boxSizing: 'border-box', background: 'rgba(12,194,129,0.14)', border: `5px solid ${GL}`, borderRadius: 18, fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10) }}>{t}</div>
          ))}
          <div style={{ position: 'absolute', left: 1250, top: 220, width: 420, height: 100, display: 'flex', opacity: ease(f, s(4, 0.4), 10) }}>
            <div style={{ width: 280, height: 100, boxSizing: 'border-box', background: 'rgba(12,194,129,0.14)', border: `5px solid ${GL}`, borderRadius: '18px 0 0 18px', fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>73–100</div>
            <div style={{ width: 140, height: 100, boxSizing: 'border-box', background: 'rgba(239,67,67,0.16)', border: `5px solid ${RED}`, borderRadius: '0 18px 18px 0', fontSize: 40, fontWeight: 800, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>–108</div>
          </div>
          <Lb x={50} y={360} center={false} size={44} color={RED} start={s(4, 0.55)}>past 100, the extras:</Lb>
          <E x={50} y={430} start={s(4, 0.6)} tex={T`101,\ 102,\ 103,\ 105,\ 106,\ 107`} size={64} color={RED} />
          <E x={50} y={560} start={s(4, 0.82)} tex={T`72-6=66`} size={80} />
        </TCard>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VEQ = gc(T`2${LCM('n', 12)}`) + T`\,=\,` + vc(T`3${LCM('n', 8)}`);
const VQ: React.FC<{ qAt?: number }> = ({ qAt = 0 }) => (
  <>
    <E x={960} y={290} center start={0} tex={VEQ} size={100} />
    <Lb x={960} y={470} size={60} color={C.muted} start={qAt} weight={700}>How many n from 1 to 100?</Lb>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={140} center start={0} color={GL} size={56}>Your turn!</Chip>
    <VQ qAt={at(scene, 1, 0.1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GL} size={56}>Your turn!</Chip>
    <E x={60} y={300} start={0} tex={VEQ} size={80} />
    <Lb x={60} y={430} center={false} size={52} color={C.muted} start={0} weight={700}>How many n from 1 to 100?</Lb>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const V1 = 800, V2 = 1120, VCY = 620, VRAD = 220;
const VarSol: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const end = s(4, 0);
  const cx = (V1 + V2) / 2;
  const ans = s(4, 0.72);
  return (
    <>
      <E x={500} y={120} center start={s(0, 0.12)} tex={gc(T`2\times12=24`)} size={64} />
      <E x={1420} y={120} center start={s(0, 0.45)} tex={vc(T`3\times8=24`)} size={64} />
      <E x={960} y={215} center start={s(0, 0.7)} tex={gc(GCF('n', 12)) + T`=` + vc(GCF('n', 8))} size={64} />
      <Win from={s(1, 0)} to={end}>
        <Venn r1={12} r2={8} l1="divisors of 12" l2="divisors of 8" start={s(1, 0)} cy={VCY} rad={VRAD} x1={V1} x2={V2} />
        {[1, 2, 4].map((v, i) => <Num key={v} x={cx} y={535 + i * 85} v={v} start={s(1, 0.4 + i * 0.12)} />)}
        <Num x={V1 - 60} y={535} v={3} start={s(2, 0.15)} ring={s(2, 0.15)} />
        <Num x={V1 - 60} y={620} v={6} start={s(2, 0.25)} ring={s(2, 0.25)} />
        <Num x={V1 - 60} y={705} v={12} start={s(2, 0.35)} ring={s(2, 0.35)} />
        <Chip x={90} y={470} start={s(2, 0.4)} color={RED} size={44} soft>multiples of 3</Chip>
        <Num x={V2 + 60} y={620} v={8} start={s(2, 0.65)} ring={s(2, 0.65)} />
        <Chip x={1420} y={470} start={s(2, 0.75)} color={RED} size={44} soft>multiple of 8</Chip>
        <E x={90} y={560} start={s(3, 0.2)} tex={T`3\times33=99\to33`} size={50} />
        <E x={1380} y={560} start={s(3, 0.6)} tex={T`8\times12=96\to12`} size={50} />
      </Win>
      <Win from={end}>
        <Lb x={960} y={400} size={56} start={s(4, 0.05)}>24, 48, 72, 96 are on both lists → +4</Lb>
        <E x={960} y={510} center start={s(4, 0.3)} end={ans} tex={T`100-33-12+4=\,?`} size={96} />
        <E x={960} y={510} center start={ans} tex={T`100-33-12+4=\textcolor{#21c45d}{59}`} size={96} />
        <Confetti x={960} y={520} start={ans} seed={11} />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const row = (y: number, p: number, a: string, b: string, st: number) => (
    <>
      <Tile x={90} y={y + 4} p={p} start={st} s={84} />
      <Box x={230} y={y - 14} w={620} h={120} color={GL} start={st}><div style={{ position: 'relative', top: 8, textAlign: 'center' }}><Tex tex={a} size={64} color={GL} /></div></Box>
      <Chip x={960} y={y + 14} center start={st + 8} color={OK} size={52}>=</Chip>
      <Box x={1070} y={y - 14} w={620} h={120} color={VR} start={st}><div style={{ position: 'relative', top: 8, textAlign: 'center' }}><Tex tex={b} size={64} color={VR} /></div></Box>
    </>
  );
  return (
    <>
      {row(150, 2, '1+1=2', '2+0=2', s(0, 0.1))}
      {row(310, 3, '2+0=2', '1+1=2', s(0, 0.5))}
      <E x={960} y={540} center start={s(1, 0.05)} tex={T`100-25-11\ \textcolor{#f59f0a}{+\,2}`} size={96} />
      <Lb x={960} y={680} size={52} color={ORG} start={s(1, 0.45)}>+ 2 → 36 and 72, on both lists</Lb>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-setup': Setup,
  'sol1-twos': Twos,
  'sol1-threes': Threes,
  'sol1-count': Count,
  'sol2-swap': Swap,
  'sol2-divisors': Divisors,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a level balance with the two sides and "n = ?". No answer, no ticks, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Always', <span key="u" style={{ color: RED }}>True?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points="330,210 280,520 380,520" fill="#cfd4e2" />
        <rect x={210} y={514} width={240} height={26} rx={13} fill="#cfd4e2" />
        <line x1={115} y1={210} x2={545} y2={210} stroke="#6f84aa" strokeWidth={18} strokeLinecap="round" />
        <circle cx={330} cy={210} r={22} fill="#6f84aa" />
        <line x1={115} y1={210} x2={115} y2={290} stroke="#6f84aa" strokeWidth={5} />
        <line x1={545} y1={210} x2={545} y2={290} stroke="#6f84aa" strokeWidth={5} />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 40, transform: 'translateX(-50%)', background: C.amber, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>n = ?</div>
      <div style={{ position: 'absolute', left: 0, top: 290, width: 230, height: 190, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `8px solid ${GL}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SH }}>
        <div style={{ textAlign: 'center', lineHeight: 1.15 }}><Tex tex={T`2\,\mathrm{lcm}`} size={56} color={GL} /><br /><Tex tex={T`(n,18)`} size={56} color={GL} /></div>
      </div>
      <div style={{ position: 'absolute', left: 430, top: 290, width: 230, height: 190, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `8px solid ${VR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SH }}>
        <div style={{ textAlign: 'center', lineHeight: 1.15 }}><Tex tex={T`3\,\mathrm{lcm}`} size={56} color={VR} /><br /><Tex tex={T`(n,12)`} size={56} color={VR} /></div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
