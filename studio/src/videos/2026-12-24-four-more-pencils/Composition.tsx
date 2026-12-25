import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at as Z } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Arrow, Chip, Label, Mk, NEVER, Pieces, win } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-four-more-pencils';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GRN = C.primary, VIO = C.violet, RED = C.red, SUC = C.green, AMB = C.amber;

/** A number card. */
const NC: React.FC<{ x: number; y: number; v: string; t: number; end?: number; w?: number; h?: number; fs?: number; color?: string; glow?: number; dy?: number }> = ({ x, y, v, t, end, w = 170, h = 96, fs = 52, color = GRN, glow = NEVER, dy = 0 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? ease(f, t, 10) : win(f, t, end);
  if (o <= 0) return null;
  const g = ease(f, glow, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${color}`, background: g > 0.5 ? `${color}22` : '#fff', color, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: g > 0.5 ? `0 0 ${28 * g}px ${color}88` : `0 4px 12px ${color}2a` }}>{v}</div>
  );
};

const Ans: React.FC<{ x: number; y: number; value: string; start: number; chime?: number }> = ({ x, y, value, start, chime }) => (
  <>
    <Sequence from={Math.max(0, chime ?? start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    <Chip x={x} w={420} y={y} start={start} color={SUC} solid size={96}>{value}</Chip>
  </>
);

/** A box of supplies (erasers / pencils). */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; color: string; name: string; big: string; t?: number; fs?: number }> = ({ x, y, w = 330, h = 230, color, name, big, t = -30, fs = 110 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${color}`, background: `${color}18`, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color, fontWeight: 900 }}>
      <div style={{ fontSize: 46 }}>{name}</div>
      <div style={{ fontSize: fs, lineHeight: 1.05 }}>{big}</div>
    </div>
  );
};

const Pencil: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={150 * s} height={36 * s} viewBox="0 0 150 36">
    <rect x="0" y="4" width="22" height="28" rx="6" fill="#f4a3b4" />
    <rect x="22" y="4" width="84" height="28" fill={GRN} />
    <polygon points="106,4 146,18 106,32" fill="#f3d9a8" />
    <polygon points="132,13 146,18 132,23" fill="#333" />
  </svg>
);
const Bundle: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {[0, 1, 2, 3].map((i) => <Pencil key={i} x={0} y={i * 42 * s} s={s} />)}
      <div style={{ position: 'absolute', left: 175 * s, top: 18 * s, fontSize: 90 * s, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>+4</div>
    </div>
  );
};

/** Row of equation pieces; a piece with `ring` gets circled from ringT. */
type EqP = { tex: string; ring?: string; ringT?: number };
const Eq: React.FC<{ x: number; y: number; parts: EqP[]; start: number; size?: number }> = ({ x, y, parts, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {parts.map((p, i) => {
        const r = p.ring ? ease(f, p.ringT ?? NEVER, 10) : 0;
        return <div key={i} style={{ border: `5px solid ${r > 0.5 ? p.ring : 'transparent'}`, borderRadius: 999, padding: '0 16px', background: r > 0.5 ? `${p.ring}22` : undefined }}><Tex tex={p.tex} size={size} /></div>;
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number; children: React.ReactNode }> = ({ x, y, w, size, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>{children}</div>
);
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};
const QText: React.FC<{ hl?: number[] }> = ({ hl = [NEVER, NEVER, NEVER, NEVER] }) => (
  <>
    Mrs. Ruiz has <Hl on={hl[0]}>84 erasers</Hl> and <Hl on={hl[1]}>between 100 and 150 pencils</Hl>. The greatest number of identical kits she can make, using all of them, is <Hl on={hl[2]}>12</Hl>. If she had <Hl on={hl[3]}>4 more pencils</Hl>, that greatest number would be 28. How many pencils does she have?
  </>
);
const CH = [['A', '108'], ['B', '112'], ['C', '120'], ['D', '132'], ['E', '144']];
const Choices: React.FC<{ x: number; y: number; size?: number; show?: (i: number) => number; gap?: number }> = ({ x, y, size = 52, show = () => -30, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map(([l, v], i) => {
        const o = ease(f, show(i), 10);
        return <div key={l} style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap' }}><span style={{ color: VIO, marginRight: 14 }}>{l}</span>{v}</div>;
      })}
    </div>
  );
};
const Bag: React.FC<{ x: number; y: number; t: number; color?: string; label?: string }> = ({ x, y, t, color = GRN, label = 'kit' }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 200, height: 130, boxSizing: 'border-box', borderRadius: '24px 24px 36px 36px', border: `5px solid ${color}`, background: `${color}18`, color, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>{label}</div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Box x={150} y={300} color={VIO} name="erasers" big="84" fs={100} />
    <Box x={560} y={300} color={GRN} name="pencils" big="?" fs={100} />
    <Bundle x={1000} y={290} t={Z(scene, 0, 0.18)} />
    <Chip x={1560} y={250} w={460} start={-30} end={Z(scene, 0, 0.62)} color={GRN} size={84}>12 kits</Chip>
    <Chip x={1560} y={250} w={460} start={Z(scene, 0, 0.62)} color={SUC} solid size={84}>28 kits</Chip>
  </>
);

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ opacity: ease(f, Z(scene, 0, 0), 14) }}>
        <QCard x={150} y={130} w={1620} size={46}><QText hl={[Z(scene, 1, 0.5), Z(scene, 2, 0.4), Z(scene, 3, 0.55), Z(scene, 4, 0.4)]} /></QCard>
      </div>
      <Chip x={150} y={500} start={Z(scene, 1, 0.6)} color={VIO} size={50}>84 erasers</Chip>
      <Chip x={480} y={500} start={Z(scene, 2, 0.5)} color={GRN} size={50}>pencils: 100 to 150</Chip>
      <Chip x={150} y={595} start={Z(scene, 3, 0.65)} color={GRN} size={50}>most kits = 12</Chip>
      <Chip x={620} y={595} start={Z(scene, 4, 0.5)} color={VIO} size={50}>+4 pencils: most kits = 28</Chip>
      <Chip x={1230} y={500} start={Z(scene, 5, 0.3)} color={AMB} solid size={56}>pencils = ?</Chip>
      <Choices x={150} y={730} show={(i) => Z(scene, 6, 0.08 + 0.17 * i)} />
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    {[0, 1, 2, 3].map((i) => <Bag key={i} x={150 + i * 250} y={130} t={Z(scene, 0, 0.1 + 0.12 * i)} />)}
    <Chip x={1230} y={150} start={Z(scene, 0, 0.7)} color={SUC} size={50}>left over: 0</Chip>
    <Pieces x={150} y={360} size={56} pieces={[{ tex: '\\text{most kits} = \\mathrm{GCF}(\\text{erasers},\\ \\text{pencils})', t: Z(scene, 1, 0.3), box: GRN }]} />
    <Chip x={900} y={530} start={Z(scene, 2, 0.2)} color={GRN} size={44}>P = her pencils now</Chip>
    <Pieces x={150} y={520} size={64} pieces={[{ tex: '\\mathrm{GCF}(84,\\ P) = 12', t: Z(scene, 2, 0.35), box: GRN }]} />
    <Pieces x={150} y={650} size={64} pieces={[{ tex: '\\mathrm{GCF}(84,\\ P + 4) = 28', t: Z(scene, 2, 0.7), box: VIO }]} />
  </>
);

// ============================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={130} w={1110} size={40}><QText /></QCard>
    <Choices x={150} y={620} size={40} gap={14} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-list
const NX = (v: number) => 300 + (v - 100) * 25;
const CX = (i: number) => 330 + i * 230;
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ticks = [100, 110, 120, 130, 140, 150];
  const m = [108, 120, 132, 144];
  return (
    <>
      <Chip x={150} y={130} start={Z(scene, 0, 0.35)} color={GRN} size={56}>P = a multiple of 12</Chip>
      <div style={{ opacity: ease(f, Z(scene, 1, 0.1), 12) }}>
        <div style={{ position: 'absolute', left: NX(100), top: 285, width: NX(150) - NX(100), height: 70, background: C.primarySoft, borderRadius: 14 }} />
        <div style={{ position: 'absolute', left: NX(96) - 20, top: 318, width: NX(156) - NX(96) + 40, height: 6, background: C.ink, borderRadius: 3 }} />
        {ticks.map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: NX(v) - 2, top: 298, width: 4, height: 40, background: C.ink }} />
            {(v === 100 || v === 150) && <div style={{ position: 'absolute', left: NX(v) - 60, top: 345, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800 }}>{v}</div>}
          </div>
        ))}
      </div>
      {m.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: NX(v) - 14, top: 304, width: 28, height: 28, borderRadius: 14, background: GRN, opacity: ease(f, Z(scene, 2, 0.1 + 0.2 * i), 8) }} />
      ))}
      {m.map((v, i) => <NC key={v} x={CX(i)} y={500} v={String(v)} t={Z(scene, 2, 0.1 + 0.2 * i)} />)}
      <NC x={100} y={500} v="96" t={Z(scene, 3, 0.1)} color={C.muted} />
      <NC x={1400} y={500} v="156" t={Z(scene, 3, 0.55)} color={C.muted} />
      <Label x={185} y={610} w={300} align="center" size={42} color={C.muted} start={Z(scene, 3, 0.3)}>too small</Label>
      <Label x={1485} y={610} w={300} align="center" size={42} color={C.muted} start={Z(scene, 3, 0.75)}>too big</Label>
    </>
  );
};

// ============================================================ sol1-test
const Sol1Test: SceneComponent = ({ scene }) => {
  const a = [108, 120, 132, 144], b = [112, 124, 136, 148];
  return (
    <>
      <Chip x={150} y={130} start={Z(scene, 0, 0.35)} color={VIO} size={56}>P + 4 = a multiple of 28</Chip>
      {a.map((v, i) => <NC key={v} x={CX(i)} y={250} v={String(v)} t={-30} color={GRN} />)}
      <Chip x={60} y={262} start={-30} color={GRN} size={44}>P</Chip>
      {b.map((v, i) => (
        <div key={v}>
          <Arrow x1={CX(i) + 85} y1={352} x2={CX(i) + 85} y2={400} color={VIO} t={Z(scene, 1, 0.1 + 0.15 * i)} sw={6} />
          <Label x={CX(i) + 105} y={352} w={100} size={38} color={VIO} start={Z(scene, 1, 0.1 + 0.15 * i)}>+4</Label>
          <NC x={CX(i)} y={420} v={String(v)} t={Z(scene, 1, 0.2 + 0.15 * i)} color={VIO} glow={i === 0 ? Z(scene, 2, 0.1) : NEVER} />
        </div>
      ))}
      <Chip x={30} y={432} start={Z(scene, 1, 0.1)} color={VIO} size={44}>P + 4</Chip>
      <NC x={1400} y={420} v="140" t={Z(scene, 2, 0.6)} end={Z(scene, 3, 0.1)} color={C.muted} dy={-12} />
      <Label x={1485} y={525} w={300} align="center" size={40} color={C.muted} start={Z(scene, 2, 0.75)} end={Z(scene, 3, 0.1)}>no partner</Label>
      <Pieces x={150} y={620} size={56} pieces={[{ tex: '28 \\times 4 = 112', t: Z(scene, 2, 0.1), box: VIO }]} />
      <Pieces x={800} y={620} size={56} pieces={[{ tex: '112 - 4 = ?', t: Z(scene, 3, 0.4), end: Z(scene, 4, 0.4) }]} />
      <Pieces x={800} y={620} size={56} pieces={[{ tex: '112 - 4 = 108', t: Z(scene, 4, 0.4) }]} />
      <NC x={CX(0)} y={250} v="108" t={Z(scene, 4, 0.1)} color={SUC} glow={Z(scene, 4, 0.1)} />
      <Ans x={1620} y={610} value="108" start={Z(scene, 4, 0.4)} chime={Z(scene, 4, 0.95)} />
      <Chip x={1330} y={265} start={Z(scene, 5, 0.1)} color={SUC} solid size={52}>choice A</Chip>
    </>
  );
};

// ============================================================ sol1-check
const Sol1Check: SceneComponent = ({ scene }) => (
  <>
    <Eq x={150} y={130} start={Z(scene, 0, 0.3)} parts={[{ tex: '84 = 12 \\times' }, { tex: '7', ring: AMB, ringT: Z(scene, 1, 0.3) }]} />
    <Label x={760} y={145} size={44} color={C.muted} start={Z(scene, 0, 0.45)}>7 erasers per kit</Label>
    <Eq x={150} y={335} start={Z(scene, 0, 0.7)} parts={[{ tex: '108 = 12 \\times' }, { tex: '9', ring: AMB, ringT: Z(scene, 1, 0.3) }]} />
    <Label x={760} y={350} size={44} color={C.muted} start={Z(scene, 0, 0.85)}>9 pencils per kit</Label>
    <Chip x={150} y={238} start={Z(scene, 1, 0.55)} color={AMB} size={42}>7 and 9 share no factor above 1</Chip>
    <Eq x={150} y={500} start={Z(scene, 2, 0.1)} parts={[{ tex: '84 = 28 \\times' }, { tex: '3', ring: AMB, ringT: Z(scene, 2, 0.75) }]} />
    <Eq x={150} y={640} start={Z(scene, 2, 0.35)} parts={[{ tex: '112 = 28 \\times' }, { tex: '4', ring: AMB, ringT: Z(scene, 2, 0.75) }]} />
    <Chip x={800} y={570} start={Z(scene, 2, 0.8)} color={SUC} size={44}>28 is the greatest too</Chip>
  </>
);

// ============================================================ sol2
const MX = (v: number) => 500 + v * 7.5;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m28 = [28, 56, 84, 112, 140, 168];
  const m12 = Array.from({ length: 14 }, (_, i) => 12 * (i + 1));
  return (
    <>
      <Label x={150} y={180} size={40} color={VIO} start={Z(scene, 0, 0.1)}>multiples of 28</Label>
      <div style={{ position: 'absolute', left: MX(0), top: 205, width: MX(170) - MX(0), height: 6, background: C.line }} />
      {m28.map((v, i) => (
        <div key={v} style={{ opacity: ease(f, Z(scene, 0, 0.15 + 0.12 * i), 8) }}>
          <div style={{ position: 'absolute', left: MX(v) - 6, top: 188, width: 12, height: 40, background: VIO, borderRadius: 4 }} />
          <div style={{ position: 'absolute', left: MX(v) - 60, top: 128, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>{v}</div>
        </div>
      ))}
      <Label x={150} y={320} size={40} color={GRN} start={Z(scene, 0, 0.6)}>multiples of 12</Label>
      <div style={{ position: 'absolute', left: MX(0), top: 345, width: MX(170) - MX(0), height: 6, background: C.line }} />
      {m12.map((v, i) => <div key={v} style={{ position: 'absolute', left: MX(v) - 5, top: 332, width: 10, height: 32, background: GRN, borderRadius: 4, opacity: ease(f, Z(scene, 0, 0.65 + 0.025 * i), 8) }} />)}
      <div style={{ position: 'absolute', left: MX(104), top: 120, width: MX(154) - MX(104), height: 120, border: `5px solid ${AMB}`, borderRadius: 18, background: `${AMB}18`, opacity: win(f, Z(scene, 1, 0.1), NEVER) }} />
      <Chip x={MX(104)} y={385} start={Z(scene, 1, 0.3)} color={AMB} size={44}>104 to 154</Chip>
      <NC x={300} y={490} v="112" t={Z(scene, 2, 0.2)} color={VIO} />
      <NC x={1000} y={490} v="140" t={Z(scene, 2, 0.6)} color={VIO} />
      <Label x={395} y={595} w={200} size={42} color={VIO} start={Z(scene, 3, 0.1)}>−4</Label>
      <Label x={1095} y={595} w={200} size={42} color={VIO} start={Z(scene, 3, 0.4)}>−4</Label>
      <NC x={300} y={660} v="108" t={Z(scene, 3, 0.35)} color={GRN} />
      <NC x={1000} y={660} v="136" t={Z(scene, 3, 0.7)} color={GRN} />
      <Pieces x={560} y={668} size={48} pieces={[{ tex: '12 \\times 9 = 108', t: Z(scene, 4, 0.6) }]} />
      <Pieces x={1270} y={625} size={48} pieces={[{ tex: '12 \\times 11 = 132', t: Z(scene, 4, 0.15) }]} />
      <Pieces x={1270} y={700} size={48} pieces={[{ tex: '12 \\times 12 = 144', t: Z(scene, 4, 0.3) }]} />
      <Mk x={1195} y={678} ok={false} start={Z(scene, 4, 0.4)} size={60} />
      <Mk x={480} y={678} ok start={Z(scene, 4, 0.7)} size={60} />
    </>
  );
};

// ============================================================ traps
const TY = (i: number) => 190 + i * 112;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (i: number, l: string, v: string, t: number) => (
    <div style={{ position: 'absolute', left: 120, top: TY(i), opacity: ease(f, t, 10), background: '#fff', border: `4px solid ${C.line}`, borderRadius: 20, padding: '4px 24px', fontSize: 52, fontWeight: 800, width: 300, boxSizing: 'border-box', whiteSpace: 'nowrap' }}><span style={{ color: VIO, marginRight: 14 }}>{l}</span>{v}</div>
  );
  const cell2 = (i: number, n: string, t: number) => (
    <>
      <Chip x={1120} y={TY(i) + 4} start={t} color={RED} size={44}>{n}</Chip>
      <Mk x={1290} y={TY(i) + 6} ok={false} start={t + 8} size={56} />
    </>
  );
  return (
    <>
      <Label x={520} y={125} size={40} color={GRN} start={-30}>clue 1</Label>
      <Label x={1100} y={125} size={40} color={VIO} start={-30}>clue 2 (+4)</Label>
      {CH.map(([l, v], i) => row(i, l, v, -30))}
      <Mk x={520} y={TY(0) + 6} ok start={Z(scene, 0, 0.02)} size={56} />
      <Chip x={1120} y={TY(0) + 4} start={Z(scene, 0, 0.02)} color={SUC} size={44}>112</Chip>
      <Mk x={1290} y={TY(0) + 6} ok start={Z(scene, 0, 0.04)} size={56} />
      <Chip x={470} y={TY(1) + 4} start={Z(scene, 0, 0.3)} color={AMB} size={44}>after the +4</Chip>
      <Mk x={520} y={TY(4) + 6} ok start={Z(scene, 1, 0.5)} size={56} />
      {cell2(4, '148', Z(scene, 2, 0.15))}
      <Mk x={520} y={TY(2) + 6} ok start={Z(scene, 3, 0.2)} size={56} />
      {cell2(2, '124', Z(scene, 3, 0.55))}
      <Mk x={520} y={TY(3) + 6} ok start={Z(scene, 4, 0.2)} size={56} />
      {cell2(3, '136', Z(scene, 4, 0.55))}
    </>
  );
};

// ============================================================ variant
const VText: React.FC = () => <>Mr. Park has 90 stickers and between 150 and 200 cards. The greatest number of identical packs he can make, using all of them, is 18. If he had 3 more cards, that greatest number would be 15. How many cards does he have?</>;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={150} y={130} w={1620} size={46} o={ease(f, Z(scene, 0, 0), 12)}><VText /></QCard>
      <Chip x={150} y={490} start={Z(scene, 0, 0.5)} color={VIO} size={50}>90 stickers</Chip>
      <Chip x={500} y={490} start={Z(scene, 0, 0.75)} color={GRN} size={50}>cards: 150 to 200</Chip>
      <Chip x={150} y={590} start={Z(scene, 1, 0.5)} color={GRN} size={50}>most packs = 18</Chip>
      <Chip x={660} y={590} start={Z(scene, 2, 0.2)} color={VIO} size={50}>+3 cards: most packs = 15</Chip>
      <Chip x={1230} y={490} start={Z(scene, 2, 0.75)} color={AMB} solid size={56}>cards = ?</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={140} w={1110} size={42}><VText /></QCard>
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-sol
const VariantSol: SceneComponent = ({ scene }) => (
  <>
    {[162, 180, 198].map((v, i) => <NC key={v} x={CX(i)} y={130} v={String(v)} t={Z(scene, 0, 0.45 + 0.17 * i)} />)}
    {[165, 183, 201].map((v, i) => (
      <div key={v}>
        <Arrow x1={CX(i) + 85} y1={232} x2={CX(i) + 85} y2={275} color={VIO} t={Z(scene, 1, 0.12 + 0.2 * i)} sw={6} />
        <Label x={CX(i) + 105} y={232} w={100} size={38} color={VIO} start={Z(scene, 1, 0.12 + 0.2 * i)}>+3</Label>
        <NC x={CX(i)} y={290} v={String(v)} t={Z(scene, 1, 0.25 + 0.2 * i)} color={VIO} glow={i === 0 ? Z(scene, 2, 0.1) : NEVER} />
      </div>
    ))}
    <Pieces x={150} y={440} size={56} pieces={[{ tex: '15 \\times 11 = 165', t: Z(scene, 2, 0.1), box: VIO }]} />
    <Pieces x={800} y={440} size={56} pieces={[{ tex: '165 - 3 = ?', t: Z(scene, 2, 0.7), end: Z(scene, 3, 0.4) }]} />
    <Pieces x={800} y={440} size={56} pieces={[{ tex: '165 - 3 = 162', t: Z(scene, 3, 0.4) }]} />
    <NC x={CX(0)} y={130} v="162" t={Z(scene, 3, 0.1)} color={SUC} glow={Z(scene, 3, 0.1)} />
    <Ans x={1620} y={420} value="162" start={Z(scene, 3, 0.4)} chime={Z(scene, 3, 0.95)} />
    <Eq x={150} y={590} size={46} start={Z(scene, 3, 0.7)} parts={[{ tex: '90 = 18 \\times 5,\\quad 162 = 18 \\times 9' }]} />
    <Eq x={150} y={680} size={46} start={Z(scene, 3, 0.85)} parts={[{ tex: '90 = 15 \\times 6,\\quad 165 = 15 \\times 11' }]} />
  </>
);

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Pieces x={150} y={160} size={60} pieces={[{ tex: '\\mathrm{GCF}(84,\\ P) = 12', t: Z(scene, 0, 0.3), box: GRN }]} />
    <Pieces x={150} y={330} size={60} pieces={[{ tex: '\\mathrm{GCF}(84,\\ P + 4) = 28', t: Z(scene, 0, 0.6), box: VIO }]} />
    <Arrow x1={800} y1={210} x2={1080} y2={290} color={GRN} t={Z(scene, 0, 0.7)} />
    <Arrow x1={900} y1={380} x2={1080} y2={340} color={VIO} t={Z(scene, 0, 0.8)} />
    <NC x={1130} y={265} w={220} h={120} fs={72} v="108" t={Z(scene, 1, 0.15)} color={SUC} glow={Z(scene, 1, 0.15)} />
    <Label x={1240} y={410} w={600} align="center" size={42} color={C.muted} start={Z(scene, 1, 0.5)}>P: before the extras</Label>
    <SignOff start={Z(scene, 2, 0.1)} text="Bye for now!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': Sol1List,
  'sol1-test': Sol1Test,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: eraser box 84, pencil box "?", a "+4" bundle. No 108, no 112. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">12 or 28</span>, <span key="b" style={{ color: C.red }}>Kits?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <Box x={10} y={20} w={290} h={220} color={VIO} name="erasers" big="84" fs={100} />
      <Box x={330} y={20} w={290} h={220} color={GRN} name="pencils" big="?" fs={100} />
      <Bundle x={90} y={310} t={-30} s={1.15} />
    </div>
  </ThumbFrame>
);
