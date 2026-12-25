import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-exactly-five-sliding-end';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const VIO = C.violet;
const RED = C.red;
const GRN = C.primary;
const INK = C.ink;
const MUTED = C.muted;
const GREY = '#9aa5b1';
const NUN = "'Nunito', sans-serif";

// ---------- helpers ----------
const lineText = (scene: Scene, i: number) => scene.lines[i].text.replace(/<[^>]*>/g, '').toLowerCase();
/** Frames of successive phrases in line i (character-share estimate of when the voice says them). */
const cues = (scene: Scene, i: number, phrases: string[], off = 4): number[] => {
  const t = lineText(scene, i);
  let from = 0;
  return phrases.map((p) => {
    const k = t.indexOf(p.toLowerCase(), from);
    if (k >= 0) from = k + 1;
    return at(scene, i, Math.min(0.95, 0.04 + ((k < 0 ? 0.5 : k) / t.length) * 0.9)) + off;
  });
};
const bump = (f: number, start: number, dur = 24) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 0 : Math.sin(p * Math.PI);
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Fading HTML block at (x, y). */
const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, w, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = INK, w, center, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} center={center}>
    <span style={{ fontSize: size, fontWeight: 900, color }}>{children}</span>
  </FB>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = INK, solid, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : '#fff', border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, w, start, end, color, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w}>
    <div style={{ boxSizing: 'border-box', width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 26, padding: '16px 36px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 900, color, lineHeight: 1.25 }}>{children}</div>
  </FB>
);

// ---------- the fraction ----------
const kTex = (c: string) => `{\\color{${c}}k}`;
const Frac: React.FC<{ x: number; y: number; size?: number; top?: number; bot?: number; kScale?: number; botGrey?: number; kv?: string; a?: string; h?: string; hi?: string; start?: number; colors?: [string, string]; leOn?: number }> = ({
  x, y, size = 64, top = 0, bot = 0, kScale = 1, botGrey = 0, kv = 'k', a = '12', h = '6', start = -30, colors = [GRN, VIO], leOn,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const box = (g: number, col: string): React.CSSProperties => ({ padding: '2px 22px', borderRadius: 18, border: `5px solid ${g > 0 ? col : 'transparent'}`, background: g > 0 ? `${col}1f` : 'transparent', transform: `scale(${1 + 0.05 * g})` });
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={box(top, colors[0])}>
          <Tex tex="(x-{}" size={size} />
          <span style={{ display: 'inline-block', transform: `scale(${kScale})` }}>
            <Tex tex={kv === 'k' ? kTex(VIO) : kv} size={size} />
          </span>
          <Tex tex={`)(x-${a})`} size={size} />
        </div>
        <div style={{ height: 6, alignSelf: 'stretch', background: INK, margin: '6px 0' }} />
        <div style={{ ...box(bot, colors[1]), opacity: 1 - 0.65 * botGrey }}>
          <Tex tex={`(x-${h})^2`} size={size} />
        </div>
      </div>
      {leOn === undefined ? <Tex tex="\le 0" size={size} /> : <Mark on={leOn}><Tex tex="\le 0" size={size} /></Mark>}
    </div>
  );
};

/** The question card: prompt text, fraction, goal; `m` marks. */
const QCard: React.FC<{ y?: number; m?: number[]; top?: number; bot?: number; start?: number }> = ({ y = 130, m = [], top = 0, bot = 0 }) => (
  <div style={{ position: 'absolute', left: 140, top: y, width: 1640, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 44px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontFamily: NUN, color: INK }}>
    <div>
      For an integer <span style={{ color: VIO, fontWeight: 900 }}>k</span>, <Mark on={m[1] ?? -9999}>exactly 5 integers x</Mark> satisfy
    </div>
    <div style={{ height: 270, position: 'relative' }}>
      <Frac x={430} y={16} size={64} top={top} bot={bot} leOn={m[0] ?? -9999} />
    </div>
    <div>
      What is the <Mark on={m[2] ?? -9999}>sum of all possible values of k</Mark>?
    </div>
  </div>
);
const CHOICES = ['8', '16', '20', '24', '31'];
const Ch5: React.FC<{ y: number }> = ({ y }) => <Choices x={170} y={y} start={() => -20} items={CHOICES} />;

// ---------- the number line ----------
const X = (n: number) => 140 + 96 * n;
const Y = 640;
const kv = (f: number, kfs: [number, number][]) => {
  let v = kfs[0][1];
  let prev = v;
  for (let i = 1; i < kfs.length; i++) {
    if (f < kfs[i][0]) break;
    v = prev + (kfs[i][1] - prev) * ease(f, kfs[i][0], 9);
    prev = kfs[i][1];
  }
  return v;
};
const kstep = (f: number, kfs: [number, number][]) => {
  let v = kfs[0][1];
  for (const [fr, val] of kfs) if (f >= fr + 5) v = val;
  return v;
};

const Flag: React.FC<{ x: number; label: string; color: string; o?: number }> = ({ x, label, color, o = 1 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <line x1={x} y1={Y - 12} x2={x} y2={Y - 150} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <rect x={x} y={Y - 150} width={label.length > 1 ? 104 : 84} height={66} rx={14} fill={color} />
      <text x={x + (label.length > 1 ? 52 : 42)} y={Y - 116} textAnchor="middle" dominantBaseline="central" fontFamily={NUN} fontWeight={900} fontSize={48} fill="#fff">
        {label}
      </text>
    </g>
  );
const Band: React.FC<{ a: number; b: number; hole?: number | null; y?: number; o?: number; color?: string; h?: number }> = ({ a, b, hole = 6, y = Y - 44, o = 1, color = GRN, h = 22 }) => {
  if (o <= 0.01 || b < a) return null;
  const segs: [number, number][] = hole !== null && a < hole && hole < b ? [[X(a) - 6, X(hole) - 34], [X(hole) + 34, X(b) + 6]] : [[X(a) - 6, X(b) + 6]];
  return (
    <g opacity={o}>
      {segs.map(([l, r], i) => (
        <rect key={i} x={l} y={y} width={Math.max(0, r - l)} height={h} rx={h / 2} fill={color} opacity={0.5} />
      ))}
    </g>
  );
};
const Hole: React.FC<{ n: number; o?: number; pulse?: number }> = ({ n, o = 1, pulse = 0 }) =>
  o <= 0.01 ? null : (
    <g opacity={o} transform={`translate(${X(n)} ${Y}) scale(${1 + 0.35 * pulse})`}>
      <circle r={22} fill="#fff" stroke={GREY} strokeWidth={6} />
      <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
    </g>
  );
type LineProps = { f: number; o?: number; hole?: number | null; holeO?: number; pulse?: number; green?: (n: number) => boolean; times?: Record<number, number>; labels?: boolean; arrows?: boolean; dots?: boolean };
const NLine: React.FC<LineProps> = ({ f, o = 1, hole = 6, holeO = 1, pulse = 0, green = () => false, labels = true, arrows = true, dots = true }) => {
  if (o <= 0.01) return null;
  return (
    <g opacity={o}>
      <line x1={90} y1={Y} x2={1830} y2={Y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {arrows && (
        <>
          <path d={`M110 ${Y - 18} L84 ${Y} L110 ${Y + 18}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M1810 ${Y - 18} L1836 ${Y} L1810 ${Y + 18}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {dots &&
        Array.from({ length: 18 }, (_, n) => {
          if (n === hole && holeO > 0) return null;
          const g = green(n);
          return (
            <g key={n}>
              <circle cx={X(n)} cy={Y} r={g ? 19 : 11} fill={g ? GRN : '#b9c0cc'} />
              {labels && (
                <text x={X(n)} y={Y + 68} textAnchor="middle" fontFamily={NUN} fontWeight={900} fontSize={48} fill={g ? GRN : INK}>
                  {n}
                </text>
              )}
            </g>
          );
        })}
      {hole !== null && labels && holeO > 0 && (
        <text x={X(hole)} y={Y + 68} textAnchor="middle" fontFamily={NUN} fontWeight={900} fontSize={48} fill={GREY} opacity={holeO}>
          {hole}
        </text>
      )}
      {hole !== null && <Hole n={hole} o={holeO} pulse={pulse} />}
    </g>
  );
};
const Counter: React.FC<{ n: number; start: number; end?: number; bad?: boolean }> = ({ n, start, end, bad }) => (
  <FB x={1420} y={110} start={start} end={end}>
    <span style={{ background: '#fff', border: `6px solid ${bad ? RED : GRN}`, color: bad ? RED : GRN, borderRadius: 40, padding: '6px 34px', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>count: {n}</span>
  </FB>
);
const Arc: React.FC<{ a: number; b: number; y: number; color: string; o: number; label?: string; up?: boolean }> = ({ a, b, y, color, o, label, up = true }) => {
  if (o <= 0.01) return null;
  const mid = (X(a) + X(b)) / 2;
  const dy = up ? -52 : 52;
  return (
    <g opacity={o}>
      <path d={`M${X(a)} ${y} Q${mid} ${y + dy * 2} ${X(b)} ${y}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" />
      {label && (
        <text x={mid} y={y + dy * 1.15 + (up ? -12 : 40)} textAnchor="middle" fontFamily={NUN} fontWeight={900} fontSize={44} fill={color}>
          {label}
        </text>
      )}
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; o: number; r?: number; color?: string }> = ({ x, y, o, r = 34, color = RED }) => (o <= 0.01 ? null : <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);
const Cross: React.FC<{ x: number; y: number; o: number; color?: string; s?: number }> = ({ x, y, o, color = RED, s = 16 }) =>
  o <= 0.01 ? null : <path d={`M${x - s} ${y - s} L${x + s} ${y + s} M${x + s} ${y - s} L${x - s} ${y + s}`} stroke={color} strokeWidth={9} strokeLinecap="round" opacity={o} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const slots = bump(f, s(0, 0.35), 30);
  const kp = bump(f, s(0, 0.75), 24);
  return (
    <>
      <Frac x={560} y={120} size={110} kScale={1 + 0.35 * kp} start={-30} />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 360 + i * 240, top: 520, width: 170, height: 130, borderRadius: 24, border: `6px dashed ${GRN}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: GREY, transform: `scale(${1 + 0.1 * slots})`, boxShadow: slots > 0 ? `0 0 ${30 * slots}px ${GRN}66` : 'none' }}>
          x
        </div>
      ))}
      {[1, 2, 3].map((n, i) => (
        <Chip key={n} x={1010 + i * 200} y={760} start={s(1, 0.1 + i * 0.12)} color={INK} size={64}>
          {n}
        </Chip>
      ))}
      <Txt x={400} y={766} start={s(1, 0.05)} size={64} color={VIO}>
        How many k?
      </Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const top = bump(f, s(0, 0.1), 40);
  const bot = bump(f, s(0, 0.6), 40);
  return (
    <>
      <QCard m={[s(1, 0.5), s(1, 0.1), s(2, 0.35)]} top={top} bot={bot} />
      <Ch5 y={690} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const box = (x: number, label: React.ReactNode, start: number, color: string, w: number) => (
    <FB x={x} y={290} start={start}>
      <div style={{ width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '22px 26px', fontSize: 50, fontWeight: 900, color, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>{label}</div>
    </FB>
  );
  return (
    <>
      <Txt x={140} y={140} start={s(0, 0.1)} size={64} color={GRN}>
        Hi!
      </Txt>
      {box(140, 'choose k', s(1, 0.15), VIO, 300)}
      <Txt x={470} y={340} start={s(1, 0.4)} size={70} color={MUTED}>
        →
      </Txt>
      {box(560, <>count the integers x with <Tex tex="\dfrac{(x-k)(x-12)}{(x-6)^2}\le 0" size={48} /></>, s(1, 0.55), INK, 640)}
      <Txt x={1215} y={340} start={s(2, 0.3)} size={70} color={MUTED}>
        →
      </Txt>
      {box(1300, <>count = 5 ✓ → add those k</>, s(2, 0.3), GRN, 480)}
    </>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} />
    <Ch5 y={640} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '1560px 650px' }}>
      <Countdown scene={scene} seconds={5} x={1560} y={650} tick={TICK} />
    </div>
  </>
);

// ---------- sol1-bottom ----------
const SolBottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const bo = ease(f, s(0, 0.2), 14) * fadeTo(f, s(0, 0.6), 0, 10);
  const to = ease(f, s(0, 0.65), 14) * fadeTo(f, s(1, 0), 0, 10);
  const grey = ease(f, s(3, 0.05), 14);
  const strike = ease(f, s(2, 0.45), 14);
  const dropAt = s(3, 0.2);
  return (
    <>
      <Frac x={140} y={120} size={72} top={to} bot={Math.max(bo, ease(f, s(1, 0), 10) * (1 - grey))} botGrey={grey} />
      <FB x={140} y={410} start={s(1, 0.3)}>
        <Tex tex="x\ne 6:\ (x-6)^2>0" size={52} />
      </FB>
      <FB x={140} y={490} start={s(1, 0.55)}>
        <span style={{ display: 'flex', gap: 40 }}>
          <Tex tex="x=5:\ (-1)^2=1" size={52} />
          <Tex tex="x=8:\ 2^2=4" size={52} />
        </span>
      </FB>
      <FB x={1000} y={140} start={s(2, 0.15)}>
        <span style={{ position: 'relative' }}>
          <Tex tex="x=6:\ " size={64} />
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex="\dfrac{\cdots}{0}" size={64} />
            <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, background: RED, borderRadius: 4, width: `${strike * 100}%` }} />
          </span>
        </span>
      </FB>
      <Chip x={1090} y={270} start={s(3, 0.05)} color={GRN} solid size={56}>
        +
      </Chip>
      <FB x={1000} y={380} start={dropAt}>
        <Tex tex="(x-k)(x-12)\le 0" size={64} />
      </FB>
      <Txt x={1300} y={480} start={dropAt + 12} size={56} color={GREY}>
        x ≠ 6
      </Txt>
      <Stage>
        <NLine f={f} o={ease(f, s(2, 0.55), 14)} holeO={ease(f, s(2, 0.55), 14)} dots />
      </Stage>
    </>
  );
};

// ---------- sol1-top ----------
const ZX = [470, 946, 1530];
const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const kx = 600;
  const jump = kv(f, [[0, 0], [s(4, 0.2), 1], [s(4, 0.65), 0]]);
  const kp = kx + (1650 - kx) * jump;
  const rows = [
    { y: 190, label: 'x-k', sg: ['−', '+', '+'], at: [s(2, 0.1), s(1, 0.1), s(2, 0.1)] },
    { y: 290, label: 'x-12', sg: ['−', '−', '+'], at: [s(2, 0.1), s(1, 0.1), s(2, 0.1)] },
    { y: 400, label: '(x-k)(x-12)', sg: ['+', '−', '+'], at: [s(2, 0.3), s(1, 0.45), s(2, 0.3)] },
  ];
  const mid = ease(f, s(1, 0.4), 14);
  const side = ease(f, s(2, 0.3), 14);
  return (
    <>
      <Stage>
        <rect x={kx} y={150} width={692} height={340} rx={20} fill={GRN} opacity={0.14 * mid * (1 - jump)} />
        <rect x={140} y={150} width={460} height={340} rx={20} fill={GREY} opacity={0.12 * side * (1 - jump)} />
        <rect x={1292} y={150} width={480} height={340} rx={20} fill={GREY} opacity={0.12 * side * (1 - jump)} />
        <NLine f={f} dots={false} labels={false} hole={null} />
        <Band a={Math.min((kp - 140) / 96, 12)} b={Math.max((kp - 140) / 96, 12)} hole={null} o={ease(f, s(3, 0.3), 14)} y={Y - 44} />
        <Flag x={X(12)} label="12" color={INK} />
        <Flag x={kp} label="k" color={VIO} />
        {[kx, X(12)].map((x, i) => (
          <circle key={i} cx={x} cy={Y} r={18} fill={GRN} opacity={ease(f, s(0, 0.4 + i * 0.2), 10) * (i === 0 ? 1 - jump : 1)} />
        ))}
      </Stage>
      <div style={{ opacity: 1 - jump }}>
        <Txt x={kx - 20} y={Y + 30} start={s(0, 0.4)} size={52} color={GRN}>
          0
        </Txt>
      </div>
      <Txt x={X(12) - 20} y={Y + 30} start={s(0, 0.6)} size={52} color={GRN}>
        0
      </Txt>
      <Chip x={1300} y={Y + 110} start={s(0, 0.8)} color={GREY} size={44}>
        x ≠ 6
      </Chip>
      {rows.map((r, ri) => (
        <div key={ri} style={{ opacity: 1 - jump }}>
          <FB x={ri === 2 ? 140 : 150} y={r.y + 8} start={s(0, 0.05)}>
            {ri === 2 ? <Txt x={0} y={0} start={-20} size={40} color={MUTED}>product</Txt> : <Tex tex={r.label} size={48} />}
          </FB>
          {r.sg.map((g, zi) => (
            <Txt key={zi} x={ZX[zi] - 30} y={r.y} start={r.at[zi]} size={ri === 2 ? 76 : 64} color={ri === 2 ? (g === '−' ? GRN : GREY) : INK}>
              {g}
            </Txt>
          ))}
        </div>
      ))}
      <Txt x={640} y={Y + 128} start={s(3, 0.45)} size={48} color={GRN}>
        both ends count, skip 6
      </Txt>
      <Txt x={160} y={520} start={cues(scene, 4, ['left or right'], 0)[0]} end={s(4, 0.95)} size={56} color={VIO}>
        left or right?
      </Txt>
    </>
  );
};

// ---------- sol1-left ----------
const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const w1 = cues(scene, 1, ['twelve', 'eleven', 'ten', 'nine', 'eight'], 0);
  const land = cues(scene, 1, ['k equals'], 0)[0];
  const sev = cues(scene, 2, ['seven'], 0)[0];
  const six = s(3, 0.15);
  const fiv = cues(scene, 4, ['every slide'], 0)[0];
  const four = fiv + 40;
  const kfs: [number, number][] = [[0, 8], [sev - 6, 7], [six, 6], [fiv, 5], [four, 4]];
  const kstate = f < s(2, 0) ? 8 : kstep(f, kfs);
  const phase1 = f < s(2, 0);
  const green = (n: number) => (phase1 ? n <= 12 && n >= 8 && f >= w1[12 - n] : n >= kstate && n <= 12 && n !== 6);
  const cnt = Array.from({ length: 18 }, (_, n) => (green(n) ? 1 : 0)).reduce((a: number, b: number) => a + b, 0);
  const kp = f < land ? 8 : kv(f, kfs);
  const hp = bump(f, s(2, 0.05), 30);
  return (
    <>
      <Stage>
        <NLine f={f} green={green} pulse={hp} />
        <Band a={kp} b={12} o={ease(f, land, 10)} />
        <Flag x={X(12)} label="12" color={INK} />
        <Flag x={X(kp)} label="k" color={VIO} o={ease(f, land - 12, 10)} />
        <path d={`M${X(12) - 40} ${Y - 190} L${X(8)} ${Y - 190}`} stroke={GREY} strokeWidth={8} strokeLinecap="round" opacity={ease(f, s(0, 0.4), 12) * fadeTo(f, w1[0], 0, 8)} />
        <path d={`M${X(8) + 14} ${Y - 214} L${X(8) - 12} ${Y - 190} L${X(8) + 14} ${Y - 166}`} stroke={GREY} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, s(0, 0.4), 12) * fadeTo(f, w1[0], 0, 8)} />
      </Stage>
      <Counter n={cnt} start={s(0, 0.05)} bad={cnt > 5} />
      <Chip x={X(8) - 70} y={Y - 290} start={land} end={s(2, 0)} color={GRN} size={52}>
        k = 8 ✓
      </Chip>
      <Chip x={140} y={130} start={s(2, 0)} color={GRN} size={44}>
        k = 8 ✓
      </Chip>
      <Chip x={X(7) - 90} y={Y - 290} start={sev} end={six - 4} color={RED} solid size={52}>
        too many
      </Chip>
      <Txt x={300} y={Y - 250} start={fiv} size={52} color={RED}>
        7, 8, 9, …
      </Txt>
    </>
  );
};

// ---------- sol1-right ----------
const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const w1 = cues(scene, 1, ['twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'], 0);
  const land = cues(scene, 1, ['five again'], 0)[0];
  const t15 = s(2, 0.05);
  const t17 = s(2, 0.68);
  const t16 = s(2, 1);
  const kfs: [number, number][] = [[0, 16], [t15, 15], [t17, 17], [t16, 16]];
  const phase1 = f < s(2, 0);
  const ks = kstep(f, kfs);
  const green = (n: number) => (phase1 ? n >= 12 && n <= 16 && f >= w1[n - 12] : n >= 12 && n <= ks);
  const cnt = Array.from({ length: 18 }, (_, n) => (green(n) ? 1 : 0)).reduce((a: number, b: number) => a + b, 0);
  const kp = f < land ? 16 : kv(f, kfs);
  return (
    <>
      <Stage>
        <NLine f={f} green={green} />
        <Band a={12} b={kp} o={ease(f, land, 10)} />
        <Flag x={X(12)} label="12" color={INK} />
        <Flag x={X(kp)} label="k" color={VIO} o={ease(f, land - 12, 10)} />
        <path d={`M${X(12) + 40} ${Y - 190} L${X(16)} ${Y - 190} M${X(16) - 14} ${Y - 214} L${X(16) + 12} ${Y - 190} L${X(16) - 14} ${Y - 166}`} stroke={GREY} strokeWidth={8} fill="none" strokeLinecap="round" opacity={ease(f, s(0, 0.5), 12) * fadeTo(f, w1[0], 0, 8)} />
      </Stage>
      <Counter n={cnt} start={s(0, 0.05)} bad={cnt > 5} />
      <Chip x={X(16) - 190} y={Y - 290} start={land} end={t15} color={GRN} size={52}>
        k = 16 ✓
      </Chip>
      <Chip x={X(16) - 190} y={Y - 290} start={t16 + 14} color={GRN} size={52}>
        k = 16 ✓
      </Chip>
      <Txt x={140} y={130} start={s(1, 0.5)} size={48} color={GRN}>
        k = 8 ✓
      </Txt>
    </>
  );
};

// ---------- sol1-total ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const rev = s(0, 0.9);
  const ans = cues(scene, 0, ['twenty-four'], 0)[0];
  const g8 = (n: number) => n >= 8 && n <= 12;
  return (
    <>
      <Stage>
        <NLine f={f} green={(n) => g8(n) || (n >= 12 && n <= 16 && n !== 12)} />
        <Band a={8} b={12} hole={null} y={Y - 110} o={ease(f, s(0, 0.05), 12)} h={26} />
        <Band a={12} b={16} hole={null} y={Y + 110} o={ease(f, s(0, 0.25), 12)} h={26} />
        <Flag x={X(12)} label="12" color={INK} />
      </Stage>
      <Txt x={X(8) - 150} y={Y - 180} start={s(0, 0.05)} size={52} color={VIO}>
        k = 8
      </Txt>
      <Txt x={X(16) - 50} y={Y + 150} start={s(0, 0.25)} size={52} color={VIO}>
        k = 16
      </Txt>
      <FB x={500} y={130} start={s(0, 0.1)}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 20 }}>
          <Tex tex="8+16=" size={120} />
          <span style={{ visibility: f >= ans ? 'visible' : 'hidden', transform: `scale(${pop(f, ans)})`, display: 'inline-block' }}>
            <Tex tex="24" size={120} />
          </span>
        </span>
      </FB>
      <FB x={1420} y={130} start={rev}>
        <span style={{ display: 'inline-block', transform: `scale(${pop(f, rev)})`, background: C.green, color: '#fff', borderRadius: 30, padding: '4px 36px', fontSize: 84, fontWeight: 900 }}>D · 24</span>
      </FB>
      <Chime at={s(0, 0.9)} />
    </>
  );
};

// ---------- sol2-distance ----------
const SolDistance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const g = (n: number) => n >= 8 && n <= 12 && f >= s(1, 0.1);
  return (
    <>
      <Stage>
        <NLine f={f} green={g} />
        <Flag x={X(12)} label="12" color={INK} />
        {/* bracket d */}
        <g opacity={ease(f, s(0, 0.45), 12)}>
          <path d={`M${X(8)} ${Y - 200} V${Y - 175} H${X(12)} V${Y - 200}`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
        {[8, 9, 10, 11].map((n, i) => (
          <Arc key={n} a={n} b={n + 1} y={Y - 30} color={VIO} o={ease(f, s(1, 0.1 + i * 0.12), 10)} label={`${i + 1}`} />
        ))}
        {[8, 9, 10, 11, 12].map((n, i) => (
          <g key={n} opacity={ease(f, s(1, 0.55 + i * 0.06), 10)}>
            <circle cx={X(n)} cy={Y + 150} r={30} fill={GRN} />
            <text x={X(n)} y={Y + 152} textAnchor="middle" dominantBaseline="central" fontFamily={NUN} fontWeight={900} fontSize={44} fill="#fff">
              {i + 1}
            </text>
          </g>
        ))}
      </Stage>
      <Txt x={(X(8) + X(12)) / 2 - 20} y={Y - 290} start={s(0, 0.45)} size={64} color={VIO}>
        d
      </Txt>
      <Txt x={X(8) - 60} y={Y - 260} start={s(0, 0.45)} size={56} color={VIO}>
        k
      </Txt>
      <FB x={140} y={130} start={s(2, 0.2)}>
        <Tex tex="\text{count}=d+1" size={96} />
      </FB>
      <Txt x={140} y={270} start={s(2, 0.6)} size={44} color={MUTED}>
        before taking out 6
      </Txt>
    </>
  );
};

// ---------- sol2-cases ----------
const SolCases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const l4 = s(4, 0);
  const l5 = s(5, 0);
  const a1 = ease(f, s(1, 0.1), 12) * fadeTo(f, s(2, 0.05), 0, 10);
  const a2 = ease(f, s(3, 0.1), 12);
  const lit = ease(f, s(3, 0.35), 12);
  const out = fadeTo(f, l5, 0, 10);
  const grey = ease(f, l4, 12);
  const g = () => false;
  return (
    <>
    <div style={{ opacity: out }}>
      <Stage>
        <NLine f={f} green={g} />
        <Flag x={X(12)} label="12" color={INK} />
        {[1, 2, 3, 4].map((i) => (
          <Arc key={`l${i}`} a={12 - i} b={13 - i} y={Y - 30} color={GRN} o={a1} />
        ))}
        {[1, 2, 3, 4].map((i) => (
          <Arc key={`r${i}`} a={11 + i} b={12 + i} y={Y - 30} color={GRN} o={a1} />
        ))}
        {[1, 2, 3, 4, 5].map((i) => (
          <Arc key={`L${i}`} a={12 - i} b={13 - i} y={Y + 110} color={AMB} o={a2 * (1 - 0.6 * grey)} up={false} />
        ))}
        {[1, 2, 3, 4, 5].map((i) => (
          <Arc key={`R${i}`} a={11 + i} b={12 + i} y={Y + 110} color={AMB} o={a2 * (1 - 0.6 * grey)} up={false} />
        ))}
        <Band a={7} b={12} hole={null} y={Y - 44} o={lit * 0.8} color={AMB} />
        <Band a={12} b={17} hole={null} y={Y - 74} o={lit * 0.8} color={AMB} />
        <Cross x={X(7)} y={Y - 110} o={ease(f, s(3, 0.7), 10)} />
        <Cross x={X(17)} y={Y - 110} o={ease(f, s(3, 0.8), 10)} />
        {[8, 16].map((n, i) => (
          <g key={n} opacity={ease(f, s(1, 0.55 + i * 0.2), 10)}>
            <circle cx={X(n)} cy={Y - 110} r={30} fill={GRN} />
            <path d={`M${X(n) - 14} ${Y - 110} l9 10 l19 -22`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </Stage>
      <div style={{ opacity: 1 }}>
        <FB x={140} y={120} start={s(0, 0.05)}>
          <div style={{ opacity: 1 - 0.55 * 0 }}>
            <Tex tex="\text{6 not in the list}" size={56} color={GRN} />
          </div>
        </FB>
        <FB x={140} y={210} start={s(0, 0.3)}>
          <Tex tex="d+1=5\ \Rightarrow\ d=4" size={60} />
        </FB>
        <div style={{ opacity: 1 - 0.7 * grey }}>
          <FB x={980} y={120} start={s(2, 0.05)}>
            <Tex tex="\text{6 in the list}" size={56} color={AMB} />
          </FB>
          <FB x={980} y={210} start={s(2, 0.3)}>
            <Tex tex="d+1-1=5\ \Rightarrow\ d=5" size={60} />
          </FB>
        </div>
        <FB x={560} y={360} start={s(4, 0.3)}>
          <Tex tex="8+16=24" size={100} />
        </FB>
      </div>
    </div>
    <Card x={300} y={220} w={1320} start={l5 + 8} color={VIO}>
      Slide: small numbers
    </Card>
    <Card x={300} y={420} w={1320} start={l5 + 40} color={GRN}>
      Distance: long lists
    </Card>
    </>
  );
};
const AMB = C.amber;

// ---------- traps ----------
const TrapCard: React.FC<{ y?: number; start: number; end?: number; letter: string; title: string; sub: string }> = ({ y = 120, start, end, letter, title, sub }) => (
  <FB x={140} y={y} start={start} end={end}>
    <div style={{ width: 1640, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '14px 30px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 24 }}>
      <div style={{ width: 80, height: 80, borderRadius: '50%', background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div>
        <div style={{ fontSize: 54, fontWeight: 900, color: RED, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 42, fontWeight: 800, color: INK, lineHeight: 1.25 }}>{sub}</div>
      </div>
    </div>
  </FB>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const ph = [s(0, 0), s(1, 0), s(2, 0), s(3, 0), s(4, 0)];
  const on = (i: number) => f >= ph[i] && (i === 4 || f < ph[i + 1]);
  const cB = ease(f, ph[2] + 70, 12) * (on(2) ? 1 : 0);
  const green = (n: number) => {
    if (on(0)) return n >= 8 && n <= 12;
    if (on(1)) return n >= 12 && n <= 16;
    if (on(2)) return n >= 8 && n <= 12;
    if (on(3)) return n >= 7 && n <= 12;
    return n >= 7 && n <= 12;
  };
  return (
    <>
      <Stage>
        <NLine f={f} green={green} />
        <Flag x={X(12)} label="12" color={INK} />
        <Flag x={X(8)} label="k" color={VIO} o={on(0) || on(2) ? 1 : 0} />
        <Flag x={X(16)} label="k" color={VIO} o={on(1) ? 1 : 0} />
        <Flag x={X(7)} label="k" color={VIO} o={on(3) || on(4) ? 1 : 0} />
        <Band a={8} b={12} o={on(0) || on(2) ? 1 : 0} />
        <Band a={12} b={16} o={on(1) ? 1 : 0} />
        <Band a={7} b={12} o={on(4) ? 1 : 0} hole={null} />
        {/* greyed unexplored side */}
        <g opacity={on(0) ? 1 : 0}>
          <rect x={X(13) - 20} y={Y - 52} width={X(16) - X(13) + 40} height={34} rx={17} fill={GREY} opacity={0.35} />
        </g>
        <g opacity={on(1) ? 1 : 0}>
          <rect x={X(8) - 20} y={Y - 52} width={X(11) - X(8) + 40} height={34} rx={17} fill={GREY} opacity={0.35} />
        </g>
        <Ring x={X(8)} y={Y} o={cB} />
        <Ring x={X(12)} y={Y} o={cB} />
      </Stage>
      <Txt x={X(14) - 20} y={Y - 280} start={ph[0] + 30} end={ph[1]} size={110} color={GREY}>
        ?
      </Txt>
      <Txt x={X(9) - 20} y={Y - 280} start={ph[1] + 30} end={ph[2]} size={110} color={GREY}>
        ?
      </Txt>
      <TrapCard start={ph[0]} end={ph[1]} letter="A" title="8" sub="only the left of 12" />
      <TrapCard start={ph[1]} end={ph[2]} letter="B" title="16" sub="only the right of 12" />
      <TrapCard start={ph[2]} end={ph[3]} letter="C" title="20" sub="you'd get that from 8 + 12, the two ends of one list" />
      <TrapCard start={ph[3]} letter="E" title="31" sub="you'd get that if k = 7 also worked" />
      <FB x={140} y={310} start={ph[2] + 20} end={ph[3]}>
        <Tex tex="8+12=20" size={96} color={RED} />
      </FB>
      <Chip x={900} y={340} start={ph[2] + 70} end={ph[3]} color={RED} size={46}>
        k = 12 → only x = 12, count 1
      </Chip>
      <FB x={140} y={310} start={ph[3] + 10}>
        <Tex tex="8+16+7=31" size={96} color={RED} />
      </FB>
      <FB x={1050} y={330} start={ph[3] + 40}>
        <span style={{ position: 'relative', fontSize: 64, fontWeight: 900, color: RED }}>
          6 − 1 = 5 ?
          <span style={{ position: 'absolute', left: -8, top: 36, height: 8, display: f >= ph[4] + 60 ? 'block' : 'none', background: RED, borderRadius: 4, width: `${ease(f, ph[4] + 60, 12) * 100}%` }} />
        </span>
      </FB>
      <Txt x={140} y={Y + 105} start={ph[4] + 20} size={48} color={GRN}>
        7 to 12: six integers, no hole
      </Txt>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y: number; hi?: number }> = ({ y }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <div style={{ position: 'absolute', left: 140, top: y, width: 1640, height: 470, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <Frac x={380} y={50} size={72} a="10" h="7" start={-30} />
      <div style={{ position: 'absolute', left: 44, top: 330, fontSize: 48, fontWeight: 700, color: INK }}>
        <span style={{ color: VIO, fontWeight: 900 }}>k</span> is an integer. Exactly 4 integers x.
      </div>
      <div style={{ position: 'absolute', left: 44, top: 388, fontSize: 48, fontWeight: 700, color: INK }}>
        What is the sum of all possible values of <span style={{ color: VIO, fontWeight: 900 }}>k</span>?
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p10 = bump(f, s(0, 0.4), 26);
  const p7 = bump(f, s(0, 0.7), 26);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 130, width: 1640, height: 420, boxSizing: 'border-box', background: '#fff', borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        <div style={{ position: 'absolute', left: 340, top: 40, display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ padding: '2px 22px', borderRadius: 18, transform: `scale(${1 + 0.12 * p10})`, background: p10 > 0 ? `${AMB}33` : 'transparent' }}>
              <Tex tex={`(x-${kTex(VIO)})(x-10)`} size={80} />
            </div>
            <div style={{ height: 6, alignSelf: 'stretch', background: INK, margin: '6px 0' }} />
            <div style={{ padding: '2px 22px', borderRadius: 18, transform: `scale(${1 + 0.12 * p7})`, background: p7 > 0 ? `${AMB}33` : 'transparent' }}>
              <Tex tex="(x-7)^2" size={80} />
            </div>
          </div>
          <Tex tex="\le 0" size={80} />
        </div>
      </div>
      <FB x={190} y={450} start={s(0, 0.8)}>
        <span style={{ fontSize: 48, fontWeight: 700 }}>
          <span style={{ color: VIO, fontWeight: 900 }}>k</span> is an integer.
        </span>
      </FB>
      <FB x={140} y={600} start={s(1, 0.05)}>
        <span style={{ fontSize: 56, fontWeight: 700 }}>
          <Mark on={s(1, 0.15)}>exactly 4 integers x</Mark>
        </span>
      </FB>
      <FB x={140} y={700} start={s(1, 0.05)}>
        <span style={{ fontSize: 56, fontWeight: 700 }}>
          What is the <Mark on={s(1, 0.65)}>sum of all possible values of k</Mark>?
        </span>
      </FB>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={130} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: '960px 740px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={740} tick={TICK} />
    </div>
  </>
);

// ---------- variant-sol ----------
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const HOLE = 7;
  const w1 = cues(scene, 1, ['ten', 'eleven', 'twelve', 'thirteen'], 0);
  const w2 = cues(scene, 2, ['ten', 'nine', 'eight'], 0);
  const hop = cues(scene, 3, ['land on six'], 0)[0];
  const rev = cues(scene, 4, ['nineteen'], 0)[0];
  const l2 = s(2, 0);
  const l3 = s(3, 0);
  const green = (n: number) => {
    if (f < l2) return n >= 10 && n <= 13 && f >= w1[n - 10];
    if (f < l3) return n >= 8 && n <= 10 && f >= w2[10 - n];
    return (n === 6 && f >= hop + 5) || (n >= 8 && n <= 10);
  };
  const cnt = Array.from({ length: 18 }, (_, n) => (green(n) ? 1 : 0)).reduce((a: number, b: number) => a + b, 0);
  const kfs: [number, number][] = [[0, 13], [l2, 8], [hop, 6]];
  const kp = f < s(1, 0.3) ? 10 : kv(f, [[0, 13], [l2 + 10, 8], [hop, 6]]);
  const show = f >= s(1, 0.3) ? 1 : 0;
  void kfs;
  return (
    <>
      <Stage>
        <NLine f={f} hole={HOLE} green={green} pulse={bump(f, l2 + 40, 28)} holeO={ease(f, 0, 10)} />
        <Band a={10} b={13} hole={null} o={ease(f, w1[3], 10) * fadeTo(f, l2, 0, 10)} />
        <Band a={8} b={10} hole={null} o={ease(f, w2[2], 10) * fadeTo(f, l3, 0, 10)} />
        <Band a={8} b={10} hole={null} o={ease(f, l3, 10)} />
        <Band a={6} b={6.0} hole={null} o={0} />
        <Flag x={X(10)} label="10" color={INK} />
        <Flag x={X(kp)} label="k" color={VIO} o={show * (f < l2 ? ease(f, w1[3], 8) : f < l3 ? ease(f, w2[2], 8) : 1)} />
      </Stage>
      <Counter n={cnt} start={s(0, 0.2)} />
      <Chip x={X(13) - 80} y={Y - 290} start={w1[3] + 10} end={l2} color={GRN} size={52}>
        k = 13 ✓
      </Chip>
      <Chip x={X(6) - 60} y={Y - 290} start={hop + 18} end={s(5, 0)} color={GRN} size={52}>
        k = 6 ✓
      </Chip>
      <Txt x={140} y={270} start={l3 + 10} size={48} color={GRN}>
        k = 13 ✓
      </Txt>
      <FB x={600} y={130} start={s(4, 0.1)}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 24 }}>
          <Tex tex="6+13=" size={100} />
          <span style={{ visibility: f >= rev ? 'visible' : 'hidden', transform: `scale(${pop(f, rev)})`, display: 'inline-block', background: C.green, color: '#fff', borderRadius: 26, padding: '0 30px', fontSize: 96, fontWeight: 900 }}>19</span>
        </span>
      </FB>
      <Txt x={560} y={Y + 105} start={hop + 40} end={s(4, 0)} size={48} color={GRN}>
        list: 6, 8, 9, 10
      </Txt>
      <FB x={600} y={300} start={s(5, 0.1)}>
        <Tex tex="7+13=20" size={72} color={RED} />
      </FB>
      <Txt x={600} y={410} start={s(5, 0.35)} size={48} color={RED}>
        k = 7: only 8, 9, 10
      </Txt>
      <Chime at={s(4, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const c1 = s(1, 0);
  const o = fadeTo(f, c1, 0, 10);
  return (
    <>
      <FB x={400} y={200} start={s(0, 0.15)} end={c1}>
        <Tex tex="(x-6)^2" size={110} />
      </FB>
      <Txt x={1000} y={220} start={s(0, 0.55)} end={c1} size={72} color={GRN}>
        → + or a hole
      </Txt>
      <div style={{ opacity: 0 * o }} />
      <Stage>
        <NLine f={f} o={ease(f, c1 + 4, 14)} />
        <g opacity={ease(f, c1 + 10, 12)}>
          <Flag x={X(8)} label="k" color={VIO} />
          <Flag x={X(12)} label="12" color={INK} />
          <path d={`M${X(12) + 100} ${Y - 190} L${X(15)} ${Y - 190} M${X(15) - 14} ${Y - 214} L${X(15) + 12} ${Y - 190} L${X(15) - 14} ${Y - 166}`} stroke={GREY} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d={`M${X(12) - 40} ${Y - 190} L${X(10)} ${Y - 190} M${X(10) + 14} ${Y - 214} L${X(10) - 12} ${Y - 190} L${X(10) + 14} ${Y - 166}`} stroke={GREY} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Stage>
      <SignOff start={s(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bottom': SolBottom,
  'sol1-top': SolTop,
  'sol1-left': SolLeft,
  'sol1-right': SolRight,
  'sol1-total': SolTotal,
  'sol2-distance': SolDistance,
  'sol2-cases': SolCases,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: the inequality with a violet k and five green dots; no line, hole, k value or choices ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>One k?</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>More?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 48 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', background: '#fff', borderRadius: 28, padding: '28px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={`(x-${kTex(VIO)})(x-12)`} size={52} />
          <div style={{ height: 6, alignSelf: 'stretch', background: INK, margin: '6px 0' }} />
          <Tex tex="(x-6)^2" size={52} />
        </div>
        <Tex tex="\le 0" size={52} />
      </div>
      <div style={{ display: 'flex', gap: 22 }}>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} style={{ width: 66, height: 66, borderRadius: '50%', background: GRN }} />
        ))}
      </div>
    </div>
  </ThumbFrame>
);
