// Fun Math short #1 "How many people for a shared birthday?" (1080x1920, ~37 s, short-only: no long video), shared by the
// EN short (./Short.tsx) and the zh cut (../../2026-12-03-birthday-23-people-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-001 (banks/math_fun_facts.json, numbers recomputed by banks/math_fun_facts_verify.py).
// Guess-first: the hook shows four equal chips (bank order 23, 57, 183, 366 people). `aha` seats people on a circle one at a
// time and draws a line for every pair, with live "people / pairs" readouts and a "chance two share a birthday" meter
// (exact: 1 − 365·364·…/365^n). After 22 people the meter waits just under 50%; in `reveal` person 23 joins and it crosses
// (50.7%). `bonus` grows the room to 57 (99.0%). `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG).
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
    badge: 'Fun Math', unit: 'people', guess: 'Comment your guess!', share: 'Send it to a friend!',
    q: <>How many people for a <span style={{ color: C.violet }}>50%</span> chance two share a birthday?</>,
    people: (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`, pairs: (n: number) => `${n} ${n === 1 ? 'pair' : 'pairs'}`,
    chance: '1 pair = 1 chance', meter: 'chance two share a birthday', note: '365 equally likely birthdays, ignoring Feb 29', days: '365 days ÷ 2',
  },
  zh: {
    badge: '趣味数学', unit: '人', guess: '评论你的猜测！', share: '转发给朋友试试！',
    q: <>至少几个人，两人同一天生日的概率才超过<span style={{ color: C.violet }}>50%</span>？</>,
    people: (n: number) => `${n}个人`, pairs: (n: number) => `${n}对`,
    chance: '1对 = 1次机会', meter: '有两人同一天生日的概率', note: '假设365天生日机会均等，不算2月29日', days: '365天 ÷ 2',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';
const TEAL = '#14a3a8';
const COLORS = [C.blue, C.violet, C.green, C.amber, PINK, TEAL];
const DONE = -999;

/** P(at least two of n people share a birthday), 365 equally likely days. */
const shared = (n: number) => {
  let p = 1;
  for (let k = 0; k < n; k++) p *= (365 - k) / 365;
  return 1 - p;
};

// ---------- hook chips ----------
const CHOICES = ['23', '57', '183', '366'];
const CHIP_COLORS = [C.blue, C.violet, PINK, C.amber];
const GX = [100, 520];
const GY = [640, 905];
const CW = 400;
const CH = 235;

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; mark?: 'check' | 'cross'; strike?: boolean }> = ({ i, x, y, w, h, scale = 1, font = 124, mark, strike }) => {
  const t = useT();
  return (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', scale: String(scale) }}>
    <div style={{ fontSize: font, fontWeight: 900, color: CHIP_COLORS[i], lineHeight: 1, position: 'relative' }}>
      {CHOICES[i]}
      {strike && <div style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 12, marginTop: -6, background: C.red, borderRadius: 6, transform: 'rotate(-12deg)' }} />}
    </div>
    <div style={{ fontSize: font * 0.38, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{t.unit}</div>
    {mark && (
      <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: mark === 'check' ? C.green : C.red, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark === 'check' ? '✓' : '✕'}</div>
    )}
  </div>
  );
};

const Grid: React.FC<{ scale?: (i: number) => number }> = ({ scale = () => 1 }) => (
  <>
    {CHOICES.map((_, i) => <Chip key={i} i={i} x={GX[i % 2]} y={GY[Math.floor(i / 2)]} w={CW} h={CH} scale={scale(i)} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Question: React.FC<{ y?: number; size?: number }> = ({ y = 385, size = 74 }) => (
  <Text x={540} y={y} w={980} size={size} weight={900} align="center" style={{ lineHeight: 1.1 }}>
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
      <PushIn frames={30} origin="540px 880px">
        <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {CHOICES.map((_, i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={1} origin="540px 880px">
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={4} y={1150} />
    </>
  );
};

// ---------- the room: people on a circle, a line per pair ----------
const CX = 540;
const CY = 785;
const R = 305;
const DRAW = 8; // frames for a person's new lines to draw

const Person: React.FC<{ x: number; y: number; s: number; color: string; size: number }> = ({ x, y, s, color, size }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${s})`, overflow: 'visible' }}>
    <circle cx="30" cy="30" r="29" fill="#fff" stroke={color} strokeWidth="4" />
    <circle cx="30" cy="22" r="10" fill={color} />
    <path d="M12 50 C14 36 46 36 48 50 Z" fill={color} />
  </svg>
);

type RoomProps = { joins: number[]; linesFrom?: number; lineFade?: number };

/** joins[k] = scene frame person k sits down (DONE = already seated). Positions spread evenly over the people seated so
 * far, so everyone slides round as each new person joins. Returns the room plus the live counts. */
const useRoom = (f: number, { joins, linesFrom = DONE, lineFade = 1 }: RoomProps) => {
  const seat = joins.map((j) => ease(f, j, 10));
  const n = seat.reduce((a, b) => a + b, 0);
  const pts = seat.map((_, k) => {
    // person k's angle uses the (smooth) number seated, starting at the left
    const a = Math.PI + (2 * Math.PI * k) / Math.max(n, 1);
    return [CX + R * Math.cos(a), CY + R * Math.sin(a)];
  });
  const draw = joins.map((j) => ease(f, Math.max(j + 4, linesFrom), DRAW));
  let pairs = 0;
  let people = 0;
  let partial = 0;
  joins.forEach((_, k) => {
    if (pop(f, joins[k]) > 0.5) people++;
    if (draw[k] >= 0.5) pairs += k;
    if (draw[k] > 0 && draw[k] < 1) partial = draw[k];
  });
  const total = joins.length;
  const alpha = lineFade * (n > 40 ? 0.13 : n > 15 ? 0.26 : n > 8 ? 0.4 : 0.7);
  const size = total > 30 ? 46 : 64;
  const lines: React.ReactNode[] = [];
  for (let b = 1; b < total; b++) {
    if (draw[b] <= 0.01) continue;
    for (let a = 0; a < b; a++) {
      const [xb, yb] = pts[b];
      const [xa, ya] = pts[a];
      const t = draw[b];
      lines.push(<line key={`${a}-${b}`} x1={xb} y1={yb} x2={xb + (xa - xb) * t} y2={yb + (ya - yb) * t} stroke={COLORS[b % COLORS.length]} strokeWidth={total > 40 ? 2.5 : 4} strokeOpacity={alpha} strokeLinecap="round" />);
    }
  }
  const node = (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>{lines}</svg>
      {pts.map(([x, y], k) => (seat[k] > 0.01 ? <Person key={k} x={x} y={y} s={pop(f, joins[k])} color={COLORS[k % COLORS.length]} size={size} /> : null))}
    </>
  );
  // the chance follows the newest person's lines in
  const chance = people <= 1 ? 0 : shared(people - 1) + (shared(people) - shared(people - 1)) * (partial || (pairs > 0 ? 1 : 0));
  return { node, people, pairs, chance };
};

const Readouts: React.FC<{ people: number; pairs: number; o?: number; hi?: boolean }> = ({ people, pairs, o = 1, hi }) => {
  const t = useT();
  return (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', gap: 28, opacity: o }}>
    <div style={{ background: C.blue, color: '#fff', borderRadius: 24, padding: '6px 32px', fontSize: 60, fontWeight: 900, minWidth: 260, textAlign: 'center' }}>{t.people(people)}</div>
    <div style={{ background: hi ? C.amber : C.violet, color: '#fff', borderRadius: 24, padding: '6px 32px', fontSize: 60, fontWeight: 900, minWidth: 260, textAlign: 'center' }}>{t.pairs(pairs)}</div>
  </div>
  );
};

const Note: React.FC<{ o: number }> = ({ o }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, textAlign: 'center', fontSize: 32, fontWeight: 700, color: C.muted, opacity: o }}>{useT().note}</div>
);

const Meter: React.FC<{ chance: number; o: number }> = ({ chance, o }) => {
  const W = 820;
  const over = chance >= 0.5;
  const pct = (Math.round(chance * 1000) / 10).toFixed(1);
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 80, top: 1150, width: W, opacity: o }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 8 }}>{t.meter}</div>
      <div style={{ position: 'relative', width: W, height: 92, borderRadius: 46, background: '#e3e6ee', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: W * chance, background: over ? C.green : C.violet }} />
        <div style={{ position: 'absolute', left: W / 2 - 3, top: 0, bottom: 0, width: 6, background: C.ink, opacity: 0.5 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: chance > 0.62 ? 'flex-start' : 'flex-end', padding: '0 34px', fontSize: 62, fontWeight: 900, color: chance > 0.62 ? '#fff' : C.ink }}>{pct}%</div>
      </div>
    </div>
  );
};

// Aha joins (scene frames): 2 people at once, the first line at the end of line 0 ("Count pairs"), 3 more halfway
// through line 1 ("Five people"), then 17 more over the last line, stopping at 22 people (47.6%, just under 50%).
const ahaPlan = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const five = at(scene, 1, 0.5);
  const last = at(scene, 3);
  const step = (scene.frames - 12 - last) / 17;
  const joins = [0, 5, five, five + 6, five + 12];
  for (let k = 5; k < 22; k++) joins.push(last + Math.round((k - 5) * step));
  return { joins, linesFrom: at(scene, 0, 0.7), five };
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const plan = ahaPlan(scene);
  const { node, people, pairs, chance } = useRoom(f, { joins: plan.joins, linesFrom: plan.linesFrom });
  const pulse = at(scene, 2);
  return (
    <>
      {node}
      <Readouts people={people} pairs={pairs} o={1} hi={f >= plan.linesFrom && f < plan.linesFrom + 38} />
      <Meter chance={chance} o={ease(f, pulse, 10)} />
      {/* "every pair is a chance": the pair lines flash once */}
      {f >= pulse && f < pulse + 50 && (
        <div style={{ position: 'absolute', left: CX - 260, top: CY - 50, width: 520, display: 'flex', justifyContent: 'center', opacity: Math.min(1, 3 * Math.sin(((f - pulse) / 50) * Math.PI)) }}>
          <div style={{ background: '#fff', border: `5px solid ${C.violet}`, borderRadius: 26, padding: '6px 28px', fontSize: 54, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap' }}>{t.chance}</div>
        </div>
      )}
      <Sfx at={0} src={SFX.click} volume={0.25} />
      <Sfx at={5} src={SFX.click} volume={0.25} />
      <Sfx at={plan.linesFrom} src={SFX.whoosh} volume={0.25} />
      {[0, 6, 12].map((d) => <Sfx key={d} at={plan.five + d} src={SFX.click} volume={0.25} />)}
      <Sfx at={pulse} src={SFX.whoosh} volume={0.2} />
      {plan.joins.slice(5).filter((_, i) => i % 2 === 0).map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.22} />)}
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const HIT = 3; // person 23 sits on "Twenty-three"

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const joins = [...Array(22).fill(DONE), HIT];
  const { node, people, pairs, chance } = useRoom(f, { joins });
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const show183 = f >= l1;
  return (
    <>
      {node}
      <Readouts people={people} pairs={pairs} hi={f >= HIT + 6} />
      <Meter chance={chance} o={1} />
      <Note o={ease(f, 40, 12)} />
      {!show183 && f >= HIT && (
        <div style={{ position: 'absolute', left: CX - 170, top: CY - 115 }}>
          <Chip i={0} x={0} y={0} w={340} h={230} font={116} scale={pop(f, HIT)} mark="check" />
        </div>
      )}
      {show183 && (
        <div style={{ position: 'absolute', left: CX - 230, top: CY - 150, width: 460, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, transform: `scale(${pop(f, l1)})` }}>
          <div style={{ position: 'relative', width: 340, height: 210 }}>
            <Chip i={2} x={0} y={0} w={340} h={210} font={104} mark="cross" strike={f >= l1 + 10} />
          </div>
          <div style={{ background: '#fff', border: `5px solid ${C.red}`, borderRadius: 24, padding: '6px 24px', fontSize: 46, fontWeight: 900, color: C.ink, textAlign: 'center' }}>{t.days}</div>
        </div>
      )}
      <Sfx at={HIT} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={760} start={chime} seed={23} />
      <Sfx at={l1} src={SFX.buzz} volume={0.2} />
    </>
  );
};

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const joins = [...Array(23).fill(DONE)];
  for (let k = 23; k < 57; k++) joins.push(6 + Math.round((k - 23) * 1.9));
  const { node, people, pairs, chance } = useRoom(f, { joins });
  return (
    <>
      {node}
      <Readouts people={people} pairs={pairs} />
      <Meter chance={chance} o={1} />
      <Note o={1} />
      {[6, 18, 30, 42, 54, 66].map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.22} />)}
      <Sfx at={4} src={SFX.whoosh} volume={0.25} />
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

export const BirthdayShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the four chips in bank order, no answer. */
export const BirthdayCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <FunChip />
      <Question y={390} size={84} />
      {CHOICES.map((_, i) => <Chip key={i} i={i} x={[70, 550][i % 2]} y={[740, 1060][Math.floor(i / 2)]} w={460} h={290} font={140} />)}
    </AbsoluteFill>
  </LangCtx.Provider>
);
