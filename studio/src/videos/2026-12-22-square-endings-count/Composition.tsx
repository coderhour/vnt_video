import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-square-endings-count';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const RED = C.red;
const VIO = C.violet;
const AMB = C.amber;
const GRN = C.primary;

const sq = (r: number) => (r * r) % 100;
const pad = (n: number) => String(n).padStart(2, '0');

// ---------- small helpers ----------
const show = (f: number, s: number, out?: number): React.CSSProperties => {
  const p = ease(f, s, 12);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return { opacity: p * o, transform: `translateY(${(1 - p) * 20}px)` };
};

const T: React.FC<{ x: number; y: number; tex: string; s: number; out?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, s, out, size = 72, color = C.ink, w = 1500 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.25, ...show(f, s, out) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lab: React.FC<{ x: number; y: number; s: number; out?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, s, out, size = 56, color = C.ink, w = 1000, weight = 800, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...show(f, s, out) }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Cross: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Badge: React.FC<{ x: number; y: number; s: number; ok?: boolean; size?: number; out?: number }> = ({ x, y, s, ok, size = 56, out }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${p})`, opacity: o }}>{ok ? <Tick size={size} /> : <Cross size={size} />}</div>;
};

const Chip: React.FC<{ x: number; y: number; w?: number; s: number; out?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 240, s, out, color = C.ink, bg = C.card, size = 56, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: bg, border: `5px solid ${color}`, borderRadius: 24, padding: '4px 0 6px', color: color === C.line ? C.ink : color, fontWeight: 900, fontSize: size, lineHeight: 1.15, opacity: p * o, transform: `scale(${0.8 + 0.2 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Fade: React.FC<{ s?: number; out?: number; children: React.ReactNode }> = ({ s = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ opacity: o, position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const TrapCard: React.FC<{ s: number; out?: number; title: string; children?: React.ReactNode }> = ({ s, out, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: 100, width: 1600, height: 700, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 10px 34px rgba(239,67,67,0.14)', opacity: o }}>
      <div style={{ position: 'absolute', left: 36, top: 24, background: RED, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 64, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

// ---------- the endings board ----------
type BM = { cells: number[]; kind: 'outline' | 'x' | 'ring'; color: string; s: number; out?: number };
const BX = 110, BY = 150, BC = 56; // board origin + cell size (main layout)

const Board: React.FC<{ x?: number; y?: number; cell?: number; lit?: Record<number, number>; marks?: BM[]; s?: number; out?: number; labels?: boolean; hdr?: boolean; foot?: boolean; litColor?: string }> = ({
  x = BX, y = BY, cell = BC, lit = {}, marks = [], s = -100, out, labels = true, hdr = true, foot = true, litColor = OK,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const pos = (n: number) => ({ left: x + (n % 10) * cell, top: y + Math.floor(n / 10) * cell });
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      {hdr &&
        range(10).map((i) => (
          <div key={i}>
            <div style={{ position: 'absolute', left: x + i * cell, top: y - 38, width: cell, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted }}>{i}</div>
            <div style={{ position: 'absolute', left: x - 36, top: y + i * cell + cell / 2 - 18, width: 30, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted }}>{i}</div>
          </div>
        ))}
      {range(100).map((n) => {
        const ls = lit[n];
        const p = ls === undefined ? 0 : ease(f, ls, 8);
        const on = p > 0.02;
        return (
          <div key={n} style={{ position: 'absolute', ...pos(n), width: cell, height: cell, boxSizing: 'border-box', padding: 2 }}>
            <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: Math.max(4, cell * 0.14), border: `2px solid ${on ? litColor : C.line}`, background: on ? litColor : C.card, color: on ? '#fff' : C.muted, opacity: on ? 1 : 0.9, fontSize: cell * 0.42, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, p)) : 1})` }}>
              {labels || on ? (labels ? pad(n) : on ? pad(n) : '') : ''}
            </div>
          </div>
        );
      })}
      {marks.map((m, mi) => {
        const p = ease(f, m.s, 10) * (m.out === undefined ? 1 : 1 - ease(f, m.out, 8));
        if (p <= 0) return null;
        return m.cells.map((n) => (
          <div key={`${mi}-${n}`} style={{ position: 'absolute', ...pos(n), width: cell, height: cell, opacity: p }}>
            {m.kind === 'x' ? (
              <svg width={cell} height={cell} viewBox="0 0 10 10" style={{ opacity: 0.55 }}>
                <path d="M2 2 L8 8 M8 2 L2 8" stroke={m.color} strokeWidth={0.9} strokeLinecap="round" />
              </svg>
            ) : (
              <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', border: `${m.kind === 'ring' ? 7 : 5}px solid ${m.color}`, borderRadius: Math.max(6, cell * 0.2), transform: m.kind === 'ring' ? 'scale(1.12)' : undefined, background: m.kind === 'outline' ? 'rgba(12,194,129,0.06)' : undefined }} />
            )}
          </div>
        ));
      })}
      {labels && hdr && foot && (
        <div style={{ position: 'absolute', left: x - 36, top: y + 10 * cell + 6, width: 10 * cell + 36, textAlign: 'center', fontSize: 30, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>row = tens digit · column = ones digit</div>
      )}
    </div>
  );
};

// ---------- calculator ----------
const Calc: React.FC<{ scale?: number; expr?: boolean; showS?: number; keys?: boolean }> = ({ scale = 1, expr = true, showS = 0, keys = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, showS, 10);
  const dead = (i: number) => (
    <div key={i} style={{ width: 84, height: 120, margin: '0 8px', borderRadius: 14, background: '#b9cdb5', opacity: 0.9 }} />
  );
  const live = (d: string, i: number) => (
    <div key={i} style={{ width: 100, height: 120, margin: '0 4px', fontSize: 150, lineHeight: '120px', fontWeight: 900, color: '#17352a', textAlign: 'center', transform: `scale(${0.6 + 0.4 * p})`, opacity: p }}>{d}</div>
  );
  return (
    <div style={{ width: 800, height: keys ? 560 : 360, transform: `scale(${scale})`, transformOrigin: 'top left', background: '#394150', borderRadius: 48, padding: 40, boxSizing: 'border-box', boxShadow: '0 20px 50px rgba(30,40,80,0.28)' }}>
      <div style={{ background: '#d6e8d0', borderRadius: 22, height: 250, padding: '16px 24px', boxSizing: 'border-box', boxShadow: 'inset 0 4px 14px rgba(0,0,0,0.25)', position: 'relative' }}>
        {expr && <div style={{ fontSize: 64, fontWeight: 900, color: '#4c6a55', lineHeight: 1, textAlign: 'left', whiteSpace: 'nowrap' }}>12² =</div>}
        <div style={{ position: 'absolute', left: 24, right: 24, bottom: 20, display: 'flex', justifyContent: 'flex-end' }}>
          {range(4).map(dead)}
          {live('4', 4)}
          {live('4', 5)}
        </div>
      </div>
      {keys && (
        <div style={{ display: 'flex', gap: 22, marginTop: 36 }}>
          {['1', '2', 'x²', '='].map((k, i) => (
            <div key={k} style={{ flex: 1, height: 130, borderRadius: 26, background: k === 'x²' ? VIO : k === '=' ? GRN : '#566074', color: '#fff', fontSize: 74, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 0 rgba(0,0,0,0.25)', transform: `translateY(${i === 3 ? 0 : 0}px)` }}>{k}</div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- number strips ----------
const SX = 210, SC = 30;
const stripX = (n: number) => SX + SC * n + SC / 2;
const Strip: React.FC<{ y: number; from: number; to: number; s: number; out?: number; labels?: 'above' | 'below'; marks?: Record<number, { color: string; s: number }>; dimFrom?: number; dimAt?: number; label?: (n: number) => boolean }> = ({
  y, from, to, s, out, labels = 'above', marks = {}, dimFrom, dimAt = 99999, label,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const dim = dimFrom === undefined ? 0 : ease(f, dimAt, 14);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      {range(to - from + 1).map((k) => {
        const n = from + k;
        const m = marks[n];
        const mp = m ? ease(f, m.s, 10) : 0;
        const isDim = dimFrom !== undefined && n >= dimFrom;
        const op = isDim ? 1 - 0.65 * dim : 1;
        const showLab = label ? label(n) : n % 10 === 0 || !!m;
        return (
          <div key={n}>
            <div style={{ position: 'absolute', left: SX + SC * (n - from) + 2, top: y, width: SC - 4, height: 44, borderRadius: 7, background: mp > 0 ? m.color : C.line, opacity: op }} />
            {showLab && (
              <div style={{ position: 'absolute', left: SX + SC * (n - from) - 30, top: labels === 'above' ? y - 62 : y + 50, width: SC + 60, textAlign: 'center', fontSize: 48, fontWeight: 900, color: mp > 0 ? m.color : C.muted, opacity: op }}>{n}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};
const sx = (n: number, from = 0) => SX + SC * (n - from) + SC / 2;

// ---------- question ----------
const CHOICES = ['20', '22', '25', '26', '50'];
const QText: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ fontSize: size }}>The last two digits of a perfect square form a number from 00 to 99. How many of these 100 endings are possible?</span>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; s: number; children?: React.ReactNode }> = ({ x, y, w, size, s, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '30px 40px', background: C.card, borderRadius: 28, fontSize: size, fontWeight: 800, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...show(f, s) }}>
      {children ?? <QText size={size} />}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; start?: (i: number) => number; gap?: number; hi?: (i: number) => { s: number; out?: number; color: string } | null }> = ({ x, y, w, size, start, gap = 26, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap }}>
      {CHOICES.map((c, i) => {
        const h = hi?.(i);
        const hp = h ? ease(f, h.s, 8) * (h.out === undefined ? 1 : 1 - ease(f, h.out, 8)) : 0;
        return (
          <div key={c} style={{ ...(start ? fadeUp(f, start(i), 10) : {}), background: hp > 0.5 && h ? (h.color === OK ? OK : C.card) : C.card, color: hp > 0.5 && h?.color === OK ? '#fff' : C.ink, border: `6px solid ${hp > 0 && h ? h.color : 'transparent'}`, borderRadius: 22, padding: '4px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: hp > 0.5 && h?.color === OK ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const move = ease(f, l(1, 0.02), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 560 - 440 * move, top: 150 + 20 * move, transform: `scale(${1 - 0.1 * move})`, transformOrigin: 'top left' }}>
        <Calc showS={l(0, 0.45)} />
      </div>
      <Board x={1100} y={180} cell={56} s={l(1, 0.05)} labels hdr foot={false} />
      <Lab x={1380} y={750} s={l(1, 0.3)} size={60} weight={900} color={VIO} w={760}>? of 100 endings</Lab>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <QCard x={150} y={110} w={1620} size={64} s={l(0, 0.05)} />
      <ChoiceRow x={160} y={560} w={1600} size={84} start={(i) => l(2, 0.1 + i * 0.17)} hi={(i) => ({ s: l(2, 0.1 + i * 0.17), out: i < 4 ? l(2, 0.1 + (i + 1) * 0.17) : undefined, color: VIO })} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <Board lit={{ 44: l(0, 0.55), 69: l(1, 0.6) }} marks={[{ cells: [44], kind: 'ring', color: AMB, s: l(0, 0.55), out: l(1, 0.1) }]} />
      <T x={1260} y={140} s={l(0, 0.1)} size={92} tex={'12^2 = 1\\textcolor{#0cc281}{44}'} w={1100} />
      <Lab x={1260} y={270} s={l(0, 0.55)} size={64} color={GRN} weight={900} w={900}>ending 44</Lab>
      <T x={1260} y={390} s={l(1, 0.1)} size={80} tex={'13^2 = 1\\textcolor{#0cc281}{69}'} w={1100} />
      <T x={1260} y={500} s={l(1, 0.3)} size={80} tex={'63^2 = 39\\textcolor{#0cc281}{69}'} w={1100} />
      <Lab x={1260} y={620} s={l(1, 0.55)} size={60} color={GRN} weight={900} w={1000}>many squares, one ending: 69</Lab>
      <Chip x={1260} y={730} w={760} s={l(1, 0.75)} color={VIO} size={56}>count different endings</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={980} size={54} s={0} />
    <ChoiceRow x={80} y={560} w={980} size={60} gap={14} />
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- sol1-cycle ----------
const Cycle: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const out4 = l(5, 0);
  return (
    <>
      <T x={480} y={130} s={l(0, 0.45)} size={84} tex={'13^2 = 1\\underline{\\textcolor{#0cc281}{69}}'} w={900} />
      <T x={1400} y={130} s={l(1, 0.4)} size={84} tex={'63^2 = 39\\underline{\\textcolor{#0cc281}{69}}'} w={900} />
      <Chip x={620} y={270} w={560} s={l(2, 0.5)} out={out4} color={VIO} size={56}>13 + 50 = 63</Chip>
      <Chip x={1240} y={270} w={420} s={l(2, 0.7)} out={out4} color={GRN} size={56}>same ending</Chip>
      <T x={330} y={410} s={l(3, 0.05)} out={out4} size={76} tex={'63^2 ='} w={500} />
      <T x={690} y={410} s={l(3, 0.2)} out={out4} size={76} tex={'13^2'} w={300} />
      <T x={900} y={410} s={l(3, 0.3)} out={out4} size={76} tex={'+'} w={100} />
      <T x={1130} y={410} s={l(3, 0.4)} out={out4} size={76} tex={'100 \\cdot 13'} w={400} />
      <T x={1380} y={410} s={l(3, 0.5)} out={out4} size={76} tex={'+'} w={100} />
      <T x={1560} y={410} s={l(3, 0.6)} out={out4} size={76} tex={'2500'} w={300} />
      <Chip x={690} y={530} w={200} s={l(3, 0.28)} out={out4} size={56}>169</Chip>
      <Chip x={1130} y={530} w={220} s={l(3, 0.55)} out={out4} size={56}>1300</Chip>
      <Chip x={1560} y={530} w={220} s={l(3, 0.7)} out={out4} size={56}>2500</Chip>
      <Chip x={1130} y={530} w={220} s={l(4, 0.1)} out={out4} color={GRN} bg="#e6f9f1" size={56}>1300</Chip>
      <Chip x={1560} y={530} w={220} s={l(4, 0.1)} out={out4} color={GRN} bg="#e6f9f1" size={56}>2500</Chip>
      <Lab x={1340} y={650} s={l(4, 0.3)} out={out4} size={56} color={GRN} weight={900} w={1100}>whole hundreds: last two digits 00</Lab>
      {/* strip folding */}
      <Strip y={470} from={0} to={49} s={l(5, 0.05)} labels="above" />
      <Strip y={650} from={50} to={99} s={l(5, 0.05)} labels="below" dimFrom={50} dimAt={l(5, 0.55)} label={(n) => n % 10 === 0} />
      <Fade s={l(5, 0.15)}>
        <svg width={1920} height={1080}>
          {[0, 5, 10, 15, 20].map((n, k) => (
            <g key={n} opacity={ease(useCurrentFrame(), l(5, 0.2 + k * 0.05), 8)}>
              <path d={`M ${sx(n)} 520 L ${sx(n)} 640`} stroke={VIO} strokeWidth={5} strokeLinecap="round" />
              <path d={`M ${sx(n) - 12} 626 L ${sx(n)} 646 L ${sx(n) + 12} 626 Z`} fill={VIO} />
            </g>
          ))}
        </svg>
      </Fade>
      <Lab x={1350} y={540} s={l(5, 0.3)} size={64} color={VIO} weight={900} w={900}>repeat every 50</Lab>
      <Lab x={960} y={760} s={l(5, 0.65)} size={60} color={GRN} weight={900} w={1200}>only roots 0 to 49 matter</Lab>
    </>
  );
};

// ---------- sol1-mirror ----------
const Arc: React.FC<{ a: number; b: number; y: number; s: number; color: string; out?: number; w?: number; hOver?: number; from?: number }> = ({ a, b, y, s, color, out, w = 8, hOver, from = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 18) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  const h = hOver ?? (b - a) * 5.5 + 40;
  const xa = sx(a, from), xb = sx(b, from);
  return <path d={`M ${xa} ${y - 6} C ${xa} ${y - h}, ${xb} ${y - h}, ${xb} ${y - 6}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={out === undefined ? 1 : 1 - ease(f, out, 8)} />;
};
const Mirror: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const SY = 700;
  const foldOut = l(3, 0);
  return (
    <>
      <T x={960} y={110} s={l(1, 0.1)} out={l(3, 0)} size={76} tex={'37^2 = 2500 - 100 \\cdot 13 + 13^2'} w={1400} />
      <T x={960} y={210} s={l(1, 0.5)} out={l(3, 0)} size={76} tex={'= 2500 - 1300 + 169 = 1369'} w={1400} />
      <T x={960} y={110} s={l(2, 0.05)} out={l(3, 0)} size={76} tex={'37^2 = \\textcolor{#0cc281}{2500 - 100 \\cdot 13} + 13^2'} w={1400} />
      <Chip x={1560} y={310} w={460} s={l(2, 0.5)} out={l(3, 0)} color={GRN} size={64}>1369 → 69</Chip>
      <Strip y={SY} from={0} to={49} s={l(0, 0.05)} labels="below" label={(n) => n % 10 === 0 || n === 13 || n === 37 || n === 25} marks={{ 13: { color: VIO, s: l(0, 0.3) }, 37: { color: VIO, s: l(0, 0.5) }, 25: { color: AMB, s: l(3, 0.3) } }} dimFrom={26} dimAt={l(3, 0.55)} />
      <Fade s={l(0, 0.1)}>
        <svg width={1920} height={1080}>
          <Arc a={13} b={37} y={SY} s={l(0, 0.55)} color={VIO} hOver={190} />
          <Arc a={24} b={26} y={SY} s={l(3, 0.1)} color={C.muted} out={undefined} w={5} hOver={50} />
          <Arc a={20} b={30} y={SY} s={l(3, 0.15)} color={C.muted} w={5} hOver={95} />
          <Arc a={1} b={49} y={SY} s={l(3, 0.2)} color={C.muted} w={5} hOver={260} />
          <path d={`M ${sx(25)} ${SY - 90} L ${sx(25)} ${SY + 56}`} stroke={AMB} strokeWidth={6} strokeDasharray="12 10" opacity={ease(useCurrentFrame(), l(3, 0.3), 10)} />
        </svg>
      </Fade>
      <Lab x={sx(25)} y={SY - 300} s={l(0, 0.8)} out={foldOut} size={64} color={VIO} weight={900} w={700}>13 + 37 = 50</Lab>
      <Lab x={1450} y={390} s={l(3, 0.35)} size={56} color={AMB} weight={900} w={620}>25 sits on the fold</Lab>
      <Lab x={560} y={390} s={l(3, 0.15)} size={56} color={C.muted} weight={900} w={620}>r pairs with 50 − r</Lab>
      <Lab x={960} y={250} s={l(3, 0.6)} size={60} color={GRN} weight={900} w={1200}>keep only 0 to 25</Lab>
    </>
  );
};

// ---------- sol1-list ----------
const CX0 = 690, CP = 118, CW = 108, CH = 112, CY0 = 140, CRP = 126;
const cardPos = (r: number) => ({ x: CX0 + (r % 10) * CP, y: CY0 + Math.floor(r / 10) * CRP });
const Card: React.FC<{ r: number; s: number; ring?: number; strike?: number; check?: number; showEnd?: boolean; x?: number; y?: number; w?: number; h?: number; ringColor?: string }> = ({ r, s, ring, strike, check, showEnd = true, x, y, w = CW, h = CH, ringColor = AMB }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  if (p <= 0) return null;
  const pp = x === undefined ? cardPos(r) : { x, y: y as number };
  const rp = ring === undefined ? 0 : ease(f, ring, 8);
  const sp = strike === undefined ? 0 : ease(f, strike, 8);
  const cp = check === undefined ? 0 : pop(f, check);
  return (
    <div style={{ position: 'absolute', left: pp.x, top: pp.y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `${rp > 0.1 ? 7 : 3}px solid ${rp > 0.1 ? ringColor : C.line}`, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{r}</div>
      <div style={{ fontSize: 52, fontWeight: 900, color: rp > 0.1 ? AMB : C.ink, lineHeight: 1.1, opacity: showEnd ? 1 : 0 }}>{pad(sq(r))}</div>
      {sp > 0 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: -3, top: -3, opacity: sp }}>
          <path d={`M 12 12 L ${w - 12} ${h - 12} M ${w - 12} 12 L 12 ${h - 12}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
      )}
      {cp > 0 && (
        <div style={{ position: 'absolute', right: -10, top: -12, transform: `scale(${cp})` }}>
          <Tick size={38} />
        </div>
      )}
    </div>
  );
};

const ListScene: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const cs = (r: number) => l(0, 0.06 + r * 0.033);
  // cells light as their first card fills
  const lit: Record<number, number> = {};
  range(26).forEach((r) => { if (lit[sq(r)] === undefined) lit[sq(r)] = cs(r) + 4; });
  const ring0 = [0, 10, 20], ring5 = [5, 15, 25];
  const strikes = [10, 20, 15, 25];
  const checked = range(26).filter((r) => ![0, 10, 20, 5, 15, 25].includes(r));
  return (
    <>
      <Board lit={lit} marks={[
        { cells: [0], kind: 'ring', color: AMB, s: l(1, 0.3), out: l(2, 0.0) },
        { cells: [25], kind: 'ring', color: AMB, s: l(2, 0.3), out: l(3, 0.0) },
      ]} />
      {range(26).map((r) => (
        <Card key={r} r={r} s={cs(r)}
          ring={ring0.includes(r) ? l(1, 0.15 + ring0.indexOf(r) * 0.12) : ring5.includes(r) ? l(2, 0.15 + ring5.indexOf(r) * 0.12) : undefined}
          strike={strikes.includes(r) ? l(4, 0.25 + strikes.indexOf(r) * 0.08) : undefined}
          check={checked.includes(r) ? l(3, 0.05 + checked.indexOf(r) * 0.03) : undefined} />
      ))}
      <Chip x={960} y={530} w={300} s={l(1, 0.5)} out={l(2, 0)} color={AMB} size={64}>00 ×3</Chip>
      <Chip x={960} y={530} w={300} s={l(2, 0.5)} out={l(3, 0)} color={AMB} size={64}>25 ×3</Chip>
      <Lab x={1270} y={540} s={l(3, 0.3)} out={l(4, 0)} size={56} color={GRN} weight={900} w={1100}>the other 20: each appears once</Lab>
      <T x={1100} y={610} s={l(4, 0.1)} size={104} tex={'26 - 4 ='} w={700} />
      <T x={1480} y={610} s={l(4, 0.78)} size={104} tex={'\\textcolor{#21c45d}{22}'} w={300} />
      <Lab x={1270} y={740} s={l(4, 0.3)} out={l(5, 0.1)} size={52} weight={800} color={C.muted} w={1100}>roots − extra copies = endings</Lab>
      <ChoiceRow x={690} y={745} w={1180} size={60} gap={18} start={() => l(5, 0.1)} hi={(i) => (i === 1 ? { s: l(5, 0.85), color: OK } : null)} />
      <Chime start={l(5, 0.9)} />
      <Confetti x={1480} y={560} start={l(5, 0.9)} seed={5} />
    </>
  );
};

// ---------- sol2-split ----------
const PX = [800, 1240, 1650];
const Box: React.FC<{ x: number; y: number; w: number; h: number; s: number; color: string; out?: number; dim?: number }> = ({ x, y, w, h, s, color, dim = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 22, opacity: p * (1 - 0.6 * dim) }} />;
};
const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const dim = ease(f, l(2, 0.3), 14);
  const oL0 = l(1, 0);
  return (
    <>
      <T x={960} y={150} s={l(0, 0.45)} out={oL0} size={130} tex={'n = 10a + b'} w={1300} />
      <Chip x={1180} y={360} w={720} s={l(0, 0.7)} out={oL0} color={VIO} size={60}>b = the last digit</Chip>
      <T x={330} y={150} s={l(1, 0.1)} size={80} tex={'(10a + b)^2 ='} w={560} />
      <T x={PX[0]} y={150} s={l(1, 0.3)} size={80} tex={'100a^2'} w={320} color={dim > 0.5 ? C.muted : C.ink} />
      <T x={1020} y={150} s={l(1, 0.45)} size={80} tex={'+'} w={100} />
      <T x={PX[1]} y={150} s={l(1, 0.5)} size={80} tex={'20ab'} w={300} />
      <T x={1450} y={150} s={l(1, 0.65)} size={80} tex={'+'} w={100} />
      <T x={PX[2]} y={150} s={l(1, 0.7)} size={80} tex={'b^2'} w={260} />
      <Box x={PX[0]} y={125} w={310} h={130} s={l(1, 0.35)} color={C.muted} dim={dim} />
      <Box x={PX[1]} y={125} w={290} h={130} s={l(1, 0.55)} color={VIO} />
      <Box x={PX[2]} y={125} w={220} h={130} s={l(1, 0.75)} color={GRN} />
      <Lab x={PX[0]} y={285} s={l(2, 0.3)} size={52} color={C.muted} weight={900} w={440}>whole hundreds</Lab>
      <Lab x={PX[1] + 30} y={285} s={l(3, 0.15)} size={52} color={VIO} weight={900} w={560}>= 2ab tens</Lab>
      <Lab x={PX[1] + 30} y={350} s={l(3, 0.3)} size={52} color={VIO} weight={900} w={560}>an EVEN number of tens</Lab>
      <T x={720} y={500} s={l(3, 0.55)} size={80} tex={'a = 3,\\ b = 4:\\quad 20 \\cdot 3 \\cdot 4 = 240'} w={1300} />
      <Chip x={1640} y={502} w={300} s={l(3, 0.8)} color={VIO} size={60}>24 tens</Chip>
    </>
  );
};

// ---------- sol2-table ----------
const TX0 = 210, TCW = 150;
const EVEN_TENS = [1, 4, 9], ODD_TENS = [6];
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const tOut = l(4, 0);
  const cellStyle = (b: number): { bg: string; color: string; border: string } => {
    const p3 = ease(f, l(3, 0.2 + b * 0.04), 8);
    const v = b * b;
    if (p3 > 0.5 && ![0, 5].includes(b)) {
      const odd = Math.floor(v / 10) % 2 === 1;
      return odd ? { bg: 'rgba(123,97,255,0.18)', color: VIO, border: VIO } : { bg: 'rgba(33,196,93,0.16)', color: OK, border: OK };
    }
    return { bg: C.card, color: C.ink, border: C.line };
  };
  const lo = (b: number) => ease(f, l(1, 0), 10) > 0 && b === 0;
  const colBox = (b: number, col: string, s: number, out?: number) => (
    <Box x={TX0 + TCW * b + TCW / 2} y={170} w={TCW + 4} h={220} s={s} color={col} out={out} />
  );
  return (
    <>
      <Fade out={tOut}>
        {range(10).map((b) => {
          const st = cellStyle(b);
          const s = l(0, 0.1 + b * 0.07);
          return (
            <div key={b}>
              <div style={{ position: 'absolute', left: TX0 + TCW * b, top: 180, width: TCW, textAlign: 'center', fontSize: 56, fontWeight: 900, color: C.muted, opacity: ease(f, s, 8) }}>{b}</div>
              <div style={{ position: 'absolute', left: TX0 + TCW * b + 8, top: 255, width: TCW - 16, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${st.border}`, background: st.bg, color: st.color, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>{pad(b * b)}</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 20, top: 190, width: 180, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, l(0, 0.05), 8) }}>b</div>
        <div style={{ position: 'absolute', left: 20, top: 270, width: 190, fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, l(0, 0.05), 8), lineHeight: 1 }}>b²</div>
        {colBox(0, AMB, l(1, 0.1), l(2, 0))}
        {colBox(5, AMB, l(2, 0.1))}
        <div style={{ display: 'none' }}>{lo(0) ? 1 : 0}</div>
      </Fade>
      <Fade s={l(1, 0.2)} out={l(2, 0)}>
        <Lab x={960} y={450} s={l(1, 0.25)} size={64} weight={900} color={AMB} w={1400}>b = 0: always 00</Lab>
      </Fade>
      <Fade s={l(2, 0.2)} out={tOut}>
        <T x={960} y={440} s={l(2, 0.25)} size={76} tex={'20a \\cdot 5 = 100a \\;\\Rightarrow\\; \\text{always } 25'} w={1500} color={AMB} />
      </Fade>
      <Fade s={l(3, 0.1)} out={tOut}>
        <Chip x={620} y={580} w={560} s={l(3, 0.3)} color={OK} size={56}>even tens digit</Chip>
        <Chip x={1280} y={580} w={560} s={l(3, 0.5)} color={VIO} size={56}>odd tens: 16, 36</Chip>
      </Fade>
      {/* board part */}
      <Board s={l(4, 0.05)} marks={[
        { cells: [2, 3, 7, 8].flatMap((c) => range(10).map((r) => r * 10 + c)), kind: 'x', color: RED, s: l(4, 0.15) },
        { cells: EVEN_TENS.flatMap((c) => [0, 2, 4, 6, 8].map((r) => r * 10 + c)), kind: 'outline', color: OK, s: l(4, 0.5) },
        { cells: EVEN_TENS.flatMap((c) => [1, 3, 5, 7, 9].map((r) => r * 10 + c)), kind: 'x', color: RED, s: l(4, 0.55) },
        { cells: ODD_TENS.flatMap((c) => [1, 3, 5, 7, 9].map((r) => r * 10 + c)), kind: 'outline', color: VIO, s: l(5, 0.1) },
        { cells: ODD_TENS.flatMap((c) => [0, 2, 4, 6, 8].map((r) => r * 10 + c)), kind: 'x', color: RED, s: l(5, 0.15) },
      ]} />
      <Lab x={1260} y={150} s={l(4, 0.15)} size={52} color={RED} weight={900} w={1100}>never end in 2, 3, 7 or 8</Lab>
      <Lab x={1260} y={270} s={l(4, 0.5)} size={56} color={OK} weight={900} w={1100}>ends in 1, 4 or 9: even tens digit</Lab>
      <Lab x={1260} y={360} s={l(4, 0.6)} size={52} color={C.muted} weight={800} w={1100}>rows 0, 2, 4, 6, 8</Lab>
      <Lab x={1260} y={500} s={l(5, 0.1)} size={56} color={VIO} weight={900} w={1100}>ends in 6: odd tens digit</Lab>
      <Lab x={1260} y={590} s={l(5, 0.25)} size={52} color={C.muted} weight={800} w={1100}>rows 1, 3, 5, 7, 9</Lab>
    </>
  );
};

// ---------- sol2-fill ----------
const FILLS: { roots: string; ends: number[]; label: string }[] = [
  { roots: '1, 11, 21, 31, 41', ends: [1, 21, 41, 61, 81], label: '' },
  { roots: '2, 12, 22, 32, 42', ends: [4, 44, 84, 24, 64], label: '' },
  { roots: '3, 13, 23, 33, 43', ends: [9, 69, 29, 89, 49], label: '' },
  { roots: '4, 14, 24, 34, 44', ends: [16, 96, 76, 56, 36], label: '' },
];
const Fill: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const lit: Record<number, number> = {};
  const rowS = (k: number) => (k === 0 ? l(1, 0.1) : l(2, 0.1 + (k - 1) * 0.28));
  FILLS.forEach((fl, k) => fl.ends.forEach((e, j) => { lit[e] = rowS(k) + 8 + j * 5; }));
  lit[0] = l(4, 0.55);
  lit[25] = l(4, 0.65);
  const sumS = l(4, 0.1);
  return (
    <>
      <Board lit={lit} marks={[
        { cells: [2, 3, 7, 8].flatMap((c) => range(10).map((r) => r * 10 + c)), kind: 'x', color: RED, s: -100 },
        { cells: [1, 4, 9].flatMap((c) => [0, 2, 4, 6, 8].map((r) => r * 10 + c)), kind: 'outline', color: OK, s: -100 },
        { cells: [6].flatMap((c) => [1, 3, 5, 7, 9].map((r) => r * 10 + c)), kind: 'outline', color: VIO, s: -100 },
        { cells: [1, 4, 9].flatMap((c) => [1, 3, 5, 7, 9].map((r) => r * 10 + c)).concat([0, 2, 4, 6, 8].map((r) => r * 10 + 6)), kind: 'x', color: RED, s: -100 },
      ]} />
      {FILLS.map((fl, k) => (
        <div key={k} style={{ position: 'absolute', left: 740, top: 110 + k * 92, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 900, display: 'flex', gap: 22, alignItems: 'center', ...show(useCurrentFrame(), rowS(k)) }}>
          <span>{fl.roots}</span>
          <span style={{ color: C.muted }}>→</span>
          <span style={{ color: k === 3 ? VIO : OK }}>{fl.ends.map(pad).join(' ')}</span>
        </div>
      ))}
      <Chip x={1280} y={490} w={420} s={l(2, 0.75)} color={VIO} size={56}>5 spots each</Chip>
      <Lab x={1280} y={590} s={l(3, 0.15)} out={sumS} size={54} color={GRN} weight={900} w={1100}>roots ending 6, 7, 8, 9 → same rows</Lab>
      <T x={1280} y={560} s={sumS} size={68} tex={'5 + 5 + 5 + 5 = 20'} w={1100} />
      <T x={1280} y={638} s={l(4, 0.5)} size={68} tex={'20 + \\text{00} + \\text{25} = 22'} w={1100} />
      <Chip x={1290} y={745} w={1160} s={l(5, 0.2)} color={VIO} size={52}>Asked WHICH endings? Sort by last digit.</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  return (
    <>
      <TrapCard s={l(0, 0.02)} out={l(1, 0)} title="D   26" />
      <T x={960} y={230} s={l(0, 0.25)} out={l(1, 0)} size={80} tex={'0, 1, 2, \\ldots, 25 = 26 \\text{ roots}'} />
      <Chip x={700} y={400} w={320} s={l(0, 0.55)} out={l(1, 0)} color={RED} size={64}>00 ×3</Chip>
      <Chip x={1220} y={400} w={320} s={l(0, 0.65)} out={l(1, 0)} color={RED} size={64}>25 ×3</Chip>
      <Lab x={960} y={560} s={l(0, 0.8)} out={l(1, 0)} size={64} color={RED} weight={900} w={1300}>repeats not removed</Lab>

      <TrapCard s={l(1, 0.02)} out={l(3, 0)} title="E   50" />
      <T x={960} y={230} s={l(1, 0.25)} out={l(3, 0)} size={80} tex={'0, 1, \\ldots, 49 = 50 \\text{ roots}'} />
      <Chip x={700} y={400} w={420} s={l(2, 0.15)} out={l(3, 0)} color={RED} size={64}>13 → 69</Chip>
      <Chip x={1220} y={400} w={420} s={l(2, 0.3)} out={l(3, 0)} color={RED} size={64}>37 → 69</Chip>
      <Lab x={960} y={560} s={l(2, 0.55)} out={l(3, 0)} size={64} color={RED} weight={900} w={1300}>one ending, counted twice</Lab>

      <TrapCard s={l(3, 0.02)} out={l(5, 0)} title="C   25" />
      <T x={960} y={230} s={l(3, 0.25)} out={l(5, 0)} size={88} tex={'50 \\div 2 = 25'} />
      <Chip x={700} y={380} w={220} s={l(4, 0.15)} out={l(5, 0)} color={AMB} size={72}>0</Chip>
      <Chip x={1220} y={380} w={220} s={l(4, 0.25)} out={l(5, 0)} color={AMB} size={72}>25</Chip>
      <Lab x={960} y={500} s={l(4, 0.4)} out={l(5, 0)} size={60} color={AMB} weight={900} w={1300}>their own partners</Lab>
      <T x={960} y={600} s={l(4, 0.6)} out={l(5, 0)} size={80} tex={'0, 1, \\ldots, 25 = 26 \\text{ roots}'} />

      <TrapCard s={l(5, 0.02)} title="A   20" />
      <T x={960} y={220} s={l(5, 0.25)} size={88} tex={'26 - 6 = 20'} />
      <Chip x={700} y={370} w={320} s={l(5, 0.5)} color={RED} size={64}>00 ×3</Chip>
      <Chip x={1220} y={370} w={320} s={l(5, 0.6)} color={RED} size={64}>25 ×3</Chip>
      <Badge x={880} y={380} s={l(5, 0.7)} size={60} />
      <Badge x={1400} y={380} s={l(5, 0.8)} size={60} />
      <Lab x={960} y={480} s={l(5, 0.8)} size={56} color={RED} weight={900} w={1300}>all six copies thrown out</Lab>
      <T x={960} y={580} s={l(6, 0.1)} size={92} tex={'26 - 4 = \\textcolor{#21c45d}{22}'} />
      <Lab x={960} y={700} s={l(6, 0.35)} size={56} color={GRN} weight={900} w={1300}>keep one of each</Lab>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <QCard x={190} y={230} w={1540} size={72} s={at(scene, 0, 0.05)}>
    <span>How many endings are possible for the square of an <span style={{ color: VIO, fontSize: 88 }}>ODD</span> number?</span>
  </QCard>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={200} w={980} size={56} s={0}>
      <span>How many endings are possible for the square of an <span style={{ color: VIO, fontSize: 68 }}>ODD</span> number?</span>
    </QCard>
    <Countdown scene={scene} seconds={5} x={1430} y={480} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const ODDS = range(13).map((k) => 2 * k + 1);
const vPos = (k: number) => (k < 7 ? { x: 345 + k * 170, y: 130 } : { x: 345 + 85 + (k - 7) * 170, y: 280 });
const VarAns: SceneComponent = ({ scene }) => {
  const l = (i: number, u = 0) => at(scene, i, u);
  const f = useCurrentFrame();
  const cardsOut = l(5, 0);
  const rings = [5, 15, 25];
  const lit: Record<number, number> = {};
  [1, 21, 41, 61, 81, 9, 29, 49, 69, 89].forEach((e, j) => { lit[e] = l(5, 0.1 + j * 0.05); });
  lit[25] = l(5, 0.7);
  return (
    <>
      <T x={960} y={130} s={l(0, 0.1)} out={l(1, 0)} size={80} tex={'r + 50 \\text{ stays odd}'} w={1500} />
      <T x={960} y={250} s={l(0, 0.5)} out={l(1, 0)} size={80} tex={'50 - r \\text{ stays odd}'} w={1500} />
      <Lab x={960} y={390} s={l(0, 0.75)} out={l(1, 0)} size={56} color={GRN} weight={900} w={1500}>13 + 50 = 63 · 50 − 13 = 37</Lab>
      {ODDS.map((r, k) => {
        const p = vPos(k);
        const endS = k < 7 ? l(2, 0.05 + k * 0.12) : l(3, 0.05 + (k - 7) * 0.15);
        const rp = rings.includes(r) ? ease(f, l(4, 0.1 + rings.indexOf(r) * 0.1), 8) : 0;
        const o = (1 - ease(f, cardsOut, 10)) * ease(f, l(1, 0.1 + k * 0.05), 8);
        if (o <= 0) return null;
        return (
          <div key={r} style={{ position: 'absolute', left: p.x, top: p.y, width: 150, height: 118, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `${rp > 0.1 ? 7 : 3}px solid ${rp > 0.1 ? AMB : C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: o, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
            <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{r}</div>
            <div style={{ fontSize: 56, fontWeight: 900, color: rp > 0.1 ? AMB : C.ink, lineHeight: 1.1, opacity: ease(f, endS, 8) }}>{pad(sq(r))}</div>
          </div>
        );
      })}
      <Fade s={l(4, 0.15)} out={cardsOut}>
        <Chip x={1500} y={440} w={280} s={l(4, 0.3)} color={AMB} size={60}>25 ×3</Chip>
      </Fade>
      <Fade out={cardsOut}>
        <T x={760} y={470} s={l(4, 0.5)} size={104} tex={'13 - 2 ='} w={800} />
        <div style={{ position: 'absolute', left: 1030, top: 450, width: 170, height: 170, borderRadius: 85, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 14px 36px rgba(33,196,93,0.35)', transform: `scale(${pop(f, l(4, 0.82))})`, opacity: ease(f, l(4, 0.82), 4) }}>11</div>
      </Fade>
      <Chime start={l(4, 0.92)} />
      <Board s={l(5, 0.05)} lit={lit} marks={[
        { cells: [1, 9].flatMap((c) => [0, 2, 4, 6, 8].map((r) => r * 10 + c)), kind: 'outline', color: OK, s: l(5, 0.05) },
      ]} />
      <Lab x={1260} y={160} s={l(5, 0.15)} size={56} color={OK} weight={900} w={1100}>01 21 41 61 81 → 5</Lab>
      <Lab x={1260} y={260} s={l(5, 0.4)} size={56} color={OK} weight={900} w={1100}>09 29 49 69 89 → 5</Lab>
      <Lab x={1260} y={360} s={l(5, 0.65)} size={56} color={AMB} weight={900} w={1100}>25 → 1</Lab>
      <T x={1260} y={480} s={l(5, 0.75)} size={104} tex={'5 + 5 + 1 = 11'} w={1100} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, u = 0) => at(scene, i, u);
  const mini = (r: number) => ({ x: 300 + (r % 9) * 150 + 0, y: 420 + Math.floor(r / 9) * 110 });
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 110, width: 1400, boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '22px 30px', textAlign: 'center', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', lineHeight: 1.3, ...show(f, l(0, 0.1)) }}>
        repeat every 50
        <div style={{ fontSize: 56, color: VIO }}>r and 50 − r match</div>
      </div>
      <Lab x={960} y={330} s={l(1, 0.1)} size={64} weight={900} color={GRN} w={1400}>list 0 to 25, cross out repeats</Lab>
      {range(26).map((r) => {
        const p = mini(r);
        const rp = [10, 20, 15, 25].includes(r) ? ease(f, l(1, 0.7), 10) : 0;
        const o = ease(f, l(1, 0.15 + r * 0.02), 8);
        if (o <= 0) return null;
        return (
          <div key={r} style={{ position: 'absolute', left: p.x, top: p.y, width: 130, height: 90, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `3px solid ${rp > 0.3 ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: rp > 0.3 ? RED : C.ink, opacity: o * (1 - 0.5 * rp), textDecoration: rp > 0.3 ? 'line-through' : undefined }}>{pad(sq(r))}</div>
        );
      })}
      <SignOff start={l(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cycle': Cycle,
  'sol1-mirror': Mirror,
  'sol1-list': ListScene,
  'sol2-split': Split,
  'sol2-table': Table,
  'sol2-fill': Fill,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the broken calculator showing only 44, plus a board with only 44 and 69 lit.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="n" style={{ color: RED }}>26?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 520 }}>
      <div style={{ position: 'absolute', left: 0, top: 130, width: 320, height: 240 }}>
        <Calc scale={0.4} showS={-100} />
      </div>
      <div style={{ position: 'absolute', left: 350, top: 110, width: 300 }}>
        <Board x={0} y={0} cell={30} lit={{ 44: -100, 69: -100 }} labels={false} hdr={false} />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
