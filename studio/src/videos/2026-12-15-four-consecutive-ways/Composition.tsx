import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-four-consecutive-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ODD = C.primary; // odd = green
const OK = C.green;
const EVEN = C.violet; // even = purple
const RED = C.red; // traps
const GOLD = '#f2a900'; // third colour (quadrupled numbers)
const GREY = '#9aa0b0';
const EVEN_SOFT = 'rgba(123,97,255,0.14)';
const ODD_SOFT = 'rgba(12,194,129,0.14)';
const RED_SOFT = 'rgba(239,67,67,0.12)';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Full-stage layer that can fade in/out as a whole. */
const Group: React.FC<{ start?: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const o = (start === undefined ? 1 : ease(f, start, 10)) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Pill badge that fades up at x, y. */
const Badge: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, out, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 32px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

/** Rounded rectangle chip with text; `kind` picks the colour. */
type ChipKind = 'plain' | 'ok' | 'grey' | 'bad' | 'vio' | 'gold';
const kindColors = (k: ChipKind) => ({
  bg: k === 'ok' ? ODD : k === 'bad' ? RED : k === 'grey' ? '#e6e8ef' : k === 'vio' ? EVEN : k === 'gold' ? GOLD : C.card,
  fg: k === 'ok' || k === 'bad' || k === 'vio' || k === 'gold' ? '#ffffff' : k === 'grey' ? GREY : C.ink,
});
const Chip: React.FC<{ start: number; kind?: ChipKind; to?: ChipKind; toAt?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start, kind = 'plain', to, toAt, size = 48, style, children }) => {
  const f = useCurrentFrame();
  const a = kindColors(kind);
  const b = kindColors(to ?? kind);
  const g = toAt === undefined ? 0 : ease(f, toAt, 14);
  return (
    <div style={{ ...fadeUp(f, start, 10), background: interpolateColors(g, [0, 1], [a.bg, b.bg]), color: interpolateColors(g, [0, 1], [a.fg, b.fg]), borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  );
};

const ChipRow: React.FC<{ x: number; y: number; w?: number; gap?: number; out?: number; children: React.ReactNode }> = ({ x, y, w = 900, gap = 16, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center', opacity: o }}>{children}</div>;
};

/** Boxed rule card with a pop. */
const RuleCard: React.FC<{ x: number; y: number; w: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, w, start, out, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const bump = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - start) / 18)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', opacity: o, transform: `scale(${(0.9 + 0.1 * p) * bump})`, background: ODD_SOFT, border: `7px solid ${ODD}`, borderRadius: 28, padding: '14px 24px', fontSize: 66, fontWeight: 900, boxShadow: '0 12px 36px rgba(12,194,129,0.25)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- block staircase ----------
const gap = 4;
const Cell: React.FC<{ x: number; y: number; sq: number; color: string; start: number; dash?: boolean; label?: string }> = ({ x, y, sq, color, start, dash, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: sq - gap, height: sq - gap, borderRadius: Math.max(4, sq / 8), boxSizing: 'border-box',
        background: dash ? 'transparent' : color, border: dash ? `4px dashed ${color}` : 'none', opacity: p, transform: `scale(${0.7 + 0.3 * p})`,
        color: '#fff', fontWeight: 900, fontSize: sq * 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      {label}
    </div>
  );
};

/** Staircase of rows `rows`, left aligned from (x, y). `starts[r]` = frame row r appears. */
const Stair: React.FC<{ rows: number[]; x: number; y: number; sq: number; color: string; starts: number[]; dash?: boolean }> = ({ rows, x, y, sq, color, starts, dash }) => (
  <>
    {rows.map((n, r) =>
      Array.from({ length: n }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={color} start={starts[r] + c * 2} dash={dash} />),
    )}
  </>
);

/** Finished 3 x 10 rectangle (green 4,5,6 + purple 6,5,4), static, fades in at `start`. */
const MiniRect: React.FC<{ x: number; y: number; sq: number; start: number }> = ({ x, y, sq, start }) => (
  <>
    {[4, 5, 6].map((n, r) =>
      Array.from({ length: 10 }, (_, c) => <Cell key={`${r}-${c}`} x={x + c * sq} y={y + r * sq} sq={sq} color={c < n ? ODD : EVEN} start={start} />),
    )}
  </>
);

// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; at1?: number; at2?: number; at3?: number; marks?: [number, number]; n?: number; body?: 'main' | 'variant' }> = ({
  x = 100, y = 130, w = 1720, size = 52, at1 = 0, at2 = 0, at3 = 0, marks = [99999, 99999], n = 4, body = 'main',
}) => {
  const f = useCurrentFrame();
  const o = (s: number) => ease(f, s, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: Math.max(o(at1), 0) }}>
      {body === 'main' ? (
        <>
          <span style={{ opacity: o(at1) }}>
            Take each whole number <Tex tex="n" size={size + 4} /> with <Mark on={marks[1]}><Tex tex="1 \le n \le 100" size={size + 4} /></Mark>.{' '}
          </span>
          <span style={{ opacity: o(at2) }}>
            Can <Tex tex="n" size={size + 4} /> be written as a sum of consecutive positive integers in <Mark on={marks[0]}>exactly {n} ways</Mark>?{' '}
          </span>
          <span style={{ opacity: o(at3) }}>
            <span style={{ color: C.muted }}>(A single number counts as one way.)</span>
          </span>
        </>
      ) : (
        <span>
          How many <Tex tex="n" size={size + 4} /> with <Tex tex="1 \le n \le 100" size={size + 4} /> can be written as a sum of consecutive positive integers in <b>exactly 3 ways</b>?
        </span>
      )}
    </div>
  );
};

const CHOICES = [17, 21, 23, 25, 29];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; size?: number }> = ({ x, y, start, hl, hlAt = 99999, size = 52 }) => {
  const f = useCurrentFrame();
  const p = ease(f, hlAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = hl === i ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const NumCard: React.FC<{ x: number; y: number; n: number; color: string; start: number; size?: number; w?: number; h?: number }> = ({ x, y, n, color, start, size = 220, w = 480, h = 330 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `8px solid ${color}`, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink, ...fadeUp(f, start) }}>
      {n}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <NumCard x={290} y={190} n={15} color={ODD} start={-20} />
      <Fade start={-20} style={{ left: 800, top: 300, width: 320, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.muted }}>or</Fade>
      <NumCard x={1150} y={190} n={16} color={EVEN} start={-20} />
      <Fade start={-10} style={{ left: 0, width: 1920, textAlign: 'center', top: 560, fontSize: 56, fontWeight: 800, color: C.ink }}>
        sum of consecutive numbers: more ways?
      </Fade>
      <Badge x={780} y={680} start={L(1, 0.05)} color={EVEN} size={72}>Guess!</Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard at1={L(0, 0.3)} at2={L(0, 0.5)} at3={L(0, 0.7)} />
      <ChoiceRow x={100} y={560} start={(i) => L(4, 0.04 + 0.2 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard at1={-30} at2={-30} at3={-30} marks={[L(0, 0.55), L(0, 0.4)]} />
      <Fade start={L(0, 0.3)} style={{ left: 100, top: 470, display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex="15 = 7 + 8" size={80} />
        </div>
        <div style={{ fontSize: 50, fontWeight: 800, color: ODD }}>← one run</div>
      </Fade>
      <Badge x={100} y={650} start={L(0, 0.7)} color={ODD} size={54}>count n with exactly 4 runs</Badge>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={40} at1={-30} at2={-30} at3={-30} />
    <ChoiceRow x={100} y={600} start={() => -20} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- sol1-list ----
const RunRow: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; w?: number; size?: number }> = ({ x, y, start, tex, color = ODD, w = 760, size = 56 }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: w, boxSizing: 'border-box', background: C.card, borderLeft: `10px solid ${color}`, borderRadius: 20, padding: '8px 28px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={size} />
    </div>
  </Fade>
);

const List: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const XL = 100;
  const XR = 980;
  const hopP = (f: number) => ease(f, L(3, 0.55), 22);
  const f = useCurrentFrame();
  const ax = [1100, 1370, 1640]; // 15, 16, 17 on the number line
  const ay = 700;
  const hp = hopP(f);
  return (
    <>
      <Fade start={L(0, 0.4)} style={{ left: XL, top: 130, fontSize: 110, fontWeight: 900, color: ODD }}>15</Fade>
      <RunRow x={XL} y={290} start={L(1, 0.05)} tex="15" />
      <RunRow x={XL} y={380} start={L(1, 0.35)} tex="7 + 8" />
      <RunRow x={XL} y={470} start={L(1, 0.65)} tex="4 + 5 + 6" />
      <RunRow x={XL} y={560} start={L(2, 0.05)} tex="1 + 2 + 3 + 4 + 5" />
      <Badge x={XL} y={690} start={L(2, 0.78)} color={ODD} size={64}>4 ways</Badge>

      <Fade start={L(3, 0.0)} style={{ left: XR, top: 130, fontSize: 110, fontWeight: 900, color: EVEN }}>16</Fade>
      <RunRow x={XR} y={290} start={L(3, 0.28)} tex="7 + 8 = 15,\;\; 8 + 9 = 17" color={GREY} w={900} size={50} />
      <RunRow x={XR} y={380} start={L(4, 0.1)} tex="4 + 5 + 6 = 15,\;\; 5 + 6 + 7 = 18" color={GREY} w={900} size={50} />
      {/* number line 15 -> 17, skipping 16 */}
      <Group start={L(3, 0.5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={1030} y1={ay} x2={1720} y2={ay} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {ax.map((x, i) => (
            <g key={i}>
              <circle cx={x} cy={ay} r={i === 1 ? 20 : 15} fill={i === 1 ? C.card : GREY} stroke={i === 1 ? RED : GREY} strokeWidth={i === 1 ? 8 : 0} />
              <text x={x} y={ay + 78} fontSize={52} fontWeight={900} textAnchor="middle" fill={i === 1 ? RED : C.ink}>{[15, 16, 17][i]}</text>
            </g>
          ))}
          <path d={`M ${ax[0]} ${ay - 22} Q ${(ax[0] + ax[2]) / 2} ${ay - 200} ${ax[2]} ${ay - 22}`} pathLength={1} fill="none" stroke={EVEN} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - hp} />
        </svg>
      </Group>
      <Fade start={L(3, 0.85)} style={{ left: ax[1] - 110, top: ay - 100, fontSize: 38, fontWeight: 900, color: RED, width: 220, textAlign: 'center' }}>skipped!</Fade>
      <RunRow x={XR} y={470} start={L(5, 0.0)} tex="16" color={EVEN} w={240} />
      <Badge x={XR + 300} y={466} start={L(5, 0.45)} color={EVEN} size={64}>1 way</Badge>
    </>
  );
};

// ---- sol1-stair ----
const Stairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const SQ = 60;
  const X0 = 300;
  const Y0 = 300;
  const slide = ease(f, L(1, 0.15), 40);
  const rot = 180 * slide;
  const tx = (1 - slide) * 560;
  const outline = ease(f, L(2, 0.1), 16);
  return (
    <>
      <Stair rows={[4, 5, 6]} x={X0} y={Y0} sq={SQ} color={ODD} starts={[L(0, 0.15), L(0, 0.4), L(0, 0.65)]} />
      {[4, 5, 6].map((n, r) => (
        <Note key={r} x={X0 - 60} y={Y0 + r * SQ + 4} start={L(0, 0.2 + 0.25 * r)} size={44} color={ODD}>{n}</Note>
      ))}
      {/* purple copy, rotated 180 degrees while it slides in; at the end it sits flush right (rows 6, 5, 4) */}
      {f >= L(1, 0.1) && (
        <div style={{ position: 'absolute', left: X0 + 4 * SQ, top: Y0, width: 6 * SQ, height: 3 * SQ, opacity: ease(f, L(1, 0.1), 8), transform: `translateX(${tx}px) rotate(${rot}deg)` }}>
          {[4, 5, 6].map((n, r) =>
            Array.from({ length: n }, (_, c) => (
              <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * SQ, top: r * SQ, width: SQ - gap, height: SQ - gap, borderRadius: 8, background: EVEN }} />
            )),
          )}
        </div>
      )}
      {/* rectangle outline */}
      {outline > 0 && (
        <div style={{ position: 'absolute', left: X0 - 6, top: Y0 - 6, width: 10 * SQ + 8, height: 3 * SQ + 8, border: `8px solid ${C.ink}`, borderRadius: 14, opacity: outline, boxSizing: 'border-box' }} />
      )}
      <Fade start={L(2, 0.3)} style={{ left: 50, top: Y0 + 54, fontSize: 44, fontWeight: 900, width: 200, textAlign: 'center', whiteSpace: 'normal' }}>3 rows</Fade>
      <Fade start={L(2, 0.5)} style={{ left: X0, top: Y0 - 80, width: 10 * SQ, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>10</Fade>
      {/* row sums */}
      {[ '4 + 6', '5 + 5', '6 + 4' ].map((t, r) => (
        <Eq key={r} x={X0 + 10 * SQ + 30} y={Y0 + r * SQ - 4} tex={t} size={42} start={L(3, 0.1 + 0.08 * r)} color={C.muted} />
      ))}
      <Eq x={1100} y={Y0 - 30} tex="10 = 4 + 6" size={72} start={L(3, 0.0)} />
      <Note x={1100} y={Y0 + 70} start={L(3, 0.1)} size={40}>first + last</Note>
      <Eq x={X0} y={Y0 + 3 * SQ + 90} tex="2 \times 15 = 3 \times 10 = 30" size={72} start={L(3, 0.45)} />
    </>
  );
};

// ---- sol1-parity ----
const Parity: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const RX = 1330;
  const RY = 150;
  const SQ = 50;
  return (
    <>
      <MiniRect x={RX} y={RY} sq={SQ} start={-20} />
      <Eq x={80} y={120} tex="2n = \text{rows} \times \text{length}" size={56} start={L(0, 0.35)} />
      <Eq x={80} y={215} tex="\text{length} = \text{first} + \text{last}" size={52} start={L(1, 0.1)} />
      <Eq x={80} y={300} tex="\phantom{\text{length}} = 2 \times \text{first} + (\text{rows} - 1)" size={52} start={L(1, 0.4)} />
      <Eq x={80} y={385} tex="10 = 2 \times 4 + (3 - 1)" size={48} start={L(1, 0.7)} color={C.muted} />
      <Eq x={80} y={470} tex="\text{rows} + \text{length} = 2 \times \text{first} + 2 \times \text{rows} - 1" size={50} start={L(2, 0.1)} />
      <Badge x={80} y={560} start={L(2, 0.55)} color={ODD} size={52}>even − 1 = odd</Badge>
      <Eq x={640} y={555} tex="3 + 10 = 13" size={56} start={L(2, 0.8)} color={C.muted} />
      {/* line 3: chips on the sides */}
      <Fade start={L(3, 0.15)} style={{ left: RX - 260, top: RY + 30 }}>
        <div style={{ background: ODD, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900 }}>3 · odd</div>
      </Fade>
      <Fade start={L(3, 0.3)} style={{ left: RX + 150, top: RY + 3 * SQ + 14 }}>
        <div style={{ background: EVEN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900 }}>10 · even</div>
      </Fade>
      <Fade start={L(3, 0.55)} style={{ left: 80, top: 662, fontSize: 52, fontWeight: 900 }}>
        One side odd, one side even.
      </Fade>
      {/* line 4: why the rows are the short side */}
      <Eq x={80} y={758} tex="\text{length} = \text{rows} + (2 \times \text{first} - 1) > \text{rows}" size={50} start={L(4, 0.1)} />
      <Eq x={1170} y={762} tex="10 = 3 + 7" size={48} start={L(4, 0.45)} color={C.muted} />
      <Fade start={L(4, 0.7)} style={{ left: 900, top: 662, fontSize: 52, fontWeight: 900 }}>
        → <span style={{ color: ODD }}>rows</span> = the short side
      </Fade>
    </>
  );
};

// ---- sol1-pairs ----
const PairRow: React.FC<{ y: number; a: number; b: number; x?: number; aStart: number }> = ({ y, a, b, x = 100, aStart }) => {
  const aOdd = a % 2 === 1;
  return (
    <Fade start={aStart} style={{ left: x, top: y, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14 }}>
      <span style={{ color: aOdd ? ODD : EVEN }}>{a}</span>
      <span style={{ color: C.muted }}>×</span>
      <span style={{ color: aOdd ? EVEN : ODD }}>{b}</span>
    </Fade>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const pairs30: [number, number, string][] = [
    [1, 30, '15'],
    [2, 15, '7 + 8'],
    [3, 10, '4 + 5 + 6'],
    [5, 6, '1 + 2 + 3 + 4 + 5'],
  ];
  const Y = [200, 285, 370, 455];
  const odd30 = [1, 15, 3, 5];
  const runsOut = L(4, 0.0);
  return (
    <>
      <Eq x={100} y={110} tex="2n = 30" size={50} start={L(0, 0.05)} />
      {pairs30.map(([a, b], i) => (
        <PairRow key={i} y={Y[i]} a={a} b={b} aStart={L(0, 0.2 + 0.17 * i)} />
      ))}
      {/* [1]: check + arrow to the run */}
      {pairs30.map(([, , run], i) => (
        <Group key={i} start={L(1, 0.05 + 0.2 * i)} out={runsOut}>
          <Mk x={350} y={Y[i] + 4} ok start={L(1, 0.05 + 0.2 * i)} size={56} />
          <Note x={425} y={Y[i] + 2} start={L(1, 0.1 + 0.2 * i)} color={C.muted} size={52}>→</Note>
          <div style={{ position: 'absolute', left: 500, top: Y[i] - 2, background: C.card, borderLeft: `8px solid ${ODD}`, borderRadius: 16, padding: '2px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <Tex tex={run} size={46} />
          </div>
        </Group>
      ))}
      <Badge x={100} y={540} start={L(1, 0.85)} color={ODD} size={50}>4 runs</Badge>

      {/* [2]/[3]: n = 16 */}
      <Eq x={1040} y={110} tex="2n = 32" size={50} start={L(2, 0.05)} />
      {([[1, 32], [2, 16], [4, 8]] as [number, number][]).map(([a, b], i) => (
        <PairRow key={i} y={Y[i]} a={a} b={b} x={1040} aStart={L(2, 0.2 + 0.25 * i)} />
      ))}
      <Mk x={1290} y={Y[0] + 4} ok start={L(3, 0.1)} size={56} />
      <Note x={1370} y={Y[0] + 4} start={L(3, 0.18)} color={ODD} size={46}>→ 16</Note>
      <Mk x={1290} y={Y[1] + 4} ok={false} start={L(3, 0.3)} size={56} />
      <Mk x={1290} y={Y[2] + 4} ok={false} start={L(3, 0.4)} size={56} />
      <Note x={1370} y={Y[1] + 4} start={L(3, 0.35)} color={RED} size={42}>even × even</Note>
      <Note x={1370} y={Y[2] + 4} start={L(3, 0.45)} color={RED} size={42}>even × even</Note>
      <Badge x={1040} y={460} start={L(3, 0.7)} color={EVEN} size={50}>1 run</Badge>

      {/* [4]: odd sides become odd divisors */}
      {pairs30.map((_, i) => (
        <Group key={i} start={L(4, 0.05 + 0.1 * i)}>
          <Fade start={L(4, 0.05 + 0.1 * i)} style={{ left: 520, top: Y[i] - 2 }}>
            <div style={{ background: ODD, color: '#fff', borderRadius: 16, padding: '2px 22px', fontSize: 50, fontWeight: 900 }}>{odd30[i]}</div>
          </Fade>
        </Group>
      ))}
      <Note x={640} y={Y[1] - 4} start={L(4, 0.2)} color={ODD} size={40} out={L(5, 0.9)}>← the odd sides</Note>
      <Fade start={L(4, 0.55)} style={{ left: 100, top: 612, display: 'flex', alignItems: 'center', gap: 18 }}>
        <span style={{ fontSize: 44, fontWeight: 800 }}>odd divisors of 15:</span>
        {[1, 3, 5, 15].map((d) => (
          <div key={d} style={{ background: ODD, color: '#fff', borderRadius: 16, padding: '2px 22px', fontSize: 50, fontWeight: 900 }}>{d}</div>
        ))}
        <Fade start={L(5, 0.6)} style={{ position: 'relative', fontSize: 56, fontWeight: 900, color: ODD }}>→ 4</Fade>
      </Fade>
      {/* [5]: the rule */}
      <RuleCard x={140} y={705} w={1640} start={L(5, 0.12)}>
        ways = number of <span style={{ color: ODD }}>odd</span> divisors of <Tex tex="n" size={70} />
      </RuleCard>
    </>
  );
};

// ---- sol1-shape ----
const Machine: React.FC<{ x: number; y: number; n: number; start: number; color?: string }> = ({ x, y, n, start, color = ODD }) => (
  <Fade start={start} style={{ left: x, top: y }}>
    <div style={{ width: 200, height: 120, background: C.card, border: `6px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{n}</div>
  </Fade>
);

const Shape: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const divChips = (ds: number[], start: number, kind: ChipKind = 'ok') =>
    ds.map((d, i) => (
      <Chip key={d} start={start + i * 6} kind={kind} size={46}>{d}</Chip>
    ));
  return (
    <>
      <Badge x={100} y={120} start={L(0, 0.1)} color={ODD} size={52}>need: exactly 4 odd divisors</Badge>
      {/* machine */}
      <Machine x={140} y={250} n={60} start={L(1, 0.05)} color={GREY} />
      <Note x={360} y={266} start={L(1, 0.3)} size={44} color={EVEN}>÷ 2 →</Note>
      <Machine x={560} y={250} n={30} start={L(1, 0.35)} color={GREY} />
      <Note x={780} y={266} start={L(1, 0.5)} size={44} color={EVEN}>÷ 2 →</Note>
      <Machine x={980} y={250} n={15} start={L(1, 0.6)} color={ODD} />
      <Note x={1220} y={268} start={L(1, 0.75)} size={48} color={ODD}>odd part = 15</Note>
      {/* p x q */}
      <Fade start={L(2, 0.1)} style={{ left: 100, top: 430, width: 780, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'normal' }}>
        <Tex tex="p \times q" size={64} />
        <span style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginLeft: 18 }}>two different odd primes</span>
      </Fade>
      <Eq x={120} y={560} tex="15 = 3 \times 5" size={54} start={L(2, 0.5)} />
      <ChipRow x={560} y={560} w={420} gap={10}>{divChips([1, 3, 5, 15], L(2, 0.65))}</ChipRow>
      {/* p^3 */}
      <Fade start={L(3, 0.1)} style={{ left: 1000, top: 430, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '10px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'normal' }}>
        <Tex tex="p^3" size={64} />
        <span style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginLeft: 18 }}>an odd prime cubed</span>
      </Fade>
      <Eq x={1020} y={560} tex="27 = 3^3" size={54} start={L(3, 0.45)} />
      <ChipRow x={1400} y={560} w={420} gap={10}>{divChips([1, 3, 9, 27], L(3, 0.6))}</ChipRow>
      {/* red card */}
      <Fade start={L(4, 0.1)} style={{ left: 100, top: 680, width: 1720, boxSizing: 'border-box', background: RED_SOFT, border: `6px solid ${RED}`, borderRadius: 26, padding: '8px 30px', display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex="3 \times 3 \times 5 = 45" size={56} />
        {[1, 3, 5, 9, 15, 45].map((d) => (
          <div key={d} style={{ background: RED, color: '#fff', borderRadius: 16, padding: '2px 18px', fontSize: 46, fontWeight: 800 }}>{d}</div>
        ))}
        <span style={{ fontSize: 50, fontWeight: 900, color: RED }}>= 6 ✗</span>
      </Fade>
    </>
  );
};

// ---- sol1-count ----
const PQ = [15, 21, 33, 35, 39, 51, 55, 57, 65, 69, 77, 85, 87, 91, 93, 95];
const DOUBLE = [30, 42, 54, 66, 70, 78];
const QUAD = [60, 84];

const Board: React.FC<{ x: number; y: number; cell: number; fills: (n: number) => { color: string; at: number } | null; out?: number }> = ({ x, y, cell, fills }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 100 }, (_, k) => {
        const n = k + 1;
        const fl = fills(n);
        const p = fl ? ease(f, fl.at, 10) : 0;
        const bump = fl ? 1 + 0.18 * Math.sin(Math.min(1, Math.max(0, (f - fl.at) / 14)) * Math.PI) : 1;
        return (
          <div
            key={n}
            style={{
              position: 'absolute', left: x + (k % 10) * cell, top: y + Math.floor(k / 10) * cell, width: cell - 4, height: cell - 4, boxSizing: 'border-box',
              borderRadius: 10, background: fl && p > 0 ? interpolateColors(p, [0, 1], [C.card, fl.color]) : C.card, color: fl && p > 0.5 ? '#fff' : '#b5bac7',
              border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell * 0.45, fontWeight: 800, transform: `scale(${bump})`, zIndex: bump > 1.02 ? 2 : 0,
            }}
          >
            {n}
          </div>
        );
      })}
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const CELL = 64;
  const BX = 110;
  const BY = 170;
  const pqAt = (n: number) => L(0, 0.04 + 0.62 * (PQ.indexOf(n) / PQ.length));
  const fills = (n: number) => {
    if (PQ.includes(n)) return { color: ODD, at: pqAt(n) };
    if (n === 27) return { color: ODD, at: L(0, 0.72) };
    if (DOUBLE.includes(n)) return { color: EVEN, at: L(1, 0.08 + 0.7 * (DOUBLE.indexOf(n) / DOUBLE.length)) };
    if (QUAD.includes(n)) return { color: GOLD, at: L(2, 0.08 + 0.2 * QUAD.indexOf(n)) };
    return null;
  };
  const ghost = ease(f, L(2, 0.55), 12);
  const fall = ease(f, L(2, 0.7), 24);
  const ans = L(3, 0.85);
  return (
    <>
      <Board x={BX} y={BY} cell={CELL} fills={fills} />
      <Fade start={L(0, 0.74)} style={{ left: BX + 7 * CELL - 40, top: BY + 2 * CELL - 14, fontSize: 24, fontWeight: 900, color: '#fff', background: '#078a5b', borderRadius: 8, padding: '0 6px', zIndex: 5 }}>
        p³
      </Fade>
      {/* legend */}
      <Fade start={L(0, 0.05)} style={{ left: 860, top: 170, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: ODD, display: 'inline-block' }} /> odd: <Tex tex="p \times q" size={44} /> or <Tex tex="p^3" size={44} />
      </Fade>
      <Fade start={L(1, 0.05)} style={{ left: 860, top: 240, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: EVEN, display: 'inline-block' }} /> doubled
      </Fade>
      <Fade start={L(2, 0.05)} style={{ left: 860, top: 310, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 800 }}>
        <span style={{ width: 40, height: 40, borderRadius: 10, background: GOLD, display: 'inline-block' }} /> doubled again
      </Fade>
      {/* terms, built one by one: no running total */}
      <div style={{ position: 'absolute', left: 860, top: 420, display: 'flex', alignItems: 'center', gap: 24, fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <Fade start={L(0, 0.88)} style={{ position: 'relative', color: ODD }}>17</Fade>
        <Fade start={L(1, 0.9)} style={{ position: 'relative', color: EVEN }}>+ 6</Fade>
        <Fade start={L(2, 0.5)} style={{ position: 'relative', color: GOLD }}>+ 2</Fade>
        <Fade start={L(3, 0.45)} style={{ position: 'relative', color: OK }}>= 25</Fade>
      </div>
      {/* 15 x 8 = 120 falls off */}
      {ghost > 0 && (
        <div style={{ position: 'absolute', left: 900, top: 590 + fall * 30, opacity: ghost * (1 - 0.5 * fall), transform: `rotate(${fall * 6}deg)`, border: `6px dashed ${RED}`, borderRadius: 24, padding: '4px 28px', background: RED_SOFT }}>
          <Tex tex="15 \times 8 = 120" size={60} color={RED} />
        </div>
      )}
      <Mk x={1440} y={604} ok={false} start={L(2, 0.8)} size={64} />
      <Note x={1520} y={606} start={L(2, 0.85)} size={42} color={RED}>over 100</Note>
      <ChoiceRow x={860} y={760} start={() => -30} hl={3} hlAt={ans} size={44} />
      <Chime start={L(3, 1.0) - 6} />
      <Confetti x={1420} y={520} start={ans} seed={7} />
    </>
  );
};

// ---- sol2-middle ----
const Tile: React.FC<{ x: number; y: number; w: number; label: string | number; color?: string; start: number; fade?: number; ring?: number; size?: number; labelSwapAt?: number; label2?: string | number; bg2?: string }> = ({
  x, y, w, label, color = ODD, start, fade = 1, ring = 0, size = 64, labelSwapAt, label2, bg2,
}) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const swap = labelSwapAt === undefined ? 0 : ease(f, labelSwapAt, 10);
  const bg = bg2 ? interpolateColors(swap, [0, 1], [color, bg2]) : color;
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: w, boxSizing: 'border-box', borderRadius: 18, background: bg, opacity: p * fade, transform: `scale(${0.8 + 0.2 * p})`, color: '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: ring > 0 ? `${6 * ring}px solid ${GOLD}` : 'none', boxShadow: ring > 0 ? '0 0 0 8px rgba(242,169,0,0.3)' : 'none' }}>
      {swap > 0.5 && label2 !== undefined ? label2 : label}
    </div>
  );
};

const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  // three-tile part (lines 0-1)
  const A = 130;
  const AX = 300;
  const AY = 400;
  const out1 = L(2, 0.0);
  const toFives = ease(f, L(1, 0.2), 8);
  const spread = ease(f, L(1, 0.65), 16);
  const label = (i: number) => {
    const real = [4, 5, 6][i];
    if (toFives < 0.5) return real; // 4 5 6
    if (spread < 0.5) return 5; // 5 5 5
    return real; // back to 4 5 6 after the unit step
  };
  // fifteen tiles
  const T = 100;
  const gapT = 14;
  const x0 = (1920 - (15 * T + 14 * gapT)) / 2 + 20;
  const TY = 430;
  const vals = Array.from({ length: 15 }, (_, i) => i - 6);
  const relabel = L(2, 0.5);
  const cancelAt = (i: number) => L(3, 0.25 + 0.12 * (i < 6 ? i : 0));
  const cx = (i: number) => x0 + i * (T + gapT) + T / 2;
  const tileFade = (i: number) => {
    if (i === 6) return 1 - 0.8 * ease(f, L(3, 0.7), 12);
    if (i < 6) return 1 - 0.8 * ease(f, cancelAt(i) + 30, 12);
    if (i <= 12) return 1 - 0.8 * ease(f, cancelAt(12 - i) + 30, 12);
    return 1;
  };
  return (
    <>
      <Group out={out1}>
        <Eq x={160} y={150} tex="4 + 5 + 6 = 3 \times 5" size={84} start={L(0, 0.1)} />
        {[0, 1, 2].map((i) => (
          <Tile key={i} x={AX + i * (A + 24)} y={AY} w={A} label={label(i)} start={L(0, 0.35 + 0.1 * i)} ring={i === 1 ? ease(f, L(0, 0.6), 10) : 0} />
        ))}
        <Fade start={L(0, 0.65)} style={{ left: AX + (A + 24) - 20, top: AY + A + 18, fontSize: 44, fontWeight: 900, color: GOLD, width: 170, textAlign: 'center' }}>middle</Fade>
        <Note x={AX + 3 * (A + 24) + 40} y={AY + 24} start={L(1, 0.1)} size={52} color={C.ink}>3 fives</Note>
        {spread > 0 && spread < 1 && (
          <div style={{ position: 'absolute', left: AX + A / 2 - 30 + (A + 24) * 2 * spread, top: AY - 100 - 50 * Math.sin(spread * Math.PI), fontSize: 56, fontWeight: 900, color: EVEN }}>−1 → +1</div>
        )}
        <Fade start={L(1, 0.8)} style={{ left: AX, top: AY + A + 90, fontSize: 50, fontWeight: 800 }}>
          <span style={{ color: ODD }}>4 + 5 + 6</span> = 15, the same sum
        </Fade>
      </Group>
      {/* fifteen ones */}
      <Group start={L(2, 0.0)}>
        <Eq x={x0} y={150} tex="15 = 15 \times 1" size={64} start={L(2, 0.0)} />
        {vals.map((v, i) => (
          <Tile
            key={i}
            x={x0 + i * (T + gapT)}
            y={TY}
            w={T}
            label={1}
            label2={v}
            color={ODD}
            bg2={v < 0 ? EVEN : v === 0 ? GREY : ODD}
            labelSwapAt={relabel + i * 2}
            start={L(2, 0.05 + 0.025 * i)}
            size={v < 0 ? 52 : 56}
            ring={i === 7 ? ease(f, relabel + 40, 10) : 0}
            fade={tileFade(i)}
          />
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {/* arcs pairing -k with k */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = cx(i);
            const b = cx(12 - i);
            const p = ease(f, cancelAt(i), 18);
            const h = 40 + (5 - i) * 0 + (5 - i) * 26;
            return <path key={i} d={`M ${a} ${TY - 8} C ${a} ${TY - 8 - h * 1.3} ${b} ${TY - 8 - h * 1.3} ${b} ${TY - 8}`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.8 * (1 - ease(f, cancelAt(i) + 30, 12))} />;
          })}
          <path d={`M ${x0} ${TY + T + 34} L ${x0 + 15 * T + 14 * gapT} ${TY + T + 34}`} stroke={C.line} strokeWidth={6} opacity={ease(f, relabel + 20, 10)} />
        </svg>
        <Fade start={relabel + 50} style={{ left: cx(7) - 130, top: TY + T + 50, width: 260, textAlign: 'center', fontSize: 40, fontWeight: 900, color: GOLD }}>middle: 1</Fade>
        <Eq x={x0 + 560} y={635} tex="7 + 8 = 15" size={96} start={L(3, 0.65)} color={ODD} />
        <Note x={x0} y={755} start={L(4, 0.05)} size={52} color={C.ink}>
          each odd divisor → one run
        </Note>
        <Note x={x0 + 700} y={755} start={L(4, 0.25)} size={52} color={ODD}>
          (divisor 15 → 7 + 8)
        </Note>
      </Group>
    </>
  );
};

// ---- sol2-tally ----
const Tally: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const COLX = [330, 610, 890];
  const CW = 240;
  const ROWY = [196, 272, 348, 424, 500, 576];
  const cell = (x: number, y: number, v: number, ok: boolean, start: number) => (
    <Fade key={`${y}-${x}`} start={start} style={{ left: x, top: y }}>
      <div style={{ position: 'relative', width: CW, height: 66, borderRadius: 14, background: ok ? ODD : '#eceef4', color: ok ? '#fff' : GREY, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {v}
        {!ok && <div style={{ position: 'absolute', left: 14, right: 14, top: 29, height: 7, background: RED, borderRadius: 4, transform: 'rotate(-6deg)' }} />}
      </div>
    </Fade>
  );
  const rows: { m: number; at: number }[] = [
    { m: 15, at: L(0, 0.05) },
    { m: 21, at: L(1, 0.05) },
    { m: 27, at: L(2, 0.05) },
    { m: 33, at: L(2, 0.2) },
    { m: 35, at: L(2, 0.35) },
    { m: 39, at: L(2, 0.5) },
  ];
  void f;
  const terms = [
    { t: '3', at: L(0, 0.8), c: ODD },
    { t: '+ 3', at: L(1, 0.8), c: ODD },
    { t: '+ 8', at: L(2, 0.8), c: ODD },
    { t: '+ 11', at: L(3, 0.8), c: ODD },
  ];
  return (
    <>
      <Fade start={L(0, 0.0)} style={{ left: 100, top: 118, fontSize: 48, fontWeight: 800, color: C.muted }}>odd part</Fade>
      {['× 1', '× 2', '× 4'].map((h, i) => (
        <Fade key={h} start={L(0, 0.0)} style={{ left: COLX[i], top: 118, width: CW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted }}>{h}</Fade>
      ))}
      {rows.map(({ m, at: a }, r) => (
        <div key={m}>
          <Fade start={a} style={{ left: 110, top: ROWY[r] + 2, fontSize: 52, fontWeight: 900 }}>{m}</Fade>
          {[1, 2, 4].map((k, c) => cell(COLX[c], ROWY[r], m * k, m * k <= 100, a + 6 + c * 6))}
        </div>
      ))}
      <Fade start={L(0, 0.6)} style={{ left: 1170, top: ROWY[0] + 6, fontSize: 48, fontWeight: 900, color: ODD }}>3 numbers</Fade>
      <Fade start={L(1, 0.6)} style={{ left: 1170, top: ROWY[1] + 6, fontSize: 48, fontWeight: 900, color: ODD }}>3 numbers</Fade>
      <Fade start={L(2, 0.7)} style={{ left: 1170, top: ROWY[3] + 4, fontSize: 48, fontWeight: 900, color: ODD }}>2 each → 8</Fade>
      {/* eleven others */}
      <Fade start={L(3, 0.05)} style={{ left: 110, top: 662, fontSize: 48, fontWeight: 800, color: C.muted }}>odd parts 51 to 95 (a double is over 100):</Fade>
      <ChipRow x={110} y={738} w={1080} gap={10}>
        {[51, 55, 57, 65, 69, 77, 85, 87, 91, 93, 95].map((v, i) => (
          <Chip key={v} start={L(3, 0.12 + 0.05 * i)} kind="ok" size={48} style={{ padding: '2px 12px' }}>{v}</Chip>
        ))}
      </ChipRow>
      <Fade start={L(3, 0.7)} style={{ left: 1210, top: 736, fontSize: 56, fontWeight: 900, color: ODD }}>→ 11</Fade>
      {/* the terms, built one by one */}
      <div style={{ position: 'absolute', left: 1520, top: 190, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 80, fontWeight: 900 }}>
        {terms.map((t, i) => (
          <Fade key={i} start={t.at} style={{ position: 'relative', color: t.c }}>{t.t}</Fade>
        ))}
        <Fade start={L(4, 0.2)} style={{ position: 'relative', color: OK, borderTop: `6px solid ${C.ink}`, paddingTop: 4 }}>= 25</Fade>
      </div>
    </>
  );
};

// ---- traps ----
const BOARD25 = [15, 21, 27, 30, 33, 35, 39, 42, 51, 54, 55, 57, 60, 65, 66, 69, 70, 77, 78, 84, 85, 87, 91, 93, 95];
const EVEN8 = [30, 42, 54, 60, 66, 70, 78, 84];
const TrapCard: React.FC<{ y: number; start: number; head: string; tex: string; note?: string; color?: string }> = ({ y, start, head, tex, note, color = RED }) => (
  <Fade start={start} style={{ left: 70, top: y, width: 910, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 24, padding: '10px 22px', display: 'flex', alignItems: 'center', gap: 18, boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
    <div style={{ background: color, color: '#fff', borderRadius: 14, padding: '2px 18px', fontSize: 46, fontWeight: 900 }}>{head}</div>
    <Tex tex={tex} size={52} />
    {note && <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{note}</span>}
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const BX = 1010;
  const BY = 130;
  const CW = 160;
  const CH = 82;
  // window of frames where a set of cells flashes red
  const flash = (a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 10));
  const flashA = flash(L(0, 0.35), L(1, 0.0));
  const flashC = flash(L(1, 0.3), L(2, 0.0));
  const flashB = flash(L(2, 0.3), L(3, 0.0));
  const ghosts = [45, 63, 75, 99];
  const gAt = (i: number) => L(3, 0.35 + 0.12 * i);
  const crossAt = (i: number) => L(4, 0.1 + 0.12 * i);
  return (
    <>
      <TrapCard y={130} start={L(0, 0.05)} head="A · 17" tex="\text{odd numbers only}" />
      <TrapCard y={265} start={L(1, 0.05)} head="C · 23" tex="25 - 2" note="27, 54 left out" />
      <TrapCard y={400} start={L(2, 0.05)} head="B · 21" tex="25 - 4" note="27, 54, 60, 84 left out" />
      <TrapCard y={535} start={L(3, 0.05)} head="E · 29" tex="25 + 4" note="45, 63, 75, 99 added" />
      {/* board of the 25 numbers */}
      <Group start={L(0, 0.0)}>
        {BOARD25.map((n, k) => {
          const isEven = EVEN8.includes(n);
          const lost = [27, 54, 60, 84].includes(n);
          const fl = (isEven ? flashA : 0) * (n === 54 || n === 60 || n === 84 || true ? 1 : 0);
          const flC = n === 27 || n === 54 ? flashC : 0;
          const flB = lost ? flashB : 0;
          const hot = Math.max(fl, flC, flB);
          return (
            <div key={n} style={{ position: 'absolute', left: BX + (k % 5) * CW, top: BY + Math.floor(k / 5) * CH, width: CW - 12, height: CH - 10, boxSizing: 'border-box', borderRadius: 14, background: interpolateColors(hot, [0, 1], [C.card, RED]), color: hot > 0.5 ? '#fff' : C.ink, border: `3px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 800, transform: `scale(${1 + 0.1 * hot})` }}>
              {n}
            </div>
          );
        })}
        {ghosts.map((n, i) => {
          const p = ease(f, gAt(i), 10);
          return p > 0 ? (
            <div key={n} style={{ position: 'absolute', left: BX + i * CW, top: BY + 5 * CH + 14, width: CW - 12, height: CH - 10, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${RED}`, background: RED_SOFT, color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
              {n}
            </div>
          ) : null;
        })}
        {ghosts.map((n, i) => (
          <Mk key={n} x={BX + i * CW + CW - 66} y={BY + 5 * CH + 4} ok={false} start={crossAt(i)} size={44} />
        ))}
      </Group>
      <Fade start={L(0, 0.55)} style={{ left: 80, top: 690, fontSize: 40, fontWeight: 800, color: C.muted }} out={L(1, 0.0)}>
        <Tex tex="30 \to 15" size={44} /> : its odd part 15 still has 4 divisors
      </Fade>
      <Fade start={L(4, 0.15)} style={{ left: 80, top: 690, display: 'flex', alignItems: 'center', gap: 18 }}>
        <Tex tex="45:" size={50} />
        {[1, 3, 5, 9, 15, 45].map((d) => (
          <div key={d} style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 16px', fontSize: 42, fontWeight: 800 }}>{d}</div>
        ))}
      </Fade>
      <Badge x={80} y={770} start={L(4, 0.5)} color={RED} size={44}>6 odd divisors → 6 ways</Badge>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return <QCard x={100} y={250} w={1720} size={64} at1={L(0, 0.05)} at2={L(0, 0.05)} at3={L(0, 0.05)} body="variant" />;
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={190} w={1150} size={46} at1={-30} at2={-30} at3={-30} body="variant" />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const groups: { base: number; mult: number[]; color: string; tex: string }[] = [
    { base: 9, mult: [1, 2, 4, 8], color: ODD, tex: '3^2' },
    { base: 25, mult: [1, 2, 4], color: EVEN, tex: '5^2' },
    { base: 49, mult: [1, 2], color: GOLD, tex: '7^2' },
  ];
  const Y = [420, 520, 620];
  const ans = L(3, 0.78);
  return (
    <>
      <Badge x={100} y={130} start={L(0, 0.1)} color={ODD} size={50}>3 ways = 3 odd divisors</Badge>
      <Eq x={100} y={235} tex="\text{odd part} = p^2" size={64} start={L(0, 0.55)} />
      <Eq x={800} y={240} tex="9 = 3^2:\ 1, 3, 9" size={56} start={L(0, 0.8)} color={C.muted} />
      {groups.map((g, i) => (
        <div key={g.base}>
          <Fade start={L(1, 0.1 + 0.25 * i)} style={{ left: 100, top: Y[i] + 4 }}>
            <Tex tex={g.tex} size={52} color={g.color} />
          </Fade>
          <Fade start={L(1, 0.12 + 0.25 * i)} style={{ left: 250, top: Y[i] }}>
            <div style={{ background: g.color, color: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 56, fontWeight: 900 }}>{g.base}</div>
          </Fade>
          {g.mult.slice(1).map((m, j) => (
            <Fade key={m} start={L(2, 0.04 + 0.34 * i + 0.1 * j)} style={{ left: 420 + j * 220, top: Y[i] }}>
              <div style={{ background: g.color === ODD ? ODD_SOFT : g.color === EVEN ? EVEN_SOFT : 'rgba(242,169,0,0.16)', border: `5px solid ${g.color}`, borderRadius: 18, padding: '0 26px', fontSize: 56, fontWeight: 900 }}>{g.base * m}</div>
            </Fade>
          ))}
        </div>
      ))}
      <Eq x={1060} y={455} tex="4 + 3 + 2 =" size={84} start={L(3, 0.15)} />
      <Fade start={ans} style={{ left: 1730, top: 443, fontSize: 112, fontWeight: 900, color: OK }}>9</Fade>
      <Chime start={L(3, 1.0) - 6} />
      <Confetti x={1760} y={500} start={ans} seed={11} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <RuleCard x={160} y={170} w={1600} start={L(0, 0.15)}>
        <div style={{ fontSize: 44, color: C.muted }}>
          ways to write <Tex tex="n" size={50} /> as a sum of consecutive positive whole numbers
        </div>
        <div style={{ marginTop: 6 }}>
          = number of <span style={{ color: ODD }}>odd</span> divisors of <Tex tex="n" size={70} />
        </div>
      </RuleCard>
      <MiniRect x={620} y={540} sq={68} start={L(0, 0.5)} />
      <SignOff start={L(1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-stair': Stairs,
  'sol1-parity': Parity,
  'sol1-pairs': Pairs,
  'sol1-shape': Shape,
  'sol1-count': Count,
  'sol2-middle': Middle,
  'sol2-tally': Tally,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- YouTube thumbnail: 15 (4 + 5 + 6 staircase) or 16 (empty staircase)? No answer, no choices. ----------
const THUMB_SQ = 46;
const ThumbStair: React.FC<{ rows: number[]; color: string; dash?: boolean; q?: boolean }> = ({ rows, color, dash, q }) => (
  <div style={{ position: 'relative', width: 6 * THUMB_SQ, height: 3 * THUMB_SQ }}>
    {rows.map((n, r) =>
      Array.from({ length: n }, (_, c) => (
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * THUMB_SQ, top: r * THUMB_SQ, width: THUMB_SQ - 5, height: THUMB_SQ - 5, borderRadius: 8, boxSizing: 'border-box', background: dash ? 'rgba(123,97,255,0.06)' : color, border: dash ? `4px dashed ${color}` : 'none' }} />
      )),
    )}
    {q && <div style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: EVEN }}>?</div>}
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['15 or', <span style={{ color: RED }}>16?</span>]}>
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 44, marginLeft: -20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1, color: ODD }}>15</div>
        <ThumbStair rows={[4, 5, 6]} color={ODD} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
        <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1, color: EVEN }}>16</div>
        <ThumbStair rows={[4, 5, 6]} color={EVEN} dash q />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
void Pill;
