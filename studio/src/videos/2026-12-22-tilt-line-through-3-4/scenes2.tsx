import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A_BEST, Axes, B_BEST, CHIME, CS1, CSS, Card, Choices, G, GREY, INK, L, Lbl, Ln, OK, PU, Pt, RED, S3, TexRow, tc } from './parts';

const T = (s: string, size = 52, color?: string) => <Tex tex={s} size={size} color={color} />;
const cs = CS1;

// ---------------------------------------------------------------- the pinwheel
/** Four p x q tiles; prog[i] = 0 (stacked 2 x 2) .. 1 (pinwheel around a (p - q) hole), centred on (cx, cy). */
export const Pinwheel: React.FC<{ cx: number; cy: number; u: number; p: number; q: number; prog: number[]; vis?: number[]; stackCx?: number; stackCy?: number; slide?: number[]; hole?: number; holeLabel?: number; sq?: number; sqLabel?: React.ReactNode; flat?: boolean }> = ({ cx, cy, u, p, q, prog, vis = [1, 1, 1, 1], stackCx = cx, stackCy = cy, slide = [0, 0, 0, 0], hole = 0, holeLabel = 0, sq = 0, sqLabel, flat }) => {
  const s = p + q;
  const X0 = cx - (s * u) / 2, Y0 = cy - (s * u) / 2;
  const pin: [number, number, number][] = [
    [p / 2, q / 2, 0],
    [p + q / 2, p / 2, 90],
    [q + p / 2, p + q / 2, 0],
    [q / 2, q + p / 2, 90],
  ];
  const gx = (p * u) / 2 + 16, gy = (q * u) / 2 + 14;
  const stack: [number, number][] = [[stackCx - gx, stackCy - gy], [stackCx + gx, stackCy - gy], [stackCx - gx, stackCy + gy], [stackCx + gx, stackCy + gy]];
  const hs = (p - q) * u;
  return (
    <>
      {sq > 0 && <div style={{ position: 'absolute', left: X0, top: Y0, width: s * u, height: s * u, border: `6px solid ${INK}`, boxSizing: 'border-box', opacity: sq, borderRadius: 4 }} />}
      {pin.map(([px, py, rot], i) => {
        if (vis[i] <= 0) return null;
        const e = prog[i];
        const x = stack[i][0] + (X0 + px * u - stack[i][0]) * e + slide[i];
        const y = stack[i][1] + (Y0 + py * u - stack[i][1]) * e;
        return (
          <div key={i} style={{ position: 'absolute', left: x - (p * u) / 2, top: y - (q * u) / 2, width: p * u, height: q * u, boxSizing: 'border-box', background: '#eef9f4', borderTop: `${flat ? 3 : 7}px solid ${G}`, borderBottom: `${flat ? 3 : 7}px solid ${G}`, borderLeft: `${flat ? 3 : 7}px solid ${PU}`, borderRight: `${flat ? 3 : 7}px solid ${PU}`, borderRadius: 3, transform: `rotate(${rot * e}deg)`, opacity: vis[i] }} />
        );
      })}
      {hole > 0 && hs > 3 && <div style={{ position: 'absolute', left: X0 + q * u, top: Y0 + q * u, width: hs, height: hs, border: `5px dashed ${RED}`, boxSizing: 'border-box', background: `${RED}18`, opacity: hole }} />}
      {holeLabel > 0 && hs > 120 && <div style={{ position: 'absolute', left: X0 + q * u, top: Y0 + q * u, width: hs, height: hs, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: holeLabel }}><Tex tex="p-q" size={52} color={RED} /></div>}
      {sqLabel && sq > 0 && <div style={{ position: 'absolute', left: cx - 200, width: 400, top: Y0 - 80, display: 'flex', justifyContent: 'center', opacity: sq }}>{sqLabel}</div>}
    </>
  );
};

// ============================================================ sol1-square
export const Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = 48;
  const t6 = ease(f, L(scene, 6, 0.28), 100);
  const p = 6 + (2 * S3 - 6) * t6;
  const q = 12 / p;
  const app = (i: number) => ease(f, L(scene, 0, 0.1 + 0.22 * i), 14);
  const vis = [0, 1, 2, 3].map((i) => (i === 0 ? app(0) : app(i)));
  const slide = [0, 1, 2, 3].map((i) => (i === 0 ? 0 : (1 - app(i)) * 420));
  const n = [0, 1, 2, 3].filter((i) => app(i) > 0.5).length;
  const prog = [0, 1, 2, 3].map((i) => ease(f, L(scene, 1, 0.1) + i * 16, 36));
  const done = t6 > 0.985;
  const sqo = ease(f, L(scene, 1, 0.65), 14);
  return (
    <>
      <Pinwheel cx={470} cy={520} u={u} p={p} q={q} prog={prog} vis={vis} stackCx={470} stackCy={470} slide={slide} sq={sqo} hole={ease(f, L(scene, 2, 0.25), 14)} holeLabel={ease(f, L(scene, 2, 0.45), 14)} sqLabel={done ? <Tex tex="4\sqrt3" size={60} /> : <Tex tex="p+q" size={60} />} />
      <Lbl x={470} y={640} w={500} align="center" start={L(scene, 0, 0.45)} end={L(scene, 1, 0.05)} size={72} color={INK}>× {n}</Lbl>
      <div style={{ position: 'absolute', left: 190, top: 270, opacity: ease(f, L(scene, 0, 0.05), 10) * (1 - ease(f, L(scene, 1, 0.05), 10)) }}>
        <Tex tex={`${tc(G, 'p')}\\times ${tc(PU, 'q')}`} size={56} />
      </div>
      <TexRow x={1400} w={800} y={140} size={60} start={L(scene, 3, 0.35)} tex={`(p+q)^2=4\\times 12+${tc(RED, '(p-q)^2')}`} />
      <Lbl x={1400} y={235} w={800} align="center" start={L(scene, 3, 0.55)} size={44} color={RED} weight={700}>the hole</Lbl>
      <TexRow x={1400} w={800} y={310} size={64} start={L(scene, 4, 0.2)} tex="(p+q)^2\ge 48" />
      <TexRow x={1400} w={800} y={430} size={64} start={L(scene, 4, 0.6)} tex="p+q\ge\sqrt{48}" />
      <TexRow x={1400} w={800} y={550} size={64} start={L(scene, 5, 0.3)} box={OK} tex="\sqrt{48}=4\sqrt3" />
      <TexRow x={1400} w={800} y={690} size={72} start={L(scene, 6, 0.55)} tex={`${tc(G, 'p')}=${tc(PU, 'q')}=2\\sqrt3`} />
    </>
  );
};

// ============================================================ sol1-answer
export const Answer: SceneComponent = ({ scene }) => {
  const c = L(scene, 2, 0.88);
  return (
    <>
      <Axes cs={cs} />
      <Ln cs={cs} a={7} b={7} color={GREY} w={5} dash op={0.9} start={L(scene, 1, 0.1)} dots={false} />
      <Ln cs={cs} a={A_BEST} b={B_BEST} color={OK} w={9} start={L(scene, 0, 0.1)} aText={T(`a=3+${tc(G, '2\\sqrt3')}`, 46)} bText={T(`b=4+${tc(PU, '2\\sqrt3')}`, 46)} lblColor={INK} />
      <Pt cs={cs} />
      <TexRow x={1400} w={800} y={150} size={58} start={L(scene, 0, 0.35)} tex="(3+2\sqrt3)+(4+2\sqrt3)" />
      <TexRow x={1400} w={800} y={250} size={88} start={L(scene, 0, 0.5)} box={OK} color={OK} tex="a+b=7+4\sqrt3" />
      <TexRow x={1400} w={800} y={410} size={72} start={L(scene, 1, 0.3)} tex={'\\approx 13.93<14'} />
      <Card x={1000} y={540} w={860} size={40} start={L(scene, 2, 0.1)}>
        <div style={{ position: 'relative' }}>
          <Choices rel x={0} y={0} w={796} cols={3} size={38} hi={{ i: 2, at: c }} />
        </div>
      </Card>
      <Sequence from={c} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ sol2
const SC = CSS;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = L(scene, 2, 0);
  const e8 = L(scene, 8, 0);
  const cancel = f >= L(scene, 5, 0.45);
  const iconO = ease(f, L(scene, 6, 0.1), 10) * (1 - ease(f, e8, 8));
  return (
    <>
      <Axes cs={SC} />
      <Ln cs={SC} a={5} b={10} color={INK} w={6} aText={T('a', 44)} bText={T('b', 44)} aSize={44} />
      <Pt cs={SC} />
      <TexRow x={1300} w={1100} y={110} size={72} start={L(scene, 0, 0.35)} end={e2} tex="\dfrac{x}{a}+\dfrac{y}{b}=1" />
      <TexRow x={1300} w={1100} y={340} size={52} start={L(scene, 1, 0.3)} end={e2} tex={`(a,\\,0):\\quad\\dfrac{a}{a}+\\dfrac{0}{b}=1`} />
      <TexRow x={1300} w={1100} y={470} size={52} start={L(scene, 1, 0.7)} end={e2} tex={`(0,\\,b):\\quad\\dfrac{0}{a}+\\dfrac{b}{b}=1`} />
      <TexRow x={1300} w={1100} y={100} size={50} box={C.violet} start={L(scene, 2, 0.4)} end={e8} tex="\dfrac{3}{a}+\dfrac{4}{b}=1" />
      <TexRow x={1300} w={1100} y={245} size={46} start={L(scene, 3, 0.3)} end={e8} tex="a+b=(a+b)\cdot 1=(a+b)\left(\dfrac{3}{a}+\dfrac{4}{b}\right)" />
      <TexRow x={1300} w={1100} y={335} size={50} start={L(scene, 4, 0.4)} end={e8} tex={`\\ \\ =3+4+${tc(PU, '\\dfrac{3b}{a}')}+${tc(G, '\\dfrac{4a}{b}')}`} />
      {!cancel && <TexRow x={1250} w={1100} y={450} size={50} start={L(scene, 5, 0.15)} end={e8} tex={`${tc(PU, '\\dfrac{3b}{a}')}\\times ${tc(G, '\\dfrac{4a}{b}')}=12`} />}
      {cancel && <TexRow x={1250} w={1100} y={450} size={50} start={-999} end={e8} tex={`${tc(PU, '\\dfrac{3\\cancel{b}}{\\cancel{a}}')}\\times ${tc(G, '\\dfrac{4\\cancel{a}}{\\cancel{b}}')}=12`} />}
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: iconO }}>
        <Pinwheel cx={1660} cy={500} u={13} p={6} q={2} prog={[1, 1, 1, 1]} sq={1} flat />
      </div>
      <Lbl x={1660} y={570} w={300} align="center" start={L(scene, 6, 0.3)} end={e8} size={44} color={GREY}>product 12</Lbl>
      <TexRow x={1250} w={1100} y={595} size={50} start={L(scene, 7, 0.25)} end={e8} tex={`${tc(PU, '\\dfrac{3b}{a}')}+${tc(G, '\\dfrac{4a}{b}')}\\ge 4\\sqrt3`} />
      <TexRow x={1300} w={1100} y={735} size={56} box={OK} start={L(scene, 7, 0.6)} tex="a+b\ge 7+4\sqrt3" />
      <Card x={800} y={200} w={1040} size={64} color={C.violet} start={L(scene, 8, 0.1)}>
        <div style={{ textAlign: 'center' }}>Fractions adding to <span style={{ color: C.violet }}>1</span>?<br />Multiply by it!</div>
      </Card>
    </>
  );
};
