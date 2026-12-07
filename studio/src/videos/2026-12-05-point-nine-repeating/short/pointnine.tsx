// Fun Math short "Is 0.999… less than 1?" (1080x1920, ~41 s, short-only: no long video), shared by the EN short (./Short.tsx)
// and the zh cut (../../2026-12-05-point-nine-repeating-zh/short/Short.tsx): text in T, scene timing from at().
// Question math_fun_facts:m-009 (banks/math_fun_facts.json, every number recomputed by banks/math_fun_facts_verify.py).
// Guess-first, pick a side: the hook shows the number and two equal chips (A less than 1 / B exactly 1). `aha` gives Team A
// its case (a number line zooming in on 0.9, 0.99, 0.999, 0.9999: the gap never seems to close), then the proof as a digit
// tape: x = 0.999…, 10x shifts every 9 one place left (a new 9 slides in: the tape never ends), the rows swap, subtract,
// every column of 9s cancels, 9x = 9. `reveal`: x = 1 on the word, B wins; the "0.000…1" gap has no last place. `bonus`:
// 0.4999… = 0.5. `end` cuts back to the hook grid (loop). Drawings are ours (flat SVG / text).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';

export type Lang = 'en' | 'zh';

const T = {
  en: {
    badge: 'Fun Math', guess: 'Comment A or B!', share: 'Send it to a friend!',
    head: 'Which side are you on?', sub: 'the 9s never end',
    labels: ['less than 1', 'exactly 1'], teamA: 'A: always a tiny bit short', gap: 'tiny gap?', zoom: 'zoom',
    partner: 'every 9 has a partner', noLast: 'no last place for the 1', same: 'same trick',
  },
  zh: {
    badge: '趣味数学', guess: '评论区打A还是B！', share: '转发给朋友试试！',
    head: '你站哪边？', sub: '9无限循环，永远不停',
    labels: ['小于1', '等于1'], teamA: 'A：总差那么一点点', gap: '差一点点？', zoom: '放大',
    partner: '每个9都有搭档', noLast: '没有最后一位能放1', same: '同理',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3'); // shared chime (Freesound CC0)

// ---------- hook: number + two chips ----------
const SIGNS = ['< 1', '= 1'];
const LETTERS = ['A', 'B'];
const CHIP_COLORS = [C.blue, C.amber];
const GX = [100, 520];
const GY = 820;
const CW = 400;
const CH = 290;

const Chip: React.FC<{ i: number; x: number; y: number; w: number; h: number; scale?: number; font?: number; mark?: 'check' | 'cross' }> = ({ i, x, y, w, h, scale = 1, font = 130, mark }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 36, border: `6px solid ${CHIP_COLORS[i]}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', scale: String(scale) }}>
      <div style={{ position: 'absolute', left: 18, top: 16, width: font * 0.5, height: font * 0.5, borderRadius: font * 0.25, background: CHIP_COLORS[i], color: '#fff', fontSize: font * 0.34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{LETTERS[i]}</div>
      <div style={{ fontSize: font, fontWeight: 900, color: CHIP_COLORS[i], lineHeight: 1 }}>{SIGNS[i]}</div>
      <div style={{ fontSize: font * 0.36, fontWeight: 800, color: C.muted, lineHeight: 1.2, marginTop: 6 }}>{t.labels[i]}</div>
      {mark && (
        <div style={{ position: 'absolute', right: -16, top: -16, width: 64, height: 64, borderRadius: 32, background: mark === 'check' ? C.green : C.red, color: '#fff', fontSize: 42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{mark === 'check' ? '✓' : '✕'}</div>
      )}
    </div>
  );
};

const Grid: React.FC<{ scale?: (i: number) => number }> = ({ scale = () => 1 }) => (
  <>{[0, 1].map((i) => <Chip key={i} i={i} x={GX[i]} y={GY} w={CW} h={CH} scale={scale(i)} />)}</>
);

const FunChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

/** Headline + the big number + "the 9s never end" (the condition, on screen from frame 0). */
const Question: React.FC<{ y?: number; size?: number }> = ({ y = 385, size = 80 }) => {
  const t = useT();
  return (
    <>
      <Text x={540} y={y} w={980} size={size} weight={900} align="center" style={{ lineHeight: 1.1 }}>{t.head}</Text>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: y + size * 1.35, textAlign: 'center', fontSize: size * 2.4, fontWeight: 900, color: C.violet, lineHeight: 1 }}>0.999…</div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: y + size * 4.0, textAlign: 'center', fontSize: size * 0.55, fontWeight: 800, color: C.muted }}>{t.sub}</div>
    </>
  );
};

const SETTLE = 4;

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={30} origin="510px 965px">
        <Grid scale={(i) => 0.92 + 0.08 * pop(f, SETTLE * i)} />
      </PushIn>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1].map((i) => <Sfx key={i} at={SETTLE * i} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <FunChip />
      <Question />
      <PushIn frames={1} origin="510px 965px">
        <Grid scale={(i) => choicePulse(f, i)} />
      </PushIn>
      <CommentBubble text={useT().guess} choices={2} y={1150} />
    </>
  );
};

// ---------- Team A: a number line that keeps zooming in on 1 ----------
const NX0 = 90;
const NW = 820;
const NY = 790;

/** The view is [1 − 0.5·10^−z, 1]: each whole step of z zooms in ×10, and 0.9, 0.99, 0.999, 0.9999 each land in turn at
 * the same spot (0.8 of the line), so the gap to 1 looks the same at every zoom (that is Team A's feeling). */
const NumberLine: React.FC<{ z: number; o: number }> = ({ z, o }) => {
  const t = useT();
  const dots = [1, 2, 3, 4].map((k) => ({ k, u: 1 - 2 * Math.pow(10, z - k), label: `0.${'9'.repeat(k)}` }));
  const right = dots.filter((d) => d.u >= 0 && d.u < 0.9).reduce((a, d) => Math.max(a, d.u), 0);
  const zoom = Math.pow(10, Math.round(z));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      <div style={{ position: 'absolute', left: NX0, top: NY - 4, width: NW, height: 8, borderRadius: 4, background: C.ink, opacity: 0.75 }} />
      <div style={{ position: 'absolute', left: NX0 + NW - 5, top: NY - 40, width: 10, height: 80, borderRadius: 5, background: C.amber }} />
      <div style={{ position: 'absolute', left: NX0 + NW - 60, width: 120, top: NY - 150, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.amber }}>1</div>
      {dots.map(({ k, u, label }) => {
        const op = interpolate(u, [-0.2, 0.05], [0, 1], clamp) * interpolate(u, [0.86, 0.93], [1, 0], clamp);
        if (op <= 0.01) return null;
        const x = NX0 + NW * u;
        return (
          <React.Fragment key={k}>
            <div style={{ position: 'absolute', left: x - 18, top: NY - 18, width: 36, height: 36, borderRadius: 18, background: C.blue, opacity: op }} />
            <div style={{ position: 'absolute', left: x - 230, width: 340, top: NY - 112, textAlign: 'center', fontSize: 64, fontWeight: 900, color: C.blue, opacity: op }}>{label}</div>
          </React.Fragment>
        );
      })}
      {right > 0.3 && (
        <>
          <div style={{ position: 'absolute', left: NX0 + NW * right + 22, top: NY + 30, width: NW * (1 - right) - 30, height: 30, borderBottom: `6px solid ${C.red}`, borderLeft: `6px solid ${C.red}`, borderRight: `6px solid ${C.red}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: 300, width: 610, top: NY + 76, textAlign: 'right', fontSize: 60, fontWeight: 900, color: C.red }}>{t.gap}</div>
        </>
      )}
      <div style={{ position: 'absolute', left: NX0, top: NY + 76, fontSize: 48, fontWeight: 800, color: C.muted }}>{t.zoom} ×{zoom.toLocaleString('en-US')}</div>
    </div>
  );
};

const TeamPill: React.FC<{ o: number; text: string; color: string }> = ({ o, text, color }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: color, color: '#fff', borderRadius: 24, padding: '8px 36px', fontSize: 56, fontWeight: 900 }}>{text}</div>
  </div>
);

// ---------- the proof: a digit tape ----------
const CELL = 84;
const UNIT_X = 262; // integer (units) cell
const PT = 28; // decimal point slot
const DEC_X = UNIT_X + CELL + PT; // first decimal digit
const NDEC = 7; // decimals shown, then "…"
const ELL_X = DEC_X + CELL * NDEC + 4;
const LABEL_R = 246;
const ROW_H = 108;

/** x position of slot i: i ≥ 0 = decimal place i + 1, −1 = units, −2 = tens. */
const slotX = (i: number) => (i >= 0 ? DEC_X + CELL * i : i >= -1 ? UNIT_X + (CELL + PT) * (i + 1) : UNIT_X + CELL * (i + 1));

const Digit: React.FC<{ x: number; y: number; d: string; color: string; o?: number; dim?: number }> = ({ x, y, d, color, o = 1, dim = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: CELL, height: ROW_H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 86, fontWeight: 900, color, opacity: o * (1 - 0.72 * dim) }}>
    {d}
    {dim > 0 && <div style={{ position: 'absolute', left: 12, right: 12, top: '50%', height: 8, marginTop: -4, background: C.red, borderRadius: 4, transform: `rotate(-35deg) scaleX(${dim})`, opacity: 0.85 }} />}
  </div>
);

/** One tape row. `shift` 0 → 1 moves every digit one slot left (×10): the leading 0 leaves, a new 9 slides in. `cancel[j]`
 * strikes decimal column j (0…1), `cancel[NDEC]` the "…". */
const TapeRow: React.FC<{ y: number; label: string; shift?: number; cancel?: number[]; o?: number; sign?: number; labelO?: number }> = ({ y, label, shift = 0, cancel = [], o = 1, sign = 0, labelO = 1 }) => {
  const cells: React.ReactNode[] = [];
  // source slot −1 holds "0", slots 0…NDEC hold 9s (slot NDEC is hidden under the fade until it shifts in)
  for (let s = -1; s <= NDEC; s++) {
    const pos = s - shift;
    const x = slotX(pos);
    let op = interpolate(x, [ELL_X - 40, ELL_X - 8], [1, 0], clamp);
    if (s === -1) op *= 1 - ease(shift * 30, 0, 7);
    const col = Math.round(pos);
    const dim = col >= 0 && Math.abs(pos - col) < 0.02 ? cancel[col] ?? 0 : 0;
    cells.push(<Digit key={s} x={x} y={y} d={s === -1 ? '0' : '9'} color={s === -1 ? C.muted : C.blue} o={op} dim={dim} />);
  }
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o }}>
      {sign > 0 && <div style={{ position: 'absolute', left: 30, top: y, height: ROW_H, display: 'flex', alignItems: 'center', fontSize: 90, fontWeight: 900, color: C.ink, opacity: sign }}>−</div>}
      <div style={{ position: 'absolute', right: 1080 - LABEL_R, top: y, height: ROW_H, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', opacity: labelO }}>{label}</div>
      <div style={{ position: 'absolute', left: UNIT_X + CELL + PT / 2 - 8, top: y + ROW_H - 30, width: 16, height: 16, borderRadius: 8, background: C.ink }} />
      {cells}
      <div style={{ position: 'absolute', left: ELL_X, top: y, height: ROW_H, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 900, color: C.blue, opacity: 1 - 0.72 * (cancel[NDEC] ?? 0) }}>…</div>
    </div>
  );
};

const ROW1 = 640;
const ROW2 = 790;
const RULE_Y = 932;
const RES_Y = 960;

const tapePlan = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const test = at(scene, 1);
  const shift = at(scene, 2, 0.15);
  const swap = at(scene, 3);
  const sweep = at(scene, 3, 0.4);
  const cancel = Array.from({ length: NDEC + 1 }, (_, j) => sweep + j * 5);
  const result = at(scene, 4, 0.1);
  return { test, shift, swap, sweep, cancel, result };
};

/** The tape at scene frame f (used by the aha, and frozen at its end state by reveal). */
const Tape: React.FC<{ f: number; p: ReturnType<typeof tapePlan>; o?: number }> = ({ f, p, o = 1 }) => {
  const row2In = ease(f, p.shift - 12, 10);
  const sh = ease(f, p.shift, 30);
  const sw = ease(f, p.swap, 14);
  const cancel = p.cancel.map((c) => ease(f, c, 6));
  const yX = interpolate(sw, [0, 1], [ROW1, ROW2]);
  const y10 = interpolate(sw, [0, 1], [ROW2, ROW1]);
  const res = ease(f, p.result, 10);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, opacity: o * ease(f, p.test, 10) }}>
      <TapeRow y={yX} label="x =" cancel={cancel} sign={sw} />
      {row2In > 0 && <TapeRow y={y10 + 30 * (1 - row2In)} label="10x =" shift={sh} cancel={cancel} o={row2In} labelO={ease(f, p.shift + 18, 10)} />}
      {/* ×10 tag while the row shifts */}
      {f >= p.shift - 6 && f < p.swap && (
        <div style={{ position: 'absolute', left: UNIT_X + 20, top: ROW2 + ROW_H + 6, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, p.shift - 6, 8) * fadeTo(f, p.swap - 10, 0, 10) }}>
          <div style={{ background: C.amber, color: '#fff', borderRadius: 18, padding: '2px 22px', fontSize: 54, fontWeight: 900 }}>×10</div>
          <div style={{ fontSize: 64, fontWeight: 900, color: C.amber }}>← 1</div>
        </div>
      )}
      {/* rule + result */}
      <div style={{ position: 'absolute', left: 30, top: RULE_Y, width: 870 * sw, height: 7, borderRadius: 4, background: C.ink }} />
      {res > 0 && (
        <div style={{ opacity: res }}>
          <div style={{ position: 'absolute', right: 1080 - LABEL_R, top: RES_Y, height: ROW_H, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 900, color: C.violet }}>9x =</div>
          <Digit x={UNIT_X} y={RES_Y} d="9" color={C.ink} />
        </div>
      )}
    </div>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = tapePlan(scene);
  const tz = (u: number) => Math.round(p.test * u);
  const z = interpolate(f, [tz(0.12), tz(0.32), tz(0.42), tz(0.62), tz(0.7), tz(0.88)], [0, 1, 1, 2, 2, 3], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const lineO = fadeTo(f, p.test - 8, 0, 10);
  return (
    <>
      <TeamPill o={lineO} text={t.teamA} color={C.blue} />
      {lineO > 0 && <NumberLine z={z} o={lineO} />}
      <Tape f={f} p={p} />
      {f >= p.sweep && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 500, display: 'flex', justifyContent: 'center', opacity: ease(f, p.sweep, 8) }}>
          <div style={{ background: '#fff', border: `5px solid ${C.blue}`, borderRadius: 24, padding: '4px 28px', fontSize: 52, fontWeight: 900, color: C.blue }}>{t.partner}</div>
        </div>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0.12, 0.42, 0.7].map((u) => <Sfx key={u} at={tz(u)} src={SFX.whoosh} volume={0.18} />)}
      <Sfx at={p.test} src={SFX.whoosh} volume={0.25} />
      <Sfx at={p.shift - 12} src={SFX.click} volume={0.25} />
      <Sfx at={p.shift + 20} src={SFX.click} volume={0.25} />
      <Sfx at={p.swap} src={SFX.whoosh} volume={0.22} />
      {p.cancel.filter((_, j) => j % 2 === 0).map((c) => <Sfx key={c} at={c} src={SFX.click} volume={0.24} />)}
      <Sfx at={p.result} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const MiniChips: React.FC<{ f: number; b: number; a: number }> = ({ f, b, a }) => (
  <>
    {[0, 1].map((i) => {
      const on = i === 1 ? b : a;
      return (
        <div key={i} style={{ position: 'absolute', left: [230, 590][i], top: 300 }}>
          <Chip i={i} x={0} y={0} w={260} h={170} font={76} scale={0.9 + 0.1 * pop(f, on)} mark={f >= on ? (i === 1 ? 'check' : 'cross') : undefined} />
        </div>
      );
    })}
  </>
);

const BigCard: React.FC<{ y: number; s: number; color: string; children: React.ReactNode; size?: number }> = ({ y, s, color, children, size = 128 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s})` }}>
    <div style={{ background: '#fff', border: `7px solid ${color}`, borderRadius: 40, padding: '10px 48px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', boxShadow: '0 12px 32px rgba(30,40,80,0.12)' }}>{children}</div>
  </div>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  // the aha's tape, frozen at its end state
  const aha = { test: -100, shift: -90, swap: -50, sweep: -40, cancel: Array.from({ length: NDEC + 1 }, () => -30), result: -20 };
  const hit = at(scene, 0, 0.2); // "So x is one!"
  const win = at(scene, 0, 0.45); // "Team B wins"
  const chime = at(scene, 0, 0.93);
  const l1 = at(scene, 1);
  const tapeO = f < l1 ? 1 - 0.55 * ease(f, win, 10) : fadeTo(f, l1, 0, 10) * 0.45;
  return (
    <>
      <Tape f={f} p={aha} o={tapeO} />
      {f >= hit && f < l1 + 10 && (
        <div style={{ position: 'absolute', left: 420, top: RES_Y, height: ROW_H, display: 'flex', alignItems: 'center', fontSize: 96, fontWeight: 900, color: C.green, transform: `scale(${pop(f, hit)})`, transformOrigin: 'left center', opacity: fadeTo(f, l1, 0, 10) }}>→ x = 1</div>
      )}
      {f >= win && <MiniChips f={f} b={win} a={win + 6} />}
      {f >= win && f < l1 + 10 && (
        <div style={{ opacity: fadeTo(f, l1, 0, 10) }}>
          <BigCard y={1080} s={pop(f, win)} color={C.green} size={112}>0.999… = 1</BigCard>
        </div>
      )}
      {f >= l1 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, transform: `scale(${pop(f, l1)})` }}>
          <div style={{ position: 'relative', background: '#fff', border: `7px solid ${C.red}`, borderRadius: 40, padding: '10px 48px', fontSize: 120, fontWeight: 900, color: C.red }}>
            0.000…1
            <div style={{ position: 'absolute', left: 30, right: 30, top: '50%', height: 12, marginTop: -6, background: C.red, borderRadius: 6, transform: `rotate(-10deg) scaleX(${ease(f, l1 + 12, 8)})` }} />
          </div>
          <div style={{ background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 24, padding: '6px 28px', fontSize: 56, fontWeight: 900, color: C.ink, opacity: ease(f, l1 + 16, 10) }}>{t.noLast}</div>
        </div>
      )}
      <Sfx at={0} src={SFX.riser} volume={0.3} />
      <Sfx at={hit} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none">
        <Audio src={CHIME_SRC} volume={0.3} />
      </Sequence>
      <Confetti x={540} y={1100} start={chime} seed={9} />
      <Sfx at={l1} src={SFX.buzz} volume={0.2} />
    </>
  );
};

const Bonus: SceneComponent = () => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <MiniChips f={f} b={-30} a={-30} />
      <BigCard y={540} s={1} color={C.green} size={100}>0.999… = 1</BigCard>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 750, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, 4, 10) }}>{t.same} ↓</div>
      <BigCard y={830} s={pop(f, 8)} color={C.violet} size={96}>0.4999… = 0.5</BigCard>
      <Sfx at={4} src={SFX.whoosh} volume={0.25} />
      <Sfx at={8} src={SFX.click} volume={0.3} />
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

export const PointNineShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the headline, the number and the two chips, no answer. */
export const PointNineCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AbsoluteFill style={{ background: C.bg, fontFamily: lang === 'zh' ? ZH_FONT : NUNITO, color: C.ink }}>
      <FunChip />
      <Question y={390} size={86} />
      {[0, 1].map((i) => <Chip key={i} i={i} x={[60, 560][i]} y={830} w={460} h={330} font={150} />)}
    </AbsoluteFill>
  </LangCtx.Provider>
);
