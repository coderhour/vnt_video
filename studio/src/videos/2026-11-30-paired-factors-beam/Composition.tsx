import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-paired-factors-beam';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // outer pair
const VIO = C.violet; // inner pair
const AMB = '#f5a524'; // u
const AMB_SOFT = 'rgba(245, 165, 36, 0.28)';
const RED = C.red;
const OK = C.green;
const GREY = '#8a91a0';
const TRACK = '#333333';
const cl = (c: string, s: string) => `{\\color{${c}}${s}}`;
const mn = (v: number) => String(v).replace('-', '−');

// ---------- figure A: the coaster graph of f(x) = (x+1)(x+3)(x+5)(x+7) ----------
const gx = (x: number) => 160 + (x + 8) * 112.5;
const gy = (y: number) => 420 - 14 * y;
const f4 = (x: number) => (x + 1) * (x + 3) * (x + 5) * (x + 7);
const TM = Math.sqrt(5 + Math.sqrt(40)); // |t| where |y| = 24
const XL = -4 - TM;
const XR = -4 + TM;
const CURVE = (() => {
  let d = '';
  for (let i = 0; i <= 160; i++) {
    const x = XL + ((XR - XL) * i) / 160;
    d += `${i ? 'L' : 'M'}${gx(x).toFixed(1)} ${gy(f4(x)).toFixed(1)} `;
  }
  return d;
})();

/** x values where f(x) = k (u = x^2+8x+11, u = ±sqrt(k+16)). */
const roots = (k: number): number[] => {
  const D = 16 + k;
  if (D < -1e-9) return [];
  const r = Math.sqrt(Math.max(0, D));
  const out: number[] = [];
  for (const s of [5 - r, 5 + r]) {
    if (s < -1e-9) continue;
    const t = Math.sqrt(Math.max(0, s));
    for (const c of t < 1e-9 ? [0] : [-t, t]) if (!out.some((o) => Math.abs(o - (c - 4)) < 1e-9)) out.push(c - 4);
  }
  return out.sort((a, b) => a - b);
};

type GT = { tx: number; ty: number; s: number };
const G_SOL2: GT = { tx: -90, ty: 70, s: 1 };
const G_INTRO: GT = { tx: 289, ty: 38, s: 1.1 };
const G_MINI: GT = { tx: 1250, ty: 88, s: 0.5 };
const G_TRAP: GT = { tx: 975, ty: 134, s: 0.78 };

const Graph: React.FC<{ g: GT; draw?: number; w?: number; children?: React.ReactNode }> = ({ g, draw = 1, w = 10, children }) => (
  <g transform={`translate(${g.tx} ${g.ty}) scale(${g.s})`}>
    <line x1={130} x2={1090} y1={420} y2={420} stroke="#b9bfcc" strokeWidth={7} strokeLinecap="round" />
    <path d={CURVE} fill="none" stroke={TRACK} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
    {children}
  </g>
);

/** A label inside a graph group, sized in screen px whatever the group scale. */
const Lb: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; s?: number; o?: number }> = ({ x, y, text, color = C.ink, size = 48, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size / s} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9 / s} strokeLinejoin="round">
      {text}
    </text>
  );

type Step = [number, number]; // [frame, k]
const beamAt = (f: number, steps: Step[], k0: number, slide = 10) => {
  let prev = k0;
  let cur = k0;
  let t0 = -1e9;
  for (const [sf, k] of steps) {
    if (f >= sf) {
      prev = cur;
      cur = k;
      t0 = sf;
    }
  }
  const p = ease(f, t0, slide);
  return { kk: prev + (cur - prev) * p, k: cur, t0: t0 + slide, on: t0 > -1e8 };
};
type BeamState = ReturnType<typeof beamAt>;

/** The level beam y = k (a purple plank) and its green crossing dots. */
const Beam: React.FC<{ b: BeamState; r?: number; plank?: number }> = ({ b, r = 15, plank = 18 }) => {
  const f = useCurrentFrame();
  if (!b.on) return null;
  const y = gy(b.kk);
  return (
    <g>
      <rect x={150} y={y - plank / 2} width={920} height={plank} rx={plank / 2} fill={VIO} opacity={0.85} />
      {roots(b.k).map((x, i) => {
        const s = pop(f, b.t0 + i * 5);
        const hump = Math.abs(b.k - 9) < 1e-9 && Math.abs(x + 4) < 1e-9;
        return s > 0.01 ? <circle key={i} cx={gx(x)} cy={gy(b.k)} r={r * s} fill={hump ? AMB : OK} stroke="#fff" strokeWidth={r / 3} /> : null;
      })}
    </g>
  );
};

const Car: React.FC<{ p: number }> = ({ p }) => {
  const x = XL + (XR - XL) * p;
  const e = 1e-3;
  const sl = (gy(f4(x + e)) - gy(f4(x))) / (gx(x + e) - gx(x));
  const ang = (Math.atan(sl) * 180) / Math.PI;
  return (
    <g transform={`translate(${gx(x)} ${gy(f4(x))}) rotate(${ang})`}>
      <rect x={-40} y={-52} width={80} height={32} rx={11} fill={GRN} />
      <rect x={-14} y={-47} width={26} height={16} rx={5} fill="#fff" opacity={0.85} />
      <circle cx={-22} cy={-17} r={14} fill={TRACK} />
      <circle cx={22} cy={-17} r={14} fill={TRACK} />
    </g>
  );
};

// ---------- figure B: the u number line ----------
const ux = (u: number) => 1400 + 40 * u;
const FigB: React.FC<{ y: number; o?: number; zone?: number; tickLabels?: boolean }> = ({ y, o = 1, zone = 1, tickLabels = true }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={ux(-10)} y={y - 36} width={200 * zone} height={72} fill={RED} opacity={0.22} />
      <line x1={ux(-10)} x2={ux(10)} y1={y} y2={y} stroke="#555" strokeWidth={5} strokeLinecap="round" />
      {[-5, 0, 5].map((u) => (
        <line key={u} x1={ux(u)} x2={ux(u)} y1={y - 12} y2={y + 12} stroke="#555" strokeWidth={5} />
      ))}
      <line x1={ux(-5)} x2={ux(-5)} y1={y - 52} y2={y + 52} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={zone} />
      {tickLabels &&
        [-5, 0, 5].map((u) => (
          <Lb key={u} x={ux(u)} y={y + 78} text={mn(u)} color={u === -5 ? RED : C.ink} />
        ))}
    </g>
  );

const UDot: React.FC<{ x: number; y: number; color?: string; o?: number; r?: number }> = ({ x, y, color = AMB, o = 1, r = 17 }) =>
  o <= 0 ? null : <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={5} opacity={o} />;

const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color?: string; o?: number; w?: number }> = ({ a, b, color = C.ink, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = 22;
  const p1: [number, number] = [b[0] - h * Math.cos(ang - 0.5), b[1] - h * Math.sin(ang - 0.5)];
  const p2: [number, number] = [b[0] - h * Math.cos(ang + 0.5), b[1] - h * Math.sin(ang + 0.5)];
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M${p1[0]} ${p1[1]} L${b[0]} ${b[1]} L${p2[0]} ${p2[1]}`} strokeLinejoin="round" />
    </g>
  );
};

// ---------- text helpers ----------
/** One KaTeX line at (x, y); `center` puts x in the middle. `box` draws a coloured frame. */
const TX: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; center?: boolean; box?: string }> = ({
  x, y, tex, size = 56, start, end, color = C.ink, center, box,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}) }}>
      <div
        style={{
          opacity: o,
          transform: `translateY(${(1 - p) * 18}px)`,
          whiteSpace: 'nowrap',
          ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 26px', background: C.card } : {}),
        }}
      >
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

type Part = { tex: string; hl?: number; ring?: number; ringColor?: string };
/** A maths row made of parts, so a part can be highlighted (amber sweep) or circled. */
const RowP: React.FC<{ x: number; y: number; parts: Part[]; size?: number; start: number; end?: number }> = ({ x, y, parts, size = 56, start, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - p) * 18}px)` }}>
      {parts.map((pt, i) => (
        <span
          key={i}
          style={{
            position: 'relative',
            display: 'inline-block',
            padding: '2px 8px',
            borderRadius: 12,
            backgroundImage: `linear-gradient(${AMB_SOFT}, ${AMB_SOFT})`,
            backgroundSize: `${pt.hl === undefined ? 0 : ease(f, pt.hl, 16) * 100}% 100%`,
            backgroundRepeat: 'no-repeat',
          }}
        >
          <Tex tex={pt.tex} size={size} />
          {pt.ring !== undefined && (
            <span style={{ position: 'absolute', inset: -4, border: `6px solid ${pt.ringColor ?? RED}`, borderRadius: 999, opacity: ease(f, pt.ring, 10) }} />
          )}
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}), opacity: o }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
    </div>
  );
};

const Words: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...(center ? { transform: 'translateX(-50%)' } : {}), opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------- the four-factor equation with pairing arcs ----------
const W4 = 230;
const Eq4: React.FC<{ cx?: number; y: number; size?: number; outer: number; inner: number; start?: number; arcs?: boolean }> = ({ cx = 960, y, size = 64, outer, inner, start = 0, arcs = true }) => {
  const f = useCurrentFrame();
  const items = ['x+1', 'x+3', 'x+5', 'x+7'];
  const X0 = cx - 570;
  const col = (i: number) => {
    const o = i === 0 || i === 3;
    return f >= (o ? outer : inner) ? (o ? GRN : VIO) : C.ink;
  };
  const po = ease(f, outer + 4, 18);
  const pi = ease(f, inner + 4, 18);
  return (
    <>
      <div style={{ position: 'absolute', left: X0, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
        {items.map((it, i) => (
          <div key={i} style={{ width: W4, textAlign: 'center' }}>
            <Tex tex={`(${it})`} size={size} color={col(i)} />
          </div>
        ))}
        <div style={{ width: 220, textAlign: 'center' }}>
          <Tex tex="=k" size={size} />
        </div>
      </div>
      {arcs && (
        <Stage>
          <path d={`M${X0 + 115} ${y - 18} C${X0 + 115} ${y - 88} ${X0 + 805} ${y - 88} ${X0 + 805} ${y - 18}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - po} />
          <path d={`M${X0 + 345} ${y + size * 1.6} C${X0 + 345} ${y + size * 1.6 + 56} ${X0 + 575} ${y + size * 1.6 + 56} ${X0 + 575} ${y + size * 1.6}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - pi} />
        </Stage>
      )}
    </>
  );
};

// ---------- integer chips ----------
type ChipLook = { bg: string; fg: string; border?: string; dashed?: boolean };
const Chips: React.FC<{
  vals: number[]; x: number; y: number; perRow: number; w?: number; h?: number; gap?: number; font?: number;
  start: (i: number) => number; look: (v: number, i: number, f: number) => ChipLook; ring?: (v: number) => number; end?: number;
}> = ({ vals, x, y, perRow, w = 108, h = 64, gap = 8, font = 46, start, look, ring, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const p = ease(f, start(i), 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
        if (p <= 0) return null;
        const l = look(v, i, f);
        const rg = ring ? ease(f, ring(v), 10) : 0;
        return (
          <div
            key={v}
            style={{
              position: 'absolute',
              left: x + (i % perRow) * (w + gap),
              top: y + Math.floor(i / perRow) * (h + gap),
              width: w,
              height: h,
              boxSizing: 'border-box',
              borderRadius: 16,
              background: l.bg,
              color: l.fg,
              border: `4px ${l.dashed ? 'dashed' : 'solid'} ${l.border ?? 'transparent'}`,
              fontSize: font,
              fontWeight: 900,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: p,
              transform: `scale(${0.7 + 0.3 * p})`,
              boxShadow: rg > 0 ? `0 0 0 ${6 * rg}px ${AMB}` : '0 3px 10px rgba(30,40,80,0.08)',
            }}
          >
            {mn(v)}
          </div>
        );
      })}
    </>
  );
};
const K24 = range(24).map((i) => i - 15); // -15 ... 8
const plain: ChipLook = { bg: C.card, fg: C.ink, border: C.line };

// ---------- shared scene pieces ----------
const QCard: React.FC<{ cardStart?: number; eqStart?: number; m1?: number; m2?: number }> = ({ cardStart = 0, eqStart = 0, m1 = 1e9, m2 = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1120, background: C.card, borderRadius: 32, padding: '30px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, cardStart) }}>
      <div style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.4 }}>
        For how many <Mark on={m1}>integers <Tex tex="k" size={48} /></Mark> does this equation have <Mark on={m2}>four different real solutions</Mark>?
      </div>
      <div style={{ marginTop: 14, opacity: ease(f, eqStart, 12) }}>
        <Tex tex="(x+1)(x+3)(x+5)(x+7)=k" size={60} />
      </div>
    </div>
  );
};
const CHOICES = ['9', '16', '23', '24', '25'];
const MiniDots: React.FC<{ k?: number }> = ({ k = 3 }) => {
  const b = beamAt(useCurrentFrame(), [[0, k]], k, 1);
  return (
    <Stage>
      <Graph g={G_MINI} w={14}>
        <Beam b={b} r={22} plank={26} />
      </Graph>
    </Stage>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = at(scene, 0, 0.2);
  const b = beamAt(f, [[drop, 3]], 40, 22);
  const p = ease(f, 4, at(scene, 0, 0.2) - 4);
  return (
    <Stage>
      <Graph g={G_INTRO} w={11}>
        {f < at(scene, 0, 0.4) && <Car p={p} />}
        <Beam b={b} r={19} plank={22} />
      </Graph>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard cardStart={4} eqStart={at(scene, 1, 0)} />
    <Choices x={100} y={500} start={(i) => at(scene, 3, 0.05 + i * 0.16)} items={CHOICES} />
    <MiniDots />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard m1={at(scene, 0, 0.5)} m2={at(scene, 1, 0.3)} />
    <Tag x={100} y={470} start={at(scene, 0, 0.62)} color={VIO} size={46}>k can be negative</Tag>
    <MiniDots />
    <Words x={1330} y={470} start={at(scene, 1, 0.6)} color={RED} size={50}>not 3, not 2</Words>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Choices x={100} y={500} start={() => 0} items={CHOICES} />
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </>
);

const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const swap = L(5, 0.28);
  const topO = 1 - ease(f, swap, 12);
  const ghost = ease(f, 6, 10) * (1 - ease(f, L(0, 0.6), 14));
  const pre = f < swap;
  const hl = L(3, 0.28);
  const rg = L(3, 0.62);
  return (
    <>
      <div style={{ opacity: topO }}>
        <Eq4 y={190} outer={L(1, 0.2)} inner={L(2, 0.2)} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 380, transform: 'translateX(-50%)', opacity: ghost * 0.6 }}>
        <Tex tex="x^4+\square\,x^3+\square\,x^2+\square\,x+\square" size={60} color={GREY} />
      </div>
      <TX center x={960} y={186} size={74} start={swap} tex={`${cl(GRN, '(u-4)')}${cl(VIO, '(u+4)')}=k`} />
      {pre ? (
        <>
          <RowP x={110} y={360} start={L(1, 0.3)} parts={[{ tex: `${cl(GRN, '(x+1)(x+7)')}=` }, { tex: 'x^2+8x', hl }, { tex: '+7', ring: rg }]} />
          <RowP x={110} y={490} start={L(2, 0.3)} parts={[{ tex: `${cl(VIO, '(x+3)(x+5)')}=` }, { tex: 'x^2+8x', hl }, { tex: '+15', ring: rg }]} />
        </>
      ) : (
        <>
          <RowP x={110} y={360} start={0} parts={[{ tex: `${cl(GRN, '(x+1)(x+7)')}=` }, { tex: `${cl(AMB, 'u')}-4`, hl: swap }]} />
          <RowP x={110} y={490} start={0} parts={[{ tex: `${cl(VIO, '(x+3)(x+5)')}=` }, { tex: `${cl(AMB, 'u')}+4`, hl: swap }]} />
        </>
      )}
      <Stage>
        {(() => {
          const o = ease(f, L(4, 0.1), 12);
          if (o <= 0) return null;
          const P = (n: number) => 1190 + (n - 7) * 75;
          const arc = (a: number, b: number, d: number) => `M${P(a)} 462 Q${(P(a) + P(b)) / 2} ${462 - d} ${P(b)} 462`;
          const o4 = ease(f, L(4, 0.3), 14);
          return (
            <g opacity={o}>
              <line x1={1130} x2={1850} y1={470} y2={470} stroke="#555" strokeWidth={5} strokeLinecap="round" />
              {[7, 11, 15].map((n) => (
                <circle key={n} cx={P(n)} cy={470} r={n === 11 ? 18 : 14} fill={n === 11 ? AMB : n === 7 ? GRN : VIO} opacity={n === 11 ? ease(f, L(4, 0.2), 8) : 1} />
              ))}
              <path d={arc(7, 11, 80)} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - o4} />
              <path d={arc(15, 11, 80)} fill="none" stroke={AMB} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - o4} />
              <Lb x={(P(7) + P(11)) / 2} y={372} text="+4" color={AMB} o={o4} />
              <Lb x={(P(15) + P(11)) / 2} y={372} text="+4" color={AMB} o={o4} />
              {[7, 11, 15].map((n) => (
                <Lb key={n} x={P(n)} y={525} text={String(n)} o={n === 11 ? ease(f, L(4, 0.2), 8) : 1} />
              ))}
            </g>
          );
        })()}
      </Stage>
      <TX center x={1490} y={590} size={60} start={L(4, 0.55)} box={AMB} tex="u=x^2+8x+11" />
    </>
  );
};

const FIGB_Y = 600;
const SolU: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const figO = ease(f, L(4, 0.05), 14);
  const dotU = f < L(6, 0.05) ? -2 : f < L(6, 0.55) ? -5 : -8;
  const two = ease(f, L(5, 0.5), 12) * (1 - ease(f, L(6, 0.0), 8));
  const cx = ux(dotU);
  const dotO = ease(f, L(5, 0.15), 8);
  return (
    <>
      <TX center x={960} y={110} size={58} start={0} end={L(0, 0.55)} tex={`${cl(GRN, '(u-4)')}${cl(VIO, '(u+4)')}=u^2+4u-4u-16`} />
      <TX center x={960} y={110} size={58} start={L(0, 0.55)} tex={`${cl(GRN, '(u-4)')}${cl(VIO, '(u+4)')}=u^2\\,\\cancel{+4u}\\,\\cancel{-4u}\\,-16`} />
      <TX x={130} y={250} size={64} start={L(1, 0.35)} box={GRN} tex="u^2-16=k" />
      <Tag x={1000} y={260} start={L(2, 0.2)} size={46}>one u → how many x?</Tag>
      <RowP x={130} y={400} start={L(3, 0.2)} parts={[{ tex: 'x^2+8x+16=(x+4)^2' }]} />
      <RowP x={130} y={520} start={L(3, 0.6)} parts={[{ tex: `${cl(AMB, 'u')}=(x+4)^2-5` }]} />
      <TX x={1000} y={400} size={58} start={L(4, 0.45)} tex="(x+4)^2\ge 0\;\Rightarrow\;u\ge -5" />
      <Stage>
        <FigB y={FIGB_Y} o={figO} />
        <UDot x={cx} y={FIGB_Y} o={dotO} color={dotU < -5 ? RED : AMB} />
        <Arrow a={[ux(-2) - 14, FIGB_Y + 26]} b={[ux(-2) - 50, FIGB_Y + 130]} color={OK} o={two} />
        <Arrow a={[ux(-2) + 14, FIGB_Y + 26]} b={[ux(-2) + 50, FIGB_Y + 130]} color={OK} o={two} />
      </Stage>
      <Tag x={ux(-2)} y={FIGB_Y + 150} center start={L(5, 0.5)} end={L(6, 0.0)} color={OK} size={48}>2 x values</Tag>
      <Tag x={ux(-5)} y={FIGB_Y + 150} center start={L(6, 0.12)} end={L(6, 0.5)} color={OK} size={48}>1 x: x = −4</Tag>
      <Tag x={ux(-8) + 100} y={FIGB_Y + 150} center start={L(6, 0.6)} color={RED} size={48}>0 x values</Tag>
    </>
  );
};

const FB_Y = 340;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l4 = L(4, 0.2);
  const l5 = L(5, 0.3);
  // mirrored dots at ±r: r = 3 by default, 0 for a moment (L2), then the left one steps 3, 4, 5 (L3)
  const merged = f >= L(2, 0.5) && f < L(3, 0);
  const r = merged ? 0 : 3;
  const left = f < L(3, 0.35) ? 3 : f < L(3, 0.62) ? 4 : f < L(3, 0.82) ? 5 : 3;
  const onPost = f >= L(3, 0.82) && f < L(4, 0);
  const lx = f >= L(3, 0) && f < L(4, 0) ? -left : -r;
  const dotsO = ease(f, L(1, 0.4), 10);
  const sw = (a: string, b: string, t: number, y: number, i: number) => (
    <>
      <TX x={100} y={y} size={56} start={i} end={t} tex={a} />
      <TX x={100} y={y} size={56} start={t} end={l5} tex={b} />
    </>
  );
  const sumStart = L(6, 0.15);
  const grp = (v: number) => (v < 0 ? L(6, 0.08) : v === 0 ? L(6, 0.42) : L(6, 0.58));
  return (
    <>
      <Tag x={100} y={140} start={L(0, 0.25)} color={VIO} size={42}>2 different u’s, both &gt; −5 → 4 x’s</Tag>
      {sw('u^2=k+16', '\\sqrt{k+16}<5', l4, 240, L(1, 0.2))}
      {sw('u=\\pm\\sqrt{k+16}', 'k+16<25', l4 + 14, 350, L(1, 0.5))}
      <TX x={100} y={460} size={56} start={L(2, 0.25)} end={l5} tex="k+16>0\;\Rightarrow\;k>-16" />
      <TX x={100} y={240} size={64} start={l5 + 12} box={GRN} tex="-16<k<9" />
      <Stage>
        <FigB y={FB_Y} />
        <UDot x={ux(lx)} y={FB_Y} o={dotsO * (onPost ? 0 : 1)} color={AMB} />
        <UDot x={ux(5)} y={FB_Y} o={0} />
        <UDot x={ux(-5)} y={FB_Y} o={onPost ? 1 : 0} color={RED} />
        <UDot x={ux(merged ? 0 : 3)} y={FB_Y} o={dotsO * (merged ? 0 : 1)} color={OK} />
        <UDot x={ux(0)} y={FB_Y} o={merged ? 1 : 0} color={AMB} r={20} />
      </Stage>
      <Words x={1000} y={455} start={L(2, 0.55)} end={L(3, 0)} color={RED} size={46}>✗ only one u</Words>
      <Words x={1000} y={455} start={L(3, 0.1)} end={L(3, 0.8)} color={OK} size={46}>✓ right dot: always &gt; −5</Words>
      <Words x={1000} y={455} start={L(3, 0.82)} end={L(4, 0.0)} color={RED} size={46}>✗ on the post: only 3 x’s</Words>
      <Chips vals={K24} x={100} y={560} perRow={12} start={(i) => l5 + 6 + i * 3} look={(v, _i, ff) => (ff < grp(v) ? plain : v < 0 ? { bg: VIO, fg: '#fff' } : v === 0 ? { bg: GREY, fg: '#fff' } : { bg: OK, fg: '#fff' })} />
      <TX x={100} y={745} size={62} start={sumStart} tex={`${cl(VIO, '15')}+${cl(GREY, '1')}+${cl(OK, '8')}=24`} />
      <Answer x={1690} y={680} value="24" start={L(7, 0.82)} chime={CHIME} />
      <Tag x={1690} y={826} center start={L(7, 0.82)} color={OK} size={46}>choice D</Tag>
    </>
  );
};

const ZX = [-7, -5, -3, -1];
const ZC = [GRN, VIO, VIO, GRN];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const l1 = L(1, 0.25);
  const xo = ease(f, L(0, 0.3), 10) * (1 - ease(f, l1, 10));
  const to = ease(f, l1 + 6, 10);
  const mir = ease(f, L(1, 0.12), 20);
  const flash = ease(f, L(1, 0.12), 8) * (1 - ease(f, L(1, 0.12) + 10, 20));
  const hump = ease(f, L(4, 0.1), 10);
  const TL = ['−3', '−1', '1', '3'];
  return (
    <>
      <Stage>
        <Graph g={G_SOL2}>
          <rect x={160} y={60} width={450} height={620} fill={VIO} opacity={0.14 * flash} />
          <rect x={610} y={60} width={450} height={620} fill={GRN} opacity={0.14 * flash} />
          <line x1={610} x2={610} y1={60} y2={560 * mir + 60} stroke={C.ink} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />
          {ZX.map((x, i) => (
            <g key={x}>
              <circle cx={gx(x)} cy={420} r={13} fill={ZC[i]} opacity={ease(f, L(0, 0.15 + i * 0.12), 8)} stroke="#fff" strokeWidth={4} />
              <Lb x={gx(x)} y={462} text={mn(x)} color={ZC[i]} o={xo} />
              <Lb x={gx(x)} y={462} text={TL[i]} color={ZC[i]} o={to} />
            </g>
          ))}
          {[0, 1, 2].map((i) => (
            <Lb key={i} x={(gx(ZX[i]) + gx(ZX[i + 1])) / 2} y={525} text="2" color={GREY} o={ease(f, L(1, 0.05 + i * 0.08), 8) * (1 - ease(f, l1, 10))} />
          ))}
          <circle cx={610} cy={294} r={14} fill={AMB} opacity={hump} stroke="#fff" strokeWidth={4} />
          <Lb x={610} y={246} text="9" color={AMB} size={60} o={hump} />
        </Graph>
      </Stage>
      <TX x={1020} y={150} size={60} start={l1} tex="t=x+4" />
      <TX x={1020} y={270} size={54} start={L(2, 0.3)} tex={`(t-3)(t-1)(t+1)(t+3)=k`} />
      <TX x={1020} y={400} size={60} start={L(3, 0.25)} tex={`${cl(GRN, '(t^2-1)')}${cl(VIO, '(t^2-9)')}=k`} />
      <TX x={1020} y={530} size={62} start={L(4, 0.35)} tex={`(-1)(-9)=${cl(AMB, '9')}`} />
    </>
  );
};

const MINI_X = (v: number) => 1475 + 36 * v;
const MINI_Y = 250;
const STOPS: [number, number][] = [[-1, 7], [-3, 5], [-4, 4], [-5, 3]];
const SolBeam: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stopT = [0.12, 0.3, 0.52, 0.8];
  const cur = f < L(1, stopT[0]) ? -1 : STOPS.findIndex((_, i) => f < L(1, stopT[i + 1] ?? 9));
  const idx = Math.max(0, f < L(1, stopT[0]) ? 0 : cur === -1 ? 3 : cur);
  const [a, b] = STOPS[idx];
  const lf = L(3, 0); // from here the right panel shows the beam status
  const panelO = ease(f, L(0, 0.1), 10) * (1 - ease(f, lf, 10));
  const bm = beamAt(f, [[L(3, 0.15), 12], [L(4, 0.15), 9], [L(5, 0.12), 0], [L(5, 0.55), -10], [L(6, 0.1), -16], [L(6, 0.55), -19]], 30, 12);
  const band = ease(f, L(5, 0.72), 16) * (1 - ease(f, L(6, 0.0), 10));
  const dips = ease(f, L(2, 0.5), 10);
  const tw = (x: number) => x; // keep x label placement readable
  const stat = (from: number, to: number | undefined, tex: string, pill: string, color: string, y = 230) => (
    <>
      <TX x={1110} y={y} size={66} start={from} end={to} tex={tex} />
      <Tag x={1110} y={y + 110} start={from + 4} end={to} color={color} size={50}>{pill}</Tag>
    </>
  );
  return (
    <>
      <Stage>
        <Graph g={G_SOL2}>
          <rect x={160} y={gy(9)} width={900} height={14 * 25} fill={OK} opacity={0.13 * band} />
          <line x1={160} x2={1060} y1={gy(-16)} y2={gy(-16)} stroke={RED} strokeWidth={5} strokeDasharray="14 12" opacity={dips} />
          <Beam b={bm} />
          {[358, 862].map((px) => (
            <g key={px}>
              <circle cx={px} cy={644} r={13} fill={RED} opacity={dips} stroke="#fff" strokeWidth={4} />
              <Lb x={tw(px)} y={724} text="−16" color={RED} o={dips} />
            </g>
          ))}
        </Graph>
        <g opacity={panelO}>
          <line x1={MINI_X(-10)} x2={MINI_X(10)} y1={MINI_Y} y2={MINI_Y} stroke="#555" strokeWidth={5} strokeLinecap="round" />
          {[-8, -4, 0, 4, 8].map((v) => (
            <line key={v} x1={MINI_X(v)} x2={MINI_X(v)} y1={MINI_Y - 12} y2={MINI_Y + 12} stroke="#555" strokeWidth={4} />
          ))}
          <path d={`M${MINI_X(a)} ${MINI_Y - 20} Q${(MINI_X(a) + MINI_X(b)) / 2} ${MINI_Y - 90} ${MINI_X(b)} ${MINI_Y - 20}`} fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" opacity={ease(f, L(0, 0.4), 10)} />
          <Lb x={(MINI_X(a) + MINI_X(b)) / 2} y={MINI_Y - 98} text="8" color={GREY} o={ease(f, L(0, 0.4), 10)} />
          <UDot x={MINI_X(a)} y={MINI_Y} color={GRN} o={ease(f, L(0, 0.15), 8)} />
          <UDot x={MINI_X(b)} y={MINI_Y} color={VIO} o={ease(f, L(0, 0.15), 8)} />
        </g>
      </Stage>
      <div style={{ opacity: panelO }}>
        {STOPS.map(([p, q], i) => (
          <TX key={i} x={1130} y={310 + i * 76} size={54} start={L(1, stopT[i])} tex={i === 2 ? cl(OK, `(${p})(${q})=${p * q}`) : `(${mn(p)})(${q})=${mn(p * q)}`.replace(/−/g, '-')} />
        ))}
        <TX x={1130} y={630} size={58} start={L(2, 0.3)} tex="t^2=5" />
      </div>
      {stat(L(3, 0.2), L(4, 0.1), 'k>9', '2 solutions', RED)}
      {stat(L(4, 0.2), L(5, 0.1), 'k=9', '3 solutions', AMB)}
      {stat(L(5, 0.2), L(5, 0.55), 'k=0', '4 solutions', OK)}
      {stat(L(5, 0.6), L(5, 0.8), 'k=-10', '4 solutions', OK)}
      {stat(L(5, 0.84), L(6, 0.0), '-16<k<9', '4 solutions', OK)}
      {stat(L(6, 0.15), L(6, 0.55), 'k=-16', '2 solutions', AMB)}
      {stat(L(6, 0.6), L(7, 0.0), 'k=-19', 'no solutions', RED)}
      <Chips vals={K24} x={1100} y={270} perRow={6} w={124} h={64} gap={6} start={(i) => L(7, 0.08) + i * 2} look={(v) => (v < 0 ? { bg: VIO, fg: '#fff' } : v === 0 ? { bg: GREY, fg: '#fff' } : { bg: OK, fg: '#fff' })} />
      <Tag x={1100} y={650} start={L(7, 0.55)} color={OK} size={50}>24 integers</Tag>
      <Tag x={1100} y={735} start={L(8, 0.45)} color={VIO} size={42}>evenly spaced → mirror graph</Tag>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const head = (n: string, v: string, from: number, to?: number) => (
    <Tag x={100} y={140} start={from} end={to} color={RED} size={60}>Choice {n}: {v}</Tag>
  );
  const bm = beamAt(f, [[L(0, 0.62), -10], [L(4, 0.0), 9]], -10, 8);
  const showBeam = f >= L(0, 0.62) && f < L(1, 0) ? true : f >= L(5, 0.2);
  const b2: BeamState = showBeam ? { ...bm, on: true } : { ...bm, on: false };
  const mx = (px: number) => G_TRAP.tx + px * G_TRAP.s;
  const my = (py: number) => G_TRAP.ty + py * G_TRAP.s;
  const arrow = ease(f, L(1, 0.15), 14);
  const posn = K24.filter((v) => v >= 0);
  const negs = K24.filter((v) => v < 0);
  return (
    <>
      <Stage>
        <Graph g={G_TRAP} w={12}>
          <Beam b={b2} r={20} plank={24} />
        </Graph>
        <Arrow a={[mx(358), my(420) + 6]} b={[mx(358), my(644) - 4]} color={RED} o={arrow} w={9} />
        <Lb x={mx(358) - 110} y={my(535)} text="−16" color={RED} o={ease(f, L(1, 0.3), 10)} />
      </Stage>
      {head('A', '9', L(0, 0), L(1, 0))}
      <Chips vals={posn} x={100} y={260} perRow={9} w={84} h={64} gap={8} font={44} start={(i) => L(0, 0.08) + i * 3} end={L(1, 0)} look={() => ({ bg: OK, fg: '#fff' })} />
      <Chips vals={negs} x={100} y={360} perRow={8} w={104} h={64} gap={6} font={44} start={(i) => L(0, 0.38) + i * 1} end={L(1, 0)} look={(_v, _i, ff) => (ff < L(0, 0.66) ? { bg: C.bg, fg: GREY, border: '#b9bfcc', dashed: true } : { bg: OK, fg: '#fff' })} />
      <Words x={100} y={535} start={L(0, 0.68)} end={L(1, 0)} color={OK} size={54}>these work too!</Words>
      {head('B', '16', L(1, 0), L(2, 0))}
      <Words x={100} y={300} start={L(1, 0.5)} end={L(2, 0)} color={RED} size={64}>a height, not a count</Words>
      {head('C', '23', L(2, 0), L(4, 0))}
      <TX x={100} y={250} size={70} start={L(2, 0.3)} end={L(4, 0)} tex="8-(-15)=23" />
      <Chips vals={K24} x={100} y={350} perRow={6} w={124} h={64} gap={6} start={(i) => L(3, 0.0) + i * 2} end={L(4, 0)} look={() => plain} ring={(v) => (v === -15 || v === 8 ? L(3, 0.25) : 1e9)} />
      <TX x={100} y={690} size={70} start={L(3, 0.45)} end={L(4, 0)} tex={`23+1=${cl(OK, '24')}`} />
      {head('E', '25', L(4, 0), undefined)}
      <TX x={100} y={250} size={70} start={L(4, 0.25)} tex="24+1=25" />
      <Words x={100} y={380} start={L(4, 0.55)} color={AMB} size={54}>the +1 is k = 9</Words>
      <Words x={100} y={520} start={L(5, 0.35)} color={RED} size={58}>3 solutions, not 4 ✗</Words>
    </>
  );
};

const VarEq: React.FC<{ y: number; size: number; start: number }> = ({ y, size, start }) => (
  <TX center x={960} y={y} size={size} start={start} tex="(x+1)(x+3)(x+7)(x+9)=k" />
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarEq y={290} size={88} start={4} />
    <Words center x={960} y={480} start={at(scene, 1, 0.1)} size={56}>How many integers k give 4 different real solutions?</Words>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarEq y={130} size={80} start={0} />
    <Words center x={960} y={250} start={0} size={52}>How many integers k?</Words>
    <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
  </>
);

const VX = (u: number) => 1450 + 25 * u;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = ease(f, L(2, 0.3), 12);
  return (
    <>
      <TX x={90} y={140} size={54} start={L(0, 0.15)} tex={`${cl(GRN, '(x+1)(x+9)')}=x^2+10x+9`} />
      <TX x={90} y={250} size={54} start={L(0, 0.55)} tex={`${cl(VIO, '(x+3)(x+7)')}=x^2+10x+21`} />
      <TX x={90} y={400} size={54} start={L(1, 0.15)} tex={`${cl(AMB, 'u')}=x^2+10x+15`} />
      <TX x={90} y={510} size={54} start={L(1, 0.6)} tex={`(u-6)(u+6)=u^2-36`} />
      <TX x={1020} y={160} size={56} start={L(2, 0.15)} tex={`${cl(AMB, 'u')}=(x+5)^2-10\\ge -10`} />
      <Stage>
        <g opacity={o}>
          <rect x={VX(-16)} y={304} width={VX(-10) - VX(-16)} height={72} fill={RED} opacity={0.22} />
          <line x1={VX(-16)} x2={VX(16)} y1={340} y2={340} stroke="#555" strokeWidth={5} strokeLinecap="round" />
          <line x1={VX(-10)} x2={VX(-10)} y1={288} y2={392} stroke={RED} strokeWidth={10} strokeLinecap="round" />
          <line x1={VX(0)} x2={VX(0)} y1={328} y2={352} stroke="#555" strokeWidth={5} />
          <Lb x={VX(-10)} y={418} text="−10" color={RED} />
          <Lb x={VX(0)} y={418} text="0" />
        </g>
      </Stage>
      <TX x={90} y={620} size={54} start={L(3, 0.5)} tex={`${cl(RED, '\\sqrt{k+36}<10')}\\Rightarrow k+36<100`} />
      <TX x={1020} y={470} size={62} start={L(4, 0.1)} tex="-36<k<64" />
      <TX x={1020} y={580} size={62} start={L(4, 0.42)} tex="k=-35,\ldots,63" />
      <TX x={1020} y={690} size={74} start={L(4, 0.7)} box={OK} tex={cl(OK, '99')} />
      <ChimeAt at={L(4, 0.86)} />
    </>
  );
};
const ChimeAt: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Words center x={960} y={130} start={L(0, 0.05)} size={56}>Pair the factors so both pairs share one quadratic</Words>
      <Eq4 y={330} outer={L(0, 0.4)} inner={L(0, 0.6)} start={L(0, 0.1)} />
      <TX center x={960} y={620} size={96} start={L(1, 0.2)} tex={`${cl(AMB, 'u')}^2-16=k`} />
      <Words center x={960} y={760} start={L(1, 0.15)} size={48} color={GREY}>one new letter</Words>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pair': SolPair,
  'sol1-u': SolU,
  'sol1-count': SolCount,
  sol2: Sol2,
  'sol2-beam': SolBeam,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap + the W graph with a beam, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: RED }}>25?</span>]}>
    <div style={{ position: 'absolute', left: 575, top: 62, whiteSpace: 'nowrap' }}>
      <Tex tex="(x{+}1)(x{+}3)(x{+}5)(x{+}7){=}k" size={47} />
    </div>
    <svg viewBox="130 60 960 640" style={{ width: '94%', marginTop: 110 }}>
      <Graph g={{ tx: 0, ty: 0, s: 1 }} w={16}>
        <Beam b={{ kk: 3, k: 3, t0: -100, on: true }} r={26} plank={30} />
      </Graph>
    </svg>
  </ThumbFrame>
);

export type { Scene };
