// "AMC 8 Formula Trap: socks" (pigeonhole), shared by the EN short (./Short.tsx) and the zh cut
// (../../2026-12-03-amc8-trap-socks-zh/short/Short.tsx). Numbers and claims: the compilation's content.py `pigeonhole`
// entry (checked by its verify.py: 3 socks can all differ, any 4 of 3 colours contain a pair).
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { FitTex, GC, LangCtx, type Lang } from '../../2026-12-02-amc8-all-formulas/scenes';

const CHIME = staticFile('2026-11-11-pythagorean-theorem/sfx/fs-541985.mp3'); // Freesound CC0, as the compilation
const BLUE = GC.cnt; // Counting & Probability group colour
const COLS = [C.red, C.blue, C.green];
const GREY = '#aab2c0';

// content.py pigeonhole: card tex, ex rows, trap wrong/right
const FORMULA = 'n + 1 \\text{ pigeons, } n \\text{ holes} \\Rightarrow \\text{two share}';
const ROWS = ['\\text{worst: } 1 + 1 + 1 = 3', '3 + 1'];
const WRONG = '2\\ \\text{(lucky)}';
const RIGHT = '4\\ \\text{(always)}';

const T = {
  en: {
    badge: 'AMC 8 Formulas', chip: 'AMC 8 · Formula Trap', num: 'Formula 24 of 29', nope: 'NOPE',
    title: <>Think it's <span style={{ color: C.red }}>2</span>?</>,
    q: <><b style={{ color: C.red }}>Red</b>, <b style={{ color: C.blue }}>blue</b>, <b style={{ color: C.green }}>green</b> socks. Grab how many for a <b style={{ color: C.violet }}>sure</b> pair?</>,
    bubble: 'Comment your answer!', holes: ['red', 'blue', 'green'], hole: (n: number) => `hole ${n}`,
    demo: '4 pigeons, 3 holes', socks: (n: number) => `${n} sock${n === 1 ? '' : 's'}`, noPair: 'no pair yet', pair: 'PAIR!',
    lucky: 'lucky', worst: 'worst case', why: 'Sure = even the worst case', answer: '4 socks', name: 'Pigeonhole principle',
    endTitle: <>All <span style={{ color: C.violet }}>29</span> formulas</>, endSub: '+ cheat sheet, in the full video', cta: undefined as string | undefined,
  },
  zh: {
    badge: 'AMC 8 公式', chip: 'AMC 8 · 公式陷阱', num: '29个公式之第24个', nope: '错！',
    title: <>你觉得是<span style={{ color: C.red }}>2</span>只？</>,
    q: <><b style={{ color: C.red }}>红</b><b style={{ color: C.blue }}>蓝</b><b style={{ color: C.green }}>绿</b>三色袜子，至少拿几只<b style={{ color: C.violet }}>保证</b>配对？</>,
    bubble: '评论你的答案！', holes: ['红', '蓝', '绿'], hole: (n: number) => `笼子${n}`,
    demo: '4只鸽子，3个笼子', socks: (n: number) => `${n}只袜子`, noPair: '还没有配对', pair: '配对！',
    lucky: '运气好', worst: '最坏情况', why: '保证 = 最坏情况也行', answer: '4只', name: '抽屉原理',
    endTitle: <><span style={{ color: C.violet }}>29</span>个公式</>, endSub: '+ 速查表，都在完整视频里', cta: '练习更多题，就在 vantee.ai',
  },
};

// where the key words fall in each language's lines (fraction of the line)
const W = {
  en: { nope: 0.84, demo: 0.3, eachColor: 0.6, noPair: 0.9, row1: 0.86, trapStrike: 0.36, why: 0.6, hit: 0.7, chime: 0.97 },
  zh: { nope: 0.88, demo: 0.35, eachColor: 0.5, noPair: 0.86, row1: 0.82, trapStrike: 0.42, why: 0.58, hit: 0.7, chime: 0.97 },
};

/** A sock (100 × 140 at scale 1), toe pointing right. */
const Sock: React.FC<{ color: string; scale?: number; mark?: string; style?: React.CSSProperties }> = ({ color, scale = 1, mark, style }) => (
  <svg width={100 * scale} height={140 * scale} viewBox="0 0 100 140" style={{ overflow: 'visible', ...style }}>
    <path d="M28 8 H66 V78 Q66 92 78 98 L90 104 Q102 112 96 126 Q90 138 72 134 L36 124 Q18 118 22 96 Z" fill={color} stroke="rgba(0,0,0,0.18)" strokeWidth={3} strokeLinejoin="round" />
    <rect x={26} y={4} width={42} height={18} rx={6} fill="#fff" opacity={0.55} />
    <rect x={28} y={34} width={38} height={7} rx={3} fill="#fff" opacity={0.35} />
    {mark && <text x={46} y={92} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{mark}</text>}
  </svg>
);

const Chip: React.FC<{ bg: string; size?: number; color?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, size = 56, color = '#fff', children, style }) => (
  <div style={{ background: bg, color, borderRadius: 999, padding: '10px 40px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.1)', ...style }}>{children}</div>
);

const Center: React.FC<{ y: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, style, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', ...style }}>{children}</div>
);

/** Red row = the trap (struck through from `strike`), green row = the fix. */
const RowBox: React.FC<{ tex: string; good?: boolean; strike?: number; y: number; style?: React.CSSProperties }> = ({ tex, good, strike = 0, y, style }) => (
  <div style={{ position: 'absolute', left: 90, top: y, width: 820, boxSizing: 'border-box', background: good ? '#f1fbf5' : '#fff5f5', border: `5px solid ${good ? C.green : C.red}`, borderRadius: 28, padding: '14px 36px', display: 'flex', alignItems: 'center', gap: 26, ...style }}>
    <div style={{ fontSize: 80, fontWeight: 900, color: good ? C.green : C.red, lineHeight: 1 }}>{good ? '✓' : '✗'}</div>
    <div style={{ position: 'relative' }}>
      <FitTex tex={tex} size={72} maxW={640} />
      {!good && <div style={{ position: 'absolute', left: -12, right: -12, top: '50%', height: 9, borderRadius: 4, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />}
    </div>
  </div>
);

// ---- the three holes (bins) -------------------------------------------------------------------------------------------
const BX = [80, 400, 720];
const BW = 280, BH = 250, BY = 620;
/** A sock or a pigeon dot that drops into bin `bin` at frame `t` (slot = its place in the bin). */
type Drop = { bin: number; t: number; slot: number; color: string; dot?: boolean; mark?: string };

const Bins: React.FC<{ lang: Lang; colored: number; drops: Drop[]; flash?: { bin: number; at: number }; glow?: number[]; showLabels?: boolean }> = ({ lang, colored, drops, flash, glow = [], showLabels = true }) => {
  const f = useCurrentFrame();
  const t = T[lang];
  return (
    <>
      {BX.map((x, i) => {
        const col = COLS[i];
        const border = colored > 0 ? `color-mix(in srgb, ${col} ${Math.round(colored * 100)}%, ${GREY})` : GREY;
        const fl = flash && flash.bin === i ? ease(f, flash.at, 6) : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: BY, width: BW, height: BH, boxSizing: 'border-box', borderRadius: '18px 18px 34px 34px', border: `8px solid ${border}`, borderTop: 'none', background: colored > 0 ? `color-mix(in srgb, ${col} ${Math.round(colored * 12)}%, #ffffff)` : '#fff', boxShadow: fl > 0 || glow[i] ? `0 0 0 ${10 * Math.max(fl, glow[i] ?? 0)}px ${C.amber}` : '0 6px 18px rgba(30,40,80,0.08)' }} />
            {showLabels && (
              <div style={{ position: 'absolute', left: x, width: BW, top: BY + BH + 14, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>
                <span style={{ position: 'absolute', left: 0, width: BW, opacity: 1 - colored, color: C.muted }}>{t.hole(i + 1)}</span>
                <span style={{ position: 'absolute', left: 0, width: BW, opacity: colored, color: col }}>{t.holes[i]}</span>
              </div>
            )}
          </div>
        );
      })}
      {drops.map((d, k) => {
        const p = ease(f, d.t, 12);
        if (p <= 0) return null;
        const x = BX[d.bin] + 30 + d.slot * 100;
        const y = BY + BH - 175 - (1 - p) * 320;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 3), transform: `rotate(${d.slot ? 14 : -8}deg)` }}>
            {d.dot ? (
              <div style={{ width: 96, height: 96, marginTop: 50, borderRadius: 999, background: C.violet, border: '6px solid #fff', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />
            ) : (
              <Sock color={d.color} scale={1.2} mark={d.mark} />
            )}
          </div>
        );
      })}
    </>
  );
};

// ---- scenes -----------------------------------------------------------------------------------------------------------
const makeScenes = (lang: Lang): Record<string, SceneComponent> => {
  const t = T[lang];
  const w = W[lang];

  const Hook: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const nope = at(scene, 0, w.nope);
    return (
      <>
        <Center y={270}><Chip bg={C.violet} size={52}>{t.chip}</Chip></Center>
        <div style={{ position: 'absolute', left: 40, width: 1000, top: 365, textAlign: 'center', fontSize: 104, fontWeight: 900, lineHeight: 1.15 }}>{t.title}</div>
        <Center y={505}><div style={{ fontSize: 48, fontWeight: 900, color: BLUE }}>{t.num}</div></Center>
        <PushIn frames={scene.frames} origin="540px 820px">
          <div style={{ position: 'absolute', left: 190, top: 640, transform: 'rotate(-10deg)' }}><Sock color={C.red} scale={3.2} /></div>
          <div style={{ position: 'absolute', left: 560, top: 660, transform: 'rotate(9deg)' }}><Sock color={C.blue} scale={3.2} /></div>
        </PushIn>
        <Sfx at={nope} src={SFX.buzz} volume={0.35} />
        <Center y={780} style={{ opacity: ease(f, nope, 4) }}>
          <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: 6 }}>{t.nope}</div>
        </Center>
      </>
    );
  };

  // the drawer: 9 socks, 3 of each colour (colour i pulses as choice i)
  const PILE: [number, number, number, number][] = [
    [0, 170, 650, -20], [1, 330, 620, 12], [2, 500, 660, -6], [1, 650, 640, 24], [0, 760, 700, -14],
    [2, 210, 800, 18], [0, 400, 790, -30], [2, 580, 810, 8], [1, 740, 830, -18],
  ];
  const QuestionBody: React.FC<{ start: number; pulse?: (i: number) => number }> = ({ start, pulse = () => 1 }) => {
    const f = useCurrentFrame();
    return (
      <>
        <div style={{ position: 'absolute', left: 50, top: 280, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: lang === 'en' ? 62 : 64, fontWeight: 800, lineHeight: 1.3, borderLeft: `14px solid ${BLUE}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{t.q}</div>
        <div style={{ position: 'absolute', left: 120, top: 600, width: 800, height: 470, boxSizing: 'border-box', borderRadius: 36, background: '#f3e6d3', border: '10px solid #c9a477', boxShadow: 'inset 0 10px 30px rgba(120,80,30,0.15)' }} />
        {PILE.map(([c, x, y, r], k) => (
          <div key={k} style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start + k * 3, 10), transform: `rotate(${r}deg) scale(${pulse(c)})` }}>
            <Sock color={COLS[c]} scale={1.25} />
          </div>
        ))}
      </>
    );
  };

  const Question: SceneComponent = () => (
    <>
      <QuestionBody start={6} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
    </>
  );

  const Think: SceneComponent = () => {
    const f = useCurrentFrame();
    return (
      <>
        <QuestionBody start={-100} pulse={(i) => choicePulse(f, i)} />
        <CommentBubble y={700} text={t.bubble} choices={3} />
      </>
    );
  };

  const Aha: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const a1 = at(scene, 1), a2 = at(scene, 2), a3 = at(scene, 3);
    // line 0: 4 pigeons into 3 holes
    const d0 = at(scene, 0, w.demo);
    const dots: Drop[] = [0, 1, 2, 3].map((k) => ({ bin: k % 3, slot: k === 3 ? 1 : 0, t: d0 + k * 16, color: C.violet, dot: true }));
    const dotFade = fadeTo(f, a1, 0, 8);
    // line 1: the bins become the colours, one sock each
    const colored = ease(f, a1 + 4, 14);
    const s0 = at(scene, 1, w.eachColor);
    const sockT = [s0, s0 + 13, s0 + 26];
    const socks: Drop[] = sockT.map((st, i) => ({ bin: i, slot: 0, t: st, color: COLS[i] }));
    const nSocks = sockT.filter((st) => f >= st).length;
    // line 2: the 4th sock hovers over every bin, then lands in red
    const hover = (f - a2) / 30; // seconds into line 2
    const land = at(scene, 2, 0.78);
    const hx = 80 + 30 + 320 * Math.min(2, Math.max(0, Math.floor(hover * 2.2)));
    const glow = [0, 1, 2].map((i) => (f >= a2 && f < land && Math.min(2, Math.floor(hover * 2.2)) >= i ? 0.6 : 0));
    const fourth: Drop = { bin: 0, slot: 1, t: land, color: C.red };
    // zoom onto the bins for line 2, back out for line 3
    const zoom = 1 + 0.1 * ease(f, a2, 12) - 0.1 * ease(f, a3 - 6, 10);
    const binsOut = fadeTo(f, a3, 0, 10);
    const strike = ease(f, at(scene, 3, w.trapStrike), 10);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        {dots.map((d, k) => <Sfx key={`d${k}`} at={d.t + 10} src={SFX.click} volume={0.26} />)}
        {sockT.map((st, k) => <Sfx key={`s${k}`} at={st + 10} src={SFX.click} volume={0.28} />)}
        <Sfx at={a2} src={SFX.whoosh} volume={0.25} />
        <Sfx at={land + 10} src={SFX.click} volume={0.3} />
        <Sfx at={a3 - 6} src={SFX.whoosh} volume={0.25} />
        <Sfx at={at(scene, 3, w.trapStrike)} src={SFX.buzz} volume={0.18} />
        {/* the formula card stays on top the whole scene */}
        <div style={{ position: 'absolute', left: 50, top: 280, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 30px', borderLeft: `14px solid ${BLUE}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 2, 12) }}>
          <FitTex tex={FORMULA} size={64} maxW={900} align="center" />
        </div>
        {/* readout under the formula: changes with every step */}
        <Center y={460} style={{ opacity: ease(f, d0 - 6, 8) * fadeTo(f, a1, 0, 6) }}><Chip bg={C.violet}>{t.demo}</Chip></Center>
        <Center y={460} style={{ opacity: ease(f, sockT[0] + 8, 6) * fadeTo(f, a2, 0, 6) }}>
          <Chip bg={C.ink}>{t.socks(Math.max(1, nSocks))}{f >= at(scene, 1, w.noPair) ? ` · ${t.noPair}` : ''}</Chip>
        </Center>
        <div style={{ opacity: binsOut }}>
          <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '540px 745px' }}>
            <Bins lang={lang} colored={colored} drops={[...(dotFade > 0 ? dots : []), ...socks, fourth]} flash={f < a1 ? { bin: 0, at: dots[3].t + 12 } : { bin: 0, at: land + 10 }} glow={glow} />
            {/* the 4th sock ("?") hovering above the bins */}
            {f >= a2 && f < land + 2 && (
              <div style={{ position: 'absolute', left: hx, top: 455 + 10 * Math.sin(f / 4), opacity: ease(f, a2, 6) }}>
                <Sock color={GREY} scale={1.2} mark="?" />
              </div>
            )}
            <Center y={480} style={{ opacity: ease(f, land + 10, 4) }}>
              <div style={{ transform: `rotate(-6deg) scale(${pop(f, land + 10)})` }}><Chip bg={C.amber} size={70}>{t.pair}</Chip></div>
            </Center>
          </div>
          {/* the working rows */}
          <div style={{ position: 'absolute', left: 90, top: 1000, width: 820, ...fadeUp(f, at(scene, 1, w.row1), 10) }}>
            <FitTex tex={ROWS[0]} size={70} maxW={820} align="center" />
          </div>
          <div style={{ position: 'absolute', left: 90, top: 1100, width: 820, ...fadeUp(f, at(scene, 2, 0.45), 10) }}>
            <FitTex tex={ROWS[1]} size={70} maxW={820} align="center" />
          </div>
        </div>
        {/* line 3: lucky vs worst case, the trap row struck through */}
        {f >= a3 - 2 && (
          <>
            {[0, 1].map((k) => {
              const good = k === 0;
              return (
                <div key={k} style={{ position: 'absolute', left: good ? 80 : 560, top: 470, width: 440, height: 380, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `6px solid ${good ? C.green : C.red}`, ...fadeUp(f, a3 + k * 8, 10) }}>
                  <div style={{ position: 'absolute', left: 70, top: 40, transform: 'rotate(-10deg)' }}><Sock color={C.red} scale={1.3} /></div>
                  <div style={{ position: 'absolute', left: 220, top: 50, transform: 'rotate(10deg)' }}><Sock color={good ? C.red : C.blue} scale={1.3} /></div>
                  <div style={{ position: 'absolute', left: 0, width: 428, top: 268, textAlign: 'center', fontSize: 54, fontWeight: 900, color: good ? C.green : C.red }}>{good ? '✓ ' : '✗ '}{good ? t.lucky : t.worst}</div>
                </div>
              );
            })}
            <RowBox tex={WRONG} y={900} strike={strike} style={fadeUp(f, a3 + 14, 10)} />
            <Center y={1080} style={fadeUp(f, at(scene, 3, w.why), 10)}>
              <div style={{ background: C.card, border: `5px solid ${C.violet}`, color: C.violet, borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.why}</div>
            </Center>
          </>
        )}
      </>
    );
  };

  const Reveal: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const hit = at(scene, 0, w.hit);
    const chime = at(scene, 0, w.chime);
    const all: Drop[] = [0, 1, 2].map((i) => ({ bin: i, slot: 0, t: -100, color: COLS[i] }));
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
        <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
        <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
        <Center y={290}>
          <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 32, padding: '14px 60px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{t.answer}</div>
        </Center>
        <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-90px) scale(0.9)', transformOrigin: '540px 760px' }}>
          <Bins lang={lang} colored={1} drops={[...all, { bin: 0, slot: 1, t: 4, color: C.red }]} flash={{ bin: 0, at: 14 }} />
        </div>
        <div style={{ position: 'absolute', left: 90, top: 870, width: 820, ...fadeUp(f, 4, 10) }}>
          <FitTex tex={f >= hit ? `${ROWS[1]} = 4` : ROWS[1]} size={70} maxW={820} align="center" />
        </div>
        <RowBox tex={RIGHT} good y={960} style={fadeUp(f, hit + 8, 10)} />
        <RowBox tex={WRONG} y={1110} strike={ease(f, at(scene, 1, 0.3), 8)} style={fadeUp(f, at(scene, 1), 8)} />
        <Confetti x={540} y={360} start={chime} seed={24} />
      </>
    );
  };

  const End: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const grp = (n: number) => (n <= 8 ? 'alg' : n <= 17 ? 'geo' : n <= 24 ? 'cnt' : 'nt');
    const CW = 130, CH = 92, G = 14;
    const pulse = 1 + 0.08 * Math.sin((f / 30) * Math.PI * 2);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        {[0, 6, 12, 18, 24].map((k) => <Sfx key={k} at={6 + k * 1.5} src={SFX.click} volume={0.22} />)}
        <Center y={270} style={fadeUp(f, 0, 10)}><div style={{ fontSize: 92, fontWeight: 900 }}>{t.endTitle}</div></Center>
        <div style={{ position: 'absolute', left: 115, top: 410, display: 'grid', gridTemplateColumns: `repeat(6, ${CW}px)`, gap: G }}>
          {Array.from({ length: 29 }, (_, i) => {
            const n = i + 1;
            const me = n === 24;
            return (
              <div key={n} style={{ width: CW, height: CH, boxSizing: 'border-box', borderRadius: 20, background: me ? GC.cnt : C.card, border: `5px solid ${GC[grp(n)]}`, color: me ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, ...fadeUp(f, 4 + i * 1.5, 8), transform: me && f > 60 ? `scale(${pulse})` : undefined, boxShadow: me ? `0 0 0 8px ${C.amber}` : '0 4px 12px rgba(30,40,80,0.08)' }}>{n}</div>
            );
          })}
        </div>
        <Center y={960} style={fadeUp(f, at(scene, 0, 0.45), 10)}>
          <div style={{ width: 860, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.violet }}>{t.endSub}</div>
        </Center>
        <CtaPill start={at(scene, 0, 0.6)} y={1110} text={t.cta} />
      </>
    );
  };

  const scenes: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, aha: Aha, reveal: Reveal, end: End };
  const out: Record<string, SceneComponent> = {};
  for (const [id, S] of Object.entries(scenes)) out[id] = (p) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>;
  return out;
};

const EN_SCENES = makeScenes('en');
const ZH_SCENES = makeScenes('zh');

export const SocksShort: React.FC<{ timeline: Timeline | null; lang: Lang }> = ({ timeline, lang }) =>
  timeline ? (
    <ShortFrame timeline={timeline} scenes={lang === 'en' ? EN_SCENES : ZH_SCENES} badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} />
  ) : null;
