// "The Math Inside AI" ep 10 short, "The 4-dot puzzle" (1080x1920, ~39-44 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-08-ai-layers-zh/short/Short.tsx). Text in T, every in-scene timing from at().
// Data (../verify.py): blues (1, 1), (3, 3); reds (1, 3), (3, 1); both paths cross (2, 2); across + up = 3 and = 5 hold the reds between them.
// Grid helpers are drawn here (the long video's overlays are 1920x1080 SVGs); only geometry helpers are imported from it.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel, Glow } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { BLUES, REDS, clipPoly, lineEnds } from '../Composition';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-08-ai-layers', zh: '2026-12-08-ai-layers-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const ERR = '#ef4343';
const OK = '#21c45d';
const RED_C = '#ff6b6b';
const BLUE_C = '#4da3ff';
const GREEN = AI.glow;
const SOFT = '#c9d2ff';

const T = {
  en: {
    badge: 'Math Inside AI', head: 'The 4-dot puzzle', yes: 'YES', no: 'NO', yesSub: '1 line works', noSub: 'impossible', guess: 'Comment your guess!',
    middle: 'middle', both: 'both sides?', l1: 'layer 1', l2: 'layer 2', cta: 'Practice more at vantee.ai', cover: ['Split', 'THEM?'], font: NUNITO, headFs: 72,
    // fractions of each line
    tries: [{ s: 0, e: 0.2, x: 0.27 }, { s: 0.36, e: 0.52, x: 0.57 }, { s: 0.64, e: 0.86, x: 0.9 }],
    mid1: 0.8, mid3: 0.75, no_: 0.62, // aha L1 "middle point", aha L3 "same middle point", reveal L0 "no"
    two: [1, 0.12], net: [1, 0.4], layers: [1, 0.88],
  },
  zh: {
    badge: 'AI里的数学', head: '四个点的难题', yes: '能', no: '不能', yesSub: '一条线就行', noSub: '做不到', guess: '评论你的猜测！',
    middle: '中间点', both: '两边都在？', l1: '第1层', l2: '第2层', cta: '练习更多题，就在 vantee.ai', cover: ['分得开', '吗？'], font: ZH_FONT, headFs: 72,
    tries: [{ s: 0, e: 0.15, x: 0.28 }, { s: 0.3, e: 0.45, x: 0.58 }, { s: 0.6, e: 0.8, x: 0.92 }],
    mid1: 0.78, mid3: 0.7, no_: 0.56,
    two: [1, 0.05], net: [1, 0.5], layers: [2, 0.4],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- geometry: the window (x 140..940, y 440..1240) and the 0..4 grid inside it ----------
type Pt = [number, number];
const U = 144, GX0 = 180, GY0 = 480;
const gx = (x: number) => GX0 + (x + 0.5) * U;
const gy = (y: number) => GY0 + (4.5 - y) * U; // y is drawn upward
const P = (p: Pt): Pt => [gx(p[0]), gy(p[1])];
const BOX: Pt[] = [[-0.5, -0.5], [4.5, -0.5], [4.5, 4.5], [-0.5, 4.5]];
const DR = 50; // dot radius (diameter 100)
const RING = 58;
const MID: Pt = [2, 2];
const PEN_REST = { x: 600, y: 540, a: 172, size: 520 };

const Svg: React.FC<{ children: React.ReactNode; o?: number }> = ({ children, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }} width={1080} height={1920}>{children}</svg>
);

const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: '#fff', color: C.ink, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '2px 34px', fontSize: 44, fontWeight: 900, lineHeight: 1.25 }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => {
  const t = useT();
  return <div style={{ position: 'absolute', left: 0, width: 1080, top: 352, textAlign: 'center', fontSize: t.headFs, fontWeight: 900, lineHeight: 1.1, color: C.ink, whiteSpace: 'nowrap' }}>{t.head}</div>;
};

const WIN_CLIP = 'inset(440px 140px 680px 140px round 40px)';
const Window: React.FC<{ o?: number; children?: React.ReactNode }> = ({ o = 1, children }) => (
  <>
    <div style={{ position: 'absolute', left: 140, top: 440, width: 800, height: 800, borderRadius: 40, background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 18px 50px rgba(20,20,70,0.4)', opacity: o }} />
    <Svg o={o}>
      <rect x={GX0} y={GY0} width={5 * U} height={5 * U} rx={14} fill="rgba(255,255,255,0.035)" />
      {range(5).map((k) => (
        <g key={k} stroke="rgba(150,170,255,0.3)" strokeWidth={2}>
          <line x1={gx(k)} y1={GY0} x2={gx(k)} y2={GY0 + 5 * U} />
          <line x1={GX0} y1={gy(k)} x2={GX0 + 5 * U} y2={gy(k)} />
        </g>
      ))}
    </Svg>
    {children}
  </>
);

// ---------- pieces ----------
const Dots: React.FC<{ f: number; amp?: number; o?: number; reds?: number }> = ({ f, amp = 0, o = 1, reds }) => (
  <Svg o={o}>
    {[...BLUES.map((p) => ({ p, c: BLUE_C })), ...REDS.map((p) => ({ p, c: RED_C }))].map(({ p, c }, i) => {
      const [x, y] = P(p as Pt);
      const pl = i >= 2 && reds !== undefined && f >= reds ? 1 + 0.14 * Math.abs(Math.sin((f - reds) / 6)) * (1 - ease(f, reds + 50, 20)) : 1;
      const br = 1 + amp * (Math.sin((f / 45) * Math.PI * 2 + i * 0.9) - Math.sin(i * 0.9));
      return <circle key={i} cx={x} cy={y} r={DR * br * pl} fill={c} stroke="rgba(255,255,255,0.85)" strokeWidth={3} style={{ filter: `drop-shadow(0 0 ${DR * 0.55}px ${c})` }} />;
    })}
  </Svg>
);

const GLine: React.FC<{ f: number; from: Pt; to: Pt; start: number; dur?: number; color: string; w?: number; o?: number; dash?: boolean; glow?: boolean }> = ({ f, from, to, start, dur = 16, color, w = 10, o = 1, dash, glow = true }) => {
  if (f < start || o <= 0) return null;
  const p = ease(f, start, dur);
  const [x1, y1] = P(from), [x2, y2] = P(to);
  return (
    <Svg o={o}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 20' : undefined} style={{ filter: glow ? `drop-shadow(0 0 9px ${color})` : undefined }} />
    </Svg>
  );
};
const eq = (a: number, b: number, c: number) => lineEnds(a, b, c);
const GRegion: React.FC<{ clips: [number, number, number][]; color: string; alpha: number; o?: number }> = ({ clips, color, alpha, o = 1 }) => {
  let poly = BOX;
  clips.forEach(([a, b, c]) => { poly = clipPoly(poly, a, b, c); });
  return <Svg o={o}><polygon points={poly.map((p) => P(p).join(',')).join(' ')} fill={color} fillOpacity={alpha} /></Svg>;
};

const Badge: React.FC<{ f: number; at: Pt; ok?: boolean; start: number; size?: number; o?: number }> = ({ f, at: p, ok = false, start, size = 38, o = 1 }) => {
  if (f < start) return null;
  const [x, y] = P(p);
  const col = ok ? OK : ERR;
  return (
    <Svg o={o}>
      <g transform={`translate(${x} ${y}) scale(${pop(f, start)})`}>
        <circle r={size} fill={col} stroke="#fff" strokeWidth={4} style={{ filter: `drop-shadow(0 0 8px ${col})` }} />
        <path d={ok ? `M${-size * 0.45} ${size * 0.02} L${-size * 0.1} ${size * 0.38} L${size * 0.5} ${-size * 0.38}` : `M${-size * 0.4} ${-size * 0.4} L${size * 0.4} ${size * 0.4} M${size * 0.4} ${-size * 0.4} L${-size * 0.4} ${size * 0.4}`} stroke="#fff" strokeWidth={size * 0.24} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

/** The ring on the middle point: `mode` white / blue / split (left half blue, right half red). */
const Ring: React.FC<{ f: number; start: number; mode: 'white' | 'blue' | 'split'; o?: number; s?: number }> = ({ f, start, mode, o = 1, s = 1 }) => {
  if (f < start) return null;
  const [x, y] = P(MID);
  const r = RING * (1 + (1 - pop(f, start)) * 0.25) * s;
  const st = { fill: 'none', strokeWidth: 8 } as const;
  return (
    <Svg o={o}>
      {mode === 'split' ? (
        <>
          <path d={`M${x} ${y - r} A${r} ${r} 0 0 0 ${x} ${y + r}`} stroke={BLUE_C} {...st} style={{ filter: `drop-shadow(0 0 10px ${BLUE_C})` }} />
          <path d={`M${x} ${y - r} A${r} ${r} 0 0 1 ${x} ${y + r}`} stroke={RED_C} {...st} style={{ filter: `drop-shadow(0 0 10px ${RED_C})` }} />
        </>
      ) : (
        <circle cx={x} cy={y} r={r} stroke={mode === 'blue' ? BLUE_C : '#fff'} {...st} style={{ filter: `drop-shadow(0 0 10px ${mode === 'blue' ? BLUE_C : '#fff'})` }} />
      )}
    </Svg>
  );
};

/** A dark pill label (text >= 36 px) that fades in at `start`. */
const Tag: React.FC<{ f: number; x: number; y: number; start: number; color?: string; size?: number; o?: number; children: React.ReactNode }> = ({ f, x, y, start, color = '#fff', size = 40, o = 1, children }) => {
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateY(-50%) scale(${0.8 + 0.2 * pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * o, background: 'rgba(8,10,44,0.9)', borderRadius: 999, padding: '4px 24px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>
  );
};

const Pen: React.FC<{ x: number; y: number; angle: number; size?: number; op?: number }> = ({ x, y, angle, size = 360, op = 1 }) => {
  const lang = useLang();
  const body = angle + 180 + 28;
  return (
    <div style={{ position: 'absolute', inset: 0, clipPath: WIN_CLIP, pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: x - 0.197 * size, top: y - 0.176 * size, width: size, height: size, opacity: op, transformOrigin: '19.7% 17.6%', transform: `rotate(${body - 45.3}deg)` }}>
        <Img src={staticFile(`${SLUGS[lang]}/pencil-cut.png`)} style={{ width: size, height: size }} />
      </div>
    </div>
  );
};

// ---------- the YES / NO chips ----------
const CHIP = [{ x: 100, key: 'yes' as const, sub: 'yesSub' as const, col: C.primary }, { x: 540, key: 'no' as const, sub: 'noSub' as const, col: C.violet }];
const GChip: React.FC<{ i: number; s?: number; o?: number; mark?: 'ok' | 'strike' }> = ({ i, s = 1, o = 1, mark }) => {
  const t = useT();
  const c = CHIP[i];
  const zh = useLang() === 'zh';
  return (
    <div style={{ position: 'absolute', left: c.x, top: 1070, width: 380, height: 170, boxSizing: 'border-box', borderRadius: 40, background: '#fff', border: `9px solid ${c.col}`, boxShadow: '0 12px 30px rgba(30,40,80,0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${s})` }}>
      <div style={{ fontSize: zh ? 78 : 76, fontWeight: 900, lineHeight: 1, color: c.col }}>{t[c.key]}</div>
      <div style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2, color: C.muted }}>{t[c.sub]}</div>
      {mark === 'ok' && <div style={{ position: 'absolute', right: -18, top: -26, width: 84, height: 84, borderRadius: 42, background: OK, border: '4px solid #fff', color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.4)' }}>✓</div>}
      {mark === 'strike' && <div style={{ position: 'absolute', left: 20, right: 20, top: 82, height: 10, borderRadius: 5, background: ERR, transform: 'rotate(-8deg)' }} />}
    </div>
  );
};

const HookLayout: React.FC<{ f: number; amp?: number; chips?: boolean; chipS?: number }> = ({ f, amp = 0.03, chips = true, chipS = 1 }) => (
  <>
    <Chip />
    <Headline />
    <Window />
    <Dots f={f} amp={amp} />
    <Pen x={PEN_REST.x} y={PEN_REST.y} angle={PEN_REST.a} size={PEN_REST.size} />
    {chips && <><GChip i={0} s={chipS} /><GChip i={1} s={chipS} /></>}
  </>
);

// ---------- hook ----------
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bump = (s: number) => 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - s) / 12)) * Math.PI);
  return (
    <>
      <Chip />
      <Headline />
      <PushIn frames={30} origin="540px 440px"><Window /><Dots f={f} amp={0.03} /><Pen x={PEN_REST.x} y={PEN_REST.y} angle={PEN_REST.a} size={PEN_REST.size} /></PushIn>
      <GChip i={0} s={bump(10)} />
      <GChip i={1} s={bump(22)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={10} src={SFX.click} volume={0.2} />
      <Sfx at={22} src={SFX.click} volume={0.2} />
      {void scene}
    </>
  );
};

// ---------- guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const bubble = at(scene, 0, 0.5);
  const dim = 1 - 0.5 * ease(f, bubble, 10);
  return (
    <>
      <Chip />
      <Headline />
      <Window o={dim} />
      <Dots f={f} amp={0.03} o={dim} />
      <Pen x={PEN_REST.x} y={PEN_REST.y} angle={PEN_REST.a} size={PEN_REST.size} op={dim} />
      <GChip i={0} s={choicePulse(f, 0)} />
      <GChip i={1} s={choicePulse(f, 1)} />
      <Sequence from={bubble} layout="none"><CommentBubble text={t.guess} choices={2} y={850} /></Sequence>
    </>
  );
};

// ---------- aha ----------
// the three failed tries: vertical across = 2, horizontal up = 2, diagonal across + up = 3
const TRIES: { from: Pt; to: Pt; ang: number; bad: Pt }[] = [
  { from: [2, 4.5], to: [2, -0.5], ang: 90, bad: [2, -0.1] },
  { from: [4.5, 2], to: [-0.5, 2], ang: 180, bad: [-0.1, 2] },
  { from: [3.5, -0.5], to: [-0.5, 3.5], ang: 225, bad: [-0.1, 3.1] },
];
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const dur = (i: number) => Math.max(14, Math.round(scene.lines[0].frames * (t.tries[i].e - t.tries[i].s)));
  const ts = t.tries.map((x) => at(scene, 0, x.s) + 2);
  const xs = t.tries.map((x) => at(scene, 0, x.x));
  const triesOut = 1 - ease(f, l1 + 2, 10);
  const chipsOut = ease(f, 0, 14);
  const mid1 = at(scene, 1, t.mid1), mid3 = at(scene, 3, t.mid3);
  // L2: two test lines that keep both blues on one side (vertical across = 3.5, blues left; slanted across + up = 1.2, blues beyond it)
  const s1 = l2 + 4, s2 = at(scene, 2, 0.5);
  const sw1 = ease(f, s1, 14) * (1 - ease(f, s2 - 4, 8)), sw2 = ease(f, s2, 14) * (1 - ease(f, l3 - 8, 8));
  const glow = Math.max(sw1, sw2);
  const testLines = [{ s: s1, a: 1, b: 0, c: 3.5, left: true, o: sw1 }, { s: s2, a: 1, b: 1, c: 1.2, left: false, o: sw2 }];
  return (
    <>
      <Chip />
      <Headline />
      <Window />
      {/* tinted side + grey test line */}
      {testLines.map((l, i) => {
        const [A, B] = eq(l.a, l.b, l.c);
        return f >= l.s && l.o > 0 ? (
          <React.Fragment key={i}>
            <GRegion clips={[l.left ? [-l.a, -l.b, -l.c] : [l.a, l.b, l.c]]} color={BLUE_C} alpha={0.2} o={l.o} />
            <GLine f={f} from={A} to={B} start={l.s} dur={12} color={SOFT} w={9} o={l.o} />
          </React.Fragment>
        ) : null;
      })}
      {/* failed tries */}
      {TRIES.map((tr, i) => {
        const dim = 1 - 0.75 * ease(f, xs[i] + 4, 8);
        return <GLine key={i} f={f} from={tr.from} to={tr.to} start={ts[i]} dur={dur(i)} color={ERR} w={11} o={dim * triesOut} />;
      })}
      {/* paths */}
      <GLine f={f} from={[1, 1]} to={[3, 3]} start={l1 + 8} dur={18} color={BLUE_C} w={10 + 6 * glow} dash o={1} />
      <GLine f={f} from={[1, 3]} to={[3, 1]} start={l3 + 6} dur={18} color={RED_C} w={10} dash />
      <Dots f={f} amp={0} />
      {TRIES.map((tr, i) => <Badge key={i} f={f} at={tr.bad} start={xs[i]} o={triesOut} />)}
      <Ring f={f} start={mid1} mode={f >= mid3 ? 'split' : f >= l2 + 2 ? 'blue' : 'white'} />
      <Tag f={f} x={gx(MID[0]) + 86} y={gy(MID[1])} start={mid1} o={1 - ease(f, l3, 8)}>{t.middle}</Tag>
      {/* pencils */}
      <Pen x={PEN_REST.x} y={PEN_REST.y} angle={PEN_REST.a} size={PEN_REST.size} op={1 - ease(f, 0, 8)} />
      {TRIES.map((tr, i) => {
        const p = ease(f, ts[i], dur(i));
        const [x1, y1] = P(tr.from), [x2, y2] = P(tr.to);
        const op = ease(f, ts[i], 4) * (1 - ease(f, ts[i] + dur(i) + 4, 10));
        return op > 0 ? <Pen key={i} x={x1 + (x2 - x1) * p} y={y1 + (y2 - y1) * p} angle={tr.ang} size={380} op={op} /> : null;
      })}
      {/* chips leave */}
      <div style={{ opacity: 1 - chipsOut, transform: `translateY(${chipsOut * 260}px)` }}><GChip i={0} /><GChip i={1} /></div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {ts.map((s, i) => <Sfx key={`c${i}`} at={s} src={SFX.click} volume={0.22} />)}
      {xs.map((s, i) => <Sfx key={`x${i}`} at={s} src={SFX.buzz} volume={0.15} />)}
      <Sfx at={l1 + 8} src={SFX.click} volume={0.22} />
      <Sfx at={mid1} src={SFX.click} volume={0.25} />
      <Sfx at={s1} src={SFX.click} volume={0.22} />
      <Sfx at={s2} src={SFX.click} volume={0.22} />
      <Sfx at={l3 + 6} src={SFX.whoosh} volume={0.2} />
      <Sfx at={Math.max(0, scene.frames - 31)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const NetCard: React.FC<{ f: number; start: number; layers: number }> = ({ f, start, layers }) => {
  const t = useT();
  if (f < start) return null;
  const k = ease(f, start, 14);
  const ins: Pt[] = [[70, 62], [70, 128]], mid: Pt[] = [[270, 62], [270, 128]], out: Pt = [470, 95];
  return (
    <div style={{ position: 'absolute', left: 130, top: 1050, width: 560, height: 210, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.45)', border: '3px solid rgba(170,180,255,0.35)', opacity: k, transform: `translateX(${(1 - k) * -120}px)` }}>
      <svg width={560} height={210}>
        <g stroke={GREEN} strokeWidth={4} opacity={0.8}>
          {ins.flatMap((a, i) => mid.map((b, j) => <line key={`${i}${j}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />))}
          {mid.map((b, j) => <line key={`o${j}`} x1={b[0]} y1={b[1]} x2={out[0]} y2={out[1]} />)}
        </g>
        <g fill="#0b1030" stroke={GREEN} strokeWidth={5} style={{ filter: `drop-shadow(0 0 6px ${GREEN})` }}>
          {[...ins, ...mid, out].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={26} />)}
        </g>
        {layers > 0 && (
          <g opacity={ease(f, layers, 8)} transform={`translate(0 ${(1 - pop(f, layers)) * 10})`}>
            <path d="M200 168 H340" stroke={AI.amber} strokeWidth={6} strokeLinecap="round" fill="none" />
            <path d="M420 168 H520" stroke={AI.amber} strokeWidth={6} strokeLinecap="round" fill="none" />
            <text x={270} y={200} textAnchor="middle" fontSize={36} fontWeight={900} fill={AI.amber}>{t.l1}</text>
            <text x={470} y={200} textAnchor="middle" fontSize={36} fontWeight={900} fill={AI.amber}>{t.l2}</text>
          </g>
        )}
      </svg>
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const ans = at(scene, 0, t.no_);
  const chime = at(scene, 0, 0.97);
  const pl = at(scene, t.two[0], t.two[1]);
  const net = at(scene, t.net[0], t.net[1]);
  const lay = at(scene, t.layers[0], t.layers[1]);
  const l1 = at(scene, 1);
  const first = f < l1 - 6;
  const chipsOut = ease(f, pl - 4, 10);
  const pathsOut = 1 - ease(f, l1, 10);
  const q = 1 + 0.12 * Math.sin(f / 4);
  const stripe = pl + 18;
  const [c1a, c1b] = eq(1, 1, 3), [c2a, c2b] = eq(1, 1, 5);
  const [mx, my] = P(MID);
  return (
    <>
      <Chip />
      <Headline />
      <Window />
      <GRegion clips={[[1, 1, 3], [-1, -1, -5]]} color={GREEN} alpha={0.28} o={ease(f, stripe, 14)} />
      {/* paths + split ring + "?" */}
      <GLine f={f} from={[1, 1]} to={[3, 3]} start={0} dur={1} color={BLUE_C} w={10} dash o={pathsOut} />
      <GLine f={f} from={[1, 3]} to={[3, 1]} start={0} dur={1} color={RED_C} w={10} dash o={pathsOut} />
      <GLine f={f} from={c1a} to={c1b} start={pl} dur={14} color={GREEN} w={12} />
      <GLine f={f} from={c2a} to={c2b} start={pl + 6} dur={14} color={GREEN} w={12} />
      <Dots f={f} amp={0} reds={stripe + 10} />
      <Ring f={0} start={0} mode="split" o={pathsOut} s={f < ans ? q : 1} />
      {first && f < ans && <div style={{ position: 'absolute', left: mx - 60, top: my - 62, width: 120, textAlign: 'center', fontSize: 100, fontWeight: 900, lineHeight: 1.2, color: AI.amber, textShadow: `0 0 18px ${AI.amber}`, transform: `scale(${q})`, opacity: pathsOut }}>?</div>}
      <Tag f={f} x={mx + 86} y={my} start={0} color={AI.amber} o={pathsOut * (1 - ease(f, ans, 8) * 0)}>{t.both}</Tag>
      <Badge f={f} at={[4.15, 4.15]} ok start={stripe + 24} size={46} />
      {/* NO chip on "no", YES struck; both leave on "two lines" */}
      <div style={{ opacity: 1 - chipsOut }}>
        {f >= ans && <GChip i={0} o={0.55} mark="strike" />}
        {f >= ans && <GChip i={1} s={1 + 0.25 * (1 - Math.min(1, pop(f, ans)))} mark="ok" />}
      </div>
      <NetCard f={f} start={net} layers={lay} />
      <Sfx at={Math.max(0, ans - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={ans} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={730} y={1100} start={chime} seed={37} />
      <Sfx at={pl} src={SFX.whoosh} volume={0.2} />
      <Sfx at={pl + 6} src={SFX.click} volume={0.22} />
      <Sfx at={stripe + 24} src={SFX.click} volume={0.25} />
      <Sfx at={net} src={SFX.whoosh} volume={0.2} />
      <Sfx at={lay} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- end: back to the hook layout (last frame = frame 0) ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const amp = 0.03 * (1 - ease(f, scene.frames - 24, 14));
  return (
    <>
      <HookLayout f={f} amp={amp} />
      <div style={{ opacity: fadeTo(f, scene.frames - 34, 0, 12) }}><CtaPill start={at(scene, 0)} y={1080} text={t.cta} /></div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const LayersShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the puzzle only (no fix, no answer): dark panel, the grid with four dots, the pencil at the end of a failed line. */
export const LayersCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const u = 164, x0 = 130, y0 = 700;
  const X = (x: number) => x0 + (x + 0.5) * u, Y = (y: number) => y0 + (4.5 - y) * u;
  const bad = (x: number, y: number, s: number) => (
    <g transform={`translate(${X(x)} ${Y(y)})`}>
      <circle r={s} fill={ERR} stroke="#fff" strokeWidth={4} />
      <path d={`M${-s * 0.4} ${-s * 0.4} L${s * 0.4} ${s * 0.4} M${s * 0.4} ${-s * 0.4} L${-s * 0.4} ${s * 0.4}`} stroke="#fff" strokeWidth={s * 0.24} strokeLinecap="round" fill="none" />
    </g>
  );
  const tipX = X(2), tipY = Y(-0.1);
  const size = 560, body = -25 + 180 + 28;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: t.font }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 390, textAlign: 'center', fontSize: lang === 'zh' ? 150 : 130, fontWeight: 900, lineHeight: 1.1, color: '#fff', whiteSpace: 'nowrap', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]} <Glow>{t.cover[1]}</Glow>
        </div>
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={x0} y={y0} width={5 * u} height={5 * u} rx={22} fill="rgba(255,255,255,0.05)" stroke="rgba(170,180,255,0.4)" strokeWidth={3} />
          {range(5).map((k) => (
            <g key={k} stroke="rgba(150,170,255,0.32)" strokeWidth={2}>
              <line x1={X(k)} y1={y0} x2={X(k)} y2={y0 + 5 * u} />
              <line x1={x0} y1={Y(k)} x2={x0 + 5 * u} y2={Y(k)} />
            </g>
          ))}
          <line x1={X(-0.5)} y1={Y(2)} x2={X(4.5)} y2={Y(2)} stroke={ERR} strokeWidth={9} opacity={0.3} />
          <line x1={X(3.5)} y1={Y(-0.5)} x2={X(-0.5)} y2={Y(3.5)} stroke={ERR} strokeWidth={9} opacity={0.3} />
          <line x1={X(2)} y1={Y(4.5)} x2={X(2)} y2={Y(-0.5)} stroke={ERR} strokeWidth={14} style={{ filter: `drop-shadow(0 0 10px ${ERR})` }} />
          {range(1).map(() => <g key="g1">{bad(-0.1, 2, 28)}{bad(-0.1, 3.1, 28)}</g>)}
          {[...BLUES.map((p) => ({ p, c: BLUE_C })), ...REDS.map((p) => ({ p, c: RED_C }))].map(({ p, c }, i) => (
            <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={62} fill={c} stroke="rgba(255,255,255,0.85)" strokeWidth={4} style={{ filter: `drop-shadow(0 0 34px ${c})` }} />
          ))}
          {bad(2, -0.28, 40)}
        </svg>
        <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 0 340px 0)' }}>
          <div style={{ position: 'absolute', left: tipX - 0.197 * size, top: tipY - 0.176 * size, width: size, height: size, transformOrigin: '19.7% 17.6%', transform: `rotate(${body - 45.3}deg)` }}>
            <Img src={staticFile(`${SLUGS[lang]}/pencil-cut.png`)} style={{ width: size, height: size }} />
          </div>
        </div>
      </AIPanel>
    </LangCtx.Provider>
  );
};

export { AbsoluteFill, NUNITO };
