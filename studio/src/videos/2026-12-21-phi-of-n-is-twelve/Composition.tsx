import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-phi-of-n-is-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;
const OFF = -1000; // "already there" start frame
const DKGREEN = '#12843b';
const GREENBG = 'rgba(33,196,93,0.18)';
const REDBG = 'rgba(239,67,67,0.13)';
const PINK = '#e0529c';
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- maths helpers ----------
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const phi = (n: number) => {
  let c = 0;
  for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
  return c;
};
const FAM: Record<number, string> = { 2: C.violet, 4: C.violet, 8: C.violet, 16: C.violet, 3: C.amber, 9: C.amber, 5: C.blue, 7: PINK, 13: C.primary, 11: '#8a91a0' };

// ---------- small building blocks ----------
const P: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; start: number; end?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, w = 900, size = 52, color = C.ink, start, end, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {children}
    </div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.violet, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 26px', textAlign: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
/** Centred Tex line across the stage. */
const TexRow: React.FC<{ y: number; tex: string; size?: number; color?: string; start: number; end?: number; x?: number; w?: number }> = ({ y, tex, size = 64, color = C.ink, start, end, x = 0, w = 1920 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Kind = 'plain' | 'good' | 'bad' | 'self';
const KC: Record<Kind, { b: string; bg: string; t: string }> = {
  plain: { b: C.line, bg: C.card, t: C.ink },
  good: { b: C.green, bg: GREENBG, t: DKGREEN },
  bad: { b: C.red, bg: REDBG, t: C.red },
  self: { b: '#c4c9d6', bg: '#e9ecf3', t: C.muted },
};
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; text: React.ReactNode; kind?: Kind; start?: number; size?: number }> = ({ x, y, w = 115, h = 105, text, kind = 'plain', start = 0, size = 52 }) => {
  const f = useCurrentFrame();
  const k = KC[kind];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: k.bg, border: `6px solid ${k.b}`, borderRadius: 22, fontSize: size, fontWeight: 900, color: k.t, textDecoration: kind === 'bad' ? 'line-through' : 'none', textDecorationThickness: 6, ...fadeUp(f, start, 10) }}>
      {text}
    </div>
  );
};

/** A brick: prime power on top, "φ = k" underneath. */
const Brick: React.FC<{ n: number; x: number; y: number; s?: number; start?: number; bad?: boolean; glow?: boolean; label?: string; ls?: number }> = ({ n, x, y, s = 140, start = 0, bad = false, glow = false, label, ls }) => {
  const f = useCurrentFrame();
  const col = bad ? C.red : FAM[n] ?? C.muted;
  const p = start <= OFF / 2 ? 1 : pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s * 1.1, boxSizing: 'border-box', background: bad ? REDBG : '#fff', border: `${s > 110 ? 7 : 6}px solid ${col}`, borderRadius: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})`, boxShadow: glow ? `0 0 26px ${col}` : '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: s * 0.44, fontWeight: 900, lineHeight: 1, color: bad ? C.red : C.ink }}>{n}</div>
      <div style={{ fontSize: ls ?? Math.max(30, s * 0.25), fontWeight: 800, color: col, marginTop: 6, whiteSpace: 'nowrap' }}>{label ?? `φ = ${phi(n)}`}</div>
      {bad && <div style={{ position: 'absolute', right: -14, top: -22, fontSize: 52, fontWeight: 900, color: C.red }}>✗</div>}
    </div>
  );
};

/** The "found" tray: chips only, never a running count. */
type TItem = { n: number; start: number; from?: Pt; pulse?: number };
const Tray: React.FC<{ items: TItem[]; glowFrom?: number }> = ({ items, glowFrom }) => {
  const f = useCurrentFrame();
  const glow = glowFrom === undefined ? 0 : ease(f, glowFrom, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 132, width: 220, textAlign: 'right', fontSize: 40, fontWeight: 800, color: C.muted }}>Found:</div>
      {items.map((it, i) => {
        if (f < it.start) return null;
        const sx = 1120 + i * 128;
        const sy = 118;
        const e = ease(f, it.start, 20);
        const x = it.from ? it.from[0] + (sx - it.from[0]) * e : sx;
        const y = it.from ? it.from[1] + (sy - it.from[1]) * e : sy;
        const sc = it.from ? 1 : it.start <= OFF / 2 ? 1 : pop(f, it.start);
        const bump = it.pulse === undefined ? 0 : ease(f, it.pulse, 6) * (1 - ease(f, it.pulse + 10, 10));
        return (
          <div key={it.n} style={{ position: 'absolute', left: x, top: y, width: 112, height: 76, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: GREENBG, border: `5px solid ${C.green}`, borderRadius: 20, fontSize: 48, fontWeight: 900, color: DKGREEN, transform: `scale(${sc * (1 + 0.25 * bump)})`, boxShadow: `0 0 ${(18 + 24 * glow + 20 * bump)}px rgba(33,196,93,${0.35 + 0.4 * glow})` }}>
            {it.n}
          </div>
        );
      })}
    </>
  );
};

// ---------- clock ----------
const hpos = (h: number, cx: number, cy: number, r: number): Pt => [cx + r * Math.sin((h * Math.PI) / 6), cy - r * Math.cos((h * Math.PI) / 6)];
const ClockFace: React.FC<{ cx: number; cy: number; r: number; dotR?: number; fs?: number; labels?: boolean; color: (h: number) => string | null; o?: number }> = ({ cx, cy, r, dotR = 34, fs = 40, labels = true, color, o = 1 }) => (
  <g opacity={o}>
    <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => {
      const [x, y] = hpos(h, cx, cy, r);
      const c = color(h);
      return (
        <g key={h}>
          <circle cx={x} cy={y} r={dotR} fill={c ?? '#fff'} stroke={c ?? C.muted} strokeWidth={4} />
          {labels && (
            <text x={x} y={y + 2} fill={c ? '#fff' : C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={fs} textAnchor="middle" dominantBaseline="central">
              {h}
            </text>
          )}
        </g>
      );
    })}
  </g>
);
const Hops: React.FC<{ cx: number; cy: number; r: number; dotR?: number; seq: number[]; start: number; per: number; color: string; w?: number; o?: number }> = ({ cx, cy, r, dotR = 34, seq, start, per, color, w = 7, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {seq.slice(0, -1).map((h, i) => {
        const a = hpos(h, cx, cy, r);
        const b = hpos(seq[i + 1], cx, cy, r);
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const d: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
        const s: Pt = [a[0] + d[0] * (dotR + 3), a[1] + d[1] * (dotR + 3)];
        const e: Pt = [b[0] - d[0] * (dotR + 3), b[1] - d[1] * (dotR + 3)];
        const prog = clamp01((f - (start + i * per)) / per);
        if (prog <= 0) return null;
        const t: Pt = [s[0] + (e[0] - s[0]) * prog, s[1] + (e[1] - s[1]) * prog];
        const n: Pt = [-d[1], d[0]];
        const ah = 16 + w;
        return (
          <g key={i}>
            <line x1={s[0]} y1={s[1]} x2={t[0]} y2={t[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.75} />
            {prog >= 1 && <polygon points={`${e[0]},${e[1]} ${e[0] - d[0] * ah + n[0] * ah * 0.5},${e[1] - d[1] * ah + n[1] * ah * 0.5} ${e[0] - d[0] * ah - n[0] * ah * 0.5},${e[1] - d[1] * ah - n[1] * ah * 0.5}`} fill={color} opacity={0.85} />}
          </g>
        );
      })}
    </g>
  );
};
const visitedSet = (f: number, seq: number[], start: number, per: number) => {
  const s = new Set<number>();
  seq.forEach((h, j) => {
    if (j === 0 ? f >= start - 2 : f >= start + j * per) s.add(h);
  });
  return s;
};

// ---------- question card ----------
const CHN = [4, 5, 6, 7, 8];
const QCard: React.FC<{ x: number; y: number; w: number; compact?: boolean; card: number; def: number; q: number; ch: number; lit?: number; green?: number }> = ({ x, y, w, compact = false, card, def, q, ch, lit = -1, green = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: compact ? 530 : 600, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.line}`, borderRadius: 32, padding: '24px 40px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)', ...fadeUp(f, card) }}>
      <div style={{ fontSize: 40, fontWeight: 800, color: C.violet }}>AMC 10-style question</div>
      <div style={{ fontSize: compact ? 42 : 50, fontWeight: 700, lineHeight: 1.3, marginTop: 14, opacity: ease(f, def, 12) }}>
        <Tex tex={T`\varphi(n)`} size={compact ? 46 : 54} /> counts the numbers from 1 to n that share no factor with n, other than 1.
      </div>
      <div style={{ fontSize: compact ? 46 : 56, fontWeight: 900, lineHeight: 1.3, marginTop: 20, opacity: ease(f, q, 12) }}>
        For how many positive whole numbers n is <Tex tex={T`\varphi(n)=12`} size={compact ? 50 : 60} />?
      </div>
      <div style={{ display: 'flex', gap: 18, marginTop: 30 }}>
        {CHN.map((n, i) => {
          const L = lit === i;
          const G = green === i;
          return (
            <div key={i} style={{ flex: 1, textAlign: 'center', boxSizing: 'border-box', padding: '10px 0', borderRadius: 20, fontSize: compact ? 52 : 64, fontWeight: 900, background: G ? GREENBG : L ? C.violetSoft : '#fff', border: `6px solid ${G ? C.green : L ? C.violet : C.line}`, color: G ? DKGREEN : C.ink, transform: `scale(${L ? 1.07 : 1})`, boxShadow: G ? '0 0 30px rgba(33,196,93,0.6)' : '0 4px 14px rgba(30,40,80,0.07)', ...(L || G ? {} : fadeUp(f, ch + i * 5, 10)) }}>
              <span style={{ color: G ? DKGREEN : C.muted, fontSize: compact ? 34 : 40, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {n}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- scenes ----------
const HOP5 = [12, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7, 12];
const HOP4 = [12, 4, 8, 12];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const B = f >= l(1, 0);
  const s5 = 8;
  const p5 = 8;
  const s4 = l(1, 0.12);
  const p4 = 18;
  const seq = B ? HOP4 : HOP5;
  const vis = visitedSet(f, seq, B ? s4 : s5, B ? p4 : p5);
  const cnt = vis.size;
  const colr = B ? C.amber : C.green;
  const o = B ? ease(f, l(1, 0), 8) : 1;
  return (
    <>
      <Stage>
        <ClockFace cx={960} cy={430} r={300} color={(h) => (vis.has(h) ? colr : null)} o={o} />
        <Hops cx={960} cy={430} r={300} seq={seq} start={B ? s4 : s5} per={B ? p4 : p5} color={colr} o={o} />
      </Stage>
      <div style={{ position: 'absolute', left: 90, top: 340, width: 400, textAlign: 'center', fontSize: 110, fontWeight: 900, color: colr === C.green ? DKGREEN : '#b36f00', opacity: o }}>
        hop {B ? 4 : 5}
      </div>
      <div style={{ position: 'absolute', left: 1400, top: 290, width: 470, textAlign: 'center', opacity: o }}>
        <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1, color: B ? C.red : DKGREEN }}>{cnt}</div>
        <div style={{ fontSize: 60, fontWeight: 800, color: B ? C.red : DKGREEN }}>of 12 hours</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const L3 = scene.lines[3];
  const b = [0.0, 0.24, 0.43, 0.62, 0.8, 1.0];
  let lit = -1;
  if (L3 && f >= l(3, 0)) {
    const u = (f - l(3, 0)) / L3.frames;
    for (let i = 0; i < 5; i++) if (u >= b[i] && u < b[i + 1]) lit = i;
  }
  return <QCard x={130} y={150} w={1660} card={l(0, 0.1)} def={l(0, 0.1)} q={l(0, 0.1)} ch={l(0, 0.1)} lit={lit} />;
};

const Name: SceneComponent = () => <QCard x={70} y={150} w={1380} compact card={OFF} def={OFF} q={OFF} ch={OFF} />;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const GOOD = [1, 5, 7, 11];
  const ns = Array.from({ length: 12 }, (_, i) => i + 1);
  const clockC = (h: number) => {
    const k = GOOD.indexOf(h);
    return k >= 0 && f >= l(1, 0.3 + k * 0.12) ? C.green : null;
  };
  return (
    <>
      {ns.map((n) => {
        const st = f >= l(0, 0.2 + (n - 1) * 0.05);
        const kind: Kind = !st ? 'plain' : GOOD.includes(n) ? 'good' : 'bad';
        return <Tile key={n} x={150 + (n - 1) * 135} y={200} text={n} kind={kind} start={l(0, 0.02)} />;
      })}
      <P x={150} y={330} w={1600} size={46} color={C.muted} start={l(0, 0.85)}>
        Struck out: they share a 2 or a 3 with 12.
      </P>
      <TexRow y={440} x={60} w={800} tex={T`\varphi(12)=4`} size={96} color={DKGREEN} start={l(1, 0.1)} />
      <P x={60} y={580} w={800} size={56} color={DKGREEN} align="center" start={l(1, 0.5)}>
        the good hops: 1, 5, 7, 11
      </P>
      <Box x={110} y={720} w={780} start={l(2, 0.2)} color={C.violet} size={46}>
        find EVERY n with <Tex tex={T`\varphi(n)=12`} size={50} />
      </Box>
      <Stage>
        <g opacity={ease(f, l(1, 0.05), 12)}>
          <ClockFace cx={1380} cy={620} r={190} dotR={34} fs={38} color={clockC} />
        </g>
      </Stage>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={70} y={150} w={1240} compact card={OFF} def={OFF} q={OFF} ch={OFF} />
    <Countdown scene={scene} seconds={5} x={1580} y={400} tick={TICK} />
  </>
);

const Prime: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ns = Array.from({ length: 13 }, (_, i) => i + 1);
  return (
    <>
      {ns.map((n) => {
        const kind: Kind = n === 13 ? (f >= l(0, 0.8) ? 'self' : 'plain') : f >= l(0, 0.1 + (n - 1) * 0.055) ? 'good' : 'plain';
        return n === 13 && f >= l(1, 0.55) ? null : <Tile key={n} x={115 + (n - 1) * 135} y={250} text={n} kind={kind} start={l(0, 0.02)} />;
      })}
      <P x={115} y={385} w={1500} size={46} color={DKGREEN} start={l(0, 0.35)}>
        1 to 12: none share a factor with 13
      </P>
      <P x={1500} y={385} w={330} size={42} color={C.muted} align="center" start={l(0, 0.8)} end={l(1, 0.55)}>
        itself
      </P>
      <TexRow y={470} tex={T`\varphi(13)=12`} size={110} color={DKGREEN} start={l(1, 0.1)} />
      <Box x={620} y={700} w={680} start={l(2, 0.1)} color={C.violet} size={60}>
        <Tex tex={T`\varphi(p)=p-1`} size={72} />
      </Box>
      <Tray items={[{ n: 13, start: l(1, 0.55), from: [115 + 12 * 135, 250] }]} />
    </>
  );
};

const Power: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s9 = (n: number) => (n % 3 === 0 ? (f >= l(0, 0.3 + (n / 3 - 1) * 0.18) ? 'bad' : 'plain') : f >= l(1, 0) ? 'good' : 'plain');
  const s8 = (n: number) => (n % 2 === 0 ? (f >= l(2, 0.1 + (n / 2 - 1) * 0.15) ? 'bad' : 'plain') : f >= l(2, 0.7) ? 'good' : 'plain');
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => i + 1).map((n) => (
        <Tile key={n} x={330 + (n - 1) * 140} y={235} w={118} text={n} kind={s9(n) as Kind} start={l(0, 0.02)} />
      ))}
      <TexRow y={355} tex={T`\varphi(9)=9-3=6`} size={80} color={DKGREEN} start={l(1, 0.1)} />
      {Array.from({ length: 8 }, (_, i) => i + 1).map((n) => (
        <Tile key={n} x={330 + (n - 1) * 140} y={510} w={118} text={n} kind={s8(n) as Kind} start={l(2, 0.0)} />
      ))}
      <TexRow y={640} tex={T`\varphi(8)=8-4=4`} size={80} color={DKGREEN} start={l(2, 0.75)} />
      <Tray items={[{ n: 13, start: OFF }]} />
    </>
  );
};

const GR = { x0: 620, cw: 118, y0: 330, rh: 104 };
const cellXY = (n: number): Pt => [GR.x0 + (n % 7) * GR.cw, GR.y0 + (n % 3) * GR.rh];
const Glue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const ns = Array.from({ length: 21 }, (_, i) => i + 1);
  const gridO = ease(f, l(1, 0), 10);
  const redO = ease(f, l(4, 0.15), 12);
  const grnO = ease(f, l(4, 0.55), 12);
  return (
    <>
      <TexRow y={300} tex={T`21=3\times7`} size={120} start={l(0, 0.15)} end={l(1, 0)} />
      <Box x={600} y={500} w={720} start={l(0, 0.6)} end={l(1, 0)} color={C.green} size={56}>
        no common factor
      </Box>
      <div style={{ opacity: gridO }}>
        <P x={GR.x0} y={205} w={840} size={40} color={C.muted} align="center" start={l(1, 0.0)}>
          remainder after ÷ 7
        </P>
        {Array.from({ length: 7 }, (_, c) => (
          <div key={c} style={{ position: 'absolute', left: GR.x0 + c * GR.cw, top: 258, width: GR.cw - 8, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted }}>
            {c}
          </div>
        ))}
        <P x={60} y={405} w={420} size={40} color={C.muted} align="center" start={l(1, 0.0)}>
          remainder after ÷ 3
        </P>
        {Array.from({ length: 3 }, (_, r) => (
          <div key={r} style={{ position: 'absolute', left: 500, top: GR.y0 + r * GR.rh + 26, width: 100, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted }}>
            {r}
          </div>
        ))}
        {Array.from({ length: 21 }, (_, k) => {
          const r = Math.floor(k / 7);
          const c = k % 7;
          const n = ns.find((v) => v % 3 === r && v % 7 === c)!;
          const isRed = r === 0 || c === 0;
          const bg = isRed ? `rgba(239,67,67,${0.16 * redO})` : `rgba(33,196,93,${0.2 * grnO})`;
          return (
            <div key={k} style={{ position: 'absolute', left: GR.x0 + c * GR.cw, top: GR.y0 + r * GR.rh, width: GR.cw - 8, height: GR.rh - 8, boxSizing: 'border-box', borderRadius: 16, border: `4px solid ${isRed && redO > 0.5 ? C.red : !isRed && grnO > 0.5 ? C.green : C.line}`, background: bg === '' ? '#fff' : redO > 0 || grnO > 0 ? bg : '#fff' }} />
          );
        })}
        {ns.map((n) => {
          const [x, y] = cellXY(n);
          const st = l(1, 0.1) + n * 7;
          const e = ease(f, st, 10);
          const bad = (n % 3 === 0 || n % 7 === 0) && redO > 0.5;
          return (
            <div key={n} style={{ position: 'absolute', left: x, top: y - (1 - e) * 60, width: GR.cw - 8, height: GR.rh - 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: bad ? C.red : C.ink, opacity: e }}>
              {n}
            </div>
          );
        })}
      </div>
      <P x={0} y={675} w={1920} size={50} align="center" start={l(2, 0.3)} end={l(4, 0)}>
        same row: ×3 apart · same column: ×7 apart
      </P>
      <P x={0} y={735} w={1920} size={50} align="center" color={DKGREEN} start={l(3, 0.05)} end={l(4, 0)}>
        3 and 7 share no factor, so ×3 and ×7 ⇒ ×21
      </P>
      <P x={0} y={795} w={1920} size={50} align="center" color={DKGREEN} start={l(3, 0.55)} end={l(4, 0)}>
        but 1 to 21 are never 21 apart
      </P>
      <TexRow y={400} x={1450} w={430} tex={T`2\times6`} size={100} color={DKGREEN} start={l(4, 0.7)} />
      <TexRow y={655} tex={T`\varphi(21)=\varphi(3)\times\varphi(7)=2\times6=12`} size={64} color={DKGREEN} start={l(5, 0.05)} />
      <Box x={310} y={750} w={1300} start={l(5, 0.55)} color={C.violet} size={42}>
        φ multiplies across parts with no common factor
      </Box>
      <Tray items={[{ n: 13, start: OFF }, { n: 21, start: l(5, 0.3), from: [GR.x0 + 20, GR.y0 + 10] }]} />
    </>
  );
};

const SHELF: { n: number; gap: number }[] = [
  { n: 2, gap: 0 }, { n: 4, gap: 12 }, { n: 8, gap: 12 }, { n: 3, gap: 44 }, { n: 9, gap: 12 }, { n: 5, gap: 44 }, { n: 7, gap: 44 }, { n: 13, gap: 44 },
];
const shelfX = (() => {
  const xs: number[] = [];
  let x = 0;
  SHELF.forEach((b, i) => {
    x += b.gap + (i ? 140 : 0);
    xs.push(x);
  });
  const total = xs[xs.length - 1] + 140;
  return xs.map((v) => v + (1920 - total) / 2);
})();

const Bricks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, l(2, 0), 8) }}>
        <Brick n={4} x={780} y={230} s={150} start={l(0, 0.2)} />
        <Brick n={5} x={990} y={230} s={150} start={l(0, 0.35)} />
      </div>
      <TexRow y={470} tex={T`n=4\times5=20`} size={72} start={l(1, 0.15)} end={l(2, 0)} />
      <TexRow y={580} tex={T`\varphi(n)=\varphi(4)\times\varphi(5)=2\times4=8`} size={64} color={DKGREEN} start={l(1, 0.5)} end={l(2, 0)} />
      <Box x={440} y={195} w={1040} start={l(2, 0.02)} color={C.violet} size={46}>
        φ(brick) must divide 12
      </Box>
      {SHELF.map((b, i) => (
        <Brick key={b.n} n={b.n} x={shelfX[i]} y={290} start={l(2, 0.18 + i * 0.09)} />
      ))}
      <Brick n={11} x={620} y={485} start={l(3, 0.35)} bad />
      <Brick n={16} x={820} y={485} start={l(3, 0.6)} bad />
      <P x={1020} y={530} w={800} size={46} color={C.red} start={l(3, 0.7)}>
        φ = 10 and φ = 8 don't divide 12
      </P>
      <TexRow y={680} x={60} w={1000} tex={T`\varphi(\text{brick})\ge\dfrac{\text{brick}}{2}`} size={60} start={l(4, 0.15)} />
      <Box x={1100} y={705} w={740} start={l(4, 0.55)} color={C.red} size={46}>
        past 24: φ &gt; 12 <span style={{ color: C.red }}>✗</span>
      </Box>
      <Tray items={[{ n: 13, start: OFF }, { n: 21, start: OFF }]} />
    </>
  );
};

const ComboRow: React.FC<{ y: number; bricks: number[]; result: number; phiTex: string; start: number }> = ({ y, bricks, result, phiTex, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  const rx = 80 + bricks.length * 158 + 6;
  return (
    <div style={{ opacity: o }}>
      {bricks.map((n, k) => (
        <Brick key={k} n={n} x={80 + k * 158} y={y} s={140} ls={48} label={`φ=${phi(n)}`} start={start + k * 6} glow={n === 2 && bricks.length > 1} />
      ))}
      <div style={{ position: 'absolute', left: rx, top: y + 8, fontSize: 64, fontWeight: 900, color: DKGREEN, whiteSpace: 'nowrap' }}>= {result}</div>
      <div style={{ position: 'absolute', left: rx, top: y + 88, whiteSpace: 'nowrap' }}>
        <Tex tex={phiTex} size={40} color={C.muted} />
      </div>
    </div>
  );
};

const Combos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const endChime = Math.max(l(7, 0.5), l(7, 0.97) - 20);
  const cellW = 360;
  const cx = (c: number) => 1130 + c * 380;
  const cy = (r: number) => 480 + r * 160;
  const cell = (r: number, c: number, start: number, txt: React.ReactNode, kind: 'good' | 'bad', sub?: string) => {
    const p = pop(f, start);
    if (p <= 0.01) return null;
    const col = kind === 'bad' ? C.red : C.green;
    return (
      <div key={`${r}${c}`} style={{ position: 'absolute', left: cx(c), top: cy(r), width: cellW, height: 104, boxSizing: 'border-box', borderRadius: 20, border: `6px solid ${col}`, background: kind === 'bad' ? REDBG : GREENBG, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${p})` }}>
        <div style={{ fontSize: sub ? 46 : 52, fontWeight: 900, color: kind === 'bad' ? C.red : DKGREEN, whiteSpace: 'nowrap', textDecoration: kind === 'bad' ? 'line-through' : 'none', textDecorationThickness: 5 }}>{txt}</div>
        {sub && <div style={{ fontSize: 36, fontWeight: 800, color: col, whiteSpace: 'nowrap' }}>{sub}</div>}
      </div>
    );
  };
  const items: TItem[] = [
    { n: 13, start: OFF },
    { n: 21, start: OFF, pulse: l(4, 0.1) },
    { n: 26, start: l(2, 0.55) },
    { n: 28, start: l(4, 0.45) },
    { n: 36, start: l(4, 0.7) },
    { n: 42, start: l(6, 0.5) },
  ];
  return (
    <>
      <P x={80} y={205} w={800} size={44} color={C.violet} start={l(0, 0.2)} end={l(1, 0.1)}>
        pick bricks so their φ's multiply to 12
      </P>
      <ComboRow y={240} bricks={[13]} result={13} phiTex={T`\varphi:\ 12`} start={l(1, 0.2)} />
      <ComboRow y={420} bricks={[13, 2]} result={26} phiTex={T`\varphi:\ 12\times1=12`} start={l(2, 0.35)} />
      <ComboRow y={600} bricks={[7, 3, 2]} result={42} phiTex={T`\varphi:\ 6\times2\times1=12`} start={l(6, 0.1)} />
      <TexRow y={205} x={1000} w={880} tex={T`6\times2=12`} size={60} color={C.violet} start={l(3, 0.1)} end={l(7, 0)} />
      <Brick n={7} x={975} y={cy(0) - 25} s={140} ls={48} label="φ=6" start={l(3, 0.35)} />
      <Brick n={9} x={975} y={cy(1) - 25} s={140} ls={48} label="φ=6" start={l(3, 0.5)} />
      <div style={{ opacity: 1 - ease(f, l(7, 0), 8) }}>
        <Brick n={3} x={cx(0) + 120} y={290} s={140} ls={48} label="φ=2" start={l(3, 0.65)} />
        <Brick n={4} x={cx(1) + 120} y={290} s={140} ls={48} label="φ=2" start={l(3, 0.8)} />
      </div>
      {cell(0, 0, l(4, 0.1), '7 × 3 = 21', 'good', undefined)}
      {cell(0, 1, l(4, 0.4), '7 × 4 = 28', 'good')}
      {cell(1, 1, l(4, 0.65), '9 × 4 = 36', 'good')}
      {cell(1, 0, l(5, 0.1), '9 × 3', 'bad', 'one prime twice')}
      <P x={1000} y={765} w={880} size={40} color={C.muted} start={l(6, 0.4)} end={l(7, 0)}>
        28 and 36 already have a 2: it's inside the 4.
      </P>
      <P x={1000} y={205} w={880} size={50} color={C.red} start={l(7, 0.05)}>
        4 × 3, 2 × 2 × 3 ✗<br />no brick has φ = 3
      </P>
      <Box x={540} y={255} w={380} start={l(7, 0.55)} color={C.green} size={48}>
        6 numbers
      </Box>
      <div style={{ position: 'absolute', left: 1000, top: 365, display: 'flex', gap: 10 }}>
        {CHN.map((n, i) => {
          const G = i === 2 && f >= endChime;
          return (
            <div key={i} style={{ width: 168, height: 84, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${G ? C.green : C.line}`, background: G ? GREENBG : '#fff', fontSize: 52, fontWeight: 900, color: G ? DKGREEN : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: G ? '0 0 26px rgba(33,196,93,0.7)' : 'none', ...(f >= l(7, 0.05) ? fadeUp(f, l(7, 0.05) + i * 4, 8) : { opacity: 0 }) }}>
              <span style={{ color: G ? DKGREEN : C.muted, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {n}
            </div>
          );
        })}
      </div>
      <Tray items={items} glowFrom={l(7, 0.5)} />
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const c1 = 70;
  const c2 = 400;
  const c3 = 1040;
  const ry = (r: number) => 305 + r * 80;
  const H = 70;
  const labels = ['no 2', 'one 2', 'one 4', 'an 8', 'a 16'];
  const row = (r: number, start: number, bad?: boolean) => (
    <div key={r} style={{ position: 'absolute', left: 50, top: ry(r), width: 1820, height: H, boxSizing: 'border-box', borderRadius: 20, background: bad ? REDBG : C.card, border: `4px solid ${bad ? C.red : C.line}`, ...fadeUp(f, start, 10) }} />
  );
  const cellT = (r: number, x: number, start: number, w: number, children: React.ReactNode, color = C.ink, size = 46) => (
    <P key={`${r}-${x}-${start}`} x={x} y={ry(r) + 4} w={w} size={size} color={color} start={start}>
      {children}
    </P>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 112, display: 'flex', gap: 14 }}>
        {[3, 5, 7, 9, 13].map((n, i) => (
          <div key={n} style={{ width: 168, height: 100, position: 'relative' }}>
            <Brick n={n} x={0} y={0} s={96} start={l(1, 0.08 + i * 0.09)} label={`φ=${phi(n)}`} />
            {n === 13 && null}
          </div>
        ))}
      </div>
      <P x={560} y={128} w={380} size={40} color={C.muted} align="right" start={l(1, 0.02)}>
        odd bricks:
      </P>
      <P x={c1} y={238} w={320} size={38} color={C.muted} start={l(0, 0.3)}>
        twos in n
      </P>
      <P x={c2} y={238} w={620} size={38} color={C.muted} start={l(0, 0.3)}>
        odd part needs φ =
      </P>
      <P x={c3} y={238} w={600} size={38} color={C.muted} start={l(0, 0.3)}>
        n =
      </P>
      {[0, 1, 2, 3, 4].map((r) => row(r, l(0, 0.4 + r * 0.1), r >= 3 && f >= l(r === 3 ? 6 : 7, 0.5)))}
      {labels.map((t, r) => cellT(r, c1 + 20, l(0, 0.45 + r * 0.1), 300, t, C.ink, 46))}
      {/* none */}
      <P x={c2 + 20} y={ry(0) + 6} w={600} size={46} start={l(2, 0.1)}>
        <Tex tex={T`12`} size={50} />
      </P>
      {cellT(0, c3 + 20, l(2, 0.5), 800, '13  and  7 × 3 = 21', DKGREEN)}
      {/* one 2 */}
      <P x={c2 + 20} y={ry(1) + 6} w={620} size={46} start={l(3, 0.1)}>
        <Tex tex={T`12\ \ (\varphi(2m)=\varphi(m))`} size={44} />
      </P>
      {cellT(1, c3 + 20, l(3, 0.5), 800, '26  and  42', DKGREEN)}
      {/* one 4 */}
      <P x={c2 + 20} y={ry(2) + 6} w={620} size={46} start={l(4, 0.3)}>
        <Tex tex={T`\varphi(4)=2\Rightarrow6`} size={46} />
      </P>
      {cellT(2, c3 + 20, l(4, 0.7), 400, '7 or 9', C.ink)}
      {cellT(2, c3 + 330, l(5, 0.2), 500, '→  28  and  36', DKGREEN)}
      {/* 8 */}
      <P x={c2 + 20} y={ry(3) + 6} w={620} size={46} start={l(6, 0.1)}>
        <Tex tex={T`\varphi(8)=4\Rightarrow3`} size={46} />
      </P>
      {cellT(3, c3 + 20, l(6, 0.5), 840, '✗  odd φ\'s are all even', C.red, 42)}
      {/* 16 */}
      <P x={c2 + 20} y={ry(4) + 6} w={620} size={46} start={l(7, 0.1)}>
        <Tex tex={T`\varphi(16)=8\nmid12`} size={46} />
      </P>
      {cellT(4, c3 + 20, l(7, 0.35), 840, '✗  none', C.red, 42)}
      <TexRow y={ry(5) + 5} x={60} w={560} tex={T`2+2+2=6`} size={64} color={DKGREEN} start={l(7, 0.7)} />
      <Box x={700} y={ry(5) + 5} w={1170} start={l(8, 0.2)} color={C.violet} size={42}>
        Pick it when doubling the odd answers saves work
      </Box>
    </>
  );
};

const TCard: React.FC<{ x: number; y: number; start: number; letter: string; num: number; children: React.ReactNode }> = ({ x, y, start, letter, num, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 350, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '14px 30px', boxShadow: '0 10px 30px rgba(30,40,80,0.10)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.red }}>
        Choice {letter}: {num}
      </div>
      {children}
    </div>
  );
};
const NChip: React.FC<{ n: number; x: number; y: number; start: number; kind?: 'ok' | 'bad' | 'miss'; size?: number; w?: number; sub?: string }> = ({ n, x, y, start, kind = 'ok', size = 44, w = 100, sub }) => {
  const f = useCurrentFrame();
  const col = kind === 'bad' ? C.red : kind === 'miss' ? C.muted : C.green;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${col}`, background: kind === 'bad' ? REDBG : kind === 'miss' ? '#eef0f5' : GREENBG, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: kind === 'bad' ? C.red : kind === 'miss' ? C.muted : DKGREEN, textDecoration: kind === 'miss' ? 'line-through' : 'none', ...fadeUp(f, start, 10) }}>
      {n}
      {sub && <div style={{ position: 'absolute', top: 74, fontSize: 30, fontWeight: 800, color: col, whiteSpace: 'nowrap', textDecoration: 'none' }}>{sub}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const X = [60, 980];
  const Y = [115, 475];
  const dl = [1, 5, 7, 11, 13, 17, 19, 23];
  return (
    <>
      <TCard x={X[0]} y={Y[0]} start={l(0, 0.05)} letter="A" num={4}>
        <P x={30} y={80} w={820} size={40} color={C.muted} start={l(0, 0.2)}>
          each prime only once
        </P>
        {[13, 21, 26, 42].map((n, i) => (
          <NChip key={n} n={n} x={30 + i * 118} y={150} start={l(0, 0.3 + i * 0.08)} />
        ))}
        <NChip n={28} x={30 + 4 * 118 + 20} y={150} start={l(0, 0.7)} kind="miss" sub="missed" />
        <NChip n={36} x={30 + 5 * 118 + 20} y={150} start={l(0, 0.78)} kind="miss" sub="missed" />
      </TCard>
      <TCard x={X[1]} y={Y[0]} start={l(1, 0.05)} letter="B" num={5}>
        <P x={30} y={78} w={820} size={42} color={C.red} start={l(1, 0.3)}>
          <Tex tex={T`\varphi(4)=3`} size={46} /> ✗ (4 treated like a prime)
        </P>
        {[13, 20, 21, 26, 42].map((n, i) => (
          <NChip key={n} n={n} x={30 + i * 108} y={150} w={96} start={l(2, 0.1 + i * 0.07)} kind={n === 20 ? 'bad' : 'ok'} sub={n === 20 ? '4 × 5' : undefined} />
        ))}
        <NChip n={28} x={30 + 5 * 108 + 14} y={150} w={96} start={l(2, 0.5)} kind="miss" />
        <NChip n={36} x={30 + 6 * 108 + 14} y={150} w={96} start={l(2, 0.55)} kind="miss" />
        <P x={30} y={262} w={820} size={42} color={DKGREEN} start={l(2, 0.7)}>
          <Tex tex={T`\varphi(4)=2`} size={46} /> (only 1 and 3)
        </P>
      </TCard>
      <TCard x={X[0]} y={Y[1]} start={l(3, 0.05)} letter="D" num={7}>
        <P x={30} y={78} w={820} size={40} color={C.muted} start={l(3, 0.2)}>
          needs a 7th number, but 24 is a near miss:
        </P>
        <TexRow y={128} x={0} w={880} tex={T`\varphi(24)=8`} size={52} color={C.red} start={l(3, 0.45)} />
        {dl.map((n, i) => (
          <NChip key={n} n={n} x={30 + i * 104} y={235} w={96} size={48} start={l(3, 0.55 + i * 0.04)} kind="ok" />
        ))}
      </TCard>
      <TCard x={X[1]} y={Y[1]} start={l(4, 0.05)} letter="E" num={8}>
        <P x={30} y={78} w={820} size={40} color={C.muted} start={l(4, 0.2)}>
          needs 2 more numbers
        </P>
        <TexRow y={135} x={0} w={880} tex={T`\varphi(52)=24=2\times\varphi(26)`} size={52} color={C.red} start={l(4, 0.4)} />
        <P x={30} y={235} w={820} size={40} color={C.red} start={l(4, 0.6)}>
          doubling an EVEN answer doubles φ
        </P>
      </TCard>
    </>
  );
};

const VarCard: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, padding: '26px 40px', textAlign: 'center', boxShadow: '0 10px 30px rgba(30,40,80,0.10)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 54, fontWeight: 800 }}>For how many positive whole numbers n is</div>
      <div style={{ marginTop: 10 }}>
        <Tex tex={T`\varphi(n)=8\,?`} size={110} />
      </div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <P x={0} y={170} w={1920} size={110} color={C.violet} align="center" weight={900} start={l(0, 0.15)}>
        Your turn!
      </P>
      <VarCard x={260} y={380} w={1400} start={l(1, 0.1)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarCard x={50} y={260} w={1300} start={OFF} />
    <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const endChime = Math.max(l(2, 0.5), l(2, 0.97) - 20);
  const sh = [{ n: 2, g: 0 }, { n: 4, g: 12 }, { n: 8, g: 12 }, { n: 16, g: 12 }, { n: 3, g: 44 }, { n: 5, g: 44 }];
  let x = 0;
  const xs = sh.map((b, i) => {
    x += b.g + (i ? 140 : 0);
    return x;
  });
  const tot = xs[xs.length - 1] + 140;
  const x0 = (1920 - tot) / 2;
  const rows: { bricks: number[]; r: number; tex: string; start: number; col: number; y: number }[] = [
    { bricks: [16], r: 16, tex: T`\varphi:\ 8`, start: l(1, 0.05), col: 0, y: 330 },
    { bricks: [5, 3], r: 15, tex: T`\varphi:\ 4\times2=8`, start: l(1, 0.3), col: 0, y: 500 },
    { bricks: [5, 4], r: 20, tex: T`\varphi:\ 4\times2=8`, start: l(1, 0.5), col: 0, y: 670 },
    { bricks: [8, 3], r: 24, tex: T`\varphi:\ 4\times2=8`, start: l(1, 0.75), col: 1, y: 330 },
    { bricks: [5, 3, 2], r: 30, tex: T`\varphi:\ 4\times2\times1=8`, start: l(2, 0.1), col: 1, y: 500 },
  ];
  return (
    <>
      {sh.map((b, i) => (
        <Brick key={b.n} n={b.n} x={x0 + xs[i]} y={150} s={140} start={l(0, 0.1 + i * 0.12)} />
      ))}
      {rows.map((r, k) => {
        const bx = 100 + r.col * 900;
        return (
          <div key={k}>
            <VRow x={bx} y={r.y} bricks={r.bricks} result={r.r} tex={r.tex} start={r.start} />
          </div>
        );
      })}
      <Box x={1000} y={690} w={520} start={l(2, 0.55)} color={C.green} size={60}>
        5 numbers
      </Box>
      <Sequence from={endChime} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};
const VRow: React.FC<{ x: number; y: number; bricks: number[]; result: number; tex: string; start: number }> = ({ x, y, bricks, result, tex, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      {bricks.map((n, k) => (
        <Brick key={k} n={n} x={x + k * 118} y={y} s={104} start={start + k * 6} />
      ))}
      <div style={{ position: 'absolute', left: x + bricks.length * 118 + 10, top: y + 22, fontSize: 64, fontWeight: 900, color: DKGREEN, whiteSpace: 'nowrap' }}>= {result}</div>
      <div style={{ position: 'absolute', left: x, top: y + 118, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={40} color={C.muted} />
      </div>
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const NS = [13, 21, 26, 28, 36, 42];
  return (
    <>
      <Stage>
        {NS.map((n, i) => {
          const cx = 190 + i * 308;
          const o = ease(f, l(0, 0.1 + i * 0.1), 12);
          return (
            <g key={n} opacity={o}>
              <ClockFace cx={cx} cy={290} r={100} dotR={17} labels={false} color={() => C.green} />
            </g>
          );
        })}
      </Stage>
      {NS.map((n, i) => (
        <P key={n} x={190 + i * 308 - 100} y={420} w={200} size={64} color={DKGREEN} align="center" weight={900} start={l(0, 0.15 + i * 0.1)}>
          {n}
        </P>
      ))}
      <P x={0} y={520} w={1920} size={60} align="center" weight={900} start={l(0, 0.7)}>
        6 clocks with exactly 12 good hops
      </P>
      <div style={{ position: 'absolute', left: 150, top: 640, width: 1620, display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center', ...fadeUp(f, l(1, 0.1)) }}>
        {['prime-power bricks', 'φ values multiply', 'list every combination'].map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ boxSizing: 'border-box', background: C.card, border: `6px solid ${[C.violet, C.amber, C.green][i]}`, borderRadius: 24, padding: '18px 26px', fontSize: 46, fontWeight: 900, textAlign: 'center', ...fadeUp(f, l(1, 0.15 + i * 0.2)) }}>{t}</div>
            {i < 2 && <div style={{ fontSize: 60, fontWeight: 900, color: C.muted }}>→</div>}
          </div>
        ))}
      </div>
      <SignOff start={l(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: Name,
  asked: Asked,
  try1: Try1,
  'sol1-prime': Prime,
  'sol1-power': Power,
  'sol1-glue': Glue,
  'sol1-bricks': Bricks,
  'sol1-combos': Combos,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a 13-dot ring with a green hop star and a check; faded dashed "?" rings beside it.
export const Thumb: React.FC = () => {
  const cx = 235;
  const cy = 330;
  const r = 190;
  const pos = (k: number): Pt => [cx + r * Math.sin((k * 2 * Math.PI) / 13), cy - r * Math.cos((k * 2 * Math.PI) / 13)];
  const path: number[] = [];
  for (let i = 0; i <= 13; i++) path.push((i * 5) % 13);
  const star = path.map((k) => pos(k).join(',')).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Only <span style={{ color: C.red }}>13?</span></span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
        <polyline points={star} fill="none" stroke={C.green} strokeWidth={7} strokeLinejoin="round" opacity={0.8} />
        {Array.from({ length: 13 }, (_, k) => (
          <circle key={k} cx={pos(k)[0]} cy={pos(k)[1]} r={19} fill={C.green} stroke="#fff" strokeWidth={4} />
        ))}
        <circle cx={cx + 150} cy={cy + 235} r={52} fill={C.green} stroke="#fff" strokeWidth={6} />
        <path d={`M ${cx + 128} ${cy + 236} L ${cx + 145} ${cy + 254} L ${cx + 176} ${cy + 216}`} fill="none" stroke="#fff" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        {[
          [560, 130, 86],
          [575, 320, 80],
          [560, 510, 86],
        ].map(([x, y, rr], i) => (
          <g key={i} opacity={0.55}>
            <circle cx={x} cy={y} r={rr} fill="none" stroke={C.muted} strokeWidth={7} strokeDasharray="14 12" />
            <text x={x} y={y + 4} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={96} textAnchor="middle" dominantBaseline="central">
              ?
            </text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
