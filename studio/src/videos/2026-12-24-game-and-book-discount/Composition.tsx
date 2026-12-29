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

export const SLUG = '2026-12-24-game-and-book-discount';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#c77700';
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (words.json). Hyphenated numbers are one token ("twenty-five"). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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

const P = T`\textcolor{${VIO}}{p}`;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; lastColor?: string; end?: number }> = ({ x, y, parts, size = 64, center = false, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : C.ink;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(52, size * 0.85), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};
/** A fraction whose top pieces, bar and bottom each show when spoken. */
const Frac: React.FC<{ top: [string, number][]; bar: number; bot: [string, number]; size?: number }> = ({ top, bar, bot, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.15 }}>
      <span style={{ padding: '0 10px' }}>{top.map(([t, a], i) => <span key={i} style={{ opacity: ease(f, a, 8) }}><Tex tex={t} size={size} /></span>)}</span>
      <span style={{ alignSelf: 'stretch', height: 5, borderRadius: 3, background: C.ink, opacity: ease(f, bar, 8) }} />
      <span style={{ opacity: ease(f, bot[1], 8) }}><Tex tex={bot[0]} size={size} /></span>
    </span>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 54, color = C.ink, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Mult: React.FC<{ n: number }> = ({ n }) => <><V>p</V> = multiple of {n}</>;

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
/** "number of percents = [ ]": the box is empty until `fill`. */
const AnswerRow: React.FC<{ y: number; start: number; fill: number; value: string }> = ({ y, start, fill, value }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= fill;
  return (
    <div style={{ position: 'absolute', left: 960, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', fontSize: 68, fontWeight: 900, opacity: ease(f, start, 10) }}>
      number of percents =
      <span style={{ width: 150, height: 120, boxSizing: 'border-box', borderRadius: 26, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? OK : '#fff', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, transform: `scale(${on ? pop(f, fill) : 1})` }}>{on ? value : ''}</span>
    </div>
  );
};

// ---------- price tags ----------
type Kind = 'game' | 'book' | 'chair' | 'cup';
const KIND: Record<Kind, { label: string; price: string; col: string; d: string }> = {
  game: { label: 'Game', price: '$40', col: C.blue, d: 'M18 18 H46 Q60 18 60 42 Q60 54 50 50 L42 42 H22 L14 50 Q4 54 4 42 Q4 18 18 18 Z M20 24 V36 M14 30 H26 M44 26 V27 M48 33 V34' },
  book: { label: 'Book', price: '$65', col: '#b4530a', d: 'M32 16 Q20 8 6 12 V50 Q20 46 32 54 Q44 46 58 50 V12 Q44 8 32 16 Z M32 16 V54' },
  chair: { label: 'Chair', price: '$80', col: C.blue, d: 'M16 6 V58 M16 34 H48 V58 M16 10 H22 V34' },
  cup: { label: 'Cup', price: '$12', col: '#b4530a', d: 'M10 14 H44 V40 Q44 54 27 54 Q10 54 10 40 Z M44 20 H52 Q58 20 58 28 Q58 38 44 38' },
};
const TW = 420, TH = 116;
const Tag: React.FC<{ kind: Kind; check?: number; pulse?: number }> = ({ kind, check = INF, pulse = INF }) => {
  const f = useCurrentFrame();
  const k = KIND[kind];
  const s = f >= pulse && f < pulse + 24 ? 1 + 0.07 * Math.sin((Math.PI * (f - pulse)) / 24) : 1;
  return (
    <div style={{ position: 'relative', width: TW, height: TH, flex: 'none', transform: `scale(${s})` }}>
      <svg width={TW} height={TH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={`M44 4 H${TW - 24} Q${TW - 4} 4 ${TW - 4} 24 V${TH - 24} Q${TW - 4} ${TH - 4} ${TW - 24} ${TH - 4} H44 L4 ${TH / 2} Z`} fill="#fff" stroke={k.col} strokeWidth={6} strokeLinejoin="round" />
        <circle cx={38} cy={TH / 2} r={9} fill={C.bg} stroke={k.col} strokeWidth={5} />
        <g transform={`translate(62 ${TH / 2 - 30}) scale(0.94)`}><path d={k.d} fill="none" stroke={k.col} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>
      </svg>
      <div style={{ position: 'absolute', left: 138, right: 20, top: 0, height: TH, display: 'flex', alignItems: 'center', justifyContent: 'space-between', whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 48, fontWeight: 800, color: k.col }}>{k.label}</span>
        <span style={{ fontSize: 60, fontWeight: 900 }}>{k.price}</span>
      </div>
      {f >= check && <div style={{ position: 'absolute', right: -18, top: -24, width: 62, height: 62, borderRadius: '50%', background: OK, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, check)})` }}>✓</div>}
    </div>
  );
};
const Sticker: React.FC<{ start?: number; pAt?: number; size?: number }> = ({ start = -99, pAt = INF, size = 58 }) => {
  const f = useCurrentFrame();
  const t = Math.min(1, Math.max(0, (f - start) / 10)); // slaps down from big
  const named = f >= pAt;
  return (
    <span style={{ display: 'inline-block', flex: 'none', width: size * 2.75, textAlign: 'center', opacity: Math.min(1, t * 2), transform: `rotate(-4deg) scale(${(1 + (1 - t) * 0.8) * (named ? 0.85 + 0.15 * pop(f, pAt) : 1)})`, background: VIO, color: '#fff', borderRadius: 999, padding: '4px 0', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.2)' }}>
      −{named ? <i style={{ paddingRight: 4 }}>p</i> : '?'}%
    </span>
  );
};
const Arr = <span style={{ fontSize: 60, fontWeight: 900, color: MET, flex: 'none' }}>→</span>;
/** price tag → −p% → "$ ?" (846 px wide). The discount is "?" until p is introduced. */
const Flow: React.FC<{ x: number; y: number; kind: Kind; pAt?: number; check?: number; pulse?: number }> = ({ x, y, kind, pAt, check, pulse }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 12 }}>
    <Tag kind={kind} check={check} pulse={pulse} />
    {Arr}<Sticker pAt={pAt} />{Arr}
    <span style={{ background: '#fff', border: `5px dashed ${KIND[kind].col}`, borderRadius: 18, padding: '4px 20px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>$ ?</span>
  </div>
);
const Flows: React.FC<{ y: number; a?: Kind; b?: Kind; pAt?: number; checkA?: number; pulseA?: number; pulseB?: number }> = ({ y, a = 'game', b = 'book', pAt, checkA, pulseA, pulseB }) => (
  <>
    <Flow x={60} y={y} kind={a} pAt={pAt} check={checkA} pulse={pulseA} />
    <Flow x={990} y={y} kind={b} pAt={pAt} pulse={pulseB} />
  </>
);

// ---------- question card and the choice row ----------
const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700, lineHeight: 1.36 };
/** Highlighter sweep. The weight never changes, so the lines don't re-wrap. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const mk = (on: number, children: React.ReactNode) => <Hl on={on}>{children}</Hl>;
const QCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number; m6?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF, m6 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: 60, top: y, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
      A store takes the {mk(m1, 'same whole-number percent')} off every item, {mk(m2, 'from 1% to 99%')}. After the discount, a {mk(m3, '40-dollar game')} and a {mk(m4, '65-dollar book')} both cost a {mk(m5, 'whole number of dollars')}. {mk(m6, 'How many different percents')} are possible?
    </div>
  );
};
const VCard: React.FC<{ y: number; w: number; sz: number; t2?: number }> = ({ y, w, sz, t2 = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: 60, top: y, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
      Everything gets the same whole-number percent off, from 1% to 99%. <span style={{ opacity: ease(f, t2, 10) }}>An 80-dollar chair and a 12-dollar cup both end at whole dollars. How many percents work?</span>
    </div>
  );
};
const CHOICES = ['1', '4', '5', '19', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? pop(f, greenAt) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 1%-99% strip ----------
const X0 = 180, X1 = 1470;
const px = (v: number) => X0 + ((v - 1) / 98) * (X1 - X0);
type Lit = [number, number]; // value, frame
/** 1% and 99% sit beside the line's ends. `ticks` = frame the marks at multiples of 5 appear; `hundred` = [shown, crossed out], drawn past the end. */
const Strip: React.FC<{ y: number; start?: number; ticks?: number; lits?: Lit[]; color?: string; above?: boolean; hundred?: [number, number]; pulse99?: number }> = ({ y, start = -99, ticks = INF, lits = [], color = OK, above = false, hundred, pulse99 = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const end = (left: number, w: number, t: string, s = 1) => <div style={{ position: 'absolute', left, width: w, top: y - 32, textAlign: 'center', fontSize: 52, lineHeight: '64px', fontWeight: 900, transform: `scale(${s})` }}>{t}</div>;
  const s99 = f >= pulse99 && f < pulse99 + 30 ? 1 + 0.25 * Math.sin((Math.PI * (f - pulse99)) / 30) : 1;
  const x = hundred && f >= hundred[1];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 12) }}>
      <div style={{ position: 'absolute', left: X0, top: y - 5, width: X1 - X0, height: 10, borderRadius: 5, background: MET }} />
      {end(70, 100, '1%')}{end(X1 + 14, 120, '99%', s99)}
      {f >= ticks && Array.from({ length: 19 }, (_, k) => (k + 1) * 5).map((v, k) => (
        <div key={v} style={{ position: 'absolute', left: px(v) - 3, top: y - 19, width: 6, height: 38, borderRadius: 3, background: MET, opacity: ease(f, ticks + k, 6) }} />
      ))}
      {lits.map(([v, a]) => f >= a && (
        <div key={v}>
          <div style={{ position: 'absolute', left: px(v) - 18, top: y - 18, width: 36, height: 36, borderRadius: '50%', background: color, transform: `scale(${pop(f, a)})` }} />
          <div style={{ position: 'absolute', left: px(v) - 50, width: 100, top: above ? y - 86 : y + 24, textAlign: 'center', fontSize: above ? 48 : 56, lineHeight: '64px', fontWeight: 900, color, opacity: ease(f, a, 6) }}>{v}</div>
        </div>
      ))}
      {hundred && f >= hundred[0] && (
        <div style={{ position: 'absolute', left: X1 + 160, top: y - 42, transform: `scale(${pop(f, hundred[0])})`, background: '#fff', border: `5px solid ${x ? RED : MET}`, borderRadius: 20, padding: '4px 18px', fontSize: 52, lineHeight: '66px', fontWeight: 900, color: x ? RED : C.ink, whiteSpace: 'nowrap' }}>100{x ? ' ✗' : ''}</div>
      )}
    </div>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slap = wf(scene, 0, 'discount');
  const two = wf(scene, 0, 'two');
  const coin = wf(scene, 0, 'no') - 6;
  const cross = wf(scene, 0, 'change');
  const k = ease(f, coin, cross - coin + 14);
  const cx = 620 + 560 * k;
  const big = (x: number, kind: Kind, d: number) => (
    <div style={{ position: 'absolute', left: x, top: 230, transform: 'scale(1.75)', transformOrigin: '0 0' }}>
      <Tag kind={kind} pulse={two + d} />
      <div style={{ position: 'absolute', left: 130, top: 126 }}><Sticker start={slap + d} size={56} /></div>
    </div>
  );
  return (
    <>
      {big(120, 'game', 0)}{big(1050, 'book', 8)}
      {f >= coin && (
        <svg style={{ position: 'absolute', left: cx - 90, top: 640, overflow: 'visible', opacity: ease(f, coin, 6) }} width={180} height={180} viewBox="-90 -90 180 180">
          <g transform={`rotate(${k * 380 - 20})`}>
            <circle r={78} fill="#f7c948" stroke="#c98a0a" strokeWidth={9} />
            <text textAnchor="middle" dominantBaseline="central" fontSize={92} fontWeight={900} fill="#8a5c00">¢</text>
          </g>
          {f >= cross && <path d="M-74 -74 L74 74 M74 -74 L-74 74" stroke={RED} strokeWidth={14} strokeLinecap="round" transform={`scale(${pop(f, cross)})`} />}
        </svg>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={135} w={1800} sz={48} m1={wf(scene, 1, 'same')} m2={wf(scene, 1, 'from')} m3={wf(scene, 2, 'forty-dollar')} m4={wf(scene, 2, 'sixty-five-dollar')} m5={wf(scene, 2, 'whole number')} m6={wf(scene, 3, 'how many')} />
    <ChoiceRow x={60} y={410} size={62} pulses={['one', 'four', 'five', 'nineteen', 'twenty'].map((w) => wf(scene, 4, w))} />
    <Flows y={565} pulseA={wf(scene, 2, 'game')} pulseB={wf(scene, 2, 'book')} />
    <Strip y={765} start={wf(scene, 1, 'from')} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1800} sz={48} />
    <ChoiceRow x={60} y={394} size={56} />
    <Flows y={530} pAt={wf(scene, 0, 'p')} pulseA={wf(scene, 0, 'both')} pulseB={wf(scene, 0, 'both')} />
    <Label x={960} y={685} center size={56} start={wf(scene, 0, 'discount')} end={at(scene, 1)}>discount = <V>p</V>%, the same for both</Label>
    <Chip x={60} y={715} start={wf(scene, 1, 'both')} color={OK} soft size={50}>both prices whole → <V>p</V> is in ✓</Chip>
    <Chip x={990} y={715} start={wf(scene, 1, 'only one')} color={RED} soft size={50}>only one whole → <V>p</V> is out ✗</Chip>
  </>
);

const PauseTags: React.FC<{ y: number; a: Kind; b: Kind; pAt?: number }> = ({ y, a, b, pAt }) => (
  <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', alignItems: 'center', gap: 34 }}>
    <Tag kind={a} /><Tag kind={b} /><Sticker pAt={pAt} size={64} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={130} w={1240} sz={48} />
    <ChoiceRow x={60} y={575} size={54} />
    <PauseTags y={700} a="game" b="book" pAt={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Loss: React.FC<{ scene: Scene; i: number; x?: number; y: number; name: string; nWord: string; n: string; simp: [number, string, string, string, string] }> = ({ scene, i, x = 100, y, name, nWord, n, simp }) => {
  // simp = [line, top word, top number, bottom word, bottom number]; the second "p over" may be in the same line
  const [j, tw, tn, bw, bn] = simp;
  const one = wf(scene, i, 'hundred') - 6;
  const second = j === i ? 1 : 0;
  const pNth = WS(scene, i).slice(0, WS(scene, i).findIndex(([w]) => w === 'times')).filter(([w]) => w === 'p').length;
  const t1 = wf(scene, i, nWord, 0, 0, WS(scene, i).filter(([w]) => w === nWord).length - 1);
  const t2 = wf(scene, j, tw);
  const p2 = wf(scene, j, 'p', 0, 0, second ? pNth + 1 : 0);
  const o2 = wf(scene, j, 'over', 0, 0, second);
  return (
    <Row x={x} y={y} parts={[
      [<span key="n">{name} loses</span>, wf(scene, i, 'loses')], ['=', t1],
      [<Frac key="a" top={[[n, t1], [T`\,\times\,`, wf(scene, i, 'times')], [P, wf(scene, i, 'p', 0, 0, pNth)]]} bar={wf(scene, i, 'over')} bot={['100', one]} />, t1],
      ['=', t2],
      [<Frac key="b" top={[[tn, t2], [P, p2]]} bar={o2} bot={[bn, wf(scene, j, bw)]} />, t2],
    ]} />
  );
};

const SolGame: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const mult = wf(scene, 2, 'multiple');
  const col = (x: number, start: number, head: string, wholeAt: number) => f >= start && (
    <div style={{ position: 'absolute', left: x, top: 400, width: 420, height: 240, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `5px solid ${f >= wholeAt ? OK : '#cfd4e2'}`, textAlign: 'center', paddingTop: 26, opacity: ease(f, start, 8) }}>
      <div style={{ fontSize: 54, fontWeight: 800 }}>{head}</div>
      <div style={{ fontSize: 68, fontWeight: 900, color: OK, marginTop: 14, opacity: ease(f, wholeAt, 8) }}>whole $ ✓</div>
    </div>
  );
  const off = wf(scene, 0, 'amount');
  return (
    <>
      <Flows y={140} pAt={-99} pulseA={wf(scene, 1, 'game')} />
      <Win to={L1}>
        {col(230, wf(scene, 0, 'both prices'), 'price before', wf(scene, 0, 'whole'))}
        <Label x={700} y={470} center size={90} color={MET} start={off}>−</Label>
        {col(750, off, 'taken off', wf(scene, 0, 'must'))}
        <Label x={1220} y={470} center size={90} color={MET} start={off}>=</Label>
        {col(1270, off, 'price after', off + 6)}
      </Win>
      <Win from={L1}>
        <Loss scene={scene} i={1} y={300} name="Game" nWord="forty" n="40" simp={[2, 'two', '2', 'five', '5']} />
        <Label x={100} y={505} start={wf(scene, 2, 'two and')}>2 and 5 share only the factor 1</Label>
        <Chip x={100} y={605} start={mult} color={KIND.game.col} soft size={60}><Mult n={5} /></Chip>
        <Strip y={795} start={mult - 20} ticks={wf(scene, 2, 'five', 0, 0, 2)} />
      </Win>
    </>
  );
};

const SolBook: SceneComponent = ({ scene }) => (
  <>
    <Flows y={140} pAt={-99} checkA={wf(scene, 3, 'happy')} pulseB={wf(scene, 0, 'book')} />
    <Loss scene={scene} i={0} y={300} name="Book" nWord="sixty-five" n="65" simp={[1, 'thirteen', '13', 'twenty', '20']} />
    <Label x={100} y={510} color={AMB} start={wf(scene, 1, 'five')} end={at(scene, 2)}>÷ 5 on the top and the bottom</Label>
    <Label x={100} y={510} start={at(scene, 2)}>13 and 20 share only the factor 1</Label>
    <Chip x={100} y={620} start={wf(scene, 2, 'multiple')} color={KIND.book.col} soft size={60}><Mult n={20} /></Chip>
    <Label x={790} y={616} size={76} color={MET} start={wf(scene, 3, 'multiple', 0, 0, 1)}>→</Label>
    <Chip x={900} y={620} start={wf(scene, 3, 'five', 0, -4)} color={KIND.game.col} soft size={60}>also a multiple of 5</Chip>
    <Strip y={795} ticks={-99} />
  </>
);

const W4 = ['twenty', 'forty', 'sixty', 'eighty'];
const G4 = [20, 40, 60, 80];
const lits4 = (scene: Scene, i: number): Lit[] => W4.map((w, k) => [G4[k], wf(scene, i, w)]);

const Reveal: SceneComponent = ({ scene }) => {
  const four = wf(scene, 2, 'four');
  const m = (s: string) => <span>{s}</span>;
  return (
    <>
      <Strip y={200} ticks={-99} lits={lits4(scene, 0)} hundred={[wf(scene, 0, 'one hundred'), wf(scene, 0, 'past')]} pulse99={wf(scene, 0, 'ninety-nine') - 4} />
      <Confetti x={960} y={420} start={four} seed={4} />
      <AnswerRow y={340} start={wf(scene, 1, 'number')} fill={four} value="4" />
      <ChoiceRow x={400} y={505} size={60} start={at(scene, 1)} greenAt={wf(scene, 2, 'choice b', 1)} />
      <Chip x={60} y={690} start={wf(scene, 3, 'twenty')} color={VIO} size={52}>20% off</Chip>
      <Row x={380} y={690} size={56} lastColor={OK} parts={[[m('Game:'), wf(scene, 3, 'game')], [T`\$40`, wf(scene, 3, 'game')], [T`{} - \$8`, wf(scene, 3, 'eight')], [<span key="r" style={{ fontSize: 56 }}>= $32 ✓</span>, wf(scene, 3, 'thirty-two')]]} />
      <Row x={1130} y={690} size={56} lastColor={OK} parts={[[m('Book:'), wf(scene, 3, 'book')], [T`\$65`, wf(scene, 3, 'book')], [T`{} - \$13`, wf(scene, 3, 'thirteen')], [<span key="r" style={{ fontSize: 56 }}>= $52 ✓</span>, wf(scene, 3, 'fifty-two')]]} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- solution 2: climb in steps ----------
/** A staircase of equal climbs; the last step turns green at `okAt`. */
const Stairs: React.FC<{ x: number; w: number; unit: number; steps: { top: string; foot: string; at: number }[]; okAt: number; color: string }> = ({ x, w, unit, steps, okAt, color }) => {
  const f = useCurrentFrame();
  const BY = 760;
  return (
    <>
      {steps.map((s, i) => {
        if (f < s.at) return null;
        const h = unit * (i + 1) * ease(f, s.at, 10);
        const ok = i === steps.length - 1 && f >= okAt;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * w, top: BY - h, width: w - 14, height: h, borderRadius: '14px 14px 0 0', background: ok ? OK : color, opacity: ok ? 1 : 0.8 }} />
            <div style={{ position: 'absolute', left: x + i * w - 20, top: BY - h - 72, width: w + 26, textAlign: 'center', fontSize: 56, fontWeight: 900, color: ok ? OK : C.ink, whiteSpace: 'nowrap', opacity: ease(f, s.at, 8) }}>{s.top}</div>
            <div style={{ position: 'absolute', left: x + i * w - 20, top: BY + 8, width: w + 26, textAlign: 'center', fontSize: 50, fontWeight: 800, color: '#667085', whiteSpace: 'nowrap', opacity: ease(f, s.at, 8) }}>{s.foot}</div>
          </div>
        );
      })}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const cents = wf(scene, 4, 'cents');
  // whisper marks these numbers late; the offsets are the voice's real starts, read off the waveform (frames 65, 106, 156 of the line)
  const c = [wf(scene, 1, 'forty'), wf(scene, 1, 'eighty'), wf(scene, 1, 'one hundred', 0, -4), wf(scene, 1, 'one hundred', 0, -24, 1), wf(scene, 1, 'two hundred', 0, -18)];
  const j = [wf(scene, 2, 'three'), wf(scene, 3, 'six'), wf(scene, 3, 'nine'), wf(scene, 3, 'thirteen')];
  return (
    <>
      <Win to={L[2]}>
        <div style={{ position: 'absolute', left: 60, top: 140 }}><Tag kind="game" pulse={wf(scene, 0, 'forty')} /></div>
        <Row x={560} y={158} size={68} parts={[[T`1\% \text{ of } \$40`, wf(scene, 0, 'one percent', 0, 0, 1)], [T`= 40 \text{ cents}`, wf(scene, 0, 'forty', 0, 0, 1)]]} />
        <Stairs x={120} w={200} unit={76} color={KIND.game.col} okAt={wf(scene, 1, 'whole')} steps={[40, 80, 120, 160, 200].map((v, i) => ({ top: `${v}¢`, foot: `${i + 1}%`, at: c[i] }))} />
        <Chip x={1230} y={400} start={wf(scene, 1, 'whole')} color={OK} size={56}>game price whole ✓</Chip>
        <Label x={1240} y={520} size={56} start={wf(scene, 1, 'whole at', 1)}>at every fifth step</Label>
      </Win>
      <Win from={L[2]} to={L[5]}>
        <div style={{ position: 'absolute', left: 60, top: 140 }}><Tag kind="book" pulse={wf(scene, 2, 'book')} /></div>
        <Row x={560} y={158} size={68} parts={[[<span key="a">each</span>, wf(scene, 2, 'each jump')], [T`5\%`, wf(scene, 2, 'each jump')], [<span key="b">jump</span>, wf(scene, 2, 'each jump')], [T`= \$3.25 \text{ off}`, j[0]]]} />
        <Stairs x={100} w={260} unit={95} color={KIND.book.col} okAt={j[3]} steps={['$3.25', '$6.50', '$9.75', '$13'].map((v, i) => ({ top: v, foot: `${i + 1} jump${i ? 's' : ''}`, at: j[i] }))} />
        <Label x={1240} y={300} size={56} start={wf(scene, 2, 'each jump')} end={L[4]}>1% of $65 = 65¢</Label>
        <Label x={1240} y={385} size={56} start={j[0]} end={L[4]}>5 × 65¢ = $3.25</Label>
        <Chip x={1230} y={300} start={wf(scene, 4, 'twenty')} color={VIO} size={56}>4 jumps = 20%</Chip>
        {f >= cents && (
          <div style={{ position: 'absolute', left: 1230, top: 440, opacity: ease(f, cents, 8) }}>
            <div style={{ display: 'flex', gap: 22, fontSize: 56, fontWeight: 900 }}>{['.25', '.50', '.75', '.00'].map((t, i) => <span key={t} style={{ width: 118, textAlign: 'center', color: i === 3 ? OK : C.ink }}>{t}</span>)}</div>
            <svg width={560} height={80} style={{ overflow: 'visible' }}>
              <path d="M479 8 V50 H59 V22" fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, cents + 8, 24)} />
              <path d="M59 4 L45 28 H73 Z" fill={VIO} opacity={ease(f, cents + 28, 6)} />
            </svg>
          </div>
        )}
        <Chip x={1230} y={620} start={wf(scene, 4, 'whole')} color={OK} size={52}>book whole ✓</Chip>
        <Label x={1240} y={722} size={54} start={wf(scene, 4, 'whole at', 1)}>at every 20%</Label>
      </Win>
      <Win from={L[5]}>
        <Strip y={260} ticks={-99} lits={lits4(scene, 5)} />
        <Label x={960} y={450} center size={68} color={GRN} start={wf(scene, 5, 'pick')}>When to use it</Label>
        <Chip x={960} y={570} center start={wf(scene, 5, 'money')} color={VIO} soft size={56}>money steps feel friendlier than fractions</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
/** The choice as a white chip; a red line strikes it when the voice says why it fails. */
const TrapHead: React.FC<{ letter: string; value: string; start: number; valueAt: number; strike: number }> = ({ letter, value, start, valueAt, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 110, top: 175, display: 'flex', gap: 26, alignItems: 'center', background: '#fff', border: `6px solid ${RED}`, borderRadius: 24, padding: '4px 34px', fontSize: 76, fontWeight: 900, opacity: ease(f, start, 8) }}>
      <span style={{ color: RED }}>{letter}</span><span style={{ opacity: ease(f, valueAt, 6) }}>{value}</span>
      {f >= strike && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', marginTop: -5, height: 10, borderRadius: 5, background: RED, transform: `rotate(-12deg) scaleX(${ease(f, strike, 10)})`, transformOrigin: '50% 50%' }} />}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const head = (i: number, letter: string, word: string, value: string, strike: number) => <TrapHead letter={letter} value={value} start={L[i]} valueAt={wf(scene, i, word)} strike={strike} />;
  const a0 = wf(scene, 0, 'every'), a1 = wf(scene, 0, 'ninety-five');
  const all: Lit[] = Array.from({ length: 19 }, (_, k) => [(k + 1) * 5, Math.round(a0 + ((a1 - a0) * k) / 18)]);
  const old = (s: number): Lit[] => G4.map((v) => [v, s]);
  const step = wf(scene, 3, 'step');
  const keep = wf(scene, 4, 'keep');
  const Y = 500;
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: 140, width: 1840, height: 690, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 34 }} />
      <Win to={L[2]}>
        {head(0, 'D', 'nineteen', '19', wf(scene, 1, 'not'))}
        <Label x={560} y={195} size={60} start={wf(scene, 0, 'multiple')}>every multiple of 5</Label>
        <Strip y={430} lits={all} color={AMB} above />
        <Chip x={110} y={530} start={wf(scene, 0, 'game')} color={OK} soft size={56}>Game ✓</Chip>
        <Chip x={110} y={665} start={wf(scene, 1, 'seventy-five')} color={RED} soft size={56}>Book ✗</Chip>
        <Row x={480} y={665} size={68} lastColor={RED} parts={[[<span key="a">5% off:</span>, wf(scene, 1, 'five percent')], [T`\$65 - \$3.25`, wf(scene, 1, 'book')], [T`= \$61.75`, wf(scene, 1, 'sixty-one')]]} />
      </Win>
      <Win from={L[2]} to={L[3]}>
        {head(2, 'C', 'five', '5', wf(scene, 2, 'but'))}
        <Strip y={Y} lits={old(L[2])} color={AMB} hundred={[wf(scene, 2, 'one hundred'), wf(scene, 2, 'but')]} pulse99={wf(scene, 2, 'ninety-nine')} />
        <Label x={960} y={670} center size={60} color={RED} start={wf(scene, 2, 'the discount')}>the discount stops at 99%</Label>
      </Win>
      <Win from={L[3]} to={L[4]}>
        {head(3, 'E', 'twenty', '20', wf(scene, 3, 'not'))}
        <Strip y={Y} lits={old(L[3])} color={AMB} />
        {f >= step && (
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
            <path d={`M${px(20)} ${Y - 30} V${Y - 62} H${px(40)} V${Y - 30}`} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, step, 14)} />
          </svg>
        )}
        <Label x={(px(20) + px(40)) / 2} y={Y - 136} center size={56} color={RED} start={step}>step: 20</Label>
        <Label x={960} y={670} center size={60} color={OK} start={wf(scene, 3, 'between')}>the count of percents: 4</Label>
      </Win>
      <Win from={L[4]}>
        {head(4, 'A', 'one', '1', keep)}
        <Strip y={Y} lits={[[20, wf(scene, 4, 'twenty')], [40, keep], [60, keep + 6], [80, keep + 12]]} color={OK} />
        <Label x={960} y={670} center size={60} color={RED} start={wf(scene, 4, 'stopped')} end={keep}>stopped at the first one</Label>
        <Label x={960} y={670} center size={60} color={OK} start={keep}>keep going!</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const n = at(scene, 1);
  return (
    <>
      <VCard y={150} w={1800} sz={58} t2={n} />
      <div style={{ opacity: ease(f, n, 10) }}><Flows y={540} a="chair" b="cup" pAt={-99} pulseA={wf(scene, 1, 'chair')} pulseB={wf(scene, 1, 'cup')} /></div>
      <Strip y={760} start={wf(scene, 0, 'from')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard y={160} w={1240} sz={54} />
    <PauseTags y={670} a="chair" b="cup" pAt={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const three = wf(scene, 4, 'three');
  return (
    <>
      <Win to={L3}>
        <Flows y={135} a="chair" b="cup" pAt={-99} checkA={wf(scene, 2, 'chair agrees', 1)} pulseA={wf(scene, 0, 'chair')} pulseB={wf(scene, 1, 'cup')} />
        <Loss scene={scene} i={0} x={80} y={290} name="Chair" nWord="eighty" n="80" simp={[0, 'four', '4', 'five', '5']} />
        <Chip x={1110} y={325} start={wf(scene, 0, 'multiple')} color={KIND.chair.col} soft size={60}><Mult n={5} /></Chip>
        <Loss scene={scene} i={1} x={80} y={495} name="Cup" nWord="twelve" n="12" simp={[1, 'three', '3', 'twenty-five', '25']} />
        <Chip x={1110} y={530} start={wf(scene, 2, 'multiple')} color={KIND.cup.col} soft size={60}><Mult n={25} /></Chip>
        <Label x={80} y={715} start={at(scene, 2)}>3 and 25 share only the factor 1</Label>
      </Win>
      <Win from={L3}>
        <Chip x={620} y={160} center start={L3} color={KIND.cup.col} soft size={56}><Mult n={25} /></Chip>
        <Chip x={1270} y={160} center start={L3} color={OK} size={56}>Chair ✓ Cup ✓</Chip>
        <Strip y={350} ticks={-99} lits={[[25, wf(scene, 3, 'twenty-five')], [50, wf(scene, 3, 'fifty')], [75, wf(scene, 3, 'seventy-five')]]} hundred={[wf(scene, 3, 'one hundred'), wf(scene, 3, 'too big')]} />
        <Confetti x={960} y={600} start={three} seed={9} />
        <AnswerRow y={560} start={wf(scene, 3, 'number')} fill={three} value="3" />
      </Win>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const fr = wf(scene, 0, 'fraction');
  const m = wf(scene, 0, 'multiple');
  const line = (y: number, kind: Kind, top: string, bot: string, n: number) => (
    <>
      <Label x={140} y={y + 40} size={58} color={KIND[kind].col} start={fr}>{KIND[kind].label}</Label>
      <Row x={330} y={y} size={60} parts={[[<Frac key="f" size={60} top={[[top, fr], [P, fr]]} bar={fr} bot={[bot, fr]} />, fr]]} />
      <Label x={560} y={y + 28} size={76} color={MET} start={m}>→</Label>
      <Chip x={690} y={y + 32} start={m} color={KIND[kind].col} soft size={58}><Mult n={n} /></Chip>
    </>
  );
  return (
    <>
      <Row x={140} y={155} size={76} parts={[[<b key="d">discount =</b>, wf(scene, 0, 'discount')], [<b key="f">fraction</b>, fr], [T`\times ${P}`, wf(scene, 0, 'p')]]} />
      {line(285, 'game', '2', '5', 5)}
      {line(480, 'book', '13', '20', 20)}
      <Chip x={1420} y={412} start={wf(scene, 1, 'work')} color={OK} size={56}>fits both ✓</Chip>
      <Strip y={750} start={at(scene, 1)} ticks={-99} lits={G4.map((v, i): Lit => [v, wf(scene, 1, 'percents') + i * 5])} />
      <SignOff start={at(scene, 2)} text="Check the next sale sign for loose change. Happy shopping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-game': SolGame,
  'sol1-book': SolBook,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail (`<slug>-thumb`): the two tags, a mystery discount and a mystery end price. No strip, no 20, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Loose', <span key="c" style={{ color: RED }}>Change?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 70 }}>
      {(['game', 'book'] as const).map((k) => (
        <div key={k} style={{ position: 'relative', width: 610, height: 250 }}>
          <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(1.42)', transformOrigin: '0 0' }}><Tag kind={k} /></div>
          <div style={{ position: 'absolute', left: 70, top: 172 }}><Sticker size={72} /></div>
          <div style={{ position: 'absolute', left: 310, top: 186, display: 'flex', gap: 24, alignItems: 'center', fontSize: 72, fontWeight: 900, lineHeight: 1.1 }}><span style={{ color: MET }}>→</span>$ ?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);
