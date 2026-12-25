import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AX, Board, Card, CHIME, Choices5, Chord, Chip, CLab, col, d2, Dot, kf, Lbl, MAIN, Mk, NEVER, OTH, Pin, PLab, Pt, PTS, QCard, sc, SqStrip, Stick, Svg, TexAt, TICK, Tx, whole, win, OR } from './parts';

const GREY = '#aeb4c2';
const HOOK: [Pt, Pt] = [[5, 0], [0, 5]];
const AllDots: React.FC<{ start?: number; color?: (p: Pt, i: number) => string; r?: number }> = ({ start = 0, color, r }) => (
  <>{PTS.map((p, i) => <Dot key={i} v={MAIN} p={p} start={start} r={r} color={color ? color(p, i) : undefined} />)}</>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slide = ease(f, L(scene, 1, 0) + 4, 22);
  const x1 = 772 - 32 * slide, y1 = 408 + 32 * slide;
  const k = 297;
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        <line x1={740} y1={440} x2={440} y2={140} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        <Dot v={MAIN} p={[5, 0]} r={11} />
        <Dot v={MAIN} p={[0, 5]} r={11} />
        <Tx x={535} y={355} start={0} color={C.red} size={90}>?</Tx>
        <Stick x1={x1} y1={y1} x2={x1 - k} y2={y1 - k} o={ease(f, L(scene, 0, 0.3), 12)} />
        <Tx x={(x1 + x1 - k) / 2 + 62} y={(y1 + y1 - k) / 2 - 22} start={L(scene, 0, 0.4)} color={C.violet} size={72}>7</Tx>
      </Svg>
      <Lbl x={900} y={250} start={L(scene, 0, 0.5)} size={76} w={900}>Chord or stick?</Lbl>
      <Lbl x={900} y={360} start={L(scene, 1, 0.2)} size={56} color={C.muted} w={900}>The ends almost meet!</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = win(f, L(scene, 1, 0), L(scene, 2, 0));
  const ring = 16 + 12 * Math.abs(Math.sin(f / 5));
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {HOOK.map((p, i) => { const [x, y] = sc(MAIN, p); return <circle key={i} cx={x} cy={y} r={ring} fill="none" stroke={OR} strokeWidth={6} opacity={pulse} />; })}
        <Dot v={MAIN} p={[5, 0]} r={11} />
        <Dot v={MAIN} p={[0, 5]} r={11} />
      </Svg>
      <QCard x={860} y={110} w={1000} size={44} hl={[L(scene, 0, 0.75), L(scene, 1, 0.45), L(scene, 2, 0.35)]} />
      <Choices5 x={860} y={575} w={1000} size={54} show={() => 0} light={(i) => L(scene, 3, 0.12 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [rx, ry] = sc(MAIN, [5, 0]);
  const [qx, qy] = sc(MAIN, [Math.sqrt(24), 1]);
  const ar = ease(f, L(scene, 0, 0.35), 14);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        <Dot v={MAIN} p={[0, 0]} r={9} start={L(scene, 0, 0.1)} />
        <line x1={440} y1={440} x2={440 + 300 * ar} y2={440} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
        <Tx x={590} y={425} start={L(scene, 0, 0.55)} color={C.violet} size={56}>5</Tx>
        <circle cx={rx} cy={ry} r={24} fill="none" stroke={C.green} strokeWidth={6} opacity={ease(f, L(scene, 1, 0.1), 8)} />
        <circle cx={qx} cy={qy} r={24} fill="none" stroke={C.red} strokeWidth={6} opacity={ease(f, L(scene, 1, 0.5), 8)} />
        <Chord v={MAIN} a={HOOK[0]} b={HOOK[1]} start={L(scene, 2, 0.05)} color={C.ink} w={8} />
        <Tx x={545} y={350} start={L(scene, 2, 0.15)} color={C.red} size={80}>?</Tx>
        <Dot v={MAIN} p={[5, 0]} r={11} start={L(scene, 1, 0.1)} />
      </Svg>
      <Mk x={rx + 38} y={ry - 24} ok start={L(scene, 1, 0.15)} size={48} />
      <Mk x={qx + 38} y={qy - 52} ok={false} start={L(scene, 1, 0.55)} size={48} />
      <TexAt x={900} y={120} start={L(scene, 0, 0.4)} size={64} tex={`\\text{radius}=5,\\quad 5^2=25`} />
      <Card x={900} y={290} w={880} start={L(scene, 1, 0.15)} border={C.green} size={46}>On a grid crossing, and on the circle</Card>
      <Card x={900} y={430} w={880} start={L(scene, 1, 0.55)} border={C.red} size={46}>On the circle, but between crossings</Card>
      <Chip x={900} y={600} color={C.primary} size={52} solid start={L(scene, 2, 0.15)}>count the whole-number lengths</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={120} w={1200} size={46} />
    <Choices5 x={100} y={520} w={1200} size={58} show={() => 0} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-dots
const TILES = [0, 1, 4, 9, 16, 25];
export const Sol1Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tcol = (v: number) => (v === 0 || v === 25 ? (f >= L(scene, 1, 0.1) ? C.green : null) : v === 9 || v === 16 ? (f >= L(scene, 2, 0.1) ? C.violet : null) : f >= L(scene, 4, 0.1) ? C.red : null);
  const all: Pt[] = [...AX, ...OTH];
  const t = (p: Pt): number => {
    const i = all.findIndex((q) => q[0] === p[0] && q[1] === p[1]);
    if (i < 4) return L(scene, 1, 0.3 + 0.17 * i);
    if (i < 6) return L(scene, 2, 0.45 + 0.17 * (i - 4));
    return L(scene, 3, 0.3 + 0.1 * (i - 6));
  };
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {all.map((p, i) => <Dot key={i} v={MAIN} p={p} start={t(p)} r={11} />)}
      </Svg>
      {TILES.map((v, i) => {
        const c = tcol(v);
        const o = ease(f, L(scene, 0, 0.35 + 0.08 * i), 10);
        return (
          <div key={v} style={{ position: 'absolute', left: 880 + i * 150, top: 110, width: 120, height: 100, boxSizing: 'border-box', borderRadius: 20, background: c ? c + '22' : '#fff', border: `5px solid ${c ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: c ?? C.ink, opacity: o, transform: `scale(${(0.6 + 0.4 * o) * (c ? 1.06 : 1)})` }}>
            {v}
          </div>
        );
      })}
      <Lbl x={880 + 150} y={225} w={120} align="center" size={50} color={C.red} start={L(scene, 4, 0.1)}>24 ✗</Lbl>
      <Lbl x={880 + 300} y={225} w={120} align="center" size={50} color={C.red} start={L(scene, 4, 0.25)}>21 ✗</Lbl>
      <TexAt x={880} y={320} start={L(scene, 1, 0.1)} tex={`${col(C.green, '0')}+${col(C.green, '25')}=25`} size={64} />
      <TexAt x={880} y={420} start={L(scene, 2, 0.1)} tex={`${col(C.violet, '9')}+${col(C.violet, '16')}=25`} size={64} />
      <TexAt x={880} y={520} start={L(scene, 3, 0.08)} tex={'2\\times2\\times2=8'} size={64} />
      <Lbl x={880} y={600} start={L(scene, 3, 0.2)} size={42} color={C.muted} w={560}>orders × signs × signs</Lbl>
      <TexAt x={880} y={690} start={L(scene, 4, 0.6)} tex={'4+8=12\\ \\text{dots}'} size={72} color={C.primary} />
    </>
  );
};

// ============================================================ sol1-plan
export const Sol1Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.3), t2 = L(scene, 2, 0.1);
  const rot = kf(f, [[t1, 0], [t1 + 60, -90]]);
  const sy = kf(f, [[L(scene, 2, 0.3), 1], [L(scene, 2, 0.5), -1]]);
  const sd = kf(f, [[L(scene, 2, 0.55), 1], [L(scene, 2, 0.75), -1]]);
  const purple = f >= L(scene, 1, 0);
  const amber = f >= L(scene, 2, 0);
  const flick = [[[5, 0], [-3, -4]], [[0, 5], [3, -4]], [[4, 3], [-4, -3]], [[-5, 0], [3, 4]], [[0, -5], [-4, 3]], [[3, -4], [-3, 4]]] as [Pt, Pt][];
  return (
    <>
      <Svg>
        <g transform={`translate(440 440) rotate(${rot}) translate(-440 -440) translate(440 440) scale(1 ${sy}) translate(-440 -440) translate(440 440) rotate(-45) scale(1 ${sd}) rotate(45) translate(-440 -440)`}>
          <Board v={MAIN} r2={25} />
          {flick.map(([a, b], i) => {
            const [x1, y1] = sc(MAIN, a), [x2, y2] = sc(MAIN, b);
            const s = L(scene, 0, 0.25 + 0.1 * i);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GREY} strokeWidth={4} opacity={0.8 * win(f, s, s + 12)} />;
          })}
          {PTS.map((p, i) => {
            const ax = i < 4;
            const c = ax ? (purple ? C.violet : C.ink) : amber ? OR : C.ink;
            const glow = ax ? (purple ? 1 : 0) : amber ? 1 : 0;
            const [x, y] = sc(MAIN, p);
            return <g key={i}>{glow > 0 && <circle cx={x} cy={y} r={22} fill={c} opacity={0.25} />}<circle cx={x} cy={y} r={11} fill={c} stroke="#fff" strokeWidth={2} /></g>;
          })}
        </g>
        <Pin v={MAIN} p={[5, 0]} start={L(scene, 2, 0.85)} />
        <Pin v={MAIN} p={[4, 3]} start={L(scene, 2, 0.92)} />
        {/* sample triangle */}
        <g opacity={win(f, L(scene, 3, 0.1))}>
          <line x1={900} y1={380} x2={1250} y2={380} stroke={C.violet} strokeWidth={8} />
          <line x1={1250} y1={380} x2={1250} y2={170} stroke={C.green} strokeWidth={8} />
          <line x1={900} y1={380} x2={1250} y2={170} stroke={C.ink} strokeWidth={8} />
        </g>
        <Tx x={1075} y={440} start={L(scene, 3, 0.2)} color={C.violet} size={50}>across</Tx>
        <Tx x={1340} y={290} start={L(scene, 3, 0.3)} color={C.green} size={50}>up</Tx>
        <Tx x={1010} y={250} start={L(scene, 3, 0.4)} color={C.ink} size={50}>length</Tx>
      </Svg>
      <TexAt x={880} y={520} start={L(scene, 3, 0.45)} size={64} tex={`${col(C.violet, '\\text{across}^2')}+${col(C.green, '\\text{up}^2')}=\\text{length}^2`} />
      <Chip x={900} y={110} color={C.violet} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)}>4 dots, turn</Chip>
      <Chip x={900} y={110} color={OR} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)}>8 dots, turn and flip</Chip>
    </>
  );
};

// ============================================================ sol1-side
const MIRROR: Pt[] = [[4, 3], [3, 4], [-3, 4], [-4, 3]];
const SIDE_ROWS = ['1^2+3^2=10', '2^2+4^2=20', '8^2+4^2=80', '9^2+3^2=90'];
export const Sol1Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P: Pt = [5, 0];
  const t3 = (i: number) => L(scene, 3, 0.1 + 0.21 * i);
  const [cx, cy] = [1560, 620];
  const [ax, ay] = sc(MAIN, [0, 5]);
  const slide = ease(f, L(scene, 2, 0.3), 16);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {/* mirror chords (grey) */}
        {MIRROR.map((p, i) => <g key={i}><Chord v={MAIN} a={P} b={p} start={t3(i)} color={GREY} w={4} /><Chord v={MAIN} a={P} b={[p[0], -p[1]]} start={t3(i)} color={GREY} w={4} /></g>)}
        {MIRROR.map((p, i) => <g key={'t' + i}>
          <Chord v={MAIN} a={P} b={[p[0], 0]} start={t3(i) + 6} color={C.violet} w={5} dash="12 8" end={t3(i) + 36} />
          <Chord v={MAIN} a={[p[0], 0]} b={p} start={t3(i) + 12} color={C.violet} w={5} dash="12 8" end={t3(i) + 36} />
        </g>)}
        <Chord v={MAIN} a={P} b={[-5, 0]} start={L(scene, 0, 0.35)} color={C.green} w={8} />
        <CLab v={MAIN} a={P} b={[-5, 0]} start={L(scene, 0, 0.6)} text="10 ✓" dx={-120} dy={-36} />
        <Chord v={MAIN} a={P} b={[0, 5]} start={L(scene, 1, 0.1)} color={C.ink} w={8} end={L(scene, 3, 0)} />
        <Chord v={MAIN} a={P} b={[0, 5]} start={L(scene, 3, 0)} dur={1} color={GREY} w={4} />
        <Chord v={MAIN} a={P} b={[0, -5]} start={L(scene, 3, 0.05)} color={GREY} w={4} />
        <Chord v={MAIN} a={P} b={[0, 0]} start={L(scene, 1, 0.3)} color={C.violet} w={6} dash="12 8" end={L(scene, 2, 0)} />
        <Chord v={MAIN} a={[0, 0]} b={[0, 5]} start={L(scene, 1, 0.4)} color={C.violet} w={6} dash="12 8" end={L(scene, 2, 0)} />
        <Tx x={590} y={492} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)} color={C.violet} size={52}>5</Tx>
        <Tx x={410} y={300} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} color={C.violet} size={52} anchor="end">5</Tx>
        <Dot v={MAIN} p={[0, 0]} r={8} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} />
        {PTS.map((p, i) => <Dot key={i} v={MAIN} p={p} r={11} />)}
        <Pin v={MAIN} p={P} start={L(scene, 0, 0)} />
        <Tx x={740} y={514} start={L(scene, 0, 0.1)} color={C.violet} size={48}>(5, 0)</Tx>
        {/* stick returns */}
        <g opacity={win(f, L(scene, 2, 0.25), L(scene, 3, 0))}><Stick x1={740 + 32 * (1 - slide)} y1={440 - 32 * (1 - slide)} x2={740 + 32 * (1 - slide) - 297} y2={440 - 32 * (1 - slide) - 297} /></g>
        <circle cx={ax} cy={ay} r={28} fill="none" stroke={C.violet} strokeWidth={5} strokeDasharray="8 6" opacity={win(f, L(scene, 2, 0.5), L(scene, 3, 0))} />
        {/* zoom inset */}
        <g opacity={win(f, L(scene, 2, 0.55), L(scene, 3, 0))} transform={`translate(${cx} ${cy}) scale(${125 / 150}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={150} fill="#fff" stroke={C.violet} strokeWidth={6} />
          <line x1={cx - 120} y1={cy - 24} x2={cx + 40} y2={cy - 24} stroke={C.ink} strokeWidth={14} strokeLinecap="butt" />
          <line x1={cx - 120} y1={cy + 24} x2={cx - 50} y2={cy + 24} stroke={C.violet} strokeWidth={14} strokeLinecap="butt" />
          <line x1={cx - 50} y1={cy + 24} x2={cx + 40} y2={cy + 24} stroke={C.violet} strokeWidth={5} strokeDasharray="8 8" />
          <line x1={cx + 40} y1={cy - 50} x2={cx + 40} y2={cy + 50} stroke={C.red} strokeWidth={5} />
        </g>
        <Tx x={cx} y={812} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={C.muted} size={46}>zoom in: a tiny gap</Tx>
      </Svg>
      <TexAt x={880} y={130} start={L(scene, 0, 0.3)} end={L(scene, 3, 0)} size={56} tex={`\\text{across }10:\\ \\text{length }10\\ ${col(C.green, '\\checkmark')}`} />
      <TexAt x={880} y={230} start={L(scene, 1, 0.3)} end={L(scene, 3, 0)} size={56} tex={'5^2+5^2=25+25=50'} />
      <TexAt x={880} y={330} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={56} tex={'7^2=49<50'} />
      <TexAt x={880} y={420} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} size={56} tex={'\\sqrt{50}>7'} />
      <Chip x={1400} y={320} color={C.violet} size={46} start={L(scene, 2, 0.75)} end={L(scene, 3, 0)}>√50 ≈ 7.07</Chip>
      {SIDE_ROWS.map((r, i) => <TexAt key={i} x={880} y={130 + 92 * i} start={t3(i) + 4} size={54} tex={r} />)}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <SqStrip x={880} y={520} start={L(scene, 4, 0.1)} list={[10, 20, 50, 80, 90]} />
      </svg>
      <Lbl x={1450} y={635} start={L(scene, 4, 0.5)} size={48} color={C.red} w={460}>no match</Lbl>
      <Card x={880} y={730} w={760} start={L(scene, 4, 0.7)} border={C.violet} size={50}>(5, 0): 1 whole chord</Card>
    </>
  );
};

// ============================================================ sol1-corner
const CORNER_ORDER: Pt[] = [[3, 4], [5, 0], [0, 5], [3, -4], [-3, 4], [0, -5], [-5, 0], [-3, -4]];
const CORNER_ROWS = ['1^2+1^2=2', '1^2+3^2=10', '4^2+2^2=20', '1^2+7^2=50', '7^2+1^2=50', '4^2+8^2=80', '9^2+3^2=90', '7^2+7^2=98'];
export const Sol1Corner: SceneComponent = ({ scene }) => {
  const P: Pt = [4, 3];
  const t3 = (i: number) => L(scene, 3, 0.06 + 0.11 * i);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {CORNER_ORDER.map((p, i) => <Chord key={i} v={MAIN} a={P} b={p} start={t3(i)} color={GREY} w={4} />)}
        <Chord v={MAIN} a={[4, -3]} b={[-4, -3]} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} color={C.violet} w={6} dash="12 8" />
        <Chord v={MAIN} a={P} b={[4, -3]} start={L(scene, 0, 0.3)} color={C.green} w={8} />
        <CLab v={MAIN} a={P} b={[4, -3]} start={L(scene, 0, 0.55)} text="6" dx={-40} />
        <Chord v={MAIN} a={P} b={[-4, 3]} start={L(scene, 1, 0.2)} color={C.green} w={8} />
        <CLab v={MAIN} a={P} b={[-4, 3]} start={L(scene, 1, 0.45)} text="8" dy={-34} />
        <Chord v={MAIN} a={P} b={[-4, -3]} start={L(scene, 2, 0.2)} color={C.green} w={8} />
        <CLab v={MAIN} a={P} b={[-4, -3]} start={L(scene, 2, 0.4)} text="10" dx={-50} dy={-30} />
        <Tx x={440} y={676} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} color={C.violet} size={50}>8</Tx>
        {PTS.map((p, i) => <Dot key={i} v={MAIN} p={p} r={11} />)}
        <Pin v={MAIN} p={P} start={0} />
        <Tx x={700} y={235} start={L(scene, 0, 0.05)} color={C.violet} size={48} anchor="start">(4, 3)</Tx>
      </Svg>
      <TexAt x={880} y={130} start={L(scene, 0, 0.5)} end={L(scene, 3, 0)} size={58} tex={`\\text{down }3+3=${col(C.green, '6')}`} />
      <TexAt x={880} y={230} start={L(scene, 1, 0.4)} end={L(scene, 3, 0)} size={58} tex={`\\text{across }4+4=${col(C.green, '8')}`} />
      <TexAt x={880} y={330} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} size={58} tex={'6^2+8^2=100=10^2'} />
      {CORNER_ROWS.map((r, i) => <TexAt key={i} x={i < 4 ? 880 : 1380} y={130 + 100 * (i % 4)} w={480} start={t3(i) + 4} size={50} tex={r} />)}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
        <SqStrip x={880} y={520} start={L(scene, 4, 0.1)} list={[2, 10, 20, 50, 80, 90, 98]} />
      </svg>
      <Lbl x={1660} y={632} start={L(scene, 4, 0.5)} size={46} color={C.red} w={200}>no match</Lbl>
      <Card x={880} y={725} w={760} start={L(scene, 4, 0.7)} border={C.violet} size={50}>(4, 3): 3 whole chords</Card>
    </>
  );
};

// ============================================================ sol1-total
export const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = whole(PTS);
  const lc = (a: Pt, b: Pt) => { const l = Math.round(Math.sqrt(d2(a, b))); return l === 6 ? C.violet : l === 8 ? C.blue : C.primary; };
  const ansT = L(scene, 2, 1);
  return (
    <>
      <Svg>
        <Board v={MAIN} r2={25} />
        {W.map(([a, b], i) => <Chord key={i} v={MAIN} a={a} b={b} start={L(scene, 2, 0.05 + 0.045 * i)} color={lc(a, b)} w={6} />)}
        <Chord v={MAIN} a={[4, 3]} b={[-4, 3]} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} color={C.green} w={8} />
        {[[4, 3], [-4, 3]].map((p, i) => { const [x, y] = sc(MAIN, p as Pt); return <circle key={i} cx={x} cy={y} r={26} fill="none" stroke={OR} strokeWidth={6} opacity={win(f, L(scene, 1, 0.6), L(scene, 2, 0))} />; })}
        <Tx x={440} y={322} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} color={OR} size={52}>2 ends</Tx>
        {PTS.map((p, i) => <Dot key={i} v={MAIN} p={p} r={11} />)}
        {PTS.map((p, i) => {
          const [x, y] = sc(MAIN, p);
          const m = Math.hypot(p[0], p[1]);
          const n = i < 4 ? 1 : 3;
          const e = win(f, L(scene, 0, 0.45 + 0.03 * i), L(scene, 2, 0));
          if (e <= 0) return null;
          const d = p[1] === 5 ? -54 : 54; // the top dot's badge goes inside: the chapter pill is above it
          return <g key={i} opacity={e}><circle cx={x + (p[0] / m) * d} cy={y - (p[1] / m) * d} r={30} fill={n === 1 ? C.violet : OR} /><text x={x + (p[0] / m) * d} y={y - (p[1] / m) * d + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{n}</text></g>;
        })}
      </Svg>
      <TexAt x={880} y={130} start={L(scene, 0, 0.5)} size={60} tex={`4\\times${col(C.violet, '1')}=4`} />
      <TexAt x={880} y={230} start={L(scene, 0, 0.8)} size={60} tex={`8\\times${col(OR, '3')}=24`} />
      <TexAt x={880} y={350} start={L(scene, 1, 0.2)} size={60} tex={'4+24=28\\ \\text{ends}'} />
      <TexAt x={880} y={450} start={L(scene, 1, 0.75)} end={L(scene, 2, 0.1)} size={60} tex={'28\\div2'} />
      <TexAt x={880} y={450} start={L(scene, 2, 0.1)} size={60} tex={'28\\div2=14'} />
      <Lbl x={880} y={560} start={L(scene, 2, 0.4)} size={46} color={C.violet} w={520}>4 chords of length 6</Lbl>
      <Lbl x={880} y={625} start={L(scene, 2, 0.5)} size={46} color={C.blue} w={520}>4 chords of length 8</Lbl>
      <Lbl x={880} y={690} start={L(scene, 2, 0.6)} size={46} color={C.primary} w={520}>6 chords of length 10</Lbl>
      <Lbl x={1380} y={555} start={ansT} size={110} color={C.green} w={260}>14 ·</Lbl>
      <Answer x={1720} y={620} value="D" start={ansT} chime={CHIME} />
      <Confetti x={1620} y={600} start={ansT} seed={7} />
    </>
  );
};
void [NEVER, Tex];
