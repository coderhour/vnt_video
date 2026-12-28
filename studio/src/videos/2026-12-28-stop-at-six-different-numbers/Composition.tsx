import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-stop-at-six-different-numbers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // the stopper 6
const VIO = '#7b61ff'; // the racer 3
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (words.json); throws if it is not there. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1] + off;
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};
const G: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const Ck: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Xk: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Box: React.FC<{ w: number; h: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, border = GREYB, bg = C.card, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 26, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>{children}</div>
);

// ---------- die tile ----------
type Kind = 'w' | 'g' | 'p' | 'k';
const FILL: Record<Kind, string> = { w: '#fff', g: GRN, p: VIO, k: '#e4e7ef' };
const kindOf = (d: number): Kind => (d === 6 ? 'g' : 'w');
const px = (i: number, n: number, cx = 960, pitch = 130) => cx + (i - (n - 1) / 2) * pitch;

const Tile: React.FC<{
  d: string | number; x: number; y: number; size?: number; kind?: Kind; s?: number; dimAt?: number; ringAt?: number; ring?: string; dashed?: boolean; glowAt?: number; still?: boolean; op?: number;
}> = ({ d, x, y, size = 110, kind = 'w', s = -99, dimAt, ringAt, ring = C.amber, dashed, glowAt, still, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const p = still ? 1 : pop(f, s);
  const dim = dimAt === undefined ? 0 : ease(f, dimAt, 8);
  const o = ease(f, s, 6) * (1 - 0.75 * dim) * op;
  const colored = kind === 'g' || kind === 'p';
  const glow = glowAt === undefined ? 0 : ease(f, glowAt, 10);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, opacity: o, transform: `translateY(${still ? 0 : (1 - Math.min(p, 1)) * -56}px) scale(${still ? 1 : 0.7 + 0.3 * p})` }}>
      <div style={{
        width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.17, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: dashed ? 'transparent' : FILL[kind], border: dashed ? `5px dashed ${GREYB}` : `${Math.max(4, size * 0.036)}px solid ${colored ? FILL[kind] : '#333'}`,
        color: dashed ? GREYB : colored ? '#fff' : C.ink, fontSize: Math.round(size * 0.66), fontWeight: 800, lineHeight: 1,
        boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px rgba(245,159,10,${0.55 * glow})` : '0 4px 12px rgba(30,40,80,0.10)',
      }}>{d}</div>
      {ringAt !== undefined && (
        <div style={{ position: 'absolute', inset: -12, borderRadius: size * 0.17 + 10, border: `6px solid ${ring}`, opacity: ease(f, ringAt, 8) }} />
      )}
      {dimAt !== undefined && (
        <svg width={size} height={size} style={{ position: 'absolute', left: 0, top: 0, opacity: dim }}>
          <line x1={size * 0.14} y1={size * 0.86} x2={size * 0.86} y2={size * 0.14} stroke="#555" strokeWidth={Math.max(6, size * 0.06)} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** Split coin: purple half (the 3) and green half (the 6). */
const Coin: React.FC<{ x: number; y: number; r?: number; s?: number; e?: number }> = ({ x, y, r = 70, s = -99, e = 1e9 }) => (
  <Fd x={x} y={y} s={s} e={e}>
    <svg width={r * 2 + 8} height={r * 2 + 8} viewBox={`${-r - 4} ${-r - 4} ${r * 2 + 8} ${r * 2 + 8}`}>
      <path d={`M0 ${-r} A${r} ${r} 0 0 0 0 ${r} Z`} fill={VIO} />
      <path d={`M0 ${-r} A${r} ${r} 0 0 1 0 ${r} Z`} fill={GRN} />
      <circle r={r} fill="none" stroke="#333" strokeWidth={5} />
    </svg>
  </Fd>
);

/** Bracket: opens upward (items sit above it) when below=true. */
const Brace: React.FC<{ x1: number; x2: number; y: number; s: number; color?: string; below?: boolean }> = ({ x1, x2, y, s, color = VIO, below = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  if (p < 0.003) return null;
  const d = below ? -16 : 16;
  const xe = x1 + (x2 - x1) * p;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <path d={`M${x1} ${y + d} V${y} H${xe} V${y + d}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question cards ----------
const QCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9, m3 = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.45 }}>
      A fair six-sided die is rolled again and again <Mark on={m1}>until a 6 comes up</Mark>. What is the expected number of <Mark on={m2}>different numbers</Mark> that appear among all the rolls, <Mark on={m3}>counting the final 6</Mark>?
    </div>
  );
};
const VCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number }> = ({ y, start = -99, m1 = 1e9, m2 = 1e9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.45 }}>
      Roll a fair die <Mark on={m1}>until an even number appears</Mark>. What is the expected number of <Mark on={m2}>different numbers that appear, counting the last roll</Mark>?
    </div>
  );
};

const CH = ['\\dfrac{5}{2}', '3', '\\dfrac{7}{2}', '4', '6'];
const ChoiceRow: React.FC<{ y: number; starts: number[]; lits?: number[]; win?: number; winAt?: number }> = ({ y, starts, lits = [], win, winAt = 1e9 }) => {
  const f = useCurrentFrame();
  const w = win === undefined ? 0 : ease(f, winAt, 12);
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: 1920, display: 'flex', justifyContent: 'center', gap: 24 }}>
      {CH.map((c, i) => {
        const lit = lits[i] !== undefined && f >= lits[i];
        const isWin = win === i && w > 0.2;
        const p = ease(f, starts[i], 10);
        return (
          <div key={i} style={{
            opacity: p * (win !== undefined && win !== i ? 1 - 0.55 * w : 1), transform: `translateY(${(1 - p) * 24}px)`, display: 'flex', alignItems: 'center', gap: 14,
            background: isWin ? 'rgba(33,196,93,0.2)' : lit ? C.primarySoft : C.card, border: `6px solid ${isWin ? OK : lit ? GRN : GREYB}`, borderRadius: 22, padding: '18px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
          }}>
            <span style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <T tex={c} size={60} />
          </div>
        );
      })}
    </div>
  );
};

const PauseCountdown: React.FC<{ scene: Scene; y: number; x?: number }> = ({ scene, y, x = 960 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const up = ease(f, l(1, 0), 14);
  const cy = 300 - 150 * up;
  const size = 110 - 36 * up;
  const pitch = 130 - 40 * up;
  const D = [4, 4, 2, 6];
  const mini = [3, 1, 5, 2, 4, 6];
  return (
    <AbsoluteFill>
      {D.map((d, i) => (
        <Tile key={i} d={d} x={px(i, 4, 960, pitch)} y={cy} size={size} kind={kindOf(d)} still />
      ))}
      <Fd x={960} y={470} s={l(0, 0.4)} e={l(1, 0)}><Txt size={60} color={C.muted}>stop at the first <span style={{ color: GRN }}>6</span></Txt></Fd>
      {/* two mini strips */}
      <Fd x={330} y={400} s={l(1, 0.1)}><Txt size={52} color={C.muted}>6 first</Txt></Fd>
      <Tile d={6} x={330} y={520} size={100} kind="g" s={l(1, 0.12)} />
      <Fd x={560} y={520} s={l(1, 0.3)}><Txt size={64} color={C.muted}>or</Txt></Fd>
      <Fd x={1130} y={400} s={l(1, 0.1)}><Txt size={52} color={C.muted}>6 after all five others</Txt></Fd>
      {mini.map((d, i) => (
        <Tile key={i} d={d} x={px(i, 6, 1130, 110)} y={520} size={90} kind={kindOf(d)} s={l(1, 0.35 + i * 0.05)} />
      ))}
      <Fd x={960} y={720} s={l(1, 0.7)}><Pill bg={VIO} size={60}>same chance!</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  return (
    <AbsoluteFill>
      <QCard y={170} m1={wf(scene, 0, 'until a six')} m2={wf(scene, 1, 'different numbers')} m3={wf(scene, 1, 'counting the six')} />
      <ChoiceRow y={580} starts={[-99, -99, -99, -99, -99]} lits={[wf(scene, 2, 'choice a'), wf(scene, 2, 'choice b'), wf(scene, 2, 'choice c'), wf(scene, 3, 'choice d'), wf(scene, 3, 'choice e')]} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const rolls = [2, 5, 2, 6];
  const rings = [l(1, 0.55), l(1, 0.65), -1, l(1, 0.75)];
  const count = rings.filter((r) => r >= 0 && f >= r).length;
  return (
    <AbsoluteFill>
      <G e={l(1, -0.04)}>
        <QCard y={170} m1={-99} m2={-99} m3={-99} />
        <ChoiceRow y={580} starts={[-99, -99, -99, -99, -99]} />
      </G>
      <Fd x={960} y={150} s={l(1, 0)} e={l(3, 0)}><Txt size={52} color={C.muted}>different numbers, counting the 6</Txt></Fd>
      <G s={l(1, 0)} e={l(3, 0)}>
        {rolls.map((d, i) => (
          <Tile key={i} d={d} x={px(i, 4, 960, 150)} y={330} kind={kindOf(d)} s={l(1, 0.04 + i * 0.07)}
            dimAt={i === 2 ? l(1, 0.45) : undefined} ringAt={rings[i] >= 0 ? rings[i] : undefined} />
        ))}
        <Fd x={px(2, 4, 960, 150)} y={450} s={l(1, 0.45)}><Txt size={48} color={C.muted}>repeat</Txt></Fd>
        <Fd x={960} y={580} s={l(1, 0.55)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <Txt size={64}>different:</Txt>
            <Box w={130} h={110} border={GRN} bg={C.primarySoft} style={{ fontSize: 80, fontWeight: 900 }}>{count}</Box>
          </div>
        </Fd>
      </G>
      <Fd x={960} y={730} s={l(2, 0.1)} e={l(3, 0)}><Txt size={54}>expected = the <span style={{ color: VIO }}>average</span> count over all the ways the rolls go</Txt></Fd>
      <G s={l(3, 0.02)}>
        {range(6).map((i) => (
          <Tile key={i} d={i + 1} x={px(i, 6, 960, 150)} y={400} size={100} kind={i === 5 ? 'g' : 'k'} s={l(3, 0.05 + i * 0.05)} />
        ))}
        <Brace x1={px(0, 6, 960, 150) - 55} x2={px(5, 6, 960, 150) + 55} y={510} s={l(3, 0.45)} color={VIO} />
        <Fd x={960} y={590} s={l(3, 0.5)}><Txt size={56} color={VIO}>the count is 1 to 6</Txt></Fd>
        <Fd x={px(5, 6, 960, 150)} y={270} s={l(3, 0.7)}><Pill bg={GRN} size={48}>always counts</Pill></Fd>
      </G>
    </AbsoluteFill>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={140} />
    <AbsoluteFill style={{ transform: 'translateX(-280px)' }}><ChoiceRow y={550} starts={[-99, -99, -99, -99, -99]} /></AbsoluteFill>
    <PauseCountdown scene={scene} x={1480} y={630} />
  </AbsoluteFill>
);

// ---------- sol1-split ----------
const SPX = (k: number) => 480 + k * 130; // tiles 1..5
const SIX_X = 1430;
const Sol1Split: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const two = wf(scene, 1, 'does a two', 10);
  const qs = [wf(scene, 1, 'does a one', 8), two, two + 5, two + 9, two + 13];
  return (
    <AbsoluteFill>
      {range(5).map((k) => (
        <Tile key={k} d={k + 1} x={SPX(k)} y={320} kind="k" s={l(0, 0.08 + k * 0.06)} />
      ))}
      <Tile d={6} x={SIX_X} y={320} kind="g" s={l(0, 0.5)} />
      <Fd x={SIX_X} y={430} s={l(0, 0.65)}><Pill bg={GRN} size={48}>+1 always</Pill></Fd>
      <G s={l(1, 0)} e={l(2, 0)}>
        {range(5).map((k) => (
          <Fd key={k} x={SPX(k)} y={205} s={qs[k]}>
            <Box w={86} h={86} border={VIO} style={{ fontSize: 60, fontWeight: 900, color: VIO, borderRadius: 43 }}>?</Box>
          </Fd>
        ))}
        <Fd x={SPX(2)} y={440} s={wf(scene, 1, 'before the six')}><Txt size={52} color={C.muted}>before the 6?</Txt></Fd>
      </G>
      <G s={l(2, 0)}>
        {range(5).map((k) => (
          <Fd key={k} x={SPX(k)} y={430} s={l(2, 0.08 + k * 0.05)}><Pill bg={OK} size={48} style={{ padding: '4px 22px' }}>+1</Pill></Fd>
        ))}
        <Fd x={960} y={600} s={l(2, 0.3)}><T tex={'\\text{average} = 1 + P(1) + P(2) + P(3) + P(4) + P(5)'} size={60} /></Fd>
        <Fd x={960} y={720} s={l(2, 0.6)}><Txt size={48} color={C.muted}>P(k) = chance k shows up before the first 6</Txt></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-race ----------
const Sol1Race: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const ex = [4, 1, 4, 3, 5, 6];
  const crossed: Record<number, number> = { 0: wf(scene, 1, 'four'), 1: wf(scene, 1, 'one'), 2: wf(scene, 1, 'four', 6), 4: wf(scene, 1, 'five') };
  return (
    <AbsoluteFill>
      <G e={l(3, 0)}>
        {ex.map((d, i) => (
          <Tile key={i} d={d} x={px(i, 6)} y={250} kind={d === 3 ? 'p' : d === 6 ? 'g' : 'w'} s={l(0, 0.05 + i * 0.13)} dimAt={crossed[i]} />
        ))}
        <Fd x={960} y={410} s={l(1, 0.1)} e={l(2, 0.1)}><Txt size={52} color={C.muted}>1, 2, 4, 5 don't matter</Txt></Fd>
        <Fd x={960} y={410} s={l(2, 0.1)}><div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={64} /><Txt size={56} color={OK} weight={900}>3 comes first: YES</Txt></div></Fd>
        <Fd x={560} y={620} s={l(2, 0.45)}><Txt size={48} color={C.muted}>another game:</Txt></Fd>
        <Tile d={5} x={880} y={620} size={80} s={l(2, 0.5)} dimAt={l(2, 0.62)} />
        <Tile d={6} x={980} y={620} size={80} kind="g" s={l(2, 0.56)} />
        <Fd x={1380} y={620} s={l(2, 0.8)}><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Xk size={56} /><Txt size={52} color={RED} weight={900}>6 first: NO</Txt></div></Fd>
      </G>
      <G s={l(3, 0)} e={l(4, 0)}>
        <Tile d={3} x={560} y={230} kind="p" s={l(3, 0.05)} />
        <Tile d={6} x={1360} y={230} kind="g" s={l(3, 0.1)} />
        <Coin x={960} y={230} s={wf(scene, 3, 'coin flip', -20)} />
        <Fd x={560} y={410} s={wf(scene, 3, 'equally likely')}><div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><T tex={'\\dfrac{1}{6}'} size={64} /><Txt size={48} color={C.muted}>per roll</Txt></div></Fd>
        <Fd x={1360} y={410} s={wf(scene, 3, 'equally likely', 6)}><div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><T tex={'\\dfrac{1}{6}'} size={64} /><Txt size={48} color={C.muted}>per roll</Txt></div></Fd>
        <Fd x={960} y={350} s={wf(scene, 3, 'coin flip')}><Txt size={48} color={C.muted}>a fair coin flip</Txt></Fd>
        <Fd x={960} y={660} s={wf(scene, 3, 'one over two')}><T tex={'P(3\\text{ first}) = \\dfrac{1}{2}'} size={84} /></Fd>
      </G>
      <G s={l(4, 0)}>
        {range(5).map((k) => (
          <Tile key={k} d={k + 1} x={SPX(k)} y={240} kind={k === 2 ? 'p' : 'k'} still />
        ))}
        <Tile d={6} x={SIX_X} y={240} kind="g" still />
        {range(5).map((k) => (
          <Fd key={k} x={SPX(k)} y={410} s={k === 2 ? l(4, 0.02) : wf(scene, 4, ['one', 'two', '', 'four', 'five'][k])}>
            <T tex={'\\dfrac{1}{2}'} size={64} color={k === 2 ? VIO : C.ink} />
          </Fd>
        ))}
        <Fd x={960} y={640} s={wf(scene, 4, 'each has chance')}><Txt size={52} color={C.muted}>each one is a fair race against the 6</Txt></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- sol1-add ----------
const Sol1Add: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const t = wf(scene, 2, 'seven over two');
  return (
    <AbsoluteFill>
      <Fd x={500} y={350} s={wf(scene, 0, 'counts')}><T tex={'1 + 5 \\times \\dfrac{1}{2}'} size={84} /></Fd>
      <Fd x={925} y={350} s={wf(scene, 1, 'five over two')}><T tex={'= 1 + \\dfrac{5}{2}'} size={84} /></Fd>
      <Fd x={1240} y={350} s={wf(scene, 1, 'seven over two')}><T tex={'= \\dfrac{7}{2}'} size={84} /></Fd>
      <ChoiceRow y={600} starts={[-99, -99, -99, -99, -99]} win={2} winAt={t} />
      <Answer x={1600} y={350} value="C" start={t} chime={CHIME} />
      {f >= t && <Confetti x={1600} y={350} start={t} seed={3} />}
    </AbsoluteFill>
  );
};

// ---------- sol2-list ----------
const LONG = [4, 4, 2, 6, 2, 1, 4, 5, 1, 3];
const FIRST_AT = [0, 2, 3, 5, 7, 9]; // strip index of each first appearance
const LX = (i: number) => px(i, 10, 960, 130);
const SX = (j: number) => 960 + (j - 2.5) * 150;
const Sol2List: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const firstIdx: Record<number, number> = {};
  FIRST_AT.forEach((idx, j) => { firstIdx[idx] = j; });
  // a first appearance lights up on its spoken number; a repeat dims just after the roll before it
  const step = (i: number): number => (firstIdx[i] === undefined ? step(i - 1) + 10 : wf(scene, 1, ['four', 'two', 'six', 'one', 'five', 'three'][firstIdx[i]]));
  const stop = l(3, 0.3);
  return (
    <AbsoluteFill>
      {LONG.map((d, i) => (
        <Tile key={i} d={d} x={LX(i)} y={265} size={100} kind={kindOf(d)} s={l(0, 0.05 + i * 0.07)}
          ringAt={firstIdx[i] !== undefined ? step(i) : undefined}
          dimAt={firstIdx[i] === undefined ? step(i) : i > 3 ? stop : undefined} />
      ))}
      <Fd x={1690} y={265} s={l(0, 0.8)}><Txt size={80} color={C.muted}>…</Txt></Fd>
      <Fd x={300} y={450} s={wf(scene, 1, 'first time')}><Txt size={48} color={C.muted}>first time seen</Txt></Fd>
      {FIRST_AT.map((idx, j) => (
        <Tile key={j} d={LONG[idx]} x={SX(j)} y={450} size={96} kind={kindOf(LONG[idx])} s={step(idx)}
          op={1} dimAt={j > 2 ? l(4, 0.25) : undefined} />
      ))}
      <Fd x={300} y={565} s={l(2, 0.05)}><Txt size={48} color={C.muted}>spot</Txt></Fd>
      {range(6).map((j) => (
        <Fd key={j} x={SX(j)} y={565} s={l(2, 0.08 + j * 0.06)}><Txt size={54} color={VIO} weight={900}>{j + 1}</Txt></Fd>
      ))}
      <Fd x={960} y={700} s={wf(scene, 2, 'every order')} e={l(3, 0)}><Pill bg={VIO} size={52}>every order equally likely</Pill></Fd>
      {/* stop line after the first 6 */}
      <Fd x={(LX(3) + LX(4)) / 2} y={270} s={l(3, 0.05)}>
        <div style={{ width: 8, height: 190, background: RED, borderRadius: 4 }} />
      </Fd>
      <Fd x={(LX(3) + LX(4)) / 2} y={155} s={l(3, 0.1)}><Pill bg={RED} size={48} style={{ padding: '2px 22px' }}>stop</Pill></Fd>
      <Brace x1={SX(0) - 60} x2={SX(2) + 60} y={625} s={l(4, 0.1)} color={GRN} />
      <Fd x={SX(1)} y={705} s={wf(scene, 4, 'three numbers')}><Txt size={54} color={GRN} weight={900}>3 different numbers</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol2-avg ----------
const Sol2Avg: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const hop0 = l(0, 0.1);
  const hopLen = Math.max(8, Math.floor((scene.lines[0].frames * 0.75) / 6));
  const idx = Math.max(0, Math.min(5, Math.floor((f - hop0) / hopLen)));
  const hopping = f < l(1, 0);
  const glow = l(1, 0.35);
  const all = f >= l(2, 0); // the average runs over all six spots
  return (
    <AbsoluteFill>
      {range(6).map((j) => (
        <Fd key={j} x={SX(j)} y={165} s={l(0, 0.04 + j * 0.02)}><Txt size={54} color={VIO} weight={900}>{j + 1}</Txt></Fd>
      ))}
      {range(6).map((j) => (
        <Tile key={j} d={6} x={SX(j)} y={260} size={100} dashed still s={l(0, 0.04)} glowAt={!all && (j === 0 || j === 5) ? glow : undefined} />
      ))}
      {f >= hop0 && hopping && <Tile d={6} x={SX(idx)} y={260} size={100} kind="g" still />}
      {!hopping && range(6).filter((j) => all || j === 0 || j === 5).map((j) => <Tile key={j} d={6} x={SX(j)} y={260} size={100} kind="g" still />)}
      {range(6).map((j) => (
        <Fd key={j} x={SX(j)} y={425} s={hop0 + j * hopLen} e={l(2, 0)}><T tex={'\\dfrac{1}{6}'} size={60} /></Fd>
      ))}
      <Fd x={960} y={650} s={wf(scene, 1, 'both')} e={l(2, 0)}><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Txt size={54} color={C.amber} weight={900}>both</Txt><T tex={'\\dfrac{1}{6}'} size={64} /></div></Fd>
      <Fd x={740} y={480} s={wf(scene, 2, 'average')}><T tex={'\\dfrac{1+2+3+4+5+6}{6}'} size={72} /></Fd>
      <Fd x={1270} y={480} s={wf(scene, 3, 'twenty one')}><T tex={'= \\dfrac{21}{6}'} size={72} /></Fd>
      <Fd x={1520} y={480} s={wf(scene, 3, 'seven over two')}><T tex={'= \\dfrac{7}{2}'} size={72} /></Fd>
      <Fd x={960} y={650} s={wf(scene, 3, 'same answer')}><div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><Ck size={64} /><Txt size={52} color={OK} weight={900}>same answer!</Txt></div></Fd>
      <Fd x={960} y={770} s={l(4, 0.2)}><Pill bg={VIO} size={48}>random order hiding inside? find the spot</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ s: number; e?: number; ch: number; children: React.ReactNode }> = ({ s, e = 1e9, ch, children }) => (
  <G s={s} e={e}>
    <div style={{ position: 'absolute', left: 110, top: 125, width: 1700, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <Fd x={350} y={225} s={s}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Pill bg={RED} size={48} style={{ padding: '2px 26px' }}>wrong: {'ABCDE'[ch]}</Pill>
        <T tex={CH[ch]} size={56} color={RED} />
      </div>
    </Fd>
    {children}
  </G>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const sx = (k: number, n: number) => px(k, n, 960, 130);
  const half = wf(scene, 1, 'one over two');
  const strike = wf(scene, 2, 'its chance is one', -10);
  return (
    <AbsoluteFill>
      {/* A: leaves out the 6 */}
      <TrapCard ch={0} s={l(0, 0)} e={l(1, 0)}>
        {range(5).map((k) => <Tile key={k} d={k + 1} x={sx(k, 6)} y={280} kind="k" s={l(0, 0.1 + k * 0.05)} />)}
        <Tile d={6} x={sx(5, 6)} y={280} dashed s={l(0, 0.4)} />
        <Fd x={960} y={500} s={wf(scene, 0, 'five over two')}><T tex={'5 \\times \\dfrac{1}{2} = \\dfrac{5}{2}'} size={80} /></Fd>
        <Fd x={960} y={710} s={wf(scene, 0, 'leaves out')}><Txt size={54} color={RED} weight={900}>forgot the 6</Txt></Fd>
      </TrapCard>
      {/* B: the sure 6 given a coin flip */}
      <TrapCard ch={1} s={l(1, 0)} e={l(3, 0)}>
        {range(6).map((k) => <Tile key={k} d={k + 1} x={sx(k, 6)} y={265} kind={k === 5 ? 'g' : 'k'} s={l(1, 0.1 + k * 0.05)} />)}
        {range(6).map((k) => (
          <Fd key={k} x={sx(k, 6)} y={415} s={half + k * 3}><T tex={'\\dfrac{1}{2}'} size={56} /></Fd>
        ))}
        <G s={strike}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={sx(5, 6) - 45} y1={460} x2={sx(5, 6) + 45} y2={370} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
          <Fd x={sx(5, 6)} y={535} s={strike + 4}><T tex={'1'} size={64} color={GRN} /></Fd>
        </G>
        <Fd x={960} y={640} s={half}><T tex={'6 \\times \\dfrac{1}{2} = 3'} size={64} /></Fd>
        <Fd x={960} y={770} s={strike + 8}><Txt size={48} color={RED} weight={900}>the 6 always shows up</Txt></Fd>
      </TrapCard>
      {/* E: every number always shows up */}
      <TrapCard ch={4} s={l(3, 0)} e={l(5, 0)}>
        {range(6).map((k) => <Tile key={k} d={k + 1} x={sx(k, 6)} y={280} kind={k === 5 ? 'g' : 'k'} still s={l(3, 0.05 + k * 0.04)} ringAt={k === 5 ? wf(scene, 4, 'only one over six', -20) : undefined} />)}
        <G s={l(3, 0)} e={l(4, 0)}>
          {range(6).map((k) => <Fd key={k} x={sx(k, 6)} y={400} s={l(3, 0.3 + k * 0.08)}><Ck size={56} /></Fd>)}
          <Fd x={960} y={550} s={wf(scene, 3, 'six', 8)}><T tex={'\\text{count} = 6'} size={84} /></Fd>
          <Fd x={960} y={700} s={wf(scene, 3, 'always')}><Txt size={54} color={RED} weight={900}>every number always shows up</Txt></Fd>
        </G>
        <G s={l(4, 0)}>
          {range(6).map((k) => <Fd key={k} x={sx(k, 6)} y={390} s={l(4, 0.1 + k * 0.05)}><Txt size={54} color={VIO} weight={900}>{k + 1}</Txt></Fd>)}
          <Fd x={960} y={500} s={wf(scene, 4, 'after all the others')}><Txt size={54} color={C.muted}>the 6 must land in spot 6</Txt></Fd>
          <Fd x={960} y={665} s={wf(scene, 4, 'one over six')}><T tex={'\\dfrac{1}{6}'} size={64} /></Fd>
        </G>
      </TrapCard>
      {/* D: 3/5 each is more than a coin flip */}
      <TrapCard ch={3} s={l(5, 0)}>
        <Fd x={500} y={430} s={wf(scene, 5, 'take away')}><T tex={'4 - 1'} size={72} /></Fd>
        <Fd x={685} y={430} s={wf(scene, 5, 'three is left')}><T tex={'= 3'} size={72} /></Fd>
        <Fd x={1290} y={430} s={wf(scene, 6, 'three over five')}><T tex={'3 \\div 5 = \\dfrac{3}{5}'} size={72} /></Fd>
        <Fd x={640} y={670} s={wf(scene, 6, 'more than')}><T tex={'\\dfrac{3}{5} > \\dfrac{1}{2}'} size={72} color={RED} /></Fd>
        <Coin x={1190} y={670} r={60} s={wf(scene, 6, 'more than')} />
        <Fd x={1500} y={670} s={wf(scene, 6, 'coin flip')}><Txt size={48} color={C.muted}>a fair coin flip</Txt></Fd>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <VCard y={250} start={l(0, 0.08)} m1={wf(scene, 0, 'even number')} m2={wf(scene, 1, 'different numbers')} />
      {range(6).map((k) => (
        <Tile key={k} d={k + 1} x={px(k, 6, 960, 150)} y={640} kind={k % 2 === 1 ? 'g' : 'w'} s={l(0, 0.4 + k * 0.05)} />
      ))}
      <Fd x={960} y={770} s={wf(scene, 0, 'even number')}><Txt size={48} color={GRN} weight={900}>any even number stops the game</Txt></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard y={170} start={-99} m1={-99} m2={-99} />
    <PauseCountdown scene={scene} y={640} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VX = (k: number) => px(k, 6, 960, 150); // tiles 1..6
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const t = lineEnd(scene, 3);
  const quarter = wf(scene, 2, 'one over four');
  return (
    <AbsoluteFill>
      {range(6).map((k) => (
        <Tile key={k} d={k + 1} x={VX(k)} y={260} kind={k === 2 && f >= l(1, 0.1) ? 'p' : k % 2 === 1 ? 'g' : 'k'} s={l(0, 0.08 + k * 0.05)} />
      ))}
      <G s={-99} e={l(1, 0)}>
        <Fd x={VX(3)} y={375} s={wf(scene, 0, 'last roll')}><Pill bg={GRN} size={48}>+1 (the last roll)</Pill></Fd>
        {[0, 2, 4].map((k) => (
          <Fd key={k} x={VX(k)} y={160} s={wf(scene, 0, 'ask about', k * 3)}>
            <Box w={80} h={80} border={VIO} style={{ fontSize: 56, fontWeight: 900, color: VIO, borderRadius: 40 }}>?</Box>
          </Fd>
        ))}
      </G>
      <G s={l(1, 0.05)} e={l(3, 0)}>
        <Tile d={3} x={560} y={600} kind="p" s={wf(scene, 1, 'take the three')} />
        <Fd x={960} y={600} s={wf(scene, 1, 'races')}><Txt size={70} color={C.muted}>vs</Txt></Fd>
        {[2, 4, 6].map((d, n) => <Tile key={d} d={d} x={1230 + n * 130} y={600} kind="g" s={wf(scene, 1, 'three faces', n * 8)} />)}
        <Fd x={560} y={715} s={wf(scene, 1, 'take the three')}><Txt size={50} color={VIO} weight={900}>1 face</Txt></Fd>
        <Fd x={1360} y={715} s={wf(scene, 1, 'three faces')}><Txt size={50} color={GRN} weight={900}>3 faces</Txt></Fd>
        <Fd x={960} y={795} s={quarter}><Txt size={50}>1 of the 4 faces that matter</Txt></Fd>
      </G>
      <G s={l(2, 0)}>
        <Fd x={VX(2)} y={430} s={quarter}><T tex={'\\dfrac{1}{4}'} size={72} color={VIO} /></Fd>
        {[0, 4].map((k, n) => (
          <Fd key={k} x={VX(k)} y={430} s={quarter + 16 + n * 12}><T tex={'\\dfrac{1}{4}'} size={72} /></Fd>
        ))}
      </G>
      <G s={l(3, 0.05)}>
        <Fd x={780} y={670} s={wf(scene, 3, 'one plus')}><T tex={'1 + 3 \\times \\dfrac{1}{4}'} size={90} /></Fd>
        <Fd x={1140} y={670} s={wf(scene, 3, 'seven over four')}><T tex={'= \\dfrac{7}{4}'} size={90} /></Fd>
        <Fd x={1360} y={670} s={t}><Ck size={90} /></Fd>
      </G>
      <Sequence from={t} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={960} y={280} s={l(0, 0.1)}>
        <Box w={1560} h={260} border={VIO} style={{ fontSize: 58, fontWeight: 900, padding: '0 40px', textAlign: 'center', lineHeight: 1.3, whiteSpace: 'normal' }}>
          <span>Average count = add up the <span style={{ color: GRN }}>chances</span> of each <span style={{ color: VIO }}>yes‑or‑no</span> question</span>
        </Box>
      </Fd>
      <Tile d={3} x={600} y={520} kind="p" s={l(1, 0.1)} />
      <Coin x={960} y={520} r={60} s={l(1, 0.25)} />
      <Tile d={6} x={1320} y={520} kind="g" s={l(1, 0.15)} />
      <Fd x={960} y={710} s={l(1, 0.5)}><T tex={'\\dfrac{1}{2}'} size={72} /></Fd>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const x = (i: number) => 300 + (i - 2.5) * 104;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who Shows</span>, <span key="b"><span style={{ color: RED }}>Up?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        {range(6).map((i) => (
          <Tile key={i} d={i + 1} x={x(i)} y={400} size={96} kind={i === 5 ? 'g' : 'w'} still />
        ))}
        {range(5).map((i) => (
          <div key={i} style={{ position: 'absolute', left: x(i) - 33, top: 250, width: 66, height: 66, borderRadius: 33, background: C.amber, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
        ))}
        <div style={{ position: 'absolute', left: x(5) + 62, top: 340, width: 12, height: 120, borderRadius: 6, background: RED }} />
      </div>
    </ThumbFrame>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-split': Sol1Split, 'sol1-race': Sol1Race, 'sol1-add': Sol1Add,
  'sol2-list': Sol2List, 'sol2-avg': Sol2Avg, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;
