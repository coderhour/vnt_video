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

export const SLUG = '2026-12-24-ten-or-twelve-not-fifteen';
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

const X30 = -130; // left edge of the × 30 region (blobAt): the pile "× 10, not × 30" ends here
// ---------- the Venn: two equal circles (never sized by their counts) ----------
const LONG: [string, string] = ['multiples of 10', 'multiples of 12'];
type VennProps = {
  cx: number; cy: number; s?: number; start?: number; end?: number;
  labels?: [React.ReactNode, React.ReactNode]; labAt?: [number, number];
  lensAt?: number; flashes?: number[]; ringAt?: number; ringText?: string;
  cutAt?: number; cutL?: number; slideAt?: number; dimR?: number; blobAt?: number; children?: React.ReactNode;
};
const Venn: React.FC<VennProps> = ({
  cx, cy, s = 1, start = 0, end = INF, labels, labAt, lensAt = INF, flashes = [], ringAt = INF, ringText, cutAt = INF, cutL = 70, slideAt = INF, dimR = 1, blobAt = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  const hc = Math.sqrt(Math.max(0, 230 * 230 - (cutL + 160) ** 2)); // half height of the left circle at the straight cut
  const cutP = ease(f, cutAt, 20);
  const slP = ease(f, slideAt, 40);
  const dx = 150 * slP;
  const lensP = ease(f, lensAt, 14) * (1 - cutP);
  const fl = flashes.reduce((a, t) => a + (f >= t && f < t + 16 ? Math.sin((Math.PI * (f - t)) / 16) : 0), 0);
  const ringP = ease(f, ringAt, 14) * (1 - slP);
  const blobP = ease(f, blobAt, 24);
  const la = labAt ?? [start, start];
  const lab = labels ?? ['× 10', '× 12'];
  const off = labels === LONG ? 60 * s : 0;
  const ly = cy - s * 230 - 74 - (ringText ? 26 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `scale(${s})`, opacity: o }}>
        <svg width={1160} height={640} viewBox="-580 -320 1160 640" style={{ position: 'absolute', left: -580, top: -320, overflow: 'visible' }}>
          <defs>
            <clipPath id="vcL"><circle cx={-160} cy={0} r={230} /></clipPath>
            <clipPath id="vcR"><circle cx={160} cy={0} r={230} /></clipPath>
            {/* the × 30 / × 70 blob grows leftwards from the lens side */}
            <clipPath id="vcB"><rect x={70 - 200 * blobP} y={-240} width={200 * blobP + 10} height={480} /></clipPath>
            <mask id="vmL" maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={800}>
              <rect x={-700} y={-400} width={1400} height={800} fill="#fff" />
              <circle cx={160} cy={0} r={231} fill="#000" fillOpacity={cutP} />
              <rect x={cutL} y={-400} width={600} height={800} fill="#000" fillOpacity={cutP} />
            </mask>
            <mask id="vmR" maskUnits="userSpaceOnUse" x={-700} y={-400} width={1400} height={800}>
              <rect x={-700} y={-400} width={1400} height={800} fill="#fff" />
              <circle cx={-160} cy={0} r={231} fill="#000" fillOpacity={cutP} />
            </mask>
          </defs>
          <g transform={`translate(${-dx} 0)`}>
            <circle cx={-160} cy={0} r={230} fill={GRN} fillOpacity={0.17} stroke={GRN} strokeWidth={9} mask="url(#vmL)" />
            {cutL < 70
              ? <line x1={cutL} y1={-hc} x2={cutL} y2={hc} stroke={GRN} strokeWidth={9} strokeLinecap="round" opacity={cutP} />
              : <circle cx={160} cy={0} r={230} fill="none" stroke={GRN} strokeWidth={9} clipPath="url(#vcL)" opacity={cutP} />}
          </g>
          <g transform={`translate(${dx} 0)`}>
            <circle cx={160} cy={0} r={230} fill={VIO} fillOpacity={0.17 * dimR} stroke={VIO} strokeOpacity={dimR < 1 ? 0.35 : 1} strokeWidth={9} mask="url(#vmR)" />
            <circle cx={-160} cy={0} r={230} fill="none" stroke={VIO} strokeWidth={9} clipPath="url(#vcR)" opacity={cutP} />
          </g>
          <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.34 * lensP} clipPath="url(#vcL)" />
          <circle cx={160} cy={0} r={230} fill={AMB} fillOpacity={0.6 * Math.min(1, fl)} clipPath="url(#vcL)" />
          {blobP > 0 && (
            <g clipPath="url(#vcL)">
              <g clipPath="url(#vcB)">
                <circle cx={-160} cy={0} r={224} fill={RED} fillOpacity={0.24} stroke={RED} strokeWidth={12} strokeDasharray="22 12" />
              </g>
              <line x1={70 - 200 * blobP} y1={-228} x2={70 - 200 * blobP} y2={228} stroke={RED} strokeWidth={9} strokeDasharray="22 12" />
            </g>
          )}
          <rect x={-414} y={-254} width={828} height={508} rx={254} fill="none" stroke={OK} strokeWidth={9} strokeDasharray="26 16" opacity={ringP} />
        </svg>
        {ringText && ringP > 0.01 && (
          <div style={{ position: 'absolute', left: 414, top: 0, transform: `translate(-50%, -50%) scale(${0.6 + 0.4 * ringP})`, opacity: ringP, background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 18px rgba(33,196,93,0.35)' }}>{ringText}</div>
        )}
        {children}
      </div>
      {[0, 1].map((k) => (
        <div key={k} style={{ position: 'absolute', left: cx + (k === 0 ? -1 : 1) * (s * (160 + dx + (k === 0 && cutL < 70 ? 80 : 0)) + off), top: ly, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: k === 0 ? GRN : VIO, opacity: ease(f, la[k], 10) * o }}>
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
const CardBox: React.FC<{ w: number; sz: number; children: React.ReactNode }> = ({ w, sz, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};
const QCard: React.FC<{ w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <CardBox w={w} sz={sz}>
    How many whole numbers from <RM on={m1} color={GM}>1 to 1000</RM> are <RM on={m2} color={GM}>multiples of 10 or 12</RM> but <RM on={m3} color={RMc}>not multiples of 15</RM>?
  </CardBox>
);
const VCard: React.FC<{ w: number; sz: number }> = ({ w, sz }) => (
  <CardBox w={w} sz={sz}>Whole numbers from 1 to 500: multiples of 14 or 20, but not multiples of 35?</CardBox>
);
const CHOICES = ['117', '134', '150', '167', '183'];
type Lit = { i: number; from: number; to?: number };
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; lit?: Lit[]; okAt?: number }> = ({ x, y, pulses = [], lit = [], okAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const l = lit.find((q) => q.i === i && f >= q.from && f < (q.to ?? INF));
        const green = i === 1 && f >= okAt;
        const col = green ? OK : l ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ background: green ? OK : l ? 'rgba(239,67,67,0.14)' : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${col}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? pop(f, okAt) : 1})` }}>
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
    <Venn cx={920} cy={540} start={0} labels={LONG} labAt={[wf(scene, 0, 'ten'), wf(scene, 0, 'twelve')]} />
    <Stamp x={1520} y={330} start={wf(scene, 0, 'fifteen')} slam />
    <Chip x={60} y={160} start={wf(scene, 0, 'how many')} color={VIO}>How many?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['seventeen', 'thirty-four', 'fifty', 'sixty-seven', 'eighty-three'].map((w) => wf(scene, 3, w));
  return (
    <>
      <QCard w={1180} sz={52} m1={wf(scene, 1, 'from one')} m2={wf(scene, 1, 'multiples of ten')} m3={wf(scene, 2, 'not multiples')} />
      <ChoiceRow x={60} y={480} pulses={pulses} />
      <Venn cx={1560} cy={380} s={0.55} start={0} />
      <Stamp x={1560} y={600} start={0} size={56} />
    </>
  );
};

// ---------- asked ----------
const Tick: React.FC<{ y: number; start: number; color: string; mark: string; children: React.ReactNode }> = ({ y, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <div style={{ width: 68, height: 68, borderRadius: 34, background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark}</div>
      {children}
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={380} />
    <Tick y={520} start={wf(scene, 0, 'gets in')} color={GRN} mark="✓">10 or 12 divides it → in</Tick>
    <Tick y={630} start={wf(scene, 0, 'kicked out')} color={RED} mark="✗">15 divides it → out</Tick>
    <Tick y={740} start={wf(scene, 1, 'both')} color={AMD} mark="1">10 and 12 both → counts once</Tick>
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} />
    <ChoiceRow x={60} y={380} />
    <Venn cx={600} cy={690} s={0.55} start={0} />
    <Stamp x={1070} y={700} start={0} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={586} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} />
    <Venn cx={600} cy={640} s={0.6} start={0} labels={['× 14', '× 20']} />
    <Stamp x={1070} y={650} start={0} size={56} text="× 35" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const VX = 740;
const VY = 540;
const RX = 1300; // right column
const L100 = (a: number) => <Cnt x={-250} y={-20} at={a} color={GRN}>100</Cnt>;
const R83 = (a: number) => <Cnt x={215} y={-20} at={a} color={VIO}>83</Cnt>;

const Ten: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG} start={0}>
      {L100(wf(scene, 1, 'one hundred'))}
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`10`, wf(scene, 0, 'ten times')], [T`{}\times 100`, wf(scene, 0, 'one hundred')], [T`= 1000`, wf(scene, 0, 'one thousand')]]} />
  </>
);

const Twelve: SceneComponent = ({ scene }) => (
  <>
    <Venn cx={VX} cy={VY} labels={LONG} start={0} lensAt={wf(scene, 1, 'middle')}>
      {L100(-100)}
      {R83(wf(scene, 0, 'eighty-three'))}
      <Cnt x={0} y={-60} at={wf(scene, 1, 'multiples of sixty')} size={48} color={AMD}>× 60</Cnt>
    </Venn>
    <EqSplit x={RX} y={300} parts={[[T`12`, wf(scene, 0, 'twelve times')], [T`{}\times 83`, wf(scene, 0, 'eighty-three')], [T`= 996`, wf(scene, 0, 'nine hundred ninety-six')]]} />
    <Label x={RX} y={440} center={false} start={wf(scene, 1, 'sixty')} color={AMD}>60, 120, 180, …</Label>
  </>
);

const Both: SceneComponent = ({ scene }) => {
  const tw = wf(scene, 1, 'twice');
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} start={0} lensAt={-100} flashes={[tw, tw + 18]}>
        {L100(-100)}
        {R83(-100)}
        <Cnt x={0} y={-60} at={-100} size={48} color={AMD}>× 60</Cnt>
        <Cnt x={0} y={40} at={wf(scene, 0, 'sixteen numbers')} size={72} color={AMD}>16</Cnt>
      </Venn>
      <EqSplit x={RX} y={300} parts={[[T`60`, wf(scene, 0, 'sixty')], [T`{}\times 16`, wf(scene, 0, 'sixteen')], [T`= 960`, wf(scene, 0, 'nine hundred sixty')]]} />
      <EqSplit x={RX} y={430} parts={[[T`100`, wf(scene, 1, 'one hundred')], [T`{}+ 83`, wf(scene, 1, 'eighty-three')], [T`= 183`, wf(scene, 1, 'one hundred eighty-three')]]} />
      <EqSplit x={RX} y={560} parts={[[T`183`, wf(scene, 2, 'take')], [T`{}- 16`, wf(scene, 2, 'take', 0, 8)], [T`= 167`, wf(scene, 2, 'one hundred sixty-seven')]]} />
    </>
  );
};

const Fifteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = wf(scene, 0, 'kick');
  const blob = wf(scene, 2, 'so we kick');
  const sx = interpolate(f, [a1, a1 + 26], [1790, 1500], clamp);
  const chipAt = wf(scene, 4, 'fifteen');
  // the "15" chip bounces off the outside of the right circle, then off the left one
  const k = [chipAt, chipAt + 24, chipAt + 36, chipAt + 56, chipAt + 68, chipAt + 92];
  const cxp = interpolate(f, k, [1560, 1180, 1210, 660, 600, 450], clamp);
  const cyp = interpolate(f, k, [750, 750, 815, 815, 815, 815], clamp);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} start={0} lensAt={-100} blobAt={blob}>
        {L100(-100)}
        {R83(-100)}
        <Cnt x={0} y={-60} at={-100} end={blob + 8} size={48} color={AMD}>× 60</Cnt>
        <Cnt x={0} y={40} at={-100} end={blob + 8} size={72} color={AMD}>16</Cnt>
        <Cnt x={-52} y={-60} at={blob + 24} size={52} color={RED}>× 30</Cnt>
        <Cnt x={-30} y={50} at={wf(scene, 3, 'so thirty-three', 1)} size={84} color={RED}>33</Cnt>
      </Venn>
      <Stamp x={sx} y={200} start={a1} />
      <Label x={1680} y={150} start={a1 + 20} end={wf(scene, 1, 'if ten')} size={96} color={RED}>?</Label>
      <Label x={RX} y={310} center={false} start={wf(scene, 1, 'thirty')} size={56}>10 and 15 → × 30</Label>
      <Label x={RX} y={400} center={false} start={wf(scene, 1, 'for twelve')} size={56}>12 and 15 → × 60</Label>
      <EqSplit x={RX} y={530} parts={[[T`30`, wf(scene, 3, 'thirty times')], [T`{}\times 33`, wf(scene, 3, 'thirty-three')], [T`= 990`, wf(scene, 3, 'nine hundred ninety')]]} />
      {f >= chipAt && (
        <div style={{ position: 'absolute', left: cxp, top: cyp, transform: 'translate(-50%, -50%)', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '0 30px', fontSize: 64, fontWeight: 900, opacity: ease(f, chipAt, 6) }}>15</div>
      )}
      <Label x={RX} y={660} center={false} start={wf(scene, 4, 'don\'t')} size={56} color={RED}>10 ✗   12 ✗</Label>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const a2 = wf(scene, 1, 'one hundred thirty-four');
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={VX} cy={VY} labels={LONG} start={0} lensAt={-100} blobAt={-100}>
        {L100(-100)}
        {R83(-100)}
        <Cnt x={-52} y={-60} at={-100} size={52} color={RED}>× 30</Cnt>
        <Cnt x={-30} y={50} at={-100} size={84} color={RED}>33</Cnt>
      </Venn>
      <EqSplit x={RX} y={320} size={72} parts={[[T`167`, 0], [T`{}- 33 =`, wf(scene, 0, 'minus')]]} />
      <EqSplit x={RX} y={440} size={96} parts={[[T`134`, a2]]} color={OK} />
      <Chip x={RX} y={620} start={wf(scene, 2, 'choice b')} color={OK} size={64}>B ✓</Chip>
      <Confetti x={1600} y={500} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'kick');
  const b = wf(scene, 0, 'each circle');
  const c = wf(scene, 0, 'put');
  const x = interpolate(f, [a, a + 16, b, b + 16, c, c + 20], [920, 660, 660, 1180, 1180, 1560], clamp);
  const y = interpolate(f, [a, a + 16, c, c + 20], [230, 540, 540, 260], clamp);
  return (
    <>
      <Venn cx={920} cy={540} labels={LONG} start={0} />
      <Stamp x={x} y={y} start={a} />
    </>
  );
};

const PILES: [string, string] = ['× 10, not × 30', '× 12, not × 60'];
const Piles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = wf(scene, 2, 'is any');
  const gone = wf(scene, 2, 'those');
  const x = interpolate(f, [h, h + 20, h + 40, h + 60, h + 80], [920, 510, 510, 1230, 1230], clamp);
  return (
    <>
      <Venn cx={920} cy={450} start={0} slideAt={-100} cutAt={-100} cutL={X30}
        labels={PILES}
        labAt={[wf(scene, 0, 'multiples of ten'), wf(scene, 1, 'multiples of twelve')]} />
      <EqSplit x={320} y={720} parts={[[T`100`, wf(scene, 0, 'one hundred')], [T`{}- 33 =`, wf(scene, 0, 'minus')], [T`67`, wf(scene, 0, 'sixty-seven')]]} />
      <EqSplit x={1040} y={720} parts={[[T`83`, wf(scene, 1, 'eighty-three')], [T`{}- 16 =`, wf(scene, 1, 'minus')], [T`67`, wf(scene, 1, 'sixty-seven')]]} />
      <Chip x={x} y={405} center start={h} end={gone} color={AMD} soft>× 60 ?</Chip>
      <Chip x={920} y={405} center start={gone} color={RED} soft>× 60: gone</Chip>
    </>
  );
};

const Answer2: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  return (
    <>
      <Venn cx={920} cy={400} s={0.85} start={0} slideAt={-100} cutAt={-100} cutL={X30} labels={PILES}>
        <Cnt x={-410} y={0} at={wf(scene, 0, 'sixty-seven')} color={GRN}>67</Cnt>
        <Cnt x={310} y={0} at={wf(scene, 0, 'sixty-seven', 0, 0, 1)} color={VIO}>67</Cnt>
      </Venn>
      <EqSplit x={650} y={622} size={72} parts={[[T`67`, wf(scene, 0, 'sixty-seven')], [T`{}+ 67 =`, wf(scene, 0, 'plus')]]} />
      <EqSplit x={1052} y={622} size={72} color={OK} parts={[[T`134`, wf(scene, 1, 'one hundred thirty-four')]]} />
      <Confetti x={1560} y={420} start={end} seed={11} />
      <Chime start={end} />
      <Chip x={920} y={742} center start={wf(scene, 2, 'kicked out')} color={GRN} soft size={52}>Overlap all kicked out → two separate piles</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const lit: Lit[] = [
    { i: 4, from: L(0) + 20, to: L(1) },
    { i: 3, from: L(1) + 8, to: L(2) },
    { i: 2, from: L(2) + 8, to: L(4) },
    { i: 0, from: L(4) + 8 },
  ];
  const VXt = 420, VYt = 600;
  const BX = 860;
  const R = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Card x={60} y={270} w={1800} h={560} start={from} end={to} />
      {children}
    </Win>
  );
  return (
    <>
      <ChoiceRow x={60} y={150} lit={lit} />
      {R(L(0), L(1), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(0)} end={L(1)} lensAt={L(0)} flashes={[wf(scene, 0, 'middle'), wf(scene, 0, 'middle', 0, 18)]} />
        <EqSplit x={BX} y={390} size={72} parts={[[T`100 + 83 = 183`, wf(scene, 0, 'adds')]]} />
        <Label x={BX} y={540} center={false} start={wf(scene, 0, 'never')} color={RED} size={60} weight={900}>middle never removed</Label>
      </>)}
      {R(L(1), L(2), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(1)} end={L(2)} lensAt={L(1)} />
        <Stamp x={VXt + 250} y={VYt} start={wf(scene, 1, 'forgets')} size={56} opacity={0.45} />
        <Strike x={VXt + 130} y={VYt - 6} w={250} start={wf(scene, 1, 'forgets', 0, 10)} />
        <Label x={BX} y={440} center={false} start={wf(scene, 1, 'forgets')} color={RED} size={60} weight={900}>the 15s are still in</Label>
      </>)}
      {R(L(2), L(4), <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(2)} end={L(4)} lensAt={L(2)} flashes={[L(3) + 10, L(3) + 30]}>
          <Cnt x={0} y={0} at={wf(scene, 3, 'sixteen')} size={84} color={AMD}>16</Cnt>
        </Venn>
        <EqSplit x={BX} y={340} size={72} parts={[[T`183 - 33 = 150`, wf(scene, 2, 'from')]]} />
        <Label x={BX} y={480} center={false} start={wf(scene, 3, 'counted twice')} color={AMD} size={56} weight={900}>the middle 16: counted 2 times</Label>
        <Label x={BX} y={580} center={false} start={wf(scene, 3, 'taken away')} color={AMD} size={56} weight={900}>taken away only 1 time</Label>
        <Label x={BX} y={700} center={false} start={wf(scene, 3, 'sneak')} color={RED} size={60} weight={900}>they sneak back in!</Label>
      </>)}
      {R(L(4), INF, <>
        <Venn cx={VXt} cy={VYt} s={0.6} start={L(4)} lensAt={L(4)} />
        <Label x={BX} y={340} center={false} start={wf(scene, 4, 'all')} color={RED} size={56} weight={900}>take all 66 multiples of 15</Label>
        <Strike x={BX} y={374} w={725} start={wf(scene, 5, "can't")} />
        <EqSplit x={BX} y={450} size={64} parts={[[T`183 - 66 = 117`, wf(scene, 4, 'from')]]} />
        <Chip x={BX} y={580} start={wf(scene, 5, 'fifteen')} color={RED} soft size={60}>15 ✗</Chip>
        <Chip x={BX + 230} y={580} start={wf(scene, 5, 'forty-five')} color={RED} soft size={60}>45 ✗</Chip>
        <Label x={BX} y={710} center={false} start={wf(scene, 5, 'never')} color={RED} size={60} weight={900}>never on the list</Label>
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={52} />
    <Venn cx={760} cy={600} s={0.8} start={0} labels={['× 14', '× 20']} />
    <Stamp x={1400} y={600} start={wf(scene, 1, 'not')} text="× 35" slam />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const blob = wf(scene, 4, 'kick out');
  return (
    <>
      <Venn cx={VX} cy={VY} start={0} labels={['× 14', '× 20']} lensAt={wf(scene, 2, 'both')} blobAt={blob} ringAt={wf(scene, 2, 'fifty-seven')} ringText="57">
        <Cnt x={-250} y={-20} at={wf(scene, 0, 'thirty-five multiples')} color={GRN}>35</Cnt>
        <Cnt x={215} y={-20} at={wf(scene, 1, 'twenty-five multiples')} color={VIO}>25</Cnt>
        <Cnt x={0} y={-60} at={wf(scene, 2, 'one hundred forty')} end={blob + 8} size={48} color={AMD}>×140</Cnt>
        <Cnt x={0} y={40} at={wf(scene, 2, 'three')} end={blob + 8} size={72} color={AMD}>3</Cnt>
        <Cnt x={-52} y={-60} at={blob + 24} size={52} color={RED}>× 70</Cnt>
        <Cnt x={-30} y={50} at={wf(scene, 4, 'there are seven', 2)} size={84} color={RED}>7</Cnt>
      </Venn>
      <Stamp x={1500} y={200} start={0} text="× 35" />
      <Win to={wf(scene, 3, 'seventy')}>
        <EqSplit x={RX + 40} y={340} parts={[[T`14 \times 35 = 490`, wf(scene, 0, 'fourteen times')]]} />
        <EqSplit x={RX + 40} y={460} parts={[[T`20 \times 25 = 500`, wf(scene, 1, 'twenty times')]]} />
        <EqSplit x={RX + 40} y={580} parts={[[T`35 + 25`, wf(scene, 2, 'three')], [T`{}- 3`, wf(scene, 2, 'so the list')], [T`= 57`, wf(scene, 2, 'fifty-seven')]]} />
      </Win>
      <Label x={RX + 40} y={340} center={false} start={wf(scene, 3, 'seventy')} size={52}>14 and 35 → × 70</Label>
      <Label x={RX + 40} y={440} center={false} start={wf(scene, 3, 'one hundred forty')} size={52}>20 and 35 → × 140</Label>
      <EqSplit x={RX + 40} y={580} size={72} parts={[[T`57`, wf(scene, 4, 'fifty-seven')], [T`{}- 7 =`, wf(scene, 4, 'minus')]]} />
      <EqSplit x={RX + 40} y={680} size={96} color={OK} parts={[[T`50`, wf(scene, 5, 'fifty')]]} />
      <Confetti x={1600} y={720} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={wf(scene, 0, 'count')} to={L2}>
        <Venn cx={460} cy={560} s={0.6} start={0} lensAt={0} />
        <Label x={1300} y={420} start={wf(scene, 0, 'count')} size={64} weight={900} color={GRN}>Count each group,</Label>
        <Label x={1300} y={540} start={wf(scene, 0, 'take')} size={64} weight={900} color={AMD}>take the overlap away once.</Label>
      </Win>
      <Win from={L2} to={INF}>
        <Venn cx={460} cy={560} s={0.6} start={0} lensAt={0} blobAt={0} />
        <Label x={1300} y={420} start={wf(scene, 1, 'ask')} size={56} weight={900} color={VIO}>Take away only the kicked out</Label>
        <Label x={1300} y={540} start={wf(scene, 1, 'really')} size={56} weight={900} color={RED}>numbers on your list.</Label>
      </Win>
      <SignOff start={L3} text="Have fun sieving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ten': Ten,
  'sol1-twelve': Twelve,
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

// YouTube thumbnail: the Venn with the red stamp beside it. No counts, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="s" style={{ color: RED }}>Out?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
        <circle cx={225} cy={270} r={165} fill={GRN} fillOpacity={0.2} stroke={GRN} strokeWidth={12} />
        <circle cx={435} cy={270} r={165} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={12} />
      </svg>
      <div style={{ position: 'absolute', left: 190, top: 0, fontSize: 84, fontWeight: 900, color: GRN, transform: 'translateX(-50%)' }}>× 10</div>
      <div style={{ position: 'absolute', left: 470, top: 0, fontSize: 84, fontWeight: 900, color: VIO, transform: 'translateX(-50%)' }}>× 12</div>
      <div style={{ position: 'absolute', left: 480, top: 530, transform: 'translate(-50%, -50%) rotate(-8deg)', border: `13px solid ${RED}`, color: RED, background: '#fff', borderRadius: 28, padding: '0 34px', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(239,67,67,0.3)' }}>× 15</div>
    </div>
  </ThumbFrame>
);
