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

export const SLUG = '2026-12-14-three-rounded-percents';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const PIZ = '#f5a524';
const TAC = '#7b61ff';
const PAS = '#0cc281';
const FOOD = [PIZ, TAC, PAS];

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

const Tick: React.FC<{ x: number; y: number; h?: number; start: number; end?: number; color?: string; w?: number }> = ({ x, y, h = 56, start, end = INF, color = VIO, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 - (1 - ease(f, start, 8)) * 40, width: w, height: h, borderRadius: w / 2, background: color, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- icons ----------
const Icon: React.FC<{ kind: 'pizza' | 'taco' | 'pasta' | 'ball' | 'hoop' | 'wave'; size: number; color: string }> = ({ kind, size, color }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {kind === 'pizza' && (
      <>
        <path d="M8 26 Q50 4 92 26 L50 94 Z" fill={color} />
        <path d="M8 26 Q50 4 92 26" fill="none" stroke="#fff" strokeWidth={5} opacity={0.5} />
        <circle cx={40} cy={42} r={8} fill="#fff" opacity={0.85} />
        <circle cx={62} cy={40} r={8} fill="#fff" opacity={0.85} />
        <circle cx={51} cy={64} r={8} fill="#fff" opacity={0.85} />
      </>
    )}
    {kind === 'taco' && (
      <>
        <path d="M6 74 A44 44 0 0 1 94 74 Z" fill={color} />
        <path d="M20 44 q10 -16 20 0 t20 0 t20 0" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.9} />
      </>
    )}
    {kind === 'pasta' && (
      <>
        <path d="M8 54 H92 A42 42 0 0 1 8 54 Z" fill={color} />
        <path d="M20 50 q6 -26 14 -4 t14 0 t14 0 t14 0" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
        <path d="M28 40 q8 -24 14 -6 t14 0 t14 0" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      </>
    )}
    {kind === 'ball' && (
      <>
        <circle cx={50} cy={50} r={42} fill="#fff" stroke={color} strokeWidth={7} />
        <polygon points="50,32 66,44 60,63 40,63 34,44" fill={color} />
        <path d="M50 32 V10 M66 44 L88 36 M60 63 L74 82 M40 63 L26 82 M34 44 L12 36" stroke={color} strokeWidth={5} />
      </>
    )}
    {kind === 'hoop' && (
      <>
        <circle cx={50} cy={50} r={42} fill={color} />
        <path d="M50 8 V92 M8 50 H92 M22 18 Q52 50 22 82 M78 18 Q48 50 78 82" fill="none" stroke="#fff" strokeWidth={5} />
      </>
    )}
    {kind === 'wave' && (
      <>
        <circle cx={70} cy={24} r={12} fill={color} />
        <path d="M6 54 q12 -14 22 0 t22 0 t22 0 t22 0" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
        <path d="M6 78 q12 -14 22 0 t22 0 t22 0 t22 0" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />
      </>
    )}
  </svg>
);
const FOOD_ICONS: ('pizza' | 'taco' | 'pasta')[] = ['pizza', 'taco', 'pasta'];
const SPORT_ICONS: ('ball' | 'hoop' | 'wave')[] = ['ball', 'hoop', 'wave'];

// ---------- the percent bar ----------
const Bar: React.FC<{ x: number; y: number; w: number; h: number; vals: number[]; icons: ('pizza' | 'taco' | 'pasta' | 'ball' | 'hoop' | 'wave')[]; iconSize?: number; fs?: number; start?: number; end?: number; hl?: { i: number; at: number }; hlEnd?: number }> = ({
  x, y, w, h, vals, icons, iconSize = 0, fs = 48, start = 0, end = INF, hl, hlEnd = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  let acc = 0;
  const segs = vals.map((v, i) => {
    const sx = (acc / 100) * w;
    acc += v;
    return { sx, sw: (v / 100) * w, i, v };
  });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
        {segs.map((s) => {
          const dim = hl && f >= hl.at && f < hlEnd && hl.i !== s.i ? 0.25 : 1;
          return (
            <div key={s.i} style={{ position: 'absolute', left: s.sx, top: 0, width: s.sw, height: h, background: FOOD[s.i], opacity: dim, color: '#fff', fontWeight: 900, fontSize: fs, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', borderRight: s.i < vals.length - 1 ? '4px solid #fff' : 'none', boxSizing: 'border-box' }}>
              {s.v}%
            </div>
          );
        })}
      </div>
      {iconSize > 0 &&
        segs.map((s) => (
          <div key={s.i} style={{ position: 'absolute', left: s.sx + s.sw / 2 - iconSize / 2, top: -iconSize - 8, opacity: hl && f >= hl.at && f < hlEnd && hl.i !== s.i ? 0.25 : 1 }}>
            <Icon kind={icons[s.i]} size={iconSize} color={FOOD[s.i]} />
          </div>
        ))}
    </div>
  );
};

// ---------- question card + choice row (one column so they never overlap) ----------
const CH = ['7', '10', '13', '26', '100'];
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number; active?: [number, number, number][]; size?: number }> = ({ pulses = [], greenAt = INF, active = [], size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const act = active.some(([k, a, b]) => k === i && f >= a && f < b);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `5px solid ${green ? OK : act ? VIO : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: act ? `0 0 18px ${VIO}` : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);

const QBlock: React.FC<{ x?: number; y: number; w: number; sz?: number; m?: number[]; mn?: number[]; choices?: boolean; choicesStart?: number; pulses?: number[] }> = ({
  x = 60, y, w, sz = 48, m = [INF, INF, INF], mn = [INF, INF, INF], choices = true, choicesStart = 0, pulses,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
        Every student in a class chose {mk(m[0], 'exactly one favorite')}: pizza, tacos or pasta. {mk(m[1], 'Rounded to the nearest whole percent')}, {mk(mn[0], '31%')} chose pizza, {mk(mn[1], '23%')} chose tacos and {mk(mn[2], '46%')} chose pasta. What is the {mk(m[2], 'smallest possible number')} of students in the class?
      </div>
      {choices && (
        <div style={fadeUp(f, choicesStart, 8)}>
          <ChoiceRow pulses={pulses} />
        </div>
      )}
    </div>
  );
};

// ---------- the window strip ----------
const X0 = 260, X1 = 1660;
type PinDef = { v: number; frac: string; lab: string; at: number; ok: boolean; ghost?: number; ring?: boolean };
const WStrip: React.FC<{
  cy: number; lo: number; hi: number; col: string; band: [number, number]; bandAt: number; labAt: [number, number]; roundAt: number; roundTxt: string;
  pre?: { v: number; label: string; at: number; end: number }; pins?: PinDef[]; start?: number; end?: number;
}> = ({ cy, lo, hi, col, band, bandAt, labAt, roundAt, roundTxt, pre, pins = [], start = 0, end = INF }) => {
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
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: k === 0 ? px(band[0]) + 22 - 220 : px(band[1]) - 22, top: cy + 46, width: 220, textAlign: k === 0 ? 'right' : 'left', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, labAt[k], 8) }}>{band[k]}%</div>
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
            <div key={i} style={{ opacity: 0.25 * (1 - ease(f, pn.ghost! + 12, 1)) + 0.25 * ease(f, pn.ghost! + 12, 1) }}>
              <div style={{ position: 'absolute', left: x - 3, top: cy - 70, width: 6, height: 56, background: colr }} />
              <div style={{ position: 'absolute', left: x - 12, top: cy - 12, width: 24, height: 24, borderRadius: '50%', background: colr }} />
            </div>
          );
        }
        const drop = (1 - a) * -60;
        const sc = pn.ring ? pop(f, pn.at) : 1;
        return (
          <div key={i} style={{ opacity: a }}>
            <div style={{ position: 'absolute', left: x - 130, top: cy - 300 + drop, width: 260, textAlign: 'center', transform: `scale(${Math.min(1.1, sc)})` }}>
              <Tex tex={pn.frac} size={56} color={C.ink} />
            </div>
            <div style={{ position: 'absolute', left: x - 130, top: cy - 132 + drop, width: 260, textAlign: 'center', fontSize: 52, fontWeight: 900, color: colr, whiteSpace: 'nowrap' }}>{pn.lab}</div>
            <div style={{ position: 'absolute', left: x - 3, top: cy - 72 + drop * 0.4, width: 6, height: 58, background: colr }} />
            <div style={{ position: 'absolute', left: x - 14, top: cy - 14, width: 28, height: 28, borderRadius: '50%', background: colr, boxShadow: pn.ring ? `0 0 ${14 + 14 * Math.sin(f / 4)}px ${colr}` : 'none' }} />
            {pn.ring && <div style={{ position: 'absolute', left: x - 36 - 40 * (1 - ease(f, pn.at, 20)) * 0, top: cy - 36, width: 72, height: 72, borderRadius: '50%', border: `5px solid ${OK}`, opacity: 1 - ease(f, pn.at + 6, 24), transform: `scale(${1 + ease(f, pn.at, 24)})`, boxSizing: 'border-box' }} />}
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
  const q = wf(scene, 0, 'really');
  const bubble = ease(f, 0, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 150, transform: `translateX(-50%) scale(${0.95 + 0.05 * bubble})`, opacity: bubble, background: C.card, border: `5px solid ${C.line}`, borderRadius: 40, padding: '14px 44px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span style={{ color: VIO }}>Wynn:</span> these are enough to find the smallest class!
      </div>
      <Bar x={360} y={470} w={1200} h={90} vals={[31, 23, 46]} icons={FOOD_ICONS} iconSize={110} fs={56} />
      <Chip x={960} y={610} center start={wf(scene, 0, 'rounded')} color={VIO} size={56}>Rounded!</Chip>
      {f >= q && (
        <div style={{ position: 'absolute', left: 1650, top: 440, width: 150, height: 150, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, q)})` }}>?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (a: number, b: number) => a + (b - a) * k;
  const pulses = [wf(scene, 4, 'seven'), wf(scene, 4, 'ten'), wf(scene, 4, 'thirteen'), wf(scene, 4, 'twenty-six'), wf(scene, 4, 'one hundred')];
  return (
    <>
      <Bar x={L(360, 60)} y={L(470, 190)} w={L(1200, 900)} h={L(90, 64)} vals={[31, 23, 46]} icons={FOOD_ICONS} iconSize={L(110, 56)} fs={L(56, 48)} />
      <QBlock y={285} w={1800} m={[wf(scene, 1, 'exactly one favorite'), wf(scene, 2, 'rounded'), wf(scene, 3, 'smallest')]} mn={[wf(scene, 2, 'thirty-one'), wf(scene, 2, 'twenty-three'), wf(scene, 2, 'forty-six')]} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QBlock y={130} w={1800} />
    <Chip x={60} y={575} start={wf(scene, 0, 'each percent')} color={VIO} soft size={50}>Rounded → each percent is only CLOSE to the real share</Chip>
    <Chip x={60} y={660} start={wf(scene, 1, 'round')} color={C.primary} soft size={50}>all 3 shares round right</Chip>
    <Chip x={60} y={745} start={wf(scene, 1, 'add')} color={C.primary} soft size={50}>pizza + tacos + pasta = everyone</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QBlock y={130} w={1180} />
    <Bar x={60} y={740} w={900} h={64} vals={[31, 23, 46]} icons={FOOD_ICONS} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: window ----------
const CY = 500;
const Window: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  return (
    <>
      <Bar x={100} y={195} w={900} h={64} vals={[31, 23, 46]} icons={FOOD_ICONS} iconSize={56} start={0} hl={{ i: 1, at: wf(scene, 2, 'tacos') }} hlEnd={L3} />
      <Label x={100} y={280} center={false} start={wf(scene, 2, 'fewest')} end={L3} size={52} color={TAC}>smallest share → fewest fans to try</Label>
      <WStrip cy={CY} lo={18} hi={27} col={TAC} band={[22.5, 23.5]} bandAt={wf(scene, 1, 'twenty-two')} labAt={[wf(scene, 1, 'twenty-two'), wf(scene, 1, 'twenty-three')]} roundAt={wf(scene, 1, 'less')} roundTxt="rounds to 23%"
        pre={{ v: 23, label: '23%', at: wf(scene, 0, 'twenty-three'), end: wf(scene, 1, 'twenty-two') }} />
      <EqSplit x={960} y={270} center parts={[[T`23\% <`, wf(scene, 3, 'twenty-three')], [T`25\% = \dfrac{1}{4}`, wf(scene, 3, 'one quarter')]]} />
      <Label x={960} y={770} start={wf(scene, 4, 'four')} size={52} weight={800} color={VIO}>class ≈ a bit more than 4 × taco fans</Label>
    </>
  );
};

// ---------- table ----------
const Table: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const S = (v: number) => pxs(v, 18, 27);
  const pins: PinDef[] = [
    { v: 25, frac: T`\dfrac{1}{4}`, lab: '25%', at: wf(scene, 0, 'twenty-five'), ok: false, ghost: L(2) },
    { v: 20, frac: T`\dfrac{1}{5}`, lab: '20%', at: wf(scene, 1, 'twenty'), ok: false, ghost: L(2) },
    { v: 25, frac: T`\dfrac{2}{8}`, lab: '25%', at: wf(scene, 2, 'twenty-five'), ok: false, ghost: L(3) },
    { v: 22.2, frac: T`\dfrac{2}{9}`, lab: '→ 22%', at: wf(scene, 2, 'twenty-two'), ok: false, ghost: L(3) },
    { v: 25, frac: T`\dfrac{3}{12}`, lab: '25%', at: wf(scene, 3, 'twenty-five'), ok: false, ghost: L(5) },
    { v: 23.08, frac: T`\dfrac{3}{13}`, lab: '→ 23%', at: wf(scene, 4, 'twenty-three'), ok: true, ghost: L(5), ring: true },
  ];
  const chipY = 140;
  return (
    <>
      <Chip x={100} y={chipY} start={wf(scene, 0, 'one')} end={L(2)} color={TAC} size={52}>1 fan</Chip>
      <Chip x={100} y={chipY} start={L(2)} end={L(3)} color={TAC} size={52}>2 fans</Chip>
      <Chip x={100} y={chipY} start={L(3)} end={L(5)} color={TAC} size={52}>3 fans</Chip>
      <Chip x={100} y={chipY} start={wf(scene, 5, 'four')} color={TAC} size={52}>4 fans</Chip>
      <Chip x={600} y={chipY} start={wf(scene, 5, 'twelve')} color={MET} size={52}>12 students or fewer</Chip>
      <WStrip cy={CY} lo={18} hi={27} col={TAC} band={[22.5, 23.5]} bandAt={-100} labAt={[-100, -100]} roundAt={-100} roundTxt="rounds to 23%" start={-100} pins={pins.map((p) => p)} />
      {/* verdict tags */}
      <Label x={S(25)} y={CY + 190} start={wf(scene, 0, 'too')} end={L(2)} size={52} color={RED}>too high</Label>
      <Label x={S(20)} y={CY + 190} start={wf(scene, 1, 'too')} end={L(2)} size={52} color={RED}>too low</Label>
      <Label x={S(25)} y={CY + 190} start={wf(scene, 2, 'twenty-five')} end={L(3)} size={52} color={RED}>too high</Label>
      <Label x={S(22.2) - 180} y={CY + 190} start={wf(scene, 2, 'too')} end={L(3)} size={52} color={RED}>too low</Label>
      <Label x={S(25)} y={CY + 190} start={wf(scene, 3, 'twenty-five')} end={L(4)} size={52} color={RED}>too high</Label>
      {/* L2: no class size in between */}
      <Win from={wf(scene, 1, 'no')} to={L(2)}>
        <div style={{ position: 'absolute', left: S(20), top: CY + 255, width: S(25) - S(20), height: 14, borderLeft: `6px solid ${C.ink}`, borderRight: `6px solid ${C.ink}`, borderBottom: `6px solid ${C.ink}`, boxSizing: 'border-box' }} />
        <Label x={960} y={CY + 275} start={wf(scene, 1, 'no')} size={52}>no class size in between</Label>
      </Win>
      {/* L5-L6: 4 of 12 */}
      <EqSplit x={960} y={240} center parts={[[T`\dfrac{4}{12} \approx 33\%`, wf(scene, 6, 'thirty-three')]]} color={RED} />
      <Win from={wf(scene, 6, 'way')} to={INF}>
        <div style={{ position: 'absolute', left: 1700, top: CY - 30, fontSize: 90, fontWeight: 900, color: RED, lineHeight: 1 }}>→</div>
        <Label x={1690} start={0} y={CY + 60} size={52} color={RED}>way too high</Label>
      </Win>
      <Label x={960} y={CY + 200} start={wf(scene, 6, 'already')} size={52} color={C.ink}>fewer students → even higher</Label>
    </>
  );
};

// ---------- check ----------
const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = [
    { cx: 330, name: 'Pizza', tex: T`\dfrac{4}{13} \to 31\%`, at: wf(scene, 0, 'four'), tick: wf(scene, 0, 'yes') },
    { cx: 960, name: 'Tacos', tex: T`\dfrac{3}{13} \to 23\%`, at: wf(scene, 1, 'three'), tick: wf(scene, 1, 'yes') },
    { cx: 1590, name: 'Pasta', tex: T`\dfrac{6}{13} \to 46\%`, at: wf(scene, 1, 'six'), tick: wf(scene, 1, 'yes', 1) },
  ];
  const cells = [...Array(4).fill(0), ...Array(3).fill(1), ...Array(6).fill(2)] as number[];
  const cellAt = [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'six')];
  const sumAt = [wf(scene, 2, 'four'), wf(scene, 2, 'plus'), wf(scene, 2, 'three'), wf(scene, 2, 'plus', 1), wf(scene, 2, 'six'), wf(scene, 2, 'thirteen')];
  const ci = [0, 0, 0, 0, 1, 1, 1, 2, 2, 2, 2, 2, 2];
  const done = lineEnd(scene, 4);
  const nameColors = FOOD;
  return (
    <>
      {cols.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: c.cx - 300, top: 135, width: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: ease(f, c.at - 12, 10) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 52, fontWeight: 900, color: nameColors[i] }}>
            <Icon kind={FOOD_ICONS[i]} size={64} color={FOOD[i]} />
            {c.name}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
            <Tex tex={c.tex} size={64} color={C.ink} />
            <span style={{ fontSize: 70, fontWeight: 900, color: OK, opacity: ease(f, c.tick, 6), transform: `scale(${pop(f, c.tick)})` }}>✓</span>
          </div>
        </div>
      ))}
      <EqSplit x={960} y={400} center parts={[[T`4`, sumAt[0]], [T`+ 3`, sumAt[2]], [T`+ 6`, sumAt[4]], [T`= 13`, sumAt[5]]]} size={72} lastColor={OK} />
      {f >= cellAt[0] - 4 && (
        <div style={{ position: 'absolute', left: 310, top: 530, display: 'flex', gap: 6 }}>
          {cells.map((g, i) => {
            const at0 = cellAt[g] + (i - ci.indexOf(g)) * 5;
            return <div key={i} style={{ width: 94, height: 74, borderRadius: 14, background: FOOD[g], opacity: ease(f, at0, 6), transform: `scale(${Math.min(1.05, pop(f, at0))})` }} />;
          })}
        </div>
      )}
      <div style={{ position: 'absolute', left: 310, top: 690, opacity: ease(f, at(scene, 3), 10) }}>
        <ChoiceRow greenAt={wf(scene, 4, 'thirteen')} />
      </div>
      <Confetti x={640} y={730} start={done - 20} seed={13} />
      <Chime start={done} />
    </>
  );
};

// ---------- solution 2: step ruler ----------
const RX = (p: number) => 160 + p * 32;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const cy = 560;
  const skip = (at1: number, end: number, t: string) => (
    <Label x={RX(23)} y={cy + 175} start={at1} end={end} size={60} weight={900} color={RED}>{t}</Label>
  );
  const flash = (a: number, b: number) => (f >= a && f < b ? RED : VIO);
  const n13 = [1, 2, 3, 4, 5, 6].map((k) => (k * 100) / 13);
  const t13 = [wf(scene, 5, 'eight'), wf(scene, 5, 'smaller'), wf(scene, 5, 'steps'), wf(scene, 5, 'land'), wf(scene, 5, 'closer'), wf(scene, 5, 'closer', 0, 0, 12)];
  const glow = [
    { k: 2, at: wf(scene, 6, 'three'), lab: wf(scene, 6, 'twenty-three'), col: TAC, txt: '3 → 23%' },
    { k: 3, at: wf(scene, 6, 'four'), lab: wf(scene, 6, 'thirty-one'), col: PIZ, txt: '4 → 31%' },
    { k: 5, at: wf(scene, 6, 'six'), lab: wf(scene, 6, 'forty-six'), col: PAS, txt: '6 → 46%' },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 135, ...fadeUp(f, 0, 8) }}>
        <ChoiceRow active={[[0, L(1), L(3)], [1, L(3), L(5)], [2, L(5), L(7)]]} />
      </div>
      <Label x={100} y={225} center={false} start={wf(scene, 0, 'smallest')} end={L(1)} size={52} color={VIO}>smallest → biggest</Label>
      <Win from={L(1)} to={L(7)}>
        <div style={{ position: 'absolute', left: RX(0), top: cy - 5, width: RX(50) - RX(0), height: 10, borderRadius: 5, background: MET }} />
        <div style={{ position: 'absolute', left: RX(0) - 5, top: cy - 22, width: 10, height: 44, background: MET, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: RX(50) - 5, top: cy - 22, width: 10, height: 44, background: MET, borderRadius: 4 }} />
      </Win>
      {/* target line */}
      <Win from={wf(scene, 2, 'twenty-three')} to={L(7)}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: RX(23) - 3, top: cy - 140 + i * 38, width: 6, height: 22, background: f >= wf(scene, 2, 'skipped') && f < wf(scene, 2, 'skipped') + 40 ? RED : VIO }} />
        ))}
        <Label x={RX(23)} y={cy - 205} size={52} weight={900} color={VIO} start={0}>23%</Label>
      </Win>
      {/* L1-L2: seven */}
      <Chip x={960} y={245} center start={wf(scene, 1, 'each')} end={L(3)} color={TAC} soft size={56}>1 student ≈ 14%</Chip>
      <Tick x={RX(100 / 7)} y={cy} start={wf(scene, 2, 'fourteen')} end={L(3)} color={flash(0, 0)} />
      <Label x={RX(100 / 7)} y={cy + 48} start={wf(scene, 2, 'fourteen')} end={L(3)} size={52} color={VIO}>14%</Label>
      <Tick x={RX(200 / 7)} y={cy} start={wf(scene, 2, 'twenty-nine')} end={L(3)} color={VIO} />
      <Label x={RX(200 / 7) + 120} y={cy + 40} start={wf(scene, 2, 'twenty-nine')} end={L(3)} size={52} color={VIO}><Tex tex={T`\dfrac{2}{7} \approx 29\%`} size={56} color={VIO} /></Label>
      {skip(wf(scene, 2, 'skipped'), L(3), 'skipped!')}
      {/* L3-L4: ten */}
      <Chip x={960} y={245} center start={wf(scene, 3, 'each')} end={L(5)} color={TAC} soft size={56}>1 student = 10%</Chip>
      <Tick x={RX(10)} y={cy} start={wf(scene, 3, 'ten percent')} end={L(5)} />
      <Label x={RX(10)} y={cy + 48} start={wf(scene, 3, 'ten percent')} end={L(5)} size={52} color={VIO}>10%</Label>
      <Tick x={RX(20)} y={cy} start={wf(scene, 4, 'twenty')} end={L(5)} />
      <Label x={RX(20)} y={cy + 48} start={wf(scene, 4, 'twenty')} end={L(5)} size={52} color={VIO}>20%</Label>
      <Tick x={RX(30)} y={cy} start={wf(scene, 4, 'thirty')} end={L(5)} />
      <Label x={RX(30)} y={cy + 48} start={wf(scene, 4, 'thirty')} end={L(5)} size={52} color={VIO}>30%</Label>
      {skip(wf(scene, 4, 'skipped'), L(5), 'skipped again!')}
      {/* L5-L6: thirteen */}
      <Chip x={960} y={245} center start={wf(scene, 5, 'eight')} end={L(7)} color={TAC} soft size={56}>1 student &lt; 8%</Chip>
      {n13.map((p, k) => {
        const g = glow.find((gg) => gg.k === k);
        const on = g && f >= g.at;
        return <Tick key={k} x={RX(p)} y={cy} start={t13[k]} end={L(7)} color={on ? g!.col : MET} w={on ? 12 : 8} h={on ? 76 : 56} />;
      })}
      {glow.map((g) => (
        <Label key={g.k} x={RX(n13[g.k]) + (g.k === 2 ? -50 : g.k === 3 ? 55 : 0)} y={cy + 52} start={g.lab} end={L(7)} size={52} weight={900} color={g.col}>{g.txt}</Label>
      ))}
      {/* L7: when to use it */}
      <Win from={L(7)} to={INF}>
        <div style={{ position: 'absolute', left: 960, top: 250, transform: 'translateX(-50%)', width: 1500, background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '28px 48px', textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <div style={{ fontSize: 72, fontWeight: 900, color: VIO }}>When to use it</div>
          <div style={{ fontSize: 56, fontWeight: 800, marginTop: 14, lineHeight: 1.3, opacity: ease(f, wf(scene, 7, 'on', 0, 0), 12) }}>Timed test, choices listed.</div>
          <div style={{ fontSize: 56, fontWeight: 800, marginTop: 10, lineHeight: 1.3, opacity: ease(f, wf(scene, 7, 'first'), 12) }}>Solution 1 also rules out sizes not listed.</div>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapRuler: React.FC<{ x: number; y: number; n: number; ticks: number[]; at: number[]; lineAt: number; flashAt: number }> = ({ x, y, n, ticks, at, lineAt, flashAt }) => {
  const f = useCurrentFrame();
  const px = (p: number) => x + p * 14;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y - 4, width: 700, height: 8, borderRadius: 4, background: MET }} />
      {ticks.map((p, i) => <Tick key={i} x={px(p)} y={y} start={at[i]} h={48} color={VIO} w={7} />)}
      {f >= lineAt && (
        <>
          {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ position: 'absolute', left: px(23) - 3, top: y - 100 + i * 30, width: 6, height: 18, background: f >= flashAt && f < flashAt + 40 ? RED : VIO, opacity: ease(f, lineAt, 8) }} />)}
          <div style={{ position: 'absolute', left: px(23) - 80, top: y - 160, width: 160, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: ease(f, lineAt, 8) }}>23%</div>
        </>
      )}
      <span style={{ display: 'none' }}>{n}</span>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const aAt = L(0), bAt = wf(scene, 0, 'choice', 1);
  const cardY = 170;
  const head = (x: number, y: number, letter: string, val: string, start: number, end: number) => (
    <Label x={x} y={y} center={false} start={start} end={end} size={64} weight={900} color={RED}>{letter}<span style={{ color: C.ink, marginLeft: 22 }}>{val}</span></Label>
  );
  const cardTop = cardY + 20;
  return (
    <>
      {/* A, B */}
      <Card x={100} y={cardY} w={820} h={440} start={aAt} end={L(2)} />
      <Card x={1000} y={cardY} w={820} h={440} start={bAt} end={L(2)} />
      {head(140, cardTop, 'A', '7', wf(scene, 0, 'seven'), L(2))}
      {head(1040, cardTop, 'B', '10', wf(scene, 0, 'ten'), L(2))}
      <Win from={aAt} to={L(2)}>
        <TrapRuler x={150} y={cardY + 270} n={7} ticks={[100 / 7, 200 / 7, 300 / 7]} at={[wf(scene, 0, 'seven'), wf(scene, 0, 'seven', 0, 0, 10), wf(scene, 0, 'seven', 0, 0, 20)]} lineAt={wf(scene, 1, 'twenty-three')} flashAt={wf(scene, 1, 'twenty-three')} />
        <TrapRuler x={1050} y={cardY + 270} n={10} ticks={[10, 20, 30, 40, 50]} at={[0, 1, 2, 3, 4].map((k) => wf(scene, 0, 'ten') + k * 8)} lineAt={wf(scene, 1, 'twenty-three')} flashAt={wf(scene, 1, 'twenty-three')} />
        <Label x={510} y={cardY + 345} start={wf(scene, 0, 'stopped')} end={L(2)} size={52} color={RED}>stopped too early</Label>
        <Label x={1410} y={cardY + 345} start={wf(scene, 0, 'stopped')} end={L(2)} size={52} color={RED}>stopped too early</Label>
      </Win>
      <Label x={800} y={680} start={wf(scene, 1, 'keep')} end={L(2)} size={64} weight={900} color={C.ink}>keep going →</Label>
      <Chip x={1030} y={672} start={wf(scene, 1, 'thirteen')} end={L(2)} color={OK} size={64}>13</Chip>
      {/* D */}
      <Card x={100} y={cardY} w={1720} h={540} start={L(2)} end={L(4)} />
      {head(140, cardTop, 'D', '26', wf(scene, 2, 'twenty-six'), L(4))}
      {[
        { tex: T`\dfrac{8}{26} \to 31\%`, at: wf(scene, 2, 'eight') },
        { tex: T`\dfrac{6}{26} \to 23\%`, at: wf(scene, 2, 'six') },
        { tex: T`\dfrac{12}{26} \to 46\%`, at: wf(scene, 2, 'twelve') },
      ].map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 150 + i * 560, top: cardY + 130, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: ease(f, r.at, 8) * (f < L(4) ? 1 : 1 - ease(f, L(4) - 7, 7)) * (f >= L(2) ? 1 : 0) }}>
          <Tex tex={r.tex} size={64} color={C.ink} />
          <span style={{ fontSize: 64, fontWeight: 900, color: OK }}>✓</span>
        </div>
      ))}
      <EqSplit x={150} y={cardY + 335} end={L(4)} parts={[[T`26 =`, wf(scene, 3, 'but')], [T`2 \times 13`, wf(scene, 3, 'thirteen')]]} />
      <Label x={150} y={cardY + 455} center={false} start={wf(scene, 3, 'fits')} end={L(4)} size={56} weight={900} color={RED}>fits, but not the smallest</Label>
      {/* E */}
      <Card x={100} y={cardY} w={1720} h={520} start={L(4)} />
      {head(140, cardTop, 'E', '100', wf(scene, 4, 'one hundred'), INF)}
      <Label x={150} y={cardY + 130} center={false} start={wf(scene, 4, 'counted')} size={60} weight={800}>1 student per percent</Label>
      <EqSplit x={150} y={cardY + 250} parts={[[T`31`, wf(scene, 5, 'thirty-one')], [T`+ 23`, wf(scene, 5, 'twenty-three')], [T`+ 46`, wf(scene, 5, 'forty-six')], [T`= 100`, wf(scene, 5, 'do')]]} />
      <Label x={150} y={cardY + 395} center={false} start={wf(scene, 6, 'wiggle')} size={56} weight={900} color={RED}>rounding gives wiggle room → far fewer fit</Label>
    </>
  );
};

// ---------- variant ----------
const VAR_VALS = [21, 29, 50];
const Prog: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 10) }}>{children}</span>;
};
const VCard: React.FC<{ w: number; y: number; a1: number; a2: number; a3: number }> = ({ w, y, a1, a2, a3 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, Math.min(a1, 0), 8) }}>
      <Prog at={a1}>In another class, every student picked exactly one sport. </Prog>
      <Prog at={a2}>Rounded, 21% chose soccer, 29% basketball and 50% swimming. </Prog>
      <Prog at={a3}>What is the smallest possible number of students?</Prog>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} y={140} a1={0} a2={scene.lines[1].from} a3={scene.lines[2].from} />
    <Bar x={360} y={470} w={1200} h={90} vals={VAR_VALS} icons={SPORT_ICONS} iconSize={110} fs={56} start={wf(scene, 1, 'twenty-one')} />
    <Chip x={960} y={640} center start={scene.lines[2].from + 4} color={VIO} size={56}>Smallest possible number of students?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1180} y={130} a1={0} a2={0} a3={0} />
    <Bar x={60} y={600} w={1000} h={90} vals={VAR_VALS} icons={SPORT_ICONS} iconSize={96} fs={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => scene.lines[i].from;
  const cy = CY;
  const S = (v: number) => pxs(v, 17, 26);
  const pins: PinDef[] = [
    { v: 25, frac: T`\dfrac{1}{4}`, lab: '25%', at: wf(scene, 2, 'twenty-five'), ok: false, ghost: L(3) },
    { v: 20, frac: T`\dfrac{1}{5}`, lab: '20%', at: wf(scene, 2, 'twenty'), ok: false, ghost: L(3) },
    { v: 22, frac: T`\dfrac{2}{9}`, lab: '→ 22%', at: wf(scene, 3, 'twenty-two'), ok: false, ghost: L(4) },
    { v: 20, frac: T`\dfrac{2}{10}`, lab: '20%', at: wf(scene, 3, 'twenty'), ok: false, ghost: L(4) },
    { v: 21.43, frac: T`\dfrac{3}{14}`, lab: '→ 21%', at: wf(scene, 4, 'twenty-one'), ok: true, ring: true },
  ];
  const end = lineEnd(scene, 8);
  const f = useCurrentFrame();
  return (
    <>
      <Bar x={100} y={195} w={560} h={64} vals={VAR_VALS} icons={SPORT_ICONS} iconSize={56} hl={{ i: 0, at: wf(scene, 0, 'soccer') }} hlEnd={L(5)} />
      <Chip x={100} y={300} start={wf(scene, 2, 'one soccer'.split(' ')[0])} end={L(3)} color={PIZ} size={52}>1 fan</Chip>
      <Chip x={100} y={300} start={L(3)} end={L(4)} color={PIZ} size={52}>2 fans</Chip>
      <Chip x={100} y={300} start={L(4)} end={L(5)} color={PIZ} size={52}>3 fans</Chip>
      <WStrip cy={cy} lo={17} hi={26} col={PIZ} band={[20.5, 21.5]} bandAt={wf(scene, 1, 'twenty')} labAt={[wf(scene, 1, 'twenty'), wf(scene, 1, 'twenty-one')]} roundAt={wf(scene, 1, 'percent')} roundTxt="rounds to 21%" pins={pins} />
      <Label x={S(25)} y={cy + 195} start={wf(scene, 2, 'both')} end={L(3)} size={52} color={RED}>miss</Label>
      <Label x={S(20)} y={cy + 195} start={wf(scene, 2, 'both')} end={L(3)} size={52} color={RED}>miss</Label>
      <Label x={S(20)} y={cy + 195} start={wf(scene, 3, 'miss')} end={L(4)} size={52} color={RED}>miss again</Label>
      <Label x={S(22) + 60} y={cy + 195} start={wf(scene, 3, 'miss')} end={L(4)} size={52} color={RED}>miss</Label>
      <EqSplit x={260} y={cy + 190} size={56} parts={[[T`\dfrac{4}{14} \to 29\%`, wf(scene, 5, 'twenty-nine')], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, wf(scene, 5, 'twenty-nine', 0, 0, 8)]]} />
      <EqSplit x={1000} y={cy + 190} size={56} parts={[[T`\dfrac{7}{14} = 50\%`, wf(scene, 6, 'fifty')], [<span key="c" style={{ color: OK, fontSize: 64 }}>✓</span>, wf(scene, 6, 'fifty', 0, 0, 8)]]} />
      {f >= wf(scene, 8, 'fourteen') && <Confetti x={1560} y={320} start={wf(scene, 8, 'fourteen')} seed={7} />}
      <Chime start={end} />
      <Win from={wf(scene, 8, 'fourteen')} to={INF}>
        <div style={{ position: 'absolute', left: 1380, top: 130, width: 360, height: 200, borderRadius: 100, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, transform: `scale(${pop(f, wf(scene, 8, 'fourteen'))})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', textAlign: 'center', lineHeight: 1.1 }}>
          14<br />students
        </div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wa = wf(scene, 0, 'window');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'every')} end={at(scene, 1)} size={76} weight={900}>A rounded percent is a <span style={{ color: VIO }}>WINDOW</span>.</Label>
      <Label x={960} y={320} start={wf(scene, 0, 'test')} end={at(scene, 1)} size={60} weight={800}>Test small classes until every share fits.</Label>
      {f >= wa && f < at(scene, 1) && (
        <div style={{ opacity: ease(f, wa, 10) }}>
          <div style={{ position: 'absolute', left: 460, top: 560, width: 1000, height: 8, borderRadius: 4, background: MET }} />
          {Array.from({ length: 11 }, (_, k) => <div key={k} style={{ position: 'absolute', left: 460 + k * 100 - 2, top: 546, width: 4, height: 36, background: MET }} />)}
          <div style={{ position: 'absolute', left: 860, top: 530, width: 200 * ease(f, wa, 20), height: 68, background: `${VIO}55`, borderTop: `5px solid ${VIO}`, borderBottom: `5px solid ${VIO}`, boxSizing: 'border-box' }} />
        </div>
      )}
      <SignOff start={at(scene, 1, 0.1)} text="Keep estimating!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  window: Window,
  table: Table,
  check: Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the percent bar with a "rounded" stamp. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Few', <span key="u" style={{ color: RED }}>Kids?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 520 }}>
      <Bar x={10} y={230} w={620} h={150} vals={[31, 23, 46]} icons={FOOD_ICONS} iconSize={120} fs={60} start={-30} />
      <div style={{ position: 'absolute', left: 250, top: 410, transform: 'rotate(-6deg)', border: `8px solid ${RED}`, color: RED, borderRadius: 18, padding: '2px 26px', fontSize: 64, fontWeight: 900, background: '#fff' }}>ROUNDED</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
