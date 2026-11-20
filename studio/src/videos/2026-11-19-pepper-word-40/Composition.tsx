import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-pepper-word-40';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const OK = C.green;
const MUTED = C.muted;
const INK = C.ink;
const CHOICES = ['PPERPE', 'PPPEER', 'PPPERE', 'PPPREE', 'PPREEP'];

// letter colours: PEPPER (E violet, P green, R amber) and BANANA (A blue, B pink, N dark)
const LC: Record<string, string> = { E: C.violet, P: C.primary, R: C.amber, A: C.blue, B: '#e0579b', N: '#475569' };

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = Math.max(0, t.indexOf(phrase.toLowerCase()));
  const segs = SG[`${s.id}:${i}`] ?? [[0, s.lines[i].frames]];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + ((SG[`${s.id}:${i}`] ?? [[0, 0]])[k] ?? [0, 0])[0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`] ?? [[0, s.lines[i].frames]];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- small pieces ----------
const WinD: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 64, color = INK, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, 14);
  const p = e * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  const left = w && align === 'center' ? x - w / 2 : x;
  return (
    <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - e) * 24}px)` }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; solid?: boolean; cx?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, end, solid = false, cx = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 800, top: y, width: 1600, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const XMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 16 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`} stroke={RED} strokeWidth={s * 0.35} strokeLinecap="round">
        <line x1={-s} y1={-s} x2={s} y2={s} />
        <line x1={s} y1={-s} x2={-s} y2={s} />
      </g>
    </svg>
  );
};

const TickMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 30 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <svg width={s * 2 + 20} height={s * 2 + 20} style={{ position: 'absolute', left: x - s - 10, top: y - s - 10, transform: `scale(${p})` }}>
      <g transform={`translate(${s + 10} ${s + 10})`}>
        <circle r={s} fill={OK} />
        <path d={`M ${-s * 0.5} ${s * 0.05} L ${-s * 0.1} ${s * 0.45} L ${s * 0.55} ${-s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- letter tiles ----------
const tileFont = (size: number) => Math.round(size * 0.62);
const Tile: React.FC<{ ch: string; size: number; dim?: boolean }> = ({ ch, size, dim }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: Math.round(size * 0.16), background: LC[ch] ?? INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: tileFont(size), fontWeight: 900, opacity: dim ? 0.35 : 1, boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>
    {ch}
  </div>
);

/** A word as a row of letter tiles (inline). */
const Word: React.FC<{ w: string; size?: number; gap?: number; dim?: boolean }> = ({ w, size = 56, gap, dim }) => (
  <div style={{ display: 'flex', gap: gap ?? Math.max(4, Math.round(size * 0.09)), alignItems: 'center' }}>
    {w.split('').map((ch, i) => <Tile key={i} ch={ch} size={size} dim={dim} />)}
  </div>
);

/** Letters coloured inline in running text. */
const CW: React.FC<{ w: string }> = ({ w }) => (
  <span style={{ letterSpacing: 3, fontWeight: 900 }}>
    {w.split('').map((ch, i) => <span key={i} style={{ color: LC[ch] ?? INK }}>{ch}</span>)}
  </span>
);

/** One tile at an absolute position, fading in at `start` (and out at `end`), optional pop/glow. */
const TileAt: React.FC<{ ch: string; x: number; y: number; size?: number; start?: number; end?: number; glow?: boolean; dim?: boolean }> = ({ ch, x, y, size = 96, start = -99, end, glow, dim }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 14, opacity: p, filter: glow ? `drop-shadow(0 0 16px ${OK})` : undefined }}>
      <Tile ch={ch} size={size} dim={dim} />
    </div>
  );
};

const Slot: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number }> = ({ x, y, size = 96, start = -99, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: Math.round(size * 0.16), border: `5px dashed ${C.line}`, background: 'rgba(255,255,255,0.7)', opacity: p }} />;
};

/** A tile that jumps from slot to slot (no tween): one dwell per slot between `start` and `end`. */
const Hop: React.FC<{ ch: string; x0: number; y: number; slots: number[]; start: number; end: number; size?: number; keepUntil?: number }> = ({ ch, x0, y, slots, start, end, size = 96, keepUntil }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = slots.length;
  const k = Math.min(n - 1, Math.floor(((f - start) / (end - start)) * n));
  const o = f < end ? 1 : keepUntil !== undefined ? fadeTo(f, keepUntil, 0, 8) : fadeTo(f, end + 6, 0, 8);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + slots[k] * PITCH, top: y, opacity: o }}>
      <Tile ch={ch} size={size} />
    </div>
  );
};

const PITCH = 112;
const TY = 560; // tile row y in the left working panel

/** Prefix tiles + "…" at the start of the working row. Returns the x where the slots start. */
const Prefix: React.FC<{ w: string; start: number; end?: number; y?: number }> = ({ w, start, end, y = TY }) => (
  <>
    {w.split('').map((ch, i) => <TileAt key={i} ch={ch} x={120 + i * PITCH} y={y} start={start + i * 3} end={end} />)}
    <TextRow x={120 + w.length * PITCH - 6} y={y + 6} start={start + 6} end={end} size={64} color={MUTED}>…</TextRow>
  </>
);
const slotsX = (k: number) => 120 + k * PITCH + 50;

// ---------- the place ruler ----------
const X0 = 200;
const RY = 205; // ruler bar top
const RH = 50;
const CELL = 25;
const xL = (place: number) => X0 + (place - 1) * CELL; // left edge of a cell
const xC = (place: number) => X0 + (place - 0.5) * CELL;

type Blk = { pre: string; a: number; b: number; col: string; from: number; grow?: [number, number]; rtl?: boolean; range?: number; lvl?: number; noLabel?: boolean };
const BC: Record<string, string> = { E: C.violet, PE: C.blue, PPE: '#14b8a6', PPP: C.amber, PPR: '#e0579b', PR: '#0ea5e9', R: '#64748b' };

const Ruler: React.FC<{ blocks: Blk[]; barN?: number; barGrow?: [number, number]; dots?: boolean; end60?: number; marker?: number; glow40?: number; start?: number }> = ({ blocks, barN = 46, barGrow, dots = true, end60, marker, glow40, start = -30 }) => {
  const f = useCurrentFrame();
  const n = barGrow ? barN + (60 - barN) * ease(f, barGrow[0], barGrow[1] - barGrow[0]) : barN;
  const bp = ease(f, start, 14);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: bp }}>
      <div style={{ position: 'absolute', left: X0, top: RY, width: n * CELL, height: RH, borderRadius: 12, background: '#e9ecf4' }} />
      {dots && !barGrow && <div style={{ position: 'absolute', left: X0 + n * CELL + 12, top: RY - 8, fontSize: 64, fontWeight: 900, color: MUTED }}>…</div>}
      {end60 !== undefined && (
        <div style={{ position: 'absolute', left: xC(60) - 60, top: RY - 62, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: INK, opacity: ease(f, end60, 12) }}>60</div>
      )}
      {blocks.map((b, bi) => {
        const g = b.grow ? ease(f, b.grow[0], b.grow[1] - b.grow[0]) : 1;
        const o = ease(f, b.from, 8);
        if (o <= 0.01) return null;
        const full = (b.b - b.a + 1) * CELL;
        const w = Math.max(6, full * g);
        const left = b.rtl ? xL(b.b + 1) - w : xL(b.a);
        const lvl = b.lvl ?? 0;
        const cx = (xL(b.a) + xL(b.b + 1)) / 2;
        const ly = RY + RH + 14 + lvl * 112;
        const lo = ease(f, b.from + 4, 10);
        const ro = b.range !== undefined ? ease(f, b.range, 10) : 0;
        return (
          <div key={bi}>
            <div style={{ position: 'absolute', left, top: RY, width: w, height: RH, borderRadius: 10, background: b.col, backgroundImage: `repeating-linear-gradient(${b.rtl ? 270 : 90}deg, transparent 0 ${CELL - 2}px, rgba(255,255,255,0.75) ${CELL - 2}px ${CELL}px)`, opacity: o }} />
            {!b.noLabel && (
              <>
                {lvl > 0 && <div style={{ position: 'absolute', left: cx - 1.5, top: RY + RH, width: 3, height: 14 + lvl * 112 - 4, background: b.col, opacity: lo * 0.6 }} />}
                <div style={{ position: 'absolute', left: cx - 100, top: ly, width: 200, textAlign: 'center', opacity: lo, whiteSpace: 'nowrap', lineHeight: 1.05 }}>
                  <div style={{ fontSize: 46, fontWeight: 900, color: b.col }}>{b.pre}…</div>
                  {b.range !== undefined && <div style={{ fontSize: 44, fontWeight: 800, color: INK, opacity: ro }}>{b.a}–{b.b}</div>}
                </div>
              </>
            )}
          </div>
        );
      })}
      {marker !== undefined && (
        <div style={{ position: 'absolute', left: xC(40) - 50, top: RY - 70, width: 100, textAlign: 'center', opacity: ease(f, marker, 12) }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: INK, lineHeight: 1 }}>40</div>
          <div style={{ width: 0, height: 0, margin: '2px auto 0', borderLeft: '13px solid transparent', borderRight: '13px solid transparent', borderTop: `20px solid ${INK}` }} />
        </div>
      )}
      {glow40 !== undefined && ease(f, glow40, 10) > 0 && (
        <div style={{ position: 'absolute', left: xL(40) - 3, top: RY - 5, width: CELL + 6, height: RH + 10, borderRadius: 8, border: `6px solid ${OK}`, boxShadow: `0 0 26px ${OK}`, opacity: ease(f, glow40, 10) }} />
      )}
    </div>
  );
};

// ---------- prompt card + choices ----------
const PROMPT_PRE = 'All arrangements of the letters in PEPPER are listed in alphabetical order, starting with ';
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start: number; markWord?: number; markPos?: number }> = ({ x, y, w, size = 54, start, markWord, markPos }) => {
  const f = useCurrentFrame();
  const mk = (on: number | undefined) => (on === undefined ? 0 : ease(f, on, 16));
  const hl = (p: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 700, lineHeight: 1.32, color: INK, ...fadeUp(f, start, 12) }}>
      {PROMPT_PRE}
      <span style={hl(mk(markWord))}><CW w="EEPPPR" /></span>
      . Which word is in <span style={hl(mk(markPos))}>position 40</span>?
    </div>
  );
};

const ChoiceCell: React.FC<{ i: number; x: number; y: number; start: number; size?: number; lit?: number; red?: number }> = ({ i, x, y, start, size = 56, lit, red }) => {
  const f = useCurrentFrame();
  const l = lit !== undefined ? ease(f, lit, 10) : 0;
  const r = red !== undefined ? ease(f, red, 10) : 0;
  const col = l > 0.5 ? OK : r > 0.5 ? RED : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, background: l > 0.5 ? 'rgba(33,196,93,0.12)' : C.card, border: `5px solid ${col}`, borderRadius: 22, padding: '10px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start, 10) }}>
      <span style={{ color: MUTED, fontSize: 44, fontWeight: 800, width: 36 }}>{'ABCDE'[i]}</span>
      <Word w={CHOICES[i]} size={size} />
      {l > 0.5 && <TickMark x={size * 0 + 0} y={0} start={lit ?? 0} s={0} />}
    </div>
  );
};

/** Choices in a grid: 3 + 2. */
const ChoiceGrid: React.FC<{ y: number; start: (i: number) => number; lit?: number; x0?: number; cols?: number; dx?: number; dy?: number; size?: number }> = ({ y, start, lit, x0 = 150, cols = 3, dx = 540, dy = 118, size = 56 }) => (
  <>
    {range(5).map((i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const rowCount = row === 0 ? cols : 5 - cols;
      const off = row === 0 ? 0 : ((cols - rowCount) * dx) / 2;
      return <ChoiceCell key={i} i={i} x={x0 + off + col * dx} y={y + row * dy} start={start(i)} size={size} lit={i === 2 ? lit : undefined} />;
    })}
  </>
);

// ---------- scenes ----------
const CY = 500; // choice grid top (intro / question)

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 150, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {'PEPPER'.split('').map((ch, i) => <div key={i} style={{ ...fadeUp(f, 2 + i * 3, 12) }}><Tile ch={ch} size={150} /></div>)}
        </div>
      </div>
      <Chip x={960} y={340} start={wf(scene, 0, 'make your pick')} color={C.violet} solid cx size={54}>word 40 = ?</Chip>
      <ChoiceGrid y={CY + 20} start={(i) => 10 + i * 4} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={120} y={120} w={1680} start={-30} markWord={wf(scene, 1, 'the list starts')} markPos={wf(scene, 1, 'which word')} />
    <ChoiceGrid y={CY + 20} start={() => -30} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const letters: [string, number][] = [['P', 3], ['E', 2], ['R', 1]];
  return (
    <>
      <QCard x={120} y={120} w={1680} start={-30} markWord={-30} markPos={at(scene, 1, 0.85)} />
      <ChoiceGrid y={CY + 20} start={() => -30} />
      <WinD from={wf(scene, 1, 'pepper has')}>
        {/* covers choices while letter counts are explained */}
        <div style={{ position: 'absolute', left: 0, top: 440, width: 1920, height: 420, background: C.bg }} />
        {letters.map(([ch, n], i) => (
          <div key={ch} style={{ position: 'absolute', left: 300 + i * 480, top: 480, display: 'flex', alignItems: 'center', gap: 24, ...fadeUp(f, wf(scene, 1, ['three p', 'two e', 'one r'][i]) - 4, 12) }}>
            <Tile ch={ch} size={120} />
            <span style={{ fontSize: 84, fontWeight: 900 }}>× {n}</span>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 680, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, ...fadeUp(f, wf(scene, 1, 'in the alphabet'), 14) }}>
          <Tile ch="E" size={110} />
          <span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="P" size={110} />
          <span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="R" size={110} />
        </div>
      </WinD>
      <Chip x={960} y={415} start={at(scene, 1, 0.85)} color={C.primary} solid cx size={56}>find word 40 · count groups</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={120} w={1180} size={42} start={-30} />
    {range(5).map((i) => <ChoiceCell key={i} i={i} x={80 + (i % 2) * 600} y={430 + Math.floor(i / 2) * 118} start={-30} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ----- solution 1 -----
const Sol1First: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const x0 = slotsX(1);
  const eHop = [wf(scene, 2, 'the e has'), wf(scene, 2, 'then the r')] as const;
  const rHop = [wf(scene, 2, 'then the r'), s(2, 0.97)] as const;
  const dropP = wf(scene, 3, 'the three');
  const blkE: Blk = { pre: 'E', a: 1, b: 20, col: BC.E, from: wf(scene, 4, 'so the e'), grow: [wf(scene, 4, 'so the e'), wf(scene, 4, 'so the e') + 24], range: wf(scene, 4, 'places one') };
  return (
    <>
      <Ruler blocks={[blkE]} marker={wf(scene, 4, 'word forty')} />
      {/* L1: first E + the five leftover letters sit on the slots */}
      <WinD from={s(1, 0)} to={s(2, 0.02)}>
        <TileAt ch="E" x={120} y={TY} start={wf(scene, 1, 'first come')} />
        {['P', 'P', 'P', 'E', 'R'].map((ch, i) => <TileAt key={i} ch={ch} x={x0 + i * PITCH} y={TY} start={wf(scene, 1, 'the other five') + i * 5} />)}
      </WinD>
      {/* L2-L4: the E sits in front, five slots, then hops */}
      <WinD from={s(2, 0)}>
        <TileAt ch="E" x={120} y={TY} start={-99} />
        {range(5).map((i) => <Slot key={i} x={x0 + i * PITCH} y={TY} />)}
        <Hop ch="E" x0={x0} y={TY} slots={[0, 1, 2, 3, 4]} start={eHop[0]} end={eHop[1] - 4} keepUntil={eHop[1]} />
        <TileAt ch="E" x={x0} y={TY} start={eHop[1] - 2} />
        <Hop ch="R" x0={x0} y={TY} slots={[1, 2, 3, 4]} start={rHop[0]} end={rHop[1]} keepUntil={dropP} />
        {['P', 'P', 'P'].map((ch, i) => <TileAt key={i} ch={ch} x={x0 + (i + 1) * PITCH} y={TY} start={dropP + i * 6} />)}
        <TileAt ch="R" x={x0 + 4 * PITCH} y={TY} start={dropP - 2} />
        <TextRow x={x0 + 5 * PITCH + 10} y={TY - 90} start={eHop[1]} end={rHop[0] + 10} size={70} color={C.violet}>× 5</TextRow>
        <TextRow x={x0 + 5 * PITCH + 10} y={TY - 90} start={rHop[1] - 6} size={70} color={C.amber}>× 4</TextRow>
      </WinD>
      <TextRow x={1020} y={430} start={wf(scene, 3, 'five times four')} size={72}>5 × 4 = 20</TextRow>
      <Chip x={960} y={700} start={wf(scene, 4, 'every choice')} color={C.primary} solid cx size={50}>
        <span>every choice starts with</span>
        <Tile ch="P" size={58} />
      </Chip>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const x0 = slotsX(2);
  const blkE: Blk = { pre: 'E', a: 1, b: 20, col: BC.E, from: -30, range: -30 };
  const blkPE: Blk = { pre: 'PE', a: 21, b: 32, col: BC.PE, from: wf(scene, 0, 'words starting'), grow: [s(2, 0.5), s(2, 0.5) + 22], range: s(2, 0.62) };
  const eHop = [wf(scene, 1, 'the e has'), wf(scene, 1, 'then the r')] as const;
  const rHop = [wf(scene, 1, 'then the r'), s(1, 0.97)] as const;
  return (
    <>
      <Ruler blocks={[blkE, { ...blkPE, grow: [s(2, 0.5), s(2, 0.5) + 22] }]} marker={-30} />
      <WinD from={s(0, 0.1)}>
        <Prefix w="PE" start={wf(scene, 0, 'words starting')} />
        {/* L1: leftover letters on the slots, then they hop */}
        <WinD from={wf(scene, 1, 'the letters left')} to={eHop[0] - 2}>
          {['P', 'P', 'E', 'R'].map((ch, i) => <TileAt key={i} ch={ch} x={x0 + i * PITCH} y={TY} start={wf(scene, 1, 'the letters left') + i * 5} />)}
        </WinD>
        <WinD from={eHop[0] - 4}>
          {range(4).map((i) => <Slot key={i} x={x0 + i * PITCH} y={TY} />)}
          <Hop ch="E" x0={x0} y={TY} slots={[0, 1, 2, 3]} start={eHop[0]} end={eHop[1] - 4} keepUntil={eHop[1]} />
          <TileAt ch="E" x={x0} y={TY} start={eHop[1] - 2} />
          <Hop ch="R" x0={x0} y={TY} slots={[1, 2, 3]} start={rHop[0]} end={rHop[1]} keepUntil={s(2, 0.2)} />
          <TileAt ch="R" x={x0 + 3 * PITCH} y={TY} start={s(2, 0.15)} />
          {['P', 'P'].map((ch, i) => <TileAt key={i} ch={ch} x={x0 + (i + 1) * PITCH} y={TY} start={s(2, 0.12) + i * 5} />)}
          <TextRow x={x0 + 4 * PITCH + 10} y={TY - 90} start={eHop[1]} end={rHop[0] + 10} size={70} color={C.violet}>× 4</TextRow>
          <TextRow x={x0 + 4 * PITCH + 10} y={TY - 90} start={rHop[1] - 6} size={70} color={C.amber}>× 3</TextRow>
        </WinD>
      </WinD>
      <TextRow x={1060} y={430} start={wf(scene, 2, 'four times three')} size={72}>4 × 3 = 12</TextRow>
    </>
  );
};

const Sol1Third: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const x0 = slotsX(3);
  const reveal = segStart(scene, 5, 1, 0);
  const end5 = lineEnd(scene, 5);
  const rH = [wf(scene, 4, 'the r can go'), wf(scene, 4, "so that's")] as const;
  const blocks: Blk[] = [
    { pre: 'E', a: 1, b: 20, col: BC.E, from: -30, range: -30 },
    { pre: 'PE', a: 21, b: 32, col: BC.PE, from: -30, range: -30 },
    { pre: 'PPE', a: 33, b: 38, col: BC.PPE, from: wf(scene, 0, 'words starting'), grow: [s(2, 0.45), s(2, 0.45) + 20], range: wf(scene, 2, 'so the p p e') },
    { pre: 'PPP', a: 39, b: 41, col: BC.PPP, from: wf(scene, 3, 'next come'), grow: [rH[1], rH[1] + 16], lvl: 1 },
  ];
  return (
    <>
      <Ruler blocks={blocks} marker={-30} glow40={reveal} />
      {/* L0-L2: PPE */}
      <WinD from={s(0, 0.02)} to={s(3, 0.02)}>
        <Prefix w="PPE" start={wf(scene, 0, 'words starting')} />
        {['P', 'E', 'R'].map((ch, i) => <TileAt key={i} ch={ch} x={slotsX(3) + i * PITCH} y={TY} start={wf(scene, 0, 'have p') + i * 6} />)}
      </WinD>
      <TextRow x={1040} y={430} start={wf(scene, 1, 'three choices')} end={s(3, 0.02)} size={72}>3 × 2 × 1 = 6</TextRow>
      <TextRow x={1040} y={525} start={wf(scene, 2, 'twenty plus')} end={s(3, 0.02)} size={72}>20 + 12 + 6 = 38</TextRow>
      {/* L3-L5: PPP */}
      <WinD from={s(3, 0.02)}>
        <Prefix w="PPP" start={s(3, 0.05)} />
        {['E', 'E', 'R'].map((ch, i) => <TileAt key={i} ch={ch} x={x0 + i * PITCH} y={TY} start={wf(scene, 3, 'the letters left') + i * 6} end={rH[0] - 2} />)}
        {range(3).map((i) => <Slot key={i} x={x0 + i * PITCH} y={TY} start={rH[0] - 6} />)}
        <Hop ch="R" x0={x0} y={TY} slots={[2, 1, 0]} start={rH[0]} end={rH[1] - 4} keepUntil={rH[1] + 30} />
        <TextRow x={x0 + 3 * PITCH + 10} y={TY - 90} start={rH[1]} size={70} color={C.amber}>× 3</TextRow>
        <div style={{ position: 'absolute', left: 1040, top: 300, opacity: 0 }} />
      </WinD>
      <WinD from={wf(scene, 4, 'word thirty-nine')}>
        <TextRow x={1090} y={490} start={wf(scene, 4, 'word thirty-nine')} size={64} color={MUTED}>39</TextRow>
        <div style={{ position: 'absolute', left: 1190, top: 494, opacity: ease(useCurrentFrame(), wf(scene, 4, 'word thirty-nine'), 12) }}><Word w="PPPEER" size={62} /></div>
      </WinD>
      <WinD from={reveal}>
        <div style={{ position: 'absolute', left: 1020, top: 580, width: 790, height: 120, borderRadius: 26, background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, boxShadow: `0 0 28px rgba(33,196,93,0.45)`, opacity: ease(useCurrentFrame(), reveal, 10) }} />
        <TextRow x={1060} y={606} start={reveal} size={68} color={C.green}>40</TextRow>
        <div style={{ position: 'absolute', left: 1190, top: 608, opacity: ease(useCurrentFrame(), reveal, 12) }}><Word w="PPPERE" size={64} /></div>
        <TickMark x={1760} y={640} start={end5 - 8} s={30} />
        <Chip x={1020} y={725} start={wf(scene, 5, "that's choice")} color={C.green} solid size={54}>choice C</Chip>
      </WinD>
      <Chime at={end5} />
    </>
  );
};

// ----- solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const l3 = wf(scene, 3, 'six times');
  const rowY = [490, 556, 622, 688, 754];
  const e9 = segStart(scene, 9, 1, 0);
  const end9 = lineEnd(scene, 9);
  const blocks: Blk[] = [
    { pre: 'R', a: 51, b: 60, col: BC.R, from: wf(scene, 4, 'words starting'), rtl: true, grow: [wf(scene, 4, 'so they fill') - 30, wf(scene, 4, 'so they fill') + 10], range: wf(scene, 4, 'so they fill') },
    { pre: 'PR', a: 45, b: 50, col: BC.PR, from: wf(scene, 5, 'just before'), rtl: true, grow: [wf(scene, 5, 'just before'), wf(scene, 5, 'just before') + 30], range: wf(scene, 6, 'so the p r'), lvl: 1 },
    { pre: 'PPR', a: 42, b: 44, col: BC.PPR, from: wf(scene, 7, 'before them'), rtl: true, grow: [wf(scene, 7, 'before them'), wf(scene, 7, 'before them') + 22], range: wf(scene, 7, 'places forty-two') },
    { pre: 'PPP', a: 39, b: 41, col: BC.PPP, from: wf(scene, 8, 'so the p p p'), rtl: true, grow: [wf(scene, 8, 'so the p p p'), wf(scene, 8, 'so the p p p') + 22], lvl: 1 },
  ];
  return (
    <>
      <Ruler blocks={blocks} marker={-30} barGrow={[l3 + 6, l3 + 36]} end60={l3 + 30} glow40={e9} />
      {/* L0 */}
      <WinD from={s(0, 0.1)} to={s(1, 0.0)}>
        <Chip x={960} y={470} start={wf(scene, 0, 'count backward')} color={C.primary} solid cx size={58}>
          <span>←</span>
          <span>count from the end</span>
        </Chip>
      </WinD>
      {/* L1: R hops over six spots, then two Es over five */}
      <WinD from={wf(scene, 1, 'the r has')} to={s(2, 0.0)}>
        {range(6).map((i) => <Slot key={i} x={140 + i * PITCH} y={TY - 20} start={wf(scene, 1, 'the r has') - 4} end={wf(scene, 1, 'the two e') - 2} />)}
        <Hop ch="R" x0={140} y={TY - 20} slots={[0, 1, 2, 3, 4, 5]} start={wf(scene, 1, 'the r has')} end={wf(scene, 1, 'the two e') - 8} keepUntil={wf(scene, 1, 'the two e') - 2} />
        <TextRow x={140 + 6 * PITCH + 20} y={TY - 100} start={wf(scene, 1, 'the two e') - 24} end={wf(scene, 1, 'the two e') - 2} size={72} color={C.amber}>× 6</TextRow>
        <TileAt ch="R" x={140} y={TY - 20} start={wf(scene, 1, 'the two e') + 2} />
        {range(5).map((i) => <Slot key={i} x={140 + (i + 1) * PITCH} y={TY - 20} start={wf(scene, 1, 'the two e') + 2} />)}
        <TileAt ch="E" x={140 + 2 * PITCH} y={TY - 20} start={wf(scene, 1, 'two of the five')} />
        <TileAt ch="E" x={140 + 4 * PITCH} y={TY - 20} start={wf(scene, 1, 'two of the five') + 10} />
        <TextRow x={140 + 6 * PITCH + 20} y={TY - 100} start={wf(scene, 1, 'the five spots')} size={64} color={C.violet}>5 spots</TextRow>
      </WinD>
      {/* rows (left) */}
      <TextRow x={120} y={rowY[0]} start={wf(scene, 2, 'five times')} size={58}>5 × 4 = 20</TextRow>
      <TextRow x={120} y={rowY[1]} start={wf(scene, 2, 'so halve')} size={58}>20 ÷ 2 = 10</TextRow>
      <TextRow x={120} y={rowY[2]} start={l3} size={58}>6 × 10 = 60</TextRow>
      <TextRow x={120} y={rowY[3]} start={wf(scene, 5, 'four times three')} size={58}>4 × 3 ÷ 2 = 6</TextRow>
      <TextRow x={120} y={rowY[4]} start={wf(scene, 6, 'fifty minus')} size={58}>50 − 6 = 44</TextRow>
      {/* L2 swap note (right) */}
      <WinD from={wf(scene, 2, 'swapping')} to={s(3, 0.0)}>
        <div style={{ position: 'absolute', left: 900, top: 495, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Word w="EE" size={92} />
          <span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>=</span>
          <Word w="EE" size={92} />
        </div>
        <TextRow x={900} y={625} start={wf(scene, 2, 'swapping') + 10} size={56} color={C.violet}>swap them: same word</TextRow>
      </WinD>
      {/* L4: R words, the five spots again */}
      <WinD from={wf(scene, 4, 'their two')} to={s(5, 0.0)}>
        <div style={{ position: 'absolute', left: 900, top: 495, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Tile ch="R" size={92} />
          {range(5).map((i) => <div key={i} style={{ width: 92, height: 92, boxSizing: 'border-box', borderRadius: 15, border: `5px dashed ${C.line}`, background: i === 1 || i === 3 ? C.violet : 'rgba(255,255,255,0.7)', color: '#fff', fontSize: 57, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i === 1 || i === 3 ? 'E' : ''}</div>)}
        </div>
        <TextRow x={900} y={625} start={wf(scene, 4, 'ten again')} size={64} color={C.violet}>10 words</TextRow>
      </WinD>
      {/* L5-L6: P R words */}
      <WinD from={wf(scene, 5, 'just before')} to={s(7, 0.0)}>
        <div style={{ position: 'absolute', left: 900, top: 495, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Word w="PR" size={92} />
          <span style={{ fontSize: 70, fontWeight: 900, color: MUTED, margin: '0 6px' }}>…</span>
          <Word w="PPEE" size={92} />
        </div>
      </WinD>
      {/* L7: P P R words */}
      <WinD from={wf(scene, 7, 'before them')} to={s(8, 0.0)}>
        <div style={{ position: 'absolute', left: 900, top: 495, display: 'flex', alignItems: 'center', gap: 14 }}>
          <Word w="PPR" size={92} />
          <span style={{ fontSize: 70, fontWeight: 900, color: MUTED, margin: '0 6px' }}>…</span>
          <Word w="PEE" size={92} />
        </div>
        <TextRow x={900} y={625} start={wf(scene, 7, 'the p has')} size={64} color={BC.PPR}>3 words</TextRow>
      </WinD>
      {/* L8-L9 */}
      <WinD from={wf(scene, 8, 'with p')}>
        <TextRow x={1010} y={500} start={wf(scene, 8, 'with p')} end={e9} size={64} color={MUTED}>41</TextRow>
        <div style={{ position: 'absolute', left: 1110, top: 504, opacity: ease(f, wf(scene, 8, 'with p'), 12) * fadeTo(f, e9, 0.5, 10) }}><Word w="PPPREE" size={62} /></div>
      </WinD>
      <WinD from={e9}>
        <TextRow x={1010} y={615} start={e9} size={68} color={C.green}>↶ 40</TextRow>
        <div style={{ position: 'absolute', left: 1180, top: 619, opacity: ease(f, e9, 12) }}><Word w="PPPERE" size={64} /></div>
        <div style={{ position: 'absolute', left: 1000, top: 595, width: 780, height: 110, borderRadius: 26, background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, opacity: ease(f, e9, 10), zIndex: -1 }} />
        <TickMark x={1790} y={650} start={end9 - 8} s={28} />
      </WinD>
      <Chime at={end9} />
    </>
  );
};

// ----- traps -----
const FLAG_CX = 1100;
const Flag: React.FC<{ i: number; place: number; start: number; end?: number; pStart: number }> = ({ i, place, start, end, pStart }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (o < 0.01) return null;
  const x = xC(place);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: FLAG_CX - 280, top: 28, width: 560, height: 82, boxSizing: 'border-box', borderRadius: 20, background: C.card, border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, boxShadow: '0 6px 18px rgba(239,67,67,0.15)' }}>
        <span style={{ color: MUTED, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
        <Word w={CHOICES[i]} size={52} />
        <span style={{ color: RED, fontSize: 54, fontWeight: 900, opacity: ease(f, pStart, 8), minWidth: 64 }}>{place}</span>
      </div>
      <div style={{ position: 'absolute', left: x - 2, top: 110, width: 4, height: RY - 110, background: RED }} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const blocks: Blk[] = [
    { pre: 'E', a: 1, b: 20, col: BC.E, from: -30 },
    { pre: 'PE', a: 21, b: 32, col: BC.PE, from: -30 },
    { pre: 'PPE', a: 33, b: 38, col: BC.PPE, from: -30 },
    { pre: 'PPP', a: 39, b: 41, col: BC.PPP, from: -30, lvl: 1 },
    { pre: 'PPR', a: 42, b: 44, col: BC.PPR, from: -30 },
    { pre: 'PR', a: 45, b: 50, col: BC.PR, from: -30, lvl: 1 },
    { pre: 'R', a: 51, b: 60, col: BC.R, from: -30 },
  ];
  const f = useCurrentFrame();
  return (
    <>
      <Ruler blocks={blocks} barN={60} end60={-30} dots={false} />
      {/* target marker only while L0 talks about forty */}
      <div style={{ position: 'absolute', left: xC(40) - 50, top: RY - 62, width: 100, textAlign: 'center', opacity: ease(f, wf(scene, 0, 'close to forty'), 10) * fadeTo(f, s(1, 0.0), 0, 8) }}>
        <div style={{ fontSize: 46, fontWeight: 900, lineHeight: 1 }}>40</div>
      </div>
      <Flag i={0} place={38} start={s(0, 0.02)} end={s(1, 0.0)} pStart={wf(scene, 0, 'thirty-eight')} />
      <Flag i={1} place={39} start={s(1, 0.02)} end={s(2, 0.0)} pStart={wf(scene, 1, 'thirty-nine')} />
      <Flag i={3} place={41} start={s(2, 0.02)} end={s(3, 0.0)} pStart={wf(scene, 2, 'forty-one')} />
      <Flag i={4} place={42} start={s(3, 0.02)} pStart={wf(scene, 3, 'forty-two')} />
      <XMark x={xC(38)} y={RY + RH / 2} start={wf(scene, 0, 'but it')} />
      <XMark x={xC(39)} y={RY + RH / 2} start={wf(scene, 1, 'instead of')} />
      <XMark x={xC(41)} y={RY + RH / 2} start={wf(scene, 2, 'you')} />
      <XMark x={xC(42)} y={RY + RH / 2} start={wf(scene, 3, "it's word")} />
      {/* L2: counting from zero */}
      <WinD from={wf(scene, 2, 'counted')} to={s(3, 0.0)}>
        <div style={{ position: 'absolute', left: 120, top: 560, display: 'flex', alignItems: 'center', gap: 18, border: `5px solid ${RED}`, borderRadius: 22, padding: '8px 24px', background: C.card }}>
          <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>0</span>
          <Word w="EEPPPR" size={54} />
          <span style={{ fontSize: 56, fontWeight: 900, color: MUTED }}>…</span>
          <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>40</span>
          <Word w="PPPREE" size={54} />
        </div>
        <div style={{ position: 'absolute', left: 120, top: 690, display: 'flex', alignItems: 'center', gap: 18, border: `5px solid ${C.line}`, borderRadius: 22, padding: '8px 24px', background: C.card, opacity: ease(f, wf(scene, 2, 'counted') + 20, 12) }}>
          <span style={{ fontSize: 56, fontWeight: 900 }}>1</span>
          <Word w="EEPPPR" size={54} />
          <span style={{ fontSize: 56, fontWeight: 900, color: MUTED }}>…</span>
          <span style={{ fontSize: 56, fontWeight: 900 }}>41</span>
          <Word w="PPPREE" size={54} />
        </div>
      </WinD>
      {/* L3: P comes before R */}
      <WinD from={wf(scene, 3, 'since p')}>
        <div style={{ position: 'absolute', left: 0, top: 560, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36 }}>
          <Tile ch="P" size={110} />
          <span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="R" size={110} />
        </div>
      </WinD>
    </>
  );
};

// ----- variant -----
const BANANA_Q = 'All arrangements of the letters in BANANA are listed in alphabetical order. Which word is in position 25?';
const VCard: React.FC<{ x: number; y: number; w: number; size?: number; mark?: number }> = ({ x, y, w, size = 54, mark }) => {
  const f = useCurrentFrame();
  const p = mark === undefined ? 0 : ease(f, mark, 16);
  const [a, b] = BANANA_Q.split('position 25');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 38px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: size, fontWeight: 700, lineHeight: 1.32, color: INK, ...fadeUp(f, -30, 12) }}>
      {a}
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>position 25</span>
      {b}
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 130, width: 1920, display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {'BANANA'.split('').map((ch, i) => <div key={i} style={fadeUp(f, 2 + i * 3, 12)}><Tile ch={ch} size={140} /></div>)}
        </div>
      </div>
      <VCard x={260} y={340} w={1400} mark={wf(scene, 1, 'which word')} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 120, top: 150, display: 'flex', gap: 14 }}>
      {'BANANA'.split('').map((ch, i) => <Tile key={i} ch={ch} size={110} />)}
    </div>
    <VCard x={120} y={330} w={1000} size={46} mark={-30} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const reveal = segStart(scene, 5, 1, 0);
  const end5 = lineEnd(scene, 5);
  const blocks: Blk[] = [
    { pre: 'AA', a: 1, b: 12, col: LC.A, from: wf(scene, 1, 'words starting'), grow: [wf(scene, 1, 'twelve'), wf(scene, 1, 'twelve') + 22], range: wf(scene, 1, 'places one') },
    { pre: 'AB', a: 13, b: 18, col: LC.B, from: wf(scene, 2, 'words starting'), grow: [wf(scene, 2, 'places thirteen') - 10, wf(scene, 2, 'places thirteen') + 10], range: wf(scene, 2, 'places thirteen') },
    { pre: 'ANA', a: 19, b: 24, col: LC.N, from: wf(scene, 4, 'so the a'), grow: [wf(scene, 4, 'so the a'), wf(scene, 4, 'so the a') + 22], range: wf(scene, 4, 'fill'), lvl: 1 },
    { pre: 'AN', a: 19, b: 19, col: '#334155', from: wf(scene, 3, 'words starting a n'), noLabel: true },
    { pre: 'ANB', a: 25, b: 25, col: '#7c3aed', from: wf(scene, 4, 'so the a, n, b'), lvl: 0, noLabel: false },
  ];
  const vx = (p: number) => xC(p);
  return (
    <>
      <Ruler blocks={blocks} barN={34} />
      {/* L0 */}
      <WinD from={wf(scene, 0, 'banana has')} to={s(1, 0.02)}>
        {[['A', 3], ['B', 1], ['N', 2]].map(([ch, n], i) => (
          <div key={String(ch)} style={{ position: 'absolute', left: 260 + i * 480, top: 470, display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, wf(scene, 0, ['three a', 'one b', 'two n'][i]) - 4, 12) }}>
            <Tile ch={String(ch)} size={110} />
            <span style={{ fontSize: 78, fontWeight: 900 }}>× {n}</span>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 650, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, ...fadeUp(f, wf(scene, 0, 'a comes first'), 14) }}>
          <Tile ch="A" size={104} /><span style={{ fontSize: 76, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="B" size={104} /><span style={{ fontSize: 76, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="N" size={104} />
        </div>
      </WinD>
      {/* L1-L2: AA and AB */}
      <WinD from={s(1, 0.02)} to={s(3, 0.02)}>
        <Prefix w={s(2, 0) > f ? 'AA' : 'AB'} start={s(1, 0.02)} />
        {(s(2, 0) > f ? ['A', 'B', 'N', 'N'] : ['A', 'A', 'N', 'N']).map((ch, i) => <TileAt key={ch + i + (s(2, 0) > f ? 0 : 1)} ch={ch} x={slotsX(2) + i * PITCH} y={TY} start={(s(2, 0) > f ? wf(scene, 1, 'a, b, n, n left') : wf(scene, 2, 'two a letters')) + i * 5} />)}
      </WinD>
      <TextRow x={1060} y={430} start={wf(scene, 1, 'the a has') + 20} end={s(3, 0.02)} size={72}>4 × 3 = 12</TextRow>
      <TextRow x={1060} y={525} start={wf(scene, 2, 'four times three')} end={s(3, 0.02)} size={72}>4 × 3 ÷ 2 = 6</TextRow>
      {/* L3-L4: ANA */}
      <WinD from={s(3, 0.02)} to={s(5, 0.0)}>
        <Prefix w={s(4, 0) > f ? 'ANA' : 'AN'} start={s(3, 0.02)} />
        {s(3, 0) <= f && s(4, 0) > f && ['A', 'B', 'N'].map((ch, i) => <TileAt key={ch} ch={ch} x={slotsX(3) + i * PITCH} y={TY} start={wf(scene, 3, 'have a, b') + i * 6} />)}
      </WinD>
      <TextRow x={1040} y={430} start={wf(scene, 3, 'three times')} end={s(5, 0)} size={72}>3 × 2 × 1 = 6</TextRow>
      <WinD from={wf(scene, 4, 'b comes before')} to={s(5, 0.0)}>
        <TextRow x={1040} y={525} start={wf(scene, 4, 'b comes before')} size={72}>B &lt; N</TextRow>
      </WinD>
      {/* L5 */}
      <WinD from={s(5, 0.02)}>
        <Prefix w="ANB" start={s(5, 0.02)} />
        {['A', 'A', 'N'].map((ch, i) => <TileAt key={i} ch={ch} x={slotsX(3) + i * PITCH} y={TY} start={wf(scene, 5, 'the letters left') + i * 6} />)}
      </WinD>
      <WinD from={reveal}>
        <div style={{ position: 'absolute', left: 1020, top: 400, width: 790, height: 120, borderRadius: 26, background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, boxShadow: `0 0 28px rgba(33,196,93,0.45)`, opacity: ease(f, reveal, 10) }} />
        <TextRow x={1060} y={426} start={reveal} size={68} color={C.green}>25</TextRow>
        <div style={{ position: 'absolute', left: 1170, top: 428, opacity: ease(f, reveal, 12) }}><Word w="ANBAAN" size={64} /></div>
        <TickMark x={1770} y={460} start={end5 - 8} s={28} />
      </WinD>
      <Chime at={end5} />
      <div style={{ display: 'none' }}>{vx(1)}</div>
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  // mini ruler: groups, one skipped (grey), the next opened one letter deeper
  const gx = (k: number) => 220 + k * 330;
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${C.primary}`, padding: '30px 46px', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...fadeUp(f, wf(scene, 0, 'the big idea'), 14) }}>
        count whole <span style={{ color: C.primary }}>groups</span>, not single words
      </div>
      <WinD from={wf(scene, 1, 'skip each')} to={s(2, 0.0)}>
        {range(4).map((k) => {
          const skipped = k < 2;
          const open = k === 2;
          const deeper = open && f > wf(scene, 1, 'then open');
          return (
            <div key={k} style={{ position: 'absolute', left: gx(k), top: 540, width: 300, height: 80, borderRadius: 16, background: skipped ? '#cfd4df' : open ? C.primary : '#e9ecf4', opacity: ease(f, wf(scene, 1, 'skip each') + k * 6, 10), display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 46, fontWeight: 900 }}>
              {skipped ? '✓ skip' : ''}
            </div>
          );
        })}
        {range(3).map((j) => (
          <div key={j} style={{ position: 'absolute', left: gx(2) + 4 + j * 98, top: 650, width: 90, height: 60, borderRadius: 12, background: C.primary, opacity: 0.55 + 0.45 * ease(f, wf(scene, 1, 'one letter deeper') + j * 5, 10) * (j === 1 ? 1 : 0.6), transform: `scaleY(${ease(f, wf(scene, 1, 'one letter deeper'), 12)})`, transformOrigin: 'top' }} />
        ))}
        <TextRow x={gx(2) + 150} y={730} start={wf(scene, 1, 'one letter deeper')} size={54} color={C.primary} w={300} align="center">one letter deeper</TextRow>
      </WinD>
      <SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  'sol1-third': Sol1Third,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): PEPPER tiles + list stub ending in six "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Word', '#40 of', <span key="p" style={{ color: RED }}>PEPPER?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Word w="PEPPER" size={96} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><span style={{ fontSize: 48, fontWeight: 900, width: 90, color: MUTED }}>1.</span><Word w="EEPPPR" size={56} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><span style={{ fontSize: 48, fontWeight: 900, width: 90, color: MUTED }}>2.</span><Word w="EEPPRP" size={56} /></div>
        <div style={{ fontSize: 48, fontWeight: 900, color: MUTED, paddingLeft: 40 }}>…</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ fontSize: 48, fontWeight: 900, width: 90, color: RED }}>40.</span>
          <div style={{ display: 'flex', gap: 5 }}>
            {range(6).map((i) => <div key={i} style={{ width: 56, height: 56, boxSizing: 'border-box', borderRadius: 9, border: `5px solid ${RED}`, background: `${RED}18`, color: RED, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>)}
          </div>
        </div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
