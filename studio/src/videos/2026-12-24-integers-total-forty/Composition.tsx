import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-integers-total-forty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const GREY = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json). Hyphenated words stay whole; `nth` = which match. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
type Kind = 'p' | 'z' | 'n' | 'q' | 'd';
const BG: Record<Kind, string> = { p: C.primary, z: GREY, n: C.violet, q: C.card, d: 'transparent' };
const FG: Record<Kind, string> = { p: '#fff', z: '#fff', n: '#fff', q: C.ink, d: C.muted };

/** One number tile centred on (x, y): positive green, zero grey, negative violet, "?" white, "⋯" bare. */
const Tile: React.FC<{ x: number; y: number; t: string; k: Kind; w?: number; at?: number; o?: number; pulse?: number; ring?: string }> = ({ x, y, t, k, w = 110, at: a = -99, o = 1, pulse, ring }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 8);
  if (p <= 0 || o <= 0) return null;
  const b = pulse === undefined || f < pulse || f > pulse + 24 ? 0 : Math.sin((Math.PI * (f - pulse)) / 24);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 50, width: w, height: 100, boxSizing: 'border-box', borderRadius: 18, background: BG[k], border: k === 'q' ? `4px solid ${C.line}` : 'none', color: FG[k], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: p * o, transform: `scale(${(0.8 + 0.2 * p) * (1 + 0.14 * b)})`, boxShadow: ring ? `0 0 0 8px ${ring}` : undefined }}>
      {t}
    </div>
  );
};

/** Half-ellipse over the tiles, joining a number and its opposite. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; start: number; end?: number }> = ({ x1, x2, y, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 10, 10) }} width={1920} height={1080}>
      <path d={`M${x1} ${y} A${(x2 - x1) / 2} ${h} 0 0 1 ${x2} ${y}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 14)} fill="none" stroke={C.blue} strokeWidth={6} />
    </svg>
  );
};

/** A group that fades in at `from` and out by `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -99, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from - 1, 8) * (1 - ease(f, to - 7, 7)) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start = -99, size = 52, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 900, width: 1800, top: y, textAlign: 'center', lineHeight: 1.2, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, ...fadeUp(f, start, 10) }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = C.primary, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center', ...fadeUp(f, start, 10) }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** KaTeX parts on one centred row, each shown from its own frame; a part's slot is reserved, so nothing shifts. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string }> = ({ x, y, parts, size = 66, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 900, width: 1800, top: y, display: 'flex', justifyContent: 'center', gap: 18, whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => <span key={i} style={fadeUp(f, s, 8)}><Tex tex={t} size={size} color={color} /></span>)}
    </div>
  );
};

/** "a + b + c = ?" whose "?" turns into the answer at `ansAt`. */
const CountEq: React.FC<{ y: number; parts: [string, number][]; ans: string; ansAt: number }> = ({ y, parts, ans, ansAt }) => {
  const f = useCurrentFrame();
  const on = f >= ansAt;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, height: 100, whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => <span key={i} style={fadeUp(f, s, 8)}><Tex tex={t} size={72} /></span>)}
      <span style={{ width: 150, textAlign: 'left', transformOrigin: '30% 50%', fontSize: on ? 104 : 80, lineHeight: '100px', fontWeight: 900, color: on ? C.green : C.ink, opacity: ease(f, parts[parts.length - 1][1], 8), transform: `scale(${on ? pop(f, ansAt) : 1})` }}>{on ? ans : '?'}</span>
    </div>
  );
};

/** A labelled read-out: "total 40", "how many ?". The last value whose frame has come is shown. */
const Counter: React.FC<{ x: number; y: number; label: string; vals: [string, number][]; start?: number; color?: string; w?: number }> = ({ x, y, label, vals, start = -99, color = C.ink, w = 430 }) => {
  const f = useCurrentFrame();
  const v = vals.filter(([, a]) => f >= a).pop();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: 110, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.line}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <span style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>{label}</span>
      <span style={{ fontSize: 68, fontWeight: 900, color, minWidth: 90, textAlign: 'center' }}>{v ? v[0] : '?'}</span>
    </div>
  );
};

/** "?" tiles running off both sides of the screen (or of a box `w` wide): nothing to count or measure. */
const Unknown: React.FC<{ y: number; grow?: boolean; x?: number; w?: number }> = ({ y, grow, x = 0, w = 1920 }) => (
  <div style={{ position: 'absolute', left: x, top: y - 60, width: w, height: 120, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)' }}>
    {range(17).map((i) => <Tile key={i} x={w / 2 + (i - 8) * 138} y={60} t="?" k="q" w={122} at={grow ? (Math.abs(i - 8) - 2) * 9 - 8 : -99} />)}
  </div>
);

// ---------- the long strip: 12 slots, zero in slot 6, opposites the same distance from it ----------
const BIG = ['40', '39', '38', '⋯', '2', '1', '0', '−1', '−2', '⋯', '−38', '−39'];
const NEG30 = ['−30', '−29', '−28', '⋯', '−2', '−1', '0', '1', '2', '⋯', '28', '29'];
const POS30 = ['30', '29', '28', '⋯', '2', '1', '0', '−1', '−2', '⋯', '−28', '−29'];
const LX = (i: number) => 190 + 140 * i;
const kindOf = (t: string): Kind => (t === '⋯' ? 'd' : t === '0' ? 'z' : t[0] === '−' ? 'n' : 'p');

const Long: React.FC<{ y: number; items: string[]; from?: (i: number) => number; arcs?: number[]; arcsEnd?: number; dim?: [number, number]; zero?: { dy: number; o: number }; pulse?: Record<number, number>; ring?: Record<number, string> }> = ({ y, items, from = () => -99, arcs = [], arcsEnd, dim = [INF, INF], zero, pulse = {}, ring = {} }) => {
  const f = useCurrentFrame();
  const d = 1 - 0.7 * ease(f, dim[0], 12) * (1 - ease(f, dim[1], 12));
  return (
    <>
      {arcs.map((a, j) => <Arc key={j} x1={LX(5 - j)} x2={LX(7 + j)} y={y - 56} h={37 * (j + 1)} start={a} end={arcsEnd} />)}
      {items.map((t, i) => (
        <Tile key={i} x={LX(i)} y={y + (i === 6 && zero ? zero.dy : 0)} t={t} k={kindOf(t)} w={124} at={from(i)} o={i === 6 ? (zero ? zero.o : 1) : i === 0 ? 1 : d} pulse={pulse[i]} ring={ring[i]} />
      ))}
    </>
  );
};

/** Bracket under slots a..b with a label. */
const Under: React.FC<{ a: number; b: number; y: number; start: number; color: string; children: string }> = ({ a, b, y, start, color, children }) => {
  const f = useCurrentFrame();
  const l = LX(a) - 58, r = LX(b) + 58;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      <div style={{ position: 'absolute', left: l, width: r - l, top: y, height: 20, boxSizing: 'border-box', border: `6px solid ${color}`, borderTop: 'none', borderRadius: '0 0 12px 12px' }} />
      <Label x={(l + r) / 2} y={y + 26} size={50} color={color}>{children}</Label>
    </div>
  );
};

// ---------- question card and choices ----------
/** Highlight without a weight change, so the text never re-wraps. */
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(rgba(12,194,129,0.28), rgba(12,194,129,0.28))`, backgroundSize: `${100 * ease(f, on, 18)}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; variant?: boolean; m?: [number, number, number] }> = ({ x, y, w, sz, variant, m = [INF, INF, INF] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', fontSize: sz, fontWeight: 600, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    A list of consecutive integers <Mark on={m[1]}>({variant ? 'positive' : 'negative'} numbers allowed)</Mark> <Mark on={m[0]}>adds up to <span style={{ whiteSpace: 'nowrap' }}>{variant ? '−30' : '40'}</span></Mark>. What is the <Mark on={m[2]}>largest possible number of integers</Mark> in the list?
  </div>
);

const VALS = ['5', '16', '40', '79', '80'];
const Choices: React.FC<{ cx: number; y: number; w?: number; start?: number; pulses?: number[]; win?: number; trap?: number }> = ({ cx, y, w = 220, start = -99, pulses, win = INF, trap = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - (5 * w + 72) / 2, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {VALS.map((v, i) => {
        const q = pulses ? (f - pulses[i]) / 26 : -1;
        const b = q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0;
        const won = i === 4 && f >= win;
        const bad = trap === i;
        return (
          <div key={v} style={{ position: 'relative', width: w, height: 88, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 56, fontWeight: 800, background: won ? C.green : C.card, color: won ? '#fff' : bad ? C.red : C.ink, border: `5px solid ${won ? C.green : bad ? C.red : b > 0.05 ? C.violet : C.line}`, borderRadius: 20, transform: `scale(${1 + 0.08 * b})`, opacity: trap >= 0 && !bad ? 0.5 : 1 }}>
            <span style={{ fontSize: 48, color: won ? '#fff' : bad ? C.red : C.violet }}>{'ABCDE'[i]}</span>
            {v}
            {won && <span style={{ position: 'absolute', right: -26, top: -30, width: 60, height: 60, borderRadius: 30, background: C.card, border: `5px solid ${C.green}`, boxSizing: 'border-box', color: C.green, fontSize: 48, lineHeight: '48px', textAlign: 'center' }}>✓</span>}
            {bad && <svg style={{ position: 'absolute', inset: 0 }} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1={6} y1={90} x2={94} y2={10} stroke={C.red} strokeWidth={5} vectorEffect="non-scaling-stroke" opacity={0.7} /></svg>}
          </div>
        );
      })}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Unknown y={360} grow />
    <Counter x={640} y={560} label="total" vals={[['40', wf(scene, 0, 'forty')]]} start={wf(scene, 0, 'total')} color={C.primary} w={480} />
    <Counter x={1240} y={560} label="how many" vals={[['?', -99]]} start={wf(scene, 0, 'how many')} color={C.red} w={480} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const like = wf(scene, 2, 'consecutive'), back = at(scene, 4);
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={54} m={[wf(scene, 1, 'adds up'), wf(scene, 3, 'negative'), wf(scene, 4, 'largest')]} />
      <Win to={like + 7}><Unknown y={520} /></Win>
      <Win from={like} to={back + 7}>
        {['5', '6', '7'].map((t, i) => <Tile key={t} x={560 + i * 128} y={520} t={t} k="p" w={116} at={wf(scene, 2, ['five', 'six', 'seven'][i])} />)}
        <div style={{ position: 'absolute', left: 490, top: 455, width: 396, height: 130, boxSizing: 'border-box', border: `5px dashed ${GREY}`, borderRadius: 26 }} />
        <Tag x={1230} y={480} start={wf(scene, 2, 'in a row')}>in a row, no gaps</Tag>
      </Win>
      <Win from={back}><Unknown y={520} /></Win>
      <Choices cx={960} y={700} pulses={['five', 'sixteen', 'forty', 'seventy-nine', 'eighty'].map((w) => wf(scene, 5, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const no = wf(scene, 0, 'biggest');
  return (
    <>
      <QCard x={60} y={130} w={1800} sz={50} />
      <div style={{ position: 'absolute', left: 260, top: 400, width: 640, height: 90, borderRadius: 24, background: '#fdeaea', color: C.red, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, no, 8) }}>
        <span style={{ position: 'relative' }}>the biggest number<span style={{ position: 'absolute', left: -10, top: '52%', height: 7, borderRadius: 4, background: C.red, width: `calc(${100 * ease(f, wf(scene, 0, 'number') + 10, 14)}% + ${20 * ease(f, wf(scene, 0, 'number') + 10, 14)}px)` }} /></span>
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 400, width: 640, height: 90, borderRadius: 24, background: C.primarySoft, color: C.ink, fontSize: 54, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...fadeUp(f, wf(scene, 0, 'most'), 8) }}>
        <span style={{ color: C.green }}>✓</span>the most numbers
      </div>
      <Unknown y={590} />
      <Choices cx={960} y={710} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1120} sz={52} />
    <Unknown y={600} x={60} w={1120} />
    <Choices cx={620} y={710} w={200} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, wf(scene, 1, "let's"), 24);
  const X = (i: number) => (732 + 114 * i) * (1 - slide) + (105 + 114 * i) * slide;
  const Y = 480;
  const said = ['ten', 'nine', 'eight', 'seven', 'six'].map((w) => wf(scene, 0, w));
  const down = wf(scene, 2, 'down'), last = wf(scene, 2, 'five', 1), first = wf(scene, 2, 'five');
  const low = [...['five', 'four', 'three', 'two', 'one', 'zero'].map((w) => wf(scene, 2, w)), wf(scene, 2, 'negative'), down, down + 6, down + 12, last - 6];
  const arc0 = wf(scene, 3, 'cancels'), listing = wf(scene, 3, 'and now');
  const d = 1 - 0.7 * ease(f, wf(scene, 3, 'opposite') + 10, 12) * (1 - ease(f, listing, 12));
  const forty = wf(scene, 0, 'forty');
  return (
    <>
      {range(16).map((i) => {
        const v = 10 - i;
        return <Tile key={i} x={X(i)} y={Y} t={v < 0 ? `−${-v}` : `${v}`} k={v > 0 ? 'p' : v ? 'n' : 'z'} w={106} at={i < 5 ? said[i] : low[i - 5]} o={i < 5 || v === 0 ? 1 : d} />;
      })}
      {range(5).map((i) => f < said[i] + 4 && <div key={i} style={{ position: 'absolute', left: X(i) - 53, top: Y - 50, width: 106, height: 100, boxSizing: 'border-box', border: `5px dashed ${GREY}`, borderRadius: 18 }} />)}
      <Win from={wf(scene, 1, 'more')} to={first + 6}>
        <div style={{ position: 'absolute', left: X(5) - 53, top: Y - 50, width: 106, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.primary}`, borderRadius: 18, color: C.primary, fontSize: 72, fontWeight: 900, lineHeight: '84px', textAlign: 'center' }}>+</div>
      </Win>
      {range(5).map((j) => <Arc key={j} x1={X(9 - j)} x2={X(11 + j)} y={Y - 56} h={52 * (j + 1)} start={arc0 + 7 * j} />)}
      <Counter x={660} y={650} label="total" vals={[['?', -99], ['40', forty], ['?', first], ['40', wf(scene, 3, 'forty')]]} color={C.primary} />
      <Counter x={1260} y={650} label="how many" vals={[['?', -99], ['5', forty], ['?', first], ['16', wf(scene, 3, 'sixteen')]]} w={480} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 385;
  const one = wf(scene, 0, 'just one'), forty = wf(scene, 0, 'forty');
  const mg = ease(f, one, 20);
  const go = wf(scene, 1, 'start');
  const mv = ease(f, go, 22);
  const st = wf(scene, 1, 'stretch'), neg = wf(scene, 1, 'negative');
  const from = (i: number) => (i < 10 ? st + (i - 1) * 4 : i === 10 ? neg : wf(scene, 1, 'thirty-nine'));
  const a1 = wf(scene, 2, 'one'), a39 = wf(scene, 2, 'thirty-nine');
  const cnt = at(scene, 3);
  const n = wf(scene, 3, 'thirty-nine') - 8, z = wf(scene, 3, 'one'), p = wf(scene, 3, 'forty');
  return (
    <>
      {f < one + 20 && range(5).map((i) => <Tile key={i} x={(732 + 114 * i) * (1 - mg) + 960 * mg} y={Y} t={mg < 0.5 ? String(10 - i) : ''} k="p" w={106} />)}
      {f >= one + 12 && f < st && <Tile x={960 * (1 - mv) + LX(0) * mv} y={Y} t={f >= forty ? '40' : '?'} k="p" w={124} at={one + 12} pulse={forty} />}
      {f < go && <Label x={960} y={490} start={one + 20}>only one number left over</Label>}
      {f >= st && <Long y={Y} items={BIG} from={(i) => (i ? from(i) : -99)} arcs={[a1, a1 + 7, a1 + 13, a39 - 4, a39 + 3]} arcsEnd={cnt + 20} dim={[wf(scene, 2, 'cancels'), cnt]} pulse={{ 0: wf(scene, 2, 'forty') }} />}
      <Win from={wf(scene, 2, 'only')} to={cnt + 22}><Label x={960} y={490}>only <span style={{ color: C.primary }}>40</span> is left</Label></Win>
      <Win to={cnt + 22}>
        <Counter x={660} y={640} label="total" vals={[['40', -99], ['?', st], ['40', wf(scene, 2, 'forty')]]} color={C.primary} />
        <Counter x={1260} y={640} label="how many" vals={[['?', -99]]} w={480} />
      </Win>
      <Under a={7} b={11} y={450} start={n} color={C.violet}>39 negatives</Under>
      <Under a={6} b={6} y={450} start={z} color={GREY}>1 zero</Under>
      <Under a={0} b={5} y={450} start={p} color={C.primary}>40 positives</Under>
      {f >= n && <CountEq y={575} parts={[['39', n], ['+\\;1', z], ['+\\;40', p], ['=', wf(scene, 3, 'that')]]} ans="80" ansAt={wf(scene, 4, 'eighty')} />}
      <Choices cx={960} y={725} start={cnt + 22} win={wf(scene, 4, 'e')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// number line: 17 px per integer, every integer is one bar
const nx = (v: number) => 960 + 17 * v;
const Bars: React.FC<{ from: number; to: number; red?: boolean; shown?: number }> = ({ from, to, red, shown = INF }) => (
  <>{range(to - from + 1).map((i) => {
    const v = from + i;
    return i < shown && <rect key={v} x={nx(v) - 6.5} y={450} width={13} height={56} rx={4} fill={red ? C.red : v > 0 ? C.primary : v ? C.violet : GREY} />;
  })}</>
);
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const after = wf(scene, 0, 'after'), top = wf(scene, 1, 'top');
  const w40 = wf(scene, 1, 'forty'), w39 = wf(scene, 3, 'negative');
  const redIn = wf(scene, 2, 'negatives'), redOut = at(scene, 3, 0.45);
  const fill = wf(scene, 4, 'uses');
  const wall = (v: number, a: number) => <rect x={nx(v) + (v > 0 ? 14 : -26)} y={400} width={12} height={150 * ease(f, a, 10)} rx={5} fill={C.ink} />;
  return (
    <>
      <Win to={after + 7}><Label x={960} y={220} size={64}>Can any list be longer?</Label></Win>
      <Win from={after}>
        <Label x={440} y={228} start={after}>left after canceling:</Label>
        {range(3).map((i) => <Tile key={i} x={830 + i * 200} y={260} t={i === 0 && f >= top ? 'top' : '?'} k="p" w={130} at={wf(scene, 0, 'only') + i * 6} pulse={i === 0 ? top : undefined} ring={i === 0 && f >= top ? C.amber : undefined} />)}
        {range(2).map((i) => <Label key={i} x={930 + i * 200} y={224} size={60} start={wf(scene, 0, 'only') + 6 + i * 6}>+</Label>)}
        <Label x={1370} y={224} size={60} start={wf(scene, 0, 'only') + 18}>+ ⋯</Label>
        <Label x={1530} y={224} size={60} start={wf(scene, 0, 'forty')}>= 40</Label>
        <Label x={960} y={325} start={wf(scene, 0, 'positive')} color={C.primary}>all positive</Label>
      </Win>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={140} x2={1780} y1={530} y2={530} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <path d="M165 512 L140 530 L165 548 M1755 512 L1780 530 L1755 548" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <line x1={960} x2={960} y1={514} y2={548} stroke={C.ink} strokeWidth={6} />
        <g opacity={ease(f, redIn, 8) * (1 - ease(f, redOut, 10))}><Bars from={-Math.round(28 * ease(f, wf(scene, 2, "can't"), 36))} to={28} red /></g>
        {wall(40, w40)}
        {wall(-39, w39)}
        <Bars from={-39} to={40} shown={Math.round(80 * ease(f, fill, 60))} />
      </svg>
      <Label x={960} y={556}>0</Label>
      <Label x={nx(40) + 10} y={556} start={w40}>40</Label>
      <Label x={nx(-39) - 20} y={556} start={w39}>−39</Label>
      <Win from={redIn} to={redOut + 10}>
        <Label x={nx(28)} y={556} color={C.red}>top</Label>
        <Label x={nx(-28)} y={556} start={wf(scene, 2, 'far')} color={C.red}>−top</Label>
        <Tag x={960} y={655} start={wf(scene, 2, 'or the')} color={C.red}>everything cancels: total 0</Tag>
      </Win>
      <Label x={nx(40) - 20} y={655} start={w40} size={56}>top ≤ 40</Label>
      <Label x={nx(-39) + 60} y={655} start={w39} size={56}>bottom ≥ −39</Label>
      <Tag x={960} y={750} start={wf(scene, 4, 'nothing')}>nothing is longer than 80</Tag>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 470 + 180 * i;
  const fw = wf(scene, 0, 'forward'), bw = wf(scene, 0, 'backward');
  const up = wf(scene, 1, 'up'), dn = wf(scene, 1, 'down');
  const every = wf(scene, 2, 'every'), same = wf(scene, 2, 'same'), copies = wf(scene, 2, 'two'), times = at(scene, 3), least = wf(scene, 4, 'so');
  const real = wf(scene, 5, 'our'), tip = wf(scene, 6, 'when', 1);
  const row = f >= real ? ['−39', '−38', '−37', '⋯', '38', '39', '40'] : ['first', '?', '?', '⋯', '?', '?', 'last'];
  const k = (t: string): Kind => (t === '⋯' ? 'd' : f >= real ? kindOf(t) : 'q');
  const step = (y: number, a: number, t: string, color: string) => range(6).map((i) => <Label key={t + i} x={X(i) + 90} y={y} start={a + i * 4} color={color}>{t}</Label>);
  return (
    <>
      <Label x={230} y={228} start={wf(scene, 0, 'write')} color={C.muted}>forward</Label>
      <Label x={230} y={368} start={bw} color={C.muted}>backward</Label>
      {[[210, fw], [350, bw]].map(([top, a]) => f < a + 4 && range(7).map((i) => <div key={`${top}-${i}`} style={{ position: 'absolute', left: X(i) - 75, top, width: 150, height: 100, boxSizing: 'border-box', border: `5px dashed ${GREY}`, borderRadius: 18 }} />))}
      {row.map((t, i) => <Tile key={i} x={X(i)} y={260} t={t} k={k(t)} w={150} at={fw + i * 3} pulse={real} />)}
      {[...row].reverse().map((t, i) => <Tile key={i} x={X(i)} y={400} t={t} k={k(t)} w={150} at={bw + i * 3} pulse={real} />)}
      <Win to={same}>
        {step(140, up, '+1', C.primary)}
        {step(460, dn, '−1', C.violet)}
      </Win>
      {range(7).map((i) => i !== 3 && <div key={i} style={{ position: 'absolute', left: X(i) - 86, top: 197, width: 172, height: 266, boxSizing: 'border-box', border: `6px solid ${C.amber}`, borderRadius: 28, opacity: ease(f, every + i * 4, 8) }} />)}
      <Win from={every} to={tip + 7}><Label x={1010} y={474} start={same} color="#b87400">{f >= real ? 'our list: −39 to 40' : 'same sum in every column'}</Label></Win>
      <Win from={copies} to={real}><Eq x={1400} y={650} parts={[['40 + 40', wf(scene, 2, 'copies')], ['=80', wf(scene, 2, 'eighty')]]} /></Win>
      <Win from={times} to={tip + 7}>
        <Eq x={1010} y={560} parts={[['\\text{columns}', wf(scene, 3, 'columns')], ['\\times\\;\\text{column sum}', wf(scene, 3, 'times')], ['=80', wf(scene, 3, 'eighty')]]} />
        <Eq x={620} y={650} parts={[['\\text{column sum} \\ge 1', least]]} />
        <Eq x={620} y={740} parts={[['\\text{columns} \\le 80', wf(scene, 5, 'at most')]]} color={C.green} />
        <Eq x={1400} y={650} parts={[['-39', wf(scene, 5, 'negative')], ['+\\;40', wf(scene, 5, 'plus')], ['=1', wf(scene, 5, 'is')]]} />
        <Eq x={1400} y={740} parts={[['80\\text{ columns} \\times 1 = 80', wf(scene, 5, 'is') + 8]]} />
      </Win>
      <Win from={tip}>
        <div style={{ position: 'absolute', left: 330, top: 560, width: 1360, height: 220, boxSizing: 'border-box', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.35 }}>
          <div>Use this one to be sure</div>
          <div>that nothing longer exists.</div>
        </div>
      </Win>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const out = wf(scene, 0, 'leaves'), back = wf(scene, 1, 'but'), dAt = wf(scene, 0, 'd');
  const lift = ease(f, out, 14) * (1 - ease(f, back, 14));
  const trap = f >= L(4) ? 0 : f >= L(3) ? 1 : f >= L(2) ? 2 : f >= dAt ? 3 : -1;
  const n5 = wf(scene, 3, 'negative'), t10 = wf(scene, 3, 'ten'), s6 = wf(scene, 4, 'six');
  const isnt = wf(scene, 2, 'but');
  const tl = wf(scene, 2, 'total');
  return (
    <>
      {f < L(2) && (
        <>
          <Long y={330} items={BIG} zero={{ dy: -140 * lift, o: 1 - 0.45 * lift }} />
          {lift > 0 && <div style={{ position: 'absolute', left: LX(6) - 62, top: 280, width: 124, height: 100, boxSizing: 'border-box', border: `5px dashed ${C.red}`, borderRadius: 18, opacity: lift }} />}
          <Eq x={960} y={450} parts={[[f < back ? '39 + 40 = 79' : '39 + 1 + 40 = 80', wf(scene, 0, 'seventy-nine')]]} color={f < back ? C.red : C.ink} />
          <Label x={960} y={565} start={wf(scene, 1, 'adds')}>adding 0 keeps the total at 40</Label>
        </>
      )}
      {f >= L(2) && f < L(3) && (
        <>
          <Counter x={600} y={300} label="total" vals={[['40', wf(scene, 2, 'forty')]]} color={C.primary} w={520} />
          <Counter x={1320} y={300} label="how many" vals={[['?', -99], ['40', wf(scene, 2, 'number')]]} color={C.red} w={520} />
          <Label x={946} y={422} size={80} color={C.red} start={isnt}>≠</Label>
          <Label x={600} y={440} start={tl}>what they add to</Label>
          <Label x={1320} y={440} start={wf(scene, 2, 'number')}>how long the list is</Label>
        </>
      )}
      {f >= L(3) && f < L(4) && (
        <>
          {range(16).map((i) => {
            const v = 10 - i, a = Math.round(t10 - ((t10 - n5) * i) / 15);
            return <Tile key={i} x={105 + 114 * i} y={300} t={f >= a ? (v < 0 ? `−${-v}` : `${v}`) : ''} k={v > 0 ? 'p' : v ? 'n' : 'z'} w={106} pulse={i === 0 || i === 15 ? a : undefined} />;
          })}
          <Counter x={660} y={420} label="total" vals={[['40', wf(scene, 3, 'real')]]} color={C.primary} />
          <Counter x={1260} y={420} label="how many" vals={[['16', wf(scene, 3, 'sixteen')]]} w={480} />
          <Tag x={960} y={590} start={t10} color={C.amber}>works, but it isn’t the longest</Tag>
        </>
      )}
      {f >= L(4) && (
        <>
          {range(5).map((i) => <Tile key={i} x={732 + 114 * i} y={300} t={f >= s6 + (4 - i) * 3 ? String(10 - i) : ''} k="p" w={106} />)}
          <Counter x={660} y={420} label="total" vals={[['40', wf(scene, 4, 'first')]]} color={C.primary} />
          <Counter x={1260} y={420} label="how many" vals={[['5', wf(scene, 4, 'five')]]} w={480} />
          <Tag x={960} y={590} start={wf(scene, 4, 'longest')} color={C.amber}>longest with only positive numbers</Tag>
        </>
      )}
      <Choices cx={960} y={715} trap={trap} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1800} sz={56} variant m={[wf(scene, 0, 'adds'), wf(scene, 0, 'positive'), wf(scene, 1, 'largest')]} />
    <Unknown y={540} />
    <Counter x={640} y={660} label="total" vals={[['−30', -99]]} color={C.violet} w={480} />
    <Counter x={1240} y={660} label="how many" vals={[['?', -99]]} color={C.red} w={480} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1120} sz={54} variant />
    <Unknown y={660} x={60} w={1120} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 385;
  const neg = wf(scene, 0, 'negative'), go = wf(scene, 1, 'start'), st = wf(scene, 1, 'stretch'), t29 = wf(scene, 1, 'twenty-nine');
  const mv = ease(f, go, 22);
  const rest = wf(scene, 1, 'all');
  const cnt = at(scene, 2), flip = wf(scene, 4, 'flip');
  const n = wf(scene, 2, 'thirty'), z = wf(scene, 2, 'one'), p = wf(scene, 2, 'twenty-nine');
  return (
    <>
      {f < st && <Tile x={960 * (1 - mv) + LX(0) * mv} y={Y} t={f >= neg ? '−30' : '?'} k={f >= neg ? 'n' : 'q'} w={124} pulse={neg} />}
      <Win to={go + 7}><Label x={960} y={490} start={wf(scene, 0, 'one')}>the one number left over</Label></Win>
      {f >= st && <Long y={Y} items={f >= flip ? POS30 : NEG30} from={(i) => (i === 0 ? -99 : i < 10 ? st + (i - 1) * 2 : i === 10 ? t29 - 4 : t29)} arcs={range(5).map((j) => rest + 3 * j)} arcsEnd={z} dim={[rest + 4, cnt + 10]} pulse={f >= flip ? { 0: flip, 11: flip } : {}} />}
      <Win to={flip + 1}>
        <Counter x={660} y={700} label="total" vals={[['−30', -99], ['?', st], ['−30', wf(scene, 1, 'cancels')]]} color={C.violet} />
        <Counter x={1260} y={700} label="how many" vals={[['?', -99], ['60', wf(scene, 3, 'sixty')]]} w={480} />
        <Under a={0} b={5} y={450} start={n} color={C.violet}>30 negatives</Under>
        <Under a={6} b={6} y={450} start={z} color={GREY}>1 zero</Under>
        <Under a={7} b={11} y={450} start={p} color={C.primary}>29 positives</Under>
      </Win>
      <Win from={flip}><Label x={960} y={476}>every sign flipped<span style={{ opacity: ease(f, wf(scene, 4, 'thirty'), 8) }}>: total <span style={{ color: C.primary }}>30</span></span></Label></Win>
      {f >= n && <CountEq y={575} parts={[['30', n], ['+\\;1', z], ['+\\;29', p], ['=', wf(scene, 2, 'that')]]} ans="60" ansAt={wf(scene, 3, 'sixty')} />}
      <Chime start={lineEnd(scene, 3)} />
      <Label x={960} y={725} size={56} start={wf(scene, 4, 'so')}>top ≤ 30 and bottom ≥ −29</Label>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'opposites'), only = wf(scene, 0, 'leave'), zero = wf(scene, 1, 'zero'), c = wf(scene, 1, 'count');
  return (
    <>
      <Long y={385} items={BIG} arcs={range(5).map((j) => a + 5 * j)} dim={[wf(scene, 0, 'cancel') + 8, INF]} pulse={{ 0: only, 6: c }} ring={f >= zero ? { 6: C.amber } : {}} />
      <Label x={LX(0)} y={450} start={only} color={C.primary}>total</Label>
      <Label x={LX(6)} y={450} start={c} color="#b87400">count me!</Label>
      <Win from={wf(scene, 2, 'your')}>
        <div style={{ position: 'absolute', left: 360, top: 580, width: 1200, height: 190, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.primary}`, borderRadius: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.35 }}>
          <div>total = <span style={{ color: C.primary }}>your age</span></div>
          <div>How long is your list?</div>
        </div>
      </Win>
      <SignOff start={wf(scene, 2, 'until')} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Small,
  'sol1-big': Big,
  'sol1-why': Why,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Forty,', 'But How', <span key="m" style={{ color: C.red }}>Many?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Unknown y={170} w={660} />
      <div style={{ position: 'absolute', left: 90, top: 290, width: 480, height: 190, background: C.card, border: `8px solid ${C.primary}`, borderRadius: 40, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
        <span style={{ fontSize: 80, fontWeight: 800, color: C.muted }}>total</span>
        <span style={{ fontSize: 140, fontWeight: 900, color: C.primary }}>40</span>
      </div>
    </div>
  </ThumbFrame>
);
