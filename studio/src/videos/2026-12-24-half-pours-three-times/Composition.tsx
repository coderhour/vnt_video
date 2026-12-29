import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-pours-three-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const SHADOW = '0 6px 20px rgba(30,40,80,0.10)';
type Liquid = 'J' | 'W';
const COL: Record<Liquid, string> = { J: C.amber, W: '#74bdf5' };
const NAME: Record<Liquid, string> = { J: 'juice', W: 'water' };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (its nth occurrence); a phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- primitives ----------
/** Shown from `start` to `end`; `cut` = no fade-out, for things that are replaced by the next one. */
const Show: React.FC<{ x: number; y: number; start: number; end?: number; cut?: boolean; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, cut = false, center = false, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = start <= 0 ? 1 : ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: p * (cut ? 1 : 1 - ease(f, end - 8, 8)), transform: `translateX(${center ? '-50%' : '0px'}) translateY(${(1 - p) * 16}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Pieces on one line, each fading in when it is spoken. */
const Bits: React.FC<{ x: number; y: number; size?: number; end?: number; bits: [React.ReactNode, number, string?][] }> = ({ x, y, size = 60, end, bits }) => {
  const f = useCurrentFrame();
  return (
    <Show x={x} y={y} start={bits[0][1]} end={end} style={{ display: 'flex', gap: size * 0.26, alignItems: 'center', fontSize: size, fontWeight: 900 }}>
      {bits.map(([b, s, c], i) => <span key={i} style={{ opacity: ease(f, s, 8), color: c ?? C.ink }}>{b}</span>)}
    </Show>
  );
};

const Badge: React.FC<{ x: number; y: number; tex: string; start: number; chime: number; size?: number; h?: number; w?: number }> = ({ x, y, tex, start, chime, size = 84, h = 240, w = h }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: y, height: h, width: w, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, borderRadius: h / 2, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>{children}</svg>
);

/** Open glass, room for 12 parts of height h. */
const ROOM = 12;
const Shell: React.FC<{ cx: number; base: number; w: number; h: number }> = ({ cx, base, w, h }) => (
  <path d={`M ${cx - w / 2 - 6} ${base - ROOM * h - 8} V ${base + 6} H ${cx + w / 2 + 6} V ${base - ROOM * h - 8}`} stroke={C.ink} strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
);
/** One arrow A→B (dir 1) or B→A (dir -1). */
const Arrow: React.FC<{ x1: number; x2: number; y: number; dir: number; color: string; o?: number }> = ({ x1, x2, y, dir, color, o = 1 }) => {
  const [a, b] = dir > 0 ? [x1, x2] : [x2, x1];
  return (
    <g opacity={o}>
      <line x1={a} y1={y} x2={b - dir * 20} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />
      <polygon points={`${b},${y} ${b - dir * 32},${y - 21} ${b - dir * 32},${y + 21}`} fill={color} />
    </g>
  );
};

// ---------- figure before the pause: the START only, never a state after a pour ----------
const FH = 21; // height of 1/12 of the glass; full cup = 8 of them
const FW = 150;
const FA = 180;
const FB = 670;
const FBASE = 712;
const Fig: React.FC<{ b?: number; shown?: number[]; on?: number[]; amounts?: [string, number][]; q?: number; h?: number }> = ({ b = 8, shown = [0, 0, 0], on = [0, 0, 0], amounts = [], q = 0, h = FH }) => {
  const f = useCurrentFrame();
  const top = FBASE - ROOM * h;
  return (
    <>
      <Svg>
        {([[FA, 8, COL.J], [FB, b, COL.W]] as const).map(([cx, n, c]) => (
          <g key={cx}>
            <rect x={cx - FW / 2} y={top} width={FW} height={ROOM * h} fill="#fff" />
            <rect x={cx - FW / 2} y={FBASE - n * h} width={FW} height={n * h} fill={c} />
            <Shell cx={cx} base={FBASE} w={FW} h={h} />
          </g>
        ))}
        {[1, -1, 1].map((dir, i) => {
          const y = top + h * (1.9 + 4.2 * i);
          const lit = ease(f, on[i], 10);
          return (
            <g key={i} opacity={shown[i] <= 0 ? 1 : ease(f, shown[i], 8)}>
              <circle cx={308} cy={y} r={32} fill={lit > 0.5 ? VIO : '#a9afbf'} />
              <text x={308} y={y + 17} fontSize={48} fontWeight={900} textAnchor="middle" fill="#fff">{i + 1}</text>
              <text x={352} y={y + 16} fontSize={48} fontWeight={800} fill={C.ink} opacity={lit}>half</text>
              <Arrow x1={lit > 0 ? 454 : 360} x2={574} y={y} dir={dir} color={lit > 0.5 ? VIO : '#a9afbf'} />
            </g>
          );
        })}
        {f >= q && <text x={FB} y={top + 3.4 * h} fontSize={3.8 * h} fontWeight={900} textAnchor="middle" fill={VIO}>?</text>}
      </Svg>
      <Show x={FA} y={719} start={0} center style={{ fontSize: 48 }}>Glass A</Show><Show x={FB} y={719} start={0} center style={{ fontSize: 48 }}>Glass B</Show>
      {amounts.map(([t, s], i) => <Show key={i} x={i ? FB : FA} y={772} start={s} center style={{ fontSize: 48, fontWeight: 900 }}>{t}</Show>)}
    </>
  );
};

// ---------- question card + choices ----------
const Q1 = [
  'Glass A has 1 cup of juice and Glass B has 1 cup of water. ',
  'Half of Glass A is poured into Glass B and stirred. ',
  'Then half of Glass B is poured into Glass A and stirred. ',
  'Then half of Glass A is poured into Glass B again. ',
  'What fraction of the drink in Glass B is juice?',
];
const Q2 = [
  'Glass A has 8 ounces of juice, and Glass B has 4 ounces of water. ',
  'Do the same three pours: half of A into B, half of B into A, then half of A into B. ',
  'Stir each time. ',
  'What fraction of the drink in Glass B is juice?',
];
/** `show` = when a sentence appears, `hl` = when it is read out. */
const QCard: React.FC<{ text: string[]; show?: number[]; hl?: [number, number][]; h?: number }> = ({ text, show, hl, h: H = 304 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 40, top: 118, width: 1840, height: H, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: SHADOW, padding: '20px 36px', fontSize: 50, fontWeight: 700, lineHeight: 1.31 }}>
      {text.map((t, i) => {
        const h = hl?.[i];
        return (
          <span key={i} style={{ opacity: show ? ease(f, show[i], 10) : 1, borderRadius: 8, background: `rgba(123,97,255,${h ? 0.2 * ease(f, h[0], 8) * (1 - ease(f, h[1] - 6, 6)) : 0})`, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{t}</span>
        );
      })}
    </div>
  );
};

const CH = [T`\dfrac{3}{8}`, T`\dfrac{5}{12}`, T`\dfrac{5}{11}`, T`\dfrac{1}{2}`, T`\dfrac{6}{11}`];
type ChipState = 'on' | 'bad' | 'struck' | 'good' | undefined;
/** A–E; 3 + 2 beside the figure, or one row. */
const Chips: React.FC<{ x: number; y: number; row?: boolean; state?: (i: number, f: number) => ChipState }> = ({ x, y, row = false, state }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const st = state?.(i, f);
        const col = st === 'good' ? OK : st === 'bad' || st === 'struck' ? RED : st === 'on' ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: x + (row ? i * 214 : (i % 3) * 196), top: y + (row ? 0 : Math.floor(i / 3) * 180), width: row ? 196 : 180, height: 168, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, borderRadius: 24, background: '#fff', border: `6px solid ${st === 'struck' ? 'transparent' : col}`, boxShadow: SHADOW, opacity: st === 'struck' ? 0.5 : 1 }}>
            <span style={{ fontSize: 48, fontWeight: 800, color: st === 'good' ? OK : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
            {(st === 'bad' || st === 'struck') && <div style={{ position: 'absolute', left: 6, right: 6, top: 74, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-24deg)' }} />}
            {st === 'good' && (
              <svg width={56} height={56} viewBox="0 0 54 54" style={{ position: 'absolute', right: -16, top: -20 }}>
                <circle cx={27} cy={27} r={27} fill={OK} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- the two glasses as stacks of equal parts ----------
type G = 'A' | 'B';
type Step = { t: number; pour: G } | { t: number; stir: G; to: string };
type Geo = { ax: number; bx: number; base: number; w: number; h: number };
const BIG: Geo = { ax: 620, bx: 1300, base: 770, w: 200, h: 44 };
const FLY = 36;
type Key = { t: number; d: number; fly: boolean; g0: G; s0: number; g: G; s: number };

/** Runs the steps on two stacks (strings, bottom → top) and returns the moves of every part. A pour takes the top half, top part first. */
const plan = (a: string, b: string, steps: Step[]) => {
  const cells = [...a, ...b].map((c) => ({ c: c as Liquid, keys: [] as Key[] }));
  const st: Record<G, number[]> = { A: range(a.length), B: range(b.length).map((i) => a.length + i) };
  const home = [...a].map((_, i) => ({ g: 'A' as G, s: i })).concat([...b].map((_, i) => ({ g: 'B' as G, s: i })));
  for (const step of steps) {
    if ('pour' in step) {
      const g = step.pour, to: G = g === 'A' ? 'B' : 'A';
      const n = st[g].length / 2;
      if (!Number.isInteger(n)) throw new Error(`cannot halve ${st[g].length} parts`);
      st[g].splice(n).reverse().forEach((id, k) => {
        cells[id].keys.push({ t: step.t + 3 * k, d: FLY, fly: true, g0: g, s0: 2 * n - 1 - k, g: to, s: st[to].length });
        st[to].push(id);
      });
    } else {
      const old = st[step.stir];
      const left = [...old];
      const next = [...step.to].map((c) => {
        const k = left.findIndex((id) => cells[id].c === c);
        if (k < 0) throw new Error(`stir changes the parts: ${step.to}`);
        return left.splice(k, 1)[0];
      });
      if (left.length) throw new Error(`stir loses parts: ${step.to}`);
      next.forEach((id, s) => cells[id].keys.push({ t: step.t, d: 24, fly: false, g0: step.stir, s0: old.indexOf(id), g: step.stir, s }));
      st[step.stir] = next;
    }
  }
  return { cells, home };
};

type Half = { g: G; n: number; from: number; to: number };
const Stage: React.FC<{ geo?: Geo; a: string; b: string; steps?: Step[]; halves?: Half[]; cup?: boolean; names?: boolean; cut?: number }> = ({ geo = BIG, a, b, steps = [], halves = [], cup = false, names = true, cut }) => {
  const f = useCurrentFrame();
  const { ax, bx, base, w, h } = geo;
  const X = (g: G) => (g === 'A' ? ax : bx);
  const Y = (s: number) => base - (s + 1) * h;
  const lane = base - ROOM * h - h - 18;
  const { cells, home } = plan(a, b, steps);
  return (
    <>
      <Svg>
        {[ax, bx].map((cx) => <rect key={cx} x={cx - w / 2} y={base - ROOM * h} width={w} height={ROOM * h} fill="#fff" />)}
        {cup && [ax, bx].map((cx) => <line key={cx} x1={cx - w / 2 - 26} x2={cx + w / 2 + 26} y1={base - 8 * h} y2={base - 8 * h} stroke={C.ink} strokeWidth={5} strokeDasharray="12 9" />)}
        {cells.map(({ c, keys }, id) => {
          const key = [...keys].reverse().find((k) => f >= k.t);
          let x = X(home[id].g), y = Y(home[id].s), sx = 1;
          if (key) {
            const p = Math.min(1, (f - key.t) / key.d);
            const [x0, x1, y0, y1] = [X(key.g0), X(key.g), Y(key.s0), Y(key.s)];
            if (key.fly) {
              x = x0 + (x1 - x0) * ease(p, 0.3, 0.4);
              y = p < 0.5 ? y0 + (lane - y0) * ease(p, 0, 0.3) : lane + (y1 - lane) * ease(p, 0.7, 0.3);
            } else {
              const sw = Math.sin(Math.PI * p);
              sx = 1 - 0.5 * sw;
              x = x0 + (id % 2 ? 1 : -1) * (w / 4) * sw;
              y = y0 + (y1 - y0) * ease(p, 0, 1);
            }
          }
          const gap = cut === undefined ? 2 : 2 * ease(f, cut + 3 * home[id].s, 8);
          return <rect key={id} x={x - (w * sx) / 2 + gap} y={y + gap} width={w * sx - 2 * gap} height={h - 2 * gap + (gap ? 0 : 0.5)} rx={3 * gap} fill={COL[c]} />;
        })}
        {[ax, bx].map((cx) => <Shell key={cx} cx={cx} base={base} w={w} h={h} />)}
        {halves.map(({ g, n, from, to }, i) => f >= from && f < to && (
          <rect key={i} x={X(g) - w / 2 - 14} y={base - 2 * n * h - 4} width={w + 28} height={n * h + 4} rx={12} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, from, 8)} />
        ))}
      </Svg>
      {cup && <Show x={(ax + bx) / 2} y={base - 8 * h - 32} start={0} center style={{ fontSize: 48, color: C.muted }}>← 1 cup →</Show>}
      {names && <><Show x={ax} y={base + 14} start={0} center style={{ fontSize: 48 }}>Glass A</Show><Show x={bx} y={base + 14} start={0} center style={{ fontSize: 48 }}>Glass B</Show></>}
    </>
  );
};

type Vals = [string, number][];
/** "juice 4 − 2": the working when the parts move, the result when it is spoken. */
const Count: React.FC<{ x: number; y: number; c: Liquid; vals: Vals }> = ({ x, y, c, vals }) => {
  const f = useCurrentFrame();
  const cur = [...vals].reverse().find(([, s]) => f >= s);
  if (!cur) return null;
  const p = cur[1] <= 0 ? 1 : Math.min(1.08, pop(f, cur[1]));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontWeight: 900 }}>
      <div style={{ width: 44, height: 44, borderRadius: 8, background: COL[c] }} />
      <div style={{ fontSize: 50, width: 152 }}>{NAME[c]}</div>
      <div style={{ fontSize: 66, transform: `scale(${0.8 + 0.2 * p})`, transformOrigin: '0 50%' }}>{cur[0]}</div>
    </div>
  );
};
const Counts: React.FC<{ aj: Vals; aw: Vals; bj: Vals; bw: Vals }> = ({ aj, aw, bj, bw }) => (
  <><Count x={60} y={470} c="J" vals={aj} /><Count x={60} y={580} c="W" vals={aw} /><Count x={1450} y={470} c="J" vals={bj} /><Count x={1450} y={580} c="W" vals={bw} /></>
);

/** "Pour n, half →" between the glasses, each cut straight to the next. */
const PourTags: React.FC<{ starts: number[]; end?: number }> = ({ starts, end = INF }) => {
  const f = useCurrentFrame();
  const n = starts.filter((s) => f >= s).length;
  if (!n || f >= end) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 490, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, starts[0], 8) }}>Pour {n}: half</div>
      <Svg><Arrow x1={800} x2={1120} y={620} dir={n === 2 ? -1 : 1} color={VIO} o={ease(f, starts[0], 8)} /></Svg>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: '0 0', transform: 'translate(195px, -670px) scale(1.8)' }}>
    <Fig on={[INF, INF, INF]} shown={[0, 9, 18].map((d) => wf(scene, 0, 'three') + d)} q={wf(scene, 0, "what's")} />
  </div>
);

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const f = useCurrentFrame();
  const ws = [wf(scene, 6, 'three'), wf(scene, 6, 'five'), wf(scene, 6, 'five', 1), wf(scene, 6, 'one'), wf(scene, 6, 'six'), INF];
  return (
    <>
      <div style={fadeUp(f, 0)}><QCard text={Q1} hl={[1, 2, 3, 4, 5].map((i): [number, number] => [L(i), L(i + 1)])} /></div>
      <Fig on={[L(2), L(3), L(4)]} q={0} amounts={[['1 cup juice', wf(scene, 1, 'one cup')], ['1 cup water', wf(scene, 1, 'one cup', 1)]]} />
      <div style={fadeUp(f, 10)}><Chips x={860} y={450} state={(i, ff) => (ff >= ws[i] && ff < ws[i + 1] ? 'on' : undefined)} /></div>
    </>
  );
};
const AM1: [string, number][] = [['1 cup juice', 0], ['1 cup water', 0]];

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard text={Q1} hl={[[INF, INF], ...[0, 1, 2].map((): [number, number] => [wf(scene, 0, 'half'), at(scene, 1)]), [at(scene, 1), INF]]} />
    <Fig amounts={AM1} />
    <Chips x={860} y={450} />
    <Show x={1665} y={520} start={wf(scene, 0, 'half')} end={wf(scene, 1, 'juice')} center style={{ textAlign: 'center', color: VIO, fontWeight: 900, fontSize: 54 }}>half of what's<br />in the glass<br />right then</Show>
    <Show x={1665} y={545} start={wf(scene, 1, 'juice')} center><Tex tex={T`\dfrac{\text{juice in B}}{\text{all of B}}`} size={62} /></Show>
  </>
);

/** The countdown, scaled to the slot beside the choices. */
const Ring: React.FC<{ scene: Scene; x: number }> = ({ scene, x }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: `${x}px 650px`, transform: 'translateY(-14px) scale(0.76)' }}>
    <Countdown scene={scene} seconds={5} x={x} y={650} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <><QCard text={Q1} /><Fig amounts={AM1} /><Chips x={860} y={450} /><Ring scene={scene} x={1665} /></>
);

const J8 = 'JJJJJJJJ';
const W8 = 'WWWWWWWW';
const Sol1Start: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const two = [wf(scene, 0, 'two'), wf(scene, 0, 'two', 1), wf(scene, 0, 'two', 2)];
  return (
    <>
      <Stage a={J8} b={W8} cup cut={wf(scene, 0, 'cut each')} />
      <Show x={960} y={112} start={wf(scene, 0, 'halve')} center style={{ color: VIO, fontWeight: 900 }}>halve 3 times</Show>
      <Bits x={828} y={190} size={66} bits={[['2', two[0]], ['×', two[1] - 6], ['2', two[1]], ['×', two[2] - 6], ['2', two[2]]]} />
      <Show x={960} y={280} start={wf(scene, 0, 'eight')} center style={{ fontSize: 66, fontWeight: 900 }}>= 8</Show>
      {f >= wf(scene, 0, 'eight', 1) && <Show x={960} y={520} start={wf(scene, 0, 'eight', 1)} center style={{ textAlign: 'center' }}>each cup =<br />8 equal parts</Show>}
      <Counts aj={[['8', wf(scene, 1, 'eight')]]} aw={[['0', wf(scene, 1, 'juice') + 8]]} bj={[['0', wf(scene, 1, 'water') + 4]]} bw={[['8', wf(scene, 1, 'eight', 1)]]} />
    </>
  );
};

const Sol1Pours: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const go1 = w(0, 'go'), go2 = w(2, 'go'), go3 = w(4, 'they') - 6;
  return (
    <>
      <Stage a={J8} b={W8} cup
        steps={[{ t: go1, pour: 'A' }, { t: w(1, "it's"), stir: 'B', to: 'WJWWJWWJWWJW' }, { t: go2, pour: 'B' }, { t: w(3, 'water') - 8, stir: 'A', to: 'JWJWJJWJWJ' }, { t: go3, pour: 'A' }]}
        halves={[{ g: 'A', n: 4, from: w(0, 'pour'), to: go1 }, { g: 'B', n: 6, from: w(1, 'half', 1), to: go2 }, { g: 'A', n: 5, from: w(4, 'half'), to: go3 }]} />
      <PourTags starts={[0, at(scene, 1), at(scene, 4)]} />
      <Show x={960} y={680} start={w(1, 'half', 2)} end={go2} center style={{ textAlign: 'center', color: VIO }}>half the juice,<br />half the water</Show>
      <Counts
        aj={[['8', 0], ['8 − 4', w(0, 'four')], ['4', w(0, 'four', 1)], ['4 + 2', go2 + 36], ['6', w(3, 'six')], ['6 − 3', w(4, 'three')]]}
        aw={[['0', 0], ['0 + 4', go2 + 36], ['4', w(3, 'four', 1)], ['4 − 2', w(4, 'two')]]}
        bj={[['0', 0], ['0 + 4', go1 + 36], ['4', w(0, 'four', 2)], ['4 − 2', w(2, 'two')], ['2', w(2, 'two', 1)], ['2 + 3', go3]]}
        bw={[['8', 0], ['8 − 4', w(2, 'four')], ['4', w(2, 'four', 1)], ['4 + 2', go3]]} />
    </>
  );
};

/** One glass on its own (traps, total): parts bottom → top, `lit` = which are not dimmed. */
const One: React.FC<{ cx: number; base: number; h: number; parts: string; lit?: (i: number) => boolean; cup?: boolean }> = ({ cx, base, h, parts, lit = () => true, cup }) => (
  <>
    <Svg>
      <rect x={cx - 100} y={base - ROOM * h} width={200} height={ROOM * h} fill="#fff" />
      {[...parts].map((c, i) => <rect key={i} x={cx - 98} y={base - (i + 1) * h + 2} width={196} height={h - 4} rx={6} fill={COL[c as Liquid]} opacity={lit(i) ? 1 : 0.22} />)}
      <Shell cx={cx} base={base} w={200} h={h} />
      {cup && <line x1={cx - 126} x2={cx + 126} y1={base - 8 * h} y2={base - 8 * h} stroke={C.ink} strokeWidth={6} strokeDasharray="12 9" />}
    </Svg>
    <Show x={cx} y={base + 14} start={0} center style={{ fontSize: 48 }}>Glass B</Show>
    {cup && <Show x={cx + 136} y={base - 8 * h - 32} start={0} style={{ fontSize: 48 }}>1 cup</Show>}
  </>
);
const FINAL_B = 'WJWWJWJWJWJ'; // 6 parts that stayed (2 juice, 4 water), then the 5 of pour 3 (3 juice, 2 water)

const Brace: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => (
  <Svg><path d={`M ${x} ${y0 + 8} h 18 V ${y1 - 8} h -18`} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" /></Svg>
);

const Sol1Total: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const ans = w(2, 'elevenths');
  const sw = (c: Liquid) => <div style={{ width: 48, height: 48, borderRadius: 8, background: COL[c] }} />;
  return (
    <>
      <One cx={190} base={770} h={44} parts={FINAL_B} />
      <Brace x={308} y0={506} y1={770} /><Brace x={308} y0={286} y1={506} />
      <Show x={346} y={605} start={0} style={{ fontSize: 48, color: VIO }}>stayed</Show>
      <Show x={346} y={364} start={0} style={{ fontSize: 48, color: VIO }}>poured in</Show>
      <Bits x={680} y={160} size={64} bits={[[sw('J'), 0], ['juice', 0], ['2', w(0, 'two')], ['+', w(0, 'plus')], ['3', w(0, 'three')], ['= 5', w(0, 'five')]]} />
      <Bits x={680} y={290} size={64} bits={[[sw('W'), 0], ['water', 0], ['4', w(0, 'four')], ['+', w(0, 'plus', 1)], ['2', w(0, 'two', 1)], ['= 6', w(0, 'six')]]} />
      <Bits x={680} y={440} size={64} bits={[['in all', w(1, 'five')], ['5', w(1, 'five')], ['+', w(1, 'plus')], ['6', w(1, 'six')], ['= 11 parts', w(1, 'eleven')]]} />
      <Badge x={1620} y={330} tex={T`\dfrac{5}{11}`} start={ans} chime={lineEnd(scene, 2)} size={92} h={290} />
      <Chips x={680} y={655} row state={(i, f) => (i === 2 && f >= ans ? 'good' : undefined)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const AX = 270, BX = 735;
  const rows: [string, number, number][] = [['in all', w(0, 'in all'), 212], ['pour 1', at(scene, 1), 312], ['pour 2', at(scene, 2), 412], ['pour 3', at(scene, 3), 512]];
  const pj = (x: number, y: number, a: string, sa: number, b: string, sb: number) => <Bits x={x} y={y} size={50} bits={[[a, sa], [b, sb, '#b86e00']]} />;
  return (
    <>
      <div style={{ position: 'absolute', left: 40, top: 122, width: 1170, height: 528, background: '#fff', borderRadius: 28, boxShadow: SHADOW }} />
      <Show x={AX} y={138} start={0} style={{ fontSize: 50, color: VIO, fontWeight: 900 }}>Glass A</Show>
      <Show x={BX} y={138} start={0} style={{ fontSize: 50, color: VIO, fontWeight: 900 }}>Glass B</Show>
      {rows.map(([t, s, y]) => (
        <div key={t} style={{ opacity: ease(f, s, 8) }}>
          <div style={{ position: 'absolute', left: 64, top: y - 8, width: 1122, height: 3, background: C.line }} />
          <div style={{ position: 'absolute', left: 70, top: y + 6, fontSize: 50, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{t}</div>
        </div>
      ))}
      {pj(480, 218, '16 parts,', w(0, 'sixteen'), '8 juice', w(0, 'eight'))}
      {pj(AX, 318, '4 parts,', w(1, 'four'), '4 juice', w(1, 'all juice'))}
      {pj(BX, 318, '12 parts,', w(1, 'twelve'), '4 juice', w(1, 'four', 1))}
      {pj(BX, 418, '← 6 parts,', w(2, 'six'), '2 juice', w(2, 'two'))}
      {pj(AX, 418, '10 parts,', w(2, 'ten'), '6 juice', w(2, 'six', 1))}
      {pj(AX, 518, '5 parts,', w(3, 'five'), '3 juice', w(3, 'three'))}
      <Bits x={BX} y={514} size={50} bits={[['16', w(4, 'sixteen')], ['− 5', w(4, 'five')], ['= 11 parts', w(4, 'eleven')]]} />
      <Bits x={BX} y={576} size={50} bits={[['8', w(4, 'eight'), '#b86e00'], ['− 3', w(4, 'three'), '#b86e00'], ['= 5 juice', w(4, 'five', 1), '#b86e00']]} />
      <Stage geo={{ ax: 1380, bx: 1730, base: 650, w: 170, h: 36 }} a={J8} b={W8}
        steps={[{ t: w(1, 'first pour'), pour: 'A' }, { t: at(scene, 1) + 62, stir: 'B', to: 'WJWWJWWJWWJW' }, { t: w(2, 'goes'), pour: 'B' }, { t: w(2, 'six') + 24, stir: 'A', to: 'JWJWJJWJWJ' }, { t: w(3, 'pours'), pour: 'A' }]} />
      <Show x={70} y={700} start={w(0, 'find')} end={w(5, 'eleven')} cut style={{ color: VIO, fontSize: 56, fontWeight: 900 }}>all − Glass A = Glass B</Show>
      <Badge x={330} y={749} tex={T`\dfrac{5}{11}`} start={w(5, 'eleven')} chime={lineEnd(scene, 5)} size={56} h={172} w={260} />
      <Show x={490} y={717} start={w(6, 'when', 1)} style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 34px', fontWeight: 900 }}>easier to count, or to check</Show>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  // each trap starts chip, picture and text on the same frame
  const e = w(0, 'six elevenths');
  const starts: [number, number, number][] = [[4, e, L(1)], [0, L(1), L(3)], [1, L(3), L(5)], [3, L(5), INF]];
  const had = w(2, 'already');
  const X = 520;
  const lit = f < e ? undefined : f < L(1) ? (i: number) => FINAL_B[i] === 'W' : f < L(3) ? (i: number) => FINAL_B[i] === 'J' && (i >= 6 || f >= had) : undefined;
  const twelve = f >= L(3) && f < L(4);
  const head = (tex: string, t: React.ReactNode, a: number, b: number) => (
    <Show x={X} y={140} start={a} end={b} cut style={{ opacity: 1, transform: 'none', display: 'flex', alignItems: 'center', gap: 30, fontSize: 56, fontWeight: 900 }}><Tex tex={tex} size={76} color={RED} />{t}</Show>
  );
  const squares = (n: number, c: Liquid, y: number, s: number) => (
    <>
      <Svg>{range(n).map((i) => <rect key={i} x={X + i * 84} y={y} width={74} height={74} rx={12} fill={COL[c]} opacity={ease(f, s, 8)} />)}</Svg>
      <Show x={X + 6 * 84 + 30} y={y + 2} start={s} style={{ fontSize: 56, fontWeight: 900 }}>{n} {NAME[c]}</Show>
    </>
  );
  return (
    <>
      <One cx={210} base={690} h={42} parts={twelve ? 'WJWWJWWJWWJW' : FINAL_B} lit={lit} cup={f >= w(2, 'and it') && f < L(3)} />
      <Show x={X} y={190} start={0} end={e} cut style={{ fontSize: 60, fontWeight: 900 }}>Where do the wrong ones come from?</Show>
      {head(T`\dfrac{6}{11}`, "= the water's share", e, L(1))}
      <Show x={X} y={360} start={w(0, 'of glass')} end={L(1)} cut style={{ fontSize: 56 }}>We want the juice's share.</Show>
      {head(T`\dfrac{3}{8}`, 'cup = juice in the last pour', L(1), L(3))}
      <Show x={X} y={360} start={w(1, 'three', 1)} end={L(3)} cut style={{ fontSize: 56 }}>3 of a cup's 8 parts</Show>
      <Show x={X} y={450} start={had} end={L(3)} cut style={{ fontSize: 56 }}>+ 2 juice parts already there</Show>
      <Show x={X} y={540} start={w(2, 'and it')} end={L(3)} cut style={{ fontSize: 56 }}>Glass B holds more than 1 cup</Show>
      {head(T`\dfrac{5}{12}`, '= the final 5 juice, out of 12 parts', L(3), L(5))}
      <Show x={X} y={360} start={w(3, 'the size')} end={L(5)} cut style={{ fontSize: 56 }}>12 parts = Glass B after pour 1</Show>
      <Show x={X} y={450} start={w(4, 'eleven')} end={L(5)} cut style={{ fontSize: 56, color: OK, fontWeight: 900 }}>11 parts = Glass B at the end</Show>
      {head(T`\dfrac{1}{2}`, '= a guess: “it evens out”', L(5), INF)}
      {squares(5, 'J', 380, w(5, 'five'))}
      {squares(6, 'W', 480, w(5, 'six'))}
      <Chips x={X} y={655} row state={(i, ff) => {
        if (i === 2) return 'good';
        const [, a, b] = starts.find(([k]) => k === i)!;
        return ff < a ? undefined : ff < b ? 'bad' : 'struck';
      }} />
    </>
  );
};

const FIGX = 300;
const AM2 = (a = 0, b = 0): [string, number][] => [['8 oz juice', a], ['4 oz water', b]];
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const half = [w(1, 'half'), w(1, 'half', 1), w(1, 'half', 2)];
  return (
    <>
      <QCard h={240} text={Q2} show={[0, at(scene, 1), w(1, 'stir'), at(scene, 2)]} />
      <div style={{ position: 'absolute', left: FIGX, top: 0 }}>
        <Fig b={4} on={half} amounts={AM2(w(0, 'eight'), w(0, 'four'))} q={at(scene, 2)} />
      </div>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard h={240} text={Q2} />
    <div style={{ position: 'absolute', left: FIGX, top: 0 }}><Fig b={4} amounts={AM2()} /></div>
    <Ring scene={scene} x={1500} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const go1 = w(0, 'move'), go2 = w(1, 'go back'), go3 = w(3, 'move');
  return (
    <>
      <Stage a={J8} b="WWWW"
        steps={[{ t: go1, pour: 'A' }, { t: at(scene, 1), stir: 'B', to: 'WJJWWJJW' }, { t: go2, pour: 'B' }, { t: w(2, 'water') - 8, stir: 'A', to: 'JWJJJJWJ' }, { t: go3, pour: 'A' }]}
        halves={[{ g: 'A', n: 4, from: w(0, 'four'), to: go1 }, { g: 'B', n: 4, from: at(scene, 1) + 26, to: go2 }, { g: 'A', n: 4, from: at(scene, 3), to: go3 }]} />
      <PourTags starts={[w(0, 'first pour'), at(scene, 1), at(scene, 3)]} />
      <Show x={960} y={690} start={w(0, 'ounces')} center style={{ fontSize: 48, color: C.muted }}>1 part = 1 oz</Show>
      <Counts
        aj={[['8', 0], ['8 − 4', w(0, 'four')], ['4', at(scene, 1)], ['4 + 2', go2 + 36], ['6', w(2, 'six')], ['6 − 3', w(3, 'three')]]}
        aw={[['0', 0], ['0 + 2', go2 + 36], ['2', w(2, 'two')], ['2 − 1', w(3, 'one')]]}
        bj={[['0', 0], ['0 + 4', go1], ['4', w(0, 'four', 1)], ['4 − 2', w(1, 'two')], ['2', w(1, 'two', 2)], ['2 + 3', go3], ['5', w(3, 'five')]]}
        bw={[['4', 0], ['4 − 2', w(1, 'two', 1)], ['2', w(1, 'two', 3)], ['2 + 1', go3], ['3', w(3, 'three', 1)]]} />
      <Badge x={960} y={315} tex={T`\dfrac{5}{8}`} start={w(4, 'eighths')} chime={lineEnd(scene, 4)} size={80} h={240} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const go = w(0, 'you pour', 1);
  const st = w(1, 'splits');
  return (
    <>
      <Stage a="JWJJJJWJ" b="" names={false} steps={[{ t: go, pour: 'A' }]} halves={[{ g: 'A', n: 4, from: w(0, 'part'), to: go }]} />
      <Show x={960} y={480} start={w(0, 'same part')} end={at(scene, 1)} cut center style={{ textAlign: 'center', color: VIO, fontWeight: 900 }}>the same part<br />of everything</Show>
      <Show x={960} y={440} start={at(scene, 1)} center style={{ opacity: 1, transform: 'translateX(-50%)', textAlign: 'center', color: VIO, fontWeight: 900 }}>a size that<br />splits nicely:</Show>
      <Show x={960} y={590} start={st} center style={{ fontSize: 52, fontWeight: 900 }}>8 → 4 → 2 → 1</Show>
      <Show x={960} y={690} start={w(1, 'count')} center>then count</Show>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-start': Sol1Start, 'sol1-pours': Sol1Pours, 'sol1-total': Sol1Total,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: the two glasses at the start, three arrows, "?". No parts, no fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={["What's in", <span key="x" style={{ color: RED }}>Glass B?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 480 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: 'translate(-85px, -240px) scale(0.98)' }}><Fig h={36} on={[INF, INF, INF]} /></div>
    </div>
  </ThumbFrame>
);
