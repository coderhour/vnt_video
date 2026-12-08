// "The Math Inside AI" ep 8 short, "Crank the dial to ten" (1080x1920, ~40 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-08-ai-creativity-dial-zh/short/Short.tsx). Text in T, every in-scene timing from at() (the zh narration has 3 reveal lines).
// Data (verify.py): P = dragon 1/2, cat 1/3, toaster 1/6; dial 0 -> always dragon (toaster 0); dial 1 = P; dial 2 -> 42/34/24 %;
// dial 10 -> 35/34/31 %. Every slice state is SH(idx), an exact dial setting, so the pie always adds up to 1.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { COL, Icon, SH, Spinner, spinTo } from '../Composition';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-08-ai-creativity-dial', zh: '2026-12-08-ai-creativity-dial-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const ERR = '#ef4343';
const BLUE = '#6aa8ff';

const T = {
  en: {
    badge: 'Math Inside AI', story: 'Once upon a time, there was a…', toaster: 'toaster', guess: 'Comment your guess!', temp: 'temperature', max: 'MAX',
    end: ['…dragon.', '…toaster!', '…cat.'], cta: 'Practice more at vantee.ai', cover: ['Dragon or ', 'TOASTER', '?'], pct: (n: number) => `${n}%`,
    // fractions of each line (hook, guess, aha, reveal)
    hook: { pulse: 0.2, wig: 0.45, q: 0.8 }, gs: [0.05, 0.2, 0.4], gb: 0.62,
    zero: 0.85, one: 0.8, l2: 0.75, eq: 0.72, tick: 0.05, nums: [0.22, 0.4, 0.58], rs: [0.1, 0.32, 0.54], rl: 0.6, sw: 0.78, spinLine: 1, tempLine: 1,
  },
  zh: {
    badge: 'AI里的数学', story: '从前，森林里住着……', toaster: '烤面包机', guess: '评论区写下你的猜测！', temp: '温度', max: '最大',
    end: ['……一条龙。', '……一台烤面包机！', '……一只猫。'], cta: '练习更多题，就在 vantee.ai', cover: ['龙还是', '烤面包机', '？'], pct: (n: number) => `${n}%`,
    hook: { pulse: 0.3, wig: 0.55, q: 0.82 }, gs: [0.12, 0.28, 0.5], gb: 0.65,
    zero: 0.85, one: 0.75, l2: 0.7, eq: 0.65, tick: 0.05, nums: [0.4, 0.58, 0.75], rs: [0.1, 0.4, 0.7], rl: 0.15, sw: 0.45, spinLine: 1, tempLine: 2,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- layout ----------
const KX = 270, KY = 700, KS = 260; // knob centre + size
const SX = 770, SY = 700, SS = 340; // spinner centre + size
const A0 = 100; // the arrow's resting angle in the hook (inside dragon at every dial setting)
const ang = (idx: number) => -135 + 67.5 * idx;
const pctOf = (idx: number) => SH(idx).map((v) => Math.round(v * 100));

const Bg: React.FC = () => <AIPanel style={{ fontFamily: undefined }} />;

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900, lineHeight: 1.2 }}>{useT().badge}</div>
  </div>
);

const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 60, width: 960, top: 345, height: 100, boxSizing: 'border-box', borderRadius: 34, borderBottomLeftRadius: 8, background: '#fff', color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 10px 30px rgba(0,0,0,0.4)' }}>
    {useT().story}
  </div>
);

// the knob: the real photo rotated, a tick arc 0 .. current, stops 0 / 1 / 2 / 10 (idx 0, 2, 3, 4; the dial's 1/2 stop is never visited)
const Knob: React.FC<{ cx: number; cy: number; size: number; idx: number; labels: string[]; fs?: number; o?: number }> = ({ cx, cy, size, idx, labels, fs = 44, o = 1 }) => {
  const lang = useLang();
  const box = size * 2, R = size * 0.62;
  const pt = (a: number, r: number) => [box / 2 + r * Math.sin((a * Math.PI) / 180), box / 2 - r * Math.cos((a * Math.PI) / 180)];
  const cur = ang(Math.max(0, Math.min(4, idx)));
  const [x0, y0] = pt(-135, R), [x1, y1] = pt(cur, R);
  const near = Math.round(idx);
  return (
    <div style={{ position: 'absolute', left: cx - box / 2, top: cy - box / 2, width: box, height: box, opacity: o }}>
      <svg width={box} height={box} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(21).map((i) => {
          const a = -135 + i * 13.5, major = i % 5 === 0;
          const [ax, ay] = pt(a, R - (major ? size * 0.06 : size * 0.03)), [bx, by] = pt(a, R + (major ? size * 0.06 : size * 0.03));
          return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={a <= cur + 0.01 ? AI.amber : 'rgba(170,180,255,0.45)'} strokeWidth={major ? size * 0.022 : size * 0.012} strokeLinecap="round" />;
        })}
        {cur > -134.9 && <path d={`M${x0} ${y0} A${R} ${R} 0 ${cur + 135 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={AI.amber} strokeWidth={size * 0.035} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 ${size * 0.04}px ${AI.amber})` }} />}
        {labels.map((s, i) => { const [lx, ly] = pt(ang(i), R + size * 0.2); return s ? <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={900} fill={i === near && Math.abs(idx - near) < 0.05 ? AI.amber : '#c9d2ff'} stroke={AI.bg0} strokeWidth={6} paintOrder="stroke">{s}</text> : null; })}
      </svg>
      <div style={{ position: 'absolute', left: box / 2 - size / 2, top: box / 2 - size / 2, width: size, height: size, borderRadius: '50%', overflow: 'hidden', boxShadow: '0 8px 30px rgba(0,0,0,0.45)', background: '#05060f' }}>
        <Img src={staticFile(`${SLUGS[lang]}/knob.jpg`)} style={{ position: 'absolute', left: -(size * 1.755 - size) / 2, top: -(size * 1.755 - size) / 2, width: size * 1.755, height: size * 1.755, transform: `rotate(${ang(idx)}deg)`, transformOrigin: '50% 50%' }} />
      </div>
    </div>
  );
};
const KLABELS = (max: string) => ['0', '', '1', '2', max];

// slice labels: fractions (dial 1) or percents; none on a (nearly) empty slice
const FR = ['\\tfrac12', '\\tfrac13', '\\tfrac16'];
const fracLabels = (sh: number[]) => sh.map((s, i) => (s > 0.08 ? <Tex tex={FR[i]} size={48} color="#fff" /> : null));
const pctLabels = (vals: number[], show: boolean[], size = 48) => vals.map((v, i) => (show[i] ? <span style={{ fontSize: size, color: '#fff' }}>{v}%</span> : null));

const Pie: React.FC<{ idx: number; arrow: number | null; labels?: (React.ReactNode | null)[]; zoom?: number; blurArrow?: boolean; guide?: number; o?: number }> = ({ idx, arrow, labels = [], zoom = 0, guide = 0, o = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: o, transform: `scale(${1 + 0.3 * zoom})`, transformOrigin: '720px 640px' }}>
    <Spinner cx={SX} cy={SY} size={SS} shares={SH(idx)} arrow={arrow} icon={64} labels={labels} labelR={0.9} start={-10} />
    {guide > 0 && (
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: guide }}>
        {[0, 120, 240].map((a) => <line key={a} x1={SX} y1={SY} x2={SX + 175 * Math.sin((a * Math.PI) / 180)} y2={SY - 175 * Math.cos((a * Math.PI) / 180)} stroke="#fff" strokeWidth={5} strokeDasharray="14 12" opacity={0.85} />)}
      </svg>
    )}
  </div>
);

const Readout: React.FC<{ value: React.ReactNode; color?: string; s?: number; arrowUp?: boolean; o?: number }> = ({ value, color = AI.amber, s = 1, arrowUp, o = 1 }) => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 60, width: 860, top: 945, height: 90, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 90, boxSizing: 'border-box', padding: '0 36px 0 24px', borderRadius: 999, background: 'rgba(8,10,44,0.94)', border: `5px solid ${color}`, boxShadow: `0 0 30px ${color}66`, fontSize: 72, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `scale(${s})` }}>
        <Icon i={2} size={80} />
        <span>{t.toaster}{useLang() === 'zh' ? '：' : ': '}{value}</span>
        {arrowUp && <span style={{ color: AI.glow }}>↑</span>}
      </div>
    </div>
  );
};

// ---------- guess chips ----------
const CHIPS = [{ tex: '\\approx 0', col: BLUE }, { tex: '\\approx \\tfrac16', col: C.violet }, { tex: '\\approx \\tfrac13', col: AI.amber }];
const CHIP_X = [60, 355, 650];
const GChip: React.FC<{ i: number; s?: number; y?: number; dim?: boolean; mark?: 'ok' | 'no' | null }> = ({ i, s = 1, y = 1070, dim, mark }) => (
  <div style={{ position: 'absolute', left: CHIP_X[i], top: y, width: 270, height: 200, borderRadius: 40, boxSizing: 'border-box', background: CHIPS[i].col, boxShadow: `0 12px 30px ${CHIPS[i].col}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', opacity: dim ? 0.35 : 1, transform: `scale(${s})`, border: mark === 'ok' ? '8px solid #fff' : undefined }}>
    <Tex tex={CHIPS[i].tex} size={90} color="#fff" />
    {mark && <div style={{ position: 'absolute', right: -14, top: -22, width: 80, height: 80, borderRadius: 40, background: mark === 'ok' ? C.primary : ERR, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>{mark === 'ok' ? '✓' : '✕'}</div>}
  </div>
);

const Hist: React.FC<{ n: number[]; starts: number[]; x?: number; y?: number }> = ({ n, starts, x = SX, y = 870 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 110, width: 220, top: y, height: 56, display: 'flex', gap: 14, justifyContent: 'center' }}>
      {n.map((who, i) => (f >= starts[i] ? <div key={i} style={{ transform: `scale(${pop(f, starts[i])})` }}><Icon i={who} size={56} /></div> : <div key={i} style={{ width: 56 }} />))}
    </div>
  );
};

// ---------- hook ----------
const stat = (f: number, s: number, d: number) => Math.min(1, Math.max(0, (f - s) / d));

const HookLayout: React.FC<{ f: number; idx?: number; arrow: number; value?: React.ReactNode; rs?: number; push?: boolean; frac?: boolean }> = ({ f, idx = 2, arrow, value = '1/6', rs = 1, push, frac = true }) => {
  void f;
  const pie = <Pie idx={idx} arrow={arrow} labels={frac ? fracLabels(SH(idx)) : []} />;
  const knob = <Knob cx={KX} cy={KY} size={KS} idx={idx} labels={KLABELS(useT().max)} />;
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      {push ? <PushIn frames={30} origin="520px 700px"><>{knob}{pie}</></PushIn> : <>{knob}{pie}</>}
      <Readout value={value} s={rs} />
    </>
  );
};

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const wig = at(scene, 0, t.hook.wig), qa = at(scene, 0, t.hook.q), pu = at(scene, 0, t.hook.pulse);
  const idx = 2 + 1.0 * Math.sin(Math.PI * stat(f, wig, 24));
  const arrow = spinTo(f, 0, 30, A0, 60, 2);
  const rs = f >= pu && f < pu + 14 ? 1 + 0.12 * Math.sin(((f - pu) / 14) * Math.PI) : 1;
  const q = f >= qa;
  return (
    <>
      <HookLayout f={f} idx={idx} arrow={arrow} push frac={Math.abs(idx - 2) < 0.02} rs={q ? 1 + 0.06 * Math.sin((f - qa) / 3) : rs} value={q ? '?' : '1/6'} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={pu} src={SFX.click} volume={0.25} />
      <Sfx at={wig} src={SFX.click} volume={0.25} />
      <Sfx at={qa} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const cs = t.gs.map((x) => at(scene, 0, x));
  const bubble = at(scene, 0, t.gb);
  const dim = 1 - 0.55 * ease(f, bubble, 10);
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Knob cx={KX} cy={KY} size={KS} idx={2} labels={KLABELS(t.max)} o={dim} />
      <Pie idx={2} arrow={A0} labels={fracLabels(SH(2))} o={dim} />
      <Readout value="?" s={1 + 0.05 * Math.sin(f / 4)} />
      {cs.map((s, i) => (f >= s ? <GChip key={i} i={i} s={pop(f, s) * choicePulse(f - s, 0)} /> : null))}
      {cs.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.3} />)}
      <Sequence from={bubble} layout="none"><CommentBubble text={t.guess} choices={3} y={745} /></Sequence>
    </>
  );
};

// ---------- aha ----------
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const s0 = at(scene, 0, t.tick);
  const e = [ease(f, s0 + 6, 20), ease(f, l1 + 4, 22), ease(f, l2 + 4, 24), ease(f, l3 + Math.round(scene.lines[3].frames * 0.12), 70)];
  const idx = 2 - 2 * e[0] + 2 * e[1] + e[2] + e[3];
  // arrow: three spins that all land on dragon, one that lands on cat, then rest
  const sp = [at(scene, 0, 0.35), at(scene, 0, 0.52), at(scene, 0, 0.68)];
  const spC = at(scene, 1, 0.45);
  const lands = [{ s: sp[0], from: A0, to: 40 }, { s: sp[1], from: 40, to: 150 }, { s: sp[2], from: 150, to: 100 }, { s: spC, from: 100, to: 215 }];
  const cur = [...lands].reverse().find((x) => f >= x.s);
  const arrow = cur ? spinTo(f, cur.s, 24, cur.from, cur.to, 2) : A0;
  const chipsOut = ease(f, 0, 14);
  const zoom = ease(f, l2 + 6, 10) * (1 - ease(f, l3, 12));
  const p = pctOf(idx);
  const inL1Lab = f >= l1 + 28 && f < l2 + 4;
  const labels = inL1Lab ? fracLabels(SH(idx)) : f >= l2 + 6 && f < l3 ? pctLabels(p, [p[0] > 8, true, p[2] > 8]) : [];
  const zeroAt = at(scene, 0, t.zero), oneAt = at(scene, 1, t.one), pctAt = l2 + 4, eqAt = at(scene, 3, t.eq);
  let value: React.ReactNode = '?', color = AI.amber;
  if (f >= zeroAt) { value = '0'; color = ERR; }
  if (f >= oneAt) { value = '1/6'; color = AI.amber; }
  if (f >= pctAt) value = `${p[2]}%`;
  if (f >= l3) value = '?';
  const rs = (s: number) => (f >= s && f < s + 12 ? 1 + 0.12 * Math.sin(((f - s) / 12) * Math.PI) : 1);
  const upArrow = f >= pctAt && f < l3;
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Knob cx={KX} cy={KY} size={KS} idx={idx} labels={KLABELS(t.max)} />
      <Pie idx={idx} arrow={f >= l2 + 4 ? null : arrow} labels={labels} zoom={zoom} guide={ease(f, eqAt, 12)} />
      {f < l1 && <Hist n={[0, 0, 0]} starts={sp.map((s) => s + 24)} />}
      <Readout value={value} color={color} s={Math.max(rs(zeroAt), rs(oneAt), rs(pctAt))} arrowUp={upArrow} />
      <div style={{ opacity: 1 - chipsOut, transform: `translateY(${chipsOut * 300}px)` }}>{[0, 1, 2].map((i) => <GChip key={i} i={i} />)}</div>
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={s0 + 6} src={SFX.click} volume={0.25} />
      <Sfx at={s0 + 16} src={SFX.click} volume={0.25} />
      {lands.map((x) => <Sfx key={x.s} at={x.s} src={SFX.click} volume={0.25} />)}
      <Sfx at={l1 + 4} src={SFX.click} volume={0.25} />
      <Sfx at={l1 + 14} src={SFX.click} volume={0.25} />
      <Sfx at={l2 + 4} src={SFX.click} volume={0.25} />
      <Sfx at={l2 + 6} src={SFX.whoosh} volume={0.2} />
      <Sfx at={l3} src={SFX.whoosh} volume={0.2} />
      {range(5).map((i) => <Sfx key={i} at={l3 + 10 + i * 14} src={SFX.click} volume={0.18} />)}
      <Sfx at={Math.max(0, scene.frames - 17)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Thermo: React.FC = () => (
  <svg width={44} height={72} viewBox="0 0 44 72">
    <rect x={14} y={4} width={16} height={46} rx={8} fill="none" stroke={AI.amber} strokeWidth={5} />
    <circle cx={22} cy={56} r={12} fill={AI.amber} />
    <rect x={19} y={22} width={6} height={34} rx={3} fill={AI.amber} />
  </svg>
);

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const zh = useLang() === 'zh';
  const ans = at(scene, 0, 0.06);
  const nums = t.nums.map((x) => at(scene, 0, x));
  const chime = at(scene, 0, 0.95);
  const lS = at(scene, t.spinLine), lT = at(scene, t.tempLine);
  const sp = t.rs.map((x) => at(scene, t.spinLine, x));
  const tl = at(scene, t.tempLine, t.rl);
  const swS = at(scene, t.tempLine, t.sw);
  const swE = scene.frames - 6;
  const first = f < lS - 4;
  const swp = ease(f, swS, swE - swS);
  const idx = first ? 4 : f < swS ? 4 : 4 - 4 * Math.min(1, swp * 2) + 4 * Math.max(0, swp * 2 - 1);
  const lands = [{ s: sp[0], from: 215, to: 60 }, { s: sp[1], from: 60, to: 300 }, { s: sp[2], from: 300, to: 190 }];
  const cur = [...lands].reverse().find((x) => f >= x.s);
  const arrow = cur ? spinTo(f, cur.s, 24, cur.from, cur.to, 2) : null;
  const labels = first ? pctLabels([35, 34, 31], nums.map((n) => f >= n), 56) : [];
  const glide = (s: number) => (f >= s ? pop(f, s) : 0);
  const ends = sp.map((s) => s + 24);
  const endIx = [0, 2, 1];
  const showCap = f >= tl;
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Knob cx={KX} cy={KY} size={KS} idx={idx} labels={KLABELS(t.max)} />
      <Pie idx={idx} arrow={arrow} labels={labels} guide={first ? 1 : 0} />
      {first && (
        <>
          <Readout value="≈ 1/3" />
          <GChip i={0} dim mark="no" />
          <GChip i={1} dim mark="no" />
          <GChip i={2} s={1 + 0.15 * glide(ans)} mark={f >= ans ? 'ok' : null} />
        </>
      )}
      {!first && (
        <>
          {endIx.map((w, i) => (
            f >= ends[i] ? (
              <div key={i} style={{ position: 'absolute', left: 60, width: 860, top: 985 + i * 92, height: 80, display: 'flex', alignItems: 'center', gap: 20, fontSize: 64, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', transform: `scale(${0.8 + 0.2 * pop(f, ends[i])})`, transformOrigin: '0 50%', opacity: ease(f, ends[i], 6) }}>
                <Icon i={w} size={72} />
                <span style={{ color: COL[w] }}>{t.end[w === 0 ? 0 : w === 2 ? 1 : 2]}</span>
              </div>
            ) : null
          ))}
          {showCap && (
            <div style={{ position: 'absolute', left: 70, top: 885, display: 'flex', alignItems: 'center', gap: 14, fontSize: 64, fontWeight: 900, color: AI.amber, whiteSpace: 'nowrap', opacity: ease(f, tl, 8), transform: `translateX(${(1 - ease(f, tl, 12)) * -50}px)` }}>
              <Thermo />{t.temp}
            </div>
          )}
        </>
      )}
      {first && <Sfx at={Math.max(0, ans - 31)} src={SFX.riser} volume={0.3} />}
      <Sfx at={ans} src={SFX.click} volume={0.3} />
      {nums.map((n) => <Sfx key={n} at={n} src={SFX.click} volume={0.25} />)}
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={800} y={1000} start={chime} seed={81} />
      <Sfx at={lS} src={SFX.whoosh} volume={0.2} />
      {sp.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={tl} src={SFX.whoosh} volume={0.2} />
      {void zh}
    </>
  );
};

// ---------- end: back to the hook layout (last frame = frame 0) ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <HookLayout f={f} arrow={A0} />
      <div style={{ opacity: fadeTo(f, scene.frames - 14, 0, 12) }}>
        <CtaPill start={at(scene, 0)} y={1150} text={t.cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const DialShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the knob cranked to MAX over the glowing spinner, arrow stopped on the toaster. No answer. */
export const DialCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const cx = 540, cy = 1390, size = 700;
  const rr = (size / 200) * 96;
  const xy = (a: number, r: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [bx, by] = xy(255, rr * 0.82), [ex, ey] = xy(350, rr * 0.82);
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 150, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 265, textAlign: 'center', fontSize: lang === 'zh' ? 130 : 90, fontWeight: 900, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]}<span style={{ color: AI.amber }}>{t.cover[1]}</span>{t.cover[2]}
        </div>
        <Knob cx={540} cy={800} size={340} idx={4} labels={KLABELS(t.max)} fs={64} />
        <Spinner cx={cx} cy={cy} size={size} shares={SH(2)} arrow={352} icon={120} labels={fracLabels(SH(2)).map((_, i) => <Tex tex={FR[i]} size={80} color="#fff" />)} labelR={0.9} start={-10} />
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${bx} ${by} A${rr * 0.82} ${rr * 0.82} 0 0 1 ${ex} ${ey}`} fill="none" stroke={AI.amber} strokeWidth={26} strokeLinecap="round" opacity={0.45} />
        </svg>
      </AIPanel>
    </LangCtx.Provider>
  );
};

export { AbsoluteFill };
