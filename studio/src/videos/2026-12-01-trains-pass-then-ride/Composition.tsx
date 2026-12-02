import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-trains-pass-then-ride';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // green part
const VIO = C.violet; // purple part
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const BLUE = C.blue; // Hana's train
const SLATE = '#5b6577'; // the other train

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p) => [p, f] as [string, number]));
/** Scene-relative frame of a spoken phrase in line i. `skip` = which word of the phrase, `nth` = which occurrence. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;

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

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

/** A group that fades in at `from` and out at `to`. */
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

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

const pulseAt = (f: number, ps: number[] = []) => Math.max(0, ...ps.map((p) => Math.sin(Math.PI * clampN((f - p) / 26))));
const clampN = (v: number) => Math.min(1, Math.max(0, v));

// ---------- the route ----------
const Arrow: React.FC<{ xa: number; xb: number; y: number; color: string; start: number; label: string; above: boolean; pulses?: number[]; ok?: number }> = ({ xa, xb, y, color, start, label, above, pulses, ok = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  const dir = xb > xa ? 1 : -1;
  const len = Math.abs(xb - xa) * p;
  const end = xa + dir * len;
  const pl = pulseAt(f, pulses);
  const cx = (xa + xb) / 2;
  return (
    <>
      <div style={{ position: 'absolute', left: Math.min(xa, end), top: y - 4, width: Math.max(0, len - 8), height: 8, borderRadius: 4, background: color, transform: dir > 0 ? undefined : `translateX(${dir < 0 ? 8 : 0}px)` }} />
      <div style={{ position: 'absolute', left: end - (dir > 0 ? 24 : 0), top: y - 18, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', ...(dir > 0 ? { borderLeft: `26px solid ${color}` } : { borderRight: `26px solid ${color}` }) }} />
      <div style={{ position: 'absolute', left: cx, top: above ? y - 80 : y + 18, transform: `translateX(-50%) scale(${1 + 0.18 * pl})`, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start + 4, 8) }}>
        {label}
        {f >= ok && <span style={{ color: OK, marginLeft: 16, display: 'inline-block', transform: `scale(${pop(f, ok)})` }}>✓</span>}
      </div>
    </>
  );
};

const Train: React.FC<{ front: number; dir: 1 | -1; y: number; lane: 'up' | 'down'; color: string; w?: number; label?: string; ring?: number[]; hot?: boolean }> = ({ front, dir, y, lane, color, w = 200, label, ring, hot }) => {
  const f = useCurrentFrame();
  const h = label ? 72 : Math.round(w * 0.36);
  const left = dir > 0 ? front - w : front;
  const top = lane === 'up' ? y - 22 - h : y + 22;
  const pl = pulseAt(f, ring);
  const wh = Math.round(h * 0.2);
  return (
    <>
      {(pl > 0.02 || hot) && <div style={{ position: 'absolute', left: left - 10, top: top - 10, width: w + 20, height: h + 20, borderRadius: 26, border: `6px solid ${AMB}`, opacity: hot ? 1 : pl }} />}
      <div style={{ position: 'absolute', left, top, width: w, height: h, borderRadius: Math.round(h * 0.26), background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>
        {label}
        {!label && (
          <div style={{ display: 'flex', gap: Math.round(w * 0.06) }}>
            {[0, 1, 2].map((k) => <div key={k} style={{ width: Math.round(w * 0.18), height: Math.round(h * 0.34), borderRadius: 6, background: 'rgba(255,255,255,0.85)' }} />)}
          </div>
        )}
        <div style={{ position: 'absolute', ...(dir > 0 ? { right: -2 } : { left: -2 }), top: Math.round(h * 0.3), width: Math.round(h * 0.16), height: Math.round(h * 0.4), borderRadius: 6, background: AMB }} />
      </div>
      {[0.22, 0.72].map((fx, k) => (
        <div key={k} style={{ position: 'absolute', left: left + w * fx - wh, top: lane === 'up' ? top + h - wh : top - wh, width: wh * 2, height: wh * 2, borderRadius: '50%', background: C.ink }} />
      ))}
    </>
  );
};

type SegLabels = [string, number][];
const latest = (ls: SegLabels | undefined, f: number) => {
  if (!ls) return null;
  let r: [string, number] | null = null;
  for (const l of ls) if (f >= l[1]) r = l;
  return r;
};

type RouteP = {
  x0: number; x1: number; y: number; m: number;
  mAt?: number; gAt?: number; pAt?: number; segY?: number; segG?: SegLabels; segP?: SegLabels;
  hana?: number; other?: number; hanaRing?: number[]; otherRing?: number[]; hanaHot?: boolean;
  a4?: number; a9?: number; l4?: string; l9?: string; p4?: number[]; p9?: number[]; ok9?: number;
  braceAt?: number; braceLit?: number; braceText?: string; lite?: boolean; mLabel?: boolean; cities?: boolean; hanaLabel?: boolean;
};
const Route: React.FC<RouteP> = ({
  x0, x1, y, m, mAt = INF, gAt = INF, pAt = INF, segY = 150, segG, segP, hana, other, hanaRing, otherRing, hanaHot,
  a4 = INF, a9 = INF, l4 = '+4 h', l9 = '+9 h', p4, p9, ok9 = INF, braceAt = INF, braceLit = INF, braceText = '300 km', lite = false, mLabel = true, cities = true, hanaLabel = true,
}) => {
  const f = useCurrentFrame();
  const tw = lite ? 130 : 200;
  const gw = (m - x0) * ease(f, gAt, 24);
  const pw = (x1 - m) * ease(f, pAt, 24);
  const g = latest(segG, f);
  const p = latest(segP, f);
  const guideT = lite ? y - 45 : y - 135;
  const guideB = lite ? y + 45 : y + 135;
  const by = y + 270;
  const bl = braceLit < INF && f >= braceLit;
  const bp = bl ? pop(f, braceLit) : 1;
  return (
    <>
      {f >= mAt && <div style={{ position: 'absolute', left: m - 2, top: guideT, width: 0, height: guideB - guideT, borderLeft: `4px dashed ${MET}`, opacity: ease(f, mAt, 10) }} />}
      <div style={{ position: 'absolute', left: x0, top: y - 5, width: x1 - x0, height: 10, borderRadius: 5, background: '#c9cedb' }} />
      {gAt < INF && <div style={{ position: 'absolute', left: x0, top: y - 8, width: gw, height: 16, borderRadius: 8, background: GRN }} />}
      {pAt < INF && <div style={{ position: 'absolute', left: m, top: y - 8, width: pw, height: 16, borderRadius: 8, background: VIO }} />}
      {cities && [x0, x1].map((cx, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: cx - 20, top: y - 20, width: 40, height: 40, borderRadius: '50%', background: '#fff', border: `8px solid ${C.ink}`, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', top: y - 40, width: 60, textAlign: i === 0 ? 'right' : 'left', left: i === 0 ? cx - 30 - 60 : cx + 30, fontSize: 60, fontWeight: 900 }}>{i === 0 ? 'X' : 'Y'}</div>
        </div>
      ))}
      {f >= mAt && <div style={{ position: 'absolute', left: m - 15, top: y - 15, width: 30, height: 30, borderRadius: '50%', background: C.ink, border: '5px solid #fff', boxSizing: 'border-box', transform: `scale(${pop(f, mAt)})` }} />}
      {mLabel && f >= mAt && <div style={{ position: 'absolute', left: m, top: lite ? y - 112 : y - 207, transform: `translateX(-50%) scale(${pop(f, mAt)})`, fontSize: 60, fontWeight: 900, opacity: ease(f, mAt, 8) }}>M</div>}
      {hana !== undefined && <Train front={hana} dir={1} y={y} lane="up" color={BLUE} w={tw} label={lite || !hanaLabel ? undefined : 'Hana'} ring={hanaRing} hot={hanaHot} />}
      {other !== undefined && <Train front={other} dir={-1} y={y} lane="down" color={SLATE} w={tw} ring={otherRing} />}
      <Arrow xa={m} xb={x1 - 30} y={y - 135} color={BLUE} start={a4} label={l4} above pulses={p4} />
      <Arrow xa={m} xb={x0 + 30} y={y + 135} color={SLATE} start={a9} label={l9} above={false} pulses={p9} ok={ok9} />
      {braceAt < INF && f >= braceAt && (
        <div style={{ opacity: ease(f, braceAt, 14) }}>
          <div style={{ position: 'absolute', left: x0, top: by - 3, width: (x1 - x0) * ease(f, braceAt, 22), height: bl ? 9 : 6, borderRadius: 4, background: bl ? AMB : '#9aa3b8' }} />
          {[x0, x1].map((cx) => <div key={cx} style={{ position: 'absolute', left: cx - 3, top: by - 18, width: bl ? 9 : 6, height: 36, borderRadius: 3, background: bl ? AMB : '#9aa3b8' }} />)}
          <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: by - 34, transform: `translateX(-50%) scale(${bp})`, background: C.bg, padding: '0 20px', fontSize: 56, fontWeight: 900, color: bl ? AMB : C.ink, whiteSpace: 'nowrap' }}>{braceText}</div>
        </div>
      )}
      {g && <div style={{ position: 'absolute', left: (x0 + m) / 2, top: y + segY, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: lite ? 50 : 56, fontWeight: 900, color: GRN, opacity: ease(f, g[1], 8) }}>{g[0]}</div>}
      {p && <div style={{ position: 'absolute', left: (m + x1) / 2, top: y + segY, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: lite ? 50 : 56, fontWeight: 900, color: VIO, opacity: ease(f, p[1], 8) }}>{p[0]}</div>}
    </>
  );
};
const MET = '#8d9ab3';

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; marks?: number[] }> = ({ x = 40, y = 130, w, sz = 48, marks = [] }) => {
  const f = useCurrentFrame();
  const mm = (k: number) => marks[k] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two trains {mk(mm(0), <>leave cities X and Y at the same time</>)} and travel {mk(mm(1), 'toward each other')}. The cities are {mk(mm(2), '300 km')} apart.{' '}
      {mk(mm(3), 'After they meet, the train from X takes 4 more hours to reach Y,')} and {mk(mm(4), 'the train from Y takes 9 more hours to reach X.')}{' '}
      {mk(mm(5), 'What is the speed of the train from X, in km per hour?')}
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; marks?: number[] }> = ({ x = 40, y = 130, w, sz = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two trains leave cities 240 km apart, toward each other. After they meet, the train from X needs 1 more hour, and the train from Y needs 4 more. What is the speed of the train from Y, in km per hour?
    </div>
  );
};
const CH = ['20', '25', '30', '36', '45'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; letters?: boolean; pulses?: number[]; greenAt?: number; glow?: number; start?: number; cw?: number }> = ({ x, y, size, letters = false, pulses = [], greenAt = INF, glow = INF, start = 0, cw = 130 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * clampN((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gl = i === 2 && f >= glow && !green;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ minWidth: cw, boxSizing: 'border-box', textAlign: 'center', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : gl ? AMB : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap',
            transform: `scale(${(1 + 0.08 * p) * gp})`, boxShadow: green ? '0 8px 24px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.08)' }}>
            {letters && <span style={{ color: C.muted, marginRight: 14 }}>{'ABCDE'[i]}</span>}
            {c}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 260, x1 = 1660, m = 890, y = 470;
  const hana = interpolate(f, [0, 60, 196], [x0 + 200, m, m + 330], clamp);
  const other = interpolate(f, [0, 60, 196], [x1 - 200, m, m - 280], clamp);
  return (
    <>
      <Route x0={x0} x1={x1} y={y} m={m} hana={hana} other={other} a4={wf(scene, 0, 'four')} p4={[wf(scene, 0, 'four')]} />
      <Label x={960} y={690} size={72} weight={900} start={wf(scene, 0, 'how')}>How fast is Hana's train?</Label>
    </>
  );
};

// ---------- question ----------
const QX0 = 1290, QX1 = 1800, QY = 355;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = QX0 + 0.45 * (QX1 - QX0);
  const pulses = [wf(scene, 6, 'twenty'), wf(scene, 6, 'twenty five'), wf(scene, 6, 'thirty'), wf(scene, 6, 'thirty six'), wf(scene, 6, 'forty five')];
  const a4 = wf(scene, 3, 'four'), a9 = wf(scene, 4, 'nine');
  const three = wf(scene, 2, 'three');
  void f;
  return (
    <>
      <QCard w={1130} marks={[wf(scene, 1, 'leave'), wf(scene, 2, 'toward'), three, wf(scene, 3, 'after'), wf(scene, 4, 'the'), wf(scene, 5, "what's")]} />
      <ChoiceRow x={40} y={690} size={54} letters pulses={pulses} cw={150} />
      <Route x0={QX0} x1={QX1} y={QY} m={m} hana={QX0 + 200} other={QX1 - 200} a4={a4} p4={[a4]} a9={a9} p9={[a9]} braceAt={three} braceLit={three + 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const x0 = 150, x1 = 980, y = 400;
  const m = x0 + 0.45 * (x1 - x0);
  const dist = wf(scene, 0, 'distance');
  const two = wf(scene, 0, 'two');
  const times = wf(scene, 0, 'times');
  const PX = 1090;
  return (
    <>
      <Route x0={x0} x1={x1} y={y} m={m} hana={x0 + 200} other={x1 - 200} braceAt={dist} a4={two} a9={times} p4={[two]} p9={[times]} />
      <Label x={PX} y={118} center={false} size={56} weight={900} start={0}>What we know</Label>
      <Chip x={PX} y={195} center={false} start={wf(scene, 0, 'hana')} color={BLUE} size={52}>Hana = train from X</Chip>
      <Label x={PX} y={285} center={false} size={56} start={dist}>300 km apart</Label>
      <Label x={PX} y={360} center={false} size={56} color={BLUE} start={two}>+4 h (from X)</Label>
      <Label x={PX} y={435} center={false} size={56} color={SLATE} start={times}>+9 h (from Y)</Label>
      <Label x={PX} y={535} center={false} size={56} color={C.muted} start={wf(scene, 1, 'when')}>meeting time: ?</Label>
      <Label x={PX} y={610} center={false} size={56} color={C.muted} start={wf(scene, 1, 'far')}>each part: ?</Label>
      <Chip x={PX} y={705} center={false} start={wf(scene, 1, 'want')} color={GRN} size={52}>speed of Hana's train = ?</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1230} />
    <ChoiceRow x={40} y={690} size={54} letters cw={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: parts ----------
const SX0 = 260, SX1 = 1660, SM45 = 890, SM60 = 1100;
const Parts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 400;
  const m = SM45;
  const h1 = wf(scene, 2, "hana's");
  const h2 = wf(scene, 3, 'her');
  const o1 = wf(scene, 2, 'the other');
  const o2 = wf(scene, 4, 'drives');
  const hana = interpolate(f, [0, h1, h1 + 50, h2, h2 + 70], [SX0 + 200, SX0 + 200, m, m, SX1], clamp);
  const other = interpolate(f, [0, o1, o1 + 50, o2, o2 + 80], [SX1 - 200, SX1 - 200, m, m, SX0 + 200], clamp);
  const gAt = wf(scene, 1, 'green'), pAt = wf(scene, 1, 'purple');
  const t = wf(scene, 2, 't');
  return (
    <>
      <Route x0={SX0} x1={SX1} y={y} m={m} mAt={wf(scene, 0, 'm')} gAt={gAt} pAt={pAt} hana={hana} other={other}
        segG={[['green', gAt], ['green: 9 h', wf(scene, 4, 'nine')]]} segP={[['purple', pAt], ['purple: 4 h', wf(scene, 3, 'four')]]} />
      <Chip x={m} y={y + 215} center start={t} color={C.ink} size={56}><V>t</V><span> hours</span></Chip>
    </>
  );
};

// ---------- solution 1: ratio table ----------
const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const x0 = 460, x1 = 1460, m = x0 + 0.45 * (x1 - x0);
  const C1 = 480, C2 = 780, R1 = 440, R2 = 660;
  const slide = ease(f, wf(scene, 4, 'fractions'), 34);
  const bx = (a: number, b: number) => a + (b - a) * slide;
  const fadeOutAt = L4 + 4;
  const sz = 60;
  const tex = (s: string, c: string, p?: number) => <Tex tex={s} size={p ?? sz} color={c} />;
  const hide = f >= fadeOutAt ? 1 - ease(f, fadeOutAt, 12) : 1;
  const cell = (xc: number, yc: number, start: number, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: xc, top: yc, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, opacity: ease(f, start, 8) * hide, whiteSpace: 'nowrap' }}>{node}</div>
  );
  const piece = (xl: number, yc: number, start: number, node: React.ReactNode) => (
    <div style={{ position: 'absolute', left: xl, top: yc, transform: 'translateY(-50%)', opacity: ease(f, start, 10) * hide, whiteSpace: 'nowrap' }}>{node}</div>
  );
  const eqStart = wf(scene, 4, 'equals');
  return (
    <>
      <Route x0={x0} x1={x1} y={165} m={m} mAt={0} gAt={0} pAt={0} lite />
      <div style={{ opacity: hide }}>
        <Label x={C1} y={290} size={52} color={GRN} weight={900} start={0}>green</Label>
        <Label x={C2} y={290} size={52} color={VIO} weight={900} start={0}>purple</Label>
        <Label x={40} y={R1 - 32} center={false} size={52} color={BLUE} start={wf(scene, 0, "hana's")}>Hana's train</Label>
        <Label x={40} y={R2 - 32} center={false} size={52} color={SLATE} start={wf(scene, 2, 'the')}>other train</Label>
      </div>
      {cell(C1, R1, wf(scene, 0, 't'), <Tex tex={T`t\,\text{h}`} size={sz} color={GRN} />)}
      {cell(C2, R1, wf(scene, 0, 'four'), <Tex tex={T`4\,\text{h}`} size={sz} color={VIO} />)}
      {piece(930, R1, wf(scene, 1, 'green'), tex(T`\dfrac{\text{green}}{\text{purple}} =`, BLUE))}
      {cell(C1, R2, wf(scene, 2, 'nine'), <Tex tex={T`9\,\text{h}`} size={sz} color={GRN} />)}
      {cell(C2, R2, wf(scene, 2, 't'), <Tex tex={T`t\,\text{h}`} size={sz} color={VIO} />)}
      {piece(930, R2, wf(scene, 3, 'green'), tex(T`\dfrac{\text{green}}{\text{purple}} =`, SLATE))}
      {/* the two fractions slide into one big row */}
      <div style={{ position: 'absolute', left: bx(1275, 760), top: bx(R1, 480), transform: 'translate(-50%, -50%)', opacity: ease(f, wf(scene, 1, 't'), 10) }}>
        <Tex tex={T`\dfrac{t}{4}`} size={bx(70, 130)} color={BLUE} />
      </div>
      <div style={{ position: 'absolute', left: bx(1275, 1160), top: bx(R2, 480), transform: 'translate(-50%, -50%)', opacity: ease(f, wf(scene, 3, 'nine'), 10) }}>
        <Tex tex={T`\dfrac{9}{t}`} size={bx(70, 130)} color={SLATE} />
      </div>
      <Label x={960} y={410} size={110} weight={900} start={eqStart}>=</Label>
    </>
  );
};

// ---------- solution 1: answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const x0 = 460, x1 = 1460, m = x0 + 0.45 * (x1 - x0);
  const end = lineEnd(scene, 4);
  const six = wf(scene, 2, 'six'), four = wf(scene, 2, 'four'), ten = wf(scene, 2, 'ten');
  const t0 = wf(scene, 2, "hana's");
  const hana = interpolate(f, [0, t0, t0 + 40, wf(scene, 2, 'then'), ten + 10], [SX0 + 200, SX0 + 200, SM45, SM45, SX1], clamp);
  const cross = ease(f, wf(scene, 0, 'cross'), 20);
  const crossOut = 1 - ease(f, L1 - 8, 8);
  const chipsAt = at(scene, 3);
  const cx = 860 + 456; // chip C centre (with letters)
  return (
    <>
      <Win from={0} to={L2}>
        <Route x0={x0} x1={x1} y={165} m={m} mAt={0} gAt={0} pAt={0} lite segY={50} segG={[['green', 0]]} segP={[['purple', 0]]} />
        <Chip x={m} y={165 + 60} center start={wf(scene, 1, 'six', 0, 0, 1)} color={C.ink} size={52}>6 h</Chip>
        {/* big row */}
        <div style={{ position: 'absolute', left: 760, top: 480, transform: 'translate(-50%, -50%)', opacity: crossOut }}><Tex tex={T`\dfrac{t}{4}`} size={130} color={BLUE} /></div>
        <div style={{ position: 'absolute', left: 1160, top: 480, transform: 'translate(-50%, -50%)', opacity: crossOut }}><Tex tex={T`\dfrac{9}{t}`} size={130} color={SLATE} /></div>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: cross * crossOut }}>
          <defs>
            <marker id="ah" markerUnits="userSpaceOnUse" markerWidth="22" markerHeight="22" refX="18" refY="11" orient="auto"><path d="M0,2 L20,11 L0,20 z" fill={AMB} /></marker>
          </defs>
          <line x1={820} y1={400} x2={1110 - (1 - cross) * 290} y2={565 - (1 - cross) * 165} stroke={AMB} strokeWidth={6} strokeLinecap="round" markerEnd="url(#ah)" />
          <line x1={820} y1={565} x2={1110 - (1 - cross) * 290} y2={400 + (1 - cross) * 165} stroke={AMB} strokeWidth={6} strokeLinecap="round" markerEnd="url(#ah)" />
        </svg>
        <div style={{ position: 'absolute', left: 960, top: 410, transform: 'translateX(-50%)', fontSize: 110, fontWeight: 900, opacity: crossOut, background: C.bg, padding: '0 10px', borderRadius: 12 }}>=</div>
        <Eq x={100} y={610} start={wf(scene, 0, 't')} end={L1} tex={T`t \times t = 4 \times 9`} size={64} />
        <EqSplit x={100} y={700} parts={[[T`t \times t =`, wf(scene, 0, 'which')], [T`36`, wf(scene, 0, 'thirty six')]]} size={64} />
        <EqSplit x={1090} y={610} parts={[[T`6 \times 6 =`, wf(scene, 1, 'six', 0, 0, 1)], [T`36`, wf(scene, 1, 'six', 0, 12, 1)]]} size={68} />
        <EqSplit x={1090} y={700} parts={[[T`t =`, wf(scene, 1, 'so')], [T`6`, wf(scene, 1, 'six', 0, 0, 2)]]} size={68} lastColor={OK} />
      </Win>
      <Win from={L2} to={INF}>
        <Route x0={SX0} x1={SX1} y={270} m={SM45} mAt={0} gAt={0} pAt={0} hana={hana}
          segG={[['6 h', six]]} segP={[['4 h', four]]} braceAt={wf(scene, 2, 'three')} braceLit={wf(scene, 2, 'three')} />
        <EqSplit x={100} y={575} parts={[[T`6\,\text{h}`, six], [T`+\,4\,\text{h}`, four], [T`=\,10\,\text{h}`, ten]]} size={64} />
        <EqSplit x={100} y={670} parts={[[T`\text{speed} =`, wf(scene, 3, 'speed')], [T`\dfrac{300}{10}`, wf(scene, 3, 'three')], [T`=\,30\,\text{km/h}`, wf(scene, 4, 'thirty')]]} size={68} lastColor={OK} />
        <Win from={chipsAt} to={INF}>
          <ChoiceRow x={860} y={590} size={54} letters greenAt={wf(scene, 4, 'thirty')} />
        </Win>
        <Confetti x={cx} y={720} start={end} seed={7} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 140, x1 = 1000, y = 330;
  const m45 = x0 + 0.45 * (x1 - x0), m60 = x0 + 0.6 * (x1 - x0);
  const s0 = wf(scene, 3, 'in'), s1 = wf(scene, 3, 'one');
  const m = interpolate(f, [s0, s1], [m45, m60], clamp);
  const RX = 1090;
  const thirty = wf(scene, 0, 'thirty');
  const L7 = at(scene, 7);
  const ok = wf(scene, 6, 'nine');
  return (
    <>
      <Route x0={x0} x1={x1} y={y} m={m} mAt={0} gAt={0} pAt={0} a4={0} a9={0} ok9={ok}
        segG={[['180 km', wf(scene, 3, 'one')]]} segP={[['120 km', wf(scene, 4, 'one')]]} segY={60}
        braceAt={wf(scene, 1, 'three')} braceLit={wf(scene, 1, 'three')} />
      <ChoiceRow x={60} y={745} size={54} glow={thirty} />
      <Chip x={60 + 2 * 144 + 65} y={645} center start={thirty} end={L7} color={AMB} size={52}>Test: 30 km/h</Chip>
      <EqSplit x={RX} y={120} parts={[[T`\dfrac{300}{30} =`, wf(scene, 1, 'three')], [T`10\,\text{h}`, wf(scene, 1, 'ten')]]} size={64} />
      <EqSplit x={RX} y={305} parts={[[T`10 - 4 =`, wf(scene, 2, 'take')], [T`6\,\text{h}`, wf(scene, 2, 'six')]]} size={64} />
      <EqSplit x={RX} y={410} parts={[[T`30 \times 6 =`, wf(scene, 3, 'six')], [T`180`, wf(scene, 3, 'one')]]} size={64} />
      <EqSplit x={RX} y={500} parts={[[T`\dfrac{120}{6} =`, wf(scene, 5, 'one')], [T`20\,\text{km/h}`, wf(scene, 5, 'twenty')]]} size={64} />
      <EqSplit x={RX} y={670} parts={[[T`\dfrac{180}{20} =`, wf(scene, 6, 'one')], [T`9\,\text{h}`, ok]]} size={64} lastColor={OK} />
      <Chip x={570} y={645} center start={wf(scene, 7, 'friendly')} color={GRN} soft size={52}>friendly choices → test one</Chip>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; w?: number; h?: number; from: number; to: number; first: number; children: React.ReactNode }> = ({ x, y, w = 880, h = 250, from, to, first, children }) => {
  const f = useCurrentFrame();
  if (f < first) return null;
  const live = f >= from && f < to;
  const o = ease(f, first, 10) * (live ? 1 : 0.4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transition: 'none' }}>
      {children}
    </div>
  );
};
const Head: React.FC<{ letter: string; value: string; at: number }> = ({ letter, value, at: a }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 30, top: 8, fontSize: 64, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
      {letter}: <span style={{ opacity: ease(f, a, 8) }}>{value}</span>
    </div>
  );
};
/** Frame-gated child inside a card (positions are card-relative). */
const InCard: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 520, x1 = 1520, y = 175;
  const m = x0 + 0.6 * (x1 - x0);
  const A0 = at(scene, 0), B0 = at(scene, 1), D0 = at(scene, 4), E0 = at(scene, 6), END = scene.frames + 10;
  const hanaGreen = (x0 + m) / 2 + 65;
  const hanaPurple = (m + x1) / 2 + 65;
  const e7 = wf(scene, 7, 'her'), e8 = wf(scene, 8, 'purple');
  const hana = f < e7 ? x0 + 130 : f < e8 ? hanaGreen : hanaPurple;
  const hot = f >= e7 && f < e8;
  const fl = f >= wf(scene, 7, 'one') && f < e8 ? 1 + 0.12 * Math.sin(f / 3) : 1;
  void fl;
  const PX = 52;
  return (
    <>
      <Route x0={x0} x1={x1} y={y} m={m} mAt={0} gAt={0} pAt={0} lite segY={-150} mLabel={false}
        segG={[['180 km', 0]]} segP={[['120 km', 0], ['120 km · +4 h', e8]]}
        hana={hana} other={(m + x1) / 2 + 65} hanaHot={hot} otherRing={[wf(scene, 0, 'other'), wf(scene, 0, 'other', 0, 40)]} />
      {/* A */}
      <TCard x={60} y={275} w={900} from={A0} to={B0} first={A0}>
        <Head letter="A" value="20" at={wf(scene, 0, 'twenty')} />
        <InCard x={30} y={100} start={wf(scene, 0, 'other')}><span style={{ fontSize: PX, fontWeight: 800, color: SLATE }}>= the other train's speed</span></InCard>
        <InCard x={30} y={172} start={wf(scene, 0, 'we')}><span style={{ fontSize: PX, fontWeight: 800, color: BLUE }}>asked: the train from X</span></InCard>
      </TCard>
      {/* B */}
      <TCard x={980} y={275} from={B0} to={D0} first={B0}>
        <Head letter="B" value="25" at={wf(scene, 1, 'twenty five')} />
        <InCard x={30} y={84} start={wf(scene, 2, 'combined')}><span style={{ fontSize: 54 }}><EqSplit x={0} y={0} parts={[[T`300 \div 6 =`, wf(scene, 2, 'combined')], [T`50`, wf(scene, 2, 'fifty')]]} size={54} /></span></InCard>
        <InCard x={30} y={158} start={wf(scene, 2, 'evenly')}><Tex tex={T`50 \div 2 = 25`} size={54} color={RED} /></InCard>
        <InCard x={470} y={90} start={wf(scene, 3, 'equally')}><span style={{ fontSize: 48, fontWeight: 900, color: RED }}>not equally fast</span></InCard>
        <InCard x={470} y={156} start={wf(scene, 3, 'four')}><span style={{ fontSize: 52, fontWeight: 900, background: BLUE, color: '#fff', borderRadius: 999, padding: '4px 22px' }}>4 h</span></InCard>
        <InCard x={610} y={154} start={wf(scene, 3, 'nine')}><span style={{ fontSize: 56, fontWeight: 900, color: RED }}>≠ </span><span style={{ fontSize: 52, fontWeight: 900, background: SLATE, color: '#fff', borderRadius: 999, padding: '4px 22px' }}>9 h</span></InCard>
        <Strike x={20} y={196} w={330} start={wf(scene, 3, 'but') + 6} />
      </TCard>
      {/* D */}
      <TCard x={60} y={545} w={900} from={D0} to={E0} first={D0}>
        <Head letter="D" value="36" at={wf(scene, 4, 'thirty six')} />
        <InCard x={30} y={88} start={wf(scene, 4, 'four')} end={wf(scene, 5, 't')}><Tex tex={T`4 \times 9 = 36`} size={56} /></InCard>
        <InCard x={500} y={94} start={wf(scene, 4, 'stopped')} end={at(scene, 5)}><span style={{ fontSize: 48, fontWeight: 900, background: RED, color: '#fff', borderRadius: 999, padding: '4px 22px' }}>stopped here</span></InCard>
        <InCard x={30} y={88} start={wf(scene, 5, 't')}><Tex tex={T`t \times t = 36`} size={56} /></InCard>
        <InCard x={30} y={158} start={wf(scene, 5, 'meeting')}><Tex tex={T`t = 6\,\text{h}`} size={56} color={OK} /></InCard>
      </TCard>
      {/* E */}
      <TCard x={980} y={545} from={E0} to={END} first={E0}>
        <Head letter="E" value="45" at={wf(scene, 6, 'forty five')} />
        <InCard x={30} y={88} start={wf(scene, 7, 'one')}><EqSplit x={0} y={0} parts={[[T`180 \div 4 =`, wf(scene, 7, 'one')], [T`45`, wf(scene, 7, 'hours')]]} size={56} color={RED} /></InCard>
        <InCard x={30} y={162} start={e8}><span style={{ fontSize: 50, fontWeight: 800, color: VIO }}>her train drives purple</span></InCard>
        <Strike x={20} y={128} w={330} start={e8} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const x0 = 260, x1 = 1660, y = 400;
  const mid = (x0 + x1) / 2;
  const one = wf(scene, 1, 'one'), four = wf(scene, 1, 'four');
  return (
    <>
      <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Route x0={x0} x1={x1} y={y} m={mid} mLabel={false} a4={one} a9={four} l4="+1 h" l9="+4 h" p4={[one]} p9={[four]} braceAt={wf(scene, 0, 'two hundred forty')} braceText="240 km" />
      <Chip x={960} y={760} center start={wf(scene, 2, 'speed')} color={GRN} size={56}>speed of the train from Y = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={40} y={110} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1230} y={210} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const x0 = 260, x1 = 1660, y = 640;
  const m = (x0 + x1) / 2;
  const f = useCurrentFrame();
  const vm = x0 + (2 / 3) * (x1 - x0);
  const two = wf(scene, 1, 'two'), four = wf(scene, 1, 'four'), six = wf(scene, 1, 'six');
  const vother = interpolate(f, [two - 10, two + 25, four, four + 30], [x1 - 130, vm, vm, x0], clamp);
  return (
    <>
      <EqSplit x={100} y={150} parts={[[T`t \times t =`, wf(scene, 0, 't')], [T`1 \times 4`, wf(scene, 0, 'one')]]} size={68} />
      <EqSplit x={100} y={250} parts={[[T`t \times t =`, wf(scene, 0, 'which')], [T`4`, wf(scene, 0, 'four', 0, 0, 1)]]} size={68} />
      <EqSplit x={100} y={350} parts={[[T`t =`, wf(scene, 0, 'so')], [T`2\,\text{h}`, wf(scene, 0, 'two')]]} size={68} lastColor={OK} />
      <EqSplit x={1010} y={150} parts={[[T`\text{speed} =`, wf(scene, 2, 'speed')], [T`\dfrac{240}{6}`, wf(scene, 2, 'two hundred forty')]]} size={72} />
      <EqSplit x={1010} y={320} parts={[[T`=\,40\,\text{km/h}`, wf(scene, 3, 'forty')]]} size={80} lastColor={OK} />
      <Route x0={x0} x1={x1} y={y} m={vm} mAt={0} gAt={0} pAt={0} lite mLabel={false} other={vother} />
      <Label x={m} y={y - 118} size={52} color={C.muted} start={wf(scene, 1, 'two hundred forty')}>240 km</Label>
      <EqSplit x={m} y={y + 95} center parts={[[T`2\,\text{h}`, two], [T`+\,4\,\text{h}`, four], [T`=\,6\,\text{h}`, six]]} size={64} />
      <Confetti x={1560} y={400} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <div style={{ position: 'absolute', left: 120, top: 190, width: 1680, height: 560, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
        <EqSplit x={960} y={230} center parts={[[T`(\text{meeting time})^2`, wf(scene, 0, 'square')]]} size={64} lastColor={GRN} />
        <EqSplit x={960} y={340} center parts={[[T`=\,(\text{leftover time 1}) \times (\text{leftover time 2})`, wf(scene, 0, 'leftover')]]} size={56} lastColor={VIO} />
        <EqSplit x={960} y={520} center parts={[[T`6 \times 6 =`, wf(scene, 0, 'multiplied', 0, -6)], [T`4 \times 9`, wf(scene, 0, 'multiplied', 0, 8)]]} size={88} lastColor={OK} />
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="All aboard!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-parts': Parts,
  'sol1-ratio': Ratio,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the route with both trains, M off-scale, "+4 h" and "+9 h". No answer, no choices.
export const Thumb: React.FC = () => {
  const x0 = 70, x1 = 590, y = 270, m = x0 + 0.45 * (x1 - x0);
  const arrow = (xa: number, xb: number, yy: number, color: string) => {
    const d = xb > xa ? 1 : -1;
    return (
      <>
        <div style={{ position: 'absolute', left: Math.min(xa, xb), top: yy - 5, width: Math.abs(xb - xa), height: 10, borderRadius: 5, background: color }} />
        <div style={{ position: 'absolute', left: xb - (d > 0 ? 28 : 0), top: yy - 22, width: 0, height: 0, borderTop: '22px solid transparent', borderBottom: '22px solid transparent', ...(d > 0 ? { borderLeft: `30px solid ${color}` } : { borderRight: `30px solid ${color}` }) }} />
      </>
    );
  };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How', <span key="f" style={{ color: RED }}>Fast?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: x0, top: y - 7, width: x1 - x0, height: 14, borderRadius: 7, background: '#c9cedb' }} />
        <div style={{ position: 'absolute', left: x0, top: y - 9, width: m - x0, height: 18, borderRadius: 9, background: GRN }} />
        <div style={{ position: 'absolute', left: m, top: y - 9, width: x1 - m, height: 18, borderRadius: 9, background: VIO }} />
        <div style={{ position: 'absolute', left: m - 3, top: y - 70, height: 140, borderLeft: `6px dashed ${MET}` }} />
        <div style={{ position: 'absolute', left: x0 - 54, top: y - 36, fontSize: 66, fontWeight: 900 }}>X</div>
        <div style={{ position: 'absolute', left: x1 + 14, top: y - 36, fontSize: 66, fontWeight: 900 }}>Y</div>
        <Train front={m} dir={1} y={y} lane="up" color={BLUE} w={170} />
        <Train front={m} dir={-1} y={y} lane="down" color={SLATE} w={170} />
        {arrow(m, x1 - 10, y - 130, BLUE)}
        {arrow(m, x0 + 10, y + 150, SLATE)}
        <div style={{ position: 'absolute', left: (m + x1) / 2, top: y - 250, transform: 'translateX(-50%)', fontSize: 78, fontWeight: 900, color: BLUE }}>+4 h</div>
        <div style={{ position: 'absolute', left: (m + x0) / 2, top: y + 170, transform: 'translateX(-50%)', fontSize: 78, fontWeight: 900, color: SLATE }}>+9 h</div>
        <div style={{ position: 'absolute', left: (x0 + x1) / 2, top: y + 260, transform: 'translateX(-50%)', fontSize: 66, fontWeight: 900, background: C.card, borderRadius: 999, padding: '0 34px', border: `5px solid ${C.line}`, whiteSpace: 'nowrap' }}>300 km</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
