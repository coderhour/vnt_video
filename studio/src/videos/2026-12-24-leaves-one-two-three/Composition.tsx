import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leaves-one-two-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';
const CHOICES = ['15', '16', '17', '33', '50'];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to pass first. Throws if a word is missing. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    let found = false;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Same, but a later frame is at least `gap` after the one before (words the aligner put on one frame). */
const sqg = (s: Scene, i: number, words: string, after?: string, gap = 9) => {
  const r = sq(s, i, words, after);
  for (let k = 1; k < r.length; k++) r[k] = Math.max(r[k], r[k - 1] + gap);
  return r;
};
// ---------- building blocks ----------
const W = (t: string) => <span>{t}</span>;
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: w && center ? 'center' : undefined, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("28, 58, 88") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, items, size = 60, color = INK, end = INF, center = true }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', gap: 18, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const QBox: React.FC<{ x: number; y: number; w: number; start?: number; children: React.ReactNode }> = ({ x, y, w, start = -100, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>{children}</div>
  );
};

const pulse = (f: number, t0: number, dur = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t0) / dur)));

const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[] }> = ({ x, y, pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, -100) }}>
      {CHOICES.map((v, i) => {
        const on = pulses ? pulse(f, pulses[i]) : 0;
        return (
          <div key={v} style={{ background: C.card, borderRadius: 18, padding: '4px 22px', display: 'flex', alignItems: 'center', border: '5px solid transparent', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 52, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three division cards (the figure) ----------
type RC = {
  x: number; y: number; w?: number; h?: number; d: number; r: number;
  on?: number; hd?: number; dots?: number; rAt?: number; gap?: number; plus?: string; plusAt?: number; fill?: number; out?: number; dim?: number;
  res?: { at: number; ok: boolean; text: string }; fs?: number; rad?: number;
};
/** "÷ d leaves r": d slots, r violet leftover dots; optional empty slots (`gap`), a "+k" chip and green fill dots, both taken away again at `out`. */
const RuleCard: React.FC<RC> = ({ x, y, w = 540, h = 190, d, r, on, hd = -99, dots, rAt = hd, gap, plus, plusAt, fill, out = INF, dim = 1, res, fs = 56, rad: rad0 = 28 }) => {
  const f = useCurrentFrame();
  const dt = dots ?? hd + 8;
  const pitch = Math.min(90, (w - 60) / d);
  const rad = Math.min(rad0, pitch / 2 - 5);
  const headH = fs * 1.3;
  const cy = 14 + headH + rad + 8;
  const from = on ?? hd;
  const o = ease(f, from, 10) * dim;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - ease(f, from, 12)) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 22, top: 12, fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', color: INK }}>
        <span style={{ opacity: ease(f, hd, 8) }}>÷ {d}</span> <span style={{ opacity: ease(f, rAt, 8) }}><span style={{ color: C.muted, fontWeight: 800 }}>leaves</span> <span style={{ color: VIO }}>{r}</span></span>
      </div>
      {plus && plusAt !== undefined && f >= plusAt && f < out && (
        <div style={{ position: 'absolute', right: 18, top: 10, background: OK, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, plusAt))})` }}>{plus}</div>
      )}
      <svg width={w} height={h} style={{ position: 'absolute', left: -5, top: -5, overflow: 'visible' }}>
        {Array.from({ length: d }, (_, i) => {
          const cx = 35 + pitch * i + pitch / 2;
          const yy = cy + 5;
          if (i < r) return f >= dt + i * 4 ? <circle key={i} cx={cx} cy={yy} r={rad * Math.min(1.1, pop(f, dt + i * 4))} fill={VIO} /> : null;
          const g = gap !== undefined && f >= gap ? ease(f, gap, 10) : 0;
          const fl = fill !== undefined && f >= fill + (i - r) * 3 ? Math.min(1.1, pop(f, fill + (i - r) * 3)) * (1 - ease(f, out, 10)) : 0;
          const gl = pulse(f, gap ?? INF, 30);
          return (
            <g key={i}>
              {g > 0 && <circle cx={cx} cy={yy} r={rad} fill={VIO} fillOpacity={0.1 + 0.15 * gl} stroke={VIO} strokeWidth={5} strokeDasharray="9 8" opacity={g * (1 - Math.min(1, fl))} />}
              {fl > 0 && <circle cx={cx} cy={yy} r={rad * fl} fill={OK} />}
            </g>
          );
        })}
      </svg>
      {res && f >= res.at && (
        <div style={{ position: 'absolute', left: 22, top: cy + rad + 10, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: res.ok ? OK : RED, opacity: ease(f, res.at, 8) }}>{res.text} {res.ok ? '✓' : '✗'}</div>
      )}
    </div>
  );
};

const CARDS = [{ d: 3, r: 1 }, { d: 4, r: 2 }, { d: 5, r: 3 }];
const VCARDS = [{ d: 4, r: 1 }, { d: 6, r: 3 }, { d: 7, r: 4 }];
const cx3 = (i: number, w = 540, gx = 60, x0 = 90) => x0 + i * (w + gx);

// ---------- question text ----------
const Q1 = (scene?: Scene) => {
  const m = (i: number, t: number) => (scene ? at(scene, i, t) : 9999);
  return (
    <>
      How many whole numbers <Mark on={m(1, 0.6)}>from 1 to 1000</Mark> leave a remainder of <Mark on={m(2, 0.3)}>1</Mark> when divided by 3, a remainder of <Mark on={m(2, 0.75)}>2</Mark> when divided by 4, and a remainder of <Mark on={m(3, 0.3)}>3</Mark> when divided by 5?
    </>
  );
};
const Q2 = (scene?: Scene) => {
  const m = (i: number, t: number) => (scene ? at(scene, i, t) : 9999);
  return (
    <>
      Whole numbers <Mark on={m(0, 0.6)}>from 1 to 500</Mark>: how many leave <Mark on={m(1, 0.15)}>1</Mark> when divided by 4, <Mark on={m(1, 0.4)}>3</Mark> when divided by 6, and <Mark on={m(1, 0.7)}>4</Mark> when divided by 7?
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const c = sq(scene, 0, 'three four five one two three');
  return (
    <>
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={330} {...k} h={250} on={-99} hd={c[i]} dots={c[3 + i]} rAt={c[3 + i]} />
      ))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const p = sq(scene, 4, 'fifteen sixteen seventeen thirty fifty');
  return (
    <>
      <QBox x={120} y={130} w={1680}>{Q1(scene)}</QBox>
      <ChoiceRow x={120} y={420} pulses={p} />
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={560} h={250} {...k} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const th = sq(scene, 0, 'thirteen')[0];
  const r3 = sq(scene, 0, 'one')[0];
  const r5 = sq(scene, 0, 'three', 'five it leaves')[0];
  const r4 = sq(scene, 1, 'one')[0];
  const out = sq(scene, 1, 'out')[0];
  return (
    <>
      <QBox x={120} y={130} w={1680}>{Q1()}</QBox>
      <ChoiceRow x={120} y={420} />
      <Chip x={1330} y={420} start={th} end={out} color={VIO} soft>13</Chip>
      <Chip x={1330} y={420} start={out} color={RED}>13 ✗</Chip>
      <RuleCard x={cx3(0)} y={560} h={250} {...CARDS[0]} res={{ at: r3, ok: true, text: '13 leaves 1' }} />
      <RuleCard x={cx3(1)} y={560} h={250} {...CARDS[1]} res={{ at: r4, ok: false, text: '13 leaves 1' }} />
      <RuleCard x={cx3(2)} y={560} h={250} {...CARDS[2]} res={{ at: r5, ok: true, text: '13 leaves 3' }} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; q: React.ReactNode; choices?: boolean; cardsY: number; cards: { d: number; r: number }[] }> = ({ scene, q, choices, cardsY, cards }) => (
  <>
    <QBox x={80} y={130} w={1180}>{q}</QBox>
    {choices && <ChoiceRow x={80} y={480} />}
    {cards.map((k, i) => (
      <RuleCard key={i} x={80 + i * 400} y={cardsY} w={380} {...k} fs={52} rad={26} />
    ))}
    <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} q={Q1()} choices cardsY={600} cards={CARDS} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} q={Q2()} cardsY={520} cards={VCARDS} />;

const Sol1Gap: SceneComponent = ({ scene }) => {
  const g3 = sq(scene, 0, 'more two');
  const g4 = [sq(scene, 1, 'group')[0], sq(scene, 1, 'two', 'needs')[0]];
  const g5 = [sq(scene, 2, 'over')[0], sq(scene, 2, 'two')[0]];
  const add = sq(scene, 3, 'add every leftovers');
  const addTwo = sq(scene, 3, 'two', 'add')[0];
  const gaps = [g3[0], g4[0], g5[0]];
  const plus = [g3[1], g4[1], g5[1]];
  return (
    <>
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={230} {...k} gap={gaps[i]} plus="+2" plusAt={plus[i]} fill={add[1]} />
      ))}
      <EqSplit x={120} y={500} parts={[[W('our number'), add[0]], ['+\\;2', addTwo]]} size={80} />
      <Label x={120} y={640} start={add[2]} size={72} color={OK} center={false}>no leftovers!</Label>
    </>
  );
};

const Sol1Sixty: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'our two multiple three four five');
  const b = sq(scene, 1, 'three four five sixty');
  const c = sq(scene, 2, 'two', 'each last group is');
  const c2 = sq(scene, 2, 'sixty');
  const d = sq(scene, 3, 'sixty fifty');
  return (
    <>
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={1290} y={150 + i * 225} {...k} gap={-99} plus="+2" plusAt={-99} fill={-99} out={c[0]} />
      ))}
      <EqSplit x={120} y={170} parts={[[W('our number'), a[0]], ['+\\;2', a[1]], [W('is a multiple of'), a[2]], ['3,', a[3]], ['4,', a[4]], ['5', a[5]]]} size={68} />
      <EqSplit x={120} y={300} parts={[['3', b[0]], ['\\times\\;4', b[1]], ['\\times\\;5', b[2]], ['= 60', b[3]]]} size={80} />
      <EqSplit x={120} y={430} parts={[[W('multiple of 60'), c2[0]], ['-\\;2', c2[0] + 6]]} size={72} />
      <Label x={120} y={540} start={c[0]} size={56} color={RED} center={false}>each last group: 2 short</Label>
      <EqSplit x={120} y={660} parts={[['60 - 2', d[0]], ['= 58', d[1]]]} size={84} lastColor={OK} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'stops thousand plus two');
  const two2 = sq(scene, 0, 'two', 'stops at one thousand')[0];
  const sx = sq(scene, 1, 'sixty twenty eighty on sixty');
  const t = sq(scene, 2, 'ten hundred six sixty');
  const [sixteen, bAt] = sq(scene, 3, 'sixteen b');
  return (
    <>
      <EqSplit x={120} y={150} parts={[[W('our number'), a[0]], ['\\le 1000', a[1]]]} size={72} />
      <EqSplit x={120} y={255} parts={[[W('our number'), a[2] - 20], ['+\\;2', a[2]], ['\\le 1002', two2]]} size={72} />
      <Seq x={120} y={370} center={false} items={[['60', sx[0]], ['120', sx[1]], ['180', sx[2]], ['…', sx[3]], ['960', sx[4]]]} size={64} />
      <EqSplit x={120} y={480} parts={[['10 \\times 60', t[0]], ['= 600', t[1]]]} size={68} />
      <EqSplit x={120} y={575} parts={[['6 \\times 60', t[2]], ['= 360', t[3]]]} size={68} />
      <EqSplit x={120} y={690} parts={[['10 + 6', t[3] + 6], ['= 16', sixteen]]} size={84} lastColor={OK} />
      <Answer x={1620} y={470} value="B" start={bAt} chime={CHIME} />
    </>
  );
};

/** A big tile with a number; `ok` / `dim` frames recolour it, `rem` shows what is left over. */
const NumTile: React.FC<{ x: number; y: number; n: string; start: number; end?: number; rem: [string, number]; remColor?: string; okAt?: number; dimAt?: number }> = ({ x, y, n, start, end = INF, rem, remColor = INK, okAt, dimAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ok = okAt !== undefined && f >= okAt;
  const dim = dimAt !== undefined && f >= dimAt ? 1 - 0.7 * ease(f, dimAt, 10) : 1;
  return (
    <div style={{ opacity: dim * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1.08, pop(f, start))})`, transformOrigin: `${x + 75}px ${y + 40}px` }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 150, height: 84, boxSizing: 'border-box', borderRadius: 18, background: ok ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${ok ? OK : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>{n}</div>
      <div style={{ position: 'absolute', left: x, top: y + 96, width: 150, textAlign: 'center', fontSize: 60, fontWeight: 900, color: remColor, opacity: ease(f, rem[1], 8) }}>{rem[0]}</div>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const rule5 = sq(scene, 0, 'five')[0];
  const rule4 = sq(scene, 1, 'four')[0];
  const rule3 = sq(scene, 3, 'three')[0];
  const r = sq(scene, 1, 'ends three or eight even eight');
  const n = sqg(scene, 2, 'eight eighteen twenty thirty');
  const rm = sqg(scene, 2, 'zero two zero two', 'by four');
  const keep = sq(scene, 2, 'eighteen thirty', 'keep');
  const j = sq(scene, 3, 'twenty eighteen zero thirty two fifty one');
  const m = sq(scene, 4, 'twenty three sixty');
  const p5 = sq(scene, 5, 'fifty fifteen sixty hundred');
  const p5b = sq(scene, 5, 'more thousand');
  const p6 = sq(scene, 6, 'start fifteen sixteen');
  const g7 = sq(scene, 7, 'groups')[0];
  const TX = (i: number) => 560 + i * 230;
  const E4 = L(4);
  const E7 = g7; // the rows stay until the closing tip
  return (
    <>
      {['5 leaves 3', '4 leaves 2', '3 leaves 1'].map((t, i) => (
        <Chip key={t} x={100 + i * 560} y={135} start={0} end={[rule5, rule4, rule3][i] + 8} color={MET} soft>÷ {t}</Chip>
      ))}
      <Chip x={100} y={135} start={rule5} color={VIO} soft>÷ 5 leaves 3</Chip>
      <Chip x={660} y={135} start={rule4} color={VIO} soft>÷ 4 leaves 2</Chip>
      <Chip x={1220} y={135} start={rule3} color={VIO} soft>÷ 3 leaves 1</Chip>
      <EqSplit x={120} y={250} end={E4} parts={[[W('ends in'), r[0]], [W('3'), r[1]], [W('or 8'), r[2]]]} size={68} />
      <EqSplit x={120} y={335} end={E4} parts={[[W('even'), r[3]]]} size={68} />
      <EqSplit x={120} y={420} end={E4} parts={[[W('ends in 8'), r[4]]]} size={68} lastColor={OK} />
      <Label x={120} y={642} start={n[0]} end={L(3)} size={52} color={C.muted} center={false}>÷ 4 leaves</Label>
      {['8', '18', '28', '38'].map((v, i) => (
        <NumTile key={v} x={TX(i)} y={540} n={v} start={n[i]} end={L(3)} rem={[['0', '2', '0', '2'][i], rm[i]]} remColor={i % 2 ? OK : RED} okAt={i % 2 ? keep[i === 1 ? 0 : 1] : undefined} dimAt={i % 2 ? undefined : keep[0]} />
      ))}
      <Label x={120} y={642} start={L(3)} end={E4} size={52} color={C.muted} center={false}>÷ 3 leaves</Label>
      <Label x={750} y={480} start={j[0]} end={E4} size={52} color={VIO}>+20</Label>
      <Label x={980} y={480} start={j[5]} end={E4} size={52} color={VIO}>+20</Label>
      {['18', '38', '58'].map((v, i) => (
        <NumTile key={v} x={TX(i)} y={540} n={v} start={[L(3), L(3), j[5]][i]} end={E4} rem={[['0', '2', '1'][i], [j[2], j[4], j[6]][i]]} remColor={i === 2 ? OK : RED} okAt={i === 2 ? j[6] : undefined} />
      ))}
      <EqSplit x={120} y={380} end={E7} parts={[['20', m[0]], ['\\times\\;3', m[1]], ['= 60', m[2]]]} size={84} />
      <EqSplit x={120} y={500} end={E7} parts={[['58', p5[0]], ['+\\;15', p5[1]], ['\\times\\;60', p5[2]], ['= 958', p5[3]]]} size={72} />
      <EqSplit x={120} y={595} end={E7} parts={[['958 + 60', p5b[0]], ['> 1000', p5b[1]]]} size={72} lastColor={RED} />
      <EqSplit x={120} y={690} end={E7} parts={[['1', p6[0]], ['+\\;15', p6[1]], ['= 16', p6[2]]]} size={80} lastColor={OK} />
      <Label x={960} y={400} start={g7} size={72} color={INK} w={1050}>Use it when the groups are short by different amounts.</Label>
    </>
  );
};

/** A row of dots; dot 0 is the start. */
const DotRow: React.FC<{ n: number; y: number; start: number; green?: number; startMark?: number; extra?: number; end?: number }> = ({ n, y, start, green, startMark, extra, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = (i: number) => 140 + i * 92;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      {Array.from({ length: n }, (_, i) => {
        const isG = green !== undefined && f >= green && (i > 0 || startMark === undefined);
        const sm = i === 0 && startMark !== undefined && f >= startMark;
        return <circle key={i} cx={X(i)} cy={y} r={30} fill={sm ? '#e3e6ee' : isG ? OK : '#fff'} stroke={sm ? MET : isG ? OK : '#cfd4e2'} strokeWidth={5} />;
      })}
      {extra !== undefined && f >= extra && <circle cx={X(n)} cy={y} r={30 * Math.min(1.1, pop(f, extra))} fill={RED} />}
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const a = sq(scene, 0, 'fifteen counted jumps start');
  const c = sq(scene, 1, 'seventeen eighteen past');
  const cw = sq(scene, 1, 'past')[0];
  const d = sq(scene, 2, 'thirty twenty fifty eighty on');
  const dj = sq(scene, 2, 'thirty', 'jumped by')[0];
  const d3 = sq(scene, 3, 'seven nothing');
  const e = sq(scene, 4, 'fifty three eighteen thirty on');
  const A = (v: string, s: number, end: number, ok = false) => <Chip x={120} y={150} start={s} end={end} color={ok ? OK : RED} soft>{v}</Chip>;
  return (
    <>
      <Win from={L(0)} to={L(1)}>
        {A('A  15', a[0], L(1))}
        <DotRow n={16} y={330} start={L(0)} green={a[2]} startMark={a[3]} />
        <Label x={876} y={400} start={a[2]} size={52} color={OK}>15 jumps</Label>
        <Label x={140} y={400} start={a[3]} size={52} color={RED}>start</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        {A('C  17', c[0], L(2))}
        <DotRow n={16} y={330} start={L(1)} green={L(1)} extra={c[1]} />
        <Label x={1640} y={200} start={c[1]} size={52} color={RED}>1018</Label>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <WallLine x={1566} y1={260} y2={400} start={cw} />
        </svg>
        <Label x={1566} y={415} start={cw} size={52} color={RED}>1000</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        {A('D  33', d[0], L(4))}
        <Seq x={960} y={290} items={[['28', d[1]], ['58', d[2]], ['88', d[3]], ['…', d[4]]]} size={72} />
        <Label x={960} y={390} start={dj} size={56} color={VIO}>jump by 30</Label>
        <EqSplit x={960} y={510} center parts={[['28 = 7 \\times 4', d3[0]]]} size={80} />
        <Label x={960} y={630} start={d3[1]} size={64} color={RED}>leaves 0 ✗</Label>
      </Win>
      <Win from={L(4)}>
        {A('E  50', e[0], INF)}
        <Seq x={960} y={290} items={[['18', e[2]], ['38', e[3]], ['…', e[4]]]} size={72} />
        <Chip x={960} y={440} start={e[1]} color={MET} soft center>÷ 3 leaves 1</Chip>
        <Label x={960} y={560} start={e[1] + 10} size={60} color={RED}>forgot this rule</Label>
      </Win>
    </>
  );
};
const WallLine: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <line x1={x} y1={y1} x2={x} y2={y1 + (y2 - y1) * ease(f, start, 12)} stroke={RED} strokeWidth={10} strokeLinecap="round" />;
};

const Variant: SceneComponent = ({ scene }) => {
  const c = sq(scene, 1, 'four six seven');
  return (
    <>
      <QBox x={120} y={130} w={1680}>{Q2(scene)}</QBox>
      {VCARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={470} {...k} hd={c[i]} />
      ))}
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i, 0);
  const a = sq(scene, 0, 'three');
  const a2 = sq(scene, 0, 'three', 'we add')[0];
  const b = sq(scene, 1, 'now four six seven divide first twelve twelve eighty');
  const c = sq(scene, 2, 'eighty', 'first is');
  const c1 = sq(scene, 2, 'one', 'first is eighty four minus three eighty')[0];
  const s = sq(scene, 3, 'sixty forty thirty seventeen hundred big');
  const five = sq(scene, 4, 'five')[0];
  const E3 = L(3);
  return (
    <>
      {VCARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={150} {...k} gap={a[0]} plus="+3" plusAt={a2} fill={a2} />
      ))}
      <EqSplit x={120} y={420} end={E3} parts={[[W('our number'), b[0]], ['+\\;3', b[0] + 4], [W('is a multiple of'), b[1]], ['4,', b[1]], ['6,', b[2]], ['7', b[3]]]} size={64} />
      <EqSplit x={120} y={510} end={E3} parts={[[W('4 and 6 meet at'), b[5]], ['12', b[6]]]} size={64} />
      <EqSplit x={120} y={600} end={E3} parts={[['12 \\times 7', b[7]], ['= 84', b[8]]]} size={72} />
      <EqSplit x={120} y={690} end={E3} parts={[['84 - 3', c[0]], ['= 81', c1]]} size={76} lastColor={OK} />
      <Seq x={960} y={470} items={[['81', L(3)], ['165', s[0]], ['249', s[1]], ['333', s[2]], ['417', s[3]]]} size={80} color={OK} />
      <Label x={960} y={600} start={s[4]} size={64} color={RED}>501 ✗ too big</Label>
      <Answer x={1620} y={680} value="5" start={five} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'short add');
  const b = sq(scene, 1, 'count multiples');
  return (
    <>
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={cx3(i)} y={150} {...k} gap={-99} plus="+2" plusAt={-99} fill={-99} />
      ))}
      <Label x={960} y={480} start={a[0]} size={64} color={INK} w={1500}>Every group short by the same amount? Add it.</Label>
      <Label x={960} y={640} start={b[0]} size={64} color={OK} w={1500}>Then count the multiples.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-gap': Sol1Gap,
  'sol1-sixty': Sol1Sixty,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three division cards with their leftover dots only. No empty slots, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['One rule', 'fits', <span key="a" style={{ color: RED }}>all?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      {CARDS.map((k, i) => (
        <RuleCard key={i} x={0} y={i * 205} w={620} h={190} {...k} fs={64} rad={28} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
