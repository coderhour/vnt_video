// "The Math Inside AI" ep 9 short, "How many numbers turn a kitten into an outline?" (1080x1920), shared by the EN short (./Short.tsx)
// and the zh cut (../../2026-12-08-ai-edges-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Data (verify.py): the 3x3 filter = -1 left column, 0 middle, 1 right column (nine numbers, used twice: turned on its side it is the top/bottom filter);
// heart patch rows 4-6, cols 0-2 (output (5,1)) = 2; the all-ones patch rows 2-4, cols 2-4 (output (3,3)) = 0;
// 64,516 stops x 9 x 2 filters = 1,161,288 > 1,000,000 multiplications.
import React from 'react';
import { Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range, mulberry32 } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { Cells, LRF, ProdPanel, SplitPic, TBF, Tile, X, heartSpec, patch } from '../Composition';

export type Lang = 'en' | 'zh';
const SLUG0 = '2026-12-08-ai-edges';
const CAT = staticFile(`${SLUG0}/cat.jpg`);
const EDGES = staticFile(`${SLUG0}/edges.png`);
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const AMB = AI.amber;
const VIOLET = '#9a86ff';
const BLUE = '#6aa2ff';
const ERR = '#ef4343';

const T = {
  en: {
    badge: 'Math Inside AI', head: 'Kitten in, outline out', counts: ['9', '1,000', '1,000,000'], guess: 'Comment your guess!', white: '1 = white', black: '0 = black',
    d2b: 'dark → bright', no0: 'no change → 0', pill: '> 1,000,000 multiplications', cta: 'Practice more at vantee.ai', cover: ['It Sees', 'LINES'],
  },
  zh: {
    badge: 'AI里的数学', head: '小猫进去，轮廓出来', counts: ['9个数', '1000个', '100万个'], guess: '评论你的猜测！', white: '1 = 白', black: '0 = 黑',
    d2b: '从暗到亮', no0: '没有变化 → 0', pill: '超过100万次乘法', cta: '练习更多题，就在 vantee.ai', cover: ['它只看', '线条'],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useT = () => T[React.useContext(LangCtx)];

// ---------- frame pieces ----------
const Bg: React.FC = () => <AIPanel style={{ fontFamily: undefined }} />;
const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 340, textAlign: 'center', fontSize: 74, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>{useT().head}</div>
);
/** the dark AI window; h animates (aha grows it) */
const Win: React.FC<{ h?: number; children?: React.ReactNode }> = ({ h = 590, children }) => (
  <div style={{ position: 'absolute', left: 60, top: 450, width: 960, height: h, borderRadius: 40, background: 'rgba(5,8,34,0.78)', border: '3px solid rgba(125,249,198,0.35)', boxShadow: `0 0 40px ${AI.glow}22`, overflow: 'hidden' }}>{children}</div>
);

// ---------- guess chips (grids of growing size) ----------
const RIM = [BLUE, VIOLET, AMB];
const Icon: React.FC<{ n: number; seed: number }> = ({ n, seed }) => {
  const cells = React.useMemo(() => {
    const r = mulberry32(seed);
    return range(n * n).map(() => Math.round(r() * 100));
  }, [n, seed]);
  const S = 120, c = S / n;
  return (
    <svg width={S} height={S} style={{ borderRadius: 8, background: '#06102b' }}>
      {cells.map((v, i) => <rect key={i} x={(i % n) * c + (n < 6 ? 3 : 0.3)} y={Math.floor(i / n) * c + (n < 6 ? 3 : 0.3)} width={c - (n < 6 ? 6 : 0.6)} height={c - (n < 6 ? 6 : 0.6)} rx={n < 6 ? 5 : 0} fill={`rgb(${40 + v * 1.4},${50 + v * 1.7},${110 + v * 1.4})`} />)}
    </svg>
  );
};
const CHIP_X = [60, 355, 650];
const GChip: React.FC<{ i: number; s?: number; o?: number; badge?: 'ok' | 'part' | null; badgeAt?: number }> = ({ i, s = 1, o = 1, badge, badgeAt = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const lab = t.counts[i];
  return (
    <div style={{ position: 'absolute', left: CHIP_X[i], top: 1070, width: 270, height: 230, boxSizing: 'border-box', borderRadius: 32, background: 'rgba(24,34,100,0.94)', border: `6px solid ${RIM[i]}`, boxShadow: `0 0 26px ${RIM[i]}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, transform: `scale(${s})`, opacity: o }}>
      <Icon n={[3, 12, 40][i]} seed={i + 5} />
      <div style={{ fontSize: lab.length > 6 ? 46 : 62, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', lineHeight: 1.05 }}>{lab}</div>
      {badge && f >= badgeAt && (
        <div style={{ position: 'absolute', right: -16, top: -20, width: 62, height: 62, borderRadius: 31, background: badge === 'ok' ? AI.glow : AMB, color: '#06102b', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, badgeAt)})` }}>{badge === 'ok' ? '✓' : '×'}</div>
      )}
    </div>
  );
};

// ---------- hook layout (also the end) ----------
const PIC = 560;
const HookPic: React.FC<{ seam: number }> = ({ seam }) => (
  <div style={{ position: 'absolute', left: 540 - PIC / 2, top: 745 - PIC / 2 }}><SplitPic size={PIC} seam={seam} /></div>
);

const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const seam = 0.5 + 0.08 * Math.sin(Math.min(1, f / 90) * Math.PI);
  return (
    <>
      <Bg /><Chip /><Headline />
      <Win />
      <PushIn frames={30} origin="540px 745px"><HookPic seam={seam} /></PushIn>
      {[0, 1, 2].map((i) => <GChip key={i} i={i} s={0.92 + 0.08 * pop(f, i * 4)} />)}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={i * 4} src={SFX.click} volume={0.22} />)}
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Bg /><Chip /><Headline />
      <Win />
      <HookPic seam={0.5} />
      {[0, 1, 2].map((i) => <GChip key={i} i={i} s={choicePulse(f, i)} />)}
      <Sequence from={at(scene, 0, 0.5)} layout="none"><CommentBubble text={useT().guess} choices={3} y={990} /></Sequence>
    </>
  );
};

// ---------- aha ----------
const HEX = 80, HEY = 540, HCELL = 70; // the heart grid in the aha window
const hx = (c: number) => HEX + c * HCELL, hy = (r: number) => HEY + r * HCELL;
const tilePos = (r0: number, c0: number): [number, number] => [hx(c0), hy(r0)];
const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const A = (l: number, x = 0) => at(scene, l, x);
  const L1 = A(1), L2 = A(2), L3 = A(3);
  const winH = 590 + 260 * ease(f, 0, 14);
  const chipsO = 1 - ease(f, 0, 8);
  // L0: tile built big in the centre
  const colAt = [A(0, 0.32), A(0, 0.55), A(0, 0.78)];
  const bigTile = f < L1 - 2 ? 1 : 0;
  const picT = ease(f, 0, 14);
  const heartO = ease(f, L1, 12) * (1 - ease(f, L3, 12));
  // L1: tile drops onto the step-1 patch
  const drop = ease(f, A(1, 0.12), 16);
  const [t1x, t1y] = tilePos(4, 0);
  const bigX = 345, bigY = 760;
  // L2 hop path to the all-ones patch (rows 2-4, cols 2-4), snapping on whole cells
  const hops = [A(2, 0.5), A(2, 0.57), A(2, 0.64), A(2, 0.71)];
  const path: [number, number][] = [[4, 0], [4, 1], [3, 1], [3, 2], [2, 2]];
  const stepIdx = hops.filter((h) => f >= h).length;
  const [pr, pc] = path[Math.min(stepIdx, 4)];
  const inFirst = f < L2 + 1 ? 0 : 1;
  const tileHeart = f >= L1 && f < L3 - 4;
  const [tx, ty] = tilePos(pr, pc);
  const curTile: [number, number] = f < L2 ? [bigX + (t1x - bigX) * drop, bigY + (t1y - bigY) * drop] : [tx, ty];
  const tileCell = f < A(1, 0.12) ? 130 : 130 + (HCELL - 130) * drop;
  const tileOver = f >= A(1, 0.12) + 14;
  const p1on = pr === 4 && pc === 0;
  const dim = (r: number, c: number) => {
    if (f < A(1, 0.12)) return 1;
    const inP = r >= pr && r < pr + 3 && c >= pc && c < pc + 3;
    return inP ? 1 : 0.3;
  };
  void inFirst; void p1on;
  const showTwo = f >= A(2, 0.22) && f < A(2, 0.52);
  const showZero = f >= A(2, 0.86);
  // L3: the sweep over the kitten
  const sweepP = Math.min(1, Math.max(0, (f - A(3, 0.05)) / Math.max(1, A(3, 0.85) - A(3, 0.05))));
  const BOXX = 160, BOXY = 520, BOXS = 760, TC = 40, TS = TC * 3, NR = 14;
  const rowF = sweepP * NR, row = Math.min(NR - 1, Math.floor(rowF)), colF = rowF - row;
  const stepY = (BOXS - TS) / (NR - 1);
  const swX = BOXX + colF * (BOXS - TS), swY = BOXY + row * stepY;
  const sweeping = f >= L3 && sweepP < 1;
  const full = ease(f, A(3, 0.85), 10);
  const sweepIn = ease(f, L3, 12);
  const doneH = sweepP >= 1 ? BOXS : row * stepY;
  const curW = Math.min(BOXS, colF * (BOXS - TS) + TS / 2 + 10);
  return (
    <>
      <Bg /><Chip /><Headline />
      <Win h={winH} />
      {f < L1 + 6 && <div style={{ position: 'absolute', left: 260 + (90 - 260) * picT, top: 465 + (480 - 465) * picT, opacity: 1 - ease(f, L1 - 2, 8), transform: `scale(${1 - 0.64 * picT})`, transformOrigin: '0 0' }}><SplitPic size={PIC} tile={0} /></div>}
      {chipsO > 0.01 && [0, 1, 2].map((i) => <GChip key={i} i={i} o={chipsO} s={1 - 0.1 * (1 - chipsO)} />)}
      {/* L0: the big tile */}
      {bigTile > 0 && f < L1 + 14 && <Tile x={bigX} y={bigY} cell={130} colAt={colAt} op={f < A(1, 0.12) ? 1 : 0} />}
      {/* L1+: heart */}
      {heartO > 0.01 && (
        <div style={{ opacity: heartO }}>
          <Cells x={HEX} y={HEY} cell={HCELL} fn={(r, c) => ({ ...heartSpec(X[r][c], 1, 40), dy: 14, op: dim(r, c) })} />
          <div style={{ position: 'absolute', left: 80, top: 462, display: 'flex', gap: 24 }}>
            <div style={{ background: 'rgba(236,241,255,0.9)', color: '#0b1030', borderRadius: 999, padding: '0 24px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.white}</div>
            <div style={{ background: '#070a22', border: '3px solid rgba(150,170,255,0.6)', color: '#fff', borderRadius: 999, padding: '0 24px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.black}</div>
          </div>
        </div>
      )}
      {tileHeart && f >= A(1, 0.12) && <Tile x={curTile[0]} y={curTile[1]} cell={tileCell} over={tileOver} />}
      {/* products */}
      <ProdPanel x={700} y={860} cell={90} P={patch(5, 1)} colAt={[A(1, 0.55), A(1, 0.6), A(1, 0.65)]} dimMid={A(1, 0.82)} start={A(1, 0.4)} end={A(2, 0.5)} />
      <ProdPanel x={700} y={860} cell={90} P={patch(3, 3)} colAt={[A(2, 0.66), A(2, 0.72), A(2, 0.78)]} start={A(2, 0.62)} end={L3 - 2} />
      {showTwo && <div style={{ position: 'absolute', left: 700, top: 1138, width: 270, textAlign: 'center', fontSize: 120, fontWeight: 900, color: AI.glow, textShadow: `0 0 30px ${AI.glow}`, transform: `scale(${pop(f, A(2, 0.22))})` }}>= 2</div>}
      {showZero && f < L3 - 2 && <div style={{ position: 'absolute', left: 700, top: 1138, width: 270, textAlign: 'center', fontSize: 120, fontWeight: 900, color: 'rgba(235,240,255,0.8)', transform: `scale(${pop(f, A(2, 0.86))})` }}>= 0</div>}
      {f >= A(2, 0.24) && f < A(2, 0.52) && <div style={{ position: 'absolute', left: 80, top: 1120, fontSize: 50, fontWeight: 900, color: AI.glow, whiteSpace: 'nowrap', transform: `scale(${pop(f, A(2, 0.24))})`, transformOrigin: '0 50%' }}>{t.d2b}</div>}
      {f >= A(2, 0.72) && f < L3 - 2 && <div style={{ position: 'absolute', left: 80, top: 1120, fontSize: 50, fontWeight: 900, color: 'rgba(235,240,255,0.85)', whiteSpace: 'nowrap', transform: `scale(${pop(f, A(2, 0.72))})`, transformOrigin: '0 50%' }}>{t.no0}</div>}
      {/* L3: sweep */}
      {sweepIn > 0.01 && (
        <div style={{ position: 'absolute', left: BOXX, top: BOXY, width: BOXS, height: BOXS, opacity: sweepIn, borderRadius: 24, overflow: 'hidden', background: '#000', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
          <Img src={CAT} style={{ position: 'absolute', left: 0, top: 0, width: BOXS, height: BOXS }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: BOXS, height: doneH, overflow: 'hidden', background: '#000' }}>
            <Img src={EDGES} style={{ position: 'absolute', left: 0, top: 0, width: BOXS, height: BOXS, filter: `drop-shadow(0 0 ${6 + 10 * full}px ${AI.glow})` }} />
          </div>
          {sweeping && (
            <div style={{ position: 'absolute', left: 0, top: row * stepY, width: curW, height: TS, overflow: 'hidden', background: '#000' }}>
              <Img src={EDGES} style={{ position: 'absolute', left: 0, top: -row * stepY, width: BOXS, height: BOXS }} />
            </div>
          )}
        </div>
      )}
      {sweeping && <Tile x={swX} y={swY} cell={TC} fs={0} />}
      <Sfx at={0} src={SFX.whoosh} volume={0.22} />
      {colAt.map((s, k) => <Sfx key={k} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={L1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={A(1, 0.12)} src={SFX.click} volume={0.25} />
      <Sfx at={A(1, 0.55)} src={SFX.click} volume={0.25} />
      <Sfx at={A(2, 0.22)} src={SFX.click} volume={0.3} />
      <Sfx at={hops[0]} src={SFX.click} volume={0.2} />
      <Sfx at={A(2, 0.86)} src={SFX.click} volume={0.3} />
      <Sfx at={L3} src={SFX.whoosh} volume={0.25} />
      {range(5).map((k) => <Sfx key={k} at={A(3, 0.12 + 0.15 * k)} src={SFX.click} volume={0.22} />)}
      <Sfx at={Math.max(0, scene.frames - 17)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lang = React.useContext(LangCtx);
  const t = useT();
  const A = (l: number, x = 0) => at(scene, l, x);
  const win = A(0, lang === 'en' ? 0.05 : 0.1);
  const chime = A(0, lang === 'en' ? 0.42 : 0.5);
  const twiceAt = A(0, 0.55), sideAt = A(0, 0.78);
  const winH = 590 + 260 * (1 - ease(f, 0, 12));
  const l1 = A(1), million = A(1, 0.55);
  const rot = 90 * ease(f, sideAt, 16);
  const tile2 = f >= sideAt;
  return (
    <>
      <Bg /><Chip /><Headline />
      <Win h={winH}>
        <div style={{ position: 'absolute', left: 300, top: 70, width: 360, height: 360, borderRadius: 24, overflow: 'hidden', background: '#000', boxShadow: `0 0 50px ${AI.glow}55` }}>
          <Img src={EDGES} style={{ width: 360, height: 360, filter: `drop-shadow(0 0 10px ${AI.glow})` }} />
        </div>
      </Win>
      {f >= twiceAt && <Tile x={95} y={720 - 175 + 0} cell={65} F={LRF} op={ease(f, twiceAt, 8)} />}
      {tile2 && rot < 90 && <Tile x={790} y={545} cell={65} F={LRF} rot={rot} />}
      {tile2 && rot >= 90 && <Tile x={790} y={545} cell={65} F={TBF} />}
      {f >= l1 && (
        <div style={{ position: 'absolute', left: 60, width: 960, top: 940, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, million)})`, opacity: ease(f, million, 6) }}>
          <div style={{ background: 'rgba(24,34,100,0.97)', border: `5px solid ${AMB}`, borderRadius: 999, padding: '4px 36px', fontSize: 52, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', boxShadow: `0 0 30px ${AMB}77` }}>{t.pill}</div>
        </div>
      )}
      {[0, 1, 2].map((i) => {
        const o = ease(f, 0, 8);
        if (i === 0) return <GChip key={i} i={0} o={o} s={1 + 0.15 * pop(f, win) * (1 - ease(f, win + 10, 10) * 0.6)} badge="ok" badgeAt={win} />;
        if (i === 2 && f >= l1) return <GChip key={i} i={2} o={o} badge="part" badgeAt={million} />;
        return <GChip key={i} i={i} o={o * (1 - 0.6 * ease(f, win, 8))} />;
      })}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={Math.max(0, win - 31)} src={SFX.riser} volume={0.3} />
      <Sfx at={win} src={SFX.click} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={200} y={1100} start={chime} seed={91} />
      <Sfx at={twiceAt} src={SFX.click} volume={0.25} />
      <Sfx at={sideAt} src={SFX.whoosh} volume={0.2} />
      <Sfx at={l1} src={SFX.click} volume={0.25} />
      <Sfx at={million} src={SFX.click} volume={0.3} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Bg /><Chip /><Headline />
      <Win />
      <HookPic seam={0.5} />
      {[0, 1, 2].map((i) => <GChip key={i} i={i} />)}
      <div style={{ opacity: fadeTo(f, scene.frames - 24, 0, 12) }}>
        <CtaPill start={at(scene, 0)} y={1150} text={useT().cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const EdgesShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): hook text, the photo on top and its outline below, the -1 0 1 tile on the seam. No answer. */
export const EdgesCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const S = 700;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 150, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 250, textAlign: 'center', fontSize: lang === 'zh' ? 150 : 130, fontWeight: 900, lineHeight: 1.0, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]}<br /><span style={{ color: AMB, textShadow: `0 0 34px ${AMB}99` }}>{t.cover[1]}</span>
        </div>
        <div style={{ position: 'absolute', left: 540 - S / 2, top: 640, width: S, height: S, borderRadius: 36, overflow: 'hidden', background: '#000', boxShadow: `0 0 60px ${AI.glow}44` }}>
          <Img src={staticFile(`${SLUG0}/cat-thumb.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: S, height: S }} />
          <div style={{ position: 'absolute', left: 0, top: S / 2, width: S, height: S / 2, overflow: 'hidden', background: '#000' }}>
            <Img src={staticFile(`${SLUG0}/edges-thumb.png`)} style={{ position: 'absolute', left: 0, top: -S / 2, width: S, height: S }} />
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: S / 2 - 5, height: 10, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />
        </div>
        <div style={{ position: 'absolute', left: 540 - 105, top: 640 + S / 2 - 105 }}><Tile x={0} y={0} cell={70} /></div>
      </AIPanel>
    </LangCtx.Provider>
  );
};
