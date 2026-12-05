// Fun Math short #4 "A million dollars or a doubling penny?" (1080x1920, ~41 s, short-only: no long video), shared by the
// EN short (./Short.tsx) and the zh cut (../../2026-12-04-doubling-penny-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-004 (banks/math_fun_facts.json, numbers in ../brief.md and banks/math_fun_facts_verify.py).
// Guess-first: the hook shows three equal chips (bank order). `aha` = a day counter + money readout over a 30-bar chart with a
// "$1,000,000" line: pennies for days 1–3, the counter crawls to day 10 ($5.12) and day 20 ($5,242.88) with bars too small to
// see, then days 21–29 explode and day 28 races past the line. `reveal`: day 30 shoots to the top on "day thirty" (the penny
// chip pops), then "About the same" ✕ with the day-30 bar cut into million-dollar slices (× 5). `bonus`: days 29, 28, 27…
// stack up beside day 30 and stop one cent short ($5,368,709.11 vs $5,368,709.12). `end` cuts back to the hook (loop).
// Day n is worth 2^(n−1) cents; every readout shows a whole day's exact value. Drawings are ours (flat SVG).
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
    q: <>Which is worth <span style={{ color: C.violet }}>more</span>?</>,
    choices: ['$1,000,000 right now', 'The doubling penny', 'About the same'],
    sub: '1¢ on day 1, doubles daily · value on day 30',
    day: (n: number) => `Day ${n}`,
    note: 'Day 1 = 1¢ · doubles every day · value ON that day',
    million: '$1,000,000',
    times: '× 5+',
    col29: 'days 1–29 combined', col30: 'day 30 alone', cent: '+1¢',
  },
  zh: {
    badge: '趣味数学', guess: '评论你的选择！', share: '转发给朋友试试！',
    q: <>哪个更<span style={{ color: C.violet }}>值钱</span>？</>,
    choices: ['现在就拿100万美元', '每天翻倍的1美分', '差不多'],
    sub: '第1天1美分，每天翻一倍，看第30天的价值',
    day: (n: number) => `第${n}天`,
    note: '第1天 = 1美分 · 每天翻一倍 · 看当天的价值',
    million: '100万美元',
    times: '5倍多',
    col29: '前29天加起来', col30: '光第30天', cent: '+1美分',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const COPPER = '#c8743a';
const COPPER_DARK = '#9a5426';
const PINK = '#e84a8a';

// ---------- money ----------
const cents = (day: number) => 2 ** (day - 1); // day n = 2^(n−1) cents (exact for n ≤ 30)
const MILLION = 100_000_000; // $1,000,000 in cents
const TOP = cents(30); // chart top = day 30
const money = (c: number) => {
  if (c < 100) return `${c}¢`;
  const d = Math.floor(c / 100);
  return `$${d.toLocaleString('en-US')}.${String(c % 100).padStart(2, '0')}`;
};

// ---------- icons ----------
const Coin: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
    <circle cx="50" cy="50" r="47" fill={COPPER} stroke={COPPER_DARK} strokeWidth="5" />
    <circle cx="50" cy="50" r="36" fill="none" stroke={COPPER_DARK} strokeWidth="3" opacity="0.6" />
    <text x="50" y="64" textAnchor="middle" fontSize="40" fontWeight="900" fill="#fff" fontFamily={NUNITO}>1¢</text>
  </svg>
);

const Bills: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(${6 + k * 4} ${58 - k * 18})`}>
        <rect x="0" y="0" width="80" height="36" rx="5" fill="#3fae6a" stroke="#23794a" strokeWidth="3" />
        <circle cx="40" cy="18" r="10" fill="none" stroke="#e8f6ec" strokeWidth="3" />
        <text x="40" y="24" textAnchor="middle" fontSize="16" fontWeight="900" fill="#e8f6ec" fontFamily={NUNITO}>$</text>
      </g>
    ))}
  </svg>
);

const Same: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="46" fill="#fff4dc" stroke={C.amber} strokeWidth="5" />
    <text x="50" y="70" textAnchor="middle" fontSize="62" fontWeight="900" fill={C.amber} fontFamily={NUNITO}>≈</text>
  </svg>
);

// ---------- hook chips ----------
const CHIP_COLORS = [C.green, COPPER, C.amber];
const CX0 = 80;
const CW = 840;
const CH = 170;
const CY = [560, 755, 950];

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; mark?: 'check' | 'cross'; strike?: boolean; sub?: boolean }> = ({ i, x, y, w, h, scale = 1, font = 60, mark, strike, sub = true }) => {
  const t = useT();
  const icon = h * 0.7;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', scale: String(scale) }}>
      <div style={{ flex: 'none', display: 'flex' }}>{i === 0 ? <Bills size={icon} /> : i === 1 ? <Coin size={icon * 0.9} /> : <Same size={icon * 0.9} />}</div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <div style={{ fontSize: font, fontWeight: 900, color: C.ink, lineHeight: 1.05, whiteSpace: 'nowrap', position: 'relative', alignSelf: 'flex-start' }}>
          {t.choices[i]}
          {strike && <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 10, marginTop: -5, background: C.red, borderRadius: 5, transform: 'rotate(-4deg)' }} />}
        </div>
        {i === 1 && sub && <div style={{ fontSize: font * 0.46, fontWeight: 800, color: C.muted, lineHeight: 1.2, marginTop: 6, whiteSpace: 'nowrap' }}>{t.sub}</div>}
      </div>
      {mark && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 68, height: 68, borderRadius: 34, background: mark === 'check' ? C.green : C.red, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark === 'check' ? '✓' : '✕'}</div>
      )}
    </div>
  );
};

const Grid: React.FC<{ scale?: (i: number) => number }> = ({ scale = () => 1 }) => (
  <>
    {[0, 1, 2].map((i) => <Chip key={i} i={i} x={CX0} y={CY[i]} w={CW} h={CH} scale={scale(i)} />)}
  </>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Question: React.FC<{ y?: number; size?: number }> = ({ y = 405, size = 84 }) => (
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
      <PushIn frames={30} origin="500px 800px">
        <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={1} origin="500px 800px">
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={3} y={1160} />
    </>
  );
};

// ---------- the chart: one bar per day, linear, top = day 30 ----------
const BX = 100; // chart left
const BW = 800; // chart width (x 100…900, clear of the right safe zone)
const BASE = 1270; // baseline y
const BH = 650; // height of the day-30 bar
const SLOT = BW / 30;
const LINE_Y = BASE - (BH * MILLION) / TOP;
const barH = (day: number) => (BH * cents(day)) / TOP;

/** days[k] = scene frame on which day k+1 arrives (undefined = later). Returns the current day (0 = none yet). */
const dayAt = (f: number, days: number[]) => days.filter((d) => f >= d).length;

const Readout: React.FC<{ day: number; o?: number; flash?: number }> = ({ day, o = 1, flash = 0 }) => {
  const t = useT();
  const c = day > 0 ? cents(day) : 0;
  const over = c > MILLION;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 285, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o }}>
      <div style={{ background: C.blue, color: '#fff', borderRadius: 24, padding: '4px 34px', fontSize: 58, fontWeight: 900, minWidth: 220, textAlign: 'center' }}>{t.day(Math.max(day, 1))}</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1.15, color: over ? C.green : C.ink, fontVariantNumeric: 'tabular-nums', transform: `scale(${1 + 0.08 * flash})` }}>{day > 0 ? money(c) : '1¢'}</div>
      <div style={{ fontSize: 32, fontWeight: 700, color: C.muted, marginTop: 2 }}>{t.note}</div>
    </div>
  );
};

const Chart: React.FC<{ upto: number; grow?: number; dim?: number; lineScale?: number; slices?: number }> = ({ upto, grow = 1, dim = 1, lineScale = 1, slices = 0 }) => {
  const t = useT();
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: dim }}>
        <line x1={BX - 10} y1={BASE} x2={BX + BW + 10} y2={BASE} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: Math.min(upto, 30) }, (_, k) => {
          const day = k + 1;
          const last = day === upto;
          const h = Math.max(4, barH(day) * (last ? grow : 1));
          return <rect key={day} x={BX + k * SLOT + 3} y={BASE - h} width={SLOT - 6} height={h} rx={4} fill={last ? C.amber : cents(day) > MILLION ? C.green : C.violet} />;
        })}
        {/* million-dollar slices across the day-30 bar (reveal) */}
        {upto >= 30 && Array.from({ length: 5 }, (_, k) => (
          <line key={k} x1={BX + 29 * SLOT + 1} x2={BX + 30 * SLOT - 1} y1={BASE - (BH * MILLION * (k + 1)) / TOP} y2={BASE - (BH * MILLION * (k + 1)) / TOP} stroke="#fff" strokeWidth={4} opacity={ease(slices, k * 4, 6)} />
        ))}
        <line x1={BX - 10} y1={LINE_Y} x2={BX + BW + 10} y2={LINE_Y} stroke={C.red} strokeWidth={5} strokeDasharray="18 12" />
      </svg>
      <div style={{ position: 'absolute', left: BX, top: LINE_Y - 64, fontSize: 48, fontWeight: 900, color: C.red, opacity: dim, transform: `scale(${lineScale})`, transformOrigin: 'left bottom' }}>{t.million}</div>
      {[1, 10, 20, 30].map((d) => (
        <div key={d} style={{ position: 'absolute', left: BX + (d - 0.5) * SLOT - 40, width: 80, top: BASE + 6, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted, opacity: dim }}>{d}</div>
      ))}
    </>
  );
};

// Aha: day 1 at once, days 2 and 3 as they are spoken, days 4–10 early in line 1 (stops on $5.12), days 11–20 at the start of
// line 2 (stops on $5,242.88), then days 21–29 over line 3 to the scene end; day 28 is the first bar over the line.
const ahaDays = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const days = [0, at(scene, 0, 0.36), at(scene, 0, 0.7)];
  const run = (from: number, to: number, n: number) => {
    for (let k = 0; k < n; k++) days.push(Math.round(from + ((to - from) * k) / Math.max(n - 1, 1)));
  };
  run(at(scene, 1, 0.05), at(scene, 1, 0.45), 7); // days 4..10
  run(at(scene, 2, 0), at(scene, 2, 0.28), 10); // days 11..20
  run(at(scene, 3, 0.3), scene.frames - 10, 9); // days 21..29
  return days;
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const days = ahaDays(scene);
  const day = dayAt(f, days);
  const arrived = days[day - 1] ?? 0;
  const safe = at(scene, 2, 0.55);
  const lineScale = 1 + 0.15 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - safe) / 24)) * Math.PI));
  const cross = days[27];
  // pennies for days 1–3 (1, 2, 4 coins), gone during line 1
  const coinsO = fadeTo(f, at(scene, 1, 0), 0, 8);
  const pileO = fadeTo(f, at(scene, 3, 0.15), 0, 10); // "1¢ × 512" pennies count for days 4–20
  const nCoins = day >= 1 ? cents(Math.min(day, 3)) : 0;
  return (
    <>
      <Chart upto={day} grow={ease(f, arrived, 5)} lineScale={lineScale} />
      <Readout day={day} flash={day >= 28 ? Math.max(0, 1 - (f - arrived) / 8) : 0} />
      {coinsO > 0.01 && (
        <div style={{ position: 'absolute', left: BX, width: BW, top: 760, display: 'flex', justifyContent: 'center', gap: 22, opacity: coinsO }}>
          {Array.from({ length: nCoins }, (_, k) => {
            const born = k === 0 ? 0 : days[Math.floor(Math.log2(k)) + 1];
            return <Coin key={k} size={150} style={{ transform: `scale(${pop(f, born)})` }} />;
          })}
        </div>
      )}
      {day >= 4 && pileO > 0.01 && (
        <div style={{ position: 'absolute', left: BX, width: BW, top: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: pileO * ease(f, days[3], 8) }}>
          <Coin size={150} />
          <div style={{ fontSize: 110, fontWeight: 900, color: COPPER_DARK, fontVariantNumeric: 'tabular-nums' }}>× {cents(day).toLocaleString('en-US')}</div>
        </div>
      )}
      {days.slice(1, 3).map((d) => <Sfx key={d} at={d} src={SFX.click} volume={0.3} />)}
      {days.slice(3).filter((_, i) => i % 2 === 0).map((d) => <Sfx key={d} at={d} src={SFX.click} volume={0.22} />)}
      <Sfx at={safe} src={SFX.whoosh} volume={0.2} />
      {cross !== undefined && <Sfx at={cross} src={SFX.whoosh} volume={0.3} />}
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const HIT = 3; // the penny chip pops on "penny" / "1美分"

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const d30 = at(scene, 0, 0.33);
  const day = f >= d30 ? 30 : 29;
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const show = f >= l1;
  return (
    <>
      <Chart upto={day} grow={day === 30 ? ease(f, d30, 8) : 1} slices={f - (l1 + 10)} />
      <Readout day={day} flash={day === 30 ? Math.max(0, 1 - (f - d30) / 10) : 0} />
      {!show && f >= HIT && (
        <Chip i={1} x={BX + 10} y={620} w={740} h={150} font={56} scale={pop(f, HIT)} mark="check" sub={false} />
      )}
      {show && (
        <>
          <Chip i={2} x={BX + 10} y={620} w={600} h={150} font={56} scale={pop(f, l1)} mark="cross" strike={f >= l1 + 10} />
          <div style={{ position: 'absolute', left: BX + 28 * SLOT - 230, width: 220, top: BASE - BH / 2 - 50, textAlign: 'right', fontSize: 84, fontWeight: 900, color: C.green, opacity: ease(f, l1 + 30, 8), transform: `scale(${pop(f, l1 + 30)})`, transformOrigin: 'right center' }}>{t.times}</div>
        </>
      )}
      <Sfx at={HIT} src={SFX.click} volume={0.3} />
      <Sfx at={d30} src={SFX.whoosh} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={760} start={chime} seed={30} />
      <Sfx at={l1} src={SFX.buzz} volume={0.2} />
      {[0, 1, 2, 3, 4].map((k) => <Sfx key={k} at={l1 + 10 + k * 4} src={SFX.click} volume={0.2} />)}
    </>
  );
};

// Bonus: day 29, 28, 27… drop one by one onto a column beside day 30 (each half the one before); the column's total counts
// up and stops on 2^29 − 1 cents = $5,368,709.11, one cent short of day 30. "+1¢" pops on "one cent".
const COL_W = 200;
const COL_L = 300 - COL_W / 2;
const COL_R = 760 - COL_W / 2;
const CBASE = 1240;
const CH30 = 520;

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  // drop times for days 29..1: the first 8 slowly, the rest quickly
  const drops: number[] = [];
  for (let k = 0; k < 29; k++) drops.push(k < 8 ? 8 + k * 7 : 8 + 8 * 7 + (k - 8) * 1);
  const done = drops.filter((d) => f >= d).length; // days 29..(30-done) dropped
  let sum = 0;
  for (let k = 0; k < done; k++) sum += cents(29 - k);
  const centAt = at(scene, 0, 0.82);
  const o = ease(f, 0, 10);
  let top = CBASE;
  const segs: React.ReactNode[] = [];
  for (let k = 0; k < 29; k++) {
    const h = (CH30 * cents(29 - k)) / TOP;
    const fall = ease(f, drops[k], 6);
    if (fall <= 0) break;
    const y = top - h;
    segs.push(<rect key={k} x={COL_L} y={y - (1 - fall) * 300} width={COL_W} height={Math.max(h, 0.6)} fill={k % 2 === 0 ? C.violet : '#9d88ff'} opacity={fall} />);
    top = y;
  }
  return (
    <>
      <Chart upto={30} dim={1 - o} />
      <Readout day={30} o={1 - o} />
      <div style={{ position: 'absolute', inset: 0, opacity: o }}>
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={COL_R} y={CBASE - CH30} width={COL_W} height={CH30} rx={6} fill={C.amber} />
          {segs}
          <line x1={COL_L - 40} x2={COL_R + COL_W + 40} y1={CBASE} y2={CBASE} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
        </svg>
        {[[300, sum, t.col29, C.violet], [760, TOP, t.col30, C.amber]].map(([x, v, label, color], i) => (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: (x as number) - 230, width: 460, top: 470, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>{label as string}</div>
            <div style={{ position: 'absolute', left: (x as number) - 230, width: 460, top: 525, textAlign: 'center', fontSize: 54, fontWeight: 900, color: color as string, fontVariantNumeric: 'tabular-nums' }}>{(v as number) > 0 ? money(v as number) : '0¢'}</div>
          </React.Fragment>
        ))}
        <div style={{ position: 'absolute', left: 760 - 150, width: 300, top: 610, display: 'flex', justifyContent: 'center', opacity: ease(f, centAt, 6) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 60, fontWeight: 900, transform: `scale(${pop(f, centAt)})` }}>{t.cent}</div>
        </div>
      </div>
      <Sfx at={4} src={SFX.whoosh} volume={0.25} />
      {drops.slice(0, 8).map((d) => <Sfx key={d} at={d} src={SFX.click} volume={0.22} />)}
      <Sfx at={centAt} src={SFX.click} volume={0.35} />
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
        <CommentBubble text={useT().share} choices={0} y={1160} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const PennyShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the question and the three chips in bank order, no answer. */
export const PennyCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <FunChip />
      <Question y={410} size={88} />
      {[0, 1, 2].map((i) => <Chip key={i} i={i} x={60} y={[640, 880, 1120][i]} w={960} h={200} font={70} />)}
    </AbsoluteFill>
  </LangCtx.Provider>
);
