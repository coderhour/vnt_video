import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Mark, Text } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-digit-sums-by-five-twice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const AMB = '#f59f0a';
const BLUE = '#2d9cdb';
const PINK = '#e0559a';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const AMBS = 'rgba(245, 159, 10, 0.16)';
const CHOICES = ['0', '9', '18', '20', '36'];
const M = '−';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, off = frames, nth = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
/** n frames spread from the spoken phrase `p1` to the phrase `p2` of line i. */
const spread = (s: Scene, i: number, p1: string, p2: string, n: number) => {
  const a = wf(s, i, p1);
  const b = wf(s, i, p2);
  return range(n).map((k) => Math.round(a + ((b - a) * k) / Math.max(1, n)));
};

// ---------- helpers ----------
const Show: React.FC<{ from: number; to?: number; dur?: number; up?: boolean; children: React.ReactNode }> = ({ from, to, dur = 10, up, children }) => {
  const f = useCurrentFrame();
  const pin = ease(f, from, dur);
  const p = pin * (to === undefined ? 1 : 1 - ease(f, to, dur));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p, transform: up ? `translateY(${(1 - pin) * 20}px)` : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  );
};

const T: React.FC<{ x: number; y: number; tex: string; size?: number; center?: boolean }> = ({ x, y, tex, size = 64, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={Math.max(56, size)} />
  </div>
);

type K = 'n' | 'red' | 'grn' | 'dim' | 'amb' | 'blu' | 'pnk';
type Cell = { v: string; k?: K; o?: number; s?: number; dashed?: boolean } | null;
const KC: Record<K, [string, string]> = {
  n: [VIO, C.violetSoft],
  red: [RED, SOFT],
  grn: [GREEN, C.primarySoft],
  dim: [C.muted, 'rgba(138, 145, 160, 0.14)'],
  amb: [AMB, AMBS],
  blu: [BLUE, 'rgba(45, 156, 219, 0.14)'],
  pnk: [PINK, 'rgba(224, 85, 154, 0.14)'],
};
const REMK: K[] = ['grn', 'n', 'amb', 'blu', 'pnk'];
const W = 130;
const H = 150;
const GAP = 16;
const OCX = 900;
const Y1 = 170;
const Y2 = 430;
const d = (s: string, k?: K): Cell[] => s.split('').map((v): Cell => ({ v, k }));
const q = (n: number): Cell[] => range(n).map(() => ({ v: '?', k: 'dim' as K }));
const xsOf = (n: number, cx = OCX, w = W, gap = GAP) => range(n).map((i) => cx - (n * w + (n - 1) * gap) / 2 + i * (w + gap));

const Box: React.FC<{ x: number; y: number; v: string; k?: K; w?: number; h?: number; o?: number; s?: number; dashed?: boolean; fs?: number }> = ({ x, y, v, k = 'n', w = W, h = H, o = 1, s = 1, dashed, fs }) => {
  const [col, soft] = KC[k];
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, background: dashed ? 'transparent' : soft, borderRadius: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, fs ?? Math.round(h * 0.58)), fontWeight: 900, color: col, opacity: o, transform: s === 1 ? undefined : `scale(${s})`,
      }}
    >
      {v}
    </div>
  );
};

const Cells: React.FC<{ cells: Cell[]; y: number; cx?: number; w?: number; h?: number; gap?: number }> = ({ cells, y, cx = OCX, w = W, h = H, gap = GAP }) => {
  const xs = xsOf(cells.length, cx, w, gap);
  return (
    <>
      {cells.map((c, i) => (c ? <Box key={i} x={xs[i]} y={y} v={c.v} k={c.k ?? 'n'} w={w} h={h} o={c.o ?? 1} s={c.s ?? 1} dashed={c.dashed} /> : null))}
    </>
  );
};

const PlusArrow: React.FC<{ n: number; from: number; y1?: number; y2?: number; cx?: number; w?: number; gap?: number }> = ({ n, from, y1 = Y1, y2 = Y2, cx = OCX, w = W, gap = GAP }) => {
  const f = useCurrentFrame();
  const ax = xsOf(n, cx, w, gap)[0] - 50;
  const o = ease(f, from, 10);
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <path d={`M ${ax} ${y1 + H + 16} V ${y2 - 36}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`${ax},${y2 - 12} ${ax - 20},${y2 - 44} ${ax + 20},${y2 - 44}`} fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: ax - 120, top: (y1 + H + y2) / 2 - 36, width: 90, textAlign: 'right', fontSize: 60, fontWeight: 900, color: VIO }}>+1</div>
    </div>
  );
};

const SumPill: React.FC<{ x?: number; y: number; text: string; from: number; to?: number; color?: string }> = ({ x = 1330, y, text, from, to, color = VIO }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
  </Show>
);
const P1 = Y1 + (H - 80) / 2;
const P2 = Y2 + (H - 80) / 2;

const Chip: React.FC<{ x: number; y: number; text: React.ReactNode; col: string; from: number; to?: number; fs?: number; w?: number }> = ({ x, y, text, col, from, to, fs = 64, w }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  const o = 1 - (to === undefined ? 0 : ease(f, to, 10));
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '8px 30px', borderRadius: 30, border: `7px solid ${col}`, background: '#fff', color: col, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, fs), fontWeight: 900, transform: `scale(${s})`, opacity: o, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; from: number; to?: number; color?: string; fs?: number; w?: number; children: React.ReactNode }> = ({ x, y, from, to, color = VIO, fs = 54, w, children }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: w ? 'center' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: Math.max(48, fs), fontWeight: 900, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2 }}>{children}</div>
  </Show>
);

const Under: React.FC<{ x: number; text: string; color: string; from: number; to?: number; y?: number }> = ({ x, text, color, from, to, y = Y2 + H + 14 }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', fontSize: 62, fontWeight: 900, color }}>{text}</div>
  </Show>
);

const Carry: React.FC<{ x0: number; x1: number; from: number; to: number; dur?: number; y?: number }> = ({ x0, x1, from, to, dur = 22, y = Y2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, dur);
  const o = ease(f, from - 6, 6) * (1 - ease(f, to, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * p - 50, top: y - 92 - 34 * Math.sin(Math.PI * p), width: 100, height: 66, borderRadius: 33, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: o, boxShadow: '0 6px 16px rgba(12,194,129,0.35)' }}>
      +1
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✕</div>
  );
};
const Tick: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✓</div>
  );
};

/** Pair chip "(a, b)": red strike when crossed. */
const Pair: React.FC<{ x: number; y: number; a: number; b: number; from: number; crossAt?: number; lit?: boolean; dim?: boolean }> = ({ x, y, a, b, from, crossAt, lit, dim }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  const crossed = crossAt !== undefined && f >= crossAt;
  const col = crossed ? RED : lit ? GREEN : dim ? C.muted : VIO;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 166, height: 84, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${col}`, background: crossed ? SOFT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: dim ? 0.7 : 1 }}>
      <Tex tex={`(${a},${b})`} size={52} color={col} />
      {crossed && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, background: RED, borderRadius: 4, transform: 'rotate(-12deg)' }} />}
    </div>
  );
};

const QText: React.FC<{ hl1?: number; hl2?: number }> = ({ hl1 = 99999, hl2 = 99999 }) => (
  <>
    For how many positive integers{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl1}><Tex tex={'n < 1{,}000{,}000'} size={52} /></Mark>
    </span>{' '}
    are the digit sums of <Tex tex="n" size={52} /> and of{' '}
    <span style={{ whiteSpace: 'nowrap' }}><Tex tex="n + 1" size={52} /></span>{' '}
    <Mark on={hl2}>both multiples of 5</Mark>?
  </>
);
const ChoiceItems = CHOICES.map((c) => <span key={c} style={{ fontSize: 56 }}>{c}</span>);

/** Table of "j nines at the end | change". Rows appear at `appear[j]`; ring/tick/crosses are optional frames. */
const DropTable: React.FC<{ x: number; y: number; w: number; chs: string[]; appear: number[]; ringRow?: number; ringAt?: number; crossAt?: (number | null)[]; head?: number }> = ({ x, y, w, chs, appear, ringRow, ringAt, crossAt, head = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Show from={head}>
        <Text x={x + 30} y={y - 72} w={420} size={48} weight={800} color={C.muted}>nines at the end</Text>
        <Text x={x + w - 540} y={y - 72} w={540} size={48} weight={800} color={C.muted}>digit sum changes by</Text>
      </Show>
      {chs.map((ch, j) => {
        const on = ringRow === j && ringAt !== undefined && f >= ringAt;
        return (
          <Show key={j} from={appear[j]} up>
            <div style={{ position: 'absolute', left: x, top: y + j * 94, width: w, height: 80, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${on ? GREEN : C.line}`, boxShadow: on ? `0 0 0 6px ${C.primarySoft}` : undefined }}>
              <div style={{ position: 'absolute', left: 30, top: 0, height: 72, display: 'flex', alignItems: 'center', lineHeight: 1, fontSize: 56, fontWeight: 800 }}>{j}</div>
              <div style={{ position: 'absolute', left: w - 520, top: 0, height: 72, display: 'flex', alignItems: 'center', lineHeight: 1 }}><Tex tex={on ? cl(GREEN, ch) : ch} size={62} /></div>
            </div>
          </Show>
        );
      })}
      {crossAt?.map((c, j) => (c === null || c === undefined ? null : <Cross key={j} x={x + w - 90} y={y + j * 94 + 12} from={c} />))}
      {ringRow !== undefined && ringAt !== undefined && <Tick x={x + w - 90} y={y + ringRow * 94 + 12} from={ringAt} />}
    </>
  );
};

/** Number line 0..15 with multiples of 5 marked. */
const NX = (v: number) => 380 + v * 75;
const NY = 470;
const NumLine: React.FC<{ marks: number; extra?: React.ReactNode }> = ({ marks, extra }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <line x1={NX(0) - 20} y1={NY} x2={NX(15) + 20} y2={NY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {range(16).map((v) => (
          <line key={v} x1={NX(v)} y1={NY - (v % 5 === 0 ? 30 : 16)} x2={NX(v)} y2={NY + (v % 5 === 0 ? 30 : 16)} stroke={C.ink} strokeWidth={v % 5 === 0 ? 8 : 4} />
        ))}
        {[0, 5, 10, 15].map((v) => (
          <text key={v} x={NX(v)} y={NY + 110} fontSize={60} fontWeight={900} fill={GREEN} fontFamily={NUNITO} textAnchor="middle" opacity={ease(f, marks, 10)}>{v}</text>
        ))}
        {[0, 5, 10, 15].map((v) => (
          <circle key={v} cx={NX(v)} cy={NY} r={22} fill={GREEN} opacity={ease(f, marks, 10)} />
        ))}
        {extra}
      </Stage>
    </>
  );
};

// ---------- scenes ----------

// the "?" rows sit higher than the worked rows, so the card and choices fit above a 2-line caption
const F1 = 140;
const F2 = 385;
const FigRows: React.FC<{ arrowFrom: number }> = ({ arrowFrom }) => (
  <>
    <div style={{ position: 'absolute', left: 130, top: F1 + 20 }}><Tex tex="n" size={90} /></div>
    <div style={{ position: 'absolute', left: 90, top: F2 + 20 }}><Tex tex="n + 1" size={90} /></div>
    <Cells cells={q(6)} y={F1} cx={OCX - 40} />
    <Cells cells={q(6)} y={F2} cx={OCX - 40} />
    <PlusArrow n={6} cx={OCX - 40} y1={F1} y2={F2} from={arrowFrom} />
  </>
);

// The question card and the choices (same place in intro and question, so they are up by frame 240).
const QBlock: React.FC<{ hl1?: number; hl2?: number; cstart: (i: number) => number }> = ({ hl1, hl2, cstart }) => (
  <>
    <Text x={110} y={562} w={1700} size={52} weight={700}>
      <QText hl1={hl1} hl2={hl2} />
    </Text>
    <Choices x={300} y={732} start={cstart} items={ChoiceItems} />
  </>
);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wob = 1 + 0.05 * Math.sin(Math.PI * ease(f, wf(scene, 1, 'guess'), 14));
  const gx = 1360;
  return (
    <>
      <FigRows arrowFrom={wf(scene, 0, 'plus one')} />
      <Show from={190}>
        <QBlock cstart={(i) => 190 + 3 * i} />
      </Show>
      <SumPill x={gx} y={F1 - 20} text="digit sum ?" from={wf(scene, 0, 'digit sums')} />
      <SumPill x={gx} y={F2 - 20} text="digit sum ?" from={wf(scene, 0, 'digit sums', 0, 6)} />
      <Chip x={gx} y={F1 + 76} text="multiple of 5 ?" col={VIO} from={wf(scene, 0, 'multiples of five')} fs={48} />
      <Chip x={gx} y={F2 + 76} text="multiple of 5 ?" col={VIO} from={wf(scene, 0, 'multiples of five', 0, 6)} fs={48} />
      <Show from={wf(scene, 1, 'guess')} up>
        <div style={{ position: 'absolute', left: 960 - 280, top: 28, transform: `scale(${wob})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '6px 50px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>Guess first!</div>
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <FigRows arrowFrom={-20} />
    <QBlock hl1={wf(scene, 1, 'less than')} hl2={wf(scene, 2, 'both')} cstart={() => -20} />
  </>
);

const Row: React.FC<{ y: number; from: number; children: React.ReactNode }> = ({ y, from, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 300, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, from) }}>
      <svg width={56} height={56} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={GREEN} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  return (
    <>
      <Text x={110} y={125} w={1700} size={52} weight={700}>
        <QText hl1={-20} hl2={-20} />
      </Text>
      <Choices x={300} y={305} start={() => -20} items={ChoiceItems} />
      <Show from={wf(scene, 0, 'add up')} up>
        <Cells cells={d('407')} y={450} cx={461} w={100} h={120} gap={12} />
        <T x={680} y={462} tex={'4 + 0 + 7 = 11'} size={72} />
        <Text x={1270} y={478} w={580} size={48} weight={800} color={C.muted}>example of a digit sum</Text>
      </Show>
      <Row y={620} from={wf(scene, 0, 'multiple of five')}>
        digit sum of <Tex tex="n" size={60} /> is a multiple of 5
      </Row>
      <Row y={725} from={wf(scene, 1, 'multiple of five')}>
        digit sum of <Tex tex="n + 1" size={60} /> is a multiple of 5 too
      </Row>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1340} size={52} weight={700} style={fadeUp(f, 4)}>
        <QText />
      </Text>
      <T x={150} y={355} tex="n" size={70} />
      <T x={90} y={510} tex="n + 1" size={70} />
      <Cells cells={q(6)} y={345} cx={690} w={90} h={105} gap={12} />
      <Cells cells={q(6)} y={500} cx={690} w={90} h={105} gap={12} />
      <Choices x={90} y={680} start={() => 0} items={ChoiceItems} />
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const CarryScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = xsOf(2);
  const tA = wf(scene, 3, 'but') - 4;
  const tB = at(scene, 4, 0);
  const tC = wf(scene, 6, 'a drop');
  const ones = xs[1] + W / 2;
  const tens = xs[0] + W / 2;
  const l5 = wf(scene, 5, 'carry');
  const eq = wf(scene, 5, 'down by eight');
  const fives = wf(scene, 6, 'to another');
  const gone = 1 - ease(f, fives, 10); // the red hop leaves before the green hops come
  const hop = (v0: number, v1: number, from: number, col: string, label: string) => (
    <g key={`${v0}-${v1}`} opacity={ease(f, from, 10) * (col === RED ? gone : 1)}>
      <path d={`M ${NX(v0)} ${NY - 28} Q ${(NX(v0) + NX(v1)) / 2} ${NY - 28 - Math.abs(NX(v1) - NX(v0)) * 0.42} ${NX(v1)} ${NY - 28}`} stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" />
      <text x={(NX(v0) + NX(v1)) / 2} y={NY - 40 - Math.abs(NX(v1) - NX(v0)) * 0.2 - 18} fontSize={60} fontWeight={900} fill={col} fontFamily={NUNITO} textAnchor="middle">{label}</text>
    </g>
  );
  return (
    <>
      {/* 23 -> 24 */}
      <Show from={0} to={tA} dur={10}>
        <Cells cells={f < wf(scene, 1, 'twenty-three') ? q(2) : d('23')} y={Y1} />
        <Cells cells={f < wf(scene, 1, 'twenty-four') ? q(2) : d('24')} y={Y2} />
        <PlusArrow n={2} from={wf(scene, 0, 'add one')} />
        <SumPill y={P1} text="digit sum 5" from={wf(scene, 1, 'from five', 1)} />
        <SumPill y={P2} text="digit sum 6" from={wf(scene, 1, 'to six', 1)} />
        <Chip x={1427} y={(Y1 + Y2 + H) / 2 - 55} text="+1" col={GREEN} from={wf(scene, 1, 'to six', 1, 10)} fs={60} w={180} />
        <Pill x={1200} y={680} from={wf(scene, 2, 'usually')}>usually +1</Pill>
      </Show>
      {/* number line: neighbours can't both be multiples of 5 */}
      <Show from={tA + 8} to={tB} dur={10}>
        <NumLine
          marks={wf(scene, 3, 'multiples of five')}
          extra={<circle cx={NX(11)} cy={NY} r={22} fill={RED} opacity={ease(f, wf(scene, 3, 'one apart'), 10)} />}
        />
        <Show from={wf(scene, 3, 'one apart')} up>
          <T x={NX(11)} y={NY + 150} tex={cl(RED, '11')} size={60} center />
        </Show>
        <Cross x={NX(11) - 28} y={NY - 120} from={wf(scene, 3, "can't")} />
        <Text x={960} y={240} w={1500} size={62} weight={900} align="center" style={{ opacity: ease(f, wf(scene, 3, "can't"), 10) }}>
          neighbors <span style={{ color: RED }}>can't</span> both be multiples of 5
        </Text>
        <Pill x={960 - 330} y={725} w={660} from={wf(scene, 3, 'carry')} fs={58}>we need a carry!</Pill>
      </Show>
      {/* 39 -> 40 */}
      <Show from={tB} to={tC} dur={10}>
        <Cells cells={[{ v: '3' }, { v: '9', k: f >= wf(scene, 5, 'nine') ? 'red' : 'n' }]} y={Y1} />
        <Cells cells={f < wf(scene, 4, 'forty') ? q(2) : [{ v: '4', k: f >= l5 + 6 ? 'grn' : 'n' }, { v: '0', k: f >= wf(scene, 5, 'zero') ? 'red' : 'n' }]} y={Y2} />
        <PlusArrow n={2} from={wf(scene, 4, 'plus one')} />
        <SumPill y={P1} text="digit sum 12" from={wf(scene, 4, 'from twelve', 1)} />
        <SumPill y={P2} text="digit sum 4" from={wf(scene, 4, 'to four', 1)} />
        <Under x={ones} text={`${M}9`} color={RED} from={wf(scene, 5, 'lost')} />
        <Carry x0={ones} x1={tens} from={l5} to={eq} />
        <Under x={tens} text="+1" color={GREEN} from={l5 + 16} />
        <Show from={eq} up>
          <T x={OCX} y={700} tex={`${cl(RED, `${M}9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}8`)}`} size={90} center />
        </Show>
      </Show>
      {/* the line again: a drop of 8 lands on 7, hops of 5 are fine */}
      <Show from={tC} dur={10}>
        <NumLine
          marks={tC}
          extra={
            <>
              {hop(15, 7, wf(scene, 6, 'drop of eight', 2), RED, `${M}8`)}
              <circle cx={NX(7)} cy={NY} r={22} fill={RED} opacity={ease(f, wf(scene, 6, 'drop of eight', 2, 6), 10) * gone} />
              {hop(0, 5, wf(scene, 6, 'we move'), GREEN, '5')}
              {hop(5, 10, wf(scene, 6, 'we move', 0, 10), GREEN, '5')}
              {hop(10, 15, wf(scene, 6, 'we move', 0, 20), GREEN, '5')}
            </>
          }
        />
        <Show from={wf(scene, 6, 'drop of eight', 2, 6)} to={fives} up>
          <T x={NX(7)} y={NY + 100} tex={cl(RED, '7')} size={60} center />
        </Show>
        <Show from={wf(scene, 6, "won't")} to={fives}>
          <Cross x={NX(7) - 100} y={NY - 110} from={wf(scene, 6, "won't")} />
        </Show>
        <Text x={960} y={125} w={1500} size={62} weight={900} align="center" style={{ opacity: ease(f, wf(scene, 6, 'from one'), 10) }}>
          one multiple of 5 to the next: <span style={{ color: GREEN }}>steps of 5</span>
        </Text>
      </Show>
    </>
  );
};

const NINE_CHS = ['+1', `${M}8`, `${M}17`, `${M}26`, `${M}35`, `${M}44`, `${M}53`];
const CarryMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xt = xsOf(3, 330, 130, 16);
  const appear = [
    at(scene, 0, 0.02),
    at(scene, 0, 0.04),
    wf(scene, 0, 'seventeen'),
    wf(scene, 1, 'twenty-six'),
    wf(scene, 1, 'thirty-five'),
    wf(scene, 3, 'forty-four'),
    wf(scene, 3, 'fifty-three'),
  ];
  const nw = wf(scene, 3, 'neither');
  const cr: (number | null)[] = [nw + 12, nw + 18, nw + 24, nw + 30, null, nw - 20, nw + 8];
  return (
    <>
      {/* 99 -> 100 beside the table */}
      <Cells cells={[null, ...d('99')]} y={150} cx={330} w={130} />
      <Cells cells={f < wf(scene, 0, 'lose nine') ? [] : [{ v: '1', k: f >= wf(scene, 0, 'gain one') ? 'grn' : 'n' }, ...d('00', 'red')]} y={400} cx={330} w={130} />
      <Stage>
        <path d="M 330 322 V 380" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points="330,394 312,364 348,364" fill={VIO} />
      </Stage>
      <Text x={222} y={318} w={90} size={52} weight={900} color={VIO} align="center">+1</Text>
      <Under x={xt[2] + W / 2} text={`${M}9`} color={RED} from={wf(scene, 0, 'lose nine')} y={565} />
      <Under x={xt[1] + W / 2} text={`${M}9`} color={RED} from={wf(scene, 0, 'twice')} y={565} />
      <Under x={xt[0] + W / 2} text="+1" color={GREEN} from={wf(scene, 0, 'gain one')} y={565} />
      <Show from={wf(scene, 0, 'down by seventeen')} to={at(scene, 1, 0)} up>
        <T x={40} y={690} tex={`${cl(RED, `${M}9 ${M} 9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={64} />
      </Show>
      <DropTable
        x={760} y={186} w={1110} chs={NINE_CHS} appear={appear}
        ringRow={4} ringAt={wf(scene, 2, 'thirty-five')} crossAt={cr}
      />
      <Show from={wf(scene, 2, 'multiple of five')} to={at(scene, 4, 0)} up>
        <T x={40} y={690} tex={`35 = 7 \\times 5`} size={72} />
      </Show>
      <Pill x={40} y={700} w={680} from={wf(scene, 4, 'exactly four')} color={GREEN} fs={52}>exactly four 9s</Pill>
    </>
  );
};

const Form: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = xsOf(6);
  const six = wf(scene, 0, 'six digits');
  const ab = wf(scene, 0, 'a');
  const nn = wf(scene, 0, 'four nines');
  const lead = wf(scene, 0, 'short numbers');
  const tiles: Cell[] = [
    f >= ab ? { v: 'a' } : { v: '', k: 'dim', dashed: true },
    f >= ab ? { v: 'b', k: f >= wf(scene, 1, "can't") ? 'red' : 'n' } : { v: '', k: 'dim', dashed: true },
    ...range(4).map((i): Cell => (f >= nn + i * 6 ? { v: '9', k: 'grn' } : { v: '', k: 'dim', dashed: true })),
  ];
  const exCells: Cell[] = [{ v: '0', k: 'dim' }, ...d('49999')];
  const a2 = wf(scene, 2, 'four nines');
  const a3 = wf(scene, 3, 'thirty-six');
  const a4 = wf(scene, 4, 'at most');
  return (
    <>
      <Show from={six - 4}>
        <Cells cells={tiles} y={135} />
      </Show>
      <Show from={lead} to={a2} up>
        <T x={300} y={400} tex={'49{,}999 ='} size={64} />
        <Cells cells={exCells} y={380} cx={980} w={96} h={110} gap={10} />
        <Text x={300} y={510} w={1400} size={48} weight={800} color={C.muted}>the leading 0 is allowed</Text>
      </Show>
      <Chip x={xs[5] + W + 60} y={160} text="b ≠ 9" col={RED} from={wf(scene, 1, "can't")} fs={60} />
      {/* L2 */}
      <Show from={a2} to={a3 - 4} up>
        <T x={300} y={345} tex={`9 + 9 + 9 + 9 = 36`} size={80} />
      </Show>
      <Show from={wf(scene, 2, 'so a')} to={a3 - 4} up>
        <T x={300} y={455} tex={`a + b + 36 = \\text{multiple of } 5`} size={72} />
      </Show>
      {/* L3 */}
      <Show from={a3} up>
        <T x={300} y={345} tex={`36 = 35 + 1`} size={80} />
      </Show>
      <Show from={wf(scene, 3, 'so a')} up>
        <T x={300} y={455} tex={`a + b = (\\text{multiple of } 5) ${M} 1`} size={72} />
      </Show>
      {/* L4 */}
      <Show from={a4} up>
        <T x={300} y={560} tex={`\\text{at most } 9 + 8 = 17`} size={72} />
      </Show>
      {[4, 9, 14].map((v, i) => (
        <Chip key={v} x={420 + i * 260} y={690} text={`${v}`} col={GREEN} from={wf(scene, 4, 'four nine or fourteen', 0 + (i === 0 ? 0 : i === 1 ? 1 : 3), 0, 0)} fs={66} w={200} />
      ))}
    </>
  );
};

const RowLabel: React.FC<{ y: number; sum: number; from: number; to?: number }> = ({ y, sum, from, to }) => (
  <Show from={from} to={to} up>
    <T x={150} y={y} tex={`a + b = ${sum}`} size={64} />
  </Show>
);
const Count: React.FC<{ x: number; y: number; text: string; from: number; col?: string }> = ({ x, y, text, from, col = GREEN }) => (
  <Pill x={x} y={y} from={from} color={col} fs={52}>{text}</Pill>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 130;
  const R2 = 355;
  const R3 = 580;
  const l6 = wf(scene, 6, 'five plus');
  const px = (i: number) => 110 + i * 174;
  const t1 = spread(scene, 1, 'a goes', 'and b', 5);
  const t2 = spread(scene, 2, 'a goes', 'which looks', 10);
  const t3 = spread(scene, 4, 'at least', 'and again', 5);
  const parts = [
    { s: 'sum 4', n: '5', at: wf(scene, 6, 'five plus') },
    { s: 'sum 9', n: '9', at: wf(scene, 6, 'plus', 0, 0, 0) + 8 },
    { s: 'sum 14', n: '4', at: wf(scene, 6, 'four') },
  ];
  return (
    <>
      {[4, 9, 14].map((v, i) => (
        <Show key={v} from={4 + i * 6} to={at(scene, 1, 0)}>
          <T x={430 + i * 530} y={250} tex={`a + b = ${v}`} size={80} center />
        </Show>
      ))}
      <Pill x={600} y={450} w={720} from={wf(scene, 0, 'one sum')} to={at(scene, 1, 0)} fs={64}>one sum at a time</Pill>
      <Show from={0} to={l6 - 4} dur={10}>
        {/* sum 4 */}
        <RowLabel y={R1} sum={4} from={at(scene, 1, 0)} />
        {range(5).map((i) => <Pair key={i} x={px(i)} y={R1 + 90} a={i} b={4 - i} from={t1[i]} />)}
        <Count x={600} y={R1 + 4} text="5 numbers" from={wf(scene, 1, 'five numbers')} />
        {/* sum 9 */}
        <RowLabel y={R2} sum={9} from={at(scene, 2, 0)} />
        {range(10).map((i) => <Pair key={i} x={px(i)} y={R2 + 90} a={i} b={9 - i} from={t2[i]} crossAt={i === 0 ? wf(scene, 3, 'b is nine') : undefined} lit={i > 0 && f >= wf(scene, 3, 'so')} />)}
        <Count x={600} y={R2 + 4} text="10 pairs?" from={wf(scene, 2, 'ten pairs')} col={C.muted} />
        <Pill x={935} y={R2 + 4} from={wf(scene, 3, 'not allowed')} color={RED} fs={52}>b can't be 9</Pill>
        <Count x={1360} y={R2 + 4} text="9 numbers" from={wf(scene, 3, 'nine numbers')} />
        {/* sum 14 */}
        <RowLabel y={R3} sum={14} from={at(scene, 4, 0)} />
        {range(5).map((i) => <Pair key={i} x={px(i)} y={R3 + 90} a={5 + i} b={9 - i} from={t3[i]} crossAt={i === 0 ? wf(scene, 4, "can't be nine") : undefined} />)}
        <Count x={600} y={R3 + 4} text="4 numbers" from={wf(scene, 5, 'four numbers')} />
      </Show>
      <Show from={l6 - 4}>
        {parts.map((p, i) => (
          <Show key={i} from={p.at} up>
            <div style={{ position: 'absolute', left: 330 + i * 450, top: 170, width: 380, height: 190, boxSizing: 'border-box', borderRadius: 26, background: C.card, border: `5px solid ${C.line}`, textAlign: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 10 }}>{p.s}</div>
              <div style={{ fontSize: 80, fontWeight: 900, color: GREEN, lineHeight: 1.0 }}>{p.n}</div>
            </div>
          </Show>
        ))}
        <T x={OCX - 200} y={420} tex={f >= wf(scene, 6, 'eighteen') ? `5 + 9 + 4 = ${cl(GREEN, '18')}` : '5 + 9 + 4 = \\ ?'} size={110} center />
        <Confetti x={1560} y={640} start={lineEnd(scene, 6)} seed={7} />
        <Answer x={1560} y={660} value="C" start={lineEnd(scene, 6)} chime={CHIME} />
      </Show>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cw = 120;
  const cg = 28;
  const l1 = at(scene, 1, 0);
  const l5 = wf(scene, 5, 'nine ways');
  const bx = xsOf(9, OCX + 60, cw, cg);
  const ax = xsOf(10, OCX + 180, cw, cg);
  const bt = spread(scene, 0, 'zero to', 'so nine', 9);
  const remW = [wf(scene, 2, 'zero'), wf(scene, 2, 'one'), wf(scene, 2, 'two'), wf(scene, 2, 'three'), wf(scene, 2, 'four')];
  const again = spread(scene, 2, 'the same', 'each remainder', 5);
  const lit = f >= wf(scene, 3, 'exactly two') && f < at(scene, 4, 0);
  const b2 = wf(scene, 4, 'two', 0, 0, 0);
  const a27 = wf(scene, 4, 'two or seven', 0, 0, 0);
  const hlA = (i: number) => (lit ? i === 0 || i === 5 : f >= a27 && f < l5 ? i === 2 || i === 7 : false);
  return (
    <>
      {/* b tiles */}
      <Show from={0} to={l1} dur={10}>
        <Text x={0} y={200} w={200} size={60} weight={900} color={VIO} align="center" style={{ left: bx[0] - 220 }}>b</Text>
        {range(9).map((i) => (
          <Show key={i} from={bt[i]} up>
            <Box x={bx[i]} y={170} w={cw} h={120} v={`${i}`} k="n" fs={64} />
          </Show>
        ))}
        <Show from={wf(scene, 0, 'so nine')} up>
          <Box x={bx[8] + cw + cg} y={170} w={cw} h={120} v="9" k="red" fs={64} dashed />
          <Cross x={bx[8] + cw + cg + 32} y={310} from={wf(scene, 0, 'so nine')} />
        </Show>
        <Pill x={OCX - 140} y={420} from={wf(scene, 0, 'nine ways')} color={GREEN} fs={64}>9 ways</Pill>
      </Show>
      {/* a tiles + remainders */}
      <Show from={l1} dur={10}>
        <Text x={0} y={170} w={200} size={60} weight={900} color={VIO} align="center" style={{ left: ax[0] - 220 }}>a</Text>
        <Text x={ax[0] - 155} y={286} w={270} size={48} weight={800} color={C.muted} align="center" style={{ lineHeight: 1.15 }}>remainder ÷ 5</Text>
        {range(10).map((i) => (
          <Show key={i} from={wf(scene, 1, 'zero to nine', 0, i * 3)} up>
            <Box x={ax[i]} y={150} w={cw} h={110} v={`${i}`} k={hlA(i) ? 'grn' : 'n'} fs={62} />
          </Show>
        ))}
        {range(10).map((i) => (
          <Show key={i} from={i < 5 ? remW[i] : again[i - 5]} up>
            <Box x={ax[i]} y={290} w={cw} h={110} v={`${i % 5}`} k={REMK[i % 5]} fs={62} o={hlA(i) ? 1 : 0.9} />
          </Show>
        ))}
        <Show from={wf(scene, 2, 'twice')} to={at(scene, 3, 0)} up>
          <Text x={OCX} y={420} w={1500} size={52} weight={900} color={GREEN} align="center">each remainder shows up twice</Text>
        </Show>
        <Show from={wf(scene, 3, 'exactly two')} to={at(scene, 4, 0)} up>
          <Text x={OCX} y={500} w={1500} size={54} weight={900} color={GREEN} align="center">exactly two values of a (like 0 and 5)</Text>
        </Show>
        {/* b = 2: a + b leaves 4 (one less than a multiple of 5), so a leaves 2 */}
        <Show from={b2} to={l5 - 4} up>
          <T x={330} y={425} tex={`b = 2:\\ \\ a \\text{ must leave } 4 ${M} 2 = 2`} size={66} />
        </Show>
        <Show from={a27} to={l5 - 4} up>
          <T x={330} y={525} tex={`a = 2 \\text{ or } 7`} size={66} />
        </Show>
        <Show from={wf(scene, 4, 'four')} to={l5 - 4} up>
          <T x={850} y={525} tex={`2 + 2 = 4`} size={66} />
          <T x={330} y={635} tex={`229{,}999\\text{: digit sum } 40 \\to 5`} size={58} />
        </Show>
        <Show from={wf(scene, 4, 'nine')} to={l5 - 4} up>
          <T x={1270} y={525} tex={`7 + 2 = 9`} size={66} />
          <T x={330} y={730} tex={`729{,}999\\text{: digit sum } 45 \\to 10`} size={58} />
        </Show>
        {/* 9 x 2 = 18 */}
        <Show from={l5}>
          <T x={OCX - 30} y={470} tex={`9 \\times 2 = ${f >= wf(scene, 5, 'eighteen') ? cl(GREEN, '18') : '\\ ?'}`} size={110} center />
        </Show>
        <Show from={wf(scene, 5, 'same answer')} up>
          <Tick x={OCX + 330} y={500} from={wf(scene, 5, 'same answer')} size={80} />
        </Show>
        <Pill x={250} y={700} from={wf(scene, 6, 'when')} fs={50}>long list of sums? pick b first</Pill>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; val: string; from: number; to?: number }> = ({ letter, val, from, to }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: 300, top: 126, display: 'flex', alignItems: 'center', gap: 22, background: SOFT, border: `6px solid ${RED}`, borderRadius: 28, padding: '8px 40px', fontSize: 80, fontWeight: 900, color: RED }}>
      <span style={{ fontSize: 56, color: C.muted }}>{letter}</span>
      {val}
      <span style={{ fontSize: 48, color: RED }}>trap</span>
    </div>
  </Show>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l4 = a(4, 0);
  const l5 = a(5, 0);
  const l6 = a(6, 0);
  const t5: Cell[] = '599999'.split('').map((v, i): Cell => ({ v, k: i > 0 && f >= wf(scene, 3, 'five nines') ? 'red' : 'n' }));
  return (
    <>
      {/* A */}
      <TrapCard letter="A" val="0" from={a(0, 0.02)} to={a(1, 0)} />
      <Show from={wf(scene, 0, 'always')} to={a(1, 0)} up>
        <Text x={300} y={300} w={1500} size={72} weight={900} color={RED}><span style={{ textDecoration: 'line-through' }}>digit sum always +1</span> ?</Text>
      </Show>
      <Show from={wf(scene, 0, 'goes up')} to={a(1, 0)}>
        <Cells cells={[{ v: '9' }]} y={430} cx={700} />
        <Cells cells={[{ v: '0', k: 'red' }]} y={430} cx={1200} />
        <Stage>
          <path d="M 800 505 H 1000" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
          <polygon points="1030,505 994,483 994,527" fill={VIO} />
        </Stage>
        <Under x={1200} text={`${M}9`} color={RED} from={wf(scene, 0, 'up by one')} y={600} />
      </Show>
      {/* D */}
      <TrapCard letter="D" val="20" from={a(1, 0.02)} to={l5} />
      <Show from={wf(scene, 1, 'let b')} to={a(2, 0)} up>
        <Chip x={300} y={300} text="b = 9 allowed?" col={RED} from={wf(scene, 1, 'let b')} fs={64} />
      </Show>
      <Show from={wf(scene, 1, 'nine too')} to={a(2, 0)} up>
        <T x={300} y={440} tex={`18 + 2 = 20`} size={90} />
      </Show>
      <Show from={wf(scene, 2, 'take')} to={l4} dur={10}>
        <Cells cells={t5} y={330} cx={720} w={110} h={130} gap={14} />
        <SumPill x={1160} y={355} text="digit sum 50" from={wf(scene, 2, 'fifty')} />
      </Show>
      <Show from={wf(scene, 3, 'six hundred')} to={l4} dur={10}>
        <Cells cells={'600000'.split('').map((v, i): Cell => ({ v, k: i === 0 ? 'n' : 'red' }))} y={530} cx={720} w={110} h={130} gap={14} />
        <SumPill x={1160} y={555} text="digit sum 6" from={wf(scene, 3, 'sum six', 1)} />
        <Show from={wf(scene, 3, 'forty-four')} up>
          <T x={720} y={720} tex={`50 ${M} 44 = 6`} size={80} center />
        </Show>
        <Cross x={1660} y={430} from={wf(scene, 3, 'so the drop')} size={80} />
      </Show>
      <Show from={wf(scene, 4, 'ninety-nine')} to={l5} dur={10}>
        <Cells cells={[null, ...d('99999')]} y={330} cx={720} w={110} h={130} gap={14} />
        <Show from={wf(scene, 4, 'five nines')} up>
          <Cells cells={[{ v: '1' }, ...d('00000', 'red')]} y={530} cx={720} w={110} h={130} gap={14} />
          <SumPill x={1160} y={355} text="digit sum 45" from={wf(scene, 4, 'five nines')} />
          <SumPill x={1160} y={555} text="digit sum 1" from={wf(scene, 4, 'five nines', 0, 8)} />
        </Show>
        <Cross x={1660} y={430} from={wf(scene, 4, 'again')} size={80} />
      </Show>
      {/* B */}
      <TrapCard letter="B" val="9" from={l5 + 2} to={l6} />
      <Show from={wf(scene, 5, 'only counted')} to={l6} up>
        {[4, 9, 14].map((s, i) => (
          <div key={s} style={{ position: 'absolute', left: 150 + i * 560, top: 320, width: 500, height: 250, boxSizing: 'border-box', borderRadius: 26, background: s === 9 ? C.primarySoft : 'rgba(138,145,160,0.14)', border: `6px solid ${s === 9 ? GREEN : C.muted}`, textAlign: 'center', opacity: s === 9 ? 1 : 0.7 }}>
            <div style={{ display: 'inline-block', marginTop: 20 }}><Tex tex={`a + b = ${s}`} size={64} color={s === 9 ? GREEN : C.muted} /></div>
            <div style={{ fontSize: 72, fontWeight: 900, color: s === 9 ? GREEN : C.muted }}>{s === 4 ? '5' : s === 9 ? '9' : '4'}</div>
          </div>
        ))}
        <Text x={150} y={620} w={1600} size={56} weight={900} color={RED}>forgets the rows for 4 and 14</Text>
      </Show>
      {/* E */}
      <TrapCard letter="E" val="36" from={l6 + 2} />
      <Show from={wf(scene, 6, 'four nines')} up>
        <T x={300} y={330} tex={`9 + 9 + 9 + 9 = 36`} size={100} />
      </Show>
      <Show from={wf(scene, 6, 'a step')} up>
        <Text x={300} y={520} w={1500} size={56} weight={900} color={VIO}>a step on the way, not the count</Text>
      </Show>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <T x={300} y={585} tex="n" size={90} />
    <Cells cells={q(5)} y={565} cx={800} />
    <Pill x={300} y={150} from={wf(scene, 0, 'below')} fs={60}>
      <Tex tex={'n < 100{,}000'} size={64} color="#fff" />
    </Pill>
    <Show from={wf(scene, 1, 'for how')} up>
      <Text x={300} y={320} w={1500} size={64} weight={800}>
        How many <Tex tex="n" size={64} /> have the digit sums of <Tex tex="n" size={64} /> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="n + 1" size={64} /></span> both{' '}
        <span style={{ color: GREEN }}>multiples of 13</span>?
      </Text>
    </Show>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 90, top: 150, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900 }}>
      <Tex tex={'n < 100{,}000'} size={60} color="#fff" />
    </div>
    <Text x={90} y={320} w={1250} size={56} weight={800}>
      How many <Tex tex="n" size={60} /> have the digit sums of <Tex tex="n" size={60} /> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="n + 1" size={60} /></span> both <span style={{ color: GREEN }}>multiples of 13</span>?
    </Text>
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const VAR_CHS = NINE_CHS.slice(0, 6);
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const three = wf(scene, 0, 'three nines');
  const pairs = spread(scene, 3, 'at least', 'and b', 7);
  const six = wf(scene, 4, 'six');
  return (
    <>
      <Show from={0} to={l1} dur={10}>
        <DropTable
          x={300} y={196} w={1000} chs={VAR_CHS} appear={range(6).map((j) => at(scene, 0, 0.02 + 0.01 * j))}
          ringRow={3} ringAt={three}
          crossAt={[three + 8, three + 12, three + 16, null, three + 20, three + 24]}
        />
        <Show from={wf(scene, 0, 'twenty-six')} up>
          <T x={1350} y={476} tex={`26 = 2 \\times 13`} size={64} />
        </Show>
      </Show>
      <Show from={l1} dur={10}>
        <Cells cells={[{ v: 'a' }, { v: 'b', k: 'n' }, { v: '9', k: 'grn' }, { v: '9', k: 'grn' }, { v: '9', k: 'grn' }]} y={125} cx={OCX} h={130} />
        <Chip x={xsOf(5)[4] + W + 50} y={140} text="b ≠ 9" col={RED} from={wf(scene, 1, 'not nine')} fs={52} />
      </Show>
      <Show from={wf(scene, 2, 'three nines')} up>
        <T x={300} y={295} tex={`9 + 9 + 9 = 27`} size={72} />
      </Show>
      <Show from={wf(scene, 2, 'one past')} up>
        <T x={300} y={395} tex={`27 = 26 + 1`} size={72} />
      </Show>
      <Show from={wf(scene, 2, 'so a')} up>
        <T x={300} y={495} tex={`a + b = 13 ${M} 1 ${f >= wf(scene, 2, 'twelve') ? `= ${cl(GREEN, '12')}` : ''}`} size={72} />
      </Show>
      <Show from={wf(scene, 2, 'twelve', 0, 10)} up>
        <Text x={1090} y={508} w={760} size={48} weight={800} color={C.muted}>(next is 26 {M} 1 = 25: too big)</Text>
      </Show>
      {pairs.map((p, i) => (
        <Pair key={i} x={110 + i * 174} y={620} a={3 + i} b={9 - i} from={p} crossAt={i === 0 ? wf(scene, 3, "can't be nine") : undefined} />
      ))}
      <Show from={six} up>
        <Pill x={1400} y={620} from={six} color={GREEN} fs={60}>6 numbers</Pill>
      </Show>
      <Show from={wf(scene, 4, 'six numbers', 0, 20)} up>
        <T x={150} y={745} tex={`\\text{digit sums: } 48{,}999 \\to 39,\\ \\ 49{,}000 \\to 13`} size={56} />
      </Show>
      <Confetti x={1660} y={300} start={lineEnd(scene, 4)} seed={11} />
      <Answer x={1660} y={300} value="6" start={lineEnd(scene, 4)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960;
  const xs = xsOf(4, cx, 120, 16);
  const flip = f >= wf(scene, 1, 'costs');
  return (
    <>
      <Cells cells={d('3599')} y={110} cx={cx} w={120} h={140} gap={16} />
      <Cells cells={[{ v: '3' }, { v: '6', k: flip ? 'grn' : 'n' }, { v: '0', k: flip ? 'red' : 'n' }, { v: '0', k: flip ? 'red' : 'n' }]} y={365} cx={cx} w={120} h={140} gap={16} />
      <PlusArrow n={4} from={wf(scene, 0, 'adding one')} y1={110} y2={365} cx={cx} w={120} gap={16} />
      <Show from={wf(scene, 1, 'costs')}>
        <Under x={xs[3] + 60} text={`${M}9`} color={RED} from={wf(scene, 1, 'costs')} y={508} />
        <Under x={xs[2] + 60} text={`${M}9`} color={RED} from={wf(scene, 1, 'costs', 0, 10)} y={508} />
        <Under x={xs[1] + 60} text="+1" color={GREEN} from={wf(scene, 1, 'gives')} y={508} />
      </Show>
      <Show from={wf(scene, 0, 'unless')} up>
        <div style={{ position: 'absolute', left: 200, top: 605, width: 1600, boxSizing: 'border-box', padding: '8px 30px', borderRadius: 28, background: C.card, border: `5px solid ${GREEN}`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.25 }}>
          Add 1: the digit sum goes up by 1, unless <span style={{ color: RED }}>nines</span> roll over
        </div>
      </Show>
      <Show from={wf(scene, 1, 'carry')} up>
        <div style={{ position: 'absolute', left: 200, top: 717, width: 1600, boxSizing: 'border-box', padding: '10px 40px', borderRadius: 28, background: C.card, border: `5px solid ${VIO}`, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>
          each end-<span style={{ color: RED }}>9</span> costs 9, the carry gives <span style={{ color: GREEN }}>1</span> back
        </div>
      </Show>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  carry: CarryScene,
  'carry-more': CarryMore,
  form: Form,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two rows of six blank tiles, n and n + 1, each with a "digit sum ÷ 5 ?" badge. No answer.
export const Thumb: React.FC = () => {
  const tw = 88;
  const tile = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={tw} height={120} rx={20} fill="rgba(138,145,160,0.14)" stroke={C.muted} strokeWidth={7} strokeDasharray="14 9" />
      <text x={x + tw / 2} y={y + 64} fontSize={70} fontWeight={900} fill={C.muted} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );
  const badge = (y: number) => (
    <g>
      <rect x={60} y={y} width={480} height={84} rx={42} fill="#fff" stroke={RED} strokeWidth={8} />
      <text x={300} y={y + 44} fontSize={56} fontWeight={900} fill={RED} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">digit sum ÷ 5 ?</text>
    </g>
  );
  const label = (y: number, t: string) => (
    <text x={300} y={y} fontSize={72} fontWeight={900} fill={VIO} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Below a', <span key="d" style={{ color: C.red }}>Million?</span>]}>
      <svg viewBox="0 0 600 700" style={{ width: '100%', height: '100%' }}>
        {label(40, 'n')}
        {range(6).map((i) => tile(i * 100 + 6, 90))}
        {badge(225)}
        {label(385, 'n + 1')}
        {range(6).map((i) => tile(i * 100 + 6, 430))}
        {badge(565)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
