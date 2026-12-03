// "AMC 8 Formula Trap: Percent change" short, EN + ZH (the -zh Short.tsx imports makeShort from here).
// Cut from the all-formulas compilation: every number / TeX comes from its narration.json (content.py, checked by verify.py).
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type Scene, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import enNarr from '../../2026-12-02-amc8-all-formulas/narration.json';
import zhNarr from '../../2026-12-02-amc8-all-formulas-zh/narration.json';
import { FitTex, GC, LangCtx, type Lang } from '../../2026-12-02-amc8-all-formulas/scenes';

const CHIME = staticFile('2026-11-11-pythagorean-theorem/sfx/fs-541985.mp3'); // Freesound CC0, as in the compilation
const KEY = 'percent';

type Narr = { scenes: { id: string; data?: unknown }[] };
type CardD = { num: number; total: number; key: string; group: string; tex: string[] };
type ExD = { key: string; question: string; rows: string[]; answer: string };
type TrapD = { key: string; wrong: string; right: string; why: string };
const NARR: Record<Lang, Narr> = { en: enNarr as Narr, zh: zhNarr as Narr };
const find = <T,>(lang: Lang, re: RegExp) => NARR[lang].scenes.find((s) => re.test(s.id) && (s.data as { key?: string })?.key === KEY)!.data as T;

/** Per-language words + where the key words fall in the spoken lines (fractions of the line). */
const TXT = {
  en: {
    chip: 'AMC 8 · Formula Trap', num: (n: number, t: number) => `Formula ${n} of ${t}`, think: 'Think it\'s', q: '?', nope: 'NOPE',
    price: (v: string) => `$${v}`, comment: 'Comment your answer!', badge: 'AMC 8 Formulas', trap: 'was the trap',
    end: ['All 29 + a cheat sheet', 'in the full video'], cta: undefined as string | undefined,
    tNope: 0.88, tStrike: 0.58, tWhy: 0.74, tOne: 0.5, tHit: 0.8,
  },
  zh: {
    chip: 'AMC 8 · 公式陷阱', num: (n: number, t: number) => `${t}个公式之第${n}个`, think: '你觉得是', q: '？', nope: '错！',
    price: (v: string) => `${v}元`, comment: '评论你的答案！', badge: 'AMC 8 公式', trap: '是陷阱',
    end: ['29个公式 + 速查表', '都在完整视频里'], cta: '练习更多题，就在 vantee.ai',
    tNope: 0.88, tStrike: 0.45, tWhy: 0.56, tOne: 0.45, tHit: 0.78,
  },
};

const TAG_W = 226, ARROW_W = 171, TAG_H = 150, X0 = 30;
type TagState = { v: string; mode?: 'plain' | 'good' | 'bad' | 'ask'; s?: number };

/** $100 → (step) → ? → (step) → ?: three price tags and two labelled arrows, full width. */
const Flow: React.FC<{ y: number; tags: TagState[]; arrows: React.ReactNode[]; arrowOp?: number[]; col: string }> = ({ y, tags, arrows, arrowOp = [1, 1], col }) => (
  <>
    {tags.map((t, i) => {
      const bg = t.mode === 'good' ? C.green : C.card;
      const border = t.mode === 'bad' ? C.red : t.mode === 'good' ? C.green : t.mode === 'ask' ? C.amber : col;
      return (
        <div key={i} style={{ position: 'absolute', left: X0 + i * (TAG_W + ARROW_W), top: y, width: TAG_W, height: TAG_H, boxSizing: 'border-box', background: bg, border: `7px solid ${border}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: /元/.test(t.v) ? 62 : 74, fontWeight: 900, color: t.mode === 'good' ? '#fff' : t.mode === 'bad' ? C.red : C.ink, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', transform: `scale(${t.s ?? 1})`, whiteSpace: 'nowrap' }}>
          {t.v}
        </div>
      );
    })}
    {arrows.map((a, i) => (
      <div key={`a${i}`} style={{ position: 'absolute', left: X0 + TAG_W + i * (TAG_W + ARROW_W), top: y, width: ARROW_W, height: TAG_H, opacity: arrowOp[i] }}>
        <div style={{ position: 'absolute', left: 12, right: 30, top: 30, height: 10, borderRadius: 5, background: C.muted }} />
        <div style={{ position: 'absolute', right: 10, top: 19, width: 0, height: 0, borderTop: '16px solid transparent', borderBottom: '16px solid transparent', borderLeft: `26px solid ${C.muted}` }} />
        <div style={{ position: 'absolute', left: -6, right: -6, top: 48, height: 106, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{a}</div>
      </div>
    ))}
  </>
);

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const centerRow = (top: number, children: React.ReactNode, style?: React.CSSProperties) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top, display: 'flex', justifyContent: 'center', ...style }}>{children}</div>
);

export const makeShort = (lang: Lang) => {
  const t = TXT[lang];
  const card = find<CardD>(lang, /^f\d\d$/);
  const ex = find<ExD>(lang, /-ex$/);
  const trap = find<TrapD>(lang, /-trap$/);
  const col = GC[card.group];
  const P = (v: string) => t.price(v);
  const up = '+25%', down = '−20%';

  /** The red "$105" with a strike through it. */
  const Wrong105: React.FC<{ strike: number; size?: number }> = ({ strike, size = 72 }) => (
    <span style={{ position: 'relative', color: C.red, fontWeight: 900, fontSize: size }}>
      {P('105')}
      <span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 9, borderRadius: 5, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})` }} />
    </span>
  );

  const Hook: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const nope = at(scene, 0, t.tNope);
    return (
      <>
        {centerRow(262, <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{t.chip}</div>)}
        {centerRow(360, <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 40, fontWeight: 900 }}>{t.num(card.num, card.total)}</div>)}
        {centerRow(448, <div style={{ fontSize: 96, fontWeight: 900 }}>{t.think} <span style={{ color: C.red }}>{P('105')}</span>{t.q}</div>)}
        <PushIn frames={scene.frames} origin="540px 800px">
          <Flow y={700} col={col} tags={[{ v: P('100') }, { v: '?' }, { v: P('105'), mode: 'bad' }]} arrows={[up, down]} />
        </PushIn>
        <Sfx at={nope} src={SFX.buzz} volume={0.35} />
        {centerRow(900, (
          <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: lang === 'en' ? 6 : 12 }}>
            {t.nope}
          </div>
        ), { opacity: ease(f, nope, 4) })}
      </>
    );
  };

  const QuestionBody: React.FC<{ show: (i: number) => number; pulse?: (i: number) => number }> = ({ show, pulse = () => 1 }) => {
    const f = useCurrentFrame();
    return (
      <>
        <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 66, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${col}`, ...fadeUp(f, show(-1), 10) }}>
          {ex.question}
        </div>
        <Flow y={700} col={col} tags={[{ v: P('100'), s: pulse(0) }, { v: '?', s: pulse(1) * ease(f, show(2), 8) }, { v: '?', s: pulse(2) * ease(f, show(3), 8) }]} arrows={[up, down]} arrowOp={[ease(f, show(0), 8), ease(f, show(1), 8)]} />
      </>
    );
  };

  const Question: SceneComponent = ({ scene }) => {
    const sh = [0.3, 0.5, 0.38, 0.6];
    return (
      <>
        <QuestionBody show={(i) => (i < 0 ? 0 : at(scene, 0, sh[i]))} />
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={at(scene, 0, 0.3)} src={SFX.click} volume={0.25} />
        <Sfx at={at(scene, 0, 0.5)} src={SFX.click} volume={0.25} />
      </>
    );
  };

  const Think: SceneComponent = () => {
    const f = useCurrentFrame();
    return (
      <>
        <QuestionBody show={() => -100} pulse={(i) => choicePulse(f, i)} />
        <CommentBubble y={960} text={t.comment} choices={3} />
      </>
    );
  };

  /** Formula card on top, the flow fills in step by step, then the trap row in red gets struck. */
  const FormulaCard: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
    <div style={{ position: 'absolute', left: 50, top: 270, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, borderLeft: `14px solid ${col}`, padding: '18px 30px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...style }}>
      <FitTex tex={card.tex[0]} size={80} maxW={900} maxH={150} align="center" />
    </div>
  );

  const Aha: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const r1 = at(scene, 0, 0.08), m1 = at(scene, 0, 0.32), v1 = at(scene, 0, 0.84);
    const r2 = at(scene, 1, 0.04), m2 = at(scene, 1, 0.36);
    const w0 = at(scene, 2, 0.02), strikeAt = at(scene, 2, t.tStrike), whyAt = at(scene, 2, t.tWhy);
    const a1 = f >= m1 ? <FitTex tex={'\\times\\dfrac{5}{4}'} size={52} maxW={170} maxH={106} /> : up;
    const a2 = f >= m2 ? <FitTex tex={'\\times\\dfrac{4}{5}'} size={52} maxW={170} maxH={106} /> : down;
    const strike = ease(f, strikeAt, 10);
    const zoom = 1 + 0.08 * ease(f, w0, 12) - 0.08 * ease(f, whyAt + 10, 12);
    const row2 = ex.rows[1].replace(/=\s*[^=]*$/, '= \\;?');
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={m1} src={SFX.click} volume={0.25} />
        <Sfx at={v1} src={SFX.click} volume={0.3} />
        <Sfx at={m2} src={SFX.click} volume={0.25} />
        <Sfx at={w0} src={SFX.whoosh} volume={0.25} />
        <Sfx at={strikeAt} src={SFX.buzz} volume={0.2} />
        <Sfx at={whyAt} src={SFX.click} volume={0.3} />
        <FormulaCard style={fadeUp(f, 0, 10)} />
        <Flow y={500} col={col} tags={[{ v: P('100') }, f >= v1 ? { v: P('125'), mode: 'good', s: pop(f, v1) } : { v: '?' }, { v: '?', mode: f >= r2 ? 'ask' : 'plain' }]} arrows={[a1, a2]} />
        <div style={{ position: 'absolute', left: 90, top: 690, ...fadeUp(f, r1, 10) }}>
          <FitTex tex={ex.rows[0]} size={62} maxW={820} />
        </div>
        <div style={{ position: 'absolute', left: 90, top: 880, ...fadeUp(f, r2, 10) }}>
          <FitTex tex={row2} size={62} maxW={820} />
        </div>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '490px 1120px' }}>
          <div style={{ position: 'absolute', left: 60, top: 1070, width: 860, boxSizing: 'border-box', background: '#fff5f5', border: `5px solid ${C.red}`, borderRadius: 28, padding: '16px 30px', display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, w0, 10) }}>
            <div style={{ fontSize: 80, fontWeight: 900, color: C.red, lineHeight: 1 }}>✗</div>
            <div style={{ position: 'relative', width: 690 }}>
              <FitTex tex={trap.wrong} size={60} maxW={690} align="center" />
              <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, borderRadius: 4, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', left: 60, width: 860, top: 1205, display: 'flex', justifyContent: 'center', ...fadeUp(f, whyAt, 10) }}>
          <div style={{ background: C.card, border: `5px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '10px 40px', fontSize: lang === 'en' ? 48 : 54, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, whyAt)})` }}>{trap.why}</div>
        </div>
      </>
    );
  };

  const Reveal: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const one = at(scene, 0, t.tOne);
    const hit = at(scene, 0, t.tHit);
    const chime = at(scene, 0, 0.98);
    const trapAt = at(scene, 1, 0.02);
    const [lhs, rhs] = trap.right.split(/=(?=[^=]*$)/);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={one} src={SFX.click} volume={0.3} />
        <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
        <Sfx at={trapAt} src={SFX.buzz} volume={0.2} />
        <Chime at={chime} />
        <FormulaCard />
        <Flow y={500} col={col} tags={[{ v: P('100') }, { v: P('125'), mode: 'good' }, f >= hit ? { v: P('100'), mode: 'good', s: pop(f, hit) } : { v: '?', mode: 'ask' }]} arrows={[<FitTex key="a" tex={'\\times\\dfrac{5}{4}'} size={52} maxW={170} maxH={106} />, <FitTex key="b" tex={'\\times\\dfrac{4}{5}'} size={52} maxW={170} maxH={106} />]} />
        <div style={{ position: 'absolute', left: 60, top: 710, width: 860, boxSizing: 'border-box', background: '#f1fbf5', border: `5px solid ${C.green}`, borderRadius: 28, padding: '14px 30px', display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, 2, 10) }}>
          <div style={{ fontSize: 80, fontWeight: 900, color: C.green, lineHeight: 1 }}>✓</div>
          <FitTex tex={lhs} size={68} maxW={440} />
          <div style={{ opacity: ease(f, one, 6), transform: `scale(${pop(f, one)})` }}>
            <FitTex tex={`=${rhs}`} size={68} maxW={220} />
          </div>
        </div>
        {f >= hit && centerRow(930, (
          <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 32, padding: '14px 60px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{P('100')}</div>
        ), { left: 60, width: 860 })}
        {centerRow(1170, (
          <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 60, fontWeight: 900, color: C.red }}>
            <Wrong105 strike={ease(f, trapAt + 4, 10)} size={72} /> {t.trap}
          </div>
        ), { left: 60, width: 860, ...fadeUp(f, trapAt, 10) })}
        <Confetti x={490} y={1010} start={chime} seed={11} />
      </>
    );
  };

  const cards = NARR[lang].scenes.filter((s) => /^f\d\d$/.test(s.id)).map((s) => s.data as CardD);

  /** The 29 formula chips, ours ringed and pulsing, then the CTA pill. */
  const End: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const CW = 156, CH = 108, G = 10, Y = 400;
    const ring = at(scene, 0, 0.12);
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={ring} src={SFX.click} volume={0.3} />
        {centerRow(272, (
          <div style={{ fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.violet }}>{t.num(card.num, card.total)}</span>
          </div>
        ), fadeUp(f, 0, 10))}
        <div style={{ position: 'absolute', left: (1080 - (6 * CW + 5 * G)) / 2, top: Y, display: 'grid', gridTemplateColumns: `repeat(6, ${CW}px)`, gap: G }}>
          {cards.map((c, i) => {
            const me = c.key === KEY;
            const s = me ? 1 + 0.12 * ease(f, ring, 8) + 0.04 * Math.sin((f / 30) * Math.PI * 2) * ease(f, ring, 8) : 1;
            return (
              <div key={c.num} style={{ height: CH, boxSizing: 'border-box', background: C.card, border: `4px solid ${GC[c.group]}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, 1 + i * 0.6, 8), transform: `scale(${s})`, boxShadow: me && f >= ring ? `0 0 0 8px ${C.amber}` : '0 3px 10px rgba(30,40,80,0.08)', zIndex: me ? 2 : 1, position: 'relative' }}>
                <FitTex tex={c.tex[0]} size={30} maxW={CW - 20} maxH={CH - 18} align="center" />
              </div>
            );
          })}
        </div>
        {centerRow(1020, (
          <div style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, lineHeight: 1.25 }}>
            {t.end[0]}<br /><span style={{ color: col }}>{t.end[1]} ▸</span>
          </div>
        ), { left: 60, width: 860, ...fadeUp(f, at(scene, 0, 0.42), 10) })}
        <CtaPill start={at(scene, 0, 0.72)} y={1190} text={t.cta} />
      </>
    );
  };

  const SCENES: Record<string, SceneComponent> = { hook: Hook, question: Question, think: Think, aha: Aha, reveal: Reveal, end: End };
  const wrapped: Record<string, SceneComponent> = Object.fromEntries(
    Object.entries(SCENES).map(([k, C0]) => [k, (p: { scene: Scene }) => <LangCtx.Provider value={lang}><C0 {...p} /></LangCtx.Provider>]),
  );
  void fadeTo;

  const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
    timeline ? <ShortFrame timeline={timeline} scenes={wrapped} badge={t.badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'zh' ? 'box' : 'words'} music={MUSIC} /> : null;
  return Short;
};
