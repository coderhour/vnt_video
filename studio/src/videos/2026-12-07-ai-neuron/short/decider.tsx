// "The Math Inside AI" ep 4 short, "Go or stay?" (1080x1920, ~37 s), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-07-ai-neuron-zh/short/Short.tsx): text in T, every in-scene timing from at().
// The day (verify.py TRY2): no sun 0 x 3 = 0, homework 1 x 4 = 4, 3 friends 3 x 2 = 6 -> 10 (go!), then rain 1 x -5 = -5 -> 5 < 6 -> stay.
// Format: an everyday dilemma (no maths on screen yet), a binary GO / STAY guess, a fake-out in the aha (the score passes 6, GO lights, rain drops it).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { AI, AIPanel } from '../../../lib/AIView';
import { NUNITO, ZH_FONT } from '../../../lib/fonts';
import { AMBER, CheckSvg, GREEN, Icon, RED } from '../Composition';

export type Lang = 'en' | 'zh';
const SLUGS = { en: '2026-12-07-ai-neuron', zh: '2026-12-07-ai-neuron-zh' };
const CHIME_SRC = staticFile('brand/sfx/fs-817466.mp3');

const T = {
  en: {
    badge: 'Math Inside AI', head: 'Go or stay?', go: 'GO', stay: 'STAY', guess: 'Comment your guess!', header: 'fact × weight, then add',
    marker: '6 or more = GO', just: "It's just ADDING?", cta: 'Practice more at vantee.ai',
  },
  zh: {
    badge: 'AI里的数学', head: '去，还是不去？', go: '去', stay: '不去', guess: '评论你的猜测！', header: '情况 × 权重，再相加',
    marker: '6分或以上 = 去', just: '原来只是加法？', cta: '练习更多题，就在 vantee.ai',
  },
};
const LangCtx = React.createContext<Lang>('en');
const useLang = () => React.useContext(LangCtx);
const useT = () => T[useLang()];
const IC = { cw: '#fff' };
void IC;

const photoSrc = (lang: Lang, rain: boolean) => staticFile(`${SLUGS[lang]}/${rain ? 'park-rain.jpg' : 'park.jpg'}`);

// ---------- pieces ----------
const Chip: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: 258, display: 'flex', justifyContent: 'center' }}>
    <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 36px', fontSize: 46, fontWeight: 900 }}>{useT().badge}</div>
  </div>
);

const Rain: React.FC<{ w: number; h: number; o: number; f: number }> = ({ w, h, o, f }) => (
  <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
    {range(46).map((i) => {
      const x = (i * 137) % w;
      const sp = 26 + ((i * 7) % 14);
      const y = ((f * sp + i * 97) % (h + 80)) - 40;
      return <line key={i} x1={x} y1={y} x2={x - 9} y2={y + 42} stroke="#fff" strokeWidth={3} strokeLinecap="round" />;
    })}
  </svg>
);

/** The park photo (sunny, crossfading to rainy by `rain`) in a rounded box; streaks at `streak` opacity. */
const PhotoBox: React.FC<{ x: number; y: number; w: number; h: number; rain: number; streak: number; f: number; r?: number; focus?: string; children?: React.ReactNode }> = ({ x, y, w, h, rain, streak, f, r = 34, focus = '50% 62%', children }) => {
  const lang = useLang();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden', boxShadow: '0 14px 44px rgba(20,20,70,0.35)' }}>
      <Img src={photoSrc(lang, false)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, objectFit: 'cover', objectPosition: focus }} />
      <Img src={photoSrc(lang, true)} style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, objectFit: 'cover', objectPosition: focus, opacity: rain }} />
      <Rain w={w} h={h} o={streak} f={f} />
      {children}
    </div>
  );
};

const FACT_X = [230, 540, 850];
const Fact: React.FC<{ i: number; k: 'rain' | 'book' | 'friend'; at: number; f: number }> = ({ i, k, at: s, f }) => {
  if (f < s) return null;
  return (
    <div style={{ position: 'absolute', left: FACT_X[i] - 80, top: 930, width: 160, height: 150, borderRadius: 34, background: 'rgba(255,255,255,0.92)', boxShadow: '0 8px 26px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})` }}>
      <Icon k={k} size={110} n={k === 'friend' ? 3 : 1} />
    </div>
  );
};

const Headline: React.FC<{ y?: number }> = ({ y = 400 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontSize: 84, fontWeight: 900, color: '#fff', textShadow: '0 4px 20px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6)' }}>{useT().head}</div>
);

// ---------- hook ----------
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rainK = ease(f, 4, 20);
  const s = [at(scene, 0, 0.08), at(scene, 0, 0.3), at(scene, 0, 0.52)];
  return (
    <>
      <Chip />
      <PushIn frames={30} origin="540px 730px">
        <PhotoBox x={40} y={380} w={1000} h={700} rain={rainK} streak={0.3 * ease(f, 4, 12)} f={f} />
        <Headline />
        <Fact i={0} k="rain" at={s[0]} f={f} />
        <Fact i={1} k="book" at={s[1]} f={f} />
        <Fact i={2} k="friend" at={s[2]} f={f} />
      </PushIn>
      <Sfx at={4} src={SFX.whoosh} volume={0.2} />
      {s.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.3} />)}
    </>
  );
};

// ---------- guess ----------
const Choice: React.FC<{ x: number; w: number; color: string; scale: number; at: number; f: number; children: React.ReactNode }> = ({ x, w, color, scale, at: s, f, children }) => (
  <div style={{ position: 'absolute', left: x, top: 1110, width: w, height: 150, borderRadius: 40, boxSizing: 'border-box', border: `8px solid ${color}`, background: C.card, color, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', transform: `scale(${scale * pop(f, s)})`, opacity: f >= s ? 1 : 0 }}>{children}</div>
);

const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const fx = (f + 24) * 1; // rain keeps falling
  return (
    <>
      <Chip />
      <PhotoBox x={40} y={380} w={1000} h={700} rain={1} streak={0.3} f={fx} />
      <Headline />
      <Fact i={0} k="rain" at={-1} f={f} />
      <Fact i={1} k="book" at={-1} f={f} />
      <Fact i={2} k="friend" at={-1} f={f} />
      <Choice x={100} w={380} color={GREEN} scale={choicePulse(f, 0)} at={0} f={f}>{t.go}</Choice>
      <Choice x={540} w={380} color={C.amber} scale={choicePulse(f, 1)} at={4} f={f}>{t.stay}</Choice>
      <Sfx at={0} src={SFX.click} volume={0.3} />
      <Sfx at={4} src={SFX.click} volume={0.3} />
      <Sequence from={at(scene, 0, 0.5)} layout="none"><CommentBubble text={t.guess} choices={2} y={700} /></Sequence>
    </>
  );
};

// ---------- the decider (cards + score + switch) ----------
const PXL = 40, PYT = 360, PWD = 1000, PHT = 940;
const CARD_Y = [590, 730, 870, 1010];
const CARD_X = 60, CARD_W = 580, CARD_H = 120;
const KINDS: { k: 'sun' | 'book' | 'friend' | 'rain'; n?: number; v: number; w: number }[] = [{ k: 'sun', v: 0, w: 3 }, { k: 'book', v: 1, w: 4 }, { k: 'friend', n: 3, v: 3, w: 2 }, { k: 'rain', v: 1, w: -5 }];
const INF = 1e9;

type D = {
  cardAt: number[]; valAt: number[]; prodAt: number[]; dim0?: number; rainShake?: number; pulse?: number[];
  readout: string; readoutOp?: number; markerAt: number; markerText?: string; markerColor?: string;
  go: number; stay: number; goFlick?: boolean; arrow?: number; photoMorph: number; header: number;
};

const Decider: React.FC<{ f: number; d: D }> = ({ f, d }) => {
  const t = useT();
  const lang = useLang();
  void lang;
  const m = d.photoMorph;
  const px = 40 + (60 - 40) * m, py = 380 + (375 - 380) * m, pw = 1000 + (960 - 1000) * m, ph = 700 + (180 - 700) * m;
  const goOp = d.goFlick ? 0.35 + 0.65 * (Math.sin(f * 1.1) > 0 ? 1 : 0) : 1;
  return (
    <>
      <div style={{ position: 'absolute', left: PXL, top: PYT + (1 - m) * 1000, width: PWD, height: PHT, borderRadius: 40, background: `radial-gradient(120% 120% at 70% 40%, ${AI.bg1} 0%, ${AI.bg0} 62%)`, boxShadow: '0 14px 44px rgba(20,20,70,0.35)' }} />
      <PhotoBox x={px} y={py} w={pw} h={ph} rain={1} streak={0.3 * (1 - m)} f={f + 48} r={m > 0.5 ? 24 : 34} focus="50% 60%" />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 490, display: 'flex', justifyContent: 'center', opacity: ease(f, d.header, 8) }}>
        <div style={{ background: 'rgba(8,10,44,0.9)', borderRadius: 999, padding: '2px 34px', fontSize: 44, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>{t.header}</div>
      </div>
      {KINDS.map((c, i) => {
        const a = ease(f, d.cardAt[i], 12);
        if (f < d.cardAt[i]) return null;
        const rain = i === 3;
        const dim = i === 0 && d.dim0 !== undefined ? 1 - 0.5 * ease(f, d.dim0, 8) : 1;
        const shake = rain && d.rainShake !== undefined && f >= d.rainShake && f < d.rainShake + 18 ? Math.sin((f - d.rainShake) * 2.2) * 10 * (1 - (f - d.rainShake) / 18) : 0;
        const drop = rain ? (1 - ease(f, d.cardAt[i], 10)) * -160 : 0;
        const pul = d.pulse && rain ? d.pulse.reduce((s, p) => s + (f >= p && f < p + 12 ? 0.07 * Math.sin(((f - p) / 12) * Math.PI) : 0), 0) : 0;
        const vOn = f >= d.valAt[i], pOn = f >= d.prodAt[i];
        const col = rain ? RED : AI.glow;
        return (
          <div key={i} style={{ position: 'absolute', left: CARD_X + shake, top: CARD_Y[i] + drop, width: CARD_W, height: CARD_H, borderRadius: 30, boxSizing: 'border-box', background: 'rgba(24,34,100,0.95)', border: `4px solid ${col}${rain ? '' : 'aa'}`, boxShadow: `0 0 30px ${col}66`, opacity: a * dim, transform: `translateX(${(1 - a) * -60}px) scale(${1 + pul})` }}>
            <div style={{ position: 'absolute', left: 16, top: 12, width: 150, display: 'flex', alignItems: 'center' }}><Icon k={c.k} size={94} n={c.n} /></div>
            <div style={{ position: 'absolute', left: 176, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', color: '#fff' }}>
              <span style={{ display: 'inline-block', minWidth: 40, textAlign: 'center', transform: `scale(${vOn ? pop(f, d.valAt[i]) : 1})`, color: vOn ? '#fff' : '#6b78c8' }}>{vOn ? c.v : '_'}</span>
              <span style={{ color: '#9fb0ff', margin: '0 12px' }}>×</span>
              <span style={{ color: rain ? RED : AI.glow }}>{c.w < 0 ? `−${-c.w}` : c.w}</span>
            </div>
            {pOn && (
              <div style={{ position: 'absolute', right: 18, top: 0, bottom: 0, display: 'flex', alignItems: 'center', fontSize: 68, fontWeight: 900, color: rain ? RED : '#fff', opacity: ease(f, d.prodAt[i], 8), transform: `translateX(${(1 - ease(f, d.prodAt[i], 10)) * -50}px)` }}>
                <span style={{ color: '#9fb0ff', marginRight: 8 }}>=</span>{c.v * c.w < 0 ? `−${-c.v * c.w}` : c.v * c.w}
              </div>
            )}
          </div>
        );
      })}
      {/* score + marker + switch */}
      <div style={{ position: 'absolute', left: 680, top: 590, width: 340, height: 170, display: 'flex', alignItems: 'center', fontWeight: 900, opacity: d.readoutOp ?? 1 }}>
        <span style={{ fontSize: 72, color: '#9fb0ff', marginRight: 14 }}>=</span>
        <span style={{ fontSize: 150, color: AI.glow, textShadow: `0 0 40px ${AI.glow}` }}>{d.readout}</span>
      </div>
      {f >= d.markerAt && (
        <div style={{ position: 'absolute', left: 680, top: 770, width: 340, opacity: ease(f, d.markerAt, 8) }}>
          <div style={{ height: 0, borderTop: `6px dashed ${d.markerColor ?? AMBER}`, width: 320 * ease(f, d.markerAt, 12) }} />
          <div style={{ marginTop: 6, fontSize: 44, fontWeight: 900, color: d.markerColor ?? AMBER, whiteSpace: 'nowrap', transform: `scale(${d.markerText ? 1 : 1})`, transformOrigin: '0 0' }}>{d.markerText ?? t.marker}</div>
        </div>
      )}
      <div style={{ position: 'absolute', left: 680, top: 860, width: 240, height: 96, borderRadius: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 60, fontWeight: 900, background: d.go > 0.5 ? GREEN : 'transparent', border: `5px solid ${GREEN}`, color: d.go > 0.5 ? '#fff' : `${GREEN}88`, opacity: (d.go > 0.5 ? 1 : 0.5) * goOp, boxShadow: d.go > 0.5 ? `0 0 34px ${GREEN}` : undefined, transform: `scale(${d.go > 0.5 ? 1 : 0.95})` }}>{t.go}{d.go > 0.5 && <CheckSvg size={52} color="#fff" />}</div>
      <div style={{ position: 'absolute', left: 680, top: 975, width: 240, height: 96, borderRadius: 48, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: d.stay > 0.5 ? AMBER : 'transparent', border: `5px solid ${AMBER}`, color: d.stay > 0.5 ? AI.bg0 : `${AMBER}88`, opacity: d.stay > 0.5 ? 1 : 0.5, boxShadow: d.stay > 0.5 ? `0 0 34px ${AMBER}` : undefined, transform: `scale(${d.stay > 0.5 ? 1 + 0.0 : 0.95})` }}>{t.stay}</div>
      {d.arrow !== undefined && f >= d.arrow && (
        <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 645 1100 C 760 1160 880 1130 800 1080" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - ease(f, d.arrow, 20))} style={{ filter: `drop-shadow(0 0 8px ${RED})` }} />
          <path d="M 790 1100 L 802 1078 L 826 1092" fill="none" stroke={RED} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, d.arrow + 16, 6)} />
        </svg>
      )}
    </>
  );
};

const Fly: React.FC<{ f: number; from: [number, number]; to: [number, number]; at: number; text: string; color?: string }> = ({ f, from, to, at: s, text, color = '#fff' }) => {
  const k = ease(f, s, 16);
  if (f < s || k >= 1) return null;
  return <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * k, top: from[1] + (to[1] - from[1]) * k, transform: 'translate(-50%,-50%)', fontSize: 72, fontWeight: 900, color, opacity: 1 - 0.7 * k, textShadow: '0 0 20px rgba(0,0,0,0.6)' }}>{text}</div>;
};

const rowC = (i: number): [number, number] => [CARD_X + CARD_W - 60, CARD_Y[i] + CARD_H / 2];
const READ: [number, number] = [830, 675];

// ---------- aha ----------
const ahaT = (scene: Parameters<SceneComponent>[0]['scene']) => ({
  a1: at(scene, 1), a2: at(scene, 2), a3: at(scene, 3),
  v: [at(scene, 1, 0.1), at(scene, 1, 0.36), at(scene, 1, 0.58)], p: [at(scene, 1, 0.28), at(scene, 1, 0.52), at(scene, 1, 0.88)],
  ten: at(scene, 2, 0.36), six: at(scene, 2, 0.5), go: at(scene, 2, 0.88),
});

const aha = (scene: Parameters<SceneComponent>[0]['scene'], f: number): D => {
  const k = ahaT(scene);
  const count = ease(f, k.a2, k.ten - k.a2);
  const readout = f < k.a2 ? '?' : String(Math.round(10 * count));
  const rainAt = k.a3;
  return {
    photoMorph: ease(f, 0, 18), header: 16,
    cardAt: [10, 18, 26, rainAt], valAt: [k.v[0], k.v[1], k.v[2], INF], prodAt: [k.p[0], k.p[1], k.p[2], INF],
    dim0: k.v[0] + 22, rainShake: rainAt + 6, readout, markerAt: k.six, go: f >= k.go ? 1 : 0, stay: 0, goFlick: f >= rainAt + 8,
    // rain's value is shown with its weight: the card says 1 x -5 as it lands
  };
};

const Aha: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ahaT(scene);
  const d = aha(scene, f);
  d.valAt[3] = k.a3;
  return (
    <>
      <Decider f={f} d={d} />
      {[0, 1, 2].map((i) => <Fly key={i} f={f} from={rowC(i)} to={READ} at={k.a2 + i * 7} text={`${[0, 4, 6][i]}`} color={AI.glow} />)}
      <Sfx at={0} src={SFX.whoosh} volume={0.25} />
      {[10, 18, 26].map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />)}
      {k.p.map((t) => <Sfx key={t} at={t} src={SFX.click} volume={0.25} />)}
      {[0, 1, 2].map((i) => <Sfx key={`f${i}`} at={k.a2 + i * 7} src={SFX.click} volume={0.2} />)}
      <Sfx at={k.six} src={SFX.whoosh} volume={0.2} />
      <Sfx at={k.go} src={SFX.click} volume={0.3} />
      <Sfx at={k.a3} src={SFX.whoosh} volume={0.25} />
      <Sfx at={k.a3 + 6} src={SFX.buzz} volume={0.15} />
    </>
  );
};

// ---------- reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const lang = useLang();
  const hit = at(scene, 0, lang === 'zh' ? 0.8 : 0.84);
  const flyAt = at(scene, 0, 0.05);
  const c0 = at(scene, 0, 0.18), c1 = at(scene, 0, 0.5);
  const val = Math.round(10 - 5 * ease(f, c0, c1 - c0));
  const lt = at(scene, 0, 0.5);
  const l1 = at(scene, 1);
  const chime = at(scene, 0, 0.94);
  const stay = f >= hit ? 1 : 0;
  const d: D = {
    photoMorph: 1, header: -99, cardAt: [-99, -99, -99, -99], valAt: [-99, -99, -99, -99], prodAt: [-99, -99, -99, flyAt + 12],
    readout: String(val), markerAt: -99, markerText: f >= lt && f < hit + 4 ? '5 < 6' : undefined, markerColor: f >= lt && f < hit + 4 ? RED : undefined,
    go: stay ? 0 : 1, stay, pulse: [l1, l1 + 18], arrow: l1 + 22,
  };
  return (
    <>
      <Decider f={f} d={d} />
      <Fly f={f} from={rowC(3)} to={READ} at={flyAt} text="−5" color={RED} />
      <div style={{ position: 'absolute', left: PXL, width: PWD, top: 1160, display: 'flex', justifyContent: 'center', opacity: ease(f, c0, 8) * (1 - ease(f, hit - 6, 6)) }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap' }}>10 − 5 = <span style={{ color: AMBER }}>5</span></div>
      </div>
      {f >= hit && (
        <div style={{ position: 'absolute', left: 300, top: 1150, width: 480, height: 120, borderRadius: 40, boxSizing: 'border-box', background: AMBER, color: AI.bg0, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: `0 0 40px ${AMBER}`, transform: `scale(${pop(f, hit)})` }}>{t.stay}<CheckSvg size={64} color={AI.bg0} /></div>
      )}
      <Sfx at={flyAt} src={SFX.whoosh} volume={0.2} />
      <Sfx at={c0} src={SFX.click} volume={0.25} />
      <Sfx at={lt} src={SFX.click} volume={0.25} />
      <Sfx at={Math.max(0, hit - 31)} src={SFX.riser} volume={0.3} />
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME_SRC} volume={0.3} /></Sequence>
      <Confetti x={540} y={1210} start={chime} seed={31} />
      <Sfx at={l1} src={SFX.click} volume={0.25} />
      <Sfx at={l1 + 18} src={SFX.click} volume={0.25} />
    </>
  );
};

// ---------- end ----------
const End: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = useT();
  const cut = at(scene, 0, 0.5);
  const first = f < cut;
  const d: D = {
    photoMorph: 1, header: -99, cardAt: [-99, -99, -99, -99], valAt: [-99, -99, -99, -99], prodAt: [-99, -99, -99, -99], readout: '5', markerAt: -99, go: 0, stay: 1,
  };
  return (
    <>
      <Chip />
      {first ? (
        <>
          <Decider f={f} d={d} />
          <div style={{ position: 'absolute', left: PXL + 20, width: PWD - 40, top: 395, height: 150, borderRadius: 24, background: AI.bg0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: '#fff', opacity: ease(f, 0, 8), transform: `scale(${0.9 + 0.1 * pop(f, 0)})` }}>{t.just}</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ position: 'absolute', left: CARD_X + CARD_W - 140, top: CARD_Y[i] + CARD_H - 4, width: 110, height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: AI.glow, opacity: ease(f, 6 + i * 6, 6), textShadow: `0 0 16px ${AI.glow}` }}>+</div>
          ))}
        </>
      ) : (
        <>
          <PhotoBox x={40} y={380} w={1000} h={700} rain={0} streak={0} f={0} />
          <Headline />
        </>
      )}
      <div style={{ opacity: fadeTo(f, scene.frames - 20, 0, 14) }}>
        <CtaPill start={at(scene, 0, 0.55)} y={1150} text={t.cta} />
      </div>
      <Sfx at={0} src={SFX.whoosh} volume={0.2} />
      <Sfx at={cut} src={SFX.whoosh} volume={0.2} />
      {[0, 1, 2].map((i) => <Sfx key={i} at={6 + i * 6} src={SFX.click} volume={0.2} />)}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, guess: Guess, aha: Aha, reveal: Reveal, end: End };
const withLang = (lang: Lang) => Object.fromEntries(Object.entries(SCENES).map(([id, S]) => [id, ((p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>) as SceneComponent]));
const BY_LANG = { en: withLang('en'), zh: withLang('zh') };

export const DeciderShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={BY_LANG[lang]} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} /> : null;

/** Cover (1080x1920): the rainy park with the hook, the four cards and "= ?", no score, nothing lit. */
export const DeciderCover: React.FC<{ lang: Lang }> = ({ lang }) => {
  const zh = lang === 'zh';
  const rows = [{ k: 'sun' as const, v: '0 × 3' }, { k: 'book' as const, v: '1 × 4' }, { k: 'friend' as const, n: 3, v: '3 × 2' }, { k: 'rain' as const, v: '1 × −5' }];
  return (
    <LangCtx.Provider value={lang}>
      <AIPanel style={{ fontFamily: zh ? ZH_FONT : NUNITO }}>
        <div style={{ position: 'absolute', left: 40, top: 200, width: 1000, height: 700, borderRadius: 40, overflow: 'hidden' }}>
          <Img src={photoSrc(lang, true)} style={{ width: 1000, height: 700, objectFit: 'cover', objectPosition: '50% 60%' }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(5,8,30,0.88) 0%, rgba(5,8,30,0.2) 55%, transparent 100%)' }} />
          <div style={{ position: 'absolute', left: 40, bottom: 24, fontSize: 150, fontWeight: 900, lineHeight: 1.02, textShadow: '0 4px 24px rgba(0,0,0,0.8)' }}>
            {zh ? '去' : 'Go or'}<br /><span style={{ color: AMBER }}>{zh ? '还是不去？' : 'STAY?'}</span>
          </div>
        </div>
        {rows.map((r, i) => {
          const rain = r.k === 'rain';
          return (
            <div key={i} style={{ position: 'absolute', left: 50, top: 950 + i * 184, width: 640, height: 160, borderRadius: 36, boxSizing: 'border-box', background: 'rgba(24,34,100,0.95)', border: `5px solid ${rain ? RED : AI.glow + 'aa'}`, boxShadow: `0 0 34px ${rain ? RED : AI.glow}55`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 24px' }}>
              <div style={{ width: 170, display: 'flex', justifyContent: 'center' }}><Icon k={r.k} size={120} n={r.n} /></div>
              <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', color: rain ? RED : '#fff' }}>{r.v}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 722, top: 960, width: 8, height: 700, borderRadius: 4, background: AI.glow, boxShadow: `0 0 26px ${AI.glow}` }} />
        <div style={{ position: 'absolute', left: 750, top: 1150, fontSize: 200, fontWeight: 900, whiteSpace: 'nowrap', color: AI.glow, textShadow: `0 0 50px ${AI.glow}`, lineHeight: 1 }}><span style={{ fontSize: 100, color: '#9fb0ff', textShadow: 'none' }}>=</span> ?</div>
      </AIPanel>
    </LangCtx.Provider>
  );
};
