import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-three-slices-half-a-pizza';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const CH = ['8', '9', '10', '12', '15'];
const T = String.raw;
const GREEN_D = '#0f7a37';
const SL = [C.violet, C.blue, C.amber]; // slice colours: a, b, c
const REPLACE_AT = 1e9;
const SOLS = ['3,7,42', '3,8,24', '3,9,18', '3,10,15', '3,12,12', '4,5,20', '4,6,12', '4,8,8', '5,5,10', '6,6,6'];

// ---------- spoken-word timing (words.json) ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). Throws if absent. */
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
/** Frame of the LAST word of a spoken phrase. */
const wl = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => wf(s, i, phrase, toks(phrase).length - 1, off, nth);
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    cur = -1;
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) { cur = k + t.length; break; }
    }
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

// ---------- helpers ----------

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({
  x = 0, y, tex, start, size = 56, color = C.ink, out,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; out?: number; weight?: number; strike?: number; children: React.ReactNode }> = ({
  x, y, start, color = C.ink, size = 48, w, out, weight = 900, strike, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  const st = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, opacity: o, transform: s.transform }}>
      {children}
      {st > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `${st * 108}%`, background: C.red, borderRadius: 4 }} />}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; bg?: string; border?: string; radius?: number; out?: number; children?: React.ReactNode }> = ({
  x, y, w, h, start, bg = C.card, border = C.line, radius = 22, out, children,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: radius, background: bg, border: `5px solid ${border}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.06)', opacity: o, transform: s.transform }}>
      {children}
    </div>
  );
};

/** Whole group visible from `from` (default: always) until `to` (fades out). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = -100, to = REPLACE_AT, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Mk: React.FC<{ kind: 'ok' | 'no'; x: number; y: number; start: number; size?: number }> = ({ kind, x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  const col = kind === 'ok' ? C.green : C.red;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      {kind === 'ok' ? (
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

// ---------- the pizza: only the UPPER half is shared (true-size wedges, clockwise from the left end) ----------

type Slice = { v: number; col?: string; tex?: string; start?: number; dash?: boolean; red?: boolean; out?: boolean; at?: number };

const A0 = -Math.PI / 2;
const pt = (cx: number, cy: number, r: number, a: number) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];

const Pizza: React.FC<{ cx?: number; cy?: number; r?: number; slices: Slice[]; from?: number; to?: number; ls?: number; lo?: number; full?: boolean }> = ({
  cx = 340, cy = 430, r = 230, slices, from = -100, to = REPLACE_AT, ls = 48, lo = 86, full = false,
}) => {
  const f = useCurrentFrame();
  let acc = 0;
  const parts = slices.map((s) => {
    const a0 = A0 + acc * 2 * Math.PI;
    acc += s.v;
    return { s, a0, a1: A0 + acc * 2 * Math.PI };
  });
  const win = ease(f, from, 10) * fadeTo(f, to, 0, 10);
  if (win <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: win }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={5} />
        {!full && <path d={`M${cx - r} ${cy} A${r} ${r} 0 0 0 ${cx + r} ${cy} Z`} fill="rgba(138,145,160,0.16)" stroke={C.line} strokeWidth={5} />}
        {parts.map(({ s, a0, a1 }, i) => {
          const o = ease(f, s.start ?? from, 12);
          if (o <= 0) return null;
          const [x0, y0] = pt(cx, cy, r, a0);
          const [x1, y1] = pt(cx, cy, r, a1);
          const big = a1 - a0 > Math.PI ? 1 : 0;
          const d = `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z`;
          const fill = s.dash ? (s.red ? 'rgba(239,67,67,0.10)' : 'rgba(138,145,160,0.10)') : s.col ?? C.violet;
          const stroke = s.dash ? (s.red ? C.red : C.muted) : '#fff';
          return <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={s.dash ? 6 : 5} strokeDasharray={s.dash ? '16 12' : undefined} opacity={o} strokeLinejoin="round" />;
        })}
        {parts.map(({ s, a0, a1 }, i) => {
          if (!s.tex || (!s.out && (s.at || s.v * 360 >= 50)) || (s.start ?? from) > f) return null;
          const m = (a0 + a1) / 2;
          const [x0, y0] = pt(cx, cy, r, m);
          const [x1, y1] = pt(cx, cy, r + lo - 46, m);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={s.red ? C.red : C.muted} strokeWidth={4} opacity={ease(f, (s.start ?? from) + 8, 10)} />;
        })}
      </svg>
      {!full && (
        <div style={{ position: 'absolute', left: cx, top: cy + r * 0.5, transform: 'translate(-50%,-50%)', fontSize: ls, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>not ours</div>
      )}
      {parts.map(({ s, a0, a1 }, i) => {
        if (!s.tex) return null;
        const o = ease(f, (s.start ?? from) + 6, 10);
        if (o <= 0) return null;
        const m = (a0 + a1) / 2;
        const out = s.out || (!s.at && s.v * 360 < 50);
        const R = s.at ? r * s.at : out ? r + lo : s.v > 0.3 ? r * 0.55 : s.v < 0.2 ? r * 0.66 : r * 0.64;
        const [x, y] = pt(cx, cy, R, m);
        const col = s.dash ? (s.red ? C.red : C.muted) : '#fff';
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', color: out ? (s.red ? C.red : s.dash ? C.muted : C.ink) : col, fontWeight: 900 }}>
            <Tex tex={s.tex} size={ls} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card + choices ----------

const Hl: React.FC<{ start?: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const o = start === undefined ? 0 : ease(f, start, 12);
  return <span style={{ background: `rgba(123,97,255,${0.2 * o})`, borderRadius: 12, padding: '0 8px', display: 'inline-block' }}>{children}</span>;
};

const QuestionCard: React.FC<{ x: number; y: number; w: number; size: number; eqSize: number; start: number; hl1?: number; hl2?: number }> = ({ x, y, w, size, eqSize, start, hl1, hl2 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Positive integers <Hl start={hl1}><Tex tex={T`a\le b\le c`} size={t} /></Hl> (repeats allowed) satisfy
      <div style={{ textAlign: 'center', margin: '12px 0 10px' }}><Hl start={hl2}><Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`} size={eqSize} /></Hl></div>
      How many triples <Tex tex="(a,b,c)" size={t} /> are there?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: (i: number) => number; flash?: number[]; gap?: number }> = ({ x, y, size, start, flash, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const fl = flash ? ease(f, flash[i], 6) * (1 - ease(f, flash[i] + 40, 10)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, border: `3px solid ${fl > 0.05 ? C.violet : C.line}`, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const VariantCard: React.FC<{ start: number; x?: number; y?: number; w?: number; size?: number; eqSize?: number }> = ({ start, x = 100, y = 130, w = 1700, size = 54, eqSize = 68 }) => {
  const f = useCurrentFrame();
  const t = size * 1.05;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 48px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: `5px solid ${C.violet}`, ...fadeUp(f, start) }}>
      Now with <Tex tex={T`a\le b\le c`} size={t} />:
      <div style={{ textAlign: 'center', margin: '6px 0 4px' }}><Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac23`} size={eqSize} /></div>
      How many triples <Tex tex="(a,b,c)" size={t} /> work?
    </div>
  );
};

// ---------- found-triple chips, case board, test rows ----------

/** The ten triples as green chips; `starts[i]` = frame chip i appears (<= -100: already there); `faded` dims some for a while. */
const Strip: React.FC<{ starts: number[]; x?: number; y?: number; pitch?: number; rowH?: number; cols?: number; size?: number; faded?: { idx: number[]; from: number; to: number }[] }> = ({
  starts, x = 640, y = 112, pitch = 246, rowH = 68, cols = 5, size = 48, faded = [],
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {SOLS.map((q, i) => {
        if (starts[i] >= REPLACE_AT) return null;
        const s = fadeUp(f, starts[i], 10);
        const dim = faded.reduce((m, d) => (d.idx.includes(i) ? Math.min(m, 1 - 0.75 * ease(f, d.from, 8) * fadeTo(f, d.to, 0, 8)) : m), 1);
        const o = (s.opacity as number) * dim;
        if (o <= 0) return null;
        return (
          <div key={q} style={{ position: 'absolute', left: x + (i % cols) * pitch, top: y + Math.floor(i / cols) * rowH, width: pitch - 9, height: rowH - 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, border: `4px solid ${C.green}`, background: C.card, fontSize: size, fontWeight: 900, color: GREEN_D, whiteSpace: 'nowrap', opacity: o, transform: s.transform }}>
            ({q})
          </div>
        );
      })}
    </>
  );
};

/** Case board along the bottom-left: one box per a, the count fills in when its case ends. `fills[k]` = frame (<= -100: already). */
const Board: React.FC<{ start: number; fills: number[] }> = ({ start, fills }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[3, 4, 5, 6].map((a, k) => {
        const n = [5, 3, 1, 1][k];
        const has = fills[k] < REPLACE_AT && f >= fills[k];
        return (
          <Box key={a} x={40 + k * 152} y={690} w={142} h={138} start={start} border={has ? C.green : C.line} radius={24}>
            <div style={{ textAlign: 'center', lineHeight: 1.05 }}>
              <div style={{ fontSize: 48, color: C.muted }}>a = {a}</div>
              <div style={{ fontSize: 68, color: GREEN_D, opacity: has ? ease(f, fills[k], 8) : 0.0 }}>{has ? n : ''}</div>
            </div>
          </Box>
        );
      })}
    </>
  );
};

/** Grid cell of a test row (3 rows per column), right of the pizza. */
const cell = (i: number) => ({ x: 664 + Math.floor(i / 3) * 610, y: 262 + (i % 3) * 190 });

const Row: React.FC<{ i: number; label: string; tex: string; lab: number; eq?: number; ok?: boolean; mark?: number }> = ({ i, label, tex, lab, eq, ok = true, mark }) => {
  const f = useCurrentFrame();
  const { x, y } = cell(i);
  const sl = fadeUp(f, lab);
  const se = eq === undefined ? null : fadeUp(f, eq);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, height: 140, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: sl.opacity as number }}>
        <span style={{ fontSize: 48, fontWeight: 900, color: C.muted, width: 128 }}>{label}</span>
        <div style={{ opacity: se ? (se.opacity as number) : 0 }}><Tex tex={tex} size={56} /></div>
      </div>
      {mark !== undefined && <Mk kind={ok ? 'ok' : 'no'} x={x + 565} y={y + 70} start={mark} size={52} />}
    </>
  );
};

// ---------- Scene: intro ----------

const Friend: React.FC<{ x: number; y: number; ch: string; col: string; start: number }> = ({ x, y, ch, col, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 70, top: y - 70, width: 140, height: 140, borderRadius: '50%', background: col, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>
      <Tex tex={ch} size={84} />
    </div>
  );
};

const Intro: SceneComponent = ({ scene: s }) => {
  const fr = wf(s, 0, 'three friends');
  return (
    <>
      <Pizza
        slices={[
          { v: 1 / 3, col: SL[0], tex: T`\dfrac{1}{?}`, start: -100 },
          { v: 1 / 7, col: SL[1], tex: T`\dfrac{1}{?}`, at: 0.74, start: -100 },
          { v: 1 / 42, col: SL[2], tex: T`\dfrac{1}{?}`, start: -100 },
        ]}
      />
      {['a', 'b', 'c'].map((ch, i) => <Friend key={ch} x={1030 + i * 230} y={270} ch={ch} col={SL[i]} start={fr + i * 6} />)}
      <Eq x={900} y={410} start={wf(s, 0, 'one over')} size={84} tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`} />
      <Tag x={900} y={670} start={wf(s, 1, 'how')} size={92} color={C.violet}>How many ways?</Tag>
    </>
  );
};

// ---------- Scenes: question / name / try ----------

const Question: SceneComponent = ({ scene: s }) => {
  const ch = sq(s, 2, 'eight nine ten twelve fifteen');
  return (
    <>
      <QuestionCard x={100} y={150} w={1700} size={54} eqSize={72} start={0} hl1={wf(s, 0, 'smallest')} hl2={wf(s, 1, 'one over')} />
      <ChoiceRow x={110} y={640} size={60} start={() => 0} flash={ch} />
    </>
  );
};

const NameScene: SceneComponent = () => (
  <>
    <QuestionCard x={100} y={150} w={1700} size={54} eqSize={72} start={-100} />
    <ChoiceRow x={110} y={640} size={60} start={() => -100} />
  </>
);

const PauseScene = (seconds: number): SceneComponent => ({ scene }) => (
  <>
    <QuestionCard x={60} y={135} w={1330} size={48} eqSize={60} start={-100} />
    <ChoiceRow x={60} y={650} size={48} gap={14} start={() => -100} />
    <Countdown scene={scene} seconds={seconds} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: asked ----------

const Asked: SceneComponent = ({ scene: s }) => {
  const sl = sq(s, 1, 'four eight eight');
  return (
    <>
      <Win to={at(s, 1, 0)}>
        <Tag x={110} y={190} start={wf(s, 0, 'unit fractions')} size={56} color={C.violet}>unit fraction = 1 on top</Tag>
        <Eq x={110} y={310} start={wf(s, 0, 'adds')} size={76} tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`} />
        <Tag x={110} y={540} start={wf(s, 0, 'list')} size={54}>each set once, smallest number first:</Tag>
        <Eq x={110} y={640} start={wf(s, 0, 'order')} size={72} tex={T`a\le b\le c`} />
      </Win>
      <Pizza
        from={at(s, 1, 0)}
        slices={[
          { v: 1 / 4, col: SL[0], tex: T`\dfrac14`, start: sl[0] },
          { v: 1 / 8, col: SL[1], tex: T`\dfrac18`, at: 0.7, start: sl[1] },
          { v: 1 / 8, col: SL[2], tex: T`\dfrac18`, at: 0.78, start: sl[2] },
        ]}
      />
      <Eq x={900} y={300} start={sl[2] + 4} size={72} tex={T`\dfrac14+\dfrac18+\dfrac18=\dfrac12`} />
      <Tag x={900} y={520} start={sl[2] + 30} size={72} color={GREEN_D}>(4, 8, 8)</Tag>
    </>
  );
};

// ---------- Scene: bound-a ----------

const BoundA: SceneComponent = ({ scene: s }) => {
  const g = 0.15; // 54 degrees: each slice just under a third of the half
  const L = (i: number) => at(s, i, 0);
  const th = sq(s, 1, 'three');
  return (
    <>
      <Win to={L(1)}>
        <Pizza slices={[]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Pizza
          from={L(1)}
          slices={[
            { v: g, col: SL[0], start: th[0] },
            { v: g, col: SL[1], start: th[0] + 8 },
            { v: g, col: SL[2], start: th[0] + 16 },
            { v: 1 - 3 * g - 0.5, dash: true, red: true, start: wf(s, 1, 'third') + 20 },
          ]}
        />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Pizza from={L(2)} slices={[{ v: 1 / 6, col: SL[0], tex: T`\dfrac16`, start: wl(s, 2, 'one over six') }]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Pizza from={L(3)} slices={[{ v: 1 / 2, dash: true, red: true, tex: T`\dfrac12`, start: wf(s, 3, 'less') }]} />
      </Win>
      <Win from={L(4)}>
        <Pizza from={L(4)} slices={[]} />
      </Win>

      <Win to={L(1)}>
        <Eq x={900} y={170} start={wf(s, 0, 'smallest')} size={64} tex={T`a\le b\le c`} />
        <Eq x={900} y={290} start={wf(s, 0, 'slice')} size={64} tex={T`\dfrac1a\ge\dfrac1b\ge\dfrac1c`} />
        <Tag x={900} y={500} start={wf(s, 0, 'biggest')} size={52} color={C.violet}>1/a is the biggest slice</Tag>
      </Win>
      <Tag x={900} y={300} start={wf(s, 1, 'third')} size={52} w={900} color={C.red} out={L(2)}>each slice is under a third of the half: too small</Tag>
      <Win from={L(2)} to={L(4)}>
        <Eq x={820} y={140} start={wf(s, 2, 'third')} size={56} tex={T`\dfrac13\times\dfrac12=\dfrac16`} />
        <Eq x={820} y={330} start={wf(s, 2, 'so')} size={56} tex={T`\dfrac1a\ge\dfrac16`} />
        <Eq x={820} y={540} start={wf(s, 2, 'at most')} size={64} color={GREEN_D} tex={T`a\le6`} />
        <Eq x={1300} y={140} start={wf(s, 3, 'less')} size={56} tex={T`\dfrac1a<\dfrac12`} />
        <Tag x={1300} y={340} start={wf(s, 3, 'because')} size={48} w={560} color={C.red}>a slice of 1/2 leaves nothing for b and c</Tag>
        <Eq x={1300} y={540} start={wf(s, 3, 'too')} size={64} color={GREEN_D} tex={T`a>2`} />
      </Win>
      <Win from={L(4)}>
        {[3, 4, 5, 6].map((a, i) => (
          <Box key={a} x={900 + i * 240} y={300} w={215} h={120} start={wf(s, 4, ['three', 'four', 'five', 'six'][i])} border={SL[i % 3]} radius={24}>
            <span style={{ fontSize: 60, fontWeight: 900 }}>a = {a}</span>
          </Box>
        ))}
        <Tag x={900} y={470} start={wf(s, 4, 'four cases')} size={60} color={GREEN_D}>just four cases</Tag>
      </Win>
      <Board start={L(4)} fills={[1e9, 1e9, 1e9, 1e9]} />
    </>
  );
};

// ---------- Scene: a3 ----------

const A3: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i, 0);
  const rows: { b: number; slot: number; i: number; lab: string; ln?: number; res: string; rn?: number; ok: boolean; tex: string }[] = [
    { b: 7, slot: 0, i: 3, lab: 'seven', res: 'forty two', ok: true, tex: T`\dfrac16-\dfrac17=\dfrac1{42}` },
    { b: 8, slot: 1, i: 3, lab: 'eight', res: 'twenty four', ok: true, tex: T`\dfrac16-\dfrac18=\dfrac1{24}` },
    { b: 9, slot: 2, i: 4, lab: 'nine', res: 'eighteen', ok: true, tex: T`\dfrac16-\dfrac19=\dfrac1{18}` },
    { b: 10, slot: 3, i: 4, lab: 'ten', res: 'fifteen', ok: true, tex: T`\dfrac16-\dfrac1{10}=\dfrac1{15}` },
    { b: 11, slot: 4, i: 5, lab: 'eleven', res: 'sixty six', ok: false, tex: T`\dfrac16-\dfrac1{11}=\dfrac5{66}` },
    { b: 12, slot: 5, i: 4, lab: 'twelve', res: 'twelve', rn: 1, ok: true, tex: T`\dfrac16-\dfrac1{12}=\dfrac1{12}` },
  ];
  const tm = rows.map((r) => ({ eq: wf(s, r.i, r.lab, 0, -3, r.ln ?? 0), mark: wl(s, r.i, r.res, 12, r.rn ?? 0) }));
  const chipAt = [tm[0].mark, tm[1].mark, tm[2].mark, tm[3].mark, tm[5].mark];
  return (
    <>
      <Pizza
        slices={[
          { v: 1 / 3, col: SL[0], tex: T`\dfrac13`, start: wf(s, 0, 'three') },
          { v: 1 / 6, dash: true, tex: T`\dfrac16`, start: wf(s, 0, 'leaves') },
        ]}
      />
      <Win to={L(2)}>
        <Eq x={760} y={140} start={wf(s, 0, 'one over two')} size={64} tex={T`\dfrac12-\dfrac13=\dfrac16`} />
        <Tag x={760} y={325} start={wf(s, 0, 'two slices')} size={48} color={C.muted}>left for two slices</Tag>
        <Eq x={760} y={450} start={wf(s, 1, 'under')} size={56} out={wf(s, 1, 'at least')} tex={T`\dfrac1b<\dfrac16`} />
        <Eq x={760} y={450} start={wf(s, 1, 'at least')} size={56} tex={T`\dfrac1{12}\le\dfrac1b<\dfrac16`} />
        <Tag x={760} y={625} start={wf(s, 1, 'bigger')} size={48} color={C.muted}>the bigger of the two: at least half of 1/6</Tag>
      </Win>
      <Strip starts={[chipAt[0], chipAt[1], chipAt[2], chipAt[3], chipAt[4], 1e9, 1e9, 1e9, 1e9, 1e9]} />
      {rows.map((r, k) => (
        <Row key={r.b} i={r.slot} label={`b=${r.b}`} tex={r.tex} lab={wf(s, 2, 'runs')} eq={tm[k].eq} ok={r.ok} mark={tm[k].mark} />
      ))}
      <Board start={-100} fills={[wf(s, 5, 'five triples'), 1e9, 1e9, 1e9]} />
    </>
  );
};

// ---------- Scene: a456 ----------

const A456: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i, 0);
  const t5 = (i: number, lab: string, res: string, rn = 0, ln = 0) => ({ eq: wf(s, i, lab, 0, -3, ln), mark: wl(s, i, res, 12, rn) });
  const r4 = [
    t5(1, 'five', 'twenty'), t5(1, 'six', 'twelve'), t5(2, 'seven', 'twenty eight'), t5(1, 'eight', 'eight', 1),
  ];
  const r5 = [t5(5, 'five', 'ten'), t5(5, 'six', 'fifteen')];
  const six3 = sq(s, 6, 'six six six', 'at most six');
  const chipAt = [-100, -100, -100, -100, -100, r4[0].mark, r4[1].mark, r4[3].mark, r5[0].mark, six3[2] + 6];
  return (
    <>
      {/* a = 4 */}
      <Pizza to={L(3)} slices={[{ v: 1 / 4, col: SL[0], tex: T`\dfrac14`, start: wf(s, 0, 'four') }, { v: 1 / 4, dash: true, tex: T`\dfrac14`, start: wf(s, 0, 'leaves') }]} />
      <Win to={L(1)}>
        <Eq x={760} y={270} start={wf(s, 0, 'leaves')} size={56} tex={T`\dfrac12-\dfrac14=\dfrac14`} />
        <Eq x={760} y={450} start={wf(s, 0, 'so')} size={56} tex={T`\dfrac18\le\dfrac1b<\dfrac14`} />
        <Eq x={760} y={650} start={wf(s, 0, 'more')} size={64} tex={T`4<b\le8`} />
      </Win>
      <Win from={L(1)} to={L(3)}>
        {[5, 6, 7, 8].map((b, k) => (
          <Row key={b} i={k} label={`b=${b}`} tex={[T`\dfrac14-\dfrac15=\dfrac1{20}`, T`\dfrac14-\dfrac16=\dfrac1{12}`, T`\dfrac14-\dfrac17=\dfrac3{28}`, T`\dfrac14-\dfrac18=\dfrac18`][k]} lab={L(1)} eq={r4[k].eq} ok={k !== 2} mark={r4[k].mark} />
        ))}
      </Win>
      {/* a = 5 */}
      <Pizza from={L(3)} to={L(6)} slices={[{ v: 1 / 5, col: SL[0], tex: T`\dfrac15`, start: wf(s, 3, 'five') }, { v: 3 / 10, dash: true, tex: T`\dfrac3{10}`, start: wf(s, 3, 'leaves') }]} />
      <Win from={L(3)} to={L(5)}>
        <Eq x={760} y={262} start={wf(s, 3, 'leaves')} size={56} tex={T`\dfrac12-\dfrac15=\dfrac3{10}`} />
        <Eq x={760} y={438} start={wf(s, 3, 'half')} size={56} tex={T`\dfrac1b\ge\dfrac12\times\dfrac3{10}=\dfrac3{20}`} />
        <Eq x={760} y={614} start={wf(s, 4, 'at most')} size={56} tex={T`b\le\dfrac{20}3=6\dfrac23`} />
        <Eq x={1360} y={610} start={wf(s, 4, 'smaller')} size={64} tex={T`b\ge a=5`} />
        <Eq x={1360} y={715} start={wf(s, 4, 'five or six')} size={72} color={GREEN_D} tex={T`b=5,\,6`} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        {[5, 6].map((b, k) => (
          <Row key={b} i={k} label={`b=${b}`} tex={[T`\dfrac3{10}-\dfrac15=\dfrac1{10}`, T`\dfrac3{10}-\dfrac16=\dfrac2{15}`][k]} lab={L(5)} eq={r5[k].eq} ok={k === 0} mark={r5[k].mark} />
        ))}
      </Win>
      {/* a = 6 */}
      <Pizza from={L(6)} slices={[0, 1, 2].map((k) => ({ v: 1 / 6, col: SL[k], tex: T`\dfrac16`, start: six3[k] }))} />
      <Win from={L(6)}>
        <Eq x={760} y={262} start={wf(s, 6, 'leaves')} size={56} tex={T`\dfrac12-\dfrac16=\dfrac13`} />
        <Eq x={760} y={438} start={wf(s, 6, 'at least')} size={56} tex={T`\dfrac1b\ge\dfrac16`} />
        <Eq x={760} y={620} start={wf(s, 6, 'at most')} size={64} tex={T`6\le b\le6`} />
        <Tag x={760} y={725} start={six3[2]} size={72} color={GREEN_D}>(6, 6, 6)</Tag>
      </Win>
      <Strip starts={chipAt} />
      <Board start={-100} fills={[-100, wf(s, 2, 'three more'), wl(s, 5, "doesn't"), six3[2] + 6]} />
    </>
  );
};

// ---------- Scene: total ----------

const Total: SceneComponent = ({ scene: s }) => {
  const sm = sq(s, 0, 'five three one one');
  const ten = wf(s, 0, 'ten');
  return (
    <>
      <Strip starts={SOLS.map(() => -100)} x={60} y={130} pitch={355} rowH={96} size={52} />
      {[['a = 3', '5'], ['a = 4', '3'], ['a = 5', '1'], ['a = 6', '1']].map(([l, n], i) => (
        <Box key={l} x={110 + i * 330} y={370} w={290} h={150} start={sm[i] - 4} border={SL[i % 3]} radius={26}>
          <div style={{ textAlign: 'center', lineHeight: 1.05 }}>
            <div style={{ fontSize: 48, color: C.muted }}>{l}</div>
            <div style={{ fontSize: 80, color: GREEN_D }}>{n}</div>
          </div>
        </Box>
      ))}
      <Eq x={170} y={590} start={sm[0]} size={100} tex="5" />
      <Eq x={230} y={590} start={sm[1]} size={100} tex="{}+3" />
      <Eq x={438} y={590} start={sm[2]} size={100} tex="{}+1" />
      <Eq x={647} y={590} start={sm[3]} size={100} tex="{}+1" />
      <Eq x={855} y={590} start={sm[3] + 8} size={100} tex="{}=" />
      <Eq x={1020} y={590} start={ten} size={100} color={GREEN_D} tex="10" />
      <Answer x={1560} y={640} value="C" start={lineEnd(s, 0)} chime={CHIME} />
    </>
  );
};

// ---------- Scene: trick ----------

const Trick: SceneComponent = ({ scene: s }) => (
  <>
    <Tag x={640} y={185} start={wf(s, 0, 'when')} size={56} color={C.violet}>a = 3</Tag>
    <Eq x={110} y={140} start={wf(s, 0, 'one over b')} size={64} tex={T`\dfrac1b+\dfrac1c=\dfrac16`} />
    <Tag x={820} y={190} start={wf(s, 0, 'one over b')} size={48} color={C.muted}>the other two slices</Tag>
    <Tag x={640} y={347} start={wf(s, 1, 'multiply')} size={52} color={C.muted}>× 6bc</Tag>
    <Eq x={110} y={340} start={wl(s, 1, 'vanish')} size={64} tex={T`6c+6b=bc`} />
    <Eq x={110} y={450} start={wf(s, 2, 'move')} size={64} tex={T`bc-6b-6c=0`} />
    <Eq x={110} y={560} start={wf(s, 2, 'add')} size={64} tex={T`bc-6b-6c+36=36`} />
    <Box x={110} y={690} w={900} h={125} start={wf(s, 3, 'b minus')} border={C.green} radius={26}>
      <Tex tex={T`(b-6)(c-6)=36`} size={72} color={GREEN_D} />
    </Box>
    <Tag x={1100} y={600} start={wf(s, 4, 'because')} size={48} color={C.muted}>each slice is under 1/6</Tag>
    <Eq x={1100} y={675} start={wf(s, 4, 'more')} size={64} tex={T`b>6,\;c>6`} />
    <Tag x={1100} y={765} start={wf(s, 4, 'positive')} size={48} color={GREEN_D}>both factors positive</Tag>
  </>
);

// ---------- Scene: trick-pairs ----------

const TrickPairs: SceneComponent = ({ scene: s }) => {
  const P: [number, number][] = [[1, 36], [2, 18], [3, 12], [4, 9], [6, 6]];
  const Q: [number, number][] = [[7, 42], [8, 24], [9, 18], [10, 15], [12, 12]];
  const p0 = sq(s, 0, 'one two three four six', 'pairs of thirty six');
  const p1 = sq(s, 1, 'seven eight nine ten twelve', 'each');
  const L = (i: number) => at(s, i, 0);
  return (
    <>
      <Tag x={110} y={130} start={L(0)} size={48} color={C.muted}>(b−6)(c−6) = 36</Tag>
      {P.map(([p, q], i) => (
        <div key={i}>
          <Tag x={110} y={215 + i * 88} start={p0[i]} size={52}>{`${p} × ${q}`}</Tag>
          <Tag x={430} y={215 + i * 88} start={p1[i] - 4} size={52} color={C.primary}>+6 →</Tag>
          <Tag x={640} y={215 + i * 88} start={p1[i]} size={52} color={GREEN_D}>{`(${Q[i][0]}, ${Q[i][1]})`}</Tag>
        </div>
      ))}
      <Tag x={110} y={768} start={wf(s, 2, 'same')} size={48} color={GREEN_D}>leftover 1/n: use the factor trick</Tag>
      <Tag x={880} y={118} start={wf(s, 2, 'when')} size={48} color={C.muted}>a = 4</Tag>
      <Eq x={880} y={188} start={wf(s, 2, 'factor')} size={56} tex={T`\dfrac1b+\dfrac1c=\dfrac14\to(b-4)(c-4)=16`} />
      <Tag x={880} y={350} start={wf(s, 2, 'three more')} size={48} color={C.primary}>+4 →</Tag>
      <Tag x={1020} y={350} start={wf(s, 2, 'three more')} size={48} color={GREEN_D}>(5, 20)   (6, 12)   (8, 8)</Tag>
      <Win from={L(3)} to={L(5)}>
        <Tag x={880} y={460} start={wf(s, 3, 'when')} size={48} color={C.muted}>a = 6</Tag>
        <Eq x={880} y={530} start={wf(s, 3, 'factor')} size={56} tex={T`\dfrac1b+\dfrac1c=\dfrac13\to(b-3)(c-3)=9`} />
        <Tag x={880} y={695} start={wf(s, 3, 'four')} size={48} color={C.primary}>+3 →</Tag>
        <Tag x={1020} y={695} start={wf(s, 3, 'four')} size={48} color={C.red} strike={wf(s, 4, 'less')}>(4, 12)</Tag>
        <Tag x={1200} y={695} start={wf(s, 4, 'less')} size={48} color={C.red}>b = 4 &lt; a = 6</Tag>
        <Tag x={1600} y={695} start={wf(s, 3, 'six and six')} size={48} color={GREEN_D}>(6, 6)</Tag>
      </Win>
      <Win from={L(5)}>
        <Tag x={880} y={460} start={wf(s, 5, 'when')} size={48} color={C.muted}>a = 5</Tag>
        <Eq x={880} y={530} start={wf(s, 5, 'three over ten')} size={56} tex={T`\dfrac1b+\dfrac1c=\dfrac3{10}`} />
        <Tag x={880} y={695} start={wf(s, 5, 'test')} size={48} color={C.amber}>not 1/n: test by hand</Tag>
        <Tag x={1480} y={695} start={wf(s, 5, 'five and ten')} size={48} color={GREEN_D}>(5, 10)</Tag>
      </Win>
    </>
  );
};

// ---------- Scene: traps ----------

const Traps: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i, 0);
  const cards: { letter: string; v: string; tex: string; note: string; l: number; y: number }[] = [
    { letter: 'B', v: '9', tex: T`10-1=9`, note: 'missed (6,6,6)', l: 0, y: 280 },
    { letter: 'A', v: '8', tex: T`5+3=8`, note: 'stopped after a = 4', l: 1, y: 410 },
  ];
  const sw = sq(s, 3, 'five four twenty six four twelve');
  const tries: number[][] = [[6, 7, 8, 9, 10, 11, 12], [4, 5, 6, 7, 8], [5, 6], [6]];
  const cross = (a: number, b: number) =>
    (a === 3 && b === 6) || (a === 4 && b === 4) ? 'red' : (a === 3 && b === 11) || (a === 4 && b === 7) || (a === 5 && b === 6) ? 'amber' : '';
  const f = useCurrentFrame();
  const glow = [wf(s, 4, 'six after'), wf(s, 4, 'four after')];
  const nothing = wf(s, 5, 'nothing');
  const unit = wf(s, 5, 'unit');
  return (
    <>
      <Strip
        starts={SOLS.map(() => -100)}
        x={60} y={128} pitch={355} rowH={72} size={48}
        faded={[{ idx: [9], from: wf(s, 0, 'missed'), to: L(1) }, { idx: [8, 9], from: wf(s, 1, 'stopped'), to: L(2) }]}
      />
      <Win to={L(4)}>
        {cards.map((c) => (
          <Box key={c.letter} x={60} y={c.y} w={1800} h={110} start={wf(s, c.l, c.l === 0 ? 'nine' : 'eight')} border={C.red} bg="#fff5f5" radius={28}>
            <div style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '0 36px', gap: 28, boxSizing: 'border-box' }}>
              <span style={{ fontSize: 56, color: C.red, width: 190 }}>{c.letter}: {c.v}</span>
              <Tex tex={c.tex} size={58} />
              <span style={{ fontSize: 50, color: C.ink, marginLeft: 20 }}>{c.note}</span>
            </div>
          </Box>
        ))}
        <Box x={60} y={540} w={1800} h={250} start={wf(s, 2, 'twelve')} border={C.red} bg="#fff5f5" radius={28}>
          <div style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '0 36px', gap: 28, boxSizing: 'border-box' }}>
            <div style={{ width: 760 }}>
              <div style={{ fontSize: 56, color: C.red }}>D: 12</div>
              <div style={{ margin: '4px 0' }}><Tex tex={T`5+3+2+2=12`} size={58} /></div>
              <div style={{ fontSize: 48, color: C.ink }}>b smaller than a</div>
            </div>
          </div>
        </Box>
        {[['(5,4,20)', '(4,5,20)', 0], ['(6,4,12)', '(4,6,12)', 1]].map(([bad, good, k]) => (
          <div key={bad as string}>
            <Tag x={900} y={565 + (k as number) * 100} start={sw[(k as number) * 3 + 2]} size={52} color={C.red} strike={wf(s, 3, 'old')}>{bad as string}</Tag>
            <Tag x={1220} y={565 + (k as number) * 100} start={wf(s, 3, 'old', 0, 20)} size={52} color={GREEN_D}>= {good as string}</Tag>
          </div>
        ))}
      </Win>
      <Win from={L(4)}>
        {tries.map((bs, ai) => {
          const a = ai + 3;
          return (
            <div key={a}>
              <Tag x={60} y={290 + ai * 105} start={wf(s, 4, 'every') + ai * 6} size={52} color={SL[ai % 3]}>a = {a}</Tag>
              {bs.map((b, bi) => {
                const kind = cross(a, b);
                const t = kind === 'red' ? nothing : kind === 'amber' ? unit : 1e9;
                const x = f >= t;
                const g = (a === 3 && b === 6 && f >= glow[0] && f < glow[0] + 50) || (a === 4 && b === 4 && f >= glow[1] && f < glow[1] + 50);
                const col = x ? (kind === 'red' ? C.red : C.amber) : g ? C.violet : C.line;
                return (
                  <Box key={b} x={290 + bi * 112} y={285 + ai * 105} w={100} h={84} start={wf(s, 4, 'every') + ai * 6 + bi * 2} border={col} radius={16} bg={x ? (kind === 'red' ? '#fff5f5' : '#fff8e8') : C.card}>
                    <span style={{ fontSize: 48, fontWeight: 900, textDecoration: x ? 'line-through' : 'none', color: x ? col : C.ink }}>{b}</span>
                  </Box>
                );
              })}
              <Tag x={290 + bs.length * 112 + 20} y={290 + ai * 105} start={wf(s, 4, 'every') + 40 + ai * 6} size={56} color={C.muted}>({bs.length})</Tag>
            </div>
          );
        })}
        <Eq x={60} y={720} start={lineEnd(s, 4) - 6} size={72} tex={T`7+5+2+1=15`} />
        <Tag x={1080} y={490} start={nothing} size={48} color={C.red}>(3,6) (4,4): nothing left for c</Tag>
        <Tag x={1080} y={595} start={unit} size={48} color={C.amber}>(3,11) (4,7) (5,6): not 1/n</Tag>
        <Eq x={900} y={720} start={wf(s, 5, 'five of')} size={72} color={GREEN_D} tex={T`15-5=10`} />
      </Win>
    </>
  );
};

// ---------- Scenes: variant ----------

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <VariantCard start={wf(s, 0, 'one over')} />
    <Pizza cx={470} cy={697} r={138} ls={48} full slices={[{ v: 2 / 3, dash: true, at: 0.44, tex: T`\dfrac23`, start: wf(s, 0, 'two over three') }]} />
    <Eq x={900} y={660} start={wf(s, 1, 'how')} size={80} tex={T`a\le b\le c`} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-100} x={60} y={135} w={1330} size={52} eqSize={60} />
    <Pizza cx={330} cy={700} r={138} ls={48} full slices={[{ v: 2 / 3, dash: true, at: 0.44, tex: T`\dfrac23` }]} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ---------- Scene: variant-answer ----------

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const pairs2: [number, number][] = [[7, 42], [8, 24], [9, 18], [10, 15], [12, 12]];
  const pc = (x: number, y: number, st: number, txt: string, col: string) => (
    <Box key={txt + x} x={x} y={y} w={195} h={76} start={st} border={col} radius={18}>
      <span style={{ fontSize: 48, fontWeight: 900 }}>{txt}</span>
    </Box>
  );
  const l2 = wf(s, 2, 'list');
  return (
    <>
      <Win to={at(s, 2, 0)}>
        <Eq x={60} y={150} start={wf(s, 0, 'third')} size={56} tex={T`\dfrac1a\ge\dfrac13\cdot\dfrac23=\dfrac29`} />
        <Eq x={770} y={150} start={wf(s, 0, 'so')} size={56} tex={T`a\le\dfrac92\;\Rightarrow\;a\le4`} />
        <Eq x={1370} y={150} start={wf(s, 1, 'one is')} size={56} color={C.red} tex={T`a=1:\;1>\dfrac23`} />
        <Mk kind="no" x={1840} y={225} start={wf(s, 1, 'too')} size={56} />
        <Eq x={60} y={380} start={wf(s, 1, 'two three')} size={72} color={GREEN_D} tex={T`a=2,\,3,\,4`} />
      </Win>
      <Win from={at(s, 2, 0)} to={at(s, 5, 0)}>
        <Eq x={60} y={180} start={-100} size={72} color={GREEN_D} tex={T`a=2,\,3,\,4`} />
      </Win>
      <Eq x={60} y={320} start={wf(s, 2, 'leaves')} size={56} tex={T`a=2:\;\dfrac23-\dfrac12=\dfrac16`} />
      {pairs2.map(([b, c], i) => pc(790 + i * 205, 354, l2 + i * 5, `(${b},${c})`, SL[0]))}
      <Eq x={60} y={495} start={wf(s, 3, 'leaves')} size={56} tex={T`a=3:\;\dfrac23-\dfrac13=\dfrac13`} />
      {[[4, 12], [6, 6]].map(([b, c], i) => pc(790 + i * 205, 529, wf(s, 3, i === 0 ? 'four' : 'six'), `(${b},${c})`, SL[1]))}
      <Eq x={60} y={670} start={wf(s, 4, 'leaves')} size={56} tex={T`a=4:\;\dfrac23-\dfrac14=\dfrac5{12}`} />
      <Eq x={790} y={670} start={wf(s, 4, 'two fifths')} size={56} out={wf(s, 4, 'b is four')} tex={T`\dfrac15+\dfrac15=\dfrac25<\dfrac5{12}\;\Rightarrow\;b<5`} />
      <Eq x={790} y={670} start={wf(s, 4, 'b is four')} size={56} tex={T`\dfrac5{12}-\dfrac14=\dfrac16`} />
      {pc(1330, 704, wf(s, 4, 'six'), '(4,6)', SL[2])}
      <Win from={at(s, 5, 0)}>
        <Eq x={300} y={150} start={wf(s, 5, 'five')} size={100} tex={T`5+2+1`} color={GREEN_D} />
        <Eq x={778} y={150} start={wl(s, 5, 'eight', -4)} size={100} tex={T`{}=8`} color={GREEN_D} />
        <Answer x={1700} y={640} value="8" start={lineEnd(s, 5)} chime={CHIME} />
      </Win>
    </>
  );
};

// ---------- Scene: recap ----------

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tag x={110} y={150} start={wf(s, 0, 'smallest')} size={72} color={GREEN_D}>smallest number = biggest slice</Tag>
      <Pizza cx={470} cy={550} slices={[{ v: 1 / 4, col: SL[0], tex: T`\dfrac14`, start: wf(s, 0, 'biggest') }, { v: 1 / 8, col: SL[1], tex: T`\dfrac18`, at: 0.7, start: wf(s, 0, 'biggest') + 10 }, { v: 1 / 8, col: SL[2], tex: T`\dfrac18`, at: 0.78, start: wf(s, 0, 'biggest') + 20 }]} />
      <Box x={880} y={350} w={900} h={360} start={at(s, 1, 0.1)} border={C.primary} radius={32}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding: '0 40px' }}>
          <div style={{ fontSize: 52, fontWeight: 900, color: C.primary }}>Pin down the smallest</div>
          <div style={{ fontSize: 48, opacity: ease(f, wf(s, 1, 'next'), 10) }}>Then the next one, case by case</div>
          <div style={{ fontSize: 48, opacity: ease(f, wf(s, 1, 'count'), 10) }}>Count each set once</div>
        </div>
      </Box>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: NameScene,
  asked: Asked,
  try1: PauseScene(5),
  'bound-a': BoundA,
  a3: A3,
  a456: A456,
  total: Total,
  trick: Trick,
  'trick-pairs': TrickPairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-28-three-slices-half-a-pizza-thumb`): half a pizza cut into three true-size slices, the other half grey. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Find', 'Every', <span key="n" style={{ color: C.red }}>Slice</span>]}>
    <div style={{ position: 'relative', width: '100%', height: '100%', background: C.card, borderRadius: 36, boxShadow: '0 8px 28px rgba(30,40,80,0.07)' }}>
      <Pizza
        cx={300} cy={245} r={220} ls={48} lo={64}
        slices={[
          { v: 1 / 3, col: SL[0], tex: T`\dfrac{1}{?}` },
          { v: 1 / 7, col: SL[1], tex: T`\dfrac{1}{?}`, at: 0.74 },
          { v: 1 / 42, col: SL[2], tex: T`\dfrac{1}{?}`, out: true },
        ]}
      />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 487, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={T`\dfrac1a+\dfrac1b+\dfrac1c=\dfrac12`} size={56} />
      </div>
    </div>
  </ThumbFrame>
);
