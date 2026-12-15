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

export const SLUG = '2026-12-15-nines-fall-short';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // odd places
const OK = C.green;
const VIO = C.violet; // even places
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of token `w` in line i (words.json, from the WAV). */
const wd = (s: Scene, i: number, w: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, fr] of ws) if (t === w && seen++ === nth) return s.lines[i].from + fr;
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Mistake: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, color: RED, fontSize: 72, fontWeight: 900, lineHeight: 1 }}>✗</div>;
};

// ---------- the digit strip ----------
const TW = 110, TH = 130, GAP = 8;
type Kind = 'n' | 'ell' | 'blank' | 'dent' | 'red' | 'res' | 'ok' | 'D' | 'hot';
type Item = { t?: string; k?: Kind; chip?: string; from?: number; sub?: string; subFrom?: number; dy?: number; glow?: boolean; slide?: boolean };
const stripX = (n: number, cx: number, scale: number) => cx - ((n * TW + (n - 1) * GAP) * scale) / 2;
const tileX = (i: number, n: number, cx: number, scale: number) => stripX(n, cx, scale) + i * (TW + GAP) * scale;

const Strip: React.FC<{ items: Item[]; cx: number; y: number; scale?: number; start?: number; end?: number; dyn?: (i: number, f: number) => Partial<Item> | undefined }> = ({
  items, cx, y, scale = 1, start = 0, end = INF, dyn,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = items.length;
  const w = TW * scale, h = TH * scale;
  const fs = Math.max(50, 84 * scale);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {items.map((base, i) => {
        const it: Item = { ...base, ...(dyn?.(i, f) ?? {}) };
        const from = it.from ?? start;
        const p = ease(f, from, 10);
        if (f < from) return null;
        const x = tileX(i, n, cx, scale) + (it.slide ? -(1 - p) * 70 : 0);
        const k = it.k ?? 'n';
        const chipNum = it.chip ? parseInt(it.chip, 10) : NaN;
        const chipCol = Number.isNaN(chipNum) ? C.muted : chipNum % 2 === 1 ? GRN : VIO;
        let bg = NEU, bd = '#cfd4e2', col = C.ink;
        if (k === 'dent') { bg = `linear-gradient(to bottom, ${RED} 0 32%, ${NEU} 32%)`; bd = RED; }
        if (k === 'red') { bg = '#fff'; bd = RED; col = RED; }
        if (k === 'D') { bg = '#fff'; bd = RED; col = RED; }
        if (k === 'res') { bg = '#fff'; bd = OK; col = OK; }
        if (k === 'ok') { bg = OK; bd = OK; col = '#fff'; }
        if (k === 'hot') { bd = AMB; }
        if (it.glow) bd = GRN;
        return (
          <div key={i}>
            {k === 'ell' ? (
              <div style={{ position: 'absolute', left: x, top: y + (it.dy ?? 0), width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: MET, opacity: p }}>…</div>
            ) : (
              <div style={{ position: 'absolute', left: x, top: y + (it.dy ?? 0), width: w, height: h, boxSizing: 'border-box', borderRadius: 22 * Math.max(0.6, scale), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap',
                background: bg, border: `${it.glow ? 8 : 6}px solid ${bd}`, color: col, opacity: p, boxShadow: it.glow ? `0 0 22px ${GRN}` : 'none' }}>
                {k === 'blank' ? '' : it.t}
              </div>
            )}
            {it.chip && (
              <div style={{ position: 'absolute', left: x + w / 2 - Math.min(140, (TW + GAP) * scale) / 2, top: y + h + 6, width: Math.min(140, (TW + GAP) * scale), textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: chipCol, opacity: p }}>{it.chip}</div>
            )}
            {it.sub && f >= (it.subFrom ?? from) && (
              <div style={{ position: 'absolute', left: x + w / 2 - 110, top: y + h + (it.chip ? 62 : 8), width: 220, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, it.subFrom ?? from, 8) }}>{it.sub}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const Brace: React.FC<{ x1: number; x2: number; y: number; label: string; start: number; end?: number; color?: string; below?: boolean }> = ({ x1, x2, y, label, start, end = INF, color = MET, below = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const p = ease(f, start, 14);
  const cx = (x1 + x2) / 2;
  const hw = ((x2 - x1) / 2) * p;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: cx - hw, top: y, width: hw * 2, height: 16, boxSizing: 'border-box', borderLeft: `6px solid ${color}`, borderRight: `6px solid ${color}`, [below ? 'borderBottom' : 'borderTop']: `6px solid ${color}`, borderRadius: below ? '0 0 12px 12px' : '12px 12px 0 0' }} />
      <div style={{ position: 'absolute', left: cx, top: below ? y + 26 : y - 66, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

const N9 = (k: number, extra: Partial<Item> = {}): Item => ({ t: '9', ...extra, chip: undefined, from: k });

// ---------- question card and the choice chips ----------
const NN: React.FC = () => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>N</span>;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Let <NN /> be the {mk(m1, 'smallest positive integer')} whose digits {mk(m2, 'add up to 2024')} and that is {mk(m3, 'divisible by 11')}. What two-digit number is formed by the {mk(m4, 'first two digits')} of <NN />?
    </div>
  );
};
const CH = ['17', '44', '49', '89', '98'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenIdx?: number; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenIdx = 1, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === greenIdx && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the split slider (differences of two losses) ----------
const Slider: React.FC<{ cx: number; y: number; max: number; start: number; sweep: [number, number]; land: number }> = ({ cx, y, max, start, sweep, land }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const U = 56;
  const X = (d: number) => cx + d * U;
  const ticks = Array.from({ length: max + 1 }, (_, k) => -max + 2 * k);
  const idx = Math.min(max, Math.floor(ease(f, sweep[0], sweep[1] - sweep[0]) * (max + 1)));
  const sweeping = f < land;
  const q = ease(f, land, 22);
  const d = sweeping ? ticks[idx] : max * (1 - q);
  const done = f >= land + 22;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) }}>
      <div style={{ position: 'absolute', left: X(-max) - 40, top: y - 40, width: 2 * max * U + 80, height: 80, borderRadius: 40, background: 'rgba(12,194,129,0.12)', border: `4px solid ${GRN}` }} />
      <div style={{ position: 'absolute', left: X(-max), top: y - 3, width: 2 * max * U, height: 6, background: MET, borderRadius: 3 }} />
      {ticks.map((t) => (
        <div key={t} style={{ position: 'absolute', left: X(t) - 3, top: y - 18, width: 6, height: 36, borderRadius: 3, background: t === 0 && done ? OK : MET }} />
      ))}
      {[-11, 11].map((v) => (
        <div key={v}>
          <div style={{ position: 'absolute', left: X(v) - 4, top: y - 70, width: 8, height: 140, borderRadius: 4, background: RED }} />
          <div style={{ position: 'absolute', left: X(v) - 80, top: y + 76, width: 160, textAlign: 'center', fontSize: 48, fontWeight: 900, color: RED }}>{v < 0 ? '−11' : '11'}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: X(d) - 26, top: y - 26, width: 52, height: 52, borderRadius: '50%', background: done ? OK : VIO, boxShadow: '0 4px 12px rgba(30,40,80,0.3)', transform: `scale(${done ? 1 + 0.25 * Math.sin(Math.PI * Math.min(1, (f - land - 22) / 20)) : 1})` }} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e8 = wd(scene, 0, 'eight'), n9 = wd(scene, 0, 'nine'), all = wd(scene, 0, 'all'), el = wd(scene, 0, 'eleven'), dv = wd(scene, 0, 'divide');
  const cx = 700, sc = 1;
  const items: Item[] = [{ t: '8', from: e8 }, { t: '9', from: n9 }, { t: '9', from: all }, { k: 'ell', from: all }, { t: '9', from: all }, { t: '9', from: all }];
  const shake = f >= wd(scene, 0, "won't") ? Math.sin((f - wd(scene, 0, "won't")) * 1.3) * 16 * (1 - ease(f, wd(scene, 0, "won't"), 40)) : 0;
  return (
    <>
      <Chip x={cx} y={105} center soft start={wd(scene, 0, 'tobias') + 2} color={VIO} size={56}>Tobias</Chip>
      <Strip items={items} cx={cx} y={340} scale={sc} />
      <Brace x1={tileX(1, 6, cx, sc)} x2={tileX(5, 6, cx, sc) + TW} y={298} label="all nines" start={all} />
      {f >= el && (
        <div style={{ position: 'absolute', left: 1230 + shake, top: 345, opacity: ease(f, el, 10), transform: `scale(${0.9 + 0.1 * ease(f, el, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>÷ 11</div>
      )}
      <Mistake x={1620} y={350} start={dv} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const cx = 960, sc = 0.6;
  const pulses = [wd(scene, 4, 'seventeen'), wd(scene, 4, 'forty-four'), wd(scene, 4, 'forty-nine'), wd(scene, 4, 'eighty-nine'), wd(scene, 4, 'ninety-eight')];
  return (
    <>
      <Strip items={[{ t: '8' }, { t: '9' }, { t: '9' }, { k: 'ell' }, { t: '9' }, { t: '9' }]} cx={cx} y={150} scale={sc} />
      <QCard y={270} w={1800} sz={50} m1={wd(scene, 1, 'smallest')} m2={wd(scene, 2, 'add')} m3={wd(scene, 2, 'divisible')} m4={wd(scene, 3, 'first')} />
      <ChoiceRow x={120} y={620} size={56} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const blanks = (n: number, from: number, hot = -1): Item[] => Array.from({ length: n }, (_, i) => ({ k: i === hot ? 'hot' as Kind : 'blank' as Kind, from }));
  const sm = wd(scene, 0, 'smaller'), fr = wd(scene, 0, 'front');
  return (
    <>
      <Card x={80} y={170} w={1760} h={640} start={0} color={VIO} />
      <Label x={960} y={190} start={4} size={56} weight={900} color={VIO}>What we know</Label>
      <Label x={140} y={285} center={false} start={wd(scene, 0, 'fewer')} size={60}>fewer digits → smaller number</Label>
      <Strip items={blanks(3, sm)} cx={520} y={380} scale={0.6} />
      <Label x={820} y={388} start={sm + 10} size={64} color={C.muted}>&lt;</Label>
      <Strip items={blanks(5, sm + 14)} cx={1200} y={380} scale={0.6} />
      <Label x={140} y={535} center={false} start={wd(scene, 0, 'with')} size={60}>same length → smaller front digits win</Label>
      <Strip items={blanks(4, wd(scene, 0, 'smaller', 1), 0).map((it, i) => (i === 0 ? { ...it, k: 'blank' as Kind } : it))} cx={520} y={640} scale={0.6} dyn={(i, f) => (i === 0 && f >= fr ? { k: 'hot' } : undefined)} />
      <Strip items={blanks(4, wd(scene, 0, 'smaller', 1) + 6)} cx={1200} y={640} scale={0.6} dyn={(i, f) => (i === 0 && f >= fr + 8 ? { k: 'hot' } : undefined)} />
      <Label x={860} y={648} start={fr} size={64} color={AMB}>wins</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={610} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: count the shortfall ----------
const Length: SceneComponent = ({ scene }) => {
  const cx = 960;
  const n9 = wd(scene, 0, 'nine');
  const s25 = wd(scene, 1, 'twenty-five');
  const one = wd(scene, 2, 'one', 1), eight = wd(scene, 2, 'eight');
  const items: Item[] = [{ t: '9', from: s25, slide: true }, { t: '9', from: n9 }, { t: '9', from: n9 }, { k: 'ell', from: n9 }, { t: '9', from: n9 }, { t: '9', from: n9 }];
  const H = [1, 4, 2, 5, 1, 2, 4, 5];
  const dyn = (i: number, f: number): Partial<Item> | undefined => {
    if (f < one) return undefined;
    if (i !== H[Math.floor((f - one) / 9) % H.length]) return undefined;
    return f < eight ? { k: 'dent', sub: '?', subFrom: one } : { k: 'red', t: '8', sub: '?', subFrom: one };
  };
  return (
    <>
      <EqSplit x={cx} y={160} center parts={[[T`224 \times 9 =`, wd(scene, 0, 'twenty-four')], [T`2016`, wd(scene, 0, 'sixteen')]]} />
      <EqSplit x={cx} y={245} center parts={[[T`225 \times 9 =`, s25], [T`2025`, wd(scene, 1, 'two', 1)]]} />
      <EqSplit x={cx} y={330} center parts={[[T`2025 - 2024 =`, wd(scene, 2, "that's")], [T`1`, wd(scene, 2, 'one')]]} />
      <Label x={1290} y={346} center={false} start={wd(scene, 2, 'too')} size={52} color={AMB}>too many</Label>
      <Strip items={items} cx={cx} y={560} dyn={dyn} />
      <Brace x1={tileX(1, 6, cx, 1)} x2={tileX(5, 6, cx, 1) + TW} y={500} label="224 nines" start={wd(scene, 0, 'twenty-four')} end={s25} />
      <Brace x1={tileX(0, 6, cx, 1)} x2={tileX(5, 6, cx, 1) + TW} y={500} label="225 digits" start={s25} />
    </>
  );
};

// ---------- solution 1: the test for eleven ----------
const Test: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const cx = 540, sc = 0.7;
  const chips = ['6', '5', '4', '3', '2', '1'];
  const t0 = wd(scene, 0, 'from');
  const gen: Item[] = chips.map((c, i) => ({ k: 'blank' as Kind, chip: c, from: t0 + (5 - i) * 9 }));
  const ex: Item[] = [{ t: '1', chip: '3' }, { t: '2', chip: '2' }, { t: '1', chip: '1' }];
  return (
    <>
      <Strip items={gen} cx={cx} y={290} scale={sc} end={L3} />
      <Strip items={ex} cx={cx} y={290} scale={sc} start={L3 + 2} />
      <Card x={1000} y={170} w={860} h={640} start={4} color={VIO} />
      <Label x={1040} y={190} center={false} start={wd(scene, 0, 'eleven')} size={56} weight={900}>Test for 11</Label>
      <Label x={1040} y={270} center={false} start={wd(scene, 0, 'odd') - 6} size={52} color={GRN}>add the odd places</Label>
      <Label x={1040} y={340} center={false} start={wd(scene, 0, 'even') - 6} size={52} color={VIO}>add the even places</Label>
      <Label x={1040} y={440} center={false} start={wd(scene, 1, 'subtract')} size={52}>odd sum − even sum</Label>
      <Label x={1040} y={510} center={false} w={780} start={wd(scene, 1, 'divisible') - 8} size={52}>11 divides the number exactly when 11 divides the difference</Label>
      <Label x={1040} y={700} center={false} start={wd(scene, 1, 'multiple')} size={52} color={GRN}>(0 counts)</Label>
      <EqSplit x={100} y={500} parts={[[T`1 + 1`, wd(scene, 2, 'one', 1)], [T`- 2`, wd(scene, 2, 'minus')], [T`= 0`, wd(scene, 2, 'zero')]]} />
      <EqSplit x={100} y={600} parts={[[T`121 =`, wd(scene, 2, 'and')], [T`11 \times 11`, wd(scene, 2, 'eleven')]]} />
    </>
  );
};

// ---------- solution 1: 225 digits ----------
const S225: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const cx = 960;
  const items: Item[] = [{ t: '9', chip: '225' }, { t: '9', chip: '224' }, { t: '9', chip: '223' }, { k: 'ell' }, { t: '9', chip: '3' }, { t: '9', chip: '2' }, { t: '9', chip: '1' }];
  const e8 = wd(scene, 1, 'eight');
  const dyn = (i: number, f: number): Partial<Item> | undefined => {
    if (f >= L3 && i === 1) return { k: 'red', t: '8', dy: -(1 - ease(f, L3, 12)) * 70 };
    if (f >= e8 && f < L3 && i === 0) return { k: 'red', t: '8', dy: -(1 - ease(f, e8, 12)) * 70 };
    return undefined;
  };
  return (
    <>
      <Strip items={items} cx={cx} y={250} dyn={dyn} />
      <Brace x1={tileX(0, 7, cx, 1)} x2={tileX(6, 7, cx, 1) + TW} y={190} label="225 digits" start={wd(scene, 0, 'two')} />
      <Chip x={640} y={455} center soft color={GRN} start={wd(scene, 0, 'one')}>odd: 113</Chip>
      <Chip x={1280} y={455} center soft color={VIO} start={wd(scene, 0, 'one', 1)}>even: 112</Chip>
      <EqSplit x={cx} y={575} center end={L3} parts={[[T`113 \times 9 - 112 \times 9 =`, wd(scene, 1, 'difference')], [T`9`, wd(scene, 1, 'nine')]]} />
      <EqSplit x={540} y={690} center parts={[[T`9 - 1 =`, wd(scene, 1, 'makes')], [T`8`, wd(scene, 1, 'eight', 1)]]} />
      <Mistake x={720} y={688} start={wd(scene, 2, 'neither')} />
      <EqSplit x={1380} y={690} center parts={[[T`9 + 1 =`, wd(scene, 2, 'makes')], [T`10`, wd(scene, 2, 'ten')]]} />
      <Mistake x={1580} y={688} start={wd(scene, 2, 'neither') + 14} />
      <Chip x={1560} y={140} center color={AMB} start={wd(scene, 2, 'one', 0)}>+1 digit</Chip>
    </>
  );
};

// ---------- solution 1: 226 digits ----------
const S226: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const cx = 960;
  const items: Item[] = [{ t: '9', chip: '226' }, { t: '9', chip: '225' }, { t: '9', chip: '224' }, { k: 'ell' }, { t: '9', chip: '3' }, { t: '9', chip: '2' }, { t: '9', chip: '1' }];
  return (
    <>
      <Win from={0} to={L3}>
        <EqSplit x={100} y={150} parts={[[T`226 \times 9 =`, wd(scene, 0, 'twenty-six')], [T`2034`, wd(scene, 0, 'thirty-four')]]} />
        <EqSplit x={100} y={235} parts={[[T`2034 - 2024 =`, wd(scene, 0, 'so')], [T`10`, wd(scene, 0, 'ten')]]} />
        <Label x={700} y={250} center={false} start={wd(scene, 0, 'short')} size={52} color={RED}>shortfall</Label>
        <Strip items={items} cx={cx} y={450} start={0} />
        <Brace x1={tileX(0, 7, cx, 1)} x2={tileX(6, 7, cx, 1) + TW} y={390} label="226 digits" start={wd(scene, 0, 'two')} />
        <Chip x={640} y={675} center soft color={GRN} start={wd(scene, 1, 'one')}>odd: 113</Chip>
        <Chip x={1280} y={675} center soft color={VIO} start={wd(scene, 1, 'one') + 6}>even: 113</Chip>
        <Label x={960} y={765} start={wd(scene, 1, 'zero') - 6} size={52} color={OK}>all nines: difference 0</Label>
      </Win>
      <Win from={L3} to={L4}>
        <Card x={200} y={180} w={640} h={240} start={L3} color={GRN} />
        <Label x={520} y={270} start={wd(scene, 2, 'loses')} size={64} color={GRN}>odd loss</Label>
        <Card x={1080} y={180} w={640} h={240} start={L3} color={VIO} />
        <Label x={1400} y={270} start={wd(scene, 2, 'loses') + 8} size={64} color={VIO}>even loss</Label>
        <Label x={960} y={480} start={wd(scene, 2, 'ten')} size={60}>odd loss + even loss = 10</Label>
        <Label x={960} y={600} start={wd(scene, 2, 'difference')} size={60}>difference = even loss − odd loss</Label>
      </Win>
      <Win from={L4} to={INF}>
        <Label x={960} y={190} start={wd(scene, 3, 'differ')} size={60}>differ by at most 10</Label>
        <Slider cx={960} y={420} max={10} start={L4} sweep={[wd(scene, 3, 'losses'), wd(scene, 3, 'more')]} land={wd(scene, 3, 'equal')} />
        <Chip x={960} y={610} center color={OK} start={wd(scene, 3, 'five')}><Tex tex={T`5 + 5 = 10`} size={60} color="#fff" /></Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: front digits ----------
const Front: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const cx = 800;
  const items: Item[] = [{ t: '9', chip: '226' }, { t: '9', chip: '225' }, { k: 'ell' }, { t: '9' }, { t: '9' }];
  const five0 = wd(scene, 0, 'five'), four = wd(scene, 0, 'four');
  const five1 = wd(scene, 1, 'five'), nines = wd(scene, 1, 'nines');
  const end = lineEnd(scene, 3);
  const dyn = (i: number, fr: number): Partial<Item> | undefined => {
    if (i === 0) {
      if (fr >= L4) return { k: 'res', t: '4' };
      if (fr >= four) return { k: 'res', t: '4' };
      if (fr >= five0) return { k: 'dent', t: '9' };
    }
    if (i === 1) {
      if (fr >= L4) return { k: 'res', t: '4' };
      if (fr >= five1) return { k: 'dent', t: '9', sub: '9 − 5', subFrom: five1 };
    }
    if ((i === 3 || i === 4) && fr >= nines && fr < L3) return { glow: true };
    return undefined;
  };
  void f;
  return (
    <>
      <Strip items={items} cx={cx} y={290} dyn={dyn} />
      <Brace x1={tileX(2, 5, cx, 1)} x2={tileX(4, 5, cx, 1) + TW} y={230} label="224 nines" start={4} end={L3} />
      <Brace x1={tileX(0, 5, cx, 1)} x2={tileX(1, 5, cx, 1) + TW} y={230} label="first two digits" start={L3 + 4} color={AMB} />
      <EqSplit x={1400} y={300} center parts={[[T`9 -`, wd(scene, 0, 'nine')], [T`5 =`, five0], [T`4`, four]]} />
      <Label x={1400} y={200} start={wd(scene, 1, 'five')} size={52} color={VIO}>odd side: 5</Label>
      <ChoiceRow x={120} y={680} size={60} greenIdx={1} greenAt={wd(scene, 3, 'forty-four') + 2} start={4} />
      <Confetti x={1560} y={560} start={wd(scene, 3, 'forty-four') + 2} seed={3} />
      <Badge x={1560} y={560} value="44" start={wd(scene, 3, 'forty-four') + 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const cx = 1100, sc = 0.7;
  const R1 = 215, R2 = 400, R3 = 570;
  const nines = (from: number): Item[] => [{ t: '9', from }, { t: '9', from }, { t: '9', from }, { t: '9', from }, { k: 'ell', from }, { t: '9', from }, { t: '9', from }];
  const dTiles = (txt: string, from: number): Item[] => [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 4 ? { k: 'ell' as Kind, from } : { k: 'D' as Kind, t: txt, from }));
  const nTiles = (from: number): Item[] => [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 4 ? { k: 'ell' as Kind, from } : { k: 'n' as Kind, t: 'n', from }));
  const d3 = wd(scene, 2, 'how');
  const f = useCurrentFrame();
  const dTxt = 'd';
  const w5 = [wd(scene, 4, 'five'), wd(scene, 4, 'five', 2), wd(scene, 4, 'five', 3)];
  const zer = wd(scene, 4, 'zeros');
  const d5: Item[] = [{ t: '5', k: 'D', chip: '226', from: w5[1] }, { t: '5', k: 'D', chip: '225', from: w5[2] }, { t: '0', k: 'D', from: zer }, { t: '0', k: 'D', from: zer }, { k: 'ell', from: zer }, { t: '0', k: 'D', from: zer }];
  const four = wd(scene, 5, 'forty-four');
  const n6: Item[] = [{ t: '9', chip: '226' }, { t: '9', chip: '225' }, { t: '9' }, { t: '9' }, { k: 'ell' }, { t: '9' }];
  const dyn6 = (i: number, fr: number): Partial<Item> | undefined => {
    if (i < 2) {
      if (fr >= four) return { k: 'res', t: '4' };
      if (fr >= wd(scene, 5, 'five') + (i ? 20 : 0)) return { k: 'dent', t: '9' };
    }
    return undefined;
  };
  return (
    <>
      {/* L1-L3: the nines, minus D, equals N */}
      <Win from={0} to={L4}>
        <Label x={60} y={R1 + 20} center={false} start={wd(scene, 0, 'two')} size={52}>all nines</Label>
        <Strip items={nines(wd(scene, 0, 'nines'))} cx={cx} y={R1} scale={sc} />
        <Brace x1={tileX(0, 7, cx, sc)} x2={tileX(6, 7, cx, sc) + TW * sc} y={R1 - 45} label="226 nines" start={wd(scene, 0, 'two')} />
        {[[0, 1], [2, 3], [5, 6]].map(([a, b], k) => (
          <Brace key={k} below x1={tileX(a, 7, cx, sc)} x2={tileX(b, 7, cx, sc) + TW * sc} y={R1 + 95} label="99" start={wd(scene, 0, 'ninety-nine') + k * 8} color={AMB} />
        ))}
        <EqSplit x={1500} y={R1 - 10} parts={[[T`99 =`, wd(scene, 0, 'ninety-nine', 1)], [T`11 \times 9`, wd(scene, 0, 'eleven')]]} size={56} />
        <Label x={60} y={R2 + 20} center={false} start={wd(scene, 1, 'minus')} size={52}>− D</Label>
        <Strip items={dTiles(dTxt, wd(scene, 1, 'minus'))} cx={cx} y={R2} scale={sc} />
        <Label x={60} y={R3 + 20} center={false} start={wd(scene, 1, 'n')} size={52}>= N</Label>
        <Strip items={nTiles(wd(scene, 1, 'n'))} cx={cx} y={R3} scale={sc} />
        <Label x={960} y={740} start={wd(scene, 2, 'add')} size={56} color={RED}>digits of D add to 10</Label>
        <Label x={1500} y={R2 + 5} center={false} start={d3} size={56} color={RED}>d = 9 − n</Label>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Label x={960} y={260} start={L4 + 4} size={64}>N works exactly when D works</Label>
        <Label x={960} y={420} start={wd(scene, 3, 'smallest')} size={64} color={VIO}>smallest N  ↔  biggest D</Label>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Label x={960} y={190} start={wd(scene, 4, 'splits')} size={60}>11 test: the 10 splits into 5 and 5</Label>
        <Label x={60} y={R2 + 20} center={false} start={wd(scene, 4, 'biggest')} size={52}>D</Label>
        <Strip items={d5} cx={cx} y={R2} scale={sc} start={wd(scene, 4, 'biggest')} />
      </Win>
      {/* L6 */}
      <Win from={L6} to={INF}>
        <Label x={60} y={R1 + 20} center={false} start={L6} size={52}>all nines</Label>
        <Strip items={nines(L6)} cx={cx} y={R1} scale={sc} />
        <Label x={60} y={R2 + 20} center={false} start={L6} size={52}>− D</Label>
        <Strip items={d5.map((it) => ({ ...it, from: L6 }))} cx={cx} y={R2} scale={sc} />
        <Label x={60} y={R3 + 20} center={false} start={L6} size={52}>= N</Label>
        <Strip items={n6.map((it) => ({ ...it, chip: undefined }))} cx={cx} y={R3} scale={sc} dyn={dyn6} />
        <EqSplit x={1500} y={R3 - 10} parts={[[T`9 - 5 = 4`, wd(scene, 5, 'five')]]} size={56} />
        <Badge x={1700} y={R1 + 20} value="44" start={four} />
        <Chip x={960} y={725} center color={VIO} start={wd(scene, 5, 'pick')}>Use it when the digits are almost all nines</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  // card windows: [first line, last line]
  const act = (f: number, a: number, b: number) => (f >= L(a) && f < (b + 1 >= scene.lines.length ? 1e9 : L(b + 1)) ? 1 : 0.35);
  const f = useCurrentFrame();
  const hdr = (v: string) => <div style={{ position: 'absolute', left: 20, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900 }}>{v}</div>;
  return (
    <>
      {/* D 89 */}
      <Card x={30} y={150} w={920} h={280} start={0} dim={act(f, 0, 0)}>
        {hdr('D  89')}
      </Card>
      <Strip items={[{ t: '8' }, { t: '9' }, { t: '9' }, { k: 'ell' }, { t: '9' }]} cx={650} y={175} scale={0.6} start={wd(scene, 0, "tobias's") } dyn={() => undefined} />
      <Label x={60} y={290} center={false} start={wd(scene, 0, 'digits')} size={48} color={OK}>digit sum 2024 ✓</Label>
      <Label x={60} y={360} center={false} start={wd(scene, 0, 'difference')} size={48} color={RED}>difference 8 ✗</Label>
      <Label x={600} y={290} center={false} start={wd(scene, 0, "tobias's")} size={48} color={C.muted}>225 digits</Label>
      {/* E 98 */}
      <Card x={970} y={150} w={910} h={280} start={L(1)} dim={act(f, 1, 1)}>
        <div style={{ position: 'absolute', left: 20, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900 }}>E  98</div>
      </Card>
      <Strip items={[{ t: '9' }, { t: '8', k: 'hot', chip: '2' }, { t: '9' }, { k: 'ell' }, { t: '9' }]} cx={1590} y={175} scale={0.6} start={L(1) + 6} />
      <Label x={1000} y={290} center={false} start={wd(scene, 1, 'eight')} size={48} color={VIO}>8 in an even place</Label>
      <Label x={1000} y={360} center={false} start={wd(scene, 1, 'difference')} size={48} color={RED}>difference 10 ✗</Label>
      {/* A 17 */}
      <Card x={30} y={450} w={1190} h={390} start={L(2)} dim={act(f, 2, 3)}>
        <div style={{ position: 'absolute', left: 20, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900 }}>A  17</div>
      </Card>
      <Strip items={[{ t: '1' }, { t: '7' }, { t: '9' }, { k: 'ell' }, { t: '9' }]} cx={480} y={590} scale={0.6} start={L(2) + 6} />
      <Brace x1={tileX(0, 5, 480, 0.6)} x2={tileX(1, 5, 480, 0.6) + TW * 0.6} y={545} label="10" start={wd(scene, 2, 'ten')} color={RED} />
      <Label x={60} y={770} center={false} start={wd(scene, 2, 'two')} size={48} color={C.muted}>226 digits</Label>
      <Label x={tileX(0, 5, 480, 0.6) + 33} y={690} start={wd(scene, 3, 'eight')} size={48} color={RED}>8</Label>
      <Label x={tileX(1, 5, 480, 0.6) + 33} y={690} start={wd(scene, 3, 'two', 0)} size={48} color={RED}>2</Label>
      <EqSplit x={760} y={470} size={56} parts={[[T`9 - 1 = 8`, wd(scene, 3, 'one')]]} />
      <EqSplit x={760} y={555} size={56} parts={[[T`9 - 7 = 2`, wd(scene, 3, 'seven')]]} />
      <Label x={760} y={650} center={false} start={wd(scene, 3, "that's")} size={48}>8 and 2 ≠ 5 and 5</Label>
      <Label x={760} y={725} center={false} start={wd(scene, 3, 'eleven')} size={48} color={RED}>11 ✗</Label>
      {/* C 49 */}
      <Card x={1240} y={450} w={640} h={390} start={L(4)} dim={act(f, 4, 5)}>
        <div style={{ position: 'absolute', left: 20, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900 }}>C  49</div>
      </Card>
      <Strip items={[{ t: '4' }, { t: '9' }, { k: 'ell' }, { t: '9' }, { t: '4', chip: '1' }]} cx={1560} y={555} scale={0.6} start={L(4) + 6} dyn={(i, fr) => (i === 1 && fr >= wd(scene, 5, 'bigger') ? { k: 'hot' } : undefined)} />
      <Label x={1275} y={705} center={false} start={wd(scene, 4, 'five')} size={48} color={GRN}>5 on the last digit</Label>
      <Label x={1275} y={770} center={false} start={wd(scene, 5, 'pass')} size={48} color={OK}>11 ✓</Label>
      <Label x={1430} y={770} center={false} start={wd(scene, 5, 'bigger')} size={48}>49…94 &gt; 44…9</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; x: number; y: number; sz: number; m1?: number; m2?: number }> = ({ w, x, y, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The digits {mk(m1, 'add up to 150')}. What are the first two digits of the smallest such number that is {mk(m2, 'divisible by 11')}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={160} y={330} w={1600} sz={64} m1={wd(scene, 0, 'one')} m2={wd(scene, 1, 'divisible')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={300} w={1140} sz={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const w = (i: number, p: string, nth = 0) => wd(scene, i, p, nth);
  const cx = 960;
  const s17: Item[] = [{ t: '9', chip: '17' }, { t: '9', chip: '16' }, { t: '9', chip: '15' }, { k: 'ell' }, { t: '9', chip: '3' }, { t: '9', chip: '2' }, { t: '9', chip: '1' }];
  const s18: Item[] = [{ t: '9' }, { t: '9' }, { t: '9' }, { k: 'ell' }, { t: '9' }, { t: '9' }, { t: '9' }];
  const dyn7 = (i: number, f: number): Partial<Item> | undefined => {
    if (i > 1) return undefined;
    if (f >= L7) return { k: 'res', t: '3' };
    if (f >= w(5, 'six') ) return { k: 'dent', t: '9', sub: '9−6', subFrom: w(5, 'nine') };
    return undefined;
  };
  void L6;
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={100} y={160} parts={[[T`16 \times 9 =`, w(0, 'sixteen')], [T`144`, w(0, 'forty-four')]]} />
        <Label x={720} y={176} center={false} start={w(0, 'too')} size={52} color={AMB}>too few</Label>
        <EqSplit x={100} y={250} parts={[[T`17 \times 9 =`, w(0, 'seventeen')], [T`153`, w(0, 'fifty-three')]]} />
        <Label x={720} y={266} center={false} start={w(0, 'three')} size={52} color={RED}>3 too many</Label>
        <Strip items={s17} cx={cx - 300} y={470} start={L2} />
        <Brace x1={tileX(0, 7, cx - 300, 1)} x2={tileX(6, 7, cx - 300, 1) + TW} y={410} label="17 digits" start={w(1, 'seventeen')} />
        <Chip x={420} y={690} center soft color={GRN} start={w(1, 'nine', 0)}>odd: 9</Chip>
        <Chip x={880} y={690} center soft color={VIO} start={w(1, 'eight')}>even: 8</Chip>
        <Label x={650} y={775} start={w(1, 'difference')} size={52}>difference 9</Label>
        {[6, 8, 10, 12].map((v, k) => (
          <div key={v}>
            <Chip x={1420} y={200 + k * 130} soft color={C.ink} start={w(2, ['six', 'eight', 'ten', 'twelve'][k], 1 * (k === 1 ? 0 : 0))} size={56}>{v}</Chip>
            <Mistake x={1650} y={205 + k * 130} start={w(2, ['six', 'eight', 'ten', 'twelve'][k], 0) + 10} />
          </div>
        ))}
        <Label x={1420} y={150} center={false} start={w(2, 'losing')} size={48} color={C.muted}>not multiples of 11</Label>
      </Win>
      <Win from={L4} to={L6}>
        <EqSplit x={100} y={160} parts={[[T`18 \times 9 =`, w(3, 'eighteen')], [T`162`, w(3, 'sixty-two')]]} />
        <EqSplit x={100} y={250} parts={[[T`162 - 150 =`, w(3, 'twelve') - 8], [T`12`, w(3, 'twelve')]]} />
        <Label x={760} y={266} center={false} start={w(3, 'too')} size={52} color={RED}>too many</Label>
        <Label x={960} y={380} start={w(4, 'even') - 4} size={52} color={C.muted}>differences are even, at most 12</Label>
        <Slider cx={960} y={540} max={12} start={w(4, 'those')} sweep={[w(4, 'losses'), w(4, 'twelve')]} land={w(4, 'zero')} />
        <Chip x={960} y={700} center color={OK} start={w(4, 'six', 0)}><Tex tex={T`6 \mid 6`} size={60} color="#fff" /></Chip>
      </Win>
      <Win from={L6} to={INF}>
        <Strip items={s18} cx={cx} y={330} dyn={dyn7} />
        <Brace x1={tileX(0, 7, cx, 1)} x2={tileX(1, 7, cx, 1) + TW} y={270} label="first two digits" start={w(5, 'first')} color={AMB} />
        <Confetti x={1500} y={560} start={end} seed={7} />
        <Badge x={cx} y={650} value="33" start={w(6, 'thirty-three') + 2} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const cx = 960;
  const items: Item[] = [{ k: 'dent', t: '9' }, { k: 'dent', t: '9' }, { t: '9' }, { k: 'dent', t: '9' }, { k: 'ell' }, { t: '9' }];
  return (
    <>
      <Strip items={items} cx={cx} y={250} end={L2 + 120} />
      <Label x={960} y={470} start={wd(scene, 0, 'nines')} end={L2 + 120} size={60} weight={900}>nines − shortfall</Label>
      <Label x={960} y={570} start={wd(scene, 0, 'eleven')} end={L2 + 120} size={56}>the 11 test splits it: <span style={{ color: GRN }}>odd</span> | <span style={{ color: VIO }}>even</span></Label>
      <SignOff start={at(scene, 1, 0.1)} text="Have fun testing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-length': Length,
  'sol1-test': Test,
  'sol1-225': S225,
  'sol1-226': S226,
  'sol1-front': Front,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): Tobias's strip of nines and a failed ÷ 11. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Why Not', <span key="u" style={{ color: RED }}>89?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: MET, whiteSpace: 'nowrap' }}>digit sum 2024</div>
      <div style={{ width: 600, height: 18, boxSizing: 'border-box', borderLeft: `7px solid ${MET}`, borderRight: `7px solid ${MET}`, borderTop: `7px solid ${MET}`, borderRadius: '14px 14px 0 0', marginBottom: -14 }} />
      <div style={{ display: 'flex', gap: 8 }}>
        {['8', '9', '9', '…', '9'].map((t, i) => (
          <div key={i} style={{ width: 108, height: 150, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, background: t === '…' ? 'transparent' : NEU, color: t === '…' ? MET : C.ink, border: t === '…' ? 'none' : `6px solid ${i === 0 ? RED : '#cfd4e2'}` }}>
            {t}
          </div>
        ))}
      </div>
      <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 96, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>÷ 11 ✗</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void N9;
