// Scenes of "Every AMC 8 Formula in One Video" (EN) and its Chinese cut (-zh): language-neutral, text comes from
// scene.data (content.py), UI labels from T. buildScenes(timeline, lang) maps every scene id to a component.
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-02-amc8-all-formulas';
export type Lang = 'en' | 'zh';

export const GC: Record<string, string> = { alg: '#0cc281', geo: '#7b61ff', cnt: '#3c9cf6', nt: '#ff9f1c' };
export const LESSON_DIR = `${SLUG}/lessons`;
const CHIME = staticFile('2026-11-11-pythagorean-theorem/sfx/fs-541985.mp3'); // Freesound CC0 (sfx/FREESOUND-CREDITS.md)

export const T = {
  en: { lesson: 'Full lesson + proof ▸', trap: 'Trap', pills: ['Rule', 'Quick example', 'Trap'], title: 'AMC 8 Formula Cheat Sheet', shot: '📸 Pause & screenshot', bye: 'Good luck on the AMC 8!', tag: 'Your family AI Coach' },
  zh: { lesson: '完整讲解和证明', trap: '陷阱', pills: ['规则', '快题', '陷阱'], title: 'AMC 8 公式速查表', shot: '📸 暂停截图', bye: 'AMC 8 加油！', tag: '你的家庭 AI 教练' },
};

// ---------------------------------------------------------------------------------------------------------------------
/** The TeX in content.py is shared by both languages; the Chinese cut swaps its \text{...} words (a context, read by FitTex). */
export const LangCtx = createContext<Lang>('en');
const ZH_TEXT: Record<string, string> = {
  ' R ': ' 余 ', 'R ': '余 ', ' blocks': ' 份', ' h': ' 小时', ' holes': ' 个洞', ' is odd': ' 是奇数', ' min': ' 分钟', ' mph': ' 英里/时',
  '(always)': '（总是）', '(last in cycle)': '（循环的最后一个）', '(lucky)': '（靠运气）', '(stops)': '（会停止）', '-gon: ': '边形：',
  '0 faces: ': '0面：', '1 face: ': '1面：', '2 faces: ': '2面：', '3 faces: ': '3面：', Yes: '是', 'alternating sum': '交替和', arc: '弧长',
  area: '面积', 'area: ': '面积：', 'average speed': '平均速度', big: '大', 'bigger powers': '取大的指数', count: '个数', 'cycle length': '循环长度',
  'cylinder: ': '圆柱：', 'digit sum': '数字和', 'equal?': '相等？', favorable: '符合要求', 'handshakes: ': '握手：', 'last 2 digits': '末2位',
  'last 3': '末3位', lengths: '长度', mean: '平均数', new: '新', not: '不', 'not ': '不 ', 'not parallel': '不平行', old: '原', opposite: '对立事件',
  'outside angles: ': '外角：', 'parallelogram: ': '平行四边形：', red: '红球', 'ring: ': '圆环：',
  'same-looking angles are equal': '看起来一样的角相等', sector: '扇形', 'separate cases: ': '分情况：', 'slanted side': '斜边', small: '小',
  'smaller powers': '取小的指数', 'squares: ': '正方形：', 'steps in a row: ': '连续步骤：', sum: '总和', total: '总数', 'total distance': '总路程',
  'total time': '总时间', 'triangle: ': '三角形：', volume: '体积', 'worst: ': '最坏：',
};
const ZH_WHOLE: Record<string, string> = {
  '\\text{rectangles in } m\\times n = \\dbinom{m+1}{2}\\dbinom{n+1}{2}': 'm\\times n\\text{ 方格里的长方形} = \\dbinom{m+1}{2}\\dbinom{n+1}{2}',
  '\\text{last digits of } a^n \\text{ repeat}': 'a^n\\text{ 的末位数字会循环}',
  'n + 1 \\text{ pigeons, } n \\text{ holes} \\Rightarrow \\text{two share}': 'n + 1 \\text{ 只鸽子放进 } n \\text{ 个洞} \\Rightarrow \\text{有两只同洞}',
};
export const zhTex = (tex: string) => ZH_WHOLE[tex] ?? tex.replace(/\\text\{([^}]*)\}/g, (m, w) => (w in ZH_TEXT ? `\\text{${ZH_TEXT[w]}}` : m));

type CardData = { num: number; total: number; group: string; group_name: string; name: string; tex: string[]; when: string; lesson: string };
type ExData = { num: number; total: number; group: string; group_name: string; name: string; question: string; rows: string[]; answer: string };
type TrapData = { num: number; total: number; group: string; group_name: string; wrong: string; right: string | null; why: string; question?: string | null };
type SheetItem = { num: number; name: string; tex: string[] };
export type SheetData = { group: string; group_name: string; page: number; items: SheetItem[] };

/** Layout effects that re-measure can chain (React stops a chain at 50); allow a few per frame, then stop until the next frame. */
const useBudget = () => {
  const frame = useCurrentFrame();
  const r = useRef({ frame: -1, n: 0 });
  return () => {
    if (r.current.frame !== frame) r.current = { frame, n: 0 };
    return r.current.n++ < 6;
  };
};

/** KaTeX row that shrinks (never grows) to fit maxW (and maxH); measured in the browser, so it holds for every row of every language. */
export const FitTex: React.FC<{ tex: string; size: number; maxW: number; maxH?: number; color?: string; align?: 'left' | 'center' }> = ({ tex, size, maxW, maxH, color, align = 'left' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const [tick, setTick] = useState(0);
  const lang = useContext(LangCtx);
  const ok = useBudget();
  useEffect(() => {
    if (typeof document !== 'undefined' && document.fonts) document.fonts.ready.then(() => setTick((t) => t + 1));
  }, []);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    const nk = w > 0 && h > 0 ? Math.min(1, maxW / w, maxH ? maxH / h : 1) : 1;
    if (Math.abs(nk - k) > 0.004 && ok()) setK(nk);
  });
  void tick;
  const c = align === 'center';
  return (
    <div style={{ width: c ? maxW : undefined, display: c ? 'flex' : undefined, justifyContent: 'center' }}>
      <div ref={ref} style={{ display: 'inline-block', width: 'max-content', flexShrink: 0, whiteSpace: 'nowrap', transform: `scale(${k})`, transformOrigin: c ? 'center center' : 'left center', lineHeight: 1.25, color: color ?? C.ink }}>
        <Tex tex={lang === 'zh' ? zhTex(tex) : tex} size={size} />
      </div>
    </div>
  );
};

/** Text with inline $…$ maths (a lone "$" is a dollar sign). */
const Rich: React.FC<{ text: string; size: number }> = ({ text, size }) => {
  const even = (text.match(/\$/g) ?? []).length % 2 === 0;
  if (!even) return <span>{text}</span>;
  return (
    <>
      {text.split('$').map((p, i) => (i % 2 ? <Tex key={i} tex={p} size={size * 1.08} /> : <span key={i}>{p}</span>))}
    </>
  );
};

const Chip: React.FC<{ bg: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg, color = '#fff', size = 38, children, style }) => (
  <div style={{ background: bg, color, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

/** `7 / 29` + the group chip, under the chapter pill. */
const Progress: React.FC<{ d: { num: number; total: number; group: string; group_name: string }; start?: number }> = ({ d, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: 122, display: 'flex', gap: 16, alignItems: 'center', ...fadeUp(f, start, 10) }}>
      <Chip bg={C.card} color={C.ink}>{d.num} / {d.total}</Chip>
      <Chip bg={GC[d.group]}>{d.group_name}</Chip>
    </div>
  );
};

/** Slide in from the right at the start, out to the left at the end (the formula-to-formula transition). */
const Slide: React.FC<{ scene: Scene; inn?: boolean; out?: boolean; children: React.ReactNode }> = ({ scene, inn, out, children }) => {
  const f = useCurrentFrame();
  const a = inn ? ease(f, 0, 12) : 1;
  const b = out ? ease(f, scene.frames - 11, 10) : 0;
  return <AbsoluteFill style={{ opacity: a * (1 - b), transform: `translateX(${(1 - a) * 150 - b * 150}px)` }}>{children}</AbsoluteFill>;
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const lastIdx = (scene: Scene) => scene.lines.length - 1;

// ---------------------------------------------------------------------------------------------------------------------
export const Intro: React.FC<{ scene: Scene; lang: Lang }> = ({ scene, lang }) => {
  const f = useCurrentFrame();
  const cards = (scene.data as { cards: { tex: string; group: string }[] }).cards;
  const rand = mulberry32(29);
  const CW = 300, CH = 100, X0 = 60, Y0 = 304;
  const dim = 1 - 0.4 * ease(f, at(scene, 1, 0), 14);
  const L = lastIdx(scene);
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 92, fontSize: 220, fontWeight: 900, lineHeight: 1, color: C.violet, ...fadeUp(f, 4, 16) }}>29</div>
      <div style={{ position: 'absolute', left: 470, top: 128, fontSize: 70, fontWeight: 900, color: C.ink, ...fadeUp(f, 12, 16) }}>
        {lang === 'en' ? 'AMC 8 formulas' : 'AMC 8 必背公式'}
      </div>
      <div style={{ position: 'absolute', left: 470, top: 218, display: 'flex', gap: 16 }}>
        {T[lang].pills.map((p, i) => (
          <Chip key={i} bg={[C.primary, C.violet, C.red][i]} size={42} style={{ ...fadeUp(f, at(scene, L, 0.12 + i * 0.22), 10), transform: `scale(${pop(f, at(scene, L, 0.12 + i * 0.22))})` }}>{p}</Chip>
        ))}
      </div>
      <div style={{ opacity: dim }}>
        {cards.map((c, i) => {
          const t = ease(f, 2 + i * 1.5, 26);
          const [fx, fy] = [(rand() - 0.5) * 2600, 900 + rand() * 700];
          const col = GC[c.group];
          return (
            <div key={i} style={{ position: 'absolute', left: X0 + (i % 6) * (CW + 8), top: Y0 + Math.floor(i / 6) * (CH + 8), width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `4px solid ${col}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, t * 3), transform: `translate(${(1 - t) * fx}px, ${(1 - t) * fy}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <FitTex tex={c.tex} size={36} maxW={CW - 32} maxH={CH - 22} align="center" />
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
// rough natural width of a formula row (px at size 78), to decide whether the card needs the full-width layout
const naturalW = (t: string, size: number) => (t.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\\]/g, '').length * 35 * size) / 78;
const rowSize = (i: number, k = 1) => Math.round((i === 0 ? 78 : 60) * k);

export const Card: React.FC<{ scene: Scene; lang: Lang }> = ({ scene, lang }) => {
  const f = useCurrentFrame();
  const d = scene.data as CardData;
  const col = GC[d.group];
  const n = d.tex.length;
  const L = lastIdx(scene);
  const tWhen = at(scene, L, L === 0 ? 0.55 : 0.05);
  const zoom = 1 + 0.03 * (f / scene.frames);
  // wide: a single long row would shrink below the spec size next to the panel, so it gets the full width and the panel goes below
  const wide = n === 1 && naturalW(d.tex[0], 78) > 880;
  const cardW = wide ? 1760 : 990;
  const estOf = (k: number) => 60 + d.tex.reduce((s, t, i) => s + rowSize(i, k) * (/dfrac|dbinom/.test(t) ? 2.7 : 1.55), 0) + 22 * (n - 1);
  const sk = 1;
  const estH = estOf(sk);
  const pw = wide ? 640 : 760, ph = wide ? 250 : 300;
  return (
    <Slide scene={scene} inn>
      <Progress d={d} start={4} />
      <div style={{ position: 'absolute', left: 80, top: 198, width: 1760, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: col, ...fadeUp(f, 6, 12) }}>{d.name}</div>
        <div style={fadeUp(f, tWhen, 12)}>
          <Chip bg={col} size={42} style={{ padding: '8px 32px' }}>{d.when}</Chip>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 304, width: cardW }}>
        <div style={{ width: cardW, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '30px 40px 30px 52px', borderLeft: `14px solid ${col}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 22 }}>
          {d.tex.map((t, i) => (
            <div key={i} style={fadeUp(f, at(scene, 0, 0.1 + (0.45 * i) / n), 12)}>
              <FitTex tex={t} size={rowSize(i, sk)} maxW={cardW - 100} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: wide ? 1200 : 1090, top: wide ? 304 + estH + 40 : 290, width: pw, ...fadeUp(f, 10, 16) }}>
        <div style={{ width: pw, height: ph, borderRadius: 24, overflow: 'hidden', boxShadow: '0 14px 40px rgba(30,40,80,0.16)', background: C.card }}>
          <Img src={staticFile(`${LESSON_DIR}/${d.lesson}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})` }} />
        </div>
        <div style={{ marginTop: wide ? 6 : 16, fontSize: wide ? 30 : 36, fontWeight: 800, color: C.muted, textAlign: 'center' }}>{T[lang].lesson}</div>
      </div>
    </Slide>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** Where the working starts: the line after the one that ends the question (first line ending in "?"). */
const solutionStart = (scene: Scene) => {
  const L = lastIdx(scene);
  let q = 0;
  for (let i = 0; i < L; i++) if (/[?？]$/.test(scene.lines[i].caption.trim())) { q = i; break; }
  return Math.min(q + 1, L);
};

export const Example: React.FC<{ scene: Scene; lang: Lang; formula: string }> = ({ scene, lang, formula }) => {
  void lang;
  const f = useCurrentFrame();
  const d = scene.data as ExData;
  const col = GC[d.group];
  const L = lastIdx(scene);
  const R = d.rows.length;
  const tAns = at(scene, L, 0.86);
  const T0 = at(scene, solutionStart(scene), 0.04);
  const rowT = (k: number) => (k === R - 1 ? tAns - 4 : Math.round(T0 + ((tAns - T0) * (k + 1)) / (R + 0.5)));
  const s = pop(f, tAns);
  return (
    <>
      <Progress d={d} />
      <div style={{ position: 'absolute', left: 800, top: 114, width: 1040, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${col}`, padding: '8px 30px', display: 'flex', alignItems: 'center', ...fadeUp(f, 4, 12) }}>
        <FitTex tex={formula.replace(/\\dfrac/g, '\\tfrac').replace(/\\dbinom/g, '\\tbinom')} size={48} maxW={980} maxH={74} color={col} />
      </div>
      <div style={{ position: 'absolute', left: 80, top: 266, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.02), 12) }}>
        <Rich text={d.question} size={54} />
      </div>
      <div style={{ position: 'absolute', left: 120, top: 462, width: 1060, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {d.rows.map((r, k) => (
          <div key={k} style={fadeUp(f, rowT(k), 10)}>
            <FitTex tex={r} size={68} maxW={1060} color={k === R - 1 ? C.ink : C.ink} />
          </div>
        ))}
      </div>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1220, top: 520, width: 620, display: 'flex', justifyContent: 'center', transform: `scale(${s})` }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '16px 52px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', maxWidth: 620, boxSizing: 'border-box', display: 'flex', justifyContent: 'center' }}>
            <FitTex tex={d.answer} size={104} maxW={510} color="#fff" align="center" />
          </div>
        </div>
      )}
      <Chime at={tAns} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** A trap row: red ✗ (struck through by `strike` 0..1) or green ✓. */
const TrapRow: React.FC<{ ok: boolean; tex: string; strike?: number; aside?: React.ReactNode; style?: React.CSSProperties }> = ({ ok, tex, strike = 0, aside, style }) => (
  <div style={{ boxSizing: 'border-box', background: ok ? '#f1fbf5' : '#fff5f5', border: `5px solid ${ok ? C.green : C.red}`, borderRadius: 28, padding: '24px 44px', display: 'flex', alignItems: 'center', gap: 30, ...style }}>
    <div style={{ fontSize: 96, fontWeight: 900, color: ok ? C.green : C.red, lineHeight: 1 }}>{ok ? '✓' : '✗'}</div>
    <div style={{ position: 'relative' }}>
      <FitTex tex={tex} size={68} maxW={aside ? 860 : 1500} />
      {!ok && <div style={{ position: 'absolute', left: -12, right: -12, top: '50%', height: 8, borderRadius: 4, background: C.red, transformOrigin: 'left center', transform: `scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />}
    </div>
    {aside && <div style={{ marginLeft: 'auto' }}>{aside}</div>}
  </div>
);

const Why: React.FC<{ text: string; small?: boolean }> = ({ text, small }) => (
  <div style={{ background: C.card, border: `5px solid ${C.red}`, color: C.red, borderRadius: 999, padding: small ? '8px 32px' : '10px 48px', fontSize: small ? 40 : 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
);

// ---------------------------------------------------------------------------------------------------------------------
export const Trap: React.FC<{ scene: Scene; lang: Lang }> = ({ scene, lang }) => {
  const f = useCurrentFrame();
  const d = scene.data as TrapData;
  const L = lastIdx(scene);
  const tStrike = L === 0 ? at(scene, 0, 0.74) : at(scene, 0, 0.92);
  const tRight = L === 0 ? at(scene, 0, 0.8) : at(scene, L, 0.12);
  const strike = ease(f, tStrike, 10);
  return (
    <Slide scene={scene} out>
      <Progress d={d} />
      <div style={{ position: 'absolute', left: 800, top: 122, ...fadeUp(f, 4, 10) }}>
        <Chip bg={C.red}>{T[lang].trap}</Chip>
      </div>
      {/* A trap with its own question (data.question): question card, then ✗ and ✓ rows in one column, so a tall
          fraction or binomial pushes the ✓ row down instead of running under it. Without one: the fixed rows. */}
      {d.question ? (
        <div style={{ position: 'absolute', left: 80, top: 200, width: 1760, display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div style={{ background: C.card, borderRadius: 28, padding: '20px 44px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 0, 0.02), 12) }}>
            <Rich text={d.question} size={54} />
          </div>
          <TrapRow ok={false} tex={d.wrong} strike={strike} style={fadeUp(f, 6, 12)} />
          {/* the why pill rides in the ✓ row here: a third row would reach the captions */}
          <TrapRow ok tex={d.right ?? ''} aside={<Why text={d.why} small />} style={fadeUp(f, tRight, 12)} />
        </div>
      ) : (
        <>
          <TrapRow ok={false} tex={d.wrong} strike={strike} style={{ position: 'absolute', left: 80, top: 250, width: 1760, ...fadeUp(f, 6, 12) }} />
          {d.right && <TrapRow ok tex={d.right} style={{ position: 'absolute', left: 80, top: 470, width: 1760, ...fadeUp(f, tRight, 12) }} />}
          <div style={{ position: 'absolute', left: 80, top: 730, width: 1760, display: 'flex', justifyContent: 'center', ...fadeUp(f, tRight + 4, 10) }}><Why text={d.why} /></div>
        </>
      )}
    </Slide>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
/** One cheat-sheet card: number badge, name, every formula row (shrinks to fit). */
export const SheetCard: React.FC<{ item: SheetItem; col: string; w: number; h: number; fs: number }> = ({ item, col, w, h, fs }) => {
  const head = fs * 1.25 + 8;
  return (
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 20, borderTop: `8px solid ${col}`, padding: '8px 18px 6px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', gap: 4, overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: head }}>
        <div style={{ background: col, color: '#fff', borderRadius: 999, minWidth: fs * 1.25, height: fs * 1.25, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs * 0.82, fontWeight: 900, padding: '0 6px' }}>{item.num}</div>
        <div style={{ fontSize: fs, fontWeight: 900, color: C.ink, whiteSpace: 'nowrap' }}>{item.name}</div>
      </div>
      <FitRows rows={item.tex} size={Math.round(fs * 1.15)} maxW={w - 40} maxH={h - head - 30} />
    </div>
  );
};

/** All rows of a card, shrunk together until they fit the card's height (rows keep their own width fit). */
const FitRows: React.FC<{ rows: string[]; size: number; maxW: number; maxH: number }> = ({ rows, size, maxW, maxH }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  const ok = useBudget();
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const nk = Math.min(1, maxH / (el.offsetHeight || 1));
    if (Math.abs(nk - k) > 0.004 && ok()) setK(nk);
  });
  return (
    <div style={{ height: maxH, display: 'flex', alignItems: 'center' }}>
      <div ref={ref} style={{ width: maxW, display: 'flex', flexDirection: 'column', gap: 2, transform: `scale(${k})`, transformOrigin: 'left center' }}>
        {rows.map((t, i) => (
          <FitTex key={i} tex={t} size={size} maxW={maxW} />
        ))}
      </div>
    </div>
  );
};

export const Sheet16: React.FC<{ scene: Scene; lang: Lang }> = ({ scene, lang }) => {
  const f = useCurrentFrame();
  const d = scene.data as SheetData;
  const col = GC[d.group];
  const rows = Math.ceil(d.items.length / 3);
  const W = 568, GAP = 14, H = rows === 3 ? 214 : 330;
  const showAt = at(scene, 0, 0);
  void showAt;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 104, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, 0, 8) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.ink }}>{T[lang].title}</div>
        <Chip bg={col} size={36}>{d.group_name}</Chip>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{d.page}/4</div>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 108, fontSize: 36, fontWeight: 800, color: C.ink, background: '#fff6d6', borderRadius: 999, padding: '8px 26px', ...fadeUp(f, 6, 8) }}>{T[lang].shot}</div>
      <div style={{ position: 'absolute', left: 80, top: 170, display: 'grid', gridTemplateColumns: `repeat(3, ${W}px)`, gap: GAP }}>
        {d.items.map((it, i) => (
          <div key={it.num} style={fadeUp(f, 2 + Math.floor(i / 3) * 3, 10)}>
            <SheetCard item={it} col={col} w={W} h={H} fs={rows <= 2 ? 40 : lang === 'zh' ? 32 : 31} />
          </div>
        ))}
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
export const Outro: React.FC<{ scene: Scene; lang: Lang; lessons: string[] }> = ({ scene, lang, lessons }) => {
  const f = useCurrentFrame();
  const L = lastIdx(scene);
  const TW = 292, TH = 114;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(6, ${TW}px)`, gap: 12 }}>
          {lessons.map((l, i) => (
            <div key={i} style={{ width: TW, height: TH, borderRadius: 14, overflow: 'hidden', background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.12)', ...fadeUp(f, 2 + i * 2, 12) }}>
              <Img src={staticFile(`${LESSON_DIR}/${l}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>
      <SignOff start={at(scene, L, 0.35)} text={T[lang].bye} tagline={T[lang].tag} size={lang === 'en' ? 130 : 130} />
    </>
  );
};

// ---------------------------------------------------------------------------------------------------------------------
export const buildScenes = (timeline: Timeline, lang: Lang): Record<string, SceneComponent> => {
  const cardScenes = timeline.scenes.filter((s) => /^f\d\d$/.test(s.id));
  const lessons = cardScenes.map((s) => (s.data as CardData).lesson);
  const formulaOf = (id: string) => (cardScenes.find((s) => s.id === id.slice(0, 3))!.data as CardData).tex[0];
  const out: Record<string, SceneComponent> = {};
  for (const s of timeline.scenes) {
    const id = s.id;
    const inner: SceneComponent =
      id === 'intro' ? ({ scene }) => <Intro scene={scene} lang={lang} />
      : id === 'outro' ? ({ scene }) => <Outro scene={scene} lang={lang} lessons={lessons} />
      : id.startsWith('sheet-') ? ({ scene }) => <Sheet16 scene={scene} lang={lang} />
      : id.endsWith('-ex') ? ({ scene }) => <Example scene={scene} lang={lang} formula={formulaOf(id)} />
      : id.endsWith('-trap') ? ({ scene }) => <Trap scene={scene} lang={lang} />
      : ({ scene }) => <Card scene={scene} lang={lang} />;
    out[id] = (p) => <LangCtx.Provider value={lang}>{inner(p)}</LangCtx.Provider>;
  }
  return out;
};

void [clamp, range];
