// Math Inside AI short #2 "puppy - dog + cat = ?" (1080x1920), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-07-ai-word-map-zh/short/Short.tsx): text in T, scene timing from at(). Coordinates = MAP2 in the episode's
// verify.py: dog (9, 7), puppy (9, 3), cat (1, 7), kitten (1, 3); puppy - dog = (0, -4); cat + move = (1, 3) = kitten. Self-contained.
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { AI, AIPanel } from '../../../lib/AIView';

export type Lang = 'en' | 'zh';
const SLUG_EN = '2026-12-07-ai-word-map';

const T = {
  en: {
    badge: 'Math Inside AI', w: { puppy: 'Puppy', dog: 'Dog', cat: 'Cat', kitten: 'Kitten' } as Record<string, string>,
    chips: ['Cat', 'Kitten', 'Nonsense'], guess: 'Comment your guess!', across: ['cat-like', 'dog-like'], up: ['baby', 'grown-up'],
    tag: 'toy map · 2 directions we picked', hundreds: 'hundreds of directions', chipSize: 46,
  },
  zh: {
    badge: 'AI里的数学', w: { puppy: '小狗', dog: '狗', cat: '猫', kitten: '小猫' } as Record<string, string>,
    chips: ['猫', '小猫', '没意义'], guess: '评论你的猜测！', across: ['像猫', '像狗'], up: ['宝宝', '成年'],
    tag: '玩具地图 · 我们挑的2个方向', hundreds: '几百个方向', chipSize: 60,
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];
const photo = (lang: Lang, n: string) => staticFile(`${lang === 'zh' ? `${SLUG_EN}-zh` : SLUG_EN}/${n}.jpg`);
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const AMBER = AI.amber, GLOW = AI.glow;
const CHIP_COLORS = [C.blue, C.green, C.violet];

// ---------- map geometry: 0..10 on both axes, 76 px per unit, origin bottom-left at (150, 1230) ----------
const U = 76;
const px = (x: number) => 150 + U * x;
const py = (y: number) => 1230 - U * y;
const MAP2: Record<string, [number, number]> = { dog: [9, 7], puppy: [9, 3], cat: [1, 7], kitten: [1, 3] };

// ---------- shared pieces ----------
const SeriesChip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: 40, top: 360, width: 1000, height: 940, borderRadius: 36, overflow: 'hidden', background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)' }}>
    <div style={{ position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${AI.gridLine} 1px, transparent 1px), linear-gradient(90deg, ${AI.gridLine} 1px, transparent 1px)`, backgroundSize: '48px 48px' }} />
    <div style={{ position: 'absolute', left: -40, top: -360, width: 1080, height: 1920, fontFamily: 'inherit', color: '#fff' }}>{children}</div>
  </div>
);

const Badge: React.FC<{ name: string; size: number; ring?: string; style?: React.CSSProperties }> = ({ name, size, ring = GLOW, style }) => (
  <Img src={photo(useLang(), name)} style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover', border: `${Math.max(4, size * 0.04)}px solid ${ring}`, boxShadow: `0 0 ${size * 0.25}px ${ring}, 0 8px 24px rgba(0,0,0,0.5)`, boxSizing: 'border-box', flexShrink: 0, ...style }} />
);

const Op: React.FC<{ t: string; size?: number; color?: string; w?: number; mt?: number }> = ({ t, size = 100, color = '#fff', w = 80, mt = 0 }) => (
  <div style={{ width: w, fontSize: size, fontWeight: 900, textAlign: 'center', lineHeight: 1, marginTop: mt, color, textShadow: `0 0 24px ${color}88`, flexShrink: 0 }}>{t}</div>
);

const QDot: React.FC<{ size: number; scale?: number }> = ({ size, scale = 1 }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', border: `${size * 0.03}px dashed ${AMBER}`, boxShadow: `0 0 ${size * 0.25}px ${AMBER}88, inset 0 0 ${size * 0.2}px ${AMBER}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, color: AMBER, textShadow: `0 0 26px ${AMBER}`, boxSizing: 'border-box', scale: String(scale), flexShrink: 0 }}>?</div>
);

const Eq: React.FC<{ name: string; size: number; scale: number; wordSize: number }> = ({ name, size, scale, wordSize }) => (
  <div style={{ width: size, textAlign: 'center', scale: String(scale), flexShrink: 0 }}>
    <Badge name={name} size={size} />
    <div style={{ fontSize: wordSize, fontWeight: 900, marginTop: 10, textShadow: '0 4px 18px rgba(0,0,0,0.6)', whiteSpace: 'nowrap' }}>{useT().w[name]}</div>
  </div>
);

/** The thumbnail's equation, stacked for 9:16. `wide` (hook / end) = two rows with the big "?" dot; else one compact row. */
const HookEq: React.FC<{ f: number; wide: boolean; dotPulse?: boolean }> = ({ f, wide }) => {
  const sc = (i: number) => 0.94 + 0.06 * pop(f, 4 * i);
  const pulse = 1 + 0.03 * Math.sin((f / 30) * Math.PI * 2);
  if (wide) {
    return (
      <>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 430, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 0 }}>
          <Eq name="puppy" size={240} scale={sc(0)} wordSize={56} />
          <Op t="−" mt={70} w={80} />
          <Eq name="dog" size={240} scale={sc(1)} wordSize={56} />
          <Op t="+" mt={70} w={80} />
          <Eq name="cat" size={240} scale={sc(2)} wordSize={56} />
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 810, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10 }}>
          <Op t="=" color={AMBER} size={130} w={100} />
          <QDot size={300} scale={pulse} />
        </div>
      </>
    );
  }
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 410, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
      <Eq name="puppy" size={190} scale={1} wordSize={46} />
      <Op t="−" size={80} w={60} mt={50} />
      <Eq name="dog" size={190} scale={1} wordSize={46} />
      <Op t="+" size={80} w={60} mt={50} />
      <Eq name="cat" size={190} scale={1} wordSize={46} />
      <Op t="=" size={80} w={60} mt={50} color={AMBER} />
      <QDot size={190} scale={pulse} />
    </div>
  );
};

// ---------- scenes ----------
const Hook: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <SeriesChip />
      <Card>
        <PushIn frames={30} origin="540px 860px"><HookEq f={f} wide /></PushIn>
      </Card>
      {[0, 4, 8].map((d) => <Sfx key={d} at={d} src={SFX.click} volume={0.3} />)}
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const pops = [at(scene, 0, 0.08), at(scene, 0, 0.22), at(scene, 0, 0.4)];
  const bub = at(scene, 0, 0.7);
  const xs = [60, 345, 630];
  return (
    <>
      <SeriesChip />
      <Card><HookEq f={99} wide={false} /></Card>
      {pops.map((st, i) => (
        <div key={i} style={{ position: 'absolute', left: xs[i], top: 900, width: 270, height: 150, boxSizing: 'border-box', background: C.card, border: `7px solid ${CHIP_COLORS[i]}`, borderRadius: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
          fontSize: t.chipSize, fontWeight: 900, color: CHIP_COLORS[i], boxShadow: '0 8px 24px rgba(30,40,80,0.18)', opacity: ease(f, st, 5), scale: String(Math.max(0, pop(f, st)) * (f >= bub ? choicePulse(f - bub, i) : 1)) }}>{t.chips[i]}</div>
      ))}
      {pops.map((st, i) => <Sfx key={i} at={st} src={SFX.click} volume={0.3} />)}
      <Sequence from={bub} layout="none"><CommentBubble text={t.guess} choices={3} y={1120} /></Sequence>
    </>
  );
};

// the map
const Plane: React.FC<{ o: number }> = ({ o }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1080} height={1920}>
    {range(11).map((i) => (
      <g key={i}>
        <line x1={px(i)} y1={py(0)} x2={px(i)} y2={py(10)} stroke={`rgba(140,160,255,${i === 0 || i === 10 ? 0.5 : 0.3})`} strokeWidth={2} />
        <line x1={px(0)} y1={py(i)} x2={px(10)} y2={py(i)} stroke={`rgba(140,160,255,${i === 0 || i === 10 ? 0.5 : 0.3})`} strokeWidth={2} />
      </g>
    ))}
  </svg>
);

const AxisWords: React.FC<{ aS: number; uS: number }> = ({ aS, uS }) => {
  const f = useCurrentFrame();
  const t = useT();
  const zh = useLang() === 'zh';
  const fs = zh ? 50 : 44;
  return (
    <>
      <div style={{ position: 'absolute', left: px(5), top: 1240, transform: 'translateX(-50%)', lineHeight: 1, fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, aS, 10), color: GLOW }}>
        {t.across[0]} <span style={{ color: '#fff' }}>→</span> {t.across[1]}
      </div>
      <div style={{ position: 'absolute', left: 92, top: py(5), transform: 'translate(-50%,-50%) rotate(-90deg)', lineHeight: 1, fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, uS, 10), color: AMBER }}>
        {t.up[0]} <span style={{ color: '#fff' }}>→</span> {t.up[1]}
      </div>
    </>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; side: 'l' | 'r'; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, side, color = '#fff', children, size = 52 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${side === 'l' ? 'calc(-100% - 72px)' : '72px'}, -50%) scale(${0.85 + 0.15 * o})`, transformOrigin: side === 'l' ? '100% 50%' : '0 50%', opacity: o, background: 'rgba(11,16,48,0.92)', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** A glowing arrow along x (vertical) from map y0 to y1 at map x `mx`, drawn from `start` over `dur` frames. */
const DownArrow: React.FC<{ x: number; y0: number; y1: number; start: number; dur?: number; color?: string; dash?: boolean; w?: number; opacity?: number }> = ({ x, y0, y1, start, dur = 22, color = GLOW, dash = false, w = 10, opacity = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, dur);
  const a = y0 + 55, b = y1 - 55; // stop at the photo edges
  const ey = a + (b - a) * p;
  const hs = 30;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity }} width={1080} height={1920}>
      <line x1={x} y1={a} x2={x} y2={ey - 8} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 20' : undefined} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />
      {p > 0.05 && <polygon points={`${x},${ey} ${x - hs * 0.65},${ey - hs} ${x + hs * 0.65},${ey - hs}`} fill={color} style={{ filter: `drop-shadow(0 0 8px ${color})` }} />}
    </svg>
  );
};

/** counting ticks 1..4 on a vertical arrow at map x. */
const Steps: React.FC<{ x: number; y0: number; starts: number[]; color?: string }> = ({ x, y0, starts, color = GLOW }) => {
  const f = useCurrentFrame();
  return (
    <>
      {starts.map((s, i) => {
        const p = pop(f, s);
        if (f < s) return null;
        return <div key={i} style={{ position: 'absolute', left: x - 22, top: y0 + U * (i + 1) - 22 - (i === 3 ? 0 : 0), width: 44, height: 44, borderRadius: 22, background: color, color: AI.bg0, fontSize: 30, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: `0 0 14px ${color}` }}>{i + 1}</div>;
      })}
    </>
  );
};

/** A word photo on the map: flies from `from` to its spot at `start`. */
const MapDot: React.FC<{ name: string; start: number; from?: [number, number]; size?: number; ring?: string; fly?: number }> = ({ name, start, from, size = 110, ring = GLOW, fly = 14 }) => {
  const f = useCurrentFrame();
  const [mx, my] = MAP2[name];
  const tx = px(mx), ty = py(my);
  const k = ease(f, start, fly);
  const fx = from ? from[0] : tx, fy = from ? from[1] : ty;
  const x = fx + (tx - fx) * k, y = fy + (ty - fy) * k;
  const s = from ? 80 + (size - 80) * k : size * pop(f, start);
  return <Badge name={name} size={s} ring={ring} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 }} />;
};

const WAIT: Record<string, [number, number]> = { puppy: [110, 412], dog: [210, 412], cat: [310, 412] };

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const [l0, l1, l2, l3] = [0, 1, 2, 3].map((i) => at(scene, i));
  const dogT = at(scene, 1, 0.32), pupT = at(scene, 1, 0.64);
  const arrT = at(scene, 2, 0.36);
  const stepT = [0.52, 0.6, 0.68, 0.76].map((x) => at(scene, 2, x));
  const labT = at(scene, 2, 0.8);
  const catT = at(scene, 3, 0.2);
  const slideT = at(scene, 3, 0.5);
  const slide = ease(f, slideT, 18);
  const shift = -8 * U * slide;
  const dash = f >= slideT;
  const qT = at(scene, 3, 0.85);
  const dx = px(9), dy0 = py(7), dy1 = py(3);
  return (
    <>
      <SeriesChip />
      <Card>
        <Plane o={ease(f, 0, 14)} />
        <AxisWords aS={at(scene, 0, 0.35)} uS={at(scene, 0, 0.72)} />
        <div style={{ position: 'absolute', left: 400, top: 395, width: 620, textAlign: 'right', fontSize: 36, fontWeight: 700, color: 'rgba(200,210,255,0.8)', opacity: ease(f, 14, 10) * (1 - ease(f, l1, 8)), whiteSpace: 'nowrap' }}>{t.tag}</div>
        {/* the three equation photos wait at the top, then fly onto the map */}
        {(['puppy', 'dog', 'cat'] as const).map((n, i) => {
          const start = n === 'dog' ? dogT : n === 'puppy' ? pupT : catT;
          if (f >= start) return null;
          const sh = 190 - 110 * ease(f, 2, 16); // from the equation's size down to the waiting size
          const w = WAIT[n];
          const sx = 110 + i * 130 - 0, k0 = ease(f, 2, 16);
          return <Badge key={n} name={n} size={sh} style={{ position: 'absolute', left: (w[0] + (sx - w[0]) * 0 ) - sh / 2 + 0 * k0, top: w[1] - sh / 2 + (1 - k0) * 40 }} />;
        })}
        {f >= dogT && <MapDot name="dog" start={dogT} from={WAIT.dog} />}
        {f >= pupT && <MapDot name="puppy" start={pupT} from={WAIT.puppy} />}
        {f >= catT && <MapDot name="cat" start={catT} from={WAIT.cat} />}
        <Tag x={px(9)} y={py(7)} start={dogT + 8} side="l">(9, 7)</Tag>
        <Tag x={px(9)} y={py(3)} start={pupT + 8} side="l">(9, 3)</Tag>
        <Tag x={px(1)} y={py(7)} start={catT + 8} side="r">(1, 7)</Tag>
        {/* dashed guides to the axes */}
        {[[dogT, 9, 7], [pupT, 9, 3]].map(([s, mx, my], i) => f >= s && f < s + 34 && (
          <svg key={i} style={{ position: 'absolute', left: 0, top: 0, opacity: Math.min(1, ease(f, s + 6, 6)) * (1 - ease(f, s + 24, 8)) }} width={1080} height={1920}>
            <line x1={px(mx)} y1={py(my)} x2={px(mx)} y2={py(0)} stroke={GLOW} strokeWidth={4} strokeDasharray="6 12" />
            <line x1={px(mx)} y1={py(my)} x2={px(0)} y2={py(my)} stroke={GLOW} strokeWidth={4} strokeDasharray="6 12" />
          </svg>
        ))}
        {/* puppy - dog: the move */}
        {f < slideT && <DownArrow x={dx} y0={dy0} y1={dy1} start={arrT} />}
        {f < slideT && <Steps x={dx + 0} y0={dy0 + 0} starts={stepT} />}
        {f >= labT && f < slideT + 6 && (
          <div style={{ position: 'absolute', left: dx - 90, top: py(5) - 50, transform: `translateX(-100%) scale(${pop(f, labT)})`, transformOrigin: '100% 50%', fontSize: 72, fontWeight: 900, color: GLOW, textShadow: `0 0 22px ${GLOW}88`, whiteSpace: 'nowrap', opacity: 1 - ease(f, slideT, 6) }}>(0, −4)</div>
        )}
        {/* plus cat: the same move starts from cat */}
        {f >= slideT && (
          <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${shift}px)`, opacity: 1 }}>
            <DownArrow x={dx} y0={dy0} y1={dy1} start={0} color={dash ? AMBER : GLOW} dash={dash && slide > 0.9} />
          </div>
        )}
        {f >= slideT + 10 && (
          <div style={{ position: 'absolute', left: px(1) + 40, top: py(5) - 50, fontSize: 64, fontWeight: 900, color: AMBER, textShadow: `0 0 22px ${AMBER}88`, whiteSpace: 'nowrap', opacity: ease(f, slideT + 10, 8) }}>(0, −4)</div>
        )}
        {f >= qT && (
          <div style={{ position: 'absolute', left: px(1) - 50, top: py(3) - 50, transform: `scale(${pop(f, qT)})` }}><QDot size={100} /></div>
        )}
      </Card>
      <Sfx at={4} src={SFX.whoosh} volume={0.28} />
      <Sfx at={dogT} src={SFX.click} volume={0.28} />
      <Sfx at={pupT} src={SFX.click} volume={0.28} />
      {stepT.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={catT} src={SFX.click} volume={0.28} />
      <Sfx at={slideT} src={SFX.whoosh} volume={0.28} />
      <Sfx at={scene.frames - 31} src={SFX.riser} volume={0.3} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const l1 = at(scene, 1);
  const arr = at(scene, 0, 0.32);
  const stepT = [0.34, 0.42, 0.5, 0.58].map((x) => at(scene, 0, x));
  const qPulse = at(scene, 0, 0.66);
  const hit = at(scene, 0, 0.9);
  const end0 = at(scene, 0, 0.97);
  const lineStart = l1;
  const dx = px(9), cx = px(1);
  return (
    <>
      <SeriesChip />
      <Card>
        <Plane o={1} />
        <AxisWords aS={-99} uS={-99} />
        {(['dog', 'puppy', 'cat'] as const).map((n) => <MapDot key={n} name={n} start={-99} />)}
        <Tag x={px(9)} y={py(7)} start={-99} side="l">(9, 7)</Tag>
        <Tag x={px(9)} y={py(3)} start={-99} side="l">(9, 3)</Tag>
        <Tag x={px(1)} y={py(7)} start={-99} side="r">(1, 7)</Tag>
        <DownArrow x={dx} y0={py(7)} y1={py(3)} start={-99} dur={1} opacity={f >= l1 ? 1 : 0.35} />
        {f < arr && <DownArrow x={cx} y0={py(7)} y1={py(3)} start={-99} dur={1} color={AMBER} dash opacity={0.8} />}
        {f >= arr && <DownArrow x={cx} y0={py(7)} y1={py(3)} start={arr} dur={26} color={AMBER} w={12} />}
        <Steps x={cx} y0={py(7)} starts={stepT} color={AMBER} />
        {f < hit && (
          <div style={{ position: 'absolute', left: px(1) - 50, top: py(3) - 50, transform: `scale(${1 + (f >= qPulse && f < qPulse + 24 ? 0.18 * Math.sin(((f - qPulse) / 24) * Math.PI) : 0)})` }}><QDot size={100} /></div>
        )}
        {f >= hit && (
          <>
            <div style={{ position: 'absolute', left: px(1) - 150, top: py(3) - 150, width: 300, height: 300, borderRadius: '50%', background: `radial-gradient(closest-side, ${GLOW}aa, transparent)`, opacity: 1 - ease(f, hit + 8, 40), transform: `scale(${1 + 1.2 * ease(f, hit, 40)})` }} />
            <div style={{ position: 'absolute', left: px(1) - 55, top: py(3) - 55, transform: `scale(${pop(f, hit + 2)})` }}><Badge name="kitten" size={110} /></div>
          </>
        )}
        {f >= l1 && <Tag x={px(9)} y={py(5.9)} start={l1 + 4} side="l" color={GLOW} size={52}>(0, −4)</Tag>}
        {f >= l1 && <Tag x={px(1)} y={py(4.1)} start={l1 + 8} side="r" color={AMBER} size={52}>(0, −4)</Tag>}
        {/* top row: the "Kitten" chip on the answer word, then the filled-in equation */}
        {f >= hit && f < l1 && (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, hit)})` }}>
            <div style={{ position: 'relative', background: C.card, border: `8px solid ${C.green}`, borderRadius: 40, padding: '2px 56px', fontSize: 100, fontWeight: 900, color: C.green, whiteSpace: 'nowrap' }}>
              {t.chips[1]}
              <div style={{ position: 'absolute', right: -26, top: -26, width: 70, height: 70, borderRadius: 35, background: C.green, color: '#fff', fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>
            </div>
          </div>
        )}
        {f >= lineStart && (
          <div style={{ position: 'absolute', left: 0, width: 1080, top: 375, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, opacity: ease(f, lineStart, 10) }}>
            {['puppy', '−', 'dog', '+', 'cat', '=', 'kitten'].map((n, i) => (/^[a-z]/.test(n) ? <Badge key={i} name={n} size={88} ring={n === 'kitten' ? C.green : GLOW} /> : <Op key={i} t={n} size={60} w={48} color={n === '=' ? AMBER : '#fff'} />))}
          </div>
        )}
      </Card>
      <Sfx at={arr} src={SFX.whoosh} volume={0.22} />
      {stepT.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.25} />)}
      <Sfx at={hit} src={SFX.click} volume={0.3} />
      <Sequence from={end0} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={900} start={hit} seed={5} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const n = scene.frames;
  const burst = at(scene, 0, 0.08);
  const cut = at(scene, 0, 0.5); // back to the hook layout
  const lines = range(10).map((i) => (i / 10) * Math.PI - Math.PI / 2 + 0.16);
  const k = ease(f, burst, 14);
  if (f < cut) {
    return (
      <>
        <SeriesChip />
        <Card>
          <Plane o={0.55} />
          {(['dog', 'puppy', 'cat', 'kitten'] as const).map((nm) => <MapDot key={nm} name={nm} start={-99} size={90} ring="rgba(125,249,198,0.5)" />)}
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1080} height={1920}>
            {lines.map((a, i) => (
              <line key={i} x1={px(5)} y1={py(5)} x2={px(5) + Math.cos(a) * 560 * k} y2={py(5) + Math.sin(a) * 560 * k} stroke={i % 2 ? GLOW : AMBER} strokeWidth={3} strokeOpacity={0.45} strokeLinecap="round" />
            ))}
          </svg>
          <div style={{ position: 'absolute', left: 0, width: 1080, top: 880, display: 'flex', justifyContent: 'center', opacity: ease(f, burst + 4, 8), transform: `scale(${0.9 + 0.1 * pop(f, burst + 4)})` }}>
            <div style={{ background: 'rgba(11,16,48,0.94)', border: `5px solid ${GLOW}`, borderRadius: 40, padding: '4px 36px', fontSize: 62, fontWeight: 900, color: GLOW, whiteSpace: 'nowrap' }}>{t.hundreds}</div>
          </div>
        </Card>
        <Sfx at={burst} src={SFX.whoosh} volume={0.28} />
      </>
    );
  }
  const f2 = f - cut;
  return (
    <>
      <SeriesChip />
      <Card><HookEq f={f2} wide /></Card>
      <Sequence from={cut} layout="none">
        <div style={{ position: 'absolute', inset: 0, opacity: fadeTo(f, n - 8, 0, 6) }}><CtaPill start={at(scene, 0, 0.55) - cut} y={1180} text={useLang() === 'zh' ? '练习更多题，就在 vantee.ai' : undefined} /></div>
      </Sequence>
      <Sfx at={cut} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const WordMapShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the thumbnail's equation as a 2x2, no answer (no kitten). */
export const WordMapCover: React.FC<{ lang: Lang }> = ({ lang }) => (
  <LangCtx.Provider value={lang}>
    <AIPanel style={{ fontFamily: lang === 'zh' ? ZH_FONT : NUNITO }}>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 240, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: 'rgba(125, 249, 198, 0.16)', border: `3px solid ${GLOW}`, color: GLOW, borderRadius: 999, padding: '10px 44px', fontSize: 50, fontWeight: 800 }}>{T[lang].badge}</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 400, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        <Eq name="puppy" size={400} scale={1} wordSize={70} />
        <Op t="−" size={130} w={110} mt={140} />
        <Eq name="dog" size={400} scale={1} wordSize={70} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1010, display: 'flex', justifyContent: 'center', alignItems: 'flex-start' }}>
        <Op t="+" size={130} w={80} mt={140} />
        <Eq name="cat" size={380} scale={1} wordSize={70} />
        <Op t="=" size={130} w={90} mt={140} color={AMBER} />
        <QDot size={380} />
      </div>
    </AIPanel>
  </LangCtx.Provider>
);
