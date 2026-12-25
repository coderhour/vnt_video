import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Card, CHIME, Chip, DX, E5, E6, G1, G2, G3, Lbl, Mk, NEVER, NumLine, Svg, TexAt, TICK, win, type Arr, type Disc } from './parts';
import { eArrows } from './scenes1';

const L = at;
const S = -100;
const BELL = [[1], [1, 1], [1, 3, 1], [1, 7, 6, 1], [1, 15, 25, 10, 1]];

// ---------------------------------------------------------------- table helper
type TabP = { x0: number; y0: number; cw: number; ch: number; n: number; fs: number; hdrT: number; t: (r: number, c: number) => number; v?: (r: number, c: number) => React.ReactNode; hl?: (r: number, c: number) => number; hlEnd?: number; hlCol?: string };
const Tab: React.FC<TabP> = ({ x0, y0, cw, ch, n, fs, hdrT, t, v, hl, hlEnd = NEVER, hlCol = C.amber }) => {
  const f = useCurrentFrame();
  const h = ease(f, hdrT, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y0 - ch - 46, width: cw * n, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, opacity: h }}>leaders so far</div>
      <div style={{ position: 'absolute', left: x0 - cw - 20, top: y0 - ch - 4, width: cw + 10, textAlign: 'right', fontSize: 30, fontWeight: 800, color: C.muted, opacity: h, lineHeight: 1.1 }}>numbers<br />placed</div>
      {range(n).map((c) => (
        <div key={`h${c}`} style={{ position: 'absolute', left: x0 + c * cw, top: y0 - ch + 4, width: cw, height: ch - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs + 6, fontWeight: 900, color: C.violet, opacity: h }}>{c + 1}</div>
      ))}
      {range(n).map((r) => (
        <div key={`r${r}`} style={{ position: 'absolute', left: x0 - cw + 10, top: y0 + r * ch, width: cw - 20, height: ch - 8, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: fs + 6, fontWeight: 900, color: C.violet, opacity: h }}>{r + 1}</div>
      ))}
      {range(n).map((r) =>
        range(r + 1).map((c) => {
          const o = ease(f, t(r, c), 8);
          const hi = hl ? ease(f, hl(r, c), 8) * (1 - ease(f, hlEnd, 8)) : 0;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: x0 + c * cw + 4, top: y0 + r * ch + 2, width: cw - 8, height: ch - 8, boxSizing: 'border-box', borderRadius: 14, background: hi > 0.05 ? `${hlCol}33` : '#fff', border: `4px solid ${hi > 0.05 ? hlCol : C.line}`, opacity: h, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900 }}>
              <span style={{ opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{v ? v(r, c) : BELL[r][c]}</span>
            </div>
          );
        }),
      )}
    </>
  );
};

const arrowLine = (x1: number, y1: number, x2: number, y2: number, col: string, o: number) => {
  const L2 = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L2;
  const uy = (y2 - y1) / L2;
  const hx = x2 - ux * 22;
  const hy = y2 - uy * 22;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={hx} y2={hy} stroke={col} strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${hx - uy * 14},${hy + ux * 14} ${hx + uy * 14},${hy - ux * 14}`} fill={col} />
    </g>
  );
};

// ============================================================ sol2-idea
export const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const te = (k: number) => L(scene, 0, 0.1 + 0.17 * (k - 1));
  const out = ease(f, L(scene, 1, 0), 12);
  const discs: Disc[] = range(5).map((i) => {
    const k = i + 1;
    const on = ease(f, te(k), 12);
    const op = on * (k >= 4 ? 1 - 0.85 * out : 1);
    return { op, lead: k === 1 ? te(1) + 8 : k === 2 ? L(scene, 1, 0.15) : undefined };
  });
  const arrows: Arr[] = [
    { a: 1, b: 1, t: te(1) + 10, col: C.primary },
    { a: 2, b: 2, t: L(scene, 1, 0.25), col: C.primary },
    { a: 3, b: 1, t: L(scene, 1, 0.45), dash: true, op: 0.85 },
    { a: 3, b: 2, t: L(scene, 1, 0.6), dash: true, op: 0.85 },
    { a: 3, b: 3, t: L(scene, 1, 0.75), dash: true, op: 0.85 },
  ];
  const lab = (n: number, x: number, y: number, t: number) => (
    <div key={n} style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: C.violet, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 8), transform: `scale(${0.6 + 0.4 * ease(f, t, 8)})` }}>{n}</div>
  );
  return (
    <>
      <Svg><NumLine g={E5} discs={discs} arrows={arrows} /></Svg>
      {lab(1, 370, 300, L(scene, 2, 0.1))}
      {lab(2, 462, 380, L(scene, 2, 0.22))}
      {lab(3, 610, 400, L(scene, 2, 0.34))}
      <Lbl x={1060} y={150} size={50} color={C.primary} start={L(scene, 1, 0.2)}>2 leaders so far</Lbl>
      <Lbl x={1060} y={230} size={46} color={C.violet} start={L(scene, 1, 0.5)}>follow 1, follow 2, or lead</Lbl>
      <Card x={1060} y={360} w={820} border={C.primary} start={L(scene, 2, 0.5)}><Tex tex={'\\text{choices}=\\text{leaders}+1'} size={56} /></Card>
    </>
  );
};

// ============================================================ sol2-table
const TX = { x0: 340, y0: 275, cw: 170, ch: 98, n: 4, fs: 60 };
export const Sol2Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T: Record<string, number> = {
    '0-0': L(scene, 1, 0.45), '1-0': L(scene, 1, 0.7), '1-1': L(scene, 1, 0.85),
    '2-1': L(scene, 3, 0.85), '2-0': L(scene, 4, 0.1), '2-2': L(scene, 4, 0.2),
    '3-0': L(scene, 4, 0.45), '3-1': L(scene, 4, 0.6), '3-2': L(scene, 4, 0.75), '3-3': L(scene, 4, 0.9),
  };
  const cx = (c: number) => TX.x0 + c * TX.cw + TX.cw / 2;
  const cy = (r: number) => TX.y0 + r * TX.ch + TX.ch / 2;
  const hlOn = L(scene, 2, 0.1);
  const hlOff = L(scene, 4, 0.0);
  const a1 = ease(f, L(scene, 2, 0.35), 10) * (1 - ease(f, L(scene, 3, 0.0), 10) * 0.6);
  const a2 = ease(f, L(scene, 3, 0.2), 10);
  return (
    <>
      <Tab {...TX} hdrT={L(scene, 0, 0.5)} t={(r, c) => T[`${r}-${c}`] ?? NEVER} hl={(r, c) => (r === 2 && c === 1 ? hlOn : NEVER)} hlEnd={hlOff} />
      <Svg>
        {arrowLine(cx(1), cy(1) + 28, cx(1), cy(2) - 28, C.violet, a1)}
        {arrowLine(cx(0) + 36, cy(1) + 22, cx(1) - 44, cy(2) - 26, C.primary, a2)}
      </Svg>
      <Lbl x={1060} y={150} size={46} color={C.violet} start={L(scene, 2, 0.3)}>follow: box above × its leaders</Lbl>
      <Lbl x={1060} y={230} size={46} color={C.primary} start={L(scene, 3, 0.15)}>lead: + box up and left</Lbl>
      <TexAt x={1060} y={320} w={800} align="left" size={64} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.3)} tex={'1\\times2'} />
      <TexAt x={1060} y={320} w={800} align="left" size={64} start={L(scene, 3, 0.3)} tex={'1\\times2+1=3'} />
      <TexAt x={1060} y={440} w={800} align="left" size={60} start={L(scene, 4, 0.65)} tex={'3\\times2+1=7'} />
      <TexAt x={1060} y={540} w={800} align="left" size={60} start={L(scene, 4, 0.8)} tex={'1\\times3+3=6'} />
    </>
  );
};

// ============================================================ sol2-last
export const Sol2Last: SceneComponent = ({ scene }) => {
  const cx = (c: number) => TX.x0 + c * TX.cw + TX.cw / 2;
  const prods = ['1\\times2', '7\\times3', '6\\times4', '1\\times5'];
  const ptime = [0.1, 0.35, 0.6, 0.85].map((p) => L(scene, 1, p));
  return (
    <>
      <Tab {...TX} hdrT={0} t={() => 0} hl={(r) => (r === 3 ? L(scene, 0, 0.1) : NEVER)} />
      <Lbl x={320} y={TX.y0 + 4 * TX.ch + 22} w={290} align="right" size={36} color={C.muted} start={L(scene, 0, 0.4)}>choices for 5</Lbl>
      {range(4).map((c) => (
        <TexAt key={c} x={cx(c)} y={TX.y0 + 4 * TX.ch + 8} w={TX.cw} size={56} color={C.violet} start={L(scene, 0, 0.45 + c * 0.1)} tex={`\\times${c + 2}`} />
      ))}
      {range(4).map((c) => (
        <TexAt key={c} x={cx(c)} y={TX.y0 + 4 * TX.ch + 84} w={TX.cw + 20} size={48} start={ptime[c]} tex={prods[c]} />
      ))}
      <TexAt x={1060} y={180} w={820} align="left" size={64} color={C.primary} start={L(scene, 2, 0.2)} tex={'2+21+24+5=52'} />
      <Mk x={1790} y={186} size={64} ok start={L(scene, 2, 0.75)} />
      <Card x={1060} y={380} w={820} border={C.violet} start={L(scene, 3, 0.2)}>List: small sets</Card>
      <Card x={1060} y={500} w={820} border={C.primary} start={L(scene, 3, 0.55)}>Table: bigger sets</Card>
    </>
  );
};

// ============================================================ traps
const pt = (k: number, cx: number, cy: number, R: number) => {
  const th = ((-90 + 72 * (k - 1)) * Math.PI) / 180;
  return [cx + R * Math.cos(th), cy + R * Math.sin(th)] as const;
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wD = win(f, L(scene, 1, 0), L(scene, 2, 0));
  const wE = win(f, L(scene, 2, 0.05), L(scene, 3, 0));
  const wA = win(f, L(scene, 5, 0.3));
  const wB = win(f, L(scene, 4, 0.1), L(scene, 5, 0));
  const D = [180, 370, 560, 750, 940];
  void D;
  const arrD: Arr[] = [
    { a: 3, b: 2, t: L(scene, 1, 0.1), col: C.red },
    { a: 2, b: 1, t: L(scene, 1, 0.35), col: C.red },
  ];
  const arrE: Arr[] = [
    { a: 1, b: 3, t: L(scene, 2, 0.15), col: C.red },
    { a: 2, b: 3, t: L(scene, 2, 0.3), col: C.red },
    { a: 3, b: 3, t: L(scene, 2, 0.45), col: C.violet },
    { a: 4, b: 4, t: L(scene, 2, 0.55), col: C.violet },
    { a: 5, b: 4, t: L(scene, 2, 0.65), col: C.violet },
  ];
  const discE: Disc[] = [{ tint: G1 }, { tint: G1 }, { tint: G1, lead: L(scene, 2, 0.45) }, { tint: G2, lead: L(scene, 2, 0.55) }, { tint: G2 }];
  const [cx0, cy0, R] = [560, 520, 220];
  const P = (k: number) => pt(k, cx0, cy0, R);
  const lbl = (k: number, y: number, tt: number, txt: string) => <Lbl key={k} x={DX(E5, k) - 80} y={y} w={160} align="center" size={44} color={C.amber} start={tt}>{txt}</Lbl>;
  void lbl;
  return (
    <>
      {/* cards */}
      <Card x={100} y={130} w={860} border={C.red} start={0} end={L(scene, 2, 0)}><Tex tex={'1\\times2\\times3\\times4\\times5=120'} size={60} /></Card>
      <Chip x={1010} y={146} color={C.red} solid size={46} start={L(scene, 0, 0.7)} end={L(scene, 2, 0)}>rule 1 only</Chip>
      <Card x={100} y={130} w={860} border={C.red} start={L(scene, 2, 0.05)} end={L(scene, 3, 0)}><span style={{ fontSize: 60 }}>196</span></Card>
      <Chip x={1010} y={146} color={C.red} solid size={46} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)}>rule 2 only</Chip>
      <Card x={100} y={130} w={860} border={C.red} start={L(scene, 3, 0.1)} end={L(scene, 5, 0)}><span style={{ fontSize: 60 }}>42</span></Card>
      <Chip x={1010} y={146} color={C.red} solid size={46} start={L(scene, 3, 0.3)} end={L(scene, 5, 0)}>a Catalan number</Chip>
      <Card x={100} y={130} w={860} border={C.red} start={L(scene, 5, 0.1)}><Tex tex={'2\\times2\\times2\\times2\\times2=32'} size={60} /></Card>
      {/* D: 3 -> 2 -> 1 */}
      <Svg>
        <g opacity={wD}><NumLine g={E5} ids={[1, 2, 3]} arrows={arrD} /></g>
        <g opacity={wE}><NumLine g={E5} discs={discE} arrows={arrE} /></g>
        <g opacity={wA}><NumLine g={E5} /></g>
        <g opacity={wB}>
          <circle cx={cx0} cy={cy0} r={R} fill="none" stroke={C.line} strokeWidth={8} />
          <line x1={P(1)[0]} y1={P(1)[1]} x2={P(3)[0]} y2={P(3)[1]} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(scene, 4, 0.25), 10)} />
          <line x1={P(2)[0]} y1={P(2)[1]} x2={P(4)[0]} y2={P(4)[1]} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(scene, 4, 0.35), 10)} />
          {range(5).map((i) => (
            <g key={i}>
              <circle cx={P(i + 1)[0]} cy={P(i + 1)[1]} r={40} fill={i === 4 ? `${G1}55` : '#fff'} stroke={i === 4 ? G1 : '#9aa1b2'} strokeWidth={6} />
              <text x={P(i + 1)[0]} y={P(i + 1)[1] + 2} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={C.ink}>{i + 1}</text>
            </g>
          ))}
        </g>
      </Svg>
      {/* D texts */}
      <TexAt x={1060} y={300} w={820} align="left" size={60} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} tex={'f(3)=2'} />
      <TexAt x={1060} y={400} w={820} align="left" size={60} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} tex={'f(f(3))=f(2)=1'} />
      <Mk x={1700} y={410} ok={false} start={L(scene, 1, 0.8)} end={L(scene, 2, 0)} />
      {/* E texts */}
      <Lbl x={440} y={272} w={400} align="center" size={50} color={C.red} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)}>goes right!</Lbl>
      <Chip x={330} y={745} center color={G1} size={52} tex={'\\{1,2,3\\}'} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} />
      <Chip x={845} y={745} center color={G2} size={52} tex={'\\{4,5\\}'} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} />
      <TexAt x={1060} y={300} w={820} align="left" size={60} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} tex={'f(1)=3>1'} />
      {/* B texts */}
      <Lbl x={900} y={320} w={900} size={52} color={C.red} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)}>crossing: not counted</Lbl>
      <Lbl x={900} y={400} w={900} size={44} color={C.muted} start={L(scene, 4, 0.55)} end={L(scene, 5, 0)}>{'{1, 3}, {2, 4}, {5}'}</Lbl>
      <TexAt x={900} y={500} w={900} align="left" size={84} start={L(scene, 4, 0.75)} end={L(scene, 5, 0)} tex={'52-10=42'} />
      <Lbl x={P(5)[0] - 56} y={P(5)[1] - 24} w={300} align="right" size={44} color={G1} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)}>5 alone</Lbl>
      {/* A texts */}
      {range(5).map((i) => (
        <TexAt key={i} x={DX(E5, i + 1)} y={640} w={160} size={54} color={C.violet} start={L(scene, 5, 0.4 + 0.05 * i)} end={i === 0 ? L(scene, 6, 0.1) : i === 2 ? L(scene, 6, 0.45) : undefined} tex={'\\times2'} />
      ))}
      <Lbl x={DX(E5, 1)} y={642} w={200} align="center" size={44} color={C.primary} start={L(scene, 6, 0.1)}>only 1</Lbl>
      <Lbl x={DX(E5, 3)} y={642} w={200} align="center" size={44} color={C.red} start={L(scene, 6, 0.45)}>up to 3</Lbl>
    </>
  );
};

// ============================================================ variant
const Rules: React.FC<{ s: number; y: number }> = ({ s, y }) => (
  <>
    <Chip x={100} y={y} color={C.violet} size={52} tex={'f(x)\\le x'} start={s} />
    <Chip x={460} y={y} color={C.violet} size={52} tex={'f(f(x))=f(x)'} start={s} />
    <TexAt x={100} y={y + 120} w={900} align="left" size={56} start={s} tex={'\\{1,\\dots,6\\}:\\ \\text{how many functions?}'} />
  </>
);
export const Variant: SceneComponent = ({ scene }) => {
  const tv = (r: number, c: number) => L(scene, 1, 0.1 + 0.07 * (r * 2 + c));
  return (
    <>
      <Svg><NumLine g={E6} /></Svg>
      <Rules s={L(scene, 0, 0.2)} y={150} />
      <Tab x0={1230} y0={230} cw={130} ch={80} n={5} fs={52} hdrT={L(scene, 1, 0.05)} t={(r, c) => (r < 4 ? tv(r, c) : L(scene, 1, 0.5))} v={(r, c) => (r === 4 ? '?' : BELL[r][c])} hl={(r) => (r === 4 ? L(scene, 1, 0.5) : NEVER)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Rules s={0} y={150} />
    <Tab x0={1230} y0={230} cw={130} ch={80} n={5} fs={52} hdrT={0} t={() => 0} v={(r, c) => (r === 4 ? '?' : BELL[r][c])} hl={(r) => (r === 4 ? 0 : NEVER)} />
    <Countdown scene={scene} seconds={5} x={560} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-ans
export const VariantAns: SceneComponent = ({ scene }) => {
  const x0 = 1230;
  const cw = 130;
  const ch = 76;
  const y0 = 220;
  const cx = (c: number) => x0 + c * cw + cw / 2;
  const tr = [0.08, 0.28, 0.42, 0.56, 0.68].map((p) => L(scene, 0, p));
  const prods = ['2', '45', '100', '50', '6'];
  return (
    <>
      <Tab x0={x0} y0={y0} cw={cw} ch={ch} n={5} fs={50} hdrT={0} t={(r, c) => (r < 4 ? 0 : tr[c])} hl={(r) => (r === 4 ? L(scene, 0, 0.05) : NEVER)} />
      <TexAt x={100} y={150} w={950} align="left" size={56} start={L(scene, 0, 0.3)} tex={'7\\times2+1=15'} />
      <TexAt x={100} y={240} w={950} align="left" size={56} start={L(scene, 0, 0.44)} tex={'6\\times3+7=25'} />
      <TexAt x={100} y={330} w={950} align="left" size={56} start={L(scene, 0, 0.58)} tex={'1\\times4+6=10'} />
      <TexAt x={100} y={430} w={950} align="left" size={56} start={L(scene, 0, 0.78)} tex={'1+15+25+10+1=52'} />
      <Mk x={920} y={440} ok start={L(scene, 0, 0.92)} size={64} />
      {range(5).map((c) => (
        <TexAt key={c} x={cx(c)} y={y0 + 5 * ch + 4} w={cw} size={50} color={C.violet} start={L(scene, 1, 0.1 + c * 0.14)} tex={`\\times${c + 2}`} />
      ))}
      {range(5).map((c) => (
        <TexAt key={c} x={cx(c)} y={y0 + 5 * ch + 90} w={cw} size={54} start={L(scene, 2, 0.1 + c * 0.17)} tex={prods[c]} />
      ))}
      <TexAt x={100} y={700} w={1000} align="left" size={64} color={C.primary} start={L(scene, 3, 0.2)} tex={'2+45+100+50+6=203'} />
      <Chime at={L(scene, 3, 1)} />
    </>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ph1 = f >= L(scene, 1, 0);
  const tint = [G1, G2, G1, G2, G2];
  const discs: Disc[] = range(5).map((i) => ({
    lead: i < 2 ? S : undefined,
    halo: i < 2 ? L(scene, 0, 0.3) : undefined,
    tint: ph1 ? tint[i] : undefined,
    circ: i < 2 && ph1 ? L(scene, 1, 0.35) : undefined,
  }));
  const arrows = eArrows(() => S, () => ({ glow: L(scene, 0, 0.3), gc: C.primary, col: C.violet, }));
  return (
    <>
      <Svg><NumLine g={E5} discs={discs} arrows={arrows} /></Svg>
      <Chip x={330} y={725} center color={G1} size={52} tex={'\\{1,3\\}'} start={L(scene, 1, 0.2)} />
      <Chip x={720} y={725} center color={G2} size={52} tex={'\\{2,4,5\\}'} start={L(scene, 1, 0.3)} />
      <Lbl x={1060} y={200} size={54} color={C.primary} start={L(scene, 0, 0.4)}>every arrow lands on a leader</Lbl>
      <Lbl x={1060} y={300} size={54} color={C.violet} start={L(scene, 1, 0.5)}>count the groups</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};
void [G3, Mk];
