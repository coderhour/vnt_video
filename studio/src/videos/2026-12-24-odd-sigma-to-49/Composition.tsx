import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-odd-sigma-to-49';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const NEVER = 99999;
const ODD = C.primary; // odd sums, odd divisors and squares = green
const VIO = C.violet; // doubles: twice a square
const RED = C.red;
const GREY = '#7f869a';
const ODD_SOFT = 'rgba(12,194,129,0.12)';
const VIO_SOFT = 'rgba(123,97,255,0.14)';

// ---------- word cues ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (its nth match); throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let k = -1;
  return words.split(' ').map((w) => {
    k = ws.findIndex(([x], j) => j > k && x === w);
    if (k < 0) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out = NEVER, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Group: React.FC<{ out: number; children: React.ReactNode }> = ({ out, children }) => {
  const o = 1 - ease(useCurrentFrame(), out, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Txt: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.ink, size = 52, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color, lineHeight: 1.3 }}>{children}</Fade>
);

/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const Parts: React.FC<{ x: number; y: number; parts: [React.ReactNode, number][]; size?: number; color?: string; gap?: number; out?: number }> = ({ x, y, parts, size = 64, color = C.ink, gap = 16, out = NEVER }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', fontSize: size, fontWeight: 800, color, opacity: o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', ...fadeUp(f, s, 8) }}>{typeof t === 'string' ? <Tex tex={t} size={size} /> : t}</span>
      ))}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <svg width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fade>
);

const Boxed: React.FC<{ x: number; y: number; start: number; size?: number; children: React.ReactNode }> = ({ x, y, start, size = 60, children }) => (
  <Fade start={start} style={{ left: x, top: y, border: `6px solid ${ODD}`, borderRadius: 24, padding: '14px 40px', background: ODD_SOFT, fontSize: size, fontWeight: 900, lineHeight: 1.4, textAlign: 'center' }}>{children}</Fade>
);

type Kind = 'plain' | 'ok' | 'grey' | 'vio';
const COL: Record<Kind, [string, string]> = { plain: [C.card, C.ink], ok: [ODD, '#ffffff'], grey: ['#e6e8ef', GREY], vio: [VIO, '#ffffff'] };
const Chip: React.FC<{ start: number; kind?: Kind; to?: Kind; toAt?: number; strike?: number; size?: number; pad?: number; children: React.ReactNode }> = ({ start, kind = 'plain', to = kind, toAt = NEVER, strike = NEVER, size = 52, pad = 22, children }) => {
  const f = useCurrentFrame();
  const g = ease(f, toAt, 12);
  const k = ease(f, strike, 10);
  return (
    <div style={{ ...fadeUp(f, start, 10), position: 'relative', background: interpolateColors(g, [0, 1], [COL[kind][0], COL[to][0]]), color: interpolateColors(g, [0, 1], [COL[kind][1], COL[to][1]]), borderRadius: 18, padding: `6px ${pad}px`, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
      {children}
      {k > 0 && <div style={{ position: 'absolute', left: 6, top: '46%', height: 8, width: `calc(${k} * (100% - 12px))`, background: RED, borderRadius: 4, transform: 'rotate(-14deg)' }} />}
    </div>
  );
};
const Chips: React.FC<{ x: number; y: number; gap?: number; out?: number; children: React.ReactNode }> = ({ x, y, gap = 14, out = NEVER, children }) => {
  const o = 1 - ease(useCurrentFrame(), out, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', opacity: o }}>{children}</div>;
};

/** Filled round-cornered label. */
const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color, size = 50, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</Fade>
);

const Pop: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 100, color = C.green, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const s = 1 + 0.2 * Math.sin(Math.min(1, (f - start) / 16) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.56, fontWeight: 900, opacity: p, transform: `scale(${p * s})`, boxShadow: '0 10px 26px rgba(30,40,80,0.18)' }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question, choices, the 6 example ----------
const QCard: React.FC<{ y: number; size: number; max?: number; marks?: [number, number, number] }> = ({ y, size, max = 49, marks = [NEVER, NEVER, NEVER] }) => (
  <div style={{ position: 'absolute', left: 100, top: y, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(useCurrentFrame(), -4) }}>
    For how many whole numbers <Tex tex="n" size={size + 6} /> <Mark on={marks[1]}>from 1 to {max}</Mark> is the <Mark on={marks[0]}>sum of all the positive divisors</Mark> of <Tex tex="n" size={size + 6} /> <Mark on={marks[2]}>odd</Mark>?
  </div>
);

const CHOICES = [4, 7, 10, 11, 12];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; litAt?: number; size?: number }> = ({ x, y, start = -20, pulses, litAt = NEVER, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((v, i) => {
        const on = i === 3 ? ease(f, litAt, 10) : 0;
        const pl = pulses ? ease(f, pulses[i], 6) * (1 - ease(f, pulses[i] + 22, 10)) : 0;
        return (
          <div key={v} style={{ background: interpolateColors(on, [0, 1], [C.card, C.green]), color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 28px', fontSize: size, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 ${6 * pl}px ${VIO}`, transform: `scale(${1 + 0.1 * Math.max(on, pl)})` }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

/** 6, its divisors, their sum, EVEN. */
const Six: React.FC<{ y: number; chipAt?: number[]; sumAt?: number; evenAt?: number }> = ({ y, chipAt = [-20, -20, -20, -20], sumAt = -20, evenAt = -20 }) => (
  <div style={{ position: 'absolute', left: 100, top: y, width: 1130, height: 310, background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <div style={{ position: 'absolute', left: 60, top: 66, fontSize: 130, fontWeight: 900, lineHeight: 1.3 }}>6</div>
    <div style={{ position: 'absolute', left: 220, top: 44, fontSize: 50, fontWeight: 800, color: C.muted, lineHeight: 1.4 }}>divisors</div>
    <div style={{ position: 'absolute', left: 450, top: 36 }}>
      <div style={{ display: 'flex', gap: 16 }}>
        {[1, 2, 3, 6].map((d, i) => <Chip key={d} start={chipAt[i]} kind="grey" to="plain" toAt={-20}>{d}</Chip>)}
      </div>
    </div>
    <Parts x={220} y={175} size={64} parts={[['1 + 2 + 3 + 6', sumAt - 14], ['= 12', sumAt]]} />
    <Tag x={870} y={178} start={evenAt} color={GREY}>EVEN</Tag>
  </div>
);

// ---------- pairing arcs over 1, 3, 9 ----------
const Arcs: React.FC<{ xs: number[]; y: number; nodeAt: number[]; arcAt: number; loopAt: number; labels?: boolean; out?: number }> = ({ xs, y, nodeAt, arcAt, loopAt, labels = true, out = NEVER }) => {
  const f = useCurrentFrame();
  const r = 48;
  const top = y - r;
  const span = xs[2] - xs[0];
  return (
    <Group out={out}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= arcAt && <path d={`M ${xs[0]} ${top} Q ${xs[1]} ${top - span * 0.55} ${xs[2]} ${top}`} pathLength={1} fill="none" stroke={ODD} strokeWidth={8} strokeDasharray={1} strokeDashoffset={1 - ease(f, arcAt, 20)} />}
        {f >= loopAt && <circle cx={xs[1]} cy={top - 28} r={34} pathLength={1} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray={1} strokeDashoffset={1 - ease(f, loopAt, 20)} />}
        {xs.map((x, i) => (
          <g key={x} opacity={ease(f, nodeAt[i], 10)}>
            <circle cx={x} cy={y} r={r} fill={C.card} stroke={i === 1 && f >= loopAt ? VIO : ODD} strokeWidth={7} />
            <text x={x} y={y + 3} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>{[1, 3, 9][i]}</text>
          </g>
        ))}
      </svg>
      {labels && (
        <>
          <Fade start={arcAt + 12} style={{ left: xs[1] - 200, width: 400, textAlign: 'center', top: top - span * 0.275 - 84 }}><Tex tex="1 \times 9 = 9" size={58} color={ODD} /></Fade>
          <Fade start={loopAt + 12} style={{ left: xs[1] - 200, width: 400, textAlign: 'center', top: y + r + 6 }}><Tex tex="3 \times 3 = 9" size={58} color={VIO} /></Fade>
        </>
      )}
    </Group>
  );
};

// ---------- scenes ----------
const HookCard: React.FC<{ x: number; border: string; children: React.ReactNode }> = ({ x, border, children }) => (
  <div style={{ position: 'absolute', left: x, top: 200, width: 640, height: 560, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${border}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', textAlign: 'center' }}>{children}</div>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const twelve = wf(scene, 0, 'twelve');
  const odd = wf(scene, 0, 'odd');
  const divs = wf(scene, 0, 'divisors');
  return (
    <>
      <HookCard x={270} border={f >= twelve + 12 ? GREY : C.line}>
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.35 }}>6</div>
        <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
          {[1, 2, 3, 6].map((d, i) => <Chip key={d} start={divs + 5 * i} kind="grey" to="plain" toAt={-20} size={60}>{d}</Chip>)}
        </div>
        <Fade start={twelve} style={{ left: 60, top: 360, fontSize: 80, fontWeight: 900 }}>sum 12</Fade>
        <Tag x={370} y={374} start={twelve + 12} color={GREY} size={60}>EVEN</Tag>
      </HookCard>
      <HookCard x={1010} border={f >= odd ? ODD : C.line}>
        <div style={{ fontSize: 130, fontWeight: 900, lineHeight: 1.35 }}><Tex tex="n" size={150} /> = ?</div>
        <div style={{ position: 'absolute', left: 80, top: 360, fontSize: 80, fontWeight: 900 }}>sum ?</div>
        <Tag x={350} y={374} start={odd} color={ODD} size={60}>ODD</Tag>
      </HookCard>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard y={210} size={64} marks={[wf(scene, 1, 'add'), wf(scene, 2, 'from'), wf(scene, 2, 'odd')]} />
    <ChoiceRow x={100} y={560} size={68} start={6} pulses={['four', 'seven', 'ten', 'eleven', 'twelve'].map((w) => wf(scene, 3, w))} />
  </>
);

const Q_Y = 130;
const Q_SIZE = 48;
const Asked: SceneComponent = ({ scene }) => {
  const out = wf(scene, 0, 'so six');
  return (
    <>
      <QCard y={Q_Y} size={Q_SIZE} marks={[-100, -100, -100]} />
      <ChoiceRow x={100} y={368} />
      <Six y={505} chipAt={sq(scene, 0, 'one two three six')} sumAt={wf(scene, 0, 'twelve')} evenAt={wf(scene, 0, 'even')} />
      <Fade start={out} style={{ left: 1290, top: 570, border: `6px solid ${ODD}`, background: ODD_SOFT, borderRadius: 28, padding: '20px 40px', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: 1.3 }}>
        Count the<br /><span style={{ color: ODD }}>ODD</span> sums
      </Fade>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; max?: number }> = ({ scene, max }) => (
  <>
    <QCard y={Q_Y} size={Q_SIZE} max={max} marks={[-100, -100, -100]} />
    {max === undefined && <ChoiceRow x={100} y={368} />}
    <Six y={max === undefined ? 505 : 430} />
    <Countdown scene={scene} seconds={5} x={1560} y={596} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} max={300} />;

// ---- sol1-list ----
const LIST = [1, 2, 4, 8, 9, 16, 18];
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const litAt = sq(scene, 1, 'one two four eight nine sixteen eighteen');
  const sqAt = sq(scene, 2, 'one four nine sixteen');
  const dbAt = sq(scene, 2, 'two eight eighteen');
  const from = wf(scene, 0, 'start');
  return (
    <>
      <Txt x={100} y={140} size={54} start={0}>For which <Tex tex="n" size={62} /> is the divisor sum odd?</Txt>
      {range(20).map((k) => {
        const n = k + 1;
        const i = LIST.indexOf(n);
        const lit = i < 0 ? 0 : ease(f, litAt[i], 10);
        const d = [2, 8, 18].indexOf(n);
        const v = d < 0 ? 0 : ease(f, dbAt[d], 10);
        const bg = interpolateColors(v, [0, 1], [interpolateColors(lit, [0, 1], [C.card, ODD]), VIO]);
        return (
          <div key={n} style={{ position: 'absolute', left: 100 + (k % 5) * 126, top: 250 + Math.floor(k / 5) * 118, width: 112, height: 104, borderRadius: 18, background: bg, color: lit > 0.5 ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', opacity: ease(f, from + 4 * k, 10), transform: `scale(${1 + 0.4 * lit * (1 - lit)})` }}>{n}</div>
        );
      })}
      <Txt x={820} y={262} start={wf(scene, 1, 'odd')} size={56}>odd divisor sums:</Txt>
      {f >= litAt[0] && <Pop x={1330} y={245} start={litAt[0]} color={ODD} size={110}>{litAt.filter((t) => f >= t).length}</Pop>}
      <Parts x={820} y={410} size={62} out={sqAt[0] - 10} parts={[[<>4:</>, litAt[2]], ['1 + 2 + 4 = 7', litAt[2] + 6]]} />
      <Parts x={820} y={520} size={62} out={sqAt[0] - 10} parts={[[<>9:</>, litAt[4]], ['1 + 3 + 9 = 13', litAt[4] + 6]]} />
      <Chips x={820} y={400}>
        {[1, 2, 3, 4].map((k, i) => <Chip key={k} start={sqAt[i]} kind="ok"><Tex tex={`${k * k} = ${k}^2`} size={56} /></Chip>)}
      </Chips>
      <Txt x={820} y={495} color={ODD} start={wf(scene, 2, 'squares')}>squares</Txt>
      <Chips x={820} y={600}>
        {[1, 2, 3].map((k, i) => <Chip key={k} start={dbAt[i]} kind="vio"><Tex tex={`${2 * k * k}\\,{=}\\,2\\,{\\times}\\,${k}^2`} size={56} /></Chip>)}
      </Chips>
      <Txt x={820} y={695} color={VIO} start={wf(scene, 2, 'twice')}>twice a square</Txt>
    </>
  );
};

// ---- sol1-parity ----
/** A factor 2 crossed out at frame `at`. */
const Struck: React.FC<{ at: number }> = ({ at }) => {
  const k = ease(useCurrentFrame(), at, 12);
  return (
    <span style={{ position: 'relative' }}>
      <Tex tex="2" size={76} />
      {k > 0 && <span style={{ position: 'absolute', left: -12, top: '48%', width: 70 * k, height: 8, borderRadius: 4, background: RED, transform: 'rotate(-45deg)' }} />}
    </span>
  );
};
const Parity: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const l1 = W(1, 'so');
  const l2 = W(2, 'take');
  const l7 = W(7, 'so');
  const ninety = W(5, 'ninety one');
  const swap = ninety + 64; // the 91 stays up two seconds, then the middle-divisor card takes its place
  const oddAt: Record<number, number> = { 1: W(2, 'one'), 3: W(2, 'three'), 9: W(2, 'nine') };
  const evenAt = W(2, 'odd');
  const strike = [W(3, 'once'), W(3, 'every')];
  return (
    <>
      <Txt x={200} y={190} size={80} start={W(0, 'is that luck')} out={l1}>Is that luck?</Txt>
      <Parts x={200} y={370} size={80} color={ODD} out={l1} parts={[[<>odd + even</>, W(0, 'adding')], [<>= odd</>, W(0, 'odd')]]} />
      <Parts x={200} y={520} size={80} color={GREY} out={l1} parts={[[<>even + even</>, W(0, 'adding') + 20], [<>= even</>, W(0, 'or even')]]} />

      <Txt x={200} y={370} size={76} start={W(1, 'only')} out={l2}>Only the <span style={{ color: ODD }}>odd divisors</span> matter</Txt>
      <Fade start={W(1, 'the sum')} out={l7} style={{ left: 100, top: 140, background: C.card, borderRadius: 26, padding: '14px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 800 }}>
        Divisor sum odd: <Tex tex="n" size={62} /> has an <Mark on={W(1, 'an odd')}>ODD number</Mark> of odd divisors
      </Fade>

      {/* 36 */}
      <Txt x={100} y={278} size={76} start={W(2, 'thirty six')} out={l7}>36:</Txt>
      <Chips x={250} y={284} out={l7}>
        {[1, 2, 3, 4, 6, 9, 12, 18, 36].map((d, i) => (
          <Chip key={d} start={W(2, 'thirty six') + 3 * i} to={d % 2 ? 'ok' : 'grey'} toAt={oddAt[d] ?? evenAt} size={56}>{d}</Chip>
        ))}
      </Chips>
      <Group out={swap}>
        <Parts x={100} y={420} size={76} parts={[['36 =', W(3, 'nine')], [<Struck key="a" at={strike[0]} />, W(3, 'nine')], ['\\times', W(3, 'nine')], [<Struck key="b" at={strike[1]} />, W(3, 'nine')], ['\\times', W(3, 'nine')], [<Tex key="9" tex="9" size={76} color={ODD} />, W(3, 'nine')]]} />
        <Txt x={740} y={438} color={ODD} start={W(3, 'part')}>odd part: 9</Txt>
        <Parts x={100} y={560} size={56} parts={[[<span key="a" style={{ color: ODD }}>3 odd divisors:</span>, W(5, 'three')], [<>an odd count</>, W(5, 'an odd')]]} />
        <Parts x={100} y={700} size={56} parts={[[<>Divisor sum of 36 =</>, W(5, 'the divisors')], [<>91</>, ninety]]} />
        <Tag x={740} y={703} start={ninety + 14} color={ODD}>ODD</Tag>
      </Group>
      <Arcs xs={[1230, 1490, 1750]} y={700} nodeAt={[0, 4, 8].map((d) => W(3, 'nine') + d)} arcAt={W(4, 'one with')} loopAt={W(4, 'three')} out={l7} />
      <Fade start={swap + 10} out={l7} style={{ left: 100, top: 480, width: 900, whiteSpace: 'normal', boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '26px 44px', fontSize: 64, fontWeight: 900, lineHeight: 1.35 }}>
        Only a <span style={{ color: ODD }}>perfect square</span> has a <span style={{ color: VIO }}>middle divisor</span>
      </Fade>
      <Boxed x={200} y={320} start={W(7, 'the sum')} size={64}>
        The divisor sum of <Tex tex="n" size={72} /> is <span style={{ color: ODD }}>odd</span><br />
        exactly when<br />
        the odd part of <Tex tex="n" size={72} /> is a <span style={{ color: ODD }}>perfect square</span>
      </Boxed>
    </>
  );
};

// ---- sol1-shape ----
const Shape: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const XR = 1010;
  return (
    <>
      <Parts x={100} y={140} size={68} parts={[['n =', W(0, 'n')], [<span key="s" style={{ color: ODD }}>odd square</span>, W(0, 'an odd')], [<>× some 2s</>, W(0, 'times')]]} />
      <Txt x={100} y={255} size={54} start={W(1, 'an even')}>even number of 2s</Txt>
      <Parts x={100} y={335} size={62} parts={[['16 = 2 \\times 2 \\times 2 \\times 2', W(1, 'sixteen')]]} />
      <Parts x={100} y={418} size={76} color={ODD} parts={[['16 \\times 9', W(1, 'sixteen')], ['= 12^2', W(1, 'twelve')]]} />
      <Txt x={100} y={522} color={ODD} start={W(1, 'a square')}>a square</Txt>
      <Txt x={XR} y={255} size={54} start={W(2, 'an odd')}>odd number of 2s</Txt>
      <Parts x={XR} y={335} size={62} parts={[['8 = 2 \\times 2 \\times 2', W(2, 'eight')]]} />
      <Parts x={XR} y={418} size={76} color={VIO} parts={[['8 \\times 9', W(2, 'eight')], ['= 2 \\times 6^2', W(2, 'two')]]} />
      <Txt x={XR} y={522} color={VIO} start={W(2, 'twice')}>twice a square</Txt>
      <Boxed x={100} y={612} start={W(3, 'n')} size={60}>
        <Parts2 parts={[[<><Tex tex="n" size={68} /> must be a</>, W(3, 'n')], [<span key="s" style={{ color: ODD }}>square</span>, W(3, 'square')], [<>or <span style={{ color: VIO }}>twice a square</span></>, W(3, 'or twice')]]} />
      </Boxed>
      <Parts x={100} y={760} size={52} parts={[[<>And back: take out the 2s</>, W(4, 'take out')], [<>→ an <span style={{ color: ODD }}>odd square</span> is left</>, W(4, 'an odd')]]} />
      <Mk x={1370} y={764} ok start={W(4, 'left')} />
    </>
  );
};
/** Inline parts (same reveal as Parts, for use inside a box). */
const Parts2: React.FC<{ parts: [React.ReactNode, number][] }> = ({ parts }) => {
  const f = useCurrentFrame();
  return <>{parts.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), marginRight: i < parts.length - 1 ? 18 : 0 }}>{t}</span>)}</>;
};

// ---- count ----
const XL = 100;
const XR = 1010;
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const swap = W(4, 'seven') - 8;
  const eleven = W(5, 'eleven');
  const dAt = W(5, 'choice d');
  const makes = W(0, 'so');
  const dbl = sq(scene, 2, 'doubles two eight eighteen two').slice(1);
  return (
    <>
      <Group out={swap}>
        <Tag x={XL} y={140} start={W(0, 'now')} color={ODD}>squares</Tag>
        <Pop x={XL + 290} y={130} start={W(0, 'seven squares')} color={ODD}>7</Pop>
        <Parts x={XL} y={260} parts={[['7^2', W(0, 'seven')], ['= 49', W(0, 'forty nine')]]} />
        <Mk x={XL + 300} y={268} ok start={W(0, "it's in")} />
        <Chips x={XL} y={390} gap={12}>
          {[1, 4, 9, 16, 25, 36, 49].map((v, i) => <Chip key={v} start={makes + 6 * i} kind="ok" pad={18}>{v}</Chip>)}
        </Chips>
        <Tag x={XR} y={140} start={W(1, 'twice')} color={VIO}>doubles: 2 × k²</Tag>
        <Pop x={XR + 470} y={130} start={W(2, 'four doubles')} color={VIO}>4</Pop>
        <Parts x={XR} y={250} parts={[['2k^2', W(1, 'two')], ['\\le 49', W(1, 'forty nine')]]} />
        <Parts x={XR} y={340} parts={[['k^2', W(1, 'k', 1)], ['\\le 24', W(1, 'twenty four')]]} />
        <Txt x={XR + 300} y={350} size={48} color={C.muted} start={W(1, 'so')}>half of 49 is 24.5</Txt>
        <Parts x={XR} y={430} parts={[['4^2', W(2, 'four')], ['= 16', W(2, 'sixteen')]]} />
        <Mk x={XR + 300} y={438} ok start={W(2, 'sixteen') + 12} />
        <Parts x={XR} y={520} color={RED} parts={[['5^2', W(2, 'five')], ['= 25', W(2, 'twenty five')]]} />
        <Mk x={XR + 300} y={528} ok={false} start={W(2, 'too big')} />
        <Chips x={XR} y={630}>
          {[2, 8, 18, 32].map((v, i) => <Chip key={v} start={dbl[i]} kind="vio">{v}</Chip>)}
        </Chips>
        <Txt x={XL} y={590} size={56} start={W(3, 'no number')}>No number is on both lists</Txt>
        <Txt x={XL} y={750} color={ODD} size={54} start={W(3, 'squares')}>even number of 2s</Txt>
        <Txt x={XR} y={750} color={VIO} size={54} start={W(3, 'doubles')}>odd number of 2s</Txt>
      </Group>
      <Parts x={140} y={270} size={84} gap={30} parts={[[<span key="a" style={{ color: ODD }}>7 squares</span>, W(4, 'seven')], [<>+</>, W(4, 'plus')], [<span key="b" style={{ color: VIO }}>4 doubles</span>, W(4, 'four')], [<>=</>, W(4, 'makes')]]} />
      {f < eleven && <Txt x={1180} y={262} size={96} start={W(4, 'makes')}>?</Txt>}
      <Pop x={1150} y={215} start={eleven} size={230}>11</Pop>
      <Confetti x={1265} y={325} start={eleven} seed={11} />
      <ChoiceRow x={140} y={590} size={68} start={swap + 8} litAt={dAt} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---- sol2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const l4 = W(4, 'a product');
  const l5 = W(5, 'powers');
  const l8 = W(8, "there's one more") + 4;
  const t2 = sq(scene, 2, 'one two four eight times one three nine');
  const rows = [1, 2, 4, 8];
  const cols = [1, 3, 9];
  const m = W(3, 'multiply');
  const cell = (r: number, c: number, start: number, bg: string, fg: string, t: React.ReactNode) => (
    <Fade key={`${r}-${c}`} start={start} style={{ left: 100 + c * 160, top: 402 + r * 88, width: 148, height: 78, borderRadius: 14, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>{t}</Fade>
  );
  const plus = (t: number) => <span style={{ fontSize: 60, fontWeight: 900, opacity: ease(f, t, 8) }}>+</span>;
  const two = sq(scene, 5, 'one two four');
  const termAt = W(5, 'even');
  return (
    <>
      <Group out={l4}>
        <Txt x={100} y={142} size={56} start={W(0, 'one prime')}>Split <Tex tex="n" size={64} /> into prime powers:</Txt>
        <Parts x={860} y={140} size={68} parts={[['72 =', W(0, 'like')], ['8', W(0, 'eight')], ['\\times', W(0, 'times')], ['9', W(0, 'nine')]]} />
        <Parts x={100} y={226} size={52} parts={[[<>divisor sum of 8 × divisor sum of 9</>, W(1, 'the divisor sums')], [<>= divisor sum of 72</>, W(1, 'you get')]]} />
        <Parts x={100} y={302} size={64} gap={12} parts={[['(1', t2[0]], ['+\\, 2', t2[1]], ['+\\, 4', t2[2]], ['+\\, 8)', t2[3]], ['\\times', t2[4]], ['(1', t2[5]], ['+\\, 3', t2[6]], ['+\\, 9)', t2[7]]]} />
        {cell(0, 0, m, 'transparent', C.muted, '×')}
        {cols.map((c, j) => cell(0, j + 1, m, ODD, '#fff', c))}
        {rows.map((r, i) => cell(i + 1, 0, m, VIO, '#fff', r))}
        {rows.flatMap((r, i) => cols.map((c, j) => cell(i + 1, j + 1, m + 14 + 5 * (i * 3 + j), C.card, C.ink, r * c)))}
        <Txt x={830} y={500} size={60} start={W(3, 'every divisor')}>every divisor of 72</Txt>
        <Txt x={830} y={600} size={60} color={ODD} start={W(3, 'exactly once')}>exactly once</Txt>
      </Group>

      <Group out={l5}>
        <Txt x={100} y={200} size={64} start={l4 + 8}>A product is odd only when <Mark on={W(4, 'every')}>EVERY</Mark> factor is odd</Txt>
        <Txt x={100} y={380} size={80} color={ODD} start={W(4, 'every')}>odd × odd = odd</Txt>
        <Txt x={100} y={530} size={80} color={GREY} start={W(4, 'every') + 24}>odd × even = even</Txt>
      </Group>

      <Group out={l8}>
        <Txt x={100} y={140} size={50} color={C.muted} start={l5 + 8}>powers of 2</Txt>
        <Chips x={100} y={215}>
          <Chip start={two[0]} to="ok" toAt={W(5, 'the one')} size={60}>1</Chip>
          {plus(W(5, 'plus'))}
          <Chip start={two[1]} to="grey" toAt={termAt} size={60}>2</Chip>
          {plus(W(5, 'plus', 1))}
          <Chip start={two[2]} to="grey" toAt={termAt} size={60}>4</Chip>
          {plus(W(5, 'and'))}
          <span style={{ fontSize: 60, fontWeight: 900, opacity: ease(f, W(5, 'and'), 8) }}>…</span>
        </Chips>
        <Tag x={660} y={222} start={W(5, 'odd')} color={ODD}>always ODD</Tag>
        <Txt x={100} y={370} size={50} color={C.muted} start={W(6, 'powers')}>powers of 3</Txt>
        <Parts x={100} y={445} color={GREY} parts={[['1 + 3', W(6, 'one')], ['= 4', W(6, 'four')]]} />
        <Tag x={440} y={450} start={W(6, 'even')} color={GREY}>EVEN</Tag>
        <Parts x={100} y={560} color={ODD} parts={[['1 + 3 + 9', W(6, 'one', 1)], ['= 13', W(6, 'thirteen')]]} />
        <Tag x={600} y={565} start={W(6, 'odd')} color={ODD}>ODD</Tag>
        <Txt x={1080} y={370} size={50} color={C.muted} start={W(7, 'any odd')}>any odd prime <Tex tex="p" size={58} /></Txt>
        <Parts x={1080} y={445} parts={[['1 + p + p^2 + \\cdots', W(7, 'prime')]]} />
        <Txt x={1080} y={560} size={54} start={W(7, 'every')}>every term is odd</Txt>
        <Txt x={1080} y={660} size={54} color={ODD} start={W(7, 'the sum')}>odd sum:<br />odd number of terms</Txt>
      </Group>

      <Parts x={100} y={150} size={64} gap={44} parts={[['1 + 3 + 3^2', l8 + 10], [<>3 terms,</>, W(8, 'term')], [<>exponent 2</>, W(8, 'exponent')]]} />
      <Parts x={100} y={290} size={76} parts={[['n =', W(8, 'odd')], ['(\\text{odd primes})^{\\text{even}}', W(8, 'odd')], ['\\times\\;2^{\\text{any}}', W(8, 'two')]]} />
      <Boxed x={100} y={455} start={W(9, 'a square')} size={62}>
        <Parts2 parts={[[<span key="s" style={{ color: ODD }}>a square</span>, W(9, 'a square')], [<>or <span style={{ color: VIO }}>twice a square</span></>, W(9, 'or twice')]]} />
      </Boxed>
      <Mk x={1080} y={485} ok start={W(9, 'again')} />
      <Txt x={1160} y={477} size={56} start={W(9, 'again')}>same 11 numbers</Txt>
      <Fade start={W(9, 'pick')} style={{ left: 100, top: 680, background: C.card, border: `5px solid ${VIO}`, borderRadius: 26, padding: '16px 36px', fontSize: 52, fontWeight: 800 }}>
        <span style={{ color: VIO }}>Pick this way</span> when you like splitting into primes
      </Fade>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => (
  <Fade start={start} style={{ left: x, top: y, width: 850, height: 300, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28 }}>
    <div style={{ position: 'absolute', left: 24, top: -38, background: RED, color: '#fff', borderRadius: 999, padding: '2px 28px', fontSize: 48, fontWeight: 900, lineHeight: 1.3 }}>{head}</div>
    {children}
  </Fade>
);
const Traps: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const [x1, x2, y1, y2] = [80, 980, 168, 528];
  const missD = sq(scene, 1, 'two eight eighteen');
  return (
    <>
      <TrapCard x={x1} y={y1} start={W(0, 'choice')} head="A: 4">
        <Txt x={30} y={48} size={48} start={W(0, 'only')}>only doubles</Txt>
        <Chips x={350} y={44} gap={10}>{[2, 8, 18, 32].map((v, i) => <Chip key={v} start={W(0, 'doubles') + 4 * i} kind="vio" pad={16}>{v}</Chip>)}</Chips>
        <Txt x={30} y={184} size={48} color={RED} start={W(0, 'misses')}>misses squares</Txt>
        <Chips x={410} y={180} gap={12}><Chip start={W(0, 'nine')} kind="ok">9</Chip><Chip start={W(0, 'twenty five')} kind="ok">25</Chip></Chips>
      </TrapCard>
      <TrapCard x={x2} y={y1} start={W(1, 'choice')} head="B: 7">
        <Txt x={24} y={48} size={48} start={W(1, 'only')}>squares</Txt>
        <Chips x={222} y={46} gap={6}>{[1, 4, 9, 16, 25, 36, 49].map((v, i) => <Chip key={v} start={W(1, 'squares') + 4 * i} kind="ok" pad={10} size={50}>{v}</Chip>)}</Chips>
        <Txt x={24} y={184} size={48} color={RED} start={W(1, 'misses')}>misses doubles</Txt>
        <Chips x={410} y={180} gap={12}>{[2, 8, 18].map((v, i) => <Chip key={v} start={missD[i]} kind="vio">{v}</Chip>)}</Chips>
      </TrapCard>
      <TrapCard x={x1} y={y2} start={W(2, 'choice')} head="C: 10">
        <Txt x={30} y={48} size={50} color={RED} start={W(2, 'skipped')}>skips <Tex tex="n = 1" size={58} /></Txt>
        <Parts x={400} y={46} size={60} color={RED} parts={[['11 - 1 = 10', W(2, 'one')]]} />
        <Parts x={30} y={184} size={50} parts={[[<>1: only divisor 1,</>, W(2, 'its only')], [<>sum 1</>, W(2, 'the sum')]]} />
        <Tag x={640} y={178} start={W(2, 'odd')} color={ODD}>ODD</Tag>
      </TrapCard>
      <TrapCard x={x2} y={y2} start={W(3, 'choice')} head="E: 12">
        <Parts x={30} y={40} size={60} parts={[['50', W(3, 'fifty')], ['= 2 \\times 5^2', W(3, 'twice')]]} />
        <Chips x={30} y={180} gap={18}>
          {[48, 49].map((v) => <Chip key={v} start={W(3, 'one step')}>{v}</Chip>)}
          <Chip start={W(3, 'fifty')} kind="vio" strike={W(3, 'forty nine')}>50</Chip>
        </Chips>
        <Txt x={510} y={184} size={48} color={RED} start={W(3, 'stops')}><Tex tex="n" size={56} /> stops at 49</Txt>
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => <QCard y={300} size={68} max={300} marks={[wf(scene, 0, 'the sum'), wf(scene, 0, 'from'), wf(scene, 0, 'odd')]} />;

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const ans = W(3, 'twenty nine');
  return (
    <>
      <Tag x={XL} y={150} start={0} color={ODD}>squares</Tag>
      <Pop x={XL + 290} y={140} start={W(0, 'seventeen squares')} color={ODD}>17</Pop>
      <Parts x={XL} y={280} parts={[['17^2', W(0, 'seventeen')], ['= 289', W(0, 'two hundred')]]} />
      <Mk x={XL + 390} y={288} ok start={W(0, 'two hundred') + 40} />
      <Parts x={XL} y={390} color={RED} parts={[['18^2', W(0, 'eighteen')], ['> 300', W(0, 'too big')]]} />
      <Mk x={XL + 390} y={398} ok={false} start={W(0, 'too big')} />
      <Tag x={XR} y={150} start={W(1, 'for doubles')} color={VIO}>doubles: 2 × k²</Tag>
      <Pop x={XR + 470} y={140} start={W(2, 'twelve doubles')} color={VIO}>12</Pop>
      <Parts x={XR} y={280} parts={[['2k^2 \\le 300', W(1, 'for doubles') + 8], [<>→</>, W(1, 'k')], ['k^2', W(1, 'k')], ['\\le 150', W(1, 'one hundred')]]} />
      <Parts x={XR} y={390} parts={[['12^2', W(1, 'twelve')], ['= 144', W(1, 'one hundred', 1)]]} />
      <Mk x={XR + 390} y={398} ok start={W(1, 'one hundred', 1) + 40} />
      <Parts x={XR} y={500} color={RED} parts={[['13^2', W(2, 'thirteen')], ['= 169', W(2, 'one hundred')]]} />
      <Mk x={XR + 390} y={508} ok={false} start={W(2, 'too big')} />
      <Parts x={XL} y={670} size={84} gap={24} parts={[[<span key="a" style={{ color: ODD }}>17</span>, W(2, 'seventeen')], [<>+</>, W(2, 'plus')], [<span key="b" style={{ color: VIO }}>12</span>, W(2, 'twelve', 1)], [<>=</>, W(2, 'is', 1)]]} />
      {f < ans && <Txt x={XL + 420} y={662} size={92} start={W(2, 'is', 1)}>?</Txt>}
      <Pop x={XL + 420} y={630} start={ans} size={200}>29</Pop>
      <Confetti x={XL + 520} y={730} start={ans} seed={5} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const W = (i: number, p: string) => wf(scene, i, p);
  const n = W(0, 'odd');
  return (
    <>
      <Txt x={390} y={150} size={60} start={0}>Only the <span style={{ color: ODD }}>odd divisors</span> decide odd or even</Txt>
      <Arcs xs={[720, 960, 1200]} y={530} nodeAt={[n, n + 4, n + 8]} arcAt={W(0, 'pair')} loopAt={W(0, 'unless')} />
      <Boxed x={490} y={680} start={W(1, 'a square')} size={66}>
        <Parts2 parts={[[<span key="s" style={{ color: ODD }}>a square</span>, W(1, 'a square')], [<>or <span style={{ color: VIO }}>twice a square</span></>, W(1, 'or twice')]]} />
      </Boxed>
      <SignOff start={W(1, 'you have')} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-parity': Parity,
  'sol1-shape': Shape,
  count: Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: 6 is even; which n is odd? No square or double as an example, no answer.
const ThumbCard: React.FC<{ color: string; head: React.ReactNode; tag: string; children: React.ReactNode }> = ({ color, head, tag, children }) => (
  <div style={{ width: 640, height: 290, boxSizing: 'border-box', background: C.card, border: `8px solid ${color}`, borderRadius: 32, padding: '16px 34px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ height: 120, display: 'flex', alignItems: 'center', fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{head}</div>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: 72, fontWeight: 900 }}>{tag}</div>
    </div>
    <div style={{ height: 96, display: 'flex', alignItems: 'center', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Even', 'or', <span style={{ color: RED }}>odd?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
      <ThumbCard color={GREY} head="6" tag="EVEN">1 + 2 + 3 + 6 = 12</ThumbCard>
      <ThumbCard color={VIO} head={<Tex tex="n" size={120} />} tag="?"><span style={{ color: C.muted }}>1 + … + <Tex tex="n" size={68} /> = ?</span></ThumbCard>
    </div>
  </ThumbFrame>
);
