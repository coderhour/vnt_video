import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-marching-line-messenger';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const AMB = '#f59e0b';
const AMB_D = '#b45309';
const GROUND = '#b9c0d4';
const VT = 'rgba(123, 97, 255, 0.16)';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when the phrase isn't spoken. */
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
/** Linear map of frame f from [a, b] to [v0, v1], clamped. */
const lin = (f: number, a: number, b: number, v0: number, v1: number) => v0 + (v1 - v0) * Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; w?: number }> = ({ x, y, value, start, w = 300 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 100, width: w, height: 200, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** The empty box before an answer ("70 + 30 = [ ]"), filled by `value` at `start`. */
const Box: React.FC<{ x: number; y: number; start: number; fillAt: number; value: string; w?: number }> = ({ x, y, start, fillAt, value, w = 150 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const filled = f >= fillAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 76, boxSizing: 'border-box', borderRadius: 16, border: `5px ${filled ? 'solid' : 'dashed'} ${filled ? OK : '#9aa3b5'}`, background: filled ? OK : '#fff', color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8), transform: `scale(${filled ? Math.min(1.1, pop(f, fillAt)) : 1})` }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- the moving line ----------
type Sim = { L: number; m: number; r: number };
const S1: Sim = { L: 210, m: 2, r: 5 };
const S2: Sim = { L: 120, m: 1, r: 4 };
const legOne = (s: Sim) => s.L / (s.r - s.m);
const legTwo = (s: Sim) => s.L / (s.r + s.m);
/** Metres on the ground at time T seconds: back of the line, front of the line, messenger. */
const state = (s: Sim, T: number) => {
  const a = legOne(s);
  const t = Math.min(T, a + legTwo(s));
  const msg = t <= a ? s.r * t : s.L + s.m * a - s.r * (t - a);
  return { back: s.m * t, front: s.L + s.m * t, msg };
};

/** Story seconds per frame, the same on every leg, so the speeds on screen keep the ratio the voice says. */
const PACE = 0.5;
/** Story seconds played at frame f when a run of `len` seconds starts at `start`. */
const run = (f: number, start: number, len: number) => lin(f, start, start + len / PACE, 0, len);

const BH = 64; // block height
const X0 = 130;
type GapP = { to: 'front' | 'back'; start: number; end?: number; label?: string; labelAt?: number; labelEnd?: number };
type Mk = { m: number; text: string; at: number; end?: number; color?: string };
const Road: React.FC<{
  y: number; u: number; back: number; front: number; msg?: number | null; gap?: GapP; marks?: Mk[]; dim?: [string, number]; lead?: [string, number]; mlab?: [string, number];
  endArrows?: number; path?: [number, number]; noGuides?: boolean; ground?: [number, number];
}> = ({ y, u, back, front, msg = null, gap, marks = [], dim, lead, mlab, endArrows, path, noGuides, ground = [60, 1860] }) => {
  const f = useCurrentFrame();
  const X = (m: number) => X0 + m * u;
  const lane = y + 92;
  const gy = y + 124;
  const bx = X(back);
  const bw = (front - back) * u;
  const dots = 14;
  const arrow = (x1: number, x2: number, yy: number, col: string, o: number) => {
    const d = x2 > x1 ? 1 : -1;
    return (
      <g opacity={o}>
        <line x1={x1} y1={yy} x2={x2 - d * 6} y2={yy} stroke={col} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${x2},${yy} ${x2 - d * 24},${yy - 15} ${x2 - d * 24},${yy + 15}`} fill={col} />
      </g>
    );
  };
  const gapT = gap ? (gap.to === 'front' ? front : back) : 0;
  const gx1 = msg === null ? 0 : Math.min(X(msg), X(gapT));
  const gx2 = msg === null ? 0 : Math.max(X(msg), X(gapT));
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={ground[0]} y={gy} width={ground[1] - ground[0]} height={8} rx={4} fill={GROUND} />
        {!noGuides && [back, front].map((m, i) => <line key={i} x1={X(m)} y1={y + BH} x2={X(m)} y2={gy} stroke="#9aa3b5" strokeWidth={3} strokeDasharray="8 8" />)}
        {gap && msg !== null && gx2 - gx1 > 2 && (
          <g opacity={ease(f, gap.start, 10) * (gap.end === undefined ? 1 : 1 - ease(f, gap.end - 7, 7))}>
            <rect x={gx1} y={lane - 9} width={gx2 - gx1} height={18} rx={9} fill={AMB} opacity={0.85} />
            <line x1={X(gapT)} y1={lane - 36} x2={X(gapT)} y2={lane + 36} stroke={AMB} strokeWidth={8} strokeLinecap="round" />
          </g>
        )}
        <rect x={bx} y={y} width={Math.max(1, bw)} height={BH} rx={18} fill={VT} stroke={VIO} strokeWidth={6} />
        {Array.from({ length: dots }, (_, i) => (
          <circle key={i} cx={bx + ((i + 0.5) * bw) / dots} cy={y + BH / 2 + Math.sin(f / 3.2 + i * 1.3) * 3} r={14} fill={VIO} />
        ))}
        {path && (
          <>
            {arrow(X(0) + 46, X(210) - 12, lane - 14, GRN, ease(f, path[0], 12))}
            {arrow(X(210) - 12, X(0) + 46, lane + 14, AMB, ease(f, path[1], 12))}
          </>
        )}
        {msg !== null && <circle cx={X(msg)} cy={lane} r={26} fill={GRN} stroke="#fff" strokeWidth={6} />}
        {endArrows !== undefined && [back, front].map((m, i) => (
          <g key={i}>{arrow(X(m) - 70, X(m) - 8, y - 26, VIO, ease(f, endArrows + i * 6, 10))}</g>
        ))}
        {marks.map((k, i) => {
          const o = ease(f, k.at, 8) * (k.end === undefined ? 1 : 1 - ease(f, k.end - 6, 6));
          if (o <= 0.01) return null;
          return <line key={i} x1={X(k.m)} y1={gy - 14} x2={X(k.m)} y2={gy + 18} stroke={k.color ?? INK} strokeWidth={8} strokeLinecap="round" opacity={o} />;
        })}
        {dim && (
          <g opacity={ease(f, dim[1], 10)}>
            <line x1={X(back)} y1={gy + 16} x2={X(front)} y2={gy + 16} stroke="#8a91a0" strokeWidth={5} />
            <line x1={X(back)} y1={gy + 6} x2={X(back)} y2={gy + 26} stroke="#8a91a0" strokeWidth={5} />
            <line x1={X(front)} y1={gy + 6} x2={X(front)} y2={gy + 26} stroke="#8a91a0" strokeWidth={5} />
          </g>
        )}
      </svg>
      {dim && <Label x={(X(back) + X(front)) / 2} y={gy + 22} start={dim[1]} size={50} color="#5b6b8c">{dim[0]}</Label>}
      {lead && <Label x={X(front) + 28} y={y + 2} center={false} start={lead[1]} size={50} color={VIO} weight={900}>{lead[0]}</Label>}
      {mlab && msg !== null && <Label x={Math.max(60, X(msg) - 70)} center={false} y={gy + 22} start={mlab[1]} size={50} color={GRN} weight={900}>{mlab[0]}</Label>}
      {gap?.label && <Label x={(gx1 + gx2) / 2} y={gy + 22} start={gap.labelAt ?? gap.start} end={gap.labelEnd} size={52} color={AMB_D} weight={900}>{gap.label}</Label>}
      {marks.map((k, i) => <Label key={i} x={X(k.m)} y={gy + 22} start={k.at} end={k.end} size={50} color={k.color ?? INK} weight={900}>{k.text}</Label>)}
    </>
  );
};

// ---------- question card and choices ----------
const CH = [60, 70, 84, 100, 140];
/** Highlight that never changes the text's weight or width, so the card doesn't reflow. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>
  );
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 130, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A line of marchers {mk(m1, '210 meters')} long moves forward at {mk(m2, '2 meters per second')}. A messenger starts at the back of the line, {mk(m3, 'runs to the front, and at once runs back to the back')}. The messenger runs at {mk(m4, '5 meters per second')}. All speeds are measured on the ground. {mk(m5, 'How many seconds does the whole trip take?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CH.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const U = 4.1; // px per metre on the long road
const UV = 8; // px per metre for the variant (a shorter line)
const QY = 630; // road top in the question / asked scenes

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = state(S1, f * 0.6);
  const tQ = wf(scene, 0, 'how long');
  return (
    <>
      <Road y={470} u={U} back={st.back} front={st.front} msg={st.msg} noGuides />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, tQ, 10)} transform={`translate(1560 270) scale(${Math.min(1.08, pop(f, tQ))})`}>
          <circle r={130} fill="#fff" stroke={VIO} strokeWidth={14} />
          <rect x={-22} y={-170} width={44} height={26} rx={8} fill={VIO} />
          <text y={10} textAnchor="middle" dominantBaseline="middle" fontSize={170} fontWeight={900} fill={VIO}>?</text>
        </g>
      </svg>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['sixty', 'seventy', 'eighty', 'one hundred', 'one hundred forty'].map((w, i) => wf(scene, 5, w));
  return (
    <>
      <QCard w={1800} m1={wf(scene, 1, 'two hundred ten')} m2={wf(scene, 1, 'two meters')} m3={wf(scene, 2, 'runs to the front')} m4={wf(scene, 3, 'five meters')} m5={wf(scene, 4, 'how many')} />
      <ChoiceRow x={60} y={500} pulses={pulses} />
      <Road y={QY} u={U} back={0} front={210} msg={0} dim={['210 m', wf(scene, 1, 'two hundred ten')]} lead={['2 m/s →', wf(scene, 1, 'two meters')]}
        path={[wf(scene, 2, 'runs to the front'), wf(scene, 2, 'runs back')]} mlab={['5 m/s →', wf(scene, 3, 'five meters')]} />
      <Chip x={1180} y={500} start={wf(scene, 3, 'measured')} color={AMB_D} soft size={48}>speeds on the ground</Chip>
      <Chip x={1450} y={650} start={wf(scene, 4, 'how many')} color={VIO} size={52}>seconds = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={60} y={500} />
    <Chip x={1180} y={500} start={wf(scene, 0, 'back to front')} color={GRN} size={48}>back to front</Chip>
    <Chip x={1180} y={600} start={wf(scene, 0, 'front to back')} color={AMB_D} size={48}>front to back</Chip>
    <Road y={QY + 20} u={U} back={0} front={210} msg={0} endArrows={wf(scene, 1, 'both ends')} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1260} />
    <ChoiceRow x={60} y={580} />
    <Road y={700} u={U} back={0} front={210} msg={0} ground={[60, 1320]} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1, leg 1: watch the gap ----------
const FY = 580; // road top in the solutions
const Forward: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const tEnd = wf(scene, 4, 'seventy');
  const T0 = run(f, L[4], 70);
  const st = state(S1, T0);
  const t5 = wf(scene, 2, 'five meters'), t2 = wf(scene, 2, 'two meters');
  const SC = 80; // px per metre in the one-second picture
  const ax = 1180;
  return (
    <>
      <Road y={FY} u={U} back={st.back} front={st.front} msg={st.msg}
        gap={{ to: 'front', start: wf(scene, 0, 'gap'), label: '210 m', labelAt: wf(scene, 1, 'two hundred ten'), labelEnd: L[4] + 4 }} />
      <Chip x={120} y={150} start={wf(scene, 1, 'front')} end={L[2]} color={VIO} size={50}>first leg: to the front</Chip>
      <Win from={t5 - 8} to={L[4]}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={ax - 40} y={140} width={620} height={330} rx={28} fill="#fff" stroke="#cfd4e2" strokeWidth={5} />
          <g opacity={ease(f, t5, 10)}><rect x={ax} y={240} width={5 * SC * ease(f, t5, 14)} height={26} rx={13} fill={GRN} /></g>
          <g opacity={ease(f, t2, 10)}><rect x={ax} y={330} width={2 * SC * ease(f, t2, 14)} height={26} rx={13} fill={VIO} /></g>
          {f >= wf(scene, 3, 'three') && (
            <g opacity={ease(f, wf(scene, 3, 'three'), 10)}>
              <rect x={ax + 2 * SC} y={330} width={3 * SC} height={26} rx={13} fill={AMB} />
            </g>
          )}
        </svg>
        <Label x={ax - 8} y={150} center={false} start={wf(scene, 2, 'each second')} size={50} color="#5b6b8c">one second</Label>
        <Label x={ax + 5 * SC + 20} y={222} center={false} start={t5} size={52} color={GRN} weight={900}>+5</Label>
        <Label x={ax + 2 * SC + 20} y={312} center={false} start={t2} end={wf(scene, 3, 'three')} size={52} color={VIO} weight={900}>+2</Label>
        <Label x={ax + 2 * SC + 3 * SC / 2} y={366} start={wf(scene, 3, 'three')} size={52} color={AMB_D} weight={900}>3</Label>
      </Win>
      <EqSplit x={120} y={250} parts={[[T`5 - 2 =`, wf(scene, 3, 'five minus two')], [T`3`, wf(scene, 3, 'three')]]} size={68} />
      <EqSplit x={120} y={340} parts={[[T`210 \div 3 =`, wf(scene, 4, 'two hundred ten')], [T`70`, tEnd]]} size={68} lastColor={OK} />
      <Chip x={1180} y={150} start={wf(scene, 4, 'seventy', 0, 0, 1)} color={OK} size={52}>leg 1: 70 s</Chip>
    </>
  );
};

// ---------- solution 1, leg 2 and the sum ----------
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const tEnd = wf(scene, 3, 'thirty');
  const tGo = wf(scene, 3, 'thirty', 0, 0, 1) - 30 / PACE; // reaches the back as "thirty seconds" is said
  const T0 = 70 + run(f, tGo, 30);
  const st = state(S1, T0);
  const end = lineEnd(scene, 5);
  return (
    <>
      <Road y={FY} u={U} back={st.back} front={st.front} msg={st.msg}
        gap={{ to: 'back', start: 0, label: '210 m', labelAt: wf(scene, 0, 'two hundred ten'), labelEnd: tGo + 4 }} />
      <Win from={wf(scene, 1, 'toward')} to={tGo}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <g transform={`translate(${130 + st.back * U} ${FY - 26})`}>
            <line x1={-70} y1={0} x2={-8} y2={0} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
            <polygon points="0,0 -24,-15 -24,15" fill={VIO} />
          </g>
        </svg>
      </Win>
      <Chip x={1180} y={150} start={-40} color={OK} size={52}>leg 1: 70 s</Chip>
      <Chip x={1180} y={255} start={wf(scene, 3, 'thirty', 0, 0, 1)} color={OK} size={52}>leg 2: 30 s</Chip>
      <EqSplit x={120} y={150} parts={[[T`5`, wf(scene, 2, 'five')], [T`+\;2 =`, wf(scene, 2, 'two')], [T`7`, wf(scene, 2, 'seven')]]} size={68} />
      <EqSplit x={120} y={240} parts={[[T`210 \div 7 =`, wf(scene, 3, 'two hundred ten')], [T`30`, tEnd]]} size={68} lastColor={OK} />
      <EqSplit x={120} y={330} parts={[[T`70 + 30 =`, wf(scene, 4, 'seventy')]]} size={68} />
      <Box x={490} y={338} start={wf(scene, 4, 'makes')} fillAt={wf(scene, 5, 'one hundred')} value="100" />
      <Win from={L[5] - 6}><ChoiceRow x={120} y={450} greenAt={wf(scene, 5, 'choice d')} /></Win>
      <Confetti x={1500} y={330} start={wf(scene, 5, 'one hundred')} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: mark the ground ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const tMeet = wf(scene, 2, 'seventy');
  const t70 = run(f, tMeet - 70 / PACE, 70);
  const t200 = wf(scene, 6, 'two hundred');
  const st = state(S1, t70 + run(f, t200 - 30 / PACE, 30));
  const marks: Mk[] = [
    { m: 0, text: '0', at: wf(scene, 0, 'zero') },
    { m: 210, text: '210', at: wf(scene, 1, 'two hundred ten'), end: t200 - 2, color: VIO },
    { m: 350, text: '350', at: wf(scene, 3, 'three hundred fifty'), color: GRN },
    { m: 140, text: '140', at: wf(scene, 3, 'one hundred forty'), color: VIO },
    { m: 200, text: '200', at: t200, color: OK },
  ];
  const R = 75;
  const y0 = 140;
  return (
    <>
      <Road y={620} u={U} back={st.back} front={st.front} msg={st.msg} marks={marks} />
      <EqSplit x={120} y={y0} end={L[4]} parts={[[T`\text{messenger: } 5t`, wf(scene, 1, 'five t')]]} size={60} color={GRN} />
      <EqSplit x={120} y={y0 + R} end={L[4]} parts={[[T`\text{front: } 210`, wf(scene, 1, 'two hundred ten')], [T`+\;2t`, wf(scene, 1, 'plus')]]} size={60} color={VIO} />
      <EqSplit x={120} y={y0 + 2 * R} end={L[4]} parts={[[T`5t = 210 + 2t`, wf(scene, 2, 'equal')]]} size={60} />
      <EqSplit x={120} y={y0 + 3 * R} end={L[4]} parts={[[T`3t = 210`, wf(scene, 2, 'three t')]]} size={60} />
      <EqSplit x={120} y={y0 + 4 * R} end={L[4]} parts={[[T`t = 70`, tMeet]]} size={60} lastColor={OK} />
      <EqSplit x={1050} y={y0} end={L[7]} parts={[[T`5 \times 70 =`, wf(scene, 3, 'five times')], [T`350`, wf(scene, 3, 'three hundred fifty')]]} size={60} color={GRN} />
      <EqSplit x={1050} y={y0 + R} end={L[7]} parts={[[T`2 \times 70 =`, wf(scene, 3, 'two times')], [T`140`, wf(scene, 3, 'one hundred forty')]]} size={60} color={VIO} />
      <EqSplit x={120} y={y0} parts={[[T`\text{messenger: } 350`, wf(scene, 4, 'three hundred fifty')], [T`-\;5n`, wf(scene, 4, 'minus')]]} size={60} color={GRN} />
      <EqSplit x={120} y={y0 + R} parts={[[T`\text{back: } 140`, wf(scene, 5, 'one hundred forty')], [T`+\;2n`, wf(scene, 5, 'plus')]]} size={60} color={VIO} />
      <EqSplit x={120} y={y0 + 2 * R} parts={[[T`350 - 5n = 140 + 2n`, wf(scene, 5, 'equal')]]} size={60} />
      <EqSplit x={120} y={y0 + 3 * R} parts={[[T`7n = 210`, wf(scene, 5, 'seven n')]]} size={60} />
      <Label x={480} y={y0 + 3 * R + 12} center={false} start={wf(scene, 5, 'seven n')} size={48} color="#5b6b8c">add 5n, take away 140</Label>
      <EqSplit x={120} y={y0 + 4 * R} parts={[[T`n = 30`, wf(scene, 6, 'thirty')]]} size={60} lastColor={OK} />
      <EqSplit x={120} y={y0 + 5 * R} parts={[[T`70 + 30 =`, wf(scene, 6, 'seventy')], [T`100`, wf(scene, 6, 'one hundred')]]} size={60} lastColor={OK} />
      <Chip x={1050} y={150} start={wf(scene, 7, 'when would')} color={VIO} size={52}>when to use it</Chip>
      <Chip x={1050} y={250} start={wf(scene, 7, 'where they meet')} color={GRN} size={52}>where they meet</Chip>
    </>
  );
};

// ---------- traps ----------
const Strike: React.FC<{ x: number; y: number; start: number; strikeAt?: number; color?: string; children: React.ReactNode; size?: number; end?: number }> = ({ x, y, start, strikeAt = INF, color = INK, children, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const struck = f >= strikeAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color: struck ? RED : color, opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', gap: 16 }}>
      <span style={{ textDecoration: struck ? 'line-through' : 'none', textDecorationThickness: 7 }}>{children}</span>
      {struck && <span style={{ transform: `scale(${Math.min(1.1, pop(f, strikeAt))})` }}>✗</span>}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const chip = (letter: string, v: number, a: number, b: number, e: number) => (
    <>
      <Chip x={120} y={140} start={a} end={e} color={RED} size={60}>{letter}</Chip>
      <Chip x={250} y={140} start={b} end={e} color={RED} size={60}>{v}</Chip>
    </>
  );
  const road = (st: { back: number; front: number; msg: number }, gap?: GapP) => <Road y={590} u={U} back={st.back} front={st.front} msg={st.msg} gap={gap} ground={[100, 1830]} />;
  return (
    <>
      <Card x={60} y={110} w={1800} h={650} start={0} />
      <Win to={L[2]}>{road(state(S1, run(f, wf(scene, 1, 'front is'), 40)), { to: 'front', start: L[1] })}</Win>
      <Win from={L[2]} to={L[3]}>{road(state(S1, 70))}</Win>
      <Win from={L[3]} to={L[4]}>{road({ back: 0, front: 210, msg: 210 - 5 * Math.abs(42 - run(f, L[3] + 20, 84)) })}</Win>
      <Win from={L[4]}>{road(state(S1, 70 + run(f, wf(scene, 4, 'quicker'), 30)), { to: 'back', start: wf(scene, 4, 'trip back') })}</Win>
      {chip('A', 60, wf(scene, 0, 'choice a'), wf(scene, 0, 'sixty'), L[2])}
      <Strike x={150} y={290} start={wf(scene, 0, 'seven')} strikeAt={wf(scene, 1, 'forward')} color={INK} end={L[2]}>leg 1: gap shrinks by 7</Strike>
      <Strike x={150} y={380} start={wf(scene, 0, 'both legs')} color={INK} end={L[2]}>leg 2: gap shrinks by 7</Strike>
      <EqSplit x={150} y={470} end={L[2]} parts={[[T`30 + 30 = 60`, wf(scene, 0, 'thirty')]]} size={64} />
      <Label x={900} y={294} center={false} start={wf(scene, 1, 'front is moving')} end={L[2]} size={52} color={RED}>the front moves away</Label>

      {chip('B', 70, wf(scene, 2, 'choice b'), wf(scene, 2, 'seventy'), L[3])}
      <Chip x={150} y={300} start={wf(scene, 2, 'trip to the front')} end={L[3]} color={VIO} size={52}>leg 1: 70 s</Chip>
      <Chip x={150} y={400} start={wf(scene, 2, 'still has')} end={L[3]} color={RED} soft size={52}>leg 2: missing!</Chip>

      {chip('C', 84, wf(scene, 3, 'choice c'), wf(scene, 3, 'eighty'), L[4])}
      <Chip x={150} y={290} start={wf(scene, 3, 'stood still')} end={L[4]} color={AMB_D} soft size={52}>the line stands still</Chip>
      <EqSplit x={150} y={390} end={L[4]} parts={[[T`2 \times 210 = 420`, wf(scene, 3, 'four hundred twenty')]]} size={64} />
      <EqSplit x={150} y={480} end={L[4]} parts={[[T`420 \div 5 = 84`, wf(scene, 3, 'divided')]]} size={64} />

      {chip('E', 140, wf(scene, 4, 'choice e'), wf(scene, 4, 'one hundred forty'), INF)}
      <Strike x={150} y={290} start={wf(scene, 4, 'doubles')} color={INK}>leg 1: 70 s</Strike>
      <Strike x={150} y={380} start={wf(scene, 4, 'doubles')} strikeAt={wf(scene, 4, 'quicker')} color={INK}>leg 2: 70 s</Strike>
      <Chip x={150} y={480} start={wf(scene, 4, 'comes')} color={OK} soft size={52}>the back comes to meet it</Chip>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[] }> = ({ x, y, w, sz = 48, m = [INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.38, ...fadeUp(f, 0, 8) }}>
      A line of marchers {mk(m[0], '120 meters')} long moves forward at {mk(m[1], '1 meter per second')}. A messenger runs at {mk(m[2], '4 meters per second')} from the back to the front, and at once back to the back. How many seconds does the whole trip take?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VQ x={60} y={250} w={1800} m={[wf(scene, 0, 'one hundred twenty'), wf(scene, 0, 'one meter'), wf(scene, 1, 'four meters')]} />
    <Road y={600} u={UV} back={0} front={120} msg={0} dim={['120 m', wf(scene, 0, 'one hundred twenty')]} lead={['1 m/s →', wf(scene, 0, 'one meter')]} mlab={['4 m/s →', wf(scene, 1, 'four meters')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VQ x={60} y={240} w={1260} />
    <Road y={640} u={UV} back={0} front={120} msg={0} ground={[60, 1320]} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end = lineEnd(scene, 4);
  const t40 = wf(scene, 1, 'forty');
  const t24 = wf(scene, 2, 'twenty');
  const st = state(S2, run(f, L[1], 40) + run(f, t24 - 24 / PACE, 24));
  return (
    <>
      <Road y={600} u={UV} back={st.back} front={st.front} msg={st.msg} gap={{ to: f < L[2] ? 'front' : 'back', start: 0, label: '120 m', labelAt: 0, labelEnd: L[1] + 4 }} />
      <EqSplit x={120} y={150} parts={[[T`4 - 1 =`, wf(scene, 0, 'four minus one')], [T`3`, wf(scene, 0, 'three')]]} size={64} />
      <EqSplit x={120} y={235} parts={[[T`120 \div 3 =`, wf(scene, 1, 'one hundred twenty')], [T`40`, t40]]} size={64} lastColor={OK} />
      <EqSplit x={120} y={320} parts={[[T`4 + 1 =`, wf(scene, 2, 'four plus one')], [T`5`, wf(scene, 2, 'five')]]} size={64} />
      <EqSplit x={120} y={405} parts={[[T`120 \div 5 =`, wf(scene, 2, 'that takes')], [T`24`, t24]]} size={64} lastColor={OK} />
      <EqSplit x={120} y={490} parts={[[T`40 + 24 =`, wf(scene, 3, 'forty')]]} size={64} />
      <Box x={470} y={496} start={wf(scene, 3, 'makes')} fillAt={wf(scene, 4, 'sixty')} value="64" w={130} />
      <Badge x={1500} y={300} value="64" start={wf(scene, 4, 'sixty')} w={330} />
      <Confetti x={1500} y={300} start={wf(scene, 4, 'sixty')} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Mini: React.FC<{ x: number; start: number; label: string; color: string; head: boolean }> = ({ x, start, label, color, head }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const dot = (cx: number, c: string) => <circle cx={cx} cy={150} r={32} fill={c} stroke="#fff" strokeWidth={6} />;
  const arr = (x1: number, x2: number, c: string) => {
    const d = x2 > x1 ? 1 : -1;
    return (
      <g>
        <line x1={x1} y1={150} x2={x2 - d * 6} y2={150} stroke={c} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${x2},150 ${x2 - d * 26},135 ${x2 - d * 26},165`} fill={c} />
      </g>
    );
  };
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 800, height: 360, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <svg width={788} height={250} viewBox="0 0 788 250">
        {head ? <>{dot(130, GRN)}{dot(658, VIO)}{arr(190, 340, GRN)}{arr(598, 448, VIO)}</> : <>{dot(130, GRN)}{dot(400, VIO)}{arr(190, 330, GRN)}{arr(460, 520, VIO)}</>}
      </svg>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', fontSize: 58, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Mini x={100} start={wf(scene, 0, 'chases')} label="chase: subtract" color={GRN} head={false} />
    <Mini x={1020} start={wf(scene, 0, 'head on')} label="head on: add" color={VIO} head />
    <Chip x={100} y={600} start={wf(scene, 1, 'each leg')} color={GRN} size={54}>leg 1: 5 − 2</Chip>
    <Chip x={1020} y={600} start={wf(scene, 1, 'each leg', 0, 12)} color={VIO} size={54}>leg 2: 5 + 2</Chip>
    <SignOff start={at(scene, 2, 0.45)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-forward': Forward,
  'sol1-back': Back,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the marching line, the messenger behind it and a there-and-back arrow. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How many</span>, <span key="b" style={{ color: RED }}>seconds?</span>]}>
    <svg viewBox="0 0 680 520" style={{ width: '100%', height: '100%' }}>
      <rect x={40} y={170} width={460} height={110} rx={30} fill={VT} stroke={VIO} strokeWidth={10} />
      {Array.from({ length: 7 }, (_, i) => <circle key={i} cx={85 + i * 62} cy={225} r={22} fill={VIO} />)}
      <rect x={20} y={378} width={640} height={12} rx={6} fill={GROUND} />
      <circle cx={70} cy={334} r={42} fill={GRN} stroke="#fff" strokeWidth={9} />
      <path d="M130 120 C 240 40 400 40 520 120" fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" />
      <polygon points="548,136 500,92 490,150" fill={GRN} />
      <path d="M560 440 C 460 520 280 520 170 440" fill="none" stroke={AMB} strokeWidth={16} strokeLinecap="round" />
      <polygon points="142,424 200,418 176,468" fill={AMB} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
