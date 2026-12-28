import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-even-n-odd-divisor-sum';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (after an optional phrase). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const t = toks(after);
    for (let k = 0; k + t.length <= ws.length; k++) {
      if (t.every((x, j) => ws[k + j][0] === x)) { cur = k + t.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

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

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, children }) => (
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

// ---------- hook cards (intro, thumb) ----------
const HookCard: React.FC<{ x: number; y: number; n: number; divs: number[]; sum: number; odd: boolean; chipAt: number[]; sumAt: number; tagAt: number }> = ({ x, y, n, divs, sum, odd, chipAt, sumAt, tagAt }) => {
  const f = useCurrentFrame();
  const col = odd ? ODD : GREY;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600, height: 500, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${f >= tagAt ? col : C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, -30) }}>
      <div style={{ position: 'absolute', left: 0, top: 14, width: '100%', textAlign: 'center', fontSize: 120, fontWeight: 900 }}>{n}</div>
      <div style={{ position: 'absolute', left: 2, top: 200, width: 584, display: 'flex', gap: 7, justifyContent: 'center' }}>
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

const HookCards: React.FC<{ scene: Scene }> = ({ scene }) => {
  const w = (ph: string, skip = 0, off = 0) => wf(scene, 0, ph, skip, off);
  const c1 = w("eighteen's");
  const c2 = w("twenty's");
  return (
    <>
      <HookCard x={300} y={200} n={18} divs={[1, 2, 3, 6, 9, 18]} sum={39} odd chipAt={[0, 1, 2, 3, 4, 5].map((i) => c1 + 5 * i)} sumAt={w('thirty nine')} tagAt={w('thirty nine', 1, 6)} />
      <HookCard x={1020} y={200} n={20} divs={[1, 2, 4, 5, 10, 20]} sum={42} odd={false} chipAt={[0, 1, 2, 3, 4, 5].map((i) => c2 + 4 * i)} sumAt={w('forty two')} tagAt={w('forty two', 1, 6)} />
    </>
  );
};

// ---------- question cards ----------
const QBox: React.FC<{ x: number; y: number; w: number; size: number; children: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
);

/** The prompt in two parts: "even positive integers n <= 1000" at aAt, the rest at bAt. */
const QCards: React.FC<{ x?: number; y?: number; w?: number; size?: number; aAt?: number; bAt?: number; marks?: [number, number, number] }> = ({ x = 100, y = 130, w = 1720, size = 52, aAt = 0, bAt = 0, marks = [99999, 99999, 99999] }) => {
  const f = useCurrentFrame();
  const a = ease(f, aAt, 10);
  const b = ease(f, bAt, 10);
  return (
    <QBox x={x} y={y} w={w} size={size}>
      <span style={{ opacity: a }}>
        For how many <Mark on={marks[2]}>even</Mark> positive integers <Tex tex="n \le 1000" size={size + 4} />
      </span>
      <span style={{ opacity: b }}>
        {' '}is the <Mark on={marks[0]}>sum of the positive divisors</Mark> of <Tex tex="n" size={size + 4} /> <Mark on={marks[1]}>odd</Mark>?
      </span>
    </QBox>
  );
};

const QVariant: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={fadeUp(f, start)}>
      <QBox x={x} y={y} w={w} size={size}>
        For how many even <Tex tex="n \le 400" size={size + 4} /> is the sum of the divisors of <Tex tex="n" size={size + 4} /> odd?
      </QBox>
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; readAt?: (i: number) => number; hl?: number; hlAt?: number }> = ({ x, y, start, readAt, hl, hlAt = 99999 }) => {
  const f = useCurrentFrame();
  const vals = [15, 22, 31, 37, 53];
  const p = ease(f, hlAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const on = hl === i ? p : 0;
        const rd = readAt ? pulse(f, readAt(i), readAt(i) + 34) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: rd > 0 ? `${Math.round(6 * rd)}px solid ${VIO}` : undefined, transform: `scale(${1 + 0.12 * on})` }}>
            <span style={{ color: on > 0 ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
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
          <Fade key={k} start={l.start + 10} style={{ left: xs[l.i] - 130, top: y + r + 8, width: 260, textAlign: 'center' }}>
            <Tex tex={l.label} size={48} />
          </Fade>
        ) : null,
      )}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <HookCards scene={scene} />
    <Fade start={wf(scene, 1, 'odd sums')} style={{ left: 925, top: 360, fontSize: 130, fontWeight: 900, color: GOLD }}>?</Fade>
    <Fade start={wf(scene, 1, 'how rare')} style={{ left: 300, top: 732, fontSize: 56, fontWeight: 900 }}>
      Even numbers up to 1000: how <span style={{ color: ODD }}>rare</span> is an odd sum?
    </Fade>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const at2 = (k: string) => wf(scene, 2, `choice ${k}`);
  const at3 = (k: string) => wf(scene, 3, `choice ${k}`);
  return (
    <>
      <QCards aAt={wf(scene, 0, 'even positive')} bAt={wf(scene, 1, 'for how many')} />
      <ChoiceRow x={100} y={440} start={(i) => 10 + 4 * i} readAt={(i) => (i < 3 ? at2('abc'[i]) : at3('de'[i - 3]))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCards aAt={-20} bAt={-20} marks={[wf(scene, 1, 'add up'), wf(scene, 2, 'are odd', 1), wf(scene, 1, 'each even', 1)]} />
    <Eq x={100} y={375} tex="\sigma(n) = \text{sum of the positive divisors of } n" size={58} start={wf(scene, 1, 'sigma of n')} />
    <Eq x={100} y={485} tex="2,\ 4,\ 6,\ \ldots,\ 1000" size={66} start={wf(scene, 2, 'checking')} />
    <Fade start={wf(scene, 2, 'five hundred')} style={{ left: 820, top: 480, fontSize: 72, fontWeight: 900 }}>
      <Tex tex="500" size={72} /> sums?
    </Fade>
    <Fade start={wf(scene, 2, 'no thanks')} style={{ left: 1240, top: 490 }}>
      <Pill x={0} y={0} color={RED} style={{ position: 'relative', fontSize: 52 }}>No thanks!</Pill>
    </Fade>
    <ChoiceRow x={100} y={655} start={() => -20} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCards x={100} y={122} w={1300} size={48} aAt={-20} bAt={-20} />
    <ChoiceRow x={100} y={470} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={592} tick={TICK} />
  </>
);

// ---- sol1-list ----
const ORDER = [1, 2, 4, 8, 9, 16, 18];
const SQUARES = [1, 4, 9, 16];
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const lit1 = sq(scene, 1, 'one two four eight nine sixteen eighteen', 'them');
  const litAt = (n: number) => lit1[ORDER.indexOf(n)];
  const evenAt = L(3, 0.1);
  const EVEN = [2, 4, 8, 16, 18];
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
            <div key={n} style={{ position: 'absolute', left: 100 + col * 122, top: 160 + row * 112, width: 110, height: 100, borderRadius: 18, background: idx >= 0 ? bg2 : C.card, color: idx >= 0 && lit > 0.5 ? '#fff' : C.ink, border: `3px solid ${idx >= 0 && lit > 0.5 ? bd : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${1 + 0.12 * lift})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, L(0, 0.2 + 0.02 * k), 10), opacity: ease(f, L(0, 0.2 + 0.02 * k), 10) * (idx < 0 && f >= L(2, 0.05) ? 0.35 : 1) * (n === 1 || n === 9 ? 1 - 0.7 * ease(f, evenAt, 12) : 1), outline: EVEN.includes(n) ? `${Math.round(8 * ease(f, evenAt, 12))}px solid ${GOLD}` : undefined }}>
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
      <Fade start={L(2, 0.08)} style={{ left: 820, top: 318, fontSize: 48, fontWeight: 900, color: ODD }}>squares</Fade>
      <ChipRow x={820} y={385} w={1040} gap={14}>
        {[1, 2, 3, 4].map((k, i) => (
          <div key={k} style={{ opacity: k % 2 ? 1 - 0.7 * ease(f, evenAt, 12) : 1 }}>
            <Chip start={L(2, 0.1 + 0.07 * i)} kind="ok" size={48}>
              <Tex tex={`${k * k} = ${k}^2`} size={48} color="#fff" />
            </Chip>
          </div>
        ))}
      </ChipRow>
      <Fade start={L(2, 0.55)} style={{ left: 820, top: 508, fontSize: 48, fontWeight: 900, color: VIO }}>twice a square</Fade>
      <ChipRow x={820} y={575} w={1040} gap={14}>
        {[1, 2, 3].map((k, i) => (
          <Chip key={k} start={L(2, 0.6 + 0.07 * i)} kind="vio" size={48}>
            <Tex tex={`${2 * k * k} = 2\\cdot${k}^2`} size={48} color="#fff" />
          </Chip>
        ))}
      </ChipRow>
      <Fade start={L(3, 0.3)} style={{ left: 820, top: 700, fontSize: 52, fontWeight: 900 }}>
        even: <span style={{ color: GOLD }}>2, 4, 8, 16, 18</span>
      </Fade>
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
      <Group out={L(2, 0)}>
        <Eq x={200} y={320} tex="\text{odd} + \text{odd} + \text{odd} = \text{odd}" size={64} start={L(1, 0.55)} color={ODD} />
        <Note x={1140} y={328} start={L(1, 0.55)} color={ODD}>odd count</Note>
        <Eq x={200} y={450} tex="\text{odd} + \text{odd} = \text{even}" size={64} start={L(1, 0.7)} color={GREY} />
        <Note x={1140} y={458} start={L(1, 0.7)}>even count</Note>
      </Group>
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
        {/* line 3 */}
        <Fade start={L(3, 0.05)} style={{ left: 100, top: 440, fontSize: 76, fontWeight: 900 }}>
          <Tex tex="36 =" size={76} />
        </Fade>
        <div style={{ position: 'absolute', left: 312, top: 440, opacity: 1 - 0.6 * slide, ...(f < L(3, 0.05) ? { display: 'none' } : {}) }}>
          <Tex tex="4 \times" size={76} color={GREY} />
          <div style={{ position: 'absolute', left: 0, top: 55, width: 135 * slide, height: 7, borderRadius: 4, background: GREY }} />
        </div>
        <Fade start={L(3, 0.05)} style={{ left: 466, top: 440 }}>
          <Tex tex="9" size={76} color={ODD} />
        </Fade>
        <Note x={406} y={545} start={L(3, 0.55)} size={48} color={ODD}>odd part = 9</Note>
        {/* line 5 */}
        <Eq x={100} y={700} tex="\sigma(36) = 91" size={76} start={wf(scene, 5, 'ninety one', 0, -6)} />
        <Tag x={640} y={694} start={wf(scene, 5, 'ninety one', 0, 8)} color={ODD} size={60}>ODD</Tag>
        <Note x={100} y={620} start={L(5, 0.05)} size={48} color={ODD}>3 odd divisors: an odd count</Note>
      </Group>
      {/* line 4 arcs */}
      <ArcPanel xs={[1100, 1400, 1700]} y={720} vals={[1, 3, 9]} nodeAt={L(3, 0.7)} out={L(6, 0)} arcs={[{ a: 0, b: 2, start: L(4, 0.3), label: '1 \\times 9 = 9' }]} loops={[{ i: 1, start: L(4, 0.62), label: '3\\times3=9' }]} hl={{ i: 1, at: L(4, 0.75) }} />
      {/* line 6: twelve */}
      <Eq x={100} y={310} tex="12 = 4 \times 3" size={76} start={L(6, 0.05)} out={L(7, 0)} />
      <Note x={100} y={415} start={L(6, 0.3)} size={48} color={ODD} out={L(7, 0)}>odd part = 3</Note>
      <ArcPanel xs={[1250, 1550]} y={470} vals={[1, 3]} nodeAt={L(6, 0.3)} out={L(7, 0)} arcs={[{ a: 0, b: 1, start: L(6, 0.45), label: '1 \\times 3 = 3' }]} />
      <Note x={100} y={560} start={L(6, 0.6)} size={48} color={C.muted} out={L(7, 0)}>one pair, an even count</Note>
      <Eq x={100} y={650} tex="\sigma(12)" size={76} start={L(6, 0.75)} out={L(7, 0)} />
      <Tag x={420} y={646} start={L(6, 0.85)} color={GREY} size={60} out={L(7, 0)}>EVEN</Tag>
      {/* line 7 */}
      <Fade start={L(7, 0.1)} out={L(8, 0.05)} style={{ left: 100, top: 330, background: C.card, border: `6px solid ${ODD}`, borderRadius: 28, padding: '18px 40px', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', whiteSpace: 'normal', width: 760, lineHeight: 1.35 }}>
        Only a perfect square has a middle divisor
      </Fade>
      <ArcPanel xs={[1100, 1400, 1700]} y={600} vals={[1, 3, 9]} nodeAt={L(7, 0.1)} out={L(8, 0.05)} arcs={[{ a: 0, b: 2, start: L(7, 0.1), label: undefined }]} loops={[{ i: 1, start: L(7, 0.1) }]} hl={{ i: 1, at: L(7, 0.4) }} />
      <Eq x={1300} y={640} tex="3 = \sqrt{9}" size={62} start={L(7, 0.5)} out={L(8, 0.05)} color={GOLD} />
      {/* line 8 */}
      <Boxed x={100} y={210} start={L(8, 0.2)} tex="\sigma(n)\text{ odd} \iff \text{odd part of } n \text{ is a perfect square}" size={58} />
      <Eq x={140} y={420} tex="36 = 4 \times \textcolor{#0cc281}{9}" size={70} start={L(8, 0.6)} />
      <Mk x={560} y={432} ok start={L(8, 0.6)} />
      <Eq x={140} y={570} tex="12 = 4 \times \textcolor{#ef4343}{3}" size={70} start={L(8, 0.75)} />
      <Mk x={560} y={592} ok={false} start={L(8, 0.75)} />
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
      <Note x={420} y={463} start={L(1, 0.12)} size={48} color={C.muted}>four twos</Note>
      <Mk x={720} y={455} ok start={L(1, 0.85)} size={56} />
      <Eq x={1000} y={330} tex="8 \times 9 = 2 \times 6^2" size={76} start={L(2, 0.4)} color={VIO} />
      <Eq x={1000} y={455} tex="8 = 2^3" size={58} start={L(2, 0.12)} />
      <Note x={1260} y={463} start={L(2, 0.12)} size={48} color={C.muted}>three twos</Note>
      <Mk x={1620} y={455} ok start={L(2, 0.85)} size={56} />
      <Boxed x={440} y={640} start={L(3, 0.2)} tex="n = \text{square} \quad\text{or}\quad n = 2 \times \text{square}" size={60} />
    </>
  );
};
// ---- count ----
const Badge: React.FC<{ x: number; y: number; tex: string; n: number; start: number; color: string; soft: string }> = ({ x, y, tex, n, start, color, soft }) => (
  <Fade start={start} style={{ left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, background: soft, border: `5px solid ${color}`, borderRadius: 26, padding: '10px 26px' }}>
    <Tex tex={tex} size={48} />
    <div style={{ fontSize: 56, fontWeight: 900, color }}>→</div>
    <div style={{ width: 96, height: 96, borderRadius: '50%', background: color, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  </Fade>
);

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const XL = 160;
  const XR = 1020;
  const ans = w(6, 'thirty seven');
  const dAt = w(6, 'choice d', 1);
  return (
    <>
      <Group out={L(5, 0)}>
        {/* doubles, left */}
        <Fade start={w(0, 'a double')} style={{ left: XL, top: 126 }}>
          <Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 48 }}>doubles 2k²</Pill>
        </Fade>
        <ChipRow x={XL} y={226} w={480} gap={12}>
          {[2, 8, 18].map((v, i) => (
            <Chip key={v} start={w(0, 'a double', 0, 24 + 8 * i)} kind="vio" size={48}>{v}</Chip>
          ))}
          <Fade start={w(0, 'a double', 0, 56)} style={{ position: 'relative', fontSize: 48, fontWeight: 900, color: VIO }}>…</Fade>
        </ChipRow>
        <Note x={XL + 420} y={236} start={w(0, 'every double is even')} color={ODD}>all even</Note>
        <Mk x={XL + 610} y={229} ok start={w(0, 'all pass')} size={56} />
        <Eq x={XL} y={320} tex="2k^2 \le 1000" size={54} start={w(1, 'two times')} />
        <Eq x={XL} y={410} tex="k^2 \le 500" size={54} start={w(1, 'five hundred', 0, -8)} />
        <Eq x={XL} y={500} tex="22^2 = 484" size={54} start={w(2, 'twenty two squared')} />
        <Mk x={XL + 400} y={496} ok start={w(2, 'eighty four', 1, 4)} size={60} />
        <Eq x={XL} y={590} tex="23^2 > 500" size={54} start={w(2, 'twenty three squared')} color={RED} />
        <Mk x={XL + 400} y={586} ok={false} start={w(2, 'too big', 1, 4)} size={60} />
        <Badge x={XL} y={690} tex="2\cdot1^2, \ldots, 2\cdot22^2" n={22} start={w(2, 'twenty two doubles', 1)} color={VIO} soft={VIO_SOFT} />
        {/* even squares, right */}
        <Fade start={w(3, 'even squares')} style={{ left: XR, top: 126 }}>
          <Pill x={0} y={0} color={ODD} style={{ position: 'relative', fontSize: 48 }}>even squares</Pill>
        </Fade>
        <Eq x={XR} y={234} tex="2^2, 4^2, 6^2, \ldots" size={54} start={w(3, 'two four six')} />
        <Eq x={XR} y={320} tex="30^2 = 900" size={54} start={w(4, 'thirty squared')} />
        <Mk x={XR + 400} y={316} ok start={w(4, 'nine hundred', 1, 4)} size={60} />
        <Eq x={XR} y={410} tex="32^2 > 1000" size={54} start={w(4, 'thirty two squared')} color={RED} />
        <Mk x={XR + 400} y={406} ok={false} start={w(4, 'too big', 1, 4)} size={60} />
        <Eq x={XR} y={500} tex="2, 4, 6, \ldots, 30" size={54} start={w(4, 'two up to thirty')} />
        <Eq x={XR} y={590} tex="30 \div 2 = 15" size={54} start={w(4, 'fifteen even', 0, -4)} />
        <Badge x={XR} y={690} tex="2^2, \ldots, 30^2" n={15} start={w(4, 'fifteen even', 1)} color={ODD} soft="rgba(12,194,129,0.12)" />
      </Group>
      {/* line 5: no overlap */}
      <Group out={L(6, 0)}>
        <Note x={560} y={230} start={w(5, 'no number')} color={C.ink}>no number is on both lists</Note>
        <Tag x={XL} y={340} start={w(5, 'squares have')} color={ODD} size={60}>even squares</Tag>
        <Note x={XL} y={470} start={w(5, 'even number')} color={ODD}>even number of 2s</Note>
        <Tag x={XR} y={340} start={w(5, 'doubles an')} color={VIO} size={60}>doubles</Tag>
        <Note x={XR} y={470} start={w(5, 'odd number')} color={VIO}>odd number of 2s</Note>
        <Fade start={w(5, 'odd number')} style={{ left: 790, top: 335, fontSize: 90, fontWeight: 900, color: RED }}>≠</Fade>
      </Group>
      {/* line 6: the answer */}
      <Fade start={w(6, 'twenty two plus')} style={{ left: 100, top: 250 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 64, fontWeight: 900 }}>
          <div style={{ background: VIO_SOFT, border: `5px solid ${VIO}`, borderRadius: 26, padding: '6px 28px', color: VIO }}>22 doubles</div>
          <span>+</span>
          <div style={{ background: 'rgba(12,194,129,0.14)', border: `5px solid ${ODD}`, borderRadius: 26, padding: '6px 28px', color: ODD }}>15 even squares</div>
          <span>=</span>
        </div>
      </Fade>
      <Pop x={1400} y={190} start={ans} size={240}>37</Pop>
      <Confetti x={1520} y={310} start={dAt} seed={11} />
      <Chime start={lineEnd(scene, 6)} />
      <ChoiceRow x={100} y={640} start={() => ans} hl={3} hlAt={dAt} />
    </>
  );
};

// ---- sol2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const f = useCurrentFrame();
  const t4 = L(4, 0);
  const t7 = L(7, 0);
  return (
    <>
      <Fade start={L(0, 0.1)} out={t4} style={{ left: 100, top: 140 }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 48 }}>A faster way: the formula</Pill>
      </Fade>
      <Group out={t4}>
        <Eq x={100} y={250} tex="n = 2^a \cdot 3^b \cdot 5^c \cdots" size={58} start={w(1, 'split n')} />
        <Eq x={100} y={350} tex="\sigma(n) = \sigma(2^a)\cdot\sigma(3^b)\cdot\sigma(5^c)\cdots" size={58} start={w(1, 'then sigma')} />
        <Eq x={100} y={470} tex="72 = 8 \times 9" size={58} start={w(2, 'seventy two')} />
        <Eq x={100} y={570} tex="\sigma(72) = (1+2+4+8)(1+3+9) = 15 \times 13" size={58} start={w(2, 'fifteen times')} />
        <Fade start={w(3, 'a product')} style={{ left: 100, top: 710, background: C.card, border: `5px solid ${ODD}`, borderRadius: 24, padding: '12px 34px', fontSize: 52, fontWeight: 700 }}>
          A product is odd only if <Mark on={w(3, 'every')}>EVERY</Mark> factor is odd
        </Fade>
      </Group>
      {/* line 4: powers of two */}
      <Fade start={L(4, 0.04)} out={t7} style={{ left: 100, top: 136, fontSize: 48, fontWeight: 900, color: C.muted }}>powers of 2</Fade>
      <ChipRow x={100} y={212} w={1200} gap={12} out={t7}>
        <Chip start={L(4, 0.2)} kind="ok" size={56}>1</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.3), 8) }}>+</span>
        <Chip start={L(4, 0.35)} kind="grey" size={56}>2</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.4), 8) }}>+</span>
        <Chip start={L(4, 0.45)} kind="grey" size={56}>4</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.5), 8) }}>+</span>
        <Chip start={L(4, 0.55)} kind="grey" size={56}>8</Chip>
        <span style={{ fontSize: 52, fontWeight: 900, opacity: ease(f, L(4, 0.6), 8) }}>+ ⋯</span>
      </ChipRow>
      <Fade start={w(4, 'the sum is odd', 2)} out={t7} style={{ left: 1000, top: 214 }}>
        <div style={{ background: ODD, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900 }}>always odd</div>
      </Fade>
      {/* line 5: powers of three */}
      <Fade start={L(5, 0.04)} out={t7} style={{ left: 100, top: 340, fontSize: 48, fontWeight: 900, color: C.muted }}>powers of 3</Fade>
      <Eq x={100} y={412} tex="1 + 3 = 4" size={64} start={w(5, 'one plus three is four')} out={t7} color={GREY} />
      <Tag x={640} y={407} start={w(5, 'even', 0, 0)} color={GREY} size={48} out={t7}>EVEN</Tag>
      <Eq x={100} y={520} tex="1 + 3 + 9 = 13" size={64} start={w(5, 'thirteen', 0, -40)} out={t7} color={ODD} />
      <Tag x={640} y={515} start={w(5, 'thirteen', 0, 4)} color={ODD} size={48} out={t7}>ODD</Tag>
      {/* line 6: any odd prime (right column) */}
      <Eq x={1000} y={340} tex="1 + p + p^2 + \cdots + p^k" size={56} start={w(6, 'for an odd prime')} out={t7} />
      <Note x={1000} y={435} start={w(6, 'every term is odd')} color={ODD} out={t7}>every term is odd</Note>
      <Eq x={1000} y={510} tex="k \text{ even} \Rightarrow k+1 \text{ is odd}" size={56} start={w(6, 'even exponent')} out={t7} />
      <Note x={1000} y={600} start={w(6, 'odd number of terms')} color={ODD} out={t7}>odd count of odd terms: odd sum</Note>
      {/* line 7 */}
      <Eq x={100} y={190} tex="n = 2^{\text{any}} \times (\text{odd primes})^{\text{even}}" size={68} start={w(7, 'so every')} />
      {/* line 8 */}
      <Note x={100} y={320} start={w(8, 'so n')} color={C.ink}>n is even, so at least one 2</Note>
      <Boxed x={100} y={410} start={w(8, 'even square')} tex="n = \text{even square} \quad\text{or}\quad n = 2 \times \text{square}" size={60} />
      <Fade start={w(8, 'thirty seven')} style={{ left: 100, top: 590 }}>
        <Check x={0} y={0} start={w(8, 'thirty seven')}><span style={{ fontSize: 56 }}>Same count: 37</span></Check>
      </Fade>
      {/* line 9 */}
      <Fade start={w(9, 'when would')} style={{ left: 100, top: 730, background: C.card, border: `5px solid ${VIO}`, borderRadius: 26, padding: '14px 36px', fontSize: 48, fontWeight: 800, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 336, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.15)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: 'absolute', right: 0, top: 0, background: RED, color: '#fff', borderRadius: '0 18px 0 24px', padding: '2px 24px', fontSize: 48, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const X1 = 80;
  const X2 = 980;
  const Y1 = 130;
  const Y2 = 486;
  const [a2, a8, a18] = sq(scene, 0, 'two eight eighteen', 'like');
  const [b4, b16] = sq(scene, 1, 'four sixteen', 'like');
  return (
    <>
      <TrapCard x={X1} y={Y1} start={w(0, 'choice a')} head="A · 15">
        <Note x={30} y={10} start={w(0, 'counts only')} color={C.ink}>even squares only:</Note>
        <Eq x={30} y={74} tex="2^2, 4^2, \ldots, 30^2" size={52} start={w(0, 'even squares')} />
        <Note x={30} y={164} start={w(0, 'it misses')} color={RED}>missed doubles:</Note>
        <ChipRow x={30} y={230} w={800} gap={12}>
          {[a2, a8, a18].map((s, i) => (
            <Chip key={i} start={s} kind="bad" size={48}>{[2, 8, 18][i]}</Chip>
          ))}
        </ChipRow>
      </TrapCard>
      <TrapCard x={X2} y={Y1} start={w(1, 'choice b')} head="B · 22">
        <Note x={30} y={10} start={w(1, 'only the doubles')} color={C.ink}>doubles only:</Note>
        <Eq x={30} y={74} tex="2\cdot1^2, 2\cdot2^2, \ldots, 2\cdot22^2" size={52} start={w(1, 'the doubles', 1)} />
        <Note x={30} y={164} start={w(1, 'it misses')} color={RED}>missed even squares:</Note>
        <ChipRow x={30} y={230} w={800} gap={12}>
          {[b4, b16].map((s, i) => (
            <Chip key={i} start={s} kind="bad" size={48}>{[4, 16][i]}</Chip>
          ))}
        </ChipRow>
      </TrapCard>
      <TrapCard x={X1} y={Y2} start={w(2, 'choice c')} head="C · 31">
        <Note x={30} y={10} start={w(2, 'every square')} color={C.ink}>every square, no doubles:</Note>
        <Eq x={30} y={74} tex={`\\textcolor{#ef4343}{1^2}, 2^2, \\textcolor{#ef4343}{3^2}, 4^2, \\ldots, \\textcolor{#ef4343}{31^2}`} size={52} start={w(2, 'every square')} />
        <Note x={30} y={200} start={w(2, 'odd ones too')} color={RED}>odd squares don't count</Note>
      </TrapCard>
      <TrapCard x={X2} y={Y2} start={w(3, 'choice e')} head="E · 53">
        <Note x={30} y={10} start={w(3, 'every square')} color={C.ink}>all squares, all doubles:</Note>
        <Eq x={30} y={74} tex="31 + 22 = 53" size={52} start={w(3, 'thirty one plus')} color={RED} />
        <ChipRow x={30} y={150} w={800} gap={14}>
          <Chip start={w(4, 'sixteen')} kind="plain" strike={w(4, 'we want')} size={48}><Tex tex="1^2, 3^2, \ldots, 31^2" size={48} /></Chip>
          <Fade start={w(4, 'sixteen')} style={{ position: 'relative', fontSize: 48, fontWeight: 800, color: RED }}>16 odd squares</Fade>
        </ChipRow>
        <Eq x={30} y={244} tex="53 - 16 = 37" size={52} start={w(4, 'fifty three minus')} color={ODD} />
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => (
  <QVariant x={100} y={260} w={1720} size={52} start={wf(scene, 0, 'your turn')} />
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QVariant x={100} y={160} w={1200} size={48} start={-20} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VA: SceneComponent = ({ scene }) => {
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const XL = 160;
  const XR = 1020;
  const ans = w(2, 'twenty four');
  return (
    <>
      <Fade start={w(0, 'for doubles')} style={{ left: XL, top: 140 }}>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 48 }}>doubles 2k²</Pill>
      </Fade>
      <Eq x={XL} y={235} tex="2k^2 \le 400" size={54} start={w(0, 'for doubles')} />
      <Eq x={XL} y={325} tex="k^2 \le 200" size={54} start={w(0, 'k squared')} />
      <Eq x={XL} y={415} tex="14^2 = 196" size={54} start={w(0, 'fourteen squared')} />
      <Mk x={XL + 400} y={411} ok start={w(0, 'ninety six', 1, 4)} size={60} />
      <Eq x={XL} y={505} tex="15^2 > 200" size={54} start={w(0, 'ninety six', 1, 18)} color={RED} />
      <Mk x={XL + 400} y={501} ok={false} start={w(0, 'ninety six', 1, 34)} size={60} />
      <Badge x={XL} y={595} tex="2\cdot1^2, \ldots, 2\cdot14^2" n={14} start={w(0, 'so fourteen doubles', 2)} color={VIO} soft={VIO_SOFT} />
      <Fade start={w(1, 'even squares')} style={{ left: XR, top: 140 }}>
        <Pill x={0} y={0} color={ODD} style={{ position: 'relative', fontSize: 48 }}>even squares</Pill>
      </Fade>
      <Eq x={XR} y={235} tex="2^2, 4^2, \ldots, 20^2" size={54} start={w(1, 'two squared')} />
      <Eq x={XR} y={325} tex="20^2 = 400" size={54} start={w(1, 'exactly four hundred')} />
      <Mk x={XR + 400} y={321} ok start={w(1, 'so it counts', 0, 4)} size={60} />
      <Note x={XR} y={415} start={w(1, 'so it counts')} color={ODD}>400 is included</Note>
      <Badge x={XR} y={505} tex="2^2, \ldots, 20^2" n={10} start={w(2, 'ten even squares', 1)} color={ODD} soft="rgba(12,194,129,0.12)" />
      <Eq x={XR} y={690} tex="14 + 10 =" size={84} start={w(2, 'fourteen plus ten')} />
      <Pop x={XR + 470} y={665} start={ans} size={140}>24</Pop>
      <Confetti x={XR + 540} y={735} start={ans} seed={5} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---- recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const w = (i: number, ph: string, skip = 0, off = 0) => wf(scene, i, ph, skip, off);
  const fade = ease(f, w(2, 'then keep'), 12);
  return (
    <>
      <Fade start={L(0, 0.1)} style={{ left: 140, top: 150, fontSize: 48, fontWeight: 800, color: C.muted }}>odd divisors pair up, unless there is a middle one</Fade>
      <ArcPanel xs={[600, 900, 1200]} y={450} vals={[1, 3, 9]} nodeAt={L(0, 0.2)} arcs={[{ a: 0, b: 2, start: L(0, 0.5) }]} loops={[{ i: 1, start: L(0, 0.7) }]} hl={{ i: 1, at: L(0, 0.8) }} />
      <Boxed x={160} y={560} start={w(1, 'so sigma')} tex="\sigma(n)\text{ odd} \iff n = k^2 \text{ or } n = 2k^2" size={62} />
      <ChipRow x={160} y={710} w={700} gap={12}>
        {[1, 4, 9, 16, 25, 36].map((v, i) => (
          <div key={v} style={{ opacity: v % 2 ? 1 - 0.75 * fade : 1 }}>
            <Chip start={w(1, 'square', 0, 20 + 6 * i)} kind="ok" size={48}>{v}</Chip>
          </div>
        ))}
      </ChipRow>
      <Fade start={w(2, 'then keep')} style={{ left: 820, top: 718, fontSize: 48, fontWeight: 900 }}>
        two lists: <span style={{ color: VIO }}>doubles</span>, <span style={{ color: ODD }}>even squares</span>
      </Fade>
      <SignOff start={L(3, 0.1)} text="See you at the next one!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail: the two hook cards, large, a "?" between. No answer, no ODD / EVEN tags.
const ThumbCard: React.FC<{ n: number; divs: number[]; sum: number }> = ({ n, divs, sum }) => (
  <div style={{ width: 640, height: 262, boxSizing: 'border-box', background: C.card, border: `8px solid ${C.line}`, borderRadius: 32, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', padding: '0 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 18 }}>
    <div style={{ fontSize: 104, fontWeight: 900, lineHeight: 1 }}>{n}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap' }}>
      {divs.map((d) => (
        <div key={d} style={{ background: '#eef0f6', borderRadius: 12, padding: '4px 11px', fontSize: 42, fontWeight: 800 }}>{d}</div>
      ))}
      <div style={{ fontSize: 66, fontWeight: 900, marginLeft: 8 }}>= {sum}</div>
    </div>
  </div>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot the', <>Rare <span style={{ color: RED }}>One</span></>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <ThumbCard n={18} divs={[1, 2, 3, 6, 9, 18]} sum={39} />
      <div style={{ fontSize: 90, fontWeight: 900, color: GOLD, lineHeight: 1 }}>?</div>
      <ThumbCard n={20} divs={[1, 2, 4, 5, 10, 20]} sum={42} />
    </div>
  </ThumbFrame>
);

export type { Scene };
