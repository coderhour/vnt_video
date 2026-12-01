import { AbsoluteFill, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-root-hop-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281';
const VIO = '#7b61ff';
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const FAINT = '#c3c9d8';
const NEVER = 1e9;

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = NEVER, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const G: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = NEVER, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;

const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);

const Pill: React.FC<{ bg: string; color?: string; size?: number; children: React.ReactNode; outline?: boolean; style?: React.CSSProperties }> = ({ bg, color = '#fff', size = 50, children, outline, style }) => (
  <div style={{ background: outline ? 'transparent' : bg, color: outline ? bg : color, border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border = C.line, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...style }}>{children}</div>
);

/** Red strike across a child box, drawing in from `s`. */
const Strike: React.FC<{ s: number; children: React.ReactNode; color?: string }> = ({ s, children, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '56%', height: 9, width: `calc(${p * 100}% + 12px)`, background: color, borderRadius: 5, transform: 'translateY(-50%) rotate(-2deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

// ---------- the hop number line ----------
const TERMS = [1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 28, 33, 38, 44, 50, 57, 64];
const SQS = [1, 4, 9, 16, 25, 36, 49, 64];

type NLP = {
  ox: number; unit: number; y: number; vmin: number; vmax: number;
  terms: number[]; land: number[]; // land[i] = frame the robot ARRIVES at terms[i] (the hop takes 10 frames before)
  hs: number; sqs: number[]; circ?: number[]; fs?: number; hopFs?: number;
  rowOf?: (i: number) => number; showLabels?: boolean; zero?: boolean; robot?: boolean; tagFrom?: number;
};
const HOP = 10;
const NumLine: React.FC<NLP> = ({ ox, unit, y, vmin, vmax, terms, land, hs, sqs, circ, fs = 48, hopFs = 44, rowOf = () => 0, showLabels = true, zero = true, robot = true }) => {
  const f = useCurrentFrame();
  const X = (v: number) => ox + unit * v;
  let j = -1;
  terms.forEach((_, i) => { if (land[i] - HOP <= f) j = i; });
  const hopHeight = (i: number) => (terms[i] - terms[i - 1]) * hs;
  const arcPath = (i: number) => {
    const a = X(terms[i - 1]), b = X(terms[i]), h = hopHeight(i);
    return `M ${a} ${y} Q ${(a + b) / 2} ${y - 2 * h} ${b} ${y}`;
  };
  let rx = 0, ry = 0;
  if (j >= 0) {
    if (j === 0) { rx = X(terms[0]); ry = y - 34; }
    else {
      const tp = ease(f, land[j] - HOP, HOP);
      const a = X(terms[j - 1]), b = X(terms[j]);
      rx = a + (b - a) * tp;
      ry = y - 34 - Math.sin(Math.PI * tp) * hopHeight(j);
    }
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={X(vmin)} x2={X(vmax)} y1={y} y2={y} stroke={GREYB} strokeWidth={6} strokeLinecap="round" />
      {zero && <text x={X(0)} y={y + 122} fontSize={fs - 6} fontWeight={800} fill={C.muted} textAnchor="middle">0</text>}
      {sqs.map((s) => <rect key={s} x={X(s) - 8} y={y + 14} width={16} height={16} rx={3} fill={FAINT} />)}
      {terms.map((v, i) => {
        if (i === 0) return null;
        const p = ease(f, land[i] - HOP, HOP);
        if (p <= 0.003) return null;
        const h = hopHeight(i), mx = (X(terms[i - 1]) + X(v)) / 2;
        const size = terms[i] - terms[i - 1];
        const lvl = size === 1 ? i % 3 : size === 2 ? i % 2 : 0;
        const lab = ease(f, land[i] - 3, 8);
        return (
          <g key={`arc${i}`}>
            <path d={arcPath(i)} fill="none" stroke={VIO} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={0.9} />
            <text x={mx} y={y - h - 14 - lvl * 46} fontSize={hopFs} fontWeight={900} fill={VIO} textAnchor="middle" opacity={size === 1 ? 0 : lab}>+{size}</text>
          </g>
        );
      })}
      {terms.map((v, i) => {
        const here = i === 0 ? 1 : ease(f, land[i], 6);
        if (here <= 0.003) return null;
        const ci = circ ? ease(f, circ[i] ?? NEVER, 12) : 0;
        const col = ci > 0.5 ? OK : C.ink;
        return (
          <g key={`t${i}`} opacity={here}>
            <line x1={X(v)} x2={X(v)} y1={y - 14} y2={y + 10} stroke={col} strokeWidth={5} strokeLinecap="round" />
            {ci > 0.003 && <circle cx={X(v)} cy={y - 2} r={12 + 12 * (1 - ci)} fill="none" stroke={OK} strokeWidth={5} opacity={ci} />}
            {showLabels && <text x={X(v)} y={y + 66 + rowOf(i) * 56} fontSize={fs} fontWeight={800} fill={col} textAnchor="middle">{v}</text>}
          </g>
        );
      })}
      {robot && j >= 0 && (
        <g transform={`translate(${rx} ${ry})`}>
          <line x1={0} x2={0} y1={-26} y2={-38} stroke={VIO} strokeWidth={4} />
          <circle cx={0} cy={-40} r={5} fill={C.amber} />
          <rect x={-22} y={-26} width={44} height={36} rx={11} fill={VIO} />
          <circle cx={-9} cy={-9} r={5} fill="#fff" />
          <circle cx={9} cy={-9} r={5} fill="#fff" />
        </g>
      )}
    </svg>
  );
};

// ---------- the roots row (x2 chips) ----------
type RChip = { v: string | number; s: number; kind?: 'n' | 'bad' | 'grey' | 'good'; strike?: number; pillS?: number };
const RootsRow: React.FC<{ items: RChip[]; y1: number; y2: number; size?: number; x0?: number }> = ({ items, y1, y2, size = 60, x0 = 265 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const row = i < 5 ? 0 : 1, col = i < 5 ? i : i - 5;
        const cx = x0 + col * 280, cy = row ? y2 : y1;
        const p = ease(f, it.s, 10);
        const kind = it.kind ?? 'n';
        const bd = kind === 'bad' ? RED : kind === 'good' ? OK : GREYB;
        const gr = kind === 'grey';
        const pillS = it.pillS ?? it.s;
        const pp = ease(f, pillS, 10);
        return (
          <div key={i}>
            {p > 0.003 && (
              <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, calc(-50% + ${(1 - p) * 16}px))`, opacity: p * (gr ? 0.4 : 1), width: 160, height: 96, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `6px solid ${bd}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: kind === 'bad' ? RED : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
                {it.strike !== undefined ? <Strike s={it.strike}>{it.v}</Strike> : it.v}
              </div>
            )}
            {i > 0 && pp > 0.003 && (
              <div style={{ position: 'absolute', left: cx - (col === 0 ? 150 : 140), top: cy, transform: 'translate(-50%, -50%)', opacity: pp }}>
                <Pill bg={VIO} size={44} style={{ padding: '2px 20px' }}>×2</Pill>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['9', '10', '11', '19', '20'];
const Chips: React.FC<{ cx: number; y: number; starts: number[]; size?: number }> = ({ cx, y, starts, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i], 10);
        if (p < 0.003) return null;
        const hl = f >= starts[i] && f < starts[i] + 30 ? 1 : 0;
        return (
          <div key={c} style={{ position: 'absolute', left: cx + (i - 2) * 224, top: y, width: 200, height: 96, transform: `translate(-50%, calc(-50% + ${(1 - p) * 16}px))`, opacity: p, boxSizing: 'border-box', background: hl ? 'rgba(123,97,255,0.12)' : C.card, borderRadius: 24, border: `${hl ? 8 : 5}px solid ${hl ? VIO : GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: C.ink }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ y: number; start?: number; m1?: number; m2?: number; m3?: number; size?: number; a1?: string }> = ({ y, start = -99, m1 = NEVER, m2 = NEVER, m3 = NEVER, size = 50, a1 = '1' }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 110, top: y, width: 1700, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '16px 40px', textAlign: 'center', fontSize: size, fontWeight: 600, lineHeight: 1.45 }}>
      <Tex tex={`a_1 = ${a1},\\quad a_{n+1} = a_n`} size={size + 14} />
      <Mark on={m1}><Tex tex={'+ \\lfloor \\sqrt{a_n} \\rfloor'} size={size + 14} /></Mark>
      <div>
        How many terms are <Mark on={m2}>perfect squares</Mark> <Mark on={m3}>less than <Tex tex={'10^6'} size={size + 4} /></Mark>?
      </div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const land = TERMS.map(() => NEVER);
  land[0] = -99; land[1] = l(0, 0.4); land[2] = l(0, 0.62); land[3] = l(0, 0.84); land[4] = l(1, 0.4);
  return (
    <AbsoluteFill>
      <NumLine ox={120} unit={26} y={560} vmin={0} vmax={66} terms={TERMS} land={land} hs={16} sqs={SQS} rowOf={(i) => (i < 7 ? i % 2 : 0)} />
      <Fd x={960} y={270} s={l(1, 0.12)}><T tex={'\\text{hop} = \\lfloor \\sqrt{\\text{spot}} \\rfloor'} size={84} /></Fd>
      <Fd x={120 + 26 * 16} y={470} s={l(1, 0.75)}><Txt size={96} color={C.amber} weight={900}>?</Txt></Fd>
      <Fd x={120 + 26 * 64} y={470} s={l(1, 0.85)}><Txt size={96} color={C.amber} weight={900}>?</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <QCard y={140} start={-99} m1={l(2, 0.5)} m2={NEVER} m3={NEVER} />
      <Fd x={960} y={500} s={l(3, 0.15)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <Pill bg={VIO} size={48}>floor = round down</Pill>
          <T tex={'\\sqrt{10} \\approx 3.16 \\;\\Rightarrow\\; \\lfloor \\sqrt{10} \\rfloor = 3'} size={60} />
        </div>
      </Fd>
      <Chips cx={960} y={700} starts={[l(5, 0.1), l(5, 0.4), l(5, 0.7), l(6, 0.1), l(6, 0.55)]} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <QCard y={200} start={-99} m1={l(0, 0.3)} m2={l(1, 0.3)} m3={l(1, 0.6)} size={56} />
      <Chips cx={960} y={640} starts={[-99, -99, -99, -99, -99]} />
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={135} />
    <Chips cx={960} y={450} starts={[-99, -99, -99, -99, -99]} size={52} />
    <PauseCountdown scene={scene} y={700} />
  </AbsoluteFill>
);

// ---------- sol1: build the list ----------
const LIST_X = (i: number) => 150 + i * 96;
const Sol1: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const land = TERMS.map(() => NEVER);
  land[0] = -99;
  land[1] = l(0, 0.78);
  land[2] = l(1, 0.3); land[3] = l(1, 0.8);
  land[4] = l(2, 0.45); land[5] = l(2, 0.65); land[6] = l(2, 0.88);
  land[7] = l(3, 0.5); land[8] = l(3, 0.88);
  land[9] = l(4, 0.45); land[10] = l(4, 0.7); land[11] = l(4, 0.93);
  [0.3, 0.44, 0.58, 0.7, 0.82, 0.95].forEach((t, k) => { land[12 + k] = l(5, t); });
  const circIdx = [0, 3, 8, 17];
  const circ = TERMS.map(() => NEVER);
  [0.3, 0.5, 0.68, 0.86].forEach((t, k) => { circ[circIdx[k]] = l(6, t); });
  const roots = [1, 2, 4, 8];
  return (
    <AbsoluteFill>
      {/* running list */}
      {TERMS.map((v, i) => {
        const p = i === 0 ? 1 : ease(f, land[i], 8);
        if (p < 0.003) return null;
        const ci = ease(f, circ[i], 10);
        const g = ci > 0.5;
        return (
          <div key={i} style={{ position: 'absolute', left: LIST_X(i), top: 168, transform: 'translate(-50%, -50%)', opacity: p, fontSize: 52, fontWeight: 900, color: g ? OK : C.ink, background: g ? 'rgba(33,196,93,0.16)' : 'transparent', borderRadius: 16, padding: '2px 8px', whiteSpace: 'nowrap', border: g ? `4px solid ${OK}` : '4px solid transparent' }}>{v}</div>
        );
      })}
      <NumLine ox={120} unit={26} y={500} vmin={0} vmax={66} terms={TERMS} land={land} hs={16} sqs={SQS} circ={circ} rowOf={(i) => (i < 7 ? i % 2 : 0)} />
      {/* why each hop is that size */}
      <Fd x={700} y={290} s={l(0, 0.25)} e={l(1, 0)}><T tex={'\\lfloor \\sqrt{1} \\rfloor = 1'} size={60} /></Fd>
      <Fd x={700} y={270} s={l(1, 0.5)} e={l(2, 0)}><T tex={'\\lfloor \\sqrt{2} \\rfloor = 1'} size={60} /></Fd>
      <Fd x={700} y={345} s={l(1, 0.85)} e={l(2, 0)}><T tex={'\\lfloor \\sqrt{3} \\rfloor = 1'} size={60} /></Fd>
      <Fd x={700} y={290} s={l(2, 0.1)} e={l(3, 0)}><T tex={'\\lfloor \\sqrt{4} \\rfloor = 2'} size={60} /></Fd>
      <Fd x={700} y={290} s={l(3, 0.1)} e={l(4, 0)}><T tex={'\\lfloor \\sqrt{10} \\rfloor = 3'} size={60} /></Fd>
      <Fd x={900} y={290} s={l(4, 0.1)} e={l(5, 0)}><T tex={'\\lfloor \\sqrt{16} \\rfloor = 4'} size={60} /></Fd>
      {/* roots under the circled squares */}
      <Fd x={250} y={760} s={l(7, 0.1)}><Txt size={52} color={C.muted}>roots</Txt></Fd>
      <RootsRowSmall roots={roots} starts={[l(7, 0.32), l(7, 0.5), l(7, 0.66), l(7, 0.82)]} y={760} />
      <Fd x={1740} y={760} s={l(8, 0.5)}><Pill bg={C.amber} size={52}>guess?</Pill></Fd>
    </AbsoluteFill>
  );
};
const RootsRowSmall: React.FC<{ roots: number[]; starts: number[]; y: number }> = ({ roots, starts, y }) => {
  const f = useCurrentFrame();
  return (
    <>
      {roots.map((v, i) => {
        const p = ease(f, starts[i], 10);
        const pp = ease(f, starts[i] - 4, 10);
        const cx = 560 + i * 300;
        return (
          <div key={i}>
            {p > 0.003 && <div style={{ position: 'absolute', left: cx, top: y, transform: `translate(-50%, calc(-50% + ${(1 - p) * 16}px))`, opacity: p, width: 130, height: 96, boxSizing: 'border-box', background: 'rgba(33,196,93,0.16)', border: `6px solid ${OK}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>{v}</div>}
            {i > 0 && pp > 0.003 && <div style={{ position: 'absolute', left: cx - 150, top: y, transform: 'translate(-50%, -50%)', opacity: pp }}><Pill bg={VIO} size={46} style={{ padding: '2px 20px' }}>×2</Pill></div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- sol2-groups: table ----------
const ROWS: { k: number; lo: number; hi: number; chips: [number, number][] }[] = [
  { k: 4, lo: 16, hi: 25, chips: [[16, 0], [16, 4], [16, 8]] },
  { k: 5, lo: 25, hi: 36, chips: [[25, 3], [25, 8]] },
  { k: 6, lo: 36, hi: 49, chips: [[36, 2], [36, 8]] },
  { k: 7, lo: 49, hi: 64, chips: [[49, 1], [49, 8]] },
  { k: 8, lo: 64, hi: 81, chips: [[64, 0]] },
];
const RY = (i: number) => 215 + i * 118;
const Sol2Groups: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const rowStart = [l(0, 0.35), l(0, 0.45), l(0, 0.55), l(0, 0.65), l(0, 0.75)];
  const chipStart = [l(1, 0.3), l(2, 0.3), l(3, 0.3), l(4, 0.3), l(5, 0.2)];
  const purpleAt = l(5, 0.45), zeroAt = l(5, 0.85);
  const arrow = ease(f, l(5, 0.3), 40);
  return (
    <AbsoluteFill>
      {ROWS.map((r, i) => (
        <div key={r.k}>
          <Fd x={230} y={RY(i)} s={rowStart[i]}><Txt size={54} color={C.ink}>root {r.k}</Txt></Fd>
          <Fd x={560} y={RY(i)} s={rowStart[i]}><T tex={`${r.lo} \\le a < ${r.hi}`} size={52} color={C.muted} /></Fd>
          {r.chips.map(([sq, lo], c) => {
            const s0 = chipStart[i] + c * 8;
            const first = c === 0 && i >= 1;
            const purple = first && f >= purpleAt + (i - 1) * 6;
            const zeroG = c === 0 && i === 4 && f >= zeroAt;
            const hl = i === 0 && c === 1 && f >= l(1, 0.55);
            const leftover = zeroG ? `\\textcolor{#21c45d}{${lo}}` : purple ? `\\textcolor{#7b61ff}{${lo}}` : `${lo}`;
            const p = ease(f, s0, 10);
            if (p < 0.003) return null;
            return (
              <div key={c} style={{ position: 'absolute', left: 920 + c * 205, top: RY(i), transform: `translate(-50%, calc(-50% + ${(1 - p) * 16}px))`, opacity: p, width: 185, height: 92, boxSizing: 'border-box', background: hl ? 'rgba(12,194,129,0.16)' : C.card, border: `6px solid ${zeroG ? OK : hl ? GRN : purple ? VIO : GREYB}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <T tex={`${sq}+${leftover}`} size={50} />
              </div>
            );
          })}
        </div>
      ))}
      <Fd x={1640} y={RY(0)} s={l(1, 0.55)}><T tex={'20 = 16 + 4'} size={56} color={GRN} /></Fd>
      {/* countdown arrow down the first-leftover column */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arrow > 0.01 && (
          <g opacity={ease(f, l(5, 0.3), 8)}>
            <line x1={795} x2={795} y1={RY(1) - 30} y2={RY(1) - 30 + (RY(4) - RY(1) + 60) * arrow} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            {arrow > 0.95 && <path d={`M 773 ${RY(4) + 12} L 795 ${RY(4) + 38} L 817 ${RY(4) + 12}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
          </g>
        )}
      </svg>
      <Fd x={1560} y={RY(3) + 10} s={l(5, 0.6)}><Txt size={56} color={VIO} weight={900}>3 → 2 → 1 → 0</Txt></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol2-why ----------
const PRow: React.FC<{ y: number; s: number; e?: number; tex: string; size?: number; color?: string }> = ({ y, s, e = NEVER, tex, size = 56, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <div style={{ position: 'absolute', left: 940, top: y, transform: `translateY(calc(-50% + ${(1 - ease(f, s, 10)) * 14}px))`, opacity: p, whiteSpace: 'nowrap' }}><T tex={tex} size={size} color={color} /></div>;
};

const Sol2Why: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const Y = 560, U = 64, X = (v: number) => 110 + U * v; // v in units from k^2
  const A = (a: number, b: number, h: number, s: number, label: string, col = VIO) => {
    const p = ease(f, s, 12);
    return (
      <g opacity={p > 0 ? 1 : 0}>
        <path d={`M ${X(a)} ${Y} Q ${(X(a) + X(b)) / 2} ${Y - 2 * h} ${X(b)} ${Y}`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <text x={(X(a) + X(b)) / 2} y={Y - h - 18} fontSize={54} fontWeight={900} fill={col} textAnchor="middle" opacity={p}>{label}</text>
      </g>
    );
  };
  const vis = (s: number, e = NEVER) => ease(f, s, 10) * (1 - ease(f, e, 10));
  const g1 = vis(-99, l(4, 0.0)); // figure 1 (lines 0..3)
  const g2 = vis(l(4, 0.0), l(6, 0.0)); // m figure
  const gap = ease(f, l(2, 0.25), 12);
  const m = (v: number) => X(v);
  return (
    <AbsoluteFill>
      {/* figure 1: group k */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: g1 }}>
        <rect x={X(0)} y={Y - 14} width={9 * U} height={28} fill="rgba(12,194,129,0.18)" />
        <line x1={X(-0.4)} x2={X(10.2)} y1={Y} y2={Y} stroke={GREYB} strokeWidth={6} strokeLinecap="round" />
        <line x1={X(0)} x2={X(0)} y1={Y - 18} y2={Y + 18} stroke={C.ink} strokeWidth={6} />
        <line x1={X(9)} x2={X(9)} y1={Y - 18} y2={Y + 18} stroke={C.ink} strokeWidth={6} />
        <text x={X(0)} y={Y + 78} fontSize={50} fontWeight={800} fill={C.ink} textAnchor="middle">k²</text>
        <text x={X(9)} y={Y + 78} fontSize={50} fontWeight={800} fill={C.ink} textAnchor="middle">(k+1)²</text>
        {f >= l(0, 0.2) && f < l(1, 0.0) && <>
          {A(0, 4, 60, l(0, 0.3), 'k')}
          {A(4, 8, 60, l(0, 0.55), 'k')}
        </>}
        {/* L29: start point k^2 + r */}
        {f >= l(1, 0.35) && (
          <g opacity={ease(f, l(1, 0.35), 10)}>
            <circle cx={X(2)} cy={Y} r={13} fill={VIO} />
            <text x={X(2)} y={Y + 140} fontSize={50} fontWeight={800} fill={VIO} textAnchor="middle">k²+r</text>
            <line x1={X(0)} x2={X(2)} y1={Y + 36} y2={Y + 36} stroke={VIO} strokeWidth={6} />
            <text x={X(1)} y={Y + 100} fontSize={50} fontWeight={900} fill={VIO} textAnchor="middle" >r</text>
          </g>
        )}
        {/* L30: two hops from k^2+r land one short of the next square's start */}
        {f >= l(2, 0.1) && <>
          {A(2, 6, 60, l(2, 0.35), 'k')}
          {A(6, 10, 60, l(2, 0.55), 'k')}
          <circle cx={X(10)} cy={Y} r={13} fill={RED} opacity={ease(f, l(2, 0.7), 8)} />
          <g opacity={gap}>
            <line x1={X(0)} x2={X(9)} y1={Y + 190} y2={Y + 190} stroke={C.ink} strokeWidth={6} />
            <text x={X(4.5)} y={Y + 250} fontSize={50} fontWeight={900} fill={C.ink} textAnchor="middle">2k + 1</text>
          </g>
        </>}
        {f >= l(3, 0.2) && (
          <g opacity={ease(f, l(3, 0.2), 10)}>
            <line x1={X(9)} x2={X(10)} y1={Y - 40} y2={Y - 40} stroke={RED} strokeWidth={8} />
            <text x={X(9.5)} y={Y - 56} fontSize={50} fontWeight={900} fill={RED} textAnchor="middle">r−1</text>
          </g>
        )}
      </svg>
      {/* figure 2: from m^2 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: g2 }}>
        <line x1={m(-0.4)} x2={m(12.4)} y1={Y} y2={Y} stroke={GREYB} strokeWidth={6} strokeLinecap="round" />
        {[0, 4, 8, 12].map((v, i) => (
          <g key={v} opacity={ease(f, l(4, 0.15 + i * 0.12), 8)}>
            <line x1={m(v)} x2={m(v)} y1={Y - 18} y2={Y + 18} stroke={C.ink} strokeWidth={6} />
            <text x={m(v)} y={Y + 78} fontSize={46} fontWeight={800} fill={C.ink} textAnchor="middle">{['m²', 'm²+m', 'm²+2m', 'm²+3m'][i]}</text>
          </g>
        ))}
        {(() => {
          const p = ease(f, l(4, 0.3), 10);
          return p > 0 ? <g opacity={p}>{[A(0, 4, 50, l(4, 0.3), 'm'), A(4, 8, 50, l(4, 0.5), 'm'), A(8, 12, 50, l(4, 0.7), 'm')]}</g> : null;
        })()}
        <g opacity={ease(f, l(5, 0.2), 10)}>
          <line x1={m(9)} x2={m(9)} y1={Y - 40} y2={Y - 150} stroke={GRN} strokeWidth={6} />
          <text x={m(9)} y={Y - 165} fontSize={46} fontWeight={800} fill={GRN} textAnchor="middle">(m+1)²</text>
          <line x1={m(9)} x2={m(12)} y1={Y + 118} y2={Y + 118} stroke={RED} strokeWidth={8} />
          <text x={m(10.5)} y={Y + 178} fontSize={50} fontWeight={900} fill={RED} textAnchor="middle">m−1</text>
        </g>
      </svg>
      {/* left column: the m = 4 example */}
      {[3, 2, 1, 0].map((lo, i) => {
        const s0 = l(6, 0.15 + i * 0.16);
        const zero = i === 3;
        const hit = zero && f >= l(7, 0.55);
        return (
          <Fd key={i} x={480} y={255 + i * 105} s={s0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, width: 700 }}>
              <Txt size={50} color={C.muted}>group {5 + i}</Txt>
              <div style={{ width: 150, height: 84, boxSizing: 'border-box', background: hit ? 'rgba(33,196,93,0.16)' : C.card, border: `6px solid ${hit ? OK : VIO}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, color: hit ? OK : VIO }}>{lo}</div>
              {zero && <T tex={'64 = 8^2'} size={54} color={hit ? OK : C.ink} />}
              {!zero && f >= l(8, 0.4) + i * 8 && <Strike s={l(8, 0.4) + i * 8}><Txt size={48} color={RED}>square?</Txt></Strike>}
            </div>
          </Fd>
        );
      })}
      <Fd x={480} y={155} s={l(6, 0.05)}><Txt size={50} color={VIO} weight={900}>m = 4</Txt></Fd>
      {/* right panel A (lines 0..3) */}
      <PRow y={190} s={l(0, 0.15)} e={l(4, 0)} tex={'\\text{group } k:\\ \\text{every hop} = k'} />
      <PRow y={290} s={l(1, 0.15)} e={l(4, 0)} tex={'k^2 \\le a < (k+1)^2 = k^2+2k+1'} />
      <PRow y={380} s={l(1, 0.6)} e={l(4, 0)} tex={'a = k^2 + r,\\quad 1 \\le r \\le k'} />
      <PRow y={470} s={l(1, 0.85)} e={l(4, 0)} tex={'\\Rightarrow\\ \\text{two hops (}2k\\text{)}'} />
      <PRow y={570} s={l(2, 0.2)} e={l(4, 0)} tex={'(k+1)^2 - k^2 = 2k+1'} />
      <PRow y={700} s={l(3, 0.15)} e={l(4, 0)} tex={'k^2 + r + 2k = (k+1)^2 + (r-1)'} color={GRN} />
      {/* right panel B (lines 4..8) */}
      <PRow y={190} s={l(4, 0.1)} tex={'m^2,\\ m^2+m,\\ m^2+2m'} />
      <PRow y={290} s={l(4, 0.7)} tex={'\\text{then } m^2+3m'} />
      <PRow y={400} s={l(5, 0.25)} tex={'m^2+3m = (m+1)^2 + (m-1)'} color={GRN} />
      <PRow y={505} s={l(6, 0.2)} tex={'m-1,\\ m-2,\\ \\dots,\\ 0'} color={VIO} />
      <PRow y={600} s={l(6, 0.55)} tex={'\\text{groups } m+1,\\ \\dots,\\ 2m'} />
      <PRow y={690} s={l(7, 0.3)} tex={'(2m)^2 \\quad \\text{root } 2m'} />
      <Fd x={1700} y={690} s={l(7, 0.55)} style={{ transform: `translate(-50%, -50%) scale(${pop(f, l(7, 0.55))})` }}><Pill bg={VIO} size={64}>root ×2</Pill></Fd>
      <PRow y={785} s={l(8, 0.25)} tex={'\\text{leftover} \\ne 0 \\Rightarrow \\text{no square}'} color={RED} />
    </AbsoluteFill>
  );
};

// ---------- count ----------
const Count: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const vals = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
  const items: RChip[] = vals.map((v, i) => {
    const s = i < 4 ? l(0, 0.35 + i * 0.15) : l(2, 0.35 + (i - 4) * 0.1);
    return { v, s, pillS: s - 3 };
  });
  items.push({ v: 1024, s: l(3, 0.12), kind: 'bad', strike: l(3, 0.3), pillS: l(3, 0.1) });
  return (
    <AbsoluteFill>
      <Fd x={150} y={150} s={l(0, 0.2)}><Txt size={50} color={C.muted}>roots</Txt></Fd>
      <RootsRow items={items} y1={230} y2={370} />
      <Fd x={780} y={520} s={l(1, 0.35)} e={l(5, 0.1)}><T tex={'n^2 < 1{,}000{,}000 \\iff n < 1000'} size={72} /></Fd>
      <Fd x={640} y={650} s={l(3, 0.45)} e={l(5, 0.1)}><T tex={'2^0,\\ 2^1,\\ \\dots,\\ 2^9'} size={72} color={GRN} /></Fd>
      <Fd x={1330} y={650} s={l(4, 0.9)} e={l(5, 0.1)}><Pill bg={OK} size={60}>B) 10</Pill></Fd>
      <Answer x={1640} y={700} value="10" start={l(4, 0.97)} chime={CHIME} />
      <Fd x={600} y={640} s={l(5, 0.25)}>
        <Card x={0} y={0} w={540} style={{ position: 'relative', padding: '18px 28px', textAlign: 'center' }}>
          <Txt size={46} color={GRN} weight={900}>List</Txt>
          <div style={{ fontSize: 44, fontWeight: 700, whiteSpace: 'normal', lineHeight: 1.25 }}>finds the pattern fast</div>
        </Card>
      </Fd>
      <Fd x={1190} y={640} s={l(5, 0.6)}>
        <Card x={0} y={0} w={540} style={{ position: 'relative', padding: '18px 28px', textAlign: 'center' }}>
          <Txt size={46} color={VIO} weight={900}>Leftover</Txt>
          <div style={{ fontSize: 44, fontWeight: 700, whiteSpace: 'normal', lineHeight: 1.25 }}>proves it</div>
        </Card>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const vals = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
  const aItems: RChip[] = vals.map((v, i) => ({
    v, s: -99, pillS: -99,
    kind: v === 1 && f >= l(0, 0.3) && f < l(1, 0.35) ? 'grey' : v === 1 && f >= l(1, 0.35) ? 'good' : 'n',
  }));
  const cItems: RChip[] = [...aItems.map((a) => ({ ...a, kind: 'n' as const })), { v: 1024, s: l(2, 0.45), kind: 'bad', pillS: l(2, 0.4) }];
  const showA = f < l(4, 0);
  const abEnd = l(2, 0);
  const listVals = [1, 2, 3, 4, 6, 8, 10, 13, 16, 20, 24, 28, 32, 33, 38];
  const lx = (i: number) => 120 + i * 116;
  const hi = new Set([1, 2, 4, 8, 16]);
  return (
    <AbsoluteFill>
      {/* A and C: roots rows */}
      <G s={-99} e={l(4, 0)}>
        <Fd x={190} y={175} s={l(0, 0.1)} e={abEnd}><Pill bg={RED} size={52}>A  9</Pill></Fd>
        <Fd x={190} y={175} s={l(2, 0.15)}><Pill bg={RED} size={52}>C  11</Pill></Fd>
        {showA && <RootsRow items={f < l(2, 0.3) ? aItems : cItems} y1={310} y2={445} />}
        <Fd x={780} y={600} s={l(0, 0.55)} e={l(1, 0.3)}><T tex={'10 - 1 = 9'} size={80} color={RED} /></Fd>
        <Fd x={780} y={600} s={l(1, 0.5)} e={abEnd}><T tex={'1 = 1^2 = a_1'} size={80} color={OK} /></Fd>
        <Fd x={780} y={600} s={l(2, 0.6)}><T tex={'4^0,\\ 4^1,\\ \\dots,\\ 4^{10} \\to 11'} size={72} color={RED} /></Fd>
        <Fd x={900} y={720} s={l(3, 0.35)}><T tex={'1024^2 = 1{,}048{,}576 \\ \\textcolor{#ef4343}{\\ge}\\ 1{,}000{,}000'} size={62} /></Fd>
      </G>
      {/* D and E: the list start */}
      <G s={l(4, 0.0)}>
        <Fd x={250} y={175} s={l(4, 0.05)}><Pill bg={RED} size={52}>D 19 · E 20</Pill></Fd>
        {listVals.map((v, i) => {
          const isG = v === 32;
          const on = hi.has(v) && f >= l(4, 0.4) + (v === 1 ? 0 : v === 2 ? 14 : v === 4 ? 28 : v === 8 ? 42 : 56);
          const bad = (v === 2 || v === 8) && f >= l(5, 0.35 + (v === 8 ? 0.15 : 0));
          const ghost = isG ? ease(f, l(5, 0.6), 10) : ease(f, l(4, 0.0) + i * 3, 8);
          return (
            <div key={i} style={{ position: 'absolute', left: lx(i), top: 330, transform: 'translate(-50%,-50%)', opacity: ghost, fontSize: 60, fontWeight: 900, color: isG ? RED : bad ? RED : on ? C.amber : C.ink, background: on && !bad ? 'rgba(245,159,10,0.18)' : 'transparent', borderRadius: 14, padding: '2px 10px', border: `4px solid ${on && !bad ? C.amber : bad ? RED : 'transparent'}`, whiteSpace: 'nowrap' }}>
              {isG ? <Strike s={l(5, 0.65)}>{v}</Strike> : v}
            </div>
          );
        })}
        {(f >= l(5, 0.35)) && [1, 5].map((idx) => (
          <Fd key={idx} x={lx(idx) + 20} y={425} s={l(5, 0.35 + (idx === 5 ? 0.15 : 0))}><Txt size={44} color={RED}>not a square</Txt></Fd>
        ))}
        <Fd x={lx(12) - 20} y={425} s={l(5, 0.65)}><Txt size={44} color={RED}>skipped!</Txt></Fd>
        <Fd x={960} y={560} s={l(6, 0.15)}><T tex={'2^0,\\ 2^1,\\ \\dots,\\ 2^{19} \\to 20 \\text{ (without } 2^0\\text{: 19)}'} size={62} /></Fd>
        <Fd x={960} y={690} s={l(6, 0.5)}><T tex={'2^{19} = 524{,}288 < 10^6 < 2^{20} = 1{,}048{,}576'} size={60} /></Fd>
      </G>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <QCard y={230} start={l(0, 0.1)} a1="9" m2={l(1, 0.3)} m3={l(1, 0.6)} size={56} />
      <Fd x={960} y={600} s={l(0, 0.55)}><Pill bg={VIO} size={60}>same rule, new start</Pill></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={140} a1="9" size={52} />
    <PauseCountdown scene={scene} y={600} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VT = [9, 12, 15, 18, 22, 26, 31, 36];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const land = VT.map((_, i) => (i === 0 ? -99 : l(0, 0.2 + (i - 1) * 0.105)));
  const mini = 1 - ease(f, l(1, 0.0), 10);
  const lo = [[3, '16+2', 2], [5, '25+1', 1], [7, '36+0', 0]] as const;
  const vals = [3, 6, 12, 24, 48, 96, 192, 384, 768];
  const items: RChip[] = vals.map((v, i) => ({ v, s: i < 6 ? l(1, 0.15 + i * 0.12) : l(2, 0.2 + (i - 6) * 0.2), pillS: (i < 6 ? l(1, 0.15 + i * 0.12) : l(2, 0.2 + (i - 6) * 0.2)) - 3 }));
  items.push({ v: 1536, s: l(3, 0.12), kind: 'bad', strike: l(3, 0.3), pillS: l(3, 0.1) });
  return (
    <AbsoluteFill>
      <div style={{ opacity: mini }}>
        <NumLine ox={-234} unit={48} y={470} vmin={8} vmax={38} terms={VT} land={land} hs={22} sqs={[9, 16, 25, 36]} zero={false} />
        <Fd x={960} y={250} s={l(0, 0.05)}><T tex={'9 = 3^2'} size={72} /></Fd>
        {lo.map(([idx, tex, n], k) => (
          <Fd key={idx} x={-234 + 48 * VT[idx]} y={640} s={l(0, 0.55 + k * 0.17)}><T tex={`\\textcolor{${n === 0 ? '#21c45d' : '#7b61ff'}}{${tex}}`} size={56} /></Fd>
        ))}
        <Fd x={1540} y={190} s={l(0, 0.6)}><T tex={'2,\\ 1,\\ 0'} size={72} color={VIO} /></Fd>
      </div>
      <Fd x={150} y={150} s={l(1, 0.05)}><Txt size={50} color={C.muted}>roots</Txt></Fd>
      <RootsRow items={items} y1={270} y2={410} />
      <Fd x={960} y={600} s={l(3, 0.5)}><T tex={'1536 > 1000'} size={72} color={RED} /></Fd>
      <Answer x={1640} y={700} value="9" start={l(3, 0.97)} chime={CHIME} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const RCard: React.FC<{ x: number; start: number; end: number; children: React.ReactNode }> = ({ x, start, end, children }) => (
  <Fd x={x} y={460} s={start} e={end}>
    <div style={{ width: 1100, height: 400, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${GREYB}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 24 }}>
      {children}
    </div>
  </Fd>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <RCard x={960} start={l(0, 0.35)} end={l(1, 0.25)}>
        <T tex={'\\text{term} = \\text{square} + \\text{leftover}'} size={76} />
        <T tex={'20 = 16 + 4'} size={64} color={GRN} />
      </RCard>
      <RCard x={960} start={l(1, 0.3)} end={l(2, 0.0)}>
        <T tex={'\\text{leftover: } 3 \\to 2 \\to 1 \\to 0'} size={76} color={VIO} />
        <Txt size={52} color={C.muted}>then the root doubles</Txt>
        <T tex={'1,\\ 2,\\ 4,\\ 8,\\ \\dots'} size={64} color={GRN} />
      </RCard>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const ox = 20, unit = 9.3, y = 400;
  const X = (v: number) => ox + unit * v;
  const hs = 26;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It&apos;s <span style={{ color: RED }}>20?</span></span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        <line x1={X(0)} x2={X(66)} y1={y} y2={y} stroke={GREYB} strokeWidth={8} strokeLinecap="round" />
        {SQS.map((s) => <rect key={s} x={X(s) - 7} y={y + 14} width={14} height={14} rx={3} fill={FAINT} />)}
        {TERMS.map((v, i) => i > 0 && (
          <path key={i} d={`M ${X(TERMS[i - 1])} ${y} Q ${(X(TERMS[i - 1]) + X(v)) / 2} ${y - 2 * (v - TERMS[i - 1]) * hs} ${X(v)} ${y}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
        ))}
        {TERMS.map((v) => <circle key={v} cx={X(v)} cy={y} r={6} fill={C.ink} />)}
        <g transform={`translate(${X(57)} ${y - 175}) scale(1.5)`}>
          <line x1={0} x2={0} y1={-34} y2={-50} stroke={VIO} strokeWidth={6} />
          <circle cx={0} cy={-54} r={7} fill={C.amber} />
          <rect x={-30} y={-34} width={60} height={50} rx={14} fill={VIO} />
          <circle cx={-12} cy={-12} r={7} fill="#fff" />
          <circle cx={12} cy={-12} r={7} fill="#fff" />
        </g>
      </svg>
    </ThumbFrame>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, sol1: Sol1, 'sol2-groups': Sol2Groups, 'sol2-why': Sol2Why,
  count: Count, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

