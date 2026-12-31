import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { BAD, Chime, Choices, FRIEND, Morph, OVER, PC, Pill, Row, Say, Snap, StepsStrip, STEPS, Tex, UNDER, ls, wf, CX } from './kit';

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const t1 = L(1, 0.02);
  const t1e = L(1, 0.7);
  const roll = ease(f, t1, t1e - t1);
  const n = Math.max(1, Math.min(50, Math.ceil(roll * 50)));
  const rowO = 1 - ease(f, t1, 8);
  const trainO = ease(f, t1, 8) * (1 - ease(f, L(2, 0), 10));
  const scrollX = roll * (50 * 210 - 1500);
  const q = f >= wf(scene, 0, 'closest to') ? pop(f, wf(scene, 0, 'closest to')) : 0;
  const tit = ease(f, L(3, 0), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, textAlign: 'center', opacity: rowO }}>
        <Tex tex="\dfrac{1}{2}\times\dfrac{3}{4}\times\dfrac{5}{6}\times\cdots\times\dfrac{99}{100}" size={120} />
      </div>
      {q > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${q})`, opacity: rowO, width: 170, height: 170, borderRadius: '50%', background: PC, color: '#fff', fontSize: 120, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      )}
      {/* line 1: the long train scrolls by, a counter ticks up to 50 */}
      <div style={{ position: 'absolute', inset: 0, opacity: trainO }}>
        {Array.from({ length: 50 }, (_, k) => {
          const x = 130 + k * 210 - scrollX;
          if (x < -150 || x > 2000) return null;
          return (
            <div key={k} style={{ position: 'absolute', left: x, top: 190, transform: 'translateX(-50%)', width: 180, height: 270, background: C.card, borderRadius: 24, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Tex tex={`\\dfrac{${2 * k + 1}}{${2 * k + 2}}`} size={80} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, textAlign: 'center', fontSize: 120, fontWeight: 900 }}>
          <span style={{ color: PC, display: 'inline-block', minWidth: 160, textAlign: 'right' }}>{n}</span> fractions
        </div>
      </div>
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} start={L(2, 0)} end={L(3, 0)} size={110} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center', opacity: tit, transform: `translateY(${(1 - tit) * 30}px)` }}>
        <div style={{ fontSize: 128, fontWeight: 900, color: PC, lineHeight: 1.1 }}>Estimate and Eliminate</div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 30 }}>
          <span style={{ color: FRIEND }}>round</span> → <span style={{ color: OVER }}>check</span> → <span style={{ color: BAD }}>cross out</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const Card: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => {
    const p = ease(f, L(i, 0), 14);
    return (
      <div style={{ position: 'absolute', left: 120, top: 150 + i * 240, width: 1680, height: 200, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
        <div style={{ position: 'absolute', left: 30, top: 50, width: 100, height: 100, borderRadius: '50%', background: PC, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
        {children}
      </div>
    );
  };
  const tag = (i: number, at: number, text: string) => (
    <div style={{ position: 'absolute', left: 170, top: 118, opacity: ease(f, at, 10), transform: `translateY(${(1 - ease(f, at, 10)) * 10}px)` }}>
      <div style={{ background: '#fff', color: PC, border: `4px solid ${PC}`, borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900, lineHeight: 1.1 }}>{text}</div>
    </div>
  );
  const m1 = wf(scene, 0, 'closest to');
  const m2 = wf(scene, 1, 'fifty nine point eight', 0, -6);
  const y2 = 150 + 240;
  const y3 = 150 + 480;
  const hop = (at: number, x: number) => (
    <div style={{ position: 'absolute', left: x, top: y3 + 62, transform: 'translateX(-50%)', opacity: ease(f, at, 10), fontSize: 52, fontWeight: 900, color: PC, whiteSpace: 'nowrap' }}>×10 →</div>
  );
  const s3 = wf(scene, 2, 'like six', 1);
  return (
    <>
      <Card i={0}>
        <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 62, fontWeight: 600, whiteSpace: 'nowrap' }}>
          Which is <Mark on={m1}>closest to</Mark> …?
        </div>
        {tag(0, m1 + 14, 'about · no exact answer')}
      </Card>
      <Card i={1}>
        <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 62, fontWeight: 600, whiteSpace: 'nowrap' }}>
          … × <Mark on={m2}>59.8</Mark> …
        </div>
        {tag(1, m2 + 14, 'ugly numbers')}
      </Card>
      <Snap x={1020} y={y2 + 54} ugly="59.8" friendly="60" at={wf(scene, 1, 'fifty nine point eight', 3, 10)} dir={1} size={80} show={m2} />
      <Card i={2}>
        <div style={{ position: 'absolute', left: 170, top: 24, fontSize: 62, fontWeight: 600, whiteSpace: 'nowrap' }}>
          Choices <Mark on={wf(scene, 2, 'far apart')}>far apart</Mark>
        </div>
        {tag(2, wf(scene, 2, 'far apart') + 16, 'big gaps')}
      </Card>
      {[950, 1262, 1618].map((x, i) => {
        const at = [s3, wf(scene, 2, 'sixty'), wf(scene, 2, 'six hundred', 0)][i];
        const o = ease(f, at - 4, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y3 + 40, transform: `translateX(-50%) translateY(${(1 - o) * 14}px)`, opacity: o, background: '#fff', border: `4px solid ${C.line}`, borderRadius: 18, padding: '0 26px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {['6', '60', '600'][i]}
          </div>
        );
      })}
      {hop(wf(scene, 2, 'sixty') + 6, 1095)}
      {hop(wf(scene, 2, 'six hundred') + 6, 1429)}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'step one'), wf(scene, 0, 'step two'), wf(scene, 1, 'step three'), wf(scene, 1, 'step four')];
  return (
    <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: C.card, borderRadius: 36, padding: '24px 50px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)', ...fadeUp(f, 0, 12) }}>
      {STEPS.map((s, i) => {
        const on = ease(f, starts[i], 10);
        const cur = f >= starts[i] && (i === 3 || f < starts[i + 1]);
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 36, minHeight: 148, opacity: 0.18 + 0.82 * on, transform: `translateX(${(1 - on) * 30}px)` }}>
            <div style={{ flex: 'none', width: 104, height: 104, borderRadius: '50%', background: cur ? C.primary : PC, color: '#fff', fontSize: 66, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- demo
const bigNum: React.CSSProperties = { fontSize: 112, fontWeight: 900, lineHeight: 1.1, whiteSpace: 'nowrap' };
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const a1 = wf(scene, 1, 'three', 0, 0, 0);
  const a2 = wf(scene, 1, 'sixty');
  const a3 = wf(scene, 1, 'zero point three', 0, 0, 0);
  const e1 = wf(scene, 2, 'one hundred eighty');
  const e2 = wf(scene, 2, 'six hundred');
  const o = ease(f, 0, 12);
  const starts = [L(0, 0), L(1, 0), L(2, 0), L(3, 0)];
  return (
    <>
      <StepsStrip starts={starts} />
      <Say x={120} y={140} center={false} start={0} size={56}>Which is closest to…</Say>
      <div style={{ position: 'absolute', left: 620, top: 235, transform: 'translateX(-50%)', opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', color: C.ink }}>
        <div style={{ ...bigNum, display: 'flex', gap: 84, alignItems: 'center' }}>
          <Morph ugly="3.1" friendly="3" at={a1} dir={-1} />
          <span>×</span>
          <Morph ugly="59.8" friendly="60" at={a2} dir={1} />
        </div>
        <div style={{ alignSelf: 'stretch', borderTop: '9px solid #333', margin: '6px 0 14px', borderRadius: 5 }} />
        <div style={{ ...bigNum }}>
          <Morph ugly="0.298" friendly="0.3" at={a3} dir={1} />
        </div>
      </div>
      <Row x={1020} y={232} size={104} parts={[['=\\dfrac{180}{0.3}', e1], ['=600', e2]]} lastColor={C.green} />
      <Choices
        y={640}
        items={[
          { t: '6', start: 0, red: wf(scene, 3, 'six and two hundred'), note: 'too small', noteAt: wf(scene, 3, 'too small') },
          { t: '60', start: 0, red: wf(scene, 3, 'sixty'), note: '180 ÷ 3' },
          { t: '200', start: 0, red: wf(scene, 3, 'two hundred'), note: 'too small', noteAt: wf(scene, 3, 'too small') },
          { t: '600', start: 0, green: e2 },
          { t: '6000', start: 0, red: wf(scene, 3, 'six thousand'), note: '180 ÷ 0.03' },
        ]}
      />
      <Chime at={e2 + 20} />
    </>
  );
};

// ---------------------------------------------------------------- safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const b0 = wf(scene, 0, 'less than four percent');
  const x3 = wf(scene, 0, 'three times smaller', 0, -6);
  const draw = ease(f, x3, 16);
  const arc = (a: number, b: number, w: number, col: string, p: number) => {
    const m = (a + b) / 2;
    return <path d={`M ${a} 590 Q ${m} 460 ${b} 590`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
  };
  return (
    <>
      <Say x={960} y={140} start={0} size={56}>Each rounded number moved a little</Say>
      {[['3', 440], ['60', 960], ['0.3', 1480]].map(([t, x], i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x as number, top: 212, transform: 'translateX(-50%)', opacity: ease(f, L(0, 0.1), 10), background: '#fff', border: `5px solid ${FRIEND}`, borderRadius: 22, padding: '0 40px', fontSize: 94, lineHeight: 1.3, fontWeight: 900, color: FRIEND }}>{t}</div>
          <Pill x={x as number} y={358} start={b0 + 10 * i} center color={UNDER} size={52}>{'< 4 %'}</Pill>
        </div>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {arc(CX[2], CX[3], 10, C.green, draw)}
        {arc(CX[3], CX[4], 8, '#b7bdcb', ease(f, x3 + 6, 16))}
      </svg>
      <Pill x={1180} y={470} start={x3 + 10} center soft color={C.green} size={60}>×3</Pill>
      <Pill x={1540} y={470} start={x3 + 16} center soft color="#9aa3b5" size={52}>×10</Pill>
      <Choices
        y={610}
        items={[{ t: '6', start: 0 }, { t: '60', start: 0 }, { t: '200', start: 0 }, { t: '600', start: 0, green: 0 }, { t: '6000', start: 0 }]}
      />
    </>
  );
};

void [OVER];
