import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at as Z, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { CHIME, Chip, DTile, Label, Mk, NEVER, Pieces, RED, SUC, TICK, VIO } from './parts';
import WORDS from './words.json';

export const SLUG = '2026-12-24-multiply-by-fives-list';
const T = String.raw;
const A5 = '#f5a524'; // factor 5
const BLU = '#3b82f6'; // factor 2
const MET = '#8d9ab3';

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (skip = word of the phrase, nth = which occurrence). Throws if absent. */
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
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const Chime: React.FC<{ t: number }> = ({ t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure: 5, 10, ..., 100 in two rows (odd multiples above, even below) ----------
const NUMS = Array.from({ length: 20 }, (_, i) => 5 * (i + 1));
const TOP = NUMS.filter((n) => n % 10 === 5);
const BOT = NUMS.filter((n) => n % 10 === 0);
const V2: Record<number, number> = { 10: 1, 20: 2, 30: 1, 40: 3, 50: 1, 60: 2, 70: 1, 80: 4, 90: 1, 100: 2 };
const LONELY = [5, 15, 25, 35, 45, 55]; // the six 5-chips that get no partner

type Lay = { x0: number; p: number; w: number; ty: [number, number] };
const LW: Lay = { x0: 100, p: 176, w: 136, ty: [118, 334] }; // solution scenes, chips under the tiles
const LS: Lay = { x0: 88, p: 176, w: 160, ty: [118, 232] }; // sol2: chips only under the bottom row
const LV: Lay = { x0: 364, p: 176, w: 136, ty: [118, 334] }; // the variant (seven columns)
const LC = (a: number, b: number): Lay => ({ x0: 100, p: 124, w: 112, ty: [a, b] }); // compact, beside the pause ring / trap cards
const TH = 66, CS = 60, CP = 64;
const rowOf = (n: number) => (n % 10 === 5 ? 0 : 1);
const idxOf = (n: number) => (n % 10 === 5 ? (n - 5) / 10 : n / 10 - 1);
const tx = (L: Lay, n: number) => L.x0 + idxOf(n) * L.p;
const ty = (L: Lay, n: number) => L.ty[rowOf(n)];
/** col 0 = the 5s, col 1 = the 2s, col 2 = one centred column. */
const cpos = (L: Lay, n: number, col: number, j: number) => ({ x: tx(L, n) + (col === 2 ? (L.w - CS) / 2 : 3 + col * 66), y: ty(L, n) + TH + 8 + j * CP });
const tilesOf = (count: number) => NUMS.filter((n) => n <= 10 * count);

type Hl = { c: string; t: number; end?: number };
const Tiles: React.FC<{ lay: Lay; count?: number; appear?: (n: number) => number; hl?: Record<number, Hl[]>; dimTop?: number; dimEnd?: number; o?: number; end?: number; content?: (n: number) => React.ReactNode }> = ({
  lay, count = 10, appear = () => -30, hl = {}, dimTop = NEVER, dimEnd = NEVER, o = 1, end = NEVER, content,
}) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * (ease(f, dimTop, 12) - ease(f, dimEnd, 12));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o * (1 - ease(f, end, 8)) }}>
      {tilesOf(count).map((n) => {
        const ap = ease(f, appear(n), 10);
        const x = tx(lay, n), y = ty(lay, n);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y + (1 - ap) * 14, width: lay.w, height: TH, opacity: ap * (rowOf(n) === 0 ? dim : 1) }}>
            <DTile x={0} y={0} w={lay.w} h={TH}>
              {content ? content(n) : <span style={{ fontSize: 48, fontWeight: 900, color: C.ink }}>{n}</span>}
            </DTile>
            {(hl[n] ?? []).map((h, i) => {
              const p = h.end === undefined ? ease(f, h.t, 8) : ease(f, h.t, 8) * (1 - ease(f, h.end, 8));
              return <div key={i} style={{ position: 'absolute', inset: -9, borderRadius: 22, border: `7px solid ${h.c}`, opacity: p }} />;
            })}
          </div>
        );
      })}
    </div>
  );
};

/** A factor chip: 2 = blue, 5 = amber, 10 = green pair. strike = frame a red line crosses it; ring = frame a ring (colour ringC) grows around it. */
const Circ: React.FC<{ x: number; y: number; k: '2' | '5' | '10'; start: number; end?: number; size?: number; strike?: number; ring?: number; ringC?: string; ringEnd?: number }> = ({
  x, y, k, start, end = NEVER, size = CS, strike = NEVER, ring = NEVER, ringC = RED, ringEnd = NEVER,
}) => {
  const f = useCurrentFrame();
  const col = k === '2' ? BLU : k === '5' ? A5 : SUC;
  const s = pop(f, start) * (1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const sk = ease(f, strike, 10);
  const rg = ease(f, ring, 8) * (1 - ease(f, ringEnd, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: size, height: size, boxSizing: 'border-box', padding: k === '10' ? '0 18px' : 0, borderRadius: 999, background: col, color: '#fff', fontSize: size * 0.82, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, s)})`, boxShadow: rg > 0.3 ? `0 0 0 6px ${ringC}` : '0 3px 10px rgba(30,40,80,0.18)' }}>
      {k}
      {sk > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', width: `${sk * 120}%`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-12deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
type CI = { n: number; k: '2' | '5'; j: number; start: number; col?: number; end?: number; ring?: number; ringC?: string; ringEnd?: number; strike?: number };
/** Chips under their tiles; chips of the top row dim together with the top row. */
const Cs: React.FC<{ lay: Lay; items: CI[]; dimTop?: number; dimEnd?: number }> = ({ lay, items, dimTop = NEVER, dimEnd = NEVER }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * (ease(f, dimTop, 12) - ease(f, dimEnd, 12));
  return (
    <>
      {items.map((c, i) => {
        const { x, y } = cpos(lay, c.n, c.col ?? (c.k === '5' ? 0 : 1), c.j);
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: rowOf(c.n) === 0 ? dim : 1 }}>
            <Circ x={x} y={y} k={c.k} start={c.start} end={c.end} ring={c.ring} ringC={c.ringC} ringEnd={c.ringEnd} strike={c.strike} />
          </div>
        );
      })}
    </>
  );
};
const fivesOf = (start: (n: number, j: number) => number, extra = [25, 50, 75, 100], all = NUMS): CI[] =>
  all.flatMap((n) => [{ n, k: '5' as const, j: 0, start: start(n, 0) }, ...(extra.includes(n) ? [{ n, k: '5' as const, j: 1, start: start(n, 1) }] : [])]);
const twosOf = (start: (n: number, j: number) => number, all = BOT): CI[] =>
  all.flatMap((n) => Array.from({ length: V2[n] }, (_, j) => ({ n, k: '2' as const, j, start: start(n, j) })));

/** A group that fades out at `end` (everything in it is shown up to then). */
const Fade: React.FC<{ end?: number; children: React.ReactNode }> = ({ end = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 8);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- question card and choices ----------
const Hl2: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', display: 'inline-block', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; h1?: number; h2?: number }> = ({ x, y, w, size, h1 = NEVER, h2 = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many zeros are <Hl2 on={h2}>at the end</Hl2> of the product <Hl2 on={h1}><Tex tex={T`5 \times 10 \times 15 \times 20 \times \cdots \times 100`} size={size} /></Hl2>?
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many zeros are at the end of the product <span style={{ display: 'inline-block' }}><Tex tex={T`5 \times 10 \times 15 \times \cdots \times 70`} size={size} />?</span>
  </div>
);
const CHO = [4, 10, 18, 20, 24];
const Choices: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number; pulse?: (i: number) => number; green?: number }> = ({ x, y, size = 56, show = () => -30, pulse = () => NEVER, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHO.map((c, i) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26)));
        const g = i === 2 && f >= green;
        return (
          <div key={c} style={{ ...fadeUp(f, show(i), 10), transform: `scale(${(1 + 0.08 * p) * (g ? Math.min(1.1, pop(f, green)) : 1)})` }}>
            <div style={{ background: g ? C.green : C.card, color: g ? '#fff' : C.ink, border: `5px solid ${g ? C.green : p > 0.05 ? VIO : C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
              <span style={{ color: g ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}{g ? ' ✓' : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
};
const choiceCues = (s: Scene, i: number) => [wf(s, i, 'four'), wf(s, i, 'ten'), wf(s, i, 'eighteen'), wf(s, i, 'twenty'), wf(s, i, 'twenty four')];

// ============================================================ intro
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = { ...LW, ty: [250, 350] as [number, number] };
  const xs = ease(f, wf(s, 0, 'multiply'), 12);
  return (
    <>
      <Tiles lay={L} appear={(n) => 4 + (n / 5 - 1) * 4.5} />
      {[0, 1].flatMap((r) => Array.from({ length: 9 }, (_, i) => (
        <div key={`${r}-${i}`} style={{ position: 'absolute', left: L.x0 + i * L.p + L.w, width: L.p - L.w, top: L.ty[r] + 4, textAlign: 'center', fontSize: 48, fontWeight: 900, color: MET, opacity: xs * ease(f, 4 + (2 * (i + 1) + r) * 4.5, 10) }}>×</div>
      )))}
      <Pieces x={960} w={1600} y={520} size={120} pieces={[{ tex: T`\cdots\ ???`, t: wf(s, 0, 'what happens'), box: VIO }]} />
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = { ...LW, ty: [336, 416] as [number, number] };
  const t5 = wf(s, 1, 'multiply five', 1), t10 = wf(s, 1, 'five ten', 1), t15 = wf(s, 1, 'fifteen'), t20 = wf(s, 1, 'twenty'), tso = wf(s, 1, 'and so on'), t100 = wf(s, 1, 'one hundred');
  const appear = (n: number) => (n === 5 ? t5 : n === 10 ? t10 : n === 15 ? t15 : n === 20 ? t20 : n === 100 ? t100 : tso + ((n / 5 - 5) / 15) * (t100 - 6 - tso));
  return (
    <>
      <div style={{ opacity: ease(f, 4, 12) }}>
        <QCard x={150} y={110} w={1620} size={52} h1={wf(s, 1, 'multiply')} h2={wf(s, 2, 'at the end')} />
      </div>
      <Tiles lay={L} appear={appear} />
      <Pieces x={960} w={1600} y={540} size={64} pieces={[{ tex: T`\text{zeros at the end} = \ ?`, t: wf(s, 2, 'zeros'), box: VIO }]} />
      <Choices x={150} y={700} show={() => Z(s, 0, 0.15)} pulse={(i) => choiceCues(s, 3)[i]} />
    </>
  );
};

// ============================================================ asked
const DIGITS = '8392716405938274610529384716';
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = { ...LW, ty: [300, 376] as [number, number] };
  const tBlur = wf(s, 0, 'huge'), tEnd = wf(s, 0, 'very end');
  return (
    <>
      <QCard x={150} y={110} w={1620} size={48} />
      <Tiles lay={L} />
      <Choices x={150} y={480} size={50} />
      <div style={{ position: 'absolute', left: 0, top: 640, width: 1560, overflow: 'hidden', textAlign: 'right', whiteSpace: 'nowrap', fontSize: 100, fontWeight: 900, color: C.ink, filter: 'blur(16px)', opacity: ease(f, tBlur, 12) * 0.8, WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 35%)', maskImage: 'linear-gradient(90deg, transparent, #000 35%)' }}>{DIGITS}</div>
      <div style={{ position: 'absolute', left: 1180, top: 628, width: 380, height: 130, boxSizing: 'border-box', border: `7px dashed ${VIO}`, borderRadius: 24, opacity: ease(f, tEnd, 10) }} />
      <Label x={1610} y={640} size={96} color={VIO} start={tEnd + 4}>?</Label>
    </>
  );
};

// ============================================================ try1 / try2
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} size={48} />
    <Tiles lay={LC(330, 406)} />
    <Choices x={100} y={510} size={50} />
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={100} y={110} w={1250} size={48} />
    <Tiles lay={LC(330, 406)} count={7} />
    <Countdown scene={scene} seconds={5} x={1650} y={470} tick={TICK} />
  </>
);

// ============================================================ sol1-fives
const Fives: SceneComponent = ({ scene: s }) => {
  const L2 = Z(s, 2, 0), L3 = Z(s, 3, 0), L4 = Z(s, 4, 0);
  const each = wf(s, 2, 'each one'), tw = wf(s, 2, 'twenty numbers');
  const sec: Record<number, number> = { 25: wf(s, 3, 'twenty five'), 50: wf(s, 3, 'fifty'), 75: wf(s, 3, 'seventy five'), 100: wf(s, 3, 'one hundred') };
  const hl: Record<number, Hl[]> = {};
  NUMS.forEach((n, i) => { hl[n] = [{ c: SUC, t: tw + Math.round(i * 1.3), end: each - 4 }]; });
  Object.keys(sec).forEach((k) => { hl[+k].push({ c: A5, t: sec[+k], end: L4 }); });
  const items = fivesOf((n, j) => (j === 0 ? each + Math.round((n / 5 - 1) * 1.8) : sec[n]));
  const ten = wf(s, 0, 'ten', 0, 0, 1);
  return (
    <>
      <Tiles lay={LW} hl={hl} />
      <Cs lay={LW} items={items} />
      <Fade end={L2}>
        <Circ x={250} y={690} k="10" start={ten} size={90} />
        <Label x={450} y={694} size={72} w={60} start={wf(s, 0, 'ten is', 1)}>=</Label>
        <Circ x={520} y={690} k="2" start={wf(s, 0, 'two times five')} size={90} />
        <Label x={640} y={694} size={72} w={60} start={wf(s, 0, 'times five')}>×</Label>
        <Circ x={720} y={690} k="5" start={wf(s, 0, 'times five', 1)} size={90} />
        {[0, 1].map((i) => <Slot key={i} x={1000 + i * 130} y={690} t={Z(s, 1, 0.1 + 0.08 * i)} />)}
        <Circ x={1000} y={690} k="2" start={wf(s, 1, 'a two', 1)} size={90} />
        <Circ x={1130} y={690} k="5" start={wf(s, 1, 'a five', 1)} size={90} />
        <Label x={1250} y={702} size={56} color={SUC} start={wf(s, 1, 'a five', 1, 8)}>= 1 zero</Label>
      </Fade>
      <Fade end={L3}>
        <Pieces x={100} y={690} size={72} pieces={[{ tex: T`100`, t: L2 }, { tex: T`= 20`, t: wf(s, 2, 'twenty', 0, 0, 0) }, { tex: T`\times 5`, t: wf(s, 2, 'times five') }]} />
        <Chip x={800} y={696} start={wf(s, 2, 'numbers')} color={A5} size={52}>20 numbers</Chip>
      </Fade>
      <Fade end={L4}>
        <Label x={100} y={696} size={56} color={A5} start={wf(s, 3, 'extra')}>each gets an extra 5</Label>
      </Fade>
      <Pieces x={100} y={685} size={80} pieces={[{ tex: T`20`, t: L4 }, { tex: T`+ 4`, t: wf(s, 4, 'four') }, { tex: T`= 24`, t: wf(s, 4, 'twenty four') }, { tex: T`\text{fives}`, t: wf(s, 4, 'fives'), color: A5 }]} />
    </>
  );
};
/** A dashed empty circle (a slot for a chip) that fades in at t. */
const Slot: React.FC<{ x: number; y: number; t: number; size?: number }> = ({ x, y, t, size = 90 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${MET}`, opacity: ease(f, t, 10) }} />;
};

// ============================================================ sol1-twos
const Twos: SceneComponent = ({ scene: s }) => {
  const L5 = Z(s, 5, 0);
  const tenTwos = wf(s, 1, 'ten twos');
  const hl: Record<number, Hl[]> = {};
  BOT.forEach((n) => {
    const t = n === 10 ? wf(s, 1, 'ten') : n === 20 ? wf(s, 1, 'twenty') : n === 30 ? wf(s, 1, 'thirty') : n === 100 ? wf(s, 1, 'one hundred') : wf(s, 1, 'thirty') + ((n / 10 - 3) / 6) * (wf(s, 1, 'one hundred') - 4 - wf(s, 1, 'thirty'));
    hl[n] = [{ c: VIO, t, end: tenTwos - 2 }];
  });
  const second = wf(s, 2, 'second two');
  const start2 = (n: number, j: number) => {
    if (j === 0) return tenTwos + Math.round((n / 10 - 1) * 2);
    if (j === 1) return second + Math.round((n / 20 - 1) * 6);
    if (j === 2) return n === 40 ? wf(s, 3, 'forty', 0, 0, 1) : wf(s, 3, 'eighty');
    return wf(s, 4, 'fourth');
  };
  const items = [...fivesOf(() => -30), ...twosOf((n, j) => start2(n, j)).filter((c) => c.j === 0 || (c.j === 1 && c.n % 20 === 0) || (c.j === 2 && (c.n === 40 || c.n === 80)) || (c.j === 3 && c.n === 80))];
  return (
    <>
      <Tiles lay={LW} hl={hl} dimTop={wf(s, 0, 'odd numbers')} />
      <Cs lay={LW} items={items} dimTop={wf(s, 0, 'odd numbers')} />
      <Fade end={Z(s, 1, 0)}>
        <Label x={100} y={696} size={56} color={RED} start={wf(s, 0, 'bring none')}>odd numbers bring no 2s</Label>
      </Fade>
      <Pieces x={100} y={680} size={80} pieces={[{ tex: T`10`, t: tenTwos, color: BLU }, { tex: T`+ 5`, t: wf(s, 2, 'five more'), color: BLU }, { tex: T`+ 2`, t: wf(s, 3, 'two more'), color: BLU }, { tex: T`+ 1`, t: wf(s, 4, 'one more'), color: BLU }]} />
      <Fade end={L5}>
        <Pieces x={1000} y={690} size={72} pieces={[{ tex: T`80 =`, t: wf(s, 4, 'eighty') }, { tex: T`16`, t: wf(s, 4, 'sixteen') }, { tex: T`\times 5`, t: wf(s, 4, 'times five') }]} />
      </Fade>
      <GhostTile t={wf(s, 5, 'sixty')} mk={wf(s, 5, 'past')} lab={wf(s, 5, 'end of')} />
    </>
  );
};
const GhostTile: React.FC<{ t: number; mk: number; lab: number }> = ({ t, mk, lab }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 1000, top: 682, opacity: ease(f, t, 10) }}>
        <DTile x={0} y={0} w={150} h={80} dashed border={MET}><span style={{ fontSize: 56, fontWeight: 900, color: MET }}>160</span></DTile>
      </div>
      <Mk x={1180} y={694} ok={false} start={mk} size={56} />
      <Label x={1260} y={696} size={52} color={RED} start={lab}>not in our list</Label>
    </>
  );
};

// ============================================================ sol1-answer
const Answer: SceneComponent = ({ scene: s }) => {
  const L1 = Z(s, 1, 0), L2 = Z(s, 2, 0);
  const cover = wf(s, 0, 'cover');
  const sixT = wf(s, 2, 'six fives');
  const fives = fivesOf(() => -30).map((c, i) => {
    const lonely = c.j === 0 && LONELY.includes(c.n);
    return lonely ? { ...c, ring: sixT, ringC: RED } : { ...c, ring: L1 + Math.round(i * 0.8), ringC: SUC };
  });
  const twos = twosOf(() => -30).map((c, i) => ({ ...c, ring: cover + Math.round(i * 2.2), ringC: SUC }));
  return (
    <>
      <Tiles lay={LW} />
      <Cs lay={LW} items={[...fives, ...twos]} />
      <Pieces x={100} y={672} size={80} pieces={[
        { tex: T`10`, t: wf(s, 0, 'ten'), color: BLU }, { tex: T`+5`, t: wf(s, 0, 'five'), color: BLU }, { tex: T`+2`, t: wf(s, 0, 'two'), color: BLU }, { tex: T`+1`, t: wf(s, 0, 'one'), color: BLU },
        { tex: T`=`, t: wf(s, 0, 'number of') }, { tex: T`?`, t: wf(s, 0, 'number of'), box: VIO, end: L1 },
      ]} end={L2 + 10} />
      <Pieces x={100} y={672} size={80} pieces={[
        { tex: T`10`, t: NEVER }, { tex: T`+5`, t: NEVER }, { tex: T`+2`, t: NEVER }, { tex: T`+1`, t: NEVER }, { tex: T`=`, t: NEVER },
        { tex: T`18`, t: L1 + 2, box: SUC },
      ]} end={L2 + 10} />
      <Label x={1100} y={700} size={56} color={RED} start={wf(s, 2, 'without a partner')}>6 fives left over</Label>
      <Choices x={100} y={690} size={52} show={(i) => L2 + 14 + 2 * i} green={wf(s, 2, 'choice c', 1, 10)} />
      <Chime t={lineEnd(s, 1)} />
    </>
  );
};

// ============================================================ sol2
const Sol2Cell: React.FC<{ n: number; s: Scene; lay: Lay }> = ({ n, s, lay }) => {
  const f = useCurrentFrame();
  const k = n / 5;
  const base = wf(s, 1, 'and so on');
  const t1 = k === 1 ? wf(s, 1, 'times one', 1) : k === 2 ? wf(s, 1, 'times two', 1) : k === 20 ? wf(s, 1, 'times twenty', 1) : base + Math.round(((k - 3) / 16) * 46);
  const s1 = wf(s, 2, 'twenty fives', 1) + Math.round((k - 1) * 1.2);
  const ww = 29 * (2 + String(k).length);
  const dx = 150 - (tx(lay, n) + (lay.w - ww) / 2), dy = 610 - (ty(lay, n) + 8);
  const p = ease(f, s1, 22);
  return (
    <>
      <span style={{ position: 'absolute', fontSize: 48, fontWeight: 900, color: C.ink, opacity: 1 - ease(f, t1, 8) }}>{n}</span>
      <span style={{ position: 'absolute', display: 'flex', fontSize: 48, fontWeight: 900, opacity: ease(f, t1, 8) }}>
        <span style={{ color: A5, position: 'relative', zIndex: 6, transform: `translate(${dx * p}px, ${dy * p}px)`, opacity: 1 - ease(f, s1 + 20, 6) }}>5</span>
        <span style={{ color: C.ink, opacity: 1 - ease(f, s1, 8) }}>×{k}</span>
      </span>
      <span style={{ position: 'absolute', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, s1 + 8, 10) }}>{k}</span>
    </>
  );
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const L7 = Z(s, 7, 0);
  const tw = (i: number, phrase: string, skip = 0, nth = 0) => wf(s, i, phrase, skip, 0, nth);
  // chips on the even k (bottom row): k = 2, 4, ..., 20
  const KV: Record<number, number> = { 2: 1, 4: 2, 6: 1, 8: 3, 10: 1, 12: 2, 14: 1, 16: 4, 18: 1, 20: 2 };
  const KT: Record<number, [number, number]> = {
    2: [3, tw(3, 'brings one', 1)], 4: [3, tw(3, 'brings two', 1)], 6: [3, tw(3, 'brings one', 1, 1)], 8: [4, tw(4, 'brings three', 1)], 10: [4, tw(4, 'ten brings one', 2)],
    12: [5, tw(5, 'twelve brings two', 2)], 14: [5, tw(5, 'fourteen brings one', 2)], 16: [5, tw(5, 'sixteen brings four', 2)], 18: [5, tw(5, 'eighteen brings one', 2)], 20: [5, tw(5, 'twenty brings two', 2)],
  };
  const items: CI[] = BOT.flatMap((n) => Array.from({ length: KV[n / 5] }, (_, j) => ({ n, k: '2' as const, j, col: 2, start: KT[n / 5][1] + 4 * j })));
  const twosRow = [
    ['1', tw(3, 'brings one', 1)], ['+2', tw(3, 'brings two', 1)], ['+1', tw(3, 'brings one', 1, 1)], ['+3', tw(4, 'brings three', 1)], ['+1', tw(4, 'ten brings one', 2)],
  ] as [string, number][];
  const sum8 = [
    ...twosRow.map(([t, f]) => ({ tex: t, t: f, color: BLU })),
    { tex: T`=8`, t: tw(4, 'eight twos'), color: BLU, box: BLU },
  ];
  const sum10 = [
    { tex: T`2`, t: tw(5, 'twelve brings two', 2), color: BLU }, { tex: T`+1`, t: tw(5, 'fourteen brings one', 2), color: BLU }, { tex: T`+4`, t: tw(5, 'sixteen brings four', 2), color: BLU },
    { tex: T`+1`, t: tw(5, 'eighteen brings one', 2), color: BLU }, { tex: T`+2`, t: tw(5, 'twenty brings two', 2), color: BLU },
    { tex: T`=10`, t: tw(6, 'ten more', 0), color: BLU, box: BLU },
  ];
  return (
    <>
      <Tiles lay={LS} content={(n) => <Sol2Cell n={n} s={s} lay={LS} />} />
      <Cs lay={LS} items={items} />
      <Pieces x={100} y={575} size={80} pieces={[
        { tex: T`5^{20}`, t: wf(s, 2, 'twenty fives', 1, 8), color: A5 },
        { tex: T`\times 1`, t: tw(2, 'times one', 1) }, { tex: T`\times 2`, t: tw(2, 'times two', 1) }, { tex: T`\times 3`, t: tw(2, 'times three', 1) },
        { tex: T`\times\cdots`, t: tw(2, 'all the way') }, { tex: T`\times 20`, t: tw(2, 'up to twenty', 2) },
      ]} />
      <Fade end={L7}>
        <Pieces x={100} y={695} size={56} pieces={sum8} />
        <Pieces x={760} y={695} size={56} pieces={sum10} />
      </Fade>
      <Fade end={L7}>
        <Label x={1120} y={590} size={72} color={BLU} start={tw(6, 'eighteen twos', 0)}>18 twos</Label>
        <Label x={1460} y={590} size={72} color={A5} start={tw(6, 'twenty fives', 0)}>20 fives</Label>
        <Chip x={1450} y={700} start={tw(6, 'eighteen zeros', 0)} color={SUC} size={52} solid>18 zeros</Chip>
      </Fade>
      <Chip x={100} y={695} start={tw(7, 'shares a factor', 0, 0)} color={VIO} size={52}>When to use it: every number shares a factor</Chip>
    </>
  );
};

// ============================================================ traps
const TCard: React.FC<{ y: number; letter: string; v: number; start: number; strike?: number }> = ({ y, letter, v, start, strike = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10), sk = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: 1440, top: y, width: 330, height: 96, boxSizing: 'border-box', background: C.card, border: `4px solid ${RED}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', paddingLeft: 30, fontSize: 60, fontWeight: 900, color: RED }}>
      <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{letter}</span>{v}
      {sk > 0 && <div style={{ position: 'absolute', left: 14, top: '50%', width: `${sk * 92}%`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
const KCell: React.FC<{ n: number }> = ({ n }) => <span style={{ fontSize: 48, fontWeight: 900, color: C.ink }}>{n / 5}</span>;
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = LC(130, 350);
  const L1 = Z(s, 1, 0), L2 = Z(s, 2, 0), L3 = Z(s, 3, 0), L4 = Z(s, 4, 0), L5 = Z(s, 5, 0);
  const fiveT = wf(s, 0, 'fives', 0, 0, 0);
  const lonelyT = wf(s, 0, 'without a two');
  const chips: CI[] = fivesOf((n, j) => (j === 0 ? fiveT + Math.round((n / 5 - 1) * 1.3) : fiveT + 26 + (n / 25) * 2), [25, 50, 75, 100]).map((c) => ({ ...c, col: 2, end: L1, ring: c.j === 0 && LONELY.includes(c.n) ? lonelyT : undefined, ringC: RED }));
  const zero0 = wf(s, 1, 'each one');
  const hl: Record<number, Hl[]> = {};
  BOT.forEach((n, i) => { hl[n] = [{ c: SUC, t: wf(s, 2, 'multiples of ten') + i * 2, end: L3 }]; });
  hl[20] = [...hl[20], { c: SUC, t: wf(s, 3, 'twenty'), end: L4 }];
  hl[25] = [{ c: SUC, t: wf(s, 3, 'twenty five'), end: L4 }];
  const kh: Record<number, Hl[]> = {};
  [5, 10, 15, 20].forEach((k, i) => { kh[k * 5] = [{ c: A5, t: wf(s, 5, 'four fives') + i * 6 }]; });
  const kchips: CI[] = [25, 50, 75, 100].map((n, i) => ({ n, k: '5' as const, j: 0, col: 2, start: wf(s, 5, 'four fives') + i * 6 }));
  return (
    <>
      <Tiles lay={L} end={L5} dimTop={wf(s, 2, 'only')} dimEnd={L3} hl={hl} />
      <Cs lay={L} items={chips} dimTop={wf(s, 2, 'only')} dimEnd={L3} />
      {NUMS.map((n, i) => (
        <Fade key={`z${n}`} end={L2}>
          <div style={{ position: 'absolute', left: tx(L, n) + 30, top: ty(L, n) + TH + 6, fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, zero0 + i * 0.8, 8), whiteSpace: 'nowrap' }}>0?</div>
        </Fade>
      ))}
      <Tiles lay={L} o={ease(f, L5, 10)} content={(n) => <KCell n={n} />} hl={kh} />
      <Cs lay={L} items={kchips.map((c) => ({ ...c, start: Math.max(c.start, L5) }))} />
      <TCard y={130} letter="E" v={24} start={wf(s, 0, 'twenty four')} strike={wf(s, 0, 'can\'t')} />
      <TCard y={250} letter="D" v={20} start={wf(s, 1, 'twenty')} strike={wf(s, 1, 'zero') + 6} />
      <TCard y={370} letter="B" v={10} start={wf(s, 2, 'ten')} strike={Z(s, 2, 0.88)} />
      <TCard y={490} letter="A" v={4} start={wf(s, 4, 'four')} strike={wf(s, 4, 'about them', 1)} />
      <Fade end={L4}>
        <Pieces x={100} y={540} size={80} pieces={[{ tex: T`20`, t: wf(s, 3, 'twenty') }, { tex: T`\times 25`, t: wf(s, 3, 'twenty five') }, { tex: T`= 500`, t: wf(s, 3, 'five hundred') }]} />
        <Label x={100} y={650} size={56} color={SUC} start={wf(s, 3, 'help')}>25 can help make a zero</Label>
      </Fade>
      <Fade end={L5}>
        <Pieces x={100} y={540} size={80} pieces={[{ tex: T`5^{20}`, t: wf(s, 4, 'pulled'), end: wf(s, 4, 'forgot'), color: A5 }]} />
        <Pieces x={100} y={540} size={80} pieces={[{ tex: T`5^{20}`, t: wf(s, 4, 'forgot'), color: MET }]} />
      </Fade>
      <Pieces x={100} y={540} size={80} pieces={[
        { tex: T`1`, t: wf(s, 5, 'one') }, { tex: T`\times 2`, t: wf(s, 5, 'times two', 1) }, { tex: T`\times 3`, t: wf(s, 5, 'times three', 1) }, { tex: T`\times\cdots`, t: wf(s, 5, 'up to') }, { tex: T`\times 20`, t: wf(s, 5, 'to twenty', 1) },
      ]} />
      <Label x={100} y={650} size={56} color={A5} start={wf(s, 5, 'four fives')}>4 fives</Label>
      <Label x={560} y={650} size={56} color={SUC} start={wf(s, 5, 'four zeros', 0, 0, 0)}>4 zeros</Label>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene: s }) => {
  const ap = (n: number) => {
    if (n === 5) return wf(s, 0, 'five');
    if (n === 10) return wf(s, 0, 'ten');
    if (n === 15) return wf(s, 0, 'fifteen');
    if (n === 70) return wf(s, 0, 'seventy');
    return wf(s, 0, 'and so on') + ((n / 5 - 4) / 9) * (wf(s, 0, 'up to') - wf(s, 0, 'and so on'));
  };
  return (
    <>
      <VCard x={150} y={215} w={1620} size={52} />
      <Tiles lay={{ ...LV, ty: [440, 520] }} count={7} appear={ap} />
    </>
  );
};

// ============================================================ variant-answer
const VAnswer: SceneComponent = ({ scene: s }) => {
  const L1 = Z(s, 1, 0), L4 = Z(s, 4, 0);
  const N7 = tilesOf(7), B7 = N7.filter((n) => n % 10 === 0);
  const fiveT = wf(s, 0, 'fourteen', 0, 0, 1);
  const hl: Record<number, Hl[]> = {};
  B7.forEach((n) => { hl[n] = [{ c: VIO, t: n === 10 ? wf(s, 1, 'ten') : n === 20 ? wf(s, 1, 'twenty') : n === 30 ? wf(s, 1, 'thirty') : n === 70 ? wf(s, 1, 'seventy') : wf(s, 1, 'thirty') + ((n / 10 - 3) / 4) * (wf(s, 1, 'seventy') - wf(s, 1, 'thirty')), end: wf(s, 1, 'seven twos') }]; });
  const fives: CI[] = N7.map((n, i) => ({ n, k: '5' as const, j: 0, start: fiveT + Math.round(i * 2) }));
  const sevenT = wf(s, 1, 'seven twos');
  const twos: CI[] = [
    ...B7.map((n, i) => ({ n, k: '2' as const, j: 0, start: sevenT + Math.round(i * 2.5) })),
    ...[20, 40, 60].map((n, i) => ({ n, k: '2' as const, j: 1, start: [wf(s, 2, 'twenty'), wf(s, 2, 'forty'), wf(s, 2, 'sixty')][i] })),
    { n: 40, k: '2' as const, j: 2, start: wf(s, 2, 'third') },
  ];
  return (
    <>
      <Tiles lay={LV} count={7} hl={hl} />
      <Cs lay={LV} items={[...fives, ...twos]} />
      <Fade end={L1}>
        <Pieces x={100} y={680} size={72} pieces={[{ tex: T`70`, t: wf(s, 0, 'seventy') }, { tex: T`= 14`, t: wf(s, 0, 'fourteen') }, { tex: T`\times 5`, t: wf(s, 0, 'times five') }]} />
        <Chip x={800} y={686} start={wf(s, 0, 'fourteen fives', 1)} color={A5} size={52}>at least 14 fives</Chip>
      </Fade>
      <Pieces x={100} y={672} size={80} pieces={[
        { tex: T`7`, t: sevenT, color: BLU }, { tex: T`+3`, t: wf(s, 2, 'second two'), color: BLU }, { tex: T`+1`, t: wf(s, 2, 'third'), color: BLU },
        { tex: T`=`, t: wf(s, 3, 'enough') }, { tex: T`?`, t: wf(s, 3, 'enough'), box: VIO, end: L4 },
      ]} />
      <Pieces x={100} y={672} size={80} pieces={[
        { tex: T`7`, t: NEVER }, { tex: T`+3`, t: NEVER }, { tex: T`+1`, t: NEVER }, { tex: T`=`, t: NEVER }, { tex: T`11`, t: L4 + 2, box: SUC },
      ]} />
      <Chime t={lineEnd(s, 4)} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const so = wf(s, 2, 'so long') - 4;
  const fade = 1 - ease(f, so, 8);
  const both = wf(s, 0, 'count both');
  const sx = (i: number) => 170 + i * 66;
  return (
    <>
      <div style={{ opacity: fade }}>
        {[0, 1].map((i) => (
          <div key={i} style={{ position: 'absolute', left: 700 + i * 130, top: 130, width: 100, height: 100, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${MET}`, opacity: ease(f, wf(s, 0, 'each zero'), 10) }} />
        ))}
        <Circ x={706} y={136} k="2" start={wf(s, 0, 'a two', 1)} size={88} />
        <Circ x={836} y={136} k="5" start={wf(s, 0, 'a five', 1)} size={88} />
        <Label x={960} y={150} size={56} color={SUC} start={wf(s, 0, 'a five', 1, 8)}>= 1 zero</Label>
        <Label x={170} y={270} size={52} color={A5} start={both}>24 fives</Label>
        {Array.from({ length: 24 }, (_, i) => <Circ key={`a${i}`} x={sx(i)} y={340} k="5" start={both + 4 + i * 1.5} ring={i >= 18 ? wf(s, 1, 'ran out') : NEVER} ringC={RED} />)}
        <Label x={170} y={430} size={52} color={BLU} start={both + 6}>18 twos</Label>
        {Array.from({ length: 18 }, (_, i) => <Circ key={`b${i}`} x={sx(i)} y={500} k="2" start={both + 8 + i * 1.5} ring={wf(s, 0, 'smaller')} ringC={SUC} />)}
        <Label x={170} y={590} w={900} size={56} color={RED} start={wf(s, 1, 'ran out')}>the twos ran out first</Label>
      </div>
      <SignOff start={so} text="So long!" />
    </>
  );
};

/** Moves a whole scene down, clear of the chapter pill (its bottom edge is at y = 114). */
const low = (S: SceneComponent): SceneComponent => (p) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'translateY(24px)' }}>
    <S {...p} />
  </div>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: low(Question),
  asked: low(Asked),
  try1: low(Try1),
  'sol1-fives': low(Fives),
  'sol1-twos': low(Twos),
  'sol1-answer': low(Answer),
  sol2: low(Sol2),
  traps: low(Traps),
  variant: Variant,
  try2: low(Try2),
  'variant-answer': low(VAnswer),
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** Thumb: tiles 5, 10, 15, 20, "...", 100 with x signs, then "...???". No chips, no zeros, never the answer. */
const TT: React.FC<{ n: string; w: number }> = ({ n, w }) => (
  <div style={{ width: w, height: 110, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `5px solid ${C.line}`, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>{n}</div>
);
const XS: React.FC = () => <span style={{ fontSize: 48, fontWeight: 900, color: MET }}>×</span>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Does</span>, <span key="b">It <span style={{ color: C.red }}>Finish?</span></span>]}>
    <div style={{ position: 'relative', width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <TT n="5" w={70} /><XS /><TT n="10" w={104} /><XS /><TT n="15" w={104} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <TT n="20" w={104} /><XS /><span style={{ fontSize: 64, fontWeight: 900, color: MET }}>⋯</span><XS /><TT n="100" w={140} />
      </div>
      <div style={{ fontSize: 140, fontWeight: 900, color: VIO, letterSpacing: 2 }}>…???</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void MET;
