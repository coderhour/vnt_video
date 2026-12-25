import { Easing, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-double-or-minus-one';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const NEVER = 1e9;
const L = at;
const PUR = C.violet;
const GRN = C.primary;

const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// ---------------------------------------------------------------- small pieces
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, w = 900, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: 800, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'left' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 60 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '16px 34px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** A number in a rounded box. */
const Box: React.FC<{ x: number; y: number; t: string; w?: number; h?: number; color?: string; fill?: string; size?: number; start?: number; end?: number }> = ({ x, y, t, w = 115, h = 100, color = C.line, fill = '#fff', size = 56, start = 0, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: fill, border: `6px solid ${color}`, color: color === C.line ? C.ink : color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})`, whiteSpace: 'nowrap' }}>{t}</div>
  );
};

// ---------------------------------------------------------------- the calculator
const Calc: React.FC<{ x: number; y: number; value: string; w?: number; xHot?: number; mHot?: number; start?: number; scale?: number }> = ({ x, y, value, w = 520, xHot = NEVER, mHot = NEVER, start = 0, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  const hot = (a: number) => ease(f, a, 8) * (1 - ease(f, a + 45, 10));
  const key = (t: string, col: string, h: number) => (
    <div style={{ flex: 1, height: 120, borderRadius: 26, background: col, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.14 * h})`, boxShadow: h > 0.02 ? `0 0 0 ${10 * h}px ${col}55` : '0 6px 0 rgba(0,0,0,0.12)' }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 40, padding: 26, boxShadow: '0 10px 30px rgba(30,40,80,0.12)', opacity: o, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
      <div style={{ height: 130, borderRadius: 22, background: '#1f2433', color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 30px', marginBottom: 24 }}>{value}</div>
      <div style={{ display: 'flex', gap: 24 }}>{key('×2', PUR, hot(xHot))}{key('−1', GRN, hot(mHot))}</div>
    </div>
  );
};

/** Target flag. */
const Flag: React.FC<{ x: number; y: number; start: number; t?: string }> = ({ x, y, start, t = '100' }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, display: 'flex', alignItems: 'flex-start' }}>
      <div style={{ width: 10, height: 150, background: C.ink, borderRadius: 5 }} />
      <div style={{ marginTop: 4, background: C.red, color: '#fff', fontSize: 72, fontWeight: 900, padding: '8px 36px', borderRadius: '0 22px 22px 0' }}>{t}</div>
    </div>
  );
};

// ---------------------------------------------------------------- the chain (numbers joined by arrows)
type ChainProps = {
  nums: number[]; y: number; x0?: number; step?: number; dir: 'fwd' | 'back';
  num: (i: number) => number; arrow: (i: number) => number; // frame at which number i / arrow i (between i and i+1) shows
  label: (i: number) => string; lit?: (i: number) => number; sub?: (i: number) => string | undefined; hi?: (i: number) => string | undefined;
};
const Chain: React.FC<ChainProps> = ({ nums, y, x0 = 100, step = 165, dir, num, arrow, label, lit = () => NEVER, sub = () => undefined, hi = () => undefined }) => {
  const f = useCurrentFrame();
  const BW = 115;
  return (
    <>
      {nums.map((n, i) => <Box key={'n' + i} x={x0 + i * step} y={y} t={String(n)} w={BW} size={n >= 100 ? 48 : 56} color={hi(i) ?? C.line} start={num(i)} />)}
      {nums.slice(0, -1).map((_, i) => {
        const o = win(f, arrow(i));
        if (o <= 0) return null;
        const mul = label(i).includes('2');
        const col = mul ? PUR : GRN;
        const l = ease(f, lit(i), 8);
        const gx = x0 + i * step + BW;
        const gw = step - BW;
        const cx = gx + gw / 2;
        return (
          <div key={'a' + i}>
            <svg style={{ position: 'absolute', left: gx + 2, top: y + 36, opacity: o }} width={gw - 4} height={28} viewBox="0 0 46 28">
              {dir === 'fwd' ? <path d="M2 14 H38 M30 5 L40 14 L30 23" stroke={col} strokeWidth={6 + 3 * l} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                : <path d="M44 14 H8 M16 5 L6 14 L16 23" stroke={col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            <div style={{ position: 'absolute', left: cx - 60, top: y - 68, width: 120, textAlign: 'center', fontSize: 52 + 8 * l, fontWeight: 900, color: col, opacity: o, whiteSpace: 'nowrap' }}>{label(i)}</div>
            {sub(i) && l > 0 && <div style={{ position: 'absolute', left: cx - 60, top: y + 112, width: 120, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: l, whiteSpace: 'nowrap' }}>{sub(i)}</div>}
          </div>
        );
      })}
    </>
  );
};

const FWD = [1, 2, 4, 8, 7, 14, 13, 26, 25, 50, 100];
const FWD_OPS = ['×2', '×2', '×2', '−1', '×2', '−1', '×2', '−1', '×2', '×2'];
const BACK_OPS = ['÷2', '÷2', '+1', '÷2', '+1', '÷2', '+1', '÷2', '÷2', '÷2'];

// ---------------------------------------------------------------- question card + choices
const CHOICES = ['8', '9', '10', '11', '12'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; show?: number; light?: (i: number) => number; right?: number }> = ({ x, y, size = 50, show = 0, light = () => NEVER, right = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: ease(f, show, 10) }}>
      {CHOICES.map((c, i) => {
        const lit = ease(f, light(i), 8);
        const ok = i === 2 ? ease(f, right, 8) : 0;
        const col = ok > 0 ? C.green : lit > 0 ? PUR : C.line;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.05 * Math.max(lit, ok)})`, background: ok > 0 ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${col}`, borderRadius: 20, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: ok > 0 ? C.green : lit > 0 ? PUR : C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; on?: { keys?: number; fewest?: number } }> = ({ x, y, w, size = 50, on = {} }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A calculator screen shows the number 1. It has only two keys: one doubles the number on the screen, the other subtracts 1 from it. What is the <Mark on={on.fewest ?? NEVER}>fewest</Mark> number of key presses needed to make the screen show 100?
  </div>
);

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Calc x={560} y={150} value="1" />
    <Flag x={1230} y={230} start={L(scene, 0, 0.65)} />
  </>
);

// ============================================================ question + try1
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={130} w={1120} on={{ fewest: L(scene, 3, 0.35) }} />
    <ChoiceRow x={80} y={650} show={L(scene, 0, 0.3)} light={(i) => L(scene, 4, 0.05 + 0.17 * i)} />
    <Calc x={1290} y={100} value="1" w={520} xHot={L(scene, 2, 0.25)} mHot={L(scene, 2, 0.65)} />
    <Flag x={1360} y={520} start={L(scene, 3, 0.55)} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1200} size={48} />
    <ChoiceRow x={100} y={640} size={44} />
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0);
  const grp = (x: number, to: string, op: string, col: string, s: number) => (
    <>
      <Box x={x} y={200} t="3" w={150} h={130} size={80} start={s} />
      <Lbl x={x + 230} y={150} w={160} size={64} align="center" color={col} start={s + 6}>{op}</Lbl>
      <Lbl x={x + 230} y={225} w={160} size={80} align="center" color={col} start={s + 6}>→</Lbl>
      <Box x={x + 310} y={200} t={to} w={150} h={130} size={80} color={col} start={s + 12} />
    </>
  );
  return (
    <>
      {grp(180, '6', '×2', PUR, L(scene, 0, 0.1))}
      {grp(1100, '2', '−1', GRN, L(scene, 0, 0.5))}
      <div style={{ position: 'absolute', left: 260, top: 480, fontSize: 84, fontWeight: 900, opacity: ease(useCurrentFrame(), l1, 10) }}>
        We want the <Mark on={L(scene, 1, 0.45)}>FEWEST</Mark> presses
      </div>
    </>
  );
};

// ============================================================ backward
const Backward: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  // forward index of each number: 1:0 2:1 4:2 8:3 7:4 14:5 13:6 26:7 25:8 50:9 100:10
  // backward steps in the order spoken: [line, t, number index] ; arrow i joins number i and i+1
  const numAt: Record<number, number> = { 0: l(0, 0.2), 10: l(0, 0.1), 9: l(4, 0.3), 8: l(4, 0.75), 7: l(5, 0.3), 6: l(5, 0.75), 5: l(6, 0.2), 4: l(6, 0.5), 3: l(6, 0.8), 2: l(7, 0.2), 1: l(7, 0.45) };
  const arrAt: Record<number, number> = { 9: l(4, 0.2), 8: l(4, 0.65), 7: l(5, 0.2), 6: l(5, 0.65), 5: l(6, 0.1), 4: l(6, 0.4), 3: l(6, 0.7), 2: l(7, 0.1), 1: l(7, 0.35), 0: l(7, 0.6) };
  return (
    <>
      <Chain nums={FWD} y={180} dir="back" num={(i) => numAt[i] ?? NEVER} arrow={(i) => arrAt[i] ?? NEVER} label={(i) => BACK_OPS[9 - i]} hi={(i) => (i === 0 || i === 10 ? C.green : undefined)} />
      <Card x={140} y={400} w={760} start={l(1, 0.15)} border={PUR}>
        <span style={{ color: PUR }}>×2</span> undone = <b>half</b>
      </Card>
      <Card x={1020} y={400} w={760} start={l(1, 0.6)} border={GRN}>
        <span style={{ color: GRN }}>−1</span> undone = <b>+1</b>
      </Card>
      <Chip x={140} y={590} color={GRN} solid start={l(2, 0.55)}>odd: add 1</Chip>
      <Chip x={140} y={700} color={PUR} solid start={l(3, 0.45)}>even: halve</Chip>
    </>
  );
};

// ============================================================ count
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lab = (i: number) => l(0, 0.1 + 0.085 * i);
  const cnt = (a: number, b: number, n: number) => Math.round(interpolate(f, [a, b], [0, n], { ...clamp, easing: Easing.out(Easing.ease) }));
  const done = l(2, 0);
  return (
    <>
      <Chain nums={FWD} y={180} dir="fwd" num={() => 0} arrow={lab} label={(i) => FWD_OPS[i]} lit={(i) => (FWD_OPS[i] === '×2' ? l(1, 0.1) : l(1, 0.4))} />
      <Chip x={160} y={380} color={PUR} solid start={l(1, 0.08)}>×2 presses: {cnt(l(1, 0.1), l(1, 0.35), 7)}</Chip>
      <Chip x={160} y={490} color={GRN} solid start={l(1, 0.38)}>−1 presses: {cnt(l(1, 0.4), l(1, 0.55), 3)}</Chip>
      <TexAt x={160} y={610} start={l(1, 0.8)} end={done} tex={'7 + 3 = ?'} size={80} />
      <TexAt x={160} y={610} start={done} tex={'7 + 3 = 10'} size={80} />
      <ChoiceRow x={160} y={750} show={done} right={l(2, 0.6)} />
      <Answer x={1600} y={600} value="10" start={l(2, 0.7)} chime={CHIME} />
    </>
  );
};

// ============================================================ doubles
const ROWX = 110, ROWS = 195, ROWY = 180;
const XBox: React.FC<{ i: number; start: number; end?: number }> = ({ i, start, end }) => <Box x={ROWX + i * ROWS} y={ROWY} t="×2" w={130} color={PUR} fill="rgba(123,97,255,0.12)" start={start} end={end} />;
const Doubles: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const f = useCurrentFrame();
  const rowEnd = l(5, 0.05);
  const grow = (g: number) => (f < l(3, 0) ? 0 : ease(f, l(3, 0.1 + 0.13 * g), 14));
  const tokX = interpolate(f, [l(3, 0.1), l(3, 0.9)], [ROWX + 4 * ROWS - 32, ROWX + 7 * ROWS + 150], { ...clamp, easing: Easing.inOut(Easing.ease) });
  const tokS = 1.2;
  const passed = [4, 5, 6, 7].filter((i) => tokX > ROWX + i * ROWS + 130).length; // boxes passed so far: each doubles the -1
  const tokT = `−${2 ** passed}`;
  const tok = win(f, l(3, 0.05), l(4, 0.25));
  const lit = [l(5, 0.25), l(5, 0.5), l(5, 0.75)];
  return (
    <>
      <Box x={ROWX} y={ROWY} t="1" w={130} start={0} end={rowEnd} />
      {[1, 2, 3, 4, 5, 6].map((i) => <XBox key={i} i={i} start={l(1, 0.1 + 0.1 * i)} end={rowEnd} />)}
      <XBox i={7} start={l(2, 0.15)} end={rowEnd} />
      <Box x={ROWX + 7 * ROWS} y={ROWY} t="64" w={150} color={C.ink} start={l(1, 0.78)} end={l(2, 0.02)} />
      <Box x={ROWX + 8 * ROWS} y={ROWY} t="128" w={150} color={C.ink} start={l(2, 0.45)} end={rowEnd} />
      <Chain nums={FWD} y={ROWY} dir="fwd" num={() => rowEnd} arrow={() => rowEnd} label={(i) => FWD_OPS[i]}
        lit={(i) => (i === 3 ? lit[0] : i === 5 ? lit[1] : i === 7 ? lit[2] : NEVER)} sub={(i) => (i === 3 ? '16' : i === 5 ? '8' : i === 7 ? '4' : undefined)} />
      <Lbl x={150} y={340} w={1500} size={56} color={C.ink} start={l(0, 0.4)} end={l(1, 0)}>Can fewer than 10 do it?</Lbl>
      <TexAt x={150} y={340} start={l(1, 0.85)} end={l(2, 0)} tex={'64 < 100'} size={64} />
      {tok > 0 && (
        <div style={{ position: 'absolute', left: tokX - 60, top: 430 - 60, width: 120, height: 120, opacity: tok, transform: `scale(${tokS})`, borderRadius: '50%', background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{tokT}</div>
      )}
      <Lbl x={1400} y={620} w={450} size={56} color={GRN} start={l(3, 0.85)} end={l(4, 0)}>takes away more!</Lbl>
      <TexAt x={150} y={440} start={l(2, 0.55)} tex={'128 - 100 = 28'} size={64} />
      {[['4', '16', 0.2], ['3', '8', 0.5], ['2', '4', 0.8]].map(([n, v, t], i) => (
        <TexAt key={i} x={150} y={560 + 78 * i} start={l(4, +t)} tex={`${n} \\text{ doubles to come: } {-${v}}`} size={60} color={i === 0 ? C.ink : C.ink} w={1000} />
      ))}
      <TexAt x={1060} y={640} start={l(5, 0.1)} tex={'16 + 8 + 4 = 28'} size={64} w={800} />
    </>
  );
};

// ============================================================ doubles2
const Doubles2: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const LX = 120, LS = 175, LY = 150;
  const list = ['1', '2', '4', '8', '16'];
  return (
    <>
      {list.map((t, i) => <Box key={i} x={LX + i * LS} y={LY} t={t} w={130} color={PUR} start={l(0, 0.35 + 0.1 * i)} />)}
      <Lbl x={LX + 5 * LS + 10} y={LY + 10} w={120} size={72} color={PUR} start={l(0, 0.9)}>…</Lbl>
      <Box x={1230} y={LY} t="28" w={150} color={C.red} start={l(1, 0.2)} />
      <Mk x={1260} y={LY + 120} ok={false} start={l(1, 0.7)} />
      <Box x={1500} y={LY} t="156" w={170} color={C.red} start={l(4, 0)} />
      <Mk x={1550} y={LY + 120} ok={false} start={l(4, 0.4)} />
      <TexAt x={800} y={430} start={l(4, 0.1)} tex={'128 < 156 < 256'} size={64} w={800} />
      <TexAt x={150} y={340} start={l(2, 0.1)} end={l(3, 0)} tex={'16 + 16 = 32 \\text{ too much}'} size={64} w={1100} />
      <TexAt x={150} y={430} start={l(2, 0.4)} end={l(3, 0)} tex={'16 + 8 = 24 \\text{ too little}'} size={64} w={1100} />
      <Chip x={150} y={540} color={PUR} solid start={l(2, 0.7)} end={l(3, 0)} size={52}>need three: 7 + 3 = 10</Chip>
      <TexAt x={150} y={340} start={l(3, 0.15)} tex={'8 \\text{ doubles: } 256'} size={64} w={1100} />
      <TexAt x={150} y={430} start={l(3, 0.5)} tex={'256 - 100 = 156'} size={64} w={1100} />
      <TexAt x={150} y={540} start={l(4, 0.6)} tex={'8 + 2 = 10'} size={64} w={800} />
      <TexAt x={150} y={640} start={l(5, 0.25)} tex={'9 + 1 = 10'} size={64} w={800} />
      <Chip x={150} y={740} color={GRN} solid start={l(5, 0.7)} size={52}>10 is the fewest</Chip>
    </>
  );
};

// ============================================================ traps
const Row: React.FC<{ tex: string; start: number; color?: string }> = ({ tex, start, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  return o > 0 ? <div style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', marginTop: 10 }}><Tex tex={tex} size={56} color={color ?? C.ink} /></div> : null;
};
const head = (c: string, v: string) => <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>{c}: {v}</div>;
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Card x={60} y={115} w={880} start={l(0, 0)} border={C.red}>
        {head('A', '8')}
        <Row tex={'7 \\text{ doubles} + 1 \\text{ press}'} start={l(0, 0.3)} />
        <Row tex={'\\text{can\'t remove } 28'} start={l(0, 0.5)} />
      </Card>
      <Card x={980} y={115} w={880} start={l(0, 0.45)} border={C.red}>
        {head('B', '9')}
        <Row tex={'7 \\text{ doubles} + 2 \\text{ presses}'} start={l(0, 0.7)} />
        <Row tex={'\\text{can\'t remove } 28'} start={l(0, 0.85)} />
      </Card>
      <Card x={60} y={465} w={880} start={l(1, 0)} border={C.red}>
        {head('D', '11')}
        <Row tex={'11 \\text{ numbers in the chain}'} start={l(1, 0.35)} />
        <Row tex={'10 \\text{ arrows} = 10 \\text{ presses}'} start={l(1, 0.65)} />
      </Card>
      <Card x={980} y={465} w={880} start={l(2, 0)} border={C.red}>
        {head('E', '12')}
        <Row tex={'1 \\to 2 \\to 1'} start={l(2, 0.35)} />
        <Row tex={'2 + 10 = 12'} start={l(2, 0.7)} />
      </Card>
    </>
  );
};

// ============================================================ variant
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Calc x={560} y={130} value="1" />
    <Flag x={1230} y={210} start={L(scene, 1, 0.5)} t="52" />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Calc x={130} y={150} value="1" w={460} />
    <Flag x={720} y={240} start={0} t="52" />
    <Lbl x={130} y={560} w={1100} size={56} color={C.ink} start={0}>fewest presses to reach 52?</Lbl>
    <Countdown scene={scene} seconds={5} x={1590} y={540} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const V52 = [1, 2, 4, 8, 7, 14, 13, 26, 52];
const V52_OPS = ['÷2', '÷2', '+1', '÷2', '+1', '÷2', '÷2', '÷2'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  // index: 1:0 2:1 4:2 8:3 7:4 14:5 13:6 26:7 52:8
  const numAt: Record<number, number> = { 8: 0, 7: l(0, 0.2), 6: l(0, 0.6), 5: l(1, 0.1), 4: l(1, 0.3), 3: l(1, 0.5), 2: l(1, 0.65), 1: l(1, 0.8), 0: l(1, 0.92) };
  const arrAt: Record<number, number> = { 7: l(0, 0.1), 6: l(0, 0.5), 5: l(1, 0.02), 4: l(1, 0.2), 3: l(1, 0.4), 2: l(1, 0.58), 1: l(1, 0.73), 0: l(1, 0.86) };
  return (
    <>
      <Chain nums={V52} y={180} x0={120} step={200} dir="back" num={(i) => numAt[i] ?? NEVER} arrow={(i) => arrAt[i] ?? NEVER} label={(i) => V52_OPS[7 - i]} hi={(i) => (i === 0 || i === 8 ? C.green : undefined)} />
      <Chip x={160} y={420} color={PUR} start={l(2, 0.5)} end={l(3, 0)}>arrows = presses: ?</Chip>
      <Chip x={160} y={420} color={GRN} solid start={l(3, 0)}>arrows = presses: 8</Chip>
      <Answer x={1600} y={600} value="8" start={l(3, 0.55)} chime={CHIME} />
      <TexAt x={160} y={540} start={l(4, 0.25)} tex={'64 - 52 = 12'} size={64} />
      <TexAt x={160} y={640} start={l(4, 0.65)} tex={'12 = 8 + 4'} size={64} />
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Card x={260} y={170} w={1400} start={L(scene, 0, 0.3)} border={PUR}>Start at the end, undo each press</Card>
    <Card x={260} y={400} w={1400} start={L(scene, 1, 0.2)} border={GRN}>
      <span style={{ color: PUR }}>even: halve</span>, <span style={{ color: GRN }}>odd: add 1</span>
    </Card>
    <SignOff start={at(scene, 2, 0.1)} text="Happy pressing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  backward: Backward,
  count: Count,
  doubles: Doubles,
  doubles2: Doubles2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: the calculator showing 1 with its two keys and a flag 100 (no chain, no arrows). */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only', <span key="e" style={{ color: C.red }}>2 Keys!</span>]}>
    <div style={{ position: 'relative', width: 720, height: 560 }}>
      <Calc x={0} y={90} value="1" w={400} start={-10} />
      <Flag x={430} y={180} start={-10} />
    </div>
  </ThumbFrame>
);
