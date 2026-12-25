import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as Z, type SceneComponent, type Scene, Explainer, type Timeline } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Mark } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Chip, GRN, Label, NEVER, Pieces, RED, SUC, VIO, win } from '../2026-11-15-abcabc-div-88/parts';

export const SLUG = '2026-12-24-ben-hundredth-written';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---- the number tiles: 15 per row (one block)
const TS = 112, TW = 104, TH = 84, X0 = 120;
const K15 = [1, 2, 4, 7, 8, 11, 13, 14];
const struckBy = (n: number) => (n % 3 === 0 ? RED : n % 5 === 0 ? AMB : null);

type NTp = { x: number; y: number; txt?: string | number; t: number; strike?: number; sc?: string; lit?: number; alt?: string; altT?: number; dashed?: boolean; cross?: number; w?: number };
const NT: React.FC<NTp> = ({ x, y, txt, t, strike = NEVER, sc = RED, lit = NEVER, alt, altT = NEVER, dashed, cross = NEVER, w = TW }) => {
  const f = useCurrentFrame();
  const o = ease(f, t, 10);
  if (o <= 0) return null;
  const s = ease(f, strike, 10) + ease(f, cross, 10) * 0;
  const l = ease(f, lit, 10);
  const cr = ease(f, cross, 10);
  const a = ease(f, altT, 10);
  const bad = Math.max(s, cr);
  const col = bad > 0.5 ? sc : l > 0.5 ? '#fff' : C.ink;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: TH, boxSizing: 'border-box', opacity: o * (1 - 0.45 * bad), transform: `translateY(${(1 - o) * 14}px)`, background: l > 0.5 ? SUC : bad > 0.5 ? '#eceef4' : dashed ? 'transparent' : '#fff', border: `4px ${dashed && l <= 0.5 ? 'dashed' : 'solid'} ${l > 0.5 ? SUC : bad > 0.5 ? sc : C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: col, boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.08)' }}>
      <span style={{ opacity: 1 - a, position: 'absolute' }}>{txt}</span>
      {alt !== undefined && <span style={{ opacity: a, position: 'absolute' }}>{alt}</span>}
      {bad > 0 && <div style={{ position: 'absolute', left: -4, top: '50%', width: `${bad * 100}%`, height: 7, marginTop: -3, borderRadius: 4, background: sc, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};
const tx = (i: number) => X0 + i * TS;

// ---- the question
const CH = [184, 186, 187, 188, 190];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number }> = ({ x, y, size = 56, show }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 10);
        return (
          <div key={c} style={{ opacity: o, transform: `translateY(${(1 - o) * 16}px)`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 20, padding: '8px 24px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; o?: number; h3?: number; h100?: number }> = ({ x, y, w, size, o = 1, h3 = NEVER, h100 = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    Ben writes the whole numbers in order, starting at 1, but <Mark on={h3}>leaves out every multiple of 3 and every multiple of 5</Mark>. What is the <Mark on={h100}>100th number</Mark> he writes?
  </div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, Z(scene, 0, 0.4), 18);
  return (
    <>
      <NT x={420} y={380} txt={1} t={-30} />
      <NT x={560} y={380} txt={2} t={-30} />
      <NT x={700} y={380} txt={3} t={-30} strike={Z(scene, 0, 0.45)} />
      <NT x={840} y={380} txt={4} t={-30} />
      <Label x={1000} y={375} size={72} color={C.muted} start={Z(scene, 0, 0.75)} w={200}>…</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080} fill="none" strokeWidth={8} strokeLinecap="round">
        <path d="M 612 365 C 640 270, 890 270, 892 365" stroke={GRN} />
      </svg>
      <svg style={{ position: 'absolute', left: 1180, top: 330 }} width={300} height={200} viewBox="0 0 300 200">
        <g transform="rotate(-30 150 100)">
          <rect x={40} y={80} width={190} height={38} rx={6} fill={AMB} />
          <polygon points="230,80 275,99 230,118" fill="#f3d9a8" />
          <polygon points="262,94 275,99 262,104" fill={C.ink} />
          <rect x={20} y={80} width={26} height={38} rx={6} fill="#f08a8a" />
        </g>
      </svg>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={150} y={140} w={1620} size={52} o={ease(f, Z(scene, 0, 0), 14)} h3={Z(scene, 2, 0.45)} h100={Z(scene, 3, 0.4)} />
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <NT key={n} x={tx(n - 1)} y={420} txt={n} t={Z(scene, 1, 0.3 + 0.05 * n)} strike={struckBy(n) ? Z(scene, 2, 0.5 + 0.03 * n) : NEVER} sc={struckBy(n) ?? RED} />
      ))}
      <ChoiceRow x={300} y={620} show={(i) => Z(scene, 4, 0.15 + 0.15 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const K = [1, 2, 4, 7, 8, 11, 13, 14, 16, 17, 19, 22];
  return (
    <>
      <QCard x={150} y={140} w={1620} size={52} h3={0} h100={0} />
      {K.map((n, i) => (
        <NT key={n} x={tx(i)} y={470} txt={n} t={i < 4 ? Z(scene, 0, 0.1 + 0.08 * i) : Z(scene, 1, 0.1 + 0.06 * i)} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Chip key={i} x={tx(i) + TW / 2 - 8} w={100} y={400} start={Z(scene, 0, 0.45 + 0.12 * i)} color={VIO} size={48} style={{ padding: '0 12px' }}>{i + 1}</Chip>
      ))}
      <Label x={tx(0)} y={580} size={48} color={C.muted} start={Z(scene, 0, 0.8)}>place 1, 2, 3, 4</Label>
      <Label x={tx(12) + 10} y={470} size={72} color={C.muted} start={Z(scene, 1, 0.8)} w={120}>…</Label>
      <Chip x={1640} w={220} y={600} start={Z(scene, 1, 0.85)} color={RED} size={52}>100th?</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={150} y={140} w={1110} size={44} />
    <ChoiceRow x={150} y={470} size={44} show={() => -30} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-block
const rowTiles = (scene: Scene, y: number, base: number, appear: (i: number) => number, strike: (n: number) => number, litT: (i: number) => number) =>
  Array.from({ length: 15 }, (_, i) => {
    const n = base + i, r = (n - 1) % 15 + 1;
    const sb = struckBy(n);
    return <NT key={n} x={tx(i)} y={y} txt={n} t={appear(i)} strike={sb ? strike(r) : NEVER} sc={sb ?? RED} lit={sb ? NEVER : litT(i)} />;
  });

export const Sol1Block: SceneComponent = ({ scene }) => (
  <>
    {rowTiles(scene, 140, 1, (i) => Z(scene, 0, 0.3 + 0.045 * i), (r) => (r % 3 === 0 ? Z(scene, 1, 0.05 + r * 0.03) : Z(scene, 1, 0.55 + r * 0.03)), (i) => Z(scene, 2, 0.2 + 0.095 * K15.indexOf(i + 1)))}
    <Chip x={tx(3)} y={240} start={Z(scene, 2, 0.92)} color={SUC} size={56}>8 kept</Chip>
    <Chip x={tx(8) + 20} y={240} start={Z(scene, 3, 0.02)} color={VIO} size={56}>+15</Chip>
    {rowTiles(scene, 380, 16, (i) => Z(scene, 3, 0.15 + 0.03 * i), (r) => Z(scene, 3, 0.4 + 0.02 * r), (i) => Z(scene, 3, 0.7 + 0.01 * i))}
    <Chip x={960} w={900} y={640} start={Z(scene, 4, 0.2)} color={SUC} size={80} solid>8 per block</Chip>
    <Label x={960} w={1200} align="center" y={760} size={56} color={C.muted} start={Z(scene, 4, 0.5)}>8 kept, 7 skipped</Label>
  </>
);

// ============================================================ sol1-jump
const Bars: React.FC<{ n: number; x: number; y: number; start: (i: number) => number; dim?: number }> = ({ n, x, y, start, dim }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const o = ease(f, start(i), 10);
        const last = dim !== undefined && i >= dim;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 124, top: y, width: 116, height: 84, boxSizing: 'border-box', opacity: o, transform: `scaleY(${0.4 + 0.6 * o})`, transformOrigin: 'bottom', background: last ? '#eceef4' : `${SUC}22`, border: `4px solid ${last ? C.muted : SUC}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: last ? C.muted : SUC }}>8</div>
        );
      })}
    </>
  );
};
export const Sol1Jump: SceneComponent = ({ scene }) => (
  <>
    <Pieces x={190} y={150} size={72} pieces={[{ tex: '12 \\times 8 = 96', t: Z(scene, 0, 0.3), box: GRN }]} />
    <Pieces x={190} y={290} size={72} pieces={[{ tex: '13 \\times 8 = 104', t: Z(scene, 0, 0.65), color: C.muted }]} />
    <Chip x={850} y={302} start={Z(scene, 0, 0.8)} color={RED} size={56}>too many</Chip>
    <Bars n={12} x={190} y={490} start={(i) => Z(scene, 1, 0.04 + 0.04 * i)} />
    <Pieces x={190} y={610} size={72} pieces={[{ tex: '12 \\times 15 = 180', t: Z(scene, 1, 0.55) }]} />
    <Chip x={190} y={740} start={Z(scene, 1, 0.75)} color={SUC} size={64}>written: 96</Chip>
    <Chip x={720} y={740} start={Z(scene, 1, 0.9)} color={AMB} size={64}>4 more</Chip>
  </>
);

// ============================================================ sol1-answer
export const Sol1Answer: SceneComponent = ({ scene }) => {
  const lit = [0, 1, 3, 6], spot = ['1', '2', '4', '7'];
  const alt: Record<number, string> = { 0: '181', 1: '182', 3: '184', 6: '187' };
  const altT: Record<number, number> = { 0: Z(scene, 1, 0.1), 1: Z(scene, 1, 0.4), 3: Z(scene, 1, 0.7), 6: Z(scene, 3, 0.4) };
  return (
    <>
      {Array.from({ length: 15 }, (_, i) => {
        const li = lit.indexOf(i);
        return <NT key={i} x={tx(i)} y={240} t={0} dashed txt={li >= 0 ? spot[li] : ''} lit={li >= 0 ? Z(scene, 0, 0.3 + 0.15 * li) : NEVER} alt={alt[i]} altT={altT[i]} />;
      })}
      <Label x={tx(0)} y={165} size={48} color={C.muted} start={Z(scene, 0, 0.1)}>the block after 180</Label>
      {[[0, 97], [1, 98], [3, 99]].map(([i, p], k) => (
        <Chip key={p} x={tx(i) + TW / 2 - 8} w={100} y={350} start={Z(scene, 1, 0.2 + 0.3 * k)} color={VIO} size={48} style={{ padding: '0 12px' }}>{p}</Chip>
      ))}
      <Chip x={tx(6) + TW / 2 - 8} w={130} y={350} start={Z(scene, 2, 0.55)} color={VIO} size={48} solid style={{ padding: '0 12px' }}>100</Chip>
      <Label x={tx(0)} y={430} size={48} color={C.muted} start={Z(scene, 1, 0.5)}>place numbers</Label>
      <Pieces x={960} w={1000} y={540} size={88} pieces={[{ tex: '180 + 7 =', t: Z(scene, 2, 0.35) }, { tex: '?', t: Z(scene, 2, 0.6), end: Z(scene, 3, 0.35) }, { tex: '187', t: Z(scene, 3, 0.45), box: GRN }]} />
      <Answer x={1560} y={640} value="187" start={Z(scene, 3, 1)} chime={CHIME} />
      <Label x={1560} w={400} align="center" y={790} size={56} color={SUC} start={Z(scene, 4, 0.3)}>choice C</Label>
    </>
  );
};

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = [194, 193, 191, 188];
  const cT = [0.1, 0.35, 0.6, 0.85].map((t) => Z(scene, 3, t));
  const count = 104 - cT.filter((t) => f >= t + 6).length;
  const pos: Record<number, number> = { 187: 0, 188: 1, 191: 2, 193: 3, 194: 4 };
  return (
    <>
      <Bars n={13} x={150} y={150} dim={12} start={(i) => (i < 12 ? Z(scene, 0, 0.05 + 0.03 * i) : Z(scene, 0, 0.5))} />
      <Pieces x={150} y={270} size={64} pieces={[{ tex: '13 \\times 15 = 195', t: Z(scene, 1, 0.55) }]} />
      <Chip x={1180} y={276} start={Z(scene, 1, 0.75)} color={SUC} size={56}>written: {count}</Chip>
      <Chip x={150} y={390} start={Z(scene, 2, 0.3)} color={RED} size={56}>4 too many</Chip>
      {back.slice().reverse().concat([187]).map((n) => (
        <NT key={n} x={560 + pos[n] * 140} y={540} txt={n === 187 ? '' : n} t={Z(scene, 2, 0.4)} dashed={n === 187} cross={n === 187 ? NEVER : cT[back.indexOf(n)]} sc={RED} lit={n === 187 ? Z(scene, 4, 0.55) : NEVER} alt={n === 187 ? '187' : undefined} altT={n === 187 ? Z(scene, 4, 0.55) : NEVER} w={124} />
      ))}
      <Label x={560} y={460} size={48} color={C.muted} start={Z(scene, 3, 0)}>walk back</Label>
      <Answer x={1620} y={660} value="187" start={Z(scene, 4, 1)} chime={CHIME} />
      <Label x={960} w={1500} align="center" y={780} size={52} color={VIO} start={Z(scene, 5, 0.2)}>ends just past the target? Walk back.</Label>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; num: string; children: React.ReactNode; strike?: number }> = ({ x, y, start, letter, num, children, strike = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12), s = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, height: 150, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: 'rgba(239,67,67,0.08)', border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', fontWeight: 800, fontSize: 56, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ position: 'relative', color: RED, fontSize: 68, fontWeight: 900 }}>{num}{s > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', width: `${s * 112}%`, height: 7, background: C.ink, borderRadius: 4 }} />}</span>
      <span>{children}</span>
    </div>
  );
};
export const Traps: SceneComponent = ({ scene }) => (
  <>
    <TrapCard x={150} y={140} start={Z(scene, 0, 0.1)} letter="A" num="184"><span>place 99</span></TrapCard>
    <TrapCard x={970} y={140} start={Z(scene, 1, 0.1)} letter="D" num="188"><span>place 101</span></TrapCard>
    <TrapCard x={150} y={310} start={Z(scene, 2, 0.1)} letter="B" num="186" strike={Z(scene, 2, 0.6)}><Tex tex="186 = 3 \times 62" size={52} /></TrapCard>
    <TrapCard x={970} y={310} start={Z(scene, 3, 0.1)} letter="E" num="190" strike={Z(scene, 3, 0.6)}><Tex tex="190 = 5 \times 38" size={52} /></TrapCard>
    <Check x={150} y={550} start={Z(scene, 4, 0.3)}>on the list?</Check>
    <Check x={150} y={660} start={Z(scene, 4, 0.7)}>in the right place?</Check>
  </>
);

// ============================================================ variant
const VarCard: React.FC<{ x: number; y: number; w: number; size: number; s2: number; o?: number }> = ({ x, y, w, size, s2, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
    Now Ben leaves out every multiple of 3 and every multiple of 4. What is the <Mark on={s2}>50th number</Mark> he writes?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarCard x={150} y={140} w={1620} size={56} s2={Z(scene, 1, 0.4)} o={ease(f, Z(scene, 0, 0.1), 14)} />
      <Chip x={620} w={620} y={430} start={Z(scene, 0, 0.55)} color={RED} size={56}>no multiples of 3</Chip>
      <Chip x={1300} w={620} y={430} start={Z(scene, 0, 0.8)} color={RED} size={56}>no multiples of 4</Chip>
      <Pieces x={960} w={1400} y={600} size={96} pieces={[{ tex: '50\\text{th} = \\ ?', t: Z(scene, 1, 0.5), box: VIO }]} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={150} y={140} w={1110} size={44} s2={0} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const kept = [1, 2, 5, 7, 10, 11];
  const bad = (n: number) => (n % 3 === 0 ? RED : n % 4 === 0 ? AMB : null);
  return (
    <>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
        <NT key={n} x={tx(n - 1)} y={150} txt={n} t={Z(scene, 0, 0.2 + 0.05 * n)} strike={bad(n) ? Z(scene, 1, 0.1 + 0.04 * n) : NEVER} sc={bad(n) ?? RED} lit={kept.includes(n) ? Z(scene, 1, 0.5 + 0.08 * kept.indexOf(n)) : NEVER} />
      ))}
      <Pieces x={150} y={310} size={72} pieces={[{ tex: '8 \\times 6 = 48', t: Z(scene, 2, 0.3) }]} />
      <Pieces x={150} y={430} size={72} pieces={[{ tex: '8 \\times 12 = 96', t: Z(scene, 2, 0.7), box: GRN }]} />
      <NT x={900} y={560} txt="97" t={Z(scene, 3, 0.2)} />
      <NT x={1050} y={560} txt="?" t={Z(scene, 3, 0.5)} alt="98" altT={Z(scene, 4, 0.4)} lit={Z(scene, 4, 0.4)} />
      <Chip x={950} w={110} y={670} start={Z(scene, 3, 0.4)} color={VIO} size={48} style={{ padding: '0 12px' }}>49</Chip>
      <Chip x={1102} w={110} y={670} start={Z(scene, 3, 0.7)} color={VIO} size={48} style={{ padding: '0 12px' }}>50</Chip>
      <Answer x={1560} y={560} value="98" start={Z(scene, 4, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Bars n={6} x={150} y={150} start={(i) => Z(scene, 0, 0.2 + 0.08 * i)} />
    <Label x={950} y={160} size={60} color={C.ink} start={Z(scene, 0, 0.6)} w={800}>8 kept in every block of 15</Label>
    {[181, 182, 184, 187].map((n, i) => (
      <NT key={n} x={tx(i)} y={420} txt={n} t={Z(scene, 1, 0.1 + 0.1 * i)} lit={Z(scene, 1, 0.1 + 0.1 * i)} />
    ))}
    <Label x={tx(0)} y={340} size={52} color={C.muted} start={Z(scene, 1, 0.05)}>then list the last few</Label>
    <SignOff start={Z(scene, 1, 0.55)} text="Keep hunting for patterns!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-block': Sol1Block, 'sol1-jump': Sol1Jump, 'sol1-answer': Sol1Answer,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the pencil list 1, 2, 4, 7, 8 with rubbed-out 3, 5, 6. No 180, no 187. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Ben Left</span>, <span key="b" style={{ color: C.red }}>Some Out</span>]}>
    <div style={{ position: 'relative', width: 600, height: 520, transform: 'scale(1)' }}>
      {[[1, 0, 0], [2, 1, 0], [3, 2, 0], [4, 0, 1], [5, 1, 1], [6, 2, 1], [7, 0, 2], [8, 1, 2]].map(([n, c, r], i) => {
        const bad = n === 3 || n === 5 || n === 6;
        const k = [1, 2, 4, 7, 8].includes(n);
        const lab = n === 4 ? 4 : n === 7 ? 7 : n;
        return (
          <div key={i} style={{ position: 'absolute', left: c * 200, top: r * 170, width: 180, height: 150, boxSizing: 'border-box', background: bad ? '#eceef4' : '#fff', border: `6px solid ${bad ? C.red : C.primary}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color: bad ? C.muted : C.ink, opacity: k || bad ? 1 : 0 }}>
            {lab}
            {bad && <div style={{ position: 'absolute', left: -6, top: '50%', width: '110%', height: 12, marginTop: -6, borderRadius: 6, background: C.red, transform: 'rotate(-10deg)' }} />}
          </div>
        );
      })}
    </div>
  </ThumbFrame>
);
