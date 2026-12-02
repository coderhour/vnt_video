import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Text } from '../../lib/ui';

export const SLUG = '2026-12-01-cube-remainders-tie';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const R = String.raw;

const VIO = C.violet; // r(n): divisor 2n+1
const GRN = C.primary; // s(n): divisor 2n-1
const RED = C.red;
const GOOD = C.green;
const GREY = '#8a91a0';
const AMB = '#f59e0b';

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.25} />
  </Sequence>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; box?: string; o?: number; out?: number }> = ({ x, y, tex, start, size = 56, color, box, o = 1, out }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start);
  const oo = (fu.opacity as number) * o * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: oo, transform: fu.transform, ...(box && { border: `5px solid ${box}`, borderRadius: 20, padding: '6px 22px', background: '#fff' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 44, color = GREY, weight = 800, w = 700, align = 'left', out, children }) => {
  const f = useCurrentFrame();
  const fu = fadeUp(f, start, 10);
  const oo = (fu.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: oo, transform: fu.transform }}>
      {children}
    </div>
  );
};

const PillBox: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 46, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; chime?: boolean; r?: number }> = ({ x, y, value, start, chime = true, r = 120 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      {chime && <Chime at={start} />}
      {f >= start && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: GOOD, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

const Tick: React.FC<{ cx: number; cy: number; s?: number; start: number; color?: string }> = ({ cx, cy, s = 56, start, color = GOOD }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <path d={`M ${cx - 0.38 * s} ${cy + 0.02 * s} L ${cx - 0.1 * s} ${cy + 0.3 * s} L ${cx + 0.4 * s} ${cy - 0.3 * s}`} stroke={color} strokeWidth={0.17 * s} fill="none" strokeLinecap="round" strokeLinejoin="round" transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} />
  );
};
const Cross: React.FC<{ cx: number; cy: number; s?: number; start: number }> = ({ cx, cy, s = 56, start }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  const h = s * 0.4;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${p}) translate(${-cx} ${-cy})`} stroke={RED} strokeWidth={0.17 * s} strokeLinecap="round">
      <path d={`M ${cx - h} ${cy - h} L ${cx + h} ${cy + h}`} />
      <path d={`M ${cx + h} ${cy - h} L ${cx - h} ${cy + h}`} />
    </g>
  );
};

// ---------- the two division cards ----------
type CardProps = {
  x: number; y: number; w?: number; h?: number; kind: 'r' | 's'; numTex?: string; divTex: string;
  rem?: string | null; remAt?: number; hi?: number; hiNum?: number; glow?: number; o?: number; size?: number; tone?: string;
};
const DivCard: React.FC<CardProps> = ({ x, y, w = 780, h = 300, kind, numTex = 'n^3', divTex, rem = null, remAt = 0, hi = 0, hiNum = 0, glow = 0, o = 1, size = 78, tone }) => {
  const f = useCurrentFrame();
  const col = kind === 'r' ? VIO : GRN;
  const shown = rem !== null && f >= remAt ? rem : '?';
  const rp = rem !== null && f >= remAt ? 1 + 0.12 * Math.max(0, pop(f, remAt) - 0.8) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `7px solid ${glow > 0 ? GOOD : (tone ?? col)}`, opacity: o, boxShadow: glow > 0 ? `0 0 0 ${14 * glow}px ${GOOD}44, 0 8px 20px rgba(30,40,80,0.10)` : '0 6px 18px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-evenly' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
        <span style={{ background: `rgba(246,200,60,${0.5 * hiNum})`, borderRadius: 12, padding: '0 10px' }}>
          <Tex tex={numTex} size={size} />
        </span>
        <Tex tex={R`\div`} size={size} />
        <span style={{ background: `${col}${Math.round(40 * hi).toString(16).padStart(2, '0')}`, borderBottom: `${Math.round(8 * hi)}px solid ${col}`, borderRadius: 12, padding: '0 10px' }}>
          <Tex tex={`(${divTex})`} size={size} color={col} />
        </span>
      </div>
      <div style={{ transform: `scale(${rp})`, whiteSpace: 'nowrap' }}>
        <Tex tex={`${kind} = ${shown}`} size={size * 0.9} color={shown === '?' ? GREY : col} />
      </div>
    </div>
  );
};
const Pair: React.FC<{ y: number; a?: number; remR?: string | null; remS?: string | null; remAt?: number; hi1?: number; hi2?: number; hiNum?: number; glow?: number; o?: number; h?: number; numTex?: string; d1?: string; d2?: string; xl?: number; xr?: number; w?: number; size?: number }> = ({ y, a = 2, remR = null, remS = null, remAt = 0, hi1 = 0, hi2 = 0, hiNum = 0, glow = 0, o = 1, h = 300, numTex, d1, d2, xl = 110, xr = 1030, w = 780, size = 78 }) => (
  <>
    <DivCard x={xl} y={y} w={w} h={h} kind="r" numTex={numTex} divTex={d1 ?? `${a}n+1`} rem={remR} remAt={remAt} hi={hi1} hiNum={hiNum} glow={glow} o={o} size={size} />
    <DivCard x={xr} y={y} w={w} h={h} kind="s" numTex={numTex} divTex={d2 ?? `${a}n-1`} rem={remS} remAt={remAt} hi={hi2} hiNum={hiNum} glow={glow} o={o} size={size} />
  </>
);

// ---------- answer chips ----------
const VALS = ['1', '24', '25', '26', '50'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; gap?: number; ok?: [number, number] }> = ({ x, y, start, w = 250, gap = 28, ok }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const fu = fadeUp(f, start(i), 10);
        const good = ok && ok[0] === i && f >= ok[1];
        return (
          <div key={v} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${good ? GOOD : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 56, fontWeight: 900, opacity: fu.opacity, transform: fu.transform, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: GREY, fontSize: 40 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <span style={{ color: GOOD, fontSize: 56 }}>✓</span>}
          </div>
        );
      })}
    </>
  );
};

const QRows: React.FC<{ s: [number, number, number]; v?: 2 | 4; y?: number; size?: number }> = ({ s, v = 2, y = 140, size = 54 }) => (
  <>
    <Eq x={160} y={y} tex={R`r(n) = \text{remainder of } n^3 \div (${v}n+1)`} start={s[0]} size={size} color={VIO} />
    <Eq x={160} y={y + 95} tex={R`s(n) = \text{remainder of } n^3 \div (${v}n-1)`} start={s[1]} size={size} color="#0a9a68" />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const hi1 = ease(f, T(0, 0.12), 8) * (1 - ease(f, T(0, 0.4), 8));
  const hi2 = ease(f, T(0, 0.42), 8) * (1 - ease(f, T(0, 0.62), 10));
  const wob = Math.sin(Math.max(0, f - T(0, 0.62)) / 5) * 7 * (1 - ease(f, T(0, 0.9), 20)) * (f >= T(0, 0.62) ? 1 : 0);
  const CH = (x: number, start: number, tex: string, col: string, o = 1) => (
    <div style={{ position: 'absolute', left: x, top: 720, width: 330, height: 100, boxSizing: 'border-box', border: `5px solid ${col}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * o, transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={56} color={col} />
    </div>
  );
  return (
    <Bg>
      <Pair y={170} hi1={hi1} hi2={hi2} />
      <Over>
        {f >= T(0, 0.62) && (
          <g opacity={ease(f, T(0, 0.62), 8)} transform={`rotate(${wob} 960 620)`}>
            <path d="M 700 620 H 1220" stroke="#333" strokeWidth={10} strokeLinecap="round" />
            <path d="M 700 620 L 640 690 H 760 Z" fill={VIO} opacity={0.85} />
            <path d="M 1220 620 L 1160 690 H 1280 Z" fill={GRN} opacity={0.85} />
          </g>
        )}
        {f >= T(0, 0.62) && <path d="M 960 620 L 925 705 H 995 Z" fill="#333" />}
      </Over>
      {CH(300, T(0, 0.66), R`r > s\,?`, VIO)}
      {CH(1290, T(0, 0.7), R`s > r\,?`, '#0a9a68')}
      {CH(795, T(0, 0.88), R`r = s`, GOOD)}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <QRows s={[T(0, 0.02), T(0, 0.02), 0]} />
      <Eq x={160} y={360} tex={R`\text{For how many } n,\ 1 \le n \le 100,\ \text{is } r(n) = s(n)\,?`} start={T(0, 0.02)} size={58} />
      <ChRow x={125} y={590} start={() => T(0, 0.02)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Pair y={150} remR={null} hiNum={ease(f, T(0, 0.3), 14)} hi1={ease(f, T(0, 0.62), 12)} hi2={ease(f, T(0, 0.75), 12)} />
      <Lbl x={110} y={480} start={T(0, 0.3)} size={44}>same number</Lbl>
      <Lbl x={1030} y={480} start={T(0, 0.65)} size={44}>different divisors</Lbl>
      <div style={{ position: 'absolute', left: 160, top: 610, background: GRN, color: '#fff', borderRadius: 999, padding: '14px 44px', whiteSpace: 'nowrap', opacity: ease(f, T(1, 0.15), 10), transform: `scale(${0.9 + 0.1 * pop(f, T(1, 0.15))})`, transformOrigin: 'left center' }}>
        <Tex tex={R`\text{count } n \text{ with } r(n) = s(n),\ 1 \le n \le 100`} size={54} color="#fff" />
      </div>
    </Bg>
  );
};

// ---------- pause ----------
const PauseQ: React.FC<{ scene: Scene; v: 2 | 4; chips?: boolean }> = ({ scene, v, chips }) => (
  <Bg>
    <QRows s={[0, 0, 0]} v={v} y={140} size={50} />
    <Eq x={160} y={345} tex={R`\text{How many } n,\ 1 \le n \le 100,`} start={0} size={54} />
    <Eq x={160} y={430} tex={R`\text{have } r(n) = s(n)\,?`} start={0} size={54} />
    {chips && <ChRow x={100} y={600} w={210} gap={18} start={() => 0} />}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);
const Try1: SceneComponent = ({ scene }) => <PauseQ scene={scene} v={2} chips />;
const Try2: SceneComponent = ({ scene }) => <PauseQ scene={scene} v={4} />;

// ---------- solution 1: table ----------
const R_VALS = [1, 3, 6, 1, 4, 8, 13, 2, 7, 13, 20, 3];
const S_VALS = [0, 2, 2, 1, 8, 7, 5, 2, 15, 12, 8, 3];
const cx = (n: number) => 240 + (n - 1) * 125 + 62;
const RY = { n: 140, r: 225, s: 310, c: 395 };
const CELL_H = 76;

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const rest = [1, 3, 5, 6, 7, 9, 10, 11];
  const startR = (n: number) => (n === 2 ? T(1, 0.55) : n === 4 ? T(3, 0.8) : T(5, 0.3 + 0.07 * rest.indexOf(n)));
  const startS = (n: number) => (n === 2 ? T(1, 0.92) : n === 4 ? T(4, 0.5) : T(5, 0.3 + 0.07 * rest.indexOf(n) + 0.04));
  const cmpStart = (n: number) => (n === 2 ? T(2, 0.3) : n === 4 ? T(4, 0.8) : T(5, 0.8 + 0.01 * n));
  const cell = (y: number, n: number, v: number, s: number, col: string) => {
    const fu = fadeUp(f, s, 10);
    return (
      <div key={`${y}-${n}`} style={{ position: 'absolute', left: cx(n) - 60, top: y, width: 120, height: CELL_H, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: fu.opacity, transform: fu.transform }}>
        {v}
      </div>
    );
  };
  const tied = (n: number) => n % 4 === 0;
  const cmp = (n: number) => (R_VALS[n - 1] > S_VALS[n - 1] ? '>' : R_VALS[n - 1] < S_VALS[n - 1] ? '<' : '=');
  const closeA = ease(f, T(2, 0.1), 10) * (1 - ease(f, T(3, 0.1), 10));
  const tieA = ease(f, T(4, 0.45), 10);
  return (
    <Bg>
      {/* column highlights */}
      <div style={{ position: 'absolute', left: cx(2) - 62, top: 132, width: 124, height: 360, borderRadius: 20, background: `rgba(245,158,11,${0.22 * closeA})`, border: `4px solid rgba(245,158,11,${closeA})` }} />
      {[4, 8, 12].map((n) => (
        <div key={n} style={{ position: 'absolute', left: cx(n) - 62, top: 132, width: 124, height: 360, borderRadius: 20, background: `rgba(33,196,93,${0.2 * (n === 4 ? tieA : ease(f, T(6, 0.1 + 0.2 * (n / 4 - 2)), 10))})` }} />
      ))}
      {/* row labels */}
      <Lbl x={165} y={RY.n + 8} start={0} size={52} color={GREY} w={130} align="center">n</Lbl>
      <Lbl x={165} y={RY.r + 8} start={0} size={52} color={VIO} w={130} align="center">r(n)</Lbl>
      <Lbl x={165} y={RY.s + 8} start={0} size={52} color="#0a9a68" w={130} align="center">s(n)</Lbl>
      <Lbl x={165} y={RY.c + 8} start={0} size={48} color={GREY} w={130} align="center">bigger</Lbl>
      <Over>
        <path d={`M 100 ${RY.r - 5} H 1760`} stroke={C.line} strokeWidth={4} />
        <path d={`M 100 ${RY.c - 5} H 1760`} stroke={C.line} strokeWidth={4} />
      </Over>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
        <div key={`h${n}`}>
          {cell(RY.n, n, n, 0, C.ink)}
          {f >= startR(n) && cell(RY.r, n, R_VALS[n - 1], startR(n), VIO)}
          {f >= startS(n) && cell(RY.s, n, S_VALS[n - 1], startS(n), '#0a9a68')}
          {f >= cmpStart(n) && f >= startS(n) && (
            <div style={{ position: 'absolute', left: cx(n) - 60, top: RY.c, width: 120, height: CELL_H, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, cmpStart(n), 8) }}>
              <Tex tex={cmp(n) === '>' ? '>' : cmp(n) === '<' ? '<' : '='} size={60} color={cmp(n) === '>' ? VIO : cmp(n) === '<' ? '#0a9a68' : GOOD} />
            </div>
          )}
        </div>
      ))}
      <Over>
        {[4, 8, 12].map((n, k) => {
          const s = T(6, 0.1 + 0.2 * k);
          const p = pop(f, s);
          if (f < s) return null;
          return <rect key={n} x={cx(n) - 62} y={RY.r - 8} width={124} height={2 * CELL_H + 22} rx={22} fill="none" stroke={GOOD} strokeWidth={8} opacity={Math.min(1, p)} />;
        })}
      </Over>

      {/* worked division, lines 1 to 4 */}
      <Lbl x={240} y={520} start={T(1, 0.08)} size={44} color={VIO} out={T(3, 0)}>n = 2: r(2)</Lbl>
      <Eq x={240} y={575} tex={R`8 \div 5 = 1\ \text{R}\ 3`} start={T(1, 0.2)} size={62} color={VIO} out={T(3, 0)} />
      <Lbl x={1000} y={520} start={T(1, 0.5)} size={44} color="#0a9a68" out={T(3, 0)}>n = 2: s(2)</Lbl>
      <Eq x={1000} y={575} tex={R`8 \div 3 = 2\ \text{R}\ 2`} start={T(1, 0.6)} size={62} color="#0a9a68" out={T(3, 0)} />
      {f < T(3, 0) && <PillBox x={240} y={700} start={T(2, 0.1)} color={AMB}>3 and 2: close, not a tie</PillBox>}
      <Eq x={240} y={575} tex={R`64 \div 9 = 7\ \text{R}\ 1`} start={T(3, 0.1)} size={62} color={VIO} out={T(5, 0)} />
      <Eq x={1000} y={575} tex={R`64 \div 7 = 9\ \text{R}\ 1`} start={T(4, 0.05)} size={62} color="#0a9a68" out={T(5, 0)} />
      <Lbl x={240} y={520} start={T(3, 0.1)} size={44} color={VIO} out={T(5, 0)}>n = 4: r(4)</Lbl>
      <Lbl x={1000} y={520} start={T(4, 0.05)} size={44} color="#0a9a68" out={T(5, 0)}>n = 4: s(4)</Lbl>
      {f < T(5, 0) && <PillBox x={240} y={700} start={T(4, 0.5)} color={GOOD}>1 and 1: tie!</PillBox>}

      {/* line 7: shared remainders */}
      {[4, 8, 12].map((n, k) => (
        <div key={n}>
          <Lbl x={cx(n)} y={510} start={T(7, 0.08 + 0.12 * k)} size={60} color={GOOD} w={120} align="center" weight={900}>{n / 4}</Lbl>
        </div>
      ))}
      <Lbl x={165} y={518} start={T(7, 0.05)} size={44} color={GREY} w={140} align="center">shared</Lbl>
      <Eq x={240} y={640} tex={R`\text{shared remainder} = n \div 4`} start={T(7, 0.5)} size={68} box={GOOD} />
    </Bg>
  );
};

// ---------- solution 1: why ----------
const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const out = T(6, 0);
  const fade = 1 - ease(f, out, 12);
  const items: { sign?: string; tex: string; s: number; box?: boolean; label?: string; color?: string }[] = [
    { tex: R`n^3 =`, s: T(4, 0.05) },
    { tex: R`m\,(8m-1)(8m+1)`, s: T(4, 0.2), label: 'goes in evenly' },
    { sign: '+', tex: 'm', s: T(4, 0.55), box: true, label: 'left over' },
  ];
  const e5 = ease(f, T(5, 0.2), 10);
  return (
    <Bg>
      <div style={{ opacity: fade }}>
        <Lbl x={160} y={135} start={T(0, 0.05)} size={50} color={GREY}>a pattern is only a guess</Lbl>
        <PillBox x={900} y={128} start={T(0, 0.5)} color={VIO} size={46}>why do multiples of 4 tie?</PillBox>
        <Eq x={160} y={215} tex={R`n = 4m`} start={T(1, 0.05)} size={64} />
        <Eq x={500} y={215} tex={R`2n+1 = 8m+1`} start={T(1, 0.4)} size={60} color={VIO} />
        <Eq x={1160} y={215} tex={R`2n-1 = 8m-1`} start={T(1, 0.65)} size={60} color="#0a9a68" />
        <Eq x={160} y={320} tex={R`n^3 = 64m^3 = m \cdot 64m^2`} start={T(2, 0.2)} size={62} />
        <Eq x={160} y={420} tex={R`(8m-1)(8m+1) = 64m^2 - 1`} start={T(3, 0.1)} size={62} />
        <Eq x={160} y={510} tex={R`64m^2 = (8m-1)(8m+1) + 1`} start={T(3, 0.55)} size={62} />
        <div style={{ position: 'absolute', left: 160, top: 620, display: 'flex', alignItems: 'flex-start', gap: 26, whiteSpace: 'nowrap' }}>
          {items.map((it, i) => {
            const fu = fadeUp(f, it.s);
            const lab = it.label && f >= (i === 1 ? T(5, 0.1) : T(5, 0.45));
            return (
              <div key={i} style={{ ...fu, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  {it.sign && <span style={{ fontSize: 64, fontWeight: 900, color: GOOD }}>{it.sign}</span>}
                  <div style={it.box ? { border: `6px solid ${GOOD}`, borderRadius: 22, padding: '4px 24px', background: '#fff' } : undefined}>
                    <Tex tex={it.tex} size={66} />
                  </div>
                </div>
                <div style={{ fontSize: 44, fontWeight: 800, color: i === 2 ? GOOD : GREY, marginTop: 8, opacity: lab ? ease(f, i === 1 ? T(5, 0.1) : T(5, 0.45), 10) : 0 }}>{it.label}{i === 1 ? ' ✓ ✓' : ''}</div>
              </div>
            );
          })}
        </div>
        <Eq x={1400} y={645} tex={R`m < 8m-1`} start={T(5, 0.7)} size={54} color={GREY} o={e5 > 0 ? 1 : 1} />
      </div>
      {/* n = 12 example */}
      <Eq x={160} y={140} tex={R`n = 12,\ m = 3:\quad 12^3 = 1728`} start={T(6, 0.1)} size={66} />
      <Eq x={160} y={250} tex={R`1728 = 3 \cdot 23 \cdot 25 + 3`} start={T(7, 0.05)} size={66} />
      <Eq x={160} y={350} tex={R`3 \cdot 23 \cdot 25 = 1725`} start={T(7, 0.3)} size={58} color={GREY} />
      <DivCard x={110} y={470} w={780} h={300} kind="r" numTex="1728" divTex="25" rem="3" remAt={T(7, 0.6)} o={ease(f, T(7, 0.5), 10)} glow={ease(f, T(7, 0.75), 10)} />
      <DivCard x={1030} y={470} w={780} h={300} kind="s" numTex="1728" divTex="23" rem="3" remAt={T(7, 0.7)} o={ease(f, T(7, 0.5), 10)} glow={ease(f, T(7, 0.75), 10)} />
    </Bg>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Eq x={160} y={170} tex={R`4,\ 8,\ 12,\ \dots,\ 100`} start={T(0, 0.08)} size={84} />
      <Eq x={160} y={310} tex={R`100 \div 4 = 25`} start={T(0, 0.5)} size={84} box={GOOD} />
      <Badge x={1500} y={380} value="25" start={T(0, 1)} />
      {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
        const m4 = n % 4 === 0;
        const s = T(1, 0.1 + 0.02 * n);
        return (
          <div key={n} style={{ position: 'absolute', left: 130 + (n - 1) * 135, top: 560, width: 115, height: 115, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${m4 ? GOOD : C.line}`, background: m4 ? 'rgba(33,196,93,0.16)' : '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 8) }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: m4 ? GOOD : C.ink, lineHeight: 1 }}>{n}</span>
            {!m4 && <span style={{ fontSize: 44, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</span>}
          </div>
        );
      })}
      <Lbl x={130} y={700} start={T(1, 0.5)} size={48} color={AMB} w={1000}>what about the other n?</Lbl>
    </Bg>
  );
};

// ---------- solution 2: one big divisor ----------
const SolProduct: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const xa = 760;
  const xb = 1160; // ticks for 2n-1, 2n+1
  const ly = 540;
  return (
    <Bg>
      <Eq x={160} y={135} tex={R`r(n) = s(n) = t`} start={T(0, 0.3)} size={64} />
      <Eq x={160} y={225} tex={R`n^3 - t \text{ is a multiple of } 2n+1`} start={T(1, 0.1)} size={54} color={VIO} />
      <Eq x={160} y={310} tex={R`n^3 - t \text{ is a multiple of } 2n-1`} start={T(1, 0.5)} size={54} color="#0a9a68" />
      <Over>
        <Tick cx={1330} cy={258} s={54} start={T(1, 0.3)} />
        <Tick cx={1330} cy={343} s={54} start={T(1, 0.7)} />
        <g opacity={ease(f, T(2, 0.1), 10)}>
          <path d={`M 560 ${ly} H 1360`} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          <path d={`M ${xa} ${ly - 24} V ${ly + 24}`} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <path d={`M ${xb} ${ly - 24} V ${ly + 24}`} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
        </g>
        {f >= T(3, 0.1) && (
          <path d={`M ${xa} ${ly - 40} V ${ly - 66} H ${xb} V ${ly - 40}`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, T(3, 0.1), 8)} />
        )}
        {f >= T(3, 0.55) && (
          <g opacity={ease(f, T(3, 0.55), 8)} stroke={RED} strokeWidth={10} strokeLinecap="round">
            <path d="M 1500 600 L 1580 680" />
            <path d="M 1580 600 L 1500 680" />
          </g>
        )}
      </Over>
      <Eq x={xa - 80} y={ly + 40} tex={R`2n-1`} start={T(2, 0.15)} size={56} color="#0a9a68" />
      <Eq x={xb - 80} y={ly + 40} tex={R`2n+1`} start={T(2, 0.15)} size={56} color={VIO} />
      <Lbl x={xa} y={ly + 115} start={T(2, 0.55)} size={46} color={GREY} w={200} align="center">odd</Lbl>
      <Lbl x={xb} y={ly + 115} start={T(2, 0.7)} size={46} color={GREY} w={200} align="center">odd</Lbl>
      <Eq x={(xa + xb) / 2 - 130} y={ly - 130} tex={R`\text{gap} = 2`} start={T(3, 0.1)} size={54} color={AMB} />
      <Lbl x={1470} y={520} start={T(3, 0.55)} size={44} color={RED} w={400}>shared factor 2</Lbl>
      <Eq x={160} y={740} tex={R`n^3 - t \text{ is a multiple of } (2n+1)(2n-1) = 4n^2 - 1`} start={T(4, 0.15)} size={52} box={GOOD} />
    </Bg>
  );
};

// ---------- solution 2: squeeze ----------
const nx = (v: number) => 960 + 2 * v; // -400..400 -> 160..1760
const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const o3 = T(3, 0);
  const ly = 470;
  return (
    <Bg>
      <Eq x={160} y={135} tex={R`4n^3 = n(4n^2-1) + n`} start={T(0, 0.1)} size={62} out={o3} />
      <Eq x={160} y={225} tex={R`4(n^3 - t) - n(4n^2-1) = n - 4t`} start={T(1, 0.05)} size={58} out={o3} />
      <Eq x={160} y={315} tex={R`n - 4t \text{ is a multiple of } 4n^2-1`} start={T(1, 0.6)} size={58} color={GOOD} out={o3} />
      <Eq x={160} y={420} tex={R`0 \le t \le 2n-2`} start={T(2, 0.08)} size={58} out={o3} />
      <Eq x={160} y={515} tex={R`-7n < n - 4t \le n`} start={T(2, 0.45)} size={66} box={VIO} out={o3} />
      {/* n = 10 */}
      <Eq x={160} y={135} tex={R`n = 10:\quad 4n^2 - 1 = 399`} start={T(3, 0.15)} size={62} />
      <Eq x={160} y={225} tex={R`-70 < n - 4t \le 10`} start={T(4, 0.1)} size={62} color={VIO} />
      <Over>
        <g opacity={ease(f, T(3, 0.3), 10)}>
          <path d={`M ${nx(-400)} ${ly} H ${nx(400)}`} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          {[-399, 0, 399].map((v) => (
            <path key={v} d={`M ${nx(v)} ${ly - 26} V ${ly + 26}`} stroke={v === 0 ? GOOD : '#333'} strokeWidth={10} strokeLinecap="round" />
          ))}
        </g>
        {f >= T(4, 0.35) && <rect x={nx(-70)} y={ly - 34} width={nx(10) - nx(-70)} height={68} rx={10} fill="rgba(33,196,93,0.35)" stroke={GOOD} strokeWidth={5} opacity={ease(f, T(4, 0.35), 10)} />}
        {f >= T(5, 0.4) && <circle cx={nx(0)} cy={ly} r={40 + 6 * Math.sin((f - T(5, 0.4)) / 4)} fill="none" stroke={GOOD} strokeWidth={8} />}
      </Over>
      <Lbl x={nx(-399)} y={ly + 42} start={T(3, 0.4)} size={50} color={C.ink} w={200} align="center">{'−399'}</Lbl>
      <Lbl x={nx(0)} y={ly + 42} start={T(3, 0.5)} size={50} color={GOOD} w={120} align="center">0</Lbl>
      <Lbl x={nx(399)} y={ly + 42} start={T(3, 0.6)} size={50} color={C.ink} w={200} align="center">399</Lbl>
      <Lbl x={nx(0)} y={ly - 160} start={T(3, 0.7)} size={44} color={GREY} w={1000} align="center">multiples of 399 on the number line</Lbl>
      <Lbl x={nx(-30)} y={ly - 105} start={T(4, 0.4)} size={44} color={GOOD} w={320} align="center">n − 4t lives here</Lbl>
      <PillBox x={160} y={640} start={T(5, 0.3)} color={GOOD}>only 0 fits: n − 4t = 0</PillBox>
      <Eq x={160} y={730} tex={R`7n < 4n^2 - 1 \ (n \ge 2) \ \Rightarrow\ n - 4t = 0 \ \Rightarrow\ n = 4t`} start={T(6, 0.2)} size={54} box={GOOD} />
    </Bg>
  );
};

// ---------- solution 2: end ----------
const SolEnd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Lbl x={160} y={135} start={T(0, 0.05)} size={50} color={GREY}>n = 1</Lbl>
      <DivCard x={110} y={200} w={700} h={280} kind="r" numTex="1" divTex="3" rem="1" remAt={T(0, 0.6)} o={ease(f, T(0, 0.45), 10)} />
      <DivCard x={1110} y={200} w={700} h={280} kind="s" numTex="1" divTex="1" rem="0" remAt={T(0, 0.3)} o={ease(f, T(0, 0.15), 10)} />
      <Over>
        <Cross cx={960} cy={340} s={110} start={T(0, 0.8)} />
      </Over>
      <Eq x={160} y={535} tex={R`\text{only multiples of 4 can tie}`} start={T(1, 0.05)} size={58} />
      <Eq x={160} y={620} tex={R`\text{all multiples of 4 tie (Solution 1)} \ \Rightarrow\ 25`} start={T(1, 0.45)} size={58} />
      <Badge x={1640} y={640} value="25" start={T(1, 0.8)} chime={false} r={110} />
      <PillBox x={160} y={735} start={T(2, 0.3)} color={VIO} size={48}>pick it when you need a proof</PillBox>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, start, letter, val, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 840, height: 330, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${RED}`, boxShadow: '0 6px 18px rgba(30,40,80,0.10)', transform: `scale(${0.9 + 0.1 * p})`, opacity: ease(f, start, 8), padding: '18px 30px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ alignSelf: 'flex-start', background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900 }}>{letter} = {val}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TrapCard x={100} y={130} start={T(0, 0.02)} letter="A" val="1">
        <div style={{ display: 'flex', gap: 10 }}>
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
            <div key={n} style={{ width: 52, height: 70, boxSizing: 'border-box', borderRadius: 12, border: `4px solid ${n === 4 ? GOOD : C.line}`, background: n === 4 ? 'rgba(33,196,93,0.2)' : '#f3f4f8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 900, color: n === 4 ? GOOD : '#b8bfcc' }}>{n === 4 ? '=' : '?'}</div>
          ))}
        </div>
        <div style={{ fontSize: 48, fontWeight: 800 }}>stopped at the first tie, n = 4</div>
      </TrapCard>
      <TrapCard x={980} y={130} start={T(1, 0.02)} letter="B" val="24">
        <Tex tex={R`4, 8, \dots, 96 \ \to\ 24`} size={52} />
        <div style={{ opacity: ease(f, T(1, 0.45), 10) }}>
          <Tex tex={R`\text{add 100: } 24 + 1 = 25`} size={52} color={GOOD} />
        </div>
      </TrapCard>
      <TrapCard x={100} y={500} start={T(2, 0.02)} letter="D" val="26">
        <Tex tex={R`25 + 1 \ (\text{adds } n = 1)`} size={52} />
        <div style={{ opacity: ease(f, T(2, 0.4), 10) }}>
          <Tex tex={R`r(1) = 1,\ s(1) = 0,\ 1 \ne 0`} size={52} color={RED} />
        </div>
      </TrapCard>
      <TrapCard x={980} y={500} start={T(3, 0.02)} letter="E" val="50">
        <div style={{ display: 'flex', gap: 26, opacity: ease(f, T(3, 0.4), 10) }}>
          <Tex tex={R`(3, 2)`} size={54} />
          <Tex tex={R`(8, 7)`} size={54} />
          <Tex tex={R`(13, 12)`} size={54} />
        </div>
        <div style={{ fontSize: 46, fontWeight: 800, color: GREY, opacity: ease(f, T(3, 0.4), 10) }}>n = 2, 6, 10: each off by 1</div>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Pair y={150} a={4} o={ease(f, T(0, 0.15), 12)} />
      <Eq x={160} y={520} tex={R`\text{For how many } n,\ 1 \le n \le 100,\ \text{is } r(n) = s(n)\,?`} start={T(1, 0.1)} size={58} />
    </Bg>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const o3 = T(3, 0);
  const cells: [string, number, number][] = [['1', 1, 1], ['2', 8, 1], ['3', 1, 5]];
  const cxx = (i: number) => 380 + i * 230;
  return (
    <Bg>
      <Eq x={160} y={135} tex={R`(4n+1)(4n-1) = 16n^2 - 1`} start={T(0, 0.2)} size={62} out={o3} />
      <Eq x={160} y={225} tex={R`16n^3 = n(16n^2-1) + n`} start={T(1, 0.05)} size={60} out={o3} />
      <Eq x={160} y={315} tex={R`n - 16t \text{ is a multiple of } 16n^2-1`} start={T(1, 0.55)} size={56} color={GOOD} out={o3} />
      <Eq x={160} y={420} tex={R`-63n < n - 16t \le n`} start={T(2, 0.05)} size={58} out={o3} />
      <Eq x={160} y={510} tex={R`63n < 16n^2 - 1 \ (n \ge 4) \ \Rightarrow\ n = 16t`} start={T(2, 0.45)} size={56} box={VIO} out={o3} />
      <Eq x={160} y={150} tex={R`16,\ 32,\ 48,\ 64,\ 80,\ 96 \ \to\ 6`} start={T(3, 0.15)} size={66} />
      {/* small table, line 4 */}
      <Lbl x={165} y={290} start={T(4, 0.02)} size={52} color={GREY} w={130} align="center">n</Lbl>
      <Lbl x={165} y={380} start={T(4, 0.02)} size={52} color={VIO} w={130} align="center">r(n)</Lbl>
      <Lbl x={165} y={470} start={T(4, 0.02)} size={52} color="#0a9a68" w={130} align="center">s(n)</Lbl>
      {cells.map(([n, a, b], i) => (
        <div key={n}>
          <Lbl x={cxx(i)} y={290} start={T(4, 0.05)} size={56} color={C.ink} w={140} align="center" weight={900}>{n}</Lbl>
          <Lbl x={cxx(i)} y={380} start={T(4, 0.1 + 0.12 * i)} size={56} color={VIO} w={140} align="center" weight={900}>{a}</Lbl>
          <Lbl x={cxx(i)} y={470} start={T(4, 0.15 + 0.12 * i)} size={56} color="#0a9a68" w={140} align="center" weight={900}>{b}</Lbl>
        </div>
      ))}
      <div style={{ position: 'absolute', left: cxx(0) - 80, top: 270, width: 160, height: 270, borderRadius: 20, border: `6px solid ${GOOD}`, background: 'rgba(33,196,93,0.15)', opacity: ease(f, T(4, 0.5), 10) }} />
      <Lbl x={cxx(0)} y={555} start={T(4, 0.55)} size={44} color={GOOD} w={160} align="center">tie</Lbl>
      <Eq x={160} y={650} tex={R`6 + 1 = 7`} start={T(4, 0.62)} size={80} box={GOOD} />
      <Badge x={1480} y={450} value="7" start={T(4, 1)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const ly = 700;
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 160, top: 140, width: 1600, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${VIO}`, padding: '24px 40px', boxShadow: '0 6px 18px rgba(30,40,80,0.10)', opacity: ease(f, T(0, 0.05), 10), transform: `scale(${0.94 + 0.06 * pop(f, T(0, 0.05))})` }}>
        <div style={{ fontSize: 54, fontWeight: 900 }}>same remainder, two divisors with no shared factor</div>
        <div style={{ fontSize: 54, fontWeight: 900, color: VIO, marginTop: 12, opacity: ease(f, T(0, 0.5), 10) }}>⇒ the difference is a multiple of their product</div>
      </div>
      <Eq x={160} y={450} tex={R`\text{small multiple of a big number} = 0`} start={T(1, 0.15)} size={64} box={GOOD} />
      <Over>
        <g opacity={ease(f, T(1, 0.45), 10)}>
          <path d={`M ${nx(-400)} ${ly} H ${nx(400)}`} stroke="#333" strokeWidth={8} strokeLinecap="round" />
          {[-399, 0, 399].map((v) => (
            <path key={v} d={`M ${nx(v)} ${ly - 24} V ${ly + 24}`} stroke={v === 0 ? GOOD : '#333'} strokeWidth={10} strokeLinecap="round" />
          ))}
          <rect x={nx(-70)} y={ly - 30} width={nx(10) - nx(-70)} height={60} rx={10} fill="rgba(33,196,93,0.35)" stroke={GOOD} strokeWidth={5} />
        </g>
      </Over>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': SolTable,
  'sol1-why': SolWhy,
  'sol1-count': SolCount,
  'sol2-product': SolProduct,
  'sol2-small': SolSmall,
  'sol2-end': SolEnd,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const card = (y: number, col: string, d: string) => (
    <div style={{ position: 'absolute', left: 30, top: y, width: 600, height: 190, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `8px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px' }}>
      <Tex tex={R`n^3 \div (${d})`} size={62} color={col} />
      <span style={{ fontSize: 100, fontWeight: 900, color: col }}>?</span>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which</span>, <span key="b">Leftover</span>, <span key="c" style={{ color: RED }}>Wins?</span>]}>
      <div style={{ position: 'absolute', left: 560, top: 0, width: 720, height: 720 }}>
        {card(70, VIO, '2n+1')}
        {card(460, GRN, '2n-1')}
        <svg width={660} height={720} viewBox="0 0 660 720" style={{ position: 'absolute', left: 0, top: 0 }}>
          <g transform="rotate(-8 330 360)">
            <path d="M 190 350 H 470" stroke="#333" strokeWidth={12} strokeLinecap="round" />
            <path d="M 190 350 L 150 405 H 230 Z" fill={VIO} />
            <path d="M 470 350 L 430 405 H 510 Z" fill={GRN} />
          </g>
          <path d="M 330 350 L 300 420 H 360 Z" fill="#333" />
        </svg>
      </div>
    </ThumbFrame>
  );
};
