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
const T13 = '#f59e0b';
const OKG = C.green;
const GREYT = '#9aa0ad';
const COL: Record<number, string> = { 7: T7, 11: T11, 13: T13 };
const c7 = (s: string) => `{\\color{${T7}}${s}}`;
const c11 = (s: string) => `{\\color{${T11}}${s}}`;
const c13 = (s: string) => `{\\color{${T13}}${s}}`;
const cOK = (s: string) => `{\\color{${OKG}}${s}}`;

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

/** Colored pill centred on cx. dark = dark text (orange). */
const Chp: React.FC<{ cx: number; y: number; color: string; start?: number; out?: number; size?: number; ring?: boolean; children: React.ReactNode }> = ({ cx, y, color, start = -100, out, size = 44, ring, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  const o = Math.min(1, p * 2) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  const dark = color === T13;
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${p})`, opacity: o }}>
      <div style={{ background: color, color: dark ? C.ink : '#fff', borderRadius: 999, padding: `${size * 0.15}px ${size * 0.6}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: ring ? `0 0 0 9px ${color}55` : undefined }}>{children}</div>
    </div>
  );
};

const DOCKX = [1010, 1260, 1510];
const DK = [7, 11, 13];
/** Finished clue chips docked top right. */
const Dock: React.FC<{ n: number; vals: string[]; starts?: number[]; out?: number; ok?: boolean }> = ({ n, vals, starts = [], out, ok }) => (
  <>
    {DK.slice(0, n).map((m, i) => (
      <Chp key={i} cx={DOCKX[i]} y={36} color={ok ? OKG : COL[m]} start={starts[i] ?? -100} out={out} size={38}>
        ÷{m} → {vals[i]}
        {ok ? ' ✓' : ''}
      </Chp>
    ))}
  </>
);

const Hdr: React.FC = () => <Row x={640} y={28} tex={r`2^{100}\div 1001`} size={42} />;

// ---------- the doubling wheel ----------
const Wheel: React.FC<{ m: number; loop: number[]; cx?: number; cy?: number; R?: number; nr?: number; fs?: number; starts: number[]; retStart: number; hi?: { k: number; start: number }; plain?: boolean }> = ({ m, loop, cx = 620, cy = 480, R = 250, nr = 46, fs = 48, starts, retStart, hi, plain }) => {
  const f = useCurrentFrame();
  const n = loop.length;
  const color = COL[m];
  const dark = m === 13;
  const P = (k: number): [number, number] => [cx + R * Math.sin((2 * Math.PI * k) / n), cy - R * Math.cos((2 * Math.PI * k) / n)];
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
        const dl = (Math.hypot(dx, dy) || 1) * (n === 3 ? -1 : 1); // 3 nodes: ×2 outside, clear of the big ÷7
        return (
          <g key={k} opacity={o}>
            <line x1={ax} y1={ay} x2={hx} y2={hy} stroke={color} strokeWidth={plain ? 4 : 6} strokeLinecap="round" />
            <polygon points={`${bx},${by} ${hx - uy * 10},${hy + ux * 10} ${hx + uy * 10},${hy - ux * 10}`} fill={color} />
            {k === 0 && !plain && (
              <text x={mx + (dx / dl) * 38} y={my + (dy / dl) * 38} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={900} fill={color}>×2</text>
            )}
          </g>
        );
      })}
      {loop.map((v, k) => {
        const [x, y] = P(k);
        const s = ease(f, starts[k], 10);
        if (s <= 0.01) return null;
        const hp = hi && hi.k === k ? ease(f, hi.start, 10) : 0;
        const on = hp > 0.5;
        const sx = cx + (R + nr + 42) * Math.sin((2 * Math.PI * k) / n);
        const sy = cy - (R + nr + 42) * Math.cos((2 * Math.PI * k) / n);
        return (
          <g key={k} opacity={s} transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * s}) translate(${-x} ${-y})`}>
            {hp > 0 && <circle cx={x} cy={y} r={nr + 12} fill="none" stroke={color} strokeWidth={8} opacity={hp * 0.5} />}
            <circle cx={x} cy={y} r={nr} fill={plain ? `${color}55` : on ? color : '#fff'} stroke={color} strokeWidth={6} />
            {!plain && <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={on && !dark ? '#fff' : C.ink}>{v}</text>}
            {!plain && <text x={sx} y={sy} textAnchor="middle" dominantBaseline="central" fontSize={40} fontWeight={800} fill={SLATE}>{k + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question text + choices ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' });
const QP: React.FC<{ size?: number; m0?: number; m0b?: number; m1?: number }> = ({ size = 54, m0 = NEVER, m0b = NEVER, m1 = NEVER }) => {
  const f = useCurrentFrame();
  const col = f >= m1;
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
      What is the remainder when <span style={hl(ease(f, m0, 18))}><Tex tex="2^{100}" size={size} /></span> is divided by <span style={hl(ease(f, m0b, 18))}><Tex tex="1001" size={size} /></span>{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex={col ? `= ${c7('7')}\\cdot ${c11('11')}\\cdot ${c13('13')}` : r`= 7\cdot 11\cdot 13`} size={size} />?</span>
    </div>
  );
};
const CH = ['2', '53', '443', '562', '947'];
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
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const p0 = t(1, 0.05);
  const pulse = f >= p0 ? 1 + 0.1 * Math.max(0, Math.sin((f - p0) / 5)) : 1;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 230, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
        <Tex tex={r`2^{100}\div 1001\to`} size={120} />
        <span style={{ fontSize: 104, fontWeight: 900, color: f >= p0 ? T11 : C.muted, transform: `scale(${pulse})`, display: 'inline-block' }}>remainder ?</span>
      </div>
      {Array.from({ length: 31 }, (_, k) => {
        const lit = ease(f, 6 + k * 3.2, 8);
        return <div key={k} style={{ position: 'absolute', left: 126 + k * 54, top: 520, width: 48, height: 72, boxSizing: 'border-box', borderRadius: 10, border: `5px solid ${lit > 0.5 ? T7 : C.line}`, background: lit > 0.5 ? C.primarySoft : '#fff', transform: `scale(${1 + 0.12 * Math.sin(lit * Math.PI)})` }} />;
      })}
      <Pl cx={960} y={640} start={t(0, 0.75)} color={SLATE} size={52}>31 digits</Pl>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={110} w={1720} start={6}>
        <div style={{ padding: '18px 40px' }}>
          <QP size={58} m0={t(0, 0.55)} m0b={t(0, 0.8)} m1={t(1, 0.45)} />
        </div>
      </Card>
      <Chs x={112} y={500} start={(i) => (i < 3 ? t(2, 0.08 + i * 0.25) : t(3, 0.08 + (i - 3) * 0.3))} />
      <Say x={960} y={720} w={1000} start={t(4, 0.1)} size={72} weight={900} color={C.blue} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row x={960} y={150} tex={r`2\times 2\times 2\times\cdots\times 2`} size={100} start={4} />
      <Fx start={t(0, 0.2)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 470 320 L 470 345 L 1450 345 L 1450 320 M 960 345 L 960 365" fill="none" stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        </svg>
      </Fx>
      <Pl cx={960} y={375} start={t(0, 0.25)} color={SLATE} size={52}>one hundred 2s</Pl>
      <Pl cx={960} y={480} start={t(0, 0.65)} color={T13} size={56}>− 1001 again and again</Pl>
      <Pl cx={960} y={590} start={t(1, 0.05)} color={T11} size={52}>remainder ?</Pl>
      <Bx x={260} y={690} w={1400} h={40} border={C.line} fill={C.card} start={t(1, 0.05)} />
      <Say x={260} y={745} w={200} start={t(1, 0.1)} size={52} weight={900}>0</Say>
      <Say x={1660} y={745} w={200} start={t(1, 0.1)} size={52} weight={900} align="center">1000</Say>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={110} w={1130}>
      <div style={{ padding: '14px 28px' }}>
        <QP size={46} />
      </div>
    </Card>
    <Chs x={80} y={440} start={() => -100} size={44} w={212} gap={12} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== s1-plan ==============================
const Plan: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const sx = [480, 960, 1440];
  return (
    <>
      <Bx x={410} y={130} w={1100} h={120} text="1001" border={C.ink} size={80} start={4} out={t(0, 0.5)} />
      {DK.map((m, i) => (
        <Bx key={m} x={sx[i] - 170} y={130} w={340} h={120} text={m} border={COL[m]} fill={COL[m]} color={m === 13 ? C.ink : '#fff'} size={80} start={t(0, 0.55 + i * 0.1)} />
      ))}
      <Row x={960} y={290} tex={`1001 = ${c7('7')}\\times 143 = ${c11('11')}\\times 91 = ${c13('13')}\\times 77`} size={60} start={t(1, 0.1)} />
      <Row x={480} y={470} tex="2^{100}" size={84} start={t(2, 0.05)} />
      <Say x={1440} y={470} w={600} start={t(2, 0.05)} size={66} weight={900} align="center">our answer</Say>
      {DK.map((m, i) => (
        <Chp key={`a${m}`} cx={225 + i * 255} y={620} color={COL[m]} start={t(2, 0.25 + i * 0.1)} size={40}>÷{m} → ?</Chp>
      ))}
      {DK.map((m, i) => (
        <Chp key={`b${m}`} cx={1185 + i * 255} y={620} color={COL[m]} start={t(2, 0.3 + i * 0.1)} size={40}>÷{m} → ?</Chp>
      ))}
      <Pl cx={960} y={700} start={t(2, 0.6)} color={OKG} size={52}>same</Pl>
    </>
  );
};

// ============================== s1-seven ==============================
const Seven: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Hdr />
      <Dock n={1} vals={['2']} starts={[t(3, 0.8)]} />
      <Say x={1060} y={170} w={780} start={t(0, 0.1)} size={56} color={T7}>÷7: double, keep the remainder</Say>
      <Wheel m={7} loop={[2, 4, 1]} starts={[t(1, 0.05), t(1, 0.2), t(1, 0.4)]} retStart={t(1, 0.7)} hi={{ k: 0, start: t(3, 0.55) }} />
      <Row x={1060} y={330} tex={`8 = 7 + 1 \\to \\text{leaves } ${c7('1')}`} size={56} start={t(1, 0.45)} />
      <Row x={1060} y={460} tex={r`100 = 33\times 3 + 1`} size={64} start={t(2, 0.35)} />
      <Say x={1060} y={590} w={780} start={t(3, 0.3)} size={52} weight={900}>step 1 → leaves 2</Say>
    </>
  );
};

// ============================== s1-eleven ==============================
const L11 = [2, 4, 8, 5, 10, 9, 7, 3, 6, 1];
const Eleven: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Hdr />
      <Dock n={2} vals={['2', '1']} starts={[-100, t(1, 0.8)]} />
      <Say x={1060} y={170} w={780} start={t(0, 0.05)} size={56} color={T11}>÷11: ten steps to reach 1</Say>
      <Wheel m={11} loop={L11} starts={L11.map((_, k) => t(0, 0.06 + k * 0.07))} retStart={t(0, 0.8)} hi={{ k: 9, start: t(1, 0.55) }} />
      <Row x={1060} y={330} tex={`16 = 11 + 5 \\to \\text{leaves } ${c11('5')}`} size={56} start={t(0, 0.45)} />
      <Row x={1060} y={460} tex={r`100 = 10\times 10`} size={64} start={t(1, 0.15)} />
      <Say x={1060} y={590} w={780} start={t(1, 0.4)} size={52} weight={900}>step 10 → leaves 1</Say>
    </>
  );
};

// ============================== s1-thirteen ==============================
const L13 = [2, 4, 8, 3, 6, 12, 11, 9, 5, 10, 7, 1];
const Thirteen: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Hdr />
      <Dock n={3} vals={['2', '1', '3']} starts={[-100, -100, t(1, 0.85)]} />
      <Say x={1060} y={170} w={780} start={t(0, 0.05)} size={56} color={T13}>÷13: twelve steps to reach 1</Say>
      <Wheel m={13} loop={L13} nr={38} starts={L13.map((_, k) => t(0, 0.05 + k * 0.05))} retStart={t(0, 0.7)} hi={{ k: 3, start: t(1, 0.4) }} />
      <Row x={1060} y={330} tex={r`100 = 8\times 12 + 4`} size={64} start={t(0, 0.78)} />
      <Row x={1060} y={460} tex={`2^4 = 16 = 13 + 3 \\to \\text{leaves } ${c13('3')}`} size={52} start={t(1, 0.3)} />
      <Say x={1060} y={590} w={780} start={t(1, 0.5)} size={52} weight={900}>step 4 → leaves 3</Say>
    </>
  );
};

// ============================== s1-match ==============================
const Match: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const nx = [300, 640, 980];
  const ns = ['1', '12', '23'];
  const r7 = ['1', '5', '2'];
  return (
    <>
      {DK.map((m, i) => (
        <Chp key={m} cx={480 + i * 480} y={120} color={COL[m]} start={-100} size={56} ring={m === 11}>
          ÷{m} → {['2', '1', '3'][i]}
        </Chp>
      ))}
      {nx.map((x, i) => (
        <Bx key={i} x={x - 100} y={330} w={200} h={110} text={ns[i]} border={C.ink} size={64} start={t(0, 0.35 + i * 0.18)} />
      ))}
      <Say x={470} y={350} w={120} start={t(0, 0.5)} size={46} weight={900} color={T11} align="center">+11</Say>
      <Say x={810} y={350} w={120} start={t(0, 0.7)} size={46} weight={900} color={T11} align="center">+11</Say>
      <Pl cx={640} y={470} start={t(0, 0.8)} color={T11} size={40}>each one: ÷11 → 1</Pl>
      {nx.map((x, i) => (
        <Chp key={i} cx={x} y={560} color={T7} start={t(1, 0.15 + i * 0.2)} size={44}>÷7 → {r7[i]}</Chp>
      ))}
      <Badge cx={1130} cy={370} start={t(1, 0.7)} color={T7} text="✓" d={64} />
      <Badge cx={1200} cy={370} start={t(1, 0.82)} color={T11} text="✓" d={64} />
      <Fx start={t(2, 0.35)}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 1000 320 Q 1280 210 1540 320" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          <polygon points="1540,320 1514,308 1520,336" fill={C.ink} />
        </svg>
      </Fx>
      <Say x={1240} y={204} w={120} start={t(2, 0.4)} size={42} weight={900} align="center">+77</Say>
      <Bx x={1460} y={330} w={200} h={110} text="…" border={C.muted} color={C.muted} size={64} start={t(2, 0.4)} dashed />
      <Chp cx={1560} y={470} color={T7} start={t(2, 0.7)} size={40}>÷7 stays 2</Chp>
      <Chp cx={1560} y={550} color={T11} start={t(2, 0.82)} size={40}>÷11 stays 1</Chp>
      <Row x={960} y={700} tex={r`77 = 7\times 11`} size={64} start={t(2, 0.15)} />
    </>
  );
};

// ============================== s1-jump ==============================
const JN = [23, 100, 177, 254, 331, 408, 485, 562];
const JR = [10, 9, 8, 7, 6, 5, 4, 3];
const jx = (j: number) => 190 + 220 * j;
const Eq: React.FC<{ y: number; a: string; b: string; bAt: number; aAt: number; size?: number; out?: number; cx?: number }> = ({ y, a, b, aAt, bAt, size = 64, out, cx = 960 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, aAt, 12);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 960, top: y, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: o, transform: s.transform as string, whiteSpace: 'nowrap' }}>
      <Tex tex={a} size={size} />
      <span style={{ opacity: ease(f, bAt, 8) }}>
        <Tex tex={b} size={size} />
      </span>
    </div>
  );
};
const Jump: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const arcAt = (j: number) => t(2, 0.04 + (j - 1) * 0.12);
  return (
    <>
      <Hdr />
      <Chs x={353} y={110} start={() => -100} size={44} w={230} gap={16} lit={3} litAt={t(4, 0.82)} />
      {JN.map((n, j) => {
        const fillAt = j === 0 ? 4 : j === 7 ? t(4, 0.82) : t(4, 0.12 + (j - 1) * 0.08);
        const shown = j === 0 ? 4 : arcAt(j);
        const filled = f >= fillAt;
        const last = j === 7;
        return (
          <div key={j}>
            <Bx x={jx(j) - 90} y={430} w={180} h={110} text={filled ? n : ''} border={filled && last ? OKG : filled ? C.ink : C.muted} fill={filled && last ? OKG : '#fff'} color={filled && last ? '#fff' : C.ink} size={56} start={shown} dashed={!filled} />
            <Chp cx={jx(j)} y={560} color={j === 7 ? OKG : T13} start={j === 0 ? t(0, 0.5) : shown + 6} size={48}>{JR[j]}</Chp>
          </div>
        );
      })}
      {JN.slice(1).map((_, i) => {
        const j = i + 1;
        const x1 = jx(j - 1) + 30;
        const x2 = jx(j) - 30;
        return (
          <Fx key={j} start={arcAt(j)}>
            <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
              <path d={`M ${x1} 420 Q ${(x1 + x2) / 2} 340 ${x2} 420`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
              <polygon points={`${x2},420 ${x2 - 20},410 ${x2 - 14},432`} fill={C.ink} />
              <text x={(x1 + x2) / 2} y={364} textAnchor="middle" fontSize={38} fontWeight={900} fill={C.ink}>+77</text>
            </svg>
          </Fx>
        );
      })}
      <Chp cx={jx(7)} y={645} color={C.blue} start={t(0, 0.7)} size={40}>want 3</Chp>
      <Say x={176} y={646} w={400} start={t(0, 0.5)} size={48} weight={900}>↑ ÷13 leaves</Say>
      <Row x={960} y={670} tex={r`77 = 78 - 1 = 6\times 13 - 1`} size={60} start={t(1, 0.45)} out={t(3, 0)} />
      <Row x={960} y={670} tex={r`7\times 77 = 539`} size={64} start={t(3, 0.4)} out={t(4, 0)} />
      <Eq y={660} a={r`23 + 539 =`} b={cOK('562')} aAt={t(4, 0.1)} bAt={t(4, 0.8)} size={72} />
      <Row x={760} y={745} tex={r`{\color{#9aa0ad}562 + 1001 = 1563}`} size={52} start={t(5, 0.3)} />
      <Chp cx={1300} y={752} color={GREYT} start={t(5, 0.55)} size={40}>too big</Chp>
      <Chime at={t(4, 0.95)} />
    </>
  );
};

// ============================== s2-square ==============================
const LAD = [10, 20, 40, 60, 100];
const ly = (i: number) => 190 + i * 120;
const Ladder: React.FC<{ vals: (string | null)[]; starts: number[]; goodLast?: number }> = ({ vals, starts, goodLast = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      {LAD.map((e, i) => {
        const ok = i === 4 && f >= goodLast;
        return (
          <div key={e}>
            <Row x={80} y={ly(i) + 8} tex={`2^{${e}}`} size={64} start={4 + i * 3} />
            <Say x={300} y={ly(i) + 10} w={120} size={44} weight={900} color={C.muted} start={4 + i * 3}>→</Say>
            <Bx x={360} y={ly(i)} w={230} h={96} text={vals[i] ?? ''} border={ok ? OKG : vals[i] ? C.ink : C.muted} fill={ok ? OKG : '#fff'} color={ok ? '#fff' : C.ink} size={56} start={4 + i * 3} dashed={!vals[i]} />
            {vals[i] && starts[i] < NEVER && f < starts[i] && <div style={{ position: 'absolute', left: 360, top: ly(i), width: 230, height: 96, background: C.bg, borderRadius: 18 }} />}
          </div>
        );
      })}
      <Say x={475} y={140} w={300} size={36} weight={800} color={C.muted} start={4} align="center">leaves</Say>
    </>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const v = [f >= t(0, 0.9) ? '23' : null, f >= t(4, 0.85) ? '529' : null, f >= t(6, 0.9) ? '562' : null, null, null];
  return (
    <>
      <Ladder vals={v} starts={[t(0, 0.9), t(4, 0.85), t(6, 0.9), NEVER, NEVER]} />
      <Row x={1260} y={150} tex={r`2^{10} = 1024 = 1001 + 23`} size={58} start={t(0, 0.25)} out={t(3, 0)} />
      <Row x={1260} y={260} tex={r`1024\times 1024 = (1001 + 23)\times 1024`} size={52} start={t(1, 0.25)} out={t(3, 0)} />
      <Pl cx={1260} y={360} start={t(1, 0.6)} color={C.blue} size={44} out={t(3, 0)}>1024 → swap for 23</Pl>
      <Row x={1260} y={470} tex={r`= \underbrace{1001\times 1024}_{\text{multiple of } 1001} + 23\times 1024`} size={50} start={t(2, 0.3)} out={t(3, 0)} />
      <Row x={1260} y={170} tex={r`23\times 23 = 529`} size={68} start={t(3, 0.3)} />
      <Row x={1260} y={285} tex={r`2^{10}\times 2^{10} = 2^{20}`} size={48} color={C.muted} start={t(3, 0.6)} />
      <Row x={1260} y={390} tex={r`529\times 529 = 279{,}841`} size={68} start={t(5, 0.3)} />
      <Row x={1260} y={500} tex={r`2^{20}\times 2^{20} = 2^{40}`} size={48} color={C.muted} start={t(5, 0.55)} />
      <Row x={1260} y={600} tex={r`279\times 1001 = 279{,}279`} size={60} start={t(6, 0.2)} />
      <Row x={1260} y={710} tex={`279{,}841 - 279{,}279 = ${cOK('562')}`} size={60} start={t(6, 0.62)} />
    </>
  );
};

// ============================== s2-one ==============================
const One: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const v = ['23', '529', '562', f >= t(3, 0.4) ? '1' : null, f >= t(4, 0.6) ? '562' : null];
  return (
    <>
      <Ladder vals={v} starts={[-100, -100, -100, t(3, 0.4), t(4, 0.6)]} goodLast={t(4, 0.88)} />
      <Row x={1260} y={140} tex={r`2^{40}\times 2^{20} = 2^{60}`} size={60} start={t(0, 0.3)} />
      <Row x={1260} y={240} tex={r`562\times 529 = 297{,}298`} size={60} start={t(1, 0.4)} />
      <Row x={1260} y={340} tex={r`297\times 1001 = 297{,}297`} size={60} start={t(2, 0.25)} />
      <Row x={1260} y={440} tex={`297{,}298 - 297{,}297 = ${cOK('1')}`} size={64} start={t(2, 0.7)} />
      <Row x={1260} y={560} tex={r`2^{60}\times 2^{40} = 2^{100}`} size={60} start={t(3, 0.45)} />
      <Eq cx={1260} y={660} a={r`1\times 562 =`} b={cOK('562')} aAt={t(4, 0.15)} bAt={t(4, 0.6)} size={64} />
      <Pl cx={1260} y={760} start={t(5, 0.4)} color={C.blue} size={46}>1024 is close to 1001</Pl>
      <Chime at={t(4, 0.95)} />
    </>
  );
};

// ============================== traps ==============================
type Cell = { txt: string; st: 'ok' | 'bad' | 'grey'; at: number };
const TX = 80;
const TY = 130;
const TW = [330, 270, 270, 270];
const ROWH = 92;
const TRow: React.FC<{ i: number; label: string; start: number; cells: Cell[]; need?: boolean; green?: boolean }> = ({ i, label, start, cells, need, green }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 12);
  if ((s.opacity as number) <= 0.01) return null;
  const col = (st: Cell['st']) => (st === 'ok' ? OKG : st === 'bad' ? RED : GREYT);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY + 66 + i * ROWH, width: TW.reduce((a, b) => a + b, 0), height: ROWH - 8, display: 'flex', alignItems: 'center', boxSizing: 'border-box', borderRadius: 16, background: need ? C.violetSoft : green ? '#e3f7ea' : '#fff', border: `3px solid ${need ? 'transparent' : C.line}`, fontSize: 54, fontWeight: 900, opacity: s.opacity, transform: s.transform as string, whiteSpace: 'nowrap' }}>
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
  const ry = (i: number) => TY + 66 + i * ROWH + 14;
  return (
    <>
      <div style={{ position: 'absolute', left: TX, top: TY, width: TW.reduce((a, b) => a + b, 0), height: 62, display: 'flex', alignItems: 'center', fontSize: 44, fontWeight: 900, borderBottom: `4px solid ${C.line}`, opacity: hs.opacity, transform: hs.transform as string }}>
        <div style={{ width: TW[0], textAlign: 'center', color: C.muted }}>choice</div>
        {DK.map((m, i) => (
          <div key={m} style={{ width: TW[i + 1], textAlign: 'center', color: COL[m] }}>÷{m}</div>
        ))}
      </div>
      <TRow i={0} label="need" need start={t(0, 0.4)} cells={[{ txt: '2', st: 'grey', at: t(0, 0.4) }, { txt: '1', st: 'grey', at: t(0, 0.55) }, { txt: '3', st: 'grey', at: t(0, 0.7) }]} />
      <TRow i={1} label="A  2" start={t(1, 0.05)} cells={[{ txt: '2', st: 'ok', at: t(1, 0.2) }, { txt: '2', st: 'bad', at: t(1, 0.6) }, { txt: '2', st: 'grey', at: t(1, 0.85) }]} />
      <TRow i={2} label="B  53" start={t(2, 0.05)} cells={[{ txt: '4', st: 'bad', at: t(2, 0.4) }, { txt: '9', st: 'grey', at: t(2, 0.7) }, { txt: '1', st: 'grey', at: t(2, 0.8) }]} />
      <TRow i={3} label="C  443" start={t(3, 0.05)} cells={[{ txt: '2', st: 'ok', at: t(3, 0.2) }, { txt: '3', st: 'bad', at: t(3, 0.6) }, { txt: '1', st: 'grey', at: t(3, 0.85) }]} />
      <TRow i={4} label="E  947" start={t(4, 0.05)} cells={[{ txt: '2', st: 'ok', at: t(4, 0.25) }, { txt: '1', st: 'ok', at: t(4, 0.6) }, { txt: '11', st: 'bad', at: t(5, 0.25) }]} />
      <TRow i={5} label="D  562" green start={t(5, 0.85)} cells={[{ txt: '2', st: 'ok', at: t(5, 0.88) }, { txt: '1', st: 'ok', at: t(5, 0.92) }, { txt: '3', st: 'ok', at: t(5, 0.96) }]} />
      <Row x={1520} y={ry(2)} tex={`53 = ${c7('7')}\\times 7 + 4`} size={52} start={t(2, 0.45)} center />
      <Row x={1520} y={ry(3)} tex={`443 = ${c11('11')}\\times 40 + 3`} size={52} start={t(3, 0.65)} center />
      <Row x={1520} y={ry(4)} tex={`947 = ${c13('13')}\\times 72 + 11`} size={52} start={t(5, 0.3)} center />
    </>
  );
};

// ============================== variant ==============================
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start}>
    <div style={{ padding: '24px 40px', textAlign: 'center' }}>
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex={r`2^{{\color{#f59e0b}90}}\div 1001\to \text{remainder ?}`} size={size} /></span>
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const W3 = [3, 10, 12];
  const WL = [[2, 4, 1], L11, L13];
  const WX = [340, 960, 1580];
  return (
    <>
      <VCard x={260} y={110} w={1400} size={88} start={t(0, 0.4)} />
      {[7, 11, 13].map((m, i) => (
        <div key={m}>
          <Wheel m={m} loop={WL[i]} cx={WX[i]} cy={560} R={130} nr={[22, 16, 14][i]} starts={WL[i].map((_, k) => t(1, 0.1 + i * 0.08 + k * 0.02))} retStart={t(1, 0.45)} plain />
          <Pl cx={WX[i]} y={740} start={t(1, 0.3 + i * 0.12)} color={COL[m]} size={44}>{W3[i]} steps</Pl>
        </div>
      ))}
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={200} w={1130} size={60} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const cxs = [250, 590, 930];
  const out5 = t(5, 0);
  return (
    <>
      <Dock n={3} vals={['1', '1', '12']} starts={[t(0, 0.5), t(0, 0.9), t(1, 0.9)]} out={out5} />
      <Row x={80} y={130} tex={r`90 = 30\times 3`} size={60} start={t(0, 0.1)} out={out5} />
      <Row x={80} y={225} tex={r`90 = 9\times 10`} size={60} start={t(0, 0.4)} out={out5} />
      <Row x={80} y={320} tex={r`90 = 7\times 12 + 6`} size={60} start={t(1, 0.1)} out={out5} />
      <Fx start={t(1, 0)} out={out5}>
        <Wheel m={13} loop={L13} cx={1500} cy={560} R={190} nr={26} fs={34} starts={L13.map((_, k) => t(1, 0.05 + k * 0.03))} retStart={t(1, 0.45)} hi={{ k: 5, start: t(1, 0.62) }} />
      </Fx>
      <Bx x={cxs[0] - 100} y={500} w={200} h={110} text="1" border={C.ink} size={64} start={t(2, 0.1)} out={out5} />
      <Badge cx={cxs[0] - 40} cy={480} start={t(2, 0.35)} color={T7} text="✓" d={60} out={out5} />
      <Badge cx={cxs[0] + 40} cy={480} start={t(2, 0.5)} color={T11} text="✓" d={60} out={out5} />
      <Fx start={t(2, 0.75)} out={out5}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 345 490 Q 440 410 530 490" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <polygon points="530,490 510,480 516,502" fill={C.ink} />
          <text x={438} y={440} textAnchor="middle" fontSize={38} fontWeight={900} fill={C.ink}>+77</text>
        </svg>
      </Fx>
      <Bx x={cxs[1] - 100} y={500} w={200} h={110} text="78" border={C.ink} size={64} start={t(3, 0.1)} out={out5} />
      <Chp cx={cxs[0]} y={640} color={RED} start={t(3, 0.3)} size={38} out={out5}>÷13 → 1 ✗</Chp>
      <Chp cx={cxs[1]} y={640} color={RED} start={t(3, 0.75)} size={38} out={out5}>÷13 → 0 ✗</Chp>
      <Row x={590} y={730} tex={r`78 = 6\times 13`} size={52} start={t(3, 0.7)} out={t(4, 0)} />
      <Fx start={t(4, 0.05)} out={out5}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <path d="M 640 490 Q 760 410 870 490" fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <polygon points="870,490 850,480 856,502" fill={C.ink} />
          <text x={755} y={440} textAnchor="middle" fontSize={38} fontWeight={900} fill={C.ink}>+77</text>
        </svg>
      </Fx>
      <Bx x={cxs[2] - 100} y={500} w={200} h={110} text="155" border={C.ink} size={64} start={t(4, 0.3)} out={out5} />
      <Chp cx={cxs[2]} y={640} color={OKG} start={t(4, 0.75)} size={38} out={out5}>÷13 → 12 ✓</Chp>
      <Row x={590} y={730} tex={r`155 = 11\times 13 + 12`} size={52} start={t(4, 0.5)} out={out5} />
      {DK.map((m, i) => (
        <Chp key={m} cx={480 + i * 480} y={170} color={OKG} start={t(5, 0.1 + i * 0.15)} size={52}>
          ÷{m} → {['1', '1', '12'][i]} ✓
        </Chp>
      ))}
      <Pl cx={960} y={350} start={t(5, 0.55)} color={OKG} size={100}>remainder 155</Pl>
      <Chime at={t(5, 0.95)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const bx = (v: number) => 260 + 1400 * (v / 1000);
  return (
    <>
      <Card x={160} y={110} w={1600} h={150} start={t(0, 0.1)} color={C.violet}>
        <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={`1001 = ${c7('7')}\\cdot ${c11('11')}\\cdot ${c13('13')}`} size={84} />
        </div>
      </Card>
      <Say x={960} y={270} w={100} start={t(0, 0.4)} size={64} weight={900} color={C.muted} align="center">↓</Say>
      {DK.map((m, i) => (
        <Chp key={m} cx={480 + i * 480} y={360} color={COL[m]} start={t(0, 0.5 + i * 0.12)} size={60}>
          ÷{m} → {['2', '1', '3'][i]}
        </Chp>
      ))}
      <Bx x={260} y={600} w={1400} h={36} border={C.line} fill={C.card} start={t(1, 0.1)} />
      <Say x={260} y={650} w={200} start={t(1, 0.1)} size={48} weight={900} align="center">0</Say>
      <Say x={1660} y={650} w={200} start={t(1, 0.1)} size={48} weight={900} align="center">1000</Say>
      <div style={{ position: 'absolute', left: bx(562) - 12, top: 585, width: 24, height: 66, borderRadius: 12, background: OKG, opacity: ease(useCurrentFrame(), t(1, 0.3), 10) }} />
      <Pl cx={bx(562)} y={510} start={t(1, 0.3)} color={OKG} size={64}>562</Pl>
      <Pl cx={960} y={740} start={t(1, 0.5)} color={OKG} size={52}>fits all three ✓</Pl>
      <SignOff start={t(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-plan': Plan,
  's1-seven': Seven,
  's1-eleven': Eleven,
  's1-thirteen': Thirteen,
  's1-match': Match,
  's1-jump': Jump,
  's2-square': Square,
  's2-one': One,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: C.violet }}>31 Digits.</span>, <span key="b" style={{ fontSize: 80, whiteSpace: 'nowrap' }}>No Calculator?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex="2^{100}" size={250} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 28, marginTop: 10 }}>
        <div style={{ background: T13, color: C.ink, borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>÷ 1001</div>
        <div style={{ width: 130, height: 130, boxSizing: 'border-box', border: `8px dashed ${C.violet}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: C.violet }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
