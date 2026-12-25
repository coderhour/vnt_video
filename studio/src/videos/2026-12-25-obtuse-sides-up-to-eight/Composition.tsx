import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-obtuse-sides-up-to-eight';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#8a91a0';
const NEU = '#e8eaf1';
const VIO_S = 'rgba(123, 97, 255, 0.16)';
const RED_S = 'rgba(239, 67, 67, 0.10)';
const AMB_S = 'rgba(245, 159, 10, 0.20)';
const OK_S = 'rgba(33, 196, 93, 0.16)';

// ---------- timing: a phrase's frame, estimated from its position in the caption ----------
/** Scene-relative frame where `phrase` (nth occurrence) is spoken in line i. */
const pf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  const p = phrase.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = cap.indexOf(p, idx + 1);
    if (idx < 0) throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
  }
  return l.from + Math.round(l.frames * 0.93 * (idx / cap.length)) + off;
};
/** Frame near the end of line i (counts, chimes). */
const lend = (s: Scene, i: number) => s.lines[i].from + Math.round(s.lines[i].frames * 0.88);

// ---------- building blocks ----------
type P = [number, number];

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 58, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 50, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: [number, number]; children: React.ReactNode }> = ({ from = 0, to = INF, dim, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const d = dim ? 1 - ease(f, dim[0], 10) * (1 - dim[1]) : 1;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * d;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.54, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const PillBadge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{text}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Panel: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      {children}
    </div>
  );
};

// ---------- geometry ----------
const unit = (p: P, q: P): P => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
const wedge = (V: P, d0: P, d1: P, r: number, sweep: 0 | 1) => {
  const a: P = [V[0] + d0[0] * r, V[1] + d0[1] * r];
  const b: P = [V[0] + d1[0] * r, V[1] + d1[1] * r];
  return `M ${V[0]} ${V[1]} L ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]} Z`;
};
const arcOnly = (V: P, d0: P, d1: P, r: number, sweep: 0 | 1) => {
  const a: P = [V[0] + d0[0] * r, V[1] + d0[1] * r];
  const b: P = [V[0] + d1[0] * r, V[1] + d1[1] * r];
  return `M ${a[0]} ${a[1]} A ${r} ${r} 0 0 ${sweep} ${b[0]} ${b[1]}`;
};
/** Triangle with sides s1 <= s2 <= L: base L on the bottom, apex above (unit coords, y up). */
const geom = (s1: number, s2: number, L: number) => {
  const x = (s1 * s1 + L * L - s2 * s2) / (2 * L);
  const h = Math.sqrt(Math.max(0, s1 * s1 - x * x));
  const ang = (Math.acos((s1 * s1 + s2 * s2 - L * L) / (2 * s1 * s2)) * 180) / Math.PI;
  return { x, h, ang };
};

/** The 5-6-8 hinge: C at O, B 6 to the right, A at 5 units and angle theta (degrees). Drawn to scale. */
const TH0 = (Math.acos((25 + 36 - 64) / 60) * 180) / Math.PI; // 92.866 degrees
const Hinge: React.FC<{
  O: P; u: number; theta: number; start?: number; end?: number; zoom?: number; lab?: number; far?: string | null;
  guide?: number; sliver?: number; glow?: number; sq?: number; arc?: number; farHl?: number; ring?: number;
}> = ({ O, u, theta, start = 0, end = INF, zoom = 1, lab = 1, far = '8', guide = 0, sliver = 0, glow = 0, sq = 0, arc = 0, farHl = 0, ring = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const th = (theta * Math.PI) / 180;
  const Cc: P = O;
  const B: P = [O[0] + 6 * u, O[1]];
  const A: P = [O[0] + 5 * u * Math.cos(th), O[1] - 5 * u * Math.sin(th)];
  const mAB: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const nrm = unit(Cc, mAB);
  const dB: P = [1, 0];
  const dA: P = [Math.cos(th), -Math.sin(th)];
  const m = 40;
  const top: P = [O[0], O[1] - 5 * u];
  const txt = (x: number, y: number, t: string, col = C.ink) => (
    <text x={x} y={y} fontSize={64} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" opacity={lab}>{t}</text>
  );
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <g transform={`translate(${O[0]} ${O[1]}) scale(${zoom}) translate(${-O[0]} ${-O[1]})`}>
        <polygon points={`${Cc} ${B} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {sliver > 0 && <polygon points={`${Cc} ${top} ${A}`} fill={AMB} opacity={sliver * 0.8} />}
        {farHl > 0 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={farHl} vectorEffect="non-scaling-stroke" />}
        {guide > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={top[0]} y2={top[1]} stroke={MUT} strokeWidth={5} strokeDasharray="14 12" opacity={guide} vectorEffect="non-scaling-stroke" />}
        {arc > 0 && (
          <g opacity={arc}>
            <path d={wedge(Cc, dB, dA, 64, 0)} fill={OK_S} />
            <path d={arcOnly(Cc, dB, dA, 64, 0)} fill="none" stroke={OK} strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>
        )}
        {sq > 0 && <polyline opacity={sq} points={`${Cc[0] + m},${Cc[1]} ${Cc[0] + m},${Cc[1] - m} ${Cc[0]},${Cc[1] - m}`} fill="none" stroke={C.ink} strokeWidth={5} vectorEffect="non-scaling-stroke" />}
        {glow > 0 && <circle cx={Cc[0]} cy={Cc[1]} r={30} fill="none" stroke={GRN} strokeWidth={10} opacity={glow * (0.55 + 0.45 * Math.sin(f / 5))} vectorEffect="non-scaling-stroke" />}
        {ring > 0 && <circle cx={Cc[0]} cy={Cc[1]} r={44} fill="none" stroke={RED} strokeWidth={9} opacity={ring} vectorEffect="non-scaling-stroke" />}
      </g>
      {txt(O[0] + 3 * u, O[1] + 60, '6')}
      {txt(O[0] + 2.5 * u * Math.cos(th) - 56, O[1] - 2.5 * u * Math.sin(th), '5')}
      {far && txt(mAB[0] + nrm[0] * 58, mAB[1] + nrm[1] * 58, far, farHl > 0 ? VIO : C.ink)}
    </svg>
  );
};

/** A small triangle drawn to scale (longest side on the bottom, left corner at (x, y)). */
const MiniTri: React.FC<{ sides: [number, number, number]; x: number; y: number; u: number; start: number; end?: number; col?: string; right?: boolean; lab?: boolean }> = ({ sides, x, y, u, start, end = INF, col = OK, right = false, lab = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [s1, s2, L] = sides;
  const g = geom(s1, s2, L);
  const P0: P = [x, y];
  const P1: P = [x + L * u, y];
  const A: P = [x + g.x * u, y - g.h * u];
  const d0 = unit(A, P0);
  const d1 = unit(A, P1);
  const m = 28;
  const t = (px: number, py: number, s: string) => <text x={px} y={py} fontSize={48} fontWeight={800} fill={C.ink} textAnchor="middle" dominantBaseline="central">{s}</text>;
  const mid = (p: P, q: P, o: number): P => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; const n = unit(p, q); return [mx + -n[1] * o, my + n[0] * o]; };
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <polygon points={`${P0} ${P1} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {right ? (
        <polyline points={`${A[0] + d0[0] * m},${A[1] + d0[1] * m} ${A[0] + (d0[0] + d1[0]) * m},${A[1] + (d0[1] + d1[1]) * m} ${A[0] + d1[0] * m},${A[1] + d1[1] * m}`} fill={AMB_S} stroke={AMB} strokeWidth={6} />
      ) : (
        <>
          <path d={wedge(A, d0, d1, 40, 0)} fill={OK_S} />
          <path d={arcOnly(A, d0, d1, 40, 0)} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" />
        </>
      )}
      {lab && (
        <>
          {t(...mid(P0, A, -40), `${s1}`)}
          {t(...mid(A, P1, -40), `${s2}`)}
          {t((P0[0] + P1[0]) / 2, y + 40, `${L}`)}
        </>
      )}
    </svg>
  );
};

// ---------- the two test cards (top of the screen once introduced) ----------
const SMALL: Record<number, P> = { 1: [640, 112], 2: [1190, 112] };
const TestCard: React.FC<{ n: 1 | 2; appear: number; shrinkAt: number; big?: P; end?: number }> = ({ n, appear, shrinkAt, big = [980, 600], end = INF }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  const k = ease(f, shrinkAt, 20);
  const s = SMALL[n];
  const x = big[0] + (s[0] - big[0]) * k;
  const y = big[1] + (s[1] - big[1]) * k;
  const sc = 1.3 - 0.3 * k;
  const tex = n === 1 ? T`\text{Test 1: } a^2+b^2<c^2` : T`\text{Test 2: } a+b>c`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: '0 0', transform: `scale(${sc}) translateY(${(1 - ease(f, appear, 12)) * 14}px)`, opacity: ease(f, appear, 10) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${n === 1 ? OK : VIO}`, borderRadius: 22, padding: '4px 22px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={48} />
    </div>
  );
};
const TopCards: React.FC<{ end?: number }> = ({ end = INF }) => (
  <>
    <TestCard n={1} appear={0} shrinkAt={-100} end={end} />
    <TestCard n={2} appear={0} shrinkAt={-100} end={end} />
  </>
);

// ---------- tally column (longest side -> count) ----------
const TV = [0, 0, 1, 1, 2, 4, 5, 7];
const TX = 1530;
const Tally: React.FC<{ start: number; at: (c: number) => number; cur?: number }> = ({ start, at: atc, cur }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: TX - 20, top: 196, width: 350, textAlign: 'center', fontSize: 40, fontWeight: 800, color: MUT }}>longest → count</div>
      {TV.map((v, i) => {
        const c = i + 1;
        const t = atc(c);
        const shown = f >= t;
        return (
          <div key={c} style={{ position: 'absolute', left: TX - 20, top: 250 + i * 70, width: 350, height: 62, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '0 20px', background: cur === c ? VIO_S : '#fff', border: `3px solid ${cur === c ? VIO : '#e3e6ee'}` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: VIO, width: 60, textAlign: 'center' }}>{c}</span>
            <span style={{ fontSize: 44, color: MUT }}>→</span>
            <span style={{ fontSize: 52, fontWeight: 900, color: v === 0 ? MUT : OK, width: 80, textAlign: 'center', opacity: shown ? 1 : 0, transform: `scale(${shown ? pop(f, t) : 0})` }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};
/** Frame function for the tally: counts for sides < c are already there, side c appears at `t`, later ones are blank. */
const tallyAt = (c: number, t: number) => (k: number) => (k < c ? -1 : k === c ? t : INF);

// ---------- one longest side: big c, limit, rows ----------
type Row = { a: number; b: number; at: number; full?: boolean; lab?: string };
const CBlock: React.FC<{ c: number; rows: Row[]; from: number; to?: number; perCol?: number; colW?: number; hl?: [number, number] }> = ({ c, rows, from, to = INF, perCol = 99, colW = 500, hl }) => {
  const f = useCurrentFrame();
  const lim = c * c;
  return (
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: 60, top: 196, width: 380, textAlign: 'center' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: MUT }}>longest side</div>
        <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1.05, color: VIO }}>{c}</div>
        <div style={{ marginTop: 8 }}><Tex tex={T`\text{limit } ${c}^2=${lim}`} size={52} /></div>
      </div>
      {rows.map((r, i) => {
        const col = Math.floor(i / perCol);
        const x = 470 + col * colW;
        const y = 210 + (i % perCol) * 68;
        const S = r.a * r.a + r.b * r.b;
        const st = S < lim ? 'ok' : S === lim ? 'right' : 'bad';
        const color = st === 'ok' ? OK : st === 'right' ? AMB : RED;
        const tex = r.full ? T`${r.a}^2+${r.b}^2=${r.a * r.a}+${r.b * r.b}=${S}` : T`${r.a}^2+${r.b}^2=${S}`;
        const hlOn = hl && hl[0] === i && f >= hl[1];
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, r.at, 10), transform: `translateY(${(1 - ease(f, r.at, 12)) * 14}px)`, background: hlOn ? AMB_S : 'transparent', borderRadius: 14, padding: '0 8px' }}>
            <Tex tex={tex} size={48} color={st === 'bad' ? RED : C.ink} />
            <span style={{ fontSize: 52, fontWeight: 900, color }}>{st === 'ok' ? '✓' : '✗'}</span>
            {r.lab && <span style={{ fontSize: 44, fontWeight: 800, color }}>{r.lab}</span>}
          </div>
        );
      })}
    </Win>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz = 50, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many different {mk(m1, 'obtuse')} triangles have {mk(m2, 'whole-number side lengths')}, {mk(m3, <>each at most <Tex tex="8" size={sz} /></>)}?
    </div>
  );
};
const CHOICES = ['18', '19', '20', '21', '24'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; starts?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, starts, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...(starts ? {} : fadeUp(f, start, 8)) }}>
      {CHOICES.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const st = starts ? starts[i] : 0;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})`, ...(starts ? fadeUp(f, st, 10) : {}) }}>
            <span style={{ color: green ? '#fff' : MUT, fontSize: Math.max(48, size * 0.8), marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const z = 1 + 1.4 * ease(f, L2 + 4, 26);
  const tG = pf(scene, 0, 'perfect');
  const labOp = 1 - ease(f, L2, 14);
  return (
    <>
      <Hinge O={[640, 740]} u={95} theta={TH0} zoom={z} lab={labOp} glow={ease(f, 4, 10) * (1 - ease(f, L2 + 30, 10) * 0.6)} guide={ease(f, tG, 12)} sliver={ease(f, L2 + 24, 20)} />
      <Chip x={1010} y={330} start={L2 + 34} color={AMB} size={72} soft>about 92.9°</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Chip x={60} y={160} start={4} color={VIO} soft size={52}>AMC 10-style</Chip>
      <QCard y={260} w={1060} start={0} m1={pf(scene, 1, 'obtuse')} m2={pf(scene, 1, 'whole-number')} m3={pf(scene, 1, 'at most')} />
      <ChoiceRow x={60} y={640} size={52} starts={[L3 + 4, L3 + 38, L3 + 74, L3 + 112, L3 + 150]} />
      <Hinge O={[1360, 700]} u={68} theta={TH0} start={0} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const Vo: P = [330, 560];
  const Vr: P = [1060, 560];
  const th = (125 * Math.PI) / 180;
  const arm: P = [Vo[0] + 280 * Math.cos(th), Vo[1] - 280 * Math.sin(th)];
  const m = 48;
  const tObt = pf(scene, 0, 'wider');
  const tEx = pf(scene, 0, 'exactly');
  const o1 = 1 - ease(f, L2 - 4, 10);
  return (
    <>
      <Win from={0} to={L2}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o1 }}>
          <g opacity={ease(f, 4, 10)}>
            <line x1={Vo[0]} y1={Vo[1]} x2={Vo[0] + 280} y2={Vo[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <line x1={Vo[0]} y1={Vo[1]} x2={arm[0]} y2={arm[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <path d={wedge(Vo, [1, 0], [Math.cos(th), -Math.sin(th)], 100, 0)} fill={OK_S} />
            <path d={arcOnly(Vo, [1, 0], [Math.cos(th), -Math.sin(th)], 100, 0)} fill="none" stroke={OK} strokeWidth={9} strokeLinecap="round" />
          </g>
          <g opacity={ease(f, tEx - 20, 10)}>
            <line x1={Vr[0]} y1={Vr[1]} x2={Vr[0] + 280} y2={Vr[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <line x1={Vr[0]} y1={Vr[1]} x2={Vr[0]} y2={Vr[1] - 280} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <polyline points={`${Vr[0] + m},${Vr[1]} ${Vr[0] + m},${Vr[1] - m} ${Vr[0]},${Vr[1] - m}`} fill="none" stroke={C.ink} strokeWidth={6} />
          </g>
        </svg>
        <Label x={Vo[0] + 120} y={600} size={54} color={OK} weight={900} start={tObt}>wider than 90°</Label>
        <Chip x={Vo[0] + 120} y={690} start={tObt + 20} color={OK} size={56} center>✓ obtuse</Chip>
        <Label x={Vr[0] + 140} y={600} size={54} color={MUT} weight={900} start={tEx}>exactly 90°</Label>
        <Chip x={Vr[0] + 140} y={690} start={tEx + 20} color={RED} size={56} center>✗ not obtuse</Chip>
      </Win>
      {/* L2: whole numbers 1..8 */}
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 190, top: 220, display: 'flex', gap: 18 }}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => (
            <div key={n} style={{ width: 130, height: 130, borderRadius: 22, background: '#fff', border: `5px solid ${VIO}`, fontSize: 80, fontWeight: 900, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L2 + 6 + i * 10, 10) }}>{n}</div>
          ))}
        </div>
        <Chip x={1030} y={400} start={pf(scene, 1, 'repeat') - 6} color={GRN} size={56} center>sides may repeat</Chip>
      </Win>
      {/* L3: same sides, different order = one triangle */}
      <Eq x={960} y={540} start={L3 + 4} tex={T`5,\ 6,\ 8\ =\ 8,\ 5,\ 6`} size={84} center />
      <Chip x={960} y={680} start={pf(scene, 2, 'just one')} color={OK} size={64} center>one triangle</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1180} />
    <ChoiceRow x={60} y={520} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const O: P = [330, 720];
  const swing = ease(f, L2 + 8, 70);
  const open = ease(f, L4 + 14, 70);
  const theta = TH0 - (TH0 - 90) * swing + (TH0 - 90) * open;
  const sq = f < L2 ? 0 : f < L4 + 14 ? ease(f, L2 + 60, 12) : Math.max(0, 1 - open * 6);
  const qLab = f >= L2 + 8 && f < L4 + 4;
  const far = qLab ? '?' : '8';
  return (
    <>
      <Hinge O={O} u={72} theta={theta} far={far} farHl={ease(f, pf(scene, 0, 'longest'), 10)} glow={ease(f, 6, 10) * (1 - ease(f, L2, 10))}
        sq={sq} arc={ease(f, L4 + 50, 14)} />
      {/* L1: arrow from the corner to the side facing it */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, pf(scene, 0, 'corner'), 10) * (1 - ease(f, L2, 10)) }}>
        <line x1={O[0] + 40} y1={O[1] - 40} x2={O[0] + 170} y2={O[1] - 150} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${O[0] + 200},${O[1] - 176} ${O[0] + 142},${O[1] - 150} ${O[0] + 176},${O[1] - 114}`} fill={VIO} />
      </svg>
      <Chip x={O[0] + 560} y={O[1] - 560} start={pf(scene, 0, 'faces')} end={at(scene, 1)} color={VIO} size={54}>faces the longest side</Chip>
      <Label x={1020} y={196} center={false} size={48} color={MUT} start={L2 + 30} end={L3}>hinge opened to exactly 90°</Label>
      {/* L3: Pythagoras at exactly 90 */}
      <Eq x={1020} y={250} start={pf(scene, 2, 'squared')} tex={T`?^2 = 5^2 + 6^2`} size={58} />
      <Eq x={1020} y={340} start={pf(scene, 2, 'twenty-five')} tex={T`= 25 + 36`} size={58} />
      <Eq x={1020} y={430} start={pf(scene, 2, "that's sixty-one")} tex={T`= 61`} size={58} />
      {/* L4: the real far side */}
      <Eq x={1020} y={540} start={pf(scene, 3, 'eight squared')} tex={T`8^2 = 64`} size={58} />
      <Eq x={1380} y={540} start={pf(scene, 3, "that's more")} tex={T`64 > 61`} size={58} color={RED} />
      <Chip x={1020} y={632} start={pf(scene, 3, 'wider')} color={OK} size={52}>the hinge opened wider!</Chip>
      <TestCard n={1} appear={pf(scene, 4, 'test one')} shrinkAt={INF} big={[1020, 725]} />
    </>
  );
};

const SolReach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const u = 66;
  const bx = 330;
  const tFlat = pf(scene, 1, 'only eight');
  return (
    <>
      <TestCard n={1} appear={0} shrinkAt={0} big={[1020, 700]} />
      <TestCard n={2} appear={pf(scene, 0, 'test two')} shrinkAt={L2 - 10} big={[760, 300]} />
      {/* L2: 3 and 5 end to end on an 8 */}
      <Win from={L2} to={L3 - 4}>
        <div style={{ position: 'absolute', left: bx, top: 340, width: 3 * u * ease(f, L2 + 20, 16), height: 64, borderRadius: 12, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>3</div>
        <div style={{ position: 'absolute', left: bx + 3 * u, top: 340, width: 5 * u * ease(f, L2 + 44, 16), height: 64, borderRadius: 12, background: AMB, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>5</div>
        <div style={{ position: 'absolute', left: bx, top: 430, width: 8 * u * ease(f, L2 + 10, 16), height: 64, borderRadius: 12, background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>8</div>
        <Eq x={bx} y={540} start={tFlat} tex={T`3 + 5 = 8`} size={64} />
        <Chip x={bx + 330} y={545} start={tFlat + 12} color={RED} size={56}>flat, no corner</Chip>
      </Win>
      {/* L3: no ties for longest */}
      <Eq x={120} y={250} start={pf(scene, 2, 'call')} tex={T`\text{limit} = c^2`} size={58} />
      <Eq x={120} y={350} start={pf(scene, 2, 'a tied')} tex={T`b = c:\ a^2 + c^2 > c^2`} size={58} end={L4} />
      <Label x={740} y={348} center={false} size={64} weight={900} color={RED} start={pf(scene, 2, 'a tied') + 20} end={L4}>✗</Label>
      <Chip x={120} y={450} start={pf(scene, 2, 'no ties')} color={VIO} size={54}>no ties for longest</Chip>
      {/* L4: no side one */}
      <Eq x={120} y={570} start={pf(scene, 3, 'no side')} tex={T`a = 1:\ b < c < b + 1`} size={58} />
      <Label x={780} y={568} center={false} size={64} weight={900} color={RED} start={pf(scene, 3, 'no side') + 20}>✗</Label>
      <Chip x={120} y={670} start={pf(scene, 3, 'the other two')} color={RED} size={54}>no whole number fits</Chip>
    </>
  );
};

// ---------- solution 1: lists ----------
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const t1 = lend(scene, 0) - 14;
  const t3 = lend(scene, 1);
  const t4 = lend(scene, 2);
  const tl = (c: number) => (c === 1 ? t1 - 10 : c === 2 ? t1 : c === 3 ? t3 : c === 4 ? t4 : INF);
  const cur = f < L2 ? 2 : f < L3 ? 3 : 4;
  return (
    <>
      <TopCards />
      <Tally start={0} at={(c) => (c <= 4 ? tl(c) : INF)} cur={cur} />
      <Win from={0} to={L2}>
        <Eq x={80} y={240} start={pf(scene, 0, 'one has')} tex={T`\text{longest } 1:\ \text{nothing shorter}`} size={54} />
        <Eq x={80} y={360} start={pf(scene, 0, 'two leaves')} tex={T`\text{longest } 2:\ 1 + 1 = 2`} size={54} />
        <Chip x={780} y={360} start={pf(scene, 0, 'lying flat')} color={RED} size={50}>flat ✗</Chip>
      </Win>
      <CBlock c={3} from={L2} to={L3} rows={[{ a: 2, b: 2, at: pf(scene, 1, 'use two', 0), full: true }]} />
      <MiniTri sides={[2, 2, 3]} x={1000} y={560} u={90} start={pf(scene, 1, 'just under')} end={L3} />
      <Label x={560} y={420} center={false} size={50} color={OK} start={pf(scene, 1, 'just under')} end={L3}>8 &lt; 9: obtuse</Label>
      <CBlock c={4} from={L3} rows={[
        { a: 2, b: 3, at: pf(scene, 2, 'two and three'), full: true },
        { a: 3, b: 3, at: pf(scene, 2, 'three and three'), full: true, lab: 'too much' },
      ]} />
    </>
  );
};

const SolFive: SceneComponent = ({ scene }) => {
  const tk = pf(scene, 1, 'we keep');
  return (
    <>
      <TopCards />
      <Tally start={0} at={tallyAt(5, tk)} cur={5} />
      <CBlock c={5} from={0} rows={[
        { a: 2, b: 4, at: pf(scene, 0, 'two and four'), full: true },
        { a: 3, b: 3, at: pf(scene, 0, 'three and three'), full: true },
        { a: 3, b: 4, at: pf(scene, 1, 'three and four'), full: true, lab: 'exactly 25' },
      ]} />
      <Label x={470} y={430} center={false} size={44} color={MUT} start={tk}>bigger pairs: too much</Label>
      <MiniTri sides={[3, 4, 5]} x={1010} y={600} u={72} start={pf(scene, 1, 'right angle')} right />
      <Chip x={470} y={660} start={pf(scene, 1, 'not obtuse')} color={AMB} size={54}>right angle, not obtuse</Chip>
    </>
  );
};

const SolSix: SceneComponent = ({ scene }) => {
  return (
    <>
      <TopCards />
      <Tally start={0} at={tallyAt(6, lend(scene, 1))} cur={6} />
      <CBlock c={6} from={0} rows={[
        { a: 2, b: 5, at: pf(scene, 0, 'two works') },
        { a: 3, b: 4, at: pf(scene, 0, 'three works') },
        { a: 3, b: 5, at: pf(scene, 0, 'or five') },
        { a: 4, b: 4, at: pf(scene, 1, 'four and four') },
        { a: 4, b: 5, at: pf(scene, 1, 'four and five'), lab: 'too much' },
      ]} />
      <Label x={470} y={560} center={false} size={44} color={MUT} start={pf(scene, 1, 'too much')}>bigger pairs: too much</Label>
    </>
  );
};

const SolSeven: SceneComponent = ({ scene }) => (
  <>
    <TopCards />
    <Tally start={0} at={tallyAt(7, lend(scene, 2))} cur={7} />
    <CBlock c={7} from={0} perCol={4} colW={500} rows={[
      { a: 2, b: 6, at: pf(scene, 0, 'two needs') },
      { a: 3, b: 5, at: pf(scene, 1, 'three works') },
      { a: 3, b: 6, at: pf(scene, 1, 'or six') },
      { a: 4, b: 4, at: pf(scene, 1, 'four works') },
      { a: 4, b: 5, at: pf(scene, 1, 'or five') },
      { a: 4, b: 6, at: pf(scene, 2, 'four and six') },
      { a: 5, b: 5, at: pf(scene, 2, 'five and five') },
    ]} />
    <Label x={470} y={500} center={false} size={44} color={MUT} start={pf(scene, 2, 'too much')}>bigger pairs: too much too</Label>
  </>
);

const SolEight: SceneComponent = ({ scene }) => (
  <>
    <TopCards />
    <Tally start={0} at={tallyAt(8, lend(scene, 2))} cur={8} />
    <CBlock c={8} from={0} perCol={5} colW={500} hl={[5, pf(scene, 1, 'but four and seven')]} rows={[
      { a: 2, b: 7, at: pf(scene, 0, 'two needs') },
      { a: 3, b: 6, at: pf(scene, 0, 'three works') },
      { a: 3, b: 7, at: pf(scene, 0, 'or seven') },
      { a: 4, b: 5, at: pf(scene, 1, 'four works') },
      { a: 4, b: 6, at: pf(scene, 1, 'or six') },
      { a: 4, b: 7, at: pf(scene, 1, 'but four and seven') },
      { a: 5, b: 5, at: pf(scene, 2, 'five works') },
      { a: 5, b: 6, at: pf(scene, 2, 'or six') },
      { a: 6, b: 6, at: pf(scene, 2, 'six and six') },
    ]} />
    <Eq x={970} y={600} start={pf(scene, 1, 'but four and seven') + 10} end={pf(scene, 2, 'five works')} tex={T`65 > 64`} size={56} color={RED} />
    <Label x={970} y={620} center={false} size={44} color={MUT} start={pf(scene, 2, 'six and six')}>bigger pairs: too much</Label>
  </>
);

const SolTotal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const parts: Part[] = [
    ['0 +', pf(scene, 0, 'now add')],
    ['0 +', pf(scene, 0, 'now add', 6)],
    ['1 +', pf(scene, 0, 'one')],
    ['1 +', pf(scene, 0, 'one', 0, 1)],
    ['2 +', pf(scene, 0, 'two')],
    ['4 +', pf(scene, 0, 'four')],
    ['5 +', pf(scene, 0, 'five')],
    ['7', pf(scene, 0, 'seven')],
  ];
  return (
    <>
      <TopCards />
      <Tally start={0} at={() => -1} />
      <EqSplit x={80} y={300} size={70} parts={parts} />
      <Eq x={80} y={420} start={pf(scene, 0, 'triangles is')} end={L2} tex={T`=\ ?`} size={80} color={VIO} />
      <Eq x={80} y={420} start={L2 + 4} tex={T`=\ 20`} size={80} color={OK} />
      <PillBadge x={760} y={640} text="C  20" start={L2 + 8} />
      <Confetti x={760} y={640} start={L2 + 8} seed={7} />
      <Chime start={scene.lines[1].from + scene.lines[1].frames} />
    </>
  );
};

// ---------- solution 2 ----------
const SolWindow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const sx = 520;
  const sw = 150;
  const slot = (i: number) => sx + i * (sw + 16);
  const vals = [5, 6, 7, 8];
  const tGrey5 = pf(scene, 2, 'beat', 20);
  const tLit6 = pf(scene, 2, 'six is');
  const tGrey8 = pf(scene, 3, 'only six');
  return (
    <>
      {/* L1 */}
      <Chip x={120} y={160} start={pf(scene, 0, 'two shorter')} color={GRN} size={54}>short</Chip>
      <Chip x={330} y={160} start={pf(scene, 0, 'two shorter', 20)} color={GRN} size={54}>middle</Chip>
      <Label x={600} y={158} center={false} size={64} weight={900} color={MUT} start={pf(scene, 0, 'hunt')}>→</Label>
      <Chip x={700} y={160} start={pf(scene, 0, 'hunt')} color={VIO} size={54}>longest ?</Chip>
      {/* L2 */}
      <Eq x={120} y={260} start={pf(scene, 1, 'pick three')} tex={T`3^2 + 5^2 = 9 + 25 = 34`} size={64} />
      {/* L3: strip of longest sides */}
      <Label x={120} y={396} center={false} size={48} color={MUT} start={L3}>longest</Label>
      <Label x={120} y={540} center={false} size={48} color={MUT} start={L3}>squared</Label>
      {vals.map((v, i) => {
        const grey = (v === 5 && f >= tGrey5) || (v === 8 && f >= tGrey8);
        const lit = v === 6 && f >= tLit6;
        const gr = (v === 6 || v === 7) && f >= tGrey8;
        const col = grey ? '#d8dce6' : gr ? OK : lit ? AMB : '#cfd4e2';
        return (
          <div key={v} style={{ opacity: ease(f, L3 + 4 + i * 6, 10) }}>
            <div style={{ position: 'absolute', left: slot(i), top: 370, width: sw, height: 110, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900,
              background: grey ? '#eceef4' : gr ? OK_S : lit ? AMB_S : NEU, color: grey ? '#b4bac8' : C.ink, border: `6px solid ${col}` }}>
              {v}
              {grey && <div style={{ position: 'absolute', left: 8, right: 8, top: 48, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-18deg)' }} />}
            </div>
            <div style={{ position: 'absolute', left: slot(i), top: 520, width: sw, textAlign: 'center', fontSize: 60, fontWeight: 800, color: grey ? '#b4bac8' : C.ink }}>{v * v}</div>
          </div>
        );
      })}
      <Chip x={440} y={600} start={tGrey5 + 6} color={RED} size={48} soft>25 &lt; 34</Chip>
      <Chip x={slot(1)} y={600} start={tLit6 + 6} color={AMB} size={48} soft>36 &gt; 34</Chip>
      {/* L4 */}
      <Eq x={120} y={756} start={L4 + 4} tex={T`\text{less than } 3 + 5 = 8`} size={58} />
    </>
  );
};

const cells = (s: number, m: number) => {
  const out: number[] = [];
  for (let L = m; L <= 8; L++) if (L < s + m && s * s + m * m < L * L) out.push(L);
  return out;
};
const GX = 290;
const GW = 104;
const GY = 276;
const GH = 66;
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5);
  const totals = [0, 0, 0, 0, 0, 0, 0, 0].map((_, i) => {
    const s = i + 1;
    let n = 0;
    for (let m = s; m <= 8; m++) n += cells(s, m).length;
    return n;
  });
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: 180, width: 240, textAlign: 'center', fontSize: 38, fontWeight: 800, color: MUT, lineHeight: 1.1 }}>shortest ↓<br />middle →</div>
      {[1, 2, 3, 4, 5, 6, 7, 8].map((m) => (
        <div key={m} style={{ position: 'absolute', left: GX + (m - 1) * GW, top: 200, width: GW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>{m}</div>
      ))}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
        const i = s - 1;
        const li = Math.min(5, Math.max(0, s - 1));
        const L0 = scene.lines[li];
        const grey = s >= 6;
        const rowStart = s <= 5 ? L0.from : L6;
        const rowEnd = s <= 5 ? L0.from + L0.frames : L6 + 1;
        const active = f >= rowStart && f < rowEnd + 10;
        const nCells = 8 - s + 1;
        const y = GY + i * GH;
        const tot = totals[i];
        const tTot = s <= 5 ? L0.from + Math.round(L0.frames * 0.82) : INF;
        return (
          <div key={s}>
            <div style={{ position: 'absolute', left: 40, top: y, width: GX - 40 + 8 * GW + 10, height: GH - 6, borderRadius: 14, background: active ? VIO_S : 'transparent', border: active ? `3px solid ${VIO}` : '3px solid transparent', opacity: grey ? 0.9 : 1 }} />
            <div style={{ position: 'absolute', left: 60, top: y, height: GH - 6, lineHeight: `${GH - 6}px`, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 900, color: grey && f >= L6 ? '#b4bac8' : VIO }}>{s}</div>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((m) => {
              const x = GX + (m - 1) * GW;
              if (m < s) return null;
              const cl = cells(s, m);
              const k = m - s;
              const t = s <= 5 ? L0.from + 12 + Math.round(((L0.frames * 0.6) / Math.max(1, nCells)) * k) : INF;
              return (
                <div key={m} style={{ position: 'absolute', left: x + 3, top: y + 2, width: GW - 6, height: GH - 10, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `3px solid ${cl.length ? OK : '#e3e6ee'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: OK, whiteSpace: 'nowrap', opacity: s <= 5 ? ease(f, t, 8) : 0.5 }}>
                  {cl.join(' ')}
                </div>
              );
            })}
            {s <= 5 && f >= tTot && (
              <div style={{ position: 'absolute', left: GX + 8 * GW + 24, top: y, height: GH - 6, lineHeight: `${GH - 6}px`, fontSize: 52, fontWeight: 900, color: tot === 0 ? MUT : OK, opacity: ease(f, tTot, 8), transform: `scale(${pop(f, tTot)})` }}>{`= ${tot}`}</div>
            )}
          </div>
        );
      })}
      <Label x={1330} y={230} center={false} w={540} size={46} color={VIO} start={pf(scene, 0, 'shortest side one')} end={at(scene, 1)}>middle &lt; longest &lt; middle + 1</Label>
      <Eq x={1330} y={620} start={pf(scene, 5, 'thirty-six plus')} tex={T`36 + 36 = 72 > 64`} size={52} color={RED} />
      <Label x={1330} y={710} center={false} size={50} color={MUT} start={pf(scene, 5, 'nothing fits')} w={520}>nothing fits</Label>
    </>
  );
};

const SolTotal2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Eq x={120} y={230} start={0} tex={T`6 + 7 + 5 + 2 = 20`} size={84} />
      <Label x={120} y={170} center={false} size={44} color={MUT} start={0}>by the two short sides</Label>
      <Label x={120} y={400} center={false} size={44} color={MUT} start={L2}>by the longest side</Label>
      <Eq x={120} y={450} start={L2} tex={T`0+0+1+1+2+4+5+7 = 20`} size={72} />
      <Label x={1000} y={216} center={false} size={80} weight={900} color={OK} start={L2 + 20}>✓</Label>
      <Label x={1500} y={436} center={false} size={80} weight={900} color={OK} start={L2 + 30}>✓</Label>
      <Chip x={120} y={640} start={pf(scene, 1, 'two different')} color={OK} size={56}>two lists, same count</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; sub: string; children: React.ReactNode }> = ({ x, y, start, letter, value, sub, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>
      <div style={{ position: 'absolute', left: 24, top: 12, display: 'flex', alignItems: 'baseline', gap: 16, fontWeight: 900 }}>
        <span style={{ fontSize: 52, color: MUT }}>{letter}</span>
        <span style={{ fontSize: 76, color: RED }}>{value}</span>
        <span style={{ fontSize: 48, color: C.ink }}><Tex tex={T`=\ ${sub}`} size={50} /></span>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number) => at(scene, i) + 4;
  const bar = (v: number, col: string, u = 34) => <div style={{ width: v * u, height: 28, borderRadius: 7, background: col }} />;
  return (
    <>
      <TrapCard x={50} y={140} start={s(0)} letter="D" value="21" sub={T`20 + 1`}>
        <MiniTrap sides={[3, 4, 5]} x={625} y={290} u={40} start={s(0) + 14} right />
        <div style={{ position: 'absolute', left: 24, top: 130 }}><Tex tex={T`3^2+4^2 = 9+16 = 25`} size={48} /></div>
        <div style={{ position: 'absolute', left: 24, top: 220, fontSize: 48, fontWeight: 900, color: AMB }}>right angle: not obtuse</div>
      </TrapCard>
      <TrapCard x={1010} y={140} start={s(1)} letter="B" value="19" sub={T`20 - 1`}>
        <MiniTrap sides={[2, 2, 3]} x={580} y={290} u={60} start={s(1) + 14} />
        <div style={{ position: 'absolute', left: 24, top: 130 }}><Tex tex={T`2^2+2^2 = 4+4 = 8 < 9`} size={48} /></div>
        <div style={{ position: 'absolute', left: 24, top: 220, fontSize: 48, fontWeight: 900, color: OK }}>obtuse: keep it!</div>
      </TrapCard>
      <TrapCard x={50} y={490} start={s(2)} letter="A" value="18" sub={T`2+4+5+7`}>
        <div style={{ position: 'absolute', left: 24, top: 124, fontSize: 48, fontWeight: 800, color: C.ink }}>skipped longest side 3 and 4:</div>
        <div style={{ position: 'absolute', left: 24, top: 200, display: 'flex', gap: 24, opacity: 0.55 }}>
          <span style={{ fontSize: 50, fontWeight: 900, color: MUT, background: '#eef0f6', borderRadius: 14, padding: '2px 22px' }}>2, 2, 3</span>
          <span style={{ fontSize: 50, fontWeight: 900, color: MUT, background: '#eef0f6', borderRadius: 14, padding: '2px 22px' }}>2, 3, 4</span>
        </div>
      </TrapCard>
      <TrapCard x={1010} y={490} start={s(3)} letter="E" value="24" sub={T`20 + 4`}>
        <div style={{ position: 'absolute', left: 24, top: 114, display: 'flex', flexDirection: 'column', gap: 0 }}>
          {[[1, 7], [2, 6], [3, 5], [4, 4]].map(([a, b]) => (
            <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 4, height: 46 }}>
              {bar(a, GRN)}
              {bar(b, AMB)}
              <span style={{ marginLeft: 18, fontSize: 48, fontWeight: 800, lineHeight: 1 }}><Tex tex={`${a}+${b}=8`} size={44} /></span>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', right: 24, top: 130, fontSize: 48, fontWeight: 900, color: RED, textAlign: 'right', lineHeight: 1.15 }}>flat,<br />not<br />triangles</div>
      </TrapCard>
    </>
  );
};
/** MiniTri positioned inside a card (card-relative base-left corner; card top-left passed via absolute coords). */
const MiniTrap: React.FC<{ sides: [number, number, number]; x: number; y: number; u: number; start: number; right?: boolean }> = ({ sides, x, y, u, start, right }) => {
  // The card is a positioned div, so draw a local svg at the card's origin.
  const f = useCurrentFrame();
  const [s1, s2, L] = sides;
  const g = geom(s1, s2, L);
  const P0: P = [x, y];
  const P1: P = [x + L * u, y];
  const A: P = [x + g.x * u, y - g.h * u];
  const d0 = unit(A, P0);
  const d1 = unit(A, P1);
  const m = 22;
  return (
    <svg width={860} height={330} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }}>
      <polygon points={`${P0} ${P1} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      {right ? (
        <polyline points={`${A[0] + d0[0] * m},${A[1] + d0[1] * m} ${A[0] + (d0[0] + d1[0]) * m},${A[1] + (d0[1] + d1[1]) * m} ${A[0] + d1[0] * m},${A[1] + d1[1] * m}`} fill={AMB_S} stroke={AMB} strokeWidth={5} />
      ) : (
        <path d={arcOnly(A, d0, d1, 34, 0)} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" />
      )}
    </svg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number }> = ({ y = 250 }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: 1120, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
    How many obtuse triangles have whole-number sides, with longest side exactly <Tex tex="9" size={52} />?
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  return (
    <>
      <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
      <VCard />
      <Chip x={60} y={500} start={pf(scene, 0, 'exactly')} color={VIO} size={60}>longest side = 9</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={240} />
    <TestCard n={1} appear={0} shrinkAt={INF} big={[60, 520]} />
    <TestCard n={2} appear={0} shrinkAt={INF} big={[60, 640]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const COLS: { s: number; rows: [number, number][]; bad: [number, number][] }[] = [
  { s: 2, rows: [[2, 8]], bad: [] },
  { s: 3, rows: [[3, 7], [3, 8]], bad: [] },
  { s: 4, rows: [[4, 6], [4, 7], [4, 8]], bad: [] },
  { s: 5, rows: [[5, 5], [5, 6], [5, 7]], bad: [[5, 8]] },
  { s: 6, rows: [[6, 6]], bad: [[6, 7]] },
];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const colLine = [0, 1, 2, 3, 3];
  const colX = (i: number) => 60 + i * 370;
  const rowTime = (ci: number, ri: number, n: number) => {
    const li = colLine[ci];
    const l = scene.lines[li];
    // column 5 (six) shares line 3 with column 4; place it in the second half
    const base = ci === 4 ? l.from + Math.round(l.frames * 0.55) : l.from + 10;
    const span = ci === 4 ? l.frames * 0.3 : l.frames * (ci === 3 ? 0.45 : 0.6);
    return base + Math.round((span / Math.max(1, n)) * ri);
  };
  return (
    <>
      <TopCards />
      <Eq x={60} y={196} start={0} tex={T`\text{limit } 9^2 = 81`} size={60} />
      {COLS.map((col, ci) => {
        const all: { r: [number, number]; bad: boolean }[] = [...col.rows.map((r) => ({ r, bad: false })), ...col.bad.map((r) => ({ r, bad: true }))];
        const x = colX(ci);
        const l0 = scene.lines[colLine[ci]];
        const th = ci === 4 ? l0.from + Math.round(l0.frames * 0.55) : l0.from + 6;
        return (
          <div key={col.s}>
            <Chip x={x} y={286} start={th} color={GRN} size={48} soft>{`shortest ${col.s}`}</Chip>
            {all.map(({ r, bad }, ri) => {
              const t = rowTime(ci, ri, all.length);
              const S = r[0] * r[0] + r[1] * r[1];
              const op = bad ? 0.5 : 1;
              return (
                <div key={ri} style={{ position: 'absolute', left: x, top: 372 + ri * 66, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, t, 10) * op }}>
                  <Tex tex={T`${r[0]}^2+${r[1]}^2=${S}`} size={46} color={bad ? RED : C.ink} />
                  <span style={{ fontSize: 46, fontWeight: 900, color: bad ? RED : OK }}>{bad ? '✗' : '✓'}</span>
                </div>
              );
            })}
          </div>
        );
      })}
      <EqSplit x={60} y={690} size={64} parts={[
        [T`1 +`, L5 + 2], [T`2 +`, L5 + 12], [T`3 +`, L5 + 22], [T`3 +`, L5 + 32], [T`1`, L5 + 42], [T`=\ ?`, L5 + 54],
      ]} end={L6} />
      <Eq x={60} y={690} start={L6} tex={T`1+2+3+3+1=10`} size={64} />
      <Badge x={1100} y={750} value="10" start={L6 + 4} d={170} />
      <Confetti x={1100} y={750} start={L6 + 4} seed={11} />
      <Label x={colX(2) + 10} y={572} center={false} size={48} color={AMB} weight={900} start={at(scene, 2, 0.55)}>80 &lt; 81</Label>
      <Chime start={scene.lines[5].from + scene.lines[5].frames} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Hinge O={[300, 700]} u={70} theta={TH0} end={L2} />
      <Panel x={980} y={260} w={800} start={pf(scene, 0, 'reach')} end={L2} color={VIO}>
        <Tex tex={T`a + b > c`} size={84} />
      </Panel>
      <Panel x={980} y={440} w={800} start={pf(scene, 0, 'squares')} end={L2}>
        <Tex tex={T`a^2 + b^2 < c^2`} size={84} />
      </Panel>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rule': SolRule,
  'sol1-reach': SolReach,
  'sol1-small': SolSmall,
  'sol1-five': SolFive,
  'sol1-six': SolSix,
  'sol1-seven': SolSeven,
  'sol1-eight': SolEight,
  'sol1-total': SolTotal,
  'sol2-window': SolWindow,
  'sol2-table': SolTable,
  'sol2-total': SolTotal2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 5-6-8 triangle, corner C circled with "?". No degree value, no guide, no count.
export const Thumb: React.FC = () => {
  const u = 78;
  const O: P = [70, 470];
  const th = (TH0 * Math.PI) / 180;
  const B: P = [O[0] + 6 * u, O[1]];
  const A: P = [O[0] + 5 * u * Math.cos(th), O[1] - 5 * u * Math.sin(th)];
  const mAB: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const nrm = unit(O, mAB);
  const t = (x: number, y: number, s: string) => <text x={x} y={y} fontSize={80} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{s}</text>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Looks', <span key="s" style={{ color: RED }}>Square?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600" style={{ overflow: 'visible' }}>
        <g transform="translate(20 70)">
          <polygon points={`${O} ${B} ${A}`} fill="#fff" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
          <circle cx={O[0]} cy={O[1]} r={46} fill="none" stroke={RED} strokeWidth={10} />
          <text x={O[0] + 78} y={O[1] - 56} fontSize={90} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
          {t(O[0] + 3 * u, O[1] + 66, '6')}
          {t(O[0] + 2.5 * u * Math.cos(th) - 60, O[1] - 2.5 * u * Math.sin(th), '5')}
          {t(mAB[0] + nrm[0] * 64, mAB[1] + nrm[1] * 64, '8')}
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
