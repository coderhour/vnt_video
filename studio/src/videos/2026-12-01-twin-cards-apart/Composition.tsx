import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-twin-cards-apart';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R = String.raw;

const COL: Record<number, string> = { 1: '#0cc281', 2: '#7b61ff', 3: '#f59e0b', 4: '#3b82f6' };
const RED = C.red;
const GOOD = C.green;
const GREY = '#8a91a0';
const GLUE = '#fbbf24';
const VALS = ['840', '864', '1008', '1080', '1260'];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.25} />
  </Sequence>
);

// ---------- cards ----------
type Tok = { n: number; g: boolean; sub?: string; plain?: boolean };
/** "1 2 [1] p4 1a" : [n] = glued twin pair, pN = plain card (no twin), "1a" = subscripted. */
const parse = (s: string): Tok[] =>
  s.split(' ').map((t) => {
    if (t.startsWith('[')) return { n: +t[1], g: true };
    if (t.startsWith('p')) return { n: +t[1], g: false, plain: true };
    return { n: +t[0], g: false, sub: t.slice(1) || undefined };
  });
const place = (toks: Tok[], x: number, k = 1, gap = 20) => {
  let cx = x;
  return toks.map((t) => {
    const w = (t.g ? 220 : 110) * k;
    const r = { ...t, x: cx, w };
    cx += w + gap * k;
    return r;
  });
};

const Card: React.FC<{ x: number; y: number; n: number; k?: number; o?: number; sub?: string; plain?: boolean; scale?: number; glow?: number }> = ({ x, y, n, k = 1, o = 1, sub, plain, scale = 1, glow = 0 }) => (
  <div
    style={{
      position: 'absolute', left: x, top: y, width: 110 * k, height: 150 * k, boxSizing: 'border-box', borderRadius: 16 * k, background: '#fff',
      border: `${Math.max(3, 4 * k)}px solid ${plain ? '#b8bfcc' : COL[n]}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 72 * k, fontWeight: 900, color: '#333', opacity: o, transform: `scale(${scale})`,
      boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${COL[n]}55, 0 6px 14px rgba(30,40,80,0.10)` : '0 4px 12px rgba(30,40,80,0.10)',
    }}
  >
    {n}
    {sub && <span style={{ position: 'absolute', right: 8 * k, bottom: 4 * k, fontSize: 30 * k, fontWeight: 800, color: GREY }}>{sub}</span>}
  </div>
);

const Glued: React.FC<{ x: number; y: number; n: number; k?: number; o?: number; scale?: number }> = ({ x, y, n, k = 1, o = 1, scale = 1 }) => (
  <div style={{ opacity: o, transform: `scale(${scale})`, transformOrigin: `${x + 110 * k}px ${y + 75 * k}px` }}>
    <div style={{ position: 'absolute', left: x - 7, top: y - 7, width: 220 * k + 14, height: 150 * k + 14, borderRadius: 22 * k, border: `3px dashed ${COL[n]}`, background: `${COL[n]}1f` }} />
    <Card x={x} y={y} n={n} k={k} />
    <Card x={x + 110 * k} y={y} n={n} k={k} />
    <div style={{ position: 'absolute', left: x + 110 * k - 9 * k, top: y + 48 * k, width: 18 * k, height: 54 * k, borderRadius: 9 * k, background: GLUE, border: '2px solid #b45309' }} />
  </div>
);

const TickSvg: React.FC<{ cx: number; cy: number; s?: number; start: number; color?: string }> = ({ cx, cy, s = 44, start, color = GOOD }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <path d={`M ${cx - 0.38 * s} ${cy + 0.02 * s} L ${cx - 0.1 * s} ${cy + 0.3 * s} L ${cx + 0.4 * s} ${cy - 0.3 * s}`} stroke={color} strokeWidth={0.17 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} />
  );
};
const XSvg: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 44, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  const h = s * 0.4;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} stroke={RED} strokeWidth={0.17 * s} strokeLinecap="round">
      <path d={`M ${cx - h} ${cy - h} L ${cx + h} ${cy + h}`} />
      <path d={`M ${cx + h} ${cy - h} L ${cx - h} ${cy + h}`} />
    </g>
  );
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; sw?: number }> = ({ x1, x2, y, start, color = RED, sw = 7 }) => {
  const f = useCurrentFrame();
  return <path d={`M ${x1} ${y} V ${y + 16} H ${x2} V ${y}`} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 8)} />;
};
const Arc: React.FC<{ x1: number; x2: number; y: number; color: string; start: number; rise?: number }> = ({ x1, x2, y, color, start, rise = 46 }) => {
  const f = useCurrentFrame();
  const len = 400;
  const p = ease(f, start, 14);
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - rise * 2} ${x2} ${y}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} opacity={p > 0 ? 1 : 0} />;
};

type RowProps = {
  toks: string; x: number; y: number; k?: number; o?: number; start?: number; stag?: number;
  touch?: number; ticks?: { start: number; stag: number }; pulse?: (i: number, f: number) => number; glueAt?: number; gap?: number;
};
/** A row of cards (and glued pairs), with optional red touch brackets and green boundary ticks. */
const CardRow: React.FC<RowProps> = ({ toks, x, y, k = 1, o = 1, start, stag = 5, touch, ticks, pulse, glueAt, gap = 20 }) => {
  const f = useCurrentFrame();
  const ps = place(parse(toks), x, k, gap);
  return (
    <>
      {ps.map((t, i) => {
        const oo = start === undefined ? o : o * ease(f, start + stag * i, 8);
        const lift = start === undefined ? 0 : (1 - ease(f, start + stag * i, 8)) * 18;
        const bump = pulse ? pulse(i, f) : 0;
        if (t.g) return <Glued key={i} x={t.x} y={y + lift} n={t.n} k={k} o={oo} scale={(glueAt === undefined ? 1 : 0.88 + 0.12 * pop(f, glueAt)) * (1 + 0.1 * bump)} />;
        return <Card key={i} x={t.x} y={y + lift} n={t.n} k={k} o={oo} sub={t.sub} plain={t.plain} scale={1 + 0.14 * bump} glow={bump} />;
      })}
      <Over>
        {touch !== undefined &&
          ps.map((t, i) => {
            const u = ps[i + 1];
            if (!u || t.g || u.g || t.n !== u.n || t.plain) return null;
            return <Bracket key={i} x1={t.x + t.w / 2} x2={u.x + u.w / 2} y={y + 150 * k + 12 * k} start={touch} sw={Math.max(4, 7 * k)} />;
          })}
        {ticks &&
          ps.slice(0, -1).map((t, i) => (
            <TickSvg key={i} cx={(t.x + t.w + ps[i + 1].x) / 2} cy={y + 150 * k + 34 * k} s={Math.max(26, 42 * k)} start={ticks.start + ticks.stag * i} />
          ))}
      </Over>
    </>
  );
};

// ---------- maths and labels ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: string; o?: number }> = ({ x, y, tex, start, size = 56, color, box, o = 1 }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: (fu.opacity as number) * o, transform: fu.transform, ...(box && { border: `5px solid ${box}`, borderRadius: 20, padding: '6px 22px', background: '#fff' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type TermItem = { sign?: string; tex: string; s: number; box?: boolean; label?: string; color?: string; sub?: string };
const Terms: React.FC<{ x: number; y: number; size: number; items: TermItem[]; gap?: number }> = ({ x, y, size, items, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', gap, whiteSpace: 'nowrap' }}>
      {items.map((it, i) => {
        const fu = fadeUp(f, it.s);
        const sc = it.sign === '−' ? RED : it.sign === '+' ? GOOD : C.ink;
        return (
          <div key={i} style={{ ...fu, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: size * 0.2 }}>
              {it.sign && <span style={{ fontSize: size, fontWeight: 900, color: sc }}>{it.sign}</span>}
              <div style={it.box ? { border: `6px solid ${GOOD}`, borderRadius: 22, padding: '4px 24px', background: '#fff' } : undefined}>
                <Tex tex={it.tex} size={size} color={it.color} />
              </div>
            </div>
            {it.sub && <div style={{ marginTop: 4 }}><Tex tex={it.sub} size={48} color={C.violet} /></div>}
            {it.label && <div style={{ fontSize: 40, fontWeight: 800, color: GREY, marginTop: 6 }}>{it.label}</div>}
          </div>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; children: React.ReactNode; o?: number; out?: number; pulse?: number }> = ({ x, y, w, h = 76, start, color = C.line, children, o = 1, out, pulse = 0 }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start, 10);
  const oo = (fu.opacity as number) * o * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: oo, transform: `${fu.transform} scale(${1 + 0.06 * pulse})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {children}
    </div>
  );
};

/** Answer choices A-E. `ok` = [index, frame] gets a green outline and check. */
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; gap?: number; ok?: [number, number]; chipH?: number }> = ({ x, y, start, w = 210, gap = 22, ok, chipH = 80 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const good = ok && ok[0] === i && f >= ok[1];
        const p = good ? pop(f, ok![1]) : 0;
        return (
          <Chip key={v} x={x + i * (w + gap)} y={y} w={w} h={chipH} start={start(i)} color={good ? GOOD : C.line} pulse={Math.max(0, p - 0.6)}>
            <span style={{ color: GREY, fontSize: 32 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <span style={{ color: GOOD, fontSize: 50, marginLeft: -2 }}>✓</span>}
          </Chip>
        );
      })}
    </>
  );
};

const SignStrip: React.FC<{ x: number; y: number; pitch: number; start: (i: number) => number; labels: React.ReactNode[]; size?: number }> = ({ x, y, pitch, start, labels, size = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {labels.map((lab, i) => {
        const p = pop(f, start(i));
        const minus = i % 2 === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: pitch - 20, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: f >= start(i) ? 1 : 0 }}>
            <div style={{ width: size, height: size, borderRadius: '50%', background: minus ? RED : GOOD, color: '#fff', fontSize: size * 0.8, fontWeight: 900, lineHeight: `${size * 0.9}px`, textAlign: 'center', transform: `scale(${p}) rotate(${(1 - p) * 90}deg)` }}>{minus ? '−' : '+'}</div>
            <div style={{ marginTop: 14, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{lab}</div>
          </div>
        );
      })}
    </>
  );
};

const TChips: React.FC<{ x: number; y: number; start: (i: number) => number; out?: number; pulse?: (i: number) => number }> = ({ x, y, start, out, pulse }) => (
  <>
    {[1, 2, 3, 4].map((n, i) => (
      <Chip key={n} x={x + (i % 2) * 560} y={y + Math.floor(i / 2) * 96} w={530} start={start(i)} color={COL[n]} out={out} pulse={pulse ? pulse(i) : 0}>
        <span style={{ color: COL[n], fontSize: 48 }}>{n}s</span> touch <span style={{ fontSize: 48 }}>630</span>
      </Chip>
    ))}
  </>
);

// ---------- sol2 table ----------
const TC = (i: number) => 410 + i * 350;
type Cell = { t: string; s: number; c?: string } | null;
const Table: React.FC<{ y: number; start: number; rows: { label: string; cells: Cell[] }[]; hl?: { col: number; from: number; to: number } | null }> = ({ y, start, rows, hl }) => {
  const f = useCurrentFrame();
  const H = 64;
  const heads = ['0 touches', '1 touch', '2 touches', '3 touches'];
  const hlo = hl ? ease(f, hl.from, 8) * (1 - ease(f, hl.to - 8, 8)) : 0;
  return (
    <>
      {hl && <div style={{ position: 'absolute', left: TC(hl.col) - 8, top: y - 6, width: 346, height: H * (rows.length + 1) + 8, borderRadius: 18, background: C.violetSoft, opacity: hlo }} />}
      {heads.map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: TC(i), top: y, width: 330, height: H - 8, textAlign: 'center', fontSize: 44, fontWeight: 900, color: COL[[0, 1, 2, 3][i] + 1] === undefined ? C.ink : C.ink, borderBottom: `4px solid ${C.line}`, opacity: ease(f, start, 10) }}>{h}</div>
      ))}
      {rows.map((r, ri) => (
        <div key={r.label}>
          <div style={{ position: 'absolute', left: 100, top: y + H * (ri + 1) + 6, width: 290, fontSize: 38, fontWeight: 800, color: GREY, opacity: ease(f, start, 10) }}>{r.label}</div>
          {r.cells.map((c, ci) => (
            <div key={ci} style={{ position: 'absolute', left: TC(ci) + 40, top: y + H * (ri + 1) + 4, width: 250, height: H - 12, boxSizing: 'border-box', borderRadius: 16, border: c ? 'none' : `3px dashed ${C.line}`, textAlign: 'center', fontSize: 52, fontWeight: 900, lineHeight: `${H - 12}px`, color: c?.c ?? C.ink, opacity: ease(f, start, 10), background: c && f >= c.s ? C.card : 'transparent' }}>
              {c && f >= c.s ? <span style={{ display: 'inline-block', transform: `scale(${0.7 + 0.3 * pop(f, c.s)})` }}>{c.t}</span> : null}
            </div>
          ))}
        </div>
      ))}
    </>
  );
};

// =====================================================================================
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const rev = interpolate(f, [T(0, 0.15), T(0, 0.85)], [0, 1], clamp);
  const wob = Math.sin((f - T(0, 0.9)) / 3) * 8 * (f > T(0, 0.9) && f < T(0, 0.9) + 40 ? 1 : 0);
  return (
    <Bg>
      <CardRow toks="1 2 1 2 3 4 3 4" x={100} y={270} ticks={{ start: 4, stag: 4 }} />
      <Over>
        <TickSvg cx={610} cy={190} s={90} start={6} />
      </Over>
      <Text x={680} y={140} w={600} size={52} color={GOOD} style={{ opacity: ease(f, 6, 10) }}>no matches</Text>
      <div style={{ position: 'absolute', left: 1190, top: 300, width: 700, overflow: 'hidden', whiteSpace: 'nowrap' }}>
        <div style={{ clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)` }}>
          <Tex tex={R`2520 - 4 \times 630 = \textcolor{#ef4343}{0}`} size={58} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 1700, top: 150, fontSize: 130, fontWeight: 900, color: RED, opacity: ease(f, T(0, 0.85), 8), transform: `scale(${pop(f, T(0, 0.85))}) rotate(${wob}deg)` }}>?</div>
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 470;
  const ps = place(parse('1 1 2 2 3 3 4 4'), 100);
  const pulse = (i: number, ff: number) => {
    const j = Math.floor(i / 2);
    const s = T(2, 0.12 + 0.15 * j);
    return Math.sin(Math.PI * Math.min(1, Math.max(0, (ff - s) / 20)));
  };
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 100, top: 110, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 38px', fontSize: 46, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span>Eight cards are numbered <Tex tex="1,1,2,2,3,3,4,4" size={50} /> and put in a row. </span>
        <span>Cards with the same number look the same. </span>
        <span>In how many different orders do <Mark on={T(3, 0.25)}>no two neighboring cards</Mark> show the same number?</span>
      </div>
      <CardRow toks="1 1 2 2 3 3 4 4" x={100} y={Y} start={0} stag={4} pulse={pulse} />
      <Over>
        {f >= T(3, 0.3) &&
          ps.slice(0, -1).map((t, i) => (
            <text key={i} x={t.x + t.w + 10} y={Y + 150 + 56} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.violet} opacity={ease(f, T(3, 0.3) + i * 3, 8)}>≠</text>
          ))}
      </Over>
      <ChRow x={391} y={735} start={(i) => [T(4, 0.3), T(4, 0.7), T(5, 0.3), T(5, 0.7), T(6, 0.3)][i]} />
    </Bg>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 300;
  const px = (i: number) => 100 + 130 * i;
  const sw = ease(f, T(1, 0.25), 22);
  const lift = Math.sin(Math.PI * sw) * 52;
  const ca = (i: number) => px(i) + 55;
  return (
    <Bg>
      {[2, 3, 4, 5, 6, 7].map((i) => (
        <Card key={i} x={px(i)} y={Y} n={Math.floor(i / 2) + 1} />
      ))}
      <Card x={px(0) + 130 * sw} y={Y - lift} n={1} />
      <Card x={px(1) - 130 * sw} y={Y + lift} n={1} />
      <Over>
        {[0, 1, 2, 3].map((j) => (
          <Arc key={j} x1={ca(2 * j)} x2={ca(2 * j + 1)} y={Y - 8} color={COL[j + 1]} start={T(0, 0.28 + 0.12 * j)} />
        ))}
      </Over>
      <Text x={100} y={160} w={400} size={56} weight={900} color={C.violet} style={{ opacity: ease(f, T(0, 0.2), 10) }}>twins</Text>
      <Pill x={1200} y={300} color={RED} style={{ fontSize: 52, opacity: ease(f, T(0, 0.65), 8), transform: `scale(${pop(f, T(0, 0.65))})` }}>never touch</Pill>
      <div style={{ position: 'absolute', left: 1200, top: 430, fontSize: 56, fontWeight: 900, color: GOOD, background: C.card, borderRadius: 22, padding: '8px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, T(1, 0.62), 8), transform: `scale(${pop(f, T(1, 0.62))})` }}>= same row</div>
      <Text x={100} y={530} w={900} size={44} color={GREY} style={{ opacity: ease(f, T(2, 0.0), 10) }}>rows of numbers</Text>
      <CardRow toks="1 2 1 2 3 4 3 4" x={100} y={590} start={T(2, 0.1)} stag={7} />
    </Bg>
  );
};

const PauseQ: React.FC<{ scene: Scene; toks: string; text: React.ReactNode; chips?: boolean }> = ({ scene, toks, text, chips }) => (
  <Bg>
    <Text x={100} y={130} w={1100} size={52}>{text}</Text>
    <CardRow toks={toks} x={100} y={330} />
    {chips && <ChRow x={100} y={600} w={210} gap={16} start={() => 0} />}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} toks="1 1 2 2 3 3 4 4" chips text="How many orders have no two neighbors equal?" />;

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 270;
  const subs = f >= T(1, 0.12);
  const ps = place(parse('1 1 2 2 3 3 4 4'), 100);
  return (
    <Bg>
      <Pill x={100} y={150} color={C.violet} style={{ opacity: ease(f, T(0, 0.15), 10) }}>All rows − bad rows</Pill>
      <CardRow toks={subs ? '1a 1b 2a 2b 3a 3b 4a 4b' : '1 1 2 2 3 3 4 4'} x={100} y={Y} start={T(0, 0.45)} stag={4} />
      <Eq x={1200} y={290} tex={R`8! = 40320`} start={T(1, 0.5)} size={60} />
      <Over>
        {[0, 1, 2, 3].map((j) => {
          const a = ps[2 * j].x + 55;
          const b = ps[2 * j + 1].x + 55;
          const s = T(2, 0.2 + 0.1 * j);
          const o = ease(f, s, 8);
          return (
            <g key={j} opacity={o}>
              <path d={`M ${a} ${Y + 175} Q ${(a + b) / 2} ${Y + 215} ${b} ${Y + 175}`} stroke={COL[j + 1]} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M ${a + 12} ${Y + 160} L ${a} ${Y + 177} L ${a + 18} ${Y + 183} M ${b - 12} ${Y + 160} L ${b} ${Y + 177} L ${b - 18} ${Y + 183}`} stroke={COL[j + 1]} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={(a + b) / 2} y={Y + 262} textAnchor="middle" fontSize={48} fontWeight={900} fill={COL[j + 1]}>÷2</text>
            </g>
          );
        })}
      </Over>
      <Eq x={1200} y={410} tex={R`\div 2^4 = \div 16`} start={T(2, 0.6)} size={60} />
      <Eq x={1200} y={540} tex={R`\dfrac{40320}{16} = 2520`} start={T(3, 0.2)} size={60} box={GREY} />
      <Text x={1200} y={725} w={500} size={44} color={GREY} style={{ opacity: ease(f, T(3, 0.5), 10) }}>all rows</Text>
    </Bg>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 250;
  const glued = f >= T(0, 0.55);
  const toks = glued ? '[1] 2 2 3 3 4 4' : '1 1 2 2 3 3 4 4';
  const ps = place(parse('[1] 2 2 3 3 4 4'), 100);
  return (
    <Bg>
      <CardRow toks={toks} x={100} y={Y} glueAt={glued ? T(0, 0.55) : undefined} />
      <Text x={100} y={425} w={500} size={44} color={GREY} style={{ opacity: ease(f, T(1, 0.2), 10) }}>7 cards</Text>
      <Over>
        {[1, 3, 5].map((i, j) => (
          <TickSvg key={i} cx={(ps[i].x + ps[i + 1].x + ps[i + 1].w) / 2} cy={Y - 36} s={44} start={T(2, 0.55 + 0.12 * j)} />
        ))}
      </Over>
      <Eq x={1200} y={230} tex={R`7! = 5040`} start={T(2, 0.1)} size={60} />
      <Eq x={1200} y={350} tex={R`\div 2^3 = \div 8`} start={T(2, 0.45)} size={60} />
      <Eq x={1200} y={480} tex={R`\dfrac{5040}{8} = 630`} start={T(3, 0.15)} size={60} />
      <Text x={1240} y={640} w={600} size={48} weight={900} color={RED} style={{ opacity: ease(f, T(3, 0.5), 10) }}>1s touch</Text>
      <TChips x={100} y={520} start={(i) => (i === 0 ? T(3, 0.55) : T(4, 0.1 + 0.2 * (i - 1)))} />
    </Bg>
  );
};

const SolFix: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const Y = 250;
  const row = f < T(1, 0.0) ? null : f < T(2, 0.45) ? '1 1 2 2 3 4 3 4' : f < T(4, 0) ? '[1] [2] 3 3 4 4' : f < T(5, 0.4) ? '4 1 1 2 2 3 3 4' : f < T(6, 0.35) ? '[1] [2] [3] 4 4' : '[1] [2] [3] [4]';
  const eqO = f < T(2, 0) ? 1 : 0.35;
  const pairs = ['1 2', '1 3', '1 4', '2 3', '2 4', '3 4'];
  const flash = (i: number) => (i < 2 ? Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - T(1, 0.45 + 0.1 * i)) / 22)))) : 0);
  const labelAt = [T(2, 0.55), T(5, 0.6), T(6, 0.4)];
  return (
    <Bg>
      <Eq x={1200} y={140} tex={R`2520 - 4 \times 630 = \textcolor{#ef4343}{0}`} start={T(0, 0.1)} size={52} o={f < T(4, 0) ? eqO : 0} />
      <div style={{ position: 'absolute', left: 1790, top: 100, fontSize: 90, fontWeight: 900, color: RED, opacity: f < T(4, 0) ? ease(f, T(0, 0.5), 8) * eqO : 0, transform: `scale(${pop(f, T(0, 0.5))})` }}>?</div>
      <TChips x={100} y={520} start={() => -100} out={T(2, 0)} pulse={(i) => flash(i)} />
      {row && <CardRow key={row} toks={row} x={100} y={Y} touch={row === '1 1 2 2 3 4 3 4' ? T(1, 0.25) : row === '4 1 1 2 2 3 3 4' ? T(4, 0.3) : undefined} glueAt={row.startsWith('[') ? Math.max(T(2, 0.45), row === '[1] [2] [3] 4 4' ? T(5, 0.4) : row === '[1] [2] [3] [4]' ? T(6, 0.35) : 0) : undefined} />}
      <Over>
        {f >= T(1, 0.3) && f < T(2, 0) && (
          <g opacity={ease(f, T(1, 0.4), 8) * (1 - ease(f, T(2, 0) - 6, 6))}>
            <path d="M 220 425 L 330 515" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
            <path d="M 480 425 L 880 515" stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
            <circle cx={620} cy={500} r={0} />
          </g>
        )}
      </Over>
      {f >= T(1, 0.45) && f < T(2, 0) && (
        <>
          <div style={{ position: 'absolute', left: 560, top: 482, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '58px', transform: `scale(${pop(f, T(1, 0.45))})` }}>−</div>
          <div style={{ position: 'absolute', left: 1120, top: 482, width: 62, height: 62, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, textAlign: 'center', lineHeight: '58px', transform: `scale(${pop(f, T(1, 0.55))})` }}>−</div>
        </>
      )}
      <Text x={1200} y={290} w={620} size={52} weight={900} color={RED} style={{ opacity: ease(f, T(1, 0.5), 10) * (1 - ease(f, T(2, 0), 8)) }}>taken away twice</Text>
      <Text x={100} y={425} w={500} size={44} color={GREY} style={{ opacity: ease(f, labelAt[0], 10) * (1 - ease(f, T(3, 0), 8)) }}>6 cards, 2 loose pairs</Text>
      {/* L4: six ways to pick the two pairs */}
      {pairs.map((p, i) => (
        <Chip key={p} x={100 + i * 170} y={520} w={150} h={84} start={T(3, 0.55 + 0.05 * i)} out={T(4, 0)}>
          <span style={{ color: COL[+p[0]] }}>{p[0]}</span>
          <span style={{ color: COL[+p[2]] }}>{p[2]}</span>
        </Chip>
      ))}
      <Eq x={1200} y={270} tex={R`\dfrac{6!}{4} = \dfrac{720}{4} = 180`} start={T(3, 0.05)} size={52} o={1 - ease(f, T(4, 0), 8)} />
      <Eq x={1200} y={410} tex={R`\binom{4}{2} = 6`} start={T(3, 0.55)} size={52} o={1 - ease(f, T(4, 0), 8)} />
      <Eq x={1200} y={540} tex={R`6 \times 180 = 1080`} start={T(3, 0.9)} size={52} o={1 - ease(f, T(4, 0), 8)} />
      {/* L5-L6: the tally */}
      <div style={{ position: 'absolute', left: 1200, top: 235, display: 'flex', gap: 36 }}>
        {[{ t: '−3', c: RED, s: T(4, 0.4), l: 'taken away' }, { t: '+3', c: GOOD, s: T(4, 0.75), l: 'added back' }, { t: '−1', c: RED, s: T(5, 0.12), l: 'once more' }].map((u) => (
          <div key={u.t} style={{ opacity: f >= u.s ? 1 : 0, transform: `scale(${pop(f, u.s)})`, textAlign: 'center' }}>
            <div style={{ fontSize: 96, fontWeight: 900, color: u.c, lineHeight: 1 }}>{u.t}</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: GREY, marginTop: 4 }}>{u.l}</div>
          </div>
        ))}
      </div>
      <Eq x={1200} y={430} tex={R`\dfrac{5!}{2} = 60`} start={T(5, 0.55)} size={52} />
      <Eq x={1200} y={570} tex={R`4 \times 60 = 240`} start={T(5, 0.85)} size={52} />
      <Eq x={1200} y={680} tex={R`4! = 24`} start={T(6, 0.55)} size={52} />
      <SignStrip x={100} y={500} pitch={250} start={(i) => [T(6, 0.02), T(6, 0.15), T(6, 0.28), T(6, 0.62)][i]} labels={['1 pair', '2 pairs', '3 pairs', '4 pairs']} />
    </Bg>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Terms x={330} y={150} size={96} items={[{ tex: '2520', s: T(0, 0.0) }, { sign: '−', tex: '2520', s: T(0, 0.3) }, { sign: '+', tex: '1080', s: T(0, 0.62) }]} />
      <Terms x={330} y={310} size={96} items={[{ sign: '−', tex: '240', s: T(1, 0.0) }, { sign: '+', tex: '24', s: T(1, 0.2) }, { sign: '=', tex: R`864`, s: T(1, 0.55), box: true }]} />
      <ChRow x={391} y={620} start={() => 0} ok={[1, T(1, 0.6)]} />
      <Confetti x={960} y={380} start={T(1, 0.93)} seed={7} />
      <Chime at={T(1, 0.93)} />
    </Bg>
  );
};

const SolSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const X0 = 150;
  const Y = 270;
  const gx = (j: number) => X0 + 130 * j - 10;
  const left = 1 - ease(f, T(3, 0), 8);
  const bSwitch = f >= T(2, 0.65);
  const mini = (x: number, y: number, toks: string, extra: Partial<RowProps> = {}) => <CardRow toks={toks} x={x} y={y} k={0.64} gap={12} {...extra} />;
  return (
    <Bg>
      <div style={{ opacity: left }}>
        <CardRow toks="1 2 3 1 3 2" x={X0} y={Y} start={T(0, 0.3)} stag={9} />
        <Over>
          {[0, 1, 2, 3, 4, 5, 6].map((j) => {
            const s = T(1, 0.25 + 0.07 * j);
            const o = ease(f, s, 8);
            return (
              <g key={j} opacity={o}>
                <path d={`M ${gx(j)} ${Y + 215} V ${Y + 160}`} stroke={GREY} strokeWidth={5} strokeDasharray="9 7" />
                <path d={`M ${gx(j) - 14} ${Y + 175} L ${gx(j)} ${Y + 157} L ${gx(j) + 14} ${Y + 175}`} stroke={GREY} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <text x={gx(j)} y={Y + 275} textAnchor="middle" fontSize={50} fontWeight={900} fill={C.violet}>{j + 1}</text>
              </g>
            );
          })}
        </Over>
        <Text x={X0} y={Y + 300} w={800} size={44} color={GREY} style={{ opacity: ease(f, T(1, 0.7), 10) }}>7 gaps, ends included</Text>
        {/* L3: demos in the right panel */}
        <Text x={1200} y={120} w={680} size={40} weight={800} color={RED} style={{ opacity: ease(f, T(2, 0.02), 8) }}>same gap: they touch</Text>
        {mini(1200, 175, '1 2 4 4 3 1 3 2', { start: T(2, 0.02), stag: 3, touch: T(2, 0.22) })}
        <Over>
          <XSvg cx={1200 + 83 * 2.5 + 20} cy={175 + 175} s={50} start={T(2, 0.3)} />
        </Over>
        <Text x={1200} y={400} w={680} size={40} weight={800} color={bSwitch ? GOOD : RED} style={{ opacity: ease(f, T(2, 0.45), 8) }}>{bSwitch ? 'a 4 splits the pair' : 'a touching pair'}</Text>
        {!bSwitch && mini(1200, 455, '1 1 2 3 2 3', { start: T(2, 0.45), stag: 3, touch: T(2, 0.5) })}
        {bSwitch && mini(1200, 455, '1 4 1 2 3 2 3', { ticks: { start: T(2, 0.7), stag: 4 } })}
      </div>
      <Text x={100} y={190} w={900} size={56} weight={900} color={C.violet} style={{ opacity: ease(f, T(3, 0.0), 10) }}>sort by touches</Text>
      <Table y={290} start={T(3, 0.05)} rows={[{ label: 'six-card rows', cells: [null, null, null, null] }]} />
    </Bg>
  );
};

const SolSort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const cell = (t: string, s: number, c?: string): Cell => ({ t, s, c });
  const cells: Cell[] = [f >= T(7, 0.9) ? cell('30', T(7, 0.9)) : null, f >= T(6, 0.9) ? cell('36', T(6, 0.9)) : null, f >= T(2, 0.9) ? cell('18', T(2, 0.9)) : null, f >= T(0, 0.9) ? cell('6', T(0, 0.9)) : null];
  const hls = [
    { col: 3, from: T(0, 0), to: T(1, 0) },
    { col: 2, from: T(1, 0), to: T(3, 0) },
    { col: 1, from: T(3, 0), to: T(7, 0) },
    { col: 0, from: T(7, 0), to: scene.frames },
  ];
  const vis = (s: number, e: number): React.CSSProperties => ({ opacity: ease(f, s, 10) * (1 - ease(f, e, 8)) });
  const pairBadges = (s: number, e: number, ns: number[]) => ns.map((n, i) => (
    <Chip key={n} x={800 + i * 126} y={420} w={112} h={80} start={s + 4 * i} out={e} color={COL[n]}>
      <span style={{ color: COL[n] }}>{n}{n}</span>
    </Chip>
  ));
  return (
    <Bg>
      <Table y={110} start={0} hl={hls.find((h) => f >= h.from && f < h.to) ?? null} rows={[{ label: 'rows', cells }]} />
      {/* L1: three touches */}
      <div style={vis(T(0, 0.05), T(1, 0))}>
        <CardRow toks="[1] [2] [3]" x={130} y={400} start={T(0, 0.05)} />
      </div>
      <Eq x={1200} y={420} tex={R`3! = 6`} start={T(0, 0.4)} size={60} o={1 - ease(f, T(1, 0), 8)} />
      <Pill x={1200} y={560} color={RED} style={{ opacity: ease(f, T(0, 0.7), 8) * (1 - ease(f, T(1, 0), 8)) }}>can't fix</Pill>
      {/* L2-L3: two touches */}
      <div style={vis(T(1, 0.1), T(3, 0))}>
        <Text x={130} y={345} w={640} size={44} color={GREY}>3 ways to pick the loose pair</Text>
        <CardRow toks="[1] [2] 3 3" x={130} y={410} k={0.8} start={T(1, 0.35)} stag={6} />
        <Text x={130} y={545} w={500} size={40} color={GREY} style={{ opacity: ease(f, T(1, 0.7), 10) }}>one order</Text>
        <CardRow toks="3 [1] 3 [2]" x={130} y={605} k={0.8} start={T(1, 0.72)} stag={6} />
      </div>
      {pairBadges(T(1, 0.15), T(3, 0), [1, 2, 3])}
      <Eq x={1200} y={400} tex={R`\dfrac{4!}{2} - 3! = 12 - 6 = 6`} start={T(2, 0.1)} size={52} o={1 - ease(f, T(3, 0), 8)} />
      <Eq x={1200} y={560} tex={R`3 \times 6 = 18`} start={T(2, 0.6)} size={52} o={1 - ease(f, T(3, 0), 8)} />
      {/* L4-L5: one touch, say the 1s are glued */}
      <div style={vis(T(3, 0.1), T(5, 0))}>
        <Text x={130} y={345} w={640} size={44} color={GREY}>3 ways to pick the glued pair</Text>
        <CardRow toks="[1] 2 2 3 3" x={130} y={410} k={0.8} start={T(3, 0.3)} stag={6} />
        <Text x={130} y={545} w={500} size={40} color={GREY}>one order</Text>
        <CardRow toks="2 [1] 3 2 3" x={130} y={605} k={0.8} start={T(3, 0.5)} stag={6} />
      </div>
      {pairBadges(T(3, 0.1), T(4, 0), [1, 2, 3])}
      <Text x={1200} y={330} w={680} size={44} weight={800} color={GREY} style={{ opacity: ease(f, T(4, 0.05), 10) * (1 - ease(f, T(5, 0), 8)) }}>block + 2 loose pairs</Text>
      <Eq x={1200} y={410} tex={R`\dfrac{5!}{2 \times 2} = \dfrac{120}{4} = 30`} start={T(4, 0.45)} size={56} o={1 - ease(f, T(5, 0), 8)} />
      {/* L6-L7: take away, add back */}
      <div style={{ opacity: 1 - ease(f, T(7, 0), 8) }}>
      <Terms x={130} y={350} size={64} items={[{ tex: '30', s: T(5, 0.0), sub: R`\dfrac{5!}{4}`, label: 'all' }, { sign: '−', tex: '12', s: T(5, 0.12), sub: R`\dfrac{4!}{2}`, label: '2s touch' }, { sign: '−', tex: '12', s: T(5, 0.72), sub: R`\dfrac{4!}{2}`, label: '3s touch' }, { sign: '+', tex: '6', s: T(6, 0.05), sub: '3!', label: 'both' }, { sign: '=', tex: '12', s: T(6, 0.45) }]} gap={40} />
      <Eq x={1300} y={380} tex={R`3 \times 12 = 36`} start={T(6, 0.72)} size={60} />
      </div>
      {/* L8 */}
      <Eq x={1100} y={380} tex={R`\dfrac{6!}{8} = 90`} start={T(7, 0.05)} size={60} />
      <Eq x={1100} y={540} tex={R`90 - 6 - 18 - 36`} start={T(7, 0.45)} size={60} />
      <Eq x={1100} y={640} tex={R`= 90 - 60 = 30`} start={T(7, 0.7)} size={60} />
    </Bg>
  );
};

const SolDrop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const c = (t: string, s: number, col?: string): Cell => (f >= s ? { t, s, c: col } : null);
  const rows = [
    { label: 'six-card rows', cells: [c('30', 0), c('36', 0), c('18', 0), c('6', 0)] },
    { label: 'ways to drop', cells: [c('21', T(0, 0.35)), c('6', T(1, 0.8)), c('1', T(2, 0.25)), c('0', T(2, 0.6), GREY)] },
    { label: 'rows', cells: [c('630', T(0, 0.8)), c('216', T(1, 0.95)), c('18', T(2, 0.5)), c('0', T(2, 0.65), GREY)] },
  ];
  const hl = f < T(1, 0) ? { col: 0, from: 0, to: T(1, 0) } : f < T(2, 0) ? { col: 1, from: T(1, 0), to: T(2, 0) } : f < T(3, 0) ? { col: 2, from: T(2, 0), to: T(3, 0) } : null;
  const gx = (j: number) => 1050 + 104 * j - 10;
  const forced = f >= T(1, 0.25);
  return (
    <Bg>
      <Table y={100} start={0} hl={hl} rows={rows} />
      <Eq x={130} y={385} tex={R`\binom{7}{2} = 21`} start={T(0, 0.3)} size={56} />
      <Eq x={130} y={495} tex={R`30 \times 21 = 630`} start={T(0, 0.75)} size={56} />
      <Eq x={130} y={575} tex={R`36 \times 6 = 216`} start={T(1, 0.85)} size={56} />
      <Eq x={130} y={655} tex={R`18 \times 1 = 18`} start={T(2, 0.4)} size={56} />
      {/* L2: the forced gap */}
      <div style={{ opacity: ease(f, T(1, 0.05), 10) * (1 - ease(f, T(2, 0), 8)) }}>
        <CardRow toks="1 1 2 3 2 3" x={1050} y={490} k={0.8} gap={16} touch={T(1, 0.05)} />
        <Card x={gx(1) - 37} y={372} n={4} k={0.67} />
        <Over>
          {[0, 1, 2, 3, 4, 5, 6].map((j) => (
            <path key={j} d={`M ${gx(j)} ${490 + 150 * 0.8 + 70} V ${490 + 150 * 0.8 + 18}`} stroke={j === 1 && forced ? GLUE : GREY} strokeWidth={j === 1 && forced ? 12 : 5} strokeLinecap="round" markerEnd="" />
          ))}
        </Over>
        <Text x={1050} y={490 + 150 * 0.8 + 76} w={800} size={40} weight={800} color={GREY}>one four goes in the touching gap, the other in one of 6 others</Text>
      </div>
      <Terms x={1000} y={615} size={60} items={[{ tex: '630', s: T(3, 0.1) }, { sign: '+', tex: '216', s: T(3, 0.35) }, { sign: '+', tex: '18', s: T(3, 0.6) }, { sign: '=', tex: '864', s: T(3, 0.8), box: true }]} gap={22} />
      <Chime at={T(3, 0.93)} />
      <div style={{ position: 'absolute', left: 130, top: 745, background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 42, fontWeight: 900, opacity: ease(f, T(4, 0.45), 10), transform: `translateY(${(1 - ease(f, T(4, 0.45), 10)) * 20}px)` }}>pick it when: the last pair drops into a smaller row</div>
    </Bg>
  );
};

const NODES = [
  { v: 2520, term: '', col: GREY },
  { v: 0, term: '−2520', col: RED },
  { v: 1080, term: '+1080', col: GOOD },
  { v: 840, term: '−240', col: RED },
  { v: 864, term: '+24', col: GOOD },
];
const nx = (i: number) => 100 + 380 * i;
const ny = (v: number) => 230 + (1 - v / 2520) * 300;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const st = [0.05, 0.3, 0.5, 0.68, 0.88].map((t) => T(0, t));
  const card = (x: number, w: number, title: string, sub: string, s: number) => (
    <div style={{ position: 'absolute', left: x, top: 660, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 18px', textAlign: 'center', opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 24}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ fontSize: 34, fontWeight: 800, color: GREY, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{sub}</div>
    </div>
  );
  const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - T(4, 0.7)) / 24))));
  return (
    <Bg>
      <Over>
        {NODES.slice(0, -1).map((n, i) => {
          const m = NODES[i + 1];
          const x1 = nx(i) + 200;
          const x2 = nx(i + 1);
          const y1 = ny(n.v) + 42;
          const y2 = ny(m.v) + 42;
          return (
            <g key={i} opacity={ease(f, st[i + 1] - 6, 8)}>
              <path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={m.col} strokeWidth={6} strokeLinecap="round" />
              <path d={`M ${x2 - 22} ${y2 - 12 * Math.sign(y2 - y1) * 0 - 14} L ${x2} ${y2} L ${x2 - 22} ${y2 + 14}`} stroke={m.col} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              {Math.abs(y2 - y1) > 60 ? (
                <text x={(x1 + x2) / 2 + (y2 > y1 ? 24 : 26)} y={(y1 + y2) / 2 + (y2 > y1 ? 0 : 52)} textAnchor="start" fontSize={48} fontWeight={900} fill={m.col}>{m.term}</text>
              ) : (
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 22} textAnchor="middle" fontSize={48} fontWeight={900} fill={m.col}>{m.term}</text>
              )}
            </g>
          );
        })}
        {f >= T(1, 0.15) && <path d={`M ${nx(3) + 100} 660 L ${nx(3) + 100} ${ny(840) + 90}`} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, T(1, 0.15), 8)} />}
        {f >= T(2, 0.15) && <path d={`M ${nx(2) + 100} 660 L ${nx(2) + 100} ${ny(1080) + 90}`} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, T(2, 0.15), 8)} />}
        {f >= T(3, 0.15) && <path d={`M 330 660 L 215 ${ny(2520) + 92}`} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, T(3, 0.15), 8)} />}
      </Over>
      {NODES.map((n, i) => {
        const last = i === 4;
        const sc = last ? 1 + 0.12 * pulse : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: nx(i), top: ny(n.v), width: 200, height: 84, boxSizing: 'border-box', borderRadius: 22, background: last && pulse > 0 ? '#e8f9ee' : '#fff', border: `5px solid ${last ? GOOD : n.col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: last ? GOOD : C.ink, opacity: ease(f, st[i], 8), transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{n.v}</div>
        );
      })}
      {card(1090, 440, '840 = 864 − 24', 'forgot the +24', T(1, 0.1))}
      {card(570, 440, '1080', 'stopped after +1080', T(2, 0.1))}
      {card(100, 460, '1260 = 2520 ÷ 2', 'half of all rows', T(3, 0.1))}
      {card(1540, 360, '1008', 'not on the ladder', T(4, 0.1))}
    </Bg>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <CardRow toks="1 1 2 2 3 3 p4" x={100} y={260} start={T(0, 0.3)} stag={9} />
      <Text x={100 + 130 * 6 - 60} y={425} w={240} size={40} color={GREY} align="left" style={{ opacity: ease(f, T(0, 0.8), 10) }}>single</Text>
      <Text x={100} y={520} w={1500} size={56} weight={800} style={{ opacity: ease(f, T(1, 0.0), 10) }}>No two neighbors match?</Text>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} toks="1 1 2 2 3 3 p4" text="Seven cards. No two neighbors match?" />;

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const rows: [number, number, string, string, string][] = [
    [130, T(0, 0.02), 'all rows', R`\dfrac{7!}{8} = 630`, '1 1 2 2 3 3 p4'],
    [285, T(0, 0.45), 'glue 1 pair', R`\dfrac{6!}{4} = 180 \quad \times 3`, '[1] 2 2 3 3 p4'],
    [440, T(1, 0.0), 'glue 2 pairs', R`\dfrac{5!}{2} = 60 \quad \times 3`, '[1] [2] 3 3 p4'],
    [595, T(1, 0.55), 'glue 3 pairs', R`4! = 24`, '[1] [2] [3] p4'],
  ];
  return (
    <Bg>
      {rows.map(([y, s, l, tex, toks]) => (
        <div key={l}>
          <Text x={110} y={y + 30} w={290} size={40} color={GREY} style={{ opacity: ease(f, s, 10) }}>{l}</Text>
          <Eq x={420} y={y} tex={tex} start={s} size={52} />
          <CardRow toks={toks} x={1290} y={y + 8} k={0.67} gap={12} start={s} stag={2} />
        </div>
      ))}
      <Eq x={960} y={300} tex={R`= 540`} start={T(2, 0.2)} size={52} color={C.muted} />
      <Eq x={960} y={455} tex={R`= 180`} start={T(2, 0.45)} size={52} color={C.muted} />
      <Terms x={170} y={735} size={68} items={[{ tex: '630', s: T(2, 0.0) }, { sign: '−', tex: '540', s: T(2, 0.2) }, { sign: '+', tex: '180', s: T(2, 0.42) }, { sign: '−', tex: '24', s: T(2, 0.62) }, { sign: '=', tex: '246', s: T(2, 0.78), box: true }]} gap={26} />
      <Chime at={T(2, 0.93)} />
    </Bg>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Glued x={230} y={230} n={1} k={1.3} o={ease(f, T(0, 0.05), 10)} scale={0.85 + 0.15 * pop(f, T(0, 0.05))} />
      <Text x={760} y={260} w={1000} size={64} weight={900} style={{ opacity: ease(f, T(0, 0.35), 10) }}>glue the twins that touch</Text>
      <SignStrip x={200} y={520} pitch={400} start={(i) => [T(1, 0.12), T(1, 0.3), T(1, 0.48), T(1, 0.66)][i]} labels={[<Tex key="a" tex={R`4 \times 630`} size={48} />, <Tex key="b" tex={R`6 \times 180`} size={48} />, <Tex key="c" tex={R`4 \times 60`} size={48} />, <Tex key="d" tex="24" size={48} />]} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-glue': SolGlue,
  'sol1-fix': SolFix,
  'sol1-sum': SolSum,
  'sol2-setup': SolSetup,
  'sol2-sort': SolSort,
  'sol2-drop': SolDrop,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-ans': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: only the 3s touch ----------
export const Thumb: React.FC = () => {
  const seq = [1, 2, 1, 3, 3, 4, 2, 4];
  const x0 = 436;
  const pitch = 102;
  const w = 92;
  const h = 130;
  const y = 250;
  const cx = (i: number) => x0 + pitch * i + w / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Twins</span>, <span key="b">Can&apos;t</span>, <span key="c" style={{ color: RED }}>Touch!</span>]}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720 }}>
        <svg width={1280} height={720} viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0 }}>
          {seq.map((n, i) => (
            <g key={i}>
              <rect x={x0 + pitch * i} y={y} width={w} height={h} rx={16} fill="#fff" stroke={COL[n]} strokeWidth={6} />
              <text x={cx(i)} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill="#333">{n}</text>
            </g>
          ))}
          <path d={`M ${cx(0)} ${y - 8} Q ${cx(1)} ${y - 110} ${cx(2)} ${y - 8}`} stroke={COL[1]} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M ${cx(5)} ${y - 8} Q ${cx(6)} ${y - 110} ${cx(7)} ${y - 8}`} stroke={COL[4]} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M ${cx(3)} ${y + h + 14} V ${y + h + 36} H ${cx(4)} V ${y + h + 14}`} stroke={RED} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <g stroke={RED} strokeWidth={18} strokeLinecap="round">
            <path d={`M ${(cx(3) + cx(4)) / 2 - 36} ${y + h + 80} L ${(cx(3) + cx(4)) / 2 + 36} ${y + h + 152}`} />
            <path d={`M ${(cx(3) + cx(4)) / 2 + 36} ${y + h + 80} L ${(cx(3) + cx(4)) / 2 - 36} ${y + h + 152}`} />
          </g>
        </svg>
      </div>
    </ThumbFrame>
  );
};
