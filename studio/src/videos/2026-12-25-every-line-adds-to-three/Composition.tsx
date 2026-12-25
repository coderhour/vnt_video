import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-every-line-adds-to-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GREEN = '#0cc281'; // legal / green layers
const PURPLE = '#7b61ff'; // purple layers
const RED = '#ef4343'; // illegal
const NEUT = '#5b6478'; // layers before they take colours
const AMB = C.amber;
const BLU = C.blue;
const MX = 160, MY = 190, MS = 180; // main grid
const PX = 940; // panel left edge
const CHOICE_LIST = ['6', '21', '55', '100', '1000'];

// ---------- timing ----------
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- html building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: vis(f, start, end), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = PURPLE, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Terms: React.FC<{ x: number; y: number; size: number; gap?: number; end?: number; terms: { tex: string; start: number; color?: string }[] }> = ({ x, y, size, gap = 22, end = INF, terms }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', alignItems: 'center', opacity: 1 - ease(f, end - 8, 8) }}>
      {terms.map((t, i) => (
        <div key={i} style={{ opacity: ease(f, t.start, 8), transform: `translateY(${(1 - ease(f, t.start, 10)) * 14}px)` }}>
          <Tex tex={t.tex} size={size} color={t.color ?? C.ink} />
        </div>
      ))}
    </div>
  );
};
const Fade: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -30, e = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= e) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: f < s ? 0 : 1 - ease(f, e - 8, 8) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 40, padding: '8px 52px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>
  );
};

// ---------- the 3x3 grid ----------
type Ent = { p: number; v: string; s: number; e?: number; fill?: string; ink?: string; lift?: number; ring?: string; lab?: string; dx?: (f: number) => number };
type Tot = { v: string; s: number; e?: number; c?: string; i?: number };
type Band = { kind: 'row' | 'col'; i: number; s: number; e?: number; color: string; op?: number };
type G9 = { x: number; y: number; size: number; ents?: Ent[]; rowT?: Tot[]; colT?: Tot[]; bands?: Band[]; nr?: number; bg?: number };

/** 9 characters (row by row): digit, '?' unknown, '.' none, 'm' = −1. */
const ents = (vals: string, s: number, o: Partial<Ent> = {}): Ent[] =>
  vals.replace(/ /g, '').split('').flatMap((ch, p) => (ch === '.' ? [] : [{ p, v: ch === 'm' ? '−1' : ch, s, ...o }]));
const rowE = (r: number, vals: string, s: number, o: Partial<Ent> = {}): Ent[] =>
  vals.split('').flatMap((ch, c) => (ch === '.' ? [] : [{ p: 3 * r + c, v: ch === 'm' ? '−1' : ch, s, ...o }]));
const tot3 = (s: number, v = '3', o: Partial<Tot> = {}): Tot[] => range(3).map((i) => ({ v, s, c: GREEN, i, ...o }));
const eq3 = (s: number): Tot[] => range(3).map((i) => ({ v: '= 3', s, c: C.muted, i }));
const UNK = '?????????';

const Grid9: React.FC<G9> = ({ x, y, size, ents: es = [], rowT, colT, bands = [], nr = 3, bg = -30 }) => {
  const f = useCurrentFrame();
  const fs = Math.max(44, size * 0.38);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {range(nr * 3).map((p) => {
        const r = Math.floor(p / 3), c = p % 3;
        return <rect key={`b${p}`} x={x + c * size + 4} y={y + r * size + 4} width={size - 8} height={size - 8} rx={size / 7} fill="#fff" stroke={C.line} strokeWidth={3} opacity={ease(f, bg, 10)} />;
      })}
      {bands.map((b, i) => {
        if (f < b.s || f >= (b.e ?? INF)) return null;
        const o = (b.op ?? 0.18) * vis(f, b.s, b.e ?? INF);
        return b.kind === 'row'
          ? <rect key={`h${i}`} x={x} y={y + b.i * size} width={3 * size} height={size} rx={16} fill={b.color} opacity={o} />
          : <rect key={`h${i}`} x={x + b.i * size} y={y} width={size} height={nr * size} rx={16} fill={b.color} opacity={o} />;
      })}
      {range(nr * 3).map((p) => {
        const live = es.filter((en) => en.p === p && f >= en.s && f < (en.e ?? INF));
        const en = live[live.length - 1];
        if (!en) return null;
        const r = Math.floor(p / 3), c = p % 3;
        const q = ease(f, en.s, 8);
        const cx = x + c * size + size / 2 + (en.dx ? en.dx(f) : 0), cy = y + r * size + size / 2 - (en.lift ?? 0);
        const unk = en.v === '?', zero = en.v === '0';
        const fill = en.fill ?? (unk ? C.violetSoft : zero ? '#eceff5' : GREEN);
        const ink = en.ink ?? (unk ? PURPLE : zero ? '#9aa3b5' : '#fff');
        const w = size - 14;
        return (
          <g key={`c${p}`} opacity={q} transform={`translate(${cx} ${cy}) scale(${0.8 + 0.2 * q})`}>
            <rect x={-w / 2} y={-w / 2} width={w} height={w} rx={size / 7} fill={fill} stroke={en.ring ?? (unk ? PURPLE : 'none')} strokeWidth={en.ring ? 8 : 3} strokeDasharray={unk && !en.ring ? '10 8' : undefined} />
            <text x={0} y={size * 0.19} fontSize={en.lab ? size * 0.34 : size * (en.v.length > 1 ? 0.42 : unk ? 0.5 : zero ? 0.42 : 0.55)} fontWeight={900} textAnchor="middle" fill={ink}>{en.lab ?? en.v}</text>
          </g>
        );
      })}
      {(rowT ?? []).map((t, i) => (f >= t.s && f < (t.e ?? INF) ? (
        <text key={`r${i}`} x={x + 3 * size + 20} y={y + (t.i ?? i) * size + size / 2 + fs * 0.35} fontSize={fs} fontWeight={900} fill={t.c ?? C.ink} opacity={vis(f, t.s, t.e ?? INF)}>{t.v}</text>
      ) : null))}
      {(colT ?? []).map((t, i) => (f >= t.s && f < (t.e ?? INF) ? (
        <text key={`k${i}`} x={x + (t.i ?? i) * size + size / 2} y={y + nr * size + fs + 8} fontSize={fs} fontWeight={900} textAnchor="middle" fill={t.c ?? C.ink} opacity={vis(f, t.s, t.e ?? INF)}>{t.v}</text>
      ) : null))}
    </svg>
  );
};

/** A layer: one 1 in every row and column (perm[r] = column of the 1 in row r). */
const Lay: React.FC<{ x: number; y: number; cell: number; perm: number[]; color: string; s: number; e?: number; digit?: string; arrows?: number; ink?: string }> = ({ x, y, cell, perm, color, s, e = INF, digit = '1', arrows, ink = '#333' }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const W = 3 * cell;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: vis(f, s, e) }} width={W} height={W} overflow="visible">
      {range(9).map((p) => {
        const r = Math.floor(p / 3), c = p % 3, one = perm[r] === c;
        return (
          <g key={p}>
            <rect x={c * cell + 3} y={r * cell + 3} width={cell - 6} height={cell - 6} rx={cell / 6} fill={one ? color : '#eceff5'} />
            <text x={c * cell + cell / 2} y={r * cell + cell * 0.68} fontSize={cell * 0.5} fontWeight={900} textAnchor="middle" fill={one ? '#fff' : '#b8bfce'}>{one ? digit : '0'}</text>
          </g>
        );
      })}
      {arrows !== undefined && f >= arrows && range(2).map((r) => {
        const x1 = perm[r] * cell + cell / 2, y1 = r * cell + cell / 2, x2 = perm[r + 1] * cell + cell / 2, y2 = (r + 1) * cell + cell / 2;
        const a = Math.atan2(y2 - y1, x2 - x1), sh = cell * 0.26, ex = x2 - Math.cos(a) * sh, ey = y2 - Math.sin(a) * sh, bx = x1 + Math.cos(a) * sh, by = y1 + Math.sin(a) * sh;
        return (
          <g key={`a${r}`} stroke={ink} strokeWidth={5} strokeLinecap="round" fill="none" opacity={ease(f, arrows + r * 10, 10)}>
            <line x1={bx} y1={by} x2={ex} y2={ey} />
            <path d={`M ${ex - Math.cos(a - 0.5) * 16} ${ey - Math.sin(a - 0.5) * 16} L ${ex} ${ey} L ${ex - Math.cos(a + 0.5) * 16} ${ey - Math.sin(a + 0.5) * 16}`} />
          </g>
        );
      })}
    </svg>
  );
};
const G1 = [0, 1, 2], G2 = [1, 2, 0], G3 = [2, 0, 1], P1 = [2, 1, 0], P2 = [0, 2, 1], P3 = [1, 0, 2];
const stackStr = (ps: number[][]) => range(9).map((p) => ps.filter((q) => q[Math.floor(p / 3)] === p % 3).length).join('');
const onesOf = (perm: number[]) => range(9).map((p) => (perm[Math.floor(p / 3)] === p % 3 ? '1' : '0')).join('');

/** Row strip: three joined squares. */
const Strip: React.FC<{ x: number; y: number; v: string; s: number; e?: number; strike?: number; size?: number; hl?: boolean }> = ({ x, y, v, s, e = INF, strike, size = 76, hl = false }) => {
  const f = useCurrentFrame();
  if (f < s || f >= e) return null;
  const st = strike !== undefined && f >= strike;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 4, opacity: vis(f, s, e) * (st ? 0.55 : 1), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, outline: hl ? `5px solid ${AMB}` : 'none', outlineOffset: 4, borderRadius: 14 }}>
      {v.split('').map((ch, i) => (
        <div key={i} style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size / 6, background: '#fff', border: `4px solid ${st ? RED : C.line}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', color: ch === '0' ? '#9aa3b5' : C.ink }}>{ch}</div>
      ))}
      {st && (
        <svg style={{ position: 'absolute', left: -8, top: 0 }} width={3 * size + 8 + 16} height={size}>
          <line x1={0} y1={size / 2} x2={(3 * size + 16) * ease(f, strike!, 8)} y2={size / 2} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
const SW = 3 * 76 + 8; // strip width

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; start: number; size?: number; m1?: number; m2?: number }> = ({ x, y, w, start, size = 44, m1, m2 }) => {
  const f = useCurrentFrame();
  const M = (on: number | undefined, t: string) => (on === undefined ? <>{t}</> : <Mark on={on}>{t}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 32px', fontSize: size, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 12), transform: `translateX(${(1 - ease(f, start, 16)) * 60}px)` }}>
      {M(m1, 'Whole numbers, each 0 or more,')} are written in the 9 squares of a 3×3 grid so that {M(m2, 'every row and every column adds up to 3.')} How many grids are possible?
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = tf(scene, 0, "It's wrong");
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
      <Label x={1390} y={250} start={4} size={300} center weight={900}>100?</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={1040} y1={450} x2={1040 + 700 * ease(f, w, 14)} y2={420 - 20 * ease(f, w, 14)} stroke={RED} strokeWidth={22} strokeLinecap="round" opacity={f >= w ? 1 : 0} />
      </svg>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
    <QCard x={PX - 20} y={190} w={940} start={2} m1={tf(scene, 1, 'whole numbers')} m2={tf(scene, 2, 'Every row')} />
    <Choices x={PX - 20} y={650} start={(i) => 10 + i * 4} items={CHOICE_LIST} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const r0 = tf(scene, 0, 'three rows'), c0 = tf(scene, 0, 'three columns');
  const g = tf(scene, 1, "Here's one grid");
  const bands: Band[] = [
    ...range(3).map((i) => ({ kind: 'row' as const, i, s: r0 + i * 14, e: r0 + i * 14 + 22, color: PURPLE, op: 0.25 })),
    ...range(3).map((i) => ({ kind: 'col' as const, i, s: c0 + i * 14, e: c0 + i * 14 + 22, color: PURPLE, op: 0.25 })),
  ];
  const shown = ['210', '012', '111'].flatMap((v, r) => rowE(r, v, g + r * 12));
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={[...ents(UNK, -30, { e: g }), ...shown]} bands={bands}
        rowT={[...eq3(-30).map((t) => ({ ...t, e: L(1, 0.7) })), ...tot3(L(1, 0.7) + 8, '3 ✓')]} colT={[...eq3(-30).map((t) => ({ ...t, e: L(1, 0.75) })), ...tot3(L(1, 0.75) + 8, '3 ✓')]} />
      <Chip x={PX + 20} y={260} start={tf(scene, 0, 'six sums')} color={PURPLE} size={64}>6 sums</Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
    <QCard x={PX - 20} y={90} w={940} start={-20} size={38} />
    <Countdown scene={scene} seconds={5} x={1390} y={605} tick={TICK} />
  </>
);

const SolRows: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = ['300', '030', '003'], B = ['210', '201', '120', '021', '102', '012'];
  const XA = PX, XB = PX + 260, XC = PX + 520, Y0 = 190, DY = 74;
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} bands={[{ kind: 'row', i: 0, s: L(0, 0.5), color: PURPLE, op: 0.22 }]} />
      {A.map((v, i) => <Strip key={v} x={XA} y={Y0 + i * DY} v={v} size={66} s={tf(scene, 1, 'three and two zeros') + i * 14} />)}
      <Label x={XA} y={640} start={tf(scene, 1, 'three rows')} size={52} color={PURPLE}>3 rows</Label>
      {B.map((v, i) => <Strip key={v} x={XB} y={Y0 + i * DY} v={v} size={66} s={tf(scene, 2, 'three spots for') + Math.floor(i / 2) * 36 + (i % 2) * 12} />)}
      <TexAt x={XB} y={630} start={tf(scene, 2, 'six rows')} tex={T`3\times 2=6`} size={64} color={PURPLE} />
      <Strip x={XC} y={Y0} size={66} v="111" s={tf(scene, 3, 'all ones')} />
      <Terms x={XA} y={730} size={84} terms={[
        { tex: '3', start: tf(scene, 3, 'Three plus') }, { tex: '+\\,6', start: tf(scene, 3, 'plus six') }, { tex: '+\\,1', start: tf(scene, 3, 'plus one') }, { tex: '=\\,10', start: tf(scene, 3, 'makes ten'), color: PURPLE },
      ]} />
      <div style={{ position: 'absolute', left: XC, top: Y0 + 84, opacity: ease(useCurrentFrame(), tf(scene, 3, 'all ones') + 10, 10) }}>
        <Tex tex={T`1\text{ row}`} size={52} color={PURPLE} />
      </div>
    </>
  );
};

const Lock: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, s)})`, transformOrigin: '50% 50%' }} width={60} height={72}>
      <path d="M 14 34 V 22 a 16 16 0 0 1 32 0 V 34" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <rect x={4} y={32} width={52} height={36} rx={8} fill={AMB} />
      <circle cx={30} cy={50} r={6} fill={C.ink} />
    </svg>
  );
};

const SolForced: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const eq = tf(scene, 1, 'Each column');
  const forced = tf(scene, 1, 'forced');
  const l3 = L(3, 0), l4 = L(4, 0);
  const neg = tf(scene, 3, 'negative one');
  const es: Ent[] = [
    ...rowE(0, '210', 6), ...rowE(1, '012', 6, { e: l3 }), ...rowE(1, '201', l3),
    ...rowE(2, '???', 6, { e: forced }), ...rowE(2, '111', forced, { e: l3, lift: 0 }), ...rowE(2, '.??', l3),
    { p: 6, v: '?', s: l3, e: neg }, { p: 6, v: '−1', s: neg, fill: RED, ink: '#fff' },
  ];
  const sums = [[T`2+0+?=3`, 0], [T`1+1+?=3`, 1], [T`0+2+?=3`, 2]] as const;
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={es}
        bands={sums.map(([, i]) => ({ kind: 'col' as const, i, s: eq + i * 22, e: forced + 30, color: PURPLE, op: 0.2 }))}
        colT={[{ v: '4', s: tf(scene, 3, 'four in the first'), c: RED }]} />
      {sums.map(([t, i]) => <TexAt key={i} x={PX} y={200 + i * 95} start={eq + i * 22} end={l3} tex={t} size={68} />)}
      <Lock x={750} y={MY + 2 * MS + 54} s={forced + 10} />
      <TexAt x={PX} y={MY + 2 * MS + 40} start={tf(scene, 2, 'Three columns')} end={l3} tex={T`9-6=3`} size={80} color={PURPLE} />
      <TexAt x={PX} y={250} start={neg} end={l4} tex={T`3-4=-1`} size={96} color={RED} />
      <Box x={PX} y={330} w={900} start={l4 + 4} color={PURPLE}>First two rows: every column adds to at most 3</Box>
    </>
  );
};

const CASE_S = 150;
const CaseGrid: React.FC<{ es: Ent[]; bands?: Band[] }> = ({ es, bands }) => <Grid9 x={MX} y={MY} size={CASE_S} ents={es} bands={bands} />;
const Room: React.FC<{ v: number; c: number; s: number; color?: string }> = ({ v, c, s, color = PURPLE }) => (
  <Label x={MX + c * CASE_S + CASE_S / 2} y={MY + 3 * CASE_S + 16} start={s} size={64} color={color} center weight={900}>{String(v)}</Label>
);
const RoomTitle: React.FC<{ s: number }> = ({ s }) => <Label x={MX} y={MY + 3 * CASE_S + 140} start={s} size={46} color={C.muted}>room left in each column</Label>;
const Panel = (s: number, e = INF) => <Label x={PX} y={190} start={s} end={e} size={46} color={C.muted}>second rows</Label>;

const CaseThree: SceneComponent = ({ scene }) => {
  const full = tf(scene, 0, 'Column one is full');
  const L1 = [['003', 'zero and three'], ['012', 'one and two'], ['021', 'two and one'], ['030', 'three and zero']];
  return (
    <>
      <CaseGrid es={[...rowE(0, '300', 6), ...rowE(1, '0..', tf(scene, 0, 'starts with zero'))]} bands={[{ kind: 'col', i: 0, s: full, color: C.muted, op: 0.35 }]} />
      <Room v={0} c={0} s={full} color={RED} /><Room v={3} c={1} s={full + 8} /><Room v={3} c={2} s={full + 16} />
      <Label x={MX + CASE_S / 2} y={MY + 3 * CASE_S + 76} start={full} size={44} color={RED} center>full</Label>
      <RoomTitle s={full + 20} />
      {Panel(at(scene, 1, 0))}
      {L1.map(([v, ph], i) => <Strip key={v} x={PX} y={250 + i * 88} v={v} s={tf(scene, 1, ph)} />)}
      <Chip x={PX + SW + 50} y={380} start={tf(scene, 1, 'Four second rows')} color={PURPLE}>4 second rows</Chip>
    </>
  );
};

const CaseTwo: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const a = tf(scene, 2, 'zero, one, or two'), b = tf(scene, 3, 'zero, one, or two');
  const S = ['003', '012', '021', '102', '111', '120'];
  return (
    <>
      <CaseGrid es={[...rowE(0, '210', 6), ...rowE(1, '0..', tf(scene, 2, 'starts with zero'), { e: tf(scene, 3, 'starts with one') }), ...rowE(1, '1..', tf(scene, 3, 'starts with one'))]} />
      <Room v={1} c={0} s={tf(scene, 1, 'one more')} /><Room v={2} c={1} s={tf(scene, 1, 'two more')} /><Room v={3} c={2} s={tf(scene, 1, 'three more')} />
      <RoomTitle s={tf(scene, 1, 'room')} />
      {Panel(L(2, 0))}
      {S.map((v, i) => <Strip key={v} x={PX} y={250 + i * 88} v={v} s={(i < 3 ? a : b) + (i % 3) * 14} />)}
      <Chip x={PX + SW + 50} y={560} start={tf(scene, 3, 'six second rows')} color={PURPLE}>6 second rows</Chip>
    </>
  );
};

const CaseOnes: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const room = tf(scene, 0, 'room for two');
  const S = ['300', '030', '003', '210', '201', '120', '021', '102', '012', '111'];
  const st = tf(scene, 1, 'contain a three');
  return (
    <>
      <CaseGrid es={rowE(0, '111', 6)} />
      <Room v={2} c={0} s={room} /><Room v={2} c={1} s={room + 8} /><Room v={2} c={2} s={room + 16} />
      <RoomTitle s={room + 20} />
      {Panel(L(1, 0))}
      {S.map((v, i) => <Strip key={v} x={PX + (i < 5 ? 0 : 300)} y={250 + (i % 5) * 88} v={v} s={L(1, 0.04) + i * 3} strike={i < 3 ? st + i * 10 : undefined} />)}
      <TexAt x={PX} y={720} start={tf(scene, 1, 'Ten rows minus')} tex={T`10-3=7`} size={84} color={PURPLE} />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const sw = ease(f, tf(scene, 0, 'columns just move'), 26);
  const S = MS * 2;
  const dxL = () => S * sw, dxR = () => -S * sw;
  const sw0 = tf(scene, 0, 'columns just move');
  const es: Ent[] = [
    { p: 0, v: '2', s: 6, dx: dxL }, { p: 1, v: '1', s: 6 }, { p: 2, v: '0', s: 6, dx: dxR },
    { p: 3, v: '1', s: 6, dx: dxL }, { p: 4, v: '0', s: 6 }, { p: 5, v: '2', s: 6, dx: dxR },
  ];
  const end2 = L(2, 1);
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={es}
        colT={[
          { v: '3', s: 8, e: sw0 + 14, c: C.muted, i: 0 }, { v: '1', s: 8, c: C.muted, i: 1 }, { v: '2', s: 8, e: sw0 + 14, c: C.muted, i: 2 },
          { v: '2', s: sw0 + 14, c: C.muted, i: 0 }, { v: '3', s: sw0 + 14, c: C.muted, i: 2 },
        ]} />
      <Chip x={PX} y={260} start={tf(scene, 0, 'count stays')} end={L(1, 0)} color={PURPLE} size={60}>still 6 second rows</Chip>
      <Label x={PX} y={130} start={L(1, 0)} size={40} color={C.muted}>first row</Label>
      <Label x={PX + 320} y={130} start={L(1, 0)} size={40} color={C.muted} w={600}>first rows × second rows</Label>
      {[['300', '3', '4', '12', 'Three times four'], ['210', '6', '6', '36', 'Six times six'], ['111', '1', '7', '7', 'One times seven']].map(([v, a, b, p, ph], i) => (
        <div key={v}>
          <Strip x={PX} y={200 + i * 100} v={v} s={tf(scene, 1, ph)} />
          <TexAt x={PX + 330} y={198 + i * 100} start={tf(scene, 1, ph) + 6} tex={`${a}\\times ${b}=${p}`} size={64} />
        </div>
      ))}
      <Terms x={PX} y={540} size={92} terms={[
        { tex: '12', start: tf(scene, 2, 'Add them up') }, { tex: '+\\,36', start: tf(scene, 2, 'Add them up', 12) }, { tex: '+\\,7', start: tf(scene, 2, 'Add them up', 24) }, { tex: '=\\,55', start: tf(scene, 2, 'fifty-five', 15), color: GREEN },
      ]} />
      <Badge x={PX} y={700} start={tf(scene, 2, 'choice C')} text="C) 55" />
      <Chime start={end2} />
    </>
  );
};

const LAYERS6 = [G1, G2, G3, P1, P2, P3];
const SolLayers: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const l2 = L(2, 0);
  const sum = tf(scene, 2, 'every row');
  const stack = [G1, G2, P3];
  const f = useCurrentFrame();
  const slide = ease(f, tf(scene, 2, 'Stack any'), 26);
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS}
        ents={[...ents(onesOf(G1), 6, { e: l2 }), ...ents(stackStr(stack), sum)].map((en) => (en.v === '0' ? en : { ...en, fill: NEUT }))}
        rowT={tot3(sum + 10)} colT={tot3(sum + 16)} />
      <Label x={PX} y={190} start={tf(scene, 0, 'single one')} end={L(1, 0)} size={52} color={NEUT} w={900}>one 1 in every row and every column</Label>
      <Terms x={PX} y={190} size={84} terms={[
        { tex: '3', start: tf(scene, 1, 'three spots') }, { tex: T`\times\,2`, start: tf(scene, 1, 'two left') }, { tex: T`\times\,1`, start: tf(scene, 1, 'bottom has one') }, { tex: '=\\,6', start: tf(scene, 1, 'Six layers'), color: PURPLE },
      ]} />
      {LAYERS6.map((p, i) => <Lay key={i} x={PX + (i % 3) * 290} y={310 + Math.floor(i / 3) * 260} cell={78} perm={p} color={NEUT} s={tf(scene, 1, 'Six layers') - 20 + i * 8} e={l2} />)}
      {stack.map((p, i) => (
        <Lay key={`s${i}`} x={PX + 40 + i * 240 - slide * (i * 240 - 120)} y={400} cell={60} perm={p} color={NEUT} s={tf(scene, 2, 'Stack any') + i * 6} e={sum + 6} />
      ))}
      <Label x={PX} y={640} start={sum} size={52} color={GREEN}>every row and column adds to 3</Label>
    </>
  );
};

const SolPeel: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const p1 = tf(scene, 0, 'peel off'), p2 = tf(scene, 3, 'So three peels'), p3 = tf(scene, 3, 'empty the grid');
  const base = '210012111', a = '110002110', b = '010001100', z = '000000000';
  const l1 = L(1, 0), l3 = L(3, 0);
  const es: Ent[] = [...ents(base, 6, { e: p1 }), ...ents(a, p1, { e: p2 }), ...ents(b, p2, { e: p3 }), ...ents(z, p3)];
  const cur = f < p1 ? base : f < p2 ? a : f < p3 ? b : z;
  const rs = range(3).map((r) => cur.slice(3 * r, 3 * r + 3).split('').reduce((t, d) => t + +d, 0));
  const cs = range(3).map((k) => range(3).reduce((t, r) => t + +cur[3 * r + k], 0));
  const lineS = tf(scene, 2, 'A line of zeros'), blockS = tf(scene, 2, 'this block');
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={es}
        rowT={rs.map((v) => ({ v: String(v), s: 12, c: GREEN }))} colT={cs.map((v) => ({ v: String(v), s: 12, c: GREEN }))} />
      <Label x={PX} y={200} start={p1} end={l1} size={52} color={NEUT}>peel one layer off</Label>
      <Lay x={PX} y={290} cell={60} perm={G1} color={NEUT} s={p1} e={l1} />
      <Fade s={l1} e={l3}>
        <Grid9 x={PX} y={190} size={96} ents={ents('000??????', l1)} rowT={[{ v: '0', s: lineS, c: RED }]} />
        <Grid9 x={PX + 440} y={190} size={96} ents={[...ents('00?00????', l1), ...ents('..3..3...', blockS)]}
          colT={[{ v: '', s: 0 }, { v: '', s: 0 }, { v: '6', s: blockS + 14, c: RED }]} />
      </Fade>
      <Label x={PX} y={540} start={l1} end={l3} size={46} color={C.muted}>a full line of 0s</Label>
      <Label x={PX + 440} y={540} start={l1} end={l3} size={46} color={C.muted}>a block of 0s</Label>
      <Label x={PX + 440} y={600} start={tf(scene, 1, 'block like')} end={l3} size={44} color={C.muted} w={480}>any 2 rows × 2 columns</Label>
      <TexAt x={PX} y={640} start={lineS + 10} end={l3} tex={T`0\neq 3`} size={72} color={RED} />
      <Chip x={PX} y={200} start={l3} color={PURPLE} size={52}>every line adds to 2</Chip>
      <TexAt x={PX} y={310} start={tf(scene, 3, 'same check')} tex={T`2+2=4>2`} size={80} color={RED} />
      <Chip x={PX} y={470} start={p3} color={GREEN} size={56}>3 peels</Chip>
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const l3 = L(3, 0);
  const chips = (letters: string, x: number, y: number, s: number) => (
    <>
      {letters.split('').map((ch, i) => (
        <Chip key={i} x={x + i * 96} y={y} start={s + i * 6} color={[BLU, PURPLE, AMB][ch.charCodeAt(0) - 65]} size={52}>{ch}</Chip>
      ))}
    </>
  );
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
      {LAYERS6.map((p, i) => <Lay key={i} x={PX + i * 152} y={130} cell={46} perm={p} color={NEUT} s={6 + i * 6} />)}
      <Label x={PX} y={275} start={L(0, 0.2)} end={l3} size={46} color={C.muted}>layers may repeat; order doesn’t matter</Label>
      <Fade e={l3}>
        {chips('AAA', PX, 335, tf(scene, 1, 'All three the same'))}
        <TexAt x={PX + 330} y={333} start={tf(scene, 1, 'six stacks')} tex="6" size={64} color={PURPLE} />
        {chips('AAB', PX, 425, tf(scene, 1, 'Two the same'))}
        <TexAt x={PX + 330} y={423} start={tf(scene, 1, 'six times five')} tex={T`6\times 5=30`} size={64} color={PURPLE} />
        {chips('ABC', PX, 570, tf(scene, 2, 'All three different'))}
        <TexAt x={PX + 330} y={530} start={tf(scene, 2, 'six times five times four')} tex={T`\dfrac{6\times 5\times 4}{6}=20`} size={64} color={PURPLE} />
        <Label x={PX} y={720} start={tf(scene, 2, 'six orders')} size={44} color={C.muted}>6 orders of the same 3 layers</Label>
      </Fade>
      <TexAt x={PX} y={420} start={tf(scene, 3, 'Six plus')} tex={T`6+30+20=56`} size={104} color={PURPLE} />
      <TexAt x={PX} y={580} start={tf(scene, 3, 'not fifty-five')} tex={T`56\neq 55`} size={96} color={RED} />
      <Label x={PX + 560} y={560} start={tf(scene, 3, 'What happened')} size={170} color={PURPLE} weight={900}>?</Label>
    </>
  );
};

const SolTwin: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const l1 = L(1, 0), l2 = L(2, 0), l3 = L(3, 0), l4 = L(4, 0), l5 = L(5, 0);
  const gs = tf(scene, 0, 'step right'), ps = tf(scene, 0, 'step left');
  const lift = tf(scene, 2, 'Take out');
  const ring = tf(scene, 2, 'three different');
  const pin = tf(scene, 3, 'all three purples'), gout = tf(scene, 3, 'greens must go out');
  const GP = [G1, G2, G3], PP = [P1, P2, P3];
  const xs = [PX, PX + 250, PX + 500];
  const SZ = 150, GX = MX, PXX = 760, GY = 190;
  const lifted = (p: number) => [0, 4, 8].includes(p);
  const gEnts: Ent[] = [
    ...ents('111111111', l1, { e: lift }),
    ...ents('111111111', lift).map((en) => (lifted(en.p) ? { ...en, lift: 16, ring: C.ink } : en)),
  ];
  const pEnts: Ent[] = [
    ...ents('111111111', l1 + 6, { fill: PURPLE }),
    { p: 0, v: '1', s: ring, fill: PURPLE, lab: 'P2', ring: '#fff' }, { p: 4, v: '1', s: ring + 12, fill: PURPLE, lab: 'P1', ring: '#fff' }, { p: 8, v: '1', s: ring + 24, fill: PURPLE, lab: 'P3', ring: '#fff' },
  ];
  const baseOp = 1 - ease(f, gout, 14);
  const PERM_CELLS = (perm: number[]) => perm.map((c, r) => ({ r, c }));
  return (
    <>
      <Fade e={l1}>
        {GP.map((p, i) => <Lay key={`g${i}`} x={xs[i]} y={190} cell={66} perm={p} color={f >= gs ? GREEN : NEUT} s={6 + i * 6} arrows={gs + 6} />)}
        {PP.map((p, i) => <Lay key={`p${i}`} x={xs[i]} y={470} cell={66} perm={p} color={f >= ps ? PURPLE : NEUT} s={6 + (i + 3) * 6} arrows={ps + 6} />)}
        {GP.map((_, i) => <Label key={`gl${i}`} x={xs[i] + 99} y={394} start={gs} size={48} color={GREEN} center>{`G${i + 1}`}</Label>)}
        {PP.map((_, i) => <Label key={`pl${i}`} x={xs[i] + 99} y={674} start={ps} size={48} color={PURPLE} center>{`P${i + 1}`}</Label>)}
      </Fade>
      <Fade s={l1} e={l5}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: baseOp }}>
          <Grid9 x={GX} y={GY} size={SZ} ents={gEnts.map((e) => ({ ...e, fill: GREEN }))} bands={[]} />
        </div>
        <Fade e={pin}>
          <Label x={620} y={330} start={l1 + 8} size={110} color={C.muted} weight={900}>=</Label>
          <Grid9 x={PXX} y={GY} size={SZ} ents={pEnts} />
          <Label x={GX} y={660} start={l1 + 6} size={52} color={GREEN} w={470}>G1 + G2 + G3</Label>
          <Label x={PXX} y={660} start={l1 + 6} size={52} color={PURPLE} w={470}>P1 + P2 + P3</Label>
        </Fade>
        {[P1, P2, P3].map((perm, k) => (
          <Fade key={k} s={pin + k * 14} e={INF}>
            <svg style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${(1 - ease(f, pin + k * 14, 18)) * 300}px)` }} width={1920} height={1080}>
              {PERM_CELLS(perm).map(({ r, c }) => (
                <g key={`${r}${c}`}>
                  <rect x={GX + c * SZ + 7} y={GY + r * SZ + 7} width={SZ - 14} height={SZ - 14} rx={SZ / 7} fill={PURPLE} />
                  <text x={GX + c * SZ + SZ / 2} y={GY + r * SZ + SZ / 2 + 18} fontSize={52} fontWeight={900} textAnchor="middle" fill="#fff">{`P${k + 1}`}</text>
                </g>
              ))}
            </svg>
          </Fade>
        ))}
        <Label x={GX} y={660} start={pin} size={52} color={PURPLE} w={470}>P1 + P2 + P3</Label>
        <Label x={1400} y={330} start={lift} end={l3} size={48} color={C.ink} center>G1 lifted out</Label>
      </Fade>
      <Chip x={1250} y={190} start={tf(scene, 3, 'only swap')} end={l5} color={PURPLE} size={46}>3 for 3: the only swap</Chip>
      <TexAt x={760} y={300} start={tf(scene, 4, 'Fifty-six minus')} end={l5} tex={T`56-1=55`} size={112} color={GREEN} />
      <Fade s={tf(scene, 4, 'It matches')} e={l5}><Check x={760} y={470} start={tf(scene, 4, 'It matches')}>matches Solution 1</Check></Fade>
      <Chime start={at(scene, 4, 0.9)} />
      <Box x={140} y={230} w={800} h={200} start={tf(scene, 5, 'The forced row')} color={PURPLE}>
        <div style={{ color: PURPLE }}>Forced row</div><div>works for any totals</div>
      </Box>
      <Box x={980} y={230} w={800} h={200} start={tf(scene, 5, 'Stacks are')} color={GREEN}>
        <div style={{ color: GREEN }}>Stacks</div><div>quicker, watch for twins</div>
      </Box>
    </>
  );
};

const LitChoices: React.FC<{ x: number; y: number; lit: { i: number; s: number }[] }> = ({ x, y, lit }) => {
  const f = useCurrentFrame();
  const cur = [...lit].reverse().find((l) => f >= l.s);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICE_LIST.map((c, i) => (
        <div key={i} style={{ background: '#fff', borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, border: `6px solid ${cur?.i === i ? RED : 'transparent'}`, opacity: cur?.i === i ? 1 : 0.6, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <LitChoices x={100} y={135} lit={[{ i: 3, s: 4 }, { i: 4, s: L(1, 0) }, { i: 0, s: L(2, 0) }, { i: 1, s: L(3, 0) }]} />
      <TexAt x={100} y={275} start={tf(scene, 0, 'one hundred')} tex={T`10\times 10=100`} size={64} color={RED} />
      <TexAt x={100} y={365} start={tf(scene, 0, 'forty-five')} tex={T`100-45=55`} size={64} />
      <TexAt x={100} y={485} start={tf(scene, 1, 'one thousand')} tex={T`10\times 10\times 10=1000`} size={64} color={RED} />
      <Label x={100} y={600} start={tf(scene, 2, 'counts only')} size={50} color={RED} w={820}>a 3 in every row: only 6 grids</Label>
      <Label x={100} y={730} start={tf(scene, 3, "you'd get")} size={50} color={RED} w={820}>every line adding to 2: 21 grids</Label>
      <Fade s={tf(scene, 0, 'forty-five')} e={L(1, 0)}>
        <Grid9 x={1150} y={250} size={110} nr={2} ents={[...rowE(0, '210', tf(scene, 0, 'forty-five')), ...rowE(1, '201', tf(scene, 0, 'forty-five') + 8)]}
          colT={[{ v: '4', s: tf(scene, 0, 'past three'), c: RED }, { v: '1', s: tf(scene, 0, 'past three'), c: C.muted }, { v: '1', s: tf(scene, 0, 'past three'), c: C.muted }]} />
      </Fade>
      <Fade s={L(1, 0)} e={L(2, 0)}>
        <Grid9 x={1150} y={230} size={110} ents={[...ents('300300300', L(1, 0.3))]}
          colT={[{ v: '9', s: tf(scene, 1, 'ignores'), c: RED }, { v: '0', s: tf(scene, 1, 'ignores'), c: C.muted }, { v: '0', s: tf(scene, 1, 'ignores'), c: C.muted }]} />
      </Fade>
      <Fade s={L(2, 0)} e={L(3, 0)}>
        {LAYERS6.map((p, i) => <Lay key={i} x={1060 + (i % 3) * 250} y={240 + Math.floor(i / 3) * 220} cell={58} perm={p} color={NEUT} digit="3" s={L(2, 0.35) + i * 6} />)}
      </Fade>
      <Fade s={L(3, 0)}>
        <Grid9 x={1150} y={250} size={110} ents={ents('200011011', L(3, 0.3))} rowT={range(3).map(() => ({ v: '2', s: L(3, 0.5), c: C.muted }))} colT={range(3).map(() => ({ v: '2', s: L(3, 0.5), c: C.muted }))} />
      </Fade>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
    <div style={{ position: 'absolute', left: PX - 20, top: 190, width: 940, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 32px', fontSize: 46, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Whole numbers from 0 to 2 fill a 3×3 grid so that every row and every column adds up to 3. How many grids are possible?
    </div>
    <Chip x={PX} y={560} start={tf(scene, 0, 'no square')} color={RED} size={64}>no 3s</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)} />
    <div style={{ position: 'absolute', left: PX - 20, top: 110, width: 940, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '20px 32px', fontSize: 42, fontWeight: 600, lineHeight: 1.34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Whole numbers from 0 to 2 fill a 3×3 grid so that every row and every column adds up to 3. How many grids are possible?
    </div>
    <Chip x={PX} y={340} start={-20} color={RED} size={56}>no 3s</Chip>
    <Countdown scene={scene} seconds={5} x={1390} y={605} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const l1 = L(1, 0), l2 = L(2, 0), l3 = L(3, 0), l4 = L(4, 0);
  const forces = tf(scene, 3, 'forces a three');
  const X2 = PX + 300;
  const ten = ['111', '210', '201', '120', '021', '102', '012', '300', '030', '003'];
  const seven = ['210', '201', '120', '021', '102', '012', '111'];
  const six = ['003', '012', '021', '102', '111', '120'];
  const es: Ent[] = [
    ...rowE(0, '111', l1 + 4, { e: l2 }), ...rowE(0, '210', l2 + 4),
    ...rowE(1, '120', l3 + 4), ...rowE(2, '00.', forces), ...rowE(2, '..3', forces, { fill: RED, ink: '#fff' }),
  ];
  return (
    <>
      <Fade e={l4}>
        <Grid9 x={MX} y={MY} size={CASE_S + 30} ents={es} />
      </Fade>
      {ten.map((v, i) => <Strip key={v} x={PX + (i < 5 ? 0 : 300)} y={200 + (i % 5) * 88} v={v} s={6 + i * 3} e={l1} strike={i >= 7 ? L(0, 0.55) + (i - 7) * 10 : undefined} />)}
      {seven.map((v, i) => <Strip key={`s${v}`} x={i < 4 ? PX : X2} y={200 + (i % 4) * 88} v={v} s={l1 + 8 + i * 4} e={l2} />)}
      <TexAt x={PX + 640} y={260} start={tf(scene, 1, 'seven second rows')} end={l2} tex="7" size={140} color={PURPLE} />
      <Label x={PX} y={600} start={tf(scene, 1, 'never needs')} end={l2} size={48} color={C.ink} w={900}>bottom = 2 − (row two), so at most 2</Label>
      {six.map((v, i) => <Strip key={`x${v}`} x={i < 3 ? PX : X2} y={200 + (i % 3) * 88} v={v} s={l2 + 8 + i * 4} e={l4} strike={i === 0 ? tf(scene, 2, 'is out now') : i === 5 ? tf(scene, 3, 'is out too') : undefined} />)}
      <Chip x={PX} y={500} start={tf(scene, 3, 'leaves four')} end={l4} color={PURPLE} size={56}>4 left</Chip>
      <Terms x={300} y={250} size={100} terms={[{ tex: T`6\times 4+1\times 7`, start: tf(scene, 4, 'Six times') }]} />
      <Terms x={300} y={400} size={100} terms={[
        { tex: '=\\,24', start: tf(scene, 4, 'twenty-four') }, { tex: '+\\,7', start: tf(scene, 4, 'Add seven') }, { tex: '=\\,31', start: tf(scene, 4, 'thirty-one', 20), color: GREEN },
      ]} />
      <Badge x={300} y={600} start={tf(scene, 4, 'thirty-one', 26)} text="31" />
      <Chime start={at(scene, 4, 1)} />
    </>
  );
};

const Lockdown = Lock;
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid9 x={MX} y={MY} size={MS} ents={ents(UNK, -30)} rowT={eq3(-30)} colT={eq3(-30)}
        bands={[{ kind: 'row', i: 0, s: L(0, 0.15), color: PURPLE, op: 0.28 }, { kind: 'row', i: 1, s: L(0, 0.15), color: PURPLE, op: 0.28 }, { kind: 'row', i: 2, s: L(1, 0.05), color: AMB, op: 0.3 }]} />
      <Chip x={PX} y={250} start={L(0, 0.15)} color={PURPLE} size={64}>choose</Chip>
      <Chip x={PX} y={430} start={L(0, 0.2)} color={PURPLE} size={64}>choose</Chip>
      <Lockdown x={PX} y={620} s={L(1, 0.1)} />
      <Label x={PX + 90} y={620} start={L(1, 0.1)} size={60} color={AMB} weight={900}>forced</Label>
      <Label x={PX} y={720} start={L(1, 0.5)} size={46} color={C.muted} w={900}>keep it 0 or more</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the last puzzle again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-rows': SolRows,
  'sol1-forced': SolForced,
  'sol1-case-three': CaseThree,
  'sol1-case-two': CaseTwo,
  'sol1-case-ones': CaseOnes,
  'sol1-total': SolTotal,
  'sol2-layers': SolLayers,
  'sol2-peel': SolPeel,
  'sol2-count': SolCount,
  'sol2-twin': SolTwin,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 3x3 grid, top row 2 1 0, six "?" squares, "= 3" at every row and column. No answer, no choices.
export const Thumb: React.FC = () => {
  const cs = 150, ox = 30, oy = 20;
  const rows = ['210', '???', '???'];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Fill the', <span key="b" style={{ color: RED }}>9 Squares</span>]}>
      <svg width={640} height={640} viewBox="0 0 640 640">
        {rows.map((r, ri) => r.split('').map((ch, c) => {
          const x = ox + c * cs, y = oy + ri * cs;
          const fill = ch === '?' ? C.violetSoft : ch === '0' ? '#e3e7ef' : GREEN;
          return (
            <g key={`${ri}${c}`}>
              <rect x={x + 5} y={y + 5} width={cs - 10} height={cs - 10} rx={22} fill={fill} stroke={ch === '?' ? PURPLE : 'none'} strokeWidth={4} strokeDasharray="12 9" />
              <text x={x + cs / 2} y={y + cs / 2 + 26} fontSize={ch === '?' ? 80 : 84} fontWeight={900} textAnchor="middle" fill={ch === '?' ? PURPLE : ch === '0' ? '#9aa3b5' : '#fff'}>{ch}</text>
            </g>
          );
        }))}
        {range(3).map((i) => <text key={`r${i}`} x={ox + 3 * cs + 12} y={oy + i * cs + cs / 2 + 22} fontSize={60} fontWeight={900} fill={GREEN}>= 3</text>)}
        {range(3).map((i) => <text key={`c${i}`} x={ox + i * cs + cs / 2} y={oy + 3 * cs + 62} fontSize={60} fontWeight={900} textAnchor="middle" fill={GREEN}>= 3</text>)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
