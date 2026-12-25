import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bottoms-with-minus-powers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const V = C.violet;
const R = C.red;
const GS = 'rgba(12,194,129,0.15)';
const VS = 'rgba(123,97,255,0.15)';
const GOLD = '#f5b50a';
const col = (c: string, s: string) => `\\textcolor{${c}}{${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const sub = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a)));

// ---------- small building blocks ----------
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean; mid?: boolean }> = ({
  x, y, tex, at: a, out, size = 56, color, center, mid,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, calc(${mid ? '-50%' : '0px'} + ${(1 - ease(f, a, 12)) * 20}px))` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean }> = ({
  x, y, at: a, out, size = 40, color = C.muted, children, center,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      {children}
    </div>
  );
};

const PillAt: React.FC<{ x: number; y: number; at: number; out?: number; color?: string; children: React.ReactNode; center?: boolean }> = ({ x, y, at: a, out, color = V, children, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 42, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, 0) scale(${0.6 + 0.4 * o})` }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ color: string; bg: string; children: React.ReactNode }> = ({ color, bg, children }) => (
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '14px 24px', display: 'inline-flex', alignItems: 'center' }}>{children}</div>
);

const Slot: React.FC<{ x: number; y: number; at: number; out?: number; children: React.ReactNode }> = ({ x, y, at: a, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={Math.max(0, a)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

/** curve under two points; p = draw progress 0..1 */
const Arc: React.FC<{ x1: number; x2: number; y: number; p: number; dip?: number; color?: string }> = ({ x1, x2, y, p, dip = 40, color = GOLD }) => {
  if (p <= 0) return null;
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

// ---------- the six tiles ----------
const EXPS = [-3, -2, -1, 1, 2, 3];
const tileTex = (e: number) => `\\dfrac{1}{1+2^{${e}}}`;
const VALS = ['\\dfrac{8}{9}', '\\dfrac{4}{5}', '\\dfrac{2}{3}', '\\dfrac{1}{3}', '\\dfrac{1}{5}', '\\dfrac{1}{9}'];
const TW = 262;
const TH = 180;
const TX0 = 130;
const TSTEP = 285;
const tcx = (i: number) => TX0 + i * TSTEP + TW / 2;

type TilesP = {
  y: number;
  start: (i: number) => number;
  tint?: number; // frame after which minus tiles go violet and positive tiles green
  glow?: number[];
  wig?: number;
  vals?: (i: number) => number | null;
  ticks?: (i: number) => number | null;
  valsOut?: number;
  out?: number;
};
const Tiles: React.FC<TilesP> = ({ y, start, tint, glow = [], wig = 0, vals, valsOut, ticks, out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 12);
  return (
    <>
      {EXPS.map((e, i) => {
        const o = ease(f, start(i), 10) * fo;
        if (o <= 0) return null;
        const t = tint !== undefined ? ease(f, tint, 14) : 0;
        const minus = e < 0;
        const base = minus ? V : G;
        const g = glow[i] ?? 0;
        const vf = vals ? vals(i) : null;
        const tk = ticks ? ticks(i) : null;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: TX0 + i * TSTEP, top: y, width: TW, height: TH, boxSizing: 'border-box', background: t > 0 ? (minus ? VS : GS) : C.card, border: `4px solid ${g > 0 ? GOLD : t > 0 ? base : C.line}`, borderRadius: 20, boxShadow: g > 0 ? `0 0 26px ${GOLD}` : '0 6px 18px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px) rotate(${i < 3 ? Math.sin(f / 3.5 + i) * 2.2 * wig : 0}deg) scale(${1 + 0.06 * g})` }}>
              <Tex tex={tileTex(e)} size={50} />
            </div>
            {vf !== null && (
              <div style={{ position: 'absolute', left: tcx(i), top: y + TH + 16, transform: 'translateX(-50%)', opacity: ease(f, vf, 12) * fo * (valsOut === undefined ? 1 : 1 - ease(f, valsOut, 12)) }}>
                <Tex tex={`=${col(minus ? V : G, VALS[i])}`} size={48} />
              </div>
            )}
            {tk !== null && ease(f, tk, 10) > 0 && (
              <div style={{ position: 'absolute', left: TX0 + i * TSTEP + TW - 38, top: y - 22, width: 52, height: 52, borderRadius: '50%', background: G, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tk, 10) * fo, transform: `scale(${0.5 + 0.5 * ease(f, tk, 10)})` }}>✓</div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
};

const CH_V = ['1', '2', '3', '4', '6'];
const CH_X = (i: number) => 125 + i * 350;
const QChoices: React.FC<{ y: number; start: (i: number) => number; hi?: number }> = ({ y, start, hi = -1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_V.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 100, boxSizing: 'border-box', background: hi === i ? 'rgba(12,194,129,0.18)' : C.card, borderRadius: 18, border: `4px solid ${hi === i ? G : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start(i), 12) }}>
          <span style={{ color: hi === i ? G : C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: 52, fontWeight: 900 }}>{t}</span>
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const w = ease(f, 40, 20);
  return (
    <>
      <Tiles y={330} start={(i) => 2 + i * 5} wig={w} />
      <PillAt x={960} y={575} at={at(s, 0, 0.6)} color={V} center>= ?</PillAt>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const len = s.lines[2]?.frames ?? 100;
  const glow = EXPS.map((_, i) => pulse(f, c(2, 0) + Math.round((len * i * 0.85) / 6), c(2, 0) + Math.round((len * (i + 0.9) * 0.85) / 6)));
  return (
    <>
      <Tiles y={135} start={() => 0} glow={glow} />
      <PillAt x={960} y={365} at={c(3, 0.5)} color={V} center>= ?</PillAt>
      <QChoices y={500} start={(i) => c(4, 0.0) + Math.round(((s.lines[4]?.frames ?? 100) * i) / 5.5)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const glow = [pulse(f, c(0, 0.0), c(0, 0.7)), pulse(f, c(1, 0.0), c(1, 0.3)), pulse(f, c(1, 0.3), c(1, 0.7)), 0, 0, 0];
  glow[2] = pulse(f, c(1, 0.45), c(1, 0.95));
  return (
    <>
      <Tiles y={135} start={() => 0} glow={glow} />
      <Tx x={190} y={400} tex={'2^{3}=8'} at={c(0, 0.25)} size={72} />
      <PillAt x={560} y={420} at={c(0, 0.45)} color={V}>flip ↔</PillAt>
      <Tx x={950} y={350} tex={'2^{-3}=' + col(V, '\\dfrac{1}{8}')} at={c(0, 0.6)} size={80} />
      <Tx x={300} y={600} tex={'2^{-2}=' + col(V, '\\dfrac{1}{4}')} at={c(1, 0.1)} size={72} />
      <Tx x={1000} y={600} tex={'2^{-1}=' + col(V, '\\dfrac{1}{2}')} at={c(1, 0.5)} size={72} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  const f = useCurrentFrame();
  if (variant) {
    return (
      <>
        <VTiles y={135} start={() => 0} />
        <PillAt x={960} y={345} at={0} color={V} center>= ?</PillAt>
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 640px' }}>
          <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
        </div>
      </>
    );
  }
  return (
    <>
      <div style={{ opacity: ease(f, 0, 10) }}><Tiles y={125} start={() => 0} /></div>
      <QChoices y={745} start={() => 0} />
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '960px 570px' }}><Countdown scene={scene} seconds={5} x={960} y={520} tick={TICK} /></div>
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ----- strips: a whole cut into equal parts -----
const Strip: React.FC<{ x: number; y: number; w: number; parts: number; minus: number; at: number; at2: number; o?: number }> = ({ x, y, w, parts, minus, at: a, at2, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const cw = w / parts;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, opacity: o }}>
      {range(parts).map((k) => {
        const isG = k >= minus;
        const p = ease(f, (isG ? at2 : a + k * 3), 8);
        return (
          <div key={k} style={{ position: 'absolute', left: k * cw, top: 0, width: cw, height: 70, boxSizing: 'border-box', border: `3px solid ${C.muted}`, background: C.card, borderRadius: 6 }}>
            <div style={{ position: 'absolute', inset: 0, background: isG ? G : V, opacity: 0.75 * p }} />
          </div>
        );
      })}
    </div>
  );
};

// ----- Solution 1 -----
const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const vstart = [c(1, 0.7), c(2, 0.7), c(3, 0.7), c(4, 0.8), c(5, 0.2), c(5, 0.65)];
  const tk = [c(6, 0.7), c(7, 0.2), c(7, 0.75), c(7, 0.75), c(7, 0.2), c(6, 0.7)];
  const strips = f >= c(6, 0);
  return (
    <>
      <Tiles y={135} start={() => 0} tint={0} vals={(i) => vstart[i]} valsOut={c(6, 0.4)} ticks={(i) => tk[i]} />
      {/* L1-L2 */}
      <Tx x={150} y={485} tex={'1+2^{-3}=1+\\dfrac{1}{8}=' + col(V, '\\dfrac{9}{8}')} at={c(0, 0.5)} out={c(2, 0)} size={64} />
      <Tx x={1000} y={485} tex={'1\\div\\dfrac{9}{8}=' + col(V, '\\dfrac{8}{9}')} at={c(1, 0.15)} out={c(2, 0)} size={64} />
      {/* L3-L4 */}
      <Tx x={150} y={485} tex={'1+\\dfrac{1}{4}=\\dfrac{5}{4}\\;\\to\\;' + col(V, '\\dfrac{4}{5}')} at={c(2, 0.15)} out={c(4, 0)} size={64} />
      <Tx x={1000} y={485} tex={'1+\\dfrac{1}{2}=\\dfrac{3}{2}\\;\\to\\;' + col(V, '\\dfrac{2}{3}')} at={c(3, 0.15)} out={c(4, 0)} size={64} />
      {/* L5-L6 */}
      <Tx x={150} y={485} tex={'\\dfrac{1}{1+2}=' + col(G, '\\dfrac{1}{3}')} at={c(4, 0.15)} out={c(6, 0)} size={64} />
      <Tx x={700} y={485} tex={'\\dfrac{1}{1+4}=' + col(G, '\\dfrac{1}{5}')} at={c(5, 0.1)} out={c(6, 0)} size={64} />
      <Tx x={1250} y={485} tex={'\\dfrac{1}{1+8}=' + col(G, '\\dfrac{1}{9}')} at={c(5, 0.55)} out={c(6, 0)} size={64} />
      {/* L7-L10: strips */}
      {strips && (
        <>
          <Tx x={130} y={410} mid tex={col(V, '\\dfrac{8}{9}') + '+' + col(G, '\\dfrac{1}{9}') + '=1'} at={c(6, 0.48)} size={48} />
          <Strip x={500} y={375} w={900} parts={9} minus={8} at={c(6, 0.48)} at2={c(6, 0.75)} o={ease(f, c(6, 0.48), 8)} />
          <Tx x={130} y={555} mid tex={col(V, '\\dfrac{4}{5}') + '+' + col(G, '\\dfrac{1}{5}') + '=1'} at={c(7, 0.0)} size={48} />
          <Strip x={500} y={520} w={900} parts={5} minus={4} at={c(7, 0.0)} at2={c(7, 0.3)} o={ease(f, c(7, 0.0), 8)} />
          <Tx x={130} y={700} mid tex={col(V, '\\dfrac{2}{3}') + '+' + col(G, '\\dfrac{1}{3}') + '=1'} at={c(7, 0.5)} size={48} />
          <Strip x={500} y={665} w={900} parts={3} minus={2} at={c(7, 0.5)} at2={c(7, 0.8)} o={ease(f, c(7, 0.5), 8)} />
        </>
      )}
      <Tx x={1450} y={570} tex={'\\text{total}=\\,?'} at={c(8, 0.25)} out={c(9, 0.1)} size={56} />
      <Slot x={1450} y={455} at={c(9, 0.1)}>
        <Boxed color={G} bg={GS}><Tex tex={'\\mathbf{3}'} size={110} /></Boxed>
      </Slot>
      <PillAt x={1460} y={690} at={c(9, 0.45)} color={G}>Choice C ✓</PillAt>
      <Chime at={c(9, 0.95)} />
    </>
  );
};

// ----- Solution 2 -----
const PAIRS = [
  { a: '8', b: '\\dfrac{1}{8}' },
  { a: '4', b: '\\dfrac{1}{4}' },
  { a: '2', b: '\\dfrac{1}{2}' },
];
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const o6 = c(5, 0);
  return (
    <>
      <PillAt x={1100} y={215} at={c(0, 0.4)} out={o6} color={V}>any positive number n</PillAt>
      <Tx x={200} y={170} tex={col(G, '\\dfrac{1}{n+1}')} at={c(1, 0.2)} out={o6} size={72} />
      <Tx x={560} y={200} tex={'\\text{and}'} at={c(1, 0.35)} out={o6} size={48} color={C.muted} />
      <Tx x={760} y={170} tex={col(V, '\\dfrac{1}{1+\\dfrac{1}{n}}')} at={c(1, 0.5)} out={o6} size={64} />
      <Tx x={200} y={465} tex={'\\dfrac{1}{1+\\dfrac{1}{n}}=\\dfrac{1\\times n}{\\left(1+\\dfrac{1}{n}\\right)\\times n}'} at={c(2, 0.2)} out={o6} size={56} />
      <Tx x={1000} y={465} tex={'=' + col(V, '\\dfrac{n}{n+1}')} at={c(3, 0.3)} out={o6} size={64} />
      <Slot x={1000} y={640} at={c(4, 0.2)} out={o6}>
        <Boxed color={G} bg={GS}><Tex tex={col(G, '\\dfrac{1}{n+1}') + '+' + col(V, '\\dfrac{n}{n+1}') + '=1'} size={64} /></Boxed>
      </Slot>
      {PAIRS.map((p, i) => {
        const cx = 400 + i * 560;
        const y = 230;
        const on = c(5, 0.1) + i * Math.round((s.lines[5]?.frames ?? 120) * 0.28);
        return (
          <React.Fragment key={i}>
            <Slot x={cx - 215} y={y} at={on}>
              <div style={{ width: 170, height: 210, borderRadius: 18, background: GS, border: `4px solid ${G}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={p.a} size={64} /></div>
              <div style={{ width: 170, height: 210, borderRadius: 18, background: VS, border: `4px solid ${V}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 60 }}><Tex tex={p.b} size={64} /></div>
            </Slot>
          </React.Fragment>
        );
      })}
      <Svg>
        {PAIRS.map((_, i) => {
          const cx = 400 + i * 560;
          const on = c(5, 0.1) + i * Math.round((s.lines[5]?.frames ?? 120) * 0.28);
          return <Arc key={i} x1={cx - 130} x2={cx + 115} y={460} p={sub(f, on + 10, on + 30)} dip={34} />;
        })}
      </Svg>
      <Tx x={960} y={600} center tex={'3\\times1=3'} at={c(6, 0.2)} size={84} />
      <PillAt x={960} y={760} at={c(7, 0.3)} color={V} center>long list? Look for pairs</PillAt>
    </>
  );
};

// ----- traps -----
const TRAPS = [
  { ch: 0, y: 125 },
  { ch: 1, y: 265 },
  { ch: 4, y: 385 },
  { ch: 3, y: 525 },
];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const starts = [c(0, 0.0), c(1, 0.0), c(2, 0.0), c(3, 0.0)];
  return (
    <>
      {TRAPS.map((t, i) => {
        const o = ease(f, starts[i], 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 130, top: t.y, width: 300, height: 100, boxSizing: 'border-box', background: 'rgba(239,67,67,0.10)', border: `4px solid ${R}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <span style={{ color: R, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[t.ch]}</span>
            <span style={{ fontSize: 50, fontWeight: 900 }}>{CH_V[t.ch]}</span>
          </div>
        );
      })}
      <Tx x={500} y={175} mid tex={'\\text{one pair only: }\\dfrac{8}{9}+\\dfrac{1}{9}=1'} at={c(0, 0.25)} size={50} />
      <Tx x={500} y={315} mid tex={'\\text{a pair missed: }1+1=2'} at={c(1, 0.3)} size={50} />
      <Tx x={500} y={435} mid tex={'6\\times1=6'} at={c(2, 0.2)} size={50} />
      {range(6).map((i) => (
        <PillAt key={i} x={880 + i * 160} y={400} at={c(2, 0.55) + i * 5} color={R}>{'< 1'}</PillAt>
      ))}
      <Tx x={500} y={575} mid tex={'\\dfrac{8}{9}+\\dfrac{4}{5}+\\dfrac{2}{3}<3'} at={c(3, 0.25)} size={50} />
      <Tx x={500} y={745} mid tex={'\\dfrac{1}{3}+\\dfrac{1}{5}+\\dfrac{1}{9}\\le3\\times\\dfrac{1}{3}=1'} at={c(4, 0.1)} size={50} />
      <Tx x={1230} y={745} mid tex={col(R, '\\text{total}<3+1=4')} at={c(4, 0.7)} size={48} />
    </>
  );
};

// ----- variant -----
const VEXPS = [-2, -1, 0, 1, 2];
const VTW = 300;
const VStep = 340;
const vx = (i: number) => 130 + i * VStep;
const VTiles: React.FC<{ y: number; start: (i: number) => number; glow?: number[]; out?: number }> = ({ y, start, glow = [], out }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 12);
  return (
    <>
      {VEXPS.map((e, i) => {
        const o = ease(f, start(i), 10) * fo;
        const g = glow[i] ?? 0;
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: vx(i), top: y, width: VTW, height: TH, boxSizing: 'border-box', background: C.card, border: `4px solid ${g > 0 ? GOLD : C.line}`, boxShadow: g > 0 ? `0 0 26px ${GOLD}` : '0 6px 18px rgba(30,40,80,0.10)', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.06 * g})` }}>
            <Tex tex={`\\dfrac{1}{1+3^{${e}}}`} size={54} />
          </div>
        );
      })}
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Slot x={790} y={250} at={c(0, 0.2)} out={c(1, 0)}>
        <div style={{ width: 340, height: 230, borderRadius: 22, background: C.card, border: `4px solid ${C.line}`, boxShadow: '0 6px 18px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={'\\dfrac{1}{1+3^{\\square}}'} size={68} />
        </div>
      </Slot>
      <VTiles y={190} start={(i) => c(1, 0.35) + i * 6} />
      <PillAt x={960} y={440} at={c(1, 0.85)} color={V} center>= ?</PillAt>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const arcY = 330;
  const glow = [0, 0, pulse(f, c(2, 0.1), c(3, 0.0)), 0, 0];
  return (
    <>
      <VTiles y={135} start={() => 0} glow={glow} />
      <Svg>
        <Arc x1={vx(0) + VTW / 2} x2={vx(4) + VTW / 2} y={arcY} p={sub(f, c(0, 0.25), c(0, 0.7))} dip={34} />
        <Arc x1={vx(1) + VTW / 2} x2={vx(3) + VTW / 2} y={arcY} p={sub(f, c(1, 0.15), c(1, 0.6))} dip={12} color={G} />
      </Svg>
      <PillAt x={960} y={395} at={c(0, 0.7)} out={c(1, 0.0)} color={GOLD} center>1 whole</PillAt>
      <PillAt x={960} y={395} at={c(1, 0.6)} out={c(2, 0.0)} color={G} center>1 whole</PillAt>
      <Tx x={200} y={580} mid tex={'3^{2}=9,\\quad3^{-2}=\\dfrac{1}{9}'} at={c(0, 0.15)} out={c(1, 0)} size={64} />
      <Tx x={1100} y={580} mid tex={col(G, '\\dfrac{1}{10}') + '+' + col(V, '\\dfrac{9}{10}') + '=1'} at={c(0, 0.65)} out={c(1, 0)} size={64} />
      <Tx x={200} y={580} mid tex={'3^{1}=3,\\quad3^{-1}=\\dfrac{1}{3}'} at={c(1, 0.1)} out={c(2, 0)} size={64} />
      <Tx x={1100} y={580} mid tex={col(G, '\\dfrac{1}{4}') + '+' + col(V, '\\dfrac{3}{4}') + '=1'} at={c(1, 0.55)} out={c(2, 0)} size={64} />
      <Tx x={200} y={580} mid tex={'3^{2}=9,\\quad3^{1}=3,\\quad3^{0}=1'} at={c(2, 0.25)} size={64} />
      <Tx x={1150} y={580} mid tex={'\\dfrac{1}{1+1}=' + col(V, '\\dfrac{1}{2}')} at={c(2, 0.7)} size={64} />
      <Tx x={200} y={690} tex={'1+1+\\dfrac{1}{2}=\\,?'} at={c(3, 0.3)} out={c(4, 0.1)} size={60} />
      <Slot x={200} y={660} at={c(4, 0.1)}>
        <Boxed color={G} bg={GS}><Tex tex={'\\dfrac{5}{2}=2\\tfrac{1}{2}'} size={60} /></Boxed>
      </Slot>
      <Chime at={c(4, 0.95)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const pair = (w: number, h: number, a: string, b: string, start: number, out?: number) => (
    <Slot x={960 - w - 67} y={430 - h} at={start} out={out}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: GS, border: `4px solid ${G}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={a} size={54} /></div>
      <div style={{ width: 106, textAlign: 'center' }}><Tex tex="+" size={72} /></div>
      <div style={{ width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: VS, border: `4px solid ${V}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={b} size={54} /></div>
    </Slot>
  );
  const o1 = 1 - ease(f, c(1, 0.0), 12);
  const p1 = sub(f, c(0, 0.3), c(0, 0.7));
  const p2 = sub(f, c(1, 0.25), c(1, 0.7));
  return (
    <>
      {pair(220, 210, '\\dfrac{8}{9}', '\\dfrac{1}{9}', c(0, 0.1), c(1, 0.0))}
      {pair(300, 280, '\\dfrac{1}{1+n}', '\\dfrac{1}{1+\\dfrac{1}{n}}', c(1, 0.1))}
      <Svg>
        <g opacity={o1}><Arc x1={783} x2={1137} y={450} p={p1} dip={34} /></g>
        <Arc x1={743} x2={1177} y={450} p={p2} dip={34} />
      </Svg>
      <Tx x={960} y={510} center tex={'=1'} at={c(0, 0.6)} size={90} />
      <SignOff start={c(2, 0.1)} text="Keep an eye out for flips!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum as written, no values, no pairs.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Minus Powers', <span style={{ color: C.red }}>Below!</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <Tex tex={'\\dfrac{1}{1+2^{-3}}+\\cdots'} size={74} />
      <Tex tex={'+\\dfrac{1}{1+2^{3}}\\;' + col(V, '=\\,\\mathbf{?}')} size={74} />
    </div>
  </ThumbFrame>
);

export type { Scene };
