import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-one-two-short';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const GRN = C.primary;
const ORG = '#f08a1c';

// ---------- number theory helpers ----------
const v2 = (n: number) => { let k = 0; while (n % 2 === 0) { n /= 2; k++; } return k; };
type Tone = 'grey' | 'vio' | 'org' | 'grn' | 'red' | 'blank';
const TONES: Record<Tone, { bg: string; bd: string }> = {
  grey: { bg: '#e8eaf1', bd: '#cfd4e2' },
  vio: { bg: 'rgba(123, 97, 255, 0.18)', bd: VIO },
  org: { bg: 'rgba(240, 138, 28, 0.2)', bd: ORG },
  grn: { bg: 'rgba(12, 194, 129, 0.25)', bd: GRN },
  red: { bg: 'rgba(239, 67, 67, 0.12)', bd: RED },
  blank: { bg: '#fff', bd: '#b4bccf' },
};
const toneOf = (n: number): Tone => { const k = v2(n); return k === 0 ? 'grey' : k === 1 ? 'vio' : k === 2 ? 'org' : 'grn'; };

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = true, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The answer badge: green "560 · A" and confetti at `start`; the chime waits for `chime`, the end of the spoken line. */
const Badge: React.FC<{ x: number; y: number; start: number; chime: number; text: string }> = ({ x, y, start, chime, text }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chime start={chime} />
      {f >= start && <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${Math.min(1.12, pop(f, start))})`, background: OK, color: '#fff', borderRadius: 999, padding: '6px 52px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.2)' }}>{text} ✓</div>}
      <Confetti x={x} y={y + 40} start={start} seed={7} />
    </>
  );
};

/** A number tile. `size` is the square side; wide tiles pass `w`. */
const Tile: React.FC<{ n?: number | string; x: number; y: number; size?: number; w?: number; tone?: Tone; start?: number; end?: number; dim?: number; glow?: number; strike?: boolean; children?: React.ReactNode }> = ({
  n, x, y, size = 116, w, tone = 'grey', start = 0, end = INF, dim = 1, glow = 0, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = TONES[tone];
  const p = ease(f, start, 10);
  const wd = w ?? size;
  return (
    <div style={{ position: 'absolute', left: x - wd / 2, top: y - size / 2, width: wd, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: t.bg, border: `${Math.max(4, size * 0.04)}px ${tone === 'blank' ? 'dashed' : 'solid'} ${t.bd}`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, opacity: p * (1 - ease(f, end - 7, 7)) * dim, transform: `scale(${(0.88 + 0.12 * p) * (1 + 0.1 * glow)})`, boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${ORG}` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      {n !== undefined && <span style={{ fontSize: Math.max(48, size * 0.52), fontWeight: 900, color: C.ink, textDecoration: strike ? 'line-through' : 'none' }}>{n}</span>}
      {children}
    </div>
  );
};

/** A purple token. Size ≥ 56 carries the white "2". */
const Disc: React.FC<{ x?: number; y?: number; size?: number; start?: number; dashed?: boolean; abs?: boolean }> = ({ x = 0, y = 0, size = 56, start = 0, dashed = false, abs = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: abs ? 'absolute' : 'relative', left: abs ? x - size / 2 : undefined, top: abs ? y - size / 2 : undefined, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', flex: 'none', transform: `scale(${Math.min(1.1, p)})`,
      background: dashed ? 'transparent' : VIO, border: dashed ? `5px dashed ${RED}` : 'none', color: '#fff', fontSize: 0.86 * size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {!dashed && size >= 56 ? '2' : ''}
    </div>
  );
};

/** Row of n tokens centred on cx. */
const Discs: React.FC<{ cx: number; y: number; n: number; size?: number; start?: number; gap?: number }> = ({ cx, y, n, size = 56, start = 0, gap = 8 }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Disc key={i} x={cx + (i - (n - 1) / 2) * (size + gap)} y={y} size={size} start={start + i * 5} />)}
  </>
);

/** Meter: three slots, filled at `fills` frames. Green when full, red outline while short. */
const Meter: React.FC<{ x: number; y: number; fills: number[]; start?: number; end?: number; label?: boolean; short?: boolean }> = ({ x, y, fills, start = 0, end = INF, label = true, short = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = fills.filter((s) => f >= s).length;
  const full = n >= 3;
  const col = full ? OK : short ? RED : '#b4bccf';
  return (
    <div style={{ position: 'absolute', left: x, top: y - 44, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ display: 'flex', gap: 14, padding: '10px 18px', borderRadius: 999, border: `5px solid ${col}`, background: full ? 'rgba(33,196,93,0.12)' : '#fff' }}>
        {[0, 1, 2].map((i) => (f >= fills[i] ? <Disc key={i} abs={false} size={64} start={fills[i]} /> : <div key={i} style={{ width: 64, height: 64, borderRadius: '50%', boxSizing: 'border-box', border: `5px dashed ${short ? RED : '#b4bccf'}` }} />))}
      </div>
      {label && <span style={{ fontSize: 48, fontWeight: 800, color: full ? OK : C.muted }}>{full ? 'full!' : 'needs 3'}</span>}
    </div>
  );
};

/** Grid of tiles 1..N, `cols` per row, centred on x=960, first row centred at y. */
const Grid: React.FC<{ cx0?: number; N: number; cols: number; y: number; pitch: number; size: number; colorAt?: number; start?: number; dimIf?: (n: number) => boolean; glow?: number; extra?: (n: number) => Partial<React.ComponentProps<typeof Tile>> }> = ({
  cx0 = 960, N, cols, y, pitch, size, colorAt = INF, start = 0, dimIf, glow = 0, extra,
}) => {
  const f = useCurrentFrame();
  const col = f >= colorAt;
  return (
    <>
      {Array.from({ length: N }, (_, i) => {
        const n = i + 1;
        const cx = cx0 + ((i % cols) - (cols - 1) / 2) * pitch;
        const cy = y + Math.floor(i / cols) * pitch;
        return <Tile key={n} n={n} x={cx} y={cy} size={size} start={start + (n % cols) * 1} tone={col ? toneOf(n) : 'grey'} dim={dimIf && dimIf(n) ? 0.3 : 1} glow={glow} {...(extra ? extra(n) : {})} />;
      })}
    </>
  );
};

const CHOICES = ['560', '580', '695', '1020', '1140'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; shown?: number[]; hot?: Record<number, number>; start?: number }> = ({ x, y, size, shown, hot = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const s = shown ? shown[i] : start;
        const h = hot[i] ?? INF;
        const on = f >= h;
        return (
          <div key={i} style={{ background: C.card, color: C.ink, border: `4px solid ${on ? RED : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, s, 8) }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; n?: number; marks?: number[] }> = ({ x = 960, y, w, sz, n = 20, marks = [INF, INF] }) => {
  const f = useCurrentFrame();
  const a = ease(f, marks[0], 10), b = ease(f, marks[1], 10);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 36px', fontSize: sz, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      How many{' '}
      <span style={{ background: `rgba(123,97,255,${0.2 * a})`, borderRadius: 10, padding: '0 8px' }}>3-element subsets</span>{' '}
      of <Tex tex={`\\{1, 2, \\ldots, ${n}\\}`} size={sz + 4} />{' '}have a{' '}
      <span style={{ background: `rgba(12,194,129,${0.25 * b})`, borderRadius: 10, padding: '0 8px' }}>product that is a multiple of 8</span>?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const k = ease(f, 40, 14);
  return (
    <>
      <Label x={960} y={130} start={0} size={60} color={C.muted}>3 numbers · product a multiple of 8</Label>
      <Grid N={20} cols={10} y={420} pitch={132} size={116} />
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 960, top: 640, transform: `translateX(-50%) scale(${0.8 + 0.2 * pop(f, 6)})`, background: '#fff', border: `6px solid ${RED}`, borderRadius: 36, padding: '0 80px', fontSize: 100, fontWeight: 900, color: k > 0.5 ? RED : C.ink, textDecoration: k > 0.5 ? 'line-through' : 'none', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>695</div>
      </Win>
      <Win from={L1}>
        {[-1, 0, 1].map((d) => <Tile key={d} x={960 + d * 180} y={775} tone="blank" start={L1} />)}
        <Label x={960} y={625} start={L1 + 6} size={60} color={VIO}>a trio slips through</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const hot = { 2: at(scene, 3, 0.6) };
  return (
    <>
      <QCard y={110} w={1700} sz={50} marks={[at(scene, 1, 0.6), at(scene, 2, 0.35)]} />
      <Grid N={20} cols={10} y={400} pitch={104} size={88} start={at(scene, 1)} glow={0} />
      <ChoiceRow x={80} y={650} size={52} shown={[at(scene, 3), at(scene, 3, 0.3), at(scene, 3, 0.6), at(scene, 4), at(scene, 4, 0.5)]} hot={hot} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sw = ease(f, at(scene, 0, 0.5), 20);
  const xs = [-240, 0, 240].map((x, i) => 960 + x + Math.sin(sw * Math.PI * 2) * (i === 1 ? 0 : i === 0 ? 120 : -120));
  return (
    <>
      <Chip x={960} y={120} start={0} color={VIO} soft size={52}>3-element subset = trio, any order</Chip>
      <Win from={0} to={L1}>
        {xs.map((x, i) => <Tile key={i} x={x} y={340} tone="blank" start={4} />)}
      </Win>
      <Win from={L1} to={L2}>
        {[3, 6, 20].map((n, i) => <Tile key={n} n={n} x={960 + (i - 1) * 200} y={300} start={L1} />)}
        <Eq x={960} y={450} start={at(scene, 1, 0.45)} tex={T`3 \times 6 \times 20 = 360 = 45 \times 8`} size={72} />
        <Label x={960} y={600} start={at(scene, 1, 0.7)} size={72} color={OK}>✓ works</Label>
      </Win>
      <Win from={L2}>
        {[2, 5, 7].map((n, i) => <Tile key={n} n={n} x={960 + (i - 1) * 200} y={300} start={L2} />)}
        <Eq x={960} y={450} start={at(scene, 2, 0.35)} tex={T`2 \times 5 \times 7 = 70`} size={72} />
        <Eq x={960} y={560} start={at(scene, 2, 0.6)} tex={T`70 \div 8 = 8 \ \text{R}\ 6`} size={72} />
        <Label x={960} y={680} start={at(scene, 2, 0.7)} size={72} color={RED}>✗ not a multiple</Label>
      </Win>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; n?: number; showChoices?: boolean }> = ({ scene, n = 20, showChoices = true }) => (
  <>
    <QCard y={110} w={1240} sz={48} n={n} />
    {showChoices && <ChoiceRow x={60} y={470} size={48} start={0} />}
    {!showChoices && <Grid cx0={600} N={12} cols={6} y={430} pitch={150} size={112} />}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: tokens ----------
const ROWS: { label: string; nums: number[]; count: number; tone: Tone }[] = [
  { label: '0 tokens', nums: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], count: 10, tone: 'grey' },
  { label: '1 token', nums: [2, 6, 10, 14, 18], count: 5, tone: 'vio' },
  { label: '2 tokens', nums: [4, 12, 20], count: 3, tone: 'org' },
  { label: '3+ tokens', nums: [8, 16], count: 2, tone: 'grn' },
];
const Tokens: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L5 = at(scene, 5);
  const rowStart = [at(scene, 1, 0.45), at(scene, 2, 0.2), at(scene, 3, 0.2), at(scene, 4, 0.2)];
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={170} start={0} tex={T`8 = 2 \times 2 \times 2`} size={96} />
        <Discs cx={960} y={380} n={3} size={96} start={at(scene, 0, 0.55)} gap={24} />
        <Meter x={960} y={560} fills={[at(scene, 0, 0.7), at(scene, 0, 0.78), at(scene, 0, 0.86)]} start={at(scene, 0, 0.5)} />
        <Label x={960} y={680} start={at(scene, 0, 0.8)} size={56} color={C.muted}>need at least three 2s</Label>
      </Win>
      <Win from={L1} to={L5}>
        {ROWS.map((r, k) => {
          const y = 190 + k * 150;
          const s = rowStart[k];
          const pitch = k === 3 ? 180 : 112; // 8 and 16 carry wide token rows
          return (
            <div key={k}>
              <Label x={60} y={y - 30} start={s} center={false} size={52} color={C.ink}>{r.label}</Label>
              {r.nums.map((n, j) => {
                const cx = 440 + j * pitch;
                return (
                  <Tile key={n} n={n} x={cx} y={y} size={96} tone={r.tone} start={s + j * 3}>
                    {null}
                  </Tile>
                );
              })}
              {r.nums.map((n, j) => v2(n) > 0 && <Discs key={'d' + n} cx={440 + j * pitch} y={y + 70} n={Math.min(v2(n), 4)} size={30} gap={4} start={s + j * 3 + 6} />)}
              <Label x={1640} y={y - 30} start={s + 10} center={false} size={56} color={C.ink}>→ {r.count}</Label>
            </div>
          );
        })}
      </Win>
      <Win from={L5}>
        {[[2, 'vio', 1], [4, 'org', 2], [5, 'grey', 0]].map(([n, tone, k], i) => (
          <div key={i}>
            <Tile n={n as number} x={560 + i * 250} y={200} tone={tone as Tone} start={L5} />
            <Discs cx={560 + i * 250} y={295} n={k as number} size={56} start={at(scene, 5, 0.3 + i * 0.1)} />
          </div>
        ))}
        <Meter x={960} y={420} fills={[at(scene, 5, 0.45), at(scene, 5, 0.55), at(scene, 5, 0.65)]} start={at(scene, 5, 0.4)} />
        <Eq x={960} y={490} start={at(scene, 5, 0.5)} tex={T`1 + 2 + 0 = 3 \ \checkmark`} size={72} />
        <Eq x={960} y={590} start={at(scene, 5, 0.65)} tex={T`2 \times 4 \times 5 = 40 = 5 \times 8`} size={72} />
        <Chip x={960} y={710} start={at(scene, 5, 0.8)} color={OK} size={56}>3 tokens or more = hit</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const perms = ['2 · 4 · 5', '2 · 5 · 4', '4 · 2 · 5', '4 · 5 · 2', '5 · 2 · 4', '5 · 4 · 2'];
  return (
    <>
      <Win from={0} to={L2}>
        <Eq x={960} y={130} start={at(scene, 0, 0.3)} tex={T`20 \times 19 \times 18`} size={96} />
      </Win>
      <Win from={L1} to={L2}>
        {perms.map((p, i) => (
          <Label key={i} x={560 + (i % 3) * 400} y={300 + Math.floor(i / 3) * 90} start={at(scene, 1, 0.1 + i * 0.05)} size={56} color={VIO}>{p}</Label>
        ))}
        <Label x={960} y={490} start={at(scene, 1, 0.3)} size={52} color={C.muted}>one trio, six orders</Label>
        <Eq x={960} y={600} start={at(scene, 1, 0.45)} tex={T`20 \times 19 \times 18 \div 6 = 1140`} size={84} />
      </Win>
      <Win from={L2}>
        <Label x={960} y={190} start={L2} size={96} color={RED}>Misses</Label>
        {['0 tokens', '1 token', '2 tokens'].map((t, i) => <Chip key={t} x={500 + i * 460} y={420} start={at(scene, 2, 0.35 + i * 0.12)} color={RED} soft size={64}>{t}</Chip>)}
      </Win>
    </>
  );
};

// ---------- solution 1: cases ----------
const CASE_Y = [210, 400, 590, 780];
const Case: React.FC<{ k: number; start: number; tiles: { tone: Tone; label: string; n?: number; discs?: number; w?: number; pulse?: boolean }[] }> = ({ k, start, tiles }) => {
  const f = useCurrentFrame();
  let x = 540;
  return (
    <>
      {tiles.map((t, i) => {
        const w = t.w ?? 150;
        const cx = x + w / 2;
        x += w + 16;
        const pl = t.pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, ((f - start) % 60) / 40))) : 0;
        return (
          <Tile key={i} x={cx} y={CASE_Y[k]} size={104} w={w} tone={t.tone} start={start + i * 3} glow={pl}>
            {t.n !== undefined && <span style={{ fontSize: 56, fontWeight: 900 }}>{t.n}</span>}
            {t.discs ? Array.from({ length: t.discs }, (_, j) => <Disc key={j} abs={false} size={56} />) : null}
            {t.n === undefined && !t.discs && <span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{t.label}</span>}
          </Tile>
        );
      })}
    </>
  );
};
const Cases: SceneComponent = ({ scene }) => {
  const strip = ['0 tokens', '1 token', '2 tokens', 'also 2 tokens'];
  const ex = 1200;
  const eq = (k: number, off: number) => CASE_Y[k] - 40 + off;
  const odd = { tone: 'grey' as Tone, label: 'odd' };
  const one = { tone: 'vio' as Tone, label: '', discs: 1 };
  return (
    <>
      {strip.map((s, k) => <Label key={k} x={40} y={CASE_Y[k] - 30} start={k === 3 ? at(scene, 7) : 0} center={false} size={48} color={C.muted}>{s}</Label>)}
      <Case k={0} start={at(scene, 0)} tiles={[odd, odd, odd]} />
      <Eq x={ex} y={eq(0, 0)} center={false} start={at(scene, 1, 0.3)} tex={T`10 \times 9 \times 8 \div 6 = 120`} size={60} />
      <Case k={1} start={at(scene, 2)} tiles={[one, odd, odd]} />
      <Eq x={ex} y={eq(1, -40)} center={false} start={at(scene, 3, 0.4)} tex={T`10 \times 9 \div 2 = 45`} size={60} />
      <Label x={540} y={CASE_Y[1] + 56} start={at(scene, 3, 0.5)} center={false} size={48} color={C.muted}>÷ 2: either order</Label>
      <Eq x={ex} y={eq(1, 30)} center={false} start={at(scene, 4, 0.3)} tex={T`5 \times 45 = 225`} size={60} />
      <Label x={1620} y={eq(1, 44)} start={at(scene, 4)} center={false} size={48} color={VIO}>5 numbers</Label>
      <Case k={2} start={at(scene, 5)} tiles={[one, one, odd]} />
      <Eq x={ex} y={eq(2, -40)} center={false} start={at(scene, 6, 0.1)} tex={T`5 \times 4 \div 2 = 10`} size={60} />
      <Eq x={ex} y={eq(2, 30)} center={false} start={at(scene, 6, 0.6)} tex={T`10 \times 10 = 100`} size={60} />
      <Win from={at(scene, 7)}>
        <Case k={3} start={at(scene, 7)} tiles={[{ tone: 'org', label: '', n: 4, discs: 2, w: 250, pulse: true }, odd, odd]} />
      </Win>
      <Label x={ex} y={eq(3, -62)} start={at(scene, 8)} center={false} size={48} color={ORG}>4, 12, 20: 3 numbers</Label>
      <Eq x={ex} y={eq(3, 10)} center={false} start={at(scene, 8, 0.4)} tex={T`3 \times 45 = 135`} size={60} />
    </>
  );
};

// ---------- solution 1: finish ----------
const Finish: SceneComponent = ({ scene }) => (
  <>
    <Eq x={960} y={170} start={at(scene, 0, 0.3)} tex={T`120 + 225 + 100 + 135 = 580`} size={96} />
    <Label x={960} y={330} start={at(scene, 0, 0.7)} size={52} color={RED}>580 misses</Label>
    <Eq x={960} y={420} start={at(scene, 1, 0.3)} tex={T`1140 - 580 = ?`} size={96} />
    <Badge x={960} y={640} start={at(scene, 2, 0.8)} chime={at(scene, 2, 1)} text="560 · A" />
  </>
);

// ---------- solution 2 ----------
const TR = [240, 360, 480, 600]; // rows: 0, 1, 2, 3 evens
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const H = (txt: string, x: number) => <Label x={x} y={130} start={L(0, 0.3)} size={48} color={C.muted} center={false}>{txt}</Label>;
  const R = (k: number, txt: string, start: number) => <Label x={70} y={TR[k] - 24} start={start} size={56} center={false}>{txt}</Label>;
  const CNT = (k: number, txt: string, start: number, color = OK) => <Label x={1600} y={TR[k] - 24} start={start} center={false} size={64} color={color}>{txt}</Label>;
  const y2 = TR[2] + 4, y3 = TR[3] + 4;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={960} y={150} start={0} size={56} color={C.muted}>evens</Label>
        {Array.from({ length: 10 }, (_, i) => <Tile key={i} n={2 * (i + 1)} x={330 + i * 140} y={290} size={96} tone={toneOf(2 * (i + 1))} start={L(0, 0.35) + i * 2} />)}
        <Label x={960} y={340} start={L(0, 0.5)} size={56} color={C.muted}>odds</Label>
        {Array.from({ length: 10 }, (_, i) => <Tile key={i} n={2 * i + 1} x={330 + i * 140} y={470} size={96} tone="grey" start={L(0, 0.6) + i * 2} />)}
      </Win>
      <Win from={L(1)}>
        {H('evens', 70)}{H('works when', 520)}{H('count', 1600)}
        {R(0, '0 evens', L(1))}
        <Label x={520} y={TR[0] - 24} start={L(1)} center={false} size={56} color={RED}>never: no tokens</Label>
        {CNT(0, '0', L(1, 0.5), RED)}
        {R(3, '3 evens', L(2))}
        <Label x={520} y={TR[3] - 24} start={L(2)} center={false} size={56} color={OK}>always</Label>
        <Meter x={1100} y={TR[3] + 4} fills={[L(2, 0.3), L(2, 0.45), L(2, 0.6)]} start={L(2, 0.2)} label={false} />
        {CNT(3, '120', L(3, 0.5))}
        <Eq x={960} y={730} start={L(3, 0.1)} end={L(4)} tex={T`10 \times 9 \times 8 \div 6 = 120`} size={64} />
        {R(2, '2 evens', L(4))}
        <Win from={L(4)} to={L(5)}>
          <Tile n={2} x={560} y={y2} size={84} tone="vio" start={L(4)} />
          <Tile n={6} x={660} y={y2} size={84} tone="vio" start={L(4)} />
          <Meter x={860} y={y2} fills={[L(4, 0.5), L(4, 0.55), INF]} start={L(4, 0.45)} label={false} short />
          <Tile n={2} x={1110} y={y2} size={84} tone="vio" start={L(4, 0.6)} />
          <Tile n={4} x={1210} y={y2} size={84} tone="org" start={L(4, 0.6)} />
          <Meter x={1410} y={y2} fills={[L(4, 0.8), L(4, 0.82), L(4, 0.84)]} start={L(4, 0.75)} label={false} />
        </Win>
        <Win from={L(5)}>
          {[2, 6, 10, 14, 18].map((n, i) => <Tile key={n} n={n} x={600 + i * 130} y={y2} size={84} tone="vio" start={L(5, 0.4)} />)}
          <Label x={1240} y={TR[2] - 24} start={L(5, 0.5)} center={false} size={52} color={RED}>both here: ✗</Label>
        </Win>
        <Eq x={960} y={685} start={L(5, 0.1)} end={L(6)} tex={T`10 \times 9 \div 2 = 45 \text{ pairs}`} size={60} />
        <Eq x={960} y={758} start={L(5, 0.5)} end={L(6)} tex={T`5 \times 4 \div 2 = 10 \text{ fail}:\ 45 - 10 = 35`} size={60} />
        <Eq x={960} y={730} start={L(6, 0.3)} end={L(7)} tex={T`35 \times 10 = 350`} size={72} />
        {CNT(2, '350', L(6, 0.6))}
        {R(1, '1 even', L(7))}
        <Win from={L(7)}>
          {[8, 16].map((n, i) => <Tile key={n} n={n} x={600 + i * 130} y={TR[1] + 4} size={84} tone="grn" start={L(7, 0.5)} glow={0.5} />)}
          <Label x={900} y={TR[1] - 24} start={L(7, 0.6)} center={false} size={52} color={C.muted}>only 8 and 16 can</Label>
        </Win>
        <Eq x={960} y={730} start={L(8, 0.2)} end={L(9)} tex={T`2 \times 45 = 90`} size={72} />
        {CNT(1, '90', L(8, 0.6))}
        <Eq x={960} y={730} start={L(9, 0.2)} end={L(10)} tex={T`120 + 350 + 90 = 560`} size={84} />
        <Badge x={1690} y={695} start={L(9, 0.85)} chime={L(9, 1)} text="A" />
        <Chip x={960} y={715} start={L(10, 0.3)} color={VIO} soft size={52}>few short cases? Sort by evens</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { i: number; letter: string; tex: React.ReactNode; tag?: string; color: string }[] = [
    { i: 0, letter: 'C 695', tex: <Tex tex={T`1140 - (120 + 225 + 100) = 695`} size={60} />, tag: 'missing: one two-token number + 2 odds', color: RED },
    { i: 2, letter: 'B 580', tex: <Tex tex={T`120 + 225 + 100 + 135 = 580`} size={60} />, tag: 'counts the misses', color: RED },
    { i: 3, letter: 'D 1020', tex: <Tex tex={T`1140 - 120 = 1020`} size={60} />, tag: 'at least one even', color: RED },
    { i: 4, letter: 'E 1140', tex: <Tex tex={T`20 \times 19 \times 18 \div 6 = 1140`} size={60} />, tag: 'all trios', color: RED },
  ];
  const cxTrio = 960 - 580 * ease(f, L(2), 14);
  return (
    <>
      {cards.map((c, k) => {
        const end = k === 0 ? L(1) : k < 3 ? L(cards[k + 1].i) : INF;
        const x = c.i === 0 ? 960 : 1320;
        return (
          <Win key={k} from={L(c.i)} to={end}>
            <Chip x={x} y={150} start={L(c.i)} color={c.color} size={72}>{c.letter}</Chip>
            <div style={{ position: 'absolute', left: x, top: 290, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex="" size={1} />{c.tex}</div>
            {c.i === 0 && <div style={{ position: 'absolute', left: 960, top: 410, transform: 'translateX(-50%)', width: 150, height: 90, border: `6px dashed ${RED}`, borderRadius: 20 }} />}
            <Label x={x} y={c.i === 0 ? 540 : 430} start={L(c.i, 0.5)} size={52} color={RED}>{c.tag}</Label>
          </Win>
        );
      })}
      <Win from={L(1)} to={L(4)}>
        {[4, 5, 7].map((n, i) => <Tile key={n} n={n} x={cxTrio + (i - 1) * 150} y={250} size={116} tone={toneOf(n)} start={L(1)} />)}
        <Discs cx={cxTrio - 150} y={350} n={2} size={56} start={L(1, 0.2)} />
        <Eq x={cxTrio} y={410} start={L(1, 0.3)} tex={T`4 \times 5 \times 7 = 140`} size={64} />
        <Meter x={cxTrio} y={600} fills={[L(1, 0.4), L(1, 0.45), INF]} start={L(1, 0.4)} label={false} short />
        <Label x={cxTrio} y={670} start={L(1, 0.55)} size={52} color={RED}>one 2 short</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1500} sz={52} n={12} marks={[at(scene, 1, 0.1), at(scene, 1, 0.5)]} />
    <Grid N={12} cols={6} y={420} pitch={170} size={130} start={at(scene, 0, 0.3)} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const odd = [1, 3, 5, 7, 9, 11];
  const even = [2, 4, 6, 8, 10, 12];
  const f = useCurrentFrame();
  return (
    <>
      <Label x={110} y={150} start={L(0)} center={false} size={48} color={C.muted}>odds</Label>
      <Label x={110} y={290} start={L(0)} center={false} size={48} color={C.muted}>evens</Label>
      {odd.map((n, i) => <Tile key={n} n={n} x={500 + i * 160} y={180} size={96} start={L(0, 0.1) + i * 2} />)}
      {even.map((n, i) => <Tile key={n} n={n} x={500 + i * 160} y={320} size={96} tone={toneOf(n)} start={L(0, 0.3) + i * 2} glow={[2, 6, 10].includes(n) ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(2, 0.5)) / 40))) * 0.8 : 0} />)}
      {even.map((n, i) => <Discs key={n} cx={500 + i * 160} y={405} n={v2(n)} size={36} start={L(0, 0.5)} gap={6} />)}
      <Eq x={960} y={500} start={L(1, 0.3)} end={L(2)} tex={T`6 \times 5 \times 4 \div 6 = 20`} size={72} />
      <Eq x={960} y={500} start={L(2, 0.3)} end={L(3)} tex={T`6 \times 5 \div 2 = 15 \text{ pairs}`} size={72} />
      <Win from={L(3)} to={L(4)}>
        <Label x={960} y={470} start={L(3, 0.1)} size={52} color={RED}>fail: (2, 6) (2, 10) (6, 10) ✗</Label>
        <Eq x={960} y={560} start={L(3, 0.3)} tex={T`15 - 3 = 12`} size={64} />
        <Eq x={960} y={650} start={L(3, 0.6)} tex={T`12 \times 6 = 72`} size={64} />
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Tile n={8} x={960} y={500} size={96} tone="grn" start={L(4)} glow={0.5} />
        <Eq x={960} y={590} start={L(4, 0.3)} tex={T`6 \times 5 \div 2 = 15`} size={64} />
        <Eq x={960} y={680} start={L(4, 0.6)} tex={T`1 \times 15 = 15`} size={64} />
      </Win>
      <Win from={L(5)}>
        <Eq x={480} y={500} center={false} start={L(5, 0.05)} tex={f >= L(5, 0.62) ? T`20 + 72 + 15 = 107` : T`20 + 72 + 15 = {?}`} size={96} />
        <Badge x={960} y={700} start={L(5, 0.85)} chime={L(5, 1)} text="107" />
      </Win>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const kinds = ['0 tokens', '1 token', 'two one-token numbers + 1 odd', 'one two-token number + 2 odds'];
  return (
    <>
      <Win from={0} to={L(1)}>
        <Meter x={960} y={300} fills={[L(0, 0.3), L(0, 0.4), L(0, 0.5)]} start={L(0, 0.2)} />
        <Label x={960} y={470} start={L(0, 0.5)} size={72}>multiple of 8 = at least three 2s</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={560} y={140} start={L(1)} color={OK} size={64}>hits</Chip>
        <Chip x={1360} y={140} start={L(1, 0.1)} color={RED} size={64}>misses</Chip>
        <Label x={560} y={260} start={L(1, 0.3)} size={52} color={OK}>3 tokens or more</Label>
        {kinds.map((k, i) => <Label key={k} x={960} y={260 + i * 100} start={L(1, 0.3 + i * 0.12)} center={false} size={52} color={C.ink}>✓ {k}</Label>)}
      </Win>
      <SignOff start={L(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: ({ scene }) => <Pause scene={scene} />,
  'sol1-tokens': Tokens,
  'sol1-total': Total,
  'sol1-cases': Cases,
  'sol1-finish': Finish,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VariantQ,
  try2: ({ scene }) => <Pause scene={scene} n={12} showChoices={false} />,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three tiles 4 · 5 · 7. No tokens (the key insight), no product, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Does It', <span key="u" style={{ color: RED }}>Count?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 180 }}>
      {[4, 5, 7].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 30 + i * 210, top: 0, width: 180, height: 180, boxSizing: 'border-box', borderRadius: 36, background: '#fff', border: '8px solid #b4bccf', boxShadow: '0 6px 16px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900 }}>{n}</div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
