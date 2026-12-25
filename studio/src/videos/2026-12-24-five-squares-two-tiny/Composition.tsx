import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-squares-two-tiny';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const MUTE = C.muted;
const AMB = '#f59f0a';

/** Scene-relative frame of a spoken phrase in line i (caption position -> time). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const cap = l.caption.toLowerCase();
  const idx = cap.indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + 6 + Math.round((idx / cap.length) * (l.frames - 26)) + off;
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** A formula that fades in at `start` (center = x is the middle). */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; beat?: number }> = ({
  x, y, tex, start, end = INF, size = 62, color = INK, center = false, beat,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bs = beat !== undefined ? 1 + 0.08 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 22))) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 14}px) scale(${bs})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = '#cfd4e2' }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** Dimension line with end ticks and a label (horizontal: label above; vertical: label to the right). */
const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; start: number; end?: number; color?: string }> = ({ x1, y1, x2, y2, label, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const hor = y1 === y2;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Svg>
        <g stroke={color} strokeWidth={7} strokeLinecap="round">
          <line x1={x1} y1={y1} x2={x2} y2={y2} />
          {hor ? <><line x1={x1} y1={y1 - 14} x2={x1} y2={y1 + 14} /><line x1={x2} y1={y1 - 14} x2={x2} y2={y1 + 14} /></> : <><line x1={x1 - 14} y1={y1} x2={x1 + 14} y2={y1} /><line x1={x1 - 14} y1={y2} x2={x1 + 14} y2={y2} /></>}
        </g>
      </Svg>
      {hor
        ? <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y1 - 72, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>
        : <div style={{ position: 'absolute', left: x1 + 26, top: (y1 + y2) / 2 - 36, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

// ---------- the figure ----------
type Id = 'B' | 'W' | 'T' | 's1' | 's2';
type Kind = 'off1' | 'off2' | 'true';
type R = [number, number, number, number]; // x0 x1 y0 y1 in units, y up
const GEO: Record<Kind, { u: number; H: number; r: Record<Id, R> }> = {
  true: { u: 120, H: 5, r: { B: [0, 5, 0, 5], W: [5, 8, 0, 3], T: [5, 7, 3, 5], s2: [7, 8, 3, 4], s1: [7, 8, 4, 5] } },
  off1: { u: 960 / 8.3, H: 5.2, r: { B: [0, 5, 0, 5.2], W: [5, 8.3, 0, 2.6], T: [5, 7, 2.6, 5.2], s2: [7, 8.3, 2.6, 3.9], s1: [7, 8.3, 3.9, 5.2] } },
  off2: { u: 960 / 8.3, H: 6.4, r: { B: [0, 5, 0, 6.4], W: [5, 8.3, 0, 3.4], T: [5, 7, 3.4, 6.4], s2: [7, 8.3, 3.4, 4.9], s1: [7, 8.3, 4.9, 6.4] } },
};
const TINT: Record<Id, string> = { B: 'rgba(12,194,129,0.22)', W: 'rgba(123,97,255,0.20)', T: 'rgba(245,159,10,0.24)', s1: 'rgba(239,67,67,0.20)', s2: 'rgba(60,131,246,0.22)' };
const IDS: Id[] = ['B', 'W', 'T', 's2', 's1'];
type Lab = { id: Id; text: string; start: number; end?: number; color?: string; size?: number };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const Fig: React.FC<{
  ox: number; oy: number; kf?: number; kf0?: number; from?: Kind; to?: Kind; morph?: number; labels?: Lab[];
  glow?: Partial<Record<Id, [number, number]>>; tint?: Partial<Record<Id, number>>; start?: number;
}> = ({ ox, oy, kf = 1, kf0, from = 'off1', to, morph, labels = [], glow = {}, tint = {}, start = 0 }) => {
  const f = useCurrentFrame();
  const t = to && morph !== undefined ? ease(f, morph, 35) : 0;
  const A = GEO[from];
  const Bg = GEO[to ?? from];
  const k = lerp(kf0 ?? kf, kf, t);
  const px = (id: Id) => {
    const a = A.r[id], b = Bg.r[id];
    const x0 = lerp(a[0] * A.u, b[0] * Bg.u, t), x1 = lerp(a[1] * A.u, b[1] * Bg.u, t);
    const top = lerp((A.H - a[3]) * A.u, (Bg.H - b[3]) * Bg.u, t), bot = lerp((A.H - a[2]) * A.u, (Bg.H - b[2]) * Bg.u, t);
    return { x: x0 * k, y: top * k, w: (x1 - x0) * k, h: (bot - top) * k };
  };
  const wpx = 960 * k, hpx = Math.max(A.H * A.u, Bg.H * Bg.u) * k;
  return (
    <svg style={{ position: 'absolute', left: ox, top: oy, overflow: 'visible', opacity: ease(f, start, 8) }} width={wpx} height={hpx}>
      {IDS.map((id) => {
        const p = px(id);
        const ts = tint[id];
        const g = glow[id];
        const gl = g && f >= g[0] && f < g[1] ? Math.min(ease(f, g[0], 8), 1 - ease(f, g[1] - 8, 8)) : 0;
        return (
          <g key={id}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="#fff" />
            {ts !== undefined && <rect x={p.x} y={p.y} width={p.w} height={p.h} fill={TINT[id]} opacity={ease(f, ts, 14)} />}
            {gl > 0 && <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="rgba(12,194,129,0.38)" opacity={gl} />}
            <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="none" stroke={gl > 0 ? GRN : '#4b5563'} strokeWidth={gl > 0 ? 9 : 5} />
          </g>
        );
      })}
      {labels.map((l, i) => {
        if (f < l.start || f >= (l.end ?? INF)) return null;
        const p = px(l.id);
        const o = ease(f, l.start, 8) * (1 - ease(f, (l.end ?? INF) - 6, 6));
        const sc = Math.min(1.12, pop(f, l.start));
        return (
          <text key={i} x={p.x + p.w / 2} y={p.y + p.h / 2 + (l.size ?? 60) * 0.36} textAnchor="middle" fontSize={l.size ?? 60} fontWeight={900} fill={l.color ?? INK} opacity={o}
            style={{ transformBox: 'fill-box', transformOrigin: 'center', transform: `scale(${sc})` }}>{l.text}</text>
        );
      })}
    </svg>
  );
};

// ---------- choices ----------
const CH = ['34', '39', '40', '45', '48'];
const ChoiceRow: React.FC<{ x: number; y: number; w?: number; size?: number; start?: number; greenAt?: number; reds?: [number, number][]; pulses?: number[]; gap?: number }> = ({
  x, y, w, size = 60, start = 0, greenAt = INF, reds = [], pulses, gap = 18,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const green = i === 2 && f >= greenAt;
        const red = reds.some(([k, a]) => k === i && f >= a);
        const pu = pulses ? 1 + 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 18))) : 1;
        const sc = green ? Math.min(1.12, pop(f, greenAt)) : pu;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${sc})` }}>
            <span style={{ color: green || red ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green ? <span style={{ marginLeft: 10 }}>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

const NOTSCALE = (start: number, x = 1200, y = 730) => <Chip x={x} y={y} start={start} color={MUTE} soft size={42}>not to scale</Chip>;
const OX = 100, OY = 225; // true-size figure: 960 x 600
const TX = (u: number) => OX + 120 * u; // true x of unit u
const TY = (u: number) => OY + 600 - 120 * u; // true y of unit u (up)
const SIDE: Lab[] = [{ id: 's1', text: '1', start: -100 }, { id: 's2', text: '1', start: -100 }];
const side = (id: Id, text: string, color = INK): Lab => ({ id, text, start: -100, color });

// ---------- question card layout (question, try1, try2) ----------
const QLayout: React.FC<{ scene: Scene; v?: boolean; pause?: boolean }> = ({ scene, v = false, pause = false }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const pulses = pause ? undefined : [wf(scene, 2, '34'), wf(scene, 2, '39'), wf(scene, 2, '40'), wf(scene, 2, '45'), wf(scene, 2, '48')];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 200, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 46, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
        {pause ? (
          v ? <>Five squares, arranged the same way. The whole rectangle is <b style={{ color: GRN }}>16</b> wide. What is its area?</>
            : <>A rectangle is cut into five squares, as shown. The two smallest squares each have side <b style={{ color: GRN }}>1</b>. What is the area of the rectangle?</>
        ) : (
          <>
            A rectangle is cut into five squares, as shown. The two smallest squares each have side <b style={{ color: GRN }}>1</b>.
            <span style={{ opacity: ease(f, L1, 8) }}> What is the area of the rectangle?</span>
          </>
        )}
      </div>
      {v ? <Fig ox={100} oy={420} kf={0.5} from="off2" /> : <Fig ox={100} oy={380} kf={0.6} labels={SIDE} />}
      {v ? <Dim x1={100} y1={395} x2={580} y2={395} label="16" start={0} color={GRN} /> : NOTSCALE(0, 100, 745)}
      {!v && <ChoiceRow x={pause ? 700 : 700} y={pause ? 400 : 440} w={pause ? 640 : 1160} size={pause ? 56 : 64} start={pause ? 0 : 30} pulses={pulses} />}
      {v && <Chip x={700} y={500} start={0} color={VIO} size={72}>Area = ?</Chip>}
      {v && pause && NOTSCALE(0, 700, 700)}
      {pause && <Countdown scene={scene} seconds={5} x={1590} y={600} tick={TICK} />}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const sw = at(scene, 0, 0.45);
  return (
    <>
      <Fig ox={480} oy={225} labels={SIDE} tint={{ B: sw, W: sw + 12, T: sw + 24, s2: sw + 36, s1: sw + 48 }} />
      {NOTSCALE(4, 60, 140)}
      <Chip x={1500} y={140} start={wf(scene, 0, 'how much')} color={VIO} size={60}>Area = ?</Chip>
    </>
  );
};
const Question: SceneComponent = ({ scene }) => <QLayout scene={scene} />;
const Asked: SceneComponent = ({ scene }) => {
  const L0 = at(scene, 0), L1 = at(scene, 1);
  const gEnd = L1 - 4;
  return (
    <>
      <Fig ox={OX} oy={OY} labels={SIDE} glow={{ s1: [L0 + 40, gEnd], s2: [L0 + 40, gEnd] }} />
      {NOTSCALE(0)}
      <Dim x1={OX} y1={200} x2={OX + 960} y2={200} label="?" start={wf(scene, 1, 'width')} />
      <Dim x1={OX + 990} y1={OY} x2={OX + 990} y2={OY + 602} label="?" start={wf(scene, 1, 'height')} />
      <Eq x={1230} y={300} tex={T`\text{area}=\text{width}\times\text{height}`} size={52} start={L1 + 20} />
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => <QLayout scene={scene} pause />;

const Sol1: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const m = L[0] + 15;
  return (
    <>
      <Fig ox={OX} oy={OY} to="true" morph={m}
        labels={[...SIDE, { id: 'T', text: '2', start: wf(scene, 2, 'side 2') }, { id: 'W', text: '3', start: wf(scene, 4, 'its side') }]}
        glow={{ s1: [L[1] + 30, L[2] - 4], s2: [L[1] + 30, L[2] - 4], T: [L[2], L[3] - 4], W: [L[3], L[4] - 4] }} />
      <Dim x1={TX(8) + 30} y1={TY(5)} x2={TX(8) + 30} y2={TY(3)} label="2" start={wf(scene, 1, '1 + 1')} end={L[3]} />
      <Eq x={1230} y={255} tex={T`1+1=2`} start={wf(scene, 1, '1 + 1')} />
      <Svg><line x1={TX(5)} y1={TY(3)} x2={TX(8)} y2={TY(3)} stroke={VIO} strokeWidth={9} opacity={ease(useCurrentFrame(), L[3] + 10, 10) * (1 - ease(useCurrentFrame(), L[4], 8))} /></Svg>
      <Label x={TX(6)} y={TY(3) + 14} center start={wf(scene, 3, 'side-2')} end={L[4]} color={VIO} size={56}>2</Label>
      <Label x={TX(7.5)} y={TY(3) + 14} center start={wf(scene, 3, '1 smallest')} end={L[4]} color={VIO} size={56}>1</Label>
      <Eq x={1230} y={345} tex={T`2+1=3`} start={L[4] + 4} />
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const endA = lineEnd(scene, 5);
  const known: Lab[] = [...SIDE, side('T', '2'), side('W', '3')];
  return (
    <>
      <Fig ox={OX} oy={OY} from="true" labels={[...known, { id: 'B', text: '5', start: wf(scene, 1, 'so its') }]}
        glow={{ B: [L[0], L[1] - 4] }} />
      <Svg><line x1={TX(5)} y1={TY(5)} x2={TX(5)} y2={TY(0)} stroke={VIO} strokeWidth={9} opacity={ease(f, L[0] + 20, 10) * (1 - ease(f, L[1], 8))} /></Svg>
      <Label x={TX(5) - 40} y={TY(4) - 36} center start={wf(scene, 0, 'side 2')} end={L[1]} color={VIO} size={56}>2</Label>
      <Label x={TX(5) - 40} y={TY(1.5) - 36} center start={wf(scene, 0, 'side 3')} end={L[1]} color={VIO} size={56}>3</Label>
      <Eq x={1230} y={255} tex={T`2+3=5`} start={L[1] + 4} />
      <Svg>
        <line x1={TX(0)} y1={TY(0)} x2={TX(5)} y2={TY(0)} stroke={GRN} strokeWidth={9} opacity={ease(f, wf(scene, 2, '5 + 3'), 10)} />
        <line x1={TX(5)} y1={TY(0)} x2={TX(8)} y2={TY(0)} stroke={VIO} strokeWidth={9} opacity={ease(f, wf(scene, 2, '+ 3'), 10)} />
      </Svg>
      <Label x={TX(2.5)} y={TY(0) - 75} center start={wf(scene, 2, '5 + 3')} color={GRN} size={56}>5</Label>
      <Label x={TX(6.5)} y={TY(0) - 75} center start={wf(scene, 2, '+ 3')} color={VIO} size={56}>3</Label>
      <Eq x={1230} y={345} tex={T`\text{width }5+3=8`} start={wf(scene, 2, 'so the')} />
      <Dim x1={TX(8) + 30} y1={TY(5)} x2={TX(8) + 30} y2={TY(0)} label="5" start={wf(scene, 3, 'bottom')} color={GRN} />
      <Eq x={1230} y={435} tex={T`\text{height }5`} start={wf(scene, 3, 'so the')} />
      <Eq x={1230} y={545} tex={T`8\times5=\,?`} size={76} start={L[4] + 4} end={wf(scene, 5, '40')} />
      <Eq x={1230} y={545} tex={T`8\times5=40`} size={76} start={wf(scene, 5, '40')} color={OK} beat={endA} />
      <Chip x={1230} y={660} start={wf(scene, 5, 'choice c')} color={OK} size={60}>Choice C ✓</Chip>
      <Confetti x={1500} y={600} start={endA} seed={3} />
      <Chime start={endA} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const a1 = wf(scene, 1, 'area 1'), a4 = wf(scene, 1, 'area 4'), a9 = wf(scene, 2, 'area 9'), a25 = wf(scene, 2, 'area 25');
  const area = (id: Id, text: string, s: number): Lab => ({ id, text, start: s, color: INK, size: 68 });
  return (
    <>
      <Fig ox={OX} oy={OY} from="true"
        tint={{ s1: a1, s2: a1, T: a4, W: a9, B: a25 }}
        labels={[
          { id: 's1', text: '1', start: -100, end: a1 }, { id: 's2', text: '1', start: -100, end: a1 },
          { id: 'T', text: '2', start: -100, end: a4 }, { id: 'W', text: '3', start: -100, end: a9 }, { id: 'B', text: '5', start: -100, end: a25 },
          area('s1', '1', a1), area('s2', '1', a1), area('T', '4', a4), area('W', '9', a9), area('B', '25', a25),
        ]} />
      <Chip x={1230} y={255} start={wf(scene, 0, 'no gaps')} end={L[3]} color={GRN} size={50}>no gaps: add the areas</Chip>
      <Eq x={1230} y={255} tex={T`25+9=34`} start={wf(scene, 3, '34')} />
      <Eq x={1230} y={345} tex={T`34+4=38`} start={wf(scene, 3, '38')} />
      <Eq x={1230} y={435} tex={T`38+1+1=40`} start={wf(scene, 3, '40 again')} color={OK} />
      <Chip x={1230} y={570} start={wf(scene, 4, '2 different')} color={GRN} size={50}>Solution 1: 40</Chip>
      <Chip x={1230} y={660} start={wf(scene, 4, '2 different') + 12} color={VIO} size={50}>Solution 2: 40</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; done?: boolean; children?: React.ReactNode }> = ({ x, y, start, letter, value, done, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={880} h={290} start={start} color={RED} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 12, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 8) }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 999, width: 62, height: 62, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>{letter}</span>
        <span style={{ fontSize: 60, fontWeight: 900 }}>{value}</span>
        {done && <span style={{ fontSize: 44, fontWeight: 900, color: RED }}>✗</span>}
      </div>
      {children}
    </>
  );
};
/** A strip cut into segments of the given sizes (unit px each), with labels. */
const Bar: React.FC<{ x: number; y: number; unit: number; segs: number[]; start: number; color: string; ghost?: number; h?: number }> = ({ x, y, unit, segs, start, color, ghost, h = 70 }) => {
  const f = useCurrentFrame();
  let cx = x;
  return (
    <Svg>
      {segs.map((s, i) => {
        const x0 = cx; cx += s * unit;
        const g = ghost === i;
        return (
          <g key={i} opacity={ease(f, start + i * 5, 8)}>
            <rect x={x0} y={y} width={s * unit} height={h} fill={g ? '#fff' : `${color}33`} stroke={color} strokeWidth={5} strokeDasharray={g ? '12 8' : undefined} />
            <text x={x0 + (s * unit) / 2} y={y + h * 0.72} textAnchor="middle" fontSize={50} fontWeight={900} fill={g ? '#b5bccb' : INK}>{s}</text>
          </g>
        );
      })}
    </Svg>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const X1 = 60, X2 = 980, Y1 = 125, Y2 = 430;
  const fin = L[5] + 100;
  return (
    <>
      <TrapCard x={X1} y={Y1} start={L[0]} letter="A" value="34">
        <Eq x={X1 + 30} y={Y1 + 95} tex={T`25+9=34`} size={60} start={wf(scene, 0, '25 + 9')} />
        <Label x={X1 + 30} y={Y1 + 195} start={wf(scene, 0, '2 largest')} size={46} color={RED}>3 squares missing</Label>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={L[1]} letter="B" value="39">
        <Eq x={X2 + 30} y={Y1 + 95} tex={T`4+9+25+1=39`} size={60} start={wf(scene, 1, 'forgets')} />
        <Label x={X2 + 30} y={Y1 + 195} start={wf(scene, 1, 'tiny')} size={46} color={RED}>one small 1 forgotten</Label>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={L[2]} letter="D" value="45">
        <Bar x={X1 + 30} y={Y2 + 95} unit={70} segs={[5, 2, 1, 1]} start={wf(scene, 2, '5 + 2')} color={RED} />
        <Label x={X1 + 700} y={Y2 + 96} start={wf(scene, 2, '5 + 2') + 20} size={56} color={RED}>= 9?</Label>
        <Bar x={X1 + 30} y={Y2 + 195} unit={70} segs={[5, 2, 1]} ghost={-1} start={wf(scene, 3, 'only one')} color={OK} />
        <Label x={X1 + 630} y={Y2 + 196} start={wf(scene, 3, 'so it') } size={56} color={OK}>= 8</Label>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={L[4]} letter="E" value="48">
        <Eq x={X2 + 30} y={Y2 + 95} tex={T`8\times6=48`} size={60} start={wf(scene, 4, '8 × 6')} />
        <Label x={X2 + 460} y={Y2 + 105} start={wf(scene, 4, '6 tall')} size={46} color={RED}>6 tall?</Label>
        <Bar x={X2 + 30} y={Y2 + 195} unit={110} segs={[1, 1, 3]} start={wf(scene, 5, '1 + 1')} color={OK} />
        <Label x={X2 + 610} y={Y2 + 196} start={wf(scene, 5, "that's")} size={56} color={OK}>= 5</Label>
      </TrapCard>
      <ChoiceRow x={60} y={768} w={1800} size={48} start={fin} greenAt={fin + 14} reds={[[0, fin], [1, fin], [3, fin], [4, fin]]} gap={16} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig ox={100} oy={235} kf={0.8} from="off2" />
    <Dim x1={100} y1={205} x2={100 + 768} y2={205} label="16" start={wf(scene, 1, '16 wide')} color={GRN} />
    <Chip x={1050} y={240} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={1050} y={350} start={wf(scene, 0, 'mystery')} color={VIO} soft size={50}>smallest sides: ?</Chip>
    <Chip x={1050} y={460} start={at(scene, 1, 0.6)} color={VIO} size={60}>Area = ?</Chip>
    {NOTSCALE(0, 1050, 580)}
  </>
);
const Pause2: SceneComponent = ({ scene }) => <QLayout scene={scene} v pause />;

const VarSol: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const endA = lineEnd(scene, 5);
  const blk = (id: Id, text: string, s: number): Lab => ({ id, text, start: s, color: INK });
  return (
    <>
      <Fig ox={OX} oy={OY} from="off2" to="true" kf0={0.8} kf={1} morph={L[0] + 6}
        labels={[blk('s1', '1', wf(scene, 0, '1 block')), blk('s2', '1', wf(scene, 0, '1 block')), blk('T', '2', wf(scene, 0, ' 2,')), blk('W', '3', wf(scene, 0, ' 3,')), blk('B', '5', wf(scene, 0, 'and 5'))]} />
      <Dim x1={TX(0)} y1={200} x2={TX(5)} y2={200} label="5" start={wf(scene, 1, '5 + 3')} color={GRN} />
      <Dim x1={TX(5)} y1={200} x2={TX(8)} y2={200} label="3" start={wf(scene, 1, '5 + 3') + 10} />
      <Dim x1={TX(8) + 30} y1={TY(5)} x2={TX(8) + 30} y2={TY(0)} label="5" start={wf(scene, 1, '5 blocks tall')} end={wf(scene, 3, 'is 10')} color={GRN} />
      <Dim x1={TX(8) + 30} y1={TY(5)} x2={TX(8) + 30} y2={TY(0)} label="10" start={wf(scene, 3, 'is 10')} color={GRN} />
      <Eq x={1260} y={245} tex={T`5+3=8\text{ blocks}`} size={56} start={wf(scene, 1, '5 + 3')} />
      <Eq x={1260} y={325} tex={T`\text{height }5\text{ blocks}`} size={56} start={wf(scene, 1, 'tall')} />
      <Eq x={1260} y={405} tex={T`8\text{ blocks}=16`} size={56} start={L[2] + 4} />
      <Eq x={1260} y={485} tex={T`1\text{ block}=2`} size={56} start={wf(scene, 2, 'is 2')} color={VIO} />
      <Eq x={1260} y={565} tex={T`\text{height }5\times2=10`} size={56} start={wf(scene, 3, '5 × 2')} />
      <Eq x={1260} y={665} tex={T`16\times10=\,?`} size={72} start={L[4] + 4} end={wf(scene, 5, '160')} />
      <Eq x={1260} y={665} tex={T`16\times10=160`} size={72} start={wf(scene, 5, '160')} color={OK} beat={endA} />
      <Confetti x={1500} y={720} start={endA} seed={9} />
      <Chime start={endA} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Card x={60} y={170} w={1800} h={190} start={6} color={VIO} />
      <Label x={110} y={235} start={6} size={52} color={VIO} weight={900}>1</Label>
      <Label x={200} y={228} start={6} size={58} weight={900}>Start with the squares you know, then add touching sides</Label>
      <Card x={60} y={420} w={1800} h={190} start={L2 + 2} color={GRN} />
      <Label x={110} y={485} start={L2 + 8} size={52} color={GRN} weight={900}>2</Label>
      <Label x={200} y={478} start={L2 + 8} size={58} weight={900}>Add the areas to check your work</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
      {void L3}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the off-scale figure with only the two 1s, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just Two', <span key="t" style={{ color: RED }}>Clues?</span>]}>
    <div style={{ position: 'relative', width: 560, height: 350 }}>
      <Fig ox={0} oy={0} kf={0.58} start={-100} labels={[{ id: 's1', text: '1', start: -100, size: 64 }, { id: 's2', text: '1', start: -100, size: 64 }]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
