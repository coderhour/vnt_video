import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-fifty-fifty-root-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const SUM = '#0cc281';
const PRO = '#7b61ff';
const SMALL = '#d97706';
const INK = '#333333';
const RED = '#ef4343';
const OK = '#21c45d';
const DOT = C.blue;
const GREY = '#c3c8d4';

// ---------- small helpers ----------
const T = (tex: string, size = 56, color?: string) => <Tex tex={tex} size={size} color={color} />;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Absolute box that fades up at `s` (and out at `e`, if given). */
const P: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e, w, style, children }) => {
  const f = useCurrentFrame();
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? undefined : 'nowrap', ...fadeUp(f, s), opacity: ease(f, s, 14) * o, ...style }}>
      {children}
    </div>
  );
};

const OkIcon: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const NoIcon: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
/** A check line in the slot: maths + tick or cross. */
const Eq: React.FC<{ x: number; y: number; s: number; e?: number; tex: string; ok?: boolean; size?: number; color?: string }> = ({ x, y, s, e, tex, ok, size = 56, color }) => (
  <P x={x} y={y} s={s} e={e}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      {T(tex, size, color)}
      {ok === true && <OkIcon />}
      {ok === false && <NoIcon />}
    </div>
  </P>
);
const Note: React.FC<{ x: number; y: number; s: number; e?: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, s, e, w = 700, size = 44, color = INK, children }) => (
  <P x={x} y={y} s={s} e={e} w={w} style={{ fontSize: size, fontWeight: 800, color, lineHeight: 1.25 }}>{children}</P>
);
const Tag: React.FC<{ x: number; y: number; s: number; e?: number; bg: string; size?: number; children: React.ReactNode }> = ({ x, y, s, e, bg, size = 36, children }) => (
  <P x={x} y={y} s={s} e={e}>
    <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </P>
);

// ---------- rule strip (sum + product) ----------
const RuleStrip: React.FC<{ p?: number; s?: number; sumTex?: string; prodTex?: string; sumGrey?: boolean; tick?: number; hideSum?: boolean; size?: number; shift?: number }> = ({
  p = 1, s = 0, sumTex = 'r + s \\le 50', prodTex = 'r \\times s \\le 50', sumGrey = false, tick, hideSum = false, size = 52, shift = 0,
}) => {
  const f = useCurrentFrame();
  const sc = 1 + (1 - p) * 1.2;
  const pill = (tex: string, color: string, grey = false) => (
    <div style={{ border: `6px solid ${grey ? GREY : color}`, background: C.card, borderRadius: 26, padding: '2px 30px', opacity: grey ? 0.55 : 1 }}>
      {T(tex, size, grey ? '#9aa0ad' : undefined)}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 62 + (1 - p) * 230, display: 'flex', justifyContent: 'center', gap: 40, transform: `translateX(${shift}px) scale(${sc})`, transformOrigin: 'center top', opacity: ease(f, s, 12) }}>
      {!hideSum && pill(sumTex, SUM, sumGrey)}
      {pill(prodTex, PRO)}
      {tick !== undefined && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center', paddingRight: 560, opacity: ease(f, tick, 10), fontSize: 34, fontWeight: 900, color: OK }}>
          ✓ always OK from here
        </div>
      )}
    </div>
  );
};

// ---------- the pair grid ----------
type Row = { k: number; n0: number; n1: number; a: number; b: number };
const GX = (n: number) => 260 + 30 * (n - 1);
const GY = (k: number) => 300 + 70 * (k - 1);
const ENDS1 = [49, 25, 16, 12, 10, 8, 7];
const done = (k: number, n0: number, n1: number): Row => ({ k, n0, n1, a: -999, b: -999 });
const way1Rows = (upTo: number) => ENDS1.slice(0, upTo).map((e, i) => done(i + 1, i + 1, e));
const way2Rows = (upTo: number, ends = [50, 25, 16, 12, 10, 8, 7]) => ends.slice(0, upTo).map((e, i) => done(i + 1, 1, e));

const Grid: React.FC<{
  rows: Row[]; hdr?: [string, string]; X?: (n: number) => number; Y?: (k: number) => number; r?: number; tick?: boolean;
  bad?: { k: number; n: number; f: number; drop?: boolean }; grey?: number; fly?: number; glow?: { k: number; n: number }[]; glowF?: number;
  ring?: { k: number; n: number; f: number }; tf?: string; dim?: number; hdrAt?: number; tickXs?: number[];
}> = ({ rows, hdr = ['smaller root', 'bigger root'], X = GX, Y = GY, r = 10, tick = true, bad, grey, fly, glow, glowF = 0, ring, tf, dim = 1, hdrAt = 0, tickXs = [1, 10, 20, 30, 40, 50] }) => {
  const f = useCurrentFrame();
  const small = r > 12;
  return (
    <Stage>
      <g transform={tf} opacity={dim}>
        <g opacity={ease(f, hdrAt, 12)}>
          <text x={small ? 150 : 190} y={small ? 215 : 200} fill={SMALL} fontFamily={NUNITO} fontWeight={800} fontSize={small ? 36 : 36} textAnchor="middle">{hdr[0]}</text>
          <text x={small ? 580 : 1300} y={small ? 215 : 200} fill={INK} fontFamily={NUNITO} fontWeight={800} fontSize={36} textAnchor="middle">{hdr[1]}</text>
          {tick && tickXs.map((n) => (
            <text key={n} x={X(n)} y={small ? 270 : 250} fill={C.muted} fontFamily={NUNITO} fontWeight={700} fontSize={34} textAnchor="middle" dominantBaseline="central">{n}</text>
          ))}
        </g>
        {rows.map((row) => (
          <text key={`l${row.k}`} x={small ? 150 : 190} y={Y(row.k)} fill={SMALL} fontFamily={NUNITO} fontWeight={900} fontSize={small ? 48 : 44} textAnchor="middle" dominantBaseline="central" opacity={row.a < -100 ? 1 : ease(f, row.a - 10, 10)}>
            {row.k}
          </text>
        ))}
        {rows.map((row) =>
          range(row.n1 - row.n0 + 1).map((j) => {
            const n = row.n0 + j;
            const tn = row.a + ((row.b - row.a) * j) / Math.max(1, row.n1 - row.n0);
            let o = row.a < -100 ? 1 : ease(f, tn, 6);
            if (o <= 0) return null;
            let x = X(n), y = Y(row.k), col = DOT;
            const isBad = bad && bad.k === row.k && bad.n === n && f >= bad.f;
            if (isBad) {
              col = RED;
              if (bad!.drop !== false) {
                const d = Math.max(0, f - bad!.f - 30);
                y += d * d * 0.5;
                o *= 1 - ease(f, bad!.f + 36, 20);
              }
            }
            if (grey !== undefined && n < row.k && f >= grey) {
              col = GREY;
              if (fly !== undefined) {
                const p = ease(f, fly, 24);
                x -= p * 80; y -= p * 120; o *= 1 - p;
              }
            }
            const isGlow = glow?.some((g) => g.k === row.k && g.n === n) && f >= glowF;
            return (
              <g key={`${row.k}-${n}`} opacity={o}>
                {isGlow && <circle cx={x} cy={y} r={r + 9 + 3 * Math.sin((f - glowF) / 4)} fill="none" stroke={SMALL} strokeWidth={5} />}
                <circle cx={x} cy={y} r={r} fill={col} />
                {isBad && bad!.drop === false && <path d={`M ${x - 22} ${y - 22} L ${x + 22} ${y + 22} M ${x + 22} ${y - 22} L ${x - 22} ${y + 22}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />}
                {isBad && bad!.drop !== false && f < bad!.f + 40 && <path d={`M ${x - 22} ${y - 22} L ${x + 22} ${y + 22} M ${x + 22} ${y - 22} L ${x - 22} ${y + 22}`} stroke={RED} strokeWidth={6} strokeLinecap="round" />}
              </g>
            );
          }),
        )}
        {ring && <circle cx={X(ring.n)} cy={Y(ring.k)} r={r + 2} fill="none" stroke={C.muted} strokeWidth={3} strokeDasharray="5 5" opacity={ease(f, ring.f, 10)} />}
      </g>
    </Stage>
  );
};

/** "14 pairs" label 40 px right of a row's last place. */
const EndLabel: React.FC<{ k: number; n: number; text: string; s: number; color?: string; X?: (n: number) => number; Y?: (k: number) => number; size?: number; dy?: number }> = ({ k, n, text, s, color = INK, X = GX, Y = GY, size = 40, dy = 0 }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <text x={X(n) + 40} y={Y(k) + dy} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} dominantBaseline="central" opacity={ease(f, s, 10)}>{text}</text>
    </Stage>
  );
};
/** Row 1's count sits in a pill above the right end of the grid. */
const TopPill: React.FC<{ text: string; s: number }> = ({ text, s }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1560, top: 166, width: 320, height: 55, borderRadius: 999, background: C.card, border: `4px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, ...fadeUp(f, s, 10) }}>
      {text}
    </div>
  );
};

// ---------- choices ----------
const ChoiceRow: React.FC<{ x: number; y: number; lit?: (i: number) => number; win?: { i: number; f: number }; bad?: { i: number; f: number }; s?: number; size?: number }> = ({ x, y, lit, win: w, bad, s = 0, size = 48 }) => {
  const f = useCurrentFrame();
  const items = ['98', '99', '104', '105', '106'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, s) }}>
      {items.map((v, i) => {
        const isLit = lit && f >= lit(i);
        const isWin = w && w.i === i && f >= w.f;
        const isBad = bad && bad.i === i && f >= bad.f;
        return (
          <div key={i} style={{ background: isWin ? OK : isBad ? 'rgba(239,67,67,0.14)' : isLit ? C.violetSoft : C.card, color: isWin ? '#fff' : INK, border: `5px solid ${isWin ? OK : isBad ? RED : isLit ? PRO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: isWin ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Qtext: React.FC<{ marks?: number[]; size?: number }> = ({ marks = [-1, -1, -1, -1, -1, -1], size = 54 }) => (
  <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.55 }}>
    How many quadratics <Mark on={marks[0]}>{T('x^2 - px + q', size)}</Mark>, where{' '}
    <Mark on={marks[1]}>p and q are positive integers</Mark> with <Mark on={marks[2]}>{T('p \\le 50', size)}</Mark> and{' '}
    <Mark on={marks[3]}>{T('q \\le 50', size)}</Mark>, have <Mark on={marks[4]}>two integer roots</Mark> (<Mark on={marks[5]}>equal roots allowed</Mark>)?
  </div>
);

const Card: React.FC<{ x: number; y: number; w: number; s: number; e?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, s, e, border = 'transparent', children, style }) => (
  <P x={x} y={y} s={s} e={e} w={w} style={{ background: C.card, borderRadius: 28, padding: '26px 44px', border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', boxSizing: 'border-box', ...style }}>{children}</P>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cards = [[2, 9], [0, 0], [4, 4], [3, 12], [6, 7], [5, 5], [7, 3], [4, 9], [8, 5]];
  const t0 = c(1, 0) - 45;
  const v = 14;
  const reach = t0 + (1165 + 160 + 260) / v; // right edge touches the sum gate
  return (
    <>
      <Tag x={330} y={120} s={c(0, 0.28)} bg={SUM}>sum</Tag>
      <Tag x={1170} y={120} s={c(0, 0.62)} bg={PRO}>product</Tag>
      {[['r + s \\le 50', SUM, 180], ['r \\times s \\le 50', PRO, 1040]].map(([tex, col, x], i) => (
        <div key={i} style={{ position: 'absolute', left: x as number, top: 190, width: 700, height: 170, borderRadius: 36, background: C.card, border: `8px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.08)' }}>
          {T(tex as string, 96)}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 385, textAlign: 'center', fontSize: 46, fontWeight: 800, color: C.muted }}>r, s: positive whole numbers</div>
      <Stage>
        <rect x={620} y={500} width={14} height={270} rx={7} fill={PRO} />
        <rect x={1250} y={500} width={14} height={270} rx={7} fill={SUM} />
        <text x={627} y={475} fill={PRO} fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle">product gate</text>
        <text x={1257} y={475} fill={SUM} fontFamily={NUNITO} fontWeight={900} fontSize={38} textAnchor="middle">sum gate</text>
        {/* the '?' card (1) is drawn last, so it stays on top */}
        {f >= t0 && [0, 2, 3, 4, 5, 6, 7, 8, 1].map((i) => {
          const [a, b] = cards[i];
          const special = i === 1;
          let x = -160 - i * 260 + v * (f - t0);
          let y = 590;
          let o = 1;
          let col = '#b7bdcc';
          if (special && f > reach) {
            const d = Math.max(0, f - reach - 5); // short stop at the gate, then straight down
            x = 1165;
            y = 590 + 0.6 * d * d;
            o = 1 - ease(f, reach + 16, 10);
          }
          if (special) col = f > reach ? RED : '#b7bdcc';
          if (x < -200 || x > 2100) return null;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={o}>
              <rect x={-80} y={-48} width={160} height={96} rx={20} fill={C.card} stroke={col} strokeWidth={6} />
              <text x={0} y={2} fill={special && f > reach ? RED : INK} fontFamily={NUNITO} fontWeight={900} fontSize={special ? 64 : 50} textAnchor="middle" dominantBaseline="central">{special ? '?' : `${a}, ${b}`}</text>
            </g>
          );
        })}
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={140} y={140} w={1640} s={2}>
        <Qtext marks={[c(1, 0.45), c(2, 0.25), c(2, 0.5), c(2, 0.75), c(3, 0.2), c(3, 0.65)]} />
      </Card>
      <ChoiceRow x={330} y={540} s={4} lit={(i) => c(4, 0.12 + 0.19 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <P x={200} y={120} s={c(0, 0.1)}>{T('x^2 - px + q = 0', 88)}</P>
      <Tag x={1000} y={146} s={c(0, 0.5)} bg={PRO} size={40}>roots make this 0</Tag>
      <P x={200} y={290} s={c(1, 0.05)}>{T('x^2 - 5x + 6', 80)}</P>
      <Eq x={200} y={440} s={c(1, 0.35)} tex="4 - 10 + 6 = 0" ok />
      <P x={900} y={452} s={c(1, 0.4)} style={{ fontSize: 48, fontWeight: 800 }}>x = <span style={{ color: SMALL }}>2</span></P>
      <Eq x={200} y={560} s={c(1, 0.65)} tex="9 - 15 + 6 = 0" ok />
      <P x={900} y={572} s={c(1, 0.7)} style={{ fontSize: 48, fontWeight: 800 }}>x = <span style={{ color: INK }}>3</span></P>
      <P x={1250} y={300} s={c(1, 0.85)} style={{ fontSize: 56, fontWeight: 900 }}>
        roots <span style={{ color: SMALL }}>2</span> and <span style={{ color: INK }}>3</span>
      </P>
      <P x={200} y={720} s={c(2, 0.45)}>{T('50 \\text{ choices for } p \\times 50 \\text{ choices for } q = 2{,}500', 56)}</P>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={120} w={1060} s={0} style={{ padding: '20px 36px' }}>
      <Qtext size={44} />
    </Card>
    <ChoiceRow x={80} y={560} s={4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const S1Link: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const out0 = c(1, 0);
  const cell = (x: number, y: number, tex: string, s: number, color?: string) => (
    <P x={x} y={y} s={s} w={210} style={{ textAlign: 'center' }}>{T(tex, 60, color)}</P>
  );
  const l3 = c(3, 0.05);
  const mathBox = (a: string, b: string, cells: string[], s0: number) => {
    const bx = 330, by = 230;
    return (
      <>
        <Stage>
          <g opacity={ease(f, s0, 10)} stroke={C.line} strokeWidth={5}>
            <rect x={bx + 210} y={by + 90} width={440} height={300} rx={14} fill={C.card} />
            <line x1={bx + 430} y1={by + 90} x2={bx + 430} y2={by + 390} />
            <line x1={bx + 210} y1={by + 240} x2={bx + 650} y2={by + 240} />
          </g>
        </Stage>
        {cell(bx + 210 + 5, by + 10, 'x', s0)}
        {cell(bx + 430 + 5, by + 10, a, s0 + 4)}
        {cell(bx - 10, by + 135, 'x', s0)}
        {cell(bx - 10, by + 285, b, s0 + 4)}
        {cell(bx + 210 + 5, by + 135, cells[0], s0 + 12)}
        {cell(bx + 430 + 5, by + 135, cells[1], s0 + 22)}
        {cell(bx + 210 + 5, by + 285, cells[2], s0 + 32)}
        {cell(bx + 430 + 5, by + 285, cells[3], s0 + 42)}
      </>
    );
  };
  return (
    <>
      {/* L0: tokens -> arrow -> empty quadratic */}
      <P x={170} y={300} s={c(0, 0.05)} e={out0}>
        <div style={{ display: 'flex', gap: 30 }}>
          {[['2', SMALL], ['3', INK]].map(([n, col]) => (
            <div key={n} style={{ width: 130, height: 130, borderRadius: '50%', background: C.card, border: `8px solid ${col}`, color: col, fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
          ))}
        </div>
      </P>
      <P x={640} y={310} s={c(0, 0.3)} e={out0} style={{ fontSize: 100, fontWeight: 900, color: C.muted }}>→</P>
      <P x={800} y={300} s={c(0, 0.45)} e={out0}>{T('x^2 - \\square\\, x + \\square', 90)}</P>
      <Note x={800} y={460} s={c(0, 0.7)} e={out0} color={C.muted}>backwards: roots first</Note>
      {/* L1: box 2x2 with numbers */}
      <div style={{ opacity: 1 - ease(f, l3 - 8, 10) }}>
        {f >= c(1, 0) - 2 && mathBox('-2', '-3', ['x^2', '-2x', '-3x', '6'], c(1, 0.05))}
        <P x={1130} y={270} s={c(1, 0.05)}>{T('(x - 2)(x - 3)', 76)}</P>
        <P x={1130} y={400} s={c(1, 0.6)}>{T('x^2 - 5x + 6', 76)}</P>
      </div>
      {/* L2: sum and product arcs */}
      <div style={{ opacity: 1 - ease(f, l3 - 8, 10) }}>
        <Stage>
          <path d="M 1362 470 C 1362 540 1230 520 1230 580" fill="none" stroke={SUM} strokeWidth={6} strokeLinecap="round" opacity={ease(f, c(2, 0.25), 14)} />
          <path d="M 1560 470 C 1560 650 1400 690 1400 720" fill="none" stroke={PRO} strokeWidth={6} strokeLinecap="round" opacity={ease(f, c(2, 0.55), 14)} />
        </Stage>
        <P x={1100} y={590} s={c(2, 0.2)}>{T('5 = 2 + 3', 64, SUM)}</P>
        <P x={1100} y={720} s={c(2, 0.5)}>{T('6 = 2 \\times 3', 64, PRO)}</P>
      </div>
      {/* L3: letters */}
      {f >= l3 - 2 && (
        <>
          <div style={{ opacity: ease(f, l3, 10) }}>{mathBox('-r', '-s', ['x^2', '-rx', '-sx', 'rs'], l3)}</div>
          <P x={1080} y={250} s={c(3, 0.3)}>{T('(x - r)(x - s)', 64)}</P>
          <P x={1080} y={350} s={c(3, 0.45)}>{T('= x^2 - (r + s)x + rs', 64)}</P>
          <P x={1080} y={560} s={c(3, 0.65)}>{T('p = r + s', 70, SUM)}</P>
          <P x={1080} y={690} s={c(3, 0.8)}>{T('q = r \\times s', 70, PRO)}</P>
        </>
      )}
    </>
  );
};

const S1Positive: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l2 = c(2, 0);
  const l3 = c(3, 0);
  const signRow = (label: string, ok: boolean, s: number, icon = true) => (
    <P x={0} y={0} s={s} style={{ position: 'relative', display: 'flex', gap: 14, alignItems: 'center', fontSize: 48, fontWeight: 800 }}>
      {label} {icon && (ok ? <OkIcon size={44} /> : <NoIcon size={44} />)}
    </P>
  );
  const signCard = (x: number, s: number, top: string, border: string, body: React.ReactNode, faded = false) => (
    <P x={x} y={250} s={s} e={l2} w={520} style={{ height: 320, background: C.card, borderRadius: 28, padding: '20px 40px', boxSizing: 'border-box', border: `6px solid ${border}` }}>
      <div style={{ opacity: faded ? 0.5 : 1 }}>
        <div style={{ fontSize: 72, fontWeight: 900, textAlign: 'center', marginBottom: 10 }}>{top}</div>
        {body}
      </div>
    </P>
  );
  return (
    <>
      {/* L0 */}
      <P x={300} y={190} s={c(0, 0.1)} e={c(1, 0)}>{T('r \\times s = q > 0', 96)}</P>
      <P x={400} y={440} s={c(0, 0.5)} e={c(1, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <div style={{ position: 'relative', width: 150, height: 150, borderRadius: '50%', background: C.card, border: `8px solid ${RED}`, color: RED, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            0
            <div style={{ position: 'absolute', left: -14, width: `${ease(f, c(0, 0.62), 12) * 100 + 20}%`, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-30deg)', transformOrigin: 'left center', top: '50%' }} />
          </div>
          <div style={{ fontSize: 56, fontWeight: 800 }}>0 × anything = 0</div>
        </div>
      </P>
      {/* L1 sign cards */}
      {signCard(110, c(1, 0.05), '(+)(+)', OK, <>{signRow('product +', true, c(1, 0.25), false)}{signRow('sum +', true, c(1, 0.25))}</>)}
      {signCard(700, c(1, 0.4), '(−)(−)', RED, <>{signRow('product +', true, c(1, 0.55), false)}{signRow('sum −', false, c(1, 0.55))}</>)}
      {signCard(1290, c(1, 0.8), '(+)(−)', C.line, signRow('product −', false, c(1, 0.85)), true)}
      {/* L2 -> L3: rules; strip from L3 */}
      <RuleStrip p={ease(f, l3 + 4, 24)} s={c(2, 0.2)} />
      {/* L3 */}
      <P x={320} y={330} s={l3 + 10} style={{ display: 'flex', gap: 40, alignItems: 'center', fontSize: 72, fontWeight: 900 }}>
        <span>{'{'}<span style={{ color: SMALL }}>2</span>, 3{'}'}</span>
        <span style={{ fontSize: 56, color: C.muted }}>and</span>
        <span>{'{'}3, <span style={{ color: SMALL }}>2</span>{'}'}</span>
        <span style={{ fontSize: 60 }}>→</span>
        <span><span style={{ color: SMALL }}>2</span>, 3</span>
      </P>
      <P x={320} y={500} s={c(3, 0.45)} style={{ fontSize: 52, fontWeight: 900 }}>
        smaller root ≤ bigger root
      </P>
      <Note x={320} y={620} s={c(3, 0.7)} w={1300} size={44} color={C.muted}>different pair → different roots → different quadratic</Note>
    </>
  );
};

// the grid scenes' common top matter
const Strip1: React.FC<{ tick?: number }> = ({ tick }) => <RuleStrip p={1} tick={tick} />;

const S1One: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const row1: Row = { k: 1, n0: 1, n1: 50, a: c(0, 0.3), b: c(0, 0.9) };
  return (
    <>
      <Strip1 />
      <Grid rows={[row1]} bad={{ k: 1, n: 50, f: c(1, 0.45) }} hdrAt={c(0, 0)} />
      <Eq x={1120} y={460} s={c(0, 0.15)} tex="1 \times 50 = 50" ok />
      <Eq x={1120} y={570} s={c(1, 0.4)} tex="1 + 50 = 51" ok={false} />
      <Eq x={1120} y={680} s={c(1, 0.8)} tex="1 + 49 = 50" ok />
      <Note x={1120} y={780} s={c(2, 0.15)} size={44}>bigger root: 1 … 49</Note>
      <TopPill text="49 pairs" s={c(2, 0.7)} />
    </>
  );
};

const S1Two: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const rows: Row[] = [done(1, 1, 49), { k: 2, n0: 2, n1: 25, a: c(0, 0.4), b: c(0, 0.85) }];
  return (
    <>
      <RuleStrip p={1} tick={c(1, 0.8)} />
      <Grid rows={rows} ring={{ k: 2, n: 1, f: c(2, 0.45) }} />
      <TopPill text="49 pairs" s={-100} />
      <Eq x={1120} y={460} s={c(0, 0.15)} e={c(1, 0)} tex="2 \times 25 = 50" ok />
      <Eq x={1120} y={570} s={c(0, 0.45)} e={c(1, 0)} tex="2 \times 26 = 52" ok={false} />
      <Note x={1120} y={450} s={c(1, 0.15)} e={c(2, 0)} w={740} size={44}>smaller root 2 or more<br />→ bigger root ≤ 25</Note>
      <Eq x={1120} y={600} s={c(1, 0.3)} e={c(2, 0)} tex="2 \times \text{bigger} \le 50" size={52} />
      <Eq x={1120} y={710} s={c(1, 0.6)} e={c(2, 0)} tex="\text{sum} \le 25 + 25 = 50" ok size={52} />
      <Eq x={1120} y={500} s={c(2, 0.3)} tex="25 - 1 = 24" size={64} />
      <EndLabel k={2} n={25} text="24 pairs" s={c(2, 0.75)} dy={-4} />
    </>
  );
};

const S1Rest: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const specs: { k: number; fit: string; no: string; calc?: string; lab: string }[] = [
    { k: 3, fit: '3 \\times 16 = 48', no: '3 \\times 17 = 51', calc: '16 - 2 = 14', lab: '14 pairs' },
    { k: 4, fit: '4 \\times 12 = 48', no: '4 \\times 13 = 52', calc: '12 - 3 = 9', lab: '9 pairs' },
    { k: 5, fit: '5 \\times 10 = 50', no: '5 \\times 11 = 55', calc: '5, 6, 7, 8, 9, 10', lab: '6 pairs' },
    { k: 6, fit: '6 \\times 8 = 48', no: '6 \\times 9 = 54', calc: '6, 7, 8', lab: '3 pairs' },
    { k: 7, fit: '7 \\times 7 = 49', no: '7 \\times 8 = 56', lab: '1 pair' },
  ];
  const rows: Row[] = [done(1, 1, 49), done(2, 2, 25), ...specs.map((s, i) => ({ k: s.k, n0: s.k, n1: ENDS1[s.k - 1], a: c(i, 0.3), b: c(i, 0.7) }))];
  return (
    <>
      <Strip1 tick={-999} />
      <Grid rows={rows} />
      <TopPill text="49 pairs" s={-100} />
      <EndLabel k={2} n={25} text="24 pairs" s={-100} dy={-4} />
      {specs.map((s, i) => {
        const a = c(i, 0), b = c(i + 1, 0);
        return (
          <div key={s.k}>
            <Eq x={1120} y={460} s={c(i, 0.12)} e={b} tex={s.fit} ok />
            <Eq x={1120} y={565} s={c(i, 0.3)} e={b} tex={s.no} ok={false} />
            {s.calc && <Eq x={1120} y={670} s={c(i, 0.55)} e={b} tex={s.calc} size={s.calc.includes(',') ? 52 : 56} />}
            <EndLabel k={s.k} n={ENDS1[s.k - 1]} text={s.lab} s={c(i, 0.88)} dy={-4} />
            {a < 0 && null}
          </div>
        );
      })}
      <Eq x={1120} y={460} s={c(5, 0.12)} tex="8 \times 8 = 64" ok={false} />
      <Note x={1120} y={580} s={c(5, 0.4)} w={740}>the bigger root is 8 or more</Note>
      <Stage>
        <rect x={190} y={760} width={820} height={12} rx={6} fill={RED} opacity={ease(useCurrentFrame(), c(5, 0.5), 12)} />
      </Stage>
    </>
  );
};

const AX = (n: number) => 260 + 11 * (n - 1);
const AY = (k: number) => 180 + 76 * (k - 1);
const S1Answer: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Grid rows={way1Rows(7)} X={AX} Y={AY} r={5} tick={false} hdr={['', '']} />
      {ENDS1.map((e, i) => <EndLabel key={i} k={i + 1} n={e} text={`${e - i}`} s={-100} X={AX} Y={AY} size={48} dy={-2} />)}
      <Eq x={960} y={150} s={c(0, 0.62)} tex="49 + 24 + 14 = 87" size={72} />
      <Eq x={960} y={290} s={c(1, 0.2)} tex="9 + 6 + 3 + 1 = 19" size={72} />
      <Eq x={960} y={430} s={c(1, 0.5)} tex="87 + 19 = 106" size={84} color={OK} />
      <Answer x={1720} y={660} value="E" start={c(1, 0.9)} chime={CHIME} />
      <ChoiceRow x={190} y={720} win={{ i: 4, f: c(1, 0.9) }} />
    </>
  );
};

const S2Divide: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const ends = [50, 25, 16, 12, 10, 8, 7];
  const rows3: Row[] = [{ k: 3, n0: 1, n1: 16, a: c(0, 0.5), b: c(0, 0.9) }];
  const rowsAll: Row[] = ends.map((e, i) => ({ k: i + 1, n0: 1, n1: e, a: c(2, 0.12 + i * 0.1), b: c(2, 0.2 + i * 0.1) }));
  const f = useCurrentFrame();
  const rows = f >= c(2, 0) - 1 ? rowsAll.map((r) => (r.k === 3 ? { ...r, a: Math.min(r.a, -999), b: -999 } : r)) : rows3;
  return (
    <>
      <RuleStrip p={1} prodTex="\text{first} \times \text{partner} \le 50" sumGrey s={0} size={44} shift={40} />
      <Tag x={660} y={150} s={c(0, 0.2)} bg={C.muted} size={32}>later</Tag>
      <Grid rows={rows} hdr={['first number', 'partner']} hdrAt={0} />
      <Eq x={1120} y={460} s={c(1, 0.25)} e={c(2, 0)} tex="50 \div 3 \approx 16.67 \to 16" size={52} />
      <Tag x={1120} y={560} s={c(1, 0.6)} e={c(2, 0)} bg={PRO} size={38}>round down</Tag>
      {ends.map((e, i) => (i === 0 ? <TopPill key={i} text={`${e}`} s={c(2, 0.2)} /> : <EndLabel key={i} k={i + 1} n={e} text={`${e}`} s={c(2, 0.2 + i * 0.1)} dy={-4} />))}
      <Note x={1120} y={540} s={c(2, 0.6)} w={720} size={44}>8 or more never starts a pair:<br />8 × 8 = 64</Note>
      <Eq x={190} y={790} s={c(3, 0.1)} tex="50 + 25 + 16 + 12 + 10 + 8 + 7 = 128" size={64} />
    </>
  );
};

const S2Repeats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g1 = c(1, 0.1);
  return (
    <>
      <RuleStrip p={1} prodTex="\text{first} \times \text{partner} \le 50" sumGrey={f < c(3, 0.1)} sumTex="r + s \le 50" s={0} size={44} shift={40} />
      <Grid
        rows={way2Rows(7)} hdr={['first number', 'partner']}
        glow={f < c(1, 0) ? [{ k: 3, n: 1 }, { k: 1, n: 3 }] : undefined} glowF={c(0, 0.3)}
        grey={c(1, 0.12)} fly={c(2, 0.35)}
        bad={f >= c(3, 0.3) ? { k: 1, n: 50, f: c(3, 0.3), drop: false } : undefined}
      />
      <Stage>
        <line x1={GX(3)} y1={GY(1)} x2={GX(1)} y2={GY(3)} stroke={SMALL} strokeWidth={5} opacity={ease(f, c(0, 0.45), 10) * (1 - ease(f, c(1, 0), 10))} />
      </Stage>
      {range(7).map((i) => (i === 0 ? <TopPill key={i} text="0 repeats" s={g1} /> : <EndLabel key={i} k={i + 1} n={[50, 25, 16, 12, 10, 8, 7][i]} text={`${i} ${i === 1 ? 'repeat' : 'repeats'}`} s={g1 + i * 14} color={C.muted} dy={-4} />))}
      <Tag x={1120} y={460} s={c(0, 0.5)} e={c(1, 0)} bg={SMALL} size={40}>same pair</Tag>
      <Note x={1120} y={560} s={c(1, 0.5)} e={c(2, 0.3)} w={700} size={42} color={C.muted}>grey = repeats of an earlier pair</Note>
      <Eq x={900} y={470} s={c(2, 0.15)} e={c(3, 0)} tex="0 + 1 + 2 + 3 + 4 + 5 + 6 = 21" size={52} />
      <Eq x={900} y={580} s={c(2, 0.55)} e={c(3, 0)} tex="128 - 21 = 107" size={64} />
      <Eq x={1120} y={460} s={c(3, 0.25)} tex="1 + 50 = 51" ok={false} size={52} />
      <Eq x={1120} y={570} s={c(3, 0.65)} tex="107 - 1 = 106" size={72} color={OK} />
      <Chime start={c(3, 0.9)} />
      <div style={{ position: 'absolute', left: 1500, top: 700 }}>
        <ChoiceMini s={c(3, 0.9)} />
      </div>
    </>
  );
};
const ChoiceMini: React.FC<{ s: number }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  return p > 0 ? <div style={{ transform: `scale(${p})`, background: OK, color: '#fff', borderRadius: 18, padding: '6px 28px', fontSize: 52, fontWeight: 900 }}>E · 106</div> : null;
};

const S2When: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={140} y={230} w={780} s={c(0, 0.15)} border={SUM}>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>Fix the smaller root:</div>
        <div style={{ fontSize: 56, fontWeight: 800, color: OK, marginTop: 14 }}>nothing to undo</div>
      </Card>
      <Card x={1000} y={230} w={780} s={c(0, 0.5)} border={PRO}>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>Divide, then subtract:</div>
        <div style={{ marginTop: 14, display: 'flex', gap: 24, alignItems: 'center' }}>{T('-21', 64, RED)}<span style={{ fontSize: 44, fontWeight: 800 }}>repeats</span>{T('-1', 64, RED)}<span style={{ fontSize: 44, fontWeight: 800 }}>sum</span></div>
      </Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const trap = (i: number, y: number, tag: string, body: React.ReactNode) => (
    <Card x={110} y={y} w={1700} s={c(i, 0.1)} border={RED} style={{ padding: '8px 26px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}>{tag}</div>
        {body}
      </div>
    </Card>
  );
  return (
    <>
      <ChoiceRow x={430} y={100} size={42} />
      {trap(0, 215, 'D · 105', <>{T('106 - 1 = 105', 48)}<span style={{ fontSize: 38, fontWeight: 800 }}>missed 7 and 7:</span>{T('7 + 7 = 14', 48)}<OkIcon size={38} />{T('7 \\times 7 = 49', 48)}<OkIcon size={40} /></>)}
      {trap(1, 345, 'C · 104', <>{T('106 - 2 = 104', 48)}<span style={{ marginLeft: 40 }}>{T('q \\le 50', 48)}</span><span style={{ fontSize: 40, fontWeight: 800 }}>vs</span>{T('q < 50', 48, RED)}<span style={{ fontSize: 38, fontWeight: 800 }}>lost:</span>{T('(2, 25),\\ (5, 10)', 48)}</>)}
      {trap(2, 475, 'B · 99', <>{T('106 - 7 = 99', 52)}<span style={{ fontSize: 40, fontWeight: 800 }}>lost:</span>{T('(1,1)\\,(2,2)\\,(3,3)\\,(4,4)\\,(5,5)\\,(6,6)\\,(7,7)', 48)}</>)}
      {trap(3, 605, 'A · 98', <>{T('106 - 7 - 1 = 98', 52)}<span style={{ fontSize: 40, fontWeight: 800 }}>equal roots, and</span>{T('1 + 49 = 50', 48)}<OkIcon size={40} /></>)}
      {trap(4, 735, 'no sum rule', <>{T('106 + 1 = 107', 52)}{T('(1,\\ 50)', 48, RED)}<span style={{ fontSize: 40, fontWeight: 800 }}>not a choice</span></>)}
    </>
  );
};

const VariantCard: React.FC<{ s: number; marks?: number[]; size?: number; w?: number; x?: number; y?: number }> = ({ s, marks = [-1, -1, -1, -1], size = 52, w = 1500, x = 210, y = 150 }) => (
  <Card x={x} y={y} w={w} s={s}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.55 }}>
      {T('x^2 - px + q', size)}, positive integers <Mark on={marks[0]}>{T('p \\le 10', size)}</Mark>, <Mark on={marks[1]}>{T('q \\le 20', size)}</Mark>. How many have <Mark on={marks[2]}>two integer roots</Mark>{' '}
      (<Mark on={marks[3]}>equal roots allowed</Mark>)?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return <VariantCard s={2} marks={[c(0, 0.5), c(0, 0.75), c(1, 0.45), c(1, 0.8)]} y={250} />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard s={0} size={44} w={1150} x={80} y={135} />
    <P x={110} y={470} s={6}>
      <div style={{ display: 'flex', gap: 40 }}>
        <div style={{ border: `6px solid ${SUM}`, background: C.card, borderRadius: 26, padding: '2px 30px' }}>{T('\\text{sum} \\le 10', 56)}</div>
        <div style={{ border: `6px solid ${PRO}`, background: C.card, borderRadius: 26, padding: '2px 30px' }}>{T('\\text{product} \\le 20', 56)}</div>
      </div>
    </P>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VX = (n: number) => 220 + 80 * (n - 1);
const VY = (k: number) => 320 + 110 * (k - 1);
const VAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const specs = [
    { k: 1, e: 9, lab: '9 pairs', tag: 'sum', col: SUM },
    { k: 2, e: 8, lab: '7 pairs', tag: 'sum', col: SUM },
    { k: 3, e: 6, lab: '4 pairs', tag: 'product', col: PRO },
    { k: 4, e: 5, lab: '2 pairs', tag: 'product', col: PRO },
  ];
  const rows: Row[] = specs.map((s, i) => ({ k: s.k, n0: s.k, n1: s.e, a: c(i, 0.25), b: c(i, 0.7) }));
  return (
    <>
      <RuleStrip p={1} sumTex="r + s \le 10" prodTex="r \times s \le 20" s={0} />
      <Grid rows={rows} X={VX} Y={VY} r={16} hdr={['smaller root', 'bigger root']} tickXs={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} />
      {specs.map((s, i) => (
        <div key={s.k}>
          <EndLabel k={s.k} n={s.e} text={s.lab} s={c(i, 0.85)} X={VX} Y={VY} size={44} dy={-4} />
          <Tag x={VX(s.e) + 40} y={VY(s.k) + 24} s={c(i, 0.9)} bg={s.col} size={32}>{s.tag}</Tag>
        </div>
      ))}
      <Eq x={1150} y={300} s={c(0, 0.15)} e={c(1, 0)} tex="1 + 9 = 10" ok size={52} />
      <Eq x={1150} y={400} s={c(0, 0.3)} e={c(1, 0)} tex="1 + 10 = 11" ok={false} size={52} />
      <Eq x={1150} y={300} s={c(1, 0.1)} e={c(2, 0)} tex="2 \times 10 = 20" ok size={52} />
      <Eq x={1150} y={400} s={c(1, 0.3)} e={c(2, 0)} tex="2 + 10 = 12" ok={false} size={52} />
      <Eq x={1150} y={500} s={c(1, 0.6)} e={c(2, 0)} tex="2 + 8 = 10" ok size={52} />
      <Eq x={1150} y={300} s={c(2, 0.1)} e={c(3, 0)} tex="3 \times 6 = 18" ok size={52} />
      <Eq x={1150} y={400} s={c(2, 0.3)} e={c(3, 0)} tex="3 \times 7 = 21" ok={false} size={52} />
      <Eq x={1150} y={300} s={c(3, 0.15)} e={c(4, 0)} tex="4 \times 5 = 20" ok size={52} />
      <Eq x={1150} y={400} s={c(3, 0.35)} e={c(4, 0)} tex="4 \times 6 = 24" ok={false} size={52} />
      <Eq x={1150} y={500} s={c(3, 0.6)} e={c(4, 0)} tex="5 \times 5 = 25" ok={false} size={52} />
      <P x={1100} y={420} s={c(4, 0.1)}>
        {T('9 + 7 + 4 + 2', 76)}
        <span style={{ marginLeft: 20, opacity: ease(useCurrentFrame(), c(4, 0.75), 10) }}>{T('= 22', 76, OK)}</span>
      </P>
      <Chime start={c(4, 0.88)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const l1 = c(1, 0);
  const MX = (n: number) => 240 + 22 * (n - 1);
  const MY = (k: number) => 330 + 55 * (k - 1);
  const rows: Row[] = way1Rows(7).map((r, i) => ({ ...r, a: l1 + 4 + i * 8, b: l1 + 12 + i * 8 }));
  const glow = 0.5 + 0.5 * Math.sin(f / 6);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l1 - 6, 10) }}>
        <P x={110} y={330} s={c(0, 0.05)}>{T('x^2 - px + q', 80)}</P>
        <P x={720} y={330} s={c(0, 0.35)} style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>→</P>
        <P x={860} y={300} s={c(0, 0.4)}>
          <div style={{ fontSize: 58, fontWeight: 900 }}>
            <div>{T('p = \\text{sum}', 60, SUM)}</div>
            <div style={{ marginTop: 10 }}>{T('q = \\text{product}', 60, PRO)}</div>
          </div>
        </P>
        <P x={1450} y={330} s={c(0, 0.7)}>
          <div style={{ background: C.card, border: `8px solid ${INK}`, borderRadius: 28, padding: '10px 36px', fontSize: 80, fontWeight: 900 }}>
            <span style={{ color: SMALL }}>r</span>, s
          </div>
        </P>
      </div>
      <Grid rows={rows} X={MX} Y={MY} r={8} tick={false} hdrAt={-999} hdr={['', '']} tf="translate(0 -50)" dim={ease(f, l1, 10)} />
      <P x={1380} y={250} s={l1 + 20} w={470} style={{ fontSize: 40, fontWeight: 900, color: PRO }}>product ≤ 50</P>
      <div style={{ position: 'absolute', left: 1380, top: 300, width: 470, height: 40, borderRadius: 20, background: PRO, opacity: ease(f, l1 + 20, 10) * (0.55 + 0.45 * glow), boxShadow: `0 0 ${20 + 24 * glow}px ${PRO}` }} />
      <P x={1380} y={400} s={l1 + 40} w={470} style={{ fontSize: 40, fontWeight: 900, color: SUM }}>sum ≤ 50</P>
      <div style={{ position: 'absolute', left: 1380, top: 450, width: 470 * 1.0, height: 40, borderRadius: 20, background: SUM, opacity: ease(f, l1 + 40, 10) * 0.3 }} />
      <P x={1380} y={540} s={l1 + 70} w={470} style={{ fontSize: 44, fontWeight: 800 }}>the tighter limit stops the bigger root</P>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  's1-link': S1Link,
  's1-positive': S1Positive,
  's1-one': S1One,
  's1-two': S1Two,
  's1-rest': S1Rest,
  's1-answer': S1Answer,
  's2-divide': S2Divide,
  's2-repeats': S2Repeats,
  's2-when': S2When,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Sum or Product?", rows 1-3 of the pair grid as staircase bars, the last block of the top row a neutral "?". No answer, no trap ruled out.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Sum or', <span key="p" style={{ color: RED }}>Product?</span>]}>
    <svg viewBox="0 0 660 620" style={{ width: '100%', height: '100%' }}>
      {[380, 186, 108, 70, 50].map((len, i) => (
        <g key={i} opacity={1 - i * 0.22}>
          <rect x={20} y={60 + i * 100} width={len} height={80} rx={14} fill={i === 0 ? PRO : i === 1 ? SUM : DOT} />
        </g>
      ))}
      <rect x={413} y={63} width={104} height={74} rx={14} fill={C.card} stroke={INK} strokeWidth={6} strokeDasharray="14 9" />
      <text x={465} y={102} fill={INK} fontFamily={NUNITO} fontWeight={900} fontSize={62} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
