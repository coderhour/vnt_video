import { Fragment } from 'react';
import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-28-exactly-one-run-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ODD = C.primary; // odd = green
const OK = C.green;
const EVEN = C.violet; // even = purple
const RED = C.red; // traps
const GOLD = '#f2a900'; // middle number
const GREY = '#9aa0b0';
const EVEN_SOFT = 'rgba(123,97,255,0.14)';
const ODD_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.12)';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Full-stage layer that can fade in/out as a whole. */
const Group: React.FC<{ start?: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 10)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Pill badge that fades up at x, y. */
const Badge: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, out, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

/** Boxed rule card with a pop. */
const RuleCard: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, w, start, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const bump = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - start) / 18)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: o, transform: `scale(${(0.9 + 0.1 * p) * bump})`, background: ODD_SOFT, border: `7px solid ${ODD}`, borderRadius: 28, padding: '14px 24px', fontSize: 66, fontWeight: 900, boxShadow: '0 12px 36px rgba(12,194,129,0.25)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- block staircase ----------
const gap = 4;
const Cell: React.FC<{ x: number; y: number; sq: number; color: string; start: number; dash?: boolean; label?: string }> = ({ x, y, sq, color, start, dash, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: sq - gap, height: sq - gap, borderRadius: Math.max(4, sq / 8), boxSizing: 'border-box',
        background: dash ? 'transparent' : color, border: dash ? `4px dashed ${color}` : 'none', opacity: p, transform: `scale(${0.7 + 0.3 * p})`,
        color: '#fff', fontWeight: 900, fontSize: sq * 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {label}
    </div>
  );
};

/** Staircase of rows `rows`, left aligned from (x, y). `starts[r]` = frame row r appears. */
const Stair: React.FC<{ rows: number[]; x: number; y: number; sq: number; color: string; starts: number[]; dash?: boolean }> = ({ rows, x, y, sq, color, starts, dash }) => (
  <>
    {rows.map((n, r) =>
      Array.from({ length: n }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={color} start={starts[r] + c * 2} dash={dash} />),
    )}
  </>
);

/** Finished 3 x 10 rectangle (green 4,5,6 + purple 6,5,4), static, fades in at `start`. */
const MiniRect: React.FC<{ x: number; y: number; sq: number; start: number }> = ({ x, y, sq, start }) => (
  <>
    {[4, 5, 6].map((n, r) =>
      Array.from({ length: 10 }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={c < n ? ODD : EVEN} start={start} />),
    )}
  </>
);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; marks?: [number, number, number]; variant?: boolean; start?: number }> = ({
  x = 100, y = 130, w = 1720, size = 54, marks = [99999, 99999, 99999], variant, start = -30,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, start, 12) }}>
      For how many integers {variant ? <>from <Tex tex="51" size={size + 4} /> to <Tex tex="70" size={size + 4} /></> : <><Tex tex="n" size={size + 4} /> with <Mark on={marks[2]}><Tex tex="1 \le n \le 50" size={size + 4} /></Mark></>} is there <span style={{ whiteSpace: 'nowrap' }}><Mark on={marks[0]}>exactly one way</Mark></span> to write {variant ? 'the number' : <Tex tex="n" size={size + 4} />} as the sum of <span style={{ whiteSpace: 'nowrap' }}><Mark on={marks[1]}>two or more</Mark></span> <span style={{ whiteSpace: 'nowrap' }}>consecutive positive integers?</span>
    </div>
  );
};

const CHOICES = [23, 25, 28, 29, 30];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hlAt?: number; size?: number }> = ({ x, y, start, hlAt = 99999, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CHOICES.map((v, i) => {
        const on = i === 3 ? ease(f, hlAt, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}{on > 0.5 ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** Big number tile. */
const Num: React.FC<{ x: number; y: number; start: number; w?: number; bg?: string; fg?: string; border?: string; dim?: number; children: React.ReactNode }> = ({ x, y, start, w = 170, bg = C.card, fg = C.ink, border = ODD, dim = 0, children }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: w, height: 112, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${border}`, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', opacity: 1 - 0.75 * dim }}>
      {children}
    </div>
  </Fade>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Num x={410} y={260} start={wf(scene, 0, 'three')}>3</Num>
    <Fade start={wf(scene, 0, 'plus')} style={{ left: 598, top: 262, fontSize: 90, fontWeight: 900, color: C.muted }}>+</Fade>
    <Num x={670} y={260} start={wf(scene, 0, 'four')}>4</Num>
    <Fade start={wf(scene, 0, 'plus', 0, 0, 1)} style={{ left: 858, top: 262, fontSize: 90, fontWeight: 900, color: C.muted }}>+</Fade>
    <Num x={930} y={260} start={wf(scene, 0, 'five')}>5</Num>
    <Fade start={wf(scene, 0, 'makes')} style={{ left: 1148, top: 262, fontSize: 90, fontWeight: 900, color: C.muted }}>=</Fade>
    <Num x={1250} y={260} w={260} start={wf(scene, 0, 'twelve')} border={EVEN}>12</Num>
    <Fade start={wf(scene, 0, 'can any')} style={{ left: 0, width: 1920, top: 500, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.muted }}>12 = ? + ? + …</Fade>
  </>
);

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard start={0} y={170} marks={[wf(scene, 1, 'exactly one way'), wf(scene, 2, 'two or more'), wf(scene, 1, 'one to fifty')]} />
    <ChoiceRow x={530} y={640} start={(i) => 2 * i} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard marks={[-30, -30, -30]} />
    <Fade start={wf(scene, 0, 'seven')} style={{ left: 100, top: 456, display: 'flex', alignItems: 'center', gap: 34 }}>
      <div style={{ background: C.card, borderRadius: 22, padding: '4px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <Tex tex="15 = 7 + 8" size={80} />
      </div>
      <Fade start={wf(scene, 0, 'run', 0, 0, 0)} style={{ position: 'relative', fontSize: 56, fontWeight: 900, color: ODD }}>← a run</Fade>
    </Fade>
    <Fade start={wf(scene, 1, 'fifteen')} style={{ left: 100, top: 596, display: 'flex', alignItems: 'center', gap: 34 }}>
      <div style={{ background: C.card, borderRadius: 22, padding: '4px 56px', fontSize: 80, fontWeight: 900, color: GREY }}>15</div>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>✗</div>
      <Fade start={wf(scene, 1, 'needs')} style={{ position: 'relative', fontSize: 52, fontWeight: 800, color: RED }}>needs 2 or more numbers</Fade>
    </Fade>
    <Badge x={100} y={742} start={wf(scene, 1, 'we want')} color={ODD} size={56}>goal: exactly 1 run</Badge>
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1150} size={52} />
    <ChoiceRow x={100} y={640} start={() => -20} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const RunRow: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; w?: number; size?: number }> = ({ x, y, start, tex, color = ODD, w = 760, size = 56 }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderLeft: `10px solid ${color}`, borderRadius: 20, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const List: SceneComponent = ({ scene }) => (
  <>
    <Fade start={wf(scene, 0, "let's")} style={{ left: 260, top: 130, fontSize: 130, fontWeight: 900, color: ODD }}>15</Fade>
    <RunRow x={260} y={330} start={wf(scene, 1, 'seven')} tex="7 + 8" size={72} />
    <RunRow x={260} y={460} start={wf(scene, 1, 'four')} tex="4 + 5 + 6" size={72} />
    <RunRow x={260} y={590} start={wf(scene, 1, 'and')} tex="1 + 2 + 3 + 4 + 5" size={72} />
    <Badge x={1200} y={330} start={wf(scene, 2, 'three runs')} color={ODD} size={80}>3 runs</Badge>
    <Mk x={560} y={165} ok={false} start={wf(scene, 2, 'out')} size={100} />
    <Fade start={wf(scene, 2, 'why')} style={{ left: 1200, top: 520, fontSize: 80, fontWeight: 900, color: EVEN }}>Why 3?</Fade>
    <Fade start={wf(scene, 2, 'out')} style={{ left: 1200, top: 650, fontSize: 56, fontWeight: 900, color: RED }}>we want 1</Fade>
  </>
);

// ---- sol1-stair ----
const Stairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const SQ = 60;
  const X0 = 360;
  const Y0 = 300;
  const slide = ease(f, L(1, 0.15), 40);
  const rot = 180 * slide;
  const tx = (1 - slide) * 560;
  const outline = ease(f, L(2, 0.1), 16);
  return (
    <>
      <Stair rows={[4, 5, 6]} x={X0} y={Y0} sq={SQ} color={ODD} starts={[wf(scene, 0, 'four'), wf(scene, 0, 'five'), wf(scene, 0, 'six')]} />
      {[4, 5, 6].map((n, r) => (
        <Note key={r} x={X0 - 60} y={Y0 + r * SQ + 4} start={wf(scene, 0, ['four', 'five', 'six'][r])} size={48} color={ODD}>{n}</Note>
      ))}
      {/* purple copy, rotated 180 degrees while it slides in; at the end it sits flush right (rows 6, 5, 4) */}
      {f >= L(1, 0.1) && (
        <div style={{ position: 'absolute', left: X0 + 4 * SQ, top: Y0, width: 6 * SQ - gap, height: 3 * SQ - gap, opacity: ease(f, L(1, 0.1), 8), transform: `translateX(${tx}px) rotate(${rot}deg)` }}>
          {[4, 5, 6].map((n, r) =>
            Array.from({ length: n }, (_, c) => (
              <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * SQ, top: r * SQ, width: SQ - gap, height: SQ - gap, borderRadius: 8, background: EVEN }} />
            )),
          )}
        </div>
      )}
      {/* rectangle outline */}
      {outline > 0 && (
        <div style={{ position: 'absolute', left: X0 - 6, top: Y0 - 6, width: 10 * SQ + 8, height: 3 * SQ + 8, border: `8px solid ${C.ink}`, borderRadius: 14, opacity: outline, boxSizing: 'border-box' }} />
      )}
      <Fade start={wf(scene, 2, 'three rows')} style={{ left: 50, top: Y0 + 54, fontSize: 48, fontWeight: 900, width: 200, textAlign: 'center', whiteSpace: 'normal' }}>3 rows</Fade>
      <Fade start={wf(scene, 2, 'ten')} style={{ left: X0, top: Y0 - 80, width: 10 * SQ, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>10</Fade>
      {/* row sums */}
      {[ '4 + 6', '5 + 5', '6 + 4' ].map((t, r) => (
        <Note key={r} x={X0 + 10 * SQ + 30} y={Y0 + r * SQ - 4} start={L(3, 0.1 + 0.08 * r)} size={48} color={C.muted}>{t}</Note>
      ))}
      <Eq x={1200} y={Y0 - 30} tex="10 = 4 + 6" size={72} start={wf(scene, 3, 'ten is')} />
      <Note x={1200} y={Y0 + 70} start={L(3, 0.1)} size={48}>first + last</Note>
      <Eq x={X0} y={Y0 + 3 * SQ + 90} tex="2 \times 15 = 3 \times 10 = 30" size={72} start={wf(scene, 3, 'two times')} />
    </>
  );
};

// ---- sol1-parity ----
const Parity: SceneComponent = ({ scene }) => {
  const RX = 1330;
  const RY = 150;
  const SQ = 50;
  return (
    <>
      <MiniRect x={RX} y={RY} sq={SQ} start={-20} />
      <Eq x={80} y={130} tex="\text{row length} = 2 \times \text{first} + (\text{rows} - 1)" size={56} start={wf(scene, 0, 'two times')} />
      <Eq x={80} y={240} tex="10 = 4 + (4 + 2) = 2 \times 4 + 2" size={56} start={wf(scene, 0, 'rows minus')} color={C.muted} />
      <Eq x={80} y={385} tex="\text{rows} + \text{row length} = 2 \times (\text{first} + \text{rows}) - 1" size={56} start={wf(scene, 1, 'rows plus')} />
      <Eq x={80} y={480} tex="3 + 10 = 2 \times (4 + 3) - 1 = 13" size={56} start={wf(scene, 1, 'even number')} color={C.muted} />
      <Badge x={985} y={478} start={wf(scene, 1, 'odd')} color={ODD} size={52}>odd!</Badge>
      <Fade start={wf(scene, 2, 'odd')} style={{ left: RX, top: RY + 3 * SQ + 14 }}>
        <div style={{ background: ODD, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>3 · odd</div>
      </Fade>
      <Fade start={wf(scene, 2, 'even')} style={{ left: RX + 250, top: RY + 3 * SQ + 14 }}>
        <div style={{ background: EVEN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900 }}>10 · even</div>
      </Fade>
      <Fade start={wf(scene, 2, 'every time')} style={{ left: 80, top: 570, fontSize: 56, fontWeight: 900 }}>
        One side odd, one side even.
      </Fade>
      <Eq x={80} y={690} tex="\text{row length} = \text{rows} + (2 \times \text{first} - 1)" size={56} start={wf(scene, 3, 'rows plus')} />
      <Badge x={1280} y={690} start={wf(scene, 3, 'so the')} color={ODD} size={56}>short side = rows</Badge>
    </>
  );
};

// ---- sol1-pairs ----
const PairRow: React.FC<{ y: number; a: number; b: number; x?: number; aStart: number }> = ({ y, a, b, x = 100, aStart }) => {
  const aOdd = a % 2 === 1;
  return (
    <Fade start={aStart} style={{ left: x, top: y, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ color: aOdd ? ODD : EVEN }}>{a}</span>
      <span style={{ color: C.muted }}>×</span>
      <span style={{ color: aOdd ? EVEN : ODD }}>{b}</span>
    </Fade>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const rows: [number, number, string][] = [[1, 30, ''], [2, 15, '7 + 8'], [3, 10, '4 + 5 + 6'], [5, 6, '1 + 2 + 3 + 4 + 5']];
  const Y = [225, 320, 415, 510];
  const cue = ['one by', 'two by', 'three by', 'five by'];
  const odd30 = [1, 15, 3, 5];
  const arrow = [wf(scene, 1, 'one by'), wf(scene, 1, 'each pair'), wf(scene, 1, 'each one'), wf(scene, 1, 'staircase')];
  return (
    <>
      <Eq x={100} y={132} tex="2 \times 15 = 30" size={56} start={wf(scene, 0, 'thirty')} />
      {rows.map(([a, b, run], i) => (
        <div key={i}>
          <PairRow y={Y[i]} a={a} b={b} aStart={wf(scene, 0, cue[i])} />
          {run ? (
            <Fade start={arrow[i]} style={{ left: 400, top: Y[i], display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>→</span>
              <div style={{ background: C.card, borderLeft: `8px solid ${ODD}`, borderRadius: 16, padding: '0 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                <Tex tex={run} size={56} />
              </div>
            </Fade>
          ) : (
            <Fade start={arrow[i]} style={{ left: 400, top: Y[i] + 6, fontSize: 56, fontWeight: 800, color: GREY }}>→ 15 alone: skip!</Fade>
          )}
          <Fade start={wf(scene, 2, 'odd side', 0, 4 * i)} style={{ left: 1150, top: Y[i] - 2 }}>
            <div style={{ background: ODD, color: '#fff', borderRadius: 16, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>{odd30[i]}</div>
          </Fade>
        </div>
      ))}
      <Fade start={wf(scene, 2, 'odd divisor')} style={{ left: 1300, top: 330, fontSize: 52, fontWeight: 900, color: ODD, whiteSpace: 'normal', width: 500 }}>← odd divisors of 15: 1, 3, 5, 15</Fade>
      <RuleCard x={100} y={640} w={1250} start={wf(scene, 3, 'count')}>
        runs = <span style={{ color: ODD }}>odd</span> divisors − 1
      </RuleCard>
      <Eq x={1450} y={668} tex="4 - 1 = 3" size={72} start={wf(scene, 3, 'take away')} />
    </>
  );
};


// ---- sol1-shape ----
const Shape: SceneComponent = ({ scene }) => (
  <>
    <Badge x={140} y={138} start={wf(scene, 0, 'one run')} color={EVEN} size={60}>1 run</Badge>
    <Badge x={380} y={138} start={wf(scene, 0, 'two odd')} color={ODD} size={60}>→ 2 odd divisors</Badge>
    <Num x={140} y={260} start={wf(scene, 1, 'twelve')} w={220} border={EVEN}>12</Num>
    <Fade start={wf(scene, 1, 'divide')} style={{ left: 400, top: 280, fontSize: 56, fontWeight: 900, color: EVEN }}>÷ 2 →</Fade>
    <Num x={600} y={260} start={wf(scene, 1, 'becomes')} w={220} border={EVEN}>6</Num>
    <Fade start={wf(scene, 1, 'becomes')} style={{ left: 860, top: 280, fontSize: 56, fontWeight: 900, color: EVEN }}>÷ 2 →</Fade>
    <Num x={1060} y={260} start={wf(scene, 1, 'becomes', 1)} w={220}>3</Num>
    <Fade start={wf(scene, 1, 'odd part')} style={{ left: 1320, top: 282, fontSize: 56, fontWeight: 900, color: ODD }}>← the odd part</Fade>
    <Fade start={wf(scene, 2, 'only a')} style={{ left: 140, top: 450, fontSize: 56, fontWeight: 900 }}>divisors of 3:</Fade>
    {[1, 3].map((d, i) => (
      <Num key={d} x={620 + i * 140} y={425} w={120} start={wf(scene, 2, ['one', 'itself'][i])} bg={ODD} fg="#fff">{d}</Num>
    ))}
    <RuleCard x={140} y={640} w={1300} start={wf(scene, 2, 'odd prime')}>
      odd part = <span style={{ color: ODD }}>odd prime</span>
    </RuleCard>
  </>
);

// ---- sol1-count ----
const Times2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Fade start={start} style={{ left: x, top: y, fontSize: 48, fontWeight: 900, color: EVEN }}>×2</Fade>
);

const PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
// [label, count, numbers, cue phrase in line 7, count cue phrase]
const DOUBLES: [string, number, number[], string, string][] = [
  ['×2', 8, [6, 10, 14, 22, 26, 34, 38, 46], 'double them', 'eight'],
  ['×4', 4, [12, 20, 28, 44], 'double again', 'four'],
  ['×8', 2, [24, 40], 'then two', 'then two'],
  ['×16', 1, [48], 'then one', 'then one'],
];

/** A doubling chain: items = [number, cue frame]; first one is the prime (green). */
const Chain: React.FC<{ x: number; y: number; items: [number, number][]; count?: number; countAt?: number }> = ({ x, y, items, count, countAt }) => (
  <>
    {items.map(([n, c], i) => (
      <Fragment key={n}>
        {i > 0 && <Times2 x={x + i * 196 - 76} y={y + 28} start={c - 6} />}
        <Num x={x + i * 196} y={y} w={110} start={c} border={i === 0 ? ODD : EVEN}>{n}</Num>
      </Fragment>
    ))}
    {count !== undefined && countAt !== undefined && (
      <Badge x={x + items.length * 196 - 50} y={y + 14} start={countAt} color={ODD} size={56}>{count}</Badge>
    )}
  </>
);

const Count: SceneComponent = ({ scene }) => {
  const pick = wf(scene, 8, 'choice d');
  const w = (i: number, p: string, skip = 0, nth = 0) => wf(scene, i, p, skip, 0, nth);
  const rows = (
    <>
      <Chain x={100} y={130} items={[[3, w(0, 'start at three', 2)], [6, w(0, 'six')], [12, w(0, 'twelve')], [24, w(0, 'twenty four')], [48, w(0, 'forty eight')]]} count={5} countAt={w(0, 'that makes five', 2)} />
      <Chain x={100} y={250} items={[[5, w(1, 'from five', 1)], [10, w(1, 'ten')], [20, w(1, 'twenty')], [40, w(1, 'forty')]]} count={4} countAt={w(1, 'that makes four', 2)} />
      <Chain x={100} y={370} items={[[7, w(2, 'from seven', 1)], [14, w(2, 'fourteen')], [28, w(2, 'twenty eight')]]} count={3} countAt={w(2, 'three each')} />
      <Chain x={1000} y={370} items={[[11, w(2, 'from eleven', 1)], [22, w(2, 'twenty two')], [44, w(2, 'forty four')]]} count={3} countAt={w(2, 'three each')} />
      {[[13, 26, 'thirteen'], [17, 34, 'seventeen'], [19, 38, 'nineteen'], [23, 46, 'twenty three']].map(([a, b, cue], i) => (
        <Chain key={a} x={100 + i * 346} y={490} items={[[a as number, w(3, cue as string)], [b as number, w(3, 'can double') + 4 * i]]} />
      ))}
      <Badge x={1500} y={504} start={w(3, 'makes eight', 1)} color={ODD} size={56}>8</Badge>
      <Chain x={100} y={610} items={[[29, w(4, 'twenty nine')]]} />
      <Times2 x={224} y={638} start={w(4, 'already')} />
      <Num x={300} y={610} w={110} start={w(4, 'already')} border={RED} bg={RED_SOFT} fg={RED}><s>58</s></Num>
      <Fade start={w(4, 'too big')} style={{ left: 440, top: 634, fontSize: 52, fontWeight: 900, color: RED }}>over 50</Fade>
      <Fade start={w(4, 'count once')} style={{ left: 760, top: 634, fontSize: 52, fontWeight: 900, color: ODD }}>the prime counts once</Fade>
      {[29, 31, 37, 41, 43, 47].map((p, i) => (
        <Num key={p} x={100 + i * 130} y={730} w={110} start={w(5, ['twenty nine', 'thirty one', 'thirty seven', 'forty one', 'forty three', 'forty seven'][i])} bg={ODD} fg="#fff">{p}</Num>
      ))}
      <Badge x={930} y={744} start={w(5, 'that makes six', 2)} color={ODD} size={56}>6</Badge>
    </>
  );
  const ans = w(7, 'twenty nine');
  return (
    <>
      <Group out={at(scene, 6, 0)}>{rows}</Group>
      <Eq x={300} y={300} tex="5 + 4 + 3 + 3 + 8 + 6" size={96} start={at(scene, 6, 0.05)} />
      <Fade start={at(scene, 6, 0.4)} out={w(7, 'twenty nine')} style={{ left: 1400, top: 316, fontSize: 90, fontWeight: 900, color: C.muted }}>= ?</Fade>
      <Fade start={ans} style={{ left: 0, width: 1920, top: 480, textAlign: 'center', fontSize: 150, fontWeight: 900, color: OK }}>= 29 numbers</Fade>
      <ChoiceRow x={530} y={720} start={() => at(scene, 8, 0)} hlAt={pick} />
      <Chime start={scene.lines[7].from + scene.lines[7].frames - 6} />
      <Confetti x={960} y={560} start={ans} seed={7} />
    </>
  );
};


// ---- sol2-middle ----
const Tile: React.FC<{ x: number; y: number; w: number; label: string | number; color?: string; start: number; fade?: number; ring?: number; size?: number; labelSwapAt?: number; label2?: string | number; bg2?: string }> = ({
  x, y, w, label, color = ODD, start, fade = 1, ring = 0, size = 64, labelSwapAt, label2, bg2,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const swap = labelSwapAt === undefined ? 0 : ease(f, labelSwapAt, 10);
  const bg = bg2 ? interpolateColors(swap, [0, 1], [color, bg2]) : color;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: 18, background: bg, opacity: p * fade, transform: `scale(${0.8 + 0.2 * p})`, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: ring > 0 ? `${6 * ring}px solid ${GOLD}` : 'none', boxShadow: ring > 0 ? '0 0 0 8px rgba(242,169,0,0.3)' : 'none' }}>
      {swap > 0.5 && label2 !== undefined ? label2 : label}
    </div>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  // three-tile part (lines 0-1)
  const A = 130;
  const AX = 300;
  const AY = 400;
  const out1 = L(2, 0.0);
  const toFives = ease(f, wf(scene, 1, 'put down'), 8);
  const spread = ease(f, wf(scene, 1, 'spread'), 16);
  const label = (i: number) => {
    const real = [4, 5, 6][i];
    if (toFives < 0.5) return real; // 4 5 6
    if (spread < 0.5) return 5; // 5 5 5
    return real; // back to 4 5 6 after the unit step
  };
  // fifteen tiles
  const T = 100;
  const gapT = 14;
  const x0 = (1920 - (15 * T + 14 * gapT)) / 2 + 20;
  const TY = 430;
  const vals = Array.from({ length: 15 }, (_, i) => i - 6);
  const relabel = L(2, 0.5);
  const cancelAt = (i: number) => wf(scene, 3, 'negative', 0, 12 + 10 * i); // all dim by "what's left"
  const cx = (i: number) => x0 + i * (T + gapT) + T / 2;
  const tileFade = (i: number) => {
    if (i === 6) return 1 - 0.8 * ease(f, wf(scene, 3, 'zero'), 12);
    if (i < 6) return 1 - 0.8 * ease(f, cancelAt(i) + 20, 12);
    if (i <= 12) return 1 - 0.8 * ease(f, cancelAt(12 - i) + 20, 12);
    return 1;
  };
  return (
    <>
      <Group out={out1}>
        <Eq x={160} y={150} tex="4 + 5 + 6 = 3 \times 5" size={84} start={L(0, 0.1)} />
        {[0, 1, 2].map((i) => (
          <Tile key={i} x={AX + i * (A + 24)} y={AY} w={A} label={label(i)} start={L(0, 0.35 + 0.1 * i)} ring={i === 1 ? ease(f, L(0, 0.6), 10) : 0} />
        ))}
        <Fade start={L(0, 0.65)} style={{ left: AX + (A + 24) - 20, top: AY + A + 18, fontSize: 48, fontWeight: 900, color: GOLD, width: 170, textAlign: 'center' }}>middle</Fade>
        <Note x={AX + 3 * (A + 24) + 40} y={AY + 24} start={wf(scene, 1, 'three fives')} size={52} color={C.ink}>3 fives</Note>
        {spread > 0 && spread < 1 && (
          <div style={{ position: 'absolute', left: AX + A / 2 - 30 + (A + 24) * 2 * spread, top: AY - 100 - 50 * Math.sin(spread * Math.PI), fontSize: 56, fontWeight: 900, color: EVEN }}>−1 → +1</div>
        )}
        <Fade start={wf(scene, 1, 'spread', 0, 18)} style={{ left: AX, top: AY + A + 90, fontSize: 50, fontWeight: 800 }}>
          <span style={{ color: ODD }}>4 + 5 + 6</span> = 15, the same sum
        </Fade>
      </Group>
      {/* fifteen ones */}
      <Group start={L(2, 0.0)} out={L(4, 0.0)}>
        <Eq x={x0} y={150} tex="15 = 15 \times 1" size={64} start={L(2, 0.0)} />
        {vals.map((v, i) => (
          <Tile
            key={i}
            x={x0 + i * (T + gapT)}
            y={TY}
            w={T}
            label={1}
            label2={v}
            color={ODD}
            bg2={v < 0 ? EVEN : v === 0 ? GREY : ODD}
            labelSwapAt={relabel + i * 2}
            start={L(2, 0.05 + 0.025 * i)}
            size={v < 0 ? 52 : 56}
            ring={i === 7 ? ease(f, relabel + 40, 10) : 0}
            fade={tileFade(i)}
          />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {/* arcs pairing -k with k */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = cx(i);
            const b = cx(12 - i);
            const p = ease(f, cancelAt(i), 18);
            const h = 40 + (5 - i) * 0 + (5 - i) * 26;
            return <path key={i} d={`M ${a} ${TY - 8} C ${a} ${TY - 8 - h * 1.3} ${b} ${TY - 8 - h * 1.3} ${b} ${TY - 8}`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.8 * (1 - ease(f, cancelAt(i) + 20, 12))} />;
          })}
          <path d={`M ${x0} ${TY + T + 34} L ${x0 + 15 * T + 14 * gapT} ${TY + T + 34}`} stroke={C.line} strokeWidth={6} opacity={ease(f, relabel + 20, 10)} />
        </svg>
        <Fade start={relabel + 50} style={{ left: cx(7) - 130, top: TY + T + 50, width: 260, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GOLD }}>middle: 1</Fade>
        <Eq x={x0 + 560} y={635} tex="7 + 8 = 15" size={96} start={wf(scene, 3, 'seven')} color={ODD} />
      </Group>
      {/* [4]: a run with no middle number, stretched down through zero */}
      <Group start={L(4, 0.0)} out={wf(scene, 5, 'runs', 0, -8)}>
        <Eq x={x0} y={180} tex="7 + 8 = 15" size={84} start={L(4, 0.0)} />
        {vals.map((v, i) => (
          <Tile
            key={i}
            x={x0 + i * (T + gapT)}
            y={TY}
            w={T}
            label={v}
            color={v < 0 ? EVEN : v === 0 ? GREY : ODD}
            start={i >= 13 ? L(4, 0.0) : wf(scene, 4, 'stretch', 0, (12 - i) * 2)}
            size={v < 0 ? 52 : 56}
            ring={i === 7 ? ease(f, wf(scene, 4, 'zero'), 10) : 0}
          />
        ))}
        <Fade start={wf(scene, 4, 'no middle')} style={{ left: x0 + 13 * (T + gapT) - 63, top: TY + T + 24, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>no middle</Fade>
        <Fade start={wf(scene, 4, 'zero')} style={{ left: x0 + 7 * (T + gapT) - 130, top: TY + T + 24, width: 360, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GOLD }}>middle: 1</Fade>
      </Group>
      {/* [5]: runs <-> odd divisors bigger than one */}
      <Group start={wf(scene, 5, 'runs', 0, -4)} out={wf(scene, 6, 'fourteen', 0, -10)}>
        <RuleCard x={200} y={250} w={1520} start={wf(scene, 5, 'runs')}>
          runs ↔ <span style={{ color: ODD }}>odd</span> divisors &gt; 1
        </RuleCard>
        <Fade start={wf(scene, 5, 'one run')} style={{ left: 0, width: 1920, top: 500, textAlign: 'center', fontSize: 72, fontWeight: 900 }}>
          1 run: the <span style={{ color: ODD }}>odd part</span> is prime
        </Fade>
      </Group>
      {/* [6]: the odd primes to 50 */}
      <Group start={L(6, 0.0)} out={L(8, 0.0)}>
        {PRIMES.map((p, i) => (
          <Num key={p} x={80 + i * 125} y={210} w={110} start={wf(scene, 6, 'fourteen', 0, 2 * i)} bg={ODD} fg="#fff">{p}</Num>
        ))}
        <Fade start={wf(scene, 6, 'fourteen')} style={{ left: 80, top: 120, fontSize: 52, fontWeight: 900, color: ODD }}>odd primes to 50: 14</Fade>
      </Group>
      {/* [7]: double them */}
      <Group start={L(7, 0.0)} out={L(8, 0.0)}>
        {DOUBLES.map(([label, cnt, nums, cue, cntCue], r) => (
          <div key={label}>
            <Note x={80} y={352 + r * 120} start={wf(scene, 7, cue)} color={EVEN} size={52}>{label}</Note>
            {nums.map((n, i) => (
              <Num key={n} x={300 + i * 125} y={340 + r * 120} w={110} start={wf(scene, 7, cue, 0, 2 * i)} border={EVEN}>{n}</Num>
            ))}
            <Badge x={300 + nums.length * 125 + 40} y={352 + r * 120} start={wf(scene, 7, cntCue)} color={ODD} size={56}>{cnt}</Badge>
          </div>
        ))}
      </Group>
      {/* [8]: the total */}
      <Group start={L(8, 0.0)}>
        <Eq x={260} y={300} tex="14 + 8 + 4 + 2 + 1" size={110} start={wf(scene, 8, 'fourteen')} />
        <Eq x={260} y={470} tex="= 29" size={130} start={wf(scene, 8, 'twenty nine')} color={OK} />
        <Chime start={scene.lines[8].from + scene.lines[8].frames - 6} />
      </Group>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ y: number; start: number; head: string; note: string }> = ({ y, start, head, note }) => (
  <Fade start={start} style={{ left: 70, top: y, width: 880, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 24, padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 22px', fontSize: 56, fontWeight: 900 }}>{head}</div>
    <span style={{ fontSize: 52, fontWeight: 800 }}>{note}</span>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const t = [L(0), L(1), L(2), L(3), L(4)];
  const span = (i: number) => f >= t[i] && (i === 4 || f < t[i + 1]);
  const aOff = wf(scene, 0, 'forgets');
  const c47 = wf(scene, 3, 'forty seven');
  const dim = (n: number) => (span(0) && f >= aOff && n >= 29) || (span(3) && f >= c47 && n === 47) ? 1 : 0;
  return (
    <>
      <TrapCard y={130} start={L(0, 0.05)} head="A · 23" note="stops at prime 23" />
      <TrapCard y={272} start={L(1, 0.05)} head="B · 25" note="every odd number" />
      <TrapCard y={414} start={L(3, 0.05)} head="C · 28" note="47 left out" />
      <TrapCard y={556} start={L(4, 0.05)} head="E · 30" note="counts n = 1" />
      {PRIMES.map((p, i) => (
        <Num key={p} x={1000 + (i % 7) * 125} y={130 + Math.floor(i / 7) * 130} w={110} start={-20} dim={dim(p)} bg={ODD} fg="#fff">{p}</Num>
      ))}
      {span(1) || span(2) ? (
        <Fade start={wf(scene, 1, 'every odd')} style={{ left: 1000, top: 410, fontSize: 60, fontWeight: 900, color: RED }}>1, 3, 5, 7, …, 49</Fade>
      ) : null}
      {span(2) ? (
        <>
          <Num x={1000} y={510} w={140} start={wf(scene, 2, 'fifteen')} border={RED} bg={RED_SOFT} fg={RED}><s>15</s></Num>
          <Fade start={wf(scene, 2, 'three runs')} style={{ left: 1180, top: 534, fontSize: 56, fontWeight: 900, color: RED }}>odd, but 3 runs</Fade>
          <Eq x={1000} y={660} tex="6 = 1 + 2 + 3" size={64} start={wf(scene, 2, 'six')} />
          <Fade start={wf(scene, 2, 'one run')} style={{ left: 1000, top: 750, fontSize: 52, fontWeight: 900, color: RED }}>1 run, but 6 is even</Fade>
        </>
      ) : null}
      {span(3) ? <Eq x={1000} y={450} tex="29 - 1 = 28" size={84} start={wf(scene, 3, 'left out')} /> : null}
      {span(4) ? (
        <>
          <Num x={1000} y={450} w={110} start={wf(scene, 4, 'number one')} border={RED} bg={RED_SOFT} fg={RED}>1</Num>
          <Fade start={wf(scene, 4, 'just one')} style={{ left: 1140, top: 470, fontSize: 52, fontWeight: 900, color: RED }}>1 odd divisor → 0 runs</Fade>
          <Eq x={1000} y={620} tex="29 + 1 = 30" size={84} start={wf(scene, 4, 'thirty')} />
        </>
      ) : null}
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = () => <QCard x={100} y={260} w={1720} size={64} variant start={0} />;

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard y={190} w={1150} size={52} variant />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const ans = wf(scene, 4, 'nine');
  const card = (tex: string, x: number, y: number, start: number, color: string, grey = false) => (
    <Fade key={tex} start={start} style={{ left: x, top: y, opacity: grey ? 0.55 : 1 }}>
      <div style={{ width: 300, boxSizing: 'border-box', background: C.card, borderLeft: `10px solid ${color}`, borderRadius: 20, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
        <Tex tex={tex} size={56} />
      </div>
    </Fade>
  );
  const X = [100, 440, 780, 1120, 1460];
  return (
    <>
      <Badge x={100} y={130} start={wf(scene, 0, 'one run')} color={ODD} size={56}>1 run → odd part is prime</Badge>
      {[['fifty three', 53], ['fifty nine', 59], ['sixty one', 61], ['sixty seven', 67]].map(([w, n], i) => (
        <Num key={n} x={100 + i * 183} y={230} w={165} start={wf(scene, 0, w as string)}>{n}</Num>
      ))}
      {card('52 \\to 13', X[0], 390, wf(scene, 1, 'fifty two'), ODD)}
      {card('56 \\to 7', X[1], 390, wf(scene, 1, 'fifty six'), ODD)}
      {card('58 \\to 29', X[2], 390, wf(scene, 2, 'fifty eight'), ODD)}
      {card('62 \\to 31', X[3], 390, wf(scene, 2, 'sixty two'), ODD)}
      {card('68 \\to 17', X[4], 390, wf(scene, 2, 'sixty eight'), ODD)}
      {card('64 \\to 1', X[0], 520, wf(scene, 3, 'sixty four'), RED)}
      <Fade start={wf(scene, 3, 'zero')} style={{ left: X[0], top: 620, fontSize: 52, fontWeight: 900, color: RED }}>0 runs</Fade>
      {card('54 \\to 27', X[1], 520, wf(scene, 3, 'other'), GREY, true)}
      {card('60 \\to 15', X[2], 520, wf(scene, 3, 'other', 0, 4), GREY, true)}
      {card('66 \\to 33', X[3], 520, wf(scene, 3, 'other', 0, 8), GREY, true)}
      {card('70 \\to 35', X[4], 520, wf(scene, 3, 'other', 0, 12), GREY, true)}
      <Fade start={wf(scene, 3, 'isn\'t')} style={{ left: X[1], top: 620, fontSize: 52, fontWeight: 900, color: GREY }}>not prime</Fade>
      <Eq x={700} y={685} tex="4 + 5 = ?" size={96} start={wf(scene, 3, 'that makes')} out={ans} />
      <Fade start={ans} style={{ left: 0, width: 1920, top: 700, textAlign: 'center', fontSize: 110, fontWeight: 900, color: OK }}>9 numbers</Fade>
      <Chime start={scene.lines[4].from + scene.lines[4].frames - 6} />
      <Confetti x={960} y={760} start={ans} seed={11} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => (
  <>
    <RuleCard x={260} y={170} w={1400} start={wf(scene, 0, 'count')}>
      runs = <span style={{ color: ODD }}>odd</span> divisors − 1
    </RuleCard>
    <RuleCard x={260} y={420} w={1400} start={wf(scene, 1, 'one run')}>
      1 run: <span style={{ color: ODD }}>odd prime</span> × 2 × 2 …
    </RuleCard>
    <SignOff start={wf(scene, 1, 'keep exploring')} text="Keep exploring!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-stair': Stairs,
  'sol1-parity': Parity,
  'sol1-pairs': Pairs,
  'sol1-shape': Shape,
  'sol1-count': Count,
  'sol2-middle': Middle,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: 3 + 4 + 5 = 12 and a faded second way to find. No staircase, no count. ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Any Other', <span style={{ color: RED }}>Way?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
      <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap', color: ODD }}>3 + 4 + 5 = 12</div>
      <div style={{ fontSize: 80, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap', color: EVEN, opacity: 0.4 }}>? + ? = 12</div>
    </div>
  </ThumbFrame>
);
