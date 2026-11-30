import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti, Check } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-pages-sevens-vs-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const P7 = C.violet; // team "7"
const P0 = C.primary; // team "0"
const AMB = C.amber; // fake zeros
const RED = C.red;
const BLU = C.blue;
const tcol = (d: 7 | 0) => (d === 7 ? P7 : P0);
const pc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string) => T`\textcolor{#0cc281}{${s}}`;

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};
const oo = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 7, 7));
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame (all parts keep their place from the start). */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; h?: number }> = ({ x, y, w, start, end = INF, h = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: h, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- page tiles: every 7 is team purple, every 0 is team green, fake zeros are amber and dashed ----------
type TileProps = {
  x: number; y: number; s: string; size?: number; start?: number; end?: number; center?: boolean;
  t7?: number | false; t0?: number | false; fake?: number[]; fakeAt?: number; ring?: number[]; ringAt?: number;
  q?: number[]; qAt?: number; gone?: number[]; pluck?: [number[], number]; strike?: number; strikeDeg?: number; bare?: boolean; ghost?: boolean;
  under?: number[]; underAt?: number; pulse?: number;
};
const Tile: React.FC<TileProps> = ({ x, y, s, size = 64, start = 0, end = INF, center = false, t7 = 0, t0 = 0, fake = [], fakeAt = 0, ring = [], ringAt = 0, q = [], qAt = 0, gone = [], pluck, strike, strikeDeg = -8, bare = false, ghost = false, under = [], underAt = 0, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const bump = pulse === undefined ? 0 : bumpAt(f, pulse);
  const chars = [...s];
  const cw = size * 0.62;
  const wid = (c: string) => (c === '…' ? size * 0.85 : cw);
  const total = chars.reduce((a, c) => a + wid(c), 0) + (bare ? 0 : size * 0.56);
  let cx = bare ? 0 : size * 0.28;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: total, height: size * 1.1 + (bare ? 0 : size * 0.24), transform: `translateX(${center ? '-50%' : '0'}) scale(${1 + 0.14 * bump})`, opacity: o * (ghost ? 0.4 : 1) }}>
      {!bare && <div style={{ position: 'absolute', inset: 0, background: '#fff', borderRadius: size * 0.22, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }} />}
      {!bare && <div style={{ position: 'absolute', right: 0, top: 0, width: 0, height: 0, borderStyle: 'solid', borderWidth: `0 ${size * 0.3}px ${size * 0.3}px 0`, borderColor: `transparent ${C.line} transparent transparent`, borderTopRightRadius: size * 0.22 }} />}
      {chars.map((c, i) => {
        const left = cx;
        cx += wid(c);
        const isFake = fake.includes(i);
        const k = fake.indexOf(i);
        const fp = isFake ? ease(f, fakeAt + k * 7, 14) : 1;
        const isGone = gone.includes(i);
        const pl = pluck && pluck[0].includes(i) ? ease(f, pluck[1] + pluck[0].indexOf(i) * 5, 16) : 0;
        const rp = ring.includes(i) ? ease(f, ringAt, 10) : 0;
        const up = under.includes(i) ? ease(f, underAt, 10) : 0;
        let color: string = C.ink;
        if (c === '7' && t7 !== false && f >= t7) color = P7;
        if (c === '0' && t0 !== false && f >= t0) color = P0;
        if (isFake) color = AMB;
        const glowing = !isFake && color !== C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left, top: bare ? 0 : size * 0.12, width: wid(c), height: size * 1.1, textAlign: 'center', fontSize: size, lineHeight: `${size * 1.1}px`, fontWeight: 900, color, opacity: (isFake ? fp * (isGone ? 0.2 : 0.9) : isGone ? 0.2 : 1) * (1 - pl), transform: `translate(${isFake ? (1 - fp) * -size * 0.9 : 0}px, ${-pl * size * 0.9}px)`, border: isFake ? `${Math.max(3, size * 0.04)}px dashed ${AMB}` : rp > 0 ? `${Math.max(3, size * 0.05)}px solid ${BLU}` : 'none', borderRadius: size * 0.16, background: isFake ? 'rgba(245,159,10,0.10)' : 'transparent', boxSizing: 'border-box', textShadow: glowing ? `0 0 ${size * 0.25}px ${color}55` : 'none' }}>
            {c}
            {up > 0 && <div style={{ position: 'absolute', left: '12%', right: '12%', bottom: size * 0.06, height: Math.max(5, size * 0.07), background: BLU, borderRadius: 4, transform: `scaleX(${up})` }} />}
            {q.includes(i) && f >= qAt && <div style={{ position: 'absolute', left: 0, right: 0, top: -size * 0.62, fontSize: size * 0.62, lineHeight: 1, color: RED, fontWeight: 900, transform: `scale(${pop(f, qAt)})` }}>?</div>}
          </div>
        );
      })}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -6, top: '50%', width: (total + 12) * ease(f, strike, 12), height: 9, borderRadius: 5, background: RED, transform: `rotate(${strikeDeg}deg)` }} />}
    </div>
  );
};

/** Pulsing inline number in a card. */
const Pulse: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at: a, color, children }) => {
  const f = useCurrentFrame();
  const b = bumpAt(f, a);
  return <span style={{ display: 'inline-block', color: color && f >= a ? color : 'inherit', transform: `scale(${1 + 0.3 * b})`, fontWeight: 900 }}>{children}</span>;
};

// ---------- book ----------
const Book: React.FC<{ cx: number; y: number; pw: number; ph: number; start?: number; children?: React.ReactNode }> = ({ cx, y, pw, ph, start = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: cx - pw - 8, top: y + 12, width: 2 * pw + 16, height: ph, borderRadius: 30, background: '#d9deea' }} />
      <div style={{ position: 'absolute', left: cx - pw, top: y, width: pw - 3, height: ph, borderRadius: '26px 8px 8px 26px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: cx + 3, top: y, width: pw - 3, height: ph, borderRadius: '8px 26px 26px 8px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: cx - 3, top: y, width: 6, height: ph, background: '#cfd5e3' }} />
      {children}
    </div>
  );
};

// ---------- the place-value board ----------
type Col = 'h' | 't' | 'o';
const COLX: Record<Col, number> = { h: 200, t: 580, o: 960 };
const COLN: Record<Col, string> = { h: 'hundreds', t: 'tens', o: 'ones' };
const SY: Record<7 | 0, number> = { 7: 262, 0: 392 };
type Val = { col: Col; team: 7 | 0; v: string; at: number; end?: number; red?: boolean };
type Act = [Col, number, number];

const Board: React.FC<{ start?: number; end?: number; vals?: Val[]; act?: Act[]; dim7?: number; extra?: React.ReactNode }> = ({ start = 0, end = INF, vals = [], act = [], dim7 = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const dim = (t: 7 | 0) => (t === 7 ? 1 - 0.6 * ease(f, dim7, 14) : 1);
  return (
    <div style={{ opacity: o }}>
      {(['h', 't', 'o'] as Col[]).map((c) => {
        const a = act.find((x) => x[0] === c && f >= x[1] && f < x[2]);
        return (
          <div key={c}>
            <div style={{ position: 'absolute', left: COLX[c], top: 180, width: 340, height: 335, borderRadius: 28, background: a ? 'rgba(60,131,246,0.10)' : 'rgba(255,255,255,0.8)', border: `5px solid ${a ? BLU : 'rgba(255,255,255,0)'}`, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: COLX[c], top: 194, width: 340, textAlign: 'center', fontSize: 46, fontWeight: 900, color: a ? BLU : C.muted }}>{COLN[c]}</div>
            {([7, 0] as const).map((t) => (
              <div key={t} style={{ position: 'absolute', left: COLX[c] + 22, top: SY[t], width: 296, height: 108, borderRadius: 24, border: `4px dashed ${tcol(t)}88`, background: t === 7 ? C.violetSoft : C.primarySoft, boxSizing: 'border-box', opacity: dim(t) }}>
                <div style={{ position: 'absolute', left: 16, top: 20, width: 64, height: 64, borderRadius: '50%', background: tcol(t), color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
              </div>
            ))}
          </div>
        );
      })}
      {vals.map((v, i) => {
        if (f < v.at || f >= (v.end ?? INF)) return null;
        const p = pop(f, v.at);
        return (
          <div key={i} style={{ position: 'absolute', left: COLX[v.col] + 96, top: SY[v.team], width: 210, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: v.red ? RED : tcol(v.team), opacity: dim(v.team) * ease(f, v.at, 6) * (1 - ease(f, (v.end ?? INF) - 7, 7)), transform: `scale(${p})` }}>
            {v.v}
          </div>
        );
      })}
      {vals.filter((v) => v.red).map((v, i) => (f >= v.at && f < (v.end ?? INF) ? <div key={i} style={{ position: 'absolute', left: COLX[v.col] + 22, top: SY[v.team], width: 296, height: 108, borderRadius: 24, border: `6px solid ${RED}`, boxSizing: 'border-box' }} /> : null))}
      <div style={{ position: 'absolute', left: 200, top: 545, width: 1100, height: 255, borderRadius: 28, background: 'rgba(255,255,255,0.65)' }} />
    </div>
  );
};

const Score: React.FC<{ start?: number; end?: number; s7?: [string, number]; s0?: [string, number]; dim7?: number }> = ({ start = 0, end = INF, s7, s0, dim7 = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const row = (t: 7 | 0, y: number, v?: [string, number]) => (
    <div style={{ position: 'absolute', left: 1430, top: y, width: 400, display: 'flex', alignItems: 'baseline', gap: 24, opacity: t === 7 ? 1 - 0.6 * ease(f, dim7, 14) : 1 }}>
      <div style={{ fontSize: 64, fontWeight: 900, color: tcol(t), width: 130 }}>{t}s:</div>
      {v && f >= v[1] && <div style={{ fontSize: 96, fontWeight: 900, color: tcol(t), transform: `scale(${pop(f, v[1])})`, transformOrigin: '0 60%' }}>{v[0]}</div>}
    </div>
  );
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 1400, top: 190, width: 460, height: 310, borderRadius: 28, background: '#fff', boxShadow: '0 6px 22px rgba(30,40,80,0.09)' }} />
      {row(7, 215, s7)}
      {row(0, 355, s0)}
    </div>
  );
};

// ---------- choice row ----------
const CH = ['9', '99', '100', '111', '120'];
const ChoiceRow: React.FC<{ x: number; y: number; lit?: Record<number, number>; bad?: Record<number, number>; win?: number; winAt?: number; size?: number; gap?: number }> = ({ x, y, lit = {}, bad = {}, win, winAt = INF, size = 60, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        const x2 = bad[i] !== undefined && f >= bad[i];
        return (
          <div key={i} style={{ background: w ? C.green : x2 ? '#fdecec' : C.card, color: w ? '#fff' : x2 ? RED : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${x2 ? RED : b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: w ? '#fff' : x2 ? RED : C.muted, fontSize: size * 0.62, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {x2 && <span style={{ marginLeft: 10, fontSize: size * 0.8 }}>✕</span>}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ children: React.ReactNode; w?: number }> = ({ children, w = 1130 }) => (
  <Card x={100} y={170} w={w} start={0} size={52} color={C.ink}>
    <span style={{ fontWeight: 600 }}>{children}</span>
  </Card>
);
const QText: React.FC<{ pulses?: number[] }> = ({ pulses = [INF, INF, INF, INF] }) => (
  <>
    Pages of a book are numbered from <Pulse at={pulses[0]}>1</Pulse> to <span style={{ whiteSpace: 'nowrap' }}><Pulse at={pulses[1]}>999</Pulse>.</span> How many more times is the digit <Pulse at={pulses[2]} color={P7}>7</Pulse> printed than the digit <Pulse at={pulses[3]} color={P0}>0</Pulse>?
  </>
);

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, o = 0) => wf(scene, 0, p, o);
  const two0 = w('two zeros', 0);
  const two7 = w('two sevens', 0);
  return (
    <>
      <Book cx={960} y={250} pw={520} ph={450}>
        <Tile x={680} y={385} s="500" size={150} center bare t0={two0} t7={false} />
        <Tile x={1240} y={385} s="707" size={150} center bare t7={two7} t0={false} />
      </Book>
      <Label x={680} y={612} start={two0} size={60} color={P0} weight={900}>two 0s</Label>
      <Label x={1240} y={612} start={two7} size={60} color={P7} weight={900}>two 7s</Label>
      <GapChip start={w('guess the gap', 0)} />
    </>
  );
};
const GapChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 960 - 78, top: 475 - 78, width: 156, height: 156, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 10px 28px rgba(245,159,10,0.4)' }}>?</div>
  );
};

// ---------- Question ----------
const MiniBook: React.FC<{ s7: number; s0: number }> = ({ s7, s0 }) => (
  <Book cx={1620} y={230} pw={150} ph={200}>
    <Label x={1545} y={265} start={s7} size={110} color={P7} weight={900}>7</Label>
    <Label x={1695} y={265} start={s0} size={110} color={P0} weight={900}>0</Label>
  </Book>
);
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const pul = [w(0, 'one to', 0), w(0, 'nine hundred', 0), w(1, 'seven', 0), w(1, 'zero', 0)];
  return (
    <>
      <QCard><QText pulses={pul} /></QCard>
      <ChoiceRow x={100} y={470} />
      <MiniBook s7={pul[2]} s0={pul[3]} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  return (
    <>
      <Tile x={960} y={190} s="77" size={190} center start={w(0, 'page seventy-seven', 0)} />
      <Label x={960} y={440} start={w(0, 'two sevens', 0)} size={76} color={P7} weight={900}>= two 7s</Label>
      <Chip x={170} y={620} start={w(1, 'count every seven', 0)} color={P7} soft size={58}>number of 7s</Chip>
      <Label x={715} y={618} start={w(1, 'find the difference', 0)} size={84} weight={900}>−</Label>
      <Chip x={790} y={620} start={w(1, 'count every zero', 0)} color={P0} soft size={58}>number of 0s</Chip>
      <Label x={1290} y={618} start={w(1, 'find the difference', 6)} size={84} weight={900} center={false} color={AMB}>= ?</Label>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard><QText /></QCard>
    <ChoiceRow x={100} y={470} />
    <Countdown scene={scene} seconds={5} x={1540} y={520} tick={TICK} />
  </>
);
const VCard: React.FC<{ start?: number; pulses?: number[] }> = ({ start = 0, pulses = [INF, INF, INF, INF] }) => (
  <Card x={150} y={230} w={1060} start={start} size={64}>
    A shorter book has pages <Pulse at={pulses[0]}>1</Pulse> to <span style={{ whiteSpace: 'nowrap' }}><Pulse at={pulses[1]}>299</Pulse>.</span> How many more <span style={{ whiteSpace: 'nowrap' }}><Pulse at={pulses[2]} color={P7}>7</Pulse>s</span> than <span style={{ whiteSpace: 'nowrap' }}><Pulse at={pulses[3]} color={P0}>0</Pulse>s?</span>
  </Card>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard />
    <Countdown scene={scene} seconds={5} x={1540} y={520} tick={TICK} />
  </>
);

// ---------- Solution 1: sevens ----------
const Sol1Sevens: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const vals: Val[] = [
    { col: 'o', team: 7, v: '100', at: w(2, "that's one hundred", 0) },
    { col: 't', team: 7, v: '100', at: w(4, 'one hundred sevens', 0) },
    { col: 'h', team: 7, v: '100', at: w(5, 'one hundred more', 0) },
  ];
  const act: Act[] = [['o', a(1), a(3)], ['t', a(3), a(5)], ['h', a(5), INF]];
  const g0 = w(4, 'from the first hundred', 0);
  const g1 = w(4, 'the nine hundreds', 0);
  const f = useCurrentFrame();
  return (
    <>
      <Board start={w(0, 'place by place', -10) < 0 ? 0 : 0} vals={vals} act={act} />
      <Score start={w(0, 'starting with', 0)} s7={['300', w(6, 'three hundred sevens', 0)]} />
      {/* L1 ones: 7, 17, 27, ..., 997 */}
      <Tile x={235} y={585} s="7" size={72} start={w(1, 'seven,', 0)} end={a(3)} />
      <Tile x={385} y={585} s="17" size={72} start={w(1, 'seventeen', 0)} end={a(3)} ring={[0]} ringAt={w(2, 'one up to', 0)} />
      <Tile x={565} y={585} s="27" size={72} start={w(1, 'twenty-seven', 0)} end={a(3)} ring={[0]} ringAt={w(2, 'one up to', 0)} />
      <Tile x={745} y={585} s="…" size={72} bare start={w(1, 'and so on', 0)} end={a(3)} />
      <Tile x={880} y={585} s="997" size={72} start={w(1, 'nine hundred ninety-seven', 0)} end={a(3)} ring={[0, 1]} ringAt={w(2, 'one up to', 0)} />
      <Label x={277} y={700} start={w(2, 'nothing', 0)} end={a(3)} size={48} color={BLU} weight={900}>nothing</Label>
      <Label x={690} y={700} start={w(2, 'one up to', 0)} end={a(3)} size={48} color={BLU} weight={900}>1 … 99</Label>
      {/* L3 tens: 70..79 block, ten hundred-groups */}
      <Tile x={230} y={585} s="70" size={72} start={w(3, 'seventy to', 0)} end={a(4)} />
      <Tile x={385} y={585} s="71" size={72} start={w(3, 'seventy to', 8)} end={a(4)} />
      <Tile x={540} y={585} s="…" size={72} bare start={w(3, 'seventy to', 16)} end={a(4)} />
      <Tile x={610} y={585} s="79" size={72} start={w(3, 'seventy-nine', 0)} end={a(4)} />
      <Label x={475} y={700} start={w(3, 'block of ten', 0)} end={a(4)} size={52} weight={900}>block of 10</Label>
      <Groups start={w(3, 'every hundred pages', 0)} g0={g0} g1={g1} end={a(5)} />
      <Chip x={230} y={590} start={w(4, 'ten hundreds', 0)} end={a(5)} color={P7} soft size={56}>10 hundreds</Chip>
      <Label x={810} y={715} start={w(4, 'from the first hundred', 0)} end={a(5)} size={50} color={P7} weight={900} center={false}>first</Label>
      <Label x={1290} y={715} start={w(4, 'the nine hundreds', 0)} end={a(5)} size={50} color={P7} weight={900} center>900s</Label>
      <Build x={230} y={685} size={70} gap={18} end={a(5)} parts={[[T`10`, w(4, 'ten blocks', 0)], [T`\times\ 10`, w(4, 'of ten make', 0)], [T`= 100`, w(4, 'one hundred sevens', 0)]]} />
      {/* L5 hundreds */}
      <Tile x={300} y={600} s="700" size={86} start={w(5, 'seven hundred up', 0)} end={a(6)} />
      <Tile x={560} y={600} s="…" size={86} bare start={w(5, 'seven hundred up', 14)} end={a(6)} />
      <Tile x={690} y={600} s="799" size={86} start={w(5, 'seven hundred ninety-nine', 0)} end={a(6)} />
      {/* L6 sum */}
      <Build x={250} y={640} size={86} gap={20} parts={[[T`100`, w(6, 'one hundred,', 0)], [T`+\ 100`, w(6, 'plus one hundred,', 0)], [T`+\ 100`, w(6, 'plus one hundred:', 0)], [T`= 300`, w(6, 'three hundred', 0)]]} />
      {f < 0 && null}
    </>
  );
};

/** Ten hundred-groups, each with one small block; they light up one by one between frames g0 and g1. */
const Groups: React.FC<{ start: number; g0: number; g1: number; end: number }> = ({ start, g0, g1, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ opacity: o }}>
      {range(10).map((k) => {
        const lit = f >= g0 + ((g1 - g0) * k) / 9;
        const apx = ease(f, start + k * 4, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: 810 + k * 52, top: 590, width: 42, height: 96, borderRadius: 10, background: lit ? C.violetSoft : '#fff', border: `4px solid ${lit ? P7 : C.line}`, boxSizing: 'border-box', transform: `scale(${apx})`, boxShadow: '0 4px 10px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 7, right: 7, top: 56, height: 18, borderRadius: 5, background: P7, opacity: 0.9 }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- Solution 1: zeros ----------
const Blank3: React.FC<{ x: number; y: number; start: number; end?: number; strikeAt: number }> = ({ x, y, start, end = INF, strikeAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(3).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 120, top: y, width: 100, height: 120, border: `5px dashed ${C.muted}`, borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, color: P0 }}>{i === 0 ? '0' : ''}</div>
      ))}
      <Strike x={x - 6} y={y + 56} w={112} start={strikeAt} h={10} />
    </div>
  );
};
const Sol1Zeros: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const vals: Val[] = [
    { col: 'o', team: 7, v: '100', at: 0 },
    { col: 't', team: 7, v: '100', at: 0 },
    { col: 'h', team: 7, v: '100', at: 0 },
    { col: 'o', team: 0, v: '99', at: w(2, 'ninety-nine zeros', 0) },
    { col: 't', team: 0, v: '90', at: w(4, 'ninety zeros', 0) },
    { col: 'h', team: 0, v: '0', at: w(5, 'no zeros at all', 0) },
  ];
  const act: Act[] = [['o', a(1), a(3)], ['t', a(3), a(5)], ['h', a(5), INF]];
  return (
    <>
      <Board vals={vals} act={act} dim7={0} />
      <Score s7={['300', 0]} dim7={0} s0={['189', w(5, 'one hundred eighty-nine', 0)]} />
      {/* L0 */}
      <Blank3 x={260} y={610} start={w(0, 'never starts', -6)} end={a(1)} strikeAt={w(0, 'never starts', 0)} />
      <Label x={680} y={640} start={w(0, 'never starts', 0)} end={a(1)} size={56} color={RED} weight={900} center={false}>never STARTS with 0</Label>
      {/* L1 ones */}
      <Tile x={230} y={600} s="10" size={72} start={w(1, 'ten,', 0)} end={a(2)} />
      <Tile x={380} y={600} s="20" size={72} start={w(1, 'twenty,', 0)} end={a(2)} />
      <Tile x={530} y={600} s="30" size={72} start={w(1, 'thirty,', 0)} end={a(2)} />
      <Tile x={690} y={600} s="…" size={72} bare start={w(1, 'all the way', 0)} end={a(2)} />
      <Tile x={800} y={600} s="990" size={72} start={w(1, 'nine hundred ninety', 0)} end={a(2)} />
      {/* L2 */}
      <Build x={230} y={610} size={64} gap={14} end={a(3)} parts={[[T`10 \times 1`, w(2, 'ten times one', 0)], [T`,\ \dots,`, w(2, 'up to', 0)], [T`10 \times 99`, w(2, 'ten times ninety-nine', 0)]]} />
      <Tile x={1090} y={590} s="0" size={110} start={w(2, 'no page zero', 0)} end={a(3)} strike={w(2, 'no page zero', 6)} strikeDeg={-42} />
      <Label x={1150} y={730} start={w(2, 'no page zero', 0)} end={a(3)} size={50} color={RED} weight={900}>no page 0</Label>
      {/* L3 tens */}
      <Tile x={280} y={590} s="105" size={120} start={w(3, 'the zero needs', 0)} end={a(4)} under={[0]} underAt={w(3, 'a digit before', 0)} />
      <Label x={560} y={748} start={w(3, 'a digit before', 0)} end={a(4)} size={50} color={BLU} weight={900} center={false}>digit before it</Label>
      {/* L4 template */}
      <TemplateBoxes x={240} y={620} start={w(4, 'nine choices', -6)} end={a(5)} />
      <Label x={290} y={560} start={w(4, 'nine choices', 0)} end={a(5)} size={50} color={BLU} weight={900}>1–9</Label>
      <Label x={670} y={560} start={w(4, 'ten for the last', 0)} end={a(5)} size={50} color={BLU} weight={900}>0–9</Label>
      <Label x={290} y={750} start={w(4, 'nine choices', 0)} end={a(5)} size={46} weight={900}>9 choices</Label>
      <Label x={670} y={750} start={w(4, 'ten for the last', 0)} end={a(5)} size={46} weight={900}>10 choices</Label>
      <Build x={810} y={650} size={70} gap={12} end={a(5)} parts={[[T`9`, w(4, 'nine times', 0)], [T`\times\ 10`, w(4, 'times ten', 0)], [T`= 90`, w(4, 'ninety zeros', 0)]]} />
      {/* L5 hundreds + sum */}
      <Label x={230} y={590} start={w(5, 'no zeros at all', 0)} size={60} color={P0} weight={900} center={false}>0 never leads</Label>
      <Build x={230} y={680} size={84} gap={18} parts={[[T`99`, w(5, 'ninety-nine plus', 0)], [T`+\ 90`, w(5, 'plus ninety', 0)], [T`= 189`, w(5, 'one hundred eighty-nine', 0)]]} />
    </>
  );
};
const TemplateBoxes: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(3).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * 190, top: y, width: 100, height: 120, border: `5px dashed ${i === 1 ? P0 : C.muted}`, background: i === 1 ? C.primarySoft : 'transparent', borderRadius: 18, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, color: P0 }}>{i === 1 ? '0' : ''}</div>
      ))}
    </div>
  );
};

// ---------- Solution 1: answer ----------
const Sol1Answer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const rev = at(scene, 2, 0);
  return (
    <>
      <Eq x={200} y={230} size={150} start={w(0, 'three hundred', 0)} tex={pc('300')} />
      <Label x={335} y={420} start={w(0, 'three hundred', 0)} size={60} color={P7} weight={900}>7s</Label>
      <Eq x={505} y={230} size={150} start={w(0, 'minus', 0)} tex={T`-`} />
      <Eq x={660} y={230} size={150} start={w(0, 'one hundred eighty-nine', 0)} tex={gc('189')} />
      <Label x={790} y={420} start={w(0, 'one hundred eighty-nine', 0)} size={60} color={P0} weight={900}>0s</Label>
      <Eq x={985} y={230} size={150} start={rev} tex={T`= 111`} color={C.green} />
      <ChoiceRow x={200} y={590} win={3} winAt={segStart(scene, 2, 1, 0)} />
      <Confetti x={1590} y={330} start={rev} seed={11} />
      <Badge x={1590} y={330} value="111" start={rev} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- Solution 2: fake zeros ----------
const Balance: React.FC<{ start: number; end?: number; liftAt?: number; labelAt: number; tagAt?: number; fadeLabel0?: number }> = ({ start, end = INF, liftAt = INF, labelAt, tagAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const lift = ease(f, liftAt, 30);
  const th = (lift * 7 * Math.PI) / 180;
  const ax = 310 * Math.cos(th);
  const ayL = 388 + 310 * Math.sin(th);
  const ayR = 388 - 310 * Math.sin(th);
  const cardTop = (ay: number) => ay + 70;
  const afloat = lift * 190;
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <polygon points="960,396 900,540 1020,540" fill="#aab2c3" />
        <line x1={960 - 560 * Math.cos(th)} y1={388 + 560 * Math.sin(th)} x2={960 + 560 * Math.cos(th)} y2={388 - 560 * Math.sin(th)} stroke="#6b7385" strokeWidth={16} strokeLinecap="round" />
        <line x1={960 - ax - 150} y1={cardTop(ayL)} x2={960 - ax} y2={ayL} stroke="#aab2c3" strokeWidth={5} />
        <line x1={960 - ax + 150} y1={cardTop(ayL)} x2={960 - ax} y2={ayL} stroke="#aab2c3" strokeWidth={5} />
        <line x1={960 + ax - 150} y1={cardTop(ayR)} x2={960 + ax} y2={ayR} stroke="#aab2c3" strokeWidth={5} />
        <line x1={960 + ax + 150} y1={cardTop(ayR)} x2={960 + ax} y2={ayR} stroke="#aab2c3" strokeWidth={5} />
      </Stage>
      <div style={{ position: 'absolute', left: 960 - ax - 200, top: cardTop(ayL), width: 400, height: 120, borderRadius: 22, background: P7, boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: 960 + ax - 200, top: cardTop(ayR), width: 252, height: 120, borderRadius: '22px 0 0 22px', background: P0, boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: 960 + ax - 200 + 252, top: cardTop(ayR) - afloat, width: 148, height: 120, borderRadius: '0 22px 22px 0', background: 'rgba(245,159,10,0.22)', border: `5px dashed ${AMB}`, boxSizing: 'border-box' }} />
      {labelAt < INF && f >= labelAt && (
        <>
          <div style={{ position: 'absolute', left: 960 - ax - 200, top: cardTop(ayL) + 136, width: 400, textAlign: 'center', fontSize: 70, fontWeight: 900, color: P7, opacity: ease(f, labelAt, 8) }}>7s: 300</div>
          <div style={{ position: 'absolute', left: 960 + ax - 200, top: cardTop(ayR) + 136, width: 400, textAlign: 'center', fontSize: 70, fontWeight: 900, color: P0, opacity: ease(f, labelAt, 8) * (1 - ease(f, liftAt, 10)) }}>0s: 300</div>
        </>
      )}
      {liftAt < INF && f >= liftAt && (
        <div style={{ position: 'absolute', left: 960 + ax - 200 + 252 - 110, top: cardTop(ayR) - afloat - 78, width: 370, textAlign: 'center', fontSize: 54, fontWeight: 900, color: AMB, opacity: ease(f, liftAt + 10, 10) }}>fake zeros</div>
      )}
      {tagAt < INF && f >= tagAt && (
        <div style={{ position: 'absolute', left: 960 - 310 - 260, top: 690, width: 520, textAlign: 'center', fontSize: 56, fontWeight: 900, color: P7, opacity: ease(f, tagAt, 10), transform: `translateY(${(1 - ease(f, tagAt, 10)) * 14}px)` }}>every 7 is real</div>
      )}
    </div>
  );
};

const Sol2Pad: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const stripAt = w(1, 'now the pages run', 0);
  const f = useCurrentFrame();
  void f;
  const bars = w(2, 'the ten digits', 0);
  return (
    <>
      {/* L0 */}
      <Chip x={960} y={190} center start={w(0, 'three digits', 0)} end={a(2)} color={C.blue} soft size={54}>3 digits</Chip>
      <Tile x={960} y={300} s="7" size={200} center start={w(0, 'page seven', 0)} end={w(0, 'two zeros', 6)} />
      <Tile x={960} y={300} s="007" size={200} center start={w(0, 'two zeros', 0)} end={w(1, 'add a page', 0)} fake={[0, 1]} fakeAt={w(0, 'two zeros', 0)} />
      {/* L1 */}
      <Tile x={960} y={300} s="000" size={200} center start={w(1, 'add a page', 0)} end={stripAt + 6} fake={[0, 1, 2]} fakeAt={w(1, 'add a page', 0)} />
      <Tile x={250} y={640} s="000" size={72} start={w(1, 'run from', 0)} end={a(2) + 60} fake={[0, 1, 2]} fakeAt={w(1, 'run from', 0)} />
      <Tile x={470} y={640} s="001" size={72} start={w(1, 'run from', 10)} end={a(2) + 60} fake={[0, 1]} fakeAt={w(1, 'run from', 10)} />
      <Tile x={690} y={640} s="002" size={72} start={w(1, 'run from', 20)} end={a(2) + 60} fake={[0, 1]} fakeAt={w(1, 'run from', 20)} />
      <Tile x={910} y={640} s="…" size={72} bare start={w(1, 'run from', 30)} end={a(2) + 60} />
      <Tile x={1020} y={640} s="998" size={72} start={w(1, 'up to three', 0)} end={a(2) + 60} />
      <Tile x={1240} y={640} s="999" size={72} start={w(1, 'up to three', 8)} end={a(2) + 60} />
      {/* L2 histogram */}
      <Chip x={960} y={190} center start={w(2, 'one thousand', 0)} end={a(3)} color={C.blue} soft size={54}>1000 pages</Chip>
      {range(10).map((d) => (
        <Bar key={d} d={d} start={bars + d * 4} end={a(3)} />
      ))}
      <Label x={960} y={296} start={w(2, 'one hundred each', 0)} end={a(3)} size={58} weight={900}>100 each</Label>
      {/* L3 balance */}
      <Balance start={w(3, 'sevens and zeros', 0)} labelAt={w(3, 'three hundred each', 0)} tagAt={w(3, 'every seven is real', 0)} />
    </>
  );
};
const Bar: React.FC<{ d: number; start: number; end: number }> = ({ d, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = (1 - ease(f, end - 7, 7));
  const col = d === 0 ? P0 : d === 7 ? P7 : '#cfd5e3';
  const g = ease(f, start, 12);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 430 + d * 106, top: 360 + 190 * (1 - g), width: 90, height: 190 * g, borderRadius: 14, background: col }} />
      <div style={{ position: 'absolute', left: 430 + d * 106, top: 560, width: 90, textAlign: 'center', fontSize: 60, fontWeight: 900, color: d === 0 ? P0 : d === 7 ? P7 : C.ink, opacity: g }}>{d}</div>
    </div>
  );
};

const Sol2Fakes: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const rowsEnd = a(4);
  const f = useCurrentFrame();
  return (
    <>
      <Balance start={0} end={w(0, 'page zero zero zero', 0)} labelAt={0} liftAt={w(0, 'fake zeros', 0)} />
      {/* rows of fakes */}
      <Tile x={230} y={200} s="000" size={72} start={w(0, 'page zero zero zero', 0)} end={rowsEnd} fake={[0, 1, 2]} fakeAt={w(0, 'page zero zero zero', 0)} />
      <Chip x={560} y={205} start={w(0, 'has three', 0)} end={rowsEnd} color={AMB} soft size={52}>3 fakes</Chip>
      <Tile x={230} y={360} s="001" size={72} start={w(1, 'pages one', 0)} end={rowsEnd} fake={[0, 1]} fakeAt={w(1, 'pages one', 0)} ring={[0]} ringAt={w(1, 'a fake zero', 0)} />
      <Tile x={420} y={360} s="002" size={72} start={w(1, 'pages one', 8)} end={rowsEnd} fake={[0, 1]} fakeAt={w(1, 'pages one', 8)} ring={[0]} ringAt={w(1, 'a fake zero', 0)} />
      <Tile x={610} y={360} s="…" size={72} bare start={w(1, 'pages one', 16)} end={rowsEnd} />
      <Tile x={700} y={360} s="099" size={72} start={w(1, 'ninety-nine', 0)} end={rowsEnd} fake={[0]} fakeAt={w(1, 'ninety-nine', 0)} ring={[0]} ringAt={w(1, 'a fake zero', 0)} />
      <Chip x={960} y={365} start={w(1, "that's ninety-nine more", 0)} end={rowsEnd} color={AMB} soft size={52}>99 fakes</Chip>
      <Tile x={230} y={520} s="001" size={72} start={w(2, 'pages one', 0)} end={rowsEnd} fake={[0, 1]} fakeAt={w(2, 'pages one', 0)} ring={[1]} ringAt={w(2, 'a second fake', 0)} />
      <Tile x={420} y={520} s="002" size={72} start={w(2, 'pages one', 8)} end={rowsEnd} fake={[0, 1]} fakeAt={w(2, 'pages one', 8)} ring={[1]} ringAt={w(2, 'a second fake', 0)} />
      <Tile x={610} y={520} s="…" size={72} bare start={w(2, 'pages one', 16)} end={rowsEnd} />
      <Tile x={700} y={520} s="009" size={72} start={w(2, 'to nine', 0)} end={rowsEnd} fake={[0, 1]} fakeAt={w(2, 'to nine', 0)} ring={[1]} ringAt={w(2, 'a second fake', 0)} />
      <Chip x={960} y={525} start={w(2, "that's nine more", 0)} end={rowsEnd} color={AMB} soft size={52}>9 fakes</Chip>
      <Build x={230} y={690} size={88} gap={20} end={rowsEnd} parts={[[T`3`, w(3, 'three plus', 0)], [T`+\ 99`, w(3, 'plus ninety-nine', 0)], [T`+\ 9`, w(3, 'plus nine makes', 0)], [T`= 111`, w(3, 'one hundred eleven', 0)]]} />
      {f < rowsEnd && <Check x={1010} y={705} start={w(3, 'same answer', 0)}><span style={{ color: C.ink }}>same answer</span></Check>}
      {/* L4 */}
      <Tile x={960} y={230} s="999" size={150} center start={w(4, 'the last page', 0)} />
      <Chip x={960} y={470} center start={w(4, 'the last page', 8)} color={AMB} soft size={62}>last page: all 9s</Chip>
      <Chip x={960} y={600} center start={w(4, 'a fair share', 0)} color={P0} soft size={62}>every digit fair</Chip>
    </>
  );
};

// ---------- traps ----------
const MiniPanel: React.FC<{ x: number; y: number; name: string; start: number; end?: number; two?: boolean; v7?: number; v0: { v: string; at: number; end?: number; red?: boolean; color?: string }[] }> = ({ x, y, name, start, end = INF, two = false, v7, v0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const slot = (t: 7 | 0, top: number) => (
    <div style={{ position: 'absolute', left: 20, top, width: 296, height: 108, borderRadius: 24, border: `4px dashed ${tcol(t)}88`, background: t === 7 ? C.violetSoft : C.primarySoft, boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', left: 16, top: 20, width: 64, height: 64, borderRadius: '50%', background: tcol(t), color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
    </div>
  );
  const top0 = two ? 190 : 78;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 336, height: two ? 318 : 206, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 28, background: 'rgba(255,255,255,0.85)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontSize: 46, fontWeight: 900, color: C.muted }}>{name}</div>
      {two && slot(7, 72)}
      {two && v7 !== undefined && f >= v7 && <div style={{ position: 'absolute', left: 96, top: 72, width: 210, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: P7, transform: `scale(${pop(f, v7)})` }}>100</div>}
      {slot(0, top0)}
      {v0.map((v, i) => (f >= v.at && f < (v.end ?? INF) ? (
        <div key={i}>
          <div style={{ position: 'absolute', left: 96, top: top0, width: 210, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: v.color ?? (v.red ? RED : P0), transform: `scale(${pop(f, v.at)})`, opacity: 1 - ease(f, (v.end ?? INF) - 6, 6) }}>{v.v}</div>
          {v.red && <div style={{ position: 'absolute', left: 20, top: top0, width: 296, height: 108, borderRadius: 24, border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: 1 - ease(f, (v.end ?? INF) - 6, 6) }} />}
        </div>
      ) : null))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const bad = { 4: lineEnd(scene, 2) - 14, 2: lineEnd(scene, 4) - 14, 1: lineEnd(scene, 5) - 14, 0: lineEnd(scene, 6) - 14 };
  const lit = { 4: w(0, 'choice e', 0), 2: w(3, 'choice c', 0), 1: w(5, 'choice b', 0), 0: w(6, 'choice a', 0) };
  const e0 = a(3);
  return (
    <>
      <ChoiceRow x={200} y={730} lit={lit} bad={bad} />
      {/* E */}
      <MiniPanel x={1000} y={190} name="ones" start={w(0, 'ninety zeros', 0)} end={e0} v0={[{ v: '90', at: w(0, 'ninety zeros', 0), red: true }]} />
      <MiniPanel x={380} y={190} name="tens" start={w(0, 'copying', 0)} end={e0} v0={[{ v: '90', at: w(0, 'copying', 0) }]} />
      <Stage>
        <ArrowR x1={730} x2={990} y={300} start={w(0, 'copying', 6)} end={e0} />
      </Stage>
      <Build x={380} y={440} size={72} end={a(2)} parts={[[T`90 + 90`, w(1, 'ninety plus', 0)], [T`= 180`, w(1, 'one hundred eighty', 0)]]} />
      <Build x={380} y={550} size={72} end={a(2)} parts={[[T`300`, w(1, 'three hundred', 0)], [T`-\ 180`, w(1, 'minus that', 0)], [T`= 120`, w(1, 'one hundred twenty', 0)]]} />
      <Strike x={1140} y={316} w={120} start={w(2, 'not ninety', 0)} end={e0} h={10} />
      <Tile x={380} y={460} s="10" size={72} start={w(2, 'ten up to', 0)} end={e0} />
      <Tile x={540} y={460} s="…" size={72} bare start={w(2, 'ten up to', 8)} end={e0} />
      <Tile x={650} y={460} s="990" size={72} start={w(2, 'nine hundred ninety', 0)} end={e0} />
      <Label x={950} y={478} start={w(2, 'ninety-nine pages', 0)} end={e0} size={64} color={P0} weight={900} center={false}>99 pages</Label>
      {/* C */}
      <MiniPanel x={380} y={185} name="tens" two start={w(3, 'one hundred times', 0)} end={a(5)} v7={w(3, 'like seven', 0)}
        v0={[{ v: '100', at: w(3, 'one hundred times', 0), end: w(4, 'one zero', 0), red: true }, { v: '90', at: w(4, 'and ten in', 0) }]} />
      <MiniPanel x={1000} y={185} name="ones" two start={w(3, 'one hundred times', 0)} end={a(5)} v7={w(3, 'like seven', 0)}
        v0={[{ v: '100', at: w(3, 'one hundred times', 0), end: w(4, 'one zero', 0), red: true }, { v: '99', at: w(4, 'one zero in', 0) }]} />
      <Label x={1170} y={520} start={w(4, 'no page zero', 0)} end={a(5)} size={50} color={RED} weight={900}>−1: no page 0</Label>
      <Label x={560} y={520} start={w(4, 'never leads', 0)} end={a(5)} size={50} color={RED} weight={900}>−10: 0 never leads</Label>
      {/* B */}
      <Label x={960} y={200} start={w(5, 'took back', 0)} end={a(6)} size={56} color={C.ink} weight={900}>front 0 of pages 1 to 99 taken back</Label>
      <FakeRow y={320} start={a(5) + 4} end={a(6)} mode="front" qAt={w(5, 'took back', 0)} />
      {/* A */}
      <Label x={960} y={200} start={w(6, 'took back', 0)} size={56} color={C.ink} weight={900}>second 0 of pages 1 to 9 taken back</Label>
      <FakeRow y={320} start={a(6) + 4} mode="second" qAt={w(6, 'took back', 0)} />
    </>
  );
};
const ArrowR: React.FC<{ x1: number; x2: number; y: number; start: number; end: number }> = ({ x1, x2, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  return (
    <g opacity={1 - ease(f, end - 7, 7)}>
      <line x1={x1} y1={y} x2={x1 + (x2 - x1) * p} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - 28},${y - 20} ${x2 - 28},${y + 20}`} fill={C.ink} opacity={p} />
    </g>
  );
};
const FakeRow: React.FC<{ y: number; start: number; end?: number; mode: 'front' | 'second'; qAt: number }> = ({ y, start, end = INF, mode, qAt }) => {
  const gone = mode === 'front' ? [0] : [1];
  const q = mode === 'front' ? [1] : [0];
  return (
    <>
      <Tile x={300} y={y} s="000" size={96} start={start} end={end} fake={[0, 1, 2]} fakeAt={start} q={[0, 1, 2]} qAt={qAt + 12} />
      <Tile x={640} y={y} s="001" size={96} start={start + 6} end={end} fake={[0, 1]} fakeAt={start + 6} gone={gone} q={q} qAt={qAt + 12} />
      <Tile x={980} y={y} s="002" size={96} start={start + 12} end={end} fake={[0, 1]} fakeAt={start + 12} gone={gone} q={q} qAt={qAt + 12} />
      <Tile x={1320} y={y} s="…" size={96} bare start={start + 18} end={end} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (p: string, o = 0) => wf(scene, 0, p, o);
  return (
    <>
      <VCard start={w('a shorter book', 0)} pulses={[w('one to', 0), w('two hundred', 0), w('sevens', 0), w('zeros', 0)]} />
      <Book cx={1620} y={250} pw={110} ph={170} start={w('a shorter book', 0)} />
    </>
  );
};

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const vals: Val[] = [
    { col: 'o', team: 7, v: '10', at: w(0, 'ten sevens', 0) },
    { col: 't', team: 7, v: '10', at: w(0, 'and ten in', 0) },
    { col: 'o', team: 0, v: '29', at: w(2, "that's twenty-nine", 0) },
    { col: 't', team: 0, v: '20', at: w(3, 'twenty zeros', 0) },
  ];
  const act: Act[] = [['o', a(2), a(3)], ['t', a(3), a(4)]];
  const rev = at(scene, 6, 0);
  return (
    <>
      <Board vals={vals} act={act} dim7={a(2)} />
      <Score s7={['60', w(1, 'sixty sevens', 0)]} s0={['49', w(4, 'forty-nine zeros', 0)]} dim7={a(2)} />
      {/* L0 */}
      <Chip x={230} y={600} start={w(0, 'each hundred', 0)} end={a(1)} color={P7} soft size={60}>each 100 pages</Chip>
      {/* L1 */}
      <Chip x={230} y={590} start={w(1, 'three hundreds', 0)} end={a(2)} color={P7} soft size={54}>1–99</Chip>
      <Chip x={440} y={590} start={w(1, 'three hundreds', 8)} end={a(2)} color={P7} soft size={54}>100s</Chip>
      <Chip x={650} y={590} start={w(1, 'three hundreds', 16)} end={a(2)} color={P7} soft size={54}>200s</Chip>
      <Tile x={900} y={585} s="700" size={78} ghost start={w(1, 'no page reaches', 0)} end={a(2)} strike={w(1, 'no page reaches', 8)} />
      <Build x={230} y={700} size={70} gap={18} end={a(2)} parts={[[T`30`, w(1, 'thirty plus', 0)], [T`+\ 30`, w(1, 'plus thirty', 0)], [T`= 60`, w(1, 'sixty sevens', 0)]]} />
      {/* L2 */}
      <Tile x={230} y={585} s="10" size={72} start={a(2) + 14} end={a(3)} />
      <Tile x={380} y={585} s="20" size={72} start={a(2) + 24} end={a(3)} />
      <Tile x={530} y={585} s="…" size={72} bare start={a(2) + 34} end={a(3)} />
      <Tile x={640} y={585} s="290" size={72} start={a(2) + 44} end={a(3)} />
      <Build x={230} y={700} size={62} gap={14} end={a(3)} parts={[[T`10 \times 1`, w(2, 'ten times one', 0)], [T`,\ \dots,`, w(2, 'up to', 0)], [T`10 \times 29`, w(2, 'ten times twenty-nine', 0)]]} />
      {/* L3 */}
      <Tile x={230} y={585} s="100" size={72} start={w(3, 'one hundred to', 0)} end={a(4)} ring={[1]} ringAt={w(3, 'one hundred to', 6)} />
      <Tile x={420} y={585} s="…" size={72} bare start={w(3, 'one hundred to', 10)} end={a(4)} />
      <Tile x={530} y={585} s="109" size={72} start={w(3, 'one hundred nine', 0)} end={a(4)} ring={[1]} ringAt={w(3, 'one hundred to', 6)} />
      <Tile x={770} y={585} s="200" size={72} start={w(3, 'two hundred to', 0)} end={a(4)} ring={[1]} ringAt={w(3, 'two hundred to', 6)} />
      <Tile x={960} y={585} s="…" size={72} bare start={w(3, 'two hundred to', 10)} end={a(4)} />
      <Tile x={1070} y={585} s="209" size={72} start={w(3, 'two hundred nine', 0)} end={a(4)} ring={[1]} ringAt={w(3, 'two hundred to', 6)} />
      {/* L4-5 */}
      <Build x={230} y={590} size={78} gap={18} parts={[[T`29`, w(4, 'twenty-nine plus', 0)], [T`+\ 20`, w(4, 'plus twenty', 0)], [T`= 49`, w(4, 'forty-nine zeros', 0)]]} />
      <Build x={230} y={700} size={78} gap={18} parts={[[T`60`, w(4, 'sixty minus', 0)], [T`-\ 49`, w(4, 'minus forty-nine', 0)], [T`= 11`, rev]]} />
      <Confetti x={1600} y={690} start={rev} seed={5} />
      <Badge x={1600} y={690} value="11" start={rev} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, o = 0) => wf(scene, i, p, o);
  const a = (i: number) => at(scene, i, 0);
  const z = w(0, 'zero never leads', 0);
  const plk = w(1, 'take the fakes back', 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: 'translate(120px, 90px) scale(0.72)' }}>
        <Board end={a(1)} act={[['h', z, INF]]} vals={[{ col: 'h', team: 0, v: '0', at: z }]} />
        <Label x={250} y={600} start={z} end={a(1)} size={80} color={P0} weight={900} center={false}>0 never leads</Label>
      </div>
      <Tile x={250} y={330} s="000" size={96} start={w(1, 'add fake zeros', 0)} end={plk + 40} fake={[0, 1, 2]} fakeAt={w(1, 'add fake zeros', 0)} pluck={[[0, 1, 2], plk]} />
      <Tile x={570} y={330} s="001" size={96} start={w(1, 'add fake zeros', 8)} fake={[0, 1]} fakeAt={w(1, 'add fake zeros', 8)} pluck={[[0, 1], plk + 10]} />
      <Tile x={890} y={330} s="…" size={96} bare start={w(1, 'add fake zeros', 16)} />
      <Tile x={1000} y={330} s="998" size={96} start={w(1, 'add fake zeros', 20)} />
      <Tile x={1320} y={330} s="999" size={96} start={w(1, 'the last page', 0)} ring={[0, 1, 2]} ringAt={w(1, 'all nines', 0)} />
      <Chip x={960} y={560} center start={w(1, 'the last page', 0)} end={a(2)} color={P0} soft size={64}>last page: all 9s</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Spot some sevens!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-sevens': Sol1Sevens,
  'sol1-zeros': Sol1Zeros,
  'sol1-answer': Sol1Answer,
  'sol2-pad': Sol2Pad,
  'sol2-fakes': Sol2Fakes,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: an open book, page 500 (0s) against page 707 (7s), a "?" between. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['7s vs 0s:', 'Guess', 'the Gap']}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <div style={{ position: 'absolute', left: 0, top: 70, width: 640, height: 380, borderRadius: 34, background: '#d9deea' }} />
      <div style={{ position: 'absolute', left: 10, top: 56, width: 312, height: 380, borderRadius: '28px 8px 8px 28px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: 328, top: 56, width: 302, height: 380, borderRadius: '8px 28px 28px 8px', background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }} />
      <div style={{ position: 'absolute', left: 318, top: 56, width: 8, height: 380, background: '#cfd5e3' }} />
      <div style={{ position: 'absolute', left: 10, top: 130, width: 312, textAlign: 'center', fontSize: 112, fontWeight: 900, color: P0, textShadow: `0 0 26px ${P0}66` }}>500</div>
      <div style={{ position: 'absolute', left: 328, top: 130, width: 302, textAlign: 'center', fontSize: 112, fontWeight: 900, color: P7, textShadow: `0 0 26px ${P7}66` }}>707</div>
      <div style={{ position: 'absolute', left: 164, top: 330, width: 312, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', width: 130, height: 130, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 100, lineHeight: '130px', fontWeight: 900, boxShadow: '0 8px 22px rgba(245,159,10,0.5)' }}>?</div>
      </div>
      <div style={{ position: 'absolute', left: 10, top: 0, width: 312, textAlign: 'center', fontSize: 52, fontWeight: 900, color: P0 }}>two 0s</div>
      <div style={{ position: 'absolute', left: 328, top: 0, width: 302, textAlign: 'center', fontSize: 52, fontWeight: 900, color: P7 }}>two 7s</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
