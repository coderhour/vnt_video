import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-largest-distinct-by-72';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NINE = C.primary; // the 9 test
const EIGHT = C.violet; // the 8 test
const OK = C.green;
const RED = C.red;
const GREY = '#8a91a0';
const DASH = '#b4bccd';

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of the first word of a spoken phrase in line i (words.json); throws when the phrase isn't there. */
const wf = (s: Scene, i: number, phrase: string) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Fixed offsets read from the audio, for items words.json bunches on one frame (listed in brief.md). */
const fx = (s: Scene, i: number, offs: number[]) => offs.map((o) => s.lines[i].from + o);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
/** Parts on one baseline, each fading in at its own frame (hidden parts keep their room). Strings are KaTeX.
 * '=' waits for the last term, so a half-built row never reads as a false equation. */
type Part = [string | React.ReactNode, number];
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 68, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
        </span>
      ))}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start = -INF, end = INF, size = 56, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = start < 0 ? 1 : ease(f, start, 10);
  return <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: o * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 56, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', lineHeight: 1.25, background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};

/** A group shown from `from` to `to`; neighbours overlap by 8 frames, so the screen never blinks empty. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -INF, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 8) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: (from < 0 ? 1 : ease(f, from, 8)) * (1 - ease(f, to, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const yes = <span style={{ color: OK, fontWeight: 900 }}>✓</span>;
const no = <span style={{ color: RED, fontWeight: 900 }}>✗</span>;

// ---------- digit tiles ----------
const TW = 140, TH = 170, TG = 14;
const SW = 5 * TW + 4 * TG;
type Cell = { t: string; s: number; e?: number; c?: string }; // digit t in colour c from frame s to e
type Lit = { i: number[]; from: number; to?: number; c: string };
const Strip: React.FC<{ y: number; cx?: number; scale?: number; cells?: Cell[][]; lit?: Lit[]; end?: number }> = ({ y, cx = 960, scale = 1, cells = [], lit = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - (SW * scale) / 2, top: y, display: 'flex', gap: TG, transformOrigin: '0 0', transform: `scale(${scale})` }}>
      {range(5).map((i) => {
        const d = (cells[i] ?? []).find((c) => f >= c.s && f < (c.e ?? INF));
        const l = lit.find((q) => q.i.includes(i) && f >= q.from && f < (q.to ?? INF));
        const bump = d && d.s > 0 ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, (f - d.s) / 12)) : 1;
        return (
          <div key={i} style={{ width: TW, height: TH, boxSizing: 'border-box', borderRadius: 24, border: l ? `8px solid ${l.c}` : d ? `6px solid ${C.ink}` : `6px dashed ${DASH}`, background: l ? `linear-gradient(${l.c}22, ${l.c}22), #fff` : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900, color: d?.c ?? C.ink, transform: `scale(${bump})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {d?.t}
          </div>
        );
      })}
    </div>
  );
};
/** A whole number in the tiles, there from the start. */
const whole = (n: string): Cell[][] => n.split('').map((t) => [{ t, s: -1 }]);

/** The digits 0-9; `used` ones fade from their frame, `lit` ones turn violet. */
const Tray: React.FC<{ y: number; used?: Record<number, number>; lit?: Record<number, number>; float?: boolean }> = ({ y, used = {}, lit = {}, float = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(10).map((d) => {
        const on = f >= (lit[d] ?? INF);
        return (
          <div key={d} style={{ position: 'absolute', left: 960 + (d - 4.5) * 124 - 52, top: y + (float ? 14 * Math.sin(f / 14 + d * 1.9) : 0), width: 104, height: 104, boxSizing: 'border-box', borderRadius: '50%', background: on ? EIGHT : '#fff', border: `5px solid ${on ? EIGHT : C.line}`, color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, opacity: 1 - 0.8 * ease(f, used[d] ?? INF / 2, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{d}</div>
        );
      })}
    </>
  );
};

// ---------- question cards, choices ----------
const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
type CardProps = { word?: string; w?: number; sz?: number; y?: number; m1?: number; m2?: number; m3?: number };
const QCard: React.FC<CardProps> = ({ word = 'largest', w = 1780, sz = 56, y = 130, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: 70, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4 }}>
    What is the {mk(m1, word)} five-digit number that is {mk(m2, <span style={{ whiteSpace: 'nowrap' }}>divisible by 72</span>)} and has {mk(m3, 'five different digits')}?
  </div>
);

const CHOICES = ['98568', '98640', '98712', '98730', '98760'];
const CW = 340, CH = 92;
type Win2 = [number, number];
/** Fixed slots, so nothing shifts. `on` = violet frame while a choice is read, `red` = the trap on screen, `strike` = crossed out from. */
const Choices5: React.FC<{ y: number; twoRows?: boolean; on?: Win2[]; tail?: number[]; red?: (Win2 | undefined)[]; strike?: (number | undefined)[]; greenC?: boolean }> = ({ y, twoRows = false, on = [], tail = [], red = [], strike = [], greenC = false }) => {
  const f = useCurrentFrame();
  const inW = (w?: Win2) => !!w && f >= w[0] && f < w[1];
  return (
    <>
      {CHOICES.map((c, i) => {
        const x = twoRows ? 70 + (i % 3) * 420 : 70 + i * (CW + 20);
        const isR = inW(red[i]);
        const good = greenC && i === 2;
        const col = good ? OK : isR ? RED : inW(on[i]) ? EIGHT : 'transparent';
        const ul = f >= (tail[i] ?? INF);
        const st = strike[i];
        return (
          <div key={c} style={{ position: 'absolute', left: x, top: y + (twoRows && i > 2 ? CH + 20 : 0), width: twoRows ? 400 : CW, height: CH, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${col}`, background: good ? OK : C.card, color: good ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 48, color: good ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ display: 'flex', lineHeight: 1.1 }}>{c.slice(0, 2)}<span style={{ borderBottom: `6px solid ${ul ? EIGHT : 'transparent'}` }}>{c.slice(2)}</span></span>
            {st !== undefined && f >= st && <div style={{ position: 'absolute', left: 88, top: CH / 2 - 9, height: 7, width: 220 * ease(f, st, 10), background: RED, borderRadius: 4 }} />}
          </div>
        );
      })}
    </>
  );
};

// ---------- the four endings ----------
const RY = (i: number) => 372 + i * 114;
type End = { t: string; s: number; bad?: number; ok?: number; grey?: number };
const Endings: React.FC<{ x: number; items: End[] }> = ({ x, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map(({ t, s, bad = INF, ok = INF, grey = INF }, i) => {
        if (f < s) return null;
        const c = f >= ok ? OK : f >= bad ? RED : f >= grey ? DASH : C.ink;
        return <div key={t} style={{ position: 'absolute', left: x - 95, top: RY(i), width: 190, height: 98, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${c}`, background: f >= ok ? `${OK}22` : '#fff', color: c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, letterSpacing: 6, transform: `scale(${s < 0 ? 1 : pop(f, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{t}</div>;
      })}
    </>
  );
};

/** Whole-number line lo..hi: ticks, end labels when spoken, one lit total. */
const NumLine: React.FC<{ y: number; lo: number; hi: number; start: number; ends: [number, number]; mark: number; markAt: number }> = ({ y, lo, hi, start, ends, mark, markAt }) => {
  const f = useCurrentFrame();
  const x0 = 140, x1 = 1240;
  const px = (v: number) => x0 + ((v - lo) / (hi - lo)) * (x1 - x0);
  const p = ease(f, start, 20);
  const num = (v: number, s: number, c: string) => <div key={v} style={{ position: 'absolute', left: px(v) - 60, top: y + 28, width: 120, textAlign: 'center', fontSize: 60, fontWeight: 900, color: c, opacity: ease(f, s, 8) }}>{v}</div>;
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: GREY }} />
      {range(hi - lo + 1).map((k) => <div key={k} style={{ position: 'absolute', left: px(lo + k) - 3, top: y - 16, width: 6, height: 32, borderRadius: 3, background: GREY, opacity: k / (hi - lo) <= p ? 1 : 0 }} />)}
      {num(lo, ends[0], C.ink)}
      {num(hi, ends[1], C.ink)}
      <div style={{ position: 'absolute', left: px(mark) - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: NINE, transform: `scale(${pop(f, markAt)})` }} />
      {num(mark, markAt, NINE)}
    </>
  );
};

// ---------- intro, question, asked, pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Tray y={180} float />
    <Strip y={380} />
    <Label x={960} y={590} size={64} start={wf(scene, 0, 'as big as')}>as big as you can</Label>
    <Chip x={960} y={700} size={68} color={RED} start={wf(scene, 0, 'but')}>The catch: divisible by 72</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const b = wf(scene, 3, 'choice b'), d = wf(scene, 4, 'choice d'), e = wf(scene, 4, 'choice e');
  const L3 = at(scene, 3), L4 = at(scene, 4);
  return (
    <>
      <QCard m1={wf(scene, 1, 'largest')} m2={wf(scene, 1, 'divisible')} m3={wf(scene, 2, 'five different')} />
      <Choices5 y={390} on={[[L3, b], [b, L4], [L4, d], [d, e], [e, scene.frames - 40]]} tail={[INF, INF, wf(scene, 4, 'seven hundred twelve'), wf(scene, 4, 'seven hundred thirty'), wf(scene, 4, 'seven hundred sixty')]} />
      <Strip y={570} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const n = wf(scene, 0, 'no digit'), out = wf(scene, 1, 'one number'), big = wf(scene, 1, 'want the');
  const four: Cell[] = [{ t: '4', s: wf(scene, 0, 'digits'), e: out, c: RED }];
  return (
    <>
      <QCard sz={54} m1={wf(scene, 1, 'largest')} />
      <Choices5 y={350} />
      <Strip y={490} cells={[[], four, [], four, []]} lit={[{ i: [1, 3], from: n, to: out, c: RED }]} />
      <Label x={960} y={700} size={64} color={RED} start={n} end={out + 7}>no repeats ✗</Label>
      <Label x={960} y={700} size={64} color={C.ink} start={big}>we want the largest one</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} />
    <Choices5 y={415} twoRows />
    <Strip y={660} cx={690} scale={0.85} />
    <Countdown scene={scene} seconds={5} x={1600} y={450} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SY = 140;
const TestRow: React.FC<{ y: number; n: 8 | 9; start: number; text: string; textAt: number }> = ({ y, n, start, text, textAt }) => (
  <>
    <Chip x={330} y={y} start={start} color={n === 8 ? EIGHT : NINE} size={64}>{n} test</Chip>
    <Label x={500} y={y + 12} size={64} start={textAt} center={false}>{text}</Label>
  </>
);

const Tests: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Strip y={SY} lit={[{ i: range(5), from: wf(scene, 2, 'all the digits'), to: L3, c: NINE }, { i: [2, 3, 4], from: wf(scene, 3, 'last three'), c: EIGHT }]} />
      <Win to={L2}>
        <Eq x={960} y={345} center size={110} parts={[['72', -1], ['=', wf(scene, 0, 'nine and')], [T`\textcolor{#7b61ff}{8}`, wf(scene, 0, 'eight times')], [T`\times\: \textcolor{#0cc281}{9}`, wf(scene, 0, 'nine and')]]} />
        <Label x={960} y={520} start={wf(scene, 0, 'share')}>8 and 9 share no factor bigger than 1</Label>
        <Chip x={420} y={660} start={wf(scene, 1, 'eight test')} color={EIGHT} size={64}>8 test ✓</Chip>
        <Label x={640} y={672} size={64} start={wf(scene, 1, 'and the')}>+</Label>
        <Chip x={860} y={660} start={wf(scene, 1, 'nine test')} color={NINE} size={64}>9 test ✓</Chip>
        <Label x={1080} y={672} size={64} start={wf(scene, 1, 'is divisible')}>→</Label>
        <Chip x={1440} y={660} start={wf(scene, 1, 'divisible')} color={C.ink} size={64}>divisible by 72</Chip>
      </Win>
      <TestRow y={400} n={9} start={L2 + 4} text="all digits add to a multiple of 9" textAt={wf(scene, 2, 'digits must')} />
      <TestRow y={540} n={8} start={L3 + 4} text="last 3 digits make a multiple of 8" textAt={wf(scene, 3, 'last three')} />
      <Eq x={500} y={690} size={64} parts={[['1000', wf(scene, 3, 'one thousand')], [T`= 8 \times 125`, wf(scene, 3, 'is a multiple')]]} />
    </>
  );
};

/** Column x of the endings: right in the "nine" step, sliding left for the 8 test. */
const COLR = 1560, COLL = 330;

const Nine: SceneComponent = ({ scene }) => {
  const [n, e, s] = fx(scene, 0, [124, 148, 164]);
  const [p30, p21, p12, p03] = fx(scene, 3, [94, 136, 176, 220]);
  const L3 = at(scene, 3);
  const six = wf(scene, 1, 'six'), five = wf(scene, 1, 'five');
  const line = wf(scene, 2, 'is between'); // not L2: '= 6 + 5' needs its 2 s
  return (
    <>
      <Strip y={SY} cells={[[{ t: '9', s: n }], [{ t: '8', s: e }], [{ t: '7', s }]]} lit={[{ i: [3, 4], from: wf(scene, 3, 'last two'), c: NINE }]} />
      <Win to={line}>
        <Tray y={370} used={{ 9: n, 8: e, 7: s }} lit={{ 6: six, 5: five }} />
        <Eq x={960} y={520} center size={76} parts={[['9 + 8 + 7', wf(scene, 1, 'those')], ['= 24', wf(scene, 1, 'twenty four')]]} />
        <Eq x={960} y={660} center size={76} parts={[[<span style={{ fontSize: 60 }}>other two digits: at most</span>, wf(scene, 1, 'other two')], ['11', wf(scene, 1, 'eleven')], ['= 6 + 5', five]]} />
      </Win>
      <Win from={line}>
        <Label x={690} y={360} start={line} size={60}>total of all five digits</Label>
        <NumLine y={490} lo={24} hi={35} start={line} ends={[wf(scene, 2, 'twenty four'), wf(scene, 2, 'thirty five')]} mark={27} markAt={wf(scene, 2, 'twenty seven')} />
        <Eq x={690} y={680} center size={76} end={L3 + 4} parts={[['24 + 11', wf(scene, 2, 'and thirty')], ['= 35', wf(scene, 2, 'thirty five')]]} />
        <Eq x={690} y={680} center size={76} parts={[['27 - 24', wf(scene, 3, 'the last')], ['= 3', wf(scene, 3, 'three')]]} />
      </Win>
      <Endings x={COLR} items={[{ t: '30', s: p30 }, { t: '21', s: p21 }, { t: '12', s: p12 }, { t: '03', s: p03 }]} />
    </>
  );
};

const Arrow: React.FC<{ x: number; start: number; end: number; len: number }> = ({ x, start, end, len }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = RY(0) + 20 + len * ease(f, start, 30);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x} x2={x} y1={RY(0) + 10} y2={h} stroke={GREY} strokeWidth={10} strokeLinecap="round" />
      <path d={`M${x - 24} ${h - 4} L${x} ${h + 26} L${x + 24} ${h - 4} Z`} fill={GREY} />
    </svg>
  );
};

const Eight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L4 = at(scene, 4);
  const x = COLR + (COLL - COLR) * ease(f, 0, 26);
  const bad0 = wf(scene, 1, 'fails'), bad1 = wf(scene, 2, 'fails'), ok = wf(scene, 3, 'passes');
  const ans = wf(scene, 5, 'seven hundred twelve'), c = wf(scene, 5, "that's");
  const q = (t: string): Cell[] => [{ t: '?', s: L4, e: ans, c: GREY }, { t, s: ans, c: OK }];
  return (
    <>
      <Confetti x={960} y={230} start={ans} seed={5} />
      <Strip y={SY} cells={[...whole('987'), q('1'), q('2')]} lit={[{ i: range(5), from: ans, c: OK }, { i: [2, 3, 4], from: wf(scene, 0, 'eight test'), to: L4, c: EIGHT }]} />
      <Chip x={1600} y={180} start={wf(scene, 0, 'eight test')} end={L4} color={EIGHT} size={64}>8 test</Chip>
      <Arrow x={170} start={wf(scene, 0, 'from largest')} end={L1 + 7} len={380} />
      <Label x={460} y={RY(0) + 14} start={wf(scene, 0, 'largest')} end={L1} center={false}>largest</Label>
      <Label x={460} y={RY(3) + 14} start={wf(scene, 0, 'smallest')} end={L1} center={false}>smallest</Label>
      <Endings x={x} items={[{ t: '30', s: -1, bad: bad0 }, { t: '21', s: -1, bad: bad1 }, { t: '12', s: -1, ok }, { t: '03', s: -1, grey: L4 }]} />
      <Eq x={470} y={RY(0) + 4} size={70} parts={[['730', L1], ['=', wf(scene, 1, 'two')], ['8', wf(scene, 1, 'eight')], [T`\times\: 91`, wf(scene, 1, 'ninety one')], [T`+\: 2`, wf(scene, 1, 'two')], [no, bad0]]} />
      <Eq x={470} y={RY(1) + 4} size={70} parts={[['721', at(scene, 2)], [<span>is odd</span>, wf(scene, 2, 'odd')], [no, bad1]]} />
      <Eq x={470} y={RY(2) + 4} size={70} parts={[['712', at(scene, 3)], ['=', wf(scene, 3, 'eighty nine')], ['8', wf(scene, 3, 'eight')], [T`\times\: 89`, wf(scene, 3, 'eighty nine')], [yes, ok]]} />
      <Chip x={1530} y={390} start={c} color={OK} size={76}>C&nbsp; 98712 ✓</Chip>
      <Label x={1530} y={580} size={64} start={wf(scene, 6, 'any other')}>986…, 985…, 976…</Label>
      <Label x={1530} y={680} size={60} start={wf(scene, 6, 'smaller')}>all smaller than 987</Label>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = fx(scene, 0, [168, 187, 201, 220, 236]);
  const land = wf(scene, 2, 'ninety eight'), first = wf(scene, 3, 'first'), L4 = at(scene, 4);
  const cells: Cell[][] = '98765'.split('').map((t, i) => (i < 3 ? [{ t, s: d[i] }] : [{ t, s: d[i], e: land }, { t: '12'[i - 3], s: land, c: OK }]));
  const X0 = 560, X1 = 1360, y = 745;
  const p = ease(f, first, 40);
  const dot = X1 - (X1 - X0) * p;
  return (
    <>
      <Strip y={SY} cells={cells} lit={[{ i: range(5), from: wf(scene, 3, 'digits'), c: OK }]} />
      <Win to={at(scene, 1) - 8}>
        <Tray y={450} used={{ 9: d[0], 8: d[1], 7: d[2], 6: d[3], 5: d[4] }} />
      </Win>
      <Label x={960} y={340} start={wf(scene, 0, 'the largest')} end={land + 7}>largest five-digit number, all digits different</Label>
      <Eq x={960} y={430} center size={80} parts={[['98765', wf(scene, 1, 'divide it')], [T`\div\: 72`, wf(scene, 1, 'seventy two')], [<span>→ 1371 times,</span>, wf(scene, 1, 'one thousand')], [<span style={{ color: RED }}>53 left over</span>, wf(scene, 1, 'fifty three')]]} />
      <Eq x={960} y={535} center size={80} parts={[['98765', wf(scene, 2, 'take')], [T`-\: \textcolor{#ef4343}{53}`, wf(scene, 2, 'fifty three')], [T`= \textcolor{#21c45d}{98712}`, land]]} />
      <Win from={at(scene, 3)} to={L4}>
        <div style={{ position: 'absolute', left: X0 - 60, top: y - 4, width: X1 - X0 + 120, height: 8, borderRadius: 4, background: GREY }} />
        {[X0, X1].map((x) => <div key={x} style={{ position: 'absolute', left: x - 3, top: y - 18, width: 6, height: 36, borderRadius: 3, background: GREY }} />)}
        <Label x={X1} y={y + 24} start={at(scene, 3)}>98765</Label>
        <Label x={X0} y={y + 24} color={OK} start={first + 30}>98712 = 72 × 1371</Label>
        <div style={{ position: 'absolute', left: dot, top: y - 7, width: X1 - dot, height: 14, borderRadius: 7, background: RED }} />
        <div style={{ position: 'absolute', left: dot - 22, top: y - 22, width: 44, height: 44, borderRadius: '50%', background: p === 1 ? OK : RED }} />
        <Label x={(X0 + X1) / 2} y={y - 84} color={RED} start={first + 10}>53 down</Label>
      </Win>
      <Chip x={1610} y={185} start={wf(scene, 3, 'same answer')} color={OK} size={60}>Same: C ✓</Chip>
      <Label x={960} y={720} size={60} start={L4 + 4}>Pick this when long division feels quicker</Label>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- traps ----------
type Trap = { n: string; from: number; to: number; e8: Part[]; ok8: boolean; m8: number; e9: Part[]; ok9: boolean; m9: number; note: React.ReactNode; noteAt: number; lit?: Lit[] };
const TrapCard: React.FC<{ t: Trap }> = ({ t }) => (
  <Win from={t.from} to={t.to}>
    <Strip y={265} scale={0.95} cells={whole(t.n)} lit={t.lit} />
    <Chip x={400} y={465} start={-100} color={EIGHT} size={60}>8 test</Chip>
    <Eq x={580} y={463} size={72} parts={[...t.e8, [t.ok8 ? yes : no, t.m8]]} />
    <Chip x={400} y={590} start={-100} color={NINE} size={60}>9 test</Chip>
    <Eq x={580} y={588} size={72} parts={[...t.e9, [t.ok9 ? yes : no, t.m9]]} />
    <Label x={960} y={735} size={64} color={RED} start={t.noteAt}>{t.note}</Label>
  </Win>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = range(4).map((i) => at(scene, i)).concat(INF);
  const e8 = wf(scene, 0, 'eight test'), e30 = wf(scene, 0, 'thirty');
  const d9 = wf(scene, 1, 'nine test'), d7 = wf(scene, 1, 'seven hundred'), dx = wf(scene, 1, "isn't");
  const bp = wf(scene, 2, 'passes'), be = wf(scene, 2, 'everything'), bn = wf(scene, 2, 'not the'), b72 = wf(scene, 2, 'seventy two');
  const am = wf(scene, 3, 'multiple'), a72 = wf(scene, 3, 'seventy two'), a8 = wf(scene, 3, 'digit eight');
  const traps: Trap[] = [
    { n: '98760', from: -INF, to: L[1], e8: [[T`760 = 8 \times 95`, e8]], ok8: true, m8: e8 + 6, e9: [['9 + 8 + 7 + 6 + 0', wf(scene, 0, 'its digits')], [T`= \textcolor{#ef4343}{30}`, e30]], ok9: false, m9: e30 + 8, note: '30 is not a multiple of 9', noteAt: e30 + 8 },
    { n: '98730', from: L[1], to: L[2], e8: [['730', d7], [T`= 8 \times 91 + 2`, dx]], ok8: false, m8: dx + 6, e9: [['9 + 8 + 7 + 3 + 0 = 27', d9]], ok9: true, m9: d9 + 6, note: '730 is not a multiple of 8', noteAt: dx + 6 },
    { n: '98640', from: L[2], to: L[3], e8: [[T`640 = 8 \times 80`, bp]], ok8: true, m8: bp + 4, e9: [['9 + 8 + 6 + 4 + 0 = 27', be]], ok9: true, m9: be + 4, note: <span>not the largest<Late start={b72}>: 98712 − 72 = 98640</Late></span>, noteAt: bn },
    { n: '98568', from: L[3], to: INF, e8: [[T`568 = 8 \times 71`, am]], ok8: true, m8: am + 4, e9: [['9 + 8 + 5 + 6 + 8 = 36', a72]], ok9: true, m9: a72 + 4, note: 'the digit 8 is there twice', noteAt: a8, lit: [{ i: [1, 4], from: a8, c: RED }] },
  ];
  return (
    <>
      <Choices5 y={140} greenC red={[[L[3], INF], [L[2], L[3]], undefined, [L[1], L[2]], [-1, L[1]]]} strike={[a8, bn, undefined, dx + 6, e30 + 8]} />
      {traps.map((t) => <TrapCard key={t.n} t={t} />)}
    </>
  );
};
const Late: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, start, 8) }}>{children}</span>;
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard word="smallest" w={1720} y={150} sz={56} m1={wf(scene, 0, 'smallest')} m2={wf(scene, 1, 'divisible')} m3={wf(scene, 1, 'five different')} />
    <Tray y={420} />
    <Strip y={590} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard word="smallest" w={1240} sz={60} y={150} />
    <Strip y={550} cx={690} />
    <Countdown scene={scene} seconds={5} x={1600} y={450} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [o, z, t] = [wf(scene, 0, 'one'), wf(scene, 0, 'zero'), wf(scene, 0, 'two')];
  const [p69, p78, p87, p96] = fx(scene, 3, [46, 87, 131, 178]);
  const line = wf(scene, 2, 'between'), L4 = at(scene, 4), L5 = at(scene, 5);
  const [w3, w4, w9, w8] = [wf(scene, 1, 'three'), wf(scene, 1, 'four'), wf(scene, 1, 'nine'), wf(scene, 1, 'eight')];
  const sub = wf(scene, 2, 'and the last');
  const odd = wf(scene, 4, 'odd'), six = wf(scene, 4, 'six'), ok = wf(scene, 5, 'passes'), so = wf(scene, 5, 'so the');
  const ans = wf(scene, 6, 'two hundred');
  const q = (d: string): Cell[] => [{ t: '?', s: so, e: ans, c: GREY }, { t: d, s: ans, c: OK }];
  const text = (s: string) => <span>{s}</span>;
  return (
    <>
      <Confetti x={960} y={230} start={ans} seed={11} />
      <Strip y={SY} cells={[[{ t: '1', s: o }], [{ t: '0', s: z }], [{ t: '2', s: t }], q('9'), q('6')]} lit={[{ i: range(5), from: ans, c: OK }, { i: [3, 4], from: wf(scene, 2, 'last two'), to: L4, c: NINE }, { i: [2, 3, 4], from: L4, to: so, c: EIGHT }]} />
      <Win to={line}>
        <Tray y={370} used={{ 1: o, 0: z, 2: t }} lit={{ 3: w3, 4: w4, 9: w9, 8: w8 }} />
        <Eq x={960} y={510} center size={76} parts={[['1 + 0 + 2', wf(scene, 0, 'those')], ['= 3', wf(scene, 0, 'three')]]} />
        <Eq x={560} y={660} center size={76} parts={[[<span style={{ fontSize: 60 }}>at least</span>, wf(scene, 1, 'at least')], ['3', w3], [T`+\: 4`, w4], ['= 7', w4 + 12]]} />
        <Eq x={1380} y={660} center size={76} parts={[[<span style={{ fontSize: 60 }}>at most</span>, wf(scene, 1, 'at most')], ['9', w9], [T`+\: 8`, w8], ['= 17', w8 + 8]]} />
      </Win>
      <Win from={line} to={L4}>
        <Label x={690} y={360} size={60} start={line}>total of all five digits</Label>
        <NumLine y={490} lo={10} hi={20} start={line} ends={[wf(scene, 2, 'ten'), wf(scene, 2, 'twenty')]} mark={18} markAt={wf(scene, 2, 'eighteen')} />
        <Eq x={690} y={680} center size={72} end={sub} parts={[['3 + 7 = 10', wf(scene, 2, 'ten')], [T`\qquad 3 + 17 = 20`, wf(scene, 2, 'twenty')]]} />
        <Eq x={690} y={680} center size={76} parts={[['18 - 3', sub], ['= 15', wf(scene, 2, 'fifteen')]]} />
      </Win>
      <Endings x={COLR + (COLL - COLR) * ease(f, L4 - 4, 22)} items={[{ t: '69', s: p69, bad: odd }, { t: '78', s: p78, bad: six }, { t: '87', s: p87, bad: odd }, { t: '96', s: p96, ok }]} />
      <Chip x={1600} y={180} start={L4} end={so} color={EIGHT} size={64}>8 test</Chip>
      <Eq x={470} y={RY(0) + 4} size={70} parts={[['269', L4 + 14], [text('is odd'), odd], [no, odd + 6]]} />
      <Eq x={470} y={RY(1) + 4} size={70} parts={[['278', wf(scene, 4, 'two hundred seventy')], [T`= 8 \times 34 + 6`, six], [no, six + 6]]} />
      <Eq x={470} y={RY(2) + 4} size={70} parts={[['287', wf(scene, 4, 'two hundred eighty')], [text('is odd'), odd], [no, odd + 6]]} />
      <Eq x={470} y={RY(3) + 4} size={70} parts={[['296', L5], ['=', wf(scene, 5, 'thirty seven')], ['8', wf(scene, 5, 'eight')], [T`\times\: 37`, wf(scene, 5, 'thirty seven')], [yes, ok]]} />
      <Chip x={1530} y={520} start={ans + 14} color={OK} size={84}>10296 ✓</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stairs = wf(scene, 1, 'number'); // not L1: the two test chips need their 2 s
  const steps: [string, number, boolean][] = [['98730', wf(scene, 1, 'start with'), false], ['98721', wf(scene, 1, 'step down'), false], ['98712', wf(scene, 1, 'one passes'), true]];
  return (
    <>
      <Win to={stairs}>
        <Strip y={SY} />
        <Eq x={960} y={370} center size={120} parts={[['72', -1], ['=', wf(scene, 0, 'nine')], [T`\textcolor{#7b61ff}{8}`, wf(scene, 0, 'eight')], [T`\times\: \textcolor{#0cc281}{9}`, wf(scene, 0, 'nine')]]} />
        <Chip x={680} y={600} start={wf(scene, 0, 'so run')} color={EIGHT} size={72}>8 test</Chip>
        <Chip x={1240} y={600} start={wf(scene, 0, 'both')} color={NINE} size={72}>9 test</Chip>
      </Win>
      <Win from={stairs}>
        {steps.map(([n, s, win], i) => {
          const on = f >= s;
          const c = !on ? DASH : win ? OK : RED;
          return (
            <div key={n} style={{ position: 'absolute', left: 330 + i * 420, top: 230 + i * 170, width: 420, height: 820 - (230 + i * 170), boxSizing: 'border-box', borderTop: `14px solid ${c}`, background: on ? `${c}22` : '#e9ecf3', display: 'flex', justifyContent: 'center', paddingTop: 22, fontSize: 84, fontWeight: 900, lineHeight: 1.1, color: c }}>
              <span style={{ opacity: ease(f, s, 8) }}>{n} {win ? '✓' : '✗'}</span>
            </div>
          );
        })}
        <Label x={1330} y={250} size={60} start={wf(scene, 2, 'and stop')}>stop at the first winner</Label>
      </Win>
      <SignOff start={wf(scene, 2, 'see you')} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tests': Tests,
  'sol1-nine': Nine,
  'sol1-eight': Eight,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** `<slug>-thumb`: empty tiles, loose digits, the "divisible by 72" tag. No start digits, no choices. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', 'Repeats', <span key="a" style={{ color: RED }}>Allowed!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {range(10).map((d) => (
        <div key={d} style={{ position: 'absolute', left: 14 + (d % 5) * 130, top: (d < 5 ? 0 : 128) + (d % 2 ? 14 : 0), width: 108, height: 108, borderRadius: '50%', background: '#fff', border: `5px solid ${EIGHT}`, color: EIGHT, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `rotate(${((d * 7) % 5) * 6 - 12}deg)` }}>{d}</div>
      ))}
      {range(5).map((i) => <div key={i} style={{ position: 'absolute', left: 4 + i * 132, top: 290, width: 120, height: 150, boxSizing: 'border-box', borderRadius: 22, border: `8px dashed ${C.ink}`, background: '#fff' }} />)}
      <div style={{ position: 'absolute', left: 330, top: 484, transform: 'translateX(-50%)', background: NINE, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>divisible by 72</div>
    </div>
  </ThumbFrame>
);
