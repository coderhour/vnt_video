import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-three-square-beds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const R10 = Math.sqrt(10);

// ---------- the three beds (side by side on a ground line; 60 px per metre, so the row is 600 px wide) ----------
type Cfg = [number, number, number];
const GX = 160;
const GY = 760;
const K = 60;
const NEU: Cfg = [5, (5 + Math.sqrt(5)) / 2, (5 - Math.sqrt(5)) / 2];
const XMAX = (10 + 2 * R10) / 3;
const MAX: Cfg = [XMAX, (10 - XMAX) / 2, (10 - XMAX) / 2];
const XMIN = (10 + R10) / 3;
const MIN: Cfg = [XMIN, XMIN, 10 - 2 * XMIN];
const TEST: Cfg = [4, 3 + Math.sqrt(3), 3 - Math.sqrt(3)];
const BAD: Cfg = [(10 - R10) / 3, (10 - R10) / 3, XMAX]; // the minus root: z comes out biggest
const EQ3: Cfg = [10 / 3, 10 / 3, 10 / 3];
const V3: Cfg = [3, 3, 3];
const VMAX: Cfg = [5, 2, 2];
const VMIN: Cfg = [4, 4, 1];
const mix = (a: Cfg, b: Cfg, p: number) => a.map((v, i) => v + (b[i] - v) * p) as Cfg;
const COL = [C.primary, C.violet, C.amber];
const geo = (cfg: Cfg, k = K, ox = GX) => {
  let x = ox;
  return cfg.map((v) => {
    const w = v * k;
    const r = { x, w, cx: x + w / 2, h: w };
    x += w;
    return r;
  });
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

const Beds: React.FC<{
  cfg: Cfg; k?: number; ox?: number; gy?: number; o?: number;
  labels?: (string | null)[]; labelSize?: number;
  red?: number; redO?: number; eq?: [number, number]; eqO?: number;
  dim?: string; dimO?: number; tag?: string; tagO?: number; hl?: number; hlO?: number;
}> = ({ cfg, k = K, ox = GX, gy = GY, o = 1, labels = ['x', 'y', 'z'], labelSize = 54, red, redO = 0, eq, eqO = 0, dim, dimO = 0, tag, tagO = 0, hl, hlO = 0 }) => {
  const g = geo(cfg, k, ox);
  const total = cfg[0] + cfg[1] + cfg[2];
  return (
    <g opacity={o}>
      <line x1={ox - 40} y1={gy + 4} x2={ox + total * k + 40} y2={gy + 4} stroke="#b59d74" strokeWidth={8} strokeLinecap="round" />
      {g.map((s, i) => {
        const isRed = red === i && redO > 0;
        return (
          <g key={i}>
            <rect x={s.x} y={gy - s.h} width={s.w} height={s.h} fill={`${COL[i]}40`} stroke={COL[i]} strokeWidth={4} />
            {hl === i && hlO > 0 && <rect x={s.x - 6} y={gy - s.h - 6} width={s.w + 12} height={s.h + 12} fill="none" stroke={C.primary} strokeWidth={8} opacity={hlO} />}
            {isRed && <rect x={s.x - 3} y={gy - s.h - 3} width={s.w + 6} height={s.h + 6} fill="none" stroke={C.red} strokeWidth={9} opacity={redO} />}
            {labels[i] && (
              <text x={s.cx} y={gy - s.h / 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={labelSize} textAnchor="middle" dominantBaseline="central">
                {labels[i]}
              </text>
            )}
            {eq && eqO > 0 && (eq[0] === i || eq[1] === i) && (
              <text x={s.cx} y={gy - s.h - 30} fill={C.ink} opacity={eqO} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central">
                =
              </text>
            )}
          </g>
        );
      })}
      {dim && dimO > 0 && (
        <g opacity={dimO}>
          <line x1={ox} y1={gy + 38} x2={ox + total * k} y2={gy + 38} stroke={C.ink} strokeWidth={5} />
          <line x1={ox} y1={gy + 24} x2={ox} y2={gy + 52} stroke={C.ink} strokeWidth={5} />
          <line x1={ox + total * k} y1={gy + 24} x2={ox + total * k} y2={gy + 52} stroke={C.ink} strokeWidth={5} />
          <rect x={ox + (total * k) / 2 - 62} y={gy + 14} width={124} height={50} fill={C.bg} />
          <text x={ox + (total * k) / 2} y={gy + 40} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle" dominantBaseline="central">
            {dim}
          </text>
        </g>
      )}
      {tag && tagO > 0 && (
        <text x={ox + (total * k) / 2} y={gy - 425} fill={C.violet} opacity={tagO} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">
          {tag}
        </text>
      )}
    </g>
  );
};

const Cap: React.FC<{ x: number; y: number; text: string; color?: string; o?: number; size?: number; anchor?: 'middle' | 'start' }> = ({ x, y, text, color = C.ink, o = 1, size = 50, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scrolling stack of equation rows on the right ----------
type TRow = { start: number; h: number; tex?: string; node?: React.ReactNode; size?: number; color?: string; strike?: number; box?: boolean; fadeOut?: number; at?: number; tex2?: string; tex2At?: number };
const Tape: React.FC<{ rows: TRow[]; x?: number; top?: number; bottom?: number }> = ({ rows, x = 880, top = 135, bottom = 850 }) => {
  const f = useCurrentFrame();
  const avail = bottom - top;
  let cum = 0;
  const ys = rows.map((r) => {
    const y = r.at ?? cum;
    cum = y + r.h + 14;
    return y;
  });
  let off = 0;
  rows.forEach((r, i) => {
    const tgt = Math.max(0, ys[i] + r.h - avail);
    off = off + (tgt - off) * ease(f, r.start, 16);
  });
  return (
    <>
      {rows.map((r, i) => {
        const p = ease(f, r.start, 14);
        const y = top + ys[i] - off;
        const edge = Math.max(0, Math.min(1, (y + r.h / 2 - top + 20) / 80));
        const out = r.fadeOut === undefined ? 1 : 1 - ease(f, r.fadeOut, 12);
        const sp = r.strike === undefined ? 0 : ease(f, r.strike, 12);
        if (p <= 0 || out <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, height: r.h, display: 'flex', alignItems: 'center', opacity: p * edge * out, whiteSpace: 'nowrap' }}>
            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                ...(r.box && { border: `6px solid ${C.green}`, borderRadius: 22, padding: '4px 26px', background: '#fff' }),
              }}
            >
              {r.tex && <Tex tex={r.tex2 && f >= (r.tex2At ?? 0) ? r.tex2 : r.tex} size={r.size ?? 56} color={r.color ?? C.ink} />}
              {r.node}
              {sp > 0 && <div style={{ position: 'absolute', left: 0, top: '50%', height: 8, marginTop: -4, width: `${sp * 100}%`, background: C.red, borderRadius: 4 }} />}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + choice chips ----------
const CHIP_TEX = [T`\dfrac{\sqrt{10}}{6}`, T`\dfrac{\sqrt{10}}{3}`, T`\dfrac{2\sqrt{10}}{3}`, T`\sqrt{10}`, T`\dfrac{4\sqrt{10}}{3}`];

const Chips: React.FC<{ x: number; y: number; reveal?: number[]; hl?: [number, number][]; good?: number; goodAt?: number; size?: number; oneRow?: boolean; onlyGood?: boolean }> = ({
  x, y, reveal, hl, good, goodAt = 0, size = 50, oneRow, onlyGood,
}) => {
  const f = useCurrentFrame();
  const chip = (i: number) => {
    const p = onlyGood ? ease(f, goodAt, 8) : reveal ? ease(f, reveal[i], 10) : 1;
    const h = hl ? pulse(f, hl[i][0], hl[i][1]) : 0;
    const g = good === undefined ? 0 : ease(f, goodAt, 8);
    const isGood = good === i;
    if (onlyGood && !isGood) return null;
    return (
      <div
        key={i}
        style={{
          opacity: p * (good !== undefined && !isGood ? 1 - 0.6 * g : 1),
          transform: `translateY(${(1 - p) * 18}px) scale(${1 + 0.07 * h + (isGood ? 0.08 * g : 0)})`,
          background: isGood && g > 0.5 ? C.green : C.card,
          color: isGood && g > 0.5 ? '#fff' : C.ink,
          border: `5px solid ${h > 0.3 ? C.primary : 'transparent'}`,
          borderRadius: 22,
          padding: '8px 24px',
          fontSize: size,
          fontWeight: 800,
          boxShadow: '0 4px 14px rgba(30,40,80,0.10)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <span style={{ color: isGood && g > 0.5 ? '#fff' : C.muted, fontSize: size }}>{'ABCDE'[i]}</span>
        <Tex tex={CHIP_TEX[i]} size={size} />
      </div>
    );
  };
  return oneRow ? (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>{[0, 1, 2, 3, 4].map(chip)}</div>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', gap: 20 }}>{[0, 1, 2].map(chip)}</div>
      <div style={{ display: 'flex', gap: 20 }}>{[3, 4].map(chip)}</div>
    </div>
  );
};

const PANEL_X = 850;
const Panel: React.FC<{ h: number }> = ({ h }) => (
  <div style={{ position: 'absolute', left: PANEL_X, top: 125, width: 1040, height: h, background: C.card, borderRadius: 32, boxShadow: '0 6px 26px rgba(30,40,80,0.08)' }} />
);
const Row: React.FC<{ y: number; start: number; tex: string; size?: number; children?: React.ReactNode }> = ({ y, start, tex, size = 56, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PANEL_X + 50, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      {children ?? <Tex tex={tex} size={size} />}
    </div>
  );
};

const INEQ = T`x\ge y\ge z\ge 0`;
const SUM1 = T`x+y+z=10`;
const SUM2 = T`x^2+y^2+z^2=40`;
const GOAL = T`\text{largest }x-\text{smallest }x=\,?`;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = 1 + 0.14 * Math.sin(Math.max(0, f - at(scene, 0, 0.7)) / 6);
  return (
    <>
      <Stage>
        <Beds cfg={NEU} dim="10 m" dimO={ease(f, at(scene, 0, 0.3), 14)} tag="total area 40" tagO={ease(f, at(scene, 0, 0.5), 14)} />
        <Cap x={geo(NEU)[0].cx} y={GY - geo(NEU)[0].h - 60} text="?" color={C.red} size={92 * q} o={ease(f, at(scene, 0, 0.7), 10)} />
      </Stage>
      <Row y={250} start={at(scene, 0, 0.3)} tex="" >
        <div style={{ background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 4px 18px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>sides add to 10 m</div>
          <Tex tex={T`x+y+z=10`} size={64} />
        </div>
      </Row>
      <Row y={470} start={at(scene, 0, 0.5)} tex="">
        <div style={{ background: C.card, borderRadius: 26, padding: '14px 40px', boxShadow: '0 4px 18px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>areas add to 40 m²</div>
          <Tex tex={T`x^2+y^2+z^2=40`} size={64} />
        </div>
      </Row>
    </>
  );
};

const QCard: React.FC<{ scene: Scene; mode: 'read' | 'full' | 'asked' }> = ({ scene, mode }) => {
  const f = useCurrentFrame();
  const r = (i: number, t: number) => (mode === 'read' ? 2 + Math.round(i * 2 + t * 4) : -100);
  const full = mode !== 'read';
  return (
    <>
      <Panel h={mode === 'asked' ? 620 : 740} />
      <Row y={140} start={r(1, 0.45)} tex="">
        {mode === 'asked' ? (
          <Mark on={at(scene, 0, 0.35)}>
            <Tex tex={INEQ} size={64} />
          </Mark>
        ) : (
          <Tex tex={INEQ} size={64} />
        )}
      </Row>
      <Row y={225} start={r(2, 0.2)} tex={SUM1} size={56} />
      <Row y={310} start={r(2, 0.55)} tex={SUM2} size={56} />
      <Row y={395} start={r(3, 0.15)} tex={GOAL} size={56} />
      {mode !== 'asked' && (
        <Chips
          x={PANEL_X + 50}
          y={485}
          size={48}
          hl={full ? undefined : [[at(scene, 4, 0.12), at(scene, 4, 0.36)], [at(scene, 4, 0.38), at(scene, 4, 0.62)], [at(scene, 4, 0.66), at(scene, 4, 0.98)], [at(scene, 5, 0.0), at(scene, 5, 0.45)], [at(scene, 5, 0.5), at(scene, 5, 0.95)]]}
        />
      )}
      {f < 0 && null}
    </>
  );
};

const BedsStatic: React.FC<{ cfg?: Cfg; extra?: React.ReactNode }> = ({ cfg = NEU, extra }) => (
  <Stage>
    <Beds cfg={cfg} dim="10 m" dimO={1} tag="total area 40" tagO={1} />
    {extra}
  </Stage>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <BedsStatic />
    <QCard scene={scene} mode="read" />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(NEU)[0];
  return (
    <>
      <BedsStatic extra={<Cap x={g.cx} y={GY - g.h - 50} text="biggest bed" color={C.primary} o={ease(f, at(scene, 0, 0.5), 12)} size={46} />} />
      <QCard scene={scene} mode="asked" />
      <Pill x={PANEL_X + 50} y={530} color={C.primary} style={fadeUp(f, at(scene, 1, 0.0))}>highest x?</Pill>
      <Pill x={PANEL_X + 400} y={530} color={C.violet} style={fadeUp(f, at(scene, 1, 0.35))}>lowest x?</Pill>
      <Pill x={PANEL_X + 50} y={640} color={C.amber} style={fadeUp(f, at(scene, 1, 0.7))}>then subtract</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} mode="full" />
    <Countdown scene={scene} seconds={5} x={430} y={520} tick={TICK} />
  </>
);

const SolMax: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 5, 0.3), 55);
  const cfg = mix(NEU, MAX, p);
  const g = geo(cfg);
  const br = ease(f, at(scene, 1, 0.3), 14);
  const by = GY - Math.max(g[1].h, g[2].h) - 28;
  const x0 = g[1].x;
  const x1 = g[2].x + g[2].w;
  const pul = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.95));
  return (
    <>
      <Stage>
        <Beds cfg={cfg} dim="10 m" dimO={1} tag="total area 40" tagO={1} hl={0} hlO={pul} eq={[1, 2]} eqO={ease(f, at(scene, 5, 0.75), 10)} />
        {br > 0 && (
          <path d={`M${x0 + 4} ${by + 14} V${by} H${x1 - 4} V${by + 14}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" opacity={br * (1 - ease(f, at(scene, 5, 0.7), 8))} />
        )}
        <Cap x={(x0 + x1) / 2} y={by - 32} text="y and z" color={C.ink} size={44} o={br * (1 - ease(f, at(scene, 5, 0.7), 8))} />
      </Stage>
      <Tape
        rows={[
          { start: at(scene, 1, 0.25), h: 92, tex: T`y+z=10-x\quad\text{(side)}` },
          { start: at(scene, 1, 0.6), h: 92, tex: T`y^2+z^2=40-x^2\quad\text{(area)}` },
          { start: at(scene, 2, 0.1), h: 66, node: <span style={{ fontSize: 42, fontWeight: 800, color: C.violet }}>Two numbers, fixed sum 10:</span> },
          { start: at(scene, 3, 0.05), h: 80, tex: T`5+5\;\to\;25+25={\color{#21c45d}50}` },
          { start: at(scene, 3, 0.38), h: 80, tex: T`6+4\;\to\;36+16=52` },
          { start: at(scene, 3, 0.68), h: 80, tex: T`7+3\;\to\;49+9=58` },
          { start: at(scene, 4, 0.15), h: 160, tex: T`y^2+z^2\ \ge\ \dfrac{(10-x)^2}{2}\ \text{(equal split)}`, size: 52 },
        ]}
      />
    </>
  );
};

const NumLineStrip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const px = (v: number) => 30 + v * 140;
  const p = ease(f, start, 14);
  const q = ease(f, start + 24, 12);
  return (
    <svg width={900} height={216} viewBox="0 0 900 216" style={{ opacity: p }}>
      <line x1={px(0)} y1={110} x2={px(6)} y2={110} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      {[0, 1, 2, 3, 4, 5, 6].map((v) => <line key={v} x1={px(v)} y1={98} x2={px(v)} y2={122} stroke={C.ink} strokeWidth={4} />)}
      <polygon points={`${px(10 / 3)},118 ${px(10 / 3) - 20},152 ${px(10 / 3) + 20},152`} fill={C.violet} />
      <Cap x={px(10 / 3)} y={186} text="average 10/3" color={C.violet} size={48} />
      <circle cx={px(XMAX)} cy={110} r={18} fill={C.green} />
      <Cap x={px(XMAX)} y={52} text="5.44" color={C.green} size={48} />
      <g opacity={q}>
        <circle cx={px((10 - 2 * R10) / 3)} cy={110} r={18} fill={C.red} />
        <Cap x={px((10 - 2 * R10) / 3)} y={52} text="1.23" color={C.red} size={48} />
        <line x1={px((10 - 2 * R10) / 3) - 26} y1={84} x2={px((10 - 2 * R10) / 3) + 26} y2={136} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        <line x1={px((10 - 2 * R10) / 3) + 26} y1={84} x2={px((10 - 2 * R10) / 3) - 26} y2={136} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
      </g>
    </svg>
  );
};

const SolMaxEq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Beds cfg={MAX} dim="10 m" dimO={1} eq={[1, 2]} eqO={1} labels={['x', 'y', 'z']} />
        <Cap x={geo(MAX)[1].x + geo(MAX)[1].w} y={GY - geo(MAX)[1].h - 100} text="y = z" color={C.ink} size={46} />
      </Stage>
      <Tape
        rows={[
          { start: at(scene, 0, 0.1), h: 160, tex: T`y=z=\dfrac{10-x}{2}` },
          { start: at(scene, 1, 0.05), h: 210, tex: T`x^2+2\left(\dfrac{10-x}{2}\right)^2=40`, size: 52 },
          { start: at(scene, 1, 0.65), h: 160, tex: T`x^2+\dfrac{(10-x)^2}{2}=40`, size: 52 },
          { start: at(scene, 2, 0.1), h: 90, tex: T`2x^2+100-20x+x^2=80` },
          { start: at(scene, 2, 0.55), h: 90, tex: T`3x^2-20x+20=0` },
          { start: at(scene, 3, 0.1), h: 160, tex: T`x=\dfrac{20\pm\sqrt{400-240}}{6}=\dfrac{20\pm4\sqrt{10}}{6}`, size: 50 },
          { start: at(scene, 3, 0.6), h: 160, tex: T`x=\dfrac{10\pm2\sqrt{10}}{3}` },
          { start: at(scene, 4, 0.15), h: 216, node: <NumLineStrip start={at(scene, 4, 0.15)} /> },
          { start: at(scene, 5, 0.3), h: 160, tex: T`x_{\max}=\dfrac{10+2\sqrt{10}}{3}\approx5.44`, box: true },
        ]}
      />
      {f < 0 && null}
    </>
  );
};

const SolMin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq3 = 1 - ease(f, at(scene, 2, 0), 14);
  const test = ease(f, at(scene, 2, 0), 14) * (1 - ease(f, at(scene, 4, 0), 14));
  const mx = ease(f, at(scene, 4, 0), 14);
  const tween = ease(f, at(scene, 4, 0.2), 70);
  const cfgT = mix(MAX, MIN, tween);
  const gT = geo(cfgT);
  const gTest = geo(TEST);
  const arrows = ease(f, at(scene, 4, 0.2), 10) * (1 - ease(f, at(scene, 4, 0.62), 10));
  const redO = ease(f, at(scene, 3, 0.5), 12);
  return (
    <>
      <Stage>
        {eq3 > 0 && <Beds cfg={EQ3} o={eq3} labels={['10/3', '10/3', '10/3']} labelSize={50} dim="10 m" dimO={1} />}
        {test > 0 && <Beds cfg={TEST} o={test} red={1} redO={redO} labels={['x', 'y', 'z']} dim="10 m" dimO={1} />}
        {test > 0 && <Cap x={gTest[1].cx} y={GY - gTest[1].h - 50} text="y > x ✗" color={C.red} size={50} o={redO * test} />}
        {test > 0 && <Cap x={gTest[0].cx} y={GY - gTest[0].h - 45} text="x = 4" color={C.ink} size={50} o={test} />}
        {mx > 0 && (
          <Beds cfg={cfgT} o={mx} dim="10 m" dimO={1} eq={[0, 1]} eqO={ease(f, at(scene, 4, 0.66), 10)} />
        )}
        {mx > 0 && <Cap x={gT[0].cx} y={GY - gT[0].h - 55} text="x ↓" color={C.primary} size={54} o={arrows} />}
        {mx > 0 && <Cap x={gT[1].cx} y={GY - gT[1].h - 55} text="y ↑" color={C.violet} size={54} o={arrows} />}
      </Stage>
      <Tape
        rows={[
          { start: at(scene, 1, 0.2), h: 160, tex: T`3\left(\dfrac{10}{3}\right)^2=\dfrac{100}{3}\approx33\neq40`, color: C.red, size: 52 },
          { start: at(scene, 2, 0.15), h: 84, tex: T`x=4:\quad y+z=6` },
          { start: at(scene, 2, 0.55), h: 84, tex: T`y^2+z^2=24` },
          { start: at(scene, 3, 0.08), h: 160, tex: T`yz=\dfrac{36-24}{2}=6` },
          { start: at(scene, 3, 0.3), h: 84, tex: T`y,z\text{ solve }t^2-6t+6=0`, size: 50 },
          { start: at(scene, 3, 0.55), h: 90, tex: T`y=3+\sqrt3>4`, color: C.red },
        ]}
      />
      <Pill x={160} y={330} color={C.primary} style={{ ...fadeUp(f, at(scene, 4, 0.7)), fontSize: 46 }}>
        at the bottom: x = y
      </Pill>
    </>
  );
};

const SolMinEq: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = ease(f, at(scene, 3, 0.05), 14) * (1 - ease(f, at(scene, 4, 0.0), 14));
  const good = 1 - ease(f, at(scene, 3, 0.05), 14) + ease(f, at(scene, 4, 0.0), 14) * ease(f, at(scene, 3, 0.05), 14);
  const gb = geo(BAD);
  const redO = ease(f, at(scene, 3, 0.4), 12);
  return (
    <>
      <Stage>
        <Beds cfg={MIN} o={Math.min(1, good)} dim="10 m" dimO={1} eq={[0, 1]} eqO={1} />
        {bad > 0 && <Beds cfg={BAD} o={bad} red={2} redO={redO} dim="10 m" dimO={1} />}
        {bad > 0 && <Cap x={gb[2].cx} y={GY - gb[2].h - 50} text="z > x ✗" color={C.red} size={52} o={redO * bad} />}
      </Stage>
      <Tape
        bottom={715}
        rows={[
          { start: at(scene, 0, 0.1), h: 90, tex: T`z=10-2x` },
          { start: at(scene, 0, 0.45), h: 100, tex: T`2x^2+(10-2x)^2=40` },
          { start: at(scene, 1, 0.1), h: 90, tex: T`6x^2-40x+60=0` },
          { start: at(scene, 1, 0.55), h: 90, tex: T`3x^2-20x+30=0` },
          { start: at(scene, 2, 0.1), h: 160, tex: T`x=\dfrac{20\pm\sqrt{400-360}}{6}=\dfrac{10\pm\sqrt{10}}{3}`, size: 52 },
          { start: at(scene, 3, 0.15), h: 160, tex: T`x=\dfrac{10-\sqrt{10}}{3}\Rightarrow z=\dfrac{10+2\sqrt{10}}{3}`, color: C.red, size: 50, strike: at(scene, 3, 0.75) },
          { start: at(scene, 4, 0.1), h: 160, tex: T`x_{\min}=\dfrac{10+\sqrt{10}}{3}\approx4.39`, box: true },
          { start: at(scene, 5, 0.1), h: 160, tex: T`\dfrac{10+2\sqrt{10}}{3}-\dfrac{10+\sqrt{10}}{3}=\dfrac{2\sqrt{10}-\sqrt{10}}{3}`, size: 44 },
          { start: at(scene, 6, 0.05), h: 160, tex: T`=\dfrac{\sqrt{10}}{3}`, box: true, size: 66 },
        ]}
      />
      <Chips x={PANEL_X + 20} y={735} oneRow onlyGood size={56} good={1} goodAt={at(scene, 6, 0.85)} />
      <Chime start={at(scene, 6, 0.85)} />
      {f < 0 && null}
    </>
  );
};

// ---------- Solution 2 ----------
const AX0 = 160;
const PXU = 150;
const px = (v: number) => AX0 + v * PXU;
const AVG = px(10 / 3); // 660
const Axis: React.FC<{ y: number; fulcrum?: boolean; o?: number }> = ({ y, fulcrum = true, o = 1 }) => (
  <g opacity={o}>
    <line x1={px(0)} y1={y} x2={px(6)} y2={y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
    {[0, 1, 2, 3, 4, 5, 6].map((v) => <line key={v} x1={px(v)} y1={y - 12} x2={px(v)} y2={y + 12} stroke={C.ink} strokeWidth={4} />)}
    {fulcrum && <polygon points={`${AVG},${y + 8} ${AVG - 26},${y + 52} ${AVG + 26},${y + 52}`} fill={C.violet} />}
  </g>
);
const Arrow: React.FC<{ x0: number; x1: number; y: number; color: string; p: number; label: string; lx: number; ly: number }> = ({ x0, x1, y, color, p, label, lx, ly }) => {
  if (p <= 0) return null;
  const xe = x0 + (x1 - x0) * p;
  const d = Math.sign(x1 - x0);
  return (
    <g opacity={Math.min(1, p * 2)}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
      {Math.abs(x1 - x0) > 20 && <polyline points={`${xe - d * 22},${y - 16} ${xe},${y} ${xe - d * 22},${y + 16}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      <Cap x={lx} y={ly} text={label} color={color} size={50} />
    </g>
  );
};

const SolShift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const AY = 345;
  const vals = NEU; // x, y, z positions on the line (never labelled with values)
  const dots = ease(f, at(scene, 1, 0.0), 12);
  const ar = (i: number) => ease(f, at(scene, 1, 0.1 + 0.2 * i), 16);
  return (
    <>
      <Stage>
        <Axis y={AY} />
        <Cap x={AVG} y={AY + 88} text="average 10/3" color={C.violet} size={48} o={ease(f, at(scene, 0, 0.5), 12)} />
        {vals.map((v, i) => (
          <g key={i} opacity={dots}>
            <circle cx={px(v)} cy={AY} r={20} fill={COL[i]} />
            <Cap x={px(v)} y={AY - 52} text={'xyz'[i]} color={COL[i]} size={52} />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <line key={i} x1={px(vals[i])} y1={AY - 22} x2={px(vals[i])} y2={[175, 225, 175][i]} stroke={C.line} strokeWidth={4} strokeDasharray="8 8" opacity={ar(i)} />
        ))}
        <Arrow x0={AVG} x1={px(vals[0])} y={175} color={C.primary} p={ar(0)} label="a" lx={px(vals[0]) + 38} ly={175} />
        <Arrow x0={AVG} x1={px(vals[1])} y={225} color={C.violet} p={ar(1)} label="b" lx={px(vals[1]) + 38} ly={225} />
        <Arrow x0={AVG} x1={px(vals[2])} y={175} color={C.amber} p={ar(2)} label="c" lx={px(vals[2]) - 38} ly={175} />
      </Stage>
      <Pill x={1130} y={190} color={C.primary} style={{ ...fadeUp(f, at(scene, 1, 0.7)), fontSize: 46 }}>
        a + b + c = 0
      </Pill>
      <Tape
        x={160}
        top={485}
        bottom={850}
        rows={[
          { start: at(scene, 2, 0.05), h: 150, at: 0, fadeOut: at(scene, 3, 0.05), tex: T`\left(\dfrac{10}{3}+a\right)^2=\dfrac{100}{9}+\dfrac{20}{3}a+a^2`, size: 50 },
          { start: at(scene, 2, 0.35), h: 150, at: 160, fadeOut: at(scene, 3, 0.05), tex: T`\dfrac{100}{3}+\dfrac{20}{3}(a+b+c)+a^2+b^2+c^2=40`, size: 50, tex2At: at(scene, 2, 0.7), tex2: T`\dfrac{100}{3}+{\color{#ef4343}\cancel{\dfrac{20}{3}(a+b+c)}}+a^2+b^2+c^2=40` },
          { start: at(scene, 3, 0.1), h: 150, at: 0, tex: T`a^2+b^2+c^2=40-\dfrac{100}{3}=\dfrac{20}{3}`, size: 52, box: true },
        ]}
      />
    </>
  );
};

const Dot: React.FC<{ x: number; y: number; color: string; o?: number }> = ({ x, y, color, o = 1 }) => <circle cx={x} cy={y} r={20} fill={color} opacity={o} stroke={C.bg} strokeWidth={4} />;

const SolPatterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (R10 / 3) * PXU; // ≈ 158 px
  const topY = 255;
  const botY = 405;
  const top = ease(f, at(scene, 0, 0.1), 14);
  const bot = ease(f, at(scene, 1, 0.1), 14);
  const gap = ease(f, at(scene, 4, 0.2), 16);
  const gx0 = AVG + t;
  const gx1 = AVG + 2 * t;
  const brY = 525;
  return (
    <>
      <Stage>
        <Axis y={topY} o={top} />
        <Axis y={botY} o={bot} />
        <g opacity={top}>
          <Dot x={AVG + 2 * t} y={topY} color={C.primary} />
          <Dot x={AVG - t} y={topY} color={C.violet} />
          <Dot x={AVG - t} y={topY - 44} color={C.amber} />
          <Cap x={AVG + 2 * t} y={topY + 80} text="2t" size={46} color={C.primary} />
          <Cap x={AVG - t} y={topY + 80} text="−t" size={46} color={C.violet} />
          <Cap x={AVG} y={topY + 80} text="10/3" size={48} color={C.muted} />
        </g>
        <g opacity={bot}>
          <Dot x={AVG + t} y={botY} color={C.primary} />
          <Dot x={AVG + t} y={botY - 44} color={C.violet} />
          <Dot x={AVG - 2 * t} y={botY} color={C.amber} />
          <Cap x={AVG + t} y={botY + 80} text="t" size={46} color={C.primary} />
          <Cap x={AVG - 2 * t} y={botY + 80} text="−2t" size={46} color={C.amber} />
          <Cap x={AVG} y={botY + 80} text="10/3" size={48} color={C.muted} />
        </g>
        {gap > 0 && (
          <g opacity={gap}>
            <line x1={gx1} y1={topY + 20} x2={gx1} y2={brY - 10} stroke={C.primary} strokeWidth={4} strokeDasharray="8 8" />
            <line x1={gx0} y1={botY + 20} x2={gx0} y2={brY - 10} stroke={C.primary} strokeWidth={4} strokeDasharray="8 8" />
            <path d={`M${gx0} ${brY} V${brY + 16} H${gx1} V${brY}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
            <Cap x={gx1 + 24} y={brY + 14} text="gap = t" size={48} color={C.ink} anchor="start" />
            <Cap x={gx1} y={topY - 70} text="x max" size={48} color={C.primary} />
            <Cap x={gx0} y={botY - 100} text="x min" size={48} color={C.primary} />
          </g>
        )}
      </Stage>
      <Text x={1110} y={topY - 36} w={700} size={44} color={C.primary} style={fadeUp(f, at(scene, 0, 0.2))}>top: b = c</Text>
      <Text x={1110} y={botY - 36} w={700} size={44} color={C.violet} style={fadeUp(f, at(scene, 1, 0.2))}>bottom: a = b</Text>
      <Tape
        x={160}
        top={560}
        bottom={850}
        rows={[
          { start: at(scene, 2, 0.1), h: 84, tex: T`4t^2+t^2+t^2={\color{#0cc281}6t^2}`, fadeOut: at(scene, 3, 0.05) },
          { start: at(scene, 2, 0.45), h: 84, tex: T`t^2+t^2+4t^2={\color{#0cc281}6t^2}`, fadeOut: at(scene, 3, 0.05) },
          { start: at(scene, 3, 0.1), h: 160, at: 0, size: 52, tex: T`6t^2=\dfrac{20}{3}\Rightarrow t^2=\dfrac{10}{9}` },
          { start: at(scene, 3, 0.55), h: 120, at: 160, size: 48, tex: T`t=\dfrac{\sqrt{10}}{3}`, box: true },
        ].map((r, i) => (i >= 2 ? { ...r } : r))}
      />
      <div style={{ position: 'absolute', left: 1100, top: 610, width: 780, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', borderLeft: `10px solid ${C.primary}`, ...fadeUp(f, at(scene, 5, 0.55)) }}>
        Fixed sum? Measure from the average.
      </div>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ y: number; start: number; letter: string; tex: string; note?: string; noteTex?: string; noteAt?: number }> = ({ y, start, letter, tex, note, noteTex, noteAt }) => {
  const f = useCurrentFrame();
  const n = noteAt === undefined ? 0 : ease(f, noteAt, 12);
  return (
    <div style={{ position: 'absolute', left: 170, top: y, width: 1700, height: 138, background: '#fff', borderRadius: 26, borderLeft: `12px solid ${C.red}`, boxShadow: '0 4px 18px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <Tex tex={tex} size={52} />
      {(note || noteTex) && (
        <div style={{ opacity: n, color: C.red, fontSize: 44, fontWeight: 800, marginLeft: 12 }}>
          {noteTex ? <Tex tex={noteTex} size={48} color={C.red} /> : note}
        </div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <Trap y={125} letter="C" start={at(scene, 0, 0.35)} tex={T`\dfrac{10+2\sqrt{10}}{3}-\dfrac{10}{3}=\dfrac{2\sqrt{10}}{3}`} noteTex={T`3\left(\dfrac{10}{3}\right)^2=\dfrac{100}{3}\neq40`} noteAt={at(scene, 1, 0.2)} />
    <Trap y={285} letter="D" start={at(scene, 2, 0.15)} tex={T`\dfrac{10+2\sqrt{10}}{3}-\dfrac{10-\sqrt{10}}{3}=\sqrt{10}`} note="z beats x" noteAt={at(scene, 2, 0.7)} />
    <Trap y={445} letter="E" start={at(scene, 3, 0.2)} tex={T`\dfrac{10+2\sqrt{10}}{3}-\dfrac{10-2\sqrt{10}}{3}=\dfrac{4\sqrt{10}}{3}`} noteTex={T`\approx1.23<10/3`} noteAt={at(scene, 4, 0.15)} />
    <Trap y={605} letter="A" start={at(scene, 5, 0.1)} tex={T`\dfrac{\sqrt{10}}{6}=\dfrac12\cdot\dfrac{\sqrt{10}}{3}`} note="half the gap" noteAt={at(scene, 5, 0.4)} />
  </>
);

// ---------- variant ----------
const VCard: React.FC<{ scene: Scene; read: boolean }> = ({ scene, read }) => {
  const r = (i: number, t: number) => (read ? at(scene, i, t) : -100);
  return (
    <>
      <Panel h={470} />
      <Row y={140} start={r(1, 0.1)} tex={INEQ} size={64} />
      <Row y={238} start={r(0, 0.45)} tex={T`x+y+z=9`} size={56} />
      <Row y={334} start={r(0, 0.6)} tex={T`x^2+y^2+z^2=33`} size={56} />
      <Row y={432} start={r(1, 0.5)} tex={GOAL} size={56} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={330} w={700} size={96} weight={900} color={C.primary} style={fadeUp(f, 4)}>Your turn!</Text>
      <Text x={100} y={470} w={700} size={50} weight={800} color={C.muted} style={fadeUp(f, 14)}>sum 9 · squares 33</Text>
      <VCard scene={scene} read />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} read={false} />
    <Countdown scene={scene} seconds={5} x={430} y={520} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 1, 0.3), 16);
  const b = ease(f, at(scene, 2, 0.0), 16);
  const lab3 = ['3', '3', '3'];
  return (
    <>
      <Stage>
        <Beds cfg={V3} o={1 - a} labels={lab3} dim="9 m" dimO={1} />
        {a > 0 && <Beds cfg={VMAX} o={a * (1 - b)} labels={['5', '2', '2']} dim="9 m" dimO={1} eq={[1, 2]} eqO={1} />}
        {b > 0 && <Beds cfg={VMIN} o={b} labels={['4', '4', '1']} dim="9 m" dimO={1} eq={[0, 1]} eqO={1} />}
      </Stage>
      <Tape
        rows={[
          { start: at(scene, 0, 0.1), h: 160, tex: T`\text{average}=\dfrac{9}{3}=3` },
          { start: at(scene, 0, 0.4), h: 84, tex: T`3\cdot3^2=27` },
          { start: at(scene, 0, 0.7), h: 84, tex: T`33-27=6` },
          { start: at(scene, 1, 0.08), h: 84, tex: T`6t^2=6\Rightarrow t=1` },
          { start: at(scene, 1, 0.45), h: 90, tex: T`x_{\max}=3+2\cdot1=5` },
          { start: at(scene, 2, 0.05), h: 90, tex: T`x_{\min}=3+1=4` },
          { start: at(scene, 2, 0.6), h: 130, tex: T`5-4=1`, box: true, size: 66 },
        ]}
      />
      <Chime start={at(scene, 2, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 48;
  const gy = 650;
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 130, width: 1400, background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        Sum and squares fixed: <span style={{ color: C.primary }}>x hits its limits when two numbers are equal</span>
      </div>
      <Stage>
        <Beds cfg={MAX} k={k} ox={240} gy={gy} labels={['x', 'y', 'z']} labelSize={48} o={ease(f, at(scene, 1, 0.05), 14)} eq={[1, 2]} eqO={ease(f, at(scene, 1, 0.3), 10)} />
        <Beds cfg={MIN} k={k} ox={1100} gy={gy} labels={['x', 'y', 'z']} labelSize={48} o={ease(f, at(scene, 1, 0.45), 14)} eq={[0, 1]} eqO={ease(f, at(scene, 1, 0.7), 10)} />
        <Cap x={240 + 240} y={gy + 70} text="max x: y = z" color={C.primary} size={52} o={ease(f, at(scene, 1, 0.25), 10)} />
        <Cap x={1100 + 240} y={gy + 70} text="min x: x = y" color={C.violet} size={52} o={ease(f, at(scene, 1, 0.65), 10)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-max': SolMax,
  'sol1-max-eq': SolMaxEq,
  'sol1-min': SolMin,
  'sol1-min-eq': SolMinEq,
  'sol2-shift': SolShift,
  'sol2-patterns': SolPatterns,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the neutral beds, no answer.
export const Thumb: React.FC = () => {
  const k = 62;
  const ox = 30;
  const gy = 520;
  const g = geo(NEU, k, ox);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>√10?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Beds cfg={NEU} k={k} ox={ox} gy={gy} labelSize={60} dim="10" dimO={1} />
        <text x={ox + 5 * k} y={90} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" dominantBaseline="central">area 40</text>
        <text x={g[0].cx} y={gy - g[0].h - 50} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
