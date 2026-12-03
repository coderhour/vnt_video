// "AMC 8 Formula Trap: Painted cubes" short (EN; the -zh twin calls makeShort('zh')). Cut from the all-formulas
// compilation (content.py `painted`, numbers in its verify.py): 5×5×5 painted, no paint = (5−2)³ = 27, trap (5−1)³ = 64.
// Cube drawing from the painted-cubes lesson (parts.tsx), card look from the compilation (scenes.tsx), both imported unchanged.
import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { Confetti, Text } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import enNarr from '../../2026-12-02-amc8-all-formulas/narration.json';
import zhNarr from '../../2026-12-02-amc8-all-formulas-zh/narration.json';
import { FitTex, GC, LangCtx, type Lang } from '../../2026-12-02-amc8-all-formulas/scenes';
import { Brk, CHIME, IsoCubes, Lbl, SH_BLU, TAN, mkProj, type CubeFill, type Shade } from '../../2026-11-19-painted-cubes/parts';

export const SLUG = '2026-12-03-amc8-trap-painted-cube';

const NUM = 23; // position of `painted` in content.py
const COL = GC.cnt;
const CARD = ['\\text{3 faces: } 8', '\\text{2 faces: } 12(n-2)', '\\text{1 face: } 6(n-2)^2', '\\text{0 faces: } (n-2)^3'];
const RIGHT = '(5 - 2)^3 = 3^3';
const WRONG = '(5 - 1)^3 = 64';
const RED_SH: Shade = { top: '#f79a9a', left: '#ef4343', right: '#c92a2a' };

const TXT = {
  en: {
    chip: 'AMC 8 · Formula Trap', num: `Formula ${NUM} of 29`, think: (w: React.ReactNode) => <>Think it's {w}?</>, nope: 'NOPE',
    q: <>5 × 5 × 5 cube, <b style={{ color: '#2cc994' }}>painted</b>, then cut into little cubes. How many have <b style={{ color: '#a8854a' }}>no paint</b>?</>,
    bubble: 'Comment your answer!', painted: 'painted', inside: 'inside', why: 'Both ends are painted', edge: 'one edge',
    ans: 'no paint', trap: '64 was the trap', head: <>All <b style={{ color: C.violet }}>29</b> formulas + cheat sheet</>, full: 'in the full video ▸',
    cue: { inside: 'inside is', peel: 'peel', three: 'three by', edge: 'each edge', end1: 'one at', end2: 'each end', both: 'both', not: 'not n', ans: 'twenty-seven' },
    cta: undefined as string | undefined, font: undefined as string | undefined, badge: 'AMC 8 Formulas', captions: 'words' as const,
  },
  zh: {
    chip: 'AMC 8 · 公式陷阱', num: `29个公式之第${NUM}个`, think: (w: React.ReactNode) => <>你觉得是 {w}？</>, nope: '错！',
    q: <>5 × 5 × 5 的立方体<b style={{ color: '#2cc994' }}>涂色</b>后切成小立方体，<b style={{ color: '#a8854a' }}>没有涂色</b>的有几个？</>,
    bubble: '评论你的答案！', painted: '涂了色', inside: '里面', why: '两头都涂了色', edge: '一条棱',
    ans: '个没涂色', trap: '64 是陷阱', head: <><b style={{ color: C.violet }}>29</b>个公式 + 速查表</>, full: '都在完整视频里',
    cue: { inside: '里面', peel: '剥掉', three: '剩下', edge: '每条棱', end1: '两头', end2: '各去掉', both: '两头', not: '不是', ans: '27' },
    cta: '练习更多题，就在 vantee.ai' as string | undefined, font: ZH_FONT as string | undefined, badge: 'AMC 8 必背公式', captions: 'box' as const,
  },
};

/** Frame (scene-relative) where `phrase` starts (or ends, `after`) in line i, by character position. */
const cue = (s: Scene, i: number, phrase: string, after = false) => {
  const l = s.lines[i];
  const t = l.text.toLowerCase();
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`cue: "${phrase}" not in ${s.id} line ${i}`);
  return l.from + Math.round(l.frames * Math.min(0.97, (k + (after ? phrase.length : 0)) / t.length));
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pill: React.FC<{ bg: string; size?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 48, color = '#fff', style, children }) => (
  <div style={{ background: bg, color, borderRadius: 999, padding: `${size * 0.2}px ${size * 0.75}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Center: React.FC<{ y: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ y, style, children }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', ...style }}>{children}</div>
);

// ---------- the 5×5×5 cube (SVG over the whole frame) ----------
const N5 = 5;
const shell = (i: number, j: number, k: number) => [i, j, k].some((v) => v === 0 || v === N5 - 1);
/** Painted 5-cube centred at (540, cy). `gone(i,j,k)` = the shell cube is peeled off; `fill` = per-cube overlay. */
const Cube5: React.FC<{ cy: number; u: number; gone?: (i: number, j: number, k: number) => boolean; fill?: (i: number, j: number, k: number) => CubeFill; children?: React.ReactNode }> = ({ cy, u, gone, fill, children }) => {
  const p = mkProj(N5, N5, N5, u, 540, cy);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <IsoCubes p={p} n={N5} present={gone ? (i, j, k) => !(shell(i, j, k) && gone(i, j, k)) : undefined} fill={fill} sw={2.4} />
      {children}
    </svg>
  );
};
const proj = (cy: number, u: number) => mkProj(N5, N5, N5, u, 540, cy);

/** Brackets "5" on the three visible edges (question). */
const FiveLabels: React.FC<{ cy: number; u: number; pulse?: (i: number) => number }> = ({ cy, u, pulse = () => 1 }) => {
  const p = proj(cy, u);
  const s = (i: number) => (v: number) => v * pulse(i);
  return (
    <>
      <Brk a={p(0, 5, 0)} b={p(5, 5, 0)} off={[-26, 46]} label="5" size={64 * s(0)(1)} color={COL} />
      <Brk a={p(5, 5, 0)} b={p(5, 0, 0)} off={[26, 46]} label="5" size={64 * s(1)(1)} color={COL} />
      <Brk a={p(5, 0, 0)} b={p(5, 0, 5)} off={[60, 0]} label="5" size={64 * s(2)(1)} color={COL} anchor="start" gap={0.4} />
    </>
  );
};

// ---------- scenes ----------
export const makeShort = (lang: Lang) => {
  const t = TXT[lang];

  const Hook: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const nope = at(scene, 0, lang === 'en' ? 0.84 : 0.86);
    return (
      <>
        <Center y={270}>
          <Pill bg={C.violet} size={52}>{t.chip}</Pill>
        </Center>
        <Text x={540} y={365} w={1000} size={96} weight={900} align="center">
          {t.think(<span style={{ color: C.red }}>64</span>)}
        </Text>
        <Center y={500}>
          <Pill bg={COL} size={40}>{t.num}</Pill>
        </Center>
        <PushIn frames={scene.frames} origin="540px 930px">
          <Cube5 cy={940} u={54} />
        </PushIn>
        <Sfx at={nope} src={SFX.buzz} volume={0.35} />
        <Center y={830} style={{ opacity: ease(f, nope, 4) }}>
          <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: 6 }}>
            {t.nope}
          </div>
        </Center>
      </>
    );
  };

  const QuestionBody: React.FC<{ start: number; pulse?: (i: number) => number }> = ({ start, pulse }) => {
    const f = useCurrentFrame();
    return (
      <>
        <div style={{ position: 'absolute', left: 50, top: 280, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, borderLeft: `14px solid ${COL}`, padding: '26px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
          {t.q}
        </div>
        <Cube5 cy={900} u={52}>
          <FiveLabels cy={900} u={52} pulse={pulse} />
        </Cube5>
      </>
    );
  };

  const Question: SceneComponent = () => (
    <>
      <QuestionBody start={0} />
      <Sfx at={0} src={SFX.whoosh} volume={0.3} />
    </>
  );

  const Think: SceneComponent = () => {
    const f = useCurrentFrame();
    return (
      <>
        <QuestionBody start={-100} pulse={(i) => choicePulse(f, i)} />
        <CommentBubble text={t.bubble} choices={3} y={620} />
      </>
    );
  };

  /** The aha: formula card → "0 faces" row → peel the shell → (5−2)³ → why not (5−1)³: the edge's two painted ends. */
  const Peel: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const c = (i: number, ph: string, after = false) => cue(scene, i, ph, after);
    const tHl = c(0, t.cue.inside);
    const tCollapse = at(scene, 1, 0);
    const tPeel = c(1, t.cue.peel) + 4;
    const tRight = c(1, t.cue.three);
    const tWrong = at(scene, 2, 0.02);
    const tBack = c(2, t.cue.edge) - 6;
    const tEnd1 = c(2, t.cue.end1);
    const tEnd2 = c(2, t.cue.end2);
    const tStrike = c(3, t.cue.both);
    const tWhy = tStrike + 8;
    const tNot = c(3, t.cue.not);
    // card: 4 rows, then only the "0 faces" row stays and moves to the top
    const coll = ease(f, tCollapse, 14);
    const hl = ease(f, tHl, 10);
    // peel: shell cubes go front-first in waves by i + j + k (12 … 0), 2 frames per wave
    const wave = (i: number, j: number, k: number) => tPeel + (12 - (i + j + k)) * 2;
    const back = ease(f, tBack, 10); // the full cube comes back for the edge
    const gone = (i: number, j: number, k: number) => f >= wave(i, j, k) && f < tBack + 4;
    const fill = (i: number, j: number, k: number): CubeFill => {
      if (i === 4 && j === 4 && (k === 4 || k === 0)) {
        const o = ease(f, k === 4 ? tEnd1 : tEnd2, 8);
        return o > 0 ? { s: RED_SH, o } : undefined;
      }
      if (i === 4 && j === 4) {
        const o = ease(f, tEnd2 + 6, 8);
        return o > 0 ? { s: SH_BLU, o } : undefined;
      }
      return undefined;
    };
    // zoom onto the 3-cube, back out for the edge, then onto the edge
    const zIn = ease(f, tRight, 12) * (1 - ease(f, tBack - 8, 10));
    const scale = 1 + 0.4 * zIn;
    const CY = 1060, U = 50;
    const p = proj(CY, U);
    const edgeO = ease(f, tEnd1, 8);
    const midO = ease(f, tEnd2 + 6, 10);
    const right = ease(f, tRight, 10);
    const strike = ease(f, tStrike, 10);
    const ok = ease(f, tNot, 10);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={tCollapse} src={SFX.whoosh} volume={0.25} />
        {Array.from({ length: 5 }, (_, i) => <Sfx key={i} at={tPeel + i * 5} src={SFX.click} volume={0.25} />)}
        <Sfx at={tRight} src={SFX.whoosh} volume={0.25} />
        <Sfx at={tWrong} src={SFX.buzz} volume={0.15} />
        <Sfx at={tEnd1} src={SFX.click} volume={0.3} />
        <Sfx at={tEnd2} src={SFX.click} volume={0.3} />
        <Sfx at={tStrike} src={SFX.click} volume={0.28} />
        <Chime at={tNot + 4} />
        {/* the formula card (all 4 rows), collapsing to its last row */}
        <div style={{ position: 'absolute', left: 60, top: 270, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, borderLeft: `14px solid ${COL}`, padding: '24px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 10, opacity: 1 - coll, ...(f < 14 ? fadeUp(f, 0, 12) : {}) }}>
          {CARD.map((r, i) => (
            <div key={i} style={{ ...fadeUp(f, 2 + i * 5, 10), opacity: Math.min(ease(f, 2 + i * 5, 10), i === 3 ? 1 : 1 - 0.6 * hl), borderRadius: 18, background: i === 3 ? `rgba(168,133,74,${0.18 * hl})` : undefined, padding: '4px 12px' }}>
              <FitTex tex={r} size={62} maxW={860} />
            </div>
          ))}
        </div>
        {/* after the collapse: the "0 faces" row, the right row, the wrong row */}
        <div style={{ position: 'absolute', left: 60, top: 270, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `5px solid ${COL}`, padding: '8px 30px', display: 'flex', justifyContent: 'center', opacity: coll }}>
          <FitTex tex={CARD[3]} size={72} maxW={880} align="center" />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 405, width: 960, boxSizing: 'border-box', background: ok > 0 ? `rgba(33,196,93,${0.08 + 0.1 * ok})` : C.card, border: `5px solid ${ok > 0 ? C.green : C.line}`, borderRadius: 26, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, tRight, 10), opacity: right, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, ok))})` }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: C.green, width: 60, opacity: ok }}>✓</div>
          <FitTex tex={RIGHT} size={68} maxW={760} />
        </div>
        <div style={{ position: 'absolute', left: 60, top: 530, width: 960, boxSizing: 'border-box', background: '#fff5f5', border: `5px solid ${C.red}`, borderRadius: 26, padding: '10px 30px', display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, tWrong, 10) }}>
          <div style={{ fontSize: 70, fontWeight: 900, color: C.red, width: 60 }}>✗</div>
          <div style={{ position: 'relative' }}>
            <FitTex tex={WRONG} size={68} maxW={760} color={C.red} />
            <div style={{ position: 'absolute', left: -12, right: -12, top: '50%', height: 8, borderRadius: 4, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />
          </div>
        </div>
        {/* the cube: peeled to 3×3×3, then whole again with one edge's two painted ends in red */}
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `540px ${CY + 210}px` }}>
          <Cube5 cy={CY} u={U} gone={gone} fill={fill}>
            <g opacity={right * (1 - back)}>
              <Brk a={p(1, 4, 1)} b={p(4, 4, 1)} off={[-24, 40]} label="3" size={60} color={C.ink} />
              <Brk a={p(4, 4, 1)} b={p(4, 1, 1)} off={[24, 40]} label="3" size={60} color={C.ink} />
            </g>
            <g opacity={edgeO}>
              <Lbl p={[p(5, 5, 4.5)[0] + 30, p(5, 5, 4.5)[1]]} text={t.painted} color={C.red} size={44} anchor="start" />
            </g>
            <g opacity={ease(f, tEnd2, 8)}>
              <Lbl p={[p(5, 5, 0.5)[0] + 30, p(5, 5, 0.5)[1]]} text={t.painted} color={C.red} size={44} anchor="start" />
            </g>
            <g opacity={midO}>
              <Lbl p={[p(5, 5, 2.5)[0] + 30, p(5, 5, 2.5)[1]]} text="5 − 2 = 3" color={C.blue} size={50} anchor="start" />
            </g>
          </Cube5>
        </div>
        <Center y={665} style={{ ...fadeUp(f, tWhy, 10) }}>
          <div style={{ background: C.card, border: `5px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '6px 44px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.why}</div>
        </Center>
      </>
    );
  };

  const Reveal: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const hit = cue(scene, 0, t.cue.ans);
    const chime = at(scene, 0, 0.97);
    const CY = 840, U = 70;
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
        <Sfx at={at(scene, 1)} src={SFX.buzz} volume={0.2} />
        <Chime at={chime} />
        <Center y={290}>
          <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 28, padding: '14px 48px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="27" size={116} color="#fff" />
            <span style={{ fontSize: 70, fontWeight: 900 }}>{t.ans}</span>
          </div>
        </Center>
        <Cube5 cy={CY} u={U} gone={() => true} fill={() => ({ s: TAN, o: 0 })} />
        <Center y={1110} style={fadeUp(f, 4, 10)}>
          <Tex tex={f >= hit ? '3^3 = 27' : '3^3'} size={84} />
        </Center>
        <Center y={1225} style={fadeUp(f, at(scene, 1, 0.05), 8)}>
          <div style={{ position: 'relative', color: C.red, fontSize: 62, fontWeight: 900 }}>{t.trap}</div>
        </Center>
        <Confetti x={540} y={380} start={chime} seed={23} />
      </>
    );
  };

  const cards = ((lang === 'en' ? enNarr : zhNarr) as { scenes: { id: string; data?: unknown }[] }).scenes
    .filter((s) => /^f\d\d$/.test(s.id))
    .map((s) => s.data as { num: number; group: string; tex: string[] });

  const End: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const CW = 162, CH = 92, G = 8;
    const me = cards.findIndex((cd) => cd.num === NUM);
    const ring = ease(f, at(scene, 0, 0.15), 10);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Center y={262} style={fadeUp(f, 0, 10)}>
          <div style={{ fontSize: 70, fontWeight: 900 }}>{t.head}</div>
        </Center>
        <Center y={360} style={fadeUp(f, 4, 10)}>
          <Pill bg={C.ink} size={44}>{t.full}</Pill>
        </Center>
        <div style={{ position: 'absolute', left: (1080 - (5 * CW + 4 * G)) / 2 - 40, top: 470, display: 'grid', gridTemplateColumns: `repeat(5, ${CW}px)`, gap: G }}>
          {cards.map((cd, i) => {
            const mine = i === me;
            return (
              <div key={cd.num} style={{ width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `4px solid ${GC[cd.group]}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 2 + i * 0.8, 8), boxShadow: mine ? `0 0 0 ${8 * ring}px ${C.red}` : '0 3px 10px rgba(30,40,80,0.08)', transform: `scale(${mine ? 1 + 0.12 * ring : 1})`, zIndex: mine ? 2 : 1 }}>
                <FitTex tex={cd.tex[0]} size={28} maxW={CW - 18} maxH={CH - 18} align="center" />
              </div>
            );
          })}
        </div>
        <CtaPill start={at(scene, 0, 0.55)} y={1150} text={t.cta} />
      </>
    );
  };

  const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, peel: Peel, reveal: Reveal, end: End };
  const wrapped: Record<string, SceneComponent> = Object.fromEntries(
    Object.entries(SCENES).map(([k, S]) => [k, (p: { scene: Scene }) => <LangCtx.Provider value={lang}><S {...p} /></LangCtx.Provider>]),
  );
  const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
    timeline ? <ShortFrame timeline={timeline} scenes={wrapped} badge={t.badge} font={t.font} captions={t.captions} music={MUSIC} /> : null;
  return Short;
};

export const Short = makeShort('en');
