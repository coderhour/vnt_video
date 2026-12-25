import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-deeds-scramble-place';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const OK = C.green;
const MUTED = C.muted;
const INK = C.ink;
const GOLD = '#e0a800';
const CHOICES = ['16', '17', '18', '19', '24'];
// letters: D green, E violet, S orange (DEEDS); T blue, H pink (TEETH)
const LC: Record<string, string> = { D: C.primary, E: C.violet, S: '#f97316', T: C.blue, H: '#e0579b' };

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

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'inline-flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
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

const XMark: React.FC<{ x: number; y: number; start: number; s?: number }> = ({ x, y, start, s = 20 }) => {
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

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- letter tiles ----------
const Tile: React.FC<{ ch: string; size: number; dim?: boolean; gold?: boolean }> = ({ ch, size, dim, gold }) => (
  <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: Math.round(size * 0.16), background: LC[ch] ?? INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(size * 0.62), fontWeight: 900, opacity: dim ? 0.35 : 1, boxShadow: gold ? `0 0 0 5px ${GOLD}, 0 0 18px ${GOLD}` : '0 4px 12px rgba(30,40,80,0.14)' }}>
    {ch}
  </div>
);

const Word: React.FC<{ w: string; size?: number; gold?: boolean; dim?: boolean }> = ({ w, size = 56, gold, dim }) => (
  <div style={{ display: 'flex', gap: Math.max(5, Math.round(size * 0.1)), alignItems: 'center' }}>
    {w.split('').map((ch, i) => <Tile key={i} ch={ch} size={size} gold={gold} dim={dim} />)}
  </div>
);

const TileAt: React.FC<{ ch: string; x: number; y: number; size?: number; start?: number; end?: number; gold?: boolean }> = ({ ch, x, y, size = 96, start = -99, end, gold }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 14, opacity: p }}>
      <Tile ch={ch} size={size} gold={gold} />
    </div>
  );
};

const Slot: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number }> = ({ x, y, size = 96, start = -99, end }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 8) : 1);
  if (p <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: Math.round(size * 0.16), border: `5px dashed ${C.line}`, background: 'rgba(255,255,255,0.7)', opacity: p }} />;
};

/** A tile that jumps from slot to slot (no tween), then rests on the last slot until `to`. */
const Hop: React.FC<{ ch: string; x0: number; y: number; slots: number[]; start: number; end: number; to?: number; size?: number }> = ({ ch, x0, y, slots, start, end, to, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = slots.length;
  const k = f >= end ? n - 1 : Math.min(n - 1, Math.floor(((f - start) / (end - start)) * n));
  const o = to !== undefined ? fadeTo(f, to, 0, 8) : 1;
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + slots[k] * PITCH, top: y, opacity: o }}>
      <Tile ch={ch} size={size} />
    </div>
  );
};

const PITCH = 112;
const TY = 470; // working tile row y
const slotX = (k: number) => 120 + k * PITCH;

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start: number; children?: React.ReactNode }> = ({ x, y, w, size = 52, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.violet}`, padding: '24px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...fadeUp(f, start, 14) }}>
      All arrangements of the letters in <b>DEEDS</b> are listed in alphabetical order, starting with <b>DDEES</b>. In which position is <b>EDSED</b>?
      {children}
    </div>
  );
};

const ChoiceCell: React.FC<{ i: number; x: number; y: number; w?: number; start: number; size?: number }> = ({ i, x, y, w = 330, start, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 22, padding: '8px 20px', fontSize: size, fontWeight: 800, display: 'flex', gap: 18, alignItems: 'center', ...fadeUp(f, start + i * 6, 12), opacity: ease(f, start + i * 6, 12) }}>
      <span style={{ color: C.violet, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <span>{CHOICES[i]}</span>
    </div>
  );
};
const ChoiceRow: React.FC<{ y: number; start: number }> = ({ y, start }) => (
  <>{range(5).map((i) => <ChoiceCell key={i} i={i} x={120 + i * 350} y={y} start={start} />)}</>
);

// ---------- group strip (not to scale) ----------
type Bar = { x: number; w: number; label: string; col: string; start: number; y?: number; sub?: string; subCol?: string; glow?: boolean; dim?: boolean; end?: number; lc?: string };
const Bars: React.FC<{ bars: Bar[] }> = ({ bars }) => {
  const f = useCurrentFrame();
  return (
    <>
      {bars.map((b, i) => {
        const o = ease(f, b.start, 10) * (b.end !== undefined ? fadeTo(f, b.end, 0, 10) : 1);
        if (o <= 0.01) return null;
        const y = b.y ?? 130;
        return (
          <div key={i} style={{ position: 'absolute', left: b.x, top: y, width: b.w, height: 76, boxSizing: 'border-box', borderRadius: 16, background: b.col, opacity: o * (b.dim ? 0.35 : 1), border: b.glow ? `6px solid ${GOLD}` : undefined, boxShadow: b.glow ? `0 0 22px ${GOLD}` : undefined, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', gap: 14 }}>
            {b.label}
            {b.sub && <span style={{ background: '#fff', color: b.subCol ?? b.col, borderRadius: 12, padding: '0 14px', fontSize: 44 }}>{b.sub}</span>}
          </div>
        );
      })}
    </>
  );
};
const BC = { D: C.primary, E: C.violet, S: '#f97316', ED: '#7b61ff', EE: '#a78bfa', ES: '#6d28d9' };

// ----- intro -----
const SHUF = ['DEEDS', 'EDSED', 'SEDDE', 'DDEES', 'ESDED', 'EEDSD', 'DSEED', 'EDDES'];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = Math.min(SHUF.length - 1, Math.floor(f / 26));
  const w = SHUF[k];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 260, width: 1920, display: 'flex', justifyContent: 'center', opacity: ease(f, 0, 6) }}>
        <Word w={w} size={170} />
      </div>
      <TextRow x={960} y={520} start={20} size={60} color={MUTED} w={1600} align="center">every way to order the five letters</TextRow>
      <div style={{ display: 'none' }}>{scene.id}</div>
    </>
  );
};

// ----- question -----
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <QCard x={120} y={125} w={1680} start={0} />
      <WinD from={s(1, 0.6)}>
        <div style={{ position: 'absolute', left: 160, top: 410, ...fadeUp(f, s(1, 0.6), 12) }}><Word w="DDEES" size={104} /></div>
        <Chip x={160} y={540} start={s(1, 0.85)} color={C.primary} size={46}>place 1</Chip>
      </WinD>
      <WinD from={s(2, 0.1)}>
        <div style={{ position: 'absolute', left: 1020, top: 410 }}><Word w="EDSED" size={104} gold /></div>
        <Chip x={1020} y={540} start={s(2, 0.3)} color={GOLD} size={46}>place ?</Chip>
      </WinD>
      <ChoiceRow y={680} start={s(3, 0.05)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <WinD from={0} to={s(1, 0.02)}>
        <div style={{ position: 'absolute', left: 0, top: 170, width: 1920, display: 'flex', justifyContent: 'center', ...fadeUp(f, s(0, 0.05), 12) }}><Word w="DDEES" size={130} /></div>
        <div style={{ position: 'absolute', left: 0, top: 460, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34, ...fadeUp(f, s(0, 0.55), 14) }}>
          <Tile ch="D" size={120} /><span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="E" size={120} /><span style={{ fontSize: 80, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="S" size={120} />
        </div>
      </WinD>
      <WinD from={s(1, 0.02)}>
        <div style={{ position: 'absolute', left: 300, top: 200, width: 1320, height: 560, boxSizing: 'border-box', borderRadius: 28, border: `5px dashed ${C.line}`, background: 'rgba(255,255,255,0.6)' }} />
        <TextRow x={380} y={240} start={s(1, 0.3)} size={80} color={C.primary}>1</TextRow>
        <div style={{ position: 'absolute', left: 520, top: 232, ...fadeUp(f, s(1, 0.3), 12) }}><Word w="DDEES" size={96} /></div>
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 380, top: 400 + i * 110, width: 800, height: 76, borderRadius: 16, border: `5px dashed ${C.line}`, opacity: 0.8 * ease(f, s(1, 0.5) + i * 5, 10) }} />)}
      </WinD>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={125} w={1240} size={44} start={-30} />
    {range(5).map((i) => <ChoiceCell key={i} i={i} x={80 + (i % 2) * 620} y={500 + Math.floor(i / 2) * 110} w={580} start={-30} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ----- solution 1 -----
const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const slots = [1, 2, 3, 4];
  const sx = (k: number) => slotX(1 + k);
  return (
    <>
      <Bars bars={[
        { x: 200, w: 480, label: 'D…', col: BC.D, start: s(0, 0.1), sub: f >= s(3, 0.5) ? '1–12' : undefined },
        { x: 720, w: 480, label: 'E…', col: BC.E, start: s(0, 0.3) },
        { x: 1240, w: 480, label: 'S…', col: BC.S, start: s(0, 0.5) },
      ]} />
      <WinD from={s(1, 0.05)}>
        <TileAt ch="D" x={120} y={TY} start={s(1, 0.1)} />
        {slots.map((k) => <Slot key={k} x={sx(k - 1)} y={TY} start={s(1, 0.1)} end={s(2, 0.0)} />)}
        {['D', 'E', 'E', 'S'].map((ch, i) => <TileAt key={i} ch={ch} x={sx(i) + 0} y={TY + 150} size={80} start={s(1, 0.5) + i * 6} end={s(2, 0.0)} />)}
      </WinD>
      <WinD from={s(2, 0.0)}>
        <TileAt ch="D" x={120} y={TY} start={-99} />
        {slots.map((k) => <Slot key={k} x={sx(k - 1)} y={TY} />)}
        <Hop ch="S" x0={sx(0)} y={TY} slots={[0, 1, 2, 3]} start={s(2, 0.25)} end={s(2, 0.55)} />
        <Hop ch="D" x0={sx(0)} y={TY} slots={[0, 1, 2]} start={s(2, 0.55)} end={s(2, 0.8)} />
        {[0, 1].map((i) => <TileAt key={i} ch="E" x={sx(i)} y={TY} start={s(2, 0.85) + i * 4} />)}
      </WinD>
      <TextRow x={1000} y={470} start={s(3, 0.35)} size={84}>4 × 3 = 12</TextRow>
      <TextRow x={1000} y={600} start={s(3, 0.7)} size={56} color={C.primary}>D words: places 1 to 12</TextRow>
    </>
  );
};

const LAD = [{ n: 13, w: 'EDDES' }, { n: 14, w: 'EDDSE' }, { n: 15, w: 'EDEDS' }, { n: 16, w: 'EDESD' }, { n: 17, w: 'EDSDE' }];
const Sol1Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const rowY = (i: number) => 330 + i * 80;
  const rowStart = [s(2, 0.45), s(2, 0.8), s(3, 0.45), s(3, 0.8), s(4, 0.6)];
  const reveal = s(6, 0.12);
  const end6 = s(6, 0.92);
  const third = f < s(3, 0) ? 'D' : f < s(4, 0) ? 'E' : 'S';
  const right = [['D', 13, 14], ['E', 15, 16], ['S', 17, 17]];
  return (
    <>
      <Bars bars={[
        { x: 120, w: 300, label: 'D…', col: BC.D, start: -20, dim: true },
        { x: 450, w: 900, label: 'E…', col: BC.E, start: -20, dim: f > s(0, 0.5) },
        { x: 1380, w: 300, label: 'S…', col: BC.S, start: -20, dim: true },
        { x: 470, w: 280, y: 230, label: 'ED…', col: BC.ED, start: s(0, 0.5), glow: true },
        { x: 770, w: 280, y: 230, label: 'EE…', col: BC.EE, start: s(0, 0.5) },
        { x: 1070, w: 280, y: 230, label: 'ES…', col: BC.ES, start: s(0, 0.5) },
      ]} />
      <WinD from={s(1, 0.05)}>
        <TileAt ch="E" x={120} y={TY - 40} size={90} start={s(1, 0.1)} />
        <TileAt ch="D" x={222} y={TY - 40} size={90} start={s(1, 0.15)} />
        <TextRow x={320} y={TY - 36} start={s(1, 0.2)} size={70} color={MUTED}>…</TextRow>
        {['D', 'E', 'S'].map((ch, i) => <TileAt key={i} ch={ch} x={140 + i * 108} y={TY + 100} size={82} start={s(1, 0.55) + i * 6} />)}
      </WinD>
      <WinD from={s(2, 0.1)}>
        <Chip x={120} y={TY + 250} start={s(2, 0.1)} color={LC[third]} size={46}>third letter {third}</Chip>
      </WinD>
      {LAD.map((r, i) => (
        <div key={r.n} style={{ position: 'absolute', left: 960, top: rowY(i), height: 70, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, rowStart[i], 10), opacity: ease(f, rowStart[i], 10) }}>
          <span style={{ width: 90, fontSize: 52, fontWeight: 900, color: MUTED, textAlign: 'right' }}>{r.n}</span>
          <Word w={r.w} size={62} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960, top: rowY(5), height: 70, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, s(5, 0.3), 10) }}>
        <span style={{ width: 90, fontSize: 52, fontWeight: 900, color: f >= reveal ? OK : GOLD, textAlign: 'right' }}>{f >= reveal ? '18' : '?'}</span>
        <Word w="EDSED" size={62} gold />
        <TickMark x={490} y={35} start={end6 - 8} s={28} />
        {f >= end6 - 8 && <span style={{ fontSize: 52, fontWeight: 900, color: OK, marginLeft: 75 }}>C</span>}
      </div>
      <Chime at={end6} />
      <div style={{ display: 'none' }}>{right.length}</div>
    </>
  );
};

// ----- solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const end8 = s(8, 0.95);
  const tally = (i: number, label: string, v: string, y: number) => (
    <TextRow x={1000} y={y} start={s(i, 0.5)} size={60} color={BC[label as 'EE']}>{label} words: {v}</TextRow>
  );
  const wordRows = (words: string[], i: number) => words.map((w, k) => (
    <div key={w} style={{ position: 'absolute', left: 140, top: 340 + k * 84, ...fadeUp(f, s(i, 0.1) + k * 8, 10), opacity: ease(f, s(i, 0.1) + k * 8, 10) }}><Word w={w} size={64} /></div>
  ));
  return (
    <>
      <Bars bars={[
        { x: 120, w: 300, label: 'D…', col: BC.D, start: -20, dim: true },
        { x: 450, w: 900, label: 'E…', col: BC.E, start: -20, dim: true },
        { x: 1380, w: 300, label: 'S…', col: BC.S, start: -20, dim: f < s(7, 0) },
        { x: 470, w: 280, y: 230, label: 'ED…', col: BC.ED, start: -20, glow: f >= s(4, 0.6), dim: f < s(4, 0) },
        { x: 770, w: 280, y: 230, label: 'EE…', col: BC.EE, start: -20, glow: f >= s(5, 0) && f < s(6, 0), dim: f < s(5, 0) },
        { x: 1070, w: 280, y: 230, label: 'ES…', col: BC.ES, start: -20, glow: f >= s(6, 0) && f < s(7, 0), dim: f < s(6, 0) },
      ]} />
      {/* L0: arrow from the end */}
      <WinD from={s(0, 0.2)} to={s(1, 0)}>
        <svg width={1920} height={300} style={{ position: 'absolute', left: 0, top: 360 }}>
          <defs><marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill={C.primary} /></marker></defs>
          <line x1={1700} y1={120} x2={300} y2={120} stroke={C.primary} strokeWidth={12} markerEnd="url(#ah)" strokeLinecap="round" />
        </svg>
        <TextRow x={960} y={340} start={s(0, 0.5)} size={64} color={C.primary} w={1400} align="center">count backward from the end</TextRow>
      </WinD>
      {/* L1: five slots */}
      <WinD from={s(1, 0.05)} to={s(4, 0.0)}>
        {range(5).map((k) => <Slot key={k} x={slotX(k)} y={TY - 40} size={96} start={s(1, 0.1)} />)}
        <TileAt ch="S" x={slotX(4)} y={TY - 40} start={s(1, 0.4)} />
        {['D', 'E', 'D', 'E'].map((ch, k) => <TileAt key={k} ch={ch} x={slotX(k)} y={TY - 40} start={s(1, 0.7) + k * 5} />)}
        <TextRow x={120} y={TY + 90} start={s(1, 0.4)} size={52} color={MUTED}>S: 5 spots</TextRow>
        <TextRow x={120} y={TY + 160} start={s(1, 0.75)} size={52} color={MUTED}>D D: 2 of the 4 spots left</TextRow>
      </WinD>
      <TextRow x={1000} y={370} start={s(2, 0.45)} end={s(4, 0.0)} size={70}>4 × 3 ÷ 2 = 6</TextRow>
      <TextRow x={1000} y={490} start={s(3, 0.3)} end={s(4, 0.0)} size={76} color={C.violet}>5 × 6 = 30</TextRow>
      <Chip x={1000} y={330} start={s(4, 0.0)} color={C.violet} size={50}>30 words in all</Chip>
      {/* L4: backward order, EDSED closes the ED bar */}
      <WinD from={s(4, 0.05)} to={s(5, 0.0)}>
        <TileAt ch="E" x={120} y={TY - 40} size={90} start={s(4, 0.1)} />
        <TileAt ch="D" x={222} y={TY - 40} size={90} start={s(4, 0.1)} />
        {['S', 'E', 'D'].map((ch, i) => <TileAt key={i} ch={ch} x={360 + i * 108} y={TY - 40} size={90} start={s(4, 0.4) + i * 6} />)}
        <Chip x={120} y={TY + 90} start={s(4, 0.6)} color={C.primary} size={46}>S, E, D: backward order</Chip>
        <div style={{ position: 'absolute', left: 1000, top: TY - 10, ...fadeUp(f, s(4, 0.75), 12) }}><Word w="EDSED" size={74} gold /></div>
        <TextRow x={1000} y={TY + 90} start={s(4, 0.8)} size={48} color={GOLD}>last word that starts ED</TextRow>
      </WinD>
      <WinD from={s(5, 0.05)} to={s(6, 0.0)}>{wordRows(['EEDDS', 'EEDSD', 'EESDD'], 5)}{tally(5, 'EE', '3', 450)}</WinD>
      <WinD from={s(6, 0.05)} to={s(7, 0.0)}>{wordRows(['ESDDE', 'ESDED', 'ESEDD'], 6)}{tally(6, 'ES', '3', 450)}</WinD>
      <WinD from={s(7, 0.05)} to={s(8, 0.0)}>
        <TextRow x={140} y={380} start={s(7, 0.2)} size={70}>4 × 3 ÷ 2 = 6</TextRow>
        {tally(7, 'S', '6', 450)}
      </WinD>
      <WinD from={s(8, 0.05)}>
        <TextRow x={1000} y={450} start={s(8, 0.15)} size={74}>3 + 3 + 6 = 12</TextRow>
        <div style={{ position: 'absolute', left: 960, top: 580, width: 880, height: 112, borderRadius: 26, background: 'rgba(33,196,93,0.14)', border: `6px solid ${OK}`, opacity: ease(f, s(8, 0.55), 10) }} />
        <TextRow x={1000} y={594} start={s(8, 0.55)} size={70} color={C.green}>30 − 12 = 18</TextRow>
      </WinD>
      <Chime at={end8} />
    </>
  );
};

// ----- traps -----
const Card: React.FC<{ x: number; y: number; start: number; title: string; children: React.ReactNode }> = ({ x, y, start, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 300, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '16px 30px', ...fadeUp(f, start, 14), opacity: ease(f, start, 14) }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: RED }}>{title}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Card x={80} y={130} start={s(0, 0.05)} title="B · 17">
        <TextRow x={30} y={90} start={s(0, 0.2)} size={52}>17 words in front</TextRow>
        <TextRow x={30} y={170} start={s(0, 0.5)} size={52} color={RED}>but ours counts too</TextRow>
        <XMark x={780} y={60} start={s(0, 0.85)} />
      </Card>
      <Card x={980} y={130} start={s(1, 0.05)} title="E · 24 = 12 + 12">
        <div style={{ position: 'absolute', left: 30, top: 110, display: 'flex', gap: 8 }}>
          {range(12).map((i) => (
            <div key={i} style={{ width: 52, height: 52, borderRadius: 10, background: i < 6 ? C.violet : RED, opacity: i < 6 ? 1 : 0.35 + 0.65 * (1 - ease(f, s(1, 0.5), 20)) }} />
          ))}
        </div>
        <TextRow x={30} y={190} start={s(1, 0.55)} size={48} color={RED}>6 of the E words come after ours</TextRow>
      </Card>
      <Card x={80} y={470} start={s(2, 0.05)} title="A · 16">
        <div style={{ position: 'absolute', left: 30, top: 100, display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ fontSize: 52, fontWeight: 900, color: MUTED }}>16</span><Word w="EDESD" size={60} />
        </div>
        <TextRow x={30} y={190} start={s(2, 0.5)} size={48} color={RED}>stops before the EDS words</TextRow>
      </Card>
      <Card x={980} y={470} start={s(3, 0.05)} title="D · 19 = 18 + 1">
        <div style={{ position: 'absolute', left: 30, top: 100, display: 'flex', alignItems: 'center', gap: 18 }}>
          <span style={{ fontSize: 52, fontWeight: 900, color: MUTED }}>19</span><Word w="EEDDS" size={60} />
        </div>
        <TextRow x={30} y={190} start={s(3, 0.5)} size={48} color={RED}>one more than our word</TextRow>
      </Card>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 230, width: 1920, display: 'flex', justifyContent: 'center', ...fadeUp(f, s(0, 0.5), 14) }}><Word w="TEETH" size={150} gold={f >= s(1, 0.3)} /></div>
      <TextRow x={960} y={450} start={s(0, 0.6)} size={56} color={MUTED} w={1600} align="center">all arrangements, in alphabetical order</TextRow>
      <Chip x={821} y={570} start={s(1, 0.4)} color={GOLD} size={60}>place ?</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 280, width: 1200, boxSizing: 'border-box', background: C.card, border: `5px solid ${C.violet}`, borderRadius: 28, padding: '28px 40px', fontSize: 50, fontWeight: 700, lineHeight: 1.3 }}>
      All arrangements of the letters in <b>TEETH</b> are listed in alphabetical order. In which position is <b>TEETH</b> itself?
    </div>
    <div style={{ position: 'absolute', left: 100, top: 590 }}><Word w="TEETH" size={110} gold /></div>
    <Countdown scene={scene} seconds={5} x={1600} y={470} tick={TICK} />
  </>
);

// ----- variant answer -----
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const reveal = s(5, 0.1);
  const end5 = s(5, 0.95);
  return (
    <>
      <Bars bars={[
        { x: 120, w: 520, label: 'E…', col: LC.E, start: s(1, 0.1), sub: f >= s(1, 0.9) ? '12' : undefined },
        { x: 670, w: 320, label: 'H…', col: LC.H, start: s(2, 0.1), sub: f >= s(2, 0.9) ? '6' : undefined },
        { x: 1020, w: 640, label: 'T…', col: LC.T, start: s(3, 0.3) },
        { x: 1060, w: 360, y: 230, label: 'TEE…', col: '#2563eb', start: s(3, 0.6), glow: true },
      ]} />
      <WinD from={s(0, 0.05)} to={s(1, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 330, width: 1920, display: 'flex', justifyContent: 'center', ...fadeUp(f, s(0, 0.3), 12) }}><Word w="EEHTT" size={124} /></div>
        <div style={{ position: 'absolute', left: 0, top: 520, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30, ...fadeUp(f, s(0, 0.7), 14) }}>
          <Tile ch="E" size={100} /><span style={{ fontSize: 70, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="H" size={100} /><span style={{ fontSize: 70, fontWeight: 900, color: MUTED }}>&lt;</span>
          <Tile ch="T" size={100} />
        </div>
      </WinD>
      <WinD from={s(1, 0.05)} to={s(2, 0.0)}>
        <TileAt ch="E" x={120} y={TY} start={s(1, 0.15)} />
        {['E', 'H', 'T', 'T'].map((ch, i) => <TileAt key={i} ch={ch} x={slotX(1) + i * PITCH} y={TY} start={s(1, 0.3) + i * 5} />)}
      </WinD>
      <WinD from={s(2, 0.05)} to={s(3, 0.0)}>
        <TileAt ch="H" x={120} y={TY} start={s(2, 0.15)} />
        {['E', 'E', 'T', 'T'].map((ch, i) => <TileAt key={i} ch={ch} x={slotX(1) + i * PITCH} y={TY} start={s(2, 0.3) + i * 5} />)}
      </WinD>
      <TextRow x={1000} y={380} start={s(1, 0.55)} size={76}>4 × 3 = 12</TextRow>
      <TextRow x={1000} y={500} start={s(2, 0.55)} size={76}>4 × 3 ÷ 2 = 6</TextRow>
      <TextRow x={1000} y={620} start={s(3, 0.1)} size={80} color={C.violet}>12 + 6 = 18</TextRow>
      <WinD from={s(3, 0.5)} to={s(4, 0.0)}>
        {['T', 'E', 'E'].map((ch, i) => <TileAt key={i} ch={ch} x={120 + i * PITCH} y={TY} start={s(3, 0.6) + i * 6} />)}
        <TextRow x={120 + 3 * PITCH} y={TY + 6} start={s(3, 0.7)} size={64} color={MUTED}>…</TextRow>
      </WinD>
      <WinD from={s(4, 0.05)}>
        <div style={{ position: 'absolute', left: 120, top: 370, display: 'flex', alignItems: 'center', gap: 22, ...fadeUp(f, s(4, 0.5), 10), opacity: ease(f, s(4, 0.5), 10) }}>
          <span style={{ width: 110, fontSize: 56, fontWeight: 900, color: MUTED, textAlign: 'right' }}>19</span><Word w="TEEHT" size={74} />
        </div>
        <div style={{ position: 'absolute', left: 120, top: 480, display: 'flex', alignItems: 'center', gap: 22, opacity: ease(f, s(4, 0.8), 10) }}>
          <span style={{ width: 110, fontSize: 56, fontWeight: 900, color: f >= reveal ? OK : GOLD, textAlign: 'right' }}>{f >= reveal ? '20' : '?'}</span><Word w="TEETH" size={74} gold />
          {f >= end5 - 8 && <TickMark x={590} y={37} start={end5 - 8} s={28} />}
        </div>
      </WinD>
      <Chime at={end5} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const seg: [string, number, string, string][] = [['D…', 480, BC.D, '12'], ['EDD…', 230, BC.ED, '2'], ['EDE…', 230, BC.EE, '2'], ['EDSDE', 200, BC.ES, '1']];
  let x = 180;
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 130, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${C.primary}`, padding: '26px 46px', textAlign: 'center', fontSize: 62, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', ...fadeUp(f, s(0, 0.05), 14) }}>
        {f < s(1, 0.1) ? <>count the words in front, <span style={{ color: C.primary }}>group by group</span></> : <>place = words in front <span style={{ color: GOLD }}>+ 1</span></>}
      </div>
      {seg.map(([lab, w, col, n], i) => {
        const bx = x; x += w + 20;
        const st = s(0, 0.35) + i * 8;
        return (
          <div key={lab}>
            <div style={{ position: 'absolute', left: bx, top: 400, width: w, height: 96, borderRadius: 16, background: col, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10) }}>{lab}</div>
            <TextRow x={bx + w / 2} y={510} start={st + 4} size={56} color={col} w={w} align="center">{n}</TextRow>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: x, top: 400, width: 200, height: 96, borderRadius: 16, background: GOLD, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s(1, 0.1), 10) }}>ours</div>
      <TextRow x={x + 100} y={510} start={s(1, 0.15)} size={56} color={GOLD} w={200} align="center">+ 1</TextRow>
      <TextRow x={960} y={650} start={s(1, 0.4)} size={72} w={1600} align="center">12 + 2 + 2 + 1 + 1 = 18</TextRow>
      <SignOff start={at(scene, 2, 0.5)} text="Happy sorting!" />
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
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a list stub, DDEES tagged 1, gold EDSED tagged "?". No answer, no other numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Number', <span key="p" style={{ color: RED }}>Is It?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><span style={{ fontSize: 52, fontWeight: 900, width: 70, color: C.primary }}>1</span><Word w="DDEES" size={74} /></div>
      <div style={{ opacity: 0.55, paddingLeft: 88 }}><Word w="DDESE" size={74} /></div>
      <div style={{ opacity: 0.3, paddingLeft: 88 }}><Word w="DDSEE" size={74} /></div>
      <div style={{ fontSize: 52, fontWeight: 900, color: MUTED, paddingLeft: 100 }}>⋮</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}><span style={{ fontSize: 56, fontWeight: 900, width: 70, color: GOLD }}>?</span><Word w="EDSED" size={74} gold /></div>
    </div>
  </ThumbFrame>
);

export type { Scene };
