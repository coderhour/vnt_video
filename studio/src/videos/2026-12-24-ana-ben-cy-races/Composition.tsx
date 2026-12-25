import { staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ana-ben-cy-races';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANA = C.primary;
const BEN = C.violet;
const CY = '#e08a00';

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Disc: React.FC<{ x: number; y: number; r: number; col: string; ch: string; s?: number }> = ({ x, y, r, col, ch, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={r} fill={col} />
    <text textAnchor="middle" dominantBaseline="central" fontSize={r * 1.1} fontWeight={900} fill="#fff">{ch}</text>
  </g>
);

const Finish: React.FC<{ x: number; y0: number; y1: number }> = ({ x, y0, y1 }) => {
  const n = Math.max(1, Math.round((y1 - y0) / 16));
  return (
    <g>
      <rect x={x - 16} y={y0} width={32} height={y1 - y0} fill="#fff" stroke={C.ink} strokeWidth={2} />
      {Array.from({ length: n * 2 }, (_, k) => {
        const row = Math.floor(k / 2); const col = k % 2;
        return (row + col) % 2 === 0 ? <rect key={k} x={x - 16 + col * 16} y={y0 + row * ((y1 - y0) / n)} width={16} height={(y1 - y0) / n} fill={C.ink} /> : null;
      })}
    </g>
  );
};

// ---------- off-scale race card (before the pause) ----------
type CRow = { n: string; col: string; p: number | null };
const LX = 70, RX = 700, LL = 630, LY = [105, 180];
const RaceCard: React.FC<{
  x: number; y: number; title: string; rows: [CRow, CRow]; start?: number; hl?: string; brk?: boolean;
  gap?: { label: string; col: string; start: number; pulse?: number }; q?: { label: string; start: number };
}> = ({ x, y, title, rows, start = 0, hl, brk = true, gap, q }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const loser = rows[1];
  const lx = loser.p === null ? LX : LX + loser.p * LL;
  const pulse = gap?.pulse !== undefined ? 1 + 0.12 * Math.max(0, Math.sin(((f - gap.pulse) / 30) * Math.PI * 2)) : 1;
  return (
    <g style={{ opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <g transform={`translate(${x},${y})`}>
        <rect width={820} height={300} rx={28} fill={C.card} stroke={hl ?? C.line} strokeWidth={hl ? 8 : 3} />
        <text x={30} y={56} fontSize={40} fontWeight={800} fill={C.ink}>{title}</text>
        <Finish x={RX} y0={LY[0] - 44} y1={LY[1] + 44} />
        {rows.map((r, i) => (
          <g key={i}>
            <line x1={LX} x2={RX} y1={LY[i]} y2={LY[i]} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
            {brk && (
              <g>
                <rect x={LX + LL * 0.42 - 16} y={LY[i] - 16} width={32} height={32} fill={C.card} />
                <line x1={LX + LL * 0.42 - 10} y1={LY[i] + 16} x2={LX + LL * 0.42 - 2} y2={LY[i] - 16} stroke={C.muted} strokeWidth={4} />
                <line x1={LX + LL * 0.42 + 4} y1={LY[i] + 16} x2={LX + LL * 0.42 + 12} y2={LY[i] - 16} stroke={C.muted} strokeWidth={4} />
              </g>
            )}
          </g>
        ))}
        {rows.map((r, i) =>
          r.p === null ? (
            <g key={i}>
              <circle cx={LX} cy={LY[i]} r={32} fill={C.card} stroke={C.red} strokeWidth={5} strokeDasharray="10 8" />
              <text x={LX} y={LY[i]} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={900} fill={C.red}>?</text>
            </g>
          ) : (
            <Disc key={i} x={LX + r.p * LL} y={LY[i]} r={32} col={r.col} ch={r.n[0]} />
          ),
        )}
        {gap && loser.p !== null && (
          <g style={{ opacity: ease(f, gap.start, 10) }}>
            <path d={`M${lx} ${LY[1] + 36} V${LY[1] + 48} H${RX} V${LY[1] + 36}`} stroke={gap.col} strokeWidth={6} fill="none" />
            <text x={(lx + RX) / 2} y={LY[1] + 96} textAnchor="middle" fontSize={48 * pulse} fontWeight={900} fill={gap.col}>{gap.label}</text>
          </g>
        )}
        {q && (
          <text x={RX} y={LY[1] + 96} textAnchor="end" fontSize={48} fontWeight={900} fill={C.red} opacity={ease(f, q.start, 10)}>{q.label}</text>
        )}
      </g>
    </g>
  );
};

const P1: [number, number] = [100, 125];
const P2: [number, number] = [990, 125];
const P3: [number, number] = [100, 435];
const race1 = (extra: object = {}) => <RaceCard x={P1[0]} y={P1[1]} title="Race 1 (100 m): Ana, Ben" rows={[{ n: 'Ana', col: ANA, p: 1 }, { n: 'Ben', col: BEN, p: 0.85 }]} gap={{ label: '10 m', col: ANA, start: 0 }} {...extra} />;
const race2 = (extra: object = {}) => <RaceCard x={P2[0]} y={P2[1]} title="Race 2 (100 m): Ben, Cy" rows={[{ n: 'Ben', col: BEN, p: 1 }, { n: 'Cy', col: CY, p: 0.85 }]} gap={{ label: '20 m', col: BEN, start: 0 }} {...extra} />;
const race3 = (extra: object = {}) => <RaceCard x={P3[0]} y={P3[1]} title="Ana vs Cy (100 m): ?" brk={false} rows={[{ n: 'Ana', col: ANA, p: 1 }, { n: 'Cy', col: CY, p: null }]} {...extra} />;

// ---------- true-scale track ----------
type Runner = { n: string; col: string; m: number | null; run?: [number, number]; show?: number; q?: boolean; lab?: number; glow?: number };
const Track: React.FC<{ x0: number; ppm: number; ys: number[]; rows: Runner[]; r?: number; names?: boolean; fs?: number; len?: number; children?: React.ReactNode }> = ({ x0, ppm, ys, rows, r = 34, names = true, fs = 48, len = 100, children }) => {
  const f = useCurrentFrame();
  const END = x0 + len * ppm;
  return (
    <g>
      <Finish x={END} y0={ys[0] - r + 4} y1={ys[ys.length - 1] + r + 14} />
      {rows.map((rw, i) => (
        <line key={i} x1={x0} x2={END} y1={ys[i]} y2={ys[i]} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      ))}
      {children}
      {rows.map((rw, i) => {
        const y = ys[i];
        const prog = rw.run ? interpolate(f, rw.run, [0, 1], clamp) : 1;
        const isQ = rw.m === null || (rw.q && rw.show !== undefined && f < rw.show);
        const x = x0 + (rw.m ?? 0) * ppm * prog;
        const labOn = rw.lab !== undefined && rw.m !== null && !isQ;
        const glow = rw.glow !== undefined ? ease(f, rw.glow, 12) : 0;
        return (
          <g key={i}>
            {glow > 0 && <rect x={x0 - 20} y={y - r - 10} width={END - x0 + 40} height={2 * r + 20} rx={20} fill={C.red} opacity={0.14 * glow} />}
            {names && <text x={x0 - 54} y={y} textAnchor="end" dominantBaseline="central" fontSize={38} fontWeight={800} fill={rw.col}>{rw.n}</text>}
            {isQ ? (
              <g>
                <circle cx={x0} cy={y} r={r} fill={C.card} stroke={C.red} strokeWidth={5} strokeDasharray="10 8" />
                <text x={x0} y={y} textAnchor="middle" dominantBaseline="central" fontSize={r * 1.2} fontWeight={900} fill={C.red}>?</text>
              </g>
            ) : (
              <Disc x={x} y={y} r={r} col={rw.col} ch={rw.n[0]} s={rw.show !== undefined ? ease(f, rw.show, 10) : 1} />
            )}
            {labOn && (
              <text x={x} y={y - r - 18} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={rw.col} opacity={ease(f, rw.lab!, 10)}>{rw.m} m</text>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Br: React.FC<{ x1: number; x2: number; y: number; label: string; col: string; start: number; fs?: number; lo?: number }> = ({ x1, x2, y, label, col, start, fs = 48, lo = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10)}>
      <path d={`M${x1} ${y - 14} V${y + 14} M${x1} ${y} H${x2} M${x2} ${y - 14} V${y + 14}`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" />
      <text x={(x1 + x2) / 2 + lo} y={y + 50} textAnchor="middle" fontSize={fs} fontWeight={900} fill={col}>{label}</text>
    </g>
  );
};

const Blocks: React.FC<{ x0: number; ppm: number; y: number; unit: number; n: number; col: string; start: number; end: number; h?: number }> = ({ x0, ppm, y, unit, n, col, start, end, h = 60 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const o = ease(f, start + (k * (end - start)) / n, 6);
        return (
          <g key={k} opacity={o}>
            <rect x={x0 + k * unit * ppm + 2} y={y - h / 2} width={unit * ppm - 4} height={h} rx={8} fill={C.card} />
            <rect x={x0 + k * unit * ppm + 2} y={y - h / 2} width={unit * ppm - 4} height={h} rx={8} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={3} />
            <text x={x0 + (k + 0.5) * unit * ppm - (k === n - 1 ? 10 : 0)} y={y} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={col}>{unit}</text>
          </g>
        );
      })}
    </g>
  );
};

const FadeBox: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const FadeTex: React.FC<{ x: number; y: number; tex: string; from: number; to?: number; size?: number; color?: string }> = ({ x, y, tex, from, to, size = 80, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, from);
  const o = (s.opacity as number) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}><Tex tex={tex} size={size} color={color} /></div>;
};
const FadeText: React.FC<{ x: number; y: number; from: number; to?: number; size?: number; w?: number; color?: string; children: React.ReactNode }> = ({ x, y, from, to, size = 60, w = 800, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, from);
  const o = (s.opacity as number) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...s, opacity: o, whiteSpace: 'nowrap' }}>{children}</Text>;
};

// main track config: 14 px per metre, finish at 1600
const X0 = 200, PPM = 14, YS = [200, 330, 460];
const XM = (m: number) => X0 + m * PPM;
const ANAr = (extra: Partial<Runner> = {}): Runner => ({ n: 'Ana', col: ANA, m: 100, ...extra });
const BENr = (extra: Partial<Runner> = {}): Runner => ({ n: 'Ben', col: BEN, m: 90, ...extra });
const CYr = (extra: Partial<Runner> = {}): Runner => ({ n: 'Cy', col: CY, m: 72, ...extra });

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <Svg>
    {race1({ start: 4 })}
    {race2({ start: 14 })}
    {race3({ start: 28 })}
    <FadeBox from={34}><text x={1000} y={600} fontSize={64} fontWeight={900} fill={C.ink}>Third race: <tspan fill={C.red}>?</tspan></text></FadeBox>
  </Svg>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 1), a2 = at(scene, 2), a3 = at(scene, 3), a4 = at(scene, 4), a5 = at(scene, 5);
  const hl1 = f >= a1 && f < a2;
  const hl2 = f >= a2 && f < a3;
  const hl3 = f >= a4 && f < a5;
  return (
    <>
      <Svg>
        {race1({ hl: hl1 ? ANA : undefined, gap: { label: '10 m', col: ANA, start: 0 } })}
        {race2({ hl: hl2 ? BEN : undefined, gap: { label: '20 m', col: BEN, start: 0 } })}
        {race3({ hl: hl3 ? C.red : undefined, q: { label: '? m', start: a4 } })}
      </Svg>
      <div style={{ position: 'absolute', left: 1000, top: 520, ...fadeUp(f, a3 + 6) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', left: 0, top: 0, fontSize: 46, display: 'inline-block' }}>Same steady speed</Pill>
      </div>
      <Choices x={100} y={745} start={(i) => a5 + i * 20} items={['10', '18', '19', '20', '28']} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const a1 = at(scene, 1);
  return (
    <Svg>
      {race1({ hl: ANA, gap: { label: '10 m', col: ANA, start: 0, pulse: at(scene, 0, 0.3) } })}
      <FadeBox from={at(scene, 0, 0.5)}><text x={1000} y={300} fontSize={52} fontWeight={800} fill={ANA}>Ben still has 10 m to go</text></FadeBox>
      {race3({ start: a1, hl: C.red, q: { label: '? m to go', start: a1 + 10 } })}
    </Svg>
  );
};

const Pause: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 230, width: 1100, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 52, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>100 m races, steady speeds</div>
        <div><span style={{ color: ANA }}>Ana</span> beats <span style={{ color: BEN }}>Ben</span> by 10 m</div>
        <div><span style={{ color: BEN }}>Ben</span> beats <span style={{ color: CY }}>Cy</span> by 20 m</div>
        <div><span style={{ color: ANA }}>Ana</span> beats <span style={{ color: CY }}>Cy</span> by <span style={{ color: C.red }}>?</span> m</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1570} y={480} tick={TICK} />
    </>
  );
};

const Freeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const run: [number, number] = [at(scene, 0, 0.05), at(scene, 0, 0.85)];
  return (
    <>
      <Svg>
        <Track x0={X0} ppm={PPM} ys={YS} rows={[ANAr({ run, lab: at(scene, 1, 0.2) }), BENr({ run, lab: at(scene, 1, 0.5) }), CYr({ m: null, glow: at(scene, 1, 0.8) })]} />
      </Svg>
      <div style={{ position: 'absolute', left: 1000, top: 620, ...fadeUp(f, run[1]) }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', left: 0, top: 0, display: 'inline-block' }}>Freeze: Ana finishes</Pill>
      </div>
    </>
  );
};

const CyScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s3 = at(scene, 3, 0.85);
  const a4 = at(scene, 4), a5 = at(scene, 5);
  const IX = 1060, IP = 6.5;
  const xr = XM(72) + 34 + 8;
  return (
    <>
      <Svg>
        <Track x0={X0} ppm={PPM} ys={YS} rows={[ANAr({ lab: 0 }), BENr({ lab: 0 }), CYr({ q: true, show: s3, lab: s3 })]}>
          <Blocks x0={X0} ppm={PPM} y={YS[1]} unit={10} n={9} col={BEN} start={at(scene, 2, 0.35)} end={at(scene, 2, 0.9)} />
          <Blocks x0={X0} ppm={PPM} y={YS[2]} unit={8} n={9} col={CY} start={at(scene, 3, 0.1)} end={at(scene, 3, 0.8)} />
        </Track>
        <FadeBox from={at(scene, 0, 0.1)} to={at(scene, 2, 0)}>
          <rect x={1000} y={560} width={860} height={270} rx={28} fill={C.card} stroke={C.line} strokeWidth={3} />
          <text x={1030} y={604} fontSize={40} fontWeight={800} fill={C.ink}>Their race</text>
          <Track x0={IX} ppm={IP} ys={[640, 722]} rows={[{ n: 'Ben', col: BEN, m: 100, lab: at(scene, 0, 0.4) }, { n: 'Cy', col: CY, m: 80, lab: at(scene, 0, 0.7) }]} r={28} names={false} />
        </FadeBox>
        {f >= a4 && f < a5 && <Br x1={xr} x2={XM(100)} y={YS[2]} label="? m" col={C.red} start={at(scene, 4, 0.5)} />}
        {f >= a5 && <Br x1={xr} x2={XM(100)} y={YS[2]} label="28 m" col={C.green} start={a5 + 4} />}
      </Svg>
      <FadeText x={100} y={600} from={at(scene, 1, 0.3)} to={a4} size={64}>
        <span style={{ color: BEN }}>Ben 10</span> <span style={{ color: C.muted }}>→</span> <span style={{ color: CY }}>Cy 8</span>
      </FadeText>
      <FadeTex x={100} y={600} tex="100-72=?" from={at(scene, 4, 0.2)} to={a5} />
      <FadeTex x={100} y={600} tex="100-72=28" from={a5 + 2} color={C.green} />
      <Answer x={1700} y={700} value="E" start={at(scene, 6, 1)} chime={CHIME} />
    </>
  );
};

const Why: SceneComponent = ({ scene }) => {
  const IX = 1060, IP = 6.5;
  const a2 = at(scene, 2);
  const x72 = XM(72) + 34 + 8;
  return (
    <>
      <Svg>
        <Track x0={X0} ppm={PPM} ys={YS} rows={[ANAr({ lab: 0 }), BENr({ lab: 0 }), CYr({ lab: 0 })]} />
        <FadeBox from={at(scene, 1, 0.1)} to={a2}>
          <rect x={1000} y={560} width={860} height={270} rx={28} fill={C.card} stroke={C.line} strokeWidth={3} />
          <text x={1030} y={604} fontSize={40} fontWeight={800} fill={C.ink}>Their race</text>
          <Track x0={IX} ppm={IP} ys={[640, 722]} rows={[{ n: 'Ben', col: BEN, m: 100, lab: 0 }, { n: 'Cy', col: CY, m: 80, lab: 0 }]} r={28} names={false} />
          <Br x1={IX + 80 * IP} x2={IX + 100 * IP} y={772} label="20 m" col={BEN} start={at(scene, 1, 0.3)} />
        </FadeBox>
        <Br x1={x72} x2={XM(90)} y={YS[2]} label="18 m" col={BEN} start={at(scene, 2, 0.25)} />
        <Br x1={XM(90)} x2={XM(100)} y={YS[2]} label="10 m" col={ANA} start={at(scene, 2, 0.55)} lo={-30} />
      </Svg>
      <FadeTex x={100} y={600} tex="\cancel{10+20=30}" from={at(scene, 0, 0.5)} to={a2} color={C.red} />
      <FadeTex x={100} y={600} tex="10+18=28" from={at(scene, 2, 0.8)} color={C.green} />
    </>
  );
};

// ratio table
const COLS = [420, 760, 1100];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = [350, 470, 590, 710];
  const num = (v: string, c: number, y: number, from: number, to?: number, col = C.ink) => {
    const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 8));
    return o <= 0 ? null : <text key={`${v}${c}${y}${from}`} x={COLS[c]} y={y} textAnchor="middle" dominantBaseline="central" fontSize={76} fontWeight={900} fill={col} opacity={o}>{v}</text>;
  };
  const lab = (t: string, y: number, from: number) => <text x={100} y={y} dominantBaseline="central" fontSize={38} fontWeight={800} fill={C.muted} opacity={ease(f, from, 10)}>{t}</text>;
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        {[['Ana', ANA], ['Ben', BEN], ['Cy', CY]].map(([n, c], i) => (
          <g key={n} opacity={ease(f, a(0, 0.3), 10)}>
            <Disc x={COLS[i] - 60} y={200} r={36} col={c} ch={n[0]} />
            <text x={COLS[i] - 10} y={200} dominantBaseline="central" fontSize={40} fontWeight={800} fill={c}>{n}</text>
          </g>
        ))}
        <rect x={COLS[1] - 90} y={290} width={180} height={240} rx={26} fill={BEN} opacity={0.12 * ease(f, a(4, 0.6), 10)} />
        {f >= a(3, 0.2) && f < a(4, 0.1) && <>
          <rect x={COLS[1] - 70} y={RY[0] - 46} width={140} height={92} rx={20} fill={C.amber} opacity={0.28 * ease(f, a(3, 0.2), 10)} />
          <rect x={COLS[1] - 70} y={RY[1] - 46} width={140} height={92} rx={20} fill={C.amber} opacity={0.28 * ease(f, a(3, 0.2), 10)} />
        </>}
        {lab('Race 1', RY[0], a(1))}{lab('Race 2', RY[1], a(2))}{lab('Together', RY[2], a(5, 0.2))}{lab('Doubled', RY[3], a(6, 0.15))}
        {num('100', 0, RY[0], a(1, 0.1), a(1, 0.6))}{num('90', 1, RY[0], a(1, 0.1), a(1, 0.6))}
        {num('10', 0, RY[0], a(1, 0.6), a(4, 0.1))}{num('9', 1, RY[0], a(1, 0.6), a(4, 0.1))}
        {num('50', 0, RY[0], a(4, 0.1))}{num('45', 1, RY[0], a(4, 0.1))}
        {num('100', 1, RY[1], a(2, 0.1), a(2, 0.6))}{num('80', 2, RY[1], a(2, 0.1), a(2, 0.6))}
        {num('5', 1, RY[1], a(2, 0.6), a(4, 0.3))}{num('4', 2, RY[1], a(2, 0.6), a(4, 0.3))}
        {num('45', 1, RY[1], a(4, 0.3))}{num('36', 2, RY[1], a(4, 0.3))}
        {num('50', 0, RY[2], a(5, 0.2), undefined, ANA)}{num('45', 1, RY[2], a(5, 0.2), undefined, BEN)}{num('36', 2, RY[2], a(5, 0.2), undefined, CY)}
        {num('100', 0, RY[3], a(6, 0.15), undefined, ANA)}{num('90', 1, RY[3], a(6, 0.15), undefined, BEN)}{num('72', 2, RY[3], a(6, 0.15), undefined, CY)}
      </Svg>
      <FadeTex x={1250} y={410} tex="9\times5=45" from={a(3, 0.5)} to={a(4, 0.1)} size={64} />
      <FadeTex x={1250} y={310} tex="\times5" from={a(4, 0.1)} to={a(5, 0)} size={64} color={C.amber} />
      <FadeTex x={1250} y={430} tex="\times9" from={a(4, 0.3)} to={a(5, 0)} size={64} color={C.amber} />
      <FadeTex x={1250} y={680} tex="\times2" from={a(6, 0.15)} size={64} color={C.amber} />
      <FadeTex x={1250} y={560} tex="100-72=28" from={a(6, 0.7)} size={64} color={C.green} />
      <div style={{ position: 'absolute', left: 1250, top: 250, width: 560, background: C.card, borderRadius: 28, padding: '28px 34px', fontSize: 46, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, a(7, 0.1)), opacity: ease(f, a(7, 0.1), 12) }}>
        Any race length? Put everyone in <span style={{ color: C.primary }}>one ratio</span>.
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const act = (k: string) => (f >= a(1) && f < a(2) ? 'AD' : f >= a(2) && f < a(3) ? 'B' : f >= a(3) ? 'C' : '').includes(k);
  const px = (v: number) => 150 + v * 60;
  const T: [string, number, number, number][] = [['A', 10, 190, 0], ['B', 18, 190, 0], ['C', 19, 330, 0], ['D', 20, 190, 0]];
  const mid = f >= a(2) && f < a(3);
  const last = f >= a(3);
  const first = f >= a(1) && f < a(2);
  return (
    <>
      <Svg>
        <rect x={px(20)} y={215} width={px(26) - px(20)} height={70} rx={14} fill={ANA} opacity={0.18 * ease(f, a(0), 12)} />
        <line x1={150} x2={px(26) + 20} y1={250} y2={250} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={ease(f, 0, 10)} />
        <text x={(px(20) + px(26)) / 2} y={340} textAnchor="middle" fontSize={44} fontWeight={900} fill={ANA} opacity={ease(f, a(0), 12)}>more than 20</text>
        {T.map(([l, v, ty]) => {
          const on = act(l);
          const col = on ? C.red : C.muted;
          return (
            <g key={l} opacity={ease(f, 6, 10)}>
              <line x1={px(v)} x2={px(v)} y1={232} y2={268} stroke={col} strokeWidth={on ? 8 : 5} />
              <text x={px(v) + (l === 'B' ? 12 : l === 'D' ? -12 : 0)} y={ty === 330 ? 335 : 190} textAnchor={l === 'B' ? 'end' : l === 'D' ? 'start' : 'middle'} fontSize={on ? 50 : 44} fontWeight={900} fill={col}>{l} {v}</text>
            </g>
          );
        })}
        {first && <g style={{ opacity: ease(f, a(1), 10) }}>
          <RaceCard x={100} y={400} title="Race 1 (100 m): Ana, Ben" rows={[{ n: 'Ana', col: ANA, p: 1 }, { n: 'Ben', col: BEN, p: 0.85 }]} gap={{ label: '10 m', col: ANA, start: a(1) }} />
          <RaceCard x={990} y={400} title="Race 2 (100 m): Ben, Cy" rows={[{ n: 'Ben', col: BEN, p: 1 }, { n: 'Cy', col: CY, p: 0.85 }]} gap={{ label: '20 m', col: BEN, start: a(1) }} />
        </g>}
        {mid && <g>
          <Track x0={X0} ppm={PPM} ys={[470, 590, 710]} rows={[ANAr({ lab: 0 }), BENr({ lab: 0 }), CYr({ lab: 0 })]} />
          <Br x1={XM(72) + 42} x2={XM(90)} y={710} label="18 m" col={BEN} start={a(2) + 6} />
        </g>}
      </Svg>
      {last && <>
        <FadeTex x={200} y={440} tex="100\to90\to81" from={a(3, 0.1)} size={96} color={C.red} />
        <FadeTex x={200} y={600} tex="100-81=19" from={a(3, 0.5)} size={96} color={C.red} />
        <FadeText x={1000} y={640} from={a(3, 0.7)} size={44} color={C.muted} w={850}>if Cy also lost 10</FadeText>
      </>}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Svg>
      <RaceCard x={P1[0]} y={P1[1]} title="Swim 1 (50 m): Dee, Eli" start={a(0, 0.4)} rows={[{ n: 'Dee', col: ANA, p: 1 }, { n: 'Eli', col: BEN, p: 0.85 }]} gap={{ label: '10 m', col: ANA, start: a(0, 0.6) }} />
      <RaceCard x={P2[0]} y={P2[1]} title="Swim 2 (50 m): Eli, Fay" start={a(1, 0.1)} rows={[{ n: 'Eli', col: BEN, p: 1 }, { n: 'Fay', col: CY, p: 0.85 }]} gap={{ label: '5 m', col: BEN, start: a(1, 0.5) }} />
      <RaceCard x={P3[0]} y={P3[1]} title="Dee vs Fay (50 m): ?" start={a(2, 0.2)} brk={false} hl={C.red} rows={[{ n: 'Dee', col: ANA, p: 1 }, { n: 'Fay', col: CY, p: null }]} q={{ label: '? m', start: a(2, 0.4) }} />
    </Svg>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 230, width: 1100, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '40px 50px', fontSize: 52, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        <div>50 m swims, steady speeds</div>
        <div><span style={{ color: ANA }}>Dee</span> beats <span style={{ color: BEN }}>Eli</span> by 10 m</div>
        <div><span style={{ color: BEN }}>Eli</span> beats <span style={{ color: CY }}>Fay</span> by 5 m</div>
        <div><span style={{ color: ANA }}>Dee</span> beats <span style={{ color: CY }}>Fay</span> by <span style={{ color: C.red }}>?</span> m</div>
      </div>
      <Countdown scene={scene} seconds={5} x={1570} y={480} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = 28;
  const a = (i: number, t = 0) => at(scene, i, t);
  const run: [number, number] = [a(0, 0.05), a(0, 0.6)];
  const s36 = a(2, 0.88);
  const xr = X0 + 36 * P + 42;
  const xe = X0 + 50 * P;
  return (
    <>
      <Svg>
        <Track x0={X0} ppm={P} ys={YS} len={50} rows={[
          { n: 'Dee', col: ANA, m: 50, run, lab: a(0, 0.7) },
          { n: 'Eli', col: BEN, m: 40, run, lab: a(0, 0.7) },
          { n: 'Fay', col: CY, m: 36, q: true, show: s36, lab: s36 },
        ]}>
          <Blocks x0={X0} ppm={P} y={YS[1]} unit={10} n={4} col={BEN} start={a(2, 0.1)} end={a(2, 0.45)} />
          <Blocks x0={X0} ppm={P} y={YS[2]} unit={9} n={4} col={CY} start={a(2, 0.45)} end={a(2, 0.85)} />
        </Track>
        {f >= a(3) && f < a(4) && <Br x1={xr} x2={xe} y={YS[2]} label="? m" col={C.red} start={a(3, 0.5)} />}
        {f >= a(4) && <Br x1={xr} x2={xe} y={YS[2]} label="14 m" col={C.green} start={a(4) + 4} />}
      </Svg>
      <FadeText x={100} y={590} from={a(1, 0.1)} to={a(3)} size={56}><span style={{ color: BEN }}>Eli 50</span> <span style={{ color: C.muted }}>→</span> <span style={{ color: CY }}>Fay 45</span></FadeText>
      <FadeText x={100} y={680} from={a(1, 0.6)} to={a(3)} size={56}><span style={{ color: BEN }}>Eli 10</span> <span style={{ color: C.muted }}>→</span> <span style={{ color: CY }}>Fay 9</span></FadeText>
      <FadeTex x={100} y={600} tex="50-36=?" from={a(3, 0.2)} to={a(4)} />
      <FadeTex x={100} y={600} tex="50-36=14" from={a(4, 0.05)} color={C.green} />
      <Answer x={1700} y={700} value="✓" start={a(4, 1)} chime={CHIME} />
    </>
  );
};

const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; label: string }> = ({ x1, x2, y, start, label }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={ease(f, start, 10)}>
      <line x1={x1} x2={x2 - 14} y1={y} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - 26},${y - 18} ${x2 - 26},${y + 18}`} fill={C.ink} />
      <text x={(x1 + x2) / 2} y={y - 40} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.ink}>{label}</text>
    </g>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <Track x0={X0} ppm={PPM} ys={YS} rows={[ANAr({ lab: 0 }), BENr({ lab: 0 }), CYr({ lab: 0 })]} />
        <FadeBox from={a(1, 0.05)}>
          <Disc x={480} y={700} r={52} col={ANA} ch="A" /><Disc x={960} y={700} r={52} col={BEN} ch="B" /><Disc x={1440} y={700} r={52} col={CY} ch="C" />
        </FadeBox>
        <Arrow x1={560} x2={880} y={700} start={a(1, 0.3)} label="10 : 9" />
        <Arrow x1={1040} x2={1360} y={700} start={a(1, 0.6)} label="5 : 4" />
      </Svg>
      <FadeTex x={620} y={590} tex="\cancel{10+20}" from={a(0, 0.5)} to={a(1)} size={90} color={C.red} />
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-freeze': Freeze,
  'sol1-cy': CyScene,
  'sol1-why': Why,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: two separate race cards (10 m, 20 m), a "?" beside Cy; no answer.
export const Thumb: React.FC = () => {
  const lane = (y: number, p1: number, c1: string, l1: string, c2: string, l2: string, gap: string, gc: string, p2 = 0.85) => (
    <g>
      <rect x={20} y={y - 100} width={640} height={275} rx={26} fill="#fff" stroke={C.line} strokeWidth={3} />
      <Finish x={590} y0={y - 62} y1={y + 62} />
      {[0, 80].map((dy) => <line key={dy} x1={60} x2={590} y1={y - 30 + dy} y2={y - 30 + dy} stroke={C.line} strokeWidth={9} strokeLinecap="round" />)}
      <Disc x={590} y={y - 30} r={30} col={c1} ch={l1} />
      <Disc x={60 + p2 * 530} y={y + 50} r={30} col={c2} ch={l2} />
      <path d={`M${60 + p2 * 530} ${y + 90} V${y + 106} H590 V${y + 90}`} stroke={gc} strokeWidth={6} fill="none" />
      <text x={(60 + p2 * 530 + 590) / 2} y={y + 158} textAnchor="middle" fontSize={50} fontWeight={900} fill={gc}>{gap}</text>
    </g>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Far', <span style={{ color: C.red }}>Back?</span>]}>
      <svg viewBox="0 0 680 700" style={{ width: '100%', height: '100%' }}>
        {lane(120, 1, ANA, 'A', BEN, 'B', '10 m', ANA)}
        {lane(420, 1, BEN, 'B', CY, 'C', '20 m', BEN)}
        <text x={200} y={578} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.red}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
