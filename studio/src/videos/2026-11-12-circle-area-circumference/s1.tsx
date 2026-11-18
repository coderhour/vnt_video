import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Bracket, CutLines, Disc, Ln, Rim, RingShape, Slices, Strip48, type PzCfg } from './figs';
import { AMB, BLU, Chime, DISC, Eq, GRN, Lbl, SKY, SLATE, Tag, TexAt, TokRow, VIO, BOTT, TOPT, pulse, tAa, tCc, td, tR, tr, win, type Tok } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hex = (h: string): [number, number, number] => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a: string, b: string, t: number) => {
  const p = hex(a);
  const q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};

// ---------- Figure E: the Earth and the rope ----------
export const EarthFig: React.FC<{ cx?: number; cy?: number; grow: number; scale?: number; arrows?: number; ropeO?: number }> = ({ cx = 960, cy = 470, grow, scale = 1, arrows = 0, ropeO = 1 }) => {
  const R = 300 + 30 * grow;
  const arr = (ang: number) => {
    const ux = Math.cos(ang);
    const uy = Math.sin(ang);
    const a: Pt = [cx + ux * 300, cy + uy * 300];
    const b: Pt = [cx + ux * 330, cy + uy * 330];
    return (
      <g key={ang} opacity={arrows} stroke={C.ink} strokeWidth={4} strokeLinecap="round">
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        <line x1={a[0] - uy * 12} y1={a[1] + ux * 12} x2={a[0] + uy * 12} y2={a[1] - ux * 12} />
        <line x1={b[0] - uy * 12} y1={b[1] + ux * 12} x2={b[0] + uy * 12} y2={b[1] - ux * 12} />
      </g>
    );
  };
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      <circle cx={cx} cy={cy} r={300} fill="#dbeafe" stroke={SLATE} strokeWidth={2} />
      {grow > 0.02 && <circle cx={cx} cy={cy} r={300} fill="none" stroke={C.muted} strokeWidth={2} strokeDasharray="8 8" opacity={0.7} />}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={GRN} strokeWidth={6} opacity={ropeO} />
      {arrows > 0 && [0, Math.PI / 2, Math.PI, -Math.PI / 2].map(arr)}
    </g>
  );
};

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = F(f, at(scene, 0, 0.55), 40);
  const arrows = F(f, at(scene, 0, 0.8), 10) * (1 - F(f, at(scene, 1, 0.0), 10));
  const k = F(f, at(scene, 1, 0.0), 24);
  const e = 1 - 0.3 * k;
  const gpos = (a: number): Pt => [960 + a * Math.cos(0) * e, 0] as Pt;
  void gpos;
  const lbl = (p: Pt) => <Lbl p={p} text="1 ft" size={48} o={arrows} color={GRN} />;
  return (
    <>
      <Stage>
        <EarthFig grow={grow} scale={e} arrows={arrows} />
        {lbl([1060, 112])}
        {lbl([1345, 420])}
        {lbl([1060, 806])}
        {lbl([590, 420])}
      </Stage>
      <div style={{ position: 'absolute', left: 1390, top: 250, opacity: F(f, at(scene, 0, 0.3), 10) * (1 - F(f, at(scene, 1, 0), 10)), background: GRN, color: '#fff', borderRadius: 40, padding: '6px 34px', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(12,194,129,0.3)' }}>
        <Tex tex="+2\pi\ \text{ft} \approx 6.3\ \text{ft}" size={60} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: 1300, top: 790, fontSize: 36, fontWeight: 700, color: C.muted, opacity: arrows }}>not to scale</div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 96, textAlign: 'center', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', opacity: F(f, at(scene, 1, 0.1)), transform: `translateY(${(1 - F(f, at(scene, 1, 0.1))) * 24}px)` }}>
        Circle <span style={{ color: BLU }}>Area</span> &amp; <span style={{ color: GRN }}>Circumference</span>
      </div>
    </>
  );
};

// ---------- Figure C: one circle ----------
export const CC: Pt = [1380, 440];
export const CR = 220;
export const FigC: React.FC<{ c?: Pt; r?: number; disc?: number; rim?: number; rimGlow?: number; discGlow?: number; rad1?: number; rad2?: number; dia?: number; sw?: number; o?: number }> = ({ c = CC, r = CR, disc = 0, rim = 0, rimGlow = 0, discGlow = 0, rad1 = 0, rad2 = 0, dia = 0, sw = 1, o = 1 }) => (
  <g opacity={o}>
    <circle cx={c[0]} cy={c[1]} r={r} fill={`rgba(60,131,246,${0.22 * disc + 0.2 * discGlow})`} stroke={SLATE} strokeWidth={2} />
    {rimGlow > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={GRN} strokeWidth={6 + 14 * rimGlow} opacity={0.3 * rimGlow} />}
    <Rim c={c} r={r} p={rim} w={6 * sw} />
    <Ln a={c} b={[c[0] + r, c[1]]} p={rad1} color={VIO} w={5 * sw} o={1 - dia} />
    <Ln a={c} b={[c[0] - r, c[1]]} p={rad2} color={VIO} w={5 * sw} o={1 - dia} />
    {dia > 0 && <Ln a={[c[0] - r, c[1]]} b={[c[0] + r, c[1]]} color={SKY} w={5 * sw} o={dia} />}
    <circle cx={c[0]} cy={c[1]} r={9 * sw} fill={C.ink} />
  </g>
);

export const Names: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rad1 = F(f, at(scene, 0, 0.3), 14);
  const rad2 = F(f, at(scene, 1, 0.12), 14);
  const dia = F(f, at(scene, 1, 0.45), 14);
  const flash = pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.5));
  const rim = F(f, at(scene, 2, 0.02), 40);
  const disc = F(f, at(scene, 2, 0.5), 20);
  return (
    <>
      <Stage>
        <FigC rad1={rad1} rad2={rad2} dia={Math.max(dia, 0)} rim={rim} disc={disc} />
        {flash > 0 && <Ln a={[CC[0] - CR, CC[1]]} b={[CC[0] + CR, CC[1]]} color={VIO} w={14} o={0.5 * flash} />}
        <Lbl p={[1490, 400]} text="r" size={60} color={VIO} o={F(f, at(scene, 0, 0.5), 8) * (1 - dia)} />
        <Lbl p={[CC[0] + 205, CC[1] - 205]} text="C" size={64} color={GRN} o={F(f, at(scene, 2, 0.3), 8)} />
        <Lbl p={[CC[0], CC[1] - 120]} text="A" size={72} color={BLU} o={F(f, at(scene, 2, 0.62), 8)} />
      </Stage>
      <TexAt p={[1380, 505]} tex={`${td('d')} = 2${tr('r')}`} size={64} o={F(f, at(scene, 1, 0.6), 8)} />
      <Tag x={110} y={200} start={at(scene, 0, 0.5)} color={VIO} size={54}>radius r</Tag>
      <Tag x={110} y={330} start={at(scene, 1, 0.6)} color={SKY} size={54}>diameter d = 2r</Tag>
      <Tag x={110} y={460} start={at(scene, 2, 0.3)} color={GRN} size={54}>circumference C</Tag>
      <Tag x={110} y={590} start={at(scene, 2, 0.62)} color={BLU} size={54}>area A</Tag>
    </>
  );
};

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rg = pulse(f, at(scene, 0, 0.45), at(scene, 0, 0.9));
  const dg = pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <FigC rad1={1} disc={1} rim={1} rimGlow={rg} discGlow={dg} />
        <Lbl p={[1490, 400]} text="r" size={60} color={VIO} />
      </Stage>
      <Eq x={110} y={170} start={at(scene, 0, 0.5)} tex={`${tCc('C')} = 2\\pi ${tr('r')}`} size={104} bg />
      <Eq x={110} y={360} start={at(scene, 1, 0.3)} tex={`${tAa('A')} = \\pi ${tr('r')}^2`} size={104} bg />
      <Eq x={110} y={570} start={at(scene, 2, 0.3)} tex={'\\pi = 3.14159\\ldots'} size={60} />
      <Tag x={110} y={690} start={at(scene, 2, 0.6)} color={C.muted} size={46}>a little more than 3</Tag>
    </>
  );
};

// ---------- Figure R: the ring ----------
export const RC: Pt = [1380, 450];
export const FigR: React.FC<{ c?: Pt; k?: number; big?: number; little?: number; ring?: number; inner?: number; lift?: number; labels?: number; lblR?: string; lblr?: string; o?: number; sw?: number }> = ({ c = RC, k = 50, big = 1, little = 1, ring = 0, inner = 0, lift = 0, labels = 0, lblR = 'R', lblr = 'r', o = 1, sw = 1 }) => {
  const R = 5 * k;
  const r = 3 * k;
  const a45: Pt = [c[0] + R * Math.cos(Math.PI / 4), c[1] - R * Math.sin(Math.PI / 4)];
  return (
    <g opacity={o}>
      <RingShape c={c} R={R} r={r} fill={DISC} o={ring} />
      {inner > 0 && <circle cx={c[0] - 4 * k * lift} cy={c[1]} r={r} fill={DISC} opacity={inner * (1 - lift)} />}
      <Disc c={c} r={R} o={big} />
      <Disc c={c} r={r} o={little} />
      <Ln a={c} b={a45} color={AMB} w={5 * sw} p={labels} />
      <Ln a={c} b={[c[0] - r, c[1]]} color={VIO} w={5 * sw} p={labels} />
      <circle cx={c[0]} cy={c[1]} r={8 * sw} fill={C.ink} />
      <Lbl p={[(c[0] + a45[0]) / 2 + 40, (c[1] + a45[1]) / 2 + 34]} text={lblR} size={56} color={AMB} o={labels} />
      <Lbl p={[c[0] - r / 2, c[1] - 30]} text={lblr} size={56} color={VIO} o={labels} />
    </g>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10);
  return o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${GRN}`, borderRadius: 24, opacity: o }} />;
};

export const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring1 = F(f, at(scene, 0, 0.6), 16);
  const inner = F(f, at(scene, 1, 0.15), 12);
  const lift = F(f, at(scene, 1, 0.3), 28);
  const labels = F(f, at(scene, 1, 0.08), 12);
  const l4 = f >= at(scene, 2, 0.0);
  const hl = pulse(f, at(scene, 1, 0.68), at(scene, 1, 0.82));
  const toks: Tok[] = [
    { tex: '\\pi', hl },
    { tex: `${tR('R')}^2` },
    { tex: '-' },
    { tex: '\\pi', hl },
    { tex: `${tr('r')}^2` },
  ];
  toks.forEach((t, i) => (t.show = F(f, at(scene, 1, 0.45 + i * 0.05), 10)));
  return (
    <>
      <Stage>
        <FigR ring={ring1} inner={inner} lift={lift} labels={labels} lblR={l4 ? '5' : 'R'} lblr={l4 ? '3' : 'r'} little={F(f, at(scene, 0, 0.35), 10)} big={F(f, at(scene, 0, 0.1), 10)} />
      </Stage>
      <TokRow x={110} y={170} toks={toks} size={68} out={at(scene, 2, 0.0)} />
      <Eq x={110} y={280} start={at(scene, 1, 0.85)} tex={`= \\pi(${tR('R')}^2 - ${tr('r')}^2)`} size={68} out={at(scene, 2, 0.0)} />
      <Eq x={110} y={170} start={at(scene, 2, 0.1)} tex={`\\pi \\cdot ${tR('5')}^2 = 25\\pi`} size={68} />
      <Eq x={110} y={280} start={at(scene, 2, 0.25)} tex={`\\pi \\cdot ${tr('3')}^2 = 9\\pi`} size={68} />
      <Eq x={110} y={410} start={at(scene, 2, 0.55)} tex={`25\\pi - 9\\pi = {\\color{#0cc281}16\\pi}`} size={68} />
      <Eq x={110} y={520} start={at(scene, 2, 0.8)} tex={`${tR('5')}^2 - ${tr('3')}^2 = {\\color{#0cc281}16}\\ \\checkmark`} size={68} />
    </>
  );
};

// ---------- Proof 1: roll the circle ----------
const GY = 700;
const WR = 110;
const TURN = 2 * Math.PI * WR;
const W0 = 300;

const Rolled: React.FC<{ r: number; x0: number; gy: number; o?: number }> = ({ r, x0, gy, o = 1 }) => {
  const T = 2 * Math.PI * r;
  return (
    <g opacity={o}>
      <line x1={x0 - 10} y1={gy} x2={x0 + T + 2 * r + 10} y2={gy} stroke={SLATE} strokeWidth={2} />
      <line x1={x0} y1={gy} x2={x0 + T} y2={gy} stroke={GRN} strokeWidth={5} />
      <circle cx={x0 + T} cy={gy - r} r={r} fill="rgba(60,131,246,0.10)" stroke={C.muted} strokeWidth={2} />
      {[0, 1, 2].map((i) => (
        <line key={i} x1={x0 + i * 2 * r + 3} y1={gy - 12} x2={x0 + (i + 1) * 2 * r - 3} y2={gy - 12} stroke={SKY} strokeWidth={6} strokeLinecap="round" />
      ))}
      <line x1={x0 + 6 * r} y1={gy - 12} x2={x0 + T} y2={gy - 12} stroke={GRN} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.35);
  const t1 = at(scene, 1, 0.7);
  const prog = ease(f, t0, t1 - t0);
  const s = TURN * prog;
  const wheelO = 1 - 0.8 * F(f, at(scene, 2, 0.0), 12);
  const th = (s / WR) * (180 / Math.PI);
  const sticks = [0, 1, 2].map((m) => F(f, at(scene, 2, 0.2 + 0.2 * m), 30));
  const endX = W0 + TURN;
  const cNum = (m: number) => F(f, at(scene, 2, 0.2 + 0.2 * m) + 26, 8);
  const bit = pulse(f, at(scene, 2, 0.85), at(scene, 3, 0.1));
  const ins = win(f, at(scene, 3, 0.0), at(scene, 4, 0.0));
  const lbC = F(f, at(scene, 1, 0.85), 10);
  const brk = F(f, at(scene, 4, 0.0), 10);
  const showSpoke = f < at(scene, 2, 0.0) + 5 || true;
  void showSpoke;
  const rim = mixc(GRN, '#94a3b8', prog);
  return (
    <>
      <Stage>
        <line x1={200} y1={GY} x2={1750} y2={GY} stroke={SLATE} strokeWidth={3} />
        <line x1={W0} y1={GY} x2={W0 + s} y2={GY} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
        <g opacity={wheelO} transform={`translate(${W0 + s} ${GY - WR}) rotate(${th})`}>
          <circle r={WR} fill="rgba(60,131,246,0.10)" stroke={rim} strokeWidth={6} />
          <line x1={-WR} y1={0} x2={WR} y2={0} stroke={SKY} strokeWidth={8} strokeLinecap="round" />
          <circle cx={0} cy={WR} r={11} fill={GRN} />
          <circle r={7} fill={C.ink} />
        </g>
        {/* three diameters lie on the track */}
        {sticks.map((p, m) => {
          if (p <= 0) return null;
          const x0 = W0 + m * 2 * WR;
          const cx = lerp(endX, x0 + WR, p);
          const cy = lerp(GY - WR, GY - 28, p);
          const rot = lerp(90, 0, p);
          return <line key={m} x1={cx - WR} y1={cy} x2={cx + WR} y2={cy} stroke={SKY} strokeWidth={10} strokeLinecap="round" transform={`rotate(${rot} ${cx} ${cy})`} />;
        })}
        {[0, 1, 2].map((m) => (
          <Lbl key={m} p={[W0 + m * 2 * WR + WR, GY - 78]} text={String(m + 1)} size={56} color={SKY} o={cNum(m)} />
        ))}
        {bit > 0 && <Ln a={[W0 + 6 * WR, GY - 28]} b={[endX, GY - 28]} color={GRN} w={16} o={0.9 * bit} />}
        <Bracket x0={W0 + 6 * WR} x1={endX} y={GY + 40} dir={1} color={C.ink} o={F(f, at(scene, 2, 0.85), 10)} />
        <Lbl p={[W0 + TURN / 2, GY + 70]} text="C" size={64} color={GRN} o={lbC} />
        {/* line 5: the 3-and-a-bit bracket */}
        <Bracket x0={W0} x1={endX} y={GY - 160} dir={-1} color={C.ink} o={brk} />
        {ins > 0 && (
          <g opacity={ins}>
            <rect x={1100} y={130} width={790} height={330} rx={28} fill={C.card} stroke={C.line} strokeWidth={3} />
            <Rolled r={28} x0={1140} gy={350} />
            <Rolled r={56} x0={1400} gy={350} />
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 1190, top: 385, opacity: ins }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>same ratio for every circle</div>
      </div>
      <Tag x={W0 + 6 * WR - 90} y={GY + 62} start={at(scene, 2, 0.85)} color={C.muted} size={44}>a little bit</Tag>
      <TexAt p={[W0 + TURN / 2, GY - 230]} tex="\pi" size={80} o={F(f, at(scene, 4, 0.4), 10)} />
      <Eq x={1180} y={150} start={at(scene, 4, 0.2)} tex={`${tCc('C')} \\div ${td('d')} = \\pi`} size={68} />
      <Eq x={1180} y={260} start={at(scene, 4, 0.6)} tex={`${tCc('C')} = \\pi ${td('d')}`} size={68} />
      <Eq x={1180} y={400} start={at(scene, 5, 0.12)} tex={`${td('d')} = 2${tr('r')}`} size={68} />
      <Eq x={1180} y={510} start={at(scene, 5, 0.45)} tex={`${tCc('C')} = \\pi \\cdot 2${tr('r')} = 2\\pi ${tr('r')}`} size={68} />
      <Boxed x={1165} y={495} w={640} h={104} start={at(scene, 5, 0.85)} />
    </>
  );
};

// ---------- Proof 2: pizza slices -> rectangle ----------
export const PZ: PzCfg = { r: 200, cx: 520, cy: 430, x0: 1150, base: 760 };
const PZc = 2 * 200 * Math.sin(Math.PI / 16);

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sliced = f >= at(scene, 1, 0.0);
  const cut = F(f, at(scene, 0, 0.35), 60);
  const e = F(f, at(scene, 1, 0.0), 20);
  const top = `rgba(60,131,246,${0.22 + 0.18 * e})`;
  const bot = `rgba(60,131,246,${0.22 - 0.04 * e})`;
  const glowT = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.45));
  const glowB = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.85));
  const lineFrames = scene.lines[2].frames;
  const step = Math.max(12, (lineFrames * 0.78 - 30) / 7);
  const startTop = (m: number) => at(scene, 2, 0.04) + m * step;
  const startBot = (m: number) => at(scene, 3, 0.04) + m * step;
  const prog = (k: number) => {
    if (k < 8) return F(f, startTop(7 - k), 30);
    return F(f, startBot(k - 8), 30);
  };
  const hot = (k: number) => {
    const s0 = k < 8 ? startTop(7 - k) : startBot(k - 8);
    return pulse(f, s0 + 2, s0 + 30);
  };
  const crossing = F(f, at(scene, 5, 0.0), 14);
  const morph = F(f, at(scene, 5, 0.42), 60);
  const ghost = 0.6 * (F(f, at(scene, 2, 0.1), 10) - F(f, at(scene, 5, 0.0), 10));
  const lab5 = F(f, at(scene, 4, 0.25), 10);
  const l7 = at(scene, 6, 0);
  const pulseR = pulse(f, at(scene, 6, 0.62), at(scene, 6, 0.9));
  const fig8 = F(f, at(scene, 7, 0.0), 14);
  const fig8Out = 1 - fig8;
  const g8: PzCfg = { r: 100, cx: 600, cy: 440, x0: 0, base: 0 };
  const g8t = lerp(0, 0, 0);
  void g8t;
  const rowsOut = at(scene, 7, 0.0);
  return (
    <>
      <Stage>
        <g opacity={fig8Out}>
          {!sliced && <Disc c={[PZ.cx, PZ.cy]} r={PZ.r} fill={DISC} sw={2} />}
          {!sliced && <CutLines g={PZ} p={cut} />}
          {ghost > 0 && <Disc c={[PZ.cx, PZ.cy]} r={PZ.r} stroke={C.muted} dash="10 10" o={ghost} />}
          {sliced && (
            <Slices g={PZ} top={top} bot={bot} crust={e} glowTop={glowT} glowBot={glowB} prog={prog} hot={hot} o={1 - crossing} />
          )}
          {crossing > 0 && <Strip48 r={200} x0={PZ.x0} base={PZ.base} m={morph} o={crossing} />}
          {/* strip labels */}
          <Bracket x0={PZ.x0} x1={PZ.x0 + 8 * PZc} y={540} dir={-1} color={GRN} o={lab5 * (1 - crossing)} />
          <Bracket x0={PZ.x0 + PZc / 2} x1={PZ.x0 + 8.5 * PZc} y={780} dir={1} color={GRN} o={lab5 * (1 - crossing)} />
          <Bracket x0={PZ.x0} x1={PZ.x0 + Math.PI * 200} y={540} dir={-1} color={GRN} o={crossing * lab5} />
          <Ln a={[PZ.x0 + PZc / 2, 760]} b={[PZ.x0, 563.8]} color={VIO} w={9} o={lab5 * (1 - crossing)} />
          <Ln a={[PZ.x0 - 4 * (1 - morph) * 0, 760]} b={[PZ.x0, 560]} color={VIO} w={9} o={crossing * morph} />
          {l7 > 0 && <rect x={PZ.x0 - 6} y={554} width={Math.PI * 200 + 12} height={212} rx={10} fill="none" stroke={GRN} strokeWidth={6 * pulseR} opacity={pulseR} />}
        </g>
        {/* line 8: same pieces, same area */}
        <g opacity={fig8}>
          <Slices g={g8} top={TOPT} bot={BOTT} prog={() => 0} />
          <Strip48 r={100} x0={1170} base={490} m={1} tri={0} />
        </g>
      </Stage>
      {/* labels */}
      <TexAt p={[520, 183]} tex="\pi r" size={64} color={GRN} o={F(f, at(scene, 1, 0.15), 10) * (1 - F(f, at(scene, 2, 0.4), 10))} />
      <TexAt p={[520, 688]} tex="\pi r" size={64} color={GRN} o={F(f, at(scene, 1, 0.5), 10) * (1 - F(f, at(scene, 2, 0.4), 10))} />
      <Eq x={800} y={190} start={at(scene, 1, 0.6)} tex={`2\\pi ${tr('r')} \\div 2 = \\pi ${tr('r')}`} size={68} out={at(scene, 4, 0.0)} />
      <TexAt p={[PZ.x0 + 4 * PZc, 478]} tex="\pi r" size={64} color={GRN} o={lab5 * fig8Out} />
      <TexAt p={[PZ.x0 + 4.5 * PZc, 822]} tex="\pi r" size={56} color={GRN} o={lab5 * fig8Out} />
      <TexAt p={[PZ.x0 - 44, 660]} tex={tr('r')} size={64} o={lab5 * fig8Out} />
      <div style={{ position: 'absolute', left: PZ.x0, top: 395, fontSize: 44, fontWeight: 800, color: C.muted, opacity: F(f, at(scene, 4, 0.55), 10) * (1 - crossing) }}>almost a parallelogram</div>
      <div style={{ opacity: 1 - F(f, rowsOut, 10) }}>
        <Eq x={140} y={160} start={l7 + 8} tex={`${tAa('A')} = \\text{base} \\times \\text{height}`} size={64} />
        <Eq x={140} y={270} start={at(scene, 6, 0.38)} tex={`= \\pi ${tr('r')} \\times ${tr('r')}`} size={64} />
        <Eq x={140} y={380} start={at(scene, 6, 0.68)} tex={`= \\pi ${tr('r')}^2`} size={72} />
        <Boxed x={125} y={366} w={300} h={116} start={at(scene, 6, 0.8)} />
      </div>
      <Chime at={at(scene, 6, 0.95)} />
      <TexAt p={[960, 440]} tex="\rightleftarrows" size={100} o={fig8} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 600, textAlign: 'center', fontSize: 60, fontWeight: 900, opacity: fig8 }}>same pieces, same area</div>
    </>
  );
};

void [Eq, SLATE];
