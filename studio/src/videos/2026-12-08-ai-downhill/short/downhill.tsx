// "The Math Inside AI" ep 6 short, "Peek. Step. Repeat." (1080x1920), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-08-ai-downhill-zh/short/Short.tsx): text in T, every in-scene timing from at().
// Data (verify.py): valley E(w) = 5(w-3)^2 = 45, 20, 5, 0, 5, 20, 45, 80, 125 at w = 0..8; steps of 4 from 0 stop at w = 4 (error 5);
// steps of 1 from 0 reach w = 3 (error 0).
import React from 'react';
import { Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import * as EN from '../Composition';
import * as ZHC from '../../2026-12-08-ai-downhill-zh/Composition';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-08-ai-downhill', zh: '2026-12-08-ai-downhill-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');
const ERR = '#ef4343';
const BLUE = '#5aa8ff';
const HB = { en: EN, zh: ZHC };

const T = {
  en: {
    badge: 'Math Inside AI', head: 'Peek. Step. Repeat.', guess: 'Comment your guess!', cta: 'Practice more at vantee.ai',
    chips: ['Lands on the bottom', 'Stops short', 'Jumps past it'], step: '4 →',
    rows: ['peek both sides', 'lower? → step', 'not lower? → stop'], big: 'too big', small: 'too small',
    cover: ['Can’t ', 'SEE', ' the Bottom?'],
  },
  zh: {
    badge: 'AI里的数学', head: '探一探，走一步', guess: '评论区写下你的猜测！', cta: '练习更多题，就在 vantee.ai',
    chips: ['正好到谷底', '没走到', '跳过头了'], step: '一步走4',
    rows: ['往两边各探一步', '更低 → 走过去', '不更低 → 停下'], big: '太大', small: '太小',
    cover: ['', '看不见', '谷底？'],
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];
const useH = () => HB[useLang()];

// ---------- chart geometry (1080x1920) ----------
const RECT = { l: 150, t: 900, r: 900, b: 1240 };
const LX = (w: number) => RECT.l + (w / 8) * (RECT.r - RECT.l);
const LY = (e: number) => RECT.b - (e / 130) * (RECT.b - RECT.t);
const E5 = (w: number) => 5 * (w - 3) ** 2;
const SOFT = '#c9d2ff';
const GOLD = AI.amber;

const Chart: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const H = useH();
  return <H.VChart rect={RECT} xMax={8} yMax={130} W={1080} H={1920} yTicks={[0, 50, 100]} fs={40} start={-100}>{children}</H.VChart>;
};

// ---------- common layers ----------
const Bg: React.FC = () => <AIPanel style={{ fontFamily: undefined }} />;
const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);
const Headline: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 340, textAlign: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>{useT().head}</div>
);
const Photo: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <div style={{ position: 'absolute', left: 40, top: 450, width: 1000, height: 410, borderRadius: 28, overflow: 'hidden', opacity: o, boxShadow: `0 10px 30px rgba(0,0,0,0.5), 0 0 34px ${AI.glow}44` }}>
    <Img src={staticFile(`${SLUGS[useLang()]}/hiker.jpg`)} style={{ width: 1000, height: 410, objectFit: 'cover', objectPosition: '50% 9%' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: AI.glow, boxShadow: `0 0 26px 6px ${AI.glow}` }} />
  </div>
);

/** The shared base: chart + curve + fog + dots + ball. */
type BaseProps = {
  windows?: { w: number; start: number }[]; fogLift?: number; fogO?: number; dots?: React.ReactNode; ballW0?: number; hops?: EN.Hop[]; ballBlindEnd?: number; ballO?: number; ballStart?: number; over?: React.ReactNode; trace?: number; traceO?: number;
};
const Base: React.FC<BaseProps> = ({ windows = [{ w: 0, start: -100 }], fogLift, fogO = 1, dots, ballW0 = 0, hops, ballBlindEnd, ballO = 1, ballStart = -100, over, trace, traceO = 1 }) => {
  const H = useH();
  return (
    <Chart>
      <H.Curve fn={E5} width={10} />
      <g opacity={fogO}><H.Fog windows={windows} lift={fogLift} liftDur={40} seed={3} /></g>
      {trace !== undefined && <g opacity={traceO}><H.Curve fn={E5} wEnd={trace} width={14} color={AI.glow} /></g>}
      {dots}
      <H.Ball w0={ballW0} hops={hops} start={ballStart} blind blindEnd={ballBlindEnd} opacity={ballO} r={26} />
      {over}
    </Chart>
  );
};

// ---------- hook ----------
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const H = useH();
  const a0 = at(scene, 0, 0.62);
  const k = ease(f, a0, 14);
  return (
    <>
      <Bg /><Chip /><Headline />
      <PushIn frames={30} origin="540px 650px"><Photo /></PushIn>
      <Base ballStart={-10} dots={<H.VDot w={0} e={45} start={-100} r={14} ls={46} />} />
      {f >= a0 && (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <g opacity={ease(f, a0, 8) * (1 - ease(f, scene.frames - 12, 10))}>
            <path d={`M${LX(0) + 36} 1020 L${LX(0) + 36 + (LX(4) - LX(0) - 80) * k} 1020`} stroke={GOLD} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />
            <path d={`M${LX(0) + 36 + (LX(4) - LX(0) - 80) * k - 40} 984 L${LX(0) + 36 + (LX(4) - LX(0) - 80) * k} 1020 L${LX(0) + 36 + (LX(4) - LX(0) - 80) * k - 40} 1056`} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={k} />
            <text x={(LX(0) + LX(4)) / 2 + 20} y={985} textAnchor="middle" fontSize={78} fontWeight={900} fill={GOLD} stroke={AI.bg0} strokeWidth={10} paintOrder="stroke">{t.step}</text>
          </g>
        </svg>
      )}
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={a0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

// ---------- guess chips ----------
const Icon: React.FC<{ k: number; col: string }> = ({ k, col }) => (
  <svg width={210} height={154} viewBox="0 0 150 110" style={{ overflow: 'visible' }}>
    <path d="M10 20 Q75 160 140 20" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 6px ${col})` }} />
    {k === 2 && <path d="M30 50 Q72 -14 112 50" fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="9 9" strokeLinecap="round" />}
    <circle cx={k === 0 ? 75 : k === 1 ? 38 : 114} cy={k === 0 ? 77 : k === 1 ? 56 : 52} r={13} fill={GOLD} stroke="#fff" strokeWidth={3} />
  </svg>
);
const CHIP_COL = [AI.glow, BLUE, GOLD];
const Chips: React.FC<{ starts: number[]; scales?: number[]; state?: ('idle' | 'right' | 'wrong')[] }> = ({ starts, scales = [1, 1, 1], state = ['idle', 'idle', 'idle'] }) => {
  const f = useCurrentFrame();
  const t = useT();
  const zh = useLang() === 'zh';
  return (
    <>
      {t.chips.map((txt, i) => {
        if (f < starts[i]) return null;
        const st = state[i];
        return (
          <div key={i} style={{ position: 'absolute', left: 40 + i * 340, top: 470, width: 320, height: 340, boxSizing: 'border-box', borderRadius: 36, background: 'rgba(14,20,66,0.95)', border: `7px solid ${CHIP_COL[i]}`, boxShadow: `0 0 30px ${CHIP_COL[i]}66`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
            transform: `scale(${pop(f, starts[i]) * scales[i]})`, opacity: st === 'wrong' ? 0.35 : 1 }}>
            <Icon k={i} col={CHIP_COL[i]} />
            <div style={{ fontSize: zh ? 54 : 44, fontWeight: 900, color: '#fff', textAlign: 'center', lineHeight: 1.1 }}>{txt}</div>
            {st === 'right' && <div style={{ position: 'absolute', right: -18, top: -22, width: 80, height: 80, borderRadius: 40, background: C.primary, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #fff' }}>✓</div>}
            {st === 'wrong' && <div style={{ position: 'absolute', right: -18, top: -22, width: 80, height: 80, borderRadius: 40, background: ERR, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid #fff' }}>✕</div>}
          </div>
        );
      })}
    </>
  );
};

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const H = useH();
  const starts = [0.02, 0.2, 0.38].map((x) => at(scene, 0, x));
  const pf = f - at(scene, 0, 0.58);
  return (
    <>
      <Bg /><Chip /><Headline />
      <Photo o={1 - 0.7 * ease(f, 0, 8)} />
      <Chips starts={starts} scales={[0, 1, 2].map((i) => choicePulse(pf, i))} />
      <Base dots={<H.VDot w={0} e={45} start={-100} r={14} ls={46} />} />
      <Sequence from={at(scene, 0, 0.58)} layout="none"><CommentBubble text={t.guess} choices={3} y={1100} /></Sequence>
      {starts.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.3} />)}
    </>
  );
};

// ---------- aha ----------
const RuleRows: React.FC<{ starts: number[]; cur: number; o?: number }> = ({ starts, cur, o = 1 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const cols = [BLUE, AI.glow, ERR];
  const zh = useLang() === 'zh';
  const H = useH();
  return (
    <>
      {t.rows.map((txt, i) => {
        if (f < starts[i]) return null;
        const on = cur === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: 462 + i * 132, width: 960, height: 112, boxSizing: 'border-box', borderRadius: 56, background: on ? 'rgba(30,44,120,0.98)' : 'rgba(14,20,66,0.94)', border: `${on ? 8 : 5}px solid ${cols[i]}`, boxShadow: on ? `0 0 34px ${cols[i]}99` : undefined,
            display: 'flex', alignItems: 'center', gap: 26, padding: '0 40px', fontSize: zh ? 58 : 58, fontWeight: 900, color: i === 2 ? '#ff8f8f' : i === 1 ? AI.glow : '#fff', whiteSpace: 'nowrap', opacity: o * ease(f, starts[i], 6), transform: `scale(${pop(f, starts[i]) * (on ? 1.03 : 1)})` }}>
            {i === 0 ? <H.Eye size={92} color={BLUE} /> : <span style={{ width: 92, textAlign: 'center' }}>{i === 1 ? '✓' : '✕'}</span>}
            {txt}
          </div>
        );
      })}
    </>
  );
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = useH();
  const [l1, l2, l3] = [1, 2, 3].map((i) => at(scene, i));
  // L0: viewer-only trace of the valley
  const tr0 = 4;
  const trace = f < tr0 ? 0 : f < 62 ? ((f - tr0) / 58) * 3 : Math.min(8, 3 + ((f - 62) / 38) * 5);
  const traceOn = f < l1 - 8;
  const traceO = 1 - ease(f, l1 - 18, 10);
  const fogO = f < l1 ? 1 - 0.45 * (1 - ease(f, l1 - 18, 10)) : 1;
  const zeroAt = 60, climbAt = 80;
  // rows
  const rs = [at(scene, 1, 0.08), at(scene, 1, 0.45), at(scene, 1, 0.72)];
  const cur = f < l3 ? (f >= l2 ? 1 : -1) : 2;
  // L2/L3 beats
  const w4 = at(scene, 2, 0.4), five = at(scene, 2, 0.52), hop = at(scene, 2, 0.72);
  const pk = at(scene, 3, 0.1), pk2 = at(scene, 3, 0.28), n45 = at(scene, 3, 0.5), n125 = at(scene, 3, 0.64), stop = at(scene, 3, 0.9);
  const windows = [{ w: 0, start: -100 }, { w: 4, start: w4 }, { w: 8, start: pk2 }];
  const dots = (
    <>
      <H.VDot w={0} e={45} start={-100} r={14} ls={46} flashAt={[n45]} />
      {f >= w4 - 2 && <H.VDot w={4} e={5} start={w4} label="5" labelAt={five} r={14} ls={50} />}
      {f >= n125 - 12 && <H.VDot w={8} e={125} start={n125 - 12} label="125" labelAt={n125} r={14} ls={46} flashAt={[n125]} />}
    </>
  );
  const over = (
    <>
      {f >= at(scene, 2, 0.3) && f < l3 && <rect x={LX(0) - 10} y={LY(45) - 64} width={20} height={128} rx={8} fill="#8a92b8" opacity={ease(f, at(scene, 2, 0.3), 8)} style={{ filter: 'drop-shadow(0 0 6px #8a92b8)' }} />}
      <H.Peek a={0} b={4} e={45} start={at(scene, 2, 0.3)} end={hop} color={SOFT} />
      <H.Peek a={4} b={0} e={5} start={pk} color={SOFT} rise={60} />
      <H.Peek a={4} b={8} e={5} start={pk2} color={SOFT} rise={60} />
    </>
  );
  return (
    <>
      <Bg /><Chip /><Headline />
      <Photo o={f < l1 ? 1 - 0.7 * ease(f, l1 - 14, 12) : 0.3} />
      <RuleRows starts={rs} cur={cur} />
      <Base windows={windows} fogO={fogO} trace={traceOn ? trace : undefined} traceO={traceO} dots={dots} ballW0={0} hops={[{ a: 0, b: 4, start: hop, dur: 22, arc: 130 }]} over={over} />
      <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
        {f >= zeroAt && f < l1 - 6 && <text x={LX(3)} y={LY(0) - 56} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff" stroke={AI.bg0} strokeWidth={9} paintOrder="stroke" opacity={ease(f, zeroAt, 8) * (1 - ease(f, l1 - 14, 8))} style={{ filter: `drop-shadow(0 0 12px ${AI.glow})` }}>0</text>}
        {f >= climbAt && f < l1 - 6 && <text x={LX(6.1)} y={LY(60)} textAnchor="middle" fontSize={90} fontWeight={900} fill={GOLD} opacity={ease(f, climbAt, 8) * (1 - ease(f, l1 - 14, 8))} transform={`translate(0 ${-10 * Math.sin((f - climbAt) / 5)})`}>↑</text>}
        {f >= stop && (
          <g transform={`translate(${LX(4) - 28} ${LY(5) - 190}) scale(${pop(f, stop)})`}>
            <rect x={-6} y={-6} width={0} height={0} />
          </g>
        )}
      </svg>
      <H.Cross x={LX(0) + 6} y={LY(5) - 120} start={at(scene, 3, 0.52)} size={70} />
      <H.Cross x={LX(8) - 8} y={LY(5) - 120} start={at(scene, 3, 0.78)} size={70} />
      {f >= stop && <div style={{ position: 'absolute', left: LX(4) - 24, top: LY(5) - 215, transform: `scale(${pop(f, stop)})`, transformOrigin: '50% 100%' }}><H.Flag size={130} color={ERR} /></div>}
      {/* sfx */}
      <Sfx at={zeroAt} src={SFX.click} volume={0.25} />
      <Sfx at={climbAt} src={SFX.click} volume={0.25} />
      {rs.map((s, i) => <Sfx key={i} at={s} src={SFX.click} volume={0.28} />)}
      <Sfx at={at(scene, 2, 0.3)} src={SFX.whoosh} volume={0.2} />
      <Sfx at={w4} src={SFX.click} volume={0.25} />
      <Sfx at={hop} src={SFX.whoosh} volume={0.3} />
      <Sfx at={pk} src={SFX.click} volume={0.25} />
      <Sfx at={pk2} src={SFX.click} volume={0.25} />
      <Sfx at={n125} src={SFX.click} volume={0.25} />
      <Sfx at={stop} src={SFX.buzz} volume={0.25} />
      <Sfx at={Math.max(0, scene.frames - 26)} src={SFX.riser} volume={0.3} />
    </>
  );
};

// ---------- reveal ----------
const Mini: React.FC<{ x: number; kind: 'big' | 'small'; label: string; start: number; f: number }> = ({ x, kind, label, start, f }) => {
  const pt = (t: number) => ({ x: 30 + 420 * t, y: 70 * (1 - t) ** 2 + 880 * (1 - t) * t + 70 * t * t });
  const a = pt(0.12), b = pt(0.88);
  const hopT = ease(f, start + 14, 26);
  const col = kind === 'big' ? GOLD : BLUE;
  return (
    <div style={{ position: 'absolute', left: x, top: 470, width: 480, height: 340, borderRadius: 32, background: 'rgba(14,20,66,0.95)', border: `6px solid ${col}`, boxShadow: `0 0 28px ${col}66`, opacity: ease(f, start, 8), transform: `scale(${0.94 + 0.06 * pop(f, start)})`, overflow: 'hidden' }}>
      <svg width={480} height={340} viewBox="0 0 480 340">
        <text x={240} y={62} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{label}</text>
        <path d="M30 90 Q240 460 450 90" fill="none" stroke={AI.glow} strokeWidth={8} strokeLinecap="round" transform="translate(0 20)" />
        <g transform="translate(0 20)">
          {kind === 'big' ? (
            <>
              <path d={`M${a.x} ${a.y} Q240 0 ${b.x} ${b.y}`} fill="none" stroke={GOLD} strokeWidth={7} strokeDasharray="12 12" strokeLinecap="round" pathLength={1} style={{ strokeDashoffset: 0 }} opacity={hopT} />
              <circle cx={hopT < 1 ? a.x + (b.x - a.x) * hopT : b.x} cy={hopT < 1 ? a.y + (b.y - a.y) * hopT - Math.sin(Math.PI * hopT) * 74 : b.y} r={18} fill={GOLD} stroke="#fff" strokeWidth={4} />
              <circle cx={a.x} cy={a.y} r={10} fill="#fff" opacity={0.6} />
            </>
          ) : (
            range(12).map((i) => { const p = pt(0.05 + i * 0.034); const s = start + 14 + i * 8; return f >= s ? <circle key={i} cx={p.x} cy={p.y} r={i === 11 || f < s + 8 ? 13 : 9} fill={i === 11 ? GOLD : AI.glow} stroke="#fff" strokeWidth={3} /> : null; })
          )}
        </g>
      </svg>
    </div>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const H = useH();
  const pop0 = at(scene, 0, 0.05), lift = at(scene, 0, 0.12), ringAt = at(scene, 0, 0.6), chime = at(scene, 0, 0.95);
  const l1 = at(scene, 1);
  const zhSplit = useLang() === 'zh';
  const m1 = at(scene, 1, 0.02), m2 = at(scene, 1, zhSplit ? 0.5 : 0.27), care = zhSplit ? at(scene, 2, 0.4) : at(scene, 1, 0.72);
  const hops = [0, 1, 2].map((i) => ({ a: i, b: i + 1, start: care + i * 17, dur: 15, arc: 46 }));
  const done = care + 3 * 17 + 4;
  const showChips = f < l1 - 4;
  const dots = (
    <>
      {range(9).map((w) => (
        <H.VDot key={w} w={w} e={E5(w)} start={w === 0 || w === 4 || w === 8 ? -100 : lift + 4 + w * 5} r={w === 3 ? 15 : 12} ls={w === 3 ? 56 : 44} label={w === 3 ? '0' : w === 0 || w === 4 || w === 8 ? undefined : null} ring={w === 3 ? ringAt : undefined} labelColor={w === 3 ? GOLD : undefined} />
      ))}
      {f >= done && <text x={LX(3) + 34} y={LY(0) - 70} fontSize={70} fontWeight={900} fill={C.primary} stroke={AI.bg0} strokeWidth={9} paintOrder="stroke" opacity={ease(f, done, 8)}>✓</text>}
    </>
  );
  const arcK = ease(f, lift + 8, 20) * (1 - ease(f, l1 - 6, 8));
  const over = (
    <path d={`M${LX(0) + 20} ${LY(45) - 20} Q${LX(2)} ${LY(45) - 230} ${LX(4) - 10} ${LY(5) - 26}`} fill="none" stroke={GOLD} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" opacity={arcK} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
  );
  return (
    <>
      <Bg /><Chip /><Headline />
      <Photo o={0.3} />
      {showChips && <Chips starts={[-100, -100, -100]} scales={[1, 1, 1 + 0.15 * pop(f, pop0)]} state={f >= pop0 ? ['wrong', 'wrong', 'right'] : ['idle', 'idle', 'idle']} />}
      {f >= l1 - 4 && (
        <>
          <Mini x={40} kind="big" label={useT().big} start={m1} f={f} />
          <Mini x={560} kind="small" label={useT().small} start={m2} f={f} />
        </>
      )}
      <Base windows={[{ w: 0, start: -100 }, { w: 4, start: -100 }, { w: 8, start: -100 }]} fogLift={lift} ballW0={4} ballBlindEnd={lift + 4} ballO={1 - ease(f, l1 - 4, 8)} dots={dots} over={over} />
      {f >= care - 2 && (
        <Chart>
          <H.Ball w0={0} hops={hops} start={care - 2} r={26} />
        </Chart>
      )}
      <Sfx at={pop0} src={SFX.click} volume={0.3} />
      <Sfx at={lift} src={SFX.whoosh} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={650} start={chime} seed={61} />
      <Sfx at={l1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={m1 + 14} src={SFX.click} volume={0.25} />
      {range(12).map((i) => <Sfx key={i} at={m2 + 14 + i * 8} src={SFX.click} volume={0.12} />)}
      {hops.map((h, i) => <Sfx key={`h${i}`} at={h.start} src={SFX.click} volume={0.28} />)}
    </>
  );
};

// ---------- end: back to the hook layout ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const H = useH();
  return (
    <>
      <Bg /><Chip /><Headline />
      <Photo />
      <Base dots={<H.VDot w={0} e={45} start={-100} r={14} ls={46} />} />
      <div style={{ opacity: fadeTo(f, scene.frames - 16, 0, 12) }}>
        <CtaPill start={at(scene, 0)} y={1150} text={t.cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const DownhillShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the blindfolded hiker with a scan line, then the dark valley with the ball and two hop arrows. No marked bottom. */
export const DownhillCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const t = T[lang];
  const zh = lang === 'zh';
  const X = (w: number) => 110 + w * 140, Y = (e: number) => 1590 - (e / 50) * 250;
  const curve = range(61).map((i) => { const w = i / 10; return `${i ? 'L' : 'M'}${X(w).toFixed(1)} ${Y(E5(w)).toFixed(1)}`; }).join(' ');
  const hopArc = (a: number, b: number) => `M${X(a)} ${Y(E5(a)) - 30} Q${X((a + b) / 2)} ${Y(E5((a + b) / 2)) - 190} ${X(b)} ${Y(E5(b)) - 30}`;
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: zh ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 140, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 52, fontWeight: 900 }}>{t.badge}</div>
        </div>
        <div style={{ position: 'absolute', left: 60, top: 270, width: 960, height: 780, borderRadius: 40, overflow: 'hidden', boxShadow: `0 0 50px ${AI.glow}44` }}>
          <Img src={staticFile(`${SLUGS[lang]}/hiker.jpg`)} style={{ width: 960, height: 780, objectFit: 'cover', objectPosition: '50% 8%' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 10, background: AI.glow, boxShadow: `0 0 30px 8px ${AI.glow}` }} />
        </div>
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1070, textAlign: 'center', fontSize: zh ? 150 : 128, fontWeight: 900, lineHeight: 1.05, color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
          {t.cover[0]}<span style={{ color: GOLD }}>{t.cover[1]}</span>{t.cover[2]}
        </div>
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={curve} fill="none" stroke={AI.glow} strokeWidth={14} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 14px ${AI.glow})` }} />
          <path d={hopArc(0.5, 1.9)} fill="none" stroke={GOLD} strokeWidth={9} strokeDasharray="16 14" strokeLinecap="round" />
          <path d={hopArc(1.9, 3.3)} fill="none" stroke={GOLD} strokeWidth={9} strokeDasharray="16 14" strokeLinecap="round" />
          <circle cx={X(0.5)} cy={Y(E5(0.5))} r={30} fill={GOLD} stroke="#fff" strokeWidth={5} style={{ filter: `drop-shadow(0 0 20px ${GOLD})` }} />
        </svg>
      </AIPanel>
    </LangCtx.Provider>
  );
};
