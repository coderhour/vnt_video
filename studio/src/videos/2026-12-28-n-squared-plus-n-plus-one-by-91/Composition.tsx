import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-n-squared-plus-n-plus-one-by-91';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const WIN = '#0cc281';
const P3 = C.amber; // prime 3 (variant) = orange
const P7 = C.blue; // prime 7 = blue
const P13 = '#7b61ff'; // prime 13 = violet
const PC: Record<number, string> = { 3: P3, 7: P7, 13: P13 };
const VD = '#5b3fe0';
const PRIMES = T`91=\textcolor{#3c83f6}{7}\times\textcolor{#7b61ff}{13}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for line ${i} of ${s.id}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (skip = word of the phrase, off = frames after, nth = which match). */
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
    let ok = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; ok = true; break; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

// ---------- small UI ----------
/** fadeUp merged with a caller style whose opacity multiplies the fade. */
const fu = (f: number, a: number, dur: number, style?: React.CSSProperties): React.CSSProperties => {
  const b = fadeUp(f, a, dur);
  return { ...b, ...style, opacity: (b.opacity as number) * ((style?.opacity as number | undefined) ?? 1) };
};
const TX: React.FC<{ x: number; y: number; a: number; tex: string; size?: number; color?: string; center?: boolean; w?: number; style?: React.CSSProperties }> = ({ x, y, a, tex, size = 56, color, center, w = 1200, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', ...fu(f, a, 12, style) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; a: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, a, size = 48, color = C.muted, w = 800, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fu(f, a, 12, style) }}>{children}</Text>;
};
const Pill: React.FC<{ x: number; y: number; w: number; h?: number; a: number; bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, a, bg = C.violet, color = '#fff', size = 48, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, pop(f, a))})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ a: number }> = ({ a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CheckMark: React.FC<{ x: number; y: number; a: number; size?: number }> = ({ x, y, a, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.1, pop(f, a))})` }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={WIN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};
const XMark: React.FC<{ x: number; y: number; a: number; size?: number }> = ({ x, y, a, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.1, pop(f, a))})` }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.red} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
    </div>
  );
};
/** A prime chip (3 orange, 7 blue, 13 violet) centred on (x, y). */
const PChip: React.FC<{ x: number; y: number; p: number; a: number; size?: number; style?: React.CSSProperties }> = ({ x, y, p, a, size = 76, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: PC[p], color: '#fff', fontSize: size * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, a))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.2)', ...style }}>{p}</div>
  );
};
/** A box; label is TeX. */
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; a: number; tex: string; size?: number; bg?: string; color?: string; border?: string; dashed?: boolean; style?: React.CSSProperties }> = ({ x, y, w = 280, h = 120, a, tex, size = 64, bg = C.card, color = C.ink, border, dashed, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: bg, border: border ? `${dashed ? 5 : 7}px ${dashed ? 'dashed' : 'solid'} ${border}` : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dashed ? undefined : '0 6px 18px rgba(30,40,80,0.1)', ...fu(f, a, 10, style) }}>
      {tex && <Tex tex={tex} size={size} color={color} />}
    </div>
  );
};

const CH = ['20', '22', '40', '44', '48'];
/** Choice chips, all visible from `show`; each one pulses while it is read (reads[i]). */
const ChoiceRow: React.FC<{ x: number; y: number; show: number; reads?: number[]; hl?: number; hlAt?: number }> = ({ x, y, show, reads, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, show, 10) }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        const rd = reads && f >= reads[i] && (i === 4 || f < reads[i + 1]) && !on;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: rd ? `5px solid ${C.violet}` : '5px solid transparent', transform: on ? 'scale(1.1)' : rd ? 'scale(1.06)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the 1..91 chart (7 rows of 13, cells 72) ----------
const CX = 100, CY = 230, CS = 72;
const cellXY = (n: number) => ({ x: CX + ((n - 1) % 13) * CS, y: CY + Math.floor((n - 1) / 13) * CS });
const Chart: React.FC<{ a: number; green?: Record<number, number>; pulse?: number[]; pulseAt?: number; pulseTo?: number }> = ({ a, green = {}, pulse = [], pulseAt = 0, pulseTo = 1e9 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(91).map((i) => {
        const n = i + 1;
        const { x, y } = cellXY(n);
        const g = green[n] !== undefined && f >= green[n];
        const pu = pulse.includes(n) && f >= pulseAt && f < pulseTo;
        return (
          <div key={n} style={{ position: 'absolute', left: x + 2, top: y + 2, width: CS - 4, height: CS - 4, borderRadius: 12, background: g ? WIN : '#e9ecf4', color: g ? '#fff' : C.muted, fontSize: g ? 40 : 30, fontWeight: g ? 900 : 700, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a + (i % 13) * 0.5 + Math.floor(i / 13) * 1.5, 8), boxSizing: 'border-box', border: pu ? `6px solid ${C.violet}` : undefined, transform: g ? `scale(${Math.min(1.12, pop(f, green[n]))})` : pu ? `scale(${1 + 0.08 * Math.sin((f - pulseAt) / 4)})` : undefined, zIndex: g ? 2 : 1 }}>
            {n}
          </div>
        );
      })}
    </>
  );
};

// ---------- to-scale bar 1..1000: 10 blocks of 152.9 px + a 151.2 px last piece (90 numbers) ----------
const BX = 120, BW = 152.88, BL = 151.2;
const Bar: React.FC<{ y: number; h?: number; a: number; hiBlock?: number; hiAt?: number; leftPulse?: number }> = ({ y, h = 70, a, hiBlock, hiAt = 0, leftPulse }) => {
  const f = useCurrentFrame();
  const pl = leftPulse !== undefined && f >= leftPulse ? 1 + 0.08 * Math.max(0, Math.sin((f - leftPulse) / 4)) : 1;
  return (
    <div style={{ opacity: ease(f, a, 12) }}>
      {range(10).map((i) => {
        const hi = hiBlock === i && f >= hiAt;
        return <div key={i} style={{ position: 'absolute', left: BX + i * BW, top: y, width: BW - 3, height: h, borderRadius: 10, background: hi ? C.primarySoft : C.card, border: `4px solid ${hi ? WIN : C.violet}`, boxSizing: 'border-box' }} />;
      })}
      <div style={{ position: 'absolute', left: BX + 10 * BW, top: y - (pl - 1) * 40, width: BL, height: h + (pl - 1) * 80, borderRadius: 10, background: C.red, transformOrigin: '50% 50%' }} />
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const swap = wf(s, 0, 'is');
  const nine = wf(s, 0, 'ninety one');
  const first = 1 - ease(f, swap, 8);
  const tiles: [string, number][] = [['1', 0], ['2', 1], ['3', 2], ['…', 3], ['999', 4], ['1000', 5]];
  return (
    <>
      <TX x={960} y={170} center w={1500} a={-20} tex={T`9^2+9+1`} size={120} style={{ opacity: first, position: 'absolute' }} />
      <TX x={960} y={170} center w={1500} a={swap} tex={f >= nine ? T`81+9+1=91` : T`81+9+1=\,?`} size={120} color={f >= nine ? WIN : undefined} />
      {tiles.map(([t, i]) => (
        <Tile key={t} x={190 + i * 260} y={470} w={230} h={120} a={L(1, 0.1 + i * 0.05)} tex={t} size={64} />
      ))}
      <LB x={960} y={620} w={600} a={L(1, 0.35)} align="center" size={96} color={VD} weight={900}>?</LB>
      <Pill x={660} y={760} w={600} h={90} a={wf(s, 1, 'multiple')} bg={C.violet} size={50}>multiple of 91?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 300, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', gap: 28, fontSize: 54, fontWeight: 700 }}>
        <div style={row}>For how many integers <Tex tex="n" size={56} /> with <Mark on={wf(s, 0, 'from one')}><Tex tex="1\le n\le1000" size={56} /></Mark>,</div>
        <div style={row}>is <Mark on={wf(s, 1, 'divisible')}><Tex tex="n^2+n+1" size={60} /> divisible by 91</Mark>?</div>
      </div>
      <ChoiceRow x={490} y={520} show={-10} reads={[wf(s, 2, 'choice a'), wf(s, 2, 'choice b'), wf(s, 2, 'choice c'), wf(s, 2, 'choice d'), wf(s, 2, 'choice e')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sqf = sq(s, 0, 'square add add one hope');
  const box = (x: number, w: number, tex: string, a: number) => <Tile x={x} y={290} w={w} h={120} a={a} tex={tex} size={56} />;
  const arrow = (x: number, a: number) => <LB x={x} y={300} w={60} a={a} align="center" size={72} color={C.muted}>→</LB>;
  const w9 = wf(s, 1, 'nine gives');
  const w1 = wf(s, 1, 'one gives');
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 120, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, 2) }}>
        <Tex tex="1\le n\le1000" size={56} /> <span>and</span> <Tex tex="n^2+n+1" size={56} /> <span>divisible by 91</span>
      </div>
      {box(90, 110, 'n', wf(s, 0, 'we'))}
      {arrow(230, sqf[0])}
      {box(260, 140, 'n^2', sqf[0])}
      {arrow(430, sqf[1])}
      {box(460, 240, 'n^2+n', sqf[1])}
      {arrow(730, sqf[2])}
      {box(760, 360, 'n^2+n+1', sqf[2])}
      {arrow(1150, sqf[4])}
      <div style={{ position: 'absolute', left: 1190, top: 290, width: 650, height: 120, borderRadius: 26, border: `7px solid ${C.violet}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: VD, ...fadeUp(f, sqf[4]) }}>multiple of 91?</div>
      <Pill x={1190} y={450} w={420} h={84} a={wf(s, 0, 'winners')} bg={WIN} size={48}>yes = winner</Pill>
      <TX x={130} y={600} a={w9} tex={T`9\to91`} size={84} color={WIN} />
      <CheckMark x={650} y={604} a={wf(s, 1, 'wins')} />
      <TX x={130} y={730} a={w1} tex={T`1\to1+1+1=3`} size={84} color={C.muted} />
      <XMark x={980} y={738} a={wf(s, 1, 'loses')} />
    </>
  );
};

const makePause = (rows: React.ReactNode[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 130, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</div>
      ))}
      {showChoices && <ChoiceRow x={90} y={600} show={24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Row: React.FC<{ x: number; y: number; a: number; parts: { tex: string; color?: string; op?: number }[]; size?: number }> = ({ x, y, a, parts, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, a, 12) }}>
      {parts.map((p, i) => <div key={i} style={{ opacity: p.op ?? 1 }}><Tex tex={p.tex} size={size} color={p.color} /></div>)}
    </div>
  );
};

const SolSplit: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const mult7 = wf(s, 3, 'multiple', 0, 0);
  const only = wf(s, 3, 'only');
  const gray = ease(f, mult7, 10);
  const glow = ease(f, only, 10);
  return (
    <>
      <TX x={90} y={125} a={wf(s, 0, 'seven times')} tex={PRIMES} size={72} />
      <LB x={720} y={145} w={700} a={wf(s, 0, 'different')} size={48} color={VD} weight={900}>two different primes</LB>
      <TX x={90} y={255} a={wf(s, 1, 'so')} tex={T`n^2+n+1`} size={56} />
      <LB x={450} y={255} w={90} a={wf(s, 1, 'must')} size={64} color={C.muted} align="center">→</LB>
      <div style={{ position: 'absolute', left: 560, top: 235, width: 300, height: 110, borderRadius: 26, border: `7px solid ${P7}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: P7, ...fadeUp(f, wf(s, 1, 'seven')) }}>÷ 7</div>
      <div style={{ position: 'absolute', left: 900, top: 235, width: 300, height: 110, borderRadius: 26, border: `7px solid ${P13}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, color: P13, ...fadeUp(f, wf(s, 1, 'thirteen')) }}>÷ 13</div>
      <LB x={1260} y={262} w={600} a={wf(s, 1, 'thirteen', 0, 12)} size={48} color={C.ink} weight={900}>both must open</LB>
      <TX x={90} y={415} a={wf(s, 2, 'seven q')} tex={T`n=7q+r`} size={72} />
      <TX x={90} y={540} a={wf(s, 3, 'in')} tex={T`n^2+n+1=49q^2+14qr+r^2+7q+r+1`} size={56} />
      <Row x={90} y={640} a={wf(s, 3, 'every')} size={56} parts={[{ tex: T`=7(7q^2+2qr+q)`, color: gray > 0.5 ? C.muted : undefined, op: 1 - 0.55 * gray }, { tex: T`+\,r^2+r+1`, color: glow > 0 ? VD : undefined }]} />
      <LB x={90} y={725} w={700} a={mult7} size={48} color={C.muted} weight={900}>multiple of 7</LB>
      <Pill x={1140} y={650} w={560} h={90} a={wf(s, 3, 'matters')} bg={WIN} size={52}>only r matters</Pill>
    </>
  );
};

// ---------- table of r^2 + r + 1 ----------
const TCX = (k: number) => 306 + k * 120;
const VALS = [1, 3, 7, 13, 21, 31, 43, 57, 73, 91, 111, 133, 157];
const Leaves: React.FC<{ x: number; y: number; color: string; div: number; t0: number; t1: number; t2: number; v1: string; v2: string; op?: number }> = ({ x, y, color, div, t0, t1, t2, v1, v2, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: 16, fontSize: 56, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: ease(f, t0, 10) * op }}>
      <span>÷ {div} leaves</span>
      <span style={{ opacity: ease(f, t1, 8), fontSize: 64 }}>{v1}</span>
      <span style={{ opacity: ease(f, t2, 8) }}>or</span>
      <span style={{ opacity: ease(f, t2 + 6, 8), fontSize: 64 }}>{v2}</span>
    </div>
  );
};
const SolTable: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t0 = sq(s, 0, 'one three seven thirteen twenty one thirty one forty three', 'gives');
  const colVal = [t0[0], t0[1], t0[2], t0[3], t0[4], t0[6], t0[8]];
  const hz = wf(s, 0, 'zero');
  const colStart = (k: number) => (k < 7 ? colVal[k] : k === 12 ? wf(s, 2, 'one hundred') : wf(s, 2, 'same', 0, (k - 7) * 8));
  const hdr = (k: number) => (k < 7 ? hz + k * 4 : colStart(k) - 4);
  const lit7 = [2, 4], lit13 = [3, 9];
  const at7 = [wf(s, 1, 'only seven', 1), wf(s, 1, 'twenty one')];
  const at13 = [wf(s, 3, 'only thirteen', 1), wf(s, 3, 'ninety one')];
  const dim7 = 1 - ease(f, at(s, 2, 0.0), 10);
  const cell = (k: number, row: 0 | 1) => {
    const a = row === 0 ? hdr(k) : colStart(k);
    const lit = row === 1 && ((lit7.includes(k) && f >= at7[lit7.indexOf(k)]) || (lit13.includes(k) && f >= at13[lit13.indexOf(k)]));
    const col = lit7.includes(k) && lit && f < at13[0] ? P7 : lit7.includes(k) && lit ? (f >= at(s, 2, 0.0) ? '#c9d4ea' : P7) : P13;
    return (
      <div key={`${row}${k}`} style={{ position: 'absolute', left: TCX(k) + 4, top: row === 0 ? 260 : 380, width: 112, height: 90, borderRadius: 16, background: lit ? (col === P13 ? C.violetSoft : col === P7 ? '#dbe8ff' : C.card) : row === 0 ? '#e9ecf4' : C.card, border: lit ? `7px solid ${col}` : '4px solid #e9ecf4', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: row === 0 ? C.muted : C.ink, opacity: ease(f, a, 10), boxShadow: row === 1 ? '0 4px 12px rgba(30,40,80,0.08)' : undefined }}>
        {row === 0 ? k : VALS[k]}
      </div>
    );
  };
  return (
    <>
      <LB x={44} y={275} w={200} a={2} size={56} color={C.ink} weight={900}>r</LB>
      <TX x={44} y={392} a={2} tex={T`r^2+r+1`} size={48} />
      {range(13).map((k) => cell(k, 0))}
      {range(13).map((k) => cell(k, 1))}
      <TX x={TCX(2) + 12} y={478} center w={300} a={at7[0]} tex={T`7=7\times1`} size={48} style={{ opacity: ease(f, at7[0], 10) * dim7 }} />
      <TX x={TCX(4) + 92} y={478} center w={300} a={at7[1]} tex={T`21=7\times3`} size={48} style={{ opacity: ease(f, at7[1], 10) * dim7 }} />
      <TX x={TCX(3) + 62} y={485} center w={300} a={at13[0]} tex={T`13=13\times1`} size={48} />
      <TX x={TCX(9) + 62} y={485} center w={300} a={at13[1]} tex={T`91=13\times7`} size={48} />
      <Leaves x={306} y={575} color={P7} div={7} t0={wf(s, 1, 'remainder')} t1={wf(s, 1, 'two')} t2={wf(s, 1, 'or')} v1="2" v2="4" op={dim7 * 0.6 + 0.4} />
      <Leaves x={306} y={745} color={P13} div={13} t0={wf(s, 3, 'remainder')} t1={wf(s, 3, 'three')} t2={wf(s, 3, 'or')} v1="3" v2="9" />
      <LB x={306} y={670} w={1300} a={wf(s, 2, 'same list')} size={48} color={C.ink} weight={900} style={{ opacity: ease(f, wf(s, 2, 'same list'), 12) }}>same rule for 13: only r matters</LB>
    </>
  );
};

const SolCodes: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const PX = 1110;
  const slots = [{ l: '÷ 7', c: P7, v: '2', r: '2 or 4', rt: wf(s, 0, 'seven'), vt: wf(s, 1, 'two') }, { l: '÷ 13', c: P13, v: '9', r: '3 or 9', rt: wf(s, 0, 'thirteen'), vt: wf(s, 1, 'then', 0, 8) }];
  const early = 1 - ease(f, L(3, 0.0), 10);
  const p4 = ease(f, wf(s, 4, 'then'), 10) * (1 - ease(f, L(5, 0.0), 10));
  const p3 = ease(f, L(3, 0.4), 12) * (1 - ease(f, L(4, 0.0), 10));
  const four = wf(s, 5, 'is four');
  const nine = wf(s, 1, 'nine', 0, 0, 1);
  return (
    <>
      <div style={{ opacity: 1 }}>
        {slots.map((sl, i) => (
          <div key={i}>
            <Pill x={PX + i * 380} y={125} w={340} h={80} a={sl.rt} bg={sl.c} size={50}>{sl.r}</Pill>
            <div style={{ position: 'absolute', left: PX + i * 380, top: 225, width: 340, height: 150, borderRadius: 26, border: `7px solid ${sl.c}`, background: C.card, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(0, 0.3 + i * 0.15)) }}>
              <div style={{ fontSize: 48, fontWeight: 900, color: sl.c }}>{sl.l}</div>
              {f >= sl.vt && <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, lineHeight: 1, opacity: ease(f, sl.vt, 8) }}>{sl.v}</div>}
            </div>
            <CheckMark x={PX + i * 380 + 140} y={385} a={sl.vt + 10} size={64} />
          </div>
        ))}
      </div>
      <div style={{ opacity: early }}>
        <TX x={100} y={290} a={wf(s, 1, 'two', 0, -6)} tex={T`9\to(2,9)`} size={96} />
        <TX x={100} y={470} a={wf(s, 2, 'seven times')} tex={T`7\times13=91`} size={84} />
        <LB x={100} y={580} w={600} a={wf(s, 2, 'codes', 0, 0, 1)} size={52} color={C.ink} weight={900}>91 codes</LB>
      </div>
      <Chart a={L(3, 0.1)} green={{ 9: L(3, 0.1) }} pulse={[10, 52]} pulseAt={wf(s, 3, 'could')} pulseTo={L(5, 0.0)} />
      <div style={{ opacity: p3 }}>
        <TX x={PX} y={480} a={wf(s, 3, 'could')} tex={T`10\to(3,10)`} size={64} />
        <TX x={PX} y={575} a={wf(s, 3, 'could', 0, 14)} tex={T`52\to(3,0)`} size={64} />
        <LB x={PX} y={675} w={600} a={wf(s, 3, 'share')} size={52} color={VD} weight={900}>same code?</LB>
      </div>
      <div style={{ opacity: p4 }}>
        <LB x={PX} y={480} w={760} a={wf(s, 4, 'then')} size={48} color={C.ink} weight={900}>gap divisible by 7 and 13</LB>
        <TX x={PX} y={550} a={wf(s, 4, 'at least')} tex={T`\Rightarrow\ \text{gap}\ge91`} size={60} />
        <TX x={PX} y={650} a={wf(s, 4, 'too')} tex={T`\text{biggest gap: }91-1=90`} size={52} color={C.red} />
        <XMark x={PX + 640} y={735} a={wf(s, 4, 'far')} size={72} />
      </div>
      <LB x={PX} y={480} w={760} a={wf(s, 5, 'every code')} size={48} color={C.ink} weight={900}>91 numbers, 91 codes:</LB>
      <LB x={PX} y={545} w={760} a={wf(s, 5, 'used')} size={48} color={C.ink} weight={900}>each used once</LB>
      <TX x={PX} y={640} a={wf(s, 5, 'two times')} tex={f >= four ? T`2\times2=4` : T`2\times2=\,?`} size={96} color={f >= four ? WIN : C.ink} />
    </>
  );
};

const SolBlocks: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const y = 400;
  const l0 = 1 - ease(f, L(1, 0.0), 10);
  const BE = BX + 10 * BW - 3;
  const fortyW = wf(s, 1, 'forty');
  const stripX = 820, stripY = 620;
  const slotOn = f >= wf(s, 3, 'one thousand');
  const l3 = 1 - ease(f, L(4, 0.0), 10);
  const l5 = 1 - ease(f, L(5, 0.0), 10);
  const forty4 = wf(s, 5, 'forty four');
  const sumTex = f >= forty4 ? T`40+4=44` : f >= wf(s, 4, 'so') ? T`40+4=\,?` : f >= fortyW ? T`10\times4=40` : T`10\times4=\,?`;
  const sumA = f >= wf(s, 4, 'so') ? wf(s, 4, 'so') : wf(s, 1, 'ten times');
  return (
    <>
      <div style={{ opacity: l0 }}>
        <LB x={BX} y={y - 80} w={900} a={wf(s, 0, 'every block')} size={48} color={C.ink} weight={900}>91 numbers{f >= wf(s, 0, 'four') ? ', 4 winners' : ''}</LB>
        <TX x={BX} y={y + 110} a={wf(s, 0, 'adding')} tex={T`9+91=100`} size={64} />
        <LB x={BX + 520} y={y + 125} w={700} a={wf(s, 0, 'change')} size={48} color={VD} weight={900}>same code (2, 9)</LB>
      </div>
      <Bar y={y} a={2} hiBlock={0} hiAt={wf(s, 0, 'every block')} />
      {f >= wf(s, 1, 'reach') && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, wf(s, 1, 'reach'), 12) }}>
          <path d={`M ${BX} ${y - 22} V ${y - 40} H ${BE} V ${y - 22}`} fill="none" stroke={WIN} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
      <TX x={(BX + BE) / 2} y={y - 140} center w={900} a={wf(s, 1, 'reach')} tex={T`10\times91=910`} size={72} />
      <TX x={BX} y={y + 110} a={sumA} tex={sumTex} size={84} color={f >= forty4 ? WIN : C.ink} />
      <Pill x={670} y={y + 112} w={200} h={80} a={wf(s, 1, 'so far')} bg={C.violet} size={48} style={{ opacity: l3 }}>so far</Pill>
      {/* the last piece, enlarged */}
      <TX x={BX} y={stripY + 12} a={wf(s, 2, 'ninety')} tex={T`1000-910=90`} size={64} />
      {f >= wf(s, 2, 'ninety') && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, wf(s, 2, 'ninety'), 12) }}>
          <path d={`M ${BX + 10 * BW} ${y + 74} L ${stripX} ${stripY - 6} M ${BX + 10 * BW + BL} ${y + 74} L ${stripX + 510} ${stripY - 6}`} stroke={C.red} strokeWidth={5} strokeDasharray="12 8" fill="none" />
        </svg>
      )}
      <Tile x={stripX} y={stripY} w={190} h={100} a={wf(s, 2, 'ninety')} tex="911" size={56} border={C.red} />
      <Tile x={stripX + 200} y={stripY} w={110} h={100} a={wf(s, 2, 'ninety')} tex="\ldots" size={56} border={C.red} />
      <Tile x={stripX + 320} y={stripY} w={190} h={100} a={wf(s, 2, 'ninety')} tex="1000" size={56} border={C.red} />
      <Tile x={stripX + 520} y={stripY} w={190} h={100} a={wf(s, 2, 'just one')} tex={slotOn ? '1001' : ''} size={56} border={C.red} dashed bg={slotOn ? '#ffe9e9' : 'rgba(255,255,255,0)'} />
      <div style={{ opacity: 1 - ease(f, L(4, 0.0), 10) }}>
        <TX x={stripX} y={stripY + 125} a={wf(s, 3, 'eleven')} tex={T`1001=11\times91`} size={56} />
        <TX x={stripX + 520} y={stripY + 125} a={wf(s, 3, 'both')} tex={T`(0,0)`} size={56} />
      </div>
      <div style={{ opacity: ease(f, L(4, 0.1), 10) * l5 }}>
        <Pill x={700} y={stripY + 125} w={500} h={84} a={wf(s, 4, 'zero')} bg={C.card} color={C.red} size={48} style={{ border: `5px solid ${P7}` }}>0 vs 2 or 4 ✗</Pill>
        <Pill x={1240} y={stripY + 125} w={500} h={84} a={wf(s, 4, 'either')} bg={C.card} color={C.red} size={48} style={{ border: `5px solid ${P13}` }}>0 vs 3 or 9 ✗</Pill>
      </div>
      <LB x={1650} y={285} w={400} a={wf(s, 4, 'all four')} align="center" size={48} color={WIN} weight={900}>still 4 winners</LB>
      {f >= wf(s, 5, 'choice') && (
        <>
          <Pill x={stripX} y={stripY + 115} w={480} h={100} a={wf(s, 5, 'choice')} bg={C.green} size={72}>D · 44</Pill>
          <Confetti x={stripX + 240} y={stripY + 165} start={lineEnd(s, 5)} seed={5} />
        </>
      )}
      <Chime a={lineEnd(s, 5)} />
    </>
  );
};

const SolFactor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const chip7 = wf(s, 2, 'seven'), chip13 = wf(s, 2, 'thirteen');
  const hov = (k: number) => 8 * Math.sin((f + k) / 7);
  return (
    <>
      <TX x={120} y={130} a={wf(s, 0, 'taking')} tex={T`n^2+n+1-91`} size={84} />
      <LB x={120} y={248} w={1600} a={wf(s, 0, 'doesn\'t')} size={48} color={VD} weight={900}>still a multiple of 91, or still not</LB>
      <Row x={120} y={335} a={wf(s, 1, 'we get')} size={84} parts={[{ tex: T`n^2+n-90` }, { tex: T`\ =(n-9)(n+10)`, op: ease(f, wf(s, 1, 'that factors'), 10) }]} />
      <TX x={120} y={465} a={wf(s, 1, 'times')} tex={T`10\times(-9)=-90`} size={56} />
      <TX x={780} y={465} a={wf(s, 1, 'times', 0, 14)} tex={T`10+(-9)=1`} size={56} />
      <Tile x={330} y={640} w={320} h={140} a={wf(s, 2, 'these')} tex="n-9" size={64} border={C.violet} />
      <Tile x={1270} y={640} w={320} h={140} a={wf(s, 2, 'these')} tex="n+10" size={64} border={C.violet} />
      {[{ p: 7, a: chip7, y: 625 }, { p: 13, a: chip13, y: 790 }].map(({ p, a, y }, k) => (
        <div key={p}>
          <LB x={830} y={y - 42} w={110} a={a} align="center" size={72} color={PC[p]}>←</LB>
          <LB x={1090} y={y - 42} w={110} a={a} align="center" size={72} color={PC[p]}>→</LB>
          <PChip x={960} y={y + hov(k * 9)} p={p} a={a} size={76} />
        </div>
      ))}
      <LB x={960} y={668} w={200} a={chip7 + 10} align="center" size={48} color={C.ink} weight={900}>or</LB>
    </>
  );
};

/** The pair card of solution 2: n-9 and n+10 with prime chips on the box they divide. */
const PX2 = [1100, 1500];
const PairCard: React.FC<{ a: number; chips: { p: number; side: 0 | 1; from: number; to?: number }[]; vals?: { l: string; r: string; from: number; to: number } }> = ({ a, chips, vals }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tile x={PX2[0]} y={170} w={360} h={100} a={a} tex="n-9" size={64} border={C.violet} />
      <Tile x={PX2[1]} y={170} w={360} h={100} a={a} tex="n+10" size={64} border={C.violet} />
      {chips.map((c, i) => {
        if (f >= (c.to ?? 1e9)) return null;
        const same = chips.filter((d, j) => j < i && d.side === c.side && f >= d.from && f < (d.to ?? 1e9)).length;
        return <PChip key={i} x={PX2[c.side] + 40 + same * 90} y={148} p={c.p} a={c.from} size={76} />;
      })}
      {vals && f >= vals.from && f < vals.to && (
        <>
          <Tile x={PX2[0]} y={290} w={360} h={100} a={vals.from} tex={vals.l} size={64} />
          <Tile x={PX2[1]} y={290} w={360} h={100} a={vals.from} tex={vals.r} size={64} />
        </>
      )}
    </>
  );
};
const NumRow: React.FC<{ y: number; a: number; nums: string[]; hi?: number; hiAt?: number; color?: string }> = ({ y, a, nums, hi, hiAt = 0, color = C.card }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((t, i) => {
        const on = hi === i && f >= hiAt;
        return (
          <div key={i} style={{ position: 'absolute', left: 1100 + i * 108, top: y, width: 102, height: 86, borderRadius: 16, background: on ? C.primarySoft : color, border: `${on ? 7 : 4}px solid ${on ? WIN : '#e9ecf4'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, ...fadeUp(f, a + i * 3, 10) }}>{t}</div>
        );
      })}
    </>
  );
};
const SolShare: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const g9 = wf(s, 0, 'n is nine', 2), g81 = wf(s, 1, 'eighty one'), g16 = wf(s, 4, 'sixteen'), g74 = wf(s, 6, 'seventy four');
  const cnt = f >= g74 ? 4 : f >= g16 ? 3 : f >= g81 ? 2 : f >= g9 ? 1 : 0;
  const show = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const t3 = wf(s, 3, 'say'), t5 = wf(s, 5, 'or say');
  return (
    <>
      <LB x={100} y={150} w={900} a={2} size={48} color={VD} weight={900}>first block: 1 to 91</LB>
      <Chart a={2} green={{ 9: g9, 81: g81, 16: g16, 74: g74 }} />
      <PairCard a={4} vals={{ l: '0', r: '19', from: wf(s, 0, 'then'), to: L(1, 0.0) }} chips={[
        { p: 7, side: 0, from: wf(s, 0, 'both'), to: L(1, 0.0) }, { p: 13, side: 0, from: wf(s, 0, 'both', 0, 6), to: L(1, 0.0) },
        { p: 7, side: 1, from: wf(s, 1, 'both'), to: L(2, 0.0) }, { p: 13, side: 1, from: wf(s, 1, 'both', 0, 6), to: L(2, 0.0) },
        { p: 13, side: 1, from: t3 + 14, to: t5 }, { p: 7, side: 0, from: wf(s, 3, 'seven'), to: t5 },
        { p: 13, side: 0, from: wf(s, 5, 'thirteen'), to: 1e9 }, { p: 7, side: 1, from: wf(s, 5, 'multiple', 0, 8) , to: 1e9 },
      ]} />
      {/* L1 values */}
      {f >= wf(s, 1, 'then') && f < L(2, 0.0) && (
        <>
          <Tile x={PX2[0]} y={290} w={360} h={100} a={wf(s, 1, 'then')} tex="72" size={64} />
          <Tile x={PX2[1]} y={290} w={360} h={100} a={wf(s, 1, 'then')} tex="91" size={64} />
        </>
      )}
      {/* L2 bracket +19 */}
      {f >= wf(s, 2, 'more') && f < t3 && (
        <>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, wf(s, 2, 'nineteen'), 10) * (1 - ease(f, t3, 8)) }}>
            <path d={`M ${PX2[0] + 180} 282 V 308 H ${PX2[1] + 180} V 282`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          </svg>
          <Pill x={1380} y={326} w={200} h={80} a={wf(s, 2, 'nineteen')} bg={C.violet} size={56}>+19</Pill>
          <TX x={1100} y={430} a={wf(s, 2, 'more')} tex={T`10-(-9)=19`} size={64} />
        </>
      )}
      <div style={{ opacity: show(t3, t5) }}>
        <NumRow y={300} a={t3} nums={['13', '26', '39', '52', '65', '78', '91']} hi={1} hiAt={wf(s, 4, 'only')} />
        <LB x={1100} y={395} w={700} a={wf(s, 3, 'take')} size={48} color={C.muted} weight={900}>minus 19</LB>
        <NumRow y={460} a={wf(s, 3, 'take')} nums={['−6', '7', '20', '33', '46', '59', '72']} hi={1} hiAt={wf(s, 4, 'only')} />
        <TX x={1100} y={600} a={wf(s, 4, 'so n')} tex={T`26-10=16`} size={64} />
      </div>
      <div style={{ opacity: ease(f, t5, 8) }}>
        <NumRow y={300} a={t5} nums={['0', '13', '26', '39', '52', '65', '78']} hi={5} hiAt={wf(s, 6, 'only')} />
        <LB x={1100} y={395} w={700} a={wf(s, 5, 'add')} size={48} color={C.muted} weight={900}>plus 19</LB>
        <NumRow y={460} a={wf(s, 5, 'add')} nums={['19', '32', '45', '58', '71', '84', '97']} hi={5} hiAt={wf(s, 6, 'only')} />
        <TX x={1100} y={600} a={wf(s, 6, 'pairs with')} tex={T`84=7\times12`} size={56} />
        <TX x={1100} y={690} a={wf(s, 6, 'so n')} tex={T`65+9=74`} size={64} />
      </div>
      <Pill x={100} y={760} w={420} h={80} a={g9} bg={WIN} size={48}>{cnt} winner{cnt === 1 ? '' : 's'} found</Pill>
    </>
  );
};

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X = (n: number) => 120 + (n - 911) * 18.46;
  const win = [919, 926, 984, 991];
  const t91 = wf(s, 1, 'ninety one');
  const cut = wf(s, 1, 'stopping');
  const fort = wf(s, 0, 'forty four');
  const y = 560;
  return (
    <>
      <TX x={120} y={130} a={wf(s, 0, 'end at')} tex={T`11\times91=1001`} size={84} />
      <TX x={120} y={250} a={wf(s, 0, 'eleven times', 0, 0, 0)} tex={f >= fort ? T`11\times4=44` : T`11\times4=\,?`} size={84} color={f >= fort ? WIN : C.ink} />
      <div style={{ opacity: ease(f, L(1, 0.0), 12) }}>
        <LB x={120} y={395} w={900} a={L(1, 0.0)} size={48} color={VD} weight={900}>last block: 911 to 1001</LB>
        <div style={{ position: 'absolute', left: X(911), top: y, width: X(1001) - X(911), height: 10, borderRadius: 5, background: C.line }} />
        {[911, 1000, 1001].map((n) => (
          <div key={n} style={{ position: 'absolute', left: X(n) - 3, top: y - 20, width: 6, height: 50, background: C.ink, borderRadius: 3 }} />
        ))}
        <LB x={X(911)} y={y + 45} w={160} a={L(1, 0.0)} align="center" size={48} color={C.ink} weight={900}>911</LB>
        <LB x={X(1000) - 60} y={y + 45} w={160} a={L(1, 0.0)} align="center" size={48} color={C.ink} weight={900}>1000</LB>
        <LB x={X(1001)} y={y - 150} w={160} a={cut} align="center" size={48} color={C.red} weight={900}>1001</LB>
        {win.map((n) => (
          <div key={n}>
            <div style={{ position: 'absolute', left: X(n) - 22, top: y - 17, width: 44, height: 44, borderRadius: '50%', background: WIN, opacity: ease(f, L(1, 0.1), 8) }} />
            <LB x={X(n)} y={y - 90} w={140} a={L(1, 0.1)} align="center" size={48} color={WIN} weight={900} style={n === 991 ? { transform: `scale(${1 + 0.15 * ease(f, t91, 8)})` } : undefined}>{n}</LB>
          </div>
        ))}
        {f >= cut && (
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, cut, 10) }}>
            <path d={`M ${(X(1000) + X(1001)) / 2} ${y - 60} V ${y + 90}`} stroke={C.red} strokeWidth={8} strokeDasharray="14 9" strokeLinecap="round" />
          </svg>
        )}
      </div>
      <TX x={120} y={730} a={t91} tex={T`910+81=991`} size={64} />
      <TX x={820} y={730} a={wf(s, 1, 'loses')} tex={T`991<1000`} size={64} />
      <CheckMark x={1250} y={734} a={wf(s, 1, 'nobody')} size={64} />
      <div style={{ position: 'absolute', left: 1060, top: 165, width: 760, height: 160, borderRadius: 28, background: C.violetSoft, border: `5px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 56, fontWeight: 900, color: VD, lineHeight: 1.15, ...fadeUp(f, wf(s, 2, 'where')) }}>Need to know where?<br />Find the winners</div>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const Y = [120, 300, 480, 660];
  const card = (i: number, label: string, children: React.ReactNode) => {
    const a = L(i, 0.0);
    if (f < a) return null;
    const dim = i < 3 ? 1 - 0.4 * ease(f, L(i + 1, 0.0), 10) : 1;
    return (
      <div key={i} style={{ opacity: ease(f, a, 10) * dim }}>
        <div style={{ position: 'absolute', left: 80, top: Y[i], width: 1760, height: 160, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.1)' }} />
        <div style={{ position: 'absolute', left: 120, top: Y[i] + 38, fontSize: 64, fontWeight: 900, color: C.red, whiteSpace: 'nowrap' }}>{label}</div>
        {children}
      </div>
    );
  };
  const dash = (x: number, y: number, w: number, txt: string, a: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, borderRadius: 20, border: `5px dashed ${C.red}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.red, ...fadeUp(f, a, 10), whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      {card(0, 'A  20', (
        <>
          <TX x={430} y={Y[0] + 42} a={wf(s, 0, 'only ten')} tex={T`10\times2=20`} size={56} />
          {dash(900, Y[0] + 38, 440, 'half the winners', wf(s, 0, 'two winners'))}
          {dash(1380, Y[0] + 38, 360, 'last piece', wf(s, 0, 'blocks', 0, 8))}
        </>
      ))}
      {card(1, 'B  22', (
        <>
          <TX x={430} y={Y[1] + 42} a={wf(s, 1, 'uses')} tex={T`11\times2=22`} size={56} />
          <TX x={830} y={Y[1] + 42} a={wf(s, 1, 'thirteen')} tex={T`{\div}\,13\text{ leaves }3`} size={56} />
          {dash(1270, Y[1] + 38, 300, 'forgets 9', wf(s, 1, 'halves'))}
        </>
      ))}
      {card(2, 'C  40', (
        <>
          <TX x={430} y={Y[2] + 42} a={wf(s, 2, 'counts')} tex={T`10\times4=40`} size={56} />
          {dash(830, Y[2] + 38, 370, 'last piece', wf(s, 2, 'forgets'))}
        </>
      ))}
      {card(3, 'E  48', (
        <>
          <TX x={330} y={Y[3] + 42} a={wf(s, 3, 'twelve')} tex={T`12\times4=48`} size={52} />
          <TX x={690} y={Y[3] + 42} a={wf(s, 3, 'but')} tex={T`12\times91=1092>1000`} size={52} />
          <TX x={1360} y={Y[3] + 42} a={wf(s, 3, 'eleven')} tex={T`11\times91=1001`} size={52} />
        </>
      ))}
    </>
  );
};

const QCard: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <div style={{ position: 'absolute', left: 160, top: 200, width: 1600, height: 300, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', gap: 28, fontSize: 54, fontWeight: 700 }}>
      <div style={{ ...row, ...fadeUp(f, wf(s, 0, 'for')) }}>For how many integers <Tex tex="n" size={56} /> with <Tex tex="1\le n\le100" size={56} />,</div>
      <div style={{ ...row, ...fadeUp(f, wf(s, 1, 'is')) }}>is <Tex tex="n^2+n+1" size={60} /> divisible by 39?</div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => <QCard s={s} />;

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const SX = 168, SW = 72, SY = 640;
  const lit: Record<number, number> = { 3: wf(s, 3, 'three'), 9: wf(s, 3, 'nine'), 16: wf(s, 3, 'sixteen'), 22: wf(s, 3, 'twenty two', 0, 0, 1) };
  const green: Record<number, number> = { 16: wf(s, 4, 'sixteen'), 22: wf(s, 4, 'twenty two') };
  const rem: Record<number, string> = { 3: '0', 9: '0', 16: '1', 22: '1' };
  const l2 = 1 - ease(f, L(3, 0.0), 10);
  const six = wf(s, 4, 'six');
  const r4 = wf(s, 4, 'only');
  return (
    <>
      <TX x={100} y={125} a={wf(s, 0, 'three times')} tex={T`39=\textcolor{#f59f0a}{3}\times\textcolor{#7b61ff}{13}`} size={72} />
      <div style={{ opacity: l2 }}>
        <LB x={100} y={250} w={200} a={wf(s, 0, 'prime')} size={56} color={C.ink} weight={900}>r</LB>
        <TX x={100} y={345} a={wf(s, 0, 'prime')} tex={T`r^2+r+1`} size={48} />
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Tile x={360 + k * 150} y={240} w={140} h={84} a={wf(s, 0, 'prime')} tex={String(k)} size={52} bg="#e9ecf4" />
            <Tile x={360 + k * 150} y={335} w={140} h={84} a={wf(s, 0, 'prime')} tex={String([1, 3, 7][k])} size={52} bg={k === 1 && f >= wf(s, 0, 'one works') ? '#fff0d6' : C.card} border={k === 1 && f >= wf(s, 0, 'one works') ? P3 : undefined} />
          </div>
        ))}
        <LB x={100} y={445} w={700} a={wf(s, 0, 'remainder')} size={52} color={P3} weight={900}>÷ 3 leaves 1</LB>
        <TX x={960} y={345} a={wf(s, 1, 'one times')} tex={T`1\times2=2`} size={72} />
        <LB x={1330} y={375} w={500} a={wf(s, 1, 'two winners')} size={48} color={C.ink} weight={900}>per block of 39</LB>
      </div>
      <LB x={f >= L(3, 0.0) ? 840 : 960} y={250} w={900} a={wf(s, 1, 'thirteen')} size={52} color={P13} weight={900}>÷ 13 leaves 3 or 9</LB>
      <TX x={100} y={530} a={wf(s, 2, 'two full')} tex={T`2\times39=78`} size={64} />
      <TX x={620} y={530} a={wf(s, 2, 'four')} tex={T`2\times2=4`} size={64} />
      <TX x={1060} y={530} a={wf(s, 2, 'twenty two')} tex={T`100-78=22`} size={64} />
      <TX x={840} y={360} a={L(3, 0.0)} tex={T`78+1=79,\ \ldots,\ 78+22=100`} size={56} />
      <LB x={840} y={440} w={900} a={L(3, 0.0) + 12} size={48} color={VD} weight={900}>same codes as 1 to 22</LB>
      {f < r4 && [3, 9, 16, 22].map((n) => <LB key={n} x={SX + (n - 1) * SW + SW / 2} y={735} w={SW + 40} a={lit[n]} align="center" size={56} color={P13} weight={900}>{n % 13}</LB>)}
      {f < r4 && <LB x={44} y={735} w={360} a={lit[3]} size={48} color={P13} weight={900}>÷ 13 leaves</LB>}
      {range(22).map((i) => {
        const n = i + 1;
        const lt = lit[n] !== undefined && f >= lit[n];
        const gr = green[n] !== undefined && f >= green[n];
        return (
          <div key={n} style={{ position: 'absolute', left: SX + i * SW, top: SY, width: SW - 4, height: 76, borderRadius: 10, background: gr ? WIN : lt ? C.violetSoft : '#e9ecf4', color: gr ? '#fff' : C.muted, fontSize: gr || lt ? 40 : 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(3, 0.0) + i * 0.5, 8), boxSizing: 'border-box', border: lt && !gr ? `5px solid ${P13}` : undefined, transform: gr ? `scale(${Math.min(1.15, pop(f, green[n]))})` : undefined }}>{n}</div>
        );
      })}
      <LB x={44} y={735} w={260} a={r4} size={48} color={P3} weight={900}>÷ 3 leaves</LB>
      {[3, 9, 16, 22].map((n) => <LB key={n} x={SX + (n - 1) * SW + SW / 2} y={735} w={SW + 40} a={r4} align="center" size={56} color={rem[n] === '1' ? WIN : C.muted} weight={900}>{rem[n]}</LB>)}
      <TX x={100} y={350} a={wf(s, 4, 'four plus')} tex={f >= six ? T`4+2=6` : T`4+2=\,?`} size={84} color={f >= six ? WIN : C.ink} />
      <Chime a={lineEnd(s, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TX x={500} y={130} a={wf(s, 0, 'one prime')} tex={T`\textcolor{#3c83f6}{7}:\ 2\text{ choices}`} size={72} />
      <TX x={500} y={250} a={wf(s, 0, 'at a time')} tex={T`\textcolor{#7b61ff}{13}:\ 2\text{ choices}`} size={72} />
      <TX x={500} y={375} a={wf(s, 0, 'multiply')} tex={T`2\times2=4`} size={88} color={WIN} />
      <Bar y={600} h={90} a={L(1, 0.0)} leftPulse={wf(s, 1, 'leftovers')} />
      <LB x={BX} y={710} w={900} a={wf(s, 1, 'full')} size={48} color={VD} weight={900}>full blocks</LB>
      <LB x={1300} y={710} w={500} a={wf(s, 1, 'leftovers')} size={48} color={C.red} weight={900} style={{ textAlign: 'right' }}>leftovers!</LB>
      <SignOff start={at(s, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 1000</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="n^2+n+1" size={64} /> divisible by 91?</span>,
  ], true),
  'sol1-split': SolSplit,
  'sol1-table': SolTable,
  'sol1-codes': SolCodes,
  'sol1-blocks': SolBlocks,
  'sol2-factor': SolFactor,
  'sol2-share': SolShare,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 100</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex="n^2+n+1" size={64} /> divisible by 39?</span>,
  ], false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 9 is green, an arrow to 81 + 9 + 1, two grey "?" tiles. No answer, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['9 Works.', <span key="r">Who <span style={{ color: C.red }}>Else?</span></span>]}>
    <svg width={640} height={420} viewBox="0 0 640 420">
      <rect x={20} y={40} width={150} height={150} rx={28} fill={WIN} />
      <text x={95} y={150} textAnchor="middle" fontSize={120} fontWeight={900} fill="#fff">9</text>
      <path d="M190 115 H250 M232 92 L256 115 L232 138" stroke={C.ink} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={270} y={142} fontSize={84} fontWeight={900} fill={C.ink}>81+9+1</text>
      {[60, 250].map((x) => (
        <g key={x}>
          <rect x={x} y={250} width={150} height={130} rx={28} fill="#e9ecf4" />
          <text x={x + 75} y={345} textAnchor="middle" fontSize={110} fontWeight={900} fill={C.muted}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
