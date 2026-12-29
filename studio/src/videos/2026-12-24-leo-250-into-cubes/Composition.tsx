import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-leo-250-into-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const CS = ['4', '32', '108', '256', '500', '864']; // the six values of n
const RED = C.red;
const MET = '#8d9ab3';

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The unknown n, as in the question. */
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

/** Line start + fraction t of the line (scene-relative frame). */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't there. */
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
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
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

// ---------- pieces ----------
/** A plain block cube (three faces, no grid lines). */
const PlainCube: React.FC<{ x: number; y: number; s: number; start?: number; label?: string }> = ({ x, y, s, start = 0, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${p})`, opacity: ease(f, start, 8) }}>
      <svg width={s} height={s} viewBox="0 0 100 100">
        <polygon points="0,30 70,30 70,100 0,100" fill={GRN} />
        <polygon points="0,30 30,0 100,0 70,30" fill="#7ee8c0" />
        <polygon points="70,30 100,0 100,70 70,100" fill="#08986a" />
      </svg>
      {label && <div style={{ position: 'absolute', left: 0, top: s + 6, width: s, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{label}</div>}
    </div>
  );
};
const Arrow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: 110, fontWeight: 900, color: MET, opacity: ease(f, start, 8) }}>→</div>;
};

type Slot = { t: string; at: number; miss?: boolean };
/** A tray of three prime slots; filled slots show the prime, `miss` ones drop in violet. */
const Tray: React.FC<{ x: number; y: number; start: number; color: string; slots: Slot[]; end?: number; label?: string; labelAt?: number }> = ({ x, y, start, color, slots, end = INF, label, labelAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ display: 'flex', gap: 14, padding: 14, borderRadius: 28, background: '#fff', border: `5px solid ${C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        {slots.map((s, i) => {
          const on = f >= s.at;
          const bg = on ? (s.miss ? VIO : color) : 'transparent';
          return (
            <div key={i} style={{ width: 104, height: 104, boxSizing: 'border-box', borderRadius: 22, border: on ? 'none' : `4px dashed ${C.line}`, background: bg, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on ? ease(f, s.at, 6) : 1, transform: on ? `translateY(${s.miss ? (1 - ease(f, s.at, 14)) * -60 : 0}px) scale(${Math.min(1.1, pop(f, s.at))})` : 'none' }}>
              {on ? s.t : ''}
            </div>
          );
        })}
      </div>
      {label && f >= labelAt && <div style={{ fontSize: 52, fontWeight: 900, color, opacity: ease(f, labelAt, 8), whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};

const CHOICES = ['3', '4', '5', '6', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? Math.max(1, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Leo multiplies <Tex tex="250" size={sz} /> by a positive integer <V>n</V> {mk(m2, 'less than 1000')} and {mk(m1, 'gets a perfect cube')}. How many values of <V>n</V> are possible?
    </div>
  );
};

const Blocks: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const Ls = [0, 1, 2];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 220, height: 220, opacity: ease(f, start, 10) }}>
      {Ls.map((z) => Ls.map((r) => Ls.map((c) => (
        <div key={`${z}${r}${c}`} style={{ position: 'absolute', left: c * 56 + z * 20, top: r * 56 + (2 - z) * 20, width: 52, height: 52, boxSizing: 'border-box', borderRadius: 8, background: [GRN, '#3fd6a0', '#9be9cf'][z], border: '3px solid #fff', zIndex: z, opacity: ease(f, start + z * 8 + r * 2 + c, 6) }} />
      ))))}
    </div>
  );
};

// ---------- scenes ----------
// nine cubes: more than any answer choice, so the picture hints at no count
const ROLL = [[1200, 370, 90], [1315, 370, 130], [1470, 370, 70], [1565, 370, 110], [1700, 370, 80], [1230, 560, 120], [1375, 560, 75], [1475, 560, 140], [1640, 560, 95]];
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chip x={100} y={310} start={4} color={VIO} soft size={80}>Leo</Chip>
    <Arrow x={390} y={290} start={L(scene, 0, 0.25)} />
    <Chip x={800} y={310} center start={L(scene, 0, 0.25)} color={GRN} size={110}>250 × ?</Chip>
    <Arrow x={1060} y={290} start={L(scene, 0, 0.5)} />
    {ROLL.map(([x, bottom, s], i) => <PlainCube key={i} x={x} y={bottom - s} s={s} start={L(scene, 0, 0.5 + i * 0.045)} />)}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = sq(scene, 3, 'three four five six seven');
  return (
    <>
      <QCard y={155} w={1800} sz={54} start={L(scene, 0, 0.1)} m1={wf(scene, 2, 'perfect cube')} m2={wf(scene, 1, 'less than')} />
      <EqSplit x={960} y={385} center size={70} parts={[[T`250 \times ${vc('n')}`, wf(scene, 1, 'two hundred fifty')], [T`= \text{a perfect cube}`, wf(scene, 2, 'perfect cube')]]} />
      <Chip x={560} y={520} center start={wf(scene, 1, 'less than')} color={AMB} soft size={56}><Tex tex={T`n < 1000`} size={60} /></Chip>
      <Chip x={1300} y={528} center start={wf(scene, 2, 'how many')} color={VIO} soft size={56}>how many n?</Chip>
      <ChoiceRow x={535} y={700} size={56} start={L(scene, 0, 0.1)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} start={-20} />
    <Blocks x={140} y={345} start={wf(scene, 0, 'like')} />
    <EqSplit x={440} y={395} parts={[[T`27 =`, wf(scene, 0, 'twenty seven')], [T`3 \times 3 \times 3`, wf(scene, 0, 'three times')]]} size={76} />
    <Chip x={140} y={585} start={wf(scene, 1, 'cube itself')} color={GRN} soft size={52}>the cube: no limit</Chip>
    <Chip x={760} y={577} start={wf(scene, 1, 'less than')} color={AMB} soft size={56}><Tex tex={T`n < 1000`} size={60} /></Chip>
    <ChoiceRow x={100} y={720} size={48} start={-20} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} start={-20} />
    <ChoiceRow x={60} y={560} size={48} start={-20} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SolRoot: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 3, 0);
  const [c10, c20, c30] = sq(scene, 3, 'ten twenty thirty', 'multiple of ten');
  return (
    <>
      <Eq x={100} y={190} start={wf(scene, 0, 'two hundred fifty')} tex={T`250n = (${vc('{?}')})^3`} size={66} />
      <Eq x={100} y={290} start={wf(scene, 1, 'two hundred fifty')} tex={T`250 = 2 \times 5 \times 5 \times 5`} size={66} />
      <Chip x={800} y={200} start={wf(scene, 1, 'by two')} end={e0} color={GRN} soft size={50}>2 divides the cube</Chip>
      <Chip x={1340} y={200} start={wf(scene, 1, 'by five')} end={e0} color={VIO} soft size={50}>5 divides the cube</Chip>
      <Card x={100} y={415} w={1000} h={290} start={wf(scene, 2, 'prime')} end={e0} color={VIO} />
      <Eq x={150} y={445} start={wf(scene, 2, 'prime')} end={e0} tex={T`(${vc('{?}')})^3 = ${vc('{?}')} \times ${vc('{?}')} \times ${vc('{?}')}`} size={60} />
      <Chip x={150} y={575} start={wf(scene, 2, 'two')} end={e0} color={GRN} size={50}>2</Chip>
      <Chip x={270} y={575} start={wf(scene, 2, 'five')} end={e0} color={VIO} size={50}>5</Chip>
      <Label x={400} y={585} center={false} size={54} start={wf(scene, 2, 'it divides')} end={e0}>also divide the <V>?</V></Label>
      <Eq x={100} y={430} start={wf(scene, 3, 'multiple')} tex={T`250n = (\text{multiple of } 10)^3`} size={66} />
      {[c10, c20, c30].map((s, i) => <Chip key={i} x={1120 + i * 190} y={440} start={s} color={GRN} size={56}>{[10, 20, 30][i]}</Chip>)}
      <Label x={1700} y={440} center={false} size={56} color={C.muted} start={wf(scene, 3, 'so on')}>…</Label>
    </>
  );
};

type Row = { parts: Part[]; red?: boolean };
const SolList: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 6);
  // each row shows the cube and its "× 4" step ("every thousand gives four"), also where the voice only says n
  const row = (i: number, k: string, cube: string, n: string, th: string, nth = 0): Part[] => {
    const c = wf(scene, i, `${k} cubed`);
    const go = wf(scene, i, 'n is', 0, 0, nth);
    return [[T`${n}^3 =`, c], [cube, c + 12], [T`\to n = ${th} \times 4 =`, go]];
  };
  const rows: Row[] = [
    { parts: [[T`10^3 =`, wf(scene, 0, 'ten cubed')], [T`1000`, wf(scene, 0, 'one thousand')], [T`\to n = 1000 \div 250 =`, wf(scene, 0, 'two hundred fifty')], [T`4`, wf(scene, 0, 'is four', 1)]] },
    { parts: [...row(1, 'twenty', '8000', '20', '8'), [T`32`, wf(scene, 1, 'thirty')]] },
    { parts: [...row(2, 'thirty', '27{,}000', '30', '27'), [T`108`, wf(scene, 2, 'one hundred eight')]] },
    { parts: [...row(2, 'forty', '64{,}000', '40', '64', 1), [T`256`, wf(scene, 2, 'two hundred fifty six')]] },
    { parts: [...row(3, 'fifty', '125{,}000', '50', '125'), [T`500`, wf(scene, 3, 'five hundred')]] },
    { parts: [...row(3, 'sixty', '216{,}000', '60', '216', 1), [T`864`, wf(scene, 3, 'eight hundred sixty four')]] },
    { parts: [...row(4, 'seventy', '343{,}000', '70', '343'), [T`1372`, wf(scene, 4, 'one thousand three hundred seventy two')]], red: true },
  ];
  return (
    <>
      {rows.map((r, i) => <EqSplit key={i} x={100} y={145 + i * 80} parts={r.parts} size={56} lastColor={r.red ? RED : undefined} />)}
      <Chip x={1200} y={622} start={wf(scene, 4, 'past the limit')} color={RED} size={52}>over 1000</Chip>
      {CS.map((v, i) => <Chip key={v} x={1310 + (i % 3) * 190} y={170 + Math.floor(i / 3) * 115} center start={wf(scene, 5, 'stop')} color={OK} size={56}>{v}</Chip>)}
      <Chip x={1500} y={420} center start={wf(scene, 5, 'how many')} end={e} color={AMB} size={56}>how many?</Chip>
      <Confetti x={1690} y={690} start={e} seed={5} />
      <Badge x={1690} y={690} value="6" start={e} />
      <ChoiceRow x={100} y={745} size={48} start={L(scene, 6, 0)} greenAt={e} />
      <Chime start={e} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const m = wf(scene, 1, 'two more');
  const t5: Slot[] = [0, 1, 2].map((k) => ({ t: '5', at: wf(scene, 1, 'three fives') + k * 4 }));
  const t2: Slot[] = [{ t: '2', at: wf(scene, 1, 'one two') }, { t: '2', at: m, miss: true }, { t: '2', at: m + 10, miss: true }];
  const nc = sq(scene, 5, 'one eight twenty sixty one two next three');
  const e4 = L(scene, 4, 0);
  return (
    <>
      <Tray x={100} y={150} start={wf(scene, 0, 'groups of three')} color={AMB} slots={t5} label="5s" labelAt={wf(scene, 1, 'three fives', 1)} />
      <Tray x={100} y={305} start={wf(scene, 0, 'groups of three')} color={GRN} slots={t2} label="2s" labelAt={wf(scene, 1, 'one two')} />
      <Eq x={1140} y={175} start={wf(scene, 0, 'prime factors')} tex={T`250 = 2 \times 5 \times 5 \times 5`} size={60} />
      <Chip x={760} y={175} start={wf(scene, 0, 'groups of three')} color={VIO} soft size={50}>groups of 3</Chip>
      <EqSplit x={760} y={335} parts={[[T`2 \times 2 =`, wf(scene, 2, 'two times')], [T`4`, wf(scene, 2, 'is four')], [T`\;\to\; \text{smallest } n = 4`, wf(scene, 2, 'smallest')]]} size={60} />
      <Tray x={100} y={490} start={wf(scene, 3, 'extras')} end={e4} color={VIO} slots={[0, 1, 2].map((k) => ({ t: 'p', at: wf(scene, 3, 'extras') + 4 + k * 3 }))} />
      <Tray x={560} y={490} start={wf(scene, 3, 'extras')} end={e4} color={VIO} slots={[0, 1, 2].map((k) => ({ t: 'p', at: wf(scene, 3, 'groups of three') + 4 + k * 3 }))} />
      <Label x={1040} y={530} center={false} size={50} color={C.muted} start={wf(scene, 3, 'groups of three')} end={e4}>p = any prime, 3 at a time</Label>
      <Eq x={100} y={490} start={wf(scene, 4, 'four times')} tex={T`n = 4 \times \text{cube}`} size={64} />
      <Chip x={760} y={478} start={wf(scene, 4, 'two hundred fifty')} color={AMB} soft size={52}><Tex tex={T`\text{cube} < 1000 \div 4 = 250`} size={56} /></Chip>
      {[1, 8, 27, 64, 125, 216].map((v, i) => <Chip key={v} x={100 + i * 190} y={608} start={nc[i]} color={GRN} soft size={56}>{v}</Chip>)}
      <Chip x={1300} y={608} start={nc[6]} color={RED} size={56}>wall: 250</Chip>
      <Chip x={1640} y={608} start={nc[7]} color={RED} soft size={56}>343</Chip>
      <Strike x={1630} y={656} w={186} start={nc[7] + 15} />
      <Chip x={100} y={732} start={wf(scene, 6, 'six cubes')} color={OK} size={52}>6 cubes → 6 values</Chip>
      <Chip x={720} y={732} start={wf(scene, 7, 'big')} color={GRN} soft size={50}>Big limit? Count the cubes</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => L(scene, i, 0);
  const hdr = (v: string, i: number, e: number) => <Chip x={150} y={200} start={l(i)} end={e} color={RED} size={60}>{v}</Chip>;
  const cx = (k: number) => 150 + k * 200;
  const row = (i: number, n: number, end: number) => CS.slice(0, n).map((v, k) => <Chip key={`${i}${v}`} x={cx(k)} y={420} start={L(scene, i, 0.05 + k * 0.03)} end={end} color={OK} size={56}>{v}</Chip>);
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('C  5', 0, l(1))}{hdr('E  7', 1, l(2))}{hdr('B  4', 2, l(3))}{hdr('A  3', 3, l(4))}
      <Chip x={150} y={200} start={l(4)} color={GRN} size={60}>The rule</Chip>
      <Label x={150} y={335} center={false} size={50} color={C.muted} start={0}>the values of n we list:</Label>
      {row(0, 5, l(1))}
      <Label x={150} y={560} center={false} size={52} color={RED} start={wf(scene, 0, 'five hundred')} end={l(1)}>stopped at 500</Label>
      <Chip x={cx(5)} y={420} start={wf(scene, 0, 'eight hundred sixty four')} end={l(1)} color={OK} size={56}>864</Chip>
      <Eq x={150} y={670} start={wf(scene, 0, 'still under')} end={l(1)} tex={T`864 < 1000`} size={64} />
      {row(1, 6, l(2))}
      <Chip x={cx(6)} y={420} start={wf(scene, 1, 'one thousand three hundred')} end={l(2)} color={RED} size={56}>1372</Chip>
      <Eq x={150} y={560} start={wf(scene, 1, 'breaks')} end={l(2)} tex={T`${rc('1372')} > 1000`} size={64} />
      {row(2, 4, l(3))}
      <Label x={150} y={560} center={false} size={52} color={RED} start={wf(scene, 2, 'stopped')} end={l(3)}>stopped at 256</Label>
      {row(3, 3, l(4))}
      <Label x={150} y={560} center={false} size={52} color={RED} start={wf(scene, 3, 'stopped')} end={l(4)}>stopped at 108</Label>
      {row(4, 6, INF)}
      <Chip x={cx(6)} y={420} start={L(scene, 4, 0.15)} color={RED} size={56}>1372</Chip>
      <Label x={150} y={560} center={false} size={56} start={wf(scene, 4, 'keep going')}>stop only when a value passes 1000</Label>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={960} y={330} center start={wf(scene, 0, 'twenty four')} tex={T`24 \times ${vc('n')} = \text{a perfect cube}`} size={80} />
    <Chip x={960} y={520} center start={wf(scene, 1, 'less than')} color={AMB} soft size={64}><Tex tex={T`n < 1000`} size={70} /></Chip>
    <Chip x={960} y={685} center start={wf(scene, 1, 'how many')} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={100} y={300} start={-20} tex={T`24 \times ${vc('n')} = \text{a perfect cube}`} size={70} />
    <Chip x={100} y={450} start={-20} color={AMB} soft size={56}><Tex tex={T`n < 1000`} size={60} /></Chip>
    <Chip x={100} y={610} start={-20} color={GRN} size={56}>How many n?</Chip>
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const e = lineEnd(scene, 4) - 4; // the 4 stays 2 s
  const w2 = wf(scene, 0, 'three twos');
  const m = wf(scene, 0, 'two more');
  const t2: Slot[] = [0, 1, 2].map((k) => ({ t: '2', at: w2 + k * 4 }));
  const t3: Slot[] = [{ t: '3', at: wf(scene, 0, 'one three') }, { t: '3', at: m, miss: true }, { t: '3', at: m + 10, miss: true }];
  const R = (y: number, a: string, b: string, ta: number, tb: number, red = false) => <EqSplit x={1000} y={y} parts={[[a, ta], [b, tb]]} size={56} lastColor={red ? RED : undefined} />;
  return (
    <>
      <Eq x={100} y={160} start={0} tex={T`24 \times n = \text{cube}`} size={56} />
      <Tray x={100} y={260} start={w2 - 8} color={GRN} slots={t2} label="2s" labelAt={w2} />
      <Tray x={100} y={420} start={w2 - 8} color={AMB} slots={t3} label="3s" labelAt={wf(scene, 0, 'one three')} />
      <EqSplit x={100} y={580} parts={[[T`3 \times 3 =`, wf(scene, 0, 'more threes')], [T`9`, wf(scene, 0, 'nine')]]} size={60} />
      <Eq x={1000} y={155} start={wf(scene, 1, 'n is nine')} tex={T`n = 9 \times \text{cube}`} size={60} />
      {R(240, T`9 \times 1 =`, T`9`, wf(scene, 1, 'nine times one'), wf(scene, 1, 'is nine', 1, 0, 1))}
      {R(314, T`9 \times 8 =`, T`72`, wf(scene, 1, 'nine times eight'), wf(scene, 1, 'seventy two'))}
      {R(388, T`9 \times 27 =`, T`243`, wf(scene, 2, 'nine times twenty seven'), wf(scene, 2, 'two hundred forty three'))}
      {R(462, T`9 \times 64 =`, T`576`, wf(scene, 2, 'nine times sixty four'), wf(scene, 2, 'five hundred seventy six'))}
      {R(536, T`9 \times 125 =`, T`1125`, wf(scene, 3, 'nine times one hundred twenty five'), wf(scene, 3, 'one thousand'), true)}
      <Chip x={1530} y={533} start={wf(scene, 3, 'too big')} color={RED} size={48}>too big</Chip>
      <Chip x={1000} y={670} start={wf(scene, 3, 'count')} end={e} color={AMB} size={56}>count = ?</Chip>
      <Confetti x={1690} y={330} start={e} seed={7} />
      <Badge x={1690} y={330} value="4" start={e} />
      <Chime start={e} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 2, 0);
  return (
    <>
      <Tray x={100} y={230} start={L(scene, 0, 0.3)} end={L2} color={GRN} slots={[0, 1, 2].map((k) => ({ t: 'p', at: L(scene, 0, 0.4 + k * 0.1) }))} />
      <Label x={640} y={255} center={false} size={64} weight={900} start={L(scene, 0, 0.5)} end={L2}>every prime p: groups of 3</Label>
      <Label x={100} y={440} center={false} size={64} weight={900} color={GRN} start={L(scene, 1, 0.05)} end={L2}>fill the groups</Label>
      <Eq x={100} y={560} start={wf(scene, 1, 'multiply')} end={L2} tex={T`n = \text{smallest} \times 1,\; 8,\; 27,\; \dots`} size={70} />
      <Chip x={100} y={700} start={wf(scene, 1, 'until')} end={L2} color={RED} size={56}>stop at the limit</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun building!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-root': SolRoot,
  'sol1-list': SolList,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 250 machine with plain cubes of all sizes rolling out (more than fit). No answer.
const SZ = [55, 85, 65, 95, 75, 105, 60, 90, 70];
export const Thumb: React.FC = () => {
  let x = 0;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Cube', 'After', <span key="u" style={{ color: RED }}>Cube</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 30, padding: '4px 54px', fontSize: 96, fontWeight: 900 }}>250 × ?</div>
        <div style={{ fontSize: 70, fontWeight: 900, color: MET, lineHeight: 1 }}>↓</div>
        <div style={{ position: 'relative', width: 640, height: 120, overflow: 'hidden' }}>
          {SZ.map((s, i) => {
            const cx = x;
            x += s + 12;
            return <PlainCube key={i} x={cx} y={120 - s} s={s} start={-20} />;
          })}
        </div>
      </div>
    </ThumbFrame>
  );
};
