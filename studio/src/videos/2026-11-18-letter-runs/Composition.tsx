import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import {
  Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, LT, MarkIcon, SLUG, Say, Strike, TICK, Tag, VIO, win,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = ['18', '30', '34', '40', '55'];
const GREY = '#c4cad6';
const TINT = '#ede9ff';

// ---------- the first 21 letters, as tiles ----------
const STRIP: string[] = [];
const RUN_OF: number[] = [];
for (let r = 1; r <= 6; r++) for (let k = 0; k < r; k++) { STRIP.push('ABCDE'[(r - 1) % 5]); RUN_OF.push(r - 1); }
const RUN_FIRST = [0, 1, 3, 6, 10, 15];

type StripProps = { x0: number; y: number; size: number; runGap: number; show?: (i: number) => number; mode?: 'd'; glowA?: number; ringA?: string };
const stripX = (i: number, x0: number, size: number, runGap: number) => x0 + i * (size + 6) + RUN_OF[i] * runGap;
const stripW = (size: number, runGap: number) => 21 * (size + 6) - 6 + 5 * runGap;
const runCx = (r: number, x0: number, size: number, runGap: number) =>
  (stripX(RUN_FIRST[r], x0, size, runGap) + stripX(RUN_FIRST[r] + r, x0, size, runGap) + size) / 2;
const Strip: React.FC<StripProps> = ({ x0, y, size, runGap, show, mode, glowA = 0, ringA }) => (
  <>
    {STRIP.map((ch, i) => (
      <LT key={i} ch={ch} x={stripX(i, x0, size, runGap)} y={y} size={size} mode={mode} o={show ? show(i) : 1} glow={ch === 'A' ? glowA : 0} s={ch === 'A' ? 1 + 0.08 * glowA : 1} ring={ch === 'A' && mode !== 'd' ? ringA : undefined} />
    ))}
  </>
);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; mark?: number }> = ({ x, y, w, size, start, mark }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    Kai writes A once, then B twice, then C three times, then D four times, then E five times, then A six times, and so on, using A, B, C, D, E over and over. How many of the first{' '}
    {mark !== undefined ? <Mark on={mark}>200 letters</Mark> : <>200 letters</>} are A?
  </Card>
);

// ---------- number line: runs 1..21 as bars, to scale (used after the pause only) ----------
const NX = 120;
const NS = 7.27;
const X = (n: number) => NX + n * NS;
const BY = 200;
const BH = 60;
const rs = (n: number) => (n * (n - 1)) / 2;
const re = (n: number) => (n * (n + 1)) / 2;
const kindOf = (n: number) => 'ABCDE'[(n - 1) % 5];
const barCx = (n: number) => (X(rs(n)) + X(re(n))) / 2;

type BarCfg = { o?: number; fill?: string; border?: string; label?: string; dash?: boolean; lc?: string };
const NumLine: React.FC<{ cfg: (n: number) => BarCfg; max?: number }> = ({ cfg, max = 21 }) => (
  <>
    {Array.from({ length: max }, (_, k) => k + 1).map((n) => {
      const c = cfg(n);
      const o = c.o ?? 1;
      if (o < 0.01) return null;
      const k = kindOf(n);
      const fill = c.fill ?? (k === 'A' ? GRN : k === 'E' ? TINT : '#fff');
      const border = c.border ?? (k === 'A' ? GRN : k === 'E' ? VIO : GREY);
      const w = X(re(n)) - X(rs(n)) - 3;
      return (
        <div key={n} style={{ position: 'absolute', left: X(rs(n)) + 1.5, top: BY, width: w, height: BH, boxSizing: 'border-box', borderRadius: 10, background: fill, border: `4px ${c.dash ? 'dashed' : 'solid'} ${border}`, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: c.lc ?? '#fff', whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {c.label}
        </div>
      );
    })}
  </>
);

/** Label under (or above) the number line, centred on x. */
const NL: React.FC<{ x: number; text: string; start: number; end?: number; color?: string; up?: boolean; size?: number }> = ({ x, text, start, end, color = C.ink, up, size = 44 }) => (
  <Say x={x} y={up ? 142 : 272} center start={start} end={end} size={size} color={color}>{text}</Say>
);

const StopLine: React.FC<{ start: number; end?: number; label?: string; y1?: number; y2?: number; x?: number }> = ({ start, end, label, y1 = 172, y2 = 268, x = X(200) }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x - 3, top: y1, width: 0, height: y2 - y1, borderLeft: `7px dashed ${ERR}`, opacity: o }} />
      {label && <Tag x={x} y={y1 - 56} center start={start} end={end} color={ERR} size={36}>{label}</Tag>}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const size = 62, gap = 30, x0 = 176, y = 400;
  const t = (i: number) => Math.round(L * (0.12 + 0.62 * (i / 20)));
  return (
    <Bg>
      <Card x={130} y={230} w={1660} start={-10} style={{ height: 460, padding: 0, backgroundImage: 'repeating-linear-gradient(transparent 0 71px, #dbe4f5 71px 74px)', backgroundPosition: '0 30px' }}>
        <div style={{ position: 'absolute', left: 120, top: 0, bottom: 0, width: 4, background: 'rgba(239,67,67,0.35)' }} />
      </Card>
      {STRIP.map((ch, i) => {
        const o = ease(f, t(i), 8);
        return <LT key={i} ch={ch} x={stripX(i, x0, size, gap)} y={y + (1 - o) * -18} size={size} o={o} s={0.8 + 0.2 * o} />;
      })}
      {RUN_FIRST.map((first, r) => {
        const xa = stripX(first, x0, size, gap), xb = stripX(first + r, x0, size, gap) + size;
        const p = ease(f, t(first + r) + 2, 10);
        return <div key={r} style={{ position: 'absolute', left: xa, top: y + size + 12 + r * 10, width: (xb - xa) * p, height: 7, borderRadius: 4, background: r % 5 === 0 ? GRN : VIO, opacity: 0.75 }} />;
      })}
      <Say x={stripX(20, x0, size, gap) + size + 16} y={y + 6} start={t(20) + 4} size={64} color={C.muted}>…</Say>
      <StopLine start={t(20) + 10} label="letter 200" x={stripX(20, x0, size, gap) + size + 70} y1={330} y2={560} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const size = 64, gap = 28, x0 = 129, y = 405;
  const glow = ease(f, at(scene, 1, 0.25), 8) * (1 - ease(f, at(scene, 1, 0.85), 12));
  return (
    <Bg>
      <QCard x={120} y={140} w={1680} size={40} start={0} mark={at(scene, 2, 0.04)} />
      <Strip x0={x0} y={y} size={size} runGap={gap} glowA={glow} />
      <Say x={stripX(20, x0, size, gap) + size + 14} y={y + 4} start={0} size={56} color={C.muted}>…</Say>
      {[0, 1, 2, 3, 4].map((r) => (
        <Say key={r} x={runCx(r, x0, size, gap)} y={y + size + 12} center start={scene.lines[0].from + [46, 96, 143, 182, 244][r]} end={at(scene, 1, 0.3)} size={48} color={C.muted}>{r + 1}</Say>
      ))}
      <Say x={runCx(5, x0, size, gap)} y={y + size + 12} center start={scene.lines[1].from + 72} size={48} color={GRN}>6</Say>
      <ChoiceRow x={330} y={640} items={CH} size={56} start={() => 4} pulse={(i) => at(scene, 2, 0.45 + 0.1 * i)} />
    </Bg>
  );
};

// ---------- asked ----------
const BLOCKS = [210, 130, 260, 150, 240, 190];
const BCOL = ['#e6eaf3', '#eef0f7', '#e2e7f1', '#edf0f6', '#e4e8f2', '#eceff6'];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const size = 64, gap = 28, x0 = 129, y = 330;
  const t1 = at(scene, 1, 0.1), t2 = at(scene, 2, 0), t3 = at(scene, 3, 0);
  const ringO = ease(f, at(scene, 1, 0.35), 12) * (1 - ease(f, t2 - 2, 10));
  const cx = 960, cy = 650, R = 105;
  const ang = (k: number) => (-90 + 72 * k) * (Math.PI / 180);
  let bx = 150;
  const band = BLOCKS.map((w) => { const x = bx; bx += w + 6; return x; });
  const stopX = band[5] + 120;
  const pulse = ease(f, t3 + 6, 8) * (1 - ease(f, t3 + 60, 20));
  return (
    <Bg>
      <ChoiceRow x={470} y={150} items={CH} size={40} start={() => -10} />
      <Strip x0={x0} y={y} size={size} runGap={gap} glowA={pulse} />
      <Say x={stripX(20, x0, size, gap) + size + 14} y={y + 4} start={-10} size={56} color={C.muted}>…</Say>
      {[0, 1, 2, 3, 4].map((r) => (
        <Tag key={r} x={(stripX(RUN_FIRST[r + 1] - 1, x0, size, gap) + size + stripX(RUN_FIRST[r + 1], x0, size, gap)) / 2} y={y - 76} center color={VIO} size={36} start={at(scene, 1, 0.5 + 0.09 * r)} end={t2}>+1</Tag>
      ))}
      <div style={{ position: 'absolute', left: cx - 160, top: cy - 160, opacity: ringO }}>
        <svg width={320} height={320} viewBox="-160 -160 320 320">
          <circle r={R} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="14 12" />
          <path d={`M ${R * Math.cos(ang(4.75))} ${R * Math.sin(ang(4.75))} L ${R * Math.cos(ang(4.75)) + 26} ${R * Math.sin(ang(4.75)) + 8} L ${R * Math.cos(ang(4.75)) + 4} ${R * Math.sin(ang(4.75)) + 34} Z`} fill={GREY} />
        </svg>
      </div>
      {['A', 'B', 'C', 'D', 'E'].map((ch, k) => <LT key={k} ch={ch} x={cx + R * Math.cos(ang(k)) - 36} y={cy + R * Math.sin(ang(k)) - 36} size={72} o={ringO} />)}
      {/* schematic long strip, not to scale */}
      <div style={{ opacity: ease(f, t2 - 4, 12) }}>
        {band.map((x, k) => <div key={k} style={{ position: 'absolute', left: x, top: 520, width: BLOCKS[k], height: 70, borderRadius: 14, background: BCOL[k], opacity: 1 - 0.1 * k }} />)}
        <Say x={band[5] + BLOCKS[5] + 22} y={520} start={t2} size={64} color={C.muted}>…</Say>
      </div>
      <StopLine start={at(scene, 2, 0.55)} label="STOP 200" x={stopX} y1={480} y2={608} />
      <Tag x={960} y={720} center start={at(scene, 3, 0.1)} size={44}>count the A&apos;s up to letter 200</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={170} w={1180} size={38} start={0} />
    <ChoiceRow x={130} y={520} items={CH} size={44} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1: running total ----------
const SIDE = 120;
const S1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t4 = L(4), t7 = L(7), t8 = L(8), t9 = L(9), t10 = L(10);
  const AR = [1, 6, 11, 16, 21];
  const totalAt = [53, 92, 129, 164, 200].map((o) => scene.lines[2].from + o);
  const appear = (n: number) => {
    if (n === 1) return L(1, 0.12);
    if (n === 2) return L(1, 0.42);
    if (n === 20) return L(1, 0.78);
    if (n <= 5) return totalAt[n - 1] - 4;
    return L(3, 0.05 + 0.012 * n);
  };
  const cfg = (n: number): BarCfg => {
    const a = appear(n);
    const o0 = ease(f, a, 8);
    const isA = n % 5 === 1, isE = n % 5 === 0;
    let o = o0;
    if (f >= L(3) && f < t8) o = o0 * (isA ? 1 : 0.4);
    if (f >= t4 && f < t8) o = o0 * (isA ? 0.9 : 0.4);
    let c: BarCfg = { o };
    if (f >= t8 && f < t9) c = { o: o0 * (isE ? 1 : 0.35), fill: isE ? '#d9d0ff' : undefined };
    if (f >= t9) {
      c = { o: o0 * (isA ? 1 : 0.3) };
      if (n === 21) c = { o: o0 * 0.45, fill: '#e2e5ee', border: GREY };
    }
    if (n === 20 && f >= L(7, 0.1) && f < t8) c = { ...c, o: o0, border: VIO };
    return c;
  };
  const markA = (n: number) => AR.indexOf(n);
  // table rows
  const rows1: [string, string, number][] = [['run 1', '1', 0.12], ['run 2', '2', 0.42], ['run 20', '20', 0.78]];
  const tot = ['1', '3', '6', '10', '15'];
  const pairX = (i: number) => 150 + i * 62;
  const PY = 700;
  const pairs = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  return (
    <Bg>
      <NumLine cfg={cfg} />
      {/* L0 */}
      <Tag x={SIDE} y={400} start={L(0, 0.35)} end={L(1, 0)} size={48}>running total</Tag>
      {/* L1 table */}
      <Say x={SIDE} y={340} start={L(1, 0.05)} end={L(2, 0)} size={38} color={C.muted}>run</Say>
      <Say x={400} y={340} start={L(1, 0.05)} end={L(2, 0)} size={38} color={C.muted}>letters</Say>
      {rows1.map(([a, b, t], k) => (
        <div key={k}>
          <Say x={SIDE} y={410 + k * 90 + (k === 2 ? 70 : 0)} start={L(1, t)} end={L(2, 0)} size={54}>{a}</Say>
          <Say x={400} y={410 + k * 90 + (k === 2 ? 70 : 0)} start={L(1, t)} end={L(2, 0)} size={54} color={GRN}>{b}</Say>
        </div>
      ))}
      <Say x={SIDE + 40} y={560} start={L(1, 0.6)} end={L(2, 0)} size={54} color={C.muted}>…</Say>
      {/* L2 totals */}
      <Say x={SIDE} y={340} start={L(2, 0.05)} end={L(3, 0)} size={38} color={C.muted}>after run</Say>
      <Say x={400} y={340} start={L(2, 0.05)} end={L(3, 0)} size={38} color={C.muted}>total</Say>
      {tot.map((v, k) => (
        <div key={k}>
          <Say x={SIDE} y={390 + k * 80} start={totalAt[k] - 4} end={L(3, 0)} size={52} color={C.muted}>{k + 1}</Say>
          <Say x={400} y={390 + k * 80} start={totalAt[k]} end={L(3, 0)} size={56} color={VIO}>{v}</Say>
        </div>
      ))}
      {/* L3 ring + A labels */}
      <div style={{ position: 'absolute', left: SIDE, top: 420, display: 'flex', gap: 14, opacity: win(f, L(3, 0.12), t4) }}>
        {['A', 'B', 'C', 'D', 'E'].map((ch) => <LT key={ch} inline ch={ch} size={84} />)}
        <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, alignSelf: 'center', paddingLeft: 10 }}>↻</div>
      </div>
      <Tag x={SIDE} y={560} start={L(3, 0.2)} end={t4} size={46}>5 letters</Tag>
      {AR.map((n) => <NL key={n} x={barCx(n)} text={String(n)} start={L(3, 0.55 + 0.07 * markA(n))} end={t4} color={GRN} />)}
      {/* L4 */}
      <Tag x={SIDE} y={400} start={L(4, 0.05)} end={t7} size={46}>where does letter 200 land?</Tag>
      <Eq x={SIDE} y={490} size={64} start={L(4, 0.55)} end={t7} tex="1+2+3+\dots+19" />
      {/* L5 pairing */}
      <svg width={1340} height={200} style={{ position: 'absolute', left: 0, top: 560, opacity: win(f, L(5, 0.05), t7) }}>
        {pairs.map((i) => {
          const x1 = pairX(i) + 17, x2 = pairX(18 - i) + 17, h = 92 - i * 10;
          const op = ease(f, L(5, 0.22 + 0.04 * i), 8);
          return <path key={i} d={`M ${x1} 140 Q ${(x1 + x2) / 2} ${140 - 2 * h} ${x2} 140`} fill="none" stroke={VIO} strokeWidth={5} opacity={0.8 * op} />;
        })}
        {Array.from({ length: 19 }, (_, i) => <circle key={i} cx={pairX(i) + 17} cy={158} r={17} fill={i === 9 ? '#f59f0a' : i < 9 ? VIO : '#a99bff'} />)}
      </svg>
      {[[0, '1'], [1, '2'], [17, '18'], [18, '19'], [9, '10']].map(([i, s]) => (
        <Say key={String(s)} x={pairX(i as number) + 17} y={PY + 40} center start={L(5, 0.1)} end={t7} size={46} color={C.muted}>{s}</Say>
      ))}
      <Eq x={1350} y={610} size={60} start={L(5, 0.62)} end={t7} tex="9 \times 20 + 10" />
      {/* L6 */}
      <EqRev x={1350} y={690} size={60} start={L(6, 0.04)} revAt={L(6, 0.22)} end={t7} pre="=" post="190" />
      <Eq x={1350} y={770} size={60} start={L(6, 0.4)} end={t7} tex="190 + 20 = 210" />
      <NL x={X(190)} text="190" start={L(6, 0.25)} end={t7} />
      <NL x={X(210)} text="210" start={L(6, 0.75)} end={t7} />
      {/* L7 */}
      <StopLine start={L(7, 0.35)} label="STOP 200" />
      <NL x={barCx(20)} text="191 – 210" start={L(7, 0.55)} end={t8} />
      <Tag x={SIDE} y={430} start={L(7, 0.3)} end={t8} size={46}>letter 200 is inside run 20</Tag>
      {/* L8 */}
      {[5, 10, 15, 20].map((n, k) => <NL key={n} x={barCx(n)} text={String(n)} start={L(8, 0.05 + 0.1 * k)} end={t9} color={VIO} />)}
      <Card x={SIDE} y={430} w={760} start={L(8, 0.55)} end={t9} color={VIO} style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '12px 28px' }}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>letter 200 is an</span>
        <LT inline ch="E" size={80} />
      </Card>
      {/* L9 */}
      {[1, 6, 11, 16].map((n, k) => (
        <div key={n}>
          <NL x={barCx(n)} text={String(n)} start={L(9, 0.12 + 0.12 * k)} color={GRN} />
          <MarkIcon ok size={44} x={barCx(n) - 22} y={150} start={L(9, 0.14 + 0.12 * k)} />
        </div>
      ))}
      <NL x={barCx(21)} text="21" start={L(9, 0.62)} color={ERR} />
      <MarkIcon ok={false} size={44} x={barCx(21) - 22} y={150} start={L(9, 0.64)} />
      <Tag x={SIDE} y={430} start={L(9, 0.62)} end={t10} color={ERR} size={46}>run 21 starts too late</Tag>
      {/* L10 */}
      <EqRev x={SIDE} y={600} size={76} start={L(10, 0.04)} revAt={scene.lines[10].from + 172} pre="1 + 6 + 11 + 16 =" post="34" postColor={C.green} />
      <Confetti x={1450} y={640} start={scene.lines[10].from + 174} seed={5} />
      <Badge x={1450} y={640} start={scene.lines[10].from + 174} text="C · 34" />
      <Chime at={scene.lines[10].from + 232} />
    </Bg>
  );
};

// ---------- sol2: rounds ----------
const RX0 = 290, RS = 8, RG = 10, RY = (r: number) => 250 + 110 * (r - 1), RH = 64;
const barPos = (r: number, j: number) => {
  let x = RX0;
  for (let k = 0; k < j; k++) x += (5 * (r - 1) + k + 1) * RS + RG;
  return x;
};
const EQX = 1110;
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rowStart = [L(0, 0.4), L(1, 0.02), L(2, 0.02), L(3, 0.35)];
  const rowStart4 = L(3, 0.55);
  const rs2 = [rowStart[0], rowStart[1], rowStart[2], rowStart4];
  const stopRowX = barPos(4, 4) + (200 - 120 - 51 - 19) * RS + 51 * 0 + 0; // placeholder, replaced below
  void stopRowX;
  const stopX = RX0 + 4 * RG + 80 * RS;
  const glow = (r: number) => ease(f, L(5, 0.02 + 0.06 * r), 8) * (1 - ease(f, L(6, 0), 10));
  return (
    <Bg>
      <Tag x={RX0} y={150} start={L(0, 0.4)} size={46}>rounds of 5 runs</Tag>
      {[1, 2, 3, 4].map((r) => (
        <div key={r} style={{ opacity: ease(f, rs2[r - 1], 12) }}>
          <Say x={110} y={RY(r) + 6} start={rs2[r - 1]} size={40} color={C.muted}>round {r}</Say>
          {[0, 1, 2, 3, 4].map((j) => {
            const len = 5 * (r - 1) + j + 1;
            const x = barPos(r, j);
            const k = 'ABCDE'[j];
            const stub = r >= 2 ? 5 * RS : 0;
            const sh = j === 0 ? glow(r) : 0;
            return (
              <div key={j}>
                <div style={{ position: 'absolute', left: x, top: RY(r), width: (len - (r === 2 && f < L(3, 0) ? 5 : 0)) * RS, height: RH, boxSizing: 'border-box', borderRadius: 10, background: k === 'A' ? GRN : k === 'E' ? TINT : '#fff', border: `4px solid ${k === 'A' ? GRN : k === 'E' ? VIO : GREY}`, boxShadow: sh > 0 ? `0 0 ${24 * sh}px ${8 * sh}px rgba(12,194,129,${0.5 * sh})` : undefined }} />
                {r >= 2 && (
                  <div style={{ position: 'absolute', left: x + (len - 5) * RS, top: RY(r), width: stub, height: RH, boxSizing: 'border-box', borderRadius: 10, background: 'rgba(124,92,255,0.14)', border: `4px dashed ${VIO}`, opacity: r === 2 ? ease(f, L(2, 0.2 + 0.08 * j), 10) * (1 - ease(f, L(3, 0), 12)) : 0 }} />
                )}
              </div>
            );
          })}
        </div>
      ))}
      <Say x={barPos(4, 0) + 16 * RS / 2} y={RY(4) + 8} center start={L(5, 0.4)} size={40} color="#fff">16</Say>
      <Tag x={RX0} y={RY(4) + 80} start={L(5, 0.5)} size={38}>ends at 136</Tag>
      {/* equations */}
      <Eq x={EQX} y={RY(1) + 2} size={50} start={L(1, 0.35)} end={L(4, 0.0)} tex="1+2+3+4+5 = 15" />
      <Eq x={EQX} y={RY(2) + 2} size={50} start={L(2, 0.5)} end={L(4, 0.0)} tex="15 + 5\times5 = 15 + 25 = 40" />
      <Eq x={EQX} y={RY(3) + 2} size={50} start={L(3, 0.45)} end={L(4, 0.0)} tex="40 + 25 = 65" />
      <Eq x={EQX} y={RY(4) + 2} size={50} start={L(3, 0.7)} end={L(4, 0.0)} tex="65 + 25 = 90" />
      <Say x={EQX} y={170} start={L(4, 0.1)} end={L(6, 0)} size={38} color={C.muted}>letters so far</Say>
      {['15', '55', '120', '210'].map((v, k) => <Say key={v} x={EQX} y={RY(k + 1) + 2} start={L(4, 0.25 + 0.12 * k)} end={L(6, 0)} size={56} color={VIO}>{v}</Say>)}
      <StopLine start={L(4, 0.75)} label="STOP 200" x={stopX} y1={RY(1) - 20} y2={RY(4) + RH + 20} />
      <Eq x={EQX} y={RY(1)} size={50} start={L(6, 0.05)} tex="120 + 16 = 136 < 200" />
      <Eq x={EQX} y={RY(2) + 10} size={56} start={L(6, 0.55)} tex="1+6+11+16 = 34" />
      <MarkIcon ok size={54} x={EQX} y={RY(3) + 6} start={L(6, 0.7)} />
      <Say x={EQX + 70} y={RY(3) + 6} start={L(6, 0.7)} size={44}>same as Solution 1</Say>
      <Chime at={scene.lines[6].from + 234} />
      <Tag x={960} y={740} center start={L(7, 0.3)} size={44}>repeats in rounds? add whole rounds</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const CARD_Y = 400;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cfg = (n: number): BarCfg => {
    const isA = n % 5 === 1;
    let c: BarCfg = { o: 0.28 };
    if (f < L(2)) {
      if (n === 1 || n === 6 || n === 11) c = { o: 1 };
      if (n === 16) c = f < L(1, 0.15) ? { o: 0.9, fill: '#fff', border: ERR, dash: true } : { o: 1, label: '16' };
    } else if (f < L(4, 0.1)) {
      if (n === 5 || n === 10 || n === 15) c = { o: 1, fill: GRN, border: GRN };
      if (n === 20 && f >= L(3)) c = { o: f < L(3, 0.7) ? 1 : 0.2, fill: GRN, border: GRN };
    } else if (f < L(5)) {
      if (n === 5 || n === 10 || n === 15 || n === 20) c = { o: 1, fill: '#d9d0ff', border: VIO };
      if (n === 1) c = { o: 1 };
    } else if (f >= L(7) && f < L(8)) {
      if (n === 21) c = { o: 1, fill: '#fde8e8', border: ERR, label: '' };
    }
    void isA;
    return c;
  };
  const cardEnd = (i: number) => L(i, 0);
  return (
    <Bg>
      <NumLine cfg={cfg} />
      <StopLine start={L(1, 0.25)} y1={200} />
      {/* card A */}
      <Card x={110} y={CARD_Y} w={1700} start={L(0, 0.02)} end={cardEnd(2)} color={ERR} style={{ height: 150 }} />
      <ChoiceChip x={150} y={CARD_Y + 22} letter="A" value="18" start={L(0, 0.05)} end={cardEnd(2)} />
      <Eq x={620} y={CARD_Y + 28} size={64} start={L(0, 0.35)} end={cardEnd(2)} tex="1 + 6 + 11 = 18" />
      <Strike x={610} y={CARD_Y + 88} w={560} start={L(1, 0.55)} />
      <NL x={barCx(16)} text="16" start={L(0, 0.7)} end={L(1, 0.15)} color={ERR} />
      <NL x={barCx(16)} text="121 – 136" start={L(1, 0.3)} end={cardEnd(2)} color={ERR} />
      {/* card B */}
      <Card x={110} y={CARD_Y} w={1700} start={L(2, 0.02)} end={cardEnd(5)} color={ERR} style={{ height: 150 }} />
      <ChoiceChip x={150} y={CARD_Y + 22} letter="B" value="30" start={L(2, 0.05)} end={cardEnd(5)} />
      <EqRev x={620} y={CARD_Y + 28} size={64} start={L(2, 0.45)} revAt={L(3, 0.75)} end={cardEnd(5)} pre="5 + 10 + 15 =" post="30" />
      <Strike x={610} y={CARD_Y + 88} w={640} start={L(4, 0.55)} />
      {[5, 10, 15].map((n, k) => (
        <div key={n}>
          <NL x={barCx(n)} text="A?" up start={L(2, 0.4 + 0.12 * k)} end={L(4, 0.05)} color={ERR} />
          <NL x={barCx(n)} text="E!" up start={L(4, 0.1)} end={cardEnd(5)} color={VIO} />
          <NL x={barCx(n)} text={String(n)} start={L(2, 0.4 + 0.12 * k)} end={cardEnd(5)} color={C.muted} />
        </div>
      ))}
      <NL x={barCx(20)} text="A?" up start={L(3, 0.1)} end={L(3, 0.7)} color={ERR} />
      <NL x={barCx(20)} text="left out" up start={L(3, 0.72)} end={L(4, 0.05)} color={C.muted} />
      <NL x={barCx(20)} text="E!" up start={L(4, 0.1)} end={cardEnd(5)} color={VIO} />
      <NL x={barCx(20)} text="20" start={L(3, 0.1)} end={cardEnd(5)} color={C.muted} />
      <NL x={barCx(1)} text="1" start={L(4, 0.45)} end={cardEnd(5)} color={GRN} />
      <Tag x={SIDE} y={328} start={L(4, 0.5)} end={cardEnd(5)} color={GRN} size={36}>the A runs start at run 1</Tag>
      {/* card D */}
      <Card x={110} y={CARD_Y} w={1700} start={L(5, 0.02)} end={cardEnd(7)} color={ERR} style={{ height: 380 }} />
      <ChoiceChip x={150} y={CARD_Y + 22} letter="D" value="40" start={L(5, 0.05)} end={cardEnd(7)} />
      <EqRev x={620} y={CARD_Y + 28} size={64} start={L(5, 0.15)} revAt={L(5, 0.2)} end={cardEnd(7)} pre="200 \div 5 =" post="40" />
      <Strike x={610} y={CARD_Y + 88} w={440} start={L(6, 0.5)} />
      <div style={{ opacity: win(f, L(5, 0.5), L(6, 0.05)) }}>
        {['A', 'B', 'C', 'D', 'E'].map((ch, k) => (
          <div key={ch}>
            <LT ch={ch} x={470 + k * 220} y={CARD_Y + 140} size={80} />
            <div style={{ position: 'absolute', left: 470 + k * 220, top: CARD_Y + 240, width: 80, height: 100, borderRadius: 14, background: '#e8ebf4', border: `4px solid ${GREY}`, boxSizing: 'border-box' }} />
          </div>
        ))}
      </div>
      <div style={{ opacity: win(f, L(6, 0.1), cardEnd(7)) }}>
        {[6, 7, 8, 9, 10].map((n, k) => {
          let x = 470;
          for (let q = 0; q < k; q++) x += (6 + q) * 22 + 16;
          const kk = 'ABCDE'[k];
          return <div key={n} style={{ position: 'absolute', left: x, top: CARD_Y + 200, width: n * 22, height: 70, boxSizing: 'border-box', borderRadius: 12, background: kk === 'A' ? GRN : kk === 'E' ? TINT : '#fff', border: `4px solid ${kk === 'A' ? GRN : kk === 'E' ? VIO : GREY}` }} />;
        })}
        <Tag x={470} y={CARD_Y + 290} start={L(6, 0.45)} end={cardEnd(7)} color={GRN} size={40}>shortest</Tag>
      </div>
      {/* card E */}
      <Card x={110} y={CARD_Y} w={1700} start={L(7, 0.02)} end={cardEnd(8)} color={ERR} style={{ height: 150 }} />
      <ChoiceChip x={150} y={CARD_Y + 22} letter="E" value="55" start={L(7, 0.05)} end={cardEnd(8)} />
      <Eq x={620} y={CARD_Y + 28} size={64} start={L(7, 0.35)} end={cardEnd(8)} tex="34 + 21 = 55" />
      <Strike x={610} y={CARD_Y + 88} w={560} start={L(7, 0.7)} />
      <NL x={barCx(21)} text="21 A's" up start={L(7, 0.5)} end={cardEnd(8)} color={ERR} size={40} />
      <NL x={X(210) + 40} text="211" start={L(7, 0.82)} end={cardEnd(8)} color={ERR} />
      <MarkIcon ok={false} size={44} x={barCx(21) - 22} y={BY + 8} start={L(7, 0.6)} />
      {/* L8 habit */}
      <Card x={260} y={CARD_Y + 40} w={1400} start={L(8, 0.15)} color={VIO} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, padding: '20px 24px' }}>
        find where the stop lands first
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const DCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    Same pattern. How many of the first 180 letters are D?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const size = 64, gap = 28, x0 = 129;
  return (
    <Bg>
      <DCard x={150} y={180} w={1620} size={52} start={0} />
      <Strip x0={x0} y={450} size={size} runGap={gap} mode="d" show={(i) => ease(f, at(scene, 0, 0.2 + 0.02 * i), 8)} />
      <Say x={stripX(20, x0, size, gap) + size + 14} y={454} start={at(scene, 0, 0.7)} size={56} color={C.muted}>…</Say>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <DCard x={120} y={170} w={1100} size={50} start={0} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const DR = [4, 9, 14, 19];
  const cfg = (n: number): BarCfg => {
    const isD = n % 5 === 4;
    const dFill = '#7b61ff';
    if (f < L(1)) return isD ? { o: 1, fill: dFill, border: VIO } : { o: 0.3, fill: '#fff', border: GREY };
    if (f < L(2)) {
      if (n >= 16 && n <= 18) return { o: 1, fill: '#fff', border: C.ink, label: String(n), lc: C.ink };
      return isD ? { o: n <= 15 ? 0.9 : 1, fill: dFill, border: VIO } : { o: n <= 15 ? 0.55 : 0.3, fill: '#fff', border: GREY };
    }
    if (n === 19 && f >= L(3)) return { o: 0.3, fill: dFill, border: VIO };
    if (isD) return { o: 1, fill: dFill, border: VIO };
    return { o: n <= 18 ? 0.55 : 0.3, fill: '#fff', border: GREY };
  };
  const sl = ease(f, L(3, 0.45), 10);
  return (
    <Bg>
      <NumLine cfg={cfg} max={19} />
      {/* L0 ring and labels */}
      <div style={{ position: 'absolute', left: 120, top: 400, display: 'flex', gap: 14, opacity: win(f, L(0, 0.15), L(1, 0)) }}>
        {['A', 'B', 'C', 'D', 'E'].map((ch) => <LT key={ch} inline ch={ch} size={84} mode="d" />)}
        <div style={{ fontSize: 80, fontWeight: 900, color: C.muted, alignSelf: 'center', paddingLeft: 10 }}>↻</div>
      </div>
      <Tag x={120 + 3 * 98} y={510} start={L(0, 0.3)} end={L(1, 0)} size={44}>4th</Tag>
      {DR.map((n, k) => <NL key={n} x={barCx(n)} text={String(n)} start={L(0, 0.55 + 0.1 * k)} end={L(1, 0)} color={VIO} />)}
      {/* L1 */}
      <Tag x={120} y={400} start={L(1, 0.05)} size={44}>from Solution 2</Tag>
      <NL x={X(120)} text="120" start={L(1, 0.4)} end={L(2, 0.0)} color={C.ink} />
      {/* L2 */}
      <EqRev x={120} y={500} size={64} start={L(2, 0.05)} revAt={L(2, 0.5)} pre="120 + 16 + 17 + 18 =" post="171" />
      <NL x={X(171) + 20} text="172" start={L(2, 0.72)} end={L(3, 0)} color={VIO} />
      {/* L3 */}
      <StopLine start={L(3, 0.3)} label="STOP 180" x={X(180)} />
      <div style={{ position: 'absolute', left: X(171), top: BY, width: 9 * NS, height: BH, borderRadius: 8, background: VIO, opacity: sl }} />
      <Eq x={120} y={620} size={64} start={L(3, 0.5)} tex="180 - 171 = 9" />
      {/* L4 */}
      <EqRev x={120} y={730} size={68} start={L(4, 0.04)} revAt={scene.lines[4].from + 153} pre="4 + 9 + 14 + 9 =" post="36" postColor={C.green} />
      <Confetti x={1500} y={520} start={scene.lines[4].from + 155} seed={9} />
      <Badge x={1500} y={520} start={scene.lines[4].from + 155} text="36" />
      <Chime at={scene.lines[4].from + 172} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cfg = (n: number): BarCfg => {
    const base: BarCfg = { o: ease(f, -1, 1) * 0.5, fill: '#fff', border: GREY };
    if (f < L(1)) return { ...base, o: 0.55 };
    if (n <= 19) return { o: 1, fill: '#d9d0ff', border: VIO };
    if (n === 20) return { o: 1, fill: '#fff', border: GREY };
    return { o: 0.2, fill: '#fff', border: GREY };
  };
  const p = ease(f, L(1, 0.45), 14);
  return (
    <Bg>
      <NumLine cfg={cfg} />
      <StopLine start={L(0, 0.45)} />
      <div style={{ position: 'absolute', left: X(190), top: BY, width: 10 * NS, height: BH, borderRadius: 8, background: VIO, opacity: p, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: X(200), top: BY, width: 10 * NS, height: BH, borderRadius: 8, background: '#fff', border: `4px dashed ${GREY}`, opacity: p * 0.5, boxSizing: 'border-box' }} />
      <Card x={260} y={400} w={1400} start={L(0, 0.1)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, padding: '22px 40px', textAlign: 'center' }}>
        Growing runs? Keep a running total to find where the stop lands.
      </Card>
      <Card x={260} y={600} w={1400} start={L(1, 0.15)} color={VIO} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, padding: '22px 40px', textAlign: 'center' }}>
        Add the runs that fit, plus the part the stop cuts off.
      </Card>
      <SignOff start={L(2, 0.1)} text="See you at the next pattern!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: S1,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the growing staircase of letter runs, a fading "…" and a red letter-200 flag ----------
export const Thumb: React.FC = () => {
  const rows = ['A', 'BB', 'CCC', 'DDDD', 'EEEEE', 'AAAAAA'];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">How Many</span>, <span key="b">
      <span style={{ color: GRN }}>A</span>&apos;s?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {rows.map((r, i) =>
          [...r].map((ch, j) => {
            const isA = ch === 'A';
            return (
              <g key={`${i}-${j}`}>
                <rect x={30 + j * 66} y={14 + i * 72} width={58} height={58} rx={12} fill={isA ? GRN : '#fff'} stroke={isA ? 'none' : ch === 'E' ? VIO : '#c4cad6'} strokeWidth={4} />
                <text x={59 + j * 66} y={57 + i * 72} textAnchor="middle" fontSize={40} fontWeight={900} fill={isA ? '#fff' : C.ink}>{ch}</text>
              </g>
            );
          }),
        )}
        <text x={440} y={412} fontSize={54} fontWeight={900} fill="#c4cad6">…</text>
        <path d="M 560 440 L 560 580" stroke={ERR} strokeWidth={8} strokeDasharray="14 10" />
        <rect x={300} y={470} width={290} height={64} rx={32} fill={ERR} />
        <text x={445} y={516} textAnchor="middle" fontSize={40} fontWeight={900} fill="#fff">letter 200?</text>
      </svg>
    </ThumbFrame>
  );
};
