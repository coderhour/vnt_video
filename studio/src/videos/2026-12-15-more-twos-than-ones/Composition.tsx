import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-more-twos-than-ones';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // digit 2
const VIO = '#7b61ff'; // digit 1
const RED = C.red;
const OK = C.green;
const GREYB = '#cfd5e3';
const ZBG = '#e3e6ee'; // digit 0 tile
const ZFG = '#9aa1b2';
const NAVY = '#39405a';

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const tc = (col: string, s: string | number) => String.raw`\textcolor{${col}}{${s}}`;

// ---------- primitives ----------
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const G: React.FC<{ s?: number; e?: number; to?: number; children: React.ReactNode }> = ({ s = -99, e = 1e9, to = 0, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10) * (1 - to));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};
const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;
const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);
const Pill: React.FC<{ bg: string; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ bg, size = 50, style, children }) => (
  <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);
const Ck: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={OK} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Xm: React.FC<{ size?: number }> = ({ size = 70 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);
const Box: React.FC<{ w: number; h: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ w, h, border = GREYB, bg = C.card, style, children }) => (
  <div style={{ width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 26, border: `6px solid ${border}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...style }}>{children}</div>
);
/** A box placed by its centre. */
const BoxAt: React.FC<{ x: number; y: number; w: number; h: number; border?: string; bg?: string; s?: number; e?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, border, bg, s = -99, e = 1e9, style, children }) => (
  <Fd x={x} y={y} s={s} e={e}><Box w={w} h={h} border={border} bg={bg} style={style}>{children}</Box></Fd>
);
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- dial tiles ----------
type D = 0 | 1 | 2 | 'x' | '?';
const DCOL: Record<number, { bg: string; fg: string }> = { 0: { bg: ZBG, fg: ZFG }, 1: { bg: VIO, fg: '#fff' }, 2: { bg: GRN, fg: '#fff' } };

const Tile: React.FC<{ cx: number; cy: number; size: number; d: D; p?: number; op?: number; sc?: number; glow?: boolean; ghost?: boolean; sx?: number }> = ({ cx, cy, size, d, p = 1, op = 1, sc = 1, glow = false, ghost = false, sx = 1 }) => {
  if (op < 0.003 || sc < 0.003) return null;
  const num = d === 0 || d === 1 || d === 2;
  const col = num ? DCOL[d as number] : null;
  let bg = '#fff';
  let fg = C.ink;
  let border = `4px solid ${GREYB}`;
  let text: string = String(d);
  if (col) {
    bg = `color-mix(in srgb, ${col.bg} ${Math.round(p * 100)}%, #ffffff)`;
    fg = p >= 0.5 ? col.fg : C.ink;
    border = `4px solid ${p >= 0.5 ? col.bg : GREYB}`;
  } else if (d === 'x') {
    text = '0/2';
  } else {
    fg = C.muted;
  }
  if (ghost) {
    bg = 'transparent';
    fg = 'transparent';
    border = `5px dashed ${VIO}`;
  }
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - size / 2,
        top: cy - size / 2,
        width: size,
        height: size,
        boxSizing: 'border-box',
        borderRadius: size * 0.22,
        background: bg,
        border,
        color: fg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: d === 'x' ? size * 0.4 : size * 0.58,
        fontWeight: 900,
        opacity: op,
        transform: `scale(${sc * sx}, ${sc})`,
        boxShadow: glow && col ? `0 0 ${size * 0.35}px ${col.bg}` : '0 3px 10px rgba(30,40,80,0.10)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** A row of dial tiles centred on cx. Tiles pop in one after another from frame `s` (stag frames apart). */
const Code: React.FC<{ digits: D[]; cx: number; cy: number; size: number; pitch?: number; p?: number; op?: number; s?: number; stag?: number; e?: number; glow?: boolean; ghostIdx?: number[] }> = ({
  digits, cx, cy, size, pitch = size * 1.14, p = 1, op = 1, s, stag = 4, e = 1e9, glow = false, ghostIdx = [],
}) => {
  const f = useCurrentFrame();
  const n = digits.length;
  const fade = 1 - ease(f, e, 10);
  return (
    <>
      {digits.map((d, i) => {
        const sc = s === undefined ? 1 : Math.min(1.08, pop(f, s + i * stag));
        return <Tile key={i} cx={cx + (i - (n - 1) / 2) * pitch} cy={cy} size={size} d={d} p={p} op={op * fade * (s === undefined ? 1 : Math.min(1, sc * 1.4))} sc={sc} glow={glow} ghost={ghostIdx.includes(i)} />;
      })}
    </>
  );
};
const cd = (s: string): D[] => s.split('').map((c) => Number(c) as D);

/** Lock shackle + body behind a row of n tiles. */
const Lock: React.FC<{ cx: number; cy: number; n: number; size: number; pitch: number; op?: number }> = ({ cx, cy, n, size, pitch, op = 1 }) => {
  if (op < 0.003) return null;
  const pad = size * 0.3;
  const bw = n * pitch - (pitch - size) + pad * 2;
  const bh = size + pad * 2;
  const W = bw * 0.5;
  const H = size * 0.8;
  const sw = size * 0.16;
  const ry = H * 0.62;
  return (
    <div style={{ opacity: op }}>
      <svg width={W} height={H + 4} style={{ position: 'absolute', left: cx - W / 2, top: cy - bh / 2 - H + 4 }} viewBox={`0 0 ${W} ${H + 4}`}>
        <path d={`M ${sw / 2} ${H + 4} L ${sw / 2} ${ry} A ${W / 2 - sw / 2} ${ry - sw / 2} 0 0 1 ${W - sw / 2} ${ry} L ${W - sw / 2} ${H + 4}`} stroke="#9aa3b8" strokeWidth={sw} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, borderRadius: size * 0.34, background: NAVY, boxShadow: '0 10px 30px rgba(30,40,80,0.25)' }} />
    </div>
  );
};

/** Red cross-out over a box of width w. */
const Strike: React.FC<{ cx: number; cy: number; w: number; s: number; h?: number }> = ({ cx, cy, w, s, h = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <svg width={w + 20} height={h + 20} style={{ position: 'absolute', left: cx - w / 2 - 10, top: cy - h / 2 - 10, overflow: 'visible' }}>
      <line x1={10} y1={10 + h} x2={10 + w * p} y2={10 + h - h * p} stroke={RED} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

// ---------- the 5 answer choices ----------
const CH = [887, 897, 967, 1093, 1094];
const ChoiceRow: React.FC<{ y: number; s?: number; hl?: (i: number, f: number) => number; green?: number; size?: number; sc?: number }> = ({ y, s = -99, hl, green = 1e9, size = 54 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  const gp = ease(f, green, 10);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', gap: 24, opacity: p }}>
      {CH.map((v, i) => {
        const h = hl ? hl(i, f) : 0;
        const g = i === 1 ? gp : 0;
        const border = g > 0.5 ? OK : h > 0.5 ? VIO : GREYB;
        const bg = g > 0.5 ? OK : h > 0.5 ? C.violetSoft : '#fff';
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.07 * Math.max(h, g)})`, background: bg, border: `6px solid ${border}`, color: g > 0.5 ? '#fff' : C.ink, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0.5 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ y: number; s?: number; w?: number; x?: number; size?: number; m1?: number; m2?: number; compact?: boolean }> = ({ y, s = -99, w = 1290, x = 90, size = 48, m1 = 1e9, m2 = 1e9, compact = false }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: compact ? '18px 34px' : '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.45 }}>
      How many integers <Tex tex={'n'} size={size + 4} /> with <Tex tex={'1 \\le n \\le 2186'} size={size + 4} /> have{' '}
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, m1, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>
        more digits <span style={{ color: GRN }}>2</span> than digits <span style={{ color: VIO }}>1</span>
      </span>{' '}
      when written in <span style={{ backgroundImage: `linear-gradient(${C.violetSoft}, ${C.violetSoft})`, backgroundSize: `${ease(f, m2, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, fontWeight: 800 }}>base 3</span>?
    </div>
  );
};

const PauseCountdown: React.FC<{ scene: Scene; y: number }> = ({ scene, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.66)', transformOrigin: `960px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={960} y={y} tick={TICK} />
  </div>
);

// =====================================================================================
// intro
// =====================================================================================
const TARGET = cd('2012201');
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const size = 150;
  const pitch = 172;
  const cy = 480;
  const col = ease(f, l(1, 0.12), 20);
  return (
    <AbsoluteFill>
      <Lock cx={960} cy={cy} n={7} size={size} pitch={pitch} />
      {TARGET.map((t, i) => {
        const settle = 40 + i * 14;
        const spin = f < settle;
        const d = spin ? (((Math.floor(f / 4) + i * 2 + (i % 3)) % 3) as D) : t;
        const bump = spin ? 1 : 1 + 0.12 * Math.max(0, 1 - (f - settle) / 8);
        return <Tile key={i} cx={960 + (i - 3) * pitch} cy={cy} size={size} d={d} p={spin ? 0 : col} sc={bump} glow={!spin && col > 0.5 && t !== 0} />;
      })}
      <Fd x={960} y={185} s={l(1, 0)}><Txt size={100} weight={900}>How many <span style={{ color: VIO }}>codes</span>?</Txt></Fd>
      <Fd x={960} y={720} s={l(1, 0.4)}>
        <div style={{ fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: GRN }}>2s</span> &gt; <span style={{ color: VIO }}>1s</span> <span style={{ color: C.muted }}>?</span>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// =====================================================================================
// question
// =====================================================================================
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const q = ease(f, 6, 34);
  const size = 150 + (56 - 150) * q;
  const pitch = 172 + (62 - 172) * q;
  const cx = 960 + (1650 - 960) * q;
  const cy = 480 + (270 - 480) * q;
  const win = (i: number, f2: number) => {
    const w: [number, number][] = [[l(3, 0.05), l(3, 0.36)], [l(3, 0.38), l(3, 0.68)], [l(3, 0.7), l(3, 1)], [l(4, 0.05), l(4, 0.45)], [l(4, 0.5), l(4, 1)]];
    return f2 >= w[i][0] && f2 < w[i][1] ? 1 : 0;
  };
  return (
    <AbsoluteFill>
      <Lock cx={cx} cy={cy} n={7} size={size} pitch={pitch} />
      {TARGET.map((t, i) => <Tile key={i} cx={cx + (i - 3) * pitch} cy={cy} size={size} d={t} glow={t !== 0} />)}
      <QCard y={130} s={l(0, 0.05)} m1={l(2, 0.35)} m2={l(2, 0.75)} />
      <ChoiceRow y={620} s={l(3, 0)} hl={win} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// asked
// =====================================================================================
const PV = [729, 243, 81, 27, 9, 3, 1];
const SX = (i: number) => 960 + (i - 3) * 200;
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const lockOn = ease(f, l(4, 0.1), 16);
  const hdrOut = l(4, 0.05);
  return (
    <AbsoluteFill>
      {/* place-value header + empty slots */}
      {PV.map((v, i) => (
        <Fd key={i} x={SX(i)} y={210} s={l(0, 0.12 + (6 - i) * 0.1)} e={hdrOut}><Txt size={64} weight={900} color={i === 6 ? C.ink : '#6b7385'}>{v}</Txt></Fd>
      ))}
      {PV.map((v, i) => (
        <Fd key={`s${i}`} x={SX(i)} y={430} s={l(0, 0.15 + (6 - i) * 0.1)} e={l(4, 0.6)}>
          <div style={{ width: 150, height: 150, boxSizing: 'border-box', borderRadius: 33, border: `5px dashed ${GREYB}` }} />
        </Fd>
      ))}
      <Fd x={960} y={560} s={l(0, 0.78)} e={l(1, 0)}><Pill bg={VIO} size={54}>digits: 0, 1, 2</Pill></Fd>
      {/* L2: 17 */}
      <Fd x={960} y={620} s={l(1, 0.08)} e={l(2, 0)}><T tex={'17 = 9 + 2 \\times 3 + 2'} size={80} /></Fd>
      <G s={l(1, 0.2)} e={l(2, 0.3)}>
        <Code digits={[1, 2, 2]} cx={SX(5)} cy={430} size={150} pitch={200} s={l(1, 0.3)} stag={20} />
      </G>
      <Fd x={960} y={750} s={l(1, 0.78)} e={l(2, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}><Ck size={64} /><Txt size={56} weight={800}><span style={{ color: GRN }}>two 2s</span>, <span style={{ color: VIO }}>one 1</span></Txt></div>
      </Fd>
      {/* L3: 3^7, 2186 */}
      <G s={l(2, 0.3)} e={l(3, 0)}>
        <Code digits={cd('2222222')} cx={960} cy={430} size={150} pitch={200} s={l(2, 0.4)} stag={5} />
      </G>
      <Fd x={960} y={620} s={l(2, 0.1)} e={l(3, 0)}><T tex={'3^7 = 2187'} size={84} /></Fd>
      <Fd x={960} y={730} s={l(2, 0.45)} e={l(3, 0)}><T tex={'2186 = 2222222_3'} size={84} /></Fd>
      {/* L4: leading zeros */}
      <G s={l(3, 0)}>
        <Code digits={[1, 2, 2]} cx={SX(5)} cy={430} size={150} pitch={200} />
        {range(4).map((i) => {
          const p = ease(f, l(3, 0.08 + i * 0.1), 16);
          return <Tile key={i} cx={SX(i) - (1 - p) * 420} cy={430} size={150} d={0} op={p} />;
        })}
      </G>
      <Fd x={960} y={620} s={l(3, 0.45)} e={l(4, 0)}><Pill bg="#8a91a0" size={56}>0s don't count</Pill></Fd>
      <Fd x={960} y={730} s={l(3, 0.6)} e={l(4, 0)}><T tex={'17 = 0000122_3'} size={80} /></Fd>
      {/* L5: the lock */}
      <Lock cx={960} cy={430} n={7} size={150} pitch={200} op={lockOn} />
      {lockOn > 0 && <G s={l(4, 0.1)}><Code digits={cd('0000122')} cx={960} cy={430} size={150} pitch={200} /></G>}
      <Fd x={960} y={700} s={l(4, 0.4)}><Pill bg={GRN} size={56}>count codes with more 2s than 1s</Pill></Fd>
    </AbsoluteFill>
  );
};

// =====================================================================================
// try1 / try2
// =====================================================================================
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard y={115} x={120} w={1680} size={48} compact />
    <ChoiceRow y={375} size={50} />
    <PauseCountdown scene={scene} y={640} />
  </AbsoluteFill>
);

// =====================================================================================
// Solution 1: case table
// =====================================================================================
type Cell = [string, number];
type TRow = { lab?: Cell; spots?: Cell; rest?: Cell; codes?: Cell; codesCol?: string };
const COLX = { lab: 1030, spots: 1235, rest: 1450, codes: 1685 };
const TY = (i: number) => 280 + i * 98;
const CaseTable: React.FC<{ rows: TRow[]; hs: number; hl?: { row: number; s: number; e: number }[] }> = ({ rows, hs, hl = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fd x={1400} y={175} s={hs}>
        <div style={{ display: 'flex', fontSize: 40, fontWeight: 800, color: C.muted }}>
          {(['1s', 'place 1s', 'the rest', 'codes'] as const).map((h, i) => (
            <div key={h} style={{ position: 'absolute', left: [1030, 1235, 1450, 1685][i] - 1400, transform: 'translateX(-50%)' }}>{h}</div>
          ))}
        </div>
      </Fd>
      {rows.map((r, i) => {
        const lit = hl.some((h) => h.row === i && f >= h.s && f < h.e);
        const first = Math.min(...[r.lab, r.spots, r.rest, r.codes].filter(Boolean).map((c) => (c as Cell)[1]));
        return (
          <div key={i}>
            {isFinite(first) && <BoxAt x={1400} y={TY(i)} w={880} h={86} border={lit ? GRN : GREYB} bg={lit ? C.primarySoft : '#fff'} s={first - 2} style={{ borderWidth: 4 }} />}
            {r.lab && <Fd x={COLX.lab} y={TY(i)} s={r.lab[1]}><Txt size={60} weight={900} color={VIO}>{r.lab[0]}</Txt></Fd>}
            {r.spots && <Fd x={COLX.spots} y={TY(i)} s={r.spots[1]}><Txt size={60} weight={900}>{r.spots[0]}</Txt></Fd>}
            {r.rest && <Fd x={COLX.rest} y={TY(i)} s={r.rest[1]}><Txt size={60} weight={900}>{r.rest[0]}</Txt></Fd>}
            {r.codes && <Fd x={COLX.codes} y={TY(i)} s={r.codes[1]}><Txt size={64} weight={900} color={r.codesCol ?? GRN}>{r.codes[0]}</Txt></Fd>}
          </div>
        );
      })}
    </>
  );
};

const ROW1_MINI = ['000000', '200000', '020000', '002000', '000200', '000020', '000002'];

const Sol1Few: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const LX = 500;
  const stepK = Math.min(6, Math.floor(Math.max(0, (f - l(3, 0.12)) / (scene.lines[3].frames * 0.8)) * 7));
  const stepOn = f >= l(3, 0.12);
  const rows: TRow[] = [
    { lab: ['0', l(1, 0.1)], spots: ['1', l(2, 0.3)], rest: ['127', l(2, 0.6)], codes: ['127', l(2, 0.85)] },
    { lab: ['1', l(3, 0.05)], spots: ['7', l(3, 0.78)], rest: ['57', l(4, 0.9)], codes: ['399', l(5, 0.6)] },
  ];
  return (
    <AbsoluteFill>
      <CaseTable rows={rows} hs={l(0, 0.45)} />
      <Fd x={LX} y={420} s={l(0, 0.2)} e={l(1, 0)}>
        <div style={{ textAlign: 'center', lineHeight: 1.3 }}><Txt size={58}>sort the codes by</Txt><Txt size={58}>how many <span style={{ color: VIO }}>1s</span> they have</Txt></div>
      </Fd>
      {/* L2: zero ones, 2^7 */}
      <G s={l(1, 0)} e={l(2, 0.4)}>
        <Code digits={range(7).map(() => 'x' as D)} cx={LX} cy={330} size={104} pitch={120} s={l(1, 0.1)} stag={5} />
        <Fd x={LX} y={500} s={l(1, 0.55)}><T tex={'2^7 = 128'} size={92} /></Fd>
        <Fd x={LX} y={640} s={l(1, 0.7)}><Txt size={50} color="#6b7385">no 1s at all</Txt></Fd>
      </G>
      {/* L3: all-zero code crossed out */}
      <G s={l(2, 0)} e={l(3, 0)}>
        <Code digits={cd('0000000')} cx={LX} cy={330} size={104} pitch={120} />
        <Strike cx={LX} cy={330} w={850} h={0} s={l(2, 0.15)} />
        <Fd x={LX} y={470} s={l(2, 0.2)}><Txt size={52} color={RED}>no 2s</Txt></Fd>
        <Fd x={LX} y={600} s={l(2, 0.5)}><T tex={'128 - 1 = 127'} size={92} /></Fd>
      </G>
      {/* L4: one 1 through its 7 spots */}
      <G s={l(3, 0)} e={l(4, 0)}>
        <Code digits={range(7).map((i) => (stepOn && i === stepK ? 1 : ('x' as D)))} cx={LX} cy={330} size={104} pitch={120} ghostIdx={range(7).filter((i) => stepOn && i < stepK)} />
        <Fd x={LX} y={500} s={l(3, 0.12)}><Txt size={96} weight={900} color={VIO}>×{stepOn ? stepK + 1 : 1}</Txt></Fd>
        <Fd x={LX} y={640} s={l(3, 0.5)}><Txt size={50} color="#6b7385">other 6: 0 or 2, at least two 2s</Txt></Fd>
      </G>
      {/* L5: 64 - 1 - 6 */}
      <G s={l(4, 0)} e={l(5, 0)}>
        <Fd x={LX} y={250} s={l(4, 0.1)}><T tex={'64 - 1 - 6 = 57'} size={88} /></Fd>
        {ROW1_MINI.map((m, i) => {
          const gx = LX - 215 + (i % 2) * 430;
          const gy = 385 + Math.floor(i / 2) * 82;
          return (
            <G key={i} s={l(4, 0.35 + i * 0.045)}>
              <Code digits={cd(m)} cx={gx} cy={gy} size={56} pitch={62} op={0.85} />
              <Strike cx={gx} cy={gy} w={380} h={0} s={l(4, 0.55 + i * 0.04)} />
            </G>
          );
        })}
        <Fd x={LX} y={700} s={l(4, 0.55)}><Txt size={44} color={RED}>crossed out: no 2s, or only one 2</Txt></Fd>
      </G>
      {/* L6 */}
      <G s={l(5, 0)}>
        <Fd x={LX} y={420} s={l(5, 0.15)}><T tex={`${tc(VIO, 7)} \\times 57 = 399`} size={110} /></Fd>
      </G>
    </AbsoluteFill>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const LX = 500;
  const rows: TRow[] = [
    { lab: ['0', -99], spots: ['1', -99], rest: ['127', -99], codes: ['127', -99] },
    { lab: ['1', -99], spots: ['7', -99], rest: ['57', -99], codes: ['399', -99] },
    { lab: ['2', l(0, 0.1)], spots: ['21', l(0, 0.85)], rest: ['16', l(2, 0.25)], codes: ['336', l(2, 0.85)] },
    { lab: ['3', l(3, 0.05)], spots: ['35', l(3, 0.85)], rest: ['1', l(4, 0.6)], codes: ['35', l(4, 0.9)] },
    { lab: ['4+', l(5, 0.1)], spots: ['–', l(5, 0.5)], rest: ['–', l(5, 0.5)], codes: ['0', l(5, 0.9)], codesCol: '#8a91a0' },
  ];
  const q = scene.lines[6].frames;
  const hl = range(4).map((i) => ({ row: i, s: l(6, 0.06 + i * 0.2) , e: l(6, 0.06 + i * 0.2) + Math.round(q * 0.2) }));
  const reveal = l(7, 0.42);
  const sumTex = f >= reveal ? `127 + 399 + 336 + 35 = ${tc(OK, 897)}` : '127 + 399 + 336 + 35 = \\,?';
  return (
    <AbsoluteFill>
      <CaseTable rows={rows} hs={-99} hl={hl} />
      {/* L1 */}
      <G s={l(0, 0)} e={l(1, 0)}>
        <Code digits={cd('0100100').map((d) => (d === 0 ? ('x' as D) : d))} cx={LX} cy={320} size={104} pitch={120} s={l(0, 0.1)} stag={6} />
        <Fd x={LX} y={500} s={l(0, 0.35)}><T tex={`${tc(VIO, 7)} \\times ${tc(VIO, 6)} \\div 2 = 21`} size={88} /></Fd>
      </G>
      {/* L2 */}
      <G s={l(1, 0)} e={l(2, 0)}>
        <Code digits={range(5).map(() => 'x' as D)} cx={LX} cy={300} size={104} pitch={120} s={l(1, 0.05)} stag={5} />
        {[['three 2s', 10, 0.62], ['four 2s', 5, 0.8], ['five 2s', 1, 0.92]].map(([lab, n, t], i) => (
          <Fd key={String(lab)} x={80} y={450 + i * 92} s={l(1, t as number)} style={{ transform: 'translate(0, -50%)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div style={{ width: 215, fontSize: 48, fontWeight: 800, color: GRN, textAlign: 'right' }}>{lab}</div>
              <div style={{ width: Math.max(18, (n as number) * 46), height: 62, borderRadius: 14, background: GRN }} />
              <div style={{ fontSize: 60, fontWeight: 900 }}>{n}</div>
            </div>
          </Fd>
        ))}
      </G>
      <G s={l(1, 0)} e={l(2, 0)}>
        <Fd x={LX} y={740} s={l(1, 0.35)}><T tex={`${tc(VIO, 5)} \\times ${tc(VIO, 4)} \\times ${tc(VIO, 3)} \\div 6 = 10`} size={64} /></Fd>
      </G>
      {/* L3 */}
      <G s={l(2, 0)} e={l(3, 0)}>
        <Fd x={LX} y={330} s={l(2, 0.05)}><T tex={'10 + 5 + 1 = 16'} size={100} /></Fd>
        <Fd x={LX} y={500} s={l(2, 0.55)}><T tex={`${tc(VIO, 21)} \\times 16 = 336`} size={100} /></Fd>
      </G>
      {/* L4 */}
      <G s={l(3, 0)} e={l(4, 0)}>
        <Code digits={cd('1010100').map((d) => (d === 0 ? ('x' as D) : d))} cx={LX} cy={320} size={104} pitch={120} s={l(3, 0.05)} stag={6} />
        <Fd x={LX} y={500} s={l(3, 0.3)}><T tex={`${tc(VIO, 7)} \\times ${tc(VIO, 6)} \\times ${tc(VIO, 5)} \\div 6 = 35`} size={80} /></Fd>
        <Fd x={LX} y={640} s={l(3, 0.55)}><Txt size={50} color="#6b7385">3 ones line up 6 ways</Txt></Fd>
      </G>
      {/* L5 */}
      <G s={l(4, 0)} e={l(5, 0)}>
        <Code digits={cd('1110000').map((d) => (d === 0 ? (2 as D) : d))} cx={LX} cy={320} size={104} pitch={120} s={l(4, 0.05)} stag={5} glow />
        <Fd x={LX} y={500} s={l(4, 0.5)}><T tex={'35 \\times 1 = 35'} size={96} /></Fd>
      </G>
      {/* L6 */}
      <G s={l(5, 0)} e={l(6, 0)}>
        <Code digits={cd('1111222')} cx={LX} cy={320} size={104} pitch={120} s={l(5, 0.05)} stag={5} />
        <Fd x={LX} y={500} s={l(5, 0.4)}><T tex={'3 < 4'} size={110} /></Fd>
        <Fd x={LX} y={640} s={l(5, 0.6)}><Txt size={50} color="#6b7385">at most three 2s, against four 1s</Txt></Fd>
      </G>
      {/* L7, L8 */}
      <G s={l(6, 0)}>
        <Fd x={LX} y={420} s={l(6, 0.04)}><T tex={sumTex} size={58} /></Fd>
      </G>
      <ChoiceRow y={795} s={reveal} green={reveal} size={46} />
      <Chime at={l(7, 0.9)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2: mirror
// =====================================================================================
const SWAP: Record<number, D> = { 0: 0, 1: 2, 2: 1 };
const Flip: React.FC<{ d: number; cx: number; cy: number; size: number; t0: number; back?: number }> = ({ d, cx, cy, size, t0 }) => {
  const f = useCurrentFrame();
  const u = ease(f, t0, 14);
  const sx = Math.abs(1 - 2 * u);
  return <Tile cx={cx} cy={cy} size={size} d={u < 0.5 ? (d as D) : SWAP[d]} sx={Math.max(0.04, sx)} glow={d !== 0} />;
};
const Bin: React.FC<{ x: number; y: number; w: number; h: number; col: string; title: string; s: number; e?: number; op?: number }> = ({ x, y, w, h, col, title, s, e = 1e9, op = 1 }) => (
  <Fd x={x} y={y} s={s} e={e} style={{ opacity: op }}>
    <Box w={w} h={h} border={col} style={{ flexDirection: 'column', justifyContent: 'flex-start', paddingTop: 16 }}>
      <Txt size={58} weight={900} color={col}>{title}</Txt>
    </Box>
  </Fd>
);
const PAIRS: [string, string][] = [['0000122', '0000211'], ['0000200', '0000100'], ['0102000', '0201000']];
const Sol2Mirror: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const topY = 270;
  const botY = 560;
  const sz = 110;
  const pt = 124;
  const d0 = cd('0000122');
  const dim = ease(f, l(5, 0), 12);
  const drop = ease(f, l(4, 0.45), 22);
  return (
    <AbsoluteFill>
      {/* L1-L3: the swap */}
      <G s={-99} e={l(3, 0)}>
        <Code digits={d0} cx={960} cy={topY} size={sz} pitch={pt} s={l(0, 0.1)} stag={5} glow />
        <Fd x={1560} y={topY} s={l(0, 0.3)}><Txt size={52} weight={900}><span style={{ color: GRN }}>2s</span> &gt; <span style={{ color: VIO }}>1s</span></Txt></Fd>
        <Fd x={960} y={415} s={l(0, 0.5)}>
          <Pill bg="#5a6178" size={56}>swap <span style={{ color: '#8ff0cc' }}>2</span> ⇄ <span style={{ color: '#c9bdff' }}>1</span></Pill>
        </Fd>
        <G s={l(0, 0.75)}>
          {d0.map((d, i) => <Flip key={i} d={d as number} cx={960 + (i - 3) * pt} cy={botY} size={sz} t0={l(1, 0.18) + i * 5} />)}
        </G>
        <Fd x={1560} y={botY} s={l(1, 0.55)}><Txt size={52} weight={900}><span style={{ color: VIO }}>1s</span> &gt; <span style={{ color: GRN }}>2s</span></Txt></Fd>
        {/* L3: swap back, pairs */}
        <G s={l(2, 0.05)}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d={`M 560 ${botY - 70} C 430 ${botY - 130}, 430 ${topY + 130}, 560 ${topY + 70}`} stroke={GRN} strokeWidth={10} fill="none" strokeLinecap="round" markerEnd="url(#ah)" />
            <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill={GRN} /></marker></defs>
          </svg>
          <Fd x={300} y={415} s={l(2, 0.15)}><Txt size={48} color={GRN}>swap again</Txt></Fd>
          <Fd x={1560} y={415} s={l(2, 0.45)}><Pill bg={VIO} size={56}>pairs!</Pill></Fd>
        </G>
      </G>
      {/* L4-L6: bins */}
      <G s={l(3, 0)} to={0.1} e={l(5, 0)}>
        <Bin x={380} y={380} w={720} h={380} col={GRN} title="More 2s" s={l(3, 0.05)} />
        <Bin x={1540} y={380} w={720} h={380} col={VIO} title="More 1s" s={l(3, 0.15)} />
        {[PAIRS[0], PAIRS[2]].map(([a, b], i) => {
          const y = 330 + i * 125;
          const s0 = l(3, 0.3 + i * 0.12);
          return (
            <G key={i} s={s0}>
              <Code digits={cd(a)} cx={380} cy={y + 20} size={84} pitch={94} />
              <Code digits={cd(b)} cx={1540} cy={y + 20} size={84} pitch={94} />
              <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
                <path d={`M 760 ${y + 20} L 1160 ${y + 20}`} stroke="#8a91a0" strokeWidth={6} strokeLinecap="round" markerStart="url(#ah2)" markerEnd="url(#ah2)" />
                <defs><marker id="ah2" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 Z" fill="#8a91a0" /></marker></defs>
              </svg>
            </G>
          );
        })}
        <Fd x={960} y={225} s={l(3, 0.55)}><Txt size={48} color="#6b7385">mirror</Txt></Fd>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={960} y1={255} x2={960} y2={565} stroke="#8a91a0" strokeWidth={5} strokeDasharray="14 12" opacity={ease(f, l(3, 0.55), 12)} />
        </svg>
        <Bin x={960} y={705} w={760} h={200} col="#8a91a0" title="Ties: no partner" s={l(3, 0.75)} />
        {/* L5: 0000000 drops in */}
        <div style={{ opacity: ease(f, l(4, 0.4), 6) }}>
          <Code digits={cd('0000000')} cx={960} cy={150 + drop * 595} size={84} pitch={94} />
        </div>
      </G>
      <Fd x={960} y={150} s={l(4, 0.05)} e={l(5, 0)}><Txt size={64} weight={900}>2187 codes</Txt></Fd>
      {/* L6: formula */}
      <G s={l(5, 0.05)}>
        <BoxAt x={960} y={430} w={1400} h={220} border={GRN} s={l(5, 0.05)}>
          <T tex={`\\text{answer} = (2187 - ${tc('#6b7385', '\\text{ties}')}) \\div 2`} size={88} />
        </BoxAt>
      </G>
      <div style={{ display: 'none' }}>{dim}</div>
    </AbsoluteFill>
  );
};

// =====================================================================================
// Solution 2: ties
// =====================================================================================
const TIES = [
  { k: 0, code: '0000000' },
  { k: 1, code: '0010200' },
  { k: 2, code: '1021020' },
  { k: 3, code: '1212120' },
];
const RY = (i: number) => 270 + i * 118;
const Sol2Ties: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const s = [l(0, 0.35), l(1, 0.05), l(2, 0.05), l(4, 0.05)];
  const ex: [string, number][] = [
    ['1', l(0, 0.6)],
    [`${tc(VIO, 7)} \\times ${tc(GRN, 6)} = 42`, l(1, 0.5)],
    [`${tc(VIO, 21)} \\times (5 \\times 4 \\div 2)`, l(2, 0.5)],
    [`${tc(VIO, 35)} \\times ${tc(GRN, 4)} = 140`, l(4, 0.7)],
  ];
  const k2done = l(3, 0.4);
  const tip = l(8, 0);
  return (
    <AbsoluteFill>
      <G e={tip}>
        <G e={l(6, 0.05)}>
        <Fd x={560} y={170} s={l(0, 0.1)}><Txt size={44} color="#6b7385">k = the number of 1s = the number of 2s</Txt></Fd>
        {TIES.map((t, i) => (
          <div key={i}>
            <Fd x={210} y={RY(i)} s={s[i]}><Txt size={62} weight={900}>k = {t.k}</Txt></Fd>
            <G s={s[i]}><Code digits={cd(t.code)} cx={660} cy={RY(i)} size={96} pitch={104} s={s[i]} stag={3} glow /></G>
            <Fd x={1360} y={RY(i)} s={ex[i][1]} style={{ transform: 'translate(0, -50%)', ...{} }}>
              <div style={{ marginLeft: 0 }}><T tex={i === 2 && f >= k2done ? `${tc(VIO, 21)} \\times ${tc(GRN, 10)} = 210` : ex[i][0]} size={62} /></div>
            </Fd>
          </div>
        ))}
        {/* legend */}
        <G s={l(0, 0.5)} e={l(6, 0)}>
          <Fd x={1600} y={735} s={l(0, 0.5)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ position: 'relative', width: 70, height: 70 }}><Tile cx={35} cy={35} size={66} d={1} /></div>
              <Txt size={60} weight={900}>=</Txt>
              <div style={{ position: 'relative', width: 70, height: 70 }}><Tile cx={35} cy={35} size={66} d={2} /></div>
            </div>
          </Fd>
          <Fd x={1600} y={805} s={l(0, 0.55)}><Txt size={46} color="#6b7385">a tie: as many 1s as 2s</Txt></Fd>
        </G>
        {/* L6 total */}
        <Fd x={620} y={800} s={l(5, 0.3)}><T tex={'1 + 42 + 210 + 140 = 393'} size={66} /></Fd>
        {/* L7, L8 */}
        </G>
        <Fd x={960} y={300} s={l(6, 0.25)}><T tex={'2187 - 393 = 1794'} size={104} /></Fd>
        <Fd x={960} y={470} s={l(7, 0.35)}><T tex={`1794 \\div 2 = ${tc(OK, 897)}`} size={116} /></Fd>
        <Fd x={960} y={640} s={l(7, 0.55)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}><Ck size={72} /><Txt size={62} weight={900} color={OK}>Same answer!</Txt></div>
        </Fd>
      </G>
      <Chime at={l(7, 0.9)} />
      <BoxAt x={960} y={420} w={1560} h={300} border={VIO} s={tip}>
        <div style={{ textAlign: 'center', fontSize: 62, fontWeight: 800, lineHeight: 1.35, padding: '0 40px' }}>
          Pick it when <span style={{ color: VIO }}>a swap flips the question</span><br />and the <span style={{ color: GRN }}>ties are easy to count</span>.
        </div>
      </BoxAt>
    </AbsoluteFill>
  );
};

// =====================================================================================
// traps
// =====================================================================================
const TCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; s: number; children: React.ReactNode }> = ({ x, y, w, h, letter, val, s, children }) => (
  <Fd x={x} y={y} s={s}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(239,67,67,0.15)', padding: '14px 24px', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '2px 20px', fontSize: 52, fontWeight: 900 }}>{letter}</div>
        <div style={{ fontSize: 60, fontWeight: 900, color: RED }}>{val}</div>
        <div style={{ marginLeft: 'auto' }}><Xm size={58} /></div>
      </div>
      <div style={{ marginTop: 8 }}>{children}</div>
    </div>
  </Fd>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const flash = f >= l(1, 0.1) && f < l(1, 0.9) ? Math.floor((f - l(1, 0.1)) / 8) % 2 === 0 : false;
  const W = 880;
  return (
    <AbsoluteFill>
      <TCard x={510} y={262} w={W} h={290} letter="D" val="1093" s={l(0, 0.05)}>
        <T tex={'2186 \\div 2 = 1093'} size={56} />
        <div style={{ marginTop: 6, fontSize: 44, fontWeight: 800, color: '#6b7385' }}>ties left in</div>
        <Fd x={W - 330} y={226} s={l(1, 0.05)} style={{ transform: 'translate(0, 0)' }}>
          <div style={{ background: flash ? RED : '#8a91a0', color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 44, fontWeight: 900, transform: 'translate(-50%, -50%)' }}>ties: no partner</div>
        </Fd>
      </TCard>
      <TCard x={1410} y={262} w={W} h={290} letter="E" val="1094" s={l(2, 0.05)}>
        <T tex={'2187 \\div 2 = 1093.5'} size={56} />
        <div style={{ marginTop: 6 }}><T tex={'\\text{rounded up} \\to 1094'} size={52} /></div>
      </TCard>
      <TCard x={510} y={628} w={W} h={410} letter="C" val="967" s={l(3, 0.05)}>
        <T tex={'(2187 - 1 - 42 - 210) \\div 2'} size={52} />
        <div style={{ marginTop: 4 }}><T tex={'= 1934 \\div 2 = 967'} size={56} /></div>
        <Fd x={W / 2 - 24} y={298} s={l(3, 0.55)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800, color: RED }}>
            <span style={{ textDecoration: 'line-through', textDecorationThickness: 5 }}>140 ties</span> missed
          </div>
        </Fd>
        <Fd x={W / 2 - 24} y={350} s={l(4, 0.3)}><T tex={'967 - 897 = 70 = 140 \\div 2'} size={52} /></Fd>
      </TCard>
      <TCard x={1410} y={628} w={W} h={410} letter="A" val="887" s={l(5, 0.05)}>
        <T tex={'887 = 897 - 10'} size={60} />
        <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, color: '#6b7385' }}>no single slip gives it</div>
      </TCard>
    </AbsoluteFill>
  );
};

// =====================================================================================
// variant
// =====================================================================================
const VCard: React.FC<{ y: number; s?: number }> = ({ y, s = -99 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, boxSizing: 'border-box', opacity: p, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 40px', textAlign: 'center', fontSize: 56, fontWeight: 600, lineHeight: 1.45 }}>
      How many <Tex tex={'n'} size={60} />, <Tex tex={'1 \\le n \\le 242'} size={60} />, have <span style={{ fontWeight: 800 }}>more <span style={{ color: GRN }}>2s</span> than <span style={{ color: VIO }}>1s</span></span> in base 3?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const on = f >= l(1, 0.3);
  return (
    <AbsoluteFill>
      <VCard y={130} s={l(0, 0.05)} />
      <Lock cx={960} cy={560} n={5} size={140} pitch={180} op={ease(f, l(0, 0.3), 14)} />
      <G s={l(0, 0.3)}>
        {range(5).map((i) => <Tile key={i} cx={960 + (i - 2) * 180} cy={560} size={140} d={on ? 2 : '?'} sc={on ? Math.min(1.08, pop(f, l(1, 0.3) + i * 5)) : 1} glow={on} />)}
      </G>
      <Fd x={960} y={790} s={l(1, 0.35)}><T tex={'242 = 22222_3'} size={84} /></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <VCard y={130} />
    <PauseCountdown scene={scene} y={620} />
  </AbsoluteFill>
);

// =====================================================================================
// variant-answer
// =====================================================================================
const VT = [
  { k: 0, code: '00000' },
  { k: 1, code: '00012' },
  { k: 2, code: '11220' },
];
const VY = (i: number) => 340 + i * 130;
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const ex: [string, number][] = [
    ['1', l(1, 0.12)],
    [`${tc(VIO, 5)} \\times ${tc(GRN, 4)} = 20`, l(1, 0.55)],
    [`${tc(VIO, 10)} \\times ${tc(GRN, 3)} = 30`, l(2, 0.5)],
  ];
  const st = [l(1, 0.05), l(1, 0.4), l(2, 0.05)];
  const ans = l(4, 0.78);
  return (
    <AbsoluteFill>
      <Fd x={600} y={185} s={l(0, 0.2)}><T tex={'3^5 = 243 \\text{ codes}'} size={84} /></Fd>
      {VT.map((t, i) => (
        <div key={i}>
          <Fd x={210} y={VY(i)} s={st[i]}><Txt size={58} weight={900}>k = {t.k}</Txt></Fd>
          <G s={st[i]}><Code digits={cd(t.code)} cx={575} cy={VY(i)} size={90} pitch={100} s={st[i]} stag={3} glow /></G>
          <Fd x={1060} y={VY(i)} s={ex[i][1]}><div><T tex={ex[i][0]} size={62} /></div></Fd>
        </div>
      ))}
      <Fd x={1600} y={330} s={l(3, 0.15)}><T tex={'1 + 20 + 30 = 51'} size={64} /></Fd>
      <Fd x={1600} y={460} s={l(3, 0.6)}><T tex={'243 - 51 = 192'} size={72} /></Fd>
      <Fd x={1370} y={800} s={ans - 14}><T tex={'192 \\div 2 ='} size={72} /></Fd>
      {f >= ans && (
        <div style={{ position: 'absolute', left: 1700 - 100, top: 800 - 100, width: 200, height: 200, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>96</div>
      )}
      <Chime at={l(4, 0.9)} />
    </AbsoluteFill>
  );
};

// =====================================================================================
// recap
// =====================================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <BoxAt x={420} y={270} w={520} h={190} border={GRN} s={l(0, 0.15)}><Txt size={64} weight={900} color={GRN}>more 2s</Txt></BoxAt>
      <BoxAt x={1500} y={270} w={520} h={190} border={VIO} s={l(0, 0.3)}><Txt size={64} weight={900} color={VIO}>more 1s</Txt></BoxAt>
      <Fd x={960} y={250} s={l(0, 0.4)}><Txt size={90} weight={900} color="#6b7385">⇄</Txt></Fd>
      <Fd x={960} y={385} s={l(0, 0.55)}><Pill bg="#5a6178" size={50}>same size</Pill></Fd>
      {[['1', 'count the ties', GRN], ['2', 'take them out', RED], ['3', 'cut in half', VIO]].map(([n, t, c], i) => (
        <BoxAt key={n} x={330 + i * 630} y={650} w={560} h={190} border={c as string} s={l(1, 0.1 + i * 0.28)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ width: 70, height: 70, borderRadius: '50%', background: c as string, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
            <Txt size={50} weight={900}>{t}</Txt>
          </div>
        </BoxAt>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </AbsoluteFill>
  );
};

// =====================================================================================
// thumbnail
// =====================================================================================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>Half of</span>, <span key="b" style={{ color: RED }}>2186?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 620 }}>
      <Lock cx={340} cy={330} n={7} size={84} pitch={92} />
      {TARGET.map((t, i) => <Tile key={i} cx={340 + (i - 3) * 92} cy={330} size={84} d={t} glow={t !== 0} />)}
      <div style={{ position: 'absolute', left: 340, top: 520, transform: 'translate(-50%, -50%)', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: GRN }}>2s</span> &gt; <span style={{ color: VIO }}>1s</span> <span style={{ color: C.muted }}>?</span>
      </div>
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-few': Sol1Few, 'sol1-more': Sol1More,
  'sol2-mirror': Sol2Mirror, 'sol2-ties': Sol2Ties, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
