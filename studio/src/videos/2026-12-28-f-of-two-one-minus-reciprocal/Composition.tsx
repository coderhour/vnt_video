import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-f-of-two-one-minus-reciprocal';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // input 2
const VIO = C.violet; // input 1/2
const AMB = '#f59e0b'; // input -1
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';
const INF = 1e9;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). */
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

// ---------- tex ----------
const cl = (c: string, s: string) => String.raw`{\color{${c}}${s}}`;
const RULE = String.raw`f(x)+f\left(1-\dfrac{1}{x}\right)=1+x`;
const RULE_BOXED = String.raw`f(x)+f\left({\color{${VIO}}\boxed{1-\dfrac{1}{x}}}\right)=1+x`;
const RULE12 = String.raw`f(x)+f\left(1-\dfrac{1}{x}\right)=12x`;
const F2 = cl(GRN, String.raw`f(2)`);
const FH = cl(VIO, String.raw`f(1/2)`);
const FM1 = cl(AMB, String.raw`f(-1)`);
const G3 = cl(GRN, String.raw`f(3)`);
const GT = cl(VIO, String.raw`f(2/3)`);
const GM = cl(AMB, String.raw`f(-1/2)`);

// ---------- layout helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean; t?: number; out?: number }> = ({ x, y, tex, size = 60, color = INK, center, t = -30, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 52, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w?: number; h?: number; children: React.ReactNode; border?: string; t?: number; out?: number; center?: boolean; pad?: string }> = ({ x, y, w, h, children, border, t = -30, out, center, pad = '16px 30px' }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: pad, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);
const Chip: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = OK, size = 80, center, children }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, background: color, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 54 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);
const MkAt: React.FC<{ x: number; y: number; ok: boolean; t: number; size?: number }> = ({ x, y, ok, t, size }) => {
  const f = useCurrentFrame();
  const p = Math.max(0, pop(f, t));
  return f < t ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})` }}>
      <Mk ok={ok} size={size} />
    </div>
  );
};
const pulse = (f: number, t: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

type Part = [string, number];
/** One equation in pieces on one baseline, y = its vertical centre; each piece fades in when it is said. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; out?: number }> = ({ x, y, parts, size = 56, center = false, out = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= out) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: `translate(${center ? '-50%' : '0'}, -50%)`, opacity: 1 - ease(f, out - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; t: number; out?: number }> = ({ x, y, w, h, color, t, out }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22 }} />
  </H>
);

/** the rule card, pinned top-left */
const Rule: React.FC<{ t?: number; boxed?: boolean; tex?: string }> = ({ t = -30, boxed, tex = RULE }) => (
  <Card x={60} y={112} t={t} pad="10px 30px">
    <Tex tex={boxed ? RULE_BOXED : tex} size={52} />
  </Card>
);

// ---------- the loop triangle (clockwise: node 0 top, node 1 bottom right, node 2 bottom left) ----------
const P0 = [
  { x: 960, y: 260 },
  { x: 1260, y: 700 },
  { x: 660, y: 700 },
];
const NCOL = [GRN, VIO, AMB];
const LAB = ['2', '1/2', '-1'];
type LoopProps = {
  s?: number;
  ox?: number;
  oy?: number;
  r?: number;
  labels?: string[];
  nodeT?: number[];
  edgeT?: number[];
  lit?: Record<number, number>;
  home?: number;
  glow?: number;
  ls?: number;
};
const nodePos = (s: number, ox: number, oy: number) => P0.map((p) => ({ x: ox + (p.x - 585) * s, y: oy + (p.y - 190) * s }));
const Loop: React.FC<LoopProps> = ({ s = 1, ox = 585, oy = 190, r = 70, labels = LAB, nodeT = [-30, -30, -30], edgeT = [-30, -30, -30], lit = {}, home, glow, ls }) => {
  const f = useCurrentFrame();
  const P = nodePos(s, ox, oy);
  const gl = glow === undefined ? 0 : ease(f, glow, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1, 2].map((i) => {
          const a = P[i];
          const b = P[(i + 1) % 3];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const L = Math.hypot(dx, dy);
          const ux = dx / L;
          const uy = dy / L;
          const x1 = a.x + ux * (r + 6);
          const y1 = a.y + uy * (r + 6);
          const x2 = b.x - ux * (r + 8);
          const y2 = b.y - uy * (r + 8);
          const xe = x2 - ux * 22;
          const ye = y2 - uy * 22;
          const len = Math.hypot(xe - x1, ye - y1);
          const p = ease(f, edgeT[i], 16);
          if (p <= 0) return null;
          const lp = lit[i] === undefined ? 0 : ease(f, lit[i], 10);
          const col = lp > 0 ? VIO : gl > 0 ? OK : '#8a91a0';
          const sw = (lp > 0 ? 11 : 8) + 3 * gl;
          return (
            <g key={i}>
              <path d={`M${x1} ${y1} L${xe} ${ye}`} stroke={col} strokeWidth={sw} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
              <path d={`M${x2} ${y2} L${xe - uy * 16} ${ye + ux * 16} L${xe + uy * 16} ${ye - ux * 16} Z`} fill={col} opacity={p > 0.92 ? 1 : 0} />
            </g>
          );
        })}
      </svg>
      {P.map((p, i) => {
        const q = ease(f, nodeT[i], 12);
        if (q <= 0) return null;
        const hp = i === 0 && home !== undefined ? pulse(f, home) : 0;
        const c = NCOL[i];
        return (
          <div key={i} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: C.card, border: `9px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${(0.7 + 0.3 * q) * (1 + 0.28 * hp)})`, boxShadow: hp > 0 ? `0 0 ${60 * hp}px ${GRN}` : gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : SHADOW, whiteSpace: 'nowrap' }}>
            <Tex tex={labels[i]} size={ls ?? (r >= 70 ? 54 : 50)} color={c} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card pieces ----------
const CHOICES = ['0', String.raw`\dfrac34`, String.raw`\dfrac32`, String.raw`\dfrac94`, '3'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; t?: number; center?: boolean }> = ({ x, y, size = 64, t = -30, center }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, opacity: q, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - q) * 14}px)` }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ background: C.card, borderRadius: 20, padding: '0 32px', height: size * 2.7, boxSizing: 'border-box', fontSize: size, fontWeight: 800, boxShadow: SHADOW, display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: C.muted, fontSize: Math.max(48, size * 0.7) }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};
const QBox: React.FC<{ x: number; w: number; color: string; t: number; children: React.ReactNode }> = ({ x, w, color, t, children }) => (
  <Card x={x} y={400} w={w} h={150} t={t} border={color} center pad="0">
    {children}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Card x={120} y={125} w={1680} t={-30} center pad="18px 30px">
        <Tex tex={RULE} size={72} />
      </Card>
      <QBox x={330} w={420} color={GRN} t={wf(scene, 0, 'f of two', 2)}>
        <Tex tex={F2} size={84} />
        <span style={{ marginLeft: 22, fontSize: 84, fontWeight: 900, color: GRN }}>?</span>
      </QBox>
      <Tag x={795} y={426} t={wf(scene, 0, 'hands you')} size={84} center>
        +
      </Tag>
      <QBox x={840} w={520} color={VIO} t={wf(scene, 0, 'you f of one')}>
        <Tex tex={FH} size={84} />
        <span style={{ marginLeft: 22, fontSize: 84, fontWeight: 900, color: VIO }}>?</span>
      </QBox>
      <Eq x={1400} y={475} size={84} parts={[['=3', wf(scene, 0, 'as well')]]} />
      <Tag x={540} y={573} t={wf(scene, 1, 'one equation')} size={60} center>
        1 equation
      </Tag>
      <Tag x={1100} y={573} t={wf(scene, 1, 'two unknowns')} size={60} color={RED} center>
        2 unknowns
      </Tag>
      <ChoiceRow x={960} y={672} center t={wf(scene, 1, 'two unknowns', 1)} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={120} y={125} w={1680} t={-30} center pad="18px 30px">
      <Tex tex={RULE} size={72} />
    </Card>
    <Tag x={960} y={400} t={wf(scene, 2, 'every real')} size={56} center>
      for every real <i>x</i> except 0 and 1
    </Tag>
    <Tx x={960} y={495} tex={String.raw`${F2}=\,?`} size={96} center t={wf(scene, 3, 'f of two')} />
    <ChoiceRow x={960} y={672} center />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = ease(f, wf(scene, 0, 'a second input'), 14);
  const ts = wf(scene, 1, 'no formula');
  const st = ease(f, ts, 16);
  return (
    <>
      <Rule boxed={f >= wf(scene, 0, 'a second input')} />
      <H t={wf(scene, 0, 'a second input')}>
        <div style={{ position: 'absolute', left: 1130, top: 125, transform: `translateX(${(1 - bx) * -20}px)`, whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`x\ \longrightarrow\ {\color{${VIO}}1-\dfrac{1}{x}}`} size={64} />
        </div>
      </H>
      <H t={wf(scene, 1, 'there\'s no formula')}>
        <div style={{ position: 'absolute', left: 200, top: 365, whiteSpace: 'nowrap', opacity: 0.8 }}>
          <Tex tex={String.raw`f(x)=\,???`} size={84} color={GREY} />
          <div style={{ position: 'absolute', left: -20, top: 52, height: 10, width: `${st * 112}%`, background: RED, borderRadius: 5, opacity: 0.75, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
        </div>
      </H>
      <Card x={1000} y={345} t={wf(scene, 1, 'f of two')} border={GRN} pad="10px 40px">
        <Tex tex={String.raw`${F2}=\,?`} size={84} />
      </Card>
      <Card x={80} y={510} h={155} t={wf(scene, 2, 'zero breaks')} pad="8px 34px">
        <Tex tex={String.raw`x\neq0:\ \dfrac{1}{0}`} size={56} />
      </Card>
      <MkAt x={470} y={558} ok={false} t={wf(scene, 2, 'zero breaks', 0, 24)} size={60} />
      <Card x={800} y={510} h={155} t={wf(scene, 2, 'and one would')} pad="8px 34px">
        <Tex tex={String.raw`x\neq1:\ 1-\dfrac{1}{1}=0`} size={56} />
      </Card>
      <MkAt x={1440} y={558} ok={false} t={wf(scene, 2, 'and one would', 0, 24)} size={60} />
      <ChoiceRow x={80} y={682} size={56} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Rule />
    <Card x={60} y={310} t={-30} pad="16px 34px">
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.4 }}>
        for every real <i>x</i> except 0 and 1:
        <br />
        <Tex tex={String.raw`${F2}=\,?`} size={64} />
      </div>
    </Card>
    <ChoiceRow x={60} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Rule tex={RULE12} />
    <Card x={60} y={310} t={-30} border={VIO} pad="20px 34px">
      <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.45 }}>
        for every real <i>x</i> except 0 and 1:
        <br />
        <Tex tex={String.raw`${G3}=\,?`} size={68} />
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- sol1-loop ----------
const Sol1Loop: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  return (
    <>
      <Rule />
      <Loop
        nodeT={[w(0, 'x equals two', 2), w(0, 'one over two', 0, 0, 1), w(1, 'negative one', 0)]}
        edgeT={[w(0, 'second input'), w(1, 'one divided'), w(2, 'one minus negative')]}
        home={w(2, 'back home')}
        glow={w(3, 'a loop of three')}
      />
      <Eq x={1330} y={510} size={60} parts={[[cl(VIO, String.raw`1-\dfrac12`), w(0, 'one minus one over two')], [cl(VIO, String.raw`=\dfrac12`), w(0, 'which is')]]} />
      <Eq x={440} y={820} size={60} parts={[[String.raw`1\div(1/2)`, w(1, 'one divided')], ['=2', w(1, 'is two')]]} />
      <Eq x={1020} y={820} size={60} parts={[[cl(AMB, '1-2'), w(1, 'one minus two')], [cl(AMB, '=-1'), w(1, 'is negative one')]]} />
      <Tx x={200} y={400} tex={String.raw`1/(-1)=-1`} size={60} t={w(2, 'negative one')} />
      <Eq x={200} y={525} size={60} parts={[[cl(GRN, '1-(-1)'), w(2, 'one minus negative')], [cl(GRN, '=2'), w(2, 'is two')]]} />
      <Tag x={960} y={500} t={w(3, 'a loop of three')} size={58} color={OK} center>
        loop of 3
      </Tag>
    </>
  );
};

// ---------- sol1-system ----------
const SysLoop = { s: 0.55, ox: 90, oy: 330, r: 64, ls: 48 };
const Sol1System: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  const f = useCurrentFrame();
  const X = 900;
  const t6 = w(6, 'add to');
  const tp = ease(f, w(7, 'other two'), 10);
  return (
    <>
      <Rule />
      <Loop {...SysLoop} lit={{ 0: w(1, 'at two'), 1: w(2, 'at one over two'), 2: w(3, 'at negative one') }} />
      <Tag x={X} y={92} t={w(0, 'right side')} size={52} color={VIO}>
        right side = 1 + input
      </Tag>
      <Eq x={X} y={212} parts={[[`${F2}+${FH}`, w(1, 'at two')], ['=1+2', w(1, 'equals')], ['=3', w(1, 'equals three', 1)]]} />
      <Eq x={X} y={328} parts={[[`${FH}+${FM1}`, w(2, 'at one over two')], [String.raw`=1+\dfrac12`, w(2, 'equals')], [String.raw`=\dfrac32`, w(2, 'three over two')]]} />
      <Eq x={X} y={450} parts={[[`${FM1}+${F2}`, w(3, 'at negative one')], ['=1+(-1)', w(3, 'equals')], ['=0', w(3, 'equals zero', 1)]]} />
      <H t={w(4, 'add all three')} out={t6}>
        <div style={{ position: 'absolute', left: 872, top: 180, height: 300, borderLeft: `8px solid ${VIO}`, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 800, top: 283, fontSize: 90, fontWeight: 900, color: VIO, lineHeight: 1 }}>+</div>
      </H>
      <Eq x={X} y={555} out={t6} parts={[[String.raw`2\left[${F2}+${FH}+${FM1}\right]`, w(5, 'each f value')]]} />
      <Eq x={X} y={675} out={t6} parts={[[String.raw`=3+\dfrac32+0`, w(5, 'right sides')], [String.raw`=\dfrac92`, w(5, 'nine over two')]]} />
      <H t={t6}>
        <div style={{ position: 'absolute', left: X, top: 585, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: 'translateY(-50%)' }}>
          <Tex tex={`${F2}+{}`} size={56} />
          <div style={{ border: `6px solid ${tp > 0 ? VIO : 'transparent'}`, borderRadius: 22, padding: '2px 14px' }}>
            <Tex tex={`${FH}+${FM1}`} size={56} />
          </div>
          <span style={{ opacity: ease(f, w(6, 'nine over four'), 8) }}>
            <Tex tex={String.raw`=\dfrac94`} size={56} />
          </span>
        </div>
      </H>
      <Box x={886} y={250} w={910} h={156} color={VIO} t={w(7, 'middle equation')} />
      <Eq x={X} y={745} parts={[[`${F2}=`, w(8, 'so f of two')], [String.raw`\dfrac94-\dfrac32`, w(8, 'nine over four')], [String.raw`=\dfrac94-\dfrac64`, w(8, 'which is')], [String.raw`=\dfrac34`, w(8, 'three over four')]]} />
      <Chip x={300} y={715} t={w(8, 'the answer is b')} color={OK} size={64} center>
        B · 3/4
      </Chip>
      <Chime at={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- sol1-check ----------
const Sol1Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  return (
    <>
      <Rule />
      <Eq x={160} y={375} size={64} parts={[[`${FH}=`, w(0, 'f of one over two')], ['3', w(0, 'is three', 1)], [String.raw`{}-\dfrac34`, w(0, 'minus three over four')], [String.raw`=\dfrac94`, w(0, 'nine over four')]]} />
      <Eq x={160} y={545} size={64} parts={[[`${FM1}=`, w(1, 'f of negative one')], ['0', w(1, 'is zero', 1)], [String.raw`{}-\dfrac34`, w(1, 'minus three over four')], [String.raw`=-\dfrac34`, w(1, 'negative three over four')]]} />
      <Eq x={160} y={730} size={64} parts={[[String.raw`\dfrac94+\left(-\dfrac34\right)`, w(2, 'add those two')], [String.raw`=\dfrac64`, w(2, 'six over four')], [String.raw`=\dfrac32`, w(2, 'three over two')]]} />
      <Eq x={1130} y={375} parts={[[`${F2}+${FH}=3`, w(0, "let's check")]]} />
      <Eq x={1130} y={545} parts={[[`${FM1}+${F2}=0`, w(1, 'f of negative one')]]} />
      <Eq x={1130} y={730} parts={[[String.raw`${FH}+${FM1}=\dfrac32`, w(2, 'add those two')]]} />
      <MkAt x={1760} y={695} ok t={w(2, 'works')} size={72} />
    </>
  );
};

// ---------- sol2 ----------
const SL = { s: 0.58, ox: 80, oy: 325, r: 64, ls: 48 };
const Slot: React.FC<{ x: number; y: number; color: string; tex: string; t: number; t0: number }> = ({ x, y, color, tex, t, t0 }) => {
  const f = useCurrentFrame();
  const q = ease(f, t0, 10);
  const v = ease(f, t, 8);
  if (q <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 260, height: 144, boxSizing: 'border-box', border: `5px ${v > 0 ? 'solid' : 'dashed'} ${color}`, borderRadius: 22, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, whiteSpace: 'nowrap' }}>
      <span style={{ opacity: v }}>
        <Tex tex={tex} size={50} color={color} />
      </span>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  const f = useCurrentFrame();
  const P = nodePos(SL.s, SL.ox, SL.oy);
  const X = 900;
  const tl = w(3, 'the third');
  const t0 = w(0, 'another way');
  // where the token rests: left of node 2, right of node 1/2, above node -1
  const rest = [P[0], P[1], P[2]].map((p, i) => ({ x: p.x + [-134, 70, -32][i], y: p.y + [-32, -32, -134][i] }));
  const stops = [
    { t: w(1, 'letter t', 1), p: rest[0] },
    { t: w(1, 'gives'), p: rest[1] },
    { t: w(2, 'f of negative one'), p: rest[2] },
    { t: w(3, 'closes'), p: rest[0] },
  ];
  let seg = -1;
  stops.forEach((st, i) => {
    if (f >= st.t) seg = i;
  });
  const tok = (() => {
    if (seg < 0) return null;
    if (seg === 0) return stops[0].p;
    const q = ease(f, stops[seg].t, 20);
    return { x: stops[seg - 1].p.x + (stops[seg].p.x - stops[seg - 1].p.x) * q, y: stops[seg - 1].p.y + (stops[seg].p.y - stops[seg - 1].p.y) * q };
  })();
  return (
    <>
      <Rule />
      <Loop {...SL} lit={{ 0: w(1, 'gives'), 1: w(2, 'then f of negative one'), 2: w(3, 'closes') }} />
      <Slot x={P[0].x + 75} y={P[0].y - 72} color={GRN} tex="t" t={w(1, 'letter t', 1)} t0={t0} />
      <Slot x={P[1].x - 130} y={P[1].y + 70} color={VIO} tex="3-t" t={w(1, 'three minus t')} t0={t0} />
      <Slot x={50} y={P[2].y + 70} color={AMB} tex={String.raw`t-\dfrac32`} t={w(2, "that's")} t0={t0} />
      {tok && (
        <div style={{ position: 'absolute', left: tok.x, top: tok.y, width: 64, height: 64, borderRadius: '50%', background: INK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontStyle: 'italic', boxShadow: SHADOW }}>t</div>
      )}
      <Eq x={X} y={145} parts={[[`${F2}+${FH}=3`, t0]]} />
      <Eq x={X} y={250} parts={[[String.raw`${FH}+${FM1}=\dfrac32`, w(0, 'one unknown')]]} />
      <Eq x={X} y={362} parts={[[`${FM1}+${F2}=0`, w(0, 'the loop')]]} />
      <Box x={886} y={320} w={600} h={86} color={AMB} t={tl} />
      <Eq x={X} y={465} out={tl} parts={[[`${FH}=`, w(1, 'gives')], ['3-t', w(1, 'three minus t')]]} />
      <Eq x={X} y={575} out={tl} parts={[[`${FM1}=`, w(2, 'f of negative one')], [String.raw`\dfrac32-(3-t)`, w(2, 'three over two')]]} />
      <Eq x={X} y={725} out={tl} parts={[[String.raw`=\dfrac32-3+t`, w(2, 'minus all')], [String.raw`=t-\dfrac32`, w(2, "that's")]]} />
      <Eq x={X} y={520} parts={[[String.raw`\left(t-\dfrac32\right)`, w(3, 't minus three over two')], ['{}+t', w(3, 'plus t')], ['=0', w(3, 'equals zero', 1)]]} />
      <Eq x={X} y={700} parts={[['2t', w(4, 'two times t')], [String.raw`=\dfrac32`, w(4, 'three over two')], [',\\ t', w(4, 'and t')], [String.raw`=\dfrac34`, w(4, 'three over four')]]} />
      <MkAt x={1380} y={670} ok t={w(4, 'three over four', 0, 10)} size={60} />
    </>
  );
};

// ---------- sol3 ----------
const Seg: React.FC<{ tex: string; strike?: number }> = ({ tex, strike }) => {
  const f = useCurrentFrame();
  const q = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <span style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.4 * q }}>
      <Tex tex={tex} size={60} />
      {q > 0 && <div style={{ position: 'absolute', left: -6, top: '48%', height: 9, width: `${q * 108}%`, background: RED, borderRadius: 5, transform: 'rotate(-5deg)', transformOrigin: 'left center' }} />}
    </span>
  );
};
const SignRow: React.FC<{ y: number; sign: string; t: number; items: [string, number?][] }> = ({ y, sign, t, items }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', transform: 'translateY(-50%)' }}>
      <div style={{ width: 76, height: 76, marginRight: 14, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, lineHeight: 1 }}>{sign}</div>
      {items.map(([tex, st], i) => (
        <Seg key={i} tex={tex} strike={st} />
      ))}
    </div>
  </H>
);
const Sol3: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  const s1 = w(1, 'f of one over two cancels');
  const s2 = w(1, 'and so does');
  const X = 1000;
  return (
    <>
      <Rule />
      <SignRow y={372} sign="+" t={w(0, 'the first equation')} items={[[F2], ['+'], [FH, s1], ['=3']]} />
      <SignRow y={497} sign="−" t={w(0, 'minus the second')} items={[[FH, s1], ['+'], [FM1, s2], [String.raw`=\dfrac32`]]} />
      <SignRow y={622} sign="+" t={w(0, 'plus the third')} items={[[FM1, s2], ['+'], [F2], ['=0']]} />
      <Eq x={X} y={372} parts={[[String.raw`2\cdot ${F2}`, w(1, 'two copies')], [String.raw`=3-\dfrac32+0`, w(2, 'on the right')]]} />
      <Eq x={1222} y={520} parts={[[String.raw`=\dfrac32`, w(2, "that's")]]} />
      <Eq x={X} y={668} parts={[[`${F2}=`, w(3, 'cut that')], [String.raw`\dfrac32\div2`, w(3, 'in half')], [String.raw`=\dfrac34`, w(3, 'three over four')]]} />
      <Chip x={60} y={735} t={w(4, 'a loop of three')} color={VIO} size={52}>
        loop of 3 → one value
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; h: number; t0: number; t: number; letter: string; head: string; rows: React.ReactNode[]; val: string }> = ({ x, y, h, t0, t, letter, head, rows, val }) => {
  const f = useCurrentFrame();
  const sk = ease(f, t + 40, 12);
  return (
    <H t={t0}>
      <div style={{ position: 'absolute', left: x, top: y, width: 890, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '12px 28px', boxShadow: SHADOW }}>
        <div style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: RED, opacity: ease(f, t, 12) }}>{head}</div>
        {rows.map((r, i) => (
          <div key={i} style={{ whiteSpace: 'nowrap', marginTop: i ? 10 : 24, opacity: ease(f, t, 12) }}>
            {r}
          </div>
        ))}
        <div style={{ position: 'absolute', right: 26, top: 14, background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 26px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {letter} · {val}
          <div style={{ position: 'absolute', left: 8, top: '52%', height: 8, width: `${sk * 92}%`, background: RED, borderRadius: 4, transform: 'rotate(-6deg)', transformOrigin: 'left center' }} />
        </div>
      </div>
    </H>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  const f = useCurrentFrame();
  const ts = w(3, 'you still have');
  const t0 = w(0, 'every wrong choice');
  return (
    <>
      <TrapCard x={35} y={130} h={275} t0={t0} t={w(1, 'choice e')} letter="E" head="first right side" val="3" rows={[<Tex key="a" tex={`${F2}+${FH}=3`} size={56} />]} />
      <TrapCard x={985} y={130} h={275} t0={t0} t={w(2, 'choice d')} letter="D" head="all three added" val="9/4" rows={[<Tex key="a" tex={String.raw`${F2}+${FH}+${FM1}=\dfrac94`} size={56} />]} />
      <TrapCard
        x={35}
        y={430}
        h={365}
        t0={t0}
        t={w(3, 'choice c')}
        letter="C"
        head="only the other two"
        val="3/2"
        rows={[
          <Tex key="a" tex={String.raw`${FH}+${FM1}=\dfrac32`} size={56} />,
          <span key="b" style={{ opacity: ease(f, ts, 10) }}>
            <Tex tex={String.raw`\text{still:}\ 9/4-3/2`} size={56} color={C.muted} />
          </span>,
        ]}
      />
      <TrapCard x={985} y={430} h={365} t0={t0} t={w(4, 'choice a')} letter="A" head="third right side" val="0" rows={[<Tex key="a" tex={`${FM1}+${F2}=0`} size={56} />]} />
      <Chip x={960} y={18} t={w(0, "isn't")} color={OK} size={50} center>
        <Tex tex="f(2)=3/4" size={52} color="#fff" />
      </Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={250} center size={76} parts={[[String.raw`f(x)+f\left(1-\dfrac{1}{x}\right)=`, -30], [cl(VIO, '12x'), wf(scene, 0, 'twelve x')]]} />
    <Card x={300} y={470} w={1320} t={wf(scene, 1, 'every real')} border={VIO} center pad="24px 30px">
      <div style={{ fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 100 }}>
        <Tex tex={String.raw`x\neq0,1`} size={84} />
        <Tex tex={String.raw`${G3}=\,?`} size={96} />
      </div>
    </Card>
  </>
);

// ---------- variant-answer ----------
const VL = { s: 0.55, ox: 95, oy: 375, r: 84 };
const Vanswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, k = 0, o = 0, n = 0) => wf(scene, i, p, k, o, n);
  const X = 900;
  const t1 = w(1, 'thirty six', 0, -24);
  return (
    <>
      <Rule tex={RULE12} />
      <Loop {...VL} ls={48} labels={['3', '2/3', '-1/2']} nodeT={[w(0, 'three goes'), w(0, 'two over three'), w(0, 'negative one over two')]} edgeT={[w(0, 'three goes'), w(0, 'to negative'), w(0, 'and back')]} home={w(0, 'and back', 2)} />
      <Eq x={X} y={215} out={t1} parts={[[String.raw`1-\dfrac13=\dfrac23`, w(0, 'two over three')]]} />
      <Eq x={X} y={370} out={t1} parts={[[String.raw`1-1\div\dfrac23=1-\dfrac32=-\dfrac12`, w(0, 'negative one over two')]]} />
      <Eq x={X} y={540} out={t1} parts={[[String.raw`1-1\div\left(-\dfrac12\right)=1+2=3`, w(0, 'and back')]]} />
      <Eq x={X} y={190} parts={[[`${G3}+${GT}=`, t1], ['36', w(1, 'thirty six')]]} />
      <Eq x={X} y={300} parts={[[`${GT}+${GM}=`, w(1, 'eight') - 20], ['8', w(1, 'eight')]]} />
      <Eq x={X} y={410} parts={[[`${GM}+${G3}=`, w(1, 'negative six') - 20], ['-6', w(1, 'negative six')]]} />
      <Eq x={X} y={520} parts={[['36+8-6=', w(2, 'those add')], ['38', w(2, 'thirty eight')]]} />
      <Eq x={X} y={620} parts={[[String.raw`38\div2=`, w(2, 'so the three')], ['19', w(2, 'nineteen')]]} />
      <Box x={886} y={252} w={700} h={96} color={VIO} t={w(3, 'right side eight')} />
      <Eq x={X} y={735} parts={[[`${G3}=19-8=`, w(3, 'nineteen minus')], ['11', w(3, 'eleven')]]} />
      <Chip x={1500} y={680} t={w(3, 'eleven')} color={OK} size={72}>
        11
      </Chip>
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const out = at(scene, 2, 0);
  const ph = String.raw`\phantom{0}`;
  return (
    <>
      <Card x={120} y={150} w={1180} border={GRN} t={wf(scene, 0, 'follow the chain')} out={out} center pad="26px 40px">
        <div style={{ textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.35 }}>
          A rule sends one input to another?
          <br />
          Follow the chain.
        </div>
      </Card>
      <Card x={120} y={450} w={1180} border={VIO} t={wf(scene, 1, 'write the rule')} out={out} center pad="26px 30px">
        <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.4 }}>
          Loops back? Write the rule at every stop,
          <br />
          then combine the equations.
        </div>
      </Card>
      <Loop s={0.6} ox={1380} oy={250} r={50} labels={[ph, ph, ph]} nodeT={[wf(scene, 0, 'follow'), wf(scene, 0, 'chain'), wf(scene, 0, 'loops')]} edgeT={[wf(scene, 0, 'chain'), wf(scene, 0, 'loops'), wf(scene, 0, 'back')]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-loop': Sol1Loop,
  'sol1-system': Sol1System,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': Vanswer,
  recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rule card and two unknown boxes. No loop, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['One Rule,', 'Two', <span key="h" style={{ color: RED }}>Unknowns</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 50 }}>
      <div style={{ background: C.card, borderRadius: 22, padding: '8px 22px', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
        <Tex tex={RULE} size={40} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        {[GRN, VIO].map((c, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            {i === 1 && <span style={{ fontSize: 96, fontWeight: 900 }}>+</span>}
            <div style={{ width: 210, height: 210, borderRadius: 34, border: `10px solid ${c}`, background: C.card, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, color: c }}>?</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
