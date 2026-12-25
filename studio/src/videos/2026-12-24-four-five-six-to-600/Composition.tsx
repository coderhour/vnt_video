import { useId } from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-four-five-six-to-600';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const CIRC = [C.primary, C.amber, C.violet];
const AMB = '#d98300';
const PX = 980; // right panel x
export const CHOICES = ['270', '280', '300', '310', '370'];

// ---------- Venn diagram ----------

const R = 190;
const CEN: Pt[] = [[300, 430], [550, 430], [425, 640]];
const ANCH = { a: [205, 415], b: [645, 415], c: [425, 765], ab: [425, 352], ac: [318, 595], bc: [532, 595], abc: [425, 510] } as Record<string, Pt>;

type Reg = { ins: number[]; outs?: number[]; color: string; op: number };
type Lab = { at: string; text: string; color?: string; op: number; size?: number; dx?: number; dy?: number };

const Region: React.FC<{ uid: string; reg: Reg; k: number }> = ({ uid, reg, k }) => {
  if (reg.op <= 0) return null;
  const id = `${uid}m${k}`;
  const nest = (list: number[]): React.ReactNode =>
    list.length === 0 ? <rect x={0} y={0} width={1920} height={1080} fill="#fff" /> : <g clipPath={`url(#${uid}c${list[0]})`}>{nest(list.slice(1))}</g>;
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
        {nest(reg.ins)}
        {(reg.outs ?? []).map((o) => (
          <circle key={o} cx={CEN[o][0]} cy={CEN[o][1]} r={R + 1} fill="#000" />
        ))}
      </mask>
      <rect x={0} y={0} width={1920} height={1080} fill={reg.color} opacity={reg.op} mask={`url(#${id})`} />
    </>
  );
};

const Venn: React.FC<{
  names: [string, string, string];
  fill?: [number, number, number];
  draw?: number;
  regions?: Reg[];
  labels?: Lab[];
  dim?: number;
  namesOp?: number;
  pre?: string;
}> = ({ names, fill = [0, 0, 0], draw = 1, regions = [], labels = [], dim = 1, namesOp = 1, pre = 'multiples of ' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const namePos: Pt[] = [[40, 165], [940, 165], [650, 835]];
  return (
    <Stage>
      <g transform="translate(27 -86) scale(1.11)">
      <defs>
        {CEN.map((c, i) => (
          <clipPath key={i} id={`${uid}c${i}`}>
            <circle cx={c[0]} cy={c[1]} r={R} />
          </clipPath>
        ))}
      </defs>
      <g opacity={dim}>
        {CEN.map((c, i) => (
          <circle key={i} cx={c[0]} cy={c[1]} r={R} fill={CIRC[i]} opacity={0.2 * fill[i]} />
        ))}
        {CEN.map((c, i) => (
          <circle key={i} cx={c[0]} cy={c[1]} r={R} fill="none" stroke={CIRC[i]} strokeWidth={7} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        ))}
      </g>
      {regions.map((r, k) => (
        <Region key={k} uid={uid} reg={r} k={k} />
      ))}
      {labels.map((l, k) =>
        l.op <= 0 ? null : (
          <text key={k} x={ANCH[l.at][0] + (l.dx ?? 0)} y={ANCH[l.at][1] + (l.dy ?? 0)} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={l.size ?? 52} fill={l.color ?? C.ink} opacity={l.op} paintOrder="stroke" stroke={C.bg} strokeWidth={7}>
            {l.text}
          </text>
        ),
      )}
      </g>
      {names.map((n, i) => (
        <text key={i} x={namePos[i][0]} y={namePos[i][1]} textAnchor={i === 1 ? 'end' : 'start'} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={CIRC[i]} opacity={namesOp * draw}>
          {pre}{n}
        </text>
      ))}
    </Stage>
  );
};

const LENS = (op: number, color = C.red): Reg[] => [
  { ins: [0, 1], color, op },
  { ins: [0, 2], color, op },
  { ins: [1, 2], color, op },
];

// ---------- shared pieces ----------

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ y: number; start: number; children: React.ReactNode; color?: string; x?: number; w?: number; size?: number; opacity?: number }> = ({ y, start, children, color = C.ink, x = PX, w = 900, size = 50, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * opacity }}>
      {children}
    </Text>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color, children, size = 52 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start?: number; marks?: [number, number]; children?: React.ReactNode; lines: [string, string, string] }> = ({ x, y, w, size, start = 0, marks, lines }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '32px 48px', fontSize: size, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {lines[0]} {marks ? <Mark on={marks[0]}>{lines[1]}</Mark> : lines[1]} {marks ? <Mark on={marks[1]}>{lines[2]}</Mark> : lines[2]}
    </div>
  );
};

const Q1: [string, string, string] = ['', 'How many whole numbers from 1 to 600', 'are multiples of at least one of 4, 5 and 6?'];
const Q2: [string, string, string] = ['', 'How many whole numbers from 1 to 180', 'are multiples of at least one of 3, 4 and 10?'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; hi?: Record<number, string> }> = ({ x, y, start, size = 56, gap = 22, hi = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: hi[i] ?? C.card, color: hi[i] ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: hi[i] ? '#fff' : C.muted, fontSize: size - 8, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const win = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = ease(f, at(scene, 0, 0.55), 12);
  return (
    <>
      <Venn names={['4', '5', '6']} pre="× " draw={ease(f, 0, 30)} fill={[ease(f, 20, 14), ease(f, 32, 14), ease(f, 44, 14)]} />
      <Text x={1420} y={230} w={880} size={104} weight={900} align="center" style={fadeUp(f, 14)}>
        1 … 600
      </Text>
      <div style={{ position: 'absolute', left: 1200, top: 440, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 40, padding: '14px 50px', fontSize: 90, fontWeight: 900, color: C.violet, opacity: b, transform: `scale(${0.7 + 0.3 * b})`, boxShadow: '0 8px 24px rgba(123,97,255,0.18)' }}>
        most?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={190} w={1700} size={64} start={at(scene, 0, 0.6)} marks={[at(scene, 1, 0.3), at(scene, 2, 0.3)]} lines={Q1} />
    <ChoiceRow x={150} y={600} start={(i) => at(scene, 3, 0.2 + i * 0.12)} size={64} gap={26} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rules = ['4', '5', '6'];
  const px = [150, 700, 1250];
  const stamp = pop(f, at(scene, 1, 0.65));
  return (
    <>
      {rules.map((r, i) => (
        <Chip key={r} x={px[i]} y={170} start={at(scene, 0, 0.3 + i * 0.22)} color={CIRC[i]} size={56}>
          {r} goes into n
        </Chip>
      ))}
      {[0, 1].map((i) => (
        <Text key={i} x={px[i] + 473} y={176} w={110} size={50} weight={900} color={C.muted} align="center" style={fadeUp(f, at(scene, 0, 0.45 + i * 0.22))}>
          OR
        </Text>
      ))}
      <Text x={960} y={335} w={1500} size={50} weight={800} align="center" color={C.muted} style={fadeUp(f, at(scene, 0, 0.8))}>
        n counts if ANY one is true
      </Text>
      <div style={{ position: 'absolute', left: 560, top: 470, width: 180, height: 180, borderRadius: 28, background: `linear-gradient(90deg, ${C.primary} 0% 50%, ${C.violet} 50% 100%)`, color: '#fff', fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, at(scene, 1, 0.1)) }}>12</div>
      {[0, 2].map((i, k) => (
        <Check key={i} x={px[i] + 40} y={262} start={at(scene, 1, 0.3 + k * 0.15)}>{''}</Check>
      ))}
      <Text x={640} y={680} w={600} size={50} weight={800} align="center" color={C.ink} style={fadeUp(f, at(scene, 1, 0.3))}>
        fits 4 and 6
      </Text>
      <div style={{ position: 'absolute', left: 1000, top: 480, transform: `scale(${stamp}) rotate(-6deg)`, border: `10px solid ${C.green}`, color: C.green, borderRadius: 28, padding: '10px 40px', fontSize: 100, fontWeight: 900, opacity: stamp > 0 ? 1 : 0 }}>
        counts ONCE
      </div>
    </>
  );
};

const makePause = (seconds: number, lines: [string, string, string], showChoices: boolean): SceneComponent => ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1000} size={52} start={4} lines={lines} />
    {showChoices && <ChoiceRow x={100} y={560} start={() => 10} size={50} gap={14} />}
    <Countdown scene={scene} seconds={seconds} x={1500} y={480} tick={TICK} />
  </>
);

const Singles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 2, 0.55);
  const pulse = ease(f, t, 12) * (0.35 + 0.25 * Math.sin((f - t) / 5));
  return (
    <>
      <Venn names={['4', '5', '6']} draw={ease(f, 0, 25)} fill={[ease(f, at(scene, 1, 0.1), 20), ease(f, at(scene, 1, 0.4), 20), ease(f, at(scene, 1, 0.7), 20)]} regions={LENS(pulse)} />
      <Eq y={170} start={at(scene, 1, 0.1)} tex="600 \div 4 = 150" color={C.primary} />
      <Eq y={270} start={at(scene, 1, 0.4)} tex="600 \div 5 = 120" color={AMB} />
      <Eq y={370} start={at(scene, 1, 0.7)} tex="600 \div 6 = 100" color={C.violet} />
      <Eq y={510} start={at(scene, 2, 0.1)} tex="150 + 120 + 100 = 370" size={62} />
      <Note y={650} start={t} size={48} color={C.red}>Overlaps are counted more than once!</Note>
    </>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, 4, 22);
  const t0: Pt = [ANCH.ac[0], 150 + (ANCH.ac[1] - 150) * drop];
  const x2 = ease(f, at(scene, 0, 0.5), 10);
  const l1 = ease(f, at(scene, 2, 0.1), 10);
  const lens = (ins: number[], a: number, b: number): Reg => ({ ins, color: C.red, op: 0.3 * win(f, a, b) });
  return (
    <>
      <Venn
        names={['4', '5', '6']}
        fill={[1, 1, 1]}
        regions={[lens([0, 2], at(scene, 0, 0.5), at(scene, 3, 0.1)), lens([0, 1], at(scene, 3, 0.1), at(scene, 4, 0.1)), lens([1, 2], at(scene, 4, 0.1), at(scene, 5, 0.05))]}
        labels={[
          { at: 'ac', text: f < at(scene, 2, 0.7) ? '12' : '50', color: C.ink, op: 1, dx: t0[0] - ANCH.ac[0], dy: t0[1] - ANCH.ac[1] },
          { at: 'ab', text: f < at(scene, 5, 0.3) ? '20' : '30', color: C.ink, op: ease(f, at(scene, 3, 0.7), 10) },
          { at: 'bc', text: f < at(scene, 5, 0.65) ? '30' : '20', color: C.ink, op: ease(f, at(scene, 4, 0.7), 10) },
        ]}
      />
      {x2 > 0 && l1 < 1 && (
        <Chip x={130} y={620} start={at(scene, 0, 0.5)} color={C.red} size={44}>
          ×2
        </Chip>
      )}
      <Eq y={150} start={at(scene, 1, 0.45)} tex="4,\ 8,\ \boxed{12}" size={52} color={C.primary} />
      <Eq y={225} start={at(scene, 1, 0.7)} tex="6,\ \boxed{12}" size={52} color={C.violet} />
      <Note y={308} start={at(scene, 1, 0.85)} size={44} color={C.green}>they first meet at 12</Note>
      <Eq y={375} start={at(scene, 2, 0.45)} tex="600 \div 12 = 50" size={54} color={C.red} />
      <Chip x={PX + 580} y={378} start={at(scene, 2, 0.5)} color={C.red} size={38}>4 &amp; 6</Chip>
      <Eq y={455} start={at(scene, 3, 0.5)} tex="4 \times 5 = 20" size={54} />
      <Note x={PX + 400} y={470} w={480} start={at(scene, 3, 0.6)} size={38} color={C.muted}>no shared factor</Note>
      <Eq y={535} start={at(scene, 4, 0.5)} tex="5 \times 6 = 30" size={54} />
      <Eq y={640} start={at(scene, 5, 0.25)} tex="600 \div 20 = 30" size={54} color={C.red} />
      <Chip x={PX + 580} y={643} start={at(scene, 5, 0.3)} color={CIRC[1]} size={38}>4 &amp; 5</Chip>
      <Eq y={720} start={at(scene, 5, 0.6)} tex="600 \div 30 = 20" size={54} color={C.red} />
      <Chip x={PX + 580} y={723} start={at(scene, 5, 0.65)} color={CIRC[2]} size={38}>5 &amp; 6</Chip>
    </>
  );
};

const Subtract: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flash = ease(f, at(scene, 0, 0.2), 10) * (0.35 + 0.2 * Math.sin((f - at(scene, 0, 0.2)) / 5));
  const q = ease(f, at(scene, 1, 0.7), 10);
  return (
    <>
      <Venn
        names={['4', '5', '6']}
        fill={[1, 1, 1]}
        regions={LENS(flash)}
        labels={[
          { at: 'ac', text: '50', op: 1 },
          { at: 'ab', text: '30', op: 1 },
          { at: 'bc', text: '20', op: 1 },
        ]}
      />
      <Eq y={200} start={at(scene, 0, 0.25)} tex="50 + 30 + 20 = 100" size={62} color={C.red} />
      <Eq y={360} start={at(scene, 0, 0.6)} tex="370 - 100" size={62} />
      <Eq y={360} x={PX + 400} start={at(scene, 1, 0.12)} tex="= 270" size={62} />
      <Text x={PX + 700} y={345} w={140} size={110} weight={900} color={C.amber} style={{ opacity: q, transform: `scale(${0.6 + 0.4 * q})` }}>?</Text>
    </>
  );
};

const Addback: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grey = ease(f, at(scene, 1, 0.8), 14);
  const back = ease(f, at(scene, 2, 0.2), 14);
  const pulse = ease(f, at(scene, 0, 0.5), 10) * (1 - ease(f, at(scene, 1, 0.1), 10)) * (0.5 + 0.3 * Math.sin(f / 4));
  const bounce = pop(f, at(scene, 0, 0.55));
  const done = f >= at(scene, 4, 0.85);
  return (
    <>
      <Venn
        names={['4', '5', '6']}
        fill={[1, 1, 1]}
        regions={[
          { ins: [0, 1, 2], color: C.green, op: pulse },
          { ins: [0, 1, 2], color: '#fff', op: grey * (1 - back) },
          { ins: [0, 1, 2], color: C.green, op: back * 0.55 },
        ]}
        labels={[{ at: 'abc', text: '60', op: 1, size: 56 * (0.7 + 0.3 * bounce) }]}
      />
      <Note y={160} start={at(scene, 0, 0.55)}>60 is in all three circles</Note>
      <Eq y={250} start={at(scene, 1, 0.1)} tex="+3" color={C.green} size={56} />
      <Eq y={250} x={PX + 200} start={at(scene, 1, 0.5)} tex="-3" color={C.red} size={56} />
      <Eq y={250} x={PX + 420} start={at(scene, 1, 0.85)} tex="=\ 0" size={56} />
      <Note y={340} start={at(scene, 1, 0.8)} color={C.muted}>counted 0 times!</Note>
      <Eq y={430} start={at(scene, 2, 0.35)} tex="600 \div 60 = 10" />
      <Eq y={550} start={at(scene, 3, 0.1)} tex="270 + 10" size={64} />
      <Eq y={550} x={PX + 330} start={at(scene, 4, 0.45)} tex="= 280" size={64} color={C.green} />
      <ChoiceRow x={PX} y={730} start={() => at(scene, 4, 0.5)} size={40} gap={14} hi={done ? { 1: C.green } : {}} />
      <Answer x={1730} y={470} value="280" start={at(scene, 4, 0.85)} chime={CHIME} />
      <Confetti x={1730} y={470} start={at(scene, 4, 0.85)} seed={7} />
    </>
  );
};

const GX = 100;
const GY = 145;
const PITCH = 112;
const NEW5 = [5, 10, 15, 25, 35, 45, 50, 55];
const OLD5 = [20, 30, 40, 60];

const Blocks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ghost = ease(f, at(scene, 0, 0.45), 14) * (1 - ease(f, at(scene, 1, 0.05), 10));
  const lab = win(f, at(scene, 1, 0.3), at(scene, 2, 0));
  const panelOut = 1 - ease(f, at(scene, 5, 0.05), 10);
  const tip = ease(f, at(scene, 6, 0.3), 14);
  return (
    <>
      <Text x={1300} y={170} w={580} size={72} weight={900} color={C.violet} style={{ opacity: lab }}>1 to 60</Text>
      {range(60).map((i) => {
        const n = i + 1;
        const l4 = n % 4 === 0 && f >= at(scene, 2, 0.03 + 0.2 * (n / 60));
        const l6 = n % 6 === 0 && f >= at(scene, 2, 0.4 + 0.2 * (n / 60));
        const ni = NEW5.indexOf(n);
        const l5 = ni >= 0 && f >= at(scene, 3, 0.28 + ni * 0.085);
        const oi = OLD5.indexOf(n);
        const bt = at(scene, 4, 0.25 + oi * 0.17);
        const blink = oi >= 0 ? Math.max(0, Math.sin(((f - bt) / 18) * Math.PI)) * (f >= bt && f < bt + 18 ? 1 : 0) : 0;
        const bg = l4 && l6 ? `linear-gradient(90deg, ${C.primary} 0% 50%, ${C.violet} 50% 100%)` : l4 ? C.primary : l6 ? C.violet : l5 ? C.amber : C.card;
        const lit = l4 || l6 || l5;
        return (
          <div key={n} style={{ position: 'absolute', left: GX + (i % 10) * PITCH, top: GY + Math.floor(i / 10) * PITCH, width: 100, height: 100, borderRadius: 18, background: bg, color: lit ? '#fff' : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: blink > 0 ? `0 0 0 ${6 * blink}px ${C.red}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.14 * blink})`, opacity: ease(f, 2 + (i % 10) * 1.5, 10) }}>
            {n}
          </div>
        );
      })}
      <div style={{ opacity: ghost }}>
        <div style={{ position: 'absolute', left: 1480, top: 170, width: 340, height: 204, borderRadius: 18, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 4, padding: 10 }}>
          {range(60).map((i) => <div key={i} style={{ background: C.line, borderRadius: 4 }} />)}
        </div>
        <Text x={1650} y={390} w={340} size={44} weight={800} color={C.muted} align="center">61 to 120</Text>
        <Text x={1300} y={480} w={580} size={48} weight={800} style={fadeUp(f, at(scene, 0, 0.6))}>60 is a multiple<br />of 4, 5 and 6</Text>
        <div style={{ position: 'absolute', left: 1240, top: 268, width: 210, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ position: 'absolute', left: 1436, top: 252, width: 0, height: 0, borderTop: '20px solid transparent', borderBottom: '20px solid transparent', borderLeft: `30px solid ${C.ink}` }} />
        <Pill x={1265} y={180} color={C.violet}>+ 60</Pill>
      </div>
      <div style={{ opacity: panelOut }}>
        <Chip x={1300} y={150} start={at(scene, 2, 0.1)} color={C.primary} size={40}>15 multiples of 4</Chip>
        <Chip x={1300} y={235} start={at(scene, 2, 0.4)} color={C.violet} size={40}>10 multiples of 6</Chip>
        <Note x={1300} y={320} w={580} start={at(scene, 2, 0.62)} size={44}>5 are on both lists</Note>
        <Eq x={1300} y={400} start={at(scene, 2, 0.8)} tex="15 + 10 - 5 = 20" size={56} />
        <Chip x={1300} y={510} start={at(scene, 3, 0.9)} color={C.amber} size={44}>+ 8 new</Chip>
        <Note x={1300} y={610} w={580} start={at(scene, 4, 0.2)} size={44} color={C.muted}>20, 30, 40, 60: already lit</Note>
      </div>
      <Eq x={1300} y={190} start={at(scene, 5, 0.3)} tex="20 + 8 = 28" size={60} />
      <Eq x={1300} y={310} start={at(scene, 5, 0.6)} tex="28 \times 10 = 280" size={60} color={C.green} />
      <Note x={1300} y={430} w={580} start={at(scene, 5, 0.5)} size={44} color={C.muted}>600 = 10 blocks of 60</Note>
      <div style={{ position: 'absolute', left: 1300, top: 530, width: 570, background: C.card, border: `6px solid ${C.green}`, borderRadius: 28, padding: '22px 30px', fontSize: 44, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: tip, transform: `translateY(${(1 - tip) * 24}px)` }}>
        Tip: blocks work when the range is a whole number of blocks
      </div>
    </>
  );
};

const Trap: React.FC<{ y: number; start: number; letter: string; tex: string; why: string }> = ({ y, start, letter, tex, why }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 1740, height: 130, background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 30, padding: '0 30px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start) }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 18, padding: '4px 20px', fontSize: 60, fontWeight: 900, width: 240, textAlign: 'center' }}>{letter}</div>
      <div style={{ width: 720 }}><Tex tex={tex} size={52} /></div>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.red, whiteSpace: 'normal', lineHeight: 1.15, flex: 1 }}>{why}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi: Record<number, string> = {};
  [[4, 0], [0, 1], [2, 2], [3, 3]].forEach(([c, l]) => { if (f >= at(scene, l, 0.15)) hi[c] = C.red; });
  return (
    <>
      <Trap y={130} start={at(scene, 0, 0.15)} letter="E 370" tex="150 + 120 + 100 = 370" why="overlaps never taken away" />
      <Trap y={272} start={at(scene, 1, 0.15)} letter="A 270" tex="370 - 100 = 270" why="multiples of 60 never added back" />
      <Trap y={414} start={at(scene, 2, 0.15)} letter="C 300" tex="370 - 50 - 30 + 10 = 300" why="overlap of 5 and 6 never taken away" />
      <Trap y={556} start={at(scene, 3, 0.15)} letter="D 310" tex="370 - 50 - 20 + 10 = 310" why="overlap of 4 and 5 never taken away: they meet at 20" />
      <ChoiceRow x={150} y={740} start={() => 8} size={50} gap={26} hi={hi} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cs = [{ x: 860, y: 640, t: '3' }, { x: 1030, y: 640, t: '4' }, { x: 945, y: 760, t: '10' }];
  return (
    <>
      <Pill x={110} y={130} color={C.violet} style={fadeUp(f, 4)}>Your turn!</Pill>
      <QCard x={110} y={260} w={1700} size={64} start={at(scene, 0, 0.5)} marks={[at(scene, 0, 0.3), at(scene, 1, 0.3)]} lines={Q2} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, ...fadeUp(f, at(scene, 1, 0.5)) }}>
        {cs.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={110} fill={CIRC[i]} opacity={0.3} stroke={CIRC[i]} strokeWidth={6} />)}
        {cs.map((c, i) => <text key={i} x={c.x + (i === 0 ? -50 : i === 1 ? 50 : 0)} y={c.y + (i === 2 ? 50 : -15) + 22} textAnchor="middle" fontSize={64} fontWeight={900} fill={CIRC[i]}>{c.t}</text>)}
      </svg>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, at(scene, 1, 0.02), 10);
  const t = at(scene, 4, 0.8);
  const sw = (a: number) => f >= a;
  // whole-lens counts include the centre, so they leave when the centre is filled
  const pairOp = win(f, at(scene, 1, 0.05), at(scene, 2, 0.3));
  return (
    <>
      <Venn
        names={['3', '4', '10']}
        fill={[1, 1, 1]}
        labels={[
          { at: 'ab', text: sw(at(scene, 1, 0.45)) ? '15' : '12', op: pairOp },
          { at: 'bc', text: sw(at(scene, 1, 0.65)) ? '9' : '20', op: pairOp, size: 48 },
          { at: 'ac', text: sw(at(scene, 1, 0.85)) ? '6' : '30', op: pairOp },
          { at: 'abc', text: sw(at(scene, 2, 0.7)) ? '3' : '60', op: ease(f, at(scene, 2, 0.3), 10) },
        ]}
      />
      <Eq y={170} start={at(scene, 0, 0.3)} tex="180 \div 3 = 60" color={C.primary} opacity={out} size={54} />
      <Eq y={250} start={at(scene, 0, 0.5)} tex="180 \div 4 = 45" color={AMB} opacity={out} size={54} />
      <Eq y={330} start={at(scene, 0, 0.7)} tex="180 \div 10 = 18" color={C.violet} opacity={out} size={54} />
      <Eq y={420} start={at(scene, 0, 0.85)} tex="60 + 45 + 18 = 123" opacity={out} size={58} />
      <Eq y={170} start={at(scene, 1, 0.45)} tex="180 \div 12 = 15" size={54} />
      <Eq y={250} start={at(scene, 1, 0.65)} tex="180 \div 20 = 9" size={54} />
      <Eq y={330} start={at(scene, 1, 0.85)} tex="180 \div 30 = 6" size={54} />
      <Eq y={420} start={at(scene, 1, 0.92)} tex="15 + 9 + 6 = 30" size={58} color={C.red} />
      <Eq y={510} start={at(scene, 2, 0.75)} tex="180 \div 60 = 3" size={58} color={C.green} />
      <Eq y={610} start={at(scene, 3, 0.1)} tex="123 - 30 + 3" size={62} />
      <Eq y={700} start={at(scene, 4, 0.5)} tex="= 96" size={62} color={C.green} />
      <Answer x={1650} y={700} value="96" start={t} chime={CHIME} />
      <Confetti x={1650} y={700} start={t} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rules: [string, string, string, number][] = [
    ['+', 'add the three counts', C.green, at(scene, 0, 0.3)],
    ['−', 'take away each pair', C.red, at(scene, 0, 0.62)],
    ['+', 'add back all three', C.green, at(scene, 1, 0.2)],
  ];
  const mk = (t: string, op: number) => ({ text: t, color: t === '−' ? C.red : C.green, op, size: 80 });
  const e1 = ease(f, at(scene, 0, 0.3), 10);
  const e2 = ease(f, at(scene, 0, 0.62), 10);
  const e3 = ease(f, at(scene, 1, 0.2), 10);
  return (
    <>
      <Venn
        names={['4', '5', '6']}
        fill={[1, 1, 1]}
        labels={[
          { at: 'a', ...mk('+', e1) }, { at: 'b', ...mk('+', e1) }, { at: 'c', ...mk('+', e1) },
          { at: 'ab', ...mk('−', e2) }, { at: 'ac', ...mk('−', e2) }, { at: 'bc', ...mk('−', e2) },
          { at: 'abc', ...mk('+', e3) },
        ]}
      />
      {rules.map(([s, t, col, st], i) => (
        <div key={i} style={{ position: 'absolute', left: PX, top: 200 + i * 160, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', ...fadeUp(f, st) }}>
          <div style={{ width: 100, height: 100, borderRadius: '50%', background: col, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{s}</div>
          <div style={{ fontSize: 58, fontWeight: 900 }}>{t}</div>
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.4)} text="Happy counting!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.5)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, Q1, true),
  singles: Singles,
  pairs: Pairs,
  subtract: Subtract,
  addback: Addback,
  blocks: Blocks,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, Q2, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-24-four-five-six-to-600-thumb`): three equal circles 4, 5, 6 with a "?" in the middle, no counts.
export const Thumb: React.FC = () => {
  const cs = [{ x: 235, y: 225, t: '×4' }, { x: 445, y: 225, t: '×5' }, { x: 340, y: 405, t: '×6' }];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['One Is', <span style={{ color: C.red }}>Enough</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        {cs.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={170} fill={CIRC[i]} opacity={0.3} stroke={CIRC[i]} strokeWidth={8} />)}
        {cs.map((c, i) => (
          <text key={i} x={c.x + (i === 0 ? -50 : i === 1 ? 50 : 0)} y={c.y + (i === 2 ? 70 : -20) + 36} textAnchor="middle" fontSize={110} fontWeight={900} fill={CIRC[i]}>{c.t}</text>
        ))}
        <text x={340} y={320} textAnchor="middle" fontSize={130} fontWeight={900} fill={C.ink}>?</text>
        <text x={340} y={632} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>multiples from 1 to 600</text>
      </svg>
    </ThumbFrame>
  );
};
