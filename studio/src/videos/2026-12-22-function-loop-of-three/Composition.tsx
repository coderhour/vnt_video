import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-22-function-loop-of-three';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // A = x
const VIO = C.violet; // B = 1/(1-x)
const AMB = '#f59e0b'; // C = (x-1)/x
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const GREY = '#b5bac6';
const SHADOW = '0 8px 30px rgba(30,40,80,0.07)';

// ---------- tex helpers ----------
const cl = (c: string, s: string) => String.raw`{\color{${c}}${s}}`;
const tA = cl(GRN, 'A');
const tB = cl(VIO, 'B');
const tC = cl(AMB, 'C');
const RULE = String.raw`f(x)+f\left(\dfrac{1}{1-x}\right)=x`;
const RULE_BOXED = String.raw`f(x)+f\left({\color{${VIO}}\boxed{\dfrac{1}{1-x}}}\right)=x`;
const F2 = cl(GRN, String.raw`f(2)`);
const FM1 = cl(VIO, String.raw`f(-1)`);
const FH = cl(AMB, String.raw`f(1/2)`);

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
const Card: React.FC<{ x: number; y: number; w?: number; h?: number; children: React.ReactNode; border?: string; t?: number; out?: number; center?: boolean; pad?: string; bg?: string }> = ({ x, y, w, h, children, border, t = -30, out, center, pad = '16px 30px', bg = C.card }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: pad, boxShadow: SHADOW, display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', whiteSpace: 'nowrap' }}>{children}</div>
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
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

/** the rule card, pinned top-left (asked through sol2) */
const Rule: React.FC<{ t?: number; boxed?: boolean; out?: number }> = ({ t = -30, boxed, out }) => (
  <Card x={60} y={112} t={t} out={out} pad="10px 30px">
    <Tex tex={boxed ? RULE_BOXED : RULE} size={52} />
  </Card>
);

// ---------- the loop triangle ----------
const P0 = [
  { x: 960, y: 260 },
  { x: 1260, y: 700 },
  { x: 660, y: 700 },
];
const LAB_NUM = ['2', '-1', String.raw`\tfrac12`];
const LAB_SMALL = ['2', '-1', String.raw`\tfrac12`];
const LAB_ABC = ['A', 'B', 'C'];
const NCOL = [GRN, VIO, AMB];
type LoopProps = {
  s?: number;
  ox?: number;
  oy?: number;
  r?: number;
  labels?: string[];
  nodeT?: number[];
  edgeT?: number[];
  lit?: Record<number, number>; // edge index -> frame it lights up violet
  home?: number; // frame node 0 pulses
  glow?: number; // frame the whole loop glows
  filled?: boolean;
  out?: number;
};
const Loop: React.FC<LoopProps> = ({ s = 1, ox = 585, oy = 190, r = 70, labels = LAB_NUM, nodeT = [-30, -30, -30], edgeT = [-30, -30, -30], lit = {}, home, glow, filled, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  const P = P0.map((p) => ({ x: ox + (p.x - 585) * s, y: oy + (p.y - 190) * s }));
  const gl = glow === undefined ? 0 : ease(f, glow, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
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
        const hp = i === 0 && home !== undefined ? pulse(f, home, 26) : 0;
        const c = NCOL[i];
        return (
          <div key={i} style={{ position: 'absolute', left: p.x - r, top: p.y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: filled ? c : C.card, border: `${filled ? 0 : 9}px solid ${c}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: q, transform: `scale(${(0.7 + 0.3 * q) * (1 + 0.28 * hp)})`, boxShadow: hp > 0 ? `0 0 ${60 * hp}px ${GRN}` : gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : SHADOW, whiteSpace: 'nowrap' }}>
            <Tex tex={labels[i]} size={r >= 70 ? 72 : 52} color={filled ? '#fff' : c} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- hook cards (f(2) ? f(-1)) ----------
const HookCards: React.FC<{ y: number; left: string; right: string; mid: '?' | '>'; t?: number; out?: number; check?: number; h?: number; size?: number }> = ({ y, left, right, mid, t = -30, out, check, h = 200, size = 84 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out, 0, 10);
  const q = ease(f, t, 12);
  if (q <= 0 || o <= 0) return null;
  const ck = check === undefined ? 0 : ease(f, check, 10);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: q * o, pointerEvents: 'none' }}>
      {[
        { x: 480, tex: left, ok: true },
        { x: 1440, tex: right, ok: false },
      ].map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.x - 280, top: y, width: 560, height: h, boxSizing: 'border-box', background: C.card, border: `7px solid ${i === 0 ? GRN : VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: i === 0 && ck > 0 ? `0 0 ${50 * ck}px rgba(33,196,93,0.55)` : SHADOW, whiteSpace: 'nowrap' }}>
          <Tex tex={c.tex} size={size} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960 - 55, top: y + h / 2 - 55, width: 110, height: 110, borderRadius: '50%', background: mid === '?' ? VIO : OK, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 24px rgba(30,40,80,0.2)' }}>{mid === '?' ? '?' : '>'}</div>
      {ck > 0 && (
        <div style={{ position: 'absolute', left: 480 + 280 - 40, top: y - 40, transform: `scale(${Math.max(0, pop(f, check!))})` }}>
          <Mk ok size={84} />
        </div>
      )}
    </div>
  );
};

// ---------- question card ----------
const CHOICES = ['2', '3', '4', '6', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number }> = ({ x, y, size = 64, start = () => -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((c, i) => {
        const q = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: q, transform: `translateY(${(1 - q) * 14}px)`, background: C.card, borderRadius: 20, padding: '10px 32px', fontSize: size, fontWeight: 800, boxShadow: SHADOW, display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{ color: C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = ease(f, s(1, 0.25), 16);
  return (
    <>
      <Card x={160} y={120} w={1600} t={-30} center pad="20px 30px">
        <Tex tex={RULE} size={76} />
      </Card>
      <HookCards y={470} left={String.raw`f(2)`} right={String.raw`f(-1)`} mid="?" />
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 960, top: 710, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: 0.8 }}>
          <Tex tex={String.raw`f(x)=\,???`} size={84} color={GREY} />
          <div style={{ position: 'absolute', left: -20, top: 52, height: 10, width: `${st * 112}%`, background: RED, borderRadius: 5, opacity: 0.75, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
        </div>
      </H>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={105} w={1680} t={s(1, 0.05)} center pad="18px 30px">
        <Tex tex={RULE} size={72} />
      </Card>
      <Tag x={960} y={385} t={s(2, 0.1)} size={56} color={INK} center>
        for every real x except 0 and 1
      </Tag>
      <H t={s(3, 0.1)}>
        <div style={{ position: 'absolute', left: 960, top: 480, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
          Sum of all real <i>x</i> with <Tex tex="f(x)=2" size={72} />?
        </div>
      </H>
      <ChoiceRow x={330} y={660} start={(i) => (i < 3 ? s(4, 0.15 + 0.22 * i) : s(5, 0.1 + 0.3 * (i - 3)))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const bx = ease(f, s(0, 0.35), 14);
  return (
    <>
      <Rule boxed={f >= s(0, 0.25)} />
      <H t={s(0, 0.35)}>
        <div style={{ position: 'absolute', left: 1150, top: 130, transform: `translateX(${(1 - bx) * -20}px)`, whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`x\ \longrightarrow\ {\color{${VIO}}\dfrac{1}{1-x}}`} size={72} />
        </div>
      </H>
      <H t={s(1, 0.05)}>
        <div style={{ position: 'absolute', left: 160, top: 360, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: SHADOW, fontSize: 52, fontWeight: 600, lineHeight: 1.5, textAlign: 'center' }}>
          Find every <Mark on={s(1, 0.5)}>real</Mark> <i>x</i> with <Mark on={s(1, 0.25)}><Tex tex="f(x)=2" size={58} /></Mark>, then add them up: the <Mark on={s(1, 0.75)}>sum</Mark>.
        </div>
      </H>
      <Card x={540} y={640} t={s(2, 0.15)} pad="8px 34px">
        <Tex tex={String.raw`x\neq 0`} size={64} color={C.muted} />
      </Card>
      <Card x={1000} y={640} t={s(2, 0.4)} pad="8px 34px">
        <Tex tex={String.raw`x\neq 1`} size={64} color={C.muted} />
      </Card>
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
        sum of all real <i>x</i> with <Tex tex="f(x)=2" size={58} />?
      </div>
    </Card>
    <ChoiceRow x={60} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Rule />
    <Card x={60} y={310} t={-30} border={VIO} pad="20px 34px">
      <div style={{ fontSize: 56, fontWeight: 800, lineHeight: 1.45 }}>
        <Tex tex="f(x)=3" size={64} />: sum of all
        <br />
        real <i>x</i>?
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- sol1-loop ----------
const Sol1Loop: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rule />
      <Loop nodeT={[s(0, 0), s(0, 0.85), s(1, 0.75)]} edgeT={[s(0, 0.35), s(1, 0.2), s(2, 0.3)]} home={s(2, 0.85)} glow={s(3, 0.1)} />
      <Tx x={1330} y={440} tex={String.raw`\dfrac{1}{1-2}=-1`} size={60} t={s(0, 0.5)} />
      <Tx x={960} y={760} tex={String.raw`\dfrac{1}{1+1}=\dfrac12`} size={60} center t={s(1, 0.3)} />
      <Tx x={590} y={400} tex={String.raw`\dfrac{1}{1-\frac12}=2`} size={60} center t={s(2, 0.45)} />
      <Tag x={960} y={520} t={s(3, 0.15)} size={58} color={OK} center>
        loop of 3
      </Tag>
    </>
  );
};

// ---------- sol1-system ----------
const SysLoop = { s: 0.55, ox: 90, oy: 330, r: 58 };
const Sol1System: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const o8 = s(8, 0.05);
  const Z = 52;
  return (
    <>
      <Rule />
      <Loop {...SysLoop} labels={LAB_SMALL} nodeT={[-30, -30, -30]} edgeT={[-30, -30, -30]} lit={{ 0: s(0, 0.4), 1: s(1, 0.3), 2: s(2, 0.3) }} out={o8} />
      <Tx x={900} y={118} tex={String.raw`${F2}+${FM1}=2`} size={Z} t={s(0, 0.5)} out={o8} />
      <Tx x={900} y={203} tex={String.raw`${FM1}+${FH}=-1`} size={Z} t={s(1, 0.3)} out={o8} />
      <Tx x={900} y={288} tex={String.raw`${FH}+${F2}=1/2`} size={Z} t={s(2, 0.3)} out={o8} />
      <H t={s(3, 0.2)} out={s(5, 0.05)}>
        <div style={{ position: 'absolute', left: 878, top: 120, height: 240, borderLeft: `8px solid ${VIO}`, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 830, top: 190, fontSize: 80, fontWeight: 900, color: VIO, lineHeight: 1 }}>+</div>
        <div style={{ position: 'absolute', left: 900, top: 372, width: 760, height: 6, background: C.ink, opacity: 0.4, borderRadius: 3 }} />
      </H>
      <Tx x={900} y={395} tex={String.raw`2\,\left[\,${F2}+${FM1}+${FH}\,\right]`} size={Z} t={s(4, 0.1)} out={s(5, 0.05)} />
      <Tx x={900} y={480} tex={String.raw`=2-1+\dfrac12=\dfrac32`} size={Z} t={s(4, 0.45)} out={s(5, 0.05)} />
      <Tx x={900} y={400} tex={String.raw`${F2}+${FM1}+${FH}=\dfrac34`} size={Z} t={s(5, 0.15)} out={o8} />
      <Tx x={900} y={525} tex={String.raw`${F2}=\dfrac34-\left[\,${FM1}+${FH}\,\right]`} size={Z} t={s(6, 0.1)} out={s(7, 0.02)} />
      <Tx x={900} y={640} tex={String.raw`=\dfrac34-(-1)=\dfrac74`} size={Z} t={s(6, 0.6)} out={s(7, 0.02)} />
      <Tx x={900} y={525} tex={String.raw`${FM1}=\dfrac34-\left[\,${FH}+${F2}\,\right]`} size={Z} t={s(7, 0.1)} out={o8} />
      <Tx x={900} y={640} tex={String.raw`=\dfrac34-\dfrac12=\dfrac14`} size={Z} t={s(7, 0.6)} out={o8} />
      {/* the "other two": the middle row (for f(2)), then the third row (for f(-1)) */}
      <H t={s(6, 0.1)} out={s(7, 0.02)}>
        <div style={{ position: 'absolute', left: 888, top: 196, width: 640, height: 84, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 22 }} />
      </H>
      <H t={s(7, 0.1)} out={o8}>
        <div style={{ position: 'absolute', left: 888, top: 281, width: 640, height: 84, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 22 }} />
      </H>
      <HookCards y={380} h={240} size={72} left={String.raw`f(2)=\dfrac74`} right={String.raw`f(-1)=\dfrac14`} mid=">" t={s(8, 0.2)} check={s(8, 0.75)} />
    </>
  );
};

// ---------- sol1-general ----------
const GenLoop = { s: 0.62, ox: 80, oy: 330, r: 58 };
const Sol1General: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const Z = 52;
  return (
    <>
      <Rule />
      <Loop {...GenLoop} labels={LAB_ABC} nodeT={[-30, -30, -30]} edgeT={[-30, -30, -30]} lit={{ 2: s(2, 0.1) }} />
      <H t={s(0, 0.5)}>
        <div style={{ position: 'absolute', left: 80, top: 745, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>2 → A, −1 → B, ½ → C</div>
      </H>
      <Tx x={880} y={120} tex={String.raw`${tA}=x`} size={Z} t={s(1, 0.2)} out={s(3, 0.05)} />
      <Tx x={1100} y={120} tex={String.raw`${tB}=\dfrac{1}{1-x}`} size={Z} t={s(1, 0.45)} out={s(3, 0.05)} />
      <Tx x={1520} y={120} tex={String.raw`${tC}=\dfrac{x-1}{x}`} size={Z} t={s(1, 0.7)} out={s(3, 0.05)} />
      <Tx x={880} y={290} tex={String.raw`${tB}\to${tC}:\ \dfrac{1}{1-\dfrac{1}{1-x}}=\dfrac{x-1}{x}`} size={Z} t={s(2, 0.05)} out={s(3, 0.05)} />
      <Tx x={880} y={510} tex={String.raw`${tC}\to${tA}:\ 1-\dfrac{x-1}{x}=\dfrac1x`} size={Z} t={s(2, 0.35)} out={s(3, 0.05)} />
      <Tx x={1000} y={640} tex={String.raw`\dfrac{1}{1/x}=x`} size={Z} t={s(2, 0.65)} out={s(3, 0.05)} />
      <Tx x={880} y={120} tex={String.raw`f(${tA})+f(${tB})=${tA}`} size={Z} t={s(3, 0.1)} out={s(4, 0.05)} />
      <Tx x={880} y={220} tex={String.raw`f(${tB})+f(${tC})=${tB}`} size={Z} t={s(3, 0.2)} out={s(4, 0.05)} />
      <Tx x={880} y={320} tex={String.raw`f(${tC})+f(${tA})=${tC}`} size={Z} t={s(3, 0.3)} out={s(4, 0.05)} />
      <Tx x={880} y={440} tex={String.raw`f(${tA})+f(${tB})+f(${tC})=\dfrac{${tA}+${tB}+${tC}}{2}`} size={Z} t={s(3, 0.5)} out={s(4, 0.05)} />
      <Tx x={880} y={600} tex={String.raw`f(${tA})=\dfrac{${tA}+${tB}+${tC}}{2}-${tB}`} size={Z} t={s(3, 0.75)} out={s(4, 0.05)} />
      <H t={s(3, 0.6)} out={s(4, 0.05)}>
        <div style={{ position: 'absolute', left: 868, top: 212, width: 560, height: 92, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 22 }} />
      </H>
      <Card x={880} y={200} t={s(4, 0.1)} out={s(5, 0.05)} border={OK} pad="14px 40px">
        <Tex tex={String.raw`f(${tA})=\dfrac{${tA}-${tB}+${tC}}{2}`} size={72} />
      </Card>
      <Card x={860} y={200} t={s(5, 0.1)} border={OK} pad="14px 30px">
        <Tex tex={String.raw`f(x)=\dfrac12\left(x-\dfrac{1}{1-x}+\dfrac{x-1}{x}\right)`} size={54} />
      </Card>
    </>
  );
};

// ---------- sol1-cubic ----------
const ABC4 = String.raw`${tA}-${tB}+${tC}=4`;
const XROW = String.raw`${cl(GRN, 'x')}\,{\color{${VIO}}-\dfrac{1}{1-x}}\,${cl(AMB, String.raw`+\dfrac{x-1}{x}`)}=4`;
const Sol1Cubic: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  // the 4x² flies from the right side to the left (positions read off stills)
  const fl = ease(f, s(3, 0.2), 26);
  const fx = 1040 + (625 - 1040) * fl;
  const fy = 565 + (715 - 565) * fl - Math.sin(Math.PI * fl) * 70;
  const mid = fl > 0.5;
  return (
    <>
      <Rule />
      <Tx x={960} y={300} tex={String.raw`\dfrac12\left(${tA}-${tB}+${tC}\right)=2`} size={64} center t={s(0, 0.15)} out={s(0, 0.55)} />
      <Tx x={960} y={310} tex={ABC4} size={68} center t={s(0, 0.6)} out={s(1, 0.05)} />
      <Tx x={960} y={290} tex={XROW} size={60} center t={s(1, 0.1)} out={s(1, 0.68)} />
      <Tx x={960} y={430} tex={String.raw`-\dfrac{1}{1-x}=+\dfrac{1}{x-1}`} size={56} center t={s(1, 0.3)} out={s(1, 0.68)} />
      <Chip x={960} y={585} t={s(1, 0.5)} out={s(1, 0.68)} color={VIO} size={52} center>
        multiply every term by x(x − 1)
      </Chip>
      <Tx x={960} y={300} tex={String.raw`${cl(GRN, String.raw`x^2(x-1)`)}+${cl(VIO, 'x')}+${cl(AMB, String.raw`(x-1)^2`)}=4x(x-1)`} size={60} center t={s(1, 0.72)} out={s(3, 0.0)} />
      <Tx x={960} y={420} tex={String.raw`x^3-\cancel{x^2}+x+\cancel{x^2}-2x+1=4x^2-4x`} size={60} center t={s(2, 0.15)} out={s(3, 0.0)} />
      <Tx x={960} y={560} tex={String.raw`x^3-x+1=4x^2-4x`} size={72} center t={s(2, 0.65)} out={s(3, 0.0)} />
      <Tx x={960} y={560} tex={String.raw`x^3-x+1=\,${cl(RED, '4x^2')}-4x`} size={72} center t={s(3, 0.0)} />
      {f >= s(3, 0.2) && f < s(3, 0.8) && (
        <div style={{ position: 'absolute', left: fx, top: fy, whiteSpace: 'nowrap', opacity: 1 - 0.2 * fl }}>
          <Tex tex={cl(RED, mid ? '-4x^2' : '4x^2')} size={72} />
        </div>
      )}
      <Tx x={960} y={700} tex={String.raw`x^3\,${cl(RED, '-4x^2')}+3x+1=0`} size={80} center t={s(3, 0.8)} />
    </>
  );
};

// ---------- sol1-sum ----------
const Sol1Sum: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Rule />
      <Tx x={960} y={300} tex={String.raw`(x-r)(x-s)(x-t)`} size={72} center t={s(0, 0.2)} />
      <Tx x={960} y={430} tex={String.raw`=\ x^3\,\boxed{${cl(AMB, String.raw`-(r+s+t)x^2`)}}+\cdots`} size={72} center t={s(1, 0.3)} />
      <Tx x={960} y={580} tex={String.raw`x^3\,\boxed{${cl(AMB, '-4x^2')}}+3x+1`} size={72} center t={s(2, 0.05)} />
      <Tx x={960} y={730} tex={String.raw`-(r+s+t)=-4\ \Rightarrow\ ${cl(OK, 'r+s+t=4')}`} size={72} center t={s(2, 0.5)} />
    </>
  );
};

// ---------- sol1-real ----------
const gfun = (x: number) => x ** 3 - 4 * x ** 2 + 3 * x + 1;
const GX0 = 900;
const GDX = 940 / 4.2;
const GY0 = 430;
const GDY = 52;
const gx = (x: number) => GX0 + (x + 1) * GDX;
const gy = (y: number) => GY0 - y * GDY;
const CURVE = Array.from({ length: 106 }, (_, i) => {
  const x = -1 + (4.2 * i) / 105;
  return `${i === 0 ? 'M' : 'L'}${gx(x).toFixed(1)} ${gy(gfun(x)).toFixed(1)}`;
}).join(' ');
const ROOTS = [-0.2470, 1.4450, 2.8020]; // positions only (never shown as numbers)
const Sol1Real: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const draw = ease(f, s(1, 0.05), 60);
  const XS = [-1, 0, 1, 2, 3];
  const cx = (i: number) => 230 + i * 130;
  const showAll = ease(f, s(1, 0.1), 10);
  return (
    <>
      <Rule />
      <Chip x={430} y={330} t={s(0, 0.2)} out={s(1, 0.1)} color={AMB} size={100} center>
        REAL?
      </Chip>
      {/* graph */}
      <H t={s(1, 0.0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs>
            <clipPath id="gclip">
              <rect x={0} y={0} width={GX0 - 30 + draw * 1000} height={1080} />
            </clipPath>
          </defs>
          <path d={`M${gx(-1) - 30} ${GY0} L${gx(3.2) + 30} ${GY0}`} stroke={GREY} strokeWidth={5} />
          <path d={CURVE} stroke={VIO} strokeWidth={8} fill="none" strokeLinejoin="round" clipPath="url(#gclip)" />
          {XS.map((x, i) => {
            const t = s(1, 0.3 + 0.12 * i);
            const d = pop(f, t);
            return d > 0 ? <circle key={x} cx={gx(x)} cy={gy(gfun(x))} r={13 * d} fill={gfun(x) < 0 ? RED : OK} stroke="#fff" strokeWidth={4} /> : null;
          })}
        </svg>
        {XS.map((x) => (
          <div key={x} style={{ position: 'absolute', left: gx(x) - 40, top: x === 2 ? GY0 - 70 : GY0 + 14, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, textShadow: '0 0 8px #f6f7fb, 0 0 8px #f6f7fb, 0 0 8px #f6f7fb' }}>
            {x < 0 ? `−${-x}` : x}
          </div>
        ))}
      </H>
      {/* table */}
      <H t={s(1, 0.1)}>
        <div style={{ position: 'absolute', left: 60, top: 292, whiteSpace: 'nowrap' }}>
          <Tex tex={String.raw`g(x)=x^3-4x^2+3x+1`} size={52} color={C.muted} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 380, fontSize: 60, fontWeight: 900, fontStyle: 'italic' }}>x</div>
        <div style={{ position: 'absolute', left: 60, top: 470, fontSize: 60, fontWeight: 900, fontStyle: 'italic' }}>g</div>
        {XS.map((x, i) => {
          const t = s(1, 0.3 + 0.12 * i);
          const q = ease(f, t, 8);
          const v = gfun(x);
          return (
            <div key={x} style={{ opacity: showAll * (0.35 + 0.65 * q) }}>
              <div style={{ position: 'absolute', left: cx(i) - 60, top: 380, width: 120, textAlign: 'center', fontSize: 60, fontWeight: 800 }}>{x < 0 ? `−${-x}` : x}</div>
              <div style={{ position: 'absolute', left: cx(i) - 60, top: 470, width: 120, textAlign: 'center', fontSize: 60, fontWeight: 900, color: v < 0 ? RED : OK, opacity: q }}>{v < 0 ? `−${-v}` : v}</div>
            </div>
          );
        })}
      </H>
      {/* line 3: three crossings, flips, ✗ at 0 and 1 */}
      <H t={s(2, 0.1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {ROOTS.map((r, i) => {
            const d = Math.max(0, pop(f, s(2, 0.15 + 0.14 * i)));
            return <circle key={i} cx={gx(r)} cy={GY0} r={19 * d} fill={OK} stroke="#fff" strokeWidth={5} />;
          })}
        </svg>
      </H>
      <MkAt x={gx(0) - 27} y={gy(1) - 80} ok={false} t={s(2, 0.55)} />
      <MkAt x={gx(1) - 27} y={gy(1) - 80} ok={false} t={s(2, 0.65)} />
      <Tag x={60} y={575} t={s(2, 0.2)} size={50} color={OK}>
        3 sign flips → 3 real roots
      </Tag>
      <Tag x={60} y={645} t={s(2, 0.55)} size={50} color={RED}>
        ✗ x = 0, 1: g = 1, not roots
      </Tag>
      <Chip x={330} y={725} t={s(3, 0.5)} color={OK} size={92}>
        C &nbsp;4
      </Chip>
      <Chime at={s(3, 0.88)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(5, 0.05);
  return (
    <>
      <Rule />
      <Chip x={900} y={125} t={s(0, 0.2)} out={out} color={VIO} size={54}>
        Shortcut: pass the 2 along
      </Chip>
      <Tx x={100} y={330} tex={String.raw`f(${tA})+f(${tB})=${tA}`} size={60} t={s(1, 0.1)} out={out} />
      <Tx x={100} y={450} tex={String.raw`f(${tB})+f(${tC})=${tB}`} size={60} t={s(3, 0.05)} out={out} />
      <Tx x={100} y={570} tex={String.raw`f(${tC})+f(${tA})=${tC}`} size={60} t={s(2, 0.1)} out={out} />
      <Card x={1330} y={318} t={s(1, 0.15)} out={out} border={GRN} pad="6px 28px">
        <Tex tex={String.raw`f(${tA})=2`} size={64} />
      </Card>
      <Tx x={700} y={330} tex={String.raw`\Rightarrow\ f(${tB})=${tA}-2`} size={60} t={s(1, 0.6)} out={out} />
      <Tx x={700} y={570} tex={String.raw`\Rightarrow\ f(${tC})=${tC}-2`} size={60} t={s(2, 0.65)} out={out} />
      <Tx x={700} y={450} tex={String.raw`\Rightarrow\ (${tA}-2)+(${tC}-2)=${tB}`} size={60} t={s(3, 0.6)} out={out} />
      <Card x={400} y={690} t={s(4, 0.1)} out={out} border={OK} pad="12px 44px">
        <Tex tex={String.raw`${tA}-${tB}+${tC}=4`} size={72} />
      </Card>
      <Tag x={1130} y={705} t={s(4, 0.6)} out={out} size={50} color={OK}>
        ✓ same as before
      </Tag>
      <Card x={160} y={300} w={760} h={330} t={s(5, 0.15)} border={GRN} center pad="20px 30px">
        <div style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: GRN }}>Formula</span>
          <br />f anywhere
        </div>
      </Card>
      <Card x={1000} y={300} w={760} h={330} t={s(5, 0.55)} border={VIO} center pad="20px 30px">
        <div style={{ textAlign: 'center', fontSize: 54, fontWeight: 800, lineHeight: 1.35 }}>
          <span style={{ color: VIO }}>Pass along</span>
          <br />f at one value
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; t: number; letter: string; head: React.ReactNode; rows: string[]; sum: string }> = ({ x, y, t, letter, head, rows, sum }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, width: 810, height: 270, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '12px 28px', boxShadow: SHADOW }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap', color: RED }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 20px' }}>{letter}</div>
        {head}
      </div>
      {rows.map((r, i) => (
        <div key={i} style={{ whiteSpace: 'nowrap', marginTop: 6 }}>
          <Tex tex={r} size={52} />
        </div>
      ))}
      <div style={{ position: 'absolute', right: 26, bottom: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{sum}</div>
    </div>
  </H>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={960} y={112} t={-30} color={OK} size={56} center>
        correct: C &nbsp;4
      </Chip>
      <TrapCard x={90} y={225} t={s(0, 0.1)} letter="A" head="forgot the ½" rows={[String.raw`A-B+C=2`, String.raw`x^3-2x^2+x+1=0`]} sum="2" />
      <TrapCard x={1020} y={225} t={s(1, 0.1)} letter="B" head="3 roots, not their sum" rows={[String.raw`x^3-4x^2+3x+1=0`]} sum="3" />
      <TrapCard x={90} y={520} t={s(2, 0.1)} letter="D" head="flipped C to (1 − x)/x" rows={[String.raw`x^3-6x^2+7x-1=0`]} sum="6" />
      <TrapCard x={1020} y={520} t={s(3, 0.1)} letter="E" head="A − B + C = 8" rows={[String.raw`x^3-8x^2+7x+1=0`]} sum="8" />
      {[0, 1, 2].map((i) => {
        const d = Math.max(0, pop(f, s(1, 0.4 + 0.15 * i)));
        return d > 0 ? <div key={i} style={{ position: 'absolute', left: 1190 + i * 80, top: 405, width: 44, height: 44, borderRadius: '50%', background: OK, transform: `scale(${d})`, border: '4px solid #fff', boxSizing: 'border-box' }} /> : null;
      })}
      <Tag x={1450} y={395} t={s(1, 0.7)} size={46} color={OK}>
        3 roots
      </Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={130} w={1600} t={-30} center pad="20px 30px">
        <Tex tex={RULE} size={76} />
      </Card>
      <Card x={380} y={490} w={1160} t={s(0, 0.45)} border={VIO} center pad="24px 30px">
        <div style={{ fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="f(x)=3" size={84} />, sum of all real <i>x</i>?
        </div>
      </Card>
    </>
  );
};

// ---------- variant-answer ----------
const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const XS = [-1, 0, 2, 5];
  const V = [-11, 1, -5, 1];
  const cxs = (i: number) => 260 + i * 230;
  return (
    <>
      <Tx x={960} y={120} tex={String.raw`${tA}-${tB}+${tC}=6`} size={68} center t={s(0, 0.2)} />
      <Tx x={960} y={230} tex={String.raw`x^3-x+1=6x^2-6x`} size={60} center t={s(1, 0.05)} />
      <Tx x={960} y={340} tex={String.raw`x^3-6x^2+5x+1=0`} size={76} center t={s(1, 0.45)} />
      <H t={s(2, 0.05)}>
        <div style={{ position: 'absolute', left: 60, top: 520, fontSize: 56, fontWeight: 900, fontStyle: 'italic' }}>x</div>
        <div style={{ position: 'absolute', left: 60, top: 620, fontSize: 56, fontWeight: 900, fontStyle: 'italic' }}>g</div>
      </H>
      {XS.map((x, i) => {
        const t = s(2, 0.2 + 0.12 * i);
        const q = ease(f, t, 8);
        const neg = V[i] < 0;
        return (
          <div key={x} style={{ opacity: q }}>
            <div style={{ position: 'absolute', left: cxs(i) - 70, top: 520, width: 140, textAlign: 'center', fontSize: 56, fontWeight: 800 }}>{x < 0 ? `−${-x}` : x}</div>
            <div style={{ position: 'absolute', left: cxs(i) - 70, top: 590, width: 140, textAlign: 'center', fontSize: 96, fontWeight: 900, lineHeight: 1.1, color: neg ? RED : OK }}>{neg ? '−' : '+'}</div>
            <div style={{ position: 'absolute', left: cxs(i) - 70, top: 700, width: 140, textAlign: 'center', fontSize: 48, fontWeight: 700, color: C.muted }}>{neg ? `−${-V[i]}` : V[i]}</div>
          </div>
        );
      })}
      <Chip x={1330} y={590} t={s(2, 0.78)} color={OK} size={84}>
        sum = 6
      </Chip>
      <Chime at={s(2, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const out = s(2, 0);
  return (
    <>
      <Card x={120} y={150} w={1180} border={GRN} t={s(0, 0.15)} out={out} center pad="26px 40px">
        <div style={{ textAlign: 'center', fontSize: 58, fontWeight: 900, lineHeight: 1.35 }}>
          Loop back in 3 steps?
          <br />
          Write the rule at all 3 stops.
        </div>
      </Card>
      <Card x={120} y={450} w={1180} border={VIO} t={s(1, 0.12)} out={out} center pad="26px 30px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 52, fontWeight: 800 }}>
          <Tex tex={String.raw`x^3+bx^2+\cdots`} size={62} />: sum of roots = <Tex tex="-b" size={62} />
        </div>
      </Card>
      <Tag x={710} y={610} t={s(1, 0.5)} out={out} size={50} color={C.muted} center>
        after checking they’re real
      </Tag>
      <Loop s={0.6} ox={1380} oy={250} r={50} labels={LAB_ABC} nodeT={[s(0, 0.5), s(0, 0.6), s(0, 0.7)]} edgeT={[s(0, 0.6), s(0, 0.7), s(0, 0.8)]} out={out} />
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
  'sol1-general': Sol1General,
  'sol1-cubic': Sol1Cubic,
  'sol1-sum': Sol1Sum,
  'sol1-real': Sol1Real,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the loop 2 → −1 → ½ → 2 under the rule. No answer, no choices.
const TH = [
  { x: 330, y: 150 },
  { x: 530, y: 450 },
  { x: 130, y: 450 },
];
export const Thumb: React.FC = () => {
  const R = 62;
  const edges = [0, 1, 2].map((i) => {
    const a = TH[i];
    const b = TH[(i + 1) % 3];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L = Math.hypot(dx, dy);
    const ux = dx / L;
    const uy = dy / L;
    return { x1: a.x + ux * (R + 6), y1: a.y + uy * (R + 6), x2: b.x - ux * (R + 8), y2: b.y - uy * (R + 8), ux, uy, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  });
  const LBL = [
    { x: 520, y: 235 },
    { x: 250, y: 330 },
    { x: -10, y: 235 },
  ];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Loops', 'Back', <span key="h"><span style={{ color: GRN }}>Home</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 330, top: 0, transform: 'translateX(-50%)', whiteSpace: 'nowrap', background: C.card, borderRadius: 22, padding: '4px 22px', boxShadow: SHADOW }}>
          <Tex tex={RULE} size={46} />
        </div>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 70 }}>
          {edges.map((e, i) => (
            <g key={i}>
              <path d={`M${e.x1} ${e.y1} L${e.x2 - e.ux * 22} ${e.y2 - e.uy * 22}`} stroke="#6b7280" strokeWidth={10} strokeLinecap="round" />
              <path d={`M${e.x2} ${e.y2} L${e.x2 - e.ux * 22 - e.uy * 17} ${e.y2 - e.uy * 22 + e.ux * 17} L${e.x2 - e.ux * 22 + e.uy * 17} ${e.y2 - e.uy * 22 - e.ux * 17} Z`} fill="#6b7280" />
            </g>
          ))}
        </svg>
        {TH.map((p, i) => (
          <div key={i} style={{ position: 'absolute', left: p.x - R, top: p.y + 70 - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: NCOL[i], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.2)' }}>
            <Tex tex={LAB_SMALL[i]} size={60} color="#fff" />
          </div>
        ))}
        {LBL.map((l, i) => (
          <div key={i} style={{ position: 'absolute', left: l.x, top: l.y + 70, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.9)', borderRadius: 14, padding: '0 8px' }}>
            <Tex tex={String.raw`\dfrac{1}{1-x}`} size={40} color="#5b6270" />
          </div>
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
