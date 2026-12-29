import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-n-written-n-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
// ---------- tiles: the list as coloured number tiles ----------
const GC = ['#0cc281', '#7b61ff', '#f59f0a', '#3c83f6', '#e056a0', '#14b8a6'];
const gcol = (n: number) => GC[(n - 1) % GC.length];
type Mode = 'solid' | 'ghost' | 'red' | 'miss';
const Tl: React.FC<{ x: number; y: number; w?: number; h?: number; v?: string | number; col?: string; start?: number; mode?: Mode; turn?: [number, Mode]; sz?: number; glow?: number; fly?: number }> = ({
  x, y, w = 76, h = 76, v = '', col = VIO, start = -99, mode = 'solid', turn, sz = 56, glow, fly,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m: Mode = turn && f >= turn[0] ? turn[1] : mode;
  const gp = glow !== undefined && f >= glow ? Math.sin(Math.PI * Math.min(1, (f - glow) / 26)) : 0;
  const fp = fly !== undefined ? ease(f, fly, 16) : 0;
  if (fp >= 1) return null;
  const sty: Record<Mode, { bg: string; bd: string; tx: string }> = {
    solid: { bg: `${col}2e`, bd: `4px solid ${col}`, tx: INK },
    ghost: { bg: 'rgba(141,154,179,0.08)', bd: `4px dashed ${MET}`, tx: MET },
    red: { bg: 'rgba(239,67,67,0.14)', bd: `4px solid ${RED}`, tx: INK },
    miss: { bg: 'transparent', bd: `4px dashed ${RED}`, tx: RED },
  };
  const s = sty[m];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 14, background: s.bg, border: s.bd, color: s.tx, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 900, lineHeight: 1,
      opacity: ease(f, start, 6) * (1 - fp), transform: `translate(${fp * 60}px, 0px) scale(${Math.min(1.05, pop(f, start)) * (1 + 0.22 * gp)})`, boxShadow: gp > 0.05 ? `0 0 ${26 * gp}px ${col}` : 'none' }}>{v}</div>
  );
};

/** The list 1, 2, 2, 3, 3, 3, … as k tiles; the (k+1)th spot can hold a red "?" tile (the place we stop at). */
const seqOf = (k: number) => {
  const a: number[] = [];
  for (let n = 1; a.length < k; n++) for (let j = 0; j < n && a.length < k; j++) a.push(n);
  return a;
};
const TW = 76, TG = 8, GG = 30;
const tx = (x0: number, i: number, v: number) => x0 + i * (TW + TG) + (v - 1) * GG;
const TileRow: React.FC<{ x0: number; y: number; k: number; st: number | number[]; gl?: number[]; dots?: number; flag?: { at: number; label: string; lat?: number }; marks?: number; mpulse?: number; end?: number }> = ({
  x0, y, k, st, gl, dots, flag, marks, mpulse, end = INF,
}) => {
  const f = useCurrentFrame();
  const vs = seqOf(k);
  const xl = tx(x0, k - 1, vs[k - 1]) + TW;
  const dx = xl + 14;
  const fx = dx + 100; // clear of the place marks; the dots after it say the list goes on
  const lab = (s: string, c: string, xx: number, start: number, wd = 90) => (
    <div style={{ position: 'absolute', left: xx - wd / 2, top: y + TW + 4, width: wd, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: '58px', color: c, opacity: ease(f, start, 8), whiteSpace: 'nowrap' }}>{s}</div>
  );
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {vs.map((v, i) => <Tl key={i} x={tx(x0, i, v)} y={y} v={v} col={gcol(v)} start={typeof st === 'number' ? st + i * 2 : st[i]} glow={gl?.[i]} />)}
      {dots !== undefined && f >= dots && <div style={{ position: 'absolute', left: dx, top: y, width: 60, height: TW, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: `${TW}px`, color: INK, opacity: ease(f, dots, 8) }}>…</div>}
      {flag && <Tl x={fx} y={y} v="?" col={RED} mode="red" start={flag.at} />}
      {flag && f >= flag.at && <div style={{ position: 'absolute', left: fx + TW + 14, top: y, width: 60, height: TW, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: `${TW}px`, color: INK, opacity: ease(f, flag.at, 8) }}>…</div>}
      {flag && lab(flag.label, RED, fx + TW / 2, flag.lat ?? flag.at, 300)}
      {marks !== undefined && vs.map((_, i) => {
        const pl = mpulse !== undefined && i === 0 && f >= mpulse ? Math.sin(Math.PI * Math.min(1, (f - mpulse) / 26)) : 0;
        return <div key={i} style={{ position: 'absolute', left: tx(x0, i, vs[i]) - 4, top: y + TW + 4, width: TW + 8, textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: '58px', color: pl > 0 ? RED : MET, opacity: ease(f, marks + i * 4, 8), transform: `scale(${1 + 0.35 * pl})` }}>{i + 1}</div>;
      })}
    </div>
  );
};

// ---------- the triangle of rows (row n = n tiles of n) ----------
type RowSpec = { n: number; show: number; cnt?: number };
type PartSpec = { n: number; k: number; ghost: number; solid: number; extra?: number; fly?: number; cut?: number };
const RX = 60, RY = 128, RW = 74, RS = 78, RH = 46, RP = 50;
const TriRows: React.FC<{ rows: RowSpec[]; part?: PartSpec; end?: number }> = ({ rows, part, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const rt = (n: number) => RY + (n - 1) * RP;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {rows.map((r) => (
        <div key={r.n}>
          {Array.from({ length: r.n }, (_, j) => <Tl key={j} x={RX + j * RS} y={rt(r.n)} w={RW} h={RH} v={r.n} col={gcol(r.n)} start={r.show + j} sz={48} />)}
          {r.cnt !== undefined && f >= r.cnt && (
            <div style={{ position: 'absolute', left: RX + r.n * RS + 8, top: rt(r.n), height: RH, lineHeight: `${RH}px`, fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, r.cnt, 8), transform: `scale(${Math.min(1.1, pop(f, r.cnt))})`, transformOrigin: '0 50%' }}>{(r.n * (r.n + 1)) / 2}</div>
          )}
        </div>
      ))}
      {part && Array.from({ length: part.n }, (_, j) => (
        <Tl key={j} x={RX + j * RS} y={rt(part.n)} w={RW} h={RH} v={part.n} col={gcol(part.n)} start={part.ghost} sz={48} mode="ghost"
          turn={j < part.k ? [part.solid, 'solid'] : part.extra !== undefined ? [part.extra, 'red'] : undefined} fly={j >= part.k ? part.fly : undefined} />
      ))}
      {part?.cut !== undefined && f >= part.cut && <div style={{ position: 'absolute', left: RX + part.k * RS - 6, top: rt(part.n) - 8, width: 8, height: RH + 16, borderRadius: 4, background: RED, opacity: ease(f, part.cut, 8) }} />}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number }> = ({ x = 60, y = 300, w, sz }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In the list 1, 2, 2, 3, 3, 3, 4, 4, 4, 4, …, each whole number <Tex tex="n" size={sz} /> appears <Tex tex="n" size={sz} /> times. What is the sum of the first 100 numbers in the list?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['819', '931', '945', '959', '1015'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[] }> = ({ x, y, size, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: C.card, color: C.ink, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: VIO }}>{LET[i]}</span> {v}
          </div>
        );
      })}
    </div>
  );
};
const Struck: React.FC<{ t: string }> = ({ t }) => <span style={{ textDecoration: 'line-through', textDecorationThickness: 8, textDecorationColor: RED }}>{t}</span>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t1 = wf(scene, 0, 'one');
  const t2 = wf(scene, 0, 'two');
  const tOnce = wf(scene, 0, 'once');
  const tTwice = wf(scene, 0, 'twice');
  const tSum = wf(scene, 0, 'sum');
  return (
    <>
      <Tl x={560} y={300} w={120} h={120} sz={72} v={1} col={gcol(1)} start={t1} />
      <Tl x={760} y={300} w={120} h={120} sz={72} v={2} col={gcol(2)} start={t2} />
      <Tl x={890} y={300} w={120} h={120} sz={72} v={2} col={gcol(2)} start={t2 + 10} />
      <Label x={620} y={440} start={tOnce} size={60} color={gcol(1)}>once</Label>
      <Label x={880} y={440} start={tTwice} size={60} color={gcol(2)}>twice</Label>
      <Label x={1130} y={310} start={wf(scene, 0, 'fast')} size={110} weight={900}>…</Label>
      <Chip x={960} y={600} center start={tSum} color={VIO} size={72}>sum = ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = sq(scene, 1, 'one two two three three three four four four four');
  const pulses = [wf(scene, 4, 'eight'), wf(scene, 4, 'thirty'), wf(scene, 4, 'forty'), wf(scene, 4, 'fifty'), wf(scene, 4, 'thousand')];
  const s7 = wf(scene, 2, 'seven');
  const tHun = wf(scene, 3, 'one hundred');
  return (
    <>
      <TileRow x0={120} y={140} k={10} st={w} gl={w} dots={wf(scene, 1, 'and so')} />
      <QCard y={300} w={1800} sz={50} />
      <Win from={s7 - 4} to={tHun}>
        {Array.from({ length: 7 }, (_, i) => <Tl key={i} x={120 + i * 84} y={540} v={7} col={gcol(7)} start={s7 + i * 7} />)}
        <Label x={820} y={548} center={false} start={wf(scene, 2, 'seven', 0, 0, 1)} size={56} color={gcol(7)}>7 times</Label>
      </Win>
      <Label x={960} y={540} start={tHun} size={72} weight={900}>sum = ?</Label>
      <Label x={960} y={620} start={tHun} size={64} color={VIO}>of the first 100 numbers</Label>
      <ChoiceRow x={60} y={720} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const tPl = wf(scene, 0, 'places');
  const tHun = wf(scene, 0, 'one hundred');
  const cardW = 860;
  return (
    <>
      <TileRow x0={120} y={140} k={10} st={-99} dots={-99} marks={tPl} flag={{ at: tHun, label: 'place 100' }} />
      <QCard y={300} w={1800} sz={48} />
      <ChoiceRow x={60} y={560} size={48} />
      <Card x={60} y={690} w={cardW} h={130} start={wf(scene, 1, 'where')} color={VIO} />
      <Label x={100} y={725} center={false} start={wf(scene, 1, 'where') + 4} size={56} color={VIO}>Where does it stop?</Label>
      <Card x={980} y={690} w={cardW} h={130} start={wf(scene, 1, 'what')} color={GRN} />
      <Label x={1020} y={725} center={false} start={wf(scene, 1, 'what') + 4} size={56} color={GRN}>What is the sum?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48} />
    <TileRow x0={60} y={440} k={10} st={-99} dots={-99} flag={{ at: -99, label: 'place 100' }} />
    <ChoiceRow x={60} y={640} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: where the list stops ----------
const Stop: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  const g1 = wf(scene, 0, 'group one'), g2 = wf(scene, 0, 'group two'), so = wf(scene, 0, 'and so');
  const c = sq(scene, 1, 'one three six ten fifteen twenty one twenty eight thirty six forty five fifty five');
  const cr = [c[0], c[1], c[2], c[3], c[4], c[5], c[7], c[9], c[11], c[13]];
  const d = sq(scene, 2, 'sixty seventy ninety');
  const rows: RowSpec[] = [
    { n: 1, show: g1, cnt: cr[0] }, { n: 2, show: g2, cnt: cr[1] },
    { n: 3, show: so, cnt: cr[2] }, { n: 4, show: so + 14, cnt: cr[3] }, { n: 5, show: so + 28, cnt: cr[4] },
    ...[6, 7, 8, 9, 10].map((n) => ({ n, show: cr[n - 1] - 2, cnt: cr[n - 1] })),
    ...[11, 12, 13].map((n, i) => ({ n, show: d[i] - 2, cnt: d[i] })),
  ];
  const tG = wf(scene, 3, 'group fourteen');
  const tCut = wf(scene, 3, 'cut');
  const fiveF = wf(scene, 3, 'hundred five', 1);
  return (
    <>
      <TriRows rows={rows} part={{ n: 14, k: 9, ghost: tG, solid: wf(scene, 4, 'nine places'), cut: tCut }} />
      <Label x={330} y={138} center={false} start={wf(scene, 1, 'places')} size={52} color={VIO}>← places so far</Label>
      <Label x={1170} y={776} center={false} start={tCut} size={52} color={RED}>cut off</Label>
      <EqSplit x={1250} y={360} end={L5} size={78} parts={[[T`91`, tG], [T`{}+ 14`, wf(scene, 3, 'places')], [T`{}= 105`, fiveF]]} />
      <Chip x={1250} y={360} start={wf(scene, 4, 'ninety')} color={GRN} soft size={56}>91 full</Chip>
      <Chip x={1250} y={480} start={wf(scene, 4, 'nine places')} color={VIO} soft size={56}>9 left</Chip>
    </>
  );
};

// ---------- solution 1: add it up ----------
const Sum: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const t3 = wf(scene, 0, 'threes'), t4 = wf(scene, 0, 'fours');
  const d = sq(scene, 2, 'one four nine on thirteen thirteen hundred');
  const r1 = sq(scene, 3, 'one five fourteen thirty five one forty four');
  const r2 = sq(scene, 4, 'five five six fifty nineteen');
  const tot = [1, 5, 14, 30, 55, 91, 140, 204, 285, 385, 506, 650, 819];
  const tf = [...r1, ...r2];
  const e6 = sq(scene, 5, 'nine fourteen six');
  const e7 = [wf(scene, 6, 'nineteen'), wf(scene, 6, 'six'), wf(scene, 6, 'is')];
  const w8 = wf(scene, 7, 'five');
  return (
    <>
      <Win from={0} to={wf(scene, 1, 'copies')}>
        {[0, 1, 2].map((i) => <Tl key={i} x={160 + i * 84} y={300} v={3} col={gcol(3)} start={t3 + i * 6} />)}
        <EqSplit x={440} y={286} parts={[[T`{}= 9`, wf(scene, 0, 'nine')]]} size={72} />
        {[0, 1, 2, 3].map((i) => <Tl key={i} x={1000 + i * 84} y={300} v={4} col={gcol(4)} start={t4 + i * 6} />)}
        <EqSplit x={1360} y={286} parts={[[T`{}= 16`, wf(scene, 0, 'sixteen')]]} size={72} />
        <Label x={960} y={500} start={wf(scene, 0, 'square')} size={80} color={OK} weight={900}>a square!</Label>
      </Win>
      <Win from={L[1]} to={L[2]}>
        <EqSplit x={960} y={300} center size={78} parts={[[T`n + n + \cdots + n`, wf(scene, 1, 'copies')], [T`{}= n \times n`, wf(scene, 1, 'times')]]} />
        <Label x={960} y={440} start={wf(scene, 1, 'copies')} size={60} color={VIO}>n copies of n</Label>
      </Win>
      <Win from={L[2]} to={L[5]}>
        <EqSplit x={1300} y={260} center size={80} parts={[[T`1`, d[0]], [T`{}+ 4`, d[1]], [T`{}+ 9`, d[2]], [T`{}+ \cdots`, d[3]], [T`{}+ 169`, d[6]]]} />
        <EqSplit x={1300} y={400} center size={80} parts={[[T`13 \times 13`, d[5]], [T`{}= 169`, d[6]]]} />
      </Win>
      <Win from={L[3]} to={INF}>
        <Label x={470} y={130} start={L[3]} size={56} color={VIO}>running total</Label>
        {tot.map((v, i) => (
          <Label key={i} x={i < 7 ? 300 : 640} y={210 + (i % 7) * 70} start={tf[i]} size={60} weight={900} color={i === 12 ? OK : INK}>{v}</Label>
        ))}
      </Win>
      <Win from={L[5]} to={INF}>
        <EqSplit x={1020} y={260} size={78} parts={[[T`9`, e6[0]], [T`{}\times 14`, e6[1]], [T`{}= 126`, e6[2]]]} />
        <EqSplit x={1020} y={420} size={78} lastColor={OK} parts={[[T`819`, e7[0]], [T`{}+ 126`, e7[1]], [T`{}=`, e7[2]], [T`945`, w8]]} />
        <Chip x={1020} y={580} start={wf(scene, 7, 'choice')} color={OK} size={64}>C 945 ✓</Chip>
        <Confetti x={1550} y={700} start={wf(scene, 7, 'choice')} seed={5} />
      </Win>
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const rows: RowSpec[] = Array.from({ length: 13 }, (_, i) => ({ n: i + 1, show: -99 }));
  const e2 = sq(scene, 1, 'one one fourteen fourteen', 'from');
  const f3 = sq(scene, 2, 'fourteen fifteen nine six');
  const g3 = sq(scene, 2, 'nine fourteen fifteen', 'divide by six');
  const m4 = sq(scene, 3, 'fifteen five many');
  const tFive = wf(scene, 4, 'five times fourteen');
  const m5 = sq(scene, 4, 'fourteen seventy', 'five times');
  const m6 = sq(scene, 5, 'fifteen seventy five');
  const PX = 1180;
  return (
    <>
      <TriRows rows={rows} part={{ n: 14, k: 9, ghost: -99, solid: -99, extra: wf(scene, 1, 'fits'), fly: wf(scene, 4, 'take') }} />
      <Win from={L[1]} to={L[6]}>
        <EqSplit x={PX} y={130} size={60} parts={[[T`1 \times 1`, e2[0]], [T`{}+ \cdots`, e2[1]], [T`{}+ 14 \times 14`, e2[3]]]} />
        <EqSplit x={PX} y={240} size={66} parts={[[T`14`, f3[0]], [T`{}\times 15`, f3[1]], [T`{}\times 29`, f3[2]], [T`{}\div 6`, f3[3]]]} />
        <EqSplit x={PX} y={450} size={64} color={VIO} parts={[[T`29`, g3[0]], [T`{}= 14`, g3[1]], [T`{}+ 15`, g3[2]]]} />
        <EqSplit x={PX} y={335} size={80} parts={[[T`{}= 1015`, m4[0]]]} />
        <Chip x={PX} y={550} start={m4[1]} end={L[4]} color={VIO} soft size={56}>105 places</Chip>
        <Chip x={PX} y={660} start={m4[2]} end={L[5]} color={RED} soft size={56}>5 too many</Chip>
        <EqSplit x={PX} y={550} size={72} parts={[[T`5`, tFive], [T`{}\times 14`, m5[0]], [T`{}= 70`, m5[1]]]} />
        <EqSplit x={PX} y={660} size={66} lastColor={OK} parts={[[T`1015`, m6[0]], [T`{}- 70`, m6[1]], [T`{}= 945`, m6[2]]]} />
      </Win>
      <Win from={L[6]} to={INF}>
        <Chip x={PX} y={160} start={wf(scene, 6, 'when')} color={VIO} size={60}>When?</Chip>
        <Chip x={PX} y={300} start={wf(scene, 6, 'almost')} color={GRN} soft size={48}>last group almost full</Chip>
        <Chip x={PX} y={440} start={wf(scene, 6, 'formula')} color={VIO} soft size={52}>you know the formula</Chip>
      </Win>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const hd = (txt: string, v: string, a: number, b: number, x: number, y: number) => (
    <EqSplit x={x} y={y} size={84} color={RED} parts={[[<span key="a">{txt}</span>, a], [<Struck key="b" t={v} />, b]]} />
  );
  const tn = wf(scene, 3, 'ninety');
  const te = wf(scene, 3, 'hundred');
  const mk = (i: number) => tn + (i * (te - tn)) / 8;
  const rowsEnd = wf(scene, 3, 'places') - 2; // rows stay past line 3, so D's product can be read
  const t92 = wf(scene, 4, 'ninety', 0, 0, 1);
  return (
    <>
      <Win from={L[0]} to={rowsEnd}>
        <Card x={120} y={150} w={1680} h={150} start={L[0]} />
        {hd('A', '819', wf(scene, 0, 'choice'), wf(scene, 0, 'nineteen'), 170, 176)}
        {Array.from({ length: 9 }, (_, i) => <Tl key={i} x={420 + i * 76} y={187} w={68} mode="miss" start={wf(scene, 0, 'nine') + i * 3} />)}
        <Label x={1140} y={196} center={false} start={wf(scene, 0, 'last')} size={52} color={RED}>9 forgotten</Label>
      </Win>
      <Win from={L[1]} to={rowsEnd}>
        <Card x={120} y={320} w={1680} h={150} start={L[1]} />
        {hd('E', '1015', wf(scene, 1, 'choice'), wf(scene, 1, 'fifteen'), 170, 346)}
        {Array.from({ length: 14 }, (_, i) => <Tl key={i} x={420 + i * 74} y={357} w={70} v={14} sz={48} col={gcol(14)} start={wf(scene, 1, 'group') + i * 3} />)}
        <EqSplit x={1480} y={366} size={60} color={VIO} parts={[[W('105'), wf(scene, 1, 'hundred five', 1)], [<span key="n" style={{ color: RED }}>not 100</span>, wf(scene, 1, 'not')]]} />
      </Win>
      <Win from={L[2]} to={rowsEnd}>
        <Card x={120} y={490} w={1680} h={150} start={L[2]} />
        <Card x={120} y={660} w={1680} h={150} start={wf(scene, 2, 'choice', 0, 0, 1) - 4} />
        {hd('B', '931', wf(scene, 2, 'choice'), wf(scene, 2, 'thirty'), 170, 516)}
        {hd('D', '959', wf(scene, 2, 'choice', 0, 0, 1), wf(scene, 2, 'fifty'), 170, 686)}
        <EqSplit x={420} y={512} size={68} parts={[[T`819`, wf(scene, 2, 'uses')], [T`{}+ 8`, wf(scene, 2, 'eight')], [T`{}\times 14`, wf(scene, 2, 'fourteens')]]} />
        <EqSplit x={420} y={682} size={68} parts={[[T`819`, wf(scene, 2, 'uses', 0, 0, 1)], [T`{}+ 10`, wf(scene, 2, 'ten')], [T`{}\times 14`, wf(scene, 2, 'them')]]} />
      </Win>
      <Win from={rowsEnd} to={INF}>
        {Array.from({ length: 9 }, (_, i) => <Tl key={i} x={420 + i * 120} y={330} w={104} v={14} sz={48} col={gcol(14)} start={wf(scene, 3, 'places') + i * 2} />)}
        {Array.from({ length: 9 }, (_, i) => <Mk key={i} x={420 + i * 120 + 52} y={430} n={92 + i} start={mk(i)} pulse={i === 0 ? t92 : undefined} />)}
        <Chip x={960} y={600} center start={wf(scene, 3, 'nine places')} end={L[4]} color={VIO} soft size={60}>9 places</Chip>
      </Win>
      <Win from={L[4]} to={INF}>
        <EqSplit x={960} y={170} center size={80} parts={[[T`100`, wf(scene, 4, 'hundred')], [T`{}- 92`, wf(scene, 4, 'ninety')], [T`{}= 8`, wf(scene, 4, 'eight')]]} />
        <Chip x={960} y={600} center start={wf(scene, 4, 'skips')} color={RED} soft size={60}>8 places ✗</Chip>
        <Label x={960} y={720} start={wf(scene, 4, 'place')} size={56} color={VIO}>place 92 counts too: 9 places</Label>
      </Win>
    </>
  );
};
const Mk: React.FC<{ x: number; y: number; n: number; start: number; pulse?: number }> = ({ x, y, n, start, pulse }) => {
  const f = useCurrentFrame();
  const pl = pulse !== undefined && f >= pulse ? Math.sin(Math.PI * Math.min(1, (f - pulse) / 26)) : 0;
  return <div style={{ position: 'absolute', left: x - 60, top: y, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: '60px', color: pl > 0.05 ? RED : MET, opacity: ease(f, start, 8), transform: `scale(${1 + 0.4 * pl})` }}>{n}</div>;
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t1: number; t2: number }> = ({ w, sz, x, y, t1, t2 }) => (
  <>
    <Card x={x} y={y} w={w} h={sz * 3.6} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 24} center={false} start={t1} size={sz} w={w - 80} weight={900}>Same list.</Label>
    <Label x={x + 40} y={y + 24 + sz * 1.45} center={false} start={t2} size={sz} w={w - 80} weight={700}>What is the sum of the first 60 numbers?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={120} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={120} y={270} w={1680} sz={60} t1={wf(scene, 0, 'same')} t2={wf(scene, 0, 'what')} />
    <TileRow x0={120} y={600} k={10} st={wf(scene, 0, 'same')} dots={wf(scene, 0, 'same') + 30} flag={{ at: wf(scene, 0, 'sixty'), label: 'place 60' }} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={270} w={1240} sz={50} t1={0} t2={0} />
    <TileRow x0={60} y={540} k={10} st={-99} dots={-99} flag={{ at: -99, label: 'place 60' }} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const tAfter = wf(scene, 0, 'after');
  const tEl = wf(scene, 0, 'eleven');
  const rows: RowSpec[] = Array.from({ length: 10 }, (_, i) => ({ n: i + 1, show: tAfter + i * 3, cnt: i === 9 ? wf(scene, 0, 'fifty') : undefined }));
  const a2 = sq(scene, 1, 'squares five');
  const e3 = sq(scene, 2, 'five eleven five');
  const e3b = sq(scene, 2, 'five plus five', 'fifty five');
  const t4 = wf(scene, 3, 'forty');
  const PX = 1200;
  return (
    <>
      <TriRows rows={rows} part={{ n: 11, k: 5, ghost: tEl, solid: tEl, cut: tEl + 10 }} />
      <Label x={922} y={573} center={false} start={wf(scene, 0, 'fifty')} size={48} color={VIO}>places</Label>
      <Chip x={PX} y={200} start={wf(scene, 0, 'leaves five', 1)} end={L[1]} color={VIO} soft size={60}>5 left</Chip>
      <EqSplit x={PX} y={200} size={72} parts={[[W('10 squares:'), a2[0]], [T`385`, a2[1]]]} end={INF} />
      <EqSplit x={PX} y={320} size={72} parts={[[T`5`, e3[0]], [T`{}\times 11`, e3[1]], [T`{}= 55`, e3[2]]]} />
      <EqSplit x={PX} y={440} size={72} lastColor={OK} parts={[[T`385`, e3b[0]], [T`{}+ 55`, e3b[2]], [T`{}=`, wf(scene, 2, 'is', 0, 0, 1)], [T`440`, t4]]} />
      <Win from={L[3]} to={INF}>
        <Badge x={1500} y={720} value="440" start={L[3]} size={240} />
        <Confetti x={1500} y={720} start={L[3]} seed={9} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tBig = wf(scene, 0, 'big');
  const tLeft = wf(scene, 0, 'leftovers');
  const tPl = wf(scene, 1, 'places');
  const rows: RowSpec[] = Array.from({ length: 13 }, (_, i) => ({ n: i + 1, show: tBig + i * 3, cnt: tPl + i * 3 }));
  return (
    <>
      <TriRows rows={rows} part={{ n: 14, k: 9, ghost: tLeft, solid: tLeft }} />
      <Chip x={1200} y={250} start={wf(scene, 0, 'last full')} color={GRN} soft size={52}>last full group</Chip>
      <Chip x={1200} y={380} start={wf(scene, 0, 'add up')} color={VIO} soft size={52}>add the full groups</Chip>
      <Chip x={1200} y={510} start={tLeft} color={RED} soft size={52}>add the leftovers</Chip>
      <Chip x={1200} y={680} start={wf(scene, 1, 'count')} color={INK} size={52}>count places first</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Make up your own list!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-stop': Stop,
  'sol1-sum': Sum,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the coloured tiles 1 | 2 2 | 3 3 3 | 4 4 4 4 running off the edge. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add the', 'First', <span key="u" style={{ color: RED }}>100</span>]}>
    <div style={{ width: 640, position: 'relative', height: 200, alignSelf: 'center' }}>
      {seqOf(10).map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: i * 112 + (v - 1) * 36, top: 0, width: 100, height: 130, boxSizing: 'border-box', borderRadius: 20, background: `${gcol(v)}33`, border: `7px solid ${gcol(v)}`, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>{v}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
