import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { CommentBubble, CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame, choicePulse } from '../../../lib/Short';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { C } from '../../../lib/theme';
import { FitTex, GC, LangCtx, type Lang } from '../../2026-12-02-amc8-all-formulas/scenes';
import enNarr from '../../2026-12-02-amc8-all-formulas/narration.json';
import zhNarr from '../../2026-12-02-amc8-all-formulas-zh/narration.json';

// "AMC 8 Formula Trap" short #4 (average speed), cut from the all-formulas compilation. The EN and ZH shorts share
// this file (the -zh Short.tsx calls makeShort('zh')); every TeX row comes from the compilation's narration.json
// (content.py, checked by verify.py).

export const SLUG = '2026-12-03-amc8-trap-average-speed';
const KEY = 'f04';
const CHIME = staticFile('2026-11-11-pythagorean-theorem/sfx/fs-541985.mp3'); // Freesound CC0
const ALG = GC.alg;
const SLOW = C.blue;

type Narr = { scenes: { id: string; data?: unknown }[] };
type Card = { num: number; total: number; group: string; tex: string[] };
const NARR: Record<Lang, Narr> = { en: enNarr as Narr, zh: zhNarr as Narr };
const data = <T,>(lang: Lang, id: string) => NARR[lang].scenes.find((s) => s.id === id)!.data as T;
const cards = (lang: Lang) => NARR[lang].scenes.filter((s) => /^f\d\d$/.test(s.id)).map((s) => s.data as Card);

const TXT = {
  en: {
    chip: 'AMC 8 · Formula Trap', num: (n: number, t: number) => `Formula ${n} of ${t}`, think: (w: string) => <>Think it's <span style={{ color: C.red }}>{w}</span>?</>,
    nope: 'NOPE', bubble: 'Comment your answer!', there: 'there', back: 'back', mi: '12 mi', never: 'never the average of the speeds',
    total: '3 h total', dist: '24 mi', trapWas: '9 was the trap', endTitle: <>One of <span style={{ color: C.violet }}>29</span> AMC 8 formulas</>,
    endChip: 'All 29 + cheat sheet ▸ full video', cta: undefined as string | undefined, badge: 'AMC 8-style', speed: (v: number) => `${v} mph`, hour: (h: number) => `${h} h`,
  },
  zh: {
    chip: 'AMC 8 · 公式陷阱', num: (n: number, t: number) => `${t}个公式之第${n}个`, think: (w: string) => <>你觉得是<span style={{ color: C.red }}>{w}</span>？</>,
    nope: '错！', bubble: '评论你的答案！', there: '去程', back: '回程', mi: '12英里', never: '不是速度的平均数',
    total: '共3小时', dist: '24英里', trapWas: '选9就掉进陷阱', endTitle: <>AMC 8最常考的<span style={{ color: C.violet }}>29</span>个公式之一</>,
    endChip: '29个公式 + 速查表 ▸ 完整视频', cta: '练习更多题，就在 vantee.ai', badge: 'AMC 8 风格', speed: (v: number) => `时速${v}`, hour: (h: number) => `${h}小时`,
  },
};

const before = () => -100;

const Center: React.FC<{ y: number; style?: React.CSSProperties; children: React.ReactNode; x0?: number; w?: number }> = ({ y, style, children, x0 = 0, w = 1080 }) => (
  <div style={{ position: 'absolute', left: x0, width: w, top: y, display: 'flex', justifyContent: 'center', ...style }}>{children}</div>
);

/** One leg of the trip: label pill, an arrow (right = there, left = back) with the distance, the speed chip. */
const Lane: React.FC<{ y: number; lang: Lang; back?: boolean; scale?: number; style?: React.CSSProperties }> = ({ y, lang, back, scale = 1, style }) => {
  const t = TXT[lang];
  const col = back ? SLOW : ALG;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 860, height: 120, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', scale: String(scale), ...style }}>
      <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 44, fontWeight: 900, minWidth: 100, textAlign: 'center', whiteSpace: 'nowrap' }}>{back ? t.back : t.there}</div>
      <div style={{ position: 'relative', width: 330, height: 90 }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontSize: 40, fontWeight: 900, color: C.ink }}>{t.mi}</div>
        <div style={{ position: 'absolute', left: back ? 26 : 0, right: back ? 0 : 26, top: 62, height: 10, borderRadius: 5, background: col }} />
        <div style={{ position: 'absolute', [back ? 'left' : 'right']: 0, top: 49, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', [back ? 'borderRight' : 'borderLeft']: `32px solid ${col}` }} />
      </div>
      <div style={{ marginLeft: 'auto', border: `5px solid ${col}`, color: col, borderRadius: 999, padding: '4px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.speed(back ? 6 : 12)}</div>
    </div>
  );
};

const Lanes: React.FC<{ y: number; lang: Lang; pulse?: (i: number) => number }> = ({ y, lang, pulse = () => 1 }) => (
  <>
    <Lane y={y} lang={lang} scale={pulse(0)} />
    <Lane y={y + 140} lang={lang} back scale={pulse(1)} />
  </>
);

/** The 3 hours as a bar: 1 h at 12 mph, then 2 h at 6 mph (twice as long). g1, g2 = grow 0…1. */
const BAR_X = 90, BAR_W = 810;
const TimeBar: React.FC<{ y: number; lang: Lang; g1: number; g2: number; total: number; ring?: number }> = ({ y, lang, g1, g2, total, ring = 0 }) => {
  const t = TXT[lang];
  const w1 = (BAR_W / 3) * g1, w2 = ((BAR_W * 2) / 3) * g2;
  const seg = (x: number, w: number, col: string, label: string, sp: string, o: number, glow = 0) => (
    <div style={{ position: 'absolute', left: x, top: 0, width: w, height: 170, opacity: o }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, textAlign: 'center', fontSize: 40, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{sp}</div>
      <div style={{ position: 'absolute', left: 0, right: 4, top: 56, height: 100, background: col, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900, overflow: 'hidden', whiteSpace: 'nowrap', boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${C.amber}` : undefined }}>{label}</div>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: BAR_X, top: y, width: BAR_W, height: 260 }}>
      {seg(0, w1, ALG, t.hour(1), t.speed(12), Math.min(1, g1 * 4))}
      {seg(BAR_W / 3, w2, SLOW, t.hour(2), t.speed(6), Math.min(1, g2 * 4), ring)}
      <div style={{ position: 'absolute', left: 0, width: BAR_W, top: 172, opacity: total }}>
        <div style={{ height: 22, borderLeft: `5px solid ${C.ink}`, borderRight: `5px solid ${C.ink}`, borderBottom: `5px solid ${C.ink}`, borderRadius: '0 0 12px 12px' }} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, marginTop: 8 }}>
          <span style={{ background: C.ink, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900 }}>{t.dist}</span>
          <span style={{ background: C.ink, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900 }}>{t.total}</span>
        </div>
      </div>
    </div>
  );
};

/** Red box with the trap row; `strike` 0…1 draws the line through it. */
const WrongBox: React.FC<{ y: number; tex: string; strike: number; style?: React.CSSProperties; size?: number }> = ({ y, tex, strike, style, size = 64 }) => (
  <div style={{ position: 'absolute', left: 60, top: y, width: 860, boxSizing: 'border-box', background: '#fff5f5', border: `5px solid ${C.red}`, borderRadius: 26, padding: '14px 34px', display: 'flex', alignItems: 'center', gap: 26, ...style }}>
    <div style={{ fontSize: 80, fontWeight: 900, color: C.red, lineHeight: 1 }}>✗</div>
    <div style={{ position: 'relative' }}>
      <FitTex tex={tex} size={size} maxW={680} />
      <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, borderRadius: 4, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />
    </div>
  </div>
);

export const makeShort = (lang: Lang): React.FC<{ timeline: Timeline | null }> => {
  const t = TXT[lang];
  const card = data<Card>(lang, KEY);
  const ex = data<{ question: string; rows: string[]; answer: string }>(lang, `${KEY}-ex`);
  const trap = data<{ wrong: string; why: string }>(lang, `${KEY}-trap`);
  const formula = card.tex[1]; // average speed = total distance / total time
  const row3q = ex.rows[2].replace(/=\s*8$/, '= \\,?'); // the answer stays hidden until the reveal

  const Hook: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const nope = at(scene, 0, 0.84);
    return (
      <>
        <Center y={280}><div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>{t.chip}</div></Center>
        <Center y={378}><div style={{ fontSize: 40, fontWeight: 900, color: C.muted }}>{t.num(card.num, card.total)}</div></Center>
        <Center y={438}><div style={{ fontSize: 100, fontWeight: 900 }}>{t.think('9')}</div></Center>
        <PushIn frames={scene.frames} origin="540px 820px">
          <Lanes y={610} lang={lang} />
          <WrongBox y={920} tex={trap.wrong} strike={ease(f, nope, 6)} />
        </PushIn>
        <Sfx at={nope} src={SFX.buzz} volume={0.35} />
        <Center y={700} style={{ opacity: ease(f, nope, 4) }}>
          <div style={{ transform: `rotate(-8deg) scale(${pop(f, nope)})`, border: `14px solid ${C.red}`, color: C.red, background: 'rgba(255,255,255,0.92)', borderRadius: 28, padding: '6px 54px', fontSize: 150, fontWeight: 900, letterSpacing: lang === 'en' ? 6 : 0 }}>{t.nope}</div>
        </Center>
      </>
    );
  };

  const QuestionBody: React.FC<{ start: number; pulse?: (i: number) => number }> = ({ start, pulse }) => {
    const f = useCurrentFrame();
    return (
      <>
        <div style={{ position: 'absolute', left: 50, top: 290, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', borderLeft: `14px solid ${ALG}`, fontSize: 60, fontWeight: 800, lineHeight: 1.32, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
          {ex.question.replace(/(\d+) (mph|mi)\b/g, '$1\u00a0$2')}
        </div>
        <div style={fadeUp(f, start + 8, 10)}>
          <Lanes y={780} lang={lang} pulse={pulse} />
        </div>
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
        <CommentBubble y={560} text={t.bubble} choices={2} />
      </>
    );
  };

  const ROW_Y = [620, 706, 792];
  const Aha: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const tNever = at(scene, 0, 0.62);
    const tR1 = at(scene, 1, 0.02), tR2 = at(scene, 1, 0.55), tR3 = at(scene, 2, 0.05);
    const tTrap = at(scene, 3, 0.02), tStrike = at(scene, 3, 0.3), tWhy = at(scene, 3, 0.45);
    const g1 = ease(f, tR1 + 4, 14), g2 = ease(f, tR2 + 4, 20);
    const zoom = 1 + 0.12 * ease(f, tR3 + 6, 12) - 0.12 * ease(f, tTrap, 10);
    const ring = ease(f, tWhy, 8) * (0.75 + 0.25 * Math.sin((f - tWhy) / 4));
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={tNever} src={SFX.click} volume={0.25} />
        <Sfx at={tR1} src={SFX.click} volume={0.28} />
        <Sfx at={tR2} src={SFX.click} volume={0.28} />
        <Sfx at={tR3} src={SFX.click} volume={0.28} />
        <Sfx at={tR3 + 6} src={SFX.whoosh} volume={0.25} />
        <Sfx at={tTrap} src={SFX.whoosh} volume={0.25} />
        <Sfx at={tStrike} src={SFX.buzz} volume={0.18} />
        <div style={{ position: 'absolute', left: 50, top: 280, width: 980, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', borderLeft: `14px solid ${ALG}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', justifyContent: 'center', ...fadeUp(f, 2, 12), opacity: ease(f, 2, 12) * fadeTo(f, tTrap - 6, 0, 8) }}>
          <FitTex tex={formula} size={66} maxW={880} align="center" />
        </div>
        <Center y={518} style={{ ...fadeUp(f, tNever, 10), opacity: ease(f, tNever, 10) * fadeTo(f, tR3, 0, 8) }}>
          <div style={{ background: C.card, border: `5px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '6px 36px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.never}</div>
        </Center>
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '495px 1000px' }}>
          {[ex.rows[0], ex.rows[1], row3q].map((r, k) => (
            <div key={k} style={{ position: 'absolute', left: 90, top: ROW_Y[k], ...fadeUp(f, [tR1, tR2, tR3][k], 10) }}>
              <FitTex tex={r} size={66} maxW={820} color={k === 0 ? ALG : k === 1 ? SLOW : C.ink} />
            </div>
          ))}
          <TimeBar y={890} lang={lang} g1={g1} g2={g2} total={ease(f, tR3 + 4, 10)} ring={ring} />
        </div>
        <WrongBox y={290} tex={trap.wrong} strike={ease(f, tStrike, 10)} size={62} style={{ ...fadeUp(f, tTrap, 10), left: 110, width: 860, padding: '10px 34px' }} />
        <Center y={500} style={fadeUp(f, tWhy, 10)}>
          <div style={{ background: SLOW, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{trap.why}</div>
        </Center>
      </>
    );
  };

  const Reveal: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const hit = at(scene, 0, lang === 'en' ? 0.5 : 0.68); // the spoken answer word (eight / 8)
    const chime = at(scene, 0, 0.97);
    const trapAt = at(scene, 1, 0.02);
    return (
      <>
        <Center y={280}>
          <div style={{ transform: `scale(${pop(f, hit)})`, background: C.green, color: '#fff', borderRadius: 32, padding: '14px 56px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', display: 'flex' }}>
            <FitTex tex={ex.answer} size={120} maxW={800} color="#fff" align="center" />
          </div>
        </Center>
        {[ex.rows[0], ex.rows[1]].map((r, k) => (
          <div key={k} style={{ position: 'absolute', left: 90, top: ROW_Y[k] - 110 }}>
            <FitTex tex={r} size={66} maxW={820} color={k === 0 ? ALG : SLOW} />
          </div>
        ))}
        <div style={{ position: 'absolute', left: 90, top: ROW_Y[2] - 110, opacity: fadeTo(f, hit) }}>
          <FitTex tex={row3q} size={66} maxW={820} />
        </div>
        <div style={{ position: 'absolute', left: 90, top: ROW_Y[2] - 110, opacity: ease(f, hit, 6) }}>
          <FitTex tex={ex.rows[2]} size={66} maxW={820} color={C.green} />
        </div>
        <TimeBar y={800} lang={lang} g1={1} g2={1} total={1} />
        <WrongBox y={1075} tex={trap.wrong} strike={1} size={58} style={{ ...fadeUp(f, trapAt, 8), padding: '6px 30px' }} />
        <Center y={1240} x0={60} w={860} style={fadeUp(f, trapAt + 4, 8)}>
          <div style={{ color: C.red, fontSize: 56, fontWeight: 900 }}>{t.trapWas}</div>
        </Center>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Sfx at={hit - 31} src={SFX.riser} volume={0.3} />
        <Sfx at={trapAt} src={SFX.buzz} volume={0.2} />
        <Sequence from={chime} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
        <Confetti x={540} y={360} start={chime} seed={4} />
      </>
    );
  };

  const End: SceneComponent = ({ scene }) => {
    const f = useCurrentFrame();
    const cs = cards(lang);
    const mine = card.num;
    const tChip = at(scene, 0, 0.45);
    const CW = 190, CH = 96, GAP = 10;
    return (
      <>
        <Sfx at={0} src={SFX.whoosh} volume={0.3} />
        <Center y={278} style={fadeUp(f, 0, 10)}><div style={{ fontSize: lang === 'en' ? 68 : 72, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.endTitle}</div></Center>
        <div style={{ position: 'absolute', left: 45, top: 390, display: 'grid', gridTemplateColumns: `repeat(5, ${CW}px)`, gap: GAP }}>
          {cs.map((c, i) => {
            const me = c.num === mine;
            const s = me ? 1 + 0.08 * Math.sin(f / 5) * ease(f, 20, 10) : 1;
            return (
              <div key={c.num} style={{ height: CH, boxSizing: 'border-box', background: me ? '#fff6d6' : C.card, border: `4px solid ${GC[c.group]}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: me ? `0 0 0 7px ${C.amber}` : '0 3px 10px rgba(30,40,80,0.06)', ...fadeUp(f, 2 + i * 0.8, 8), scale: String(s), zIndex: me ? 2 : 1 }}>
                <FitTex tex={c.tex[0]} size={32} maxW={CW - 24} maxH={CH - 18} align="center" />
              </div>
            );
          })}
        </div>
        <Center y={1028} x0={60} w={860} style={fadeUp(f, tChip, 10)}>
          <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{t.endChip}</div>
        </Center>
        <Sfx at={tChip} src={SFX.click} volume={0.25} />
        <CtaPill start={at(scene, 0, 0.6)} y={1150} text={t.cta} />
      </>
    );
  };

  const wrap = (C0: SceneComponent): SceneComponent => (p) => <LangCtx.Provider value={lang}><C0 {...p} /></LangCtx.Provider>;
  const SCENES: Record<string, SceneComponent> = { hook: wrap(Hook), question: wrap(Question), think: wrap(Think), aha: wrap(Aha), reveal: wrap(Reveal), end: wrap(End) };
  return ({ timeline }) =>
    timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge={t.badge} font={lang === 'zh' ? ZH_FONT : undefined} captions={lang === 'zh' ? 'box' : 'words'} music={MUSIC} /> : null;
};

export const Short = makeShort('en');
