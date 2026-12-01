import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill } from '../../lib/ui';

export const SLUG = '2026-12-01-divides-the-other-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const XC = C.primary;
const YC = C.violet;
const ZC = C.amber;
const RED = C.red;
const FAM = [C.primary, C.violet, C.amber]; // (k,k,k) green, (k,k,2k) purple, (k,2k,3k) amber
const FAMSOFT = ['rgba(12,194,129,0.16)', 'rgba(123,97,255,0.14)', 'rgba(245,159,10,0.2)'];
const CH = ['22', '51', '61', '62', '66'];

// ---------- small helpers ----------
const win = (f: number, a: number, b?: number, d = 10) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

/** Centered box at (x, y). */
const Ctr: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, o = 1, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o, fontWeight: 800, color: C.ink, ...style }}>{children}</div>
  );
/** Left-aligned box, vertically centered on y. */
const Lft: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, o = 1, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateY(-50%)', whiteSpace: 'nowrap', opacity: o, fontWeight: 800, color: C.ink, display: 'flex', alignItems: 'center', gap: 16, ...style }}>{children}</div>
  );

const TickIcon: React.FC<{ x: number; y: number; o?: number; r?: number; color?: string }> = ({ x, y, o = 1, r = 26, color = C.primary }) =>
  o <= 0 ? null : (
    <Ctr x={x} y={y} o={o} style={{ transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * o})` }}>
      <svg width={r * 2} height={r * 2} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={color} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Ctr>
  );
const CrossIcon: React.FC<{ x: number; y: number; o?: number; r?: number }> = ({ x, y, o = 1, r = 26 }) =>
  o <= 0 ? null : (
    <Ctr x={x} y={y} o={o} style={{ transform: `translate(-50%, -50%) scale(${0.7 + 0.3 * o})` }}>
      <svg width={r * 2} height={r * 2} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </Ctr>
  );

const Card: React.FC<{ x: number; y: number; w: number; h: number; o?: number; border?: string; bg?: string; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, o = 1, border, bg = C.card, children, style }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, background: bg, borderRadius: 28, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 8px 28px rgba(30,40,80,0.08)', boxSizing: 'border-box', ...style }}>{children}</div>
  );

// ---------- towers ----------
const Tower: React.FC<{ cx: number; base: number; h: number; u?: number; color: string; o?: number; stroke?: string; label?: string | number; lsize?: number }> = ({ cx, base, h, u = 44, color, o = 1, stroke, label, lsize = 48 }) => {
  if (o <= 0) return null;
  const p = u * 1.14;
  return (
    <g opacity={o}>
      {range(h).map((i) => (
        <rect key={i} x={cx - u / 2} y={base - (i + 1) * p + (p - u)} width={u} height={u} rx={u * 0.16} fill={color} stroke={stroke} strokeWidth={stroke ? 5 : 0} />
      ))}
      {label !== undefined && (
        <text x={cx} y={base - h * p - 8} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={lsize} textAnchor="middle">
          {label}
        </text>
      )}
    </g>
  );
};

const Triple: React.FC<{ cx: number; base: number; hs: number[]; u?: number; pitch?: number; cols?: string[]; o?: number; labels?: boolean; lsize?: number; stroke?: (i: number) => string | undefined }> = ({
  cx, base, hs, u = 44, pitch, cols = [XC, YC, ZC], o = 1, labels = false, lsize = 48, stroke,
}) => {
  const pt = pitch ?? u * 2.7;
  return (
    <g opacity={o}>
      {hs.map((h, i) => (
        <Tower key={i} cx={cx + (i - 1) * pt} base={base} h={h} u={u} color={cols[i]} label={labels ? h : undefined} lsize={lsize} stroke={stroke?.(i)} />
      ))}
    </g>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: [number, number, number] }> = ({ x, y, w, size, marks = [100000, 100000, 100000] }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={size + 2} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', boxSizing: 'border-box', ...fadeUp(f, 0) }}>
      How many <Mark on={marks[1]}>ordered</Mark> triples {t('(x, y, z)')} of positive whole numbers have <Mark on={marks[2]}>{t('x+y+z \\le 30')}</Mark>, with{' '}
      <Mark on={marks[0]}>each number dividing the sum of the other two</Mark>?
    </div>
  );
};

const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; size?: number }> = ({ x, y, w, start, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 20 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 20, padding: '12px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// =============== intro ===============
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0.3);
  const mv = ease(f, l1 - 8, 26);
  const ax = 960 - 480 * mv;
  const bo = ease(f, l1, 18);
  const bx = 1440 + (1 - bo) * 320;
  const base = 540;
  const pitch = 190;
  const u = 56;
  const A = [1, 2, 3];
  const B = [1, 1, 2];
  const aTex = ['1 \\mid 5', '2 \\mid 4', '3 \\mid 3'];
  const bTex = ['1 \\mid 3', '1 \\mid 3', '2 \\mid 2'];
  return (
    <>
      <Stage>
        <Triple cx={ax} base={base} hs={A} u={u} pitch={pitch} labels lsize={54} />
        <Triple cx={bx} base={base} hs={B} u={u} pitch={pitch} labels lsize={54} o={bo} />
      </Stage>
      {A.map((_, i) => (
        <div key={`a${i}`}>
          <Ctr x={ax + (i - 1) * pitch} y={base + 80} o={ease(f, at(scene, 0, 0.04 + i * 0.07), 10)}>
            <Tex tex={aTex[i]} size={58} />
          </Ctr>
          <TickIcon x={ax + (i - 1) * pitch} y={base + 160} o={ease(f, at(scene, 0, 0.08 + i * 0.07), 10)} />
        </div>
      ))}
      {B.map((_, i) => (
        <div key={`b${i}`}>
          <Ctr x={bx + (i - 1) * pitch} y={base + 80} o={bo * ease(f, at(scene, 0, 0.34 + i * 0.08), 10)}>
            <Tex tex={bTex[i]} size={58} />
          </Ctr>
          <TickIcon x={bx + (i - 1) * pitch} y={base + 160} o={ease(f, at(scene, 0, 0.38 + i * 0.08), 10)} />
        </div>
      ))}
      <Ctr x={ax} y={base + 240} o={ease(f, l1, 14)} style={{ fontSize: 44 }}>family 1, 2, 3</Ctr>
      <Ctr x={bx} y={base + 240} o={bo} style={{ fontSize: 44 }}>family 1, 1, 2</Ctr>
      <Ctr x={960} y={380} o={ease(f, at(scene, 0, 0.72), 12)} style={{ fontSize: 170, color: C.muted, fontWeight: 900 }}>?</Ctr>
      <Pill x={960 - 230} y={455} color={C.violet} style={{ opacity: ease(f, at(scene, 0, 0.78), 12), fontSize: 46 }}>Which is bigger?</Pill>
    </>
  );
};

// =============== question ===============
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={180} y={150} w={1560} size={48} marks={[at(scene, 1, 0.1), at(scene, 0, 0.1), at(scene, 0, 0.55)]} />
    <Chips x={330} y={560} w={1300} size={56} start={(i) => at(scene, 0, 0.72 + i * 0.05)} />
  </>
);

// =============== asked ===============
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = win(f, 0, at(scene, 1, 0));
  const l1 = win(f, at(scene, 1, 0), at(scene, 2, 0));
  const l2 = win(f, at(scene, 2, 0));
  const rows = ['1 \\mid 2+3=5', '2 \\mid 1+3=4', '3 \\mid 1+2=3'];
  return (
    <>
      <QCard x={80} y={125} w={1760} size={36} marks={[at(scene, 0, 0.05), at(scene, 1, 0.1), at(scene, 2, 0.1)]} />
      <Stage>
        <Triple cx={330} base={650} hs={[1, 2, 3]} u={50} pitch={140} o={l0} labels lsize={48} />
        <Triple cx={330} base={650} hs={[1, 1, 2]} u={50} pitch={120} o={l1} />
      </Stage>
      {rows.map((r, i) => (
        <Lft key={i} x={780} y={440 + i * 110} o={l0 * ease(f, at(scene, 0, 0.45 + i * 0.17), 10)}>
          <Tex tex={r} size={62} />
          <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Lft>
      ))}
      {/* L1: (1,1,2) != (2,1,1) */}
      <Stage>
        <Triple cx={960} base={650} hs={[2, 1, 1]} u={50} pitch={120} o={l1} />
      </Stage>
      <Ctr x={330} y={730} o={l1}><Tex tex="(1,1,2)" size={56} /></Ctr>
      <Ctr x={960} y={730} o={l1}><Tex tex="(2,1,1)" size={56} /></Ctr>
      <Ctr x={645} y={560} o={l1} style={{ fontSize: 110, color: RED, fontWeight: 900 }}><Tex tex="\neq" size={110} color={RED} /></Ctr>
      <Pill x={1240} y={500} color={C.violet} style={{ opacity: l1, fontSize: 46 }}>ordered</Pill>
      {/* L2: goals */}
      {[
        { tex: 'x+y+z \\le 30', col: C.violet },
        { tex: '\\text{each divides the sum of the other two}', col: C.primary },
        { tex: '\\text{count ordered triples}', col: C.amber },
      ].map((g, i) => (
        <Pill key={i} x={260} y={400 + i * 120} color={g.col} style={{ opacity: l2 * ease(f, at(scene, 2, 0.15 + i * 0.25), 10), padding: '8px 36px', fontSize: 40 }}>
          <Tex tex={g.tex} size={52} color="#fff" />
        </Pill>
      ))}
    </>
  );
};

// =============== pause scenes ===============
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant ? (
        <>
          <QCard x={80} y={125} w={1060} size={38} />
          <Chips x={80} y={470} w={1060} size={50} start={() => 0} />
          <Stage><Triple cx={290} base={760} hs={[1, 2, 3]} u={44} pitch={120} o={0.9} /></Stage>
        </>
      ) : (
        <Card x={80} y={140} w={1060} h={320} style={{ padding: '30px 40px', ...fadeUp(f, 0) }}>
          <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.45 }}>
            <Tex tex="x+y+z \le 40" size={60} />
            <div>each number divides the sum of the other two.</div>
            <div>How many ordered triples?</div>
          </div>
        </Card>
      )}
      <Countdown scene={scene} seconds={5} x={1500} y={540} tick={TICK} />
    </>
  );
};

// =============== sol1-sort ===============
const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = ease(f, 20, 70);
  const colored = ease(f, at(scene, 1, 0), 14);
  const base = 430;
  const hs = [3, 2, 4]; // unsorted heights; tower i moves to its sorted slot
  const slot0 = [0, 1, 2];
  const slot1 = [1, 0, 2];
  const cxOf = (i: number) => 200 + 130 * (slot0[i] + (slot1[i] - slot0[i]) * swap);
  const letters = ['x', 'y', 'z'];
  const sortedIdx = [1, 0, 2]; // x=h2 (index1), y=h3 (index0), z=h4 (index2)
  const cols = [YC, XC, ZC]; // tower index -> colour (index0 is y, index1 is x)
  const lines = [
    { a: at(scene, 1, 0.55), tex: 'x \\le y \\le z', y: 200 },
    { a: at(scene, 2, 0.25), tex: 'z \\mid x+y', y: 300 },
    { a: at(scene, 3, 0.55), tex: 'x+y \\le z+z = 2z', y: 400 },
    { a: at(scene, 4, 0.5), tex: 'x+y = z \\text{ or } 2z', y: 500 },
  ];
  const nl = ease(f, at(scene, 3, 0.0), 12);
  const growX = ease(f, at(scene, 3, 0.1), 30);
  const growY = ease(f, at(scene, 3, 0.45), 30);
  const l4 = ease(f, at(scene, 4, 0), 12);
  const gl = (0.5 + 0.5 * Math.abs(Math.sin(f * 0.18))) * l4;
  const barFade = 1 - ease(f, at(scene, 4, 0.2), 14) * 0.65;
  const x0 = 300;
  const zx = 900;
  const x2 = 1500;
  const tickCol = (x: number) => (l4 > 0 ? C.primary : C.muted);
  void tickCol;
  return (
    <>
      <Stage>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Tower cx={cxOf(i)} base={base} h={hs[i]} color={C.muted} o={1 - colored} />
            <Tower cx={cxOf(i)} base={base} h={hs[i]} color={cols[i]} o={colored} />
          </g>
        ))}
        {/* z highlighted on L2 */}
        <rect x={200 + 260 - 40} y={base - 4 * 50 - 14} width={80} height={4 * 50 + 22} rx={14} fill="none" stroke={ZC} strokeWidth={6} opacity={pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.9))} />
        {/* number line */}
        <g opacity={nl}>
          <line x1={x0} y1={700} x2={x2 + 40} y2={700} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[x0, zx, x2].map((x, i) => (
            <line key={i} x1={x} y1={682} x2={x} y2={718} stroke={i === 0 ? C.ink : C.ink} strokeWidth={6 + gl * 4} />
          ))}
          {/* glow on ticks */}
          {l4 > 0 && [x0, zx, x2].map((x, i) => <circle key={i} cx={x} cy={700} r={20 + 8 * gl} fill="none" stroke={C.primary} strokeWidth={6} opacity={gl} />)}
          {/* x+y bar */}
          <g opacity={barFade}>
            <rect x={x0} y={624} width={420 * growX} height={50} rx={8} fill={XC} />
            <rect x={x0 + 420} y={624} width={540 * growY} height={50} rx={8} fill={YC} />
          </g>
          {/* ghost landings */}
          <rect x={x0} y={624} width={zx - x0} height={50} rx={8} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={l4 * ease(f, at(scene, 4, 0.55), 10)} />
          <rect x={x0} y={564} width={x2 - x0} height={50} rx={8} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={l4 * ease(f, at(scene, 4, 0.75), 10)} />
          {/* limit */}
          <line x1={x2} y1={560} x2={x2} y2={720} stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={ease(f, at(scene, 3, 0.7), 10) * (1 - l4 * 0.4)} />
        </g>
      </Stage>
      {letters.map((l, i) => (
        <Ctr key={l} x={200 + 130 * i} y={base + 62} o={colored}>
          <Tex tex={l} size={54} color={[XC, YC, ZC][i]} />
        </Ctr>
      ))}
      <Ctr x={x0} y={765} o={nl}><Tex tex="0" size={52} /></Ctr>
      <Ctr x={zx} y={765} o={nl}><Tex tex="z" size={52} /></Ctr>
      <Ctr x={x2} y={765} o={nl}><Tex tex="2z" size={52} /></Ctr>
      <CrossIcon x={x0} y={650} r={22} o={ease(f, at(scene, 4, 0.3), 10)} />
      {lines.map((l, i) => (
        <Lft key={i} x={800} y={l.y} o={ease(f, l.a, 10)}>
          <Tex tex={l.tex} size={62} />
        </Lft>
      ))}
      <Ctr x={1500} y={540} o={ease(f, at(scene, 3, 0.75), 10) * (1 - l4)} style={{ fontSize: 40, color: RED }}>can't pass 2z</Ctr>
      {sortedIdx.length ? null : null}
    </>
  );
};

// =============== sol1-cases ===============
const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cols = win(f, 0, at(scene, 8, 0));
  const base = 400;
  const rt = (i: number, a: number) => ease(f, a, 10) * cols;
  const plusFade = 1 - ease(f, at(scene, 3, 0.1), 14);
  const cards: { hs: number[]; tex: string; fam: number; k: string }[] = [
    { hs: [1, 1, 1], tex: '(1,1,1)', fam: 0, k: '' },
    { hs: [1, 1, 2], tex: '(1,1,2)', fam: 1, k: '' },
    { hs: [1, 2, 3], tex: '(1,2,3)', fam: 2, k: '' },
  ];
  return (
    <>
      <Stage>
        <line x1={940} y1={150} x2={940} y2={780} stroke={C.line} strokeWidth={4} opacity={cols} />
        <Triple cx={480} base={base} hs={[3, 3, 3]} u={44} pitch={130} o={cols * ease(f, at(scene, 0, 0.25), 12)} cols={f > at(scene, 1, 0) ? [FAM[0], FAM[0], FAM[0]] : [XC, YC, ZC]} />
      </Stage>
      <Ctr x={480} y={160} o={cols * ease(f, 0, 10)} style={{ background: FAMSOFT[0], borderRadius: 999, padding: '6px 34px' }}><Tex tex="x+y = 2z" size={58} /></Ctr>
      {['x', 'y', 'z'].map((l, i) => (
        <Ctr key={l} x={350 + 130 * i} y={base + 52} o={cols * ease(f, at(scene, 0, 0.3), 10)}><Tex tex={l} size={52} color={[XC, YC, ZC][i]} /></Ctr>
      ))}
      <Ctr x={480} y={545} o={cols * ease(f, at(scene, 1, 0.2), 10)} style={{ background: FAMSOFT[0], borderRadius: 999, padding: '4px 30px' }}><Tex tex="(k,k,k)" size={60} /></Ctr>
      <Lft x={330} y={620} o={cols * ease(f, at(scene, 1, 0.55), 10)}>
        <Tex tex="k \mid 2k" size={60} />
        <svg width={48} height={48} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Lft>
      {/* right column */}
      <Ctr x={1410} y={160} o={rt(0, at(scene, 2, 0))} style={{ background: FAMSOFT[1], borderRadius: 999, padding: '6px 34px' }}><Tex tex="x+y = z" size={58} /></Ctr>
      <Lft x={1000} y={260} o={rt(0, at(scene, 2, 0.15))}><Tex tex="x+z = x+(x+y) = 2x+y" size={52} /></Lft>
      <Lft x={1000} y={350} o={rt(1, at(scene, 2, 0.55))}>
        <Tex tex={f < at(scene, 3, 0) ? 'y \\mid 2x+y' : 'y \\mid 2x'} size={58} />
        {f >= at(scene, 3, 0) && <span style={{ opacity: plusFade }}><Tex tex="+\,y" size={58} color={C.muted} /></span>}
      </Lft>
      <Lft x={1000} y={445} o={rt(2, at(scene, 3, 0.55))}><Tex tex="2x \le 2y" size={58} /></Lft>
      <Lft x={1000} y={545} o={rt(3, at(scene, 4, 0.2))}><Tex tex="2x = y \text{ or } 2x = 2y" size={58} /></Lft>
      <Lft x={1000} y={645} o={rt(4, at(scene, 5, 0.1))} style={{ background: FAMSOFT[1], borderRadius: 999, padding: '0 28px' }}><Tex tex="y=x \Rightarrow (k,k,2k)" size={56} /></Lft>
      <Lft x={1000} y={735} o={rt(5, at(scene, 6, 0.1))} style={{ background: FAMSOFT[2], borderRadius: 999, padding: '0 28px' }}><Tex tex="y=2x \Rightarrow (k,2k,3k)" size={56} /></Lft>
      {/* L7 notes (left column bottom) */}
      <Lft x={80} y={715} o={cols * ease(f, at(scene, 7, 0.15), 10)}>
        <Tex tex="(k,k,2k):\ k \mid 3k" size={50} />
        <svg width={44} height={44} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Lft>
      <Lft x={80} y={775} o={cols * ease(f, at(scene, 7, 0.45), 10)}>
        <Tex tex="(k,2k,3k):\ k \mid 5k" size={50} />
        <svg width={44} height={44} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Lft>
      {/* L8: three shape cards */}
      <Stage>
        {cards.map((c, i) => {
          const o = ease(f, at(scene, 8, 0.1 + i * 0.22), 14);
          return <Triple key={i} cx={360 + 600 * i} base={560} hs={c.hs} u={56} pitch={130} cols={[FAM[c.fam], FAM[c.fam], FAM[c.fam]]} o={o} />;
        })}
      </Stage>
      {cards.map((c, i) => {
        const o = ease(f, at(scene, 8, 0.1 + i * 0.22), 14);
        return (
          <div key={i}>
            <Card x={360 + 600 * i - 270} y={220} w={540} h={540} o={o * 0.0 + (o > 0 ? o : 0)} border={FAM[c.fam]} bg="rgba(255,255,255,0.0)" />
            <Ctr x={360 + 600 * i} y={635} o={o}><Tex tex={c.tex} size={64} /></Ctr>
            <Ctr x={360 + 600 * i} y={710} o={o} style={{ color: C.muted, fontSize: 40 }}>× k</Ctr>
          </div>
        );
      })}
    </>
  );
};

// =============== count tables (count + variant-solve) ===============
type RowTimes = { ineq: number; range: number; vis: number; result: number; end: number; sum: number; size: number; ord: number; trip: number };
type CountCfg = { N: number; ks: number[]; orders: number[]; trips: number[]; rows: RowTimes[]; cmp?: number; total: number; reveal: number; totalVal: number; chime: number };

const SHAPES = [
  { hs: [1, 1, 1], tex: '(k,k,k)', sum: '3k' },
  { hs: [1, 1, 2], tex: '(k,k,2k)', sum: '4k' },
  { hs: [1, 2, 3], tex: '(k,2k,3k)', sum: '6k' },
];
const ORDERS: number[][][] = [
  [[1, 1, 1]],
  [[1, 1, 2], [1, 2, 1], [2, 1, 1]],
  [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]],
];

const Orders: React.FC<{ row: number; t0: number; step: number; base: number; cx: number; pitch: number; u: number; vis: number }> = ({ row, t0, step, base, cx, pitch, u, vis }) => {
  const f = useCurrentFrame();
  const ords = ORDERS[row];
  const n = ords.length;
  return (
    <>
      <Stage>
        {ords.map((o, j) => {
          const r = ease(f, t0 + j * step, 10);
          const cur = pulse(f, t0 + j * step, t0 + (j + 1) * step);
          const big = Math.max(...o);
          return (
            <g key={j} opacity={vis * (0.22 + 0.78 * r)}>
              <Triple cx={cx + (j - (n - 1) / 2) * pitch} base={base} hs={o} u={u} pitch={u * 1.65} cols={[FAM[row], FAM[row], FAM[row]]} stroke={(i) => (o[i] === big && row === 1 ? C.ink : undefined)} />
              {cur > 0 && <rect x={cx + (j - (n - 1) / 2) * pitch - u * 2.1} y={base - big * u * 1.14 - 14} width={u * 4.2} height={big * u * 1.14 + 28} rx={14} fill="none" stroke={C.ink} strokeWidth={5} opacity={cur * vis} />}
            </g>
          );
        })}
      </Stage>
      {ords.map((o, j) => (
        <Ctr key={j} x={cx + (j - (n - 1) / 2) * pitch} y={base + 48} o={vis * (0.35 + 0.65 * ease(f, t0 + j * step, 10))}>
          <Tex tex={o.join('')} size={48} />
        </Ctr>
      ))}
    </>
  );
};

const RowPanel: React.FC<{ row: number; cfg: CountCfg; t: RowTimes }> = ({ row, cfg, t }) => {
  const f = useCurrentFrame();
  const N = cfg.N;
  const M = cfg.ks[row];
  const vis = win(f, t.ineq, t.end);
  const ineqTex = `${SHAPES[row].sum} \\le ${N}`;
  const m = SHAPES[row].sum.length === 2 ? parseInt(SHAPES[row].sum) : 3;
  const exact = N % m === 0;
  const rangeTex =
    row === 0
      ? `k = 1, 2, \\ldots, ${M}`
      : exact
        ? `k \\le ${N} \\div ${m} = ${M}`
        : `k \\le ${N} \\div ${m} ${row === 1 ? '= 7.5' : '\\approx 6.7'} \\;\\to\\; k \\le ${M}`;
  const resTex = `${M} \\times ${cfg.orders[row]} = ${cfg.trips[row]}`;
  const pitch = Math.min(80, 840 / M);
  const u = Math.min(24, pitch * 0.62);
  const towStep = Math.max(7, Math.min(14, (t.result - t.vis - 10) / M));
  return (
    <>
      <Ctr x={1440} y={150} o={vis * ease(f, t.ineq, 10)}><Tex tex={ineqTex} size={68} color={FAM[row]} /></Ctr>
      <Ctr x={1440} y={250} o={vis * ease(f, t.range, 10)}><Tex tex={rangeTex} size={row === 0 ? 60 : 54} /></Ctr>
      {row === 0 && (
        <>
          <Stage>
            {range(M).map((i) => (
              <Tower key={i} cx={1440 + (i - (M - 1) / 2) * pitch} base={600} h={i + 1} u={u} color={FAM[0]} o={vis * ease(f, t.vis + i * towStep, 10)} />
            ))}
          </Stage>
          <Ctr x={1440 - ((M - 1) / 2) * pitch} y={645} o={vis * ease(f, t.vis, 10)}><Tex tex="1" size={48} /></Ctr>
          <Ctr x={1440 + ((M - 1) / 2) * pitch} y={645} o={vis * ease(f, t.vis + (M - 1) * towStep, 10)}><Tex tex={`${M}`} size={48} /></Ctr>
        </>
      )}
      {row === 1 && <Orders vis={vis} row={1} t0={t.vis} step={Math.min(50, (t.result - t.vis - 20) / 3)} base={500} cx={1440} pitch={290} u={34} />}
      {row === 2 && <Orders vis={vis} row={2} t0={t.vis} step={Math.min(24, (t.result - t.vis - 20) / 6)} base={500} cx={1440} pitch={148} u={22} />}
      <Ctr x={1440} y={700} o={vis * ease(f, t.result, 10)}><Tex tex={resTex} size={72} color={FAM[row]} /></Ctr>
    </>
  );
};

const CountView: React.FC<{ scene: Scene; cfg: CountCfg }> = ({ scene, cfg }) => {
  const f = useCurrentFrame();
  void scene;
  const colX = { shape: 50, sum: 400, size: 560, ord: 720, trip: 870 };
  const hdr = ['shape', 'sum', 'sizes', 'orders', 'triples'];
  const hx = [colX.shape + 60, colX.sum + 30, colX.size + 20, colX.ord + 10, colX.trip + 20];
  const cmpA = cfg.cmp ?? 1e9;
  const cmp = cfg.cmp !== undefined ? win(f, cmpA, cfg.total) : 0;
  const tot = win(f, cfg.total);
  const glow = (0.5 + 0.5 * Math.abs(Math.sin(f * 0.2))) * cmp;
  const lastRowEnd = cfg.cmp ?? cfg.total;
  return (
    <>
      {hdr.map((h, i) => (
        <Ctr key={h} x={hx[i] + 40} y={150} style={{ fontSize: 38, color: C.muted }} o={ease(f, 0, 12)}>{h}</Ctr>
      ))}
      {SHAPES.map((s, r) => {
        const t = cfg.rows[r];
        const y = 240 + r * 130;
        const o = ease(f, t.ineq, 10);
        return (
          <div key={r}>
            <Card x={40} y={y - 55} w={980} h={110} o={o} bg={FAMSOFT[r]} style={{ boxShadow: r > 0 && cmp > 0 && r >= 1 ? undefined : undefined, outline: cmp > 0 && r >= 1 && cfg.cmp !== undefined ? `${4 + glow * 6}px solid rgba(245,159,10,${0.3 + glow * 0.5})` : undefined }} />
            <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }} viewBox="0 0 1920 1080">
              <Triple cx={110} base={y + 36} hs={s.hs} u={17} pitch={26} cols={[FAM[r], FAM[r], FAM[r]]} />
            </svg>
            <Lft x={170} y={y} o={o}><Tex tex={s.tex} size={46} /></Lft>
            <Ctr x={hx[1] + 40} y={y} o={ease(f, t.sum, 10)}><Tex tex={s.sum} size={54} /></Ctr>
            <Ctr x={hx[2] + 40} y={y} o={ease(f, t.size, 10)}><Tex tex={`${cfg.ks[r]}`} size={54} /></Ctr>
            <Ctr x={hx[3] + 40} y={y} o={ease(f, t.ord, 10)}><Tex tex={`${cfg.orders[r]}`} size={54} /></Ctr>
            <Ctr x={hx[4] + 40} y={y} o={ease(f, t.trip, 10)}><Tex tex={`${cfg.trips[r]}`} size={58} color={FAM[r]} /></Ctr>
          </div>
        );
      })}
      <Ctr x={160} y={640} o={ease(f, cfg.total, 10)} style={{ fontSize: 44, color: C.muted }}>total</Ctr>
      <Ctr x={hx[4] + 40} y={640} o={ease(f, cfg.reveal, 10)}><Tex tex={`${cfg.totalVal}`} size={64} color={C.green} /></Ctr>
      {[0, 1, 2].map((r) => (
        <RowPanel key={r} row={r} cfg={cfg} t={{ ...cfg.rows[r], end: r < 2 ? cfg.rows[r + 1].ineq - 4 : lastRowEnd - 4 }} />
      ))}
      {cfg.cmp !== undefined && (
        <>
          <Ctr x={1440} y={210} o={cmp}><Tex tex="\textcolor{#f59f0a}{30} > \textcolor{#7b61ff}{21}" size={120} /></Ctr>
          <Stage>
            <Triple cx={1270} base={560} hs={[1, 2, 3]} u={40} pitch={96} cols={[FAM[2], FAM[2], FAM[2]]} o={cmp * ease(f, cmpA + 25, 12)} />
            <Triple cx={1640} base={560} hs={[1, 1, 2]} u={40} pitch={96} cols={[FAM[1], FAM[1], FAM[1]]} o={cmp * ease(f, cmpA + 45, 12)} />
          </Stage>
          <Ctr x={1270} y={625} o={cmp * ease(f, cmpA + 25, 12)} style={{ fontSize: 42 }}>1, 2, 3 family</Ctr>
          <Ctr x={1640} y={625} o={cmp * ease(f, cmpA + 45, 12)} style={{ fontSize: 42 }}>1, 1, 2 family</Ctr>
          <Ctr x={1440} y={715} o={cmp * ease(f, cmpA + 70, 12)} style={{ fontSize: 44, color: C.amber }}>6 orders beat 3 orders!</Ctr>
        </>
      )}
      {/* total page */}
      <Ctr x={1440} y={250} o={tot} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Tex tex={`\\textcolor{#0cc281}{${cfg.trips[0]}} + \\textcolor{#7b61ff}{${cfg.trips[1]}} + \\textcolor{#f59f0a}{${cfg.trips[2]}} =`} size={76} />
        <span style={{ opacity: ease(f, cfg.reveal, 8) }}><Tex tex={`${cfg.totalVal}`} size={92} color={C.green} /></span>
      </Ctr>
      <Answer x={1440} y={520} value={cfg.N === 30 ? 'C' : `${cfg.totalVal}`} start={cfg.chime} chime={CHIME} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const cfg: CountCfg = {
    N: 30,
    ks: [10, 7, 5],
    orders: [1, 3, 6],
    trips: [10, 21, 30],
    rows: [
      { ineq: a(0, 0.35), sum: a(0, 0.35), range: a(1, 0.05), vis: a(1, 0.12), size: a(1, 0.45), result: a(1, 0.6), ord: a(1, 0.7), trip: a(1, 0.8), end: 0 },
      { ineq: a(2, 0.25), sum: a(2, 0.3), range: a(2, 0.55), vis: a(3, 0.35), size: a(2, 0.7), result: a(3, 0.8), ord: a(3, 0.75), trip: a(3, 0.9), end: 0 },
      { ineq: a(4, 0.3), sum: a(4, 0.3), range: a(4, 0.6), vis: a(5, 0.2), size: a(4, 0.8), result: a(5, 0.8), ord: a(5, 0.5), trip: a(5, 0.88), end: 0 },
    ],
    cmp: a(6, 0.05),
    total: a(7, 0.0),
    reveal: a(7, 0.58),
    totalVal: 61,
    chime: a(7, 0.96),
  };
  return <CountView scene={scene} cfg={cfg} />;
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const cfg: CountCfg = {
    N: 40,
    ks: [13, 10, 6],
    orders: [1, 3, 6],
    trips: [13, 30, 36],
    rows: [
      { ineq: a(0, 0.1), sum: a(0, 0.1), range: a(0, 0.3), vis: a(0, 0.38), size: a(0, 0.5), result: a(0, 0.68), ord: a(0, 0.75), trip: a(0, 0.82), end: 0 },
      { ineq: a(1, 0.05), sum: a(1, 0.1), range: a(1, 0.25), vis: a(1, 0.4), size: a(1, 0.3), result: a(1, 0.75), ord: a(1, 0.6), trip: a(1, 0.85), end: 0 },
      { ineq: a(2, 0.05), sum: a(2, 0.1), range: a(2, 0.25), vis: a(2, 0.4), size: a(2, 0.3), result: a(2, 0.75), ord: a(2, 0.6), trip: a(2, 0.85), end: 0 },
    ],
    total: a(3, 0.0),
    reveal: a(3, 0.62),
    totalVal: 79,
    chime: a(3, 0.96),
  };
  return <CountView scene={scene} cfg={cfg} />;
};

// =============== sol2 ===============
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const segs = [
    { w: 350, c: XC, l: 'x', f: 'T/p', tex: '\\dfrac{T}{p}' },
    { w: 550, c: YC, l: 'y', f: 'T/q', tex: '\\dfrac{T}{q}' },
    { w: 500, c: ZC, l: 'z', f: 'T/r', tex: '\\dfrac{T}{r}' },
  ];
  const bar = ease(f, 6, 24);
  const relabel = ease(f, at(scene, 3, 0.35), 12);
  const toOne = ease(f, at(scene, 5, 0.5), 12);
  const win2 = (a: number, b?: number) => win(f, a, b);
  const l1 = win2(at(scene, 1, 0.15), at(scene, 2, 0));
  const l2 = win2(at(scene, 2, 0.1), at(scene, 3, 0));
  const l3 = win2(at(scene, 3, 0.35), at(scene, 4, 0));
  const l4 = win2(at(scene, 4, 0.4), at(scene, 5, 0));
  const l5 = win2(at(scene, 5, 0.3));
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 325, width: 1400 * bar, height: 190, display: 'flex', overflow: 'hidden', borderRadius: 16 }}>
        {segs.map((s, i) => (
          <div key={i} style={{ width: s.w, flex: 'none', background: s.c, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRight: i < 2 ? '4px solid #fff' : undefined, color: '#fff', fontWeight: 900 }}>
            <span style={{ opacity: 1 - relabel }}><Tex tex={s.l} size={60} color="#fff" /></span>
            <span style={{ position: 'absolute', opacity: 0 }} />
          </div>
        ))}
      </div>
      {segs.map((s, i) => {
        const cx = 260 + segs.slice(0, i).reduce((a, b) => a + b.w, 0) + s.w / 2;
        return (
          <Ctr key={i} x={cx} y={420} o={relabel * bar}>
            <Tex tex={toOne > 0.5 ? s.tex.replace('T', '1') : s.tex} size={50} color="#fff" />
          </Ctr>
        );
      })}
      {/* T bracket */}
      <Stage>
        <path d="M 260 305 L 260 285 L 1660 285 L 1660 305" fill="none" stroke={C.ink} strokeWidth={6} opacity={ease(f, at(scene, 0, 0.5), 10)} strokeLinejoin="round" />
      </Stage>
      <Ctr x={960} y={235} o={ease(f, at(scene, 0, 0.5), 10)}>
        <Tex tex={toOne > 0.5 ? '1' : 'T'} size={72} />
      </Ctr>
      <Ctr x={960} y={590} o={l1 * ease(f, at(scene, 1, 0.15), 10)}><Tex tex="x \mid y+z" size={64} /></Ctr>
      <Ctr x={960} y={690} o={l1 * ease(f, at(scene, 1, 0.55), 10)}><Tex tex="x \mid y+z+x = T" size={64} /></Ctr>
      <Ctr x={960} y={610} o={l2}><Tex tex="x \mid T \qquad y \mid T \qquad z \mid T" size={68} /></Ctr>
      <Ctr x={960} y={650} o={l3}><Tex tex="x = \dfrac{T}{p}, \qquad y = \dfrac{T}{q}, \qquad z = \dfrac{T}{r}" size={58} /></Ctr>
      <Ctr x={960} y={670} o={l4}><Tex tex="\dfrac{T}{p} + \dfrac{T}{q} + \dfrac{T}{r} = T" size={68} /></Ctr>
      <Ctr x={960} y={690} o={l5}><Tex tex="\dfrac{1}{p} + \dfrac{1}{q} + \dfrac{1}{r} = 1" size={78} color={C.green} /></Ctr>
    </>
  );
};

// =============== sol2-fractions ===============
const Bar: React.FC<{ x: number; y: number; segs: { w: number; tex: string; c: string; dashed?: boolean }[]; o?: number; h?: number }> = ({ x, y, segs, o = 1, h = 140 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', opacity: o, height: h, borderRadius: 14, overflow: 'hidden', outline: `4px solid ${C.ink}`, outlineOffset: -2 }}>
      {segs.map((s, i) => (
        <div key={i} style={{ width: s.w, flex: 'none', height: h, background: s.dashed ? C.card : s.c, borderLeft: i > 0 ? '4px solid #fff' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', color: s.dashed ? C.ink : '#fff' }}>
          <Tex tex={s.tex} size={48} color={s.dashed ? C.ink : '#fff'} />
        </div>
      ))}
    </div>
  );

const Frac: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pA = win(f, 0, L(1, 0) - 2);
  const pB = win(f, L(1, 0), L(2, 0) - 2);
  const pC = win(f, L(2, 0), L(4, 0) - 2);
  const pD = win(f, L(4, 0), L(5, 0) - 2);
  const pE = win(f, L(5, 0));
  const rat = ['(4,4,4)', '(6,3,3)', '(6,4,2)'];
  const sim = ['(1,1,1)', '(2,1,1)', '(3,2,1)'];
  const bars = [
    { y: 230, c: FAM[0], segs: [{ w: 400, tex: '\\dfrac13' }, { w: 400, tex: '\\dfrac13' }, { w: 400, tex: '\\dfrac13' }] },
    { y: 385, c: FAM[1], segs: [{ w: 600, tex: '\\dfrac12' }, { w: 300, tex: '\\dfrac14' }, { w: 300, tex: '\\dfrac14' }] },
    { y: 540, c: FAM[2], segs: [{ w: 600, tex: '\\dfrac12' }, { w: 400, tex: '\\dfrac13' }, { w: 200, tex: '\\dfrac16' }] },
  ];
  return (
    <>
      {/* A: p >= 4 */}
      <Lft x={200} y={230} o={pA * ease(f, 0, 10)}><Tex tex="p \le q \le r" size={68} /></Lft>
      <Lft x={200} y={400} o={pA * ease(f, L(0, 0.45), 10)}><Tex tex="p \ge 4 \;\Rightarrow\; \dfrac14 + \dfrac14 + \dfrac14 = \dfrac34 < 1" size={62} /></Lft>
      <CrossIcon x={1560} y={410} o={pA * ease(f, L(0, 0.8), 10)} r={34} />
      {/* B: p = 3 */}
      <Lft x={360} y={220} o={pB * ease(f, L(1, 0.1), 10)}><Tex tex="p = 3 \;\Rightarrow\; \dfrac13 + \dfrac13 + \dfrac13 = 1" size={62} /></Lft>
      <Bar x={360} y={380} o={pB * ease(f, L(1, 0.4), 12)} segs={[{ w: 400, tex: '\\dfrac13', c: FAM[0] }, { w: 400, tex: '\\dfrac13', c: FAM[0] }, { w: 400, tex: '\\dfrac13', c: FAM[0] }]} />
      <TickIcon x={1630} y={445} o={pB * ease(f, L(1, 0.8), 10)} r={34} />
      {/* C: p = 2 */}
      <Bar x={360} y={125} h={150} o={pC * (1 - ease(f, L(3, 0), 10)) * ease(f, L(2, 0.1), 12)} segs={[{ w: 600, tex: '\\dfrac12', c: YC }, { w: 600, tex: '\\dfrac1q + \\dfrac1r', c: C.card, dashed: true }]} />
      <Lft x={360} y={365} o={pC * ease(f, L(2, 0.5), 10)}><Tex tex="p = 2 \;\Rightarrow\; \dfrac1q + \dfrac1r = \dfrac12" size={54} /></Lft>
      <Lft x={360} y={510} o={pC * ease(f, L(3, 0.1), 10)}><Tex tex="q = 2 \;\Rightarrow\; \dfrac1r = 0" size={54} /></Lft>
      <CrossIcon x={1230} y={510} o={pC * ease(f, L(3, 0.25), 10)} r={30} />
      <Lft x={360} y={655} o={pC * ease(f, L(3, 0.35), 10)}><Tex tex="q \ge 5 \;\Rightarrow\; \dfrac15 + \dfrac15 = \dfrac25 < \dfrac12" size={54} /></Lft>
      <CrossIcon x={1560} y={655} o={pC * ease(f, L(3, 0.6), 10)} r={30} />
      <Lft x={360} y={790} o={pC * ease(f, L(3, 0.75), 10)} style={{ background: FAMSOFT[1], borderRadius: 999, padding: '2px 34px' }}><Tex tex="q = 3 \text{ or } 4" size={62} /></Lft>
      {/* D: results */}
      <Lft x={420} y={270} o={pD * ease(f, L(4, 0.05), 10)} style={{ background: FAMSOFT[2], borderRadius: 24, padding: '8px 36px' }}><Tex tex="q=3 \Rightarrow r=6:\;\; \dfrac12 + \dfrac13 + \dfrac16" size={62} /></Lft>
      <Lft x={420} y={500} o={pD * ease(f, L(4, 0.5), 10)} style={{ background: FAMSOFT[1], borderRadius: 24, padding: '8px 36px' }}><Tex tex="q=4 \Rightarrow r=4:\;\; \dfrac12 + \dfrac14 + \dfrac14" size={62} /></Lft>
      {/* E: three bars */}
      {bars.map((b, i) => (
        <div key={i}>
          <Bar x={100} y={b.y} o={pE * ease(f, L(5, 0.08 + i * 0.12), 12)} segs={b.segs.map((s) => ({ ...s, c: b.c }))} />
          <Lft x={1340} y={b.y + 65} o={pE * ease(f, L(6, 0.3 + i * 0.25), 10)}>
            <Tex tex={`${rat[i]}`} size={50} />
            <span style={{ opacity: ease(f, L(7, 0.1 + i * 0.22), 10) }}><Tex tex={`\\to ${sim[i]}`} size={50} color={FAM[i]} /></span>
          </Lft>
        </div>
      ))}
      <Ctr x={1450} y={180} o={pE * ease(f, L(6, 0.05), 10)}><Tex tex="\times 12" size={60} color={C.muted} /></Ctr>
      <Pill x={100} y={705} color={C.primary} style={{ opacity: pE * ease(f, L(7, 0.85), 10), fontSize: 44 }}>same three shapes!</Pill>
      <Pill x={640} y={702} color={C.violet} style={{ opacity: pE * ease(f, L(8, 0.3), 10), padding: '8px 40px' }}><Tex tex="a \mid \text{sum} \Rightarrow a \mid \text{total}" size={52} color="#fff" /></Pill>
    </>
  );
};

// =============== traps ===============
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p1 = win(f, 0, L(2, 0) - 2);
  const p2 = win(f, L(2, 0), L(4, 0) - 2);
  const p3 = win(f, L(4, 0));
  const shapes = [
    { hs: [1, 1, 1], tex: '(1,1,1)', fam: 0 },
    { hs: [1, 1, 2], tex: '(1,1,2)', fam: 1 },
    { hs: [1, 2, 3], tex: '(1,2,3)', fam: 2 },
  ];
  const striking = ease(f, L(2, 0.55), 10);
  return (
    <>
      {/* page 1: choice A */}
      <Card x={260} y={140} w={1400} h={620} o={p1} border={RED} />
      <Ctr x={960} y={225} o={p1}><Pill x={0} y={0} color={RED} style={{ position: 'relative', fontSize: 52 }}>Choice A: 22</Pill></Ctr>
      <Ctr x={620} y={380} o={p1 * ease(f, L(0, 0.35), 10)}><Tex tex="10 + 7 + 5 = 22" size={78} /></Ctr>
      <Ctr x={1380} y={380} o={p1 * ease(f, L(0, 0.6), 10)} style={{ fontSize: 42, color: C.muted }}>sizes only</Ctr>
      <Ctr x={960} y={540} o={p1 * ease(f, L(1, 0.35), 10)}><Tex tex="10 + 7\textcolor{#f59f0a}{\times 3} + 5\textcolor{#f59f0a}{\times 6} = 61" size={78} /></Ctr>
      <Ctr x={960} y={650} o={p1 * ease(f, L(1, 0.55), 10)} style={{ fontSize: 44, color: C.amber }}>the orders!</Ctr>
      {/* page 2: choice B */}
      <Card x={160} y={140} w={1600} h={620} o={p2} border={RED} />
      <Ctr x={960} y={225} o={p2}><Pill x={0} y={0} color={RED} style={{ position: 'relative', fontSize: 52 }}>Choice B: 51</Pill></Ctr>
      {[10, 21, 30].map((v, i) => (
        <div key={i}>
          <Card x={240} y={310 + i * 100} w={620} h={84} bg={FAMSOFT[i]} o={p2 * ease(f, L(2, 0.15 + i * 0.15), 10)} />
          <Lft x={270} y={352 + i * 100} o={p2 * ease(f, L(2, 0.15 + i * 0.15), 10)}>
            <Tex tex={['(k,k,k)', '(k,k,2k)', '(k,2k,3k)'][i]} size={48} />
          </Lft>
          <Lft x={730} y={352 + i * 100} o={p2 * ease(f, L(2, 0.15 + i * 0.15), 10)}><Tex tex={`${v}`} size={58} color={FAM[i]} /></Lft>
        </div>
      ))}
      <Stage>
        <line x1={260} y1={360} x2={840} y2={360} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={p2 * striking} />
      </Stage>
      <Ctr x={550} y={650} o={p2 * ease(f, L(2, 0.6), 10)}><Tex tex="21 + 30 = 51" size={70} /></Ctr>
      <Stage>
        <Triple cx={1300} base={470} hs={[2, 2, 2]} u={56} pitch={150} cols={[XC, YC, ZC]} o={p2 * ease(f, L(3, 0.1), 12)} labels lsize={52} />
      </Stage>
      <Lft x={1050} y={560} o={p2 * ease(f, L(3, 0.45), 10)}>
        <Tex tex="2 \mid 2+2 = 4" size={62} />
        <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.primary} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </Lft>
      <Ctr x={1300} y={670} o={p2 * ease(f, L(3, 0.7), 10)}><Tex tex="61 - 10 = 51" size={66} /></Ctr>
      {/* page 3: D and E */}
      {[['D', '62'], ['E', '66']].map((c, i) => (
        <div key={i}>
          <Card x={220 + i * 820} y={150} w={660} h={190} o={p3 * ease(f, L(4, 0.15 + i * 0.35), 10)} border={RED} />
          <Ctr x={550 + i * 820} y={215} o={p3 * ease(f, L(4, 0.15 + i * 0.35), 10)}><span style={{ fontSize: 52, color: RED, fontWeight: 900 }}>Choice {c[0]}: {c[1]}</span></Ctr>
          <Ctr x={550 + i * 820} y={285} o={p3 * ease(f, L(4, 0.3 + i * 0.35), 10)}><Tex tex={`${c[1]} > 61`} size={62} color={RED} /></Ctr>
        </div>
      ))}
      <Stage>
        <rect x={260} y={400} width={1400} height={330} rx={30} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="16 12" opacity={p3 * ease(f, L(5, 0.1), 12)} />
        {shapes.map((s, i) => (
          <Triple key={i} cx={420 + i * 540} base={620} hs={s.hs} u={46} pitch={110} cols={[FAM[s.fam], FAM[s.fam], FAM[s.fam]]} o={p3 * ease(f, L(5, 0.15 + i * 0.15), 12)} />
        ))}
      </Stage>
      {shapes.map((s, i) => (
        <Ctr key={i} x={420 + i * 540} y={680} o={p3 * ease(f, L(5, 0.15 + i * 0.15), 12)}><Tex tex={s.tex} size={52} /></Ctr>
      ))}
      <Ctr x={960} y={440} o={p3 * ease(f, L(5, 0.3), 12)} style={{ fontSize: 44, color: C.ink, background: C.bg, padding: '0 24px' }}>only these three shapes</Ctr>
    </>
  );
};

// =============== variant ===============
const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={300} y={180} w={1320} h={420} style={{ padding: '36px 50px', ...fadeUp(f, 0) }}>
        <div style={{ fontSize: 50, fontWeight: 700, lineHeight: 1.5 }}>
          <Tex tex="x+y+z \le 40" size={72} />
          <div>each number divides the sum of the other two.</div>
          <div>How many ordered triples?</div>
        </div>
      </Card>
      <Stage>
        <Triple cx={960} base={760} hs={[1, 2, 3]} u={36} pitch={100} o={ease(f, at(scene, 0, 0.4), 12)} />
      </Stage>
    </>
  );
};

// =============== recap ===============
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const show = 1 - ease(f, at(scene, 2, 0), 10);
  const shapes = [
    { hs: [1, 1, 1], tex: '(1,1,1)', fam: 0, ord: '\\times 1' },
    { hs: [1, 1, 2], tex: '(1,1,2)', fam: 1, ord: '\\times 3' },
    { hs: [1, 2, 3], tex: '(1,2,3)', fam: 2, ord: '\\times 6' },
  ];
  const l1 = ease(f, at(scene, 1, 0), 12);
  return (
    <>
      <div style={{ opacity: show }}>
        <Ctr x={960} y={190} o={(1 - l1) * ease(f, at(scene, 0, 0.1), 12)}><Tex tex="x \mid y+z \iff x \mid T" size={86} /></Ctr>
        <Ctr x={960} y={190} o={l1}><Tex tex="\text{sizes} \times \text{orders}" size={86} /></Ctr>
        <Stage>
          {shapes.map((s, i) => (
            <Triple key={i} cx={360 + 600 * i} base={540} hs={s.hs} u={56} pitch={130} cols={[FAM[s.fam], FAM[s.fam], FAM[s.fam]]} o={ease(f, at(scene, 0, 0.4 + i * 0.15), 12)} />
          ))}
        </Stage>
        {shapes.map((s, i) => (
          <div key={i}>
            <Ctr x={360 + 600 * i} y={620} o={ease(f, at(scene, 0, 0.4 + i * 0.15), 12)}><Tex tex={s.tex} size={60} /></Ctr>
            <Ctr x={360 + 600 * i} y={725} o={ease(f, at(scene, 1, 0.2 + i * 0.2), 12)} style={{ background: FAM[s.fam], borderRadius: 999, padding: '2px 36px' }}><Tex tex={s.ord} size={60} color="#fff" /></Ctr>
          </div>
        ))}
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-sort': Sort,
  'sol1-cases': Cases,
  count: Count,
  sol2: Sol2,
  'sol2-fractions': Frac,
  traps: Traps,
  variant: VariantQ,
  try2: makePause(true),
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): block towers, the 1|5 2|4 3|3 checks, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="x" style={{ color: C.red }}>22?</span>]}>
    <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
      <Triple cx={350} base={330} hs={[1, 2, 3]} u={84} pitch={200} cols={[FAM[2], FAM[2], FAM[2]]} />
      {['1 | 5', '2 | 4', '3 | 3'].map((t, i) => (
        <text key={i} x={150 + i * 200} y={420} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={66} textAnchor="middle">{t}</text>
      ))}
      <Triple cx={350} base={600} hs={[1, 1, 2]} u={50} pitch={120} cols={[FAM[1], FAM[1], FAM[1]]} />
      {['1 | 3', '1 | 3', '2 | 2'].map((t, i) => (
        <text key={i} x={230 + i * 120} y={650} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle">{t}</text>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
void Audio;
void Sequence;
