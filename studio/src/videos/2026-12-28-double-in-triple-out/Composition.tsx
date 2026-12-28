import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-double-in-triple-out';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const B2 = C.violet; // base 2 = purple
const B3 = C.primary; // base 3 = green
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GREY = '#aab2c5';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when the phrase is not spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of words spoken in order in line i, searching after the phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length && cur < 0; k++) if (t.every((w, j) => ws[k + j][0] === w)) cur = k + t.length;
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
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


// ---------- building blocks ----------
/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; bad?: boolean }> = ({ x, y, start, size = 56, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};
const InlineIcon: React.FC<{ bad?: boolean; size?: number }> = ({ bad = false, size = 50 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
    {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </svg>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Aligned digit tiles. '_' = empty slot, other chars = digits. `sub` = the base subscript. */
const Tiles: React.FC<{
  x: number; y: number; s: string; color: string; sub?: string; start?: number; stag?: number; pitch?: number; h?: number; fs?: number;
  cols?: (string | undefined)[]; flip?: { idx: number; at: number; from: string; color?: string }; slide?: number; cycle?: boolean; end?: number; glow?: number;
}> = ({ x, y, s, color, sub, start = 0, stag = 3, pitch = 104, h = 84, fs = 60, cols, flip, slide, cycle = false, end = INF, glow }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = s.length;
  const pulse = glow !== undefined ? 0.5 + 0.5 * Math.sin((f - glow) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {s.split('').map((ch, i) => {
        const t0 = start + i * stag;
        const isLast = i === n - 1;
        let c = cols?.[i] ?? color;
        let shown = ch;
        let p = ease(f, t0, 10);
        let dy = (1 - p) * 14;
        let sc = 1;
        if (flip && flip.idx === i) {
          if (f < flip.at) { shown = flip.from; c = flip.color ?? c; } else { sc = 1 + 0.25 * Math.max(0, 1 - (f - flip.at) / 10); }
        }
        if (slide !== undefined && isLast) {
          const q = ease(f, slide, 16);
          p = q; dy = (1 - q) * -150;
        }
        const blank = shown === '_';
        if (cycle && blank) shown = String(((i * 5 + Math.floor(f / 9) * (i + 3)) >> 0) % 2);
        const faint = cycle && blank;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y + dy, width: pitch - 14, height: h, boxSizing: 'border-box', borderRadius: 18, opacity: p,
            transform: `scale(${sc})`, background: blank && !cycle ? 'transparent' : faint ? '#fff' : c + '24', border: `5px ${blank && !cycle ? 'dashed' : 'solid'} ${faint ? GREY : c}`,
            boxShadow: glow !== undefined ? `0 0 ${14 + 16 * pulse}px ${c}` : undefined,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: faint ? GREY : c }}>
            {blank && !cycle ? '' : shown}
          </div>
        );
      })}
      {sub && <div style={{ position: 'absolute', left: x + n * pitch - 8, top: y + h - 30, fontSize: Math.max(40, fs * 0.62), fontWeight: 900, color }}>{sub}</div>}
    </div>
  );
};

/** Place values under tiles. */
const Places: React.FC<{ x: number; y: number; vals: string[]; start?: number; ats?: number[]; end?: number; pitch?: number; color?: string; stag?: number }> = ({ x, y, vals, start = 0, ats, end = INF, pitch = 104, color = C.muted, stag = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {vals.map((v, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * pitch - 6, top: y, width: pitch, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: ease(f, ats?.[i] ?? start + i * stag, 8) }}>{v}</div>
      ))}
    </div>
  );
};

// ---------- the rule card ----------
const RULES = [T`f(1) = 1`, T`f(2n) = 3f(n)`, T`f(2n+1) = 3f(n) + 1`];
/** `wins[i]` = [from, to] frames while rule i is highlighted. */
const RuleCard: React.FC<{ x: number; y: number; w?: number; wins?: ([number, number] | null)[]; start?: number }> = ({ x, y, w = 780, wins = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${B3}`, borderRadius: 30, padding: '16px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 10) }}>
      {RULES.map((r, i) => {
        const wnd = wins[i];
        const on = wnd ? ease(f, wnd[0], 8) * (1 - ease(f, wnd[1], 8)) : 0;
        return (
          <div key={i} style={{ height: 90, display: 'flex', alignItems: 'center', padding: '0 18px', borderRadius: 20, background: `rgba(12,194,129,${0.2 * on})`, whiteSpace: 'nowrap' }}>
            <Tex tex={r} size={56} color={on > 0.5 ? '#066b49' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

/** "How many positive n have f(n) ≤ 100?" */
const Question: React.FC<{ x: number; y: number; start?: number; markAt?: number; num?: string }> = ({ x, y, start = 0, markAt = INF, num = '100' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 800, ...fadeUp(f, start) }}>
      <span>How many positive n have</span>
      <span style={{ background: `rgba(245,159,10,${0.25 * ease(f, markAt, 12)})`, borderRadius: 12, padding: '0 10px' }}>
        <Tex tex={T`f(n) \,${markAt < INF && f >= markAt ? T`\textcolor{#f59f0a}{\le}` : T`\le`}\, ${num}\,?`} size={60} />
      </span>
    </div>
  );
};

const CHOICES = ['15', '22', '23', '31', '64'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => (
  <Choices x={x} y={y} start={start} items={CHOICES.map((c) => <span key={c} style={{ fontSize: 56 }}>{c}</span>)} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tIn = wf(scene, 0, 'double');
  const tOut = wf(scene, 0, 'triples');
  return (
    <>
      <RuleCard x={60} y={150} />
      <Question x={60} y={540} />
      <Box x={1000} y={150} w={760} h={130} start={tIn} color={B2} />
      <Eq x={1380} y={166} start={tIn + 4} tex={T`n \to 2n`} size={72} center />
      <Label x={1380} y={270} start={tOut - 6} size={56} weight={900} color={C.muted} center>⇓</Label>
      <Box x={1000} y={330} w={760} h={130} start={tOut} color={B3} />
      <Eq x={1380} y={346} start={tOut + 4} tex={T`f \to 3f`} size={72} center />
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const wins: [number, number][] = [[L(0), L(1)], [L(1), L(2)], [L(2), L(3)]];
  return (
    <>
      <RuleCard x={60} y={150} wins={wins} />
      <Question x={60} y={540} markAt={L(3) + 30} />
      <ChoiceRow x={60} y={700} start={() => 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'doubling n');
  const t2 = wf(scene, 0, 'doubling and adding');
  const L2 = at(scene, 1);
  const rows: [string, string, number][] = [
    [T`n \to 2n`, T`f \to 3f`, t1],
    [T`n \to 2n+1`, T`f \to 3f + 1`, t2],
  ];
  return (
    <>
      {rows.map(([a, b, t], i) => (
        <div key={i}>
          <Box x={120} y={140 + i * 190} w={600} h={140} start={t} color={B2} />
          <Eq x={420} y={168 + i * 190} start={t + 4} tex={a} size={64} center />
          <div style={{ position: 'absolute', left: 740, top: 150 + i * 190, fontSize: 90, fontWeight: 900, color: C.muted, opacity: ease(f, t + 8, 10) }}>⟹</div>
          <Box x={900} y={140 + i * 190} w={800} h={140} start={t + 10} color={B3} />
          <Eq x={1300} y={168 + i * 190} start={t + 14} tex={b} size={64} center />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960, top: 560, transform: 'translateX(-50%)', opacity: ease(f, L2, 10) }}>
        <Mark on={wf(scene, 1, 'one hundred')}><Tex tex={T`f(n) \le 100`} size={80} /></Mark>
      </div>
      <ChoiceRow x={530} y={710} start={() => 0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} />
    <ChoiceRow x={60} y={680} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: the table ----------
const FV = [1, 3, 4, 9, 10, 12, 13, 27];
const FROM = ['', T`3 \cdot 1`, T`3 \cdot 1 + 1`, T`3 \cdot 3`, T`3 \cdot 3 + 1`, T`3 \cdot 4`, T`3 \cdot 4 + 1`, T`3 \cdot 9`]; // where f(n) comes from
const B2S = ['1', '10', '11', '100', '101', '110', '111', '1000'];
const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const rowAt = [
    wf(scene, 0, 'f of one'),
    wf(scene, 1, 'f of two'),
    wf(scene, 1, 'f of three'),
    wf(scene, 2, 'nine') - 6,
    wf(scene, 2, 'ten') - 6,
    wf(scene, 2, 'twelve') - 6,
    wf(scene, 2, 'thirteen') - 6,
    wf(scene, 2, 'f of eight'),
  ];
  const valAt = [
    wf(scene, 0, 'is one', 1),
    wf(scene, 1, 'one three', 1),
    wf(scene, 1, 'one four', 1),
    wf(scene, 2, 'nine'),
    wf(scene, 2, 'ten'),
    wf(scene, 2, 'twelve'),
    wf(scene, 2, 'thirteen'),
    wf(scene, 2, 'twenty'),
  ];
  const fillAt = (i: number) => (i === 5 ? L(5) + 6 : L(6) + 6 + [0, 1, 2, 3, 4, 0, 5, 6][i] * 22);
  const [t12] = sq(scene, 5, 'twelve');
  const RY = (i: number) => 226 + i * 72;
  const X2 = 676, X3 = 1126, PW = 62;
  const hi6 = ease(f, L(5) + 6, 10) * (1 - ease(f, L(6), 8));
  const place = (s: string) => (4 - s.length) * PW;
  return (
    <>
      <Label x={140} y={156} start={0} size={52} weight={900} center>n</Label>
      <Label x={340} y={156} start={0} size={52} weight={900} center>f(n)</Label>
      <Label x={800} y={118} start={L(3)} size={48} weight={900} color={B2} center>n in base 2</Label>
      <Label x={1250} y={118} start={L(3) + 14} size={48} weight={900} color={B3} center>f(n) in base 3</Label>
      <Places x={X2} y={168} vals={['8', '4', '2', '1']} ats={sq(scene, 4, 'one two four eight', 'base two has places').reverse()} pitch={PW} color={B2} />
      <Places x={X3} y={168} vals={['27', '9', '3', '1']} ats={sq(scene, 4, 'one three nine twenty', 'base three has places').reverse()} pitch={PW} color={B3} />
      {FV.map((v, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 60, top: RY(i) - 6, width: 1390, height: 72, borderRadius: 18, background: i === 5 ? `rgba(245,159,10,${0.25 * hi6})` : 'transparent', border: i === 5 && hi6 > 0 ? `4px solid ${AMB}` : '4px solid transparent', boxSizing: 'border-box' }} />
          <Label x={140} y={RY(i)} start={rowAt[i]} size={52} weight={800} center>{i + 1}</Label>
          <Label x={340} y={RY(i)} start={valAt[i]} size={52} weight={800} color={B3} center>{v}</Label>
          {FROM[i] && <Eq x={440} y={RY(i) - 4} start={rowAt[i] + 4} end={L(3)} tex={T`= ${FROM[i]}`} size={56} color={C.muted} />}
          <Tiles x={X2 + place(B2S[i])} y={RY(i) - 2} s={B2S[i]} color={B2} pitch={PW} h={60} fs={48} start={fillAt(i)} stag={2} glow={i === 5 ? L(5) + 8 : undefined} end={i === 5 ? L(6) : INF} />
          {i === 5 && <Tiles x={X2 + place(B2S[i])} y={RY(i) - 2} s={B2S[i]} color={B2} pitch={PW} h={60} fs={48} start={L(6)} stag={0} />}
          <Tiles x={X3 + place(B2S[i])} y={RY(i) - 2} s={B2S[i]} color={B3} pitch={PW} h={60} fs={48} start={i === 5 ? t12 : fillAt(i) + 8} stag={2} glow={i === 5 ? t12 : undefined} end={i === 5 ? L(6) : INF} />
          {i === 5 && <Tiles x={X3 + place(B2S[i])} y={RY(i) - 2} s={B2S[i]} color={B3} pitch={PW} h={60} fs={48} start={L(6)} stag={0} />}
          <Tick x={1390} y={RY(i) + 2} start={i === 5 ? t12 + 40 : fillAt(i) + 40} size={54} />
        </div>
      ))}
      <Box x={1480} y={250} w={400} h={230} start={L(5) + 6} end={L(6)} color={AMB} />
      <Eq x={1520} y={278} start={sq(scene, 5, 'six')[0]} end={L(6)} tex={T`6 = 4 + 2`} size={56} color={B2} />
      <Eq x={1520} y={372} start={sq(scene, 5, 'twelve')[0]} end={L(6)} tex={T`12 = 9 + 3`} size={56} color={B3} />
      <Box x={1480} y={250} w={400} h={224} start={wf(scene, 6, 'the function')} color={B3} />
      <Label x={1500} y={270} start={wf(scene, 6, 'the function')} size={48} weight={800} w={360}>
        f copies n's <span style={{ color: B2 }}>base-2 digits</span>, read in <span style={{ color: B3 }}>base 3</span>
      </Label>
    </>
  );
};

// ---------- solution 1: why ----------
const Why: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const flipAt = wf(scene, 2, 'a one', 1);
  const XL = 200, XR = 1080, P = 74;
  return (
    <>
      <Win from={0} to={L(3)}>
        <Label x={XL} y={128} start={0} size={48} weight={900} color={B2}>n in base 2</Label>
        <Label x={XR} y={128} start={0} size={48} weight={900} color={B3}>f(n) in base 3</Label>
        <Tiles x={XL} y={194} s="110" color={B2} sub="2" pitch={P} h={70} fs={52} start={4} />
        <Tiles x={XR} y={194} s="110" color={B3} sub="3" pitch={P} h={70} fs={52} start={4} />
        <Label x={XL} y={288} start={wf(scene, 0, 'puts')} size={48} weight={900} color={B2}>×2: a 0 on the end</Label>
        <Tiles x={XL} y={370} s="1100" color={B2} sub="2" pitch={P} h={70} fs={52} start={L(0) + 6} stag={2} slide={wf(scene, 0, 'a zero', 1)} />
        <Label x={XR} y={288} start={wf(scene, 1, 'puts')} size={48} weight={900} color={B3}>×3: a 0 on the end</Label>
        <Tiles x={XR} y={370} s="1100" color={B3} sub="3" pitch={P} h={70} fs={52} start={L(1) + 6} stag={2} slide={wf(scene, 1, 'a zero', 1)} />
        <Tiles x={XL} y={546} s="1101" color={B2} sub="2" pitch={P} h={70} fs={52} start={L(2) + 4} stag={2} flip={{ idx: 3, at: flipAt, from: '0', color: AMB }} />
        <Tiles x={XR} y={546} s="1101" color={B3} sub="3" pitch={P} h={70} fs={52} start={L(2) + 4} stag={2} flip={{ idx: 3, at: flipAt, from: '0', color: AMB }} />
        <Chip x={XL + 4 * P + 70} y={540} start={flipAt} color={AMB} size={48}>+1</Chip>
        <Chip x={XR + 4 * P + 70} y={540} start={flipAt} color={AMB} size={48}>+1</Chip>
      </Win>
      <Win from={L(3)}>
        {(['1', '11', '110', '1101'] as const).map((s, k) => {
          const xs = [355, 565, 835, 1195];
          const ax = [505, 782, 1134]; // gap centres
          const t = L(3) + 8 + k * 38;
          return (
            <div key={s}>
              <Tiles x={xs[k]} y={200} s={s} color={B2} sub="2" pitch={74} h={70} fs={52} start={t} stag={2} />
              <Tiles x={xs[k]} y={360} s={s} color={B3} sub="3" pitch={74} h={70} fs={52} start={t + 6} stag={2} />
              {k < 3 && <Label x={ax[k]} y={194} start={t + 20} size={64} weight={900} color={C.muted} center>→</Label>}
              {k < 3 && <Label x={ax[k]} y={354} start={t + 26} size={64} weight={900} color={C.muted} center>→</Label>}
            </div>
          );
        })}
        <Chip x={960} y={520} start={wf(scene, 3, 'never breaks')} color={B3} center size={56}>same digits at every step</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: count ----------
const TX = 560; // first tile of the count rows
const TW = 104;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const TY = [340, 415];
  const tallyAt = [wf(scene, 3, 'fifteen'), wf(scene, 7, 'all eight', 1)];
  const tallyTxt = ['15', '+ 8'];
  const [tS] = sq(scene, 2, "that's");
  const tPow = wf(scene, 2, 'to the fourth');
  const [tSix] = sq(scene, 2, 'sixteen');
  const t3 = {
    take: wf(scene, 3, 'take away'),
    fifteen: wf(scene, 3, 'fifteen'),
    big: wf(scene, 3, 'the biggest'),
    forty: wf(scene, 3, 'forty'),
    fit: wf(scene, 3, 'they all fit'),
  };
  return (
    <>
      <Box x={60} y={270} w={440} h={260} start={L(2)} color={C.line} />
      <Label x={90} y={282} start={L(2)} size={48} weight={800} color={C.muted}>Running total</Label>
      {tallyTxt.map((t, i) => (
        <Label key={i} x={90} y={TY[i] + 5} start={tallyAt[i]} size={72} weight={900} color={i === 0 ? C.ink : B3}>{t}</Label>
      ))}
      {/* L0-L1 */}
      <Win from={0} to={L(2)}>
        <Label x={960} y={150} start={0} size={56} weight={900} center>values of f = base-3 numbers using only <span style={{ color: B3 }}>0s and 1s</span></Label>
        <Tiles x={400} y={300} s="10110" color={B3} sub="3" start={14} stag={5} />
        <Tiles x={1080} y={300} s="1001" color={B3} sub="3" start={44} stag={5} />
        <Label x={960} y={480} start={L(1)} size={56} weight={900} center>count those that are <span style={{ color: AMB }}>≤ 100</span> (one n for each)</Label>
      </Win>
      {/* L2: four slots */}
      <Win from={L(2)} to={L(3)}>
        <Tiles x={TX} y={290} s="____" color={B3} cols={[]} sub="3" start={L(2) + 6} stag={4} h={80} fs={58} cycle />
        <Eq x={TX} y={410} start={tS} tex={T`2 \times 2 \times 2 \times 2`} size={64} />
        <Eq x={TX + 462} y={410} start={tPow} tex={T`= 2^4`} size={64} />
        <Eq x={TX + 660} y={410} start={tSix} tex={T`= 16`} size={64} color={B3} />
        <Label x={TX} y={510} start={wf(scene, 2, 'up to')} size={48} weight={800} color={C.muted}>(short numbers start with 0s: 0011 is 11)</Label>
      </Win>
      {/* L3: minus the all-zero string */}
      <Win from={L(3)} to={L(4)}>
        <Tiles x={TX} y={290} s="0000" color={B3} sub="3" start={L(3) + 4} stag={3} h={80} fs={58} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={TX - 10} y1={330} x2={TX - 10 + 440 * ease(f, t3.take + 10, 14)} y2={330} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={f >= t3.take + 10 ? 0.85 : 0} />
        </svg>
        <Eq x={TX + 490} y={296} start={t3.take + 20} tex={T`16 - 1`} size={64} />
        <Eq x={TX + 720} y={296} start={t3.fifteen} tex={T`= 15`} size={64} color={B3} />
        <Tiles x={TX} y={420} s="1111" color={B3} sub="3" start={t3.big} stag={3} h={80} fs={58} />
        <Eq x={TX + 490} y={426} start={t3.big + 10} tex={T`= 27 + 9 + 3 + 1`} size={56} />
        <Eq x={TX + 1000} y={426} start={t3.forty} tex={T`= 40`} size={56} color={B3} />
        <Tick x={TX + 1180} y={428} start={t3.fit} size={60} />
      </Win>
      {/* L4: five and six digits */}
      <Win from={L(4)} to={L(5)}>
        <Tiles x={TX} y={290} s="10000" color={B3} sub="3" start={L(4) + 4} stag={4} h={80} fs={58} />
        <Eq x={TX + 690} y={296} start={wf(scene, 4, 'eighty')} tex={T`= 81`} size={64} />
        <Tiles x={TX} y={420} s="100000" color={B3} cols={[RED, RED, RED, RED, RED, RED]} sub="3" start={wf(scene, 4, 'six digits')} stag={3} h={80} fs={58} />
        <Eq x={TX + 690} y={426} start={wf(scene, 4, 'two hundred forty')} tex={T`= 243`} size={64} color={RED} />
        <Tick x={TX + 930} y={430} start={wf(scene, 4, 'too big')} size={60} bad />
      </Win>
      {/* L5: 11___ is too big */}
      <Win from={L(5)} to={L(6)}>
        <Tiles x={TX} y={290} s="11000" color={B3} cols={[RED, RED, RED, RED, RED]} sub="3" start={L(5) + 4} stag={4} h={80} fs={58} />
        <Eq x={TX + 590} y={296} start={wf(scene, 5, 'eighty')} tex={T`= 81 + 27`} size={64} />
        <Eq x={TX + 945} y={296} start={wf(scene, 5, 'one hundred eight')} tex={T`= 108`} size={64} color={RED} />
        <Tick x={TX + 1190} y={298} start={wf(scene, 5, 'too big')} size={60} bad />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={TX - 10} y1={330} x2={TX - 10 + 580 * ease(f, wf(scene, 5, 'too big'), 14)} y2={330} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={f >= wf(scene, 5, 'too big') ? 0.85 : 0} />
        </svg>
      </Win>
      {/* L6: 10___ */}
      <Win from={L(6)} to={L(7)}>
        <Tiles x={TX} y={290} s="10___" color={B3} sub="3" start={L(6) + 4} stag={4} h={80} fs={58} cycle />
        <Eq x={TX + 590} y={296} start={wf(scene, 6, 'two times')} tex={T`2 \times 2 \times 2`} size={64} />
        <Eq x={TX + 920} y={296} start={wf(scene, 6, 'is eight', 1)} tex={T`= 8`} size={64} color={B3} />
      </Win>
      {/* L7: the biggest, 10111 */}
      <Win from={L(7)} to={L(8)}>
        <Tiles x={TX} y={290} s="10111" color={B3} cols={[B3, B3, AMB, AMB, AMB]} sub="3" start={L(7) + 4} stag={4} h={80} fs={58} />
        <Eq x={TX + 590} y={296} start={wf(scene, 7, "that's")} tex={T`= 81 + 9 + 3 + 1`} size={56} />
        <Eq x={TX + 1095} y={296} start={wf(scene, 7, 'ninety')} tex={T`= 94`} size={56} color={B3} />
        <Tick x={TX + 1255} y={300} start={wf(scene, 7, 'all eight')} size={60} />
      </Win>
      {/* L8 */}
      <Win from={L(8)}>
        <Eq x={TX + 100} y={350} start={wf(scene, 8, 'fifteen')} tex={T`15 + 8`} size={80} />
        <Eq x={TX + 380} y={350} start={wf(scene, 8, 'fifteen')} end={wf(scene, 8, 'twenty')} tex={T`= \,?`} size={80} color={C.muted} />
        <Eq x={TX + 380} y={350} start={wf(scene, 8, 'twenty')} tex={T`= 23`} size={80} color={B3} />
        <Answer x={1600} y={580} value="C" start={lineEnd(scene, 8)} chime={CHIME} />
        <Confetti x={1600} y={580} start={lineEnd(scene, 8)} seed={5} />
      </Win>
    </>
  );
};

// ---------- solution 2: order ----------
const Order: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dx = (i: number) => 220 + i * 190;
  const fx = (v: number) => 130 + v * 62;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={60} y={150} start={0} size={52} weight={900}>n</Label>
        <Label x={60} y={470} start={0} size={52} weight={900} color={B3}>f(n)</Label>
        {FV.map((v, i) => {
          const t = 14 + i * 11;
          const p = ease(f, t, 14);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: dx(i) - 26, top: 140, width: 52, textAlign: 'center', fontSize: 52, fontWeight: 800, opacity: ease(f, t, 8) }}>{i + 1}</div>
              <div style={{ position: 'absolute', left: fx(v) - 30, top: 520 + (i % 2) * 58, width: 60, textAlign: 'center', fontSize: 52, fontWeight: 800, color: B3, opacity: p }}>{v}</div>
            </div>
          );
        })}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {FV.map((v, i) => {
            const t = 14 + i * 11;
            const p = ease(f, t + 4, 16);
            const x1 = dx(i), y1 = 215, x2 = fx(v), y2 = 515;
            return (
              <g key={i} opacity={p > 0 ? 1 : 0}>
                <circle cx={x1} cy={y1 - 8} r={11} fill={B2} />
                <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
                <circle cx={x2} cy={y2 + 6} r={11} fill={B3} opacity={p} />
              </g>
            );
          })}
        </svg>
        <Label x={960} y={650} start={wf(scene, 0, 'a bigger')} size={64} weight={900} center>bigger n <span style={{ color: C.muted }}>⟹</span> bigger f(n)</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Label x={960} y={128} start={L(1)} size={64} weight={900} center>more digits <span style={{ color: C.muted }}>⟹</span> bigger</Label>
        <Label x={XB2} y={220} start={L(1) + 10} size={48} weight={900} color={B2} center>base 2</Label>
        <Label x={XB3} y={220} start={L(1) + 10} size={48} weight={900} color={B3} center>base 3</Label>
        <Tiles x={XB2 - 208} y={290} s="1000" color={B2} sub="2" start={L(1) + 14} stag={4} />
        <Tiles x={XB2 - 208 + TW} y={420} s="111" color={B2} sub="2" start={L(1) + 34} stag={4} />
        <Tiles x={XB3 - 208} y={290} s="1000" color={B3} sub="3" start={L(1) + 24} stag={4} />
        <Tiles x={XB3 - 208 + TW} y={420} s="111" color={B3} sub="3" start={L(1) + 44} stag={4} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Label x={960} y={140} start={L(2)} size={56} weight={900} center>same number of digits: the first place that differs decides</Label>
        <Tiles x={757} y={280} s="1101" color={B3} sub="3" start={L(2) + 8} stag={4} />
        <Tiles x={757} y={400} s="1011" color={B3} sub="3" start={L(2) + 30} stag={4} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={757 + TW - 14} y={262} width={110} height={242} rx={36} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={700} strokeDashoffset={700 * (1 - ease(f, wf(scene, 2, 'first place'), 20))} />
        </svg>
        <Label x={960} y={540} start={wf(scene, 2, 'decides')} size={52} weight={800} color={RED} center>1 beats 0 here, so the top number is bigger</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={960} y={200} start={wf(scene, 3, 'a single')} size={52} weight={800} color={C.muted} center>a single 1 beats all the 1s below it</Label>
        <Eq x={180} y={340} start={wf(scene, 3, 'twenty')} tex={T`1000_3 = 27`} size={64} color={B3} />
        <Label x={620} y={332} start={wf(scene, 3, 'beats', 0, 0, 1)} size={80} weight={900} color={C.muted}>&gt;</Label>
        <Eq x={720} y={340} start={wf(scene, 3, 'nine')} tex={T`111_3 = 9 + 3 + 1`} size={64} color={B3} />
        <Eq x={1295} y={340} start={wf(scene, 3, 'thirteen')} tex={T`= 13`} size={64} color={B3} />
      </Win>
      <Win from={L(4)}>
        <Eq x={960} y={230} start={L(4) + 4} tex={T`n < m \;\Longrightarrow\; f(n) < f(m)`} size={80} center />
        <Chip x={960} y={420} start={L(4) + 20} color={B3} center size={64}>f keeps the order</Chip>
      </Win>
    </>
  );
};
const XB2 = 480;
const XB3 = 1440;

// ---------- solution 2: read ----------
const Read: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X0 = 600;
  const [tA, tB, tC, tD, tE] = sq(scene, 1, 'one zero two zero one', 'in base three');
  const D1 = ['1', '0', '2', '0', '1'];
  const tsD1 = [tA, tB, tC, tD, tE];
  // row 2 morphs 10201 -> 10111
  const t2 = wf(scene, 3, 'a one', 1), t3 = wf(scene, 3, 'every digit');
  const d = (i: number) => (i === 2 ? (f >= t2 ? '1' : '2') : i === 3 ? (f >= t3 ? '1' : '0') : i === 4 ? '1' : i === 0 ? '1' : '0');
  const row2 = [0, 1, 2, 3, 4].map(d).join('');
  const tBin = wf(scene, 6, 'base two');
  const isBin = f >= tBin;
  const col2 = [0, 1, 2, 3, 4].map((i) => (i >= 2 && f >= [0, 0, t2, t3, t3 + 14][i] ? AMB : undefined));
  return (
    <>
      <Places x={X0} y={236} vals={['81', '27', '9', '3', '1']} start={wf(scene, 0, 'write')} end={L(3)} />
      <Eq x={X0} y={316} start={wf(scene, 0, 'eighty')} end={L(3)} tex={T`81 + 2 \cdot 9 + 1 = 100`} size={60} />
      <Eq x={X0 - 215} y={138} start={L(1)} tex={T`100 =`} size={60} />
      {D1.map((c, i) => (
        <Tiles key={i} x={X0 + i * TW} y={130} s={c} color={c === '2' ? RED : B3} sub={i === 4 ? '3' : undefined} start={tsD1[i]} stag={0} />
      ))}
      <Label x={X0} y={430} start={wf(scene, 2, 'not')} end={L(3)} size={56} weight={900} color={RED}>a 2 inside: 100 is not a value of f</Label>
      <Win from={wf(scene, 2, 'not')} to={L(3)}><Tick x={X0 + 960} y={432} start={wf(scene, 2, 'not')} size={60} bad /></Win>
      <Label x={X0 + 260} y={235} start={L(3)} size={70} weight={900} color={AMB} center>↓</Label>
      <Label x={X0 + 640} y={246} start={L(3) + 10} size={48} weight={800} color={AMB}>2 → 1, then all 1s</Label>
      <Tiles x={X0} y={330} s={row2} color={isBin ? B2 : B3} cols={isBin ? [] : col2} sub={isBin ? '2' : '3'} start={L(3) + 8} stag={4} />
      <Places x={X0} y={420} vals={['81', '27', '9', '3', '1']} start={L(4) + 10} end={tBin} color={C.muted} />
      <Places x={X0} y={420} vals={['16', '8', '4', '2', '1']} start={tBin + 4} color={B2} />
      <Eq x={X0} y={500} start={L(4) + 8} end={L(5)} tex={T`81 + 9 + 3 + 1`} size={64} />
      <Eq x={X0 + 545} y={500} start={wf(scene, 4, 'ninety')} end={L(5)} tex={T`= 94 \le 100`} size={64} />
      <Win from={wf(scene, 4, 'it fits')} to={L(5)}><Tick x={X0 + 1000} y={506} start={wf(scene, 4, 'it fits')} size={60} /></Win>
      <Eq x={X0} y={500} start={L(5) + 6} end={L(6)} tex={T`11000_3`} size={64} color={RED} />
      <Eq x={X0 + 245} y={500} start={wf(scene, 5, 'one hundred eight')} end={L(6)} tex={T`= 108 > 100`} size={64} color={RED} />
      <Win from={wf(scene, 5, 'too big')} to={L(6)}><Tick x={X0 + 960} y={506} start={wf(scene, 5, 'too big')} size={60} bad /></Win>
      <Eq x={X0} y={500} start={wf(scene, 6, 'sixteen')} tex={T`16 + 4 + 2 + 1`} size={72} color={B2} />
      <Eq x={X0 + 560} y={500} start={wf(scene, 6, 'twenty')} tex={T`= 23`} size={72} color={B2} />
      <Eq x={X0} y={620} start={wf(scene, 7, 'one to')} tex={T`n = 1, 2, \ldots, 23`} size={72} />
      <Answer x={1660} y={640} value="C" start={lineEnd(scene, 7)} chime={CHIME} />
      <Chip x={X0} y={734} start={L(8)} color={AMB} size={48}>× base, then + a digit</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const CARDS: { x: number; y: number; t: number; head: string; rows: [string, number][]; mark: number }[] = [
    { x: 60, y: 130, t: L(0), head: T`\text{D} \cdot 31`, rows: [[T`2^5 - 1 = 31`, wf(scene, 0, 'five digits')], [T`11111_3 = 121 > 100`, wf(scene, 1, 'one hundred twenty')]], mark: wf(scene, 1, 'too big') },
    { x: 980, y: 130, t: L(2), head: T`\text{A} \cdot 15`, rows: [[T`2^4 - 1 = 15`, wf(scene, 2, 'four digits')], [T`\text{misses the 8 from } 81 \text{ to } 94`, wf(scene, 2, 'eighty')]], mark: wf(scene, 2, 'ninety') + 40 },
    { x: 60, y: 460, t: L(3), head: T`\text{B} \cdot 22`, rows: [[T`23 - 1 = 22`, wf(scene, 3, 'twenty')], [T`\text{leaves out } 10000_3 = 81`, wf(scene, 3, 'eighty')]], mark: wf(scene, 3, 'first') },
    { x: 980, y: 460, t: L(4), head: T`\text{E} \cdot 64`, rows: [[T`2^6 = 64`, wf(scene, 4, 'six slots')], [T`100000_3 = 243 > 100`, wf(scene, 4, 'two hundred forty')]], mark: wf(scene, 4, 'two hundred forty') + 60 },
  ];
  return (
    <>
      {CARDS.map((c, i) => (
        <div key={i}>
          <Box x={c.x} y={c.y} w={880} h={310} start={c.t} color={RED} />
          <Eq x={c.x + 36} y={c.y + 16} start={c.t + 6} tex={c.head} size={64} color={RED} />
          {c.rows.map(([tx, st], j) => (
            <Eq key={j} x={c.x + 36} y={c.y + 112 + j * 86} start={st} tex={tx} size={52} />
          ))}
          <Tick x={c.x + 790} y={c.y + 22} start={c.mark} size={56} bad />
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} num="300" />
    <Chip x={60} y={680} start={20} color={B3} size={52}>Same f, new limit</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <RuleCard x={60} y={150} />
    <Question x={60} y={540} num="300" />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- variant solution ----------
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X0 = 600;
  const D1 = ['1', '0', '2', '0', '1', '0'];
  const ts = sq(scene, 0, 'one zero two zero one zero', 'in base three');
  const t2 = wf(scene, 1, 'a one', 1), t3 = wf(scene, 1, 'every digit');
  const d = (i: number) => (i === 2 ? (f >= t2 ? '1' : '2') : i === 3 ? (f >= t3 ? '1' : '0') : i === 4 ? '1' : i === 5 ? (f >= t3 + 16 ? '1' : '0') : i === 0 ? '1' : '0');
  const row2 = [0, 1, 2, 3, 4, 5].map(d).join('');
  const tBin = wf(scene, 3, 'base two');
  const isBin = f >= tBin;
  const col2 = [0, 1, 2, 3, 4, 5].map((i) => (i >= 2 && f >= [0, 0, t2, t3, t3, t3 + 16][i] ? AMB : undefined));
  return (
    <>
      <Eq x={X0 - 215} y={138} start={L(0)} tex={T`300 =`} size={60} />
      {D1.map((c, i) => (
        <Tiles key={i} x={X0 + i * TW} y={130} s={c} color={c === '2' ? RED : B3} sub={i === 5 ? '3' : undefined} start={ts[i]} stag={0} />
      ))}
      <Places x={X0} y={220} vals={['243', '81', '27', '9', '3', '1']} start={L(0) + 20} end={L(1)} />
      <Eq x={X0} y={300} start={L(0) + 40} end={L(1)} tex={T`243 + 2 \cdot 27 + 3 = 300`} size={60} />
      <Label x={X0 + 260} y={235} start={L(1)} size={70} weight={900} color={AMB} center>↓</Label>
      <Label x={X0 + 700} y={246} start={L(1) + 10} size={48} weight={800} color={AMB}>2 → 1, then all 1s</Label>
      <Tiles x={X0} y={330} s={row2} color={isBin ? B2 : B3} cols={isBin ? [] : col2} sub={isBin ? '2' : '3'} start={L(1) + 8} stag={4} />
      <Places x={X0} y={420} vals={['243', '81', '27', '9', '3', '1']} start={L(2) + 4} end={tBin} />
      <Places x={X0} y={420} vals={['32', '16', '8', '4', '2', '1']} start={tBin + 4} color={B2} />
      <Eq x={X0} y={500} start={wf(scene, 2, "that's")} end={L(3)} tex={T`243 + 27 + 9 + 3 + 1`} size={60} />
      <Eq x={X0 + 700} y={500} start={wf(scene, 2, 'eighty')} end={L(3)} tex={T`= 283`} size={60} />
      <Win from={wf(scene, 2, 'eighty') + 24} to={L(3)}><Tick x={X0 + 980} y={502} start={wf(scene, 2, 'eighty') + 24} size={60} /></Win>
      <Eq x={X0} y={610} start={wf(scene, 2, 'next')} end={L(3)} tex={T`110000_3 = 243 + 81`} size={60} />
      <Eq x={X0 + 700} y={610} start={wf(scene, 2, 'three hundred twenty')} end={L(3)} tex={T`= 324`} size={60} color={RED} />
      <Win from={wf(scene, 2, 'too big')} to={L(3)}><Tick x={X0 + 980} y={612} start={wf(scene, 2, 'too big')} size={60} bad /></Win>
      <Eq x={X0} y={500} start={wf(scene, 3, 'thirty')} tex={T`32 + 8 + 4 + 2 + 1`} size={64} color={B2} />
      <Eq x={X0 + 640} y={500} start={wf(scene, 3, 'forty')} tex={T`= 47`} size={64} color={B2} />
      <Answer x={1620} y={680} value="47" start={lineEnd(scene, 3)} chime={CHIME} />
      <Confetti x={1620} y={680} start={lineEnd(scene, 3)} seed={9} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Win from={0} to={L(1) + 6}>
        <Label x={960} y={140} start={0} size={64} weight={900} color={C.muted} center>The big idea</Label>
        <Eq x={960} y={240} start={10} tex={T`n \to 2n \;\Longrightarrow\; f \to 3f`} size={72} center />
        <Tiles x={420} y={420} s="110" color={B2} sub="2" start={50} stag={5} />
        <Label x={960} y={420} start={70} size={90} weight={900} color={C.muted} center>→</Label>
        <Label x={960} y={520} start={70} size={48} weight={800} color={C.muted} center>read in base 3</Label>
        <Tiles x={1180} y={420} s="110" color={B3} sub="3" start={80} stag={5} />
        <Eq x={960} y={640} start={wf(scene, 0, 'reads')} tex={T`f(n) = \text{the base-2 digits of } n \text{, read in base 3}`} size={56} center />
      </Win>
      <Win from={L(1)} to={L(2) + 10}>
        <Label x={960} y={140} start={L(1)} size={64} weight={900} color={C.muted} center>order kept</Label>
        <Box x={270} y={300} w={640} h={260} start={wf(scene, 1, 'biggest')} color={AMB} />
        <Label x={590} y={330} start={wf(scene, 1, 'biggest')} size={52} weight={900} color={AMB} center>biggest 0-1 number</Label>
        <Label x={590} y={420} start={wf(scene, 1, 'biggest')} size={64} weight={900} center>that fits</Label>
        <Label x={1000} y={380} start={wf(scene, 1, 'biggest') + 30} size={80} weight={900} color={C.muted} center>→</Label>
        <Box x={1090} y={300} w={560} h={260} start={wf(scene, 1, 'read')} color={B2} />
        <Label x={1370} y={330} start={wf(scene, 1, 'read')} size={52} weight={900} color={B2} center>read it in</Label>
        <Label x={1370} y={420} start={wf(scene, 1, 'read')} size={64} weight={900} center>base 2</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-table': TableScene,
  'sol1-why': Why,
  'sol1-count': Count,
  'sol2-order': Order,
  'sol2-read': Read,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rule card over a short n -> f(n) strip. No answer, no base tiles, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stop', 'at', <span key="u" style={{ color: RED }}>100</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ width: 640, boxSizing: 'border-box', background: '#fff', border: `8px solid ${B3}`, borderRadius: 34, padding: '14px 16px', whiteSpace: 'nowrap', boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }}>
        <div style={{ height: 96, display: 'flex', alignItems: 'center' }}><Tex tex={T`f(2n) = 3f(n)`} size={56} /></div>
        <div style={{ height: 96, display: 'flex', alignItems: 'center' }}><Tex tex={T`f(2n+1) = 3f(n) + 1`} size={50} /></div>
      </div>
      <div style={{ display: 'flex', gap: 14 }}>
        {[['1', '1'], ['2', '3'], ['3', '4'], ['4', '9'], ['…', '…']].map(([n, v]) => (
          <div key={n} style={{ width: 112, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.15, padding: '8px 0' }}>
            <div style={{ color: B2 }}>{n}</div>
            <div style={{ color: C.muted, fontSize: 48, lineHeight: 1 }}>↓</div>
            <div style={{ color: B3 }}>{v}</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
