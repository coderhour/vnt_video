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

export const SLUG = '2026-11-29-last-number-standing';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const YEL = '#ffd84d';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `tok` in line i (words.json: whisper words snapped to the WAV's pauses). */
const wd = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, fr] of ws) {
    if (w === tok) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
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

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 56, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, color = RED, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * dim }}>
      {children}
    </div>
  );
};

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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the chalkboard ----------
type Val = number | string;
type Mv = { g: number; d: number; a: Val; b: Val; n: number; out?: Val };
/** An erase move: tiles a and b glow from g, are wiped out at d, and a tile with the difference chalks in at n. */
const mv = (g: number, a: Val, b: Val, dur = 18, n?: number, out?: Val): Mv => ({ g, d: g + dur, a, b, n: n ?? g + dur, out });
type TM = { v: Val; born: number; die: number; glow: number; claimed: boolean };
const buildTiles = (init: Val[], moves: Mv[], lift?: { value: number; at: number }): TM[] => {
  const ts: TM[] = init.map((v) => ({ v, born: -INF, die: INF, glow: INF, claimed: false }));
  const take = (v: Val) => {
    const t = ts.find((x) => !x.claimed && x.v === v);
    if (!t) throw new Error(`no free tile ${v}`);
    t.claimed = true;
    return t;
  };
  if (lift) take(lift.value).die = lift.at + 10;
  for (const m of moves) {
    const a = take(m.a);
    const b = take(m.b);
    a.glow = b.glow = m.g;
    a.die = b.die = m.d;
    ts.push({ v: m.out ?? Math.abs(Number(m.a) - Number(m.b)), born: m.n, die: INF, glow: INF, claimed: false });
  }
  return ts;
};
const TW = 110, TG = 14;
const xAt = (ts: TM[], i: number, f: number) => {
  let n = 0, r = 0;
  ts.forEach((t, j) => { if (f >= t.born && f < t.die) { n++; if (j < i) r++; } });
  return (r - (n - 1) / 2) * (TW + TG);
};
const xs = (ts: TM[], i: number, f: number) => {
  let s = 0;
  for (let k = 0; k < 5; k++) s += xAt(ts, i, Math.max(f - k * 3, ts[i].born));
  return s / 5;
};

const TileBox: React.FC<{ v: Val; size?: number; fs?: number; glow?: boolean; tone?: 'chalk' | 'vio' | 'tgt' | 'ok'; style?: React.CSSProperties }> = ({ v, size = TW, fs = 64, glow = false, tone = 'chalk', style }) => {
  const bg = tone === 'vio' ? VIO : tone === 'tgt' ? 'rgba(123,97,255,0.45)' : tone === 'ok' ? OK : 'rgba(255,255,255,0.12)';
  const bd = glow ? YEL : tone === 'tgt' ? '#b5a6ff' : 'rgba(255,255,255,0.8)';
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: '#fff', background: bg, border: `4px solid ${bd}`, boxShadow: glow ? `0 0 30px ${YEL}` : 'none', ...style }}>
      {v}
    </div>
  );
};

const Board: React.FC<{
  cx: number; cy: number; scale?: number; ph?: number; init: Val[]; moves?: Mv[]; lift?: { value: number; at: number };
  from?: number; to?: number; hot?: { idx: number[]; from: number; to: number }; dimAt?: number; ring?: { i: number; at: number; to: number; label?: boolean };
}> = ({ cx, cy, scale = 1, ph = 260, init, moves = [], lift, from = 0, to = INF, hot, dimAt = INF, ring }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const ts = buildTiles(init, moves, lift);
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  const dim = 1 - 0.75 * ease(f, dimAt, 10);
  return (
    <div style={{ position: 'absolute', left: cx - 550, top: cy - ph / 2, width: 1100, height: ph, transform: `scale(${scale})`, transformOrigin: '50% 50%', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: 40, background: '#24493d', border: '12px solid #b08a5a', boxShadow: '0 10px 30px rgba(30,40,80,0.25)' }} />
      {ts.map((t, i) => {
        if (f < t.born - 1 || f >= t.die) return null;
        const x = 550 + xs(ts, i, f) - TW / 2;
        const born = t.born > -1e8;
        const fadeIn = born ? ease(f, t.born, 8) : 1;
        const wipe = ease(f, t.die - 8, 8);
        const glow = (f >= t.glow && f < t.die) || (!!hot && hot.idx.includes(i) && f >= hot.from && f < hot.to);
        return (
          <div key={i} style={{ position: 'absolute', left: x + (wipe * 26), top: ph / 2 - TW / 2, opacity: fadeIn * (1 - wipe) * dim, filter: `blur(${wipe * 5}px)`, transform: `scale(${born ? 0.7 + 0.3 * Math.min(1.1, pop(f, t.born)) : 1})` }}>
            <TileBox v={t.v} tone={t.v === '?' ? 'vio' : 'chalk'} glow={glow} />
          </div>
        );
      })}
      {ring && f >= ring.at && f < ring.to && (
        <>
          <div style={{ position: 'absolute', left: 550 + xs(ts, ring.i, f) - 74, top: ph / 2 - 74, width: 148, height: 148, boxSizing: 'border-box', borderRadius: 30, border: '6px solid #7be0ff', opacity: ease(f, ring.at, 8) }} />
          {ring.label && <div style={{ position: 'absolute', left: 550 + xs(ts, ring.i, f) - 160, top: ph / 2 + 82, width: 320, textAlign: 'center', color: '#7be0ff', fontSize: 52, fontWeight: 900, opacity: ease(f, ring.at, 8), whiteSpace: 'nowrap' }}>already there</div>}
        </>
      )}
    </div>
  );
};

/** The latest erase move as "8 − 7 = 1", grey, under the board. */
const MoveLog: React.FC<{ x: number; y: number; moves: Mv[]; from?: number; to?: number }> = ({ x, y, moves, from = 0, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  let cur: Mv | null = null;
  for (const m of moves) if (f >= m.n && (!cur || m.n >= cur.n)) cur = m;
  if (!cur) return null;
  const out = cur.out ?? Math.abs(Number(cur.a) - Number(cur.b));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 800, color: MET, opacity: ease(f, cur.n, 8) * (1 - ease(f, to - 8, 8)) }}>
      {`${cur.a} − ${cur.b} = ${out}`}
    </div>
  );
};

// ---------- question card and the lettered choice row ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The numbers {mk(m1, '1 to 8')} are written on a board. In each step, Omar {mk(m2, 'erases two numbers and writes their positive difference')} {mk(m3, '(or 0 if they are equal)')}. He stops when {mk(m4, 'one number is left')}. {mk(m5, 'How many different final numbers')} are possible?
    </div>
  );
};
const CHOICES = ['4', '5', '8', '9', '18'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number nodes (a number line, or a strip of candidates) ----------
const NodeLine: React.FC<{
  x0: number; x1: number; y: number; vals: number[]; appear: number; r?: number; fs?: number; line?: boolean;
  struck?: Record<number, number>; cand?: Record<number, number>; q?: number; checks?: Record<number, number>; glow?: number; end?: number; dots?: number[];
}> = ({ x0, x1, y, vals, appear, r = 44, fs = 56, line = true, struck = {}, cand = {}, q, checks = {}, glow, end = INF, dots = [] }) => {
  const f = useCurrentFrame();
  if (f < appear || f >= end) return null;
  const px = (k: number) => x0 + (k / (vals.length - 1)) * (x1 - x0);
  const o = ease(f, appear, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {line && <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * ease(f, appear, 22), height: 8, borderRadius: 4, background: MET }} />}
      {vals.map((v, k) => {
        const st = struck[v] !== undefined && f >= struck[v];
        const cd = cand[v] !== undefined && f >= cand[v];
        const ck = checks[v] !== undefined && f >= checks[v];
        const gl = glow !== undefined && f >= glow && (cd || ck);
        if (dots.includes(v)) return <div key={v} style={{ position: 'absolute', left: px(k) - 9, top: y - 9, width: 18, height: 18, borderRadius: '50%', background: MET }} />;
        const s = ck ? 0.8 + 0.2 * Math.min(1.2, pop(f, checks[v])) : 1;
        return (
          <div key={v}>
            <div style={{ position: 'absolute', left: px(k) - r, top: y - r, width: 2 * r, height: 2 * r, boxSizing: 'border-box', borderRadius: '50%', background: ck ? OK : '#fff', border: `${cd || ck ? 7 : 4}px solid ${ck ? OK : cd ? OK : st ? '#cfd4e2' : MET}`, color: ck ? '#fff' : st ? '#b7bdcc' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: gl ? `0 0 ${18 + 10 * Math.sin(f / 5)}px ${OK}` : '0 3px 10px rgba(30,40,80,0.12)' }}>
              {v}
            </div>
            {st && <div style={{ position: 'absolute', left: px(k) - r - 6, top: y - 4, width: (2 * r + 12) * ease(f, struck[v], 10), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
            {ck && <div style={{ position: 'absolute', left: px(k) + r - 30, top: y - r - 22, width: 56, height: 56, borderRadius: '50%', background: '#fff', color: OK, border: `4px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${pop(f, checks[v])})` }}>✓</div>}
            {q !== undefined && cd && !ck && <div style={{ position: 'absolute', left: px(k) - 50, top: y + r + 6, width: 100, textAlign: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, q, 8) }}>?</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTwo = wd(scene, 0, 'two');
  const tWhich = wd(scene, 0, 'which');
  const xi = (i: number) => 960 - (8 * TW + 7 * TG) / 2 + TW / 2 + i * (TW + TG);
  const ex = xi(2) + (xi(6) - xi(2)) * ease(f, tTwo, 40);
  const eo = ease(f, tTwo - 2, 8) * (1 - ease(f, tWhich - 6, 8));
  const qp = ease(f, tWhich + 4, 12);
  return (
    <>
      <Board cx={960} cy={350} ph={420} init={[1, 2, 3, 4, 5, 6, 7, 8]} hot={{ idx: [2, 6], from: tTwo, to: tWhich }} dimAt={tWhich} />
      <div style={{ position: 'absolute', left: ex - 85, top: 350 - 135 + 8 * Math.sin(f / 6), width: 170, height: 78, borderRadius: 16, overflow: 'hidden', transform: 'rotate(-8deg)', opacity: eo, boxShadow: '0 10px 24px rgba(0,0,0,0.3)', background: 'linear-gradient(#f3f4f8 0 45%, #3c83f6 45% 100%)', border: '4px solid #fff' }} />
      <div style={{ position: 'absolute', left: 960 - 100, top: 350 - 100, opacity: qp, transform: `scale(${(0.8 + 0.2 * qp) * (1 + 0.05 * Math.sin(f / 5))})` }}>
        <TileBox v="?" size={200} fs={140} tone="vio" />
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['four', 'five', 'eight', 'nine', 'eighteen'].map((t) => wd(scene, 3, t));
  return (
    <>
      <Board cx={960} cy={350 - 150 * k} scale={1 - 0.25 * k} ph={420 - 160 * k} init={[1, 2, 3, 4, 5, 6, 7, 8]} />
      <QCard y={325} w={1800} sz={50} m1={wd(scene, 1, 'one')} m2={wd(scene, 1, 'erases')} m3={wd(scene, 2, 'equal')} m4={wd(scene, 2, 'until')} m5={wd(scene, 3, 'how')} />
      <ChoiceRow x={150} y={680} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const every = wd(scene, 0, 'every');
  const demoMoves = [mv(wd(scene, 1, 'equal'), '?', '?', 20, wd(scene, 1, 'zero') - 2, 0)];
  const slotP = (i: number) => ease(f, wd(scene, 0, 'number') + i * 5, 10);
  return (
    <>
      <Label x={60} y={140} center={false} start={0} size={60} weight={900}>How many different final numbers?</Label>
      <Chip x={60} y={250} start={wd(scene, 0, 'one')} color={GRN} soft size={56}>What we want</Chip>
      <Label x={60} y={365} center={false} w={880} size={52} start={wd(scene, 0, 'one', 0, 6)} color={C.ink}>Not one answer: EVERY number that can be the last one</Label>
      <Win from={every} to={INF}>
        <div style={{ position: 'absolute', left: 60, top: 600, display: 'flex', alignItems: 'center', gap: 18, fontSize: 96, fontWeight: 900, color: VIO }}>
          <span style={{ color: C.ink, opacity: ease(f, every, 10) }}>{'{'}</span>
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ display: 'inline-block', width: 110, height: 110, borderRadius: 24, border: `5px dashed ${VIO}`, textAlign: 'center', lineHeight: '104px', fontSize: 80, opacity: slotP(i), transform: `scale(${0.6 + 0.4 * slotP(i)})` }}>?</span>
          ))}
          <span style={{ color: C.ink, opacity: slotP(2) }}>…</span>
          <span style={{ color: C.ink, opacity: slotP(2) }}>{'}'}</span>
        </div>
      </Win>
      <Win from={L2} to={INF}>
        <Board cx={1400} cy={470} scale={0.8} ph={260} init={['?', '?']} moves={demoMoves} from={L2} />
        <Chip x={1400} y={650} center start={wd(scene, 1, 'stays')} color={OK} size={52}>0 stays in the game</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5);
  const t36 = w(1, 'thirty-six'), t30 = w(3, 'thirty');
  const ff = w(5, 'end'); // "At the end": the board collapses to one tile
  const justAt = w(5, 'just');
  const moves = [mv(w(2, 'seven'), 7, 3, 0, w(2, 'four') - 4)];
  moves[0].d = w(2, 'loses');
  const tot = f < t36 ? '' : f < t30 ? '36' : f < justAt ? '30' : '?';
  const showBox = f >= w(1, 'total');
  return (
    <>
      <Board cx={560} cy={300} scale={0.8} init={[1, 2, 3, 4, 5, 6, 7, 8]} moves={moves} to={ff} />
      <Board cx={560} cy={300} scale={0.8} init={['?']} from={ff} />
      {showBox && (
        <div style={{ position: 'absolute', left: 1120, top: 196, width: 640, height: 208, boxSizing: 'border-box', background: '#fff', border: `5px solid ${f >= w(5, 'even') ? OK : C.line}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, w(1, 'total'), 10) }}>
          <div style={{ position: 'absolute', left: 30, top: 18, fontSize: 52, fontWeight: 900, color: MET }}>TOTAL</div>
          <div style={{ position: 'absolute', right: 40, top: 40, fontSize: 130, fontWeight: 900, color: tot === '?' ? VIO : C.ink, opacity: tot ? 1 : 0 }}>{tot}</div>
        </div>
      )}
      {/* L1 */}
      <Chip x={960} y={450} center start={0} end={L2} color={VIO} soft size={60}>What never changes?</Chip>
      {/* L2 */}
      <EqSplit x={100} y={450} end={L3} lastColor={GRN} parts={[[T`1`, w(1, 'one')], [T`+ 2`, w(1, 'two')], [T`+ \ldots +`, w(1, 'up')], [T`8`, w(1, 'eight')], [T`=`, w(1, 'eight', 0, 4)], [T`36`, t36]]} />
      {/* L3 */}
      <EqSplit x={100} y={450} end={L4} parts={[[T`-7`, w(2, 'seven')], [T`{}- 3`, w(2, 'three')], [T`= -10`, w(2, 'ten')]]} />
      <EqSplit x={100} y={545} end={L4} parts={[[T`+ 4`, w(2, 'four')]]} />
      {/* L4 */}
      <EqSplit x={100} y={450} end={L6} parts={[[T`36 - 30`, t30 - 3], [T`= 6`, w(3, 'six')], [T`= 2 \times 3`, w(3, 'twice')]]} />
      {/* L5 */}
      <EqSplit x={100} y={560} end={L6} parts={[[W('drop ='), w(4, 'drops')], [T`2 \times`, w(4, 'twice')], [W('(smaller number)'), w(4, 'smaller')]]} />
      <Chip x={1010} y={552} start={w(4, 'even')} end={L6} color={OK} size={56}>even</Chip>
      {/* L6 */}
      <Chip x={1440} y={430} center start={w(5, 'even')} color={OK} size={64}>EVEN</Chip>
      <EqSplit x={100} y={670} lastColor={OK} parts={[[W('last number = total'), justAt], [W('→ even'), w(5, 'even', 1)]]} />
    </>
  );
};

const MaxBuilt: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, t: string, n = 0) => wd(scene, i, t, n);
  const ceil = w(1, 'eight');
  const vals = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const f = useCurrentFrame();
  return (
    <>
      <Label x={960} y={170} start={w(0, 'difference')} end={L3} size={60} weight={800}>a difference is never bigger than the larger number</Label>
      <Win from={at(scene, 1)} to={L3}>
        <Board cx={960} cy={560} scale={0.8} init={[1, 2, 3, 4, 5, 6, 7, 8]} from={at(scene, 1)} />
        <div style={{ position: 'absolute', left: 560, top: 420, width: 800 * ease(f, w(1, 'ever'), 18), height: 0, borderTop: `8px dashed ${AMB}` }} />
        <Label x={960} y={330} start={ceil - 6} size={60} color={AMB} weight={900}>nothing passes 8</Label>
      </Win>
      <NodeLine x0={260} x1={1700} y={470} vals={vals} appear={L3 + 4}
        struck={{ 1: w(2, 'leaves'), 3: w(2, 'leaves', 0) + 4, 5: w(2, 'leaves') + 8, 7: w(2, 'leaves') + 12 }}
        cand={{ 0: w(2, 'zero'), 2: w(2, 'two'), 4: w(2, 'four'), 6: w(2, 'six'), 8: w(2, 'eight') }}
        q={w(2, 'but')} />
    </>
  );
};

// ---------- solution 1: build every candidate ----------
const Target: React.FC<{ x: number; y: number; start: number; slide: number; end: number; slideTo: number }> = ({ x, y, start, slide, end, slideTo }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = x + (slideTo - x) * ease(f, slide, 24);
  return (
    <div style={{ position: 'absolute', left: px - 55, top: y - 55, opacity: ease(f, start, 8) * (1 - ease(f, end - 8, 8)), transform: `scale(${pop(f, start)})` }}>
      <TileBox v="6" tone="tgt" />
      <div style={{ position: 'absolute', left: -30, top: 120, width: 170, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO, opacity: 1 - ease(f, slide, 8) }}>target</div>
    </div>
  );
};

const PAIRS: Record<number, number[][]> = { 2: [[3, 4], [5, 6], [7, 8]], 4: [[2, 3], [5, 6], [7, 8]], 8: [[2, 3], [4, 5], [6, 7]] };
const MiniPairs: React.FC<{ cx: number; y: number; target: number; start: number; pairsAt: number; end: number }> = ({ cx, y, target, start, pairsAt, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = 1 - ease(f, end - 7, 7);
  const sm = { width: 60, height: 60, boxSizing: 'border-box' as const, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: NEU, border: '3px solid #cfd4e2', borderRadius: 12 };
  return (
    <div style={{ position: 'absolute', left: cx - 300, top: y, width: 600, opacity: o }}>
      <div style={{ display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>
        <Chip x={300} y={0} center start={start} color={VIO} soft size={52}>{`target ${target}`}</Chip>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 110, width: 600, display: 'flex', justifyContent: 'center', gap: 12, alignItems: 'center', opacity: ease(f, pairsAt, 10) }}>
        <div style={{ ...sm, background: '#fff', color: MET }}>1</div>
        {PAIRS[target].map((p, i) => (
          <div key={i} style={{ display: 'flex', gap: 4, padding: 6, borderRadius: 18, border: `4px solid ${VIO}`, background: '#fff' }}>
            <div style={sm}>{p[0]}</div>
            <div style={sm}>{p[1]}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const m1: Mv[] = [
    mv(w(0, 'two'), 2, 1), mv(w(0, 'four'), 4, 3), mv(w(0, 'six'), 6, 5), mv(w(0, 'eight'), 8, 7),
    mv(w(1, 'one'), 1, 1), mv(w(1, 'twice') - 10, 1, 1, 16), mv(w(1, 'zero', 1), 0, 0, 22, w(1, 'zero', 3) - 8),
  ];
  const m2: Mv[] = [
    mv(w(3, 'pair'), 3, 2, 24), mv(w(3, 'five', 1), 5, 4, 20), mv(w(3, 'eight', 1), 8, 7, 18),
    mv(w(4, 'four'), 1, 1, 12), mv(w(4, 'four') + 4, 1, 1, 12), mv(w(4, 'zero') - 4, 0, 0, 12),
  ];
  const lift = w(2, 'six');
  const checks = { 0: w(1, 'zero', 3), 6: w(5, 'six', 1), 2: w(6, 'left'), 4: w(6, 'left'), 8: w(6, 'left') };
  const fin = L(8);
  return (
    <>
      <NodeLine x0={620} x1={1300} y={205} vals={[0, 2, 4, 6, 8]} appear={0} line={false} cand={{ 0: 0, 2: 0, 4: 0, 6: 0, 8: 0 }} checks={checks} glow={L(7) + 2} />
      <Board cx={960} cy={480} scale={0.8} init={[1, 2, 3, 4, 5, 6, 7, 8]} moves={m1} to={L(2)} />
      <MoveLog x={960} y={610} moves={m1} to={L(2)} />
      <Board cx={960} cy={480} scale={0.8} init={[1, 2, 3, 4, 5, 6, 7, 8]} moves={m2} lift={{ value: 6, at: lift }} from={L(2)} to={L(6)} ring={{ i: 0, at: w(4, 'already') - 8, to: w(4, 'four') + 6, label: false }} />
      <MoveLog x={960} y={610} moves={m2} from={L(2)} to={w(4, 'already') - 8} />
      <Label x={810} y={300} start={w(4, 'already') - 8} end={w(4, 'four') + 6} size={52} color="#2aa5c9">already there</Label>
      <Target x={290} y={480} start={lift + 6} slide={w(5, 'six')} end={L(6)} slideTo={790} />
      <Label x={960} y={690} start={w(2, 'zero')} end={L(3)} size={56} color={VIO}>rest → 0</Label>
      <EqSplit x={960} y={690} center end={L(6)} lastColor={OK} parts={[[T`6`, w(5, 'six')], [T`{}- 0`, w(5, 'zero')], [T`= 6`, w(5, 'six', 1)]]} />
      <MiniPairs cx={330} y={330} target={2} start={w(6, 'two')} pairsAt={w(6, 'neat')} end={L(7)} />
      <MiniPairs cx={960} y={330} target={4} start={w(6, 'four')} pairsAt={w(6, 'neat')} end={L(7)} />
      <MiniPairs cx={1590} y={330} target={8} start={w(6, 'eight')} pairsAt={w(6, 'neat')} end={L(7)} />
      <ChoiceRow x={480} y={730} size={52} start={w(7, 'number')} greenAt={fin + 2} />
      <Confetti x={1600} y={470} start={fin + 2} seed={5} />
      <Badge x={1600} y={470} value="5" start={fin + 2} />
      <Chime start={lineEnd(scene, 8)} />
    </>
  );
};

// ---------- solution 2: plus and minus signs ----------
const SignChips: React.FC<{ appear: number[]; lock: number; flips: Record<number, number[]>; tags?: [number, number][] }> = ({ appear, lock, flips, tags = [] }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 100 + i * 124;
  return (
    <>
      {appear.map((a, i) => {
        if (f < a) return null;
        const fl = flips[i] ?? [];
        const flipped = fl.filter((t) => f >= t + 6).length % 2 === 1;
        const act = fl.find((t) => f >= t && f < t + 12);
        const sx = act === undefined ? 1 : Math.max(0.06, Math.abs(Math.cos((Math.PI * (f - act)) / 12)));
        const locked = f >= lock;
        const flick = (Math.floor(f / 7) * 5 + i * 3) % 4 < 2;
        const sign = !locked ? '±' : flipped ? '−' : '+';
        const bg = !locked ? (flick ? 'rgba(33,196,93,0.2)' : 'rgba(239,67,67,0.2)') : flipped ? 'rgba(239,67,67,0.2)' : 'rgba(33,196,93,0.2)';
        const bd = !locked ? (flick ? OK : RED) : flipped ? RED : OK;
        return (
          <div key={i} style={{ position: 'absolute', left: X(i), top: 300, width: 112, height: 100, boxSizing: 'border-box', borderRadius: 20, background: bg, border: `5px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: bd, opacity: ease(f, a, 6), transform: `scaleX(${sx}) scale(${pop(f, a)})` }}>
            {sign}{i + 1}
          </div>
        );
      })}
      {tags.map(([i, t], k) => f >= t && f < t + 40 && (
        <div key={k} style={{ position: 'absolute', left: X(i) + 56, top: 425, transform: `translateX(-50%) scale(${pop(f, t)})`, opacity: 1 - ease(f, t + 30, 10), background: '#fff', color: VIO, border: `4px solid ${VIO}`, borderRadius: 999, padding: '4px 22px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>even jump</div>
      ))}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const appear = [w(2, 'one'), w(2, 'two'), w(2, 'three'), w(2, 'up'), w(2, 'up', 0, 3), w(2, 'up', 0, 6), w(2, 'to', 0, 4), w(2, 'eight')];
  const lock = w(3, 'plus');
  const flip5 = w(3, 'minus');
  const flips: Record<number, number[]> = {
    4: [flip5],
    2: [w(4, 'flip', 0, 2)], 6: [w(4, 'jump', 0, -4)], 0: [w(4, 'so', 0, 4)], 3: [w(4, 'pattern', 0, -6)],
  };
  const tags: [number, number][] = [[2, w(4, 'flip', 0, 6)], [6, w(4, 'jump', 0, 2)], [0, w(4, 'so', 0, 8)], [3, w(4, 'pattern', 0, -2)]];
  return (
    <>
      <Chip x={960} y={170} center start={w(0, 'every', 0, -4)} end={L3} color={GRN} size={60}>Every step is a subtraction</Chip>
      <Eq x={960} y={300} center start={w(1, 'eight')} end={w(1, 'that')} tex={T`8 - 7`} size={72} />
      <EqSplit x={960} y={300} center end={L2} size={72} parts={[[T`5 - (8 - 7)`, w(1, 'that')], [T`= 5 - 8`, w(1, 'eight', 1)], [T`+ 7`, w(1, 'seven', 1)]]} />
      <SignChips appear={appear} lock={lock} flips={flips} tags={tags} />
      <Eq x={1140} y={312} start={w(3, 'thirty-six')} end={w(3, 'ten')} tex={T`= 36`} size={72} />
      <Eq x={1140} y={312} start={w(3, 'ten')} end={L4} tex={T`36 - 10`} size={72} />
      <Chip x={651} y={430} center start={w(3, 'twice')} end={L4} color={VIO} soft size={52}><Tex tex={T`10 = 2 \times 5`} size={56} color={VIO} /></Chip>
      <Chip x={960} y={600} center start={w(4, 'even', 1)} end={L5} color={OK} size={96}>EVEN</Chip>
      <Chip x={960} y={600} center start={w(5, 'only')} color={GRN} soft size={60}>only + and −  →  check odd or even</Chip>
    </>
  );
};

// ---------- traps ----------
const SmallTile: React.FC<{ v: number; x: number; y: number; start: number; red?: number; ok?: boolean }> = ({ v, x, y, start, red = INF, ok = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const r = f >= red;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 16, background: r ? '#fff' : ok ? OK : NEU, border: `4px solid ${r ? RED : ok ? OK : '#cfd4e2'}`, color: r ? RED : ok ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${pop(f, start)})` }}>
      {v}
      {r && <div style={{ position: 'absolute', left: -6, top: 32, width: 80 * ease(f, red, 8), height: 8, background: RED, borderRadius: 4, transform: 'rotate(-35deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const dimOf = (f: number, wins: [number, number][]) => {
  const on = wins.some(([a, b]) => f >= a && f < b);
  return on ? 1 : 0.4;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const AX = 60, CX = 980, TY = 150, BY = 495, CWD = 880;
  const tiles = (cx: number, y: number, vals: number[], t0: number, t1: number, redFrom: number) =>
    vals.map((v, i) => <SmallTile key={v} v={v} x={cx + 40 + i * 88} y={y} start={t0 + Math.round((i * (t1 - t0)) / (vals.length - 1))} red={v % 2 === 1 ? redFrom : INF} />);
  const dC = dimOf(f, [[L(1), w(1, 'choice', 1)], [L(2), L(3)]]);
  const dD = dimOf(f, [[w(1, 'choice', 1), L(3)]]);
  const oddAt = w(2, 'seven');
  const drop0 = w(0, 'zero');
  return (
    <>
      {/* A */}
      <Card x={AX} y={TY} w={CWD} h={330} start={0} dim={dimOf(f, [[0, L(1)]])}>
        <></>
      </Card>
      <EqSplit x={AX + 40} y={TY + 14} parts={[[<span key="a" style={{ color: VIO }}>A</span>, w(0, 'a')], [T`\cdot\; 4`, w(0, 'four')]]} size={64} end={INF} />
      <EqSplit x={AX + 130} y={TY + 120} size={64} parts={[[T`2,`, w(0, 'two')], [T`4,`, w(0, 'four', 1)], [T`6,`, w(0, 'six')], [T`8`, w(0, 'eight')], [T`\to 4`, w(0, 'but')]]} />
      <Strike x={AX + 450} y={TY + 163} w={150} start={w(0, 'forgets')} />
      <Win from={drop0} to={INF}>
        <div style={{ position: 'absolute', left: AX + 40, top: TY + 116 - 50 * (1 - ease(f, drop0, 12)), opacity: ease(f, drop0, 8) }}>
          <SmallTile v={0} x={0} y={0} start={drop0 - 1} ok />
        </div>
      </Win>
      <Chip x={AX + 40} y={TY + 235} start={w(0, 'with')} color={OK} soft size={52}>made from 4 ones</Chip>
      {/* C */}
      <Card x={CX} y={TY} w={CWD} h={330} start={L(1)} dim={dC}>
        <></>
      </Card>
      <EqSplit x={CX + 40} y={TY + 14} parts={[[<span key="c" style={{ color: VIO }}>C</span>, w(1, 'c')], [T`\cdot\; 8`, w(1, 'eight')]]} size={64} />
      {tiles(CX, TY + 110, [1, 2, 3, 4, 5, 6, 7, 8], w(1, 'one'), w(1, 'eight', 1), oddAt)}
      <EqSplit x={CX + 40} y={TY + 215} size={64} parts={[[T`\to 8`, w(1, 'eight', 1, 10)]]} />
      <Strike x={CX + 40} y={TY + 258} w={130} start={w(2, 'never')} />
      <Chip x={CX + 250} y={TY + 220} start={w(2, 'odd')} color={RED} soft size={50}>never left: odd</Chip>
      {/* D */}
      <Card x={AX} y={BY} w={CWD} h={345} start={w(1, 'choice', 1)} dim={dD}>
        <></>
      </Card>
      <EqSplit x={AX + 40} y={BY + 14} parts={[[<span key="d" style={{ color: VIO }}>D</span>, w(1, 'd')], [T`\cdot\; 9`, w(1, 'nine')]]} size={64} />
      {tiles(AX, BY + 110, [0, 1, 2, 3, 4, 5, 6, 7, 8], w(1, 'zero', 0, 0), w(1, 'eight', 2), oddAt)}
      <EqSplit x={AX + 40} y={BY + 225} size={64} parts={[[T`\to 9`, w(1, 'eight', 2, 10)]]} />
      <Strike x={AX + 40} y={BY + 268} w={130} start={w(2, 'never')} />
      <Chip x={AX + 250} y={BY + 230} start={w(2, 'odd')} color={RED} soft size={50}>never left: odd</Chip>
      {/* E */}
      <Card x={CX} y={BY} w={CWD} h={345} start={L(3)}>
        <></>
      </Card>
      <EqSplit x={CX + 40} y={BY + 14} parts={[[<span key="e" style={{ color: VIO }}>E</span>, w(3, 'e')], [T`\cdot\; 18`, w(3, 'eighteen')]]} size={64} />
      <EqSplit x={CX + 40} y={BY + 86} size={60} parts={[[T`36`, w(3, 'thirty-six')], [T`\div 2 = 18`, w(3, 'halving')]]} />
      <Strike x={CX + 318} y={BY + 130} w={100} start={w(3, 'but')} />
      <Label x={CX + 440} y={BY + 170} start={w(3, 'result')} size={48} color={GRN}>every result lives here</Label>
      <div style={{ position: 'absolute', left: CX + 90, top: BY + 228, width: 700 * ease(f, w(3, 'result'), 14), height: 22, boxSizing: 'border-box', borderLeft: `6px solid ${GRN}`, borderRight: `6px solid ${GRN}`, borderBottom: `6px solid ${GRN}`, borderRadius: '0 0 10px 10px', opacity: f >= w(3, 'result') ? 1 : 0 }} />
      <NodeLine x0={CX + 90} x1={CX + 790} y={BY + 285} vals={[0, 1, 2, 3, 4, 5, 6, 7, 8]} appear={w(3, 'between')} r={36} fs={48} dots={[1, 2, 3, 4, 5, 6, 7]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const q = wd(scene, 1, 'how');
  return (
    <>
      <Board cx={960} cy={330} ph={300} init={[1, 2, 3, 4, 5, 6]} from={wd(scene, 0, 'board') - 6} />
      <Chip x={960} y={510} center start={wd(scene, 0, 'same')} color={GRN} size={60}>Same game</Chip>
      <Label x={960} y={640} start={q} size={64} weight={900} color={C.ink}>How many different final numbers?</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Board cx={700} cy={330} scale={0.9} ph={300} init={[1, 2, 3, 4, 5, 6]} />
    <Chip x={70} y={560} start={0} color={GRN} size={56}>Same game</Chip>
    <Label x={70} y={680} center={false} start={4} size={56} weight={900} w={1100}>How many different final numbers?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const end = lineEnd(scene, 6);
  const m3: Mv[] = [mv(w(2, 'five', 1), 5, 4, 20), mv(w(2, 'three'), 3, 2, 22), mv(w(2, 'they') - 4, 1, 1, 16), mv(w(2, 'six'), 6, 1, 18, w(2, 'five', 2))];
  const m4: Mv[] = [mv(w(3, 'six'), 6, 3, 34), mv(w(3, 'five'), 5, 4, 24), mv(w(3, 'two'), 2, 1, 24), mv(w(3, 'two', 1, 2), 1, 1, 14)];
  const m5s: Mv[] = [mv(L(4) + 32, 2, 1, 14), mv(L(4) + 48, 4, 3, 14), mv(L(4) + 64, 6, 5, 14), mv(w(4, 'one', 1), 1, 1, 18), mv(w(4, 'one', 3), 1, 0, 16, w(4, 'one', 4) - 4)];
  const checks = { 5: w(2, 'five', 2), 3: w(3, 'left'), 1: w(4, 'one', 4) };
  return (
    <>
      <Board cx={960} cy={510} scale={0.8} init={[1, 2, 3, 4, 5, 6]} to={L(2)} />
      <Board cx={960} cy={510} scale={0.8} init={[1, 2, 3, 4, 5, 6]} moves={m3} from={L(2)} to={L(3)} />
      <MoveLog x={960} y={640} moves={m3} from={L(2)} to={L(3)} />
      <Board cx={960} cy={510} scale={0.8} init={[1, 2, 3, 4, 5, 6]} moves={m4} from={L(3)} to={L(4)} />
      <MoveLog x={960} y={640} moves={m4} from={L(3)} to={L(4)} />
      <Board cx={960} cy={510} scale={0.8} init={[1, 2, 3, 4, 5, 6]} moves={m5s} from={L(4)} to={L(5)} />
      <MoveLog x={960} y={640} moves={m5s} from={w(4, 'one', 1)} to={w(4, 'one', 3)} />
      <Board cx={960} cy={510} scale={0.8} init={[1, 2, 3, 4, 5, 6]} from={L(5)} />
      {/* L1 */}
      <EqSplit x={160} y={190} end={L(1)} parts={[[T`1`, w(0, 'one')], [T`+ 2`, w(0, 'two')], [T`+ \ldots +`, w(0, 'up')], [T`6`, w(0, 'six')], [T`=`, w(0, 'six', 0, 4)], [T`21`, w(0, 'twenty-one')]]} lastColor={GRN} />
      <Chip x={1230} y={186} start={w(0, 'odd')} end={L(1)} color={VIO} size={60}>ODD</Chip>
      {/* L2-L6 */}
      <NodeLine x0={360} x1={1560} y={240} vals={[0, 1, 2, 3, 4, 5, 6]} appear={L(1)} r={44}
        struck={{ 0: w(1, 'candidates'), 2: w(1, 'candidates', 0, 3), 4: w(1, 'candidates', 0, 6), 6: w(1, 'candidates', 0, 9) }}
        cand={{ 1: w(1, 'one'), 3: w(1, 'three'), 5: w(1, 'five') }} q={w(1, 'five', 0, 10)} checks={checks} glow={L(5) + 2} />
      <Label x={1560} y={110} start={w(1, 'six')} end={L(2)} size={50} color={AMB} weight={900}>nothing passes 6</Label>
      <EqSplit x={960} y={720} center end={L(3)} lastColor={OK} parts={[[T`6 - 1`, w(2, 'six')], [T`= 5`, w(2, 'five', 2)]]} />
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={960} y={720} center lastColor={OK} parts={[[T`3 - 0`, w(3, 'three', 2)], [T`= 3`, w(3, 'left')]]} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={960} y={720} center lastColor={OK} parts={[[T`1 - 0`, w(4, 'one', 3)], [T`= 1`, w(4, 'one', 4)]]} />
      </Win>
      {/* L7 */}
      <Confetti x={1600} y={520} start={end} seed={3} />
      <Badge x={1600} y={520} value="3" start={end} />
      <Chip x={1600} y={680} center start={end} color={OK} size={52}>3 final numbers</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'find')} end={L2} size={74} weight={900}>Find what never changes</Label>
      <Label x={960} y={360} start={wd(scene, 0, 'total')} end={L2} size={60} weight={800} color={C.muted}>the total stays odd, or stays even</Label>
      <Chip x={960} y={500} center start={wd(scene, 0, 'switches')} end={L2} color={GRN} size={62}>odd ↔ even never switches</Chip>
      <Label x={960} y={260} start={wd(scene, 1, 'size')} end={L3 + 400} size={74} weight={900} color={GRN}>Add a size limit</Label>
      <Chip x={960} y={400} center start={wd(scene, 1, 'build')} end={L3 + 400} color={VIO} soft size={62}>→ build every candidate</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="May your last number be even!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-max': MaxBuilt,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the chalkboard with 1-8, two glowing tiles, an eraser and a big "?".
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Last One', <span key="u" style={{ color: RED }}>Standing?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 540 }}>
      <div style={{ position: 'absolute', left: 0, top: 30, width: 640, height: 400, boxSizing: 'border-box', borderRadius: 36, background: '#24493d', border: '12px solid #b08a5a', boxShadow: '0 10px 30px rgba(30,40,80,0.25)' }}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 28 + (i % 4) * 146, top: 38 + Math.floor(i / 4) * 160 }}>
            <TileBox v={v} size={128} fs={80} glow={i === 2 || i === 6} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 260, top: -6, width: 280, height: 92, borderRadius: 22, background: 'linear-gradient(#f3f4f8 0 45%, #3c83f6 45% 100%)', border: '6px solid #fff', transform: 'rotate(-10deg)', boxShadow: '0 12px 28px rgba(0,0,0,0.35)' }} />
      <div style={{ position: 'absolute', left: 440, top: 365, transform: 'rotate(6deg)' }}>
        <TileBox v="?" size={190} fs={140} tone="vio" style={{ border: '8px solid #fff', boxShadow: '0 12px 30px rgba(30,40,80,0.4)' }} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
