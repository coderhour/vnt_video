import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { type Pt, Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-borrow-one-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GRN = C.primary;
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const DK = '#333333';
const CX = 500;
const CY = 474;
const PX = 1010;

/** Corners clockwise on screen; corner 1 = left end of the flat top side, corner 2 = its right end. */
const pts = (n: number, cx = CX, cy = CY, r = n === 6 ? 330 : 310): Pt[] =>
  range(n).map((k) => {
    const a = ((-90 - 180 / n + (360 * k) / n) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as Pt;
  });
const P6 = pts(6);
const P9 = pts(9);

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; `skip` = the word inside the phrase to land on. Throws if it isn't said. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

// ---------- building blocks ----------
/** Opacity of a window [a, b). */
const win = (f: number, a: number, b?: number) => ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b - 8, 8));
/** 0→1→0 flash. */
const pulse = (f: number, s: number) => ease(f, s, 6) * (1 - ease(f, s + 14, 16));

const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x = 1000, y, w = 876, start, end, color, style, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...style, opacity: o }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x?: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x = 1000, y, start, end, color = VIO, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, children }) => {
  const o = win(useCurrentFrame(), start, end);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: o }}>{children}</div>;
};

const tx = (s: string) => s.replace(/×/g, '\\times\\;').replace(/÷/g, '\\div\\;').replace(/−/g, '-\\;');
/** An equation whose parts each fade in when spoken (nothing shifts). `last` colours the result. */
const Eq: React.FC<{ x?: number; y: number; parts: [string, number][]; end?: number; size?: number; last?: string }> = ({ x = PX, y, parts, end, size = 64, last }) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || (end !== undefined && f >= end)) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: end === undefined ? 1 : 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={tx(t)} size={size} color={i === parts.length - 1 && last ? last : C.ink} /></span>)}
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x: number; y: number; start: number }> = ({ ok, size = 60, x, y, start }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: ease(useCurrentFrame(), start, 10) }}>
    <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
    <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CHOICES = ['6', '8', '12', '18', '20'];
/** Choice row; `hl` = the right choice and its frame, `bad` = the choice a trap is about right now. */
const CRow: React.FC<{ y: number; pulseAt?: number[]; hl?: [number, number]; bad?: number; start?: number }> = ({ y, pulseAt, hl, bad, start = -10 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', gap: 14, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? pulse(f, pulseAt[i]) : 0;
        const on = hl && hl[0] === i ? ease(f, hl[1], 10) : 0;
        const border = bad === i ? RED : on > 0.01 ? OK : pu > 0.01 ? `rgba(12,194,129,${pu})` : 'transparent';
        return (
          <div key={i} style={{ background: on > 0.01 ? `rgba(33,196,93,${0.38 * on})` : bad === i ? '#fde3e3' : C.card, borderRadius: 18, padding: '6px 14px', width: 164, boxSizing: 'border-box', textAlign: 'center', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${border}`, transform: `scale(${1 + 0.06 * Math.max(pu, on)})` }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ m?: number }> = ({ m }) => (
  <Card y={125} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.28, padding: '16px 30px' }}>
    How many triangles with vertices among the 6 vertices of a convex hexagon share {m === undefined ? 'exactly one side' : <Mark on={m}>exactly one side</Mark>}<br />with the hexagon?
  </Card>
);
const QY = 455; // choices row under the question card

/** Countdown inside the polygon, so the question and choices keep the right side. */
const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: `${CX}px ${CY}px` }}>
    <Countdown scene={scene} seconds={5} x={CX} y={CY + 22} tick={TICK} />
  </div>
);

// ---------- polygon ----------
type DS = { ring?: string; block?: number; cross?: number; ok?: number; big?: number };
const X_ = (x: number, y: number, r: number) => `M ${x - r} ${y - r} L ${x + r} ${y + r} M ${x + r} ${y - r} L ${x - r} ${y + r}`;

/** The polygon with its corner dots. `under` is drawn between the outline and the dots. */
const Poly: React.FC<{ n?: number; dots?: (i: number) => DS; under?: React.ReactNode; over?: React.ReactNode; popAt?: number; numAt?: (i: number) => number }> = ({ n = 6, dots, under, over, popAt, numAt }) => {
  const f = useCurrentFrame();
  const P = n === 6 ? P6 : P9;
  return (
    <Stage>
      <path d={`M ${P.map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" stroke={DK} strokeWidth={5} strokeLinejoin="round" opacity={popAt === undefined ? 1 : ease(f, popAt, 14)} />
      {under}
      {P.map(([x, y], i) => {
        const d = dots?.(i) ?? {};
        const block = d.block ?? 0;
        const cross = d.cross ?? 0;
        const ok = d.ok ?? 0;
        const lx = CX + (x - CX) * (Math.abs(y - CY) > 1 ? 1.3 : 1.17); // clear of the rings and crosses
        const ly = CY + (y - CY) * 1.15;
        return (
          <g key={i}>
            {(d.big ?? 0) > 0.01 && <circle cx={x} cy={y} r={34} fill={GRN} opacity={0.4 * (d.big ?? 0)} />}
            <circle cx={x} cy={y} r={14 * (popAt === undefined ? 1 : pop(f, popAt + 4 + i * 2))} fill={GRN} stroke="#fff" strokeWidth={3} />
            {block > 0.01 && <circle cx={x} cy={y} r={19} fill={AMB} opacity={block} />}
            {d.ring && <circle cx={x} cy={y} r={27} fill="none" stroke={d.ring} strokeWidth={7} />}
            {ok > 0.01 && (
              <g opacity={ok}>
                <circle cx={x} cy={y} r={25} fill={OK} />
                <path d={`M ${x - 11} ${y + 1} L ${x - 3} ${y + 9} L ${x + 12} ${y - 9}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {cross > 0.01 && <path d={X_(x, y, 23)} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={cross} />}
            {numAt && <text x={lx} y={ly + 3} fontSize={54} fontWeight={900} fill={DK} textAnchor="middle" dominantBaseline="central" opacity={ease(f, numAt(i), 8)}>{i + 1}</text>}
          </g>
        );
      })}
      {over}
    </Stage>
  );
};
const NUM = () => -20; // corner numbers already up

const Side: React.FC<{ a: Pt; b: Pt; p?: number; o?: number; color?: string; w?: number }> = ({ a, b, p = 1, o = 1, color = GRN, w = 18 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

/** Violet triangle on corners `t` of P (drawn on as `p` goes 0→1); `green` paints its polygon sides thick green (0→1). */
const Tri: React.FC<{ P?: Pt[]; t: number[]; p?: number; o?: number; green?: number; color?: string }> = ({ P = P6, t, p = 1, o = 1, green = 0, color = VIO }) => {
  if (p <= 0 || o <= 0) return null;
  const V = t.map((k) => P[k]);
  const n = P.length;
  return (
    <g opacity={o}>
      <path d={`M ${V.map((v) => v.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={0.2 * p} />
      {range(3).map((e) => <Side key={e} a={V[e]} b={V[(e + 1) % 3]} p={Math.max(0, Math.min(1, p * 3 - e))} color={color} w={10} />)}
      {range(3).map((e) => {
        const d = (t[e] - t[(e + 1) % 3] + n) % n;
        return d === 1 || d === n - 1 ? <Side key={`g${e}`} a={V[e]} b={V[(e + 1) % 3]} p={green} /> : null;
      })}
    </g>
  );
};

/** Index of the current step: `marks` are the start frames, -1 before the first. */
const stepOf = (f: number, marks: number[]) => marks.reduce((k, m, i) => (f >= m ? i : k), -1);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = wf(scene, 0, 'borrows');
  const p = ease(f, lift, 34);
  // a copy of the upper right side slides out and becomes one side of a loose triangle
  const [a, b] = [P6[1], P6[2]].map(([x, y]) => [x + 480 * p, y + 60 * p] as Pt);
  const tip: Pt = [a[0] + 430, a[1] + 90];
  const loose = ease(f, lift + 30, 14);
  return (
    <>
      <Poly popAt={-14}
        over={
          <>
            <path d={`M ${a.join(' ')} L ${tip.join(' ')} L ${b.join(' ')}`} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="4 22" strokeLinecap="round" opacity={loose} />
            <Side a={a} b={b} o={ease(f, wf(scene, 0, 'triangle') + 4, 10)} w={18 + 8 * pulse(f, lift)} />
          </>
        }
      />
      <Say x={1100} y={640} start={wf(scene, 0, 'how many')} size={84}>How many<span style={{ color: VIO }}> ways?</span></Say>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = wf(scene, 1, 'six corners');
  const pick = wf(scene, 2, 'three of');
  return (
    <>
      <Poly dots={(i) => ({ big: Math.max(pulse(f, c0 + i * 5), i % 2 === 0 ? win(f, pick + i * 5, scene.lines[3].from) : 0) })} />
      <QCard m={wf(scene, 3, 'exactly one side')} />
      <CRow y={QY} start={0} pulseAt={['six', 'eight', 'twelve', 'eighteen', 'twenty'].map((p) => wf(scene, 4, p))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nb = wf(scene, 0, 'are neighbors', 1);
  const two = wf(scene, 0, 'two of its');
  const t2 = wf(scene, 1, 'a triangle');
  const sides = wf(scene, 1, 'two shared');
  const no = wf(scene, 1, "doesn't count");
  return (
    <>
      <Poly
        dots={(i) => ({ big: i < 2 ? win(f, two, t2) : 0 })}
        under={
          <>
            <Side a={P6[0]} b={P6[1]} p={ease(f, nb, 12)} />
            <Tri t={[0, 1, 2]} p={ease(f, t2, 22)} green={ease(f, sides, 12)} />
          </>
        }
        over={<path d={X_(622, 272, 36)} stroke={RED} strokeWidth={18} strokeLinecap="round" opacity={ease(f, no, 10)} />}
      />
      <QCard />
      <CRow y={QY} />
      <Tag y={590} start={nb} color={GRN}>neighbors → shared side</Tag>
      <Tag y={690} start={wf(scene, 1, 'one means')} end={t2} color={VIO}>exactly one = one, no more</Tag>
      <Tag y={690} start={sides} color={RED}>2 shared sides: doesn't count</Tag>
    </>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Poly />
    <QCard />
    <CRow y={QY} />
    <Pause scene={scene} />
  </>
);

// ---------- solution 1 ----------
const Verdict: React.FC<{ n: number; y: number; start: number; at: number; ok?: boolean }> = ({ n, y, start, at, ok = false }) => {
  const f = useCurrentFrame();
  return (
    <Card y={y} start={start} style={{ height: 98, padding: '0 30px', display: 'flex', alignItems: 'center' }}>
      <span style={{ fontSize: 60, fontWeight: 900, width: 90 }}>{n}</span>
      <span style={{ opacity: ease(f, at, 10), color: ok ? OK : RED }}>{ok ? 'works' : 'makes a 2nd shared side'}</span>
      <MarkIcon ok={ok} x={782} y={19} start={at} />
    </Card>
  );
};
const Sol1Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const num = wf(scene, 1, 'one to six');
  const could = ['three', 'four', 'five', 'six'].map((w) => wf(scene, 2, w));
  const out3 = wf(scene, 3, 'out');
  const out6 = wf(scene, 4, 'out');
  const five = wf(scene, 5, 'neither end');
  const both = wf(scene, 5, 'both of them');
  return (
    <>
      <Poly
        numAt={(i) => num + i * 6}
        dots={(i) => {
          const j = i - 2; // corners 3..6
          const gone = (i === 2 && f >= out3) || (i === 5 && f >= out6);
          return {
            big: i < 2 ? win(f, wf(scene, 1, i ? 'and two' : 'corners one', 1), could[0]) : 0,
            ring: j >= 0 && f >= could[j] && !gone ? VIO : undefined,
            block: i === 2 ? win(f, wf(scene, 3, 'right next')) : i === 5 ? win(f, wf(scene, 4, 'right next')) : 0,
            cross: i === 2 ? ease(f, out3, 8) : i === 5 ? ease(f, out6, 8) : 0,
            ok: i === 3 || i === 4 ? ease(f, both, 10) : 0,
          };
        }}
        under={
          <>
            <Tri t={[0, 1, 2]} p={ease(f, L(3), 22)} o={1 - ease(f, L(4), 8)} green={ease(f, wf(scene, 3, 'second shared'), 12)} />
            <Tri t={[0, 1, 5]} p={ease(f, L(4), 22)} o={1 - ease(f, L(5), 8)} green={ease(f, wf(scene, 4, 'second shared'), 12)} />
            <Tri t={[0, 1, 3]} p={ease(f, L(5), 22)} o={f < five ? 1 : 0.55 + 0.45 * ease(f, both, 10)} />
            <Tri t={[0, 1, 4]} p={ease(f, five, 22)} />
            <Side a={P6[0]} b={P6[1]} p={ease(f, wf(scene, 0, 'shared side'), 14)} w={18 + 8 * pulse(f, wf(scene, 1, 'shared side joins'))} />
          </>
        }
      />
      <Card y={130} start={0} color={VIO} style={{ height: 190, padding: '16px 30px', lineHeight: 1.4 }}>
        <div style={{ opacity: ease(f, wf(scene, 0, "let's pick"), 10) }}><span style={{ color: VIO }}>1.</span> pick the shared side</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'then look'), 10) }}><span style={{ color: VIO }}>2.</span> find the third corner</div>
      </Card>
      {[3, 4, 5, 6].map((n, j) => <Verdict key={n} n={n} y={350 + j * 112} start={could[j]} at={[wf(scene, 3, 'second shared'), both, both, wf(scene, 4, 'second shared')][j]} ok={n === 4 || n === 5} />)}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const sixSides = wf(scene, 2, 'six sides');
  const left = wf(scene, 0, 'two corners');
  // line 1: the side steps on twice; line 3: it goes round all six sides, both triangles on each
  const early = Math.max(0, stepOf(f, [0, wf(scene, 0, 'works the'), wf(scene, 0, 'way')]));
  const round = f >= sixSides;
  const k = round ? Math.min(5, Math.floor((f - sixSides) / 18)) : early;
  const v = (d: number) => (k + d) % 6;
  const ans = wf(scene, 3, 'twelve');
  const past = wf(scene, 0, 'neighbor past', 1);
  const first = f < L(1);
  return (
    <>
      <Confetti x={1440} y={560} start={ans} seed={5} />
      <Poly
        numAt={NUM}
        dots={(i) => (first ? { block: i === v(2) || i === v(5) ? 1 : 0, cross: i === v(2) || i === v(5) ? 1 : 0, big: (i === v(2) || i === v(5) ? 0 : i === v(3) || i === v(4) ? win(f, left) : 0), ring: i === v(3) || i === v(4) ? VIO : undefined } : {})}
        under={
          <>
            {!first && !round && <Tri t={[v(0), v(1), v(3)]} p={ease(f, L(1), 20)} />}
            {round && [3, 4].map((d) => <Tri key={d} t={[v(0), v(1), v(d)]} />)}
            <Side a={P6[v(0)]} b={P6[v(1)]} />
          </>
        }
      />
      <Card y={130} start={0} color={GRN} style={{ height: 190, padding: '16px 30px', lineHeight: 1.4 }}>
        <div>every side works the same</div>
        <div style={{ opacity: ease(f, past, 10) }}>neighbors out<span style={{ opacity: ease(f, left, 10), color: VIO }}>, 2 corners left</span></div>
      </Card>
      <Tag y={350} start={wf(scene, 1, 'just one')} color={GRN}>1 shared side each</Tag>
      <Tag x={1000} y={450} start={wf(scene, 1, 'nothing gets')} end={sixSides}>nothing counted twice</Tag>
      <Eq y={450} size={88} last={OK} parts={[['6', sixSides], ['× 2', wf(scene, 2, 'two triangles')], ['=', wf(scene, 2, 'gives')], ['12', ans]]} />
      <Say x={PX} y={575} start={wf(scene, 2, 'two triangles')} color={C.muted}>sides × triangles on each</Say>
      <MarkIcon ok start={ans + 6} size={76} x={1480} y={470} />
      <CRow y={690} hl={[2, wf(scene, 3, 'choice c')]} start={L(2)} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2 ----------
const TRow: React.FC<{ i: number; label: string; val: string; start: number; at: number; good?: boolean }> = ({ i, label, val, start, at, good }) => {
  const f = useCurrentFrame();
  return (
    <Card y={225 + i * 92} start={start} style={{ height: 84, padding: '0 34px', display: 'flex', alignItems: 'center' }}>
      <span style={{ width: 560 }}>{label}</span>
      <span style={{ fontSize: 60, fontWeight: 900, opacity: ease(f, at, 8), color: good ? OK : C.ink }}>{val}</span>
    </Card>
  );
};
const MIX = [[0, 1, 2], [0, 2, 4], [0, 1, 3], [2, 3, 5]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const mix = stepOf(f, MIX.map((_, i) => wf(scene, 0, 'count every') + i * 22));
  const picks = [wf(scene, 1, 'six times'), wf(scene, 1, 'five times'), wf(scene, 1, 'four')];
  const PICK = [0, 2, 3];
  const table = wf(scene, 3, 'three corners');
  const hop0 = wf(scene, 3, 'row');
  const hk = Math.max(0, Math.min(5, Math.floor((f - hop0) / 18)));
  const skip = wf(scene, 4, 'skipping');
  const even = wf(scene, 4, 'two four six');
  const named = ['one three', 'three five', 'five or', 'two four', 'four six', 'six'].map((p) => wf(scene, 4, p));
  const nb = wf(scene, 5, 'all neighbors');
  const cant = wf(scene, 5, "can't happen");
  const ans = wf(scene, 6, 'twelve');
  const rowAt = (i: number) => table - 8 + i * 3; // cross-fades with the equations
  return (
    <>
      <Poly
        numAt={NUM}
        dots={(i) => {
          const j = PICK.indexOf(i);
          const nj = [0, 2, 4, 1, 3, 5].indexOf(i);
          return {
            ring:
              (j >= 0 && f >= picks[j] && f < L(3)) ||
              (f >= hop0 && f < skip && i === hk) ||
              (f < L(5) && f >= named[nj] && (nj < 3 ? f < even : true))
                ? AMB : undefined,
          };
        }}
        under={
          <>
            {mix >= 0 && f < L(1) + 8 && <Tri t={MIX[mix]} o={1 - ease(f, L(1), 8)} />}
            <Tri t={PICK} p={ease(f, picks[2] + 6, 20)} o={1 - ease(f, L(3), 8)} />
            <Tri t={[(hk + 5) % 6, hk, (hk + 1) % 6]} p={ease(f, L(3), 22)} green={ease(f, wf(scene, 3, 'means'), 12)} o={1 - ease(f, skip, 8)} />
            {f < even ? <Tri t={[0, 2, 4]} p={ease(f, skip, 40)} /> : <Tri t={[1, 3, 5]} o={1 - ease(f, L(5), 8)} />}
            <Tri t={[0, 1, 2]} p={ease(f, L(5), 22)} green={ease(f, wf(scene, 5, 'three corners'), 12)} o={1 - ease(f, L(6), 8)} />
            <Side a={P6[2]} b={P6[0]} p={ease(f, nb, 14)} color={RED} w={14} o={1 - ease(f, L(6), 8)} />
            <Tri t={[0, 1, 3]} p={ease(f, L(6), 22)} green={ease(f, L(6) + 16, 12)} />
          </>
        }
        over={
          <>
            {f >= hop0 && f < skip + 8 && <text x={CX} y={CY} fontSize={100} fontWeight={900} fill={VIO} stroke="#fff" strokeWidth={14} paintOrder="stroke" textAnchor="middle" dominantBaseline="central" opacity={1 - ease(f, skip, 8)}>×{hk + 1}</text>}
            <path d={X_((P6[0][0] + P6[2][0]) / 2, (P6[0][1] + P6[2][1]) / 2, 30)} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={win(f, cant, L(6) + 8)} />
          </>
        }
      />
      {/* all triangles */}
      <Card y={130} start={0} end={table} color={VIO} style={{ whiteSpace: 'nowrap', padding: '14px 26px' }}>
        all triangles<span style={{ opacity: ease(f, wf(scene, 0, 'take away'), 10) }}> − unwanted ones</span>
      </Card>
      <Eq y={260} end={table} parts={[['6', picks[0]], ['× 5', picks[1]], ['× 4', picks[2]], ['=', wf(scene, 1, 'is one')], ['120', wf(scene, 1, 'one hundred')]]} />
      <Say x={PX} y={355} start={picks[0]} end={table} color={C.muted}>choices for each corner</Say>
      <Tag y={450} start={wf(scene, 2, 'six orders')} end={table}>each group: 6 orders</Tag>
      <Eq y={550} end={table} parts={[['3', wf(scene, 2, 'three times')], ['× 2', wf(scene, 2, 'two times')], ['× 1', wf(scene, 2, 'one')], ['= 6', wf(scene, 2, 'one') + 10]]} />
      <Eq y={665} end={table} size={72} parts={[['120', wf(scene, 2, 'over six')], ['÷ 6', wf(scene, 2, 'over six', 1)], ['=', wf(scene, 2, "that's twenty")], ['20', wf(scene, 2, 'twenty')]]} />
      {/* sorted by shared sides */}
      <Tag y={130} start={table - 8} color={DK}>all triangles: 20</Tag>
      <TRow i={0} label="3 shared sides" val="0" start={rowAt(0)} at={cant} />
      <TRow i={1} label="2 shared sides" val="6" start={rowAt(1)} at={wf(scene, 3, 'six triangles')} />
      <TRow i={2} label="1 shared side" val="12" start={rowAt(2)} at={ans} good />
      <TRow i={3} label="0 shared sides" val="2" start={rowAt(3)} at={wf(scene, 4, 'two triangles')} />
      <Tag y={620} start={nb} end={L(6)} color={RED}>corners 1 and 3: not neighbors</Tag>
      <Eq y={602} size={80} last={OK} parts={[['20', wf(scene, 6, 'twenty')], ['− 6', wf(scene, 6, 'minus six')], ['− 2', wf(scene, 6, 'minus two')], ['=', wf(scene, 6, 'is twelve')], ['12', ans]]} />
      <MarkIcon ok start={ans + 6} size={72} x={1660} y={622} />
      <Chime at={lineEnd(scene, 6)} />
      <Tag y={728} start={wf(scene, 7, 'the bad cases')}>bad cases sort into groups</Tag>
    </>
  );
};

// ---------- traps ----------
const Trap: React.FC<{ s: number; e?: number; letter: string; value: string; children?: React.ReactNode }> = ({ s, e = Infinity, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null; // hard cut, in step with the chip and the picture; first rows start 10 frames early so they are there at once
  return (
  <Card y={250} start={-10} color={RED} style={{ height: 520, padding: 0 }}>
    <div style={{ position: 'absolute', left: 30, top: 26, background: RED, color: '#fff', borderRadius: 24, padding: '6px 28px', fontSize: 66, fontWeight: 900 }}>
      <span style={{ opacity: 0.85, fontSize: 52, marginRight: 14 }}>{letter}</span>{value}
    </div>
    <MarkIcon ok={false} x={270} y={42} size={66} start={-10} />
    {children}
  </Card>
  );
};
const ALL3 = [[0, 1, 2], [0, 1, 3], [0, 2, 4], [2, 3, 4], [2, 3, 5]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'number six');
  const one = wf(scene, 0, 'one triangle');
  const are2 = wf(scene, 0, 'are two', 1);
  // each switch waits for the trap's own number and leaves the card before it up for 2 s
  const d = wf(scene, 1, 'eighteen') + 15;
  const e = wf(scene, 3, 'twenty');
  const b = wf(scene, 4, 'eight');
  const three = wf(scene, 1, 'three choices');
  const near = wf(scene, 1, 'sit next');
  const second = wf(scene, 2, 'second shared');
  const matter = wf(scene, 3, 'no matter');
  const ek = Math.max(0, Math.min(4, Math.floor((f - e) / 26)));
  const six = wf(scene, 4, 'six plus');
  const two = wf(scene, 4, 'plus two', 1);
  const cur = stepOf(f, [a, d, e, b]);
  return (
    <>
      <Poly
        numAt={NUM}
        dots={(i) => ({
          ring: cur === 1 && f >= three && i >= 3 ? VIO : undefined,
          block: i === 2 && cur === 1 ? ease(f, near, 10) : i === 5 && cur === 1 ? ease(f, second, 10) : 0,
          cross: i === 2 && cur === 1 ? ease(f, near, 10) : 0,
        })}
        under={
          <>
            {cur <= 0 && <Tri t={[0, 1, 3]} p={ease(f, one, 20)} />}
            {cur === 0 && <Tri t={[0, 1, 4]} p={ease(f, are2, 14)} />}
            {cur === 1 && <Tri t={[0, 1, 5]} p={ease(f, near, 22)} />}
            {cur === 1 && <Side a={P6[5]} b={P6[0]} p={ease(f, second, 12)} color={RED} w={18 + 12 * pulse(f, second + 12)} />}
            {cur <= 1 && <Side a={P6[0]} b={P6[1]} />}
            {cur === 2 && <Tri t={ALL3[ek]} green={1} />}
            {cur === 3 && <Tri t={f < two ? [0, 1, 2] : [0, 2, 4]} green={1} />}
          </>
        }
      />
      <CRow y={130} bad={[0, 3, 4, 1][cur]} />
      <Say x={PX} y={290} start={-10} end={a} size={60} color={RED}>What went wrong?</Say>
      <Trap s={a} e={d} letter="A" value="6">
        <Eq x={30} y={150} size={76} parts={[['6', a - 10], ['× 1', one], ['= 6', one + 14]]} />
        <Say x={30} y={262} start={a - 10} color={C.muted}>6 sides<span style={{ opacity: ease(f, one, 10) }}>, only 1 triangle each</span></Say>
        <Say x={30} y={370} start={are2} size={60} color={RED}>each side has 2</Say>
      </Trap>
      <Trap s={d} e={e} letter="D" value="18">
        <Eq x={30} y={150} size={76} parts={[['6', d - 10], ['× 3', three], ['= 18', three + 14]]} />
        <Say x={30} y={262} start={d - 10} color={C.muted}>6 sides<span style={{ opacity: ease(f, three, 10) }}>, 3 choices each: 4, 5, 6</span></Say>
        <Say x={30} y={370} start={near} end={second} size={56}>lets corner 6 in</Say>
        <Say x={30} y={370} start={second} size={56} color={RED}>6 makes a 2nd shared side</Say>
      </Trap>
      <Trap s={e} e={b} letter="E" value="20">
        <Say x={30} y={165} start={e - 10} size={60}>every triangle there is</Say>
        <Say x={30} y={285} start={matter} size={60} color={RED}>2, 1 or 0 shared sides</Say>
      </Trap>
      <Trap s={b} letter="B" value="8">
        <Say x={30} y={155} start={b - 10} size={60} color={RED}>the ones we don't want</Say>
        <Eq x={30} y={255} size={76} parts={[['6', six], ['+\\; 2', two], ['= 8', two + 6]]} />
        <Say x={30} y={375} start={six} color={C.muted}>2 sides: 6</Say>
        <Say x={360} y={375} start={two} color={C.muted}>0 sides: 2</Say>
      </Trap>
    </>
  );
};

// ---------- variant ----------
/** `s1` = card, `n` = "9 corners", `mk` = the triangles line, `s2` = the question. */
const VCard: React.FC<{ s1?: number; n?: number; mk?: number; s2?: number }> = ({ s1 = -10, n = -10, mk = -10, s2 = -10 }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Card y={250} start={s1} style={{ fontWeight: 600, fontSize: 56, padding: '26px 34px', whiteSpace: 'nowrap' }}>
      <div>Convex polygon: <b style={{ opacity: ease(f, n, 10) }}>9 corners</b></div>
      <div style={{ opacity: ease(f, mk, 10) }}>Triangles from its corners</div>
    </Card>
    <Card y={480} start={s2} style={{ fontWeight: 600, fontSize: 56, padding: '26px 34px' }}>
      How many share <b>exactly one side</b> with the polygon?
    </Card>
  </>
  );
};
const YourTurn = () => <Say x={PX} y={135} start={-10} size={76} color={VIO}>Your turn!</Say>;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 0, 'nine corners');
  return (
    <>
      <Poly n={9} popAt={0} dots={(i) => ({ big: pulse(f, nine + i * 4) })} />
      <YourTurn />
      <VCard s1={wf(scene, 0, 'turn')} n={nine} mk={wf(scene, 0, 'make triangles')} s2={scene.lines[1].from} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Poly n={9} />
    <YourTurn />
    <VCard />
    <Pause scene={scene} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nine = wf(scene, 0, 'nine sides');
  const uses = wf(scene, 0, 'two corners');
  const seven = wf(scene, 0, 'seven');
  const out = wf(scene, 1, 'out');
  const five = wf(scene, 1, 'five choices');
  const ans = wf(scene, 3, 'forty');
  const fan = Math.min(4, Math.floor((f - five) / 24));
  return (
    <>
      <Confetti x={1440} y={560} start={ans} seed={9} />
      <Poly
        n={9}
        dots={(i) => ({
          ring: i < 2 ? (f >= uses && f < scene.lines[1].from ? AMB : undefined) : f >= seven && !(f >= out && (i === 2 || i === 8)) ? VIO : undefined,
          block: i === 2 || i === 8 ? ease(f, wf(scene, 1, 'neighbor past'), 10) : 0,
          cross: i === 2 || i === 8 ? ease(f, out, 10) : 0,
        })}
        under={
          <>
            {f >= five && <Tri P={P9} t={[0, 1, 3 + fan]} />}
            <Side a={P9[0]} b={P9[1]} p={ease(f, nine, 14)} />
          </>
        }
      />
      <Tag y={135} start={nine} color={GRN}>9 sides to pick</Tag>
      <Eq y={245} size={76} parts={[['9', wf(scene, 0, 'the side uses')], ['− 2', uses], ['=', wf(scene, 0, 'so seven')], ['7', seven]]} />
      <Say x={1480} y={268} start={seven} color={C.muted}>corners left</Say>
      <Eq y={375} size={76} parts={[['7', out], ['− 2', out + 6], ['=', wf(scene, 1, 'leaves')], ['5', five]]} />
      <Say x={1480} y={398} start={five} color={C.muted}>third corners</Say>
      <Eq y={545} size={92} last={OK} parts={[['9', wf(scene, 2, 'nine sides')], ['× 5', wf(scene, 2, 'times five')], ['=', wf(scene, 2, 'gives')], ['45', ans]]} />
      <Say x={PX} y={670} start={wf(scene, 2, 'times five')} color={C.muted}>sides × third corners</Say>
      <MarkIcon ok start={ans + 6} size={80} x={1500} y={565} />
      <Chime at={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const ends = wf(scene, 0, 'both of its');
  const color = wf(scene, 2, 'color in');
  const k = Math.max(0, Math.min(5, Math.floor((f - color) / 20)));
  const cross = win(f, ends, color) + 0.001;
  const sneak = pulse(f, wf(scene, 1, "can't sneak"));
  return (
    <>
      <Poly
        dots={(i) => ({ block: i === 2 || i === 5 ? cross : 0, cross: i === 2 || i === 5 ? cross : 0, big: i === 2 || i === 5 ? sneak : 0 })}
        under={
          f < color ? (
            <>
              <Tri t={[0, 1, 3]} p={ease(f, L(1), 22)} />
              <Side a={P6[0]} b={P6[1]} p={ease(f, wf(scene, 0, 'shared side'), 14)} />
            </>
          ) : (
            [3, 4].map((d) => <Tri key={d} t={[k, (k + 1) % 6, (k + d) % 6]} green={1} color={[VIO, C.blue, AMB][k % 3]} />)
          )
        }
      />
      <Card y={150} start={0} color={GRN} style={{ padding: '24px 32px', height: 300, fontSize: 56 }}>
        <div style={{ color: GRN }}>The big idea</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'fix the'), 10) }}>1. fix the shared side</div>
        <div style={{ opacity: ease(f, wf(scene, 0, 'keep the'), 10) }}>2. third corner: not next to it</div>
      </Card>
      <Card y={500} start={wf(scene, 1, 'exactly one')} color={VIO} style={{ padding: '24px 32px', fontSize: 56 }}>
        <div>exactly one</div>
        <div style={{ opacity: ease(f, wf(scene, 1, 'make sure'), 10) }}>= one, and never a second</div>
      </Card>
      <SignOff start={wf(scene, 2, 'happy')} text="Happy coloring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-side': Sol1Side,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: one green side and a "?", no triangle ----------
export const Thumb: React.FC = () => {
  const Q = pts(6, 330, 320, 280);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Pick 3', <span key="b" style={{ color: RED }}>Corners</span>]}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${Q.map((p) => p.join(' ')).join(' L ')} Z`} fill="#fff" stroke={DK} strokeWidth={10} strokeLinejoin="round" />
        <Side a={Q[0]} b={Q[1]} w={30} />
        {Q.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={28} fill={VIO} />)}
        <text x={330} y={335} fontSize={300} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};
