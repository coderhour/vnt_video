import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-ladder-over-fence';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word cues ----------

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth time `phrase` is spoken in line i. Whole tokens only, so "six" never matches "thirty-six". */
const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  const hits = range(ws.length).filter((k) => toks.every((t, j) => ws[k + j]?.[0] === t));
  if (hits[nth] === undefined) throw new Error(`"${phrase}" #${nth} not in ${s.id}:${i}`);
  return s.lines[i].from + ws[hits[nth]][1];
};
/** Fixed offset in a line, where words.json bunches separate items (see brief.md). */
const fix = (s: Scene, i: number, off: number) => s.lines[i].from + off;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- figure (px; the foot is at (ox, oy), y up) ----------

type Cfg = { ox: number; oy: number; a: number; b: number; h: number }; // foot-fence, fence-wall, fence height
// Before each pause the figures are OFF-scale (verify.py checks that no label works as a ruler); after it, true scale.
const Q0: Cfg = { ox: 140, oy: 688, a: 270, b: 270, h: 281 };
const Q: Cfg = { ox: 200, oy: 688, a: 204, b: 204, h: 272 }; // 34 px per foot
const V0: Cfg = { ox: 110, oy: 680, a: 210, b: 420, h: 110 };
const V: Cfg = { ox: 130, oy: 682, a: 192, b: 384, h: 144 }; // 48 px per foot

const WOOD = '#a0662b';
const WALLC = '#cdd3e0';
const FENCE = '#7d879b';
const WW = 34; // wall and ground thickness
const FW = 16; // fence thickness
const PX = 920; // right panel
const PW = 940;

const wx = (c: Cfg) => c.a + c.b;
const wy = (c: Cfg) => (c.h / c.a) * wx(c);
const pt = (c: Cfg, x: number, y: number): Pt => [c.ox + x, c.oy - y];
/** Point at fraction t of the ladder, pushed `off` px to its upper left. */
const lad = (c: Cfg, t: number, off = 0): Pt => {
  const n = Math.hypot(wx(c), wy(c));
  return pt(c, t * wx(c) - (off * wy(c)) / n, t * wy(c) + (off * wx(c)) / n);
};

const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number; anchor?: 'start' | 'middle' }> = ({ p, text, color = C.ink, size = 54, opacity = 1, anchor = 'middle' }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; opacity?: number; width?: number; dashed?: boolean; p?: number }> = ({ a, b, color, opacity = 1, width = 14, dashed, p = 1 }) =>
  opacity <= 0 || p <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '16 20' : undefined} />
  );

/** Distances under the ground: foot to fence, fence to wall, and the bracket for foot to wall. */
const Under: React.FC<{ c: Cfg; left?: string; right?: string; all?: string; lo?: number; ro?: number; ao?: number; lc?: string; rc?: string; ac?: string }> = ({ c, left, right, all, lo = 1, ro = 1, ao = 1, lc = C.blue, rc = C.blue, ac = C.violet }) => {
  const y = c.oy + 96;
  const [x0, x1] = [c.ox, c.ox + wx(c)];
  return (
    <>
      {left && <Label p={pt(c, c.a / 2, -66)} text={left} color={lc} opacity={lo} />}
      {right && <Label p={pt(c, c.a + c.b / 2, -66)} text={right} color={rc} opacity={ro} />}
      {all && ao > 0 && (
        <g opacity={ao}>
          <path d={`M ${x0} ${y - 14} L ${x0} ${y} L ${x1} ${y} L ${x1} ${y - 14}`} stroke={ac} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Label p={[(x0 + x1) / 2, y + 29]} text={all} color={ac} />
        </g>
      )}
    </>
  );
};

/** Bracket right of the wall from height y1 to y2. */
const Side: React.FC<{ c: Cfg; y1: number; y2: number; text: string; color: string; opacity: number }> = ({ c, y1, y2, text, color, opacity }) => {
  const x = c.ox + wx(c) + WW + 28;
  return opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${x - 14} ${c.oy - y1} L ${x} ${c.oy - y1} L ${x} ${c.oy - y2} L ${x - 14} ${c.oy - y2}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[x + 18, c.oy - (y1 + y2) / 2]} text={text} color={color} anchor="start" />
    </g>
  );
};

/** Side view: ground, wall, thin fence, and the ladder over the fence's top. small / big / up = triangle fills. */
const Fig: React.FC<{ c: Cfg; ladder?: number; small?: number; big?: number; up?: number; wall?: number; dim?: number; children?: React.ReactNode }> = ({ c, ladder = 1, small = 0, big = 0, up = 0, wall = 0, dim = 1, children }) => {
  const [X, Y] = [wx(c), wy(c)];
  const [F, P, W] = [pt(c, 0, 0), pt(c, c.a, c.h), pt(c, X, Y)];
  const corner = (x: number) => <path d={`M ${c.ox + x - 26} ${c.oy} v -26 h 26`} stroke={C.ink} strokeWidth={4} fill="none" />;
  return (
    <Stage>
      <Poly pts={[F, pt(c, X, 0), W]} color={C.violet} width={0} fill={C.violet} fillOpacity={0.28} opacity={big} />
      <Poly pts={[F, pt(c, c.a, 0), P]} color={C.primary} width={0} fill={C.primary} fillOpacity={0.4} opacity={small} />
      <Poly pts={[P, pt(c, X, c.h), W]} color={C.amber} width={0} fill={C.amber} fillOpacity={0.42} opacity={up} />
      <rect x={c.ox - 50} y={c.oy} width={X + 50 + WW} height={WW} fill={WALLC} />
      <rect x={c.ox + X} y={W[1] - 30} width={WW} height={Y + 30} fill={WALLC} />
      {/* the fence's left edge is the measured one, so the ladder touches its top corner and never cuts it */}
      <rect x={P[0]} y={P[1]} width={FW} height={c.h} fill={FENCE} />
      {corner(c.a)}
      {corner(X)}
      <Seg a={F} b={W} color={WOOD} p={ladder} opacity={dim} />
      {ladder > 0 && <circle cx={F[0]} cy={F[1]} r={11} fill={C.ink} />}
      {ladder >= 0.5 && <circle cx={P[0]} cy={P[1]} r={12} fill={C.ink} />}
      {ladder >= 1 && <circle cx={W[0]} cy={W[1]} r={12} fill={C.ink} />}
      <Label p={[W[0] + WW + 14, W[1] + 10]} text="wall" size={48} color={C.muted} anchor="start" opacity={wall} />
      {(c === Q0 || c === V0) && <Label p={[c.ox + 80, c.oy - 480]} text="not to scale" size={48} color={C.muted} />}
      {children}
    </Stage>
  );
};

const Ring: React.FC<{ p: Pt; o: number; color?: string }> = ({ p, o, color = C.violet }) => (o > 0.01 ? <circle cx={p[0]} cy={p[1]} r={14 + 26 * o} fill="none" stroke={color} strokeWidth={7} opacity={o} /> : null);

const FenceH: React.FC<{ c: Cfg; text: string; color?: string; opacity?: number }> = ({ c, text, color = C.primary, opacity = 1 }) => (
  <Label p={pt(c, c.a + FW + 14, c.h * 0.42)} text={text} color={color} opacity={opacity} anchor="start" />
);
const QMark: React.FC<{ c: Cfg; s: number }> = ({ c, s }) => {
  const [x, y] = lad(c, 0.72, 66);
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={42} fill={C.violet} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={64} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );
};

/** One row of KaTeX parts; each part fades in at its own frame (its slot is reserved, so nothing shifts). */
const Eq: React.FC<{ y: number; parts: [string, number][]; x?: number; size?: number; color?: string; o?: number }> = ({ y, parts, x = PX, size = 60, color = C.ink, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, opacity: o }}>
      {parts.map(([tex, start], i) => (
        <span key={i} style={fadeUp(f, start, 10)}><Tex tex={tex} size={size} color={color} /></span>
      ))}
    </div>
  );
};

const CHOICES = ['10', '16', '20', '24', '28'];
/** Fixed-width chips: a highlight only changes colours, so the row never shifts. */
const Chips: React.FC<{ y: number; color?: (i: number) => string | null }> = ({ y, color = () => null }) => (
  <div style={{ position: 'absolute', left: PX, top: y, width: PW, display: 'flex', justifyContent: 'space-between' }}>
    {CHOICES.map((ch, i) => {
      const col = color(i);
      return (
        <div key={ch} style={{ width: 176, height: 80, boxSizing: 'border-box', background: col ?? C.card, color: col ? '#fff' : C.ink, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: col ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
          {ch}
        </div>
      );
    })}
  </div>
);

const Card: React.FC<{ y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y = 122, style, children }) => (
  <div style={{ position: 'absolute', left: PX, top: y, width: PW, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...style }}>{children}</div>
);

/** Green answer badge on the spoken number; the chime waits for the end of the line. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; chimeAt: number }> = ({ x, y, value, start, chimeAt }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && (
        <div style={{ position: 'absolute', left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

/** Per-scene shorthands: w = cue frame, on = 0→1 from that cue, bump = a pulse of ~26 frames. */
const useCues = (scene: Scene) => {
  const f = useCurrentFrame();
  const w = (i: number, phrase: string, nth = 0) => cue(scene, i, phrase, nth);
  const on = (i: number, phrase: string, nth = 0) => ease(f, w(i, phrase, nth), 10);
  const bump = (start: number, d = 26) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / d))));
  return { f, w, on, bump };
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const { f, w } = useCues(scene);
  // the ladder reaches the fence top on "fence" and the wall on "wall"
  const p = 0.5 * ease(f, w(0, 'over'), w(0, 'fence') + 8) + 0.5 * ease(f, w(0, 'up'), w(0, 'wall') + 8 - w(0, 'up'));
  return (
    <>
      <Fig c={Q0} ladder={p} wall={1}><QMark c={Q0} s={f >= w(0, 'long') ? pop(f, w(0, 'long')) : 0} /></Fig>
      <Text x={PX} y={250} w={PW} size={104} weight={900} style={{ lineHeight: 1.12 }}>The Ladder<br />Over the Fence</Text>
      <Text x={PX} y={540} w={PW} size={72} weight={900} color={C.violet} style={fadeUp(f, w(0, 'how'))}>How long is it?</Text>
    </>
  );
};

const PROMPT = (m: (i: number, phrase: string, nth?: number) => number) => (
  <>
    A fence <Mark on={m(1, 'eight')}>8 ft tall</Mark> stands <Mark on={m(1, 'six')}>6 ft from a<br />wall</Mark>, as shown. A ladder has its foot<br />on the ground <Mark on={m(2, 'six')}>6 ft from the fence</Mark> on<br />the other side. It rests on the <Mark on={m(3, 'top')}>top of the<br />fence</Mark> and <Mark on={m(3, 'reaches')}>reaches the wall</Mark>. <Mark on={m(4, 'how')}>How long<br />is the ladder, in feet?</Mark>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const { f, w, on, bump } = useCues(scene);
  // "twenty-four": words.json says 127, its voice segment starts at 108
  const said = [w(5, 'ten'), w(5, 'sixteen'), w(5, 'twenty'), fix(scene, 5, 108), w(5, 'twenty-eight'), lineEnd(scene, 5)];
  return (
    <>
      <Fig c={Q0} wall={1}>
        <FenceH c={Q0} text="8" opacity={on(1, 'eight')} />
        <Under c={Q0} left="6" right="6" lo={on(2, 'six')} ro={on(1, 'six')} />
        <Ring p={lad(Q0, 0.5)} o={bump(w(3, 'top'))} />
        <Ring p={lad(Q0, 1)} o={bump(w(3, 'wall'))} />
        <QMark c={Q0} s={f >= w(4, 'how') ? pop(f, w(4, 'how')) : 0} />
      </Fig>
      <Card>{PROMPT(w)}</Card>
      <Chips y={600} color={(i) => (f >= said[i] && f < said[i + 1] ? C.violet : null)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const { f, w, on, bump } = useCues(scene);
  const trace = ease(f, w(2, 'whole'), w(2, 'wall') + 8 - w(2, 'whole'));
  const segA = w(1, 'foot');
  const segB = w(1, 'fence', 1);
  return (
    <>
      <Fig c={Q0} wall={1}>
        <Seg a={pt(Q0, 0, 0)} b={pt(Q0, Q0.a, 0)} color={C.blue} p={ease(f, segA, 24)} opacity={1 - on(2, 'we')} />
        <Seg a={pt(Q0, Q0.a, 0)} b={pt(Q0, wx(Q0), 0)} color={C.blue} p={ease(f, segB, 24)} opacity={1 - on(2, 'we')} />
        <Seg a={lad(Q0, 0)} b={lad(Q0, 1)} color={C.violet} width={22} p={trace} />
        <FenceH c={Q0} text="8" />
        <Under c={Q0} left="6" right="6" all="12" ao={on(1, 'twelve')} />
        <Ring p={lad(Q0, 0)} o={bump(w(0, 'what'), 40)} />
        <QMark c={Q0} s={1 + 0.25 * bump(w(2, 'whole'), 40)} />
      </Fig>
      <Card>{PROMPT(() => -100)}</Card>
      <Chips y={600} />
      <Eq y={722} parts={[['6 + 6', w(1, 'so')], ['= 12\\text{ ft to the wall}', w(1, 'twelve')]]} color={C.violet} />
    </>
  );
};

const makePause = (c: Cfg, fence: string, left: string, right: string, prompt: React.ReactNode, chips: boolean): SceneComponent => ({ scene }) => (
  <>
    <Fig c={c} wall={1}>
      <FenceH c={c} text={fence} />
      <Under c={c} left={left} right={right} />
      <QMark c={c} s={1} />
    </Fig>
    <Card y={112}>{prompt}</Card>
    {chips && <Chips y={354} />}
    <div style={{ position: 'absolute', left: PX, top: chips ? 442 : 380, width: PW, height: 520, transform: `scale(${chips ? 0.76 : 0.88})`, transformOrigin: '50% 0' }}>
      <Countdown scene={scene} seconds={5} x={PW / 2} y={260} tick={TICK} />
    </div>
  </>
);

/** n equal steps of (across, up) under the ladder; ao / uo = opacity of each step's across and up part. */
const Stairs: React.FC<{ c: Cfg; n: number; ao: (i: number) => number; uo: (i: number) => number; o?: number }> = ({ c, n, ao, uo, o = 1 }) => (
  <g opacity={o}>
    {range(n).map((i) => (
      <g key={i}>
        <Seg a={pt(c, i * c.a, i * c.h)} b={pt(c, (i + 1) * c.a, i * c.h)} color={C.violet} width={10} opacity={ao(i)} />
        <Seg a={pt(c, (i + 1) * c.a, i * c.h)} b={pt(c, (i + 1) * c.a, (i + 1) * c.h)} color={C.amber} width={10} opacity={uo(i)} />
      </g>
    ))}
  </g>
);

const Slope: SceneComponent = ({ scene }) => {
  const { f, w, on, bump } = useCues(scene);
  const t0 = w(2, 'straight');
  const arrow = ease(f, t0, w(2, 'up') - t0);
  const tip = lad(Q, 0.12 + 0.8 * arrow, 44);
  const deg = (-Math.atan2(wy(Q), wx(Q)) * 180) / Math.PI;
  const across = [w(3, 'two'), w(3, 'six')];
  const up = [w(3, 'two', 1), w(3, 'eight')];
  return (
    <>
      <Fig c={Q} small={on(0, 'small')} wall={1 - on(4, 'sixteen', 1)}>
        <Ring p={lad(Q, 0)} o={bump(w(0, 'foot'))} />
        <Ring p={lad(Q, 0.5)} o={bump(w(0, 'top'))} />
        <g opacity={ease(f, t0, 8) * (1 - on(3, 'the'))}>
          <Seg a={lad(Q, 0.12, 44)} b={tip} color={C.blue} width={9} />
          <path d="M -24 -18 L 0 0 L -24 18" transform={`translate(${tip[0]} ${tip[1]}) rotate(${deg})`} stroke={C.blue} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <Stairs c={Q} n={2} ao={(i) => ease(f, across[i], 10)} uo={(i) => ease(f, up[i], 10)} />
        <Under c={Q} left="6" lc={C.primary} lo={on(1, 'six')} all="12" ao={on(3, 'twelve')} />
        <FenceH c={Q} text="8" opacity={on(1, 'eight')} />
        <Label p={pt(Q, Q.a * 1.55, Q.h - 40)} text="6" color={C.violet} opacity={ease(f, across[1], 10)} />
        <Label p={pt(Q, Q.a * 2 - 34, Q.h * 1.36)} text="8" color={C.amber} opacity={ease(f, up[1], 10)} />
        <Side c={Q} y1={0} y2={wy(Q)} text="16" color={C.blue} opacity={on(4, 'sixteen', 1)} />
      </Fig>
      <Text x={PX} y={135} w={PW} size={60} weight={900}>How steep is the ladder?</Text>
      <Text x={PX} y={225} w={PW} size={52} weight={900} color={C.primary} style={fadeUp(f, w(0, 'small'))}>The small triangle:</Text>
      {f < w(1, 'six') ? (
        <Text x={PX} y={304} w={PW} size={50} weight={800} color={C.primary} style={fadeUp(f, w(0, 'foot'))}>ladder’s foot → top of the fence</Text>
      ) : (
        <Eq y={300} color={C.primary} parts={[['6\\text{ across}', w(1, 'six') - 20], ['{\\to}\\;\\,8\\text{ up}', w(1, 'eight')]]} />
      )}
      <Text x={PX} y={395} w={PW} size={50} weight={800} color={C.blue} style={fadeUp(f, w(2, 'same'))}>Same steepness the whole way up</Text>
      <Eq y={485} color={C.violet} parts={[['12', w(3, 'twelve')], ['= 2 \\times 6', w(3, 'two')], ['\\text{across}', w(3, 'six')]]} />
      <Eq y={580} color={C.blue} size={64} parts={[['2 \\times 8', w(3, 'eight')], ['= 16', w(4, 'sixteen')], ['\\text{up}', w(4, 'sixteen')]]} />
      <Pill x={PX} y={705} color={C.blue} style={{ fontSize: 48, ...fadeUp(f, w(4, 'meets')) }}>It meets the wall 16 ft up</Pill>
    </>
  );
};

const Pythag: SceneComponent = ({ scene }) => {
  const { f, w, on } = useCues(scene);
  const rule = w(1, 'pythagoras');
  const got = w(4, 'twenty');
  return (
    <>
      <Confetti x={1720} y={420} start={got + 4} seed={7} />
      <Fig c={Q} big={ease(f, w(0, 'big'), 10)}>
        <Under c={Q} all="12" ao={on(0, 'twelve')} />
        {/* "sixteen up" starts at 107 (words.json: 119) */}
        <Side c={Q} y1={0} y2={wy(Q)} text="16" color={C.blue} opacity={ease(f, fix(scene, 0, 107), 10)} />
        <Seg a={lad(Q, 0)} b={lad(Q, 1)} color={C.green} width={22} p={ease(f, got, 20)} />
        <Label p={lad(Q, 0.4, 48)} text="L" size={64} color={WOOD} opacity={on(1, 'ladder') * (1 - on(4, 'twenty'))} />
        <Label p={lad(Q, 0.5, 58)} text="20" size={64} color={C.green} opacity={on(4, 'twenty')} />
      </Fig>
      <Text x={PX} y={135} w={PW} size={60} weight={900}>The big right triangle</Text>
      {/* one slot, three rows: each cuts straight to the next */}
      {f < w(0, 'twelve') ? (
        <Text x={PX} y={237} w={PW} size={54} weight={800} color={C.violet}>How long is the ladder?</Text>
      ) : f < rule ? (
        <Eq y={235} parts={[['12\\text{ across,}', w(0, 'twelve') - 20], ['16\\text{ up}', fix(scene, 0, 107)]]} />
      ) : (
        <Eq y={235} size={56} color={C.muted} parts={[['\\text{short}^2 + \\text{short}^2 = \\text{long}^2', rule - 20]]} />
      )}
      <Eq y={325} parts={[['12^2 + 16^2 = L^2', rule + 14]]} />
      <Eq y={425} color={C.violet} parts={[['12^2', w(2, 'twelve')], ['= 144', w(2, 'one')]]} />
      <Eq y={515} color={C.blue} parts={[['16^2', w(2, 'sixteen')], ['= 256', w(2, 'two')]]} />
      <Eq y={615} parts={[['144 + 256', w(3, 'add')], ['= 400', w(3, 'four')]]} />
      {f < got ? <Eq y={715} parts={[['?\\, \\times\\, ? = 400', w(3, 'which')]]} color={C.violet} /> : <Eq y={715} parts={[['20 \\times 20 = 400', got - 20]]} color={C.green} />}
      <Badge x={1720} y={440} value="20" start={got} chimeAt={lineEnd(scene, 4) - 6} />
      <Pill x={1500} y={712} color={C.green} style={{ fontSize: 50, ...fadeUp(f, w(4, 'choice')) }}>Choice C</Pill>
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const { f, w, on, bump } = useCues(scene);
  const cut = on(0, 'cuts');
  const t = ease(f, w(3, 'same'), 26);
  const slide = f >= w(3, 'same');
  const tri = [pt(Q, 0, 0), pt(Q, Q.a, 0), pt(Q, Q.a, Q.h)].map(([x, y]): Pt => [x + t * Q.a, y - t * Q.h]);
  return (
    <>
      <Fig c={Q} small={on(1, 'lower')} up={on(2, 'upper')}>
        <Seg a={lad(Q, 0)} b={lad(Q, 0.5)} color={C.primary} width={20} opacity={cut} />
        <Seg a={lad(Q, 0.5)} b={lad(Q, 1)} color={C.amber} width={20} opacity={cut} />
        {slide && <Poly pts={tri} color={C.primary} width={8} fill={C.primary} fillOpacity={0.4} />}
        <circle cx={lad(Q, 0.5)[0]} cy={lad(Q, 0.5)[1]} r={13} fill={C.ink} />
        <Ring p={lad(Q, 0.5)} o={bump(w(0, 'top'), 40)} />
        <Under c={Q} left="6" lc={C.primary} lo={on(1, 'six')} />
        <FenceH c={Q} text="8" opacity={on(1, 'eight')} />
        <Label p={lad(Q, 0.25, 56)} text="10" color={C.primary} opacity={on(1, 'ten')} />
        <Label p={pt(Q, Q.a * 1.55, Q.h - 40)} text="6" color={C.amber} opacity={on(2, 'six')} />
        <Side c={Q} y1={Q.h} y2={2 * Q.h} text="8" color={C.amber} opacity={on(2, 'eight')} />
        <Label p={lad(Q, 0.75, 56)} text="10" color={C.amber} opacity={on(3, 'ten')} />
      </Fig>
      <Text x={PX} y={135} w={PW} size={60} weight={900}>Cut it at the fence top</Text>
      <Text x={PX} y={225} w={PW} size={52} weight={800} color={C.violet}>
        {f < w(0, 'cuts') ? 'Same ladder, a second way' : <><span style={{ color: C.primary }}>lower piece</span> + <span style={{ color: '#c47d00' }}>upper piece</span></>}
      </Text>
      <Eq y={315} color={C.primary} parts={[['6^2 + 8^2', w(1, 'up')], ['= 36 + 64', w(1, 'thirty-six')], ['= 100', w(1, 'one')]]} />
      <Eq y={403} color={C.primary} parts={[['10 \\times 10 = 100', w(1, 'ten')], ['{\\to}\\;\\,10\\text{ ft}', w(1, 'ten')]]} />
      <Text x={PX} y={500} w={PW} size={50} weight={800} color="#c47d00" style={fadeUp(f, w(3, 'ten'))}>Same triangle, so 10 ft too</Text>
      <Eq y={590} color={C.green} size={68} parts={[['10 + 10', w(3, 'ten', 1)], ['= 20', w(3, 'twenty')]]} />
      <div style={{ fontSize: 48 }}><Check x={PX + 480} y={600} start={w(3, 'matches')}><span style={{ fontSize: 50 }}>It matches!</span></Check></div>
      <Pill x={PX} y={712} color={C.violet} style={{ fontSize: 48, ...fadeUp(f, w(4, 'nice')) }}>Nice pieces → small numbers</Pill>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const { f, w, on } = useCues(scene);
  // chip, card and picture of a trap all switch on its spoken number
  const starts = [w(1, 'ten'), w(2, 'sixteen'), w(3, 'twenty-four'), w(4, 'twenty-eight'), w(5, 'but')];
  const k = starts.filter((s) => f >= s).length; // 0 = lead-in, 1 A, 2 B, 3 D, 4 E, 5 across + up
  const [F, R, W] = [lad(Q, 0), pt(Q, wx(Q), 0), lad(Q, 1)];
  const bad = [-1, 0, 1, 3, 4, 4][k];
  const card = [
    { t: 'Four wrong answers', b: 'Where does each one come from?' },
    { t: 'A · 10', b: 'Just the lower piece. It stops at the top of the fence.' },
    { t: 'B · 16', b: 'That’s how high the ladder reaches, not how long it is.' },
    { t: 'D · 24', b: 'Doubles the distance to the wall. It leaves out the height.' },
    { t: 'E · 28', b: 'Adds the distance across and the height up.' },
    { t: 'Across + up is too long', b: 'The ladder cuts the corner, so use Pythagoras.' },
  ][k];
  const col = k ? C.red : C.violet;
  return (
    <>
      <Fig c={Q} dim={k && k < 5 ? 0.45 : 1}>
        {k === 1 && <><Seg a={F} b={lad(Q, 0.5)} color={C.red} width={20} /><Label p={lad(Q, 0.25, 56)} text="10" color={C.red} /></>}
        {k === 2 && <><Seg a={R} b={W} color={C.red} width={20} /><Side c={Q} y1={0} y2={wy(Q)} text="16" color={C.red} opacity={1} /></>}
        {k === 3 && <><Seg a={F} b={R} color={C.red} width={20} /><Under c={Q} all="12" ac={C.red} ao={on(3, 'twelve')} /><Seg a={R} b={W} color={C.violet} width={14} dashed opacity={on(3, 'high')} /></>}
        {k >= 4 && (
          <>
            <Seg a={F} b={R} color={C.red} width={k === 4 ? 20 : 14} dashed={k === 5} />
            <Seg a={R} b={W} color={C.red} width={k === 4 ? 20 : 14} dashed={k === 5} />
            <Under c={Q} all="12" ac={C.red} ao={on(4, 'twelve')} />
            <Side c={Q} y1={0} y2={wy(Q)} text="16" color={C.red} opacity={on(4, 'sixteen')} />
            <Seg a={F} b={W} color={C.green} width={20} p={ease(f, w(5, 'ladder'), 24)} />
          </>
        )}
      </Fig>
      <Chips y={135} color={(i) => (i === bad ? C.red : i === 2 ? C.green : null)} />
      <Card y={260} style={{ borderLeft: `14px solid ${col}`, height: k < 3 ? 300 : 430 }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: col }}>{card.t}</div>
        <div style={{ fontSize: 52, fontWeight: 700, marginTop: 14 }}>{card.b}</div>
      </Card>
      {k === 3 && <Eq x={PX + 50} y={570} size={64} color={C.red} parts={[['2 \\times 12', w(3, 'twelve')], ['= 24', w(3, 'twelve') + 8]]} />}
      {k === 4 && <Eq x={PX + 50} y={570} size={64} color={C.red} parts={[['12', w(4, 'twelve')], ['+\\, 16', w(4, 'sixteen')], ['= 28', w(4, 'sixteen') + 8]]} />}
      {k === 5 && <Eq x={PX + 50} y={570} size={64} color={C.green} parts={[['12^2 + 16^2 = 20^2', w(5, 'pythagoras')]]} />}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const { f, w, on, bump } = useCues(scene);
  const swap = ease(f, w(1, 'this') - 6, 10);
  return (
    <>
      <Fig c={V0} ladder={ease(f, w(0, 'new') - 20, 40)} wall={1}>
        <FenceH c={V0} text="3" opacity={on(1, 'three')} />
        <Under c={V0} left="4" right="8" lo={on(2, 'four')} ro={on(1, 'eight')} />
        <Ring p={lad(V0, V0.a / wx(V0))} o={bump(w(2, 'rests'))} />
        <Ring p={lad(V0, 1)} o={bump(w(2, 'wall'))} />
        <QMark c={V0} s={f >= w(3, 'how') ? pop(f, w(3, 'how')) : 0} />
      </Fig>
      <Text x={PX} y={130} w={PW} size={92} weight={900} style={{ lineHeight: 1.15, opacity: 1 - swap }}>
        A new ladder,<br /><span style={{ color: C.violet }}>new numbers!</span>
      </Text>
      <Card y={170} style={{ opacity: swap, fontSize: 52, lineHeight: 1.35 }}>
        A fence <Mark on={w(1, 'three')}>3 ft tall</Mark> stands <Mark on={w(1, 'eight')}>8 ft from a wall</Mark>. A ladder has its foot <Mark on={w(2, 'four')}>4 ft from the fence</Mark>, on the other side. It rests on the top of the fence and reaches the wall. <Mark on={w(3, 'how')}>How long is this ladder?</Mark>
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const { f, w, on } = useCues(scene);
  const step = [w(1, 'three', 1), w(1, 'groups'), w(1, 'three', 2)];
  const got = w(4, 'fifteen');
  const pcs = on(5, 'check');
  const rows = 1 - pcs;
  const third = V.a / wx(V);
  return (
    <>
      <Confetti x={1720} y={600} start={got + 4} seed={7} />
      <Fig c={V} small={on(1, 'rises') * (1 - on(2, 'twelve')) + pcs} big={on(2, 'twelve') * rows} up={pcs}>
        <Stairs c={V} n={3} ao={(i) => ease(f, step[i], 10)} uo={(i) => ease(f, step[i], 10)} o={1 - on(2, 'twelve')} />
        <Under c={V} left="4" right="8" all="12" lo={on(0, 'four')} ro={on(0, 'eight')} ao={on(0, 'twelve')} />
        <FenceH c={V} text="3" opacity={on(1, 'three')} />
        <Side c={V} y1={0} y2={wy(V)} text="9" color={C.blue} opacity={on(1, 'nine') * rows} />
        <Seg a={lad(V, 0)} b={lad(V, 1)} color={C.green} width={22} p={ease(f, got, 20)} opacity={rows} />
        <Label p={lad(V, 0.6, 58)} text="15" size={64} color={C.green} opacity={on(4, 'fifteen') * rows} />
        <Seg a={lad(V, 0)} b={lad(V, third)} color={C.primary} width={20} opacity={pcs} />
        <Seg a={lad(V, third)} b={lad(V, 1)} color={C.amber} width={20} opacity={pcs} />
        <Label p={lad(V, third / 2, 52)} text="5" color={C.primary} opacity={on(5, 'five')} />
        <Label p={lad(V, (1 + third) / 2, 56)} text="10" color={C.amber} opacity={on(5, 'ten')} />
      </Fig>
      <Text x={PX} y={135} w={PW} size={60} weight={900}>{pcs < 0.5 ? 'The new ladder' : 'Check with pieces'}</Text>
      <Eq size={56} y={225} o={rows} color={C.violet} parts={[['4', w(0, 'four')], ['+\\, 8', w(0, 'eight')], ['= 12', w(0, 'twelve')], ['= 3 \\times 4', w(0, 'three')]]} />
      <Eq size={56} y={305} o={rows} color={C.primary} parts={[['3\\text{ up}', w(1, 'three')], ['\\text{for every }4\\text{ across}', w(1, 'every')]]} />
      <Eq size={56} y={385} o={rows} color={C.blue} parts={[['3 \\times 3', w(1, 'three', 1)], ['= 9\\text{ up}', w(1, 'nine')]]} />
      <Eq size={56} y={465} o={rows} color={C.violet} parts={[['12^2', w(2, 'twelve')], ['= 144', w(2, 'one')]]} />
      <Eq size={56} y={545} o={rows} color={C.blue} parts={[['9^2', w(2, 'nine')], ['= 81', w(2, 'eighty-one')]]} />
      <Eq size={56} y={625} o={rows} parts={[['144 + 81', w(2, "that's")], ['= 225', w(2, 'two')]]} />
      {f < got ? <Eq size={56} y={705} color={C.violet} parts={[['?\\, \\times\\, ? = 225', w(3, 'which')]]} /> : <Eq size={56} y={705} o={rows} color={C.green} parts={[['15 \\times 15 = 225', got - 20]]} />}
      <Badge x={1720} y={600} value="15" start={got} chimeAt={lineEnd(scene, 4) - 6} />
      <Eq y={265} color={C.primary} parts={[['3^2 + 4^2 = 5^2', w(5, 'five')]]} />
      <Eq y={370} color="#c47d00" parts={[['8 = 2 \\times 4\\ \\to\\ 2 \\times 5 = 10', w(5, 'ten')]]} />
      <Eq y={560} size={76} color={C.green} parts={[['5', w(5, 'five', 1)], ['+\\, 10', w(5, 'ten', 1)], ['= 15', w(5, 'fifteen')]]} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const { f, w } = useCues(scene);
  const [dx, dy] = [130, 110];
  const p = (i: number, j: number): Pt => [240 + i * dx, 690 - j * dy];
  const t = (i: number) => ease(f, w(0, 'rises') + i * 14, 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 140, width: 1680, height: 660, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)' }} />
      <Text x={920} y={190} w={820} size={56} weight={900} color={C.primary}>The big idea</Text>
      <Text x={920} y={290} w={820} size={54} weight={900} style={fadeUp(f, w(0, 'straight'))}>
        A straight line goes <span style={{ color: '#c47d00' }}>up</span> the same amount for every step <span style={{ color: C.violet }}>across</span>.
      </Text>
      <Text x={920} y={540} w={820} size={52} weight={800} color={C.primary} style={fadeUp(f, w(1, 'small'))}>1. Small triangle → height</Text>
      <Text x={920} y={640} w={820} size={52} weight={800} color={C.violet} style={fadeUp(f, w(1, 'pythagoras'))}>2. Pythagoras → length</Text>
      <Stage>
        <Seg a={p(0, 0)} b={p(4, 4)} color={WOOD} />
        {range(4).map((i) => (
          <g key={i} opacity={t(i)}>
            <Seg a={p(i, i)} b={p(i + 1, i)} color={C.violet} width={10} />
            <Seg a={p(i + 1, i)} b={p(i + 1, i + 1)} color={C.amber} width={10} />
          </g>
        ))}
        <g opacity={t(0)}>
          <text x={305} y={736} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.violet} textAnchor="middle" dominantBaseline="central">across</text>
          <text x={392} y={640} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill="#c47d00" dominantBaseline="central">up</text>
        </g>
      </Stage>
      <SignOff start={w(2, 'keep')} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(Q0, '8', '6', '6', 'The fence is 8 ft tall, 6 ft from the wall and 6 ft from the ladder’s foot. How long is the ladder, in feet?', true),
  slope: Slope,
  pythag: Pythag,
  pieces: Pieces,
  traps: Traps,
  variant: Variant,
  try2: makePause(V0, '3', '4', '8', 'The fence is 3 ft tall, 8 ft from the wall and 4 ft from the ladder’s foot. How long is this ladder, in feet?', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the off-scale question figure, no answer. Same proportions as Q0.
const TH: Cfg = { ox: 80, oy: 590, a: 270, b: 270, h: 281 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Up and', <span style={{ color: C.red }}>Over?</span>]}>
    <svg viewBox="0 0 680 740" style={{ width: '100%', height: '100%' }}>
      <ThumbFig />
    </svg>
  </ThumbFrame>
);
const ThumbFig = () => (
  <svg x={0} y={0} width={1920} height={1080} viewBox="0 0 1920 1080">
    <Fig c={TH}>
      <Label p={pt(TH, TH.a + FW + 14, TH.h * 0.42)} text="8" size={84} color={C.primary} anchor="start" />
      <Label p={pt(TH, TH.a / 2, -78)} text="6" size={84} color={C.blue} />
      <Label p={pt(TH, TH.a * 1.5, -78)} text="6" size={84} color={C.blue} />
      <QMark c={TH} s={1.3} />
    </Fig>
  </svg>
);
