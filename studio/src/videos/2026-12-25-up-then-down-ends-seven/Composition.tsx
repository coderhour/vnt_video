import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-up-then-down-ends-seven';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const AMB = C.amber;
const INK = '#333333';
const GREY = '#9aa1b0';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
const S = String.raw;

// ---------------------------------------------------------------- text pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, weight = 800, w = 880, box, edge, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '12px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x?: number; cx?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x = 0, cx, y, start, end, tex, size = 56, color = INK, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const dy = (1 - F(f, start, 14)) * 24;
  return (
    <div style={{ position: 'absolute', left: cx ?? x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${cx === undefined ? 0 : '-50%'}, ${dy}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Highlight sweep behind inline content. */
const Mk: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = '12,194,129', children }) => {
  const f = useCurrentFrame();
  const p = F(f, on, 16);
  return <span style={{ display: 'inline-block', background: `rgba(${color},${0.28 * p})`, borderRadius: 14, padding: '2px 14px', margin: '0 -14px' }}>{children}</span>;
};

const BigX: React.FC<{ x: number; y: number; r?: number; start: number; end?: number }> = ({ x, y, r = 40, start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8, 8);
  if (o <= 0) return null;
  return (
    <g opacity={o} stroke={RED} strokeWidth={14} strokeLinecap="round">
      <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
      <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
    </g>
  );
};

const Pill: React.FC<{ y: number; start: number; end?: number; color?: string; cx?: number; w?: number; children: React.ReactNode }> = ({ y, start, end, color = VIO, cx = 960, w = 900, children }) => (
  <Tx x={cx - w / 2} y={y} w={w} start={start} end={end} size={46} color="#fff" align="center">
    <span style={{ display: 'inline-block', background: color, borderRadius: 999, padding: '8px 36px' }}>{children}</span>
  </Tx>
);

// ---------------------------------------------------------------- the trail: five block columns, one per roll
type Lay = { xs: number[]; base: number; u: number; w: number; tile: number; font: number };
const mk = (x0: number, gap: number, base: number, u: number, w: number, tile: number, font: number): Lay => ({ xs: range(5).map((i) => x0 + i * gap), base, u, w, tile, font });
const LB = mk(420, 160, 760, 70, 130, 84, 60); // the big trail
const LM = mk(260, 120, 700, 45, 100, 62, 48); // mirror: left trail
const LMR = mk(1180, 120, 700, 45, 100, 62, 48); // mirror: right trail
const LQ = mk(1330, 120, 620, 36, 100, 64, 46); // small trail on the question card
const LS = mk(1230, 62, 560, 36, 54, 60, 44); // two small trails in the right panel
const LS2 = mk(1580, 62, 560, 36, 54, 60, 44);

type Slot = { col: number; from: number; to: number; at: number; end?: number };
type TrailP = {
  lay: Lay;
  hs: (number | null)[];
  a?: number;
  z?: number;
  roleAt?: number;
  faceAt?: number;
  drop?: boolean;
  flag?: number;
  endGlow?: number;
  slots?: Slot[];
  dash?: { h: number; at: number; end?: number };
  labels?: boolean;
  hike?: [number, number, number];
  grey?: { at: number; to: number };
  noPath?: boolean;
};

const ROLE = (i: number) => (i === 2 ? { fill: 'rgba(12,194,129,0.42)', edge: '#0a9e68' } : i === 0 || i === 4 ? { fill: 'rgba(123,97,255,0.30)', edge: VIO } : { fill: 'rgba(245,159,10,0.28)', edge: AMB });

const Trail: React.FC<TrailP> = ({ lay, hs, a = -100, z, roleAt = -100, faceAt, drop, flag, endGlow, slots = [], dash, labels, hike, grey, noPath }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, z) * (grey ? 1 - F(f, grey.at, 14) * (1 - grey.to) : 1);
  if (o <= 0) return null;
  const { xs, base, u, w, tile, font } = lay;
  const role = F(f, roleAt, 10);
  const topY = (i: number) => base - u * (hs[i] as number);
  const all = hs.every((h) => h !== null);
  const hasFace = faceAt !== undefined;
  return (
    <g opacity={o}>
      <line x1={xs[0] - w} y1={base} x2={xs[4] + w} y2={base} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      {dash && F(f, dash.at, 12) > 0 && (
        <g opacity={vis(f, dash.at, dash.end)}>
          <line x1={xs[0] - w * 0.8} y1={base - u * dash.h} x2={xs[4] + w * 0.8} y2={base - u * dash.h} stroke={RED} strokeWidth={5} strokeDasharray="14 12" />
        </g>
      )}
      {hs.map((h, i) => {
        if (h === null) return null;
        const r = ROLE(i);
        const g = (i === 0 || i === 4) && endGlow !== undefined ? pulse(f, endGlow, 60) : 0;
        return (
          <g key={i}>
            <rect x={xs[i] - w / 2} y={topY(i)} width={w} height={u * h} rx={10} fill="#e9ecf4" stroke={GREY} strokeWidth={4} />
            <rect x={xs[i] - w / 2} y={topY(i)} width={w} height={u * h} rx={10} fill={r.fill} stroke={r.edge} strokeWidth={4 + g * 8} opacity={role} />
          </g>
        );
      })}
      {all && !noPath && <polyline points={hs.map((_, i) => `${xs[i]},${topY(i)}`).join(' ')} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.5} />}
      {slots.map((s, k) =>
        F(f, s.at, 8) > 0
          ? range(s.to - s.from + 1).map((j) => {
              const h = s.from + j;
              const p = pop(f, s.at + j * 4);
              return (
                <g key={`${k}-${j}`} opacity={vis(f, s.at, s.end) * Math.min(1, p)} transform={`translate(${xs[s.col]} ${base - u * (h - 0.5)}) scale(${0.6 + 0.4 * Math.min(1, p)})`}>
                  <rect x={-w / 2 + 6} y={-u / 2 + 4} width={w - 12} height={u - 8} rx={10} fill="rgba(245,159,10,0.14)" stroke={AMB} strokeWidth={4} strokeDasharray="10 7" />
                  <text x={0} y={3} fontSize={Math.min(font, u * 0.7)} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={AMB}>{h}</text>
                </g>
              );
            })
          : null,
      )}
      {hasFace &&
        hs.map((h, i) => {
          if (h === null) return null;
          const p = drop ? F(f, faceAt + i * 6, 14) : Math.min(1.15, pop(f, faceAt + i * 4));
          if (p <= 0.01) return null;
          const r = ROLE(i);
          const cx = xs[i];
          const cy = topY(i) - tile / 2 - 6 - (drop ? (1 - p) * 200 : 0);
          const top = i === 2;
          return (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${drop ? 1 : p})`} opacity={drop ? p : 1}>
              <rect x={-tile / 2} y={-tile / 2} width={tile} height={tile} rx={tile * 0.2} fill={top && role > 0.5 ? GRN : '#fff'} stroke={role > 0.5 ? r.edge : INK} strokeWidth={5} />
              <text x={0} y={3} fontSize={font} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={top && role > 0.5 ? '#fff' : INK}>{h}</text>
            </g>
          );
        })}
      {flag !== undefined && F(f, flag, 10) > 0 && hs[2] !== null && (() => {
        const y0 = topY(2) - 4 - (hasFace ? (tile + 6) * Math.min(1, F(f, faceAt as number, 8)) : 0);
        return (
          <g opacity={F(f, flag, 10)}>
            <line x1={xs[2]} y1={y0} x2={xs[2]} y2={y0 - 100} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <polygon points={`${xs[2]},${y0 - 100} ${xs[2] + 58},${y0 - 77} ${xs[2]},${y0 - 54}`} fill={AMB} />
          </g>
        );
      })()}
      {hike && all && (() => {
        const p = F(f, hike[0], hike[1] - hike[0]) * 4;
        const i = Math.min(3, Math.floor(p));
        const t = p - i;
        const x = xs[i] + (xs[i + 1] - xs[i]) * t;
        const y = topY(i) + (topY(i + 1) - topY(i)) * t;
        return (
          <g opacity={1 - F(f, hike[2], 8)} transform={`translate(${x} ${y - 4 + Math.sin(f * 0.9) * 3})`}>
            <circle cx={0} cy={-50} r={15} fill={INK} />
            <rect x={-12} y={-36} width={24} height={36} rx={10} fill={VIO} />
          </g>
        );
      })()}
      {labels &&
        xs.map((x, i) => (
          <g key={i}>
            <text x={x} y={base + 34} fontSize={36} fontWeight={800} textAnchor="middle" fill={GREY}>{['1st', '2nd', '3rd', '4th', '5th'][i]}</text>
            <text x={x} y={base + 74} fontSize={42} fontWeight={800} textAnchor="middle" fill={INK}>{`a${'₁₂₃₄₅'[i]}`}</text>
          </g>
        ))}
    </g>
  );
};

/** Three pairs of end columns (1&6, 2&5, 3&4) in the right panel, with a dashed line at height `dashH`. */
const Pairs: React.FC<{ start: number; end?: number; dashH?: number; fade?: number[]; fadeAt?: number }> = ({ start, end, dashH, fade = [], fadeAt = 1e9 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const base = 600;
  const u = 40;
  const pairs: [number, number][] = [[1, 6], [2, 5], [3, 4]];
  const cxs = [1300, 1520, 1740];
  return (
    <g opacity={o}>
      <line x1={1220} y1={base} x2={1860} y2={base} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      {dashH !== undefined && <line x1={1220} y1={base - u * dashH} x2={1860} y2={base - u * dashH} stroke={RED} strokeWidth={5} strokeDasharray="14 12" />}
      {pairs.map((pr, k) => {
        const op = fade.includes(k) ? 1 - F(f, fadeAt, 14) * 0.85 : 1;
        return (
          <g key={k} opacity={op}>
            {pr.map((h, j) => {
              const x = cxs[k] + (j === 0 ? -55 : 55);
              const edge = VIO;
              return (
                <g key={j}>
                  <rect x={x - 40} y={base - u * h} width={80} height={u * h} rx={8} fill="rgba(123,97,255,0.30)" stroke={edge} strokeWidth={4} />
                  <text x={x} y={base - u * h - 30} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK} stroke={C.bg} strokeWidth={14} paintOrder="stroke">{h}</text>
                </g>
              );
            })}
            <text x={cxs[k]} y={base + 58} fontSize={46} fontWeight={800} textAnchor="middle" fill={INK}>= 7</text>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- case strip: top 4 / top 5 / top 6
type Card = { v?: string; at?: number };
const Strip: React.FC<{ cx: number; y: number; k?: number; start: number; end?: number; cards: [Card, Card, Card]; struck?: { i: number; at: number }; only?: { i: number; at: number } }> = ({ cx, y, k = 1, start, end, cards, struck, only }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const w = 210 * k;
  const h = 110 * k;
  const gap = 18 * k;
  const total = 3 * w + 2 * gap;
  return (
    <div style={{ position: 'absolute', left: cx - total / 2, top: y, width: total, height: h, opacity: o }}>
      {cards.map((c, i) => {
        const landed = c.v !== undefined && F(f, c.at ?? -100, 10) > 0;
        const dim = only ? 1 - F(f, only.at, 12) * (i === only.i ? 0 : 0.7) : 1;
        const sc = landed ? 1 + 0.08 * pulse(f, c.at ?? 0, 18) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: i * (w + gap), top: 0, width: w, height: h, boxSizing: 'border-box', borderRadius: 18 * k, background: '#fff', border: `${5}px solid ${landed ? GRN : GREY}`, textAlign: 'center', opacity: dim, transform: `scale(${sc})`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
            <div style={{ fontSize: 34 * k, fontWeight: 800, color: GREY, lineHeight: 1.2, paddingTop: 6 * k }}>top {i + 4}</div>
            <div style={{ fontSize: 52 * k, fontWeight: 900, color: INK, lineHeight: 1.1, opacity: landed ? F(f, c.at ?? 0, 10) : 0 }}>{c.v ?? ''}</div>
          </div>
        );
      })}
      <svg viewBox={`0 0 ${total} ${h}`} style={{ position: 'absolute', inset: 0, width: total, height: h }}>
        {struck && <g transform={`translate(${struck.i * (w + gap) + w / 2} ${h / 2})`}><BigX x={0} y={0} r={46 * k} start={struck.at} /></g>}
      </svg>
    </div>
  );
};

// ---------------------------------------------------------------- right-panel case table (solution 1)
const COLW = [100, 100, 120, 120, 220];
const COLX = COLW.map((_, i) => 1200 + COLW.slice(0, i).reduce((s, v) => s + v, 0));
type TRow = { first: number; last: number; a: number; b: number; tr: number; at: number };
const CaseTable: React.FC<{ rows: TRow[]; start: number }> = ({ rows, start }) => {
  const f = useCurrentFrame();
  const hd = vis(f, start);
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      {hd > 0 &&
        ['first', 'last', '2nd', '4th', 'trails'].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: COLX[i], top: 190, width: COLW[i], textAlign: 'center', fontSize: 34, fontWeight: 800, color: GREY, opacity: hd }}>{t}</div>
        ))}
      {rows.map((r, k) => {
        const p = vis(f, r.at);
        if (p <= 0) return null;
        const cells = [`${r.first}`, `${r.last}`, `${r.a}`, `× ${r.b}`, `= ${r.tr}`];
        return (
          <div key={k} style={{ position: 'absolute', left: 1200, top: 245 + k * 90, width: 660, height: 78, borderRadius: 18, background: '#fff', border: `4px solid ${C.line}`, boxSizing: 'border-box', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
            {cells.map((t, i) => (
              <div key={i} style={{ position: 'absolute', left: COLX[i] - 1200, top: 0, width: COLW[i], lineHeight: '70px', textAlign: 'center', fontSize: 52, fontWeight: 900, color: i === 0 || i === 1 ? VIO : i === 4 ? INK : AMB, whiteSpace: 'nowrap' }}>{t}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- full-width grid (ends × top)
const GX = [260, 560, 860, 1160, 1530];
type GCell = { t: string; at: number; tex?: boolean };
const Grid: React.FC<{ start: number; rows: { ends: string; at: number; cells: (GCell | null)[]; sum?: GCell; lit?: { at: number; end?: number } }[] }> = ({ start, rows }) => {
  const f = useCurrentFrame();
  const hd = vis(f, start);
  const ys = [215, 335, 455];
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {rows.map((r, k) => {
          const p = vis(f, r.at);
          return (
            <g key={k} opacity={p}>
              <rect x={110} y={ys[k]} width={1700} height={110} rx={20} fill="#fff" stroke={C.line} strokeWidth={4} />
              {r.lit && F(f, r.lit.at, 12) > 0 &&
                [1, 2, 3].map((j) => <rect key={j} x={GX[j] - 120} y={ys[k] + 8} width={240} height={94} rx={16} fill="rgba(12,194,129,0.14)" stroke={GRN} strokeWidth={5} opacity={vis(f, r.lit!.at, r.lit!.end)} />)}
            </g>
          );
        })}
      </svg>
      {hd > 0 &&
        ['ends', 'top 4', 'top 5', 'top 6', 'sum'].map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: GX[i] - 150, top: 140, width: 300, textAlign: 'center', fontSize: 46, fontWeight: 800, color: i === 0 ? VIO : i === 4 ? INK : GRN, opacity: hd }}>{t}</div>
        ))}
      {rows.map((r, k) => (
        <div key={k}>
          <Tx x={GX[0] - 150} y={ys[k] + 22} w={300} align="center" start={r.at} size={56} color={VIO} weight={900}>{r.ends}</Tx>
          {r.cells.map((c, j) =>
            c === null ? (
              <Tx key={j} x={GX[j + 1] - 150} y={ys[k] + 22} w={300} align="center" start={r.at} size={56} color={GREY}>–</Tx>
            ) : (
              <Eq key={j} cx={GX[j + 1]} y={ys[k] + 24} start={c.at} tex={c.t} size={54} />
            ),
          )}
          {r.sum && <Eq cx={GX[4]} y={ys[k] + 24} start={r.sum.at} tex={r.sum.t} size={54} color={INK} />}
        </div>
      ))}
    </>
  );
};

// ---------------------------------------------------------------- shared scene pieces
const QCard: React.FC<{ marks?: boolean; scene: Scene }> = ({ marks, scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = (v: number) => (marks ? v : -999);
  const chips = ['A  24', 'B  40', 'C  56', 'D  76', 'E  80'];
  const chipAt = marks ? [L(3, 0.1), L(3, 0.4), L(3, 0.7), L(4, 0.1), L(4, 0.55)] : chips.map(() => -999);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 100, width: 1140, background: '#fff', borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)', padding: '24px 40px', boxSizing: 'border-box' }}>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>A standard six-sided die is rolled <Mk on={m(L(0, 0.55))}>5 times in a row</Mk>.</div>
        <div style={{ marginTop: 10 }}><Mk on={m(L(1, 0.35))}><Tex tex={S`a_1 \le a_2 \le a_3`} size={56} /></Mk></div>
        <div style={{ marginTop: 6 }}><Mk on={m(L(1, 0.75))}><Tex tex={S`a_3 \ge a_4 \ge a_5`} size={56} /></Mk></div>
        <div style={{ marginTop: 6 }}><Mk on={m(L(2, 0.2))} color="123,97,255"><Tex tex={S`a_1 + a_5 = 7`} size={56} /></Mk></div>
        <div style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.3, marginTop: 10 }}>How many of the possible sequences work?</div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 700, display: 'flex', gap: 18 }}>
        {chips.map((c, i) => {
          const p = F(f, chipAt[i], 12);
          return (
            <div key={i} style={{ width: 208, height: 96, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `${5 + p}px solid ${p > 0.5 ? VIO : C.line}`, fontSize: 50, fontWeight: 900, textAlign: 'center', lineHeight: '86px', whiteSpace: 'pre', transform: `scale(${1 + 0.06 * pulse(f, chipAt[i], 20)})`, boxShadow: p > 0.5 ? '0 0 0 6px rgba(123,97,255,0.15)' : undefined }}>
              <span style={{ color: VIO }}>{c.slice(0, 1)}</span>{c.slice(1)}
            </div>
          );
        })}
      </div>
    </>
  );
};

const MAIN = [2, 4, 6, 5, 5];

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={MAIN} flag={-100} faceAt={L(1, 0.15)} hike={[6, L(0, 0.95), L(1, 0.1)]} />
      </Stage>
      <Tx x={1230} y={380} w={600} start={L(1, 0.5)} size={84} box edge={GRN} align="center">trails = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard marks scene={scene} />
    <Stage>
      <Trail lay={LQ} hs={MAIN} faceAt={-50} flag={-100} />
    </Stage>
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={MAIN} flag={-100} faceAt={L(1, 0.15)} drop labels roleAt={L(2, 0.1)} endGlow={L(2, 0.15)} />
        <Trail lay={LQ} hs={[5, 5, 6, 4, 2]} a={L(2, 0.65)} faceAt={L(2, 0.65)} roleAt={-100} />
      </Stage>
      <Tx x={1230} y={170} w={620} start={L(1, 0.15)} end={L(2, 0.05)} size={52} box edge={GRN} align="center">roll = height</Tx>
      <Tx x={850} y={255} w={300} start={L(1, 0.7)} size={46} color={AMB} align="center">equal is OK</Tx>
      <Eq x={1300} y={170} start={L(2, 0.2)} tex={S`2 + 5 = 7`} size={72} color={VIO} box edge={VIO} />
      <Tx x={1250} y={730} w={560} start={L(2, 0.7)} size={44} color={GREY} align="center">a different trail</Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} />
    <Countdown scene={scene} seconds={5} x={1530} y={540} tick={TICK} />
  </>
);

const Top: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ring = (cx: number, base: number, h: number) => <circle cx={cx} cy={base - 40 * h - 30} r={42} fill="none" stroke={AMB} strokeWidth={8} opacity={F(f, L(2, 0.3), 12)} />;
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={MAIN} faceAt={-50} flag={L(0, 0.5)} roleAt={L(0, 0.2)} z={L(1, 0.0)} />
        <g opacity={vis(f, L(1, 0.05), L(3, 0.0))}>
          {[[1, 6], [2, 5], [3, 4]].map((pr, k) => {
            const cx = [380, 960, 1540][k];
            return (
              <g key={k}>
                {pr.map((h, j) => {
                  const x = cx + (j === 0 ? -110 : 110);
                  return (
                    <g key={j}>
                      <rect x={x - 45} y={700 - 55 * h} width={90} height={55 * h} rx={8} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={4} />
                      <text x={x} y={700 - 55 * h - 36} fontSize={56} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{h}</text>
                    </g>
                  );
                })}
                <text x={cx} y={690} fontSize={60} fontWeight={900} textAnchor="middle" fill={VIO}>↔</text>
                <text x={cx} y={770} fontSize={56} fontWeight={800} textAnchor="middle" fill={INK}>= 7</text>
                {ring(cx + 110, 700, [6, 5, 4][k] * 55 / 40)}
              </g>
            );
          })}
          <line x1={150} y1={700} x2={1770} y2={700} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Stage>
      <Tx x={900} y={190} w={400} start={L(0, 0.5)} end={L(1, 0)} size={56} color={GRN} box edge={GRN} align="center">top</Tx>
      <Tx x={380} y={110} w={1160} start={L(2, 0.4)} size={52} box edge={AMB} align="center">top ≥ both ends, so top ≥ 4</Tx>
      <Strip cx={960} y={250} k={2.2} start={L(3, 0.05)} cards={[{}, {}, {}]} />
      <Tx x={380} y={620} w={1160} start={L(3, 0.4)} size={52} align="center">three cases to count</Tx>
    </>
  );
};

const Four: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const d = { h: 4, at: -100 };
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={[null, null, 4, null, null]} faceAt={-50} roleAt={-50} z={L(1, 0.0) + 12} dash={{ h: 4, at: L(0, 0.1) }} />
        <Trail lay={LB} hs={[3, null, 4, null, 4]} a={L(1, 0.0)} z={L(5, 0.0) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 3, to: 4, at: L(2, 0.5) }, { col: 3, from: 4, to: 4, at: L(3, 0.45) }]} />
        <Trail lay={LB} hs={[4, null, 4, null, 3]} a={L(5, 0.0)} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 4, to: 4, at: L(5, 0.3) }, { col: 3, from: 3, to: 4, at: L(5, 0.45) }]} />
        <Pairs start={-50} end={L(1, 0.0)} dashH={4} fade={[0, 1]} fadeAt={L(0, 0.45)} />
        <Trail lay={LS} hs={[3, 3, 4, 4, 4]} a={L(4, 0.5)} z={L(5, 0.0)} faceAt={-100} />
        <Trail lay={LS2} hs={[3, 4, 4, 4, 4]} a={L(4, 0.65)} z={L(5, 0.0)} faceAt={-100} />
        <Trail lay={LS} hs={[4, 4, 4, 4, 3]} a={L(5, 0.35)} faceAt={-100} />
        <Trail lay={LS2} hs={[4, 4, 4, 3, 3]} a={L(5, 0.5)} faceAt={-100} />
      </Stage>
      <Tx x={480} y={410} w={200} start={L(2, 0.7)} end={L(5, 0)} size={42} color={AMB} align="center">2 choices</Tx>
      <Tx x={800} y={410} w={200} start={L(3, 0.7)} end={L(5, 0)} size={42} color={AMB} align="center">1 choice</Tx>
      <Tx x={480} y={410} w={200} start={L(5, 0.45)} size={42} color={AMB} align="center">1 choice</Tx>
      <Tx x={800} y={410} w={200} start={L(5, 0.6)} size={42} color={AMB} align="center">2 choices</Tx>
      <Eq x={1250} y={200} start={L(4, 0.35)} tex={S`2 \times 1 = 2`} size={58} />
      <Eq x={1250} y={268} start={L(5, 0.25)} tex={S`1 \times 2 = 2`} size={58} />
      <Tx x={1560} y={285} w={300} start={L(5, 0.3)} size={40} color={GREY}>swap the ends</Tx>
      <Eq x={1250} y={640} start={L(5, 0.7)} tex={S`2 + 2 = 4`} size={64} color={OK} />
      <Strip cx={1270} y={60} k={0.95} start={-50} cards={[{ v: '4', at: L(5, 0.8) }, {}, {}]} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const d = { h: 5, at: -100 };
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={[null, null, 5, null, null]} faceAt={-50} roleAt={-50} z={L(1, 0.0) + 12} dash={{ h: 5, at: L(0, 0.1) }} />
        <Trail lay={LB} hs={[2, null, 5, null, 5]} a={L(1, 0.0)} z={L(2, 0.0) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 2, to: 5, at: L(1, 0.35) }, { col: 3, from: 5, to: 5, at: L(1, 0.65) }]} />
        <Trail lay={LB} hs={[3, null, 5, null, 4]} a={L(2, 0.0)} z={L(3, 0.0) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 3, to: 5, at: L(2, 0.3) }, { col: 3, from: 4, to: 5, at: L(2, 0.6) }]} />
        <Trail lay={LB} hs={[4, null, 5, null, 3]} a={L(3, 0.0)} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 4, to: 5, at: L(3, 0.1) }, { col: 3, from: 3, to: 5, at: L(3, 0.2) }]} />
        <Pairs start={-50} end={L(1, 0.0)} dashH={5} fade={[0]} fadeAt={L(0, 0.45)} />
      </Stage>
      <CaseTable start={L(1, 0.5)} rows={[
        { first: 2, last: 5, a: 4, b: 1, tr: 4, at: L(1, 0.8) },
        { first: 3, last: 4, a: 3, b: 2, tr: 6, at: L(2, 0.8) },
        { first: 4, last: 3, a: 2, b: 3, tr: 6, at: L(3, 0.3) },
        { first: 5, last: 2, a: 1, b: 4, tr: 4, at: L(3, 0.45) },
      ]} />
      <Tx x={1300} y={620} w={560} start={L(3, 0.15)} size={42} color={GREY} align="center">⇅ swap the ends</Tx>
      <Eq x={1200} y={675} start={L(3, 0.7)} tex={S`4 + 6 + 6 + 4 = 20`} size={60} color={OK} />
      <Strip cx={1270} y={60} k={0.95} start={-50} cards={[{ v: '4', at: -50 }, { v: '20', at: L(3, 0.85) }, {}]} />
    </>
  );
};

const Six: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const d = { h: 6, at: -100 };
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={[null, null, 6, null, null]} faceAt={-50} roleAt={-50} z={L(1, 0.0) + 12} dash={{ h: 6, at: L(0, 0.1) }} />
        <Trail lay={LB} hs={[1, null, 6, null, 6]} a={L(1, 0.0)} z={L(2, 0.0) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 1, to: 6, at: L(1, 0.3) }, { col: 3, from: 6, to: 6, at: L(1, 0.6) }]} />
        <Trail lay={LB} hs={[2, null, 6, null, 5]} a={L(2, 0.0)} z={L(2, 0.5) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 2, to: 6, at: L(2, 0.1) }, { col: 3, from: 5, to: 6, at: L(2, 0.25) }]} />
        <Trail lay={LB} hs={[3, null, 6, null, 4]} a={L(2, 0.5)} z={L(3, 0.45) + 12} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 3, to: 6, at: L(2, 0.6) }, { col: 3, from: 4, to: 6, at: L(2, 0.7) }]} />
        <Trail lay={LB} hs={[4, null, 6, null, 3]} a={L(3, 0.45)} faceAt={-100} roleAt={-100} dash={d}
          slots={[{ col: 1, from: 4, to: 6, at: L(3, 0.5) }, { col: 3, from: 3, to: 6, at: L(3, 0.6) }]} />
        <Pairs start={-50} end={L(1, 0.0)} dashH={6} />
      </Stage>
      <CaseTable start={L(1, 0.5)} rows={[
        { first: 1, last: 6, a: 6, b: 1, tr: 6, at: L(1, 0.7) },
        { first: 2, last: 5, a: 5, b: 2, tr: 10, at: L(2, 0.35) },
        { first: 3, last: 4, a: 4, b: 3, tr: 12, at: L(2, 0.8) },
      ]} />
      <Eq x={1200} y={545} start={L(3, 0.1)} tex={S`6 + 10 + 12 = 28`} size={60} />
      <Eq x={1200} y={635} start={L(3, 0.5)} tex={S`28 \times 2 = 56`} size={60} color={OK} />
      <Tx x={1480} y={725} w={380} start={L(3, 0.5)} size={40} color={GREY} align="center">swap the ends</Tx>
      <Strip cx={1270} y={60} k={0.95} start={-50} cards={[{ v: '4', at: -50 }, { v: '20', at: -50 }, { v: '56', at: L(3, 0.85) }]} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Strip cx={960} y={130} k={2.2} start={-30} cards={[{ v: '4', at: -50 }, { v: '20', at: -50 }, { v: '56', at: -50 }]} />
      <Eq x={520} y={420} start={L(0, 0.5)} end={L(1, 0.3)} tex={S`4 + 20 + 56`} size={100} />
      <Eq x={520} y={420} start={L(1, 0.3)} tex={S`4 + 20 + 56 = 80`} size={100} color={OK} />
      {F(f, L(1, 0.5), 10) > 0 && (
        <div style={{ position: 'absolute', left: 1440, top: 420, width: 120, height: 120, borderRadius: 999, background: OK, color: '#fff', fontSize: 80, fontWeight: 900, textAlign: 'center', lineHeight: '120px', transform: `scale(${pop(f, L(1, 0.5))})` }}>E</div>
      )}
      <Stage>
        {range(9).map((i) => {
          const p = pop(f, L(1, 0.4) + i * 4);
          const hh = [90, 140, 110, 170, 120, 150, 100, 130, 95][i];
          const x = 150 + i * 200;
          return <polygon key={i} points={`${x - 90},800 ${x},${800 - hh * p} ${x + 90},800`} fill="rgba(12,194,129,0.28)" stroke={GRN} strokeWidth={5} strokeLinejoin="round" />;
        })}
        <line x1={40} y1={800} x2={1880} y2={800} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      </Stage>
      <Chime at={endOf(scene, 1)} />
    </>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ar = F(f, L(0, 0.35), 14);
  return (
    <>
      <Stage>
        <Trail lay={LM} hs={MAIN} faceAt={-50} flag={-100} />
        <line x1={960} y1={300} x2={960} y2={720} stroke={VIO} strokeWidth={6} strokeDasharray="16 12" opacity={F(f, L(0, 0.2), 14)} />
        <Trail lay={LMR} hs={[5, 5, 6, 4, 2]} a={L(1, 0.0)} faceAt={L(1, 0.0)} flag={-100} grey={{ at: L(3, 0.1), to: 0.22 }} />
        <g opacity={ar}>
          <line x1={1110} y1={540} x2={820} y2={540} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
          <polygon points="800,540 840,516 840,564" fill={VIO} />
        </g>
        <BigX x={960} y={185} r={36} start={L(2, 0.5)} end={L(3, 0.2)} />
      </Stage>
      <Tx x={800} y={470} w={330} start={L(0, 0.35)} size={38} color={VIO} align="center"><span style={{ background: C.bg, padding: "0 8px" }}>read backward</span></Tx>
      <Eq cx={960} y={735} start={L(1, 0.6)} end={L(3, 0.0)} tex={S`5 + 2 = 7`} size={64} color={VIO} />
      <Tx x={660} y={30} w={600} start={L(2, 0.15)} end={L(3, 0.2)} size={52} align="center" box edge={AMB}>7 is odd</Tx>
      <Eq cx={960} y={135} start={L(2, 0.35)} end={L(3, 0.2)} tex={S`a_1 = a_5`} size={64} />
      <Tx x={660} y={235} w={600} start={L(2, 0.65)} end={L(3, 0.2)} size={44} color={RED} align="center">never its own twin</Tx>
      <Pill y={770} start={L(3, 0.3)} w={820}>count half, then × 2</Pill>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = (s: string, a: number): GCell => ({ t: s, at: a });
  return (
    <>
      <Grid start={-30} rows={[
        { ends: '1, 6', at: L(0, 0.05), cells: [null, null, t(S`6 \times 1`, L(0, 0.55))], sum: t('6', L(0, 0.8)) },
        { ends: '2, 5', at: L(1, 0.05), cells: [null, t(S`4 \times 1`, L(1, 0.3)), t(S`5 \times 2`, L(1, 0.5))], sum: t(S`4 + 10 = 14`, L(1, 0.8)) },
        { ends: '3, 4', at: L(2, 0.05), lit: { at: L(2, 0.2), end: L(3, 0.0) }, cells: [t(S`2 \times 1`, L(3, 0.1)), t(S`3 \times 2`, L(3, 0.3)), t(S`4 \times 3`, L(3, 0.5))], sum: t(S`2 + 6 + 12 = 20`, L(3, 0.8)) },
      ]} />
      <Eq x={160} y={620} start={L(4, 0.1)} tex={S`6 + 14 + 20 = 40`} size={60} />
      <Eq x={160} y={705} start={L(4, 0.45)} tex={S`40 \times 2 = 80`} size={64} color={OK} />
      <Tx x={720} y={700} w={800} start={L(4, 0.75)} size={46} color={OK}>✓ same 80 as Solution 1</Tx>
      <Pill y={770} start={L(5, 0.15)} w={1300} cx={1100}>flip changes nothing → count half, double</Pill>
    </>
  );
};

const Card: React.FC<{ chip: string; start: number; end?: number; children: React.ReactNode }> = ({ chip, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 260, top: 100, width: 1400, height: 710, borderRadius: 32, background: '#fff', border: `7px solid ${RED}`, boxSizing: 'border-box', opacity: o, boxShadow: '0 6px 24px rgba(239,67,67,0.12)' }}>
      <div style={{ position: 'absolute', left: 28, top: 22, width: 90, height: 90, borderRadius: 999, background: RED, color: '#fff', fontSize: 58, fontWeight: 900, textAlign: 'center', lineHeight: '90px' }}>{chip}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const LT1 = mk(380, 110, 690, 45, 90, 62, 48);
  const LT2 = mk(1100, 110, 690, 45, 90, 62, 48);
  const hop = (a: number, b: number, at0: number) => {
    const x1 = 560 + 400 * a;
    const x2 = 560 + 400 * b;
    return <path d={`M ${x1} 440 Q ${(x1 + x2) / 2} 330 ${x2} 440`} fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" opacity={F(f, at0, 12)} />;
  };
  return (
    <>
      <Card chip="B" start={-30} end={L(2, 0)}>
        <Eq cx={700} y={230} start={L(0, 0.35)} end={L(1, 0.0)} tex={S`6 + 14 + 20 = 40`} size={80} />
        <Tx x={350} y={350} w={700} start={L(0, 0.7)} end={L(1, 0.0)} size={46} color={RED} align="center">forgot the mirror twins</Tx>
      </Card>
      <Card chip="A" start={L(2, 0)} end={L(4, 0)}>
        <Eq cx={700} y={170} start={L(2, 0.3)} end={L(3, 0.0)} tex={S`(\text{top} - \text{first}) \times (\text{top} - \text{last})`} size={52} />
        <Eq cx={700} y={330} start={L(2, 0.6)} end={L(3, 0.0)} tex={S`0 + 4 + 20 = 24`} size={76} color={RED} />
      </Card>
      <Card chip="D" start={L(4, 0)} end={L(5, 0)}>{null}</Card>
      <Card chip="C" start={L(5, 0)}>{null}</Card>
      <Strip cx={960} y={260} k={1.6} start={L(4, 0.05)} end={L(5, 0.0)} cards={[{ v: '4', at: -50 }, { v: '20', at: -50 }, { v: '56', at: -50 }]} struck={{ i: 0, at: L(4, 0.35) }} />
      <Eq cx={960} y={540} start={L(4, 0.6)} end={L(5, 0.0)} tex={S`20 + 56 = 76`} size={84} color={RED} />
      <Strip cx={960} y={200} k={1.6} start={L(5, 0.05)} cards={[{ v: '4', at: -50 }, { v: '20', at: -50 }, { v: '56', at: -50 }]} only={{ i: 2, at: L(5, 0.2) }} />
      <Tx x={620} y={400} w={680} start={L(5, 0.4)} size={42} color={RED} align="center">only a middle of six</Tx>
      <Tx x={1230} y={540} w={400} start={L(5, 0.7)} size={42} color={GRN} align="center">this trail has top 4</Tx>
      <Stage>
        {/* B: the two trails */}
        <Trail lay={LT1} hs={MAIN} a={L(1, 0.05)} z={L(2, 0)} faceAt={-50} flag={-100} />
        <Trail lay={LT2} hs={[5, 5, 6, 4, 2]} a={L(1, 0.05)} z={L(2, 0)} faceAt={-50} flag={-100} />
        <g opacity={vis(f, L(1, 0.4), L(2, 0))}>
          <text x={960} y={470} fontSize={100} fontWeight={900} textAnchor="middle" fill={RED}>≠</text>
        </g>
        {/* A: number line 4, 5, 6 */}
        <g opacity={vis(f, L(3, 0.0), L(4, 0))}>
          <line x1={480} y1={440} x2={1440} y2={440} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {[4, 5, 6].map((n, i) => (
            <g key={n}>
              <circle cx={560 + 400 * i} cy={440} r={22} fill={F(f, L(3, 0.55) + i * 8, 8) > 0.5 ? AMB : '#fff'} stroke={INK} strokeWidth={6} />
              <text x={560 + 400 * i} y={520} fontSize={64} fontWeight={800} textAnchor="middle" fill={INK}>{n}</text>
              {F(f, L(3, 0.55) + i * 8, 8) > 0.2 && <text x={560 + 400 * i} y={400} fontSize={48} fontWeight={900} textAnchor="middle" fill={AMB}>{i + 1}</text>}
            </g>
          ))}
          {hop(0, 1, L(3, 0.15))}
          {hop(1, 2, L(3, 0.3))}
          {F(f, L(3, 0.15), 8) > 0 && <text x={760} y={340} fontSize={48} fontWeight={900} textAnchor="middle" fill={RED}>1</text>}
          {F(f, L(3, 0.3), 8) > 0 && <text x={1160} y={340} fontSize={48} fontWeight={900} textAnchor="middle" fill={RED}>2</text>}
        </g>
      </Stage>
      <Eq x={420} y={610} start={L(3, 0.4)} end={L(4, 0)} tex={S`6 - 4 = 2`} size={64} color={RED} />
      <Eq x={900} y={610} start={L(3, 0.75)} end={L(4, 0)} tex={S`6 - 4 + 1 = 3`} size={64} color={AMB} />
      <Stage>
        {/* C: a valid trail with top 4 */}
        <Trail lay={mk(740, 110, 760, 40, 80, 62, 48)} hs={[3, 3, 4, 4, 4]} a={L(5, 0.65)} faceAt={L(5, 0.65)} />
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <VariantBody start={L(0, 0.1)} swap={L(1, 0.4)} />;
};

const Qs: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {LB.xs.map((x, i) => {
        const p = Math.min(1.1, pop(f, start + i * 5));
        const r = ROLE(i);
        return (
          <g key={i} transform={`translate(${x - 140 + 0} ${500}) scale(${p})`}>
            <rect x={-48} y={-48} width={96} height={96} rx={20} fill={i === 2 ? GRN : '#fff'} stroke={r.edge} strokeWidth={6} />
            <text x={0} y={3} fontSize={72} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={i === 2 ? '#fff' : INK}>?</text>
          </g>
        );
      })}
    </g>
  );
};

const VariantBody: React.FC<{ start: number; swap: number }> = ({ start, swap }) => {
  const f = useCurrentFrame();
  const sw = swap < 0 ? 1 : F(f, swap, 14);
  return (
    <>
      <Stage>
        <Qs start={start} />
      </Stage>
      <Eq x={1200} y={70} start={start + 6} tex={S`a_1 \le a_2 \le a_3`} size={60} />
      <Eq x={1200} y={150} start={start + 14} tex={S`a_3 \ge a_4 \ge a_5`} size={60} />
      <div style={{ position: 'absolute', left: 1200, top: 235, whiteSpace: 'nowrap', opacity: F(f, start + 22, 14) * (1 - sw), transform: 'translateY(0)' }}>
        <Tex tex={S`a_1 + a_5 = 7`} size={64} />
      </div>
      <div style={{ position: 'absolute', left: 1200, top: 235, whiteSpace: 'nowrap', opacity: sw }}>
        <Mk on={swap < 0 ? -999 : swap} color="239,67,67"><Tex tex={S`a_1 + a_5 = \textcolor{#ef4343}{8}`} size={64} /></Mk>
      </div>
      <Tx x={260} y={600} w={760} start={start + 30} size={60} box edge={GRN} align="center">sequences = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantBody start={-60} swap={-1} />
    <Countdown scene={scene} seconds={5} x={1530} y={595} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t = (s: string, a: number): GCell => ({ t: s, at: a });
  const pairs = [L(0, 0.35), L(0, 0.55), L(0, 0.75)];
  return (
    <>
      <Grid start={L(0, 0.1)} rows={[
        { ends: '2, 6', at: pairs[0], cells: [null, null, t(S`5 \times 1`, L(1, 0.5))], sum: t('5', L(1, 0.8)) },
        { ends: '3, 5', at: pairs[1], cells: [null, t(S`3 \times 1`, L(2, 0.3)), t(S`4 \times 2`, L(2, 0.5))], sum: t(S`3 + 8 = 11`, L(2, 0.8)) },
        { ends: '4, 4', at: pairs[2], cells: [t(S`1 \times 1`, L(5, 0.2)), t(S`2 \times 2`, L(5, 0.4)), t(S`3 \times 3`, L(5, 0.6))], sum: t(S`1 + 4 + 9 = 14`, L(5, 0.85)) },
      ]} />
      <Eq x={160} y={590} start={L(3, 0.2)} tex={S`5 + 11 = 16`} size={56} />
      <Eq x={160} y={665} start={L(3, 0.6)} tex={S`16 \times 2 = 32`} size={56} />
      <Eq x={160} y={745} start={L(6, 0.3)} tex={S`32 + 14 = 46`} size={64} color={OK} box edge={OK} />
      <Stage>
        <g opacity={vis(f, L(4, 0.1), L(5, 0.0))}>
          <line x1={1000} y1={800} x2={1800} y2={800} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          {[1250, 1550].map((x, i) => (
            <g key={i}>
              <rect x={x - 55} y={800 - 40 * 4} width={110} height={160} rx={10} fill="rgba(123,97,255,0.30)" stroke={VIO} strokeWidth={4} />
              <text x={x} y={800 - 160 - 36} fontSize={56} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>4</text>
            </g>
          ))}
          <text x={1400} y={725} fontSize={80} fontWeight={900} textAnchor="middle" fill={VIO}>⇄</text>
        </g>
      </Stage>
      <Tx x={1000} y={500} w={360} start={L(4, 0.35)} end={L(5, 0.0)} size={44} color={VIO} align="center">same ends</Tx>
      <Tx x={1400} y={500} w={360} start={L(4, 0.65)} end={L(5, 0.0)} size={44} color={RED} align="center">no × 2</Tx>
      <Chime at={endOf(scene, 6)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Trail lay={LB} hs={MAIN} faceAt={-50} roleAt={-50} flag={L(0, 0.4)} z={L(1, 0.5)} endGlow={L(1, 0.2)} />
        <Trail lay={LB} hs={[2, null, 6, null, 5]} a={L(1, 0.5) - 12} faceAt={-100} roleAt={-100} flag={-100} endGlow={L(1, 0.25)}
          slots={[{ col: 1, from: 2, to: 6, at: L(1, 0.55) }, { col: 3, from: 5, to: 6, at: L(1, 0.75) }]} />
      </Stage>
      <Tx x={900} y={150} w={400} start={L(0, 0.5)} size={56} color={GRN} box edge={GRN} align="center">top first</Tx>
      <Tx x={1250} y={250} w={600} start={L(1, 0.3)} size={46} color={VIO} align="center">then the ends lock</Tx>
      <Tx x={1250} y={380} w={600} start={L(1, 0.7)} size={46} align="center"><span style={{ color: AMB }}>2nd roll</span> × <span style={{ color: AMB }}>4th roll</span></Tx>
      <Eq x={1400} y={470} start={L(1, 0.85)} tex={S`5 \times 2`} size={80} color={AMB} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-top': Top,
  'sol1-four': Four,
  'sol1-five': Five,
  'sol1-six': Six,
  'sol1-total': Total,
  'sol2-mirror': Mirror,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 2, 4, 6, 5, 5 trail with die faces, ends purple, flag on the top. No answer, no choices.
export const Thumb: React.FC = () => {
  const hs = MAIN;
  const xs = [120, 260, 400, 540, 680];
  const base = 610;
  const u = 56;
  const tile = 90;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">How Many</span>, <span key="b" style={{ color: RED }}>Trails?</span>]}>
      <svg viewBox="30 60 740 600" style={{ width: '100%', height: '100%' }}>
        <line x1={50} y1={base} x2={750} y2={base} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        {hs.map((h, i) => {
          const r = ROLE(i);
          const top = base - u * h;
          return (
            <g key={i}>
              <rect x={xs[i] - 62} y={top} width={124} height={u * h} rx={12} fill={r.fill} stroke={r.edge} strokeWidth={5} />
              <rect x={xs[i] - tile / 2} y={top - tile - 8} width={tile} height={tile} rx={20} fill={i === 2 ? GRN : '#fff'} stroke={r.edge} strokeWidth={6} />
              <text x={xs[i]} y={top - tile / 2 - 5} fontSize={70} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={i === 2 ? '#fff' : INK}>{h}</text>
            </g>
          );
        })}
        <polyline points={hs.map((h, i) => `${xs[i]},${base - u * h}`).join(' ')} fill="none" stroke={INK} strokeWidth={5} opacity={0.45} />
        <line x1={xs[2]} y1={base - u * 6 - tile - 12} x2={xs[2]} y2={base - u * 6 - tile - 112} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <polygon points={`${xs[2]},${base - u * 6 - tile - 112} ${xs[2] + 60},${base - u * 6 - tile - 88} ${xs[2]},${base - u * 6 - tile - 64}`} fill={AMB} />
      </svg>
    </ThumbFrame>
  );
};
