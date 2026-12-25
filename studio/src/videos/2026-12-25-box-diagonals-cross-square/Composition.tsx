import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-box-diagonals-cross-square';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const CH = ['28', '100', '128', '136', '164'];
const S28 = Math.sqrt(28);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- 3D box (projection from verify.py: X = .848x - .53y, Y = .829z + .296x + .474y) ----------
type Dims = { ex: number; ey: number; c: number };
type View = { ox: number; oy: number; k: number };
const V3: Record<string, [number, number, number]> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const proj = (n: string, d: Dims, m: View): Pt => {
  const [a, b, z] = V3[n];
  const x = a * d.ex;
  const y = b * d.ey;
  return [m.ox + m.k * (0.848 * x - 0.53 * y), m.oy - m.k * (0.829 * z * d.c + 0.296 * x + 0.474 * y)];
};
const D68 = (c: number): Dims => ({ ex: 8, ey: 6, c });
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], p)} y2={lerp(a[1], b[1], p)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

const Ticks: React.FC<{ p: Pt; q: Pt; n?: number; color?: string; o: number }> = ({ p, q, n = 1, color = C.ink, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={mx + ux * c - uy * 16} y1={my + uy * c + ux * 16} x2={mx + ux * c + uy * 16} y2={my + uy * c - ux * 16} />;
      })}
    </g>
  );
};

const Poly4: React.FC<{ pts: Pt[]; fill: string; fo: number; stroke?: string; sw?: number; o?: number }> = ({ pts, fill, fo, stroke, sw = 0, o = 1 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" opacity={o} />;

/** The box: faint body, hidden edges dashed, solid edges, edge labels. `under` draws behind the solid edges, `children` on top. */
const Box3: React.FC<{
  d: Dims;
  m: View;
  o?: number;
  ghost?: boolean;
  lbl?: number;
  lblText?: [string, string, string];
  lblSize?: number;
  pulse?: number;
  under?: (P: (n: string) => Pt) => React.ReactNode;
  children?: (P: (n: string) => Pt) => React.ReactNode;
}> = ({ d, m, o = 1, ghost = false, lbl = 0, lblText = ['8', '6', 'c'], lblSize = 52, pulse = 0, under, children }) => {
  const P = (n: string) => proj(n, d, m);
  const edge = (a: string, b: string, hidden = false) => (
    <Seg key={a + b} a={P(a)} b={P(b)} color={ghost ? C.muted : hidden ? C.muted : C.ink} w={ghost ? 5 : hidden ? 4 : 7} dash={ghost || hidden ? '10 9' : undefined} />
  );
  const sc = 1 + pulse * 0.25;
  const L = (p: Pt, text: string, color: string) => <Lbl p={p} text={text} color={color} size={lblSize * sc} o={lbl} />;
  const ab = mid(P('A'), P('B'));
  const ad = mid(P('A'), P('D'));
  const dh = mid(P('D'), P('H'));
  return (
    <g opacity={o}>
      {!ghost && <Poly4 pts={['A', 'B', 'F', 'G', 'H', 'D'].map(P)} fill="#fff" fo={0.8} />}
      {[['C', 'B'], ['C', 'D'], ['C', 'G']].map(([a, b]) => edge(a, b, true))}
      {under?.(P)}
      {[['A', 'B'], ['A', 'D'], ['A', 'E'], ['B', 'F'], ['D', 'H'], ['E', 'F'], ['F', 'G'], ['G', 'H'], ['H', 'E']].map(([a, b]) => edge(a, b))}
      {children?.(P)}
      {L([ab[0] + 14, ab[1] + 50], lblText[0], C.ink)}
      {L([ad[0] - 40, ad[1] + 40], lblText[1], C.ink)}
      {L([dh[0] - 50, dh[1]], lblText[2], AMB)}
    </g>
  );
};

/** All the diagonals a scene wants; `p` draws them on. */
const Diag: React.FC<{ P: (n: string) => Pt; a: string; b: string; color: string; w?: number; o?: number; p?: number }> = ({ P, a, b, color, w = 10, o = 1, p = 1 }) => <Seg a={P(a)} b={P(b)} color={color} w={w} o={o} p={p} />;
const CENTRE = (P: (n: string) => Pt) => mid(P('A'), P('G'));
const QUADS: Record<string, string[]> = { c: ['A', 'C', 'G', 'E'], '8': ['A', 'B', 'G', 'H'], '6': ['A', 'D', 'G', 'F'] };

// ---------- flat slice ----------
const Flat: React.FC<{
  cx: number;
  cy: number;
  w: number;
  h: number;
  k?: number;
  o?: number;
  rights?: number;
  centreMark?: number;
  ticks?: number;
  qmark?: number;
  diag?: number;
  fill?: number;
  lblW?: string;
  lblH?: string;
}> = ({ cx, cy, w, h, k = 36, o = 1, rights = 0, centreMark = 0, ticks = 0, qmark = 0, diag = 1, fill = 0.16, lblW, lblH }) => {
  if (o <= 0) return null;
  const hw = (w * k) / 2;
  const hh = (h * k) / 2;
  const TL: Pt = [cx - hw, cy - hh];
  const TR: Pt = [cx + hw, cy - hh];
  const BR: Pt = [cx + hw, cy + hh];
  const BL: Pt = [cx - hw, cy + hh];
  const O: Pt = [cx, cy];
  return (
    <g opacity={o}>
      <Poly4 pts={[TL, TR, BR, BL]} fill={AMB} fo={fill} stroke={C.ink} sw={7} />
      <Seg a={TL} b={BR} color={GREEN} w={10} o={diag} />
      <Seg a={TR} b={BL} color={VIO} w={10} o={diag} />
      <Dot p={O} color={C.ink} r={9} o={diag} />
      <RightMark at={TL} toward={TR} along={BL} o={rights} />
      <RightMark at={TR} toward={TL} along={BR} o={rights} />
      <RightMark at={BR} toward={BL} along={TR} o={rights} />
      <RightMark at={BL} toward={BR} along={TL} o={rights} />
      <RightMark at={O} toward={TR} along={BR} o={centreMark} s={26} />
      {[TL, TR, BR, BL].map((p, i) => (
        <Ticks key={i} p={O} q={p} o={ticks} color={C.red} />
      ))}
      {qmark > 0 && <Lbl p={[cx + 120, cy - 10]} text="90°?" size={56} color={C.red} o={qmark} />}
      {lblH && <Lbl p={[cx + hw + 40, cy]} text={lblH} color={AMB} o={1} />}
      {lblW && <Lbl p={[cx, cy - hh - 44]} text={lblW} color={C.ink} o={1} size={48} />}
    </g>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1370, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color = C.violet, size = 40, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type ChipState = { label: string; wrong?: number; right?: number };
const Chips: React.FC<{ x: number; y: number; items: ChipState[]; start?: (i: number) => number; col?: boolean }> = ({ x, y, items, start, col }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', gap: col ? 16 : 22 }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), alignSelf: col ? 'flex-start' : undefined, background: bg, color: fg, borderRadius: 18, padding: '12px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c.label}
          </div>
        );
      })}
    </div>
  );
};

const CC = <Tex tex="c" size={48} />;
const C2 = <Tex tex="c^2" size={48} />;

const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; variant?: boolean }> = ({ scene, x, y, w, variant }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {variant ? (
        <>
          A box has edges <Tex tex="5" size={48} />, <Tex tex="7" size={48} /> and {CC}. Two space diagonals are <Mark on={at(scene, 0, 0.6)}>perpendicular</Mark>. What is the <Mark on={at(scene, 1, 0.3)}>sum of all possible values of {C2}</Mark>?
        </>
      ) : (
        <>
          A rectangular box has edges <Mark on={at(scene, 0, 0.6)}><Tex tex="6" size={48} />, <Tex tex="8" size={48} /> and {CC}</Mark>. Two of its four space diagonals are <Mark on={at(scene, 1, 0.55)}>perpendicular</Mark> to each other. What is the{' '}
          <Mark on={at(scene, 2, 0.3)}>sum of all possible values of {C2}</Mark>?
        </>
      )}
    </div>
  );
};

// ---------- views ----------
const MB: View = { ox: 420, oy: 790, k: 44 };
const FX = 1110; // flat panel centre x

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(scene, 1, 0.1), 14);
  return (
    <>
      <Stage>
        <Box3 d={D68(7)} m={MB} lbl={ease(f, 10, 12)}>
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} />
              <Diag P={P} a="C" b="E" color={VIO} />
              <Dot p={CENTRE(P)} color={C.ink} />
            </>
          )}
        </Box3>
        <Box3 d={D68(4)} m={{ ox: 1180, oy: 640, k: 36 }} ghost o={ease(f, at(scene, 1, 0.1), 16)} />
        <Lbl p={[1260, 520]} text="?" size={120} color={VIO} o={ease(f, at(scene, 1, 0.3), 12)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 150, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '14px 44px', fontSize: 100, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, 4) }}>100?</div>
      <Stage>
        <line x1={1010} y1={236} x2={lerp(1010, 1380, strike)} y2={lerp(236, 236, strike)} stroke={C.ink} strokeWidth={14} strokeLinecap="round" opacity={strike > 0 ? 1 : 0} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grey = ease(f, at(scene, 1, 0.1), 10);
  const col = ease(f, at(scene, 1, 0.5), 14);
  const pl = ease(f, at(scene, 0, 0.55), 6) * (1 - ease(f, at(scene, 0, 0.9), 8));
  return (
    <>
      <QCard scene={scene} x={900} y={150} w={960} />
      <Chips x={900} y={600} items={CH.map((l) => ({ label: l }))} start={(i) => at(scene, 2, 0.4 + i * 0.1)} />
      <Stage>
        <Box3 d={D68(7)} m={MB} lbl={1} pulse={pl}>
          {(P) => (
            <>
              {['AG', 'BH', 'CE', 'DF'].map((s) => (
                <Seg key={s} a={P(s[0])} b={P(s[1])} color={C.muted} w={5} o={grey * (1 - col * ('AGCE'.includes(s) ? 1 : 0))} />
              ))}
              <Diag P={P} a="A" b="G" color={GREEN} o={col} />
              <Diag P={P} a="C" b="E" color={VIO} o={col} />
            </>
          )}
        </Box3>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, at(scene, 1, 0.45), 30);
  const cross = ease(f, at(scene, 2, 0.5), 14);
  const IC: Pt = [1340, 400];
  return (
    <>
      <Stage>
        <Box3 d={D68(7)} m={MB} lbl={1}>
          {(P) => (
            <>
              <Dot p={P('A')} color={GREEN} o={ease(f, at(scene, 1, 0.3), 8)} />
              <Diag P={P} a="A" b="G" color={GREEN} p={draw} />
              <Dot p={P('G')} color={GREEN} o={draw > 0.95 ? 1 : 0} />
            </>
          )}
        </Box3>
        <g opacity={cross}>
          <Seg a={[IC[0] - 110, IC[1] + 110]} b={[IC[0] + 110, IC[1] - 110]} color={GREEN} w={10} />
          <Seg a={[IC[0] - 110, IC[1] - 110]} b={[IC[0] + 110, IC[1] + 110]} color={VIO} w={10} />
          <path d={`M ${IC[0] + 26} ${IC[1] - 26} L ${IC[0] + 52} ${IC[1]} L ${IC[0] + 26} ${IC[1] + 26}`} fill="none" stroke={C.ink} strokeWidth={4} />
        </g>
      </Stage>
      <Text x={IC[0] + 90} y={IC[1] - 36} w={260} size={64} weight={900} color={C.red} style={{ opacity: cross }}>90°</Text>
      <Tag x={1040} y={170} start={at(scene, 1, 0.1)} color={GREEN} size={40}>opposite corners</Tag>
      <div style={{ position: 'absolute', left: 1040, top: 620, width: 800, background: C.card, borderRadius: 28, padding: '26px 40px', fontSize: 48, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 3, 0.2)) }}>
        every {C2} that works <span style={{ color: C.primary }}>→ add</span>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Box3 d={D68(7)} m={{ ox: 360, oy: 760, k: 44 }} lbl={1}>
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} />
              <Diag P={P} a="C" b="E" color={VIO} />
            </>
          )}
        </Box3>
      </Stage>
      <Text x={120} y={132} w={800} size={48} weight={800}>
        Two perpendicular diagonals.
        <br />
        Sum of all {C2} = ?
      </Text>
      <Text x={1330} y={110} w={700} size={50} align="center" style={fadeUp(f, 6)}>Comment your answer!</Text>
      <Countdown scene={scene} seconds={5} x={1330} y={560} tick={TICK} />
    </>
  );
};

const ChipC: React.FC<{ label: string; y?: number; start: number; x?: number; color?: string; out?: number }> = ({ label, y = 150, start, x = 1500, color = C.violet, out }) => (
  <Tag x={x} y={y} start={start} color={color} size={44} out={out}>
    {label}
  </Tag>
);

const SolSlice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = D68(7);
  const sheet = ease(f, at(scene, 0, 0.5), 14) * (1 - ease(f, at(scene, 1, 0.1), 10));
  const ends = ease(f, at(scene, 1, 0.5), 10);
  const poly = ease(f, at(scene, 2, 0.15), 16);
  const edgesC = ease(f, at(scene, 2, 0.45), 10);
  const faceD = ease(f, at(scene, 3, 0.15), 10);
  const lift = ease(f, at(scene, 4, 0.35), 20);
  const mark = ease(f, at(scene, 4, 0.05), 10);
  const away = 1 - lift * 0; // labels stay until lift
  return (
    <>
      <Stage>
        <polygon points="760,330 1010,250 1010,640 760,720" fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="14 10" opacity={sheet} />
        <Box3
          d={d}
          m={MB}
          lbl={1}
          under={(P) => <Poly4 pts={QUADS.c.map(P)} fill={AMB} fo={0.2 * poly * (1 - lift * 0.6)} />}
        >
          {(P) => {
            const AC = mid(P('A'), P('C'));
            const EG = mid(P('E'), P('G'));
            const fo = 1 - ease(f, at(scene, 4, 0.0), 10);
            return (
              <>
                <Diag P={P} a="A" b="G" color={GREEN} />
                <Diag P={P} a="C" b="E" color={VIO} />
                {['A', 'C', 'G', 'E'].map((n) => (
                  <Dot key={n} p={P(n)} color={C.ink} o={ends} />
                ))}
                <Seg a={P('A')} b={P('E')} color={AMB} w={14} o={edgesC} />
                <Seg a={P('C')} b={P('G')} color={AMB} w={14} o={edgesC} />
                <Lbl p={[P('E')[0] - 44, mid(P('A'), P('E'))[1]]} text="c" color={AMB} o={edgesC * away} />
                <Lbl p={[mid(P('C'), P('G'))[0] + 50, mid(P('C'), P('G'))[1]]} text="c" color={AMB} o={edgesC} />
                <Seg a={P('A')} b={P('C')} color={C.red} w={13} o={faceD * fo} />
                <Seg a={P('E')} b={P('G')} color={C.red} w={13} o={faceD * fo} />
                <Seg a={AC} b={[820, 690]} color={C.red} w={3} o={faceD * fo} dash="6 6" />
                <Seg a={EG} b={[820, 440]} color={C.red} w={3} o={faceD * fo} dash="6 6" />
                <Lbl p={[1010, 690]} text="face diagonal" color={C.red} o={faceD * fo} />
                <Lbl p={[1010, 440]} text="face diagonal" color={C.red} o={faceD * fo} />
                <RightMark at={P('A')} toward={P('E')} along={P('C')} o={mark} />
              </>
            );
          }}
        </Box3>
        <Flat cx={FX + 40} cy={430} w={10} h={7} o={lift} rights={lift} diag={1} lblH="c" lblW="face diagonal" />
      </Stage>
    </>
  );
};

const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const shift = ease(f, at(scene, 2, 0.0), 18);
  const th = lerp(70, 90, ease(f, at(scene, 2, 0.15), 40)) * (Math.PI / 180);
  const R = 190;
  const G: Pt = [1420, 420];
  const rc = (s: number, t: number): Pt => [G[0] + R * Math.cos(th / 2) * s, G[1] + R * Math.sin(th / 2) * t];
  const TR = rc(1, -1);
  const BR = rc(1, 1);
  const BL = rc(-1, 1);
  const TL = rc(-1, -1);
  const fig = ease(f, at(scene, 2, 0.05), 14);
  const sq = ease(f, at(scene, 2, 0.85), 8);
  const cols = ['#0cc2812e', '#7b61ff2e', '#f59f0a2e', '#3c83f62e'];
  const tris: Pt[][] = [[G, TL, TR], [G, TR, BR], [G, BR, BL], [G, BL, TL]];
  const outer = ease(f, at(scene, 3, 0.1), 12);
  return (
    <>
      <Stage>
        <Flat cx={lerp(960, 560, shift)} cy={430} w={10} h={7} k={40} ticks={ease(f, at(scene, 1, 0.5), 10)} qmark={ease(f, at(scene, 0, 0.55), 10) * (1 - shift)} />
        <g opacity={fig}>
          {tris.map((t, i) => (
            <Poly4 key={i} pts={t} fill={cols[i].slice(0, 7)} fo={0.3} />
          ))}
          <Poly4 pts={[TL, TR, BR, BL]} fill="none" fo={0} stroke={C.ink} sw={7} />
          <Seg a={TL} b={BR} color={GREEN} w={10} />
          <Seg a={TR} b={BL} color={VIO} w={10} />
          <Dot p={G} color={C.ink} r={9} />
          <RightMark at={G} toward={TR} along={BR} o={sq} s={30} />
          {[[TL, TR], [TR, BR], [BR, BL], [BL, TL]].map(([p, q], i) => (
            <Ticks key={i} p={p} q={q} n={2} color={C.red} o={outer} />
          ))}
        </g>
      </Stage>
      <Tag x={760} y={690} start={at(scene, 3, 0.3)} color={C.red} size={44}>perpendicular diagonals → SQUARE</Tag>
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = ease(f, at(scene, 2, 0.1), 40);
  const c = lerp(7, 10, grow);
  const bottom = ease(f, at(scene, 1, 0.1), 12);
  const T: Pt[] = [[1450, 470], [1690, 470], [1690, 290]];
  return (
    <>
      <Stage>
        <Box3
          d={D68(c)}
          m={MB}
          lbl={1}
          under={(P) => (
            <>
              <Poly4 pts={QUADS.c.map(P)} fill={AMB} fo={0.18} />
              <Poly4 pts={['A', 'B', 'C', 'D'].map(P)} fill={GREEN} fo={0.22 * bottom} />
            </>
          )}
        >
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} />
              <Diag P={P} a="C" b="E" color={VIO} />
              <RightMark at={P('B')} toward={P('A')} along={P('C')} o={bottom} />
            </>
          )}
        </Box3>
        <Flat cx={FX} cy={400} w={10} h={lerp(7, 10, grow)} rights={1} centreMark={ease(f, at(scene, 2, 0.6), 10)} lblH={grow < 0.5 ? 'c' : undefined} lblW={grow < 0.5 ? 'face diagonal' : undefined} />
        <g opacity={bottom}>
          <Poly4 pts={T} fill={GREEN} fo={0.12} stroke={C.ink} sw={6} />
          <Seg a={T[0]} b={T[2]} color={AMB} w={11} />
          <RightMark at={T[1]} toward={T[0]} along={T[2]} o={1} />
          <Lbl p={[1570, 520]} text="8" />
          <Lbl p={[1745, 380]} text="6" />
        </g>
      </Stage>
      <Eq x={900} y={660} start={at(scene, 0, 0.5)} out={at(scene, 1, 0.0)} tex={'c = \\text{face diagonal}'} />
      <Eq x={900} y={660} start={at(scene, 1, 0.3)} tex={'(\\text{face diagonal})^2 = 6^2 + 8^2'} />
      <Eq x={900} y={745} start={at(scene, 2, 0.25)} tex={'36 + 64 = 100'} />
      <ChipC label="c² = 100" start={at(scene, 2, 0.6)} />
    </>
  );
};

const PAIRS: { head: string; ok: boolean; pairs: [string, string][] }[] = [
  { head: 'edge c', ok: true, pairs: [['AG', 'CE'], ['BH', 'DF']] },
  { head: 'edge 8', ok: true, pairs: [['AG', 'BH'], ['CE', 'DF']] },
  { head: 'edge 6', ok: false, pairs: [['AG', 'DF'], ['CE', 'BH']] },
];

const Others: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.3);
  const swap = ease(f, l1, 12);
  const bh = ease(f, l1 + 6, 16);
  const l2 = ease(f, at(scene, 2, 0.15), 14);
  const l4 = ease(f, at(scene, 4, 0.15), 36);
  const l5 = ease(f, at(scene, 5, 0.15), 14);
  const c = lerp(10, S28, l4);
  const flat8 = lerp(Math.sqrt(136), 8, l4);
  const flatOn = l2 * (1 - l5);
  const flat6 = l5;
  const pairs = ease(f, at(scene, 7, 0.0), 10);
  const roomOut = 1 - pairs;
  const partner = l5 > 0.5 ? 'DF' : 'BH';
  const sliceQ = l5 > 0.5 ? QUADS['6'] : QUADS['8'];
  const sliceO = l5 > 0.5 ? l5 : l2;
  const mk = (x: number, y: number, k: number, t: [string, string]) => ({ m: { ox: x, oy: y, k }, t });
  return (
    <>
      <Stage>
        <Box3
          d={D68(c)}
          m={MB}
          lbl={1}
          under={(P) => <Poly4 pts={sliceQ.map(P)} fill={AMB} fo={0.2 * sliceO * roomOut} />}
        >
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} />
              <Diag P={P} a="C" b="E" color={VIO} o={(1 - swap) * (pairs > 0 ? 0 : 1)} />
              <Diag P={P} a="B" b="H" color={VIO} p={bh} o={1 - l5} />
              <Diag P={P} a="D" b="F" color={VIO} p={l5} />
              <Lbl p={[mid(P('G'), P('H'))[0], mid(P('G'), P('H'))[1] - 44]} text="8" o={l2 * (1 - l5) * roomOut} />
              <Lbl p={[mid(P('F'), P('G'))[0] + 40, mid(P('F'), P('G'))[1] - 30]} text="6" o={l5 * roomOut} />
            </>
          )}
        </Box3>
        <g opacity={roomOut}>
          <Flat cx={FX} cy={430} w={8} h={flat8} o={flatOn} rights={1} centreMark={ease(f, at(scene, 4, 0.75), 10)} lblH={l4 < 0.3 ? undefined : undefined} />
          <Flat cx={FX} cy={430} w={6} h={9.59} o={flat6} rights={1} />
          <Lbl p={[FX, 430 - (flat8 * 36) / 2 - 44]} text="8" o={flatOn} />
        </g>
        {PAIRS.map((col, ci) =>
          col.pairs.map((pr, ri) => {
            const t = mk(1030 + ci * 330 - 36, 512 + ri * 240, 20, pr);
            return (
              <Box3 key={ci + '' + ri} d={D68(S28)} m={t.m} o={pairs * ease(f, at(scene, 7, 0.1 + ci * 0.15), 10)}>
                {(P) => (
                  <>
                    <Diag P={P} a={pr[0][0]} b={pr[0][1]} color={GREEN} w={6} />
                    <Diag P={P} a={pr[1][0]} b={pr[1][1]} color={VIO} w={6} />
                  </>
                )}
              </Box3>
            );
          }),
        )}
      </Stage>
      {/* L0: three slots */}
      <div style={{ position: 'absolute', left: 1370, top: 300, opacity: (fadeUp(f, at(scene, 0, 0.3)).opacity as number) * (1 - ease(f, at(scene, 1, 0.3), 10)), transform: fadeUp(f, at(scene, 0, 0.3)).transform, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {[['edge c', '✓', C.green], ['edge 8', '?', C.muted], ['edge 6', '?', C.muted]].map(([t, m, col]) => (
          <div key={t} style={{ alignSelf: 'flex-start', background: C.card, borderRadius: 18, padding: '10px 30px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {t} <span style={{ color: col as string }}>{m}</span>
          </div>
        ))}
      </div>
      <Tag x={1370} y={640} start={at(scene, 0, 0.1)} color={C.red} size={40} out={at(scene, 1, 0.3)}>
        stop here = 100
      </Tag>
      <Text x={FX + 180} y={380} w={430} size={48} weight={800} color={C.muted} style={{ opacity: l2 * (1 - ease(f, at(scene, 4, 0.0), 8)) * (1 - l5) * roomOut }}>
        diagonal of
        <br />
        the 6 × c face
      </Text>
      <Eq start={at(scene, 3, 0.2)} out={at(scene, 5, 0.0)} y={580} tex={'8^2 = 6^2 + c^2'} />
      <Eq start={at(scene, 4, 0.3)} out={at(scene, 5, 0.0)} y={655} tex={'64 - 36 = 28'} />
      <Eq start={at(scene, 4, 0.6)} out={at(scene, 5, 0.0)} y={730} tex={'c^2 = 28'} color={C.green} />
      <ChipC label="c² = 100" start={0} out={at(scene, 7, 0)} />
      <ChipC label="c² = 28" y={250} start={at(scene, 4, 0.6)} out={at(scene, 7, 0)} />
      <Eq start={at(scene, 6, 0.1)} out={at(scene, 7, 0.0)} y={600} tex={'6^2 = 8^2 + c^2'} />
      <Eq start={at(scene, 6, 0.4)} out={at(scene, 7, 0.0)} y={680} tex={'36 = 64 + c^2'} color={C.red} />
      <Mk x={1790} y={684} ok={false} start={at(scene, 6, 0.6)} out={at(scene, 7, 0)} />
      <Text x={1240} y={770} w={640} size={46} weight={800} color={C.red} style={{ ...fadeUp(f, at(scene, 6, 0.7)), opacity: (fadeUp(f, at(scene, 6, 0.7)).opacity as number) * roomOut }}>
        c² can't be negative
      </Text>
      {PAIRS.map((col, ci) => (
        <div key={col.head} style={{ position: 'absolute', left: 1030 + ci * 330 - 130, top: 250, width: 260, textAlign: 'center', fontSize: 48, fontWeight: 900, opacity: pairs * ease(f, at(scene, 7, 0.1 + ci * 0.15), 10) }}>
          {col.head} <span style={{ color: col.ok ? C.green : C.red }}>{col.ok ? '✓' : '✗'}</span>
        </div>
      ))}
      <Tag x={1110} y={140} start={at(scene, 7, 0.5)} color={C.violet} size={44}>
        4 diagonals → 6 pairs
      </Tag>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 0, 0.8);
  return (
    <>
      <Chips x={900} y={140} items={CH.map((l, i) => ({ label: l, right: i === 2 ? end : undefined }))} />
      <Stage>
        <Box3 d={D68(10)} m={{ ox: 230, oy: 720, k: 36 }} o={ease(f, 4, 12)} />
        <Box3 d={D68(S28)} m={{ ox: 650, oy: 720, k: 36 }} o={ease(f, 10, 12)} />
      </Stage>
      <Text x={90} y={770} w={400} size={50} weight={900} align="center" color={C.ink} style={{ left: 120, opacity: ease(f, 8, 10) }}>c² = 100</Text>
      <Text x={715} y={770} w={400} size={50} weight={900} align="center" color={C.ink} style={{ opacity: ease(f, 14, 10) }}>c² = 28</Text>
      <Eq x={960} y={400} size={96} start={at(scene, 0, 0.45)} tex={'100 + 28 = 128'} />
      <Answer x={1560} y={690} value="128" start={at(scene, 0, 1)} chime={CHIME} />
    </>
  );
};

const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = D68(7);
  const pairs: [string, string, string, string][] = [['AG', 'BH', 'A', 'B'], ['AG', 'CE', 'A', 'E'], ['AG', 'DF', 'A', 'D']];
  const flash = (i: number) => ease(f, at(scene, 1, 0.45 + i * 0.2), 6) * (1 - ease(f, at(scene, 1, 0.45 + i * 0.2 + 0.18), 8));
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const tri = ease(f, at(scene, 2, 0.15), 14);
  const O: Pt = [FX + 40, 175];
  const Pp: Pt = [O[0] - 130, O[1] + 130];
  const Qq: Pt = [O[0] + 130, O[1] + 130];
  const arms = ease(f, at(scene, 3, 0.4), 10);
  return (
    <>
      <Stage>
        <Box3
          d={d}
          m={MB}
          lbl={1}
          under={(P) => <Poly4 pts={[CENTRE(P), P('A'), P('B')]} fill={AMB} fo={0.3 * tri} />}
        >
          {(P) => (
            <>
              <Dot p={CENTRE(P)} color={C.ink} o={ease(f, at(scene, 0, 0.6), 8)} />
              <Diag P={P} a="A" b="G" color={GREEN} o={l1} />
              <Diag P={P} a="B" b="H" color={VIO} o={l1 * (1 - flash(1) - flash(2))} />
              <Diag P={P} a="C" b="E" color={VIO} o={flash(1)} />
              <Diag P={P} a="D" b="F" color={VIO} o={flash(2)} />
              <Seg a={P('A')} b={P('B')} color={C.red} w={14} o={l1 * (1 - flash(1) - flash(2))} />
              <Seg a={P('A')} b={P('E')} color={C.red} w={14} o={flash(1)} />
              <Seg a={P('A')} b={P('D')} color={C.red} w={14} o={flash(2)} />
              {void pairs}
              <Lbl p={[mid(P('A'), P('G'))[0] + 70, mid(P('A'), P('G'))[1] - 20]} text="d" color={GREEN} o={ease(f, at(scene, 3, 0.1), 10)} />
            </>
          )}
        </Box3>
        <g opacity={tri}>
          <Poly4 pts={[O, Pp, Qq]} fill={AMB} fo={0.3} stroke={C.ink} sw={7} />
          <RightMark at={O} toward={Pp} along={Qq} o={1} s={26} />
          <Dot p={O} color={C.ink} r={9} />
          <Lbl p={[O[0], Qq[1] + 40]} text="edge" size={48} />
        </g>
      </Stage>
      <Tag x={FX + 220} y={120} start={at(scene, 2, 0.3)} color={C.red} size={38}>if perpendicular</Tag>
      <div style={{ position: 'absolute', left: Pp[0] - 60, top: (O[1] + Pp[1]) / 2 - 40, opacity: arms }}><Tex tex="\dfrac d2" size={52} color={GREEN} /></div>
      <div style={{ position: 'absolute', left: Qq[0] + 20, top: (O[1] + Qq[1]) / 2 - 40, opacity: arms }}><Tex tex="\dfrac d2" size={52} color={VIO} /></div>
      <Eq x={900} y={410} size={48} start={at(scene, 4, 0.1)} tex={'\\left(\\dfrac d2\\right)^2 + \\left(\\dfrac d2\\right)^2'} />
      <Eq x={900} y={410} size={48} start={at(scene, 4, 0.4)} tex={'\\phantom{\\left(\\dfrac d2\\right)^2 + \\left(\\dfrac d2\\right)^2}{} = \\dfrac{d^2}{4} + \\dfrac{d^2}{4} = \\dfrac{d^2}{2}'} />
      <Eq x={900} y={620} size={48} start={at(scene, 5, 0.1)} tex={'\\dfrac{d^2}{2} = \\text{edge}^2'} />
      <Eq x={1400} y={640} size={52} color={C.green} start={at(scene, 5, 0.6)} tex={'d^2 = 2 \\times \\text{edge}^2'} />
      <div style={{ position: 'absolute', left: 1380, top: 620, width: 460, height: 100, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, at(scene, 5, 0.7), 12) }} />
    </>
  );
};

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (y: number, label: string, tex: string, start: number, color = C.ink) => (
    <>
      <div style={{ position: 'absolute', left: 140, top: y + 6, fontSize: 52, fontWeight: 900, color: C.violet, opacity: fadeUp(f, start).opacity }}>{label}</div>
      <Eq x={420} y={y} start={start} tex={tex} color={color} />
    </>
  );
  const tri = ease(f, at(scene, 0, 0.05), 12) * (1 - ease(f, at(scene, 2, 0), 10));
  const T: Pt[] = [[1080, 420], [1580, 420], [1580, 180]];
  return (
    <>
      <Stage>
        <g opacity={tri}>
          <Poly4 pts={T} fill={GREEN} fo={0.12} />
          <Seg a={T[0]} b={T[1]} color={C.red} w={10} />
          <Seg a={T[1]} b={T[2]} color={AMB} w={10} />
          <Seg a={T[0]} b={T[2]} color={GREEN} w={10} />
          <RightMark at={T[1]} toward={T[0]} along={T[2]} o={1} />
          <Lbl p={[1330, 465]} text="face diagonal" color={C.red} />
          <Lbl p={[1625, 300]} text="c" color={AMB} />
          <Lbl p={[1300, 255]} text="d" color={GREEN} />
        </g>
      </Stage>
      <Eq x={1000} y={530} start={at(scene, 0, 0.15)} out={at(scene, 2, 0)} tex={'d^2 = (\\text{face diagonal})^2 + c^2'} />
      <Eq x={140} y={130} start={at(scene, 0, 0.3)} tex={'d^2 = 6^2 + 8^2 + c^2'} />
      <Eq x={140} y={230} start={at(scene, 1, 0.1)} tex={'d^2 = 100 + c^2'} />
      {row(340, 'edge c', '100 + c^2 = 2c^2 \\;\\to\\; c^2 = 100', at(scene, 2, 0.4))}
      {row(440, 'edge 8', '100 + c^2 = 2 \\times 64 = 128 \\;\\to\\; c^2 = 28', at(scene, 3, 0.3))}
      {row(540, 'edge 6', '100 + c^2 = 2 \\times 36 = 72', at(scene, 4, 0.3), C.red)}
      <Mk x={1480} y={548} ok={false} start={at(scene, 4, 0.5)} />
      <Text x={420} y={632} w={900} size={46} weight={800} color={C.red} style={fadeUp(f, at(scene, 4, 0.6))}>
        but d² is more than 100
      </Text>
      <Eq x={140} y={700} size={72} color={C.green} start={at(scene, 5, 0.5)} tex={'100 + 28 = 128'} />
      <div style={{ position: 'absolute', left: 960, top: 690, display: 'flex', gap: 24 }}>
        {['Slices: see why', 'Center triangle: quick algebra'].map((t, i) => (
          <div key={t} style={{ width: 420, background: C.card, borderRadius: 24, padding: '10px 24px', fontSize: 42, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', borderTop: `8px solid ${i ? C.violet : C.primary}`, ...fadeUp(f, at(scene, 6, 0.1 + i * 0.4)) }}>
            {t}
          </div>
        ))}
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sA = at(scene, 0, 0.1);
  const l = (i: number, t = 0.1) => at(scene, i, t);
  const card = (i: number) => ease(f, l(i, 0), 10) * (1 - ease(f, l(i + 1, 0), 8));
  const Mx = { ox: 1050, oy: 760, k: 40 };
  const c6 = D68(6);
  const l4 = ease(f, l(4, 0.1), 12);
  return (
    <>
      <Chips x={100} y={130} col items={CH.map((lb, i) => ({ label: lb, wrong: i === 1 ? sA : i === 0 ? l(1) : i === 3 ? l(2, 0.5) : i === 4 ? l(2, 0.7) : undefined }))} />
      <Stage>
        <g opacity={card(0)}>
          <Flat cx={1100} cy={440} w={10} h={10} k={34} rights={1} centreMark={1} />
        </g>
        <g opacity={card(1)}>
          <Flat cx={1100} cy={440} w={8} h={8} k={42} rights={1} centreMark={1} />
        </g>
        <g opacity={l4}>
          <Box3 d={c6} m={Mx} lbl={1} lblText={['8', '6', '6']} under={(P) => <Poly4 pts={['A', 'D', 'H', 'E'].map(P)} fill={C.red} fo={0.18} />}>
            {(P) => (
              <>
                <Diag P={P} a="A" b="G" color={C.muted} w={8} />
                <Diag P={P} a="A" b="H" color={C.red} w={9} />
                <Diag P={P} a="D" b="E" color={C.red} w={9} />
              </>
            )}
          </Box3>
        </g>
      </Stage>
      <div style={{ opacity: card(0) }}>
        <Eq x={1000} y={170} size={64} start={0} tex={'c^2 = 100 \\text{ only}'} />
        <Tag x={1200} y={680} start={l(0, 0.5)} color={C.red} size={44}>missed: edge 8</Tag>
      </div>
      <div style={{ opacity: card(1) }}>
        <Eq x={1000} y={170} size={64} start={l(1, 0)} tex={'c^2 = 28 \\text{ only}'} />
        <Tag x={1200} y={680} start={l(1, 0.5)} color={C.red} size={44}>missed: edge c</Tag>
      </div>
      <div style={{ opacity: card(2) }}>
        <Eq x={1000} y={250} size={60} start={l(2, 0.25)} tex={'c = 6 \\;\\to\\; c^2 = 36'} />
        <Eq x={1000} y={380} size={60} start={l(2, 0.65)} tex={'c = 8 \\;\\to\\; c^2 = 64'} />
      </div>
      <div style={{ opacity: card(3) }}>
        <Eq x={1000} y={250} size={60} color={C.red} start={l(3, 0.0)} tex={'100 + 36 = 136 \\;(D)'} />
        <Eq x={1000} y={380} size={60} color={C.red} start={l(3, 0.5)} tex={'100 + 64 = 164 \\;(E)'} />
      </div>
      <Text x={1000} y={150} w={860} size={50} weight={900} color={C.red} style={{ opacity: l4 }}>face diagonals ≠ space diagonals</Text>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d: Dims = { ex: 7, ey: 5, c: 6 };
  return (
    <>
      <QCard scene={scene} x={900} y={170} w={960} variant />
      <Stage>
        <Box3 d={d} m={MB} lbl={ease(f, at(scene, 0, 0.3), 10)} lblText={['7', '5', 'c']}>
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} o={ease(f, at(scene, 0, 0.6), 10)} />
              <Diag P={P} a="C" b="E" color={VIO} o={ease(f, at(scene, 0, 0.6), 10)} />
            </>
          )}
        </Box3>
      </Stage>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d: Dims = { ex: 7, ey: 5, c: 6 };
  return (
    <>
      <Stage>
        <Box3 d={d} m={{ ox: 360, oy: 760, k: 44 }} lbl={1} lblText={['7', '5', 'c']}>
          {(P) => (
            <>
              <Diag P={P} a="A" b="G" color={GREEN} />
              <Diag P={P} a="C" b="E" color={VIO} />
            </>
          )}
        </Box3>
      </Stage>
      <Text x={120} y={132} w={800} size={48} weight={800}>
        Two perpendicular diagonals.
        <br />
        Sum of all {C2} = ?
      </Text>
      <Text x={1330} y={110} w={700} size={50} align="center" style={fadeUp(f, 6)}>Test every edge</Text>
      <Countdown scene={scene} seconds={5} x={1330} y={560} tick={TICK} />
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const d: Dims = { ex: 7, ey: 5, c: 6 };
  return (
    <>
      <Stage>
        <Box3 d={d} m={{ ox: 230, oy: 720, k: 36 }} lbl={1} lblText={['7', '5', 'c']} />
      </Stage>
      <Eq x={640} y={130} start={at(scene, 0, 0.2)} tex={'\\text{edge } c:\\; c^2 = 5^2 + 7^2 = 25 + 49 = 74'} />
      <Eq x={640} y={250} start={at(scene, 1, 0.15)} tex={'\\text{edge } 7:\\; 7^2 = 5^2 + c^2'} />
      <Eq x={640} y={350} start={at(scene, 1, 0.55)} tex={'c^2 = 49 - 25 = 24'} />
      <Eq x={640} y={470} start={at(scene, 2, 0.15)} color={C.red} tex={'\\text{edge } 5:\\; 25 = 49 + c^2'} />
      <Mk x={1440} y={478} ok={false} start={at(scene, 2, 0.5)} />
      <Eq x={640} y={620} size={80} color={C.green} start={at(scene, 3, 0.1)} tex={'74 + 24'} />
      <Eq x={640} y={620} size={80} color={C.green} start={at(scene, 3, 0.5)} tex={'\\phantom{74 + 24}{} = 98'} />
      <Answer x={1640} y={680} value="98" start={at(scene, 3, 0.8)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 0, 0.15), 70);
  const h = lerp(7, 10, g);
  const edge = (a: number) => ease(f, at(scene, 1, a), 12);
  return (
    <>
      <Stage>
        <Flat cx={lerp(560, 560, 0)} cy={430} w={10} h={h} k={36} rights={1} centreMark={ease(f, at(scene, 0, 0.9), 8) * (g >= 0.99 ? 1 : 0)} />
        <Box3 d={D68(10)} m={{ ox: 1010, oy: 660, k: 32 }} o={edge(0)}>
          {(P) => <Seg a={P('A')} b={P('E')} color={AMB} w={16} />}
        </Box3>
        <Box3 d={D68(S28)} m={{ ox: 1450, oy: 660, k: 32 }} o={edge(0.2)}>
          {(P) => <Seg a={P('A')} b={P('B')} color={AMB} w={16} />}
        </Box3>
      </Stage>
      <Tag x={900} y={740} start={at(scene, 1, 0.5)} color={C.violet} size={42}>edge c, edge 8, edge 6: test all</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slice': SolSlice,
  'sol1-square': SolSquare,
  'sol1-first': First,
  'sol1-others': Others,
  'sol1-answer': Answer1,
  'sol2-triangle': Triangle,
  'sol2-cases': Cases,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the question's box and its two diagonals, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="w">Which <span style={{ color: C.red }}>c</span></span>, 'fits?']}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Box3 d={D68(7)} m={{ ox: 280, oy: 590, k: 48 }} lbl={1} lblSize={64}>
        {(P) => (
          <>
            <Diag P={P} a="A" b="G" color={GREEN} w={14} />
            <Diag P={P} a="C" b="E" color={VIO} w={14} />
            <Dot p={CENTRE(P)} color={C.ink} r={11} />
          </>
        )}
      </Box3>
    </svg>
  </ThumbFrame>
);

export type { Scene };
