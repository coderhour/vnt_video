import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-movie-night-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const OK = '#21c45d';
const RED = '#ef4343';
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.14)';
const AMB = '#ffb020';
const AMT = 'rgba(255, 176, 32, 0.16)';
const TILE_BG = '#e8e8ee';
const TILE_BD = '#a9aec3';
const FRIEND = ['#0cc281', '#7b61ff', '#ff9f1c'];

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`] ?? []).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = k-th word of the phrase, `nth` = n-th occurrence). */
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
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame near the end of line i (answer chimes go here, so they never cover the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
type PartOpt = { size?: number; color?: string; pop?: boolean };
type Part = [React.ReactNode, number, PartOpt?];
/** Parts of one row on a baseline, each fading in at its own frame (a number shows only when it is spoken). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({
  x, y, parts, size = 56, center = false, end = INF, color = C.ink,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 16, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, o], i) => {
        const p = ease(f, s, 9);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${o?.pop ? pop(f, s) : 1})`, fontSize: o?.size ?? size, fontWeight: 800, lineHeight: 1.15, color: o?.color ?? color }}>
            {t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; v: string; start: number; end?: number; color?: string; d?: number }> = ({ x, y, v, start, end = INF, color = C.ink, d = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: '#fff', border: `5px solid ${color}`, boxSizing: 'border-box', color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {v}
    </div>
  );
};

// ---------- chairs and friends ----------
type Geo = { s: number; tile: number; top: number; cx: (i: number) => number; seatY: number };
/** A row of n tiles (width w, gap g at scale 1), centred on cx, tile tops at `top`, scaled by s. */
const geom = (n: number, w: number, g: number, cx: number, top: number, s = 1): Geo => {
  const left = cx - ((n * w + (n - 1) * g) * s) / 2;
  return { s, tile: w * s, top, cx: (i) => left + (w / 2 + i * (w + g)) * s, seatY: top + (w * s) / 2 - 6 * s };
};

const Tile: React.FC<{ x: number; y: number; s: number; spare?: boolean; lift?: number; ring?: string; o?: number }> = ({ x, y, s, spare = false, lift = 0, ring, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - s / 2, top: y - lift, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.16, opacity: o,
    background: spare ? AMT : TILE_BG, border: `${Math.max(3, s * 0.03)}px ${spare ? 'dashed' : 'solid'} ${spare ? AMB : TILE_BD}`,
    boxShadow: ring ? `0 0 0 7px ${ring}` : lift ? '0 10px 18px rgba(30,40,80,0.16)' : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <svg width={s * 0.62} height={s * 0.62} viewBox="0 0 100 100" fill={spare ? AMB : '#c3c7d8'}>
      <rect x="30" y="10" width="40" height="40" rx="9" />
      <rect x="22" y="52" width="56" height="16" rx="7" />
      <rect x="27" y="68" width="9" height="24" rx="3" />
      <rect x="64" y="68" width="9" height="24" rx="3" />
    </svg>
  </div>
);

const Token: React.FC<{ x: number; y: number; d?: number; color: string; o?: number; sc?: number }> = ({ x, y, d = 110, color, o = 1, sc = 1 }) => (
  <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, opacity: o, transform: `scale(${sc})`, filter: 'drop-shadow(0 5px 6px rgba(30,40,80,0.28))' }}>
    <svg width={d} height={d} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="46" fill={color} stroke="#fff" strokeWidth="5" />
      <circle cx="35" cy="42" r="8.5" fill="#fff" />
      <circle cx="65" cy="42" r="8.5" fill="#fff" />
      <circle cx="36" cy="44" r="4.2" fill="#223" />
      <circle cx="64" cy="44" r="4.2" fill="#223" />
      <path d="M32 62 Q50 78 68 62" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
    </svg>
  </div>
);

/** Two friends touching with a red cross: the "side by side" picture. */
const Touch: React.FC<{ d: number; cross?: boolean }> = ({ d, cross = true }) => (
  <span style={{ position: 'relative', display: 'inline-block', width: d * 1.7, height: d }}>
    <Token x={d / 2} y={d / 2} d={d} color={FRIEND[0]} />
    <Token x={d * 1.2} y={d / 2} d={d} color={FRIEND[1]} />
    {cross && (
      <svg style={{ position: 'absolute', left: d * 0.35, top: -d * 0.05, width: d, height: d * 1.1 }} viewBox="0 0 100 110">
        <path d="M22 22 L78 88 M78 22 L22 88" stroke={RED} strokeWidth="13" strokeLinecap="round" />
      </svg>
    )}
  </span>
);

const SideChip: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; text?: string }> = ({ x, y, start, end = INF, center = false, text = 'side by side' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: '#fff', border: `5px solid ${RED}`, borderRadius: 999, padding: '6px 30px 6px 22px', fontSize: 48, fontWeight: 900, color: RED, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Touch d={50} cross={false} />
      <span>✕ {text}</span>
    </div>
  );
};

type P = { x: number; y: number };
type Step = { t: number; x: number; y: number; d?: number; arc?: number };
const sm = (p: number) => p * p * (3 - 2 * p);
/** Position along discrete hops: each step arrives at frame `t` after `d` frames of travel (an arc up), never in between. */
const pathAt = (f: number, p0: P, steps: Step[]): P => {
  let cur = p0;
  for (const s of steps) {
    const d = s.d ?? 14;
    const t0 = s.t - d;
    if (f < t0) return cur;
    if (f < s.t) {
      const p = (f - t0) / d;
      const e = sm(p);
      return { x: cur.x + (s.x - cur.x) * e, y: cur.y + (s.y - cur.y) * e - (s.arc ?? 30) * Math.sin(Math.PI * p) };
    }
    cur = s;
  }
  return cur;
};

const Hopper: React.FC<{ p0: P; steps: Step[]; color: string; d?: number; show?: number; hide?: number }> = ({ p0, steps, color, d = 110, show = -1, hide = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= hide) return null;
  const p = pathAt(f, p0, steps);
  return <Token x={p.x} y={p.y} d={d} color={color} o={(show < 0 ? 1 : ease(f, show, 8)) * (1 - ease(f, hide - 7, 7))} />;
};

const Nums: React.FC<{ G: Geo; n?: number; starts: number[]; end?: number }> = ({ G, n = 8, starts, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const s = starts[i] ?? INF;
        if (f < s || f >= end) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: G.cx(i) - 40, top: G.top + G.tile + 4, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, s, 8) * (1 - ease(f, end - 7, 7)) }}>
            {i + 1}
          </div>
        );
      })}
    </>
  );
};

const Tiles: React.FC<{ G: Geo; n?: number; spareAt?: number; o?: number }> = ({ G, n = 8, spareAt = -1, o = 1 }) => (
  <>
    {range(n).map((i) => (
      <Tile key={i} x={G.cx(i)} y={G.top} s={G.tile} spare={i === spareAt} o={o} />
    ))}
  </>
);

/** Small row of chair squares with friend dots (a "set of chairs"); `starts` = frame each friend dot shows. */
const MiniRow: React.FC<{ x: number; y: number; fr: number[]; sp?: number; t?: number; g?: number; n?: number; colors?: string[]; starts?: number[]; o?: number }> = ({
  x, y, fr, sp = -1, t = 34, g = 6, n = 8, colors, starts, o = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: n * t + (n - 1) * g, height: t, opacity: o }}>
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: i * (t + g), top: 0, width: t, height: t, boxSizing: 'border-box', borderRadius: t * 0.2, background: i === sp ? AMT : TILE_BG, border: i === sp ? `3px dashed ${AMB}` : `3px solid ${TILE_BD}` }} />
      ))}
      {fr.map((idx, k) => {
        const s = starts ? starts[k] : -1;
        if (f < s) return null;
        const q = starts ? pop(f, s) : 1;
        return <div key={k} style={{ position: 'absolute', left: idx * (t + g) + t * 0.1, top: t * 0.1, width: t * 0.8, height: t * 0.8, borderRadius: '50%', background: colors ? colors[k] : VIO, border: '3px solid #fff', boxSizing: 'border-box', transform: `scale(${q})`, boxShadow: '0 2px 4px rgba(30,40,80,0.3)' }} />;
      })}
    </div>
  );
};

/** A violet dashed gap slot (friends go in the gaps). */
const Slot: React.FC<{ x: number; y: number; w: number; h: number; start?: number; used?: number; pulse?: number; glow?: number; end?: number }> = ({ x, y, w, h, start = -1, used = INF, pulse = INF, glow = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const u = f >= used;
  const g = f >= glow;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 18)));
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${g ? OK : u ? '#b9bccb' : VIO}`, background: g ? 'rgba(33,196,93,0.16)' : u ? '#eceef4' : VT,
      transform: `scale(${(start < 0 ? 1 : pop(f, start)) * (1 + 0.14 * pl)})`, boxShadow: g ? `0 0 0 7px rgba(33,196,93,0.25)` : 'none', opacity: 1 - ease(f, end - 7, 7) }} />
  );
};

/** Layout of the gap pictures: nt empty chairs, nt+1 gap slots, spacing S between slots, centred at x = 960, tiles at y = 470. */
const gapGeo = (nt: number, S: number, tw: number, sw: number) => ({
  nt, tw, sw, sh: 170, cy: 470,
  sx: (k: number) => 960 + (k - nt / 2) * S,
  tx: (k: number) => 960 + (k - nt / 2) * S + S / 2,
});
type GapGeo = ReturnType<typeof gapGeo>;
const GEO5 = gapGeo(5, 270, 130, 110);
const GEO6 = gapGeo(6, 230, 110, 96);

const GapTiles: React.FC<{ g: GapGeo; starts?: number[]; ring?: number; ringStart?: number }> = ({ g, starts, ring = -1, ringStart = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.nt).map((k) => {
        const s = starts ? starts[k] : -1;
        if (f < s - 20) return null;
        const p = starts ? ease(f, s - 16, 16) : 1;
        const x = g.tx(k) + (1 - p) * 700;
        return <Tile key={k} x={x} y={g.cy - g.tw / 2} s={g.tw} o={starts ? Math.min(1, p * 3) : 1} ring={k === ring && f >= ringStart ? AMB : undefined} />;
      })}
    </>
  );
};

// ---------- question card and the five value chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>
          The same three friends sit in a row of <b style={{ color: VIO }}>nine</b> chairs. No two of the friends may sit next to each other. How many seatings are possible?
        </>
      ) : (
        <>
          {mk(m1, 'Three friends sit in a row of eight chairs.')} {mk(m2, 'No two of the friends may sit next to each other.')} How many seatings are possible?
        </>
      )}
    </div>
  );
};

const CHOICES = ['20', '60', '120', '216', '336'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; center?: boolean; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, center = false, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
        {CHOICES.map((c, i) => {
          const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
          const green = i === 2 && f >= greenAt;
          const gp = green ? pop(f, greenAt) : 1;
          return (
            <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
              {c}
              {green ? ' ✓' : ''}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ---------- the home of the three friends (to the right of the shrunk row) ----------
const HOME = (k: number): P => ({ x: 1540 + k * 100, y: 192 });
const HOVER = (k: number): P => ({ x: 790 + k * 170, y: 340 });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 480);
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: 232, width: 800, height: 28, borderRadius: 14, background: 'linear-gradient(90deg,#2a2f57,#5b52c9,#2a2f57)', boxShadow: '0 14px 40px 6px rgba(123,97,255,0.35)', opacity: ease(f, 0, 14) }} />
      <Tiles G={G} />
      {range(3).map((k) => (
        <Token key={k} x={HOVER(k).x} y={HOVER(k).y + 10 * Math.sin(f / 8 + k * 1.7)} color={FRIEND[k]} o={ease(f, k * 4, 10)} />
      ))}
      <Label x={470} y={142} center={false} size={56} weight={900} start={wf(scene, 0, 'three')}>
        Three friends
      </Label>
      <SideChip x={1230} y={134} start={wf(scene, 0, 'space')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const G = geom(8, 150, 24, 960, 480 - 340 * k, 1 - 0.3 * k);
  const pulses = [wf(scene, 3, 'twenty'), wf(scene, 3, 'sixty'), wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'two hundred sixteen'), wf(scene, 3, 'three hundred thirty six')];
  return (
    <>
      <Tiles G={G} />
      {range(3).map((j) => (
        <Token key={j} x={HOVER(j).x + (HOME(j).x - HOVER(j).x) * k} y={HOVER(j).y + (HOME(j).y - HOVER(j).y) * k + 4 * Math.sin(f / 9 + j)} d={110 - 33 * k} color={FRIEND[j]} />
      ))}
      <QCard y={290} w={1800} sz={50} m1={wf(scene, 1, 'three friends')} m2={wf(scene, 2, 'no two')} />
      <ChoiceRow x={960} y={510} size={54} center pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SEAT_EX = [1, 4, 6]; // chairs 2, 5, 7: an example
const Asked: SceneComponent = ({ scene }) => {
  const G = geom(8, 150, 24, 960, 140, 0.7);
  const dd = 77;
  const seat = (i: number): P => ({ x: G.cx(i), y: G.seatY });
  const ex0 = wf(scene, 0, 'at least');
  const swap = wf(scene, 1, 'two', 0, 18);
  const isNew = wf(scene, 1, 'new seating');
  const steps = (k: number): Step[] => {
    const a: Step[] = [{ t: ex0 + 14 + k * 5, ...seat(SEAT_EX[k]), d: 16 }];
    if (k < 2) a.push({ t: swap, ...seat(SEAT_EX[1 - k]), d: 22, arc: k === 0 ? 90 : 36 });
    return a;
  };
  return (
    <>
      <Tiles G={G} />
      {range(3).map((k) => (
        <Hopper key={k} p0={{ x: HOME(k).x, y: HOME(k).y }} steps={steps(k)} color={FRIEND[k]} d={dd} />
      ))}
      <Label x={400} y={163} start={ex0} end={isNew} size={48} color={VIO}>e.g.</Label>
      <Label x={100} y={163} center={false} start={isNew} size={48} color={OK}>new seating</Label>
      <QCard y={270} w={1800} sz={50} />
      <ChoiceRow x={960} y={462} size={48} center />
      <Parts x={100} y={578} parts={[['● 3 chairs get a friend', wf(scene, 0, 'three')]]} />
      <Parts x={100} y={656} parts={[['● Between any', wf(scene, 0, 'between')], ['2 friends:', wf(scene, 0, 'two')], ['at least', wf(scene, 0, 'at least')], ['1 empty chair', wf(scene, 0, 'one')]]} />
      <Parts x={100} y={734} parts={[['● Different friends', wf(scene, 1, 'different')], ['→ order matters', wf(scene, 1, "that's")]]} color={VIO} />
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => {
  const G = geom(8, 150, 24, 436, 560, 0.55);
  const f = useCurrentFrame();
  return (
    <>
      <QCard w={1240} sz={48} y={150} />
      <ChoiceRow x={60} y={410} size={48} />
      <Tiles G={G} />
      {range(3).map((k) => (
        <Token key={k} x={900 + k * 100} y={G.seatY + 4 * Math.sin(f / 9 + k)} d={64} color={FRIEND[k]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: gaps ----------
const GapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GEO5;
  const L4 = at(scene, 3);
  const tStarts = ['put', 'empty', 'chairs', 'down', 'first'].map((w) => wf(scene, 0, w));
  const six = wf(scene, 2, 'six');
  const slotStart = range(6).map((k) => six + 5 * k);
  const slotY = g.cy;
  const A = pathAt(f, { x: 1000, y: 210 }, [{ t: wf(scene, 3, 'holds', 0, 12), x: g.sx(1), y: slotY, d: 16, arc: 70 }]);
  const bT = wf(scene, 3, 'one', 0, 2);
  const B = pathAt(f, { x: 1260, y: 210 }, [
    { t: bT, x: g.sx(1) + 78, y: slotY - 6, d: 14, arc: 50 },
    { t: bT + 20, x: 1260, y: 210, d: 16, arc: 20 },
    { t: wf(scene, 3, 'sits', 0, 6), x: g.sx(2), y: slotY, d: 16, arc: 70 },
  ]);
  const showTok = ease(f, L4, 8);
  const pulseEnd = wf(scene, 2, 'ends');
  return (
    <>
      <GapTiles g={g} starts={tStarts.map((s) => s + 14)} ring={1} ringStart={wf(scene, 3, 'between')} />
      {range(6).map((k) => (
        <Slot key={k} x={g.sx(k)} y={slotY} w={g.sw} h={g.sh} start={slotStart[k]} pulse={k === 0 || k === 5 ? pulseEnd : INF} />
      ))}
      <Parts x={100} y={205} end={L4} parts={[['8 −', wf(scene, 1, 'eight')], ['3', wf(scene, 1, 'three')], ['= 5 empty chairs', wf(scene, 1, 'five')]]} />
      <Parts x={100} y={292} end={L4} parts={[['5 empty chairs', wf(scene, 2, 'five')], ['→ 6 gaps', six, { color: VIO }]]} />
      <Parts x={960} y={610} center end={L4} parts={[['4 between', wf(scene, 2, 'four')], ['+ 2 ends', wf(scene, 2, 'two')]]} />
      {showTok > 0 && (
        <>
          <Token x={A.x} y={A.y} color={FRIEND[0]} o={showTok} />
          <Token x={B.x} y={B.y} color={FRIEND[1]} o={showTok} />
        </>
      )}
      <SideChip x={g.sx(1)} y={620} center start={bT} end={wf(scene, 3, 'then')} />
    </>
  );
};

// ---------- solution 1: seating ----------
const SeatScene: SceneComponent = ({ scene }) => {
  const g = GEO5;
  const L4 = at(scene, 3);
  const pick = [2, 4, 0];
  const arrive = [wf(scene, 0, 'gaps', 0, 14), wf(scene, 1, 'left', 0, 6), wf(scene, 1, 'four', 0, 14)];
  const enter = [8, 20, 32];
  const hov = (k: number): P => ({ x: [700, 1100, 460][k], y: 205 });
  const badges: [number, number, string][] = [[pick[0], wf(scene, 0, 'six'), '6'], [pick[1], wf(scene, 1, 'five'), '5'], [pick[2], wf(scene, 1, 'four'), '4']];
  return (
    <>
      <GapTiles g={g} />
      {range(6).map((k) => {
        const who = pick.indexOf(k);
        return <Slot key={k} x={g.sx(k)} y={g.cy} w={g.sw} h={g.sh} used={who >= 0 ? arrive[who] : INF} pulse={wf(scene, 0, 'six')} />;
      })}
      {range(3).map((k) => (
        <Hopper key={k} p0={{ x: hov(k).x, y: -100 }} steps={[{ t: enter[k], ...hov(k), d: 16, arc: 0 }, { t: arrive[k], x: g.sx(pick[k]), y: g.cy, d: 16, arc: 60 }]} color={FRIEND[k]} />
      ))}
      {badges.map(([slot, t, v], i) => (
        <Badge key={i} x={g.sx(slot)} y={334} v={v} start={t} color={VIO} />
      ))}
      <Parts x={960} y={595} center parts={[['6 ×', wf(scene, 2, 'six')], ['5 ×', wf(scene, 2, 'five')], ['4', wf(scene, 2, 'four')], ['= 120', L4, { size: 104, color: OK, pop: true }]]} />
      <ChoiceRow x={960} y={740} size={48} center start={wf(scene, 2, 'is')} greenAt={L4 + 2} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: list the sets ----------
type RingEv = { i: number; a: number; b: number; c: string };
const COLX = (c: number) => [60, 540, 900, 1260, 1620][c];
/** One set of chairs as three chair-number tiles (first / middle / last chair in the colours of the row above). */
const SetTiles: React.FC<{ x: number; y: number; set: number[]; o: number }> = ({ x, y, set, o }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 6, opacity: o }}>
    {set.map((v, k) => (
      <div key={k} style={{ width: 60, height: 60, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `5px solid ${FRIEND[k]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, lineHeight: 1, fontWeight: 900, color: C.ink }}>{v}</div>
    ))}
  </div>
);
const ListScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 130, 0.5);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const seat = (i: number): P => ({ x: G.cx(i), y: G.seatY });
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  // rows of the list: [column (first chair - 1), row, [chairs], frame]
  const rows: [number, number, number[], number][] = [
    [0, 0, [1, 3, 5], w(1, 'five', 0, 4)], [0, 1, [1, 3, 6], w(1, 'six', 0, 4)], [0, 2, [1, 3, 7], w(1, 'seven', 0, 4)], [0, 3, [1, 3, 8], w(1, 'eight', 0, 4)],
    [0, 4, [1, 4, 6], w(2, 'three')], [0, 5, [1, 4, 7], w(2, 'three', 0, 6)], [0, 6, [1, 4, 8], w(2, 'three', 0, 12)],
    [0, 7, [1, 5, 7], w(2, 'two')], [0, 8, [1, 5, 8], w(2, 'two', 0, 6)], [0, 9, [1, 6, 8], w(2, 'one')],
    [1, 0, [2, 4, 6], w(3, 'three')], [1, 1, [2, 4, 7], w(3, 'three', 0, 6)], [1, 2, [2, 4, 8], w(3, 'three', 0, 12)],
    [1, 3, [2, 5, 7], w(3, 'two', 0, 0, 1)], [1, 4, [2, 5, 8], w(3, 'two', 0, 6, 1)], [1, 5, [2, 6, 8], w(3, 'one')],
    [2, 0, [3, 5, 7], w(4, 'two')], [2, 1, [3, 5, 8], w(4, 'two', 0, 6)], [2, 2, [3, 6, 8], w(4, 'one')],
    [3, 0, [4, 6, 8], w(4, 'eight')],
  ];
  const heads: [number, string, number][] = [[0, 'chair 1', w(1, 'one')], [1, 'chair 2', w(3, 'two')], [2, 'chair 3', w(4, 'three')], [3, 'chair 4', w(4, 'four')], [4, 'chair 5', w(5, 'five')]];
  const counts: [number, string, number][] = [[0, '= 10', w(2, 'ten')], [1, '= 6', w(3, 'six', 0, 0, 1)], [2, '= 3', w(4, 'three', 0, 0, 1)], [3, '= 1', w(4, 'eight', 0, 10)]];
  const AM = AMB;
  const rings: RingEv[] = [
    { i: 4, a: w(1, 'five'), b: L2, c: AM }, { i: 5, a: w(1, 'six'), b: L2, c: AM }, { i: 6, a: w(1, 'seven'), b: L2, c: AM }, { i: 7, a: w(1, 'eight'), b: L2, c: AM },
    { i: 5, a: w(2, 'three'), b: w(2, 'five'), c: AM }, { i: 6, a: w(2, 'three', 0, 6), b: w(2, 'five'), c: AM }, { i: 7, a: w(2, 'three', 0, 12), b: w(2, 'five'), c: AM },
    { i: 6, a: w(2, 'two'), b: w(2, 'six'), c: AM }, { i: 7, a: w(2, 'two', 0, 6), b: w(2, 'six'), c: AM },
    { i: 7, a: w(2, 'one'), b: L3, c: AM },
    { i: 3, a: w(3, 'four'), b: L4, c: VIO }, { i: 4, a: w(3, 'five'), b: L4, c: VIO }, { i: 5, a: w(3, 'six'), b: L4, c: VIO },
    { i: 4, a: w(4, 'two'), b: w(4, 'four'), c: VIO }, { i: 5, a: w(4, 'one'), b: w(4, 'four'), c: VIO },
    { i: 7, a: w(4, 'eight'), b: L5, c: AM },
  ];
  const ghost = w(5, 'nine');
  return (
    <>
      {range(8).map((i) => {
        const r = rings.find((e) => e.i === i && f >= e.a && f < e.b);
        return <Tile key={i} x={G.cx(i)} y={G.top} s={G.tile} ring={r?.c} />;
      })}
      <Nums G={G} starts={range(8).map(() => 0)} />
      <Win from={ghost} to={INF}>
        <Tile x={G.cx(8)} y={G.top} s={G.tile} spare />
        <Label x={G.cx(8)} y={G.top + G.tile + 8} size={48} color={C.muted} start={ghost}>9</Label>
        <svg style={{ position: 'absolute', left: G.cx(8) - 40, top: G.top - 2, width: 80, height: 80 }} viewBox="0 0 100 100">
          <path d="M20 20 L80 80 M80 20 L20 80" stroke={RED} strokeWidth={13} strokeLinecap="round" />
        </svg>
      </Win>
      <Label x={960} y={450} size={56} weight={900} color={VIO} start={w(0, 'sets')} end={at(scene, 1)}>sets of 3 chairs</Label>
      <Hopper p0={seat(0)} steps={[{ t: w(3, 'two'), ...seat(1), d: 14 }, { t: w(4, 'three'), ...seat(2), d: 14 }, { t: w(4, 'four'), ...seat(3), d: 14 }, { t: w(5, 'five'), ...seat(4), d: 14 }]} color={FRIEND[0]} d={62} show={w(1, 'one')} />
      <Hopper p0={seat(2)} steps={[{ t: w(2, 'four'), ...seat(3), d: 14 }, { t: w(2, 'five'), ...seat(4), d: 14 }, { t: w(2, 'six'), ...seat(5), d: 14 }]} color={FRIEND[1]} d={62} show={w(1, 'three')} hide={L3} />
      <Hopper p0={seat(5)} steps={[]} color={FRIEND[1]} d={62} show={w(4, 'six')} hide={L5} />
      <Hopper p0={seat(6)} steps={[]} color={FRIEND[1]} d={62} show={w(5, 'need')} />
      {heads.map(([c, t, s]) => (
        <Label key={c} x={COLX(c)} y={306} center={false} size={48} color={C.muted} start={s}>{t}</Label>
      ))}
      <Label x={COLX(0) + 190} y={300} center={false} size={56} weight={900} color={OK} start={w(1, 'four')} end={w(2, 'three')}>= 4</Label>
      {counts.map(([c, t, s]) => (
        <Label key={c} x={COLX(c) + 190} y={300} center={false} size={56} weight={900} color={OK} start={s}>{t}</Label>
      ))}
      <Label x={COLX(4) + 190} y={300} center={false} size={56} weight={900} color={RED} start={w(5, 'one')}>✕</Label>
      {rows.map(([c, r, s, t], k) =>
        f < t ? null : <SetTiles key={k} x={COLX(c) + (c === 0 && r > 3 ? 222 : 0)} y={376 + (c === 0 && r > 3 ? r - 4 : r) * 72} set={s} o={ease(f, t, 8)} />,
      )}
    </>
  );
};

// ---------- solution 2: seat the friends ----------
const OrderScene: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const L3 = w(2, 'one hundred twenty');
  return (
    <>
      <Parts x={100} y={170} size={72} parts={[['10', w(0, 'ten')], ['+ 6', w(0, 'six')], ['+ 3', w(0, 'three')], ['+ 1', w(0, 'one')], ['= 20 sets', w(0, 'twenty'), { color: VIO }]]} />
      <Parts x={100} y={300} size={72} parts={[['3 ×', w(1, 'three', 0, 0, 1)], ['2 ×', w(1, 'two')], ['1', w(1, 'one')], ['= 6 orders', w(1, 'six'), { color: VIO }]]} />
      <Parts x={100} y={430} size={72} parts={[['20 ×', w(2, 'twenty')], ['6', w(2, 'six')], ['= 120', L3, { size: 104, color: OK, pop: true }]]} />
      <ChoiceRow x={960} y={580} size={48} center start={w(2, 'twenty')} greenAt={L3 + 2} />
      <Chime start={lineEnd(scene, 2)} />
      <Tip start={w(3, 'short')} a="Short row?" at={w(3, 'short')} b="List every set." bt={w(3, 'see')} />
    </>
  );
};

const Tip: React.FC<{ start: number; a: string; at: number; b: string; bt: number }> = ({ start, a, at: at1, b, bt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 960, top: 705, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `4px solid ${C.line}`, fontSize: 48, fontWeight: 800, overflow: 'hidden', opacity: ease(f, start, 10) }}>
      <div style={{ padding: '10px 30px', color: VIO, opacity: ease(f, at1, 8), background: VT }}>{a}</div>
      <div style={{ padding: '10px 30px', opacity: ease(f, bt, 8) }}>{b}</div>
    </div>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const p = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      {children}
    </div>
  );
};
const Title: React.FC<{ v: string; start: number }> = ({ v, start }) => (
  <Label x={24} y={6} center={false} size={80} weight={900} color={RED} start={start}>
    {v}
  </Label>
);

const GREY = ['#9aa0b8', '#9aa0b8', '#9aa0b8'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 50, X2 = 980, Y1 = 142, Y2 = 486;
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const c1 = w(0, 'twenty', 0, -4);
  const px = (j: number) => 52 + j * 64; // centre of element j in the mini gap picture (even = slot, odd = chair)
  const six = w(1, 'five', 0, 0, 1);
  return (
    <>
      <Chip x={960} y={46} center start={0} color={OK} size={48}>
        120 ✓
      </Chip>

      <TCard x={X1} y={Y1} start={c1}>
        <Title v="20" start={c1} />
        <Parts x={190} y={22} parts={[['sets only', w(0, 'sets')]]} />
        <MiniRow x={24} y={118} fr={[0, 2, 4]} colors={GREY} t={46} g={4} o={ease(f, w(0, 'sets'), 8)} />
        <Label x={24} y={236} center={false} size={52} weight={900} color={RED} start={w(0, 'who')}>who sits where?</Label>
        <MiniRow x={450} y={118} fr={[0, 2, 4]} colors={FRIEND} t={46} g={4} o={ease(f, w(0, 'which'), 8)} />
        <MiniRow x={450} y={174} fr={[0, 2, 4]} colors={[FRIEND[1], FRIEND[2], FRIEND[0]]} t={46} g={4} o={ease(f, w(0, 'which', 0, 8), 8)} />
      </TCard>

      <TCard x={X2} y={Y1} start={w(1, 'sixty')}>
        <Title v="60" start={w(1, 'sixty')} />
        <Parts x={190} y={22} parts={[['5 ×', six], ['4 ×', w(1, 'four')], ['3', w(1, 'three')], ['= 60', w(1, 'three')]]} />
        {range(6).map((k) => {
          const glow = k === 5 && f >= w(2, 'both');
          const on = k < 5 ? w(1, 'gaps') : w(2, 'both');
          return <div key={k} style={{ position: 'absolute', left: px(2 * k) - 32, top: 167, width: 64, height: 96, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${glow ? OK : VIO}`, background: glow ? 'rgba(33,196,93,0.18)' : VT, opacity: ease(f, on, 8) }} />;
        })}
        {range(5).map((k) => (
          <div key={k} style={{ position: 'absolute', left: px(2 * k + 1) - 27, top: 188, width: 54, height: 54, boxSizing: 'border-box', borderRadius: 12, background: TILE_BG, border: `3px solid ${TILE_BD}`, opacity: ease(f, w(1, 'empty'), 8) }} />
        ))}
        <Label x={px(5)} y={100} size={52} weight={900} color={OK} start={w(2, 'six')}>
          6 gaps
        </Label>
      </TCard>

      <TCard x={X1} y={Y2} start={w(3, 'two hundred sixteen')}>
        <Title v="216" start={w(3, 'two hundred sixteen')} />
        <Parts x={250} y={22} parts={[['6 ×', w(3, 'six', 0, 0, 0)], ['6 ×', w(3, 'six', 0, 0, 1)], ['6', w(3, 'six', 0, 0, 2)], ['= 216', w(3, 'six', 0, 0, 2)]]} />
        <div style={{ position: 'absolute', left: 40, top: 150, width: 260, height: 150, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${VIO}`, background: VT, opacity: ease(f, w(4, 'same'), 8) }}>
          <div style={{ position: 'absolute', left: 38, top: 22 }}>
            <Touch d={100} />
          </div>
        </div>
        <Label x={330} y={190} center={false} size={52} weight={900} color={RED} start={w(4, 'side')}>side by side</Label>
      </TCard>

      <TCard x={X2} y={Y2} start={w(5, 'three hundred thirty six')}>
        <Title v="336" start={w(5, 'three hundred thirty six')} />
        <Parts x={250} y={22} size={56} parts={[['8 ×', w(5, 'eight')], ['7 ×', w(5, 'seven')], ['6', w(5, 'six', 0, 0, 1)], ['= 336', w(5, 'six', 0, 0, 1)]]} />
        <MiniRow x={24} y={174} fr={[0, 3, 4]} colors={FRIEND} t={46} g={4} o={ease(f, w(5, 'ignores'), 8)} />
        <Label x={24 + 4 * 50 - 2} y={110} size={60} weight={900} color={RED} start={w(5, 'ignores')}>✕</Label>
        <Label x={24} y={238} center={false} size={52} weight={900} color={RED} start={w(5, 'rule')}>rule ignored</Label>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(9, 130, 20, 960, 440);
  return (
    <>
      <Label x={960} y={140} size={60} weight={900} color={VIO} start={wf(scene, 0, 'your turn')}>Your turn!</Label>
      <Tiles G={G} n={9} />
      {range(3).map((k) => (
        <Token key={k} x={790 + k * 170} y={330 + 8 * Math.sin(f / 8 + k * 1.7)} color={FRIEND[k]} o={ease(f, wf(scene, 0, 'three friends', 1, -4), 10)} />
      ))}
      <Chip x={960} y={600} center start={wf(scene, 0, 'nine')} color={VIO} size={64}>NINE chairs</Chip>
      <Chip x={1330} y={294} start={wf(scene, 0, 'three')} color={FRIEND[1]} soft size={48}>3 friends</Chip>
      <SideChip x={960} y={728} center start={wf(scene, 1, 'side')} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(9, 130, 20, 458, 560, 0.55);
  return (
    <>
      <QCard w={1240} sz={48} y={150} variant />
      <Tiles G={G} n={9} />
      {range(3).map((k) => (
        <Token key={k} x={900 + k * 100} y={G.seatY + 4 * Math.sin(f / 9 + k)} d={64} color={FRIEND[k]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GEO6;
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tStarts = [w(0, 'nine', 0, 6), w(0, 'three', 0, 6), w(0, 'leaves'), w(0, 'six'), w(0, 'empty'), w(0, 'chairs', 0, 0, 1)];
  const seven = w(1, 'seven');
  const slotStart = range(7).map((k) => seven + 5 * k);
  const pick = [1, 4, 0];
  const hov = (k: number): P => ({ x: [560, 1080, 400][k], y: 200 });
  const arr = [w(2, 'seven', 0, 14), w(2, 'six', 0, 14), w(2, 'five', 0, 14)];
  const cnt = [w(2, 'seven'), w(2, 'six'), w(2, 'five')];
  return (
    <>
      <GapTiles g={g} starts={tStarts} />
      {range(7).map((k) => (
        <Slot key={k} x={g.sx(k)} y={g.cy} w={g.sw} h={g.sh} start={slotStart[k]} used={pick.includes(k) ? arr[pick.indexOf(k)] : INF} />
      ))}
      <Parts x={100} y={205} end={L3} parts={[['9 −', w(0, 'nine')], ['3', w(0, 'three')], ['= 6 empty chairs', w(0, 'six')]]} />
      <Parts x={100} y={292} end={L3} parts={[['6 empty chairs', w(1, 'six')], ['→ 7 gaps', seven, { color: VIO }]]} />
      <Parts x={960} y={600} center end={L3} parts={[['5 between', w(1, 'five')], ['+ 2 ends', w(1, 'two')]]} />
      {range(3).map((k) => (
        <Hopper key={k} p0={{ x: hov(k).x, y: -100 }} steps={[{ t: arr[k] - 40, ...hov(k), d: 16, arc: 0 }, { t: arr[k], x: g.sx(pick[k]), y: g.cy, d: 16, arc: 60 }]} color={FRIEND[k]} show={L3} />
      ))}
      {range(3).map((k) => (
        <Badge key={k} x={g.sx(pick[k])} y={334} v={['7', '6', '5'][k]} start={cnt[k]} color={VIO} />
      ))}
      <Parts x={960} y={625} center parts={[['7 ×', w(3, 'seven')], ['6 ×', w(3, 'six')], ['5', w(3, 'five')], ['= 210', L5, { size: 104, color: OK, pop: true }]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const steps = [
    { x: 70, label: 'Empty chairs', t: w(1, 'lay') },
    { x: 690, label: 'Gaps', t: w(1, 'count') },
    { x: 1310, label: 'One friend per gap', t: w(1, 'drop') },
  ];
  const cardY = 360;
  return (
    <>
      <Label x={960} y={150} size={60} weight={900} start={w(0, 'big idea')}>
        <div style={{ textAlign: 'center' }}>Friends can't touch?<br />Choose the chairs first, then seat the friends.</div>
      </Label>
      {steps.map((s, i) => {
        if (f < s.t) return null;
        const p = ease(f, s.t, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: s.x, top: cardY, width: 540, height: 360, boxSizing: 'border-box', background: '#fff', border: `5px solid ${[C.line, VIO, OK][i]}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>{s.label}</div>
            {range(3).map((k) => (
              <div key={k} style={{ position: 'absolute', left: 73 + (2 * k + 1) * 56 + 28 - 23, top: 250 - 23, width: 46, height: 46, boxSizing: 'border-box', borderRadius: 10, background: TILE_BG, border: `3px solid ${TILE_BD}` }} />
            ))}
            {i >= 1 && range(4).map((k) => (
              <div key={k} style={{ position: 'absolute', left: 73 + 2 * k * 56 + 28 - 26, top: 250 - 44, width: 52, height: 88, boxSizing: 'border-box', borderRadius: 12, border: `4px dashed ${VIO}`, background: VT, opacity: ease(f, s.t + 4, 8) }} />
            ))}
            {i === 2 && [0, 2, 3].map((k, j) => (
              <Token key={k} x={73 + 2 * k * 56 + 28} y={250} d={44} color={FRIEND[j]} o={ease(f, s.t + 6 + j * 6, 8)} />
            ))}
          </div>
        );
      })}
      {[0, 1].map((i) => (
        <Label key={i} x={650 + i * 620} y={510} size={64} weight={900} color={C.muted} start={steps[i + 1].t}>
          →
        </Label>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gaps': GapsScene,
  'sol1-seat': SeatScene,
  'sol2-list': ListScene,
  'sol2-order': OrderScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): cinema screen, the chair row, three friends hovering above it, a crossed-out touching pair, "?". No answer.
export const Thumb: React.FC = () => {
  const t = 70, g = 9;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Save', 'Some', <span key="o" style={{ color: RED }}>Space</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580 }}>
        <div style={{ position: 'absolute', left: 40, top: 0, width: 580, height: 44, borderRadius: 14, background: 'linear-gradient(90deg,#2a2f57,#5b52c9,#2a2f57)', boxShadow: '0 16px 40px 6px rgba(123,97,255,0.4)' }} />
        {range(3).map((k) => (
          <Token key={k} x={110 + k * 200} y={150 + (k === 1 ? -14 : 0)} d={110} color={FRIEND[k]} />
        ))}
        <div style={{ position: 'absolute', left: 0, top: 250, width: 8 * t + 7 * g, height: t }}>
          {range(8).map((i) => (
            <div key={i} style={{ position: 'absolute', left: i * (t + g), top: 0, width: t, height: t, boxSizing: 'border-box', borderRadius: 14, background: TILE_BG, border: `5px solid ${TILE_BD}` }} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 30, top: 380 }}>
          <Touch d={150} />
        </div>
        <div style={{ position: 'absolute', left: 400, top: 360, width: 200, height: 200, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, boxShadow: '0 8px 20px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
