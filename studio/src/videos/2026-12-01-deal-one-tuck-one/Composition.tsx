import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-deal-one-tuck-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const MUT = '#8d9ab3';
const DUR = 12; // frames for one deal / tuck

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken `word` of line i (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, t] of WS(s, i)) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in ${s.id}:${i}`);
};
/** Frames of a run of spoken words in order (others skipped), starting behind the first `after` word if given. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex(([w]) => w === after);
    if (k < 0) throw new Error(`after "${after}" not in ${s.id}:${i}`);
    cur = k + 1;
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in ${s.id}:${i}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const pulse = (f: number, start: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - start) / dur)));

// ---------- layout and simulation ----------
type Lay = { px: number; py: number; pitch: number; cw: number; ch: number; sx: number; sy: number; sp: number; sw: number; sh: number };
const L10: Lay = { px: 230, py: 150, pitch: 64, cw: 220, ch: 56, sx: 560, sy: 300, sp: 130, sw: 110, sh: 150 };
const L8: Lay = { ...L10, py: 170, pitch: 70 };
const LQ: Lay = { ...L10, px: 50, py: 130, pitch: 48, cw: 165, ch: 42 };
const LV: Lay = { ...L8, sx: 520, sp: 120, sw: 100, sh: 140, sy: 600 };
const LT: Lay = { ...L10, sx: 600, sy: 330 };
const lerpL = (a: Lay, b: Lay, k: number): Lay => {
  const o = { ...a };
  (Object.keys(a) as (keyof Lay)[]).forEach((key) => { o[key] = a[key] + (b[key] - a[key]) * k; });
  return o;
};
const pileY = (lay: Lay, i: number) => lay.py + i * lay.pitch;

type Kind = 'deal' | 'tuck';
type Ev = { t: number; kind: Kind; spot: number };
type St = { x: number; y: number; w: number; h: number; table: boolean; slot: number; moving: boolean };
const sm = (p: number) => p * p * (3 - 2 * p);
/** Events already done before the scene starts. */
const pre = (list: [Kind, number][]): Ev[] => list.map(([kind, spot], i) => ({ t: -5000 + i * 30, kind, spot }));
const TRIP10: [Kind, number][] = [['deal', 1], ['tuck', 2], ['deal', 3], ['tuck', 4], ['deal', 5], ['tuck', 6], ['deal', 7], ['tuck', 8], ['deal', 9], ['tuck', 10]];

/** State of every card at frame f. `init` = pile top to bottom; events are in time order, at least DUR apart. */
const simulate = (init: number[], evs: Ev[], f: number, lay: Lay): Record<number, St> => {
  const q = [...init];
  const dealt: number[] = [];
  let cur: Ev | null = null;
  let p = 0;
  for (const e of evs) {
    if (f >= e.t + DUR) {
      const s = q.shift();
      if (s !== e.spot) throw new Error(`sim: expected spot ${e.spot}, top is ${s}`);
      if (e.kind === 'deal') dealt.push(s);
      else q.push(s);
    } else {
      if (f >= e.t) { cur = e; p = sm((f - e.t) / DUR); }
      break;
    }
  }
  const out: Record<number, St> = {};
  dealt.forEach((s, j) => { out[s] = { x: lay.sx + j * lay.sp, y: lay.sy, w: lay.sw, h: lay.sh, table: true, slot: j, moving: false }; });
  q.forEach((s, i) => {
    if (!cur) { out[s] = { x: lay.px, y: pileY(lay, i), w: lay.cw, h: lay.ch, table: false, slot: -1, moving: false }; return; }
    if (i > 0) { out[s] = { x: lay.px, y: lay.py + (i - p) * lay.pitch, w: lay.cw, h: lay.ch, table: false, slot: -1, moving: false }; return; }
    if (cur.kind === 'deal') {
      const j = dealt.length;
      out[s] = { x: lay.px + (lay.sx + j * lay.sp - lay.px) * p, y: lay.py + (lay.sy - lay.py) * p, w: lay.cw + (lay.sw - lay.cw) * p, h: lay.ch + (lay.sh - lay.ch) * p, table: false, slot: j, moving: true };
    } else {
      const off = lay.cw * 0.55;
      const y1 = lay.py + (q.length - 1) * lay.pitch;
      const dy = y1 - lay.py;
      const d = p * (2 * off + dy);
      let x = lay.px;
      let y = lay.py;
      if (d < off) x = lay.px - d;
      else if (d < off + dy) { x = lay.px - off; y = lay.py + (d - off); }
      else { x = lay.px - off + (d - off - dy); y = y1; }
      out[s] = { x, y, w: lay.cw, h: lay.ch, table: false, slot: -1, moving: true };
    }
  });
  return out;
};

// ---------- building blocks ----------
const BACK = 'repeating-linear-gradient(45deg, rgba(123,97,255,0.22) 0px, rgba(123,97,255,0.22) 7px, rgba(123,97,255,0.09) 7px, rgba(123,97,255,0.09) 14px)';
type CdP = { x: number; y: number; w: number; h: number; up?: boolean; border?: string; glow?: number; opacity?: number; z?: number; scale?: number; children?: React.ReactNode };
const Cd: React.FC<CdP> = ({ x, y, w, h, up = false, border = '#5a43d6', glow = 0, opacity = 1, z = 1, scale = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(16, h / 3), background: up ? '#fff' : BACK, border: `4px solid ${border}`, boxShadow: glow > 0 ? `0 0 ${24 * glow}px ${AMB}` : '0 2px 6px rgba(30,40,80,0.12)', opacity, zIndex: z, transform: `scale(${scale})`, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>
    {children}
  </div>
);
const Tag: React.FC<{ v: string | number; start: number; color?: string; fs?: number }> = ({ v, start, color = VIO, fs = 48 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <span style={{ fontSize: fs, fontWeight: 900, color, lineHeight: 1, display: 'inline-block', transform: `scale(${Math.min(1.12, pop(f, start))})` }}>{v}</span>;
};
const fsFor = (h: number) => 48 + 16 * Math.min(1, Math.max(0, (h - 56) / 94));

type CardSpec = { tag?: string | number; tagAt?: number; tagColor?: string; up?: boolean; border?: string; glow?: number; opacity?: number; scale?: number; extra?: React.ReactNode };
/** Runs the deal / tuck simulation and draws every card. `card` says what each spot's card shows. */
const Sim: React.FC<{ init: number[]; evs: Ev[]; lay: Lay; card: (spot: number, st: St, f: number) => CardSpec }> = ({ init, evs, lay, card }) => {
  const f = useCurrentFrame();
  const st = simulate(init, evs, f, lay);
  return (
    <>
      {init.map((s) => {
        const a = st[s];
        const c = card(s, a, f);
        return (
          <Cd key={s} x={a.x} y={a.y} w={a.w} h={a.h} up={c.up} border={c.border} glow={c.glow} opacity={c.opacity} scale={c.scale} z={a.moving ? 5 : a.table ? 2 : 1}>
            {c.extra}
            {c.tag !== undefined && <Tag v={c.tag} start={c.tagAt ?? 0} color={c.tagColor} fs={Math.round(fsFor(a.h))} />}
          </Cd>
        );
      })}
    </>
  );
};

/** The word "deal" or "tuck" flashing above the pile on each move. */
const MovePill: React.FC<{ evs: Ev[]; lay: Lay }> = ({ evs, lay }) => {
  const f = useCurrentFrame();
  const e = evs.find((v) => f >= v.t && f < v.t + 26);
  if (!e) return null;
  return (
    <div style={{ position: 'absolute', left: lay.px + 240, top: 118, background: e.kind === 'deal' ? GRN : VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900, lineHeight: '58px', transform: `scale(${Math.min(1.1, pop(f, e.t))})`, opacity: 1 - ease(f, e.t + 18, 8), zIndex: 9 }}>{e.kind}</div>
  );
};

/** Landing slots, "turn t" labels and green card numbers under them. */
const Slots: React.FC<{ lay: Lay; n: number; start?: number; end?: number; labelAt?: number[]; greenAt?: number[]; hot?: Record<number, number>; labelFs?: number }> = ({ lay, n, start = -100, end = INF, labelAt = [], greenAt = [], hot = {}, labelFs = 48 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(n).map((j) => {
        const x = lay.sx + j * lay.sp;
        const la = labelAt[j] ?? INF;
        const ga = greenAt[j] ?? INF;
        const h = hot[j] !== undefined ? pulse(f, hot[j], 40) : 0;
        return (
          <div key={j}>
            <div style={{ position: 'absolute', left: x, top: lay.sy, width: lay.sw, height: lay.sh, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${h > 0.05 ? OK : '#cfd4e2'}`, background: h > 0.05 ? 'rgba(33,196,93,0.12)' : 'transparent' }} />
            {f >= la && (
              <div style={{ position: 'absolute', left: x - 10, top: lay.sy - 2 * labelFs * 1.17 - 6, width: lay.sw + 20, textAlign: 'center', fontSize: labelFs, fontWeight: 800, lineHeight: 1.17, color: OK, opacity: ease(f, la, 8) }}>
                turn<br />{j + 1}
              </div>
            )}
            {f >= ga && (
              <div style={{ position: 'absolute', left: x, top: lay.sy + lay.sh + 6, width: lay.sw, textAlign: 'center', fontSize: 56, fontWeight: 900, color: OK, transform: `scale(${Math.min(1.15, pop(f, ga))})` }}>{j + 1}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Grey "spot k" labels left of the pile. */
const SpotLabels: React.FC<{ lay: Lay; n: number; at: (k: number) => number; end?: number; hot?: Record<number, number> }> = ({ lay, n, at: a, end = INF, hot = {} }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {range(n).map((i) => {
        const k = i + 1;
        const h = hot[k] !== undefined ? pulse(f, hot[k]) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: pileY(lay, i), width: lay.px - 14, height: lay.ch, textAlign: 'right', fontSize: 48, fontWeight: 800, lineHeight: `${lay.ch}px`, color: h > 0.1 ? VIO : MUT, opacity: ease(f, a(k), 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.12 * h})`, transformOrigin: '100% 50%', whiteSpace: 'nowrap' }}>spot {k}</div>
        );
      })}
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, soft = false, size = 48, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, pop(f, start))})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, lineHeight: `${Math.round(size * 1.2)}px`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%', zIndex: 9 }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** A number that flies from one spot to another. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; text: string; fs?: number }> = ({ from, to, start, dur = 20, text, fs = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = sm((f - start) / dur);
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p - 50, top: from[1] + (to[1] - from[1]) * p - 120 * Math.sin(Math.PI * p), width: 100, textAlign: 'center', fontSize: fs, fontWeight: 900, color: OK, zIndex: 8 }}>{text}</div>;
};
const Arrow: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = AMB, children }) => (
  <Chip x={x} y={y} start={start} end={end} color={color} size={48}>{children}</Chip>
);

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      Dan has {mk(g(0), '10 cards numbered 1 to 10')} in a pile. He {mk(g(1), 'puts the top card on the table')}, then {mk(g(2), 'moves the next top card to the bottom of the pile')}. He {mk(g(3), 'repeats these two moves')} until every card is on the table. The cards reach the table in the order {mk(g(4), '1, 2, 3, …, 10')}. Which card was {mk(g(5), 'second from the top')} of the pile at the start?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      Same moves, but now Dan has {mk(g(0), '8 cards numbered 1 to 8')}. The cards land in the order 1, 2, 3, …, 8. Which card was {mk(g(1), 'fourth from the top')} at the start?
    </div>
  );
};
const CHOICES = ['2', '3', '6', '8', '10'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 54, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.min(1.12, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const FACE_DOWN = (_s: number): CardSpec => ({});
const R10 = range(10).map((i) => i + 1);
const R8 = range(8).map((i) => i + 1);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 0, 'land');
  const q = wd(scene, 0, 'how');
  return (
    <>
      <Sim init={R10} evs={[]} lay={L10} card={FACE_DOWN} />
      <Slots lay={L10} n={10} />
      {R10.map((v, k) => {
        const s = t0 + k * 8;
        if (f < s) return null;
        return (
          <Cd key={v} x={L10.sx + k * L10.sp} y={L10.sy} w={L10.sw} h={L10.sh} up border={GRN} scale={Math.min(1.1, pop(f, s))}>
            <span style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{v}</span>
          </Cd>
        );
      })}
      <Chip x={500} y={540} start={q} color={VIO} size={96}>?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const lay = lerpL(L10, LQ, k);
  const m = [wd(scene, 1, 'ten', 0), wd(scene, 2, 'deals'), wd(scene, 2, 'tucks'), wd(scene, 3, 'repeats'), wd(scene, 4, 'one'), wd(scene, 5, 'second')];
  const pulses = [wd(scene, 5, 'two'), wd(scene, 5, 'three'), wd(scene, 5, 'six'), wd(scene, 5, 'eight'), wd(scene, 5, 'ten')];
  return (
    <>
      <Sim init={R10} evs={[]} lay={lay} card={FACE_DOWN} />
      <QCard x={340} y={110} w={1520} m={m} />
      <ChoiceRow x={340} y={640} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sec = at(scene, 1);
  const g = pulse(f, wd(scene, 1, 'second'), 60);
  return (
    <>
      <Sim init={R10} evs={[]} lay={L10} card={(s) => (s === 2 && f >= sec ? { glow: Math.max(g, f >= wd(scene, 1, 'second') ? 0.7 : 0), border: VIO } : {})} />
      <Slots lay={L10} n={10} start={-100} end={0} />
      <Label x={1060} y={140} start={0} size={56} weight={900}>What we know</Label>
      <Label x={1060} y={225} start={wd(scene, 0, 'order')} size={48}>Landing order: 1, 2, 3, …, 10</Label>
      <Chip x={1060} y={290} start={wd(scene, 0, 'know')} color={OK} soft>✓ known</Chip>
      <Label x={1060} y={410} start={wd(scene, 0, 'want')} size={48}>Starting order: ?</Label>
      <Chip x={1060} y={475} start={wd(scene, 0, 'want', 0, 12)} color={VIO} soft>← wanted</Chip>
      <Label x={1060} y={620} start={sec} size={52} color={GRN}>deal one, tuck one, repeat</Label>
      <Chip x={470} y={170} start={wd(scene, 1, 'second')} color={VIO} size={48}>second from the top</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Sim init={R10} evs={[]} lay={LQ} card={FACE_DOWN} />
    <QCard x={340} y={110} w={1100} />
    <ChoiceRow x={340} y={715} size={56} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- solution 1: follow the spots ----------
const Spots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const forget = wd(scene, 0, 'forget');
  const nums = wd(scene, 0, 'numbers');
  const spotsW = wd(scene, 0, 'spots');
  const tagAt = (k: number) => spotsW + (k - 1) * 5;
  const L3 = at(scene, 2);
  const lands = [wd(scene, 2, 'lands', 0, -6), wd(scene, 2, 'lands', 1, -6)];
  const goes = [wd(scene, 2, 'goes', 0, -6), wd(scene, 2, 'goes', 1, -6)];
  const evs: Ev[] = [
    { t: lands[0], kind: 'deal', spot: 1 }, { t: goes[0], kind: 'tuck', spot: 2 }, { t: lands[1], kind: 'deal', spot: 3 }, { t: goes[1], kind: 'tuck', spot: 4 },
    ...[5, 6, 7, 8, 9, 10].map((s, i): Ev => ({ t: at(scene, 3) + 36 + i * 30, kind: s % 2 ? 'deal' : 'tuck', spot: s })),
  ];
  const hot: Record<number, number> = { 1: wd(scene, 1, 'one'), 2: wd(scene, 1, 'two'), 10: wd(scene, 1, 'ten') };
  [[5, 'five'], [7, 'seven'], [9, 'nine'], [6, 'six'], [8, 'eight'], [10, 'ten']].forEach(([s, w]) => { hot[s as number] = wd(scene, 3, w as string); });
  const gh = ease(f, forget + 4, 8) * (1 - ease(f, spotsW - 4, 8));
  return (
    <>
      <Sim init={R10} evs={evs} lay={L10} card={(s, _st, fr) => ({
        tag: s, tagAt: tagAt(s), glow: hot[s] !== undefined ? pulse(fr, hot[s]) : 0, border: hot[s] !== undefined && pulse(fr, hot[s]) > 0.1 ? VIO : undefined,
        extra: gh > 0.01 ? (
          <span style={{ position: 'absolute', fontSize: 48, fontWeight: 800, color: MUT, opacity: gh, lineHeight: 1 }}>
            #?
            <i style={{ position: 'absolute', left: -6, top: '50%', width: 80 * ease(fr, nums + 6, 10), height: 8, borderRadius: 4, background: MUT, transform: 'rotate(-8deg)' }} />
          </span>
        ) : null,
      })} />
      <Slots lay={L10} n={10} />
      <SpotLabels lay={L10} n={10} at={tagAt} end={L3 + 8} hot={hot} />
      <MovePill evs={evs} lay={L10} />
      <Label x={560} y={140} start={forget} end={spotsW} size={52} color={MUT}>forget the card numbers</Label>
    </>
  );
};

// ---------- solution 1: turn number = card number ----------
const GX = 560;
const GY = 528;
const gpos = (k: number): [number, number] => [GX + ((k - 1) % 5) * 230, GY + Math.floor((k - 1) / 5) * 155];
const Ghost: React.FC<{ start: number; end?: number; hot?: Record<number, number> }> = ({ start, end = INF, hot = {} }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {R10.map((k) => {
        const [x, y] = gpos(k);
        const h = hot[k] !== undefined && f >= hot[k];
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 220, height: 140, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${h ? VIO : '#cfd4e2'}`, textAlign: 'center' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: h ? VIO : MUT, lineHeight: '60px' }}>spot {k}</div>
          </div>
        );
      })}
    </div>
  );
};
/** Ghost values drawn separately so each can be its own number. */
const GhostVal: React.FC<{ k: number; text: string; start: number; end?: number; color?: string }> = ({ k, text, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = gpos(k);
  return <div style={{ position: 'absolute', left: x, top: y + 62, width: 220, textAlign: 'center', fontSize: text === '?' ? 72 : 64, fontWeight: 900, color, lineHeight: '70px', transform: `scale(${Math.min(1.15, pop(f, start))})`, zIndex: 3 }}>{text}</div>;
};

const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const evs: Ev[] = [...pre(TRIP10), { t: wd(scene, 3, 'lands', 0, -8), kind: 'deal', spot: 2 }];
  const inOrder = wd(scene, 0, 'order');
  const labelAt = [0, 1, 2, 3, 4].map((j) => inOrder + j * 7);
  const labelAll = [...labelAt, ...[5, 6, 7, 8, 9].map((j) => (j === 5 ? L5 : INF))];
  const nums = sq(scene, 1, 'one three five seven nine', 'spots').map((x) => x);
  const greenAt = [0, 1, 2, 3, 4].map((j) => nums[j]);
  const odd = [1, 3, 5, 7, 9];
  const flyStart = (j: number) => nums[j] + 10;
  const sixAt = L5;
  const hotG: Record<number, number> = {};
  odd.forEach((s, j) => { hotG[s] = nums[j]; });
  const endL = lineEnd(scene, 4);
  const top = wd(scene, 2, 'top');
  return (
    <>
      <Sim init={R10} evs={evs} lay={L10} card={(s) => ({ tag: s, tagAt: -100, glow: s === 10 ? pulse(f, wd(scene, 2, 'ten'), 40) : 0, border: s === 10 && pulse(f, wd(scene, 2, 'ten'), 40) > 0.1 ? AMB : undefined })} />
      <Slots lay={L10} n={10} labelAt={labelAll} greenAt={[...greenAt, INF, INF, INF, INF, INF].map((g, j) => (j === 5 ? sixAt : g))} hot={{ 2: wd(scene, 0, 'three', 0, 0) }} />
      <MovePill evs={evs} lay={L10} />
      {/* L1 */}
      <Label x={560} y={560} start={wd(scene, 0, 'three')} end={L2} size={60} weight={900} color={GRN}>turn 3 → card 3 (from spot 5)</Label>
      <Chip x={560} y={660} start={wd(scene, 0, 'equals')} end={L2} color={VIO} soft>turn number = card number</Chip>
      {/* L2 */}
      <Ghost start={wd(scene, 1, 'odd')} hot={hotG} />
      {[0, 1, 2, 3, 4].map((j) => {
        const [gx, gy] = gpos(odd[j]);
        return (
          <div key={j}>
            <Fly from={[L10.sx + j * L10.sp + 55, L10.sy + L10.sh + 6]} to={[gx + 110, gy + 66]} start={flyStart(j)} text={String(j + 1)} />
            <GhostVal k={odd[j]} text={String(j + 1)} start={flyStart(j) + 18} />
          </div>
        );
      })}
      {/* L3 */}
      <Win from={wd(scene, 2, 'pile')} to={L4}>
        <div style={{ position: 'absolute', left: L10.px - 16, top: L10.py - 12, width: L10.cw + 32, height: 5 * L10.pitch + 8, borderRadius: 22, border: `6px solid ${VIO}`, background: 'rgba(123,97,255,0.06)' }} />
      </Win>
      <Chip x={30} y={150} start={top - 20} color={AMB} size={48}>top ▶</Chip>
      {/* L4: spot 2's ghost box asks */}
      <GhostVal k={2} text="?" start={wd(scene, 3, 'spot', 1)} color={VIO} />
      {/* L5 */}
      <GhostVal k={2} text="6" start={L5} />
      <Win from={L5}>
        <ChoiceRow x={1180} y={100} size={48} greenAt={L5} start={L5} />
      </Win>
      <Confetti x={L10.sx + 5 * L10.sp + 55} y={L10.sy + 80} start={endL - 8} seed={6} />
      <Chime start={endL} />
    </>
  );
};

// ---------- solution 1: finish the deal ----------
const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const evs: Ev[] = [...pre([...TRIP10, ['deal', 2]]),
    { t: wd(scene, 0, 'goes', 0, -8), kind: 'tuck', spot: 4 },
    { t: wd(scene, 0, 'lands', 0, -6), kind: 'deal', spot: 6 },
    { t: wd(scene, 0, 'goes', 1, -8), kind: 'tuck', spot: 8 },
    { t: wd(scene, 0, 'lands', 1, -6), kind: 'deal', spot: 10 },
    { t: wd(scene, 1, 'goes', 0, -8), kind: 'tuck', spot: 4 },
    { t: wd(scene, 1, 'lands', 0, -6), kind: 'deal', spot: 8 },
    { t: wd(scene, 1, 'lands', 1, -4), kind: 'deal', spot: 4 },
  ];
  const turn = [wd(scene, 0, 'seventh'), wd(scene, 0, 'eighth'), wd(scene, 1, 'ninth'), wd(scene, 1, 'tenth')];
  const labelAt = [-100, -100, -100, -100, -100, -100, ...turn, INF, INF].slice(0, 10);
  const greenAt = [-100, -100, -100, -100, -100, -100, ...turn].slice(0, 10);
  const vals = [1, 6, 2, 10, 3, 7, 4, 9, 5, 8];
  const colT = sq(scene, 2, 'one six two ten three seven four nine five eight', 'was');
  const startPile = wd(scene, 2, 'starting');
  const gv: [number, number, number][] = [[6, 7, turn[0]], [10, 8, turn[1]], [8, 9, turn[2]], [4, 10, turn[3]]];
  return (
    <>
      <Sim init={R10} evs={evs} lay={L10} card={(s) => ({ tag: s, tagAt: -100 })} />
      <Slots lay={L10} n={10} labelAt={labelAt} greenAt={greenAt} />
      <MovePill evs={evs} lay={L10} />
      <Ghost start={-100} end={startPile} />
      {[1, 3, 5, 7, 9].map((k, j) => <GhostVal key={k} k={k} text={String(j + 1)} start={-100} end={startPile} />)}
      <GhostVal k={2} text="6" start={-100} end={startPile} />
      {gv.map(([k, v, t]) => <GhostVal key={k} k={k} text={String(v)} start={t} end={startPile} />)}
      {/* L3: the answer pile */}
      <Win from={startPile - 2}>
        <SpotLabels lay={L10} n={10} at={(k) => startPile + (k - 1) * 0} />
        {vals.map((v, i) => (
          <Cd key={i} x={L10.px} y={pileY(L10, i)} w={L10.cw} h={L10.ch} up border={i === 1 ? OK : '#cfd4e2'} opacity={ease(f, colT[i], 6)} scale={Math.min(1.1, pop(f, colT[i]))}>
            <Tag v={v} start={colT[i]} color={OK} />
          </Cd>
        ))}
        <Label x={560} y={600} start={startPile} size={52} color={VIO}>the starting pile</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: count the cards ahead ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const oddT = [0, 1, 2, 3, 4].map((j) => wd(scene, 1, 'every') + 6 + j * 14);
  const count = oddT.filter((t) => f >= t + 6).length;
  const comp = wd(scene, 2, 'back', 0, -16);
  const k = ease(f, comp, 16);
  const tuckAt = wd(scene, 2, 'tuck');
  return (
    <>
      {R10.map((s) => {
        const odd = s % 2 === 1;
        const idx = odd ? s - 1 : s - 1 + (s / 2 - 1 + 1 - s) * k; // evens close up: spot s moves from index s-1 to s/2-1
        const op = odd ? 1 - ease(f, oddT[(s - 1) / 2], 10) : 1;
        const isTwo = s === 2;
        const gl = isTwo ? 0.6 + 0.4 * Math.sin(f / 6) : s === 10 ? pulse(f, tuckAt, 40) : 0;
        return (
          <Cd key={s} x={L10.px} y={pileY(L10, idx)} w={L10.cw} h={L10.ch} border={isTwo ? VIO : s === 10 && gl > 0.1 ? AMB : '#5a43d6'} glow={isTwo ? 0.7 * gl : s === 10 ? gl : 0} opacity={op}>
            <Tag v={s} start={-100} />
          </Cd>
        );
      })}
      <Chip x={560} y={330} start={wd(scene, 0, 'only')} color={VIO} soft>
        cards before spot 2: {count}
      </Chip>
      <Label x={560} y={245} start={wd(scene, 2, 'ten')} size={52}>10 is even → trip ends with a tuck</Label>
      <Arrow x={470} y={pileY(L10, 0) - 2} start={wd(scene, 2, 'next')} color={VIO}>◀ next</Arrow>
      <Chip x={730} y={pileY(L10, 0) - 2} start={wd(scene, 2, 'six')} color={OK}>card 6</Chip>
      <Win from={L4}>
        <div style={{ position: 'absolute', left: 560, top: 470, width: 1250, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '18px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: GRN }}>When to use it:</span> you need just one spot. <span style={{ color: VIO }}>Check how each trip ends!</span>
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TRAP_VALUES = ['2', '3', '10', '8'];
const TrapChips: React.FC<{ active: number }> = ({ active }) => {
  const f = useCurrentFrame();
  return (
    <>
      {TRAP_VALUES.map((v, i) => {
        const on = i === active;
        return (
          <div key={v} style={{ position: 'absolute', left: 720 + i * 150, top: 64, width: 120, textAlign: 'center', boxSizing: 'border-box', borderRadius: 999, padding: '2px 0', fontSize: 52, fontWeight: 900, lineHeight: '58px', background: on ? RED : '#fff', color: on ? '#fff' : MUT, border: `4px solid ${on ? RED : '#d6d9e4'}`, opacity: on ? 1 : 0.55, transform: `scale(${on ? 1.08 : 1})`, boxShadow: on ? '0 4px 14px rgba(239,67,67,0.35)' : 'none', ...(f < 0 ? {} : {}) }}>{v}</div>
        );
      })}
    </>
  );
};
const TRAP_ORDER = [1, 3, 5, 7, 9, 2, 6, 10, 8, 4];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const active = f < L[2] ? 0 : f < L[4] ? 1 : f < L[6] ? 2 : 3;
  // trap 1: the plain pile, dealt three moves
  const evs: Ev[] = [
    { t: wd(scene, 1, 'lands', 0, -6), kind: 'deal', spot: 1 },
    { t: wd(scene, 1, 'under', 0, -10), kind: 'tuck', spot: 2 },
    { t: wd(scene, 1, 'lands', 1, -6), kind: 'deal', spot: 3 },
  ];
  const strip = (i: number) => 600 + i * 126;
  return (
    <>
      <div style={{ position: 'absolute', left: 500, top: 150, width: 1380, height: 660, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <TrapChips active={active} />

      {/* trap 1 and 2 (choice 2): plain pile, dealt three moves */}
      <Win from={0} to={L[2]}>
        <Sim init={R10} evs={evs} lay={LT} card={(s) => ({ up: true, tag: s, tagAt: -100, tagColor: C.ink, border: '#9aa3bd' })} />
        <Slots lay={LT} n={3} />
        <MovePill evs={evs} lay={LT} />
        <Label x={560} y={185} start={wd(scene, 0, 'plain')} size={48} weight={900} color={RED}>plain pile → card 2 second?</Label>
        <Label x={560} y={560} start={wd(scene, 1, 'not')} size={52} color={C.ink}>target: 1, 2, 3 <span style={{ color: RED }}>✗</span></Label>
      </Win>

      {/* trap 2 (choice 3): the second card to land is card 3 */}
      <Win from={L[2]} to={L[4]}>
        {[1, 3].map((v, j) => (
          <Cd key={v} x={600 + j * 130} y={250} w={110} h={150} up border={v === 3 && f >= wd(scene, 2, 'second') ? RED : GRN}>
            <Tag v={v} start={wd(scene, 2, 'dealt')} color={C.ink} fs={64} />
          </Cd>
        ))}
        <Label x={600} y={172} start={wd(scene, 2, 'dealt')} size={48} color={MUT}>landed</Label>
        <Win from={wd(scene, 2, 'second')}>
          <div style={{ position: 'absolute', left: 722, top: 242, width: 126, height: 166, boxSizing: 'border-box', borderRadius: 30, border: `6px solid ${RED}`, zIndex: 6 }} />
        </Win>
        <Label x={880} y={305} start={wd(scene, 2, 'second')} size={52} color={RED}>second to land</Label>
        <Label x={600} y={490} start={wd(scene, 3, 'spot')} size={48} color={MUT}>pile spots</Label>
        {R10.map((k, i) => (
          <div key={k} style={{ position: 'absolute', left: strip(i), top: 560, width: 110, height: 84, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${k === 2 ? OK : k === 3 ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, wd(scene, 3, 'spot'), 8) }}>{k}</div>
        ))}
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, wd(scene, 3, 'three', 0), 10) }} width={1920} height={1080}>
          <path d={`M 665 410 C 665 480, ${strip(2) + 55} 470, ${strip(2) + 55} 540`} stroke={RED} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d={`M ${strip(2) + 55} 556 l -14 -22 l 28 0 z`} fill={RED} />
        </svg>
        <Label x={strip(1) - 10} y={655} start={wd(scene, 3, 'second', 1)} size={48} color={OK}>asked</Label>
        <Label x={600} y={730} start={wd(scene, 3, 'not')} size={52} weight={900} color={C.ink}>second landing ≠ second spot</Label>
      </Win>

      {/* trap 3 (choice 10): spot 2 tucked first */}
      <Win from={L[4]} to={L[6]}>
        <Win from={L[4]} to={L[5]}>
          <Cd x={600} y={215} w={220} h={56} border={VIO}><Tag v={2} start={wd(scene, 4, 'two')} /></Cd>
          <Label x={860} y={207} start={wd(scene, 4, 'two')} size={48} color={MUT}>spot 2</Label>
          <Label x={600} y={320} start={wd(scene, 4, 'first')} size={52} weight={900}>first tucked → last to land?</Label>
          <Chip x={600} y={430} start={wd(scene, 4, 'last')} color={RED}>turn 10</Chip>
        </Win>
        <Win from={L[5]}>
          <Label x={600} y={190} start={wd(scene, 5, 'around')} size={48} color={MUT}>the real landing order (spots)</Label>
          {TRAP_ORDER.map((k, i) => {
            const isTwo = k === 2, isFour = k === 4;
            return (
              <div key={i} style={{ position: 'absolute', left: strip(i), top: 340, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 18, background: isTwo && f >= wd(scene, 5, 'sixth') ? 'rgba(33,196,93,0.15)' : '#fff', border: `5px solid ${isTwo && f >= wd(scene, 5, 'two') ? OK : isFour && f >= wd(scene, 5, 'four') ? RED : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: VIO, opacity: ease(f, wd(scene, 5, 'around') + i * 4, 8) }}>{k}</div>
            );
          })}
          <Label x={strip(5) - 8} y={275} start={wd(scene, 5, 'sixth')} size={52} weight={900} color={OK}>6th</Label>
          <Label x={strip(9) - 8} y={275} start={wd(scene, 5, 'last')} size={52} weight={900} color={RED}>last</Label>
        </Win>
      </Win>

      {/* trap 4 (choice 8): reverse stacking */}
      <Win from={L[6]}>
        {sq(scene, 6, 'ten eight six four two', 'reverse').map((t, i) => (
          <Cd key={i} x={580} y={215 + i * 64} w={220} h={56} up border={RED} opacity={ease(f, t, 6)}>
            <Tag v={[10, 8, 6, 4, 2][i]} start={t} color={RED} />
          </Cd>
        ))}
        <Label x={560} y={560} start={wd(scene, 6, 'reverse')} size={48} color={RED} w={400}>stacked in reverse</Label>
        {[0, 1, 2, 3, 4].map((i) => <Strike key={i} x={575} y={241 + i * 64} w={230} rot={0} start={wd(scene, 7, 'but')} />)}
        <Label x={860} y={215} start={wd(scene, 7, 'eighth', 0, -10)} size={52} weight={900} color={RED}>spot 2 → turn 8</Label>
        {/* the real stack: every tuck goes under the one before */}
        {[2, 4, 6, 8, 10].map((v, i) => {
          const t = wd(scene, 7, 'tuck') + i * 11;
          const p = sm(Math.min(1, Math.max(0, (f - t) / 12)));
          return (
            <Cd key={v} x={1400} y={215 + (i - 1 + p) * 64 + (i === 0 ? 64 : 0) * (1 - 1)} w={220} h={56} up border={OK} opacity={ease(f, t, 6)} z={10 - i}>
              <Tag v={v} start={t} color={OK} />
            </Cd>
          );
        })}
        <Label x={1380} y={560} start={wd(scene, 7, 'under')} size={48} color={OK} w={440}>each tuck goes UNDER</Label>
        <Chip x={1640} y={209} start={wd(scene, 7, 'stays')} color={OK} soft>◀ top</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wd(scene, 1, 'one');
  const fourth = wd(scene, 1, 'fourth');
  const g = f >= fourth ? 0.6 + 0.4 * Math.sin((f - fourth) / 6) : 0;
  return (
    <>
      <Sim init={R8} evs={[]} lay={L8} card={(s) => (s === 4 ? { glow: g, border: g > 0 ? VIO : undefined } : {})} />
      <Slots lay={LV} n={8} />
      {R8.map((v, k) => {
        const s = t0 + k * 7;
        if (f < s) return null;
        return (
          <Cd key={v} x={LV.sx + k * LV.sp} y={LV.sy} w={LV.sw} h={LV.sh} up border={GRN} scale={Math.min(1.1, pop(f, s))}>
            <span style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{v}</span>
          </Cd>
        );
      })}
      <VCard x={520} y={110} w={1340} m={[wd(scene, 0, 'eight'), wd(scene, 1, 'fourth')]} />
      <Chip x={240} y={740} start={wd(scene, 0, 'cards')} color={VIO} soft>8 cards</Chip>
      <Chip x={470} y={pileY(L8, 3) - 4} start={fourth} color={VIO}>fourth from the top?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Sim init={R8} evs={[]} lay={L8} card={FACE_DOWN} />
    <Slots lay={LV} n={8} />
    {R8.map((v, k) => (
      <Cd key={v} x={LV.sx + k * LV.sp} y={LV.sy} w={LV.sw} h={LV.sh} up border={GRN}>
        <span style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>{v}</span>
      </Cd>
    ))}
    <VCard x={520} y={110} w={900} />
    <Countdown scene={scene} seconds={5} x={1650} y={450} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const spotsW = wd(scene, 0, 'spots');
  const dl = sq(scene, 0, 'one three five seven', 'odd');
  const evs: Ev[] = [
    { t: dl[0], kind: 'deal', spot: 1 }, { t: dl[0] + 12, kind: 'tuck', spot: 2 },
    { t: dl[1] + 2, kind: 'deal', spot: 3 }, { t: dl[1] + 14, kind: 'tuck', spot: 4 },
    { t: dl[2], kind: 'deal', spot: 5 }, { t: dl[2] + 14, kind: 'tuck', spot: 6 },
    { t: dl[3], kind: 'deal', spot: 7 },
    { t: wd(scene, 1, 'goes', 0, -6), kind: 'tuck', spot: 8 },
    { t: wd(scene, 2, 'deals', 0, 0), kind: 'deal', spot: 2 },
    { t: wd(scene, 2, 'goes', 0, -14), kind: 'tuck', spot: 4 },
    { t: wd(scene, 2, 'deals', 1, 0), kind: 'deal', spot: 6 },
    { t: wd(scene, 2, 'goes', 1, -14), kind: 'tuck', spot: 8 },
    { t: wd(scene, 4, 'is', 0, -10), kind: 'deal', spot: 4 },
  ];
  const t1 = sq(scene, 0, 'one to four', 'turns');
  const labelAt = [t1[0], t1[0] + 5, t1[2] - 4, t1[2] + 2, wd(scene, 2, 'five'), wd(scene, 2, 'six', 1), L6, INF];
  const greenAt = [t1[0] + 2, t1[0] + 8, t1[2] - 2, t1[2] + 4, evs[8].t + DUR, evs[10].t + DUR, L6, INF];
  const flash = wd(scene, 1, 'goes', 0, -6);
  const pile = [[2, wd(scene, 1, 'two')], [4, wd(scene, 1, 'four')], [6, wd(scene, 1, 'six')], [8, wd(scene, 1, 'eight', 1)]];
  const endL = lineEnd(scene, 5);
  return (
    <>
      <Sim init={R8} evs={evs} lay={L8} card={(s, _st, fr) => {
        const pl = pile.find(([v]) => v === s);
        const gl = (s === 8 ? pulse(fr, flash, 40) : 0) + (pl && fr >= pl[1] && fr < pl[1] + 30 ? pulse(fr, pl[1], 30) : 0);
        return { tag: s, tagAt: spotsW + (s - 1) * 3, glow: Math.min(1, gl), border: gl > 0.1 ? AMB : undefined };
      }} />
      <Slots lay={L8} n={8} labelAt={labelAt} greenAt={greenAt} hot={{ 6: L6 }} />
      <MovePill evs={evs} lay={L8} />
      <Chip x={30} y={pileY(L8, 0) - 4} start={wd(scene, 3, 'top')} end={L5} color={AMB}>top ▶</Chip>
      <Chip x={560} y={580} start={wd(scene, 3, 'turn')} end={L5} color={VIO} soft>next turn</Chip>
      <Label x={L8.sx + 6 * L8.sp + 55} y={L8.sy + L8.sh + 2} center start={evs[12].t + DUR} end={L6} size={72} weight={900} color={VIO}>?</Label>
      <Chip x={1100} y={600} center start={L6} color={OK} size={110}>card 7</Chip>
      <Confetti x={L8.sx + 6 * L8.sp + 55} y={L8.sy + 80} start={endL - 8} seed={7} />
      <Chime start={endL} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const box = (y: number): React.CSSProperties => ({ position: 'absolute', left: 260, top: y, width: 1400, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 32, padding: '24px 40px', fontSize: 64, fontWeight: 900, lineHeight: 1.25, textAlign: 'center', textWrap: 'balance' as never, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' });
  return (
    <>
      <Win from={wd(scene, 0, 'when')} to={L2}>
        <div style={box(260)}>Cards move around? Follow the <span style={{ color: VIO }}>SPOTS</span>, not the numbers.</div>
      </Win>
      <Win from={wd(scene, 1, 'that')}>
        <div style={box(260)}>The turn a spot lands <span style={{ color: GRN }}>=</span> the number of its card.</div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun with the cards!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-spots': Spots,
  'sol1-turns': Turns,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a face-down pile with a "?" on the second card. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Stacked', <span key="u" style={{ color: RED }}>How?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 580 }}>
      {range(6).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 20 + i * 4, top: 70 + i * 78, width: 300, height: 92, boxSizing: 'border-box', borderRadius: 20, background: BACK, border: '6px solid #5a43d6', transform: `rotate(${(i - 2.5) * 1.6}deg)`, boxShadow: '0 4px 10px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 86, fontWeight: 900, color: i === 1 ? '#fff' : VIO }}>
          {i === 1 && <div style={{ position: 'absolute', inset: -6, borderRadius: 20, background: AMB, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '6px solid #fff' }}>?</div>}
        </div>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={580} viewBox="0 0 660 580">
        <path d="M 330 100 C 390 40, 440 60, 470 125" stroke={GRN} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M 472 148 l -22 -26 l 44 -4 z" fill={GRN} />
        <path d="M 20 150 C -30 250, -20 480, 80 560" stroke={VIO} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M 80 575 l -10 -30 l 34 8 z" fill={VIO} />
      </svg>
      <div style={{ position: 'absolute', left: 350, top: 165, display: 'flex', gap: 10 }}>
        {[1, 2, 3].map((v) => (
          <div key={v} style={{ width: 92, height: 134, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `6px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.ink, boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>{v}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
