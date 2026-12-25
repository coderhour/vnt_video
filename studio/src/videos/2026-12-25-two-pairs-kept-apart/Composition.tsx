import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-pairs-kept-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const TEAL = '#0d9488';
const SLATE = '#64748b';
const YEL = '#ffc83d';
const MET = '#8d9ab3';
const COL = [VIO, VIO, TEAL, TEAL, SLATE, SLATE, SLATE, SLATE, SLATE];
const INI = 'ABCDEFGHI';
const NM = ['Ann', 'Bob', 'Cy', 'Di'];

type KF = [number, number, number][];
type Pt = [number, number];
const RP = (i: number): Pt => [120 + 100 * i, 230];
const TCX = [220, 520, 820];
const sl = (t: number, k: number): Pt => [TCX[t] + (k === 0 ? -65 : k === 1 ? 65 : 0), k < 2 ? 500 : 610];
const VCX = [290, 750];
const vs = (t: number, k: number): Pt => [VCX[t] + (k % 2 === 0 ? -75 : 75), k < 2 ? 490 : 630];

const place = (kf: KF, f: number): Pt => {
  if (f <= kf[0][0]) return [kf[0][1], kf[0][2]];
  for (let i = 1; i < kf.length; i++) {
    if (f < kf[i][0]) {
      const [f0, x0, y0] = kf[i - 1];
      const [f1, x1, y1] = kf[i];
      const t = ease(f, f0, Math.max(1, f1 - f0));
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
  }
  const l = kf[kf.length - 1];
  return [l[1], l[2]];
};
/** step list for a badge: moves to (x, y) arriving at frame f (takes 14 frames). */
const go = (f: number, p: Pt, d = 14): [number, number, number][] => [[f - d, NaN, NaN], [f, p[0], p[1]]];
/** Build keyframes from a start point and a list of [arrive-frame, point]; each hop starts 14 frames earlier. */
const path = (from: Pt, hops: [number, Pt][], d = 14): KF => {
  const kf: KF = [[0, from[0], from[1]]];
  let cur = from;
  for (const [f, p] of hops) {
    kf.push([f - d, cur[0], cur[1]]);
    kf.push([f, p[0], p[1]]);
    cur = p;
  }
  return kf;
};
void go;

// ---------- building blocks ----------
const Bd: React.FC<{ id: number; hops?: [number, Pt][]; base?: Pt; s?: number; name?: boolean; label?: string; glow?: [number, number]; start?: number; end?: number; dim?: boolean; noGhost?: boolean }> = ({
  id, hops = [], base, s = 1, name = false, label, glow, start = -30, end = INF, dim = false, noGhost = false,
}) => {
  const f = useCurrentFrame();
  const b = base ?? RP(id);
  const kf = path(b, hops);
  const [x, y] = place(kf, f);
  const p = ease(f, start, 8);
  if (f >= end) return null;
  const away = !noGhost && Math.hypot(x - b[0], y - b[1]) > 20;
  const g = glow && f >= glow[0] && f < glow[1];
  const R = 42 * s;
  const nm = label ?? (name && id < 4 ? NM[id] : undefined);
  return (
    <>
      {away && <div style={{ position: 'absolute', left: b[0] - R, top: b[1] - R, width: R * 2, height: R * 2, boxSizing: 'border-box', borderRadius: '50%', border: `4px dashed ${COL[id]}`, opacity: 0.28 }} />}
      <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: p * (dim ? 0.4 : 1), zIndex: 2 }}>
        <div style={{ position: 'absolute', left: -R, top: -R, width: R * 2, height: R * 2, borderRadius: '50%', background: COL[id], border: '4px solid #fff', boxSizing: 'border-box', boxShadow: g ? `0 0 0 6px ${YEL}, 0 0 26px ${YEL}` : '0 3px 8px rgba(30,40,80,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 46 * s, fontWeight: 900, transform: `scale(${0.6 + 0.4 * p})` }}>{INI[id]}</div>
        {nm && <div style={{ position: 'absolute', left: -80, top: y > 400 ? -R - 46 : R + 2, width: 160, textAlign: 'center', fontSize: 40 * Math.max(0.8, s), fontWeight: 900, color: COL[id], lineHeight: 1.1 }}>{nm}</div>}
      </div>
    </>
  );
};

const Tray: React.FC<{ cx: number; cy?: number; w?: number; h?: number; n?: number; slotAt?: (k: number) => Pt; start?: number; end?: number; pulse?: number; kf?: KF; tag?: string; tagAt?: number; tagGlow?: [number, number]; vary?: boolean }> = ({
  cx, cy = 560, w = 270, h = 330, n = 3, slotAt, start = -20, end = INF, pulse = INF, kf, tag, tagAt = 0, tagGlow, vary = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const [x, y] = kf ? place(kf, f) : [cx, cy];
  const p = ease(f, start, 10);
  const pl = f >= pulse && f < pulse + 24 ? Math.sin(Math.PI * (f - pulse) / 24) : 0;
  const tg = tagGlow && f >= tagGlow[0] && f < tagGlow[1];
  void vary;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.07)', opacity: p, transform: `scale(${(0.94 + 0.06 * p) * (1 + 0.05 * pl)})` }}>
        {slotAt && range(n).map((k) => {
          const [sx, sy] = slotAt(k);
          return <div key={k} style={{ position: 'absolute', left: sx - cx + w / 2 - 50 - 6, top: sy - cy + h / 2 - 50 - 6, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `4px dashed ${MET}`, opacity: 0.45 }} />;
        })}
      </div>
      {tag && f >= tagAt && (
        <div style={{ position: 'absolute', left: x - 150, top: y - h / 2 - 66, width: 300, textAlign: 'center', fontSize: 44, fontWeight: 900, color: tg ? '#fff' : VIO, ...fadeUp(f, tagAt, 8) }}>
          <span style={{ background: tg ? VIO : 'transparent', borderRadius: 14, padding: '2px 14px' }}>{tag}</span>
        </div>
      )}
    </>
  );
};

const Ring: React.FC<{ x: number; y: number; start: number; end?: number; r?: number }> = ({ x, y, start, end = INF, r = 54 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = 1 + 0.12 * Math.sin((f - start) / 4);
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, boxSizing: 'border-box', borderRadius: '50%', border: `7px solid ${YEL}`, boxShadow: `0 0 22px ${YEL}`, transform: `scale(${k})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)), zIndex: 3 }} />;
};

const Lock: React.FC<{ p: Pt; q: Pt; start: number; end?: number }> = ({ p, q, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  const k = ease(f, start, 8);
  return (
    <>
      <div style={{ position: 'absolute', left: p[0], top: my - 9, width: (q[0] - p[0]) * k, height: 18, borderRadius: 9, background: RED, zIndex: 1 }} />
      <svg width={52} height={60} viewBox="0 0 64 74" style={{ position: 'absolute', left: mx - 26, top: my - 62, transform: `scale(${pop(f, start + 4)})`, zIndex: 4 }}>
        <path d="M16 34 V22 a16 16 0 0 1 32 0 V34" fill="none" stroke="#7a1f1f" strokeWidth={8} />
        <rect x={6} y={32} width={52} height={38} rx={9} fill={RED} />
        <circle cx={32} cy={50} r={6} fill="#fff" />
      </svg>
    </>
  );
};

const XM: React.FC<{ cx: number; cy: number; start: number; end?: number; s?: number }> = ({ cx, cy, start, end = INF, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: cx - 45, top: cy - 45, transform: `scale(${pop(f, start) * s})`, zIndex: 5 }}>
      <circle r={40} fill="#fff" stroke={RED} strokeWidth={6} />
      <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

const Lab: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 72, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px)`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** Rule chip: pair 0 = Ann | Bob, pair 1 = Cy | Di. */
const Rule: React.FC<{ x: number; y: number; k: 0 | 1; start: number; end?: number; glow?: [number, number]; dim?: boolean; cross?: number; size?: number }> = ({ x, y, k, start, end = INF, glow, dim = false, cross = INF, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = k === 0 ? VIO : TEAL;
  const g = glow && f >= glow[0] && f < glow[1];
  const out = f >= cross;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: (dim ? 0.4 : 1) * ease(f, start, 8), transform: `scale(${pop(f, start) * (g ? 1.08 : 1)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: '#fff', border: `5px solid ${out ? RED : col}`, color: col, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: g ? `0 0 0 6px ${YEL}, 0 0 24px ${YEL}` : '0 4px 14px rgba(30,40,80,0.10)', display: 'flex', gap: 16, alignItems: 'center' }}>
      <span>{k === 0 ? 'Ann' : 'Cy'}</span><span style={{ color: RED }}>|</span><span>{k === 0 ? 'Bob' : 'Di'}</span>
      {out && <XM cx={-38} cy={30} start={cross} s={0.7} />}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Scribble: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={110} height={90} viewBox="0 0 110 90" style={{ position: 'absolute', left: x - 55, top: y - 45, transform: `scale(${pop(f, start)}) scaleY(-1)`, zIndex: 4 }}>
      <path d="M8 8 H102 a6 6 0 0 1 6 6 V58 a6 6 0 0 1 -6 6 H66 L55 82 L48 64 H8 a6 6 0 0 1 -6 -6 V14 a6 6 0 0 1 6 -6 Z" fill="#fff" stroke={RED} strokeWidth={4} />
      <path d="M18 44 L34 20 L48 46 L62 20 L76 46 L92 22" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card, choices ----------
const CH = ['120', '140', '160', '210', '280'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; m?: number[]; variant?: boolean }> = ({ x, y, w, sz, m = [INF, INF, INF, INF, INF], variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? <>Eight people are split into {mk(m[0], 'two teams of 4')}, {mk(m[1], 'where the teams are not named or ordered')}. {mk(m[2], 'Ann and Bob must be on different teams, and Cy and Di must be on different teams.')} In {mk(m[3], 'how many ways')} can the teams be formed?</>
        : <>Nine people are split into {mk(m[0], 'three teams of 3')}, where the teams are {mk(m[1], 'not named or ordered')}. {mk(m[2], 'Ann and Bob')} must be on different teams, and {mk(m[3], 'Cy and Di')} must be on different teams. In {mk(m[4], 'how many ways')} can the teams be formed?</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: (i: number) => number; greenAt?: number; plain?: boolean; gap?: number }> = ({ x, y, size, start = () => 0, greenAt = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 8), background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.12, pop(f, greenAt)) : 1})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- overlap diagram (circles A with B / C with D inside "all 280") ----------
type Tok = { v: '-1' | '+1'; from: Pt; to: Pt; at: number; dur?: number; out?: number };
const Venn: React.FC<{ show: number; end?: number; tx?: number; ty?: number; s?: number; toks?: Tok[]; glowAt?: number; label?: boolean }> = ({ show, end = INF, tx = 0, ty = 0, s = 1, toks = [], glowAt = INF, label = true }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const o = ease(f, show, 10) * (1 - ease(f, end - 7, 7));
  const glow = f >= glowAt ? 0.5 + 0.25 * Math.sin((f - glowAt) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px,${ty}px) scale(${s})`, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <defs><clipPath id="lensA"><circle cx={400} cy={480} r={210} /></clipPath></defs>
        <rect x={80} y={200} width={880} height={560} rx={28} fill="#fff" stroke={MET} strokeWidth={6} />
        <circle cx={400} cy={480} r={210} fill={VIO} fillOpacity={0.16} stroke={VIO} strokeWidth={7} />
        <circle cx={640} cy={480} r={210} fill={TEAL} fillOpacity={0.16} stroke={TEAL} strokeWidth={7} />
        <circle cx={640} cy={480} r={210} fill={RED} fillOpacity={glow * 0.5} clipPath="url(#lensA)" />
        {label && (
          <>
            <text x={520} y={250} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>all 280</text>
            <text x={318} y={420} textAnchor="middle" fontSize={42} fontWeight={900} fill={VIO}>A with B</text>
            <text x={735} y={420} textAnchor="middle" fontSize={42} fontWeight={900} fill={TEAL}>C with D</text>
            <text x={520} y={715} textAnchor="middle" fontSize={50} fontWeight={900} fill={RED}>{f >= glowAt ? 'both' : ''}</text>
          </>
        )}
        {toks.map((t, i) => {
          if (f < t.at - 4 || f >= (t.out ?? INF)) return null;
          const k = ease(f, t.at + 6, t.dur ?? 24);
          const x = t.from[0] + (t.to[0] - t.from[0]) * k, y = t.from[1] + (t.to[1] - t.from[1]) * k;
          const col = t.v === '-1' ? RED : OK;
          return (
            <g key={i} transform={`translate(${x},${y}) scale(${pop(f, t.at)})`}>
              <circle r={35} fill={col} stroke="#fff" strokeWidth={4} />
              <text y={13} textAnchor="middle" fontSize={36} fontWeight={900} fill="#fff">{t.v === '-1' ? '−1' : '+1'}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(1, 0.05)) / 40))));
  return (
    <>
      {range(9).map((i) => <Bd key={i} id={i} name={i < 4} start={-30} />)}
      <Scribble x={170} y={350} start={L(0, 0.4)} />
      <Scribble x={370} y={350} start={L(0, 0.72)} />
      {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k2) => sl(t, k2)} pulse={L(1, 0.1)} />)}
      <Lab x={1440} y={430} start={L(1, 0.05)} size={92 + Math.round(k * 4)} weight={900} color={VIO}>How many ways?</Lab>
    </>
  );
};

const SMALL = (i: number): Pt => [100 + 68 * i, 150];
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const smallTrays = (
    <>
      {range(3).map((t) => <Tray key={t} cx={1340 + t * 220} cy={620} w={190} h={230} start={-20} />)}
    </>
  );
  void k;
  return (
    <>
      {range(9).map((i) => <Bd key={i} id={i} base={SMALL(i)} s={0.6} hops={[]} start={-30} />)}
      <QCard x={60} y={240} w={1140} sz={46} m={[L(0, 0.5), L(0, 0.78), L(1, 0.05), L(1, 0.62), L(2, 0.4)]} />
      <ChoiceRow x={60} y={700} size={48} start={(i) => (i < 3 ? L(3, 0.1 + 0.3 * i) : L(4, 0.1 + 0.45 * (i - 3)))} />
      <Rule x={1260} y={230} k={0} start={L(1, 0.1)} />
      <Rule x={1260} y={330} k={1} start={L(1, 0.65)} />
      {smallTrays}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw = L(0, 0.5);
  const teams: number[][] = [[0, 2, 4], [1, 5, 6], [3, 7, 8]];
  const cxs = (t: number): KF => {
    if (t === 0) return [[0, 220, 560], [sw, 220, 560], [sw + 14, 370, 470], [sw + 28, 520, 560]];
    if (t === 1) return [[0, 520, 560], [sw, 520, 560], [sw + 14, 370, 650], [sw + 28, 220, 560]];
    return [[0, 820, 560]];
  };
  return (
    <>
      {teams.map((m, t) => {
        const kf = cxs(t);
        return (
          <div key={t}>
            <Tray cx={TCX[t]} kf={kf} start={-20} />
            {m.map((id, k) => {
              const off: Pt = [sl(0, k)[0] - 220, sl(0, k)[1] - 560];
              const base: Pt = [kf[0][1] + off[0], kf[0][2] + off[1]];
              const hops: [number, Pt][] = t < 2 ? [[sw + 28, [kf[kf.length - 1][1] + off[0], kf[kf.length - 1][2] + off[1]]]] : [];
              return <BdTeam key={id} id={id} kf={kf} off={off} base={base} hops={hops} name={id < 4} />;
            })}
          </div>
        );
      })}
      <Lab x={1440} y={320} start={L(0, 0.62)} size={80} weight={900} color={GRN}>Same split!</Lab>
      <Rule x={1060} y={480} k={0} start={L(1, 0.05)} glow={[L(1, 0.35), L(1, 0.7)]} />
      <Rule x={1060} y={580} k={1} start={L(1, 0.1)} glow={[L(1, 0.5), L(1, 0.85)]} />
      <Lab x={1060} y={700} start={L(1, 0.55)} size={52} center={false} color={C.ink}>Keep both pairs apart</Lab>
    </>
  );
};
/** A badge that rides with a moving tray. */
const BdTeam: React.FC<{ id: number; kf: KF; off: Pt; base: Pt; hops: [number, Pt][]; name?: boolean }> = ({ id, kf, off, name }) => {
  const f = useCurrentFrame();
  const [x, y] = place(kf, f);
  return <Bd id={id} base={[x + off[0], y + off[1]]} name={name} start={-30} />;
};

const QPanel: React.FC<{ scene: Scene; countdown?: boolean; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard x={60} y={160} w={1140} sz={46} variant={variant} />
    {!variant && <ChoiceRow x={60} y={620} size={48} />}
    {variant && <>
      <Rule x={60} y={620} k={0} start={0} />
      <Rule x={560} y={620} k={1} start={0} />
    </>}
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);
const Pause: SceneComponent = ({ scene }) => <QPanel scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <QPanel scene={scene} variant />;

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mvA = L(1, 0.35);
  const mvE = L(3, 0.78);
  const mvB = L(4, 0.4);
  const mvG = L(5, 0.58);
  const mv3 = L(5, 0.88);
  const hops: Record<number, [number, Pt][]> = {
    0: [[mvA, sl(0, 0)]],
    4: [[mvE, sl(0, 1)]],
    5: [[mvE, sl(0, 2)]],
    1: [[mvB, sl(1, 0)]],
    6: [[mvG, sl(1, 1)]],
    7: [[mvG, sl(1, 2)]],
    2: [[mv3, sl(2, 0)]],
    3: [[mv3, sl(2, 1)]],
    8: [[mv3, sl(2, 2)]],
  };
  const glowOthers: [number, number] = [L(1, 0.5), L(2)];
  return (
    <>
      {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k) => sl(t, k)} />)}
      {range(9).map((i) => {
        let glow: [number, number] | undefined;
        if (i >= 1) glow = i === 4 || i === 5 ? [L(1, 0.5), L(2)] : undefined;
        if (i === 4 || i === 5) glow = [L(3, 0.7), mvE + 4];
        if ([2, 3, 6, 7, 8].includes(i)) glow = [L(4, 0.55), L(5, 0.3)];
        if (i !== 0 && i !== 4 && i !== 5 && i !== 1 && ![2, 3, 6, 7, 8].includes(i)) glow = undefined;
        if (i >= 1 && i !== 4 && i !== 5 && i < 9 && glowOthers[0] < 0) glow = undefined;
        return <Bd key={i} id={i} name={i < 4 || [4, 5].includes(i) ? false : false} label={i === 4 ? 'Eli' : i === 5 ? 'Fay' : i < 4 ? NM[i] : undefined} hops={hops[i]} glow={glow} />;
      })}
      <Rule x={1020} y={150} k={0} start={-20} dim size={44} />
      <Rule x={1420} y={150} k={1} start={-20} dim size={44} />
      <Ring x={sl(0, 1)[0]} y={sl(0, 1)[1]} start={L(1, 0.45)} end={L(2)} />
      <Ring x={sl(0, 2)[0]} y={sl(0, 2)[1]} start={L(1, 0.45)} end={L(2)} />
      <Eq x={1020} y={290} start={L(2, 0.45)} tex={T`8\times7 = 56`} />
      <Chip x={1620} y={310} start={L(3, 0.05)} end={L(3, 0.4)} color={SLATE} soft size={46}>E, F</Chip>
      <Chip x={1620} y={390} start={L(3, 0.1)} end={L(3, 0.4)} color={SLATE} soft size={46}>F, E</Chip>
      <Chip x={1620} y={350} start={L(3, 0.4)} color={SLATE} soft size={46}>E, F</Chip>
      <Eq x={1020} y={400} start={L(3, 0.55)} tex={T`56\div2 = 28`} />
      <Eq x={1020} y={530} start={L(5, 0.3)} tex={T`(5\times4)\div2 = 10`} />
      <Eq x={1020} y={660} start={L(6, 0.45)} tex={T`28\times10 = 280`} color={OK} />
      <Chip x={1640} y={680} start={L(6, 0.6)} color={VIO} soft size={46}>all splits</Chip>
    </>
  );
};

const Bad: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rest1 = [2, 3, 5, 6, 7, 8];
  const slots1: Pt[] = [sl(1, 0), sl(1, 1), sl(1, 2), sl(2, 0), sl(2, 1), sl(2, 2)];
  const mvRest = L(2, 0.38);
  const back = L(3, 0.05);
  const lockCD = L(3, 0.2);
  const hops = (id: number): [number, Pt][] => {
    const R = RP(id);
    if (id === 0) return [[L(0, 0.35), sl(0, 0)], [back, R]];
    if (id === 1) return [[L(0, 0.55), sl(0, 1)], [back, R]];
    if (id === 4) return [[L(1, 0.72), sl(0, 2)], [back, R]];
    if (id === 2) return [[mvRest, slots1[0]], [back, R], [lockCD, sl(0, 0)]];
    if (id === 3) return [[mvRest, slots1[1]], [back, R], [lockCD + 6, sl(0, 1)]];
    const k = rest1.indexOf(id);
    return [[mvRest, slots1[k]], [back, R]];
  };
  return (
    <>
      {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k) => sl(t, k)} />)}
      {range(9).map((i) => {
        let glow: [number, number] | undefined;
        if (i !== 0 && i !== 1) glow = [L(1, 0.35), L(1, 0.72)];
        if (i === 4) glow = [L(1, 0.35), L(1, 0.72)];
        return <Bd key={i} id={i} label={i < 4 ? NM[i] : undefined} hops={hops(i)} glow={glow} />;
      })}
      <Lock p={sl(0, 0)} q={sl(0, 1)} start={L(0, 0.55)} end={back} />
      <Lock p={sl(0, 0)} q={sl(0, 1)} start={lockCD + 10} />
      <Chip x={330} y={735} start={L(1, 0.4)} end={L(1, 0.95)} color={VIO} soft size={50} center>7 choices</Chip>
      <Eq x={1020} y={180} start={L(2, 0.35)} end={back} tex={T`(5\times4)\div2 = 10`} />
      <Eq x={1020} y={300} start={L(2, 0.7)} tex={T`7\times10 = 70`} color={VIO} />
      <Chip x={1520} y={310} start={L(2, 0.75)} color={VIO} soft size={46}>A with B</Chip>
      <Eq x={1020} y={470} start={L(3, 0.65)} tex={T`7\times10 = 70`} color={TEAL} />
      <Chip x={1520} y={480} start={L(3, 0.7)} color={TEAL} soft size={46}>C with D</Chip>
    </>
  );
};

const lensTokens = (s0: number): Tok[] => [
  { v: '-1', from: [300, 520], to: [475, 520], at: s0 },
  { v: '-1', from: [740, 520], to: [565, 520], at: s0 + 10 },
];
const Overlap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mvE = L(3, 0.62);
  const mvF = L(3, 0.92);
  const mv3 = L(4, 0.72);
  const L2 = L(2), L5 = L(5), L1 = L(1);
  const hops = (id: number): [number, Pt][] => {
    if (id === 0) return [[L2 + 12, sl(0, 0)]];
    if (id === 1) return [[L2 + 14, sl(0, 1)]];
    if (id === 2) return [[L2 + 16, sl(1, 0)]];
    if (id === 3) return [[L2 + 18, sl(1, 1)]];
    if (id === 4) return [[mvE, sl(0, 2)]];
    if (id === 5) return [[mvF, sl(1, 2)]];
    return [[mv3, sl(2, id - 6)]];
  };
  const bounce = L(2, 0.5);
  return (
    <>
      <Win from={0} to={L1}>
        {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k) => sl(t, k)} />)}
        {range(9).map((i) => <Bd key={i} id={i} label={i < 4 ? NM[i] : undefined} />)}
        <Eq x={1020} y={300} start={L(0, 0.45)} tex={T`280-70-70 = 140`} />
        <Lab x={1100} y={450} start={L(0, 0.75)} size={80} weight={900} color={VIO} center={false}>Done?</Lab>
      </Win>
      <Eq x={1020} y={150} start={L1} end={L(5, 0.0)} tex={T`280-70-70 = 140`} size={56} />
      <Venn show={L1} end={L2} toks={lensTokens(L(1, 0.35))} glowAt={L(1, 0.6)} />
      <Lab x={1020} y={420} start={L(1, 0.2)} end={L2} size={52} w={840} center={false} color={RED}>Some splits break BOTH rules</Lab>
      <Win from={L2} to={L5}>
        {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k) => sl(t, k)} />)}
      </Win>
      {range(9).map((i) => {
        const showFrom = L2 - 2;
        const hide = (f: number) => f;
        void hide;
        return <OvBd key={i} id={i} show={showFrom} from={L(0, 0.3)} hops={hops(i)} L2={L2} L1={L1} L5={L5} bounce={bounce} glow={i === 4 ? [L(3, 0.25), mvE] : i === 5 ? [L(3, 0.6), mvF] : i >= 6 ? undefined : undefined} L3={L(3)} L4={L(4)} />;
      })}
      <Ring x={sl(0, 2)[0]} y={sl(0, 2)[1]} start={bounce} end={bounce + 40} />
      <XM cx={340} cy={640} start={bounce + 14} end={bounce + 40} s={0.8} />
      <Lock p={sl(0, 0)} q={sl(0, 1)} start={L2 + 20} end={L5} />
      <Lock p={sl(1, 0)} q={sl(1, 1)} start={L2 + 26} end={L5} />
      <Chip x={220} y={735} start={L(3, 0.15)} end={mvE + 20} color={VIO} soft size={46} center>5 choices</Chip>
      <Chip x={520} y={735} start={L(3, 0.7)} end={mvF + 20} color={TEAL} soft size={46} center>4 choices</Chip>
      <Eq x={1020} y={300} start={L(4, 0.3)} end={L5} tex={T`5\times4 = 20`} />
      {/* L5: small diagram, +1 cancels one -1 */}
      <Venn show={L5} end={L(6)} tx={20} ty={190} s={0.62} toks={[
        { v: '-1', from: [475, 520], to: [475, 520], at: L5 - 40, dur: 1, out: L(5, 0.55) },
        { v: '-1', from: [565, 520], to: [565, 520], at: L5 - 40, dur: 1 },
        { v: '+1', from: [520, 330], to: [475, 520], at: L(5, 0.15), dur: 30, out: L(5, 0.6) },
      ]} glowAt={L5} />
      <Eq x={1020} y={300} start={L(5, 0.55)} end={L(6)} tex={T`+20`} color={OK} size={110} />
      <Eq x={480} y={260} start={L(6, 0.05)} tex={T`140+20 =`} color={OK} size={96} />
      <Eq x={1090} y={260} start={L(6, 0.55)} tex={T`160`} color={OK} size={96} />
      <ChoiceRow x={330} y={560} size={56} start={() => L(6, 0.5)} greenAt={L(6, 0.8)} />
      <Chime start={L(6) + scene.lines[6].frames - 8} />
    </>
  );
};
/** Badge for sol1-overlap that shows only from the trays phase (L2) on, back in the row until then. */
const OvBd: React.FC<{ id: number; show: number; from: number; hops: [number, Pt][]; L1: number; L2: number; L5: number; L3: number; L4: number; bounce: number; glow?: [number, number] }> = ({ id, hops, L1, L5, glow, L2, bounce }) => {
  const f = useCurrentFrame();
  if (f >= L1 && f < L2 - 2) return null;
  if (f >= L5) return null;
  const lab = id < 4 ? NM[id] : undefined;
  if (f < L1) return <Bd id={id} label={lab} />;
  // C and D bounce on the way: nudge toward tray 1's free slot, then back
  void bounce;
  return <Bd id={id} label={lab} base={RP(id)} hops={hops} glow={glow} start={L2 - 2} />;
};

const Sol2Start: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const lift = L(0, 0.55);
  const LP = (i: number): Pt => [1100 + 140 * i, 330];
  const CD: Pt[] = [[1380, 330], [1520, 330]];
  return (
    <>
      <Tray cx={TCX[0]} slotAt={(k) => sl(0, k)} tag="Ann's team" tagAt={L(1, 0.55)} tagGlow={[L(2, 0.02), L(2, 0.22)]} />
      <Tray cx={TCX[1]} slotAt={(k) => sl(1, k)} tag="Bob's team" tagAt={L(1, 0.6)} tagGlow={[L(2, 0.29), L(2, 0.44)]} />
      <Tray cx={TCX[2]} slotAt={(k) => sl(2, k)} tag="third team" tagAt={L(1, 0.68)} tagGlow={[L(2, 0.49), L(2, 0.67)]} />
      {range(9).map((i) => {
        let hops: [number, Pt][] = [];
        if (i === 0) hops = [[lift, LP(0)], [L(1, 0.3), sl(0, 0)]];
        if (i === 1) hops = [[lift, LP(1)], [L(1, 0.4), sl(1, 0)]];
        if (i === 2) hops = [[lift, LP(2)], [L(1, 0.5), CD[0]]];
        if (i === 3) hops = [[lift, LP(3)], [L(1, 0.5) + 4, CD[1]]];
        return <Bd key={i} id={i} label={i < 4 ? NM[i] : undefined} hops={hops} glow={i < 4 ? [lift, lift + 24] : undefined} />;
      })}
      <Lab x={1450} y={420} start={L(2, 0.7)} size={90} weight={900} color={VIO}>? ?</Lab>
      <Lab x={1100} y={540} start={L(2, 0.72)} size={52} w={720} center={false}>where do Cy and Di go?</Lab>
    </>
  );
};

const Case1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CD: Pt[] = [[1380, 330], [1520, 330]];
  const sw = L(0, 0.5);
  const e = L(1, 0.4), fy = L(1, 0.85), g3 = L(2, 0.3);
  const hops = (i: number): [number, Pt][] => {
    if (i === 2) return [[L(0, 0.2), sl(0, 1)], [sw, sl(1, 1)]];
    if (i === 3) return [[L(0, 0.2) + 4, sl(1, 1)], [sw, sl(0, 1)]];
    if (i === 4) return [[e, sl(0, 2)]];
    if (i === 5) return [[fy, sl(1, 2)]];
    if (i >= 6) return [[g3, sl(2, i - 6)]];
    return [];
  };
  return (
    <>
      <Tray cx={TCX[0]} slotAt={(k) => sl(0, k)} tag="Ann's team" tagAt={-10} />
      <Tray cx={TCX[1]} slotAt={(k) => sl(1, k)} tag="Bob's team" tagAt={-10} />
      <Tray cx={TCX[2]} slotAt={(k) => sl(2, k)} tag="third team" tagAt={-10} />
      {range(9).map((i) => {
        let base: Pt | undefined;
        if (i === 0) base = sl(0, 0);
        if (i === 1) base = sl(1, 0);
        if (i === 2) base = CD[0];
        if (i === 3) base = CD[1];
        return <Bd key={i} id={i} base={base} label={i < 4 ? NM[i] : undefined} hops={hops(i)} glow={i === 4 ? [L(1, 0.15), e] : i === 5 ? [L(1, 0.6), fy] : undefined} />;
      })}
      <Chip x={1020} y={170} start={-10} color={VIO} size={56}>Case 1</Chip>
      <Chip x={1020} y={290} start={L(0, 0.78)} color={GRN} soft size={52}>2 ways</Chip>
      <Chip x={220} y={735} start={L(1, 0.2)} end={e + 24} color={VIO} soft size={50} center>5 choices</Chip>
      <Chip x={520} y={735} start={L(1, 0.65)} end={fy + 24} color={VIO} soft size={50} center>4 choices</Chip>
      <Ring x={sl(0, 2)[0]} y={sl(0, 2)[1]} start={L(1, 0.15)} end={e} />
      <Ring x={sl(1, 2)[0]} y={sl(1, 2)[1]} start={L(1, 0.6)} end={fy} />
      <Eq x={1020} y={440} start={L(2, 0.55)} tex={T`2\times5\times4 = 40`} color={OK} />
    </>
  );
};

const Case2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CD: Pt[] = [[1380, 330], [1520, 330]];
  const g1 = L(0, 0.5);
  const eDrop = L(2, 0.5);
  const fg = L(3, 0.8);
  const hi = L(4, 0.5);
  const hops = (i: number): [number, Pt][] => {
    if (i === 3) return [[g1, sl(2, 0)]];
    if (i === 2) return [[g1 + 6, sl(0, 1)]];
    if (i === 4) return [[eDrop, sl(0, 2)]];
    if (i === 5 || i === 6) return [[fg, sl(1, i - 4)]];
    if (i === 7 || i === 8) return [[hi, sl(2, i - 6)]];
    return [];
  };
  const cell = (r: number, c: number): Pt => [1390 + c * 280, 340 + r * 100];
  const showCells = L(5, 0.2);
  return (
    <>
      <Tray cx={TCX[0]} slotAt={(k) => sl(0, k)} tag="Ann's team" tagAt={-10} />
      <Tray cx={TCX[1]} slotAt={(k) => sl(1, k)} tag="Bob's team" tagAt={-10} />
      <Tray cx={TCX[2]} slotAt={(k) => sl(2, k)} tag="third team" tagAt={-10} />
      {range(9).map((i) => {
        let base: Pt | undefined;
        if (i === 0) base = sl(0, 0);
        if (i === 1) base = sl(1, 0);
        if (i === 2) base = CD[0];
        if (i === 3) base = CD[1];
        const glow = i === 5 || i === 6 || i === 7 || i === 8 ? [L(3, 0.35), L(3, 0.8)] as [number, number] : undefined;
        return <Bd key={i} id={i} base={base} label={i < 4 ? NM[i] : undefined} hops={hops(i)} glow={glow} noGhost={i === 2 || i === 3} />;
      })}
      <Chip x={1020} y={150} start={-10} end={L(7)} color={VIO} size={56}>Case 2</Chip>
      <Chip x={1280} y={150} start={-10} end={L(7)} color={GRN} soft size={52}>Case 1: 40</Chip>
      {/* table */}
      <Win from={L(1, 0.1)} to={L(7, 0.0)}>
        <Lab x={1390} y={252} start={0} size={34} color={C.muted} weight={800}>other with Ann</Lab>
        <Lab x={1670} y={252} start={0} size={34} color={C.muted} weight={800}>other with Bob</Lab>
        <Lab x={1000} y={316} start={0} size={42} center={false} weight={800}>Di on third</Lab>
        <Lab x={1000} y={416} start={0} size={42} center={false} weight={800}>Cy on third</Lab>
      </Win>
      <TableCells L={L} showCells={showCells} cell={cell} />
      <Chip x={1020} y={490} start={L(1, 0.8)} end={L(7)} color={GRN} soft size={46}>4 ways</Chip>
      <Chip x={220} y={735} start={L(2, 0.25)} end={eDrop + 24} color={VIO} soft size={50} center>5 choices</Chip>
      <Ring x={sl(0, 2)[0]} y={sl(0, 2)[1]} start={L(2, 0.2)} end={eDrop} />
      <Ring x={sl(1, 1)[0]} y={sl(1, 1)[1]} start={L(3, 0.15)} end={fg} />
      <Ring x={sl(1, 2)[0]} y={sl(1, 2)[1]} start={L(3, 0.15)} end={fg} />
      <Eq x={1020} y={580} start={L(3, 0.6)} end={L(5)} tex={T`(4\times3)\div2 = 6`} size={64} />
      <Eq x={1020} y={670} start={L(4, 0.55)} end={L(5)} tex={T`5\times6 = 30`} size={64} color={OK} />
      <Eq x={1020} y={580} start={L(5, 0.45)} end={L(7)} tex={T`4\times30 = 120`} size={64} />
      <Eq x={1020} y={670} start={L(6, 0.4)} end={L(7)} tex={T`40+120 = 160`} size={64} color={OK} />
      <Chime start={L(6) + Math.round(scene.lines[6].frames * 0.8)} />
      <Win from={L(7, 0.05)}>
        <Card y={200} k={0}>Solution 1: bad splits are quick to count</Card>
        <Card y={480} k={1}>Solution 2: only a few cases</Card>
      </Win>
    </>
  );
};
const Card: React.FC<{ y: number; k: number; children: React.ReactNode }> = ({ y, k, children }) => (
  <div style={{ position: 'absolute', left: 1020, top: y, width: 840, boxSizing: 'border-box', background: '#fff', border: `6px solid ${k === 0 ? VIO : TEAL}`, borderRadius: 30, padding: '24px 36px', fontSize: 54, fontWeight: 900, color: k === 0 ? VIO : TEAL, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const TableCells: React.FC<{ L: (i: number, t?: number) => number; showCells: number; cell: (r: number, c: number) => Pt }> = ({ L, showCells, cell }) => {
  const f = useCurrentFrame();
  if (f < L(1, 0.1) || f >= L(7)) return null;
  return (
    <>
      {[0, 1].flatMap((r) => [0, 1].map((c) => {
        const lit = r === 0 && c === 0 && f >= L(2, 0.05);
        const done = f >= showCells;
        const [x, y] = cell(r, c);
        return (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: x - 100, top: y - 38, width: 200, height: 76, boxSizing: 'border-box', borderRadius: 18, border: `5px solid ${lit || done ? GRN : '#cfd4e2'}`, background: lit ? 'rgba(12,194,129,0.14)' : '#fff', fontSize: 50, fontWeight: 900, color: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(1, 0.1) + 10, 10) }}>
            {done ? '30' : ''}
          </div>
        );
      }))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: [string, string, number][] = [['E', '280', 0], ['D', '280-70 = 210', 1], ['B', '280-70-70 = 140', 2], ['', '', 3], ['A', '', 4]];
  const rowY = (k: number) => 160 + k * 135;
  const f = useCurrentFrame();
  void f;
  const trapCard = (y: number, start: number, letter: string, val: string, tex: React.ReactNode) => (
    <TrapCard y={y} start={start} letter={letter} val={val}>{tex}</TrapCard>
  );
  return (
    <>
      {trapCard(rowY(0), L(0, 0.05), 'E', '280', <Tex tex={T`280`} size={56} color={RED} />)}
      {trapCard(rowY(1), L(1, 0.05), 'D', '210', <Tex tex={T`280-70 = 210`} size={56} color={RED} />)}
      {trapCard(rowY(2), L(2, 0.05), 'B', '140', <Tex tex={T`280-70-70 = 140`} size={56} color={RED} />)}
      <Rule x={1120} y={180} k={0} start={L(0, 0.2)} end={L(1)} cross={L(0, 0.55)} />
      <Rule x={1120} y={300} k={1} start={L(0, 0.2)} end={L(1)} cross={L(0, 0.55)} />
      <Rule x={1120} y={180} k={0} start={L(1, 0.2)} end={L(2)} />
      <Rule x={1120} y={300} k={1} start={L(1, 0.2)} end={L(2)} cross={L(1, 0.6)} />
      <Win from={L(2, 0.3)} to={L(3)}>
        <div style={{ position: 'absolute', left: 1080, top: 230, width: 360, height: 120, boxSizing: 'border-box', borderRadius: 26, border: `6px dashed ${MET}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: MET }}>+20</div>
      </Win>
      <Win from={L(3, 0.0)} to={L(4)}>
        <BothBroken scene={scene} />
      </Win>
      <A120 start={L(4, 0.05)} circleAt={L(4, 0.62)} y={rowY(3)} />
    </>
  );
};
const TrapCard: React.FC<{ y: number; start: number; letter: string; val: string; children: React.ReactNode }> = ({ y, start, letter, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 960, height: 118, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, start, 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 16, padding: '4px 20px', fontSize: 50, fontWeight: 900 }}>{letter}</div>
      {children}
    </div>
  );
};
const A120: React.FC<{ start: number; circleAt: number; y: number }> = ({ start, circleAt, y }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 960, height: 118, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '0 28px', display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, start, 8), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 16, padding: '4px 20px', fontSize: 50, fontWeight: 900 }}>A</div>
      <Tex tex={T`280-70-70`} size={56} color={RED} />
      <span style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={T`-\,20`} size={56} color={RED} />
        {f >= circleAt && <span style={{ position: 'absolute', left: -14, top: -4, width: 66, height: 80, borderRadius: '50%', border: `6px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${pop(f, circleAt)})` }} />}
      </span>
      <Tex tex={T`= 120`} size={56} color={RED} />
    </div>
  );
};
const BothBroken: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const s3 = at(scene, 3, 0);
  const L = (t: number) => at(scene, 3, t);
  const o: Pt[] = [[1160, 440], [1440, 440], [1720, 440]];
  const mem = [[0, 1, 4], [2, 3, 5], [6, 7, 8]];
  const sp = (t: number, k: number): Pt => [o[t][0] + (k === 0 ? -58 : k === 1 ? 58 : 0), 440 + (k < 2 ? -50 : 60)];
  void f; void s3;
  return (
    <>
      {range(3).map((t) => <Tray key={t} cx={o[t][0]} cy={440} w={260} h={300} />)}
      {mem.flatMap((m, t) => m.map((id, k) => <Bd key={id} id={id} base={sp(t, k)} s={0.8} start={L(0.05)} />))}
      <XM cx={1160} cy={290} start={L(0.45)} s={0.7} />
      <XM cx={1440} cy={290} start={L(0.5)} s={0.7} />
      <Eq x={1440} y={640} center start={L(0.65)} tex={T`1-1-1 = -1`} size={64} color={RED} />
      <Lab x={1440} y={740} start={L(0.82)} size={50} color={OK}>should be 0</Lab>
    </>
  );
};

const VROW = (i: number): Pt => [100 + 100 * i, 230];
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {range(8).map((i) => <Bd key={i} id={i} base={VROW(i)} label={i < 4 ? NM[i] : undefined} start={-30} />)}
      {range(2).map((t) => <Tray key={t} cx={VCX[t]} cy={560} w={380} h={370} n={4} slotAt={(k) => vs(t, k)} />)}
      <QCard x={1020} y={190} w={840} sz={42} variant m={[L(0, 0.55), L(0, 0.7), L(1, 0.1), L(2, 0.5), 0]} />
      <Rule x={1020} y={660} k={0} start={L(1, 0.2)} size={46} glow={[L(1, 0.3), L(1, 0.55)]} />
      <Rule x={1420} y={660} k={1} start={L(1, 0.7)} size={46} glow={[L(1, 0.8), L(1, 1)]} />
      <Lab x={1440} y={760} start={L(2, 0.4)} size={64} weight={900} color={VIO}>How many ways?</Lab>
    </>
  );
};

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e = L(1, 0.85), g = L(2, 0.3);
  const sw = L(0, 0.6), sw2 = L(0, 0.82);
  const hops = (i: number): [number, Pt][] => {
    if (i === 0) return [[L(0, 0.15), vs(0, 0)]];
    if (i === 1) return [[L(0, 0.2), vs(1, 0)]];
    if (i === 2) return [[L(0, 0.4), vs(0, 1)], [sw, vs(1, 1)], [sw2, vs(0, 1)]];
    if (i === 3) return [[L(0, 0.45), vs(1, 1)], [sw, vs(0, 1)], [sw2, vs(1, 1)]];
    if (i === 4 || i === 5) return [[e, vs(0, i - 2)]];
    return [[g, vs(1, i - 4)]];
  };
  return (
    <>
      {range(2).map((t) => <Tray key={t} cx={VCX[t]} cy={560} w={380} h={370} n={4} slotAt={(k) => vs(t, k)} />)}
      {range(8).map((i) => <Bd key={i} id={i} base={VROW(i)} label={i < 4 ? NM[i] : undefined} hops={hops(i)} glow={i >= 4 && i <= 7 ? [L(1, 0.3), i < 6 ? e : L(2, 0.0)] : undefined} />)}
      <Chip x={1020} y={300} start={L(0, 0.68)} end={L(1)} color={VIO} soft size={50} center>2 choices</Chip>
      <Ring x={vs(0, 2)[0]} y={vs(0, 2)[1]} start={L(1, 0.15)} end={e} />
      <Ring x={vs(0, 3)[0]} y={vs(0, 3)[1]} start={L(1, 0.15)} end={e} />
      <Eq x={1020} y={300} start={L(1, 0.55)} tex={T`(4\times3)\div2 = 6`} />
      <Eq x={1020} y={440} start={L(2, 0.45)} tex={T`2\times6 =`} />
      <Eq x={1325} y={440} start={L(2) + scene.lines[2].frames - 14} tex={T`12`} color={OK} />
      <Chime start={L(2) + scene.lines[2].frames - 8} />
      <Confetti x={1400} y={470} start={L(2) + scene.lines[2].frames - 8} seed={5} />
      <Eq x={1020} y={590} start={L(3, 0.2)} tex={T`35-15-15+7 = 12`} size={64} color={OK} />
      <Chip x={1020} y={720} start={L(3, 0.35)} color={OK} size={54}>Solution 1: 12 ✓</Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1);
  return (
    <>
      <Venn show={-10} end={L1} toks={[
        { v: '-1', from: [475, 520], to: [475, 520], at: -20, dur: 1 },
        { v: '-1', from: [565, 520], to: [565, 520], at: -20, dur: 1 },
        { v: '+1', from: [520, 330], to: [520, 400], at: L(0, 0.6), dur: 24 },
      ]} glowAt={0} />
      <Eq x={1020} y={330} start={L(0, 0.35)} end={L1} tex={T`280-70-70+20 = 160`} size={64} color={OK} />
      <Win from={L1} to={L(2, 0.06)}>
        {range(3).map((t) => <Tray key={t} cx={TCX[t]} slotAt={(k) => sl(t, k)} tag={t === 0 ? "Ann's team" : t === 1 ? "Bob's team" : 'third team'} tagAt={0} />)}
        <Bd id={0} base={sl(0, 0)} label="Ann" start={0} />
        <Bd id={1} base={sl(1, 0)} label="Bob" start={0} />
        <Bd id={2} base={sl(0, 1)} label="Cy" start={0} />
        <Bd id={3} base={sl(2, 0)} label="Di" start={0} />
        {[sl(0, 2), sl(1, 1), sl(1, 2), sl(2, 1), sl(2, 2)].map((p, i) => <Ring key={i} x={p[0]} y={p[1]} start={L1 + 20} />)}
        <Lab x={1440} y={430} start={L1 + 10} size={64} weight={900} color={VIO} w={760} center>place the people with rules first</Lab>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-bad': Bad,
  'sol1-overlap': Overlap,
  'sol2-start': Sol2Start,
  'sol2-case1': Case1,
  'sol2-case2': Case2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three empty team boxes; Ann|Bob and Cy|Di back to back with a jagged red line between. No answer.
export const Thumb: React.FC = () => {
  const disc = (id: number, x: number, y: number) => (
    <div key={id} style={{ position: 'absolute', left: x - 50, top: y - 50, width: 100, height: 100, borderRadius: '50%', background: COL[id], border: '5px solid #fff', boxSizing: 'border-box', color: '#fff', fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }}>{INI[id]}</div>
  );
  const zig = (x: number, y: number) => (
    <svg key={x} width={90} height={110} viewBox="-45 -55 90 110" style={{ position: 'absolute', left: x - 45, top: y - 55 }}>
      <path d="M-10 -50 L12 -22 L-12 -4 L12 16 L-10 34 L8 52" fill="none" stroke={RED} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Keep Them', <span key="u" style={{ color: RED }}>Apart?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {disc(0, 70, 90)}{disc(1, 230, 90)}{zig(150, 90)}
        {disc(2, 430, 90)}{disc(3, 590, 90)}{zig(510, 90)}
        {range(3).map((t) => (
          <div key={t} style={{ position: 'absolute', left: 8 + t * 218, top: 250, width: 200, height: 270, boxSizing: 'border-box', borderRadius: 28, border: `7px solid ${GRN}`, background: 'rgba(12,194,129,0.08)' }} />
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
