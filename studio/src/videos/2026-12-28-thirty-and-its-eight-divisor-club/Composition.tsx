import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-thirty-and-its-eight-divisor-club';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const INF = 1e9;
const AMB = '#f59e0b';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const win = (f: number, a: number, b = INF) => ease(f, a, 8) * (b >= INF ? 1 : 1 - ease(f, b, 8));
const L = (s: Scene, i: number, t = 0) => at(s, i, t);

// ------------------------------------------------------------------ word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i; throws if it is not there. `nth` = which occurrence, `skip` = word within the phrase. */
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
/** Frames of single words said in this order in line i. */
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
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** n frames spread evenly from a to b. */
const lin = (a: number, b: number, n: number) => Array.from({ length: n }, (_, k) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1)));

// ------------------------------------------------------------------ small pieces
const At: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, end, center, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} start={start} end={end} center={center}><Tex tex={tex} size={size} color={color} /></At>
);
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center, children }) => (
  <At x={x} y={y} start={start} end={end} center={center} style={{ fontSize: size, fontWeight: 800, color }}>{children}</At>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; strike?: boolean; pad?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, pad = 20, solid, dashed, strike, children }) => (
  <At x={x} y={y} start={start} end={end}>
    <div style={{ position: 'relative', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: `2px ${pad}px`, fontSize: size, fontWeight: 900 }}>
      {children}
      {strike && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, background: RED, borderRadius: 3, transform: 'rotate(-12deg)' }} />}
    </div>
  </At>
);
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
type Part = [string, number];
/** Maths parts on one baseline, each fading in at its own frame. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number; center?: boolean; gap?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF, center, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}><Tex tex={t.replace(/^\+/, '{}+')} size={size} color={col} /></span>;
      })}
    </div>
  );
};

/** The question card text; `m1` / `m2` = frames of the two marks. */
const QText: React.FC<{ x: number; y: number; w: number; size: number; n: string; d: string; m1: number; m2: number }> = ({ x, y, w, size, n, d, m1, m2 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 600, lineHeight: 1.4, color: C.ink }}>
    For how many positive integers <Mark on={m1}><Tex tex={T`n\le ${n}`} size={size} /></Mark> does <Tex tex="n" size={size} /> have <Mark on={m2}>exactly <Tex tex={d} size={size} /></Mark> positive divisors?
  </div>
);
const CHOICES = ['44', '47', '49', '52', '55'];
/** The five choices, all on screen from `vis`; each lights up at its own frame (`hit`). */
const Ch: React.FC<{ x: number; y: number; vis: number; hit?: number[] }> = ({ x, y, vis, hit }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const h = hit ? ease(f, hit[i], 10) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, vis + i * 3, 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, border: `4px solid ${h > 0 ? PUR : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ scoreboard
type Cnt = { start: number; value: string } | null;
const Score: React.FC<{ counts: Cnt[]; move?: number }> = ({ counts, move = 0 }) => {
  const f = useCurrentFrame();
  const cards = [{ tex: 'p^7', col: AMB }, { tex: 'p^3q', col: PUR }, { tex: 'pqr', col: GRN }];
  return (
    <>
      {cards.map((c, i) => {
        const cnt = counts[i];
        const shown = !!cnt && f >= cnt.start;
        const s = cnt && f >= cnt.start ? 1 + 0.12 * (1 - ease(f, cnt.start, 14)) : 1;
        const x = 1440 + (190 + i * 500 - 1440) * move;
        const y = 150 + i * 180 + (360 - (150 + i * 180)) * move;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, width: 400, height: 160, borderRadius: 22, background: '#fff', border: `5px solid ${c.col}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', boxSizing: 'border-box', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${s})` }}>
            <Tex tex={c.tex} size={58} color={c.col} />
            <div style={{ fontSize: 72, lineHeight: 1, fontWeight: 900, color: shown ? c.col : GREY }}>{shown ? cnt.value : '?'}</div>
          </div>
        );
      })}
    </>
  );
};

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const divs = [1, 2, 3, 5, 6, 10, 15, 30];
  const t0 = wf(scene, 0, 'eight');
  const q = sq(scene, 0, 'numbers can say');
  return (
    <>
      <At x={120} y={190} start={4} style={{ fontSize: 240, fontWeight: 900, lineHeight: 1.1, color: C.ink }}>30</At>
      {divs.map((v, i) => (
        <Chip key={v} x={560 + (i % 4) * 170} y={i < 4 ? 200 : 330} start={t0 + i * 5} color={GRN} size={64}>{v}</Chip>
      ))}
      <Note x={560} y={470} start={wf(scene, 0, 'divisors')} color={GRN} size={64}>8 divisors</Note>
      {[0, 1, 2].map((i) => (
        <At key={i} x={560 + i * 240} y={570} start={q[i]}>
          <div style={{ width: 200, height: 200, borderRadius: '50%', border: `8px dashed ${GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: GREY, transform: `scale(${0.9 + 0.1 * Math.sin(f / 6 + i)})` }}>?</div>
        </At>
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1680} size={64} n="300" d="8" m1={wf(scene, 0, 'three')} m2={wf(scene, 0, 'exactly')} />
    <Ch x={120} y={620} vis={0} hit={[wf(scene, 1, 'choice a'), wf(scene, 1, 'choice b'), wf(scene, 1, 'choice c'), wf(scene, 2, 'choice d'), wf(scene, 2, 'choice e')]} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const d = [1, 2, 3, 4, 6, 12];
  const t = sq(scene, 0, 'six one two three four six twelve');
  return (
    <>
      <QText x={120} y={120} w={1680} size={52} n="300" d="8" m1={0} m2={0} />
      <Tx x={120} y={320} tex="12" size={130} start={wf(scene, 0, 'twelve')} />
      {d.map((v, i) => <Chip key={v} x={420 + i * 190} y={340} start={t[i + 1]} color={GRN} size={64}>{v}</Chip>)}
      <Note x={420} y={470} start={t[0]} color={GRN} size={64}>6 divisors</Note>
      <Chip x={120} y={580} start={wf(scene, 1, 'from')} color={PUR} size={64}><Tex tex="1\le n\le 300" size={64} /></Chip>
      <Chip x={720} y={580} start={wf(scene, 1, 'exactly')} color={PUR} size={64}>exactly 8 divisors</Chip>
      <Ch x={120} y={730} vis={0} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1250} size={56} n="300" d="8" m1={0} m2={0} />
    <Ch x={120} y={620} vis={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = ['2^0=1', '2^1=2', '2^2=4'];
  const rows = ['3^0=1', '3^1=3'];
  const vals = [['1', '2', '4'], ['3', '6', '12']];
  const cx = (c: number) => 760 + c * 300;
  const ry = (r: number) => 450 + r * 140;
  const ct = sq(scene, 1, 'zero one two');
  const rt = sq(scene, 2, 'zero one');
  const colOn = win(f, wf(scene, 1, 'twos'), L(scene, 2, 0));
  const rowOn = win(f, wf(scene, 2, 'threes'), L(scene, 3, 0));
  const flash = win(f, wf(scene, 3, 'so'), wf(scene, 3, 'so', 0, 25));
  const ft = sq(scene, 3, 'three choices times two choices gives six');
  return (
    <>
      <Eq x={120} y={150} size={84} parts={[['12', wf(scene, 0, 'twelve')], [T`=2^2\times3^1`, wf(scene, 0, 'twelve', 0, 0, 1)]]} />
      {cols.map((t, c) => (
        <At key={t} x={cx(c)} y={305} start={ct[c]} center>
          <div style={{ background: PUR + (colOn > 0 ? '33' : '00'), borderRadius: 16, padding: '4px 22px' }}><Tex tex={t} size={56} color={PUR} /></div>
        </At>
      ))}
      {rows.map((t, r) => (
        <At key={t} x={460} y={ry(r) - 40} start={rt[r]} center>
          <div style={{ background: AMB + (rowOn > 0 ? '33' : '00'), borderRadius: 16, padding: '4px 22px' }}><Tex tex={t} size={56} color={AMB} /></div>
        </At>
      ))}
      {vals.map((row, r) => row.map((v, c) => (
        <At key={`${r}${c}`} x={cx(c)} y={ry(r) - 38} start={ft[6] + (r * 3 + c) * 4} center>
          <div style={{ width: 200, height: 96, borderRadius: 18, background: '#fff', border: `4px solid ${GRN}`, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: '88px' }}>{v}</div>
        </At>
      )))}
      <Eq x={120} y={730} size={flash > 0 ? 70 : 64} parts={[[T`(\textcolor{${PUR}}{2+1})\times(\textcolor{${AMB}}{1+1})`, ft[0]], [T`=3\times2`, ft[2]], [T`=6`, ft[6]]]} />
    </>
  );
};

const Shapes: SceneComponent = ({ scene }) => {
  const rows = ['8', '4\\times2', '2\\times2\\times2'];
  const exps = ['7', '3,\\ 1', '1,\\ 1,\\ 1'];
  const shapes = ['p^7', 'p^3q', 'pqr'];
  const cols = [AMB, PUR, GRN];
  const rt = [wf(scene, 1, 'eight'), wf(scene, 1, 'four'), wf(scene, 1, 'two times two')];
  const et = lin(wf(scene, 2, 'exponents'), wf(scene, 2, 'exponents', 0, 45), 3);
  const st = lin(wf(scene, 2, 'three shapes'), wf(scene, 2, 'shapes'), 3);
  return (
    <>
      <Tx x={120} y={170} tex="8=?" size={110} start={wf(scene, 0, 'backwards')} end={wf(scene, 1, 'eight')} />
      {rows.map((t, i) => (
        <Fragment key={i}>
          <Tx x={160} y={230 + i * 130} tex={t} size={72} start={rt[i]} />
          <Tx x={720} y={230 + i * 130} tex={`\\to\\ ${exps[i]}`} size={72} start={et[i]} color={cols[i]} />
          <Tx x={1250} y={230 + i * 130} tex={shapes[i]} size={80} start={st[i]} color={cols[i]} />
        </Fragment>
      ))}
      <Note x={720} y={140} start={wf(scene, 2, 'take')} color={GREY} size={48}>take 1 off each number</Note>
      <Note x={160} y={680} start={wf(scene, 3, 'different')} color={C.ink} size={56}>p, q, r: different primes</Note>
    </>
  );
};

const Seventh: SceneComponent = ({ scene }) => (
  <>
    <Eq x={120} y={200} size={84} color={AMB} parts={[['2^7', wf(scene, 0, 'two')], ['=128', wf(scene, 0, 'one hundred')]]} />
    <Chip x={780} y={206} start={wf(scene, 0, 'fits')} color={AMB} size={64}><Tex tex="128\le300" size={64} /></Chip>
    <Badge x={1200} y={210} ok start={wf(scene, 0, 'fits', 0, 8)} />
    <Eq x={120} y={430} size={84} color={RED} parts={[['3^7', wf(scene, 1, 'three')], ['=2187', wf(scene, 1, 'over')]]} />
    <Badge x={800} y={440} ok={false} start={wf(scene, 1, 'too')} />
    <Score counts={[{ start: wf(scene, 1, 'one'), value: '1' }, null, null]} />
  </>
);

const Cubes: SceneComponent = ({ scene }) => {
  const e = wf(scene, 3, 'twenty seven', 0, -8);
  const primes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37];
  const pt = lin(wf(scene, 2, 'from'), wf(scene, 2, 'thirty seven'), 11);
  const a = sq(scene, 3, 'two five seven eleven');
  const b = sq(scene, 5, 'eleven four one');
  return (
    <>
      <Tx x={120} y={140} tex={T`p^3\times q`} size={64} start={0} color={PUR} />
      {/* lines 0-2 */}
      <Eq x={120} y={230} size={72} end={e} parts={[['2^3', wf(scene, 0, 'two', 0, 0, 1)], ['=8', wf(scene, 0, 'eight')]]} />
      <Eq x={120} y={340} size={72} end={e} parts={[[T`300\div8`, wf(scene, 1, 'three hundred')], ['=37.5', wf(scene, 1, 'over')]]} />
      <Tx x={900} y={340} tex={T`q\le37`} size={72} start={wf(scene, 1, 'most')} end={e} color={PUR} />
      <Chip x={120} y={460} start={wf(scene, 2, 'two')} end={e} color={GREY} size={52} pad={14} dashed strike>2</Chip>
      {primes.map((p, i) => (
        <Chip key={p} x={230 + primes.slice(0, i).reduce((a, q) => a + (q < 10 ? 76 : 104), 0)} y={460} start={pt[i]} end={e} color={PUR} size={52} pad={14}>{p}</Chip>
      ))}
      <Note x={120} y={565} start={wf(scene, 2, 'eleven')} end={e} color={PUR} size={64}>11 primes</Note>
      {/* line 3: 3^3 */}
      <Tx x={120} y={240} tex="3^3=27" size={72} start={wf(scene, 3, 'twenty seven')} />
      <Chip x={500} y={240} start={wf(scene, 3, 'times')} color={GREY} size={52} pad={14} dashed strike>3</Chip>
      {[2, 5, 7, 11].map((p, i) => <Chip key={p} x={610 + i * 110} y={240} start={a[i]} color={PUR} size={52} pad={14}>{p}</Chip>)}
      <Tx x={500} y={330} tex={T`27\times11=297`} size={52} start={a[3] + 6} color={GREY} />
      <Chip x={1210} y={240} start={wf(scene, 3, 'four')} color={PUR} solid size={52}>+4</Chip>
      {/* line 4: 5^3 */}
      <Tx x={120} y={440} tex="5^3=125" size={72} start={wf(scene, 4, 'twenty five')} />
      <Tx x={500} y={530} tex={T`125\times3=375`} size={56} start={wf(scene, 4, 'only')} color={RED} />
      <Badge x={930} y={536} ok={false} start={wf(scene, 4, 'only', 0, 8)} size={52} />
      <Tx x={500} y={450} tex={T`125\times2=250`} size={56} start={wf(scene, 4, 'two')} color={PUR} />
      <Badge x={930} y={456} ok start={wf(scene, 4, 'fits')} size={52} />
      <Chip x={1210} y={440} start={wf(scene, 4, "that's", 1)} color={PUR} solid size={52}>+1</Chip>
      {/* line 5: 7^3 */}
      <Eq x={120} y={650} size={72} color={RED} parts={[['7^3', wf(scene, 5, 'seven')], ['=343', wf(scene, 5, 'cubed', 0, 4)]]} />
      <Badge x={640} y={662} ok={false} start={wf(scene, 5, 'too')} />
      <Eq x={760} y={650} size={72} lastColor={PUR} parts={[['11', b[0]], ['+4', b[1]], ['+1', b[2]], ['=16', wf(scene, 5, 'sixteen')]]} />
      <Score counts={[{ start: 0, value: '1' }, { start: wf(scene, 5, 'sixteen'), value: '16' }, null]} />
    </>
  );
};

const TCOL = { s: 110, p: 290, pr: 490, n: 1345 };
const PW = (p: number) => (p < 10 ? 40 : 68); // column width of a prime
const PX = (ps: number[], j: number) => TCOL.pr + ps.slice(0, j).reduce((a, p) => a + PW(p), 0);
const TROWS = [
  { st: '2,\\ 3', pr: '6', primes: [5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47] },
  { st: '2,\\ 5', pr: '10', primes: [7, 11, 13, 17, 19, 23, 29] },
  { st: '2,\\ 7', pr: '14', primes: [11, 13, 17, 19] },
  { st: '2,\\ 11', pr: '22', primes: [13] },
  { st: '3,\\ 5', pr: '15', primes: [7, 11, 13, 17, 19] },
  { st: '3,\\ 7', pr: '21', primes: [11, 13] },
];
const Trios: SceneComponent = ({ scene }) => {
  const Y = (k: number) => 215 + k * 92;
  const hd = L(scene, 1, 0);
  const pt = [
    lin(wf(scene, 2, 'five'), wf(scene, 2, 'forty seven'), 13),
    lin(wf(scene, 3, 'seven'), wf(scene, 3, 'twenty nine'), 7),
    sq(scene, 4, 'eleven thirteen seventeen nineteen'),
    [wf(scene, 5, 'thirteen')],
    lin(wf(scene, 6, 'seven'), wf(scene, 6, 'nineteen'), 5),
    sq(scene, 7, 'eleven thirteen'),
  ];
  const prodT = [wf(scene, 1, 'six'), wf(scene, 3, 'ten'), wf(scene, 4, 'fourteen'), wf(scene, 5, 'twenty two'), wf(scene, 6, 'fifteen'), wf(scene, 7, 'twenty one')];
  const cntAt = [wf(scene, 2, "that's", 1), wf(scene, 3, "that's", 1), wf(scene, 4, "that's", 1), wf(scene, 5, "that's", 1), wf(scene, 6, "that's", 1), wf(scene, 7, "that's", 1)];
  const cnts = ['13', '7', '4', '1', '5', '2'];
  const rowLine = [1, 3, 4, 5, 6, 7];
  const lastPrimes = (k: number) => pt[k][pt[k].length - 1];
  const px = (k: number) => PX(TROWS[k].primes, TROWS[k].primes.length) + 24;
  const sum = sq(scene, 9, 'thirteen seven four one five two');
  return (
    <>
      {/* line 0 */}
      <Tx x={120} y={250} tex="p<q<r" size={130} start={wf(scene, 0, 'smallest')} end={hd} color={GRN} />
      <Eq x={120} y={470} size={72} end={hd} parts={[[T`30=2\times3\times5`, wf(scene, 0, 'three', 0, 0, 1)]]} />
      <Note x={120} y={590} start={wf(scene, 0, 'twice')} end={hd} color={GRN} size={56}>listed once</Note>
      {/* table */}
      {[['start', TCOL.s], ['product', TCOL.p], ['last prime', TCOL.pr], ['count', TCOL.n - 50]].map(([t, x]) => (
        <Note key={t as string} x={x as number} y={150} start={hd} color={GREY} size={48}>{t}</Note>
      ))}
      {TROWS.map((r, k) => (
        <Fragment key={k}>
          <Tx x={TCOL.s} y={Y(k)} tex={r.st} size={56} start={L(scene, rowLine[k], 0.03)} />
          <Tx x={TCOL.p} y={Y(k)} tex={r.pr} size={56} start={prodT[k]} color={GRN} />
          {r.primes.map((p, j) => (
            <At key={p} x={PX(r.primes, j)} y={Y(k) + 7} start={pt[k][j]} style={{ fontSize: 48, fontWeight: 900, color: GRN }}>{p}</At>
          ))}
          <At x={TCOL.n} y={Y(k) - 4} start={cntAt[k]} style={{ fontSize: 60, fontWeight: 900, color: GRN }}>{cnts[k]}</At>
        </Fragment>
      ))}
      {/* the limit, before the primes */}
      <Tx x={TCOL.pr} y={Y(0)} tex={T`300\div6=50`} size={52} start={wf(scene, 1, 'three hundred')} end={L(scene, 2, 0)} color={GREY} />
      <Tx x={TCOL.pr} y={Y(1)} tex={T`300\div10=30`} size={52} start={prodT[1] + 12} end={wf(scene, 3, 'from')} color={GREY} />
      <Tx x={TCOL.pr} y={Y(4)} tex={T`300\div15=20`} size={52} start={prodT[4] + 12} end={wf(scene, 6, 'from')} color={GREY} />
      {/* products that are too big, next to the list */}
      <Tx x={px(2)} y={Y(2) + 6} tex={T`14\times23=322`} size={48} start={lastPrimes(2) + 20} color={RED} />
      <Tx x={px(3)} y={Y(3) + 6} tex={T`22\times17=374`} size={48} start={wf(scene, 5, 'only')} color={RED} />
      <Tx x={px(5)} y={Y(5) + 6} tex={T`21\times17=357`} size={48} start={wf(scene, 7, 'only')} color={RED} />
      {/* line 8: the other pairs */}
      {[T`2\times13\times17=442`, T`3\times11\times13=429`, T`5\times7\times11=385`].map((t, i) => (
        <Tx key={i} x={120 + i * 580} y={780} tex={t} size={52} start={wf(scene, 8, 'even') + i * 10} end={L(scene, 9, 0)} color={GREY} />
      ))}
      <Eq x={120} y={770} size={64} lastColor={GRN} parts={[['13', sum[0]], ['+7', sum[1]], ['+4', sum[2]], ['+1', sum[3]], ['+5', sum[4]], ['+2', sum[5]], ['=32', wf(scene, 9, 'thirty two')]]} />
      <Score counts={[{ start: 0, value: '1' }, { start: 0, value: '16' }, { start: wf(scene, 9, 'thirty two'), value: '32' }]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mv = ease(f, L(scene, 0, 0.1), 24);
  const s = sq(scene, 0, 'one plus sixteen plus thirty');
  return (
    <>
      <Score counts={[{ start: 0, value: '1' }, { start: 0, value: '16' }, { start: 0, value: '32' }]} move={mv} />
      <Tx x={608} y={376} tex="+" size={80} start={s[1]} />
      <Tx x={1108} y={376} tex="+" size={80} start={s[3]} />
      <Tx x={500} y={600} tex={T`1+16+32=?`} size={120} start={wf(scene, 0, 'thirty two')} end={wf(scene, 1, 'forty nine')} color={GREY} />
      <Tx x={500} y={600} tex="=\ 49" size={170} start={wf(scene, 1, 'forty nine')} color={GRN} />
      <Answer x={1500} y={700} value="C" start={lineEnd(scene, 1)} chime={CHIME} />
    </>
  );
};

type TT = Record<string, number>;
const TWOS: { tw: string; m: string; n: string; h: string }[] = [
  { tw: '0', m: '×1', n: '8 divisors', h: '10' },
  { tw: '1', m: '×2', n: '4 divisors', h: '27' },
  { tw: '2', m: '×3', n: "3 doesn't go into 8", h: '0' },
  { tw: '3', m: '×4', n: '2 divisors: a prime', h: '11' },
  { tw: '4, 5, 6', m: '×5, ×6, ×7', n: "5, 6, 7 don't fit 8", h: '0' },
  { tw: '7', m: '×8', n: '1 divisor: just 1', h: '1' },
];
const TwoTable: React.FC<{ t: TT; head: number }> = ({ t, head }) => (
  <>
    {[['twos', 120], ['multiplier', 330], ['odd part needs', 760], ['how many', 1450]].map(([h, x]) => (
      <Note key={h as string} x={x as number} y={150} start={head} color={GREY} size={48}>{h}</Note>
    ))}
    {TWOS.map((r, k) => {
      const y = 215 + k * 80;
      const bad = r.h === '0';
      return (
        <Fragment key={k}>
          <At x={120} y={y} start={t[`${k}t`] ?? INF} style={{ fontSize: 56, fontWeight: 900, color: PUR }}>{r.tw}</At>
          <At x={330} y={y} start={t[`${k}m`] ?? INF} style={{ fontSize: 56, fontWeight: 900, color: bad ? RED : AMB }}>{r.m}</At>
          <At x={760} y={y} start={t[`${k}n`] ?? INF} style={{ fontSize: 52, fontWeight: 800, color: bad ? RED : C.ink }}>{r.n}</At>
          <At x={1450} y={y - 4} start={t[`${k}h`] ?? INF} style={{ fontSize: 60, fontWeight: 900, color: bad ? RED : GRN }}>{r.h}</At>
        </Fragment>
      );
    })}
  </>
);

const Odd: SceneComponent = ({ scene }) => {
  const tw = lin(wf(scene, 0, 'twos'), wf(scene, 0, 'twos', 0, 28), 6);
  const t: TT = { '0m': wf(scene, 1, 'odd'), '0n': wf(scene, 1, 'numbers'), '0h': wf(scene, 1, 'ten') };
  tw.forEach((v, k) => { t[`${k}t`] = v; });
  const d = sq(scene, 1, 'five two three');
  return (
    <>
      <TwoTable t={t} head={wf(scene, 0, 'second')} />
      <Eq x={120} y={730} size={52} gap={48} parts={[[T`3\times5\times r\to5`, d[0]], [T`3\times7\times r\to2`, d[1]], [T`27\times\{5,7,11\}\to3`, wf(scene, 1, 'twenty seven')]]} />
    </>
  );
};

const Twos: SceneComponent = ({ scene }) => {
  const t: TT = { '0m': 0, '0n': 0, '0h': 0 };
  for (let k = 0; k < 6; k++) t[`${k}t`] = 0;
  t['1m'] = wf(scene, 0, 'doubles');
  t['1n'] = wf(scene, 0, 'four');
  t['1h'] = wf(scene, 2, 'twenty seven', 0, 0, 1);
  t['2m'] = wf(scene, 3, 'triples');
  t['2n'] = wf(scene, 3, 'multiple');
  t['2h'] = wf(scene, 3, 'none');
  t['3m'] = wf(scene, 4, 'multiplies');
  t['3n'] = wf(scene, 4, 'prime');
  t['3h'] = wf(scene, 4, 'eleven');
  t['4m'] = wf(scene, 5, 'multiply');
  t['4n'] = wf(scene, 5, 'never');
  t['4h'] = wf(scene, 5, 'never', 0, 20);
  t['5m'] = wf(scene, 5, 'seven', 0, 0, 1);
  t['5n'] = wf(scene, 5, 'give');
  t['5h'] = wf(scene, 5, 'one');
  const demo = sq(scene, 0, 'single doubles');
  const pr = sq(scene, 1, 'thirteen seven four and one');
  const l = (i: number) => L(scene, i, 0);
  return (
    <>
      <TwoTable t={t} head={0} />
      <Eq x={120} y={735} size={52} gap={36} end={l(1)} parts={[[T`15:\ 1,\,3,\,5,\,15`, demo[0]], [T`\to\ 2,\,6,\,10,\,30`, demo[1]]]} />
      <Eq x={120} y={735} size={52} gap={40} end={wf(scene, 2, 'twenty seven')} parts={[[T`300\div2=150`, l(1) + 4], [T`3\times q\to13`, pr[0]], [T`5\times q\to7`, pr[1]], [T`7\times q\to4`, pr[2]], [T`11\times q\to1`, pr[4]]]} />
      <Eq x={120} y={735} size={52} gap={44} end={l(3)} parts={[[T`27=3^3`, wf(scene, 2, 'twenty seven')], [T`125=5^3`, wf(scene, 2, 'one')], [T`13+7+4+1+2=27`, wf(scene, 2, 'two')]]} lastColor={GRN} />
      <Eq x={120} y={735} size={52} end={l(5)} parts={[[T`8\times\{3,5,\ldots,37\}`, wf(scene, 4, 'prime')]]} />
      <Eq x={120} y={735} size={52} end={l(6)} parts={[[T`2^7=128`, wf(scene, 5, 'seven twos')]]} color={AMB} />
      <Eq x={120} y={730} size={72} end={wf(scene, 7, 'new')} lastColor={GRN} parts={[['10', wf(scene, 6, 'ten')], ['+27', wf(scene, 6, 'twenty seven')], ['+11', wf(scene, 6, 'eleven')], ['+1', wf(scene, 6, 'one')], ['=49', wf(scene, 6, 'forty nine')]]} />
      <Note x={120} y={740} start={wf(scene, 7, 'new')} color={GRN} size={64}>same numbers, new order</Note>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const head = (letter: string, tex: string, i: number, say: string, end?: number) => (
    <>
      <At x={120} y={150} start={L(scene, i, 0.05)} end={end}><div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 84, fontWeight: 900 }}>{letter}</div></At>
      <Tx x={280} y={150} tex={tex} size={90} start={wf(scene, i, say)} end={end} color={RED} />
    </>
  );
  const e = [L(scene, 1, 0), L(scene, 2, 0), L(scene, 3, 0)];
  const dt = lin(wf(scene, 2, 'one'), wf(scene, 2, 'far'), 3);
  const et = lin(wf(scene, 3, 'one'), wf(scene, 3, 'far'), 6);
  const trio = [T`6\times53=318`, T`10\times31=310`, T`14\times23=322`, T`22\times17=374`, T`15\times23=345`, T`21\times17=357`];
  return (
    <>
      {head('A', '44', 0, 'forty four', e[0])}
      <Eq x={120} y={330} size={64} end={e[0]} parts={[[T`1+11+32=44`, wf(scene, 0, 'only')]]} />
      <Note x={120} y={450} start={wf(scene, 0, 'cubed')} end={e[0]} color={RED} size={52}>missing, because 3 and 5 are not cubed:</Note>
      <Tx x={120} y={540} tex={T`27\times\{2,5,7,11\},\ 125\times2`} size={56} start={wf(scene, 0, 'cubing')} end={e[0]} color={RED} />
      <Eq x={120} y={660} size={64} end={e[0]} parts={[[T`44+5=49`, wf(scene, 0, 'three')]]} color={GREY} />

      {head('B', '47', 1, 'forty seven', e[1])}
      <Eq x={120} y={330} size={64} end={e[1]} parts={[[T`49-2=47`, wf(scene, 1, 'missed')]]} />
      <Tx x={120} y={470} tex={T`2^7=128`} size={64} start={wf(scene, 1, 'seventh')} end={e[1]} color={RED} />
      <Note x={120} y={560} start={wf(scene, 1, 'seventh')} end={e[1]} color={RED} size={52}>missing</Note>
      <Tx x={760} y={470} tex={T`5^3\times2=250`} size={64} start={wf(scene, 1, 'five cubed')} end={e[1]} color={RED} />
      <Note x={760} y={560} start={wf(scene, 1, 'five cubed')} end={e[1]} color={RED} size={52}>missing</Note>

      {head('D', '52', 2, 'fifty two', e[2])}
      {[T`8\times41=328`, T`27\times13=351`, T`125\times3=375`].map((t, i) => (
        <Tx key={i} x={120} y={300 + i * 110} tex={t} size={64} start={dt[i]} end={e[2]} color={RED} />
      ))}
      <Note x={800} y={310} start={dt[2] + 8} end={e[2]} color={RED} size={52}>all over 300</Note>
      <Eq x={120} y={650} size={64} end={e[2]} parts={[[T`49+3=52`, wf(scene, 2, 'each')]]} color={GREY} />

      {head('E', '55', 3, 'fifty five')}
      {trio.map((t, i) => (
        <Tx key={i} x={120 + (i % 3) * 600} y={300 + Math.floor(i / 3) * 110} tex={t} size={56} start={et[i]} color={RED} />
      ))}
      <Note x={120} y={540} start={et[5] + 10} color={RED} size={52}>all over 300</Note>
      <Eq x={120} y={640} size={64} parts={[[T`49+6=55`, wf(scene, 3, 'six')]]} color={GREY} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <QText x={120} y={200} w={1680} size={68} n="100" d="6" m1={wf(scene, 0, 'up')} m2={wf(scene, 0, 'exactly')} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={150} w={1250} size={56} n="100" d="6" m1={0} m2={0} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 3);
  const p4 = lin(wf(scene, 2, 'from'), wf(scene, 2, 'twenty three'), 8);
  const cnt = (y: number, v: string, s: number) => <At x={1700} y={y} start={s} style={{ fontSize: 64, fontWeight: 900, color: GRN }}>{v}</At>;
  const chips = (x: number, y: number, ps: number[], ts: number[]) => ps.map((p, i) => <Chip key={`${y}${p}`} x={x + i * 110} y={y} start={ts[i]} color={GRN} size={52} pad={14}>{p}</Chip>);
  const t9 = lin(wf(scene, 3, 'nine'), wf(scene, 3, 'four'), 4);
  const t25 = [wf(scene, 3, 'twenty five'), wf(scene, 3, 'twenty five', 0, 10)];
  const t49 = [wf(scene, 3, 'forty nine', 0, 8)];
  return (
    <>
      <Tx x={120} y={150} tex={T`6\to p^5`} size={64} start={wf(scene, 0, 'six')} />
      <Tx x={120} y={250} tex={T`3\times2\to p^2q`} size={64} start={wf(scene, 0, 'three times two')} />
      <Tx x={620} y={150} tex={T`2^5=32`} size={64} start={wf(scene, 1, 'two')} color={GRN} />
      <Badge x={960} y={156} ok start={wf(scene, 1, 'thirty two', 0, 4)} size={56} />
      <Tx x={1080} y={150} tex={T`3^5=243`} size={64} start={wf(scene, 1, 'three')} color={RED} />
      <Badge x={1500} y={156} ok={false} start={wf(scene, 1, 'too')} size={56} />
      {cnt(150, '1', wf(scene, 1, 'one'))}
      <Tx x={120} y={345} tex={T`4\times`} size={64} start={wf(scene, 2, 'four')} />
      {chips(300, 350, [3, 5, 7, 11, 13, 17, 19, 23], p4)}
      <Tx x={1200} y={360} tex={T`100\div4=25`} size={48} start={wf(scene, 2, 'prime')} color={GREY} />
      {cnt(350, '8', wf(scene, 2, 'eight'))}
      <Tx x={120} y={440} tex={T`9\times`} size={64} start={t9[0]} />
      {chips(300, 440, [2, 5, 7, 11], t9)}
      {cnt(440, '4', wf(scene, 3, 'four', 0, 4))}
      <Tx x={120} y={530} tex={T`25\times`} size={64} start={t25[0]} />
      {chips(300, 530, [2, 3], t25)}
      {cnt(530, '2', wf(scene, 3, 'two', 0, 4))}
      <Tx x={120} y={620} tex={T`49\times`} size={64} start={t49[0] - 8} />
      {chips(300, 620, [2], t49)}
      {cnt(620, '1', wf(scene, 3, 'one'))}
      <Tx x={120} y={715} tex={T`1+8+4+2+1=?`} size={72} start={wf(scene, 3, 'in')} end={e} color={GREY} />
      <Tx x={120} y={715} tex={T`1+8+4+2+1=16`} size={72} start={e} color={GRN} />
      <Sequence from={e} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const p = [wf(scene, 0, 'find'), wf(scene, 0, 'list'), wf(scene, 0, 'one')];
  return (
    <>
      {['find every shape', 'list from the smallest primes', 'stop at the limit'].map((t, i) => (
        <At key={t} x={120} y={160 + i * 100} start={p[i]} style={{ fontSize: 52, fontWeight: 900, color: '#fff', background: [PUR, GRN, AMB][i], borderRadius: 999, padding: '10px 34px' }}>{t}</At>
      ))}
      {[['p^7', AMB], ['p^3q', PUR], ['pqr', GRN]].map(([t, c], i) => (
        <Tx key={t} x={300 + i * 480} y={540} tex={t} size={90} start={wf(scene, 0, 'shape') + i * 10} color={c} />
      ))}
      <SignOff start={L(scene, 1, 0.05)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': Rule,
  'sol1-shapes': Shapes,
  'sol1-seventh': Seventh,
  'sol1-cubes': Cubes,
  'sol1-trios': Trios,
  'sol1-total': Total,
  'sol2-odd': Odd,
  'sol2-twos': Twos,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: a big 30 with its eight divisors beside three blank "?" cards. No answer, no shapes. */
export const Thumb: React.FC = () => {
  const divs = [1, 2, 3, 5, 6, 10, 15, 30];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Many</span>, <span key="b" style={{ whiteSpace: 'nowrap', color: RED }}>Match?</span>]}>
      <div style={{ position: 'relative', width: 700, height: 620 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 250, height: 250, borderRadius: 40, background: GRN, color: '#fff', fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO }}>30</div>
        {divs.map((v, i) => (
          <div key={v} style={{ position: 'absolute', left: 272 + (i % 4) * 100, top: i < 4 ? 20 : 140, width: 90, height: 96, borderRadius: 24, border: `6px solid ${GRN}`, color: GRN, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO, background: '#fff' }}>{v}</div>
        ))}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ position: 'absolute', left: i * 226, top: 310, width: 200, height: 210, borderRadius: 36, border: `8px dashed ${GREY}`, color: GREY, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: NUNITO }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 550, fontSize: 52, fontWeight: 900, color: '#fff', background: PUR, borderRadius: 999, padding: '2px 34px', fontFamily: NUNITO }}>up to 300</div>
      </div>
    </ThumbFrame>
  );
};
