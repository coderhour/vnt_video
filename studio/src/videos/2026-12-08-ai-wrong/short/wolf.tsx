// "The Math Inside AI" ep 12 short (season finale), "100% right, still wrong" (1080x1920), shared by the EN short (./Short.tsx)
// and the zh cut (../../2026-12-08-ai-wrong-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Data (../verify.py): 10 wolf photos all with snow + 10 husky photos none = 20 / 20 = 100 % on practice; 10 NEW photos
// (2 wolf-snow, 3 wolf-grass, 3 husky-snow, 2 husky-grass), rule "snow -> wolf" gets the 2 + 2 = 4 right = 40 %; coin ~ 50 %.
// The 100 % / 40 % are OUR example, never the 2016 study's (the study line only cites it). No photo next to the citation.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel, Glow } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { AIViewPhoto, CardArt, ClueChip, EyeIcon, HUSKY, HUSKY_THUMB, NO, NO_L, OK, ResultMark, SNOW_MASK, SnowIcon, WOLF_C, HUSKY_C } from '../Composition';

export type Lang = 'en' | 'zh';
const BASE = '2026-12-08-ai-wrong';
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const WOLF_SNOW = staticFile(`${BASE}/wolf-snow.jpg`);

const T = {
  en: {
    badge: 'Math Inside AI', head: '100% on practice…', wolfUp: 'WOLF', wolf: 'wolf', husky: 'husky', chip: '100% practice', eyes: 'eyes', ears: 'ears', snow: 'snow',
    guess: 'Comment your guess!', practice: 'practice photos', noSnow: 'no snow', fresh: 'new photos', itsHusky: "it's a husky", onPurpose: 'on purpose',
    score: '20 / 20 = 100 %', coin: 'coin flip ≈ 50 %', title: '“Why Should I Trust You?”', titleSmall: '', credit: 'Ribeiro, Singh & Guestrin, 2016',
    cta: 'Practice more at vantee.ai', cover: ['100% Right,', 'Still ', 'WRONG'],
  },
  zh: {
    badge: 'AI里的数学', head: '练习满分……', wolfUp: '狼', wolf: '狼', husky: '哈士奇', chip: '练习 100%', eyes: '眼睛', ears: '耳朵', snow: '雪',
    guess: '评论你的猜测！', practice: '练习照片', noSnow: '没有雪', fresh: '新照片', itsHusky: '其实是哈士奇', onPurpose: '故意的',
    score: '20 / 20 = 100%', coin: '抛硬币 ≈ 50%', title: '《我为什么要相信你？》', titleSmall: 'Why Should I Trust You?', credit: 'Ribeiro, Singh & Guestrin, 2016',
    cta: '练习更多题，就在 vantee.ai', cover: ['练习全对，', '', '还是错'],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];

// ---------- the window (local coords: x 0..800, y 0..H; placed at WX, WY) ----------
const WX = 140, WY = 440, WW = 800, H0 = 600, H1 = 870, H2 = 720;
const IMG = 800, OFF = 90; // the 2048 square photo scaled to 800, shifted up 90 so the face is high and snow runs along the bottom
const DOG: [number, number] = [500, 215], SNOW_PT: [number, number] = [110, 490];

const Win: React.FC<{ h?: number; children?: React.ReactNode }> = ({ h = H0, children }) => (
  <div style={{ position: 'absolute', left: WX, top: WY, width: WW, height: h, borderRadius: 36, overflow: 'visible', background: AI.bg0, boxShadow: '0 0 0 8px #1b2150, 0 18px 50px rgba(20,20,70,0.35)' }}>{children}</div>
);
const Clip: React.FC<{ h?: number; children?: React.ReactNode }> = ({ h = H0, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: WW, height: h, borderRadius: 36, overflow: 'hidden' }}>{children}</div>
);

/** the photo in colour, with the AI view revealed to the left of a green scan line (sweep 0..1) */
const Hero: React.FC<{ zoom?: number; sweep?: number }> = ({ zoom = 1, sweep = 0 }) => {
  const edge = WW * sweep;
  return (
    <div style={{ position: 'absolute', left: 0, top: -OFF, width: IMG, height: IMG, transform: `scale(${zoom})`, transformOrigin: '400px 400px' }}>
      <Img src={HUSKY} style={{ position: 'absolute', width: IMG, height: IMG, objectFit: 'cover' }} />
      {sweep > 0 && (
        <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${IMG - edge}px 0 0)` }}>
          <AIViewPhoto src={HUSKY} mask={SNOW_MASK} size={IMG} radius={0} />
        </div>
      )}
      {sweep > 0 && sweep < 1 && <div style={{ position: 'absolute', left: edge - 4, top: OFF, width: 8, height: H0, background: AI.glow, boxShadow: `0 0 28px 8px ${AI.glow}` }} />}
    </div>
  );
};

const TagL: React.FC<{ kind: 'wolf' | 'husky'; size?: number; style?: React.CSSProperties }> = ({ kind, size = 40, style }) => {
  const t = useT();
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: kind === 'wolf' ? WOLF_C : HUSKY_C, color: '#fff', borderRadius: 999, padding: `0 ${size * (useLang() === 'zh' ? 0.3 : 0.4)}px`, height: size * 1.3, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.25)', ...style }}>{kind === 'wolf' ? t.wolf : t.husky}</div>
  );
};

/** The big amber WOLF pill (window coords) with its leader line to (tip). */
const Pill: React.FC<{ tip: [number, number]; sc?: number; rot?: number; x?: boolean; tx?: number }> = ({ tip, sc = 1, rot = 0, x = false }) => {
  const lang = useLang(), t = useT();
  const w = lang === 'zh' ? 150 : 236, left = 780 - w, top = 24, h = 96;
  const sx = left + 10, sy = top + h / 2;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={WW} height={H0}>
        <line x1={sx} y1={sy} x2={tip[0]} y2={tip[1]} stroke={AI.amber} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
        <circle cx={tip[0]} cy={tip[1]} r={16} fill={AI.amber} style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
      </svg>
      <div style={{ position: 'absolute', left, top, width: w, height: h, transform: `scale(${sc}) rotate(${rot}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: WOLF_C, color: '#fff', borderRadius: 999, border: '6px solid #ffe3a3', boxSizing: 'border-box', fontSize: 66, fontWeight: 900, boxShadow: `0 0 40px ${AI.amber}` }}>{t.wolfUp}</div>
      {x && <div style={{ position: 'absolute', left: left + w - 52, top: top - 36 }}><ResultMark ok={false} size={84} /></div>}
    </>
  );
};

const PracticeChip: React.FC<{ sc?: number }> = ({ sc = 1 }) => (
  <div style={{ position: 'absolute', left: 18, top: 20, transform: `scale(${sc})`, transformOrigin: '0 0', background: 'rgba(8,10,44,0.82)', border: `4px solid ${AI.glow}`, borderRadius: 999, padding: '4px 24px', fontSize: 42, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{useT().chip}</div>
);

// ---------- top band + chips ----------
const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 254, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: '#fff', color: C.ink, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '2px 34px', fontSize: 44, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 358, textAlign: 'center', lineHeight: 1, fontSize: 68, fontWeight: 900, whiteSpace: 'nowrap', color: C.ink }}>{useT().head}</div>
);

const DogEar: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M22 92 C14 60 20 30 40 6 C58 22 82 52 80 92 Z" fill="#fff" stroke={C.violet} strokeWidth={7} strokeLinejoin="round" />
    <path d="M36 86 C32 64 38 44 44 30 C56 46 66 64 66 86 Z" fill="#f2a7c3" stroke="none" />
  </svg>
);

const CHIP_X = [60, 355, 650];
const Chips: React.FC<{ sc?: number[]; dim?: number[]; o?: number; only?: number }> = ({ sc = [1, 1, 1], dim = [1, 1, 1], o = 1, only }) => {
  const t = useT();
  const items = [
    { icon: <EyeIcon size={110} />, word: t.eyes, color: HUSKY_C },
    { icon: <DogEar size={110} />, word: t.ears, color: C.violet },
    { icon: <SnowIcon size={110} glow={false} />, word: t.snow, color: WOLF_C },
  ];
  return (
    <div style={{ opacity: o }}>
      {items.map((it, i) => (only === undefined || only === i) ? (
        <div key={i} style={{ position: 'absolute', left: CHIP_X[i], top: 1070 }}>
          <ClueChip icon={it.icon} word={it.word} color={it.color} fs={60} scale={sc[i]} dim={dim[i]} />
        </div>
      ) : null)}
    </div>
  );
};

// ---------- the light card table ----------
const Table: React.FC<{ h: number; o: number; children?: React.ReactNode }> = ({ h, o, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: WW, height: h, borderRadius: 36, background: '#fff', overflow: 'hidden', opacity: o }}>{children}</div>
);
const Txt: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; align?: 'left' | 'center' | 'right'; o?: number; sc?: number; children: React.ReactNode }> = ({ x, y, w = 800, size = 48, color = C.ink, align = 'center', o = 1, sc = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: o, transform: `scale(${sc})`, lineHeight: 1.15 }}>{children}</div>
);

type Card = { animal: 'wolf' | 'husky'; ground: 'snow' | 'grass' };
const Cd: React.FC<{ c: Card; x: number; y: number; size: number; sc: number; ok?: boolean | null; tag?: boolean; says?: 'wolf' | 'husky'; label?: boolean; ring?: number }> = ({ c, x, y, size, sc, ok = null, tag = false, says, label = false, ring = 0 }) => {
  const t = useT();
  if (sc <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, transform: `scale(${sc})` }}>
      <CardArt animal={c.animal} ground={c.ground} size={size} />
      {ring > 0 && <div style={{ position: 'absolute', left: -2, right: -2, bottom: -2, height: size * 0.34, border: `6px solid ${AI.amber}`, borderRadius: 12, boxShadow: `0 0 18px ${AI.amber}`, opacity: ring, boxSizing: 'border-box' }} />}
      {ok !== null && <div style={{ position: 'absolute', right: -12, top: -14 }}><ResultMark ok={ok} size={size * 0.4} /></div>}
      {tag && <div style={{ position: 'absolute', left: 0, width: size, bottom: -30, display: 'flex', justifyContent: 'center' }}><TagL kind={says ?? c.animal} size={40} /></div>}
      {label && <div style={{ position: 'absolute', left: -20, width: size + 40, top: size + 4, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted }}>{c.animal === 'wolf' ? t.wolf : t.husky}</div>}
    </div>
  );
};

const CARD = 104, GAP = 46, GX = (WW - (5 * CARD + 4 * GAP)) / 2;
const slotX = (i: number) => GX + (i % 5) * (CARD + GAP);
const WOLF_Y = 76, HUSKY_Y = 444, ROW_DY = 150;
const NCARD = 130, NX = (i: number) => 35 + (i % 5) * 150, NY = (i: number) => 100 + Math.floor(i / 5) * 190;
const slotY = (i: number, y0: number) => y0 + Math.floor(i / 5) * ROW_DY;
const WOLVES: Card[] = range(10).map(() => ({ animal: 'wolf', ground: 'snow' }));
const HUSKIES: Card[] = range(10).map(() => ({ animal: 'husky', ground: 'grass' }));

const NEW: Card[] = [
  { animal: 'wolf', ground: 'snow' }, { animal: 'wolf', ground: 'snow' }, { animal: 'wolf', ground: 'grass' }, { animal: 'wolf', ground: 'grass' }, { animal: 'wolf', ground: 'grass' },
  { animal: 'husky', ground: 'snow' }, { animal: 'husky', ground: 'snow' }, { animal: 'husky', ground: 'snow' }, { animal: 'husky', ground: 'grass' }, { animal: 'husky', ground: 'grass' },
];
// the rule: snow -> wolf. ✓ for wolf-snow and husky-grass only.
const NEW_OK = NEW.map((c) => (c.animal === 'wolf') === (c.ground === 'snow'));

/** score meter at the table's bottom (local y) */
const Meter: React.FC<{ y: number; shown: number; pct: number; text: string; coin?: number }> = ({ y, shown, pct, text, coin }) => {
  const f = useCurrentFrame();
  const t = useT();
  if (f < shown) return null;
  const color = pct >= 70 ? OK : NO;
  const X = (p: number) => 40 + (720 * p) / 100;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, width: WW, opacity: ease(f, shown, 8) }}>
      <Txt x={40} y={0} w={500} size={64} align="left" color={color} sc={1}>{text}</Txt>
      <div style={{ position: 'absolute', left: 40, top: 76, width: 720, height: 34, borderRadius: 17, background: '#e3e6ee' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(34, (720 * pct) / 100), borderRadius: 17, background: color }} />
      </div>
      {coin !== undefined && f >= coin && (
        <div style={{ transform: `scale(${pop(f, coin)})`, transformOrigin: '400px 93px' }}>
          <div style={{ position: 'absolute', left: X(50) - 5, top: 64, width: 10, height: 58, borderRadius: 5, background: '#d98a00' }} />
          <svg width={56} height={56} viewBox="0 0 100 100" style={{ position: 'absolute', left: X(50) - 28, top: 2 }}><circle cx={50} cy={50} r={44} fill="#ffd45e" stroke="#e0a010" strokeWidth={8} /><path d="M34 52 L46 64 L68 38" stroke="#b97a00" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Txt x={420} y={-4} w={340} size={40} align="right" color="#b97a00">{t.coin}</Txt>
        </div>
      )}
    </div>
  );
};

// ---------- scenes ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  const z = 1 + 0.05 * Math.min(1, f / 30);
  return (
    <>
      <Chip />
      <Headline />
      <Win>
        <Clip><Hero zoom={z} /></Clip>
        <Pill tip={DOG} sc={0.9 + 0.1 * pop(f, 0)} rot={-4 * (1 - ease(f, 0, 14))} />
        <PracticeChip sc={0.92 + 0.08 * pop(f, 2)} />
      </Win>
      <Chips sc={[0.92 + 0.08 * pop(f, 4), 0.92 + 0.08 * pop(f, 8), 0.92 + 0.08 * pop(f, 12)]} />
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {[4, 8, 12].map((s) => <Sfx key={s} at={s} src={SFX.click} volume={0.22} />)}
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  return (
    <>
      <Chip />
      <Headline />
      <Win><Clip><Hero zoom={1.05} /></Clip><Pill tip={DOG} /><PracticeChip /></Win>
      <Chips sc={[choicePulse(f, 0), choicePulse(f, 1), choicePulse(f, 2)]} />
      <Sequence from={at(scene, 0, 0.55)} layout="none"><CommentBubble text={t.guess} choices={0} y={880} /></Sequence>
    </>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const zh = useLang() === 'zh';
  const l1 = at(scene, 1), l2 = at(scene, 2);
  const tWolves = at(scene, 0, 0.3), tSnow = at(scene, 0, zh ? 0.88 : 0.72);
  const tHusky = at(scene, 1, 0.08), tNoSnow = at(scene, 1, 0.5);
  const tags = l2 + 6, tMeter = at(scene, 2, zh ? 0.3 : 0.32), tWatch = at(scene, 2, zh ? 0.54 : 0.64);
  const open = ease(f, 0, 10) * (1 - ease(f, tWatch, 10));
  const h = H0 + (H1 - H0) * open;
  const sweepStart = tWatch + 8;
  const sweep = ease(f, sweepStart, 34);
  const tip: [number, number] = [DOG[0] + (SNOW_PT[0] - DOG[0]) * ease(f, sweepStart + 22, 16), DOG[1] + (SNOW_PT[1] - DOG[1]) * ease(f, sweepStart + 22, 16)];
  const tag = (i: number) => tags + i * 1.5; // card k (0..19)
  const pct = ease(f, tMeter, 18) * 100;
  const photoO = ease(f, 4, 8) * (1 - ease(f, tWolves - 4, 8));
  return (
    <>
      <Chip />
      <Headline />
      <Chips o={1 - ease(f, 0, 8)} />
      <Win h={h}>
        <Clip h={h}>
          <Hero zoom={1.05} sweep={f >= tWatch ? sweep : 0} />
        </Clip>
        {f >= tWatch + 4 && <Pill tip={tip} sc={pop(f, tWatch + 4)} />}
        {f >= tWatch + 4 && f < sweepStart + 4 && <PracticeChip />}
        <Table h={h} o={open}>
          <Txt x={0} y={14} size={50}>{t.practice}</Txt>
          {photoO > 0 && (
            <div style={{ position: 'absolute', left: 290, top: 110, width: 220, height: 220, opacity: photoO, transform: `scale(${0.9 + 0.1 * photoO})` }}>
              <Img src={WOLF_SNOW} style={{ width: 220, height: 220, objectFit: 'cover', borderRadius: 26, border: '4px solid #d9deea', boxSizing: 'border-box' }} />
            </div>
          )}
          {WOLVES.map((c, i) => (
            <Cd key={`w${i}`} c={c} x={slotX(i)} y={slotY(i, WOLF_Y)} size={CARD} sc={f >= tWolves + i * 3 ? pop(f, tWolves + i * 3) : 0} ok={f >= tag(i) ? true : null} tag={f >= tag(i)} ring={i < 3 && f >= tSnow && f < l1 ? 1 : 0} />
          ))}
          {HUSKIES.map((c, i) => (
            <Cd key={`h${i}`} c={c} x={slotX(i)} y={slotY(i, HUSKY_Y)} size={CARD} sc={f >= tHusky + i * 3 ? pop(f, tHusky + i * 3) : 0} ok={f >= tag(10 + i) ? true : null} tag={f >= tag(10 + i)} />
          ))}
          {f >= tNoSnow && <Txt x={0} y={HUSKY_Y - 72} size={46} color="#2f7d3c" o={ease(f, tNoSnow, 6)}>{t.noSnow}</Txt>}
          <Meter y={750} shown={tMeter} pct={pct} text={t.score} />
        </Table>
      </Win>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      {range(10).map((i) => (i % 3 === 0 ? <Sfx key={`a${i}`} at={tWolves + i * 3} src={SFX.click} volume={0.22} /> : null))}
      {range(10).map((i) => (i % 3 === 0 ? <Sfx key={`b${i}`} at={tHusky + i * 3} src={SFX.click} volume={0.22} /> : null))}
      <Sfx at={tags} src={SFX.click} volume={0.25} />
      <Sfx at={tMeter} src={SFX.click} volume={0.3} />
      <Sfx at={sweepStart} src={SFX.whoosh} volume={0.25} />
      <Sfx at={Math.max(0, scene.frames - 31)} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const zh = useLang() === 'zh';
  const L2 = zh ? 3 : 2; // the zh cut splits the percent line in two
  const l1 = at(scene, 1), l2 = at(scene, L2);
  const tSnow = at(scene, 0, zh ? 0.28 : 0.05), tChime = at(scene, 0, 0.42), tNever = at(scene, 0, zh ? 0.62 : 0.55);
  const tCards = l1 + 6, tCoin = at(scene, zh ? 2 : 1, zh ? 0.6 : 0.9), tForty = at(scene, 1, zh ? 0.7 : 0.34), tPaper = l2, tYear = at(scene, L2, zh ? 0.06 : 0.9), tPurpose = at(scene, L2, zh ? 0.5 : 0.56);
  const open = ease(f, l1 - 8, 10);
  const h = H0 + (H2 - H0) * open;
  const pct = 40 * ease(f, tForty - 6, 16);
  const rip = (i: number) => tCards + 4 + i * 3;
  const paperO = ease(f, tPaper, 8);
  return (
    <>
      <Chip />
      <Headline />
      <Chips only={0} o={(1 - open) * ease(f, at(scene, 0, 0.3), 8)} dim={[0.35, 1, 1]} sc={[0.8, 1, 1]} />
      <Chips only={1} o={(1 - open) * ease(f, at(scene, 0, 0.3), 8)} dim={[1, 0.35, 1]} sc={[1, 0.8, 1]} />
      {f >= tSnow && (
        <div style={{ opacity: 1 - open }}>
          <div style={{ position: 'absolute', left: CHIP_X[2], top: 1070, transform: `scale(${1 + 0.1 * pop(f, tSnow)})` }}>
            <ClueChip icon={<SnowIcon size={110} />} word={t.snow} color={OK} fs={60} glow />
            <div style={{ position: 'absolute', left: -22, top: -26 }}><ResultMark ok size={84} /></div>
          </div>
        </div>
      )}
      <Win h={h}>
        <Clip h={h}>
          <Hero zoom={1.05} sweep={1} />
          <Table h={h} o={open}>
            {/* new photos */}
            <Txt x={0} y={14} size={50} o={ease(f, l1, 8)}>{t.fresh}</Txt>
            {NEW.map((c, i) => (
              <Cd key={i} c={c} x={NX(i)} y={NY(i)} size={NCARD} sc={f >= tCards + i * 2 ? pop(f, tCards + i * 2) : 0} ok={f >= rip(i) ? NEW_OK[i] : null} tag={f >= rip(i)} says={NEW[i].ground === 'snow' ? 'wolf' : 'husky'} />
            ))}
            {f < l2 - 4 && <Meter y={590} shown={tForty - 6} pct={pct} text="40 %" coin={tCoin} />}
            {f >= l2 - 4 && (
              <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: paperO }} />
            )}
            {f >= l2 - 4 && (
              <div style={{ opacity: paperO }}>
                <div style={{ position: 'absolute', left: 304, top: 40, width: 192, height: 240, transform: `scale(${pop(f, tPaper)})` }}>
                  <svg width={192} height={240} viewBox="0 0 240 300">
                    <path d="M20 10 H160 L220 70 V290 H20 Z" fill="#f4f6ff" stroke="#9aa6d8" strokeWidth={8} strokeLinejoin="round" />
                    <path d="M160 10 V70 H220" fill="#dfe4fa" stroke="#9aa6d8" strokeWidth={8} strokeLinejoin="round" />
                    {[110, 150, 190, 230].map((y) => <line key={y} x1={50} x2={y === 230 ? 130 : 190} y1={y} y2={y} stroke="#b9c2e6" strokeWidth={10} strokeLinecap="round" />)}
                  </svg>
                  {f >= tYear && (
                    <div style={{ position: 'absolute', right: -90, top: 10, transform: `scale(${pop(f, tYear)}) rotate(6deg)`, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 64, fontWeight: 900 }}>2016</div>
                  )}
                </div>
                <Txt x={0} y={300} size={zh ? 52 : 50} o={ease(f, tPaper + 6, 8)}>{t.title}</Txt>
                {zh && <Txt x={0} y={366} size={40} color={C.muted} o={ease(f, tPaper + 6, 8)}>{t.titleSmall}</Txt>}
                <Txt x={0} y={zh ? 430 : 368} size={40} color={C.muted} o={ease(f, tPaper + 10, 8)}>{t.credit}</Txt>
                {f >= tPurpose && (
                  <div style={{ position: 'absolute', left: 0, width: WW, top: 500, display: 'flex', justifyContent: 'center' }}>
                    <div style={{ transform: `rotate(-6deg) scale(${1.4 - 0.4 * pop(f, tPurpose)})`, opacity: ease(f, tPurpose, 4), border: `10px solid ${NO}`, color: NO, borderRadius: 24, padding: '4px 40px', fontSize: 84, fontWeight: 900, letterSpacing: 2, whiteSpace: 'nowrap' }}>{t.onPurpose}</div>
                  </div>
                )}
              </div>
            )}
          </Table>
        </Clip>
        {f < l1 && <Pill tip={SNOW_PT} x={f >= tNever} />}
        {f < l1 && f >= tNever && (
          <div style={{ position: 'absolute', right: 20, top: 130, padding: '2px 18px', borderRadius: 24, background: 'rgba(8,10,44,0.8)', textAlign: 'right', fontSize: 44, fontWeight: 900, color: NO_L, whiteSpace: 'nowrap', opacity: ease(f, tNever + 4, 8), textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>{t.itsHusky}</div>
        )}
      </Win>
      <Sfx at={tSnow} src={SFX.click} volume={0.3} />
      <Sfx at={Math.max(0, tChime - 31)} src={SFX.riser} volume={0.25} />
      <Sequence from={tChime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={1150} start={tChime} seed={12} />
      <Sfx at={tNever} src={SFX.buzz} volume={0.2} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tForty - 6} src={SFX.buzz} volume={0.15} />
      <Sfx at={tCoin} src={SFX.click} volume={0.3} />
      <Sfx at={l2} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tPurpose} src={SFX.click} volume={0.3} />
      {range(10).map((i) => (i % 2 === 0 ? <Sfx key={i} at={rip(i)} src={SFX.click} volume={0.18} /> : null))}
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const pillO = fadeTo(f, scene.frames - 14, 0, 12);
  const cta = at(scene, 0);
  const chipsDim = 1 - 0.75 * ease(f, cta, 8) * pillO;
  return (
    <>
      <Chip />
      <Headline />
      <Win><Clip><Hero zoom={1} /></Clip><Pill tip={DOG} /><PracticeChip /></Win>
      <Chips o={chipsDim} />
      <div style={{ opacity: pillO }}><CtaPill start={cta} y={1100} text={t.cta} /></div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const WolfShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): "100% Right, Still WRONG" over the husky, its lower half the dimmed AI view (no snow glow, no answer), WOLF pill on it. */
export const WolfCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const S = 820, X0 = 130, Y0 = 700;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 270, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: '#fff', color: C.ink, border: `5px solid ${C.primary}`, borderRadius: 999, padding: '2px 34px', fontSize: 44, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 370, textAlign: 'center', fontSize: 118, fontWeight: 900, lineHeight: 1.05, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.5)', whiteSpace: 'nowrap' }}>
          <div>{t.cover[0]}</div>
          <div>{t.cover[1]}<Glow color={AI.amber}>{t.cover[2]}</Glow></div>
        </div>
        <div style={{ position: 'absolute', left: X0, top: Y0, width: S, height: S, borderRadius: 36, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.55)' }}>
          <Img src={HUSKY_THUMB} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover' }} />
          <div style={{ position: 'absolute', left: 0, top: S / 2, width: S, height: S / 2, overflow: 'hidden' }}>
            <div style={{ position: 'absolute', left: 0, top: -S / 2 }}>
              <AIViewPhoto src={HUSKY_THUMB} mask={SNOW_MASK} size={S} radius={0} glow={0} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, top: S / 2 - 4, width: S, height: 8, background: AI.glow, boxShadow: `0 0 28px 8px ${AI.glow}` }} />
          <div style={{ position: 'absolute', right: 30, top: S / 2 + 50, minWidth: lang === 'zh' ? 150 : 236, height: 96, display: 'flex', alignItems: 'center', justifyContent: 'center', background: WOLF_C, color: '#fff', borderRadius: 999, border: '6px solid #ffe3a3', boxSizing: 'border-box', fontSize: 66, fontWeight: 900, boxShadow: `0 0 40px ${AI.amber}` }}>{t.wolfUp}</div>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={S} height={S}>
            <line x1={S - 80 - (lang === 'zh' ? 40 : 100)} y1={S / 2 + 50} x2={470} y2={S / 2 - 30} stroke={AI.amber} strokeWidth={10} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 8px ${AI.amber})` }} />
            <circle cx={470} cy={S / 2 - 30} r={18} fill={AI.amber} />
          </svg>
        </div>
      </AIPanel>
    </LangCtx.Provider>
  );
};

export { AbsoluteFill };
