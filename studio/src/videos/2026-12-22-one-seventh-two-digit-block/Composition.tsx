import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-one-seventh-two-digit-block';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 2-digit block
const OK = C.green;
const VIO = C.violet; // 1-digit block
const AMB = C.amber;
const RED = C.red;
const MUTE = '#8d9ab3'; // any other length

/** Frame (scene-relative) near where `phrase` is spoken in line i. */
const cue = (s: Scene, i: number, phrase: string, nth = 0) => {
  const t = s.lines[i].caption.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) {
    idx = t.indexOf(phrase.toLowerCase(), idx + 1);
    if (idx < 0) throw new Error(`"${phrase}" #${nth} not in ${s.id}:${i}`);
  }
  return at(s, i, Math.min(0.9, (idx / t.length) * 0.9 + 0.02));
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; faint?: boolean; pulse?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, faint = false, pulse = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start)) * (pulse ? 1 + 0.07 * Math.sin((f - start) / 5) : 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (faint ? 0.4 : 1), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = '#cfd4e2' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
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

/** Red strike line across a rectangle. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; color?: string; h?: number }> = ({ x, y, w, start, color = RED, h = 10 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, borderRadius: h / 2, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};
const XMark: React.FC<{ x: number; y: number; start: number; color?: string; ok?: boolean }> = ({ x, y, start, color, ok = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = color ?? (ok ? OK : RED);
  const p = Math.min(1, pop(f, start));
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '50% 50%' }} width={64} height={64} viewBox="0 0 64 64">
      {ok ? <path d="M 8 34 L 25 52 L 56 12" stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M 10 10 L 54 54 M 54 10 L 10 54" stroke={col} strokeWidth={10} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------- digit strips ----------
type Blk = { s: number; len: number; color: string; at: number; label?: string };
const Strip: React.FC<{
  x: number; y: number; prefix: string; pw: number; digits: string; start: number; blocks?: Blk[]; cell?: number; end?: number; dots?: boolean; sub?: string; shows?: number[];
}> = ({ x, y, prefix, pw, digits, start, blocks = [], cell = 56, end = INF, dots = true, sub, shows }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const x0 = x + pw;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y + 2, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: '68px' }}>{prefix}</div>
      {digits.split('').map((d, i) => {
        const b = blocks.find((k) => i >= k.s && i < k.s + k.len && f >= k.at);
        const shown = !shows || f >= shows[i];
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * cell, top: y, width: cell - 4, height: 68, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${b ? b.color : '#d5d9e6'}`, background: b ? `${b.color}24` : '#fff', color: C.ink, fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: shown ? 1 : 0.45 }}>{shown ? d : ''}</div>
        );
      })}
      {dots && <div style={{ position: 'absolute', left: x0 + digits.length * cell + 4, top: y + 2, fontSize: 52, fontWeight: 900, lineHeight: '68px', whiteSpace: 'nowrap' }}>…{sub && <span style={{ fontSize: 40, verticalAlign: 'sub' }}>{sub}</span>}</div>}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {blocks.map((b, k) => {
          const p = ease(f, b.at + 4, 12);
          if (p <= 0) return null;
          const xa = x0 + b.s * cell;
          const xb = x0 + (b.s + b.len) * cell - 4;
          const yy = y + 80;
          return <path key={k} d={`M ${xa} ${yy} v 12 H ${xb} v -12 M ${(xa + xb) / 2} ${yy + 12} v 10`} stroke={b.color} strokeWidth={6} fill="none" strokeLinecap="round" opacity={p} />;
        })}
      </svg>
      {blocks.map((b, k) =>
        b.label ? (
          <div key={k} style={{ position: 'absolute', left: x0 + (b.s + b.len / 2) * cell - 2, top: y + 100, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 900, color: b.color, whiteSpace: 'nowrap', opacity: ease(f, b.at + 8, 10) }}>{b.label}</div>
        ) : null,
      )}
    </div>
  );
};

// ---------- tile lists (traps) ----------
const ListRow: React.FC<{ x: number; y: number; items: number[]; color: string; start: number; end?: number; dim?: { i: number; at: number; back?: number; label?: string }; ghost?: { text: string; at: number }; count?: string }> = ({
  x, y, items, color, start, end = INF, dim, ghost, count,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const W = 128;
  const PITCH = 142;
  return (
    <div style={{ opacity: o }}>
      {items.map((n, i) => {
        const dimmed = dim && i === dim.i && f >= dim.at && !(dim.back !== undefined && f >= dim.back);
        const back = dim && i === dim.i && dim.back !== undefined && f >= dim.back;
        return (
          <div key={n} style={{ position: 'absolute', left: x + i * PITCH, top: y, width: W, height: 74, boxSizing: 'border-box', borderRadius: 16, border: `${back ? 6 : 4}px ${dimmed ? 'dashed' : 'solid'} ${dimmed ? '#c3c8d6' : color}`, background: dimmed ? '#f3f4f8' : `${color}22`, color: dimmed ? '#b4bacb' : color, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: back ? `scale(${Math.min(1.12, pop(f, dim!.back!))})` : undefined }}>{n}</div>
        );
      })}
      {dim?.label && f >= dim.at && !(dim.back !== undefined && f >= dim.back) && (
        <div style={{ position: 'absolute', left: x + dim.i * PITCH - 20, top: y + 78, fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{dim.label}</div>
      )}
      {dim && dim.back !== undefined && f >= dim.back && <XMark x={x + dim.i * PITCH + W - 26} y={y - 34} start={dim.back} ok />}
      {ghost && f >= ghost.at && (
        <div style={{ position: 'absolute', left: x + items.length * PITCH, top: y, width: W, height: 74, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${RED}`, color: RED, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, ghost.at, 8) }}>{ghost.text}</div>
      )}
      {count && <div style={{ position: 'absolute', left: x + (items.length + (ghost ? 1 : 0)) * PITCH + 14, top: y + 4, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{count}</div>}
    </div>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 56, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      For how many bases {mk(m1, <><Tex tex="b" size={sz} /> from 2 to 50</>)} is {mk(m2, <><Tex tex={T`\dfrac{1}{7}`} size={sz} />, written in base <Tex tex="b" size={sz} /></>)}, a repeating number whose repeating block is {mk(m3, 'exactly two digits')} long?
    </div>
  );
};
const OPTS: [string, string][] = [['A', '6'], ['B', '7'], ['C', '8'], ['D', '13'], ['E', '14']];
const Choice: React.FC<{ x: number; y: number; l: string; v: string; start: number; size?: number; greenAt?: number }> = ({ x, y, l, v, start, size = 60, greenAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const green = f >= greenAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.1, pop(f, greenAt)) : 1})`, ...(green ? {} : fadeUp(f, start, 8)) }}>
      {l} {v}{green ? ' ✓' : ''}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; gap?: number; starts?: number[] }> = ({ x, y, size = 60, gap = 300, starts = [0, 0, 0, 0, 0] }) => (
  <>
    {OPTS.map(([l, v], i) => <Choice key={l} x={x + i * gap} y={y} l={l} v={v} start={starts[i]} size={size} />)}
  </>
);

// ---------- intro ----------
const Hand: React.FC = () => {
  const angs = [-58, -35, -12, 12, 35, 58];
  const lens = [150, 195, 225, 225, 195, 150];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {angs.map((a, i) => (
        <g key={i} transform={`translate(360,470) rotate(${a})`}>
          <rect x={-30} y={-lens[i] - 90} width={60} height={lens[i] + 90} rx={30} fill="#8ee3b0" stroke="#2fa56f" strokeWidth={6} />
          <circle cx={0} cy={-lens[i] - 52} r={12} fill="#c9f5de" />
        </g>
      ))}
      <ellipse cx={360} cy={485} rx={150} ry={110} fill="#8ee3b0" stroke="#2fa56f" strokeWidth={6} />
      <ellipse cx={360} cy={470} rx={95} ry={60} fill="#a7edc6" />
    </svg>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const f0 = at(scene, 0, 0.98);
  const pairs = [cue(scene, 0, 'zero five'), cue(scene, 0, 'zero five', 1), cue(scene, 0, 'forever'), f0 + 12];
  const faint: [number, number, string][] = [[1120, 170, 'base 2'], [1480, 215, 'base 10'], [1240, 430, 'base 17'], [1540, 440, 'base 33'], [1330, 560, 'base 50']];
  return (
    <>
      <Hand />
      <Chip x={620} y={330} start={0} color={GRN} size={60}>base 6</Chip>
      <Strip x={100} y={690} prefix="1/7 = 0." pw={330} digits="05050505" start={0} cell={92} sub="6"
        blocks={pairs.map((a, k) => ({ s: k * 2, len: 2, color: GRN, at: a }))} />
      <Chip x={900} y={330} start={L1} color={VIO} size={64} pulse>?</Chip>
      {faint.map(([x, y, t], i) => <Chip key={t} x={x} y={y} start={L1 + 6 + i * 5} color={MUTE} soft faint size={52}>{t}</Chip>)}
    </>
  );
};

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} />
    <ChoiceRow x={100} y={600} gap={340} starts={[0, 1, 2, 3, 4].map((k) => at(scene, 1, 0.1) + k * 6)} />
  </>
);

const MiniRow: React.FC<{ y: number; digits: string; len: number; color: string; start: number; bad?: boolean; mark: number }> = ({ y, digits, len, color, start, bad = false, mark }) => (
  <>
    <Strip x={100} y={y} prefix="0." pw={80} digits={digits} start={start} cell={64} dots sub=""
      blocks={Array.from({ length: Math.floor(digits.length / len) }, (_, k) => ({ s: k * len, len, color, at: start + 6 + k * 3 }))} />
    {bad && <Strike x={96} y={y + 30} w={80 + digits.length * 64 + 70} start={mark} />}
    <XMark x={760 + (digits.length > 5 ? 0 : 0)} y={y + 2} start={mark} ok={!bad} />
  </>
);
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={46} m1={at(scene, 0, 0.3)} m2={at(scene, 0, 0.62)} m3={cue(scene, 1, 'exactly two digits')} />
    <MiniRow y={420} digits="3333" len={1} color={VIO} start={cue(scene, 1, 'not one')} bad mark={cue(scene, 1, 'not one') + 20} />
    <MiniRow y={540} digits="0505" len={2} color={GRN} start={cue(scene, 1, 'exactly two digits')} mark={cue(scene, 1, 'exactly two digits') + 24} />
    <MiniRow y={660} digits="142857" len={6} color={MUTE} start={cue(scene, 1, 'not six')} bad mark={cue(scene, 1, 'not six') + 20} />
    <Label x={880} y={430} start={cue(scene, 1, 'not one')} size={48} color={VIO}>1-digit block</Label>
    <Label x={880} y={550} start={cue(scene, 1, 'exactly two digits')} size={48} color={GRN}>2-digit block</Label>
    <Label x={880} y={670} start={cue(scene, 1, 'not six')} size={48} color={MUTE}>6-digit block</Label>
    <Eq x={1260} y={560} start={at(scene, 2)} tex={T`\dfrac{1}{7} = 0.\overline{142857}_{10}`} size={60} />
    <Chip x={1310} y={730} start={cue(scene, 2, 'one four two')} color={MUTE} soft size={48}>base 10</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={50} />
    <ChoiceRow x={60} y={620} size={50} gap={250} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- sol1-trick ----------
const TailRow: React.FC<{ y: number; label: string; int: string; start: number; strike?: number }> = ({ y, label, int, start, strike = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const cell = 64;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 120, width: 420, top: y + 2, textAlign: 'right', whiteSpace: 'nowrap' }}><Tex tex={label} size={64} /></div>
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 580 + i * 56, top: y, width: 56, height: 68, fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{int.padStart(2, ' ')[i]}</div>
      ))}
      <div style={{ position: 'absolute', left: 694, top: y, width: 28, height: 68, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>.</div>
      {'121212'.split('').map((d, i) => (
        <div key={i} style={{ position: 'absolute', left: 730 + i * cell, top: y, width: cell - 4, height: 68, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${GRN}`, background: `${GRN}24`, fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: f >= strike ? 0.55 : 1 }}>{d}</div>
      ))}
      <div style={{ position: 'absolute', left: 730 + 6 * cell + 6, top: y + 2, fontSize: 52, fontWeight: 900, lineHeight: '68px' }}>…</div>
      {f >= strike && <Strike x={722} y={y + 30} w={6 * cell + 70} start={strike} />}
    </div>
  );
};
const SolTrick: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={140} y={160} start={0} tex={T`0.\overline{12}_{10} = \dfrac{12}{99}`} size={80} />
        <Strip x={1000} y={185} prefix="0." pw={70} digits="121212" start={at(scene, 0, 0.25)} cell={64} sub="10" blocks={[0, 2, 4].map((s, k) => ({ s, len: 2, color: GRN, at: at(scene, 0, 0.3 + k * 0.1) }))} />
        <TailRow y={360} label="x =" int="0" start={cue(scene, 1, 'call the number')} strike={L2 + 6} />
        <TailRow y={460} label="100x =" int="12" start={cue(scene, 1, 'one hundred x')} strike={L2 + 6} />
        <div style={{ position: 'absolute', left: 240, top: 555, width: 1040 * ease(useCurrentFrame(), L2, 14), height: 6, borderRadius: 3, background: C.ink }} />
        <Eq x={240} y={570} start={L2 + 4} tex={T`100x - x`} size={52} color={C.muted} />
        <Eq x={620} y={570} start={cue(scene, 2, 'ninety-nine x')} tex={T`99x = 12`} size={80} />
      </Win>
      <Eq x={960} y={190} start={L3} tex={T`99 = 10^2 - 1`} size={100} center />
      <Eq x={960} y={520} start={at(scene, 3, 0.55)} tex={T`b^2 - 1`} size={130} center color={GRN} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <ArrowD x={960} y1={340} y2={500} start={at(scene, 3, 0.5)} color={GRN} />
      </svg>
    </>
  );
};
const ArrowD: React.FC<{ x: number; y1: number; y2: number; start: number; color: string }> = ({ x, y1, y2, start, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <g opacity={p} stroke={color} fill={color}>
      <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1 - 18) * p} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`${x},${y2} ${x - 26},${y2 - 36} ${x + 26},${y2 - 36}`} />
    </g>
  );
};

// ---------- sol1-base ----------
const SolBase: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  return (
    <>
      <Eq x={100} y={150} start={0} tex={T`\dfrac{1}{7} = \dfrac{\text{whole number}}{b^2 - 1}`} size={70} />
      <Card x={100} y={335} w={560} h={135} start={L1} color={GRN} />
      <Eq x={380} y={355} start={L1 + 4} tex={T`7 \mid b^2 - 1`} size={80} center color={GRN} />
      <Label x={380} y={485} start={L1 + 14} size={48} color={C.muted} center>7 divides b² − 1</Label>
      <Eq x={100} y={545} start={L2} tex={T`6^2 - 1 = 35 = 7 \times 5`} size={68} />
      <Eq x={100} y={640} start={L3} tex={T`\dfrac{1}{7} = \dfrac{5}{35} = 0.\overline{05}_6`} size={60} />
      <Strip x={1000} y={660} prefix="0." pw={80} digits="0505" start={L3} cell={84} sub="6"
        blocks={[{ s: 0, len: 2, color: GRN, at: at(scene, 3, 0.7), label: '05' }, { s: 2, len: 2, color: GRN, at: at(scene, 3, 0.85) }]} />
    </>
  );
};

// ---------- sol1-one ----------
const SolOne: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  return (
    <>
      <Win from={0} to={L3}>
        <Strip x={140} y={170} prefix="0." pw={80} digits="3333" start={0} cell={72} sub="10" blocks={[0, 1, 2, 3].map((s, k) => ({ s, len: 1, color: VIO, at: at(scene, 0, 0.3 + k * 0.12) }))} />
        <Chip x={900} y={180} start={at(scene, 0, 0.45)} color={VIO} size={52}>1-digit block</Chip>
        <Eq x={140} y={340} start={L1} tex={T`0.\overline{3}_{10} = \dfrac{3}{9}`} size={80} />
        <Eq x={900} y={355} start={cue(scene, 1, 'nine is ten')} tex={T`9 = 10 - 1`} size={72} />
        <Card x={140} y={560} w={1060} h={140} start={L2} color={VIO} />
        <Eq x={190} y={582} start={L2 + 4} tex={T`7 \mid b - 1`} size={76} color={VIO} />
        <Eq x={620} y={582} start={L2 + 10} tex={T`\Rightarrow`} size={76} />
        <Chip x={780} y={585} start={L2 + 14} color={VIO} size={52}>1-digit block</Chip>
      </Win>
      <Card x={300} y={190} w={1320} h={470} start={L3} color={C.ink} />
      <Eq x={400} y={240} start={L3 + 4} tex={T`7 \mid b^2 - 1`} size={90} color={GRN} />
      <XMark x={1260} y={252} start={at(scene, 3, 0.35)} ok />
      <Chip x={380} y={440} start={at(scene, 3, 0.55)} color={RED} size={56}>NOT</Chip>
      <Eq x={640} y={440} start={at(scene, 3, 0.55)} tex={T`7 \nmid b - 1`} size={90} color={RED} />
    </>
  );
};

// ---------- sol1-factor ----------
const FBox: React.FC<{ x: number; y: number; w: number; h: number; tex: string; start: number; color?: string; strikeAt?: number; glowAt?: number }> = ({ x, y, w, h, tex, start, color = '#aab2c8', strikeAt = INF, glowAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const glow = f >= glowAt;
  const struck = f >= strikeAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${glow ? GRN : struck ? RED : color}`, background: glow ? `${GRN}22` : '#fff', boxShadow: glow ? `0 0 34px ${GRN}99` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (struck ? 0.6 : 1), transform: `scale(${glow ? 1.06 : Math.min(1.05, pop(f, start))})` }}>
      <Tex tex={tex} size={80} />
    </div>
  );
};
const SolFactor: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const s = cue(scene, 2, "can't");
  const g = cue(scene, 2, 'seven divides b plus');
  return (
    <>
      <Eq x={100} y={215} start={0} tex={T`b^2 - 1 =`} size={80} />
      <FBox x={470} y={185} w={330} h={130} tex={T`(b - 1)`} start={at(scene, 0, 0.45)} strikeAt={s} />
      <FBox x={900} y={185} w={330} h={130} tex={T`(b + 1)`} start={at(scene, 0, 0.7)} glowAt={g} />
      <Arrow x1={940} y1={462} x2={650} y2={335} start={L1 + 12} color={VIO} />
      <Arrow x1={1020} y1={462} x2={1065} y2={335} start={L1 + 16} color={VIO} />
      <Chip x={980} y={470} start={L1} color={VIO} size={60} center>7 is prime</Chip>
      <Strike x={480} y={240} w={310} start={s} />
      <Eq x={960} y={620} start={g} tex={T`7 \mid b + 1`} size={120} center color={GRN} />
    </>
  );
};

// ---------- number lines ----------
const NL_X0 = 100;
const Dot: React.FC<{ x: number; y: number; start: number; color: string; ghost?: boolean; r?: number }> = ({ x, y, start, color, ghost = false, r = 17 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.15, pop(f, start));
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: ghost ? '#fff' : color, border: ghost ? `5px dashed ${color}` : 'none', transform: `scale(${p})`, boxShadow: ghost ? undefined : '0 3px 8px rgba(30,40,80,0.25)' }} />;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string }> = ({ x1, y1, x2, y2, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const ex = x1 + dx * p;
  const ey = y1 + dy * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={p}>
      <line x1={x1} y1={y1} x2={ex - ux * 14} y2={ey - uy * 14} stroke={color} strokeWidth={6} strokeLinecap="round" />
      <polygon points={`${ex},${ey} ${ex - ux * 26 - uy * 12},${ey - uy * 26 + ux * 12} ${ex - ux * 26 + uy * 12},${ey - uy * 26 - ux * 12}`} fill={color} />
    </svg>
  );
};
/** Line 0..max with a tick label every `step`, to scale (S px per unit). */
const NumLine: React.FC<{ y: number; S: number; max: number; step: number; wall: number; start: number; labelDy?: number }> = ({ y, S, max, step, wall, start, labelDy = 28 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const ticks: number[] = [];
  for (let n = 0; n <= max; n += step) ticks.push(n);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: NL_X0, top: y - 3, width: wall * S + 150, height: 6, background: '#b9c0d3', borderRadius: 3 }} />
      {ticks.map((n) => (
        <div key={n}>
          <div style={{ position: 'absolute', left: NL_X0 + n * S - 2, top: y - 12, width: 4, height: 24, background: '#8d9ab3' }} />
          <div style={{ position: 'absolute', left: NL_X0 + n * S, top: y + labelDy, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{n}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: NL_X0 + wall * S - 5, top: y - 80, width: 10, height: 100, background: RED, borderRadius: 5 }} />
      <div style={{ position: 'absolute', left: NL_X0 + wall * S, top: y - 150, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{wall}</div>
    </div>
  );
};

// ---------- sol1-list ----------
const SolList: SceneComponent = ({ scene }) => {
  const S = 30;
  const yL = 520;
  const yB = 700;
  const X = (n: number) => NL_X0 + n * S;
  const spokenA = [cue(scene, 0, 'seven'), cue(scene, 0, 'fourteen'), 0, 0, 0, 0, cue(scene, 0, 'forty-nine')];
  const t14 = spokenA[1];
  const t49 = spokenA[6];
  for (let k = 2; k <= 5; k++) spokenA[k] = Math.round(t14 + ((t49 - t14) * (k - 1)) / 5);
  const bw = [cue(scene, 1, 'six'), cue(scene, 1, 'thirteen'), cue(scene, 1, 'twenty,'), cue(scene, 1, 'twenty-seven'), cue(scene, 1, 'thirty-four'), cue(scene, 1, 'forty-one'), cue(scene, 1, 'forty-eight')];
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  return (
    <>
      <NumLine y={yL} S={S} max={49} step={7} wall={50} start={0} />
      <Label x={100} y={400} start={0} size={52} color={AMB}>b + 1</Label>
      <Label x={100} y={yB - 30} start={bw[0]} size={52} color={GRN}>b</Label>
      {spokenA.map((a, k) => <Dot key={k} x={X(7 * (k + 1))} y={yL} start={a} color={AMB} />)}
      {bw.map((a, k) => (
        <div key={k}>
          <Arrow x1={X(7 * (k + 1)) - 2} y1={yL + 90} x2={X(7 * (k + 1) - 1) - 2} y2={yB - 24} start={a} color={GRN} />
          <Dot x={X(7 * (k + 1) - 1)} y={yB} start={a + 8} color={GRN} />
          <Label x={X(7 * (k + 1) - 1)} y={yB + 28} start={a + 10} size={48} color={GRN} center>{7 * (k + 1) - 1}</Label>
        </div>
      ))}
      <Dot x={X(55)} y={yL} start={L2} color={RED} ghost />
      <Label x={X(55)} y={yL - 100} start={L2 + 6} size={52} color={RED} center>past 50</Label>
      <Chip x={620} y={200} start={L3} color={GRN} size={64} center>7 bases</Chip>
      <Choice x={900} y={190} l="B" v="7" start={L3} size={64} greenAt={L3 + 4} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2-divide ----------
const Sol2Divide: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const L4 = at(scene, 4);
  const f = useCurrentFrame();
  const p = ease(f, L3 + 6, 24);
  return (
    <>
      <Strip x={100} y={160} prefix="1/7 = 0." pw={330} digits="0505" start={0} cell={84} sub="6" shows={[cue(scene, 1, 'zero times'), cue(scene, 2, 'five times'), L3, L3 + 6]}
        blocks={[{ s: 0, len: 2, color: GRN, at: L3 + 10 }, { s: 2, len: 2, color: GRN, at: L3 + 16 }]} />
      <Card x={100} y={300} w={1040} h={110} start={0} color={VIO} />
      <Label x={620} y={322} start={6} size={58} color={VIO} center>remainder × b, then ÷ 7</Label>
      <Chip x={1250} y={305} start={L1} color={MUTE} soft size={52}>start: remainder 1</Chip>
      <Eq x={100} y={450} start={L1} tex={T`1 \times 6 = 6 = 0 \times 7 + 6`} size={62} />
      <Chip x={870} y={452} start={cue(scene, 1, 'zero times')} color={GRN} size={50}>digit 0</Chip>
      <Chip x={1120} y={452} start={cue(scene, 1, 'remainder six')} color={VIO} soft size={50}>remainder 6</Chip>
      <Eq x={100} y={570} start={L2} tex={T`6 \times 6 = 36 = 5 \times 7 + 1`} size={62} />
      <Chip x={870} y={572} start={cue(scene, 2, 'five times')} color={GRN} size={50}>digit 5</Chip>
      <Chip x={1120} y={572} start={cue(scene, 2, 'remainder one')} color={VIO} soft size={50}>remainder 1</Chip>
      {f >= L3 + 6 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d="M 1470 600 C 1740 610 1740 520 1740 400" stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          {p > 0.9 && <polygon points="1740,385 1715,430 1765,430" fill={VIO} />}
        </svg>
      )}
      <Label x={1580} y={508} start={L4} size={52} color={VIO} center>2 steps</Label>
      <Card x={100} y={690} w={1700} h={120} start={L4} color={GRN} />
      <Label x={950} y={715} start={L4 + 4} size={54} color={GRN} center>block length = steps to get back to remainder 1</Label>
    </>
  );
};

// ---------- sol2-table ----------
const REM = [0, 1, 4, 2, 2, 4, 1];
const TBL_X = 980;
const TBL_Y = 280;
const PITCH = 80;
const TCOL = [0, 150, 360];
const Sol2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rowFill = (r: number): { at: number; color: string } | null => {
    if (r === 0) return { at: L(3), color: MUTE };
    if (r === 1) return { at: L(4), color: VIO };
    if (r === 6) return { at: L(5), color: GRN };
    return { at: L(6), color: MUTE };
  };
  const glow = f >= L(7);
  const note = (a: number, b: number, children: React.ReactNode) => (
    <Win from={a} to={b}>{children}</Win>
  );
  return (
    <>
      <Eq x={80} y={150} start={L(0)} tex={T`1 \to b`} size={72} />
      <Label x={380} y={160} start={L(0) + 10} size={48} color={C.muted}>remainder of <Tex tex="b" size={48} /> ÷ 7</Label>
      <Eq x={80} y={270} start={L(1)} tex={T`b \to b^2`} size={72} />
      <Label x={380} y={282} start={L(1) + 10} size={48} color={C.muted}>remainder of <Tex tex="b^2" size={48} /> ÷ 7</Label>
      {/* table */}
      {f >= L(2) && (
        <div style={{ opacity: ease(f, L(2), 10) }}>
          {[['r', 0], ['r²', 1], ['remainder of r² ÷ 7', 2]].map(([t, c]) => (
            <div key={String(c)} style={{ position: 'absolute', left: TBL_X + TCOL[c as number] - 10, top: TBL_Y - 112, width: c === 2 ? 480 : 160, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1.1, whiteSpace: 'nowrap' }}>
              {c === 2 ? <>remainder of<br />r² ÷ 7</> : t}
            </div>
          ))}
        </div>
      )}
      {REM.map((rem, r) => {
        const a = L(2) + r * 4;
        if (f < a) return null;
        const fill = rowFill(r)!;
        const lit = f >= fill.at;
        const col = lit ? fill.color : '#cfd4e2';
        const g = r === 6 && glow;
        return (
          <div key={r} style={{ position: 'absolute', left: TBL_X - 20, top: TBL_Y + r * PITCH, width: 800, height: 68, boxSizing: 'border-box', borderRadius: 16, border: `${g ? 7 : 4}px solid ${g ? GRN : col}`, background: lit ? `${col}22` : '#fff', boxShadow: g ? `0 0 28px ${GRN}99` : undefined, opacity: ease(f, a, 6), transform: g ? 'scale(1.03)' : undefined, fontSize: 48, fontWeight: 900, color: lit ? (fill.color === MUTE ? '#6b778f' : fill.color) : C.ink }}>
            <div style={{ position: 'absolute', left: 10 + 0, width: 130, textAlign: 'center', lineHeight: '60px' }}>{r}</div>
            <div style={{ position: 'absolute', left: 160, width: 160, textAlign: 'center', lineHeight: '60px' }}>{r * r}</div>
            <div style={{ position: 'absolute', left: 370, width: 380, textAlign: 'center', lineHeight: '60px' }}>{rem}</div>
          </div>
        );
      })}
      {/* notes, one per line */}
      <Card x={60} y={560} w={880} h={260} start={L(3)} color="#cfd4e2" end={L(8)} />
      {note(L(3), L(4), (
        <>
          <Label x={100} y={590} start={L(3)} size={54} color="#6b778f">7 divides b: 1/7 ends</Label>
          <Eq x={100} y={665} start={L(3) + 10} tex={T`\dfrac{1}{7} = 0.1_7`} size={54} />
        </>
      ))}
      {note(L(4), L(5), (
        <>
          <Label x={100} y={600} start={L(4)} size={58} color={VIO}>1 step → 1-digit block</Label>
          <Eq x={100} y={700} start={L(4) + 10} tex={T`1 \to 1`} size={64} color={VIO} />
        </>
      ))}
      {note(L(5), L(6), (
        <>
          <Eq x={100} y={600} start={L(5)} tex={T`36 = 5 \times 7 + 1`} size={68} color={GRN} />
          <Label x={100} y={710} start={L(5) + 8} size={58} color={GRN}>2 steps</Label>
        </>
      ))}
      {note(L(6), L(7), (
        <>
          <Label x={100} y={600} start={L(6)} size={58} color="#6b778f">longer blocks</Label>
          <Label x={100} y={700} start={L(6) + 10} size={48} color={C.muted}>no r² remainder is 1</Label>
        </>
      ))}
      {note(L(7), L(8), (
        <>
          <Label x={100} y={595} start={L(7)} size={54} color={GRN}>b leaves remainder 6</Label>
          <Chip x={100} y={690} start={L(7) + 10} color={GRN} size={56}>→ 7 bases</Chip>
        </>
      ))}
      <Card x={60} y={560} w={880} h={260} start={L(8)} color={GRN} />
      <Label x={500} y={600} start={L(8) + 4} size={58} color={GRN} center>block lengths</Label>
      <Label x={500} y={690} start={L(8) + 10} size={58} color={GRN} center>for every base at once</Label>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => (
  <>
    <Card x={80} y={140} w={1760} h={700} start={start} end={end} color={RED} />
    <Chip x={130} y={165} start={start + 2} end={end} color={RED} size={60}>Choice {letter} · {value}</Chip>
  </>
);
const GL = [6, 13, 20, 27, 34, 41, 48];
const PL = [8, 15, 22, 29, 36, 43, 50];
const Traps: SceneComponent = ({ scene }) => {
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const f = useCurrentFrame();
  return (
    <>
      {/* E */}
      <Win from={0} to={L3}>
        <TrapHead letter="E" value="14" start={0} />
        <ListRow x={130} y={270} items={GL} color={GRN} start={at(scene, 0, 0.3)} count="(7)" />
        <ListRow x={130} y={380} items={PL} color={VIO} start={cue(scene, 0, 'remainder one')} count="(7)" />
        {f >= L2 && <Strike x={120} y={410} w={1100} start={L2 + 6} />}
        <Eq x={130} y={490} start={at(scene, 0, 0.8)} tex={T`7 + 7 = 14`} size={80} color={RED} />
        <Strip x={130} y={640} prefix="1/7 = 0." pw={330} digits="1111" start={L1} cell={84} sub="8"
          blocks={[0, 1, 2, 3].map((s, k) => ({ s, len: 1, color: VIO, at: cue(scene, 1, 'one one one') + k * 4 }))} />
        <Chip x={1100} y={642} start={L2} color={VIO} size={52}>1 digit: not counted</Chip>
      </Win>
      {/* D */}
      <Win from={L3} to={L4}>
        <TrapHead letter="D" value="13" start={L3} />
        <Eq x={130} y={265} start={L3 + 6} tex={T`7 + 7 - 1 = 13`} size={84} color={RED} />
        <ListRow x={130} y={420} items={GL} color={GRN} start={L3 + 10} />
        <ListRow x={130} y={530} items={PL} color={VIO} start={L3 + 14} dim={{ i: 6, at: at(scene, 3, 0.6), label: 'missed' }} />
        <Label x={130} y={700} start={at(scene, 3, 0.75)} size={56} color={RED}>still mixes in 1-digit bases</Label>
      </Win>
      {/* A */}
      <Win from={L4} to={L6}>
        <TrapHead letter="A" value="6" start={L4} />
        <ListRow x={130} y={290} items={GL} color={GRN} start={L4 + 6} dim={{ i: 6, at: at(scene, 4, 0.7), back: L5 + 70 }} />
        <Eq x={130} y={430} start={at(scene, 4, 0.7)} end={L5 + 40} tex={T`7 - 1 = 6`} size={80} color={RED} />
        <Eq x={130} y={560} start={L5 + 6} tex={T`48 + 1 = 49 = 7 \times 7`} size={80} color={GRN} />
      </Win>
      {/* C */}
      <Win from={L6}>
        <TrapHead letter="C" value="8" start={L6} />
        <ListRow x={130} y={290} items={GL} color={GRN} start={L6 + 6} ghost={{ text: '55', at: at(scene, 6, 0.55) }} />
        <Eq x={130} y={430} start={at(scene, 6, 0.1)} tex={T`7 + 1 = 8`} size={80} color={RED} />
        <Label x={130} y={560} start={at(scene, 6, 0.65)} size={60} color={RED}>55 {'>'} 50</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ y?: number; w?: number }> = ({ y = 260, w = 1500 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 600, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
        For how many bases <Tex tex="b" size={54} /> from 2 to 60 is <Tex tex={T`\dfrac{1}{11}`} size={54} />, written in base <Tex tex="b" size={54} />, a repeating number whose block is exactly two digits?
      </div>
    </>
  );
};
const Variant: SceneComponent = () => <VarCard />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard w={1260} />
    <Countdown scene={scene} seconds={5} x={1620} y={640} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const S = 25;
  const yL = 470;
  const yB = 640;
  const X = (n: number) => NL_X0 + n * S;
  const L2 = at(scene, 2);
  const L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const nums = [cue(scene, 1, 'ten'), cue(scene, 1, 'twenty-one'), cue(scene, 1, 'thirty-two'), cue(scene, 1, 'forty-three'), cue(scene, 1, 'fifty-four')];
  return (
    <>
      <Eq x={100} y={160} start={0} tex={T`11 \mid b + 1`} size={96} color={GRN} />
      <NumLine y={yL} S={S} max={55} step={11} wall={60} start={at(scene, 1)} />
      {nums.map((a, k) => (
        <div key={k}>
          <Dot x={X(11 * (k + 1))} y={yL} start={a} color={AMB} />
          <Arrow x1={X(11 * (k + 1)) - 2} y1={yL + 90} x2={X(11 * (k + 1) - 1) - 2} y2={yB - 24} start={a + 4} color={GRN} />
          <Dot x={X(11 * (k + 1) - 1)} y={yB} start={a + 12} color={GRN} />
          <Label x={X(11 * (k + 1) - 1)} y={yB + 28} start={a + 14} size={48} color={GRN} center>{11 * (k + 1) - 1}</Label>
        </div>
      ))}
      <Dot x={X(65)} y={yL} start={cue(scene, 1, 'sixty-five')} color={RED} ghost />
      <Label x={X(65)} y={yL - 100} start={cue(scene, 1, 'sixty-five') + 6} size={52} color={RED} center>too big</Label>
      <Strip x={900} y={170} prefix="1/11 = 0." pw={330} digits="0909" start={L2} cell={72} sub="10"
        blocks={[{ s: 0, len: 2, color: GRN, at: L2 + 12 }, { s: 2, len: 2, color: GRN, at: L2 + 18 }]} />
      <Chip x={1250} y={310} start={L3} color={GRN} size={64} center>5 bases</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Wheel: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const R = 140;
  return (
    <>
      {Array.from({ length: 7 }, (_, k) => {
        const ang = -Math.PI / 2 + (k * 2 * Math.PI) / 7;
        const col = k === 6 ? GRN : k === 1 ? VIO : k === 0 ? MUTE : '#cfd4e2';
        const lit = k === 6 || k === 1 || k === 0;
        const a = start + k * 3;
        return (
          <div key={k} style={{ position: 'absolute', left: cx + Math.cos(ang) * R - 42, top: cy + Math.sin(ang) * R - 42, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${col}`, background: lit ? `${col}30` : '#fff', color: lit ? col : C.muted, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a, 8), transform: `scale(${Math.min(1.1, pop(f, a))})` }}>{k}</div>
        );
      })}
    </>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Card x={160} y={150} w={1600} h={290} start={0} color={GRN} />
        <Eq x={960} y={160} start={4} tex={T`\dfrac{1}{p},\ p \text{ prime}:\ \text{2-digit block}`} size={58} center />
        <Eq x={960} y={310} start={at(scene, 0, 0.45)} tex={T`\iff\ p \mid b^2 - 1 \ \text{ and }\ p \nmid b - 1`} size={58} center color={GRN} />
        <Wheel cx={560} cy={660} start={L1} />
                <Label x={900} y={540} start={L1 + 14} size={54} color={GRN}>6 → 2-digit block</Label>
        <Label x={900} y={640} start={L1 + 22} size={54} color={VIO}>1 → 1-digit block</Label>
        <Label x={900} y={740} start={L1 + 30} size={54} color="#6b778f">0 → no repeat</Label>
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
  'sol1-trick': SolTrick,
  'sol1-base': SolBase,
  'sol1-one': SolOne,
  'sol1-factor': SolFactor,
  'sol1-list': SolList,
  'sol2-divide': Sol2Divide,
  'sol2-table': Sol2Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 1/7 = base-6 strip with green 05 tiles. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (d: string, i: number) => (
    <div key={i} style={{ width: 62, height: 86, boxSizing: 'border-box', borderRadius: 12, border: `5px solid ${GRN}`, background: `${GRN}30`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It&apos;s <span style={{ color: RED }}>14</span>?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 16 }}>
        <Tex tex={T`\dfrac{1}{7}`} size={150} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ fontSize: 70, fontWeight: 900, marginRight: 6 }}>0.</div>
          {[['0', '5'], ['0', '5'], ['0', '5']].map((p, k) => (
            <div key={k} style={{ display: 'flex', gap: 3, marginRight: 8 }}>{p.map((d, i) => tile(d, i))}</div>
          ))}
          <div style={{ fontSize: 70, fontWeight: 900 }}>…</div>
        </div>
        <div style={{ display: 'flex', gap: 20, marginTop: 8 }}>
          <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 52, fontWeight: 900 }}>base 6</div>
          <div style={{ background: '#fff', color: VIO, border: `6px solid ${VIO}`, borderRadius: 999, padding: '2px 28px', fontSize: 52, fontWeight: 900 }}>base b = ?</div>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
