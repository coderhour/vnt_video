import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { Mark, Text, Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-first-ace-52-cards';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOLD = '#f59e0b';
const GOLD_D = '#c97f06';
const PALE = '#dbe3ee';
const PALE_B = '#9aa7b8';
const JOK = '#7b61ff';
const GRN = '#0cc281';
const RED = '#c62828';
const REDT = '#ef4343';
const BLU = '#3c83f6';
const GREY = '#b5bac6';
const INK = '#333333';
const VIO_T = '#5b3fe0';
const GREEN_T = '#119c47';

const pulse = (f: number, a: number, d = 24) => Math.sin(Math.PI * Math.max(0, Math.min(1, (f - a) / d)));
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- suits and cards ----------
type Suit = 'H' | 'S' | 'D' | 'C';
const SuitSvg: React.FC<{ s: Suit; size: number }> = ({ s, size }) => {
  const red = s === 'H' || s === 'D';
  const fill = red ? RED : INK;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {s === 'H' && <path d="M50 92 C10 62 0 37 0 24 C0 10 12 2 25 2 C37 2 46 9 50 18 C54 9 63 2 75 2 C88 2 100 10 100 24 C100 37 90 62 50 92Z" fill={fill} />}
      {s === 'S' && <path d="M50 0 C90 30 100 55 100 68 C100 82 88 90 75 90 C63 90 54 83 50 74 C52 85 56 95 66 100 L34 100 C44 95 48 85 50 74 C46 83 37 90 25 90 C12 90 0 82 0 68 C0 55 10 30 50 0Z" fill={fill} />}
      {s === 'D' && <polygon points="50,0 92,50 50,100 8,50" fill={fill} />}
      {s === 'C' && (
        <g fill={fill}>
          <circle cx={50} cy={28} r={23} />
          <circle cx={26} cy={62} r={23} />
          <circle cx={74} cy={62} r={23} />
          <polygon points="50,45 36,100 64,100" />
        </g>
      )}
    </svg>
  );
};

/** Big playing card: rank + suit face, or the violet back. */
const PlayCard: React.FC<{ x: number; y: number; w?: number; h?: number; rank?: string; suit?: Suit; back?: boolean; sx?: number; op?: number }> = ({ x, y, w = 150, h = 210, rank, suit, back, sx = 1, op = 1 }) => {
  const r = w * 0.107;
  const p = w * 0.05;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: op, transform: `scaleX(${sx})` }}>
      {back ? (
        <div style={{ width: w, height: h, borderRadius: r, boxSizing: 'border-box', border: `${w * 0.04}px solid #fff`, background: `repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0 ${p}px, transparent ${p}px ${p * 2}px), ${C.violet}`, boxShadow: '0 0 0 2px #5a43d6, 0 4px 12px rgba(30,40,80,0.18)' }} />
      ) : (
        <div style={{ position: 'relative', width: w, height: h, borderRadius: r, boxSizing: 'border-box', background: '#fff', border: `${Math.max(2, w * 0.016)}px solid #333`, boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>
          <div style={{ position: 'absolute', left: w * 0.1, top: h * 0.04, fontSize: w * 0.3, fontWeight: 900, lineHeight: 1.1, color: suit === 'H' || suit === 'D' ? RED : INK }}>{rank}</div>
          <div style={{ position: 'absolute', left: '50%', top: '56%', transform: 'translate(-50%,-50%)', lineHeight: 0 }}>{suit && <SuitSvg s={suit} size={w * 0.5} />}</div>
        </div>
      )}
    </div>
  );
};

type K = 'o' | 'A' | 'J' | '7' | 'D' | 'R' | 'B';
/** Mini card centred on (cx, cy). o = other (pale), A = ace (gold), J = joker (purple star), 7 = seven of hearts. */
const MC: React.FC<{ cx: number; cy: number; w: number; h: number; kind: K; rot?: number; ring?: string; op?: number; sc?: number; z?: number }> = ({ cx, cy, w, h, kind, rot = 0, ring, op = 1, sc = 1, z }) => {
  if (op <= 0) return null;
  const bg = kind === 'A' ? GOLD : kind === 'J' ? JOK : kind === '7' ? '#fff' : kind === 'R' ? REDT : kind === 'B' ? BLU : kind === 'D' ? JOK : PALE;
  const bd = kind === 'A' ? GOLD_D : kind === 'J' ? '#5a43d6' : kind === '7' ? INK : kind === 'R' ? '#b92d2d' : kind === 'B' ? '#2c63c4' : PALE_B;
  const rw = Math.max(2, Math.min(5, w * 0.06));
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', background: bg, border: `${rw}px solid ${bd}`, borderRadius: Math.max(3, w * 0.12), opacity: op, transform: `rotate(${rot}deg) scale(${sc})`, boxShadow: ring ? `0 0 0 ${Math.max(3, w * 0.12)}px ${ring}` : undefined, zIndex: z, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {kind === 'A' && <span style={{ fontSize: w * 0.78, fontWeight: 900, color: '#4a2f00', lineHeight: 1 }}>A</span>}
      {kind === '7' && <span style={{ fontSize: w * 0.46, fontWeight: 900, color: RED, lineHeight: 1, whiteSpace: 'nowrap' }}>7♥</span>}
      {kind === 'J' && (
        <svg width={w * 0.7} height={w * 0.7} viewBox="0 0 100 100">
          <polygon points="50,4 62,38 98,38 69,60 80,95 50,74 20,95 31,60 2,38 38,38" fill="#fff" />
        </svg>
      )}
    </div>
  );
};

// ---------- the row of 52 ----------
const ACES = [4, 15, 27, 45];
const cx52 = (k: number) => 144 + 32 * (k - 1);
type St = { kind?: K; w?: number; h?: number; pos?: number; dx?: number; dy?: number; ring?: string; op?: number; sc?: number; z?: number };
const Row52: React.FC<{ y?: number; aces?: number[]; showAt?: (k: number) => number; goldAt?: number; st?: (k: number, f: number) => St; op?: number }> = ({ y = 330, aces = ACES, showAt, goldAt = -1, st, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(52).map((i) => {
        const k = i + 1;
        const ace = aces.includes(k);
        const gp = ace && goldAt >= 0 ? ease(f, goldAt, 10) : 0;
        const base: St = { kind: ace && gp > 0.3 ? 'A' : 'o', w: 28, h: 44 + (ace ? 20 * gp : 0) };
        const m = { ...base, ...(st ? st(k, f) : {}) };
        const sh = showAt ? ease(f, showAt(k), 8) : 1;
        const pos = m.pos ?? k;
        return <MC key={k} cx={cx52(pos) + (m.dx ?? 0)} cy={y + (m.dy ?? 0)} w={m.w!} h={m.h!} kind={m.kind!} ring={m.ring} op={(m.op ?? 1) * sh * op} sc={m.sc} z={m.z} />;
      })}
    </>
  );
};

const spans52 = (r: [number, number][]): [number, number][] => r.map(([a, b]) => [cx52(a) - 14, cx52(b) + 14]);
const GAPS: [number, number][] = [[1, 3], [5, 14], [16, 26], [28, 44], [46, 52]];

/** Brackets under a row: a bracket per span, a value (text or Tex) below it and, optionally, a name ("gap 1") a line lower. */
const Brackets: React.FC<{ spans: [number, number][]; y: number; bAt: number[]; vals?: string[]; nAt?: number[]; names?: string[] | null; tex?: boolean; op?: number; color?: string; colors?: string[]; numSize?: number }> = ({ spans, y, bAt, vals, nAt, names, tex, op = 1, color = INK, colors, numSize = 56 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <g opacity={op}>
          {spans.map(([x1, x2], g) => {
            const p = ease(f, bAt[g], 12);
            if (p <= 0) return null;
            const c = colors?.[g] ?? color;
            return <path key={g} d={`M${x1} ${y - 12} V${y} H${x2} V${y - 12}`} stroke={c} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={p} />;
          })}
        </g>
      </Stage>
      <div style={{ opacity: op }}>
      {vals && spans.map(([x1, x2], g) => {
        const a = nAt?.[g] ?? bAt[g];
        const c = (x1 + x2) / 2;
        return (
          <div key={g} style={{ position: 'absolute', left: c - 100, top: y + (tex ? 24 : 4), width: 200, textAlign: 'center', fontSize: numSize, fontWeight: 900, color: colors?.[g] ?? INK, whiteSpace: 'nowrap', ...fadeUp(f, a, 10) }}>
            {tex ? <Tex tex={vals[g]} size={numSize} /> : vals[g]}
          </div>
        );
      })}
      {names !== null && spans.map(([x1, x2], g) => {
        const c = (x1 + x2) / 2;
        return (
          <div key={g} style={{ position: 'absolute', left: c - 100, top: y + 4 + (vals ? 84 : 0), width: 200, textAlign: 'center', fontSize: 36, fontWeight: 800, color: colors?.[g] ?? C.muted, whiteSpace: 'nowrap', ...fadeUp(f, bAt[g], 10) }}>
            {(names ?? [])[g] ?? `gap ${g + 1}`}
          </div>
        );
      })}
      </div>
    </>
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
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, at: a, bg = C.violet, color = '#fff', border, size = 40, children, style }) => {
  const f = useCurrentFrame();
  const s = pop(f, a);
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, textAlign: 'center', background: bg, color, borderRadius: h ? 28 : 999, padding: h ? 0 : '6px 0', fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CheckMark: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at: a, size = 70 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, opacity: ease(f, a, 8) }}>
      <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
};

/** Centred maths line, full width. */
const TC: React.FC<{ y: number; at: number; tex: string; size?: number; color?: string; cx?: number; op?: number }> = ({ y, at: a, tex, size = 64, color, cx = 960, op = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 900, top: y, width: 1800, textAlign: 'center', whiteSpace: 'nowrap', opacity: op, ...fadeUp(f, a, 12), ...(op < 1 ? { opacity: op * ease(f, a, 12) } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const CHOICES = ['\\dfrac{48}{5}', '\\dfrac{52}{5}', '\\dfrac{53}{5}', '\\dfrac{49}{4}', '\\dfrac{53}{4}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseOn?: boolean }> = ({ x, y, start, pulseOn }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', gap: 10, background: C.card, color: C.ink, borderRadius: 18, padding: '14px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + (pulseOn ? 0.12 * pulse(f, start(i), 22) : 0)})` }}>
          <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={52} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fl = L(0, 0.5);
  // card 4: mid-flip (back) until L0, then it turns over to the nine of diamonds
  let sx = 0.6;
  let back = true;
  if (f >= fl) {
    const a = ease(f, fl, 6);
    const b = ease(f, fl + 6, 10);
    back = a < 1;
    sx = back ? 0.6 * (1 - a) : b;
    if (f >= fl + 6) back = false;
  }
  return (
    <>
      <div style={{ position: 'absolute', left: 250, top: 150, width: 1150, height: 520, borderRadius: 60, background: '#d9f2e6', border: '6px solid #b5e3cd' }} />
      {[2, 1, 0].map((i) => (
        <PlayCard key={i} x={480 - i * 4} y={400 - i * 4} back />
      ))}
      <PlayCard x={740} y={400} rank="K" suit="S" />
      <PlayCard x={910} y={400} rank="7" suit="H" />
      <PlayCard x={1080} y={400} rank="2" suit="C" />
      <PlayCard x={1250} y={400} rank="9" suit="D" back={back} sx={Math.max(0.02, sx)} />
      <Text x={1450} y={250} w={420} size={52} weight={900} style={fadeUp(f, L(1, 0.1))}>How many flips?</Text>
      <Text x={1450} y={340} w={420} size={190} weight={900} color={C.violet} style={fadeUp(f, L(1, 0.3))}>?</Text>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const P: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
    const on = ease(f, L(from, 0), 8) * (1 - ease(f, L(to + 1, 0), 8));
    return <div style={{ margin: '0 -16px', padding: '4px 16px', borderRadius: 16, background: `rgba(123,97,255,${0.13 * on})`, boxShadow: `inset 6px 0 0 rgba(123,97,255,${on})` }}>{children}</div>;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1060, height: 440, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '24px 40px', display: 'flex', flexDirection: 'column', gap: 18, fontSize: 42, fontWeight: 700, lineHeight: 1.28 }}>
        <P from={0} to={1}>
          A standard <Mark on={L(0, 0.55)}>52-card deck</Mark> is shuffled and cards are turned over one at a time until the <Mark on={L(1, 0.6)}>first ace</Mark> appears.
        </P>
        <P from={2} to={2}>
          What is the <Mark on={L(2, 0.45)}>expected number</Mark> of cards turned over, <Mark on={L(2, 0.8)}>including the ace</Mark>?
        </P>
      </div>
      {[2, 1, 0].map((i) => (
        <PlayCard key={i} x={1330 - i * 4} y={290 - i * 4} w={170} h={238} back />
      ))}
      <div style={{ position: 'absolute', left: 1560 - 85, top: 290 - 119, width: 170, height: 238, borderRadius: 18, background: GOLD, border: `5px solid ${GOLD_D}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: '#4a2f00', opacity: ease(f, L(1, 0.55), 10), transform: `scale(${Math.min(1.06, pop(f, L(1, 0.55)))})` }}>A</div>
      <ChoiceRow x={90} y={640} start={(i) => (i < 3 ? L(3, 0.28 + i * 0.22) : L(4, 0.25 + (i - 3) * 0.3))} pulseOn />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const card = (k: number, ace: boolean, x: number, y: number, at0: number) => (
    <MC key={`${y}-${k}`} cx={x} cy={y} w={52} h={ace ? 88 : 72} kind={ace ? 'A' : 'o'} op={ease(f, at0 + k * 1.5, 8)} />
  );
  return (
    <>
      <Text x={100} y={140} w={1500} size={56} weight={900} color={VIO_T} style={fadeUp(f, L(0, 0.2))}>expected = average over many shuffles</Text>
      <div style={{ opacity: ease(f, L(1, 0.04), 8) }}>
        <Text x={60} y={278} w={220} size={36} weight={800} color={C.muted}>shuffle 1</Text>
      </div>
      {range(4).map((k) => card(k, k === 3, 300 + k * 60 + 26, 300, L(1, 0.04)))}
      <Chip x={590} y={268} w={230} h={64} at={L(1, 0.64)} bg={C.card} color={C.ink} border={GREY} size={38}>4 cards</Chip>
      <div style={{ opacity: ease(f, L(1, 0.7), 8) }}>
        <Text x={60} y={458} w={220} size={36} weight={800} color={C.muted}>shuffle 2</Text>
      </div>
      {range(19).map((k) => card(k, k === 18, 300 + k * 60 + 26, 480, L(1, 0.7)))}
      <Chip x={1450} y={448} w={260} h={64} at={L(1, 0.94)} bg={C.card} color={C.ink} border={GREY} size={38}>19 cards</Chip>
      <Chip x={300} y={640} w={380} h={84} at={L(2, 0.22)} bg={GOLD} color="#4a2f00" size={44}>4 aces</Chip>
      <Chip x={740} y={640} w={560} h={84} at={L(2, 0.45)} bg={C.card} color={C.ink} border={PALE_B} size={44}>48 other cards</Chip>
    </>
  );
};

const makePause = (prompt: string[], choices: boolean, decks: 'full' | 'ten'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {prompt.map((p, i) => (
        <Text key={i} x={120} y={150 + i * 80} w={1150} size={54} weight={800} style={fadeUp(f, 6 + i * 8)}>{p}</Text>
      ))}
      {decks === 'full'
        ? range(6).map((i) => <PlayCard key={i} x={175 + i * 130} y={520} w={110} h={155} back />)
        : range(10).map((i) => <MC key={i} cx={175 + i * 112} cy={520} w={90} h={126} kind={i === 1 || i === 5 || i === 8 ? 'R' : 'B'} />)}
      {choices && <ChoiceRow x={90} y={660} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

// ---- solution 1 ----
const Sol1Gaps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const bAt = [0.08, 0.3, 0.4, 0.5, 0.72].map((t) => L(2, t));
  const nAt = [0.38, 0.48, 0.56, 0.68, 0.86].map((t) => L(3, t));
  const nGaps = bAt.filter((a) => f >= a).length;
  const tag = f >= L(5, 0.1);
  return (
    <>
      <Row52 showAt={(k) => L(0, 0.08) + k * 0.6} goldAt={L(1, 0.35)} st={(k, f2) => (tag ? { op: k <= 4 ? 1 : 0.3, ring: k <= 4 ? GRN : undefined } : {})} />
      <LB x={100} y={215} at={L(0, 0.5)} size={40} w={700}>one shuffle of the deck</LB>
      <Brackets spans={spans52(GAPS)} y={382} bAt={bAt} vals={['3', '10', '11', '17', '7']} nAt={nAt} />
      {nGaps > 0 && (
        <Chip x={1480} y={170} w={380} h={84} at={bAt[0]} bg={C.card} color={C.ink} border={nGaps === 5 ? C.violet : GREY} size={46}>
          {nGaps} {nGaps === 1 ? 'gap' : 'gaps'}
        </Chip>
      )}
      <TC y={545} at={L(4, 0.1)} tex="3+10+11+17+7" size={64} cx={720} />
      <TC y={545} at={L(4, 0.55)} tex="=48" size={64} cx={1130} color={GREEN_T} />
      <Chip x={430} y={705} w={1060} h={84} at={L(5, 0.3)} bg={C.card} color={C.ink} border={GRN} size={44}>flipped: gap 1 + the ace</Chip>
    </>
  );
};

const TINY: { s: string; g: [number, number, number] }[] = [
  { s: 'AAoo', g: [0, 0, 2] },
  { s: 'AoAo', g: [0, 1, 1] },
  { s: 'AooA', g: [0, 2, 0] },
  { s: 'oAAo', g: [1, 0, 1] },
  { s: 'oAoA', g: [1, 1, 0] },
  { s: 'ooAA', g: [2, 0, 0] },
];
const Sol1Tiny: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const gone = ease(f, L(1, 0), 8);
  const colX = [980, 1260, 1540];
  const sums = [4, 4, 4];
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        {range(4).map((i) => {
          const ace = 'oAAo'[i] === 'A';
          return <MC key={i} cx={200 + i * 130} cy={ace ? 330 : 330} w={96} h={ace ? 176 : 130} kind={ace ? 'A' : 'o'} op={ease(f, 4 + i * 4, 8)} />;
        })}
        <Stage>
          {[[152, 248], [380, 412], [542, 638]].map(([x1, x2], g) => {
            const bAt = L(0, 0.55 + g * 0.12);
            return <path key={g} d={`M${x1} 450 V462 H${x2} V450`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" opacity={ease(f, bAt, 12)} />;
          })}
        </Stage>
        <LB x={200} y={480} at={L(0, 0.55)} size={36} w={200} align="center" color={C.muted}>gap 1</LB>
        <LB x={396} y={535} at={L(0, 0.67)} size={36} w={200} align="center" color={C.muted}>gap 2</LB>
        <LB x={590} y={480} at={L(0, 0.79)} size={36} w={200} align="center" color={C.muted}>gap 3</LB>
      </div>
      <div style={{ opacity: ease(f, L(1, 0.02), 10) }}>
        {colX.map((x, g) => (
          <div key={g} style={{ position: 'absolute', left: x - 110, top: 120, width: 220, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.muted }}>gap {g + 1}</div>
        ))}
        {TINY.map((row, i) => {
          const a = L(1, 0.1 + i * 0.13);
          const y = 190 + i * 90;
          return (
            <div key={i} style={{ opacity: ease(f, a, 10) }}>
              {range(4).map((j) => {
                const ace = row.s[j] === 'A';
                return <MC key={j} cx={190 + j * 62} cy={y + 35} w={46} h={ace ? 68 : 56} kind={ace ? 'A' : 'o'} />;
              })}
              {row.g.map((v, g) => (
                <div key={g} style={{ position: 'absolute', left: colX[g] - 60, top: y + 2, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: '66px', color: v === 0 ? GREY : INK }}>{v}</div>
              ))}
            </div>
          );
        })}
      </div>
      {sums.map((v, g) => (
        <div key={g} style={{ position: 'absolute', left: colX[g] - 60, top: 735, width: 120, textAlign: 'center', fontSize: 64, fontWeight: 900, color: GREEN_T, ...fadeUp(f, L(2, 0.3 + g * 0.12), 10) }}>{v}</div>
      ))}
      <div style={{ position: 'absolute', left: 870, top: 718, width: 1000, height: 6, background: C.line, opacity: ease(f, L(2, 0.25), 8) }} />
      <LB x={110} y={750} at={L(2, 0.25)} size={40} w={400}>column sums</LB>
      <Chip x={1590} y={380} w={300} h={120} at={L(2, 0.8)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={36}>same average</Chip>
    </>
  );
};

const Sol1Swap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const lift0 = ease(f, L(0, 0.35), 12);
  const m0 = L(1, 0.1);
  const mv = ease(f, m0, 40);
  const down = ease(f, m0 + 40, 12);
  const newPos = (k: number) => (k <= 3 ? k + 11 : k === 4 ? 11 : k <= 14 ? k - 4 : k);
  const spans2 = spans52([[1, 10], [12, 14], [16, 26], [28, 44], [46, 52]]);
  const y = 470;
  return (
    <>
      <Row52 y={y} goldAt={-1} st={(k) => ({ kind: ACES.includes(k) ? 'A' : 'o', h: ACES.includes(k) ? 64 : 44, pos: k + (newPos(k) - k) * mv, dy: -50 * lift0 * (1 - down) * (k <= 3 || (k >= 5 && k <= 14) ? 1 : 0), ring: k <= 3 && lift0 > 0.3 ? BLU : k >= 5 && k <= 14 && lift0 > 0.3 ? C.violet : undefined, z: k <= 14 ? 2 : 1 })} />
      <div style={{ opacity: ease(f, L(1, 0.05), 10) * 0.5 }}>
        <Row52 y={240} st={(k) => ({ kind: ACES.includes(k) ? 'A' : 'o', h: ACES.includes(k) ? 64 : 44 })} />
      </div>
      <LB x={100} y={140} at={L(1, 0.05)} size={40} w={500}>before</LB>
      <LB x={100} y={360} at={L(1, 0.3)} size={40} w={500} color={VIO_T}>after the swap</LB>
      <Brackets spans={spans52(GAPS)} y={y + 52} bAt={range(5).map((g) => L(0, 0.15 + g * 0.05))} vals={['3', '10', '11', '17', '7']} op={1 - ease(f, m0, 10)} />
      <Brackets spans={spans2} y={y + 52} bAt={range(5).map(() => m0 + 44)} vals={['10', '3', '11', '17', '7']} />
      <Chip x={1420} y={112} w={440} h={72} at={L(1, 0.55)} bg={C.card} color={C.ink} border={GRN} size={42}>just as likely</Chip>
      <div style={{ opacity: ease(f, L(2, 0.05), 10) * (1 - ease(f, L(3, 0), 8)) }}>
        <TC y={665} at={L(2, 0.05)} tex={'\\text{3 then 10}\\ \\rightleftarrows\\ \\text{10 then 3}'} size={64} />
      </div>
      {[[0, 1], [1, 2], [2, 3], [3, 4]].map(([a, b], i) => {
        const cA = (spans2[a][0] + spans2[a][1]) / 2;
        const cB = (spans2[b][0] + spans2[b][1]) / 2;
        return (
          <div key={i} style={{ position: 'absolute', left: (cA + cB) / 2 - 80, top: 655, width: 160, textAlign: 'center', ...fadeUp(f, L(3, 0.12 + i * 0.15), 10) }}>
            <Tex tex={'\\rightleftarrows'} size={64} color={C.violet} />
          </div>
        );
      })}
      <TC y={740} at={L(3, 0.7)} tex={'\\text{avg gap 1}=\\text{avg gap 2}=\\cdots=\\text{avg gap 5}'} size={52} />
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const r = pop(f, L(2, 0.58));
  return (
    <>
      <TC y={100} at={L(0, 0.12)} tex={'48\\div5=\\dfrac{48}{5}'} size={68} cx={600} />
      <LB x={600} y={270} at={L(0, 0.6)} size={40} w={900} color={C.muted} align="center">average cards in gap 1</LB>
      <MC cx={1300} cy={345} w={86} h={120} kind="A" op={ease(f, L(1, 0.08), 10)} sc={Math.min(1.05, pop(f, L(1, 0.08)))} />
      <TC y={100} at={L(1, 0.3)} tex={'1=\\dfrac55'} size={68} cx={1300} />
      <div style={{ position: 'absolute', left: 0, top: 450, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
        <div style={fadeUp(f, L(2, 0.05), 12)}><Tex tex={'\\dfrac{48}{5}+\\dfrac55'} size={68} /></div>
        {f >= L(2, 0.58) && (
          <div style={{ padding: '18px 30px', borderRadius: 30, background: C.green, color: '#fff', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.06, r)})` }}>
            <Tex tex={'=\\dfrac{53}{5}'} size={68} color="#fff" />
          </div>
        )}
      </div>
      <Answer x={1700} y={330} value="C" start={L(2, 0.97)} chime={CHIME} />
      <TC y={700} at={L(3, 0.45)} tex={'\\dfrac{53}{5}=10.6'} size={68} />
    </>
  );
};

// ---- solution 2: the joker circle ----
const CCX = 520;
const CCY = 475;
const CR = 300;
const SPECIAL = [0, ...ACES];
const thn = (k: number) => {
  const d = (360 * k) / 53;
  return d > 180 ? d - 360 : d;
};
const cpos = (k: number, rg: number): [number, number] => {
  const a = ((360 * k) / 53 + rg) * (Math.PI / 180);
  return [CCX + CR * Math.sin(a), CCY - CR * Math.cos(a)];
};
const JUMPS: [number, number][] = [[0, 4], [4, 15], [15, 27], [27, 45], [45, 53]];
const ARC_C = [BLU, C.violet, GRN, '#e08a00', '#d6459b'];
const arcPath = (a1: number, a2: number, rg: number, r: number) => {
  const p = (k: number) => {
    const a = ((360 * k) / 53 + rg) * (Math.PI / 180);
    return [CCX + r * Math.sin(a), CCY - r * Math.cos(a)];
  };
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  return `M${x1} ${y1} A${r} ${r} 0 ${(a2 - a1) / 53 > 0.5 ? 1 : 0} 1 ${x2} ${y2}`;
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const b0 = L(1, 0.2);
  const jDrop = ease(f, L(0, 0.15), 18);
  const jMove = ease(f, L(1, 0.05), 30);
  const rg = 54.34 * ease(f, L(5, 0.12), 130);
  const pul = pulse(f, L(2, 0.45), 30);
  // marker steps joker -> place 4
  const stepT = [0.25, 0.37, 0.49, 0.61].map((t) => L(3, t));
  const mp = stepT.reduce((a, t) => a + ease(f, t, 8), 0);
  const cnt = stepT.filter((t) => f >= t).length;
  const [mx, my] = (() => {
    const a = ((360 * mp) / 53 + rg) * (Math.PI / 180);
    return [CCX + CR * Math.sin(a), CCY - CR * Math.cos(a)];
  })();
  const arcAt = [0.22, 0.34, 0.45, 0.58, 0.7].map((t) => L(4, t));
  const PX = 1430;
  return (
    <>
      {/* the 52 row cards bending into the circle */}
      {range(52).map((i) => {
        const k = i + 1;
        const ace = ACES.includes(k);
        const e = ease(f, b0 + k * 0.7, 50);
        const [cx2, cy2] = cpos(k, rg);
        const x = cx52(k) + (cx2 - cx52(k)) * e;
        const y = 330 + (cy2 - 330) * e;
        const w = (ace ? 28 : 28) + ((ace ? 26 : 22) - 28) * e;
        const h = (ace ? 64 : 44) + ((ace ? 44 : 32) - (ace ? 64 : 44)) * e;
        return <MC key={k} cx={x} cy={y} w={w} h={h} kind={ace ? 'A' : 'o'} rot={e * (thn(k) + rg)} sc={ace ? 1 + 0.7 * pul : 1} />;
      })}
      {/* the joker */}
      {f >= L(0, 0.1) && (() => {
        const [jx, jy] = cpos(0, rg);
        const bx = 1000;
        const by = -100 + 660 * jDrop;
        const x = bx + (jx - bx) * jMove;
        const y = (jMove > 0 ? 560 : by) + (jy - 560) * jMove;
        const w = 150 + (26 - 150) * jMove;
        const h = 210 + (40 - 210) * jMove;
        return <MC cx={x} cy={y} w={w} h={h} kind="J" rot={jMove * rg} sc={1 + 0.7 * pul} z={5} />;
      })()}
      {/* marker + counter */}
      {f >= stepT[0] - 6 && (
        <div style={{ position: 'absolute', left: mx - 26, top: my - 26, width: 52, height: 52, borderRadius: '50%', border: `7px solid ${GRN}`, boxSizing: 'border-box', opacity: 1 - ease(f, L(4, 0), 8) }} />
      )}
      {cnt > 0 && (
        <div style={{ position: 'absolute', left: CCX - 150, top: CCY - 90, width: 300, textAlign: 'center', fontSize: 150, fontWeight: 900, color: GREEN_T, opacity: 1 - ease(f, L(4, 0), 8) }}>{cnt}</div>
      )}
      {/* arcs */}
      <Stage>
        {JUMPS.map(([a1, a2], i) => {
          const p = ease(f, arcAt[i], 14);
          if (p <= 0) return null;
          return <path key={i} d={arcPath(a1, a1 + (a2 - a1) * p, rg, 326)} stroke={ARC_C[i]} strokeWidth={12} fill="none" strokeLinecap="round" />;
        })}
      </Stage>
      {JUMPS.map(([a1, a2], i) => {
        const mid = (a1 + a2) / 2;
        const a = ((360 * mid) / 53 + rg) * (Math.PI / 180);
        const x = CCX + 220 * Math.sin(a);
        const y = CCY - 220 * Math.cos(a);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 60, top: y - 36, width: 120, textAlign: 'center', fontSize: 62, fontWeight: 900, color: ARC_C[i], lineHeight: '72px', ...fadeUp(f, arcAt[i], 10) }}>{a2 - a1}</div>
        );
      })}
      {/* right panel */}
      <TC y={150} at={L(2, 0.1)} tex={'52+1=53\\ \\text{cards}'} size={64} cx={PX} />
      <Chip x={PX - 190} y={290} w={380} h={84} at={L(2, 0.55)} bg={GOLD} color="#4a2f00" size={44} style={{ opacity: 1 - ease(f, L(5, 0), 8) }}>5 special</Chip>
      {cnt === 4 && f < L(4, 0) + 8 && (
        <Chip x={PX - 220} y={410} w={440} h={84} at={stepT[3] + 6} bg={C.card} color={C.ink} border={GRN} size={44} style={{ opacity: 1 - ease(f, L(4, 0), 8) }}>4 cards flipped</Chip>
      )}
      <TC y={400} at={L(4, 0.82)} tex={'4+11+12+18+8=53'} size={64} cx={PX} op={1 - ease(f, L(6, 0), 8)} />
      <Chip x={PX - 220} y={520} w={440} h={84} at={L(5, 0.35)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={42} style={{ opacity: 1 - ease(f, L(6, 0), 8) }}>joker = like any ace</Chip>
      <Chip x={PX - 220} y={630} w={440} h={84} at={L(5, 0.6)} bg={C.card} color={C.ink} border={GRN} size={42} style={{ opacity: 1 - ease(f, L(6, 0), 8) }}>same average</Chip>
      <div style={{ opacity: 1 - ease(f, L(7, 0), 8) }}>
        <TC y={520} at={L(6, 0.1)} tex={'\\text{5 jumps}=53\\ \\text{steps}'} size={60} cx={PX} />
        <TC y={640} at={L(6, 0.5)} tex={'\\text{average jump}=\\dfrac{53}{5}'} size={60} cx={PX} />
        <CheckMark x={1770} y={650} at={L(6, 0.88)} />
      </div>
      <Chime at={L(6, 0.9)} />
      <TC y={430} at={L(7, 0.25)} tex={'\\dfrac{\\text{cards}+1}{\\text{aces}+1}=\\dfrac{52+1}{4+1}'} size={60} cx={PX} />
    </>
  );
};

// ---- solution 3 ----
const SLOT_X = (j: number) => 300 + 260 * j;
const Sol3: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowOp = 1 - ease(f, L(2, 0), 12);
  const lit = ease(f, L(0, 0.3), 12);
  const slotOp = ease(f, L(2, 0.08), 12) * (1 - ease(f, L(3, 0), 10));
  const T0 = 0.08;
  const stepAt = [0, 1, 2, 3].map((i) => L(2, T0 + i * 0.1));
  const sp = stepAt.map((a) => ease(f, a, 10));
  const slot7 = sp.reduce((a, b) => a + b, 0);
  return (
    <>
      <Row52 op={rowOp} st={(k) => (k === 9 ? { kind: '7', w: 56 * (1 + 0 * lit), h: 80, dy: -70 * lit, z: 4, ring: lit > 0.5 ? C.violet : undefined } : k === 4 && f >= L(1, 0.35) ? { ring: GREY } : {})} goldAt={0} aces={ACES} />
      <div style={{ opacity: rowOp }}>
        <Text x={470} y={225} w={1300} size={46} weight={800} color={C.muted} style={fadeUp(f, L(0, 0.45))}>the seven of hearts is at place 9</Text>
      </div>
      <div style={{ opacity: rowOp }}>
        <TC y={500} at={L(1, 0.1)} tex={'\\text{flipped only if it is before all 4 aces}'} size={56} />
        <Chip x={460} y={620} w={1000} h={84} at={L(1, 0.4)} bg={C.card} color={C.ink} border={GREY} size={42}>not this time: an ace comes first</Chip>
      </div>
      <div style={{ opacity: slotOp }}>
        {range(5).map((j) => (
          <div key={j}>
            <div style={{ position: 'absolute', left: SLOT_X(j) - 78, top: 190, width: 156, height: 220, borderRadius: 24, border: `5px dashed ${GREY}`, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: SLOT_X(j) - 40, top: 418, width: 80, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>{j + 1}</div>
          </div>
        ))}
        {range(4).map((i) => (
          <MC key={i} cx={SLOT_X(i + 1 - sp[i])} cy={300} w={120} h={168} kind="A" />
        ))}
        <MC cx={SLOT_X(slot7)} cy={300} w={120} h={168} kind="7" ring={C.violet} z={3} />
        <Chip x={430} y={480} w={640} h={76} at={L(2, 0.55)} bg={C.violetSoft} color={VIO_T} border={C.violet} size={40}>first in 1 of 5</Chip>
        <TC y={440} at={L(2, 0.85)} tex={'\\dfrac15'} size={96} cx={1570} />
      </div>
      <TC y={220} at={L(3, 0.2)} tex={'48\\times\\dfrac15=\\dfrac{48}{5}'} size={72} />
      <TC y={460} at={L(4, 0.2)} tex={'\\dfrac{48}{5}+1=\\dfrac{53}{5}'} size={72} />
      <CheckMark x={1500} y={500} at={L(4, 0.85)} />
      <Chime at={L(4, 0.88)} />
      <Chip x={380} y={700} w={1160} h={96} at={L(5, 0.2)} bg={C.violet} size={44}>Use it when one card's chance is easy to find</Chip>
    </>
  );
};

// ---- traps ----
const TRAPS: { lab: string; tex: string; start: number }[] = [
  { lab: 'A', tex: '\\dfrac{48}{5}', start: 0 },
  { lab: 'B', tex: '\\dfrac{52}{5}', start: 1 },
  { lab: '?', tex: '52\\div4', start: 2 },
  { lab: 'D', tex: '\\dfrac{49}{4}', start: 4 },
  { lab: 'E', tex: '\\dfrac{53}{4}', start: 5 },
];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowOp = Math.max(win(f, L(0, 0), L(2, 0)), win(f, L(3, 0), L(5, 0)));
  const blink = 0.55 + 0.45 * Math.abs(Math.sin((f - L(3, 0.1)) / 5));
  const eqC = (i: number) => (i === 2 ? 'eq13' : '');
  void eqC;
  return (
    <>
      {TRAPS.map((t, i) => {
        const next = TRAPS[i + 1];
        const act = ease(f, L(t.start, 0), 10) * (next ? 1 - ease(f, L(next.start, 0), 8) : 1);
        const small = next ? ease(f, L(next.start, 0), 10) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 420, top: 130, display: 'flex', alignItems: 'center', gap: 26, opacity: act }}>
              <div style={{ width: 96, height: 96, borderRadius: '50%', background: REDT, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t.lab}</div>
              <Tex tex={t.tex} size={i === 2 ? 80 : 68} color={RED} />
              {i === 2 && <Tex tex="=13" size={80} color={RED} />}
              {i === 2 && <span style={{ fontSize: 110, fontWeight: 900, color: REDT, lineHeight: 1 }}>?</span>}
            </div>
            <div style={{ position: 'absolute', left: 40, top: 130 + i * 134, width: 270, height: 124, borderRadius: 22, border: `5px solid ${REDT}`, background: '#fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: small }}>
              <span style={{ fontSize: 46, fontWeight: 900, color: REDT }}>{t.lab === '?' ? '' : t.lab}</span>
              <Tex tex={t.tex} size={44} color={RED} />
            </div>
          </div>
        );
      })}
      {/* A */}
      <div style={{ opacity: win(f, L(0, 0), L(1, 0)) }}>
        <Chip x={330} y={470} w={340} h={70} at={L(0, 0.6)} bg={REDT} size={40}>+1 missing</Chip>
      </div>
      {/* B */}
      <TC y={150} at={L(1, 0.4)} tex={'\\dfrac{48+\\cancel{4}}{5}'} size={68} cx={1100} op={win(f, L(1, 0), L(2, 0))} />
      <div style={{ opacity: win(f, L(1, 0), L(2, 0)) }}>
        <Chip x={500} y={440} w={760} h={70} at={L(1, 0.6)} bg={REDT} size={40}>aces are not in a gap</Chip>
      </div>
      {/* 13 */}
      <div style={{ opacity: win(f, L(2, 0), L(3, 0)) }}>
        <Chip x={560} y={300} w={760} h={70} at={L(2, 0.55)} bg={REDT} size={40}>not a choice, still a trap</Chip>
      </div>
      {/* forgotten gap */}
      <div style={{ opacity: win(f, L(3, 0), L(4, 0)) }}>
        <Chip x={720} y={440} w={560} h={70} at={L(3, 0.45)} bg={REDT} size={40}>forgotten gap</Chip>
      </div>
      {/* D */}
      <TC y={150} at={L(4, 0.35)} tex={'\\dfrac{48+1}{\\color{#ef4343}4}'} size={68} cx={1100} op={win(f, L(4, 0), L(5, 0))} />
      <div style={{ opacity: win(f, L(4, 0), L(5, 0)) }}>
        <Chip x={1400} y={180} w={340} h={84} at={L(4, 0.62)} bg={REDT} size={46}>5 gaps!</Chip>
      </div>
      {/* E */}
      <TC y={150} at={L(5, 0.3)} tex={'\\dfrac{\\color{#0cc281}52+1}{\\color{#ef4343}4}'} size={68} cx={1000} />
      <Chip x={1280} y={150} w={440} h={70} at={L(5, 0.55)} bg={C.green} size={38}>top is right</Chip>
      <Chip x={1280} y={250} w={440} h={70} at={L(5, 0.72)} bg={REDT} size={38}>bottom should be 5</Chip>
      {/* the row */}
      <Row52 y={620} op={rowOp} goldAt={L(0, 0.05)} st={(k, f2) => {
        if (f2 < L(1, 0)) return k <= 3 ? { ring: GRN } : k === 4 ? { ring: REDT } : {};
        if (f2 < L(2, 0)) return ACES.includes(k) ? { ring: REDT } : {};
        if (f2 >= L(3, 0) && f2 < L(4, 0)) return k >= 46 ? { ring: REDT, op: blink } : {};
        return {};
      }} />
      <Brackets spans={spans52(GAPS).slice(0, 1)} y={672} bAt={[L(0, 0.35)]} op={win(f, L(0, 0), L(1, 0))} colors={[GREEN_T]} />
      <Brackets spans={spans52(GAPS)} y={672} bAt={range(5).map((g) => L(1, 0.15 + g * 0.05))} op={win(f, L(1, 0), L(2, 0))} />
      <Brackets spans={spans52(GAPS).slice(4)} y={672} bAt={[L(3, 0.2)]} op={win(f, L(3, 0), L(4, 0))} colors={[REDT]} names={['gap 5']} />
      <Brackets spans={spans52(GAPS)} y={672} bAt={range(5).map((g) => L(4, 0.5 + g * 0.08))} op={win(f, L(4, 0), L(5, 0))} />
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      {range(3).map((i) => <MC key={i} cx={210 + i * 130} cy={340} w={110} h={154} kind="R" op={ease(f, L(0, 0.1 + i * 0.1), 10)} ring={i === 1 && f >= L(1, 0.5) ? GRN : undefined} z={i} />)}
      {range(7).map((i) => <MC key={i} cx={870 + i * 100} cy={340} w={110} h={154} kind="B" op={ease(f, L(0, 0.3 + i * 0.07), 10)} z={i} />)}
      <Chip x={190} y={470} w={300} h={80} at={L(0, 0.6)} bg={REDT} size={44}>3 red</Chip>
      <Chip x={1010} y={470} w={300} h={80} at={L(0, 0.7)} bg={BLU} size={44}>7 blue</Chip>
      <Chip x={470} y={600} w={980} h={90} at={L(1, 0.45)} bg={C.violet} size={48}>stop at the SECOND red</Chip>
      <Chip x={470} y={720} w={980} h={90} at={L(2, 0.6)} bg={C.card} color={C.ink} border={C.violet} size={46}>including that red card</Chip>
    </>
  );
};

const VX = (k: number) => 330 + 140 * (k - 1);
const VRED = [2, 6, 9];
const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const vspans: [number, number][] = [[1, 1], [3, 5], [7, 8], [10, 10]].map(([a, b]) => [VX(a) - 50, VX(b) + 50]);
  const y0 = 250;
  const nl = ease(f, L(3, 0.05), 12);
  const lx = (v: number) => 200 + ((v - 1) * 1520) / 9;
  return (
    <>
      <div style={{ opacity: 1 - nl }}>
        {range(10).map((i) => {
          const k = i + 1;
          const red = VRED.includes(k);
          return <MC key={k} cx={VX(k)} cy={y0} w={100} h={140} kind={red ? 'R' : 'B'} op={f >= L(1, 0) && k > 6 ? 0.3 : 1} ring={f >= L(1, 0.05) && k <= 6 ? GRN : undefined} />;
        })}
        <LB x={330} y={118} at={0} size={40} w={500}>one shuffle</LB>
        <Brackets spans={vspans} y={y0 + 94} bAt={range(4).map((g) => L(0, 0.1 + g * 0.1))} vals={['1', '3', '2', '1']} op={1 - ease(f, L(2, 0), 8)} />
        <div style={{ opacity: win(f, L(0, 0), L(1, 0)) }}>
          <TC y={530} at={L(0, 0.5)} tex={'\\dfrac74'} size={84} cx={760} />
          <LB x={900} y={570} at={L(0, 0.6)} size={44} w={600}>average each</LB>
        </div>
        <div style={{ opacity: win(f, L(1, 0), L(2, 0)) }}>
          <Chip x={430} y={520} w={1060} h={80} at={L(1, 0.4)} bg={C.card} color={C.ink} border={GRN} size={42}>2 gaps + 2 red cards</Chip>
        </div>
        <TC y={480} at={L(2, 0.08)} tex={'2\\times\\dfrac74=\\dfrac72'} size={56} cx={560} />
        <TC y={480} at={L(2, 0.38)} tex={'2=\\dfrac42'} size={56} cx={1380} />
        <div style={{ position: 'absolute', left: 0, top: 650, width: 1800, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          <div style={fadeUp(f, L(2, 0.52), 12)}><Tex tex={'\\dfrac72+\\dfrac42'} size={56} /></div>
          {f >= L(2, 0.8) && (
            <div style={{ padding: '16px 36px', borderRadius: 30, background: C.green, color: '#fff', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', transform: `scale(${Math.min(1.06, pop(f, L(2, 0.8)))})` }}>
              <Tex tex={'=\\dfrac{11}{2}'} size={56} color="#fff" />
            </div>
          )}
        </div>
        <Chime at={L(2, 0.95)} />
      </div>
      <div style={{ opacity: nl }}>
        <Stage>
          <line x1={lx(1) - 30} x2={lx(10) + 30} y1={420} y2={420} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {range(10).map((i) => (
            <g key={i}>
              <line x1={lx(i + 1)} x2={lx(i + 1)} y1={400} y2={440} stroke={INK} strokeWidth={6} />
              <text x={lx(i + 1)} y={500} fontSize={52} fontWeight={800} fill={C.muted} textAnchor="middle" fontFamily="Nunito">{i + 1}</text>
            </g>
          ))}
          <circle cx={lx(5.5)} cy={420} r={22} fill={GREEN_T} opacity={ease(f, L(3, 0.3), 10)} />
        </Stage>
        <TC y={250} at={L(3, 0.35)} tex={'5.5'} size={96} cx={lx(5.5)} color={GREEN_T} />
        <LB x={lx(5.5)} y={560} at={L(3, 0.5)} size={44} w={600} align="center" color={GREEN_T}>the midpoint</LB>
        <Chip x={430} y={660} w={1060} h={84} at={L(3, 0.7)} bg={C.card} color={C.ink} border={GRN} size={44}>red 2 of 3 = the middle one</Chip>
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const gone = ease(f, at(s, 2, 0), 6);
  const pl = 1 + 0.25 * pulse(f, L(1, 0.55), 30);
  return (
    <>
      <div style={{ opacity: 1 - gone }}>
        <Row52 y={250} goldAt={0} showAt={(k) => 2 + k * 0.3} />
        <Brackets spans={spans52(GAPS)} y={304} bAt={range(5).map((g) => L(0, 0.15 + g * 0.1))} vals={range(5).map(() => '\\dfrac{48}{5}')} tex numSize={52} names={null} />
        <Text x={100} y={130} w={1600} size={56} weight={900} color={VIO_T} style={fadeUp(f, L(0, 0.5))}>equal averages</Text>
        <TC y={470} at={L(1, 0.15)} tex={'4\\text{ aces}\\to5\\text{ gaps}'} size={68} />
        <div style={{ position: 'absolute', left: 0, top: 610, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.4)) }}>
          <Tex tex={'\\dfrac{48}{5}'} size={64} />
          <span style={{ display: 'inline-block', transform: `scale(${pl})`, color: pl > 1.02 ? GREEN_T : INK }}><Tex tex={'+1'} size={64} /></span>
          <Tex tex={'=\\dfrac{53}{5}'} size={64} />
        </div>
      </div>
      <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(['A shuffled 52-card deck.', 'Flip until the first ace.', 'Expected number of flips, ace included?'], true, 'full'),
  'sol1-gaps': Sol1Gaps,
  'sol1-tiny': Sol1Tiny,
  'sol1-swap': Sol1Swap,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  sol3: Sol3,
  traps: Traps,
  variant: Variant,
  try2: makePause(['10 cards: 3 red and 7 blue.', 'Flip until the SECOND red.', 'Expected number of flips, red included?'], false, 'ten'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a big gold ace of spades half hidden behind three face-down cards, "?" on the front one. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Still', <span style={{ color: '#ef4343' }}>Waiting?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 620 }}>
      <div style={{ position: 'absolute', left: 150, top: 10, width: 330, height: 462, borderRadius: 34, background: GOLD, border: `10px solid ${GOLD_D}`, boxSizing: 'border-box', boxShadow: '0 8px 24px rgba(30,40,80,0.2)' }}>
        <div style={{ position: 'absolute', left: 28, top: 8, fontSize: 130, fontWeight: 900, color: '#4a2f00', lineHeight: 1.1 }}>A</div>
        <div style={{ position: 'absolute', left: 120, top: 120, lineHeight: 0 }}>
          <svg width={160} height={160} viewBox="0 0 100 100">
            <path d="M50 0 C90 30 100 55 100 68 C100 82 88 90 75 90 C63 90 54 83 50 74 C52 85 56 95 66 100 L34 100 C44 95 48 85 50 74 C46 83 37 90 25 90 C12 90 0 82 0 68 C0 55 10 30 50 0Z" fill="#4a2f00" />
          </svg>
        </div>
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 10 + i * 190, top: 290 + i * 18, width: 230, height: 322 }}>
          <PlayCard x={115} y={161} w={230} h={322} back />
          {i === 2 && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 210, fontWeight: 900, color: '#fff', textShadow: '0 4px 12px rgba(0,0,0,0.25)' }}>?</div>}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
