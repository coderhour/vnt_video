import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-treehouse-lock-code';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const NOW = -999; // "already on screen" start frame
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const PINK = '#e85d9e';
const LCOL: Record<string, string> = { A: '#0cc281', B: '#7b61ff', C: '#f5a524', D: '#3b82f6', E: PINK };

// ---------- word timing (words.json: frame of each spoken word relative to its line start) ----------
type Words = Record<string, [string, number][]>;
const flat = (s: Scene, i: number) => {
  const out: [string, number][] = [];
  for (const [w, fr] of (WORDS as unknown as Words)[`${s.id}:${i}`]) {
    for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, fr]);
  }
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`nth` = which occurrence, `skip` = word inside the phrase). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = flat(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order, starting behind phrase `after`. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = flat(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    let found = false;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; found = true; break; }
    }
    if (!found) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = flat(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};


// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A product on one row: first factor plain, the others as "× n" (balanced spacing); optional "= result" part. */
const prod = (ns: (string | number)[], ts: number[], res?: [string | number, number]): Part[] => [
  ...ns.map((n, i) => [(i ? T`{}\times ` : '') + n + (i === ns.length - 1 && res ? ' =' : ''), ts[i]] as Part),
  ...(res ? [[String(res[0]), res[1]] as Part] : []),
];

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, strike, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: -10, top: '50%', width: `calc(${ease(f, strike, 10) * 100}% + 20px)`, height: 10, borderRadius: 5, background: '#7a1010', transform: 'translateY(-50%) rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A code letter, always its own colour (never plain caption text). */
const LI: React.FC<{ l: string; size?: number }> = ({ l, size = 48 }) => (
  <span style={{ display: 'inline-block', background: LCOL[l], color: '#fff', borderRadius: 12, padding: '0 14px', margin: '0 2px', fontWeight: 900, fontSize: size, lineHeight: 1.25 }}>{l}</span>
);

// ---------- the lock strip ----------
type SS = [string, number, string?]; // text ('' = empty, '?' = unknown), start frame, optional colour
type ArcP = { start: number; color?: string; colors?: [number, string][]; op?: (f: number) => number; label?: string; arrow?: boolean };
type Hot = { i: number; start: number; color: string; end?: number };
const geo = (cx: number, y: number, s: number, gap: number) => {
  const w = 170 * s, h = 200 * s;
  const W = 4 * w + 3 * gap;
  const x0 = cx - W / 2;
  return { w, h, W, x0, xl: (i: number) => x0 + i * (w + gap), xc: (i: number) => x0 + i * (w + gap) + w / 2, y };
};
const Lock: React.FC<{
  cx: number; y: number; s?: number; gap?: number; slots?: SS[][]; counters?: SS[][]; neq?: number; arc?: ArcP; shackle?: number;
  band?: boolean; labels?: number; hot?: Hot[]; start?: number; end?: number; shackleH?: number;
}> = ({ cx, y, s = 1, gap = 64, slots, counters, neq, arc, shackle, band, labels, hot = [], start = NOW, end = INF, shackleH = 180 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = geo(cx, y, s, gap);
  const sl: SS[][] = slots ?? [[['', NOW]], [['', NOW]], [['', NOW]], [['', NOW]]];
  const H = 52 + 50 * s;
  const apexY = y - 1.05 * H;
  const arcColor = arc ? ([...(arc.colors ?? [])].filter(([t]) => f >= t).pop()?.[1] ?? arc.color ?? VIO) : VIO;
  const arcP = arc ? ease(f, arc.start, 22) : 0;
  const x0 = g.xc(0), x3 = g.xc(3);
  const sL = g.xl(0) + g.w * 0.12, sR = g.xl(3) + g.w * 0.88, sTop = y - shackleH, R = Math.min(110, (sR - sL) / 2 - 1);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {band && (
        <div style={{ position: 'absolute', left: 0, top: y - 34, width: 1920, height: g.h + 68, background: 'repeating-linear-gradient(90deg, rgba(205,160,100,0.20) 0 238px, rgba(150,100,50,0.16) 238px 244px)', borderTop: '4px solid rgba(150,100,50,0.18)', borderBottom: '4px solid rgba(150,100,50,0.18)' }} />
      )}
      {shackle !== undefined && f >= shackle && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, shackle, 12) }} width={1920} height={1080}>
          <path d={`M ${sL} ${y + 4} V ${sTop + R} A ${R} ${R} 0 0 1 ${sL + R} ${sTop} H ${sR - R} A ${R} ${R} 0 0 1 ${sR} ${sTop + R} V ${y + 4}`} fill="none" stroke="#a3abbd" strokeWidth={24} strokeLinecap="round" />
        </svg>
      )}
      {arc && f >= arc.start && (
        <>
          <svg style={{ position: 'absolute', left: 0, top: 0, clipPath: `inset(0 ${1920 - (x0 - 12 + (x3 - x0 + 24) * arcP)}px 0 0)`, opacity: arc.op ? arc.op(f) : 1 }} width={1920} height={1080}>
            <path d={`M ${x0} ${y - 3} C ${x0} ${y - 1.4 * H} ${x3} ${y - 1.4 * H} ${x3} ${y - 3}`} fill="none" stroke={arcColor} strokeWidth={9} strokeDasharray="20 14" strokeLinecap="round" />
            {arc.arrow && <polygon points={`${x3},${y + 2} ${x3 - 20},${y - 30} ${x3 + 20},${y - 30}`} fill={arcColor} />}
          </svg>
          <div style={{ position: 'absolute', left: (x0 + x3) / 2, top: apexY - 36, transform: `translateX(-50%) scale(${Math.min(1, pop(f, arc.start + 14))})`, background: C.bg, borderRadius: 999, padding: '0 16px', fontSize: 72, lineHeight: '84px', fontWeight: 900, color: arcColor, opacity: arc.op ? arc.op(f) : 1, whiteSpace: 'nowrap' }}>{arc.label ?? '≠'}</div>
        </>
      )}
      {[0, 1, 2, 3].map((i) => {
        const st = [...sl[i]].filter((a) => f >= a[1]).pop();
        const hh = hot.find((h) => h.i === i && f >= h.start && f < (h.end ?? INF));
        const t = st ? st[0] : '';
        const p = st ? ease(f, st[1], 7) : 1;
        const unknown = t === '?';
        const col = st && st[2] ? st[2] : unknown ? '#aeb4c6' : LCOL[t];
        return (
          <div key={i} style={{ position: 'absolute', left: g.xl(i), top: y, width: g.w, height: g.h, boxSizing: 'border-box', borderRadius: 22 * s + 6, background: NEU, border: `6px solid ${hh ? hh.color : '#cfd4e2'}`, boxShadow: hh ? `0 0 22px ${hh.color}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {t !== '' && (
              unknown
                ? <div style={{ fontSize: 120 * s, fontWeight: 900, color: col, opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>?</div>
                : <div style={{ width: '100%', height: '100%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120 * s, fontWeight: 900, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>
            )}
          </div>
        );
      })}
      {neq !== undefined && [0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: g.xl(i) + g.w, top: y + g.h / 2 - 34, width: gap, textAlign: 'center', fontSize: 72, lineHeight: '84px', fontWeight: 900, color: RED, opacity: ease(f, neq + i * 4, 8), transform: `scale(${Math.min(1, pop(f, neq + i * 4))})` }}>≠</div>
      ))}
      {counters && counters.map((cl, i) => {
        const st = [...cl].filter((a) => f >= a[1]).pop();
        if (!st) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: g.xc(i) - 60, top: y + g.h + 6, width: 120, textAlign: 'center', fontSize: 64, lineHeight: '80px', fontWeight: 900, color: st[2] ?? GRN, transform: `scale(${Math.min(1.1, pop(f, st[1]))})`, opacity: ease(f, st[1], 6) }}>{st[0]}</div>
        );
      })}
      {labels !== undefined && ['1st', '2nd', '3rd', '4th'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: g.xc(i) - 70, top: y + g.h + 10, width: 140, textAlign: 'center', fontSize: 48, lineHeight: '60px', fontWeight: 800, color: C.muted, opacity: ease(f, labels + i * 3, 8) }}>{t}</div>
      ))}
    </div>
  );
};

/** Letter chips (the tray). `grey` = letters struck out from a frame on. */
const Tray: React.FC<{ cx: number; y: number; size?: number; letters?: string[]; starts?: number[]; start: number; end?: number; grey?: [string[], number][] }> = ({
  cx, y, size = 100, letters = ['A', 'B', 'C', 'D'], starts, start, end = INF, grey = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gap = 22;
  const W = letters.length * size + (letters.length - 1) * gap;
  const gl = [...grey].filter(([, t]) => f >= t).pop();
  return (
    <div style={{ position: 'absolute', left: cx - W / 2, top: y, width: W, height: size, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7) }}>
      {letters.map((l, i) => {
        const st = starts ? starts[i] : start + i * 3;
        const g = gl ? gl[0].includes(l) : false;
        const gt = gl ? gl[1] : 0;
        const p = Math.min(1, pop(f, st));
        return (
          <div key={l} style={{ position: 'relative', width: size, height: size, boxSizing: 'border-box', borderRadius: 22, background: g ? '#cfd4e2' : LCOL[l], color: '#fff', fontSize: Math.max(48, size * 0.62), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 6) * (g ? 0.55 : 1), transform: `scale(${p})`, boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>
            {l}
            {g && <div style={{ position: 'absolute', left: -6, top: size / 2 - 5, width: (size + 12) * ease(f, gt, 8), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-35deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and the five value chips (no letters on the chips) ----------
const MarkReg: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 400 }}>
      {children}
    </span>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <MarkReg on={on}>{children}</MarkReg>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 400, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Lily makes a code of {mk(m1, '4 letters in a row')}, each {mk(m2, <><LI l="A" size={sz} />, <LI l="B" size={sz} />, <LI l="C" size={sz} /> or <LI l="D" size={sz} /></>)}.
      {' '}Letters {mk(m3, 'next to each other must be different')}, and {mk(m4, 'the first and last letters must also be different')}. How many codes can she make?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start: number }> = ({ x = 60, y = 150, w, sz, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      4-letter code, letters <LI l="A" size={sz} />–<LI l="E" size={sz} />. Neighbors differ; first ≠ last. How many codes?
    </div>
  );
};
const CHOICES = ['24', '72', '81', '84', '108'];
const ChoiceRow: React.FC<{ y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; x?: number }> = ({ y, size, pulses = [], greenAt = INF, start = 0, end = INF, x }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? 0, width: x === undefined ? 1920 : undefined, top: y, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const CODES = ['ABAC', 'BCDA', 'CDBA', 'DABC', 'ADCB', 'BDAC', 'CADB'];
const Intro: SceneComponent = ({ scene }) => {
  const slots: SS[][] = [0, 1, 2, 3].map((i) => {
    const a: SS[] = [['?', NOW]];
    for (let k = 0; k < 11; k++) a.push([CODES[k % CODES.length][i], 26 + k * 8 + i * 2]);
    a.push(['?', 124 + i * 3]);
    return a;
  });
  const guess = wf(scene, 0, 'guess');
  return (
    <>
      <Lock cx={960} y={400} s={1.2} slots={slots} shackle={0} band shackleH={190} />
      <Tray cx={960} y={700} start={6} />
      <Label x={1500} y={470} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'four letter')}>4 letters</Label>
      <Chip x={1560} y={700} center start={guess} color={VIO} size={60}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = wf(scene, 3, 'twenty four');
  const pulses = [c, wf(scene, 3, 'seventy two'), wf(scene, 3, 'eighty one'), wf(scene, 3, 'eighty four'), wf(scene, 3, 'one hundred eight')];
  const unk: SS[][] = [0, 1, 2, 3].map(() => [['?', NOW]]);
  return (
    <>
      <Lock cx={960} y={400 - 215 * k} s={1.2 - 0.6 * k} slots={unk} band neq={wf(scene, 2, 'differ')}
        arc={{ start: wf(scene, 2, 'first and last') }} />
      <QCard y={350} w={1800} sz={50} m1={wf(scene, 1, 'four letters')} m2={wf(scene, 1, 'a b c or d')} m3={wf(scene, 2, 'next to each other')} m4={wf(scene, 2, 'first and last')} />
      <ChoiceRow y={640} size={56} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const a0 = sq(scene, 0, 'a b a c', 'code');
  const a1 = sq(scene, 1, 'a b c a', 'code');
  const slots: SS[][] = [
    [['A', a0[0]], ['A', a1[0]]],
    [['B', a0[1]], ['B', a1[1]]],
    [['A', a0[2]], ['C', a1[2]]],
    [['C', a0[3]], ['A', a1[3]]],
  ];
  const f = useCurrentFrame();
  const g = geo(960, 290, 1, 64);
  const bx0 = g.xc(0), bx2 = g.xc(2);
  const bOp = ease(f, a0[3], 8) * (1 - ease(f, L1 - 8, 8));
  return (
    <>
      <Lock cx={960} y={290} s={1} slots={slots} labels={a0[0] - 20}
        arc={{ start: wf(scene, 1, 'first and last'), colors: [[a1[3], RED]] }} />
      <Tray cx={960} y={610} start={0} />
      {/* L1: the two A's are not neighbors */}
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: bOp }} width={1920} height={1080}>
        <path d={`M ${bx0} ${286} V ${244} H ${bx2} V ${286}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={(bx0 + bx2) / 2} y={176} size={48} color={GRN} start={a0[3]} end={L1 - 6}>not neighbors</Label>
      <Chip x={960} y={735} center start={wf(scene, 0, 'allowed')} end={L1} color={OK} size={52}>✓ allowed</Chip>
      <Chip x={960} y={735} center start={wf(scene, 1, 'not allowed')} color={RED} size={52}>✗ not allowed</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} sz={48} y={160} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: setup ----------
const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y0 = 220, s = 0.9;
  const g = geo(960, y0, s, 64);
  const yb = y0 + g.h;
  const t = {
    c1: wf(scene, 0, 'four choices'),
    a1: wf(scene, 1, 'differ'), c2: wf(scene, 1, 'three'),
    a2: wf(scene, 2, 'differs'), c3: wf(scene, 2, 'three choices'), q4: wf(scene, 2, 'fourth'),
    a3: wf(scene, 3, 'third'), a4: wf(scene, 3, 'and the first'), tag: wf(scene, 3, 'same letter'),
  };
  const counters: SS[][] = [[['4', t.c1]], [['3', t.c2]], [['3', t.c3]], []];
  const slots: SS[][] = [[['', NOW]], [['', NOW]], [['', NOW]], [['', NOW], ['?', t.q4, AMB]]];
  // arrows below the counters: slot j -> slot i (j > i)
  const Arrow = ({ from, to, start, color = VIO, lab = '≠', down = 110 }: { from: number; to: number; start: number; color?: string; lab?: string; down?: number }) => {
    const x1 = g.xc(from) - 26, x2 = g.xc(to) + 26, ya = yb + 90;
    const p = ease(f, start, 16);
    if (f < start) return null;
    const mid = (x1 + x2) / 2;
    return (
      <>
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080}>
          <path d={`M ${x1} ${ya} Q ${mid} ${ya + down * 1.6} ${x2 + 8} ${ya + 8}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
          <polygon points={`${x2},${ya - 4} ${x2 + 6},${ya + 30} ${x2 + 32},${ya + 8}`} fill={color} />
        </svg>
        <div style={{ position: 'absolute', left: mid, top: ya + down * 0.8 - 8, transform: `translateX(-50%) scale(${Math.min(1, pop(f, start + 6))})`, background: C.bg, padding: '0 10px', fontSize: 72, lineHeight: '84px', fontWeight: 900, color, opacity: p }}>{lab}</div>
      </>
    );
  };
  return (
    <>
      <Lock cx={960} y={y0} s={s} slots={slots} counters={counters} arc={{ start: t.a4, op: (ff) => 0.55 * ease(ff, t.a4, 14) }} />
      <Arrow from={1} to={0} start={t.a1} />
      <Arrow from={2} to={1} start={t.a2} />
      <Arrow from={3} to={2} start={t.a3} />
      <Chip x={g.xc(1)} y={yb + 300} center start={t.tag} color={AMB} soft size={52}>same letter?</Chip>
    </>
  );
};

// ---------- solution 1: the two cases ----------
type CT = { hdr: number; a: number[]; link: number; tray: number; grey: number; c1: number; c2: number; c3: number; c4: number; row: number[] };
const STATIC1: CT = { hdr: NOW, a: [NOW, NOW, NOW], link: NOW, tray: NOW, grey: NOW, c1: NOW, c2: NOW, c3: NOW, c4: NOW, row: [NOW, NOW, NOW, NOW, NOW] };
type CT2 = { hdr: number; a: number[]; tray: number; grey1: number; grey2: number; c1: number; c2: number; c3: number; c4: number; row: number[] };
const STATIC2: CT2 = { hdr: NOW, a: [NOW, NOW, NOW], tray: NOW, grey1: NOW, grey2: NOW, c1: NOW, c2: NOW, c3: NOW, c4: NOW, row: [NOW, NOW, NOW, NOW, NOW] };
const CY = 310; // mini strip top
const Case1: React.FC<{ t: CT }> = ({ t }) => {
  const cx = 480;
  const g = geo(cx, CY, 0.6, 64);
  const slots: SS[][] = [[['', NOW], ['A', t.a[0]]], [['', NOW], ['B', t.a[1]]], [['', NOW], ['A', t.a[2]]], [['?', NOW, AMB]]];
  const counters: SS[][] = [[['4', t.c1]], [['3', t.c2]], [['1', t.c3]], [['3', t.c4]]];
  const f = useCurrentFrame();
  const x0 = g.xc(0), x2 = g.xc(2);
  return (
    <>
      <Label x={cx} y={140} size={56} weight={900} color={GRN} start={t.hdr}>1st case: 3rd = 1st</Label>
      <Lock cx={cx} y={CY} s={0.6} slots={slots} counters={counters} start={t.hdr} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, t.link, 10) }} width={1920} height={1080}>
        <path d={`M ${x0} ${CY - 6} V ${CY - 46} H ${x2} V ${CY - 6}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x0 + x2) / 2, top: CY - 46 - 33, transform: 'translateX(-50%)', background: C.bg, padding: '0 14px', fontSize: 56, lineHeight: '66px', fontWeight: 900, color: GRN, opacity: ease(f, t.link, 10) }}>=</div>
      <Tray cx={cx} y={535} size={80} start={t.tray} grey={[[['A'], t.grey]]} />
      <EqSplit x={cx} y={665} center size={56} lastColor={OK}
        parts={prod([4, 3, 1, 3], t.row.slice(0, 4), [36, t.row[4]])} />
    </>
  );
};
const Case2: React.FC<{ t: CT2 }> = ({ t }) => {
  const cx = 1440;
  const slots: SS[][] = [[['A', t.a[0]]], [['B', t.a[1]]], [['C', t.a[2]]], [['?', NOW, AMB]]];
  const counters: SS[][] = [[['4', t.c1]], [['3', t.c2]], [['2', t.c3]], [['2', t.c4]]];
  return (
    <>
      <Label x={cx} y={140} size={56} weight={900} color={VIO} start={t.hdr}>2nd case: 3rd is new</Label>
      <Lock cx={cx} y={CY} s={0.6} slots={slots} counters={counters} start={t.hdr} />
      <Tray cx={cx} y={535} size={80} start={t.tray} grey={[[['A', 'B'], t.grey1], [['A', 'C'], t.grey2]]} />
      <EqSplit x={cx} y={665} center size={56} lastColor={OK}
        parts={prod([4, 3, 2, 2], t.row.slice(0, 4), [48, t.row[4]])} />
    </>
  );
};
const Divider: React.FC<{ start: number; top?: number; h?: number }> = ({ start, top = 150, h = 640 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 957, top, width: 6, height: h * ease(f, start, 20), borderRadius: 3, background: C.line }} />;
};

const case1T = (scene: Scene): CT => {
  const [a0, a1, a2] = sq(scene, 0, 'a b a', 'like');
  return {
    hdr: wf(scene, 0, 'first case'), a: [a0, a1, a2], link: a2 + 4,
    tray: wf(scene, 1, 'fourth'), grey: wf(scene, 1, 'dodges'),
    c1: wf(scene, 2, 'four'), c2: wf(scene, 2, 'three'), c3: wf(scene, 1, 'one choice'), c4: wf(scene, 1, 'gets three', 0, 1),
    row: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'one'), wf(scene, 2, 'three', 1), wf(scene, 2, 'thirty six')],
  };
};
const case2T = (scene: Scene): CT2 => {
  const [a0, a1, a2] = sq(scene, 0, 'a b c', 'like');
  return {
    hdr: wf(scene, 0, 'second case'), a: [a0, a1, a2],
    tray: wf(scene, 0, "it can't"), grey1: wf(scene, 0, 'first two', 0, 1), grey2: wf(scene, 1, 'a and c'),
    c1: wf(scene, 2, 'four'), c2: wf(scene, 2, 'three'), c3: wf(scene, 0, 'so two', 0, 1), c4: wf(scene, 1, 'leaves two', 0, 1),
    row: [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'two'), wf(scene, 2, 'two', 1), wf(scene, 2, 'forty eight')],
  };
};
const Case1Scene: SceneComponent = ({ scene }) => (
  <>
    <Divider start={0} top={140} h={660} />
    <Case1 t={case1T(scene)} />
  </>
);
const Case2Scene: SceneComponent = ({ scene }) => (
  <>
    <Divider start={NOW} />
    <Case1 t={STATIC1} />
    <Case2 t={case2T(scene)} />
  </>
);

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const so = wf(scene, 0, 'so we add');
  const k = ease(f, so, 26);
  const plus = wf(scene, 0, 'plus');
  const eq = wf(scene, 0, 'lily can');
  const fill = L2 + 2;
  const sz = 110;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, so + 6, 14) }}>
        <Divider start={NOW} />
        <Case1 t={STATIC1} />
        <Case2 t={STATIC2} />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 330, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 34, fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, so, 6) }}>
        <span style={{ color: OK, transform: `translate(${(1 - k) * -200}px, ${(1 - k) * 350}px)` }}>36</span>
        <span style={{ opacity: ease(f, plus - 8, 8) }}>+</span>
        <span style={{ color: OK, transform: `translate(${(1 - k) * 520}px, ${(1 - k) * 350}px)` }}>48</span>
        <span style={{ opacity: ease(f, eq - 8, 8) }}>=</span>
        <span style={{ width: 230, height: 140, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= fill ? 'solid' : 'dashed'} ${f >= fill ? OK : MET}`, background: f >= fill ? 'rgba(33,196,93,0.12)' : '#fff', color: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, eq - 8, 8), transform: `scale(${f >= fill ? Math.min(1.12, pop(f, fill)) : 1})` }}>
          {f >= fill ? '84' : ''}
        </span>
      </div>
      <ChoiceRow y={640} size={60} start={0} greenAt={fill} />
      <Confetti x={1620} y={440} start={fill} seed={14} />
      <Badge x={1620} y={440} value="84" start={fill} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 6);
  const y0 = 200, s = 0.9;
  const forget = wf(scene, 0, 'forget');
  const c = [wf(scene, 1, 'four choices'), wf(scene, 1, 'three', 0), wf(scene, 1, 'three', 1), wf(scene, 1, 'three', 2)];
  const abca = sq(scene, 2, 'a b c a', 'like');
  const matchAt = wf(scene, 2, 'match');
  const slots: SS[][] = [
    [['', NOW], ['A', abca[0]]],
    [['', NOW], ['B', abca[1]]],
    [['', NOW], ['C', abca[2]]],
    [['', NOW], ['A', abca[3]]],
  ];
  const counters: SS[][] = [[['4', c[0]]], [['3', c[1]]], [['3', c[2]]], [['3', c[3]]]];
  const red = wf(scene, 2, 'their first');
  const diff = wf(scene, 4, 'all different');
  const copies = wf(scene, 3, 'copies');
  const hot: Hot[] = [{ i: 0, start: matchAt, color: RED, end: L3 }, { i: 3, start: matchAt, color: RED, end: L3 }, { i: 0, start: diff, color: OK, end: L5 }, { i: 1, start: diff, color: OK, end: L5 }, { i: 2, start: diff, color: OK, end: L5 }];
  const arcOp = (ff: number) => (ff < forget ? 1 : 1 - 0.7 * ease(ff, forget, 16));
  return (
    <>
      <Win from={0} to={L5}>
        <Lock cx={960} y={y0} s={s} slots={slots} counters={f < L2 ? counters : undefined} hot={hot}
          arc={f < red
            ? { start: NOW, op: arcOp }
            : { start: NOW, colors: [[0, RED]], label: f >= copies ? 'copy' : '≠', arrow: f >= copies }} />
        <Label x={960} y={y0 + 190} size={48} color={C.muted} start={forget} end={L1}>rule off</Label>
        <Label x={960} y={y0 + 200} size={48} color={OK} start={diff} end={L5}>3 letters, all different</Label>
        <EqSplit x={960} y={500} center end={L5} parts={prod([4, 3, 3, 3], [wf(scene, 1, 'four', 1), wf(scene, 1, 'three', 3), wf(scene, 1, 'three', 4), wf(scene, 1, 'three', 5)], [108, wf(scene, 1, 'one hundred eight')])} />
        <EqSplit x={960} y={595} center end={L5} color={RED} lastColor={RED} parts={prod([4, 3, 2], [wf(scene, 4, 'four'), wf(scene, 4, 'three', 1), wf(scene, 4, 'two')], [24, wf(scene, 4, 'twenty four')])} />
        <Label x={1230} y={612} center={false} size={48} color={RED} start={wf(scene, 4, 'twenty four')} end={L5}>bad codes</Label>
        <EqSplit x={960} y={690} center end={L5} lastColor={OK} parts={[[T`108`, wf(scene, 5, 'one hundred eight')], [T`{}- 24 =`, wf(scene, 5, 'minus')], [T`84`, wf(scene, 5, 'eighty four')]]} />
        <Chip x={1230} y={700} start={wf(scene, 5, 'matches')} color={OK} soft size={50}>✓ matches</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <Lock cx={960} y={y0} s={s} />
        <Card x={260} y={440} w={1400} h={330} start={L5} color={VIO} />
        <Label x={960} y={480} size={64} weight={900} color={VIO} start={wf(scene, 6, 'extra rule')}>Extra rule spoils an easy count?</Label>
        <Label x={960} y={610} size={64} weight={900} color={GRN} start={wf(scene, 6, 'count', 1)}>Count without it, then take away.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const hdr = (val: string, s: number, e: number, strike?: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60} strike={strike}>{val}</Chip>
  );
  const row = (parts: Part[], e: number) => <EqSplit x={150} y={305} size={64} end={e} parts={parts} />;
  const lbl = (txt: React.ReactNode, s: number, e: number, color = RED) => <Label x={150} y={405} center={false} size={50} color={color} start={s} end={e}>{txt}</Label>;
  const sy = 480, ss = 0.8;
  const abac = sq(scene, 1, 'a b a c', 'neighbors');
  const abca = sq(scene, 3, 'a b c a', 'like');
  const aba = [wf(scene, 5, 'when'), wf(scene, 5, 'third letter'), wf(scene, 5, 'matches')];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* 24 */}
      {hdr('24', wf(scene, 0, 'twenty four'), L[2])}
      {row(prod([4, 3, 2, 1], [wf(scene, 0, 'four', 1), wf(scene, 0, 'three'), wf(scene, 0, 'two'), wf(scene, 0, 'one')]), L[2])}
      {lbl('all 4 different', wf(scene, 0, 'all four'), L[2])}
      <Strike x={140} y={437} w={330} start={wf(scene, 1, 'allowed')} end={L[2]} />
      <Win from={L[1]} to={L[2]}>
        <Lock cx={960} y={sy} s={ss} slots={[[['A', abac[0]]], [['B', abac[1]]], [['A', abac[2]]], [['C', abac[3]]]]} />
        <Chip x={960} y={sy + 180} center start={wf(scene, 1, 'fine')} color={OK} size={52}>✓ repeats OK if not neighbors</Chip>
      </Win>
      {/* 108 */}
      {hdr('108', wf(scene, 2, 'one hundred eight'), L[4], wf(scene, 3, 'match'))}
      {row(prod([4, 3, 3, 3], [wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'three', 1), wf(scene, 2, 'three', 2)]), L[4])}
      {lbl('forgot: first ≠ last', wf(scene, 2, 'forgetting'), L[4])}
      <Win from={L[3]} to={L[4]}>
        <Lock cx={960} y={sy} s={ss} slots={[[['A', abca[0]]], [['B', abca[1]]], [['C', abca[2]]], [['A', abca[3]]]]}
          arc={{ start: wf(scene, 3, 'first and last'), color: RED, label: '✗' }} />
        <Label x={960} y={sy + 195} size={52} color={RED} start={wf(scene, 3, 'match')}>first = last: not allowed</Label>
      </Win>
      {/* 72 */}
      {hdr('72', wf(scene, 4, 'seventy two'), L[6], wf(scene, 5, 'not two'))}
      {row(prod([4, 3, 3, 2], [wf(scene, 4, 'four'), wf(scene, 4, 'three'), wf(scene, 4, 'three', 1), wf(scene, 4, 'two', 1)]), L[6])}
      {lbl('last letter: always 2 choices?', wf(scene, 4, 'last letter'), L[6])}
      <Win from={L[5]} to={L[6]}>
        <Lock cx={960} y={sy} s={ss} slots={[[['A', aba[0]]], [['B', aba[0] + 6]], [['A', aba[2]]], [['?', NOW, AMB]]]} />
        <Tray cx={1130} y={sy + 190} size={80} letters={['B', 'C', 'D']} start={wf(scene, 5, 'three choices')} />
        <Chip x={1300} y={sy + 190} start={wf(scene, 5, 'three choices')} color={OK} size={52}>3 choices</Chip>
        <Label x={1620} y={sy + 195} center={false} size={52} color={RED} start={wf(scene, 5, 'not two')}>not 2</Label>
      </Win>
      {/* 81 */}
      {hdr('81', wf(scene, 6, 'eighty one'), INF, wf(scene, 7, 'but'))}
      {row(prod([3, 3, 3, 3], [wf(scene, 6, 'three', 1), wf(scene, 6, 'three', 2), wf(scene, 6, 'three', 3), wf(scene, 6, 'three', 4)]), INF)}
      {lbl('every letter: 3 choices?', wf(scene, 6, 'every letter'), L[7])}
      <Win from={L[7]} to={INF}>
        <Lock cx={960} y={sy} s={ss} hot={[{ i: 0, start: wf(scene, 7, 'first letter'), color: GRN }]} />
        <Tray cx={660} y={sy + 190} start={wf(scene, 7, 'first letter')} starts={[0, 1, 2, 3].map((i) => wf(scene, 7, 'first letter') + i * 4)} />
        <Chip x={950} y={sy + 195} start={wf(scene, 7, 'four') - 2} color={OK} size={52}>1st letter: 4 choices</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  const st = sq(scene, 0, 'a b c d e', 'is');
  const q = wf(scene, 1, 'how many');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Lock cx={960} y={270} s={1} neq={wf(scene, 1, 'differ')} arc={{ start: wf(scene, 1, 'first and last') }} />
      <Label x={1440} y={330} center={false} size={56} weight={900} color={VIO} start={wf(scene, 0, 'four letters')}>4 letters</Label>
      <Tray cx={960} y={520} letters={letters} starts={st} start={st[0]} />
      <VCard y={650} x={60} w={1800} sz={52} start={q} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={240} w={1200} sz={56} start={0} />
    <Tray cx={660} y={560} letters={['A', 'B', 'C', 'D', 'E']} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const L4 = at(scene, 4);
  const f = useCurrentFrame();
  const fill = L4 + 2;
  const mk2 = wf(scene, 3, 'makes');
  return (
    <>
      <Label x={960} y={150} size={64} weight={900} start={wf(scene, 0, 'split')}>Split on the 3rd letter</Label>
      <Divider start={wf(scene, 1, 'first case')} top={230} h={190} />
      <Label x={480} y={235} size={56} weight={900} color={AMB} start={wf(scene, 1, 'first case')}>3rd = 1st</Label>
      <EqSplit x={480} y={320} center lastColor={OK} parts={prod([5, 4, 1, 4], [wf(scene, 1, 'five'), wf(scene, 1, 'four'), wf(scene, 1, 'one'), wf(scene, 1, 'four', 1)], [80, wf(scene, 1, 'eighty')])} />
      <Label x={1440} y={235} size={56} weight={900} color={PINK} start={wf(scene, 2, 'second case')}>3rd is new</Label>
      <EqSplit x={1440} y={320} center lastColor={OK} parts={prod([5, 4, 3, 3], [wf(scene, 2, 'five'), wf(scene, 2, 'four'), wf(scene, 2, 'three'), wf(scene, 2, 'three', 1)], [180, wf(scene, 2, 'one hundred eighty')])} />
      <div style={{ position: 'absolute', left: 960, top: 440, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 30, fontSize: 90, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: OK, opacity: ease(f, at(scene, 3), 8) }}>80</span>
        <span style={{ opacity: ease(f, wf(scene, 3, 'plus'), 8) }}>+</span>
        <span style={{ color: OK, opacity: ease(f, wf(scene, 3, 'one hundred eighty'), 8) }}>180</span>
        <span style={{ opacity: ease(f, mk2, 8) }}>=</span>
        <span style={{ width: 230, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= fill ? 'solid' : 'dashed'} ${f >= fill ? OK : MET}`, background: f >= fill ? 'rgba(33,196,93,0.12)' : '#fff', color: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, mk2, 8), transform: `scale(${f >= fill ? Math.min(1.12, pop(f, fill)) : 1})` }}>
          {f >= fill ? '260' : ''}
        </span>
      </div>
      <Confetti x={1650} y={600} start={fill} seed={7} />
      <Badge x={1650} y={600} value="260" start={fill} />
      <Chime start={end} />
      <EqSplit x={960} y={575} center size={56} parts={[[T`5 \times 4 \times 4 \times 4 =`, wf(scene, 5, 'five')], [T`320`, wf(scene, 5, 'three hundred twenty')]]} />
      <EqSplit x={960} y={650} center size={56} parts={[[T`5 \times 4 \times 3 =`, wf(scene, 5, 'five', 1)], [T`60`, wf(scene, 5, 'sixty')]]} />
      <EqSplit x={960} y={725} center size={56} lastColor={OK} parts={[[T`320 - 60 =`, wf(scene, 5, 'minus')], [T`260`, wf(scene, 5, 'same total')]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sp = wf(scene, 0, 'split into');
  return (
    <>
      <Label x={960} y={190} start={wf(scene, 0, 'when')} end={L1} size={62} weight={900}>{"Last letter's choices"}</Label>
      <Label x={960} y={275} start={wf(scene, 0, 'depend')} end={L1} size={62} weight={900} color={VIO}>depend on an earlier letter</Label>
      <Chip x={620} y={440} center start={sp} end={L1} color={GRN} size={58}>case 1</Chip>
      <Chip x={1300} y={440} center start={sp + 6} end={L1} color={VIO} size={58}>case 2</Chip>
      <Label x={960} y={560} start={sp} end={L1} size={60} weight={900} color={C.muted}>split into cases</Label>
      <Label x={960} y={220} start={wf(scene, 1, 'count without')} end={L2} size={62} weight={900} color={GRN}>Count without the tricky rule</Label>
      <Label x={960} y={320} start={wf(scene, 1, 'take away', 0, 0)} end={L2} size={62} weight={900} color={RED}>then take away the codes that break it</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-case1': Case1Scene,
  'sol1-case2': Case2Scene,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the lock strip, A B ? ?, the first/last arc. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['First', <span key="u"><span style={{ color: RED }}>≠</span> Last</span>, 'Too!']}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Lock cx={330} y={300} s={0.75} gap={36} shackle={NOW} shackleH={200}
        slots={[[['A', NOW]], [['B', NOW]], [['?', NOW]], [['?', NOW]]]}
        arc={{ start: NOW, color: VIO }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
