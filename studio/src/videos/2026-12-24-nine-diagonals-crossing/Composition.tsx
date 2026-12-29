import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage as Stg } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-diagonals-crossing';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const RX = 1060;
const CHS = [9, 12, 15, 18, 20];

// ---------- word timing (words.json): the frame of a spoken phrase, scene-relative; a missing phrase throws ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence) */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** frames of words spoken in this order (other words in between are skipped) */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** just after the last spoken word of line i (answer chimes go here) */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry ----------
type Pt = [number, number];
/** the hexagon of brief.md / verify.py: px = (90 + x, 848 - y), so no corner or corner ring touches the chapter pill */
const P: Pt[] = [[940, 518], [730, 148], [360, 198], [150, 488], [320, 788], [760, 808]];
/** the nine-corner shape of verify.py (Q), y flipped */
const QRAW: Pt[] = [[103, 74], [80, 102], [43, 103], [11, 84], [1, 50], [11, 20], [40, 4], [75, 11], [101, 38]].map(([x, y]): Pt => [x, -y]);
/** scale a shape by k and put its top-left corner at (tx, ty) */
const fit = (V: Pt[], k: number, tx: number, ty: number): Pt[] => {
  const mx = Math.min(...V.map((p) => p[0])), my = Math.min(...V.map((p) => p[1]));
  return V.map(([x, y]): Pt => [tx + (x - mx) * k, ty + (y - my) * k]);
};
const VS = fit(P, 0.47, 90, 515); // small hexagon under the question band
const Q9 = fit(QRAW, 6, 300, 156);
const Q9S = fit(QRAW, 4.8, 110, 335);
/** diagonals of an n-gon as corner index pairs */
const dg = (n: number): [number, number][] =>
  range(n).flatMap((i) => range(n).filter((j) => j > i && j - i !== 1 && !(i === 0 && j === n - 1)).map((j): [number, number] => [i, j]));
const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
type D2 = [number, number];
const hit = (V: Pt[], d: D2, e: D2): Pt => {
  const [a, b, c, g] = [V[d[0]], V[d[1]], V[e[0]], V[e[1]]];
  const s1 = cr(a, b, c), s2 = cr(a, b, g), s3 = cr(c, g, a), s4 = cr(c, g, b);
  if (!(s1 * s2 < 0 && s3 * s4 < 0)) throw new Error(`diagonals ${d} and ${e} do not cross`);
  const t = s3 / (s3 - s4);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};
/** every crossing inside a shape */
const crossings = (V: Pt[]) => {
  const D = dg(V.length);
  const out: { d: D2; e: D2; pt: Pt }[] = [];
  D.forEach((d, i) => D.slice(i + 1).forEach((e) => {
    if (new Set([...d, ...e]).size < 4) return;
    try { out.push({ d, e, pt: hit(V, d, e) }); } catch { /* the two diagonals do not cross */ }
  }));
  return out;
};
const AD: D2 = [0, 3], BE: D2 = [1, 4], CF: D2 = [2, 5], AC: D2 = [0, 2], BD: D2 = [1, 3];
const LONG6 = [AD, BE, CF];
const SHORT6 = dg(6).filter((d) => d[1] - d[0] !== 3);
const G1 = [0, 1, 2, 3], G2 = [1, 2, 4, 5];
const win = (f: number, a: number, b = INF) => ease(f, a, 10) * (1 - ease(f, b, 10));
const pulse = (f: number, s: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));

// ---------- building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Card: React.FC<{ x: number; y: number; w: number; a: number; b?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, a, b, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 14) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, a), opacity: o, ...style }}>
      {children}
    </div>
  );
};
const Tg: React.FC<{ x: number; y: number; a: number; b?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, a, b, color = VIO, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};
/** one KaTeX row whose parts fade in at their own frames (a total shows only when said) */
const Row: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; b?: number }> = ({ x, y, parts, size = 64, b }) => {
  const f = useCurrentFrame();
  const fo = b === undefined ? 1 : 1 - ease(f, b, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', opacity: fo }}>
      {parts.map(([t, s, col], i) => {
        const o = ease(f, s, 10);
        return <span key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, marginRight: 14 }}><Tex tex={i > 0 && /^[=+\\]/.test(t) ? `{}${t}` : t} size={size} color={col ?? C.ink} /></span>;
      })}
    </div>
  );
};
const Hex: React.FC<{ V: Pt[]; o?: number }> = ({ V, o = 1 }) => (
  <path d={`M ${V.map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={o} />
);
const Poly: React.FC<{ V: Pt[]; ix: number[]; o: number; color?: string; stroke?: number }> = ({ V, ix, o, color = VIO, stroke }) =>
  o <= 0.002 ? null : <path d={`M ${ix.map((i) => V[i].join(' ')).join(' L ')} Z`} fill={stroke ? 'none' : color} stroke={stroke ? color : undefined} strokeWidth={stroke} strokeLinejoin="round" opacity={stroke ? o : o * 0.22} />;
const Seg: React.FC<{ a: Pt; b: Pt; p?: number; w?: number; col?: string; o?: number }> = ({ a, b, p = 1, w = 4, col = VIO, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={o} />;
const Dt: React.FC<{ pt: Pt; s?: number; r?: number; col?: string }> = ({ pt, s = 1, r = 11, col = GRN }) =>
  s <= 0 ? null : <circle cx={pt[0]} cy={pt[1]} r={r * s} fill={col} stroke="#fff" strokeWidth={3 * Math.min(1, s)} />;
const Rg: React.FC<{ pt: Pt; r?: number; o?: number; col?: string; w?: number }> = ({ pt, r = 22, o = 1, col = GRN, w = 7 }) =>
  o <= 0.002 ? null : <circle cx={pt[0]} cy={pt[1]} r={r} fill="none" stroke={col} strokeWidth={w} opacity={o} />;
const Corners: React.FC<{ V: Pt[]; r?: number }> = ({ V, r = 8 }) => <>{V.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={r} fill={C.ink} />)}</>;
/** every diagonal of the shape; `col` picks a colour per diagonal */
const AllD: React.FC<{ V: Pt[]; w?: number; o?: number; col?: (d: D2) => string; draw?: (k: number) => number }> = ({ V, w = 4, o = 1, col = () => VIO, draw }) => (
  <>{dg(V.length).map((d, k) => <Seg key={k} a={V[d[0]]} b={V[d[1]]} w={w} o={o} col={col(d)} p={draw ? draw(k) : 1} />)}</>
);
/** answer chips A–E; `lit` = frame each chip lights, `tick` = frame the right one gets its tick */
const Chs: React.FC<{ x: number; y: number; a: number; lit?: number[]; tick?: number }> = ({ x, y, a, lit, tick }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap' }}>
      {CHS.map((c, i) => {
        const o = ease(f, a + 5 * i, 10);
        const l = lit ? pulse(f, lit[i], 40) : 0;
        const t = tick !== undefined && i === 2 ? ease(f, tick, 10) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: t > 0.5 ? OK : l > 0.05 ? C.violetSoft : C.card, color: t > 0.5 ? '#fff' : C.ink, border: `4px solid ${t > 0.5 ? OK : l > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: t > 0.5 ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>{c}{t > 0.5 ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QTEXT = (s: Scene | null) => (
  <>A convex hexagon has all 9 of its diagonals drawn, and <Mark on={s ? wf(s, 2, 'no three') : INF}>no three diagonals meet at one point</Mark>. How many points inside the hexagon are <Mark on={s ? wf(s, 3, 'crossing points') : INF}>crossing points of two diagonals</Mark>?</>
);
const QSTYLE: React.CSSProperties = { fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' };
const Cross: React.FC<{ pt: Pt; o: number }> = ({ pt, o }) => (
  <g opacity={o} stroke={RED} strokeWidth={9} strokeLinecap="round"><line x1={pt[0] + 20} y1={pt[1] - 50} x2={pt[0] + 60} y2={pt[1] - 10} /><line x1={pt[0] + 60} y1={pt[1] - 50} x2={pt[0] + 20} y2={pt[1] - 10} /></g>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stg><Hex V={P} /><AllD V={P} draw={(k) => ease(f, 12 + 9 * k, 14)} /><Corners V={P} /></Stg>
      <Tg x={RX} y={400} a={wf(scene, 0, 'how many')} size={60} color={GRN}>How many crossings?</Tg>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><Hex V={P} /><AllD V={P} /><Corners V={P} /></Stg>
    <Card x={RX} y={140} w={820} a={0} style={QSTYLE}>{QTEXT(scene)}</Card>
    <Chs x={RX} y={612} a={40} lit={sq(scene, 4, 'nine twelve fifteen eighteen twenty')} />
    <Tg x={RX} y={745} a={wf(scene, 1, 'nine')} color={GRN}>9 diagonals</Tg>
  </Bg>
);

// ---------- asked ----------
const Band: React.FC = () => (
  <>
    <Card x={60} y={137} w={1800} a={0} style={QSTYLE}>{QTEXT(null)}</Card>
    <Chs x={60} y={392} a={0} />
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'joins');
  const tc = wf(scene, 0, 'dents');
  const tx = wf(scene, 1, 'inside');
  const tcorner = wf(scene, 1, 'at the corners');
  return (
    <Bg>
      <Band />
      <Stg>
        <Hex V={VS} />
        <AllD V={VS} o={1 - 0.7 * ease(f, t0, 10)} />
        <Seg a={VS[AC[0]]} b={VS[AC[1]]} w={11} col={GRN} p={ease(f, t0, 14)} />
        <Corners V={VS} r={7} />
        <Rg pt={VS[0]} o={win(f, tcorner)} col={RED} r={24} />
        <Cross pt={VS[0]} o={ease(f, tx, 10)} />
      </Stg>
      <Card x={900} y={392} w={980} a={wf(scene, 0, 'a diagonal')} color={GRN} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.25, padding: '10px 26px' }}>
        <b style={{ color: GRN }}>diagonal:</b> joins corners that aren&apos;t neighbors
      </Card>
      <Card x={640} y={587} w={1240} a={wf(scene, 0, 'convex')} color={VIO} style={{ fontSize: 48, fontWeight: 700, padding: '10px 26px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <span><b style={{ color: VIO }}>convex:</b> no corner dents in</span>
          <svg width={220} height={80} viewBox="0 0 220 80">
            <path d="M10 70 L10 12 L75 40 L140 12 L140 70 Z" fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <g opacity={ease(f, tc, 10)} stroke={RED} strokeWidth={9} strokeLinecap="round"><line x1={168} y1={20} x2={210} y2={62} /><line x1={210} y1={20} x2={168} y2={62} /></g>
          </svg>
        </div>
      </Card>
      <Card x={640} y={717} w={1240} a={tcorner} color={RED} style={{ fontSize: 48, fontWeight: 700, padding: '10px 26px' }}>
        meet at a corner: <b style={{ color: RED }}>not inside</b>
      </Card>
    </Bg>
  );
};

// ---------- pauses ----------
const VT = fit(P, 0.48, 870, 475); // Try1: the hexagon sits right of the chips, the countdown right of the question card
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={137} w={1180} a={0} style={QSTYLE}>{QTEXT(null)}</Card>
    <Chs x={60} y={475} a={0} />
    <Stg><Hex V={VT} /><AllD V={VT} /><Corners V={VT} r={7} /></Stg>
    <Countdown scene={scene} seconds={5} x={1560} y={480} tick={TICK} />
  </Bg>
);

// ---------- solution 1: long diagonals ----------
const Sol1Long: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const dim = 1 - 0.75 * ease(f, wf(scene, 0, 'follow'), 14);
  const pAD = ease(f, wf(scene, 1, 'take a long'), 20);
  const two1 = wf(scene, 1, 'two corners'), two2 = wf(scene, 1, 'and two', 1);
  const j0 = wf(scene, 2, 'to a corner');
  const joins: D2[] = [[1, 4], [1, 5], [2, 4], [2, 5]];
  const jt = joins.map((_, k) => j0 + 12 * k);
  const tt = sq(scene, 3, 'two times four'); // 'two' 'times' 'four'
  const t2 = wf(scene, 3, 'two choices');
  return (
    <Bg>
      <Stg>
        <Hex V={P} />
        <AllD V={P} o={dim} />
        <Seg a={P[AD[0]]} b={P[AD[1]]} w={11} col={GRN} p={pAD} />
        <Rg pt={P[1]} o={ease(f, two1, 10)} col={VIO} /><Rg pt={P[2]} o={ease(f, two1 + 8, 10)} col={VIO} />
        <Rg pt={P[4]} o={ease(f, two2, 10)} col={AMB} /><Rg pt={P[5]} o={ease(f, two2 + 8, 10)} col={AMB} />
        {joins.map((d, k) => <Seg key={k} a={P[d[0]]} b={P[d[1]]} w={8} col={BLU} p={ease(f, jt[k], 14)} />)}
        {joins.map((d, k) => <Dt key={k} pt={hit(P, AD, d)} s={pop(f, jt[k] + 12)} />)}
        <Corners V={P} />
      </Stg>
      <Tg x={RX} y={150} a={wf(scene, 1, 'long')} color={GRN}>a long diagonal</Tg>
      <Tg x={RX} y={250} a={two1} color={VIO}>2 on this side</Tg>
      <Tg x={RX} y={340} a={two2} color={AMB}>2 on the other side</Tg>
      <Tg x={RX} y={450} a={j0} color={BLU}>join one to the other</Tg>
      <Row x={RX} y={580} size={90} parts={[['2', t2], ['\\times 2', tt[1]], ['= 4', wf(scene, 3, 'four'), GRN]]} />
      <Tg x={RX} y={730} a={wf(scene, 3, 'four crossings')} color={GRN}>on each long one</Tg>
    </Bg>
  );
};

// ---------- solution 1: short diagonals ----------
const Sol1Short: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const t0 = wf(scene, 0, 'a short');
  const one = wf(scene, 0, 'leaves one', 1), three = wf(scene, 0, 'three');
  const joins: D2[] = [[1, 3], [1, 4], [1, 5]];
  const j0 = wf(scene, 1, 'times');
  const jt = joins.map((_, k) => j0 + 14 * k);
  const out = a(2, 0.05);
  const tl = sq(scene, 2, 'three opposite'), tLong = tl[0];
  const L = (d: D2) => (d[1] - d[0] === 3 ? VIO : GRN);
  return (
    <Bg>
      <Stg>
        <Hex V={P} />
        <AllD V={P} o={1 - 0.75 * ease(f, t0, 12)} />
        <Seg a={P[AC[0]]} b={P[AC[1]]} w={11} col={GRN} p={ease(f, t0, 16) * (1 - ease(f, out, 10))} />
        <Rg pt={P[1]} o={win(f, one, out)} col={VIO} />
        {[3, 4, 5].map((i, k) => <Rg key={i} pt={P[i]} o={win(f, three + 8 * k, out)} col={AMB} />)}
        {joins.map((d, k) => <Seg key={k} a={P[d[0]]} b={P[d[1]]} w={8} col={BLU} p={ease(f, jt[k], 14) * (1 - ease(f, out, 10))} />)}
        {joins.map((d, k) => <Dt key={k} pt={hit(P, AC, d)} s={pop(f, jt[k] + 12) * (1 - ease(f, out, 10))} />)}
        {LONG6.map((d, k) => <Seg key={k} a={P[d[0]]} b={P[d[1]]} w={11} col={VIO} p={ease(f, tLong + 12 * k, 14)} />)}
        {SHORT6.map((d, k) => <Seg key={k} a={P[d[0]]} b={P[d[1]]} w={8} col={GRN} p={ease(f, wf(scene, 2, 'the other', 0, 0) + 6 * k, 12)} />)}
        <Corners V={P} />
      </Stg>
      <Tg x={RX} y={200} a={one} color={VIO}>1 on one side</Tg>
      <Tg x={RX} y={290} a={three} color={AMB}>3 on the other</Tg>
      <Row x={RX} y={400} size={90} parts={[['1', wf(scene, 1, 'one times')], ['\\times 3', wf(scene, 1, 'three')], ['= 3', wf(scene, 1, 'three', 0, 0, 1), GRN]]} />
      <Tg x={RX} y={570} a={wf(scene, 2, 'three diagonals')} color={VIO}>3 long</Tg>
      <Tg x={RX} y={670} a={wf(scene, 2, 'other six', 1)} color={GRN}>6 short</Tg>
    </Bg>
  );
};

// ---------- solution 1: the total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (d: D2) => (d[1] - d[0] === 3 ? VIO : GRN);
  const x1 = hit(P, AC, BD);
  const tw = wf(scene, 1, 'two diagonals');
  const ta = wf(scene, 1, 'every crossing');
  const tf = wf(scene, 2, 'fifteen');
  const mid = (d: D2): Pt => [x1[0] + 0.55 * (P[d[0]][0] - x1[0]), x1[1] + 0.55 * (P[d[0]][1] - x1[1])];
  const X = crossings(P);
  const tw2 = wf(scene, 1, 'twice');
  const disc = (d: D2, n: string, t: number) => {
    const m = mid(d);
    return <g key={n} opacity={ease(f, t, 10)}><circle cx={m[0]} cy={m[1]} r={34} fill={AMB} stroke="#fff" strokeWidth={4} /><text x={m[0]} y={m[1]} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">{n}</text></g>;
  };
  const e = lineEnd(scene, 2);
  return (
    <Bg>
      <Stg>
        <Hex V={P} />
        <AllD V={P} w={6} col={L} />
        <Rg pt={x1} r={26 + 8 * pulse(f, tw2, 30)} o={ease(f, ta, 10) * (1 - ease(f, tf - 2, 6))} col={AMB} />
        <Seg a={P[AC[0]]} b={P[AC[1]]} w={13} col={AMB} o={win(f, tw, tf - 2)} />
        <Seg a={P[BD[0]]} b={P[BD[1]]} w={13} col={AMB} o={win(f, tw, tf - 2)} />
        <g opacity={1 - ease(f, tf - 2, 6)}>{disc(AC, '1', tw)}{disc(BD, '2', tw + 12)}</g>
        {X.map((c, i) => <Dt key={i} pt={c.pt} s={pop(f, tf + 3 * i)} r={12} />)}
        <Corners V={P} />
      </Stg>
      <Row x={RX} y={150} size={72} parts={[['3', wf(scene, 0, 'three')], ['\\times 4', wf(scene, 0, 'four')], ['= 12', wf(scene, 0, 'twelve')]]} />
      <Row x={RX} y={260} size={72} parts={[['6', wf(scene, 0, 'six')], ['\\times 3', wf(scene, 0, 'three', 0, 0, 1)], ['= 18', wf(scene, 0, 'eighteen')]]} />
      <Row x={RX} y={380} size={80} parts={[['12 + 18', wf(scene, 0, 'together')], ['= 30', wf(scene, 0, 'thirty'), AMB]]} />
      <Tg x={RX} y={510} a={tw} color={AMB}>2 diagonals per crossing</Tg>
      <Row x={RX} y={610} size={80} parts={[['30 \\div 2', wf(scene, 1, 'half')], ['= 15', tf, OK]]} />
      <Chs x={RX - 40} y={755} a={tf} tick={tf + 12} />
      <Chime at={e} />
    </Bg>
  );
};

// ---------- solution 2: groups of four corners ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const X1 = hit(P, AC, BD), X2 = hit(P, BE, CF);
  const X = crossings(P);
  const l1 = a(1, 0.02), l2 = a(2, 0.0), l3 = a(3, 0.0), l4 = a(4, 0.0), l6 = a(6, 0.0), l7 = a(7, 0.0);
  const t4 = wf(scene, 0, 'four different');
  const base = 0.4 + 0.6 * ease(f, l6, 12);
  const grey = wf(scene, 4, 'leave out');
  const kp = sq(scene, 4, 'picking four');
  const e = lineEnd(scene, 6);
  const tf = wf(scene, 6, 'fifteen');
  const dotS = (k: number) => pop(f, tf + 3 * k);
  return (
    <Bg>
      <Stg>
        <Hex V={P} />
        <AllD V={P} o={base} />
        {/* group 1: the crossing, its two diagonals, its four corners */}
        <Rg pt={X1} r={24} o={win(f, wf(scene, 0, 'pick any one'), l1)} col={AMB} />
        {[AC, BD].map((d, i) => <Seg key={i} a={P[d[0]]} b={P[d[1]]} w={11} col={VIO} o={win(f, wf(scene, 0, 'its two'), l1)} />)}
        {G1.map((c, i) => <Rg key={c} pt={P[c]} o={win(f, t4 + 8 * i, l1)} col={GRN} />)}
        {/* group 2 */}
        <Poly V={P} ix={[1, 2, 4, 5]} o={win(f, wf(scene, 1, 'four sided'), l3)} />
        {G2.map((c, i) => <Rg key={c} pt={P[c]} o={win(f, wf(scene, 1, 'pick any four', 2) + 8 * i, l3)} col={VIO} />)}
        {[BE, CF].map((d, i) => <Seg key={i} a={P[d[0]]} b={P[d[1]]} w={11} col={VIO} o={win(f, wf(scene, 2, 'its two'), l3)} />)}
        <Dt pt={X2} s={pop(f, wf(scene, 2, 'exactly once')) * (1 - ease(f, l3, 10))} />
        <Poly V={P} ix={[1, 2, 4, 5]} o={pulse(f, wf(scene, 2, 'sides'), 50)} color={AMB} stroke={10} />
        {/* group 1 again: its own crossing */}
        <Poly V={P} ix={G1} o={win(f, wf(scene, 3, 'so each'), l4)} color={GRN} />
        <Dt pt={X1} s={pop(f, wf(scene, 3, 'so each')) * (1 - ease(f, l4, 10))} />
        {X.map((c, i) => <Dt key={i} pt={c.pt} s={dotS(i)} r={12} />)}
        <Corners V={P} />
      </Stg>
      <Tg x={RX} y={150} a={wf(scene, 0, 'one crossing')} b={l1} color={AMB}>1 crossing</Tg>
      <Tg x={1400} y={150} a={t4} b={l1} color={GRN}>4 corners</Tg>
      <Tg x={RX} y={150} a={wf(scene, 1, 'four sided')} b={l3} color={VIO}>a four-sided shape</Tg>
      <Tg x={RX} y={250} a={wf(scene, 2, 'exactly once')} b={l3} color={GRN}>diagonals cross once</Tg>
      <Tg x={RX} y={350} a={wf(scene, 2, 'sides')} b={l3} color={AMB}>sides never cross</Tg>
      <Row x={RX} y={150} size={64} b={l4} parts={[['4 \\text{ corners}', wf(scene, 3, 'four')], ['\\to 1 \\text{ crossing}', wf(scene, 3, 'gives'), GRN]]} />
      {range(6).map((i) => {
        const o = ease(f, l4 + 6 * i, 10), g = i >= 4 ? ease(f, grey, 10) : 0;
        return <div key={i} style={{ position: 'absolute', left: RX + i * 100, top: 260, width: 84, height: 84, borderRadius: '50%', background: g > 0.5 ? '#d4d8e2' : GRN, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }} />;
      })}
      <Tg x={RX} y={370} a={kp[1]} color={GRN}>keep 4</Tg>
      <Tg x={1330} y={370} a={wf(scene, 4, 'two to leave')} color={C.muted}>leave out 2</Tg>
      <Row x={RX} y={480} size={72} parts={[['6', wf(scene, 5, 'six')], ['\\times 5', wf(scene, 5, 'five')], ['= 30', wf(scene, 5, 'thirty')]]} />
      <Row x={RX} y={590} size={72} parts={[['30 \\div 2', wf(scene, 5, 'halve')], ['= 15', tf, OK]]} />
      <Tg x={RX} y={730} a={l7} color={VIO} size={50}>many corners? count groups</Tg>
      <Confetti x={1700} y={640} start={e} seed={5} />
      <Chime at={e} />
    </Bg>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; a: number; letter: string; value: string; strikeAt: number; children: React.ReactNode }> = ({ x, y, a, letter, value, strikeAt, children }) => {
  const f = useCurrentFrame();
  const s = ease(f, strikeAt, 12);
  return (
    <Card x={x} y={y} w={870} a={a} color={RED} style={{ height: 280, padding: '10px 30px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>{letter}</span>
        <span style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.1, position: 'relative' }}>{value}<span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${s})`, transformOrigin: 'left' }} /></span>
      </div>
      <div style={{ marginTop: 6, fontSize: 52, fontWeight: 700, lineHeight: 1.25 }}>{children}</div>
    </Card>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string) => wf(scene, i, p);
  const o = (s: number) => ease(f, s, 10);
  return (
    <Bg>
      <TCard x={50} y={130} a={t(0, 'choice a')} letter="A" value="9" strikeAt={t(0, 'themselves')}>
        <span style={{ opacity: o(t(0, 'counts')) }}>counts the <b style={{ color: RED }}>diagonals</b></span>
      </TCard>
      <TCard x={980} y={130} a={t(1, 'choice e')} letter="E" value="20" strikeAt={t(1, 'but')}>
        <span style={{ opacity: o(t(1, 'groups')) }}>groups of 3 corners</span>
        <div style={{ opacity: o(t(1, 'needs')), color: RED }}>a crossing needs 4</div>
      </TCard>
      <TCard x={50} y={430} a={t(2, 'choice b')} letter="B" value="12" strikeAt={t(2, 'only')}>
        <div style={{ opacity: o(t(2, 'long')) }}>long diagonals only</div>
        <div style={{ opacity: o(t(2, 'three times')) }}><Tex tex="3 \times 4 = 12" size={60} /></div>
      </TCard>
      <TCard x={980} y={430} a={t(3, 'choice d')} letter="D" value="18" strikeAt={t(3, 'only')}>
        <div style={{ opacity: o(t(3, 'short')) }}>short diagonals only</div>
        <div style={{ opacity: o(t(3, 'six times')) }}><Tex tex="6 \times 3 = 18" size={60} /></div>
      </TCard>
      <Row x={620} y={728} size={66} parts={[['(12 + 18)', wf(scene, 4, 'parts')], ['\\div 2', wf(scene, 4, 'cut')], ['= 15', wf(scene, 4, 'half'), OK]]} />
    </Bg>
  );
};

// ---------- variant: nine corners ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stg><Hex V={Q9} /><AllD V={Q9} w={3} /><Corners V={Q9} r={7} /></Stg>
      <Card x={RX} y={150} w={820} a={0} style={QSTYLE}>
        <div>A convex shape has 9 corners, and all its diagonals are drawn.</div>
        <div style={{ marginTop: 16, opacity: ease(f, wf(scene, 1, 'no three'), 12) }}>No three diagonals meet at one point. How many crossing points are inside?</div>
      </Card>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={137} w={1800} a={0} style={QSTYLE}>A convex shape has 9 corners, and all its diagonals are drawn. No three diagonals meet at one point. How many crossing points are inside?</Card>
    <Stg><Hex V={Q9S} /><AllD V={Q9S} w={3} /><Corners V={Q9S} r={6} /></Stg>
    <Countdown scene={scene} seconds={5} x={1300} y={600} tick={TICK} />
  </Bg>
);
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const four = [0, 2, 4, 6].map((i) => Q9[i]);
  const ring = win(f, wf(scene, 0, 'four corners'), a(1, 0));
  const e = lineEnd(scene, 4);
  const w4 = sq(scene, 0, 'nine eight seven six');
  const w1 = sq(scene, 1, 'four three two one');
  return (
    <Bg>
      <Stg>
        <Hex V={Q9} /><AllD V={Q9} w={3} /><Corners V={Q9} r={7} />
        {four.map((p, i) => <Rg key={i} pt={p} o={ring} col={GRN} r={22} />)}
      </Stg>
      <Confetti x={1700} y={640} start={e} seed={9} />
      <Tg x={RX} y={130} a={wf(scene, 0, 'groups')} color={GRN}>groups of 4 corners</Tg>
      <Row x={RX} y={230} size={64} parts={[['9', w4[0]], ['\\times 8', w4[1]], ['\\times 7', w4[2]], ['\\times 6', w4[3]], ['\\div 24', wf(scene, 1, 'divide'), VIO]]} />
      <Row x={RX} y={340} size={64} parts={[['4', w1[0]], ['\\times 3', w1[1]], ['\\times 2', w1[2]], ['\\times 1', w1[3]], ['= 24', wf(scene, 1, 'twenty four'), VIO]]} />
      <Row x={RX} y={450} size={64} parts={[['9 \\times 8', wf(scene, 2, 'nine')], ['= 72', wf(scene, 2, 'seventy two')]]} />
      <Row x={RX} y={560} size={64} parts={[['72 \\div 24', wf(scene, 2, 'and seventy', 1)], ['= 3', wf(scene, 2, 'is three', 1)]]} />
      <Row x={RX} y={690} size={84} parts={[['3 \\times 7 \\times 6', wf(scene, 3, 'three')], ['= 126', wf(scene, 4, 'one hundred'), OK]]} />
      <Chime at={e} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const X1 = hit(P, AC, BD);
  const tz = wf(scene, 2, 'pentagon');
  const SP = range(5).map((i): Pt => [960 + 85 * Math.sin((i * 2 * Math.PI) / 5), 755 - 85 * Math.cos((i * 2 * Math.PI) / 5)]);
  const star = dg(5);
  const five = wf(scene, 2, 'find five');
  return (
    <Bg>
      <Stg>
        <Hex V={P} /><AllD V={P} o={0.45} />
        <Poly V={P} ix={G1} o={ease(f, wf(scene, 0, 'every four'), 12)} />
        <Seg a={P[0]} b={P[2]} w={10} col={VIO} o={ease(f, wf(scene, 0, 'every four'), 12)} /><Seg a={P[1]} b={P[3]} w={10} col={VIO} o={ease(f, wf(scene, 0, 'every four'), 12)} />
        <Dt pt={X1} s={pop(f, wf(scene, 0, 'one crossing'))} r={13} />
        <Corners V={P} />
      </Stg>
      <Card x={RX} y={170} w={820} a={wf(scene, 0, 'every four')} color={GRN} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.25 }}>every <b style={{ color: GRN }}>4 corners</b><br />make <b style={{ color: GRN }}>1 crossing</b></Card>
      <Card x={RX} y={400} w={820} a={wf(scene, 1, 'count')} color={VIO} style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.25 }}>count the <b style={{ color: VIO }}>groups of 4</b></Card>
      <SignOff start={wf(scene, 2, 'happy', 0, -10)} text="Happy crossing!" tagline="Your family AI Coach" />
      <Stg>
        <g opacity={ease(f, tz, 12)}>
          <path d={`M ${SP.map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          {star.map(([i, j], k) => <Seg key={k} a={SP[i]} b={SP[j]} w={5} col={VIO} p={ease(f, tz + 8 * k, 12)} />)}
        </g>
        {crossings(SP).map((c, i) => <Dt key={i} pt={c.pt} s={pop(f, five + 4 * i)} r={9} />)}
      </Stg>
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-long': Sol1Long, 'sol1-short': Sol1Short, 'sol1-total': Sol1Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the hexagon with every diagonal. No crossing dots, no shaded group, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lost in', <span key="w" style={{ color: VIO }}>the Web?</span>]}>
    <svg viewBox="120 88 850 730" style={{ width: '100%', height: '100%' }}>
      <Hex V={P} /><AllD V={P} w={9} />
    </svg>
  </ThumbFrame>
);
