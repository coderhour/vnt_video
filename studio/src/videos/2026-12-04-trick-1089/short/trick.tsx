// Fun Math short #3 "The 1089 trick" (1080x1920, ~40 s, short-only: no long video), shared by the EN short (./Short.tsx)
// and the zh cut (../../2026-12-04-trick-1089-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-003 (banks/math_fun_facts.json; numbers recomputed in ../brief.md and banks/math_fun_facts_verify.py).
// Trick question: the hook shows the rules (steps card, with the "first and last digits differ by 2 or more" condition)
// and four equal chips in bank order. `aha` races three starts (721, 532, 831) through the steps in parallel columns:
// reverse + subtract give 594, 297, 693, the middle 9s glow, the outer digits add to 9, then `99 × (a − c)`. `reveal`
// adds the reverses and all three land on 1089 together. `bonus` shows the only 8 possible differences, each flipping
// to 1089. `end` cuts back to the hook layout (loop). Drawings are ours (flat SVG / CSS).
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
    badge: 'Fun Math', guess: 'Comment your result!', share: 'Try it on a friend!',
    q: <>What do you <span style={{ color: C.violet }}>end up</span> with?</>,
    steps: ['Pick a 3-digit number', 'Reverse it. Big − small', 'Reverse that and ADD'],
    rule: 'first & last digits differ by 2 or more (like 721)',
    choices: ['It depends on your number', '1089', '999', '0'],
    legend: 'a = first digit, c = last digit', ruleNote: 'Any first & last digits 2+ apart',
    eight: 'Only 8 possible differences',
    // where the spoken numbers fall in their lines (fractions), per language
    starts: [0.2, 0.47, 0.73], diffs: [0.15, 0.45, 0.73], hit: 0.47,
  },
  zh: {
    badge: '趣味数学', guess: '评论你的结果！', share: '转发给朋友试试！',
    q: <>你最后会<span style={{ color: C.violet }}>得到几</span>？</>,
    steps: ['想一个三位数', '倒过来，大数减小数', '把差倒过来，两数相加'],
    rule: '首位和末位至少相差2（比如721）',
    choices: ['看你选的数', '1089', '999', '0'],
    legend: 'a = 首位数字，c = 末位数字', ruleNote: '首末两位相差2以上，全都一样',
    eight: '差只有8种可能',
    starts: [0.3, 0.53, 0.76], diffs: [0.22, 0.5, 0.77], hit: 0.6,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

const PINK = '#e84a8a';

// ---------- hook: steps card + chips ----------
const CHIP_COLORS = [C.blue, C.violet, PINK, C.amber];
const GX = [85, 565];
const GY = [835, 980];
const CW = 430;
const CH = 135;

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; mark?: 'check' }> = ({ i, x, y, w, h, scale = 1, font = 92, mark }) => {
  const t = useT();
  const zh = useLang() === 'zh';
  const word = i === 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', scale: String(scale), padding: '0 18px' }}>
      <div style={{ fontSize: word ? font * (zh ? 0.6 : 0.44) : font, fontWeight: 900, color: CHIP_COLORS[i], lineHeight: word ? 1.1 : 1, textAlign: 'center' }}>{t.choices[i]}</div>
      {mark && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: C.green, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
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

const Question: React.FC<{ y?: number; size?: number }> = ({ y = 380, size = 70 }) => (
  <Text x={540} y={y} w={1000} size={size} weight={900} align="center" style={{ lineHeight: 1.1 }}>
    {useT().q}
  </Text>
);

const Steps: React.FC<{ y?: number; scale?: number }> = ({ y = 490, scale = 1 }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 70, top: y, width: 940, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 34px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 14, transform: `scale(${scale})`, transformOrigin: '540px 0' }}>
      {t.steps.map((s, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 22 }}>
          <div style={{ flex: 'none', width: 62, height: 62, borderRadius: 31, background: C.violet, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div>
            <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}>{s}</div>
            {i === 0 && <div style={{ fontSize: 33, fontWeight: 800, color: C.amber, lineHeight: 1.2 }}>{t.rule}</div>}
          </div>
        </div>
      ))}
    </div>
  );
};

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={30} origin="540px 800px">
        <Steps />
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
      <PushIn frames={1} origin="540px 800px">
        <Steps />
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={4} y={1120} />
    </>
  );
};

// ---------- the race: three columns of column arithmetic ----------
const START = [721, 532, 831];
const rev = (n: number) => Number(String(n).padStart(3, '0').split('').reverse().join(''));
const DIFF = START.map((n) => Math.abs(n - rev(n))); // 594, 297, 693
const COLS = [C.blue, C.violet, PINK];
const X = [215, 500, 785]; // column centres (right edge 920: clear of the side buttons)
const COL_W = 270;
const Y = { start: 380, minus: 500, rule1: 608, diff: 622, plus: 750, rule2: 858, sum: 872 };

/** A right-aligned number in column k: optional operator, digit colours/scales per digit. */
const Num: React.FC<{ k: number; y: number; text: string; op?: string; size?: number; color?: string; o?: number; s?: number; sx?: number; digit?: (i: number) => React.CSSProperties }> = ({ k, y, text, op, size = 104, color = C.ink, o = 1, s = 1, sx = 1, digit }) => (
  <div style={{ position: 'absolute', left: X[k] - COL_W / 2, top: y, width: COL_W, display: 'flex', justifyContent: 'flex-end', alignItems: 'baseline', gap: 10, fontSize: size, fontWeight: 900, color, lineHeight: 1, opacity: o, transform: `scale(${s * sx}, ${s})`, transformOrigin: '70% 50%', fontVariantNumeric: 'tabular-nums' }}>
    {op && <span style={{ fontSize: size * 0.8, color: C.muted }}>{op}</span>}
    <span>
      {text.split('').map((ch, i) => (
        <span key={i} style={{ display: 'inline-block', ...(digit ? digit(i) : {}) }}>{ch}</span>
      ))}
    </span>
  </div>
);

/** Empty dashed slot where a start number will land (so the aha's first second isn't blank). */
const Slot: React.FC<{ k: number; o: number }> = ({ k, o }) => (
  <div style={{ position: 'absolute', left: X[k] - 100, top: Y.start - 6, width: 200, height: 116, boxSizing: 'border-box', border: `6px dashed ${COLS[k]}`, borderRadius: 24, opacity: 0.6 * o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: COLS[k] }}>?</div>
);

const Rule: React.FC<{ k: number; y: number; w: number }> = ({ k, y, w }) => (
  <div style={{ position: 'absolute', left: X[k] + COL_W / 2 - 230 * w, top: y, width: 230 * w, height: 8, borderRadius: 4, background: C.ink, opacity: 0.8 }} />
);

const Pill: React.FC<{ k: number; y: number; s: number; color: string; children: React.ReactNode }> = ({ k, y, s, color, children }) => (
  <div style={{ position: 'absolute', left: X[k] - COL_W / 2, top: y, width: COL_W, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, opacity: Math.min(1, s * 2) }}>
    <div style={{ background: '#fff', border: `5px solid ${color}`, borderRadius: 22, padding: '4px 18px', fontSize: 50, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
  </div>
);

type Race = {
  f: number;
  start: (k: number) => number; // frame each start number pops
  minus: (k: number) => number; // frame each reversed row flips in
  diff: (k: number) => number; // frame each difference pops
  glow?: number; // middle 9s glow from here
  outer?: number; // outer digits light up (sums row) from here
  plus?: (k: number) => number; // frame each "+ reverse" row flips in
  sum?: number; // frame the three 1089s pop
  fade?: number; // pills and the formula fade out (reveal)
};

/** The three columns. Everything before its frame is hidden (scene frames). */
const Columns: React.FC<Race> = ({ f, start, minus, diff, glow = 1e9, outer = 1e9, plus, sum = 1e9 }) => {
  const g = ease(f, glow, 10);
  const og = ease(f, outer, 10);
  return (
    <>
      {START.map((n, k) => {
        const sk = start(k);
        const mk = minus(k);
        const dk = diff(k);
        const pk = plus ? plus(k) : 1e9;
        return (
          <React.Fragment key={k}>
            {f < sk && <Slot k={k} o={ease(f, 2 * k, 6)} />}
            {f >= sk && <Num k={k} y={Y.start} text={String(n)} color={COLS[k]} s={pop(f, sk)} />}
            {f >= mk && <Num k={k} y={Y.minus} text={String(rev(n))} op="−" size={84} sx={ease(f, mk, 8)} />}
            {f >= mk && <Rule k={k} y={Y.rule1} w={ease(f, mk + 4, 8)} />}
            {f >= dk && (
              <Num k={k} y={Y.diff} text={String(DIFF[k])} s={pop(f, dk)}
                digit={(i) => (i === 1 ? { color: g > 0.5 ? C.amber : C.ink, transform: `scale(${1 + 0.25 * g})` } : { color: og > 0.5 ? C.violet : C.ink })} />
            )}
            {f >= pk && <Num k={k} y={Y.plus} text={String(rev(DIFF[k]))} op="+" size={84} sx={ease(f, pk, 8)} />}
            {f >= pk && <Rule k={k} y={Y.rule2} w={ease(f, pk + 4, 8)} />}
            {f >= sum && <Num k={k} y={Y.sum} text="1089" size={96} color={C.green} s={pop(f, sum)} />}
          </React.Fragment>
        );
      })}
    </>
  );
};

const Formula: React.FC<{ o: number; s: number }> = ({ o, s }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 80, top: 1010, width: 840, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: o, transform: `scale(${s})` }}>
      <div style={{ background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, padding: '10px 44px', fontSize: 96, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 10px 28px rgba(123,97,255,0.18)' }}>
        <span style={{ color: C.amber }}>99</span> × (<span style={{ color: C.blue }}>a</span> − <span style={{ color: C.blue }}>c</span>)
      </div>
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>{t.legend}</div>
    </div>
  );
};

const raceTiming = (scene: Parameters<SceneComponent>[0]['scene'], t: (typeof T)['en']) => ({
  start: (k: number) => at(scene, 0, t.starts[k]),
  minus: (k: number) => at(scene, 1) - 14 + 4 * k,
  diff: (k: number) => at(scene, 1, t.diffs[k]),
});

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const r = raceTiming(scene, t);
  const glow = at(scene, 2, 0.05);
  const outer = at(scene, 2, 0.5);
  const formula = at(scene, 3);
  const times = at(scene, 3, 0.6);
  const SUM = ['5 + 4 = 9', '2 + 7 = 9', '6 + 3 = 9'];
  const sumO = fadeTo(f, formula - 4, 0, 8);
  return (
    <>
      <Columns f={f} {...r} glow={glow} outer={outer} />
      {f >= outer && f < formula + 6 && START.map((_, k) => (
        <div key={k} style={{ opacity: sumO }}><Pill k={k} y={Y.plus} s={pop(f, outer + 4 * k)} color={C.violet}>{SUM[k]}</Pill></div>
      ))}
      {f >= times && START.map((n, k) => (
        <Pill key={k} k={k} y={Y.plus} s={pop(f, times + 4 * k)} color={C.amber}>99 × {Math.floor(n / 100) - (n % 10)}</Pill>
      ))}
      {f >= formula && <Formula o={ease(f, formula, 8)} s={pop(f, formula)} />}
      {START.map((_, k) => <Sfx key={`s${k}`} at={r.start(k)} src={SFX.click} volume={0.25} />)}
      <Sfx at={r.minus(0)} src={SFX.whoosh} volume={0.22} />
      {START.map((_, k) => <Sfx key={`d${k}`} at={r.diff(k)} src={SFX.click} volume={0.25} />)}
      <Sfx at={glow} src={SFX.whoosh} volume={0.2} />
      {START.map((_, k) => <Sfx key={`o${k}`} at={outer + 4 * k} src={SFX.click} volume={0.22} />)}
      <Sfx at={formula} src={SFX.whoosh} volume={0.25} />
      {START.map((_, k) => <Sfx key={`t${k}`} at={times + 4 * k} src={SFX.click} volume={0.22} />)}
    </>
  );
};

const DONE = -999;

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const hit = at(scene, 0, t.hit);
  const chime = hit + 10;
  const plus = (k: number) => 4 + 5 * k;
  return (
    <>
      <Columns f={f} start={() => DONE} minus={() => DONE} diff={() => DONE} glow={DONE} outer={DONE} plus={plus} sum={hit} />
      {/* the formula from the aha leaves as the adds come in */}
      {f < 12 && <Formula o={fadeTo(f, 0, 0, 10)} s={1} />}
      {f >= hit && (
        <div style={{ position: 'absolute', left: 290, top: 1010 }}>
          <Chip i={1} x={0} y={0} w={420} h={170} font={120} scale={pop(f, hit + 4)} mark="check" />
        </div>
      )}
      <div style={{ position: 'absolute', left: 80, width: 840, top: 1215, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.amber, opacity: ease(f, hit + 20, 12) }}>{t.ruleNote}</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      {[0, 1, 2].map((k) => <Sfx key={k} at={plus(k)} src={SFX.click} volume={0.25} />)}
      <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={920} start={chime} seed={1089} />
    </>
  );
};

// ---------- bonus: the only 8 differences, each + its reverse = 1089 ----------
const EIGHT = [198, 297, 396, 495, 594, 693, 792, 891];
const BX = [90, 510];
const BY = [400, 590, 780, 970];

const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const flip0 = at(scene, 0, 0.42);
  const step = Math.max(4, Math.round((at(scene, 0, 0.92) - flip0) / 8));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, 0)})` }}>
        <div style={{ background: C.amber, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 60, fontWeight: 900 }}>{t.eight}</div>
      </div>
      {EIGHT.map((d, i) => {
        const appear = 4 + 3 * i;
        const flip = flip0 + step * i;
        const ours = DIFF.indexOf(d);
        const fl = ease(f, flip, 8);
        return (
          <div key={d} style={{ position: 'absolute', left: BX[i % 2], top: BY[Math.floor(i / 2)], width: 400, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${ours >= 0 ? COLS[ours] : C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, appear)})`, opacity: f >= appear ? 1 : 0, fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap', transform: `translateX(${(1 - fl) * 85}px)` }}>
              {d}<span style={{ opacity: fl, color: C.muted }}> + {rev(d)}</span>
            </div>
            <div style={{ fontSize: 60, fontWeight: 900, color: C.green, lineHeight: 1.05, opacity: fl, transform: `scale(${f >= flip ? pop(f, flip) : 0})` }}>= 1089</div>
          </div>
        );
      })}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      {EIGHT.map((_, i) => (i % 2 === 0 ? <Sfx key={i} at={flip0 + step * i} src={SFX.click} volume={0.22} /> : null))}
    </>
  );
};

// End: back to the hook layout so the replay lands on frame 0 (loop); the share bubble leaves before the last frame.
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <Steps />
      <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      <div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}>
        <CommentBubble text={useT().share} choices={0} y={1120} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const TrickShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the question, the steps and the four chips in bank order, no answer. */
export const TrickCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <FunChip />
      <Question y={390} size={72} />
      <Steps y={520} />
      {[0, 1, 2, 3].map((i) => <Chip key={i} i={i} x={[70, 550][i % 2]} y={[900, 1090][Math.floor(i / 2)]} w={460} h={165} font={104} />)}
    </AbsoluteFill>
  </LangCtx.Provider>
);
