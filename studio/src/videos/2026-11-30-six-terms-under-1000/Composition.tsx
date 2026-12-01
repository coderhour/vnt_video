import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-six-terms-under-1000';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const col = (c: string, t: string) => `{\\color{${c}}${t}}`;
const cG = (t: string) => col(C.primary, t);
const cV = (t: string) => col(C.violet, t);
const cA = (t: string) => col(C.amber, t);
const cR = (t: string) => col(C.red, t);
const AMBER_SOFT = 'rgba(245,159,10,0.16)';
const RED_SOFT = 'rgba(239,67,67,0.12)';

// ---------- helpers ----------

type Fade = { start: number; end?: number };
const useO = (f: number, { start, end }: Fade): React.CSSProperties => {
  const u = fadeUp(f, start);
  return { ...u, opacity: (u.opacity as number) * (end == null ? 1 : fadeTo(f, end, 0, 10)) };
};

const Eq: React.FC<Fade & { x?: number; y: number; tex: string; size?: number; color?: string }> = ({ x = 80, y, start, end, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...useO(f, { start, end }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<Fade & { x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 42, children }) => {
  const f = useCurrentFrame();
  return (
    <Pill x={x} y={y} color={color} style={{ ...useO(f, { start, end }), fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

const Tx: React.FC<Fade & { x: number; y: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = C.muted, weight = 800, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...useO(f, { start, end }) }}>{children}</div>
  );
};

type G = { x0: number; pitch: number; w: number; gap: number };
const G6: G = { x0: 80, pitch: 270, w: 200, gap: 70 };
const G5: G = { x0: 140, pitch: 300, w: 220, gap: 80 };

type BoxSpec = { t?: React.ReactNode; start: number; c?: string; fill?: string; bd?: string };
type ArrSpec = { t?: React.ReactNode; start: number; c: string };

/** A chain of boxes joined by arrows; the label of each arrow sits above the gap. */
const Chain: React.FC<{ g?: G; y?: number; boxes: BoxSpec[]; arrows?: ArrSpec[]; size?: number; end?: number }> = ({ g = G6, y = 300, boxes, arrows = [], size = 58, end }) => {
  const f = useCurrentFrame();
  const o = end == null ? 1 : fadeTo(f, end, 0, 10);
  return (
    <div style={{ opacity: o }}>
      {boxes.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute', left: g.x0 + g.pitch * i, top: y, width: g.w, height: 120, borderRadius: 28,
            background: b.fill ?? C.card, border: `5px solid ${b.bd ?? C.line}`, color: b.c ?? C.ink, fontSize: size, fontWeight: 900,
            display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
            boxShadow: '0 6px 20px rgba(30,40,80,0.08)', ...fadeUp(f, b.start),
          }}
        >
          {b.t}
        </div>
      ))}
      {arrows.map((a, i) => {
        const gx = g.x0 + g.pitch * i + g.w;
        const p = ease(f, a.start, 10);
        return (
          <div key={i} style={{ opacity: p }}>
            <svg style={{ position: 'absolute', left: gx, top: y + 60 - 15 }} width={g.gap} height={30} viewBox={`0 0 ${g.gap} 30`}>
              <path d={`M6 15 H${g.gap - 8} M${g.gap - 24} 4 L${g.gap - 7} 15 L${g.gap - 24} 26`} stroke={a.c} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {a.t != null && (
              <div style={{ position: 'absolute', left: gx + g.gap / 2 - 90, top: y - 92, width: 180, height: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${0.7 + 0.3 * p})` }}>
                {a.t}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const xr = (r: string, color: string, size = 54) => <Tex tex={`\\times ${r}`} size={size} color={color} />;

const Ceiling: React.FC<{ y: number; start: number; label: string; x1?: number; x2?: number; drop?: boolean }> = ({ y, start, label, x1 = 60, x2 = 1630, drop }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <div style={{ opacity: p, transform: drop ? `translateY(${(1 - p) * -40}px)` : undefined }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
        <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.red} strokeWidth={6} strokeDasharray="22 14" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: x2 + 20, top: y - 36, whiteSpace: 'nowrap' }}>
        <Tex tex={label} size={56} color={C.red} />
      </div>
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; children: React.ReactNode }> = ({ x, y, w, size = 46, start = 4, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

const Mk: React.FC<{ t: string; size?: number }> = ({ t, size = 52 }) => <Tex tex={t} size={size} />;

const CHO = ['31', '35', '39', '40', '43'];
const ChoiceBar: React.FC<{ y: number; bad: boolean[]; good: boolean; start?: number }> = ({ y, bad, good, start = 6 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 300, top: y, display: 'flex', gap: 22, ...fadeUp(f, start) }}>
      {CHO.map((c, i) => {
        const b = bad[i];
        const g = i === 2 && good;
        const color = b ? C.red : g ? C.green : C.ink;
        return (
          <div key={i} style={{ background: b ? RED_SOFT : g ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${b ? C.red : g ? C.green : C.line}`, borderRadius: 20, padding: '8px 26px', fontSize: 52, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (
  <>
    How many increasing geometric sequences of <Mark on={9999}>six</Mark> positive whole numbers have every term at most <Mk t={'1000'} size={48} />?
  </>
);
const QTEXT2 = (
  <>
    Now the sequences have <b style={{ color: C.amber }}>FIVE</b> positive whole numbers, every term at most <Mk t={'500'} size={48} />. How many increasing geometric sequences are there?
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vals = ['1', '2', '4', '8', '16', '32'];
  const cue = (i: number) => at(scene, 0, 0.3 + 0.11 * i);
  return (
    <>
      <Chain
        y={330}
        boxes={vals.map((v, i) => ({ t: f >= cue(i) ? v : '', start: 4 + i * 3, c: C.primary, bd: f >= cue(i) ? C.primary : C.line, fill: f >= cue(i) ? C.primarySoft : C.card }))}
        arrows={vals.slice(1).map((_, i) => ({ t: xr('2', C.primary), start: cue(i + 1) - 4, c: C.primary }))}
      />
      {vals.map((_, i) => (
        <Tx key={i} x={80 + 270 * i + 45} y={470} start={4 + i * 3} size={40} weight={800} color={C.muted}>
          Day {i + 1}
        </Tx>
      ))}
      <Ceiling y={200} start={at(scene, 1, 0.55)} label={'\\le 1000'} drop />
      <Tag x={760} y={600} start={at(scene, 1, 0.12)} color={C.amber} size={64}>how many?</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <QCard x={90} y={130} w={1740} size={50}>
        How many increasing geometric sequences of <Mark on={at(scene, 2, 0.7)}>six</Mark> <Mark on={at(scene, 2, 0.8)}>positive whole numbers</Mark> have every term <Mark on={at(scene, 3, 0.45)}>at most <Mk t={'1000'} size={50} /></Mark>?
      </QCard>
      <Eq x={120} y={420} start={at(scene, 2, 0.8)} tex={'6\\ \\text{terms}'} />
      <Eq x={560} y={420} start={at(scene, 3, 0.5)} tex={'\\text{every term}\\le 1000'} />
      <Choices x={120} y={640} start={(i) => 12 + i * 5} items={CHO.map((c) => <Tex key={c} tex={c} size={60} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const E = ['a', 'ar', 'ar^2', 'ar^3', 'ar^4', 'ar^5'];
  return (
    <>
      <Chain
        boxes={E.map((t, i) => ({ t: <Tex tex={t} size={52} />, start: at(scene, 0, 0.1 + 0.07 * i) }))}
        arrows={E.slice(1).map((_, i) => ({ t: xr('r', C.violet), start: at(scene, 0, 0.12 + 0.07 * i), c: C.violet }))}
      />
      <Tag x={720} y={500} start={at(scene, 0, 0.75)} color={C.violet} size={50}>r = ratio</Tag>
      <Tag x={120} y={640} start={at(scene, 1, 0.15)} color={C.primary} size={48}><Tex tex={'r>1'} size={48} color="#fff" /></Tag>
      <Tag x={430} y={640} start={at(scene, 1, 0.5)} color={C.primary} size={48}>all whole</Tag>
      <Tag x={800} y={640} start={at(scene, 1, 0.8)} color={C.primary} size={48}>
        all <Tex tex={'\\le 1000'} size={48} color="#fff" />
      </Tag>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={150} w={1180} size={46}>{QTEXT}</QCard>
    <Eq x={130} y={500} start={14} tex={'\\text{every term}\\le 1000'} />
    <Countdown scene={scene} seconds={5} x={1630} y={500} tick={TICK} />
  </>
);

const RIGHT = 1080;
const Sol1Whole: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 490, R2 = 590, R3 = 745;
  const two = ['a', '2a', '4a', '8a', '16a', '32a'];
  const three = ['a', '3a', '9a', '27a', '81a', '243a'];
  const tPhase = f >= at(scene, 5, 0.0);
  const labels = tPhase ? three : two;
  const lastTxt = !tPhase && f >= at(scene, 4, 0.55) ? '992' : labels[5];
  const hotOn = f >= at(scene, 2, 0.3);
  const col2 = tPhase ? C.violet : C.primary;
  const soft = tPhase ? C.violetSoft : C.primarySoft;
  const boxes: BoxSpec[] = labels.map((t, i) => {
    const start = i === 0 ? at(scene, 0, 0.55) : tPhase ? at(scene, 5, 0.1 + 0.06 * i) : at(scene, 1, 0.24 + 0.12 * (i - 1));
    const filled = i === 0 || f >= start;
    const hot = i === 5 && hotOn;
    return {
      t: <Tex tex={i === 5 ? lastTxt : t} size={56} />,
      start: i === 0 ? 4 : i < 5 || tPhase ? 4 : 4,
      c: filled ? (hot ? '#fff' : col2) : C.ink,
      fill: hot ? col2 : filled ? soft : C.card,
      bd: filled ? col2 : C.line,
    };
  }).map((b, i) => ({ ...b, t: (i === 0 || f >= (tPhase ? at(scene, 5, 0.1 + 0.06 * i) : at(scene, 1, 0.24 + 0.12 * (i - 1)))) ? b.t : '' }));
  const arrows: ArrSpec[] = [0, 1, 2, 3, 4].map((i) => ({
    t: xr(tPhase ? '3' : '2', col2),
    start: tPhase ? at(scene, 5, 0.1 + 0.06 * (i + 1)) : at(scene, 1, 0.24 + 0.12 * i),
    c: col2,
  }));
  return (
    <>
      <Tag x={80} y={140} start={at(scene, 0, 0.1)} color={C.primary} size={44}>whole ratios first</Tag>
      <Chain boxes={boxes} arrows={arrows} />
      {/* ratio 2 working */}
      <Eq y={R1} start={at(scene, 2, 0.5)} end={at(scene, 5, 0.0)} tex={'32a\\le 1000'} />
      <Eq y={R2} start={at(scene, 3, 0.1)} end={at(scene, 5, 0.0)} tex={'a\\le\\dfrac{1000}{32}=31\\dfrac14'} />
      <Eq y={R3} start={at(scene, 3, 0.62)} end={at(scene, 5, 0.0)} tex={cG('a=1,\\ 2,\\ \\dots,\\ 31')} />
      {/* ratio 3 working */}
      <Eq y={R1} start={at(scene, 5, 0.6)} tex={'243a\\le 1000'} />
      <Eq y={R3} start={at(scene, 6, 0.2)} tex={cV('a=1,\\ 2,\\ 3,\\ 4')} />
      <Eq y={R2} start={at(scene, 7, 0.3)} tex={cR('4^5=1024>1000')} />
      {/* tally */}
      <Eq x={RIGHT + 330} y={R1} start={at(scene, 4, 0.06)} tex={cG('\\text{ratio }2:\\ 31')} size={52} />
      <Eq x={RIGHT + 330} y={R2} start={at(scene, 6, 0.7)} tex={cV('\\text{ratio }3:\\ 4')} size={52} />
      <Eq x={RIGHT + 330} y={R3} start={at(scene, 7, 0.75)} tex={cR('\\text{ratio }4:\\ 0')} size={52} />
    </>
  );
};

const Sol1Fraction: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R1 = 490, R2 = 590, R3 = 745;
  const nums = ['32', '48', '72', '108', '162', '243'];
  const numStart = [at(scene, 1, 0.28), at(scene, 1, 0.45), at(scene, 1, 0.6), at(scene, 1, 0.8), at(scene, 2, 0.08), at(scene, 2, 0.32)];
  const gen = f >= at(scene, 6, 0.0); // generic labels from line 6
  const lastGen = f >= at(scene, 7, 0.45);
  const firstGen = f >= at(scene, 6, 0.5);
  const lastBig = f >= at(scene, 10, 0.12);
  const text = (i: number): React.ReactNode => {
    if (!gen) return f >= numStart[i] ? <Tex tex={nums[i]} size={56} /> : '';
    if (i === 0) return <Tex tex={firstGen ? 'k\\,q^5' : nums[0]} size={52} />;
    if (i === 5) return lastBig || lastGen ? <Tex tex={lastBig ? '243k' : 'k\\,p^5'} size={52} /> : firstGen ? <Tex tex={'\\cdots'} size={56} /> : <Tex tex={nums[5]} size={52} />;
    return <Tex tex={'\\cdots'} size={56} />;
  };
  const boxes: BoxSpec[] = nums.map((_, i) => {
    const on = gen || f >= numStart[i];
    return { t: text(i), start: 4, c: on ? '#9a6200' : C.ink, fill: on ? AMBER_SOFT : C.card, bd: on ? C.amber : C.line };
  });
  const arrows: ArrSpec[] = [0, 1, 2, 3, 4].map((i) => ({
    t: gen ? <Tex tex={'\\times\\dfrac{p}{q}'} size={52} color={C.amber} /> : <Tex tex={'\\times\\dfrac{3}{2}'} size={52} color={C.amber} />,
    start: at(scene, 2, 0.62 + 0.06 * i),
    c: C.amber,
  }));
  const shown = f >= at(scene, 1, 0.1);
  const done = at(scene, 11, 1.0);
  const bad = [false, false, false, false, false];
  return (
    <>
      {/* L0: the total so far */}
      <Eq x={80} y={300} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.1)} tex={'31+4=35'} size={110} />
      <Tag x={900} y={330} start={at(scene, 0, 0.62)} end={at(scene, 1, 0.1)} color={C.amber} size={52}>ratio can be a fraction!</Tag>
      {shown && <Chain boxes={boxes} arrows={arrows} end={at(scene, 11, 0.0)} />}
      {/* L3: r = p/q */}
      <Eq y={R1} start={at(scene, 3, 0.35)} end={at(scene, 6, 0.0)} tex={'r=\\dfrac{p}{q}'} />
      <Tag x={420} y={R1 + 18} start={at(scene, 3, 0.6)} end={at(scene, 6, 0.0)} color={C.violet} size={42}>lowest terms</Tag>
      {/* L4: divide by q five times */}
      {[0, 1, 2, 3, 4].map((i) => (
        <Tx key={i} x={80 + 270 * i + 200 + 4} y={436} start={at(scene, 4, 0.34 + 0.08 * i)} end={at(scene, 6, 0.0)} size={44} color={C.amber} weight={900}>
          <Tex tex={'\\div q'} size={44} color={C.amber} />
        </Tx>
      ))}
      <Eq y={R2 + 20} start={at(scene, 4, 0.78)} end={at(scene, 6, 0.0)} tex={'q\\cdot q\\cdot q\\cdot q\\cdot q=q^5'} />
      {/* L5: coprime */}
      <Tag x={80} y={R3 + 5} start={at(scene, 5, 0.3)} end={at(scene, 6, 0.0)} color={C.violet} size={44}>p and q share no factor</Tag>
      {/* L7: last term */}
      <Eq y={R1} start={at(scene, 7, 0.5)} end={at(scene, 9, 0.0)} tex={'k\\,p^5\\le 1000'} />
      {/* L8: p^5 <= 1000 */}
      <Eq y={R2} start={at(scene, 8, 0.1)} end={at(scene, 9, 0.0)} tex={'p^5\\le 1000'} />
      <Eq y={R3} start={at(scene, 8, 0.7)} end={at(scene, 9, 0.0)} tex={cA('p\\le 3')} />
      <Eq x={1000} y={R1} start={at(scene, 8, 0.3)} end={at(scene, 9, 0.0)} tex={'3^5=243\\ \\checkmark'} size={52} />
      <Eq x={1000} y={R2} start={at(scene, 8, 0.45)} end={at(scene, 9, 0.0)} tex={cR('4^5=1024\\ \\times')} size={52} />
      {/* L9: q and p */}
      <Eq y={R1} start={at(scene, 9, 0.3)} end={at(scene, 10, 0.0)} tex={'2\\le q<p\\le 3'} />
      <Eq y={R2} start={at(scene, 9, 0.72)} end={at(scene, 10, 0.0)} tex={cA('p=3,\\ q=2')} />
      <Eq x={600} y={R2 - 10} start={at(scene, 9, 0.8)} end={at(scene, 10, 0.0)} tex={cA('r=\\dfrac{3}{2}')} />
      {/* L10: k */}
      <Eq y={R1} start={at(scene, 10, 0.3)} end={at(scene, 11, 0.0)} tex={'243k\\le 1000'} />
      <Eq y={R2} start={at(scene, 10, 0.6)} end={at(scene, 11, 0.0)} tex={cA('k=1,\\ 2,\\ 3,\\ 4')} />
      <Eq x={RIGHT + 330} y={R1} start={at(scene, 10, 0.85)} end={at(scene, 11, 0.0)} tex={cA('\\text{ratio }\\dfrac32:\\ 4')} size={52} />
      {/* L11: total + answer */}
      <ChoiceBar y={140} bad={bad} good={f >= done} start={at(scene, 11, 0.0)} />
      <Eq x={120} y={560} start={at(scene, 11, 0.12)} tex={'31+4+4=39'} size={110} />
      <Answer x={1560} y={620} value="39" start={done} chime={CHIME} />
      <Confetti x={1560} y={620} start={done} seed={7} />
    </>
  );
};

const X0 = 100, XW = 1720, BASE = 770;
const nx = (v: number) => X0 + (XW * v) / 1000;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hot = f >= at(scene, 0, 0.4);
  const boxes: BoxSpec[] = [0, 1, 2, 3, 4, 5].map((i) => ({
    t: i === 5 ? (f >= at(scene, 1, 0.5) ? <Tex tex={'k\\,p^5'} size={52} color={'#fff'} /> : '') : '',
    start: 4,
    fill: i === 5 && hot ? C.violet : C.card,
    bd: i === 5 && hot ? C.violet : C.line,
  }));
  const arrows: ArrSpec[] = [0, 1, 2, 3, 4].map(() => ({ start: 4, c: C.muted }));
  // sliding marker over multiples of 32
  const s0 = at(scene, 4, 0.06), s1 = at(scene, 4, 0.78);
  const p = Math.min(1, Math.max(0, (f - s0) / (s1 - s0)));
  const k = f < s0 ? 0 : Math.min(31, 1 + Math.floor(p * 30.999));
  const purple = [243, 486, 729, 972];
  const pOn = purple.map((_, i) => at(scene, 6, 0.36 + 0.14 * i));
  const lineOn = f >= at(scene, 4, 0.0);
  const done = at(scene, 9, 1.0);
  const fade = at(scene, 9, 0.0);
  return (
    <>
      <Chain g={G6} y={150} boxes={boxes} arrows={arrows} end={at(scene, 9, 0.0)} />
      {/* fifth powers */}
      <Eq x={80} y={330} start={at(scene, 2, 0.3)} end={at(scene, 4, 0.0)} tex={'2^5=32'} />
      <Eq x={520} y={330} start={at(scene, 2, 0.52)} end={at(scene, 4, 0.0)} tex={'3^5=243'} />
      <Eq x={1000} y={330} start={at(scene, 2, 0.78)} end={at(scene, 4, 0.0)} tex={cR('4^5=1024\\ \\times')} />
      {/* cards */}
      <Eq x={80} y={450} start={at(scene, 3, 0.1)} end={at(scene, 5, 0.0)} tex={cG('32\\to p=2\\to q=1\\to\\text{ratio }2')} size={54} />
      <Eq x={80} y={450} start={at(scene, 5, 0.1)} end={at(scene, 7, 0.0)} tex={cV('243\\to p=3\\to q=1\\text{ or }2')} size={54} />
      <Eq x={80} y={520} start={at(scene, 5, 0.6)} end={at(scene, 7, 0.0)} tex={cV('\\text{ratios }3\\text{ and }\\dfrac32')} size={54} />
      {/* number line */}
      <div style={{ opacity: (lineOn ? 1 : 0) * fadeTo(f, fade, 0, 10) }}>
        <div style={{ position: 'absolute', left: X0, top: BASE - 3, width: XW, height: 6, borderRadius: 3, background: C.muted, opacity: ease(f, at(scene, 4, 0.0), 10) }} />
        <Tx x={X0 - 14} y={BASE + 12} start={at(scene, 4, 0.0)} size={40}>0</Tx>
        <Tx x={X0 + XW - 70} y={BASE + 12} start={at(scene, 4, 0.0)} size={40}>1000</Tx>
        {Array.from({ length: k }, (_, j) => (
          <div key={j} style={{ position: 'absolute', left: nx(32 * (j + 1)) - (j + 1 === k ? 15 : 8), top: BASE - (j + 1 === k ? 15 : 8), width: j + 1 === k ? 30 : 16, height: j + 1 === k ? 30 : 16, borderRadius: '50%', background: C.primary, opacity: j + 1 === k ? 1 : 0.4 }} />
        ))}
        {purple.map((v, i) => (
          <div key={v} style={{ opacity: ease(f, pOn[i], 8) }}>
            <div style={{ position: 'absolute', left: nx(v) - 5, top: BASE - 70, width: 10, height: 70, borderRadius: 5, background: C.violet }} />
            <div style={{ position: 'absolute', left: nx(v) - 80, top: BASE - 112, width: 160, textAlign: 'center' }}>
              <Tex tex={`${v}`} size={48} color={C.violet} />
            </div>
          </div>
        ))}
      </div>
      <Eq x={1400} y={330} start={at(scene, 4, 0.05)} end={fade} tex={cG(`\\times ${k}`)} size={80} />
      <Tx x={1590} y={350} start={at(scene, 4, 0.8)} end={fade} size={48} color={C.primary} weight={900}>31 tops</Tx>
      {purple.map((v, i) => (
        <div key={v} style={{ opacity: fadeTo(f, fade, 0, 10) }}>
          <Tag x={nx(v) - 75} y={415} start={at(scene, 7, 0.1 + 0.05 * i)} color={C.violet} size={46}><Tex tex={'\\times 3'} size={48} color="#fff" /></Tag>
          <Tag x={nx(v) - 95} y={497} start={at(scene, 7, 0.14 + 0.05 * i)} color={C.amber} size={46}><Tex tex={'\\times\\dfrac32'} size={48} color="#fff" /></Tag>
        </div>
      ))}
      <Eq x={900} y={310} start={at(scene, 7, 0.55)} end={at(scene, 8, 0.0)} tex={cV('4\\times 2=8')} size={64} />
      <Eq x={80} y={340} start={at(scene, 8, 0.3)} end={fade} tex={'32\\times 243>1000'} size={52} />
      {/* sum */}
      <Eq x={380} y={380} start={at(scene, 9, 0.15)} tex={'31+8=39'} size={130} />
      <Answer x={1560} y={470} value="39" start={done} chime={CHIME} />
      <Confetti x={1560} y={470} start={done} seed={11} />
      <Tag x={380} y={620} start={at(scene, 10, 0.45)} color={C.violet} size={46}>pick it when the limit is on the biggest term</Tag>
    </>
  );
};

// A sum made of fixed-width segments, e.g. 31 + 4 + 4 = 43
const Sum: React.FC<{ x: number; y: number; start: number; end?: number; segs: { t: string; color?: string; strike?: number }[]; size?: number; w?: number }> = ({ x, y, start, end, segs, size = 84, w = 190 }) => {
  const f = useCurrentFrame();
  return (
    <div style={useO(f, { start, end })}>
      {segs.map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: x + i * w, top: y, width: w, textAlign: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={s.t} size={size} color={s.color ?? C.ink} />
          {s.strike != null && <div style={{ position: 'absolute', left: 20, right: 20, top: size * 0.52, height: 8, borderRadius: 4, background: C.red, transformOrigin: 'left', transform: `scaleX(${ease(f, s.strike, 12)})` }} />}
        </div>
      ))}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bad = [f >= at(scene, 0, 0.1), f >= at(scene, 1, 0.1), false, f >= at(scene, 2, 0.1), f >= at(scene, 4, 0.1)];
  const vals = [1, 4, 16, 64, 256, 1024];
  const BAR_BASE = 840;
  const CEIL = BAR_BASE - 400;
  return (
    <>
      <ChoiceBar y={140} bad={bad} good={false} start={4} />
      {/* A */}
      <Eq x={120} y={300} start={at(scene, 0, 0.15)} end={at(scene, 1, 0.0)} tex={cG('\\text{ratio }2\\text{ only}=31')} size={84} />
      <Tag x={120} y={470} start={at(scene, 0, 0.55)} end={at(scene, 1, 0.0)} color={C.muted} size={46}><Tex tex={'\\times 3'} size={46} color="#fff" /> missing</Tag>
      <Tag x={560} y={470} start={at(scene, 0, 0.7)} end={at(scene, 1, 0.0)} color={C.muted} size={46}>fractions missing</Tag>
      {/* B */}
      <Sum x={120} y={300} start={at(scene, 1, 0.15)} end={at(scene, 2, 0.0)} segs={[{ t: cG('31') }, { t: cV('+4') }, { t: '=35', color: C.red }]} w={170} />
      <Tag x={120} y={470} start={at(scene, 1, 0.55)} end={at(scene, 2, 0.0)} color={C.amber} size={46}><Tex tex={'\\times\\dfrac32'} size={48} color="#fff" /> missing?</Tag>
      {/* D */}
      <Sum x={120} y={230} start={at(scene, 2, 0.15)} end={at(scene, 4, 0.0)} segs={[{ t: cG('31') }, { t: cV('+4') }, { t: cA('+4') }, { t: cR('+1') }, { t: '=40', color: C.red }]} size={76} w={170} />
      <Tx x={120 + 170 * 3 + 10} y={320} start={at(scene, 2, 0.6)} end={at(scene, 4, 0.0)} size={40} color={C.red}>
        ratio <Tex tex={'4'} size={40} color={C.red} />
      </Tx>
      <div style={{ opacity: fadeTo(f, at(scene, 4, 0.0), 0, 10) }}>
        {vals.map((v, i) => {
          const h = (v / 1000) * 400;
          const over = v > 1000;
          const s = at(scene, 3, 0.05 + 0.1 * i);
          const p = ease(f, s, 12);
          if (p <= 0) return null;
          return (
            <div key={v}>
              <div style={{ position: 'absolute', left: 80 + 270 * i, top: BAR_BASE - h * p, width: 200, height: Math.max(h * p, 1), borderRadius: '12px 12px 0 0', background: over ? C.red : C.violet, opacity: 0.9 }} />
              <div style={{ position: 'absolute', left: 80 + 270 * i, top: BAR_BASE - h - 62, width: 200, textAlign: 'center', opacity: p }}>
                <Tex tex={`${v}`} size={52} color={over ? C.red : C.ink} />
              </div>
            </div>
          );
        })}
        <Ceiling y={CEIL} start={at(scene, 3, 0.0)} label={'\\le 1000'} />
      </div>
      {/* E */}
      <Sum x={120} y={300} start={at(scene, 4, 0.15)} segs={[{ t: cG('31') }, { t: cV('+4') }, { t: cA('+4') }, { t: cR('+4'), strike: at(scene, 5, 0.3) }, { t: '=43', color: C.red }]} size={84} w={190} />
      <Tx x={120 + 190 * 3 + 10} y={420} start={at(scene, 4, 0.6)} size={52} color={C.red} weight={900}>
        <Tex tex={'\\dfrac{6}{2}'} size={60} color={C.red} />
      </Tx>
      <Eq x={120} y={520} start={at(scene, 5, 0.15)} tex={'\\dfrac{6}{2}=3'} size={84} />
      <Tx x={120} y={775} start={at(scene, 5, 0.5)} size={46} color={C.muted}>the same as ratio 3: already counted</Tx>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={120} y={120} color={C.violet} style={{ ...fadeUp(f, 4), fontSize: 40 }}>Your turn</Pill>
      <QCard x={120} y={200} w={1680} size={50} start={at(scene, 0) - 4}>{QTEXT2}</QCard>
      <Ceiling y={445} start={at(scene, 1, 0.3)} label={'\\le 500'} x2={1620} />
      <Chain
        g={G5}
        y={560}
        boxes={[0, 1, 2, 3, 4].map((i) => ({ t: '?', start: at(scene, 0, 0.4 + 0.1 * i), c: C.ink }))}
        arrows={[0, 1, 2, 3].map((i) => ({ t: xr('r', C.violet), start: at(scene, 0, 0.45 + 0.1 * i), c: C.violet }))}
      />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1180} size={46}>{QTEXT2}</QCard>
    <Countdown scene={scene} seconds={5} x={1630} y={500} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 5, 1.0);
  const end4 = at(scene, 4, 0.0);
  const end5 = at(scene, 5, 0.0);
  const vals = ['81', '108', '144', '192', '256'];
  return (
    <>
      <Eq y={140} start={at(scene, 0, 0.45)} end={end4} tex={'k\\,p^4\\le 500'} />
      <Eq y={250} start={at(scene, 1, 0.3)} end={end4} tex={'2^4=16,\\ \\ 3^4=81,\\ \\ 4^4=256'} size={52} />
      <Eq y={350} start={at(scene, 1, 0.78)} end={end4} tex={cR('5^4=625\\ \\times')} size={48} />
      <Eq x={780} y={350} start={at(scene, 1, 0.7)} end={end4} tex={cA('p=2,\\ 3,\\ 4')} size={52} />
      <Eq y={470} start={at(scene, 2, 0.25)} end={end5} tex={cG('\\times 2:\\ 31')} size={56} />
      <Eq y={570} start={at(scene, 2, 0.58)} end={end5} tex={cV('\\times 3:\\ 6')} size={56} />
      <Eq y={670} start={at(scene, 2, 0.85)} end={end5} tex={cA('\\times\\dfrac32:\\ 6')} size={56} />
      <Eq x={1000} y={470} start={at(scene, 3, 0.35)} end={end5} tex={col(C.blue, '\\times 4:\\ 1')} size={56} />
      <Eq x={1000} y={570} start={at(scene, 3, 0.72)} end={end5} tex={col(C.blue, '\\times\\dfrac43:\\ 1')} size={56} />
      {f >= at(scene, 4, 0.1) && (
        <Chain
          g={G5}
          y={250}
          end={end5}
          boxes={vals.map((v, i) => ({ t: v, start: 4, c: i < 5 ? C.ink : C.ink }))}
          arrows={[0, 1, 2, 3].map((i) => ({ t: <Tex tex={'\\times\\dfrac{4}{3}'} size={50} color={C.blue} />, start: at(scene, 4, 0.08), c: C.blue }))}
        />
      )}
      <Eq x={120} y={470} start={at(scene, 5, 0.12)} tex={'31+6+6+1+1=45'} size={96} />
      <Answer x={1560} y={720} value="45" start={done} chime={CHIME} />
      <Confetti x={1560} y={720} start={done} seed={13} />
    </>
  );
};

const Card: React.FC<{ y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ y, start, end, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 220, top: y, width: 1480, background: C.card, borderRadius: 26, borderLeft: `14px solid ${color}`, padding: '16px 40px', fontSize: 50, fontWeight: 800, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 28, ...useO(f, { start, end }) }}>
      {children}
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const end = at(scene, 1, 0.0);
  return (
    <>
      <Card y={170} start={at(scene, 0, 0.1)} end={end} color={C.violet}>
        <Tex tex={'r=\\dfrac{p}{q}'} size={64} /> <span>in lowest terms</span>
      </Card>
      <Card y={380} start={at(scene, 0, 0.4)} end={end} color={C.primary}>
        <span>last term</span> <Tex tex={'k\\,p^5'} size={62} />
      </Card>
      <Card y={590} start={at(scene, 0, 0.7)} end={end} color={C.amber}>the limit sets the count</Card>
      <SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-whole': Sol1Whole,
  'sol1-fraction': Sol1Fraction,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the six-box chain, ×2 and ×3 crossed out, one amber ×?. No answer.
export const Thumb: React.FC = () => {
  const BW = 150, BH = 120, PITCH = 255;
  const bx = (i: number) => i * PITCH;
  const r1 = 175, r2 = 415;
  const box = (x: number, y: number, t: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: BW, height: BH, borderRadius: 28, background: C.card, border: `6px solid ${C.line}`, color: C.ink, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>{t}</div>
  );
  const lab = (cx: number, y: number, t: string, color: string, crossed: boolean) => (
    <div style={{ position: 'absolute', left: cx - 70, top: y, width: 140, height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Tex tex={t} size={60} color={color} />
      {crossed && <div style={{ position: 'absolute', left: 12, right: 12, top: 31, height: 9, borderRadius: 5, background: C.red, transform: 'rotate(-14deg)' }} />}
    </div>
  );
  const harrow = (cx: number, y: number, dir: 1 | -1) => (
    <svg style={{ position: 'absolute', left: cx - 40, top: y }} width={80} height={30} viewBox="0 0 80 30">
      <path d={dir === 1 ? 'M6 15 H72 M54 3 L72 15 L54 27' : 'M74 15 H8 M26 3 L8 15 L26 27'} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  const gx = (i: number) => bx(i) + BW + (PITCH - BW) / 2; // gap centre after box i (row 1, left to right)
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Only ×2', <span>and ×3<span style={{ color: C.red }}>?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={660} height={620} viewBox="0 0 660 620">
          <line x1={0} y1={92} x2={660} y2={92} stroke={C.red} strokeWidth={7} strokeDasharray="20 13" strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: -4, width: 660, textAlign: 'center' }}>
          <Tex tex={'\\le 1000'} size={50} color={C.red} />
        </div>
        {[0, 1, 2].map((i) => box(bx(i), r1, i === 0 ? '' : '?'))}
        {harrow(gx(0), r1 + 45, 1)}{lab(gx(0), r1 - 66, '\\times 2', C.primary, true)}
        {harrow(gx(1), r1 + 45, 1)}{lab(gx(1), r1 - 66, '\\times 3', C.violet, true)}
        {/* connector down from the last box of row 1 to the first of row 2 (snake) */}
        <svg style={{ position: 'absolute', left: bx(2) + BW / 2 - 20, top: r1 + BH + 6 }} width={40} height={r2 - r1 - BH - 12} viewBox={`0 0 40 ${r2 - r1 - BH - 12}`}>
          <path d={`M20 4 V${r2 - r1 - BH - 18} M7 ${r2 - r1 - BH - 36} L20 ${r2 - r1 - BH - 16} L33 ${r2 - r1 - BH - 36}`} stroke={C.amber} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: bx(2) - 345, top: r1 + BH + 32, width: 320, textAlign: 'right' }}>
          <Tex tex={'\\times\\,?'} size={84} color={C.amber} />
        </div>
        {[0, 1, 2].map((i) => box(bx(2 - i), r2, '?'))}
        {harrow(gx(1), r2 + 45, -1)}{lab(gx(1), r2 + BH + 2, '\\times 3', C.violet, true)}
        {harrow(gx(0), r2 + 45, -1)}{lab(gx(0), r2 + BH + 2, '\\times 2', C.primary, true)}
      </div>
    </ThumbFrame>
  );
};
