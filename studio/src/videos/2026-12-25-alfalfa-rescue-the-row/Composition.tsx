import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-alfalfa-rescue-the-row';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------------------------------------------------------------- geometry (brief: open row, 140 px pitch)
const G = [400, 680, 960, 1240, 1520]; // gap centres
const LX = [540, 820, 1100, 1380]; // letter centres in an open row
const Y = 270; // main row y
const w7 = (i: number) => 960 + 140 * (i - 3); // closed 7-tile word
const r4 = (i: number) => 750 + 140 * i; // closed 4-tile row
const L = at;

/** Keyframes: [[frame, value], ...], eased between. */
const mv = (f: number, ks: [number, number][]) => {
  const fr: number[] = [];
  ks.forEach(([t]) => fr.push(fr.length && t <= fr[fr.length - 1] ? fr[fr.length - 1] + 1 : t));
  return interpolate(f, fr, ks.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};
const vis = (f: number, s: number, e?: number, d = 10) => ease(f, s, d) * (e == null ? 1 : 1 - ease(f, e, d));

// ---------------------------------------------------------------- tiles
const TCOL: Record<string, { bg: string; fg: string }> = {
  A: { bg: C.primary, fg: '#fff' }, E: { bg: C.primary, fg: '#fff' },
  L: { bg: C.violet, fg: '#fff' }, R: { bg: C.violet, fg: '#fff' },
  F: { bg: C.amber, fg: '#3b2a00' }, Z: { bg: '#8a91a0', fg: '#fff' },
};

const Tile: React.FC<{ ch: string; x: number; y: number; s?: number; o?: number; rot?: number; glow?: string }> = ({ ch, x, y, s = 1, o = 1, rot = 0, glow }) => {
  const z = 120 * s;
  const c = TCOL[ch];
  return (
    <div style={{
      position: 'absolute', left: x - z / 2, top: y - z / 2, width: z, height: z, borderRadius: z * 0.18, background: c.bg, color: c.fg,
      fontSize: z * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `rotate(${rot}deg)`,
      boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 16px rgba(30,40,80,0.18)` : '0 5px 14px rgba(30,40,80,0.16)', lineHeight: 1,
    }}>{ch}</div>
  );
};

/** Dashed (empty gap), or grey with an X (chosen empty), or solid green-ish (locked). */
const Slot: React.FC<{ x: number; y: number; s?: number; o?: number; kind?: 'dash' | 'x' | 'lit'; }> = ({ x, y, s = 1, o = 1, kind = 'dash' }) => {
  const z = 120 * s;
  const col = kind === 'lit' ? C.primary : kind === 'x' ? '#8a91a0' : '#b3b9c8';
  return (
    <div style={{
      position: 'absolute', left: x - z / 2, top: y - z / 2, width: z, height: z, borderRadius: z * 0.18, opacity: o, boxSizing: 'border-box',
      border: `${Math.max(3, 5 * s)}px ${kind === 'x' ? 'solid' : 'dashed'} ${col}`, background: kind === 'x' ? 'rgba(138,145,160,0.18)' : kind === 'lit' ? 'rgba(12,194,129,0.16)' : 'transparent',
      color: '#8a91a0', fontSize: z * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
    }}>{kind === 'x' ? '✗' : ''}</div>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; color?: string; o?: number }> = ({ x1, x2, y, color = C.red, o = 1 }) => (
  <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 20, borderBottom: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderRadius: '0 0 12px 12px', opacity: o, boxSizing: 'border-box' }} />
);

const Chip: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string; solid?: boolean; size?: number; start?: number; end?: number }> = ({ x, y, children, color = C.ink, solid, size = 52, start = 0, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * o})`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900,
      background: solid ? color : C.card, color: solid ? '#fff' : color, border: solid ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', boxShadow: '0 6px 18px rgba(30,40,80,0.10)',
    }}>{children}</div>
  );
};

const TexC: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ x, y, tex, size = 72, color = C.ink, start = 0, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) translateY(${(1 - o) * 16}px)`, opacity: o, whiteSpace: 'nowrap', color }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation whose result is revealed later (layout stays put). */
const Eq: React.FC<{ x: number; y: number; left: string; right: string; size?: number; start: number; reveal: number }> = ({ x, y, left, right, size = 84, start, reveal }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 12), r = ease(f, reveal, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <Tex tex={left} size={size} />
      <span style={{ opacity: r, transform: `scale(${0.8 + 0.2 * r})` }}><Tex tex={right} size={size} color={C.green} /></span>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string; start?: number; end?: number; w?: number }> = ({ x, y, children, size = 48, color = C.ink, start = 0, end, w = 600 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - size, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: vis(f, start, end), whiteSpace: 'nowrap' }}>{children}</div>;
};

const Word: React.FC<{ word: string; cx: number; y: number; s?: number; pitch?: number; o?: number }> = ({ word, cx, y, s = 1, pitch, o = 1 }) => {
  const p = pitch ?? 140 * s;
  return <>{word.split('').map((ch, i) => <Tile key={i} ch={ch} x={cx + p * (i - (word.length - 1) / 2)} y={y} s={s} o={o} />)}</>;
};

// ---------------------------------------------------------------- question card & choices
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <span style={{ background: `linear-gradient(${color},${color}) no-repeat 0 88% / ${p * 100}% 38%` }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number, number, number] }> = ({ x, y, w, size = 48, marks = [9999, 9999, 9999, 9999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0) }}>
      How many <Hl on={marks[0]} color="rgba(245,159,10,0.4)">distinct arrangements</Hl> are there of the letters in the word <Hl on={marks[1]} color="rgba(245,159,10,0.4)">ALFALFA</Hl>, with{' '}
      <Hl on={marks[2]} color="rgba(12,194,129,0.35)">no two A's next to each other</Hl>, and <Hl on={marks[3]} color="rgba(123,97,255,0.3)">no two L's next to each other</Hl>?
    </div>
  );
};

const VCard: React.FC<{ x: number; y: number; w: number; size?: number }> = ({ x, y, w, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0) }}>
      How many distinct arrangements of FREEZER have no two E's touching, and no two R's touching?
    </div>
  );
};

const CH = ['30', '36', '48', '60', '72'];
const Choices: React.FC<{ x: number; y: number; start?: number; pulse?: (i: number) => number; green?: number }> = ({ x, y, start = 0, pulse, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const g = i === 2 && green != null ? ease(f, green, 8) : 0;
        const pl = pulse ? Math.max(0, 1 - Math.abs(f - pulse(i) - 6) / 8) : 0;
        return (
          <div key={i} style={{
            ...fadeUp(f, start + i * 3, 10), background: g > 0 ? `rgba(33,196,93,${0.15 + 0.2 * g})` : C.card, borderRadius: 18, padding: '12px 28px', fontSize: 52, fontWeight: 800,
            border: `4px solid ${g > 0 ? C.green : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: g > 0 ? '#12803a' : C.ink,
            transform: `${(fadeUp(f, start + i * 3, 10).transform as string) ?? ''} scale(${1 + 0.12 * pl})`,
          }}>
            <span style={{ color: g > 0 ? C.green : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{g > 0.5 && <span style={{ color: C.green, marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- mini rows (choosing gaps)
const MiniRow: React.FC<{ x: number; y: number; st: ('A' | 'X' | 'K')[]; o?: number }> = ({ x, y, st, o = 1 }) => (
  <>
    {st.map((k, i) => {
      const cx = x + (i - 2) * 38;
      return k === 'X' ? <Slot key={i} x={cx} y={y} s={0.27} o={o} kind="x" /> : <div key={i} style={{ position: 'absolute', left: cx - 16, top: y - 16, width: 32, height: 32, borderRadius: 7, background: C.primary, opacity: o, boxSizing: 'border-box', border: k === 'K' ? '4px solid #0a8f61' : 'none', boxShadow: k === 'K' ? '0 0 0 3px rgba(12,194,129,0.35)' : 'none' }} />;
    })}
  </>
);
const pairs = (idx: number[]) => idx.flatMap((a, i) => idx.slice(i + 1).map((b) => [a, b]));

// ---------------------------------------------------------------- six-row board
const BL = ['LFLF', 'LFFL', 'FLFL'];
const BR = ['LLFF', 'FLLF', 'FFLL'];
const Board: React.FC<{ xl: number; xr: number; hy: number; ry: number; step: number; s: number; oL?: number; oR?: number; mL?: number; mR?: number; hs?: number; mtR?: string }> = ({ xl, xr, hy, ry, step, s, oL = 1, oR = 1, mL = 0, mR = 0, hs = 44, mtR = '× 6' }) => {
  const p = 120 * s + 8;
  const col = (xc: number, rows: string[], o: number, m: number, head: string, hc: string, mt: string, bracket: boolean) => (
    <>
      <div style={{ position: 'absolute', left: xc - 300, top: hy - hs, width: 600, textAlign: 'center', fontSize: hs, fontWeight: 900, color: hc, opacity: o }}>{head}</div>
      {rows.map((w, r) => (
        <div key={r}>
          <Word word={w} cx={xc} y={ry + step * r} s={s} pitch={p} o={o} />
          <div style={{ position: 'absolute', left: xc + 2 * p + 4, top: ry + step * r - 30, fontSize: s > 0.5 ? 52 : 44, fontWeight: 900, color: C.ink, opacity: m * o, whiteSpace: 'nowrap' }}>{mt}</div>
        </div>
      ))}
      {bracket && rows.map((w, r) => { const a = w.indexOf('LL'); return <div key={`b${r}`} style={{ position: 'absolute', left: xc + p * (a - 1.5) - 60 * s - 5, top: ry + step * r - 60 * s - 5, width: p + 120 * s + 10, height: 120 * s + 10, border: `4px solid ${C.red}`, borderRadius: 14, boxSizing: 'border-box', opacity: o }} />; })}
    </>
  );
  return (
    <>
      {col(xl, BL, oL, mL, 'L tiles apart', C.green, '× 10', false)}
      {col(xr, BR, oR, mR, 'L tiles touch', C.red, mtR, true)}
    </>
  );
};
/** Small side panel at the bottom. */
const Strip: React.FC<{ oL?: number; oR?: number; mL?: number; mR?: number }> = (p) => <Board xl={480} xr={1340} hy={612} ry={670} step={54} s={0.38} hs={42} {...p} />;

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const dx = mv(f, [[l1 + 4, 0], [l1 + 34, 300], [l1 + 52, 300], [l1 + 90, 0]]);
  const dy = mv(f, [[l1 + 4, 0], [l1 + 34, 90], [l1 + 52, 90], [l1 + 90, 0]]);
  const bx = (i: number) => r4(i) + dx;
  return (
    <>
      <Lbl x={320} y={190} size={44} color={C.muted}>from ALFALFA</Lbl>
      {[0, 1, 2].map((i) => <Tile key={i} ch="A" x={200 + 120 * i} y={270} s={0.7} />)}
      <div style={{ position: 'absolute', left: 1500, top: 380, opacity: 0.9 }}>
        <svg width={160} height={190} viewBox="0 0 160 190"><path d="M20 40 L140 40 L128 180 L32 180 Z" fill="#e3e6ee" stroke="#8a91a0" strokeWidth={6} /><rect x={8} y={20} width={144} height={20} rx={8} fill="#8a91a0" /></svg>
      </div>
      {'LLFF'.split('').map((ch, i) => <Tile key={i} ch={ch} x={bx(i)} y={330 + dy} s={1.1} />)}
      <Bracket x1={bx(0) - 70} x2={bx(1) + 70} y={330 + dy + 70} o={ease(f, 0, 10)} />
      <Chip x={r4(0) + 70 + dx} y={560} color={C.red} size={60} start={4} end={l1}>touching ✗</Chip>
      <Chip x={960} y={600} color={C.red} solid size={72} start={l1 + 30}>Wait!</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks: [number, number, number, number] = [L(scene, 0, 0.3), L(scene, 0, 0.75), L(scene, 1, 0.15), L(scene, 1, 0.6)];
  return (
    <>
      <QCard x={100} y={135} w={1720} size={50} marks={marks} />
      <div style={{ opacity: ease(f, L(scene, 0), 12) }}><Word word="ALFALFA" cx={960} y={480} s={0.9} /></div>
      <Choices x={540} y={640} start={L(scene, 0)} pulse={(i) => L(scene, 2, 0.1 + 0.16 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const word = 'ALFALFA';
  // piles: A x3, L x2, F x2
  const pile: Record<string, number[]> = { A: [330, 470, 610], L: [860, 1000], F: [1250, 1390] };
  const cnt: Record<string, number> = { A: 0, L: 0, F: 0 };
  const sA = L(scene, 1, 0.12), sB = L(scene, 1, 0.45), swap0 = L(scene, 1, 0.6), swap1 = L(scene, 1, 0.8), back0 = L(scene, 3, 0), back1 = L(scene, 3, 0.22);
  let fIdx = 0;
  return (
    <>
      {word.split('').map((ch, i) => {
        const k = cnt[ch]++;
        let px = pile[ch][k];
        if (ch === 'F') { const j = fIdx++; px = mv(f, [[swap0, pile.F[j]], [swap1, pile.F[1 - j]]]); }
        const x = mv(f, [[sA, w7(i)], [sB, px], [back0, px], [back1, w7(i)]]);
        return <Tile key={i} ch={ch} x={x} y={Y + 20} />;
      })}
      <Lbl x={470} y={420} size={56} start={sB} end={back0}>A × 3</Lbl>
      <Lbl x={930} y={420} size={56} start={sB} end={back0}>L × 2</Lbl>
      <Lbl x={1320} y={420} size={56} start={sB} end={back0}>F × 2</Lbl>
      <Chip x={1320} y={500} color={C.green} size={44} start={swap1} end={L(scene, 2)}>same word</Chip>
      <Chip x={470} y={560} color={C.red} size={64} start={L(scene, 2, 0.25)} end={back0}>AA ✗</Chip>
      <Chip x={930} y={560} color={C.red} size={64} start={L(scene, 2, 0.5)} end={back0}>LL ✗</Chip>
      <Chip x={1320} y={560} color={C.green} size={64} start={L(scene, 2, 0.75)} end={back0}>FF ✓</Chip>
      {range6().map((i) => <Lbl key={i} x={(w7(i) + w7(i + 1)) / 2} y={Y + 20 + 140} size={64} color={C.green} start={L(scene, 3, 0.3 + 0.06 * i)}>✓</Lbl>)}
      <Lbl x={960} y={540} size={72} color={C.ink} start={L(scene, 3, 0.65)} w={1400}>How many good arrangements?</Lbl>
    </>
  );
};
const range6 = () => [0, 1, 2, 3, 4, 5];

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    {variant ? <VCard x={100} y={135} w={1100} size={46} /> : <QCard x={100} y={135} w={1100} size={46} />}
    {!variant && <div style={{ position: 'absolute', left: 100, top: 480, display: 'flex', gap: 14 }}>{CH.map((c, i) => <div key={i} style={{ background: C.card, borderRadius: 16, padding: '8px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}><span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}</div>)}</div>}
    {variant && <Word word="FREEZER" cx={440} y={520} s={0.8} pitch={110} />}
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const word = 'ALFALFA';
  const l0 = L(scene, 0), l1 = L(scene, 1), l2 = L(scene, 2), l3 = L(scene, 3);
  const dest: Record<number, number> = { 1: 0, 2: 1, 4: 2, 5: 3 }; // L F L F positions
  const tray = [1620, 1730, 1840];
  let a = 0;
  const lift = mv(f, [[l0 + 20, 0], [l0 + 55, 1]]);
  const tilesOn = 1 - ease(f, l1 + 2, 8);
  const spots = [0, 1, 2, 3].map(r4);
  const swapT = [mv(f, [[l2 + 20, 0], [l2 + 55, 1]])][0];
  return (
    <>
      <Lbl x={1730} y={380} size={44} color={C.muted} start={l0 + 40} end={l3}>set aside</Lbl>
      {word.split('').map((ch, i) => {
        if (ch === 'A') { const t = tray[a++]; return <Tile key={i} ch="A" x={w7(i) + (t - w7(i)) * lift} y={Y} s={1 - 0.35 * lift} o={1 - ease(f, l3, 8)} />; }
        return <Tile key={i} ch={ch} x={w7(i) + (r4(dest[i]) - w7(i)) * lift} y={Y} o={tilesOn} />;
      })}
      {/* L1: four spots */}
      {spots.map((x, i) => <Slot key={i} x={x} y={Y} o={ease(f, l1, 8) * (1 - ease(f, l3, 8))} />)}
      {(() => {
        const o = ease(f, l1 + 4, 8) * (1 - ease(f, l3, 8));
        const x1 = spots[mv(f, [[l1 + 5, 2]]) | 0];
        const xa = spots[0] + (spots[2] - spots[0]) * swapT; // L trading: first L (spot 3 -> spot 1)
        const xb = spots[2] + (spots[0] - spots[2]) * swapT;
        const second = ease(f, L(scene, 1, 0.45), 8);
        const sl = f < l2 ? 1 : 1;
        void x1; void sl;
        return (
          <>
            <Tile ch="L" x={f < l2 ? spots[2] : xb} y={Y} o={o} />
            <Tile ch="L" x={f < l2 ? spots[0] : xa} y={Y} o={o * (f < l2 ? second : 1)} />
            <Tile ch="F" x={spots[1]} y={Y - (1 - ease(f, L(scene, 2, 0.8), 12)) * 40} o={o * ease(f, L(scene, 2, 0.8), 12)} />
            <Tile ch="F" x={spots[3]} y={Y - (1 - ease(f, L(scene, 2, 0.88), 12)) * 40} o={o * ease(f, L(scene, 2, 0.88), 12)} />
          </>
        );
      })()}
      <Chip x={r4(2)} y={430} color={C.violet} size={48} start={L(scene, 1, 0.12)} end={L(scene, 1, 0.45)}>4 choices</Chip>
      <Chip x={r4(0)} y={430} color={C.violet} size={48} start={L(scene, 1, 0.45)} end={l2}>3 choices</Chip>
      <TexC x={960} y={545} tex="4 \times 3 = 12" start={L(scene, 1, 0.7)} end={l3} />
      <TexC x={960} y={640} tex="12 \div 2 = 6" start={L(scene, 2, 0.55)} end={l3} />
      <Board xl={560} xr={1360} hy={400} ry={500} step={110} s={0.78} hs={50} oL={ease(f, L(scene, 3, 0.1), 12)} oR={ease(f, L(scene, 3, 0.55), 12)} />
    </>
  );
};

/** Open row helpers */
const OpenRow: React.FC<{ word: string; o?: number; y?: number; xs?: number[]; s?: number }> = ({ word, o = 1, y = Y, xs = LX }) => (
  <>{word.split('').map((ch, i) => <Tile key={i} ch={ch} x={xs[i]} y={y} o={o} />)}</>
);
const drop = (f: number, s: number) => ({ y: -(1 - ease(f, s, 14)) * 70, o: ease(f, s, 8) });

const SolGaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const spread = ease(f, l(0, 0.1), 24);
  const xs = [0, 1, 2, 3].map((i) => r4(i) + (LX[i] - r4(i)) * spread);
  const aGaps = [0, 2, 4];
  const slotO = (g: number) => (g >= 1 && g <= 3 ? ease(f, l(1, 0.1 + 0.1 * (g - 1)), 8) : ease(f, l(1, 0.5), 8));
  const lit = 1 - ease(f, l(2, 0.05), 8);
  const empty = ease(f, l(3), 10);
  const swap = mv(f, [[l(4, 0.42), 0], [l(4, 0.55), 1]]);
  const xa = G[1] + (G[3] - G[1]) * swap, xb = G[3] + (G[1] - G[3]) * swap;
  const minis = pairs([0, 1, 2, 3, 4]);
  return (
    <>
      <OpenRow word="LFLF" xs={xs} />
      {[0, 1, 2, 3, 4].map((g) => {
        const isA = aGaps.includes(g);
        if (isA) return <Slot key={g} x={G[g]} y={Y} o={slotO(g) * lit} kind="lit" />;
        return f < l(3) ? <Slot key={g} x={G[g]} y={Y} o={slotO(g)} kind="lit" /> : null;
      })}
      {aGaps.map((g, k) => { const d = drop(f, l(2, 0.08 + 0.3 * k)); return <Tile key={g} ch="A" x={G[g]} y={Y + d.y} o={d.o} />; })}
      {f >= l(3) && (
        <>
          <Slot x={xa} y={Y - 130 * Math.sin(Math.PI * swap)} o={empty} kind="x" />
          <Slot x={xb} y={Y + 130 * Math.sin(Math.PI * swap)} o={empty} kind="x" />
        </>
      )}
      <TexC x={960} y={420} tex="3 + 2 = 5" start={l(1, 0.72)} end={l(3)} />
      <Chip x={960} y={420} color={C.violet} size={56} start={l(3, 0.3)} end={l(4)}>3 full, 2 empty</Chip>
      <TexC x={420} y={420} tex="5 \times 4 = 20" start={l(4, 0.1)} end={l(5)} />
      <TexC x={420} y={510} tex="20 \div 2 = 10" start={l(4, 0.62)} end={l(5)} />
      {minis.map(([a, b], i) => <MiniRow key={i} x={920 + 200 * (i % 5)} y={420 + 80 * Math.floor(i / 5)} st={[0, 1, 2, 3, 4].map((g) => (g === a || g === b ? 'X' : 'A'))} o={ease(f, l(4, 0.65 + 0.03 * i), 6) * (1 - ease(f, l(5), 8))} />)}
      <TexC x={960} y={470} tex="3 \times 10 = 30" size={84} start={l(5, 0.45)} />
      <Strip oR={0.35} mL={ease(f, l(5, 0.25), 10)} />
    </>
  );
};

const SolRescue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const aIn = l(1, 0.12);
  const slide = ease(f, aIn, 16);
  const saved = ease(f, aIn + 14, 8);
  const lit = ease(f, l(2, 0.15), 10);
  const lock = ease(f, l(2, 0.05), 10);
  const target = [0, 2, 3, 4];
  const six = pairs(target);
  return (
    <>
      <OpenRow word="LLFF" />
      {[0, 2, 3, 4].map((g) => <Slot key={g} x={G[g]} y={Y} o={0.7} kind={lit > 0 ? 'lit' : 'dash'} />)}
      <Slot x={G[1]} y={Y} o={1 - slide} />
      <Tile ch="A" x={G[1]} y={Y - (1 - slide) * 170} o={ease(f, aIn - 6, 8)} s={1} glow={saved > 0.5 ? C.green : undefined} />
      <Bracket x1={LX[0] - 72} x2={LX[1] + 72} y={Y + 74} color={saved > 0.3 ? C.green : C.red} />
      {/* lock on gap 2 */}
      <div style={{ position: 'absolute', left: G[1] - 20, top: Y - 128, opacity: lock }}>
        <svg width={40} height={46} viewBox="0 0 40 46"><rect x={4} y={20} width={32} height={24} rx={5} fill="#0a8f61" /><path d="M10 20 V13 a10 10 0 0 1 20 0 V20" stroke="#0a8f61" strokeWidth={5} fill="none" /></svg>
      </div>
      <Chip x={680} y={Y - 160} color={C.green} solid size={48} start={aIn + 22} end={l(2)}>saved!</Chip>
      <Chip x={420} y={450} color={C.violet} size={56} start={l(2, 0.5)} end={l(3)}>4 left</Chip>
      <TexC x={420} y={440} tex="4 \times 3 = 12" start={l(3, 0.1)} end={l(4)} />
      <TexC x={420} y={530} tex="12 \div 2 = 6" start={l(3, 0.45)} end={l(4)} />
      {six.map(([a, b], i) => <MiniRow key={i} x={1100 + 200 * (i % 3)} y={395 + 50 * Math.floor(i / 3)} st={[0, 1, 2, 3, 4].map((g) => (g === 1 ? 'K' : g === a || g === b ? 'X' : 'A'))} o={ease(f, l(3, 0.5 + 0.06 * i), 6) * (1 - ease(f, l(4), 8))} />)}
      <div style={{ opacity: ease(f, l(3, 0.8), 10) * (1 - ease(f, l(4), 8)) }}><Word word="ALALFAF" cx={1390} y={515} s={0.45} pitch={66} /></div>
      <TexC x={960} y={470} tex="3 \times 6 = 18" size={84} start={l(4, 0.4)} />
      <Strip oL={0.35} mL={1} mR={ease(f, l(4, 0.25), 10)} />
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 295; // clear of the chapter pill
  const l = (i: number, t = 0) => L(scene, i, t);
  const word = 'AFLALFA';
  const lift = mv(f, [[l(0, 0.45), 0], [l(0, 0.8), 1]]);
  const open = mv(f, [[l(1, 0), 0], [l(1, 0.35), 1]]);
  const rest: Record<number, number> = { 1: 0, 2: 1, 4: 2, 6: 3 }; // placeholder, replaced below
  void rest;
  // non-A letters: F L L F at word positions 1,2,4,5
  const nonA = [1, 2, 4, 5];
  const aPos = [0, 3, 6];
  const aGap = [0, 2, 4];
  const chime = l(2, 0.93);
  return (
    <>
      {nonA.map((wi, k) => <Tile key={k} ch={word[wi]} x={w7(wi) + (LX[k] - w7(wi)) * open} y={Y} />)}
      {aPos.map((wi, k) => {
        const tx = G[aGap[k]];
        return <Tile key={k} ch="A" x={w7(wi) + (tx - w7(wi)) * open} y={Y - 105 * lift} s={1 - 0.3 * lift} />;
      })}
      {aGap.map((g) => <Slot key={g} x={G[g]} y={Y} o={open} kind="lit" />)}
      <Chip x={960} y={420} color={C.violet} size={50} start={l(1, 0.4)} end={l(2)}>one row + one set of gaps = counted once</Chip>
      <Eq x={960} y={420} left="30 + 18 =" right="48" size={96} start={l(2, 0)} reveal={l(2, 0.78)} />
      <Choices x={540} y={485} start={0} green={l(2, 0.9)} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Strip mL={1} mR={1} />
    </>
  );
};

const SolLoose: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const cards = 1 - ease(f, l(1), 8);
  const word = 'ALLFAFA';
  return (
    <>
      <div style={{ opacity: cards }}>
        <div style={{ position: 'absolute', left: 360, top: 230, width: 480, height: 220, borderRadius: 32, background: C.card, border: `6px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.red, ...fadeUp(f, l(0, 0.05)) }}>AA ✗</div>
        <div style={{ position: 'absolute', left: 1080, top: 230, width: 480, height: 220, borderRadius: 32, background: C.card, border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: C.muted, opacity: 0.45 * ease(f, l(0, 0.4), 10) }}>LL ✗</div>
        <Chip x={1320} y={520} color={C.muted} size={48} start={l(0, 0.55)}>later</Chip>
        <Lbl x={600} y={560} size={48} color={C.ink} start={l(0, 0.15)}>A tiles apart</Lbl>
      </div>
      <Board xl={400} xr={940} hy={290} ry={400} step={95} s={0.7} hs={46} oL={ease(f, l(1, 0.05), 10) * (1 - ease(f, l(2), 8))} oR={ease(f, l(1, 0.1), 10) * (1 - ease(f, l(2), 8))} mL={ease(f, l(1, 0.4), 10)} mR={ease(f, l(1, 0.5), 10)} mtR="× 10" />
      <div style={{ opacity: ease(f, l(1, 0.45), 10) * (1 - ease(f, l(2), 8)) }}><TexC x={1600} y={500} tex="6 \times 10 = 60" size={84} start={l(1, 0.65)} end={l(2)} /></div>
      <div style={{ opacity: ease(f, l(2, 0.1), 10) }}>
        <Word word={word} cx={960} y={300} />
        <Bracket x1={w7(1) - 70} x2={w7(2) + 70} y={300 + 74} o={ease(f, l(2, 0.4), 10)} />
      </div>
      <Chip x={960} y={510} color={C.violet} size={72} start={l(2, 0.55)}>60 = good + bad</Chip>
    </>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 330; // clear of the chapter pill
  const l = (i: number, t = 0) => L(scene, i, t);
  const snap = mv(f, [[l(0, 0.35), 0], [l(0, 0.65), 1]]);
  const lx = [LX[0] + (615 - LX[0]) * snap, LX[1] + (745 - LX[1]) * snap];
  const outline = ease(f, l(0, 0.65), 8);
  // block centre positions for rows 1,2,3 (hop in line 1)
  const hop = mv(f, [[l(1, 0.15), 0], [l(1, 0.3), 1], [l(1, 0.45), 1], [l(1, 0.6), 2]]);
  const bcx = 680 + (1030 - 680) * Math.min(1, hop) + (1310 - 1030) * Math.max(0, hop - 1);
  const dxb = bcx - 680;
  // F positions: base F at 1030, 1310; row2: F at 680, F at 1310; row3: F 680, F 1030
  const f1 = hop <= 1 ? 1030 + (680 - 1030) * hop : 680;
  const f2 = hop <= 1 ? 1310 : 1310 + (1030 - 1310) * (hop - 1);
  const rowsList = ['LLFF', 'FLLF', 'FFLL'];
  const glue = f >= l(0) ? 1 : 0;
  void glue;
  const gO = ease(f, l(2), 10) * (1 - ease(f, l(4, 0.0), 8) * 0);
  const empt = Math.min(3, Math.max(0, Math.floor(mv(f, [[l(3, 0.15), 0], [l(3, 0.2), 0.5], [l(3, 0.85), 3.99]]))));
  // step the X: 1st gap at 0.15, then every ~0.2
  const stepIdx = f < l(3, 0.15) ? -1 : Math.min(3, Math.floor((f - l(3, 0.15)) / ((l(3, 0.85) - l(3, 0.15)) / 4)));
  void empt;
  const gaps = [470, 890, 1170, 1450];
  const hopF = f >= l(1, 0.6) ? 1 : 0;
  void hopF;
  const bounce = mv(f, [[l(2, 0.35), 0], [l(2, 0.5), 1], [l(2, 0.62), 0]]);
  const inRow = f < l(1) ? 0 : 1;
  void inRow;
  return (
    <>
      {/* the glued row (static order for lines 0,2,3,4; hopping in line 1) */}
      {f < l(1) ? (
        <>
          <Tile ch="L" x={lx[0]} y={Y} />
          <Tile ch="L" x={lx[1]} y={Y} />
          <Tile ch="F" x={1030} y={Y} />
          <Tile ch="F" x={1310} y={Y} />
        </>
      ) : f < l(2) ? (
        <>
          <Tile ch="L" x={bcx - 65} y={Y} />
          <Tile ch="L" x={bcx + 65} y={Y} />
          <Tile ch="F" x={f1} y={Y} />
          <Tile ch="F" x={f2} y={Y} />
        </>
      ) : (
        <>
          <Tile ch="L" x={615} y={Y} />
          <Tile ch="L" x={745} y={Y} />
          <Tile ch="F" x={1030} y={Y} />
          <Tile ch="F" x={1310} y={Y} />
        </>
      )}
      <div style={{ position: 'absolute', left: (f < l(1) || f >= l(2) ? 680 : bcx) - 138, top: Y - 78, width: 276, height: 156, borderRadius: 26, border: `6px solid ${C.violet}`, boxSizing: 'border-box', opacity: outline }} />
      {/* line 1: the three rows */}
      {rowsList.map((w, i) => <div key={i} style={{ opacity: ease(f, l(1, 0.3 + 0.28 * i), 8) * (1 - ease(f, l(2), 8)) }}><Word word={w} cx={640} y={465 + 75 * i} s={0.5} pitch={66} /></div>)}
      <Chip x={1280} y={510} color={C.violet} size={72} start={l(1, 0.7)} end={l(2)}>3 rows</Chip>
      {/* line 2: gaps and the bouncing A */}
      {gaps.map((x, i) => <Slot key={i} x={x} y={Y} kind={f >= l(3) && stepIdx === i ? 'x' : 'lit'} o={gO * (f >= l(3) && stepIdx === i ? 1 : 0.75)} />)}
      {f < l(3) && <Tile ch="A" x={900 - 210 * bounce} y={178 + 30 * bounce} s={0.7} o={ease(f, l(2, 0.2), 8) * (1 - ease(f, l(3), 6))} />}
      <Chip x={680} y={Y + 150} color={C.red} solid size={44} start={l(2, 0.55)} end={l(3)}>glued ✗</Chip>
      {/* line 3: A tiles in the other three gaps */}
      {f >= l(3) && gaps.map((x, i) => (i === stepIdx ? null : <Tile key={i} ch="A" x={x} y={Y} o={ease(f, l(3, 0.1), 8) * (1 - ease(f, l(4, 0.9), 8) * 0)} s={1} />))}
      <Chip x={960} y={470} color={C.violet} size={64} start={l(3, 0.85)} end={l(4)}>4 ways</Chip>
      <TexC x={760} y={480} tex="3 \times 4 = 12" size={84} start={l(4, 0.3)} />
      <Chip x={1210} y={480} color={C.red} solid size={52} start={l(4, 0.55)}>bad</Chip>
    </>
  );
};

const SolTwoTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Eq x={900} y={290} left="60 - 12 =" right="48" size={110} start={l(0, 0)} reveal={l(0, 0.75)} />
      <div style={{ ...fadeUp(f, l(0, 0.85), 10), position: 'absolute', left: 1300, top: 235 }}>
        <svg width={110} height={110} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Choices x={540} y={420} start={0} green={l(0, 0.85)} />
      <Sequence from={l(0, 0.9)} layout="none"><Audio src={CHIME} volume={0.2} /></Sequence>
      <div style={{ position: 'absolute', left: 360, top: 600, width: 1200, ...fadeUp(f, l(1, 0.3)), background: C.card, borderRadius: 28, padding: '24px 40px', border: `5px solid ${C.violet}`, fontSize: 64, fontWeight: 900, textAlign: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.10)' }}>
        Few bad ones? <span style={{ color: C.violet }}>Take them away.</span>
      </div>
    </>
  );
};

const TCard: React.FC<{ x: number; y: number; head: string; start: number; children: React.ReactNode }> = ({ x, y, head, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 300, borderRadius: 28, background: C.card, border: `6px solid ${C.red}`, boxSizing: 'border-box', ...fadeUp(f, start), boxShadow: '0 8px 28px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'absolute', left: 30, top: -30, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 46, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const sign = ease(f, l(3, 0.55), 10);
  return (
    <>
      <TCard x={80} y={165} head="Choice A" start={l(0)}>
        <TexC x={300} y={110} tex="3 \times 10 = 30" size={64} start={l(0, 0.05)} />
        <div style={{ position: 'absolute', left: 80, top: 190, opacity: ease(f, l(0, 0.3), 10) }}>
          <Word word="LLFF" cx={140} y={30} s={0.4} pitch={54} />
        </div>
        <div style={{ position: 'absolute', left: 80, top: 190 }}>
          <Bracket x1={33} x2={139} y={58} o={ease(f, l(0, 0.3), 10)} />
        </div>
        <div style={{ position: 'absolute', left: 430, top: 180, opacity: ease(f, l(0, 0.75), 10) }}>
          <Tile ch="L" x={60} y={50} s={0.45} /><Tile ch="A" x={130} y={50} s={0.45} glow={C.green} /><Tile ch="L" x={200} y={50} s={0.45} />
        </div>
        <Lbl x={640} y={90} size={40} color={C.red} start={l(0, 0.3)} w={400}> </Lbl>
      </TCard>
      <TCard x={980} y={165} head="Choice D" start={l(1)}>
        <TexC x={330} y={110} tex="6 \times 10 = 60" size={64} start={l(1, 0.05)} />
        <div style={{ position: 'absolute', left: 140, top: 165, opacity: ease(f, l(1, 0.4), 10) }}><Word word="ALLFAFA" cx={310} y={50} s={0.42} pitch={62} /></div>
        <div style={{ position: 'absolute', left: 140, top: 165, opacity: ease(f, l(1, 0.5), 10) }}><Bracket x1={159} x2={275} y={80} /></div>
      </TCard>
      <TCard x={80} y={500} head="Choice B" start={l(2)}>
        <TexC x={300} y={100} tex="6 \times 6 = 36" size={64} start={l(2, 0.05)} />
        <div style={{ position: 'absolute', left: 60, top: 190, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, l(2, 0.35), 10) }}>
          L tiles apart: <span style={{ color: C.red, textDecoration: 'line-through', textDecorationThickness: 6, opacity: 1 - 0.4 * ease(f, l(2, 0.65), 8) }}>× 6</span>
          <span style={{ color: C.green, marginLeft: 18, opacity: ease(f, l(2, 0.7), 8) }}>× 10</span>
        </div>
      </TCard>
      <TCard x={980} y={500} head="Choice E" start={l(3)}>
        <div style={{ position: 'absolute', left: 0, top: 60, width: 860, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, whiteSpace: 'nowrap' }}>
          <Tex tex="60" size={72} />
          <span style={{ position: 'relative', display: 'inline-block', width: 70, height: 80 }}>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - sign }}><Tex tex="+" size={72} /></span>
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sign }}><Tex tex="+" size={72} color={C.red} /></span>
            <span style={{ position: 'absolute', left: 6, right: 6, top: 38, height: 8, borderRadius: 4, background: C.red, opacity: sign, transform: 'rotate(-20deg)' }} />
          </span>
          <Tex tex="12 = 72" size={72} />
        </div>
        <Lbl x={430} y={250} size={48} color={C.green} start={l(3, 0.6)} w={760}>take them away: − 12</Lbl>
      </TCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const word = 'FREEZER';
  const cnt: Record<string, number> = { E: 0, R: 0, F: 0, Z: 0 };
  const pile: Record<string, number[]> = { E: [320, 460, 600], R: [800, 940], F: [1140], Z: [1320] };
  const s0 = L(scene, 0, 0.45), s1 = L(scene, 0, 0.8);
  const lab = ease(f, s1, 10);
  return (
    <>
      {word.split('').map((ch, i) => {
        const px = pile[ch][cnt[ch]++];
        return <Tile key={i} ch={ch} x={mv(f, [[s0, w7(i)], [s1, px]])} y={Y} />;
      })}
      {[['E × 3', 460], ['R × 2', 870], ['F × 1', 1140], ['Z × 1', 1320]].map(([t, x]) => <Lbl key={t as string} x={x as number} y={420} size={52} start={s1} w={260}>{t}</Lbl>)}
      <div style={{ opacity: ease(f, L(scene, 1), 12) }}><VCard x={210} y={500} w={1500} size={52} /></div>
      <div style={{ display: 'none', opacity: lab }} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  // R R F Z tile positions per phase
  const closed = [750, 890, 1030, 1170];
  const glued = [615, 745, 1030, 1310];
  const open1 = [LX[0], LX[1], LX[2], LX[3]]; // R R F Z
  const open2 = [LX[0], LX[2], LX[1], LX[3]]; // R F R Z (x per tile: R,R,F,Z -> R at 540, R at 1100, F at 820, Z 1380)
  const word4 = 'RRFZ';
  const x = (i: number) => {
    if (i === 1) return mv(f, [[l(2, 0.1), closed[1]], [l(2, 0.4), glued[1]], [l(3, 0), glued[1]], [l(3, 0.2), open2[1]], [l(4, 0), open2[1]], [l(4, 0.2), open1[1]]]);
    if (i === 0) return mv(f, [[l(2, 0.1), closed[0]], [l(2, 0.4), glued[0]], [l(3, 0), glued[0]], [l(3, 0.2), open2[0]]]);
    return mv(f, [[l(2, 0.1), closed[i]], [l(2, 0.4), glued[i]], [l(3, 0), glued[i]], [l(3, 0.2), open2[i]], [l(4, 0), open2[i]], [l(4, 0.2), open1[i]]]);
  };
  const eTray = [1620, 1730, 1840];
  const eGap3 = [0, 2, 4];
  const eGap4 = [0, 1, 3];
  const e = (k: number) => {
    const xx = mv(f, [[l(3, 0.15), eTray[k]], [l(3, 0.5 + 0.1 * k), G[eGap3[k]]], [l(4, 0), G[eGap3[k]]], [l(4, 0.25), G[eGap4[k]]]]);
    return xx;
  };
  const trayO = (k: number) => ease(f, l(0, 0.1 * k), 8);
  return (
    <>
      <Lbl x={1730} y={380} size={44} color={C.muted} start={l(0, 0.2)} end={l(3, 0.15)}>set aside</Lbl>
      {/* open-row gap slots for lines 3, 4 */}
      {G.map((g, i) => <Slot key={i} x={g} y={Y} o={0.6 * ease(f, l(3, 0.1), 8) * (1 - ease(f, l(5), 8))} kind="lit" />)}
      {[0, 1, 2].map((k) => (
        <Tile key={k} ch="E" x={e(k)} y={Y} s={mv(f, [[l(3, 0.15), 0.65], [l(3, 0.5 + 0.1 * k), 1]])} o={trayO(k) * (f >= l(5) ? 0.85 : 1)} />
      ))}
      {word4.split('').map((ch, i) => <Tile key={i} ch={ch} x={x(i)} y={Y + 0} />)}
      {f >= l(2) && f < l(3) && <div style={{ position: 'absolute', left: 680 - 138 + 0, top: Y - 78, width: 276, height: 156, borderRadius: 26, border: `6px solid ${C.violet}`, boxSizing: 'border-box', opacity: ease(f, l(2, 0.4), 8) }} />}
      <TexC x={960} y={420} tex="4 \times 3 \times 2 \times 1 = 24" start={l(1, 0.1)} end={l(2)} />
      <TexC x={960} y={510} tex="24 \div 2 = 12" start={l(1, 0.65)} end={l(2)} />
      <TexC x={760} y={410} tex="3 \times 2 \times 1 = 6" start={l(2, 0.3)} end={l(3)} />
      <Chip x={1200} y={410} color={C.red} size={52} start={l(2, 0.45)} end={l(3)}>touch</Chip>
      <TexC x={760} y={520} tex="12 - 6 = 6" start={l(2, 0.75)} end={l(3)} />
      <Chip x={1200} y={520} color={C.green} size={52} start={l(2, 0.8)} end={l(3)}>apart</Chip>
      <Chip x={420} y={500} color={C.violet} size={56} start={l(3, 0.45)} end={l(4)}>10 ways</Chip>
      <TexC x={1300} y={500} tex="6 \times 10 = 60" start={l(3, 0.7)} end={l(4)} />
      <div style={{ position: 'absolute', left: G[1] - 20, top: Y - 128, opacity: ease(f, l(4, 0.1), 10) * (1 - ease(f, l(5), 8)) }}>
        <svg width={40} height={46} viewBox="0 0 40 46"><rect x={4} y={20} width={32} height={24} rx={5} fill="#0a8f61" /><path d="M10 20 V13 a10 10 0 0 1 20 0 V20" stroke="#0a8f61" strokeWidth={5} fill="none" /></svg>
      </div>
      <Chip x={420} y={500} color={C.green} size={56} start={l(4, 0.5)} end={l(5)}>6 ways</Chip>
      <TexC x={700} y={400} tex="6 \times 6 = 36" size={84} start={l(5, 0.1)} />
      <Eq x={760} y={520} left="60 + 36 =" right="96" size={96} start={l(5, 0.4)} reveal={l(5, 0.87)} />
      <div style={{ position: 'absolute', left: 1500, top: 470, opacity: ease(f, l(5, 0.92), 8), transform: `scale(${0.7 + 0.3 * ease(f, l(5, 0.92), 10)})` }}>
        <div style={{ width: 200, height: 200, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>96</div>
      </div>
      <Sequence from={l(5, 0.98)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const yA = 270, yB = 560;
  return (
    <>
      <OpenRow word="LFLF" y={yA} />
      {[0, 1, 2, 3, 4].map((g) => <Slot key={g} x={G[g]} y={yA} o={0.5 * (1 - ease(f, l(0, 0.15 + 0.2 * (g / 2) + 0.2), 8) * (g % 2 === 0 ? 1 : 0))} kind="lit" />)}
      {[0, 2, 4].map((g, k) => { const d = drop(f, l(0, 0.25 + 0.2 * k)); return <Tile key={g} ch="A" x={G[g]} y={yA + d.y} o={d.o} />; })}
      <div style={{ opacity: ease(f, l(1), 10) }}>
        <OpenRow word="LLFF" y={yB} />
        {[0, 2, 3, 4].map((g) => <Slot key={g} x={G[g]} y={yB} o={0.5} kind="lit" />)}
        <Bracket x1={LX[0] - 72} x2={LX[1] + 72} y={yB + 74} color={ease(f, l(1, 0.5), 8) > 0.5 ? C.green : C.red} />
        <Tile ch="A" x={G[1]} y={yB - (1 - ease(f, l(1, 0.4), 14)) * 130} o={ease(f, l(1, 0.35), 8)} glow={ease(f, l(1, 0.6), 8) > 0.5 ? C.green : undefined} />
      </div>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rows': SolRows,
  'sol1-gaps': SolGaps,
  'sol1-rescue': SolRescue,
  'sol1-total': SolTotal,
  'sol2-loose': SolLoose,
  'sol2-glue': SolGlue,
  'sol2-total': SolTwoTotal,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" font={NUNITO} /> : null;

/** Thumb: L L F F with a red bracket under the L pair, one green A tile hovering to the side (not over the gap). No numbers. */
export const Thumb: React.FC = () => {
  const z = 150, p = 162, x0 = 56 + z / 2 + 10;
  const rowY = 420;
  const tx = (i: number) => x0 + p * i;
  const T = (ch: string, x: number, y: number, rot = 0) => (
    <div key={`${ch}${x}`} style={{ position: 'absolute', left: x - z / 2, top: y - z / 2, width: z, height: z, borderRadius: 28, background: TCOL[ch].bg, color: TCOL[ch].fg, fontSize: 104, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg)`, boxShadow: '0 8px 22px rgba(30,40,80,0.22)', lineHeight: 1 }}>{ch}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Toss This', <span key="r" style={{ color: C.red }}>Row?</span>]}>
      <div style={{ position: 'relative', width: 720, height: 640, marginLeft: -40 }}>
        {T('A', tx(3), 150, 10)}
        {T('L', tx(0), rowY)}{T('L', tx(1), rowY)}{T('F', tx(2), rowY)}{T('F', tx(3), rowY)}
        <div style={{ position: 'absolute', left: tx(0) - z / 2, top: rowY + z / 2 + 14, width: p + z, height: 30, borderBottom: `12px solid ${C.red}`, borderLeft: `12px solid ${C.red}`, borderRight: `12px solid ${C.red}`, borderRadius: '0 0 18px 18px', boxSizing: 'border-box' }} />
      </div>
    </ThumbFrame>
  );
};
