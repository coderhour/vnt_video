import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-elbow-room-chairs';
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
const FRIEND = ['#0cc281', '#7b61ff', '#ff9f1c', '#2f80ed'];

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
const GEO4 = gapGeo(4, 360, 150, 130);
const GEO5 = gapGeo(5, 270, 130, 110);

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
          The same four friends sit in a row of <b style={{ color: VIO }}>nine</b> chairs. No two of the friends may sit next to each other. How many seatings are possible?
        </>
      ) : (
        <>
          {mk(m1, 'Four friends sit in a row of eight chairs.')} {mk(m2, 'No two of the friends may sit next to each other.')} How many seatings are possible?
        </>
      )}
    </div>
  );
};

const CHOICES = ['24', '60', '120', '240', '1680'];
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

// ---------- the home of the four friends (to the right of the shrunk row) ----------
const HOME = (k: number): P => ({ x: 1540 + k * 100, y: 192 });
const HOVER = (k: number): P => ({ x: 705 + k * 170, y: 330 });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 480);
  return (
    <>
      <Tiles G={G} />
      {range(4).map((k) => (
        <Token key={k} x={HOVER(k).x} y={HOVER(k).y + 10 * Math.sin(f / 8 + k * 1.7)} color={FRIEND[k]} o={ease(f, k * 4, 10)} />
      ))}
      <Label x={470} y={142} center={false} size={56} weight={900} start={wf(scene, 0, "penny's")}>
        Penny's four friends
      </Label>
      <SideChip x={1230} y={134} start={wf(scene, 0, 'side')} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const G = geom(8, 150, 24, 960, 480 - 340 * k, 1 - 0.3 * k);
  const pulses = [wf(scene, 3, 'twenty four'), wf(scene, 3, 'sixty'), wf(scene, 3, 'one hundred twenty'), wf(scene, 3, 'two hundred forty'), wf(scene, 3, 'one thousand six hundred eighty')];
  return (
    <>
      <Tiles G={G} />
      {range(4).map((j) => (
        <Token key={j} x={HOVER(j).x + (HOME(j).x - HOVER(j).x) * k} y={HOVER(j).y + (HOME(j).y - HOVER(j).y) * k + 4 * Math.sin(f / 9 + j)} d={110 - 33 * k} color={FRIEND[j]} />
      ))}
      <QCard y={290} w={1800} sz={50} m1={wf(scene, 1, 'four friends')} m2={wf(scene, 2, 'no two')} />
      <ChoiceRow x={960} y={510} size={54} center pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SEAT_EX = [0, 3, 5, 7]; // chairs 1, 4, 6, 8: an example
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 140, 0.7);
  const dd = 77;
  const seat = (i: number): P => ({ x: G.cx(i), y: G.seatY });
  const ex0 = wf(scene, 0, 'at least');
  const exOut = at(scene, 0, 0.97) + 14;
  const steps = (k: number): Step[] => {
    const a: Step[] = [{ t: ex0 + 14 + k * 5, ...seat(SEAT_EX[k]), d: 16 }, { t: exOut + k * 3, ...HOME(k), d: 16 }];
    if (k === 0) a.push({ t: wf(scene, 1, 'four different'), ...seat(2), d: 16 }, { t: wf(scene, 1, 'two', 0, 18), ...seat(5), d: 22, arc: 90 });
    if (k === 1) a.push({ t: wf(scene, 1, 'four different', 0, 8), ...seat(5), d: 16 }, { t: wf(scene, 1, 'two', 0, 18), ...seat(2), d: 22, arc: 36 });
    return a;
  };
  return (
    <>
      <Tiles G={G} />
      {range(4).map((k) => (
        <Hopper key={k} p0={{ x: HOME(k).x, y: HOME(k).y + 0 }} steps={steps(k)} color={FRIEND[k]} d={dd} />
      ))}
      <Label x={960} y={74} start={ex0} end={exOut} size={48} color={VIO}>e.g.</Label>
      <Label x={100} y={338} center={false} size={48} color={C.muted} start={wf(scene, 0, 'so')}>What we know</Label>
      <Parts x={100} y={400} parts={[['● 4 chairs get a friend', wf(scene, 0, 'four')]]} />
      <Parts x={100} y={480} parts={[['● Between any', wf(scene, 0, 'between')], ['2 friends:', wf(scene, 0, 'two')]]} />
      <Parts x={144} y={560} parts={[['at least', wf(scene, 0, 'at least')], ['1 empty chair', wf(scene, 0, 'one')]]} />
      <Parts x={100} y={680} parts={[['● Different friends', wf(scene, 1, 'different')], ['→ order matters', wf(scene, 1, "that's")]]} color={VIO} />
      <Label x={960} y={250} start={wf(scene, 1, 'new seating')} size={48} color={OK}>new seating</Label>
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
      {range(4).map((k) => (
        <Token key={k} x={900 + k * 100} y={G.seatY + 4 * Math.sin(f / 9 + k)} d={64} color={FRIEND[k]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- solution 1: squeeze ----------
const SqueezeScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 270);
  const L3 = at(scene, 2);
  const e = [0, 1, 2].map((n) => wf(scene, 1, 'empty', 0, 0, n));
  const fr = [0, 1, 2, 3].map((n) => wf(scene, 1, 'friend', 0, 0, n));
  const drop = [wf(scene, 0, 'squeeze', 0, 8), wf(scene, 0, 'friends', 0, 8), wf(scene, 0, 'close', 0, 6), wf(scene, 0, 'together', 0, 8)];
  const seat = (i: number): P => ({ x: G.cx(i), y: G.seatY });
  const hop = (t: number, i: number, k: number): Step => ({ t: t + k, ...seat(i), d: 12, arc: 34 });
  const tokSteps: Step[][] = [
    [{ t: drop[0], ...seat(0), d: 18, arc: 0 }],
    [{ t: drop[1], ...seat(1), d: 18, arc: 0 }, hop(e[0] + 12, 2, 4)],
    [{ t: drop[2], ...seat(2), d: 18, arc: 0 }, hop(e[0] + 12, 3, 2), hop(e[1] + 12, 4, 2)],
    [{ t: drop[3], ...seat(3), d: 18, arc: 0 }, hop(e[0] + 12, 4, 0), hop(e[1] + 12, 5, 0), hop(e[2] + 12, 6, 0)],
  ];
  const chipAt = [fr[0], e[0], fr[1], e[1], fr[2], e[2], fr[3]];
  const spareOn = wf(scene, 3, 'one chair');
  const x0 = G.cx(0) - G.tile / 2, x1 = G.cx(6) + G.tile / 2, xm = (x0 + x1) / 2;
  const bY = 492;
  const braceP = ease(f, wf(scene, 2, 'four'), 14);
  return (
    <>
      <Tiles G={G} n={7} />
      <Tile x={G.cx(7)} y={G.top} s={G.tile} spare={f >= spareOn} lift={14 * ease(f, spareOn, 12)} />
      {range(4).map((k) => (
        <Hopper key={k} p0={{ x: seat(k).x, y: -120 }} steps={tokSteps[k]} color={FRIEND[k]} />
      ))}
      {chipAt.map((s, i) => (
        <Label key={i} x={G.cx(i)} y={G.top - 62} start={s} size={48} color={i % 2 === 0 ? VIO : C.muted}>
          {i % 2 === 0 ? 'friend' : 'empty'}
        </Label>
      ))}
      <Nums G={G} starts={[L3, L3, L3, L3, L3, L3, L3, wf(scene, 3, 'eight')]} />
      {f >= L3 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={860}>
          <path d={`M${x0} ${bY} v14 H${xm - 20} l20 22 l20 -22 H${x1} v-14`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1800} strokeDashoffset={1800 * (1 - braceP)} />
        </svg>
      )}
      <Parts x={xm} y={bY + 56} center parts={[['4 friends', wf(scene, 2, 'four')], ['+ 3 empty', wf(scene, 2, 'three')], ['= 7 chairs', wf(scene, 2, 'seven')]]} />
      <Label x={G.cx(7)} y={G.top - 62} start={spareOn + 10} size={48} color={AMB} weight={900}>spare</Label>
      <Parts x={xm} y={bY + 150} center parts={[['8', wf(scene, 3, 'eight')], ['− 7', wf(scene, 3, 'chairs')], ['= 1 spare', wf(scene, 3, 'one')]]} />
    </>
  );
};

// ---------- solution 1: where the spare goes ----------
type SState = { fr: number[]; sp: number };
const ST: Record<string, SState> = {
  end: { fr: [0, 2, 4, 6], sp: 7 },
  start: { fr: [1, 3, 5, 7], sp: 0 },
  g1: { fr: [0, 3, 5, 7], sp: 2 },
  g2: { fr: [0, 2, 5, 7], sp: 4 },
  g3: { fr: [0, 2, 4, 7], sp: 6 },
};
const SETS = [ST.end, ST.start, ST.g3, ST.g2, ST.g1]; // the five chips, in the order they are said

/** One chip: set of chairs as text (each number when spoken) + mini row + optional x24 badge. */
const SetChip: React.FC<{ x: number; y: number; w: number; set: SState; start: number; digits?: number[]; badge?: number; hl?: boolean; text?: boolean }> = ({ x, y, w, set, start, digits, badge = INF, hl = false, text = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 8);
  const ds = digits ?? [start, start, start, start];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 84, boxSizing: 'border-box', background: '#fff', border: `4px solid ${hl ? AMB : C.line}`, borderRadius: 22, boxShadow: hl ? '0 0 0 6px rgba(255,176,32,0.25)' : '0 4px 14px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 16}px)`, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 18, whiteSpace: 'nowrap' }}>
      {text && (
        <div style={{ width: 196, fontSize: 48, fontWeight: 800 }}>
          {set.fr.map((c, k) => (
            <span key={k} style={{ opacity: ease(f, ds[k], 6) }}>
              {c + 1}
              {k < 3 ? ', ' : ''}
            </span>
          ))}
        </div>
      )}
      <div style={{ position: 'relative', width: 314, height: 34 }}>
        <MiniRow x={0} y={0} fr={set.fr} sp={set.sp} starts={text ? ds : undefined} />
      </div>
      <div style={{ fontSize: 48, fontWeight: 900, color: VIO, opacity: ease(f, badge, 8), transform: `scale(${badge < INF ? pop(f, badge) : 1})` }}>×24</div>
    </div>
  );
};

const SpareScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 960, 250);
  const nth = (i: number, w: string, n: number) => wf(scene, i, w, 0, 0, n);
  // (arrival frame, state): friends and the spare chair step there together
  const changes: [number, SState][] = [
    [wf(scene, 0, 'friend'), ST.start],
    [wf(scene, 0, 'last', 0, 4), ST.end],
    [wf(scene, 1, 'gaps', 0, 6), ST.g1],
    [wf(scene, 1, 'gap', 0, 4), ST.g2],
    [wf(scene, 1, 'wide', 0, 4), ST.g3],
    [wf(scene, 3, 'end', 0, 8), ST.end],
    [wf(scene, 3, 'start', 0, 8), ST.start],
    [wf(scene, 4, 'gap', 0, 8), ST.g3],
    [nth(4, 'or', 0) + 16, ST.g2],
    [nth(4, 'or', 1) + 16, ST.g1],
  ];
  const tokSteps = (k: number): Step[] => {
    const out: Step[] = [];
    let prev = ST.end;
    for (const [t, st] of changes) {
      if (st.fr[k] !== prev.fr[k]) out.push({ t: t + k * 2, x: G.cx(st.fr[k]), y: G.seatY, d: 14, arc: 36 });
      prev = st;
    }
    return out;
  };
  const spareSteps: Step[] = [];
  {
    let prev = ST.end;
    for (const [t, st] of changes) {
      if (st.sp !== prev.sp) spareSteps.push({ t, x: G.cx(st.sp), y: G.top, d: 18, arc: 62 });
      prev = st;
    }
  }
  const sp = pathAt(f, { x: G.cx(7), y: G.top }, spareSteps);
  const mY = G.top + G.tile + 58;
  const A1 = changes[0][0], A2 = changes[1][0];
  // the five chips
  const dig = (i: number, ws: string[], ns: number[]) => ws.map((w, k) => nth(i, w, ns[k]));
  const chipDigits = [
    dig(3, ['one', 'three', 'five', 'seven'], [0, 0, 0, 0]),
    dig(3, ['two', 'four', 'six', 'eight'], [0, 0, 0, 0]),
    dig(4, ['one', 'three', 'five', 'eight'], [0, 0, 0, 0]),
    dig(4, ['one', 'three', 'six', 'eight'], [1, 1, 0, 1]),
    dig(4, ['one', 'four', 'six', 'eight'], [2, 0, 1, 2]),
  ];
  const CX = [40, 670, 1300, 40, 670];
  const CY = [632, 632, 632, 730, 730];
  return (
    <>
      <Tiles G={G} />
      <Nums G={G} starts={range(8).map(() => 0)} />
      {/* markers: ends and gaps */}
      <Label x={G.cx(0)} y={mY} start={A1} end={at(scene, 3)} size={48} color={AMB} weight={900}>end</Label>
      <Label x={G.cx(7)} y={mY} start={A2} end={at(scene, 3)} size={48} color={AMB} weight={900}>end</Label>
      <Label x={G.cx(1)} y={mY} start={changes[2][0]} end={at(scene, 3)} size={48} color={AMB} weight={900}>gap</Label>
      <Label x={G.cx(3)} y={mY} start={changes[3][0]} end={at(scene, 3)} size={48} color={AMB} weight={900}>gap</Label>
      <Label x={G.cx(5)} y={mY} start={changes[4][0]} end={at(scene, 3)} size={48} color={AMB} weight={900}>gap</Label>
      <Tile x={sp.x} y={sp.y - (sp.y < G.top ? 0 : 0)} s={G.tile} spare lift={0} />
      {range(4).map((k) => (
        <Hopper key={k} p0={{ x: G.cx(ST.end.fr[k]), y: G.seatY }} steps={tokSteps(k)} color={FRIEND[k]} />
      ))}
      <Chip x={1290} y={128} start={wf(scene, 0, 'spare')} color={AMB} soft size={48}>
        <span style={{ display: 'inline-block', width: 34, height: 34, borderRadius: 8, border: `4px dashed ${AMB}`, background: AMT }} />
        spare chair
      </Chip>
      <Parts x={960} y={mY + 74} center parts={[['2 ends', wf(scene, 2, 'two')], ['+ 3 gaps', wf(scene, 2, 'three')], ['= 5 places', wf(scene, 2, 'five'), { color: OK }]]} />
      {SETS.map((st, i) => (
        <SetChip key={i} x={CX[i]} y={CY[i]} w={580} set={st} start={chipDigits[i][0] - 4} digits={chipDigits[i]} />
      ))}
    </>
  );
};

// ---------- solution 1: order ----------
const OrderScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const G = geom(8, 150, 24, 573, 170, 0.75);
  const dd = 84;
  const L4 = at(scene, 3);
  const seats = [0, 2, 4, 6];
  const any = wf(scene, 0, 'any');
  const colorsCycle = [FRIEND[3], FRIEND[2], FRIEND[1], FRIEND[0]];
  const cyc = Math.min(3, Math.max(0, Math.floor((f - any) / 6)));
  const tokStart = [wf(scene, 0, 'first chair'), wf(scene, 0, 'then', 0, 0, 0), wf(scene, 0, 'then', 0, 0, 1), wf(scene, 0, 'then', 0, 0, 2)];
  const four = wf(scene, 0, 'four'); // "four friends"
  const nums = [four, wf(scene, 0, 'three'), wf(scene, 0, 'two'), wf(scene, 0, 'one')];
  return (
    <>
      <Tiles G={G} />
      {seats.map((c, k) => {
        const t0 = k === 0 ? any : tokStart[k] - 2;
        if (f < t0) return null;
        const col = k === 0 ? (f < any + 24 ? colorsCycle[cyc] : FRIEND[0]) : FRIEND[k];
        const y0 = G.seatY - (1 - pop(f, t0)) * 40;
        return <Token key={k} x={G.cx(c)} y={y0} d={dd} color={col} o={ease(f, t0, 6)} />;
      })}
      {seats.map((c, k) => (
        <Badge key={k} x={G.cx(c)} y={G.top + G.tile + 52} v={String(4 - k)} start={nums[k]} color={VIO} d={72} />
      ))}
      <Parts x={60} y={395} parts={[['4 ×', wf(scene, 1, 'four')], ['3 ×', wf(scene, 1, 'three')], ['2 ×', wf(scene, 1, 'two')], ['1', wf(scene, 1, 'one')], ['= 24 orders', wf(scene, 1, 'twenty four'), { color: VIO }]]} />
      <Parts x={60} y={485} parts={[['5 sets', wf(scene, 2, 'five')], ['× 24 orders', wf(scene, 2, 'twenty four')], ['= 120', L4, { size: 104, color: OK, pop: true }]]} />
      <Label x={1380} y={128} center={false} size={48} color={AMB} weight={900} start={wf(scene, 2, 'five')}>5 sets of chairs</Label>
      {SETS.map((st, i) => (
        <SetChip key={i} x={1380} y={196 + i * 100} w={490} set={st} start={4 + i * 3} text={false} hl={i === 0} badge={wf(scene, 2, 'twenty four', 0, 6 + i * 9)} />
      ))}
      <ChoiceRow x={640} y={680} size={48} center start={wf(scene, 2, 'seatings')} greenAt={L4 + 2} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2: gaps ----------
const GapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GEO4;
  const L4 = at(scene, 3);
  const tStarts = ['put', 'empty', 'down', 'first'].map((w) => wf(scene, 0, w));
  const slotStart = [49, 54, 59, 64, 69].map((d) => at(scene, 2) + d);
  const slotY = g.cy;
  const A = pathAt(f, { x: 1000, y: 210 }, [{ t: wf(scene, 3, 'holds', 0, 12), x: g.sx(1), y: slotY, d: 16, arc: 70 }]);
  const bT = wf(scene, 3, 'one', 0, 2);
  const B = pathAt(f, { x: 1260, y: 210 }, [
    { t: bT, x: g.sx(1) + 78, y: slotY - 6, d: 14, arc: 50 },
    { t: bT + 20, x: 1260, y: 210, d: 16, arc: 20 },
    { t: wf(scene, 3, 'sits', 0, 6), x: g.sx(2), y: slotY, d: 16, arc: 70 },
  ]);
  const showTok = ease(f, L4, 8);
  const pulseEnd = wf(scene, 2, 'each');
  return (
    <>
      <GapTiles g={g} starts={tStarts.map((s) => s + 14)} ring={1} ringStart={wf(scene, 3, 'between')} />
      {range(5).map((k) => (
        <Slot key={k} x={g.sx(k)} y={slotY} w={g.sw} h={g.sh} start={slotStart[k]} pulse={k === 0 || k === 4 ? pulseEnd : INF} />
      ))}
      <Parts x={100} y={205} end={L4} parts={[['8 −', wf(scene, 1, 'eight')], ['4', wf(scene, 1, 'four')], ['= 4 empty chairs', wf(scene, 1, 'four', 0, 0, 1)]]} />
      <Parts x={100} y={292} end={L4} parts={[['4 empty chairs', wf(scene, 2, 'four')], ['→ 5 gaps', wf(scene, 2, 'five'), { color: VIO }]]} />
      <Parts x={960} y={610} center end={L4} parts={[['3 between', wf(scene, 2, 'three')], ['+ 1 at each end', wf(scene, 2, 'one')]]} />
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

// ---------- solution 2: seating ----------
const SeatScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GEO4;
  const L4 = at(scene, 3);
  const pick = [1, 3, 0, 4];
  const arrive = [wf(scene, 0, 'gaps', 0, 14), wf(scene, 1, 'left', 0, 6), wf(scene, 1, 'three', 0, 14), wf(scene, 1, 'two', 0, 12)];
  const enter = [8, 20, 32, 44];
  const hov = (k: number): P => ({ x: 600 + k * 160, y: 205 });
  const badges: [number, number, string][] = [
    [pick[0], wf(scene, 0, 'five'), '5'], [pick[1], wf(scene, 1, 'four'), '4'], [pick[2], wf(scene, 1, 'three'), '3'], [pick[3], wf(scene, 1, 'two'), '2'],
  ];
  return (
    <>
      <GapTiles g={g} />
      {range(5).map((k) => {
        const who = pick.indexOf(k);
        return <Slot key={k} x={g.sx(k)} y={g.cy} w={g.sw} h={g.sh} used={who >= 0 ? arrive[who] : INF} pulse={wf(scene, 0, 'five')} />;
      })}
      {range(4).map((k) => (
        <Hopper key={k} p0={{ x: hov(k).x, y: -100 }} steps={[{ t: enter[k], ...hov(k), d: 16, arc: 0 }, { t: arrive[k], x: g.sx(pick[k]), y: g.cy, d: 16, arc: 60 }]} color={FRIEND[k]} />
      ))}
      {badges.map(([slot, t, v], i) => (
        <Badge key={i} x={g.sx(slot)} y={334} v={v} start={t} color={VIO} />
      ))}
      <Parts x={960} y={595} center parts={[['5 ×', wf(scene, 2, 'five')], ['4 ×', wf(scene, 2, 'four')], ['3 ×', wf(scene, 2, 'three')], ['2', wf(scene, 2, 'two')], ['= 120', L4, { size: 104, color: OK, pop: true }]]} />
      <Chime start={lineEnd(scene, 3)} />
      <div style={{ position: 'absolute', left: 960, top: 715, transform: 'translateX(-50%)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `4px solid ${C.line}`, fontSize: 48, fontWeight: 800, overflow: 'hidden', opacity: ease(f, wf(scene, 4, 'when'), 10) }}>
        <div style={{ padding: '10px 30px', color: VIO, opacity: ease(f, wf(scene, 4, 'row'), 8), background: VT }}>Long row?</div>
        <div style={{ padding: '10px 30px', opacity: ease(f, wf(scene, 4, 'listing'), 8) }}>Count gaps, don't list sets.</div>
      </div>
    </>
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

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X1 = 50, X2 = 980, Y1 = 150, Y2 = 505;
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  // card 1 (24)
  const c1 = w(0, 'twenty four', 0, -4);
  const setStart = w(1, 'five', 0, 0);
  // card 3 (240): row and mirror
  const rowCol = [FRIEND[0], FRIEND[1], FRIEND[2], FRIEND[3]];
  const mirCol = [FRIEND[3], FRIEND[2], FRIEND[1], FRIEND[0]];
  const slide = ease(f, w(5, 'just'), 18);
  const L6 = at(scene, 5);
  // card 2 (60): the gap picture, mini
  const px = (j: number) => 52 + j * 64; // centre of element j in the mini gap picture (even = slot, odd = chair)
  return (
    <>
      <Chip x={960} y={46} center start={0} color={OK} size={48}>
        120 ✓
      </Chip>

      <TCard x={X1} y={Y1} start={c1}>
        <Title v="24" start={c1} />
        <Parts x={190} y={22} parts={[['orders only', w(0, 'orders')]]} />
        <MiniRow x={24} y={150} fr={SETS[0].fr} sp={SETS[0].sp} o={ease(f, w(0, 'friends'), 8)} />
        <Parts x={24} y={222} parts={[['5 sets,', w(1, 'five')], ['not 1', w(1, 'not')]]} />
        {SETS.map((st, k) => (
          <MiniRow key={k} x={500} y={102 + k * 42} t={30} g={5} fr={st.fr} sp={st.sp} o={ease(f, setStart + k * 8, 8)} />
        ))}
        <div style={{ position: 'absolute', left: 490, top: 96, width: 295, height: 42, boxSizing: 'border-box', borderRadius: 10, border: `4px solid ${AMB}`, opacity: ease(f, setStart, 8) }} />
      </TCard>

      <TCard x={X2} y={Y1} start={w(2, 'sixty')}>
        <Title v="60" start={w(2, 'sixty')} />
        <Parts x={190} y={22} parts={[['5 × 4 × 3 × 1 = 60', w(3, 'five')]]} />
        {range(5).map((k) => {
          const glow = f >= w(3, 'two') && k >= 3;
          return <div key={k} style={{ position: 'absolute', left: px(2 * k) - 32, top: 167, width: 64, height: 96, boxSizing: 'border-box', borderRadius: 14, border: `4px dashed ${glow ? OK : VIO}`, background: glow ? 'rgba(33,196,93,0.18)' : VT }} />;
        })}
        {range(4).map((k) => (
          <div key={k} style={{ position: 'absolute', left: px(2 * k + 1) - 27, top: 188, width: 54, height: 54, boxSizing: 'border-box', borderRadius: 12, background: TILE_BG, border: `3px solid ${TILE_BD}`, opacity: ease(f, w(2, 'last'), 8) }} />
        ))}
        {range(3).map((k) => (
          <Token key={k} x={px(2 * k)} y={215} d={52} color={FRIEND[k]} o={ease(f, w(2, 'last'), 8)} />
        ))}
        {[0, 1, 2].map((k) => (
          <Label key={k} x={px(2 * k)} y={104} size={52} weight={900} start={w(3, ['five', 'four', 'three'][k])}>
            {['5', '4', '3'][k]}
          </Label>
        ))}
        <Token x={720} y={205} d={64} color={FRIEND[3]} o={ease(f, w(2, 'last'), 8)} />
        <Label x={720} y={100} size={64} weight={900} color={RED} start={w(2, 'one', 0, 0, 0)}>
          1
        </Label>
        <Label x={720} y={252} size={48} weight={900} color={OK} start={w(3, 'two')}>
          2 open
        </Label>
      </TCard>

      <TCard x={X1} y={Y2} start={w(4, 'two')}>
        <Title v="240" start={w(4, 'two')} />
        <Parts x={250} y={22} parts={[['120 × 2 = 240', w(5, 'one hundred twenty')]]} />
        <div style={{ position: 'absolute', left: 14, top: 106, width: 372, height: 54 + slide * 62 + 24, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${OK}`, opacity: ease(f, w(5, 'one hundred twenty', 0, -6), 8) }} />
        <MiniRow x={24} y={118} fr={[0, 2, 4, 7]} colors={rowCol} t={40} g={5} />
        <MiniRow x={24} y={118 + 140 - slide * 78} fr={[0, 3, 5, 7]} colors={mirCol} t={40} g={5} o={ease(f, w(4, 'counting'), 10)} />
        <Win from={w(4, 'counting')} to={L6 + 4}>
          <svg style={{ position: 'absolute', left: 24, top: 168 }} width={60} height={64} viewBox="0 0 60 64">
            <path d="M30 4 V52 M12 36 L30 56 L48 36" stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Win>
        <Label x={410} y={118} center={false} w={440} size={48} color={C.muted} start={w(4, 'counting')} end={L6}>read from the other end</Label>
        <Label x={410} y={142} center={false} size={56} weight={900} color={OK} start={w(5, 'one hundred twenty')}>120</Label>
        <Label x={410} y={226} center={false} size={48} weight={900} color={RED} rot={-5} start={w(5, 'already')}>already counted</Label>
      </TCard>

      <TCard x={X2} y={Y2} start={w(6, 'one thousand')}>
        <Title v="1680" start={w(6, 'one thousand')} />
        <Parts x={250} y={22} size={56} parts={[['8 ×', w(6, 'eight')], ['7 ×', w(6, 'seven')], ['6 ×', w(6, 'six', 0, 0, 1)], ['5', w(6, 'five')], ['= 1680', w(6, 'five')]]} />
        <MiniRow x={24} y={176} fr={[0, 3, 4, 7]} colors={[FRIEND[0], FRIEND[1], FRIEND[2], FRIEND[3]]} t={40} g={5} o={ease(f, w(6, 'ignored'), 8)} />
        <Label x={24 + 3.5 * 45 + 20} y={110} size={60} weight={900} color={RED} start={w(6, 'ignored')}>✕</Label>
        <Label x={24} y={238} center={false} size={52} weight={900} color={RED} start={w(6, 'rule')}>rule ignored</Label>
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
      {range(4).map((k) => (
        <Token key={k} x={705 + k * 170} y={330 + 8 * Math.sin(f / 8 + k * 1.7)} color={FRIEND[k]} o={ease(f, wf(scene, 0, 'four friends', 1, -4), 10)} />
      ))}
      <Chip x={960} y={600} center start={wf(scene, 0, 'nine')} color={VIO} size={64}>NINE chairs</Chip>
      <Chip x={1330} y={294} start={wf(scene, 0, 'four')} color={FRIEND[1]} soft size={48}>4 friends</Chip>
      <SideChip x={960} y={700} center start={wf(scene, 1, 'side')} />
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
      {range(4).map((k) => (
        <Token key={k} x={900 + k * 100} y={G.seatY + 4 * Math.sin(f / 9 + k)} d={64} color={FRIEND[k]} />
      ))}
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GEO5;
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const tStarts = [w(0, 'nine', 0, 6), w(0, 'four', 0, 6), w(0, 'leaves'), w(0, 'five'), w(0, 'empty')];
  const slotStart = [w(1, 'six', 0, 0), w(1, 'six', 0, 5), w(1, 'six', 0, 10), w(1, 'gaps', 0, 12), w(1, 'between', 0, 8), w(1, 'two', 0, 4)];
  const pick = [2, 4, 0, 5];
  const hov = (k: number): P => ({ x: 590 + k * 160, y: 200 });
  const arr = [w(2, 'six', 0, 14), w(2, 'five', 0, 14), w(2, 'four', 0, 14), w(2, 'three', 0, 12)];
  const cnt = [w(2, 'six'), w(2, 'five'), w(2, 'four'), w(2, 'three')];
  return (
    <>
      <GapTiles g={g} starts={tStarts} />
      {range(6).map((k) => (
        <Slot key={k} x={g.sx(k)} y={g.cy} w={g.sw} h={g.sh} start={slotStart[k]} used={pick.includes(k) ? arr[pick.indexOf(k)] : INF} />
      ))}
      <Parts x={100} y={205} end={L3} parts={[['9 −', w(0, 'nine')], ['4', w(0, 'four')], ['= 5 empty chairs', w(0, 'five')]]} />
      <Parts x={100} y={292} end={L3} parts={[['5 empty chairs', w(1, 'five')], ['→ 6 gaps', w(1, 'six'), { color: VIO }]]} />
      <Parts x={960} y={600} center end={L3} parts={[['4 between', w(1, 'four')], ['+ 2 ends', w(1, 'two')]]} />
      {range(4).map((k) => (
        <Hopper key={k} p0={{ x: hov(k).x, y: -100 }} steps={[{ t: arr[k] - 40, ...hov(k), d: 16, arc: 0 }, { t: arr[k], x: g.sx(pick[k]), y: g.cy, d: 16, arc: 60 }]} color={FRIEND[k]} show={L3} />
      ))}
      {range(4).map((k) => (
        <Badge key={k} x={g.sx(pick[k])} y={334} v={['6', '5', '4', '3'][k]} start={cnt[k]} color={VIO} />
      ))}
      <Parts x={960} y={625} center parts={[['6 ×', w(3, 'six')], ['5 ×', w(3, 'five')], ['4 ×', w(3, 'four')], ['3', w(3, 'three')], ['= 360', L5, { size: 104, color: OK, pop: true }]]} />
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
      <Label x={960} y={150} w={1560} size={60} weight={900} start={w(0, 'big idea')}>
        Friends can't touch? Choose the chairs first, then seat the friends.
      </Label>
      {steps.map((s, i) => {
        if (f < s.t) return null;
        const p = ease(f, s.t, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: s.x, top: cardY, width: 540, height: 360, boxSizing: 'border-box', background: '#fff', border: `5px solid ${[C.line, VIO, OK][i]}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: 24, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>{s.label}</div>
            {range(4).map((k) => (
              <div key={k} style={{ position: 'absolute', left: 17 + (2 * k + 1) * 56 + 28 - 23, top: 250 - 23, width: 46, height: 46, boxSizing: 'border-box', borderRadius: 10, background: TILE_BG, border: `3px solid ${TILE_BD}` }} />
            ))}
            {i >= 1 && range(5).map((k) => (
              <div key={k} style={{ position: 'absolute', left: 17 + 2 * k * 56 + 28 - 26, top: 250 - 44, width: 52, height: 88, boxSizing: 'border-box', borderRadius: 12, border: `4px dashed ${VIO}`, background: VT, opacity: ease(f, s.t + 4, 8) }} />
            ))}
            {i === 2 && [0, 1, 3, 4].map((k, j) => (
              <Token key={k} x={17 + 2 * k * 56 + 28} y={250} d={44} color={FRIEND[j]} o={ease(f, s.t + 6 + j * 6, 8)} />
            ))}
          </div>
        );
      })}
      {[0, 1].map((i) => (
        <Label key={i} x={650 + i * 620} y={510} size={64} weight={900} color={C.muted} start={steps[i + 1].t}>
          →
        </Label>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Save movie seats with a gap between friends, and count the ways yourself. Popcorn's on me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-squeeze': SqueezeScene,
  'sol1-spare': SpareScene,
  'sol1-order': OrderScene,
  'sol2-gaps': GapsScene,
  'sol2-seat': SeatScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chair row, four friends spaced out, a crossed-out touching pair, "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const t = 70, g = 9;
  const fr = [0, 2, 5, 7];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Elbow', 'Room', <span key="o" style={{ color: RED }}>Only</span>]}>
      <div style={{ position: 'relative', width: 660, height: 580 }}>
        <div style={{ position: 'absolute', left: 0, top: 70, width: 8 * t + 7 * g, height: t + 20 }}>
          {range(8).map((i) => (
            <div key={i} style={{ position: 'absolute', left: i * (t + g), top: 20, width: t, height: t, boxSizing: 'border-box', borderRadius: 14, background: TILE_BG, border: `5px solid ${TILE_BD}` }} />
          ))}
          {fr.map((c, k) => (
            <Token key={k} x={c * (t + g) + t / 2} y={20 + t / 2} d={t * 0.9} color={FRIEND[k]} />
          ))}
        </div>
        <div style={{ position: 'absolute', left: 30, top: 300, transform: 'scale(1)' }}>
          <Touch d={150} />
        </div>
        <div style={{ position: 'absolute', left: 400, top: 270, width: 200, height: 200, borderRadius: '50%', background: AMB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, boxShadow: '0 8px 20px rgba(30,40,80,0.25)' }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
