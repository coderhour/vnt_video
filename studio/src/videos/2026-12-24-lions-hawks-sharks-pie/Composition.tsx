import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-lions-hawks-sharks-pie';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const LIO = '#f5a524';
const HAW = '#7b61ff';
const SHA = '#0cc281';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (tokens as in words.json: lowercase, hyphens kept). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/);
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 52, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Text that gets a red strike-through at frame `on`. */
const Strike: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ textDecoration: f >= on ? 'line-through' : 'none', textDecorationThickness: 7, textDecorationColor: RED }}>{children}</span>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the pie ----------
type PieDef = { vals: number[]; cols: string[]; names: string[]; out: boolean[]; rho: number[] };
const PIE: PieDef = { vals: [14, 29, 57], cols: [LIO, HAW, SHA], names: ['Lions', 'Hawks', 'Sharks'], out: [false, false, false], rho: [0.72, 0.62, 0.58] };
const VPIE: PieDef = { vals: [9, 36, 55], cols: [LIO, HAW, SHA], names: ['chess', 'art', 'music'], out: [true, false, false], rho: [0, 0.62, 0.6] };

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin(rad(deg)), cy - r * Math.cos(rad(deg))];
const wedge = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a1);
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
};

const Pie: React.FC<{
  def: PieDef; cx: number; cy: number; r: number; drawAt?: number[]; nameAt?: number[]; pctAt?: number[]; aboutAt?: number; noLabels?: boolean; fs?: number;
  pull?: { i: number; at: number; end?: number }; labHide?: number; cut?: number; dots?: number[]; copies?: { s: number; at: number[] }[]; copiesEnd?: number; end?: number;
}> = ({ def, cx, cy, r, drawAt = [-100, -100, -100], nameAt = [-100, -100, -100], pctAt = [-100, -100, -100], aboutAt = INF, noLabels = false, fs = 48, pull, labHide = INF, cut = INF, dots = [], copies = [], copiesEnd = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cum = def.vals.reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0]).map((v) => (v / 100) * 360);
  const off = (i: number) => {
    if (!pull || pull.i !== i) return [0, 0];
    const mid = (cum[i] + cum[i + 1]) / 2;
    const d = 0.1 * r * ease(f, pull.at, 12) * (1 - ease(f, pull.end ?? INF, 10));
    return [d * Math.sin(rad(mid)), -d * Math.cos(rad(mid))];
  };
  const hide = 1 - ease(f, labHide, 8);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {def.vals.map((v, i) => {
          const p = ease(f, drawAt[i], 16);
          if (p <= 0) return null;
          const [ox, oy] = off(i);
          return <path key={i} d={wedge(cx + ox, cy + oy, r, cum[i], cum[i] + (cum[i + 1] - cum[i]) * p)} fill={def.cols[i]} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />;
        })}
        {f < copiesEnd && copies.map((c, k) => {
          const span = (cum[c.s + 1] - cum[c.s]) / 2;
          return [0, 1].map((h) => (
            <path key={`${k}-${h}`} d={wedge(cx, cy, r - 8, cum[c.s] + h * span + 1.5, cum[c.s] + (h + 1) * span - 1.5)} fill="none" stroke="#fff" strokeWidth={8} strokeDasharray="16 12" strokeLinejoin="round" opacity={ease(f, c.at[h], 10)} />
          ));
        })}
        {f >= cut - 1 &&
          Array.from({ length: 7 }, (_, k) => {
            const [x, y] = pt(cx, cy, r, (k * 360) / 7);
            return <line key={k} x1={cx} y1={cy} x2={x} y2={y} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={ease(f, cut, 10)} />;
          })}
        {dots.map((d, k) => {
          const [x, y] = pt(cx, cy, 0.74 * r, ((k + 0.5) * 360) / 7);
          return f >= d ? <circle key={k} cx={x} cy={y} r={20 * Math.min(1.1, pop(f, d))} fill="#fff" stroke={C.ink} strokeWidth={6} /> : null;
        })}
      </svg>
      {!noLabels &&
        def.vals.map((v, i) => {
          if (f < Math.min(nameAt[i], pctAt[i])) return null;
          const mid = (cum[i] + cum[i + 1]) / 2;
          const [ox, oy] = off(i);
          const [lx, ly] = def.out[i] ? pt(cx + ox, cy + oy, r + 62, mid) : pt(cx + ox, cy + oy, def.rho[i] * r, mid);
          const nm = <span style={{ opacity: ease(f, nameAt[i], 8), display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, nameAt[i]))})` }}>{def.names[i]}</span>;
          const pc = (
            <span style={{ opacity: ease(f, pctAt[i], 8), display: 'inline-block', position: 'relative', transform: `translateX(${16 * ease(f, aboutAt, 8)}px) scale(${Math.min(1.12, pop(f, pctAt[i]))})` }}>
              <span style={{ position: 'absolute', right: '100%', marginRight: 4, opacity: ease(f, aboutAt, 8) }}>≈</span>
              {v}%
            </span>
          );
          return (
            <div key={i} style={{ position: 'absolute', left: lx, top: ly, transform: 'translate(-50%, -50%)', fontSize: fs, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap', textAlign: 'center', color: def.out[i] ? def.cols[i] : '#fff', opacity: hide }}>
              {def.out[i] ? (
                <>
                  {nm} {pc}
                </>
              ) : (
                <>
                  {nm}
                  <br />
                  {pc}
                </>
              )}
            </div>
          );
        })}
    </div>
  );
};
const PX = 320, PY = 520, PR = 260; // the pie before the pause

// ---------- question card + choice row ----------
const CH = ['7', '14', '21', '50', '100'];
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number }> = ({ pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 16px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

const QBlock: React.FC<{ x?: number; y: number; w: number; m?: number[]; pulses?: number[] }> = ({ x = 640, y, w, m = [INF, INF, INF], pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Some students voted for one of {mk(m[0], 'three team names')}. The pie chart shows the results, with each percent {mk(m[1], 'rounded to the nearest whole percent')}. What is the {mk(m[2], 'smallest possible number')} of students who voted?
      </div>
      <div style={fadeUp(f, 0, 8)}>
        <ChoiceRow pulses={pulses} />
      </div>
    </div>
  );
};

// ---------- the window strip ----------
const X0 = 260, X1 = 1660;
type PinDef = { v: number; frac: string; lab: string; at: number; ok: boolean; ghost?: number; ring?: boolean };
const WStrip: React.FC<{
  cy: number; lo: number; hi: number; col: string; band: [number, number]; bandAt: number; labs?: [string, string]; labAt?: [number, number]; roundAt: number; roundTxt: string;
  pre?: { v: number; label: string; at: number; end: number }; pins?: PinDef[]; start?: number; end?: number;
}> = ({ cy, lo, hi, col, band, bandAt, labs, labAt = [INF, INF], roundAt, roundTxt, pre, pins = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (v: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);
  const p = ease(f, start, 22);
  const bp = ease(f, bandAt, 24);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: X0, top: cy - 4, width: (X1 - X0) * p, height: 8, borderRadius: 4, background: MET }} />
      {Array.from({ length: hi - lo + 1 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: px(lo + k) - 2, top: cy - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: px(lo + k) - X0 <= (X1 - X0) * p + 1 ? 1 : 0 }} />
      ))}
      {pre && f >= pre.at && f < pre.end && (
        <>
          <div style={{ position: 'absolute', left: px(pre.v) - 14, top: cy - 14, width: 28, height: 28, borderRadius: '50%', background: VIO, transform: `scale(${pop(f, pre.at)})` }} />
          <div style={{ position: 'absolute', left: px(pre.v) - 90, top: cy + 44, width: 180, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, pre.at, 8) * (1 - ease(f, pre.end - 6, 6)) }}>{pre.label}</div>
        </>
      )}
      {f >= bandAt && (
        <>
          <div style={{ position: 'absolute', left: px(band[0]), top: cy - 32, width: (px(band[1]) - px(band[0])) * bp, height: 64, background: `${col}55`, borderTop: `5px solid ${col}`, borderBottom: `5px solid ${col}`, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: px(band[0]) - 16, top: cy - 16, width: 32, height: 32, borderRadius: '50%', background: col, transform: `scale(${pop(f, bandAt)})` }} />
          <div style={{ position: 'absolute', left: px(band[1]) - 16, top: cy - 16, width: 32, height: 32, borderRadius: '50%', background: '#fff', border: `6px solid ${col}`, boxSizing: 'border-box', transform: `scale(${pop(f, bandAt + 20)})` }} />
        </>
      )}
      {labs &&
        [0, 1].map((k) => (
          <div key={k} style={{ position: 'absolute', left: k === 0 ? px(band[0]) + 22 - 220 : px(band[1]) - 22, top: cy + 46, width: 220, textAlign: k === 0 ? 'right' : 'left', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, labAt[k], 8) }}>{labs[k]}</div>
        ))}
      <div style={{ position: 'absolute', left: (px(band[0]) + px(band[1])) / 2 - 300, top: cy + 120, width: 600, textAlign: 'center', fontSize: 52, fontWeight: 800, color: col, opacity: ease(f, roundAt, 10) }}>{roundTxt}</div>
      {pins.map((pn, i) => {
        if (f < pn.at) return null;
        const x = px(pn.v);
        const ghost = pn.ghost !== undefined && f >= pn.ghost;
        const colr = pn.ok ? OK : RED;
        const a = ease(f, pn.at, 10);
        if (ghost) {
          return (
            <div key={i} style={{ opacity: 0.25 }}>
              <div style={{ position: 'absolute', left: x - 3, top: cy - 70, width: 6, height: 56, background: colr }} />
              <div style={{ position: 'absolute', left: x - 12, top: cy - 12, width: 24, height: 24, borderRadius: '50%', background: colr }} />
            </div>
          );
        }
        const drop = (1 - a) * -60;
        const sc = pn.ring ? pop(f, pn.at) : 1;
        return (
          <div key={i} style={{ opacity: a }}>
            {pn.frac && (
              <div style={{ position: 'absolute', left: x - 130, top: cy - 300 + drop, width: 260, textAlign: 'center', transform: `scale(${Math.min(1.1, sc)})` }}>
                <Tex tex={pn.frac} size={56} color={C.ink} />
              </div>
            )}
            <div style={{ position: 'absolute', left: x - 130, top: cy - 132 + drop, width: 260, textAlign: 'center', fontSize: 52, fontWeight: 900, color: colr, whiteSpace: 'nowrap' }}>{pn.lab}</div>
            <div style={{ position: 'absolute', left: x - 3, top: cy - 72 + drop * 0.4, width: 6, height: 58, background: colr }} />
            <div style={{ position: 'absolute', left: x - 14, top: cy - 14, width: 28, height: 28, borderRadius: '50%', background: colr, boxShadow: pn.ring ? `0 0 ${14 + 14 * Math.sin(f / 4)}px ${colr}` : 'none' }} />
            {pn.ring && <div style={{ position: 'absolute', left: x - 36, top: cy - 36, width: 72, height: 72, borderRadius: '50%', border: `5px solid ${OK}`, opacity: 1 - ease(f, pn.at + 6, 24), transform: `scale(${1 + ease(f, pn.at, 24)})`, boxSizing: 'border-box' }} />}
          </div>
        );
      })}
    </div>
  );
};
const pxs = (v: number, lo: number, hi: number) => X0 + ((v - lo) / (hi - lo)) * (X1 - X0);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'small');
  return (
    <>
      <Pie def={PIE} cx={960} cy={500} r={310} noLabels drawAt={[wf(scene, 0, 'three'), wf(scene, 0, 'slices'), wf(scene, 0, 'three', 1)]} />
      {f >= q && (
        <div style={{ position: 'absolute', left: 1450, top: 380, width: 150, height: 150, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, q)})` }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (a: number, b: number) => a + (b - a) * k;
  const p5 = wf(scene, 4, 'five');
  const pulses = [0, 1, 2, 3, 4].map((i) => p5 + 8 + i * 8);
  return (
    <>
      <Pie def={PIE} cx={L(960, PX)} cy={L(500, PY)} r={L(310, PR)} drawAt={[-100, -100, -100]}
        nameAt={[wf(scene, 1, 'lions'), wf(scene, 1, 'hawks'), wf(scene, 1, 'sharks')]} pctAt={[wf(scene, 2, 'fourteen'), wf(scene, 2, 'twenty-nine'), wf(scene, 2, 'fifty-seven')]} />
      <QBlock y={130} w={1240} m={[wf(scene, 1, 'team'), wf(scene, 3, 'rounded'), wf(scene, 4, 'smallest')]} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Pie def={PIE} cx={PX} cy={PY} r={PR} aboutAt={wf(scene, 0, 'close')} />
    <QBlock y={130} w={1240} />
    <Chip x={640} y={580} start={wf(scene, 0, 'only')} color={VIO} soft size={50}>Rounded = only CLOSE to the real share</Chip>
    <Chip x={640} y={690} start={wf(scene, 1, 'smallest')} color={C.primary} soft size={50}>Goal: fewest voters, every share fits</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Pie def={PIE} cx={PX} cy={PY} r={PR} />
    <QBlock y={130} w={780} />
    <Countdown scene={scene} seconds={5} x={1655} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: window ----------
const CY = 500;
const Window: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const S = (v: number) => pxs(v, 10, 21);
  const pins: PinDef[] = [
    { v: 9.2, frac: T`\text{0 fans}`, lab: '0%', at: wf(scene, 2, 'zero'), ok: false, ghost: L(3) },
    { v: 100 / 6, frac: T`\dfrac{1}{6}`, lab: '≈ 17%', at: wf(scene, 3, 'seventeen'), ok: false, ghost: wf(scene, 4, 'twenty') },
    { v: 20, frac: T`\dfrac{1}{5}`, lab: '20%', at: wf(scene, 4, 'twenty'), ok: false },
  ];
  return (
    <>
      <Pie def={PIE} cx={520} cy={290} r={100} noLabels pull={{ i: 0, at: wf(scene, 0, 'lions') }} />
      <Label x={660} y={255} center={false} start={wf(scene, 0, 'smallest')} end={L(1)} size={52} color={LIO}>smallest slice → fewest fans</Label>
      <WStrip cy={CY} lo={10} hi={21} col={LIO} band={[13.5, 14.5]} bandAt={wf(scene, 1, 'thirteen')} labs={['13½%', '14½%']} labAt={[wf(scene, 1, 'thirteen'), wf(scene, 1, 'fourteen', 1)]} roundAt={wf(scene, 1, 'less')} roundTxt="rounds to 14%"
        pre={{ v: 14, label: '14%', at: wf(scene, 1, 'fourteen'), end: wf(scene, 1, 'thirteen') }} pins={pins} />
      <Label x={S(100 / 6)} y={CY + 190} start={wf(scene, 3, 'too')} end={wf(scene, 4, 'twenty')} size={52} color={RED}>too high</Label>
      <Win from={wf(scene, 4, 'higher')} to={INF}>
        <div style={{ position: 'absolute', left: 1700, top: CY - 30, fontSize: 90, fontWeight: 900, color: RED, lineHeight: 1 }}>→</div>
        <Label x={1730} y={CY + 60} start={0} size={52} color={RED}>higher</Label>
      </Win>
      <Label x={960} y={CY + 250} start={wf(scene, 5, 'six')} size={60} weight={900} color={RED}>
        <Strike on={wf(scene, 5, 'work')}>6 or fewer students</Strike>
      </Label>
    </>
  );
};

// ---------- check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seven = wf(scene, 4, 'seven');
  const cols = [
    { cx: 330, name: 'Lions', col: LIO, votes: '1 vote', nAt: wf(scene, 0, 'fan'), at: wf(scene, 0, 'fourteen'), tick: wf(scene, 0, 'fits'), tex: T`\approx 14\%`, tex2: T`\dfrac{1}{7} \to 14\%` },
    { cx: 960, name: 'Hawks', col: HAW, votes: '2 votes', nAt: wf(scene, 1, 'two'), at: wf(scene, 1, 'twenty-nine'), tick: wf(scene, 1, 'yes'), tex: T`\approx 29\%`, tex2: T`\dfrac{2}{7} \to 29\%` },
    { cx: 1590, name: 'Sharks', col: SHA, votes: '4 votes', nAt: wf(scene, 2, 'four'), at: wf(scene, 2, 'fifty-seven'), tick: wf(scene, 2, 'yes'), tex: T`\approx 57\%`, tex2: T`\dfrac{4}{7} \to 57\%` },
  ];
  const nameAt = [wf(scene, 0, 'now'), wf(scene, 1, 'hawks'), wf(scene, 2, 'sharks')];
  const cells = [0, 1, 1, 2, 2, 2, 2];
  const eqA: Part[] = [[T`1`, wf(scene, 3, 'one')], [T`+ 2`, wf(scene, 3, 'two')], [T`+ 4`, wf(scene, 3, 'four')], [T`= \,?`, wf(scene, 3, 'counts')]];
  const done = lineEnd(scene, 4);
  // one window per team; the pin sits at the exact share of 7
  const strips = [
    { lo: 10, p: 14, v: 100 / 7 },
    { lo: 25, p: 29, v: 200 / 7 },
    { lo: 53, p: 57, v: 400 / 7 },
  ];
  return (
    <>
      {strips.map((w, i) => {
        const a = i === 0 ? -60 : at(scene, i);
        return (
          <WStrip key={w.p} cy={640} lo={w.lo} hi={w.lo + 11} col={cols[i].col} band={[w.p - 0.5, w.p + 0.5]} bandAt={a} roundAt={a} roundTxt={`rounds to ${w.p}%`} start={a} end={at(scene, i + 1)}
            pins={[{ v: w.v, frac: '', lab: `≈ ${w.p}%`, at: cols[i].at, ok: true, ring: true }]} />
        );
      })}
      <Chip x={190} y={335} start={wf(scene, 0, 'add')} end={at(scene, 1)} color={VIO} soft size={52}>+1 student</Chip>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.cx - 300, top: 135, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, color: c.col, whiteSpace: 'nowrap' }}>
            <span style={{ opacity: ease(f, nameAt[i], 8) }}>{c.name}</span>
            <span style={{ color: C.ink, opacity: ease(f, c.nAt, 8) }}>· {c.votes}</span>
          </div>
          <div style={{ position: 'relative', height: 120, width: 600, display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'absolute', top: 0, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: (1 - ease(f, seven, 6)) * ease(f, c.at, 8) }}>
              <Tex tex={c.tex} size={64} color={C.ink} />
            </div>
            <div style={{ position: 'absolute', top: 10, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, seven + 4, 8) }}>
              <Tex tex={c.tex2} size={64} color={C.ink} />
            </div>
            <span style={{ position: 'absolute', right: 20, top: 38 * ease(f, seven, 8), fontSize: 70, fontWeight: 900, color: OK, opacity: ease(f, c.tick, 6), transform: `scale(${pop(f, c.tick)})` }}>✓</span>
          </div>
        </div>
      ))}
      <EqSplit x={960} y={400} center parts={eqA} size={72} end={seven} />
      <EqSplit x={960} y={400} center parts={[[T`1`, seven - 1], [T`+ 2`, seven - 1], [T`+ 4`, seven - 1], [T`= 7`, seven]]} size={72} lastColor={OK} />
      {f >= seven && (
        <div style={{ position: 'absolute', left: 613, top: 530, display: 'flex', gap: 6 }}>
          {cells.map((g, i) => {
            const a0 = seven + i * 4;
            return <div key={i} style={{ width: 94, height: 74, borderRadius: 14, background: [LIO, HAW, SHA][g], opacity: ease(f, a0, 6), transform: `scale(${Math.min(1.05, pop(f, a0))})` }} />;
          })}
        </div>
      )}
      <div style={{ position: 'absolute', left: 560, top: 690, opacity: ease(f, at(scene, 3), 10) }}>
        <ChoiceRow greenAt={seven} />
      </div>
      <Confetti x={780} y={730} start={done - 20} seed={13} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: compare the slices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const RX = 820;
  const eq = (y: number, tex: string, a: number, end: number) => <EqSplit x={RX} y={y} parts={[[tex, a]]} end={end} size={64} />;
  const dots = [0, 1, 2, 3, 4, 5, 6].map((k) => wf(scene, 3, 'one', 0, 0, 10 + k * 7));
  const fr = [
    { tex: T`\dfrac{1}{7} \to 14\%`, a: wf(scene, 4, 'one'), y: 130 },
    { tex: T`\dfrac{2}{7} \to 29\%`, a: wf(scene, 4, 'two'), y: 355 },
    { tex: T`\dfrac{4}{7} \to 57\%`, a: wf(scene, 4, 'four'), y: 580 },
  ];
  const ok = wf(scene, 4, 'all');
  return (
    <>
      <Pie def={PIE} cx={420} cy={520} r={PR} labHide={L(1)} copiesEnd={L(3)} cut={wf(scene, 3, 'seven')} dots={dots}
        copies={[
          { s: 1, at: [wf(scene, 1, 'twice'), wf(scene, 1, 'twice', 0, 0, 14)] },
          { s: 2, at: [wf(scene, 1, 'twice', 1), wf(scene, 1, 'twice', 1, 0, 14)] },
        ]} />
      <Label x={RX} y={170} center={false} start={wf(scene, 0, 'compare')} end={L(1)} size={60} weight={900} color={VIO}>compare the slices</Label>
      {eq(170, T`\textcolor{#f5a524}{14\%} \times 2 \approx \textcolor{#7b61ff}{29\%}`, wf(scene, 1, 'twenty-nine'), L(3))}
      {eq(290, T`\textcolor{#7b61ff}{29\%} \times 2 \approx \textcolor{#0cc281}{57\%}`, wf(scene, 1, 'fifty-seven'), L(3))}
      <Chip x={RX} y={430} start={wf(scene, 2, 'lions')} end={L(3)} color={LIO} size={52}>1 Lions fan</Chip>
      <Chip x={RX} y={530} start={wf(scene, 2, 'two')} end={L(3)} color={HAW} size={52}>2 Hawks fans</Chip>
      <Chip x={RX} y={630} start={wf(scene, 2, 'four')} end={L(3)} color={SHA} size={52}>4 Sharks fans</Chip>
      <Label x={RX} y={170} center={false} start={wf(scene, 3, 'seven')} end={L(4)} size={64} weight={900} color={VIO}>7 equal parts</Label>
      <Label x={RX} y={290} center={false} start={wf(scene, 3, 'student')} end={L(4)} size={60} weight={800}>1 student in each part</Label>
      <Chip x={RX} y={420} start={wf(scene, 3, 'seven', 1)} end={L(4)} color={OK} size={60}>7 students</Chip>
      {fr.map((r, i) => (
        <EqSplit key={i} x={RX} y={r.y} size={64} end={wf(scene, 5, 'fast')} parts={[[r.tex, r.a], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, ok + i * 6]]} />
      ))}
      <Win from={wf(scene, 5, 'fast')} to={INF}>
        <Chip x={RX} y={360} start={wf(scene, 5, 'fast')} color={VIO} soft size={52}>Compare slices → find it fast</Chip>
        <Chip x={RX} y={500} start={wf(scene, 5, 'proves')} color={C.primary} soft size={52}>Smallest slice first → prove it</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cardY = 170;
  const head = (letter: string, val: string, start: number, end: number) => (
    <Label x={140} y={cardY + 20} center={false} start={start} end={end} size={64} weight={900} color={RED}>{letter}<span style={{ color: C.ink, marginLeft: 22 }}>{val}</span></Label>
  );
  const row = (i: number, tex: string, a: number, end: number) => (
    <div key={`${tex}`} style={{ position: 'absolute', left: 140 + i * 545, top: cardY + 140, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', opacity: ease(f, a, 8) * (f < end ? 1 : 1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={60} color={C.ink} />
      <span style={{ fontSize: 60, fontWeight: 900, color: OK }}>✓</span>
    </div>
  );
  const ladder = [26, 28, 29, 30];
  const lAt = [wf(scene, 2, 'even'), wf(scene, 2, 'even', 0, 0, 8), wf(scene, 2, 'twenty-nine'), wf(scene, 2, 'even', 0, 0, 16)];
  return (
    <>
      {/* B */}
      <Card x={100} y={cardY} w={1720} h={580} start={L(0)} end={L(1)} />
      {head('B', '14', wf(scene, 0, 'fourteen'), L(1))}
      {row(0, T`\dfrac{2}{14} \to 14\%`, wf(scene, 0, 'two'), L(1))}
      {row(1, T`\dfrac{4}{14} \to 29\%`, wf(scene, 0, 'four'), L(1))}
      {row(2, T`\dfrac{8}{14} \to 57\%`, wf(scene, 0, 'eight'), L(1))}
      <Label x={140} y={cardY + 330} center={false} start={wf(scene, 0, 'copies')} end={L(1)} size={56} weight={800}>same number as the Lions' 14%</Label>
      <Label x={140} y={cardY + 440} center={false} start={wf(scene, 0, 'fit')} end={L(1)} size={56} weight={900} color={RED}>fits, but not the smallest</Label>
      {/* C */}
      <Card x={100} y={cardY} w={1720} h={580} start={L(1)} end={L(2)} />
      {head('C', '21', wf(scene, 1, 'twenty-one'), L(2))}
      {row(0, T`\dfrac{3}{21} \to 14\%`, wf(scene, 1, 'three'), L(2))}
      {row(1, T`\dfrac{6}{21} \to 29\%`, wf(scene, 1, 'six'), L(2))}
      {row(2, T`\dfrac{12}{21} \to 57\%`, wf(scene, 1, 'twelve'), L(2))}
      <EqSplit x={140} y={cardY + 330} end={L(2)} parts={[[T`3 \times 7`, wf(scene, 1, 'three', 1)], [T`= 21`, wf(scene, 1, 'times')]]} />
      <Label x={140} y={cardY + 440} center={false} start={wf(scene, 1, "that's")} end={L(2)} size={56} weight={900} color={RED}>fits, but not the smallest</Label>
      {/* D */}
      <Card x={100} y={cardY} w={1720} h={580} start={L(2)} end={L(3)} />
      {head('D', '50', wf(scene, 2, 'fifty'), L(3))}
      <EqSplit x={140} y={cardY + 140} end={L(3)} parts={[[T`1 \text{ vote} = 2\%`, wf(scene, 2, 'two')]]} />
      {ladder.map((v, i) => (
        <Chip key={v} x={140 + i * 330} y={cardY + 290} start={lAt[i]} end={L(3)} color={i === 2 ? RED : MET} soft size={56}>
          {i === 2 ? <Strike on={lAt[i] + 14}>{v}%</Strike> : `${v}%`}
        </Chip>
      ))}
      <Label x={140} y={cardY + 440} center={false} start={wf(scene, 2, 'even')} end={L(3)} size={56} weight={900} color={RED}>every share is even</Label>
      <Label x={740} y={cardY + 440} center={false} start={wf(scene, 2, 'twenty-nine')} end={L(3)} size={56} weight={900} color={RED}>but 29 is odd</Label>
      {/* E */}
      <Card x={100} y={cardY} w={1720} h={580} start={L(3)} />
      {head('E', '100', wf(scene, 3, 'one hundred'), INF)}
      <Label x={140} y={cardY + 150} center={false} start={wf(scene, 3, 'counted')} size={60} weight={800}>1 student per percent</Label>
      <EqSplit x={140} y={cardY + 280} parts={[[T`14`, L(4)], [T`+ 29`, L(4) + 6], [T`+ 57`, L(4) + 12], [T`= 100`, L(4) + 18]]} />
      <Label x={140} y={cardY + 440} center={false} start={wf(scene, 4, 'wiggle')} size={56} weight={900} color={RED}>works, but not the smallest</Label>
    </>
  );
};

// ---------- variant ----------
const Prog: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
const VCard: React.FC<{ w: number; y: number; a1: number; a2: number; a3: number }> = ({ w, y, a1, a2, a3 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 640, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, Math.min(a1, 0), 8) }}>
      <Prog at={a1}>Another group voted for one new club: chess, art or music. </Prog>
      <Prog at={a2}>Rounded to the nearest whole percent, chess got 9%, art 36% and music 55%. </Prog>
      <Prog at={a3}>What is the smallest possible number of students who voted?</Prog>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pie def={VPIE} cx={PX} cy={PY} r={PR} drawAt={[wf(scene, 1, 'chess'), wf(scene, 1, 'art'), wf(scene, 1, 'music')]}
      nameAt={[wf(scene, 1, 'chess'), wf(scene, 1, 'art'), wf(scene, 1, 'music')]} pctAt={[wf(scene, 1, 'nine'), wf(scene, 1, 'thirty-six'), wf(scene, 1, 'fifty-five')]} />
    <VCard w={1240} y={130} a1={0} a2={scene.lines[1].from} a3={scene.lines[2].from} />
    <Chip x={640} y={560} start={scene.lines[2].from + 4} color={VIO} size={56}>Smallest possible number of students?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pie def={VPIE} cx={PX} cy={PY} r={PR} />
    <VCard w={780} y={130} a1={0} a2={0} a3={0} />
    <Countdown scene={scene} seconds={5} x={1655} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const S = (v: number) => pxs(v, 5, 13);
  const pins: PinDef[] = [
    { v: 10, frac: T`\dfrac{1}{10}`, lab: '10%', at: wf(scene, 0, 'ten', 1), ok: false, ghost: L(2) },
    { v: 100 / 11, frac: '', lab: '≈ 9%', at: wf(scene, 2, 'nine'), ok: true, ring: true, ghost: L(4) },
  ];
  const eqA: Part[] = [[T`1`, wf(scene, 4, 'one')], [T`+ 4`, wf(scene, 4, 'four')], [T`+ 6`, wf(scene, 4, 'six')], [T`= \,?`, wf(scene, 4, 'counts')]];
  const el = wf(scene, 5, 'eleven');
  const end = lineEnd(scene, 5);
  return (
    <>
      <Pie def={VPIE} cx={230} cy={300} r={100} noLabels pull={{ i: 0, at: wf(scene, 0, 'chess') }} />
      <Label x={360} y={270} center={false} start={wf(scene, 0, 'smallest')} end={L(1)} size={52} color={LIO}>chess: the smallest slice</Label>
      <WStrip cy={CY} lo={5} hi={13} col={LIO} band={[8.5, 9.5]} bandAt={wf(scene, 0, 'chess')} roundAt={wf(scene, 0, 'with')} roundTxt="rounds to 9%" pins={pins} />
      <Label x={S(10)} y={CY + 190} start={wf(scene, 0, 'too')} end={L(1)} size={52} color={RED}>too high</Label>
      <Win from={wf(scene, 1, 'higher')} to={L(2)}>
        <div style={{ position: 'absolute', left: 1700, top: CY - 30, fontSize: 90, fontWeight: 900, color: RED, lineHeight: 1 }}>→</div>
        <Label x={1730} y={CY + 60} start={0} size={52} color={RED}>higher</Label>
      </Win>
      <Label x={960} y={CY + 250} start={wf(scene, 1, 'ten')} end={L(2)} size={60} weight={900} color={RED}>
        <Strike on={wf(scene, 1, "can't")}>10 or fewer students</Strike>
      </Label>
      <EqSplit x={100} y={CY + 215} size={56} parts={[[<span key="a" style={{ color: HAW }}>Art: 4 fans</span>, wf(scene, 3, 'four')], [T`\approx 36\%`, wf(scene, 3, 'thirty-six')]]} end={L(4)} />
      <EqSplit x={1000} y={CY + 215} size={56} parts={[[<span key="a" style={{ color: SHA }}>Music: 6 fans</span>, wf(scene, 3, 'six')], [T`\approx 55\%`, wf(scene, 3, 'fifty-five')]]} end={L(4)} />
      <EqSplit x={900} y={230} center parts={eqA} size={72} end={L(5)} />
      <EqSplit x={900} y={230} center parts={[[T`1`, L(5)], [T`+ 4`, L(5)], [T`+ 6`, L(5)], [T`= 11`, el]]} size={72} lastColor={OK} />
      {f >= el && <Confetti x={1440} y={320} start={el} seed={7} />}
      <Chime start={end} />
      <Win from={el} to={INF}>
        <div style={{ position: 'absolute', left: 1260, top: 150, width: 360, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, el)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', textAlign: 'center', lineHeight: 1.1 }}>
          11<br />students
        </div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wa = wf(scene, 0, 'check');
  const e = at(scene, 1);
  return (
    <>
      <Pie def={PIE} cx={420} cy={500} r={PR} end={e} />
      <Label x={800} y={190} center={false} start={wf(scene, 0, 'smallest')} end={e} size={64} weight={900}>1. <span style={{ color: LIO }}>Smallest slice</span> first</Label>
      <Label x={800} y={310} center={false} start={wf(scene, 0, 'check')} end={e} size={64} weight={900}>2. Then <span style={{ color: VIO }}>check</span> the others</Label>
      {f >= wa && f < e && (
        <div style={{ opacity: ease(f, wa, 10) }}>
          <div style={{ position: 'absolute', left: 800, top: 560, width: 1000, height: 8, borderRadius: 4, background: MET }} />
          {Array.from({ length: 11 }, (_, k) => <div key={k} style={{ position: 'absolute', left: 800 + k * 100 - 2, top: 546, width: 4, height: 36, background: MET }} />)}
          <div style={{ position: 'absolute', left: 1150, top: 530, width: 100 * ease(f, wa, 20), height: 68, background: `${LIO}55`, borderTop: `5px solid ${LIO}`, borderBottom: `5px solid ${LIO}`, boxSizing: 'border-box' }} />
          <Label x={1200} y={615} start={wa} size={52} color={LIO}>rounds to 14%</Label>
        </div>
      )}
      <SignOff start={at(scene, 1, 0.1)} text="Keep slicing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  window: Window,
  check: Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pie with its three percents. No counts, no equal parts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Few', <span key="u" style={{ color: RED }}>Fans?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <Pie def={PIE} cx={320} cy={260} r={250} drawAt={[-100, -100, -100]} nameAt={[-100, -100, -100]} pctAt={[-100, -100, -100]} fs={52} />
    </div>
  </ThumbFrame>
);

export type { Scene };
