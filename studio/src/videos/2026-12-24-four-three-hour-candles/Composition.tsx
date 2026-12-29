import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-three-hour-candles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GRN = C.primary; // first / slow candle
const VIO = C.violet; // second / fast candle
const RED = C.red;
const OK = C.green;
const INK = C.ink;
const MUTED = C.muted;

const BOT = 680; // candle base line
const X1 = 190, X2 = 480, XM = 335; // candle centres, and the slot between them
const PPP = 40; // px per part (12 parts)
const RX = 700; // right-hand zone

// ---------- timing (words.json) ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of word number `skip` of a spoken phrase in line i (nth match). Throws if the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (match ${nth}) not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Piecewise ease through [start frame, duration, value] moves. */
const moves = (f: number, v0: number, ms: [number, number, number][]) =>
  ms.reduce((v, [s, d, to]) => v + (to - v) * ease(f, s, d), v0);

// ---------- pieces ----------
const FB: React.FC<{ x: number; y: number; start?: number; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -30, end, center, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)` }}>{children}</div>;
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ size = 54, color = INK, children, ...p }) => (
  <FB {...p}><span style={{ fontSize: size, fontWeight: 900, color }}>{children}</span></FB>
);
/** One row; each part fades in at its own frame. Strings are KaTeX. */
const Eq: React.FC<{ x: number; y: number; size?: number; end?: number; parts: [string | React.ReactNode, number, string?][] }> = ({ x, y, size = 62, end, parts }) => {
  const f = useCurrentFrame();
  return (
    <FB x={x} y={y} start={parts[0][1]} end={end}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: size * 0.9, fontWeight: 900 }}>
        {parts.map(([t, s, color = INK], i) => (
          <span key={i} style={{ opacity: ease(f, s, 8), color }}>{typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}</span>
        ))}
      </div>
    </FB>
  );
};
const Chip: React.FC<{ x: number; y: number; start?: number; color?: string; solid?: boolean; size?: number; center?: boolean; padX?: number; children: React.ReactNode }> = ({ x, y, start = -30, color = INK, solid, size = 48, center, padX = 26, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 6), transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `2px ${padX}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; ok?: boolean }> = ({ x, y, start, ok }) => (
  <FB x={x} y={y} start={start} center>
    <svg width={56} height={56} viewBox="0 0 54 54" style={{ display: 'block' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </FB>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- candle ----------
type CandleP = { x: number; left: number; color: string; parts?: number; ppp?: number; w?: number; lit?: boolean; marks?: number; ghost?: boolean; tint?: [number, number]; half?: boolean; start?: number; end?: number };
const Candle: React.FC<CandleP> = ({ x, left, color, parts = 12, ppp = PPP, w = 110, lit = true, marks, ghost, tint, half, start = -30, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (o <= 0.001) return null;
  const top = BOT - left * ppp;
  const on = left > 0.03;
  const fl = 1 + 0.06 * Math.sin(f / 2.2 + x);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x - w / 2 - 25, top: BOT, width: w + 50, height: 14, borderRadius: 7, background: '#9aa5b1' }} />
      {ghost && left < parts - 0.05 && <div style={{ position: 'absolute', left: x - w / 2, top: BOT - parts * ppp, width: w, height: (parts - left) * ppp, boxSizing: 'border-box', border: `4px dashed ${color}77`, borderBottom: 'none', borderRadius: '12px 12px 0 0' }} />}
      {on && (
        <div style={{ position: 'absolute', left: x - w / 2, top, width: w, height: left * ppp, boxSizing: 'border-box', background: `${color}30`, border: `5px solid ${color}`, borderBottom: 'none', borderRadius: '12px 12px 0 0', overflow: 'hidden' }}>
          {tint && <div style={{ position: 'absolute', left: 0, right: 0, top: -5, height: tint[0] * ppp, background: `${color}88`, opacity: ease(f, tint[1], 10) }} />}
          {half && <div style={{ position: 'absolute', left: 0, right: 0, bottom: (left * ppp) / 2 - 2, height: 5, background: color }} />}
          {marks !== undefined && Array.from({ length: parts - 1 }, (_, k) => k + 1).filter((k) => k < left - 0.05).map((k) => (
            <div key={k} style={{ position: 'absolute', left: 0, right: 0, bottom: k * ppp - 1.5, height: 3, background: color, opacity: ease(f, marks + k * 2, 8) * 0.8 }} />
          ))}
        </div>
      )}
      {on && lit && (
        <>
          <div style={{ position: 'absolute', left: x - 3, top: top - 14, width: 6, height: 14, background: '#555' }} />
          <svg width={45} height={70} viewBox="0 0 70 110" style={{ position: 'absolute', left: x - 22.5, top: top - 76, transformOrigin: '50% 100%', transform: `scale(${fl}, ${2 - fl})` }}>
            <path d="M35 4 C48 30 62 48 62 72 C62 92 50 104 35 104 C20 104 8 92 8 72 C8 48 22 30 35 4 Z" fill="#ffb02e" />
            <path d="M35 40 C42 56 50 64 50 78 C50 92 43 100 35 100 C27 100 20 92 20 78 C20 64 28 56 35 40 Z" fill="#fff3b0" />
          </svg>
        </>
      )}
    </div>
  );
};
const Names: React.FC<{ a?: string; b?: string; start?: number; end?: number }> = ({ a = 'first', b = 'second', start, end }) => (
  <><Txt x={X1} y={BOT + 8} size={48} color={GRN} center start={start} end={end}>{a}</Txt><Txt x={X2} y={BOT + 8} size={48} color={VIO} center start={start} end={end}>{b}</Txt></>
);
const Pair: React.FC<{ a?: number; b?: number; parts?: number; ppp?: number; marks?: number; ghost?: boolean; ta?: [number, number]; tb?: [number, number]; names?: [string, string]; hours?: [string, string]; at?: [number, number] }> = ({ parts = 12, a = parts, b = parts, ppp = 480 / parts, marks, ghost, ta, tb, names = ['first', 'second'], hours = ['4 hours', '3 hours'], at: t = [-30, -30] }) => (
  <>
    <Candle x={X1} left={a} color={GRN} parts={parts} ppp={ppp} marks={marks} ghost={ghost} tint={ta} />
    <Candle x={X2} left={b} color={VIO} parts={parts} ppp={ppp} marks={marks} ghost={ghost} tint={tb} />
    <Names a={names[0]} b={names[1]} />
    <Chip x={X1} y={BOT + 72} start={t[0]} color={GRN} center>{hours[0]}</Chip>
    <Chip x={X2} y={BOT + 72} start={t[1]} color={VIO} center>{hours[1]}</Chip>
  </>
);
/** Two copies of the shorter candle, stacked between the candles, level with the longer one. */
const Copies: React.FC<{ left: number; ppp: number; start: number }> = ({ left, ppp, start }) => (
  <>
    {[0, 1].map((k) => (
      <FB key={k} x={XM - 45} y={BOT - (k + 1) * left * ppp} start={start + k * 10}>
        <div style={{ boxSizing: 'border-box', width: 90, height: left * ppp, border: `5px dashed ${VIO}`, background: `${VIO}1c`, borderRadius: 6 }} />
      </FB>
    ))}
    <FB x={X1 - 80} y={BOT - 2 * left * ppp - 3} start={start + 20}><div style={{ width: XM + 70 - X1 + 80, borderTop: `6px solid ${OK}` }} /></FB>
  </>
);

/** Stopwatch: one turn = one hour. */
const Watch: React.FC<{ cx: number; cy: number; r?: number; turns?: number; start?: number }> = ({ cx, cy, r = 70, turns = 0, start }) => (
  <FB x={cx - r - 10} y={cy - r - 32} start={start}>
    <svg width={2 * r + 20} height={2 * r + 42} viewBox={`${-r - 10} ${-r - 32} ${2 * r + 20} ${2 * r + 42}`} style={{ display: 'block' }}>
      <rect x={-12} y={-r - 28} width={24} height={26} rx={6} fill={INK} />
      <circle r={r} fill={C.card} stroke={INK} strokeWidth={7} />
      {Array.from({ length: 12 }, (_, k) => <line key={k} y1={-r * 0.84} y2={-r * 0.7} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
      <line y1={8} y2={-r * 0.62} stroke={GRN} strokeWidth={8} strokeLinecap="round" transform={`rotate(${turns * 360})`} />
      <circle r={8} fill={INK} />
    </svg>
  </FB>
);

// ---------- question card & choices ----------
const Card: React.FC<{ w: number; start?: number; y?: number; children: React.ReactNode }> = ({ w, start, y = 120, children }) => (
  <FB x={RX} y={y} start={start}>
    <div style={{ boxSizing: 'border-box', width: w, whiteSpace: 'normal', background: C.card, borderRadius: 26, padding: '16px 34px', borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 48, fontWeight: 700, lineHeight: 1.22 }}>{children}</div>
  </FB>
);
const g = (t: string) => <b style={{ color: GRN, fontWeight: 900 }}>{t}</b>;
const v = (t: string) => <b style={{ color: VIO, fontWeight: 900 }}>{t}</b>;
const Q = <>Two candles are the same length. One burns out in {g('4 hours')} and the other burns out in {v('3 hours')}, each at a steady rate. They are lit at the same time. After how many minutes is the {g('first')} candle exactly twice as long as the {v('second')}?</>;
const VQ = <>Two new candles are the same length. One burns out in {g('5 hours')}, the other in {v('4 hours')}, each at a steady rate. They are lit at the same time. After how many minutes is the {g('slower')} candle exactly twice as long as the {v('faster')} one?</>;
const CH = ['A · 90', 'B · 120', 'C · 144', 'D · 150', 'E · 180'];
const Choices: React.FC<{ y: number; start?: number; said?: number[] }> = ({ y, start = -30, said }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const p = said ? (f - said[i]) / 20 : 0;
        return <div key={c} style={{ position: 'absolute', inset: 0, transform: `translateY(${p > 0 && p < 1 ? -12 * Math.sin(p * Math.PI) : 0}px)` }}><Chip x={RX + i * 236} y={y} start={start + i * 3} padX={20}>{c}</Chip></div>;
      })}
    </>
  );
};
const Goal: React.FC<{ y: number; a?: string; b?: string; start?: number; x?: number }> = ({ y, a = 'first', b = 'second', start, x = RX }) => (
  <Txt x={x} y={y} start={start} size={60}>{g(a)} = 2 × {v(b)}</Txt>
);

// ================================================================ scenes
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Candle x={X1} left={12} color={GRN} />
    <Candle x={X2} left={12} color={VIO} />
    <Txt x={RX + 60} y={300} size={120}>When is one</Txt>
    <Txt x={RX + 60} y={440} size={120} color={GRN} start={wf(scene, 0, 'double')}>double?</Txt>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const eq = wf(scene, 1, 'same length');
  const lit = wf(scene, 1, 'lit');
  const m = ease(f, lit - 22, 22);
  const goal = wf(scene, 3, 'first');
  return (
    <>
      <Candle x={X1} left={12} color={GRN} lit={f >= lit} />
      <Candle x={X2} left={12} color={VIO} lit={f >= lit} />
      <FB x={X1 - 90} y={BOT - 483} start={eq}><div style={{ width: X2 - X1 + 180, borderTop: `6px dashed ${MUTED}` }} /></FB>
      {/* one match, two flames */}
      {f >= lit - 22 && f < lit + 16 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: fadeTo(f, lit + 4, 0, 10) }}>
          <line x1={XM} y1={330 - 130 * m} x2={XM} y2={430 - 130 * m} stroke="#c98a4b" strokeWidth={12} strokeLinecap="round" />
          <circle cx={XM} cy={326 - 130 * m} r={15} fill="#ffb02e" />
          {[X1, X2].map((x) => <line key={x} x1={XM} y1={326 - 130 * m} x2={XM + (x - XM) * 0.8 * ease(f, lit - 6, 8)} y2={326 - 130 * m - 30 * ease(f, lit - 6, 8)} stroke="#ffb02e" strokeWidth={7} strokeDasharray="10 10" opacity={ease(f, lit - 6, 4)} />)}
        </svg>
      )}
      <Names />
      <Chip x={X1} y={BOT + 72} start={wf(scene, 2, 'four hours')} color={GRN} center>4 hours</Chip>
      <Chip x={X2} y={BOT + 72} start={wf(scene, 2, 'three hours')} color={VIO} center>3 hours</Chip>
      <Card w={1170} start={0}>{Q}</Card>
      <Choices y={550} start={10} said={['ninety', 'twenty', 'forty', 'fifty', 'eighty'].map((w) => wf(scene, 4, w))} />
      <Watch cx={790} cy={750} start={wf(scene, 3, 'minutes')} />
      <Txt x={890} y={710} size={60} start={wf(scene, 3, 'minutes')}>? min</Txt>
      <Goal x={1160} y={710} start={goal} />
    </>
  );
};

const BITE = 1.5; // verify.py: this unlabelled demo candle never points at the answer
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const left = moves(f, 12, ['loses', 'length', 'hour'].map((w, k) => [wf(scene, 0, w), 12, 12 - BITE * (k + 1)]));
  const top = BOT - left * PPP, burned = (12 - left) * PPP;
  const B = wf(scene, 1, "what's"), N = wf(scene, 1, 'not how');
  return (
    <>
      <Candle x={X1} left={left} color="#64748b" ghost />
      {[1, 2].map((k) => left < 12 - BITE * k && <div key={k} style={{ position: 'absolute', left: X1 - 55, top: BOT - (12 - BITE * k) * PPP, width: 110, borderTop: '4px dashed #64748b77' }} />)}
      <FB x={X1 + 70} y={top} start={B}><div style={{ boxSizing: 'border-box', width: 24, height: left * PPP, border: `8px solid ${GRN}`, borderLeft: 'none', borderRadius: '0 14px 14px 0' }} /></FB>
      <Txt x={X1 + 112} y={top + (left * PPP) / 2 - 36} size={54} color={GRN} start={B}>what's left</Txt>
      <FB x={X1 + 112} y={BOT - 480 + burned / 2 - 36} start={N}><span style={{ fontSize: 54, fontWeight: 900, color: MUTED, textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 7 }}>burned</span></FB>
      <Card w={1170}>{Q}</Card>
      <Choices y={550} />
      <Txt x={RX} y={690} size={58} start={wf(scene, 0, 'same length')}>same length, every hour</Txt>
    </>
  );
};

const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.84)', transformOrigin: '1665px 390px' }}>
    <Countdown scene={scene} seconds={5} x={1665} y={390} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Pair />
    <Card w={750} y={112}>{Q}</Card>
    <Choices y={742} />
    <Pause scene={scene} />
  </>
);

const Parts: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'twelve parts');
  const r1 = wf(scene, 2, 'three parts'), r2 = wf(scene, 3, 'four parts');
  return (
    <>
      <Pair marks={t} ta={[3, r1]} tb={[4, r2]} />
      <Txt x={RX} y={130} start={t} size={76}>12 parts each</Txt>
      <Txt x={RX} y={290} start={wf(scene, 1, 'four')} color={GRN}>first candle</Txt>
      <Eq x={RX} y={365} size={68} parts={[[T`12 \div 4`, wf(scene, 1, 'four'), GRN], [T`= 3`, r1, GRN], [<>parts every hour</>, r1, GRN]]} />
      <Txt x={RX} y={520} start={wf(scene, 1, 'three')} color={VIO}>second candle</Txt>
      <Eq x={RX} y={595} size={68} parts={[[T`12 \div 3`, wf(scene, 1, 'three'), VIO], [T`= 4`, r2, VIO], [<>parts every hour</>, r2, VIO]]} />
    </>
  );
};

const TRow: React.FC<{ y: number; xs: number[]; cells: [React.ReactNode, number][]; colors?: string[]; size?: number }> = ({ y, xs, cells, colors = [INK, GRN, VIO], size = 60 }) => (
  <>{cells.map(([c, s], i) => <Txt key={i} x={xs[i]} y={y} start={s} size={size} color={colors[i]} center>{c}</Txt>)}</>
);
const TX = [800, 1070, 1340];
const Hours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = ['after one', 'after two', 'after three'].map((p, i) => wf(scene, i, p));
  const run = (vals: number[], v0: number) => moves(f, v0, vals.map((x, i) => [h[i], 26, x]));
  const no = wf(scene, 1, 'not yet'), tw = wf(scene, 1, 'twice four');
  const gone = wf(scene, 2, 'gone'), before = wf(scene, 2, 'before');
  return (
    <>
      <Pair a={run([9, 6, 3], 12)} b={run([8, 4, 0], 12)} marks={-60} ghost />
      <TRow y={125} xs={TX} size={48} colors={[MUTED, GRN, VIO]} cells={[['hours', -30], ['first', -30], ['second', -30]]} />
      <TRow y={195} xs={TX} cells={[['0', -30], ['12', -30], ['12', -30]]} />
      <TRow y={280} xs={TX} cells={[['1', wf(scene, 0, 'one')], ['9', wf(scene, 0, 'nine')], ['8', wf(scene, 0, 'eight')]]} />
      <TRow y={365} xs={TX} cells={[['2', wf(scene, 1, 'two')], ['6', wf(scene, 1, 'six')], ['4', wf(scene, 1, 'four')]]} />
      <TRow y={450} xs={TX} cells={[['3', wf(scene, 2, 'three')], ['3', wf(scene, 2, 'three', 0, 1)], ['0', wf(scene, 2, 'zero')]]} />
      <Watch cx={1700} cy={222} turns={run([1, 2, 3], 0)} />
      <Txt x={1700} y={296} size={48} color={MUTED} center>1 turn = 1 hour</Txt>
      <Txt x={1500} y={365} size={52} color={RED} start={no} end={h[2]}>not yet</Txt>
      <Txt x={1500} y={450} size={52} color={RED} start={gone}>gone</Txt>
      <Eq x={RX} y={575} size={66} parts={[[T`2 \times 4 = 8`, tw, VIO], [<>but the first has 6</>, wf(scene, 1, 'only')]]} />
      <Txt x={RX} y={690} size={60} start={before}>our moment: before 3 hours</Txt>
    </>
  );
};

const ZP = 56; // px per part, zoomed in
const Zoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const go = wf(scene, 2, 'two fifths'), R = wf(scene, 5, 'one');
  const a = moves(f, 6, [[go, 40, 4.8]]), d = moves(f, 8, [[go, 40, 4.8]]);
  const e8 = wf(scene, 0, 'eight'), e6 = wf(scene, 0, 'six');
  const a8 = wf(scene, 1, 'eight'), a3 = wf(scene, 1, 'three'), a5 = wf(scene, 1, 'five');
  return (
    <>
      <Candle x={X1} left={a} color={GRN} ppp={ZP} lit={f >= R} />
      <Candle x={X2} left={d} color={VIO} ppp={ZP} lit={false} half end={R} />
      <Candle x={X2} left={2.4} color={VIO} ppp={ZP} start={R} />
      <Copies left={2.4} ppp={ZP} start={R + 6} />
      <Names b="2 × second" end={R} />
      <Names start={R} />
      <Txt x={X1} y={BOT - 6 * ZP - 100} size={72} color={GRN} center start={e6} end={go}>6</Txt>
      <Txt x={X2} y={BOT - 8 * ZP - 100} size={72} color={VIO} center start={e8} end={go}>8</Txt>
      <Eq x={RX} y={118} parts={[[T`8`, e8, VIO], [T`- \; 6`, e6, GRN], [T`= 2`, wf(scene, 0, 'two parts')], [<>parts apart</>, wf(scene, 0, 'two parts')]]} />
      <Eq x={RX} y={200} parts={[[<>each hour:</>, wf(scene, 1, 'hour'), MUTED], [T`8`, a8, VIO], [T`- \; 3`, a3, GRN], [T`= 5`, a5], [<>parts closer</>, a5]]} />
      <Eq x={RX} y={290} size={56} parts={[[T`2 \div 5`, wf(scene, 2, 'two parts')], [T`= \dfrac{2}{5}`, go], [<>of an hour</>, go]]} />
      <Eq x={RX} y={440} size={56} parts={[[T`\dfrac{1}{5}`, wf(scene, 3, 'one fifth')], [<>hour = 12 min</>, wf(scene, 3, 'twelve')]]} />
      <Eq x={RX + 610} y={440} size={56} parts={[[T`\dfrac{2}{5}`, wf(scene, 3, 'two fifths')], [<>hour = 24 min</>, wf(scene, 3, 'twenty four')]]} />
      <Eq x={RX} y={592} size={70} parts={[[T`120`, wf(scene, 4, 'one hundred')], [T`+ \; 24`, wf(scene, 4, 'twenty four')], [f >= R ? T`= 144` : T`= \; ?`, wf(scene, 4, 'we get'), f >= R ? OK : INK]]} />
      <Chip x={RX} y={695} start={R} color={OK} solid size={64} padX={36}>C · 144 minutes</Chip>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const x = 170;
  return (
    <>
      <Goal x={1180} y={122} start={0} />
      <Eq x={x} y={125} size={64} parts={[[T`t`, wf(scene, 0, 't')], [<>= hours since they were lit</>, wf(scene, 0, 'hours')]]} />
      <Eq x={x} y={215} size={68} parts={[[<>first:</>, wf(scene, 1, 'first'), GRN], [T`12 - 3t`, wf(scene, 1, 'twelve'), GRN]]} />
      <Eq x={900} y={215} size={68} parts={[[<>second:</>, wf(scene, 1, 'second'), VIO], [T`12 - 4t`, wf(scene, 1, 'twelve', 0, 1), VIO]]} />
      <Eq x={x} y={320} size={72} parts={[[T`12 - 3t`, wf(scene, 2, 'twelve'), GRN], [T`=`, wf(scene, 2, 'equals')], [T`2 \times {}`, wf(scene, 2, 'two')], [T`(12 - 4t)`, wf(scene, 2, 'twelve', 0, 1), VIO]]} />
      <Eq x={x} y={420} size={72} parts={[[T`12 - 3t`, wf(scene, 3, 'becomes'), GRN], [T`=`, wf(scene, 3, 'becomes')], [T`24 - 8t`, wf(scene, 3, 'twenty four'), VIO]]} />
      <Eq x={x} y={532} size={72} parts={[[T`12 + 5t = 24`, wf(scene, 4, 'both sides')]]} />
      <Eq x={800} y={532} size={72} parts={[[T`5t = 12`, wf(scene, 4, 'five t')]]} />
      <Eq x={1230} y={492} size={72} parts={[[T`t = \dfrac{12}{5}`, wf(scene, 4, 'so t')], [<>hours</>, wf(scene, 4, 'twelve fifths')]]} />
      <Eq x={x} y={682} size={56} parts={[[T`\dfrac{1}{5}`, wf(scene, 5, 'fifth')], [<>hour = 12 min</>, wf(scene, 5, 'twelve')]]} />
      <Eq x={800} y={708} size={72} parts={[[T`12 \times 12`, wf(scene, 5, 'twelve times twelve')], [T`= 144`, wf(scene, 5, 'one hundred'), OK], [<>minutes</>, wf(scene, 5, 'one hundred'), OK]]} />
      <Txt x={1230} y={335} size={52} color={MUTED} start={wf(scene, 6, 'whole hour')}>not a whole hour? OK!</Txt>
    </>
  );
};

const Trap: React.FC<{ x: number; y: number; start: number; title: string; mark: number; children: React.ReactNode }> = ({ x, y, start, title, mark, children }) => (
  <>
    <FB x={x} y={y} start={start}><div style={{ boxSizing: 'border-box', width: 860, height: 340, background: C.card, borderRadius: 26, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} /></FB>
    <Txt x={x + 50} y={y + 14} size={58} color={RED} start={start}>{title}</Txt>
    <Badge x={x + 790} y={y + 26} start={mark} />
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const [xa, xb, ya, yb] = [90, 980, 126, 480];
  const bar = xa + 90, bw = 660, by = yb + 130;
  const s150 = wf(scene, 2, 'halfway'), half = wf(scene, 2, 'why halfway'), tf = wf(scene, 2, 'two fifths');
  return (
    <>
      <Trap x={xa} y={ya} start={wf(scene, 0, 'one')} title="B · 120 minutes" mark={wf(scene, 0, "isn't")}>
        <Txt x={xa + 50} y={ya + 110} color={GRN} start={wf(scene, 0, 'six')}>first: 6 parts</Txt>
        <Txt x={xa + 450} y={ya + 110} color={VIO} start={wf(scene, 0, 'four')}>second: 4</Txt>
        <Eq x={xa + 50} y={ya + 220} size={66} parts={[[T`6 \ne 2 \times 4`, wf(scene, 0, "isn't")]]} />
      </Trap>
      <Trap x={xb} y={ya} start={wf(scene, 1, 'one')} title="E · 180 minutes" mark={wf(scene, 1, "isn't")}>
        <Txt x={xb + 450} y={ya + 110} color={VIO} start={wf(scene, 1, 'burns out')}>second: 0</Txt>
        <Txt x={xb + 50} y={ya + 110} color={GRN} start={wf(scene, 1, 'three')}>first: 3 parts</Txt>
        <Eq x={xb + 50} y={ya + 220} size={66} parts={[[T`3 \ne 2 \times 0`, wf(scene, 1, 'twice')]]} />
      </Trap>
      <Trap x={xa} y={yb} start={wf(scene, 2, 'one')} title="D · 150 minutes" mark={half}>
        <FB x={bar} y={by} start={s150}><div style={{ width: bw, height: 14, borderRadius: 7, background: '#c9d0dc' }} /></FB>
        <Txt x={bar} y={by + 40} size={48} center start={wf(scene, 2, 'two')}>2 h</Txt>
        <Txt x={bar + bw} y={by + 40} size={48} center start={wf(scene, 2, 'three')}>3 h</Txt>
        <Badge x={bar + bw / 2} y={by - 21} start={half} />
        <Badge x={bar + bw * 0.4} y={by - 21} start={tf} ok />
        <FB x={bar + bw * 0.4 - 12} y={by + 40} start={tf} center><Tex tex={T`\dfrac{2}{5}`} size={56} color={OK} /></FB>
        <FB x={bar + bw / 2 + 24} y={by + 40} start={wf(scene, 2, 'one half')} center><Tex tex={T`\dfrac{1}{2}`} size={56} color={RED} /></FB>
      </Trap>
      <Trap x={xb} y={yb} start={wf(scene, 3, 'ninety')} title="A · 90 minutes" mark={wf(scene, 3, 'not twelve')}>
        <Txt x={xb + 450} y={yb + 110} color={VIO} start={wf(scene, 3, 'six')}>second: 6</Txt>
        <Eq x={xb + 50} y={yb + 92} size={56} parts={[[<span style={{ fontSize: 54 }}>first:</span>, wf(scene, 3, 'first'), GRN], [T`7\dfrac{1}{2}`, wf(scene, 3, 'seven'), GRN]]} />
        <Eq x={xb + 50} y={yb + 242} size={66} parts={[[T`2 \times 6 = 12`, wf(scene, 3, 'not twelve')], [<>first has less</>, wf(scene, 3, 'not twelve')]]} />
      </Trap>
    </>
  );
};

const VN: [string, string] = ['slow', 'fast'], VH: [string, string] = ['5 hours', '4 hours'];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Pair names={VN} hours={VH} at={[wf(scene, 1, 'five hours'), wf(scene, 1, 'four hours')]} />
    <Card w={1170} start={0}>{VQ}</Card>
    <Watch cx={790} cy={740} start={wf(scene, 2, 'minutes')} />
    <Txt x={890} y={700} size={60} start={wf(scene, 2, 'minutes')}>? min</Txt>
    <Goal x={1160} y={700} a="slow" b="fast" start={wf(scene, 2, 'slower')} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Pair names={VN} hours={VH} />
    <Card w={750} y={112}>{VQ}</Card>
    <Goal y={742} a="slow" b="fast" />
    <Pause scene={scene} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h3 = wf(scene, 1, 'three hours'), R = wf(scene, 5, 'two');
  const a = moves(f, 20, [[h3, 34, 8], [R, 20, 20 / 3]]), b = moves(f, 20, [[h3, 34, 5], [R, 20, 10 / 3]]);
  const xs = [800, 990, 1150], ex = 1280;
  return (
    <>
      <Pair parts={20} a={a} b={b} marks={wf(scene, 0, 'twenty')} ghost names={VN} hours={VH} />
      <Copies left={10 / 3} ppp={24} start={R + 20} />
      <TRow y={125} xs={xs} size={48} colors={[MUTED, GRN, VIO]} cells={[['after', -30], ['slow', -30], ['fast', -30]]} />
      <TRow y={205} xs={xs} cells={[['0 h', wf(scene, 0, 'twenty')], ['20', wf(scene, 0, 'twenty')], ['20', wf(scene, 0, 'twenty')]]} />
      <TRow y={305} xs={xs} size={52} colors={[MUTED, GRN, VIO]} cells={[['per hour', wf(scene, 0, 'loses')], ['−4', wf(scene, 0, 'four')], ['−5', wf(scene, 0, 'five')]]} />
      <TRow y={405} xs={xs} cells={[['3 h', h3], ['8', wf(scene, 1, 'eight')], ['5', wf(scene, 1, 'and five', 1)]]} />
      <TRow y={505} xs={xs} cells={[['4 h', wf(scene, 1, 'four hours')], ['', 0], ['0', wf(scene, 1, 'gone')]]} />
      <Eq x={ex} y={118} parts={[[T`2 \times 5 = 10`, wf(scene, 2, 'ten'), VIO]]} />
      <Eq x={ex} y={198} parts={[[T`10 - 8 = 2`, wf(scene, 2, 'two parts')], [<>apart</>, wf(scene, 2, 'apart')]]} />
      <Eq x={ex} y={292} parts={[[T`-10`, wf(scene, 3, 'ten'), VIO], [<>and</>, wf(scene, 3, 'four')], [T`-4`, wf(scene, 3, 'four'), GRN], [<>an hour</>, wf(scene, 3, 'four')]]} />
      <Eq x={ex} y={372} parts={[[T`10 - 4 = 6`, wf(scene, 3, 'six')], [<>closer</>, wf(scene, 3, 'closer')]]} />
      <Eq x={ex} y={470} size={56} parts={[[T`\dfrac{2}{6}`, wf(scene, 4, 'two')], [T`= \dfrac{1}{3}`, wf(scene, 4, 'one third')], [<>h = 20 min</>, wf(scene, 4, 'twenty')]]} />
      <Eq x={ex} y={622} parts={[[T`180 + 20`, wf(scene, 4, 'three hours')], [f >= R ? T`= 200` : T`= \; ?`, wf(scene, 4, 'is', 0, 1), f >= R ? OK : INK]]} />
      <Chip x={ex} y={716} start={R} color={OK} solid size={60} padX={36}>200 minutes</Chip>
      <Chime at={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const t = wf(scene, 0, 'handy'), l = wf(scene, 0, 'left');
  return (
    <>
      <Pair a={4.8} b={2.4} marks={t} ghost />
      <Copies left={2.4} ppp={PPP} start={l} />
      <TRow y={125} xs={TX} size={48} colors={[MUTED, GRN, VIO]} cells={[['hours', 0], ['first', 0], ['second', 0]]} />
      {[[0, 12, 12], [1, 9, 8], [2, 6, 4], [3, 3, 0]].map((r, i) => <TRow key={i} y={195 + i * 80} xs={TX} cells={r.map((c): [string, number] => [`${c}`, i ? wf(scene, 0, 'track') + i * 10 : t])} />)}
      <Eq x={RX} y={560} size={72} parts={[[T`12 - 3t`, wf(scene, 1, 'twice'), GRN], [T`= 2 \times {}`, wf(scene, 1, 'twice')], [T`(12 - 4t)`, wf(scene, 1, 'equation'), VIO]]} />
      <Txt x={RX} y={690} size={60} start={wf(scene, 1, 'hours')}>minutes = hours × 60</Txt>
      <SignOff start={wf(scene, 2, 'stay')} text="Stay bright!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-parts': Parts, 'sol1-hours': Hours, 'sol1-zoom': Zoom,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VA, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: two equal lit candles, 4 h and 3 h; never one twice the other, no minutes. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Twice', <span key="b" style={{ color: RED }}>as long?</span>]}>
    <div style={{ position: 'relative', width: 600, height: 620 }}>
      <div style={{ position: 'absolute', left: 0, top: -170, width: 600, height: 1080 }}>
        <Candle x={150} left={12} color={GRN} w={150} ppp={33} />
        <Candle x={450} left={12} color={VIO} w={150} ppp={33} />
      </div>
      <Txt x={150} y={525} size={84} color={GRN} center>4 h</Txt>
      <Txt x={450} y={525} size={84} color={VIO} center>3 h</Txt>
    </div>
  </ThumbFrame>
);
