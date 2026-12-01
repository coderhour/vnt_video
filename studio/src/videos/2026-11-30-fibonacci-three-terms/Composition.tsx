import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-fibonacci-three-terms';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const OK_S = 'rgba(33, 196, 93, 0.16)';
const VIO = C.violet;
const VIO_S = 'rgba(123, 97, 255, 0.14)';
const RED = C.red;
const RED_S = 'rgba(239, 67, 67, 0.10)';
const MUT = C.muted;

const VALS = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];
const SX = (k: number) => 165 + 177 * k;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const c01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const PillC: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, color = '#fff', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), background: bg, color, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.14)' }}>
      {children}
    </div>
  );
};

const CardBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; bg?: string }> = ({ x, y, w, h, start, end = INF, color = RED, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', fontSize: size * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', fontSize: size * 0.65, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>✓</div>
  );
};

/** A row of Tex pieces that fade in one by one (layout stays put). */
const Chain: React.FC<{ x: number; y: number; items: { tex: string; start: number; color?: string }[]; size?: number; gap?: number; center?: boolean }> = ({ x, y, items, size = 56, gap = 14, center = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {items.map((it, i) => (
        <span key={i} style={{ ...fadeUp(f, it.start, 10) }}>
          <Tex tex={it.tex} size={size} color={it.color ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the list strip ----------
type MK = 'green' | 'grey' | 'purple' | 'pool' | 'lift';
type Mk = { k: number | number[]; kind: MK; from: number; to?: number };

const Strip: React.FC<{ y: number; w?: number; h?: number; start?: number; stagger?: number; round?: boolean; marks?: Mk[]; fs?: number }> = ({ y, w = 150, h = 120, start = -100, stagger = 4, round = false, marks = [], fs = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, k) => {
        const act = marks.filter((m) => (Array.isArray(m.k) ? m.k.includes(k) : m.k === k) && f >= m.from && f < (m.to ?? INF));
        const g = act.find((m) => m.kind === 'green');
        const gr = act.find((m) => m.kind === 'grey');
        const pu = act.find((m) => m.kind === 'purple');
        const po = act.find((m) => m.kind === 'pool');
        const li = act.find((m) => m.kind === 'lift');
        const s0 = start + k * stagger;
        const sc = pop(f, s0) * (g ? 1 + 0.1 * (1 - ease(f, g.from, 12)) : pu ? 1.06 : 1);
        let bg = '#fff';
        let bd = VIO;
        let col = C.ink;
        if (g) {
          bg = OK_S;
          bd = OK;
        } else if (pu) {
          bg = VIO;
          col = '#fff';
        } else if (po) {
          bg = VIO_S;
        }
        let op = 1;
        if (gr) {
          bg = '#eceef4';
          bd = '#b9bfcc';
          op = 1 - 0.62 * ease(f, gr.from, 8);
        }
        const dy = li ? -40 * ease(f, li.from, 12) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: SX(k) - w / 2, top: y - h / 2 + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: round ? '50%' : 24, background: bg, border: `${w < 130 ? 5 : 6}px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: col, opacity: op * ease(f, s0, 6), transform: `scale(${sc})`, boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
            {v}
          </div>
        );
      })}
    </>
  );
};

/** Red "no neighbours" bracket under tiles k and k+1 with a cross on it. */
const Link: React.FC<{ k: number; y: number; h: number; start: number; end?: number; depth?: number; size?: number }> = ({ k, y, h, start, end = INF, depth = 26, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = SX(k) + 14;
  const x2 = SX(k + 1) - 14;
  const yb = y + h / 2 + depth;
  const p = ease(f, start, 12);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <>
      <Stage>
        <path d={`M ${x1} ${yb - 14} L ${x1} ${yb} L ${x2} ${yb} L ${x2} ${yb - 14}`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />
      </Stage>
      <Cross x={(x1 + x2) / 2} y={yb} start={start + 8} end={end} size={size} />
    </>
  );
};

// ---------- the table (biggest | picks) ----------
const TROWS: [string, string][] = [[T`\le 5`, '0'], ['8', '1'], ['13', '3'], ['21', '6'], ['34', '10'], ['55', '15'], ['89', '6']];
const Tbl: React.FC<{ start: number; at: number[]; hot?: { r: number; from: number; to?: number }[] }> = ({ start, at: ats, hot = [] }) => {
  const f = useCurrentFrame();
  const X = 1050;
  const W = 770;
  const cx = [X + 240, X + 590];
  return (
    <>
      <div style={{ position: 'absolute', left: X, top: 250, width: W, height: 575, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }} />
      {['biggest', 'picks'].map((t, c) => (
        <div key={t} style={{ position: 'absolute', left: cx[c] - 150, width: 300, top: 266, textAlign: 'center', fontSize: 44, fontWeight: 800, color: MUT, ...fadeUp(f, start + 4, 12) }}>
          {t}
        </div>
      ))}
      {TROWS.map(([b, p], i) => {
        if (f < ats[i]) return null;
        const h = hot.find((q) => q.r === i && f >= q.from && f < (q.to ?? INF));
        return (
          <div key={i} style={{ position: 'absolute', left: X + 24, top: 335 + 68 * i, width: W - 48, height: 60, boxSizing: 'border-box', borderRadius: 16, background: h ? OK_S : 'transparent', border: `4px solid ${h ? OK : 'transparent'}`, ...fadeUp(f, ats[i], 10) }}>
            <div style={{ position: 'absolute', left: cx[0] - X - 24 - 100, width: 200, top: -4, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
              <Tex tex={b} size={48} />
            </div>
            <div style={{ position: 'absolute', left: cx[1] - X - 24 - 100, width: 200, top: -4, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: h ? OK : C.ink }}>
              {p}
            </div>
          </div>
        );
      })}
    </>
  );
};
const T_ALL = [-100, -100, -100, -100, -100, -100, -100];

// ---------- pair chips ----------
const PAIRS = ['1,\\,3', '1,\\,5', '1,\\,8', '2,\\,5', '2,\\,8', '3,\\,8'];
const SUMS = ['1{+}3{=}4', '1{+}5{=}6', '1{+}8{=}9', '2{+}5{=}7', '2{+}8{=}10', '3{+}8{=}11'];
const Chip: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; tex: string; hl?: number; tick?: number }> = ({ x, y, w = 270, start, end = INF, tex, hl = INF, tick }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= hl;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 80, boxSizing: 'border-box', borderRadius: 22, background: on ? OK_S : '#fff', border: `5px solid ${on ? OK : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <Tex tex={tex} size={tex.length > 4 ? 48 : 52} />
      </div>
      {tick !== undefined && <Tick x={x + w - 8} y={y + 6} start={tick} size={46} />}
    </>
  );
};
const CHX = (c: number) => 110 + 300 * c;
const CHX2 = (c: number) => 100 + 320 * c;

// ---------- choices ----------
const CH = ['36', '39', '41', '43', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; w?: number }> = ({ x, y, start, hl = -1, hlAt = INF, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', gap: 22, flexWrap: 'wrap' }}>
      {CH.map((c, i) => {
        const on = i === hl && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK_S : '#fff', border: `4px solid ${on ? OK : C.line}`, color: on ? OK : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? OK : MUT, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- spots that close up / open up ----------
const SB: React.FC<{ x: number; y: number; label: string; kind: 'plain' | 'pick' | 'gap'; op?: number; dy?: number }> = ({ x, y, label, kind, op = 1, dy = 0 }) => (
  <div style={{ position: 'absolute', left: x - 75, top: y - 55 + dy, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 22, opacity: op, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, background: kind === 'pick' ? OK : kind === 'gap' ? 'repeating-linear-gradient(45deg, rgba(239,67,67,0.30) 0 9px, #fff 9px 20px)' : '#fff', color: kind === 'pick' ? '#fff' : kind === 'gap' ? RED : C.ink, border: kind === 'gap' ? `5px dashed ${RED}` : `5px solid ${kind === 'pick' ? OK : VIO}`, boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
    {label}
  </div>
);

type SP = { x0: number; x1: number; l0: string; l1: string; pickAt?: number; gapAt?: number; val?: string; gap?: boolean };
const SpotRow: React.FC<{ y: number; spots: SP[]; t0: number; t1: number; mode: 'close' | 'open'; start: number }> = ({ y, spots, t0, t1, mode, start }) => {
  const f = useCurrentFrame();
  const m = c01((f - t0) / Math.max(1, t1 - t0));
  const eio = (q: number) => q * q * (3 - 2 * q);
  return (
    <>
      {spots.map((s, i) => {
        const fin = ease(f, start + i * 2, 8);
        if (!s.gap) {
          const q = mode === 'close' ? c01((m - 0.4) / 0.6) : c01(m / 0.6);
          const x = lerp(s.x0, s.x1, eio(q));
          const picked = s.pickAt !== undefined && f >= s.pickAt;
          const vop = mode === 'close' ? 1 - c01(m / 0.3) : c01((m - 0.9) / 0.1);
          return (
            <div key={i}>
              <SB x={x} y={y} label={q > 0.5 ? s.l1 : s.l0} kind={picked ? 'pick' : 'plain'} op={fin} />
              {s.val && picked && (
                <div style={{ position: 'absolute', left: x - 75, width: 150, top: y + 62, textAlign: 'center', fontSize: 50, fontWeight: 900, color: OK, opacity: vop * fin }}>{s.val}</div>
              )}
            </div>
          );
        }
        if (mode === 'close') {
          const o = c01(m / 0.45);
          const hatched = s.gapAt !== undefined && f >= s.gapAt;
          return (
            <div key={i}>
              <SB x={s.x0} y={y} label={s.l0} kind={hatched ? 'gap' : 'plain'} op={fin * (1 - o)} dy={70 * o} />
              {hatched && <div style={{ position: 'absolute', left: s.x0 - 75, width: 150, top: y + 62, textAlign: 'center', fontSize: 46, fontWeight: 900, color: RED, opacity: (1 - o) * ease(f, s.gapAt!, 8) }}>gap</div>}
            </div>
          );
        }
        const inP = c01((m - 0.6) / 0.4);
        return (
          <div key={i}>
            <SB x={s.x1} y={y} label={s.l1} kind="gap" op={inP} dy={70 * (1 - inP)} />
            <div style={{ position: 'absolute', left: s.x1 - 75, width: 150, top: y + 62, textAlign: 'center', fontSize: 46, fontWeight: 900, color: RED, opacity: inP }}>gap</div>
          </div>
        );
      })}
    </>
  );
};
const XS = (n: number, i: number) => 960 + (i - (n + 1) / 2) * 177;

// =====================================================================================
// scene: intro
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  return (
    <>
      <Strip
        y={Y}
        w={140}
        h={140}
        round
        start={2}
        stagger={6}
        marks={[
          { k: [2, 4, 9], kind: 'lift', from: L(0, 0.8) },
          { k: [2, 4, 9], kind: 'green', from: L(0, 0.84) },
        ]}
      />
      <Link k={3} y={Y} h={140} start={L(0, 0.2)} />
      <Label x={(SX(3) + SX(4)) / 2} y={Y + 140} start={L(0, 0.3)} size={48} color={RED} center>no neighbours</Label>
      <PillC x={960} y={600} start={L(0, 0.62)} bg={VIO} size={60}>exactly 3 coins, up to 100?</PillC>
    </>
  );
};

// scene: question
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const p = ease(f, 0, 24);
  const y = lerp(300, 200, p);
  const w = lerp(150, 120, p);
  const h = lerp(120, 96, p);
  const sweep: Mk[] = VALS.map((_, k) => ({ k, kind: 'pool' as const, from: L(1, 0.1 + 0.075 * k), to: L(1, 0.1 + 0.075 * k + 0.1) }));
  const X = 150;
  return (
    <>
      <Strip y={y} w={w} h={h} fs={lerp(60, 56, p)} marks={[...sweep, { k: [2, 4, 9], kind: 'green', from: L(4, 0.45) }]} />
      <CardBox x={100} y={300} w={1720} h={560} start={4} color={VIO} />
      <Label x={X} y={322} start={8} size={52}>Every positive integer is a sum of different list numbers,</Label>
      <Label x={X} y={389} start={12} size={52}>in exactly one way,</Label>
      <Label x={X} y={456} start={16} size={52}>if no two of them are neighbours.</Label>
      <Eq x={X} y={535} start={20} tex={T`100 = 89 + 8 + 3`} size={76} />
      <Label x={X} y={652} start={24} size={52}>How many integers from 1 to 100 have exactly 3 terms?</Label>
      <ChoiceRow x={X} y={735} start={(i) => 28 + i * 3} />
    </>
  );
};

// scene: asked
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  return (
    <>
      <Strip y={Y} />
      <Link k={3} y={Y} h={120} start={L(0, 0.3)} />
      <Label x={(SX(3) + SX(4)) / 2} y={Y + 118} start={L(0, 0.45)} end={L(1)} size={48} color={RED} center>can’t team up</Label>
      <Link k={0} y={Y} h={120} start={L(1, 0.3)} />
      <Link k={1} y={Y} h={120} start={L(1, 0.5)} />
      <div style={{ position: 'absolute', left: 120, top: 452, fontSize: 52, fontWeight: 800, opacity: ease(useCurrentFrame(), L(1, 0.25), 10) * (1 - ease(useCurrentFrame(), L(2, 0.5), 8)) }}>
        <Mark on={L(1, 0.3)}>1 and 2</Mark> look different, but they ARE neighbours
      </div>
      <Eq x={960} y={560} start={L(2, 0.3)} tex={T`100 \;\longleftrightarrow\; \{3,\ 8,\ 89\}`} size={78} center />
      <Label x={960} y={680} start={L(2, 0.55)} size={50} color={MUT} center>one amount ↔ one pick of 3 numbers</Label>
      <PillC x={960} y={775} start={L(3, 0.3)} bg={VIO} size={52}>3 non-neighbours, sum ≤ 100</PillC>
    </>
  );
};

// pause cards
const QMini: React.FC<{ hi: number; choices: boolean }> = ({ hi, choices }) => (
  <>
    <CardBox x={860} y={300} w={970} h={choices ? 480 : 360} start={0} color={VIO} />
    <Label x={910} y={330} start={4} size={56}>Integers from 1 to {hi}:</Label>
    <Label x={910} y={405} start={4} size={56}>how many are a sum of</Label>
    <Label x={910} y={480} start={4} size={56}>exactly <span style={{ color: VIO }}>3 terms</span>?</Label>
    {choices && <ChoiceRow x={910} y={600} start={() => 4} w={880} />}
  </>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Strip y={190} w={120} h={96} fs={56} />
    <QMini hi={100} choices />
    <Countdown scene={scene} seconds={5} x={500} y={600} tick={TICK} />
  </>
);

// scene: sol1-small
const SC = { y: 190, w: 110, h: 90, fs: 56 };
const SolSmall: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    { k: [0, 1, 2, 3], kind: 'pool', from: L(1, 0.1), to: L(2) },
    { k: 4, kind: 'purple', from: L(2, 0.1), to: L(4) },
    { k: 3, kind: 'grey', from: L(2, 0.3), to: L(4) },
    { k: [0, 1, 2], kind: 'pool', from: L(2, 0.5), to: L(4) },
    { k: 5, kind: 'purple', from: L(4, 0.1) },
    { k: 4, kind: 'grey', from: L(4, 0.3) },
    { k: [0, 1, 2, 3], kind: 'pool', from: L(4, 0.5) },
  ];
  const ats = [L(1, 0.75), L(3, 0.8), L(5, 0.8), INF, INF, INF, INF];
  return (
    <>
      <Strip {...SC} marks={marks} />
      <Link k={0} y={SC.y} h={SC.h} start={L(3, 0.15)} end={L(4)} depth={20} size={44} />
      <Link k={1} y={SC.y} h={SC.h} start={L(3, 0.35)} end={L(4)} depth={20} size={44} />
      <Tbl start={L(0, 0.3)} at={ats} />
      <Label x={110} y={330} start={L(0, 0.2)} end={L(1)} size={52} w={900}>One row for each biggest number</Label>
      <Label x={110} y={330} start={L(1, 0.2)} end={L(2)} size={50} w={900}>Biggest 5 or less: no room for two smaller non-neighbours</Label>
      <Eq x={110} y={330} start={L(2, 0.3)} end={L(4)} tex={T`8:\ \text{pool } 1,\ 2,\ 3`} size={60} />
      <Label x={110} y={420} start={L(2, 0.4)} end={L(3)} size={50} color={RED}>5 is its neighbour: out</Label>
      <Chip x={CHX(0)} y={430} start={L(3, 0.7)} end={L(4)} tex="1 + 3" />
      <Eq x={110} y={330} start={L(4, 0.3)} tex={T`13:\ \text{pool } 1,\ 2,\ 3,\ 5`} size={60} />
      <Label x={110} y={420} start={L(4, 0.4)} end={L(5)} size={50} color={RED}>8 is its neighbour: out</Label>
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={CHX(i)} y={430} start={L(5, 0.08 + i * 0.22)} tex={['1,\\,3', '1,\\,5', '2,\\,5'][i]} />
      ))}
    </>
  );
};

// scene: sol1-pattern
const SolPattern: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    { k: 6, kind: 'purple', from: L(0, 0.05) },
    { k: 5, kind: 'grey', from: L(0, 0.1) },
    { k: [0, 1, 2, 3, 4], kind: 'pool', from: L(0, 0.12) },
    { k: 7, kind: 'purple', from: L(4, 0.2), to: L(4, 0.5) },
    { k: 8, kind: 'purple', from: L(4, 0.6), to: L(5) },
    { k: [4, 6, 8], kind: 'green', from: L(5, 0.35) },
  ];
  // pool-growth diagram (line 3): nodes 1, 2, 3, 5, 8
  const NY = 520;
  const NX = (j: number) => 150 + 150 * j;
  const arc = (j: number, d: number) => `M ${NX(4)} ${NY + 55} C ${NX(4)} ${NY + 55 + d * 1.3} ${NX(j)} ${NY + 55 + d * 1.3} ${NX(j)} ${NY + 55}`;
  const f = useCurrentFrame();
  const diaS = L(2);
  const diaE = L(3);
  const diaO = ease(f, diaS, 10) * (1 - ease(f, diaE - 8, 8));
  const arcs: [number, number, number, string][] = [
    [2, 110, L(2, 0.12), OK],
    [1, 150, L(2, 0.28), OK],
    [0, 190, L(2, 0.44), OK],
    [3, 70, L(2, 0.62), RED],
  ];
  const ats = [-100, -100, -100, L(0, 0.9), L(4, 0.3), L(4, 0.75), INF];
  return (
    <>
      <Strip {...SC} marks={marks} />
      <Tbl
        start={-100}
        at={ats}
        hot={[
          { r: 1, from: L(1, 0.1), to: L(2) },
          { r: 2, from: L(1, 0.3), to: L(2) },
          { r: 3, from: L(1, 0.5), to: L(2) },
        ]}
      />
      <Eq x={110} y={300} start={L(0, 0.15)} end={L(1)} tex={T`\text{pool } 1,\ 2,\ 3,\ 5,\ 8`} size={52} />
      {PAIRS.map((t, i) => (
        <Chip key={i} x={CHX(i % 3)} y={380 + 100 * Math.floor(i / 3)} start={L(0, 0.2 + 0.095 * i)} end={L(1)} tex={t} />
      ))}
      <Eq x={110} y={330} start={L(1, 0.15)} end={L(2)} tex={T`1,\ 3,\ 6,\ \dots`} size={76} color={VIO} />
      <Label x={110} y={440} start={L(1, 0.4)} end={L(2)} size={50} w={900}>the pool of smaller numbers grows by one each time</Label>
      {diaO > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: diaO }}>
          {[1, 2, 3, 5, 8].map((v, j) => (
            <div key={v} style={{ position: 'absolute', left: NX(j) - 55, top: NY - 55, width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', background: j === 4 ? VIO : VIO_S, color: j === 4 ? '#fff' : C.ink, border: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
              {v}
            </div>
          ))}
          <Stage>
            {arcs.map(([j, d, s, col]) => (
              <path key={j} d={arc(j, d)} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 16)} />
            ))}
          </Stage>
          <Cross x={(NX(3) + NX(4)) / 2} y={NY + 55 + 70 * 0.98} start={L(2, 0.75)} size={50} />
          <Label x={(NX(3) + NX(4)) / 2} y={NY - 125} start={L(2, 0.8)} size={48} color={RED} center>neighbour</Label>
        </div>
      )}
      <Chain
        x={110}
        y={440}
        size={54}
        items={[
          { tex: '1', start: L(3, 0.05) },
          { tex: T`\xrightarrow{+2}`, start: L(3, 0.15), color: VIO },
          { tex: '3', start: L(3, 0.25) },
          { tex: T`\xrightarrow{+3}`, start: L(3, 0.38), color: VIO },
          { tex: '6', start: L(3, 0.48) },
          { tex: T`\xrightarrow{+4}`, start: L(3, 0.6), color: VIO },
          { tex: '10', start: L(3, 0.7) },
          { tex: T`\xrightarrow{+5}`, start: L(3, 0.82), color: VIO },
          { tex: '15', start: L(3, 0.92) },
        ]}
      />
      <Eq x={110} y={620} start={L(5, 0.35)} tex={T`55 + 21 + 8 = 84 \le 100`} size={58} color={OK} />
      <Tick x={900} y={650} start={L(5, 0.6)} />
    </>
  );
};

// scene: sol1-89
const Sol89: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const marks: Mk[] = [
    { k: 9, kind: 'purple', from: L(0, 0.1) },
    { k: 8, kind: 'grey', from: L(1, 0.15) },
    { k: [5, 6, 7], kind: 'grey', from: L(1, 0.45) },
    { k: [0, 1, 2, 3, 4], kind: 'pool', from: L(1, 0.7) },
  ];
  const ats = [-100, -100, -100, -100, -100, -100, L(3, 0.8)];
  return (
    <>
      <Strip {...SC} marks={marks} />
      <Tbl start={-100} at={ats} hot={[{ r: 6, from: L(3, 0.8) }]} />
      <Eq x={110} y={305} start={L(0, 0.25)} tex={T`\text{other two} \le 100 - 89 = 11`} size={54} />
      <Label x={110} y={388} start={L(1, 0.15)} size={46} color={RED}>55 is its neighbour</Label>
      <Eq x={110} y={448} start={L(1, 0.45)} tex={T`13 + 1 = 14 > 11,\ \text{too big}`} size={50} color={RED} />
      {PAIRS.map((_, i) => (
        <Chip key={i} x={CHX2(i % 3)} w={290} y={545 + 90 * Math.floor(i / 3)} start={L(2, 0.05 + 0.08 * i)} tex={SUMS[i]} hl={i === 5 ? L(2, 0.75) : INF} tick={L(3, 0.05 + 0.07 * i)} />
      ))}
      <Eq x={110} y={738} start={L(3, 0.45)} tex={T`89 + 8 + 3 = 100`} size={62} color={OK} />
    </>
  );
};

// scene: sol1-total
const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hot = [1, 2, 3, 4, 5, 6].map((r, i) => ({ r, from: L(0, 0.14 + 0.12 * i), to: L(0, 0.14 + 0.12 * i + 0.14) }));
  return (
    <>
      <Strip {...SC} />
      <Tbl start={-100} at={T_ALL} hot={hot} />
      <Eq x={110} y={330} start={L(0, 0.1)} tex={T`1 + 3 + 6 + 10 + 15 + 6 =`} size={66} />
      <Badge x={330} y={560} value="41" start={L(2, 0.05)} />
      <ChoiceRow x={110} y={735} start={() => L(2, 0)} hl={2} hlAt={L(2, 0.1)} />
      <Chime start={Math.min(scene.frames - 20, L(2, 0.8))} />
    </>
  );
};

// scene: sol2-split
const SolSplit: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const marks: Mk[] = [
    { k: [4, 6, 8], kind: 'green', from: L(1, 0.35) },
    { k: 9, kind: 'grey', from: L(3, 0.1) },
  ];
  const p = ease(f, L(0, 0.3), 14);
  return (
    <>
      <Strip {...SC} marks={marks} />
      <Win from={0} to={L(3)}>
        <div style={{ position: 'absolute', left: 770, top: 300, width: 380, height: 90, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, L(0, 0.15))})`, boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
          89 used?
        </div>
        <Stage>
          <path d="M 900 392 L 560 452" stroke={C.line} strokeWidth={8} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <path d="M 1020 392 L 1360 452" stroke={C.line} strokeWidth={8} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        </Stage>
        <PillC x={560} y={460} start={L(0, 0.45)} bg={OK} size={52}>no</PillC>
        <PillC x={1360} y={460} start={L(0, 0.55)} bg={VIO} size={52}>yes</PillC>
        <Label x={1360} y={560} start={L(0, 0.75)} size={48} color={MUT} center>6 picks: counted already</Label>
        <Eq x={560} y={570} start={L(1, 0.4)} tex={T`55 + 21 + 8 = 84`} size={62} center />
        <Label x={560} y={690} start={L(2, 0.15)} size={50} color={OK} center>
          <span style={{ display: 'inline-block', border: `6px solid ${OK}`, borderRadius: 20, padding: '4px 26px', transform: 'rotate(-3deg)', background: OK_S }}>84 ≤ 100: every pick works</span>
        </Label>
      </Win>
      <Win from={L(3)}>
        {VALS.slice(0, 9).map((v, j) => (
          <div key={j}>
            <SB x={XS(9, j + 1)} y={470} label={String(j + 1)} kind="plain" op={ease(f, L(3, 0.05 + 0.04 * j), 8)} />
            <div style={{ position: 'absolute', left: XS(9, j + 1) - 75, width: 150, top: 535, textAlign: 'center', fontSize: 50, fontWeight: 800, color: MUT, opacity: ease(f, L(3, 0.1 + 0.04 * j), 8) }}>{v}</div>
          </div>
        ))}
        <Label x={960} y={650} start={L(3, 0.45)} size={54} center>9 spots in a row: 1 to 55 (89 set aside)</Label>
      </Win>
    </>
  );
};

// scene: sol2-spacer
const mapKeep9 = [1, 3, 4, 6, 7, 8, 9]; // 9 spots minus gaps at 2 and 5
const mapOpen = [1, 2, 4, 6, 7, 8, 9]; // 7 spots plus gaps at 3 and 5
const SolSpacer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const VAL9 = ['1', '2', '3', '5', '8', '13', '21', '34', '55'];
  const SY = 235;
  const ex1: SP[] = Array.from({ length: 9 }, (_, i) => i + 1).map((o) => {
    const isGap = o === 2 || o === 5;
    const ni = mapKeep9.indexOf(o) + 1;
    const pk = [1, 4, 7].includes(o);
    return {
      x0: XS(9, o),
      x1: isGap ? XS(9, o) : XS(7, ni),
      l0: String(o),
      l1: String(ni),
      gap: isGap,
      gapAt: o === 2 ? L(0, 0.6) : o === 5 ? L(0, 0.85) : undefined,
      pickAt: pk ? L(0, 0.2 + 0.1 * [1, 4, 7].indexOf(o)) : undefined,
      val: pk ? VAL9[o - 1] : undefined,
    };
  });
  const ex2: SP[] = [];
  for (let i = 1; i <= 7; i++) {
    const o = mapOpen[i - 1];
    const pk = [2, 3, 6].includes(i);
    ex2.push({ x0: XS(7, i), x1: XS(9, o), l0: String(i), l1: String(o), pickAt: pk ? L(2, 0.08) : undefined, val: pk ? VAL9[o - 1] : undefined });
  }
  [3, 5].forEach((o) => ex2.push({ x0: XS(9, o), x1: XS(9, o), l0: String(o), l1: String(o), gap: true }));
  return (
    <>
      <Win from={0} to={L(2)}>
        <SpotRow y={SY} spots={ex1} t0={L(1, 0.3)} t1={L(1, 0.8)} mode="close" start={4} />
        <PillC x={960} y={400} start={L(1, 0.85)} end={L(2)} bg={VIO} size={50}>9 spots → 7 spots</PillC>
      </Win>
      <Win from={L(2)}>
        <SpotRow y={SY} spots={ex2} t0={L(2, 0.55)} t1={L(2, 0.85)} mode="open" start={L(2)} />
        <PillC x={960} y={400} start={L(2, 0.4)} end={L(3)} bg={VIO} size={50}>any 3 of 7 ↔ one valid pick</PillC>
      </Win>
      <Chain
        x={100}
        y={430}
        size={58}
        items={[
          { tex: T`\binom{7}{3} = \dfrac{7\cdot 6\cdot 5}{3\cdot 2\cdot 1}`, start: L(3, 0.12) },
          { tex: T`= \dfrac{210}{6} = 35`, start: L(3, 0.55) },
        ]}
      />
      <Eq x={1010} y={475} start={L(4, 0.2)} tex={T`1 + 3 + 6 + 10 + 15 = 35`} size={56} />
      <Eq x={960} y={620} start={L(5, 0.25)} tex={T`35 + 6 = 41`} size={84} color={OK} center />
      <PillC x={960} y={738} start={L(6, 0.3)} bg={VIO} size={44}>Almost every pick fits? Count them all at once.</PillC>
    </>
  );
};

// scene: traps
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const verdict: Record<string, number> = { A: L(0, 0.9), E: L(2, 0.95), B: L(3, 0.9), D: L(3, 0.92) };
  const order = ['A', 'B', 'C', 'D', 'E'];
  const big = (c: string, v: string, s: number, e: number) => (
    <Label x={310} y={250} start={s} end={e} size={84} weight={900} color={RED}>
      <span style={{ color: MUT, fontSize: 56, marginRight: 18 }}>{c}</span>
      {v}
    </Label>
  );
  const PR = ['1+2', '1+3', '1+5', '1+8', '2+3', '2+5', '2+8', '3+5', '3+8', '5+8'];
  const bad = [0, 4, 7, 9];
  const crossAt = [L(2, 0.42), L(2, 0.5), L(2, 0.58), L(2, 0.66)]; // 1+2, 2+3, 3+5, 5+8: "four of those pairs are neighbours"
  return (
    <>
      {order.map((c, i) => {
        const ok = c === 'C';
        const done = ok || f >= verdict[c];
        return (
          <div key={c} style={{ position: 'absolute', left: 250 + i * 290, top: 130, width: 250, height: 76, boxSizing: 'border-box', borderRadius: 20, background: ok ? OK_S : done ? RED_S : '#fff', border: `4px solid ${ok ? OK : done ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 42, fontWeight: 800, color: ok ? OK : done ? RED : C.ink }}>
            <span style={{ color: MUT, fontSize: 34 }}>{c}</span>
            {CH[i]}
            <span>{ok ? '✓' : done ? '✕' : ''}</span>
          </div>
        );
      })}
      {/* A */}
      <CardBox x={200} y={230} w={1520} h={560} start={0} end={L(1)} />
      {big('A', '36', 4, L(1))}
      <Label x={310} y={385} start={L(0, 0.3)} end={L(1)} size={54}>89 counted only with 100 itself</Label>
      <Eq x={310} y={490} start={L(0, 0.55)} end={L(1)} tex={T`35 + 1 = 36`} size={76} color={RED} />
      <Label x={310} y={650} start={L(0, 0.8)} end={L(1)} size={48} color={RED}>one pick, not all of its picks</Label>
      {/* E */}
      <CardBox x={200} y={230} w={1520} h={560} start={L(1)} end={L(3)} />
      {big('E', '45', L(1, 0.05), L(3))}
      <Label x={620} y={268} start={L(1, 0.15)} end={L(3)} size={48} color={MUT}>89 with all 10 pairs from 1, 2, 3, 5, 8</Label>
      {PR.map((t, i) => {
        const bi = bad.indexOf(i);
        const cf = bi >= 0 ? crossAt[bi] : INF;
        const struck = f >= cf;
        const x = 225 + (i % 5) * 290;
        const y = 380 + Math.floor(i / 5) * 92;
        return (
          <div key={t}>
            <Chip x={x} y={y} start={L(1, 0.3 + 0.045 * i)} end={L(3)} tex={t.replace('+', '+')} />
            {struck && <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 80, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${RED}`, background: RED_S, opacity: ease(f, cf, 6) * (1 - ease(f, L(3) - 7, 7)) }} />}
            <Cross x={x + 250} y={y + 12} start={cf} end={L(3)} size={46} />
          </div>
        );
      })}
      <Eq x={310} y={590} start={L(1, 0.9)} end={L(3)} tex={T`35 + 10 = 45`} size={70} color={RED} />
      <Label x={310} y={705} start={L(2, 0.75)} end={L(3)} size={48} color={RED}>forgets the neighbour rule: 4 pairs are neighbours</Label>
      {/* B / D */}
      <CardBox x={200} y={230} w={1520} h={560} start={L(3)} />
      <Label x={310} y={255} start={L(3, 0.05)} size={84} weight={900} color={RED}>
        <span style={{ color: MUT, fontSize: 56, marginRight: 18 }}>B</span>39
      </Label>
      <Label x={1010} y={255} start={L(3, 0.1)} size={84} weight={900} color={RED}>
        <span style={{ color: MUT, fontSize: 56, marginRight: 18 }}>D</span>43
      </Label>
      <Eq x={310} y={390} start={L(3, 0.4)} tex={T`41 - 2 = 39`} size={68} />
      <Eq x={1010} y={390} start={L(3, 0.5)} tex={T`41 + 2 = 43`} size={68} />
      <Label x={310} y={500} start={L(3, 0.65)} size={48} color={RED}>two picks missed</Label>
      <Label x={1010} y={500} start={L(3, 0.75)} size={48} color={RED}>two extra picks</Label>
      <div style={{ position: 'absolute', left: 960 - 405, top: 620, display: 'flex', gap: 14, opacity: ease(f, L(4, 0.4), 10) }}>
        {['1', '3', '6', '10', '15', '6'].map((v, i) => (
          <div key={i} style={{ width: 120, height: 80, boxSizing: 'border-box', borderRadius: 16, background: OK_S, border: `4px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, L(4, 0.45 + 0.05 * i))})` }}>{v}</div>
        ))}
      </div>
    </>
  );
};

// scene: variant
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip {...SC} y={200} />
      <CardBox x={140} y={330} w={1640} h={420} start={4} color={VIO} />
      <Label x={200} y={370} start={L(0, 0.15)} size={64}>Same list, same rules.</Label>
      <Label x={200} y={470} start={L(1, 0.1)} size={64} w={1520}>
        For how many integers from 1 to <span style={{ color: VIO }}>60</span> does the sum have exactly 3 terms?
      </Label>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Strip {...SC} />
    <QMini hi={60} choices={false} />
    <Countdown scene={scene} seconds={5} x={500} y={600} tick={TICK} />
  </>
);

// scene: variant-answer
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const marks: Mk[] = [
    { k: 9, kind: 'grey', from: L(0, 0.1) },
    { k: [3, 5, 7], kind: 'green', from: L(1, 0.4), to: L(2) },
    { k: 8, kind: 'purple', from: L(3, 0.1), to: L(4) },
  ];
  const keep8 = [1, 3, 4, 6, 7, 8];
  const spots: SP[] = Array.from({ length: 8 }, (_, i) => i + 1).map((o) => {
    const isGap = o === 2 || o === 5;
    const ni = keep8.indexOf(o) + 1;
    const pk = [1, 4, 7].includes(o);
    return {
      x0: XS(8, o),
      x1: isGap ? XS(8, o) : XS(6, ni),
      l0: String(o),
      l1: String(ni),
      gap: isGap,
      gapAt: o === 2 ? L(2, 0.22) : o === 5 ? L(2, 0.3) : undefined,
      pickAt: pk ? L(2, 0.05 + 0.04 * [1, 4, 7].indexOf(o)) : undefined,
    };
  });
  const p = ease(f, L(0, 0.5), 14);
  return (
    <>
      <Strip {...SC} marks={marks} />
      <Label x={SX(9)} y={240} start={L(0, 0.15)} end={L(2)} size={48} color={RED} center>{'> 60'}</Label>
      <Win from={0} to={L(2)}>
        <div style={{ position: 'absolute', left: 770, top: 320, width: 380, height: 90, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, L(0, 0.45))})`, boxShadow: '0 5px 16px rgba(30,40,80,0.09)' }}>
          55 used?
        </div>
        <Stage>
          <path d="M 900 412 L 560 472" stroke={C.line} strokeWidth={8} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <path d="M 1020 412 L 1360 472" stroke={C.line} strokeWidth={8} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        </Stage>
        <PillC x={560} y={480} start={L(0, 0.7)} bg={OK} size={52}>no</PillC>
        <PillC x={1360} y={480} start={L(0, 0.8)} bg={VIO} size={52}>yes</PillC>
        <Eq x={560} y={600} start={L(1, 0.45)} tex={T`34 + 13 + 5 = 52 \le 60`} size={60} center />
        <Tick x={960} y={635} start={L(1, 0.7)} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <SpotRow y={450} spots={spots} t0={L(2, 0.42)} t1={L(2, 0.62)} mode="close" start={L(2)} />
        <Eq x={960} y={600} start={L(2, 0.66)} tex={T`\binom{6}{3} = \dfrac{6\cdot 5\cdot 4}{6} = 20`} size={62} center />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={960} y={320} start={L(3, 0.15)} tex={T`\text{other two} \le 60 - 55 = 5`} size={60} center />
        <Chip x={960 - 165} y={450} w={330} start={L(3, 0.45)} tex="1 + 3 = 4" tick={L(3, 0.7)} />
        <Eq x={960} y={580} start={L(3, 0.75)} tex={T`59 = 55 + 3 + 1`} size={62} center color={OK} />
      </Win>
      <Win from={L(4)}>
        <Chain
          x={960}
          y={310}
          size={92}
          center
          items={[
            { tex: T`20 + 1`, start: L(4, 0.1) },
            { tex: T`= 21`, start: L(4, 0.68) },
          ]}
        />
        <Badge x={960} y={600} value="21" start={L(4, 0.68)} />
      </Win>
      <Chime start={Math.min(scene.frames - 20, L(4, 0.92))} />
    </>
  );
};

// scene: recap
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <CardBox x={240} y={160} w={1440} h={230} start={4} end={L(1)} color={VIO} />
      <div style={{ position: 'absolute', left: 240, top: 190, width: 1440, textAlign: 'center', fontSize: 68, fontWeight: 900, ...fadeUp(f, L(0, 0.1)), opacity: ease(f, L(0, 0.1), 12) * (1 - ease(f, L(1) - 7, 7)) }}>
        One way each <span style={{ color: VIO }}>→</span> count the <span style={{ color: OK }}>picks</span>
      </div>
      <div style={{ position: 'absolute', left: 240, top: 285, width: 1440, textAlign: 'center', fontSize: 56, fontWeight: 800, color: MUT, opacity: ease(f, L(0, 0.5), 12) * (1 - ease(f, L(1) - 7, 7)) }}>
        not the amounts
      </div>
      <Win from={L(1)}>
        <CardBox x={140} y={200} w={800} h={470} start={L(1, 0.05)} color={VIO} />
        <CardBox x={980} y={200} w={800} h={470} start={L(1, 0.3)} color={VIO} />
        <Label x={540} y={235} start={L(1, 0.1)} size={54} center color={VIO}>sort by biggest</Label>
        <Label x={1380} y={235} start={L(1, 0.35)} size={54} center color={VIO}>squeeze the gaps</Label>
        {['1', '3', '6', '10', '15', '6'].map((v, i) => (
          <div key={i} style={{ position: 'absolute', left: 175 + (i % 3) * 245, top: 340 + Math.floor(i / 3) * 125, width: 215, height: 100, boxSizing: 'border-box', borderRadius: 20, background: OK_S, border: `5px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${pop(f, L(1, 0.2 + 0.05 * i))})` }}>
            {v}
          </div>
        ))}
        {Array.from({ length: 9 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 1010 + i * 36, top: 340, width: 30, height: 70, borderRadius: 8, background: [0, 3, 6].includes(i) ? OK : i === 1 || i === 4 ? 'repeating-linear-gradient(45deg, rgba(239,67,67,0.35) 0 6px, #fff 6px 12px)' : '#fff', border: `3px solid ${[0, 3, 6].includes(i) ? OK : i === 1 || i === 4 ? RED : VIO}`, opacity: ease(f, L(1, 0.4 + 0.02 * i), 6) }} />
        ))}
        <Label x={1380} y={430} start={L(1, 0.6)} size={60} center color={C.ink}>9 → 7</Label>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 1048 + i * 46, top: 520, width: 38, height: 80, borderRadius: 8, background: [0, 2, 4].includes(i) ? OK : '#fff', border: `3px solid ${[0, 2, 4].includes(i) ? OK : VIO}`, opacity: ease(f, L(1, 0.7 + 0.02 * i), 6) }} />
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-small': SolSmall,
  'sol1-pattern': SolPattern,
  'sol1-89': Sol89,
  'sol1-total': SolTotal,
  'sol2-split': SolSplit,
  'sol2-spacer': SolSpacer,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10-tile strip in two rows, 89, 8 and 3 green, "100 = 89 + 8 + 3", a red cross between 5 and 8. No answer, no choices.
export const Thumb: React.FC = () => {
  const TW = 120;
  const TH = 112;
  const gap = 12;
  const tx = (c: number) => c * (TW + gap);
  const green = [3, 8, 89];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Exactly', <span key="t" style={{ color: RED }}>Three?</span>]}>
      <div style={{ position: 'relative', width: 648, height: 560 }}>
        {VALS.map((v, k) => {
          const row = k < 5 ? 0 : 1;
          const g = green.includes(v);
          return (
            <div key={k} style={{ position: 'absolute', left: tx(k % 5), top: row * 168, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, background: g ? OK_S : '#fff', border: `7px solid ${g ? OK : VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: C.ink, boxShadow: '0 5px 14px rgba(30,40,80,0.12)' }}>
              {v}
            </div>
          );
        })}
        <svg viewBox="0 0 648 560" style={{ position: 'absolute', inset: 0, width: 648, height: 560 }}>
          <path d={`M ${tx(3) + TW / 2} ${TH + 4} L ${tx(3) + TW / 2} ${TH + 30} L ${tx(4) + TW / 2} ${TH + 30} L ${tx(4) + TW / 2} ${TH + 4}`} fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={(tx(3) + tx(4) + TW) / 2} cy={TH + 30} r={30} fill={RED} />
          <path d={`M ${(tx(3) + tx(4) + TW) / 2 - 12} ${TH + 18} l 24 24 m 0 -24 l -24 24`} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 360, width: 648, textAlign: 'center', fontSize: 74, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>
          100 = <span style={{ color: OK }}>89 + 8 + 3</span>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
