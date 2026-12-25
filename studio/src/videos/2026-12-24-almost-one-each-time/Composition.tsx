import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-almost-one-each-time';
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
const Tx: React.FC<{ x: number; y: number; tex: string; at: number; out?: number; size?: number; color?: string; center?: boolean }> = ({
  x, y, tex, at: a, out, size = 56, color, center,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; at: number; out?: number; size?: number; color?: string; children: React.ReactNode; center?: boolean; weight?: number }> = ({
  x, y, at: a, out, size = 40, color = C.muted, children, center, weight = 800,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 12) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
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
  <div style={{ border: `5px solid ${color}`, background: bg, borderRadius: 16, padding: '6px 22px', display: 'inline-flex', alignItems: 'center' }}>{children}</div>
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

/** A whole bar with `num/den` filled; the missing sliver gets a red outline once `sl` > 0. */
const Bar: React.FC<{ x: number; y: number; w: number; h: number; num: number; den: number; o?: number; sl?: number }> = ({ x, y, w, h, num, den, o = 1, sl = 0 }) => {
  if (o <= 0) return null;
  const fw = (w * num) / den;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 10, border: `3px solid ${C.muted}`, background: C.card, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: fw, height: h, borderRadius: '10px 0 0 10px', background: 'rgba(12,194,129,0.55)' }} />
      {sl > 0 && <div style={{ position: 'absolute', left: fw, top: -4, width: Math.max(w - fw, 10), height: h + 8, border: `5px solid ${R}`, background: 'rgba(239,67,67,0.18)', borderRadius: 6, opacity: sl, boxSizing: 'border-box' }} />}
    </div>
  );
};

// ---------- the question card ----------
const TERMS = ['\\dfrac{1}{2}', '\\dfrac{5}{6}', '\\dfrac{11}{12}', '\\dfrac{19}{20}', '\\dfrac{29}{30}', '\\cdots', '\\dfrac{89}{90}'];
const promptTex = (on: (i: number) => string | null) =>
  TERMS.map((t, i) => (on(i) ? col(on(i) as string, t) : t)).join('+');

const QPrompt: React.FC<{ start: number; on?: (i: number) => string | null; y?: number; w?: number }> = ({ start, on = () => null, y = 108, w = 1160 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 120, top: y, width: w, height: 190, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={promptTex(on)} size={54} />
    </div>
  );
};

const CH_TEX = ['\\dfrac{64}{9}', '\\dfrac{79}{10}', '\\dfrac{81}{10}', '\\dfrac{89}{10}', '\\dfrac{91}{10}'];
const CH_X = (i: number) => 125 + i * 350;

const QChoices: React.FC<{ y: number; start: (i: number) => number; pul?: number[] }> = ({ y, start, pul = [0, 0, 0, 0, 0] }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH_TEX.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: CH_X(i), top: y, width: 330, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 18, border: `4px solid ${pul[i] > 0 ? V : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, ...fadeUp(f, start(i), 12), transform: `scale(${1 + 0.07 * pul[i]})` }}>
          <span style={{ color: C.muted, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={50} />
        </div>
      ))}
    </>
  );
};

// ---------- scenes ----------
const CARDS = [
  { tex: '\\dfrac{1}{2}', w: 170 },
  { tex: '\\dfrac{5}{6}', w: 170 },
  { tex: '\\dfrac{11}{12}', w: 190 },
  { tex: '\\cdots', w: 130 },
];

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  let x = 280;
  const items: React.ReactNode[] = [];
  CARDS.forEach((c, i) => {
    items.push(
      <div key={`c${i}`} style={{ position: 'absolute', left: x, top: 300, width: c.w, height: 210, background: C.card, border: `2px solid ${C.line}`, borderRadius: 18, boxShadow: '0 6px 18px rgba(30,40,80,0.09)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 2 + i * 5, 10), transform: `rotate(${(i - 1.5) * 0.9}deg)` }}>
        <Tex tex={c.tex} size={64} />
      </div>,
    );
    x += c.w;
    items.push(<div key={`p${i}`} style={{ position: 'absolute', left: x, top: 370, width: 70, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted, opacity: ease(f, 2 + i * 5, 10) }}>{i < 3 ? '+' : ''}</div>);
    x += 70;
  });
  const t = at(s, 0, 0.55);
  return (
    <>
      {items}
      <div style={{ position: 'absolute', left: x - 10, top: 340, width: 360, height: 130, borderRadius: 30, background: V, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 10), transform: `scale(${0.6 + 0.4 * ease(f, t, 12)})` }}>= ?</div>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const st = [c(1, 0.2), c(1, 0.38), c(1, 0.56), c(1, 0.78), c(2, 0.1), c(2, 0.45), c(2, 0.7)];
  const on = (i: number) => (f >= st[i] ? G : null);
  const pul = [0, 1, 2, 3, 4].map((i) => {
    const line = i < 3 ? 3 : 4;
    const len = s.lines[line]?.frames ?? 100;
    const idx = i < 3 ? i : i - 3;
    const share = i < 3 ? 1 / 3 : 1 / 2;
    const a = at(s, line) + Math.round(len * idx * share * 0.85);
    return pulse(f, a, a + Math.round(len * share * 0.8));
  });
  return (
    <>
      <QPrompt start={0} on={on} />
      <QChoices y={415} start={(i) => (i < 3 ? c(3, 0.0) + i * 3 : c(4, 0.0) + (i - 3) * 3)} pul={pul} />
    </>
  );
};

const BOTTOMS = [2, 6, 12, 20, 30];
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const glow = pulse(f, c(0, 0.2), c(0, 0.9));
  return (
    <>
      <QPrompt start={0} on={(i) => (i === 5 && glow > 0 ? V : null)} />
      <PillAt x={560} y={330} at={c(0, 0.3)} color={V}>not all written out</PillAt>
      {BOTTOMS.map((b, i) => (
        <Slot key={i} x={230 + i * 250} y={480} at={c(1, 0.1 + i * 0.1)}>
          <div style={{ width: 150, height: 150, borderRadius: '50%', border: `8px solid ${V}`, background: VS, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900 }}>{b}</div>
        </Slot>
      ))}
      <PillAt x={960} y={700} at={c(1, 0.8)} color={G} center>how do they grow?</PillAt>
    </>
  );
};

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant }) => {
  if (variant) {
    return (
      <>
        <VariantCard start={0} />
        <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '960px 640px' }}>
          <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
        </div>
      </>
    );
  }
  return (
    <>
      <QPrompt start={0} />
      <QChoices y={670} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1560} y={420} tick={TICK} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

const plain = (t: string) => (t === '\\vdots' ? '⋮' : t.replace(/\\dfrac\{(\d+)\}\{(\d+)\}/, '$1/$2'));

// ----- Solution 1 -----
const BARS = [
  { num: 1, den: 2, tex: '\\dfrac{1}{2}', gap: '\\dfrac{1}{2}' },
  { num: 5, den: 6, tex: '\\dfrac{5}{6}', gap: '\\dfrac{1}{6}' },
  { num: 11, den: 12, tex: '\\dfrac{11}{12}', gap: '\\dfrac{1}{12}' },
  { num: 0, den: 1, tex: '\\vdots', gap: '' },
  { num: 89, den: 90, tex: '\\dfrac{89}{90}', gap: '\\dfrac{1}{90}' },
];

const Sol1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const facts = ['2=1\\times2', '6=2\\times3', '12=3\\times4'];
  return (
    <>
      {facts.map((t, i) => (
        <Tx key={i} x={170 + i * 560} y={130} tex={col(V, t)} at={c(0, 0.15 + i * 0.27)} out={c(1, 0)} size={64} />
      ))}
      <Tx x={560} y={130} tex={col(V, '90=9\\times10')} at={c(1, 0.05)} out={c(2, 0)} size={56} />
      {range(9).map((i) => (
        <Slot key={i} x={170 + i * 175} y={300} at={c(1, 0.2 + i * 0.05)} out={c(2, 0)}>
          <div style={{ width: 150, height: 150, borderRadius: 18, background: VS, border: `4px solid ${V}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ fontSize: 70, fontWeight: 900, lineHeight: 1 }}>{i + 1}</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{`${i + 1}×${i + 2}`}</div>
          </div>
        </Slot>
      ))}
      <PillAt x={960} y={520} at={c(1, 0.75)} out={c(2, 0)} color={G} center>9 fractions</PillAt>
      {/* L3: tops against bottoms */}
      {['\\dfrac{1}{2}', '\\dfrac{5}{6}', '\\dfrac{11}{12}'].map((t, i) => (
        <React.Fragment key={i}>
          <Tx x={380 + i * 560} y={150} center tex={t.replace(/\{(\d+)\}\{(\d+)\}/, (_m, a, b) => `{${col(G, a)}}{${col(V, b)}}`)} at={c(2, 0.1 + i * 0.2)} out={c(3, 0)} size={110} />
          <Note x={380 + i * 560} y={430} center at={c(2, 0.2 + i * 0.2)} out={c(3, 0)} size={44} color={C.muted}>{['2 − 1 = 1', '6 − 1 = 5', '12 − 1 = 11'][i]}</Note>
        </React.Fragment>
      ))}
      <PillAt x={960} y={530} at={c(2, 0.62)} out={c(3, 0)} color={R} center>top = bottom − 1: one less</PillAt>
      {/* L4-L5: one bar per fraction, the missing sliver */}
      {BARS.map((b, i) => {
        const y = 115 + i * 120;
        const o = ease(f, c(3, 0.0) + i * 3, 10);
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 150, top: y, width: 230, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: o }}><span style={{ fontSize: 54, fontWeight: 800 }}>{plain(b.tex)}</span></div>
            {b.den > 1 && <Bar x={420} y={y} w={800} h={60} num={b.num} den={b.den} o={o} sl={ease(f, c(3, 0.45) + i * 4, 10)} />}
            {b.gap && <div style={{ position: 'absolute', left: 1270, top: y, height: 60, display: 'flex', alignItems: 'center', opacity: ease(f, c(4, 0.15) + i * 14, 12) }}><span style={{ fontSize: 54, fontWeight: 800, color: R }}>{plain(b.gap)}</span></div>}
          </React.Fragment>
        );
      })}
      <PillAt x={1480} y={300} at={c(4, 0.1)} color={R}>missing slivers</PillAt>
      <Tx x={190} y={705} tex={'\\text{sum}=9-\\left(\\dfrac{1}{2}+\\dfrac{1}{6}+\\dfrac{1}{12}+\\cdots+\\dfrac{1}{90}\\right)'} at={c(5, 0.15)} size={50} />
    </>
  );
};

// the domino tile (plus | minus)
type TileP = { x: number; y: number; L: string; R: string; o?: number; lo?: number; ro?: number; ls?: number; rs?: number; lg?: number; rg?: number };
const TW = 280;
const TH = 140;
const Tile: React.FC<TileP> = ({ x, y, L, R: Rt, o = 1, lo = 1, ro = 1, ls = 0, rs = 0, lg = 0, rg = 0 }) => {
  if (o <= 0) return null;
  const hw = TW / 2;
  const half = (left: boolean, tex: string, op: number, st: number, gd: number) => (
    <div style={{ position: 'absolute', left: left ? 0 : hw, top: 0, width: hw, height: TH, background: left ? GS : VS, borderRadius: left ? '16px 0 0 16px' : '0 16px 16px 0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ opacity: op }}><Tex tex={tex} size={46} /></div>
      {st > 0 && <svg width={hw} height={TH} style={{ position: 'absolute', left: 0, top: 0 }}><line x1={12} y1={TH - 12} x2={12 + (hw - 24) * st} y2={TH - 12 - (TH - 24) * st} stroke={R} strokeWidth={7} strokeLinecap="round" /></svg>}
      {gd > 0 && <div style={{ position: 'absolute', inset: -4, border: `7px solid ${GOLD}`, borderRadius: left ? '18px 0 0 18px' : '0 18px 18px 0', opacity: gd, boxShadow: `0 0 24px ${GOLD}` }} />}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 16, border: `3px solid ${C.muted}`, boxShadow: '0 5px 14px rgba(30,40,80,0.10)', background: C.card }} />
      {half(true, L, lo, ls, lg)}
      {half(false, Rt, ro, rs, rg)}
      <div style={{ position: 'absolute', left: hw - 2, top: 0, width: 4, height: TH, background: C.muted, opacity: 0.6 }} />
    </div>
  );
};
const Arc: React.FC<{ x1: number; x2: number; y: number; p: number; dip?: number }> = ({ x1, x2, y, p, dip = 40 }) => {
  if (p <= 0) return null;
  return <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + dip * 2} ${x2} ${y}`} fill="none" stroke={R} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const TX = [160, 470, 780];
const T_DOTS = 1090;
const T_LAST = 1250;
const TY = 340;
const fadeOp = (p: number) => 1 - 0.8 * sub(p, 0.65, 1);

const Sol1Pieces: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const pp = (start: number) => sub(f, start, start + 40);
  const p1 = pp(c(3, 0.15));
  const p2 = pp(c(3, 0.4));
  const p3 = pp(c(3, 0.65));
  const o = ease(f, c(2, 0.4), 14);
  const gold = ease(f, c(3, 0.85), 14);
  const tiles: [string, string][] = [['+1', '-\\dfrac{1}{2}'], ['+\\dfrac{1}{2}', '-\\dfrac{1}{3}'], ['+\\dfrac{1}{3}', '-\\dfrac{1}{4}']];
  const rc = (i: number) => TX[i] + 210;
  const lc = (i: number) => (i === 3 ? T_LAST : TX[i]) + 70;
  const strike = (p: number) => sub(p, 0.4, 0.65);
  return (
    <>
      <Tx x={180} y={120} tex={col(R, '\\dfrac{1}{2}+\\dfrac{1}{6}+\\dfrac{1}{12}+\\cdots+\\dfrac{1}{90}')} at={c(0, 0.15)} out={c(1, 0.0)} size={72} />
      <Note x={180} y={315} at={c(0, 0.45)} out={c(1, 0.0)} size={44} color={R}>the missing pieces</Note>
      <Tx x={280} y={250} tex={'\\dfrac{1}{2}-\\dfrac{1}{3}=\\dfrac{1}{6}'} at={c(1, 0.12)} out={c(2, 0.0)} size={64} />
      <Tx x={280} y={490} tex={'\\dfrac{1}{3}-\\dfrac{1}{4}=\\dfrac{1}{12}'} at={c(1, 0.5)} out={c(2, 0.0)} size={64} />
      <Tx x={160} y={150} tex={col(R, '\\dfrac{1}{2}') + '=1-\\dfrac{1}{2}'} at={c(2, 0.12)} size={62} />
      <Tx x={720} y={150} tex={col(R, '\\dfrac{1}{6}') + '=\\dfrac{1}{2}-\\dfrac{1}{3}'} at={c(2, 0.3)} size={50} />
      <Tile x={TX[0]} y={TY} L={tiles[0][0]} R={tiles[0][1]} o={o} rs={strike(p1)} ro={fadeOp(p1)} lg={gold} />
      <Tile x={TX[1]} y={TY} L={tiles[1][0]} R={tiles[1][1]} o={o} ls={strike(p1)} lo={fadeOp(p1)} rs={strike(p2)} ro={fadeOp(p2)} />
      <Tile x={TX[2]} y={TY} L={tiles[2][0]} R={tiles[2][1]} o={o} ls={strike(p2)} lo={fadeOp(p2)} rs={strike(p3)} ro={fadeOp(p3)} />
      <div style={{ position: 'absolute', left: T_DOTS, top: TY + 20, width: 100, textAlign: 'center', opacity: o }}><Tex tex={'\\cdots'} size={64} /></div>
      <Tile x={T_LAST} y={TY} L={'+\\dfrac{1}{9}'} R={'-\\dfrac{1}{10}'} o={o} ls={strike(p3)} lo={fadeOp(p3)} rg={gold} />
      <Svg>
        <Arc x1={rc(0)} x2={lc(1)} y={TY + TH + 8} p={sub(p1, 0, 0.4)} />
        <Arc x1={rc(1)} x2={lc(2)} y={TY + TH + 8} p={sub(p2, 0, 0.4)} />
        <Arc x1={rc(2)} x2={T_DOTS - 5} y={TY + TH + 8} p={sub(p3, 0, 0.4)} />
        <Arc x1={T_DOTS + 105} x2={lc(3)} y={TY + TH + 8} p={sub(p3, 0, 0.4)} />
      </Svg>
      <Note x={T_DOTS + 50} y={TY + 225} center at={c(3, 0.3)} size={38} color={R}>all cancel</Note>
      <Slot x={1150} y={640} at={c(4, 0.3)}>
        <Boxed color={G} bg={GS}><Tex tex={'1-\\dfrac{1}{10}=\\dfrac{9}{10}'} size={62} /></Boxed>
      </Slot>
      <Tx x={200} y={650} tex={'9-\\dfrac{9}{10}=\\dfrac{90}{10}-\\dfrac{9}{10}=\\,?'} at={c(5, 0.3)} out={c(6, 0.05)} size={56} />
      <Tx x={200} y={650} tex={'9-\\dfrac{9}{10}=\\dfrac{90}{10}-\\dfrac{9}{10}=' + col(G, '\\dfrac{81}{10}')} at={c(6, 0.05)} size={56} />
      <PillAt x={200} y={800} at={c(6, 0.35)} color={G}>C ✓</PillAt>
      <Chime at={c(6, 1)} />
    </>
  );
};

// ----- Solution 2 -----
const ROWS = [
  { n: '1', pre: '', top: '1', bot: '2', mid: '' },
  { n: '2', pre: '\\dfrac{3}{6}+\\dfrac{5}{6}=\\dfrac{8}{6}=', top: '4', bot: '3', mid: '' },
  { n: '3', pre: '\\dfrac{16}{12}+\\dfrac{11}{12}=\\dfrac{27}{12}=', top: '9', bot: '4', mid: '' },
  { n: '4', pre: '\\dfrac{45}{20}+\\dfrac{19}{20}=\\dfrac{64}{20}=', top: '16', bot: '5', mid: '' },
];
const rowTex = (r: (typeof ROWS)[number], colored: boolean) =>
  `${r.pre}\\dfrac{${colored ? col(G, r.top) : r.top}}{${colored ? col(V, r.bot) : r.bot}}`;

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const colored = f >= c(4, 0.2);
  const rowY = (i: number) => 205 + i * 150;
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 125, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, 6, 12) }}>fractions</div>
      <div style={{ position: 'absolute', left: 420, top: 125, fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, 6, 12) }}>total</div>
      <div style={{ position: 'absolute', left: 140, top: 185, width: 1640, height: 5, background: C.line, opacity: ease(f, 6, 12) }} />
      {ROWS.map((r, i) => (
        <React.Fragment key={i}>
          <Tx x={190} y={rowY(i) + 22} tex={r.n} at={c(i, 0.05 + (i === 0 ? 0.25 : 0))} size={60} color={C.ink} />
          <Tx x={420} y={rowY(i)} tex={rowTex(r, colored)} at={c(i, 0.15 + (i === 0 ? 0.3 : 0))} size={48} />
        </React.Fragment>
      ))}
      <Tx x={1000} y={352} tex={'9'} at={c(6, 0.05)} size={60} color={C.ink} />
      <Tx x={1080} y={330} tex={'\\dfrac{9\\times9}{10}=\\dfrac{81}{10}'} at={c(6, 0.15)} size={48} />
      <Tx x={1000} y={205} tex={'4-\\dfrac{4}{5}=\\dfrac{20}{5}-\\dfrac{4}{5}=\\dfrac{16}{5}'} at={c(5, 0.2)} out={c(6, 0.0)} size={48} />
      <Note x={950} y={850} at={c(7, 0.3)} size={44} color={V}>No trick yet? Try small sums first.</Note>
    </>
  );
};

// ----- traps -----
const TRAPS = [
  { ch: 0, y: 125 },
  { ch: 1, y: 262 },
  { ch: 3, y: 399 },
  { ch: 4, y: 536 },
];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const starts = [c(0, 0.0), c(1, 0.0), c(3, 0.0), c(4, 0.0)];
  return (
    <>
      {TRAPS.map((t, i) => {
        const o = ease(f, starts[i], 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 130, top: t.y, width: 330, height: 125, boxSizing: 'border-box', background: 'rgba(239,67,67,0.10)', border: `4px solid ${R}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
            <span style={{ color: R, fontSize: 38, fontWeight: 900 }}>{'ABCDE'[t.ch]}</span>
            <Tex tex={CH_TEX[t.ch]} size={48} />
          </div>
        );
      })}
      <Tx x={520} y={150} tex={'\\text{only 8 fractions: }\\dfrac{8\\times8}{9}=\\dfrac{64}{9}'} at={c(0, 0.2)} size={50} />
      <Tx x={520} y={287} tex={'\\text{missing part}=1-\\dfrac{1}{10}'} at={c(1, 0.35)} out={c(2, 0.1)} size={50} />
      <Tx x={520} y={287} tex={col(R, '9-1-\\dfrac{1}{10}=\\dfrac{79}{10}') + '\\ \\text{(sign slip)}'} at={c(2, 0.2)} size={50} />
      <Tx x={520} y={424} tex={'9-\\dfrac{1}{10}=\\dfrac{89}{10}\\ \\text{but missing}=\\dfrac{9}{10}'} at={c(3, 0.25)} size={50} />
      <Tx x={520} y={561} tex={'9+\\dfrac{1}{10}=\\dfrac{91}{10}>9'} at={c(4, 0.3)} size={50} />
      {range(9).map((i) => (
        <Bar key={i} x={170 + i * 178} y={725} w={160} h={40} num={(i + 1) * (i + 2) - 1} den={(i + 1) * (i + 2)} o={ease(f, c(5, 0.0) + i * 4, 10)} sl={ease(f, c(5, 0.2) + i * 4, 10)} />
      ))}
      <Note x={960} y={785} center at={c(5, 0.5)} size={44} color={R}>9 bars, none full: the sum is under 9</Note>
    </>
  );
};

// ----- variant -----
const VariantCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: 112, width: 1600, height: 190, background: C.card, borderRadius: 24, boxShadow: '0 8px 28px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, start, 14) }}>
      <Tex tex={'\\dfrac{5}{6}+\\dfrac{11}{12}+\\dfrac{19}{20}+\\dfrac{29}{30}+\\dfrac{41}{42}'} size={62} />
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => {
  const c = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <VariantCard start={4} />
      <PillAt x={960} y={380} at={c(0, 0.5)} color={V} center>start later: no 1/2 this time</PillAt>
      <PillAt x={960} y={500} at={c(1, 0.5)} color={G} center>sum = ?</PillAt>
    </>
  );
};

const VBARS = [
  { num: 5, den: 6, tex: '\\dfrac{5}{6}', gap: '\\dfrac{1}{6}' },
  { num: 11, den: 12, tex: '\\dfrac{11}{12}', gap: '\\dfrac{1}{12}' },
  { num: 19, den: 20, tex: '\\dfrac{19}{20}', gap: '\\dfrac{1}{20}' },
  { num: 29, den: 30, tex: '\\dfrac{29}{30}', gap: '\\dfrac{1}{30}' },
  { num: 41, den: 42, tex: '\\dfrac{41}{42}', gap: '\\dfrac{1}{42}' },
];
const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const barsOut = 1 - ease(f, c(1, 0.0), 12);
  return (
    <>
      {VBARS.map((b, i) => {
        const y = 115 + i * 120;
        const o = ease(f, c(0, 0.05) + i * 5, 10) * barsOut;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 150, top: y, width: 230, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', opacity: o }}><span style={{ fontSize: 54, fontWeight: 800 }}>{plain(b.tex)}</span></div>
            <Bar x={420} y={y} w={800} h={60} num={b.num} den={b.den} o={o} sl={ease(f, c(0, 0.4) + i * 5, 10) * barsOut} />
            <div style={{ position: 'absolute', left: 1270, top: y, height: 60, display: 'flex', alignItems: 'center', opacity: ease(f, c(0, 0.55) + i * 6, 12) * barsOut }}><span style={{ fontSize: 54, fontWeight: 800, color: R }}>{plain(b.gap)}</span></div>
          </React.Fragment>
        );
      })}
      <Tx x={200} y={120} tex={col(R, '\\dfrac{1}{6}+\\dfrac{1}{12}+\\dfrac{1}{20}+\\dfrac{1}{30}+\\dfrac{1}{42}')} at={c(1, 0.05)} size={56} />
      <Tx x={1250} y={150} tex={'42=6\\times7'} at={c(1, 0.25)} out={c(2, 0)} size={56} />
      <Tx x={200} y={290} tex={'=\\dfrac{1}{2}-\\dfrac{1}{7}'} at={c(1, 0.6)} size={56} />
      <Tx x={200} y={460} tex={'=\\dfrac{7}{14}-\\dfrac{2}{14}=\\dfrac{5}{14}'} at={c(2, 0.25)} size={56} />
      <Tx x={200} y={640} tex={'5-\\dfrac{5}{14}=\\dfrac{70}{14}-\\dfrac{5}{14}=\\,?'} at={c(3, 0.3)} out={c(4, 0.0)} size={56} />
      <Slot x={200} y={635} at={c(4, 0.0)}>
        <Boxed color={G} bg={GS}><Tex tex={'5-\\dfrac{5}{14}=\\dfrac{65}{14}'} size={56} /></Boxed>
      </Slot>
      <Chime at={c(4, 1)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(s, i, t);
  const slide = ease(f, c(1, 0.1), 40);
  return (
    <>
      <PillAt x={960} y={90} at={6} color={V} center>almost 1 → look at what's missing</PillAt>
      {range(9).map((i) => {
        const y = 190 + i * 62;
        const o = ease(f, 8 + i * 4, 10);
        const n = (i + 1) * (i + 2);
        const w = 640;
        const fw = (w * (n - 1)) / n;
        return (
          <React.Fragment key={i}>
            <Bar x={200} y={y} w={w} h={44} num={n - 1} den={n} o={o} />
            <div style={{ position: 'absolute', left: 200 + fw, top: y - 3, width: Math.max(w - fw, 8), height: 50, background: 'rgba(239,67,67,0.45)', border: `4px solid ${R}`, borderRadius: 5, boxSizing: 'border-box', opacity: o * (1 - ease(f, c(1, 0.75), 12)), transform: `translateX(${slide * (830 - fw)}px)` }} />
          </React.Fragment>
        );
      })}
      <Slot x={1030} y={330} at={c(1, 0.6)}>
        <Boxed color={R} bg="rgba(239,67,67,0.10)"><Tex tex={'1-\\dfrac{1}{10}'} size={80} /></Boxed>
      </Slot>
      <Note x={1030} y={575} at={c(1, 0.75)} size={42} color={C.muted}>the pieces cancel in a chain</Note>
      <SignOff start={c(2, 0.1)} text="Nice thinking!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-pieces': Sol1Pieces,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fraction cards, no bars, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add them', <span style={{ color: C.red }}>all?</span>]}>
    <div style={{ background: C.card, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', padding: '26px 30px', display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'flex-start' }}>
      <Tex tex={'\\dfrac{1}{2}+\\dfrac{5}{6}+\\dfrac{11}{12}'} size={70} />
      <Tex tex={'+\\dfrac{19}{20}+\\cdots'} size={70} />
      <Tex tex={'+\\dfrac{89}{90}\\;' + col(V, '=\\,\\mathbf{?}')} size={70} />
    </div>
  </ThumbFrame>
);

export type { Scene };
