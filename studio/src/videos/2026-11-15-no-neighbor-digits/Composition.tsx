import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-no-neighbor-digits';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GREEN = C.primary;
const GOLD = C.amber;
const DC: Record<string, string> = { '1': '#0cc281', '2': '#7b61ff', '3': '#f59e0b', '4': '#0ea5e9', '5': '#ec4899', '6': '#64748b' };

// ---------- numbers (same as verify.py) ----------
const okNum = (s: string) => s.split('').every((c, i) => i === 0 || Math.abs(+c - +s[i - 1]) !== 1);
const ALL = (digits: string): string[] => {
  const out: string[] = [];
  const go = (cur: string, rest: string) => {
    if (!rest) return void (okNum(cur) && out.push(cur));
    for (let i = 0; i < rest.length; i++) go(cur + rest[i], rest.slice(0, i) + rest.slice(i + 1));
  };
  go('', digits);
  return out;
};
if (ALL('12345').length !== 14 || ALL('12346').length !== 20) throw new Error('digit counts changed');

// ---------- helpers ----------
const mix = (a: Pt, b: Pt, e: number): Pt => [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
const pent = (cx: number, cy: number, R: number, k: number): Pt => {
  const a = ((-90 + 72 * k) * Math.PI) / 180;
  return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
};
const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

const Tile: React.FC<{ x: number; y: number; d: string | number; size?: number; o?: number; s?: number; glow?: number; ring?: string; ghost?: boolean; sx?: number }> = ({ x, y, d, size = 110, o = 1, s = 1, glow = 0, ring, ghost, sx = 1 }) => {
  if (o <= 0 || s <= 0) return null;
  const col = DC[String(d)];
  const h = size / 2;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${s * sx} ${s})`}>
      {glow > 0 && <rect x={-h - 14} y={-h - 14} width={size + 28} height={size + 28} rx={size * 0.28} fill={col} opacity={0.3 * glow} />}
      {ghost ? (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill="#fff" stroke={col} strokeWidth={5} strokeDasharray="10 8" />
      ) : (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.2} fill={col} />
      )}
      {ring && <rect x={-h - 6} y={-h - 6} width={size + 12} height={size + 12} rx={size * 0.24} fill="none" stroke={ring} strokeWidth={6} />}
      <text y={size * 0.03} fill={ghost ? col : '#fff'} fontFamily={NUNITO} fontWeight={900} fontSize={size * 0.64} textAnchor="middle" dominantBaseline="central">
        {d}
      </text>
    </g>
  );
};

/** A number as a row of tiles; tile i at x + i*gap. `starts[i]` = pop frame. */
const NRow: React.FC<{ s: string; x: number; y: number; size?: number; gap?: number; starts?: number[]; o?: number; start?: number; ring?: (i: number) => string | undefined; glow?: number }> = ({ s, x, y, size = 84, gap, starts, o = 1, start, ring, glow }) => {
  const f = useCurrentFrame();
  const g = gap ?? size * 1.18;
  return (
    <>
      {s.split('').map((c, i) => (
        <Tile key={i} d={c} x={x + i * g} y={y} size={size} o={o} s={starts ? pop(f, starts[i]) : start !== undefined ? pop(f, start + i * 3) : 1} ring={ring?.(i)} glow={glow} />
      ))}
    </>
  );
};

const Slot: React.FC<{ x: number; y: number; size?: number; o?: number }> = ({ x, y, size = 110, o = 1 }) => (
  <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={size * 0.2} fill="#eef0f5" stroke="#c9cfdb" strokeWidth={5} strokeDasharray="12 9" opacity={o} />
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; dash?: string; o?: number; p?: number }> = ({ a, b, color, w = 7, dash, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />;

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.red} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 22 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={C.green} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 60, color, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), ...(end !== undefined && { opacity: ease(f, start, 10) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

// ---------- question text ----------
const CHOICES = ['8', '10', '12', '14', '16'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; hi?: number; hiAt?: number }> = ({ x, y, start, pulse, size = 56, hi, hiAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const win = hi === i ? ease(f, hiAt, 10) : 0;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: win > 0 ? C.green : C.card, color: win > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on + 0.1 * win})` }}>
            <span style={{ color: win > 0 ? '#fff' : C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900 }}>{v}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const ORD = [1, 3, 5, 2, 4];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row0 = (d: number): Pt => [960 + (d - 3) * 160, 430];
  const row1 = (d: number): Pt => [960 + (ORD.indexOf(d) - 2) * 160, 430];
  const P = (d: number): Pt => pent(960, 470, 270, ORD.indexOf(d));
  const e1 = ease(f, at(scene, 0, 0.5), 24);
  const e2 = ease(f, at(scene, 1, 0.3), 36);
  const c0 = at(scene, 0, 0.78);
  const poly = [0, 1, 2, 3, 4].map((k) => pent(960, 470, 270, k).join(',')).join(' ');
  return (
    <>
      <Stage>
        <polygon points={poly} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 12" strokeLinejoin="round" opacity={ease(f, at(scene, 1, 0.62), 16) * 0.55} />
        {[1, 2, 3, 4, 5].map((d) => {
          const p = mix(mix(row0(d), row1(d), e1), P(d), e2);
          return <Tile key={d} d={d} x={p[0]} y={p[1]} size={120 - 20 * e2} o={ease(f, 0, 8)} />;
        })}
        {[0, 1, 2, 3].map((j) => (
          <CK key={j} x={960 + (j - 2) * 160 + 80} y={430} o={ease(f, c0 + j * 8, 6) * fadeTo(f, at(scene, 1, 0.25), 0, 8)} />
        ))}
        <Lbl p={[960, 480]} text="?" size={130} color={C.muted} o={ease(f, at(scene, 1, 0.78), 12)} />
      </Stage>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 1720, background: C.card, borderRadius: 32, padding: '32px 48px', fontSize: 52, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        The digits <Tex tex="1, 2, 3, 4" size={56} /> and <Tex tex="5" size={56} /> are each used once to make a five-digit number. No two digits that differ by <Tex tex="1" size={56} /> may be next to each other.{' '}
        <Mark on={at(scene, 3, 0.2)}>How many such numbers are there?</Mark>
      </div>
      <ChoiceRow x={100} y={560} start={(i) => 10 + i * 3} pulse={(i) => at(scene, 4, 0.22 + i * 0.15)} />
      <Stage>
        <NRow s="12345" x={150} y={740} size={96} gap={116} start={4} />
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 700, ...fadeUp(f, at(scene, 5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const pairs = ['12', '23', '34', '45'];
  const GAPX = (j: number) => 960 + (j - 2) * 170 + 85;
  const diffs = [2, 2, 3, 2];
  return (
    <>
      <Stage>
        {pairs.map((p, i) => {
          const st = s(0, 0.12 + i * 0.22);
          const cx = 330 + i * 420;
          return (
            <g key={p} opacity={ease(f, st, 10)}>
              <Tile d={p[0]} x={cx - 75} y={300} size={100} s={pop(f, st)} />
              <Tile d={p[1]} x={cx + 75} y={300} size={100} s={pop(f, st)} />
              <XS x={cx} y={300} o={ease(f, st + 8, 8)} s={26} />
            </g>
          );
        })}
        <NRow s="13524" x={620} y={520} size={110} gap={170} starts={[0, 1, 2, 3, 4].map((i) => s(1, 0.1 + i * 0.05))} />
        {diffs.map((d, j) => (
          <g key={j}>
            <CK x={GAPX(j)} y={520} o={ease(f, s(1, 0.4 + j * 0.1), 8)} s={22} />
            <Lbl p={[GAPX(j), 640]} text={String(d)} size={60} color={C.muted} o={ease(f, s(1, 0.35 + j * 0.1), 8)} />
          </g>
        ))}
        <Lbl p={[130, 640]} text="difference:" size={48} color={C.muted} anchor="start" o={ease(f, s(1, 0.3), 8)} />
      </Stage>
      <TextRow x={140} y={150} start={s(0, 0.02)} size={48} color={C.red}>can't be neighbors:</TextRow>
      <Chip x={620} y={740} start={s(2, 0.3)} color={VIO}>count ALL the good numbers</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: React.FC<{ scene: Scene; head: string; digits: string; lines: string[]; tag?: boolean }> = ({ scene, head, digits, lines, tag }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 980, background: C.card, borderRadius: 32, padding: '36px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 16 }}>{head}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 10, fontSize: 50, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
      <Stage>
        <NRow s={digits} x={190} y={630} size={110} gap={150} start={6} />
        {tag && <Lbl p={[190 + 4 * 150, 545]} text="new!" size={48} color={DC['6']} o={ease(f, 12, 8)} />}
      </Stage>
      {!tag && <ChoiceRow x={100} y={745} start={() => 10} size={52} />}
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} head="Five digits, each used once" digits="12345" lines={['No neighbors differ by 1', 'How many numbers?']} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} head="New digits, each used once" digits="12346" tag lines={['No neighbors differ by 1', 'How many numbers?']} />;

// ---------- solution 1 ----------
const NB: Record<number, string> = { 1: '345', 2: '45', 3: '15', 4: '12', 5: '123' };
const TY = (i: number) => 320 + i * 100;

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hop0 = ease(f, s(3, 0.2), 22);
  const hop1 = ease(f, s(3, 0.62), 22);
  const SX = (i: number) => 1000 + i * 170;
  const from: Pt = [150, TY(2)];
  const p1 = mix(from, [SX(0), 470], hop0);
  const p = mix(p1, [SX(2), 470], hop1);
  const placed = hop0 > 0;
  return (
    <>
      <Chip x={90} y={110} start={s(0, 0.25)} color={GREEN}>Place the pickiest digit first</Chip>
      <TextRow x={100} y={196} start={s(1, 0.05)} size={42} color={C.muted}>each digit can sit next to:</TextRow>
      <Stage>
        {[1, 2, 3, 4, 5].map((d, i) => {
          const hiA = d === 1 || d === 5 ? ease(f, s(1, 0.42), 10) : 0;
          const hiB = d >= 2 && d <= 4 ? ease(f, s(1, 0.7), 10) : 0;
          const hi3 = d === 3 ? ease(f, s(2, 0.15), 10) : 0;
          const st = s(1, 0.06 + i * 0.07);
          const o = ease(f, st, 10);
          return (
            <g key={d} opacity={o}>
              <rect x={60} y={TY(i) - 48} width={760} height={96} rx={24} fill={hiA > 0 ? C.primarySoft : hiB > 0 ? C.violetSoft : 'none'} opacity={Math.max(hiA, hiB)} />
              <rect x={60} y={TY(i) - 48} width={760} height={96} rx={24} fill="none" stroke={GOLD} strokeWidth={6} opacity={hi3} />
              {!(d === 3 && placed) ? <Tile d={d} x={150} y={TY(i)} size={80} glow={hi3} /> : <Slot x={150} y={TY(i)} size={80} />}
              <text x={235} y={TY(i)} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.muted} dominantBaseline="central">
                →
              </text>
              {NB[d].split('').map((c, j) => (
                <Tile key={j} d={c} x={330 + j * 84} y={TY(i)} size={64} s={d === 3 ? 1 + 0.25 * hi3 : 1} />
              ))}
              {(d === 1 || d === 5) && <Lbl p={[640, TY(i)]} text="3 each" size={48} color={GREEN} anchor="start" o={hiA} />}
              {d >= 2 && d <= 4 && <Lbl p={[640, TY(i)]} text="only 2" size={48} color={VIO} anchor="start" o={hiB} />}
            </g>
          );
        })}
        {[0, 1, 2, 3, 4].map((i) => (
          <Slot key={i} x={SX(i)} y={470} o={ease(f, s(3, 0.05), 10)} />
        ))}
        {placed && <Tile d={3} x={p[0]} y={p[1]} size={110} glow={1} />}
        <Lbl p={[SX(0), 570]} text="end: 1 neighbor" size={46} color={C.muted} o={ease(f, s(3, 0.4), 8) * fadeTo(f, s(3, 0.62), 0, 8)} />
        <Lbl p={[SX(2), 570]} text="middle: 2 neighbors" size={46} color={C.muted} o={ease(f, s(3, 0.8), 8)} />
      </Stage>
    </>
  );
};

// ---------- solution 1: three at an end ----------
type T2 = [number, number];
const ROWS_E: { n: string; t: T2[] }[] = [
  { n: '31425', t: [[0, 0.3], [0, 0.65], [1, 0.55], [2, 0.12], [2, 0.3]] },
  { n: '31524', t: [[0, 0.3], [0, 0.65], [1, 0.62], [2, 0.55], [2, 0.75]] },
  { n: '35142', t: [[0, 0.3], [0, 0.82], [3, 0.55], [4, 0.12], [4, 0.3]] },
  { n: '35241', t: [[0, 0.3], [0, 0.82], [3, 0.62], [4, 0.55], [4, 0.75]] },
];
const REV = (s: string) => s.split('').reverse().join('');

const Sol1Ends: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const RY = (r: number) => 250 + r * 125;
  return (
    <>
      <Stage>
        {ROWS_E.map((row, r) => (
          <g key={r}>
            {row.n.split('').map((c, j) => (
              <Tile key={j} d={c} x={200 + j * 108} y={RY(r)} size={90} s={pop(f, s(row.t[j][0], row.t[j][1]))} ring={j >= 3 ? VIO : undefined} />
            ))}
          </g>
        ))}
        {/* "can't follow" callouts */}
        <g opacity={ease(f, s(1, 0.6), 10) * fadeTo(f, s(2, 0), 0, 10)}>
          <Tile d={2} x={1030} y={330} size={90} ghost />
          <Lbl p={[1110, 330]} text="can't follow 1" size={52} color={C.red} anchor="start" />
          <XS x={1500} y={330} s={24} />
        </g>
        <g opacity={ease(f, s(3, 0.6), 10) * fadeTo(f, s(4, 0), 0, 10)}>
          <Tile d={4} x={1030} y={330} size={90} ghost />
          <Lbl p={[1110, 330]} text="can't follow 5" size={52} color={C.red} anchor="start" />
          <XS x={1500} y={330} s={24} />
        </g>
        <Lbl p={[420, 745]} text="3 first: 4" size={64} color={GREEN} o={ease(f, s(5, 0.35), 10)} />
        {ROWS_E.map((row, r) => (
          <g key={`b${r}`}>
            {REV(row.n).split('').map((c, j) => {
              const st = s(6, 0.08 + r * 0.1 + j * 0.02);
              return <Tile key={j} d={c} x={1000 + j * 108} y={RY(r)} size={90} s={pop(f, st)} sx={Math.max(0.05, ease(f, st, 10))} />;
            })}
          </g>
        ))}
        <Lbl p={[1240, 745]} text="3 last: 4" size={64} color={GREEN} o={ease(f, s(6, 0.5), 10)} />
      </Stage>
      <Chip x={1560} y={400} start={s(6, 0.78)} color={GREEN} size={60}>ends: 8</Chip>
    </>
  );
};

// ---------- solution 1: three in the middle ----------
const GX = [100, 740, 1340];
const GROUPS: { name: string; rows: string[] }[] = [
  { name: 'front', rows: ['13524', '53142'] },
  { name: 'center', rows: ['41352', '25314'] },
  { name: 'back', rows: ['42531', '24135'] },
];
const GSTART = [
  [[3, 0.2], [3, 0.55]],
  [[4, 0.2], [4, 0.55]],
  [[5, 0.1], [5, 0.4]],
];

const BlockBox: React.FC<{ n: string; x: number; y: number; size: number; gap: number; o: number }> = ({ n, x, y, size, gap, o }) => {
  const j = n.indexOf('3');
  return <rect x={x + (j - 1) * gap - size / 2 - 8} y={y - size / 2 - 8} width={2 * gap + size + 16} height={size + 16} rx={size * 0.28} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="12 9" opacity={o} />;
};

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fly = ease(f, s(0, 0.55), 24);
  const flip = ease(f, s(1, 0.45), 14) * (1 - ease(f, s(1, 0.75), 14));
  const intro = fadeTo(f, s(3, 0), 0, 10);
  const sx = (a: number, b: number, e: number) => a + (b - a) * e;
  return (
    <>
      <Stage>
        <g opacity={intro}>
          <Slot x={800} y={400} o={1 - fly} />
          <Slot x={1120} y={400} o={1 - fly} />
          <Tile d={3} x={960} y={400} size={120} glow={1} s={pop(f, 4)} />
          <Tile d={1} x={sx(300, sx(800, 1120, flip), fly)} y={400} size={120} o={fly > 0 ? 1 : 0} />
          <Tile d={5} x={sx(1620, sx(1120, 800, flip), fly)} y={400} size={120} o={fly > 0 ? 1 : 0} />
          <rect x={720} y={325} width={480} height={150} rx={40} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, s(1, 0.2), 10)} />
          <Lbl p={[960, 520]} text="the block" size={48} color={VIO} o={ease(f, s(1, 0.8), 10)} />
          <Lbl p={[960, 545]} text="" size={10} />
        </g>
        {GROUPS.map((g, gi) => (
          <g key={g.name}>
            <Lbl p={[GX[gi] + 200, 240]} text={g.name} size={48} color={C.muted} o={ease(f, GSTART[gi][0][0] === 5 ? s(5, 0) : s(GSTART[gi][0][0], 0.05), 10)} />
            {g.rows.map((n, r) => {
              const st = s(GSTART[gi][r][0], GSTART[gi][r][1]);
              const y = 330 + r * 120;
              return (
                <g key={n}>
                  <NRowSvg n={n} x={GX[gi]} y={y} size={84} gap={100} st={st} />
                  <BlockBox n={n} x={GX[gi]} y={y} size={84} gap={100} o={ease(f, st + 10, 10)} />
                </g>
              );
            })}
            <Lbl p={[GX[gi] + 200, 570]} text="2" size={64} color={GREEN} o={ease(f, s(GSTART[gi][1][0], 0.85), 10)} />
          </g>
        ))}
        {/* ghost 4 after the 5 in the front group */}
        <g opacity={ease(f, s(3, 0.82), 8)}>
        </g>
      </Stage>
      <Chip x={250} y={640} start={s(2, 0.25)} color={C.red} end={s(3, 0)}>4 can't touch 5</Chip>
      <Chip x={1000} y={640} start={s(2, 0.6)} color={C.red} end={s(3, 0)}>2 can't touch 1</Chip>
      <Eq x={130} y={632} tex="2+2+2=6" start={s(5, 0.7)} size={64} color={GREEN} />
      <Eq x={1000} y={632} tex="8+6=14" start={s(6, 0.1)} size={64} />
      <ChoiceRow x={100} y={758} start={() => s(6, 0.3)} size={48} hi={3} hiAt={s(6, 0.85)} />
      <Answer x={1690} y={720} value="14" start={s(6, 0.85)} chime={CHIME} />
    </>
  );
};

const NRowSvg: React.FC<{ n: string; x: number; y: number; size: number; gap: number; st: number }> = ({ n, x, y, size, gap, st }) => {
  const f = useCurrentFrame();
  return (
    <>
      {n.split('').map((c, i) => (
        <Tile key={i} d={c} x={x + i * gap} y={y} size={size} s={pop(f, st + i * 2)} />
      ))}
    </>
  );
};

// ---------- solution 2: the friendship map ----------
const MC: Pt = [1190, 480];
const MR = 255;
const EDGES: [number, number][] = [[1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 5]];
const RING = [1, 3, 5, 2, 4];
const circP = (d: number): Pt => pent(MC[0], MC[1], MR, d - 1);
const ringP = (d: number): Pt => pent(MC[0], MC[1], MR, RING.indexOf(d));
const isSide = (a: number, b: number) => {
  const d = Math.abs(RING.indexOf(a) - RING.indexOf(b));
  return d === 1 || d === 4;
};
const along = (pts: Pt[], p: number): Pt => {
  const n = pts.length - 1;
  const q = Math.min(0.999999, Math.max(0, p)) * n;
  const i = Math.floor(q);
  return mix(pts[i], pts[i + 1], q - i);
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const e = ease(f, s(3, 0.45), 40);
  const P = (d: number): Pt => mix(circP(d), ringP(d), e);
  const dotsIn = (i: number) => ease(f, s(1, 0.1 + i * 0.12), 10);
  const edgeT: Record<string, number> = { '1-3': 0.1, '1-4': 0.24, '1-5': 0.38, '2-4': 0.5, '2-5': 0.63, '3-5': 0.8 };
  const after4 = ease(f, s(4, 0.1), 10);
  // trips
  const t5 = lin(f, s(5, 0.2), s(5, 0.88));
  const trip1 = RING.map((d) => ringP(d));
  const t6a = lin(f, s(6, 0.08), s(6, 0.46));
  const t6b = lin(f, s(6, 0.54), s(6, 0.94));
  const cw = RING.map((d) => ringP(d));
  const ccw = [1, 4, 2, 5, 3].map((d) => ringP(d));
  const tripA = [3, 1, 5, 2, 4].map((d) => ringP(d));
  const tripB = [3, 5, 1, 4, 2].map((d) => ringP(d));
  const t9a = lin(f, s(9, 0.08), s(9, 0.4));
  const t9b = lin(f, s(9, 0.46), s(9, 0.78));
  const mark = (p: number, pts: Pt[]) => (p > 0 && p < 1 ? along(pts, p) : null);
  const m5 = mark(t5, trip1);
  const m6 = t6a > 0 && t6a < 1 ? along(cw, t6a) : t6b > 0 && t6b < 1 ? along(ccw, t6b) : null;
  const m9 = t9a > 0 && t9a < 1 ? along(tripA, t9a) : t9b > 0 && t9b < 1 ? along(tripB, t9b) : null;
  const marker = m5 ?? m6 ?? m9;
  const vis = (k: number, p: number) => p >= k / 4 - 0.001;
  const visited = (d: number): boolean => {
    const k = RING.indexOf(d);
    if (t5 > 0 && t5 < 1) return vis(k, t5);
    if (t6a > 0 && t6a < 1) return vis(k, t6a);
    if (t6b > 0 && t6b < 1) return vis([1, 4, 2, 5, 3].indexOf(d), t6b);
    return false;
  };
  const trail = (pts: Pt[], p: number, col: string, o = 0.55) => {
    const n = pts.length - 1;
    return pts.slice(0, -1).map((a, i) => <Seg key={i} a={a} b={pts[i + 1]} color={col} w={16} o={o} p={Math.min(1, Math.max(0, p * n - i))} />);
  };
  const LX = 130;
  const loopOn = ease(f, s(8, 0.2), 10) * fadeTo(f, s(9, 0), 0, 8);
  const l8 = ease(f, s(8, 0.05), 10) * fadeTo(f, s(9, 0), 0, 8);
  const rows1 = fadeTo(f, s(9, 0), 0, 8);
  return (
    <>
      <Chip x={90} y={110} start={s(0, 0.2)} color={VIO}>Friendship map</Chip>
      <Stage>
        {/* left column rows */}
        <g opacity={rows1}>
          <NRow s="13524" x={LX} y={270} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(5, 0.2 + (k / 4) * 0.68))} />
          <NRow s="14253" x={LX} y={355} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(6, 0.54 + (k / 4) * 0.4))} />
        </g>
        {/* edges */}
        {EDGES.map(([a, b]) => {
          const key = `${a}-${b}`;
          const side = isSide(a, b);
          const p = ease(f, s(2, edgeT[key]), 16);
          const green = side ? after4 : 0;
          const col = side ? (after4 > 0 ? GREEN : '#9aa3b5') : after4 > 0 ? VIO : '#9aa3b5';
          const w = a === 1 && b === 5 ? 9 + after4 * 3 : 8;
          const glow8 = a === 1 && b === 5 ? loopOn : (a === 1 && b === 3) || (a === 3 && b === 5) ? loopOn : 0;
          return (
            <g key={key}>
              {glow8 > 0 && <Seg a={P(a)} b={P(b)} color={GOLD} w={22} o={glow8 * 0.55} p={p} />}
              <Seg a={P(a)} b={P(b)} color={col} w={w} p={p} />
              {green > 0 && <Seg a={P(a)} b={P(b)} color={GREEN} w={11} o={Math.sin(Math.PI * Math.min(1, (f - s(4, 0.1)) / 40)) * 0.0 + after4} p={p} />}
            </g>
          );
        })}
        {/* trips on the map (L5-L6, L9) */}
        {trail(trip1, t5, VIO)}
        {t6a > 0 && t6a < 1 && trail(cw, t6a, VIO)}
        {t6b > 0 && t6b < 1 && trail(ccw, t6b, VIO)}
        <g opacity={fadeTo(f, s(9, 0.46), 0, 8)}>{trail(tripA, t9a, VIO, 0.7)}</g>
        {trail(tripB, t9b, VIO, 0.7)}
        {/* dots */}
        {[1, 2, 3, 4, 5].map((d) => {
          const p = P(d);
          const v = visited(d);
          return (
            <g key={d} opacity={dotsIn(d - 1)}>
              <circle cx={p[0]} cy={p[1]} r={46} fill={DC[String(d)]} stroke={v ? C.ink : '#fff'} strokeWidth={v ? 9 : 5} />
              <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">
                {d}
              </text>
            </g>
          );
        })}
        {marker && <circle cx={marker[0]} cy={marker[1]} r={20} fill={C.ink} stroke="#fff" strokeWidth={5} />}
        {/* labels */}
        <Lbl p={[1630, 300]} text="pentagon!" size={66} color={VIO} o={ease(f, s(3, 0.85), 10)} />
        <Lbl p={[mix(ringP(1), ringP(5), 0.5)[0] - 135, mix(ringP(1), ringP(5), 0.5)[1] + 10]} text="shortcut" size={50} color={VIO} o={ease(f, s(4, 0.45), 10)} />
        {/* L8: the loop demo */}
        <Lbl p={[LX, 560]} text="1–3–5 + shortcut = loop" size={50} color={C.red} anchor="start" o={l8} />
        <XS x={LX + 690} y={560} o={l8} s={22} />
        {/* L9: the two trips as numbers */}
        <g opacity={ease(f, s(9, 0.05), 8)}>
          <NRow s="31524" x={LX} y={270} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(9, 0.1 + k * 0.06))} />
          <NRow s="35142" x={LX} y={355} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(9, 0.48 + k * 0.06))} />
          <NRow s="42513" x={LX} y={460} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(9, 0.78 + k * 0.02))} />
          <NRow s="24153" x={LX} y={545} size={66} gap={78} starts={[0, 1, 2, 3, 4].map((k) => s(9, 0.82 + k * 0.02))} />
          <Lbl p={[LX - 30, 635]} text="+ backwards = 4" size={52} color={GREEN} anchor="start" o={ease(f, s(9, 0.88), 8)} />
        </g>
      </Stage>
      <Eq x={LX} y={430} tex="5\times 2=10" start={s(7, 0.55)} size={64} end={s(8, 0.9)} />
      <Eq x={LX} y={672} tex="10+4=14" start={s(10, 0.1)} size={64} color={GREEN} />
      <Chip x={90} y={765} start={s(10, 0.55)} color={VIO} size={44}>rule about neighbors → draw the map</Chip>
    </>
  );
};

// ---------- traps ----------
const TRAPS = [
  { v: '8', label: 'only the ends', fix: '3 fits in the middle too' },
  { v: '10', label: 'ring trips only', fix: 'missing the 1–5 shortcut' },
  { v: '12', label: '8 + front 2 + back 2', fix: 'the block can sit in the center' },
  { v: '16', label: '8 + 8', fix: 'the middle is not like the ends' },
];

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const CY = (i: number) => 120 + i * 180;
  const cards = fadeTo(f, s(4, 0), 0, 10);
  const mini = (cx: number, cy: number, k: number): Pt => pent(cx, cy, 62, k);
  return (
    <>
      <Stage>
        {TRAPS.map((t, i) => {
          const o = ease(f, s(i, 0.05), 12) * cards;
          return (
            <g key={t.v} opacity={o} transform={`translate(0 ${(1 - ease(f, s(i, 0.05), 12)) * 20})`}>
              <rect x={100} y={CY(i)} width={1720} height={166} rx={28} fill={C.card} />
              <rect x={100} y={CY(i)} width={14} height={166} rx={7} fill={C.red} />
              <text x={150} y={CY(i) + 85} fill={C.red} fontFamily={NUNITO} fontWeight={900} fontSize={112} dominantBaseline="central">
                {t.v}
              </text>
              <text x={390} y={CY(i) + 52} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={50} dominantBaseline="central">
                {t.label}
              </text>
              <text x={390} y={CY(i) + 118} fill={C.muted} fontFamily={NUNITO} fontWeight={700} fontSize={44} dominantBaseline="central">
                {t.fix}
              </text>
            </g>
          );
        })}
        {/* card A: the middle spot is missed */}
        <g opacity={ease(f, s(0, 0.4), 10) * cards}>
          {[0, 1, 2, 3, 4].map((j) => (
            <Slot key={j} x={1150 + j * 100} y={CY(0) + 83} size={80} />
          ))}
          <Tile d={3} x={1150} y={CY(0) + 83} size={80} />
          <Tile d={3} x={1350} y={CY(0) + 83} size={80} ghost />
          <XS x={1350} y={CY(0) + 83} s={26} />
        </g>
        {/* card B: pentagon without the shortcut */}
        <g opacity={ease(f, s(1, 0.4), 10) * cards}>
          {[0, 1, 2, 3, 4].map((k) => {
            const a = mini(1330, CY(1) + 90, k);
            const b = mini(1330, CY(1) + 90, (k + 1) % 5);
            return <Seg key={k} a={a} b={b} color={GREEN} w={7} />;
          })}
          <Seg a={mini(1330, CY(1) + 90, 0)} b={mini(1330, CY(1) + 90, 2)} color={C.red} w={7} dash="10 9" />
          {[0, 1, 2, 3, 4].map((k) => {
            const p = mini(1330, CY(1) + 90, k);
            return <circle key={k} cx={p[0]} cy={p[1]} r={13} fill={DC[String(RING[k])]} />;
          })}
          <XS x={1500} y={CY(1) + 83} s={26} />
        </g>
        {/* card C: the centre block missing */}
        <g opacity={ease(f, s(2, 0.4), 10) * cards}>
          <rect x={1060} y={CY(2) + 8} width={490} height={150} rx={20} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="12 9" />
          <NRow s="41352" x={1120} y={CY(2) + 50} size={62} gap={74} />
          <NRow s="25314" x={1120} y={CY(2) + 118} size={62} gap={74} />
        </g>
        {/* card D */}
        <XS x={1500} y={CY(3) + 83} o={ease(f, s(3, 0.5), 10) * cards} s={26} />
      </Stage>
      <div style={{ position: 'absolute', left: 1150, top: CY(3) + 40, opacity: ease(f, s(3, 0.4), 10) * cards }}>
        <Tex tex="8+8" size={72} color={C.red} />
      </div>
      {/* L5: the squeeze */}
      <Stage>
        <g opacity={ease(f, s(4, 0.1), 12)}>
          <Slot x={560} y={330} size={110} />
          <Tile d={1} x={720} y={330} size={110} />
          <Tile d={3} x={880} y={330} size={110} glow={1} />
          <Tile d={5} x={1040} y={330} size={110} />
          <Slot x={1200} y={330} size={110} />
          <Lbl p={[800, 230]} text="squeezed in the middle" size={48} color={C.muted} o={ease(f, s(4, 0.25), 10)} />
        </g>
      </Stage>
      <Eq x={560} y={470} tex="2\ \text{per spot}\times 3\ \text{spots}=6" start={s(4, 0.6)} size={64} color={GREEN} />
      <Chip x={380} y={640} start={s(5, 0.3)} color={GREEN}>pickiest digit first · check every spot</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 190, width: 1720, background: C.card, borderRadius: 32, padding: '34px 48px', fontSize: 52, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.2)) }}>
        Now use the digits <Tex tex="1, 2, 3, 4" size={56} /> and <Tex tex="6" size={56} />, each once. No two digits that differ by <Tex tex="1" size={56} /> may be next to each other.
        <div style={{ marginTop: 10, fontWeight: 900 }}>
          <Mark on={at(scene, 1, 0.3)}>How many such numbers?</Mark>
        </div>
      </div>
      <Stage>
        <NRow s="12346" x={560} y={680} size={110} gap={150} start={at(scene, 0, 0.4)} />
        <Lbl p={[1160, 585]} text="new!" size={52} color={DC['6']} o={ease(f, at(scene, 0, 0.7), 10)} />
      </Stage>
    </>
  );
};

// ---------- variant solution ----------
const V31 = ['31246', '31264', '31426', '31462', '31624', '31642'];
const VGROUPS: { name: string; rows: string[]; times: T2[] }[] = [
  { name: 'front', rows: ['13624', '13642', '63142'], times: [[5, 0.12], [5, 0.3], [5, 0.58]] },
  { name: 'center', rows: ['41362', '26314'], times: [[6, 0.1], [6, 0.22]] },
  { name: 'back', rows: ['42631', '24631', '24136'], times: [[6, 0.42], [6, 0.5], [6, 0.58]] },
];

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const early = fadeTo(f, s(4, 0), 0, 10);
  const VGX = [130, 640, 1150];
  return (
    <>
      <Stage>
        <g opacity={early}>
          <Tile d={3} x={150} y={170} size={80} glow={ease(f, s(0, 0.2), 8)} s={pop(f, s(0, 0.05))} />
          <Lbl p={[225, 170]} text="→" size={48} color={C.muted} anchor="start" o={ease(f, s(0, 0.2), 8)} />
          <Tile d={1} x={330} y={170} size={64} s={pop(f, s(0, 0.5))} />
          <Tile d={6} x={414} y={170} size={64} s={pop(f, s(0, 0.6))} />
          {/* 3 1 _ _ _ : the six orders */}
          {V31.map((n, i) => {
            const x0 = 130 + (i % 3) * 440;
            const y = 300 + Math.floor(i / 3) * 90;
            const st = s(1, 0.08 + i * 0.06);
            const bad = n[2] === '1' && n[3] === '2';
            const badNow = n.includes('12');
            return (
              <g key={n} opacity={fadeTo(f, s(2, 0), 0, 10)}>
                <NRow s={n} x={x0} y={y} size={62} gap={72} starts={[0, 1, 2, 3, 4].map(() => st)} />
                {badNow && !bad && null}
                {n.includes('12') && <XS x={x0 + 4 * 72 + 62} y={y} o={ease(f, s(1, 0.55), 8)} s={22} />}
              </g>
            );
          })}
          {/* 3 6 _ _ _ */}
          {['36142', '36241'].map((n, i) => (
            <g key={n}>
              <NRow s={n} x={130 + i * 440} y={300} size={62} gap={72} starts={[0, 1, 2, 3, 4].map(() => s(2, 0.4 + i * 0.16))} o={ease(f, s(2, 0.3), 8) * fadeTo(f, s(3, 0), 0, 10)} />
            </g>
          ))}
          <Lbl p={[1100, 300]} text="2" size={64} color={GREEN} o={ease(f, s(2, 0.8), 10) * fadeTo(f, s(3, 0), 0, 10)} />
        </g>
        {/* middle: the block 1 3 6 */}
        <g opacity={ease(f, s(4, 0.45), 10) * fadeTo(f, s(5, 0), 0, 8)}>
          <NRow s="136" x={810} y={330} size={100} gap={150} />
          <BlockBox n="136" x={810} y={330} size={100} gap={150} o={1} />
          <Lbl p={[960, 440]} text="the block" size={48} color={VIO} />
        </g>
        {VGROUPS.map((g, gi) => (
          <g key={g.name}>
            <Lbl p={[VGX[gi] + 150, 160]} text={g.name} size={48} color={C.muted} o={ease(f, s(5 + (gi > 0 ? 1 : 0), gi === 0 ? 0.05 : gi === 1 ? 0.05 : 0.35), 10)} />
            {g.rows.map((n, r) => {
              const st = s(g.times[r][0], g.times[r][1]);
              const y = 250 + r * 88;
              return (
                <g key={n}>
                  <NRowSvg n={n} x={VGX[gi]} y={y} size={64} gap={74} st={st} />
                  <BlockBox n={n} x={VGX[gi]} y={y} size={64} gap={74} o={ease(f, st + 10, 10)} />
                </g>
              );
            })}
            <Lbl p={[VGX[gi] + 150, 525]} text={String(g.rows.length)} size={64} color={GREEN} o={ease(f, [s(5, 0.88), s(6, 0.35), s(6, 0.7)][gi], 10)} />
          </g>
        ))}
      </Stage>
      <Eq x={130} y={500} tex="3\times 2\times 1=6" start={s(1, 0.4)} size={60} end={s(2, 0)} />
      <Eq x={760} y={500} tex="6-2=4" start={s(1, 0.7)} size={60} color={GREEN} end={s(2, 0)} />
      <Eq x={130} y={430} tex="4+2=6" start={s(3, 0.15)} size={64} end={s(4, 0)} />
      <Chip x={560} y={420} start={s(3, 0.5)} color={GREEN} end={s(4, 0)}>flip: 6 more</Chip>
      <Eq x={130} y={560} tex="6+6=12" start={s(3, 0.8)} size={64} color={GREEN} end={s(4, 0)} />
      <Eq x={130} y={600} tex="3+2+3=8" start={s(6, 0.86)} size={64} color={GREEN} />
      <Eq x={130} y={710} tex="12+8=20" start={s(7, 0.1)} size={72} />
      <Answer x={1560} y={680} value="20" start={s(7, 0.8)} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: { text: string; color: string }[] = [
    { text: "Can't be neighbors? Place the pickiest digit first.", color: GREEN },
    { text: 'Try every spot: ends and middle, and count each case.', color: VIO },
  ];
  const CX = 1560;
  const CY = 470;
  const RR = 190;
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 210 + i * 260, width: 1000, background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 14)}>
          {EDGES.map(([a, b]) => {
            const pa = pent(CX, CY, RR, RING.indexOf(a));
            const pb = pent(CX, CY, RR, RING.indexOf(b));
            return <Seg key={`${a}${b}`} a={pa} b={pb} color={isSide(a, b) ? GREEN : VIO} w={8} />;
          })}
          {RING.map((d, k) => {
            const p = pent(CX, CY, RR, k);
            return (
              <g key={d}>
                <circle cx={p[0]} cy={p[1]} r={42} fill={DC[String(d)]} stroke="#fff" strokeWidth={5} />
                <text x={p[0]} y={p[1] + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">
                  {d}
                </text>
              </g>
            );
          })}
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-ends': Sol1Ends,
  'sol1-middle': Sol1Middle,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): five digit tiles, a red cross between 2 and 3, faint pentagon dots. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which digits', <span key="b" style={{ color: C.red }}>can touch?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <polygon points={[0, 1, 2, 3, 4].map((k) => pent(340, 330, 235, k).join(',')).join(' ')} fill="none" stroke="#d3d8e4" strokeWidth={8} strokeLinejoin="round" />
      {[1, 2, 3, 4, 5].map((d) => (
        <Tile key={d} d={d} x={340 + (d - 3) * 136} y={330} size={88} />
      ))}
      
      <XS x={340 - 68} y={330} s={15} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
// keep Easing import used for future tuning
void Easing;
