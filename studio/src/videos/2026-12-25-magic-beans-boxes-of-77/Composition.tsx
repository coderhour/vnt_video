import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Badge, Card, Chime, Fx, NEVER, Pl, RED, Row as PRow, SLATE, SLUG, Say, TICK } from './parts';

// x of a centred row is its centre; the left-aligned rows sit at x 80 / 640 / 1060
const Row: React.FC<React.ComponentProps<typeof PRow>> = (p) => <PRow {...p} center={p.center ?? ![80, 640, 1060].includes(p.x)} />;

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const r = String.raw;
const T7 = '#0cc281';
const T11 = '#7b61ff';
const T30 = '#f59e0b';
const OKG = C.green;
const GREYT = '#9aa0ad';
const COL: Record<number, string> = { 7: T7, 11: T11, 30: T30 };
const c7 = (s: string) => `{\\color{${T7}}${s}}`;
const c11 = (s: string) => `{\\color{${T11}}${s}}`;
const c30 = (s: string) => `{\\color{${T30}}${s}}`;
const cOK = (s: string) => `{\\color{${OKG}}${s}}`;
const TOWER = r`2^{\left(2^{2026}\right)}`;
const TOWER7 = r`2^{\left(2^{2027}\right)}`;

// ---------- small building blocks ----------
const Bx: React.FC<{ x: number; y: number; w: number; h: number; text?: React.ReactNode; border: string; fill?: string; color?: string; size?: number; start?: number; out?: number; dashed?: boolean; glow?: string }> = ({ x, y, w, h, text, border, fill = '#fff', color = C.ink, size = 60, start = -100, out, dashed, glow }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `6px ${dashed ? 'dashed' : 'solid'} ${border}`, background: dashed ? 'transparent' : fill, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: o, transform: s.transform as string, boxShadow: glow ? `0 0 0 9px ${glow}` : undefined }}>
      {text}
    </div>
  );
};

/** Colored pill centred on cx. */
const Chp: React.FC<{ cx: number; y: number; color: string; start?: number; out?: number; size?: number; ring?: boolean; children: React.ReactNode }> = ({ cx, y, color, start = -100, out, size = 44, ring, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const dark = color === T30;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, opacity: o }}>
      <div style={{ background: color, color: dark ? C.ink : '#fff', borderRadius: 999, padding: `${size * 0.15}px ${size * 0.6}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: ring ? `0 0 0 9px ${color}55` : undefined }}>{children}</div>
    </div>
  );
};

const DOCKX = [1200, 1470];
const DK = [7, 11];
/** Finished clue chips docked top right. */
const Dock: React.FC<{ n: number; vals: string[]; starts?: number[]; out?: number }> = ({ n, vals, starts = [], out }) => (
  <>
    {DK.slice(0, n).map((m, i) => (
      <Chp key={i} cx={DOCKX[i]} y={36} color={COL[m]} start={starts[i] ?? -100} out={out} size={48}>
        ÷{m} → {vals[i]}
      </Chp>
    ))}
  </>
);

const Hdr: React.FC = () => <Row x={640} y={28} tex={r`2^N\div 77`} size={48} />;

// ---------- the doubling wheel ----------
const Wheel: React.FC<{ m: number; loop: number[]; cx?: number; cy?: number; R?: number; nr?: number; fs?: number; starts: number[]; retStart: number; hi?: { k: number; start: number }[]; plain?: boolean }> = ({ m, loop, cx = 600, cy = 485, R = 250, nr = 46, fs = 48, starts, retStart, hi, plain }) => {
  const f = useCurrentFrame();
  const n = loop.length;
  const color = COL[m];
  const P = (k: number): [number, number] => [cx + R * Math.sin((2 * Math.PI * k) / n), cy - R * Math.cos((2 * Math.PI * k) / n)];
  const act = hi ? hi.filter((h) => f >= h.start - 5).slice(-1)[0] : undefined;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={plain ? 60 : 96} fontWeight={900} fill={color} opacity={0.9 * ease(f, starts[0], 10)}>÷{m}</text>
      {loop.map((_, k) => {
        const k2 = (k + 1) % n;
        const [x1, y1] = P(k);
        const [x2, y2] = P(k2);
        const L = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / L;
        const uy = (y2 - y1) / L;
        const g = nr + 6;
        const ax = x1 + ux * g;
        const ay = y1 + uy * g;
        const bx = x2 - ux * (g + 4);
        const by = y2 - uy * (g + 4);
        const o = ease(f, k < n - 1 ? starts[k2] : retStart, 10);
        if (o <= 0.01) return null;
        const hx = bx - ux * 16;
        const hy = by - uy * 16;
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const dx = cx - mx;
        const dy = cy - my;
        const dl = (Math.hypot(dx, dy) || 1) * (n === 3 ? -1 : 1);
        return (
          <g key={k} opacity={o}>
            <line x1={ax} y1={ay} x2={hx} y2={hy} stroke={color} strokeWidth={plain ? 4 : 6} strokeLinecap="round" />
            <polygon points={`${bx},${by} ${hx - uy * 10},${hy + ux * 10} ${hx + uy * 10},${hy - ux * 10}`} fill={color} />
            {k === 0 && !plain && (
              <text x={mx + (dx / dl) * 38} y={my + (dy / dl) * 38} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={color}>×2</text>
            )}
          </g>
        );
      })}
      {loop.map((v, k) => {
        const [x, y] = P(k);
        const s = ease(f, starts[k], 10);
        if (s <= 0.01) return null;
        const hp = act && act.k === k ? ease(f, act.start, 10) : 0;
        const on = hp > 0.5;
        const sx = cx + (R + nr + 42) * Math.sin((2 * Math.PI * k) / n);
        const sy = cy - (R + nr + 42) * Math.cos((2 * Math.PI * k) / n);
        return (
          <g key={k} opacity={s} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * s}) translate(${-x} ${-y})`}>
            {hp > 0 && <circle cx={x} cy={y} r={nr + 12} fill="none" stroke={color} strokeWidth={8} opacity={hp * 0.5} />}
            <circle cx={x} cy={y} r={nr} fill={plain ? `${color}55` : on ? color : '#fff'} stroke={color} strokeWidth={6} />
            {!plain && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={on ? '#fff' : C.ink}>{v}</text>}
            {!plain && <text x={sx} y={sy} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={SLATE}>{k + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};
const L7 = [2, 4, 1];
const L11 = [2, 4, 8, 5, 10, 9, 7, 3, 6, 1];

// ---------- a row of columns (powers / endings) ----------
const Strip: React.FC<{ x0: number; dx?: number; y: number; heads: string[]; cells: string[]; start: number[]; hi?: number[]; hiAt?: number; hiColor?: string; headSize?: number; cellSize?: number; w?: number; out?: number }> = ({ x0, dx = 200, y, heads, cells, start, hi = [], hiAt = NEVER, hiColor = T30, headSize = 52, cellSize = 56, w = 150, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cells.map((c, i) => {
        const on = hi.includes(i) && f >= hiAt;
        return (
          <div key={i}>
            <Row x={x0 + i * dx} y={y} tex={heads[i]} size={headSize} start={start[i]} out={out} color={C.muted} />
            <Bx x={x0 + i * dx - w / 2} y={y + 80} w={w} h={104} text={<Tex tex={c} size={cellSize} />} border={on ? hiColor : C.ink} fill={on ? `${hiColor}33` : '#fff'} size={cellSize} start={start[i] + 4} out={out} glow={on ? `${hiColor}55` : undefined} />
          </div>
        );
      })}
    </>
  );
};
/** Return arrow under a Strip, from the last column back to the first. */
const Ret: React.FC<{ x0: number; dx?: number; n: number; y: number; start: number; color: string; out?: number }> = ({ x0, dx = 200, n, y, start, color, out }) => {
  const xa = x0 + (n - 1) * dx;
  return (
    <Fx start={start} out={out}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <path d={`M ${xa} ${y} Q ${(x0 + xa) / 2} ${y + 90} ${x0 + 6} ${y + 6}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${x0},${y} ${x0 + 24},${y + 8} ${x0 + 8},${y + 28}`} fill={color} />
      </svg>
    </Fx>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; h: number; size: number; tex?: string; start?: number; textSize?: number; hlAt?: number; remAt?: number; noText?: boolean }> = ({ x, y, w, h, size, tex = TOWER, start, textSize = 54, hlAt = NEVER, remAt = -100, noText }) => {
  const f = useCurrentFrame();
  const hs = ease(f, hlAt, 18);
  const body = tex.replace('2^{2026}', hlAt < NEVER ? c30('2^{2026}') : '2^{2026}');
  return (
    <Card x={x} y={y} w={w} h={h} start={start}>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {!noText && <div style={{ fontSize: textSize, fontWeight: 700 }}>What is the remainder when</div>}
        <div style={{ whiteSpace: 'nowrap', opacity: 1 }}>
          <Tex tex={hs > 0.5 ? body : tex} size={size} />
        </div>
        <div style={{ fontSize: textSize, fontWeight: 700, opacity: ease(f, remAt, 10) }}>
          is divided by <Tex tex="77" size={textSize} />?
        </div>
      </div>
    </Card>
  );
};
const CH = ['2', '4', '5', '9', '16'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number; lit?: number; litAt?: number }> = ({ x, y, start, size = 60, w = 320, gap = 24, lit = -1, litAt = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const on = i === lit && f >= litAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: on ? OKG : C.card, color: on ? '#fff' : C.ink, border: '5px solid transparent', borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {on ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const BEANS = [1, 2, 4, 8];
const GX = [260, 560, 900, 1300];
const GL = ['start', 'day 1', 'day 2', 'day 3'];
const Bean: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <ellipse cx={x} cy={y} rx={20} ry={28} fill="#8fd47a" stroke="#3a9a4a" strokeWidth={4} transform={`rotate(-20 ${x} ${y})`} />
);
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const gs = [4, t(0, 0.3), t(0, 0.5), t(0, 0.7)];
  const p0 = t(1, 0.6);
  const pulse = f >= p0 ? 1 + 0.08 * Math.max(0, Math.sin((f - p0) / 5)) : 1;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        {BEANS.map((n, g) => {
          const o = ease(f, gs[g], 10);
          const cols = Math.min(n, 4);
          return (
            <g key={g} opacity={o}>
              {Array.from({ length: n }, (_, k) => (
                <Bean key={k} x={GX[g] + ((k % 4) - (cols - 1) / 2) * 56} y={290 + Math.floor(k / 4) * 66} />
              ))}
              {g < 3 && (
                <g opacity={ease(f, gs[g + 1] - 4, 8)}>
                  <line x1={(GX[g] + GX[g + 1]) / 2 - 48} y1={330} x2={(GX[g] + GX[g + 1]) / 2 + 40} y2={330} stroke={T11} strokeWidth={6} strokeLinecap="round" />
                  <polygon points={`${(GX[g] + GX[g + 1]) / 2 + 56},330 ${(GX[g] + GX[g + 1]) / 2 + 34},318 ${(GX[g] + GX[g + 1]) / 2 + 34},342`} fill={T11} />
                  <text x={(GX[g] + GX[g + 1]) / 2} y={290} textAnchor="middle" fontSize={44} fontWeight={900} fill={T11}>×2</text>
                </g>
              )}
              <text x={GX[g]} y={445} textAnchor="middle" fontSize={44} fontWeight={800} fill={SLATE}>{GL[g]}</text>
            </g>
          );
        })}
      </svg>
      <Say x={1560} y={290} w={160} size={80} weight={900} color={C.muted} start={t(0, 0.85)} align="center">…</Say>
      {[300, 600, 900].map((cx, i) => (
        <Bx key={i} x={cx - 110} y={560} w={220} h={150} text="77" border={C.ink} fill={C.primarySoft} size={72} start={t(1, 0.1 + i * 0.12)} />
      ))}
      <Say x={1160} y={575} w={120} size={80} weight={900} color={C.muted} start={t(1, 0.45)} align="center">…</Say>
      <div style={{ position: 'absolute', left: 1430, top: 560, transform: `scale(${pulse})` }}>
        <Bx x={0} y={0} w={260} h={150} text="?" border={T11} size={96} color={T11} start={t(1, 0.5)} dashed />
      </div>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={100} y={110} w={1720} h={410} size={130} start={6} hlAt={t(0, 0.6)} remAt={6} />
      <Chs x={92} y={590} start={(i) => t(2, 0.15 + i * 0.12)} size={60} w={320} gap={24} />
      <Say x={960} y={730} w={1000} start={t(3, 0.1)} size={72} weight={900} color={C.blue} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row x={960} y={120} tex={`2^{\\left(${c30('2^{2026}')}\\right)}`} size={130} start={4} out={t(0, 0.4)} />
      <Row x={960} y={120} tex={`2^{${c30('N')}}`} size={130} start={t(0, 0.4)} />
      <Row x={620} y={350} tex={`N = 2^{2026}`} size={80} start={t(0, 0.3)} />
      <Chp cx={1400} y={362} color={T30} size={48} start={t(0, 0.55)}>days of doubling</Chp>
      <Pl cx={960} y={500} start={t(1, 0.2)} color={SLATE} size={56}>N has 610 digits</Pl>
      <Say x={960} y={620} w={900} start={t(2, 0.1)} size={52} weight={900} align="center" color={T11}>the leftover is small</Say>
      <Bx x={260} y={705} w={1400} h={40} border={C.line} fill={C.card} start={t(2, 0.15)} />
      <Say x={260} y={758} w={200} start={t(2, 0.2)} size={52} weight={900}>0</Say>
      <Say x={1660} y={758} w={200} start={t(2, 0.2)} size={52} weight={900} align="center">76</Say>
      <Say x={960} y={758} w={400} start={t(2, 0.25)} size={52} weight={900} align="center" color={T11}>? leftover</Say>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1130} h={330} size={110} textSize={46} remAt={0} />
    <Chs x={80} y={480} start={() => -100} size={44} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== s1-split ==============================
const Split: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const gx = 200;
  const gy = 250;
  const sp = 62;
  const out2 = t(2, 0);
  return (
    <>
      <Bx x={580} y={135} w={760} h={120} text="77" border={C.ink} size={80} start={4} out={t(0, 0.4)} />
      <Bx x={480} y={135} w={350} h={120} text="7" border={T7} fill={T7} color="#fff" size={80} start={t(0, 0.45)} out={t(1, 0)} />
      <Bx x={830} y={135} w={550} h={120} text="11" border={T11} fill={T11} color="#fff" size={80} start={t(0, 0.5)} out={t(1, 0)} />
      <Row x={960} y={280} tex={`77 = ${c7('7')}\\times ${c11('11')}`} size={84} start={t(0, 0.7)} out={t(1, 0)} />
      {/* dot grid: 11 columns of 7 */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(useCurrentFrame(), out2, 10) }}>
        {Array.from({ length: 11 }, (_, c) =>
          Array.from({ length: 7 }, (_, rr) => <circle key={`${c}-${rr}`} cx={gx + c * sp} cy={gy + rr * sp} r={17} fill={C.line} opacity={ease(useCurrentFrame(), t(1, 0.02), 8)} />),
        )}
        {Array.from({ length: 11 }, (_, c) => {
          const o = ease(useCurrentFrame(), t(1, 0.08 + c * 0.03), 8) * (1 - ease(useCurrentFrame(), t(1, 0.5), 8));
          return <rect key={c} x={gx + c * sp - 26} y={gy - 26} width={52} height={6 * sp + 52} rx={20} fill="none" stroke={T7} strokeWidth={5} opacity={o} />;
        })}
        {Array.from({ length: 7 }, (_, rr) => {
          const o = ease(useCurrentFrame(), t(1, 0.55 + rr * 0.05), 8);
          return <rect key={rr} x={gx - 26} y={gy + rr * sp - 26} width={10 * sp + 52} height={52} rx={20} fill="none" stroke={T11} strokeWidth={5} opacity={o} />;
        })}
      </svg>
      <Pl cx={1400} y={330} start={t(1, 0.1)} color={T7} size={52} out={t(1, 0.5)}>11 columns of 7</Pl>
      <Pl cx={1400} y={330} start={t(1, 0.55)} color={T11} size={52} out={out2}>7 rows of 11</Pl>
      <Row x={960} y={180} tex={r`2^N - 77 - 77 - \cdots`} size={92} start={t(2, 0.15)} />
      <Pl cx={960} y={340} start={t(2, 0.4)} color={SLATE} size={60}>→ our leftover</Pl>
      <Chp cx={640} y={500} color={T7} start={t(2, 0.6)} size={60}>÷7: same</Chp>
      <Chp cx={1280} y={500} color={T11} start={t(2, 0.75)} size={60}>÷11: same</Chp>
    </>
  );
};

// ============================== s1-seven ==============================
const Seven: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const x0 = 1260;
  const dx = 160;
  const hs = ['2^1', '2^2', '2^3', '2^4'];
  const tx = [t(3, 0.2), t(3, 0.4), t(3, 0.6), t(3, 0.8)];
  return (
    <>
      <Hdr />
      <Dock n={1} vals={['2']} starts={[t(5, 0.15)]} />
      <Say x={1060} y={120} w={800} start={t(0, 0.1)} size={44} color={T7}>÷7: double, keep the remainder</Say>
      <Wheel m={7} loop={L7} starts={[t(1, 0.1), t(1, 0.25), t(1, 0.45)]} retStart={t(1, 0.75)} hi={[{ k: 0, start: t(4, 0.5) }]} />
      <Row x={1060} y={220} tex={`8 = 7 + 1 \\to \\text{leaves } ${c7('1')}`} size={56} start={t(1, 0.5)} out={t(2, 0)} />
      <Row x={1060} y={340} tex={`1 + 1 = 2`} size={64} start={t(1, 0.8)} out={t(2, 0)} />
      <Chp cx={1400} y={250} color={T7} start={t(2, 0.2)} size={56} out={t(3, 0)}>3 steps</Chp>
      <Row x={1400} y={400} tex={r`N\div 3\to ?`} size={72} start={t(2, 0.6)} out={t(3, 0)} />
      <Say x={1060} y={382} w={170} start={t(3, 0.15)} size={44} weight={900} color={C.muted} align="center">÷3 →</Say>
      <Strip x0={x0} dx={dx} y={300} w={130} heads={hs} cells={['2', '1', '2', '1']} start={tx} hi={[1, 3]} hiAt={t(4, 0.15)} hiColor={T7} />
      <Row x={1400} y={540} tex={`2^{2026}\\to ${c7('1')}`} size={72} start={t(4, 0.35)} />
      <Chp cx={1400} y={660} color={T7} start={t(4, 0.45)} size={52}>even → 1</Chp>
    </>
  );
};

// ============================== s1-eleven ==============================
const Eleven: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const x0 = 1190;
  const dx = 190;
  const o4 = t(4, 0);
  return (
    <>
      <Hdr />
      <Dock n={2} vals={['2', '5']} starts={[-100, t(5, 0.15)]} />
      <Say x={1060} y={120} w={800} start={t(0, 0.05)} size={44} color={T11}>÷11: ten steps to reach 1</Say>
      <Wheel m={11} loop={L11} starts={L11.map((_, k) => t(0, 0.06 + k * 0.07))} retStart={t(0, 0.8)} hi={[{ k: 9, start: t(0, 0.82) }, { k: 0, start: t(4, 0.5) }, { k: 1, start: t(4, 0.62) }, { k: 2, start: t(4, 0.74) }, { k: 3, start: t(4, 0.86) }]} />
      <Chp cx={1400} y={240} color={T11} start={t(0, 0.85)} size={52} out={t(1, 0)}>10 steps</Chp>
      <Row x={1400} y={250} tex={r`N\div 10\to \text{last digit of }N`} size={56} start={t(1, 0.2)} out={t(2, 0)} />
      <Strip x0={x0} dx={dx} y={220} w={150} heads={['1st', '2nd', '3rd', '4th']} headSize={44} cells={[r`\ldots 2`, r`\ldots 4`, r`\ldots 8`, r`\ldots 6`]} cellSize={52} start={[t(2, 0.35), t(2, 0.5), t(2, 0.65), t(2, 0.8)]} hi={[1]} hiAt={t(3, 0.55)} hiColor={T11} out={o4} />
      <Ret x0={x0} dx={dx} n={4} y={420} start={t(2, 0.9)} color={T11} out={o4} />
      <Row x={1400} y={580} tex={r`2026 = 506\times 4 + 2`} size={64} start={t(3, 0.15)} out={o4} />
      <Chp cx={1400} y={690} color={T11} start={t(3, 0.7)} size={52} out={o4}>N ends in 4</Chp>
      <Row x={1400} y={300} tex={`8 + 8 - 11 = ${c11('5')}`} size={72} start={t(4, 0.84)} />
      <Chp cx={1400} y={450} color={T11} start={t(4, 0.9)} size={52}>step 4 → leaves 5</Chp>
    </>
  );
};

// ============================== s1-match ==============================
const Match: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const c16 = t(1, 0.78);
  return (
    <>
      <Chp cx={740} y={125} color={T7} start={-100} size={56}>÷7 → 2</Chp>
      <Chp cx={1280} y={125} color={T11} start={-100} size={56} ring>÷11 → 5</Chp>
      <Bx x={200} y={340} w={200} h={110} text="5" border={C.ink} size={64} start={t(0, 0.2)} />
      <Chp cx={300} y={480} color={T11} start={t(0, 0.4)} size={42} out={t(1, 0.2)}>÷11 → 5 ✓</Chp>
      <Chp cx={300} y={560} color={RED} start={t(0, 0.7)} size={42} out={t(1, 0.2)}>÷7 → 5 ✗ (want 2)</Chp>
      {/* +11 arc */}
      <Fx start={t(1, 0.15)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 410 330 Q 500 250 590 330" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <polygon points="590,330 566,320 572,346" fill={C.ink} />
        </svg>
      </Fx>
      <Say x={500} y={222} w={160} start={t(1, 0.2)} size={46} weight={900} color={T11} align="center">+11</Say>
      <Bx x={600} y={340} w={200} h={110} text="" border={C.muted} size={64} start={t(1, 0.2)} out={c16} dashed />
      <Bx x={600} y={340} w={200} h={110} text="16" border={f >= t(4, 0.1) ? OKG : C.ink} fill={f >= t(4, 0.1) ? OKG : '#fff'} color={f >= t(4, 0.1) ? '#fff' : C.ink} size={64} start={c16} />
      <Chp cx={700} y={480} color={T11} start={t(1, 0.82)} size={42}>÷11 → 5 ✓</Chp>
      <Chp cx={700} y={560} color={T7} start={t(2, 0.55)} size={42}>÷7 → 2 ✓</Chp>
      <Row x={700} y={650} tex={`16 = ${c7('2\\times 7')} + 2`} size={60} start={t(2, 0.2)} out={t(3, 0)} />
      <Row x={960} y={650} tex={`77 = ${c7('7')}\\times ${c11('11')}`} size={60} start={t(3, 0.15)} />
      <Fx start={t(3, 0.4)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 810 330 Q 930 240 1050 330" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <polygon points="1050,330 1026,320 1032,346" fill={C.ink} />
        </svg>
      </Fx>
      <Say x={930} y={217} w={160} start={t(3, 0.45)} size={46} weight={900} align="center">+77</Say>
      <Bx x={1100} y={340} w={200} h={110} text="93" border={GREYT} color={GREYT} size={64} start={t(3, 0.55)} />
      <Chp cx={1200} y={480} color={GREYT} start={t(3, 0.7)} size={40}>too big, over 76</Chp>
      <Pl cx={1620} y={350} start={t(4, 0.15)} color={OKG} size={64}>remainder 16</Pl>
      <Chs x={92} y={735} start={() => -100} size={56} w={320} gap={24} lit={4} litAt={t(4, 0.25)} />
      <Chime at={t(4, 0.95)} />
    </>
  );
};

// ============================== s2-loop ==============================
const tx0 = (k: number) => 200 + 50 * k;
const Loop: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const TY = 330;
  const l30 = t(2, 0.15);
  return (
    <>
      <Hdr />
      <Say x={960} y={120} w={900} start={t(0, 0.1)} size={64} weight={900} align="center">÷77: one loop?</Say>
      <div style={{ position: 'absolute', left: tx0(0), top: TY - 3, width: 1500, height: 6, background: C.line, borderRadius: 3, opacity: ease(f, t(0, 0.2), 10) }} />
      <Say x={tx0(0) - 40} y={TY + 20} w={80} size={40} color={C.muted} start={t(0, 0.2)} align="center">0</Say>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        {Array.from({ length: 10 }, (_, i) => {
          const k = 3 * (i + 1);
          const o = ease(f, t(1, 0.03 + i * 0.045), 8);
          return (
            <g key={k} opacity={o}>
              <line x1={tx0(k)} y1={TY - 36} x2={tx0(k)} y2={TY} stroke={T7} strokeWidth={8} strokeLinecap="round" />
              <text x={tx0(k)} y={TY - 52} textAnchor="middle" fontSize={48} fontWeight={800} fill={T7}>{k}</text>
            </g>
          );
        })}
        {[10, 20, 30].map((k, i) => {
          const o = ease(f, t(1, 0.55 + i * 0.12), 8);
          return (
            <g key={k} opacity={o}>
              <line x1={tx0(k)} y1={TY} x2={tx0(k)} y2={TY + 36} stroke={T11} strokeWidth={8} strokeLinecap="round" />
              <text x={tx0(k)} y={TY + 82} textAnchor="middle" fontSize={48} fontWeight={800} fill={T11}>{k}</text>
            </g>
          );
        })}
        <circle cx={tx0(30)} cy={TY} r={34} fill="none" stroke={T30} strokeWidth={9} opacity={ease(f, l30, 10)} />
      </svg>
      <Chp cx={600} y={470} color={T7} start={t(2, 0.5)} size={52}>÷7 → 1</Chp>
      <Chp cx={1100} y={470} color={T11} start={t(2, 0.7)} size={52}>÷11 → 1</Chp>
      <Row x={560} y={600} tex={`2^{30} - 1`} size={80} start={t(3, 0.1)} />
      <Chp cx={1100} y={615} color={T7} start={t(3, 0.4)} size={44}>÷7 ✓</Chp>
      <Chp cx={1330} y={615} color={T11} start={t(3, 0.55)} size={44}>÷11 ✓</Chp>
      <Chp cx={1590} y={615} color={OKG} start={t(3, 0.7)} size={44}>÷77 ✓</Chp>
      <Chp cx={960} y={735} color={T30} start={t(4, 0.3)} size={52}>
        <Tex tex={r`2^{30}\to \text{leaves }1`} size={56} color="#1a2233" />
      </Chp>
    </>
  );
};

// ============================== s2-shrink ==============================
const Shrink: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const x0 = 540;
  const dx = 280;
  const hs = ['2^1', '2^2', '2^3', '2^4'];
  const out3 = t(3, 0);
  return (
    <>
      <Hdr />
      <Row x={960} y={120} tex={r`N - 30 - 30 - \cdots \to ?`} size={80} start={t(0, 0.2)} out={t(2, 0.5)} />
      <Row x={960} y={120} tex={`N = ${c30('30 + 30 + \\cdots + 30')} + 4`} size={80} start={t(2, 0.55)} />
      <Strip x0={x0} dx={dx} y={250} heads={hs} cells={['2', '4', '8', '16']} start={[t(1, 0.3), t(1, 0.4), t(1, 0.5), t(1, 0.62)]} hi={[1]} hiAt={t(2, 0.55)} hiColor={T30} out={out3} />
      <Ret x0={x0} dx={dx} n={4} y={470} start={t(1, 0.8)} color={T30} out={out3} />
      <Row x={960} y={550} tex={r`32 = 30 + 2 \to 2`} size={60} start={t(1, 0.82)} out={t(2, 0)} />
      <Chp cx={1700} y={290} color={T30} start={t(2, 0.15)} size={52} out={out3}>4 steps</Chp>
      <Row x={960} y={580} tex={r`2026 = 506\times 4 + 2`} size={64} start={t(2, 0.3)} out={out3} />
      <Row x={960} y={250} tex={`2^N = ${c30('2^{30}')}\\times\\cdots\\times ${c30('2^{30}')}\\times 2^4`} size={72} start={t(3, 0.1)} />
      <Chp cx={765} y={360} color={T30} start={t(3, 0.45)} size={40}>leaves 1</Chp>
      <Chp cx={1190} y={360} color={T30} start={t(3, 0.6)} size={40}>leaves 1</Chp>
      <Row x={960} y={440} tex={`2^4 = ${cOK('16')}`} size={80} start={t(4, 0.15)} />
      <Card x={310} y={590} w={1300} h={110} start={t(5, 0.15)} color={T30}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>3 steps and 10 steps meet at 30</div>
      </Card>
      <Chs x={92} y={725} start={() => t(4, 0.1)} size={56} w={320} gap={24} lit={4} litAt={t(4, 0.8)} />
      <Chime at={t(4, 0.95)} />
    </>
  );
};

// ============================== traps ==============================
type Cell = { txt: string; st: 'ok' | 'bad' | 'grey'; at: number };
const TX = 80;
const TY = 130;
const TW = [250, 230, 230, 900];
const ROWH = 92;
const TRow: React.FC<{ i: number; label: string; start: number; cells: Cell[]; need?: boolean }> = ({ i, label, start, cells, need }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  if ((s.opacity as number) <= 0.01) return null;
  const col = (st: Cell['st']) => (st === 'ok' ? OKG : st === 'bad' ? RED : GREYT);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY + 66 + i * ROWH, width: TW.reduce((a, b) => a + b, 0), height: ROWH - 8, display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderRadius: 16, background: need ? C.violetSoft : '#fff', border: `3px solid ${need ? 'transparent' : C.line}`, fontSize: 54, fontWeight: 900, opacity: s.opacity, transform: s.transform as string, whiteSpace: 'nowrap' }}>
      <div style={{ width: TW[0], textAlign: 'center', color: need ? C.violet : C.ink }}>{label}</div>
      {cells.map((c, k) => (
        <div key={k} style={{ width: TW[k + 1], textAlign: 'center', color: need ? C.violet : col(c.st), opacity: ease(f, c.at, 8) }}>
          {c.txt}
          {c.st === 'ok' ? ' ✓' : c.st === 'bad' ? ' ✗' : ''}
        </div>
      ))}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const hs = fadeUp(f, 6);
  const ry = (i: number) => TY + 66 + i * ROWH + 12;
  const NX = TX + TW[0] + TW[1] + TW[2] + TW[3] / 2;
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: TW.reduce((a, b) => a + b, 0), height: 62, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 900, borderBottom: `4px solid ${C.line}`, opacity: hs.opacity, transform: hs.transform as string }}>
        <div style={{ width: TW[0], textAlign: 'center', color: C.muted }}>choice</div>
        <div style={{ width: TW[1], textAlign: 'center', color: T7 }}>÷7</div>
        <div style={{ width: TW[2], textAlign: 'center', color: T11 }}>÷11</div>
      </div>
      <TRow i={0} label="need" need start={6} cells={[{ txt: '2', st: 'grey', at: 8 }, { txt: '5', st: 'grey', at: 10 }]} />
      <TRow i={1} label="A  2" start={t(0, 0.05)} cells={[{ txt: '2', st: 'ok', at: t(0, 0.45) }, { txt: '2', st: 'bad', at: t(0, 0.75) }]} />
      <TRow i={2} label="C  5" start={t(1, 0.05)} cells={[{ txt: '5', st: 'bad', at: t(1, 0.5) }, { txt: '5', st: 'ok', at: t(1, 0.75) }]} />
      <TRow i={3} label="B  4" start={t(2, 0.05)} cells={[{ txt: '4', st: 'bad', at: t(2, 0.35) }, { txt: '4', st: 'bad', at: t(2, 0.55) }]} />
      <TRow i={4} label="D  9" start={t(3, 0.05)} cells={[{ txt: '2', st: 'ok', at: t(4, 0.55) }, { txt: '9', st: 'bad', at: t(4, 0.7) }]} />
      <Row x={NX} y={ry(3)} tex={`N \\text{ leaves } 4 \\to \\text{still need } 2^4`} size={50} start={t(2, 0.6)} />
      <Row x={NX} y={ry(4)} tex={`2026 = 67\\times 30 + 16`} size={52} start={t(3, 0.45)} out={t(4, 0)} />
      <Row x={NX} y={ry(4)} tex={`2^{16} = 65536 = 851\\times 77 + 9`} size={50} start={t(4, 0.15)} />
      <Pl cx={560} y={720} start={t(4, 0.6)} color={RED} size={46}>− 30s from 2026 ✗</Pl>
      <Pl cx={1300} y={720} start={t(4, 0.8)} color={OKG} size={46}>− 30s from N ✓</Pl>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={260} y={110} w={1400} h={400} start={4}>
        <div />
      </Card>
      <Row x={960} y={140} tex={TOWER} size={130} start={4} out={t(0, 0.45)} />
      <Row x={960} y={140} tex={`2^{\\left(2^{${c30('2027')}}\\right)}`} size={130} start={t(0, 0.5)} />
      <Pl cx={960} y={400} start={t(1, 0.15)} color={T11} size={56}>÷ 77 → remainder ?</Pl>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130} h={330}>
      <div />
    </Card>
    <Row x={645} y={130} tex={TOWER7} size={110} />
    <Pl cx={645} y={330} color={T11} size={52}>÷ 77 → remainder ?</Pl>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const x0 = 540;
  const dx = 280;
  return (
    <>
      <Hdr />
      <Strip x0={x0} dx={dx} y={110} heads={['2^1', '2^2', '2^3', '2^4']} cells={['2', '4', '8', '16']} start={[t(0, 0.1), t(0, 0.2), t(0, 0.3), t(0, 0.4)]} hi={[2]} hiAt={t(1, 0.2)} hiColor={T30} />
      <Row x={960} y={340} tex={r`2027 = 506\times 4 + 3`} size={64} start={t(0, 0.55)} />
      <Row x={960} y={440} tex={`N = ${c30('30 + \\cdots + 30')} + 8`} size={64} start={t(1, 0.4)} />
      <Row x={560} y={545} tex={`2^8 = 256`} size={68} start={t(2, 0.3)} />
      <Row x={1300} y={545} tex={`3\\times 77 = 231`} size={68} start={t(3, 0.2)} />
      <Row x={960} y={650} tex={`256 - 231 = ${cOK('25')}`} size={80} start={t(3, 0.78)} />
      <Chime at={t(3, 0.97)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const out1 = t(1, 0);
  return (
    <>
      <Fx start={t(0, 0.1)} out={out1}>
        <Wheel m={11} loop={L11} cx={540} cy={460} R={190} nr={26} starts={L11.map((_, k) => t(0, 0.1 + k * 0.03))} retStart={t(0, 0.5)} plain />
      </Fx>
      <Say x={900} y={400} w={900} start={t(0, 0.45)} size={72} weight={900} out={out1}>power ÷ loop length</Say>
      <Chp cx={700} y={250} color={T7} start={t(1, 0.15)} size={64}>÷7 → 2</Chp>
      <Chp cx={1220} y={250} color={T11} start={t(1, 0.3)} size={64}>÷11 → 5</Chp>
      <Say x={960} y={370} w={200} start={t(1, 0.5)} size={80} weight={900} color={C.muted} align="center">↓</Say>
      <Pl cx={960} y={500} start={t(1, 0.6)} color={OKG} size={90}>remainder 16</Pl>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-split': Split,
  's1-seven': Seven,
  's1-eleven': Eleven,
  's1-match': Match,
  's2-loop': Loop,
  's2-shrink': Shrink,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Tame This</span>, <span key="b" style={{ color: C.red }}>Tower!</span>]}>
    <div style={{ position: 'relative', width: 680, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={TOWER} size={185} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 10 }}>
        <div style={{ background: T30, color: C.ink, borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>÷ 77</div>
        <div style={{ width: 130, height: 130, boxSizing: 'border-box', border: `8px dashed ${C.violet}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.violet }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
