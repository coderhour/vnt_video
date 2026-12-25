import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { AFT, BEF, Card, Cell, CHIME, Choices5, Chip, col, fr, Lbl, Mk, QCard, RY, Rows, SUM3, Svg, THIS, TexAt, Tiles, TICK, win, winMarks } from './parts';

const TINT1 = 'rgba(123,97,255,0.22)', TINT2 = 'rgba(60,131,246,0.22)';
const b = (t: string) => col(BEF, t), a = (t: string) => col(AFT, t), m = (t: string) => col(THIS, t);

// ============================================================ sol2-split
export const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const up = ease(f, t(1, 0) - 14, 14);
  const pre = `=\\dfrac{${a('3')}}{${b('1')}\\cdot ${a('3')}}-\\dfrac{${b('1')}}{${b('1')}\\cdot ${a('3')}}`;
  const post = `=\\dfrac{\\cancel{${a('3')}}}{${b('1')}\\cdot \\cancel{${a('3')}}}-\\dfrac{\\cancel{${b('1')}}}{\\cancel{${b('1')}}\\cdot ${a('3')}}`;
  return (
    <>
      <div style={{ position: 'absolute', left: 60 + 110 * up, top: 105, width: 1800, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', transform: `translateY(${(1 - up) * 190}px) scale(${1 + 0.75 * (1 - up)})` }}>
        <span style={{ background: `rgba(245,159,10,${0.25 * ease(f, t(1, 0), 8)})`, borderRadius: 16, padding: '4px 10px' }}><Tex tex={fr('2', '1', '3')} size={52} /></span>
        <Tex tex={`+${fr('3', '2', '5')}+${fr('5', '3', '8')}+\\cdots=\\ ?`} size={52} />
      </div>
      <TexAt x={640} y={268} w={1100} size={60} start={t(1, 0.35)} tex={`${fr('2', '1', '3')}=\\dfrac{${a('3')}-${b('1')}}{${b('1')}\\cdot ${a('3')}}`} />
      <TexAt x={640} y={453} w={1100} size={60} start={t(2, 0.12)} end={t(2, 0.45)} tex={pre} />
      <TexAt x={640} y={453} w={1100} size={60} start={t(2, 0.45)} tex={post} />
      <TexAt x={640} y={638} w={900} size={60} start={t(2, 0.8)} tex={`=\\dfrac{1}{1}-\\dfrac{1}{3}`} />
      <TexAt x={1450} y={453} w={800} size={60} start={t(3, 0.1)} tex={`\\dfrac{2}{3}=1-\\dfrac{1}{3}`} />
      <Mk x={1410} y={640} ok start={t(3, 0.55)} size={80} />
    </>
  );
};

// ============================================================ sol2-why
export const Sol2Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const c = f < t(3, 0) ? 3 : 4;
  const w = f >= t(0, 0.05) ? winMarks(c) : {};
  return (
    <>
      <Tiles x={330} y={130} show={() => 0} marks={w} />
      <TexAt x={960} y={290} w={1200} size={80} start={t(0, 0.3)} end={t(2, 0)} tex={`${b('2')}+${m('3')}=${a('5')}`} />
      <TexAt x={960} y={420} w={1400} size={68} start={t(1, 0.1)} end={t(2, 0)} tex={`${m('\\text{this}')}=${a('\\text{after}')}-${b('\\text{before}')}`} />
      <TexAt x={960} y={540} w={1400} size={60} start={t(1, 0.5)} end={t(2, 0)} tex={`F_n=F_{n+1}-F_{n-1}`} />
      <TexAt x={960} y={340} w={1700} size={78} start={t(2, 0.2)} end={t(3, 0)} tex={`${fr('3', '2', '5')}=\\dfrac{${a('5')}-${b('2')}}{${b('2')}\\cdot ${a('5')}}=\\dfrac{1}{2}-\\dfrac{1}{5}`} />
      <TexAt x={960} y={340} w={1700} size={78} start={t(3, 0.2)} tex={`${fr('5', '3', '8')}=\\dfrac{${a('8')}-${b('3')}}{${b('3')}\\cdot ${a('8')}}=\\dfrac{1}{3}-\\dfrac{1}{8}`} />
      <Chip x={720} y={560} color={C.green} size={48} start={t(3, 0.6)}>the same trick every time</Chip>
    </>
  );
};

// ============================================================ sol2-cancel
export const MAIN_ROWS = [
  { lhs: `${fr('2', '1', '3')}=`, plus: '1', minus: '-\\dfrac{1}{3}' },
  { lhs: `${fr('3', '2', '5')}=`, plus: '\\dfrac{1}{2}', minus: '-\\dfrac{1}{5}' },
  { lhs: `${fr('5', '3', '8')}=`, plus: '\\dfrac{1}{3}', minus: '-\\dfrac{1}{8}' },
  { lhs: `${fr('8', '5', '13')}=`, plus: '\\dfrac{1}{5}', minus: '-\\dfrac{1}{13}' },
];
export const Sol2Cancel: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => L(scene, i, x);
  const left = t(4, 1.0) - 18; // the leftovers make room for the answer
  const fade = 1 - ease(useCurrentFrame(), t(5, 0.0), 16) * 0.85;
  return (
    <>
      <Rows
        rows={MAIN_ROWS}
        at={[t(0, 0.05), t(0, 0.3), t(0, 0.55), t(1, 0.05)]}
        pairs={[{ r: 0, at: t(0, 0.8), tint: TINT1 }, { r: 1, at: t(1, 0.45), tint: TINT2 }]}
        glowAt={t(2, 0.3)}
        notes={[{ r: 2, text: 'cancels in row 5', at: t(1, 0.6), end: t(3, 0) }, { r: 3, text: 'cancels in row 6', at: t(1, 0.7), end: t(3, 0) }]}
        dotsAt={t(1, 0.75)}
        emptyAt={t(2, 0.55)}
        cutAt={t(3, 0.05)}
        glowMinusAt={t(3, 0.25)}
        dimMinusAt={t(3, 0.6)}
        fade={fade}
      />
      <Lbl x={1420} y={RY(3) - 30} start={t(1, 0.1)} end={t(1, 0.62)} size={48} color={C.muted}><Tex tex={'8=13-5'} size={52} /></Lbl>
      <Cell cx={1640} cy={RY(1) - 40} w={420} h={150} start={t(4, 0.35)} end={t(5, 0)} tex={'1+\\dfrac{1}{2}=\\dfrac{3}{2}'} size={60} />
      <Lbl x={1430} y={440} start={t(3, 0.3)} end={left} size={48}>stop here:<Tex tex={'\\dfrac{1}{8},\\ \\dfrac{1}{13}'} size={48} /></Lbl>
      <Lbl x={1430} y={585} start={t(3, 0.62)} end={left} size={48}>stop later:<Tex tex={'\\dfrac{1}{21},\\ \\dfrac{1}{34}'} size={48} /></Lbl>
      <Lbl x={1430} y={722} start={t(3, 0.82)} end={left} size={56} color={C.green}>… → 0</Lbl>
      <Answer x={1640} y={RY(2) + 90} value="C" start={t(4, 1.0) - 8} chime={CHIME} />
      <Chip x={420} y={330} color={C.blue} size={64} start={t(5, 0.2)} solid>Squeeze: choices far apart</Chip>
      <Chip x={420} y={500} color={C.primary} size={64} start={t(5, 0.6)} solid>Split: exact sum</Chip>
    </>
  );
};

// ============================================================ traps
const TC = ({ x, y, start, label, children }: { x: number; y: number; start: number; label: string; children: React.ReactNode }) => (
  <Card x={x} y={y} w={880} h={340} start={start} border={C.red} size={44}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
      <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 44, fontWeight: 900 }}>{label}</span>
    </div>
    {children}
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const grow = ease(f, t(0, 0.4), 40);
  return (
    <>
      <TC x={60} y={110} start={t(0, 0.0)} label="B">
        <div style={{ fontSize: 48, whiteSpace: 'nowrap', letterSpacing: -0.5 }}>after 4 fractions ≈ 1.30, near 1.25</div>
        <svg width={800} height={132} style={{ marginTop: 6 }}>
          <rect x={0} y={30} width={440 * grow} height={40} fill={C.red} opacity={0.75} />
          <line x1={390} y1={10} x2={390} y2={78} stroke={C.ink} strokeWidth={5} strokeDasharray="8 6" />
          <rect x={390} y={30} width={Math.max(0, 440 * grow - 390)} height={40} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="8 6" />
          <text x={390} y={125} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>5/4</text>
          <text x={460} y={66} fontSize={48} fontWeight={900} fill={C.red} opacity={ease(f, t(0, 0.6), 12)}>still growing!</text>
        </svg>
      </TC>
      <TC x={980} y={110} start={t(1, 0.0)} label="A">
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 20 }}>
          <span style={{ opacity: 1 - 0.65 * ease(f, t(1, 0.4), 12), fontSize: 90, fontWeight: 900, color: C.muted }}>1</span>
          <Tex tex={'+\\dfrac{1}{2}'} size={90} />
          <span style={{ fontSize: 56, fontWeight: 900, color: C.red, opacity: ease(f, t(1, 0.45), 12) }}>lost the 1!</span>
        </div>
      </TC>
      <TC x={60} y={490} start={t(2, 0.0)} label="E">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Tex tex={`${col(C.red, '1')}+1+\\dfrac{1}{2}=\\dfrac{5}{2}`} size={64} />
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 12, alignItems: 'center' }}>
          {[1, 1, 2, 3].map((v, i) => (
            <div key={i} style={{ width: 66, height: 66, borderRadius: 14, border: `5px solid ${i === 0 ? C.red : i === 1 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: '#fff', opacity: ease(f, t(2, 0.3 + i * 0.05), 8) }}>{v}</div>
          ))}
          <span style={{ fontSize: 42, fontWeight: 800, marginLeft: 12, opacity: ease(f, t(2, 0.55), 10) }}>only the 2nd 1 counts</span>
        </div>
      </TC>
      <TC x={980} y={490} start={t(3, 0.0)} label="D">
        <div style={{ marginTop: 14 }}>
          <Tex tex={'\\dfrac{5}{3}\\approx1.67>1.58'} size={72} />
        </div>
        <div style={{ fontSize: 44, color: C.red, marginTop: 6, opacity: ease(f, t(3, 0.4), 10) }}>past the squeeze</div>
      </TC>
    </>
  );
};

// ============================================================ variant
const VL = [1, 3, 4, 7, 11, 18];
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  return (
    <>
      <Tiles x={330} y={130} vals={VL} show={(i) => (i < 2 ? t(0, 0.3 + i * 0.25) : t(1, 0.15 + i * 0.1))} marks={f < t(1, 0) ? { 0: C.blue, 1: C.blue } : {}} />
      <Lbl x={330} y={260} start={t(0, 0.65)} end={t(1, 0)} size={48} color={C.blue}>add the last two</Lbl>
      <TexAt x={960} y={450} w={1800} size={84} start={t(2, 0.15)} tex={'\\dfrac{3}{1\\cdot4}+\\dfrac{4}{3\\cdot7}+\\dfrac{7}{4\\cdot11}+\\cdots=\\ ?'} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tiles x={100} y={130} vals={VL} show={() => 0} />
    <TexAt x={100} y={330} w={1300} align="left" size={64} start={0} tex={'\\dfrac{3}{1\\cdot4}+\\dfrac{4}{3\\cdot7}+\\dfrac{7}{4\\cdot11}+\\cdots=\\ ?'} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VROWS = [
  { lhs: `${fr('3', '1', '4')}=`, plus: '1', minus: '-\\dfrac{1}{4}' },
  { lhs: `${fr('4', '3', '7')}=`, plus: '\\dfrac{1}{3}', minus: '-\\dfrac{1}{7}' },
  { lhs: `${fr('7', '4', '11')}=`, plus: '\\dfrac{1}{4}', minus: '-\\dfrac{1}{11}' },
  { lhs: `${fr('11', '7', '18')}=`, plus: '\\dfrac{1}{7}', minus: '-\\dfrac{1}{18}' },
];
export const VariantSol: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => L(scene, i, x);
  return (
    <>
      <Rows
        rows={VROWS}
        at={[t(0, 0.2), t(1, 0.1), t(1, 0.5), t(2, 0.4)]}
        pairs={[{ r: 0, at: t(2, 0.15), tint: TINT1 }, { r: 1, at: t(2, 0.7), tint: TINT2 }]}
        glowAt={t(3, 0.3)}
        dotsAt={t(2, 0.85)}
      />
      <TexAt x={1420} y={RY(0) - 36} w={400} align="left" start={t(0, 0.05)} end={t(2, 0)} size={52} color={C.muted} tex={'3=4-1'} />
      <Cell cx={1640} cy={RY(1)} w={420} h={150} start={t(4, 0.1)} tex={'1+\\dfrac{1}{3}=\\dfrac{4}{3}'} size={60} />
      <Answer x={1640} y={RY(2) + 90} value="4/3" start={t(4, 1.0) - 8} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x: number) => L(scene, i, x);
  return (
    <>
      <TexAt x={960} y={130} w={1800} size={64} start={t(0, 0.2)} end={t(1, 0.05)} tex={`\\dfrac{${a('\\text{after}')}-${b('\\text{before}')}}{${b('\\text{before}')}\\cdot ${a('\\text{after}')}}=\\dfrac{1}{${b('\\text{before}')}}-\\dfrac{1}{${a('\\text{after}')}}`} />
      <div style={{ position: 'absolute', inset: 0, transform: 'translate(380px, 20px) scale(0.8)', transformOrigin: '0 0' }}>
        <Rows rows={MAIN_ROWS} at={[t(1, 0.1), t(1, 0.2), t(1, 0.3), t(1, 0.4)]} pairs={[{ r: 0, at: t(1, 0.5), tint: TINT1 }, { r: 1, at: t(1, 0.55), tint: TINT2 }]} glowAt={t(1, 0.7)} dotsAt={t(1, 0.45)} />
      </div>
      <SignOff start={t(2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [Choices5, QCard, SUM3, Svg, THIS, TICK, win, Card];
