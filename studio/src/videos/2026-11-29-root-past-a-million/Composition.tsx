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

export const SLUG = '2026-11-29-root-past-a-million';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const TEALD = '#0a9a68';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const W = (t: string, sz = 52) => <span style={{ fontSize: sz }}>{t}</span>;
const D_ = vc('d');
const ROOT = T`\sqrt{1{,}000{,}000.1}`;
const D_X = vc('d');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A trap card group: appears at `from`, full opacity while voiced (until `to`), dimmed afterwards. */
const Dimmer: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 10) * (1 - 0.6 * ease(f, to, 12));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

// ---------- choices ----------
const CH: [string, string][] = [['A', '0'], ['B', '0.00005'], ['C', '0.0005'], ['D', '0.1'], ['E', '0.3']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; dimAt?: number; pulseB?: number; start?: number }> = ({
  x, y, size, pulses = [], greenAt = INF, dimAt = INF, pulseB = INF, start = 0,
}) => {
  const f = useCurrentFrame();
  const sin = (s: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, ...fadeUp(f, start, 8) }}>
      {CH.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : sin(pulses[i], 26);
        const pb = i === 1 ? sin(pulseB, 34) : 0;
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const hot = Math.max(p, pb);
        const dim = f >= dimAt && i !== 1 ? 0.3 : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : hot > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 14px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim, transform: `scale(${(1 + 0.1 * hot) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{l}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the growing square (OFF-SCALE on purpose) ----------
const X0 = 240, Y0 = 150, S = 540, TH = 45;
type Lbl = [number, number, React.ReactNode];
type FigP = {
  side: React.ReactNode; area: string; inside?: boolean;
  sq?: number; sideAt?: number; areaAt?: number; ghostAt?: number; plusAt?: number;
  rAt?: number; bAt?: number; cAt?: number; dAt?: number;
  rLbls?: Lbl[]; bLbls?: Lbl[]; cLbls?: Lbl[];
  glowStrips?: number; glowCorner?: number; glowEnd?: number; noD?: boolean; sideTex?: string; plusTex?: string;
};
const Fig: React.FC<FigP> = ({
  side, area, inside = false, sq = 0, sideAt = INF, areaAt = INF, ghostAt = INF, plusAt = INF,
  rAt = INF, bAt = INF, cAt = INF, dAt = INF, rLbls = [], bLbls = [], cLbls = [], glowStrips = INF, glowCorner = INF, glowEnd = INF, plusTex,
}) => {
  const f = useCurrentFrame();
  const pulse = (s: number) => (f >= s && f < glowEnd ? 0.5 + 0.5 * Math.sin((f - s) / 4) : 0);
  const gs = pulse(glowStrips);
  const gcn = pulse(glowCorner);
  const rg = ease(f, rAt, 16), bg = ease(f, bAt, 16);
  const sideLblL = ease(f, sideAt, 10) * (1 - ease(f, plusAt, 8));
  const plusL = ease(f, plusAt + 4, 10);
  return (
    <>
      {/* old square */}
      <div style={{ position: 'absolute', left: X0, top: Y0, width: S, height: S, boxSizing: 'border-box', background: 'rgba(12,194,129,0.15)', border: `6px solid ${GRN}`, opacity: ease(f, sq, 12), transform: `scale(${0.94 + 0.06 * ease(f, sq, 12)})`, transformOrigin: '50% 50%' }} />
      {/* strips + corner */}
      {f >= rAt && <div style={{ position: 'absolute', left: X0 + S, top: Y0, width: TH * rg, height: S, background: 'rgba(123,97,255,0.35)', border: `4px solid ${VIO}`, borderLeftWidth: 0, boxSizing: 'border-box', boxShadow: gs > 0 ? `0 0 ${10 + 22 * gs}px ${VIO}` : 'none' }} />}
      {f >= bAt && <div style={{ position: 'absolute', left: X0, top: Y0 + S, width: S, height: TH * bg, background: 'rgba(123,97,255,0.35)', border: `4px solid ${VIO}`, borderTopWidth: 0, boxSizing: 'border-box', boxShadow: gs > 0 ? `0 0 ${10 + 22 * gs}px ${VIO}` : 'none' }} />}
      {f >= cAt && <div style={{ position: 'absolute', left: X0 + S, top: Y0 + S, width: TH, height: TH, background: 'rgba(245,159,10,0.6)', border: `4px solid ${AMB}`, boxSizing: 'border-box', transform: `scale(${pop(f, cAt)})`, boxShadow: gcn > 0 ? `0 0 ${12 + 26 * gcn}px ${AMB}` : 'none' }} />}
      {/* ghost of the bigger square */}
      {f >= ghostAt && <div style={{ position: 'absolute', left: X0 - 3, top: Y0 - 3, width: S + TH + 6, height: S + TH + 6, boxSizing: 'border-box', border: `5px dashed ${VIO}`, opacity: ease(f, ghostAt, 14) }} />}
      {/* side labels */}
      {!inside && (
        <>
          <Lab x={X0 + S / 2} y={Y0 + S + 8} op={sideLblL}>{side}</Lab>
          <Lab x={X0 - 56} y={Y0 + S / 2 - 30} rot={-90} op={sideLblL}>{side}</Lab>
          <Lab x={X0 + (S + TH) / 2} y={Y0 + S + TH + 10} op={plusL}><Tex tex={plusTex ?? T`1000 + ${D_}`} size={52} /></Lab>
          <Lab x={X0 - 56} y={Y0 + (S + TH) / 2 - 30} rot={-90} op={plusL}><Tex tex={plusTex ?? T`1000 + ${D_}`} size={52} /></Lab>
        </>
      )}
      {inside && (
        <>
          <Lab x={X0 + S / 2} y={Y0 + S - 70} op={ease(f, sideAt, 10)} color={TEALD}>{side}</Lab>
          <Lab x={X0 + 44} y={Y0 + S / 2 - 30} rot={-90} op={ease(f, sideAt, 10)} color={TEALD}>{side}</Lab>
        </>
      )}
      <Lab x={X0 + S / 2} y={Y0 + S / 2 - 34} op={ease(f, areaAt, 12)} size={60} color={TEALD}>{area}</Lab>
      {/* d labels on the strips */}
      <Lab x={X0 + S + TH / 2} y={Y0 - 66} op={ease(f, dAt, 10)}><Tex tex={D_} size={56} /></Lab>
      <Lab x={X0 - 40} y={Y0 + S + TH / 2 - 34} op={ease(f, dAt, 10)}><Tex tex={D_} size={56} /></Lab>
      {/* strip / corner labels */}
      {rLbls.map(([a, b, n], i) => (
        <Lab key={`r${i}`} x={X0 + S + TH + 18} y={Y0 + S / 2 - 120} left op={ease(f, a, 10) * (1 - ease(f, b - 7, 7))}>{n}</Lab>
      ))}
      {bLbls.map(([a, b, n], i) => (
        <Lab key={`b${i}`} x={X0 + S / 2} y={Y0 + S + TH + 10} op={ease(f, a, 10) * (1 - ease(f, b - 7, 7))}>{n}</Lab>
      ))}
      {cLbls.map(([a, b, n], i) => (
        <Lab key={`c${i}`} x={X0 + S + TH + 18} y={Y0 + S + (i === 2 ? 58 : -6)} left op={ease(f, a, 10) * (1 - ease(f, b - 7, 7))}>{n}</Lab>
      ))}
    </>
  );
};
const Lab: React.FC<{ x: number; y: number; op: number; rot?: number; size?: number; color?: string; left?: boolean; children: React.ReactNode }> = ({ x, y, op, rot = 0, size = 52, color = C.ink, left = false, children }) =>
  op <= 0.01 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: op, lineHeight: 1.2 }}>{children}</div>
  );

// ---------- place-value table (asked) ----------
const FRAC_NAMES = ['tenths', 'hundredths', 'thousandths', 'ten-thous.', 'hundred-thous.'];
const PlaceTable: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 14);
  const CW = 92, RH = 76;
  const ones = x + 200, point = ones + 62, fx = (i: number) => point + 46 + i * CW;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {FRAC_NAMES.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: fx(i) - 20, top: y + 112, transformOrigin: '0 100%', transform: 'rotate(-58deg) translateY(-100%)', whiteSpace: 'nowrap', fontSize: 40, fontWeight: 700, color: C.muted }}>{n}</div>
      ))}
      {CH.map(([l, v], i) => {
        const [ip, fp = ''] = v.split('.');
        const ry = y + 130 + i * RH;
        return (
          <div key={l}>
            <div style={{ position: 'absolute', left: x, top: ry, width: 70, height: 62, borderRadius: 16, background: C.card, color: VIO, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.10)' }}>{l}</div>
            <div style={{ position: 'absolute', left: ones - 40, top: ry, width: 80, height: 62, fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: '62px' }}>{ip}</div>
            {fp && <div style={{ position: 'absolute', left: point - 8, top: ry + 34, width: 16, height: 16, borderRadius: '50%', background: C.ink }} />}
            {FRAC_NAMES.map((_, k) => {
              const ch = fp[k];
              if (ch === undefined) return null;
              const nz = ch !== '0';
              return <div key={k} style={{ position: 'absolute', left: fx(k) - CW / 2 + 8, top: ry, width: CW - 16, height: 62, borderRadius: 12, background: nz ? 'rgba(123,97,255,0.18)' : 'transparent', color: nz ? VIO : C.ink, fontSize: 54, fontWeight: nz ? 900 : 800, textAlign: 'center', lineHeight: '62px' }}>{ch}</div>;
            })}
          </div>
        );
      })}
      {/* guide on the decimal point */}
      <div style={{ position: 'absolute', left: point - 2, top: y + 124, width: 4, height: RH * 5 + 8, borderRadius: 2, background: C.line }} />
    </div>
  );
};

// ---------- the hopping decimal point (sol1-strips L6): empty place-value boxes, only the 5 shows ----------
const BW = 100;
const Hop: React.FC<{ x: number; y: number; start: number; end: number; hops: number[]; dotAt: number }> = ({ x, y, start, end, hops, dotAt }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  // point sits after `p` boxes; starts after box 4 (two places right of it: 0.05), ends after box 1
  let p = 4;
  let lift = 0;
  hops.forEach((h, k) => {
    const t = Math.min(1, Math.max(0, (f - h) / 12));
    if (t > 0) {
      p = 4 - k - t;
      if (t < 1) lift = Math.sin(Math.PI * t) * 70;
    }
  });
  const px = x + p * BW;
  const count = hops.filter((h) => f >= h + 8).length;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * BW + 6, top: y, width: BW - 12, height: 120, boxSizing: 'border-box', border: `5px solid ${i === 5 ? VIO : '#cfd4e2'}`, borderRadius: 16, background: '#fff', color: VIO, fontSize: 80, fontWeight: 900, textAlign: 'center', lineHeight: '110px' }}>{i === 5 ? '5' : ''}</div>
      ))}
      <div style={{ position: 'absolute', left: px - 15, top: y + 52 - lift, width: 30, height: 30, borderRadius: '50%', background: AMB, boxShadow: f >= dotAt ? `0 0 ${10 + 8 * Math.sin(f / 4)}px ${AMB}` : 'none', opacity: ease(f, dotAt, 8) }} />
      {hops.map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: x + (3 - k) * BW - 30, top: y - 78, width: 60, textAlign: 'center', fontSize: 56, fontWeight: 900, color: AMB, opacity: ease(f, h + 8, 8) }}>{k + 1}</div>
      ))}
      <div style={{ position: 'absolute', left: x, top: y + 140, fontSize: 48, fontWeight: 800, color: C.muted, opacity: count > 0 ? 1 : 0 }}>hops: {count}</div>
    </div>
  );
};

/** A box that fills with typed digits, one character per spoken word. */
const AnswerBox: React.FC<{ x: number; y: number; w: number; start: number; chars: [string, number][]; size?: number }> = ({ x, y, w, start, chars, size = 100 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const shown = chars.filter(([, s]) => f >= s).map(([c]) => c).join('');
  const done = chars.length > 0 && f >= chars[chars.length - 1][1];
  const gp = done ? pop(f, chars[chars.length - 1][1]) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `6px ${done ? 'solid' : 'dashed'} ${done ? OK : VIO}`, background: done ? 'rgba(33,196,93,0.12)' : '#fff', opacity: ease(f, start, 10), transform: `scale(${Math.min(1.1, gp)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>
      {shown || ' '}
    </div>
  );
};
const typed = (s: Scene, i: number, text: string, tokens: number[]): [string, number][] => {
  // one character group per spoken word index (e.g. zero, point, zero ...)
  const ws = WS(s, i);
  const groups = text.split('|');
  return groups.map((g, k) => [g, s.lines[i].from + ws[tokens[k]][1]] as [string, number]);
};

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const q = 1 + 0.12 * Math.sin(f / 7);
  return (
    <div style={{ position: 'absolute', left: 960, top: 380, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
      <Tex tex={T`${ROOT} - 1000 =`} size={110} />
      <span style={{ display: 'inline-block', transform: `scale(${q})`, fontSize: 130, fontWeight: 900, color: VIO }}>?</span>
    </div>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const zeros = [wf(scene, 2, 'zero', 0, 0, 0), wf(scene, 2, 'zero', 0, 0, 1), wf(scene, 2, 'zero', 0, 0, 6), wf(scene, 2, 'zero', 0, 0, 10), wf(scene, 2, 'zero', 0, 0, 11)];
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 380 - 235 * k, transform: `translateX(-50%) scale(${1 - 0.3 * k})`, transformOrigin: '50% 0', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 22 }}>
        <Tex tex={T`${ROOT} - 1000 =`} size={110} />
        <span style={{ display: 'inline-block', fontSize: 130, fontWeight: 900, color: VIO }}>?</span>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 330, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 58, fontWeight: 700, lineHeight: 1.4, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, 4, 10) }}>
        <Mark on={wf(scene, 1, 'closest')}>Which is closest to</Mark>
        <Mark on={wf(scene, 1, 'square', 0, 0)}><Tex tex={T`${ROOT} - 1000`} size={58} /></Mark>
        <span>?</span>
      </div>
      <ChoiceRow x={120} y={520} size={56} start={30} pulses={zeros} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const chipsO = 1 - ease(f, L2, 10);
  return (
    <>
      {f < L2 + 10 && (
        <div style={{ opacity: chipsO }}>
          <ChoiceRow x={120} y={160} size={52} />
        </div>
      )}
      <Label x={1000} y={300} center={false} size={56} weight={900} start={wf(scene, 0, 'one million')}>What we know</Label>
      <EqSplit x={1000} y={390} parts={[[T`1000 \times 1000 =`, wf(scene, 0, 'one thousand times')], [T`1{,}000{,}000`, wf(scene, 0, 'one million')]]} />
      <Label x={1000} y={540} center={false} size={50} w={860} weight={800} color={C.ink} start={wf(scene, 0, 'how far')}>
        How far is <Tex tex={T`${ROOT}`} size={50} /> from 1000?
      </Label>
      <Chip x={1000} y={700} start={wf(scene, 1, 'no calculator')} color={VIO} size={52}>No calculator</Chip>
      <PlaceTable x={80} y={270} start={L2 + 6} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
      Which is closest to <Tex tex={T`${ROOT} - 1000`} size={56} />?
    </div>
    <ChoiceRow x={60} y={400} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: grow the square ----------
const Sol1Square: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Eq x={1000} y={170} start={w(0, 'squaring undoes')} tex={T`(\sqrt{x})^2 = x`} size={64} />
      <Label x={1000} y={270} center={false} size={48} color={C.muted} start={w(0, 'squaring undoes', 1)}>squaring undoes a root</Label>
      <Fig side={<Tex tex="1000" size={52} />} area="1,000,000" sq={w(1, 'a square')} sideAt={w(1, 'one thousand', 1)} areaAt={w(1, 'one million', 1)} ghostAt={w(3, 'grows')} plusAt={w(3, 'call that')} />
      <EqSplit x={1000} y={380} parts={[[T`1000 \times 1000 =`, w(1, 'one thousand times')], [T`1{,}000{,}000`, w(1, 'one million', 1)]]} />
      <Label x={1000} y={490} center={false} size={50} start={w(2, 'point one', 1)}>target area: 1,000,000.1</Label>
      <EqSplit x={1000} y={570} size={52} parts={[[T`1{,}000{,}000.1 - 1{,}000{,}000 =`, w(2, 'just')], [T`0.1`, w(2, 'tenth')]]} lastColor={VIO} />
      <Eq x={1000} y={690} start={w(3, 'exactly')} tex={T`${D_} = ${ROOT} - 1000`} size={56} />
    </>
  );
};

// ---------- solution 1: strips ----------
const Sol1Strips: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L6 = at(scene, 5), L7 = at(scene, 6);
  const rAt = w(0, 'two thin');
  const bAt = w(0, 'thin strips', 1, 2);
  const cAt = w(0, 'tiny corner');
  const dAt = w(1, 'and d');
  const lblR2 = dAt, lblC2 = w(2, 'd times d');
  const hopT = w(5, 'move', 0, 10);
  const hops = [hopT, hopT + 15, hopT + 30];
  const five = w(7, 'five');
  const end = lineEnd(scene, 7);
  const zeroChars = typed(scene, 7, '0|.|0|0|0|0|5', [0, 1, 2, 3, 4, 5, 6]);
  return (
    <>
      <Fig side={<Tex tex="1000" size={52} />} area="1,000,000" inside sq={0} sideAt={0} areaAt={0}
        rAt={rAt} bAt={bAt} cAt={cAt} dAt={dAt}
        rLbls={[[rAt + 14, lblR2, W('strip')], [lblR2, INF, <Tex key="r" tex={T`1000 \times ${D_}`} size={52} />]]}
        bLbls={[[bAt + 14, lblR2, W('strip')], [lblR2, INF, <Tex key="b" tex={T`1000 \times ${D_}`} size={52} />]]}
        cLbls={[[cAt + 14, lblC2, W('corner')], [lblC2, INF, <Tex key="c" tex={T`${D_} \times ${D_}`} size={52} />], [w(2, 'set it aside'), INF, <span key="s" style={{ color: C.muted, fontSize: 48 }}>tiny, set aside</span>]]}
        glowStrips={w(3, 'hold')} glowEnd={w(4, 'divide')}
        glowCorner={INF}
      />
      {/* L2-L5 rows */}
      <Win from={L2} to={L6}>
        <EqSplit x={1150} y={190} size={54} parts={[[T`2 \times 1000 \times ${D_} =`, w(1, 'two strips')], [T`2000\,${D_}`, w(1, 'two thousand')]]} />
        <EqSplit x={1150} y={280} size={54} parts={[[T`2000\,${D_} \approx`, w(3, 'two thousand')], [T`0.1`, w(3, 'one tenth', 0, 0, 1)]]} />
        <EqSplit x={1150} y={390} parts={[[T`${D_} \approx`, w(4, 'divide')], [T`\dfrac{0.1}{2000}`, w(4, 'two thousand', 1)]]} />
        <EqSplit x={1150} y={570} parts={[[T`\dfrac{0.1}{2} =`, w(4, 'one tenth', 0, 0, 1)], [T`0.05`, w(4, 'five')]]} />
      </Win>
      {/* L6 hop */}
      <Win from={L6} to={L7}>
        <EqSplit x={1100} y={240} parts={[[T`0.05 \div 1000`, w(5, 'one thousand', 1)]]} />
        <Hop x={1120} y={470} start={w(5, 'move')} end={L7} hops={hops} dotAt={w(5, 'move', 0, 4)} />
      </Win>
      {/* L7-L8 box */}
      <Win from={L7} to={INF}>
        <EqSplit x={1100} y={330} size={84} parts={[[T`${D_} \approx`, w(6, 'root')]]} />
        <AnswerBox x={1340} y={315} w={500} start={w(6, 'about')} chars={zeroChars} size={88} />
        <Confetti x={1640} y={470} start={five} seed={4} />
      </Win>
      <ChoiceRow x={850} y={560} size={48} start={L7} greenAt={five} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: check ----------
const Sol1Check: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const corner = w(1, 'tiny corner');
  const bAt = w(1, 'choice b');
  return (
    <>
      <Fig side={<Tex tex="1000" size={52} />} area="1,000,000" inside sq={0} sideAt={0} areaAt={0} rAt={0} bAt={0} cAt={0} dAt={0}
        rLbls={[[0, INF, <Tex key="r" tex={T`1000 \times ${D_}`} size={52} />]]}
        bLbls={[[0, INF, <Tex key="b" tex={T`1000 \times ${D_}`} size={52} />]]}
        cLbls={[[0, INF, <Tex key="c" tex={T`${D_} \times ${D_}`} size={52} />]]}
        glowCorner={corner} />
      <EqSplit x={1150} y={190} size={54} parts={[[T`2000 \times 0.00005 =`, w(0, 'zero point')], [T`0.1`, w(0, 'tenth')], [gc('✓'), w(0, 'exactly')]]} />
      <Label x={1150} y={330} center={false} size={50} color={AMB} start={w(1, 'adds')}>the corner adds a hair</Label>
      <EqSplit x={1090} y={430} size={52} parts={[[W('so', 48), w(1, 'true gap')], [T`${D_}`, w(1, 'true gap')], [W('is a hair less than', 48), w(1, 'hair', 0, 0, 1)], [T`0.00005`, w(1, 'less')]]} />
      <ChoiceRow x={850} y={560} size={48} dimAt={bAt} pulseB={bAt} greenAt={0} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L5 = at(scene, 4), L7 = at(scene, 6), L8 = at(scene, 7);
  return (
    <>
      <Label x={560} y={118} size={48} weight={900} color={VIO} start={w(0, 'gap')}>gap</Label>
      <Label x={1320} y={118} size={48} weight={900} color={GRN} start={w(0, 'sum')}>sum</Label>
      <EqSplit x={960} y={170} center size={56} parts={[
        [T`(${ROOT} - 1000)`, w(0, 'root minus')],
        [T`\times (${ROOT} + 1000)`, w(0, 'root plus')],
      ]} />
      <Win from={L2} to={L5}>
        <EqSplit x={960} y={320} center size={60} parts={[[T`(a - b)(a + b) =`, w(1, 'difference')], [T`a^2 - b^2`, w(1, 'first squared')]]} />
        <Label x={960} y={410} size={48} color={C.muted} start={w(1, 'first squared')}>difference × sum = first² − second²</Label>
        <EqSplit x={260} y={540} parts={[[T`5 - 3 = 2`, w(2, 'five minus')]]} />
        <EqSplit x={760} y={540} parts={[[T`5 + 3 = 8`, w(2, 'five plus')]]} />
        <EqSplit x={1250} y={540} parts={[[T`2 \times 8 = 16`, w(2, 'two times')]]} />
        <EqSplit x={960} y={680} center parts={[[T`5^2 - 3^2 = 25 - 9 =`, w(3, 'five squared')], [T`16`, w(3, 'sixteen')], [gc('✓'), w(3, 'too')]]} />
      </Win>
      <Win from={L5} to={L7}>
        <EqSplit x={960} y={300} center size={54} parts={[[T`1{,}000{,}000.1 -`, w(4, 'point one', 1)], [T`1{,}000{,}000 =`, w(4, 'one million', 1, 0, 1)], [T`0.1`, w(4, 'tenth')]]} lastColor={VIO} />
        <EqSplit x={960} y={430} center parts={[[T`\text{gap} \times \text{sum} =`, w(5, 'gap times')], [T`0.1`, w(5, 'tenth')]]} lastColor={VIO} />
        <EqSplit x={960} y={550} center parts={[[T`\text{sum} > 1000 + 1000`, w(5, 'bit more')]]} />
      </Win>
      <Win from={L7} to={INF}>
        <EqSplit x={960} y={290} center size={60} parts={[[T`\text{gap} =`, w(6, 'gap')], [T`\dfrac{0.1}{\text{a bit over } 2000}`, w(6, 'bit more')]]} />
        <EqSplit x={960} y={490} center size={60} parts={[[W('a hair under', 56), w(6, 'hair')], [T`0.00005`, w(6, 'point')]]} lastColor={VIO} />
      </Win>
      <Chip x={960} y={715} center start={w(7, 'when')} color={GRN} soft size={50}>When to use it: √number − whole number, too close to call</Chip>
      <Fade from={L8} />
    </>
  );
};
/** no-op placeholder so scenes can mark a beat without drawing */
const Fade: React.FC<{ from: number }> = () => null;

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const CX = 380;
  const head = (y: number, h: number, letter: string, val: string, start: number) => (
    <div style={{ position: 'absolute', left: 84, top: y + h / 2 - 38, opacity: ease(useCurrentFrame(), start, 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: '#fff', border: `4px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 24px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span>{letter}</span><span>{val}</span>
      </div>
    </div>
  );
  return (
    <>
      {/* A (0): y 114, h 160 */}
      <Dimmer from={L(0)} to={L(2)}>
        <Panel x={60} y={114} w={1800} h={160} start={L(0)} />
        {head(114, 160, 'A', '0', L(0))}
        <Eq x={CX} y={122} start={w(0, 'round')} tex={T`\sqrt{1{,}000{,}000.1} \approx 1000`} />
        <Eq x={1070} y={122} start={w(0, 'before')} tex={T`1000 - 1000 =`} />
        <Eq x={1500} y={122} start={w(0, 'before')} tex={T`0`} />
        <Strike x={1490} y={157} w={50} start={w(1, 'isn\'t')} />
        <EqSplit x={CX} y={204} size={52} parts={[[T`1000^2 = 1{,}000{,}000`, w(1, 'one thousand')], [T`\ne 1{,}000{,}000.1`, w(1, 'point one')]]} />
      </Dimmer>
      {/* D (0.1): y 282, h 160 */}
      <Dimmer from={L(2)} to={L(4)}>
        <Panel x={60} y={282} w={1800} h={160} start={L(2)} />
        {head(282, 160, 'D', '0.1', L(2))}
        <EqSplit x={CX} y={296} parts={[[T`\sqrt{1{,}000{,}000 + 0.1}`, w(2, 'inside')], [T`\to 1000 + 0.1\,?`, w(2, 'outside')]]} />
        <EqSplit x={CX} y={366} size={52} parts={[[T`1000.1^2 >`, w(3, 'squared')], [T`1{,}000{,}200`, w(3, 'million')]]} />
        <Label x={1330} y={372} center={false} size={48} color={RED} start={w(3, 'way')}>way too big</Label>
        <Strike x={890} y={330} w={440} start={w(3, 'big')} />
      </Dimmer>
      {/* E (0.3): y 450, h 230 */}
      <Dimmer from={L(4)} to={L(7)}>
        <Panel x={60} y={450} w={1800} h={230} start={L(4)} />
        {head(450, 230, 'E', '0.3', L(4))}
        <EqSplit x={CX} y={462} size={52} parts={[[T`\sqrt{1{,}000{,}000}`, w(4, 'one million')], [T`+ \sqrt{0.1}`, w(4, 'one tenth')]]} />
        <Eq x={1180} y={462} size={52} start={w(5, 'about')} tex={T`\sqrt{0.1} \approx 0.316`} />
        <Eq x={1180} y={532} size={48} start={w(5, 'about')} tex={T`\to 1000.316 - 1000 \approx 0.3`} />
        <Label x={CX} y={532} center={false} size={56} color={RED} weight={900} start={w(5, 'roots')}>✗</Label>
        <Eq x={CX + 70} y={532} size={52} start={w(5, 'roots')} tex={T`\sqrt{a + b} = \sqrt{a} + \sqrt{b}`} color={RED} />
        <EqSplit x={CX} y={606} size={52} parts={[[T`\sqrt{9 + 16} =`, w(6, 'nine plus')], [T`5`, w(6, 'five')]]} />
        <EqSplit x={800} y={606} size={52} parts={[[T`\sqrt{9} + \sqrt{16} = 3 + 4 =`, w(6, 'three plus')], [T`7`, w(6, 'seven')]]} />
        <Eq x={1520} y={606} size={52} start={w(6, 'seven')} tex={T`5 \ne 7`} color={RED} />
      </Dimmer>
      {/* C (0.0005): y 688, h 160 */}
      <Dimmer from={L(7)} to={INF}>
        <Panel x={60} y={688} w={1800} h={160} start={L(7)} />
        {head(688, 160, 'C', '0.0005', L(7))}
        <EqSplit x={CX + 120} y={708} parts={[[T`\dfrac{${rc('1')}}{2000} =`, w(7, 'divide')], [T`0.0005`, w(7, 'divide', 0, 6)]]} />
        <Label x={CX + 120 + 470} y={738} center={false} size={48} color={RED} start={w(7, 'not')}>not 0.1</Label>
        <EqSplit x={1200} y={724} size={52} parts={[[T`1000.0005^2 \approx`, w(8, 'square')], [T`1{,}000{,}001`, w(8, 'million')]]} />
        <Label x={410} y={718} center={false} size={60} color={RED} weight={900} start={w(8, 'whole')}>✗</Label>
      </Dimmer>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <EqSplit x={960} y={400} center size={120} parts={[[T`\sqrt{10{,}000.2}`, w(0, 'ten thousand')], [T`- 100 =`, w(1, 'subtract')], [T`?`, w(1, 'about')]]} lastColor={VIO} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 330, whiteSpace: 'nowrap' }}>
      <Tex tex={T`\sqrt{10{,}000.2} - 100 = ${vc('?')}`} size={100} />
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const rAt = w(1, 'two strips');
  const dAt = w(1, 'each');
  const chars = typed(scene, 3, '0|.|0|0|1', [0, 1, 2, 3, 4]);
  return (
    <>
      <Fig side={<Tex tex="100" size={52} />} area="10,000" inside sq={0} sideAt={0} areaAt={w(0, 'ten thousand')}
        rAt={rAt} bAt={rAt + 6} cAt={rAt + 14} dAt={dAt}
        glowCorner={L5 + 20} glowEnd={INF} />
      <EqSplit x={1100} y={170} parts={[[T`100^2 =`, w(0, 'squared')], [T`10{,}000`, w(0, 'ten thousand', 1)]]} />
      <EqSplit x={1100} y={260} size={52} parts={[[T`10{,}000.2 - 10{,}000 =`, w(0, 'extra')], [T`0.2`, w(0, 'tenths')]]} lastColor={VIO} />
      <EqSplit x={1100} y={370} size={54} parts={[[T`2 \times 100 \times ${D_} =`, w(1, 'two strips')], [T`200\,${D_} \approx 0.2`, w(1, 'two hundred')]]} />
      <Win from={at(scene, 2)} to={INF}>
        <EqSplit x={1100} y={470} parts={[[T`${D_} \approx \dfrac{0.2}{200}`, w(2, 'divide')]]} />
        <AnswerBox x={1100} y={640} w={340} start={w(2, 'gap')} chars={chars} size={88} />
      </Win>
      <Label x={1470} y={665} center={false} size={50} color={TEALD} start={w(4, 'one')}>one thousandth</Label>
      <Label x={1100} y={790} center={false} size={48} color={AMB} start={w(4, 'hair')}>a hair less: the tiny corner</Label>
      <Confetti x={1560} y={700} start={end} seed={7} />
      <Chime start={end} />
      <Fade from={L4} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <Eq x={960} y={140} center size={84} start={w(0, 'gap equals')} tex={T`\sqrt{N} - k = \dfrac{N - k^2}{\sqrt{N} + k}`} />
        <Label x={960} y={410} size={52} weight={900} color={VIO} start={w(0, 'extra')}>gap = extra under the root</Label>
        <Label x={960} y={470} size={52} weight={900} color={GRN} start={w(0, 'divided')}>÷ (root + whole number)</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Chip x={960} y={560} center start={w(1, 'when')} color={GRN} soft size={52}>small extra → sum ≈ 2 × whole number</Chip>
        <Chip x={960} y={668} center start={w(2, 'so the')} color={VIO} soft size={52}>gap ≈ extra ÷ (2 × whole number)</Chip>
      </Win>
      <SignOff start={at(scene, 3, 0.1)} text="Happy estimating!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-square': Sol1Square,
  'sol1-strips': Sol1Strips,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the expression over the small square with exaggerated strips. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['No', <span key="u" style={{ color: RED }}>Calculator!</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      <div style={{ position: 'absolute', left: 20, top: 150, width: 300, height: 300, boxSizing: 'border-box', background: 'rgba(12,194,129,0.18)', border: `8px solid ${GRN}` }} />
      <div style={{ position: 'absolute', left: 320, top: 150, width: 54, height: 300, background: 'rgba(123,97,255,0.4)', border: `5px solid ${VIO}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 20, top: 450, width: 300, height: 54, background: 'rgba(123,97,255,0.4)', border: `5px solid ${VIO}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 320, top: 450, width: 54, height: 54, background: 'rgba(245,159,10,0.65)', border: `5px solid ${AMB}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 0, top: 20, width: 640, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={T`${ROOT} - 1000`} size={54} />
      </div>
      <div style={{ position: 'absolute', left: 390, top: 200, fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1, whiteSpace: 'nowrap' }}>= ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void D_X;
void ChoiceRow;
