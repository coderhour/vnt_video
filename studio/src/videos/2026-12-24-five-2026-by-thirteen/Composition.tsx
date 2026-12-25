import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-2026-by-thirteen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;


const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};


const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};


const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};


const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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


const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);



type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ x, y, parts, size = 60, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};


// ---------- shared pieces ----------
const tile = (w: number, h: number, bg: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
  width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, color: '#fff', fontWeight: 900, whiteSpace: 'nowrap', ...extra,
});
const Sup: React.FC<{ children: React.ReactNode }> = ({ children }) => <sup style={{ fontSize: '0.6em' }}>{children}</sup>;

// ---------- the ring of four spots ----------
const RX = 1380, RY = 480, RR = 190, SP = 130;
const POS = [0, 1, 2, 3].map((i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 2;
  return [RX + RR * Math.cos(a), RY + RR * Math.sin(a)];
});
type Val = [string, number] | null;
const Ring: React.FC<{
  vals: Val[]; gold?: [number, number]; red?: [number, number, number?][]; cross?: [number, number][];
  marker?: [number, number][]; pulse?: number[]; back?: number; head?: number;
}> = ({ vals, gold, red = [], cross = [], marker = [], pulse = [], back, head = 0 }) => {
  const f = useCurrentFrame();
  const mk = marker.filter(([, s]) => f >= s).pop();
  const arc = (deg: number) => [RX + RR * Math.cos((deg * Math.PI) / 180), RY + RR * Math.sin((deg * Math.PI) / 180)];
  const [ax, ay] = arc(200), [bx, by] = arc(236);
  const bp = back === undefined ? 0 : ease(f, back, 18);
  const th = (236 * Math.PI) / 180, tx = -Math.sin(th), ty = Math.cos(th), nx = -ty, ny = tx;
  const tip = [bx + tx * 34, by + ty * 34], p1 = [bx + nx * 18, by + ny * 18], p2 = [bx - nx * 18, by - ny * 18];
  return (
    <div style={{ opacity: ease(f, head, 10) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible' }}>
        <circle cx={RX} cy={RY} r={RR} fill="none" stroke="#d6dae6" strokeWidth={8} strokeDasharray="4 20" strokeLinecap="round" />
        {back !== undefined && (
          <>
            <path d={`M ${ax} ${ay} A ${RR} ${RR} 0 0 1 ${bx} ${by}`} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - bp} />
            {bp > 0.95 && <polygon points={`${tip[0]},${tip[1]} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}`} fill={VIO} />}
          </>
        )}
      </svg>
      {POS.map(([x, y], i) => {
        const v = vals[i];
        const isG = gold && gold[0] === i && f >= gold[1];
        const r = red.find(([k, s, e]) => k === i && f >= s && f < (e ?? INF));
        const isR = r && f >= r[1] && f < (r[2] ?? INF);
        const cr = cross.find(([k]) => k === i);
        const pl = pulse[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 20)));
        const filled = v && f >= v[1];
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: RX + (x - RX) * 0.42 - 20, top: RY + (y - RY) * 0.42 - 26, fontSize: 44, fontWeight: 900, color: '#b7bccb', width: 40, textAlign: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: x - SP / 2, top: y - SP / 2, transform: `scale(${(filled ? pop(f, v![1]) : 1) * (1 + 0.14 * pl)})`,
              ...tile(SP, SP, filled ? (isR ? RED : isG ? AMB : GRN) : C.bg, { borderRadius: SP / 2, fontSize: 64, border: filled ? 'none' : `5px dashed #c3c8d8`, boxShadow: pl > 0.1 ? `0 0 26px ${VIO}` : '0 4px 14px rgba(30,40,80,0.12)' }) }}>
              {filled && !(cr && f >= cr[1]) ? v![0] : ''}
            </div>
            {!filled && isR && <div style={{ position: 'absolute', left: x - SP / 2, top: y - SP / 2, ...tile(SP, SP, RED, { borderRadius: SP / 2 }) }} />}
            {cr && f >= cr[1] && <div style={{ position: 'absolute', left: x - SP / 2, top: y - SP / 2, width: SP, height: SP, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: '#fff', opacity: ease(f, cr[1], 8) }}>✕</div>}
          </div>
        );
      })}
      {mk && (
        <div style={{ position: 'absolute', left: POS[mk[0]][0] - 88, top: POS[mk[0]][1] - 88, width: 176, height: 176, borderRadius: 88, border: `10px solid ${VIO}`, boxSizing: 'border-box', transform: `scale(${pop(f, mk[1])})`, boxShadow: `0 0 24px ${VIO}` }} />
      )}
    </div>
  );
};

// ---------- question card and choices ----------
const CH = ['A  0', 'B  1', 'C  5', 'D  8', 'E  12'];
const QCard: React.FC<{ y?: number; w: number; sz: number; start?: number; v?: boolean }> = ({ y = 150, w, sz, start = 0, v = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {v ? <>What is the remainder when 4<Sup>43</Sup> is divided by 17?</> : <>What is the remainder when 5<Sup>2026</Sup> is divided by 13?</>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Five: React.FC<{ w?: number; h?: number; fs?: number; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w = 90, h = 90, fs = 52, bg = GRN, style, children = '5' }) => (
  <div style={{ ...tile(w, h, bg, { fontSize: fs, borderRadius: 18 }), ...style }}>{children}</div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const n = Math.round(2026 * ease(f, 4, L(0, 0.45)));
  return (
    <>
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 80 + (i % 10) * 104, top: 190 + Math.floor(i / 10) * 104, opacity: ease(f, i * 1.5, 5), transform: `scale(${pop(f, i * 1.5)})` }}><Five /></div>
      ))}
      <Chip x={80} y={640} start={4} color={GRN} size={60}>{n} fives</Chip>
      <Chip x={620} y={640} start={L(0, 0.55)} color={VIO} size={60}>÷ 13</Chip>
      <div style={{ position: 'absolute', left: 1230, top: 230, width: 560, height: 330, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 30, opacity: ease(f, L(0, 0.62), 10) }} />
      <Label x={1510} y={340} start={L(0, 0.7)} size={56} color={C.muted}>left over:</Label>
      <Label x={1510} y={420} start={L(0, 0.75)} size={110} color={VIO} weight={900}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.2, 0.4, 0.6, 0.78, 0.95].map((t) => L(2, t));
  return (
    <>
      <QCard w={1800} sz={52} start={0} />
      <Eq x={120} y={400} start={0} tex={T`5^{2026} \div 13`} size={120} color={VIO} />
      <ChoiceRow x={100} y={640} size={48} start={L(2, 0)} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1800} sz={44} y={140} />
      <Eq x={120} y={330} start={L(0, 0.3)} tex={T`5 \times 5 \times \cdots \times 5`} size={90} />
      <Chip x={120} y={480} start={L(0, 0.6)} color={GRN} size={56}>2026 fives</Chip>
      {[0, 1, 2].map((k) => {
        const s = L(1, 0.15 + 0.2 * k);
        const out = ease(f, s, 18);
        return (
          <div key={k} style={{ position: 'absolute', left: 120 + k * 250 + out * 0, top: 640 - out * 0, opacity: ease(f, L(1, 0), 8) * (1 - out), transform: `translate(${out * 420}px, ${-out * 40}px)` }}>
            <div style={tile(220, 100, VIO, { fontSize: 52 })}>13</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1300, top: 600, width: 480, height: 180, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 30, opacity: ease(f, L(1, 0.55), 10), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: VIO }}>remainder</div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the loop ----------
const Loop: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals: Val[] = [['5', L(3, 0.1)], ['12', L(3, 0.92)], ['8', L(4, 0.92)], ['1', L(5, 0.85)]];
  return (
    <>
      <Ring vals={vals} gold={[3, L(5, 0.85)]} back={L(6, 0.3)} pulse={[L(6, 0.55), L(6, 0.67), L(6, 0.79), L(6, 0.91)]} head={0} />
      <Label x={RX} y={150} size={44} color={C.muted} start={L(0, 0.2)}>remainders of 5, 5², 5³, …</Label>
      <Chip x={60} y={180} start={L(1, 0.35)} color={VIO} size={52}>next = last × 5</Chip>
      <Chip x={60} y={290} start={L(2, 0.3)} color={GRN} soft size={48}>5 × (multiple of 13) = multiple of 13</Chip>
      <Eq x={60} y={430} start={L(3, 0.35)} end={L(4)} tex={T`5 \times 5 = 25`} size={64} />
      <Eq x={60} y={530} start={L(3, 0.65)} end={L(4)} tex={T`25 - 13 = 12`} size={64} />
      <Eq x={60} y={430} start={L(4, 0.1)} end={L(5)} tex={T`12 \times 5 = 60`} size={64} />
      <Eq x={60} y={530} start={L(4, 0.4)} end={L(5)} tex={T`4 \times 13 = 52`} size={64} />
      <Eq x={60} y={630} start={L(4, 0.7)} end={L(5)} tex={T`60 - 52 = 8`} size={64} />
      <Eq x={60} y={430} start={L(5, 0.1)} end={L(6)} tex={T`8 \times 5 = 40`} size={64} />
      <Eq x={60} y={530} start={L(5, 0.4)} end={L(6)} tex={T`3 \times 13 = 39`} size={64} />
      <Eq x={60} y={630} start={L(5, 0.7)} end={L(6)} tex={T`40 - 39 = 1`} size={64} />
      <Eq x={60} y={430} start={L(6, 0.1)} tex={T`1 \times 5 = 5`} size={64} />
      <Chip x={60} y={560} start={L(6, 0.85)} color={GRN} size={56}>4 spots</Chip>
    </>
  );
};

// ---------- solution 1: where do we land ----------
const RING_FULL: Val[] = [['5', 0], ['12', 0], ['8', 0], ['1', 0]];
const Spot: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3), ans = L(3, 0.1), g = f >= ans;
  return (
    <>
      <Ring vals={RING_FULL} gold={[3, 0]} marker={[[3, L(1, 0.7)], [0, L(2, 0.3)], [1, L(2, 0.62)]]} />
      <Eq x={60} y={190} start={L(0, 0.3)} tex={T`2026 \div 4`} size={72} />
      <Chip x={60} y={300} start={L(0, 0.6)} color={VIO} soft size={46}>full loops of 4</Chip>
      <Eq x={60} y={430} start={L(1, 0.2)} tex={T`506 \times 4 = 2024`} size={64} />
      <Chip x={60} y={515} start={L(1, 0.7)} color={GRN} size={52}>2 more</Chip>
      <div style={{ position: 'absolute', left: 60, top: 620, ...tile(260, 130, g ? OK : 'transparent', { fontSize: 80, color: g ? '#fff' : VIO, border: g ? 'none' : `5px dashed ${VIO}`, transform: g ? `scale(${pop(f, ans)})` : undefined }) }}>{g ? '12' : '?'}</div>
      <Label x={190} y={756} size={36} color={C.muted} start={L(2, 0.5)}>remainder</Label>
      <ChoiceRow x={420} y={780} size={48} start={L(3, 0.3)} greenAt={L(3, 0.3)} />
      {g && <Confetti x={1000} y={600} start={ans} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 6);
  const m = ease(f, L(3, 0.6), 14);
  const m4 = ease(f, L(5, 0.15), 14);
  return (
    <>
      <Eq x={60} y={170} start={L(0, 0.3)} tex={T`25 = 26 - 1`} size={64} />
      <Eq x={60} y={265} start={L(0, 0.7)} tex={T`26 = 2 \times 13`} size={64} />
      <Eq x={60} y={380} start={L(1, 0.4)} tex={T`25 \times 25 = 625`} size={64} />
      <Eq x={60} y={485} start={L(2, 0.25)} tex={T`48 \times 13 = 624`} size={64} />
      <Eq x={60} y={580} start={L(2, 0.5)} tex={T`625 = 624 + 1`} size={64} />
      <Chip x={60} y={690} start={L(2, 0.8)} color={OK} size={50}>a pair leaves 1</Chip>
      <Chip x={1000} y={745} start={L(7, 0.3)} color={GRN} soft size={44}>1 less than a multiple</Chip>
      <Eq x={1000} y={170} start={L(3, 0.1)} tex={T`2026 \div 2 = 1013`} size={60} />
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 100, top: 290, opacity: ease(f, L(3, 0.15 + 0.03 * i), 6) * (1 - m), transform: `scale(${0.75 + 0.25 * ease(f, L(3, 0.15 + 0.03 * i), 8)})` }}><Five w={88} h={88} fs={48} /></div>
      ))}
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 170, top: 290, opacity: m * (1 - ease(f, L(4, 0), 10)) }}><Five w={160} h={88} fs={48} bg={VIO}>25</Five></div>
      ))}
      <div style={{ position: 'absolute', left: 1690, top: 280, fontSize: 64, fontWeight: 900, color: VIO, opacity: m * (1 - ease(f, L(4, 0), 10)) }}>⋯</div>
      <div style={{ position: 'absolute', left: 1600, top: 420, fontSize: 64, fontWeight: 900, color: VIO, opacity: ease(f, L(4, 0.3), 8) }}>⋯</div>
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 1000 + i * 150 + (i === 4 ? 80 : 0), top: 430, opacity: ease(f, L(4, 0.1 + 0.05 * i), 8) * (1 - (i < 4 ? m4 * 0.7 : 0)), transform: `scale(${0.75 + 0.25 * ease(f, L(4, 0.1 + 0.05 * i), 8)})` }}>
          <Five w={130} h={88} fs={48} bg={VIO} style={i === 4 ? { border: `6px solid ${AMB}` } : undefined}>25</Five>
        </div>
      ))}
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1000 + k * 300, top: 534, width: 280, height: 14, borderRadius: 7, background: C.muted, opacity: ease(f, L(4, 0.55 + 0.1 * k), 8) }} />
      ))}
      <Label x={1745} y={532} size={44} color={AMB} weight={900} start={L(4, 0.75)}>alone</Label>
      {[0, 1].map((k) => <Label key={k} x={1140 + k * 300} y={560} size={52} color={OK} weight={900} start={L(5, 0.3 + 0.1 * k)}>× 1</Label>)}
      <Eq x={1000} y={650} start={L(6, 0.3)} tex={T`25 - 13 = 12`} size={64} color={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini = (txt: string, y: number, start: number, end?: number) => (
    <>
      <Card x={60} y={y} w={380} h={110} start={start} end={end} />
      <Label x={90} y={y + 24} center={false} size={56} weight={900} start={start} end={end}>{txt}</Label>
    </>
  );
  return (
    <>
      <Win from={0} to={L(3)}>
        <Ring vals={RING_FULL} red={[[3, L(0, 0.2), L(1)], [0, L(1, 0.3)], [2, L(1, 0.65)]]} cross={[[0, L(2, 0.5)], [2, L(2, 0.65)]]} marker={[]} />
      </Win>
      {mini('B   1', 190, L(0, 0.05), L(1))}
      <Chip x={60} y={340} start={L(0, 0.5)} end={L(1)} color={RED} size={46}>stopped after the full loops</Chip>
      <Label x={60} y={440} center={false} size={44} color={C.muted} start={L(0, 0.7)} end={L(1)}>2024 steps → spot 4</Label>
      {mini('C   5', 190, L(1, 0.05), L(2))}
      <Chip x={500} y={202} start={L(1, 0.3)} end={L(2)} color={RED} soft size={48}>1 extra step</Chip>
      {mini('D   8', 340, L(1, 0.5), L(2))}
      <Chip x={500} y={352} start={L(1, 0.65)} end={L(2)} color={RED} soft size={48}>3 extra steps</Chip>
      <Eq x={60} y={240} start={L(2, 0.1)} end={L(3)} tex={T`2026 = 2 \times 1013`} size={60} />
      <Chip x={60} y={370} start={L(2, 0.35)} end={L(3)} color={RED} size={50}>even exponent</Chip>
      {mini('A   0', 190, L(3, 0.05), L(4))}
      <Chip x={60} y={340} start={L(3, 0.4)} end={L(4)} color={RED} size={48}>a multiple of 13?</Chip>
      {Array.from({ length: 7 }, (_, i) => (
        <Win key={i} from={L(4, 0.05 + 0.04 * i)}><div style={{ position: 'absolute', left: 60 + i * 110, top: 250, ...tile(94, 94, GRN, { fontSize: 52, borderRadius: 18 }) }}>5</div></Win>
      ))}
      <Win from={L(4, 0.4)}>
        <div style={{ position: 'absolute', left: 60 + 7 * 110, top: 250, fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: '94px' }}>⋯</div>
      </Win>
      <Chip x={60} y={420} start={L(4, 0.55)} color={RED} size={54}>no 13 inside</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} y={150} v start={at(scene, 0, 0.1)} />
    <Eq x={120} y={380} start={at(scene, 0, 0.5)} tex={T`4^{43} \div 17`} size={130} color={VIO} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} v />
    <Eq x={120} y={420} start={0} tex={T`4^{43} \div 17`} size={110} color={VIO} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5), ans = L(5, 0.05), g = f >= ans;
  const vals: Val[] = [['4', L(0, 0.1)], ['16', L(0, 0.95)], ['13', L(1, 0.95)], ['1', L(2, 0.9)]];
  return (
    <>
      <Ring vals={vals} gold={[3, L(2, 0.9)]} marker={[[2, L(4, 0.3)]]} />
      <Eq x={60} y={190} start={L(0, 0.45)} end={L(1)} tex={T`4 \times 4 = 16`} size={64} />
      <Eq x={60} y={190} start={L(1, 0.1)} end={L(2)} tex={T`16 \times 4 = 64`} size={64} />
      <Eq x={60} y={290} start={L(1, 0.4)} end={L(2)} tex={T`3 \times 17 = 51`} size={64} />
      <Eq x={60} y={390} start={L(1, 0.65)} end={L(2)} tex={T`64 - 51 = 13`} size={64} />
      <Eq x={60} y={190} start={L(2, 0.1)} end={L(3)} tex={T`13 \times 4 = 52`} size={64} />
      <Eq x={60} y={290} start={L(2, 0.5)} end={L(3)} tex={T`52 - 51 = 1`} size={64} />
      <Chip x={60} y={410} start={L(2, 0.85)} end={L(3)} color={GRN} size={50}>4 spots again</Chip>
      <Eq x={60} y={190} start={L(3, 0.15)} tex={T`43 = 40 + 3`} size={64} />
      <Chip x={60} y={300} start={L(3, 0.6)} color={GRN} size={50}>10 full loops</Chip>
      <Chip x={60} y={400} start={L(3, 0.85)} color={VIO} size={50}>3 more steps</Chip>
      <div style={{ position: 'absolute', left: 60, top: 560, ...tile(260, 130, g ? OK : 'transparent', { fontSize: 80, color: g ? '#fff' : VIO, border: g ? 'none' : `5px dashed ${VIO}`, opacity: ease(f, L(4, 0.35), 8), transform: g ? `scale(${pop(f, ans)})` : undefined }) }}>{g ? '13' : '?'}</div>
      {g && <Confetti x={900} y={600} start={ans} seed={9} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(2);
  return (
    <>
      <Win from={0} to={L2 + 5}>
        <Ring vals={RING_FULL} gold={[3, 0]} back={L(0, 0.4)} />
        <Chip x={60} y={240} start={L(1, 0.2)} color={GRN} size={56}>exponent ÷ spots</Chip>
        <Chip x={60} y={370} start={L(1, 0.6)} color={VIO} size={56}>→ steps left</Chip>
      </Win>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-loop': Loop,
  'sol1-spot': Spot,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the giant power and the divisor. No ring, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can You', <span key="u" style={{ color: RED }}>Tame It?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div style={{ fontSize: 250, fontWeight: 900, lineHeight: 1, color: VIO }}>5<sup style={{ fontSize: '0.55em' }}>2026</sup></div>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 120, fontWeight: 900 }}>÷ 13</div>
    </div>
  </ThumbFrame>
);
export type { Scene };
