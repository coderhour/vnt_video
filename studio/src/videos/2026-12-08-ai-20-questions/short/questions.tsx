// "The Math Inside AI" ep 11 short, "20 Questions" (1080x1920, ~37-43 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-08-ai-20-questions-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Data (../verify.py, ./short_check.py): 1,000,000 -> 20 halvings -> 1 (HALVES); "is it 7?" rules out 1 number (999,999 left);
// "more than 500,000?" splits 1..1,000,000 exactly in half; 2^10 = 1,024 >= 1,000 (ten questions handle a thousand numbers).
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { AI, AIPanel, Glow } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { Bubble, HALVES, QTree } from '../Composition';

export type Lang = 'en' | 'zh';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const GREEN = '#21c45d', VIOLET = '#7b61ff', BLUE = '#4d7dff', AMBER = '#ffb020';
const fmt = (n: number) => n.toLocaleString('en-US');

const T = {
  en: {
    badge: 'Math Inside AI', head: 'Your secret: 1 … 1,000,000', chips: ['20', '1,000', '500,000'], sub: 'questions', guess: 'Comment your guess!',
    seven: 'Is it 7?', more: 'More than 500,000?', halves: '500,000', left: (n: string) => `${n} left`, yours: 'yours!', yes: 'YES', no: 'NO',
    tree: 'decision tree', ten: '10', thousand: '1,000 numbers', cta: 'Practice more at vantee.ai', cover: ['1 in a', 'MILLION?'],
    gone: 0.8, tk: [0.12, 0.38, 0.52], buzz: 0.3, justTen: 0.52, treeAt: 0.68,
  },
  zh: {
    badge: 'AI里的数学', head: '你的秘密数：1 … 100万', chips: ['20', '1000', '50万'], sub: '个问题', guess: '评论你的猜测！',
    seven: '是7吗？', more: '比50万大吗？', halves: '50万', left: (n: string) => `还剩${n}个`, yours: '就是它！', yes: '是', no: '不是',
    tree: '决策树', ten: '10', thousand: '1000个数', cta: '练习更多题，就在 vantee.ai', cover: ['100万里', '找出1个？'],
    gone: 0.85, tk: [0.12, 0.42, 0.62], buzz: 0.25, justTen: 0.5, treeAt: 0.8,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- geometry ----------
const WIN = { x: 60, y: 440, w: 960 };
const SLOT = [60, 355, 650];
const CHIP_Y = 1060;
const TREE = { x: 80, y: 560, w: 830, h: 440 };
const COLS = 38, ROWS = 9, PITCH = 20, PX0 = 160, PY0 = 890;
const NT = COLS * ROWS;
const keep = (n: number) => Math.max(1, Math.round((NT * n) / 1_000_000));
const tileXY = (i: number): [number, number] => [PX0 + Math.floor(i / ROWS) * PITCH + 8, PY0 + (i % ROWS) * PITCH + 8];

// ---------- pieces ----------
const Chip: React.FC<{ x: number; i: number; s?: number; state?: 'plain' | 'win' | 'struck' | 'ten'; o?: number; y?: number }> = ({ x, i, s = 1, state = 'plain', o = 1, y = CHIP_Y }) => {
  const t = useT();
  const num = state === 'ten' ? t.ten : t.chips[i];
  const rim = state === 'win' || state === 'ten' ? GREEN : [BLUE, VIOLET, AMBER][i];
  const fs = num.length >= 7 ? 62 : num.length >= 5 ? 76 : 84;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 220, boxSizing: 'border-box', borderRadius: 36, background: state === 'win' || state === 'ten' ? '#e6fbef' : '#fff', border: `8px solid ${rim}`, boxShadow: `0 10px 30px ${rim}44`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o * (state === 'struck' ? 0.6 : 1), transform: `scale(${s})` }}>
      <div style={{ fontSize: fs, fontWeight: 900, color: C.ink, lineHeight: 1.05 }}>{num}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>{t.sub}</div>
      {state === 'struck' && <div style={{ position: 'absolute', left: 14, right: 14, top: 96, height: 12, borderRadius: 6, background: C.ink, transform: 'rotate(-14deg)' }} />}
      {state === 'win' && <div style={{ position: 'absolute', right: -16, top: -22, width: 66, height: 66, borderRadius: 33, background: GREEN, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>}
    </div>
  );
};

const Series: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: '#fff', color: C.ink, border: `6px solid ${C.primary}`, borderRadius: 999, padding: '0 34px', fontSize: 44, fontWeight: 900, lineHeight: '68px', whiteSpace: 'nowrap' }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 352, textAlign: 'center', fontSize: 66, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{useT().head}</div>
);
const WinBg: React.FC<{ bottom?: number }> = ({ bottom = 1020 }) => (
  <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: bottom - WIN.y, borderRadius: 44, background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 16px 44px rgba(20,20,70,0.35)' }} />
);
const Secret: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: 'absolute', left: 90, top: 466, width: 170, height: 84, borderRadius: 28, boxSizing: 'border-box', background: 'rgba(24,34,100,0.95)', border: `5px solid ${AI.amber}`, boxShadow: `0 0 ${24 + 10 * Math.sin(f / 4)}px ${AI.amber}aa`, color: AI.amber, fontSize: 64, fontWeight: 900, lineHeight: '72px', textAlign: 'center', transform: `scale(${1 + 0.04 * Math.sin(f / 4)})` }}>?</div>
);
const Tree: React.FC<{ p: number; k?: number; hl?: number }> = ({ p, k = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: '135px 780px' }}>
    <QTree x={TREE.x} y={TREE.y} w={TREE.w} h={TREE.h} levels={20} progress={p} explicit={5} W={1080} H={1920} />
  </div>
);
/** the dark window with the hook's picture (frame 0 = last frame): tree, secret card, three chips */
const HookLayout: React.FC<{ f: number; p: number; k?: number; chipS?: (i: number) => number; pulse?: boolean; chipO?: number }> = ({ f, p, k = 1, chipS = () => 1, pulse, chipO = 1 }) => (
  <>
    <Series />
    <Headline />
    <WinBg />
    <Secret f={f} />
    <Tree p={p} k={k} />
    {[0, 1, 2].map((i) => <Chip key={i} i={i} x={SLOT[i]} s={chipS(i) * (pulse ? choicePulse(f, i) : 1)} o={chipO} />)}
  </>
);

// ---------- hook ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const p = 4 + 3 * ease(f, 0, 24);
  return (
    <>
      <HookLayout f={f} p={p} k={1 + 0.05 * Math.min(1, f / 30)} chipS={(i) => 0.92 + 0.08 * pop(f, i * 4)} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[8, 16, 24].map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.2} />)}
    </>
  );
};

// ---------- guess ----------
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bub = at(scene, 0, 0.45);
  return (
    <>
      <HookLayout f={f} p={7} k={1.05} pulse={f < bub} chipO={1 - 0.6 * ease(f, bub, 8)} />
      <Sequence from={bub} layout="none"><CommentBubble text={useT().guess} choices={3} y={1090} /></Sequence>
    </>
  );
};

// ---------- aha ----------
const Pile: React.FC<{ f: number; tickF: number[]; reset: number; yoursAt: number; o?: number }> = ({ f, tickF, reset, yoursAt }) => {
  const t = useT();
  const stepOf = (i: number) => { for (let s = 1; s <= 20; s++) if (tickF[s] <= 1e8 && i < NT - keep(HALVES[s])) return s; return 21; };
  const [lx, ly] = tileXY(NT - 1);
  const m = ease(f, yoursAt, 14);
  const cx = lx + (540 - lx) * m, cy = ly + (985 - ly) * m, w = 16 + (300 - 16) * m, h = 16 + (116 - 16) * m;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(NT - 1).map((i) => {
          const s = stepOf(i);
          const d = s <= 20 ? ease(f, tickF[s], 8) : 0;
          const [x, y] = tileXY(i);
          return <rect key={i} x={x - 8} y={y - 8 + 14 * d} width={16} height={16} rx={4} fill={AI.glow} opacity={(0.55 + 0.45 * ease(f, reset, 6)) * (1 - 0.88 * d)} />;
        })}
      </svg>
      {f >= yoursAt - 2 && <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 14 + 14 * m, background: AI.glow, boxShadow: `0 0 ${20 + 30 * m}px ${AI.glow}`, color: AI.bg0, fontSize: 62, fontWeight: 900, lineHeight: `${h}px`, textAlign: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{m > 0.7 ? t.yours : ''}</div>}
    </>
  );
};

const Dots: React.FC<{ f: number; tickF: number[]; n: number; y: number; glow?: number }> = ({ f, tickF, n, y, glow = 0 }) => (
  <>
    {range(n).map((i) => (
      <div key={i} style={{ position: 'absolute', left: 180 + i * 36 - 13, top: y - 13, width: 26, height: 26, borderRadius: 13, background: AI.amber, boxShadow: `0 0 ${10 + 16 * glow}px ${AI.amber}`, transform: `scale(${tickF[i + 1] !== undefined ? pop(f, tickF[i + 1]) : 1})` }} />
    ))}
  </>
);

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const bottom = 1020 + 280 * ease(f, 0, 14);
  const sevenT = at(scene, 0, 0.3), noT = at(scene, 0, 0.55), cntT = at(scene, 0, 0.7);
  const halvesT = at(scene, 1, 0.22);
  // tick frames per step 1..20 (step s shows HALVES[s])
  const c = at(scene, 2, t.tk[2]);
  const sp = Math.max(2, Math.min(4, Math.floor((at(scene, 2, 0.97) - c) / 16)));
  const tickF: number[] = [0, at(scene, 1, t.gone), at(scene, 2, t.tk[0]), at(scene, 2, t.tk[1])];
  for (let s = 4; s <= 20; s++) tickF[s] = c + (s - 4) * sp;
  let step = 0;
  for (let s = 1; s <= 20; s++) if (f >= tickF[s]) step = s;
  const n = HALVES[step];
  const lastTick = step > 0 ? tickF[step] : L1;
  const bump = f >= L1 ? 1 + 0.1 * (1 - ease(f, lastTick, 8)) : 1;
  return (
    <>
      <Series />
      <Headline />
      <WinBg bottom={bottom} />
      <div style={{ opacity: 1 - ease(f, 0, 6), position: 'absolute', inset: 0 }}>
        {[0, 1, 2].map((i) => <Chip key={i} i={i} x={SLOT[i]} />)}
      </div>
      <QTree x={80} y={458} w={230} h={90} levels={20} progress={4} bubble={0.55} r={6} W={1080} H={1920} />
      <Bubble x={540} y={585} start={at(scene, 0, 0.02)} end={L1} size={64}>{t.seven}</Bubble>
      <Bubble x={540} y={585} start={L1 + 2} end={L2 - 4} size={64}>{t.more}</Bubble>
      {/* L0: the "7" tile greys out */}
      {f >= sevenT && f < L1 && (
        <>
          <div style={{ position: 'absolute', left: 420, top: 745, width: 120, height: 120, borderRadius: 24, background: f >= noT ? '#6b6f85' : AI.glow, color: f >= noT ? '#c9cbe0' : AI.bg0, fontSize: 90, fontWeight: 900, lineHeight: '120px', textAlign: 'center', transform: `scale(${pop(f, sevenT)})`, boxShadow: f >= noT ? 'none' : `0 0 28px ${AI.glow}` }}>7</div>
          {f >= noT && <div style={{ position: 'absolute', left: 580, top: 765, transform: `scale(${pop(f, noT)})`, transformOrigin: '0 50%', background: VIOLET, color: '#fff', borderRadius: 999, padding: '2px 34px', fontSize: 58, fontWeight: 900, lineHeight: '78px', whiteSpace: 'nowrap', boxShadow: `0 0 22px ${VIOLET}aa` }}>{t.no}</div>}
        </>
      )}
      {/* L1: the halves */}
      {f >= halvesT && f < L2 && (
        <>
          {[0, 1].map((k) => (
            <React.Fragment key={k}>
              <div style={{ position: 'absolute', left: k ? 560 : 160, width: 360, top: 805, height: 8, borderRadius: 4, background: k && f >= tickF[1] ? AI.glow : 'rgba(190,205,255,0.6)', opacity: ease(f, halvesT, 8) }} />
              <div style={{ position: 'absolute', left: k ? 560 : 160, width: 360, top: 742, textAlign: 'center', fontSize: 54, fontWeight: 900, color: k && f >= tickF[1] ? AI.glow : '#fff', opacity: ease(f, halvesT, 8) * (k === 0 && f >= tickF[1] ? 0.4 : 1), whiteSpace: 'nowrap' }}>{t.halves}</div>
            </React.Fragment>
          ))}
          {f >= tickF[1] - 2 && f < tickF[2] && <div style={{ position: 'absolute', left: 540, top: 765, transform: `translateX(-50%) scale(${pop(f, tickF[1] - 2)})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 46, fontWeight: 900, lineHeight: '60px', whiteSpace: 'nowrap', zIndex: 2 }}>{t.yes}</div>}
        </>
      )}
      <Pile f={f} tickF={tickF} reset={L1} yoursAt={tickF[20]} />
      {/* the counter */}
      {f < L1 && f >= cntT && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1105, textAlign: 'center', fontSize: 86, fontWeight: 900, color: '#c9d2ff', whiteSpace: 'nowrap', transform: `scale(${pop(f, cntT)})` }}>
          {t.left(fmt(999999))} <span style={{ fontSize: 56, color: '#8a91c0' }}>(−1)</span>
        </div>
      )}
      {f >= L1 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1080, textAlign: 'center', fontSize: 130, fontWeight: 900, lineHeight: 1.05, whiteSpace: 'nowrap', color: step === 0 ? '#fff' : AI.amber, textShadow: step === 0 ? 'none' : `0 0 36px ${AI.amber}88`, transform: `scale(${bump})` }}>{fmt(n)}</div>
      )}
      <Dots f={f} tickF={tickF} n={step} y={1262} />
      {/* sfx */}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      <Sfx at={sevenT} src={SFX.click} volume={0.25} />
      <Sfx at={noT} src={SFX.click} volume={0.25} />
      <Sfx at={L1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tickF[1]} src={SFX.whoosh} volume={0.25} />
      <Sfx at={tickF[2]} src={SFX.click} volume={0.28} />
      <Sfx at={tickF[3]} src={SFX.click} volume={0.28} />
      {range(17).filter((j) => j % 2 === 0).map((j) => <Sfx key={j} at={tickF[4 + j]} src={SFX.click} volume={0.22} />)}
      <Sfx at={Math.max(0, tickF[20] - 31)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const win = at(scene, 0, 0.04);
  const chime = at(scene, 0, 0.95);
  const bottom = 1300 - 280 * ease(f, 0, 12);
  const m = ease(f, 0, 12); // aha layout -> reveal layout
  const l0 = 1 - ease(f, L1 - 4, 8); // L0 window contents
  const buzz = at(scene, 1, t.buzz), ten = at(scene, 1, t.justTen);
  const slide = ease(f, L1, 12);
  const treeP = 3 * ease(f, L2, 22);
  const treeLab = at(scene, 2, t.treeAt);
  const mid = (a: number, b: number) => (a + b) / 2;
  const x0 = TREE.x + 55, dx = (420 - 55 - 12) / 3 * 0 + (820 - 55 - 12) / 3;
  const ty = (k: number) => 560 + k * 420;
  void mid; void ty; void dx; void x0;
  const chipX0 = f < L1 ? 405 + (SLOT[0] - 405) * 0 : 405 + (SLOT[0] - 405) * slide;
  const dots = 20;
  const dotsY = 1262 + (790 - 1262) * m;
  return (
    <>
      <Series />
      <Headline />
      <WinBg bottom={bottom} />
      <QTree x={80} y={458} w={230} h={90} levels={20} progress={4} bubble={0.55} r={6} W={1080} H={1920} />
      {/* L0: the last tile and the 20 answers */}
      <div style={{ opacity: l0 }}>
        <div style={{ position: 'absolute', left: 390, top: 985 + (660 - 985) * m - 58, width: 300, height: 116, borderRadius: 28, background: AI.glow, boxShadow: `0 0 50px ${AI.glow}`, color: AI.bg0, fontSize: 62, fontWeight: 900, lineHeight: '116px', textAlign: 'center', whiteSpace: 'nowrap' }}>{t.yours}</div>
        {range(dots).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 180 + i * 36 - 13, top: dotsY - 13, width: 26, height: 26, borderRadius: 13, background: AI.amber, boxShadow: `0 0 ${10 + 16 * (f >= win ? ease(f, win, 10) : 0)}px ${AI.amber}` }} />
        ))}
        {f >= win && <div style={{ position: 'absolute', left: 0, width: 1080, top: 840, textAlign: 'center', fontSize: 100, fontWeight: 900, color: AI.amber, textShadow: `0 0 36px ${AI.amber}aa`, transform: `scale(${pop(f, win)})` }}>20 / 20</div>}
      </div>
      {/* L1: ten questions handle a thousand numbers */}
      {f >= L1 && f < L2 && (
        <div style={{ opacity: ease(f, L1 + 4, 8) * (1 - ease(f, L2 - 6, 6)) }}>
          <div style={{ position: 'absolute', left: 60, width: 960, top: 560, textAlign: 'center', fontSize: 64, fontWeight: 900, color: '#c9d2ff' }}>{t.thousand}</div>
          {f >= ten && (
            <div style={{ position: 'absolute', left: 60, width: 960, top: 690, textAlign: 'center', color: '#fff', transform: `scale(${pop(f, ten)})` }}>
              <Tex tex="2^{10} = 1{,}024 \ge 1{,}000" size={88} color="#fff" />
            </div>
          )}
        </div>
      )}
      {/* L2: the decision tree */}
      {f >= L2 && (
        <div style={{ opacity: ease(f, L2, 8) }}>
          <QTree x={TREE.x} y={TREE.y} w={820} h={420} levels={3} progress={treeP} r={14} W={1080} H={1920} />
          {f >= L2 + 14 && [[260, 645, true], [260, 810, false]].map(([x, y, yes], k) => (
            <div key={k} style={{ position: 'absolute', left: x as number, top: (y as number) - 30, transform: `translateX(-50%) scale(${pop(f, L2 + 14 + k * 4)})`, background: yes ? GREEN : VIOLET, color: '#fff', borderRadius: 999, padding: '0 20px', fontSize: 40, fontWeight: 900, lineHeight: '54px', whiteSpace: 'nowrap' }}>{yes ? t.yes : t.no}</div>
          ))}
          {f >= treeLab && <div style={{ position: 'absolute', left: 0, width: 1080, top: 470, textAlign: 'center', fontSize: 66, fontWeight: 900, transform: `scale(${pop(f, treeLab)})` }}><Glow>{t.tree}</Glow></div>}
        </div>
      )}
      {/* chips */}
      {f >= win && <Chip i={0} x={chipX0} s={pop(f, win)} state="win" />}
      {f >= L1 && <Chip i={1} x={SLOT[1] + 500 * (1 - slide)} state={f >= buzz ? 'struck' : 'plain'} o={ease(f, L1, 8)} />}
      {f >= ten && <Chip i={2} x={SLOT[2]} s={pop(f, ten)} state="ten" />}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={Math.max(0, win - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={win} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={1100} start={chime} seed={11} />
      <Sfx at={L1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={buzz} src={SFX.buzz} volume={0.15} />
      <Sfx at={ten} src={SFX.click} volume={0.3} />
      <Sfx at={L2} src={SFX.whoosh} volume={0.2} />
      <Sfx at={treeLab} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- end: back to the hook layout ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <HookLayout f={0} p={4} />
      <div style={{ opacity: fadeTo(f, scene.frames - 34, 0, 12) }}>
        <CtaPill start={at(scene, 0)} y={1100} text={useT().cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const QuestionsShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): "1 in a MILLION?" over the question tree turned top -> bottom, one green path into the dense band. No answer. */
export const QuestionsCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  return (
    <AbsoluteFill>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 260, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center', fontSize: 128, fontWeight: 900, lineHeight: 1.05, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]}<br /><Glow>{t.cover[1]}</Glow>
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 800, height: 1000, transform: 'translate(990px, 750px) rotate(90deg)', transformOrigin: '0 0' }}>
          <QTree x={0} y={0} w={680} h={900} levels={20} highlight={[1, 0, 1, 1, 0]} hl={1} bubble={0.01} r={12} W={800} H={1000} />
        </div>
        <div style={{ position: 'absolute', left: 540 - 80, top: 750 - 56, width: 160, height: 112, borderRadius: 38, background: '#fff', boxShadow: '0 4px 14px rgba(0,0,0,0.5)', color: VIOLET, fontSize: 96, fontWeight: 900, lineHeight: '112px', textAlign: 'center' }}>?</div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1450, textAlign: 'center', fontSize: 96, fontWeight: 900, color: AI.amber, textShadow: `0 0 30px ${AI.amber}aa`, fontFamily: NUNITO }}>1,048,576</div>
      </AIPanel>
    </AbsoluteFill>
  );
};
