import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import GAPS from './gaps.json';
import {
  AMB, Card, Chime, Choices5, DT, ERR, Fig, type FigProps, Fx, GRN, MarkIcon, OK, Pool, Rw, SLUG, Strike, TICK, Tag, VIO, Vis, W, X, rowsXY, tileXY,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Frame (scene-relative) where `phrase` starts in line i (position estimated from its character offset). */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const txt = l.text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = txt.toLowerCase().indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * (0.05 + 0.88 * (k / txt.length))) + off;
};
/** Voiced segments (seconds) of a line, from the WAV: [start, end][]. */
const segs = (s: Scene, i: number) => ((GAPS as Record<string, number[][]>)[`${s.id}/${i}`] ?? [[0, s.lines[i].frames / 30]]);
/** Frame where the line's last voiced sound ends (answer chimes go here). */
const voicedEnd = (s: Scene, i: number) => s.lines[i].from + Math.round(segs(s, i).slice(-1)[0][1] * 30);
/** Frames of the pause in a "<short pause>" line: [pause start, speech resumes]. */
const pauseAt = (s: Scene, i: number): [number, number] => {
  const g = segs(s, i);
  const k = g.length - 1;
  return [s.lines[i].from + Math.round(g[k - 1 >= 0 ? k - 1 : 0][1] * 30), s.lines[i].from + Math.round(g[k][0] * 30)];
};

const tc = (col: string, s: string | number) => `\\textcolor{${col}}{${s}}`;
const vi = (s: string | number) => tc(VIO, s);
const gr = (s: string | number) => tc('#0a9d68', s);
const am = (s: string | number) => tc(AMB, s);
const TOPW = vi('\\text{top}');
const BOTW = gr('\\text{bottom}');

/** A row whose maths changes at frame `at` (both versions share one spot, so nothing shifts). */
const Swap: React.FC<{ a: string; b: string; at: number; start: number; size: number }> = ({ a, b, at, start, size }) => {
  const f = useCurrentFrame();
  return <X tex={f >= at ? b : a} size={size} start={start} />;
};
/** Fades its children down to 25% from frame `at`. */
const Dim: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: 1 - 0.75 * ease(f, at, 12), display: 'inline-flex' }}>{children}</span>;
};

const dg = (v: string, a: number, extra: Partial<{ b: number; color: string }> = {}) => [{ v, a, ...extra }];

// ---------- question card + figure (shared layout) ----------
const QCARD_X = 80;
const QFIG = { cx: 1300, y0: 140, s: 1.0 };
const QCard: React.FC<{ m?: { a?: number; b?: number; c?: number }; variant?: boolean }> = ({ m = {}, variant }) => (
  <Card x={QCARD_X} y={150} w={860} start={-99} style={{ padding: '22px 34px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 8 }}>
      <Mark on={m.a ?? 1e9}><Tex tex="\overline{ABC}" size={62} /></Mark>
      <Tex tex="+" size={62} />
      <Mark on={m.b ?? 1e9}><Tex tex="\overline{DEF}" size={62} /></Mark>
      <Tex tex="=" size={62} />
      <Mark on={m.c ?? 1e9}><Tex tex="\overline{GHIJ}" size={62} /></Mark>
    </div>
    <div style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
      {variant ? (
        <>Same puzzle, but the hundreds digit of GHIJ can't be 0. What's the smallest now?</>
      ) : (
        <>The ten letters stand for the ten digits 0 to 9, each used once, and no number starts with 0. What is the smallest possible value of GHIJ?</>
      )}
    </div>
  </Card>
);
const QFig: React.FC<Omit<FigProps, 'cx' | 'y0' | 's'>> = (p) => <Fig {...QFIG} {...p} />;
const QPool: React.FC<{ start?: number; pop?: boolean; lit?: [number, number] }> = (p) => <Pool cx={QFIG.cx + 70} y={700} s={0.85} {...p} />;
const QChoices: React.FC<{ pulse?: number[]; hot?: { i: number; a: number; b?: number } }> = (p) => <Choices5 x={QCARD_X} y={740} size={44} {...p} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const small = wf(scene, 0, 'How small');
  return (
    <Bg>
      <Fig cx={520} y0={150} s={1.1} />
      <Pool cx={1400} y={400} s={0.95} start={wf(scene, 0, 'Ten digits')} pop />
      <Tag x={1400} y={560} c start={small} color={GRN} size={64}>smallest GHIJ?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const a = wf(scene, 0, 'A B C');
  const d = wf(scene, 0, 'D E F');
  const g = wf(scene, 0, 'G H I J');
  const three = wf(scene, 0, 'three-digit');
  const four = wf(scene, 0, 'four-digit');
  const z = wf(scene, 1, 'zero to nine');
  const nz = wf(scene, 1, 'No number starts');
  return (
    <Bg>
      <QCard m={{ a, b: d, c: g }} />
      <QFig hl={[{ ids: 'ABC', a, b: a + 40, kind: 'ring' }, { ids: 'DEF', a: d, b: d + 40, kind: 'ring' }, { ids: 'GHIJ', a: g, b: g + 40, kind: 'ring' }, { ids: 'ADG', a: nz, b: 1e9, color: ERR, kind: 'dash' }]} />
      <Tag x={955} y={242} start={three} color={VIO} size={34}>3-digit</Tag>
      <Tag x={955} y={362} start={three + 8} color={VIO} size={34}>3-digit</Tag>
      <Tag x={QFIG.cx} y={600} c start={four} color={GRN} size={36}>4-digit</Tag>
      <QPool start={z} pop />
      <Tag x={QFIG.cx} y={750} c start={nz} color={ERR} size={40}>no leading 0</Tag>
      <QChoices />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const top = wf(scene, 1, 'Six digits');
  const bot = wf(scene, 1, 'four make');
  const rep = wf(scene, 1, 'none repeats');
  const small = wf(scene, 1, 'Make the answer');
  return (
    <Bg>
      <QCard m={{ a: -9, b: -9, c: -9 }} />
      <QFig hl={[{ ids: 'ABCDEF', a: top, b: 1e9, kind: 'glow' }, { ids: 'GHIJ', a: bot, b: 1e9, kind: 'glow' }]} />
      <QPool />
      <Tag x={1570} y={302} start={top} color={VIO} size={40}>6 on top</Tag>
      <Tag x={1570} y={505} start={bot} color={GRN} size={36}>4 in the answer</Tag>
      <Tag x={QFIG.cx} y={750} c start={rep} color={ERR} size={40}>no repeats</Tag>
      <Tag x={1570} y={600} start={small} color={AMB} size={36}>smallest GHIJ</Tag>
      <QChoices />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard m={{ a: -9, b: -9, c: -9 }} />
    <QChoices />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1-carry ----------
const XL = 420;
const XR = 560;
const SlotBox: React.FC<{ x: number; y: number; start: number; on?: string }> = ({ x, y, start, on }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${on ? AMB : '#b5bcc9'}`, background: on ? 'rgba(245,159,10,0.16)' : 'transparent', opacity: p, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: AMB }}>{on}</div>
  );
};
const SolCarry: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const t7 = wf(scene, 0, 'seven plus');
  const t9 = wf(scene, 0, 'nine.');
  const t16 = wf(scene, 0, 'sixteen');
  const t6 = wf(scene, 0, 'write six');
  const t1 = wf(scene, 0, 'carry one');
  const mv = ease(f, t1 + 6, 30);
  const sx = XR + 90 + (XL - XR - 90) * mv;
  const sy = 600 + (200 - 600) * mv;
  const landed = mv >= 1;
  return (
    <Bg>
      <SlotBox x={XL} y={200} start={t1} on={landed ? '1' : undefined} />
      <DT x={XR} y={320} w={110} h={110} size={76} t="7" color={VIO} start={t7} />
      <DT x={XR} y={450} w={110} h={110} size={76} t="9" color={VIO} start={t9} />
      <div style={{ position: 'absolute', left: XL - 100, top: 432, width: 80, textAlign: 'center', fontSize: 76, fontWeight: 800, color: C.muted, opacity: ease(f, t9, 10) }}>+</div>
      <div style={{ position: 'absolute', left: XL - 100, top: 527, width: 300, height: 6, background: '#aeb6c4', borderRadius: 3, opacity: ease(f, t16, 10) }} />
      <DT x={XR} y={610} w={110} h={110} size={76} t="6" color={GRN} start={t6} />
      {!landed && f >= t1 && (
        <div style={{ position: 'absolute', left: sx - 40, top: sy - 40, width: 80, height: 80, borderRadius: 20, background: 'rgba(245,159,10,0.2)', border: `4px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: AMB, opacity: ease(f, t1, 8), boxSizing: 'border-box' }}>1</div>
      )}
      <Vis b={l(1, 0)}>
        <Rw x={800} y={320}>
          <X tex="7 + 9" size={84} start={t7} />
          <X tex="= 16" size={84} start={t16} />
        </Rw>
      </Vis>
      <Vis a={l(1, 0)}>
        <Card x={760} y={230} w={1000} start={wf(scene, 1, 'seven and nine')} style={{ padding: '16px 34px' }}>
          <Rw x={0} y={0} style={{ position: 'static', transform: 'none' }}>
            <W size={44} color={C.muted}>before:</W>
            <X tex="7 + 9 = 16" size={70} />
          </Rw>
        </Card>
        <Card x={760} y={500} w={1000} start={wf(scene, 1, 'six and the carried')} style={{ padding: '16px 34px' }}>
          <Rw x={0} y={0} style={{ position: 'static', transform: 'none' }}>
            <W size={44} color={C.muted}>after:</W>
            <X tex="6 + 1 = 7" size={70} />
          </Rw>
        </Card>
      </Vis>
      <Vis a={l(2, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M1260 375 L1260 488 M1240 466 L1260 490 L1280 466" stroke={ERR} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, wf(scene, 2, 'Nine less'), 12)} />
        </svg>
        <Fx start={wf(scene, 2, 'Nine less')} style={{ position: 'absolute', left: 1310, top: 395, fontSize: 70, fontWeight: 900, color: ERR }}>−9</Fx>
        <Card x={700} y={690} w={1100} start={wf(scene, 2, 'every carry')} color={GRN} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '16px 30px' }}>
          each carry: digit total drops by 9
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-totals ----------
const TF = { cx: 520, y0: 150, s: 0.85 };
const Brace: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; start: number; vertical?: boolean }> = ({ x1, y1, x2, y2, color, start, vertical }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const d = vertical ? `M${x1} ${y1} Q${x1 + 16} ${y1} ${x1 + 16} ${y1 + 16} L${x1 + 16} ${(y1 + y2) / 2 - 12} L${x1 + 28} ${(y1 + y2) / 2} L${x1 + 16} ${(y1 + y2) / 2 + 12} L${x1 + 16} ${y2 - 16} Q${x1 + 16} ${y2} ${x1} ${y2}` : `M${x1} ${y1} Q${x1} ${y1 + 16} ${x1 + 16} ${y1 + 16} L${(x1 + x2) / 2 - 12} ${y1 + 16} L${(x1 + x2) / 2} ${y1 + 28} L${(x1 + x2) / 2 + 12} ${y1 + 16} L${x2 - 16} ${y1 + 16} Q${x2} ${y1 + 16} ${x2} ${y1}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <path d={d} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const SolTotals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const R = rowsXY(TF.cx, TF.y0, TF.s);
  const t45 = wf(scene, 0, 'add to');
  const tb = wf(scene, 1, 'bottom total');
  const tt = wf(scene, 1, 'The six top');
  const l3a = wf(scene, 2, 'Top plus');
  const l3b = wf(scene, 2, 'top is bottom');
  const l4 = l(3, 0);
  const slide = ease(f, l4 + 4, 24);
  return (
    <Bg>
      <Fig {...TF} hl={[{ ids: 'GHIJ', a: tb, b: tt, color: GRN, kind: 'glow' }, { ids: 'ABCDEF', a: tt, b: l(2, 0), color: VIO, kind: 'glow' }]} />
      <Pool cx={TF.cx} y={700} s={0.75} lit={[l(0, 0.1), l(1, 0)]} />
      <Brace x1={R.left + 12} y1={R.bottom + 6} x2={R.right - 12} y2={R.bottom + 6} color={GRN} start={tb} />
      <Fx start={tb} style={{ position: 'absolute', left: TF.cx, top: R.bottom + 40, transform: 'translateX(-50%)', fontSize: 46, fontWeight: 800, color: '#0a9d68' }}>bottom total</Fx>
      <Brace x1={R.right + 8} y1={R.top + 70} x2={R.right + 8} y2={R.bottom - 130} color={VIO} start={tt} vertical />
      <Fx start={tt} style={{ position: 'absolute', left: R.right + 48, top: R.top + 130, fontSize: 46, fontWeight: 800, color: VIO }}>top total</Fx>
      <Rw x={1010} y={260}>
        <X tex="0 + 1 + 2 + \dots + 9 = 45" size={58} start={t45 - 20} />
      </Rw>
      <Rw x={1010} y={400}>
        <X tex={`${TOPW} + ${BOTW} = 45`} size={56} start={l3a} end={l4 + 4} />
      </Rw>
      <div style={{ position: 'absolute', left: 1010, top: 0, transform: `translateY(${-120 * slide}px)`, opacity: 1 - ease(f, l4 + 28, 8) }}>
        <Rw x={0} y={540}>
          <X tex={`${TOPW} = ${BOTW} + 9 \\times \\text{carries}`} size={56} start={l3b} />
        </Rw>
      </div>
      <Rw x={960} y={400}>
        <X tex={`${BOTW} + ${BOTW} + 9 \\times \\text{carries} = 45`} size={42} start={l4 + 30} />
      </Rw>
    </Bg>
  );
};

// ---------- sol1-cases ----------
const CF = { cx: 480, y0: 150, s: 0.8 };
const CaseRow: React.FC<{ y: number; tex: string; start: number; ok?: boolean; tag?: string; strikeAt?: number }> = ({ y, tex, start, ok, tag, strikeAt }) => (
  <>
    <Rw x={840} y={y}>
      {strikeAt === undefined ? <X tex={tex} size={46} start={start} /> : <Strike at={strikeAt}><X tex={tex} size={46} start={start} /></Strike>}
    </Rw>
    {ok !== undefined && <MarkIcon ok={ok} x={1740} y={y - 27} start={start + 24} />}
    {tag && <Tag x={1300} y={y + 40} start={start + 20} color={ERR} size={36}>{tag}</Tag>}
  </>
);
const SolCases: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const R = rowsXY(CF.cx, CF.y0, CF.s);
  const t1 = wf(scene, 0, 'must carry');
  return (
    <Bg>
      <Fig {...CF} slots={{ 0: t1 }} carries={[{ col: 0, v: '1', a: t1 + 6 }]} hl={[{ ids: 'GHIJ', a: l(4, 0), b: 1e9, color: GRN, kind: 'glow' }]} />
      <Fx start={t1 + 6} style={{ position: 'absolute', left: 80, top: R.carryY - 24, fontSize: 38, fontWeight: 800, color: AMB }}>must carry</Fx>
      <Card x={840} y={170} w={720} start={wf(scene, 0, 'So: one')} style={{ padding: '10px 30px', fontSize: 50, fontWeight: 800 }}>1, 2 or 3 carries</Card>
      <CaseRow y={340} tex={`1 \\text{ carry}: 45 - 9 = 36,\\ 36 \\div 2 = 18`} start={l(1, 0.05)} ok />
      <CaseRow y={480} tex={`2 \\text{ carries}: 45 - 18 = 27`} start={l(2, 0.05)} ok={false} tag="odd" strikeAt={wf(scene, 2, "It's odd")} />
      <CaseRow y={620} tex={`3 \\text{ carries}: 45 - 27 = 18,\\ 18 \\div 2 = 9`} start={l(3, 0.05)} ok />
      <Fx start={wf(scene, 4, 'nine, or eighteen')} style={{ position: 'absolute', left: CF.cx, top: R.bottom + 20, transform: 'translateX(-50%)', background: GRN, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 50, fontWeight: 900 }}>
        G + H + I + J = 9 or 18
      </Fx>
    </Bg>
  );
};

// ---------- sol1-build ----------
const BF = { cx: 480, y0: 150, s: 0.85 };
const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const tG = wf(scene, 0, 'G is one');
  const tH = wf(scene, 1, 'zero in the');
  const tI = wf(scene, 3, 'at least two');
  const tJ = wf(scene, 3, 'plus six');
  const tTop = wf(scene, 4, 'four hundred thirty-seven');
  const tBot = wf(scene, 4, 'five hundred eighty-nine');
  const [pStart, pEnd] = pauseAt(scene, 4);
  const tAns = wf(scene, 5, 'one thousand twenty-six');
  const top = [4, 3, 7, 5, 8, 9];
  const used: Record<number, number> = { 1: tG, 0: tH, 2: tI, 6: tJ };
  top.forEach((d, i) => { used[d] = (i < 3 ? tTop : tBot) + (i % 3) * 8; });
  const eight = wf(scene, 2, 'Aim for eight');
  return (
    <Bg>
      <Fig {...BF}
        dig={{
          G: dg('1', tG), H: dg('0', tH), I: dg('2', tI), J: dg('6', tJ),
          A: dg('4', tTop), B: dg('3', tTop + 8), C: dg('7', tTop + 16), D: dg('5', tBot), E: dg('8', tBot + 8), F: dg('9', tBot + 16),
        }}
        slots={{ 0: pStart, 1: pStart, 2: pStart }}
        carries={[{ col: 2, v: '1', a: pStart + 3 }, { col: 1, v: '1', a: pStart + 10 }, { col: 0, v: '1', a: pStart + 17 }]}
      />
      <Pool cx={BF.cx} y={700} s={0.75} used={used} />
      <Vis b={l(4, 0)}>
        <Rw x={960} y={220}><X tex="\text{under } 1000 + \text{under } 1000 \to \text{under } 2000" size={42} start={wf(scene, 0, 'Each top')} /></Rw>
        <Rw x={960} y={330}><X tex="1 + 0 + I + J = 9 \text{ or } 18" size={54} start={wf(scene, 1, 'Then one')} /></Rw>
        <Rw x={960} y={450}>
          <Swap a="I + J = 8 \text{ or } 17" b={`I + J = ${gr('\\boxed{8}')} \\text{ or } 17`} at={eight} start={wf(scene, 2, 'So the last')} size={54} />
        </Rw>
        <Rw x={960} y={540}><X tex="17 = 8 + 9" size={46} start={wf(scene, 2, 'Seventeen needs')} color={AMB} /><W size={40} color="#0a9d68" start={eight}>aim lower: 8</W></Rw>
        <Rw x={960} y={660}><X tex="2 + 6 = 8" size={58} start={wf(scene, 3, 'Two, plus six', 0) + 0} /></Rw>
      </Vis>
      <Vis a={l(4, 0)}>
        <Rw x={900} y={290}>
          <X tex="437 + 589" size={84} start={tTop} />
          <X tex="= 1026" size={84} start={pEnd} color={OK} />
        </Rw>
      </Vis>
      <Vis a={l(5, 0)}>
        <Fx start={wf(scene, 5, 'Every digit')} style={{ position: 'absolute', left: 900, top: 410, fontSize: 52, fontWeight: 800 }}><span style={{ color: OK }}>✓ </span>each digit once</Fx>
        <Fx start={tAns} dy={30} style={{ position: 'absolute', left: 900, top: 520, background: OK, color: '#fff', borderRadius: 36, padding: '14px 44px', fontSize: 90, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>1026 · Choice B</Fx>
      </Vis>
      <Chime at={voicedEnd(scene, 5) + 2} />
    </Bg>
  );
};

// ---------- sol2 ----------
const S2F = { cx: 470, y0: 150, s: 0.72 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const R = rowsXY(S2F.cx, S2F.y0, S2F.s);
  const t5 = l(4, 0);
  const t7 = l(6, 0);
  const t8 = l(7, 0);
  const drop = wf(scene, 1, 'The nines drop');
  const tl = wf(scene, 2, 'forty-five minus');
  return (
    <Bg>
      <Fig {...S2F} dig={{ G: dg('1', t7 + 4) }} hl={[{ ids: 'ABCDEF', a: l(2, 0.3), b: l(3, 0), color: VIO, kind: 'glow' }, { ids: 'GHIJ', a: l(3, 0), b: l(4, 0), color: GRN, kind: 'glow' }]} />
      <Fx start={tl} end={t5} style={{ position: 'absolute', left: R.right + 40, top: R.abc - 50, fontSize: 38, fontWeight: 800, color: VIO, lineHeight: 1.2, whiteSpace: 'normal' }}>remainder of<br />45 − bottom</Fx>
      <Fx start={wf(scene, 3, 'The answer')} end={t5} style={{ position: 'absolute', left: R.right + 40, top: R.sum - 30, fontSize: 38, fontWeight: 800, color: '#0a9d68', lineHeight: 1.2, whiteSpace: 'normal' }}>remainder of<br />bottom</Fx>
      <Fx start={wf(scene, 3, 'Same number')} end={t5} style={{ position: 'absolute', left: R.right + 40, top: R.def - 4, fontSize: 44, fontWeight: 900, color: AMB, whiteSpace: 'nowrap' }}>= <span style={{ fontSize: 36 }}>same number</span></Fx>
      <Vis b={t5}>
        <Card x={1040} y={180} w={820} start={l(0, 0.1)} color={VIO} style={{ fontSize: 40, fontWeight: 800, padding: '14px 26px', lineHeight: 1.25 }}>
          a number and its digit total leave the same remainder ÷ 9
        </Card>
        <Rw x={1040} y={420}>
          <X tex="100 =" size={56} start={wf(scene, 1, 'One hundred')} />
          <Dim at={drop}><X tex="99" size={56} start={wf(scene, 1, 'ninety-nine')} color={VIO} /></Dim>
          <X tex="+ 1" size={56} start={wf(scene, 1, 'plus one')} />
        </Rw>
        <Rw x={1040} y={520}>
          <X tex="10 =" size={56} start={wf(scene, 1, 'and ten')} />
          <Dim at={drop}><X tex="9" size={56} start={wf(scene, 1, 'nine plus')} color={VIO} /></Dim>
          <X tex="+ 1" size={56} start={wf(scene, 1, 'nine plus one', 12)} />
        </Rw>
      </Vis>
      <Vis a={t5} b={t7}>
        <Rw x={1040} y={230}><X tex={`45 - ${BOTW} \\text{ and } ${BOTW}`} size={50} start={l(4, 0.05)} /></Rw>
        <Rw x={1040} y={290}><W size={40} color={AMB} start={l(4, 0.15)}>same remainder</W></Rw>
        <Rw x={1040} y={350}><X tex={`2 \\times ${BOTW}: \\text{no remainder, like } 45`} size={46} start={wf(scene, 4, 'Then two')} /></Rw>
        <Rw x={1040} y={500}><X tex={`2 \\times ${BOTW} = \\text{even multiple of } 9`} size={46} start={l(5, 0.05)} /></Rw>
        <Rw x={1040} y={600}><X tex={`${BOTW} = \\text{multiple of } 9`} size={50} start={wf(scene, 5, 'So the bottom')} color={OK} /></Rw>
      </Vis>
      <Vis a={t7} b={t8}>
        <Rw x={1040} y={260}><X tex="\text{not } 0 \text{ (G is 1)}" size={52} start={l(6, 0.05)} /></Rw>
        <Rw x={1040} y={380}><X tex="\text{most: } 1 + 9 + 8 + 7 = 25" size={52} start={wf(scene, 6, 'at most')} /></Rw>
        <Fx start={wf(scene, 6, 'So nine or')} style={{ position: 'absolute', left: 1040, top: 470, background: GRN, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 56, fontWeight: 900 }}>9 or 18</Fx>
      </Vis>
      <Vis a={t8}>
        <Card x={1000} y={260} w={860} start={wf(scene, 7, 'When would')} color={AMB} style={{ fontSize: 46, fontWeight: 800, padding: '16px 30px', lineHeight: 1.3 }}>
          When? Know the ÷ 9 rule → no carries to track
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; letter: string; val: string; children: React.ReactNode }> = ({ a, b, letter, val, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (b === undefined ? 1 : 1 - ease(f, b, 8));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 260, top: 170, width: 1400, height: 520, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${ERR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 40, top: 28, display: 'flex', alignItems: 'center', gap: 26 }}>
        <MarkIcon ok={false} size={84} start={a + 6} />
        <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}><span style={{ color: C.muted, fontSize: 70, marginRight: 22 }}>{letter}</span>{val}</div>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const tile = (x: number, t: string, start: number, extra: Record<string, unknown> = {}) => <DT key={x} x={x} y={430} w={120} h={140} size={90} t={t} color={VIO} start={start} {...extra} />;
  const tx = (i: number) => 420 + i * 140; // page x of tile i (centre), inside the card
  const sw = ease(f, wf(scene, 3, 'swapped'), 20);
  const skip = f >= wf(scene, 2, 'skipped two');
  return (
    <Bg>
      <TrapCard a={l(0, 0)} b={l(2, 0)} letter="A" val="1023">
        {null}
      </TrapCard>
      <TrapCard a={l(2, 0)} b={l(3, 0)} letter="C" val="1035">{null}</TrapCard>
      <TrapCard a={l(3, 0)} b={l(4, 0)} letter="D" val="1062">{null}</TrapCard>
      <TrapCard a={l(4, 0)} b={l(5, 0)} letter="E" val="1089">{null}</TrapCard>
      {/* A */}
      <Vis a={l(0, 0)} b={l(2, 0)}>
        {['1', '0', '2', '3'].map((t, i) => tile(tx(i), t, wf(scene, 0, 'four different') + i * 6))}
        <Fx start={wf(scene, 0, 'smallest')} style={{ position: 'absolute', left: 320, top: 540, fontSize: 46, fontWeight: 700 }}>smallest number with 4 different digits</Fx>
        <Rw x={960} y={400}><X tex="1 + 0 + 2 + 3 = 6" size={60} start={l(1, 0.05)} /></Rw>
        <Fx start={wf(scene, 1, 'not nine')} style={{ position: 'absolute', left: 960, top: 450, fontSize: 52, fontWeight: 900, color: ERR }}>not 9 or 18 ✗</Fx>
      </Vis>
      {/* C */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        {['1', '0', '3', '5'].map((t, i) => tile(tx(i), t, l(2, 0.15) + i * 6, i === 2 ? { border: ERR } : {}))}
        {skip && <DT x={1050} y={430} w={100} h={100} size={64} t="2" color="#9aa3ad" bg="#eceef3" start={wf(scene, 2, 'skipped two')} />}
        {skip && <div style={{ position: 'absolute', left: 995, top: 427, width: 110, height: 7, borderRadius: 4, background: ERR, transform: 'rotate(-35deg)' }} />}
        <Fx start={wf(scene, 2, 'skipped two')} style={{ position: 'absolute', left: 320, top: 540, fontSize: 46, fontWeight: 700 }}>skipped 2, put 3 in the tens</Fx>
      </Vis>
      {/* D */}
      <Vis a={l(3, 0)} b={l(4, 0)}>
        <DT x={tx(0)} y={430} w={120} h={140} size={90} t="1" color={VIO} start={l(3, 0.1)} />
        <DT x={tx(1)} y={430} w={120} h={140} size={90} t="0" color={VIO} start={l(3, 0.1) + 6} />
        <DT x={tx(2) + (tx(3) - tx(2)) * sw} y={430} w={120} h={140} size={90} t="2" color={VIO} start={l(3, 0.1) + 12} />
        <DT x={tx(3) - (tx(3) - tx(2)) * sw} y={430} w={120} h={140} size={90} t="6" color={VIO} start={l(3, 0.1) + 18} />
        <Fx start={wf(scene, 3, 'Bigger')} style={{ position: 'absolute', left: 320, top: 540, fontSize: 46, fontWeight: 700 }}>swap the last two digits: it works, but bigger</Fx>
      </Vis>
      {/* E */}
      <Vis a={l(4, 0)} b={l(5, 0)}>
        {['1', '0', '8', '9'].map((t, i) => tile(tx(i), t, wf(scene, 4, 'one, zero') + i * 8))}
        <Rw x={960} y={430}><X tex="1 + 0 + 8 + 9 = 18" size={60} start={wf(scene, 4, 'only eighteen')} /></Rw>
        <Fx start={wf(scene, 4, 'only eighteen')} style={{ position: 'absolute', left: 320, top: 540, fontSize: 46, fontWeight: 700 }}>using only 18</Fx>
      </Vis>
      <Vis a={l(5, 0)}>
        <Card x={260} y={250} w={1400} start={l(5, 0.05)} color={GRN} style={{ textAlign: 'center', fontSize: 70, fontWeight: 900, padding: '50px 40px', lineHeight: 1.3 }}>
          Before you build: what must the digits add to?
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, "can't be zero");
  const sm = wf(scene, 0, "What's the smallest");
  const [hx] = tileXY('H', QFIG.cx, QFIG.y0, QFIG.s);
  return (
    <Bg>
      <QCard variant m={{ a: -9, b: -9, c: -9 }} />
      <QFig hl={[{ ids: 'H', a: t0, b: 1e9, color: ERR, kind: 'dash' }]} />
      <Tag x={hx} y={600} c start={t0} color={ERR} size={44}>≠ 0</Tag>
      <Tag x={QFIG.cx} y={690} c start={sm} color={GRN} size={44}>smallest GHIJ?</Tag>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard variant m={{ a: -9, b: -9, c: -9 }} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VF = { cx: 480, y0: 150, s: 0.85 };
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const tG = wf(scene, 0, 'G is still');
  const t0 = wf(scene, 0, "can't be zero");
  const t1 = wf(scene, 0, 'one is taken');
  const t2 = wf(scene, 0, 'try two');
  const tI = wf(scene, 2, 'Zero is free');
  const tJ = wf(scene, 2, 'ones digit');
  const tTop = wf(scene, 3, 'three hundred forty-seven');
  const tBot = wf(scene, 3, 'eight hundred fifty-nine');
  const [, pEnd] = pauseAt(scene, 3);
  const [hx, hy] = tileXY('H', VF.cx, VF.y0, VF.s);
  const six = wf(scene, 2, 'smaller sum');
  return (
    <Bg>
      <Fig {...VF}
        dig={{
          G: dg('1', tG),
          H: [{ v: '0', a: t0, b: t1, color: ERR }, { v: '1', a: t1, b: t2, color: ERR }, { v: '2', a: t2 }],
          I: dg('0', tI), J: dg('6', tJ),
          A: dg('3', tTop), B: dg('4', tTop + 8), C: dg('7', tTop + 16), D: dg('8', tBot), E: dg('5', tBot + 8), F: dg('9', tBot + 16),
        }}
        hl={[{ ids: 'H', a: t0, b: t2, color: ERR, kind: 'ring' }]}
      />
      <Vis a={t0} b={t2}><MarkIcon ok={false} x={hx + 30} y={hy - 100} size={56} start={t0} /></Vis>
      <Vis a={t1} b={t2}><MarkIcon ok={false} x={hx + 30} y={hy - 100} size={56} start={t1} /></Vis>
      <Pool cx={VF.cx} y={700} s={0.75} used={{ 1: tG, 2: t2, 0: tI, 6: tJ, 3: tTop, 4: tTop + 8, 7: tTop + 16, 8: tBot, 5: tBot + 8, 9: tBot + 16 }} />
      <Vis a={l(1, 0)} b={l(3, 0)}>
        <Rw x={960} y={250}><X tex="1 + 2 + I + J = 9 \text{ or } 18" size={54} start={l(1, 0.05)} /></Rw>
        <Rw x={960} y={380}><Swap a="I + J = 6 \text{ or } 15" b={`I + J = ${gr('\\boxed{6}')} \\text{ or } 15`} at={six} start={wf(scene, 1, 'So they add')} size={58} /></Rw>
      </Vis>
      <Vis a={l(3, 0)}>
        <Rw x={900} y={290}>
          <X tex="347 + 859" size={84} start={tTop} />
          <X tex="= 1206" size={84} start={pEnd} color={OK} />
        </Rw>
        <Fx start={pEnd + 6} dy={30} style={{ position: 'absolute', left: 900, top: 420, background: OK, color: '#fff', borderRadius: 36, padding: '14px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>1206</Fx>
      </Vis>
      <Chime at={voicedEnd(scene, 3) + 2} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Card x={120} y={190} w={1000} start={l(0, 0.05)} color={GRN} style={{ fontSize: 56, fontWeight: 800, padding: '24px 36px', lineHeight: 1.3 }}>
        In an addition, each carry makes the digit total drop by 9
      </Card>
      <Card x={120} y={480} w={1000} start={l(1, 0.05)} style={{ fontSize: 56, fontWeight: 800, padding: '24px 36px', lineHeight: 1.3 }}>
        Here: the answer's digits add to <span style={{ color: '#0a9d68', whiteSpace: 'nowrap' }}>9 or 18</span>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Invent your own digit sum!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-carry': SolCarry,
  'sol1-totals': SolTotals,
  'sol1-cases': SolCases,
  'sol1-build': SolBuild,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Smallest</span>, <span key="b">Sum?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Fig cx={320} y0={10} s={1.05} />
      <Pool cx={320} y={560} s={0.68} />
    </div>
  </ThumbFrame>
);
