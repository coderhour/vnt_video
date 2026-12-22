import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-red-cards-stop-rule';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = '#c62828';
const BLK = '#333333';
const GREEN_T = '#119c47';
const VIO_T = '#5b3fe0';
const AMB_T = '#c27a00';
const GREY = '#b5bac6';

// ---------- cards ----------
type Face = 'R' | 'B' | 'D';

const Suit: React.FC<{ f: 'R' | 'B'; size: number }> = ({ f, size }) =>
  f === 'R' ? (
    <svg width={size} height={size * 0.9} viewBox="0 0 100 90">
      <path d="M50 90 C10 60 0 35 0 22 C0 8 12 0 25 0 C37 0 46 7 50 16 C54 7 63 0 75 0 C88 0 100 8 100 22 C100 35 90 60 50 90Z" fill={RED} />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M50 0 C90 30 100 55 100 68 C100 82 88 90 75 90 C63 90 54 83 50 74 C52 85 56 95 66 100 L34 100 C44 95 48 85 50 74 C46 83 37 90 25 90 C12 90 0 82 0 68 C0 55 10 30 50 0Z" fill={BLK} />
    </svg>
  );

const FaceView: React.FC<{ f: Face; w: number; h: number }> = ({ f, w, h }) => {
  const r = w * 0.107;
  if (f === 'D') {
    const p = w * 0.05;
    return (
      <div
        style={{
          width: w, height: h, borderRadius: r, boxSizing: 'border-box', border: `${Math.max(2, w * 0.04)}px solid #fff`,
          background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), ${C.violet}`,
          boxShadow: '0 0 0 2px #5a43d6, 0 4px 12px rgba(30,40,80,0.18)',
        }}
      />
    );
  }
  return (
    <div style={{ position: 'relative', width: w, height: h, borderRadius: r, boxSizing: 'border-box', background: '#fff', border: `${Math.max(2, w * 0.016)}px solid #333`, boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', lineHeight: 0 }}>
        <Suit f={f} size={w * 0.52} />
      </div>
      {w >= 100 && (
        <div style={{ position: 'absolute', left: w * 0.09, top: h * 0.06, lineHeight: 0 }}>
          <Suit f={f} size={w * 0.17} />
        </div>
      )}
    </div>
  );
};

type CS = { face: Face; pre?: Face; flipAt?: number; liftAt?: number; dropAt?: number; show?: number; dim?: number; glow?: string };
const Card: React.FC<CS & { x: number; y: number; w?: number; h?: number }> = ({ x, y, w = 150, h = 210, face, pre, flipAt, liftAt, dropAt, show, dim, glow }) => {
  const f = useCurrentFrame();
  const p = flipAt === undefined ? 1 : ease(f, flipAt, 12);
  const sx = flipAt === undefined ? 1 : Math.abs(1 - 2 * p);
  const shown = flipAt === undefined || p >= 0.5 ? face : pre ?? face;
  const l = liftAt === undefined ? 0 : ease(f, liftAt, 10) * (1 - (dropAt === undefined ? 0 : ease(f, dropAt, 10)));
  const o = (show === undefined ? 1 : ease(f, show, 10)) * (dim === undefined ? 1 : dim);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, transform: `translateY(${-l * 34}px) rotate(${l * 7}deg) scaleX(${sx})`, filter: glow ? `drop-shadow(0 0 14px ${glow})` : undefined }}>
      <FaceView f={shown} w={w} h={h} />
    </div>
  );
};

const CardRow: React.FC<{ cards: CS[]; x: number; y: number; w?: number; h?: number; gap?: number }> = ({ cards, x, y, w = 150, h = 210, gap = 30 }) => (
  <>
    {cards.map((c, i) => (
      <Card key={i} x={x + i * (w + gap)} y={y} w={w} h={h} {...c} />
    ))}
  </>
);
const downs = (n: number): CS[] => range(n).map(() => ({ face: 'D' as Face }));
const F2 = (s: string): Face[] => s.split('').map((c) => c as Face);

/** A row of mini cards from a string like "BRR" (B = black spade, R = red heart, D = face down). `dimFrom`: cards from that index on are greyed. */
const Mini: React.FC<{ s: string; x?: number; y?: number; w?: number; h?: number; gap?: number; dimFrom?: number; dimAmt?: number; start?: (i: number) => number }> = ({ s, x, y, w = 44, h = 60, gap = 8, dimFrom, dimAmt = 0.2, start }) => {
  const n = s.length;
  const abs = x !== undefined;
  return (
    <div style={{ position: abs ? 'absolute' : 'relative', display: abs ? 'block' : 'inline-block', left: x, top: y, width: n * (w + gap) - gap, height: h, verticalAlign: 'middle', flexShrink: 0 }}>
      {F2(s).map((c, i) => (
        <Card key={i} x={i * (w + gap)} y={0} w={w} h={h} face={c} show={start ? start(i) : undefined} dim={dimFrom !== undefined && i >= dimFrom ? dimAmt : undefined} />
      ))}
    </div>
  );
};

// ---------- small UI pieces ----------
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, at: a, size = 38, color = C.muted, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12) }}>{children}</Text>;
};
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, bg = C.violet, color = '#fff', border, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: h ? 28 : 999, padding: h ? 0 : '6px 0', fontSize: 40, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h: number; at: number; border?: string; bg?: string; dim?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, border = C.line, bg = C.card, dim = 1, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: bg, border: `6px solid ${border}`, borderRadius: 24, boxSizing: 'border-box', opacity: dim, transform: `scale(${Math.min(1.05, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
/** Octagon STOP stamp, green. */
const Stop: React.FC<{ x: number; y: number; at: number; scale?: number }> = ({ x, y, at: a, scale = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, s) * scale})`, transformOrigin: 'left center' }}>
      <div style={{ background: C.green, color: '#fff', fontSize: 52, fontWeight: 900, lineHeight: '72px', padding: '4px 48px', clipPath: 'polygon(22% 0, 78% 0, 100% 22%, 100% 78%, 78% 100%, 22% 100%, 0 78%, 0 22%)' }}>STOP</div>
    </div>
  );
};
const Pin: React.FC<{ from?: number }> = ({ from = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 112, opacity: ease(f, from, 12), background: C.violetSoft, border: `4px solid ${C.violet}`, borderRadius: 999, padding: '4px 26px', fontSize: 34, fontWeight: 900, color: VIO_T, whiteSpace: 'nowrap' }}>
      Not ahead → keep going
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Arrow: React.FC<{ d: string; head: [number, number, number]; at: number; color?: string; w?: number }> = ({ d, head, at: a, color = C.ink, w = 8 }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12);
  const [hx, hy, ang] = head;
  return (
    <Stage>
      <g opacity={o}>
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />
        <polygon points="0,0 -30,-15 -30,15" fill={color} transform={`translate(${hx} ${hy}) rotate(${ang})`} />
      </g>
    </Stage>
  );
};

const CHOICES = ['\\dfrac{57}{100}', '\\dfrac34', '\\dfrac{311}{400}', '\\dfrac{157}{200}', '\\dfrac45'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 10, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={46} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X0 = 435;
  const faces: Face[] = ['B', 'R', 'R'];
  const cards: CS[] = [
    ...faces.map((c, i) => ({ face: 'D' as Face, pre: c, flipAt: L(1, 0.08 + i * 0.12) })),
    { face: 'D', liftAt: L(0, 0.45), dropAt: L(1, 0.02) },
    { face: 'D' },
    { face: 'D' },
  ];
  const out = 1 - ease(f, L(1, 0.05), 10);
  const tr = ease(f, L(0, 0.82), 6);
  return (
    <>
      <CardRow cards={cards} x={X0} y={200} />
      <div style={{ position: 'absolute', left: 690 - 100, top: 440, width: 200, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.violet, color: '#fff', borderRadius: 40, opacity: out }}>
        <Tex tex="\dfrac23" size={56} />
      </div>
      <div style={{ opacity: out }}><LB x={690 - 200} y={615} at={6} w={400} align="center" size={34}>red turned / cards turned</LB></div>
      <div style={{ opacity: out }}>
        <Arrow d="M 810 520 Q 960 580 1040 462" head={[1046, 456, -115]} at={L(0, 0.35)} color={AMB_T} />
        <LB x={1120} y={480} at={L(0, 0.4)} color={AMB_T} size={44} w={500}>turn another?</LB>
      </div>
      {tr > 0 && (
        <div style={{ position: 'absolute', left: 960 - 200, top: 650, width: 400, textAlign: 'center', opacity: tr * out, transform: `rotate(-6deg) scale(${1 + 1.1 * (1 - tr)})`, border: `10px solid ${C.red}`, borderRadius: 24, color: C.red, fontSize: 112, fontWeight: 900, lineHeight: '130px', background: 'rgba(255,255,255,0.9)' }}>TRAP</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const seq: Face[] = F2('RBBRBR');
  const cards: CS[] = seq.map((c, i) => ({ face: c, pre: 'D', flipAt: L(2, 0.08 + i * 0.13) }));
  const P: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => <div style={fadeUp(f, a)}>{children}</div>;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1000, height: 560, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '28px 40px', display: 'flex', flexDirection: 'column', gap: 24, fontSize: 44, fontWeight: 700, lineHeight: 1.3, opacity: ease(f, 0, 10) }}>
        <P at={4}>Three red cards and three black cards are shuffled and turned over one at a time.</P>
        <P at={9}>You may stop after any card, and you must stop after the sixth.</P>
        <P at={14}>Your score is the fraction of turned cards that are <span style={{ color: RED, fontWeight: 900 }}>red</span>.</P>
        <P at={19}>If you play your best, what is your <Mark on={L(4, 0.5)}>expected score</Mark>?</P>
      </div>
      <CardRow cards={cards} x={1100} y={150} w={110} h={155} gap={20} />
      <Box x={1100} y={370} w={760} h={190} at={L(3, 0.05)} border={C.violet}>
        <Tex tex="\text{score}=\dfrac{\text{red turned}}{\text{cards turned}}" size={50} />
      </Box>
      <ChoiceRow x={90} y={715} start={(i) => L(5, 0.05 + i * 0.12)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const games = ['RBBRBR', 'BRRBBR', 'BBRRBR'];
  return (
    <>
      {games.map((g, i) => (
        <div key={i} style={{ position: 'absolute', left: 100 + i * 50, top: 170 + i * 120, width: 520, height: 140, background: C.card, borderRadius: 24, border: `5px solid ${C.line}`, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', opacity: 0.55 * ease(f, L(0, 0.05 + i * 0.1), 12), transform: `translateY(${(1 - ease(f, L(0, 0.05 + i * 0.1), 12)) * 24}px)` }}>
          <div style={{ position: 'absolute', left: 20, top: 6, fontSize: 30, fontWeight: 900, color: C.muted }}>game {i + 1}</div>
          <Mini s={g} x={20} y={56} w={56} h={76} gap={14} />
        </div>
      ))}
      <LB x={100} y={560} at={L(0, 0.55)} color={C.violet} size={46} w={800} weight={900}>average over many games</LB>
      <LB x={100} y={625} at={L(0, 0.65)} color={C.ink} size={46} w={800} weight={900}>= expected score</LB>
      <div style={{ position: 'absolute', left: 1020, top: 170, width: 740, ...fadeUp(f, L(1, 0.05)) }}>
        <div style={{ textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 14 }}>after each card</div>
        <div style={{ margin: '0 auto', width: 380, height: 130, background: C.card, border: `6px solid ${GREY}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>your score</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 40, marginTop: 40 }}>
          <div style={{ ...fadeUp(f, L(1, 0.3)), background: C.green, color: '#fff', fontSize: 54, fontWeight: 900, borderRadius: 24, padding: '18px 34px' }}>KEEP score</div>
          <div style={{ ...fadeUp(f, L(1, 0.55)), background: C.violet, color: '#fff', fontSize: 54, fontWeight: 900, borderRadius: 24, padding: '18px 34px' }}>TURN another</div>
        </div>
      </div>
    </>
  );
};

const makePause = (prompt: string[], n: number, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 80} w={1000} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      <CardRow cards={downs(n)} x={120} y={440} w={110} h={155} gap={20} />
      {choices && <ChoiceRow x={90} y={715} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

const RuleBehind: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const seq = F2('BRBRRB');
  const cards: CS[] = seq.map((c, i) => ({ face: c, pre: 'D', flipAt: L(0, 0.12 + i * 0.09) }));
  const top = 1 - ease(f, L(1, 0.0), 10);
  return (
    <>
      <div style={{ opacity: top }}>
        <CardRow cards={cards} x={435} y={190} />
        <TX x={680} y={425} at={L(0, 0.62)} tex="\dfrac36=\dfrac12" size={110} />
        <LB x={660} y={745} at={L(0, 0.66)} size={36} w={600}>red turned / cards turned</LB>
      </div>
      <LB x={100} y={215} at={L(1, 0.05)} color={C.ink} size={44} w={900}>red is NOT ahead</LB>
      <div style={{ position: 'absolute', left: 100, top: 290, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, L(1, 0.15)) }}>
        <Mini s="BRB" w={70} h={96} gap={12} start={(i) => L(1, 0.15 + i * 0.06)} />
        <Tex tex="\dfrac13" size={64} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 490, display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, L(1, 0.4)) }}>
        <Mini s="BR" w={70} h={96} gap={12} />
        <Tex tex="\dfrac12" size={64} />
        <span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>a tie</span>
      </div>
      <Chip x={720} y={393} w={360} h={175} at={L(1, 0.7)}>
        <Tex tex="\text{now }\le\dfrac12" size={58} />
      </Chip>
      <Box x={1300} y={393} w={430} h={175} at={L(2, 0.05)} border={GREEN_T}>
        <Tex tex="\text{end}=\dfrac12" size={60} />
      </Box>
      <Arrow d="M 1090 480 L 1280 480" head={[1290, 480, 0]} at={L(2, 0.1)} color={GREEN_T} w={10} />
      <LB x={1010} y={350} at={L(2, 0.25)} color={GREEN_T} size={42} w={460} align="center">going on never hurts</LB>
      <Pin from={L(2, 0.5)} />
    </>
  );
};

const PosRow: React.FC<{ x: number; y: number; s: string; tex: string; at: number; stop?: number }> = ({ x, y, s, tex, at: a, stop }) => {
  const f = useCurrentFrame();
  const w = s.length * 62;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, a, 12) }}>
        <Mini s={s} w={52} h={72} gap={10} />
        <Tex tex={tex} size={56} />
      </div>
      {stop !== undefined && <Stop x={x + w + 190} y={y} at={stop} scale={0.8} />}
    </>
  );
};
const RuleAhead: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Pin />
      <LB x={100} y={190} at={L(0, 0.05)} size={40}>red leads right away</LB>
      <PosRow x={100} y={250} s="R" tex="\dfrac11" at={L(0, 0.2)} stop={L(0, 0.55)} />
      <PosRow x={100} y={395} s="RR" tex="\dfrac22" at={L(0, 0.45)} stop={L(0, 0.85)} />
      <LB x={980} y={190} at={L(1, 0.05)} size={40}>all three reds are out</LB>
      <PosRow x={980} y={250} s="RRR" tex="\dfrac33" at={L(1, 0.1)} stop={L(1, 0.6)} />
      <PosRow x={980} y={395} s="RRRB" tex="\dfrac34" at={L(1, 0.2)} stop={L(1, 0.7)} />
      <PosRow x={980} y={540} s="RRRBB" tex="\dfrac35" at={L(1, 0.3)} stop={L(1, 0.8)} />
      <div style={{ position: 'absolute', left: 980, top: 700, display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, L(1, 0.45)) }}>
        only <Mini s="B" w={36} h={50} gap={6} /> left in the deck
      </div>
      <PosRow x={100} y={600} s="BRR" tex="\dfrac23" at={L(2, 0.1)} />
      <Chip x={470} y={620} w={80} h={80} at={L(2, 0.3)} bg={C.amber} style={{ fontSize: 56, borderRadius: 40 }}>?</Chip>
      <Chip x={600} y={580} w={380} h={160} at={L(2, 0.55)} bg={C.violetSoft} color={VIO_T} border={C.violet}>
        <Tex tex="\text{stop}=\dfrac23" size={52} />
      </Chip>
    </>
  );
};

// ---- rule-check tree ----
const Line: React.FC<{ a: [number, number]; b: [number, number]; at: number; color?: string }> = ({ a, b, at: t, color = '#a9afbd' }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 14);
  return (
    <Stage>
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={6} strokeLinecap="round" />
    </Stage>
  );
};
const EdgeLabel: React.FC<{ cx: number; cy: number; c: Face; tex: string; at: number; w?: number }> = ({ cx, cy, c, tex, at: a, w = 190 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - 55, width: w, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, background: C.bg, borderRadius: 14, ...fadeUp(f, a, 10) }}>
      <Mini s={c} w={36} h={50} gap={0} />
      <Tex tex={tex} size={46} />
    </div>
  );
};
const RuleCheck: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const ban = L(9, 0.1);
  const tree = 1 - 0.88 * ease(f, ban, 10);
  return (
    <>
      <Pin />
      <div style={{ opacity: tree }}>
        <Box x={30} y={290} w={340} h={230} at={0} border={C.violet} style={{ flexDirection: 'column', gap: 4, justifyContent: 'center' }}>
          <div style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>2 red, 1 black</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Mini s="BRR" />
            <Tex tex="\dfrac23" size={48} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 800, color: C.muted }}>
            deck left <Mini s="RBB" w={36} h={50} gap={6} />
          </div>
        </Box>
        {/* branch 1 */}
        <Line a={[370, 405]} b={[560, 255]} at={L(0, 0.5)} />
        <EdgeLabel cx={440} cy={280} c="R" tex="\dfrac13" at={L(0, 0.55)} />
        <Box x={560} y={170} w={280} h={170} at={L(1, 0.2)} border={C.green}>
          <Tex tex="\dfrac34" size={56} />
          <span style={{ fontSize: 36, fontWeight: 900, color: GREEN_T }}>stop</span>
        </Box>
        {/* branch 2 */}
        <Line a={[370, 405]} b={[560, 525]} at={L(2, 0.1)} />
        <EdgeLabel cx={445} cy={555} c="B" tex="\dfrac23" at={L(2, 0.15)} />
        <Box x={560} y={425} w={290} h={205} at={L(2, 0.5)} border={C.amber} style={{ flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 36, fontWeight: 900 }}>tie <Tex tex="\dfrac24" size={50} /></div>
          <div style={{ fontSize: 30, fontWeight: 800, color: AMB_T }}>keep going</div>
        </Box>
        <Line a={[850, 525]} b={[1000, 395]} at={L(3, 0.1)} />
        <EdgeLabel cx={905} cy={430} c="R" tex="\dfrac12" at={L(3, 0.15)} w={170} />
        <Box x={1000} y={310} w={250} h={170} at={L(3, 0.5)} border={C.green}>
          <Tex tex="\dfrac35" size={52} />
          <span style={{ fontSize: 32, fontWeight: 900, color: GREEN_T }}>stop</span>
        </Box>
        <Line a={[850, 525]} b={[1000, 590]} at={L(4, 0.05)} />
        <EdgeLabel cx={905} cy={625} c="B" tex="\dfrac12" at={L(4, 0.1)} w={170} />
        <Box x={1000} y={500} w={250} h={195} at={L(4, 0.35)} border={GREY} style={{ flexDirection: 'column', gap: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 800, color: C.muted }}>last card <Mini s="R" w={30} h={42} gap={0} /></div>
          <Tex tex="\dfrac36=\dfrac12" size={46} />
        </Box>
        {/* right panel */}
        <LB x={1300} y={100} at={L(5, 0.05)} size={34}>tie node</LB>
        <TX x={1300} y={150} at={L(5, 0.2)} tex="\dfrac12\cdot\dfrac35+\dfrac12\cdot\dfrac12" size={44} />
        <TX x={1300} y={265} at={L(5, 0.6)} tex="=\dfrac{11}{20}" size={48} />
        <LB x={1300} y={395} at={L(6, 0.05)} size={34}>turn another</LB>
        <TX x={1300} y={460} at={L(6, 0.2)} tex="\dfrac13\cdot\dfrac34+\dfrac23\cdot\dfrac{11}{20}" size={44} />
        <TX x={1300} y={585} at={L(7, 0.1)} tex="=\dfrac{15}{60}+\dfrac{22}{60}=\dfrac{37}{60}" size={44} />
        {/* verdict */}
        <Chip x={150} y={712} w={640} h={132} at={L(8, 0.35)} bg="#fff" color={GREEN_T} border={C.green}>
          <Tex tex="\text{stop }\dfrac23=\dfrac{40}{60}" size={40} />
        </Chip>
        <div style={{ position: 'absolute', left: 830, top: 730, fontSize: 80, fontWeight: 900, color: C.ink, ...fadeUp(f, L(8, 0.5)) }}>&gt;</div>
        <Chip x={930} y={712} w={540} h={132} at={L(8, 0.6)} bg="#fff" color={C.ink} border={C.violet}>
          <Tex tex="\text{go on }\dfrac{37}{60}" size={40} />
        </Chip>
        <Stop x={1500} y={745} at={L(8, 0.8)} scale={0.75} />
      </div>
      {f >= ban && (
        <div style={{ position: 'absolute', left: 190, top: 330, width: 1540, height: 230, borderRadius: 40, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, textAlign: 'center', boxShadow: '0 24px 60px rgba(123,97,255,0.4)', transform: `scale(${Math.min(1.06, pop(f, ban))})` }}>
          Stop the first moment red is ahead.
        </div>
      )}
    </>
  );
};

// ---- sol1 ----
const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const hearts = [0, 3, 4];
  const early = 1 - ease(f, L(2, 0.0), 12);
  const col = (x: number, at0: number, head: string, color: string, rows: string[], dimFrom: number | undefined, note: string) => (
    <>
      <TX x={x} y={215} at={at0} tex={head} size={44} color={color} />
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: x, top: 330 + i * 82, ...fadeUp(f, at0 + 6 + i * 6, 12) }}>
          <Mini s={r} dimFrom={dimFrom} />
        </div>
      ))}
      <LB x={x} y={330 + rows.length * 82 + 14} at={at0 + 30} size={36} color={color}>{note}</LB>
    </>
  );
  return (
    <>
      <div style={{ opacity: early }}>
        {range(6).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 100 + i * 160, top: 280, width: 130, height: 182, borderRadius: 14, border: `5px dashed ${GREY}`, boxSizing: 'border-box', ...fadeUp(f, L(0, 0.35)) }} />
        ))}
        {hearts.map((p, k) => (
          <Card key={p} x={100 + p * 160} y={280} w={130} h={182} face="R" show={L(0, 0.5 + k * 0.1)} />
        ))}
        <LB x={100} y={490} at={L(0, 0.6)} size={40} w={900}>pick 3 of the 6 slots for the reds</LB>
        <TX x={1130} y={270} at={L(0, 0.5)} tex="\dbinom63=20" size={90} />
        <Chip x={1130} y={520} w={560} h={140} at={L(1, 0.55)} bg={C.violetSoft} color={VIO_T} border={C.violet}>
          <span style={{ fontSize: 38 }}>each order: </span>
          <Tex tex="\dfrac1{20}" size={42} />
        </Chip>
      </div>
      {/* red-first stack */}
      <LB x={60} y={215} at={L(2, 0.1)} size={44} color={RED}>red first</LB>
      {[2, 1, 0].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 60 + k * 18, top: 330 + k * 22, background: C.bg, padding: 4, borderRadius: 10, ...fadeUp(f, L(2, 0.15 + (2 - k) * 0.1), 12) }}>
          <Mini s="RDDDDD" dimFrom={1} dimAmt={0.45} />
        </div>
      ))}
      <LB x={60} y={480} at={L(2, 0.5)} size={64} color={RED} weight={900}>×10</LB>
      <TX x={60} y={560} at={L(2, 0.65)} tex="\text{stop, score }1" size={46} />
      {col(470, L(3, 0.02), '\\text{stop at }\\dfrac23', VIO_T, ['BRRBBR', 'BRRBRB', 'BRRRBB'], 3, '3 games')}
      {col(900, L(4, 0.02), '\\text{stop at }\\dfrac35', AMB_T, ['BBRRRB', 'BRBRRB'], 5, '2 games')}
      {col(1330, L(5, 0.02), '\\text{all six: }\\dfrac12', GREEN_T, ['BBBRRR', 'BBRBRR', 'BBRRBR', 'BRBBRR', 'BRBRBR'], undefined, '5 games')}
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TX x={60} y={130} at={L(0, 0.15)} tex="3\times\dfrac23=2" size={46} color={VIO_T} />
      <TX x={60} y={265} at={L(0, 0.6)} tex="2\times\dfrac35=\dfrac65" size={46} color={AMB_T} />
      <TX x={60} y={400} at={L(1, 0.1)} tex="5\times\dfrac12=\dfrac52" size={46} color={GREEN_T} />
      <TX x={450} y={130} at={L(1, 0.4)} tex="2+\dfrac65+\dfrac52" size={46} />
      <TX x={450} y={265} at={L(1, 0.58)} tex="=\dfrac{20}{10}+\dfrac{12}{10}+\dfrac{25}{10}" size={46} />
      <TX x={450} y={400} at={L(1, 0.8)} tex="=\dfrac{57}{10}" size={50} />
      <LB x={1010} y={115} at={L(2, 0.05)} size={34}>share it over the 10 black starts</LB>
      <TX x={1010} y={162} at={L(2, 0.25)} tex="\dfrac{57}{10}\div10=\dfrac{57}{100}" size={46} />
      <LB x={1010} y={292} at={L(3, 0.05)} size={34}>red start 1, black start 57/100: average</LB>
      <TX x={1010} y={338} at={L(3, 0.2)} tex="\dfrac{1+\dfrac{57}{100}}{2}" size={46} />
      <TX x={1010} y={538} at={L(3, 0.55)} tex="=\dfrac{100}{200}+\dfrac{57}{200}" size={46} />
      {f >= L(4, 0.5) && (
        <div style={{ position: 'absolute', left: 1010, top: 685, width: 800, height: 155, borderRadius: 36, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.08, pop(f, L(4, 0.5)))})` }}>
          <div style={{ width: 110, height: 110, borderRadius: '50%', background: '#fff', color: GREEN_T, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D</div>
          <Tex tex="\dfrac{157}{200}" size={46} />
        </div>
      )}
      <Confetti x={1840} y={680} start={L(4, 1)} seed={7} />
      <Chime at={L(4, 1)} />
    </>
  );
};

// ---- sol2 ----
const PathStep: React.FC<{ x: number; y: number; c: Face; tex: string; at: number; times?: boolean }> = ({ x, y, c, tex, at: a, times }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', ...fadeUp(f, a, 10) }}>
      {times && <span style={{ position: 'absolute', left: -38, fontSize: 40, fontWeight: 900, color: C.muted }}>×</span>}
      <Mini s={c} w={40} h={56} gap={0} />
      <Tex tex={tex} size={40} />
    </div>
  );
};
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const arms = 1 - ease(f, L(4, 0.0), 12);
  const gone = 1 - ease(f, L(6, 0.0), 12);
  const leaf = (y: number, tex: string, a: number) => (
    <Box x={1400} y={y} w={230} h={185} at={a} border={C.violet}>
      <Tex tex={tex} size={54} />
    </Box>
  );
  return (
    <div style={{ opacity: gone }}>
      <LB x={60} y={130} at={L(0, 0.05)} size={40} w={1000}>black first: what comes next?</LB>
      <div style={{ opacity: arms }}>
        <Box x={40} y={330} w={330} h={190} at={L(0, 0.3)} border={C.violet} style={{ flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 32, fontWeight: 800, color: C.muted }}>first <Mini s="B" w={36} h={50} gap={0} /></div>
          <div style={{ fontSize: 28, fontWeight: 800, color: C.muted }}>left in the deck</div>
          <Mini s="RRRBB" w={44} h={60} gap={8} />
        </Box>
        {/* arm A */}
        <Line a={[370, 400]} b={[420, 245]} at={L(1, 0.05)} />
        <PathStep x={430} y={190} c="R" tex="\dfrac35" at={L(1, 0.15)} />
        <PathStep x={600} times y={190} c="R" tex="\dfrac24" at={L(1, 0.35)} />
        <TX x={790} y={188} at={L(1, 0.58)} tex="=\dfrac3{10}" size={46} />
        <LB x={1400} y={100} at={L(1, 0.7)} size={34} w={230} align="center">score</LB>
        {leaf(140, '\\dfrac23', L(1, 0.8))}
        {/* arm B */}
        <Line a={[370, 420]} b={[420, 385]} at={L(2, 0.0)} />
        <PathStep x={430} y={330} c="R" tex="\dfrac35" at={L(2, 0.1)} />
        <PathStep x={600} times y={330} c="B" tex="\dfrac24" at={L(2, 0.16)} />
        <PathStep x={770} times y={330} c="R" tex="\dfrac23" at={L(2, 0.22)} />
        <PathStep x={940} times y={330} c="R" tex="\dfrac12" at={L(2, 0.28)} />
        <TX x={1110} y={328} at={L(2, 0.36)} tex="=\dfrac1{10}" size={46} />
        <PathStep x={430} y={455} c="B" tex="\dfrac25" at={L(2, 0.45)} />
        <PathStep x={600} times y={455} c="R" tex="\dfrac34" at={L(2, 0.51)} />
        <PathStep x={770} times y={455} c="R" tex="\dfrac23" at={L(2, 0.57)} />
        <PathStep x={940} times y={455} c="R" tex="\dfrac12" at={L(2, 0.63)} />
        <TX x={1110} y={453} at={L(2, 0.7)} tex="=\dfrac1{10}" size={46} />
        {leaf(345, '\\dfrac35', L(2, 0.88))}
        {/* arm C */}
        <Line a={[370, 440]} b={[420, 640]} at={L(3, 0.05)} />
        <LB x={430} y={575} at={L(3, 0.1)} size={36}>everything else</LB>
        <TX x={430} y={615} at={L(3, 0.25)} tex="1-\dfrac3{10}-\dfrac2{10}=\dfrac5{10}" size={48} />
        {leaf(600, '\\dfrac12', L(3, 0.7))}
      </div>
      <TX x={200} y={190} at={L(4, 0.15)} tex="\dfrac3{10}\cdot\dfrac23+\dfrac2{10}\cdot\dfrac35+\dfrac5{10}\cdot\dfrac12" size={64} />
      <TX x={200} y={370} at={L(4, 0.6)} tex="=\dfrac{20}{100}+\dfrac{12}{100}+\dfrac{25}{100}" size={64} />
      <TX x={200} y={550} at={L(5, 0.15)} tex="=\dfrac{57}{100}" size={84} color={GREEN_T} />
      <div style={{ position: 'absolute', left: 560, top: 595, width: 70, height: 70, opacity: ease(f, L(5, 0.4), 8) }}>
        <svg width={70} height={70} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
    </div>
  );
};

// the cards for sol2 L7 sit outside `gone`; handled by wrapper below
const Sol2Wrap: SceneComponent = (p) => {
  const f = useCurrentFrame();
  const s = p.scene;
  const L6 = at(s, 6, 0);
  return (
    <>
      <Sol2 {...p} />
      {f >= L6 && (
        <>
          <div style={{ position: 'absolute', left: 160, top: 250, width: 780, height: 330, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 24, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, transform: `scale(${Math.min(1.05, pop(f, L6 + 2))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: VIO_T }}>Count</div>
            <div style={{ fontSize: 48, fontWeight: 800 }}>orders equally likely</div>
          </div>
          <div style={{ position: 'absolute', left: 980, top: 250, width: 780, height: 330, background: C.card, border: `6px solid ${C.green}`, borderRadius: 24, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: ease(f, L6 + 0.4 * (s.lines[6]?.frames ?? 100), 4), transform: `scale(${Math.min(1.05, pop(f, L6 + 0.4 * (s.lines[6]?.frames ?? 100)))})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: GREEN_T }}>Tree</div>
            <div style={{ fontSize: 48, fontWeight: 800 }}>works even when not</div>
          </div>
        </>
      )}
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; at: number; letter: string; tex: string; title: string; children?: React.ReactNode }> = ({ x, y, w, h, at: a, letter, tex, title, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, boxSizing: 'border-box', padding: '16px 28px', transform: `scale(${Math.min(1.04, s)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={tex} size={40} />
        <div style={{ fontSize: 34, fontWeight: 800, color: C.red, whiteSpace: 'nowrap' }}>{title}</div>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TrapCard x={60} y={105} w={890} h={325} at={L(0, 0.02)} letter="A" tex="\dfrac{57}{100}" title="only the black-first half">
        <LB x={28} y={112} at={L(0, 0.35)} size={34} w={800} color={C.ink}>forgot the red-first games:</LB>
        <TX x={28} y={160} at={L(0, 0.5)} tex="\dfrac12\cdot1" size={44} color={C.red} />
        <TX x={170} y={160} at={L(0, 0.6)} tex="+\dfrac12\cdot\dfrac{57}{100}" size={44} />
      </TrapCard>
      <TrapCard x={970} y={105} w={890} h={325} at={L(1, 0.02)} letter="B" tex="\dfrac34" title="stop on a tie">
        <div style={{ position: 'absolute', left: 28, top: 104, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, L(1, 0.3)) }}>
          <Mini s="BR" w={44} h={60} gap={8} />
          <Tex tex="\dfrac12" size={40} />
          <span style={{ fontSize: 36, fontWeight: 800 }}>a tie: stop!</span>
        </div>
        <TX x={28} y={200} at={L(2, 0.25)} tex="\dfrac12\cdot1+\dfrac12\cdot\dfrac12=\dfrac34" size={40} />
      </TrapCard>
      <TrapCard x={60} y={435} w={890} h={420} at={L(3, 0.02)} letter="C" tex="\dfrac{311}{400}" title="turning on gives 37/60, not 2/3">
        <TX x={28} y={118} at={L(3, 0.45)} tex="\dfrac{3\cdot\dfrac{37}{60}+\dfrac65+\dfrac52}{10}=\dfrac{111}{200}" size={40} />
        <TX x={28} y={275} at={L(3, 0.75)} tex="\dfrac12+\dfrac12\cdot\dfrac{111}{200}=\dfrac{311}{400}" size={40} />
      </TrapCard>
      <TrapCard x={970} y={435} w={890} h={420} at={L(4, 0.02)} letter="E" tex="\dfrac45" title="too good to be true">
        <TX x={28} y={118} at={L(4, 0.25)} tex="\dfrac12+\dfrac12\cdot\dfrac35=\dfrac45" size={44} />
        <LB x={28} y={235} at={L(4, 0.5)} size={34} w={820} color={C.ink}>needs black-first games worth 3/5, but the best is</LB>
        <TX x={28} y={290} at={L(5, 0.15)} tex="\dfrac{57}{100}<\dfrac{60}{100}=\dfrac35" size={44} color={C.red} />
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Text x={200} y={140} w={1500} size={60} weight={900} color={C.violet} style={fadeUp(f, 4)}>Your turn: a variant</Text>
      <Text x={200} y={225} w={1500} size={54} weight={700} style={fadeUp(f, L(0, 0.1))}>
        Same game, but with <Mark on={L(0, 0.5)}>2 red</Mark> and <Mark on={L(0, 0.7)}>2 black</Mark> cards.
      </Text>
      <CardRow cards={downs(4).map((c, i) => ({ ...c, show: L(0, 0.2 + i * 0.1) }))} x={615} y={340} />
      <div style={{ position: 'absolute', left: 615, top: 580, display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 800, color: C.muted, ...fadeUp(f, L(0, 0.7)) }}>
        hidden: <Mini s="RRBB" w={44} h={60} gap={8} />
      </div>
      <Text x={200} y={680} w={1500} size={60} weight={900} style={fadeUp(f, L(1, 0.1))}>What is the best expected score now?</Text>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const seq = F2('BRRB');
  const cards: CS[] = seq.map((c, i) => ({ face: c, pre: 'D', flipAt: L(0, 0.08 + i * 0.1) }));
  const row = (y: number, str: string, dimFrom: number | undefined, tex: string, a: number, color: string) => (
    <>
      <div style={{ position: 'absolute', left: 100, top: y, ...fadeUp(f, a, 12) }}>
        <Mini s={str} w={56} h={76} gap={10} dimFrom={dimFrom} />
      </div>
      <TX x={420} y={y - 18} at={a + 6} tex={tex} size={50} color={color} />
    </>
  );
  return (
    <>
      <CardRow cards={cards} x={100} y={125} w={110} h={155} gap={20} />
      <TX x={700} y={140} at={L(0, 0.5)} tex="\dfrac24=\dfrac12" size={64} />
      <Chip x={1080} y={165} w={470} h={90} at={L(0, 0.78)} bg={C.violetSoft} color={VIO_T} border={C.violet}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14, fontSize: 36 }}>red first <Mini s="R" w={30} h={42} gap={0} /> → 1</span>
      </Chip>
      <LB x={100} y={315} at={L(1, 0.02)} size={36} w={800}>black first: 3 equally likely orders</LB>
      {row(395, 'BRRB', 3, '\\text{stop at }\\dfrac23', L(1, 0.2), VIO_T)}
      {row(540, 'BRBR', undefined, '\\dfrac12', L(2, 0.1), GREEN_T)}
      {row(685, 'BBRR', undefined, '\\dfrac12', L(2, 0.45), GREEN_T)}
      <TX x={860} y={330} at={L(3, 0.1)} tex="\dfrac{\dfrac23+\dfrac12+\dfrac12}{3}=\dfrac{\dfrac53}{3}=\dfrac59" size={46} />
      <TX x={860} y={560} at={L(3, 0.5)} tex="\dfrac{1+\dfrac59}{2}" size={48} />
      {f >= L(3, 0.78) && (
        <div style={{ position: 'absolute', left: 1230, top: 545, width: 400, height: 180, borderRadius: 30, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.08, pop(f, L(3, 0.78)))})` }}>
          <Tex tex="=\dfrac79" size={62} />
        </div>
      )}
      <Chime at={L(3, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 170, width: 1400, height: 440, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', ...fadeUp(f, 4) }} />
      <Text x={330} y={190} w={1260} size={50} weight={900} color={C.violet} style={fadeUp(f, 8)}>The big idea</Text>
      <Text x={330} y={300} w={1260} size={60} weight={900} style={fadeUp(f, L(0, 0.35))}>1. Find where one choice is clearly best.</Text>
      <Text x={330} y={480} w={1260} size={60} weight={900} style={fadeUp(f, L(1, 0.05))}>2. Work out only what's left.</Text>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['3 red and 3 black cards.', 'Stop whenever you like.', 'Best expected score?'], 6, true),
  'rule-behind': RuleBehind,
  'rule-ahead': RuleAhead,
  'rule-check': RuleCheck,
  sol1: Sol1,
  'sol1-sum': Sol1Sum,
  sol2: Sol2Wrap,
  traps: Traps,
  variant: Variant,
  try2: makePause(['2 red and 2 black cards.', 'Stop whenever you like.', 'Best expected score?'], 4, false),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): ♠♥♥ face up with 2/3 under them, three face-down cards, the 4th lifted. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Turn', <span style={{ color: C.red }}>One More?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      {[
        { face: 'B' as Face }, { face: 'R' as Face }, { face: 'R' as Face }, { face: 'D' as Face, liftAt: -10 }, { face: 'D' as Face }, { face: 'D' as Face },
      ].map((c, i) => (
        <Card key={i} x={12 + i * 106} y={250} w={100} h={140} {...c} />
      ))}
      <div style={{ position: 'absolute', left: 12 + 156 - 85, top: 415, width: 170, height: 185, borderRadius: 40, background: C.violet, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex="\dfrac23" size={60} />
      </div>
      <svg viewBox="0 0 660 600" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d="M 330 560 Q 470 540 430 330" stroke={C.ink} strokeWidth={12} fill="none" strokeLinecap="round" />
        <polygon points="0,0 -34,-18 -34,18" fill={C.ink} transform="translate(432 322) rotate(-95)" />
        <circle cx={398} cy={96} r={62} fill={C.amber} />
        <text x={398} y={102} fontSize={96} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
