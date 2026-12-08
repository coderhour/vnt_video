// "The Math Inside AI" ep 5 short, "Rule A vs. Rule B" (1080x1920, ~37 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-07-ai-best-line-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Data (verify.py): bean heights 3, 4, 7, 10 cm on days 1..4. Rule A = 2 x day + 1 -> 3, 5, 7, 9: misses day 2 (5 vs 4) and day 4 (9 vs 10), 1 each, total 2.
// Rule B = 3 x day -> 3, 6, 9, 12: misses days 2, 3, 4 by 2 each, total 6. "You be the judge" guess: two rule cards + a tie chip.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { Crown, Dial } from '../Composition';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-07-ai-best-line', zh: '2026-12-07-ai-best-line-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const ERR = '#ef4343';
const TIE = '#9a86ff';

const T = {
  en: {
    badge: 'Math Inside AI', head: ['Rule ', 'A', ' vs. Rule ', 'B'], a: 'Rule A: 2 × day + 1', b: 'Rule B: 3 × day', tie: 'Tie', guess: 'Comment your guess!',
    day: (d: number) => `day ${d}`, cm: 'cm', aMiss: 'A: 2 misses × 1', bMiss: 'B: 3 misses × 2', loop: ['measure', 'nudge', 'keep'],
    cta: 'Practice more at vantee.ai', cover: ['Being ', 'WRONG', ' Helps?'],
  },
  zh: {
    badge: 'AI里的数学', head: ['规则', 'A', ' 对 规则', 'B'], a: '规则A：天数×2+1', b: '规则B：天数×3', tie: '打平', guess: '评论区写下你的猜测！',
    day: (d: number) => `第${d}天`, cm: '厘米', aMiss: 'A：错2次 × 1', bMiss: 'B：错3次 × 2', loop: ['量一量', '调一调', '留下来'],
    cta: '练习更多题，就在 vantee.ai', cover: ['猜错', '也有用', '？'],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- chart geometry ----------
type M = { X: (d: number) => number; Y: (h: number) => number; ux: number; uy: number; x0: number; x1: number; yB: number; yT: number };
const mkM = (x0: number, x1: number, yB: number, yT: number): M => ({ x0, x1, yB, yT, X: (d) => x0 + ((x1 - x0) * d) / 4.5, Y: (h) => yB - ((yB - yT) * h) / 13, ux: (x1 - x0) / 4.5, uy: (yB - yT) / 13 });
const M1 = mkM(130, 900, 1250, 900);
const DATA = [3, 4, 7, 10];
const lineA = (d: number) => 2 * d + 1;
const lineB = (d: number) => 3 * d;
type BarSpec = { d: number; from: number; to: number; label: string };
const BARS_A: BarSpec[] = [{ d: 2, from: 5, to: 4, label: '1' }, { d: 4, from: 9, to: 10, label: '1' }];
const BARS_B: BarSpec[] = [{ d: 2, from: 6, to: 4, label: '2' }, { d: 3, from: 9, to: 7, label: '2' }, { d: 4, from: 12, to: 10, label: '2' }];

const Bar: React.FC<{ m: M; b: BarSpec; t: number; w?: number; fs?: number; scale?: number; labelColor?: string; dx?: number }> = ({ m, b, t, w = 12, fs = 42, scale = 1, labelColor = '#fff', dx = 0 }) => {
  if (t <= 0) return null;
  const y1 = m.Y(b.from), y2 = m.Y(b.to);
  const cur = y1 + (y2 - y1) * t;
  const x = m.X(b.d) + dx;
  return (
    <g transform={`translate(${x} ${(y1 + y2) / 2}) scale(${scale}) translate(${-x} ${-(y1 + y2) / 2})`}>
      <rect x={x - w / 2} y={Math.min(y1, cur)} width={w} height={Math.abs(cur - y1)} rx={w / 2} fill={ERR} style={{ filter: `drop-shadow(0 0 6px ${ERR})` }} />
      <text x={x + 26} y={(y1 + y2) / 2 + fs * 0.35} fontSize={fs} fontWeight={900} fill={labelColor} stroke={AI.bg0} strokeWidth={8} paintOrder="stroke" opacity={Math.min(1, t * 2)}>{b.label}</text>
    </g>
  );
};

type ChartProps = { m: M; f: number; pulse?: number[]; dotLabels?: number[]; barsA?: number[]; barsB?: number[]; aScale?: number; lineW?: number; dotR?: number; labelFs?: number; tickFs?: number; barW?: number; barFs?: number; noB?: boolean; noBars?: boolean; barDx?: number };
const ChartContent: React.FC<ChartProps> = ({ m, f, pulse = [], dotLabels = [], barsA = [0, 0], barsB = [0, 0, 0], aScale = 1, lineW = 8, dotR = 17, tickFs = 34, barW = 12, barFs = 42, noB, barDx = 0 }) => {
  const t = useT();
  const d0 = 0.5, d1 = 4.3;
  return (
    <>
      <line x1={m.x0} y1={m.yB} x2={m.x1} y2={m.yB} stroke="rgba(190,205,255,0.6)" strokeWidth={4} />
      <line x1={m.x0} y1={m.yT - 10} x2={m.x0} y2={m.yB} stroke="rgba(190,205,255,0.6)" strokeWidth={4} />
      {range(13).map((h) => (h % 5 === 0 ? <line key={h} x1={m.x0} y1={m.Y(h)} x2={m.x1} y2={m.Y(h)} stroke="rgba(150,170,255,0.14)" strokeWidth={2} /> : null))}
      {[1, 2, 3, 4].map((d) => <text key={d} x={m.X(d)} y={m.yB + tickFs + 10} textAnchor="middle" fontSize={tickFs} fontWeight={800} fill="#c9d2ff">{t.day(d)}</text>)}
      {[0, 5, 10].map((h) => <text key={h} x={m.x0 - 14} y={m.Y(h) + tickFs * 0.35} textAnchor="end" fontSize={tickFs} fontWeight={800} fill="#c9d2ff">{h}</text>)}
      <text x={m.x0 - 14} y={m.yT - 22} textAnchor="end" fontSize={tickFs} fontWeight={800} fill={AI.glow}>{t.cm}</text>
      <line x1={m.X(d0)} y1={m.Y(lineA(d0))} x2={m.X(d1)} y2={m.Y(lineA(d1))} stroke={AI.glow} strokeWidth={lineW} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.glow})` }} />
      {!noB && <line x1={m.X(d0)} y1={m.Y(lineB(d0))} x2={m.X(d1)} y2={m.Y(lineB(d1))} stroke={AI.amber} strokeWidth={lineW} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />}
      {BARS_B.map((b, i) => <Bar key={`b${i}`} m={m} b={b} t={barsB[i]} w={barW} fs={barFs} />)}
      {BARS_A.map((b, i) => <Bar key={`a${i}`} m={m} b={b} t={barsA[i]} w={barW} fs={barFs} scale={aScale} dx={barDx} />)}
      {DATA.map((h, i) => {
        const p = pulse[i] ?? 1;
        return (
          <g key={i} transform={`translate(${m.X(i + 1)} ${m.Y(h)}) scale(${p})`}>
            <circle r={dotR + 8} fill={AI.glow} opacity={0.25} />
            <circle r={dotR} fill={AI.glow} stroke="#fff" strokeWidth={4} />
          </g>
        );
      })}
      {dotLabels.map((o, i) => (o > 0 ? <text key={i} x={m.X(i + 1)} y={m.Y(DATA[i]) - 34} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff" stroke={AI.bg0} strokeWidth={9} paintOrder="stroke" opacity={o} style={{ filter: `drop-shadow(0 0 12px ${AI.glow})` }}>{DATA[i]}</text> : null))}
      <g opacity={0} />
      {void f}
    </>
  );
};

const ChartSvg: React.FC<ChartProps & { zoom?: number; origin?: [number, number]; o?: number }> = ({ zoom = 0, origin = [M1.X(3), 1130], o = 1, ...p }) => {
  const k = 1 + 0.35 * zoom;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <defs><clipPath id="chclip"><rect x={20} y={868} width={900} height={450} /></clipPath></defs>
      <g clipPath="url(#chclip)">
        <g transform={`translate(${origin[0]} ${origin[1]}) scale(${k}) translate(${-origin[0]} ${-origin[1]})`}>
          <ChartContent {...p} />
        </g>
      </g>
    </svg>
  );
};

// ---------- top band pieces ----------
const Bg: React.FC = () => <AIPanel style={{ fontFamily: undefined }} />;

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Headline: React.FC = () => {
  const h = useT().head;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 335, textAlign: 'center', fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
      {h[0]}<span style={{ color: AI.glow }}>{h[1]}</span>{h[2]}<span style={{ color: AI.amber }}>{h[3]}</span>
    </div>
  );
};

const Photo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <Img src={staticFile(`${SLUGS[useLang()]}/bean.jpg`)} style={{ position: 'absolute', left: 40, top: 455, width: 400, height: 395, objectFit: 'cover', borderRadius: 28, opacity: o, boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 34px ${AI.glow}44` }} />
);

const CARD_X = 470, CARD_W = 570;
const CARD_Y = { a: 455, b: 590, tie: 735 };
const Card: React.FC<{ k: 'a' | 'b' | 'tie'; s?: number; o?: number; cross?: boolean; children: React.ReactNode }> = ({ k, s = 1, o = 1, cross, children }) => {
  const col = k === 'a' ? AI.glow : k === 'b' ? AI.amber : TIE;
  return (
    <div style={{ position: 'absolute', left: CARD_X, top: CARD_Y[k], width: CARD_W, height: k === 'tie' ? 115 : 120, borderRadius: 32, boxSizing: 'border-box', background: 'rgba(24,34,100,0.94)', border: `6px solid ${col}`, boxShadow: `0 0 30px ${col}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: k === 'tie' ? 62 : 46, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', opacity: o, transform: `scale(${s})` }}>
      {children}
      {cross && <div style={{ position: 'absolute', right: -14, top: -16, width: 52, height: 52, borderRadius: 26, background: ERR, color: '#fff', fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</div>}
    </div>
  );
};
const RuleA: React.FC = () => { const t = useT(); const parts = t.a.split(':'); const z = useLang() === 'zh'; void parts; return <span><span style={{ color: AI.glow }}>{z ? '规则A' : 'Rule A'}</span>{z ? '：天数×2+1' : ': 2 × day + 1'}</span>; };
const RuleB: React.FC = () => { const z = useLang() === 'zh'; return <span><span style={{ color: AI.amber }}>{z ? '规则B' : 'Rule B'}</span>{z ? '：天数×3' : ': 3 × day'}</span>; };

// ---------- hook ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const glowPulse = (s: number) => (f >= s && f < s + 14 ? 1 + 0.5 * Math.sin(((f - s) / 14) * Math.PI) : 1);
  void glowPulse;
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <PushIn frames={30} origin="240px 650px"><Photo /></PushIn>
      <Card k="a" s={0.92 + 0.08 * pop(f, 0)}><RuleA /></Card>
      <Card k="b" s={0.92 + 0.08 * pop(f, 6)}><RuleB /></Card>
      <ChartSvg m={M1} f={f} lineW={8 + 5 * Math.max(0, Math.sin(Math.min(1, f / 24) * Math.PI))} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={0} src={SFX.click} volume={0.25} />
      <Sfx at={6} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const tieAt = at(scene, 0, 0.5);
  const dim = 1 - 0.6 * ease(f, at(scene, 0, 0.55), 10);
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Photo />
      <Card k="a" s={choicePulse(f, 0)}><RuleA /></Card>
      <Card k="b" s={choicePulse(f, 1)}><RuleB /></Card>
      {f >= tieAt && <Card k="tie" s={pop(f, tieAt) * choicePulse(f - tieAt, 0)}>{t.tie}</Card>}
      <ChartSvg m={M1} f={f} o={dim} />
      <Sequence from={at(scene, 0, 0.6)} layout="none"><CommentBubble text={t.guess} choices={3} y={1100} /></Sequence>
      <Sfx at={tieAt} src={SFX.click} volume={0.3} />
    </>
  );
};

// ---------- aha ----------
// segments of the stacks (units of cm): A = 1, 1; B = 2, 2, 2; unit 40 px
const UNIT = 40, SEG_H = 54;
const STACK_X = 140;
const ROW_Y = { a: 560, b: 710 };
type Seg = { rule: 'a' | 'b'; i: number; len: number; bar: BarSpec };
const SEGS: Seg[] = [...BARS_A.map((b, i) => ({ rule: 'a' as const, i, len: 1, bar: b })), ...BARS_B.map((b, i) => ({ rule: 'b' as const, i, len: 2, bar: b }))];

const StackSeg: React.FC<{ seg: Seg; t: number }> = ({ seg, t }) => {
  const m = M1;
  const bx = m.X(seg.bar.d), by = (m.Y(seg.bar.from) + m.Y(seg.bar.to)) / 2, bh = Math.abs(m.Y(seg.bar.from) - m.Y(seg.bar.to));
  const ex = STACK_X + seg.i * seg.len * UNIT + (seg.len * UNIT) / 2, ey = ROW_Y[seg.rule];
  const w = 12 + (seg.len * UNIT - 12) * t, h = bh + (SEG_H - bh) * t;
  const cx = bx + (ex - bx) * t, cy = by + (ey - by) * t - Math.sin(t * Math.PI) * 50;
  if (t <= 0) return null;
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 10, background: ERR, border: t > 0.9 ? `3px solid ${AI.bg0}` : undefined, boxSizing: 'border-box', boxShadow: `0 0 14px ${ERR}` }} />;
};

const Stacks: React.FC<{ f: number; flyAt: number[]; o?: number; totals?: [number, number] }> = ({ f, flyAt, o = 1, totals = [INF, INF] }) => (
  <div style={{ opacity: o }}>
    {(['a', 'b'] as const).map((r) => (
      <div key={r} style={{ position: 'absolute', left: 56, top: ROW_Y[r] - 30, width: 60, height: 60, borderRadius: 30, background: 'rgba(8,10,44,0.94)', border: `5px solid ${r === 'a' ? AI.glow : AI.amber}`, color: r === 'a' ? AI.glow : AI.amber, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r.toUpperCase()}</div>
    ))}
    {SEGS.map((s, k) => <StackSeg key={k} seg={s} t={ease(f, flyAt[k], 20)} />)}
    {[0, 1].map((i) => {
      const r = i === 0 ? 'a' : 'b';
      const len = i === 0 ? 2 : 6;
      const val = i === 0 ? '2' : '6';
      if (f < totals[i]) return null;
      return <div key={i} style={{ position: 'absolute', left: STACK_X + len * UNIT + 22, top: ROW_Y[r] - 42, fontSize: 84, fontWeight: 900, color: '#fff', transform: `scale(${pop(f, totals[i])})`, transformOrigin: '0 50%', textShadow: `0 0 20px ${r === 'a' ? AI.glow : AI.amber}` }}>{val}</div>;
    })}
  </div>
);
const INF = 1e9;

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const fr = [0.35, 0.5, 0.65, 0.8].map((x) => at(scene, 0, x));
  const pulse = fr.map((s) => (f >= s && f < s + 14 ? 1 + 0.5 * Math.sin(((f - s) / 14) * Math.PI) : 1));
  const labels = fr.map((s) => (f >= s ? ease(f, s, 6) * (1 - ease(f, s + 24, 8)) : 0));
  // zoom in on L1, out on "by two each"
  const zin = ease(f, l1, 20), zout = ease(f, at(scene, 2, 0.82), 18);
  const zoom = zin * (1 - zout);
  const aT = [ease(f, at(scene, 1, 0.45), 14), ease(f, at(scene, 1, 0.7), 14)];
  const bs = [at(scene, 2, 0.5), at(scene, 2, 0.58), at(scene, 2, 0.66)];
  const bT = bs.map((s) => ease(f, s, 14));
  const aFlash = f >= l2 && f < l2 + 20 ? 1 + 0.35 * Math.sin(((f - l2) / 20) * Math.PI) : 1;
  const fly = SEGS.map((_, k) => l3 + 8 + k * 9);
  const chartO = 1 - 0.55 * ease(f, l3, 12);
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Photo o={1 - ease(f, l3, 10)} />
      <Stacks f={f} flyAt={fly} o={ease(f, l3 + 4, 8)} />
      <Card k="a"><RuleA /></Card>
      <Card k="b"><RuleB /></Card>
      <Card k="tie">{t.tie}</Card>
      <ChartSvg m={M1} f={f} pulse={pulse} dotLabels={labels} barsA={f >= l3 ? aT.map(() => 1) : aT} barsB={f >= l3 ? bT.map(() => 1) : bT} zoom={zoom} aScale={aFlash} o={chartO} />
      {f >= l2 && f < l3 && (
        <>
          <div style={{ position: 'absolute', left: 150, top: 905, opacity: ease(f, l2, 8), transform: `scale(${pop(f, l2)})`, transformOrigin: '0 50%', background: 'rgba(8,10,44,0.94)', border: `4px solid ${AI.glow}`, borderRadius: 999, padding: '0 26px', fontSize: 44, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{t.aMiss}</div>
          {f >= bs[0] && <div style={{ position: 'absolute', left: 150, top: 975, transform: `scale(${pop(f, bs[0])})`, transformOrigin: '0 50%', background: 'rgba(8,10,44,0.94)', border: `4px solid ${AI.amber}`, borderRadius: 999, padding: '0 26px', fontSize: 44, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{t.bMiss}</div>}
        </>
      )}
      {fr.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={l1} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 1, 0.45)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.7)} src={SFX.click} volume={0.25} />
      <Sfx at={l2} src={SFX.click} volume={0.25} />
      {bs.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.82)} src={SFX.whoosh} volume={0.2} />
      {fly.map((s) => <Sfx key={`f${s}`} at={s + 14} src={SFX.click} volume={0.22} />)}
      <Sfx at={Math.max(0, scene.frames - 17)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const wins = at(scene, 0, 0.12);
  const t2 = at(scene, 0, 0.58), t6 = at(scene, 0, 0.92);
  const chime = at(scene, 0, 0.95);
  const l1 = at(scene, 1);
  const lp = [at(scene, 1, 0.08), at(scene, 1, 0.36), at(scene, 1, 0.64)];
  const swap = ease(f, l1 - 6, 10);
  const cardA = 1 + 0.15 * pop(f, wins);
  const dimK = 1 - 0.65 * ease(f, wins, 8);
  const flyDone = SEGS.map(() => -999);
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Stacks f={f} flyAt={flyDone} o={1 - swap} totals={[t2, t6]} />
      {range(3).map((i) => {
        const on = f >= lp[i];
        const cur = f >= lp[i] && (i === 2 || f < lp[i + 1]);
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 50, top: 462 + i * 130, width: 380, height: 92, borderRadius: 46, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, l1 - 4, 8) * (on ? 1 : 0.45), background: cur ? 'rgba(125,249,198,0.2)' : 'rgba(8,10,44,0.9)', border: `5px solid ${cur ? AI.glow : 'rgba(140,160,255,0.5)'}`, color: cur ? AI.glow : '#fff', boxShadow: cur ? `0 0 30px ${AI.glow}88` : undefined, transform: `scale(${cur ? 1 + 0.06 * pop(f, lp[i]) : 1})` }}>{t.loop[i]}</div>
            {i < 2 && <div style={{ position: 'absolute', left: 215, top: 550 + i * 130, width: 50, textAlign: 'center', fontSize: 40, fontWeight: 900, color: AI.glow, opacity: ease(f, l1 - 4, 8) }}>↓</div>}
          </div>
        );
      })}
      <Card k="a" s={cardA}><RuleA /></Card>
      <Card k="b" o={dimK} cross={f >= wins}><RuleB /></Card>
      <Card k="tie" o={dimK} cross={f >= wins}>{t.tie}</Card>
      {f >= wins && <div style={{ position: 'absolute', left: 940, top: 385, transform: `rotate(12deg) scale(${pop(f, wins)})` }}><Crown size={96} /></div>}
      {f >= lp[1] && (
        <div style={{ position: 'absolute', left: 985, top: 520, transform: `scale(${pop(f, lp[1])})` }}><Dial size={72} angle={-40 + 80 * ease(f, lp[1], 30)} /></div>
      )}
      <ChartSvg m={M1} f={f} o={0.4} barsA={[1, 1]} barsB={[1, 1, 1]} />
      <Sfx at={Math.max(0, wins - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={wins} src={SFX.click} volume={0.3} />
      <Sfx at={t2} src={SFX.click} volume={0.3} />
      <Sfx at={t6} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={750} y={560} start={chime} seed={51} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.2} />
      {lp.map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.25} />)}
    </>
  );
};

// ---------- end: back to the hook layout ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <Bg />
      <Chip />
      <Headline />
      <Photo />
      <Card k="a"><RuleA /></Card>
      <Card k="b"><RuleB /></Card>
      <ChartSvg m={M1} f={f} />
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

export const BestLineShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the bean with the hook, and the chart with rule A's two red bars. No totals, no "3". */
export const BestLineCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const m = mkM(150, 980, 1700, 1130);
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 150, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 90, top: 290, width: 900, height: 720, borderRadius: 40, overflow: 'hidden', boxShadow: `0 0 50px ${AI.glow}44` }}>
          <Img src={staticFile(`${SLUGS[lang]}/bean.jpg`)} style={{ width: 900, height: 720, objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,8,30,0.85) 0%, rgba(5,8,30,0.1) 45%, transparent 100%)' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: lang === 'zh' ? 130 : 124, fontWeight: 900, lineHeight: 1.05, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
            {t.cover[0]}<span style={{ color: AI.amber }}>{t.cover[1]}</span>{t.cover[2]}
          </div>
        </div>
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <ChartContent m={m} f={0} barsA={[1, 1]} noB lineW={12} dotR={26} tickFs={44} barW={22} barFs={72} barDx={44} />
        </svg>
      </AIPanel>
    </LangCtx.Provider>
  );
};

export { Crown, Dial, Sequence };
