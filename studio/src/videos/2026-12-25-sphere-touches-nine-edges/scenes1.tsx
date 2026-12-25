import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ALL, BOT, Chip, Chips5, Corners, G, lerp3, Lbl, mid, mkPj, NEVER, Prism, PT, PTx, pulse, QCard, Rt3, SIDE, Svg, TexAt, TICK, TOP, unit, V3, VT, win, XC, YC, ZC } from './parts';

const L = at;
const O3: V3 = [0, 0, 0];
const GR: G = { cx: 1400, cy: 470, s: 80 };
const FAINT = { c: '#333', w: 7, o: 0.3 };
const col3 = (n: string) => (BOT.includes(n) ? C.amber : TOP.includes(n) ? C.violet : C.blue);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { cx: 960, cy: 420, s: 85 };
  const pj = mkPj(g);
  const vol = L(scene, 0, 0.72);
  const gl = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <>
      <Svg><Prism g={g} edge={(n) => (n === 'PQ' ? { c: C.red, w: 12 + 5 * gl } : undefined)} /></Svg>
      <PT pj={pj} p={lerp3(VT[0], VT[1], 0.5)} dy={66} size={110} color={C.red} start={0}>6</PT>
      <Chip x={1330} y={190} color={C.violet} size={64} solid start={vol}>Volume = ?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pj = mkPj(GR);
  const t0 = ease(f, L(scene, 0, 0.3), 14) * 0.2;
  const sd = ease(f, L(scene, 1, 0.2), 14);
  const rt = ease(f, L(scene, 1, 0.55), 10);
  const idx = (n: string) => ALL.indexOf(n);
  const six = L(scene, 2, 0.62);
  return (
    <>
      <Svg>
        <Prism g={GR} tints={[[C.amber, t0], [C.violet, t0]]} edge={(n) => (SIDE.includes(n) ? { c: C.blue, w: 8 + 6 * sd } : n === 'PQ' ? { c: ease(f, six, 10) > 0 ? C.red : '#333', w: 8 + 6 * ease(f, six, 10) } : undefined)}
          dots={(n) => ease(f, L(scene, 2, 0.1 + 0.03 * idx(n)), 8)}>
          {(p) => (<>
            <Rt3 pj={p} p={VT[0]} d1={unit(VT[0], VT[1])} d2={[0, 0, 1]} o={rt} />
            <Rt3 pj={p} p={VT[1]} d1={unit(VT[1], VT[2])} d2={[0, 0, 1]} o={rt} />
            <Rt3 pj={p} p={VT[2]} d1={unit(VT[2], VT[0])} d2={[0, 0, 1]} o={rt} />
          </>)}
        </Prism>
      </Svg>
      <PT pj={pj} p={mid('PQ')} dy={70} size={84} color={C.red} start={six}>6</PT>
      <QCard x={60} y={130} w={860} size={42} marks={[L(scene, 0, 0.3), six, L(scene, 2, 0.9)]} />
      <Chip x={60} y={548} color={C.violet} size={60} solid start={L(scene, 2, 0.88)}>Volume = ?</Chip>
      <Chips5 x={60} y={650} show={(i) => L(scene, 3, [0.12, 0.3, 0.46, 0.62, 0.78][i])} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pj = mkPj(GR);
  const bulge = ease(f, L(scene, 0, 0.5), 14) * (1 - ease(f, L(scene, 1, 0), 14));
  const grp = [L(scene, 1, 0.3), L(scene, 1, 0.5), L(scene, 1, 0.74)];
  const gc = [C.amber, C.violet, C.blue];
  const groups = [BOT, TOP, SIDE];
  const p0 = pulse(f, 0, 70);
  const q = L(scene, 2, 0.55);
  const tx = (k: number) => ['\\textcolor{#f59f0a}{3}', '\\textcolor{#f59f0a}{3}+\\textcolor{#7b61ff}{3}', '\\textcolor{#f59f0a}{3}+\\textcolor{#7b61ff}{3}+\\textcolor{#3c83f6}{3}', '\\textcolor{#f59f0a}{3}+\\textcolor{#7b61ff}{3}+\\textcolor{#3c83f6}{3}=9'][k];
  const e = [grp[0], grp[1], grp[2], grp[2] + 40, L(scene, 2, 0)];
  return (
    <>
      <Svg>
        <Prism g={GR} ball={1 + 2.2 * bulge}
          edge={(n) => {
            const gi = groups.findIndex((x) => x.includes(n));
            const lit = ease(f, grp[gi], 10);
            if (n === 'PQ' && f >= q) return { c: C.red, w: 12 + 5 * pulse(f, q, 60) };
            return { c: lit > 0 ? gc[gi] : '#333', w: 8 + 5 * p0 * (1 - lit) + 5 * lit };
          }} />
      </Svg>
      <PT pj={pj} p={mid('PQ')} dy={70} size={84} color={C.red} start={0}>6</PT>
      {[0, 1, 2, 3].map((k) => <TexAt key={k} x={490} y={230} w={860} size={100} start={e[k]} end={e[k + 1]} tex={tx(k)} />)}
      <div style={{ position: 'absolute', left: 60, top: 470, width: 860, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 22, opacity: win(f, L(scene, 2, 0.1)) }}>
        <Tex tex="V=" size={64} />
        <div style={{ textAlign: 'center' }}><Tex tex="\text{base area}" size={64} /><div style={{ fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, q + 10, 10) }}>?</div></div>
        <Tex tex="\times" size={64} />
        <div style={{ textAlign: 'center' }}><Tex tex="\text{height}" size={64} /><div style={{ fontSize: 80, fontWeight: 900, color: C.red, opacity: ease(f, q + 16, 10) }}>?</div></div>
      </div>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => {
  const g: G = { cx: 1300, cy: 185, s: 40 };
  return (
    <>
      <Svg><Prism g={g} /></Svg>
      <QCard x={60} y={130} w={860} size={42} />
      <Chips5 x={60} y={560} show={() => 0} />
      <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
    </>
  );
};

// ============================================================ sol1-corner
export const GZ: G = { cx: 1270, cy: 400, s: 105 };
const T3 = (n: string) => mid(n);
export const tick = (a: [number, number], b: [number, number], o = 1) => {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(d[0], d[1]), p = [-d[1] / n, d[0] / n];
  return <line x1={m[0] - 14 * p[0]} y1={m[1] - 14 * p[1]} x2={m[0] + 14 * p[0]} y2={m[1] + 14 * p[1]} stroke="#fff" strokeWidth={6} opacity={o} />;
};
export const SolCorner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pj = mkPj(GZ);
  const P = VT[0];
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0.1);
  const mine = ['PQ', 'PR', 'PP'];
  const lit = ease(f, L(scene, 0, 0.3), 12);
  const pur = ease(f, l4, 14);
  const tri = (n: string) => `${pj(P).join(',')} ${pj(T3(n)).join(',')} ${pj(O3).join(',')}`;
  const rad = (n: string, o: number) => { const a = pj(O3), b = pj(T3(n)); return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.primary} strokeWidth={7} opacity={o} />; };
  const rO = [ease(f, l1 + 10, 10), ease(f, l3 + 10, 10), ease(f, l3 + 24, 10)];
  const FX = (i: number) => 150 + i * 230;
  const flat = (i: number, o: number) => {
    const px = FX(i), tx = px + 190;
    return (
      <g key={i} opacity={o}>
        <polygon points={`${px},640 ${tx},640 ${tx},410`} fill={C.violetSoft} stroke="none" />
        <line x1={px} y1={640} x2={tx} y2={640} stroke={pur > 0 ? XC : C.ink} strokeWidth={9} strokeLinecap="round" />
        <line x1={tx} y1={640} x2={tx} y2={410} stroke={C.primary} strokeWidth={9} strokeLinecap="round" />
        <line x1={px} y1={640} x2={tx} y2={410} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" />
        <polyline points={`${tx - 30},640 ${tx - 30},610 ${tx},610`} fill="none" stroke={C.red} strokeWidth={5} />
        {pur > 0 && tick([px, 640], [tx, 640], pur)}
      </g>
    );
  };
  return (
    <>
      <Svg>
        <Prism g={GZ} ball={0.8} edge={(n) => (mine.includes(n) ? { c: '#333', w: 8 + 5 * lit } : { ...FAINT, o: 0.3 })} dots={(n) => (mine.includes(n) ? lit : 0)}>
          {(p) => (<>
            <polygon points={tri('PQ')} fill={C.violetSoft} opacity={win(f, l2 + 14)} />
            <polygon points={tri('PR')} fill={C.violetSoft} opacity={win(f, l3 + 6)} />
            <polygon points={tri('PP')} fill={C.violetSoft} opacity={win(f, l3 + 20)} />
            {rad('PQ', rO[0])}{rad('PR', rO[1])}{rad('PP', rO[2])}
            <circle cx={p(O3)[0]} cy={p(O3)[1]} r={11} fill={C.ink} opacity={ease(f, l1, 8)} />
            <Rt3 pj={p} p={T3('PQ')} d1={unit(T3('PQ'), O3)} d2={unit(VT[0], VT[1])} k={0.6} o={ease(f, l1 + 14, 8)} />
            <line x1={p(P)[0]} y1={p(P)[1]} x2={p(O3)[0]} y2={p(O3)[1]} stroke={C.ink} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, l2 + 4, 10)} />
            {mine.map((n) => <g key={n} opacity={pur}><line x1={p(P)[0]} y1={p(P)[1]} x2={p(T3(n))[0]} y2={p(T3(n))[1]} stroke={XC} strokeWidth={14} strokeLinecap="round" />{tick(p(P), p(T3(n)))}</g>)}
          </>)}
        </Prism>
        {flat(0, ease(f, l2 + 10, 12))}{flat(1, ease(f, l3 + 6, 12))}{flat(2, ease(f, l3 + 20, 12))}
      </Svg>
      <PT pj={pj} p={P} dx={-40} dy={10} size={60} color={C.ink} start={0}>P</PT>
      <Lbl x={FX(0) + 204} y={445} w={200} size={46} color={C.primary} start={l2 + 24}>radius</Lbl>
      <Lbl x={FX(0) + 95} y={470} w={200} size={44} color={C.ink} start={l2 + 34} align="right">long side</Lbl>
      <Lbl x={FX(0)} y={655} w={190} size={46} color={XC} start={l4} align="center">stretch</Lbl>
      <TexAt x={480} y={730} w={900} size={52} start={l4 + 12} tex={'\\text{stretch}^2=\\text{long side}^2-\\text{radius}^2'} />
    </>
  );
};

// ============================================================ sol1-base
export const SolBase: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Pp: [number, number] = [120, 680], Qp: [number, number] = [690, 680], Rp: [number, number] = [215, 215];
  const T1: [number, number] = [310, 680], T2: [number, number] = [158, 494], T3p: [number, number] = [419, 414];
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const s = (a: [number, number], b: [number, number], c: string, o: number) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={14} strokeLinecap="round" opacity={o} />;
  const lab = ease(f, L(scene, 0, 0.35), 12);
  const px = (c: string) => `\\textcolor{${c}}`;
  const X = `${px(XC)}{x}`, Y = `${px(YC)}{y}`, Z = `${px(ZC)}{z}`;
  const gp = (g: G) => mkPj(g);
  const g: G = { cx: 1440, cy: 470, s: 78 };
  const pj = gp(g);
  const slide = ease(f, l4 + 20, 50);
  return (
    <>
      <Svg>
        <polygon points={`${Pp} ${Qp} ${Rp}`} fill="none" stroke="#333" strokeWidth={8} strokeLinejoin="round" />
        {s(Pp, T1, XC, lab)}{s(Pp, T2, XC, lab)}{s(Qp, T1, YC, lab)}{s(Qp, T3p, YC, lab)}{s(Rp, T2, ZC, lab)}{s(Rp, T3p, ZC, lab)}
        {[T1, T2, T3p].map((t, i) => <circle key={i} cx={t[0]} cy={t[1]} r={13} fill={C.primary} stroke="#fff" strokeWidth={3} />)}
        {ease(f, l4, 10) > 0 && (
          <Prism g={g} ball={0.6} edge={() => ({ c: '#333', w: 6, o: 0.28 })} tints={[[C.amber, 0.18], [C.violet, 0]]}>
            {(p) => {
              const poly = [0, 1, 2].map((i) => p(lerp3(VT[i], VT[i + 3], slide)).join(',')).join(' ');
              return <polygon points={poly} fill={C.amber} fillOpacity={0.3} stroke={C.amber} strokeWidth={8} opacity={ease(f, l4 + 10, 10)} />;
            }}
          </Prism>
        )}
      </Svg>
      <TexAt x={215} y={725} w={160} size={56} start={L(scene, 0, 0.3)} tex={X} />
      <TexAt x={85} y={555} w={100} size={56} start={L(scene, 0, 0.3)} tex={X} />
      <TexAt x={500} y={725} w={160} size={56} start={L(scene, 0, 0.5)} tex={Y} />
      <TexAt x={615} y={500} w={100} size={56} start={L(scene, 0, 0.5)} tex={Y} />
      <TexAt x={130} y={330} w={100} size={56} start={L(scene, 0, 0.7)} tex={Z} />
      <TexAt x={375} y={235} w={100} size={56} start={L(scene, 0, 0.7)} tex={Z} />
      <Lbl x={Pp[0] - 60} y={Pp[1] + 20} w={100} size={52} start={0}>P</Lbl>
      <Lbl x={Qp[0] + 10} y={Qp[1] + 20} w={100} size={52} start={0}>Q</Lbl>
      <Lbl x={Rp[0] - 70} y={Rp[1] - 20} w={100} size={52} start={0}>R</Lbl>
      <TexAt x={1420} y={140} w={800} size={64} start={L(scene, 1, 0.15)} end={l4} tex={`PQ=${X}+${Y}`} />
      <TexAt x={1420} y={230} w={800} size={64} start={L(scene, 1, 0.5)} end={l4} tex={`QR=${Y}+${Z}`} />
      <TexAt x={1420} y={320} w={800} size={64} start={L(scene, 1, 0.8)} end={l4} tex={`RP=${Z}+${X}`} />
      <TexAt x={1420} y={420} w={900} size={64} start={l2 + 20} end={l3} tex={`(${X}+${Y})+(${Z}+${X})-(${Y}+${Z})`} />
      <TexAt x={1420} y={420} w={900} size={64} start={l3} end={l4} tex={`(${X}+\\cancel{${Y}})+(\\cancel{${Z}}+${X})-(\\cancel{${Y}}+\\cancel{${Z}})`} />
      <TexAt x={1420} y={530} w={900} size={80} start={L(scene, 3, 0.55)} end={l4} tex={`=2${X}`} />
      <PTx pj={pj} p={VT[3]} dx={-40} dy={-6} start={l4 + 55} size={56} w={80} tex={X} color={XC} />
      <PTx pj={pj} p={VT[4]} dx={44} dy={-6} start={l4 + 62} size={56} w={80} tex={Y} />
      <PTx pj={pj} p={VT[5]} dx={36} dy={-10} start={l4 + 69} size={56} w={80} tex={Z} />
    </>
  );
};

// ============================================================ sol1-height
export const SolHeight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: G = { cx: 1400, cy: 450, s: 80 };
  const pj = mkPj(g);
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0);
  const climb = ease(f, L(scene, 0, 0.1), 50);
  const half = (a: string, c: string, o: number) => ({ a, c, o });
  void half;
  const sideOn = [ease(f, L(scene, 0, 0.1), 12), ease(f, L(scene, 1, 0.1), 12), ease(f, L(scene, 1, 0.5), 12)];
  const sc = [XC, YC, ZC];
  const flash = (n: string) => ease(f, l3 + 40 + 6 * ALL.indexOf(n), 10) * (1 - ease(f, l4 + 20, 14));
  const off: Record<string, [number, number]> = { PQ: [0, 50], PR: [46, 22], QR: [22, -40], tPQ: [0, 48], tPR: [-52, -6], tQR: [18, -44], PP: [-48, 0], QQ: [48, 0], RR: [48, 0] };
  const bars = (i: number, c: string) => <rect key={i} x={170 + i * 150} y={420} width={70} height={190} rx={12} fill={c} opacity={win(f, l2 + 4 + i * 6, l3)} />;
  return (
    <>
      <Svg>
        <Prism g={g} dots={() => 1}
          edge={(n) => {
            const k = SIDE.indexOf(n);
            const fl = flash(n);
            if (fl > 0) return { c: C.primary, w: 8 + 7 * fl };
            if (k >= 0) return { c: sc[k], w: 8 + 6 * sideOn[k] };
            return n === 'PQ' ? { c: C.red, w: 12 } : undefined;
          }}>
          {(p) => {
            const P0 = VT[0], P1 = VT[3];
            const d = lerp3(P0, P1, climb);
            return <circle cx={p(d)[0]} cy={p(d)[1]} r={16} fill={XC} stroke="#fff" strokeWidth={4} opacity={win(f, L(scene, 0, 0.1), l1)} />;
          }}
        </Prism>
        {bars(0, XC)}{bars(1, YC)}{bars(2, ZC)}
      </Svg>
      <PT pj={pj} p={mid('PQ')} dy={74} size={84} color={C.red} start={0}>6</PT>
      <PTx pj={pj} p={lerp3(VT[0], VT[3], 0.25)} dx={-40} start={L(scene, 0, 0.35)} size={56} w={80} color={XC} tex="x" />
      <PTx pj={pj} p={lerp3(VT[0], VT[3], 0.75)} dx={-40} start={L(scene, 0, 0.55)} size={56} w={80} color={XC} tex="x" />
      <TexAt x={480} y={140} w={800} size={60} start={L(scene, 0, 0.78)} end={l3} tex={"PP'=2x"} color={XC} />
      <TexAt x={480} y={225} w={800} size={60} start={L(scene, 1, 0.3)} end={l3} tex={"QQ'=2y"} color={YC} />
      <TexAt x={480} y={310} w={800} size={60} start={L(scene, 1, 0.7)} end={l3} tex={"RR'=2z"} color={ZC} />
      <TexAt x={480} y={635} w={860} size={60} start={l2 + 20} end={l3} tex="2x=2y=2z" />
      <TexAt x={480} y={730} w={860} size={72} start={L(scene, 2, 0.65)} end={l3} tex="x=y=z" color={C.primary} />
      <TexAt x={480} y={280} w={900} size={72} start={l3 + 8} end={l4} tex="x+y=x+x=2x" />
      {ALL.filter((n) => n !== 'PQ').map((n, i) => <PT key={n} pj={pj} p={mid(n)} dx={off[n][0]} dy={off[n][1]} size={62} w={80} color={C.red} start={l4 + 8 + 7 * i}>6</PT>)}
      <TexAt x={480} y={260} w={900} size={80} start={L(scene, 4, 0.55)} tex="2x=6" />
      <TexAt x={480} y={380} w={900} size={96} start={L(scene, 4, 0.8)} tex="x=3" color={C.primary} />
    </>
  );
};
void NEVER; void Corners; void Chip;
