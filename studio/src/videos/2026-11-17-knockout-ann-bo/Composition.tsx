import { createContext, useContext } from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-knockout-ann-bo';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANN = C.primary;
const BO = C.violet;
const GREY = '#dee2e6';
const LINE = '#adb5bd';
const ERR = C.red;
const OK = C.green;
const AMB = C.amber;

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- generic helpers ----------
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.002) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = BO, size = 44, c, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const X: React.FC<{ x: number; y: number; tex: string; size?: number; start: number; end?: number; color?: string; strike?: number; c?: boolean }> = ({ x, y, tex, size = 60, start, end, color = C.ink, strike, c }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block', opacity: sp > 0 ? 1 - 0.55 * sp : 1 }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, width: `calc(${sp * 100}% + 20px)`, background: ERR, borderRadius: 5, transform: 'rotate(-2deg)' }} />}
      </div>
    </div>
  );
};

const W: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, weight = 800, c, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- choices ----------
const VALS = ['\\dfrac{1}{64}', '\\dfrac{1}{56}', '\\dfrac{1}{28}', '\\dfrac{1}{16}', '\\dfrac{1}{7}'];
const Choices: React.FC<{ x: number; y: number; size?: number; starts: number[]; pulse?: number[]; lit?: number; litAt?: number; bad?: { i: number; at: number }[]; o?: number }> = ({ x, y, size = 56, starts, pulse = [], lit, litAt = 0, bad = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: o }}>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i] ?? starts[0], 10), display: 'flex', alignItems: 'center', gap: 10, background: on ? 'rgba(33,196,93,0.16)' : isBad ? 'rgba(239,67,67,0.1)' : C.card, border: `5px solid ${on ? OK : isBad ? ERR : pl ? BO : 'transparent'}`, borderRadius: 20, padding: '8px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: pl ? 'scale(1.06)' : undefined }}>
            <span style={{ color: C.muted, fontSize: size * 0.6, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} color={isBad ? ERR : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the groups board (design coordinates, scaled) ----------
const SC = createContext(1);
const SEATS = [
  [230, 400, 570, 740],
  [1150, 1320, 1490, 1660],
];
const SY = 710;
const R1X = [
  [315, 655],
  [1235, 1575],
];
const R1Y = 580;
const WX = [485, 1405];
const WY = 450;
const FIN = { x: 960, y: 200 };
const P = (x: number, y: number) => ({ x, y });
const seat = (g: number, k: number) => P(SEATS[g][k], SY);
const r1 = (g: number, k: number) => P(R1X[g][k], R1Y);
const win = (g: number) => P(WX[g], WY);

type BoardProps = { s?: number; tx?: number; ty?: number; o?: number; panelsAt?: number; linesAt?: number; finalAt?: number; glowAt?: number; finalNode?: React.ReactNode; rings?: { x: number; y: number; color: string; at: number; pulse?: number }[]; children?: React.ReactNode };
const FULL = { s: 1, tx: 0, ty: 0 };
const HALF = { s: 0.62, tx: -46.8, ty: 80 };

const Board: React.FC<BoardProps> = ({ s = 1, tx = 0, ty = 0, o = 1, panelsAt = -99, linesAt = -99, finalAt = -99, glowAt, finalNode, rings = [], children }) => {
  const f = useCurrentFrame();
  const po = ease(f, panelsAt, 14);
  const lo = ease(f, linesAt, 16);
  const fo = ease(f, finalAt, 14);
  const glow = glowAt !== undefined ? ease(f, glowAt, 12) : 0;
  return (
    <SC.Provider value={s}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})`, opacity: o }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <g opacity={po}>
            {[0, 1].map((g) => (
              <g key={g}>
                <rect x={g ? 1060 : 140} y={280} width={720} height={520} rx={36} fill="#fff" stroke={C.line} strokeWidth={4} />
                <text x={g ? 1090 : 170} y={335} fontSize={44} fontWeight={800} fill={C.muted} fontFamily="inherit">
                  {`Group ${g + 1}`}
                </text>
                {SEATS[g].map((x) => (
                  <circle key={x} cx={x} cy={SY} r={46} fill="none" stroke={LINE} strokeWidth={4} strokeDasharray="10 8" />
                ))}
              </g>
            ))}
          </g>
          <g opacity={lo} fill="none" stroke={LINE} strokeWidth={4}>
            {[0, 1].map((g) => (
              <g key={g}>
                {[0, 1].map((k) => {
                  const a = SEATS[g][2 * k];
                  const b = SEATS[g][2 * k + 1];
                  const m = R1X[g][k];
                  return (
                    <g key={k}>
                      <path d={`M${a} 670 V645 H${b} V670 M${m} 645 V620`} />
                      <rect x={m - 60} y={540} width={120} height={80} rx={18} fill="#fff" />
                    </g>
                  );
                })}
                <path d={`M${R1X[g][0]} 540 V505 H${R1X[g][1]} M${WX[g]} 505 V490`} />
                <rect x={WX[g] - 60} y={410} width={120} height={80} rx={18} fill="#fff" />
                <path d={`M${WX[g]} 410 V365`} />
              </g>
            ))}
            <path d="M485 365 H1405 M960 365 V255" />
          </g>
        </svg>
        {rings.map((r, i) => {
          const p = ease(f, r.at, 10);
          const pl = r.pulse !== undefined && f >= r.pulse && f < r.pulse + 24 ? 1 + 0.18 * Math.sin(((f - r.pulse) / 24) * Math.PI) : 1;
          return <div key={i} style={{ position: 'absolute', left: r.x - 56, top: r.y - 56, width: 112, height: 112, borderRadius: '50%', border: `8px solid ${r.color}`, boxSizing: 'border-box', opacity: p, transform: `scale(${pl})` }} />;
        })}
        <div style={{ position: 'absolute', left: FIN.x - 240, top: FIN.y - 55, width: 480, height: 110, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${glow > 0 ? AMB : LINE}`, boxShadow: glow > 0 ? `0 0 ${50 * glow}px rgba(245,159,10,${0.5 * glow})` : undefined, opacity: fo, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {finalNode ?? 'Final'}
        </div>
        {children}
      </div>
    </SC.Provider>
  );
};

type Step = { at: number; x: number; y: number };
const Tok: React.FC<{ k: 'ann' | 'bo' | 'g'; x: number; y: number; steps?: Step[]; show?: number; out?: number; dimFrom?: number; dimTo?: number; r?: number; labUp?: number; labOff?: number }> = ({ k, x, y, steps = [], show = -99, out, dimFrom, dimTo, r = 40, labUp, labOff }) => {
  const f = useCurrentFrame();
  const s = useContext(SC);
  let px = x;
  let py = y;
  let ax = x;
  let ay = y;
  for (const st of steps) {
    if (f < st.at) break;
    const p = ease(f, st.at, 9);
    px = ax + (st.x - ax) * p;
    py = ay + (st.y - ay) * p;
    ax = st.x;
    ay = st.y;
  }
  const color = k === 'ann' ? ANN : k === 'bo' ? BO : GREY;
  const dim = dimFrom !== undefined && f >= dimFrom && (dimTo === undefined || f < dimTo);
  const o = ease(f, show, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim ? 0.35 : 1);
  if (o <= 0.002) return null;
  const lab = Math.min(44 / s, 72);
  const up = labUp !== undefined && f >= labUp;
  const labHidden = labOff !== undefined && f >= labOff;
  return (
    <div style={{ position: 'absolute', left: px - r, top: py - r, width: 2 * r, height: 2 * r, opacity: o }}>
      <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, border: `4px solid ${k === 'g' ? LINE : '#fff'}`, boxSizing: 'border-box', boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }} />
      {k !== 'g' && !labHidden && (
        <div style={{ position: 'absolute', left: '50%', ...(up ? { bottom: 2 * r + 2 } : { top: 2 * r + 2 }), transform: 'translateX(-50%)', fontSize: lab, fontWeight: 900, color, background: 'rgba(255,255,255,0.9)', borderRadius: 12, padding: '0 10px', lineHeight: 1.1 }}>{k === 'ann' ? 'Ann' : 'Bo'}</div>
      )}
      {dim && <div style={{ position: 'absolute', left: 0, top: 0, width: 2 * r, height: 2 * r, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 2 * r, fontWeight: 900, color: ERR, lineHeight: 1 }}>✗</div>}
    </div>
  );
};

const Half: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  const s = useContext(SC);
  const p = pop(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < start || o <= 0.002) return null;
  const fs = Math.min(44 / s, 80);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, opacity: o, background: '#fff', border: `5px solid ${AMB}`, color: AMB, borderRadius: 999, padding: '2px 22px', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap' }}>1/2</div>
  );
};

const Ghost: React.FC<{ q?: boolean }> = ({ q = true }) => (
  <span style={{ display: 'inline-flex', gap: 14, alignItems: 'baseline', fontSize: 44 }}>
    <span style={{ fontSize: 48, color: C.ink }}>Final</span>
    <span style={{ color: ANN, opacity: 0.55 }}>Ann</span>
    {q && <span style={{ color: C.muted }}>?</span>}
    <span style={{ color: BO, opacity: 0.55 }}>Bo</span>
  </span>
);

// initial seating used by several scenes: Ann G1 seat 2, Bo G2 seat 3
const ANN_AT = seat(0, 1);
const BO_AT = seat(1, 2);
const GREYS: [number, number][] = [
  [0, 0],
  [0, 2],
  [0, 3],
  [1, 0],
  [1, 1],
  [1, 3],
];

// ---------- 16-player board ----------
const S8 = (g: number, k: number) => P((g ? 1054 : 214) + 92 * k, 760);
const R8 = (g: number, r: number, k: number) => {
  const n = 8 >> (r + 1);
  const span = 2 ** (r + 1);
  void n;
  const first = (g ? 1054 : 214) + 92 * (k * span) + (92 * (span - 1)) / 2;
  return P(first, 690 - 70 * r);
};
const W8 = (g: number) => R8(g, 2, 0);
type Board8Props = { s?: number; tx?: number; ty?: number; linesAt?: number; lit?: number[]; rings?: BoardProps['rings']; finalNode?: React.ReactNode; glowAt?: number; children?: React.ReactNode };
const Board8: React.FC<Board8Props> = ({ s = 1, tx = 0, ty = 0, linesAt = -99, lit = [], rings = [], finalNode, glowAt, children }) => {
  const f = useCurrentFrame();
  const lo = ease(f, linesAt, 16);
  const glow = glowAt !== undefined ? ease(f, glowAt, 12) : 0;
  return (
    <SC.Provider value={s}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1].map((g) => (
            <g key={g}>
              <rect x={g ? 980 : 140} y={470} width={800} height={370} rx={36} fill="#fff" stroke={C.line} strokeWidth={4} />
              <text x={g ? 1010 : 170} y={520} fontSize={44} fontWeight={800} fill={C.muted} fontFamily="inherit">{`Group ${g + 1}`}</text>
              {range(8).map((k) => (
                <circle key={k} cx={S8(g, k).x} cy={760} r={36} fill="none" stroke={LINE} strokeWidth={4} strokeDasharray="9 7" />
              ))}
            </g>
          ))}
          <g opacity={lo} fill="none" stroke={LINE} strokeWidth={4}>
            {[0, 1].map((g) => (
              <g key={g}>
                {range(3).flatMap((r) =>
                  range(8 >> (r + 1)).map((k) => {
                    const c = R8(g, r, k);
                    const a = r === 0 ? S8(g, 2 * k) : R8(g, r - 1, 2 * k);
                    const b = r === 0 ? S8(g, 2 * k + 1) : R8(g, r - 1, 2 * k + 1);
                    const ya = r === 0 ? 725 : a.y - 25;
                    const yj = c.y + 38;
                    const litF = lit[r];
                    const on = litF !== undefined && f >= litF;
                    return (
                      <g key={`${r}-${k}`}>
                        <path d={`M${a.x} ${ya} V${yj} H${b.x} V${ya} M${c.x} ${yj} V${c.y + 25}`} />
                        <rect x={c.x - 45} y={c.y - 25} width={90} height={50} rx={14} fill={on ? 'rgba(245,159,10,0.28)' : '#fff'} stroke={on ? AMB : LINE} />
                      </g>
                    );
                  }),
                )}
                <path d={`M${W8(g).x} ${W8(g).y - 25} V445`} />
              </g>
            ))}
            <path d={`M${W8(0).x} 445 H${W8(1).x} M960 445 V420`} />
          </g>
        </svg>
        {rings.map((r, i) => {
          const p = ease(f, r.at, 10);
          const pl = r.pulse !== undefined && f >= r.pulse && f < r.pulse + 24 ? 1 + 0.18 * Math.sin(((f - r.pulse) / 24) * Math.PI) : 1;
          return <div key={i} style={{ position: 'absolute', left: r.x - 40, top: r.y - 40, width: 80, height: 80, borderRadius: '50%', border: `7px solid ${r.color}`, boxSizing: 'border-box', opacity: p, transform: `scale(${pl})` }} />;
        })}
        <div style={{ position: 'absolute', left: 960 - 240, top: 320, width: 480, height: 100, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `5px solid ${glow > 0 ? AMB : LINE}`, boxShadow: glow > 0 ? `0 0 ${50 * glow}px rgba(245,159,10,${0.5 * glow})` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
          {finalNode ?? 'Final'}
        </div>
        {children}
      </div>
    </SC.Provider>
  );
};

// ---------- the question ----------
const Q: React.FC<{ marks?: Partial<Record<'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g', number>>; size?: number }> = ({ marks = {}, size = 48 }) => {
  const m = (k: 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g') => marks[k] ?? 1e9;
  return (
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      <Mark on={m('a')}>Eight players</Mark>, including Ann and Bo, are split at random into <Mark on={m('b')}>two groups of 4</Mark>. Each group plays a <Mark on={m('c')}>knockout</Mark> to find a winner, and <Mark on={m('d')}>the two winners play the final</Mark>. In every game,{' '}
      <Mark on={m('e')}>each player is equally likely to win</Mark>. What is the probability that <Mark on={m('f')}>Ann and Bo play each other in the final</Mark>?
    </div>
  );
};

const Paddle: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <svg width={150} height={150} viewBox="0 0 150 150" style={{ position: 'absolute', left: x - 75, top: y - 75, opacity: o }}>
    <g transform="rotate(35 75 75)" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round">
      <ellipse cx={75} cy={58} rx={40} ry={46} fill="#fff" />
      <rect x={67} y={102} width={16} height={38} rx={6} fill="#e8d3b0" />
    </g>
    <circle cx={125} cy={115} r={13} fill="#fff" stroke={C.ink} strokeWidth={5} />
  </svg>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const order: ('ann' | 'bo' | 'g')[] = ['g', 'g', 'ann', 'g', 'g', 'bo', 'g', 'g'];
  return (
    <Bg>
      <Board {...FULL} panelsAt={l(0, 0.3)} linesAt={1e9} finalAt={l(0, 0.3)} glowAt={l(0, 0.68)} finalNode={f >= l(0, 0.68) ? <Ghost /> : 'Final'}>
        {order.map((k, i) => (
          <Tok key={i} k={k} x={960 + (i - 3.5) * 140} y={540} />
        ))}
        <Paddle x={1340} y={190} o={ease(f, 0, 12)} />
      </Board>
    </Bg>
  );
};

// ---------- question ----------
const QB = { s: 0.5, tx: 480, ty: 440 };
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  // shuffled start order -> seats
  const startX = [395, 525, 655, 785, 915, 1045, 1175, 1305];
  const dest = [seat(0, 3), seat(1, 0), seat(1, 2), seat(0, 0), ANN_AT, seat(1, 3), seat(0, 2), seat(1, 1)];
  const kinds: ('ann' | 'bo' | 'g')[] = ['g', 'g', 'bo', 'g', 'ann', 'g', 'g', 'g'];
  const choicesOn = f >= l(5, 0);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={2} style={{ padding: '20px 40px' }}>
        <Q size={46} marks={{ a: l(1, 0.12), b: l(1, 0.55), c: l(2, 0.18), d: l(2, 0.6), e: l(3, 0.1), f: l(4, 0.1) }} />
      </Card>
      <Board {...QB} o={1 - ease(f, l(5, 0), 12)} panelsAt={4} linesAt={l(2, 0.35)} finalAt={l(2, 0.5)} glowAt={l(4, 0.55)} finalNode={f >= l(4, 0.55) ? <Ghost /> : 'Final'}>
        {kinds.map((k, i) => (
          <Tok key={i} k={k} x={startX[i]} y={600} steps={[{ at: l(1, 0.5 + i * 0.05), x: dest[i].x, y: dest[i].y }]} />
        ))}
        <Half x={485 - 120} y={580} start={l(3, 0.55)} />
      </Board>
      {choicesOn && <Choices x={330} y={640} size={56} starts={[l(5, 0.05)]} pulse={[l(5, 0.16), l(5, 0.33), l(5, 0.5), l(5, 0.68), l(5, 0.86)]} />}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const gOrder = [
    { k: 'g' as const, p: seat(0, 0) },
    { k: 'ann' as const, p: ANN_AT },
    { k: 'g' as const, p: seat(0, 2) },
    { k: 'g' as const, p: seat(0, 3) },
  ];
  const t1 = l(0, 0.5);
  const t2 = l(0, 0.64);
  const t3 = l(0, 0.8);
  const rs = l(1, 0);
  void f;
  return (
    <Bg>
      <Board {...HALF} panelsAt={-99} linesAt={-99} finalAt={-99} glowAt={l(1, 0.45)} finalNode={f >= l(1, 0.45) ? <Ghost /> : 'Final'}>
        <Tok k="g" x={gOrder[0].p.x} y={gOrder[0].p.y} dimFrom={t1} dimTo={rs} />
        <Tok k="ann" x={ANN_AT.x} y={ANN_AT.y} steps={[{ at: t1, ...r1(0, 0) }, { at: t3, ...win(0) }, { at: rs, ...ANN_AT }]} />
        <Tok k="g" x={gOrder[2].p.x} y={gOrder[2].p.y} steps={[{ at: t2, ...r1(0, 1) }, { at: rs, ...gOrder[2].p }]} dimFrom={t3} dimTo={rs} />
        <Tok k="g" x={gOrder[3].p.x} y={gOrder[3].p.y} dimFrom={t2} dimTo={rs} />
        {GREYS.filter(([g]) => g === 1).map(([g, k]) => (
          <Tok key={`${g}${k}`} k="g" x={seat(g, k).x} y={seat(g, k).y} />
        ))}
        <Tok k="bo" x={BO_AT.x} y={BO_AT.y} />
      </Board>
      <Tag x={1110} y={200} start={l(0, 0.1)} end={rs} color={ERR}>1 loss = out</Tag>
      <Tag x={1110} y={290} start={l(0, 0.4)} end={rs}>4 players</Tag>
      <Tag x={1110} y={380} start={l(0, 0.76)} end={rs} color={OK}>2 wins to win the group</Tag>
      <Card x={1100} y={220} w={780} start={l(1, 0.3)} color={AMB} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '22px 24px' }}>
        Goal: <span style={{ color: ANN }}>Ann</span> vs <span style={{ color: BO }}>Bo</span> in the final
      </Card>
      <Choices x={60} y={700} size={48} starts={[-99]} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={60} y={150} w={1180} start={0} style={{ padding: '24px 36px' }}>
      <Q size={44} />
    </Card>
    <Choices x={60} y={690} size={48} starts={[4]} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- stages panel ----------
const StageRow: React.FC<{ y: number; n: number; desc: string; descAt: number; tex?: string; texAt?: number }> = ({ y, n, desc, descAt, tex, texAt = 1e9 }) => {
  const f = useCurrentFrame();
  const d = ease(f, descAt, 12);
  const v = ease(f, texAt, 12);
  return (
    <div style={{ position: 'absolute', left: 1100, top: y, width: 780, height: 150, boxSizing: 'border-box', borderRadius: 26, background: d > 0 ? '#fff' : 'rgba(255,255,255,0.4)', border: d > 0 ? `4px solid ${C.line}` : `4px dashed ${LINE}`, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 20 }}>
      <div style={{ width: 480 }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: BO }}>{`Stage ${n}`}</div>
        <div style={{ fontSize: 40, fontWeight: 700, opacity: d, whiteSpace: 'nowrap' }}>{desc}</div>
      </div>
      <div style={{ opacity: v, transform: `translateY(${(1 - v) * 12}px)`, flex: 1, textAlign: 'center' }}>{tex && <Tex tex={tex} size={48} color={C.ink} />}</div>
    </div>
  );
};

// ---------- sol1-groups ----------
const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const A = l(2, 0.12);
  const g1 = l(2, 0.42);
  const g2 = l(2, 0.54);
  const g3 = l(2, 0.66);
  const rs = l(3, 0);
  const greySeats: [number, number][] = [[0, 2], [0, 3], [1, 0], [1, 1], [1, 3]];
  void f;
  return (
    <Bg>
      <Board {...HALF} panelsAt={-99} linesAt={-99} finalAt={-99} glowAt={l(2, 0.74)} finalNode={'Final'}
        rings={[
          ...[1, 2, 3].map((k) => ({ ...seat(0, k), color: AMB, at: l(3, 0.45 + k * 0.05), pulse: undefined })),
          ...[0, 1, 2, 3].map((k) => ({ ...seat(1, k), color: OK, at: l(3, 0.7 + k * 0.04), pulse: l(4, 0.5) })),
        ]}
      >
        {/* demo tokens, gone at line 4 (index 3) */}
        <Tok k="g" x={seat(0, 0).x} y={seat(0, 0).y} steps={[{ at: A, ...seat(1, 2) }]} out={rs} dimFrom={A + 100000} />
        <Tok k="bo" x={BO_AT.x} y={BO_AT.y} steps={[{ at: A, ...seat(0, 0) }, { at: rs, ...seat(0, 0) }]} out={rs} dimFrom={g1} dimTo={rs} />
        <Tok k="ann" x={ANN_AT.x} y={ANN_AT.y} steps={[{ at: g1, ...r1(0, 0) }, { at: g3, ...win(0) }, { at: rs, ...seat(0, 0) }]} />
        <Tok k="g" x={seat(0, 2).x} y={seat(0, 2).y} steps={[{ at: g2, ...r1(0, 1) }]} out={rs} dimFrom={g3} />
        {greySeats.slice(1).map(([g, k]) => (
          <Tok key={`${g}${k}`} k="g" x={seat(g, k).x} y={seat(g, k).y} out={rs} />
        ))}
        <Tok k="g" x={seat(0, 3).x} y={seat(0, 3).y} out={rs} dimFrom={g2} />
        {/* bo hovering, line 5 (index 4) */}
        <Tok k="bo" x={960} y={560} show={l(4, 0.15)} steps={[{ at: l(4, 0.5), x: 1320, y: 710 }]} out={l(5, 0)} />
        {f >= l(2, 0.74) && f < rs && <div style={{ position: 'absolute', left: FIN.x + 130, top: FIN.y - 60, fontSize: 120, fontWeight: 900, color: ERR, lineHeight: 1 }}>✗</div>}
      </Board>
      <Tag x={60} y={620} start={A + 30} end={rs} color={ERR} size={42}>same group → can't meet in the final</Tag>
      <W x={150} y={590} start={l(3, 0.5)} end={l(5, 0)} size={48} color={AMB}>3 seats</W>
      <W x={600} y={590} start={l(3, 0.75)} end={l(5, 0)} size={48} color={OK}>4 seats</W>
      <Tag x={60} y={670} start={l(4, 0.05)} end={l(4, 0.55)} size={48}>7 seats</Tag>
      <Tag x={60} y={670} start={l(4, 0.55)} end={l(5, 0.0)} size={52} color={OK}>4 of 7</Tag>
      <StageRow y={170} n={1} desc="different groups" descAt={l(1, 0.25)} tex="\dfrac{4}{7}" texAt={l(5, 0.55)} />
      <Vis a={l(0, 0.1)}>
        <StageRow y={330} n={2} desc="" descAt={1e9} />
        <StageRow y={490} n={3} desc="" descAt={1e9} />
      </Vis>
    </Bg>
  );
};

// ---------- sol1-wins ----------
const Sol1Wins: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const a1 = l(0, 0.62);
  const a2 = l(1, 0.1);
  const b1 = l(2, 0.35);
  const b2 = l(2, 0.62);
  const fin = l(7, 0.1);
  const eqIn = l(4, 0);
  void f;
  return (
    <Bg>
      <Board {...HALF} glowAt={l(7, 0.1)} finalNode={f >= fin ? '' : <Ghost q={false} />}>
        <Tok k="g" x={seat(0, 0).x} y={seat(0, 0).y} />
        <Tok k="ann" x={ANN_AT.x} y={ANN_AT.y} steps={[{ at: a1, ...r1(0, 0) }, { at: a2, ...win(0) }, { at: fin, x: FIN.x - 90, y: FIN.y }]} labUp={a2} labOff={fin} />
        <Tok k="g" x={seat(0, 2).x} y={seat(0, 2).y} />
        <Tok k="g" x={seat(0, 3).x} y={seat(0, 3).y} />
        <Tok k="g" x={seat(1, 0).x} y={seat(1, 0).y} />
        <Tok k="g" x={seat(1, 1).x} y={seat(1, 1).y} />
        <Tok k="bo" x={BO_AT.x} y={BO_AT.y} steps={[{ at: b1, ...r1(1, 1) }, { at: b2, ...win(1) }, { at: fin, x: FIN.x + 90, y: FIN.y }]} labUp={b2} labOff={fin} />
        <Tok k="g" x={seat(1, 3).x} y={seat(1, 3).y} />
        <Half x={475} y={585} start={a1 + 2} end={l(3, 0)} />
        <Half x={645} y={450} start={a2 + 2} end={l(3, 0)} />
        <Half x={1400} y={585} start={b1 + 2} end={l(3, 0)} />
        <Half x={1565} y={450} start={b2 + 2} end={l(3, 0)} />
        {f >= l(2, 0.1) && f < l(3, 0) + 20 && <div style={{ position: 'absolute', left: 959, top: 280, width: 4, height: 520, background: LINE, opacity: ease(f, l(2, 0.1), 10) * (1 - ease(f, l(3, 0), 10)) }} />}
        <Trophy x={FIN.x} y={FIN.y - 110} start={fin + 6} />
      </Board>
      <Tag x={1110} y={690} start={l(2, 0.1)} end={l(3, 0)} size={44}>separate games</Tag>
      <Vis a={-99} b={eqIn}>
        <StageRow y={170} n={1} desc="different groups" descAt={-99} tex="\dfrac{4}{7}" texAt={-99} />
        <StageRow y={330} n={2} desc="Ann wins her group" descAt={l(0, 0.08)} tex="\dfrac{1}{4}" texAt={l(1, 0.85)} />
        <StageRow y={490} n={3} desc="Bo wins his group" descAt={l(2, 0.08)} tex="\dfrac{1}{4}" texAt={l(2, 0.88)} />
      </Vis>
      <X x={60} y={620} tex="\dfrac12 \times \dfrac12 = \dfrac14" size={64} start={l(1, 0.5)} end={l(3, 0)} />
      <Vis a={l(3, 0.3)} b={l(4, 0.75)}>
        <FracBar start={l(3, 0.3)} a={l(3, 0.45)} b={l(3, 0.62)} c={l(3, 0.8)} />
      </Vis>
      <Confetti x={1780} y={800} start={l(6, 0.88)} seed={11} />
      {/* equations (right panel) */}
      <X x={1100} y={190} tex="\dfrac47 \times \dfrac14 \times \dfrac14" size={68} start={l(4, 0.1)} />
      <X x={1100} y={380} tex="= \dfrac{4}{7 \times 4 \times 4} = \dfrac{4}{112}" size={64} start={l(5, 0.05)} />
      <Tag x={1450} y={600} start={l(6, 0.1)} size={46} color={AMB}>÷ 4</Tag>
      <X x={1100} y={560} tex="= \dfrac{1}{28}" size={80} start={l(6, 0.45)} color={OK} />
      <Vis a={l(6, 0.88)}>
        <Answer x={1740} y={690} value="C" start={l(6, 0.88)} chime={CHIME} />
      </Vis>
      <Vis a={l(6, 0.02)}>
        <Choices x={40} y={625} size={48} starts={[l(6, 0.02)]} lit={2} litAt={l(6, 0.88)} />
      </Vis>
      <Tag x={60} y={775} start={l(7, 0.55)} size={46} color={OK}>1 tournament in 28, on average</Tag>
    </Bg>
  );
};

const Trophy: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: 'absolute', left: x - 55, top: y - 55, transform: `scale(${p})` }}>
      <path d="M30 14 H80 V44 A25 25 0 0 1 30 44 Z" fill={AMB} />
      <path d="M30 22 H14 A14 14 0 0 0 30 52 M80 22 H96 A14 14 0 0 1 80 52" fill="none" stroke={AMB} strokeWidth={7} />
      <rect x={50} y={68} width={10} height={14} fill={AMB} />
      <rect x={36} y={82} width={38} height={12} rx={4} fill={AMB} />
    </svg>
  );
};

const FracBar: React.FC<{ start: number; a: number; b: number; c: number }> = ({ start, a, b, c }) => {
  const f = useCurrentFrame();
  const x0 = 1000;
  const w = 800;
  const wa = (4 / 7) * w;
  const wb = wa / 4;
  const wc = wb / 4;
  const o = ease(f, start, 10);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x0, top: 700, width: w, height: 70, borderRadius: 14, background: '#fff', border: `4px solid ${LINE}`, boxSizing: 'border-box', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: wa * ease(f, a, 16), background: 'rgba(123,97,255,0.35)' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: wb * ease(f, b, 16), background: 'rgba(12,194,129,0.55)' }} />
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: wc * ease(f, c, 16), background: 'rgba(245,159,10,0.85)' }} />
      </div>
      <W x={x0 + wa - 60} y={640} start={a + 8} size={48} color={BO} c>4/7</W>
      <div style={{ position: 'absolute', left: x0 + wb / 2 - 2, top: 770, width: 4, height: 14, background: ANN, opacity: ease(f, b + 8, 10) }} />
      <W x={x0} y={782} start={b + 8} size={42} color={ANN}>1/4 of that</W>
      <div style={{ position: 'absolute', left: x0 + wc / 2 - 2, top: 686, width: 4, height: 14, background: AMB, opacity: ease(f, c + 8, 10) }} />
      <W x={x0} y={634} start={c + 8} size={42} color={AMB}>1/4 of that</W>
    </div>
  );
};

// ---------- sol2 ----------
const Pair: React.FC<{ a: 'ann' | 'bo' | 'g'; b: 'ann' | 'bo' | 'g'; from: number; to: number }> = ({ a, b, from, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 6) * (1 - ease(f, to, 6));
  if (o <= 0.002) return null;
  return (
    <div style={{ opacity: o }}>
      <Tok k={a} x={960 - 150} y={330} />
      <Tok k={b} x={960 + 150} y={330} />
    </div>
  );
};

const GRID = { x: 200, y: 240, cell: 56 };
const cellXY = (r: number, c: number) => ({ x: GRID.x + c * GRID.cell, y: GRID.y + r * GRID.cell });
const KINDS: ('ann' | 'bo' | 'g')[] = ['ann', 'bo', 'g', 'g', 'g', 'g', 'g', 'g'];

const PairsGrid: React.FC<{ l: (i: number, t?: number) => number }> = ({ l }) => {
  const f = useCurrentFrame();
  const o = ease(f, l(3, 0.05), 12) * (1 - ease(f, l(7, 0), 10));
  const hr = 2; // highlighted row (a grey player)
  const hlFade = 1 - ease(f, l(4, 0), 14);
  const rowOn = ease(f, l(3, 0.25), 10) * hlFade;
  const cellsOn = ease(f, l(3, 0.55), 12);
  const allOn = ease(f, l(3, 0.72), 14);
  const lowerFade = ease(f, l(4, 0.3), 14);
  const linkOn = ease(f, l(4, 0.05), 12);
  const goal = ease(f, l(5, 0.1), 12);
  const colr = (k: 'ann' | 'bo' | 'g') => (k === 'ann' ? ANN : k === 'bo' ? BO : GREY);
  return (
    <div style={{ opacity: o }}>
      {range(8).map((i) => (
        <div key={`h${i}`}>
          <div style={{ position: 'absolute', left: GRID.x + i * GRID.cell + 8, top: GRID.y - 48, width: 40, height: 40, borderRadius: '50%', background: colr(KINDS[i]), border: `3px solid ${KINDS[i] === 'g' ? LINE : '#fff'}`, boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: GRID.x - 48, top: GRID.y + i * GRID.cell + 8, width: 40, height: 40, borderRadius: '50%', background: colr(KINDS[i]), border: `3px solid ${KINDS[i] === 'g' ? LINE : '#fff'}`, boxSizing: 'border-box' }} />
        </div>
      ))}
      {range(8).flatMap((r) =>
        range(8).map((c) => {
          const { x, y } = cellXY(r, c);
          const diag = r === c;
          const isAB = (r === 0 && c === 1) || (r === 1 && c === 0);
          const upper = c > r;
          let bg = '#fff';
          let op = 1;
          if (diag) bg = '#e9ecef';
          else if (r === hr) bg = `rgba(123,97,255,${0.12 * allOn + (0.12 + 0.3 * cellsOn - 0.12 * allOn) * hlFade})`;
          else if (allOn > 0) bg = `rgba(123,97,255,${0.12 * allOn + 0.0})`;
          if (!diag && !upper && lowerFade > 0) op = 1 - 0.85 * lowerFade;
          if (isAB && linkOn > 0) bg = `rgba(245,159,10,${0.5 * linkOn})`;
          if (r === 0 && c === 1 && goal > 0) bg = `rgba(33,196,93,${0.25 + 0.65 * goal})`;
          return <div key={`${r}-${c}`} style={{ position: 'absolute', left: x, top: y, width: GRID.cell, height: GRID.cell, boxSizing: 'border-box', border: `2px solid ${C.line}`, background: bg, opacity: op }} />;
        }),
      )}
      {rowOn > 0 && <div style={{ position: 'absolute', left: GRID.x - 56, top: GRID.y + hr * GRID.cell, width: 8 * GRID.cell + 56, height: GRID.cell, border: `5px solid ${BO}`, borderRadius: 10, boxSizing: 'border-box', opacity: rowOn }} />}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const pairs: ['ann' | 'bo' | 'g', 'ann' | 'bo' | 'g'][] = [['g', 'g'], ['ann', 'g'], ['g', 'bo'], ['g', 'g']];
  const early = f < l(3, 0.0);
  return (
    <Bg>
      <Vis a={l(0, 0.2)} b={l(3, 0)}>
        <div style={{ position: 'absolute', left: 560, top: 235, width: 800, height: 190, borderRadius: 30, background: '#fff', border: `5px solid ${AMB}`, boxShadow: '0 0 40px rgba(245,159,10,0.3)' }} />
        <W x={960} y={170} start={l(0, 0.2)} size={52} color={C.ink} c>Final</W>
        {f < l(2, 0.1) && [-1, 1].map((d) => (
          <div key={d} style={{ position: 'absolute', left: 960 + d * 150 - 56, top: 330 - 56, width: 112, height: 112, borderRadius: '50%', border: `5px dashed ${LINE}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: C.muted }}>?</div>
        ))}
        <W x={810} y={425} start={l(0, 0.5)} size={40} color={C.muted} c>finalist 1</W>
        <W x={1110} y={425} start={l(0, 0.55)} size={40} color={C.muted} c>finalist 2</W>
        {pairs.map(([a, b], i) => (
          <Pair key={i} a={a} b={b} from={l(2, 0.12 + i * 0.2)} to={l(2, 0.3 + i * 0.2)} />
        ))}
        <Tag x={960} y={488} start={l(1, 0.05)} end={l(2, 0)} size={40} color={BO} c>random groups</Tag>
        <Tag x={960} y={550} start={l(1, 0.3)} end={l(2, 0)} size={40} color={BO} c>every game fair</Tag>
        <Tag x={960} y={612} start={l(1, 0.7)} end={l(2, 0)} size={44} color={OK} c>all 8 players treated the same</Tag>
        {early && f >= l(1, 0.6) && range(8).map((i) => (
          <Tok key={i} k={KINDS[i] === 'ann' ? 'ann' : KINDS[i] === 'bo' ? 'bo' : 'g'} x={960 + (i - 3.5) * 150} y={745} show={l(1, 0.6)} />
        ))}
        <Tag x={960} y={540} start={l(2, 0.05)} end={l(3, 0)} size={46} color={AMB} c>equally likely</Tag>
      </Vis>
      <PairsGrid l={l} />
      <Tag x={720} y={236} start={l(3, 0.27)} end={l(4, 0)} size={46} c={false}>8 choices</Tag>
      <Tag x={720} y={330} start={l(3, 0.5)} end={l(4, 0)} size={46} color={ANN}>7 choices</Tag>
      <X x={1000} y={430} tex="8 \times 7 = 56" size={84} start={l(3, 0.8)} end={l(4, 0.5)} />
      <Tag x={720} y={560} start={l(4, 0.15)} end={l(5, 0)} size={46} color={AMB}>Ann–Bo = Bo–Ann</Tag>
      <X x={1000} y={430} tex="56 \div 2 = 28" size={84} start={l(4, 0.55)} end={l(5, 0)} />
      <X x={1000} y={400} tex="\dfrac{1}{28}" size={96} start={l(5, 0.5)} end={l(6, 0)} color={OK} />
      <Tag x={720} y={700} start={l(5, 0.18)} end={l(6, 0)} size={46} color={OK}>1 pair out of 28</Tag>
      <X x={760} y={390} tex="\dfrac{2}{8} = \dfrac{1}{4}" size={84} start={l(6, 0.4)} end={l(7, 0)} />
      <Tag x={760} y={240} start={l(6, 0.1)} end={l(7, 0)} size={46}>2 of 8 players reach the final</Tag>
      <Tag x={760} y={650} start={l(6, 0.75)} end={l(7, 0)} size={48} color={OK}>same as Ann's 2 wins: 1/4</Tag>
      <Vis a={l(7, 0.1)}>
        <Card x={260} y={300} w={1400} start={l(7, 0.1)} color={OK} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800, padding: '30px 30px' }}>
          Use it when everyone is treated alike
        </Card>
        {range(8).map((i) => (
          <Tok key={i} k={KINDS[i] === 'ann' ? 'ann' : KINDS[i] === 'bo' ? 'bo' : 'g'} x={960 + (i - 3.5) * 150} y={600} show={l(7, 0.3)} />
        ))}
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const CY = 140;
const TrapCard: React.FC<{ a: number; b: number; letter: string; frac: string; children?: React.ReactNode }> = ({ a, b, letter, frac, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (1 - ease(f, b, 12));
  if (o <= 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: 120, top: CY, width: 1680, height: 510, boxSizing: 'border-box', background: '#fff', border: `6px solid ${ERR}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ position: 'absolute', left: 40, top: 28, display: 'flex', alignItems: 'center', gap: 28 }}>
        <div style={{ background: ERR, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900 }}>{`Choice ${letter}`}</div>
        <Tex tex={frac} size={60} color={ERR} />
      </div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const cx = 120;
  const R1Y_ = CY + 200;
  const miniB = { s: 0.4, tx: 1090 - 140 * 0.4, ty: 250 - 135 * 0.4 };
  const R2Y_ = CY + 360;
  return (
    <Bg>
      {/* A */}
      <TrapCard a={l(0, 0)} b={l(3, 0)} letter="A" frac="\dfrac{1}{64}" />
      <Tag x={760} y={CY + 50} start={l(0, 0.55)} end={l(3, 0)} color={ERR}>3 wins each?</Tag>
      <X x={cx + 60} y={CY + 240} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" size={56} start={l(1, 0.1)} end={l(3, 0)} />
      <X x={700} y={CY + 240} tex="\dfrac18 \times \dfrac18 = \dfrac{1}{64}" size={56} start={l(1, 0.55)} end={l(3, 0)} strike={l(2, 0.55)} />
      <Vis a={l(2, 0.05)} b={l(3, 0)}>
        <Board {...miniB} panelsAt={l(2, 0.05)} linesAt={l(2, 0.05)} finalAt={l(2, 0.05)} glowAt={l(2, 0.1)} finalNode={<Ghost q={false} />}>
          <Tok k="ann" x={win(0).x} y={win(0).y} show={l(2, 0.1)} />
          <Tok k="bo" x={win(1).x} y={win(1).y} show={l(2, 0.1)} />
          <div style={{ position: 'absolute', left: FIN.x - 40, top: FIN.y - 100, fontSize: 200, fontWeight: 900, color: ERR, lineHeight: 1, opacity: ease(f, l(2, 0.4), 10) }}>✗</div>
        </Board>
        <Tag x={1100} y={540} start={l(2, 0.3)} color={ERR} size={42}>reach it, not win it</Tag>
      </Vis>
      {/* B */}
      <TrapCard a={l(3, 0)} b={l(5, 0)} letter="B" frac="\dfrac{1}{56}" />
      <X x={cx + 60} y={R1Y_} tex="\dfrac{1}{8 \times 7} = \dfrac{1}{56}" size={64} start={l(3, 0.3)} end={l(5, 0)} strike={l(4, 0.75)} />
      <Tag x={cx + 60} y={CY + 415} start={l(4, 0.15)} end={l(5, 0)} size={46} color={AMB}>Ann vs Bo</Tag>
      <Tag x={cx + 370} y={CY + 415} start={l(4, 0.25)} end={l(5, 0)} size={46} color={AMB}>Bo vs Ann</Tag>
      <Tag x={cx + 700} y={CY + 415} start={l(4, 0.5)} end={l(5, 0)} size={46} color={OK}>same final</Tag>
      <Tag x={cx + 1000} y={CY + 415} start={l(4, 0.62)} end={l(5, 0)} size={50} color={BO}>÷ 2</Tag>
      {/* D */}
      <TrapCard a={l(5, 0)} b={l(7, 0)} letter="D" frac="\dfrac{1}{16}" />
      <X x={cx + 60 + 210 * ease(f, l(6, 0.55), 14)} y={R1Y_} tex="\dfrac14 \times \dfrac14 = \dfrac{1}{16}" size={64} start={l(5, 0.45)} end={l(7, 0)} strike={l(6, 0.9)} />
      <X x={cx + 60} y={R1Y_} tex="\dfrac{4}{7} \times" size={64} start={l(6, 0.62)} end={l(7, 0)} color={OK} />
      <Vis a={l(6, 0.05)} b={l(7, 0)}>
        <Board {...miniB} panelsAt={l(6, 0.05)} linesAt={l(6, 0.05)} finalAt={-99}>
          <Tok k="ann" x={r1(0, 0).x} y={r1(0, 0).y} show={l(6, 0.05)} steps={[{ at: l(6, 0.3), ...win(0) }]} />
          <Tok k="bo" x={seat(0, 1).x} y={seat(0, 1).y} show={l(6, 0.05)} dimFrom={l(6, 0.3)} />
        </Board>
      </Vis>
      <Tag x={cx + 60} y={CY + 415} start={l(6, 0.2)} end={l(7, 0)} size={44} color={ERR}>only one of them wins the group</Tag>
      {/* E */}
      <TrapCard a={l(7, 0)} b={l(9, 0)} letter="E" frac="\dfrac{1}{7}" />
      <Tag x={760} y={CY + 50} start={l(7, 0.5)} end={l(9, 0)} color={ERR} size={44}>Ann sure to reach the final?</Tag>
      <X x={cx + 60 + 210 * ease(f, l(8, 0.7), 14)} y={R1Y_} tex="\dfrac47 \times \dfrac14 = \dfrac17" size={64} start={l(8, 0.15)} end={l(9, 0)} strike={l(8, 0.95)} />
      <X x={cx + 60} y={R1Y_} tex="\dfrac{1}{4} \times" size={64} start={l(8, 0.72)} end={l(9, 0)} color={OK} />
      {/* scoreboard of choices */}
      <Choices x={300} y={670} size={44} starts={[l(0, 0.1)]} bad={[{ i: 0, at: l(2, 0.55) }, { i: 1, at: l(4, 0.75) }, { i: 3, at: l(6, 0.9) }, { i: 4, at: l(8, 0.95) }]} />
    </Bg>
  );
};

// ---------- variant ----------
const Seated16: React.FC<{ ann?: number }> = ({ ann = -1 }) => (
  <>
    {range(16).map((i) => {
      const g = i < 8 ? 0 : 1;
      const k = i % 8;
      const p = S8(g, k);
      const kind = g === 0 && k === 3 ? 'ann' : g === 1 && k === 4 ? 'bo' : 'g';
      return <Tok key={i} k={kind} x={p.x} y={p.y} r={30} show={ann} />;
    })}
  </>
);

const VCard: React.FC<{ l: (i: number, t?: number) => number; w?: number; size?: number }> = ({ l, w = 1680, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <Card x={120} y={140} w={w} start={2} style={{ padding: '18px 36px', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      <div>16 players, split at random into two groups of 8.</div>
      <div style={{ opacity: ease(f, l(1, 0.05), 12) }}>Same knockouts, every game fair. What is the chance that Ann and Bo meet in the final?</div>
    </Card>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  return (
    <Bg>
      <VCard l={l} />
      <Board8 s={0.8} tx={192} ty={144} linesAt={l(0, 0.45)} glowAt={l(1, 0.5)} finalNode={f >= l(1, 0.5) ? <Ghost /> : 'Final'}>
        <Seated16 />
      </Board8>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard l={() => -99} w={1180} size={44} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const hs = { s: 0.62, tx: -46.8, ty: -28 };
  const rings = [
    ...range(7).map((k) => ({ ...S8(0, k + 1), color: AMB, at: l(0, 0.3 + k * 0.02), pulse: undefined })),
    ...range(8).map((k) => ({ ...S8(1, k), color: OK, at: l(0, 0.55 + k * 0.02), pulse: l(0, 0.62) })),
  ];
  return (
    <Bg>
      <Board8 {...hs} linesAt={-99} lit={[l(1, 0.35), l(1, 0.52), l(1, 0.7)]} rings={f < l(1, 0) ? rings : []}>
        <Tok k="ann" x={S8(0, 0).x} y={S8(0, 0).y} r={30} />
      </Board8>
      <Tag x={60} y={520} start={l(0, 0.28)} end={l(2, 0)} size={44}>15 of 16 seats left</Tag>
      <Tag x={60} y={600} start={l(0, 0.5)} end={l(2, 0)} size={44} color={OK}>8 in the other group</Tag>
      <Confetti x={1770} y={400} start={l(3, 0.9)} seed={23} />
      <X x={1100} y={170} tex="\dfrac{8}{15}" size={60} start={l(0, 0.8)} end={l(2, 0.55)} />
      {/* counts */}
      <W x={1480} y={170} start={l(1, 0.35)} end={l(2, 0)} size={52} color={AMB}>8 → 4</W>
      <W x={1480} y={240} start={l(1, 0.52)} end={l(2, 0)} size={52} color={AMB}>4 → 2</W>
      <W x={1480} y={310} start={l(1, 0.7)} end={l(2, 0)} size={52} color={AMB}>2 → 1</W>
      <Tag x={1480} y={390} start={l(1, 0.8)} end={l(2, 0)} size={48} color={BO}>3 wins</Tag>
      <X x={1100} y={340} tex="\dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18" size={56} start={l(2, 0.15)} end={l(2, 0.55)} />
      <X x={1100} y={340} tex={f >= l(3, 0.2) ? '\\dfrac{\\cancel{8}}{15} \\times \\dfrac{1}{\\cancel{8}} \\times \\dfrac{1}{8}' : '\\dfrac{8}{15} \\times \\dfrac{1}{8} \\times \\dfrac{1}{8}'} size={56} start={l(2, 0.6)} />
      <X x={1100} y={530} tex="= \dfrac{1}{15 \times 8}" size={56} start={l(3, 0.4)} />
      <X x={1480} y={530} tex="= \dfrac{1}{120}" size={56} start={l(3, 0.78)} color={OK} />
      <Vis a={l(3, 0.9)}>
        <Answer x={1770} y={420} value="✓" start={l(3, 0.9)} chime={CHIME} />
      </Vis>
      <X x={60} y={560} tex="\dfrac{16 \times 15}{2} = 120" size={68} start={l(4, 0.4)} />
      <Tag x={760} y={620} start={l(4, 0.45)} size={44} color={BO}>pairs</Tag>
      <Check x={60} y={770} start={l(4, 0.75)}>matches</Check>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const stages = [
    { t: 'different groups', tag: true },
    { t: 'Ann wins her group' },
    { t: 'Bo wins his group' },
  ];
  return (
    <Bg>
      <Vis b={l(2, 0)}>
        <Card x={140} y={150} w={1640} start={l(0, 0.05)} style={{ padding: '22px 36px' }}>
          <div style={{ fontSize: 52, fontWeight: 900, textAlign: 'center', marginBottom: 20 }}>List every stage, even the sneaky one, and multiply</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
            {stages.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
                {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, l(0, 0.3 + i * 0.12), 10) }}>×</span>}
                <div style={{ position: 'relative', background: C.violetSoft, borderRadius: 22, padding: '16px 28px', fontSize: 46, fontWeight: 800, opacity: ease(f, l(0, 0.25 + i * 0.12), 12) }}>
                  {s.t}
                  {s.tag && <div style={{ position: 'absolute', right: 10, bottom: -30, background: AMB, color: '#fff', borderRadius: 999, padding: '2px 16px', fontSize: 34, fontWeight: 900 }}>sneaky</div>}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card x={140} y={470} w={1640} start={l(1, 0.1)} style={{ padding: '22px 36px' }}>
          <div style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
            Everyone treated alike <span style={{ color: BO }}>→</span> every final pair equally likely
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 36, margin: '24px 0 8px', position: 'relative', height: 100 }}>
            {range(8).map((i) => (
              <div key={i} style={{ width: 80, height: 80, borderRadius: '50%', background: GREY, border: `4px solid ${LINE}`, boxSizing: 'border-box', opacity: ease(f, l(1, 0.3 + i * 0.02), 10) }} />
            ))}
          </div>
          <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 800, color: OK, opacity: ease(f, l(1, 0.7), 12) }}>count the pairs</div>
        </Card>
      </Vis>
      <SignOff start={l(2, 0.1)} text="Good luck in your next tournament!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-groups': Sol1Groups,
  'sol1-wins': Sol1Wins,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
const TX = (i: number) => 40 + 82 * i + (i >= 4 ? 28 : 0);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Will <span style={{ color: ANN }}>Ann</span></span>, <span key="b">meet <span style={{ color: BO }}>Bo</span>?</span>]}>
    <svg width={660} height={600} viewBox="0 0 700 600" style={{ fontFamily: 'inherit' }}>
      <rect x={250} y={30} width={200} height={100} rx={24} fill="#fff" stroke={AMB} strokeWidth={8} />
      <text x={350} y={100} textAnchor="middle" fontSize={78} fontWeight={900} fill={AMB}>?</text>
      <g fill="none" stroke={LINE} strokeWidth={6}>
        <path d={`M${(TX(0) + TX(3)) / 2} 400 V250 H350 V130`} />
        <path d={`M${(TX(4) + TX(7)) / 2} 400 V250 H350`} />
        <path d={`M${TX(0)} 440 V410 H${TX(1)} V440 M${TX(2)} 440 V410 H${TX(3)} V440`} />
        <path d={`M${TX(4)} 440 V410 H${TX(5)} V440 M${TX(6)} 440 V410 H${TX(7)} V440`} />
      </g>
      <path d={`M${TX(3)} 440 V380 H${(TX(0) + TX(3)) / 2} V250 H350 V130`} fill="none" stroke={ANN} strokeWidth={9} strokeDasharray="4 16" strokeLinecap="round" />
      <path d={`M${TX(4)} 440 V380 H${(TX(4) + TX(7)) / 2} V250 H350`} fill="none" stroke={BO} strokeWidth={9} strokeDasharray="4 16" strokeLinecap="round" />
      {range(8).map((i) => (
        <circle key={i} cx={TX(i)} cy={480} r={i === 3 || i === 4 ? 34 : 30} fill={i === 3 ? ANN : i === 4 ? BO : GREY} stroke={i === 3 || i === 4 ? '#fff' : LINE} strokeWidth={4} />
      ))}
      <text x={TX(3)} y={560} textAnchor="middle" fontSize={50} fontWeight={900} fill={ANN}>Ann</text>
      <text x={TX(4)} y={560} textAnchor="middle" fontSize={50} fontWeight={900} fill={BO}>Bo</text>
    </svg>
  </ThumbFrame>
);

// keep unused imports referenced for tooling
void useVideoConfig;
