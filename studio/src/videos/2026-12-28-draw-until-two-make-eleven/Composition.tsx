import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-draw-until-two-make-eleven';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e6;
const GRN = C.green;
const BAD = C.red;
const VIO = C.violet;
const AMB = C.amber;
const INK = C.ink;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which match). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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

// ---------- balls ----------
const PC = ['#3b82f6', '#f5b800', '#7b61ff', '#ec4899', '#14b8a6']; // pairs 1&10, 2&9, 3&8, 4&7, 5&6
const pairOf = (n: number) => Math.min(n, 11 - n) - 1;
const NEU = '#f1f3f9';
const NEU_B = '#9aa3b8';
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const Ball: React.FC<{ x: number; y: number; n: number | string; col?: string; co?: number; o?: number; ring?: string; s?: number; num?: string }> = ({ x, y, n, col, co = 1, o = 1, ring, s = 1, num = INK }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {ring && <circle r={61} fill={ring} fillOpacity={0.16} stroke={ring} strokeWidth={8} />}
    <circle r={48} fill={NEU} stroke={NEU_B} strokeWidth={5} />
    {col && <circle r={48} fill={`${col}33`} stroke={col} strokeWidth={7} opacity={co} />}
    <text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill={num}>{n}</text>
  </g>
);
const Ghost: React.FC<{ x: number; y: number }> = ({ x, y }) => <circle cx={x} cy={y} r={48} fill="none" stroke="#b5bccd" strokeWidth={5} strokeDasharray="9 8" />;

type Lay = { w: number; h: number; pos: Record<number, [number, number]> };
const rowsTen = [[4, 9, 1, 6, 3], [10, 5, 8, 2, 7]];
const TEN: Lay = { w: 680, h: 420, pos: Object.fromEntries(rowsTen.flatMap((r, ri) => r.map((n, ci) => [n, [80 + 130 * ci, 110 + 190 * ri] as [number, number]]))) };
const SIX: Lay = { w: 660, h: 240, pos: Object.fromEntries([1, 2, 3, 6, 5, 4].map((n, ci) => [n, [74 + 104 * ci, 120] as [number, number]])) };
const COLS6: Lay = { w: 0, h: 0, pos: { 1: [190, 350], 6: [190, 470], 2: [340, 350], 5: [340, 470], 3: [490, 350], 4: [490, 470] } };

const SX = (k: number) => 860 + 182 * k;
type Pull = { id: number; t: number; slot: number; back?: number };

const Bowl: React.FC<{
  f: number; lay: Lay; ox: number; oy: number; s?: number; pulls?: Pull[]; slots?: number; slotY?: number; slotLabels?: boolean; slotsO?: number; frame?: boolean;
  colorAt?: (id: number) => string | undefined; ring?: (id: number) => string | undefined; opacity?: (id: number) => number;
}> = ({ f, lay, ox, oy, s = 1, pulls = [], slots = 0, slotY = 300, slotLabels = true, slotsO = 1, frame = true, colorAt = () => undefined, ring, opacity = () => 1 }) => {
  const ids = Object.keys(lay.pos).map(Number);
  const dpos = (id: number): [number, number] => [ox + lay.pos[id][0] * s, oy + lay.pos[id][1] * s];
  const gone = (p: Pull) => f >= p.t && !(p.back !== undefined && f >= p.back + 10);
  return (
    <Stage>
      {frame && (
        <>
          <rect x={ox} y={oy} width={lay.w * s} height={lay.h * s} rx={44 * s} fill="#e9eefb" stroke="#9db1d6" strokeWidth={6} />
          <rect x={ox + 22 * s} y={oy + 22 * s} width={(lay.w - 44) * s} height={(lay.h - 44) * s} rx={28 * s} fill="#fff" opacity={0.5} />
        </>
      )}
      {range(slots).map((k) => (
        <g key={k} opacity={slotsO}>
          <rect x={SX(k) - 70} y={slotY - 75} width={140} height={150} rx={20} fill="#fff" opacity={0.75} stroke={C.line} strokeWidth={5} strokeDasharray="12 8" />
          {slotLabels && <text x={SX(k)} y={slotY + 130} fontFamily={NUNITO} fontWeight={700} fontSize={48} textAnchor="middle" fill={C.muted}>draw {k + 1}</text>}
        </g>
      ))}
      {ids.map((id) => {
        const p = pulls.find((q) => q.id === id);
        if (p && gone(p)) return <Ghost key={`g${id}`} x={dpos(id)[0]} y={dpos(id)[1]} />;
        return null;
      })}
      {ids.map((id) => {
        const p = pulls.find((q) => q.id === id);
        const [dx, dy] = dpos(id);
        const col = colorAt(id);
        if (!p || f < p.t) return <Ball key={id} x={dx} y={dy} n={id} col={col} o={opacity(id)} ring={ring?.(id)} />;
        const goBack = p.back !== undefined && f >= p.back;
        const pr = goBack ? 1 - ease(f, p.back!, 10) : ease(f, p.t, 10);
        if (goBack && pr <= 0) return <Ball key={id} x={dx} y={dy} n={id} col={col} />;
        return <Ball key={id} x={lerp(dx, SX(p.slot), pr)} y={lerp(dy, slotY, pr) - Math.sin(pr * Math.PI) * 70} n={id} col={col} />;
      })}
    </Stage>
  );
};

// ---------- small helpers ----------
const fu = (f: number, start: number): React.CSSProperties => fadeUp(f, start);
const win = (f: number, a: number, b = INF) => ease(f, a, 10) * (1 - ease(f, b, 8));
const TX: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties; left?: boolean }> = ({ x, y, tex, size = 60, color = C.ink, style, left }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: left ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', ...style }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  </div>
);
const TT: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; style?: React.CSSProperties; left?: boolean; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, weight = 800, style, left, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: left ? undefined : 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: weight, color, ...style }}>{children}</div>
  </div>
);
const Pill: React.FC<{ x: number; y: number; color: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const G = (t: string) => T`\textcolor{#21c45d}{${t}}`;
const R = (t: string) => T`\textcolor{#ef4343}{${t}}`;

/** Several maths parts on one baseline, each fading in at its own frame (a total shows only when said). */
type Part = [string, number];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginRight: 6, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={color} />
        </span>
      ))}
    </div>
  );
};

const NUM = ['11', '193', '248', '256', '319'];
const DEN = ['6', '63', '63', '63', '63'];
const Choices: React.FC<{ f: number; x: number; y: number; start: (i: number) => number; hotA?: number; hot63?: number }> = ({ f, x, y, start, hotA, hot63 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
    {NUM.map((n, i) => {
      const ha = hotA !== undefined && i === 0 ? ease(f, hotA, 10) : 0;
      const h63 = hot63 !== undefined && i > 0 ? ease(f, hot63, 10) : 0;
      const tex = T`\dfrac{${n}}{\textcolor{${h63 > 0.5 ? '#f59f0a' : '#333333'}}{${DEN[i]}}}`;
      const ring = ha > 0 ? `, 0 0 0 ${6 * ha}px rgba(245,159,10,${0.6 * ha})` : '';
      return (
        <div key={i} style={{ ...fu(f, start(i)), display: 'flex', alignItems: 'center', gap: 12, background: C.card, borderRadius: 18, padding: '14px 22px', boxShadow: `0 4px 14px rgba(30,40,80,0.07)${ring}` }}>
          <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={tex} size={56} />
        </div>
      );
    })}
  </div>
);

const Prompt: React.FC<{ marks: number[] }> = ({ marks }) => (
  <>
    The numbers <Mark on={marks[0]}>1 to 10</Mark> are drawn <Mark on={marks[1]}>one at a time, at random</Mark>, <Mark on={marks[2]}>without putting any back</Mark>, until two of the numbers drawn so far{' '}
    <Mark on={marks[3]}>add up to 11</Mark>. What is the <Mark on={marks[4]}>expected number</Mark> of draws?
  </>
);
const QCard: React.FC<{ f: number; x: number; y: number; w: number; marks: number[] }> = ({ f, x, y, w, marks }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, 0) }}>
    <Prompt marks={marks} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = wf(scene, 0, 'two');
  const t9 = wf(scene, 0, 'different');
  const tNo = wf(scene, 0, 'they');
  const tOne = wf(scene, 0, 'one time');
  return (
    <>
      <Bowl f={f} lay={TEN} ox={80} oy={200} pulls={[{ id: 4, t: t4, slot: 0 }, { id: 9, t: t9, slot: 1 }]} slots={2} slotLabels={false} />
      <Eq x={890} y={430} parts={[[T`4+9=13`, tNo]]} size={64} />
      <Pill x={890} y={560} color={BAD} style={{ opacity: ease(f, tNo + 10, 10) }}>not 11</Pill>
      <div style={{ position: 'absolute', left: 1310, top: 215, width: 500, textAlign: 'center', ...fu(f, tOne) }}>
        <div style={{ background: C.card, borderRadius: 30, padding: '16px 24px 22px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: VIO }}>add up to 11</div>
          <div style={{ marginTop: 28 }}>
            <Tex tex={T`\dfrac{1}{9}`} size={130} color={C.ink} />
          </div>
        </div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [wf(scene, 0, 'one to ten'), wf(scene, 0, 'one at a time'), wf(scene, 1, 'none go back'), wf(scene, 1, 'add up to eleven'), wf(scene, 2, 'expected number')];
  return (
    <>
      <QCard f={f} x={80} y={130} w={1760} marks={marks} />
      <Bowl f={f} lay={TEN} ox={80} oy={400} s={0.8} />
      <TT x={700} y={500} left color={C.ink} style={{ opacity: ease(f, marks[0], 12) }}>ten balls, numbered 1 to 10</TT>
      <Choices f={f} x={680} y={664} start={(i) => 2 + i * 2} hotA={wf(scene, 3, 'choice a')} hot63={wf(scene, 3, 'sixty-three')} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tBack = at(scene, 3, 0);
  const [t3, t5, t8] = [wf(scene, 1, 'three'), wf(scene, 1, 'five'), wf(scene, 1, 'eight')];
  const tStop = wf(scene, 1, 'stop');
  const tEq = wf(scene, 1, 'add up to eleven');
  const tDraws = wf(scene, 1, 'took three draws', 1);
  const tPulse = wf(scene, 2, 'numbers');
  const tNot = wf(scene, 2, 'come out in a row');
  const tAvg = wf(scene, 3, 'average');
  const SY = 505;
  const r1 = 1 - ease(f, tBack, 8);
  const pulse = f >= tPulse && f < tPulse + 30 ? Math.sin((Math.PI * (f - tPulse)) / 30) : 0;
  const marks = [10, 14, 18, 22, 26];
  return (
    <>
      <QCard f={f} x={80} y={130} w={1760} marks={marks} />
      <Bowl f={f} lay={TEN} ox={80} oy={400} s={0.8} slots={f >= tBack ? 0 : 3} slotY={SY}
        pulls={[{ id: 3, t: t3, slot: 0, back: tBack }, { id: 5, t: t5, slot: 1, back: tBack }, { id: 8, t: t8, slot: 2, back: tBack }]} />
      <Stage>
        <g opacity={ease(f, tStop, 12) * r1}>
          <path d={`M ${SX(0)} ${SY - 85} Q ${SX(1)} ${SY - 155} ${SX(2)} ${SY - 85}`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        </g>
        {pulse > 0 && <circle cx={SX(1)} cy={SY} r={58 + 10 * pulse} fill="none" stroke={AMB} strokeWidth={8} opacity={r1} />}
      </Stage>
      <Eq x={1400} y={385} parts={[[T`3+8=11`, tEq]]} size={64} end={tBack} />
      <Pill x={1400} y={468} color={BAD} style={{ opacity: ease(f, tStop, 10) * r1 }}>STOP</Pill>
      <TT x={1630} y={468} left size={52} color={INK} style={{ opacity: ease(f, tDraws, 10) * r1 }}>3 draws</TT>
      <TT x={1400} y={542} left size={52} color={VIO} weight={900} style={{ opacity: win(f, tNot, tBack) }}>not in a row,</TT>
      <TT x={1400} y={594} left size={52} color={VIO} weight={900} style={{ opacity: win(f, tNot + 10, tBack) }}>still counts</TT>
      <TT x={1250} y={540} size={52} color={INK} style={{ opacity: ease(f, tAvg, 12) }}>expected = average over many tries</TT>
      <Choices f={f} x={680} y={664} start={() => 0} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard f={f} x={80} y={130} w={1180} marks={[4, 6, 8, 10, 12]} />
      <Bowl f={f} lay={TEN} ox={80} oy={470} s={0.8} />
      <Countdown scene={scene} seconds={5} x={1560} y={410} tick={TICK} />
      <Choices f={f} x={680} y={664} start={(i) => 6 + i * 4} />
    </>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tLit = wf(scene, 0, 'for three');
  const tArc = wf(scene, 0, 'it\'s eight');
  const tSplit = wf(scene, 1, 'split');
  const tFive = wf(scene, 1, 'five pairs');
  const tBoth = wf(scene, 1, 'both numbers');
  const tNever = wf(scene, 2, 'never');
  const t2 = wf(scene, 2, 'least two', 1);
  const tLeast = wf(scene, 2, 'least');
  const tSix = wf(scene, 2, 'more than six', 2);
  const L3 = at(scene, 3, 0);
  const tQ = wf(scene, 3, 'from');
  const tPair5 = wf(scene, 3, 'five pairs');
  const bpos = (n: number): [number, number] => [80 + TEN.pos[n][0], 200 + TEN.pos[n][1]];
  const cpos = (n: number): [number, number] => [140 + 140 * pairOf(n), n <= 5 ? 350 : 470];
  const ORDER = [3, 10, 5, 2, 7];
  const dropT = (k: number) => L3 + 6 + k * 8;
  const arcP = ease(f, tArc, 16);
  const [x3, y3] = bpos(3);
  const [x8, y8] = bpos(8);
  const d = Math.hypot(x8 - x3, y8 - y3);
  const ux = (x8 - x3) / d;
  const uy = (y8 - y3) / d;
  const ax = x3 + ux * 56;
  const ay = y3 + uy * 56;
  const bx = x8 - ux * 56;
  const by = y8 - uy * 56;
  // range bar 2..6
  const x0 = 1040;
  const unit = 175;
  const BY = 470;
  const rx = (v: number) => x0 + (v - 2) * unit;
  const bp = Math.max(0, Math.min(1, (f - tNever) / Math.max(1, tSix - tNever)));
  const barO = ease(f, t2 - 4, 8) * (1 - ease(f, L3, 8));
  return (
    <>
      <Stage>
        <rect x={80} y={200} width={680} height={420} rx={44} fill="#e9eefb" stroke="#9db1d6" strokeWidth={6} opacity={1 - ease(f, tSplit, 12)} />
        {range(5).map((k) => (
          <rect key={k} x={140 + 140 * k - 66} y={285} width={132} height={250} rx={30} fill={`${PC[k]}22`} stroke={PC[k]} strokeWidth={5} opacity={ease(f, tSplit + 10 + k * 3, 14)} />
        ))}
        <g opacity={arcP * (1 - ease(f, tSplit, 8))}>
          <line x1={ax} y1={ay} x2={lerp(ax, bx, arcP)} y2={lerp(ay, by, arcP)} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        </g>
        {/* slots for the six draws */}
        {range(6).map((k) => (
          <g key={k} opacity={ease(f, L3 + 2, 8)}>
            <rect x={SX(k) - 70} y={330 - 75} width={140} height={150} rx={20} fill="#fff" opacity={0.75} stroke={C.line} strokeWidth={5} strokeDasharray="12 8" />
            <text x={SX(k)} y={330 + 130} fontFamily={NUNITO} fontWeight={700} fontSize={48} textAnchor="middle" fill={C.muted}>draw {k + 1}</text>
          </g>
        ))}
        {range(10).map((i) => {
          const n = i + 1;
          const p = ease(f, tSplit + (n % 5) * 3, 24);
          const [px0, py0] = bpos(n);
          const [px1, py1] = cpos(n);
          const lit = n === 3 || n === 8 ? ease(f, tLit, 10) : 0;
          const co = Math.max(lit, p);
          const k = ORDER.indexOf(n);
          const dp = k >= 0 ? ease(f, dropT(k), 12) : 0;
          const bx0 = lerp(px0, px1, p);
          const by0 = lerp(py0, py1, p);
          const ghost = k >= 0 && dp > 0;
          const x = ghost ? lerp(bx0, SX(k), dp) : bx0;
          const y = ghost ? lerp(by0, 330, dp) - Math.sin(dp * Math.PI) * 70 : by0;
          return (
            <g key={n}>
              {ghost && <Ghost x={bx0} y={by0} />}
              <Ball x={x} y={y} n={n} col={PC[pairOf(n)]} co={co} />
            </g>
          );
        })}
        {/* range bar */}
        <g opacity={barO}>
          <line x1={rx(2)} y1={BY} x2={lerp(rx(2), rx(6), bp)} y2={BY} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          {[2, 3, 4, 5, 6].map((v) => (
            <g key={v} opacity={v === 2 || bp >= (v - 2) / 4 ? 1 : 0}>
              <line x1={rx(v)} y1={BY - 22} x2={rx(v)} y2={BY + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />
              <text x={rx(v)} y={BY + 84} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" fill={INK}>{v}</text>
            </g>
          ))}
        </g>
        <g opacity={ease(f, tQ, 10)}>
          <circle cx={SX(5)} cy={330} r={48} fill="#fff" stroke={AMB} strokeWidth={8} strokeDasharray="10 8" />
          <text x={SX(5)} y={333} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" fill={AMB}>?</text>
        </g>
      </Stage>
      <Eq x={900} y={290} parts={[[T`3+8=11`, tArc]]} size={72} end={at(scene, 2, 0)} />
      <TT x={1520} y={210} size={80} color={VIO} weight={900} style={{ opacity: win(f, tFive, L3) }}>5 pairs</TT>
      <TT x={420} y={555} size={48} color={BAD} weight={900} style={{ opacity: ease(f, tBoth, 10) * (1 - ease(f, L3, 8)) }}>both out = stop</TT>
      <TT x={rx(2)} y={350} size={52} color={INK} style={{ opacity: ease(f, tLeast, 10) * (1 - ease(f, L3, 8)) }}>at least 2</TT>
      <TT x={rx(6) - 40} y={350} size={52} color={INK} style={{ opacity: ease(f, tSix, 10) * (1 - ease(f, L3, 8)) }}>at most 6</TT>
      <TT x={1360} y={600} size={56} color={VIO} weight={900} style={{ opacity: ease(f, tPair5, 12) }}>5 pairs, 6 numbers</TT>
    </>
  );
};

const SAFE_ORDER = [3, 10, 5, 2, 7];
const SolSafe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'first draw');
  const tOne = wf(scene, 0, 'always');
  const tPill = wf(scene, 0, 'safe means');
  const cues = [
    null,
    { c: sq(scene, 1, 'nine one safe'), fr: wf(scene, 1, 'eight over nine'), tex: T`\dfrac{8}{9}`, info: [9, 1, 8] },
    { c: sq(scene, 2, 'eight two six'), fr: wf(scene, 2, 'six over eight'), tex: T`\dfrac{6}{8}`, info: [8, 2, 6] },
    { c: sq(scene, 3, 'seven three four'), fr: wf(scene, 3, 'four over seven'), tex: T`\dfrac{4}{7}`, info: [7, 3, 4] },
    { c: sq(scene, 4, 'six four two'), fr: wf(scene, 4, 'two over six'), tex: T`\dfrac{2}{6}`, info: [6, 4, 2] },
    { c: sq(scene, 5, 'five all'), fr: wf(scene, 5, 'always'), tex: '0', info: [5, 5, 0] },
  ];
  const drop = (i: number) => lineEnd(scene, i) - 8;
  const pulls: Pull[] = SAFE_ORDER.map((id, k) => ({ id, t: k === 0 ? t0 : drop(k), slot: k }));
  const win_ = (i: number) => [cues[i]!.c[1], i < 5 ? drop(i) : INF] as const;
  const state = [5, 4, 3, 2, 1].find((i) => f >= win_(i)[0] && f < win_(i)[1]) ?? 0;
  const ring = (id: number) => {
    if (!state) return undefined;
    const c = cues[state]!;
    const partner = SAFE_ORDER.slice(0, state).map((x) => 11 - x).includes(id);
    if (partner) return BAD;
    return state < 5 && f >= c.c[2] ? GRN : undefined;
  };
  const line = [5, 4, 3, 2, 1].find((i) => f >= cues[i]!.c[0]) ?? 0;
  const under: { tex: string; at: number; col: string }[] = [
    { tex: '1', at: tOne, col: GRN },
    ...[1, 2, 3, 4, 5].map((i) => ({ tex: cues[i]!.tex, at: cues[i]!.fr, col: i === 5 ? BAD : GRN })),
  ];
  return (
    <>
      <Bowl f={f} lay={TEN} ox={80} oy={200} pulls={pulls} slots={6} slotY={300} colorAt={(id) => PC[pairOf(id)]} ring={ring} />
      <Pill x={960} y={126} color={VIO} style={{ opacity: win(f, tPill, at(scene, 1, 0)) }}>safe = no pair complete yet</Pill>
      {under.map((u, k) => (
        <div key={k} style={{ position: 'absolute', left: SX(k) - 80, top: 455, width: 160, textAlign: 'center', ...fu(f, u.at) }}>
          <Tex tex={u.tex} size={62} color={u.col} />
        </div>
      ))}
      <TT x={1360} y={620} size={52} color={C.muted} style={{ opacity: ease(f, cues[1]!.fr, 12) }}>chance this draw is safe</TT>
      {line > 0 && (
        <div style={{ position: 'absolute', left: 1360, top: 700, transform: 'translateX(-50%)', display: 'flex', gap: 24, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900 }}>
          <span style={{ opacity: ease(f, cues[line]!.c[0], 8), color: INK }}>{cues[line]!.info[0]} left</span>
          <span style={{ opacity: ease(f, cues[line]!.c[1], 8), color: BAD }}>{cues[line]!.info[1]} {cues[line]!.info[1] === 1 ? 'partner' : 'partners'}</span>
          {line < 5 && <span style={{ opacity: ease(f, cues[line]!.c[2], 8), color: GRN }}>{cues[line]!.info[2]} safe</span>}
        </div>
      )}
      <div style={{ position: 'absolute', left: 90, top: 650, display: 'flex', gap: 34, fontSize: 48, fontWeight: 800, opacity: ease(f, tPill, 12) }}>
        <span><span style={{ color: GRN }}>●</span> safe</span>
        <span><span style={{ color: BAD }}>●</span> partner</span>
      </div>
    </>
  );
};

const SolStop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSafe = wf(scene, 0, 'stay safe');
  const rs = sq(scene, 5, 'seven fourteen eighteen sixteen eight');
  const rows: { x: number; y: number; lab: string; parts: Part[]; res?: string }[] = (() => {
    const a = sq(scene, 2, 'eight two two');
    const b = sq(scene, 3, 'eight six three two');
    const c = wf(scene, 4, 'fifth draw');
    const e = wf(scene, 4, 'sixth');
    const p5 = wf(scene, 4, 'sixteen');
    const p6 = wf(scene, 4, 'eight over sixty-three');
    return [
      { x: 110, y: 150, lab: 'draw 2', parts: [[R(T`\dfrac{1}{9}`), wf(scene, 1, 'one over nine')]], res: T`\dfrac{7}{63}` },
      { x: 110, y: 330, lab: 'draw 3', parts: [[G(T`\dfrac{8}{9}`), a[0]], [T`\times${R(T`\dfrac{2}{8}`)}`, a[1]], [T`=\dfrac{2}{9}`, a[2]]], res: T`\dfrac{14}{63}` },
      { x: 110, y: 510, lab: 'draw 4', parts: [[G(T`\dfrac{8}{9}`), b[0]], [T`\times${G(T`\dfrac{6}{8}`)}`, b[1]], [T`\times${R(T`\dfrac{3}{7}`)}`, b[2]], [T`=\dfrac{2}{7}`, b[3]]], res: T`\dfrac{18}{63}` },
      { x: 980, y: 330, lab: 'draw 5', parts: [[G(T`\dfrac{8}{9}`), c], [T`\times${G(T`\dfrac{6}{8}`)}`, c + 6], [T`\times${G(T`\dfrac{4}{7}`)}`, c + 12], [T`\times${R(T`\dfrac{4}{6}`)}`, c + 18], [f >= rs[3] ? T`=\textcolor{#7b61ff}{\dfrac{16}{63}}` : T`=\dfrac{16}{63}`, p5]] },
      { x: 980, y: 510, lab: 'draw 6', parts: [[G(T`\dfrac{8}{9}`), e], [T`\times${G(T`\dfrac{6}{8}`)}`, e + 6], [T`\times${G(T`\dfrac{4}{7}`)}`, e + 12], [T`\times${G(T`\dfrac{2}{6}`)}`, e + 18], [T`\times${R('1')}`, e + 24], [f >= rs[4] ? T`=\textcolor{#7b61ff}{\dfrac{8}{63}}` : T`=\dfrac{8}{63}`, p6]] },
    ];
  })();
  return (
    <>
      <div style={{ position: 'absolute', left: 980, top: 150, display: 'flex', alignItems: 'center', gap: 20, ...fu(f, tSafe) }}>
        <span style={{ fontSize: 52, fontWeight: 900, color: GRN }}>safe</span>
        <Tex tex={T`1,\ \dfrac{8}{9},\ \dfrac{6}{8},\ \dfrac{4}{7},\ \dfrac{2}{6},\ 0`} size={56} color={GRN} />
      </div>
      {rows.map((r, i) => (
        <div key={i}>
          <TT x={r.x} y={r.y + 42} left size={52} color={INK} style={{ opacity: ease(f, r.parts[0][1], 10) }}>{r.lab}</TT>
          <Eq x={r.x + 200} y={r.y} parts={r.parts} size={56} />
          {r.res && <TX x={740} y={r.y} left tex={T`\to\ ${r.res}`} size={56} color={VIO} style={{ opacity: ease(f, rs[i], 10) }} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 550, top: 725, display: 'flex', alignItems: 'center', gap: 20, ...fu(f, wf(scene, 5, 'add to sixty-three')) }}>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        <Tex tex={T`7+14+18+16+8=63`} size={56} />
      </div>
    </>
  );
};

const SolAvg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = (txt: string, i: number, y: number, bold = false) => (
    <div key={`${y}${i}`} style={{ position: 'absolute', left: 560 + i * 150, top: y, width: 150, textAlign: 'center', fontSize: 62, fontWeight: bold ? 900 : 800, color: bold ? VIO : C.ink }}>{txt}</div>
  );
  const a = sq(scene, 1, 'seven fourteen eighteen');
  const b = [wf(scene, 2, 'sixteen'), wf(scene, 2, 'six times eight', 2)];
  const c = [wf(scene, 3, 'fourteen'), wf(scene, 3, 'forty-two'), wf(scene, 3, 'seventy-two'), wf(scene, 3, 'eighty'), wf(scene, 3, 'forty-eight'), wf(scene, 3, 'two hundred fifty-six')];
  const tOver = wf(scene, 4, 'two hundred fifty-six');
  const tJust = wf(scene, 4, 'just over four');
  return (
    <>
      <div style={{ opacity: ease(f, 6, 14) }}>
        <TT x={110} y={150} left size={52} color={C.muted}>draws</TT>
        <TT x={110} y={245} left size={52} color={C.muted}>out of 63</TT>
        {['2', '3', '4', '5', '6'].map((v, i) => cell(v, i, 142))}
        {['7', '14', '18', '16', '8'].map((v, i) => cell(v, i, 237, true))}
        <div style={{ position: 'absolute', left: 90, top: 225, width: 1230, height: 5, background: C.line }} />
      </div>
      <Eq x={960} y={380} center size={60} parts={[[T`2\times7`, a[0]], [T`{}+3\times14`, a[1]], [T`{}+4\times18`, a[2]], [T`{}+5\times16`, b[0]], [T`{}+6\times8`, b[1]]]} />
      <Eq x={960} y={510} center size={60} parts={[[T`14`, c[0]], [T`{}+42`, c[1]], [T`{}+72`, c[2]], [T`{}+80`, c[3]], [T`{}+48`, c[4]], [T`{}=256`, c[5]]]} color={C.ink} />
      <TX x={820} y={650} tex={T`\text{average}=\dfrac{256}{63}`} size={66} style={fu(f, tOver)} />
      <TT x={1255} y={695} size={52} color={C.muted} style={{ opacity: ease(f, tJust, 12) }}>just over 4</TT>
      <Answer x={1600} y={620} value="D" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = [63, 63, 56, 42, 24, 8];
  const bx = (k: number) => 740 + k * 188;
  const t1 = wf(scene, 2, 'first draw');
  const t2 = wf(scene, 2, 'second draw');
  const t3 = wf(scene, 2, 'so on');
  const barStart = (k: number) => (k === 0 ? t1 : k === 1 ? t2 : t3 + (k - 2) * 7);
  const reached = vals.reduce((acc, v, k) => (f >= barStart(k) ? v : acc), 0);
  const unit = 270 / 63;
  const BASE = 590;
  const L3 = at(scene, 3, 0);
  const tAvg = wf(scene, 3, 'average');
  const tCh = wf(scene, 3, 'chance');
  const tHap = wf(scene, 3, 'happens');
  const tBrace = wf(scene, 2, 'every draw made');
  return (
    <>
      <Pill x={130} y={140} color={VIO} style={{ opacity: ease(f, wf(scene, 0, 'no weights'), 12) }}>no weights</Pill>
      <div style={{ opacity: ease(f, wf(scene, 1, 'sixty-three'), 14) }}>
        <TT x={355} y={235} size={56} color={INK}>63 tries</TT>
        <Stage>
          {range(63).map((i) => (
            <circle key={i} cx={150 + (i % 9) * 50} cy={330 + Math.floor(i / 9) * 50} r={17} fill={i < reached ? GRN : '#d5d9e4'} opacity={i < reached ? 1 : 0.8} />
          ))}
        </Stage>
      </div>
      <TT x={1270} y={135} size={48} color={INK} style={{ opacity: ease(f, wf(scene, 2, 'count'), 12) }}>tries that reach each draw</TT>
      <Stage>
        {vals.map((v, k) => {
          const p = ease(f, barStart(k), 14);
          return <rect key={k} x={bx(k)} y={BASE - v * unit * p} width={120} height={v * unit * p} rx={12} fill={k === 5 ? VIO : GRN} opacity={0.9} />;
        })}
        <line x1={700} y1={BASE} x2={1820} y2={BASE} stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={ease(f, t1 - 8, 10)} />
        <g opacity={ease(f, tBrace, 12) * (1 - ease(f, L3, 8))}>
          <path d={`M ${bx(0)} 690 Q ${bx(0)} 715 ${bx(0) + 40} 715 L ${bx(5) + 80} 715 Q ${bx(5) + 120} 715 ${bx(5) + 120} 690`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        </g>
      </Stage>
      {vals.map((v, k) => (
        <div key={k}>
          <TT x={bx(k) + 60} y={BASE - v * unit - 66} size={54} color={INK} style={{ opacity: ease(f, barStart(k) + 8, 10) }}>{v}</TT>
          <TT x={bx(k) + 60} y={BASE + 14} size={48} color={C.muted} style={{ opacity: ease(f, barStart(k), 10) }}>draw {k + 1}</TT>
          {k > 1 && <TT x={bx(k) + 60} y={BASE - v * unit - 120} size={48} color={BAD} style={{ opacity: ease(f, barStart(k) + 8, 10) }}>−{vals[k - 1] - v}</TT>}
        </div>
      ))}
      <TT x={1590} y={215} size={48} color={BAD} style={{ opacity: ease(f, t3 + 8, 10) }}>red = just stopped</TT>
      <TT x={1270} y={730} size={52} color={INK} style={{ opacity: win(f, tBrace, L3) }}>every draw made</TT>
      <TT x={960} y={675} size={48} color={C.muted} style={{ opacity: ease(f, tHap, 12) }}>P(k) = chance that draw k happens</TT>
      <Eq x={960} y={742} center size={56} parts={[[T`\text{average}=`, tAvg], ...[1, 2, 3, 4, 5, 6].map((k, i): Part => [T`${i ? '+' : ''}P(${k})`, tCh + i * 6])]} />
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const safe = [T`1`, T`\dfrac{8}{9}`, T`\dfrac{6}{8}`, T`\dfrac{4}{7}`, T`\dfrac{2}{6}`];
  const cx = (k: number) => 560 + k * 200;
  const L = (i: number) => at(scene, i, 0);
  const l1 = wf(scene, 1, 'eight over nine');
  const l2 = sq(scene, 2, 'eight six two');
  const l2b = wf(scene, 2, 'two over three');
  const l3 = sq(scene, 3, 'times four eight');
  const l3b = sq(scene, 3, 'eight twenty one times two eight');
  const t821 = wf(scene, 3, 'eight over twenty-one');
  const t863 = wf(scene, 3, 'eight over sixty-three');
  const t4seven = wf(scene, 3, 'four over seven');
  const t2six = wf(scene, 3, 'two over six');
  const rings: [number, number, number][] = [[1, l1, L(2)], [1, l2[0], L(3)], [2, l2[1], L(3)], [3, t4seven, L(4)], [4, t2six, L(4)]];
  const ringAt = (k: number) => rings.reduce((best, [kk, a, b]) => (kk === k ? Math.max(best, ease(f, a, 8) * (1 - ease(f, b, 8))) : best), 0);
  const d63 = [wf(scene, 4, 'sixty-three', 0, 0, 1), wf(scene, 4, 'sixty-three', 0, 0, 2), wf(scene, 4, 'fifty-six'), wf(scene, 4, 'forty-two'), wf(scene, 4, 'twenty-four'), wf(scene, 4, 'eight')];
  const tTot = wf(scene, 5, 'two hundred fifty-six');
  const tSame = wf(scene, 5, 'same answer');
  const tChime = lineEnd(scene, 5);
  const fl = ease(f, tTot, 8) * (1 - ease(f, tTot + 14, 10));
  const prodO = 1 - ease(f, L(4), 8);
  return (
    <>
      <TT x={110} y={165} left size={48} color={C.muted}>safe chances</TT>
      <div style={{ opacity: ease(f, 6, 12) }}>
        {safe.map((t, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx(k) - 80, top: 101, width: 160, height: 172, borderRadius: 26, border: `6px solid ${AMB}`, opacity: ringAt(k), boxSizing: 'border-box' }} />
            <TX x={cx(k)} y={k === 0 ? 146 : 115} tex={t} size={56} color={GRN} />
          </div>
        ))}
      </div>
      <Eq x={960} y={290} center size={56} parts={[[T`1`, wf(scene, 0, 'first')], [T`{}+1`, wf(scene, 0, 'second')], [T`{}+\dfrac{8}{9}`, l1], [T`{}+\dfrac{2}{3}`, l2b], [T`{}+\dfrac{8}{21}`, t821], [T`{}+\dfrac{8}{63}`, t863]]} />
      <div style={{ opacity: prodO }}>
        <Eq x={330} y={470} size={56} parts={[[T`\dfrac{8}{9}`, l2[0]], [T`\times\dfrac{6}{8}`, l2[1]], [T`=\dfrac{2}{3}`, l2b]]} />
        <Eq x={1060} y={470} size={56} parts={[[T`\dfrac{2}{3}`, l3[0]], [T`\times\dfrac{4}{7}`, l3[1]], [T`=\dfrac{8}{21}`, t821]]} />
        <Eq x={700} y={640} size={56} parts={[[T`\dfrac{8}{21}`, l3b[3]], [T`\times\dfrac{2}{6}`, l3b[4]], [T`=\dfrac{8}{63}`, t863]]} />
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1 + 0.05 * fl})` }}>
        <Eq x={960} y={480} center size={56} parts={[
          [T`\dfrac{63}{63}`, d63[0]], [T`{}+\dfrac{63}{63}`, d63[1]], [T`{}+\dfrac{56}{63}`, d63[2]], [T`{}+\dfrac{42}{63}`, d63[3]], [T`{}+\dfrac{24}{63}`, d63[4]], [T`{}+\dfrac{8}{63}`, d63[5]], [T`{}=\dfrac{256}{63}`, tTot]]} />
      </div>
      <div style={{ position: 'absolute', left: 500, top: 650, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, ...fu(f, tSame) }}>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Same answer: choice D!
      </div>
      <Sequence from={tChime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.22} /></Sequence>
      <div style={{ position: 'absolute', left: 300, top: 745, background: VIO, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 6, 'stopping chances'), 12) }}>
        messy stops? add the chances of keeping going
      </div>
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; letter: string; f: number; start: number; children?: React.ReactNode }> = ({ x, y, w, h, letter, f, start, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `5px solid ${BAD}`, borderRadius: 26, boxShadow: '0 6px 20px rgba(239,67,67,0.12)', ...fu(f, start) }}>
    <div style={{ position: 'absolute', left: 22, top: 22, width: 72, height: 72, borderRadius: '50%', background: BAD, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const aO = 1 - ease(f, L(3), 8);
  const BY = 318;
  const rx = (v: number) => 300 + (v - 2) * 300;
  const mx = rx(2) - 52;
  const tA = wf(scene, 0, 'choice a');
  const tImp = wf(scene, 0, 'impossible');
  const tCol = wf(scene, 1, 'each pair');
  const tTwo = wf(scene, 1, 'two numbers');
  const l2 = {
    pairs: wf(scene, 2, 'two pairs out of five'),
    ten: wf(scene, 2, 'ten ways'),
    two: wf(scene, 2, 'two numbers from each'),
    forty: wf(scene, 2, 'forty'),
    safeSets: wf(scene, 2, 'safe sets'),
    not: wf(scene, 2, 'not ten'),
  };
  const e = [wf(scene, 3, 'choice e'), wf(scene, 3, 'exactly'), wf(scene, 3, 'more'), wf(scene, 3, 'last draw'), wf(scene, 3, 'twice')];
  const b = [wf(scene, 4, 'choice b'), wf(scene, 4, 'exactly'), wf(scene, 4, 'less'), wf(scene, 4, 'first draw')];
  const c = [wf(scene, 5, 'choice c'), wf(scene, 5, 'short'), wf(scene, 5, 'eight over sixty-three'), wf(scene, 5, 'sixth')];
  const SUM_B = T`\cancel{1}+1+\dfrac{8}{9}+\dfrac{2}{3}+\dfrac{8}{21}+\dfrac{8}{63}`;
  const SUM_C = T`1+1+\dfrac{8}{9}+\dfrac{2}{3}+\dfrac{8}{21}+\cancel{\dfrac{8}{63}}`;
  const X = (cx: number, cy: number, r = 30) => (
    <g stroke={BAD} strokeWidth={9} strokeLinecap="round"><line x1={cx - r} y1={cy - r} x2={cx + r} y2={cy + r} /><line x1={cx + r} y1={cy - r} x2={cx - r} y2={cy + r} /></g>
  );
  return (
    <>
      <div style={{ opacity: aO }}>
        <Stage>
          <g opacity={ease(f, 4, 12)}>
            <line x1={rx(2)} y1={BY} x2={rx(6)} y2={BY} stroke={INK} strokeWidth={12} strokeLinecap="round" />
            {[2, 3, 4, 5, 6].map((v) => (
              <g key={v}>
                <line x1={rx(v)} y1={BY - 22} x2={rx(v)} y2={BY + 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />
                <text x={rx(v)} y={BY + 84} fontFamily={NUNITO} fontWeight={900} fontSize={56} textAnchor="middle" fill={INK}>{v}</text>
              </g>
            ))}
          </g>
          <g opacity={ease(f, tA, 10)}>
            <rect x={110} y={BY - 52} width={rx(2) - 110 - 10} height={104} rx={14} fill={BAD} opacity={0.14} />
            <circle cx={mx} cy={BY} r={18} fill={BAD} />
          </g>
          <g opacity={ease(f, tImp, 12)}>{X(mx, BY, 30)}</g>
        </Stage>
        <TX x={mx} y={125} tex={T`\dfrac{11}{6}`} size={56} color={BAD} style={{ opacity: ease(f, tA, 10) }} />
        <Card x={90} y={438} w={860} h={205} letter="A" f={f} start={tA}>
          <TX x={130} y={20} left tex={T`\dfrac{11}{6}<2`} size={64} color={BAD} />
          <TT x={470} y={64} left size={52} color={BAD} style={{ opacity: ease(f, tImp, 10) }}>impossible</TT>
        </Card>
        {/* L1: one pair column */}
        <div style={{ opacity: win(f, tCol, L(2)) }}>
          <Stage>
            <rect x={1020} y={470} width={200} height={260} rx={30} fill={`${PC[2]}22`} stroke={PC[2]} strokeWidth={5} />
            <Ball x={1120} y={550} n={3} col={PC[2]} />
            <Ball x={1120} y={655} n={8} col={PC[2]} />
          </Stage>
        </div>
        <TT x={1250} y={535} left size={52} color={INK} style={{ opacity: win(f, tTwo, L(2)) }}>2 numbers</TT>
        <TT x={1250} y={595} left size={52} color={INK} style={{ opacity: win(f, tTwo, L(2)) }}>to pick from</TT>
        {/* L2: counting */}
        <TT x={110} y={662} left size={52} color={INK} style={{ opacity: ease(f, l2.pairs, 10) }}>2 of 5 pairs: 10 ways</TT>
        <Eq x={110} y={730} parts={[[T`10`, l2.ten], [T`\times2\times2`, l2.two], [T`=40`, l2.forty]]} size={64} color={GRN} />
        <TT x={640} y={744} left size={52} color={GRN} weight={900} style={{ opacity: ease(f, l2.safeSets, 10) }}>safe sets</TT>
        <TX x={1060} y={470} left tex={T`\dfrac{40}{45}=\dfrac{8}{9}`} size={64} color={GRN} style={{ opacity: ease(f, l2.forty, 10) }} />
        <TX x={1500} y={470} left tex={T`\dfrac{10}{45}`} size={64} color={BAD} style={{ opacity: ease(f, l2.not, 10) }} />
        <div style={{ opacity: ease(f, l2.not + 6, 10) }}><Stage>{X(1690, 545, 28)}</Stage></div>
        <TT x={1060} y={660} left size={48} color={C.muted} style={{ opacity: ease(f, l2.forty, 10) }}>45 = all sets of 2 numbers</TT>
      </div>
      {/* E */}
      <Card x={90} y={136} w={1740} h={215} letter="E" f={f} start={e[0]}>
        <Eq x={140} y={30} parts={[[T`\dfrac{319}{63}`, e[0]], [T`=\dfrac{256}{63}`, e[1]], [T`+1`, e[2]]]} size={60} />
        <TT x={760} y={78} left size={48} color={C.muted} style={{ opacity: ease(f, e[3], 10) }}>last draw</TT>
        <TT x={1250} y={78} left size={48} color={BAD} style={{ opacity: ease(f, e[4], 10) }}>already counted</TT>
      </Card>
      <Stage>
        <g opacity={ease(f, e[3], 10)}><Ball x={1150} y={243} n={8} col={PC[2]} s={0.8} /></g>
        <g opacity={ease(f, e[4], 10)}>
          <g transform="translate(1270 243) scale(0.8)"><circle r={48} fill="none" stroke="#b5bccd" strokeWidth={5} strokeDasharray="9 8" /><text y={3} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" fill="#b5bccd">8</text></g>
          {X(1270, 243, 28)}
        </g>
      </Stage>
      <Card x={90} y={366} w={1740} h={215} letter="B" f={f} start={b[0]}>
        <Eq x={140} y={30} parts={[[T`\dfrac{193}{63}`, b[0]], [T`=\dfrac{256}{63}`, b[1]], [T`-1`, b[2]]]} size={60} />
        <TX x={880} y={34} left tex={SUM_B} size={56} style={{ opacity: ease(f, b[3], 10) }} />
      </Card>
      <Card x={90} y={596} w={1740} h={215} letter="C" f={f} start={c[0]}>
        <Eq x={140} y={30} parts={[[T`\dfrac{248}{63}`, c[0]], [T`=\dfrac{256}{63}`, c[1]], [T`-\dfrac{8}{63}`, c[2]]]} size={60} />
        <TX x={880} y={34} left tex={SUM_C} size={56} style={{ opacity: ease(f, c[3], 10) }} />
      </Card>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSix = wf(scene, 0, 'one to six');
  const tExp = wf(scene, 1, 'expected number');
  const tAdd = wf(scene, 1, 'add up to seven');
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 140, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fu(f, 6) }}>
        The numbers <Mark on={tSix}>1 to 6</Mark> are drawn one at a time, none go back, until two of them <Mark on={tAdd}>add up to 7</Mark>. What is the <Mark on={tExp}>expected number</Mark> of draws?
      </div>
      <Bowl f={f} lay={SIX} ox={100} oy={470} />
      <TT x={900} y={540} left size={52} color={INK} style={{ opacity: ease(f, tSix, 12) }}>six balls, numbered 1 to 6</TT>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: 52, fontWeight: 600, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <Mark on={4}>Numbers 1 to 6</Mark>, drawn one at a time, none go back. Expected draws until two <Mark on={10}>add up to 7</Mark>?
      </div>
      <Bowl f={f} lay={SIX} ox={100} oy={470} />
      <Countdown scene={scene} seconds={5} x={1300} y={620} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [p0, p1, p2] = [wf(scene, 0, 'one and six'), wf(scene, 0, 'two and five'), wf(scene, 0, 'three and four')];
  const f45 = sq(scene, 0, 'four over five');
  const f24 = sq(scene, 0, 'then two over four');
  const tSafe = wf(scene, 0, 'safe chances');
  const m = sq(scene, 1, 'four over five then two');
  const t = sq(scene, 2, 'one one those sixteen');
  const L2 = at(scene, 2, 0);
  const pulls: Pull[] = [{ id: 2, t: tSafe, slot: 0 }, { id: 1, t: f45[2] + 2, slot: 1 }, { id: 3, t: f24[0] + 18, slot: 2 }];
  const pc = [p0, p1, p2];
  return (
    <>
      <Stage>
        {range(3).map((k) => (
          <rect key={k} x={190 + 150 * k - 72} y={285} width={144} height={250} rx={30} fill={`${PC[k]}22`} stroke={PC[k]} strokeWidth={5} opacity={ease(f, pc[k], 12)} />
        ))}
      </Stage>
      <Bowl f={f} lay={COLS6} ox={0} oy={0} frame={false} pulls={pulls} slots={4} slotY={300} colorAt={(id) => PC[Math.min(id, 7 - id) - 1]} opacity={(id) => ease(f, pc[Math.min(id, 7 - id) - 1] - 4, 10)} />
      <div style={{ position: 'absolute', left: SX(1) - 80, top: 455, width: 160, textAlign: 'center', ...fu(f, f45[0]) }}><Tex tex={T`\dfrac{4}{5}`} size={62} color={GRN} /></div>
      <div style={{ position: 'absolute', left: SX(2) - 80, top: 455, width: 160, textAlign: 'center', ...fu(f, f24[1]) }}><Tex tex={T`\dfrac{2}{4}`} size={62} color={GRN} /></div>
      <div style={{ opacity: 1 - ease(f, L2, 8) }}>
        <Eq x={110} y={590} size={60} parts={[[T`\dfrac{4}{5}`, m[0]], [T`\times\dfrac{2}{4}`, m[3]], [T`=\dfrac{2}{5}`, m[4]]]} />
      </div>
      <Eq x={110} y={590} size={60} parts={[[T`1`, t[0]], [T`{}+1`, t[1]], [T`{}+\dfrac{4}{5}+\dfrac{2}{5}`, t[2]], [T`{}=\dfrac{16}{5}`, t[3]]]} />
      <div style={{ position: 'absolute', left: 800, top: 612, background: GRN, color: '#fff', borderRadius: 28, padding: '18px 36px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', ...fu(f, lineEnd(scene, 2) - 24) }}>
        <Tex tex={T`\dfrac{16}{5}`} size={60} color="#fff" />
      </div>
      <TT x={110} y={760} left size={52} color={C.muted} style={{ opacity: ease(f, wf(scene, 2, 'just over three'), 12) }}>just over 3 draws</TT>
      <Sequence from={lineEnd(scene, 2)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.25} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSplit = wf(scene, 2, 'split');
  const tSafe = wf(scene, 2, 'safe chances');
  const tMul = wf(scene, 2, 'multiply');
  const tUp = wf(scene, 1, 'added up');
  return (
    <>
      <TT x={960} y={140} size={56} color={VIO} weight={900} style={{ opacity: ease(f, 6, 12) }}>The big idea</TT>
      <div style={{ position: 'absolute', left: 150, top: 220, width: 1620, boxSizing: 'border-box', background: C.card, borderRadius: 36, padding: '28px 40px', textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 36px rgba(30,40,80,0.1)', ...fu(f, wf(scene, 1, 'chance')) }}>
        average count = chances of each step, <Mark on={tUp}>added up</Mark>
      </div>
      <Stage>
        {range(5).map((k) => {
          const cx = 330 + 315 * k;
          const o = ease(f, tSplit + k * 8, 12);
          return (
            <g key={k} opacity={o}>
              <rect x={cx - 140} y={400} width={280} height={130} rx={36} fill={`${PC[k]}22`} stroke={PC[k]} strokeWidth={5} />
              <Ball x={cx - 62} y={465} n={k + 1} col={PC[k]} s={0.9} />
              <Ball x={cx + 62} y={465} n={10 - k} col={PC[k]} s={0.9} />
            </g>
          );
        })}
      </Stage>
      <TT x={960} y={555} size={52} color={C.muted} style={{ opacity: ease(f, tMul, 12) }}>multiply as you go</TT>
      <TX x={960} y={640} tex={T`\dfrac{8}{9}\to\dfrac{6}{8}\to\dfrac{4}{7}\to\dfrac{2}{6}`} size={64} color={GRN} style={fu(f, tSafe)} />
      <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': SolPairs,
  'sol1-safe': SolSafe,
  'sol1-stop': SolStop,
  'sol1-avg': SolAvg,
  'sol2-idea': SolIdea,
  'sol2-add': SolAdd,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook + a bowl of ten numbered balls, 4 and 9 rolling out with a "?" between them. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['When Do', 'You', <span key="s" style={{ color: BAD }}>Stop?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <path d="M 150 190 Q 340 20 530 190" fill="none" stroke={C.muted} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round" />
      <Ball x={150} y={170} n={4} s={1.25} />
      <Ball x={530} y={170} n={9} s={1.25} />
      <circle cx={340} cy={105} r={52} fill="#fff" stroke={AMB} strokeWidth={9} />
      <text x={340} y={108} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" dominantBaseline="central" fill={AMB}>?</text>
      <g transform="translate(0 250)">
        <rect x={8} y={0} width={664} height={380} rx={44} fill="#e9eefb" stroke="#9db1d6" strokeWidth={8} />
        {rowsTen.flatMap((r, ri) => r.map((n, ci) => {
          const gx = 8 + 70 + ci * 130;
          const gy = 105 + ri * 160;
          return n === 4 || n === 9 ? <Ghost key={n} x={gx} y={gy} /> : <Ball key={n} x={gx} y={gy} n={n} s={1.08} />;
        }))}
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
