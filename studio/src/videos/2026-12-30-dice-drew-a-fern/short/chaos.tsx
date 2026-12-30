// Fun Math short "Random jumps, hidden pattern" (1080x1920), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-30-dice-drew-a-fern-zh/short/Short.tsx): text in T, scene timing from at(). Question math_fun_facts:m-010.
// hook: the game (triangle, die, jumping dot) over four equal picture chips; aha: 50 -> 1,000 dots, then the shrink-and-copy
// proof; reveal: 10,000 dots; bonus: the same dots fly into the fern; end cuts back to the hook (loop).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../../lib/anim';
import { AI, AIPanel } from '../../../lib/AIView';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { CommentBubble, MUSIC, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { GUESS, fly, mid, onScreen } from '../Composition';
import { ABC, AMBER, Cv, Die, DieArt, FERN, GREEN, H, PINK, SIER, TRI, chaos, copies, drawDots, fillPath, partway, px, view, type V2, type View } from '../ifs';

export type Lang = 'en' | 'zh';
const T = {
  en: {
    badge: 'Fun Math', guess: 'Comment your guess!', share: 'Now grow the fern!', q: ['10,000 random jumps.', 'What shows up?'],
    choices: [['Random', 'cloud'], ['Solid', 'triangle'], ['Three', 'clumps'], ['Triangle', 'with holes']],
    dots: (n: number) => `${n.toLocaleString('en-US')} dots`, half: '½ size', none: <>nobody<br />here!</>, answer: 'Triangle with holes', pick: 'dice: the corner', rule: 'rule: the picture', fern: '4 new rules',
  },
  zh: {
    badge: '趣味数学', guess: '评论你的猜测！', share: '转发给朋友猜猜！', q: ['随机跳10000次，', '会出现什么图案？'],
    choices: [['一团', '乱点'], ['实心', '三角形'], ['三堆', '点'], ['带洞的', '三角形']],
    dots: (n: number) => `${n}个点`, half: '缩小一半', none: '没有点！', answer: '带洞的三角形', pick: '骰子：选哪个角', rule: '规则：画出图案', fern: '换成4条新规则',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];
const CHIME = staticFile('brand/sfx/fs-817466.mp3');
const COLORS = [...ABC, PINK];
const four = (k: number) => COLORS[k % 4];

const N = 26000;
const DOTS = chaos(SIER, 10000, 5);
const HOLES: V2[] = range(1500).map((i) => [(DOTS.x[i] - 0.5) * 220, 95 - (DOTS.y[i] / H) * 190]);
const PICS = [...GUESS.slice(0, 3), HOLES];
const BIG = view([0.5, H / 2], 540, 800, 860);
const FLY_A = onScreen(chaos(SIER, N, 9), BIG), FLY_B = onScreen(chaos(FERN, N, 9, [0, 0]), view([0.25, 5], 540, 845, 88));
const TRIANGLE = (() => { let p: Path2D | null = null; return () => { if (!p) { p = new Path2D(); p.moveTo(0, 0); p.lineTo(1, 0); p.lineTo(0.5, H); p.closePath(); } return p; }; })();
const line = (ctx: CanvasRenderingContext2D, pts: V2[], color: string, w: number) => { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };

const Center: React.FC<{ y: number; size: number; color?: string; s?: number; o?: number; children: React.ReactNode }> = ({ y, size, color = '#fff', s = 1, o = 1, children }) => (
  <div style={{ position: 'absolute', left: 40, width: 1000, top: y, textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.12, color, opacity: o, transform: `scale(${s})`, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => {
  const f = useCurrentFrame(); if (f < start) return null;
  return <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}><div style={{ background: 'rgba(12,14,44,0.85)', border: `5px solid ${color}`, color, borderRadius: 999, padding: '10px 44px', fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div></div>;
};

// ---------- hook: the game + the four chips ----------
const GAME = view([0.5, H / 2], 440, 775, 440);
const ROLLS = [{ n: 3, c: 1 }, { n: 6, c: 2 }, { n: 1, c: 0 }, { n: 5, c: 2 }, { n: 4, c: 1 }, { n: 2, c: 0 }, { n: 6, c: 2 }, { n: 3, c: 1 }];
const PATH: V2[] = ROLLS.reduce<V2[]>((ps, r) => [...ps, mid(ps[ps.length - 1], TRI[r.c])], [[0.47, 0.28]]);
const JUMP = 24;
/** `play` = frames of the game so far (0 = just the start dot, so the end scene loops into frame 0). */
const Board: React.FC<{ play: number; pulse?: (i: number) => number }> = ({ play, pulse = () => 1 }) => {
  const t = useT(), k = Math.min(ROLLS.length - 1, Math.floor(play / JUMP));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}><div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 48, fontWeight: 900 }}>{t.badge}</div></div>
      <Center y={374} size={82}>{t.q[0]}<br /><span style={{ color: AMBER }}>{t.q[1]}</span></Center>
      <Cv w={1080} h={1920} draw={(ctx) => line(ctx, TRI.map((p) => px(GAME, p)), '#c9d2ff', 7)} />
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {TRI.map((p, i) => { const [X, Y] = px(GAME, p); return <circle key={i} cx={X} cy={Y} r={play > 0 && ROLLS[k].c === i ? 26 : 18} fill={ABC[i]} />; })}
        {PATH.map((p, i) => {
          const q = i ? Math.min(1, (play - (i - 1) * JUMP - 8) / 12) : 1; if (q <= 0) return null;
          const a = px(GAME, i ? PATH[i - 1] : p), b = px(GAME, p), e = q * q * (3 - 2 * q);
          return <circle key={i} cx={a[0] + (b[0] - a[0]) * e} cy={a[1] + (b[1] - a[1]) * e - (i ? 40 * Math.sin(e * Math.PI) : 0)} r={14} fill={i ? ABC[ROLLS[i - 1].c] : '#fff'} />;
        })}
      </svg>
      <Die x={840} y={800} size={88} n={ROLLS[k].n} start={useCurrentFrame() - Math.max(0, play - k * JUMP)} dur={8} color={play > 0 ? ABC[ROLLS[k].c] : '#fff'} />
      {t.choices.map(([a, b], i) => (
        <div key={i} style={{ position: 'absolute', left: i % 2 ? 495 : 60, top: 995 + Math.floor(i / 2) * 166, width: 425, height: 156, boxSizing: 'border-box', borderRadius: 30, border: `5px solid ${COLORS[i]}`, background: 'rgba(12,14,44,0.85)', display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px', scale: String(pulse(i)) }}>
          <svg width={150} height={130} viewBox="-125 -108 250 216" style={{ flexShrink: 0 }}>{PICS[i].filter((_, j) => i > 0 || j % 2 === 0).map(([x, y], j) => <circle key={j} cx={i ? x : x * 0.8} cy={y} r={i === 3 ? 2.6 : 3.4} fill={COLORS[i]} />)}</svg>
          <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{a}<br />{b}</div>
        </div>
      ))}
    </>
  );
};
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return <AIPanel style={{ fontFamily: 'inherit' }}><Board play={f} pulse={(i) => 0.94 + 0.06 * pop(f, 4 * i)} /><Sfx at={0} src={SFX.whoosh} volume={0.2} />{range(6).map((i) => <Sfx key={i} at={i * JUMP + 18} src={SFX.click} volume={0.25} />)}</AIPanel>;
};
const Think: SceneComponent = () => {
  const f = useCurrentFrame();
  return <AIPanel style={{ fontFamily: 'inherit' }}><Board play={ROLLS.length * JUMP} pulse={(i) => 0.94 * choicePulse(f, i)} /><CommentBubble text={useT().guess} choices={4} y={700} /></AIPanel>;
};

// ---------- aha ----------
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), t = useT(), a = (i: number, q = 0) => at(scene, i, q);
  const n = Math.round(f < a(1) ? interpolate(f, [0, 18], [3, 50], clamp) : interpolate(f, [a(1), a(1) + 26], [50, 1000], clamp));
  const move = [a(2, 0.35), a(3, 0.04), a(3, 0.2)], tt = move.map((s) => ease(f, s, 30)), solid = a(2);
  const u = ease(f, a(4, 0.05), 30) + ease(f, a(4, 0.42), 22) + ease(f, a(4, 0.68), 18) + ease(f, a(4, 0.86), 14);
  const hole = TRI.map((p, i) => mid(p, TRI[(i + 1) % 3]));
  return (
    <AIPanel style={{ fontFamily: 'inherit' }}>
      <Cv w={1080} h={1920} glow={8} draw={(ctx) => {
        ctx.globalAlpha = 0.6; line(ctx, TRI.map((p) => px(BIG, p)), '#8fa8ff', 5); ctx.globalAlpha = 1;
        if (f < solid + 10) drawDots(ctx, DOTS, BIG, { n, size: interpolate(f, [a(1), a(1) + 26], [18, 9], clamp), alpha: 0.95 * (1 - ease(f, solid, 10)) });
        if (f >= solid && f < a(4, 0.05)) {
          ctx.globalAlpha = ease(f, solid, 10) * (f < move[0] ? 0.9 : 0.2 * (1 - ease(f, a(3, 0.45), 12))); fillPath(ctx, BIG, TRIANGLE(), '#dfe6ff');
          tt.forEach((q, i) => { if (q > 0) { ctx.globalAlpha = 0.93 * Math.min(1, q * 5); fillPath(ctx, partway(BIG, SIER[i], q), TRIANGLE(), ABC[i]); } });
          ctx.globalAlpha = 1;
          if (f >= a(3, 0.55)) { ctx.setLineDash([22, 16]); line(ctx, hole.map((p) => px(BIG, p)), PINK, 11); ctx.setLineDash([]); }
        }
        if (f >= a(4, 0.05)) { // rounds 1 -> 5: every copy splits into three, first letter keeps its colour
          const d = 1 + Math.floor(u), q = u % 1;
          ctx.globalAlpha = 1 - ease(q, 0.05, 0.25); if (ctx.globalAlpha > 0) copies(BIG, SIER, d, (w, k) => fillPath(ctx, w, TRIANGLE(), ABC[k]));
          if (q > 0) SIER.forEach((m, i) => { ctx.globalAlpha = 0.93 * Math.min(1, q * 4); copies(partway(BIG, m, q), SIER, d, (w) => fillPath(ctx, w, TRIANGLE(), ABC[i])); });
          ctx.globalAlpha = 1;
        }
      }} />
      {f < solid && <Center y={290} size={110} color={AMBER}>{t.dots(n)}</Center>}
      {f >= solid && f < a(4) && <Pill y={290} start={move[0]} color={GREEN}>{t.half}</Pill>}
      {f >= a(3, 0.6) && f < a(4) && <Center y={820} size={56} color={PINK} s={pop(f, a(3, 0.6))}>{t.none}</Center>}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} /><Sfx at={a(1)} src={SFX.whoosh} volume={0.2} />
      {move.map((s) => <Sfx key={s} at={s} src={SFX.whoosh} volume={0.24} />)}
      {[0.05, 0.42, 0.68, 0.86].map((q) => <Sfx key={q} at={a(4, q)} src={SFX.click} volume={0.28} />)}
      <Sfx at={scene.frames - 22} src={SFX.riser} volume={0.3} />
    </AIPanel>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), t = useT(), hit = at(scene, 0, 0.55), l1 = at(scene, 1), n = Math.round(interpolate(f, [0, hit], [1000, 10000], clamp));
  return (
    <AIPanel style={{ fontFamily: 'inherit' }}>
      <Cv w={1080} h={1920} glow={9} draw={(ctx) => drawDots(ctx, DOTS, BIG, { n, size: 4.2, alpha: 0.95 })} />
      <Center y={280} size={92} color={AMBER}>{t.dots(n)}</Center>
      {f < l1 && <Pill y={1200} start={hit} color={GREEN}>✓ {t.answer}</Pill>}
      {f >= l1 && <><Die x={170} y={500} size={80} n={5} start={l1} dur={18} color="#fff" /><Pill y={1200} start={at(scene, 1, 0.5)} color={GREEN}>{t.rule}</Pill></>}
      <Sequence from={at(scene, 0, 0.95)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={540} y={760} start={at(scene, 0, 0.9)} seed={21} />
      <Sfx at={l1} src={SFX.click} volume={0.3} />
    </AIPanel>
  );
};
const ID: View = [1, 0, 0, 1, 0, 0];
const Bonus: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame(), go = at(scene, 0, 0.12);
  return (
    <AIPanel style={{ fontFamily: 'inherit' }}>
      <Cv w={1080} h={1920} glow={9} draw={(ctx) => drawDots(ctx, fly(FLY_A, FLY_B, (f - go) / 50), ID, { size: 3, alpha: 0.8, color: four })} />
      <Pill y={265} start={at(scene, 0, 0.15)} color={AMBER}>{useT().fern}</Pill>
      <Sfx at={go} src={SFX.whoosh} volume={0.3} />
    </AIPanel>
  );
};
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return <AIPanel style={{ fontFamily: 'inherit' }}><Board play={0} pulse={(i) => 0.94 + 0.06 * (1 - ease(f, scene.frames - 10, 8)) * pop(f, 4 * i)} /><div style={{ opacity: fadeTo(f, scene.frames - 12, 0, 10) }}><CommentBubble text={useT().share} choices={0} y={700} /></div></AIPanel>;
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, think: Think, aha: Aha, reveal: Reveal, bonus: Bonus, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };
export const ChaosShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): question, half-grown dots (the pattern isn't readable yet), a die. No answer. */
export const ChaosCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <AbsoluteFill style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
    <AIPanel style={{ fontFamily: 'inherit' }}>
      <Center y={330} size={86}>{T[lang].q[0]}<br /><span style={{ color: AMBER }}>{T[lang].q[1]}</span></Center>
      <Cv w={1080} h={1920} glow={10} draw={(ctx) => { const v = view([0.5, H / 2], 540, 1000, 820); line(ctx, TRI.map((p) => px(v, p)), '#8fa8ff', 7); drawDots(ctx, DOTS, v, { n: 60, size: 22, alpha: 1 }); }} />
      <svg style={{ position: 'absolute', left: 410, top: 990, overflow: 'visible' }} width={260} height={260} viewBox="-130 -130 260 260"><g transform="rotate(12)"><DieArt n={5} /></g></svg>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1440, textAlign: 'center', fontSize: 72, fontWeight: 900, color: AI.glow }}>{T[lang].guess}</div>
    </AIPanel>
  </AbsoluteFill>
);
