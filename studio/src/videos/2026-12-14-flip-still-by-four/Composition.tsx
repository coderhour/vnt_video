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

export const SLUG = '2026-12-14-flip-still-by-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.12)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = tok(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Parity chip: E (green) or O (violet) circle that drops onto a tile. */
const Par: React.FC<{ x: number; y: number; start: number; kind: 'E' | 'O'; end?: number }> = ({ x, y, start, kind, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const col = kind === 'E' ? '#0cc281' : '#7b61ff';
  return (
    <div style={{ position: 'absolute', left: x - 38, top: y + (1 - Math.min(1, ease(f, start, 10))) * -46, width: 76, height: 76, borderRadius: '50%', background: col, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.15, p)})`, opacity: ease(f, start, 5) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 12px rgba(30,40,80,0.22)' }}>
      {kind}
    </div>
  );
};

// ---------- the flip pair: two rows of three digit tiles ----------
const TILE_W = 140, TILE_H = 150;
type Kind = 'n' | 'blank' | 'q' | 'ev' | 'od' | 'ok' | 'bad' | 'ch';
type St = [number, string, Kind];
type TS = { st: St[]; hot?: number };
const ts = (t: string, k: Kind = 'n', at0 = 0, hot?: number): TS => ({ st: [[at0, t, k]], hot });
const blank3 = (): TS[] => [ts('', 'blank'), ts('', 'blank'), ts('', 'blank')];
const geo = (cx: number, y: number, sc: number) => {
  const tw = TILE_W * sc, th = TILE_H * sc, g = 14 * sc, vg = 90 * sc, rw = 3 * tw + 2 * g;
  return { tw, th, g, vg, rw, x0: cx - rw / 2, x: (i: number) => cx - rw / 2 + i * (tw + g), ry: (r: number) => y + r * (th + vg) };
};
const KS: Record<Kind, { bg: string; col: string; bd: string }> = {
  n: { bg: NEU, col: C.ink, bd: '#cfd4e2' },
  blank: { bg: '#fff', col: C.ink, bd: '#cfd4e2' },
  q: { bg: VT, col: VIO, bd: VIO },
  ev: { bg: GT, col: GRN, bd: GRN },
  od: { bg: VT, col: VIO, bd: VIO },
  ok: { bg: 'rgba(33,196,93,0.16)', col: OK, bd: OK },
  bad: { bg: RT, col: RED, bd: RED },
  ch: { bg: '#fff', col: VIO, bd: VIO },
};
const Tile: React.FC<{ x: number; y: number; w: number; h: number; sc: number; t: string; kind: Kind; hot?: boolean; glow?: number; op?: number }> = ({ x, y, w, h, sc, t, kind, hot = false, glow = 0, op = 1 }) => {
  const k = KS[kind];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * sc, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      fontSize: t.length > 1 ? 64 * sc : 112 * sc, fontWeight: 900, background: k.bg, color: k.col, border: `${Math.max(4, 6 * sc)}px solid ${hot ? AMB : k.bd}`, opacity: op,
      boxShadow: glow > 0 ? `0 0 ${glow}px ${AMB}` : '0 3px 10px rgba(30,40,80,0.10)' }}>
      {t}
    </div>
  );
};
const Pair: React.FC<{ cx: number; y: number; sc: number; top: TS[]; bot?: TS[]; start?: number; end?: number; botAt?: number; arrowAt?: number; side?: 'l' | 'r'; glow?: [number, number] }> = ({
  cx, y, sc, top, bot, start = 0, end = INF, botAt = start, arrowAt, side = 'l', glow,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = geo(cx, y, sc);
  const rows = [top, bot];
  const a = ease(f, arrowAt ?? botAt + 6, 14);
  const cur = (s: TS) => {
    let r: St = s.st[0];
    for (const e of s.st) if (f >= e[0]) r = e;
    return r;
  };
  const ay1 = g.ry(0) + g.th / 2, ay2 = g.ry(1) + g.th / 2;
  const ax = side === 'l' ? g.x0 - 22 : g.x0 + g.rw + 22;
  const dir = side === 'l' ? -1 : 1;
  const bulge = 80 * Math.max(0.7, sc) * dir;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {rows.map((row, r) => {
        if (!row) return null;
        const o = r === 1 ? ease(f, botAt, 10) : 1;
        return row.map((s, i) => {
          const [, t, k] = cur(s);
          const h = s.hot !== undefined && f >= s.hot;
          const gl = h && glow ? 10 + 8 * Math.sin((f - s.hot!) / 5) * (f >= glow[0] && f < glow[1] ? 1 : 0.2) : 0;
          return <Tile key={`${r}-${i}`} x={g.x(i)} y={g.ry(r)} w={g.tw} h={g.th} sc={sc} t={t} kind={k} hot={h} glow={gl} op={o} />;
        });
      })}
      {bot && (
        <>
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: a }} width={1920} height={1080}>
            <path d={`M ${ax} ${ay1} C ${ax + bulge} ${ay1 + 10}, ${ax + bulge} ${ay2 - 10}, ${ax} ${ay2 - 14 * sc}`} fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${ax},${ay2} ${ax + dir * -24 + 0},${ay2 - 26} ${ax + dir * -24 + dir * 22 * 0},${ay2 - 26}`} fill={MET} opacity={0} />
            <polygon points={`${ax - dir * 6},${ay2 - 2} ${ax - dir * 6 + dir * -2},${ay2 - 30} ${ax - dir * 6 + dir * 30},${ay2 - 16}`} fill={MET} />
          </svg>
          <div style={{ position: 'absolute', left: ax + bulge + dir * 14, top: (ay1 + ay2) / 2 - 30, transform: dir < 0 ? 'translateX(-100%)' : 'none', fontSize: 48, fontWeight: 800, color: MET, opacity: a, whiteSpace: 'nowrap' }}>flip</div>
        </>
      )}
    </div>
  );
};

// ---------- question card and the choice row ----------
const CH = ['2', '3', '4', '5', '6'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A three-digit number has {mk(m1, <>digits that add up to <Tex tex="15" size={sz} /></>)}. Both the number and {mk(m2, 'the number made by reversing its digits')} are {mk(m3, <>divisible by <Tex tex="4" size={sz} /></>)}. How many such numbers are there?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(820, 230, 1);
  const flipAt = wf(scene, 0, 'into');
  const p = ease(f, flipAt, 24);
  const arc = Math.sin(Math.PI * p);
  const bot = [
    { t: '6', fx: g.x(2), tx: g.x(0), s: -1 },
    { t: '3', fx: g.x(1), tx: g.x(1), s: 0 },
    { t: '2', fx: g.x(0), tx: g.x(2), s: 1 },
  ];
  return (
    <>
      {['2', '3', '6'].map((t, i) => <Tile key={i} x={g.x(i)} y={g.ry(0)} w={g.tw} h={g.th} sc={1} t={t} kind="n" />)}
      {f >= flipAt && bot.map((b, i) => (
        <Tile key={i} x={b.fx + (b.tx - b.fx) * p} y={g.ry(0) + (g.ry(1) - g.ry(0)) * p + (b.s === 0 ? 0 : b.s * 46 * arc)} w={g.tw} h={g.th} sc={1} t={b.t} kind="n" op={b.s === 0 ? ease(f, flipAt + 8, 14) : 1} />
      ))}
      <Chip x={1200} y={g.ry(0) + 36} start={wf(scene, 0, 'both')} color={OK} soft size={56}>÷ 4 ✓</Chip>
      <Chip x={1200} y={g.ry(1) + 36} start={wf(scene, 0, 'by four', 1)} color={OK} soft size={56}>÷ 4 ✓</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['two', 'three', 'four', 'five', 'six'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard y={150} w={1800} sz={52} m1={wf(scene, 1, 'digits')} m2={wf(scene, 2, 'reversing', 0, -10)} m3={wf(scene, 2, 'divisible')} />
      <ChoiceRow x={120} y={440} size={56} pulses={pulses} />
      <Pair cx={960} y={580} sc={0.6} top={[ts('2'), ts('3'), ts('6')]} bot={[ts('6'), ts('3'), ts('2')]} start={0} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const r1 = wf(scene, 0, 'digit sum');
  const r2 = wf(scene, 0, 'multiple of');
  return (
    <>
      <Label x={90} y={150} start={0} size={56} weight={900} color={GRN}>What we need</Label>
      <div style={{ position: 'absolute', left: 60, top: 235, width: 1000, height: 250, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 28, opacity: ease(useCurrentFrame(), 0, 10) }} />
      <Chip x={100} y={262} start={r1} color={GRN} soft size={52}>✓ digit sum = 15</Chip>
      <Chip x={100} y={375} start={r2} color={GRN} soft size={52}>✓ ÷ 4 forwards AND flipped</Chip>
      <Pair cx={1450} y={200} sc={0.8} top={[ts('2'), ts('3'), ts('6')]} bot={[ts('6'), ts('3'), ts('2')]} start={L2} />
      <Chip x={1450} y={600} center start={wf(scene, 1, 'passes')} color={OK} soft size={52}>÷ 4 ✓ both ways</Chip>
      <EqSplit x={100} y={600} end={INF} parts={[[T`2 + 3 + 6 =`, wf(scene, 1, 'add')], [rc('11'), wf(scene, 1, 'eleven')]]} size={72} />
      <Chip x={830} y={606} start={wf(scene, 1, 'not')} color={RED} size={52}>not 15</Chip>
    </>
  );
};
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: test (last two digits only) ----------
const Test: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const f = useCurrentFrame();
  const g = geo(620, 210, 1);
  const b1 = wf(scene, 1, 'ends');
  const b2 = wf(scene, 1, 'ends', 0, 0, 1);
  const roles = ['first', 'middle', 'last'];
  const roles2 = ['last', 'middle', 'first'];
  const bracket = (r: number, s: number) => f >= s && (
    <div style={{ position: 'absolute', left: g.x(1) - 12, top: g.ry(r) - 12, width: 2 * g.tw + g.g + 24, height: g.th + 24, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, s, 10) }} />
  );
  return (
    <>
      <EqSplit x={960} y={230} center size={96} end={L2} parts={[[T`100 =`, wf(scene, 0, 'one hundred')], [T`4 \times 25`, wf(scene, 0, 'four')]]} />
      <Chip x={960} y={420} center start={wf(scene, 0, 'only')} end={L2} color={GRN} soft size={58}>only the last two digits matter</Chip>
      <Win from={L2} to={INF}>
        <Pair cx={620} y={210} sc={1} top={blank3()} bot={blank3()} start={L2} />
        {roles.map((t, i) => <Label key={t} x={g.x(i) + g.tw / 2} y={g.ry(0) - 62} center start={L2 + 4} size={48} color={C.muted}>{t}</Label>)}
        {roles2.map((t, i) => <Label key={t} x={g.x(i) + g.tw / 2} y={g.ry(1) + g.th + 8} center start={b2} size={48} color={C.muted}>{t}</Label>)}
        {bracket(0, b1)}
        {bracket(1, b2)}
        {f >= b1 && <Tile x={g.x(1)} y={g.ry(0)} w={g.tw} h={g.th} sc={1} t="" kind="blank" hot glow={f >= b2 ? 22 + 10 * Math.sin(f / 5) : 10} />}
        {f >= b2 && <Tile x={g.x(1)} y={g.ry(1)} w={g.tw} h={g.th} sc={1} t="" kind="blank" hot glow={22 + 10 * Math.sin(f / 5)} />}
        <Label x={1130} y={g.ry(0) + 44} start={b1} size={52} color={AMB}>ends in middle, last</Label>
        <Label x={1130} y={g.ry(1) + 44} start={b2} size={52} color={AMB}>ends in middle, first</Label>
        <Label x={1130} y={g.ry(1) + 150} start={b2 + 18} size={52} color={C.muted}>the middle is shared</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: parity ----------
const Parity: SceneComponent = ({ scene }) => {
  const g = geo(620, 210, 1);
  const roles = ['first', 'middle', 'last'];
  const lastAt = wf(scene, 0, 'last'), firstAt = wf(scene, 0, 'first');
  const e = sq(scene, 1, 'even plus even is even');
  const oddAt = wf(scene, 2, 'odd', 0, 0, 1);
  const cy = (r: number) => g.ry(r) + g.th + 4;
  return (
    <>
      <Pair cx={620} y={210} sc={1} top={blank3()} bot={blank3()} start={0} botAt={0} arrowAt={0} />
      {roles.map((t, i) => <Label key={t} x={g.x(i) + g.tw / 2} y={g.ry(0) - 62} center start={0} size={48} color={C.muted}>{t}</Label>)}
      <Par x={g.x(2) + g.tw / 2} y={cy(0)} start={lastAt} kind="E" />
      <Par x={g.x(0) + g.tw / 2} y={cy(0)} start={firstAt} kind="E" />
      <Par x={g.x(0) + g.tw / 2} y={cy(1)} start={lastAt} kind="E" />
      <Par x={g.x(2) + g.tw / 2} y={cy(1)} start={firstAt} kind="E" />
      <Par x={g.x(1) + g.tw / 2} y={cy(0)} start={oddAt} kind="O" />
      <Par x={g.x(1) + g.tw / 2} y={cy(1)} start={oddAt} kind="O" />
      <Label x={1130} y={220} start={wf(scene, 0, 'even')} size={56} color={GRN}>multiple of 4 → even</Label>
      <EqSplit x={1130} y={360} size={60} parts={[[T`\text{even}`, e[0]], [T`+`, e[1]], [T`\text{even}`, e[2]], [T`=`, e[3]], [T`\text{even}`, e[4]]]} color={GRN} />
      <EqSplit x={1130} y={500} size={60} parts={[[T`15 =`, wf(scene, 2, 'fifteen')], [T`\text{even} + \text{middle}`, wf(scene, 2, 'so')]]} />
      <Label x={1130} y={620} start={oddAt} size={56} color={VIO}>middle is odd</Label>
      <Label x={1130} y={730} start={lastAt} size={48} color={C.muted}>E = even · O = odd</Label>
    </>
  );
};

// ---------- solution 1: rule (odd tens digit -> ones digit 2 or 6) ----------
const NL_X0 = 240, NL_Y = 700, NL_U = 120;
const nx = (v: number) => NL_X0 + (v - 68) * NL_U;
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const d68 = wf(scene, 0, 'seventeen');
  const d70 = wf(scene, 0, 'seventy');
  const d72 = wf(scene, 1, 'seventy-two'), d76 = wf(scene, 1, 'seventy-six');
  const dot = (v: number, s: number, col: string, label: boolean | string) => (
    <div key={v}>
      <div style={{ position: 'absolute', left: nx(v) - 19, top: NL_Y - 19, width: 38, height: 38, borderRadius: '50%', background: col, transform: `scale(${Math.min(1, pop(f, s))})`, opacity: f >= s ? 1 : 0, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />
      {label && <div style={{ position: 'absolute', left: nx(v) - 120, top: NL_Y + 30, width: 240, textAlign: 'center', fontSize: typeof label === 'string' ? 52 : 54, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}>{typeof label === 'string' ? label : v}</div>}
    </div>
  );
  const p = ease(f, 0, 26);
  return (
    <>
      <Win from={0} to={L4}>
        <div style={{ position: 'absolute', left: NL_X0, top: NL_Y - 4, width: 12 * NL_U * p, height: 8, borderRadius: 4, background: MET }} />
        {Array.from({ length: 13 }, (_, k) => <div key={k} style={{ position: 'absolute', left: nx(68 + k) - 2, top: NL_Y - 14, width: 4, height: 28, borderRadius: 2, background: MET, opacity: k * NL_U <= 12 * NL_U * p ? 1 : 0 }} />)}
        {dot(68, d68, MET, '4 × 17')}
        {dot(80, d68 + 14, MET, false)}
        {dot(70, d70, AMB, true)}
        {dot(72, d72, OK, true)}
        {dot(76, d76, OK, true)}
      </Win>
      <Chip x={100} y={170} start={wf(scene, 0, 'seven')} end={L2} color={VIO} soft size={52}>odd tens digit: 7</Chip>
      <EqSplit x={100} y={290} end={L2} parts={[[T`70 =`, d70], [T`4 \times 17`, wf(scene, 0, 'four')], [T`+ 2`, wf(scene, 0, 'plus')]]} />
      <Label x={560} y={400} end={L2} start={wf(scene, 1, 'gap')} size={52} color={OK}>the gap: 72 or 76</Label>
      {/* L2: other odd tens digits */}
      {[10, 30, 50, 70, 90].map((v, i) => (
        <Chip key={v} x={220 + i * 250} y={400} start={wf(scene, 2, ['ten', 'thirty', 'fifty', 'seventy', 'ninety'][i])} end={L4} color={VIO} soft size={56}>{v}</Chip>
      ))}
      {/* L3 */}
      <Label x={100} y={260} start={wf(scene, 3, 'every')} end={L4} size={58}>odd tens digit → ones digit</Label>
      <Chip x={1060} y={248} start={wf(scene, 3, 'two')} end={L4} color={OK} size={62}>2</Chip>
      <Chip x={1190} y={248} start={wf(scene, 3, 'six')} end={L4} color={OK} size={62}>6</Chip>
      <Label x={1340} y={262} start={wf(scene, 3, 'never')} end={L4} size={52} color={RED}>never</Label>
      {['0', '4', '8'].map((d, i) => {
        const s = wf(scene, 3, ['zero', 'four', 'eight'][i]);
        return (
          <div key={d}>
            <Chip x={1520 + i * 110} y={248} start={s} end={L4} color={RED} soft size={62}>{d}</Chip>
            <Strike x={1522 + i * 110} y={285} w={90} start={s + 8} end={L4} />
          </div>
        );
      })}
      {/* L4 */}
      <Pair cx={960} y={190} sc={0.9} start={L4}
        top={[ts('', 'blank', 0), ts('', 'blank', 0), ts('', 'blank', 0)].map((t, i) => (i === 1
          ? { st: [[0, '', 'blank'], [wf(scene, 4, 'odd'), 'odd', 'od']] as St[] }
          : { st: [[0, '', 'blank'], [wf(scene, 4, 'two'), '2/6', 'ch']] as St[] }))}
        bot={[0, 1, 2].map((i) => (i === 1
          ? { st: [[0, '', 'blank'], [wf(scene, 4, 'odd'), 'odd', 'od']] as St[] }
          : { st: [[0, '', 'blank'], [wf(scene, 4, 'two'), '2/6', 'ch']] as St[] }))} botAt={L4} />
    </>
  );
};

// ---------- solution 1: the four pairs ----------
const COLX = [290, 780], ROWY = [400, 620], CELLW = 470, CELLH = 200;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const end = lineEnd(scene, 7);
  const cells = [
    { r: 0, c: 0, a: 2, b: 2, line: 1, res: '11', bad: true },
    { r: 0, c: 1, a: 2, b: 6, line: 2, res: '7', bad: false },
    { r: 1, c: 0, a: 6, b: 2, line: 3, res: '7', bad: false },
    { r: 1, c: 1, a: 6, b: 6, line: 4, res: '3', bad: false },
  ];
  const resAt = [wf(scene, 1, 'eleven'), wf(scene, 2, 'seven'), wf(scene, 3, 'seven'), wf(scene, 4, 'three')];
  const tileAt = [-1, wf(scene, 2, 'two hundred'), wf(scene, 3, 'six hundred'), wf(scene, 4, 'six hundred')];
  const tiles = ['', '276', '672', '636'];
  const stack = [1, 2, 3];
  const sPos = (k: number) => ({ x: 1480, y: 250 + k * 200 });
  const rPos = (k: number) => ({ x: 590 + k * 260, y: 330 });
  const m = ease(f, L7, 26);
  const arrowAt = wf(scene, 3, 'flip');
  return (
    <>
      <Win from={0} to={L7 + 12}>
        <EqSplit x={100} y={160} size={56} parts={[[T`\text{middle} =`, wf(scene, 0, 'the middle')], [T`15`, wf(scene, 0, 'fifteen')], [T`\; - \; \text{first} \; - \; \text{last}`, wf(scene, 0, 'minus')]]} />
        <Chip x={1340} y={150} start={wf(scene, 0, 'four')} color={VIO} soft size={52}>4 pairs</Chip>
        {[2, 6].map((d, i) => <Label key={`c${d}`} x={COLX[i] + CELLW / 2} y={310} center start={wf(scene, 0, 'pairs')} size={50} color={C.muted}>last {d}</Label>)}
        {[2, 6].map((d, i) => <Label key={`r${d}`} x={90} y={ROWY[i] + 70} start={wf(scene, 0, 'pairs')} size={50} color={C.muted}>first {d}</Label>)}
        {cells.map((c, k) => {
          const lineStart = at(scene, c.line);
          const bg = f >= resAt[k] ? (c.bad ? RT : 'rgba(33,196,93,0.14)') : '#fff';
          const bd = f >= resAt[k] ? (c.bad ? RED : OK) : '#cfd4e2';
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: COLX[c.c], top: ROWY[c.r], width: CELLW, height: CELLH, boxSizing: 'border-box', background: bg, border: `6px solid ${bd}`, borderRadius: 26, opacity: ease(f, wf(scene, 0, 'pairs'), 10) }} />
              <Eq x={COLX[c.c] + 36} y={ROWY[c.r] + 18} start={lineStart + 4} tex={T`15 - ${c.a} - ${c.b}`} size={60} />
              <EqSplit x={COLX[c.c] + 36} y={ROWY[c.r] + 112} size={60} parts={[[T`=`, resAt[k] - 6], [c.bad ? rc(c.res) : T`\textcolor{#21c45d}{${c.res}}`, resAt[k]]]} />
              {c.bad && <Label x={COLX[c.c] + 210} y={ROWY[c.r] + 118} start={wf(scene, 1, 'not')} size={48} color={RED}>not a digit</Label>}
            </div>
          );
        })}
      </Win>
      {/* green tiles */}
      {stack.map((t, k) => {
        const s = tileAt[t];
        if (f < s) return null;
        const a = sPos(k), b = rPos(k);
        const x = a.x + (b.x - a.x) * m, y = a.y + (b.y - a.y) * m;
        return (
          <div key={t} style={{ position: 'absolute', left: x, top: y, width: 220, height: 96, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.16)', border: `6px solid ${OK}`, color: OK, fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, s))})` }}>{tiles[t]}</div>
        );
      })}
      {f >= arrowAt && f < L7 + 12 && (
        <div style={{ opacity: ease(f, arrowAt, 10) * (1 - ease(f, L7, 10)) }}>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d="M 1464 300 C 1410 320, 1410 470, 1464 490" fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" />
            <polygon points="1468,496 1446,480 1472,472" fill={MET} />
          </svg>
          <Label x={1310} y={370} start={arrowAt} size={48} color={MET}>flip</Label>
        </div>
      )}
      {stack.map((t, k) => (
        <Chip key={`e${t}`} x={sPos(k).x} y={sPos(k).y + 104} start={wf(scene, 5, ['seventy-six', 'seventy-two', 'thirty-six'][k], 0, 12)} end={L7} color={OK} soft size={48}>
          {['76', '72', '36'][k]} ÷ 4 ✓
        </Chip>
      ))}
      <ChoiceRow x={120} y={600} size={60} start={at(scene, 7)} greenAt={wf(scene, 7, 'b')} />
      <Confetti x={1560} y={340} start={wf(scene, 7, 'choice')} seed={5} />
      <Badge x={1560} y={340} value="3" start={wf(scene, 7, 'three')} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: start from the middle ----------
const LY = (k: number) => 215 + k * 118;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const mid = [1, 3, 5, 7, 9];
  const dAt = sq(scene, 0, 'one three five seven nine');
  const vAt = sq(scene, 1, 'fourteen twelve ten eight six');
  const vals = [14, 12, 10, 8, 6];
  const keep = (k: number) => (k === 1 || k === 3 ? 1 : 1 - 0.7 * ease(f, wf(scene, 3, 'eight'), 14));
  const hi = (k: number, s: number) => f >= s && (
    <div style={{ position: 'absolute', left: 90, top: LY(k) - 10, width: 590, height: 104, borderRadius: 28, background: 'rgba(33,196,93,0.16)', border: `5px solid ${OK}`, opacity: ease(f, s, 10) }} />
  );
  return (
    <>
      <Win from={0} to={L6}>
        <Label x={140} y={125} start={wf(scene, 0, 'middle')} size={48} color={VIO}>middle</Label>
        <Eq x={420} y={118} start={wf(scene, 1, 'fifteen')} tex={T`\text{ends} = 15 - \text{middle}`} size={56} />
        {hi(1, wf(scene, 3, 'twelve'))}
        {hi(3, wf(scene, 3, 'eight'))}
        {mid.map((d, k) => (
          <div key={d} style={{ opacity: keep(k) }}>
            <div style={{ position: 'absolute', left: 150, top: LY(k), width: 84, height: 84, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1, pop(f, dAt[k]))})`, opacity: f >= dAt[k] ? 1 : 0 }}>{d}</div>
            <Par x={298} y={LY(k) + 4} start={dAt[k] + 8} kind="O" />
            <div style={{ position: 'absolute', left: 420, top: LY(k) + 4, fontSize: 68, fontWeight: 900, color: C.ink, opacity: ease(f, vAt[k], 8), transform: `translateY(${(1 - ease(f, vAt[k], 10)) * 14}px)` }}>{vals[k]}</div>
          </div>
        ))}
        <EqSplit x={720} y={LY(3) + 4} end={L5} size={56} parts={[[T`8 =`, wf(scene, 3, 'eight')], [T`2 + 6`, wf(scene, 3, 'two')], [T`\text{or } 6 + 2`, wf(scene, 3, 'order')]]} lastColor={OK} />
        <EqSplit x={720} y={LY(1) + 4} end={L5} size={56} parts={[[T`12 =`, wf(scene, 3, 'twelve')], [T`6 + 6`, sq(scene, 3, 'six six', 'twelve')[1]]]} lastColor={OK} />
        {/* L3 side box */}
        <Card x={860} y={205} w={780} h={450} start={L3} end={L4} color={VIO} />
        <Label x={900} y={230} start={wf(scene, 2, 'two')} end={L4} size={52} color={VIO}>each end: 2 or 6</Label>
        <Eq x={900} y={325} start={wf(scene, 2, 'four')} end={L4} tex={T`2 + 2 = 4`} size={64} />
        <Eq x={900} y={440} start={wf(scene, 2, 'eight')} end={L4} tex={T`2 + 6 = 8`} size={64} />
        <Eq x={900} y={555} start={wf(scene, 2, 'twelve')} end={L4} tex={T`6 + 6 = 12`} size={64} />
        {/* L5 */}
        <Label x={760} y={LY(3) + 2} start={wf(scene, 4, 'two')} size={64} color={OK}>×2</Label>
        <Label x={760} y={LY(1) + 2} start={wf(scene, 4, 'one')} size={64} color={OK}>×1</Label>
        <EqSplit x={880} y={LY(4) + 8} size={72} parts={[[T`2 + 1 =`, wf(scene, 4, 'three', 0, -26, 1)], [T`3`, wf(scene, 4, 'three', 0, 0, 1)]]} lastColor={OK} />
      </Win>
      <Card x={300} y={230} w={1320} h={440} start={L6} color={VIO} />
      <Label x={960} y={270} center start={L6 + 10} size={62} weight={900}>Pick this one when</Label>
      <Label x={960} y={390} center start={wf(scene, 5, 'fixed')} size={64} weight={900} color={VIO}>the sum is fixed</Label>
      <Label x={960} y={500} center start={wf(scene, 5, 'start')} size={58} weight={900} color={GRN}>start from the digit you know best</Label>
    </>
  );
};

// ---------- traps ----------
const GCELL = [['2, 2', 0, 0], ['2, 6', 1, 0], ['6, 2', 0, 1], ['6, 6', 1, 1]] as const;
const TrapGrid: React.FC<{ x: number; y: number; start: number; end?: number; redAt: number; allGreenAt: number }> = ({ x, y, start, end = INF, redAt, allGreenAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x, top: y - 70, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>end pairs (first, last)</div>
      {GCELL.map(([t, c, r], i) => {
        const red = i === 0 && f >= redAt;
        const green = f >= allGreenAt && !red;
        return (
          <div key={t} style={{ position: 'absolute', left: x + c * 300, top: y + r * 130, width: 270, height: 112, boxSizing: 'border-box', borderRadius: 24, background: red ? RT : green ? 'rgba(33,196,93,0.16)' : '#fff', border: `6px solid ${red ? RED : green ? OK : '#cfd4e2'}`, color: red ? RED : green ? OK : C.ink, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
        );
      })}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L7 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const six = wf(scene, 1, 'six hundred');
  const selfTop: TS[] = [ts('6'), ts('3'), ts('6')].map((t) => ({ st: [[0, t.st[0][1], 'n'], [six, t.st[0][1], 'ok']] as St[] }));
  const selfBot: TS[] = selfTop.map((t) => ({ st: t.st }));
  const g = geo(960, 300, 0.7);
  const swapAt = wf(scene, 5, 'swap');
  const f = useCurrentFrame();
  const sp = ease(f, swapAt, 22);
  const arc = Math.sin(Math.PI * sp);
  const aAt = wf(scene, 5, 'two hundred'), bAt = wf(scene, 5, 'six hundred');
  return (
    <>
      <Card x={100} y={150} w={1700} h={690} start={0} />
      {hdr('A: 2', wf(scene, 0, 'two'), L3)}
      {hdr('C: 4', wf(scene, 2, 'four'), L5)}
      {hdr('E: 6', wf(scene, 4, 'six'), L7)}
      {hdr('D: 5', wf(scene, 6, 'five'), INF)}
      {/* A */}
      <Pair cx={960} y={300} sc={0.7} top={selfTop} bot={selfBot} start={wf(scene, 0, 'six hundred')} end={L3} botAt={wf(scene, 0, 'flipping')} arrowAt={wf(scene, 0, 'into')} />
      <Strike x={g.x0 - 12} y={g.ry(0) + g.th / 2 - 6} w={g.rw + 24} start={wf(scene, 0, 'out')} end={wf(scene, 1, 'never')} />
      <Label x={960} y={650} center start={six} end={L3} size={56} color={OK}>a number can flip into itself</Label>
      {/* C */}
      <TrapGrid x={260} y={400} start={wf(scene, 2, 'all')} end={L5} allGreenAt={wf(scene, 2, 'all')} redAt={wf(scene, 3, 'eleven')} />
      <Eq x={980} y={410} start={wf(scene, 3, 'eleven', 0, -34)} end={L5} tex={T`15 - 2 - 2 = 11`} size={64} />
      <Chip x={980} y={540} start={wf(scene, 3, 'no')} end={L5} color={RED} size={52}>not a digit</Chip>
      {/* E */}
      <EqSplit x={150} y={330} end={L7} parts={[[T`3 \times 2`, wf(scene, 4, 'three')], [T`= 6`, wf(scene, 4, 'two')]]} size={72} />
      {f >= aAt && f < L7 && [{ t: '276', s: aAt, from: 480, to: 900, dir: -1 }, { t: '672', s: bAt, from: 900, to: 480, dir: 1 }].map((o) => {
        const x = o.from + (o.to - o.from) * sp;
        const y = 520 + o.dir * 46 * arc;
        return (
          <div key={o.t} style={{ position: 'absolute', left: x, top: y, width: 240, height: 104, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.16)', border: `6px solid ${OK}`, color: OK, fontSize: 68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, o.s))})` }}>{o.t}</div>
        );
      })}
      {f >= swapAt && f < L7 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, swapAt, 10) }} width={1920} height={1080}>
          <path d="M 560 500 C 640 440, 760 440, 840 500" fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <polygon points="850,506 826,490 826,520" fill={MET} transform="rotate(10 850 506)" />
          <path d="M 840 650 C 760 710, 640 710, 560 650" fill="none" stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <polygon points="550,644 574,660 574,630" fill={MET} transform="rotate(10 550 644)" />
        </svg>
      )}
      <Label x={1240} y={540} start={swapAt + 10} end={L7} size={52} color={C.muted} w={520}>each is the other's flip</Label>
      <Label x={150} y={690} start={wf(scene, 5, 'already')} end={L7} size={56} color={OK}>3 numbers, not 6</Label>
      {/* D */}
      <TrapGrid x={260} y={400} start={wf(scene, 6, 'only')} allGreenAt={wf(scene, 6, 'only')} redAt={wf(scene, 6, 'two and two')} />
      <Chip x={980} y={420} start={wf(scene, 6, 'two')} color={RED} soft size={56}>needs 2 more numbers</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s1: number; s2: number; s3: number; s4: number; s5: number }> = ({ s1, s2, s3, s4, s5 }) => (
  <>
    <Card x={60} y={190} w={1120} h={590} start={0} color={VIO} />
    <Label x={110} y={230} start={s1} size={60} weight={900} color={GRN}>Same rules:</Label>
    <Label x={110} y={320} start={s2} size={56}>three-digit number</Label>
    <Label x={110} y={410} start={s3} size={56}>digit sum 13</Label>
    <Label x={110} y={500} start={s4} size={56}>divisible by 4, forwards and flipped</Label>
    <Chip x={110} y={620} start={s5} color={GRN} size={60}>How many?</Chip>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const q: TS[] = [ts('?', 'q'), ts('?', 'q'), ts('?', 'q')];
  return (
    <>
      <VCard s1={wf(scene, 0, 'same')} s2={wf(scene, 0, 'rules', 0, 6)} s3={wf(scene, 0, 'thirteen', 0, -8)} s4={wf(scene, 1, 'forwards', 0, -10)} s5={wf(scene, 1, 'how')} />
      <Pair cx={1440} y={250} sc={0.9} top={q} bot={q} start={wf(scene, 0, 'same')} side="r" arrowAt={wf(scene, 0, 'same') + 10} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s1={0} s2={0} s3={0} s4={0} s5={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const o2 = wf(scene, 0, 'odd', 0, 0, 1);
  const e2 = wf(scene, 0, 'two');
  const g = geo(520, 230, 0.9);
  const es = sq(scene, 1, 'four eight twelve');
  const ms = sq(scene, 1, 'nine five one', 'middle');
  const nums = ['292', '256', '652', '616'];
  const ns = [wf(scene, 2, 'two hundred ninety-two'), wf(scene, 2, 'two hundred fifty-six'), wf(scene, 2, 'six hundred fifty-two'), wf(scene, 2, 'six hundred sixteen')];
  const mk = (i: number): TS => (i === 1 ? { st: [[0, '', 'blank'], [o2, 'odd', 'od']] as St[] } : { st: [[0, '', 'blank'], [e2, '2/6', 'ch']] as St[] });
  const rowsEnds = [4, 8, 12], rowsMid = [9, 5, 1];
  const TX = [700, 400, 700, 700], TY = [430, 530, 530, 630];
  return (
    <>
      <Win from={0} to={L3}>
        <Pair cx={520} y={230} sc={0.9} top={[mk(0), mk(1), mk(2)]} bot={[mk(2), mk(1), mk(0)]} start={0} botAt={0} arrowAt={0} />
        <Par x={g.x(1) + g.tw / 2} y={g.ry(0) + g.th + 4} start={o2} kind="O" />
        <Par x={g.x(1) + g.tw / 2} y={g.ry(1) + g.th + 4} start={o2} kind="O" />
        <Label x={1020} y={230} start={wf(scene, 0, 'thirteen')} end={L2} size={56} color={C.ink}>digit sum 13</Label>
        <Label x={1020} y={330} start={wf(scene, 0, 'odd')} end={L2} size={56} color={VIO}>13 is odd → middle odd</Label>
      </Win>
      <Win from={L2}>
        <Label x={1020} y={130} start={L2} size={48} color={C.muted}>ends add to → middle</Label>
        {rowsEnds.map((e, k) => (
          <EqSplit key={e} x={1020} y={430 + k * 100} size={60} color={GRN}
            parts={[[T`\text{ends } ${e}`, es[k]], [T`\rightarrow \text{middle } ${rowsMid[k]}`, ms[k]]]} />
        ))}
        <Label x={1740} y={430} start={wf(scene, 1, 'real')} size={64} color={OK}>✓</Label>
        <Label x={1740} y={530} start={wf(scene, 1, 'real')} size={64} color={OK}>✓</Label>
        <Label x={1740} y={630} start={wf(scene, 1, 'real')} size={64} color={OK}>✓</Label>
      </Win>
      {nums.map((n, i) => f >= ns[i] && (
        <div key={n}>
          <div style={{ position: 'absolute', left: TX[i], top: TY[i], width: 240, height: 84, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(33,196,93,0.16)', border: `6px solid ${OK}`, color: OK, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, ns[i]))})` }}>{n}</div>
          {(i === 0 || i === 2 || i === 3) && <div style={{ position: 'absolute', left: 950, top: TY[i] + 2, fontSize: 60, fontWeight: 900, color: MET, opacity: ease(f, ns[i] + 6, 8) }}>→</div>}
        </div>
      ))}
      <Confetti x={400} y={240} start={wf(scene, 3, 'four')} seed={9} />
      <Badge x={400} y={240} value="4" start={wf(scene, 3, 'four')} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const g = geo(960, 190, 0.8);
  const evAt = wf(scene, 1, 'even'), odAt = wf(scene, 1, 'odd');
  const ends: TS = { st: [[0, '', 'blank'], [evAt, '', 'ev']] as St[] };
  const mid: TS = { st: [[0, '', 'blank'], [odAt, '', 'od']] as St[] };
  return (
    <>
      <Label x={960} y={240} center start={wf(scene, 0, 'big')} end={L2} size={72} weight={900}>The big idea</Label>
      <Chip x={960} y={400} center start={wf(scene, 0, 'skip')} end={L2} color={GRN} size={70}>÷ 4 → check the ending</Chip>
      <Win from={L2} to={L3 + 400}>
        <Pair cx={960} y={190} sc={0.8} top={[ends, mid, ends]} bot={[ends, mid, ends]} start={L2} botAt={L2} arrowAt={L2} />
        <Par x={g.x(0) + g.tw / 2} y={g.ry(0) + g.th + 4} start={evAt} kind="E" />
        <Par x={g.x(2) + g.tw / 2} y={g.ry(0) + g.th + 4} start={evAt} kind="E" />
        <Par x={g.x(0) + g.tw / 2} y={g.ry(1) + g.th + 4} start={evAt} kind="E" />
        <Par x={g.x(2) + g.tw / 2} y={g.ry(1) + g.th + 4} start={evAt} kind="E" />
        <Par x={g.x(1) + g.tw / 2} y={g.ry(0) + g.th + 4} start={odAt} kind="O" />
        <Par x={g.x(1) + g.tw / 2} y={g.ry(1) + g.th + 4} start={odAt} kind="O" />
        <Label x={960} y={640} center start={odAt} size={64} weight={900} color={VIO}>odd digit sum → odd middle</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Until the next flip!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Test,
  'sol1-parity': Parity,
  'sol1-rule': Rule,
  'sol1-pairs': Pairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the flip pair with "?" tiles. No answer, no choices.
const TQ: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <div style={{ display: 'flex', gap: 10 }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{ width: 120 * s, height: 140 * s, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96 * s, fontWeight: 900, background: VT, color: VIO, border: `6px solid ${VIO}` }}>?</div>
    ))}
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Flip It.', 'Still', <span key="u" style={{ color: RED }}>Works?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900, marginBottom: 14 }}>digits add to 15</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <TQ />
        <div style={{ background: '#fff', border: `5px solid ${AMB}`, color: AMB, borderRadius: 999, padding: '4px 22px', fontSize: 56, fontWeight: 900 }}>÷ 4 ?</div>
      </div>
      <svg width={420} height={110} viewBox="0 0 420 110">
        <path d="M 60 12 C 20 50, 20 70, 56 96" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" />
        <polygon points="70,100 40,100 58,70" fill={MET} transform="rotate(-8 56 90)" />
        <path d="M 360 98 C 400 60, 400 40, 364 14" fill="none" stroke={MET} strokeWidth={12} strokeLinecap="round" />
        <polygon points="350,10 380,10 362,40" fill={MET} transform="rotate(-8 362 20)" />
      </svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <TQ />
        <div style={{ background: '#fff', border: `5px solid ${AMB}`, color: AMB, borderRadius: 999, padding: '4px 22px', fontSize: 56, fontWeight: 900 }}>÷ 4 ?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
