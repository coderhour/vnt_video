import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-twice-the-rolls';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const AC = C.violet; // Ana
const BC = C.primary; // Bea
const GOLD = '#f59e0b'; // a six / heads
const AMB = '#f59f0a'; // the riddle number 91
const RED = C.red;
const GREEN = C.green;
const SHADOW = '0 8px 30px rgba(30,40,80,0.08)';
const who = (o: 'A' | 'B') => (o === 'A' ? AC : BC);
const nm = (o: 'A' | 'B') => (o === 'A' ? 'Ana' : 'Bea');

// ---------- pieces ----------
type Face = number | string;

/** A die tile (digit) or a coin (H / T). A six or an H is gold. Absolute inside whatever positioned parent it is in. */
const Tile: React.FC<{ x: number; y: number; face: Face; color: string; s?: number; o?: number; coin?: boolean; miss?: boolean; hi?: boolean }> = ({
  x, y, face, color, s = 90, o = 1, coin = false, miss = false, hi = false,
}) => {
  const gold = face === 6 || face === 'H';
  return (
    <>
      <div
        style={{
          position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box',
          borderRadius: coin ? '50%' : s * 0.2, background: gold ? GOLD : C.card, border: `${Math.max(3, s * 0.04)}px solid ${hi ? GREEN : color}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.58, fontWeight: 900, color: C.ink,
          opacity: o, transform: `scale(${0.6 + 0.4 * o})`, boxShadow: hi ? `0 0 0 6px rgba(33,196,93,0.35)` : '0 3px 10px rgba(30,40,80,0.08)',
        }}
      >
        {face}
      </div>
      {miss && o > 0.5 && <div style={{ position: 'absolute', left: x, top: y + s + 2, width: s, textAlign: 'center', fontSize: 26, fontWeight: 700, color: C.muted, opacity: o }}>miss</div>}
    </>
  );
};

type RollSpec = { face: Face; start: number };

/** One row of rolls: name tag + tiles (from x0, step 105). `qFrom` adds a faded "?" tile after the rolls. */
const RollRow: React.FC<{ y: number; owner: 'A' | 'B'; rolls: RollSpec[]; coin?: boolean; x0?: number; tag?: boolean; o?: number; showMiss?: boolean }> = ({
  y, owner, rolls, coin = false, x0 = 220, tag = true, o = 1, showMiss = false,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: o }}>
      {tag && <Text x={40} y={y + 14} w={170} size={44} weight={900} color={who(owner)}>{nm(owner)}</Text>}
      {rolls.map((r, i) => (
        <Tile key={i} x={x0 + i * 105} y={y} face={r.face} color={who(owner)} coin={coin} o={ease(f, r.start, 8)} miss={showMiss && r.face !== 6 && r.face !== 'H'} />
      ))}
    </div>
  );
};

/** A round of rolls: a box of slots. Owners per slot; tiles per slot (null = empty). Slot 120, gap 10, padding 12. */
const SLOT = 120;
const roundW = (n: number) => n * SLOT + (n - 1) * 10 + 24;
const slotCx = (x: number, s: number, j: number) => x + (12 + SLOT / 2 + j * 130) * s;
const Round: React.FC<{
  x: number; y: number; s?: number; owners: ('A' | 'B')[]; tiles?: ({ face: Face; start: number } | null)[]; tileO?: number; o?: number;
  labels?: boolean; coin?: boolean; hi?: number; labelSize?: number; empties?: boolean;
}> = ({ x, y, s = 1, owners, tiles = [], tileO = 1, o = 1, labels = true, coin = false, hi = -1, labelSize = 34, empties = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: roundW(owners.length), height: SLOT + 24, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, borderRadius: 22, border: `3px solid ${C.line}`, boxSizing: 'border-box', boxShadow: SHADOW }} />
      {owners.map((ow, j) => (
        <div key={j}>
          {labels && (
            <div style={{ position: 'absolute', left: 12 + j * 130, top: -46, width: SLOT, textAlign: 'center', fontSize: labelSize, fontWeight: 900, color: who(ow) }}>{nm(ow)}</div>
          )}
          {empties && (
            <div
              style={{
                position: 'absolute', left: 12 + j * 130, top: 12, width: SLOT, height: SLOT, boxSizing: 'border-box', borderRadius: 18,
                background: ow === 'B' ? 'rgba(12,194,129,0.14)' : 'rgba(123,97,255,0.05)', border: `2px dashed ${ow === 'B' ? BC : '#c9c2f5'}`,
              }}
            />
          )}
          {tiles[j] && <Tile x={12 + j * 130 + 15} y={27} face={tiles[j]!.face} color={who(ow)} coin={coin} o={ease(f, tiles[j]!.start, 6) * tileO} hi={hi === j} />}
        </div>
      ))}
    </div>
  );
};

type Seg = { v: number; owner: 'A' | 'B'; label?: string };
const Bar: React.FC<{ x: number; y: number; w: number; h: number; segs: Seg[]; starts?: number[]; glow?: number; fs?: number; o?: number }> = ({
  x, y, w, h, segs, starts, glow = 0, fs = 56, o = 1,
}) => {
  const f = useCurrentFrame();
  const total = segs.reduce((a, b) => a + b.v, 0);
  let left = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      {segs.map((sg, i) => {
        const wi = (sg.v / total) * w;
        const g = starts ? ease(f, starts[i], 14) : 1;
        const l = left;
        left += wi;
        const isB = sg.owner === 'B';
        if (g < 0.04) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: l, top: 0, width: wi * g, height: h, boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap',
              background: who(sg.owner), borderRadius: 14, border: '4px solid #fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: fs, fontWeight: 900,
              boxShadow: isB && glow > 0 ? `0 0 0 ${6 * glow}px rgba(33,196,93,${0.55 * glow}), 0 0 ${40 * glow}px rgba(33,196,93,${0.6 * glow})` : 'none',
              opacity: !isB && glow > 0 ? 1 - 0.45 * glow : 1,
            }}
          >
            {g > 0.95 ? sg.label ?? sg.v : ''}
          </div>
        );
      })}
    </div>
  );
};

const SEG_STD: Seg[] = [{ v: 36, owner: 'A' }, { v: 30, owner: 'B' }, { v: 25, owner: 'A' }];

const Boxed: React.FC<{ x: number; y: number; start: number; tex: string; size?: number }> = ({ x, y, start, tex, size = 72 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.85 + 0.15 * p})`, background: 'rgba(33,196,93,0.14)', border: `5px solid ${GREEN}`, borderRadius: 24, padding: '8px 36px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
  );
};

const ChimeAt: React.FC<{ frame: number }> = ({ frame }) => (
  <Sequence from={frame} durationInFrames={70} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const BigX: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.5 + 0.5 * p})` }}>
      <circle cx={45} cy={45} r={43} fill={RED} />
      <path d="M28 28 L62 62 M62 28 L28 62" stroke="#fff" strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

const CHOICES = [T`\dfrac{25}{91}`, T`\dfrac{30}{91}`, T`\dfrac13`, T`\dfrac{36}{91}`, T`\dfrac{5}{11}`];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hi?: number; hiStart?: number; o?: number; w?: number; step?: number }> = ({ y, start, hi = -1, hiStart = 0, o = 1, w = 260, step = 282 }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiStart, 12);
  return (
    <>
      {CHOICES.map((c, i) => {
        const on = i === hi ? h : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: 140 + i * step, top: y, width: w, height: 150, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
              borderRadius: 18, background: on > 0 ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${on > 0 ? GREEN : 'transparent'}`,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10), opacity: ease(f, start(i), 10) * o,
            }}
          >
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
            {on > 0 && (
              <svg width={52} height={52} viewBox="0 0 54 54" style={{ position: 'absolute', right: -14, top: -20, transform: `scale(${on})` }}>
                <circle cx={27} cy={27} r={27} fill={GREEN} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

const fu = (f: number, start: number): React.CSSProperties => fadeUp(f, start);
const TexAt: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; o?: number; center?: boolean; w?: number }> = ({ x, y, start, tex, size = 60, color, o = 1, center = false, w = 400 }) => {
  const f = useCurrentFrame();
  const st = fu(f, start);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...st, opacity: (st.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; size?: number; children: React.ReactNode; soft?: boolean }> = ({ x, y, color, start, size = 44, children, soft }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: soft ? C.card : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, ...fu(f, start) }}>
      {children}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l91 = at(scene, 0, 0.62);
  const p = ease(f, l91, 10);
  const wob = Math.sin((f - l91) * 0.9) * Math.max(0, 1 - (f - l91) / 24) * 8;
  return (
    <>
      <RollRow y={300} owner="A" rolls={[3, 5, 1, 6].map((face, i) => ({ face, start: 2 + i * 5 }))} showMiss />
      <RollRow y={470} owner="B" rolls={[2, 6].map((face, i) => ({ face, start: 4 + i * 6 }))} showMiss />
      <div style={{ position: 'absolute', left: 1180, top: 290, width: 600, textAlign: 'center', fontSize: 200, fontWeight: 900, color: AMB, opacity: p, transform: `scale(${0.7 + 0.3 * p}) rotate(${wob}deg)`, whiteSpace: 'nowrap' }}>91?</div>
      <Chip x={1280} y={560} color={AC} start={at(scene, 1, 0.05)} size={52}>Where from?</Chip>
    </>
  );
};

const PROMPT = (
  <>
    Ana and Bea each roll their own fair six-sided die again and again until they roll a 6, and each counts her rolls, including the roll of 6. What is the probability that Ana's count is{' '}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bea = [4, 2, 6].map((face, i) => ({ face, start: at(scene, 1, 0.06 + i * 0.1) }));
  const ana = [1, 5, 3, 2, 4, 6].map((face, i) => ({ face, start: at(scene, 1, 0.35 + i * 0.1) }));
  const hl = (i: number) => (f >= at(scene, i, 0) && f < at(scene, i + 1, 0) ? 1 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 115, width: 1700, boxSizing: 'border-box', padding: '22px 34px', background: C.card, borderRadius: 28, boxShadow: SHADOW, fontSize: 44, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, 0, 12), outline: `6px solid rgba(123,97,255,${0.2 * hl(0)})` }}>
        {PROMPT}
        <Mark on={at(scene, 2, 0.15)}>at least twice Bea's count</Mark>?
      </div>
      <RollRow y={385} owner="A" rolls={ana} />
      <RollRow y={490} owner="B" rolls={bea} />
      <Chip x={900} y={505} color={BC} start={at(scene, 1, 0.38)} size={40} soft>count 3</Chip>
      <Chip x={900} y={400} color={AC} start={at(scene, 1, 0.98)} size={40} soft>count 6</Chip>
      <ChoiceRow y={650} start={(i) => (i < 2 ? at(scene, 3, 0.1 + i * 0.4) : at(scene, 4, 0.0 + (i - 2) * 0.33))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.max(0, Math.sin(((f - at(scene, 1, 0.05)) / 12) * Math.PI)) * (f >= at(scene, 1, 0.05) && f < at(scene, 1, 0.5) ? 1 : 0);
  return (
    <>
      <RollRow y={170} owner="A" rolls={[3, 5, 1, 2, 4, 6].map((face, i) => ({ face, start: at(scene, 0, 0.5 + i * 0.07) }))} />
      <RollRow y={320} owner="B" rolls={[2, 5, 6].map((face, i) => ({ face, start: at(scene, 0, 0.05 + i * 0.1) }))} />
      <Chip x={900} y={190} color={AC} start={at(scene, 0, 0.8)} size={46}>Ana: 6 or more</Chip>
      <Chip x={900} y={340} color={BC} start={at(scene, 0, 0.35)} size={46}>Bea: 3</Chip>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 480, display: 'flex', justifyContent: 'center', ...fu(f, at(scene, 0, 0.88)) }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 44px', boxShadow: SHADOW, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 64, fontWeight: 900, color: AC }}>Ana</span>
          <span style={{ display: 'inline-block', fontSize: 64, fontWeight: 900, margin: '0 22px', transform: `scale(${pulse})` }}>≥ 2 ×</span>
          <span style={{ fontSize: 64, fontWeight: 900, color: BC }}>Bea</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 140, top: 640, display: 'flex', alignItems: 'center', gap: 20, fontSize: 46, fontWeight: 800, ...fu(f, at(scene, 1, 0.25)) }}>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GREEN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Ana exactly 6 is OK: 6 = 2 × 3
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center', ...fu(f, at(scene, 2, 0.15)) }}>
        <div style={{ background: AC, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>Goal: the chance that Ana's count ≥ 2 × Bea's count</div>
      </div>
    </>
  );
};

const makePause = (lines: React.ReactNode[], withChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {lines.map((p, i) => (
        <Text key={i} x={110} y={150 + i * 100} w={1100} size={48} weight={700} style={fu(f, 6 + i * 4)}>{p}</Text>
      ))}
      {withChoices && <ChoiceRow y={640} start={() => 8} w={220} step={238} />}
      <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
    </>
  );
};
const A = <b style={{ color: AC }}>Ana</b>;
const B = <b style={{ color: BC }}>Bea</b>;
const Try1 = makePause([<>{A} and {B} roll a die until their first 6.</>, 'Each counts her rolls, the 6 included.', <>Chance that {A}'s count ≥ 2 × {B}'s count?</>], true);
const Try2 = makePause([<>{A} and {B} flip a fair coin until the first heads.</>, 'Each counts her flips, the heads included.', <>Chance that {A}'s count ≥ 2 × {B}'s count?</>], false);

const Sol1Bea: SceneComponent = ({ scene }) => {
  const rows: { y: number; faces: Face[]; tex: string; at: number }[] = [
    { y: 250, faces: [6], tex: T`P(\text{Bea}=1)=\dfrac16`, at: 1 },
    { y: 410, faces: [3, 6], tex: T`P(\text{Bea}=2)=\dfrac56\cdot\dfrac16`, at: 2 },
    { y: 570, faces: [4, 2, 6], tex: T`P(\text{Bea}=3)=\left(\dfrac56\right)^2\dfrac16`, at: 3 },
  ];
  return (
    <>
      <Chip x={120} y={150} color={BC} start={at(scene, 0, 0.35)} size={46}>Fix Bea's count first</Chip>
      {rows.map((r, k) => (
        <div key={k}>
          <RollRow y={r.y} owner="B" tag={k === 0} x0={220} rolls={r.faces.map((face, i) => ({ face, start: at(scene, r.at, 0.1 + i * 0.12) }))} showMiss />
          <TexAt x={720} y={r.y - 8} start={at(scene, r.at, 0.4)} tex={r.tex} size={56} />
        </div>
      ))}
      <Chip x={520} y={730} color={RED} start={at(scene, 3, 0.55)} size={44} soft>each extra miss: × 5/6</Chip>
    </>
  );
};

const Brace: React.FC<{ x: number; y: number; w: number; o: number; down?: boolean }> = ({ x, y, w, o, down = false }) => (
  <svg width={w} height={30} viewBox={`0 0 ${w} 30`} style={{ position: 'absolute', left: x, top: y, opacity: o, transform: down ? 'scaleY(-1)' : undefined }}>
    <path d={`M2 28 Q2 12 ${w / 4} 12 L${w / 2 - 14} 12 Q${w / 2} 12 ${w / 2} 2 Q${w / 2} 12 ${w / 2 + 14} 12 L${w * 0.75} 12 Q${w - 2} 12 ${w - 2} 28`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
  </svg>
);

const Sol1Ana: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = (i: number) => ease(f, at(scene, 1, 0.1 + i * 0.1), 8);
  // tiles: misses (white) then a "?" tile
  const q = (idx: number, startFrame: number, lastFrame?: number) => (
    <div style={{ position: 'absolute', left: 220 + idx * 105, top: 360, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 18, border: `3px dashed ${AC}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: AC, opacity: ease(f, startFrame, 8) * (lastFrame ? 1 - ease(f, lastFrame, 8) : 1) }}>?</div>
  );
  const l3 = at(scene, 2, 0);
  const l4 = at(scene, 3, 0);
  return (
    <>
      <Chip x={120} y={150} color={AC} start={at(scene, 0, 0.1)} size={46}>Ana ≥ 2 rolls</Chip>
      <Text x={40} y={374} w={170} size={44} weight={900} color={AC}>Ana</Text>
      {range(3).map((i) => (
        <Tile key={i} x={220 + i * 105} y={360} face={[2, 4, 3][i]} color={AC} o={i === 0 ? mk(0) : ease(f, l3 + 6 + i * 10, 8)} miss />
      ))}
      {q(1, at(scene, 1, 0.5), l3 + 12)}
      {q(3, l3 + 40)}
      <Tile x={220 + 3 * 105} y={360} face={'…'} color={AC} o={ease(f, l4 + 6, 8)} />
      <Brace x={220} y={322} w={3 * 105 - 15} o={ease(f, l4 + 20, 10)} />
      <Text x={120} y={258} w={760} size={40} weight={800} color={C.ink} style={fu(f, l4 + 22)}>
        first 2<span style={{ color: BC }}>b</span> − 1 rolls: all miss
      </Text>
      <TexAt x={880} y={200} start={at(scene, 1, 0.55)} tex={T`P(\text{Ana}\ge 2)=\dfrac56`} size={56} />
      <TexAt x={880} y={370} start={at(scene, 2, 0.55)} tex={T`P(\text{Ana}\ge 4)=\left(\dfrac56\right)^3`} size={56} />
      <TexAt x={880} y={560} start={at(scene, 3, 0.45)} tex={T`P(\text{Ana}\ge 2\textcolor{#0cc281}{b})=\left(\dfrac56\right)^{2\textcolor{#0cc281}{b}-1}`} size={56} />
    </>
  );
};

const Sol1Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  const A_O = fadeTo(f, l3 - 4, 0, 10);
  const B_O = fadeTo(f, l5 - 4, 0, 10);
  const flash = 1 + 0.1 * Math.max(0, Math.sin(((f - at(scene, 5, 0.55)) / 14) * Math.PI)) * (f >= at(scene, 5, 0.55) && f < at(scene, 5, 0.55) + 14 ? 1 : 0);
  return (
    <>
      <div style={{ opacity: A_O }}>
        <TexAt x={120} y={150} start={at(scene, 0, 0.45)} tex={T`b=1:\ \ \dfrac16\cdot\dfrac56=\dfrac{5}{36}`} size={64} />
        <TexAt x={120} y={320} start={at(scene, 1, 0.3)} tex={T`b=2:\ \ \dfrac{5}{36}\cdot\textcolor{#0cc281}{\dfrac56}\cdot\textcolor{#7b61ff}{\left(\dfrac56\right)^{2}}`} size={64} />
        <Chip x={1180} y={335} color={BC} start={at(scene, 1, 0.5)} size={38}>Bea: +1 miss</Chip>
        <Chip x={1180} y={410} color={AC} start={at(scene, 1, 0.7)} size={38}>Ana: +2 misses</Chip>
        <TexAt x={120} y={540} start={at(scene, 2, 0.3)} tex={T`\left(\dfrac56\right)^3=\dfrac{125}{216}`} size={64} />
        <Chip x={780} y={565} color={C.muted} start={at(scene, 2, 0.75)} size={40} soft>the ratio</Chip>
      </div>
      <div style={{ opacity: B_O }}>
        <div style={{ opacity: 1 - ease(f, at(scene, 4, 0.05), 8), position: 'absolute', left: 0, top: 0 }}>
          <TexAt x={80} y={180} start={at(scene, 3, 0.3)} tex={T`\dfrac{5}{36}+\dfrac{5}{36}\cdot\dfrac{125}{216}+\dfrac{5}{36}\left(\dfrac{125}{216}\right)^2+\cdots`} size={56} />
        </div>
        <TexAt x={80} y={180} start={at(scene, 4, 0.05)} tex={T`\dfrac{5}{36}+\underbrace{\dfrac{5}{36}\cdot\dfrac{125}{216}+\dfrac{5}{36}\left(\dfrac{125}{216}\right)^2+\cdots}_{\text{ratio}\,\times\,S}`} size={56} o={f >= at(scene, 4, 0.05) ? 1 : 0} />
        <TexAt x={80} y={470} start={at(scene, 4, 0.5)} tex={T`S=\dfrac{5}{36}+\dfrac{125}{216}\,S`} size={64} />
      </div>
      <div style={{ opacity: fadeTo(f, at(scene, 7, 0) - 2, 0, 10) }}>
        <TexAt x={120} y={130} start={at(scene, 5, 0.1)} tex={T`S\left(1-\dfrac{125}{216}\right)=\dfrac{5}{36}`} size={60} />
        <div style={{ position: 'absolute', left: 120, top: 320, transform: `scale(${flash})`, transformOrigin: '0 50%', ...fu(f, at(scene, 5, 0.5)) }}>
          <Tex tex={T`1-\dfrac{125}{216}=\textcolor{#f59f0a}{\dfrac{91}{216}}`} size={60} />
        </div>
        <TexAt x={120} y={490} start={at(scene, 6, 0.3)} tex={T`S=\dfrac{5}{36}\cdot\dfrac{216}{91}`} size={60} />
      </div>
      <TexAt x={120} y={150} start={at(scene, 7, 0.02)} tex={T`S=\dfrac{5}{36}\cdot\dfrac{216}{91}`} size={60} o={f >= at(scene, 7, 0) ? 1 : 0} />
      <Boxed x={120} y={340} start={at(scene, 7, 0.15)} tex={T`S=\dfrac{30}{91}`} />
      <ChoiceRow y={560} start={() => at(scene, 7, 0.1)} hi={1} hiStart={at(scene, 7, 0.55)} />
      <ChimeAt frame={at(scene, 7, 0.95)} />
    </>
  );
};

// ---------- solution 2 ----------
const R_X = [120, 550, 980];
const R_Y = 260;
const STREAM_FACES: Face[][] = [[3, 5, 2], [4, 1, 3], [2, 6, 0]];

const Sol2Stream: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const owners: ('A' | 'B')[] = ['A', 'B', 'A'];
  const t3 = (k: number) => at(scene, 2, 0.04 + k * 0.13);
  const tilesFor = (r: number) =>
    range(3).map((j) => {
      const k = r * 3 + j;
      if (r === 2 && j === 1) return { face: 6 as Face, start: at(scene, 3, 0.18) };
      if (r === 2 && j === 2) return null;
      return { face: STREAM_FACES[r][j], start: t3(k) };
    });
  const slideIn = (r: number) => ease(f, 4 + r * 8, 14);
  const l4 = at(scene, 3, 0);
  const anaMissPos: [number, number][] = [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0]];
  const ex = (x0: number, r2faces: (Face | null)[], label: string, st: number, spot: string) => {
    const o3: ('A' | 'B')[] = ['A', 'B', 'A'];
    const r1 = [2, 4, 3].map((face) => ({ face: face as Face, start: st }));
    const r2 = r2faces.map((face) => (face === null ? null : { face, start: st }));
    return (
      <>
        <Round x={x0} y={610} s={0.8} owners={o3} tiles={r1} labels={false} o={ease(f, st, 10)} />
        <Round x={x0 + 350} y={610} s={0.8} owners={o3} tiles={r2} labels={false} o={ease(f, st, 10)} />
        <Text x={x0} y={555} w={860} size={42} weight={700} color={C.muted} style={fu(f, st)}>first 6: round 2, Ana's {spot} spot</Text>
        <BigX x={x0} y={755} start={st + 10} size={64} />
        <Text x={x0 + 90} y={760} w={700} size={50} weight={900} color={RED} style={fu(f, st + 10)}>{label}</Text>
      </>
    );
  };
  return (
    <>
      <Text x={120} y={125} w={1500} size={44} weight={800} color={C.ink} style={fu(f, at(scene, 1, 0.1))}>Ana rolls <span style={{ color: AC }}>twice</span> for each roll of <span style={{ color: BC }}>Bea</span></Text>
      {range(3).map((r) => (
        <Round key={r} x={R_X[r] + (1 - slideIn(r)) * 300} y={R_Y} owners={owners} tiles={tilesFor(r)} o={slideIn(r)} hi={r === 2 && f >= l4 + 25 ? 1 : -1} />
      ))}
      <Chip x={1420} y={300} color={GREEN} start={l4 + 25} size={40}>Bea done</Chip>
      {anaMissPos.map(([r, j], i) => {
        const cx = R_X[r] + 12 + 60 + j * 130;
        const st = at(scene, 4, 0.34 + i * 0.09);
        const p = ease(f, st, 6);
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 20, top: 414, width: 40, height: 40, borderRadius: '50%', background: AC, color: '#fff', fontSize: 28, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${p})` }}>{i + 1}</div>
        );
      })}
      <Chip x={120} y={475} color={BC} start={at(scene, 4, 0.06)} size={44}>Bea: 3</Chip>
      <Chip x={430} y={475} color={AC} start={at(scene, 4, 0.3)} size={44}>Ana missed: 5</Chip>
      <Chip x={900} y={475} color={GREEN} start={at(scene, 4, 0.84)} size={44}>Ana needs ≥ 6 ✓</Chip>
      {ex(120, [6, null, null], 'Ana 3 < 2×2', at(scene, 5, 0.1), '1st')}
      {ex(1010, [3, 5, 6], 'Ana 4 < 2×3', at(scene, 5, 0.5), '2nd')}
    </>
  );
};

const Sol2Weights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0);
  const zoom = ease(f, at(scene, 0, 0.45), 26);
  const rx = R_X[2] + (660 - R_X[2]) * zoom;
  const ry = R_Y + (185 - R_Y) * zoom;
  const rs = 1 + 0.5 * zoom;
  const tilesOut = 1 - ease(f, at(scene, 0, 0.4), 12);
  const owners: ('A' | 'B')[] = ['A', 'B', 'A'];
  const xs = [0, 1, 2].map((j) => slotCx(rx, rs, j));
  const l4 = at(scene, 4, 0);
  const tex = [T`\dfrac16`, T`\dfrac56\cdot\dfrac16`, T`\dfrac{25}{36}\cdot\dfrac16`];
  const texAt = [at(scene, 1, 0.45), at(scene, 2, 0.45), at(scene, 3, 0.45)];
  const nums = [36, 30, 25];
  const swap = ease(f, l4 + 40, 10);
  const barStarts = [l4 + 70, l4 + 100, l4 + 130];
  const sumAt = at(scene, 5, 0.1);
  const l7 = at(scene, 6, 0);
  const glow = ease(f, l7 + 10, 14);
  const l8 = at(scene, 7, 0);
  const chipP = ease(f, at(scene, 5, 0.2), 24);
  const sumO = 1 - ease(f, l8 + 4, 10);
  return (
    <>
      {[0, 1].map((r) => (
        <Round key={r} x={R_X[r]} y={R_Y} owners={owners} tiles={range(3).map((j) => ({ face: STREAM_FACES[r][j], start: 0 }))} o={1 - ease(f, at(scene, 0, 0.3), 14)} />
      ))}
      <div style={{ position: 'absolute', left: 120, top: 440, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 0, 0.12), 10) * (1 - ease(f, at(scene, 0, 0.35), 10)) }}>↻ no six in the round: do it over</div>
      <Round x={rx} y={ry} s={rs} owners={owners} tiles={[null, { face: 6, start: 0 }, null]} tileO={tilesOut} labelSize={34} />
      {xs.map((cx, j) => (
        <div key={j}>
          <TexAt x={cx} y={ry + 160 * rs + 6 - 6} start={texAt[j]} tex={tex[j]} size={48} center w={300} o={1 - swap} />
          <div style={{ position: 'absolute', left: cx - 100, top: ry + 160 * rs + 8, width: 200, textAlign: 'center', fontSize: 70, fontWeight: 900, color: who(owners[j]), opacity: swap }}>{nums[j]}</div>
        </div>
      ))}
      <Chip x={1330} y={450} color={C.muted} start={l4 + 8} size={46} soft>× 216</Chip>
      <Bar x={160} y={555} w={1600} h={90} segs={SEG_STD} starts={barStarts} glow={glow} fs={56} />
      <div style={{ position: 'absolute', left: 250, top: 690, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, ...fu(f, sumAt), opacity: sumO * ease(f, sumAt, 14) }}>
        <Tex tex={T`36+30+25=`} size={64} />
        <div style={{ position: 'relative', width: 110, height: 90 }}>
          <div
            style={{
              position: 'absolute', left: 0, top: 4, width: 110, textAlign: 'center', fontSize: 72, fontWeight: 900, color: AMB, background: 'rgba(245,159,10,0.16)', borderRadius: 18,
              transform: `translate(${(1 - chipP) * 700}px, ${(1 - chipP) * -420}px) scale(${1 + (1 - chipP) * 0.2})`, opacity: ease(f, at(scene, 5, 0.2), 6),
            }}
          >
            91
          </div>
        </div>
      </div>
      <Boxed x={1000} y={668} start={l7 + 20} tex={T`\dfrac{30}{91}`} size={56} />
      <Chip x={1280} y={250} color={AC} start={l8 + 10} size={34}>Two counts race? One stream.</Chip>
      <ChimeAt frame={at(scene, 6, 0.95)} />
    </>
  );
};

// ---------- traps ----------
const Card: React.FC<{ s: number; e: number; children: React.ReactNode; xAt?: number }> = ({ s, e, children, xAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (1 - ease(f, e - 8, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1060, top: 190, width: 780, height: 600, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, boxShadow: SHADOW, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
      {xAt !== undefined && <BigX x={670} y={14} start={xAt} size={80} />}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PH = [0, 0, 0, 1, 0, 2, 0, 3];
  let idx = 0;
  for (let i = 0; i < 8; i++) if (f >= L(i)) idx = i;
  const ph = PH[idx];
  const owners: ('A' | 'B')[][] = [['A', 'B', 'A'], ['A', 'A', 'B'], ['B', 'A', 'A'], ['A', 'B']];
  const segs: Seg[][] = [
    SEG_STD,
    [{ v: 36, owner: 'A' }, { v: 30, owner: 'A' }, { v: 25, owner: 'B' }],
    [{ v: 36, owner: 'B' }, { v: 30, owner: 'A' }, { v: 25, owner: 'A' }],
    [{ v: 6, owner: 'A' }, { v: 5, owner: 'B' }],
  ];
  const change = L(idx);
  const pulse = idx === 0 || idx === 4 || idx === 6 ? 0 : ease(f, change + 4, 14) * (1 - ease(f, change + 70, 20));
  const ghostO = ease(f, L(0, 0.35), 12) * (1 - ease(f, L(2, 0.0), 10));
  const arrowO = ease(f, L(1, 0.25), 12) * (1 - ease(f, L(2, 0), 8));
  const sub = (t: string, st: number) => <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, ...fu(f, st) }}>{t}</div>;
  const more = (t: string, st: number) => <div style={{ position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center', fontSize: 42, fontWeight: 800, color: C.ink, ...fu(f, st) }}>{t}</div>;
  const frac = (tex: string, size = 90) => <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}><Tex tex={tex} size={size} color={RED} /></div>;
  return (
    <>
      <Round x={120} y={250} owners={owners[ph]} tiles={[]} />
      <div style={{ position: 'absolute', left: 120, top: 410, width: 860, opacity: ghostO }}>
        <div style={{ display: 'flex', width: 860, height: 56 }}>
          {range(3).map((i) => (
            <div key={i} style={{ flex: 1, boxSizing: 'border-box', border: `4px dashed ${C.muted}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>equal?</div>
          ))}
        </div>
      </div>
      <Bar x={120} y={500} w={860} h={96} segs={segs[ph]} glow={pulse * 0.9} fs={52} />
      <div style={{ position: 'absolute', left: 120, top: 612, opacity: arrowO, display: 'flex', alignItems: 'center', gap: 12, fontSize: 40, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 60, lineHeight: 1 }}>↑</span> first spot rolls first
      </div>
      {ph === 2 && idx === 5 && <Text x={120} y={640} w={860} size={40} weight={800} color={C.muted} style={fu(f, L(5, 0.2))}>Bea, Ana, Ana: Bea's spot is first</Text>}
      {ph === 3 && <Text x={120} y={640} w={860} size={40} weight={800} color={C.muted} style={fu(f, L(7, 0.6))}>one Ana spot: 6 · one Bea spot: 5</Text>}

      <Card s={L(0, 0.2)} e={L(2, 0)} xAt={L(1, 0.35)}>
        {frac(T`\dfrac13`)}
        {sub('three equal spots?', L(0, 0.6))}
      </Card>
      <Card s={L(2, 0.2)} e={L(4, 0)} xAt={L(3, 0.7)}>
        {frac(T`\dfrac{25}{91}`)}
        {sub('more than twice', L(2, 0.5))}
        {f >= L(3) && more('Ana, Ana, Bea: Bea\'s spot is last', L(3, 0.2))}
      </Card>
      <Card s={L(4, 0.2)} e={L(6, 0)} xAt={L(5, 0.7)}>
        {frac(T`\dfrac{36}{91}`, 62)}
        <div style={{ position: 'absolute', left: 36, top: 200, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, ...fu(f, L(4, 0.5)) }}>
          <Tex tex={T`\left(\dfrac56\right)^{2b-2}`} size={54} color={RED} />
          <span style={{ fontSize: 32, fontWeight: 900, color: '#fff', background: RED, borderRadius: 999, padding: '6px 18px' }}>one miss too few</span>
        </div>
        <div style={{ position: 'absolute', left: 36, top: 385, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, opacity: 0.5, ...fu(f, L(4, 0.6)) }}>
          <Tex tex={T`\left(\dfrac56\right)^{2b-1}`} size={54} color={C.muted} />
          <span style={{ fontSize: 32, fontWeight: 800, color: C.muted }}>the right power</span>
        </div>
      </Card>
      <Card s={L(6, 0.2)} e={L(8, 0)} xAt={L(7, 0.75)}>
        {frac(T`\dfrac{5}{11}`)}
        {sub('Ana > Bea  (not ≥ 2 ×)', L(6, 0.55))}
        {f >= L(7) && more('Ana, Bea: 6 to 5, so Bea gets 5 of 11', L(7, 0.2))}
      </Card>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ana = ['T', 'T', 'T', 'H'].map((face, i) => ({ face, start: at(scene, 0, 0.35 + i * 0.1) }));
  const bea = ['T', 'H'].map((face, i) => ({ face, start: at(scene, 0, 0.55 + i * 0.1) }));
  return (
    <>
      <Chip x={120} y={150} color={GOLD} start={4} size={46}>Fair coin: flip until heads</Chip>
      <RollRow y={300} owner="A" coin rolls={ana} />
      <RollRow y={430} owner="B" coin rolls={bea} />
      <Chip x={700} y={315} color={AC} start={at(scene, 0, 0.8)} size={40} soft>count 4</Chip>
      <Chip x={700} y={445} color={BC} start={at(scene, 0, 0.8)} size={40} soft>count 2</Chip>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', ...fu(f, at(scene, 1, 0.12)) }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '16px 44px', boxShadow: SHADOW, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 54, fontWeight: 900 }}><span style={{ color: AC }}>Ana</span>'s count ≥ 2 × <span style={{ color: BC }}>Bea</span>'s count = ?</span>
        </div>
      </div>
    </>
  );
};

const VariantAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const owners: ('A' | 'B')[] = ['A', 'B', 'A'];
  const rx = 660, ry = 185, rs = 1.5;
  const tex = [T`\dfrac12`, T`\dfrac12\cdot\dfrac12`, T`\dfrac14\cdot\dfrac12`];
  const l3 = at(scene, 2, 0);
  const glow = ease(f, l3 + 10, 14);
  return (
    <>
      <Chip x={120} y={140} color={GOLD} start={2} size={40}>coins: heads ends it</Chip>
      <Round x={rx} y={ry} s={rs} owners={owners} coin />
      {[0, 1, 2].map((j) => (
        <TexAt key={j} x={slotCx(rx, rs, j)} y={ry + 160 * rs - 6} start={at(scene, 0, 0.45 + j * 0.15)} tex={tex[j]} size={50} center w={300} />
      ))}
      <Bar x={160} y={590} w={1600} h={90} segs={[{ v: 4, owner: 'A' }, { v: 2, owner: 'B' }, { v: 1, owner: 'A' }]} starts={[at(scene, 1, 0.3), at(scene, 1, 0.5), at(scene, 1, 0.7)]} glow={glow} />
      <Boxed x={800} y={700} start={l3 + 20} tex={T`\dfrac27`} size={60} />
      <ChimeAt frame={at(scene, 2, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const card: React.CSSProperties = { position: 'absolute', left: 160, width: 1600, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: SHADOW, padding: '44px 50px 28px', display: 'flex', alignItems: 'center', gap: 50, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ ...card, top: 130, ...fu(f, at(scene, 0, 0.15)) }}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'normal', width: 900 }}>Fix one count → a power of the miss chance → add the series</div>
        <Tex tex={T`\left(\dfrac56\right)^{2b-1}`} size={64} />
      </div>
      <div style={{ ...card, top: 450, ...fu(f, at(scene, 1, 0.15)) }}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, whiteSpace: 'normal', width: 900 }}>One stream: which spot gets the first six?</div>
        <div style={{ position: 'relative', width: 404, height: 144 }}>
          <Round x={0} y={0} owners={['A', 'B', 'A']} labels={false} tiles={[]} />
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-bea': Sol1Bea,
  'sol1-ana': Sol1Ana,
  'sol1-sum': Sol1Sum,
  'sol2-stream': Sol2Stream,
  'sol2-weights': Sol2Weights,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VariantAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the trap hook + Ana's long row vs Bea's short row, no answer.
const TT: React.FC<{ x: number; y: number; face: Face; color: string }> = ({ x, y, face, color }) => {
  const gold = face === 6;
  return (
    <g>
      <rect x={x} y={y} width={114} height={114} rx={24} fill={gold ? GOLD : '#fff'} stroke={color} strokeWidth={9} />
      <text x={x + 57} y={y + 59} fontFamily={NUNITO} fontWeight={900} fontSize={70} textAnchor="middle" dominantBaseline="central" fill={C.ink}>{face}</text>
    </g>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>Think</span>, <span key="b" style={{ color: RED }}>It's 1/3?</span>]}>
    <svg viewBox="0 0 690 640" style={{ width: '100%', height: '100%' }}>
      <text x={10} y={52} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={AC}>Ana</text>
      {[2, 4, 1, 5, 6].map((fc, i) => <TT key={i} x={8 + i * 136} y={72} face={fc} color={AC} />)}
      <rect x={150} y={225} width={390} height={100} rx={50} fill={AMB} />
      <text x={345} y={277} fontFamily={NUNITO} fontWeight={900} fontSize={66} textAnchor="middle" dominantBaseline="central" fill="#fff">≥ 2× ?</text>
      <text x={10} y={402} fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={BC}>Bea</text>
      {[3, 6].map((fc, i) => <TT key={i} x={8 + i * 136} y={422} face={fc} color={BC} />)}
    </svg>
  </ThumbFrame>
);

export type { Scene };
