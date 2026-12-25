import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-cubes-six-sheets';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // x, the big cube
const GRN = C.primary; // y, the small cube
const ORG = C.amber; // the gap d
const BLU = C.blue; // the xy pieces
const RED = C.red;
const OK = C.green;

// ---------- small helpers ----------
const col = (h: string, s: string) => `{\\color{${h}}${s}}`;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const hex2 = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex2(a), B = hex2(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; halo?: string }> = ({ p, text, color = C.ink, size = 48, o = 1, halo = C.bg }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 44, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 860, size = 56, color = C.ink, out, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = { tex: string; color?: string; start?: number; pa?: number; pb?: number; out?: number };
/** A row of maths pieces that appear (and pulse) one by one. */
const Parts: React.FC<{ x: number; y: number; size?: number; parts: Part[]; center?: boolean; gap?: number; box?: string; boxStart?: number; out?: number }> = ({ x, y, size = 64, parts, center, gap = 18, box, boxStart = -20, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, transform: center ? 'translateX(-50%)' : undefined, opacity: o, ...(box ? { padding: '10px 34px' } : {}) }}>
      {box && <div style={{ position: 'absolute', inset: 0, border: `8px solid ${box}`, borderRadius: 28, background: C.card, opacity: ease(f, boxStart, 10) }} />}
      {parts.map((p, i) => {
        const a = p.start === undefined ? 1 : ease(f, p.start, 10);
        const q = p.pa === undefined ? 0 : win(f, p.pa, p.pb ?? p.pa + 20);
        const po = p.out === undefined ? 1 : 1 - ease(f, p.out, 10);
        return (
          <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: a * po, transform: `scale(${1 + 0.16 * q})`, filter: q > 0.05 ? `drop-shadow(0 0 ${14 * q}px ${p.color ?? C.ink})` : undefined }}>
            <Tex tex={p.tex} size={size} color={p.color ?? C.ink} />
          </span>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 860, y, w = 1000, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number; center?: boolean }> = ({ x, y, start, color, out, children, size = 44, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: o }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={OK} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['16', '20', '32', '40', '64'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hs?: number; x?: number; size?: number; center?: boolean }> = ({ y, start, hi, hs = 0, x = 960, size = 56, center = true }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, transform: center ? 'translateX(-50%)' : undefined }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: undefined, background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; letter?: string; start: number }> = ({ x, y, value, letter, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
      {letter && <div style={{ position: 'absolute', right: -16, bottom: -10, width: 84, height: 84, borderRadius: '50%', background: C.ink, color: '#fff', fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `6px solid ${C.bg}` }}>{letter}</div>}
    </div>
  );
};

// ---------- isometric boxes (a, b, c = coordinates, c up; the viewer looks from (+, +, +)) ----------
type P3 = [number, number, number];
type Proj = (a: number, b: number, c: number) => Pt;
const mkProj = (cx: number, cy: number, U: number): Proj => (a, b, c) => [cx + 0.866 * U * (a - b), cy + U * ((a + b) / 2 - c)];
const pts = (ps: Pt[]) => ps.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

const IsoBox: React.FC<{ P: Proj; a: [number, number]; b: [number, number]; c: [number, number]; off?: P3; color: string; sw?: number; so?: number; o?: number; fillOn?: boolean; dash?: string }> = ({
  P, a, b, c, off = [0, 0, 0], color, sw = 5, so = 1, o = 1, fillOn = true, dash,
}) => {
  if (o <= 0) return null;
  const q = (A: number, B: number, Cc: number): Pt => P(A + off[0], B + off[1], Cc + off[2]);
  const faces = [
    { p: [q(a[0], b[0], c[1]), q(a[1], b[0], c[1]), q(a[1], b[1], c[1]), q(a[0], b[1], c[1])], fill: mix(color, '#ffffff', 0.35) },
    { p: [q(a[1], b[0], c[0]), q(a[1], b[1], c[0]), q(a[1], b[1], c[1]), q(a[1], b[0], c[1])], fill: color },
    { p: [q(a[0], b[1], c[0]), q(a[1], b[1], c[0]), q(a[1], b[1], c[1]), q(a[0], b[1], c[1])], fill: mix(color, '#000000', 0.22) },
  ];
  const line = dash ? color : mix(color, '#000000', 0.45);
  return (
    <g opacity={o}>
      {faces.map((fc, i) => (
        <polygon key={i} points={pts(fc.p)} fill={fillOn && !dash ? fc.fill : 'none'} stroke={fillOn && !dash ? mix(fc.fill, line, so) : line} strokeWidth={fillOn && !dash ? 1.5 + (sw - 1.5) * so : sw} strokeLinejoin="round" strokeDasharray={dash} />
      ))}
    </g>
  );
};

/** The cube cut into the small cube, the gap cube and three boxes. up/across/slide = 0..1 progress of the three moves. */
const CubeFig: React.FC<{ P: Proj; up?: number; across?: number; slide?: number; whole?: boolean; smallO?: number; dashO?: number; dO?: number; bt?: number; sw?: number; so?: number }> = ({
  P, up = 0, across = 0, slide = 0, whole, smallO = 1, dashO = 0, dO = 1, bt = 1, sw = 5, so = 1,
}) => {
  const bc = mix(PUR, BLU, bt);
  const sm: P3 = [0, -0.8 * across, 0.8 * up];
  const A: P3 = [-0.3 * slide, 0, 0.3 * slide];
  const B: P3 = [0.3 * slide, -0.3 * slide, 0];
  const Cc: P3 = [0, 0.3 * slide, -0.3 * slide];
  const X: [number, number] = [0.55, 1];
  const Z: [number, number] = [0, 0.55];
  return (
    <g>
      {whole ? (
        <>
          <IsoBox P={P} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} sw={sw} />
          <IsoBox P={P} a={X} b={X} c={X} color={GRN} sw={sw} o={smallO} />
          <IsoBox P={P} a={Z} b={Z} c={Z} color={ORG} sw={sw + 2} dash="14 10" o={dashO} fillOn={false} />
        </>
      ) : (
        <>
          <IsoBox P={P} a={Z} b={Z} c={Z} color={ORG} sw={sw} so={so} o={dO} />
          <IsoBox P={P} a={Z} b={Z} c={X} off={A} color={bc} sw={sw} so={0} />
          <IsoBox P={P} a={X} b={Z} c={[0, 1]} off={B} color={bc} sw={sw} so={so} />
          <IsoBox P={P} a={[0, 1]} b={X} c={Z} off={Cc} color={bc} sw={sw} so={so} />
          <IsoBox P={P} a={Z} b={X} c={X} off={A} color={bc} sw={sw} so={0} />
          <IsoBox P={P} a={Z} b={[0, 1]} c={X} off={A} color={bc} sw={sw} so={so} fillOn={false} />
          <IsoBox P={P} a={X} b={X} c={X} off={sm} color={GRN} sw={sw} o={smallO} />
        </>
      )}
    </g>
  );
};

// ---------- the block picture: big cube = small cube + 6 sheets + a loose pile ----------
const SX = [280, 640, 960, 1330];
const PY = 470;
const PILE: P3[] = [];
for (let k = 0; k < 3; k++) for (let i = 0; i < 3 - k; i++) for (let j = 0; j < 3 - k; j++) PILE.push([i, j, k]);
PILE.sort((p, q) => p[0] + p[1] + p[2] - (q[0] + q[1] + q[2]));

const Pic: React.FC<{ o?: [number, number, number, number]; sheetO?: (i: number) => number; dx?: number; dy?: number; faces?: number }> = ({ o = [1, 1, 1, 1], sheetO = () => 1, dx = 0, dy = 0, faces = 0 }) => {
  const P0 = mkProj(SX[0] + dx, PY + dy, 150);
  const P1 = mkProj(SX[1], PY, 68);
  const P2 = mkProj(SX[2] - 25, PY + 25, 105);
  const P3p = mkProj(SX[3], PY, 30);
  const top = (P: Proj) => pts([P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)]);
  return (
    <>
      <g opacity={o[0]}>
        <IsoBox P={P0} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} />
        {faces > 0 && <polygon points={top(P0)} fill={ORG} opacity={0.85 * faces} stroke="#b45309" strokeWidth={5} />}
        <Lbl p={P0(0.5, 0.5, 1)} text="x²" color="#fff" halo="#b45309" size={60} o={faces} />
      </g>
      <g opacity={o[1]}>
        <IsoBox P={P1} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={GRN} />
        {faces > 0 && <polygon points={top(P1)} fill={ORG} opacity={0.85 * faces} stroke="#b45309" strokeWidth={4} />}
        <Lbl p={P1(0.5, 0.5, 1)} text="y²" color="#fff" halo="#b45309" size={46} o={faces} />
      </g>
      <g>
        {range(6).map((i) => (
          <IsoBox key={i} P={P2} a={[0, 1]} b={[0, 0.45]} c={[0, 0.1]} off={[0, 0, i * 0.2]} color={BLU} sw={4} o={o[2] * sheetO(i)} />
        ))}
      </g>
      <g opacity={o[3]}>
        {PILE.map((p, i) => (
          <IsoBox key={i} P={P3p} a={[p[0], p[0] + 1]} b={[p[1], p[1] + 1]} c={[p[2], p[2] + 1]} color={ORG} sw={2.5} />
        ))}
      </g>
    </>
  );
};
const OPS_Y = [485, 800, 1145];

// ---------- the d table ----------
const TC = [895, 1050, 1260, 1500];
const trY = (i: number) => 372 + i * 76;
const TablePanel: React.FC<{ out?: number; start?: number }> = ({ out, start = -20 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ position: 'absolute', left: 860, top: 250, width: 1020, height: 600, borderRadius: 32, background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }} />;
};
const THead: React.FC<{ b: string; c: string; start: number; out?: number }> = ({ b, c, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: 0, top: 280, opacity: o, color: C.muted, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'absolute', left: TC[0], top: 0 }}><Tex tex="d" size={54} /></div>
      <div style={{ position: 'absolute', left: TC[1], top: 0 }}><Tex tex={b} size={50} /></div>
      <div style={{ position: 'absolute', left: TC[2], top: 0 }}><Tex tex={c} size={50} /></div>
      <div style={{ position: 'absolute', left: 870, top: 78, width: 1000, height: 5, borderRadius: 3, background: C.line }} />
    </div>
  );
};
/** One table row (slot i). d shows at `start`, the two numbers at `vstart`, the note + mark at `nstart`. */
const TRow: React.FC<{ i: number; d: string; a?: string; b?: string; note?: string; mark?: 'X' | 'V'; start: number; vstart?: number; nstart?: number; out?: number; hi?: number }> = ({ i, d, a, b, note, mark, start, vstart, nstart, out, hi = 0 }) => {
  const f = useCurrentFrame();
  const m = out === undefined ? 1 : 1 - ease(f, out, 8);
  const s0 = fadeUp(f, start, 12);
  const sv = fadeUp(f, vstart ?? start, 10);
  const sn = fadeUp(f, nstart ?? vstart ?? start, 10);
  const cell: React.CSSProperties = { position: 'absolute', top: 0, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: 0, top: trY(i), opacity: m, height: 64 }}>
      {hi > 0 && <div style={{ position: 'absolute', left: 876, top: -8, width: 970, height: 80, borderRadius: 20, background: mark === 'V' ? 'rgba(33,196,93,0.18)' : C.violetSoft, opacity: hi }} />}
      <div style={{ ...cell, left: TC[0], ...s0 }}>{d}</div>
      {a !== undefined && <div style={{ ...cell, left: TC[1], ...sv }}>{a}</div>}
      {b !== undefined && <div style={{ ...cell, left: TC[2], ...sv }}>{b}</div>}
      {(note !== undefined || mark) && (
        <div style={{ ...cell, left: TC[3], display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, ...sn }}>
          {note}
          {mark === 'X' ? <Cross s={48} /> : mark === 'V' ? <Tick s={48} /> : null}
        </div>
      )}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const amp = ease(f, 4, 10) * (1 - ease(f, c(0, 0.82), 8));
  const dx = Math.sin(f * 1.7) * 11 * amp;
  const dy = Math.cos(f * 2.3) * 5 * amp;
  const o: [number, number, number, number] = [1, ease(f, c(1, 0.1), 10), 1, ease(f, c(1, 0.66), 10)];
  return (
    <>
      <Eq x={960} y={760} center start={-30} size={72} color={C.muted} tex={'x^3-y^3=6xy+136'} />
      <Stage>
        <Pic o={o} dx={dx} dy={dy} sheetO={(i) => ease(f, c(1, 0.35 + 0.04 * i), 8)} />
        <Lbl p={[OPS_Y[0], PY]} text="=" size={90} color={C.ink} o={ease(f, c(1, 0.04), 8)} />
        <Lbl p={[OPS_Y[1], PY]} text="+" size={90} color={C.ink} o={ease(f, c(1, 0.3), 8)} />
        <Lbl p={[OPS_Y[2], PY]} text="+" size={90} color={C.ink} o={ease(f, c(1, 0.62), 8)} />
        <Tag p={[SX[3], 650]} text="136" bg={ORG} size={52} o={ease(f, c(1, 0.8), 8)} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 110, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 700 }}>
          <Mark on={c(0, 0.35)}>Positive integers</Mark> <Tex tex="x" size={56} /> and <Tex tex="y" size={56} /> satisfy
        </div>
        <div style={{ height: 150 }} />
        <div style={{ fontSize: 56, fontWeight: 700 }}>
          What is <Mark on={c(2, 0.3)}><Tex tex="x^2+y^2" size={64} /></Mark>?
        </div>
      </div>
      <Parts x={960} y={215} center size={100} gap={26} parts={[
        { tex: 'x^3', color: PUR, start: -20, pa: c(1, 0.05), pb: c(1, 0.2) },
        { tex: '-', start: -20 },
        { tex: 'y^3', color: GRN, start: -20, pa: c(1, 0.25), pb: c(1, 0.45) },
        { tex: '=', start: -20 },
        { tex: '6xy', color: BLU, start: -20, pa: c(1, 0.55), pb: c(1, 0.72) },
        { tex: '+', start: -20 },
        { tex: '136', color: ORG, start: -20, pa: c(1, 0.78), pb: c(1, 0.95) },
      ]} />
      <ChoiceRow y={560} size={80} start={(i) => c(3, 0.05 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hl = (i: number) => {
    const a = [0.02, 0.22, 0.42][i], b = [0.2, 0.4, 0.95][i];
    return win(f, c(0, a), c(0, b));
  };
  return (
    <>
      <Parts x={SX[0]} y={130} center size={90} parts={[{ tex: 'x^3', color: PUR, pa: c(0, 0.02), pb: c(0, 0.2) }]} />
      <Parts x={SX[1]} y={130} center size={90} parts={[{ tex: 'y^3', color: GRN, pa: c(0, 0.22), pb: c(0, 0.4) }]} />
      <Parts x={SX[2]} y={130} center size={90} parts={[{ tex: '6xy', color: BLU, pa: c(0, 0.42), pb: c(0, 0.95) }]} />
      <Parts x={SX[3]} y={130} center size={90} parts={[{ tex: '136', color: ORG }]} />
      <Eq x={OPS_Y[0]} y={118} center start={-20} size={90} tex="=" />
      <Eq x={OPS_Y[1]} y={118} center start={-20} size={90} tex="+" />
      <Eq x={OPS_Y[2]} y={118} center start={-20} size={90} tex="+" />
      <Stage>
        {[0, 1, 2].map((i) => (
          <rect key={i} x={SX[i] - 190} y={PY - 235} width={380} height={470} rx={36} fill={[PUR, GRN, BLU][i]} opacity={0.14 * hl(i)} />
        ))}
        <Pic faces={ease(f, c(1, 0.12), 10)} />
        <Tag p={[SX[2], 650]} text="1 block thick" bg={BLU} size={40} o={ease(f, c(0, 0.5), 8)} />
        <Lbl p={[872, 428]} text="x" color={BLU} size={52} o={ease(f, c(0, 0.5), 8)} />
        <Lbl p={[1062, 448]} text="y" color={BLU} size={52} o={ease(f, c(0, 0.5), 8)} />
      </Stage>
      <Chip x={960} y={715} center start={c(1, 0.5)} color={C.ink} size={56}>
        <Tex tex={'x^2+y^2=\\,?'} size={58} color="#fff" />
      </Chip>
    </>
  );
};

const QuestionBits: React.FC<{ start?: number }> = ({ start = 6 }) => (
  <>
    <Parts x={960} y={25} center size={74} parts={[
      { tex: 'x^3', color: PUR, start }, { tex: '-', start }, { tex: 'y^3', color: GRN, start }, { tex: '=', start }, { tex: '6xy', color: BLU, start }, { tex: '+', start }, { tex: '136', color: ORG, start },
    ]} />
    <Chip x={455} y={140} start={start} color={PUR} size={48}>positive integers</Chip>
    <Eq x={935} y={140} start={start} size={60} tex={'\\text{What is } x^2+y^2\\,?'} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QuestionBits />
    <ChoiceRow y={235} size={52} start={() => 10} />
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);

const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const x6 = ease(f, c(3, 0.3), 10);
  return (
    <>
      <Parts x={960} y={110} center size={78} parts={[
        { tex: 'x^3', color: PUR, start: -20 }, { tex: '=', start: -20 }, { tex: 'y^3', color: GRN, start: -20 }, { tex: '+', start: -20 }, { tex: '6xy', color: BLU, start: -20 }, { tex: '+', start: -20 }, { tex: '136', color: ORG, start: -20 },
      ]} />
      <Stage>
        <IsoBox P={mkProj(330, 560, 150)} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} />
        <Tag p={[330, 790]} text="x = ?" bg={PUR} size={56} o={1 - x6} />
        <Tag p={[330, 790]} text="x = 6" bg={PUR} size={56} o={x6} />
      </Stage>
      <Chip x={800} y={290} start={c(0, 0.35)} out={c(1, 0)} color={PUR} size={60}>smallest x?</Chip>
      <Parts x={800} y={270} size={72} out={c(2, 0)} parts={[{ tex: 'y^3+6xy', color: GRN, start: c(1, 0.1) }, { tex: '>0', start: c(1, 0.35) }]} />
      <Chip x={800} y={395} start={c(1, 0.3)} out={c(2, 0)} color={GRN} size={42}>more than 0</Chip>
      <Eq x={800} y={500} start={c(1, 0.6)} out={c(2, 0)} size={80} tex={`${col(PUR, 'x^3')}>136`} />
      <Parts x={800} y={270} size={76} out={c(3, 0)} parts={[{ tex: '5^3=125', start: c(2, 0.18) }]} />
      <div style={{ position: 'absolute', left: 1250, top: 276, opacity: ease(f, c(2, 0.34), 8) * (1 - ease(f, c(3, 0), 10)) }}><Cross s={64} /></div>
      <Parts x={800} y={390} size={76} out={c(3, 0)} parts={[{ tex: '6^3=216', start: c(2, 0.5) }]} />
      <div style={{ position: 'absolute', left: 1250, top: 396, opacity: ease(f, c(2, 0.62), 8) * (1 - ease(f, c(3, 0), 10)) }}><Tick s={64} /></div>
      <Eq x={800} y={520} start={c(2, 0.8)} out={c(3, 0)} size={80} tex={`${col(PUR, 'x')}\\ge 6`} />
      <Eq x={800} y={270} start={c(3, 0.15)} size={76} tex={'216-136=80'} />
      <Eq x={800} y={400} start={c(4, 0.1)} size={72} tex={`${col(GRN, 'y^3')}+${col(BLU, '6\\cdot 6\\cdot y')}=80`} />
      <Eq x={800} y={520} start={c(4, 0.55)} size={76} tex={`${col(GRN, 'y^3')}+${col(BLU, '36y')}=80`} />
      <Parts x={800} y={650} size={68} parts={[{ tex: 'y=1:\\ 1+36=37', start: c(5, 0.08) }]} />
      <div style={{ position: 'absolute', left: 1540, top: 656, opacity: ease(f, c(5, 0.3), 8) }}><Cross s={64} /></div>
      <Parts x={800} y={760} size={68} parts={[{ tex: 'y=2:\\ 8+72=80', start: c(5, 0.5) }]} />
      <div style={{ position: 'absolute', left: 1540, top: 766, opacity: ease(f, c(5, 0.72), 8) }}><Tick s={64} /></div>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <IsoBox P={mkProj(300, 500, 150)} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} />
        <Tag p={[300, 740]} text="x = 6" bg={PUR} size={56} />
        <IsoBox P={mkProj(580, 640, 68)} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={GRN} />
        <Tag p={[580, 790]} text="y = 2" bg={GRN} size={56} />
      </Stage>
      <Parts x={800} y={150} size={80} parts={[{ tex: col(PUR, 'x=6') + ',\\ ' + col(GRN, 'y=2'), start: 4 }]} />
      <Parts x={800} y={290} size={76} parts={[{ tex: `${col(PUR, '6^2')}+${col(GRN, '2^2')}=36+4=40`, start: c(0, 0.4) }]} />
      <Badge x={1560} y={640} value="40" letter="D" start={c(0, 0.72)} />
      <Confetti x={1560} y={640} start={c(0, 0.72)} seed={7} />
      <Chime start={c(0, 1)} />
      <Card x={800} y={500} w={600} start={c(1, 0.15)} out={c(2, 0)} size={42} border={PUR}>The question says there is one answer, so you can stop here.</Card>
      {[7, 8, 9].map((n, i) => (
        <Chip key={n} x={800 + i * 210} y={510} start={c(2, 0.15 + 0.12 * i)} color="#6b7280" size={52}>
          <Tex tex={`${n}^3\\,?`} size={52} color="#fff" />
        </Chip>
      ))}
      <Chip x={800} y={680} start={c(2, 0.55)} color={C.ink} size={52}>Is it the only one?</Chip>
    </>
  );
};

// the cube figure of sol2-cut: x = 1, y = 0.45, d = 0.55, U = 225
const PC = mkProj(400, 490, 225);
const edgeShift = (a: number, s: number): Pt => {
  const p = PC(a, 1, 0);
  return [p[0] - 0.5 * s, p[1] + 0.866 * s];
};
const Sol2Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lin = (a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const up = lin(c(2, 0), c(2, 0.22)), across = lin(c(2, 0.22), c(2, 0.45)), slide = ease(f, c(2, 0.42), 24);
  const whole = f < c(2, 0);
  const smallO = f < c(1, 0.15) ? 0 : 1 - ease(f, c(3, 0.08), 12);
  const dashO = ease(f, c(1, 0.6), 10);
  const bt = ease(f, c(2, 0.4), 16);
  const so = ease(f, c(2, 0), 10);
  const seg = (a0: number, a1: number, s: number, color: string, o: number, w = 14) => {
    const p = edgeShift(a0, s), q = edgeShift(a1, s);
    return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  };
  const l0 = ease(f, c(0, 0.1), 10) * (1 - ease(f, c(2, 0), 8));
  const split = ease(f, c(0, 0.35), 10);
  // box B at its final offset: labelled edges x, y, d
  const Boff: P3 = [0.3, -0.3, 0];
  const Bp = (a: number, b: number, cc: number) => PC(a + Boff[0], b + Boff[1], cc + Boff[2]);
  const lab = ease(f, c(2, 0.82), 8);
  const A = PC(-0.025, 0.5, 1.075), Cn = PC(0.5, 1.075, -0.025);
  return (
    <>
      <Stage>
        <CubeFig P={PC} up={up} across={across} slide={slide} whole={whole} smallO={smallO} dashO={dashO} bt={bt} so={so} />
        {seg(0, 1, 24, '#b7bcc9', l0 * (1 - split), 12)}
        {seg(0, 0.55, 24, ORG, l0 * split)}
        {seg(0.55, 1, 24, GRN, l0 * split)}
        {seg(0, 1, 95, C.ink, l0, 7)}
        <Lbl p={edgeShift(0.5, 138)} text="x" color={C.ink} size={56} o={l0} />
        <Lbl p={edgeShift(0.275, 64)} text="d" color={ORG} size={56} o={l0 * split} />
        <Lbl p={edgeShift(0.775, 64)} text="y" color={GRN} size={56} o={l0 * split} />
        {/* edges of box B once pulled apart */}
        <Lbl p={Bp(1, 0, 0.5).map((v, i) => v + [38, 0][i]) as Pt} text="x" color={C.ink} size={56} o={lab * (1 - ease(f, c(3, 0.1), 8))} />
        <Lbl p={Bp(0.775, 0.55, 0).map((v, i) => v + [-4, 40][i]) as Pt} text="y" color={GRN} size={56} o={lab * (1 - ease(f, c(3, 0.1), 8))} />
        <Lbl p={Bp(1, 0.275, 0).map((v, i) => v + [34, 30][i]) as Pt} text="d" color={ORG} size={56} o={lab * (1 - ease(f, c(3, 0.1), 8))} />
        <Tag p={[400, 200]} text="the d-cube hides at the back" bg={ORG} size={34} o={ease(f, c(1, 0.62), 8) * (1 - ease(f, c(2, 0), 8))} />
        <Lbl p={[A[0], A[1]]} text="x · y · d" color="#fff" halo="#1e40af" size={52} o={ease(f, c(2, 0.6), 8) * (1 - ease(f, c(3, 0.55), 8))} />
        <Lbl p={[Cn[0], Cn[1]]} text="x · y · d" color="#fff" halo="#1e40af" size={52} o={ease(f, c(2, 0.6), 8) * (1 - ease(f, c(3, 0.55), 8))} />
        <Tag p={[640, 800]} text="not to scale" bg="#6b7280" size={30} o={ease(f, 8, 10)} />
      </Stage>
      <Parts x={860} y={150} size={70} parts={[{ tex: `${col(ORG, 'd')}=${col(PUR, 'x')}-${col(GRN, 'y')}`, start: c(0, 0.55) }]} />
      <Card x={860} y={280} w={720} start={c(0, 0.78)} size={44} border={ORG}>
        <Tex tex="x" size={48} /> is bigger, so <Tex tex={col(ORG, 'd') + '\\ge 1'} size={48} />
      </Card>
      <Card x={860} y={425} w={720} start={c(2, 0.65)} out={c(3, 0)} size={44} border={BLU}>three matching boxes</Card>
      <Parts x={860} y={470} size={84} box={C.primary} boxStart={c(3, 0.1)} parts={[
        { tex: 'x^3', color: PUR, start: c(3, 0.15) },
        { tex: '-', start: c(3, 0.15) },
        { tex: 'y^3', color: GRN, start: c(3, 0.15) },
        { tex: '=', start: c(3, 0.3) },
        { tex: 'd^3', color: ORG, start: c(3, 0.3), pa: c(3, 0.38), pb: c(3, 0.55) },
        { tex: '+', start: c(3, 0.3) },
        { tex: '3dxy', color: BLU, start: c(3, 0.3), pa: c(3, 0.58), pb: c(3, 0.8) },
      ]} />
      <Chip x={1180} y={650} start={c(3, 0.6)} color={BLU} size={40}>3 boxes</Chip>
    </>
  );
};

const MiniCube: React.FC<{ cx?: number; cy?: number; U?: number; o?: number }> = ({ cx = 330, cy = 640, U = 100, o = 1 }) => (
  <Stage>
    <g opacity={o}><CubeFig P={mkProj(cx, cy, U)} slide={1} up={1} across={1} sw={3} /></g>
  </Stage>
);

const LEFT_X = 90;
const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <MiniCube />
      <Eq x={LEFT_X} y={150} start={c(0, 0.15)} size={54} tex={`${col(ORG, 'd^3')}+${col(BLU, '3d\\cdot xy')}=${col(BLU, '6xy')}+136`} />
      <Eq x={LEFT_X} y={270} start={c(1, 0.2)} size={54} tex={`(3d-6)\\cdot ${col(BLU, 'xy')}=136-d^3`} />
      <Chip x={LEFT_X} y={390} start={c(1, 0.7)} color={BLU} size={48}>xy is positive</Chip>
      <TablePanel start={c(2, 0)} />
      <THead b="3d-6" c="136-d^3" start={c(2, 0.05)} />
      <TRow i={0} d="1" a="−3" b="135" mark="X" start={c(2, 0.12)} vstart={c(2, 0.2)} nstart={c(2, 0.4)} />
      <TRow i={1} d="2" a="0" b="128" mark="X" start={c(2, 0.5)} vstart={c(2, 0.55)} nstart={c(2, 0.8)} />
      <TRow i={5} d="6" a="12" b="−80" note="6³ = 216" start={c(3, 0.1)} vstart={c(3, 0.3)} nstart={c(3, 0.15)} out={c(4, 0.05)} />
      <TRow i={5} d="≥ 6" a="12+" b="≤ −80" mark="X" start={c(4, 0.1)} vstart={c(4, 0.15)} nstart={c(4, 0.7)} />
    </>
  );
};

const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = 1 - ease(f, c(5, 0), 10);
  return (
    <>
      <div style={{ opacity: g }}>
        <MiniCube o={1 - ease(f, c(4, 0), 10)} />
        <Eq x={LEFT_X} y={150} start={-20} size={54} tex={`${col(ORG, 'd^3')}+${col(BLU, '3d\\cdot xy')}=${col(BLU, '6xy')}+136`} />
        <Eq x={LEFT_X} y={270} start={-20} size={54} tex={`(3d-6)\\cdot ${col(BLU, 'xy')}=136-d^3`} />
        <TablePanel />
        <THead b="3d-6" c="136-d^3" start={-20} />
        <TRow i={0} d="1" a="−3" b="135" mark="X" start={-20} />
        <TRow i={1} d="2" a="0" b="128" mark="X" start={-20} />
        <TRow i={2} d="3" a="3" b="109" note="÷3 leaves 1" mark="X" start={c(0, 0.35)} vstart={c(1, 0.1)} nstart={c(1, 0.55)} />
        <TRow i={3} d="4" a="6" b="72" note="xy = 12" mark="V" hi={ease(f, c(3, 0.7), 10)} start={c(0, 0.5)} vstart={c(3, 0.1)} nstart={c(3, 0.5)} />
        <TRow i={4} d="5" a="9" b="11" note="÷9 leaves 2" mark="X" start={c(0, 0.65)} vstart={c(2, 0.1)} nstart={c(2, 0.55)} />
        <TRow i={5} d="≥ 6" a="12+" b="≤ −80" mark="X" start={-20} />
        <Card x={LEFT_X} y={400} w={720} start={c(4, 0.12)} size={52} border={C.line}><Tex tex={'12\\times 1'} size={52} /> gap 11</Card>
        <Card x={LEFT_X} y={520} w={720} start={c(4, 0.4)} size={52} border={OK}><Tex tex={'6\\times 2'} size={52} /> gap 4 <span style={{ display: 'inline-block', verticalAlign: 'middle' }}><Tick s={52} /></span></Card>
        <Card x={LEFT_X} y={640} w={720} start={c(4, 0.7)} size={52} border={C.line}><Tex tex={'4\\times 3'} size={52} /> gap 1</Card>
      </div>
      <Eq x={960} y={170} center start={c(5, 0.05)} size={70} tex={'(x-y)^2=x^2+y^2-2xy'} />
      <Eq x={960} y={310} center start={c(5, 0.22)} size={78} tex={`x^2+y^2=${col(ORG, 'd^2')}+${col(BLU, '2xy')}`} />
      <Eq x={960} y={450} center start={c(5, 0.5)} size={78} tex={`=${col(ORG, '4^2')}+2\\cdot ${col(BLU, '12')}=16+24`} />
      <Chip x={960} y={600} center start={c(5, 0.82)} color={OK} size={96}>40</Chip>
      <Chime start={c(5, 1)} />
    </>
  );
};

const Sol3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rowsOut = c(3, 0);
  const finY = 650 + (140 - 650) * ease(f, c(3, 0.0), 20);
  return (
    <>
      <Eq x={240} y={140} start={c(0, 0.1)} out={rowsOut} size={62} tex={`${col(ORG, 'd^3')}+3d\\cdot xy=6xy+136`} />
      <Eq x={240} y={250} start={c(0, 0.5)} out={rowsOut} size={62} tex={`${col(ORG, 'd^3-8')}+3d\\cdot xy-6xy=128`} />
      <Chip x={1380} y={256} start={c(0, 0.7)} out={rowsOut} color={ORG} size={48}>136 − 8 = 128</Chip>
      <Chip x={1380} y={140} start={c(1, 0.1)} out={rowsOut} color={C.ink} size={48}><Tex tex={'8=2^3'} size={48} color="#fff" /></Chip>
      <Eq x={240} y={380} start={c(1, 0.3)} out={rowsOut} size={62} tex={`d^3-8=${col(ORG, '(d-2)')}(d^2+2d+4)`} />
      <Eq x={240} y={500} start={c(1, 0.65)} out={rowsOut} size={62} tex={`3d\\cdot xy-6xy=${col(ORG, '(d-2)')}\\cdot 3xy`} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, c(6, 0), 10) }}>
      <div style={{ position: 'absolute', left: 240, top: finY, opacity: ease(f, c(2, 0.1), 12) }}>
        <Tex tex={`${col(ORG, '(d-2)')}\\cdot\\left[${col(BLU, 'd^2+2d+4+3xy')}\\right]=128`} size={72} />
      </div>
      <Chip x={870} y={757} start={c(2, 0.55)} out={rowsOut} color={BLU} size={42}>these brackets</Chip>
      <Chip x={870} y={264} center start={c(3, 0) + 20} out={c(4, 0.3)} color={BLU} size={48}>d ≥ 1 and xy {'>'} 0, so every piece is positive</Chip>
      <Eq x={240} y={365} start={c(3, 0.15)} out={c(4, 0.3)} size={60} tex={`\\left[\\ \\right]>0,\\ 128>0\\ \\Rightarrow\\ ${col(ORG, 'd-2>0')}`} />
      <Eq x={240} y={475} start={c(3, 0.55)} out={c(4, 0.3)} size={60} tex={`128=2^7`} />
      <Eq x={240} y={585} start={c(3, 0.8)} out={c(4, 0.3)} size={60} tex={`${col(ORG, 'd-2')}=1,\\ 2,\\ 4,\\ 8,\\ \\dots`} />
      <Eq x={160} y={270} start={c(4, 0.32)} size={52} tex={`d-2=1:\\ d=3,\\ 19+3xy=128\\ \\Rightarrow\\ 3xy=109`} />
      <div style={{ position: 'absolute', left: 1600, top: 272, opacity: ease(f, c(4, 0.5), 8) }}><Cross s={56} /></div>
      <Eq x={160} y={375} start={c(4, 0.62)} size={52} tex={`d-2=2:\\ d=4,\\ 28+3xy=64\\ \\Rightarrow\\ xy=12`} />
      <div style={{ position: 'absolute', left: 1600, top: 377, opacity: ease(f, c(4, 0.9), 8) }}><Tick s={56} /></div>
      <Eq x={160} y={500} start={c(5, 0.1)} size={52} tex={`d-2=4:\\ d=6,\\ \\text{brackets must be }32`} />
      <Eq x={160} y={585} start={c(5, 0.25)} size={52} tex={`36+12+4=52\\ \\text{already}`} />
      <div style={{ position: 'absolute', left: 1160, top: 590, opacity: ease(f, c(5, 0.35), 8) }}><Cross s={56} /></div>
      <Eq x={160} y={680} start={c(5, 0.45)} size={52} tex={`8,\\ 16,\\dots:\\ \\text{brackets grow, target shrinks}`} />
      <div style={{ position: 'absolute', left: 1500, top: 685, opacity: ease(f, c(5, 0.6), 8) }}><Cross s={56} /></div>
      <Chip x={1320} y={575} start={c(5, 0.8)} color={OK} size={48}>x² + y² = 40</Chip>
      <Chime start={c(5, 1)} />
      </div>
      <Card x={300} y={190} w={1320} start={c(6, 0.1)} size={54} border={ORG}>
        <Tex tex="x^3-y^3" size={58} /> next to an <Tex tex="xy" size={58} /> term? Subtract the missing cube.
      </Card>
      <Parts x={960} y={420} center size={100} parts={[{ tex: `d^3-${col(ORG, '2^3')}`, start: c(6, 0.5) }]} />
      <Chip x={960} y={600} center start={c(6, 0.7)} color={ORG} size={48}>the missing cube</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: { i: number; l: string; tex: string; why: string }[] = [
    { i: 0, l: 'A', tex: '(6-2)^2=16', why: 'forgot the + 2xy = 24' },
    { i: 1, l: 'B', tex: '4^2+2^2=20', why: '4 is the gap, x is 6' },
    { i: 2, l: 'C', tex: '36-4=32', why: 'x² + y², not x² − y²' },
    { i: 3, l: 'E', tex: '(6+2)^2=64', why: 'an extra 2xy = 24' },
  ];
  return (
    <>
      <ChoiceRow y={120} size={60} start={() => -20} hi={3} hs={-20} />
      {rows.map((r) => (
        <TrapCard key={r.l} y={290 + r.i * 135} start={c(r.i, 0.1)} mstart={c(r.i, 0.55)} label={r.l} tex={r.tex} why={r.why} />
      ))}
    </>
  );
};
const TrapCard: React.FC<{ y: number; start: number; mstart: number; label: string; tex: string; why: string }> = ({ y, start, mstart, label, tex, why }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 200, top: y, width: 1520, boxSizing: 'border-box', border: `7px solid ${RED}`, background: C.card, borderRadius: 28, padding: '8px 34px', display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', transform: s.transform, opacity: s.opacity }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: RED, width: 60 }}>{label}</div>
      <Tex tex={tex} size={62} />
      <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, flex: 1, textAlign: 'right' }}>{why}</div>
      <Cross s={58} o={ease(f, mstart, 8)} />
    </div>
  );
};

const VarCard: React.FC<{ y: number; size: number; big?: boolean; start: number; pillStart: number; qStart: number }> = ({ y, size, start, pillStart, qStart }) => (
  <>
    <Parts x={960} y={y} center size={size} parts={[
      { tex: 'x^3', color: PUR, start }, { tex: '-', start }, { tex: 'y^3', color: GRN, start }, { tex: '=', start }, { tex: '9xy', color: BLU, start }, { tex: '+', start }, { tex: '209', color: ORG, start },
    ]} />
    <Chip x={960} y={y + size * 1.45} center start={pillStart} color={PUR} size={44}>positive integers</Chip>
    <Eq x={960} y={y + size * 1.45 + 100} center start={qStart} size={size * 0.85} tex={'x^2+y^2=\\,?'} />
  </>
);
const VariantQ: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return <VarCard y={250} size={110} start={c(0, 0.2)} pillStart={c(0, 0.7)} qStart={c(1, 0.1)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard y={60} size={80} start={-20} pillStart={-20} qStart={-20} />
    <Countdown scene={scene} seconds={5} x={960} y={680} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={LEFT_X} y={150} start={c(0, 0.1)} size={54} tex={`${col(ORG, 'd^3')}+${col(BLU, '3d\\cdot xy')}=${col(BLU, '9xy')}+209`} />
      <Eq x={LEFT_X} y={270} start={c(0, 0.6)} size={54} tex={`(3d-9)\\cdot ${col(BLU, 'xy')}=209-d^3`} />
      <TablePanel start={c(1, 0)} />
      <THead b="3d-9" c="209-d^3" start={c(1, 0.05)} />
      <TRow i={0} d="1" a="−6" b="208" mark="X" start={c(1, 0.1)} vstart={c(1, 0.15)} nstart={c(1, 0.3)} />
      <TRow i={1} d="2" a="−3" b="201" mark="X" start={c(1, 0.35)} vstart={c(1, 0.4)} nstart={c(1, 0.55)} />
      <TRow i={2} d="3" a="0" b="182" mark="X" start={c(1, 0.6)} vstart={c(1, 0.65)} nstart={c(1, 0.8)} />
      <TRow i={5} d="≥ 6" a="9+" b="≤ −7" mark="X" start={c(2, 0.1)} vstart={c(2, 0.25)} nstart={c(2, 0.6)} />
      <TRow i={3} d="4" a="3" b="145" note="÷3 leaves 1" mark="X" start={c(3, 0.1)} vstart={c(3, 0.2)} nstart={c(3, 0.6)} />
      <TRow i={4} d="5" a="6" b="84" note="xy = 14" mark="V" hi={ease(f, c(4, 0.7), 10)} start={c(4, 0.1)} vstart={c(4, 0.25)} nstart={c(4, 0.5)} />
      <Eq x={LEFT_X} y={420} start={c(4, 0.65)} size={54} tex={`14=${col(PUR, '7')}\\cdot ${col(GRN, '2')}`} />
      <Eq x={LEFT_X} y={540} start={c(5, 0.1)} size={54} tex={`${col(PUR, '7^2')}+${col(GRN, '2^2')}=49+4=53`} />
      <Eq x={LEFT_X} y={660} start={c(5, 0.5)} size={54} tex={`${col(ORG, 'd^2')}+${col(BLU, '2xy')}=25+28=53`} />
      <Chip x={LEFT_X} y={770} start={c(5, 0.8)} color={OK} size={54}>x² + y² = 53</Chip>
      <Chime start={c(5, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const items: { t: string; k: 'good' | 'miss' }[] = [
    { t: '1', k: 'miss' }, { t: '2', k: 'miss' }, { t: '3', k: 'miss' }, { t: '4', k: 'good' }, { t: '5', k: 'miss' }, { t: '6+', k: 'miss' },
  ];
  return (
    <>
      <MiniCube cx={330} cy={520} U={190} />
      <Parts x={760} y={190} size={84} box={C.primary} boxStart={c(0, 0.05)} parts={[
        { tex: 'x^3', color: PUR, start: c(0, 0.1) }, { tex: '-', start: c(0, 0.1) }, { tex: 'y^3', color: GRN, start: c(0, 0.1) }, { tex: '=', start: c(0, 0.1) }, { tex: 'd^3', color: ORG, start: c(0, 0.1) }, { tex: '+', start: c(0, 0.1) }, { tex: '3dxy', color: BLU, start: c(0, 0.1) },
      ]} />
      <Chip x={760} y={358} start={c(0, 0.55)} color={ORG} size={48}>gap d = x − y</Chip>
      <Chip x={760} y={460} start={c(1, 0.05)} color={C.ink} size={48}>gaps to test</Chip>
      {items.map((it, i) => (
        <div key={i} style={{ position: 'absolute', left: 760 + i * 170, top: 570, minWidth: 130, boxSizing: 'border-box', textAlign: 'center', background: it.k === 'good' ? OK : '#6b7280', color: '#fff', borderRadius: 24, padding: '8px 18px', fontSize: 66, fontWeight: 900, ...fadeUp(f, c(1, 0.2 + 0.1 * i), 10) }}>
          {it.t}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-start': Sol1Start,
  'sol1-answer': Sol1Answer,
  'sol2-cut': Sol2Cut,
  'sol2-solve': Sol2Solve,
  'sol2-test': Sol2Test,
  sol3: Sol3,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the whole cube with the small green cube in its near top corner. No gap, no numbers for x or y, no answer.
export const Thumb: React.FC = () => {
  const P = mkProj(300, 260, 220);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find Both', <span style={{ color: RED }}>Sizes!</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
        <svg viewBox="0 0 600 520" style={{ width: '100%', height: 470 }}>
          <IsoBox P={P} a={[0, 1]} b={[0, 1]} c={[0, 1]} color={PUR} sw={9} />
          <IsoBox P={P} a={[0.55, 1]} b={[0.55, 1]} c={[0.55, 1]} color={GRN} sw={9} />
        </svg>
        <Tex tex={'x^3-y^3=6xy+136'} size={50} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
