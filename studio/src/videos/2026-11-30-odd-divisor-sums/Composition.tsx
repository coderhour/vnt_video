import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-odd-divisor-sums';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ODD = C.primary; // odd = green
const OK = C.green;
const VIO = C.violet; // doubles 2k^2
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#9aa0b0';
const VIO_SOFT = 'rgba(123,97,255,0.14)';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Full-stage layer that can fade out as a whole. */
const Group: React.FC<{ out?: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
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

/** Boxed rule. */
const Boxed: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; tex: string; size?: number; label?: string }> = ({ x, y, start, out, color = ODD, tex, size = 56, label }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <div style={{ border: `6px solid ${color}`, borderRadius: 22, padding: '8px 26px', background: color === VIO ? VIO_SOFT : 'rgba(12,194,129,0.12)', display: 'inline-block' }}>
      <Tex tex={tex} size={size} color={C.ink} />
    </div>
    {label && <div style={{ fontSize: 40, fontWeight: 900, color, marginTop: 6, textAlign: 'center' }}>{label}</div>}
  </Fade>
);

type ChipKind = 'plain' | 'ok' | 'grey' | 'bad' | 'vio';
const kindColors = (k: ChipKind) => ({
  bg: k === 'ok' ? ODD : k === 'bad' ? RED : k === 'grey' ? '#e6e8ef' : k === 'vio' ? VIO : C.card,
  fg: k === 'ok' || k === 'bad' || k === 'vio' ? '#ffffff' : k === 'grey' ? GREY : C.ink,
});
const Chip: React.FC<{ start: number; kind?: ChipKind; to?: ChipKind; toAt?: number; strike?: number; size?: number; children: React.ReactNode }> = ({ start, kind = 'plain', to, toAt, strike, size = 48, children }) => {
  const f = useCurrentFrame();
  const a = kindColors(kind);
  const b = kindColors(to ?? kind);
  const g = toAt === undefined ? 0 : ease(f, toAt, 14);
  const bg = interpolateColors(g, [0, 1], [a.bg, b.bg]);
  const fg = interpolateColors(g, [0, 1], [a.fg, b.fg]);
  const sk = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ ...fadeUp(f, start, 10), position: 'relative', background: bg, color: fg, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
      {sk > 0 && <div style={{ position: 'absolute', left: 10, top: '50%', height: 8, width: `calc(${sk * 100}% - 20px)`, background: RED, borderRadius: 4, transform: 'rotate(-5deg)' }} />}
    </div>
  );
};

const ChipRow: React.FC<{ x: number; y: number; w?: number; gap?: number; out?: number; children: React.ReactNode }> = ({ x, y, w = 900, gap = 16, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap, alignItems: 'center', opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; q?: number; children: React.ReactNode; color?: string; size?: number; out?: number }> = ({ x, y, start, q, children, color = VIO, size = 76, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const pl = q === undefined ? 0 : pulse(f, q, q + 30);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${(0.9 + 0.1 * o) * (1 + 0.1 * pl)})`, transformOrigin: 'left center', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '6px 34px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 900, color }}>
      {children}
    </div>
  );
};

/** Round number badge. */
const Pop: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 120, color = OK, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const s = p <= 0 ? 0 : 1 + 0.25 * Math.sin(Math.min(1, (f - start) / 16) * Math.PI) * (f - start < 16 ? 1 : 0);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, opacity: p, transform: `scale(${p * s})`, boxShadow: '0 12px 30px rgba(30,40,80,0.18)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- hook cards (intro, question, thumb) ----------
const HookCard: React.FC<{ x: number; y: number; n: number; divs: number[]; sum: number; odd: boolean; chipAt: number[]; sumAt: number; tagAt: number; scale?: number }> = ({ x, y, n, divs, sum, odd, chipAt, sumAt, tagAt, scale = 1 }) => {
  const f = useCurrentFrame();
  const col = odd ? ODD : GREY;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600, height: 500, transform: `scale(${scale})`, transformOrigin: 'top left', boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${f >= tagAt ? col : C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, -30) }}>
      <div style={{ position: 'absolute', left: 0, top: 14, width: '100%', textAlign: 'center', fontSize: 120, fontWeight: 900 }}>{n}</div>
      <div style={{ position: 'absolute', left: 24, top: 170, width: 546, display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center' }}>
        {divs.map((d, i) => (
          <Chip key={d} start={chipAt[i]} size={50}>{d}</Chip>
        ))}
      </div>
      <Fade start={sumAt} style={{ left: 40, top: 350, fontSize: 100, fontWeight: 900 }}>= {sum}</Fade>
      <Fade start={tagAt} style={{ left: 330, top: 366 }}>
        <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '4px 34px', fontSize: 62, fontWeight: 900 }}>{odd ? 'ODD' : 'EVEN'}</div>
      </Fade>
    </div>
  );
};

const HookCards: React.FC<{ scene: Scene; scale?: number; xs?: [number, number]; y?: number; out?: number }> = ({ scene, scale = 1, xs = [300, 1020], y = 200, out }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const sl = scale;
  return (
    <Group out={out}>
      <HookCard x={xs[0]} y={y} scale={sl} n={18} divs={[1, 2, 3, 6, 9, 18]} sum={39} odd chipAt={[0, 1, 2, 3, 4, 5].map((i) => L(0, 0.06 + 0.055 * i))} sumAt={L(0, 0.4)} tagAt={L(0, 0.46)} />
      <HookCard x={xs[1]} y={y} scale={sl} n={20} divs={[1, 2, 4, 5, 10, 20]} sum={42} odd={false} chipAt={[0, 1, 2, 3, 4, 5].map((i) => L(0, 0.55 + 0.055 * i))} sumAt={L(0, 0.85)} tagAt={L(0, 0.9)} />
    </Group>
  );
};

// ---------- question cards ----------
const QCards: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number; defAt?: number; qAt?: number; marks?: [number, number, number]; range?: string }> = ({ scene, x = 100, y = 130, w = 1720, size = 52, defAt = 0, qAt = 0, marks = [99999, 99999, 99999], range = '1 \\le n \\le 2024' }) => {
  const f = useCurrentFrame();
  void scene;
  const box: React.CSSProperties = { position: 'absolute', left: x, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
  return (
    <>
      {f >= defAt - 10 && (
        <div style={{ ...box, top: y, ...fadeUp(f, defAt) }}>
          <Tex tex="\sigma(n) =" size={size + 8} /> <Mark on={marks[0]}>sum of all positive divisors</Mark> of <Tex tex="n" size={size + 4} />
        </div>
      )}
      {f >= qAt - 10 && (
        <div style={{ ...box, top: y + size * 1.5 + 72, ...fadeUp(f, qAt) }}>
          For how many whole numbers <Tex tex="n" size={size + 4} /> with <Mark on={marks[2]}><Tex tex={range} size={size + 4} /></Mark> is <Tex tex="\sigma(n)" size={size + 8} /> <Mark on={marks[1]}>odd</Mark>?
        </div>
      )}
    </>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, hl, hlAt = 99999 }) => {
  const f = useCurrentFrame();
  const vals = [44, 62, 74, 75, 76];
  const p = ease(f, hlAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const on = hl === i ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pairing arcs ----------
type Arc = { a: number; b: number; start: number; label?: string; labelAt?: number };
const ArcPanel: React.FC<{ xs: number[]; y: number; vals: number[]; arcs?: Arc[]; loops?: { i: number; start: number; label?: string }[]; hl?: { i: number; at: number }; nodeAt: number; out?: number; r?: number }> = ({ xs, y, vals, arcs = [], loops = [], hl, nodeAt, out, r = 44 }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  const top = y - r;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arcs.map((a, k) => {
          const xa = xs[a.a];
          const xb = xs[a.b];
          const p = ease(f, a.start, 20);
          const cy = top - (xb - xa) * 0.55;
          return <path key={k} d={`M ${xa} ${top} Q ${(xa + xb) / 2} ${cy} ${xb} ${top}`} pathLength={1} fill="none" stroke={ODD} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
        {loops.map((l, k) => {
          const p = ease(f, l.start, 20);
          return <circle key={k} cx={xs[l.i]} cy={top - 32} r={34} pathLength={1} fill="none" stroke={ODD} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - p} />;
        })}
        {xs.map((x, i) => {
          const np = ease(f, nodeAt + i * 4, 10);
          const h = hl && hl.i === i ? ease(f, hl.at, 10) : 0;
          return (
            <g key={i} opacity={np}>
              <circle cx={x} cy={y} r={r + 8 * h} fill={C.card} stroke={h > 0 ? GOLD : ODD} strokeWidth={h > 0 ? 10 : 6} />
              <text x={x} y={y + 2} fontSize={52} fontWeight={900} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>
                {vals[i]}
              </text>
            </g>
          );
        })}
      </svg>
      {arcs.map((a, k) => {
        if (!a.label) return null;
        const xa = xs[a.a];
        const xb = xs[a.b];
        const peak = top - (xb - xa) * 0.275;
        return (
          <Fade key={k} start={a.labelAt ?? a.start + 10} style={{ left: (xa + xb) / 2 - 130, top: peak - 78, width: 260, textAlign: 'center' }}>
            <Tex tex={a.label} size={52} />
          </Fade>
        );
      })}
      {loops.map((l, k) =>
        l.label ? (
          <Fade key={k} start={l.start + 10} style={{ left: xs[l.i] - 70, top: y + r + 8 }}>
            <Tex tex={l.label} size={46} />
          </Fade>
        ) : null,
      )}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <HookCards scene={scene} />
      <Fade start={-20} style={{ left: 930, top: 400, fontSize: 56, fontWeight: 900, color: C.muted }}>vs</Fade>
      <Fade start={L(1, 0.05)} style={{ left: 300, top: 732, fontSize: 60, fontWeight: 900 }}>
        Odd sums are <span style={{ color: ODD }}>rare</span>. How rare?
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCards defAt={L(0, 0)} qAt={L(0, 0.04)} />
      <ChoiceRow x={100} y={600} start={(i) => (i < 3 ? L(2, 0.2 + 0.25 * i) : L(3, 0.1 + 0.3 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const cols = 40;
  const tiles = 240;
  const pileP = ease(f, L(2, 0.5), 20);
  return (
    <>
      <QCards marks={[L(1, 0.3), L(2, 0.12), L(2, 0.02)]} />
      <Group>
        <div style={{ position: 'absolute', left: 100, top: 610, width: cols * 22, display: 'flex', flexWrap: 'wrap', gap: 4, opacity: pileP }}>
          {Array.from({ length: tiles }, (_, i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 4, background: '#d5d9e4' }} />
          ))}
        </div>
      </Group>
      <Fade start={L(2, 0.55)} style={{ left: 1060, top: 610, fontSize: 72, fontWeight: 900 }}>
        <Tex tex="\approx 2000" size={72} /> sums
      </Fade>
      <Fade start={L(2, 0.8)} style={{ left: 1060, top: 730 }}>
        <Pill x={0} y={0} color={RED} style={{ position: 'relative' }}>No thanks!</Pill>
      </Fade>
      <Mk x={1420} y={730} ok={false} start={L(2, 0.85)} size={72} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCards x={100} y={130} w={1150} size={42} marks={[-100, -100, -100]} defAt={-20} qAt={-20} />
    <ChoiceRow x={100} y={540} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- sol1-list ----
const ORDER = [1, 2, 4, 8, 9, 16, 18];
const SQUARES = [1, 4, 9, 16];
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const litAt = (n: number) => L(1, 0.34 + 0.085 * ORDER.indexOf(n));
  const count = ORDER.filter((n) => f >= litAt(n)).length;
  const regroup = ease(f, L(2, 0.05), 14);
  return (
    <>
      <Group>
        {Array.from({ length: 20 }, (_, k) => {
          const n = k + 1;
          const col = k % 5;
          const row = Math.floor(k / 5);
          const idx = ORDER.indexOf(n);
          const lit = idx >= 0 ? ease(f, litAt(n), 10) : 0;
          const isSq = SQUARES.includes(n);
          const target = isSq ? ODD : VIO;
          const lit01 = Math.min(1, lit);
          const bg = idx < 0 ? C.card : interpolateColors(lit01, [0, 1], [C.card, ODD]);
          const bg2 = idx < 0 ? C.card : interpolateColors(regroup, [0, 1], [bg, target]);
          const bd = interpolateColors(regroup, [0, 1], [ODD, target]);
          const lift = lit * (1 - lit) * 4;
          return (
            <div key={n} style={{ position: 'absolute', left: 100 + col * 122, top: 160 + row * 112, width: 110, height: 100, borderRadius: 18, background: idx >= 0 ? bg2 : C.card, color: idx >= 0 && lit > 0.5 ? '#fff' : C.ink, border: `3px solid ${idx >= 0 && lit > 0.5 ? bd : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${1 + 0.12 * lift})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, L(0, 0.2 + 0.02 * k), 10), opacity: ease(f, L(0, 0.2 + 0.02 * k), 10) * (idx < 0 && f >= L(2, 0.05) ? 0.35 : 1) }}>
              {n}
            </div>
          );
        })}
      </Group>
      <Fade start={L(1, 0.3)} style={{ left: 820, top: 160, display: 'flex', alignItems: 'center', gap: 20 }}>
        <Tex tex="\sigma(n)\text{ odd:}" size={56} />
        <div style={{ width: 110, height: 110, borderRadius: '50%', background: ODD, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{count}</div>
      </Fade>
      {/* regroup */}
      <Fade start={L(2, 0.08)} style={{ left: 820, top: 330, fontSize: 40, fontWeight: 900, color: ODD }}>squares</Fade>
      <ChipRow x={820} y={385} w={1040} gap={14}>
        {[1, 2, 3, 4].map((k, i) => (
          <Chip key={k} start={L(2, 0.1 + 0.07 * i)} kind="ok" size={46}>
            <Tex tex={`${k * k} = ${k}^2`} size={46} color="#fff" />
          </Chip>
        ))}
      </ChipRow>
      <Fade start={L(2, 0.55)} style={{ left: 820, top: 520, fontSize: 40, fontWeight: 900, color: VIO }}>twice a square</Fade>
      <ChipRow x={820} y={575} w={1040} gap={14}>
        {[1, 2, 3].map((k, i) => (
          <Chip key={k} start={L(2, 0.6 + 0.07 * i)} kind="vio" size={46}>
            <Tex tex={`${2 * k * k} = 2\\cdot${k}^2`} size={46} color="#fff" />
          </Chip>
        ))}
      </ChipRow>
    </>
  );
};

// ---- sol1-parity ----
const RULE_TOP = 130;
const Parity: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const divs36 = [1, 2, 3, 4, 6, 9, 12, 18, 36];
  const slide = ease(f, L(3, 0.35), 18);
  return (
    <>
      {/* line 0 */}
      <Group out={L(1, 0)}>
        <Eq x={200} y={170} tex="\text{odd} + \text{even} = \text{odd}" size={76} start={L(0, 0.45)} color={ODD} />
        <Eq x={200} y={330} tex="\text{even} + \text{even} = \text{even}" size={76} start={L(0, 0.7)} color={GREY} />
      </Group>
      {/* line 1 rule */}
      <Fade start={L(1, 0.05)} out={L(8, 0.05)} style={{ left: 100, top: RULE_TOP, background: C.card, borderRadius: 26, padding: '14px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Tex tex="\sigma(n)\text{ odd} \iff" size={56} /> the number of <Mark on={L(1, 0.5)}>ODD</Mark> divisors is odd
      </Fade>
      {/* line 2: 36 divisor chips */}
      <Group out={L(6, 0)}>
        <Fade start={L(2, 0.05)} style={{ left: 100, top: 300, fontSize: 64, fontWeight: 900 }}>36</Fade>
        <ChipRow x={230} y={290} w={1600} gap={14}>
          {divs36.map((d, i) => {
            const isOdd = d % 2 === 1;
            return (
              <Chip key={d} start={L(2, 0.05 + 0.05 * i)} kind="plain" to={isOdd ? 'ok' : 'grey'} toAt={L(2, 0.62)} size={52}>
                {d}
              </Chip>
            );
          })}
        </ChipRow>
        <div style={{ position: 'absolute', left: 100, top: 430, width: 800, height: 0 }} />
        {/* line 3 */}
        <Fade start={L(3, 0.05)} style={{ left: 100, top: 440, fontSize: 76, fontWeight: 900 }}>
          <Tex tex="36 =" size={76} />
        </Fade>
        <div style={{ position: 'absolute', left: 345, top: 440, opacity: 1 - 0.6 * slide, ...(f < L(3, 0.05) ? { display: 'none' } : {}) }}>
          <Tex tex="4 \times" size={76} color={GREY} />
          <div style={{ position: 'absolute', left: 0, top: 40, width: 135 * slide, height: 7, borderRadius: 4, background: GREY }} />
        </div>
        <Fade start={L(3, 0.05)} style={{ left: 500, top: 440 }}>
          <Tex tex="9" size={76} color={ODD} />
        </Fade>
        <Note x={440} y={545} start={L(3, 0.55)} size={44} color={ODD}>odd part = 9</Note>
        {/* line 5 */}
        <Eq x={100} y={700} tex="\sigma(36) = 91" size={76} start={L(5, 0.55)} />
        <Tag x={640} y={694} start={L(5, 0.7)} color={ODD} size={60}>ODD</Tag>
        <Note x={100} y={620} start={L(5, 0.05)} size={42} color={ODD}>3 odd divisors: an odd count</Note>
      </Group>
      {/* line 4 arcs */}
      <ArcPanel xs={[1100, 1400, 1700]} y={720} vals={[1, 3, 9]} nodeAt={L(3, 0.7)} out={L(6, 0)} arcs={[{ a: 0, b: 2, start: L(4, 0.3), label: '1 \\times 9 = 9' }]} loops={[{ i: 1, start: L(4, 0.62), label: '3\\times3=9' }]} hl={{ i: 1, at: L(4, 0.75) }} />
      {/* line 6: twelve */}
      <Eq x={100} y={310} tex="12 = 4 \times 3" size={76} start={L(6, 0.05)} out={L(7, 0)} />
      <Note x={100} y={415} start={L(6, 0.3)} size={44} color={ODD} out={L(7, 0)}>odd part = 3</Note>
      <ArcPanel xs={[1250, 1550]} y={470} vals={[1, 3]} nodeAt={L(6, 0.3)} out={L(7, 0)} arcs={[{ a: 0, b: 1, start: L(6, 0.45), label: '1 \\times 3 = 3' }]} />
      <Note x={100} y={560} start={L(6, 0.6)} size={42} color={C.muted} out={L(7, 0)}>one pair, an even count</Note>
      <Eq x={100} y={650} tex="\sigma(12)" size={76} start={L(6, 0.75)} out={L(7, 0)} />
      <Tag x={420} y={646} start={L(6, 0.85)} color={GREY} size={60} out={L(7, 0)}>EVEN</Tag>
      {/* line 7 */}
      <Fade start={L(7, 0.1)} out={L(8, 0.05)} style={{ left: 100, top: 330, background: C.card, border: `6px solid ${ODD}`, borderRadius: 28, padding: '18px 40px', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', whiteSpace: 'normal', width: 760, lineHeight: 1.35 }}>
        Only a perfect square has a middle divisor
      </Fade>
      <ArcPanel xs={[1100, 1400, 1700]} y={600} vals={[1, 3, 9]} nodeAt={L(7, 0.1)} out={L(8, 0.05)} arcs={[{ a: 0, b: 2, start: L(7, 0.1), label: undefined }]} loops={[{ i: 1, start: L(7, 0.1) }]} hl={{ i: 1, at: L(7, 0.4) }} />
      <Eq x={1300} y={640} tex="3 = \sqrt{9}" size={62} start={L(7, 0.5)} out={L(8, 0.05)} color={GOLD} />
      {/* line 8 */}
      <Boxed x={100} y={400} start={L(8, 0.2)} tex="\sigma(n)\text{ odd} \iff \text{odd part of } n \text{ is a perfect square}" size={58} />
    </>
  );
};

// ---- sol1-shape ----
const Shape: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Eq x={140} y={150} tex="n = 2^k \times (\text{odd square})" size={76} start={L(0, 0.35)} />
      <Eq x={140} y={330} tex="16 \times 9 = 12^2" size={76} start={L(1, 0.35)} color={ODD} />
      <Eq x={140} y={455} tex="16 = 2^4" size={58} start={L(1, 0.12)} />
      <Note x={420} y={463} start={L(1, 0.12)} size={42} color={C.muted}>four twos</Note>
      <Mk x={720} y={455} ok start={L(1, 0.85)} size={56} />
      <Eq x={1000} y={330} tex="8 \times 9 = 2 \times 6^2" size={76} start={L(2, 0.4)} color={VIO} />
      <Eq x={1000} y={455} tex="8 = 2^3" size={58} start={L(2, 0.12)} />
      <Note x={1260} y={463} start={L(2, 0.12)} size={42} color={C.muted}>three twos</Note>
      <Mk x={1620} y={455} ok start={L(2, 0.85)} size={56} />
      <Boxed x={440} y={640} start={L(3, 0.2)} tex="n = \text{square} \quad\text{or}\quad n = 2 \times \text{square}" size={60} />
    </>
  );
};

// ---- count ----
const Badge: React.FC<{ x: number; y: number; tex: string; n: number; start: number; color: string; soft: string }> = ({ x, y, tex, n, start, color, soft }) => (
  <Fade start={start} style={{ left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: soft, border: `5px solid ${color}`, borderRadius: 26, padding: '10px 26px' }}>
    <Tex tex={tex} size={46} />
    <div style={{ fontSize: 56, fontWeight: 900, color }}>→</div>
    <div style={{ width: 96, height: 96, borderRadius: '50%', background: color, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  </Fade>
);

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const XL = 100;
  const XR = 1010;
  const ans = L(6, 0.62);
  const dAt = L(6, 0.84);
  const bars = ease(f, L(7, 0.15), 24);
  const barW = 1600;
  const green = Math.max(14, (75 / 2024) * barW);
  return (
    <>
      <Group out={L(6, 0)}>
        <Fade start={L(0, 0.0)} style={{ left: XL, top: 140 }}>
          <Pill x={0} y={0} color={ODD} style={{ position: 'relative' }}>squares</Pill>
        </Fade>
        <Eq x={XL} y={240} tex="44^2 = 1936 \le 2024" size={54} start={L(0, 0.35)} />
        <Mk x={XL + 710} y={236} ok start={L(0, 0.85)} size={60} />
        <Eq x={XL} y={350} tex="45^2 = 2025 > 2024" size={54} start={L(1, 0.05)} color={RED} />
        <Mk x={XL + 710} y={346} ok={false} start={L(1, 0.35)} size={60} />
        <Badge x={XL} y={480} tex="1^2, 2^2, \ldots, 44^2" n={44} start={L(1, 0.65)} color={ODD} soft="rgba(12,194,129,0.12)" />
        <Fade start={L(2, 0.0)} style={{ left: XR, top: 140 }}>
          <Pill x={0} y={0} color={VIO} style={{ position: 'relative' }}>doubles 2k²</Pill>
        </Fade>
        <Eq x={XR} y={240} tex="2k^2 \le 2024" size={54} start={L(2, 0.5)} />
        <Eq x={XR} y={340} tex="k^2 \le 1012" size={54} start={L(3, 0.1)} />
        <Eq x={XR} y={440} tex="31^2 = 961 \le 1012" size={54} start={L(3, 0.6)} />
        <Mk x={XR + 650} y={436} ok start={L(3, 0.9)} size={60} />
        <Eq x={XR} y={540} tex="32^2 = 1024 > 1012" size={54} start={L(4, 0.05)} color={RED} />
        <Mk x={XR + 650} y={536} ok={false} start={L(4, 0.35)} size={60} />
        <Badge x={XR} y={640} tex="2\cdot1^2, \ldots, 2\cdot31^2" n={31} start={L(4, 0.65)} color={VIO} soft={VIO_SOFT} />
        <Note x={XL} y={775} start={L(5, 0.3)} size={40} color={C.ink}>squares: even number of 2s · doubles: odd number of 2s</Note>
        <Fade start={L(5, 0.1)} style={{ left: 930, top: 480, fontSize: 80, fontWeight: 900, color: RED }}>≠</Fade>
      </Group>
      {/* line 6: the answer */}
      <Group out={L(7, 0)}>
        <Fade start={L(6, 0.05)} style={{ left: 100, top: 250 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, fontSize: 72, fontWeight: 900 }}>
            <div style={{ background: 'rgba(12,194,129,0.14)', border: `5px solid ${ODD}`, borderRadius: 26, padding: '6px 30px', color: ODD }}>44 squares</div>
            <span>+</span>
            <div style={{ background: VIO_SOFT, border: `5px solid ${VIO}`, borderRadius: 26, padding: '6px 30px', color: VIO }}>31 doubles</div>
            <span>=</span>
          </div>
        </Fade>
        <Pop x={1330} y={190} start={ans} size={240}>75</Pop>
        <Confetti x={1450} y={310} start={dAt} seed={11} />
      </Group>
      <Chime start={dAt} />
      <ChoiceRow x={100} y={640} start={() => L(6, 0.02)} hl={3} hlAt={dAt} />
      {/* line 7: the bars */}
      <Fade start={L(7, 0.1)} style={{ left: 160, top: 250, fontSize: 52, fontWeight: 900, color: C.muted }}>
        Odd sums vs even sums, 1 to 2024
      </Fade>
      <div style={{ position: 'absolute', left: 160, top: 340, width: barW * bars, height: 130, display: 'flex', borderRadius: 22, overflow: 'hidden', ...(bars <= 0 ? { display: 'none' } : {}) }}>
        <div style={{ width: green, height: '100%', background: ODD, flexShrink: 0 }} />
        <div style={{ flex: 1, height: '100%', background: '#d5d9e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 76, fontWeight: 900, color: GREY, whiteSpace: 'nowrap', overflow: 'hidden' }}>{bars > 0.9 ? 'even' : ''}</div>
      </div>
      <Fade start={L(7, 0.55)} style={{ left: 160, top: 490, display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900, color: ODD }}>
        ↑ odd: 75
      </Fade>
    </>
  );
};

// ---- sol2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const t4 = L(4, 0);
  return (
    <>
      <Fade start={L(0, 0.1)} out={t4} style={{ left: 100, top: 140 }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative' }}>A faster way: the formula</Pill>
      </Fade>
      <Group out={t4}>
        <Eq x={100} y={250} tex="n = 2^a \cdot 3^b \cdot 5^c \cdots" size={58} start={L(1, 0.12)} />
        <Eq x={100} y={350} tex="\sigma(n) = \sigma(2^a)\cdot\sigma(3^b)\cdot\sigma(5^c)\cdots" size={58} start={L(1, 0.4)} />
        <Eq x={100} y={470} tex="72 = 8 \times 9" size={58} start={L(2, 0.1)} />
        <Eq x={100} y={570} tex="\sigma(72) = (1+2+4+8)(1+3+9) = 15 \times 13" size={58} start={L(2, 0.4)} />
        <Fade start={L(3, 0.05)} style={{ left: 100, top: 710, background: C.card, border: `5px solid ${ODD}`, borderRadius: 24, padding: '12px 34px', fontSize: 52, fontWeight: 700 }}>
          A product is odd only if <Mark on={L(3, 0.2)}>EVERY</Mark> factor is odd
        </Fade>
      </Group>
      {/* line 4: powers of two */}
      <Fade start={L(4, 0.04)} out={L(8, 0)} style={{ left: 100, top: 150, fontSize: 40, fontWeight: 900, color: C.muted }}>powers of 2</Fade>
      <ChipRow x={100} y={205} w={1200} gap={12} out={L(8, 0)}>
        <Chip start={L(4, 0.2)} kind="ok" size={56}>1</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.3), 8) }}>+</span>
        <Chip start={L(4, 0.35)} kind="grey" size={56}>2</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.4), 8) }}>+</span>
        <Chip start={L(4, 0.45)} kind="grey" size={56}>4</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.5), 8) }}>+</span>
        <Chip start={L(4, 0.55)} kind="grey" size={56}>8</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.6), 8) }}>+ ⋯</span>
      </ChipRow>
      <Fade start={L(4, 0.75)} out={L(8, 0)} style={{ left: 1100, top: 207 }}>
        <div style={{ background: ODD, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900 }}>always odd</div>
      </Fade>
      {/* line 5: powers of three */}
      <Fade start={L(5, 0.04)} out={L(8, 0)} style={{ left: 100, top: 340, fontSize: 40, fontWeight: 900, color: C.muted }}>powers of 3</Fade>
      <Eq x={100} y={395} tex="1 + 3 = 4" size={64} start={L(5, 0.2)} out={L(8, 0)} color={GREY} />
      <Tag x={560} y={390} start={L(5, 0.35)} color={GREY} size={46} out={L(8, 0)}>EVEN</Tag>
      <Eq x={100} y={495} tex="1 + 3 + 9 = 13" size={64} start={L(5, 0.6)} out={L(8, 0)} color={ODD} />
      <Tag x={640} y={490} start={L(5, 0.75)} color={ODD} size={46} out={L(8, 0)}>ODD</Tag>
      {/* line 6: any odd prime (right column) */}
      <Eq x={1000} y={340} tex="1 + p + p^2 + \cdots + p^k" size={56} start={L(6, 0.1)} out={L(8, 0)} />
      <Note x={1000} y={435} start={L(6, 0.5)} size={42} color={ODD} out={L(8, 0)}>every term is odd</Note>
      <Eq x={1000} y={510} tex="k \text{ even} \Rightarrow k+1 \text{ is odd}" size={50} start={L(7, 0.2)} out={L(8, 0)} />
      <Note x={1000} y={600} start={L(7, 0.6)} size={42} color={ODD} out={L(8, 0)}>odd count of odd terms: odd sum</Note>
      {/* line 8 */}
      <Eq x={100} y={190} tex="n = 2^{\text{any}} \times (\text{odd primes})^{\text{even}}" size={68} start={L(8, 0.1)} />
      {/* line 9 */}
      <Boxed x={100} y={370} start={L(9, 0.15)} tex="n = k^2 \quad\text{or}\quad n = 2k^2" size={62} />
      <Check x={100} y={540} start={L(9, 0.6)}>Same count: 75</Check>
      {/* line 10 */}
      <Fade start={L(10, 0.15)} style={{ left: 100, top: 690, background: C.card, border: `5px solid ${VIO}`, borderRadius: 26, padding: '14px 36px', fontSize: 44, fontWeight: 800, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
        <span style={{ color: VIO }}>Pick it when</span> you know the formula and odd or even is all you need
      </Fade>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, start, head, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 335, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.15)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: -26, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X1 = 80;
  const X2 = 980;
  const Y1 = 135;
  const Y2 = 495;
  return (
    <>
      {/* A */}
      <TrapCard x={X1} y={Y1} start={L(0, 0.0)} head="Choice A · 44">
        <Note x={30} y={42} start={L(0, 0.2)} size={36}>squares only:</Note>
        <Eq x={30} y={90} tex="1^2, 2^2, \ldots, 44^2" size={46} start={L(0, 0.3)} />
        <Note x={30} y={185} start={L(0, 0.55)} size={36} color={RED}>missed doubles:</Note>
        <ChipRow x={30} y={235} w={800} gap={12}>
          {[2, 8, 18].map((v, i) => (
            <Chip key={v} start={L(0, 0.62 + 0.1 * i)} kind="vio" size={48}>{v}</Chip>
          ))}
        </ChipRow>
      </TrapCard>
      {/* B */}
      <TrapCard x={X2} y={Y1} start={L(1, 0.0)} head="Choice B · 62">
        <Note x={30} y={42} start={L(1, 0.2)} size={36}>cutoff 31 for both lists:</Note>
        <Eq x={30} y={90} tex="31 + 31 = 62" size={52} start={L(1, 0.45)} color={RED} />
        <ChipRow x={30} y={200} w={800} gap={14}>
          <Chip start={L(2, 0.15)} kind="plain" strike={L(2, 0.35)} size={44}><Tex tex="\text{squares} \le 31^2" size={44} /></Chip>
          <Chip start={L(2, 0.55)} kind="ok" size={44}><Tex tex="\text{squares} \le 44^2" size={44} color="#fff" /></Chip>
        </ChipRow>
      </TrapCard>
      {/* C */}
      <TrapCard x={X1} y={Y2} start={L(3, 0.0)} head="Choice C · 74">
        <Note x={30} y={42} start={L(3, 0.25)} size={36}>skip n = 1:</Note>
        <Eq x={30} y={90} tex="75 - 1 = 74" size={52} start={L(3, 0.55)} color={RED} />
        <Eq x={30} y={165} tex="\sigma(1) = 1" size={50} start={L(4, 0.15)} />
        <Tag x={320} y={167} start={L(4, 0.4)} color={ODD} size={40}>odd</Tag>
        <Note x={480} y={177} start={L(4, 0.15)} size={36}>(only divisor: 1)</Note>
        <Eq x={30} y={235} tex="1 = 1^2" size={52} start={L(4, 0.65)} color={ODD} />
      </TrapCard>
      {/* E */}
      <TrapCard x={X2} y={Y2} start={L(5, 0.0)} head="Choice E · 76">
        <Note x={30} y={42} start={L(5, 0.15)} size={36}>one extra double:</Note>
        <Eq x={30} y={90} tex="44 + 32 = 76" size={52} start={L(5, 0.3)} color={RED} />
        <Eq x={30} y={200} tex="2 \times 32^2 = 2048 > 2024" size={46} start={L(5, 0.6)} color={RED} />
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCards x={100} y={220} w={1720} size={56} defAt={L(0, 0.1)} qAt={L(0, 0.4)} range="1 \le n \le 500" />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCards x={100} y={160} w={1200} size={42} defAt={-20} qAt={-20} range="1 \le n \le 500" />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const XL = 100;
  const XR = 1010;
  const ans = L(3, 0.8);
  return (
    <>
      <Fade start={L(0, 0.0)} style={{ left: XL, top: 140 }}>
        <Pill x={0} y={0} color={ODD} style={{ position: 'relative' }}>squares</Pill>
      </Fade>
      <Eq x={XL} y={240} tex="22^2 = 484 \le 500" size={54} start={L(0, 0.35)} />
      <Mk x={XL + 690} y={236} ok start={L(0, 0.6)} size={60} />
      <Eq x={XL} y={350} tex="23^2 > 500" size={54} start={L(0, 0.75)} color={RED} />
      <Mk x={XL + 690} y={346} ok={false} start={L(0, 0.9)} size={60} />
      <Badge x={XL} y={480} tex="1^2, \ldots, 22^2" n={22} start={L(1, 0.1)} color={ODD} soft="rgba(12,194,129,0.12)" />
      <Fade start={L(1, 0.45)} style={{ left: XR, top: 140 }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative' }}>doubles 2k²</Pill>
      </Fade>
      <Eq x={XR} y={240} tex="2k^2 \le 500 \Rightarrow k^2 \le 250" size={50} start={L(1, 0.6)} />
      <Eq x={XR} y={350} tex="15^2 = 225 \le 250" size={54} start={L(2, 0.25)} />
      <Mk x={XR + 650} y={346} ok start={L(2, 0.45)} size={60} />
      <Eq x={XR} y={450} tex="16^2 = 256 > 250" size={54} start={L(2, 0.6)} color={RED} />
      <Mk x={XR + 650} y={446} ok={false} start={L(2, 0.8)} size={60} />
      <Badge x={XR} y={560} tex="2\cdot1^2, \ldots, 2\cdot15^2" n={15} start={L(3, 0.1)} color={VIO} soft={VIO_SOFT} />
      <Eq x={XL} y={700} tex="22 + 15 =" size={84} start={L(3, 0.45)} />
      <Pop x={XL + 640} y={680} start={ans} size={150}>37</Pop>
      <Chime start={L(3, 1.0) - 6} />
      <Confetti x={XL + 555} y={755} start={ans} seed={5} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.1)} style={{ left: 140, top: 160, fontSize: 44, fontWeight: 800, color: C.muted }}>odd divisors pair up, unless there is a middle one</Fade>
      <ArcPanel xs={[600, 900, 1200]} y={500} vals={[1, 3, 9]} nodeAt={L(0, 0.2)} arcs={[{ a: 0, b: 2, start: L(0, 0.5) }]} loops={[{ i: 1, start: L(0, 0.7) }]} hl={{ i: 1, at: L(0, 0.8) }} />
      <Boxed x={160} y={640} start={L(1, 0.3)} tex="\sigma(n)\text{ odd} \iff n = k^2 \text{ or } n = 2k^2" size={62} />
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-list': List,
  'sol1-parity': Parity,
  'sol1-shape': Shape,
  count: Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the two hook cards, large. No answer, no choices.
const ThumbCard: React.FC<{ n: number; divs: number[]; sum: number; odd: boolean }> = ({ n, divs, sum, odd }) => {
  const col = odd ? ODD : GREY;
  return (
    <div style={{ width: 640, height: 262, boxSizing: 'border-box', background: C.card, border: `8px solid ${col}`, borderRadius: 32, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', padding: '0 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1 }}>{n}</div>
        <div style={{ background: col, color: '#fff', borderRadius: 999, padding: '2px 32px', fontSize: 64, fontWeight: 900 }}>{odd ? 'ODD' : 'EVEN'}</div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
        {divs.map((d) => (
          <div key={d} style={{ background: '#eef0f6', borderRadius: 12, padding: '4px 11px', fontSize: 42, fontWeight: 800 }}>{d}</div>
        ))}
        <div style={{ fontSize: 66, fontWeight: 900, color: col, marginLeft: 8 }}>= {sum}</div>
      </div>
    </div>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', <span style={{ color: VIO }}>Wins?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <ThumbCard n={18} divs={[1, 2, 3, 6, 9, 18]} sum={39} odd />
      <div style={{ fontSize: 76, fontWeight: 900, color: C.muted, lineHeight: 1 }}>vs</div>
      <ThumbCard n={20} divs={[1, 2, 4, 5, 10, 20]} sum={42} odd={false} />
    </div>
  </ThumbFrame>
);

export type { Scene };
