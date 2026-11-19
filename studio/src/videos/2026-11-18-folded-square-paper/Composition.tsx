import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-folded-square-paper';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = '#333333';
const MUTED = C.muted;
const CUT = C.violet; // the cut
const GRN = C.primary; // little triangle / small square
const OK = C.green; // answer
const RED = C.red; // traps
const AMB = '#f5a524';
const BLU = C.blue;
const PAPER = '#fffdf5';
const BACK = '#f1e8cf';
const FRAME = '#9aa1b2';
const FRAME_DK = '#5a6275'; // chip border/text (the tint stays light)
const RX = 900; // right panel left edge
const QUAD = [GRN, CUT, AMB, BLU]; // quarter tints

// ---------- geometry ----------
type Geo = { L: number; k: number; ox: number; oy: number; m: (x: number, y: number) => Pt };
/** Paper coordinates (y up, L = side of the flat square) to pixels. */
const mk = (ox: number, oy: number, k: number, L = 12): Geo => ({ L, k, ox, oy, m: (x, y) => [ox + k * x, oy - k * y] });
const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const flipT = (p: Pt, q: Pt, phi: number) => {
  const th = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
  const c = Math.cos(phi);
  const sc = Math.abs(c) < 0.002 ? 0.002 : c;
  return `translate(${p[0]} ${p[1]}) rotate(${th}) scale(1 ${sc}) rotate(${-th}) translate(${-p[0]} ${-p[1]})`;
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * clamp01((f - s) / d));

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = INK, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number }> = ({ a, b, color, w = 7, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Dash: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number }> = ({ a, b, p = 1, color = INK, w = 5, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray="12 10" strokeLinecap="round" opacity={o} />;

const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; s?: number; o?: number }> = ({ at: v, d1, d2, s = 24, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${v[0] + d1[0] * s} ${v[1] + d1[1] * s} L ${v[0] + (d1[0] + d2[0]) * s} ${v[1] + (d1[1] + d2[1]) * s} L ${v[0] + d2[0] * s} ${v[1] + d2[1] * s}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;

/** Arc at vertex v between the rays toward a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; color: string; o?: number }> = ({ v, a, b, r = 46, color, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return <path opacity={o} d={`M ${v[0] + r * Math.cos(a1)} ${v[1] + r * Math.sin(a1)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${v[0] + r * Math.cos(a2)} ${v[1] + r * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />;
};

/** Vertical measuring bracket from y0 to y1 at x (screen), opening toward the right. */
const VBr: React.FC<{ x: number; y0: number; y1: number; o: number; side?: 1 | -1 }> = ({ x, y0, y1, o, side = 1 }) =>
  o <= 0 ? null : <path d={`M ${x + side * 14} ${y0} H ${x} V ${y1} H ${x + side * 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={o} />;

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x, y, parts, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = RX, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} end={end} parts={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />
);

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, bg = C.card, size = 48, pad = 28, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + ${p * 16}px)`, background: RED, borderRadius: 4 }} />
    </span>
  );
};

// ---------- the folded triangle (A, B on the long side, right angle at O) ----------
const Tri: React.FC<{
  g: Geo;
  c?: number; // cut height (paper units)
  cut?: number; // cut draw progress
  over?: number; // overhang opacity
  little?: number; // little triangle fill opacity
  whole?: { color: string; o: number };
  cutColor?: string;
  oLab?: number;
  glowAB?: number;
  children?: React.ReactNode;
}> = ({ g, c = g.L / 2 - 2, cut = 0, over = 1, little = 0, whole, cutColor = CUT, oLab = 0, glowAB = 0, children }) => {
  const L = g.L;
  const m = g.m;
  const A = m(0, 0);
  const B = m(L, 0);
  const O = m(L / 2, L / 2);
  const ov = L / 6;
  return (
    <g>
      <polygon points={pts([A, B, O])} fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {whole && whole.o > 0 && <polygon points={pts([A, B, O])} fill={whole.color} opacity={whole.o} />}
      {glowAB > 0 && <Seg a={A} b={B} color={GRN} w={22} o={glowAB * 0.5} />}
      {little > 0 && <polygon points={pts([O, m(c, c), m(L - c, c)])} fill={GRN} opacity={little} />}
      {cut > 0 && (
        <>
          <Seg a={m(c - ov, c)} b={m(c, c)} color={cutColor} w={5} o={0.8 * cut} />
          <Seg a={m(L - c, c)} b={m(L - c + ov, c)} color={cutColor} w={5} o={0.8 * cut} />
        </>
      )}
      <Seg a={m(c, c)} b={m(L - c, c)} color={cutColor} w={11} p={cut} />
      {oLab > 0 && (
        <>
          <circle cx={O[0]} cy={O[1]} r={9} fill={INK} opacity={oLab} />
          <Lbl p={[O[0], O[1] - 38]} text="O" o={oLab} />
        </>
      )}
      {children}
    </g>
  );
};

// ---------- the unfolding paper ----------
const Unfold: React.FC<{ g: Geo; c: number; p1?: number; p2?: number; inner?: number; frame?: number; flash?: number[]; ghost?: number; cutsOver?: number; glow?: number }> = ({ g, c, p1 = 0, p2 = 0, inner = 0, frame = 0, flash = [0, 0, 0, 0], ghost = 1, cutsOver = 0, glow = 0 }) => {
  const L = g.L;
  const m = g.m;
  const A = m(0, 0);
  const B = m(L, 0);
  const Cc = m(L, L);
  const D = m(0, L);
  const O = m(L / 2, L / 2);
  const c1: [Pt, Pt] = [m(c, c), m(L - c, c)];
  const c2: [Pt, Pt] = [m(c, c), m(c, L - c)];
  const c3: [Pt, Pt] = [m(L - c, c), m(L - c, L - c)];
  const c4: [Pt, Pt] = [m(c, L - c), m(L - c, L - c)];
  const sq: Pt[] = [m(c, c), m(L - c, c), m(L - c, L - c), m(c, L - c)];
  const f1 = p1 > 0.5 && p1 < 0.98 ? BACK : PAPER;
  const f2 = p2 > 0.5 && p2 < 0.98 ? BACK : PAPER;
  const cutW = 10;
  const outer = `M ${pts([A, B, Cc, D]).split(' ').join(' L ')} Z`;
  const innerPath = `M ${pts([sq[0], sq[3], sq[2], sq[1]]).split(' ').join(' L ')} Z`;
  return (
    <g>
      <polygon points={pts([A, B, Cc, D])} fill="none" stroke={C.line} strokeWidth={5} strokeDasharray="10 10" opacity={ghost} />
      <polygon points={pts([A, B, O])} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <Seg a={c1[0]} b={c1[1]} color={CUT} w={cutW} />
      {p1 > 0 && (
        <g transform={flipT(A, O, Math.PI * p1)}>
          <polygon points={pts([A, B, O])} fill={f1} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={c1[0]} b={c1[1]} color={CUT} w={cutW} />
        </g>
      )}
      {p2 > 0 && (
        <g transform={flipT(B, D, Math.PI * p2)}>
          <polygon points={pts([A, B, D])} fill={f2} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <Seg a={A} b={O} color={INK} w={6} />
          <Seg a={c1[0]} b={c1[1]} color={CUT} w={cutW} />
          <Seg a={c2[0]} b={c2[1]} color={CUT} w={cutW} />
        </g>
      )}
      {frame > 0 && <path d={`${outer} ${innerPath}`} fillRule="evenodd" fill={FRAME} opacity={0.4 * frame} />}
      {inner > 0 && <polygon points={pts(sq)} fill={GRN} opacity={0.4 * inner} />}
      {flash.map((o, i) => {
        const tri: Pt[][] = [
          [O, sq[0], sq[1]],
          [O, sq[1], sq[2]],
          [O, sq[2], sq[3]],
          [O, sq[3], sq[0]],
        ];
        return o > 0 ? <polygon key={i} points={pts(tri[i])} fill={GRN} opacity={0.6 * o} /> : null;
      })}
      {glow > 0 && <polygon points={pts(sq)} fill="none" stroke={OK} strokeWidth={14} opacity={glow} strokeLinejoin="round" />}
      {cutsOver > 0 && [c1, c2, c3, c4].map((s, i) => <Seg key={i} a={s[0]} b={s[1]} color={CUT} w={cutW} o={cutsOver} />)}
    </g>
  );
};

// ---------- choices + question card ----------
const CHOICES = ['16', '32', '36', '64', '72'];
type CMark = { i: number; from: number; color: string };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: CMark[] }> = ({ x, y, start, pulse: pl, size = 52, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pl ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pl(i)) / 26))) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${CUT}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        for (const mk2 of marks) {
          if (mk2.i !== i) continue;
          const p = ease(f, mk2.from, 8);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${mk2.color}`;
            bg = mk2.color;
            fg = '#fff';
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const NO = -999;
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 46, start = 0, m = [NO, NO, NO, NO, NO, NO] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 38px', fontSize: size, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A <ColMark on={m[0]} bg={C.primarySoft}>12 by 12</ColMark> square of paper is folded in half along one diagonal, and then in half again along the <ColMark on={m[1]} bg={C.violetSoft}>other diagonal</ColMark>, to make the triangle shown. Point O is the <ColMark on={m[2]} bg={C.primarySoft}>center</ColMark> of the square. A straight cut is made through all the layers, <ColMark on={m[3]} bg={C.violetSoft}>parallel to the long side</ColMark> and <ColMark on={m[4]} bg={C.primarySoft}>2 from O</ColMark>. After unfolding, what is the <ColMark on={m[5]} bg="rgba(245,165,36,0.28)">area of the smaller piece</ColMark>?
    </div>
  );
};

// geometry of the main folded triangle (question, asked, try1, sol1)
const GQ = mk(150, 780, 44);
const OQ = GQ.m(6, 6);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const G = mk(560, 700, 66);
  const chipS = s(0, 0.5);
  const wob = Math.sin((f - chipS) * 0.5) * 7 * Math.max(0, 1 - (f - chipS) / 40) * (f >= chipS ? 1 : 0);
  return (
    <>
      <Stage>
        <Tri g={G} cut={ease(f, s(0, 0.28), 14)} over={1} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, transform: `rotate(${wob}deg)`, transformOrigin: '1480px 450px' }}>
        <Chip x={1330} y={400} start={chipS} color={RED} size={84} pad={34}>
          <Strike start={s(0, 0.86)}>32?</Strike>
        </Chip>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // inset fold animation (top-left): square -> triangle ABD (line 1), ABD -> ABO (line 2)
  const I = mk(130, 440, 18);
  const [iA, iB, iC, iD, iO] = [I.m(0, 0), I.m(12, 0), I.m(12, 12), I.m(0, 12), I.m(6, 6)];
  const q1 = ease(f, s(1, 0.4), 28);
  const q2 = ease(f, s(2, 0.3), 28);
  const inO = ease(f, s(1, 0.05), 8) * (1 - ease(f, s(2, 0.93), 8));
  const second = f >= s(2, 0);
  const phi1 = Math.PI * (1 - q1);
  const phi2 = Math.PI * (1 - q2);
  const cutP = ease(f, s(3, 0.3), 16);
  const O = OQ;
  const hMid = GQ.m(6, 4);
  return (
    <>
      <Stage>
        <Tri g={GQ} cut={cutP} oLab={ease(f, s(2, 0.55), 10)} glowAB={pulse(f, s(3, 0.15), 40)}>
          <Dash a={O} b={hMid} p={ease(f, s(3, 0.7), 12)} color={INK} />
          <Lbl p={[O[0] + 9, O[1] + (hMid[1] - O[1]) * 0.7]} text="2" size={32} anchor="start" o={ease(f, s(3, 0.75), 8)} color={INK} />
        </Tri>
        <g opacity={inO}>
          {!second ? (
            <>
              <polygon points={pts([iA, iB, iD])} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <g transform={flipT(iB, iD, phi1)}>
                <polygon points={pts([iA, iB, iD])} fill={q1 > 0.5 && q1 < 0.98 ? BACK : PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </g>
              <Seg a={iB} b={iD} color={MUTED} w={3.5} />
            </>
          ) : (
            <>
              <polygon points={pts([iA, iB, iO])} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <g transform={flipT(iA, iO, phi2)}>
                <polygon points={pts([iA, iB, iO])} fill={q2 > 0.5 && q2 < 0.98 ? BACK : PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              </g>
              <Seg a={iA} b={iO} color={MUTED} w={3.5} />
            </>
          )}
          <Lbl p={[(iA[0] + iB[0]) / 2, iD[1] - 34]} text="12" o={ease(f, s(1, 0.2), 8) * (second ? 0 : 1) * (1 - ease(f, s(1, 0.4) + 22, 8))} />
          <Lbl p={[iA[0] - 40, (iA[1] + iD[1]) / 2]} text="12" o={ease(f, s(1, 0.3), 8) * (second ? 0 : 1)} />
          {iC && null}
        </g>
      </Stage>
      <QCard x={RX - 40} y={130} w={1020} start={2} m={[s(1, 0.2), s(2, 0.35), s(2, 0.8), s(3, 0.25), s(3, 0.75), s(4, 0.1)]} />
      <ChoiceRow x={RX - 40} y={690} start={(i) => 6 + i * 3} pulse={(i) => [s(4, 0.45), s(4, 0.55), s(4, 0.65), s(4, 0.75), s(4, 0.85)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const O = OQ;
  const A = GQ.m(0, 0);
  const B = GQ.m(12, 0);
  const ra = pulse(f, s(0, 0.2), 40);
  const ab = ease(f, s(1, 0.1), 10) * (1 - ease(f, s(2, 0.1), 10));
  const ai = Math.SQRT1_2;
  return (
    <>
      <Stage>
        <Tri g={GQ} cut={1} oLab={1} glowAB={ab}>
          <Dash a={O} b={GQ.m(6, 4)} color={INK} />
          <Lbl p={[O[0] + 9, O[1] + (GQ.m(6, 4)[1] - O[1]) * 0.7]} text="2" size={32} anchor="start" color={INK} />
          <g transform={`translate(${O[0]} ${O[1]}) scale(${1 + 0.35 * ra}) translate(${-O[0]} ${-O[1]})`}>
            <RightAngle at={O} d1={[-ai, ai]} d2={[ai, ai]} s={34} o={ease(f, s(0, 0.2), 8)} />
          </g>
          <Seg a={A} b={B} color={GRN} w={0} />
          <Lbl p={[(A[0] + B[0]) / 2, A[1] + 44]} text="12" o={ease(f, s(1, 0.3), 8)} />
        </Tri>
      </Stage>
      <QCard x={RX - 40} y={110} w={1020} size={38} start={-30} />
      <ChoiceRow x={RX - 40} y={560} start={() => -30} size={46} />
      <Chip x={RX - 40} y={690} start={s(0, 0.2)} end={s(1, 0.05)} color={CUT} size={44}>
        diagonals cross at a square corner
      </Chip>
      <Chip x={RX - 40} y={690} start={s(1, 0.2)} end={s(2, 0.05)} color={GRN} size={44}>
        edge of the paper
      </Chip>
      <Chip x={RX - 40} y={690} start={s(2, 0.3)} color={AMB} size={44}>
        Area of smaller piece = ?
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri g={GQ} cut={1} oLab={1}>
        <Dash a={OQ} b={GQ.m(6, 4)} color={INK} />
        <Lbl p={[OQ[0] + 16, GQ.m(6, 4)[1] - 29]} text="2" size={40} anchor="start" color={INK} />
      </Tri>
    </Stage>
    <QCard x={RX - 40} y={110} w={1020} size={42} start={-30} />
    <ChoiceRow x={RX - 40} y={640} start={() => -30} size={46} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.55)', transformOrigin: '400px 290px' }}>
      <Countdown scene={scene} seconds={5} x={400} y={290} tick={TICK} />
    </div>
  </>
);

// ---- Solution 1 ----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const G = mk(110, 740, 44);
  const S = mk(1060, 780, 40);
  const [A, B, Cc, D, O] = [S.m(0, 0), S.m(12, 0), S.m(12, 12), S.m(0, 12), S.m(6, 6)];
  const quarters: Pt[][] = [
    [O, A, B],
    [O, B, Cc],
    [O, Cc, D],
    [O, D, A],
  ];
  const sides: [Pt, Pt][] = [[A, B], [B, Cc], [Cc, D], [D, A]];
  const inner: [Pt, Pt][] = [
    [S.m(4, 4), S.m(8, 4)],
    [S.m(8, 4), S.m(8, 8)],
    [S.m(8, 8), S.m(4, 8)],
    [S.m(4, 8), S.m(4, 4)],
  ];
  const ticks: [Pt, Pt][] = [[O, S.m(6, 4)], [O, S.m(8, 6)], [O, S.m(6, 8)], [O, S.m(4, 6)]];
  const tl: Pt[] = [[O[0] + 38, O[1] + 40], [O[0] + 40, O[1] - 38], [O[0] - 38, O[1] - 40], [O[0] - 40, O[1] + 38]];
  const draw = ease(f, s(0, 0.4), 24);
  return (
    <>
      <Stage>
        <Tri g={G} cut={1} />
        <polygon points={pts([A, B, Cc, D])} fill={PAPER} opacity={draw} />
        {quarters.map((q, i) => (
          <polygon key={i} points={pts(q)} fill={QUAD[i]} opacity={0.3 * ease(f, s(1, 0.15 + i * 0.2), 10)} />
        ))}
        <polygon points={pts([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={draw} />
        <Seg a={A} b={Cc} color={MUTED} w={5} o={draw} />
        <Seg a={B} b={D} color={MUTED} w={5} o={draw} />
        <Seg a={G.m(0, 0)} b={G.m(12, 0)} color={GRN} w={14} o={ease(f, s(2, 0.05), 10) * 0.9} />
        {sides.map((sd, i) => (
          <Seg key={i} a={sd[0]} b={sd[1]} color={QUAD[i]} w={13} o={ease(f, s(2, 0.2 + i * 0.16), 8)} />
        ))}
        {inner.map((sd, i) => (
          <Seg key={i} a={sd[0]} b={sd[1]} color={QUAD[i]} w={11} p={ease(f, s(3, 0.1 + i * 0.12), 12)} />
        ))}
        {ticks.map((t, i) => (
          <Dash key={i} a={t[0]} b={t[1]} color={INK} w={4} p={ease(f, s(3, 0.4 + i * 0.1), 8)} />
        ))}
        {tl.map((p, i) => (
          <Lbl key={i} p={p} text="2" size={44} o={ease(f, s(3, 0.5 + i * 0.1), 8)} />
        ))}
      </Stage>
      <Chip x={1060} y={170} start={s(1, 0.1)} color={CUT} size={50}>
        4 quarters
      </Chip>
    </>
  );
};

const Sol1Open: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = mk(640, 800, 52);
  const m = g.m;
  const O = m(6, 6);
  const p1 = ease(f, s(0, 0.2), 36);
  const p2 = ease(f, s(1, 0.1), 40);
  const done = p2 >= 1;
  const fl = [0, 1, 2, 3].map((i) => (done ? pulse(f, s(1, 0.5 + i * 0.1), 18) : 0));
  const inner = done ? ease(f, s(1, 0.85), 14) : 0;
  const frame = ease(f, s(3, 0.15), 16);
  const ans = s(4, 0.88);
  const outer = pulse(f, s(5, 0.1), 40);
  const lab12 = ease(f, s(5, 0.35), 10);
  const pr = pulse(f, s(4, 0.4), 40) * 0.0;
  const h = ease(f, s(2, 0.2), 14);
  const bracketY = m(6, 1.6)[1];
  const bx0 = m(4, 0)[0];
  const bx1 = m(8, 0)[0];
  return (
    <>
      <Stage>
        <Unfold g={g} c={4} p1={p1} p2={p2} inner={inner} frame={frame} flash={fl} cutsOver={done ? 1 : 0} glow={pulse(f, s(4, 0.5), 40) * 0.8 + pr} />
        {outer > 0 && <polygon points={pts([m(0, 0), m(12, 0), m(12, 12), m(0, 12)])} fill="none" stroke={AMB} strokeWidth={18} opacity={outer} strokeLinejoin="round" />}
        <Seg a={O} b={m(4, 6)} color={INK} w={6} p={h} />
        <Seg a={O} b={m(8, 6)} color={INK} w={6} p={h} />
        <Lbl p={[m(5, 6)[0], O[1] - 40]} text="2" o={h} />
        <Lbl p={[m(7, 6)[0], O[1] - 40]} text="2" o={h} />
        {h > 0 && (
          <path d={`M ${bx0} ${bracketY - 14} V ${bracketY} H ${bx1} V ${bracketY - 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, s(2, 0.55), 10)} />
        )}
        <Lbl p={[(bx0 + bx1) / 2, bracketY + 40]} text="4" o={ease(f, s(2, 0.8), 8)} />
        <Lbl p={[m(6, 12)[0], m(6, 12)[1] - 38]} text="12" o={lab12} />
        <Lbl p={[m(0, 6)[0] - 46, m(0, 6)[1]]} text="12" o={lab12} />
      </Stage>
      <Chip x={90} y={250} start={s(3, 0.3)} color={GRN} size={46}>
        small square
      </Chip>
      <Chip x={90} y={340} start={s(3, 0.6)} color={FRAME_DK} size={46}>
        frame
      </Chip>
      <Chip x={90} y={430} start={ans} color={OK} size={50} solid>
        Choice A: 16
      </Chip>
      <Confetti x={330} y={690} start={ans} seed={7} />
      <Answer x={330} y={690} value="16" start={ans} chime={CHIME} />
      <TexRow x={1340} y={190} tex={String.raw`2 + 2 = 4`} start={s(2, 0.55)} size={54} />
      <Eq
        x={1340}
        y={320}
        parts={[
          { start: s(4, 0.3), node: <Tex tex={String.raw`4 \times 4 =`} size={54} /> },
          { start: ans, node: <Tex tex="16" size={62} color={OK} /> },
        ]}
      />
      <TexRow x={1340} y={450} tex={String.raw`12 \times 12 = 144`} start={s(5, 0.55)} size={54} />
      <TexRow x={1340} y={580} tex={String.raw`144 - 16 = 128`} start={s(6, 0.35)} size={54} />
      <Chip x={1340} y={700} start={s(6, 0.75)} color={OK} size={48}>
        16 &lt; 128 ✓
      </Chip>
    </>
  );
};

// ---- Solution 2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = mk(110, 760, 52);
  const m = g.m;
  const [A, B, O] = [m(0, 0), m(12, 0), m(6, 6)];
  const P = m(4, 4);
  const Q = m(8, 4);
  const H = m(6, 4);
  const little = ease(f, s(0, 0.3), 14);
  const halfL = ease(f, s(4, 0.1), 12);
  const ghostO = ease(f, s(1, 0.15), 10);
  const clear = s(7, 0.0);
  const upAB = (v: Pt, dx: number) => <Dash a={v} b={[v[0] + dx, v[1] - 130]} color={MUTED} w={4} o={ghostO} />;
  const par = pulse(f, s(2, 0.15), 36);
  // layer icons
  const icon = (x: number, n: number, start: number) => (
    <g opacity={ease(f, start, 10)}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + (n - 1 - i) * 26} y={210 + i * 26} width={110} height={110} rx={6} fill={PAPER} stroke={INK} strokeWidth={5} transform={`translate(0 ${-(n - 1) * 26})`} />
      ))}
    </g>
  );
  const ans = s(8, 0.9);
  return (
    <>
      <Stage>
        <Tri g={g} c={4} cut={1} little={0.45 * little + 0.2 * pulse(f, s(2, 0.15), 36)}>
          {/* 45 degree corners at A and B */}
          {upAB(A, 0)}
          {upAB(B, 0)}
          <RightAngle at={A} d1={[1, 0]} d2={[0, -1]} s={26} o={ghostO} />
          <RightAngle at={B} d1={[-1, 0]} d2={[0, -1]} s={26} o={ghostO} />
          <Ang v={A} a={B} b={O} r={90} color={GRN} o={ease(f, s(1, 0.4), 10)} />
          <Ang v={B} a={A} b={O} r={90} color={GRN} o={ease(f, s(1, 0.5), 10)} />
          <Lbl p={[A[0] + 110, A[1] + 42]} text="45°" color={GRN} o={ease(f, s(1, 0.55), 10)} />
          <Lbl p={[B[0] - 110, B[1] + 42]} text="45°" color={GRN} o={ease(f, s(1, 0.65), 10)} />
          <Ang v={P} a={Q} b={O} r={46} color={GRN} o={ease(f, s(2, 0.5), 10)} />
          <Ang v={Q} a={P} b={O} r={46} color={GRN} o={ease(f, s(2, 0.55), 10)} />
          <Lbl p={[P[0] - 90, P[1] - 50]} text="45°" color={GRN} o={ease(f, s(2, 0.6), 10)} />
          <Lbl p={[Q[0] + 90, Q[1] - 50]} text="45°" color={GRN} o={ease(f, s(2, 0.65), 10)} />
          {par > 0 && (
            <>
              <Seg a={A} b={B} color={AMB} w={16} o={par * 0.7} />
              <Seg a={P} b={Q} color={AMB} w={18} o={par * 0.9} />
            </>
          )}
          <Dash a={O} b={H} p={ease(f, s(3, 0.3), 14)} color={INK} />
          {halfL > 0 && <polygon points={pts([O, H, P])} fill={OK} opacity={0.35 * halfL} />}
          <RightAngle at={H} d1={[-1, 0]} d2={[0, -1]} s={22} o={ease(f, s(4, 0.35), 10)} />
        </Tri>
        {/* enlarged half of the little triangle: right angle, 45 degrees, legs 2 and 2 */}
        {(() => {
          const k = 140;
          const iO: Pt = [1440, 330];
          const iH: Pt = [1440, 330 + 2 * k];
          const iQ: Pt = [1440 + 2 * k, 330 + 2 * k];
          const io = ease(f, s(4, 0.5), 12) * (1 - ease(f, clear - 10, 10));
          if (io <= 0) return null;
          return (
            <g opacity={io}>
              <polygon points={pts([iO, iH, iQ])} fill={OK} fillOpacity={0.3} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
              <RightAngle at={iH} d1={[0, -1]} d2={[1, 0]} s={44} o={ease(f, s(4, 0.55), 10)} />
              <Ang v={iQ} a={iH} b={iO} r={64} color={GRN} o={ease(f, s(4, 0.55), 10)} />
              <Lbl p={[iQ[0] + 18, iQ[1] - 14]} text="45°" size={44} anchor="start" color={GRN} o={ease(f, s(4, 0.57), 10)} />
              <Lbl p={[iO[0] - 40, (iO[1] + iH[1]) / 2]} text="2" size={56} o={ease(f, s(4, 0.6), 10)} />
              <Lbl p={[(iH[0] + iQ[0]) / 2, iH[1] + 46]} text="2" size={56} o={ease(f, s(4, 0.75), 10)} />
            </g>
          );
        })()}
        {/* layers */}
        <g transform="translate(0 0)" opacity={1}>
          <g>
            <text x={0} y={0} />
          </g>
        </g>
        {icon(940, 1, s(7, 0.1))}
        {icon(1260, 2, s(7, 0.45))}
        {icon(1590, 4, s(7, 0.8))}
        <Lbl p={[995, 410]} text="sheet" size={44} o={ease(f, s(7, 0.15), 10)} />
        <Lbl p={[1330, 410]} text="2 layers" size={44} o={ease(f, s(7, 0.5), 10)} />
        <Lbl p={[1700, 410]} text="4 layers" size={44} o={ease(f, s(7, 0.85), 10)} />
        <Seg a={[1090, 250]} b={[1200, 250]} color={MUTED} w={6} o={ease(f, s(7, 0.35), 10)} />
        <Seg a={[1430, 250]} b={[1540, 250]} color={MUTED} w={6} o={ease(f, s(7, 0.7), 10)} />
      </Stage>
      <TexRow x={820} y={200} tex={String.raw`90^\circ \div 2 = 45^\circ`} start={s(1, 0.3)} end={clear} size={56} />
      <TexRow x={820} y={330} tex={String.raw`\text{base} = 2 + 2 = 4`} start={s(5, 0.4)} end={clear} size={56} />
      <TexRow x={820} y={440} tex={String.raw`\text{height} = 2`} start={s(5, 0.8)} end={clear} size={56} />
      <TexRow x={820} y={570} tex={String.raw`\dfrac12 \times 4 \times 2 = 4`} start={s(6, 0.4)} end={clear} size={62} />
      <Eq
        x={820}
        y={480}
        parts={[
          { start: s(8, 0.2), node: <Tex tex={String.raw`4 \times 4 =`} size={58} /> },
          { start: ans, node: <Tex tex="16" size={66} color={OK} /> },
        ]}
      />
      <Chip x={820} y={590} start={s(8, 0.92)} color={OK} size={46}>
        16 again ✓
      </Chip>
      <Confetti x={1640} y={560} start={ans} seed={5} />
      <Answer x={1640} y={560} value="16" start={ans} chime={CHIME} />
      <div style={{ position: 'absolute', left: 820, top: 710, width: 1050, background: C.card, borderRadius: 28, padding: '14px 40px', borderLeft: `14px solid ${GRN}`, fontSize: 46, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(9, 0.35)) }}>
        one layer's area × number of layers
      </div>
    </>
  );
};

// ---- Traps ----
const RedCard: React.FC<{ from: number; to?: number; chip: string; children: React.ReactNode }> = ({ from, to, chip, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : fadeTo(f, to, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 90, top: 160, width: 1740, height: 640, background: C.card, borderRadius: 32, borderLeft: `16px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <div style={{ position: 'absolute', left: 140, top: 190, background: RED, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 58, fontWeight: 900 }}>{chip}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = mk(160, 700, 50);
  const m = g.m;
  const O = m(6, 6);
  const gd = mk(160, 700, 50);
  const mini = mk(1480, 640, 25);
  const E = mk(220, 720, 34);
  return (
    <>
      {/* B */}
      <RedCard from={s(0, 0)} to={s(1, 0)} chip="B 32">
        <Stage>
          <Tri g={g} cut={1} little={0.45} over={0} />
          <polygon points={pts([m(4, 4), m(8, 4), m(8, 6), m(4, 6)])} fill={RED} fillOpacity={0.12 * ease(f, s(0, 0.3), 12)} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, s(0, 0.3), 12)} />
        </Stage>
        <TexRow x={860} y={330} tex={String.raw`4 \times 2 \times 4 = 32`} start={s(0, 0.55)} size={62} />
        <Chip x={860} y={470} start={s(0, 0.75)} color={RED} size={48}>
          forgot the ½
        </Chip>
      </RedCard>
      {/* C */}
      <RedCard from={s(1, 0)} to={s(3, 0)} chip="C 36">
        <Stage>
          <Tri g={g} whole={{ color: RED, o: 0.25 * ease(f, s(1, 0.3), 12) }} />
          <Dash a={O} b={m(6, 0)} p={ease(f, s(2, 0.15), 14)} color={INK} />
          <Lbl p={[O[0] + 36, (O[1] + m(6, 0)[1]) / 2]} text="6" o={ease(f, s(2, 0.3), 8)} />
          <Lbl p={[(m(0, 0)[0] + m(12, 0)[0]) / 2, m(0, 0)[1] + 44]} text="12" o={ease(f, s(2, 0.45), 8)} />
        </Stage>
        <Chip x={860} y={300} start={s(1, 0.35)} color={RED} size={48}>
          before any cut
        </Chip>
        <TexRow x={860} y={430} tex={String.raw`6 = 12 \div 2`} start={s(2, 0.3)} size={58} />
        <TexRow x={860} y={550} tex={String.raw`\dfrac12 \times 12 \times 6 = 36`} start={s(2, 0.7)} size={62} />
      </RedCard>
      {/* D */}
      <RedCard from={s(3, 0)} to={s(5, 0)} chip="D 64">
        <Stage>
          <Tri g={gd} cut={0} />
          <Seg a={gd.m(2, 2)} b={gd.m(10, 2)} color={RED} w={11} p={ease(f, s(3, 0.3), 14)} />
          <VBr x={gd.m(6, 0)[0] - 30} y0={gd.m(0, 0)[1]} y1={gd.m(0, 2)[1]} o={ease(f, s(3, 0.55), 10)} side={-1} />
          <Lbl p={[gd.m(6, 0)[0] - 78, (gd.m(0, 0)[1] + gd.m(0, 2)[1]) / 2]} text="2" o={ease(f, s(3, 0.65), 8)} color={RED} />
          <Dash a={gd.m(6, 6)} b={gd.m(6, 2)} p={ease(f, s(3, 0.8), 12)} color={INK} />
          <polygon points={pts([mini.m(0, 0), mini.m(12, 0), mini.m(12, 12), mini.m(0, 12)])} fill={PAPER} stroke={INK} strokeWidth={5} opacity={ease(f, s(4, 0.1), 10)} />
          <polygon points={pts([mini.m(2, 2), mini.m(10, 2), mini.m(10, 10), mini.m(2, 10)])} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={7} opacity={ease(f, s(4, 0.1), 10)} />
        </Stage>
        <TexRow x={860} y={330} tex={String.raw`6 - 2 = 4`} start={s(3, 0.82)} size={58} />
        <TexRow x={860} y={470} tex={String.raw`4 + 4 = 8`} start={s(4, 0.1)} size={58} />
        <TexRow x={860} y={590} tex={String.raw`8 \times 8 = 64`} start={s(4, 0.6)} size={62} />
      </RedCard>
      {/* E */}
      <RedCard from={s(5, 0)} to={s(6, 0)} chip="E 72">
        <Stage>
          <polygon points={pts([E.m(0, 0), E.m(12, 0), E.m(12, 12), E.m(0, 12)])} fill={PAPER} stroke={INK} strokeWidth={6} />
          <polygon points={pts([E.m(0, 0), E.m(6, 0), E.m(6, 12), E.m(0, 12)])} fill={RED} opacity={0.25 * ease(f, s(5, 0.4), 12)} />
          <Dash a={E.m(6, 0)} b={E.m(6, 12)} p={ease(f, s(5, 0.3), 14)} color={RED} w={7} />
        </Stage>
        <TexRow x={860} y={330} tex={String.raw`144 \div 2 = 72`} start={s(5, 0.5)} size={62} />
        <Chip x={860} y={470} start={s(5, 0.8)} color={RED} size={48}>
          cut splits it evenly?
        </Chip>
      </RedCard>
      {/* habit */}
      <div style={{ position: 'absolute', left: 190, top: 300, width: 1540, background: C.card, borderRadius: 32, padding: '36px 56px', borderLeft: `16px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center', ...fadeUp(f, s(6, 0.2)) }}>
        <div style={{ fontSize: 72, fontWeight: 900 }}>Where is each length measured from?</div>
        <div style={{ fontSize: 72, fontWeight: 900, color: GRN, marginTop: 30, opacity: ease(f, s(6, 0.6), 12) }}>Keep the ½</div>
      </div>
    </>
  );
};

// ---- Variant ----
const GV = mk(130, 720, 36, 16);
const VCard: React.FC<{ s2: number; size?: number; y?: number }> = ({ s2, size = 56, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 830, top: y, width: 1000, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -30) }}>
      <div>
        A <b>16 by 16</b> square is folded the same way.
      </div>
      <div style={{ opacity: ease(f, s2, 12) }}>
        The cut is parallel to the long side, <b>3</b> from the long side. What is the <b>area of the smaller piece</b>?
      </div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = GV;
  const A = g.m(0, 0);
  const B = g.m(16, 0);
  return (
    <>
      <Stage>
        <Tri g={g} c={3} cut={ease(f, s(1, 0.25), 16)}>
          <Lbl p={[(A[0] + B[0]) / 2, A[1] + 44]} text="16" o={ease(f, s(0, 0.55), 10)} />
          <VBr x={g.m(8, 0)[0] + 20} y0={g.m(0, 0)[1]} y1={g.m(0, 3)[1]} o={ease(f, s(1, 0.5), 10)} side={-1} />
          <Lbl p={[g.m(8, 0)[0] + 70, (g.m(0, 0)[1] + g.m(0, 3)[1]) / 2]} text="3" o={ease(f, s(1, 0.6), 10)} />
        </Tri>
      </Stage>
      <VCard s2={s(1, 0.05)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const g = GV;
  const A = g.m(0, 0);
  const B = g.m(16, 0);
  return (
    <>
      <Stage>
        <Tri g={g} c={3} cut={1}>
          <Lbl p={[(A[0] + B[0]) / 2, A[1] + 44]} text="16" />
          <VBr x={g.m(8, 0)[0] + 20} y0={g.m(0, 0)[1]} y1={g.m(0, 3)[1]} o={1} side={-1} />
          <Lbl p={[g.m(8, 0)[0] + 70, (g.m(0, 0)[1] + g.m(0, 3)[1]) / 2]} text="3" />
        </Tri>
      </Stage>
      <VCard s2={-30} size={46} y={120} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '1330px 640px' }}>
        <Countdown scene={scene} seconds={5} x={1330} y={640} tick={TICK} />
      </div>
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = mk(100, 720, 34, 16);
  const m = g.m;
  const O = m(8, 8);
  const mini = mk(1440, 560, 24, 16);
  const p1 = ease(f, s(1, 0.15), 14);
  const p2 = ease(f, s(1, 0.4), 14);
  const ans = s(2, 0.88);
  const A = m(0, 0);
  const B = m(16, 0);
  return (
    <>
      <Stage>
        <Tri g={g} c={3} cut={1}>
          <Dash a={O} b={m(8, 0)} p={ease(f, s(0, 0.15), 14)} color={INK} />
          <VBr x={O[0] - 30} y0={O[1]} y1={m(8, 0)[1]} o={ease(f, s(0, 0.2), 8)} />
          <Lbl p={[O[0] - 72, (O[1] + m(8, 0)[1]) / 2]} text="8" o={ease(f, s(0, 0.2), 8)} />
          <Lbl p={[O[0] + 40, (m(8, 3)[1] + O[1]) / 2]} text="5" color={CUT} o={ease(f, s(0, 0.75), 8)} />
          <Lbl p={[O[0] + 40, (m(8, 0)[1] + m(8, 3)[1]) / 2]} text="3" o={ease(f, s(0, 0.55), 8)} />
          <Seg a={O} b={m(8, 3)} color={CUT} w={9} o={ease(f, s(0, 0.7), 8)} />
          <Lbl p={[(A[0] + B[0]) / 2 - 100, A[1] + 44]} text="16" o={ease(f, s(0, 0.05), 8)} />
        </Tri>
        {f >= s(1, 0) - 2 && <Unfold g={mini} c={3} p1={p1} p2={p2} inner={p2 >= 1 ? ease(f, s(1, 0.7), 12) : 0} cutsOver={p2 >= 1 ? 1 : 0} glow={ease(f, s(2, 0.3), 10) * 0.6} />}
      </Stage>
      <TexRow x={740} y={190} tex={String.raw`8 = 16 \div 2`} start={s(0, 0.15)} size={54} end={s(1, 0)} />
      <TexRow x={740} y={300} tex={String.raw`8 - 3 = 5`} start={s(0, 0.7)} size={54} end={s(1, 0)} />
      <TexRow x={740} y={190} tex={String.raw`5 + 5 = 10`} start={s(1, 0.75)} size={58} />
      <Eq
        x={740}
        y={310}
        parts={[
          { start: s(2, 0.3), node: <Tex tex={String.raw`10 \times 10 =`} size={58} /> },
          { start: ans, node: <Tex tex="100" size={66} color={OK} /> },
        ]}
        end={s(3, 0.0)}
      />
      <TexRow x={740} y={420} tex={String.raw`16 \times 16 = 256`} start={s(3, 0.5)} size={58} end={s(4, 0.0)} />
      <TexRow x={740} y={420} tex={String.raw`256 - 100 = 156`} start={s(4, 0.35)} size={58} />
      <Chip x={740} y={540} start={s(4, 0.75)} color={OK} size={46}>
        100 &lt; 156 ✓
      </Chip>
      <Confetti x={1640} y={715} start={ans} seed={3} />
      <Answer x={1640} y={715} value="100" start={ans} chime={CHIME} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // L1: two bits either side of a dashed fold line open into one piece
  const fx = 960; // fold line x (integer so the two halves meet exactly)
  const [y0, y1, yc, nt, hw] = [330, 750, 540, 70, 280];
  const fa: Pt = [fx, y0];
  const fb: Pt = [fx, y1];
  const half: Pt[] = [[fx - hw, y0], [fx, y0], [fx, yc - nt], [fx - nt, yc], [fx, yc + nt], [fx, y1], [fx - hw, y1]];
  const edge: Pt[] = [[fx, y0], [fx - hw, y0], [fx - hw, y1], [fx, y1]];
  const notch: Pt[] = [[fx, yc - nt], [fx - nt, yc], [fx, yc + nt]];
  const q = ease(f, s(0, 0.45), 30);
  const foldOff = ease(f, s(0, 0.45) + 32, 10);
  const l1o = fadeTo(f, s(1, 0.0), 0, 10);
  // L2: rule card
  const T = mk(120, 700, 40);
  const S = mk(1000, 700, 36);
  const O = T.m(6, 6);
  const r2 = ease(f, s(1, 0.1), 14);
  const sqp = [S.m(0, 0), S.m(12, 0), S.m(12, 12), S.m(0, 12)];
  const inn = [S.m(4, 4), S.m(8, 4), S.m(8, 8), S.m(4, 8)];
  return (
    <>
      <Stage>
        <g opacity={l1o}>
          {/* one piece of paper folded on a dashed line, a notch cut against the fold, opening into one symmetric piece */}
          <g transform={`translate(${Math.round(150 * (1 - q))} 0)`}>
            <g opacity={0.45}>
              <polygon points={pts(half)} fill={GRN} />
              <g transform={flipT(fa, fb, Math.PI * q)}>
                <polygon points={pts(half)} fill={GRN} />
              </g>
            </g>
            {[0, 1].map((i) => (
              <g key={i} transform={i ? flipT(fa, fb, Math.PI * q) : undefined}>
                <polyline points={pts(edge)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
                <polyline points={pts(notch)} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
              </g>
            ))}
            <Dash a={fa} b={[fx, yc - nt]} color={INK} w={6} o={1 - foldOff} />
            <Dash a={[fx, yc + nt]} b={fb} color={INK} w={6} o={1 - foldOff} />
          </g>
        </g>
        {r2 > 0 && (
          <g opacity={r2}>
            <Tri g={T} cut={1} oLab={0}>
              <Dash a={O} b={T.m(6, 4)} color={INK} />
              <Lbl p={[O[0] + 16, T.m(6, 4)[1] - 22]} text="d" size={40} anchor="start" color={CUT} />
            </Tri>
            <polygon points={pts(sqp)} fill={PAPER} stroke={INK} strokeWidth={6} />
            <polygon points={pts(inn)} fill={GRN} fillOpacity={0.4} stroke={CUT} strokeWidth={10} strokeLinejoin="round" />
            <path d={`M ${S.m(4, 3)[0]} ${S.m(4, 3)[1] - 14} V ${S.m(4, 3)[1]} H ${S.m(8, 3)[0]} V ${S.m(4, 3)[1] - 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, s(1, 0.5), 10)} />
            <Lbl p={[(S.m(4, 3)[0] + S.m(8, 3)[0]) / 2, S.m(4, 3)[1] + 42]} text="2d" color={CUT} o={ease(f, s(1, 0.6), 10)} />
            <path d={`M ${T.m(12, 0)[0] + 80} 580 H ${S.m(0, 0)[0] - 80}`} stroke={MUTED} strokeWidth={8} strokeLinecap="round" fill="none" />
            <path d={`M ${S.m(0, 0)[0] - 100} 556 L ${S.m(0, 0)[0] - 70} 580 L ${S.m(0, 0)[0] - 100} 604`} stroke={MUTED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        )}
      </Stage>
      <Chip x={120} y={170} start={s(1, 0.2)} color={CUT} size={46}>
        cut d from O
      </Chip>
      <Chip x={1000} y={170} start={s(1, 0.45)} color={GRN} size={46}>
        square of side 2d
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy folding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-open': Sol1Open,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the folded triangle with its cut. No inner square, no 16, no choices.
const GT = mk(24, 520, 54);
export const Thumb: React.FC = () => {
  const O = GT.m(6, 6);
  const H = GT.m(6, 4);
  const A = GT.m(0, 0);
  const B = GT.m(12, 0);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['The', <span key="n" style={{ color: RED }}>32 Trap</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <Tri g={GT} cut={1} oLab={1}>
          <Dash a={O} b={H} color={INK} w={6} />
          <Lbl p={[O[0] + 24, H[1] - 28]} text="2" size={52} anchor="start" />
          <Lbl p={[(A[0] + B[0]) / 2, A[1] + 50]} text="12" size={56} />
        </Tri>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
