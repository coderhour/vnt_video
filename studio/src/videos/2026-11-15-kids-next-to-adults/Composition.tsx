import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-15-kids-next-to-adults';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // adults
const VIO = C.violet; // kids
const RED = C.red;
const OK = C.green;
const GOLD = C.amber;
const GREY = '#cfd4da';
const SEAT = '#e9ecef';

// ---------- numbers (same as verify.py) ----------
const fromGaps = (g: number[]) => 'K'.repeat(g[0]) + 'A' + 'K'.repeat(g[1]) + 'A' + 'K'.repeat(g[2]) + 'A' + 'K'.repeat(g[3]);
const GOOD6 = [[0, 2, 1, 0], [0, 1, 2, 0], [1, 2, 0, 0], [1, 1, 1, 0], [1, 0, 2, 0], [0, 2, 0, 1], [0, 1, 1, 1], [0, 0, 2, 1], [1, 1, 0, 1], [1, 0, 1, 1]].map(fromGaps);
const tag = (g: number[]) => g.join(' · ');
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.3} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 28 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** A seat tile (150 px at k = 1), centred on (x, y). dash = an empty "?" seat. */
const Seat: React.FC<{ x: number; y: number; k?: number; o?: number }> = ({ x, y, k = 1, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
      <rect x={-75} y={-75} width={150} height={150} rx={30} fill={SEAT} stroke={GREY} strokeWidth={3} />
      <rect x={-75} y={28} width={150} height={47} rx={22} fill="#dde1e6" />
    </g>
  );

/** A person token, centred on the seat centre (x, y). A = tall green, K = shorter violet. */
const Person: React.FC<{ x: number; y: number; kind: 'A' | 'K'; k?: number; o?: number; s?: number; ring?: boolean; hair?: string; ghost?: boolean; flash?: boolean }> = ({ x, y, kind, k = 1, o = 1, s = 1, ring, hair, ghost, flash }) => {
  if (o <= 0 || s <= 0) return null;
  const col = kind === 'A' ? GREEN : VIO;
  const adult = kind === 'A';
  const hy = adult ? -46 : -14;
  const hr = adult ? 25 : 21;
  return (
    <g transform={`translate(${x} ${y}) scale(${k * s})`} opacity={o * (ghost ? 0.3 : 1)}>
      <circle cy={hy} r={hr} fill={col} />
      {hair && <path d={`M ${-hr} ${hy} A ${hr} ${hr} 0 0 1 ${hr} ${hy} Z`} fill={hair} />}
      <rect x={adult ? -41 : -35} y={adult ? -16 : 10} width={adult ? 82 : 70} height={adult ? 80 : 54} rx={adult ? 30 : 25} fill={col} />
      <text y={adult ? 30 : 38} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={adult ? 56 : 50} textAnchor="middle" dominantBaseline="central">
        {kind}
      </text>
      {(ring || flash) && <circle cy={adult ? -4 : 8} r={ring ? 92 : 86} fill="none" stroke={RED} strokeWidth={ring ? 11 : 7} strokeDasharray={ring ? undefined : '14 10'} />}
      {ring && (
        <g transform="translate(62 -62)">
          <circle r={26} fill={RED} />
          <path d="M -11 -11 L 11 11 M 11 -11 L -11 11" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** A row of seats with people in it: pat chars A / K / '.' (empty). First seat centre (x0, y), pitch 174 k. */
const Row6: React.FC<{ x0: number; y: number; k: number; pat: string; nums?: boolean; ring?: number[]; flash?: number[]; o?: number; starts?: number[]; hairs?: (string | undefined)[]; gap?: number }> = ({ x0, y, k, pat, nums, ring = [], flash = [], o = 1, starts, hairs = [], gap = 174 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {pat.split('').map((c, i) => {
        const x = x0 + i * gap * k;
        return (
          <g key={i}>
            <Seat x={x} y={y} k={k} />
            {c !== '.' && <Person x={x} y={y} kind={c as 'A' | 'K'} k={k} s={starts ? pop(f, starts[i]) : 1} ring={ring.includes(i)} flash={flash.includes(i)} hair={hairs[i]} />}
            {nums && <Lbl p={[x, y + 75 * k + 30]} text={String(i + 1)} size={38} color={C.muted} weight={800} />}
          </g>
        );
      })}
    </g>
  );
};

/** Pattern chip (labels only): 56 px squares, 8 px apart. (x, y) = top-left. */
const PatChip: React.FC<{ pat: string; x: number; y: number; k?: number; o?: number; rings?: { i: number; c: string; dash?: boolean }[]; hi?: number; cross?: boolean }> = ({ pat, x, y, k = 1, o = 1, rings = [], hi, cross }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
      {pat.split('').map((c, i) => (
        <g key={i} transform={`translate(${i * 64} 0)`}>
          <rect width={56} height={56} rx={14} fill={c === 'A' ? GREEN : VIO} stroke={hi === i ? GOLD : 'none'} strokeWidth={7} />
          <text x={28} y={30} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle" dominantBaseline="central">
            {c}
          </text>
        </g>
      ))}
      {rings.map((r) => (
        <rect key={r.i} x={r.i * 64 - 6} y={-6} width={68} height={68} rx={20} fill="none" stroke={r.c} strokeWidth={6} strokeDasharray={r.dash ? '10 8' : undefined} />
      ))}
      {cross && (
        <g stroke={RED} strokeWidth={9} strokeLinecap="round">
          <line x1={-10} y1={-10} x2={pat.length * 64 + 2} y2={66} />
          <line x1={pat.length * 64 + 2} y1={-10} x2={-10} y2={66} />
        </g>
      )}
    </g>
  );

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { tex: string; start: number; color?: string }[]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          <Tex tex={p.tex} size={size} color={p.color} />
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} parts={[{ tex, start, color }]} size={size} end={end} />
);

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, end, w, center, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - (w ?? 1000) / 2 : x, top: y, width: w, textAlign: center ? 'center' : undefined, whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...fadeUp(f, start), ...(end !== undefined && { opacity: ease(f, start, 14) * fadeTo(f, end, 0, 10) }) }}>
      {children}
    </div>
  );
};

/** Pill chip; (x, y) = left/top, or centre x when `cx` is set. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${cx ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 24}px)`, opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), background: bg, border: `5px solid ${color}`, color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; text: string; color?: string; r?: number }> = ({ x, y, start, text, color = OK, r = 36 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const w = text.length > 2 ? text.length * r * 0.62 + r : r * 2;
  return s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-r} width={w} height={r * 2} rx={r} fill={color} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.15} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: t }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.28} />
  </Sequence>
);

// ---------- question text ----------
const VALUES = ['36', '288', '360', '432', '720'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; wrong?: boolean; good?: number }> = ({ x, y, start, pulse, size = 56, wrong, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {VALUES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        const isWrong = wrong && i !== 2;
        const isGood = good !== undefined && i === 2 && f >= good;
        const c = isGood ? OK : isWrong ? RED : VIO;
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: isGood ? OK : C.card, color: isGood ? '#fff' : C.ink, border: isWrong ? `4px solid ${RED}` : '4px solid transparent', borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${c}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: isGood ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ y: number; start: number; children: React.ReactNode; size?: number }> = ({ y, start, children, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: 1680, background: C.card, borderRadius: 32, padding: '28px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------
const SC = (i: number) => 525 + i * 174; // main row seat centres
const SY = 495;

/** Position of a token hopping from a to b (arc height `lift`), progress e in 0..1. */
const hop = (a: Pt, b: Pt, e: number, lift = 130): Pt => [lerp(a[0], b[0], e), lerp(a[1], b[1], e) - Math.sin(Math.PI * e) * lift];

const Link: React.FC<{ a: Pt; b: Pt; p: number; color?: string; w?: number; bend?: number }> = ({ a, b, p, color = GREEN, w = 12, bend = -34 }) =>
  p <= 0 ? null : (
    <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + bend} ${b[0]} ${b[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
  );

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const AW = (i: number): Pt => [130 + i * 100, SY];
  const KW = (i: number): Pt => [660 + i * 110, 700];
  const kHop = ease(f, s(1, 0.12), 22);
  const aHop = ease(f, s(1, 0.34), 22);
  const kPos = (i: number): Pt => {
    const slide = ease(f, s(0, 0.66) + i * 5, 18);
    const p0: Pt = [KW(i)[0], KW(i)[1] + 260 * (1 - slide)];
    return i === 0 ? hop(p0, [SC(0), SY], kHop, 120) : p0;
  };
  const aPos = (i: number): Pt => {
    const slide = ease(f, s(0, 0.36) + i * 6, 18);
    const p0: Pt = [AW(i)[0] - 360 * (1 - slide), AW(i)[1]];
    return i === 2 ? hop(p0, [SC(1), SY], aHop, 170) : p0;
  };
  const link = ease(f, s(1, 0.6), 12);
  return (
    <>
      <Stage>
        <rect x={450} y={150} width={1044} height={36} rx={18} fill="#2f3441" opacity={0.85} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Seat key={i} x={SC(i)} y={SY} />
        ))}
        {[0, 1, 2].map((i) => {
          const o = ease(f, s(0, 0.36) + i * 6, 8);
          const p = aPos(i);
          const k = i === 2 ? lerp(0.9, 1, aHop) : 0.9;
          return <Person key={`a${i}`} x={p[0]} y={p[1]} kind="A" k={k} o={o} />;
        })}
        {[0, 1, 2].map((i) => {
          const o = ease(f, s(0, 0.66) + i * 5, 8);
          const p = kPos(i);
          const k = i === 0 ? lerp(0.85, 1, kHop) : 0.85;
          return <Person key={`k${i}`} x={p[0]} y={p[1]} kind="K" k={k} o={o} />;
        })}
        <Link a={[SC(0) + 52, SY - 30]} b={[SC(1) - 52, SY - 30]} p={link} />
      </Stage>
      <Chip x={1010} y={655} start={s(1, 0.6)} color={VIO} size={76} pad={36}>
        How many ways?
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.7;
  const x0 = 960 - 2.5 * 174 * k;
  return (
    <>
      <QCard y={120} start={0}>
        <Mark on={s(1, 0.25)}>Three adults</Mark> and <Mark on={s(1, 0.5)}>three children</Mark> sit in a row of <Mark on={s(1, 0.82)}>6 seats</Mark>.{' '}
        <Mark on={s(2, 0.1)}>Every child must sit next to at least one adult.</Mark> How many ways can the six people sit?
      </QCard>
      <Stage>
        <Row6 x0={x0} y={560} k={k} pat="......" o={ease(f, 8, 12)} />
      </Stage>
      <ChoiceRow x={560} y={690} start={(i) => s(3, 0.02 + i * 0.04)} pulse={(i) => s(3, 0.1 + i * 0.17)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.7;
  const P = 122; // mini row pitch
  const rows: { cx: number; pat: string; label: string; t: number; link: [number, number][] }[] = [
    { cx: 380, pat: 'AK.', label: 'adult on the left', t: 0.08, link: [[0, 1]] },
    { cx: 960, pat: '.KA', label: 'adult on the right', t: 0.38, link: [[1, 2]] },
    { cx: 1540, pat: 'AKA', label: 'adults on both sides', t: 0.68, link: [[0, 1], [1, 2]] },
  ];
  const fadeL1 = fadeTo(f, s(2, 0), 0, 10);
  // end seat demo
  const k1 = 0.9;
  const e0 = 560;
  const ex = (i: number) => e0 + i * 174 * k1;
  const EY = 520;
  // swap demo
  const sw = ease(f, s(2, 0.3), 26);
  const SWX = (i: number) => 960 + (i - 1) * 174;
  const kA: Pt = hop([SWX(0), EY], [SWX(2), EY], sw, 160);
  const kB: Pt = hop([SWX(2), EY], [SWX(0), EY], sw, 100);
  return (
    <>
      <Stage>
        {rows.map((r, ri) => {
          const o = ease(f, s(0, r.t), 12);
          const x0 = r.cx - P;
          return (
            <g key={ri} opacity={o}>
              {r.pat.split('').map((c, i) => (
                <g key={i}>
                  <Seat x={x0 + i * P} y={245} k={k} />
                  {c !== '.' && <Person x={x0 + i * P} y={245} kind={c as 'A' | 'K'} k={k} />}
                </g>
              ))}
              {r.link.map(([a, b], li) => (
                <Link key={li} a={[x0 + a * P + 34, 218]} b={[x0 + b * P - 34, 218]} p={ease(f, s(0, r.t + 0.1 + li * 0.04), 10)} w={9} bend={-24} />
              ))}
              <Lbl p={[r.cx, 335]} text={r.label} size={44} color={GREEN} />
            </g>
          );
        })}
        {/* L2: kid in the end seat */}
        <g opacity={fadeL1 * ease(f, s(1, 0.04), 10)}>
          <rect x={ex(0) - 68 - 30} y={EY - 68} width={28} height={136} rx={6} fill="#d7dbe0" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={ex(0) - 68 - 28} y1={EY - 62 + i * 36} x2={ex(0) - 68 - 4} y2={EY - 38 + i * 36} stroke="#9aa1ab" strokeWidth={4} />
          ))}
          {[0, 1, 2].map((i) => (
            <Seat key={i} x={ex(i)} y={EY} k={k1} />
          ))}
          <Person x={ex(0)} y={EY} kind="K" k={k1} s={pop(f, s(1, 0.12))} />
          <Person x={ex(1)} y={EY} kind="A" k={k1} s={pop(f, s(1, 0.5))} />
          <Link a={[ex(0) + 46, EY - 24]} b={[ex(1) - 46, EY - 24]} p={ease(f, s(1, 0.55), 10)} w={11} bend={-28} />
        </g>
        {/* L3: swapping two kids */}
        <g opacity={ease(f, s(2, 0), 10)}>
          {[0, 1, 2].map((i) => (
            <Seat key={i} x={SWX(i)} y={EY} k={1} />
          ))}
          <Person x={SWX(1)} y={EY} kind="A" k={1} />
          <Person x={kA[0]} y={kA[1]} kind="K" k={1} hair="#3a2410" />
          <Person x={kB[0]} y={kB[1]} kind="K" k={1} hair="#f4c542" />
        </g>
      </Stage>
      <TextRow x={900} y={490} start={s(1, 0.66)} size={50} end={s(2, 0)} color={VIO}>
        end seat: 1 neighbour
      </TextRow>
      <TextRow x={1300} y={490} start={s(2, 0.62)} size={52} color={OK}>
        a new way!
      </TextRow>
      <Chip x={960} y={648} cx start={s(2, 0.7)} color={OK} size={52}>
        Count every way
      </Chip>
      <ChoiceRow x={560} y={748} start={() => 0} size={46} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; lines: React.ReactNode[]; head: string }> = ({ scene, lines, head }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 170, width: 980, background: C.card, borderRadius: 32, padding: '30px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 44, fontWeight: 700, marginBottom: 14 }}>{head}</div>
        {lines.map((l, i) => (
          <div key={i} style={{ marginBottom: 8, fontSize: 50, fontWeight: 900 }}>{l}</div>
        ))}
      </div>
      <Countdown scene={scene} seconds={5} x={1440} y={480} tick={TICK} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="Seats in a row" lines={['3 adults, 3 children, 6 seats', 'Each child next to an adult']} />
    <ChoiceRow x={100} y={560} start={() => 10} size={46} />
    <Stage>
      <Row6 x0={160} y={720} k={0.5} pat="......" />
    </Stage>
  </>
);

// ---------- the gaps diagram (diagram coordinates: x 60..1700, y 300..640) ----------
const GA = [410, 870, 1330]; // adult x
const GS = [180, 640, 1100, 1560]; // slot centres
const GW = [180, 260, 260, 180]; // slot widths
const GCAP = ['≤ 1', '≤ 2', '≤ 2', '≤ 1'];
const GLAB = ['end', 'middle', 'middle', 'end'];

const Gaps: React.FC<{ k: number; cx: number; top: number; adultT?: number[]; slotT?: number[]; labT?: number; capT?: number[]; labels?: boolean; capSize?: number; children?: React.ReactNode }> = ({
  k, cx, top, adultT = [-99, -99, -99], slotT = [-99, -99, -99, -99], labT = -99, capT = [Infinity, Infinity, Infinity, Infinity], labels = true, capSize = 56, children,
}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${cx - 880 * k} ${top - 300 * k}) scale(${k})`}>
      <rect x={60} y={300} width={18} height={200} rx={6} fill="#d7dbe0" />
      <rect x={1676} y={300} width={18} height={200} rx={6} fill="#d7dbe0" />
      {GS.map((x, i) => {
        const o = ease(f, slotT[i], 12);
        return o <= 0 ? null : (
          <g key={i} opacity={o}>
            <rect x={x - GW[i] / 2} y={305} width={GW[i]} height={190} rx={26} fill="#eef0f5" stroke={GREY} strokeWidth={5} strokeDasharray="14 10" />
            {labels && <Lbl p={[x, 535]} text={GLAB[i]} size={42} color={C.muted} weight={800} o={ease(f, labT, 10)} />}
          </g>
        );
      })}
      {GA.map((x, i) => (
        <Person key={i} x={x} y={400} kind="A" s={pop(f, adultT[i])} />
      ))}
      {GS.map((x, i) => {
        const p = pop(f, capT[i]);
        if (p <= 0) return null;
        const end = i === 0 || i === 3;
        return (
          <g key={i} transform={`translate(${x} ${labels ? 625 : 590}) scale(${p})`}>
            <rect x={-82} y={-40} width={164} height={80} rx={40} fill={C.card} stroke={end ? RED : GREEN} strokeWidth={7} />
            <Lbl p={[0, 2]} text={GCAP[i]} size={capSize} color={end ? RED : GREEN} />
          </g>
        );
      })}
      {children}
    </g>
  );
};

/** A kid token inside the gaps diagram (diagram coordinates). */
const GKid: React.FC<{ x: number; y: number; o?: number; ring?: boolean; flash?: boolean; k?: number }> = ({ x, y, o = 1, ring, flash, k = 0.75 }) => <Person x={x} y={y} kind="K" k={k} o={o} ring={ring} flash={flash} />;

const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E = s(2, 0);
  const gone = fadeTo(f, E, 0, 12);
  // L3: two kids in the left end slot
  const arrive = (t0: number, dur = 16) => ease(f, t0, dur);
  const a3 = arrive(s(3, 0.1));
  const leave3 = ease(f, s(3, 0.74), 14);
  const o3 = a3 * (1 - leave3);
  const y3 = lerp(150, 392, a3) - leave3 * 120;
  // L4: two kids in middle 1
  const a4 = arrive(s(4, 0.1));
  // L5: third kid joins
  const a5 = arrive(s(5, 0.08));
  const leave5 = ease(f, s(5, 0.62), 12); // third kid leaves
  const spread = a5 * (1 - leave5);
  const gone5 = ease(f, s(5, 0.78), 12);
  const mid = (j: number): number => 640 + (j === 0 ? -1 : 1) * lerp(62, 88, spread);
  return (
    <>
      <Chip x={960} y={150} cx start={s(0, 0.05)} color={VIO} size={52} end={E}>
        Step 1: the pattern. Step 2: the people.
      </Chip>
      <Stage>
        <g opacity={gone}>
          <PatChip pat="AKAKKA" x={678} y={300} k={1.5} o={ease(f, s(0, 0.45), 12)} />
          <Lbl p={[960, 430]} text="pattern = which seats are A and which are K" size={48} o={ease(f, s(1, 0.1), 12)} />
          <g opacity={ease(f, s(1, 0.55), 12)}>
            <rect x={1350} y={308} width={290} height={70} rx={35} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
            <Lbl p={[1495, 344]} text="people later" size={40} color={C.muted} weight={800} />
          </g>
        </g>
        <Gaps
          k={1}
          cx={960}
          top={340}
          adultT={[s(2, 0.12), s(2, 0.22), s(2, 0.32)]}
          slotT={[s(2, 0.45), s(2, 0.58), s(2, 0.7), s(2, 0.82)]}
          labT={s(2, 0.82)}
          capT={[s(3, 0.84), s(5, 0.86), s(5, 0.86), s(3, 0.84)]}
        >
          {/* L3 left end: two kids, the outer one is stuck */}
          {o3 > 0 && (
            <>
              <GKid x={138} y={y3} o={o3} ring={f >= s(3, 0.4) && leave3 === 0} />
              <GKid x={222} y={y3} o={o3} flash={f >= s(3, 0.42) && leave3 === 0} />
            </>
          )}
          {/* L4 / L5 middle 1 */}
          {a4 > 0 && gone5 < 1 && (
            <>
              <GKid x={mid(0)} y={lerp(150, 392, a4)} o={a4 * (1 - gone5)} />
              <GKid x={mid(1)} y={lerp(150, 392, a4)} o={a4 * (1 - gone5)} />
              {a5 > 0 && leave5 < 1 && <GKid x={640} y={lerp(150, 392, a5)} o={a5 * (1 - leave5)} ring={f >= s(5, 0.36)} />}
              <Link a={[mid(0) - 24, 380]} b={[GA[0] + 44, 380]} p={ease(f, s(4, 0.4), 10) * (1 - a5 * (1 - leave5))} w={11} bend={-14} />
              <Link a={[mid(1) + 24, 380]} b={[GA[1] - 44, 380]} p={ease(f, s(4, 0.45), 10) * (1 - a5 * (1 - leave5))} w={11} bend={-14} />
              <CK x={640} y={262} o={ease(f, s(4, 0.55), 8) * (1 - a5 * (1 - leave5))} />
            </>
          )}
        </Gaps>
      </Stage>
    </>
  );
};

// ---------- case lists (sol1-count, variant-answer) ----------
type Col = { h: string; cx: number; items: number[][]; badge: string; line: number; t0: number[]; tb: number };

const CaseCols: React.FC<{ cols: Col[]; scene: Scene; y0: number; pitch: number; hy: number; hs?: (c: Col) => number; hide?: number }> = ({ cols, scene, y0, pitch, hy, hide }) => {
  const f = useCurrentFrame();
  const fade = hide !== undefined ? fadeTo(f, hide, 0, 12) : 1;
  return (
    <g opacity={fade}>
      {cols.map((c, ci) => {
        const hOn = ease(f, at(scene, 0, 0.5 + ci * 0.1), 10);
        return (
          <g key={ci}>
            <Lbl p={[c.cx - 20, hy]} text={c.h} size={46} color={C.muted} weight={900} o={hOn} />
            <Badge x={c.cx + (c.badge.length > 2 ? 195 : 160)} y={hy} start={c.tb} text={c.badge} r={36} />
            {c.items.map((g, i) => {
              const o = ease(f, c.t0[i], 10);
              const y = y0 + i * pitch;
              return (
                <g key={i} transform={`translate(0 ${(1 - o) * 14})`}>
                  <Lbl p={[c.cx, y + 16]} text={tag(g)} size={44} color={C.ink} weight={800} o={o} />
                  <PatChip pat={fromGaps(g)} x={c.cx - 188 + (6 - fromGaps(g).length) * 32} y={y + 38} o={o} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const cols: Col[] = [
    { h: 'no ends', cx: 260, items: [[0, 2, 1, 0], [0, 1, 2, 0]], badge: '2', line: 1, t0: [s(1, 0.3), s(1, 0.55)], tb: s(1, 0.85) },
    { h: 'left end', cx: 700, items: [[1, 2, 0, 0], [1, 1, 1, 0], [1, 0, 2, 0]], badge: '3', line: 2, t0: [s(2, 0.45), s(2, 0.62), s(2, 0.78)], tb: s(2, 0.92) },
    { h: 'right end', cx: 1140, items: [[0, 2, 0, 1], [0, 1, 1, 1], [0, 0, 2, 1]], badge: '3', line: 3, t0: [s(3, 0.35), s(3, 0.55), s(3, 0.75)], tb: s(3, 0.9) },
    { h: 'both ends', cx: 1580, items: [[1, 1, 0, 1], [1, 0, 1, 1]], badge: '2', line: 4, t0: [s(4, 0.4), s(4, 0.7)], tb: s(4, 0.9) },
  ];
  return (
    <>
      <Stage>
        <Gaps k={0.6} cx={960} top={130} labels={false} capT={[-99, -99, -99, -99]} capSize={60} />
        {[0, 1, 2].map((i) => (
          <Person key={i} x={1580 + i * 80} y={220} kind="K" k={0.5} s={pop(f, s(0, 0.2 + i * 0.1))} />
        ))}
        <CaseCols cols={cols} scene={scene} y0={415} pitch={104} hy={375} />
      </Stage>
      <Eq
        x={430}
        y={745}
        size={62}
        parts={[
          { tex: '2', start: s(5, 0.05) },
          { tex: '+', start: s(5, 0.2) },
          { tex: '3', start: s(5, 0.2) },
          { tex: '+', start: s(5, 0.35) },
          { tex: '3', start: s(5, 0.35) },
          { tex: '+', start: s(5, 0.5) },
          { tex: '2', start: s(5, 0.5) },
          { tex: '= 10', start: s(5, 0.65), color: GREEN },
        ]}
      />
      <Chip x={1240} y={742} start={s(5, 0.78)} color={GREEN} size={46}>
        10 patterns
      </Chip>
    </>
  );
};

const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const PAT = 'KAKAKA';
  const hairsA = ['#7a4b1e', '#e8b53a', '#2d2d2d'];
  const aSeats = [1, 3, 5];
  const kSeats = [0, 2, 4];
  const aT = [s(1, 0.3), s(1, 0.55), s(1, 0.8)];
  const kT = [s(2, 0.25), s(2, 0.5), s(2, 0.75)];
  const hairsK = ['#7a4b1e', '#e8b53a', '#2d2d2d'];
  const sy = 335;
  const labs = ['3 ways', '2 ways', '1 way'];
  const eqLine = (tt: number[]) => [
    { tex: '3', start: tt[0] },
    { tex: '\\times', start: tt[1] },
    { tex: '2', start: tt[1] },
    { tex: '\\times', start: tt[2] },
    { tex: '1', start: tt[2] },
    { tex: '= 6', start: tt[2] + 8 },
  ];
  return (
    <>
      <Stage>
        {PAT.split('').map((c, i) => (
          <g key={i}>
            <Seat x={SC(i)} y={sy} k={1} />
            <Person x={SC(i)} y={sy} kind={c as 'A' | 'K'} ghost o={ease(f, s(0, 0.1), 14) * (1 - 0)} />
          </g>
        ))}
        {aSeats.map((si, j) => (
          <g key={`a${j}`}>
            <Person x={SC(si)} y={sy} kind="A" s={pop(f, aT[j])} hair={hairsA[j]} />
            <Lbl p={[SC(si), 450]} text={labs[j]} size={40} color={GREEN} o={ease(f, aT[j], 8)} />
          </g>
        ))}
        {kSeats.map((si, j) => (
          <g key={`k${j}`}>
            <Person x={SC(si)} y={sy} kind="K" s={pop(f, kT[j])} hair={hairsK[j]} />
            <Lbl p={[SC(si), 450]} text={labs[j]} size={40} color={VIO} o={ease(f, kT[j], 8)} />
          </g>
        ))}
      </Stage>
      <TextRow x={140} y={520} start={s(1, 0.1)} size={46} color={GREEN}>
        adults
      </TextRow>
      <Eq x={330} y={510} parts={eqLine(aT)} size={60} />
      <TextRow x={1010} y={520} start={s(2, 0.1)} size={46} color={VIO}>
        kids
      </TextRow>
      <Eq x={1160} y={510} parts={eqLine(kT)} size={60} />
      <Eq x={560} y={625} size={62} parts={[{ tex: '6 \\times 6 = 36', start: s(3, 0.3) }]} />
      <TextRow x={1060} y={632} start={s(3, 0.5)} size={46} color={C.muted}>
        ways per pattern
      </TextRow>
      <Eq
        x={500}
        y={740}
        size={66}
        parts={[
          { tex: '10 \\times 36 =', start: s(4, 0.1) },
          { tex: '360', start: s(4, 0.74), color: OK },
        ]}
      />
      <Chip x={1180} y={737} start={s(4, 0.82)} color={OK} size={50}>
        Choice C
      </Chip>
      <Chime at={s(4, 1) - 4} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.6;
  const x0 = 170;
  const G1 = ['KKKAAA', 'KKAKAA', 'KKAAKA', 'KKAAAK'];
  const G2 = ['AAAKKK', 'AAKAKK', 'AKAAKK', 'KAAAKK'];
  const G3 = ['AKKKAA', 'AAKKKA'];
  const cols = [
    { cx: 900, items: G1, t: [0.2, 0.4, 0.6, 0.8], line: 5, badge: '4', hi: 2 },
    { cx: 1290, items: G2, t: [0.15, 0.35, 0.55, 0.75], line: 6, badge: '4', hi: -1 },
    { cx: 1680, items: G3, t: [0.3, 0.65], line: 7, badge: '2', hi: -1 },
  ];
  // the third kid of group 1 steps through seats 3..6 (caption of the list)
  const L = s(8, 0);
  const gone8 = fadeTo(f, s(5, 0), 0, 10);
  const gone9 = fadeTo(f, s(9, 0), 0, 10);
  const fracEnd = s(3, 0);
  return (
    <>
      {/* header: good = all - broken */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 118, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900 }}>
        {[
          { t: 'all patterns', c: VIO, s: s(0, 0.2) },
          { t: '−', c: C.ink, s: s(0, 0.45), plain: true },
          { t: 'broken', c: RED, s: s(0, 0.55) },
          { t: '=', c: C.ink, s: s(0, 0.7), plain: true },
          { t: 'good', c: OK, s: s(0, 0.8) },
        ].map((b, i) => (
          <div key={i} style={{ ...fadeUp(f, b.s, 10), ...(b.plain ? {} : { border: `5px solid ${b.c}`, color: b.c, background: C.card, borderRadius: 22, padding: '4px 28px' }) }}>
            {b.t}
          </div>
        ))}
      </div>
      <TextRow x={640} y={204} start={s(2, 0.55)} size={56} color={VIO}>
        20
      </TextRow>
      {/* L1-L2 the count of all patterns */}
      <TexRow x={300} y={270} tex={'\\dfrac{6 \\times 5 \\times 4}{3 \\times 2 \\times 1}'} start={s(1, 0.5)} size={68} end={fracEnd} />
      <TextRow x={900} y={320} start={s(1, 0.7)} size={44} color={C.muted} w={700} end={fracEnd}>
        pick seats for the kids, order doesn't matter
      </TextRow>
      <TexRow x={300} y={500} tex={'= \\dfrac{120}{6} = 20'} start={s(2, 0.3)} size={68} end={fracEnd} />
      <Chip x={900} y={530} start={s(2, 0.55)} color={VIO} size={50} end={fracEnd}>
        20 patterns
      </Chip>
      <Stage>
        {/* types of broken patterns */}
        <g opacity={gone8}>
          <Lbl p={[120, 345]} text="Type 1: an end kid" size={40} color={RED} anchor="start" o={ease(f, s(3, 0.15), 10)} />
          <Row6 x0={x0} y={425} k={k} pat="KK...." nums ring={[0]} o={ease(f, s(3, 0.15), 10)} />
          <Lbl p={[120, 555]} text="Type 2: a middle kid" size={40} color={RED} anchor="start" o={ease(f, s(4, 0.15), 10)} />
          <Row6 x0={x0} y={640} k={k} pat=".KKK.." nums ring={[2]} o={ease(f, s(4, 0.15), 10)} />
        </g>
        {/* groups */}
        {cols.map((c, ci) => (
          <g key={ci} opacity={gone9}>
            {c.items.map((p, i) => {
              const o = ease(f, s(c.line, c.t[i]), 10);
              return <PatChip key={i} pat={p} x={c.cx - 177} y={320 + i * 76} k={0.94} o={o} hi={ci === 0 ? i + 2 : undefined} />;
            })}
            <Badge x={c.cx} y={650} start={s(c.line, 0.92)} text={c.badge} color={RED} r={32} />
          </g>
        ))}
        {/* overlap check */}
        <g opacity={ease(f, s(8, 0.1), 10) * gone9}>
          <PatChip pat="KKAAKK" x={120} y={380} k={1.1} cross />
          <Lbl p={[120, 505]} text="needs 4 kids" size={46} color={RED} anchor="start" />
        </g>
        <Lbl p={[120, 555]} text="we only have 3" size={46} color={C.ink} anchor="start" o={ease(f, s(8, 0.55), 10) * gone9} />
      </Stage>
      {/* L9: the subtraction */}
      <TexRow x={110} y={330} tex={'20 - 10 = 10'} start={s(9, 0.1)} size={66} />
      <Eq
        x={110}
        y={440}
        size={66}
        parts={[
          { tex: '10 \\times 36 =', start: s(9, 0.5) },
          { tex: '360', start: s(9, 0.78), color: OK },
        ]}
      />
      <Chime at={s(9, 1) - 4} />
      <Chip x={960} y={725} cx start={s(10, 0.35)} color={OK} size={44} pad={26}>
        Few broken cases, easy to name → count the complement
      </Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E2 = s(2, 0);
  const E5 = s(5, 0);
  const E7 = s(7, 0);
  const g1 = fadeTo(f, E2, 0, 10);
  const g2 = fadeTo(f, E5, 0, 10);
  const stack = ['KAKAKA', ...GOOD6.filter((p) => p !== 'KAKAKA')];
  const blocks = ['KKKAAA', 'AKKKAA', 'AAKKKA', 'AAAKKK'];
  // shuffle demo (E)
  const SL = [[0, 1, 2, 3, 4, 5], [1, 3, 5, 0, 2, 4], [4, 0, 3, 5, 1, 2], [2, 5, 0, 4, 3, 1]];
  const tt = [s(7, 0.3), s(7, 0.44), s(7, 0.58)];
  const slotOf = (id: number) => {
    let p = SL[0][id];
    for (let j = 0; j < 3; j++) p = lerp(p, SL[j + 1][id], ease(f, tt[j], 14));
    return p;
  };
  const sx0 = 600;
  return (
    <>
      <ChoiceRow x={560} y={118} start={() => 0} size={50} wrong pulse={(i) => [s(0, 0.1), s(2, 0.1), -999, s(5, 0.1), s(7, 0.1)][i]} />
      <Stage>
        {/* A: one pattern, then all ten */}
        <g opacity={g1}>
          {stack.map((p, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const o = i === 0 ? ease(f, s(0, 0.2), 10) : ease(f, s(1, 0.05 + 0.055 * i), 10);
            return <PatChip key={p} pat={p} x={200 + col * 440} y={300 + row * 72} o={o} />;
          })}
          <Lbl p={[640, 328]} text="× 36" size={52} color={VIO} anchor="start" o={ease(f, s(0, 0.4), 10) * fadeTo(f, s(1, 0.1), 0, 8)} />
        </g>
        {/* B: all four blocks of three kids */}
        <g opacity={g2}>
          {blocks.map((p, i) => (
            <PatChip key={p} pat={p} x={200} y={300 + i * 84} o={ease(f, s(2, 0.3 + 0.12 * i), 10)} rings={i === 0 || i === 3 ? [{ i: 0, c: GOLD }].slice(0, 0) : []} />
          ))}
          <XS x={1010} y={352} o={ease(f, s(3, 0.35), 8)} s={22} />
          <CK x={1010} y={462} o={ease(f, s(3, 0.65), 8)} s={26} />
        </g>
        {/* D: the end kids are checked, the middle one is not */}
        <g opacity={ease(f, E5 + 4, 12) * fadeTo(f, E7, 0, 10)}>
          <PatChip pat="AKKKAA" x={300} y={330} k={1.4} rings={[{ i: 1, c: OK }, { i: 3, c: OK }, { i: 2, c: GOLD, dash: true }]} />
          <Lbl p={[300, 470]} text="only the end kids get checked" size={44} color={C.muted} anchor="start" o={ease(f, s(5, 0.55), 10)} />
        </g>
        {/* E: any order at all */}
        <g opacity={ease(f, E7, 12)}>
          {[0, 1, 2, 3, 4, 5].map((id) => (
            <Person key={id} x={sx0 + slotOf(id) * 130} y={400} kind={id < 3 ? 'A' : 'K'} k={0.8} />
          ))}
        </g>
      </Stage>
      {/* B text */}
      <TextRow x={600} y={290} start={s(3, 0.15)} size={38} color={GOLD} end={E5}>already in group 1</TextRow>
      <TextRow x={600} y={546} start={s(3, 0.2)} size={38} color={GOLD} end={E5}>already in group 2</TextRow>
      <TexRow x={1090} y={320} tex={'4 + 4 + 4 = 12'} start={s(3, 0.35)} size={60} color={RED} end={E5} />
      <TexRow x={1090} y={430} tex={'4 + 4 + 2 = 10'} start={s(3, 0.65)} size={60} color={OK} end={E5} />
      <TexRow x={1090} y={560} tex={'20 - 12 = 8'} start={s(4, 0.15)} size={60} end={E5} />
      <Eq x={1090} y={670} size={60} parts={[{ tex: '8 \\times 36 =', start: s(4, 0.5) }, { tex: '288', start: s(4, 0.7), color: RED }]} end={E5} />
      {/* A text */}
      <Eq x={1130} y={400} size={74} parts={[{ tex: '10 \\times 36', start: s(1, 0.55) }]} end={E2} />
      {/* D text */}
      <TexRow x={1000} y={330} tex={'20 - 8 = 12'} start={s(6, 0.15)} size={60} end={E7} />
      <Eq x={1000} y={440} size={60} parts={[{ tex: '12 \\times 36 =', start: s(6, 0.5) }, { tex: '432', start: s(6, 0.7), color: RED }]} end={E7} />
      {/* E text */}
      <Chip x={1400} y={330} start={s(7, 0.5)} color={RED} size={46}>
        no rule
      </Chip>
      <TexRow x={380} y={540} tex={'6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 720'} start={s(7, 0.62)} size={62} />
      <Chip x={960} y={700} cx start={s(8, 0.3)} color={OK} size={46} pad={26}>
        1. pattern → 2. check the rule → 3. fill the people
      </Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const k = 0.8;
  return (
    <>
      <QCard y={150} start={0}>
        <Mark on={s(0, 0.15)}>3 adults</Mark> and <Mark on={s(0, 0.55)}>4 children</Mark> sit in a row of <Mark on={s(0, 0.85)}>7 seats</Mark>. Every child must sit next to at least one adult. How many ways can they sit?
      </QCard>
      <Stage>
        <Row6 x0={960 - 3 * 174 * k} y={560} k={k} pat="......." o={ease(f, 10, 12)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Pause scene={scene} head="The variant" lines={['3 adults, 4 children, 7 seats', 'Each child next to an adult']} />
    <Stage>
      <Row6 x0={150} y={620} k={0.55} pat="......." />
    </Stage>
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const E5 = s(5, 0);
  const cols: Col[] = [
    { h: 'no ends', cx: 330, items: [[0, 2, 2, 0]], badge: '1', line: 1, t0: [s(1, 0.4)], tb: s(1, 0.8) },
    { h: 'one end', cx: 960, items: [[1, 1, 2, 0], [1, 2, 1, 0], [0, 1, 2, 1], [0, 2, 1, 1]], badge: '2+2=4', line: 2, t0: [s(2, 0.4), s(2, 0.55), s(2, 0.7), s(2, 0.82)], tb: s(2, 0.92) },
    { h: 'both ends', cx: 1590, items: [[1, 0, 2, 1], [1, 1, 1, 1], [1, 2, 0, 1]], badge: '3', line: 3, t0: [s(3, 0.35), s(3, 0.55), s(3, 0.75)], tb: s(3, 0.92) },
  ];
  return (
    <>
      <Stage>
        <Gaps k={0.6} cx={960} top={130} labels={false} capSize={60} adultT={[s(0, 0.05), s(0, 0.12), s(0, 0.19)]} slotT={[s(0, 0.25), s(0, 0.3), s(0, 0.35), s(0, 0.4)]} capT={[s(0, 0.55), s(0, 0.6), s(0, 0.65), s(0, 0.7)]} />
        {[0, 1, 2, 3].map((i) => (
          <Person key={i} x={1500 + i * 80} y={220} kind="K" k={0.5} s={pop(f, s(0, 0.75 + i * 0.05))} />
        ))}
        <CaseCols cols={cols} scene={scene} y0={415} pitch={102} hy={375} hide={E5} />
      </Stage>
      <Eq x={90} y={640} size={62} parts={[{ tex: '1 + 4 + 3 = 8', start: s(4, 0.3), color: GREEN }]} end={E5} />
      <Chip x={110} y={730} start={s(4, 0.55)} color={GREEN} size={46} end={E5}>
        8 patterns
      </Chip>
      <Chip x={120} y={330} start={E5 + 6} color={GREEN} size={48}>
        8 patterns
      </Chip>
      <TextRow x={150} y={440} start={s(5, 0.2)} size={46} color={GREEN}>
        adults
      </TextRow>
      <TexRow x={380} y={430} tex={'3 \\times 2 \\times 1 = 6'} start={s(5, 0.25)} size={60} />
      <TextRow x={150} y={540} start={s(5, 0.5)} size={46} color={VIO}>
        kids
      </TextRow>
      <TexRow x={380} y={530} tex={'4 \\times 3 \\times 2 \\times 1 = 24'} start={s(5, 0.55)} size={60} />
      <Eq
        x={380}
        y={650}
        size={66}
        parts={[
          { tex: '8 \\times 6 \\times 24', start: s(6, 0.1) },
          { tex: '= 8 \\times 144', start: s(6, 0.4) },
          { tex: '= 1{,}152', start: s(6, 0.76), color: OK },
        ]}
      />
      <Chime at={s(6, 1) - 4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { text: 'Plan the pattern of seats first.', color: GREEN },
    { text: 'Check the rule on the pattern, then multiply by the ways to fill it.', color: VIO },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 100, top: 210 + i * 270, width: 1060, background: C.card, borderRadius: 28, padding: '34px 44px', borderLeft: `14px solid ${r.color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, color: r.color, lineHeight: 1.25, ...fadeUp(f, at(scene, i, 0.15)) }}>
          {r.text}
        </div>
      ))}
      <Stage>
        <PatChip pat="KAKKAA" x={1330} y={270} k={1} o={ease(f, at(scene, 0, 0.5), 12)} />
      </Stage>
      <TexRow x={1290} y={520} tex={'\\text{patterns} \\times \\text{fills}'} start={at(scene, 1, 0.5)} size={52} />
      <SignOff start={at(scene, 2, 0.1)} text="Save me a seat!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-gaps': SolGaps,
  'sol1-count': SolCount,
  'sol1-fill': SolFill,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the rule, not the count. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Every kid', 'by an', <span key="a" style={{ color: VIO }}>adult?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Row6 x0={80} y={450} k={0.64} gap={162} pat="AKKAKA" />
      {[[0, 1], [2, 3], [3, 4], [4, 5]].map(([a, b], i) => (
        <Link key={i} a={[80 + a * 104 + 33, 428]} b={[80 + b * 104 - 33, 428]} p={1} w={10} bend={-24} />
      ))}
      <Person x={104} y={210} kind="K" k={0.85} o={0.9} ring />
    </svg>
  </ThumbFrame>
);

export type { Scene };
