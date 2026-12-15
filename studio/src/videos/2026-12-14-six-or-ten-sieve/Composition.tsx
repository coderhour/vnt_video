import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-six-or-ten-sieve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const AMB = '#f5a524';
const AMD = '#b86e00'; // amber for text
const RED = C.red;
const OK = C.green;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number popping into the Venn (local coordinates, centre of the Venn = 0,0). */
const Cnt: React.FC<{ x: number; y: number; at: number; end?: number; size?: number; color: string; children: React.ReactNode }> = ({ x, y, at: a, end = INF, size = 84, color, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, a)})`, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), textShadow: '0 2px 0 rgba(255,255,255,0.7)' }}>
      {children}
    </div>
  );
};

/** The red rubber stamp. */
const Stamp: React.FC<{ x: number; y: number; start?: number; end?: number; text?: string; size?: number; rot?: number; opacity?: number; slam?: boolean }> = ({
  x, y, start = 0, end = INF, text = '× 15', size = 72, rot = -8, opacity = 1, slam = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = slam ? 1 + (1 - Math.min(1, pop(f, start))) * 1.2 : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${p})`, opacity: ease(f, start, 6) * opacity * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      border: `9px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.88)', borderRadius: 22, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 18px rgba(239,67,67,0.25)' }}>
      {text}
    </div>
  );
};

// ---------- the Venn: two equal circles (never sized by their counts) ----------
type VennProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number; long?: boolean;
  labels?: [React.ReactNode, React.ReactNode]; labAt?: [number, number]; labColors?: [string, string];
  lensAt?: number; lensRedAt?: number; flashes?: number[]; ringAt?: number; ringText?: string;
  cutAt?: number; slideAt?: number; dimL?: number; dimR?: number; children?: React.ReactNode;
};
const Venn: React.FC<VennProps> = ({
  cx, cy, s = 1, start = 0, end = INF, long = false, labels, labAt, labColors = [GRN, VIO], lensAt = INF, lensRedAt = INF, flashes = [],
  ringAt = INF, ringText, cutAt = INF, slideAt = INF, dimL = 1, dimR = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const cutP = ease(f, cutAt, 20);
  const slP = ease(f, slideAt, 40);
  const dx = 150 * slP;
  const lensP = ease(f, lensAt, 14) * (1 - cutP);
  const redP = ease(f, lensRedAt, 10) * (1 - cutP);
  const fl = flashes.reduce((a, t) => a + (f >= t && f < t + 16 ? Math.sin((Math.PI * (f - t)) / 16) : 0), 0);
  const ringP = ease(f, ringAt, 14) * (1 - slP);
  const la = labAt ?? [start, start];
  const lab = labels ?? (long ? ['multiples of 6', 'multiples of 10'] : ['× 6', '× 10']);
  const off = long ? 60 * s : 0;
  const ly = cy - s * 230 - 62 - (ringText ? 38 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, opacity: o }}>
        <svg width={1160} height={640} viewBox="-580 -320 1160 640" style={{ position: 'absolute', left: -580, top: -320, overflow: 'visible' }}>
          <defs>
            <clipPath id="vcL"><circle cx={-160} cy={0} r={230} /></clipPath>
            <clipPath id="vcR"><circle cx={160} cy={0} r={230} /></clipPath>
            <mask id="vmL" maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={800}>
              <rect x={-700} y={-400} width={1400} height={800} fill="#fff" />
              <circle cx={160} cy={0} r={231} fill="#000" fillOpacity={cutP} />
            </mask>
            <mask id="vmR" maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={800}>
              <rect x={-700} y={-400} width={1400} height={800} fill="#fff" />
              <circle cx={-160} cy={0} r={231} fill="#000" fillOpacity={cutP} />
            </mask>
          </defs>
          <g transform={`translate(${-dx} 0)`}>
            <circle cx={-160} cy={0} r={230} fill={GRN} fillOpacity={0.17 * dimL} stroke={GRN} strokeOpacity={dimL < 1 ? 0.35 : 1} strokeWidth={9} mask="url(#vmL)" />
            <circle cx={160} cy={0} r={230} fill="none" stroke={GRN} strokeWidth={9} clipPath="url(#vcL)" opacity={cutP} />
          </g>
          <g transform={`translate(${dx} 0)`}>
            <circle cx={160} cy={0} r={230} fill={VIO} fillOpacity={0.17 * dimR} stroke={VIO} strokeOpacity={dimR < 1 ? 0.35 : 1} strokeWidth={9} mask="url(#vmR)" />
            <circle cx={-160} cy={0} r={230} fill="none" stroke={VIO} strokeWidth={9} clipPath="url(#vcR)" opacity={cutP} />
          </g>
          <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.34 * lensP} clipPath="url(#vcL)" />
          <circle cx={160} cy={0} r={230} fill={RED} fillOpacity={0.5 * redP} clipPath="url(#vcL)" />
          <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.6 * Math.min(1, fl)} clipPath="url(#vcL)" />
          <rect x={-414} y={-254} width={828} height={508} rx={254} fill="none" stroke={OK} strokeWidth={9} strokeDasharray="26 16" opacity={ringP} />
        </svg>
        {ringText && ringP > 0.01 && (
          <div style={{ position: 'absolute', left: 414, top: 0, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * ringP})`, opacity: ringP, background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 18px rgba(33,196,93,0.35)' }}>{ringText}</div>
        )}
        {children}
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: cx + (k === 0 ? -1 : 1) * (s * (160 + dx) + off), top: ly, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: labColors[k], opacity: ease(f, la[k], 10) * o }}>
          {lab[k]}
        </div>
      ))}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const RM: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};
const GM = 'rgba(12, 194, 129, 0.2)';
const RMc = 'rgba(239, 67, 67, 0.2)';
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive whole numbers <RM on={m1} color={GM}>less than 1000</RM> are <RM on={m2} color={GM}>multiples of 6 or 10 (or both)</RM>, but <RM on={m3} color={RMc}>not multiples of 15</RM>?
    </div>
  );
};
const VCard: React.FC<{ w: number; sz: number; y?: number }> = ({ w, sz, y = 150 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many positive whole numbers less than 300 are multiples of 6 or 14, but not multiples of 21?
    </div>
  );
};
const CHOICES = ['166', '199', '202', '232', '265'];
type Lit = { i: number; from: number; to?: number; color?: string };
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; lit?: Lit[]; okAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], lit = [], okAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const l = lit.find((q) => q.i === i && f >= q.from && f < (q.to ?? INF));
        const green = i === 1 && f >= okAt;
        const gp = green ? pop(f, okAt) : 1;
        const col = green ? OK : l ? l.color ?? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : l ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${col}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${gp})` }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={920} cy={540} start={0} labAt={[wf(scene, 0, 'six'), wf(scene, 0, 'ten')]} />
    <Stamp x={1520} y={330} start={0} />
    <Chip x={60} y={160} start={wf(scene, 0, 'guess')} color={VIO} size={56}>Guess first!</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'one hundred sixty-six'), wf(scene, 3, 'ninety-nine'), wf(scene, 3, 'two hundred two'), wf(scene, 3, 'thirty-two'), wf(scene, 3, 'sixty-five')];
  return (
    <>
      <QCard w={1180} sz={50} y={150} m1={wf(scene, 1, 'less than')} m2={wf(scene, 1, 'multiples of six')} m3={wf(scene, 2, 'not multiples')} />
      <ChoiceRow x={60} y={450} pulses={pulses} />
      <Venn cx={1560} cy={380} s={0.55} start={0} />
      <Stamp x={1560} y={580} start={0} size={56} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const Tick = ({ x, y, start, ok, children }: { x: number; y: number; start: number; ok: boolean; children: React.ReactNode }) => {
    const f = useCurrentFrame();
    return (
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
        <svg width={60} height={60} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
          {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />}
        </svg>
        {children}
      </div>
    );
  };
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={350} />
      <EqSplit x={100} y={490} parts={[[T`1,\ 2,\ 3,\ \ldots,`, wf(scene, 0, 'one')], [T`999`, wf(scene, 0, 'nine hundred ninety-nine')]]} size={64} />
      <Tick x={100} y={610} start={wf(scene, 1, 'six or ten')} ok>6 or 10 divides it → in</Tick>
      <Tick x={100} y={720} start={wf(scene, 1, 'kicked out')} ok={false}>15 divides it → out</Tick>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={440} />
    <Venn cx={600} cy={720} s={0.5} start={0} />
    <Stamp x={1000} y={730} start={0} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} />
    <Venn cx={600} cy={640} s={0.5} start={0} labels={['× 6', '× 14']} />
    <Stamp x={1000} y={650} start={0} size={56} text="× 21" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const VX = 780;
const VY = 520;
const RX = 1330; // right column
const T6 = (a: number) => <Cnt x={-190} y={-130} at={a} color={GRN}>166</Cnt>;
const T10 = (a: number) => <Cnt x={190} y={-130} at={a} color={VIO}>99</Cnt>;

const Six: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} long start={0}>
      {T6(wf(scene, 1, 'sixty-six'))}
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`6`, wf(scene, 0, 'six')], [T`{}\times 166`, wf(scene, 0, 'one hundred sixty-six')], [T`= 996`, wf(scene, 0, 'nine hundred ninety-six')]]} />
  </>
);

const Ten: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} long start={0} lensAt={wf(scene, 1, 'middle')}>
      {T6(-100)}
      {T10(wf(scene, 0, 'ninety-nine', 0, 0, 1))}
      <Cnt x={0} y={0} at={wf(scene, 1, 'multiples of thirty')} size={52} color={AMD}>× 30</Cnt>
    </Venn>
    <Label x={RX} y={420} center={false} start={wf(scene, 1, 'thirty')} size={52} weight={800} color={AMD}>30, 60, 90, …</Label>
    <EqSplit x={RX} y={300} parts={[[T`10`, wf(scene, 0, 'ten')], [T`{}\times 99`, wf(scene, 0, 'ninety-nine')], [T`= 990`, wf(scene, 0, 'nine hundred ninety')]]} />
  </>
);

const Both: SceneComponent = ({ scene }) => {
  const mid = wf(scene, 1, 'middle');
  const tw = wf(scene, 1, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} long start={0} lensAt={-100} flashes={[mid, tw + 6]} ringAt={wf(scene, 2, 'two hundred thirty-two')} ringText="232">
        {T6(-100)}
        {T10(-100)}
        <Cnt x={0} y={-70} at={-100} size={50} color={AMD}>× 30</Cnt>
        <Cnt x={0} y={40} at={wf(scene, 0, 'thirty-three', 0, 0, 1)} size={80} color={AMD}>33</Cnt>
      </Venn>
      <EqSplit x={RX} y={300} parts={[[T`30`, wf(scene, 0, 'thirty')], [T`{}\times 33`, wf(scene, 0, 'thirty-three')], [T`= 990`, wf(scene, 0, 'nine hundred ninety')]]} />
      <EqSplit x={RX} y={410} parts={[[T`166`, wf(scene, 1, 'one hundred sixty-six')], [T`{}+ 99`, wf(scene, 1, 'ninety-nine')], [T`= 265`, wf(scene, 1, 'two hundred sixty-five')]]} />
      <EqSplit x={RX} y={520} parts={[[T`265`, wf(scene, 2, 'take')], [T`{}- 33`, wf(scene, 2, 'thirty-three')], [T`= 232`, wf(scene, 2, 'two hundred thirty-two')]]} />
    </>
  );
};

const Fifteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'kick');
  const a3 = wf(scene, 2, 'exactly');
  const land = wf(scene, 2, 'middle');
  const sx = f < a3 ? interpolate(f, [a1, a1 + 26], [1760, 1235], clamp) : interpolate(f, [a3, a3 + 22], [1235, VX], clamp);
  const sy = f < a3 ? 520 : interpolate(f, [a3, a3 + 22], [520, 480], clamp);
  const chipAt = wf(scene, 3, 'fifteen');
  // the "15" chip walks up to the Venn, bounces off the outside of the right circle and goes back
  const cxp = interpolate(f, [chipAt, chipAt + 28, chipAt + 40, chipAt + 70], [1560, 1255, 1255, 1500], clamp);
  const cyp = 640 + Math.sin((f - chipAt) / 5) * (f > chipAt + 28 && f < chipAt + 60 ? 14 : 0);
  return (
    <>
      <Venn cx={VX} cy={VY} long start={0} lensAt={-100} lensRedAt={land}>
        {T6(-100)}
        {T10(-100)}
        <Cnt x={0} y={95} at={wf(scene, 2, 'thirty-three')} size={80} color={RED}>33</Cnt>
      </Venn>
      <Stamp x={sx} y={sy} start={a1} slam={false} />
      <Label x={1400} y={470} start={a1 + 20} end={a3} size={96} color={RED}>?</Label>
      <Label x={RX} y={290} center={false} start={wf(scene, 1, 'six and fifteen')} size={48} weight={800}>6 and 15 → × 30</Label>
      <Label x={RX} y={380} center={false} start={wf(scene, 1, 'ten and fifteen')} size={48} weight={800}>10 and 15 → × 30</Label>
      {f >= chipAt && (
        <div style={{ position: 'absolute', left: cxp, top: cyp, transform: 'translate(-50%, -50%)', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '2px 30px', fontSize: 64, fontWeight: 900, opacity: ease(f, chipAt, 6) }}>15</div>
      )}
      <Label x={RX + 20} y={705} center={false} start={wf(scene, 3, 'six')} size={52} color={RED}>6 ✗   10 ✗</Label>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const a2 = wf(scene, 1, 'one hundred ninety-nine');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={VX} cy={VY} long start={0} lensAt={-100} ringAt={-100} ringText="232">
        {T6(-100)}
        {T10(-100)}
        <Cnt x={0} y={0} at={-100} size={80} color={AMD}>33</Cnt>
      </Venn>
      <EqSplit x={RX} y={290} size={64} parts={[[T`232`, 0], [T`{}- 33 =`, wf(scene, 0, 'minus')], [T`199`, a2]]} lastColor={OK} />
      <Chip x={RX} y={440} start={wf(scene, 1, 'choice b')} color={OK} size={64}>B ✓</Chip>
      <Confetti x={1600} y={470} start={end} seed={7} />
      <Chime start={end} />
      <Label x={RX} y={600} center={false} start={wf(scene, 2, 'just')} size={52} color={C.muted}>just under 200</Label>
      <EqSplit x={RX} y={680} parts={[[T`200`, wf(scene, 2, 'two hundred')], [T`{}- 1`, wf(scene, 2, 'one')]]} />
    </>
  );
};

// ---------- solution 2 ----------
const Idea: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={920} cy={440} long start={0} lensAt={-100} cutAt={wf(scene, 0, 'toss')} slideAt={wf(scene, 1, 'list splits')} />
    <Chip x={920} y={690} center start={wf(scene, 0, 'multiples of thirty')} color={RED} soft size={56}>× 30 tossed out</Chip>
  </>
);

const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wf(scene, 2, 'no fifteens');
  const t = wf(scene, 2, 'in either');
  const sx = f < t ? interpolate(f, [h, h + 20], [610, 610], clamp) : interpolate(f, [t, t + 30], [610, 1230], clamp);
  const fadeAt = wf(scene, 2, 'gone');
  return (
    <>
      <Venn cx={920} cy={410} start={0} slideAt={-100} cutAt={-100}
        labels={[<span key="l">× 6, not × 30</span>, <span key="r">× 10, not × 30</span>]}
        labAt={[wf(scene, 0, 'multiples of six'), wf(scene, 1, 'multiples of ten')]} />
      <EqSplit x={400} y={680} parts={[[T`166`, wf(scene, 0, 'one hundred sixty-six')], [T`{}- 33 =`, wf(scene, 0, 'minus')], [T`133`, wf(scene, 0, 'one hundred thirty-three')]]} />
      <EqSplit x={1040} y={680} parts={[[T`99`, wf(scene, 1, 'ninety-nine')], [T`{}- 33 =`, wf(scene, 1, 'minus')], [T`66`, wf(scene, 1, 'sixty-six')]]} />
      <Stamp x={sx} y={420} start={h} end={fadeAt + 20} opacity={0.9} />
      <Chip x={920} y={420} center start={wf(scene, 2, 'multiples of thirty')} color={RED} soft size={52}>× 30 gone</Chip>
    </>
  );
};

const Answer2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={920} cy={410} start={0} slideAt={-100} cutAt={-100} labels={['× 6', '× 10']}>
        <Cnt x={-380} y={0} at={wf(scene, 0, 'one hundred thirty-three')} color={GRN}>133</Cnt>
        <Cnt x={380} y={0} at={wf(scene, 0, 'sixty-six')} color={VIO}>66</Cnt>
      </Venn>
      <EqSplit x={640} y={650} size={64} parts={[[T`133`, wf(scene, 0, 'one hundred thirty-three')], [T`{}+ 66 =`, wf(scene, 0, 'sixty-six')], [T`199`, wf(scene, 1, 'one hundred ninety-nine')]]} lastColor={OK} />
      <Confetti x={1560} y={420} start={end} seed={11} />
      <Chime start={end} />
      <Chip x={920} y={745} center start={wf(scene, 2, 'overlap')} color={GRN} soft size={52}>Overlap = kicked out → two piles</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const to = (i: number) => (i + 1 < scene.lines.length ? at(scene, i + 1) : INF);
  const lit: Lit[] = [
    { i: 4, from: L(0) + 20, to: L(1) },
    { i: 0, from: L(1) + 8, to: L(2) },
    { i: 3, from: L(2) + 8, to: L(3) },
    { i: 0, from: L(3) + 8, to: L(4) },
    { i: 2, from: L(5) + 8 },
  ];
  const VXt = 420, VYt = 600;
  const BX = 860;
  const R = (i: number, children: React.ReactNode) => (
    <Win from={L(i)} to={to(i)}>
      <Card x={60} y={270} w={1800} h={540} start={L(i)} end={to(i)} />
      {children}
    </Win>
  );
  const c4 = wf(scene, 3, 'two hundred thirty-two');
  const c4b = c4 + 24; // after the equation lands (R(3) ends where line 5 starts)
  return (
    <>
      <ChoiceRow x={60} y={150} lit={lit} />
      {R(0, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(0)} end={to(0)} lensAt={L(0)} flashes={[wf(scene, 0, 'middle'), wf(scene, 0, 'middle', 0, 18)]} />
        <Label x={BX} y={380} center={false} start={wf(scene, 0, 'adds')} color={RED} size={60} weight={900}>Both circles added</Label>
        <Label x={BX} y={490} center={false} start={wf(scene, 0, 'never')} color={RED} size={60} weight={900}>middle counted twice</Label>
      </>)}
      {R(1, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(1)} end={to(1)} dimR={0.15} />
        <Strike x={VXt + 56} y={VYt - 0.6 * 230 - 30} w={130} start={wf(scene, 1, 'leaves')} />
        <Label x={BX} y={380} center={false} start={wf(scene, 1, 'only')} color={RED} size={60} weight={900}>Only the multiples of 6</Label>
        <Label x={BX} y={490} center={false} start={wf(scene, 1, 'leaves')} color={RED} size={60} weight={900}>the 10s are left out</Label>
      </>)}
      {R(2, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(2)} end={to(2)} lensAt={L(2)} />
        <Stamp x={VXt + 250} y={VYt} start={wf(scene, 2, 'forgot')} size={56} opacity={0.4} />
        <Strike x={VXt + 130} y={VYt - 6} w={250} start={wf(scene, 2, 'forgot', 0, 10)} />
        <Label x={BX} y={380} center={false} start={wf(scene, 2, 'forgot')} color={RED} size={60} weight={900}>Forgot to kick out the 15s</Label>
      </>)}
      {R(3, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(3)} end={to(3)} lensAt={L(3)} />
        <Chip x={BX} y={360} start={wf(scene, 3, 'sixty-six')} color={RED} soft size={56}>all 66 multiples of 15</Chip>
        <Strike x={BX + 10} y={402} w={620} start={c4b} />
        <EqSplit x={BX} y={520} size={64} parts={[[T`232`, c4], [T`{}- 66 =`, c4 + 8], [T`166`, c4 + 18]]} />
      </>)}
      {R(4, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(4)} end={to(4)} />
        <Chip x={700} y={470} start={wf(scene, 4, 'fifteen')} color={RED} soft size={60}>15 ✗</Chip>
        <Chip x={700} y={600} start={wf(scene, 4, 'forty-five')} color={RED} soft size={60}>45 ✗</Chip>
        <Label x={1000} y={520} center={false} start={wf(scene, 4, 'never')} color={RED} size={60} weight={900}>never on the list</Label>
      </>)}
      {R(5, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(5)} lensAt={L(5)} />
        <EqSplit x={BX} y={340} size={64} parts={[[T`232`, wf(scene, 5, 'took')], [T`{}- 30 =`, wf(scene, 5, 'thirty')], [T`202`, wf(scene, 5, 'two hundred two')]]} />
        <Label x={BX} y={470} center={false} start={wf(scene, 5, 'thirty')} color={RED} size={56} weight={900}>took away the number 30</Label>
        <Strike x={BX} y={510} w={700} start={wf(scene, 5, 'instead')} />
        <Label x={BX} y={600} center={false} start={wf(scene, 5, 'thirty-three')} color={OK} size={56} weight={900}>33 multiples of 30</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={48} />
    <Venn cx={760} cy={600} s={0.8} start={0} labels={['× 6', '× 14']} />
    <Stamp x={1400} y={600} start={wf(scene, 1, 'not')} size={72} text="× 21" slam />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const land = wf(scene, 2, 'also means');
  const sx = interpolate(f, [land - 24, land], [1760, VX], clamp);
  const sy = interpolate(f, [land - 24, land], [300, 450], clamp);
  return (
    <>
      <Venn cx={VX} cy={VY} start={0} labels={['× 6', '× 14']} lensAt={wf(scene, 1, 'both')} lensRedAt={land} ringAt={wf(scene, 1, 'sixty-three')} ringText="63">
        <Cnt x={-190} y={-130} at={wf(scene, 0, 'forty-nine')} color={GRN}>49</Cnt>
        <Cnt x={190} y={-130} at={wf(scene, 0, 'twenty-one')} color={VIO}>21</Cnt>
        <Cnt x={0} y={-60} at={wf(scene, 1, 'forty-two')} end={land} size={50} color={AMD}>× 42</Cnt>
        <Cnt x={0} y={50} at={wf(scene, 1, 'seven')} size={80} color={AMD}>7</Cnt>
      </Venn>
      <Label x={RX} y={290} center={false} start={wf(scene, 2, 'twenty-one with six')} size={48}>21 and 6 → × 42</Label>
      <Label x={RX} y={380} center={false} start={wf(scene, 2, 'twenty-one with fourteen')} size={48}>21 and 14 → × 42</Label>
      <Stamp x={sx} y={sy} start={land - 24} text="× 21" />
      <EqSplit x={RX} y={520} size={64} parts={[[T`63`, wf(scene, 3, 'sixty-three')], [T`{}- 7 =`, wf(scene, 3, 'seven')], [T`56`, wf(scene, 4, 'fifty-six')]]} lastColor={OK} />
      <Confetti x={1600} y={700} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Win from={wf(scene, 0, 'count')} to={L2}>
        <Venn cx={460} cy={560} s={0.6} start={0} lensAt={0} />
        <Label x={1250} y={380} start={wf(scene, 0, 'count')} size={64} weight={900} color={GRN}>Count each group</Label>
        <Label x={1250} y={500} start={wf(scene, 0, 'take the overlap')} size={64} weight={900} color={AMD}>Take the overlap away once</Label>
      </Win>
      <Win from={wf(scene, 1, 'check')} to={L3 + 400}>
        <Venn cx={460} cy={560} s={0.6} start={0} lensAt={0} lensRedAt={0} />
        <Label x={1250} y={380} start={wf(scene, 1, 'check')} size={64} weight={900} color={VIO}>Check the kicked out numbers</Label>
        <Label x={1250} y={500} start={wf(scene, 1, 'here')} size={64} weight={900} color={RED}>Here: the overlap</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun sieving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-six': Six,
  'sol1-ten': Ten,
  'sol1-both': Both,
  'sol1-fifteen': Fifteen,
  'sol1-answer': Answer1,
  'sol2-idea': Idea,
  'sol2-piles': Piles,
  'sol2-answer': Answer2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the Venn with the red stamp slamming on. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="s" style={{ color: RED }}>Keepers</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} viewBox="0 0 660 560" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={225} cy={330} r={165} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={12} />
        <circle cx={435} cy={330} r={165} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 190, top: 70, fontSize: 84, fontWeight: 900, color: GRN, transform: 'translateX(-50%)' }}>× 6</div>
      <div style={{ position: 'absolute', left: 470, top: 70, fontSize: 84, fontWeight: 900, color: VIO, transform: 'translateX(-50%)' }}>× 10</div>
      <div style={{ position: 'absolute', left: 500, top: 500, transform: 'translate(-50%, -50%) rotate(-8deg)', border: `13px solid ${RED}`, color: RED, background: 'rgba(255,255,255,0.94)', borderRadius: 28, padding: '0 34px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(239,67,67,0.3)' }}>× 15</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void ease;
