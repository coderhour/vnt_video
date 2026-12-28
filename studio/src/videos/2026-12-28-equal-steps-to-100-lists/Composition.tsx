import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-equal-steps-to-100-lists';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when it is not there. */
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
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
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
const CAN = '#cfd8e3';
const RIM = '#8d9ab3';

// ---------- small helpers ----------
const At: React.FC<{ x: number; y: number; s: number; center?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, center, w, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...style }}>
      <div style={fadeUp(f, s)}>{children}</div>
    </div>
  );
};
const Lab: React.FC<{ x: number; y: number; s: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, s, size = 48, color = C.ink, center, weight = 800, children }) => (
  <At x={x} y={y} s={s} center={center}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </At>
);
const TexAt: React.FC<{ x: number; y: number; s: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, s, tex, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} s={s} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </At>
);
const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; s: number; color?: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color = GRN, soft, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, transformOrigin: center ? 'center' : 'left center', whiteSpace: 'nowrap', background: soft ? `${color}22` : color, color: soft ? color : '#fff', border: soft ? `3px solid ${color}` : undefined, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
/** A circle with a number in it, centred on (x, y). `strike` draws a red cross-out from that frame. */
const Dot: React.FC<{ x: number; y: number; d?: number; size?: number; text: React.ReactNode; s: number; color?: string; ring?: string; fillc?: string; strike?: number; dim?: number }> = ({ x, y, d = 96, size = 48, text, s, color = VIO, ring, fillc, strike, dim = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  const st = strike !== undefined ? ease(f, strike, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: fillc ?? `${color}1f`, border: `4px solid ${ring ?? color}`, color: ring ?? color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${p})`, opacity: dim }}>
      {text}
      {st > 0 && <div style={{ position: 'absolute', left: -6, top: d / 2 - 3, width: (d + 12) * st, height: 6, background: RED, borderRadius: 3, transform: 'rotate(-35deg)', transformOrigin: `${(d + 12) / 2}px center` }} />}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; color?: string }> = ({ x, y, w, h, s = 0, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `4px solid ${color}` : undefined, ...fadeUp(f, s, 10) }} />;
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// ---------- dot rows ----------
/** Rows of dots (one row per term). `align` centre = a stack, left = a staircase. `colorOf(row, col)` overrides the dot fill. */
const Stack: React.FC<{ rows: number[]; cx: number; top: number; d: number; start: number; per?: number; align?: 'centre' | 'left'; colorOf?: (r: number, c: number) => string | undefined; rimOf?: (r: number, c: number) => string | undefined; dim?: number }> = ({ rows, cx, top, d, start, per = 8, align = 'centre', colorOf, rimOf, dim = 1 }) => {
  const f = useCurrentFrame();
  const widest = Math.max(...rows);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dim }} viewBox="0 0 1920 1080">
      {rows.map((n, r) => {
        const p = ease(f, start + r * per, 8);
        if (p <= 0) return null;
        const x0 = align === 'centre' ? cx - (n * d) / 2 : cx - (widest * d) / 2;
        return (
          <g key={r} opacity={p} transform={`translate(0 ${(1 - p) * -22})`}>
            {range(n).map((c) => (
              <circle key={c} cx={x0 + c * d + d / 2} cy={top + r * d + d / 2} r={d / 2 - 2} fill={colorOf?.(r, c) ?? CAN} stroke={rimOf?.(r, c) ?? RIM} strokeWidth={Math.max(2, d / 16)} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
const STACK = [9, 10, 11, 12, 13, 14, 15, 16];

// ---------- tally card ----------
type TallyVals = Record<number, [string, number] | undefined>;
const Tally: React.FC<{ x: number; y: number; k?: number; s?: number; vals: TallyVals }> = ({ x, y, k = 1, s = 0, vals }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420 * k, background: C.card, borderRadius: 24 * k, padding: `${14 * k}px ${30 * k}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s, 10) }}>
      <div style={{ fontSize: 44 * k, fontWeight: 800, color: MUT }}>count by length</div>
      {[4, 5, 8, 10].map((n) => {
        const v = vals[n];
        const shown = v && f >= v[1];
        const p = v ? pop(f, v[1]) : 0;
        return (
          <div key={n} style={{ display: 'flex', fontSize: 46 * k, fontWeight: 900, lineHeight: 1.25 }}>
            <span style={{ width: 210 * k, color: C.ink }}>n = {n}:</span>
            <span style={{ color: shown ? OK : MUT, display: 'inline-block', transform: shown ? `scale(${lerp(Math.min(p, 1), 0.6, 1)})` : undefined }}>{shown ? v![0] : '?'}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question text (shared) ----------
const QText: React.FC<{ size: number; s1: number; s2: number }> = ({ size, s1, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.35 }}>
      <span style={{ opacity: ease(f, s1, 10) }}>How many increasing arithmetic sequences of positive integers </span>
      <span style={{ opacity: ease(f, s2, 10) }}>have at least three terms and a sum of exactly <Tex tex="100" size={size} />?</span>
    </div>
  );
};
const CHOICE_ITEMS = [18, 19, 20, 21, 24];

/** Prompt card, choices and the example's sum: enters in the intro, stays through the question scene. */
const QuestionCard: React.FC<{ s: number; readAt?: number[] }> = ({ s, readAt }) => {
  const f = useCurrentFrame();
  const now = readAt ? readAt.filter((t) => f >= t).length - 1 : -1;
  return (
    <>
      <Card x={640} y={130} w={1220} h={290} s={s} />
      <div style={{ position: 'absolute', left: 680, top: 160, width: 1140, ...fadeUp(f, s, 10) }}>
        <QText size={50} s1={s} s2={s} />
      </div>
      <Choices x={640} y={470} start={() => s + 6} items={CHOICE_ITEMS.map((v, i) => <span key={v} style={{ color: i === now ? VIO : C.ink }}>{v}</span>)} />
      <TexAt x={360} y={590} s={s} center size={50} tex={T`9+10+\dots+16 = 100`} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = scene.lines[0];
  const per = Math.max(5, Math.floor((l0.frames * 0.8) / 8));
  const d = 46;
  const top = 130;
  const L1 = at(scene, 1, 0);
  const sl = ease(f, L1, 22);
  return (
    <>
      <Stack rows={STACK} cx={lerp(sl, 960, 360)} top={lerp(sl, top, 330)} d={lerp(sl, d, 26)} start={0} per={per} />
      <Win from={0} to={L1}>
        {STACK.map((n, r) => (
          <Lab key={r} x={960 - (n * d) / 2 - 70} y={top + r * d - 2} s={r * per + 6} size={48} color={VIO} center>{n}</Lab>
        ))}
        <Lab x={1370} y={top + 3 * d} s={wf(scene, 0, 'all')} size={48} color={MUT}>each row = one term</Lab>
        <TexAt x={960} y={580} s={wf(scene, 0, 'one hundred')} center size={66} tex={T`9+10+\dots+16 = 100`} />
      </Win>
      <QuestionCard s={L1 + 8} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stack rows={STACK} cx={360} top={330} d={26} start={-100} />
    <QuestionCard s={-100} readAt={[wf(scene, 3, 'choice a'), wf(scene, 3, 'choice b'), wf(scene, 3, 'choice c'), wf(scene, 4, 'choice d'), wf(scene, 4, 'choice e')]} />
  </>
);

// ---------- asked ----------
const HL: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const notes: [string, number][] = [
    [T`n \ge 3`, wf(scene, 0, 'three')],
    [T`\text{every term} \ge 1`, wf(scene, 0, 'positive')],
    [T`\text{step } d \ge 1`, wf(scene, 1, 'step')],
    [T`\text{sum} = 100`, wf(scene, 1, 'one hundred')],
  ];
  return (
    <>
      <Card x={100} y={130} w={1720} h={200} />
      <Choices x={100} y={365} start={() => -30} items={CHOICE_ITEMS} />
      <Stack rows={STACK} cx={1600} top={400} d={26} start={-100} />
      <div style={{ position: 'absolute', left: 150, top: 150, width: 1620, fontSize: 52, fontWeight: 700, lineHeight: 1.5 }}>
        <HL on={wf(scene, 1, 'go up')}>Increasing arithmetic</HL> sequences of <HL on={wf(scene, 0, 'positive')}>positive integers</HL> with <HL on={wf(scene, 0, 'at')}>at least three terms</HL> and a <HL on={wf(scene, 1, 'one hundred')}>sum of exactly 100</HL>.
      </div>
      {notes.map(([tex, s], k) => (
        <At key={k} x={100 + (k % 2) * 480} y={510 + Math.floor(k / 2) * 135} s={s}>
          <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `3px solid ${k === 3 ? VIO : GRN}` }}>
            <Tex tex={tex} size={58} />
          </div>
        </At>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={150} w={1240} h={420} />
    <div style={{ position: 'absolute', left: 100, top: 170, width: 1160 }}>
      <QText size={48} s1={0} s2={0} />
    </div>
    <Choices x={100} y={450} start={() => 0} items={CHOICE_ITEMS} />
    <Stack rows={STACK} cx={680} top={610} d={26} start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-pairs ----------
const PX = [630, 850, 1070, 1290];
const Pairs: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = c(3, 0);
  const first = sq(scene, 0, 'seven ten thirteen sixteen');
  const arc = (a: number, b: number, y: number, lift: number, s: number, dir: number) => {
    const p = ease(f, s, 20);
    return (
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <path d={`M${PX[a]} ${y} Q${(PX[a] + PX[b]) / 2} ${y + dir * lift} ${PX[b]} ${y}`} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    );
  };
  return (
    <>
      {[7, 10, 13, 16].map((v, k) => <Dot key={k} x={PX[k]} y={290} d={110} size={56} text={v} s={first[k]} />)}
      {arc(0, 3, 232, 150, wf(scene, 1, 'seven'), -1)}
      {arc(1, 2, 348, 90, wf(scene, 1, 'ten'), 1)}
      <Lab x={960} y={72} s={wf(scene, 1, 'twenty three')} center size={60} color={OK} weight={900}>23</Lab>
      <Lab x={960} y={394} s={wf(scene, 1, 'twenty three', 0, 0, 1)} center size={60} color={OK} weight={900}>23</Lab>
      {[16, 13, 10, 7].map((v, k) => <Dot key={k} x={PX[k]} y={540} d={110} size={56} text={v} s={wf(scene, 2, 'backwards') + k * 6} color={RIM} />)}
      {PX.map((x, k) => <Lab key={k} x={x} y={596} s={wf(scene, 2, 'every column') + k * 4} center size={52} color={OK} weight={900}>23</Lab>)}
      <Win from={0} to={L3}>
        <TexAt x={960} y={672} s={wf(scene, 2, 'adds')} center size={60} tex={T`4 \times 23 = 92 = 2 \times (7+10+13+16)`} />
      </Win>
      <Win from={L3} to={INF}>
        <TexAt x={960} y={668} s={wf(scene, 3, 'number')} center size={56} tex={T`n \times (\text{first}+\text{last}) = 2 \times \text{sum}`} />
        <TexAt x={960} y={740} s={wf(scene, 3, 'two hundred')} center size={58} color={OK} tex={T`n \times (\text{first}+\text{last}) = 200`} />
      </Win>
    </>
  );
};

// ---------- sol1-lengths ----------
const Lengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ok = [4, 5, 8, 10];
  const okAt = sq(scene, 3, 'four five eight ten');
  return (
    <>
      <TexAt x={160} y={140} s={wf(scene, 0, 'start')} size={62} tex={T`1+2+\dots+n`} />
      <Lab x={760} y={150} s={wf(scene, 0, 'smallest')} size={48} color={MUT}>smallest sum: start 1, step 1</Lab>
      <TexAt x={160} y={250} s={wf(scene, 1, 'ninety')} size={58} color={OK} tex={T`1+2+\dots+13=91`} />
      <Lab x={1010} y={258} s={wf(scene, 1, 'ninety') + 14} size={52} color={OK}>✓ under 100</Lab>
      <TexAt x={160} y={350} s={wf(scene, 1, 'one hundred')} size={58} color={RED} tex={T`1+2+\dots+14=105`} />
      <Lab x={1010} y={358} s={wf(scene, 1, 'too big')} size={52} color={RED}>✗ over 100</Lab>
      <TexAt x={160} y={460} s={wf(scene, 2, 'thirteen')} size={62} tex={T`3 \le n \le 13`} />
      <TexAt x={860} y={460} s={wf(scene, 2, 'two hundred')} size={62} tex={T`n \text{ divides } 200`} />
      {range(11).map((k) => {
        const n = k + 3;
        const good = ok.includes(n);
        const lit = f >= (good ? okAt[ok.indexOf(n)] : wf(scene, 3, 'divide'));
        return <Dot key={n} x={290 + k * 134} y={640} d={92} size={50} text={n} s={wf(scene, 3, 'three') + k * 2} color={good && lit ? OK : MUT} dim={good || !lit ? 1 : 0.4} fillc={good && lit ? `${OK}33` : '#eef0f5'} />;
      })}
    </>
  );
};

// ---------- count5 ----------
const Count5: SceneComponent = ({ scene }) => {
  const s1 = [wf(scene, 1, 'eighteen'), wf(scene, 1, 'eighteen') + 8, wf(scene, 1, 'twenty'), wf(scene, 1, 'up'), wf(scene, 1, 'twenty two')];
  const s9 = [wf(scene, 2, 'two'), wf(scene, 2, 'eleven'), wf(scene, 2, 'eleven') + 12, wf(scene, 2, 'up'), wf(scene, 2, 'thirty eight')];
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', wf(scene, 3, 'nine', 0, 0, 1)] }} />
      <TexAt x={100} y={140} s={wf(scene, 0, 'five times')} size={58} tex={T`5 \times (\text{first}+\text{last}) = 200`} />
      <TexAt x={100} y={235} s={wf(scene, 0, 'forty')} size={58} color={VIO} tex={T`\text{first}+\text{last} = 40`} />
      {[18, 19, 20, 21, 22].map((v, k) => <Dot key={k} x={200 + k * 150} y={400} d={104} size={50} text={v} s={s1[k]} color={v === 20 ? OK : VIO} fillc={v === 20 ? `${OK}33` : undefined} />)}
      <Lab x={1000} y={370} s={wf(scene, 1, 'step one')} size={48} color={MUT}>step 1</Lab>
      <Lab x={660} y={246} s={wf(scene, 1, 'twenty')} size={48} color={OK}>middle: 20</Lab>
      {[2, 11, 20, 29, 38].map((v, k) => <Dot key={k} x={200 + k * 150} y={540} d={104} size={50} text={v} s={s9[k]} color={v === 20 ? OK : VIO} fillc={v === 20 ? `${OK}33` : undefined} />)}
      <Lab x={1000} y={510} s={wf(scene, 2, 'step nine')} size={48} color={MUT}>step 9</Lab>
      {[0, 10, 20, 30, 40].map((v, k) => <Dot key={k} x={200 + k * 150} y={680} d={104} size={50} text={v} s={v === 0 ? wf(scene, 2, 'start') : wf(scene, 2, 'step ten') + k * 4} color={v === 0 ? RED : MUT} dim={v === 0 ? 1 : 0.55} strike={v === 0 ? wf(scene, 2, 'zero') : undefined} />)}
      <Lab x={1000} y={650} s={wf(scene, 2, 'start')} size={48} color={RED}>step 10: starts at 0 ✗</Lab>
      <At x={960} y={235} s={wf(scene, 3, 'nine')}>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>steps 1 to 9</div>
      </At>
    </>
  );
};

// ---------- count4 ----------
const Count4: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = c(2, 0);
  const nx = (v: number) => 740 + (v - 25) * 200;
  const s16 = sq(scene, 2, 'one seventeen thirty forty');
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', wf(scene, 3, 'eight')] }} />
      <TexAt x={100} y={140} s={wf(scene, 0, 'four')} size={54} tex={T`4 \times (\text{first}+\text{last}) = 200`} />
      <TexAt x={830} y={140} s={wf(scene, 0, 'fifty')} size={54} color={VIO} tex={T`\text{first}+\text{last} = 50`} />
      <TexAt x={100} y={235} s={wf(scene, 0, 'fifty', 0, 0, 1)} size={58} color={VIO} tex={T`\text{middle pair} = 50`} />
      <Win from={c(1, 0)} to={L2}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
          <line x1={nx(22.7)} y1={520} x2={nx(27.3)} y2={520} stroke={RIM} strokeWidth={6} strokeLinecap="round" />
          {[23, 24, 25, 26, 27].map((v) => <line key={v} x1={nx(v)} y1={506} x2={nx(v)} y2={534} stroke={RIM} strokeWidth={5} />)}
          {[24, 25].map((v) => (
            <path key={v} d={`M${nx(v) + 8} 612 v18 H${nx(v + 1) - 8} v-18`} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" opacity={ease(f, wf(scene, 1, 'half'), 10)} />
          ))}
        </svg>
        {[23, 24, 25, 26, 27].map((v) => <Lab key={v} x={nx(v)} y={540} s={c(1, 0)} center size={v === 25 ? 56 : 48} color={v === 25 ? OK : MUT} weight={v === 25 ? 900 : 700}>{v}</Lab>)}
        <Dot x={nx(24)} y={440} d={92} size={48} text={24} s={wf(scene, 1, 'side')} />
        <Dot x={nx(26)} y={440} d={92} size={48} text={26} s={wf(scene, 1, 'side')} />
        <Lab x={nx(24.5)} y={636} s={wf(scene, 1, 'half')} center size={48} color={VIO}>½ step</Lab>
        <Lab x={nx(25.5)} y={636} s={wf(scene, 1, 'half')} center size={48} color={VIO}>½ step</Lab>
        <Lab x={740} y={735} s={wf(scene, 1, 'even')} center size={52} color={OK}>whole numbers → the step is even</Lab>
      </Win>
      <Win from={L2} to={INF}>
        {[1, 17, 33, 49].map((v, k) => <Dot key={k} x={300 + k * 180} y={470} d={110} size={54} text={v} s={s16[k]} />)}
        <Lab x={1060} y={440} s={wf(scene, 2, 'sixteen')} size={48} color={MUT}>step 16</Lab>
        <TexAt x={250} y={545} s={wf(scene, 2, 'eighteen')} size={56} color={RED} tex={T`\text{step } 18 \to \text{first} = -2 < 1`} />
      </Win>
      <TexAt x={100} y={640} s={wf(scene, 3, 'two')} size={62} color={OK} tex={T`d = 2, 4, \dots, 16`} />
      <TexAt x={630} y={640} s={wf(scene, 3, 'eight')} size={62} color={OK} tex={T`\to\; 8`} />
    </>
  );
};

// ---------- count8 ----------
const Count8: SceneComponent = ({ scene }) => {
  const [t2, t5, t8, up] = sq(scene, 2, 'two five eight up');
  const s3 = [t2, t5, t8, up, up + 2, up + 4, up + 6, up + 8];
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', -1], 8: ['2', wf(scene, 3, 'two')] }} />
      <TexAt x={100} y={130} s={wf(scene, 0, 'eight')} size={54} tex={T`8 \times (\text{first}+\text{last}) = 200`} />
      <TexAt x={830} y={130} s={wf(scene, 0, 'twenty five')} size={54} color={VIO} tex={T`\text{first}+\text{last} = 25`} />
      <TexAt x={100} y={220} s={wf(scene, 1, 'two first')} size={58} tex={T`2\cdot\text{first} + 7\cdot d = 25`} />
      <TexAt x={100} y={310} s={wf(scene, 1, 'so')} size={56} color={VIO} tex={T`25 \text{ is odd} \to d \text{ is odd}`} />
      {[9, 10, 11, 12, 13, 14, 15, 16].map((v, k) => <Dot key={k} x={190 + k * 108} y={470} d={92} size={48} text={v} s={wf(scene, 2, 'nine') + k * 4} />)}
      <Lab x={1090} y={440} s={wf(scene, 2, 'step one')} size={48} color={MUT}>step 1</Lab>
      {[2, 5, 8, 11, 14, 17, 20, 23].map((v, k) => <Dot key={k} x={190 + k * 108} y={590} d={92} size={48} text={v} s={s3[k]} />)}
      <Lab x={1090} y={560} s={wf(scene, 2, 'step three')} size={48} color={MUT}>step 3</Lab>
      <TexAt x={100} y={680} s={wf(scene, 3, 'thirty five')} size={56} color={RED} tex={T`\text{step } 5:\; 7 \times 5 = 35 > 25`} />
    </>
  );
};

// ---------- count10 ----------
const Count10: SceneComponent = ({ scene }) => {
  const [t1, t3, t5, up] = sq(scene, 1, 'one three five up');
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', -1], 8: ['2', -1], 10: ['1', wf(scene, 1, 'one sequence')] }} />
      <TexAt x={100} y={130} s={wf(scene, 0, 'ten')} size={54} tex={T`10 \times (\text{first}+\text{last}) = 200`} />
      <TexAt x={830} y={130} s={wf(scene, 0, 'twenty')} size={54} color={VIO} tex={T`\text{first}+\text{last} = 20`} />
      <TexAt x={100} y={220} s={wf(scene, 0, 'two first')} size={58} tex={T`2\cdot\text{first} + 9\cdot d = 20`} />
      <TexAt x={100} y={310} s={wf(scene, 0, 'so')} size={56} color={VIO} tex={T`20 \text{ is even} \to d \text{ is even}`} />
      {[1, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((v, k) => <Dot key={k} x={170 + k * 112} y={540} d={92} size={48} text={v} s={k < 3 ? [t1, t3, t5][k] : up + (k - 3) * 2} />)}
      <Lab x={1290} y={510} s={wf(scene, 1, 'step two')} size={48} color={MUT}>step 2</Lab>
      <TexAt x={100} y={650} s={wf(scene, 1, 'step four')} size={56} color={RED} tex={T`\text{step } 4:\; 9 \times 4 = 36 > 20`} />
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [w8, w9, w2, w1] = sq(scene, 0, 'eight nine two one');
  const parts: [number, string][] = [[w8, '8'], [w9, '+9'], [w2, '+2'], [w1, '+1']];
  const sum = parts.filter(([s]) => f >= s).map(([, x]) => x).join('');
  const end = f >= wf(scene, 1, 'twenty') ? T` = \textcolor{#22c55e}{20}` : f >= w1 + 12 ? T` = {?}` : '';
  return (
    <>
      <Tally x={140} y={170} k={1.3} vals={{ 4: ['8', -1], 5: ['9', -1], 8: ['2', -1], 10: ['1', -1] }} />
      <TexAt x={900} y={270} s={w8} size={84} tex={sum + end} />
      <Answer x={1280} y={560} value="20" start={lineEnd(scene, 1)} chime={CHIME} />
      <Chip x={1280} y={690} s={lineEnd(scene, 1)} color={VIO} size={56} center>Choice C</Chip>
    </>
  );
};

// ---------- sol2-blocks ----------
const BLK = [22, 24, 26, 28];
const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const green = f >= wf(scene, 1, 'top row');
  const violet = f >= wf(scene, 1, 'plus one');
  const stepAt = sq(scene, 2, 'zero one two three');
  const d = 52;
  const colorOf = (r: number, col: number) => {
    if (col < 22) return green ? '#b5ecd5' : undefined;
    if (!violet) return undefined;
    return Math.floor((col - 22) / 2) % 2 === 0 ? '#b9acff' : '#d9d1ff';
  };
  const rimOf = (r: number, col: number) => (col < 22 ? (green ? GRN : undefined) : violet ? VIO : undefined);
  return (
    <>
      <Stack rows={BLK} cx={800} top={230} d={d} start={wf(scene, 0, 'build')} per={14} align="left" colorOf={colorOf} rimOf={rimOf} />
      <Lab x={644} y={152} s={wf(scene, 1, 'top row')} center size={48} color={GRN}>top row: 22 dots</Lab>
      <Lab x={1372} y={152} s={wf(scene, 1, 'plus one')} center size={48} color={VIO}>steps: 2 dots each</Lab>
      {[0, 1, 2, 3].map((r) => (
        <Lab key={r} x={1545} y={232 + r * d} s={stepAt[r]} size={48} color={VIO}>{r} {r === 1 ? 'step' : 'steps'}</Lab>
      ))}
      <Lab x={400} y={470} s={wf(scene, 2, 'four top')} size={48} color={GRN}>4 top rows</Lab>
      <Lab x={1190} y={470} s={wf(scene, 2, 'six')} size={48} color={VIO}>0+1+2+3 = 6 steps</Lab>
      <TexAt x={960} y={575} s={wf(scene, 3, 'four')} center size={66} tex={T`4\cdot\text{top} + 6\cdot\text{step} = 100`} />
      <TexAt x={960} y={690} s={wf(scene, 3, 'make')} center size={62} color={OK} tex={T`4\cdot22 + 6\cdot2 = 88 + 12 = 100`} />
    </>
  );
};

// ---------- sol2-table ----------
const TRI = (n: number) => (n * (n - 1)) / 2;
const REASON: Record<number, string> = { 3: '÷3', 6: '÷3', 7: '÷7', 9: '÷9', 11: '÷11', 12: '÷3', 13: '÷13' };
const GOOD = [4, 5, 8, 10];
const Table: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = c(3, 0);
  const L4 = wf(scene, 4, 'a shared'); // the n = 5 card stays up until the rule is spoken
  const failAt = sq(scene, 2, 'three nine eleven twelve thirteen');
  const verdictAt = (n: number) => {
    if (n === 6) return wf(scene, 0, 'but');
    if (n === 7) return wf(scene, 1, 'but');
    if (GOOD.includes(n)) return wf(scene, 2, 'four');
    return failAt[[3, 9, 11, 12, 13].indexOf(n)];
  };
  const dim = ease(f, L3 + 4, 10);
  const hot = (n: number) => (n === 6 && f >= c(0, 0.1) && f < c(1, 0)) || (n === 7 && f >= c(1, 0.1) && f < c(2, 0));
  const rowEl = (n: number, col: number, idx: number) => {
    const x = col === 0 ? 60 : 990;
    const y = 140 + idx * 104;
    const v = verdictAt(n);
    const good = GOOD.includes(n);
    const shown = f >= v;
    const glow = good && f >= v;
    return (
      <div key={n} style={{ position: 'absolute', left: x, top: y, width: 870, height: 90, borderRadius: 20, background: glow ? `${OK}22` : hot(n) ? `${C.amber}33` : C.card, border: `3px solid ${glow ? OK : hot(n) ? C.amber : C.line}`, display: 'flex', alignItems: 'center', padding: '0 24px', whiteSpace: 'nowrap', ...fadeUp(f, 4 + idx * 2, 10) }}>
        <span style={{ width: 175, fontSize: 48, fontWeight: 900 }}>n = {n}</span>
        <Tex tex={T`${n}\cdot\text{top}+${TRI(n)}\cdot\text{step}`} size={48} />
        <span style={{ marginLeft: 'auto', fontSize: 48, fontWeight: 900, color: good ? OK : RED, opacity: shown ? 1 : 0 }}>
          {good ? '✓' : `✗ ${REASON[n]}`}
        </span>
      </div>
    );
  };
  return (
    <>
      <div style={{ opacity: 1 - dim }}>
        {range(6).map((i) => rowEl(i + 3, 0, i))}
        {range(5).map((i) => rowEl(i + 9, 1, i))}
      </div>
      <Win from={L3} to={L4}>
        <Card x={260} y={170} w={1400} h={520} s={L3 + 4} color={OK} />
        <TexAt x={960} y={220} s={wf(scene, 3, 'five tops')} center size={60} tex={T`5\cdot\text{top} + 10\cdot\text{step} = 100`} />
        <TexAt x={960} y={340} s={wf(scene, 3, 'top plus')} center size={60} tex={T`\text{top} + 2\cdot\text{step} = 20`} />
        <TexAt x={960} y={470} s={wf(scene, 3, 'nine again')} center size={72} color={OK} tex={T`\text{step} = 1, 2, \dots, 9 \;\to\; 9`} />
      </Win>
      <Win from={L4} to={INF}>
        <Card x={260} y={200} w={1400} h={400} s={L4} color={VIO} />
        <TexAt x={960} y={250} s={L4} center size={56} tex={T`6\cdot\text{top} + 15\cdot\text{step} = 3\cdot(2\cdot\text{top} + 5\cdot\text{step})`} />
        <Chip x={960} y={420} s={wf(scene, 4, 'lacks')} color={VIO} soft size={50} center>3 doesn't divide 100 → n = 6 is out</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const MiniTally: React.FC<{ s: number; grey: number | null }> = ({ s, grey }) => (
  <>
    {[[4, 8], [5, 9], [8, 2], [10, 1]].map(([n, v], k) => (
      <At key={n} x={100 + k * 440} y={400} s={s + k * 3}>
        <div style={{ width: 380, background: C.card, borderRadius: 22, padding: '10px 30px', border: `3px solid ${grey === n ? RED : C.line}`, fontSize: 52, fontWeight: 900, opacity: grey === n ? 0.5 : 1, textDecoration: grey === n ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 6 }}>
          n = {n}: <span style={{ color: grey === n ? RED : OK }}>{v}</span>
        </div>
      </At>
    ))}
  </>
);
const Ghost: React.FC<{ x: number; y: number; s: number; strike: number; children: React.ReactNode }> = ({ x, y, s, strike, children }) => {
  const f = useCurrentFrame();
  return (
    <At x={x} y={y} s={s}>
      <span style={{ fontSize: 54, fontWeight: 800, color: MUT, textDecoration: f >= strike ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 6 }}>{children}</span>
    </At>
  );
};
const E_ROWS: [number, number, number[]][] = [[4, 18, [-2, 16, 34, 52]], [5, 10, [0, 10, 20, 30, 40]], [8, 5, [-5, 0, 5, 10, 15, 20, 25, 30]], [10, 4, [-8, -4, 0, 4, 8, 12, 16, 20, 24, 28]]];
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L = [c(0, 0), c(1, 0), c(2, 0), c(3, 0), c(4, 0)];
  const head = (letter: string, v: number, s: number) => (
    <Chip x={100} y={140} s={s} color={RED} size={60}>{`Choice ${letter}: ${v}`}</Chip>
  );
  return (
    <>
      <Win from={0} to={L[1]}>
        {head('A', 18, wf(scene, 0, 'eighteen'))}
        <TexAt x={100} y={260} s={wf(scene, 0, 'eighteen')} size={76} color={RED} tex={T`20 - 2 = 18`} />
        <MiniTally s={c(0, 0.3)} grey={f >= wf(scene, 0, 'forgot') ? 8 : null} />
        <Ghost x={100} y={540} s={wf(scene, 0, 'forgot')} strike={wf(scene, 0, 'eight term')}>9, 10, …, 16</Ghost>
        <Ghost x={100} y={640} s={wf(scene, 0, 'forgot') + 6} strike={wf(scene, 0, 'eight term') + 6}>2, 5, 8, …, 23</Ghost>
        <Lab x={760} y={590} s={wf(scene, 0, 'forgot')} size={50} color={RED}>forgot both eight-term lists</Lab>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {head('B', 19, wf(scene, 1, 'nineteen'))}
        <TexAt x={100} y={260} s={wf(scene, 1, 'nineteen')} size={76} color={RED} tex={T`20 - 1 = 19`} />
        <MiniTally s={c(1, 0.3)} grey={f >= wf(scene, 1, 'missed') ? 10 : null} />
        <Ghost x={100} y={560} s={wf(scene, 1, 'missed')} strike={wf(scene, 1, 'ten term')}>1, 3, 5, …, 19</Ghost>
        <Lab x={760} y={570} s={wf(scene, 1, 'missed')} size={50} color={RED}>missed the ten-term list</Lab>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {head('D', 21, wf(scene, 2, 'twenty'))}
        <TexAt x={100} y={260} s={wf(scene, 2, 'twenty', 0, 0, 0)} size={76} color={RED} tex={T`20 + 1 = 21`} />
        <MiniTally s={c(2, 0.3)} grey={null} />
        {[0, 10, 20, 30, 40].map((v, k) => <Dot key={k} x={160 + k * 140} y={620} d={100} size={50} text={v} s={wf(scene, 2, 'kept') + k * 3} color={v === 0 ? RED : MUT} dim={v === 0 ? 1 : 0.6} strike={v === 0 ? wf(scene, 2, 'starts') : undefined} />)}
        <Lab x={880} y={590} s={wf(scene, 2, 'kept') + 10} size={50} color={RED}>starts at 0 ✗</Lab>
      </Win>
      <Win from={L[3]} to={INF}>
        {head('E', 24, wf(scene, 3, 'twenty'))}
        <TexAt x={100} y={260} s={wf(scene, 3, 'twenty')} size={76} color={RED} tex={T`20 + 4 = 24`} />
        <MiniTally s={c(3, 0.2)} grey={null} />
        {E_ROWS.map(([n, d, v], k) => {
          const red = f >= wf(scene, 4, 'start') + 6 * k;
          const first = red ? T`\textcolor{#ef4343}{${v[0] < 0 ? `-${-v[0]}` : v[0]}}` : `${v[0] < 0 ? `-${-v[0]}` : v[0]}`;
          const rest = v.slice(1, 4).map((x) => (x < 0 ? `-${-x}` : `${x}`)).join(',\\ ');
          const tail = n > 4 ? T`,\ \dots` : '';
          return <TexAt key={n} x={100} y={520 + k * 80} s={wf(scene, 3, 'kept') + k * 12} size={54} tex={T`${n}\text{ terms, step }${d}:\; ${first},\ ${rest}${tail}`} />;
        })}
        <Lab x={950} y={150} s={wf(scene, 4, 'every term')} size={52} color={RED}>every term ≥ 1</Lab>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s?: number }> = ({ s = 0 }) => (
  <>
    <Chip x={100} y={150} s={s} color={GRN} size={58}>Your turn!</Chip>
    <Card x={100} y={270} w={1240} h={330} s={s + 4} />
    <At x={150} y={300} s={s + 6} w={1140}>
      <div style={{ whiteSpace: 'normal', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
        Same rules, but now the sum is <span style={{ color: VIO, fontWeight: 900 }}><Tex tex="40" size={64} /></span>. How many sequences?
        <div style={{ fontSize: 48, color: MUT }}>At least 3 terms, every term ≥ 1.</div>
      </div>
    </At>
  </>
);
const Variant: SceneComponent = () => <VCard />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L2 = c(2, 0), L3 = c(3, 0), L4 = c(4, 0);
  const r5 = sq(scene, 2, 'one two three');
  const r4 = sq(scene, 3, 'two four six');
  const [w4, w5, w8] = sq(scene, 1, 'four five eight');
  const wN = (n: number) => (n === 4 ? w4 : n === 5 ? w5 : w8);
  const row = (vals: number[], y: number, s: number, label: string) => (
    <>
      {vals.map((v, k) => <Dot key={k} x={190 + k * 130} y={y} d={76} size={48} text={v} s={s + k * 3} />)}
      <Lab x={190 + vals.length * 130} y={y - 28} s={s} size={48} color={MUT}>{label}</Lab>
    </>
  );
  return (
    <>
      <TexAt x={100} y={130} s={wf(scene, 0, 'number')} size={58} tex={T`n\times(\text{first}+\text{last}) = 80`} />
      <TexAt x={100} y={215} s={wf(scene, 1, 'forty five')} size={52} color={RED} tex={T`1+2+\dots+9 = 45 > 40`} />
      <TexAt x={960} y={215} s={wf(scene, 1, 'eight')} size={52} tex={T`3 \le n \le 8`} />
      {range(6).map((k) => {
        const n = k + 3;
        const g = n === 4 || n === 5 || n === 8;
        const lit = g && f >= wN(n);
        return <Dot key={n} x={250 + k * 140} y={330} d={80} size={50} text={n} s={wf(scene, 1, 'three') + k * 2} color={lit ? OK : MUT} ring={lit ? OK : MUT} fillc={lit ? `${OK}33` : '#eef0f5'} dim={1} />;
      })}
      <Win from={L2} to={L3}>
        <Lab x={100} y={410} s={wf(scene, 2, 'eight')} size={48} color={VIO}>5 terms: middle = 8</Lab>
        {row([6, 7, 8, 9, 10], 520, r5[0], 'step 1')}
        {row([4, 6, 8, 10, 12], 600, r5[1], 'step 2')}
        {row([2, 5, 8, 11, 14], 680, r5[2], 'step 3')}
      </Win>
      <Win from={L3} to={L4}>
        <Lab x={100} y={410} s={wf(scene, 3, 'twenty')} size={48} color={VIO}>4 terms: first + last = 20</Lab>
        {row([7, 9, 11, 13], 520, r4[0], 'step 2')}
        {row([4, 8, 12, 16], 600, r4[1], 'step 4')}
        {row([1, 7, 13, 19], 680, r4[2], 'step 6')}
      </Win>
      <Win from={L4} to={INF}>
        <TexAt x={100} y={420} s={wf(scene, 4, 'ten')} size={56} tex={T`\text{first}+\text{last} = 10`} />
        <TexAt x={100} y={505} s={wf(scene, 4, 'but')} size={54} tex={T`2\cdot\text{first} + 7\cdot\text{step} = 10`} />
        <TexAt x={100} y={590} s={wf(scene, 4, 'no')} size={52} color={RED} tex={T`\text{step } 1:\; 2\cdot\text{first} = 3 \text{ (odd)}`} />
        <TexAt x={100} y={670} s={wf(scene, 4, 'step')} size={52} color={RED} tex={T`\text{step } 2:\; 7\cdot2 = 14 > 10`} />
      </Win>
      <Chip x={100} y={750} s={wf(scene, 2, 'three', 0, 0, 1)} color={VIO} soft size={48}>5 terms: 3</Chip>
      <Chip x={560} y={750} s={wf(scene, 3, 'three')} color={VIO} soft size={48}>4 terms: 3</Chip>
      <Chip x={1040} y={740} s={wf(scene, 4, 'six')} color={OK} size={60}>3 + 3 = 6</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Card x={200} y={170} w={1520} h={530} s={0} color={VIO} />
      <Lab x={960} y={210} s={c(0, 0.15)} center size={56} color={VIO} weight={900}>Pair the ends</Lab>
      <TexAt x={960} y={320} s={wf(scene, 0, 'number')} center size={72} tex={T`n\times(\text{first}+\text{last}) = 2\times\text{sum}`} />
      <Lab x={960} y={480} s={wf(scene, 1, 'find')} center size={56} color={GRN} weight={900}>find the lengths that fit</Lab>
      <Lab x={960} y={565} s={wf(scene, 1, 'then')} center size={56} color={GRN} weight={900}>then count the steps for each</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-lengths': Lengths,
  count5: Count5,
  count4: Count4,
  count8: Count8,
  count10: Count10,
  'sol1-total': Total,
  'sol2-blocks': Blocks,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-row dot stack with a red "?". No count, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot', 'Every', <span key="s" style={{ color: RED }}>List</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg style={{ position: 'absolute', left: 0, top: 120 }} width={660} height={420} viewBox="0 0 660 420">
        {STACK.map((n, r) => range(n).map((col) => <circle key={`${r}-${col}`} cx={330 - (n * 40) / 2 + col * 40 + 20} cy={r * 40 + 20 + 40} r={18} fill={CAN} stroke={RIM} strokeWidth={3} />))}
      </svg>
      <div style={{ position: 'absolute', left: 230, top: -20, fontSize: 200, fontWeight: 900, color: RED, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
