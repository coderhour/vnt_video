import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Abs, AMB, B2, B5, Badge, BLU, CHIME, ChoiceRow, Chip, Dots3, F, k23, k25, L, Label, Mk, QuestionCard, Tile, TICK, TexRow, VIO, tA, tB, tG, tR, tS, tV, win } from './parts';

const Venn = { lx: 450, rx: 690, cy: 420, r: 230 };
const PX = 1070; // right panel x in the overlap scene

// ============================================================ overlap
export const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { lx, rx, cy, r } = Venn;
  const fillL = F(f, L(scene, 2, 0.1), 14);
  const fillR = F(f, L(scene, 2, 0.55), 14);
  const flash = (t: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t) / 30)) * Math.PI * 3)) * (f >= t ? 1 : 0);
  const lens = F(f, L(scene, 3, 0.25), 8);
  const pageAEnd = L(scene, 6, 0);
  const pageBEnd = L(scene, 8, 0);
  const pageCstart = L(scene, 9, 0);
  const n75 = L(scene, 6, 0.2), n50 = L(scene, 6, 0.55);
  return (
    <>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080">
        <defs>
          <clipPath id="clipR"><circle cx={rx} cy={cy} r={r} /></clipPath>
        </defs>
        <circle cx={lx} cy={cy} r={r} fill={BLU} fillOpacity={0.2 * fillL} />
        <circle cx={rx} cy={cy} r={r} fill={VIO} fillOpacity={0.2 * fillR} />
        {/* the overlap lens, painted twice: both colours stacked */}
        <g clipPath="url(#clipR)"><circle cx={lx} cy={cy} r={r} fill={C.red} fillOpacity={0.30 * flash(L(scene, 3, 0.2)) + 0.12 * lens * (f >= pageBEnd ? 0 : 1)} /></g>
        <circle cx={lx} cy={cy} r={r} fill="none" stroke={BLU} strokeWidth={7} opacity={F(f, L(scene, 1, 0.3), 14)} />
        <circle cx={rx} cy={cy} r={r} fill="none" stroke={VIO} strokeWidth={7} opacity={F(f, L(scene, 1, 0.3), 14)} />
      </svg>
      <Chip x={PX} y={300} start={L(scene, 1, 0.25)} end={L(scene, 3, 0)} color={C.primary} size={56}>add, then fix the overlap</Chip>
      {/* circle labels */}
      <Label x={545} y={668} w={560} align="right" start={L(scene, 2, 0.1)} color={BLU}>{f >= n75 ? 'multiples of 2: ' : 'multiples of 2'}{f >= n75 && <span style={{ color: C.ink }}>75</span>}</Label>
      <Label x={600} y={668} w={560} align="left" start={L(scene, 2, 0.55)} color={VIO}>{f >= n50 ? 'multiples of 3: ' : 'multiples of 3'}{f >= n50 && <span style={{ color: C.ink }}>50</span>}</Label>
      <svg style={{ position: 'absolute', inset: 0, width: 1920, height: 1080, pointerEvents: 'none' }} viewBox="0 0 1920 1080"><line x1={570} y1={722} x2={570} y2={cy + 196 + 6} stroke={C.ink} strokeWidth={4} strokeLinecap="round" opacity={F(f, L(scene, 3, 0.05), 10)} /></svg>
      <Label x={570} y={726} w={500} align="center" start={L(scene, 3, 0.05)} color={C.ink} size={48}>multiples of 6</Label>
      <Abs x={lx - 140} y={cy - 70} style={{ opacity: F(f, L(scene, 2, 0.2), 10) }}><Tex tex={tB('\\dfrac12')} size={84} /></Abs>
      <Abs x={rx + 40} y={cy - 70} style={{ opacity: F(f, L(scene, 2, 0.65), 10) }}><Tex tex={tV('\\dfrac13')} size={84} /></Abs>
      {/* L3: counted twice + -1/6 in the lens; L7: 25 in the lens */}
      <Label x={570} y={124} w={500} align="center" start={L(scene, 3, 0.2)} end={L(scene, 4, 0.1)} color={C.red} size={48}>counted twice</Label>
      <Abs x={570 - 62} y={cy - 56} style={{ opacity: win(f, L(scene, 3, 0.55), pageAEnd) }}><Tex tex={`${tR('-')}${tR('\\dfrac16')}`} size={72} /></Abs>
      <Abs x={570 - 40} y={cy - 38} style={{ opacity: F(f, L(scene, 7, 0.35), 8) * (1 - F(f, L(scene, 7, 0.58), 8)) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink, lineHeight: 1 }}>25</div>
      </Abs>
      <Abs x={570 - 58} y={cy - 38} style={{ opacity: F(f, L(scene, 7, 0.58), 8) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.red, lineHeight: 1, whiteSpace: 'nowrap' }}>−25</div>
      </Abs>
      {/* page A: the fractions */}
      <TexRow x={PX} y={130} start={L(scene, 4, 0.05)} end={pageAEnd} size={60} tex={`${tB('\\dfrac12')} + ${tV('\\dfrac13')} - ${tR('\\dfrac16')}`} />
      <TexRow x={PX} y={290} start={L(scene, 4, 0.4)} end={pageAEnd} size={60} tex={`= ${tB('\\dfrac36')} + ${tV('\\dfrac26')} - ${tR('\\dfrac16')}`} />
      <TexRow x={PX} y={450} start={L(scene, 4, 0.72)} end={pageAEnd} size={60} tex={'= \\dfrac46 = \\dfrac23'} />
      <TexRow x={PX} y={640} start={L(scene, 5, 0.3)} end={pageAEnd} size={56} tex={'\\dfrac23 \\times N = 100 \\to N \\approx 150'} />
      {/* page B: the exact check */}
      <TexRow x={PX} y={160} start={L(scene, 6, 0.15)} end={pageBEnd} size={64} tex={`150 \\div 2 = ${tB('75')}`} />
      <TexRow x={PX} y={270} start={L(scene, 6, 0.5)} end={pageBEnd} size={64} tex={`150 \\div 3 = ${tV('50')}`} />
      <TexRow x={PX} y={380} start={L(scene, 7, 0.12)} end={pageBEnd} size={64} tex={`${tB('75')} + ${tV('50')} = 125`} />
      <TexRow x={PX} y={490} start={L(scene, 7, 0.3)} end={pageBEnd} size={64} tex={'150 \\div 6 = 25'} />
      <TexRow x={PX} y={600} start={L(scene, 7, 0.55)} end={pageBEnd} size={64} tex={`125 - ${tR('25')} = ${tG('100')}`} />
      <Chip x={PX} y={330} start={L(scene, 8, 0.1)} end={pageCstart} color={AMB} size={56}>works… but largest?</Chip>
      {/* page C: the next two numbers */}
      <TexRow x={PX} y={130} start={pageCstart + 6} size={56} tex={'151 \\text{ is odd}'} />
      <TexRow x={PX} y={195} start={L(scene, 9, 0.2)} size={56} tex={'\\to \\text{not a multiple of } ' + tB('2')} />
      <TexRow x={PX} y={280} start={L(scene, 9, 0.45)} size={56} tex={'1 + 5 + 1 = 7'} />
      <TexRow x={PX} y={345} start={L(scene, 9, 0.62)} size={56} tex={'\\to \\text{not a multiple of } ' + tV('3')} />
      <Chip x={PX} y={430} start={L(scene, 9, 0.8)} color={C.muted} size={52}>not counted</Chip>
      <TexRow x={PX} y={520} start={L(scene, 10, 0.1)} size={56} tex={'152 \\text{ is even} \\to ' + tB('\\text{counted}')} />
      <TexRow x={PX} y={600} start={L(scene, 10, 0.55)} size={100} tex={tS('N = 151')} />
      <Chip x={PX} y={745} start={L(scene, 11, 0.45)} color={AMB} size={52}>long block? use this one</Chip>
    </>
  );
};

// ============================================================ traps
const Card: React.FC<{ x?: number; y?: number; w: number; h: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x = 150, y = 260, w, h, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 10) : win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>
  );
};
const Ring: React.FC<{ x: number; y: number; color: string; start: number; end?: number }> = ({ x, y, color, start, end }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, start, 8) : win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - 9, top: y - 9, width: 122, height: 98, boxSizing: 'border-box', borderRadius: 22, border: `7px solid ${color}`, opacity: o }} />;
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mx = 1110, m25 = 420, m26 = 540;
  const colX = (c: number) => mx + c * 114;
  const chipT = [L(scene, 6, 0), L(scene, 4, 0), L(scene, 1, 0.1), -1, L(scene, 2, 0)]; // A, B, C, (D never), E
  const p2 = L(scene, 2, 0), p3 = L(scene, 4, 0), p4 = L(scene, 6, 0), p5 = L(scene, 8, 0);
  const tableOff = L(scene, 8, 0);
  const tbl = 1 - F(f, tableOff, 10);
  return (
    <>
      <ChoiceRow x={150} y={125} size={44} gap={18} state={(i) => (chipT[i] >= 0 ? { red: chipT[i] } : {})} />
      {/* evidence: rows 25-26 */}
      <div style={{ opacity: tbl }}>
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <Tile key={`a${c}`} n={145 + c} x={colX(c)} y={m25} kind={k23(145 + c)} />
        ))}
        {[0, 1, 2, 3, 4, 5].map((c) => (
          <Tile key={`b${c}`} n={151 + c} x={colX(c)} y={m26} kind={k23(151 + c)} />
        ))}
        <Label x={mx} y={m25 - 70} w={400} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.99)} color={C.muted} weight={700}>block 25</Label>
        <Label x={mx} y={m26 + 90} w={400} start={L(scene, 1, 0.2)} end={L(scene, 1, 0.99)} color={C.muted} weight={700}>block 26</Label>
        <Ring x={colX(5)} y={m25} color={C.red} start={L(scene, 1, 0.45)} end={p2} />
        <Ring x={colX(1)} y={m26} color={C.red} start={L(scene, 3, 0.4)} end={p3} />
        <Ring x={colX(5)} y={m25} color={C.green} start={L(scene, 5, 0.3)} end={p4} />
        <Label x={colX(5) + 52} y={m25 - 70} w={200} align="center" start={L(scene, 5, 0.3)} end={p4} color={C.green}>100th</Label>
        <Ring x={colX(4)} y={m25} color={C.muted} start={L(scene, 7, 0.1)} />
        <Label x={colX(4) + 52} y={m25 - 70} w={200} align="center" start={L(scene, 7, 0.1)} color={C.muted}>skip</Label>
      </div>
      {/* P1: choice C */}
      <Card w={900} h={480} start={0} end={p2} color={C.red}>
        <TexRow x={36} y={36} start={L(scene, 1, 0.45)} size={60} tex={`N = 150 \\to ${tG('100')}`} />
        <Mk x={560} y={46} ok start={L(scene, 1, 0.55)} />
        <TexRow x={36} y={150} start={L(scene, 1, 0.8)} size={60} tex={`N = 151 \\to ${tG('100')}`} />
        <Mk x={560} y={160} ok start={L(scene, 1, 0.88)} />
        <Label x={36} y={290} w={800} start={L(scene, 1, 0.65)} color={C.red} size={56}>smallest N, not largest</Label>
      </Card>
      {/* P2: choice E */}
      <Card w={900} h={480} start={p2} end={p3} color={C.red}>
        <Label x={36} y={36} w={820} start={L(scene, 2, 0.2)} color={C.ink} size={52}>stopped AT the next</Label>
        <Label x={36} y={100} w={820} start={L(scene, 2, 0.2)} color={C.ink} size={52}>counted number</Label>
        <TexRow x={36} y={200} start={L(scene, 3, 0.35)} size={60} tex={`N = 152 \\to ${tR('101')}`} />
        <Mk x={560} y={210} ok={false} start={L(scene, 3, 0.45)} />
        <Label x={36} y={320} w={800} start={L(scene, 3, 0.55)} color={C.red} size={52}>one too many</Label>
      </Card>
      {/* P3: choice B */}
      <Card w={900} h={480} start={p3} end={p4} color={C.red}>
        <Label x={36} y={40} w={820} start={L(scene, 4, 0.25)} color={C.ink} size={52}>stopped one short of 150</Label>
        <TexRow x={36} y={200} start={L(scene, 5, 0.4)} size={60} tex={`N = 149 \\to ${tR('99')}`} />
        <Mk x={560} y={210} ok={false} start={L(scene, 5, 0.5)} />
        <Label x={36} y={320} w={820} start={L(scene, 5, 0.6)} color={C.red} size={52}>without the 100th: only 99</Label>
      </Card>
      {/* P4: choice A */}
      <Card w={900} h={480} start={p4} end={p5} color={C.red}>
        <TexRow x={36} y={36} start={L(scene, 6, 0.35)} size={60} tex={`N = 148 \\to ${tR('99')}`} />
        <Mk x={560} y={46} ok={false} start={L(scene, 6, 0.45)} />
        <Label x={36} y={190} w={820} start={L(scene, 7, 0.1)} color={C.ink} size={52}>149 is not counted,</Label>
        <Label x={36} y={260} w={820} start={L(scene, 7, 0.3)} color={C.ink} size={52}>so dropping it changes nothing</Label>
      </Card>
      {/* habit */}
      <Card x={150} y={340} w={1620} h={300} start={p5} color={C.green}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 60px', fontSize: 68, fontWeight: 900, lineHeight: 1.25 }}>
          <span>Largest? <span style={{ color: C.green }}>Peek</span> at the next few numbers.</span>
        </div>
      </Card>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; countdown?: boolean }> = ({ scene, countdown }) => (
  <>
    <div style={{ position: 'absolute', left: countdown ? 150 : 260, top: 220, width: countdown ? 1170 : 1400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${AMB}`, borderRadius: 32, padding: '36px 48px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.1 }}>
        multiples of <B2 /> or <B5 />
      </div>
      <div style={{ marginTop: 28, opacity: countdown ? 1 : F(useCurrentFrame(), L(scene, 2, 0.25), 12) }}>
        <Tex size={50} tex={`\\text{exactly } ${tG('100')} \\text{ from } 1 \\text{ to } N. \\text{ Largest } N?`} />
      </div>
    </div>
    {!countdown && <div />}
  </>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: F(f, L(scene, 1, 0.1), 12) }}>
      <VCard scene={scene} />
    </div>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} countdown />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VX = 110, VP = 104; // 10 tiles of 96 + 8 gap = 1032 wide
const vx = (c: number) => VX + c * VP;
const VR1 = 170, VR16 = 410, VR17 = 530;
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (n: number, a: number) => L(scene, n, a);
  const r1 = [t(1, 0.08), t(1, 0.2), t(1, 0.3), t(1, 0.42), t(1, 0.5), t(1, 0.58), t(1, 0.68), t(1, 0.76), t(1, 0.88), t(1, 0.82)];
  const r17: Record<number, number> = { 161: t(4, 0.12), 162: t(4, 0.3), 163: t(4, 0.45), 164: t(4, 0.64), 165: t(5, 0.2), 166: t(5, 0.5), 167: t(6, 0.15), 168: t(6, 0.55) };
  const b97 = t(4, 0.4), b98 = t(4, 0.74), b99 = t(5, 0.28), b100 = t(5, 0.74);
  return (
    <>
      {[...Array(10)].map((_, c) => (
        <Tile key={`a${c}`} n={c + 1} x={vx(c)} y={VR1} w={96} fs={48} kind={k25(c + 1)} t0={t(1, 0.05 + c * 0.03)} tc={r1[c]} />
      ))}
      <Chip x={VX + 1032 + 12} y={VR1 + 6} start={t(1, 0.9)} color={C.primary} size={48}>6</Chip>
      <TexRow x={1270} y={230} start={t(2, 0.2)} size={56} tex={`${tG('100')} \\div 6 = 16 \\text{ R } 4`} />
      <Dots3 x={VX + 516} y={VR1 + 100} start={t(3, 0.02)} />
      <Label x={VX} y={VR16 - 62} w={400} start={t(3, 0.05)} color={C.primary}>block 16</Label>
      {[...Array(10)].map((_, c) => (
        <Tile key={`b${c}`} n={151 + c} x={vx(c)} y={VR16} w={96} fs={48} kind={k25(151 + c)} t0={t(3, 0.08 + c * 0.02)} tc={t(3, 0.1)} />
      ))}
      <Chip x={VX + 1032 + 12} y={VR16 + 6} start={t(3, 0.3)} color={C.primary} size={48}>6</Chip>
      <TexRow x={1270} y={330} start={t(3, 0.1)} size={56} tex={'16 \\times 10 = 160'} />
      <TexRow x={1270} y={430} start={t(3, 0.45)} size={56} tex={`16 \\times 6 = ${tG('96')}`} />
      {/* row 17: placeholders, then tile by tile */}
      {[...Array(10)].map((_, c) => {
        const n = 161 + c;
        const when = r17[n];
        return when === undefined || f < when ? <Tile key={`c${c}`} x={vx(c)} y={VR17} w={96} kind="ph" t0={t(4, 0.02)} /> : <Tile key={`c${c}`} n={n} x={vx(c)} y={VR17} w={96} fs={48} kind={k25(n)} t0={when} ring={n === 167 ? C.green : undefined} ringT={t(7, 0.45)} />;
      })}
      {/* badge: 96 -> 100 -> ghost 101 */}
      <Badge x={1270} y={118} text="count: 96" start={t(3, 0.55)} end={b97} />
      <Badge x={1270} y={118} text="count: 97" start={b97} end={b98} />
      <Badge x={1270} y={118} text="count: 98" start={b98} end={b99} />
      <Badge x={1270} y={118} text="count: 99" start={b99} end={b100} />
      <Badge x={1270} y={118} text="count: 100" start={b100} />
      <Chip x={1640} y={122} start={t(6, 0.6)} end={t(7, 0.1)} color={C.red} size={48}>→ 101</Chip>
      <TexRow x={1270} y={640} start={t(7, 0.45)} size={100} tex={tS('N = 167')} />
      <Sequence from={t(7, 0.9)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ x: number; y: number; kinds: Parameters<typeof Tile>[0]['kind'][]; start: number }> = ({ x, y, kinds, start }) => (
  <>
    {kinds.map((k, i) => (
      <Tile key={i} x={x + i * 62} y={y} w={52} h={44} kind={k} t0={start + i * 3} />
    ))}
  </>
);
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [
    { y: 150, t: L(scene, 1, 0.05), text: 'Find the repeating block. Full blocks get you close.' },
    { y: 345, t: L(scene, 2, 0.05), text: 'Count on to 100.' },
    { y: 540, t: L(scene, 3, 0.05), text: 'Stop just before the next counted number: that is the largest N.' },
  ];
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: 150, top: r.y, width: 1620, height: 165, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, r.t, 12), transform: `translateY(${(1 - ease(f, r.t, 12)) * 20}px)` }}>
          <div style={{ position: 'absolute', left: 40, top: 0, bottom: 0, width: 380 }} />
          <div style={{ position: 'absolute', left: 470, right: 40, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>{r.text}</div>
        </div>
      ))}
      <Mini x={190} y={211} kinds={['skip', 'two', 'three', 'two', 'skip', 'six']} start={rows[0].t + 4} />
      <Chip x={190} y={382} start={rows[1].t + 4} color={C.primary} size={60} solid>100</Chip>
      <Tile n={151} x={160 + 20} y={595} w={112} h={80} fs={48} kind="skip" t0={rows[2].t + 4} />
      <div style={{ position: 'absolute', left: 300, top: 585, width: 8, height: 100, borderRadius: 4, background: C.red, opacity: ease(f, rows[2].t + 14, 8) }} />
      <Tile n={152} x={322} y={595} w={112} h={80} fs={48} kind="two" t0={rows[2].t + 8} />
      <SignOff start={L(scene, 4, 0.1)} text="Keep counting!" />
    </>
  );
};

void [BLU, VIO, tA, tB, tV, tR, k23, ChoiceRow, QuestionCard, win, Label];
