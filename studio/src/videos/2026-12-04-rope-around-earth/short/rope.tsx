// Fun Math short #2 "Rope around the Earth" (1080x1920, ~38 s, short-only: no long video), shared by the EN short
// (./Short.tsx) and the zh cut (../../2026-12-04-rope-around-earth-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-002 (banks/math_fun_facts.json, numbers in banks/math_fun_facts_verify.py and ../brief.md).
// Guess-first: the hook shows four equal chips (bank order: thinner than a hair, 1 mm, 16 cm, 1 m). `aha`: the Earth with a
// snug rope and `C = 2πr` (the only formula); the rope gets "+1 m" and lifts evenly (gap "?"); the "40,000 km" readout is
// struck out; the Earth shrinks into a basketball while the gap stays the same (on the ball the gap is drawn to scale:
// 0.159 / 0.12 ≈ 1.33 of the radius; on the Earth it is exaggerated, "not to scale"). `reveal`: "?" → "16 cm", answer chip ✓,
// trap chip ✕, the ball grows back into the Earth with the same gap. `bonus`: lift it 1 m = +6.3 m of rope (2π × 1 m).
// `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';

export type Lang = 'en' | 'zh';

const T = {
  en: {
    badge: 'Fun Math', guess: 'Comment your guess!', share: 'Send it to a friend!',
    q: <>Rope around the Earth, <span style={{ color: C.violet, whiteSpace: 'nowrap' }}>+1 m</span>. How high does it lift?</>,
    choices: [['Thinner than', 'a hair'], ['About', '1 mm'], ['About', '16 cm'], ['About', '1 m']],
    note: 'Perfectly round Earth, rope lifted evenly', notScale: ' (not to scale)',
    rope: '40,000 km of rope', km: '40,000 km', plus: '+1 m', ball: 'basketball', cm: '16 cm', m1: '1 m',
    bonus: <>1 m higher: <b style={{ color: C.amber }}>+6.3 m</b> of rope</>,
  },
  zh: {
    badge: '趣味数学', guess: '评论你的猜测！', share: '转发给朋友试试！',
    q: <>绕地球一圈的绳子加长<span style={{ color: C.violet, whiteSpace: 'nowrap' }}>1米</span>，能抬多高？</>,
    choices: [['比头发', '还细'], ['大约', '1毫米'], ['大约', '16厘米'], ['大约', '1米']],
    note: '假设地球是正圆球，绳子均匀抬起', notScale: '（示意图）',
    rope: '绳长4万公里', km: '4万公里', plus: '+1米', ball: '篮球', cm: '16厘米', m1: '1米',
    bonus: <>抬高1米：只需多加<b style={{ color: C.amber }}>6.3米</b>绳子</>,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const ROPE = '#b5772e';
const OCEAN = '#3c83f6';
const LAND = '#21c45d';
const BALL = '#f08a24';

// ---------- hook chips ----------
const CHIP_COLORS = [C.blue, C.violet, PINK, C.amber];
const GX = [100, 520];
const GY = [640, 895];
const CW = 400;
const CH = 230;

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; mark?: 'check' | 'cross'; strike?: boolean }> = ({ i, x, y, w, h, scale = 1, font = 104, mark, strike }) => {
  const t = useT();
  const [top, big] = t.choices[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', scale: String(scale) }}>
      <div style={{ fontSize: font * 0.4, fontWeight: 800, color: C.muted, lineHeight: 1.15 }}>{top}</div>
      <div style={{ fontSize: font, fontWeight: 900, color: CHIP_COLORS[i], lineHeight: 1.05, position: 'relative', whiteSpace: 'nowrap' }}>
        {big}
        {strike && <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 12, marginTop: -6, background: C.red, borderRadius: 6, transform: 'rotate(-10deg)' }} />}
      </div>
      {mark && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: mark === 'check' ? C.green : C.red, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark === 'check' ? '✓' : '✕'}</div>
      )}
    </div>
  );
};

const Grid: React.FC<{ scale?: (i: number) => number }> = ({ scale = () => 1 }) => (
  <>
    {[0, 1, 2, 3].map((i) => <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={scale(i)} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Question: React.FC<{ y?: number; size?: number }> = ({ y = 385, size }) => (
  <Text x={540} y={y} w={980} size={size ?? (React.useContext(LangCtx) === 'zh' ? 74 : 70)} weight={900} align="center" style={{ lineHeight: 1.1 }}>
    {useT().q}
  </Text>
);

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={30} origin="540px 870px">
        <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2, 3].map((i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={1} origin="540px 870px">
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={4} y={1150} />
    </>
  );
};

// ---------- the world: Earth (or basketball) + rope + gap marker ----------
const CX = 540;
const CY = 830;
const EARTH_R = 250;
const BALL_R = 75;
const GAP = 100; // px; on the ball this is to scale (gap / radius ≈ 1.33)

/** Earth in a 200x200 box (center 100,100, r 100): ocean + flat continent blobs, clipped to the disc. */
const EarthArt: React.FC = () => (
  <>
    <defs>
      <clipPath id="rope-earth-clip"><circle cx="100" cy="100" r="100" /></clipPath>
    </defs>
    <circle cx="100" cy="100" r="100" fill={OCEAN} />
    <g clipPath="url(#rope-earth-clip)" fill={LAND}>
      <path d="M38 30 C58 18 84 26 82 44 C80 58 66 60 62 74 C58 90 44 96 34 84 C24 72 22 48 38 30 Z" />
      <path d="M58 104 C72 98 86 108 84 124 C82 142 72 160 62 176 C56 186 48 178 50 164 C52 148 44 122 58 104 Z" />
      <path d="M106 28 C126 18 158 24 170 42 C180 58 164 66 150 66 C136 66 132 80 118 76 C104 72 96 40 106 28 Z" />
      <path d="M112 92 C130 86 152 94 154 112 C156 130 140 138 132 150 C124 162 108 156 106 140 C104 124 98 98 112 92 Z" />
      <path d="M150 140 C162 134 176 140 174 152 C172 162 158 166 150 160 C144 154 144 144 150 140 Z" />
    </g>
    <circle cx="100" cy="100" r="98" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="4" />
  </>
);

/** Basketball in the same 200x200 box. */
const BallArt: React.FC = () => (
  <>
    <circle cx="100" cy="100" r="100" fill={BALL} />
    <g fill="none" stroke="#4a2a12" strokeWidth="5">
      <line x1="100" y1="2" x2="100" y2="198" />
      <line x1="2" y1="100" x2="198" y2="100" />
      <path d="M32 18 Q78 100 32 182" />
      <path d="M168 18 Q122 100 168 182" />
    </g>
  </>
);

type WorldProps = {
  morph: number; // 0 = Earth, 1 = basketball
  gap: number; // px between the planet and the rope
  draw?: number; // rope draw-on 0..1
  s?: number; // whole-picture pop
  label?: React.ReactNode; // gap label
  labelColor?: string;
  labelScale?: number;
  plus?: number; // "+1 m" pill opacity
  radius?: number; // radius line + "r" label opacity
  r0?: number; // Earth radius override (px)
};

const World: React.FC<WorldProps> = ({ morph, gap, draw = 1, s = 1, label, labelColor = C.violet, labelScale = 1, plus = 0, radius = 0, r0 = EARTH_R }) => {
  const t = useT();
  const r = r0 + (BALL_R - r0) * morph;
  const rr = r + gap;
  const top = CY - r;
  const ropeTop = CY - rr;
  return (
    <div style={{ position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: `${CX}px ${CY}px` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g transform={`translate(${CX - r} ${CY - r}) scale(${r / 100})`}>
          <g opacity={1 - morph}><EarthArt /></g>
          <g opacity={morph}><BallArt /></g>
        </g>
        <circle cx={CX} cy={CY} r={rr} fill="none" stroke={ROPE} strokeWidth={11} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} transform={`rotate(-90 ${CX} ${CY})`} strokeLinecap="round" />
        {radius > 0 && (
          <g opacity={radius}>
            <line x1={CX} y1={CY} x2={CX + r} y2={CY} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
            <circle cx={CX} cy={CY} r={9} fill="#fff" />
            <text x={CX + r / 2} y={CY - 18} textAnchor="middle" fontSize={72} fontWeight={900} fontStyle="italic" fill="#fff">r</text>
          </g>
        )}
        {gap > 30 && label != null && (
          <g stroke={labelColor} strokeWidth={6} strokeLinecap="round" fill="none">
            <line x1={CX} y1={top - 8} x2={CX} y2={ropeTop + 12} />
            <path d={`M${CX - 12} ${top - 20} L${CX} ${top - 6} L${CX + 12} ${top - 20}`} />
            <path d={`M${CX - 12} ${ropeTop + 24} L${CX} ${ropeTop + 10} L${CX + 12} ${ropeTop + 24}`} />
          </g>
        )}
      </svg>
      {gap > 30 && label != null && (
        <div style={{ position: 'absolute', left: CX + 26, top: (top + ropeTop) / 2 - 42, height: 84, display: 'flex', alignItems: 'center', transform: `scale(${labelScale})`, transformOrigin: 'left center' }}>
          <div style={{ background: '#fff', border: `5px solid ${labelColor}`, borderRadius: 24, padding: '0 22px', fontSize: 56, fontWeight: 900, color: labelColor, whiteSpace: 'nowrap', lineHeight: '72px' }}>{label}</div>
        </div>
      )}
      {plus > 0 && (
        <div style={{ position: 'absolute', left: CX - rr - 90, top: CY - 42, width: 180, display: 'flex', justifyContent: 'center', opacity: plus, transform: `scale(${0.6 + 0.4 * plus})` }}>
          <div style={{ background: C.amber, color: '#fff', borderRadius: 24, padding: '0 22px', fontSize: 56, fontWeight: 900, lineHeight: '84px', whiteSpace: 'nowrap' }}>{t.plus}</div>
        </div>
      )}
    </div>
  );
};

const Formula: React.FC<{ o: number; hi?: number }> = ({ o, hi = 0 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 268, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ fontSize: 104, fontWeight: 900, color: C.ink, lineHeight: 1.05, fontStyle: 'italic', letterSpacing: 2 }}>
      C = 2π<span style={{ color: hi > 0 ? C.violet : C.ink, display: 'inline-block', transform: `scale(${1 + 0.25 * hi})` }}>r</span>
    </div>
  </div>
);

const Note: React.FC<{ o?: number; scaleNote: number }> = ({ o = 1, scaleNote }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 398, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>
      {t.note}<span style={{ opacity: scaleNote }}>{t.notScale}</span>
    </div>
  );
};

/** Readout / answer slot under the picture. */
const Slot: React.FC<{ o?: number; s?: number; children: React.ReactNode }> = ({ o = 1, s = 1, children }) => (
  <div style={{ position: 'absolute', left: 60, width: 860, top: 1186, height: 140, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: o, transform: `scale(${s})` }}>
    {children}
  </div>
);

const Readout: React.FC<{ color?: string; children: React.ReactNode }> = ({ color = C.blue, children }) => (
  <div style={{ background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '0 34px', fontSize: 58, fontWeight: 900, color: C.ink, lineHeight: '96px', whiteSpace: 'nowrap' }}>{children}</div>
);

const Struck: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <span style={{ position: 'absolute', left: -8, top: '50%', height: 10, marginTop: -5, width: `calc((100% + 16px) * ${on})`, background: C.red, borderRadius: 5, transform: 'rotate(-6deg)' }} />
  </span>
);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const l1 = at(scene, 1);
  const lift = at(scene, 1, 0.3);
  const l2 = at(scene, 2);
  const shrink = at(scene, 3, 0.2);
  const morph = ease(f, shrink, 45);
  const gap = 5 + (GAP - 5) * ease(f, lift, 30);
  const strike = ease(f, at(scene, 2, 0.25), 12);
  const pulse = f >= l2 && f < l2 + 40 ? Math.sin(((f - l2) / 40) * Math.PI) : 0;
  const readout = f < l1
    ? <Readout>{t.rope}</Readout>
    : f < shrink + 20
      ? <Readout><Struck on={strike}>{t.km}</Struck> <span style={{ color: C.amber }}>{t.plus}</span></Readout>
      : <Readout color={BALL}>{t.ball} <span style={{ color: C.amber }}>{t.plus}</span></Readout>;
  return (
    <>
      <World morph={morph} gap={gap} draw={ease(f, 4, 26)} s={pop(f, 0)} radius={ease(f, at(scene, 0, 0.7), 8) * fadeTo(f, lift, 0, 10)} label="?" labelScale={1 + 0.3 * pulse} plus={ease(f, l1, 10) * fadeTo(f, shrink - 10, 0, 10)} />
      <Formula o={ease(f, at(scene, 0, 0.3), 10)} hi={f >= at(scene, 0, 0.75) && f < at(scene, 0, 0.75) + 30 ? Math.sin(((f - at(scene, 0, 0.75)) / 30) * Math.PI) : 0} />
      <Note o={ease(f, 10, 12)} scaleNote={1 - morph} />
      <Slot s={f < l1 ? 1 : pop(f, f < shrink + 20 ? l1 : shrink + 20)}>{readout}</Slot>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 0, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={l1} src={SFX.click} volume={0.3} />
      <Sfx at={lift} src={SFX.whoosh} volume={0.22} />
      <Sfx at={at(scene, 2, 0.25)} src={SFX.click} volume={0.28} />
      <Sfx at={shrink} src={SFX.whoosh} volume={0.25} />
      <Sfx at={scene.frames - 24} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, 0.12); // "About sixteen centimeters" / "大约16厘米"
  const chime = at(scene, 0, 0.9);
  const l1 = at(scene, 1);
  const grow = at(scene, 1, 0.35);
  const morph = 1 - ease(f, grow, 40);
  const answered = f >= hit;
  return (
    <>
      <World morph={morph} gap={GAP} label={answered ? t.cm : '?'} labelColor={answered ? C.green : C.violet} labelScale={answered ? pop(f, hit) : 1} />
      <Formula o={1} />
      <Note scaleNote={1 - morph} />
      {answered && f < l1 && (
        <Slot s={pop(f, hit)}><Chip i={2} x={170} y={0} w={520} h={140} font={80} mark="check" /></Slot>
      )}
      {f >= l1 && (
        <Slot s={pop(f, l1)}><Chip i={0} x={170} y={0} w={520} h={140} font={72} mark="cross" strike={f >= l1 + 10} /></Slot>
      )}
      <Sfx at={hit} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={700} start={chime} seed={16} />
      <Sfx at={l1} src={SFX.buzz} volume={0.2} />
      <Sfx at={grow} src={SFX.whoosh} volume={0.22} />
    </>
  );
};

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const up = at(scene, 0, 0.15);
  const k = ease(f, up, 24);
  const gap = GAP + 70 * k;
  return (
    <>
      <World morph={0} gap={gap} r0={EARTH_R - 40 * k} label={k < 0.5 ? t.cm : t.m1} labelColor={k < 0.5 ? C.green : C.amber} labelScale={k < 0.5 ? 1 : pop(f, up + 12)} />
      <Formula o={1} />
      <Note scaleNote={1} />
      <Slot s={pop(f, at(scene, 0, 0.45))} o={f >= at(scene, 0, 0.45) ? 1 : 0}><Readout color={C.amber}>{t.bonus}</Readout></Slot>
      <Sfx at={up} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 0, 0.45)} src={SFX.click} volume={0.3} />
    </>
  );
};

// End: back to the hook's grid so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text={useT().share} choices={0} y={1150} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const RopeShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const RopeCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <FunChip />
      <Question y={390} size={lang === 'zh' ? 80 : 72} />
      {[0, 1, 2, 3].map((i) => <Chip key={i} i={i} x={[70, 550][i % 2]} y={[740, 1060][Math.floor(i / 2)]} w={460} h={290} font={124} />)}
    </AbsoluteFill>
  </LangCtx.Provider>
);
