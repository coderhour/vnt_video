import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-gcd-sum-to-sixty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const G2 = C.primary; // twos part (4)
const G3 = C.violet; // threes part (3)
const G5 = C.amber; // fives part (5)
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `skip` = which word of the phrase. Throws when absent. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; fg?: string; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, fg, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: fg ?? (soft ? color : '#fff'), border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string; size?: number }> = ({ x, y, start, children, color = OK, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={size + 8} height={size + 8} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The pinned "60 = 4 × 3 × 5", top right under the badge. */
const Pin: React.FC<{ from?: number }> = ({ from = 0 }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: 92, background: C.card, borderRadius: 999, padding: '2px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', opacity: ease(f, from, 12), whiteSpace: 'nowrap', fontWeight: 800 }}>
      <Tex tex={T`60 = ${tc(G2, '4')} \times ${tc(G3, '3')} \times ${tc(G5, '5')}`} size={48} />
    </div>
  );
};

// a rounded square with a big number
const Sq: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; fg?: string; border?: string; size?: number; dashed?: boolean; children: React.ReactNode }> = ({ x, y, w, h, start, bg = '#fff', fg = C.ink, border = 'transparent', size = 56, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.round(Math.min(w, h) * 0.22), background: bg, color: fg, border: `5px ${dashed ? 'dashed' : 'solid'} ${border}`, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: dashed ? 'none' : '0 4px 12px rgba(30,40,80,0.10)', opacity: ease(f, start, 6), transform: `scale(${0.7 + 0.3 * p})` }}>
      {children}
    </div>
  );
};


/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 72, center = true }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1]))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: size * 0.25, fontWeight: 800 }}>
      {parts.map(([tex, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={tex} size={size} /></span>
      ))}
    </div>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 190, w, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), fontWeight: 700, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};
const CH: [string, string][] = [['A', '300'], ['B', '336'], ['C', '360'], ['D', '420'], ['E', '480']];
const Q1 = T`\gcd(1,60)+\gcd(2,60)+\gcd(3,60)`;
const Q2 = T`+\cdots+\gcd(60,60) = ?`;

const ChoiceChip: React.FC<{ x: number; y: number; i: number; w: number; size: number; start?: number; pulseAt?: number; lit?: number }> = ({ x, y, i, w, size, start = 0, pulseAt = INF, lit = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 30)));
  const [l, v] = CH[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: lit > 0.01 ? OK : C.card, color: lit > 0.01 ? '#fff' : C.ink, border: `4px solid ${p > 0.05 ? G3 : lit > 0.01 ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, start, 6), transform: `scale(${1 + 0.1 * p + 0.06 * lit})` }}>
      <span style={{ color: lit > 0.01 ? '#fff' : G3, marginRight: 12 }}>{l}</span>
      {v}
    </div>
  );
};
const CW = 345, CGAP = 16, CX0 = 65;

/** The question and its five choices in a band under the badge (asked scene). */
const Band: React.FC = () => (
  <>
    <QCard x={60} y={185} w={1800}><Tex tex={Q1 + Q2} size={56} /></QCard>
    {CH.map((_, i) => <ChoiceChip key={i} i={i} x={60 + i * 364} y={312} w={344} size={52} />)}
  </>
);

// ---------- tiles with gcd badges ----------
const Bdg: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; bg: string; fg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color, bg, fg = C.ink, size = 52, children }) => (
  <Sq x={x} y={y} w={w} h={h} start={start} bg={bg} fg={fg} border={color} size={size}>{children}</Sq>
);

// ---------- tile rows (16 / 9 / 5) ----------
type Grp = { idx: number[]; at: number; bg: string; fg: string };
const TileRow: React.FC<{ n: number; x0: number; y: number; w: number; gap: number; color: string; soft: string; badges: number[]; groups: Grp[]; start: number; bstart: (i: number) => number; size?: number }> = ({ n, x0, y, w, gap, color, soft, badges, groups, start, bstart, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const g = groups.find((gg) => gg.idx.includes(i) && f >= gg.at);
        const x = x0 + i * (w + gap);
        return (
          <div key={i}>
            <Sq x={x} y={y} w={w} h={86} start={start} bg={g ? g.bg : '#fff'} fg={g ? g.fg : C.ink} border={g ? g.bg : '#cfd4e2'} size={size}>{i + 1}</Sq>
            <Sq x={x} y={y + 98} w={w} h={86} start={bstart(i)} bg={g ? g.bg : soft} fg={g ? g.fg : C.ink} border={color} size={size}>{badges[i]}</Sq>
          </div>
        );
      })}
    </>
  );
};
const TG = ['#cdf3e4', '#9fe6c9', '#62d6a8', '#0cc281', '#07805a'];
const TF = [C.ink, C.ink, C.ink, '#fff', '#fff'];
const TP = ['#d9d1ff', '#a897ff', '#7b61ff'];
const TPF = [C.ink, C.ink, '#fff'];
const TA = ['#fde3b0', '#f59f0a'];

const ProdBox: React.FC<{ cx: number; start: number; fillAt: number; color: string; soft: string; label: string; v: number }> = ({ cx, start, fillAt, color, soft, label, v }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const filled = f >= fillAt;
  return (
    <>
      <Sq x={cx - 150} y={200} w={300} h={110} start={start} bg={filled ? soft : '#fff'} border={color} dashed={!filled} fg={color} size={filled ? 84 : 52}>{filled ? <span style={{ transform: `scale(${Math.min(1.15, 0.7 + 0.3 * pop(f, fillAt))})` }}>{v}</span> : label}</Sq>
    </>
  );
};


// ---------- intro ----------
const GK = [1, 2, 3, 4, 5, 6, 1, 4, 3, 10, 1, 12]; // gcd(k, 60) for k = 1..12
const Intro: SceneComponent = ({ scene }) => {
  const TX = (i: number) => 110 + i * 114;
  const tw = wf(scene, 0, 'only need twelve', 2);
  return (
    <>
      {GK.map((g, i) => (
        <div key={i}>
          <Sq x={TX(i)} y={200} w={104} h={100} start={-5} size={56} border="#cfd4e2">{i + 1}</Sq>
          <Bdg x={TX(i)} y={320} w={104} h={90} start={at(scene, 0, 0.05 + 0.5 * (i / 12))} color={G3} bg="rgba(123,97,255,0.14)" size={56}>{g}</Bdg>
        </div>
      ))}
      <Label x={1520} y={225} start={-5} size={80} color={MET} weight={900}>…</Label>
      <Label x={1520} y={340} start={at(scene, 0, 0.58)} size={80} color={MET} weight={900}>…</Label>
      <Sq x={1580} y={185} w={220} h={120} start={-5} size={72} border={G2}>60</Sq>
      <Bdg x={1580} y={320} w={220} h={100} start={at(scene, 0, 0.62)} color={G3} bg="rgba(123,97,255,0.14)" size={72}>60</Bdg>
      <Label x={960} y={440} start={at(scene, 0, 0.1)} size={52} color={MET}>each number k, and its GCD with 60 below it</Label>
      {GK.map((_, i) => <Sq key={i} x={TX(i)} y={560} w={104} h={100} start={tw + 2 * i} size={56} bg="#eef0f6" border="#cfd4e2">{' '}</Sq>)}
      <Eq x={1690} y={540} tex={T`\Sigma = ?`} start={tw + 6} size={130} color={G3} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const st = [wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')];
  return (
    <>
      <QCard x={60} y={190} w={1500} start={0}>
        <div><Tex tex={Q1} size={68} /></div>
        <div><Tex tex={Q2} size={68} /></div>
      </QCard>
      {CH.map((_, i) => <ChoiceChip key={i} i={i} x={CX0 + i * (CW + CGAP)} y={500} w={CW} size={58} pulseAt={st[i]} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const U = (s: string) => T`\underline{\textcolor{#2f80ed}{${s}}}`;
  return (
    <>
      <Band />
      <Win from={0} to={L1}>
        <Eq x={500} y={480} tex={T`42 = ${U('6')} \times 7`} start={wf(scene, 0, 'biggest number', 0, 4)} size={84} />
        <Eq x={1400} y={480} tex={T`60 = ${U('6')} \times 10`} start={wf(scene, 0, 'divides both', 0, 4)} size={84} />
        <Parts x={960} y={630} size={120} parts={[[T`\gcd(42,60) =`, wf(scene, 0, 'forty two')], [U('6'), wf(scene, 0, 'sixty is six', 2)]]} />
        <Label x={960} y={780} start={wf(scene, 0, 'is six', 1, 0)} size={52} color={C.muted}>the biggest shared number is 6</Label>
      </Win>
      <Win from={L1}>
        <Eq x={960} y={540} tex={T`60 = ${tc(G2, '4')} \times ${tc(G3, '3')} \times ${tc(G5, '5')}`} start={wf(scene, 1, 'sixty is', 0, 4)} size={150} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={190} w={1240}>
      <div><Tex tex={Q1} size={56} /></div>
      <div><Tex tex={Q2} size={56} /></div>
    </QCard>
    {CH.map((_, i) => <ChoiceChip key={i} i={i} x={60 + (i % 3) * 420} y={470 + Math.floor(i / 3) * 116} w={400} size={52} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
    <Pin />
  </>
);

// ---------- solution 1: split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L4 = at(scene, 4);
  const GEN = T`\gcd(k,60) = ${tc(G2, T`\gcd(k,4)`)} \cdot ${tc(G3, T`\gcd(k,3)`)} \cdot ${tc(G5, T`\gcd(k,5)`)}`;
  const rows: [string, string, string, number][] = [
    [tc(G2, '4') + T` = 2 \times 2`, 'both twos', G2, wf(scene, 0, 'four holds', 0, 0)],
    [tc(G3, '3'), 'the threes', G3, wf(scene, 0, 'three and five', 0, 0)],
    [tc(G5, '5'), 'the fives', G5, wf(scene, 0, 'three and five', 2, 0)],
  ];
  const hi = ease(f, wf(scene, 4, 'five acts'), 10);
  const TX = (i: number) => 150 + i * 140;
  const brk = (g: number) => ({ left: TX(4 * g) - 6, width: 3 * 140 + 120 + 12 });
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={190} tex={T`60 = ${tc(G2, T`2 \times 2`)} \times ${tc(G3, '3')} \times ${tc(G5, '5')}`} start={wf(scene, 0, 'welcome', 0, 4)} size={100} />
        {rows.map(([tex, lab, col, t], i) => (
          <div key={i}>
            <Eq x={460} y={330 + i * 105} tex={tex} start={t} size={76} center={false} />
            <Label x={860} y={344 + i * 105} start={t + 6} size={56} color={col} center={false}>{lab}</Label>
          </div>
        ))}
      </Win>
      <Win from={L1} to={L2}>
        <Eq x={960} y={700} tex={GEN} start={wf(scene, 1, 'three parts')} size={66} />
      </Win>
      <Win from={L2} to={L4}>
        <Eq x={960} y={200} tex={GEN} start={L2 + 2} size={56} />
        <Eq x={330} y={330} tex={tc(G2, T`\gcd(42,4) = 2`)} start={wf(scene, 2, 'with four is two', 3)} size={68} />
        <Eq x={960} y={330} tex={tc(G3, T`\gcd(42,3) = 3`)} start={wf(scene, 2, 'with three is three', 3)} size={68} />
        <Eq x={1590} y={330} tex={tc(G5, T`\gcd(42,5) = 1`)} start={wf(scene, 2, 'with five is one', 3)} size={68} />
        <Parts x={960} y={500} size={110} parts={[[`${tc(G2, '2')} \\times ${tc(G3, '3')} \\times ${tc(G5, '1')}`, wf(scene, 3, 'two times three', 0, 0)], ['= 6', wf(scene, 3, 'is six', 1)]]} />
        <Parts x={800} y={670} size={100} parts={[[T`\gcd(42,60) =`, wf(scene, 3, 'forty two')], ['6', wf(scene, 3, 'and sixty is six', 3)]]} />
        <Tick x={1480} y={690} start={wf(scene, 3, 'and sixty is six', 3)}>same!</Tick>
      </Win>
      <Win from={L4}>
        {range(12).map((i) => (
          <div key={i}>
            <Sq x={TX(i)} y={200} w={120} h={70} start={L4} size={52} border={i % 4 === 0 ? G2 : '#cfd4e2'}>{i + 1}</Sq>
            <Bdg x={TX(i)} y={282} w={120} h={70} start={wf(scene, 4, 'with four', 1, 4 + 3 * i)} color={G2} bg="rgba(12,194,129,0.16)">{[1, 2, 1, 4][i % 4]}</Bdg>
          </div>
        ))}
        {[0, 1, 2].map((g) => <div key={g} style={{ position: 'absolute', top: 372, height: 10, borderRadius: 5, background: G2, opacity: ease(f, wf(scene, 4, 'repeats', 0, 4 + 12 * g), 10), ...brk(g) }} />)}
        {[0, 4].map((c) => <div key={c} style={{ position: 'absolute', left: TX(c) - 10, top: 188, width: 140, height: 176, boxSizing: 'border-box', border: `6px solid ${RED}`, borderRadius: 24, opacity: hi }} />)}
        <Label x={960} y={410} start={wf(scene, 4, 'five acts')} size={52} color={RED} weight={900}>5 acts like 1</Label>
        <Chip x={960} y={500} start={wf(scene, 4, 'repeats every four')} color={G2} size={52} soft>with 4: repeats every 4</Chip>
        <Chip x={560} y={620} start={wf(scene, 4, 'same idea')} color={G3} size={52} soft>with 3: repeats every 3</Chip>
        <Chip x={1330} y={620} start={wf(scene, 4, 'three and five')} color={G5} size={52} soft>with 5: repeats every 5</Chip>
      </Win>
      <Pin />
    </>
  );
};

// ---------- solution 1: grid for 12 ----------
const ROWR = [1, 2, 3, 0];
const COLR = [1, 2, 0];
const GRID = [[1, 5, 9], [10, 2, 6], [7, 11, 3], [4, 8, 12]];
const GX = (c: number) => 650 + c * 200;
const GY = (r: number) => 330 + r * 100;
const SolGrid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const prod = ease(f, wf(scene, 6, 'times'), 12);
  const rowParts = [1, 2, 1, 4], colParts = [1, 1, 3];
  const six = ease(f, wf(scene, 6, 'meets each column'), 10);
  const rowAt = [wf(scene, 4, 'with four one', 2), wf(scene, 4, 'two'), wf(scene, 4, 'one', 0, 0, 1), wf(scene, 4, 'four', 0, 0, 1)];
  const colAt = [wf(scene, 5, 'one'), wf(scene, 5, 'one', 0, 0, 1), wf(scene, 5, 'three', 0, 0, 1)];
  const gridAt = wf(scene, 1, 'in a grid', 2);
  const drop0 = wf(scene, 2, 'every box');
  const eqAt = wf(scene, 0, 'small case');
  return (
    <>
      <Win from={0} to={L1}>
        <Parts x={960} y={330} size={170} parts={[[T`12 =`, eqAt], [tc(G2, '4'), wf(scene, 0, 'four times', 0, 0)], [T`\times`, wf(scene, 0, 'four times', 1, 0)], [tc(G3, '3'), wf(scene, 0, 'times three', 1, 0)]]} />
      </Win>
      <Win from={L1}>
        <Eq x={70} y={420} tex={T`12 = ${tc(G2, '4')} \times ${tc(G3, '3')}`} start={L1 + 4} size={72} center={false} />
        {/* row remainders */}
        <Label x={560} y={262} start={wf(scene, 1, 'its row is', 0)} size={48} color={G2} weight={900}>÷ 4 ↓</Label>
        {ROWR.map((r, i) => (
          <Sq key={i} x={520} y={GY(i) + 10} w={80} h={80} start={wf(scene, 1, 'its remainder', 1) + 8 * i} bg={G2} fg="#fff" size={56}>{r}</Sq>
        ))}
        {/* column remainders */}
        <Label x={560} y={190} start={wf(scene, 2, 'its column')} size={48} color={G3} weight={900}>÷ 3 →</Label>
        {COLR.map((c, i) => (
          <Sq key={i} x={GX(i) + 60} y={185} w={80} h={70} start={wf(scene, 2, 'its remainder', 1) + 8 * i} bg={G3} fg="#fff" size={56}>{c}</Sq>
        ))}
        {/* cells */}
        {ROWR.map((_, r) => COLR.map((__, c) => (
          <div key={`${r}${c}`} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4, width: 192, height: 92, boxSizing: 'border-box', border: '4px solid #d6dae6', borderRadius: 18, background: '#fff', opacity: ease(f, gridAt, 10) }} />
        )))}
        {/* numbers drop in */}
        {ROWR.map((_, r) => COLR.map((__, c) => {
          const n = GRID[r][c];
          const st = drop0 + 4 * (n - 1);
          const o = ease(f, st, 8);
          return (
            <div key={n} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4 + (1 - ease(f, st, 10)) * -50, width: 192, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.ink, opacity: o * (1 - prod) }}>{n}</div>
          );
        }))}
        {/* products */}
        {ROWR.map((_, r) => COLR.map((__, c) => {
          const v = rowParts[r] * colParts[c];
          const is6 = r === 1 && c === 2;
          return (
            <div key={`p${r}${c}`} style={{ position: 'absolute', left: GX(c) + 4, top: GY(r) + 4, width: 192, height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: is6 && six > 0.5 ? RED : G3, opacity: prod, borderRadius: 18, boxSizing: 'border-box', border: is6 && six > 0.5 ? `6px solid ${RED}` : 'none' }}>{v}</div>
          );
        }))}
      </Win>
      {/* L3: two numbers in one box */}
      <Win from={L3} to={L4}>
        <Sq x={GX(0) + 128} y={GY(0) - 40} w={84} h={66} start={wf(scene, 3, 'two numbers', 0, 6)} border={RED} dashed size={52} fg={RED}>13</Sq>
        <Eq x={1570} y={400} tex={T`13 - 1 = 12`} start={wf(scene, 3, 'so of twelve', 2)} size={84} />
        <Label x={1570} y={510} start={wf(scene, 3, 'too big')} size={52} color={RED} weight={900}>too big for 1 to 12</Label>
        <Cross x={1570} y={640} start={wf(scene, 3, 'too big', 0, 8)} />
      </Win>
      {/* L4: row parts */}
      <Win from={L4}>
        {rowParts.map((v, i) => (
          <Sq key={i} x={1290} y={GY(i) + 10} w={80} h={80} start={rowAt[i]} bg="rgba(12,194,129,0.16)" border={G2} size={56}>{v}</Sq>
        ))}
        <Eq x={1430} y={485} tex={T`= 8`} start={wf(scene, 4, 'to eight', 1)} size={96} center={false} color={G2} />
      </Win>
      {/* L5: column parts */}
      <Win from={L5}>
        {colParts.map((v, i) => (
          <Sq key={i} x={GX(i) + 60} y={262} w={80} h={62} start={colAt[i]} bg="rgba(123,97,255,0.14)" border={G3} size={52}>{v}</Sq>
        ))}
        <Eq x={1290} y={228} tex={T`= 5`} start={wf(scene, 5, 'to five', 1)} size={80} center={false} color={G3} />
      </Win>
      <Win from={L6} to={L7}>
        <Eq x={1640} y={640} tex={T`${tc(G2, '2')} \times ${tc(G3, '3')} = 6`} start={wf(scene, 6, 'meets each column')} size={90} />
      </Win>
      <Win from={L7}>
        <Parts x={1630} y={640} size={76} parts={[[`${tc(G2, '8')} \\times ${tc(G3, '5')}`, wf(scene, 7, 'eight times five')], ['= 40', wf(scene, 7, 'forty')]]} />
        <Eq x={960} y={760} tex={T`1+2+3+4+1+6+1+4+3+2+1+12 = 40`} start={wf(scene, 7, 'adding all')} size={56} />
      </Win>
      <Pin />
    </>
  );
};

// ---------- solution 1: pieces ----------
const SHEETS: number[][][] = [
  [[1, 41, 21], [46, 26, 6], [31, 11, 51], [16, 56, 36]],
  [[37, 17, 57], [22, 2, 42], [7, 47, 27], [52, 32, 12]],
  [[13, 53, 33], [58, 38, 18], [43, 23, 3], [28, 8, 48]],
  [[49, 29, 9], [34, 14, 54], [19, 59, 39], [4, 44, 24]],
  [[25, 5, 45], [10, 50, 30], [55, 35, 15], [40, 20, 60]],
];
const SREM = [1, 2, 3, 4, 0];
const SX = (s: number) => 230 + s * 320;
const SolPieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = wf(scene, 2, 'the four sum'), L5 = at(scene, 5), L6 = at(scene, 6);
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const b5 = [1, 1, 1, 1, 5];
  const g5: Grp[] = [
    { idx: [0, 1, 2, 3], at: wf(scene, 4, 'give one each', 2), bg: TA[0], fg: C.ink },
    { idx: [4], at: wf(scene, 4, 'five gives', 1), bg: TA[1], fg: '#fff' },
  ];
  const bAt = [wf(scene, 4, 'one'), wf(scene, 4, 'two'), wf(scene, 4, 'three'), wf(scene, 4, 'four'), wf(scene, 4, 'and five')];
  const tx = (i: number) => 208 + 120 * i + (i >= 4 ? 40 : 0) + (i >= 7 ? 40 : 0);
  const tvals = [1, 2, 1, 4, 1, 1, 3, 1, 1, 1, 1, 5];
  const tcol = (i: number) => (i < 4 ? G2 : i < 7 ? G3 : G5);
  const tsoft = (i: number) => (i < 4 ? 'rgba(12,194,129,0.2)' : i < 7 ? 'rgba(123,97,255,0.18)' : 'rgba(245,159,10,0.22)');
  const tat = (i: number) => (i < 4 ? wf(scene, 6, 'four then') : i < 7 ? wf(scene, 6, 'then three', 1) : wf(scene, 6, 'then five', 1));
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={150} y={213} start={wf(scene, 0, 'for each')} size={48} color={G5} weight={900} center={false}>÷ 5 →</Label>
        {SHEETS.map((sh, s) => (
          <div key={s}>
            <Sq x={SX(s) + 100} y={205} w={100} h={70} start={wf(scene, 0, 'for each') + 6 * s} bg={G5} fg="#fff" size={56}>{SREM[s]}</Sq>
            {sh.map((row, r) => row.map((n, c) => (
              <Sq key={`${r}${c}`} x={SX(s) + c * 100} y={300 + r * 74} w={96} h={68} start={wf(scene, 0, 'five of these', 0) + 6 * s} border="#cfd4e2" size={48}>{n}</Sq>
            )))}
          </div>
        ))}
        <Chip x={960} y={615} start={wf(scene, 1, 'sixty boxes', 1)} color={C.ink} size={56} soft>4 × 3 × 5 = 60 boxes</Chip>
        <Chip x={960} y={724} start={wf(scene, 1, 'same reason')} color={RED} size={52} soft>two numbers in one box differ by 60 or more</Chip>
      </Win>
      {/* product row */}
      <Win from={L2} to={L6}>
        <ProdBox cx={480} start={wf(scene, 2, 'the four sum')} fillAt={wf(scene, 3, 'is eight', 1)} color={G2} soft="rgba(12,194,129,0.18)" label="4 sum" v={8} />
        <ProdBox cx={960} start={wf(scene, 2, 'the three sum')} fillAt={wf(scene, 3, 'is five', 1)} color={G3} soft="rgba(123,97,255,0.16)" label="3 sum" v={5} />
        <ProdBox cx={1440} start={wf(scene, 2, 'the five sum')} fillAt={wf(scene, 4, 'nine')} color={G5} soft="rgba(245,159,10,0.2)" label="5 sum" v={9} />
        <Eq x={720} y={184} tex={T`\times`} start={wf(scene, 2, 'the three sum')} size={90} />
        <Eq x={1200} y={184} tex={T`\times`} start={wf(scene, 2, 'the five sum')} size={90} />
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={430} y={360} size={60} parts={[[T`1+2+1+4`, wf(scene, 3, 'the four sum')], ['= 8', wf(scene, 3, 'is eight', 1)]]} />
        <Parts x={1070} y={360} size={60} parts={[[T`1+1+3`, wf(scene, 3, 'the three sum')], ['= 5', wf(scene, 3, 'is five', 1)]]} />
      </Win>
      {/* 5 tiles */}
      <Win from={L4} to={L5}>
        <TileRow n={5} x0={505} y={370} w={150} gap={40} color={G5} soft="rgba(245,159,10,0.16)" badges={b5} groups={g5} start={L4 + 2} bstart={(i) => bAt[i]} />
        <Chip x={580} y={585} start={wf(scene, 4, 'give one each', 2)} color={TA[0]} fg={C.ink} size={52}>4 × 1 = 4</Chip>
        <Chip x={1340} y={585} start={wf(scene, 4, 'five gives', 1)} color={TA[1]} fg="#fff" size={52}>5</Chip>
        <Eq x={960} y={700} tex={T`4 + 5 = 9`} start={wf(scene, 4, 'nine', 0, -6)} size={84} />
      </Win>
      <Win from={L5} to={L6}>
        <Parts x={960} y={330} size={120} parts={[[`${tc(G2, '8')} \\times ${tc(G3, '5')}`, wf(scene, 5, 'eight times five')], ['= 40', wf(scene, 5, 'forty', 0, -8)]]} />
        <Parts x={960} y={500} size={120} parts={[[`40 \\times ${tc(G5, '9')} =`, wf(scene, 5, 'forty times', 0, 0, 0) + 0], [tc(OK, '360'), wf(scene, 5, 'three hundred sixty')]]} />
      </Win>
      <Chime start={lineEnd(scene, 5)} />
      <Confetti x={1560} y={600} start={lineEnd(scene, 5)} seed={11} />
      <Win from={L6}>
        <Eq x={960} y={220} tex={T`${tc(G2, '8')} \times ${tc(G3, '5')} \times ${tc(G5, '9')} = ${tc(OK, '360')}`} start={L6 + 2} size={100} color={OK} />
        {CH.map((_, i) => <ChoiceChip key={i} i={i} x={CX0 + i * (CW + CGAP)} y={390} w={CW} size={58} start={L6} lit={i === 2 ? ease(f, wf(scene, 6, 'choice c'), 8) : 0} />)}
        {tvals.map((v, i) => (
          <Sq key={i} x={tx(i)} y={600} w={104} h={100} start={wf(scene, 6, 'twelve little') - 4 + 2 * i} bg="#eef0f6" border="#cfd4e2" size={56}>{' '}</Sq>
        ))}
        {tvals.map((v, i) => (
          <Sq key={`c${i}`} x={tx(i)} y={600} w={104} h={100} start={tat(i) + 2 * (i % 4)} bg={tsoft(i)} border={tcol(i)} size={56}>{v}</Sq>
        ))}
      </Win>
      <Pin />
    </>
  );
};

// ---------- solution 2: group by GCD ----------
const DIV = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
const CNT = [16, 8, 8, 8, 4, 4, 2, 4, 2, 2, 1, 1]; // how many k in 1..60 have gcd(k, 60) = d
const BX2 = (n: number) => 40 + 80 * Math.floor((n - 1) / 6);
const BY2 = (n: number) => 200 + 84 * ((n - 1) % 6);
const TC = [1110, 1500];
const TY = (i: number) => 240 + 84 * (i % 6);
const KEEP = [6, 18, 42, 54];
const SolGroups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3), L5 = at(scene, 5), L8 = at(scene, 8);
  const fillAt = (i: number) => (i === 5 ? wf(scene, 5, 'twenty', 0, -4) : i < 5 ? wf(scene, 6, 'the first six') + 8 * i : wf(scene, 7, 'the other six') + 8 * (i - 6));
  const ms = range(10).map((i) => i + 1);
  const okm = [1, 3, 7, 9];
  const mAt: Record<number, number> = { 1: wf(scene, 4, 'one'), 3: wf(scene, 4, 'three'), 7: wf(scene, 4, 'seven'), 9: wf(scene, 4, 'and nine', 1) };
  const rAt: Record<number, number> = { 6: wf(scene, 4, 'six'), 18: wf(scene, 4, 'eighteen'), 42: wf(scene, 4, 'forty'), 54: wf(scene, 4, 'fifty') };
  const mt = (m: number) => 900 + (m - 1) * 96;
  const outAt = wf(scene, 4, 'that leaves', 0, 0);
  const lit6 = (n: number) => n % 6 === 0;
  const soGet = wf(scene, 4, 'so we get');
  return (
    <>
      <Win from={0} to={L8}>
        {range(60).map((i) => {
          const n = i + 1;
          const l2 = lit6(n) ? ease(f, wf(scene, 2, 'multiples of six') + 4 * (n / 6 - 1), 8) : 0;
          const kept = KEEP.includes(n);
          const lit = kept ? ease(f, rAt[n], 8) : 0;
          const out = kept ? 0 : ease(f, soGet, 10);
          return (
            <div key={n} style={{ opacity: 1 - out }}>
              <Sq x={BX2(n)} y={BY2(n)} w={72} h={76} start={at(scene, 0, 0.1) + (n % 12)} bg={lit > 0.5 ? G2 : l2 > 0.5 ? 'rgba(12,194,129,0.35)' : '#fff'} fg={lit > 0.5 ? '#fff' : C.ink} border={l2 > 0.5 || lit > 0.5 ? G2 : '#e0e3ec'} size={48}>{n}</Sq>
            </div>
          );
        })}
        <Win from={L1} to={L3}>
          <Label x={1495} y={172} start={wf(scene, 1, 'twelve divisors', 1)} size={48} color={MET}>GCD × how many numbers</Label>
          {DIV.map((d, i) => (
            <div key={d}>
              <Sq x={TC[Math.floor(i / 6)]} y={TY(i)} w={90} h={72} start={wf(scene, 1, 'twelve divisors', 1) + 4 * i} border={d === 6 && f >= wf(scene, 2, 'exactly six') ? G2 : '#cfd4e2'} bg={d === 6 && f >= wf(scene, 2, 'exactly six') ? 'rgba(12,194,129,0.2)' : '#fff'} size={52}>{d}</Sq>
              <Sq x={TC[Math.floor(i / 6)] + 100} y={TY(i)} w={270} h={72} start={wf(scene, 1, 'twelve divisors', 1) + 4 * i} border="#cfd4e2" dashed size={52}>{' '}</Sq>
            </div>
          ))}
        </Win>
      </Win>
      {/* L3-L4: why m must share nothing with 10 */}
      <Win from={L3} to={L5}>
        <Win from={L3} to={at(scene, 4)}>
          <Eq x={1390} y={230} tex={T`60 = 6 \times 10`} start={wf(scene, 3, 'six times ten', 0, 0)} size={90} />
          <Eq x={1390} y={390} tex={T`\gcd(6m,60) = 6 \cdot \gcd(m,10)`} start={wf(scene, 3, 'so the number')} size={60} />
          <Eq x={1390} y={540} tex={T`\gcd(m,10) = 1`} start={wf(scene, 3, 'share nothing')} size={100} color={G2} />
        </Win>
        <Win from={at(scene, 4)}>
          <Label x={1390} y={200} start={outAt} size={52} color={MET}>6 × m, for m = 1 to 10</Label>
          {ms.map((m) => {
            const ok = okm.includes(m);
            return (
              <div key={m}>
                <Sq x={mt(m)} y={290} w={84} h={80} start={at(scene, 4, 0.02)} bg={ok && f >= mAt[m] ? 'rgba(12,194,129,0.22)' : '#fff'} border={ok && f >= mAt[m] ? G2 : '#cfd4e2'} fg={ok || f < outAt ? C.ink : '#c7ccd9'} size={52}>{m}</Sq>
                {ok && <Sq x={mt(m)} y={400} w={84} h={80} start={rAt[[6, 18, 42, 54][okm.indexOf(m)]]} bg={G2} fg="#fff" size={52}>{[6, 18, 42, 54][okm.indexOf(m)]}</Sq>}
              </div>
            );
          })}
        </Win>
      </Win>
      {/* L5-L7: the table fills */}
      <Win from={L5} to={L8}>
        <Label x={1495} y={172} start={L5} size={48} color={MET}>GCD × how many numbers</Label>
        {DIV.map((d, i) => {
          const filled = f >= fillAt(i);
          return (
            <div key={d}>
              <Sq x={TC[Math.floor(i / 6)]} y={TY(i)} w={90} h={72} start={-5} border={d === 6 ? G2 : '#cfd4e2'} bg={d === 6 ? 'rgba(12,194,129,0.2)' : '#fff'} size={52}>{d}</Sq>
              <Sq x={TC[Math.floor(i / 6)] + 100} y={TY(i)} w={270} h={72} start={-5} border={filled ? G2 : '#cfd4e2'} dashed={!filled} size={52}>{filled ? `× ${CNT[i]} = ${CNT[i] * d}` : ' '}</Sq>
            </div>
          );
        })}
        <Eq x={1295} y={738} tex={T`= 132`} start={wf(scene, 6, 'thirty')} size={72} color={G2} />
        <Eq x={1685} y={738} tex={T`= 228`} start={wf(scene, 7, 'two hundred')} size={72} color={G3} />
        <Parts x={440} y={420} size={84} parts={[[T`132 + 228 =`, wf(scene, 7, 'together')], [tc(OK, '360'), wf(scene, 7, 'three hundred sixty')]]} />
      </Win>
      <Win from={L8}>
        <Label x={960} y={210} start={L8} size={72}>When to group by GCD?</Label>
        <Chip x={960} y={370} start={wf(scene, 8, 'few divisors')} color={G3} size={72} soft>a few divisors</Chip>
        <Chip x={960} y={540} start={wf(scene, 8, 'to check')} color={G2} size={72} soft>to check your answer</Chip>
      </Win>
      <Pin />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1), t2 = at(scene, 2), t3 = at(scene, 3), t4 = at(scene, 4), t5 = at(scene, 5), t6 = at(scene, 6), t7 = at(scene, 7);
  const head = (start: number, txt: string) => <Chip x={960} y={205} start={start} color={RED} size={60}>{txt}</Chip>;
  const tile = (x: number, y: number, n: number, g: number, start: number, bad = false, w = 150) => (
    <>
      <Sq x={x} y={y} w={w} h={100} start={start} border={bad ? RED : '#cfd4e2'} dashed={bad} fg={bad ? RED : C.ink} size={56}>{n}</Sq>
      <Sq x={x} y={y + 112} w={w} h={90} start={start + 4} bg={bad ? 'rgba(239,67,67,0.12)' : 'rgba(123,97,255,0.14)'} border={bad ? RED : G3} size={56}>{g}</Sq>
    </>
  );
  const tcRed = (s: string) => T`{\color{#ef4343}${s}}`;
  return (
    <>
      <Win from={0} to={t1}>
        <Eq x={960} y={230} tex={T`\text{total} = ${tc(G2, '8')} \times ${tc(G3, '5')} \times {\color{#ef4343}\boxed{9}}`} start={wf(scene, 0, 'our part')} size={110} />
        <Chip x={960} y={470} start={wf(scene, 0, 'a multiple of nine', 3)} color={RED} size={64}>so the total is a multiple of 9</Chip>
      </Win>
      <Win from={t1} to={t2}>
        <Label x={960} y={200} start={t1 + 2} size={56} color={C.muted}>is it a multiple of 9?</Label>
        {CH.map((_, i) => <ChoiceChip key={i} i={i} x={CX0 + i * (CW + CGAP)} y={300} w={CW} size={58} start={t1} lit={i === 2 ? ease(f, wf(scene, 1, 'passes'), 8) : 0} />)}
        {[0, 1, 3, 4].map((i, j) => <Cross key={i} x={CX0 + i * (CW + CGAP) + CW / 2} y={470} start={wf(scene, 1, 'only choice') + 5 * j} size={90} />)}
        <Tick x={CX0 + 2 * (CW + CGAP) + CW / 2} y={440} start={wf(scene, 1, 'passes')}>360 = 9 × 40</Tick>
      </Win>
      <Win from={t2} to={t3}>
        <Card x={170} y={190} w={1580} h={620} start={t2} />
        {head(t2 + 6, 'Choice A · 300')}
        {tile(685, 330, 58, 2, wf(scene, 2, 'stopped'))}
        {tile(885, 330, 59, 1, wf(scene, 2, 'fifty nine'))}
        {tile(1085, 330, 60, 60, wf(scene, 2, 'last'), true)}
        <Label x={1160} y={548} start={wf(scene, 2, 'last')} size={52} color={RED} weight={900}>left out</Label>
        <Eq x={960} y={640} tex={T`360 - 60 = 300`} start={wf(scene, 2, 'adds sixty')} size={100} />
        <Cross x={1620} y={270} start={wf(scene, 2, 'stopped')} size={80} />
      </Win>
      <Win from={t3} to={t4}>
        <Card x={170} y={190} w={1580} h={620} start={t3} />
        {head(t3 + 6, 'Choice B · 336')}
        {[6, 18, 42, 54].map((n, i) => <div key={n}>{tile(610 + 190 * i, 330, n, 6, wf(scene, 3, 'you missed') + 5 * i, true, 130)}</div>)}
        <Label x={960} y={548} start={wf(scene, 3, 'the group')} size={52} color={RED} weight={900}>the missing group: 4 numbers, 6 each</Label>
        <Eq x={960} y={640} tex={T`360 - 24 = 336`} start={wf(scene, 3, 'with g c d')} size={100} />
        <Cross x={1620} y={270} start={wf(scene, 3, 'you missed')} size={80} />
      </Win>
      <Win from={t4} to={t5}>
        <Card x={170} y={190} w={1580} h={620} start={t4} />
        {head(t4 + 6, 'Choice D · 420')}
        {tile(685, 330, 59, 1, wf(scene, 4, 'added'))}
        {tile(885, 330, 60, 60, wf(scene, 4, 'that last'))}
        {tile(1085, 330, 60, 60, wf(scene, 4, 'twice'), true)}
        <Label x={1160} y={548} start={wf(scene, 4, 'twice')} size={52} color={RED} weight={900}>counted twice</Label>
        <Eq x={960} y={640} tex={T`360 + 60 = 420`} start={wf(scene, 4, 'sixty twice')} size={100} />
        <Cross x={1620} y={270} start={wf(scene, 4, 'twice')} size={80} />
      </Win>
      <Win from={t5}>
        <Card x={170} y={190} w={1580} h={620} start={t5} />
        {head(t5 + 6, 'Choice E · 480')}
        <Parts x={960} y={300} size={100} parts={[[tc(G2, '8'), wf(scene, 5, 'eight times')], [T`\times\; ${tc(G3, '6')}`, wf(scene, 5, 'times six', 1)], [T`\times\; ${tc(G5, '10')}`, wf(scene, 5, 'times ten', 1)], [T`= 480`, wf(scene, 5, 'times ten', 1, 10)]]} />
        <Cross x={1620} y={270} start={wf(scene, 5, 'eight times')} size={80} />
        <Win from={t6} to={t7}>
          <Parts x={960} y={460} size={72} parts={[[T`${tc(G3, '3')}\text{-sum: } 1 + 1 + (${tcRed('1')} + 3) = 6`, wf(scene, 6, 'three counts')]]} />
          <Parts x={960} y={590} size={72} parts={[[T`${tc(G5, '5')}\text{-sum: } 1 + 1 + 1 + 1 + (${tcRed('1')} + 5) = 10`, wf(scene, 6, 'five counts')]]} />
        </Win>
        <Win from={t7}>
          <Parts x={960} y={460} size={72} parts={[[T`${tc(G3, '3')}\text{-sum: } 1 + 1 + (${tcRed(T`\cancel{1}`)} + 3)`, wf(scene, 7, 'just one')], [T`= ${tc(OK, '5')}`, wf(scene, 7, 'five and', 0)]]} />
          <Parts x={960} y={590} size={72} parts={[[T`${tc(G5, '5')}\text{-sum: } 1 + 1 + 1 + 1 + (${tcRed(T`\cancel{1}`)} + 5)`, wf(scene, 7, 'just one')], [T`= ${tc(OK, '9')}`, wf(scene, 7, 'and nine', 1)]]} />
        </Win>
      </Win>
      <Pin />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={185} start={0} color={G2} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={1500}>
      <div><Tex tex={T`\gcd(1,36)+\gcd(2,36)+\gcd(3,36)`} size={60} /></div>
      <div><Tex tex={T`+\cdots+\gcd(36,36) = ?`} size={60} /></div>
    </QCard>
    <Win from={at(scene, 1)}>
      <Eq x={760} y={510} tex={T`36 = ${tc(G2, '4')} \times ${tc(G3, '9')}`} start={wf(scene, 1, 'thirty six is', 0, 0)} size={96} />
      <Tick x={1380} y={525} start={wf(scene, 1, 'times nine', 1)}>split this way</Tick>
      <Eq x={760} y={630} tex={T`36 = 6 \times 6`} start={wf(scene, 1, 'split it')} size={96} color={C.muted} />
      <Label x={1380} y={650} start={wf(scene, 1, 'as six times six', 3)} size={56} color={RED} weight={900}>✕ not this way</Label>
      <Label x={960} y={770} start={wf(scene, 1, 'two sixes')} size={52} color={RED} weight={900}>both 6s have a 2 and a 3</Label>
    </Win>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={185} start={0} color={G2} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={300} w={1240}>
      <div><Tex tex={T`\gcd(1,36)+\gcd(2,36)+\gcd(3,36)`} size={56} /></div>
      <div><Tex tex={T`+\cdots+\gcd(36,36) = ?`} size={56} /></div>
    </QCard>
    <Eq x={680} y={600} tex={T`36 = ${tc(G2, '4')} \times ${tc(G3, '9')}`} start={0} size={96} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- variant: the answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const b9 = [1, 1, 3, 1, 1, 3, 1, 1, 9];
  const g9: Grp[] = [
    { idx: [0, 1, 3, 4, 6, 7], at: wf(scene, 1, 'six ones', 0, -10), bg: TP[0], fg: TPF[0] },
    { idx: [2, 5], at: wf(scene, 2, 'three and six'), bg: TP[1], fg: TPF[1] },
    { idx: [8], at: wf(scene, 2, 'and nine'), bg: TP[2], fg: TPF[2] },
  ];
  return (
    <>
      <Win from={0} to={L1}>
        <Parts x={960} y={330} size={130} parts={[[`${tc(G2, T`1+2+1+4`)}`, wf(scene, 0, 'the four sum')], [T`= 8`, wf(scene, 0, 'is eight', 1)]]} />
      </Win>
      <Win from={L1} to={L3}>
        <Chip x={60} y={185} start={L1} color={G2} size={56} center={false}>4 sum = 8</Chip>
        <TileRow n={9} x0={324} y={330} w={120} gap={24} color={G3} soft="rgba(123,97,255,0.14)" badges={b9} groups={g9} start={L1 + 2} bstart={(i) => wf(scene, 1, 'six of') + 4 * i} />
        <Chip x={480} y={545} start={wf(scene, 1, 'six ones', 1)} color={TP[0]} fg={C.ink} size={52}>6 × 1 = 6</Chip>
        <Chip x={960} y={545} start={wf(scene, 2, 'three and six')} color={TP[1]} fg={C.ink} size={52}>2 × 3 = 6</Chip>
        <Chip x={1440} y={545} start={wf(scene, 2, 'and nine')} color={TP[2]} fg="#fff" size={52}>9</Chip>
        <Eq x={960} y={680} tex={T`6 + 6 + 9 = 21`} start={wf(scene, 2, 'twenty one', 0, -4)} size={84} />
      </Win>
      <Win from={L3} to={L4}>
        <Parts x={960} y={300} size={150} parts={[[`${tc(G2, '8')} \\times ${tc(G3, '21')}`, wf(scene, 3, 'eight times')], [T`=`, wf(scene, 3, 'one hundred')]]} />
        <Eq x={960} y={500} tex={T`168`} start={wf(scene, 3, 'one hundred')} size={190} color={OK} />
      </Win>
      <Chime start={lineEnd(scene, 3)} />
      <Confetti x={960} y={640} start={lineEnd(scene, 3)} seed={13} />
      <Win from={L4}>
        <Label x={1390} y={190} start={L4} size={52} color={MET}>remainder by 6, both ways</Label>
        <Parts x={1390} y={330} size={84} parts={[[`${tc(G2, '8')} \\times ${tc(G3, '21')} = ${tc(OK, '168')}`, L4]]} />
        {range(6).map((i) => (
          <div key={`h${i}`}>
            <Sq x={300 + 90 * i} y={190} w={80} h={56} start={L4 + 2 * i} bg="#eef0f6" border="#cfd4e2" size={48}>{[1, 2, 3, 4, 5, 0][i]}</Sq>
            <Sq x={210} y={254 + 90 * i} w={80} h={80} start={L4 + 2 * i} bg="#eef0f6" border="#cfd4e2" size={48}>{[1, 2, 3, 4, 5, 0][i]}</Sq>
          </div>
        ))}
        {range(36).map((j) => {
          const r = Math.floor(j / 6), c = j % 6, diag = r === c;
          return <div key={j} style={{ position: 'absolute', left: 300 + 90 * c, top: 254 + 90 * r, width: 80, height: 80, boxSizing: 'border-box', borderRadius: 14, border: `4px ${diag ? 'solid' : 'dashed'} ${diag ? RED : '#d6dae6'}`, background: diag ? 'rgba(239,67,67,0.14)' : '#fff', color: RED, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, wf(scene, 4, 'both remainders') + (diag ? 20 : 4) + 2 * (j % 6), 8) }}>{diag ? '6' : ''}</div>;
        })}
        <Label x={1390} y={470} start={wf(scene, 4, 'always match')} size={56} color={RED} weight={900}>only 6 boxes are used</Label>
        <Label x={1390} y={550} start={wf(scene, 4, 'always match', 1)} size={56} color={RED} weight={900}>6 numbers in each of them</Label>
        <Label x={1390} y={650} start={wf(scene, 4, 'stay empty')} size={56} color={C.muted}>the other 30 stay empty</Label>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const steps: [string, string][] = [['Split into prime powers', G2], ['one small GCD sum for each', G3], ['multiply', G5]];
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <Chip x={960} y={220} start={wf(scene, 0, 'big idea')} color={G2} size={72}>The big idea</Chip>
      </Win>
      <Win from={L1} to={L2 + 400}>
        <Eq x={960} y={370} tex={T`60 = ${tc(G2, '4')} \times ${tc(G3, '3')} \times ${tc(G5, '5')} \;\to\; ${tc(G2, '8')} \times ${tc(G3, '5')} \times ${tc(G5, '9')}`} start={wf(scene, 1, 'split the')} size={80} />
        {steps.map(([t, col], i) => (
          <Chip key={i} x={960} y={500 + i * 108} start={[wf(scene, 1, 'prime powers'), wf(scene, 1, 'find one'), wf(scene, 1, 'and multiply')][i]} color={col} size={56} soft>{t}</Chip>
        ))}
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-grid': SolGrid,
  'sol1-pieces': SolPieces,
  sol2: SolGroups,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a strip of gcd(k, 60) tiles ending in 60 and a big "Σ = ?". No answer, no choices.
const THK = [1, 2, 3, 4, 5, 6];
export const Thumb: React.FC = () => {
  const tile = (k: number | string, g: number | string, key: string, big = false) => (
    <div key={key} style={{ width: big ? 110 : 76, textAlign: 'center' }}>
      <div style={{ height: 76, borderRadius: 16, background: '#fff', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{k}</div>
      <div style={{ marginTop: 10, height: 76, borderRadius: 16, background: 'rgba(123,97,255,0.18)', border: `5px solid ${G3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{g}</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Skip the', <span key="u" style={{ color: RED }}>List?</span>]}>
      <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
        <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
          {THK.map((k) => tile(k, gcd(k, 60), `k${k}`))}
          <div style={{ width: 44, textAlign: 'center', fontSize: 56, fontWeight: 900, color: MET, paddingTop: 22 }}>…</div>
          {tile(60, 60, 'last', true)}
        </div>
        <div style={{ fontSize: 170, fontWeight: 900, color: G3, lineHeight: 1 }}>Σ = ?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
