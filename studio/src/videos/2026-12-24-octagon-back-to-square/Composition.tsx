import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-octagon-back-to-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const AMB = C.amber; // legs
const VIO = C.violet; // octagon sides
const GRN = C.primary; // slid square, the answer's side
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws when it isn't there. */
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
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry: a 560 px square, legs L, straight octagon sides 560 - 2L ----------
const SQ = 560;
const L_Q = 180; // off-scale figure (before the pause): the straight sides look about 200 px
const L_S = 164; // true scale: legs 164, straight sides and slanted cuts 232
const legAt = (m: number) => lerp(L_Q, L_S, m);
const SGN: Pt[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; // TL, TR, BR, BL
const tris = (L: number): Pt[][] => [
  [[0, 0], [L, 0], [0, L]],
  [[SQ, 0], [SQ, L], [SQ - L, 0]],
  [[SQ, SQ], [SQ - L, SQ], [SQ, SQ - L]],
  [[0, SQ], [0, SQ - L], [L, SQ]],
];
const octV = (L: number): Pt[] => [[L, 0], [SQ - L, 0], [SQ, L], [SQ, SQ - L], [SQ - L, SQ], [L, SQ], [0, SQ - L], [0, L]];
const sides = (L: number): [Pt, Pt][] => octV(L).map((a, i, v) => [a, v[(i + 1) % 8]] as [Pt, Pt]);

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ p, text, color = C.ink, size = 56, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={Math.max(48, size)} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
const Pg: React.FC<{ pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ pts, fill, fo = 1, stroke, w = 6, o = 1, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {fill && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fo} />}
      {stroke && <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />}
    </g>
  );
const Tk: React.FC<{ a: Pt; b: Pt; o?: number; color?: string }> = ({ a, b, o = 1, color = C.ink }) => {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n: Pt = [-(b[1] - a[1]) / d, (b[0] - a[0]) / d];
  return <Seg a={[m[0] - n[0] * 14, m[1] - n[1] * 14]} b={[m[0] + n[0] * 14, m[1] + n[1] * 14]} color={color} w={6} o={o} />;
};
/** Angle arc at v from direction a0 to a1 (degrees, screen coordinates, y down). */
const Arc: React.FC<{ v: Pt; a0: number; a1: number; r?: number; color?: string; o?: number; w?: number }> = ({ v, a0, a1, r = 44, color = AMB, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const q = (a: number): Pt => [v[0] + r * Math.cos((a * Math.PI) / 180), v[1] + r * Math.sin((a * Math.PI) / 180)];
  const s = q(a0);
  const e = q(a1);
  return <path d={`M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

// ---------- HTML helpers ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline; each fades in at its own frame (a value shows only when said). */
const EqS: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; box?: string; center?: boolean }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF, box, center = false }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const inner = (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 56, fontWeight: 800, color: col }}>
            <Tex tex={t} size={size} color={col} />
          </span>
        );
      })}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {box ? <div style={{ border: `6px solid ${box}`, borderRadius: 18, padding: '4px 22px', background: C.card }}>{inner}</div> : inner}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, solid = false, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: solid ? color : C.card, color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const CH = ['4+2\\sqrt2', '4+4\\sqrt2', '8+2\\sqrt2', '8+4\\sqrt2', '4+8\\sqrt2'];
/** Choice chip: letter + KaTeX. `bad` strikes it red from that frame. */
const ChoiceChip: React.FC<{ i: number; x: number; y: number; start: number; bad?: number; end?: number }> = ({ i, x, y, start, bad = INF, end = INF }) => {
  const f = useCurrentFrame();
  const struck = f >= bad;
  const col = struck ? RED : C.ink;
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', background: struck ? 'rgba(239,67,67,0.10)' : C.card, border: `5px solid ${struck ? RED : C.line}`, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
      <span style={{ color: struck ? RED : MUTED, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
      <Tex tex={struck ? `\\cancel{${CH[i]}}` : CH[i]} size={56} color={col} />
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; w: number; start?: number; pulse?: (i: number) => number }> = ({ x, y, w, start = 0, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CH.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start + i * 3, 10), background: C.card, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 48, fontWeight: 800, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={56} />
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; start?: number; m?: [number, number] }> = ({ x, y, w, start = 0, m = [-999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A regular octagon with <ColMark on={m[0]}>side length 4</ColMark> is made by cutting four equal triangles off the corners of a square, as shown. <ColMark on={m[1]}>What is the side length of the square?</ColMark>
    </div>
  );
};

/** Variant card: the 6 shows only once it is spoken. */
const VCard: React.FC<{ x: number; y: number; w: number; start: number; six: number }> = ({ x, y, w, start, six }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Another regular octagon, with side length <span style={{ opacity: ease(f, six, 6), fontWeight: 800 }}>6</span>, is cut from a square. What is the side length of its square?
    </div>
  );
};

const NotScale: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 700, color: MUTED, opacity: o, whiteSpace: 'nowrap' }}>Not drawn to scale</div>
);

/** Green answer pill with a chime. `bFrom` adds the choice letter from that frame. */
const AnswerPill: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; bFrom?: number }> = ({ x, y, start, chime, tex, bFrom }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: OK, color: '#fff', borderRadius: 999, padding: '8px 40px', display: 'flex', alignItems: 'center', gap: 22, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {bFrom !== undefined && f >= bFrom && <span style={{ fontSize: 58, fontWeight: 900 }}>B</span>}
          <Tex tex={tex} size={72} />
        </div>
      )}
    </>
  );
};

// ---------- the figure ----------
type FigP = {
  ox: number;
  oy: number;
  k: number;
  m?: number; // 0 = off-scale legs (180), 1 = true scale (164)
  lift?: number; // corners pushed outward
  slide?: number; // corners slid to the centre, right angles meeting
  triO?: number;
  triOn?: number[];
  triDim?: number; // opacity of the triangles not in `hi`
  hi?: number[];
  octO?: number;
  glow?: number;
  cuts?: number; // dashed cut lines
  ghost?: number; // dashed outlines where the corners were
  sqDash?: boolean;
  children?: (P: (u: Pt) => Pt, L: number) => React.ReactNode;
};
const Fig: React.FC<FigP> = ({ ox, oy, k, m = 0, lift = 0, slide = 0, triO = 1, triOn = [0, 1, 2, 3], triDim = 1, hi, octO = 1, glow = 0, cuts = 0, ghost = 0, sqDash = false, children }) => {
  const L = legAt(m);
  const P = (u: Pt): Pt => [ox + u[0] * k, oy + u[1] * k];
  const oct = octV(L).map(P);
  const T = tris(L);
  const moved = lift > 0.001 || slide > 0.001; // sin(pi) leaves 1e-16
  return (
    <g>
      <Pg pts={[[0, 0], [SQ, 0], [SQ, SQ], [0, SQ]].map((u) => P(u as Pt))} stroke={C.ink} w={4} dash={sqDash ? '14 12' : undefined} />
      {glow > 0 && <Pg pts={oct} stroke={GRN} w={22} o={glow} />}
      <Pg pts={oct} fill={VIO} fo={0.14} stroke={VIO} w={8} o={octO} />
      {T.map((t, i) => {
        const dx = SGN[i][0] * lift * 70 - SGN[i][0] * (SQ / 2) * slide;
        const dy = SGN[i][1] * lift * 70 - SGN[i][1] * (SQ / 2) * slide;
        const dim = hi && !hi.includes(i) ? triDim : 1;
        return (
          <g key={i}>
            {ghost > 0 && moved && <Pg pts={t.map(P)} stroke={AMB} w={4} o={0.6 * ghost} dash="10 10" />}
            {triOn.includes(i) && <Pg pts={t.map((u) => P([u[0] + dx, u[1] + dy]))} fill={AMB} fo={0.38} stroke={AMB} w={6} o={triO * dim} />}
            <Seg a={P(t[1])} b={P(t[2])} color={C.ink} w={4} dash="10 10" o={moved ? 0 : cuts} />
          </g>
        );
      })}
      {children?.(P, L)}
    </g>
  );
};

/** Colored brackets along the square's bottom edge: leg | octagon side | leg, with each label right under its own bracket. */
const BottomSegs: React.FC<{ P: (u: Pt) => Pt; L: number; labels: [string, string, string]; o: number[]; lo?: number[]; size?: number }> = ({ P, L, labels, o, lo = o, size = 52 }) => {
  const xs = [0, L, SQ - L, SQ];
  const cols = [AMB, VIO, AMB];
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const a = P([xs[i], SQ]);
        const b = P([xs[i + 1], SQ]);
        return (
          <g key={i}>
            <Seg a={[a[0], a[1] + 14]} b={[b[0], b[1] + 14]} color={cols[i]} w={12} o={o[i]} />
            <Lbl p={[(a[0] + b[0]) / 2, a[1] + 54]} text={labels[i]} color={cols[i] === AMB ? '#c27d00' : VIO} size={size} o={lo[i]} />
          </g>
        );
      })}
    </g>
  );
};

const FQ = { ox: 100, oy: 170, k: 1 }; // question layout: figure left, card right
const FS = { ox: 280, oy: 170, k: 1 }; // solution layout: room for labels under the bottom side
const FP = { ox: 60, oy: 290, k: 0.6 }; // pause layout: small figure, card, countdown

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, wf(scene, 0, 'octagon') - 4, 20);
  return (
    <>
      <Stage>
        <Fig ox={700} oy={200} k={1} lift={lift} cuts={ease(f, 4, 12)} ghost={1} />
      </Stage>
      <NotScale x={1400} y={740} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, 0, 26);
  const cut = wf(scene, 1, 'cut off');
  const lift = Math.sin(Math.PI * cv((f - cut) / 40, 0, 1)) * 0.8 + (1 - g);
  const four = wf(scene, 2, 'four');
  const sq = wf(scene, 3, 'side length');
  const ticks = ease(f, wf(scene, 2, 'regular'), 10);
  return (
    <>
      <Stage>
        <Fig ox={lerp(700, FQ.ox, g)} oy={lerp(200, FQ.oy, g)} k={1} lift={lift} cuts={1} ghost={1}>
          {(P, L) => (
            <>
              {sides(L).map(([a, b], i) => <Tk key={i} a={P(a)} b={P(b)} o={ticks} color={VIO} />)}
              <Lbl p={[P([SQ, SQ / 2])[0] + 52, P([SQ, SQ / 2])[1]]} text="4" color={VIO} size={64} o={ease(f, four, 10)} />
              <Seg a={[P([0, SQ])[0], P([0, SQ])[1] + 24]} b={[P([SQ, SQ])[0], P([SQ, SQ])[1] + 24]} color={GRN} w={12} o={ease(f, sq, 10)} />
              <Lbl p={[P([SQ / 2, SQ])[0], P([SQ / 2, SQ])[1] + 68]} text="?" color={GRN} size={72} o={ease(f, sq, 10)} />
            </>
          )}
        </Fig>
      </Stage>
      <QCard x={790} y={130} w={1070} start={12} m={[wf(scene, 2, 'side length'), sq]} />
      <ChoiceRow x={790} y={510} w={1070} start={20} pulse={(i) => [wf(scene, 4, 'four plus two'), wf(scene, 4, 'four plus four'), wf(scene, 4, 'eight plus two'), wf(scene, 5, 'eight plus four'), wf(scene, 5, 'four plus eight')][i]} />
      <NotScale x={790} y={765} o={ease(f, 40, 10)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.15);
  const t1 = at(scene, 0, 0.9);
  const slant = wf(scene, 1, 'slanted');
  const straight = wf(scene, 1, 'straight');
  const whole = wf(scene, 1, 'whole');
  const pulse = (a: number) => Math.sin(Math.PI * cv((f - a) / 30, 0, 1));
  return (
    <>
      <Stage>
        <Fig ox={FQ.ox} oy={FQ.oy} k={1} cuts={1}>
          {(P, L) => {
            const S = sides(L);
            return (
              <>
                {S.map(([a, b], i) => {
                  const st = t0 + ((t1 - t0) * i) / 7;
                  const flash = Math.sin(Math.PI * cv((f - st) / 14, 0, 1));
                  return (
                    <g key={i}>
                      <Seg a={P(a)} b={P(b)} color={VIO} w={18} o={flash * 0.8} />
                      <Tk a={P(a)} b={P(b)} o={ease(f, st, 6)} color={VIO} />
                    </g>
                  );
                })}
                <Seg a={P(S[5][0])} b={P(S[5][1])} color={GRN} w={20} o={pulse(slant)} />
                <Seg a={P(S[2][0])} b={P(S[2][1])} color={GRN} w={20} o={pulse(straight)} />
                <Seg a={[P([0, SQ])[0], P([0, SQ])[1] + 24]} b={[P([SQ, SQ])[0], P([SQ, SQ])[1] + 24]} color={GRN} w={14} o={ease(f, whole, 10)} />
                <Lbl p={[P([SQ, SQ / 2])[0] + 52, P([SQ, SQ / 2])[1]]} text="4" color={VIO} size={64} />
                <Lbl p={[P([SQ / 2, SQ])[0], P([SQ / 2, SQ])[1] + 68]} text="?" color={GRN} size={72} o={ease(f, whole, 10)} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <QCard x={790} y={130} w={1070} start={-30} />
      <ChoiceRow x={790} y={510} w={1070} start={-30} />
      <NotScale x={790} y={765} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig {...FP} cuts={1}>
        {(P, L) => (
          <>
            {sides(L).map(([a, b], i) => <Tk key={i} a={P(a)} b={P(b)} color={VIO} />)}
            <Lbl p={[P([SQ, SQ / 2])[0] + 44, P([SQ, SQ / 2])[1]]} text="4" color={VIO} size={56} />
          </>
        )}
      </Fig>
    </Stage>
    <NotScale x={60} y={680} />
    <div style={{ position: 'absolute', left: 520, top: 96, width: 830 }}>
      <QCard x={0} y={0} w={830} start={-30} />
    </div>
    <div style={{ position: 'absolute', left: 520, top: 494 }}>
      <ChoiceRow x={0} y={0} w={830} start={-30} />
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

const Sol1Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 6, 26);
  const segO = [ease(f, wf(scene, 0, 'triangle'), 10), ease(f, wf(scene, 0, 'octagon'), 10), ease(f, wf(scene, 0, 'triangle', 0, 0, 1), 10)];
  const four = ease(f, wf(scene, 1, 'four'), 10);
  const legs = ease(f, wf(scene, 1, 'legs'), 10);
  const right = ease(f, wf(scene, 2, 'right angle'), 10);
  const others = ease(f, wf(scene, 2, 'others'), 10);
  const dim = ease(f, wf(scene, 2, 'others'), 14);
  const same = ease(f, wf(scene, 3, 'match'), 10);
  const xs = ease(f, wf(scene, 3, 'x'), 10);
  const lab = (i: number): string => (xs > 0 && i !== 1 ? 'x' : i === 1 ? '4' : 'leg');
  return (
    <>
      <Stage>
        <Fig {...FS} m={m} cuts={0} triDim={1 - 0.65 * dim} hi={[3]}>
          {(P, L) => {
            const A = P([L, SQ]);
            const B = P([0, SQ - L]);
            const R = P([0, SQ]);
            return (
              <>
                <BottomSegs P={P} L={L} labels={[lab(0), lab(1), lab(2)]} o={segO} lo={[legs, four, legs]} />
                <Pg pts={[R, [R[0] + 44, R[1]], [R[0] + 44, R[1] - 44], [R[0], R[1] - 44]]} stroke={C.ink} w={5} o={right} />
                <Arc v={A} a0={180} a1={225} color={C.ink} o={others} />
                <Arc v={B} a0={90} a1={45} color={C.ink} o={others} />
                <Arc v={A} a0={180} a1={225} r={62} color={C.ink} o={same} />
                <Arc v={B} a0={90} a1={45} r={62} color={C.ink} o={same} />
                <Tk a={R} b={A} o={xs} color={AMB} />
                <Tk a={R} b={B} o={xs} color={AMB} />
                <Lbl p={[R[0] - 40, (R[1] + B[1]) / 2]} text="x" color="#c27d00" size={60} o={xs} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <EqS x={920} y={160} parts={[['\\text{each other angle} =', wf(scene, 2, 'others')]]} size={60} />
      <EqS x={920} y={260} parts={[['\\text{straight line}', wf(scene, 2, 'straight')], ['{}- \\text{octagon corner}', wf(scene, 2, 'minus')]]} size={60} />
    </>
  );
};

const Sol1Leg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const four = ease(f, wf(scene, 0, 'four'), 10);
  return (
    <>
      <Stage>
        <Fig {...FS} m={1} triDim={0.25} hi={[3]}>
          {(P, L) => {
            const A = P([L, SQ]);
            const B = P([0, SQ - L]);
            const R = P([0, SQ]);
            return (
              <>
                <Seg a={A} b={B} color={VIO} w={16} o={four} />
                <Lbl p={[(A[0] + B[0]) / 2 + 36, (A[1] + B[1]) / 2 - 36]} text="4" color={VIO} size={64} o={four} />
                <Pg pts={[R, [R[0] + 44, R[1]], [R[0] + 44, R[1] - 44], [R[0], R[1] - 44]]} stroke={C.ink} w={5} />
                <Lbl p={[(R[0] + A[0]) / 2, R[1] + 44]} text="x" color="#c27d00" size={60} />
                <Lbl p={[R[0] - 40, (R[1] + B[1]) / 2]} text="x" color="#c27d00" size={60} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <EqS x={920} y={170} parts={[['x^2 + x^2', wf(scene, 0, 'x squared')], ['= 4^2', wf(scene, 0, 'four squared')], ['= 16', wf(scene, 0, 'sixteen')]]} />
      <EqS x={920} y={290} parts={[['2x^2', wf(scene, 1, 'two x')], ['= 16', wf(scene, 1, 'sixteen')]]} />
      <EqS x={920} y={410} parts={[['x^2', wf(scene, 1, 'x squared', 0, 0, 1)], ['= 8', wf(scene, 1, 'eight')]]} />
      <EqS x={920} y={540} parts={[['\\sqrt{8}', wf(scene, 2, 'eight')], ['= \\sqrt{4}', wf(scene, 2, 'four')], ['\\times \\sqrt{2}', wf(scene, 2, 'times two', 1)]]} />
      <EqS x={920} y={660} parts={[['x =', wf(scene, 2, 'so x')], ['2\\sqrt2', wf(scene, 2, 'two root')]]} lastColor={GRN} box={GRN} />
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 0, 'two root two');
  const c2 = wf(scene, 0, 'plus four', 1);
  const c3 = wf(scene, 0, 'two root two', 0, 0, 1);
  const o = [ease(f, c1, 10), ease(f, c2, 10), ease(f, c3, 10)];
  return (
    <>
      <Stage>
        <Fig {...FS} m={1}>
          {(P, L) => <BottomSegs P={P} L={L} labels={['2√2', '4', '2√2']} o={o} size={52} />}
        </Fig>
      </Stage>
      <EqS x={920} y={170} parts={[['2\\sqrt2', c1], ['{}+ 4', c2], ['{}+ 2\\sqrt2', c3]]} />
      <AnswerPill x={920} y={300} start={wf(scene, 1, 'four')} chime={lineEnd(scene, 1)} tex={'4 + 4\\sqrt2'} bFrom={wf(scene, 2, 'choice b', 1)} />
      <EqS x={920} y={466} parts={[['\\sqrt2', wf(scene, 3, 'root two')], ['< 1\\dfrac12', wf(scene, 3, 'one and a half')]]} />
      <EqS x={1265} y={466} parts={[['4\\sqrt2 < 4 \\times 1\\dfrac12 = 6', wf(scene, 3, 'six')]]} />
      <EqS x={920} y={650} parts={[['\\text{side}', wf(scene, 3, 'so the side')], ['< 4 + 6', wf(scene, 3, 'four plus six')], ['= 10', wf(scene, 3, 'ten')]]} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = ease(f, wf(scene, 0, 'slide'), 70);
  const sqO = ease(f, wf(scene, 1, 'new square'), 12);
  const four = ease(f, wf(scene, 1, 'four'), 10);
  const diag = ease(f, wf(scene, 2, 'diagonal'), 10);
  const r2 = ease(f, wf(scene, 3, 'four root two'), 10);
  return (
    <>
      <Stage>
        <Fig {...FS} m={1} slide={sl} ghost={1}>
          {(P, L) => {
            const c = [P([SQ / 2, SQ / 2 - L]), P([SQ / 2 + L, SQ / 2]), P([SQ / 2, SQ / 2 + L]), P([SQ / 2 - L, SQ / 2])];
            const mid = P([SQ / 2, SQ / 2]);
            return (
              <>
                <Pg pts={c} fill={GRN} fo={0.22 * sqO} stroke={GRN} w={8} o={sqO} />
                <Lbl p={[(c[0][0] + c[1][0]) / 2 + 40, (c[0][1] + c[1][1]) / 2 - 40]} text="4" color="#0a9a68" size={64} o={four} />
                <Seg a={c[3]} b={mid} color={AMB} w={16} o={diag} />
                <Seg a={mid} b={c[1]} color={AMB} w={16} o={diag} />
                <circle cx={mid[0]} cy={mid[1]} r={10} fill={C.ink} opacity={diag} />
                <Lbl p={[mid[0], mid[1] - 48]} text="4√2" color={C.ink} size={56} o={r2} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <EqS x={920} y={190} parts={[['\\text{leg} + \\text{leg}', wf(scene, 2, 'two legs')]]} />
      <EqS x={920} y={310} parts={[['\\text{diagonal} = \\text{side} \\times \\sqrt2', wf(scene, 3, 'diagonal')]]} />
      <EqS x={920} y={420} parts={[['= 4\\sqrt2', wf(scene, 3, 'four root two')]]} />
      <EqS x={920} y={540} parts={[['4', wf(scene, 4, 'four')], ['{}+ 4\\sqrt2', wf(scene, 4, 'plus')]]} lastColor={GRN} box={GRN} />
      <Chip x={920} y={700} start={at(scene, 5, 0.05)} color={VIO} size={52}>
        need both legs together
      </Chip>
    </>
  );
};

// ---- traps: small true-scale figure at left, the wrong idea struck on the right ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ph = f < at(scene, 1, 0) ? 0 : f < at(scene, 3, 0) ? 1 : f < at(scene, 4, 0) ? 2 : 3;
  const letter = ['A', 'E', 'C', 'D'][ph];
  const tA = wf(scene, 0, 'just one');
  const tE = wf(scene, 1, 'wrong way');
  const tC = wf(scene, 3, 'took');
  const tD = wf(scene, 4, 'just one');
  const sw = (a: number) => f >= a;
  const phEnd = [at(scene, 1, 0), at(scene, 3, 0), at(scene, 4, 0), INF];
  return (
    <>
      <Chip x={60} y={140} start={0} color={RED} solid size={64} key={letter}>
        {letter}
      </Chip>
      <Stage>
        <Fig ox={60} oy={290} k={0.6} m={1} triDim={0.3} hi={ph === 1 || ph === 2 ? [3] : [0, 1, 2, 3]}>
          {(P, L) => {
            const a = P([0, SQ]);
            const b = P([L, SQ]);
            const c = P([SQ - L, SQ]);
            const d = P([SQ, SQ]);
            return (
              <>
                {ph === 0 && (
                  <>
                    <Seg a={[a[0], a[1] + 14]} b={[b[0], b[1] + 14]} color={AMB} w={12} o={ease(f, wf(scene, 0, 'one leg'), 8)} />
                    <Seg a={[b[0], b[1] + 14]} b={[c[0], c[1] + 14]} color={VIO} w={12} o={ease(f, wf(scene, 0, 'adds'), 8)} />
                    <Seg a={[c[0], c[1] + 14]} b={[d[0], d[1] + 14]} color={RED} w={12} dash="10 10" o={ease(f, wf(scene, 0, "square's"), 8)} />
                  </>
                )}
                {ph === 3 && <Seg a={[b[0], b[1] + 14]} b={[c[0], c[1] + 14]} color={VIO} w={12} o={ease(f, tD, 8)} />}
                {(ph === 1 || ph === 2) && <Seg a={P([L, SQ])} b={P([0, SQ - L])} color={VIO} w={12} />}
              </>
            );
          }}
        </Fig>
      </Stage>
      {/* A */}
      <ChoiceChip i={0} x={500} y={150} start={wf(scene, 0, 'four plus two')} bad={tA} end={phEnd[0]} />
      <Chip x={500} y={300} start={wf(scene, 0, 'one leg')} color={RED} end={phEnd[0]}>
        only one leg
      </Chip>
      <Chip x={500} y={430} start={wf(scene, 0, "square's")} color={OK} end={phEnd[0]}>
        a leg at both ends
      </Chip>
      {/* E */}
      <ChoiceChip i={4} x={500} y={150} start={wf(scene, 1, 'four plus eight')} bad={tE} end={phEnd[1]} />
      <EqS x={500} y={290} parts={[[sw(tE) ? '\\textcolor{#ef4343}{\\cancel{\\text{leg} = 4 \\times \\sqrt2}}' : '\\text{leg} = 4 \\times \\sqrt2', wf(scene, 1, 'four times')]]} end={phEnd[1]} />
      <EqS x={500} y={410} parts={[['\\text{leg} <', wf(scene, 2, 'shorter')], ['4', wf(scene, 2, 'than four', 1)]]} end={phEnd[1]} />
      <EqS x={500} y={530} parts={[['4 \\div \\sqrt2', wf(scene, 2, 'divide')], ['= 2\\sqrt2', wf(scene, 2, 'root two')]]} lastColor={OK} end={phEnd[1]} />
      {/* C */}
      <ChoiceChip i={2} x={500} y={150} start={wf(scene, 3, 'eight plus two')} bad={tC} end={phEnd[2]} />
      <EqS x={500} y={290} parts={[[sw(wf(scene, 3, 'like')) ? '\\textcolor{#ef4343}{\\cancel{\\text{leg} = 4}}' : '\\text{leg} = 4', wf(scene, 3, 'as four', 1)]]} end={phEnd[2]} />
      <EqS x={500} y={410} parts={[['\\textcolor{#ef4343}{4} + 4 + 2\\sqrt2', wf(scene, 3, 'as four', 1)]]} end={phEnd[2]} />
      {/* D */}
      <ChoiceChip i={3} x={500} y={150} start={wf(scene, 4, 'eight plus four')} bad={tD} />
      <EqS x={500} y={290} parts={[[sw(tD) ? '4 + \\textcolor{#ef4343}{\\cancel{4}} + 2\\sqrt2 + 2\\sqrt2' : '4 + 4 + 2\\sqrt2 + 2\\sqrt2', wf(scene, 4, 'counting')]]} />
      <Chip x={500} y={430} start={tD} color={RED}>
        just one octagon side
      </Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const q = wf(scene, 1, 'side length');
  return (
    <>
      <Stage>
        <Fig {...FQ} cuts={1}>
          {(P, L) => (
            <>
              {sides(L).map(([a, b], i) => <Tk key={i} a={P(a)} b={P(b)} color={VIO} />)}
              <Lbl p={[P([SQ, SQ / 2])[0] + 52, P([SQ, SQ / 2])[1]]} text="6" color={VIO} size={64} o={ease(f, six, 10)} />
              <Seg a={[P([0, SQ])[0], P([0, SQ])[1] + 24]} b={[P([SQ, SQ])[0], P([SQ, SQ])[1] + 24]} color={GRN} w={12} o={ease(f, q, 10)} />
              <Lbl p={[P([SQ / 2, SQ])[0], P([SQ / 2, SQ])[1] + 68]} text="?" color={GRN} size={72} o={ease(f, q, 10)} />
            </>
          )}
        </Fig>
      </Stage>
      <VCard x={790} y={200} w={1070} start={6} six={six} />
      <NotScale x={790} y={765} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig {...FP} cuts={1}>
        {(P, L) => (
          <>
            {sides(L).map(([a, b], i) => <Tk key={i} a={P(a)} b={P(b)} color={VIO} />)}
            <Lbl p={[P([SQ, SQ / 2])[0] + 44, P([SQ, SQ / 2])[1]]} text="6" color={VIO} size={56} />
            <Seg a={[P([0, SQ])[0], P([0, SQ])[1] + 18]} b={[P([SQ, SQ])[0], P([SQ, SQ])[1] + 18]} color={GRN} w={10} />
            <Lbl p={[P([SQ / 2, SQ])[0], P([SQ / 2, SQ])[1] + 58]} text="?" color={GRN} size={64} />
          </>
        )}
      </Fig>
    </Stage>
    <NotScale x={60} y={735} />
    <VCard x={520} y={200} w={830} start={-30} six={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c1 = wf(scene, 2, 'three root two');
  const c2 = wf(scene, 2, 'plus six', 1);
  const c3 = wf(scene, 2, 'three root two', 0, 0, 1);
  const o = [ease(f, c1, 10), ease(f, c2, 10), ease(f, c3, 10)];
  const hyp = ease(f, wf(scene, 0, 'six'), 10);
  const xl = ease(f, wf(scene, 0, 'x squared'), 10);
  const endF = lineEnd(scene, 3);
  return (
    <>
      <Stage>
        <Fig {...FS} m={1} triDim={0.3} hi={[3]}>
          {(P, L) => {
            const A = P([L, SQ]);
            const B = P([0, SQ - L]);
            const R = P([0, SQ]);
            return (
              <>
                <Seg a={A} b={B} color={VIO} w={16} o={hyp} />
                <Lbl p={[(A[0] + B[0]) / 2 + 36, (A[1] + B[1]) / 2 - 36]} text="6" color={VIO} size={64} o={hyp} />
                {xl > 0 && f < c1 && (
                  <>
                    <Lbl p={[(R[0] + A[0]) / 2, R[1] + 44]} text="x" color="#c27d00" size={60} o={xl} />
                    <Lbl p={[R[0] - 40, (R[1] + B[1]) / 2]} text="x" color="#c27d00" size={60} o={xl} />
                  </>
                )}
                <BottomSegs P={P} L={L} labels={['3√2', '6', '3√2']} o={o} size={52} />
              </>
            );
          }}
        </Fig>
      </Stage>
      <EqS x={920} y={150} parts={[['x^2 + x^2', wf(scene, 0, 'x squared')], ['= 36', wf(scene, 0, 'thirty')]]} />
      <EqS x={920} y={250} parts={[['x^2', wf(scene, 0, 'x squared', 0, 0, 1)], ['= 18', wf(scene, 0, 'eighteen')]]} />
      <EqS x={920} y={350} parts={[['\\sqrt{18}', wf(scene, 1, 'eighteen')], ['= \\sqrt{9}', wf(scene, 1, 'nine')], ['\\times \\sqrt{2}', wf(scene, 1, 'times two', 1)]]} />
      <EqS x={920} y={450} parts={[['x =', wf(scene, 1, 'each leg')], ['3\\sqrt2', wf(scene, 1, 'three root')]]} lastColor={GRN} />
      <EqS x={920} y={555} parts={[['3\\sqrt2', c1], ['{}+ 6', c2], ['{}+ 3\\sqrt2', c3]]} />
      <Win from={endF}>
        <Stage>
          <Confetti x={1200} y={780} start={endF} seed={7} />
        </Stage>
      </Win>
      <AnswerPill x={920} y={700} start={wf(scene, 3, 'six')} chime={endF} tex={'6 + 6\\sqrt2'} />
    </>
  );
};

const Win: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = [ease(f, wf(scene, 0, 'leg'), 10), ease(f, wf(scene, 0, 'octagon', 0, 0, 1), 10), ease(f, wf(scene, 0, 'leg', 0, 0, 1), 10)];
  const sl = ease(f, wf(scene, 1, 'two'), 40);
  const dim = fadeTo(f, at(scene, 2, 0), 0, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        <Stage>
          <Fig {...FS} m={1} slide={sl} ghost={1}>
            {(P, L) => <BottomSegs P={P} L={L} labels={['leg', 'side', 'leg']} o={o} size={48} />}
          </Fig>
        </Stage>
        <EqS x={920} y={190} parts={[['\\text{square side} =', wf(scene, 0, 'square', 0, 0, 1)]]} size={56} />
        <EqS x={920} y={300} parts={[['\\text{leg}', wf(scene, 0, 'leg')], ['{}+ \\text{octagon side}', wf(scene, 0, 'octagon', 0, 0, 1)], ['{}+ \\text{leg}', wf(scene, 0, 'leg', 0, 0, 1)]]} size={56} />
        <EqS x={920} y={470} parts={[['2\\ \\text{legs} =', wf(scene, 1, 'two')], ['\\text{octagon side} \\times \\sqrt2', wf(scene, 1, 'times')]]} size={56} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-parts': Sol1Parts,
  'sol1-leg': Sol1Leg,
  'sol1-answer': Sol1Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the square with its four corners dashed and the octagon's side 4. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Undo the', <span key="l" style={{ color: VIO }}>Cuts</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      <Fig ox={30} oy={40} k={1} cuts={1} ghost={0}>
        {(P) => (
          <>
            <Lbl p={[P([SQ, SQ / 2])[0] + 38, P([SQ, SQ / 2])[1]]} text="4" color={VIO} size={72} />
          </>
        )}
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
