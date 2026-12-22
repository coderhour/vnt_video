import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-mirror-polynomial-at-3';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- maths (same formulas as verify.py) ----------
const Pf = (x: number) => x ** 4 / 10 - (6 * x ** 2) / 10 + 1;
const Df = (x: number) => 1 / (x * x + 1);
const GREY = '#a3a9b8';
const RED = C.red;
const redTex = (t: string) => `{\\color{#ef4343}{${t}}}`;
const grnTex = (t: string) => `{\\color{#21c45d}{${t}}}`;

type Box = { x: number; y: number; w: number; h: number };
const BOX: Box = { x: 60, y: 120, w: 1020, h: 620 };

type GP = {
  id?: string;
  box?: Box;
  xr?: [number, number];
  yr?: [number, number];
  reveal?: number; // frame the y-axis zooms out
  ext?: number; // frame the purple curve extends to x = 3 and the 37/10 dot lands
  purple?: number; // frame the purple curve (|x| <= 2) draws
  pulses?: number[];
  tag?: number; // red 1/10 dot
  guide?: number; // dotted guide at x = 3 + "P(3) = ?"
  mirror?: number;
  pairs?: number;
  labels?: boolean;
  ticks?: boolean;
  curveLabel?: boolean;
  endLabels?: boolean; // 1/10 and 37/10 labels (mini graph)
  dotR?: number;
  opacity?: number;
  cross?: number;
};

const pulseAt = (f: number, a: number, dur = 18) => ((f - a) / dur > 0 && (f - a) / dur < 1 ? Math.sin((Math.PI * (f - a)) / dur) : 0);

const DOTS: [number, number][] = [[-2, 0.2], [-1, 0.5], [0, 1], [1, 0.5], [2, 0.2]];
const DOT_TEX = ['\\dfrac{1}{5}', '\\dfrac{1}{2}', '1', '\\dfrac{1}{2}', '\\dfrac{1}{5}'];

const Graph: React.FC<GP> = ({ id = 'g', box = BOX, xr = [-2.6, 3.4], yr = [-0.15, 1.25], reveal, ext, purple, pulses, tag, guide, mirror, pairs, labels = true, ticks = true, curveLabel = false, endLabels = false, dotR = 15, opacity = 1, cross }) => {
  const f = useCurrentFrame();
  const t = reveal === undefined ? 0 : ease(f, reveal, 45);
  const ymin = yr[0] + (-0.2 - yr[0]) * t;
  const ymax = yr[1] + (4.2 - yr[1]) * t;
  const GX = (x: number) => box.x + ((x - xr[0]) / (xr[1] - xr[0])) * box.w;
  const GY = (y: number) => box.y + box.h - ((y - ymin) / (ymax - ymin)) * box.h;
  const path = (fn: (x: number) => number, a: number, b: number, step = 0.04) => {
    const n = Math.ceil((b - a) / step);
    return Array.from({ length: n + 1 }, (_, i) => {
      const x = a + ((b - a) * i) / n;
      return `${i ? 'L' : 'M'} ${GX(x).toFixed(1)} ${GY(fn(x)).toFixed(1)}`;
    }).join(' ');
  };
  const lab = labels ? 1 - ease(f, reveal ?? 1e9, 18) : 0;
  const pP = purple === undefined ? 0 : ease(f, purple, 45);
  const pE = ext === undefined ? 0 : ease(f, ext, 36);
  const redDot = tag === undefined ? 0 : pop(f, tag);
  const guideO = guide === undefined ? 0 : ease(f, guide, 12);
  const qO = guideO * (1 - ease(f, ext ?? 1e9, 12));
  const topY = (3.7);
  const landed = ext === undefined ? 0 : pop(f, ext + 36);
  const mx = mirror === undefined ? 0 : ease(f, mirror, 18);
  const px = pairs === undefined ? 0 : ease(f, pairs, 18);
  const crossO = cross === undefined ? 0 : ease(f, cross, 10);
  const xs = [-2, -1, 0, 1, 2, 3].filter((x) => x >= xr[0] && x <= xr[1]);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity }}>
      <Stage>
        <defs>
          <clipPath id={`clip-${id}`}><rect x={box.x} y={box.y} width={box.w} height={box.h} /></clipPath>
        </defs>
        {ticks && xs.map((x) => (
          <g key={x}>
            <line x1={GX(x)} y1={box.y} x2={GX(x)} y2={box.y + box.h} stroke={C.line} strokeWidth={3} />
            <text x={GX(x)} y={box.y + box.h + 48} fill={C.muted} fontFamily={NUNITO} fontWeight={800} fontSize={48} textAnchor="middle">{x < 0 ? `−${-x}` : x}</text>
          </g>
        ))}
        <line x1={box.x} y1={GY(0)} x2={box.x + box.w} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
        <line x1={box.x} y1={box.y} x2={box.x} y2={box.y + box.h} stroke={C.muted} strokeWidth={4} />
        <g clipPath={`url(#clip-${id})`}>
          <path d={path(Df, xr[0], xr[1])} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="16 12" strokeLinecap="round" />
          {pP > 0 && <path d={path(Pf, -2, 2, 0.03)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pP} />}
          {pE > 0 && <path d={path(Pf, 2, 3, 0.02)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pE} />}
        </g>
        {mx > 0 && <line x1={GX(0)} y1={box.y} x2={GX(0)} y2={box.y + box.h * mx} stroke={C.violet} strokeWidth={6} strokeDasharray="14 12" strokeLinecap="round" />}
        {px > 0 && (
          <g opacity={px}>
            <line x1={GX(-2)} y1={GY(0.2)} x2={GX(2)} y2={GY(0.2)} stroke={C.amber} strokeWidth={6} strokeDasharray="3 12" strokeLinecap="round" />
            <line x1={GX(-1)} y1={GY(0.5)} x2={GX(1)} y2={GY(0.5)} stroke={C.blue} strokeWidth={6} strokeDasharray="3 12" strokeLinecap="round" />
          </g>
        )}
        {guideO > 0 && <line x1={GX(3)} y1={box.y + 70} x2={GX(3)} y2={box.y + box.h} stroke={C.violet} strokeWidth={5} strokeDasharray="4 14" strokeLinecap="round" opacity={0.6 * guideO} />}
        {redDot > 0 && <circle cx={GX(3)} cy={GY(0.1)} r={dotR * redDot} fill={RED} stroke="#fff" strokeWidth={4} />}
        {crossO > 0 && (
          <path d={`M ${GX(3) - 26} ${GY(0.1) - 26} L ${GX(3) + 26} ${GY(0.1) + 26} M ${GX(3) + 26} ${GY(0.1) - 26} L ${GX(3) - 26} ${GY(0.1) + 26}`} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={crossO} />
        )}
        {DOTS.map(([x, y], i) => {
          const pu = pulses ? pulseAt(f, pulses[i]) : 0;
          return (
            <g key={i}>
              {pu > 0 && <circle cx={GX(x)} cy={GY(y)} r={dotR + 8 + 30 * pu} fill="none" stroke={C.primary} strokeWidth={7} opacity={1 - pu * 0.5} />}
              <circle cx={GX(x)} cy={GY(y)} r={dotR + 8 * pu} fill={C.primary} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
        {landed > 0 && <circle cx={GX(3)} cy={GY(topY)} r={(dotR + 3) * landed} fill={C.green} stroke="#fff" strokeWidth={4} />}
      </Stage>
      {lab > 0 && DOTS.map(([x, y], i) => {
        const outward = x < 0 ? 'l' : x > 0 ? 'r' : 'c';
        const style: React.CSSProperties = outward === 'l'
          ? { left: GX(x) - 14, top: GY(y) - 86, transform: 'translateX(-100%)' }
          : outward === 'r' ? { left: GX(x) + 14, top: GY(y) - 86 } : { left: GX(x) + 24, top: GY(y) - 70 };
        return <div key={i} style={{ position: 'absolute', whiteSpace: 'nowrap', opacity: lab, ...style }}><Tex tex={DOT_TEX[i]} size={48} color="#0a9a66" /></div>;
      })}
      {curveLabel && lab > 0 && (
        <div style={{ position: 'absolute', left: GX(-2.5), top: GY(0.93), whiteSpace: 'nowrap', opacity: lab }}>
          <Tex tex="\dfrac{1}{x^2+1}" size={48} color="#8a91a0" />
        </div>
      )}
      {mx > 0.6 && <div style={{ position: 'absolute', right: 1920 - (GX(0) - 16), top: box.y + 6, fontSize: 48, fontWeight: 800, color: C.violet, opacity: (mx - 0.6) / 0.4 }}>mirror</div>}
      {(tag !== undefined || endLabels) && redDot > 0.5 && (
        <div style={{ position: 'absolute', left: endLabels ? GX(3) + 14 : GX(3) - 56, top: GY(0.1) - 150, whiteSpace: 'nowrap', opacity: ease(f, tag ?? 0, 10) }}>
          <Tex tex="\dfrac{1}{10}" size={endLabels ? 52 : 52} color={RED} />
        </div>
      )}
      {qO > 0 && (
        <div style={{ position: 'absolute', right: 1920 - (GX(3) + 40), top: box.y + 6, fontSize: 52, fontWeight: 900, color: C.violet, opacity: qO, whiteSpace: 'nowrap' }}>P(3) = ?</div>
      )}
      {landed > 0.4 && (
        <div style={{ position: 'absolute', right: 1920 - (GX(3) - (endLabels ? 100 : 26)), top: GY(topY) - 40, whiteSpace: 'nowrap', opacity: landed }}>
          <Tex tex="\dfrac{37}{10}" size={56} color={C.green} />
        </div>
      )}
    </div>
  );
};

// ---------- helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 120, size = 52, color = C.ink, out, center = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x, y, w, h, start, color = C.green, out }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10)) }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, start, color = C.ink, border = C.line, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, border: `5px solid ${border}`, borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// a row of maths pieces with per-piece colour, dimming, strike and crossfade
type Pc = { tex: string; s?: number; col?: string; colAt?: number; col2?: string; dim?: number; strike?: number; tex2?: string; swap?: number; w?: number };
const Pieces: React.FC<{ x?: number; y: number; size?: number; pcs: Pc[]; start: number; out?: number }> = ({ x = 120, y, size = 56, pcs, start, out }) => {
  const f = useCurrentFrame();
  const ro = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (ro <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ro }}>
      {pcs.map((p, i) => {
        const o = (p.s === undefined ? 1 : ease(f, p.s, 12)) * (p.dim === undefined ? 1 : 1 - 0.88 * ease(f, p.dim, 12));
        const col = p.colAt !== undefined && f >= p.colAt ? p.col2 ?? C.ink : p.col ?? C.ink;
        const sw = p.swap === undefined ? 0 : ease(f, p.swap, 12);
        const st = p.strike === undefined ? 0 : ease(f, p.strike, 14);
        return (
          <div key={i} style={{ position: 'relative', display: 'inline-grid', opacity: o, minWidth: p.w }}>
            <div style={{ gridArea: '1/1', opacity: 1 - sw }}><Tex tex={p.tex} size={size} color={col} /></div>
            {p.tex2 && <div style={{ gridArea: '1/1', opacity: sw }}><Tex tex={p.tex2} size={size} color={C.green} /></div>}
            {st > 0 && <div style={{ position: 'absolute', left: -4, top: '50%', height: 9, width: `${st * 100}%`, background: RED, borderRadius: 5, marginTop: -4 }} />}
          </div>
        );
      })}
    </div>
  );
};

// factor columns with a label under each factor
const Factors: React.FC<{ x: number; y: number; size?: number; lead: string; start: number; cols: { tex: string; under: string; s: number; color?: string }[] }> = ({ x, y, size = 60, lead, start, cols }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', whiteSpace: 'nowrap', opacity: ease(f, start, 12) }}>
      <div style={{ marginRight: 14 }}><Tex tex={lead} size={size} /></div>
      {cols.map((c, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: 14 }}>
          <Tex tex={c.tex} size={size} />
          <div style={{ opacity: ease(f, c.s, 12), transform: `translateY(${(1 - ease(f, c.s, 12)) * -14}px)`, marginTop: 4, fontSize: 52, fontWeight: 900, color: c.color ?? C.red }}>
            <span style={{ fontSize: 34, marginRight: 8 }}>▲</span><Tex tex={c.under} size={52} color={c.color ?? C.red} />
          </div>
        </div>
      ))}
    </div>
  );
};

const Marker: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: 60, height: 60, borderRadius: 30, background: C.violet, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start) }}>{n}</div>;
};

const CHOICES = ['\\dfrac{37}{10}', '\\dfrac{19}{5}', '\\dfrac{39}{10}', '\\dfrac{37}{9}', '\\dfrac{23}{5}'];
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; w?: number; h?: number }> = ({ i, x, y, start, w = 240, h = 130 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '0 20px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={48} />
    </div>
  );
};

const QROWS = ['P(x)\\text{ has degree} \\le 4', 'P(k) = \\dfrac{1}{k^2+1}', 'k = -2, -1, 0, 1, 2', 'P(3) = \\,?'];
const QCard: React.FC<{ x: number; y: number; w: number; rows: string[]; starts: number[]; size?: number; hl?: [number, number][] }> = ({ x, y, w, rows, starts, size = 48, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '12px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', minHeight: size * 1.5, display: 'flex', alignItems: 'center', margin: '0 -20px', padding: '0 20px', borderRadius: 16, background: hl && f >= hl[i][0] && f < hl[i][1] ? C.violetSoft : 'transparent', ...fadeUp(f, starts[i]) }}>
          <Tex tex={r} size={size} color={i === rows.length - 1 ? C.violet : C.ink} />
        </div>
      ))}
    </div>
  );
};

const PX = 1130; // right panel x

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 0, 0.0), 16);
  const gx = BOX.x + ((3 + 2.6) / 6) * BOX.w;
  const struck = ease(f, at(scene, 1, 0.55), 14);
  return (
    <>
      <Graph id="intro" tag={at(scene, 0, 0.62)} guide={at(scene, 1, 0.5)} curveLabel />
      {drop > 0 && drop < 1.01 && (
        <div style={{ position: 'absolute', left: gx - 40, top: 40 + drop * 640, width: 80, height: 80, borderRadius: 40, background: C.violet, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ease(f, at(scene, 0, 0.5), 10) }}>3</div>
      )}
      <div style={{ position: 'absolute', left: PX, top: 100, width: 750, height: 200, boxSizing: 'border-box', background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', paddingLeft: 36, ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <Tex tex={`\\dfrac{1}{3^2+1}=${redTex('\\dfrac{1}{10}')}`} size={72} />
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <ChoiceChip key={i} i={i} x={PX + (i % 3) * 255} y={350 + Math.floor(i / 3) * 140} start={at(scene, 1, 0.1 + i * 0.07)} />
      ))}
      <div style={{ position: 'absolute', left: PX, top: 640, width: 240, height: 130, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at(scene, 1, 0.4), 10) }}>
        <Tex tex="\dfrac{1}{10}" size={52} color={RED} />
        <div style={{ position: 'absolute', left: 16, right: 16, top: '50%', height: 9, marginTop: -4, background: RED, borderRadius: 5, transformOrigin: 'left', transform: `scaleX(${struck})` }} />
      </div>
      <Text x={PX + 270} y={675} w={420} size={44} weight={800} color={RED} style={fadeUp(f, at(scene, 1, 0.6))}>not a choice</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const s0 = at(scene, 0, 0);
  return (
    <>
      <Graph id="q" tag={-100} guide={-100} curveLabel />
      <QCard x={PX} y={90} w={750} rows={QROWS} starts={[-100, -100, -100, -100]} hl={[[s0, at(scene, 1, 0)], [at(scene, 1, 0), at(scene, 1, 0.55)], [at(scene, 1, 0.55), at(scene, 2, 0)], [at(scene, 2, 0), at(scene, 3, 0)]]} />
      {[0, 1, 2].map((i) => <ChoiceChip key={i} i={i} x={PX + i * 255} y={480} start={at(scene, 3, 0.15 + i * 0.25)} />)}
      {[3, 4].map((i) => <ChoiceChip key={i} i={i} x={PX + (i - 3) * 255} y={620} start={at(scene, 4, 0.1 + (i - 3) * 0.3)} />)}
    </>
  );
};

const TABLE_X = 1135;
const colX = (i: number) => TABLE_X + 110 + i * 125 + 62;
const KS = [-2, -1, 0, 1, 2];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Graph id="asked" tag={-100} guide={-100} curveLabel pulses={[0, 1, 2, 3, 4].map((i) => at(scene, 0, 0.35 + i * 0.1))} />
      <Eq x={PX} y={110} start={at(scene, 0, 0.1)} size={60} color={C.violet} tex="P(k)=\dfrac{1}{k^2+1}" />
      <Table scene={scene} line={1} />
    </>
  );
};

const Table: React.FC<{ scene: Scene; line: number; arcs?: number; first?: number }> = ({ scene, line, arcs, first = 0.1 }) => {
  const f = useCurrentFrame();
  const vals = ['\\dfrac{1}{5}', '\\dfrac{1}{2}', '1', '\\dfrac{1}{2}', '\\dfrac{1}{5}'];
  const cols = [C.amber, C.blue, C.primary, C.blue, C.amber];
  const ar = arcs === undefined ? 0 : ease(f, arcs, 20);
  return (
    <>
      <div style={{ position: 'absolute', left: TABLE_X, top: 330, fontSize: 52, fontWeight: 800, color: C.muted, ...fadeUp(f, at(scene, line, 0)) }}>k</div>
      <div style={{ position: 'absolute', left: TABLE_X, top: 440, fontSize: 52, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, line, 0)) }}>P(k)</div>
      {KS.map((k, i) => (
        <div key={i} style={{ position: 'absolute', left: colX(i) - 60, width: 120, textAlign: 'center', top: 322, fontSize: 56, fontWeight: 800, ...fadeUp(f, at(scene, line, first + i * 0.12)) }}>{k < 0 ? `−${-k}` : k}</div>
      ))}
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: colX(i) - 60, width: 120, display: 'flex', justifyContent: 'center', top: 420, ...fadeUp(f, at(scene, line, first + 0.06 + i * 0.12)) }}>
          <Tex tex={v} size={56} color={ar > 0.5 ? (cols[i] === C.amber ? '#c47d00' : cols[i] === C.blue ? C.blue : '#0a9a66') : '#0a9a66'} />
        </div>
      ))}
      {ar > 0 && (
        <Stage>
          <path d={`M ${colX(0)} 560 Q ${(colX(0) + colX(4)) / 2} 710 ${colX(4)} 560`} fill="none" stroke={C.amber} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} />
          <path d={`M ${colX(1)} 560 Q ${(colX(1) + colX(3)) / 2} 640 ${colX(3)} 560`} fill="none" stroke={C.blue} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ar} />
        </Stage>
      )}
    </>
  );
};

const makePause = (hint?: string, variant = false): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <QCard x={80} y={110} w={1100} size={56} rows={VROWS} starts={[0, 0, 0, 0]} />
      ) : (
        <>
          <QCard x={80} y={90} w={1100} size={52} rows={QROWS} starts={[0, 0, 0, 0]} />
          {[0, 1, 2, 3, 4].map((i) => <ChoiceChip key={i} i={i} x={80 + (i % 3) * 370} y={510 + Math.floor(i / 3) * 140} start={0} w={350} h={130} />)}
        </>
      )}
      {hint && (
        <div style={{ position: 'absolute', left: 80, top: 640, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, color: C.violet, ...fadeUp(f, 20) }}>
          {hint}
        </div>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const VROWS = ['P(x)\\text{ has degree} \\le 4', 'P(k) = \\dfrac{1}{k^2+2}', 'k = -2, -1, 0, 1, 2', 'P(3) = \\,?'];

// ---- solution 1 ----
const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gOp = 1 - ease(f, at(scene, 1, 0) - 4, 14);
  const c4 = at(scene, 4, 0.2);
  const c5 = at(scene, 5, 0.3);
  const ev = (tex: string, at_: number): Pc => ({ tex, col: C.ink, colAt: at_, col2: '#0a9a66' });
  const od = (tex: string, at_: number): Pc => ({ tex, col: C.ink, colAt: at_, col2: RED });
  const q6 = at(scene, 6, 0.65);
  return (
    <>
      {gOp > 0 && (
        <div style={{ opacity: gOp }}>
          <Graph id="mir" tag={-100} guide={-100} mirror={at(scene, 0, 0.15)} pairs={at(scene, 0, 0.5)} curveLabel />
          <Table scene={scene} line={0} arcs={at(scene, 0, 0.55)} first={-2} />
        </div>
      )}
      {/* A: general P */}
      <Pieces y={115} size={62} start={at(scene, 1, 0.45)} pcs={[
        { tex: 'P(x)=\\;', s: at(scene, 1, 0.45) },
        { tex: 'px^4', s: at(scene, 1, 0.5) },
        { tex: '{}+qx^3', s: at(scene, 1, 0.58), strike: q6 },
        { tex: '{}+rx^2', s: at(scene, 1, 0.66) },
        { tex: '{}+sx', s: at(scene, 1, 0.74), strike: q6 + 10 },
        { tex: '{}+\\square', s: at(scene, 1, 0.8), tex2: '{}+1', swap: at(scene, 2, 0.78) },
      ]} />
      {/* B: x = 0 */}
      <Pieces y={240} size={56} start={at(scene, 2, 0.1)} out={at(scene, 3, 0)} pcs={[
        { tex: 'P(0)=\\;', w: 210 },
        { tex: 'p\\cdot0^4', dim: at(scene, 2, 0.35) },
        { tex: '{}+q\\cdot0^3', dim: at(scene, 2, 0.42) },
        { tex: '{}+r\\cdot0^2', dim: at(scene, 2, 0.49) },
        { tex: '{}+s\\cdot0', dim: at(scene, 2, 0.56) },
        { tex: '{}+\\square', tex2: '{}+1', swap: at(scene, 2, 0.78) },
      ]} />
      <Eq x={1300} y={240} start={at(scene, 2, 0.8)} out={at(scene, 3, 0)} size={60} color={C.green} tex="=1" />
      {/* C: P(1) and P(-1) */}
      <Pieces y={240} size={56} start={at(scene, 3, 0.1)} out={at(scene, 5, 0)} pcs={[
        { tex: 'P(1)=\\;', w: 210 }, ev('p', c4), od('{}+q', c4), ev('{}+r', c4), od('{}+s', c4), ev('{}+1', c4),
      ]} />
      <Pieces y={345} size={56} start={at(scene, 3, 0.3)} out={at(scene, 5, 0)} pcs={[
        { tex: 'P(-1)=\\;', w: 210 }, ev('p', c4), od('{}-q', c4), ev('{}+r', c4), od('{}-s', c4), ev('{}+1', c4),
      ]} />
      <Eq x={960} y={265} start={at(scene, 3, 0.6)} out={at(scene, 5, 0)} size={56} color={C.muted} tex="\Bigg\}\;=\dfrac{1}{2}" />
      <Eq y={500} start={at(scene, 4, 0.45)} out={at(scene, 5, 0)} size={56} tex="P(1)-P(-1) = 2q+2s = 0" />
      <Eq y={615} start={at(scene, 4, 0.8)} out={at(scene, 5, 0)} size={64} color={C.violet} tex="q+s=0" />
      <Boxed x={100} y={600} w={370} h={105} start={at(scene, 4, 0.85)} out={at(scene, 5, 0)} color={C.violet} />
      {/* E: P(2), P(-2) */}
      <Pieces y={240} size={56} start={at(scene, 5, 0.05)} out={at(scene, 6, 0)} pcs={[
        { tex: 'P(2)=\\;', w: 210 }, ev('16p', c5), od('{}+8q', c5), ev('{}+4r', c5), od('{}+2s', c5), ev('{}+1', c5),
      ]} />
      <Pieces y={345} size={56} start={at(scene, 5, 0.2)} out={at(scene, 6, 0)} pcs={[
        { tex: 'P(-2)=\\;', w: 210 }, ev('16p', c5), od('{}-8q', c5), ev('{}+4r', c5), od('{}-2s', c5), ev('{}+1', c5),
      ]} />
      <Eq x={1180} y={265} start={at(scene, 5, 0.3)} out={at(scene, 6, 0)} size={56} color={C.muted} tex="\Bigg\}\;=\dfrac{1}{5}" />
      <Eq y={500} start={at(scene, 5, 0.55)} out={at(scene, 6, 0)} size={56} tex="P(2)-P(-2) = 16q+4s = 0" />
      <Eq y={615} start={at(scene, 5, 0.82)} out={at(scene, 6, 0)} size={64} color={C.violet} tex="8q+2s=0" />
      <Boxed x={100} y={600} w={430} h={105} start={at(scene, 5, 0.85)} out={at(scene, 6, 0)} color={C.violet} />
      {/* G: solve */}
      <Eq y={250} start={at(scene, 6, 0.1)} size={60} tex="s=-q \;\Rightarrow\; 8q-2q = 6q = 0" />
      <Eq y={370} start={at(scene, 6, 0.5)} size={64} color={C.green} tex="q=0,\;\; s=0" />
      {/* H: result */}
      <Eq y={600} start={at(scene, 7, 0.25)} size={76} color={C.green} tex="P(x)=px^4+rx^2+1" />
      <Boxed x={100} y={580} w={950} h={125} start={at(scene, 7, 0.5)} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  return (
    <>
      <Eq y={115} start={at(scene, 0, 0.25)} size={52} tex="x=1:\;\; p+r+1=\dfrac{1}{2}" />
      <Eq y={245} start={at(scene, 0, 0.65)} size={56} color={C.violet} tex="p+r=-\dfrac{1}{2}" />
      <Marker x={560} y={262} n={1} start={at(scene, 0, 0.75)} />
      <Eq y={390} start={at(scene, 1, 0.25)} size={52} tex="x=2:\;\; 16p+4r+1=\dfrac{1}{5}" />
      <Eq y={510} start={at(scene, 2, 0.15)} size={52} tex="16p+4r=-\dfrac{4}{5}" />
      <Eq x={620} y={525} start={at(scene, 2, 0.45)} size={52} color={C.muted} tex="\div 4" />
      <Eq y={650} start={at(scene, 2, 0.7)} size={56} color={C.violet} tex="4p+r=-\dfrac{1}{5}" />
      <Marker x={560} y={668} n={2} start={at(scene, 2, 0.8)} />
      <Eq x={1000} y={110} start={at(scene, 3, 0.15)} size={52} tex="\text{(2)}-\text{(1)}:\;\; 3p=-\dfrac{1}{5}+\dfrac{1}{2}" />
      <Eq x={1000} y={262} start={at(scene, 3, 0.55)} size={52} tex="3p=-\dfrac{2}{10}+\dfrac{5}{10}=\dfrac{3}{10}" />
      <Eq x={1000} y={402} start={at(scene, 4, 0.12)} size={52} color={C.green} tex="p=\dfrac{1}{10}" />
      <Eq x={1000} y={565} start={at(scene, 4, 0.55)} size={52} tex={`r=-\\dfrac{1}{2}-\\dfrac{1}{10}=${grnTex('-\\dfrac{6}{10}')}`} />
      <Eq x={1000} y={715} start={at(scene, 5, 0.3)} size={52} tex="x=2:\;\dfrac{16-24+10}{10}=\dfrac{2}{10}=\dfrac{1}{5}" />
      <Check x={1000} y={868} start={at(scene, 5, 0.72)}>
        <span style={{ color: C.green }}>it fits!</span>
      </Check>
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const rv = at(scene, 2, 0.62);
  return (
    <>
      <Graph id="s3" tag={-100} guide={-100} purple={at(scene, 0, 0.1)} reveal={rv} ext={rv + 18} curveLabel />
      <Eq x={PX} y={120} start={at(scene, 0, 0.55)} size={50} tex="3^4=81\;\Rightarrow\; px^4=\dfrac{81}{10}" />
      <Eq x={PX} y={265} start={at(scene, 1, 0.5)} size={50} tex="3^2=9\;\Rightarrow\; rx^2=-\dfrac{54}{10}" />
      <Eq x={PX} y={410} start={at(scene, 2, 0.12)} size={50} tex="\dfrac{81}{10}-\dfrac{54}{10}+\dfrac{10}{10}" />
      <Eq x={PX} y={545} start={rv} size={68} color={C.green} tex="=\dfrac{37}{10}" />
      <Answer x={1640} y={680} value="A" start={at(scene, 3, 0.72)} chime={CHIME} />
    </>
  );
};

// ---- solution 2 ----
const U_LINE = (u: number) => 1060 + 160 * u;
const SolU: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const topX: { x: number; label: string; to: number }[] = [
    { x: 1060, label: '0', to: 0 }, { x: 1140, label: '-1', to: 1 }, { x: 1300, label: '1', to: 1 }, { x: 1620, label: '-2', to: 4 }, { x: 1780, label: '2', to: 4 },
  ];
  const red = ease(f, at(scene, 4, 0.5), 12);
  return (
    <>
      <Eq y={110} start={at(scene, 0, 0.3)} size={72} color={C.violet} tex="u=x^2" />
      <Eq y={235} start={at(scene, 1, 0.15)} size={52} tex="P(x)=px^4+rx^2+1" />
      <Eq y={330} start={at(scene, 1, 0.5)} size={52} color={C.violet} tex="G(u)=pu^2+ru+1" />
      <Chip x={690} y={405} start={at(scene, 1, 0.75)} color={C.violet} border={C.violet}>degree ≤ 2</Chip>
      {/* mapping */}
      <Text x={925} y={100} w={90} size={52} weight={800} color={C.muted} style={fadeUp(f, at(scene, 2, 0.05))}>x:</Text>
      <Stage>
        {topX.map((t, i) => {
          const p = ease(f, at(scene, 2, 0.15 + i * 0.11), 14);
          return p > 0 ? (
            <g key={i} opacity={p}>
              <line x1={t.x} y1={185} x2={t.x + (U_LINE(t.to) - t.x) * p} y2={185 + 135 * p} stroke={C.violet} strokeWidth={6} strokeLinecap="round" />
            </g>
          ) : null;
        })}
        <line x1={1010} y1={330} x2={1780} y2={330} stroke={C.muted} strokeWidth={4} opacity={ease(f, at(scene, 2, 0.1), 10)} />
        {[0, 1, 4].map((u, i) => {
          const p = pop(f, at(scene, 2, 0.35 + i * 0.2));
          const rr = ease(f, at(scene, 4, 0.5 + i * 0.1), 10);
          return (
            <g key={u}>
              {red > 0 && <circle cx={U_LINE(u)} cy={330} r={30 * rr} fill="none" stroke={RED} strokeWidth={7} />}
              <circle cx={U_LINE(u)} cy={330} r={16 * p} fill={red > 0.5 ? RED : C.violet} stroke="#fff" strokeWidth={4} />
            </g>
          );
        })}
      </Stage>
      {topX.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: t.x - 50, width: 100, textAlign: 'center', top: 105, fontSize: 52, fontWeight: 800, color: C.ink, ...fadeUp(f, at(scene, 2, 0.1 + i * 0.11)) }}>{t.label.replace('-', '−')}</div>
      ))}
      {[0, 1, 4].map((u, i) => (
        <div key={u} style={{ position: 'absolute', left: U_LINE(u) - 40, width: 80, textAlign: 'center', top: 350, fontSize: 52, fontWeight: 900, color: red > 0.5 ? RED : C.violet, opacity: ease(f, at(scene, 2, 0.4 + i * 0.2), 10) }}>{u}</div>
      ))}
      <div style={{ position: 'absolute', left: 1800, top: 296, fontSize: 52, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 2, 0.1), 10) }}>u</div>
      <Eq x={1060} y={445} start={at(scene, 4, 0.5)} size={52} color={RED} tex="F(u)=0\text{ at all three}" />
      {/* algebra */}
      <Eq y={460} start={at(scene, 3, 0.25)} size={52} tex="G(u)=\dfrac{1}{u+1}" />
      <Eq y={600} start={at(scene, 3, 0.65)} size={56} color={C.violet} tex="(u+1)\,G(u)=1" />
      <Eq x={1000} y={560} start={at(scene, 4, 0.2)} size={56} tex="F(u)=(u+1)\,G(u)-1" />
      <Factors x={1000} y={670} size={56} lead="F(u)=m\cdot" start={at(scene, 5, 0.3)} cols={[
        { tex: 'u', under: '0', s: at(scene, 5, 0.55) }, { tex: '(u-1)', under: '1', s: at(scene, 5, 0.68) }, { tex: '(u-4)', under: '4', s: at(scene, 5, 0.82) },
      ]} />
    </>
  );
};

const SolM: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const UX = (u: number) => 560 + 150 * u;
  const m1 = pop(f, at(scene, 0, 0.3));
  return (
    <>
      <Stage>
        <line x1={300} y1={200} x2={1260} y2={200} stroke={C.muted} strokeWidth={4} />
        {[0, 1, 4].map((u) => <circle key={u} cx={UX(u)} cy={200} r={16} fill={RED} stroke="#fff" strokeWidth={4} />)}
        <circle cx={UX(-1)} cy={200} r={20 * m1} fill={C.violet} stroke="#fff" strokeWidth={4} />
      </Stage>
      {[-1, 0, 1, 4].map((u) => (
        <div key={u} style={{ position: 'absolute', left: UX(u) - 50, width: 100, textAlign: 'center', top: 225, fontSize: 52, fontWeight: 900, color: u === -1 ? C.violet : RED, opacity: u === -1 ? ease(f, at(scene, 0, 0.3), 10) : 1 }}>{u === -1 ? '−1' : u}</div>
      ))}
      <div style={{ position: 'absolute', left: UX(-1) - 80, top: 100, fontSize: 52, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', opacity: ease(f, at(scene, 0, 0.45), 12) }}>
        <Tex tex="u+1=0" size={56} color={C.violet} />
      </div>
      <div style={{ position: 'absolute', left: 1320, top: 175, fontSize: 52, fontWeight: 800, color: C.muted }}>u</div>
      <Pieces y={300} size={60} start={at(scene, 1, 0.15)} pcs={[
        { tex: 'F(-1)=' }, { tex: '(0)\\cdot G(-1)', dim: at(scene, 1, 0.5) }, { tex: '{}-1' }, { tex: '{}=-1', s: at(scene, 1, 0.7), col: C.green },
      ]} />
      <Eq y={395} start={at(scene, 2, 0.1)} size={60} tex="F(-1)=m\,(-1)(-2)(-5)" />
      <Eq y={495} start={at(scene, 2, 0.5)} size={56} tex="(-1)(-2)=2" />
      <Eq x={640} y={495} start={at(scene, 2, 0.78)} size={56} tex="2\cdot(-5)=-10" />
      <Eq y={610} start={at(scene, 3, 0.2)} size={66} color={C.green} tex="-10m=-1\;\Rightarrow\; m=\dfrac{1}{10}" />
      <Boxed x={100} y={590} w={940} h={165} start={at(scene, 3, 0.7)} />
    </>
  );
};

const SolNine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Eq y={110} start={at(scene, 0, 0.15)} size={66} color={C.violet} tex="x=3\;\Rightarrow\; u=9" />
      <Factors x={120} y={235} size={58} lead="F(u)=\dfrac{1}{10}\cdot" start={at(scene, 0, 0.3)} cols={[
        { tex: 'u', under: '9', s: at(scene, 0, 0.5), color: C.green }, { tex: '(u-1)', under: '8', s: at(scene, 0, 0.6), color: C.green }, { tex: '(u-4)', under: '5', s: at(scene, 0, 0.7), color: C.green },
      ]} />
      <Eq y={440} start={at(scene, 0, 0.82)} size={60} tex="9\times8\times5=360" />
      <Eq y={550} start={at(scene, 1, 0.12)} size={60} tex="F(9)=\dfrac{360}{10}=36" />
      <Eq x={1060} y={110} start={at(scene, 1, 0.5)} size={60} tex="10\,G(9)-1=36" />
      <Chip x={1060} y={205} start={at(scene, 1, 0.75)} color={C.violet} border={C.violet}>10 = 9 + 1</Chip>
      <Eq x={1060} y={315} start={at(scene, 2, 0.15)} size={62} color={C.green} tex="G(9)=\dfrac{37}{10}=P(3)" />
      <Check x={1060} y={472} start={at(scene, 2, 0.6)}><span style={{ color: C.green }}>same answer</span></Check>
      <div style={{ position: 'absolute', left: 980, top: 545, width: 900, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 28, padding: '12px 32px', ...fadeUp(f, at(scene, 3, 0.55)) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.violet, display: 'flex', alignItems: 'center', gap: 14 }}>Tip: <Tex tex="P(k)=\dfrac{1}{\text{something}}" size={52} color={C.violet} /></div>
        <div style={{ fontSize: 44, fontWeight: 800, marginTop: 4, opacity: ease(f, at(scene, 3, 0.75), 12) }}>clear the fraction, then zero out the bottom</div>
      </div>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; tag: string; note: string; rows: { tex: string; y: number; s: number; size?: number }[]; children?: React.ReactNode }> = ({ x, y, w, h, start, tag, note, rows, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ position: 'absolute', left: 22, top: 12, background: RED, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 44, fontWeight: 900 }}>{tag}</div>
      <div style={{ position: 'absolute', left: tag.length > 1 ? 200 : 100, top: 14, fontSize: 44, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{note}</div>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 28, top: r.y, whiteSpace: 'nowrap', opacity: ease(f, r.s, 12), transform: `translateY(${(1 - ease(f, r.s, 12)) * 18}px)` }}>
          <Tex tex={r.tex} size={r.size ?? 50} />
        </div>
      ))}
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={60} y={95} w={920} h={450} start={at(scene, 0, 0.1)} tag="trap" note="plugging in 3" rows={[{ tex: `\\dfrac{1}{3^2+1}=${redTex('\\dfrac{1}{10}')}`, y: 100, s: at(scene, 0, 0.3), size: 52 }]}>
      <Text x={470} y={95} w={430} size={40} weight={800} color={RED} style={{ lineHeight: 1.15, opacity: ease(useCurrentFrame(), at(scene, 0, 0.45), 12) }}>P matches only at the 5 dots</Text>
    </TrapCard>
    <Graph id="mini" box={{ x: 100, y: 345, w: 800, h: 170 }} xr={[-0.3, 3.4]} yr={[-0.2, 4.2]} purple={-200} ext={-200} tag={at(scene, 0, 0.55)} labels={false} ticks={false} endLabels dotR={10} opacity={ease(useCurrentFrame(), at(scene, 0, 0.5), 12)} />
    <TrapCard x={1000} y={95} w={860} h={215} start={at(scene, 1, 0.1)} tag="B" note="added the 1 twice" rows={[{ tex: `36+1+${redTex('1')}=38,\\;\\dfrac{38}{10}=\\dfrac{19}{5}`, y: 75, s: at(scene, 1, 0.45), size: 50 }]} />
    <TrapCard x={1000} y={330} w={860} h={215} start={at(scene, 2, 0.1)} tag="C" note="360/10 slipped to 38" rows={[{ tex: `${grnTex('36')}\\;\\text{not}\\;${redTex('38')}\\;\\Rightarrow\\;38+1=\\dfrac{39}{10}`, y: 75, s: at(scene, 2, 0.45), size: 50 }]} />
    <TrapCard x={1000} y={565} w={860} h={215} start={at(scene, 3, 0.1)} tag="D" note="divided by 3²" rows={[{ tex: `3^2=9,\\;\\text{ but }u+1=${grnTex('10')}`, y: 90, s: at(scene, 3, 0.5), size: 50 }]} />
    <TrapCard x={60} y={565} w={920} h={275} start={at(scene, 4, 0.1)} tag="E" note="used −4 instead of −5" rows={[
      { tex: `(-1)(-2)(${redTex('-4')})=-8,\\;m=1/8`, y: 70, s: at(scene, 4, 0.45), size: 50 },
      { tex: `\\dfrac{360}{8}=45,\\;45+1=46,\\;\\dfrac{46}{10}=\\dfrac{23}{5}`, y: 150, s: at(scene, 5, 0.3), size: 50 },
    ]} />
  </>
);

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1100} size={60} rows={VROWS} starts={[at(scene, 0, 0.2), at(scene, 1, 0.1), at(scene, 1, 0.4), at(scene, 1, 0.7)]} />
    <Chip x={1280} y={300} start={at(scene, 1, 0.3)} color={C.violet} border={C.violet}><Tex tex={`k^2+1\\;\\to\\;k^2+${redTex('2')}`} size={56} color={C.violet} /></Chip>
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bp = pop(f, at(scene, 4, 0.6));
  return (
    <>
      <Eq y={110} start={at(scene, 0, 0.3)} size={52} tex="(u+2)\,G(u)-1=0\text{ at }u=0,1,4" />
      <Eq y={200} start={at(scene, 1, 0.25)} size={52} color={C.violet} tex="(u+2)\,G(u)-1=m\,u(u-1)(u-4)" />
      <Eq y={300} start={at(scene, 2, 0.1)} size={52} tex="u=-2:\;\;(0)\,G(-2)-1=-1" />
      <Eq y={390} start={at(scene, 2, 0.45)} size={52} tex="m\,(-2)(-3)(-6)=-36m" />
      <Eq y={480} start={at(scene, 2, 0.75)} size={58} color={C.green} tex="-36m=-1\;\Rightarrow\; m=\dfrac{1}{36}" />
      <Eq y={630} start={at(scene, 3, 0.15)} size={56} tex="u=9:\;\dfrac{360}{36}=10" />
      <Eq x={1000} y={610} start={at(scene, 3, 0.45)} size={52} tex="11\,G(9)-1=10" />
      <Eq x={1000} y={705} start={at(scene, 3, 0.7)} size={56} tex="11\,G(9)=11" />
      <Chip x={1450} y={700} start={at(scene, 3, 0.85)} color={C.violet} border={C.violet}>11 = 9 + 2</Chip>
      <Sequence from={at(scene, 4, 0.6)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {bp > 0 && (
        <div style={{ position: 'absolute', left: 1230, top: 130, width: 560, height: 210, borderRadius: 40, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${bp})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex="P(3)=1" size={110} color="#fff" />
        </div>
      )}
      <div style={{ position: 'absolute', left: 1280, top: 385, fontSize: 56, fontWeight: 900, color: RED, opacity: ease(f, at(scene, 4, 0.7), 12), whiteSpace: 'nowrap' }}>
        <span style={{ marginRight: 14 }}>≠</span><Tex tex="\dfrac{1}{11}" size={64} color={RED} />
      </div>
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={960} y={70} w={1500} size={64} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.05))}>Here's the big idea</Text>
      <div style={{ position: 'absolute', left: 260, top: 190, width: 1400, height: 310, paddingTop: 20, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, ...fadeUp(f, at(scene, 0, 0.2)) }}>
        <Tex tex="P(k)=\dfrac{1}{\text{something}}" size={72} />
        <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, opacity: ease(f, at(scene, 0, 0.5), 12) }}>clear the fraction, then zero out the bottom</div>
      </div>
      <div style={{ position: 'absolute', left: 260, top: 540, width: 1400, height: 230, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.green}`, borderRadius: 32, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', ...fadeUp(f, at(scene, 1, 0.15)) }}>
        <svg width={150} height={150} viewBox="0 0 150 150">
          <line x1={75} y1={6} x2={75} y2={144} stroke={C.violet} strokeWidth={7} strokeDasharray="12 10" strokeLinecap="round" />
          <circle cx={30} cy={90} r={14} fill={C.primary} /><circle cx={120} cy={90} r={14} fill={C.primary} />
          <circle cx={52} cy={50} r={14} fill={C.primary} opacity={0.7} /><circle cx={98} cy={50} r={14} fill={C.primary} opacity={0.7} />
        </svg>
        <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>Values read the same both ways?<br /><span style={{ color: C.green }}>Drop the odd powers first.</span></div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(),
  'sol1-mirror': SolMirror,
  'sol1-solve': SolSolve,
  'sol1-three': SolThree,
  'sol2-u': SolU,
  'sol2-m': SolM,
  'sol2-nine': SolNine,
  traps: Traps,
  variant: Variant,
  try2: makePause('Which u makes the bottom zero?', true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): five dots, dashed curve, purple P for |x| <= 2, crossed-out red 1/10 dot, "P(3) = ?". No 37/10.
const TXs = (x: number) => 30 + (x + 2.6) * 100;
const TYs = (y: number) => 600 - (y + 0.15) * 400;
const tpath = (fn: (x: number) => number, a: number, b: number) =>
  Array.from({ length: 90 }, (_, i) => { const x = a + ((b - a) * i) / 89; return `${i ? 'L' : 'M'} ${TXs(x).toFixed(1)} ${TYs(fn(x)).toFixed(1)}`; }).join(' ');
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="r" style={{ color: C.red }}>1/10?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <line x1={30} y1={TYs(0)} x2={650} y2={TYs(0)} stroke={C.muted} strokeWidth={6} />
      <line x1={30} y1={50} x2={30} y2={620} stroke={C.muted} strokeWidth={6} />
      <path d={tpath(Df, -2.55, 3.4)} fill="none" stroke={GREY} strokeWidth={9} strokeDasharray="22 16" strokeLinecap="round" />
      <path d={tpath(Pf, -2, 2)} fill="none" stroke={C.violet} strokeWidth={13} strokeLinecap="round" />
      <line x1={TXs(3)} y1={110} x2={TXs(3)} y2={TYs(0)} stroke={C.violet} strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" opacity={0.6} />
      {DOTS.map(([x, y], i) => <circle key={i} cx={TXs(x)} cy={TYs(y)} r={24} fill={C.primary} stroke="#fff" strokeWidth={6} />)}
      <circle cx={TXs(3)} cy={TYs(0.1)} r={24} fill={C.red} stroke="#fff" strokeWidth={6} />
      <path d={`M ${TXs(3) - 36} ${TYs(0.1) - 36} L ${TXs(3) + 36} ${TYs(0.1) + 36} M ${TXs(3) + 36} ${TYs(0.1) - 36} L ${TXs(3) - 36} ${TYs(0.1) + 36}`} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
      <text x={TXs(3) + 30} y={72} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={92} textAnchor="end">P(3) = ?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
