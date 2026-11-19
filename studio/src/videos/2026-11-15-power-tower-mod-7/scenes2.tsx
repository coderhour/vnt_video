import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AMB, Brk, CHIME, CycleTable, GRN, L, PillAt, QCard, RED, Ring, STEP, SUC, TICK, Tick, TexAt, Cross, Tower, TxtAt, VIO, tA, tG, tS, tV, win, type CellSpec } from './parts';

// ============================================================ eights
const SQ = { x: 190, y: 250, c: 56 };
export const Eights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { x, y, c } = SQ;
  const g = (t: number) => ease(f, t, 10);
  const a = L(scene, 3, 0.15);
  const b1 = L(scene, 3, 0.38);
  const b2 = L(scene, 3, 0.52);
  const cr = L(scene, 3, 0.74);
  const part = (px: number, py: number, w: number, h: number, bg: string, bd: string, t: number, label: React.ReactNode, fs = 48) => (
    <div style={{ position: 'absolute', left: x + px * c, top: y + py * c, width: w * c, height: h * c, boxSizing: 'border-box', background: bg, border: `4px solid ${bd}`, borderRadius: 6, opacity: g(t), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: bd }}>
      {label}
    </div>
  );
  const sqOn = g(L(scene, 3, 0.0));
  return (
    <>
      <TexAt x={800} y={190} align="left" size={66} tex={`8=${tG('7')}+${tA('1')}`} start={L(scene, 1, 0.3)} />
      <PillAt x={1230} y={196} bg={AMB} size={50} start={L(scene, 1, 0.62)}>
        leaves 1
      </PillAt>
      <TexAt x={800} y={310} align="left" size={66} tex={`8\\times 8=(${tG('7')}+${tA('1')})(${tG('7')}+${tA('1')})`} start={L(scene, 2, 0.35)} />
      <TexAt x={800} y={430} align="left" size={66} tex={`=\\ ${tG('7\\cdot 7')}+${tG('7')}+${tG('7')}+${tA('1')}`} start={L(scene, 3, 0.45)} />
      <TexAt x={800} y={540} align="left" size={66} tex={`64=${tG('63')}+${tA('1')}`} start={L(scene, 3, 0.8)} />
      <TxtAt x={800} y={640} size={48} color={C.muted} align="left" start={L(scene, 3, 0.88)} end={L(scene, 4, 0.05)} w={900}>every green piece is a multiple of 7</TxtAt>
      {/* the 8 x 8 square */}
      <div style={{ opacity: sqOn }}>
        <div style={{ position: 'absolute', left: x, top: y - 70, width: 8 * c, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>8</div>
        <div style={{ position: 'absolute', left: x - 64, top: y + 3.5 * c - 40, fontSize: 56, fontWeight: 900 }}>8</div>
        <div style={{ position: 'absolute', left: x, top: y, width: 8 * c, height: 8 * c, boxSizing: 'border-box', border: `4px solid ${C.line}`, borderRadius: 8, background: '#fff' }} />
      </div>
      {part(0, 0, 7, 7, 'rgba(12,194,129,0.20)', GRN, a, <span>7×7</span>, 52)}
      {part(7, 0, 1, 7, 'rgba(12,194,129,0.34)', GRN, b1, '7', 44)}
      {part(0, 7, 7, 1, 'rgba(12,194,129,0.34)', GRN, b2, '7', 44)}
      {(() => {
        const p = ease(f, cr, 8);
        const pu = 1 + 0.5 * Math.sin(Math.min(1, Math.max(0, (f - cr) / 20)) * Math.PI);
        return (
          <>
            <div style={{ position: 'absolute', left: x + 7 * c, top: y + 7 * c, width: c, height: c, boxSizing: 'border-box', background: AMB, border: `4px solid ${AMB}`, borderRadius: 6, opacity: p, transform: `scale(${pu})`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 44, fontWeight: 900 }}>1</div>
          </>
        );
      })()}
      {/* L4: any number of eights */}
      {[0, 1, 2].map((i) => {
        const t = L(scene, 4, 0.12 + i * 0.14);
        const p = ease(f, t, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 800 + i * 190, top: 650, opacity: p, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
            <div style={{ position: 'relative', width: 100, height: 100, borderRadius: 20, background: '#fff', border: `5px solid ${GRN}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              8
              <div style={{ position: 'absolute', right: -22, top: -34, width: 56, height: 56, borderRadius: 28, background: AMB, color: '#fff', fontSize: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>1</div>
            </div>
            <span style={{ fontSize: 58, fontWeight: 900 }}>×</span>
          </div>
        );
      })}
      <TxtAt x={1370} y={646} size={70} align="left" start={L(scene, 4, 0.55)} w={400}>⋯</TxtAt>
      <TexAt x={800} y={755} align="left" size={60} tex={`${tA('1')}\\times${tA('1')}\\times${tA('1')}\\times\\cdots=${tA('1')}`} start={L(scene, 4, 0.55)} />
    </>
  );
};

// ============================================================ fours
export const Fours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s5 = L(scene, 5, 0);
  const sc = 250 * ease(f, s5, 18);
  const fadeTop = 1 - ease(f, s5, 12);
  const X = 560;
  const Y = (y: number) => y - sc;
  return (
    <>
      <Tower cx={300} y={150} s={0.42} glow={L(scene, 1, 0.3)} box={L(scene, 1, 0.35)} />
      <div style={{ opacity: fadeTop }}>
        <TexAt x={X} y={Y(190)} align="left" size={62} tex={`(2\\cdot 2)(2\\cdot 2)(2\\cdot 2)\\cdots`} start={L(scene, 2, 0.12)} />
        <PillAt x={1290} y={Y(196)} bg={VIO} size={44} start={L(scene, 2, 0.3)}>
          1013 pairs
        </PillAt>
        <TexAt x={X} y={Y(300)} align="left" size={62} tex={`${tV('2^{2026}')}=(2\\cdot 2)^{1013}=4^{1013}`} start={L(scene, 2, 0.55)} />
      </div>
      <TexAt x={X} y={Y(410)} align="left" size={64} tex={`4=${tV('3')}+1`} start={L(scene, 3, 0.25)} />
      <PillAt x={X + 400} y={Y(412)} bg="#fff" color={C.ink} border={VIO} size={44} start={L(scene, 3, 0.6)}>
        every power of 4 leaves 1 (÷ 3)
      </PillAt>
      <TexAt x={X} y={Y(530)} align="left" size={64} tex={`${tV('N')}=${tV('3')}k+1`} start={L(scene, 4, 0.5)} />
      <PillAt x={X + 450} y={Y(532)} bg="#fff" color={C.ink} border={C.muted} size={44} start={L(scene, 4, 0.7)}>
        k = a whole number
      </PillAt>
      <TexAt x={X} y={Y(640)} align="left" size={64} tex={`2^{${tV('N')}}=2^{${tV('3')}k}\\times 2`} start={L(scene, 5, 0.45)} />
      <TexAt x={X} y={Y(735)} align="left" size={64} tex={`2^{${tV('3')}k}=8^{k}`} start={L(scene, 6, 0.2)} />
      <PillAt x={X + 330} y={Y(738)} bg={GRN} size={46} start={L(scene, 6, 0.6)}>
        8×8×⋯ leaves 1
      </PillAt>
      <TexAt x={1260} y={Y(640)} align="left" size={66} tex={`${tG('1')}\\times 2=${tS('2')}`} start={L(scene, 7, 0.2)} />
      <Tick x={1700} y={Y(646)} start={L(scene, 7, 0.55)} size={58} />
      <PillAt x={X - 20} y={Y(850)} bg="#fff" color={C.ink} border={VIO} size={42} start={L(scene, 8, 0.45)}>
        spot a power that is 1 more than a multiple of the divisor
      </PillAt>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; t: number; end?: number; cross?: number }> = ({ x, y, w, h, letter, val, t, end, cross }) => {
  const f = useCurrentFrame();
  const p = win(f, t, end);
  if (p <= 0.001) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
        <div style={{ position: 'absolute', left: 28, top: 18, display: 'flex', alignItems: 'center', gap: 18, fontSize: 70, fontWeight: 900 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 16, padding: '0 22px', fontSize: 60 }}>{letter}</span>
          {val}
        </div>
      </div>
      {cross !== undefined && <Cross x={x + w - 96} y={y + 18} start={cross} />}
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const D0 = L(scene, 1, 0.2);
  const A0 = L(scene, 5, 0);
  const C0 = L(scene, 7, 0);
  const H0 = L(scene, 9, 0);
  const cx = 150;
  const cy = 160;
  void f;
  return (
    <>
      <Card x={cx} y={cy} w={1010} h={330} letter="D" val="4" t={D0} end={A0} cross={L(scene, 4, 0.7)} />
      <TexAt x={cx + 40} y={cy + 120} align="left" size={56} tex={`${tV('N')}\\div 3\\ \\text{leaves}\\ 2\\ \\Rightarrow\\ 2^{2}=4`} start={L(scene, 2, 0.12)} end={A0} />
      <TexAt x={cx + 40} y={cy + 210} align="left" size={56} tex={`4\\div 7\\ \\text{leaves}\\ 4`} start={L(scene, 2, 0.62)} end={A0} />
      <PillAt x={1230} y={190} bg="#fff" color={C.ink} border={VIO} size={48} start={L(scene, 3, 0.35)} end={A0}>
        odd power → <span style={{ color: VIO }}>2</span>
      </PillAt>
      <PillAt x={1230} y={290} bg="#fff" color={C.ink} border={VIO} size={48} start={L(scene, 3, 0.55)} end={A0}>
        even power → <span style={{ color: VIO }}>1</span>
      </PillAt>
      <PillAt x={1230} y={400} bg={VIO} size={48} start={L(scene, 3, 0.74)} end={A0}>
        2026 is even
      </PillAt>
      <PillAt x={cx} y={520} bg={AMB} size={46} start={L(scene, 4, 0.5)} end={A0}>
        divide the exponent by the cycle length, 3
      </PillAt>
      {/* A */}
      <Card x={cx} y={cy} w={1120} h={330} letter="A" val="1" t={A0} end={C0} cross={L(scene, 6, 0.7)} />
      <TexAt x={cx + 40} y={cy + 120} align="left" size={56} tex={`\\text{if}\\ ${tV('N')}=3,\\,6,\\,9,\\ldots\\ \\Rightarrow\\ 2^{N}\\ \\text{leaves}\\ 1`} start={L(scene, 5, 0.3)} end={C0} />
      <TexAt x={cx + 40} y={cy + 220} align="left" size={56} tex={`${tV('N')}=2\\times2\\times\\cdots\\times2`} start={L(scene, 6, 0.15)} end={C0} />
      <PillAt x={1330} y={300} bg="#fff" color={C.ink} border={RED} size={48} start={L(scene, 6, 0.4)} end={C0}>
        no 3 inside
      </PillAt>
      {/* C and E */}
      <Card x={150} y={cy} w={760} h={230} letter="C" val="3" t={C0} end={H0} cross={L(scene, 7, 0.45)} />
      <TxtAt x={190} y={cy + 125} size={48} align="left" start={L(scene, 7, 0.2)} end={H0} w={700}>3 is the cycle length</TxtAt>
      <Card x={980} y={cy} w={760} h={230} letter="E" val="6" t={L(scene, 7, 0.5)} end={H0} cross={L(scene, 7, 0.95)} />
      <TxtAt x={1020} y={cy + 125} size={48} align="left" start={L(scene, 7, 0.7)} end={H0} w={700}>6 never shows up</TxtAt>
      <TxtAt x={960} y={440} size={48} color={C.muted} start={L(scene, 8, 0.05)} end={H0} w={1300}>powers of 2 ÷ 7 only ever leave</TxtAt>
      {[2, 4, 1].map((v, i) => {
        const p = ease(f, L(scene, 8, 0.2 + i * 0.15), 10) * (1 - ease(f, H0, 8));
        return (
          <div key={v} style={{ position: 'absolute', left: 420 + i * 150, top: 520, width: 120, height: 100, borderRadius: 22, background: GRN, color: '#fff', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
            {v}
          </div>
        );
      })}
      {[3, 6].map((v, i) => {
        const p = ease(f, L(scene, 8, 0.65 + i * 0.1), 10) * (1 - ease(f, H0, 8));
        return (
          <div key={v} style={{ position: 'absolute', left: 1020 + i * 150, top: 520, width: 120, height: 100, borderRadius: 22, background: '#fff', border: `5px dashed ${C.muted}`, color: C.muted, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
            {v}
            <div style={{ position: 'absolute', left: -10, top: '50%', width: 140, height: 10, marginTop: -5, borderRadius: 5, background: RED, transform: 'rotate(-14deg)' }} />
          </div>
        );
      })}
      <TxtAt x={1170} y={650} size={52} color={RED} start={L(scene, 8, 0.8)} end={H0} w={600}>never appear</TxtAt>
      {/* habit */}
      <div style={{ position: 'absolute', left: 320, top: 210, width: 1280, boxSizing: 'border-box', padding: '36px 60px', background: '#fff', borderRadius: 32, border: `6px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', opacity: ease(f, H0 + 4, 12), transform: `translateY(${(1 - ease(f, H0 + 4, 12)) * 20}px)`, fontSize: 70, fontWeight: 900, lineHeight: 1.5 }}>
        <div style={{ opacity: ease(f, L(scene, 9, 0.4), 10) }}><span style={{ color: GRN }}>1)</span> find the cycle</div>
        <div style={{ opacity: ease(f, L(scene, 9, 0.7), 10) }}><span style={{ color: VIO }}>2)</span> shrink the exponent</div>
      </div>
    </>
  );
};

// ============================================================ variant
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={110} w={1620} base="3" start={L(scene, 1, 0.1)} />
    <Tower cx={960} y={320} s={0.85} base="3" />
    <TxtAt x={960} y={600} size={78} start={L(scene, 1, 0.55)} w={800}>
      <span style={{ color: GRN }}>÷ 7</span>
    </TxtAt>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={90} y={110} w={1230} size={42} base="3" start={-30} />
    <Tower cx={520} y={340} s={0.7} base="3" />
    <TxtAt x={520} y={560} size={72} w={600}>
      <span style={{ color: GRN }}>÷ 7</span>
    </TxtAt>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const XV = 330;
const YV = 160;
const XW = 330;
const YW = 610;
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.05);
  const cells: CellSpec[] = [
    { card: L(scene, 1, 0.05), chip: L(scene, 1, 0.22) },
    { card: L(scene, 1, 0.1), chip: L(scene, 1, 0.3) },
    { card: L(scene, 1, 0.15), chip: L(scene, 1, 0.38) },
    { card: L(scene, 1, 0.2), chip: L(scene, 1, 0.46) },
    { card: L(scene, 1, 0.25), chip: L(scene, 1, 0.54) },
    { card: L(scene, 1, 0.3), chip: L(scene, 1, 0.62) },
  ];
  const cells2: CellSpec[] = [
    { card: L(scene, 3, 0.05), chip: L(scene, 3, 0.2) },
    { card: L(scene, 3, 0.1), chip: L(scene, 3, 0.35) },
    { card: L(scene, 3, 0.15), chip: L(scene, 3, 0.5) },
    { card: L(scene, 3, 0.2), chip: L(scene, 3, 0.62) },
  ];
  const t4 = L(scene, 4, 0.55);
  const ringH = 175 + 28 + 90;
  const tail = at(scene, 5, 0);
  void tail;
  return (
    <>
      <TxtAt x={20} y={YV + 48} size={40} color={C.muted} align="left" start={t1} w={300}>power of 3</TxtAt>
      <TxtAt x={20} y={YV + 230} size={40} color={GRN} align="left" start={t1} w={300}>÷ 7 leaves</TxtAt>
      <CycleTable x={XV} y={YV} base={3} n={6} rems={[3, 2, 6, 4, 5, 1]} color={GRN} cells={cells} />
      <Brk x1={XV} x2={XV + 5 * STEP + 150} y={470} color={AMB} t={L(scene, 1, 0.8)} label="cycle of 6" />
      <TxtAt x={1350} y={170} size={44} color={C.muted} align="left" start={L(scene, 2, 0.15)} w={500}>we need</TxtAt>
      <TexAt x={1350} y={218} align="left" size={56} tex={`${tV('N')}\\div ${tA('6')}\\ \\text{leaves}\\ ?`} start={L(scene, 2, 0.25)} />
      <TxtAt x={20} y={YW + 20} size={40} color={C.muted} align="left" start={L(scene, 3, 0.02)} w={300}>power of 2</TxtAt>
      <TxtAt x={20} y={YW + 150} size={40} color={VIO} align="left" start={L(scene, 3, 0.02)} w={300}>÷ 6 leaves</TxtAt>
      <CycleTable x={XW} y={YW} base={2} n={4} rems={[2, 4, 2, 4]} color={VIO} cells={cells2} ch={120} hh={72} fs={[50, 46, 52]} />
      <PillAt x={1030} y={650} bg="#fff" color={C.ink} border={VIO} size={46} start={L(scene, 3, 0.7)}>
        odd → <span style={{ color: VIO }}>2</span>
      </PillAt>
      <PillAt x={1030} y={740} bg="#fff" color={C.ink} border={VIO} size={46} start={L(scene, 3, 0.85)}>
        even → <span style={{ color: VIO }}>4</span>
      </PillAt>
      <TexAt x={1350} y={340} align="left" size={56} tex={`2026\\ \\text{is even}`} start={L(scene, 4, 0.1)} />
      <TexAt x={1350} y={410} align="left" size={56} tex={`\\Rightarrow\\ ${tV('N')}\\ \\text{leaves}\\ ${tV('4')}`} start={L(scene, 4, 0.4)} />
      <Ring x={XV + 3 * STEP} y={YV} w={150} h={ringH} color={VIO} start={t4} end={L(scene, 5, 0.1)} />
      <Ring x={XV + 3 * STEP} y={YV} w={150} h={ringH} color={SUC} start={L(scene, 5, 0.2)} />
      <TexAt x={1350} y={490} align="left" size={56} tex={`3^{4}=81=77+${tS('4')}`} start={L(scene, 5, 0.3)} />
      <div style={{ opacity: 1 - 0 * f }}>
        <Answer x={1640} y={700} value="4" start={L(scene, 5, 0.92)} chime={CHIME} />
      </div>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const box = (y: number, h: number, t: number, bd: string): React.CSSProperties => ({ position: 'absolute', left: 150, top: y, width: 1020, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${bd}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, t, 12), transform: `translateY(${(1 - ease(f, t, 12)) * 20}px)` });
  const t1 = L(scene, 1, 0.1);
  const t2 = L(scene, 2, 0.1);
  return (
    <>
      <div style={box(160, 210, t1, GRN)}>Powers' remainders repeat in a cycle: <span style={{ color: AMB }}>find the cycle length</span></div>
      {[2, 4, 1, 2, 4, 1].map((v, i) => {
        const p = ease(f, L(scene, 1, 0.45 + i * 0.07), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 170 + i * 165, top: 400, width: 140, height: 90, borderRadius: 20, background: GRN, color: '#fff', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
            {v}
          </div>
        );
      })}
      <div style={{ ...box(510, 240, t2, VIO), fontSize: 44 }}>You only need the exponent's remainder when you divide it by that length. A power on top? <span style={{ color: VIO }}>Find its cycle too.</span></div>
      <Tower cx={1560} y={190} s={0.62} o={ease(f, t2, 12)} />
      <PillAt x={1330} y={470} bg={GRN} size={46} start={L(scene, 2, 0.5)}>
        bottom: cycle 3
      </PillAt>
      <PillAt x={1330} y={560} bg={VIO} size={46} start={L(scene, 2, 0.7)}>
        top: cycle 2
      </PillAt>
      <SignOff start={at(scene, 2, 0.1)} text="Keep climbing!" />
    </>
  );
};
