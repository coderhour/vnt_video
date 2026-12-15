import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Audio, Sequence, useVideoConfig } from 'remotion';

export const SLUG = '2026-12-15-pattern-breaks-at-8';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths (same formulas as verify.py) ----------
const Qf = (x: number) => -[1, 2, 3, 4, 5, 6].reduce((p, k) => p * (x - k), 1) / 720;
const Pf = (x: number) => (1 + Qf(x)) / x;

// graph pixel map: x px = 120 + 105 x, y px = 520 - 300 y; window x in [0, 8.6], y in [-0.9, 1.2]
const GX = (x: number) => 120 + 105 * x;
const GY = (y: number) => 520 - 300 * y;
const mkPath = (fn: (x: number) => number, a: number, b: number, step = 0.03) => {
  const n = Math.ceil((b - a) / step);
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return `${i ? 'L' : 'M'} ${GX(x).toFixed(1)} ${GY(fn(x)).toFixed(1)}`;
  }).join(' ');
};
const PATH_INV = mkPath((x) => 1 / x, 0.8, 8.5);
const FRAC = ['1', '\\dfrac{1}{2}', '\\dfrac{1}{3}', '\\dfrac{1}{4}', '\\dfrac{1}{5}', '\\dfrac{1}{6}'];

const pulseAt = (f: number, a: number, dur = 16) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);

type GP = {
  pulses?: number[]; // frame at which dot i pulses
  qGlow?: number; // frame of a glow pulse on the "?"
  qOut?: number; // frame the "?" leaves
  tag?: number; // red "1/8?" tag
  wobble?: number;
  segs?: { a: number; b: number; start: number; dur: number }[]; // real P(x) curve pieces
  p7?: number; // frame of the dots at x = 7
  p8?: number; // frame of the dot at (8, -3/4)
  label1x?: boolean;
  opacity?: number;
};

const Graph: React.FC<GP> = ({ pulses, qGlow, qOut, tag, wobble, segs = [], p7, p8, label1x = true, opacity = 1 }) => {
  const f = useCurrentFrame();
  const qo = qOut === undefined ? 1 : 1 - ease(f, qOut, 10);
  const qg = qGlow === undefined ? 0 : pulseAt(f, qGlow, 24);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <Stage>
        <defs>
          <clipPath id="gclip"><rect x={120} y={160} width={GX(8.6) - 120} height={630} /></clipPath>
        </defs>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
          <g key={t}>
            <line x1={GX(t)} y1={160} x2={GX(t)} y2={790} stroke={C.line} strokeWidth={3} />
            <text x={GX(t)} y={836} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{t}</text>
          </g>
        ))}
        <line x1={120} y1={GY(0)} x2={GX(8.6)} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
        <line x1={120} y1={160} x2={120} y2={790} stroke={C.muted} strokeWidth={4} />
        <text x={96} y={GY(1) + 16} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="end">1</text>
        <g clipPath="url(#gclip)">
          <path d={PATH_INV} fill="none" stroke="#a3a9b8" strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
          {segs.map((s, i) => {
            const p = ease(f, s.start, s.dur);
            return p > 0 ? (
              <path key={i} d={mkPath(Pf, s.a, s.b, 0.02)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
            ) : null;
          })}
        </g>
        {/* the "?" at x = 8 */}
        <g opacity={qo}>
          <line x1={GX(8)} y1={280} x2={GX(8)} y2={790} stroke={C.violet} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.6} />
          <circle cx={GX(8)} cy={215} r={62 + 8 * qg} fill={C.card} stroke={C.violet} strokeWidth={6 + 4 * qg} />
          <text x={GX(8)} y={215} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="central">?</text>
        </g>
        {tag !== undefined && (
          <g opacity={ease(f, tag, 10)}>
            <circle cx={GX(8)} cy={GY(1 / 8)} r={16} fill="none" stroke={C.red} strokeWidth={7} />
          </g>
        )}
        {wobble !== undefined && (
          <polyline
            points={`${GX(6.45)},${GY(0.12)} ${GX(6.62)},${GY(0.22)} ${GX(6.72)},${GY(0.08)} ${GX(6.9)},${GY(0.2)}`}
            fill="none" stroke={C.red} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, wobble, 14)}
          />
        )}
        {FRAC.map((_, i) => {
          const k = i + 1;
          const pu = pulses ? pulseAt(f, pulses[i], 18) : 0;
          return (
            <g key={k}>
              {pu > 0 && <circle cx={GX(k)} cy={GY(1 / k)} r={22 + 34 * pu} fill="none" stroke={C.primary} strokeWidth={7} opacity={1 - pu * 0.5} />}
              <circle cx={GX(k)} cy={GY(1 / k)} r={15 + 8 * pu} fill={C.primary} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
        {p7 !== undefined && (
          <g>
            <circle cx={GX(7)} cy={GY(1 / 7)} r={15 * pop(f, p7)} fill="#a3a9b8" stroke="#fff" strokeWidth={4} />
            <circle cx={GX(7)} cy={GY(0)} r={17 * pop(f, p7 + 14)} fill={C.violet} stroke="#fff" strokeWidth={4} />
          </g>
        )}
        {p8 !== undefined && <circle cx={GX(8)} cy={GY(-0.75)} r={18 * pop(f, p8)} fill={C.violet} stroke="#fff" strokeWidth={4} />}
      </Stage>
      {/* labels (HTML so fractions use \dfrac) */}
      {FRAC.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: GX(i + 1) + 14, top: GY(1 / (i + 1)) - (i === 0 ? 62 : 108), color: C.primary, whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={48} color="#0a9a66" />
        </div>
      ))}
      {label1x && (
        <div style={{ position: 'absolute', left: 560, top: 190, whiteSpace: 'nowrap', color: C.muted }}>
          <Tex tex="y = \dfrac{1}{x}" size={48} color="#8a91a0" />
        </div>
      )}
      {tag !== undefined && (
        <div style={{ position: 'absolute', left: 990, top: 412, whiteSpace: 'nowrap', opacity: ease(f, tag, 10) }}>
          <Tex tex="\dfrac{1}{8}\,?" size={60} color={C.red} />
        </div>
      )}
      {p7 !== undefined && (
        <>
          <div style={{ position: 'absolute', left: GX(7) + 20, top: GY(1 / 7) - 150, whiteSpace: 'nowrap', opacity: ease(f, p7, 10) }}>
            <Tex tex="\dfrac{1}{7}" size={52} color="#8a91a0" />
          </div>
          <div style={{ position: 'absolute', left: GX(7) - 52, top: GY(0) + 14, whiteSpace: 'nowrap', opacity: ease(f, p7 + 14, 10) }}>
            <Tex tex="0" size={56} color={C.violet} />
          </div>
        </>
      )}
      {p8 !== undefined && (
        <div style={{ position: 'absolute', left: GX(8) + 30, top: GY(-0.75) - 60, whiteSpace: 'nowrap', opacity: ease(f, p8, 10) }}>
          <Tex tex="-\dfrac{3}{4}" size={56} color={C.violet} />
        </div>
      )}
    </div>
  );
};

// ---------- helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean; op?: number }> = ({ y, tex, start, x = 120, size = 52, color = C.ink, out, center = false, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * op * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; children: React.ReactNode; out?: number }> = ({ x, y, start, color = C.ink, border = C.line, children, out }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start), ...(out !== undefined ? { opacity: ease(f, start, 14) * (1 - ease(f, out, 10)) } : {}) }}>
      {children}
    </div>
  );
};

const CHOICES = ['-\\dfrac{7}{8}', '-\\dfrac{3}{4}', '\\dfrac{1}{8}', '\\dfrac{3}{4}', '1'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number }> = ({ i, x, y, start, w = 360 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 132, boxSizing: 'border-box', ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={48} />
    </div>
  );
};

const QROWS = ['P(x)\\text{ has degree} \\le 5', 'P(k) = \\dfrac{1}{k},\\;\\; k = 1, 2, \\dots, 6', 'P(8) = \\,?'];
const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; h?: number }> = ({ x, y, w, rows, starts, size = 52, h }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', flexDirection: 'column', gap: 4 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.5, display: 'flex', alignItems: 'center', ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={i === rows.length - 1 ? C.violet : C.ink} />
        </div>
      ))}
    </div>
  );
};

// ---------- difference table (staggered cells) ----------
type TCell = { r: number; j: number; v: number; s: number; color?: string; conn?: number };
const fmt = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const Tab: React.FC<{ cells: TCell[]; ox: number; oy: number; cw: number; rh: number; size?: number; rings?: { r: number; j: number; color: string; start: number }[] }> = ({ cells, ox, oy, cw, rh, size = 56, rings = [] }) => {
  const f = useCurrentFrame();
  const X = (r: number, j: number) => ox + (j + r / 2) * cw;
  const Y = (r: number) => oy + r * rh;
  return (
    <Stage>
      {cells.map((c, i) => {
        const o = ease(f, c.s, 12);
        const oc = ease(f, c.conn ?? c.s, 12);
        return (
          <g key={i}>
            {c.r > 0 && oc > 0 && (
              <g stroke={C.muted} strokeWidth={3} opacity={0.65 * oc}>
                <line x1={X(c.r - 1, c.j) + 8} y1={Y(c.r - 1) + size * 0.5} x2={X(c.r, c.j) - 14} y2={Y(c.r) - size * 0.58} />
                <line x1={X(c.r - 1, c.j + 1) - 8} y1={Y(c.r - 1) + size * 0.5} x2={X(c.r, c.j) + 14} y2={Y(c.r) - size * 0.58} />
              </g>
            )}
            {o > 0 && (
              <text x={X(c.r, c.j)} y={Y(c.r)} opacity={o} fill={c.color ?? C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
                {fmt(c.v)}
              </text>
            )}
          </g>
        );
      })}
      {rings.map((g, i) => (
        <ellipse key={i} cx={X(g.r, g.j)} cy={Y(g.r)} rx={size * 0.95} ry={size * 0.72} fill="none" stroke={g.color} strokeWidth={8} opacity={ease(f, g.start, 10)} />
      ))}
    </Stage>
  );
};

// the main table geometry (sol1-table / sol1-extend)
const OX = 350, CW = 146, OY = 215, RH = 88;
const TX = (r: number, j: number) => OX + (j + r / 2) * CW;
const TY = (r: number) => OY + r * RH;
const ROWS = [[60, 30, 20, 15, 12, 10], [-30, -10, -5, -3, -2], [20, 5, 2, 1], [-15, -3, -1], [12, 2], [-10]];

const Sum: React.FC<{ r: number; j: number; tex: string; start: number; out?: number; color?: string }> = ({ r, j, tex, start, out, color = C.muted }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: TX(r, j) + 66, top: TY(r) - 33, whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={48} color={color} />
    </div>
  );
};

const Header: React.FC<{ xs: { x: number; s: number }[] }> = ({ xs }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: TY(0) - 95, fontSize: 48, fontWeight: 800, color: C.muted }}>x</div>
      {xs.map(({ x, s }) => (
        <div key={x} style={{ position: 'absolute', left: TX(0, x - 1) - 30, width: 60, textAlign: 'center', top: TY(0) - 95, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s, 10) }}>{x}</div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = pop(f, at(scene, 0, 0.86));
  return (
    <>
      <Graph label1x tag={at(scene, 0, 0.3)} wobble={at(scene, 1, 0.45)} />
      <div style={{ position: 'absolute', left: 1100, top: 330, width: 760, height: 230, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'flex-start', paddingLeft: 36, boxSizing: 'border-box', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex="P(8) = \dfrac{1}{8}" size={84} color={C.red} />
      </div>
      {sp > 0 && (
        <div style={{ position: 'absolute', left: 1600, top: 330, width: 250, height: 250, transform: `scale(${sp}) rotate(-14deg)`, opacity: 0.92 }}>
          <svg viewBox="-150 -150 300 300" width={250} height={250}>
            <circle r={125} fill="none" stroke={C.red} strokeWidth={20} />
            <path d="M -62 -62 L 62 62 M 62 -62 L -62 62" stroke={C.red} strokeWidth={30} strokeLinecap="round" />
          </svg>
        </div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Graph label1x />
    <QCard x={1075} y={110} w={790} rows={QROWS} starts={[at(scene, 0, 0), at(scene, 0, 0) + 8, at(scene, 0, 0) + 16]} />
    {[0, 1].map((i) => <ChoiceChip key={i} i={i} x={1075 + i * 400} y={440} start={at(scene, 3, 0.15 + i * 0.4)} />)}
    {[2, 3].map((i) => <ChoiceChip key={i} i={i} x={1075 + (i - 2) * 400} y={582} start={at(scene, 4, 0.1 + (i - 2) * 0.3)} />)}
    <ChoiceChip i={4} x={1075} y={724} start={at(scene, 4, 0.7)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph label1x pulses={[0, 1, 2, 3, 4, 5].map((i) => at(scene, 0, 0.42 + i * 0.09))} qGlow={at(scene, 1, 0.55)} />
      <Chip x={1075} y={250} start={at(scene, 1, 0.1)} color={C.primary} border={C.primary}>
        <Tex tex="P = \text{polynomial}" size={56} color={C.primary} />
      </Chip>
      <Chip x={1075} y={400} start={at(scene, 1, 0.35)} color={C.red} border={C.red}>
        <Tex tex="\dfrac{1}{x} \ne \text{polynomial}" size={56} color={C.red} />
      </Chip>
      <Text x={1075} y={600} w={780} size={52} weight={900} color={C.violet} style={fadeUp(f, at(scene, 1, 0.6))}>
        So what is P(8)?
      </Text>
    </>
  );
};

const makePause = (hint?: string, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[0, 0, 0]} />
      ) : (
        <>
          <QCard x={80} y={130} w={1100} size={56} rows={QROWS} starts={[0, 0, 0]} />
          {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={80 + (i % 3) * 370} y={490 + Math.floor(i / 3) * 142} start={0} w={350} />)}
        </>
      )}
      {hint && (
        <div style={{ position: 'absolute', left: 80, top: 560, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, 20) }}>
          {hint}
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VROWS = ['P\\text{ has degree} \\le 4', 'P(k) = \\dfrac{1}{k},\\;\\; k = 1, 2, 3, 4, 5', 'P(6) = \\,?'];

// ---- solution 1 ----
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = [1, 4, 9, 16, 25];
  const d1 = [3, 5, 7, 9];
  const cells: TCell[] = [
    ...sq.map((v, j) => ({ r: 0, j, v, s: at(scene, 1, 0.3 + j * 0.13) })),
    ...d1.map((v, j) => ({ r: 1, j, v, s: at(scene, 2, 0.3 + j * 0.15) })),
    ...[2, 2, 2].map((v, j) => ({ r: 2, j, v, s: at(scene, 3, 0.2 + j * 0.2), color: C.green })),
  ];
  return (
    <>
      <Text x={120} y={120} w={1500} size={60} weight={900} color={C.violet} style={fadeUp(f, at(scene, 0, 0.4))}>A difference table</Text>
      <Tab cells={cells} ox={330} oy={285} cw={200} rh={115} size={64} rings={[{ r: 2, j: 1, color: C.green, start: at(scene, 3, 0.7) }]} />
      <Text x={1380} y={232} w={500} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 1, 0.2))}>squares</Text>
      <Text x={1380} y={347} w={500} size={48} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.15))}>subtract neighbors</Text>
      <Text x={1380} y={462} w={500} size={48} weight={800} color={C.green} style={fadeUp(f, at(scene, 3, 0.55))}>constant!</Text>
      <Chip x={120} y={600} start={at(scene, 4, 0.12)} color={C.violet} border={C.violet}>degree 2 {'→'} row 2 constant</Chip>
      <Chip x={120} y={710} start={at(scene, 4, 0.55)} color={C.violet} border={C.violet}>degree {'≤'} 5 {'→'} row 5 constant</Chip>
    </>
  );
};

const tableCells = (scene: Scene): TCell[] => {
  const cells: TCell[] = [];
  const t: [number, number, number][] = [[1, 0.4, 0.1], [2, 0.3, 0.14], [3, 0.3, 0.17], [4, 0.3, 0.2]]; // [line, first, step]
  ROWS[0].forEach((v, j) => cells.push({ r: 0, j, v, s: at(scene, 1, 0.4 + j * 0.095) }));
  t.slice(1).forEach(([line, first, step], k) => {
    ROWS[k + 1].forEach((v, j) => cells.push({ r: k + 1, j, v, s: at(scene, line, first + j * step) }));
  });
  ROWS[4].forEach((v, j) => cells.push({ r: 4, j, v, s: at(scene, 5, 0.3 + j * 0.15) }));
  cells.push({ r: 5, j: 0, v: -10, s: at(scene, 5, 0.85), color: C.ink });
  return cells;
};

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cells = tableCells(scene);
  const sixty = pop(f, at(scene, 0, 0.35));
  const cons = ease(f, at(scene, 6, 0.55), 10);
  return (
    <>
      <Header xs={[1, 2, 3, 4, 5, 6].map((x) => ({ x, s: at(scene, 1, 0.3 + x * 0.05) }))} />
      <div style={{ position: 'absolute', left: 90, top: TY(0) - 34, opacity: ease(f, at(scene, 1, 0.25), 10) }}>
        <Tex tex="60P(k)" size={48} color={C.violet} />
      </div>
      {sixty > 0 && (
        <div style={{ position: 'absolute', left: 1470, top: 180, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, transform: `scale(${sixty})`, boxShadow: '0 10px 30px rgba(123,97,255,0.3)' }}>
          {'×'} 60
        </div>
      )}
      <Tab cells={cells.map((c) => (c.r === 5 ? { ...c, color: cons > 0.5 ? C.green : C.ink } : c))} ox={OX} oy={OY} cw={CW} rh={RH} rings={[{ r: 5, j: 0, color: C.green, start: at(scene, 6, 0.55) }]} />
      <Text x={TX(5, 0) + 110} y={TY(5) - 32} w={600} size={48} weight={900} color={C.green} style={fadeUp(f, at(scene, 6, 0.65))}>constant</Text>
    </>
  );
};

const Extend: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const base: TCell[] = ROWS.flatMap((row, r) => row.map((v, j) => ({ r, j, v, s: -20, color: r === 5 ? C.green : C.ink })));
  const g = (r: number, j: number, v: number, line: number, t: number, color = C.violet, conn?: number): TCell => ({ r, j, v, s: at(scene, line, t), color, conn });
  const x7: TCell[] = [
    g(5, 1, -10, 0, 0.55, C.green, at(scene, 1, 0.3)),
    g(4, 2, -8, 1, 0.3, C.violet, at(scene, 1, 0.75)),
    g(3, 3, -9, 1, 0.75, C.violet, at(scene, 2, 0.3)),
    g(2, 4, -8, 2, 0.3, C.violet, at(scene, 2, 0.75)),
    g(1, 5, -10, 2, 0.75, C.violet, at(scene, 3, 0.3)),
    g(0, 6, 0, 3, 0.3, C.violet, at(scene, 3, 0.1)),
  ];
  const x8: TCell[] = [
    g(5, 2, -10, 5, 0.35, C.green, at(scene, 5, 0.75)),
    g(4, 3, -18, 5, 0.75, C.violet, at(scene, 6, 0.3)),
    g(3, 4, -27, 6, 0.3, C.violet, at(scene, 6, 0.6)),
    g(2, 5, -35, 6, 0.6, C.violet, at(scene, 6, 0.88)),
    g(1, 6, -45, 6, 0.88, C.violet, at(scene, 7, 0.3)),
    g(0, 7, -45, 7, 0.3, C.violet, at(scene, 7, 0.1)),
  ];
  const sumsOut = at(scene, 5, 0.0);
  const gv = Math.max(ease(f, at(scene, 4, 0.0), 10) * (1 - ease(f, at(scene, 5, 0.0), 10)), ease(f, at(scene, 9, 0.0), 10));
  const tv = 1 - gv;
  const res67 = 1 - ease(f, at(scene, 8, 0.0), 10);
  const b = at(scene, 9, 1.0);
  return (
    <>
      <div style={{ opacity: tv }}>
        <Header xs={[...[1, 2, 3, 4, 5, 6].map((x) => ({ x, s: -20 })), { x: 7, s: at(scene, 3, 0.25) }, { x: 8, s: at(scene, 7, 0.15) }]} />
        <div style={{ position: 'absolute', left: 90, top: TY(0) - 34 }}>
          <Tex tex="60P(k)" size={48} color={C.violet} />
        </div>
        <Tab cells={[...base, ...x7, ...x8]} ox={OX} oy={OY} cw={CW} rh={RH} />
        <Sum r={4} j={2} tex="2 + (-10) = -8" start={at(scene, 1, 0.2)} out={sumsOut} />
        <Sum r={3} j={3} tex="-1 + (-8) = -9" start={at(scene, 1, 0.65)} out={sumsOut} />
        <Sum r={2} j={4} tex="1 + (-9) = -8" start={at(scene, 2, 0.2)} out={sumsOut} />
        <Sum r={1} j={5} tex="-2 + (-8) = -10" start={at(scene, 2, 0.65)} out={sumsOut} />
        <Sum r={0} j={6} tex="10 + (-10) = 0" start={at(scene, 3, 0.2)} out={sumsOut} />
        <Sum r={4} j={3} tex="-8 + (-10) = -18" start={at(scene, 5, 0.65)} />
        <Sum r={3} j={4} tex="-9 + (-18) = -27" start={at(scene, 6, 0.2)} />
        <Sum r={2} j={5} tex="-8 + (-27) = -35" start={at(scene, 6, 0.5)} />
        <Sum r={1} j={6} tex="-10 + (-35) = -45" start={at(scene, 6, 0.8)} />
        <Sum r={0} j={7} tex="0 + (-45) = -45" start={at(scene, 7, 0.2)} />
        <Eq x={120} y={715} start={at(scene, 3, 0.6)} out={at(scene, 8, 0.0)} size={60} color={C.violet} tex="60P(7) = 0" op={res67} />
        <Eq x={760} y={715} start={at(scene, 7, 0.55)} out={at(scene, 8, 0.0)} size={60} color={C.violet} tex="60P(8) = -45" op={res67} />
        <Eq x={120} y={695} start={at(scene, 8, 0.45)} size={52} color={C.violet} tex="P(8) = \dfrac{-45}{60} = -\dfrac{3}{4}" />
      </div>
      <Graph label1x={false} opacity={gv} segs={[{ a: 0.6, b: 7, start: at(scene, 4, 0.0), dur: 45 }, { a: 7, b: 8, start: at(scene, 9, 0.05), dur: 40 }]} p7={at(scene, 4, 0.45)} p8={at(scene, 9, 0.45)} qOut={at(scene, 9, 0.2)} />
      <div style={{ opacity: ease(f, at(scene, 4, 0.1), 10) * (1 - ease(f, at(scene, 5, 0.0), 10)) }}>
        <Eq x={1075} y={250} start={at(scene, 4, 0.5)} size={60} color="#8a91a0" tex="\dfrac{1}{x}\text{ says } \dfrac{1}{7}" />
        <Eq x={1075} y={420} start={at(scene, 4, 0.7)} size={60} color={C.violet} tex="P\text{ says } 0" />
      </div>
      <div style={{ opacity: ease(f, at(scene, 9, 0.2), 10) }}>
        <Eq x={1075} y={470} start={at(scene, 9, 0.25)} size={64} color={C.violet} tex="P(8) = -\dfrac{3}{4}" />
      </div>
      <Answer x={1480} y={300} value="B" start={b} chime={CHIME} />
    </>
  );
};

// ---- solution 2 ----
const K = [1, 2, 3, 4, 5, 6];
const SolQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.55 * ease(f, at(scene, 2, 0.0), 12);
  const roots = [0, 1, 2, 3, 4, 5].map((i) => at(scene, 3, 0.1 + i * 0.12));
  return (
    <>
      <div style={{ opacity: dim }}>
        {K.map((k, i) => (
          <Eq key={k} x={120 + Math.floor(i / 3) * 900} y={150 + (i % 3) * 125} size={52} start={at(scene, 0, 0.35 + i * 0.09)}
            tex={`${k}\\cdot P(${k}) = 1`} />
        ))}
      </div>
      <Eq y={510} start={at(scene, 1, 0.3)} size={56} tex="x\,P(x) - 1 = 0 \text{ at } x = 1, 2, \dots, 6" />
      <Eq y={605} start={at(scene, 2, 0.15)} size={56} color={C.violet} tex="Q(x) = x\,P(x) - 1" />
      <Chip x={1000} y={600} start={at(scene, 2, 0.5)} color={C.violet} border={C.violet}><Tex tex="\text{degree} \le 6" size={52} color={C.violet} /></Chip>
      <Chip x={1420} y={600} start={at(scene, 2, 0.75)} color={C.violet} border={C.violet}>6 roots</Chip>
      <div style={{ position: 'absolute', left: 120, top: 735, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
        <div style={{ opacity: ease(f, at(scene, 4, 0.2), 12), marginRight: 20 }}><Tex tex="Q(x) = c" size={56} color={C.violet} /></div>
        {K.map((k, i) => (
          <div key={k} style={{ opacity: ease(f, roots[i], 10), transform: `translateY(${(1 - ease(f, roots[i], 10)) * -30}px)`, marginRight: 4 }}>
            <Tex tex={`(x - ${k})`} size={56} />
          </div>
        ))}
      </div>
    </>
  );
};

const SolC: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sg = pop(f, at(scene, 1, 0.8));
  return (
    <>
      <Eq y={130} start={at(scene, 0, 0.35)} size={56} tex="Q(0) = 0\cdot P(0) - 1 = -1" />
      <Eq y={235} start={at(scene, 0, 0.7)} size={56} color={C.violet} tex="Q(0) = c\,(-1)(-2)(-3)(-4)(-5)(-6)" />
      <Eq y={360} start={at(scene, 1, 0.3)} size={56} tex="(-1)(-2)(-3)(-4)(-5)(-6) = 720" />
      {sg > 0 && (
        <div style={{ position: 'absolute', left: 1330, top: 340, background: C.green, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 52, fontWeight: 900, transform: `scale(${sg})` }}>
          6 negatives {'→'} +
        </div>
      )}
      <Eq y={490} start={at(scene, 2, 0.35)} size={60} tex="720\,c = -1" />
      <Eq y={600} start={at(scene, 2, 0.75)} size={72} color={C.green} tex="c = -\dfrac{1}{720}" />
      <Boxed x={100} y={585} w={560} h={215} start={at(scene, 2, 0.9)} />
    </>
  );
};

const SolEight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq y={120} start={at(scene, 0, 0.35)} size={52} tex="(8-1)(8-2)\cdots(8-6) = 7\cdot6\cdot5\cdot4\cdot3\cdot2 = 5040" />
      <Eq y={215} start={at(scene, 1, 0.3)} size={52} tex="Q(8) = 5040\cdot\left(-\dfrac{1}{720}\right) = -7" />
      <Eq y={365} start={at(scene, 2, 0.25)} size={52} tex="8P(8) - 1 = -7" />
      <Eq y={450} start={at(scene, 2, 0.7)} size={52} tex="8P(8) = -6" />
      <Eq y={525} start={at(scene, 3, 0.2)} size={60} color={C.green} tex="P(8) = -\dfrac{6}{8} = -\dfrac{3}{4}" />
      <div style={{ position: 'absolute', left: 740, top: 548, display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 900, color: C.green, ...fadeUp(f, at(scene, 3, 0.6)) }}>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        same answer
      </div>
      <div style={{ position: 'absolute', left: 1120, top: 400, width: 720, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '14px 36px', boxSizing: 'border-box', ...fadeUp(f, at(scene, 4, 0.25)) }}>
        <div style={{ fontSize: 48, fontWeight: 900, color: C.violet, lineHeight: 1.3 }}>Tip: <Tex tex="x\,P(x)" size={50} color={C.violet} /> is the same at every known point</div>
        <div style={{ opacity: ease(f, at(scene, 4, 0.65), 12) }}><Tex tex="\Rightarrow\ \text{use } Q(x) = x\,P(x) - 1" size={52} /></div>
      </div>
    </>
  );
};

// ---- traps ----
const MiniAxis: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start + 8, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 190, opacity: o }}>
      <svg width={60} height={190} viewBox="0 0 60 190">
        <line x1={20} y1={0} x2={20} y2={190} stroke={C.muted} strokeWidth={4} />
        <circle cx={20} cy={32} r={13} fill="#a3a9b8" />
        <circle cx={20} cy={133} r={13} fill={C.violet} />
      </svg>
      <div style={{ position: 'absolute', left: 50, top: -18 }}><Tex tex="\dfrac{1}{8}" size={48} color="#8a91a0" /></div>
      <div style={{ position: 'absolute', left: 90, top: 80 }}><Tex tex="-\dfrac{3}{4}" size={48} color={C.violet} /></div>
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; tag: string; note: string; tex: string; children?: React.ReactNode }> = ({ x, y, w = 840, h = 270, start, tag, note, tex, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: C.red, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 44, fontWeight: 900 }}>{tag}</div>
      <div style={{ position: 'absolute', left: 120, top: 16, fontSize: 48, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{note}</div>
      <div style={{ position: 'absolute', left: 30, top: 85, whiteSpace: 'nowrap' }}><Tex tex={tex} size={52} /></div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={80} y={110} start={at(scene, 0, 0.3)} tag="C" note="trusting the pattern" tex="P(8) = \dfrac{1}{8}">
      <MiniAxis x={640} y={38} start={at(scene, 0, 0.55)} />
    </TrapCard>
    <TrapCard x={980} y={110} start={at(scene, 1, 0.3)} tag="A" note="if you forget the +1" tex="\dfrac{Q(8)}{8} = -\dfrac{7}{8}" />
    <TrapCard x={80} y={385} w={1740} h={220} start={at(scene, 2, 0.3)} tag="E" note="if c has the wrong sign" tex="c = +\dfrac{1}{720} \;\Rightarrow\; Q(8) = 7 \;\Rightarrow\; \dfrac{7+1}{8} = 1" />
    <TrapCard x={80} y={615} w={1740} h={225} start={at(scene, 3, 0.3)} tag="D" note="if you drop the minus" tex="8P(8) = -6 \;\to\; \dfrac{6}{8} = \dfrac{3}{4}" />
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={80} y={150} w={1100} size={60} rows={VROWS} starts={[at(scene, 0, 0.3), at(scene, 1, 0.2), at(scene, 1, 0.65)]} />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = pop(f, at(scene, 1, 0.7));
  return (
    <>
      <Eq y={115} start={at(scene, 0, 0.35)} size={52} tex="Q(x) = x\,P(x) - 1 = c(x-1)(x-2)(x-3)(x-4)(x-5)" />
      <Eq y={225} start={at(scene, 1, 0.2)} size={52} tex="(-1)(-2)(-3)(-4)(-5) = -120" />
      {flip > 0 && (
        <div style={{ position: 'absolute', left: 1020, top: 225, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900, transform: `scale(${flip})`, transformOrigin: 'left center' }}>
          5 negatives {'→'} {'−'}
        </div>
      )}
      <Eq y={315} start={at(scene, 1, 0.6)} size={52} tex="-120\,c = -1 \Rightarrow c = \dfrac{1}{120}" color={C.violet} />
      <Eq y={455} start={at(scene, 2, 0.3)} size={52} tex="(6-1)(6-2)\cdots(6-5) = 5\cdot4\cdot3\cdot2\cdot1 = 120" />
      <Eq x={120} y={560} start={at(scene, 3, 0.1)} size={52} tex="Q(6) = 120\cdot\dfrac{1}{120} = 1" />
      <Eq x={120} y={690} start={at(scene, 3, 0.35)} size={52} tex="6P(6) - 1 = 1,\;\; 6P(6) = 2" />
      <Eq x={980} y={675} start={at(scene, 3, 0.62)} size={56} color={C.green} tex="P(6) = \dfrac{2}{6} = \dfrac{1}{3}" />
      <AnswerTex x={1710} y={700} start={at(scene, 3, 1.0)} />
    </>
  );
};

const AnswerTex: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 130, top: y - 115, width: 260, height: 230, borderRadius: 48, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="\dfrac{1}{3}" size={90} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={120} w={1500} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>Here's the big idea</Text>
      <Eq x={960} center y={240} start={at(scene, 0, 0.45)} size={64} tex="P(k) = \dfrac{1}{k} \;\Rightarrow\; Q(x) = x\,P(x) - 1" />
      <Boxed x={250} y={205} w={1420} h={200} start={at(scene, 0, 0.8)} color={C.violet} />
      <Eq x={960} center y={470} start={at(scene, 1, 0.2)} size={60} color={C.green} tex="\text{roots} = \text{your points}" />
      <Eq x={960} center y={590} start={at(scene, 1, 0.6)} size={60} color={C.green} tex="x = 0 \text{ gives } c" />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(),
  'sol1-idea': Idea,
  'sol1-table': SolTable,
  'sol1-extend': Extend,
  'sol2-q': SolQ,
  'sol2-c': SolC,
  'sol2-eight': SolEight,
  traps: Traps,
  variant: Variant,
  try2: makePause('watch the sign of c', true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the six dots on y = 1/x and a big "?" at x = 8. No P curve, no answer.
const TX_ = (x: number) => 40 + 64 * x;
const TY_ = (y: number) => 470 - 340 * y;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Pattern', <span style={{ color: C.red }}>Breaks?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <line x1={40} y1={TY_(0)} x2={650} y2={TY_(0)} stroke={C.muted} strokeWidth={6} />
      <line x1={40} y1={40} x2={40} y2={600} stroke={C.muted} strokeWidth={6} />
      <path d={Array.from({ length: 80 }, (_, i) => { const x = 0.85 + (i * 7.3) / 79; return `${i ? 'L' : 'M'} ${TX_(x)} ${TY_(1 / x)}`; }).join(' ')} fill="none" stroke="#a3a9b8" strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
      <line x1={TX_(8)} y1={230} x2={TX_(8)} y2={600} stroke={C.violet} strokeWidth={7} strokeDasharray="4 18" strokeLinecap="round" opacity={0.6} />
      <circle cx={TX_(8)} cy={150} r={92} fill="#fff" stroke={C.violet} strokeWidth={12} />
      <text x={TX_(8)} y={150} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central">?</text>
      {[1, 2, 3, 4, 5, 6].map((k) => (
        <g key={k}>
          <circle cx={TX_(k)} cy={TY_(1 / k)} r={24} fill={C.primary} stroke="#fff" strokeWidth={6} />
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
