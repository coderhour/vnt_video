import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-exactly-two-below-zero';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PANEL = 980;
const SEA = '#3c83f6';
const R5 = Math.sqrt(5);

// ---------- the family of curves f_k(x) = x^2 - kx + k + 3 (same formula as verify.py) ----------
const fk = (k: number) => (x: number) => x * x - k * x + k + 3;
const f7 = fk(7);
const f8 = fk(8);
const fm3 = fk(-3);
const fm4 = fk(-4);
const f2 = fk(2);
const g9 = (x: number) => x * x - 9 * x + 18; // variant, k = 9
const gm1 = (x: number) => x * x + x - 2; // variant, k = -1

// ---------- the maths plane (y up, x from -6 to 8, y from -6 to 6; the x-axis is sea level) ----------
type Geo = { ox: number; oy: number; u: number };
const GEO: Geo = { ox: 460, oy: 500, u: 58 };
const px = (g: Geo, x: number) => g.ox + x * g.u;
const py = (g: Geo, y: number) => g.oy - y * g.u;

type Curve = { fn: (x: number) => number; color?: string; p?: number; o?: number; w?: number };
type DotSpec = { x: number; blue?: number; grey?: number; off?: number };

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; opacity?: number }> = ({ x, y, text, color = C.ink, size = 40, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const curvePath = (g: Geo, fn: (x: number) => number) =>
  'M ' + range(141).map((i) => { const x = -6 + i * 0.1; return `${px(g, x).toFixed(1)} ${py(g, fn(x)).toFixed(1)}`; }).join(' L ');

const Plane: React.FC<{ g?: Geo; band?: number; glow?: number; curves?: Curve[]; dots?: DotSpec[]; labels?: boolean; seaLabel?: number; children?: React.ReactNode }> = ({
  g = GEO, band = 1, glow = 0, curves = [], dots = [], labels = true, seaLabel = 1, children,
}) => {
  const f = useCurrentFrame();
  const small = g.u < 40;
  const id = `clip-${g.ox}-${g.u}`;
  return (
    <Stage>
      <defs>
        <clipPath id={id}><rect x={px(g, -6)} y={py(g, 6)} width={14 * g.u} height={12 * g.u} /></clipPath>
      </defs>
      <rect x={px(g, -6)} y={py(g, 0)} width={14 * g.u} height={6 * g.u} fill={SEA} opacity={(0.13 + 0.25 * glow) * band} />
      <line x1={px(g, 0)} y1={py(g, 6)} x2={px(g, 0)} y2={py(g, -6)} stroke={C.line} strokeWidth={3} />
      <line x1={px(g, -6)} y1={py(g, 0)} x2={px(g, 8)} y2={py(g, 0)} stroke={C.ink} strokeWidth={small ? 3 : 5} />
      {!small && <Label x={px(g, 6.2)} y={py(g, -5.4)} text="sea level" color={SEA} size={40} opacity={seaLabel} />}
      <g clipPath={`url(#${id})`}>
        {curves.map((c, i) => (
          <path key={i} d={curvePath(g, c.fn)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - (c.p ?? 1)} fill="none" stroke={c.color ?? C.violet} strokeWidth={c.w ?? (small ? 4 : 7)} strokeLinecap="round" opacity={c.o ?? 1} />
        ))}
      </g>
      {range(15).map((i) => {
        const x = i - 6;
        return (
          <g key={x}>
            <circle cx={px(g, x)} cy={py(g, 0)} r={small ? 3.5 : 7} fill={C.ink} />
            {labels && x >= -4 && x <= 7 && <Label x={px(g, x)} y={py(g, 0) + 40} text={x < 0 ? `−${-x}` : `${x}`} color={C.muted} size={48} />}
          </g>
        );
      })}
      {dots.map((d) => {
        const vis = (s?: number) => (s === undefined ? 0 : ease(f, s, 10) * (1 - (d.off === undefined ? 0 : ease(f, d.off, 10))));
        const b = vis(d.blue);
        const gr = vis(d.grey);
        const r = small ? 8 : 15;
        return (
          <g key={d.x}>
            {b > 0 && (
              <>
                <circle cx={px(g, d.x)} cy={py(g, 0)} r={r * 1.7 * (0.6 + 0.4 * b)} fill="none" stroke={C.green} strokeWidth={small ? 4 : 7} opacity={b} />
                <circle cx={px(g, d.x)} cy={py(g, 0)} r={r} fill={C.blue} opacity={b} />
              </>
            )}
            {gr > 0 && (
              <>
                <circle cx={px(g, d.x)} cy={py(g, 0)} r={r} fill={C.muted} opacity={gr} />
                {!small && <Label x={px(g, d.x)} y={py(g, 0) - 34} text="= 0" color={C.muted} size={48} opacity={gr} />}
              </>
            )}
          </g>
        );
      })}
      {children}
    </Stage>
  );
};

// ---------- text helpers ----------

/** Fades a group of absolutely-positioned children in at `start` and out at `until`. */
const Show: React.FC<{ start: number; until?: number; children: React.ReactNode }> = ({ start, until, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (until === undefined ? 1 : 1 - ease(f, until, 10));
  if (o <= 0) return null;
  const p = ease(f, start, 14);
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `translateY(${(1 - p) * 20}px)`, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; until?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, until, x = PANEL, size = 54, color = C.ink }) => (
  <Show start={start} until={until}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </Show>
);

const Tag: React.FC<{ x: number; y: number; start: number; until?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, until, color, size = 44, children }) => (
  <Show start={start} until={until}>
    <Pill x={x} y={y} color={color} style={{ fontSize: size }}>{children}</Pill>
  </Show>
);

const Svg: React.FC<{ start: number; until?: number; children: React.ReactNode }> = ({ start, until, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (until === undefined ? 1 : 1 - ease(f, until, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};

/** Bracket between two x positions, drawn above the axis at height y (maths units). */
const Gap: React.FC<{ g?: Geo; a: number; b: number; y?: number; start: number; label?: string }> = ({ g = GEO, a, b, y = 1.2, start, label = 'gap' }) => (
  <Svg start={start}>
    <path d={`M ${px(g, a)} ${py(g, y) + 14} V ${py(g, y)} H ${px(g, b)} V ${py(g, y) + 14}`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    <Label x={(px(g, a) + px(g, b)) / 2} y={py(g, y) - 36} text={label} color={C.amber} size={48} />
  </Svg>
);

const Arrow: React.FC<{ x1: number; x2: number; y: number; color: string; head?: boolean }> = ({ x1, x2, y, color, head = true }) => {
  const d = Math.sign(x2 - x1);
  return (
    <g stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1={x1} y1={y} x2={x2} y2={y} />
      {head && <path d={`M ${x2 - d * 20} ${y - 14} L ${x2} ${y} L ${x2 - d * 20} ${y + 14}`} />}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kc = Math.floor(f / 14) % 2 === 0 ? C.violet : C.amber;
  return (
    <>
      <Plane glow={0.5 + 0.5 * Math.sin(f / 10)} curves={[{ fn: f7 }]} dots={[{ x: 3, blue: 0 }, { x: 4, blue: 0 }]} />
      <Text x={PANEL} y={230} w={880} size={60} weight={900} style={fadeUp(f, 4)}>
        <span style={{ color: SEA }}>exactly 2</span> mile markers below sea level
      </Text>
      <div style={{ position: 'absolute', left: PANEL, top: 460, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.45)) }}>
        <Tex tex={`y=x^2-{\\color{${kc}}k}x+{\\color{${kc}}k}+3`} size={72} />
      </div>
    </>
  );
};

const CHOICE_VALUES = ['−3', '0', '4', '7', '11'];
const QGEO: Geo = { ox: 1520, oy: 430, u: 28 };

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1130, background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.1)) }}>
        <Mark on={at(scene, 1, 0.5)}>k is an integer.</Mark> <Mark on={at(scene, 2, 0.1)}>Exactly 2 integers x</Mark> satisfy{' '}
        <Tex tex="x^2-kx+k+3<0" size={50} />. What is the <Mark on={at(scene, 3, 0.2)}>sum of all possible values of k</Mark>?
      </div>
      <div style={{ position: 'absolute', left: 100, top: 640, display: 'flex', gap: 22 }}>
        {CHOICE_VALUES.map((v, i) => (
          <div key={v} style={{ ...fadeUp(f, i < 3 ? at(scene, 4, 0.1 + i * 0.28) : at(scene, 5, 0.05 + (i - 3) * 0.4), 10), background: C.card, borderRadius: 18, padding: '12px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
      <Plane g={QGEO} labels={false} curves={[{ fn: f7 }]} dots={[{ x: 3, blue: 0 }, { x: 4, blue: 0 }]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lit = at(scene, 1, 0.1);
  const pulse = ease(f, lit, 14) * (0.6 + 0.4 * Math.sin((f - lit) / 7));
  return (
    <>
      <Plane glow={pulse} curves={[{ fn: f7, p: ease(f, at(scene, 0, 0.2), 24) }]} dots={[{ x: 3, blue: 0 }, { x: 4, blue: 0 }]} />
      <Eq y={190} start={at(scene, 0, 0.2)} size={60} tex="y=x^2-kx+k+3" />
      <Text x={PANEL} y={285} w={880} size={42} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.5))}>the valley: k tunes its shape</Text>
      <Show start={lit}>
        <div style={{ position: 'absolute', left: PANEL, top: 400, whiteSpace: 'nowrap' }}>
          <Tex tex={`y<0 \\;\\Leftrightarrow\\; {\\color{${SEA}}\\text{below the axis}}`} size={56} />
        </div>
      </Show>
      <Check x={PANEL} y={560} start={at(scene, 2, 0.05)}><Mark on={at(scene, 2, 0.1)}>exactly 2</Mark> integers x down there</Check>
      <Check x={PANEL} y={660} start={at(scene, 2, 0.55)}><Mark on={at(scene, 2, 0.6)}>sum of all possible k</Mark></Check>
    </>
  );
};

const makePause = (tex: string[], plain?: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 1000, background: C.card, borderRadius: 32, padding: '44px 52px', fontSize: 50, fontWeight: 700, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 6) }}>
        {plain && <div style={{ marginBottom: 10 }}>{plain}</div>}
        {tex.map((t) => <div key={t}><Tex tex={t} size={60} /></div>)}
      </div>
      <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
    </>
  );
};

const KX = (k: number) => 1000 + (k + 5) * 60;
const KY = 650;

const Dip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0.05);
  const l4 = at(scene, 4, 0.1);
  return (
    <>
      <Plane glow={0.3} curves={[{ fn: f7, o: fadeTo(f, l4, 0, 14) }, { fn: f2, p: ease(f, l4, 24), color: C.muted }]} />
      <Tag x={PANEL} y={165} start={at(scene, 0, 0.3)} color={C.violet} size={40}>Plan: when does it dip?</Tag>
      <Eq y={265} start={at(scene, 1, 0.4)} tex="\text{discriminant}>0" />
      <Eq y={355} start={at(scene, 2, 0.45)} tex="k^2-4k-12=(k-6)(k+2)" />
      <Eq y={445} start={at(scene, 2, 0.78)} tex="(k-6)(k+2)>0" />
      <Stage><Svg start={l3}>
        <rect x={KX(-5.4)} y={KY - 14} width={KX(-2) - KX(-5.4)} height={28} rx={8} fill={C.green} opacity={0.75} />
        <rect x={KX(6)} y={KY - 14} width={KX(9.4) - KX(6)} height={28} rx={8} fill={C.green} opacity={0.75} />
        <line x1={KX(-5.4)} y1={KY} x2={KX(9.4)} y2={KY} stroke={C.ink} strokeWidth={4} />
        <circle cx={KX(-2)} cy={KY} r={16} fill={C.bg} stroke={C.ink} strokeWidth={6} />
        <circle cx={KX(6)} cy={KY} r={16} fill={C.bg} stroke={C.ink} strokeWidth={6} />
        <Label x={KX(-2)} y={KY + 56} text="−2" size={52} />
        <Label x={KX(6)} y={KY + 56} text="6" size={52} />
        <Label x={KX(-3.6)} y={KY - 52} text="k < −2" color={C.green} size={48} />
        <Label x={KX(7.7)} y={KY - 52} text="k > 6" color={C.green} size={48} />
        <Label x={KX(9.1)} y={KY + 56} text="k" color={C.muted} size={48} />
      </Svg>
      <Svg start={l4}>
        <rect x={KX(-2)} y={KY - 14} width={KX(6) - KX(-2)} height={28} fill={C.muted} opacity={0.55} />
        <Label x={(KX(-2) + KX(6)) / 2} y={KY - 62} text="0 integers" color={C.muted} size={56} />
      </Svg></Stage>
    </>
  );
};

const Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const blues = range(5).map((i) => at(scene, 5, 0.08 + i * 0.14));
  const n = blues.filter((s) => f >= s).length;
  const final = at(scene, 5, 0.85);
  return (
    <>
      <Plane
        glow={0.25}
        curves={[{ fn: f7, p: ease(f, at(scene, 0, 0.1), 24), o: fadeTo(f, l3, 0.15) }, { fn: f8, p: ease(f, l3 + 6, 26) }]}
        dots={[
          { x: 2, grey: at(scene, 2, 0.2), off: l3 },
          { x: 5, grey: at(scene, 2, 0.2), off: l3 },
          { x: 3, blue: at(scene, 2, 0.45), off: l3 },
          { x: 4, blue: at(scene, 2, 0.65), off: l3 },
          ...[2, 3, 4, 5, 6].map((x, i) => ({ x, blue: blues[i] })),
        ]}
      >
        <Svg start={at(scene, 3, 0.6)}>
          <circle cx={px(GEO, 4 - R5)} cy={py(GEO, 0)} r={9} fill={C.amber} />
          <circle cx={px(GEO, 4 + R5)} cy={py(GEO, 0)} r={9} fill={C.amber} />
        </Svg>
        <Svg start={at(scene, 4, 0.2)}>
          <line x1={px(GEO, 4 - R5)} y1={py(GEO, 0) + 12} x2={px(GEO, 0.9)} y2={py(GEO, -1.5)} stroke={C.amber} strokeWidth={3} />
          <line x1={px(GEO, 4 + R5)} y1={py(GEO, 0) + 12} x2={px(GEO, 7.0)} y2={py(GEO, -1.5)} stroke={C.amber} strokeWidth={3} />
          <Label x={px(GEO, 0.2)} y={py(GEO, -1.9)} text="≈ 1.76" color={C.amber} size={48} />
          <Label x={px(GEO, 7.4)} y={py(GEO, -1.9)} text="≈ 6.24" color={C.amber} size={48} />
        </Svg>
      </Plane>
      <Tag x={PANEL} y={165} start={at(scene, 0, 0.3)} until={l3} color={C.violet}>k = 7</Tag>
      <Tag x={PANEL} y={165} start={l3 + 4} color={C.violet}>k = 8</Tag>
      <Eq y={270} start={at(scene, 1, 0.3)} until={l3} size={52} tex="x^2-7x+10=(x-2)(x-5)" />
      <Tag x={PANEL} y={390} start={at(scene, 2, 0.75)} until={l3} color={C.green}>2 ✓</Tag>
      <Eq y={270} start={at(scene, 3, 0.45)} size={52} tex="4-\sqrt{5}\ \text{ and }\ 4+\sqrt{5}" />
      <Show start={at(scene, 5, 0.02)}>
        <Pill x={PANEL} y={390} color={f >= final ? C.red : C.blue} style={{ fontSize: 48 }}>{f >= final ? '5 ✗' : `count: ${n}`}</Pill>
      </Show>
      <Show start={at(scene, 6, 0.15)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Arrow x1={1400} x2={1060} y={600} color={C.amber} />
          <Arrow x1={1400} x2={1740} y={600} color={C.amber} />
          <Label x={1400} y={540} text="wider" color={C.amber} size={52} />
        </svg>
        <Text x={1420} y={650} w={880} size={50} weight={900} color={C.red} align="center">5 or more integers ✗</Text>
      </Show>
    </>
  );
};

const Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const blues = range(5).map((i) => at(scene, 4, 0.08 + i * 0.14));
  const n = blues.filter((s) => f >= s).length;
  const final = at(scene, 4, 0.85);
  const done = at(scene, 5, 0.93);
  return (
    <>
      <Plane
        glow={0.25}
        curves={[{ fn: fm3, p: ease(f, at(scene, 0, 0.3), 24), o: fadeTo(f, l3, 0.15) }, { fn: fm4, p: ease(f, l3 + 6, 26) }]}
        dots={[
          { x: -3, grey: at(scene, 2, 0.2), off: l3 },
          { x: 0, grey: at(scene, 2, 0.2), off: l3 },
          { x: -2, blue: at(scene, 2, 0.5), off: l3 },
          { x: -1, blue: at(scene, 2, 0.7), off: l3 },
          ...[-4, -3, -2, -1, 0].map((x, i) => ({ x, blue: blues[i] })),
        ]}
      />
      <Tag x={PANEL} y={165} start={at(scene, 0, 0.3)} until={l3} color={C.violet}>k = −3</Tag>
      <Tag x={PANEL} y={165} start={l3 + 4} until={at(scene, 5, 0)} color={C.violet}>k = −4</Tag>
      <Eq y={270} start={at(scene, 1, 0.3)} until={l3} size={52} tex="x^2+3x=x(x+3)" />
      <Tag x={PANEL} y={390} start={at(scene, 2, 0.8)} until={l3} color={C.green}>2 ✓</Tag>
      <Eq y={270} start={at(scene, 3, 0.45)} until={at(scene, 5, 0)} size={52} tex="-2\pm\sqrt{5}" />
      <Show start={at(scene, 4, 0.02)} until={at(scene, 5, 0)}>
        <Pill x={PANEL} y={390} color={f >= final ? C.red : C.blue} style={{ fontSize: 48 }}>{f >= final ? '5 ✗' : `count: ${n}`}</Pill>
      </Show>
      <Eq y={190} start={at(scene, 5, 0.05)} size={58} tex="k=7\ \text{ or }\ {-3}" />
      <Eq y={320} start={at(scene, 5, 0.55)} size={66} color={C.green} tex="7+(-3)=4" />
      <Show start={at(scene, 5, 0.6)}>
        <div style={{ position: 'absolute', left: PANEL, top: 450, display: 'flex', gap: 18 }}>
          {CHOICE_VALUES.map((v, i) => {
            const hit = i === 2 && f >= done - 4;
            return (
              <div key={v} style={{ background: hit ? C.green : C.card, color: hit ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 2 || !hit ? 1 : 1 }}>
                <span style={{ color: hit ? '#fff' : C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
                {v}
              </div>
            );
          })}
        </div>
      </Show>
      <Answer x={1540} y={690} value="C" chime={CHIME} start={done} />
      <Confetti x={1540} y={690} start={done} seed={7} />
    </>
  );
};

// number line of integers for the window demo: 0…8
const NX = (v: number) => 1020 + v * 90;
const NY = 620;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 4, 0);
  const l5 = at(scene, 6, 0);
  const l11 = at(scene, 12, 0);
  const lineOut = l5;
  // windows: width 1 steps along (line 3), then width 3.2 (line 4)
  const steps1 = [0.3, 1.0, 1.6, 2.4, 3.0, 3.7, 4.2];
  const steps2 = [0.2, 0.9, 1.5, 2.3, 3.0];
  const stepOf = (list: number[], from: number, to: number) => {
    const i = Math.min(list.length - 1, Math.max(0, Math.floor(((f - from) / (to - from)) * list.length)));
    return list[i];
  };
  const l4 = at(scene, 5, 0);
  const w = f < l4 ? 1 : 3.2;
  const a = f < l4 ? stepOf(steps1, at(scene, 4, 0.15), at(scene, 4, 0.95)) : stepOf(steps2, at(scene, 5, 0.15), at(scene, 5, 0.95));
  const inside = range(9).filter((v) => v > a && v < a + w);
  const sho = f >= at(scene, 4, 0.1);
  const kx = (k: number) => 1000 + (k + 5) * 60;
  const ky = 520;
  const KPT = (k: number) => kx(k);
  return (
    <>
      <Plane glow={0.2} curves={[{ fn: f7, p: ease(f, at(scene, 0, 0.2), 24) }]} dots={[{ x: 2, grey: at(scene, 0, 0.5) }, { x: 5, grey: at(scene, 0, 0.5) }]}>
        <Gap a={2} b={5} y={1.7} start={at(scene, 2, 0.3)} />
      </Plane>
      <Eq y={150} start={at(scene, 1, 0.45)} size={52} tex="x=\dfrac{k\pm\sqrt{D}}{2}" />
      <Eq y={300} start={at(scene, 2, 0.45)} size={52} tex="\text{gap}=\sqrt{D},\ D=k^2-4k-12" />
      <Eq y={368} start={at(scene, 3, 0.45)} size={52} tex="D=(k-2)^2-16" />
      {sho && f < lineOut + 10 && (
        <Show start={at(scene, 4, 0.1)} until={lineOut}>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <line x1={NX(-0.3)} y1={NY} x2={NX(8.4)} y2={NY} stroke={C.ink} strokeWidth={4} />
            <rect x={NX(a)} y={NY - 70} width={w * 90} height={140} rx={14} fill={C.violet} opacity={0.18} stroke={C.violet} strokeWidth={5} />
            {range(9).map((v) => {
              const hit = inside.includes(v);
              return (
                <g key={v}>
                  <circle cx={NX(v)} cy={NY} r={hit ? 17 : 8} fill={hit ? C.blue : C.ink} />
                  {hit && <circle cx={NX(v)} cy={NY} r={28} fill="none" stroke={C.green} strokeWidth={6} />}
                  <Label x={NX(v)} y={NY + 62} text={`${v}`} color={C.muted} size={48} />
                </g>
              );
            })}
            <Label x={NX(a + w / 2)} y={NY - 104} text={w === 1 ? 'width 1: at most 1' : 'width 3.2: at least 3'} color={C.violet} size={46} />
          </svg>
        </Show>
      )}
      <Eq y={436} start={l5} size={54} tex="1<\text{gap}\le 3" />
      <Eq y={504} start={at(scene, 7, 0.3)} size={52} tex="1<(k-2)^2-16\le 9" />
      <Eq y={572} start={at(scene, 8, 0.3)} size={52} tex="17<(k-2)^2\le 25" />
      <Eq y={640} start={at(scene, 9, 0.15)} size={52} tex="\text{squares: }{\color{#ef4343}16},\ {\color{#21c45d}\boxed{25}},\ {\color{#ef4343}36}" />
      <Eq y={708} start={at(scene, 10, 0.35)} size={52} tex="k-2=\pm5\ \Rightarrow\ k=7,\ -3" />
      <Check x={PANEL} y={775} start={at(scene, 11, 0.4)}>k = 7</Check>
      <Check x={1330} y={775} start={at(scene, 11, 0.65)}>k = −3</Check>
      {/* line 11: the two answers sit 5 steps either side of 2 */}
      <div style={{ position: 'absolute', left: PANEL - 40, top: 140, width: 940, height: 730, background: C.bg, opacity: ease(f, l11 - 2, 8) }} />
      <Show start={l11}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={kx(-5.4)} y1={ky} x2={kx(9.4)} y2={ky} stroke={C.ink} strokeWidth={4} />
          {range(15).map((i) => <line key={i} x1={kx(i - 5)} y1={ky - 8} x2={kx(i - 5)} y2={ky + 8} stroke={C.ink} strokeWidth={3} />)}
          <circle cx={KPT(2)} cy={ky} r={16} fill={C.amber} />
          <Label x={KPT(2)} y={ky + 56} text="2" color={C.amber} size={52} />
          <circle cx={KPT(-3)} cy={ky} r={16} fill={C.green} />
          <Label x={KPT(-3)} y={ky + 56} text="−3" color={C.green} size={52} />
          <circle cx={KPT(7)} cy={ky} r={16} fill={C.green} />
          <Label x={KPT(7)} y={ky + 56} text="7" color={C.green} size={52} />
          <Arrow x1={KPT(2) - 20} x2={KPT(-3) + 20} y={ky - 70} color={C.violet} />
          <Arrow x1={KPT(2) + 20} x2={KPT(7) - 20} y={ky - 70} color={C.violet} />
          <Label x={(KPT(2) + KPT(-3)) / 2} y={ky - 118} text="5" color={C.violet} size={56} />
          <Label x={(KPT(2) + KPT(7)) / 2} y={ky - 118} text="5" color={C.violet} size={56} />
        </svg>
      </Show>
      <Eq y={610} start={at(scene, 12, 0.55)} size={66} color={C.green} tex="(-3)+7=4" />
      <Text x={PANEL} y={715} w={880} size={44} weight={900} color={C.violet} style={fadeUp(f, at(scene, 13, 0.35))}>
        Pick it when you can't guess where to start.
      </Text>
    </>
  );
};

// ---------- trap cards ----------

const Card: React.FC<{ x: number; start: number; border?: string; children: React.ReactNode }> = ({ x, start, border = 'transparent', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 560, height: 700, background: C.card, borderRadius: 28, border: `6px solid ${border}`, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', overflow: 'hidden', ...fadeUp(f, start, 12) }}>
      {children}
    </div>
  );
};

const Row: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 34, right: 34, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = (v: number) => 40 + (v + 8) * 48; // card 2 mini line: -8…1
  const ex = (k: number) => 40 + (k + 7) * 28; // card 3 k line: -7…10
  const L2 = (i: number) => at(scene, 2, i);
  return (
    <>
      <Card x={80} start={6} border={f >= at(scene, 0, 0.1) ? C.red : 'transparent'}>
        <div style={{ position: 'absolute', left: 34, top: 20, fontSize: 40, fontWeight: 800, color: C.muted }}>A and D</div>
        <Row y={100} start={at(scene, 0, 0.3)}><Tex tex="-3\text{ alone}" size={56} color={C.red} /> <span style={{ color: C.red, fontSize: 52, fontWeight: 900 }}>✗</span></Row>
        <Row y={190} start={at(scene, 0, 0.45)}><Tex tex="7\text{ alone}" size={56} color={C.red} /> <span style={{ color: C.red, fontSize: 52, fontWeight: 900 }}>✗</span></Row>
        <Row y={300} start={at(scene, 0, 0.6)}><div style={{ fontSize: 44, fontWeight: 800, whiteSpace: 'normal', lineHeight: 1.25 }}>each checks only one side of the valley</div></Row>
        <Row y={500} start={at(scene, 0, 0.85)}>
          <div style={{ fontSize: 36, fontWeight: 800, color: C.green, marginBottom: 6 }}>the right pair</div>
          <Tex tex="-3+7=4" size={64} color={C.green} />
        </Row>
      </Card>
      <Card x={680} start={10} border={f >= at(scene, 1, 0.1) ? C.red : 'transparent'}>
        <div style={{ position: 'absolute', left: 34, top: 20, fontSize: 40, fontWeight: 800, color: C.muted }}>B: 0</div>
        <Row y={90} start={at(scene, 1, 0.3)}><Tex tex="7+(-7)=0" size={56} color={C.red} /></Row>
        <Row y={170} start={L2(0.05)}><Tex tex="k=-7:" size={46} /></Row>
        <Row y={240} start={L2(0.05)}><Tex tex="x^2+7x-4<0" size={50} /></Row>
        <Row y={315} start={L2(0.2)}><Tex tex="\text{roots}\approx-7.53,\ 0.53" size={48} color={C.muted} /></Row>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={560} height={700}>
          {f >= L2(0.3) && (
            <g>
              <line x1={cx(-8.4)} y1={445} x2={cx(1.4)} y2={445} stroke={C.ink} strokeWidth={4} />
              {range(10).map((i) => {
                const v = i - 8;
                const s = at(scene, 2, 0.3 + (v + 7) * 0.05);
                const on = v >= -7 && v <= 0 && f >= s;
                return (
                  <g key={v}>
                    <circle cx={cx(v)} cy={445} r={on ? 11 : 6} fill={on ? C.blue : C.ink} />
                    {on && <circle cx={cx(v)} cy={445} r={19} fill="none" stroke={C.green} strokeWidth={4} />}
                  </g>
                );
              })}
              <Label x={cx(-7)} y={492} text="−7" size={48} color={C.muted} />
              <Label x={cx(0)} y={492} text="0" size={48} color={C.muted} />
            </g>
          )}
        </svg>
        <Row y={530} start={L2(0.5)}><span style={{ fontSize: 58, fontWeight: 900, color: C.red }}>8 integers ✗</span></Row>
        <Row y={615} start={L2(0.72)}><span style={{ fontSize: 44, fontWeight: 800 }}>mirror point: <span style={{ color: C.green }}>2</span>, not 0</span></Row>
      </Card>
      <Card x={1280} start={14} border={f >= at(scene, 3, 0.1) ? C.red : 'transparent'}>
        <div style={{ position: 'absolute', left: 34, top: 20, fontSize: 40, fontWeight: 800, color: C.muted }}>E: 11 needs another k</div>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={560} height={700}>
          <g opacity={ease(f, at(scene, 3, 0.1), 12)}>
            <line x1={ex(-7)} y1={190} x2={ex(10)} y2={190} stroke={C.ink} strokeWidth={4} />
            <rect x={ex(-2)} y={176} width={ex(6) - ex(-2)} height={28} fill={C.muted} opacity={0.6} />
            <rect x={ex(-7)} y={176} width={ex(-4) - ex(-7)} height={28} fill={C.red} opacity={0.75} />
            <rect x={ex(8)} y={176} width={ex(10) - ex(8)} height={28} fill={C.red} opacity={0.75} />
            <circle cx={ex(-3)} cy={190} r={13} fill={C.green} />
            <circle cx={ex(7)} cy={190} r={13} fill={C.green} />
            <Label x={ex(-3)} y={246} text="−3" color={C.green} size={48} />
            <Label x={ex(7)} y={246} text="7" color={C.green} size={48} />
            <Label x={ex(2)} y={130} text="0 integers" color={C.muted} size={48} />
          </g>
        </svg>
        <Row y={290} start={at(scene, 3, 0.3)}><span style={{ fontSize: 48, fontWeight: 800 }}><span style={{ color: C.muted }}>■</span> −2 to 6: <span style={{ color: C.muted }}>0</span></span></Row>
        <Row y={380} start={at(scene, 3, 0.5)}><span style={{ fontSize: 48, fontWeight: 800 }}><span style={{ color: C.red }}>■</span> k ≤ −4, k ≥ 8:</span></Row>
        <Row y={430} start={at(scene, 3, 0.5)}><span style={{ fontSize: 48, fontWeight: 800, color: C.red }}>5 or more</span></Row>
        <Row y={520} start={at(scene, 3, 0.7)}><span style={{ fontSize: 48, fontWeight: 800 }}><span style={{ color: C.green }}>●</span> −3 and 7: <span style={{ color: C.green }}>2</span></span></Row>
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={190} color={C.violet} style={fadeUp(f, at(scene, 0, 0.3))}>Your turn!</Pill>
      <div style={{ position: 'absolute', left: 120, top: 320, width: 1500, background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 56, fontWeight: 700, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.4)) }}>
        <Tex tex="x^2-kx+2k<0" size={72} />
        <div style={{ ...fadeUp(f, at(scene, 1, 0.1)) }}>
          has <Mark on={at(scene, 1, 0.15)}>exactly 2 integer solutions</Mark>.
        </div>
        <div style={{ ...fadeUp(f, at(scene, 1, 0.5)) }}>
          <Mark on={at(scene, 1, 0.6)}>Sum of all possible k?</Mark>
        </div>
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0);
  const done = at(scene, 5, 0.93);
  return (
    <>
      <Plane
        glow={0.25}
        curves={[{ fn: g9, p: ease(f, at(scene, 3, 0.2), 24), o: fadeTo(f, l4, 0.15) }, { fn: gm1, p: ease(f, l4 + 6, 26) }]}
        dots={[
          { x: 4, blue: at(scene, 3, 0.7) },
          { x: 5, blue: at(scene, 3, 0.85) },
          { x: -1, blue: at(scene, 4, 0.7) },
          { x: 0, blue: at(scene, 4, 0.85) },
        ]}
      />
      <Eq y={170} start={at(scene, 0, 0.3)} size={52} tex="k^2-8k=(k-4)^2-16" />
      <Eq y={260} start={at(scene, 1, 0.3)} size={52} tex="17<(k-4)^2\le 25" />
      <Eq y={350} start={at(scene, 2, 0.3)} size={52} tex="k-4=\pm5\ \Rightarrow\ k=9,\ -1" />
      <Eq y={460} start={at(scene, 3, 0.15)} size={52} tex="k=9:\ (x-3)(x-6)" />
      <Eq y={550} start={at(scene, 4, 0.15)} size={52} tex="k=-1:\ (x+2)(x-1)" />
      <Eq y={680} start={at(scene, 5, 0.3)} size={64} color={C.green} tex="9+(-1)=8" />
      <Answer x={1700} y={700} value="8" chime={CHIME} start={done} />
      <Confetti x={1700} y={700} start={done} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card = fadeTo(f, at(scene, 2, 0.05), 0);
  return (
    <>
      <div style={{ opacity: card }}>
        <Plane glow={0.2} curves={[{ fn: f7, p: ease(f, 4, 24) }]} dots={[{ x: 3, blue: at(scene, 0, 0.6) }, { x: 4, blue: at(scene, 0, 0.75) }]}>
          <Gap a={2} b={5} start={at(scene, 0, 0.3)} />
        </Plane>
        <Show start={at(scene, 0, 0.1)}>
          <Text x={PANEL} y={190} w={880} size={52} weight={900} color={C.amber}>find the gap between the roots</Text>
          <Text x={PANEL} y={280} w={880} size={52} weight={900} color={C.blue}>count the whole numbers inside</Text>
        </Show>
        <Show start={at(scene, 1, 0.3)}>
          <div style={{ position: 'absolute', left: PANEL, top: 450, width: 820, background: C.card, borderRadius: 32, padding: '40px 50px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }}>
            <Tex tex="1<\text{gap}\le 3" size={72} />
            <div style={{ fontSize: 56, fontWeight: 900, color: C.green, marginTop: 14 }}>→ then check</div>
          </div>
        </Show>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['x^2-kx+k+3<0'], 'Exactly 2 integers x. Sum of all possible k?'),
  'sol1-dip': Dip,
  'sol1-right': Right,
  'sol1-left': Left,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(['x^2-kx+2k<0'], 'Exactly 2 integer solutions. Sum of all possible k?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: a big valley dipping under the sea-level band, two glowing markers below the water, "k = ?" on the curve. No answer.
export const Thumb: React.FC = () => {
  const tx = (x: number) => 60 + (x - 1) * 112; // x = 1…6
  const Y0 = 250;
  const ty = (y: number) => Y0 - y * 46;
  const d = 'M ' + range(51).map((i) => { const x = 1 + i * 0.1; return `${tx(x).toFixed(1)} ${ty(f7(x)).toFixed(1)}`; }).join(' L ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="s">It's <span style={{ color: C.red }}>7</span>?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <rect x={0} y={Y0} width={680} height={330} rx={24} fill={SEA} opacity={0.22} />
        <line x1={10} y1={Y0} x2={670} y2={Y0} stroke={C.ink} strokeWidth={8} />
        <path d={d} fill="none" stroke={C.violet} strokeWidth={16} strokeLinecap="round" />
        {[1, 2, 3, 4, 5, 6].map((x) => <circle key={x} cx={tx(x)} cy={Y0} r={9} fill={C.ink} />)}
        {[3, 4].map((x) => (
          <g key={x}>
            <circle cx={tx(x)} cy={Y0} r={40} fill="none" stroke={C.green} strokeWidth={10} />
            <circle cx={tx(x)} cy={Y0} r={22} fill={C.blue} />
          </g>
        ))}
        <rect x={20} y={120} width={200} height={86} rx={43} fill={C.amber} />
        <text x={120} y={164} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="middle">k = ?</text>
        <text x={540} y={500} fill={SEA} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">sea level</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
