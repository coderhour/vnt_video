import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-only-one-twin-pair';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------------------------------------------------------------- geometry (brief.md)
const Y = 400;
const rx = (i: number) => 660 + 120 * i; // finished six-tile row
const c4 = [780, 900, 1020, 1140]; // closed four-tile row
const OX = [450, 790, 1130, 1470]; // open row tile centres
const GX = [280, 620, 960, 1300, 1640]; // gap centres
const PARK = { x: 1650, y: 270 };
const L = at;

/** Centres of a closed row of pieces ('AA' = glued block, 220 wide), 10 px apart, centred on cx. */
const lay = (pieces: string[], cx = 960) => {
  const w = pieces.map((p) => 110 * p.length);
  const total = w.reduce((a, b) => a + b, 0) + 10 * (pieces.length - 1);
  let x = cx - total / 2;
  return w.map((wi) => { const c = x + wi / 2; x += wi + 10; return c; });
};

const mv = (f: number, ks: [number, number][]) => {
  const fr: number[] = [];
  ks.forEach(([t]) => fr.push(fr.length && t <= fr[fr.length - 1] ? fr[fr.length - 1] + 1 : t));
  return interpolate(f, fr, ks.map((k) => k[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};
const vis = (f: number, s: number, e?: number, d = 10) => ease(f, s, d) * (e == null ? 1 : 1 - ease(f, e, d));

// ---------------------------------------------------------------- tiles
const TCOL: Record<string, { bg: string; fg: string }> = {
  A: { bg: C.primary, fg: '#fff' }, B: { bg: C.violet, fg: '#fff' }, C: { bg: C.amber, fg: '#3b2a00' },
  T: { bg: C.primary, fg: '#fff' }, O: { bg: C.violet, fg: '#fff' }, M: { bg: '#8a91a0', fg: '#fff' }, a: { bg: '#8a91a0', fg: '#fff' },
};

const Tile: React.FC<{ ch: string; x: number; y: number; z?: number; o?: number; glow?: string; lift?: number }> = ({ ch, x, y, z = 110, o = 1, glow, lift = 0 }) => (
  <div style={{
    position: 'absolute', left: x - z / 2, top: y - z / 2 - lift, width: z, height: z, borderRadius: z * 0.18, background: TCOL[ch].bg, color: TCOL[ch].fg,
    fontSize: z * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, lineHeight: 1,
    boxShadow: glow ? `0 0 0 6px ${glow}, 0 6px 16px rgba(30,40,80,0.18)` : '0 5px 14px rgba(30,40,80,0.16)',
  }}>{ch.toUpperCase()}</div>
);

/** Glued block: two tiles with no space and one thick shared outline (220 px at z = 110). */
const Block: React.FC<{ ch: string; x: number; y: number; z?: number; o?: number; ring?: number; lift?: number }> = ({ ch, x, y, z = 110, o = 1, ring = 1, lift = 0 }) => (
  <>
    <Tile ch={ch} x={x - z / 2} y={y} z={z} o={o} lift={lift} />
    <Tile ch={ch} x={x + z / 2} y={y} z={z} o={o} lift={lift} />
    <div style={{ position: 'absolute', left: x - z - 5, top: y - z / 2 - 5 - lift, width: 2 * z + 10, height: z + 10, borderRadius: z * 0.22, border: `${Math.max(4, z * 0.07)}px solid ${TCOL[ch].bg === C.primary ? '#0a8f61' : TCOL[ch].bg === C.amber ? '#b87400' : '#5a44d6'}`, boxSizing: 'border-box', opacity: o * ring }} />
  </>
);

/** A row of pieces; 'AA' style pieces are blocks. */
const Pieces: React.FC<{ pieces: string[]; xs?: number[]; y?: number; z?: number; o?: number; ring?: number }> = ({ pieces, xs, y = Y, z = 110, o = 1, ring = 1 }) => {
  const p = xs ?? lay(pieces);
  return <>{pieces.map((s, i) => (s.length === 2 ? <Block key={i} ch={s[0]} x={p[i]} y={y} z={z} o={o} ring={ring} /> : <Tile key={i} ch={s} x={p[i]} y={y} z={z} o={o} />))}</>;
};

const Slot: React.FC<{ x: number; y: number; o?: number; kind?: 'dash' | 'lit' | 'x'; w?: number }> = ({ x, y, o = 1, kind = 'dash', w = 220 }) => {
  const col = kind === 'lit' ? C.primary : kind === 'x' ? '#8a91a0' : '#b3b9c8';
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y - 55, width: w, height: 110, borderRadius: 22, opacity: o, boxSizing: 'border-box', border: `5px ${kind === 'x' ? 'solid' : 'dashed'} ${col}`,
      background: kind === 'x' ? 'rgba(138,145,160,0.18)' : kind === 'lit' ? 'rgba(12,194,129,0.16)' : 'transparent', color: '#8a91a0', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{kind === 'x' ? '✗' : ''}</div>
  );
};

/** Arc over a pair of neighbouring tiles (centres x1 < x2). */
const Arc: React.FC<{ x1: number; x2: number; y?: number; z?: number; color?: string; o?: number; label?: string }> = ({ x1, x2, y = Y, z = 110, color = C.red, o = 1, label }) => (
  <>
    <div style={{ position: 'absolute', left: x1 - z / 2, top: y - z / 2 - 38, width: x2 - x1 + z, height: 28, borderTop: `8px solid ${color}`, borderLeft: `8px solid ${color}`, borderRight: `8px solid ${color}`, borderRadius: '16px 16px 0 0', opacity: o, boxSizing: 'border-box' }} />
    {label && <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 150, top: y - z / 2 - 38 - 54, width: 300, textAlign: 'center', fontSize: 40, fontWeight: 900, color, opacity: o }}>{label}</div>}
  </>
);

const Chip: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string; solid?: boolean; size?: number; start?: number; end?: number; rot?: number }> = ({ x, y, children, color = C.ink, solid, size = 52, start = 0, end, rot = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${0.9 + 0.1 * o})`, opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900,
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

const Eq: React.FC<{ x: number; y: number; left: string; right: string; size?: number; start: number; reveal: number; end?: number }> = ({ x, y, left, right, size = 84, start, reveal, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12), r = ease(f, reveal, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <Tex tex={left} size={size} />
      <span style={{ opacity: r, transform: `scale(${0.8 + 0.2 * r})` }}><Tex tex={right} size={size} color={C.green} /></span>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; children: React.ReactNode; size?: number; color?: string; start?: number; end?: number; w?: number }> = ({ x, y, children, size = 48, color = C.ink, start = 0, end, w = 600 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - w / 2, top: y - size / 2 - 6, width: w, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: vis(f, start, end), whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------------------------------------------------------------- question card & choices
const Hl: React.FC<{ on: number; color: string; children: React.ReactNode }> = ({ on, color, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: `linear-gradient(${color},${color}) no-repeat 0 88% / ${ease(f, on, 12) * 100}% 38%` }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; marks?: [number, number]; variant?: boolean }> = ({ x, y, w, size = 48, marks = [9999, 9999], variant }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '24px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', ...fadeUp(f, 0) }}>
      {variant ? 'How many distinct arrangements of the word TOMATO have ' : 'How many distinct arrangements of the letters A, A, B, B, C, C have '}
      <Hl on={marks[0]} color="rgba(245,159,10,0.4)">exactly one pair</Hl> of identical letters <Hl on={marks[1]} color="rgba(123,97,255,0.3)">next to each other</Hl>?
    </div>
  );
};

const CH = ['18', '30', '36', '48', '54'];
const Choices: React.FC<{ x: number; y: number; start?: number; pulse?: (i: number) => number; green?: number }> = ({ x, y, start = 0, pulse, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const g = i === 2 && green != null ? ease(f, green, 8) : 0;
        const pl = pulse ? Math.max(0, 1 - Math.abs(f - pulse(i) - 6) / 8) : 0;
        const fu = fadeUp(f, start + i * 3, 10);
        return (
          <div key={i} style={{
            ...fu, background: g > 0 ? `rgba(33,196,93,${0.15 + 0.2 * g})` : C.card, borderRadius: 18, padding: '12px 28px', fontSize: 52, fontWeight: 800,
            border: `4px solid ${g > 0 ? C.green : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: g > 0 ? '#12803a' : C.ink,
            transform: `${(fu.transform as string) ?? ''} scale(${1 + 0.12 * pl})`,
          }}>
            <span style={{ color: g > 0 ? C.green : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{g > 0.5 && <span style={{ color: C.green, marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- six-row board
const COLS = [['BCBC', 'CBCB'], ['BCCB', 'CBBC'], ['BBCC', 'CCBB']];
const HEADS = ['no pair touches', 'one pair touches', 'two pairs touch'];
const HCOL = [C.primary, C.amber, C.red];
const TOT = ['10', '2', '0'];
const Board: React.FC<{ cx: number[]; hy: number; ry: number; step: number; s: number; hs?: number; o?: number[]; rowO?: (c: number, r: number) => number; tot?: number[]; heads?: number }> = ({ cx, hy, ry, step, s, hs = 44, o = [1, 1, 1], rowO, tot = [0, 0, 0], heads = 1 }) => {
  const z = 110 * s, p = z + 8 * s;
  return (
    <>
      {COLS.map((rows, c) => (
        <div key={c}>
          <div style={{ position: 'absolute', left: cx[c] - 300, top: hy - hs, width: 600, textAlign: 'center', fontSize: hs, fontWeight: 900, color: HCOL[c] === C.amber ? '#b87400' : HCOL[c], opacity: o[c] * heads }}>{HEADS[c]}</div>
          {rows.map((w, r) => (
            <div key={r} style={{ opacity: o[c] * (rowO ? rowO(c, r) : 1) }}>
              {w.split('').map((ch, i) => <Tile key={i} ch={ch} x={cx[c] + p * (i - 1.5)} y={ry + step * r} z={z} />)}
            </div>
          ))}
          <div style={{ position: 'absolute', left: cx[c] + 2 * p + 8, top: ry - 28, fontSize: Math.max(48, 60 * s), fontWeight: 900, color: HCOL[c] === C.amber ? '#b87400' : HCOL[c], opacity: o[c] * tot[c], whiteSpace: 'nowrap' }}>{TOT[c]}</div>
        </div>
      ))}
    </>
  );
};
const Strip: React.FC<{ o?: number[]; tot?: number[]; rowO?: (c: number, r: number) => number }> = (p) => <Board cx={[440, 960, 1480]} hy={640} ry={706} step={62} s={0.46} hs={40} {...p} />;

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1);
  const arcs = [[0, 1], [2, 3], [4, 5]];
  return (
    <>
      <div style={{ opacity: ease(f, l1, 10) }}><QCard x={100} y={135} w={1720} size={50} marks={[L(scene, 1, 0.2), L(scene, 1, 0.6)]} /></div>
      {'AABBCC'.split('').map((ch, i) => <Tile key={i} ch={ch} x={rx(i)} y={Y + 100} />)}
      <div style={{ position: 'absolute', left: rx(0) + 60 - 120, top: Y + 100 - 60, width: 240, height: 120, borderRadius: 24, border: '8px solid #0a8f61', boxSizing: 'border-box', opacity: 1 - ease(f, l1, 10) }} />
      <Chip x={rx(0) + 60} y={Y - 150} color={C.violet} size={72} start={2} end={l1}>30?</Chip>
      <Chip x={rx(0) + 250} y={Y - 150} color={C.red} solid size={60} start={L(scene, 0, 0.55)} end={l1} rot={-8}>trap</Chip>
      {arcs.map(([a, b], k) => <Arc key={k} x1={rx(a)} x2={rx(b)} y={Y + 100} o={ease(f, l1 + 6 + 22 * k, 8)} />)}
      <Lbl x={960} y={Y + 250} size={56} color={C.red} start={l1 + 20} w={1200}>every pair touches</Lbl>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={100} y={135} w={1720} size={50} marks={[L(scene, 1, 0.2), L(scene, 1, 0.6)]} />
      <div style={{ opacity: ease(f, L(scene, 0), 12) }}>{'AABBCC'.split('').map((ch, i) => <Tile key={i} ch={ch} x={rx(i)} y={480} z={96} />)}</div>
      <Choices x={540} y={620} start={L(scene, 0)} pulse={(i) => L(scene, 2, 0.1 + 0.16 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const y1 = 330, y2 = 580;
  const row1 = 'ABBCAC';
  const sw = [mv(f, [[l(1, 0.5), 0], [l(1, 0.75), 1]])][0];
  const x1 = (i: number) => (i === 0 ? rx(0) + (rx(4) - rx(0)) * sw : i === 4 ? rx(4) + (rx(0) - rx(4)) * sw : rx(i));
  const hop = (i: number) => (i === 0 || i === 4 ? Math.sin(sw * Math.PI) * 70 : 0);
  return (
    <>
      <Lbl x={960} y={110} size={52} color={C.muted} start={l(1)} w={1400}>swap them: nothing changes</Lbl>
      {row1.split('').map((ch, i) => <Tile key={i} ch={ch} x={x1(i)} y={y1} lift={hop(i)} />)}
      <Chip x={1620} y={y1} color={C.green} size={52} start={l(2, 0.35)}>1 pair ✓</Chip>
      <Arc x1={rx(1)} x2={rx(2)} y={y1} color={C.green} o={ease(f, l(2, 0.3), 8)} />
      <div style={{ opacity: ease(f, l(3), 10) }}>
        {'AABCCB'.split('').map((ch, i) => <Tile key={i} ch={ch} x={rx(i)} y={y2} />)}
        <Arc x1={rx(0)} x2={rx(1)} y={y2} o={ease(f, l(3, 0.3), 8)} />
        <Arc x1={rx(3)} x2={rx(4)} y={y2} o={ease(f, l(3, 0.45), 8)} />
      </div>
      <Chip x={1620} y={y2} color={C.red} size={52} start={l(3, 0.6)}>2 pairs ✗</Chip>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => (
  <>
    <QCard x={100} y={135} w={1200} size={46} variant={variant} />
    {!variant && <div style={{ position: 'absolute', left: 100, top: 480, display: 'flex', gap: 14 }}>{CH.map((c, i) => <div key={i} style={{ background: C.card, borderRadius: 16, padding: '8px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}><span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>{c}</div>)}</div>}
    {variant && 'TOMATO'.split('').map((ch, i) => <Tile key={i} ch={ch === 'A' ? 'a' : ch} x={230 + 120 * i} y={540} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

const CaseCard: React.FC<{ x: number; label: string; lit: number; num?: number; arrow?: number; dim?: number }> = ({ x, label, lit, num, dim = 0 }) => (
  <div style={{
    position: 'absolute', left: x - 260, top: 115, width: 520, height: 100, borderRadius: 26, boxSizing: 'border-box', background: lit > 0.5 ? 'rgba(12,194,129,0.16)' : C.card,
    border: `5px solid ${lit > 0.5 ? C.primary : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 48, fontWeight: 900, color: lit > 0.5 ? '#0a8f61' : C.muted,
    boxShadow: '0 6px 18px rgba(30,40,80,0.08)', opacity: 1 - dim,
  }}>{label}{num != null && <span style={{ color: C.ink, fontSize: 64 }}>{num}</span>}</div>
);

const SolRows: SceneComponent = ({ scene }) => {
  const PK = 320;
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ring = ease(f, l(1, 0.1), 8);
  const fly = mv(f, [[l(1, 0.3), 0], [l(1, 0.65), 1]]);
  const slide = mv(f, [[l(1, 0.5), 0], [l(1, 0.85), 1]]);
  const bx = 720 + (PARK.x - 720) * fly, by = Y + (PK - Y) * fly;
  const tilesO = 1 - ease(f, l(2, 0.02), 6);
  const spots = c4;
  const dropB = (s: number) => ease(f, s, 12);
  const swap = mv(f, [[l(3, 0.15), 0], [l(3, 0.4), 1]]);
  const b1 = spots[2] + (spots[0] - spots[2]) * swap, b2 = spots[0] + (spots[2] - spots[0]) * swap;
  const cDrop = (s: number) => ease(f, s, 12);
  return (
    <>
      {[['only A touches', 360], ['only B touches', 960], ['only C touches', 1560]].map(([t, x], i) => <CaseCard key={i} x={x as number} label={t as string} lit={i === 0 ? ease(f, l(0, 0.35), 8) : 0} dim={i === 0 ? 0 : 0.35 * ease(f, l(0, 0.35), 8)} />)}
      {/* L0/L1: the row */}
      <div style={{ opacity: tilesO }}>
        {[2, 3, 4, 5].map((i) => <Tile key={i} ch={'AABBCC'[i]} x={rx(i) + (c4[i - 2] - rx(i)) * slide} y={Y} />)}
        {fly < 1 || true ? (fly === 0 && ring < 0.01 ? (<><Tile ch="A" x={rx(0)} y={Y} /><Tile ch="A" x={rx(1)} y={Y} /></>) : <Block ch="A" x={bx} y={by} ring={ring} z={110 - 20 * fly} />) : null}
      </div>
      {f >= l(2, 0.02) && <Block ch="A" x={PARK.x} y={PK} z={90} />}
      <Lbl x={PARK.x} y={PK + 80} size={44} color={C.muted} start={l(1, 0.65)} w={400}>set aside</Lbl>
      {/* L2/L3: four blank spots */}
      {spots.map((x, i) => <Slot key={i} x={x} y={Y} w={110} o={ease(f, l(2, 0.05), 8)} />)}
      <Tile ch="B" x={spots[2]} y={Y - (1 - dropB(l(2, 0.25))) * 70} o={dropB(l(2, 0.25))} />
      <Tile ch="B" x={f < l(3) ? spots[0] : b1} y={Y - (1 - dropB(l(2, 0.5))) * 70} o={dropB(l(2, 0.5))} />
      {f >= l(3) && <Tile ch="B" x={b2} y={Y} />}
      <Chip x={spots[2]} y={Y + 130} color={C.violet} size={48} start={l(2, 0.15)} end={l(2, 0.45)}>4 choices</Chip>
      <Chip x={spots[0]} y={Y + 130} color={C.violet} size={48} start={l(2, 0.45)} end={l(3)}>3 choices</Chip>
      <TexC x={960} y={620} tex="4 \times 3 = 12" start={l(2, 0.72)} />
      <Chip x={1500} y={530} color={C.green} size={44} start={l(3, 0.4)} end={l(3, 0.8)}>same row</Chip>
      <TexC x={960} y={720} tex="12 \div 2 = 6" start={l(3, 0.5)} />
      {[1, 3].map((i, k) => <Tile key={i} ch="C" x={spots[i]} y={Y - (1 - cDrop(l(3, 0.62 + 0.14 * k))) * 70} o={cDrop(l(3, 0.62 + 0.14 * k))} />)}
    </>
  );
};

const SolApart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const big = ease(f, l(0, 0.05), 10) * (1 - ease(f, l(1), 8));
  const strip = ease(f, l(2, 0.1), 10);
  const F1 = lay(['B', 'C', 'B', 'AA', 'C']); // BCBAAC
  const tx = (i: number) => mv(f, [[l(1, 0.04), c4[i]], [l(1, 0.3), OX[i]], [l(3) - 1, OX[i]], [l(3), [F1[0], F1[1], F1[2], F1[4]][i]], [l(3, 0.35), [F1[0], F1[1], F1[2], F1[4]][i]], [l(3, 0.7), OX[i]]]);
  const rowOn = f >= l(1, 0.04);
  const hopSeq = [1, 2, 3, 0, 4];
  const hopI = Math.max(0, Math.min(4, Math.floor((f - l(1, 0.5)) / ((l(2) - l(1, 0.5)) / 5))));
  const slotO = (g: number) => (g >= 1 && g <= 3 ? ease(f, l(1, 0.32 + 0.07 * (g - 1)), 8) : ease(f, l(1, 0.58), 8));
  const l3 = f >= l(3);
  const bx = mv(f, [[l(3, 0.1), F1[3]], [l(3, 0.35), F1[3]], [l(3, 0.7), GX[3]]]);
  const by = mv(f, [[l(3, 0.5), Y], [l(3, 0.8), Y - 160]]);
  return (
    <>
      <Board cx={[400, 960, 1520]} hy={200} ry={300} step={110} s={0.72} hs={44} o={[big, big, big]} rowO={(c) => (f < l(1) ? (c === 0 ? 1 : 0.28 * ease(f, l(0, 0.1), 8) + 0.72 * (1 - ease(f, l(0, 0.1), 8))) : 1)} />
      {rowOn && (
        <>
          {[0, 1, 2, 3, 4].map((g) => <Slot key={g} x={GX[g]} y={Y} kind="lit" o={(f < l(2) ? slotO(g) : f < l(3) ? 0.5 : 0) } />)}
          {l3 && <Slot x={GX[3]} y={Y} kind="lit" o={ease(f, l(3, 0.5), 10)} />}
          {'BCBC'.split('').map((ch, i) => <Tile key={i} ch={ch} x={tx(i)} y={Y} />)}
          {f >= l(1, 0.5) && f < l(2) && <Block ch="A" x={GX[hopSeq[hopI]]} y={Y} />}
          {l3 && <Block ch="A" x={bx} y={by} />}
        </>
      )}
      <TexC x={960} y={525} tex="3 + 2 = 5" start={l(1, 0.75)} end={l(2)} />
      <TexC x={960} y={525} tex="2 \times 5 = 10" start={l(2, 0.15)} end={l(3)} />
      <Chip x={960} y={530} color={C.violet} size={52} start={l(3, 0.55)}>one row + one marked gap</Chip>
      <Strip o={[strip, 0.4 * strip, 0.4 * strip]} tot={[ease(f, l(2, 0.7), 10), 0, 0]} />
    </>
  );
};

const Y2 = 330;
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const G1 = lay(['B', 'C', 'AA', 'C', 'B']); // BCAACB
  const tx = (i: number) => { const g = [G1[0], G1[1], G1[3], G1[4]][i]; return mv(f, [[l(1, 0.05), c4[i]], [l(1, 0.3), OX[i]], [l(1, 0.62), OX[i]], [l(1, 0.88), g]]); };
  const bx = mv(f, [[l(1, 0.25), PARK.x], [l(1, 0.58), GX[2]], [l(1, 0.62), GX[2]], [l(1, 0.88), G1[2]]]);
  const by = mv(f, [[l(1, 0.25), PARK.y], [l(1, 0.58), Y2]]);
  const row2 = f >= l(2);
  const P2a = ['B', 'AA', 'C', 'C', 'B'], P2b = ['C', 'B', 'AA', 'B', 'C'];
  const swapB = ease(f, l(2, 0.45), 8);
  const A2 = lay(P2a), B2 = lay(P2b);
  return (
    <>
      {!row2 && (
        <>
          {'BCCB'.split('').map((ch, i) => <Tile key={i} ch={ch} x={f < l(1) ? c4[i] : tx(i)} y={Y2} />)}
          <Arc x1={c4[1]} x2={c4[2]} y={Y2} o={f < l(1) ? ease(f, 4, 8) : 1 - ease(f, l(1, 0.5), 8)} label="touch" />
          {f >= l(1, 0.2) && <Block ch="A" x={bx} y={by} />}
          <Chip x={1560} y={Y2} color={C.green} solid size={52} start={l(1, 0.9)}>saved ✓</Chip>
        </>
      )}
      {row2 && (
        <>
          <div style={{ opacity: 1 - swapB }}>
            <Pieces pieces={P2a} xs={A2} y={Y2} />
            <Arc x1={A2[2]} x2={A2[3]} y={Y2} />
            <Chip x={1560} y={Y2} color={C.red} solid size={52} start={l(2, 0.2)} end={l(2, 0.45)}>✗ still touch</Chip>
          </div>
          <div style={{ opacity: swapB }}>
            <Pieces pieces={P2b} xs={B2} y={Y2} />
            <Chip x={1560} y={Y2} color={C.green} solid size={52} start={l(2, 0.55)}>✓</Chip>
          </div>
          <TexC x={960} y={500} tex="1 + 1 = 2" start={l(2, 0.78)} />
        </>
      )}
      <Strip o={[1, 1, 0.3]} tot={[1, ease(f, l(2, 0.88), 10), 0]} />
    </>
  );
};

const SolStuck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const two = 1 - ease(f, l(1), 8);
  const c0 = mv(f, [[l(1), 560], [l(1, 0.15), 960]]);
  const Pa = ['B', 'AA', 'B', 'C', 'C'], Pb = ['B', 'B', 'C', 'AA', 'C'];
  const A = lay(Pa), B = lay(Pb);
  const sw = ease(f, l(1, 0.55), 8);
  return (
    <>
      {f < l(1) ? (
        <>
          {[560, 1360].map((cx, k) => (
            <div key={k}>
              {(k === 0 ? 'BBCC' : 'CCBB').split('').map((ch, i) => <Tile key={i} ch={ch} x={cx - 180 + 120 * i} y={Y2} />)}
              <Arc x1={cx - 180} x2={cx - 60} y={Y2} o={ease(f, l(0, 0.25 + 0.2 * k), 8)} />
              <Arc x1={cx + 60} x2={cx + 180} y={Y2} o={ease(f, l(0, 0.45 + 0.2 * k), 8)} />
            </div>
          ))}
        </>
      ) : (
        <>
          <div style={{ opacity: 1 - sw }}>
            <Pieces pieces={Pa} xs={A} y={Y2} />
            <Arc x1={A[3]} x2={A[4]} y={Y2} label="still touch" />
          </div>
          <div style={{ opacity: sw }}>
            <Pieces pieces={Pb} xs={B} y={Y2} />
            <Arc x1={B[0]} x2={B[1]} y={Y2} label="still touch" />
          </div>
          <TexC x={960} y={500} tex="0" size={110} color={C.red} start={l(1, 0.85)} />
        </>
      )}
      <div style={{ display: 'none' }}>{two}{c0}</div>
      <Strip o={[1, 1, 1]} tot={[1, 1, ease(f, l(1, 0.88), 10)]} />
    </>
  );
};

const CaseBig: React.FC<{ x: number; label: string; num: number; lit?: number; flash?: number; yes?: number }> = ({ x, label, num, lit = 0, flash = 0, yes = 0 }) => (
  <div style={{
    position: 'absolute', left: x - 270, top: 520, width: 540, height: 180, borderRadius: 28, boxSizing: 'border-box', background: yes > 0.5 ? 'rgba(33,196,93,0.2)' : flash > 0.5 ? 'rgba(239,67,67,0.15)' : C.card,
    border: `6px solid ${yes > 0.5 ? C.green : flash > 0.5 ? C.red : C.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.08)',
  }}>
    <div style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>{label}</div>
    <div style={{ fontSize: 80, fontWeight: 900, color: C.ink, opacity: lit, lineHeight: 1 }}>{num}</div>
  </div>
);

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const top = 1 - ease(f, l(3, 0.05), 10);
  const mx = mv(f, [[l(2, 0.05), 960], [l(2, 0.2), 360], [l(2, 0.3), 480], [l(2, 0.45), 1560], [l(2, 0.55), 1440], [l(2, 0.72), 960]]);
  const my = mv(f, [[l(2, 0.05), 380], [l(2, 0.2), 470], [l(2, 0.3), 400], [l(2, 0.45), 470], [l(2, 0.55), 400], [l(2, 0.72), 470]]);
  const fl = (a: number, b: number) => (f >= l(2, a) && f < l(2, b) ? 1 : 0);
  const chime = l(3, 0.93);
  return (
    <>
      <div style={{ opacity: top }}>
        <Board cx={[400, 960, 1520]} hy={175} ry={240} step={80} s={0.55} hs={44} tot={[1, 1, 1]} />
      </div>
      <Eq x={960} y={440} left="10 + 2 + 0 =" right="12" size={88} start={l(0, 0.1)} reveal={l(0, 0.7)} end={l(3, 0.05)} />
      <Chip x={1560} y={440} color={C.primary} size={44} start={l(0, 0.75)} end={l(3, 0.05)}>only A touches</Chip>
      <CaseBig x={360} label="only A touches" num={12} lit={ease(f, l(1, 0.15), 8)} flash={fl(0.2, 0.3)} />
      <CaseBig x={960} label="only B touches" num={12} lit={ease(f, l(1, 0.4), 8)} yes={ease(f, l(2, 0.75), 6)} />
      <CaseBig x={1560} label="only C touches" num={12} lit={ease(f, l(1, 0.65), 8)} flash={fl(0.45, 0.55)} />
      <div style={{ opacity: ease(f, l(2, 0.0), 8) * (1 - ease(f, l(2, 0.76), 4)) }}>{'ABBCAC'.split('').map((ch, i) => <Tile key={i} ch={ch} x={mx + 56 * (i - 2.5)} y={my} z={50} />)}</div>
      <div style={{ opacity: ease(f, l(2, 0.82), 6) * (1 - ease(f, l(2, 0.93), 4)) }}>{'ABBCAC'.split('').map((ch, i) => <Tile key={i} ch={ch} x={960 + 56 * (i - 2.5)} y={735} z={50} />)}</div>
      <Eq x={960} y={330} left="3 \times 12 =" right="36" size={96} start={l(3, 0.1)} reveal={l(3, 0.55)} />
      <Choices x={540} y={150} start={l(3, 0.02)} green={l(3, 0.93)} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Lbl x={960} y={810} size={48} color={C.muted} start={l(2, 0.9)} w={1400}>one touching pair, one group</Lbl>
    </>
  );
};

const SolGlue: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const P = ['AA', 'B', 'B', 'C', 'C'];
  const xs = lay(P);
  const swap = (a: number, b: number, s: number, i: number) => { const w = mv(f, [[s, 0], [s + 14, 1]]); return i === a ? xs[a] + (xs[b] - xs[a]) * w : xs[b] + (xs[a] - xs[b]) * w; };
  const hop = (s: number) => Math.sin(mv(f, [[s, 0], [s + 14, 1]]) * Math.PI) * 60;
  const sB = l(2, 0.1), sC = l(2, 0.55);
  return (
    <>
      <Block ch="A" x={xs[0]} y={Y} />
      {[1, 2].map((i) => <Tile key={i} ch="B" x={swap(1, 2, sB, i)} y={Y} lift={hop(sB)} />)}
      {[3, 4].map((i) => <Tile key={i} ch="C" x={swap(3, 4, sC, i)} y={Y} lift={hop(sC)} />)}
      <Chip x={960} y={170} color={C.violet} size={52} start={l(0, 0.55)}>good or bad, count all</Chip>
      <TexC x={960} y={560} tex="5 \times 4 \times 3 \times 2 \times 1 = 120" start={l(1, 0.35)} />
      <TexC x={960} y={650} tex="120 \div 2 = 60" start={l(2, 0.3)} />
      <TexC x={960} y={740} tex="60 \div 2 = 30" start={l(2, 0.72)} />
      <Chip x={1600} y={740} color={C.primary} size={44} start={l(2, 0.88)}>A tiles glued: 30</Chip>
    </>
  );
};

const SolBad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const P0 = ['C', 'AA', 'BB', 'C'], P1 = ['AA', 'BB', 'C', 'C'], P2 = ['AA', 'CC', 'B', 'B'];
  const x0 = lay(P0), x1 = lay(P1), x2 = lay(P2);
  const ph1 = ease(f, l(1, 0.02), 8), ph2 = ease(f, l(2, 0.02), 8);
  const o0 = 1 - ph1, o1 = ph1 * (1 - ph2), o2 = ph2;
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Pieces pieces={P0} xs={x0} ring={1} />
        <Arc x1={x0[2] - 55} x2={x0[2] + 55} y={Y} o={ease(f, l(0, 0.3), 8)} />
        <Chip x={960} y={Y + 130} color={C.red} size={48} start={l(0, 0.45)} end={l(1)}>B tiles touch too: CAABBC</Chip>
      </div>
      <div style={{ opacity: o1 }}><Pieces pieces={P1} xs={x1} /></div>
      <div style={{ opacity: o2 }}><Pieces pieces={P2} xs={x2} /></div>
      <TexC x={960} y={540} tex="4 \times 3 \times 2 \times 1 = 24" start={l(1, 0.35)} />
      <TexC x={960} y={630} tex="24 \div 2 = 12" start={l(1, 0.78)} />
      <Chip x={960} y={740} color={C.violet} size={52} start={l(1, 0.88)} end={l(2)}>A and B glued: 12</Chip>
      <Chip x={960} y={740} color={C.violet} size={52} start={l(2, 0.45)}>A and C glued: 12</Chip>
    </>
  );
};

const SolOverlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const venn = 1 - ease(f, l(4), 10);
  const fl = f >= l(0, 0.55) && f < l(0, 0.7) || f >= l(0, 0.78) && f < l(0, 0.92) ? 0.7 : 0;
  const m0 = ease(f, l(0, 0.6), 8), m1 = ease(f, l(0, 0.8), 8);
  const chime = l(3, 0.9);
  return (
    <>
      <div style={{ opacity: venn }}>
        <div style={{ position: 'absolute', left: 260, top: 140, width: 1240, height: 540, borderRadius: 32, border: `6px solid ${C.primary}`, background: 'rgba(12,194,129,0.06)', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 290, top: 152, fontSize: 52, fontWeight: 900, color: '#0a8f61' }}>A glued: 30</div>
        <div style={{ position: 'absolute', left: 520, top: 240, width: 420, height: 400, borderRadius: '50%', background: 'rgba(123,97,255,0.18)', border: `6px solid ${C.violet}`, boxSizing: 'border-box', opacity: 1 }} />
        <div style={{ position: 'absolute', left: 820, top: 240, width: 420, height: 400, borderRadius: '50%', background: 'rgba(245,159,10,0.2)', border: `6px solid ${C.amber}`, boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: 820, top: 240, width: 120, height: 400, background: `rgba(239,67,67,${fl * 0.5})`, clipPath: 'ellipse(60px 210px at 60px 210px)' }} />
        <Lbl x={640} y={440} size={48} color="#5a44d6" w={260}>B too: 12</Lbl>
        <Lbl x={1120} y={440} size={48} color="#b87400" w={260}>C too: 12</Lbl>
        <Lbl x={880} y={440} size={64} color={C.red} start={l(1, 0.5)} w={120}>6</Lbl>
        {[['AABBCC', 290, m0], ['BBAACC', 410, m1]].map(([w, y, o], k) => (
          <div key={k} style={{ opacity: (o as number) * (1 - ease(f, l(1), 8)) }}>
            {(w as string).split('').map((ch, i) => <Tile key={i} ch={ch} x={1700 + 46 * (i - 2.5)} y={y as number} z={42} />)}
          </div>
        ))}
        <div style={{ opacity: ease(f, l(1, 0.1), 8) }}>
          {['A', 'B', 'C'].map((ch, i) => <Block key={ch} ch={ch} x={1700} y={240 + 100 * i} z={46} />)}
        </div>
      </div>
      <TexC x={960} y={770} tex="3 \times 2 \times 1 = 6" size={64} start={l(1, 0.3)} end={l(2)} />
      <Eq x={960} y={770} left="30 - 12 - 12 + 6 =" right="12" size={72} start={l(2, 0.1)} reveal={l(2, 0.55)} end={l(3)} />
      <div style={{ ...fadeUp(f, l(2, 0.7), 10), opacity: ease(f, l(2, 0.7), 10) * (1 - ease(f, l(3), 8)), position: 'absolute', left: 1500, top: 722 }}>
        <svg width={96} height={96} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <TexC x={960} y={770} tex="3 \times 12 = 36" size={80} start={l(3, 0.3)} />
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.2} /></Sequence>
      <div style={{ position: 'absolute', left: 360, top: 200, width: 1200, ...fadeUp(f, l(4, 0.3)), background: C.card, borderRadius: 28, padding: '28px 40px', border: `5px solid ${C.violet}`, fontSize: 64, fontWeight: 900, textAlign: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.10)' }}>
        Too many rows to list? <span style={{ color: C.violet }}>Glue and take away.</span>
      </div>
    </>
  );
};

const TCard: React.FC<{ x: number; y: number; head: string; start: number; h?: number; color?: string; children: React.ReactNode }> = ({ x, y, head, start, h = 320, color = C.red, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 580, height: h, borderRadius: 28, background: C.card, border: `6px solid ${color}`, boxSizing: 'border-box', ...fadeUp(f, start), boxShadow: '0 8px 28px rgba(30,40,80,0.10)' }}>
      <div style={{ position: 'absolute', left: 24, top: -30, background: color, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900 }}>{head}</div>
      {children}
    </div>
  );
};
const Mini: React.FC<{ w: string; cx: number; y: number; z?: number; o?: number }> = ({ w, cx, y, z = 44, o = 1 }) => <div style={{ opacity: o }}>{w.split('').map((ch, i) => <Tile key={i} ch={ch} x={cx + (z + 6) * (i - (w.length - 1) / 2)} y={y} z={z} />)}</div>;
const miniArc = (cx: number, y: number, a: number, b: number, z = 44, color = C.red, o = 1) => {
  const p = z + 6;
  return <div style={{ position: 'absolute', left: cx + p * (a - 2.5) - z / 2, top: y - z / 2 - 20, width: p * (b - a) + z, height: 14, borderTop: `5px solid ${color}`, borderLeft: `5px solid ${color}`, borderRight: `5px solid ${color}`, borderRadius: '8px 8px 0 0', opacity: o, boxSizing: 'border-box' }} />;
};
const Tally: React.FC<{ cx: number; y: number; o: number; cross?: number }> = ({ cx, y, o, cross = 0 }) => (
  <div style={{ position: 'absolute', left: cx - 8, top: y, width: 16, height: 56, background: C.red, borderRadius: 6, opacity: o * (1 - 0.6 * cross) }}>
    <div style={{ position: 'absolute', left: -14, top: 24, width: 44, height: 7, background: C.ink, transform: 'rotate(-35deg)', opacity: cross }} />
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const X = [40, 650, 1260], Y0 = 150, Y1 = 500;
  const cr = ease(f, l(4, 0.4), 8);
  return (
    <>
      <TCard x={X[0]} y={Y0} head="Choice B" start={l(0)}>
        <Lbl x={290} y={95} size={52} start={l(0, 0.1)} w={540}>A tiles glued: 30</Lbl>
        <Mini w="AABBCC" cx={290} y={210} z={56} o={ease(f, l(0, 0.4), 8)} />
        {miniArc(290, 210, 2, 3, 56, C.red, ease(f, l(0, 0.55), 8))}{miniArc(290, 210, 4, 5, 56, C.red, ease(f, l(0, 0.7), 8))}
      </TCard>
      <TCard x={X[1]} y={Y0} head="Choice A" start={l(1)}>
        <TexC x={290} y={90} tex="30 - 12 = 18" size={56} start={l(1, 0.2)} />
        <Mini w="BAACCB" cx={290} y={195} z={56} o={ease(f, l(1, 0.55), 8)} />
        {miniArc(290, 195, 3, 4, 56, C.red, ease(f, l(1, 0.65), 8))}
        <Lbl x={290} y={272} size={40} color={C.red} start={l(1, 0.7)} w={540}>C tiles never checked</Lbl>
      </TCard>
      <TCard x={X[2]} y={Y0} head="Glue each letter" start={l(2)} color={C.violet}>
        <TexC x={290} y={90} tex="30 + 30 + 30 = 90" size={52} start={l(2, 0.1)} />
        <Lbl x={290} y={146} size={34} color={C.muted} start={l(2, 0.15)} w={540}>AA, BB, CC in turn</Lbl>
        <TexC x={290} y={212} tex="12 + 12 + 12 = 36" size={52} start={l(2, 0.55)} />
        <Lbl x={290} y={268} size={34} color={C.muted} start={l(2, 0.6)} w={540}>AA+BB, AA+CC, BB+CC</Lbl>
      </TCard>
      <TCard x={X[0]} y={Y1} head="Choice E" start={l(3)} h={340}>
        <TexC x={290} y={80} tex="90 - 36 = 54" size={56} start={l(3, 0.1)} />
        <Mini w="CAABBC" cx={290} y={162} z={56} o={ease(f, l(3, 0.55), 8)} />
        <Tally cx={228} y={206} o={ease(f, l(3, 0.7), 8)} cross={cr} />
        <Tally cx={352} y={206} o={ease(f, l(3, 0.8), 8)} />
        <TexC x={200} y={290} tex="2 - 1 = 1" size={48} color={C.red} start={l(4, 0.55)} />
        <Lbl x={440} y={290} size={36} color={C.red} start={l(4, 0.7)} w={260}>should be 0</Lbl>
      </TCard>
      <TCard x={X[1]} y={Y1} head="Choice D" start={l(5)} h={340}>
        <TexC x={290} y={80} tex="54 - 6 = 48" size={56} start={l(5, 0.1)} />
        <Mini w="AABBCC" cx={290} y={162} z={56} o={ease(f, l(5, 0.4), 8)} />
        {[0, 1, 2].map((k) => <Tally key={k} cx={290 + (k - 1) * 70} y={206} o={ease(f, l(5, 0.5 + 0.06 * k), 8)} cross={ease(f, l(5, 0.65 + 0.06 * k), 8)} />)}
        <TexC x={290} y={290} tex="3 - 3 = 0" size={48} color={C.red} start={l(5, 0.8)} />
      </TCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const word = 'TOMATO'.split('').map((c, i) => (c === 'A' ? 'a' : c));
  const pile: Record<string, number[]> = { T: [330, 470], O: [700, 840], M: [1100], a: [1330] };
  const cnt: Record<string, number> = { T: 0, O: 0, M: 0, a: 0 };
  const s0 = L(scene, 0, 0.5), s1 = L(scene, 0, 0.8);
  return (
    <>
      {word.map((ch, i) => <Tile key={i} ch={ch} x={mv(f, [[s0, rx(i)], [s1, pile[ch][cnt[ch]++]]])} y={300} />)}
      {[['T × 2', 400], ['O × 2', 770], ['M × 1', 1100], ['A × 1', 1330]].map(([t, x]) => <Lbl key={t as string} x={x as number} y={410} size={52} start={s1} w={260}>{t}</Lbl>)}
      <div style={{ opacity: ease(f, L(scene, 1), 12) }}><QCard x={210} y={510} w={1500} size={52} variant /></div>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const PK = { x: 1650, y: 215 };
  const open2 = ['O', 'M', 'O', 'a'], open1 = ['O', 'O', 'M', 'a'];
  const Gl = lay(['OO', 'M', 'a']);
  const Cl = lay(['O', 'O', 'M', 'a']);
  const phaseA = f < l(2); // O O M A closed
  const phaseB = f >= l(2) && f < l(3); // OO block + M, A
  const phaseC = f >= l(3) && f < l(4);
  const phaseD = f >= l(4) && f < l(5);
  const lit = (g: number) => (phaseC ? ease(f, l(3, 0.15 + 0.05 * g), 8) * 0.8 : 0);
  const drop = mv(f, [[l(3, 0.6), 0], [l(3, 0.85), 1]]);
  const chime = l(5, 0.92);
  const parked = (f >= l(3, 0.6) && f < l(4)) || f >= l(4, 0.3) ? 0 : 1; // the moving copy is the only T block on screen
  return (
    <>
      <Block o={(1 - ease(f, l(5), 8)) * parked} ch="T" x={mv(f, [[l(0, 0.2), 720], [l(0, 0.6), PK.x]])} y={mv(f, [[l(0, 0.2), Y], [l(0, 0.6), PK.y]])} z={mv(f, [[l(0, 0.2), 110], [l(0, 0.6), 90]])} />
      {parked > 0 && <Lbl x={PK.x} y={PK.y + 80} size={44} color={C.muted} start={l(0, 0.6)} end={l(5)} w={400}>T block</Lbl>}
      {phaseA && <Pieces pieces={['O', 'O', 'M', 'a']} xs={Cl} y={Y} />}
      {phaseB && (
        <>
          <Pieces pieces={['OO', 'M', 'a']} xs={Gl} y={Y} />
          <Chip x={1420} y={Y} color={C.red} size={48} start={l(2, 0.45)} end={l(3)}>touch</Chip>
        </>
      )}
      {phaseC && 'OMOa'.split('').map((ch, i) => <Tile key={i} ch={ch} x={OX[i]} y={Y} />)}
      {phaseD && 'OOMa'.split('').map((ch, i) => <Tile key={i} ch={ch} x={OX[i]} y={Y} />)}
      {phaseC && [0, 1, 2, 3, 4].map((g) => <Slot key={g} x={GX[g]} y={Y} kind="lit" o={lit(g)} />)}
      {phaseC && <Block ch="T" x={PK.x + (GX[2] - PK.x) * drop} y={PK.y + (Y - PK.y) * drop} z={90 + 20 * drop} o={ease(f, l(3, 0.55), 6)} />}
      {phaseD && <Slot x={GX[1]} y={Y} kind="lit" o={ease(f, l(4, 0.15), 8) * 0.8} />}
      {phaseD && <Block ch="T" x={PK.x + (GX[1] - PK.x) * ease(f, l(4, 0.3), 16)} y={PK.y + (Y - PK.y) * ease(f, l(4, 0.3), 16)} z={90 + 20 * ease(f, l(4, 0.3), 16)} />}
      <TexC x={960} y={560} tex="4 \times 3 \times 2 \times 1 = 24" start={l(1, 0.2)} end={l(2)} />
      <TexC x={960} y={650} tex="24 \div 2 = 12" start={l(1, 0.65)} end={l(2)} />
      <TexC x={760} y={560} tex="3 \times 2 \times 1 = 6" start={l(2, 0.3)} end={l(3)} />
      <Chip x={1180} y={560} color={C.red} size={48} start={l(2, 0.35)} end={l(3)}>touch</Chip>
      <TexC x={760} y={650} tex="12 - 6 = 6" start={l(2, 0.72)} end={l(3)} />
      <Chip x={1180} y={650} color={C.green} size={48} start={l(2, 0.75)} end={l(3)}>apart</Chip>
      <Lbl x={960} y={250} size={44} color={C.muted} start={l(3, 0.7)} end={l(4)} w={800}>e.g. O M T T O A</Lbl>
      <TexC x={960} y={610} tex="6 \times 5 = 30" start={l(3, 0.78)} end={l(4)} />
      <TexC x={960} y={610} tex="6 \times 1 = 6" start={l(4, 0.55)} end={l(5)} />
      <Lbl x={960} y={250} size={44} color={C.muted} start={l(4, 0.7)} end={l(5)} w={800}>e.g. O T T O M A</Lbl>
      {f >= l(5) && (
        <>
          <Chip x={420} y={250} color={C.primary} size={48} start={l(5, 0.05)}>T tiles</Chip>
          <TexC x={960} y={250} tex="30 + 6 = 36" size={80} start={l(5, 0.1)} />
          <Chip x={420} y={400} color={C.violet} size={48} start={l(5, 0.45)}>O tiles</Chip>
          <TexC x={960} y={400} tex="36" size={80} start={l(5, 0.5)} />
          <Eq x={800} y={580} left="36 + 36 =" right="72" size={100} start={l(5, 0.6)} reveal={l(5, 0.85)} />
          <div style={{ position: 'absolute', left: 1400, top: 470, opacity: ease(f, l(5, 0.88), 8), transform: `scale(${0.7 + 0.3 * ease(f, l(5, 0.88), 10)})` }}>
            <div style={{ width: 200, height: 200, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>72</div>
          </div>
        </>
      )}
      <Sequence from={chime} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <div style={{ display: 'none' }}>{open1.length}{open2.length}</div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const yA = 250, yB = 520;
  const PA = ['B', 'C', 'AA', 'B', 'C'];
  const XA = lay(PA);
  const T0 = lay(['B', 'C', 'C', 'B']);
  const T1 = lay(['B', 'C', 'AA', 'C', 'B']);
  const w = mv(f, [[l(1, 0.35), 0], [l(1, 0.7), 1]]);
  const tIdx = [0, 1, 3, 4];
  return (
    <>
      <div style={{ opacity: ease(f, 2, 10) }}><Pieces pieces={PA} xs={XA} y={yA} /></div>
      <div style={{ opacity: ease(f, l(1), 10) }}>
        {'BCCB'.split('').map((ch, i) => <Tile key={i} ch={ch} x={T0[i] + (T1[tIdx[i]] - T0[i]) * w} y={yB} />)}
        <Block ch="A" x={mv(f, [[l(1, 0.35), T1[2]]])} y={yB - (1 - w) * 130} o={ease(f, l(1, 0.25), 8)} />
        <Arc x1={T0[1]} x2={T0[2]} y={yB} color={w > 0.5 ? C.green : C.red} o={1 - w} />
      </div>
      <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rows': SolRows,
  'sol1-apart': SolApart,
  'sol1-split': SolSplit,
  'sol1-stuck': SolStuck,
  'sol1-total': SolTotal,
  'sol2-glue': SolGlue,
  'sol2-bad': SolBad,
  'sol2-overlap': SolOverlap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" font={NUNITO} /> : null;

/** Thumb: A B B C A C in six big tiles, evenly spaced, no marks. */
export const Thumb: React.FC = () => {
  const z = 104, p = 114;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Twins', <span key="r" style={{ color: C.red }}>Stick?</span>]}>
      <div style={{ position: 'relative', width: 6 * p, height: 200, marginLeft: -20 }}>
        {'ABBCAC'.split('').map((ch, i) => (
          <div key={i} style={{ position: 'absolute', left: i * p, top: 40, width: z, height: z + 40, borderRadius: 24, background: TCOL[ch].bg, color: TCOL[ch].fg, fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.22)', lineHeight: 1 }}>{ch}</div>
        ))}
      </div>
    </ThumbFrame>
  );
};
