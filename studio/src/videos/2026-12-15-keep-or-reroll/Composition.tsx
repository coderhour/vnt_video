import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-keep-or-reroll';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ALICE = C.primary; // green
const BOB = C.violet; // purple
const RED = C.red;
const T = String.raw;
const vis = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

// ---------- small building blocks ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]],
};

/** A die centred at (x, y). n = 0 draws a dashed "?" die (a roll not made yet). */
const Die: React.FC<{ x: number; y: number; size?: number; n: number; color?: string; o?: number; scale?: number; grey?: boolean; ring?: string }> = ({ x, y, size = 180, n, color = ALICE, o = 1, scale = 1, grey, ring }) => {
  const col = grey ? '#b7bcc8' : color;
  const pr = size * 0.078;
  return (
    <div
      style={{
        position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box',
        borderRadius: size * 0.2, background: n === 0 ? 'rgba(255,255,255,0.6)' : C.card, border: `${Math.max(4, size * 0.035)}px ${n === 0 ? 'dashed' : 'solid'} ${col}`,
        boxShadow: n === 0 ? undefined : `0 ${size * 0.05}px ${size * 0.15}px rgba(30,40,80,0.12)${ring ? `, 0 0 0 ${size * 0.05}px ${ring}` : ''}`,
        opacity: o, transform: `scale(${scale})`,
      }}
    >
      {n === 0 ? (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: col }}>?</div>
      ) : (
        PIPS[n].map(([cx, cy], i) => (
          <div key={i} style={{ position: 'absolute', left: size * (0.25 + cx * 0.25) - pr - size * 0.035, top: size * (0.25 + cy * 0.25) - pr - size * 0.035, width: pr * 2, height: pr * 2, borderRadius: '50%', background: col }} />
        ))
      )}
    </div>
  );
};

/** A die that "rolls" (seeded random faces) from `start` for `dur` frames, then shows `final`. Before `start` it is a "?" die. */
const RollDie: React.FC<{ x: number; y: number; size?: number; final: number; start: number; dur?: number; color?: string; seed?: number; o?: number; grey?: boolean; ring?: string }> = ({ x, y, size, final, start, dur = 24, color, seed = 1, o = 1, grey, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return <Die x={x} y={y} size={size} n={0} color={color} o={o} />;
  let n = final;
  if (f < start + dur) {
    const r = mulberry32(seed + Math.floor((f - start) / 3));
    n = 1 + Math.floor(r() * 6);
  }
  const s = f < start + dur ? 1 : 1 + 0.12 * Math.max(0, 1 - (f - start - dur) / 8);
  return <Die x={x} y={y} size={size} n={n} color={color} o={o} scale={s} grey={grey} ring={ring} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg = C.card, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

/** Absolutely placed block (left/top anchor, or centred on x when `center`). */
const P: React.FC<{ x: number; y: number; center?: boolean; o?: number; up?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, center, o = 1, up, style, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${up ? (1 - o) * 20 : 0}px)`, opacity: o, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

const Chip: React.FC<{ x: number; y: number; color: string; o?: number; size?: number; solid?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, color, o = 1, size = 44, solid, center, children }) => (
  <P x={x} y={y} o={o} up center={center}>
    <div style={{ background: solid ? color : `${color}22`, color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </P>
);

const Btn: React.FC<{ x: number; y: number; w?: number; label: string; color: string; o?: number; hl?: number; icon?: boolean }> = ({ x, y, w = 300, label, color, o = 1, hl = 0, icon }) => (
  <div style={{ position: 'absolute', left: x - w / 2, top: y - 40, width: w, height: 80, boxSizing: 'border-box', borderRadius: 999, border: `6px solid ${color}`, background: hl > 0 ? color : C.card, color: hl > 0 ? '#fff' : color, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontSize: 44, fontWeight: 900, opacity: o, transform: `scale(${1 + 0.06 * hl})`, boxShadow: '0 6px 18px rgba(30,40,80,0.1)' }}>
    {icon && (
      <svg width={40} height={40} viewBox="0 0 40 40">
        <path d="M8 22 A12 12 0 1 1 20 34" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M2 18 L8 26 L16 18" stroke="currentColor" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )}
    {label}
  </div>
);

const CheckMark: React.FC<{ x: number; y: number; o: number; size?: number; color?: string }> = ({ x, y, o, size = 64, color = C.green }) =>
  o <= 0.001 ? null : (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );

const Chime: React.FC<{ from: number }> = ({ from }) => (
  <Sequence from={from} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHOICES = [T`\dfrac{91}{216}`, T`\dfrac{187}{432}`, T`\dfrac{349}{648}`, T`\dfrac{365}{648}`, T`\dfrac{245}{432}`].map((t) => <Tex key={t} tex={t} size={48} />);

// ---------- the question card (shared by question + pause) ----------
const QuestionCard: React.FC<{ scene?: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks }) => {
  const m = (i: number, t: number) => (scene && marks ? at(scene, i, t) : 0);
  const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (marks ? <Mark on={on}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} style={{ padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38 }}>
      <Mk on={m(0, 0.4)}>
        Alice rolls a fair six-sided die.
      </Mk>{' '}
      <Mk on={m(1, 0.2)}>She may keep her number, or roll once more and keep the new number.</Mk>{' '}
      <Mk on={m(2, 0.2)}>
        Then Bob, who sees Alice's final number, does the same with his own die.
      </Mk>{' '}
      <Mk on={m(3, 0.15)}>Bob wins if his final number is bigger than Alice's; otherwise Alice wins.</Mk>{' '}
      <Mk on={m(4, 0.1)}>Both play to win as often as they can.</Mk>{' '}
      <Mk on={m(4, 0.5)}>What is the probability that Alice wins?</Mk>
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = Math.max(0, Math.sin((f - at(scene, 0, 0.55)) / 6)) * (f > at(scene, 0, 0.55) ? 1 : 0);
  return (
    <>
      <Die x={640} y={400} size={240} n={3} color={ALICE} />
      <P x={640} y={190} center o={1}><div style={{ fontSize: 56, fontWeight: 900, color: ALICE }}>Alice</div></P>
      <Btn x={480} y={640} w={300} label="Keep" color={ALICE} hl={0} />
      <Btn x={850} y={640} w={380} label="Roll again" color={BOB} icon hl={Math.min(1, pulse)} />
      <Die x={1360} y={400} size={240} n={0} color={BOB} o={ease(f, at(scene, 0, 0.5), 14)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, at(scene, 0, 0.5), 14) }}>
        <path d="M1060 640 C 1130 650, 1190 620, 1235 560" stroke={BOB} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="4 18" />
      </svg>
      <P x={1360} y={540} center o={ease(f, at(scene, 0, 0.5), 14)}><div style={{ fontSize: 44, fontWeight: 800, color: BOB }}>new roll?</div></P>
      <Chip x={1490} y={130} color={C.amber} solid o={ease(f, 12, 12)} size={48}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const MiniBox: React.FC<{ y: number; h: number; hl: number; title: string; color: string; children: React.ReactNode }> = ({ y, h, hl, title, color, children }) => (
  <Card x={1260} y={y} w={600} h={h} border={hl > 0.5 ? color : undefined} style={{ transform: `scale(${1 + 0.02 * hl})`, boxShadow: hl > 0.5 ? `0 10px 30px ${color}55` : undefined }}>
    <div style={{ position: 'absolute', left: 26, top: 14, fontSize: 40, fontWeight: 900, color }}>{title}</div>
    {children}
  </Card>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = (i: number) => vis(f, at(scene, i, 0.05), i < 4 ? at(scene, i + 1, 0.02) : undefined, 8);
  const hlB = (i: number, j: number) => Math.max(hl(i), hl(j));
  return (
    <>
      <div style={fadeUp(f, 0)}>
        <QuestionCard scene={scene} x={80} y={110} w={1100} size={44} marks />
      </div>
      <Choices x={80} y={690} start={(i) => 22 + i * 8} items={CHOICES} />
      <MiniBox y={118} h={200} hl={Math.max(hl(0), hl(1))} title="1  Alice rolls" color={ALICE}>
        <Die x={90} y={132} size={100} n={3} color={ALICE} o={0.4 + 0.6 * Math.max(hl(0), hl(1))} />
        <Btn x={290} y={132} w={160} label="Keep" color={ALICE} o={0.5 + 0.5 * hl(1)} />
        <Btn x={480} y={132} w={160} label="Roll" color={BOB} o={0.5 + 0.5 * hl(1)} />
      </MiniBox>
      <svg width={60} height={50} viewBox="0 0 60 50" style={{ position: 'absolute', left: 1530, top: 322, opacity: ease(f, 20, 10) }}>
        <path d="M30 4 L30 40 M16 28 L30 42 L44 28" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <MiniBox y={376} h={200} hl={hl(2)} title="2  Bob sees it, then rolls" color={BOB}>
        <svg width={90} height={60} viewBox="0 0 90 60" style={{ position: 'absolute', left: 24, top: 104 }}>
          <path d="M6 30 Q45 -8 84 30 Q45 68 6 30 Z" fill="none" stroke={BOB} strokeWidth={6} />
          <circle cx={45} cy={30} r={11} fill={BOB} />
        </svg>
        <Die x={190} y={132} size={90} n={3} color={ALICE} o={0.5} />
        <Btn x={350} y={132} w={150} label="Keep" color={BOB} o={0.5 + 0.5 * hl(2)} />
        <Btn x={520} y={132} w={150} label="Roll" color={BOB} o={0.5 + 0.5 * hl(2)} />
      </MiniBox>
      <svg width={60} height={50} viewBox="0 0 60 50" style={{ position: 'absolute', left: 1530, top: 580, opacity: ease(f, 20, 10) }}>
        <path d="M30 4 L30 40 M16 28 L30 42 L44 28" stroke={C.muted} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <MiniBox y={634} h={160} hl={hlB(3, 4)} title="3  Who wins?" color={C.amber}>
        <P x={30} y={74}><div style={{ fontSize: 40, fontWeight: 900 }}><span style={{ color: BOB }}>bigger → Bob</span> <span style={{ color: C.muted, fontWeight: 700 }}>·</span> <span style={{ color: ALICE }}>else → Alice</span></div></P>
      </MiniBox>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Die x={560} y={300} size={190} n={0} color={ALICE} o={ease(f, 4, 12)} />
      <Die x={1360} y={300} size={190} n={0} color={BOB} o={ease(f, 10, 12)} />
      <P x={560} y={120} center o={ease(f, 4, 12)}><div style={{ fontSize: 52, fontWeight: 900, color: ALICE }}>Alice</div></P>
      <P x={1360} y={120} center o={ease(f, 10, 12)}><div style={{ fontSize: 52, fontWeight: 900, color: BOB }}>Bob</div></P>
      <Chip x={620} y={470} color={BOB} o={ease(f, at(scene, 1, 0.1), 12)} center size={44}>at most 1 second chance each</Chip>
      <Chip x={1450} y={470} color={ALICE} o={ease(f, at(scene, 1, 0.55), 12)} center solid size={48}>tie → Alice</Chip>
      <Card x={300} y={600} w={1320} h={190} border={C.amber} style={{ opacity: ease(f, at(scene, 2, 0.05), 14), transform: `translateY(${(1 - ease(f, at(scene, 2, 0.05), 14)) * 24}px)` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>Our goal</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>
          <span style={{ color: ALICE }}>P(Alice wins)</span>, both play their best
        </div>
      </Card>
    </>
  );
};

// ---------- pause scenes ----------
const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 2)}>
        <QuestionCard x={80} y={110} w={1100} size={44} />
      </div>
      <Choices x={80} y={690} start={(i) => 4 + i * 3} items={CHOICES} />
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

// ---------- sol1-bob ----------
const Sol1Bob: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arrow = ease(f, 4, 50);
  const bobHl = ease(f, at(scene, 0, 0.5), 14);
  const a4 = at(scene, 1, 0.12);
  const r5 = at(scene, 1, 0.42);
  const r2 = at(scene, 2, 0.05);
  const sec = at(scene, 2, 0.45);
  const textL2 = vis(f, at(scene, 1, 0.78), at(scene, 2, 0.02));
  const l4 = ease(f, at(scene, 3, 0.1), 14);
  const lost = ease(f, at(scene, 2, 0.35), 14);
  const AX = 380;
  const B1 = 900;
  const B2 = 1400;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={1600} y1={205} x2={1600 - 1240 * arrow} y2={205} stroke={BOB} strokeWidth={10} strokeLinecap="round" />
        {arrow > 0.95 && <path d="M396 175 L356 205 L396 235" stroke={BOB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <P x={980} y={118} center o={ease(f, 8, 12)}><div style={{ fontSize: 48, fontWeight: 900, color: BOB }}>work backward</div></P>
      <div style={{ position: 'absolute', left: 660, top: 240, width: 1000, height: 420, borderRadius: 36, background: BOB, opacity: 0.1 * bobHl }} />
      <P x={B1} y={250} center o={bobHl}><div style={{ fontSize: 44, fontWeight: 900, color: BOB }}>Bob · 1st roll</div></P>
      <P x={B2} y={250} center o={bobHl}><div style={{ fontSize: 44, fontWeight: 900, color: BOB }}>Bob · 2nd roll</div></P>
      <P x={AX} y={250} center><div style={{ fontSize: 44, fontWeight: 900, color: ALICE }}>Alice ends on</div></P>
      {f < a4 ? <Die x={AX} y={410} size={190} n={0} color={ALICE} /> : <Die x={AX} y={410} size={190} n={4} color={ALICE} scale={1 + 0.14 * Math.max(0, 1 - (f - a4) / 10)} />}
      {f < r5 ? <Die x={B1} y={410} size={190} n={0} color={BOB} o={bobHl} /> : <RollDie x={B1} y={410} size={190} final={f < r2 ? 5 : 2} start={f < r2 ? r5 : r2} seed={f < r2 ? 3 : 8} color={BOB} grey={lost > 0.5} />}
      <CheckMark x={B1 + 100} y={330} o={vis(f, r5 + 28, r2 - 2)} />
      <P x={B1} y={525} center o={textL2} up><div style={{ fontSize: 46, fontWeight: 900, color: C.green, textAlign: 'center', lineHeight: 1.2 }}>5 beats 4:<br />keep it, Bob wins</div></P>
      <P x={B1} y={525} center o={lost} up><div style={{ fontSize: 46, fontWeight: 900, color: RED, textAlign: 'center', lineHeight: 1.2 }}>keep =<br />sure loss</div></P>
      <P x={B2} y={525} center o={ease(f, sec + 4, 12)} up><div style={{ fontSize: 46, fontWeight: 900, color: BOB, textAlign: 'center', lineHeight: 1.2 }}>a new roll<br />can only help</div></P>
      <Die x={B2} y={410} size={190} n={0} color={BOB} o={ease(f, sec, 12)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, sec, 12) }}>
        <path d="M1020 410 L1270 410" stroke={BOB} strokeWidth={8} strokeLinecap="round" strokeDasharray="4 16" />
        <path d="M1250 386 L1280 410 L1250 434" stroke={BOB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <P x={960} y={730} center o={l4} up>
        <div style={{ fontSize: 66, fontWeight: 900 }}>
          <span style={{ color: ALICE }}>Alice wins</span> ⇔ <span style={{ color: RED, textDecoration: 'underline' }}>BOTH</span> of Bob's rolls ≤ 4
        </div>
      </P>
    </>
  );
};

// ---------- sol1-grid ----------
const G0 = [200, 180] as const;
const CELL = 70;
const Grid6: React.FC<{ n?: number; shade: (c: number, r: number) => number; reveal: (c: number, r: number) => number; color?: string; showLabels?: number; ox?: number; oy?: number; cell?: number }> = ({ n = 6, shade, reveal, color = ALICE, showLabels = 1, ox = G0[0], oy = G0[1], cell = CELL }) => (
  <>
    {range(n).map((i) => (
      <div key={`c${i}`}>
        <P x={ox + i * cell + cell / 2} y={oy - 56} center o={showLabels}><div style={{ fontSize: 48, fontWeight: 900, color: BOB }}>{i + 1}</div></P>
        <P x={ox - 44} y={oy + i * cell + cell / 2 - 32} center o={showLabels}><div style={{ fontSize: 48, fontWeight: 900, color: BOB }}>{i + 1}</div></P>
      </div>
    ))}
    {range(n * n).map((k) => {
      const c = k % n;
      const r = Math.floor(k / n);
      const rv = reveal(c, r);
      const sh = shade(c, r);
      return (
        <div key={k} style={{ position: 'absolute', left: ox + c * cell + 2, top: oy + r * cell + 2, width: cell - 4, height: cell - 4, borderRadius: 10, boxSizing: 'border-box', border: `3px solid ${sh > 0.05 ? color : C.line}`, background: sh > 0.05 ? `${color}${Math.round(60 + 140 * sh).toString(16).padStart(2, '0')}` : C.card, opacity: rv, transform: `scale(${0.7 + 0.3 * rv})` }} />
      );
    })}
  </>
);

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = at(scene, 0, 0.35);
  const l2 = at(scene, 1, 0.2);
  const l3 = at(scene, 2, 0.0);
  // a steps 1..6 during line 3
  const aStep = (k: number) => at(scene, 2, 0.1 + k * 0.1);
  let a = 0;
  for (let k = 0; k < 6; k++) if (f >= aStep(k)) a = k + 1;
  const inL3 = f >= l3;
  const shade = (c: number, r: number) => (inL3 ? (c < a && r < a ? ease(f, aStep(a - 1), 8) * 0.0 + 1 : 0) : c < 4 && r < 4 ? ease(f, l2 + (c + r) * 2, 10) : 0);
  const reveal = (c: number, r: number) => ease(f, g0 + (c + r) * 3, 10);
  const vals = [1, 4, 9, 16, 25, 36];
  const fL2 = vis(f, l2, l3 - 2);
  return (
    <>
      <Grid6 shade={shade} reveal={reveal} showLabels={ease(f, g0, 14)} />
      <P x={410} y={612} center o={ease(f, g0, 14)}><div style={{ fontSize: 44, fontWeight: 900, color: BOB }}>Bob's 1st roll →</div></P>
      <P x={70} y={130} o={ease(f, g0, 14)}><div style={{ fontSize: 40, fontWeight: 900, color: BOB, writingMode: 'vertical-rl', transform: 'rotate(180deg)', position: 'absolute', top: 100 }}>2nd roll ↓</div></P>
      <P x={760} y={200} o={vis(f, g0 + 20, l3 - 2, 12)} up><Tex tex={T`6\times6=36`} size={84} /></P>
      <P x={760} y={350} o={fL2} up><Tex tex={T`4\times4=16\ \text{ of }\ 36`} size={72} color={ALICE} /></P>
      <P x={760} y={470} o={fL2} up><div style={{ fontSize: 44, fontWeight: 800 }}>Alice on <span style={{ color: ALICE }}>4</span> wins when both rolls are ≤ 4</div></P>
      <P x={760} y={190} o={vis(f, l3 + 4)} up>
        <Tex tex={T`P(\text{Alice wins}\mid a)=\dfrac{a^2}{36}`} size={64} />
      </P>
      <P x={760} y={360} o={vis(f, l3 + 4)} up>
        {a > 0 && <Tex tex={T`a=${a}:\ \ ${a}\times${a}=${a * a}\ \text{ cells}`} size={60} color={ALICE} />}
      </P>
      {vals.map((v, i) => (
        <P key={i} x={800 + i * 170} y={560} center o={ease(f, at(scene, 2, 0.72 + i * 0.03), 10)} up>
          <Tex tex={T`\dfrac{${v}}{36}`} size={56} color={i === 3 ? ALICE : C.ink} />
        </P>
      ))}
    </>
  );
};

// ---------- sol1-reroll ----------
const Sol1Reroll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0.3);
  const l2 = at(scene, 1, 0.1);
  const l3 = at(scene, 2, 0.0);
  const l4 = at(scene, 3, 0.0);
  const early = 1 - ease(f, l4, 12);
  const terms = ['1', '+4', '+9', '+16', '+25', '+36'];
  return (
    <>
      <div style={{ opacity: early }}>
        <Die x={290} y={270} size={190} n={0} color={ALICE} o={ease(f, 4, 12)} />
        <P x={290} y={120} center o={ease(f, 4, 12)}><div style={{ fontSize: 48, fontWeight: 900, color: ALICE }}>Alice rolls again</div></P>
        {range(6).map((i) => (
          <div key={i}>
            <Die x={640 + i * 200} y={240} size={120} n={i + 1} color={BOB} o={ease(f, l1 + i * 5, 10)} scale={0.8 + 0.2 * ease(f, l1 + i * 5, 10)} />
            <P x={640 + i * 200} y={310} center o={ease(f, l1 + i * 5 + 4, 10)}><Tex tex={T`\dfrac{1}{6}`} size={52} color={BOB} /></P>
          </div>
        ))}
        <P x={960} y={470} center o={ease(f, l2, 14)} up><Tex tex={T`\dfrac{1+4+9+16+25+36}{6\times36}`} size={72} /></P>
        <P x={960} y={700} center o={1}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {terms.map((t, i) => (
              <span key={i} style={{ opacity: ease(f, at(scene, 2, 0.05 + i * 0.1), 8), transform: `translateY(${(1 - ease(f, at(scene, 2, 0.05 + i * 0.1), 8)) * 16}px)` }}>
                <Tex tex={t} size={64} />
              </span>
            ))}
            <span style={{ opacity: ease(f, at(scene, 2, 0.72), 10) }}>
              <Tex tex={T`=91`} size={72} color={BOB} />
            </span>
          </div>
        </P>
      </div>
      {/* line 4 */}
      <P x={330} y={230} center o={ease(f, l4 + 6, 12)} up><div style={{ fontSize: 48, fontWeight: 900, color: BOB }}>Roll again is worth</div></P>
      <P x={330} y={300} center o={ease(f, l4 + 6, 12)} up><Tex tex={T`\dfrac{91}{216}`} size={120} color={BOB} /></P>
      <div style={{ opacity: ease(f, at(scene, 3, 0.35), 14) }}>
        <div style={{ position: 'absolute', left: 760, top: 300, width: 900, height: 80, borderRadius: 20, background: C.line }} />
        <div style={{ position: 'absolute', left: 760, top: 300, width: 900 * (91 / 216) * ease(f, at(scene, 3, 0.4), 30), height: 80, borderRadius: 20, background: BOB }} />
        <div style={{ position: 'absolute', left: 1208, top: 270, width: 6, height: 120, background: C.ink }} />
        <P x={1211} y={140} center><Tex tex={T`\dfrac{1}{2}`} size={52} /></P>
        <P x={760} y={430}><div style={{ fontSize: 52, fontWeight: 900, color: BOB, display: 'flex', alignItems: 'center', gap: 16 }}>a bit under <Tex tex={T`\dfrac{1}{2}`} size={52} color={C.ink} /></div></P>
      </div>
    </>
  );
};

// ---------- sol1-compare ----------
const Sol1Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = 1200 / 216;
  const d3 = at(scene, 0, 0.1);
  const d4 = at(scene, 2, 0.05);
  const is4 = f >= d4;
  const keepW = (is4 ? 96 : 54) * U;
  const grow3 = ease(f, d3 + 8, 22);
  const grow4 = ease(f, d4 + 8, 20);
  const w = is4 ? (54 + (96 - 54) * grow4) * U : 54 * U * grow3;
  const stamp3 = vis(f, at(scene, 1, 0.6), at(scene, 2, 0.1));
  const stamp4 = vis(f, at(scene, 3, 0.15), at(scene, 3, 0.55));
  const strip = ease(f, at(scene, 3, 0.58), 12);
  return (
    <>
      <Die x={210} y={380} size={170} n={is4 ? 4 : 3} color={ALICE} scale={1 + 0.12 * Math.max(0, 1 - (f - (is4 ? d4 : d3)) / 10)} />
      <P x={210} y={235} center><div style={{ fontSize: 44, fontWeight: 900, color: ALICE }}>Alice rolled</div></P>
      {/* keep bar */}
      <div style={{ position: 'absolute', left: 440, top: 250, width: Math.max(w, 1), height: 84, borderRadius: 20, background: ALICE, display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 48, fontWeight: 900, color: '#fff', overflow: 'hidden', boxSizing: 'border-box' }}>Keep</div>
      <P x={440 + w + 24} y={226} o={ease(f, d3 + 20, 10)} style={{ background: C.bg, padding: '0 10px' }}>
        {!is4 && <Tex tex={f >= at(scene, 1, 0.0) ? T`\dfrac{9}{36}=\dfrac{54}{216}` : T`\dfrac{9}{36}`} size={56} color={ALICE} />}
        {is4 && <Tex tex={T`\dfrac{16}{36}=\dfrac{96}{216}`} size={56} color={ALICE} />}
      </P>
      {/* reroll bar */}
      <div style={{ position: 'absolute', left: 440, top: 440, width: 91 * U * ease(f, 4, 20), height: 84, borderRadius: 20, background: BOB, display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 48, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', boxSizing: 'border-box' }}>Roll again</div>
      <P x={440 + 91 * U + 24} y={416} o={ease(f, 14, 10)} style={{ background: C.bg, padding: '0 10px' }}><Tex tex={T`\dfrac{91}{216}`} size={56} color={BOB} /></P>
      <div style={{ position: 'absolute', left: 440 + 91 * U - 2, top: 230, width: 4, height: 300, background: C.ink, opacity: 0.18 * ease(f, 20, 10) }} />
      <Chip x={960} y={620} color={BOB} solid center o={stamp3} size={64}>3: ROLL AGAIN</Chip>
      <Chip x={960} y={620} color={ALICE} solid center o={stamp4} size={64}>4: KEEP</Chip>
      <P x={1300} y={635} o={vis(f, at(scene, 3, 0.15), at(scene, 3, 0.55))}><div style={{ fontSize: 48, fontWeight: 900, color: C.amber }}>just barely!</div></P>
      {range(6).map((i) => (
        <div key={i} style={{ opacity: strip }}>
          <Die x={470 + i * 230} y={680} size={110} n={i + 1} color={i < 3 ? BOB : ALICE} />
          <P x={470 + i * 230} y={760} center><div style={{ fontSize: 40, fontWeight: 900, color: i < 3 ? BOB : ALICE }}>{i < 3 ? 'roll again' : 'keep'}</div></P>
        </div>
      ))}
    </>
  );
};

// ---------- sol1-total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = at(scene, 6, 0.0);
  const main = 1 - ease(f, l7, 12);
  const rev = at(scene, 5, 0.1);
  const row = (i: number, t = 0.1) => ease(f, at(scene, i, t), 12);
  return (
    <>
      <div style={{ opacity: main }}>
        {/* group A: 1,2,3 */}
        <Card x={70} y={120} w={820} h={150} border={BOB} bg={C.violetSoft} style={{ opacity: row(0, 0.0), boxShadow: 'none' }} />
        {[1, 2, 3].map((n, i) => <Die key={n} x={170 + i * 130} y={195} size={100} n={n} color={BOB} o={row(0, 0.0)} />)}
        <P x={540} y={158} o={row(0, 0.1)} up><div style={{ fontSize: 44, fontWeight: 900, color: BOB, lineHeight: 1.2 }}>reroll<br />3 of 6</div></P>
        <P x={110} y={285} o={row(0, 0.35)} up><Tex tex={T`\dfrac{3}{6}=\dfrac{1}{2}`} size={52} /><span style={{ fontSize: 44, fontWeight: 800, margin: '0 16px' }}>, worth</span><Tex tex={T`\dfrac{91}{216}`} size={52} color={BOB} /></P>
        <P x={110} y={440} o={row(1, 0.15)} up><Tex tex={T`\dfrac{1}{2}\times\dfrac{91}{216}=\dfrac{91}{432}`} size={56} color={BOB} /></P>
        {/* group B: 4,5,6 */}
        <Card x={980} y={120} w={880} h={150} border={ALICE} bg={C.primarySoft} style={{ opacity: row(2, 0.0), boxShadow: 'none' }} />
        {[4, 5, 6].map((n, i) => <Die key={n} x={1080 + i * 130} y={195} size={100} n={n} color={ALICE} o={row(2, 0.0)} />)}
        <P x={1470} y={158} o={row(2, 0.2)} up><div style={{ fontSize: 44, fontWeight: 900, color: ALICE, lineHeight: 1.2 }}>keep<br />1 in 6 each</div></P>
        <P x={980} y={285} o={row(2, 0.5)} up><Tex tex={T`\dfrac{16}{36}+\dfrac{25}{36}+\dfrac{36}{36}=\dfrac{77}{36}`} size={52} color={ALICE} /></P>
        <P x={980} y={440} o={row(3, 0.2)} up><Tex tex={T`\dfrac{1}{6}\times\dfrac{77}{36}=\dfrac{77}{216}=\dfrac{154}{432}`} size={56} color={ALICE} /></P>
      </div>
      <P x={960} y={625} center o={row(4, 0.1) * (1 - ease(f, rev, 6))} up><Tex tex={T`\dfrac{91}{432}+\dfrac{154}{432}=\;?`} size={72} /></P>
      <P x={960} y={625 - 100 * ease(f, l7, 12)} center o={ease(f, rev, 8)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40, transform: `scale(${0.7 + 0.3 * pop(f, rev)})` }}>
          <Tex tex={T`\dfrac{91}{432}+\dfrac{154}{432}=`} size={72} />
          <Tex tex={T`\dfrac{245}{432}`} size={92} color={C.green} />
          <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900 }}>E</div>
        </div>
      </P>
      <Confetti x={960} y={680} start={rev} seed={5} />
      <Chime from={at(scene, 5, 0.8)} />
      <Chip x={1450} y={150} color={C.amber} solid center o={ease(f, l7 + 6, 12)} size={72}>≈ 57%</Chip>
      <Die x={640} y={330} size={150} n={3} color={ALICE} o={ease(f, l7 + 14, 12)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, l7 + 24, 12) }}>
        <path d="M740 330 L960 330" stroke={BOB} strokeWidth={10} strokeLinecap="round" />
        <path d="M934 304 L964 330 L934 356" stroke={BOB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Chip x={1210} y={330} color={BOB} solid center o={ease(f, l7 + 24, 12)} size={60}>3: roll again</Chip>
    </>
  );
};

// ---------- sol2-board ----------
const COLW = 180;
const COL0 = 560;
const KEEP6 = [6, 24, 54, 96, 150, 216];
const BEST = [91, 91, 91, 96, 150, 216];
const BoardCell: React.FC<{ i: number; y: number; v: number | string; o: number; color?: string; border?: string; fill?: string; size?: number }> = ({ i, y, v, o, color = C.ink, border, fill, size = 56 }) =>
  o <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: COL0 + i * COLW, top: y, width: COLW - 12, height: 84, boxSizing: 'border-box', borderRadius: 18, border: border ? `6px solid ${border}` : `3px solid ${C.line}`, background: fill ?? C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: o, transform: `scale(${0.8 + 0.2 * Math.min(1, o)})` }}>{v}</div>
  );

const Sol2Board: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = { head: 190, keep: 290, roll: 390, best: 490 };
  const tab = ease(f, 6, 14);
  const l2 = vis(f, at(scene, 1, 0.1), at(scene, 4, 0.0));
  const l5 = ease(f, at(scene, 4, 0.55), 12);
  const l6 = vis(f, at(scene, 5, 0.1), at(scene, 6, 0.0));
  const l7 = vis(f, at(scene, 6, 0.0), at(scene, 7, 0.0));
  const l8 = ease(f, at(scene, 7, 0.1), 14);
  const rollO = (i: number) => ease(f, at(scene, 3, 0.1 + i * 0.07), 10);
  const keepO = (i: number) => ease(f, at(scene, 2, 0.35 + i * 0.1), 10);
  const bestO = (i: number) => ease(f, at(scene, 4, 0.15 + i * 0.07), 10);
  const circ = ease(f, at(scene, 4, 0.1), 14);
  return (
    <>
      <P x={COL0} y={118} o={tab}><div style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>everything out of 216</div></P>
      {range(6).map((i) => <Die key={i} x={COL0 + i * COLW + (COLW - 12) / 2} y={Y.head + 40} size={72} n={i + 1} color={ALICE} o={tab} />)}
      <P x={80} y={Y.head + 8} o={tab}><div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>Alice's first roll</div></P>
      <P x={80} y={Y.keep + 14} o={tab}><div style={{ fontSize: 44, fontWeight: 900, color: ALICE }}>Keep</div></P>
      <P x={80} y={Y.roll + 14} o={tab}><div style={{ fontSize: 44, fontWeight: 900, color: BOB }}>Roll again</div></P>
      <P x={80} y={Y.best + 14} o={tab}><div style={{ fontSize: 44, fontWeight: 900 }}>Best</div></P>
      {range(6).map((i) => (
        <div key={i}>
          <BoardCell i={i} y={Y.keep} v={KEEP6[i]} o={keepO(i)} color={ALICE} border={circ > 0.5 && i >= 3 ? ALICE : undefined} fill={circ > 0.5 && i >= 3 ? C.primarySoft : undefined} />
          <BoardCell i={i} y={Y.roll} v={91} o={rollO(i)} color={BOB} border={circ > 0.5 && i < 3 ? BOB : undefined} fill={circ > 0.5 && i < 3 ? C.violetSoft : undefined} />
          <BoardCell i={i} y={Y.best} v={BEST[i]} o={bestO(i)} color={C.ink} border={C.amber} />
        </div>
      ))}
      <P x={COL0 + 6 * COLW + 10} y={Y.best + 6} o={l5} up><Tex tex={T`=735`} size={64} /></P>
      <P x={80} y={630} o={l2} up>
        <Tex tex={T`\dfrac{a^2}{36}=\dfrac{a^2\times6}{36\times6}=\dfrac{6a^2}{216}`} size={60} />
      </P>
      <P x={960} y={630} center o={l6} up><Tex tex={T`\dfrac{735}{6\times216}=\dfrac{735}{1296}`} size={72} /></P>
      <P x={960} y={630} center o={l7} up>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <Tex tex={T`\dfrac{735\div3}{1296\div3}=\dfrac{245}{432}`} size={72} />
          <CheckMark x={0} y={0} o={0} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: C.primarySoft, border: `5px solid ${C.green}`, borderRadius: 999, padding: '8px 30px 8px 18px', fontSize: 54, fontWeight: 900, color: C.green }}>
            <svg width={56} height={56} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            matches!
          </div>
        </div>
      </P>
      <Card x={300} y={650} w={1320} h={150} border={C.amber} style={{ opacity: l8, transform: `translateY(${(1 - l8) * 20}px)` }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>
          Every choice has a score → take the bigger one
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; letter: string; tex: string; o: number; on: number; sub: string }> = ({ y, letter, tex, o, on, sub }) =>
  o <= 0.01 ? null : (
    <Card x={70} y={y} w={560} h={165} border={RED} style={{ opacity: o * (0.55 + 0.45 * on), transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.03 * on})`, background: on > 0.5 ? '#fff5f5' : C.card }}>
      <div style={{ position: 'absolute', left: 24, top: 49, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 110, top: 0, bottom: 0, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}><Tex tex={tex} size={48} /></div>
      <div style={{ position: 'absolute', left: 340, top: 0, bottom: 0, width: 200, display: 'flex', alignItems: 'center', fontSize: 38, fontWeight: 800, color: RED, lineHeight: 1.15 }}>{sub}</div>
    </Card>
  );

const MiniRow: React.FC<{ x: number; y: number; vals: (number | string)[]; o: (i: number) => number; hi?: number; hiColor?: string; label?: string; w?: number }> = ({ x, y, vals, o, hi, hiColor = RED, label, w = 150 }) => (
  <>
    {label && <P x={x} y={y - 54}><div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>{label}</div></P>}
    {vals.map((v, i) => (
      <div key={i} style={{ position: 'absolute', left: x + i * w, top: y, width: w - 12, height: 80, boxSizing: 'border-box', borderRadius: 16, border: `${hi === i ? 6 : 3}px solid ${hi === i ? hiColor : C.line}`, background: hi === i ? '#fdeaea' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: hi === i ? hiColor : C.ink, opacity: o(i) }}>{v}</div>
    ))}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0.1) => ease(f, at(scene, i, t), 12);
  const win = (a: number, b: number) => vis(f, at(scene, a, 0.05), b >= 8 ? undefined : at(scene, b, 0.0));
  const on = (a: number, b: number) => vis(f, at(scene, a, 0.0), b >= 8 ? undefined : at(scene, b, 0.0), 8);
  const X = 700;
  const end = L(7, 0.05);
  return (
    <>
      <TrapCard y={115} letter="A" tex={T`\dfrac{91}{216}`} sub="always keeps" o={L(0, 0)} on={on(0, 1)} />
      <TrapCard y={300} letter="B" tex={T`\dfrac{187}{432}`} sub="Bob's chance" o={L(1, 0)} on={on(1, 3)} />
      <TrapCard y={485} letter="C" tex={T`\dfrac{349}{648}`} sub="keeps a 3" o={L(3, 0)} on={on(3, 5)} />
      <TrapCard y={670} letter="D" tex={T`\dfrac{365}{648}`} sub="rerolls a 4" o={L(5, 0)} on={on(5, 7)} />
      {/* A */}
      <div style={{ opacity: win(0, 1) }}>
        <P x={X} y={130}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>A: always keeps her first roll</div></P>
        <MiniRow x={X} y={260} vals={KEEP6} o={(i) => ease(f, at(scene, 0, 0.3 + i * 0.07), 8)} label="keep scores (out of 216)" />
        <P x={X} y={420} o={ease(f, at(scene, 0, 0.8), 12)} up><Tex tex={T`=\dfrac{91}{216}`} size={72} /></P>
      </div>
      {/* B */}
      <div style={{ opacity: win(1, 3) }}>
        <P x={X} y={130}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>B: that is Bob's chance of winning</div></P>
        <P x={X} y={290} o={ease(f, at(scene, 2, 0.2), 12)} up><Tex tex={T`432-245=187`} size={72} /></P>
        <P x={X} y={420} o={ease(f, at(scene, 2, 0.6), 12)} up><div style={{ fontSize: 52, fontWeight: 900, color: BOB }}>Who are you rooting for?</div></P>
      </div>
      {/* C */}
      <div style={{ opacity: win(3, 5) }}>
        <P x={X} y={130}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>C: she also keeps a 3</div></P>
        <MiniRow x={X} y={260} vals={[91, 91, 54, 96, 150, 216]} hi={2} o={(i) => ease(f, at(scene, 4, 0.1 + i * 0.07), 8)} label="best scores, the 3 swapped to 54" />
        <P x={X} y={400} o={ease(f, at(scene, 4, 0.55), 12)} up><Tex tex={T`91+91+54+96+150+216=698`} size={56} /></P>
        <P x={X} y={520} o={ease(f, at(scene, 4, 0.8), 12)} up><Tex tex={T`\dfrac{698}{1296}=\dfrac{349}{648}`} size={64} /></P>
      </div>
      {/* D */}
      <div style={{ opacity: win(5, 7) }}>
        <P x={X} y={130}><div style={{ fontSize: 48, fontWeight: 900, color: RED }}>D: she rerolls a 4</div></P>
        <MiniRow x={X} y={260} vals={[91, 91, 91, 91, 150, 216]} hi={3} o={(i) => ease(f, at(scene, 6, 0.1 + i * 0.07), 8)} label="best scores, the 4 swapped to 91" />
        <P x={X} y={400} o={ease(f, at(scene, 6, 0.55), 12)} up><Tex tex={T`91+91+91+91+150+216=730`} size={56} /></P>
        <P x={X} y={520} o={ease(f, at(scene, 6, 0.8), 12)} up><Tex tex={T`\dfrac{730}{1296}=\dfrac{365}{648}`} size={64} /></P>
      </div>
      {/* number line */}
      <div style={{ opacity: end }}>
        <P x={X} y={130}><div style={{ fontSize: 48, fontWeight: 900 }}>out of 1296, the totals are close</div></P>
        <div style={{ position: 'absolute', left: X + 20, top: 380, width: 1100, height: 8, borderRadius: 4, background: C.ink, opacity: 0.35 }} />
        {[[698, RED, 'up'], [730, RED, 'down'], [735, C.green, 'up']].map(([v, col, pos]) => {
          const px = X + 20 + ((v as number) - 690) * (1100 / 50);
          return (
            <div key={v as number}>
              <div style={{ position: 'absolute', left: px - 10, top: 360, width: 20, height: 48, borderRadius: 10, background: col as string }} />
              <P x={px} y={pos === 'up' ? 280 : 420} center><div style={{ fontSize: 64, fontWeight: 900, color: col as string }}>{v as number}</div></P>
            </div>
          );
        })}
        <P x={X + 20 + 45 * 22 - 40} y={200} center o={ease(f, at(scene, 7, 0.6), 12)} up><div style={{ fontSize: 48, fontWeight: 900, color: C.green }}>best rule: 735</div></P>
        <P x={X + 20} y={600} o={ease(f, at(scene, 7, 0.75), 12)} up><div style={{ fontSize: 56, fontWeight: 900, color: BOB }}>So compare exactly!</div></P>
      </div>
    </>
  );
};

// ---------- variant ----------
const D4Face: React.FC<{ x: number; y: number; n: number; o: number; size?: number; color?: string }> = ({ x, y, n, o, size = 200, color = ALICE }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>
    <svg width={size} height={size} viewBox="0 0 200 200">
      <path d="M100 14 L186 178 L14 178 Z" fill={C.card} stroke={color} strokeWidth={8} strokeLinejoin="round" />
      <text x={100} y={142} fontSize={84} fontWeight={900} fill={color} textAnchor="middle">{n}</text>
    </svg>
  </div>
);

const VariantCard: React.FC<{ f: number; start?: number }> = ({ f, start = 0 }) => (
  <>
    <P x={960} y={120} center o={ease(f, start, 12)}><div style={{ fontSize: 56, fontWeight: 900 }}>Same game, a <span style={{ color: BOB }}>four-sided</span> die</div></P>
    {[1, 2, 3, 4].map((n, i) => <D4Face key={n} x={360 + i * 240} y={400} n={n} o={ease(f, start + 8 + i * 5, 10)} color={i % 2 ? BOB : ALICE} />)}
    <Card x={1290} y={250} w={580} h={290} style={{ opacity: ease(f, start + 20, 14), padding: '30px 30px' }}>
      <div style={{ fontSize: 42, fontWeight: 800, lineHeight: 1.5 }}>
        <div>• one extra roll each</div>
        <div>• Bob sees Alice's roll</div>
        <div><span style={{ color: ALICE }}>tie → Alice</span></div>
      </div>
    </Card>
    <P x={960} y={620} center o={ease(f, start + 30, 14)} up><Tex tex={T`P(\text{Alice wins})=\;?`} size={80} /></P>
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return <VariantCard f={f} start={at(scene, 0, 0.1)} />;
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <P x={640} y={120} center><div style={{ fontSize: 56, fontWeight: 900 }}>Same game, a <span style={{ color: BOB }}>four-sided</span> die</div></P>
    {[1, 2, 3, 4].map((n, i) => <D4Face key={n} x={170 + i * 150 * 1.0 + i * 70} y={370} n={n} o={1} size={190} color={i % 2 ? BOB : ALICE} />)}
    <P x={640} y={520} center><Tex tex={T`P(\text{Alice wins})=\;?`} size={72} /></P>
    <Chip x={640} y={690} color={ALICE} solid center size={48} o={1}>tie → Alice</Chip>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const V4COL = 200;
const V4X0 = 620;
const Sol4: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, 4, 12);
  const l0 = at(scene, 0, 0.3);
  const aMark = ease(f, l0, 12);
  const l2 = at(scene, 2, 0.05);
  const keep = [2, 8, 18, 32];
  const best = [15, 15, 18, 32];
  const rowKeep = (i: number) => ease(f, at(scene, 2, 0.55 + i * 0.1), 10);
  const rowRoll = (i: number) => ease(f, at(scene, 3, 0.1 + i * 0.07), 10);
  const rowBest = (i: number) => ease(f, at(scene, 4, 0.1 + i * 0.08), 10);
  const Y = { head: 548, keep: 595, roll: 675, best: 755 };
  const split = ease(f, at(scene, 3, 0.55), 12);
  const reveal = at(scene, 5, 0.74);
  const cell = (i: number, y: number, v: number | string, o: number, col: string, hi?: string) =>
    o > 0.01 && (
      <div style={{ position: 'absolute', left: V4X0 + i * V4COL, top: y, width: V4COL - 12, height: 70, boxSizing: 'border-box', borderRadius: 16, border: hi ? `6px solid ${hi}` : `3px solid ${C.line}`, background: hi ? `${hi}22` : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: o }}>{v}</div>
    );
  const f0 = vis(f, l0, l2);
  const f1 = vis(f, at(scene, 1, 0.1), l2);
  const f2 = ease(f, l2, 12);
  const f4 = ease(f, at(scene, 4, 0.7), 12);
  return (
    <>
      <Grid6 n={4} cell={72} ox={170} oy={190} shade={(c, r) => (c < 3 && r < 3 ? aMark : 0)} reveal={(c, r) => ease(f, 4 + (c + r) * 2, 10)} showLabels={g} />
      <P x={170} y={500} o={aMark} up><Tex tex={T`a=3:\ 9\text{ of }16`} size={48} color={ALICE} /></P>
      <P x={620} y={112} o={f0} up><Tex tex={T`P(\text{Alice wins}\mid a)=\dfrac{a^2}{16}`} size={60} /></P>
      <P x={620} y={325} o={f1} up><Tex tex={T`\dfrac{1+4+9+16}{4\times16}=\dfrac{30}{64}=\dfrac{15}{32}`} size={60} color={BOB} /></P>
      <P x={620} y={112} o={f2} up><Tex tex={T`\dfrac{a^2}{16}=\dfrac{2a^2}{32}`} size={60} /></P>
      <P x={620} y={300} o={f4} up>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <Tex tex={T`\dfrac{80}{4\times32}=\dfrac{80}{128}`} size={60} />
          <span style={{ opacity: ease(f, reveal, 8), transform: `scale(${0.7 + 0.3 * pop(f, reveal)})` }}>
            <Tex tex={T`=\dfrac{5}{8}`} size={84} color={C.green} />
          </span>
        </div>
      </P>
      {range(4).map((i) => <Die key={i} x={V4X0 + i * V4COL + (V4COL - 12) / 2} y={Y.head} size={56} n={i + 1} color={ALICE} o={f2} />)}
      <P x={170} y={Y.keep + 10} o={f2}><div style={{ fontSize: 40, fontWeight: 900, color: ALICE }}>Keep</div></P>
      <P x={170} y={Y.roll + 10} o={ease(f, at(scene, 3, 0.05), 12)}><div style={{ fontSize: 40, fontWeight: 900, color: BOB }}>Roll again</div></P>
      <P x={170} y={Y.best + 10} o={ease(f, at(scene, 4, 0.05), 12)}><div style={{ fontSize: 40, fontWeight: 900 }}>Best</div></P>
      {range(4).map((i) => (
        <div key={i}>
          {cell(i, Y.keep, keep[i], rowKeep(i), ALICE, split > 0.5 && i >= 2 ? ALICE : undefined)}
          {cell(i, Y.roll, 15, rowRoll(i), BOB, split > 0.5 && i < 2 ? BOB : undefined)}
          {cell(i, Y.best, best[i], rowBest(i), C.ink, C.amber)}
        </div>
      ))}
      <P x={V4X0 + 4 * V4COL + 10} y={Y.roll - 6} o={split} up><div style={{ fontSize: 40, fontWeight: 900, color: BOB, lineHeight: 1.2 }}>1, 2: roll again<br /><span style={{ color: ALICE }}>3, 4: keep</span></div></P>
      <P x={V4X0 + 4 * V4COL + 10} y={Y.best + 2} o={ease(f, at(scene, 4, 0.6), 12)} up><Tex tex={T`=80`} size={56} /></P>
      <Confetti x={1100} y={380} start={reveal} seed={9} />
      <Chime from={at(scene, 5, 1.0)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={260} y={170} w={1400} h={190} border={ALICE} style={{ opacity: ease(f, at(scene, 0, 0.1), 14), transform: `translateY(${(1 - ease(f, at(scene, 0, 0.1), 14)) * 24}px)` }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900 }}>Solve the <span style={{ color: ALICE, margin: '0 16px' }}>LAST</span> player first</div>
      </Card>
      <Card x={260} y={430} w={1400} h={300} border={BOB} style={{ opacity: ease(f, at(scene, 1, 0.1), 14), transform: `translateY(${(1 - ease(f, at(scene, 1, 0.1), 14)) * 24}px)` }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 50px', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
          <div>
            Compare <span style={{ color: ALICE }}>keeping</span> with the <span style={{ color: BOB }}>average of rolling again</span> → take the better one
          </div>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bob': Sol1Bob,
  'sol1-grid': Sol1Grid,
  'sol1-reroll': Sol1Reroll,
  'sol1-compare': Sol1Compare,
  'sol1-total': Sol1Total,
  'sol2-board': Sol2Board,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': Sol4,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Alice's 3, a purple arrow to a dashed "?" die. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Stay or', <span style={{ color: BOB }}>Risk It?</span>, <div style={{ height: 120 }} />]}>
    <div style={{ position: 'relative', width: 700, height: 600 }}>
      <Die x={190} y={300} size={320} n={3} color={ALICE} />
      <Die x={555} y={380} size={230} n={0} color={BOB} />
      <svg width={700} height={600} viewBox="0 0 700 600" style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M230 130 C 330 20, 520 20, 560 200" stroke={BOB} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M520 170 L562 232 L612 166" stroke={BOB} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void Text;
