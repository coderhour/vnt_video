import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-corner-45-square-side-six';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws when it is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (screen px, y down; see verify.py and brief.md) ----------
type Gm = { u: number; n: number; be: number; A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt };
const mk = (u: number, n: number, be: number, df: number): Gm => ({
  u, n, be, A: [320, 780], B: [944, 780], C: [944, 156], D: [320, 156], E: [944, 780 - be * u], F: [320 + df * u, 156],
});
const G1 = mk(104, 6, 2, 3);
const GV = mk(41.6, 15, 10, 3);
const gp = (g: Gm, x: number, y: number): Pt => [320 + g.u * x, 780 - g.u * y];
const X6 = 6 - Math.sqrt(20); // DF when EF = 6 (choice E)

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
/** Rotate p about c by deg degrees counter-clockwise as seen on screen. */
const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const d = sub(p, c);
  return [c[0] + d[0] * Math.cos(a) + d[1] * Math.sin(a), c[1] - d[0] * Math.sin(a) + d[1] * Math.cos(a)];
};

const AMBER = C.amber;
const AMBER_D = '#d98200';
const BLUE = C.blue;

// ---------- drawing helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Tri: React.FC<{ pts: Pt[]; fill: string; o: number; stroke?: string; sw?: number; dash?: string; so?: number }> = ({ pts, fill, o, stroke, sw = 6, dash, so }) =>
  o <= 0 && !so ? null : (
    <path d={`M ${pts.map((p) => `${p[0]} ${p[1]}`).join(' L ')} Z`} fill={fill} fillOpacity={o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} strokeOpacity={so ?? Math.min(1, o * 2.5)} />
  );

const RightMark: React.FC<{ at: Pt; a: Pt; b: Pt; o: number; s?: number; color?: string }> = ({ at: t, a, b, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const d1 = unit(sub(a, t)), d2 = unit(sub(b, t));
  const p1 = add(t, mul(d1, s)), p3 = add(t, mul(d2, s)), p2 = add(p1, mul(d2, s));
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o: number; text?: string; ts?: number; w?: number; tr?: number }> = ({ v, a, b, r, color, o, text, ts = 48, w = 7, tr }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  const bis = unit(add(da, db));
  return (
    <>
      <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} opacity={o} />
      {text && <Lbl p={add(v, mul(bis, tr ?? r + ts * 0.85))} text={text} color={color} size={ts} o={o} />}
    </>
  );
};

/** Bracket from a to b with end ticks on side `s` (+1 / -1 perpendicular). */
const Brk: React.FC<{ a: Pt; b: Pt; color: string; o?: number; s?: number; t?: number }> = ({ a, b, color, o = 1, s = 1, t = 16 }) => {
  if (o <= 0) return null;
  const d = unit(sub(b, a));
  const n: Pt = mul([-d[1], d[0]], s * t);
  return <path d={`M ${a[0] + n[0]} ${a[1] + n[1]} L ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0] + n[0]} ${b[1] + n[1]}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
};

/** Small tick marks across a segment's middle (1 or 2). */
const Ticks: React.FC<{ a: Pt; b: Pt; n: number; color: string; o: number }> = ({ a, b, n, color, o }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 16));
        const p = add(c, mul(nn, 16)), q = add(c, mul(nn, -16));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </>
  );
};

type FP = {
  g?: Gm; F?: Pt; tri?: number; side?: number; beLab?: number; e?: number; f?: number;
  ae?: number; af?: number; ef?: number; arc?: number; arcR?: number; arcText?: boolean; q?: number; glow?: number;
  fOff?: Pt; dIn?: boolean; labels?: number; dim?: number; children?: React.ReactNode;
};

/** The main figure: square, labels, AE / AF / EF, the 45° arc. Everything is a 0→1 opacity / draw progress. `q` = the red "?" beside EF (the goal). */
const Fig: React.FC<FP> = ({ g = G1, F, tri = 1, side = 0, beLab = 0, e = 1, f = 1, ae = 1, af = 1, ef = 1, arc = 1, arcR = 90, arcText = true, q = 0, glow = 0, fOff = g === GV ? [32, 72] : [0, 58], dIn = false, labels = 1, dim = 1, children }) => {
  const { A, B, C: Cc, D, E } = g;
  const FF = F ?? g.F;
  const fs = 52;
  return (
    <>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} L ${D.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      <Seg a={A} b={E} color={C.primary} w={9} o={ae * dim} />
      <Seg a={A} b={FF} color={C.primary} w={9} o={af * dim} />
      <Seg a={E} b={FF} color={C.red} w={9 + 14 * glow} o={0.55 * glow * ef} />
      <Seg a={E} b={FF} color={C.ink} w={10} o={ef * dim} />
      <Arc v={A} a={E} b={FF} r={arcR} color={C.primary} o={arc * dim} text={arcText ? '45°' : undefined} />
      <Dot p={E} r={10} o={e} />
      <Dot p={FF} r={10} o={f} />
      <Lbl p={off(A, -38, 40)} text="A" size={fs} o={labels} />
      <Lbl p={off(B, 38, 40)} text="B" size={fs} o={labels} />
      <Lbl p={off(Cc, 40, -38)} text="C" size={fs} o={labels} />
      {!dIn && <Lbl p={off(D, -50, 8)} text="D" size={fs} o={labels} />}
      <Lbl p={off(E, 48, 0)} text="E" size={fs} o={e * labels} />
      <Lbl p={off(FF, fOff[0], fOff[1])} text="F" size={fs} o={f * labels} />
      <Lbl p={[632, 818]} text={String(g.n)} size={52} o={side} />
      <Lbl p={[1000, mid(g.B, E)[1]]} text={String(g.be)} size={52} color={C.violet} o={beLab} />
      {q > 0 && <Lbl p={off(mid(E, FF), 54, -30)} text="?" size={80} color={C.red} o={q} />}
      {children}
      {dIn && <Lbl p={off(D, -36, 62)} text="D" size={fs} o={labels} />}
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1020, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** One row built from parts, each fading in at its own frame (a total shows only when it is said). Strings are KaTeX. */
const EqS: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; out?: number }> = ({ y, parts, x = 1020, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o0 = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (f < parts[0][1] || o0 <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: o0 }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t.replace(/^(?=[-+=])/, '{}').replace(/=$/, '={}')} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1020, y, w = 860, start, out, border, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 48 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 48) => <Tex tex={s} size={size} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

const CH = ['4', '2\\sqrt5', '5', '4\\sqrt2', '6'];
/** The five choices. `cues[i]` = frame the voice reads choice i (the chip pops then); `hi` turns choice hi green at `hs`. */
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hs?: number; x?: number; size?: number; cues?: number[] }> = ({ y, start, hi, hs = 0, x = 1020, size = 48, cues }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        const pl = cues ? pulse(f, cues[i], cues[i] + 36) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? C.green : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pl > 0.05 ? `5px solid ${C.violet}` : '5px solid transparent', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
            <span style={{ opacity: 0.7, fontSize: size, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={on > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const QUESTION = (s: number) => (
  <>
    Square {T('ABCD', s)} has side {T('6', s)}. Point {T('E', s)} is on {T('\\overline{BC}', s)} with {T('BE=2', s)}, and point {T('F', s)} is on {T('\\overline{CD}', s)} so that {T('\\angle EAF=45^\\circ.', s)} What is {T('EF', s)}?
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const s0 = w(0, 'copy');
  const slide = ease(f, s0, 70);
  const settled = ease(f, s0 + 66, 8);
  const brk = w(1, 'breaks');
  const fade = 1 - ease(f, brk + 10, 14);
  const x = ease(f, brk, 8);
  const Fp: Pt = gp(G1, 2, 6);
  const gp0: Pt = [1000, mid(G1.B, G1.E)[1]];
  const gpos = lerp(gp0, [424, 112], slide);
  const gh = settled * fade;
  const arcO = ease(f, w(1, 'angle'), 8) * fade;
  return (
    <>
      <Card y={100} start={4} size={48}>{QUESTION(48)}</Card>
      <ChoiceRow y={470} start={(i) => 20 + 6 * i} />
      <Stage>
        <Fig beLab={1} side={1}>
          <Seg a={G1.A} b={Fp} color={C.red} w={8} dash="16 12" o={gh} />
          <Brk a={G1.D} b={Fp} color={C.red} o={gh} s={-1} />
          <Dot p={Fp} color={C.red} r={11} o={gh} />
          <Lbl p={off(Fp, 28, 60)} text="F′" color={C.red} o={gh} />
          <Arc v={G1.A} a={G1.E} b={Fp} r={200} color={C.red} o={arcO} w={8} />
          {slide > 0 && <Lbl p={gpos} text="2" color={C.red} size={60} o={fade} />}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1500, top: 600, width: 200, height: 200, borderRadius: '50%', background: C.card, border: `12px solid ${C.red}`, color: C.red, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${2 - x})`, opacity: x }}>✗</div>
      <Chip x={1130} y={650} start={brk} color={C.red} size={64}>≠ 45°</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const glow = pulse(f, w(0, 'square'), w(0, 'has'));
  const eo = ease(f, w(1, 'e'), 10);
  const fo = ease(f, w(2, 'f'), 10);
  const arc = ease(f, w(2, 'forty'), 14);
  const gl = pulse(f, w(3, 'e f'), w(3, 'e f', 0, 50));
  const ef = ease(f, w(3, 'e f'), 10);
  const cues = [w(5, 'four'), w(5, 'two root'), w(5, 'five', 0, 0, 1), w(6, 'four'), w(6, 'six')];
  return (
    <>
      <Card y={100} start={-20} size={48}>{QUESTION(48)}</Card>
      <ChoiceRow y={470} start={() => -20} cues={cues} />
      <Stage>
        <Fig tri={ease(f, 4, 24)} side={ease(f, w(0, 'six'), 10)} beLab={ease(f, w(1, 'two'), 10)} e={eo} f={fo} ae={eo} af={fo} ef={ef} arc={arc} q={ef} glow={gl} labels={ease(f, w(0, 'a b c d'), 10)}>
          <path d={`M ${G1.A.join(' ')} L ${G1.B.join(' ')} L ${G1.C.join(' ')} L ${G1.D.join(' ')} Z`} fill="none" stroke={C.violet} strokeWidth={8 + 16 * glow} strokeLinejoin="round" opacity={0.8 * glow} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const pa = pulse(f, w(0, 'angle'), w(0, 'angle', 0, 40));
  const pin = ease(f, w(0, 'e'), 10);
  return (
    <>
      <Card y={100} start={-20} size={48}>{QUESTION(48)}</Card>
      <ChoiceRow y={470} start={() => -20} />
      <Card x={1045} w={835} y={590} start={w(0, 'e')} size={48} border={C.violet}>
        <div><b style={{ color: C.violet }}>E</b> is fixed.</div>
        <div>The {T('45^\\circ', 48)} angle decides <b style={{ color: C.red }}>F</b>.</div>
      </Card>
      <Chip x={1020} y={800} start={w(1, 'find')} color={C.blue} size={50}>Find F → then EF</Chip>
      <Stage>
        <Fig side={1} beLab={1} arcR={90 + 12 * pa}>
          {pin > 0 && <circle cx={G1.E[0]} cy={G1.E[1]} r={24} fill="none" stroke={C.violet} strokeWidth={7 + 4 * pa} opacity={pin} />}
          <Lbl p={off(G1.F, 70, -46)} text="?" color={C.red} size={64} o={ease(f, w(0, 'f'), 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const makePause = (g: Gm, prompt: React.ReactNode, showCh: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} side={1} beLab={1} q={0.9} />
      </Stage>
      <Card y={100} start={-20} size={48}>{prompt}</Card>
      {showCh && <ChoiceRow y={300} start={() => -20} />}
      {/* with choices on screen the heading sits left of the ring, so the ring clears a two-line caption */}
      <Countdown scene={scene} seconds={5} x={showCh ? 1685 : 1450} y={showCh ? 650 : 630} tick={TICK} label={showCh ? <span style={{ position: 'absolute', right: '100%', top: 192, fontSize: 54, whiteSpace: 'nowrap' }}>Pause &amp; try it<span style={{ color: C.primary }}>!</span></span> : undefined} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

/** Dot grid at every unit of the square (7 x 7 dots). */
const GridDots: React.FC<{ o: number }> = ({ o }) => {
  if (o <= 0) return null;
  const pts: Pt[] = [];
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) pts.push(gp(G1, i, j));
  return <>{pts.map((p, k) => <circle key={k} cx={p[0]} cy={p[1]} r={6} fill={C.muted} opacity={0.6 * o} />)}</>;
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; p?: number; w?: number }> = ({ a, b, color, o = 1, p = 1, w = 9 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = add(sub(e, mul(d, 24)), mul(n, 13)), h2 = add(sub(e, mul(d, 24)), mul(n, -13));
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {p > 0.5 && <path d={`M ${h1[0]} ${h1[1]} L ${e[0]} ${e[1]} L ${h2[0]} ${h2[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

const P1 = gp(G1, 3, 1);
const Q1 = gp(G1, 2, 4);

const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const A = G1.A;
  const grid = ease(f, w(0, 'grid'), 20);
  const steps = [ease(f, w(1, 'three'), 10), ease(f, w(1, 'two times'), 10)];
  const stairsO = 1 - ease(f, w(2, 'take'), 10);
  const ap = ease(f, w(2, 'from a'), 14);
  const pO = ease(f, w(2, 'point p', 1), 10);
  // line 3: the copy slides from A to P, then turns 90° counter-clockwise about P
  const slide = ease(f, w(3, 'now'), 22);
  const turn = ease(f, w(3, 'quarter'), 50);
  const tail = lerp(A, P1, slide);
  const tv: Pt[] = [tail, add(tail, [312, 0]), add(tail, [312, -104])];
  const theta = 90 * turn;
  const tr = slide >= 1 ? tv.map((p) => rot(p, P1, theta)) : tv;
  const lab3 = slide >= 1 ? rot(add(P1, [156, 44]), P1, theta) : add(tail, [156, 44]);
  const lab1 = slide >= 1 ? rot(add(P1, [352, -52]), P1, theta) : add(tail, [352, -52]);
  const pq = ease(f, w(4, 'from p'), 16);
  const qO = ease(f, w(4, 'at q', 1), 10);
  const showTri = f >= w(3, 'now') ? 1 : 0;
  return (
    <>
      <EqS y={110} parts={[['(6,\\,2)=', w(1, 'two')], ['2\\times(3,\\,1)', w(1, 'three')]]} />
      <Eq y={200} start={w(2, 'three')} color={C.violet} tex={'\\text{one step: }(3,\\,1)'} />
      <Eq y={290} start={w(3, 'becomes')} color={BLUE} tex={'(3,\\,1)\\to(-1,\\,3)'} />
      <Eq y={380} start={w(3, 'one left')} color={C.ink} tex={'\\text{1 left, 3 up}'} />
      <Eq y={470} start={w(4, 'two right')} color={C.violet} tex={'Q=(2,\\,4)'} />
      <Stage>
        <Fig af={0.4} arc={0} ef={0} f={0.7}>
          <GridDots o={grid} />
          {[0, 1].map((k) => (
            <Arrow key={k} a={gp(G1, 3 * k, k)} b={gp(G1, 3 * k + 3, k + 1)} color={k % 2 ? AMBER : AMBER_D} p={steps[k]} o={stairsO} w={11} />
          ))}
          <Arrow a={A} b={P1} color={AMBER_D} p={ap} o={1 - stairsO} w={12} />
          <Dot p={P1} r={12} color={AMBER_D} o={pO} />
          <Lbl p={off(P1, 24, 46)} text="P" color={AMBER_D} o={pO} />
          {showTri > 0 && <Tri pts={tr} fill={BLUE} o={0.4} stroke={BLUE} sw={6} />}
          {showTri > 0 && <Lbl p={lab3} text="3" color={BLUE} size={48} o={1} />}
          {showTri > 0 && <Lbl p={lab1} text="1" color={BLUE} size={48} o={1} />}
          <Arrow a={P1} b={Q1} color={C.violet} p={pq} w={12} />
          <Dot p={Q1} r={12} color={C.violet} o={qO} />
          <Lbl p={off(Q1, -40, -18)} text="Q" color={C.violet} o={qO} />
        </Fig>
      </Stage>
    </>
  );
};

const SolAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const A = G1.A, F = G1.F;
  const sh = ease(f, w(0, 'triangle'), 14);
  const tk = ease(f, w(0, 'equal'), 10);
  const rm = ease(f, w(0, 'right angle'), 10);
  const a45 = ease(f, w(1, 'forty'), 12);
  const glow = pulse(f, w(1, 'angle'), w(1, 'angle', 0, 30));
  const ext = ease(f, w(2, 'line'), 30);
  const flash = pulse(f, w(2, 'a f'), w(2, 'a f', 0, 24));
  const dots = [ease(f, w(3, 'one right'), 8), ease(f, w(3, 'all six'), 8), ease(f, w(3, 'three right'), 8)];
  const b1 = ease(f, w(4, 'd f'), 14);
  const b2 = ease(f, w(4, 'f c'), 14);
  const l1 = ease(f, w(4, 'three'), 10);
  const l2 = ease(f, w(4, 'three', 0, 0, 1), 10);
  return (
    <>
      <Eq y={110} start={w(1, 'angle')} color={C.violet} tex={'\\angle PAQ=45^\\circ'} />
      <Eq y={210} start={w(3, 'two up')} tex={'\\text{each step: 1 right, 2 up}'} />
      <Eq y={310} start={w(3, 'three right')} color={C.green} tex={'6\\div2=3'} />
      <Eq y={420} start={w(4, 'and')} tex={'DF=3,\\quad FC=3'} />
      <Stage>
        <Fig ae={0.6} af={0.6 + 0.4 * ext} ef={0} arc={0} f={0.6 + 0.4 * Math.max(flash, b1)} fOff={[44, 84]}>
          <GridDots o={0.9 - 0.65 * b1} />
          <Tri pts={[A, P1, Q1]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={6} so={sh} />
          <Arrow a={A} b={P1} color={AMBER_D} w={9} o={sh} />
          <Arrow a={P1} b={Q1} color={C.violet} w={9} o={sh} />
          <Ticks a={A} b={P1} n={1} color={C.violet} o={tk} />
          <Ticks a={P1} b={Q1} n={1} color={C.violet} o={tk} />
          <RightMark at={P1} a={A} b={Q1} o={rm} color={C.violet} s={26} />
          <Arc v={A} a={P1} b={Q1} r={96} color={C.primary} o={a45} text="45°" tr={152} w={8 + 6 * glow} />
          <Arc v={Q1} a={A} b={P1} r={56} color={C.primary} o={a45} w={8} />
          <Lbl p={off(Q1, -100, 40)} text="45°" color={C.primary} size={48} o={a45} />
          <Dot p={P1} r={11} color={AMBER_D} o={sh} />
          <Dot p={Q1} r={11} color={C.violet} o={sh} />
          <Lbl p={off(P1, 24, 46)} text="P" color={AMBER_D} o={sh} />
          <Lbl p={off(Q1, -36, -22)} text="Q" color={C.violet} o={sh} />
          <Seg a={Q1} b={lerp(Q1, F, ext)} color={C.violet} w={9} dash="16 10" o={ext > 0 ? 1 : 0} />
          {dots.map((d, i) => <Dot key={i} p={gp(G1, i + 1, 2 * (i + 1))} r={11} color={C.primary} o={d} />)}
          <Brk a={off(G1.D, 0, 26)} b={off(F, 0, 26)} color={BLUE} o={b1} s={1} />
          <Brk a={off(F, 0, 26)} b={off(G1.C, 0, 26)} color={C.violet} o={b2} s={1} />
          <Lbl p={[476, 232]} text="3" color={BLUE} o={l1} />
          <Lbl p={[788, 232]} text="3" color={C.violet} o={l2} />
        </Fig>
      </Stage>
    </>
  );
};

const SolLength: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { E, F, C: Cc } = G1;
  const sh = ease(f, w(0, 'triangle'), 14);
  const rm = ease(f, w(0, 'right angle'), 10);
  const five = w(3, 'five', 0, 0, 2);
  return (
    <>
      <EqS x={1060} y={110} parts={[['EC=6', w(1, 'six')], ['-2', w(1, 'two')], ['=4', w(1, 'four')]]} />
      <EqS x={1060} y={210} parts={[['3^2', w(2, 'three')], ['+4^2', w(2, 'four')], ['=9', w(2, 'nine')], ['+16', w(2, 'sixteen')], ['=25', w(2, 'twenty')]]} />
      <EqS x={1060} y={310} parts={[['25=5^2', w(3, 'twenty')]]} />
      <EqS x={1060} y={410} color={C.green} parts={[['EF=', w(3, 'e f')], ['5', five]]} />
      <ChoiceRow y={640} start={() => -20} hi={2} hs={five} />
      <Answer x={1740} y={470} value="5" start={lineEnd(scene, 3)} chime={CHIME} />
      <Stage>
        <Fig dim={0.45} arc={0}>
          <Tri pts={[E, Cc, F]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={7} so={sh} />
          <Seg a={E} b={F} color={C.ink} w={10} o={1} />
          <RightMark at={Cc} a={E} b={F} o={rm} color={C.ink} s={30} />
          <Lbl p={[1000, mid(E, Cc)[1]]} text="4" color={C.violet} o={ease(f, w(1, 'four'), 10)} />
          <Lbl p={[mid(F, Cc)[0], 112]} text="3" color={C.violet} o={ease(f, w(1, 'three'), 10)} />
          <Lbl p={[mid(E, F)[0] - 58, mid(E, F)[1] + 40]} text="5" color={C.green} o={ease(f, five, 10)} />
        </Fig>
      </Stage>
    </>
  );
};

/** The spun triangle ABE → ADG, drawn at rotation angle `deg` about A. */
const SpinTri: React.FC<{ deg: number; o: number }> = ({ deg, o }) => {
  const { A, B, E } = G1;
  const pts = [A, B, E].map((p) => rot(p, A, deg));
  return <Tri pts={pts} fill={AMBER} o={0.45 * o} stroke={AMBER_D} sw={7} so={o} />;
};

const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { A, B, D, E, F, C: Cc } = G1;
  const G: Pt = gp(G1, -2, 6);
  const tint = ease(f, w(0, 'triangle'), 12);
  const t0 = w(0, 'quarter');
  const spin = ease(f, t0, 45);
  const rmG = ease(f, w(1, 'lands on d', 2), 10);
  const ext = ease(f, w(1, 'new point'), 16);
  const dg = ease(f, w(1, 'two past'), 10);
  const rmC = ease(f, w(1, 'on line'), 10);
  const a3 = ease(f, w(2, 'side pieces'), 14);
  const dag = ease(f, w(3, 'd a g'), 14);
  const gaf = ease(f, w(3, 'g a f'), 14);
  const o1 = ease(f, w(4, 'a e f'), 12);
  const o2 = ease(f, w(4, 'a g f'), 12);
  const tk = ease(f, w(4, 'equals'), 12);
  const sh = ease(f, w(4, 'shared'), 12);
  const both = pulse(f, w(4, 'both'), w(4, 'both', 0, 40));
  const dfx = ease(f, w(5, 'd f'), 12);
  const gf = ease(f, w(5, 'g f'), 12);
  const ef = ease(f, w(5, 'e f'), 12);
  return (
    <>
      <Eq x={1060} y={230} start={w(2, 'share')} tex={'90^\\circ-45^\\circ=45^\\circ'} />
      <Eq x={1060} y={330} start={w(3, 'equals')} color={AMBER_D} tex={'\\angle DAG=\\angle BAE'} />
      <Eq x={1060} y={430} start={w(4, 'shared')} tex={'AE=AG,\\ \\text{shared }AF'} />
      <Chip x={1020} y={120} start={w(5, 'identical')} color={C.violet} size={56}><Tex tex={'\\triangle AEF\\cong\\triangle AGF'} size={56} color="#fff" /></Chip>
      <EqS x={1060} y={520} parts={[['DF=x', w(5, 'x')]]} />
      <EqS x={1060} y={610} parts={[['EF=GF=2+x', w(5, 'two')]]} />
      <Stage>
        <Fig q={0} arcR={90} arc={1} dIn fOff={[2, 78]}>
          <Tri pts={[A, B, E]} fill={AMBER} o={0.3 * tint * (1 - spin)} stroke={AMBER_D} sw={7} dash="14 10" so={tint * (1 - 0.5 * spin)} />
          {f >= t0 && <SpinTri deg={90 * spin} o={1} />}
          <Seg a={D} b={lerp(D, G, ext)} color={AMBER_D} w={8} dash="14 10" o={ext > 0 ? 1 : 0} />
          <Dot p={G} r={11} color={AMBER_D} o={ext} />
          <Lbl p={off(G, -50, 10)} text="G" color={AMBER_D} o={ext} />
          <Lbl p={[216, 212]} text="2" color={AMBER_D} o={dg} />
          <RightMark at={D} a={A} b={G} o={rmG} color={AMBER_D} s={28} />
          <RightMark at={D} a={A} b={Cc} o={rmC} color={C.ink} s={28} />
          <Arc v={A} a={B} b={E} r={150} color={AMBER_D} o={a3} w={8} />
          <Arc v={A} a={F} b={D} r={150} color={BLUE} o={a3} w={8} />
          <Arc v={A} a={D} b={G} r={150} color={AMBER_D} o={dag} w={8} />
          <Arc v={A} a={G} b={F} r={200} color={C.violet} o={gaf} w={8 + 6 * both} />
          <Lbl p={[392, 516]} text="45°" color={C.violet} size={48} o={gaf} />
          <Tri pts={[A, E, F]} fill="none" o={0} stroke={C.primary} sw={8} so={o1} />
          <Tri pts={[A, G, F]} fill="none" o={0} stroke={C.violet} sw={8} so={o2} dash="16 10" />
          <Ticks a={A} b={E} n={2} color={C.primary} o={tk} />
          <Ticks a={A} b={G} n={2} color={C.violet} o={tk} />
          <Seg a={A} b={F} color={C.ink} w={5} o={sh * 0.7} dash="2 12" />
          <Brk a={off(G, 0, -26)} b={off(F, 0, -26)} color={AMBER_D} o={gf} s={1} />
          <Lbl p={[650, 104]} text="2+x" color={AMBER_D} size={48} o={gf} />
          <Brk a={off(D, 0, 36)} b={off(F, 0, 36)} color={BLUE} o={dfx} s={-1} />
          <Lbl p={[mid(D, F)[0], 226]} text="x" color={BLUE} o={dfx} size={52} />
          <Lbl p={[mid(E, F)[0] + 88, mid(E, F)[1] + 16]} text="2+x" color={C.ink} size={48} o={ef} />
        </Fig>
      </Stage>
    </>
  );
};

const SolPyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { E, F, C: Cc } = G1;
  const sh = ease(f, w(0, 'triangle'), 14);
  const cancel = f >= w(3, 'cancels');
  const eq3 = cancel
    ? '\\begin{aligned}&16+36-12x+\\cancel{x^2}\\\\&=4+4x+\\cancel{x^2}\\end{aligned}'
    : '\\begin{aligned}&16+36-12x+x^2\\\\&=4+4x+x^2\\end{aligned}';
  return (
    <>
      <EqS x={1040} y={100} parts={[['4^2', w(2, 'four')], ['+(6-x)^2', w(2, 'plus')], ['=(2+x)^2', w(2, 'equals')]]} />
      <Eq x={1040} y={200} start={w(3, 'expand')} tex={eq3} />
      <Eq x={1040} y={410} start={w(4, 'fifty')} tex={'52-12x=4+4x'} />
      <EqS x={1040} y={500} parts={[['16x', w(5, 'sixteen')], ['=48', w(5, 'forty')]]} />
      <EqS x={1040} y={590} color={C.green} parts={[['x=', w(5, 'x', 0, 0, 1)], ['3', w(5, 'three')]]} />
      <Stage>
        <Fig dim={0.45} arc={0} ef={1}>
          <Tri pts={[E, Cc, F]} fill={C.violet} o={0.3 * sh} stroke={C.violet} sw={7} so={sh} />
          <Seg a={E} b={F} color={C.ink} w={10} o={1} />
          <RightMark at={Cc} a={E} b={F} o={sh} color={C.ink} s={30} />
          <Lbl p={[1000, mid(E, Cc)[1]]} text="4" color={C.violet} o={ease(f, w(1, 'four'), 10)} />
          <Lbl p={[mid(F, Cc)[0], 112]} text="6−x" color={C.violet} o={ease(f, w(1, 'minus x', 1), 10)} size={52} />
          <Lbl p={[mid(E, F)[0] - 58, mid(E, F)[1] + 40]} text="2+x" color={C.violet} o={ease(f, w(1, 'plus x', 0, 0), 10)} size={52} />
          <Lbl p={[476, 205]} text="x" color={BLUE} o={ease(f, w(1, 'minus x', 1), 10)} size={52} />
        </Fig>
      </Stage>
    </>
  );
};

const SolEnd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { A, D, F, E } = G1;
  const G: Pt = gp(G1, -2, 6);
  const five = w(0, 'five');
  return (
    <>
      <EqS y={130} parts={[['EF=2', w(0, 'two')], ['+3', w(0, 'three')], ['=5', five]]} />
      <Chip x={1020} y={240} start={w(0, 'same')} color={C.green} size={52}>✓ same answer</Chip>
      <ChoiceRow y={400} start={() => -20} hi={2} hs={five} />
      <Card y={610} start={w(1, 'pick')} border={C.violet} size={48}>
        <div>45° in a square&apos;s corner?</div>
        <div><b style={{ color: C.violet }}>Spin a triangle.</b></div>
      </Card>
      <Answer x={1760} y={250} value="5" start={lineEnd(scene, 0)} chime={CHIME} />
      <Stage>
        <Fig dIn>
          <Tri pts={[A, G, F]} fill={C.violet} o={0.3} stroke={C.violet} sw={8} so={1} />
          <Seg a={D} b={G} color={AMBER_D} w={8} dash="14 10" o={1} />
          <Dot p={G} r={11} color={AMBER_D} o={1} />
          <Lbl p={off(G, -50, 10)} text="G" color={AMBER_D} o={1} />
          <Seg a={A} b={G} color={C.violet} w={9} o={1} />
          <Seg a={E} b={F} color={C.green} w={10} o={ease(f, five, 8)} />
          <Brk a={off(G, 0, -26)} b={off(F, 0, -26)} color={C.violet} o={ease(f, w(0, 'same'), 10)} s={1} />
          <Lbl p={[650, 104]} text="5" color={C.violet} o={ease(f, w(0, 'same'), 10)} />
          <Lbl p={[mid(E, F)[0] - 58, mid(E, F)[1] + 40]} text="5" color={C.green} o={ease(f, five, 10)} />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { A, B, C: Cc, D, E } = G1;
  const n1 = w(1, 'choice'), n3 = w(3, 'choice'), n5 = w(5, 'choice'), n6 = w(6, 'choice'); // next case starts: fade the old panel
  // F steps with the new header, so header and figure always show the same choice
  const t1 = w(1, 'copying'), t3 = n3, t5 = n5, t6 = n6;
  const b4 = w(3, 'equal to'); // DF = 4 is said
  // F STEPS between spots (no tween); df = DF in units
  const df = f < t1 ? 3 : f < t3 ? 2 : f < t5 ? 4 : f < t6 ? 6 : X6;
  const F: Pt = [320 + 104 * df, 156];
  const caseD = df === 2, caseB = df === 4, caseA = df === 6, caseE = df === X6;
  const fOff: Pt = caseA ? [-50, -46] : caseE ? [26, 76] : caseD ? [30, 76] : caseB ? [-6, 68] : [0, 58];
  const verdict = (start: number, endF: number, children: React.ReactNode) => {
    const o = ease(f, start, 10) * (1 - ease(f, endF, 8));
    return o > 0 ? <div style={{ position: 'absolute', left: 1060, top: 300, width: 820, opacity: o, color: C.red, fontSize: 56, fontWeight: 900, lineHeight: 1.25 }}>{children}</div> : null;
  };
  const hdr = (y: number, tex: string, start: number, end: number) => <Eq x={1060} y={y} start={start} out={end} size={56} color={C.red} tex={tex} />;
  const dl = (start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end, 8));
  return (
    <>
      <Card y={110} start={w(0, 'wrong')} out={n1} size={48} border={C.red}>
        <div>F in a wrong spot</div>
        <div>→ the angle is <b style={{ color: C.red }}>not 45°</b></div>
      </Card>
      {hdr(110, '\\text{D: }4\\sqrt2', w(1, 'four root'), n3)}
      <Eq x={1060} y={200} start={w(1, 'onto')} out={n3} size={56} tex={'\\sqrt{4^2+4^2}=4\\sqrt2'} />
      {verdict(w(2, 'not'), n3, <>≈ 53°, not 45° ✗</>)}
      {hdr(110, '\\text{B: }2\\sqrt5', w(3, 'two root'), n5)}
      <Eq x={1060} y={200} start={w(3, 'copying')} out={n5} size={56} tex={'\\sqrt{4^2+2^2}=2\\sqrt5'} />
      {verdict(w(4, 'about'), n5, <>≈ 38°, too narrow ✗</>)}
      {hdr(110, '\\text{A: }4', w(5, 'four'), n6)}
      <Eq x={1060} y={200} start={w(5, 'puts')} out={n6} size={56} tex={'EF=EC=4'} />
      {verdict(w(5, 'not'), n6, <><span style={{ color: C.green }}>AC: 45° with AB</span><br />EAC ≈ 27° ✗</>)}
      {hdr(110, '\\text{E: }6', w(6, 'six'), 1e9)}
      <Eq x={1060} y={200} start={w(6, 'guessing')} size={56} tex={'EF=6\\ (\\text{the side})'} />
      {verdict(w(6, 'fifty'), 1e9, <>≈ 57°, not 45° ✗</>)}
      <Stage>
        <Fig F={F} fOff={fOff} ae={1} af={1} ef={1} arc={df === 3 ? 1 : 0} f={1} labels={1}>
          {caseD && <Brk a={D} b={F} color={C.red} o={dl(t1, t3)} s={-1} />}
          {caseD && <Lbl p={[424, 108]} text="2" color={C.red} o={dl(t1, t3)} />}
          {caseD && <Lbl p={[736, 108]} text="4" color={C.violet} o={dl(w(1, 'onto'), t3)} />}
          {(caseD || caseB) && <Lbl p={[1000, mid(E, Cc)[1]]} text="4" color={C.violet} o={dl(caseD ? w(1, 'onto') : t3, t5)} />}
          {caseD && <Arc v={A} a={E} b={F} r={150} color={C.red} o={ease(f, w(2, 'fifty'), 10)} w={8} text="≈ 53°" tr={235} ts={48} />}
          {caseB && <Brk a={D} b={F} color={C.red} o={dl(b4, t5)} s={-1} />}
          {caseB && <Lbl p={[528, 108]} text="4" color={C.red} o={dl(b4, t5)} />}
          {caseB && <Lbl p={[840, 108]} text="2" color={C.violet} o={dl(w(3, 'copying'), t5)} />}
          {caseB && <Arc v={A} a={E} b={F} r={150} color={C.red} o={ease(f, w(4, 'thirty'), 10)} w={8} text="≈ 38°" tr={235} ts={48} />}
          {caseA && <Seg a={A} b={Cc} color={C.green} w={9} o={ease(f, w(5, 'diagonal'), 10)} />}
          {caseA && <Arc v={A} a={B} b={Cc} r={110} color={C.green} o={ease(f, w(5, 'forty'), 10)} w={8} />}
          {caseA && <Arc v={A} a={E} b={Cc} r={175} color={C.red} o={ease(f, w(5, 'not'), 10)} w={8} text="≈ 27°" tr={265} ts={48} />}
          {caseE && <Lbl p={off(mid(E, F), 56, -26)} text="6" color={C.red} o={ease(f, w(6, 'six'), 10)} />}
          {caseE && <Arc v={A} a={E} b={F} r={150} color={C.red} o={ease(f, w(6, 'fifty'), 10)} w={8} text="≈ 57°" tr={235} ts={48} />}
        </Fig>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const eo = ease(f, w(0, 'b e'), 10);
  const fo = ease(f, w(1, 'e a f'), 10);
  return (
    <>
      <Card x={1050} w={830} y={110} start={4} size={48}>
        Now square {T('ABCD', 48)} has side {T('15', 48)} and {T('BE=10', 48)}. {T('\\angle EAF=45^\\circ', 48)}. What is {T('EF', 48)}?
      </Card>
      <Stage>
        <Fig g={GV} tri={ease(f, 2, 20)} side={ease(f, w(0, 'fifteen'), 10)} beLab={ease(f, w(0, 'ten'), 10)} e={eo} ae={eo} f={fo} af={fo} ef={fo} arc={ease(f, w(1, 'forty'), 12)} q={ease(f, w(1, 'e f'), 10)} />
      </Stage>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const A = GV.A;
  const P: Pt = gp(GV, 3, 2);
  const Q: Pt = gp(GV, 1, 5);
  const b0 = w(0, 'small');
  const s = [0, 1, 2, 3, 4].map((k) => ease(f, b0 + 14 * k, 10));
  const stO = 1 - ease(f, w(1, 'turn'), 10);
  const ap = ease(f, w(1, 'turn'), 12);
  const pq = ease(f, w(1, 'two left'), 14);
  const qO = ease(f, w(1, 'we land'), 10);
  const ext = ease(f, w(2, 'five up'), 28);
  const df = ease(f, w(2, 'is three'), 10);
  const l5 = ease(f, w(4, 'pythagoras'), 10);
  const l13 = ease(f, w(4, 'thirteen'), 10);
  const Fv = GV.F;
  const Cc = GV.C;
  return (
    <>
      <EqS x={1075} y={90} parts={[['(15,\\,10)=', w(0, 'ten')], ['5\\times(3,\\,2)', w(0, 'three')]]} />
      <Eq x={1075} y={165} start={w(1, 'two left')} color={BLUE} tex={'(3,\\,2)\\to(-2,\\,3)'} />
      <Eq x={1075} y={240} start={w(1, 'one right')} color={C.violet} tex={"Q'=(1,\\,5)"} />
      <Eq x={1075} y={315} start={w(2, 'three')} color={C.violet} tex={'15\\div5=3'} />
      <EqS x={1075} y={395} parts={[['EF=', w(3, 'e f')], ['BE', w(3, 'b e')], ['+DF', w(3, 'plus')]]} />
      <EqS x={1075} y={470} parts={[['=10', w(3, 'ten')], ['+3', w(3, 'three')], ['=13', w(3, 'thirteen')]]} />
      <Eq x={1075} y={560} start={w(4, 'pythagoras')} tex={'15-10=5,\\ \\ 15-3=12'} />
      <Eq x={1075} y={650} start={w(4, 'five')} tex={'5^2+12^2=25+144'} />
      <Eq x={1075} y={740} start={w(4, 'thirteen')} color={C.green} tex={'=169=13^2'} />
      <Answer x={1760} y={390} value="13" start={lineEnd(scene, 3)} chime={CHIME} />
      <Stage>
        <Fig g={GV} side={1} beLab={1} af={ext > 0 ? 0.6 : 1} arc={1 - ap}>
          {[0, 1, 2, 3, 4].map((k) => (
            <Arrow key={k} a={gp(GV, 3 * k, 2 * k)} b={gp(GV, 3 * k + 3, 2 * k + 2)} color={k % 2 ? AMBER : AMBER_D} p={s[k]} o={stO} w={9} />
          ))}
          <Arrow a={A} b={P} color={AMBER_D} p={ap} o={1 - stO} w={9} />
          <Arrow a={P} b={Q} color={C.violet} p={pq} w={9} />
          <Dot p={P} r={9} color={AMBER_D} o={ap} />
          <Dot p={Q} r={9} color={C.violet} o={qO} />
          <Lbl p={off(P, 40, 36)} text="P′" color={AMBER_D} size={48} o={ap} />
          <Lbl p={off(Q, 58, -22)} text="Q′" color={C.violet} size={48} o={qO} />
          <Seg a={Q} b={lerp(Q, Fv, ext)} color={C.violet} w={8} dash="14 10" o={ext > 0 ? 1 : 0} />
          <Brk a={off(GV.D, 0, 26)} b={off(Fv, 0, 26)} color={BLUE} o={df} s={1} />
          <Lbl p={[mid(GV.D, Fv)[0], 232]} text="3" color={BLUE} o={df} />
          <Lbl p={[1000, mid(GV.E, Cc)[1]]} text="5" color={C.violet} o={l5} />
          <Lbl p={[mid(Fv, Cc)[0], 112]} text="12" color={C.violet} o={l5} />
          <Lbl p={[mid(GV.E, Fv)[0] - 60, mid(GV.E, Fv)[1] + 36]} text="13" color={C.ink} o={l13} />
          <RightMark at={Cc} a={GV.E} b={Fv} o={l5} color={C.ink} s={26} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, skip = 0, o = 0, nth = 0) => wf(scene, i, p, skip, o, nth);
  const { A, B, D, E, F, C: Cc } = G1;
  const arrow = ease(f, w(0, 'spin'), 14);
  const spin = ease(f, w(0, 'quarter'), 40);
  const b2 = ease(f, w(1, 'two pieces'), 14);
  const rt = ease(f, w(1, 'pythagoras'), 12);
  return (
    <>
      <Card y={110} start={w(0, 'see')} border={AMBER_D} size={48}>
        <div>45° in the corner</div>
        <div><b style={{ color: AMBER_D }}>spin a triangle ↺ 90°</b></div>
      </Card>
      <Eq y={330} start={w(1, 'sum')} size={58} color={C.violet} tex={'EF=BE+DF'} />
      <Chip x={1020} y={450} start={w(1, 'pythagoras')} color={C.blue} size={50}>+ Pythagoras</Chip>
      <Stage>
        <Fig arcText={false} dIn fOff={[2, 78]}>
          <Tri pts={[A, B, E].map((p) => rot(p, A, 90 * spin))} fill={AMBER} o={0.4 * arrow} stroke={AMBER_D} sw={7} so={arrow} />
          {arrow > 0 && <path d={`M ${A[0] + 170} ${A[1] - 40} A 175 175 0 0 0 ${A[0] + 60} ${A[1] - 165}`} fill="none" stroke={AMBER_D} strokeWidth={9} opacity={arrow} />}
          {arrow > 0 && <path d={`M ${A[0] + 40} ${A[1] - 150} L ${A[0] + 62} ${A[1] - 168} L ${A[0] + 80} ${A[1] - 150}`} fill="none" stroke={AMBER_D} strokeWidth={9} strokeLinecap="round" opacity={arrow} />}
          <Brk a={off(D, 0, 36)} b={off(F, 0, 36)} color={BLUE} o={b2} s={-1} />
          <Tri pts={[E, Cc, F]} fill={C.violet} o={0.3 * rt} stroke={C.violet} sw={7} so={rt} />
          <RightMark at={Cc} a={E} b={F} o={rt} color={C.ink} s={30} />
          <Lbl p={[476, 232]} text="DF" color={BLUE} size={48} o={b2} />
          <Lbl p={[1010, 676]} text="BE" color={C.violet} size={48} o={b2} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(G1, <>Side {T('6', 48)}, {T('BE=2', 48)}, {T('\\angle EAF=45^\\circ', 48)}. Find {T('EF', 48)}.</>, true),
  'sol1-grid': SolGrid,
  'sol1-angle': SolAngle,
  'sol1-length': SolLength,
  'sol2-spin': SolSpin,
  'sol2-pyth': SolPyth,
  'sol2-end': SolEnd,
  traps: Traps,
  variant: Variant,
  try2: makePause(GV, <>Side {T('15', 48)}, {T('BE=10', 48)}, {T('\\angle EAF=45^\\circ', 48)}. Find {T('EF', 48)}.</>, false),
  'variant-answer': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook + the square with 6, 2, 45° and a red "?" on EF. No answer, no grid.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find the', <span key="a">Slanted <span style={{ color: C.red }}>Side</span></span>]}>
    <svg viewBox="215 60 830 800" style={{ width: '100%', height: '100%' }}>
      <Fig g={G1} side={1} beLab={1} q={1} arcText />
    </svg>
  </ThumbFrame>
);

export type { Scene };
