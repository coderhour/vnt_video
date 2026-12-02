import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-ranked-ballots-gap';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const CA = C.primary; // candidate A
const CB = C.violet; // candidate B
const CCc = '#f59e0b'; // candidate C (amber, not a trap colour)
const COL: Record<string, string> = { A: CA, B: CB, C: CCc };
const GREEN_TXT = '#12994f';
const CHOICES = ['0', '7', '8', '12', '15'];
const MINUS = '−';

// ---------- helpers ----------

const Ex: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start: number; center?: boolean; end?: number; w?: number }> = ({ x, y, tex, size = 60, color = C.ink, start, center, end, w = 1920 }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  const fu = fadeUp(f, start);
  const style: React.CSSProperties = center
    ? { position: 'absolute', left: x - w / 2, width: w, top: y, textAlign: 'center', whiteSpace: 'nowrap' }
    : { position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' };
  return (
    <div style={{ ...style, ...fu, opacity: (fu.opacity as number) * out }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Rel: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; style?: React.CSSProperties; end?: number }> = ({ x, y, start, children, style, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  const fu = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...fu, ...style, opacity: (fu.opacity as number) * out * ((style?.opacity as number) ?? 1) }}>{children}</div>;
};

/** A piece of an inline row that fades in at `start`. */
const Part: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return <span style={{ display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>{children}</span>;
};

const Pill: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; size?: number; textColor?: string; bg?: string; center?: boolean; end?: number }> = ({ x, y, start, color, children, size = 52, textColor, bg = C.card, center = true, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  const out = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (s <= 0 || out <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${s})`, opacity: Math.min(1, s) * out, whiteSpace: 'nowrap', background: bg, border: `5px solid ${color}`, color: textColor ?? color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const bump = (f: number, s: number) => Math.sin(clamp_(((f - s) / 16)) * Math.PI);
const clamp_ = (v: number) => Math.max(0, Math.min(1, v));

// ---------- ballot card ----------

const PTS = ['2', '1', '0'];

const Ballot: React.FC<{ x: number; y: number; order: string; s?: number; start?: number; glow?: string; dim?: number; rot?: number; cross?: boolean; border?: string }> = ({ x, y, order, s = 1, start = 0, glow, dim = 1, rot = 0, cross, border }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 120, height: 220, transformOrigin: '0 0', transform: `translateY(${(1 - p) * 20}px) scale(${s}) rotate(${rot}deg)`, opacity: p * dim }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, border: `4px solid ${border ?? (glow ?? C.line)}`, borderRadius: 16, boxShadow: glow ? `0 0 0 6px ${glow}55, 0 10px 28px ${glow}66` : '0 6px 18px rgba(30,40,80,0.10)', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
        {order.split('').map((l, i) => (
          <div key={i} style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, lineHeight: 1, fontWeight: 900, color: COL[l], borderTop: i ? `2px solid ${C.line}` : 'none' }}>
            {l}
            <span style={{ position: 'absolute', right: 8, bottom: 4, fontSize: 30, fontWeight: 800, color: C.muted }}>{PTS[i]}</span>
          </div>
        ))}
      </div>
      {cross && (
        <svg width={120} height={220} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={10} y1={10} x2={110} y2={210} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
          <line x1={110} y1={10} x2={10} y2={210} stroke={C.red} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A pile of identical ballots with a count chip under it. */
const Pile: React.FC<{ x: number; y: number; order: string; count: string; s?: number; start: number; glow?: string; dim?: number; chipSize?: number }> = ({ x, y, order, count, s = 0.9, start, glow, dim = 1, chipSize = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const w = 120 * s;
  const h = 220 * s;
  return (
    <>
      <Ballot x={x - 16} y={y - 16} order={order} s={s} start={start} dim={dim * 0.7} />
      <Ballot x={x - 8} y={y - 8} order={order} s={s} start={start} dim={dim * 0.85} />
      <Ballot x={x} y={y} order={order} s={s} start={start} glow={glow} dim={dim} />
      <div style={{ position: 'absolute', left: x - 60, width: w + 120, top: y + h + 12, textAlign: 'center', opacity: p * dim }}>
        <span style={{ display: 'inline-block', background: C.card, border: `4px solid ${glow ?? C.line}`, borderRadius: 18, padding: '2px 22px', fontSize: chipSize, fontWeight: 900 }}>{count}</span>
      </div>
    </>
  );
};

// ---------- bars ----------

const Bars: React.FC<{ cx: number[]; base: number; maxH: number; maxV: number; vals: number[]; w?: number; start: number; numSize?: number; letSize?: number; dim?: boolean[]; step?: number }> = ({ cx, base, maxH, maxV, vals, w = 130, start, numSize = 64, letSize = 60, dim = [], step = 6 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {vals.map((v, i) => {
        const p = ease(f, start + i * step, 20);
        const hh = (v / maxV) * maxH * p;
        const col = 'ABC'[i];
        const op = dim[i] ? 0.35 : 1;
        return (
          <div key={i} style={{ opacity: op }}>
            <div style={{ position: 'absolute', left: cx[i] - w / 2, top: base - hh, width: w, height: hh, background: COL[col], borderRadius: '16px 16px 0 0' }} />
            <div style={{ position: 'absolute', left: cx[i] - 100, width: 200, top: base - hh - numSize - 14, textAlign: 'center', fontSize: numSize, fontWeight: 900, color: COL[col], opacity: ease(f, start + i * step + 14, 8) }}>{v}</div>
            <div style={{ position: 'absolute', left: cx[i] - 100, width: 200, top: base + 6, textAlign: 'center', fontSize: letSize, fontWeight: 900, color: COL[col], opacity: ease(f, start, 10) }}>{col}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: cx[0] - w, width: cx[cx.length - 1] - cx[0] + 2 * w, top: base, height: 5, background: C.line, opacity: ease(f, start, 10) }} />
    </>
  );
};

// ---------- question card + choices ----------

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; m?: number[] }> = ({ x, y, w, size, start, m = [] }) => {
  const f = useCurrentFrame();
  const mm = (i: number) => m[i] ?? 99999;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Each of 30 students ranked three candidates, A, B and C, from first to third. A candidate got 2 points for each first place, 1 point for each second place and 0 points for each third place. A got <Mark on={mm(0)}>37</Mark> points, B got <Mark on={mm(1)}>30</Mark> points and C got <Mark on={mm(2)}>23</Mark> points. What is the <Mark on={mm(3)}>least possible</Mark> number of students who ranked <Mark on={mm(4)}>B above A</Mark>?
    </div>
  );
};

const ChoiceRow: React.FC<{ cx: number; y: number; start: (i: number) => number; green?: number; red?: number[]; scale?: number; pulse?: (i: number) => number }> = ({ cx, y, start, green = -1, red = [], scale = 1, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', gap: 22, transform: `scale(${scale})`, transformOrigin: '50% 0' }}>
      {CHOICES.map((c, i) => {
        const isG = i === green;
        const isR = red.includes(i);
        const bd = isG ? C.green : isR ? C.red : 'transparent';
        const bg = isG ? 'rgba(33,196,93,0.18)' : isR ? 'rgba(239,67,67,0.12)' : C.card;
        const pl = pulse ? 1 + 0.14 * bump(f, pulse(i)) : 1;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: bg, border: `5px solid ${bd}`, borderRadius: 18, padding: '8px 26px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `translateY(${(1 - ease(f, start(i), 10)) * 24}px) scale(${pl})` }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const FAN = ['ABC', 'BCA', 'CAB', 'ACB', 'BAC'];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = at(scene, 0, 0);
  const p2 = at(scene, 1, 0);
  const star = pop(f, p2 + 8, 30);
  return (
    <>
      {FAN.map((o, i) => (
        <Ballot key={i} x={380 - 48 + (i - 2) * 58} y={330 + Math.abs(i - 2) * 14} order={o} s={0.8} rot={(i - 2) * 9} start={p1 + 2 + i * 3} />
      ))}
      <Pill x={380} y={560} start={p1 + 10} color={C.ink} size={56}>30 students</Pill>
      <Bars cx={[760, 960, 1160]} base={640} maxH={360} maxV={37} vals={[37, 30, 23]} start={p1 + 6} w={140} />
      {star > 0 && (
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: 'absolute', left: 760 - 60, top: 70, transform: `scale(${star})` }}>
          <polygon points="0,-50 14,-16 50,-14 22,8 31,44 0,24 -31,44 -22,8 -50,-14 -14,-16" fill="#facc15" stroke="#ca8a04" strokeWidth={4} strokeLinejoin="round" />
        </svg>
      )}
      <Pill x={1320} y={200} start={at(scene, 1, 0.5)} color={CB} size={60}>
        <span style={{ color: CB }}>B</span> above <span style={{ color: CA }}>A</span>?
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={110} y={115} w={1700} size={48} start={0} m={[at(scene, 2, 0.2), at(scene, 2, 0.42), at(scene, 2, 0.7), at(scene, 3, 0.25), at(scene, 3, 0.6)]} />
      <ChoiceRow cx={960} y={585} start={(i) => at(scene, 0, 0.5 + i * 0.05)} scale={1.1} pulse={(i) => at(scene, 4, 0.3 + i * 0.13)} />
      <Rel x={0} y={715} start={at(scene, 1, 0.05)} style={{ width: 1920, textAlign: 'center', fontSize: 56, fontWeight: 900 }}>
        <Part start={at(scene, 1, 0.1)}>
          <span style={{ color: C.ink }}>1st = 2</span>
        </Part>
        <span style={{ color: C.muted }}> · </span>
        <Part start={at(scene, 1, 0.45)}>
          <span style={{ color: C.ink }}>2nd = 1</span>
        </Part>
        <span style={{ color: C.muted }}> · </span>
        <Part start={at(scene, 1, 0.75)}>
          <span style={{ color: C.ink }}>3rd = 0</span>
        </Part>
      </Rel>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ballot x={200} y={170} order="ABC" s={1.5} start={at(scene, 0, 0.02)} />
      <Ex x={600} y={215} tex={'2 + 1 + 0 = 3'} size={84} start={at(scene, 0, 0.12)} />
      <Ex x={600} y={370} tex={'30 \\times 3 = 90'} size={84} start={at(scene, 0, 0.6)} />
      <Rel x={0} y={620} start={at(scene, 1, 0.1)} style={{ width: 1920, textAlign: 'center', fontSize: 62, fontWeight: 800 }}>
        Goal: B above A on as <span style={{ color: CB, fontWeight: 900, fontSize: 76, transform: `scale(${1 + 0.06 * bump(f, at(scene, 1, 0.5))})`, display: 'inline-block' }}>FEW</span> ballots as possible
      </Rel>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {!variant && (
        <div style={{ position: 'absolute', left: 60, top: 150, width: 1700, transform: 'scale(0.7)', transformOrigin: '0 0', opacity: 0.85 }}>
          <QCard x={0} y={0} w={1700} size={48} start={2} />
          <ChoiceRow cx={850} y={450} start={() => 4} scale={1.1} />
        </div>
      )}
      {variant && (
        <>
          <VariantCard x={110} y={190} w={1100} start={2} />
          <Text x={110} y={640} w={1100} size={60} weight={900} color={CB} style={fadeUp(f, 10)}>
            Same idea. New numbers!
          </Text>
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1560} y={490} tick={TICK} />
    </>
  );
};

const VariantCard: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      24 students rank A, B, C (2, 1, 0 points). A gets <b>33</b>, B gets <b>22</b>, C gets <b>17</b>. What is the least number with B above A?
    </div>
  );
};

const SolGap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = 1 + 0.12 * bump(f, at(scene, 1, 0.25));
  return (
    <>
      <Bars cx={[1560, 1690, 1820]} base={420} maxH={200} maxV={37} vals={[37, 30, 23]} start={at(scene, 0, 0.05)} w={90} numSize={52} letSize={52} dim={[false, false, true]} />
      <div style={{ position: 'absolute', left: 1690 - 60, top: 420 - 162 - 70, width: 120, height: 0, transform: `scale(${hl})` }} />
      <Rel x={90} y={200} start={at(scene, 0, 0.3)}>
        <Tex tex={`\\text{gap} = \\textcolor{${CB}}{\\text{B's points}} - \\textcolor{${CA}}{\\text{A's points}}`} size={60} />
      </Rel>
      <Rel x={90} y={470} start={at(scene, 1, 0.1)}>
        <Tex tex={`\\text{total gap} = \\textcolor{${CB}}{30} - \\textcolor{${CA}}{37}`} size={72} />
        <Part start={at(scene, 1, 0.6)}>
          <span style={{ marginLeft: 16 }} /><Tex tex={`= -7`} size={72} />
        </Part>
      </Rel>
    </>
  );
};

const GAPS = [-1, -2, -1, 1, 2, 1];
const TABLE = ['ABC', 'ACB', 'CAB', 'BAC', 'BCA', 'CBA'];
const TX = [260, 470, 680, 1240, 1450, 1660];

const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = (i: number) => (i < 3 ? at(scene, 1, 0.05 + i * 0.3) : at(scene, 3, 0.05 + (i - 3) * 0.3));
  const glow = f >= at(scene, 4, 0.2) ? CB : undefined;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={960} y1={160} x2={960} y2={730} stroke={C.line} strokeWidth={6} strokeDasharray="14 12" />
      </svg>
      <Pill x={470} y={150} start={at(scene, 0, 0.3)} color={CA} bg="rgba(12,194,129,0.14)" textColor={GREEN_TXT}>A above B</Pill>
      <Pill x={1450} y={150} start={at(scene, 3, 0.02)} color={CB} bg="rgba(123,97,255,0.14)">B above A</Pill>
      {TABLE.map((o, i) => (
        <Ballot key={i} x={TX[i] - 60} y={250} order={o} start={i < 3 ? at(scene, 0, 0.45 + i * 0.1) : at(scene, 3, 0.0 + (i - 3) * 0.05)} glow={i === 4 ? glow : undefined} />
      ))}
      {GAPS.map((g, i) => {
        const p = pop(f, chipAt(i), 30);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: TX[i] - 80, width: 160, top: 495, textAlign: 'center', transform: `scale(${p})`, fontSize: 64, fontWeight: 900, color: g < 0 ? GREEN_TXT : CB }}>
            {g > 0 ? '+' : MINUS}{Math.abs(g)}
          </div>
        );
      })}
      <Pill x={470} y={630} start={at(scene, 2, 0.5)} color={CA} size={60} textColor={GREEN_TXT}>best: {MINUS}1</Pill>
      <Pill x={1450} y={630} start={at(scene, 4, 0.55)} color={CB} size={60}>best: +2</Pill>
    </>
  );
};

const NumberLine: React.FC<{ start: number; arrow: number; box: number }> = ({ start, arrow, box }) => {
  const f = useCurrentFrame();
  const X0 = 1100;
  const D = 300;
  const dotX = X0 + D * (2 / 3);
  const a = ease(f, arrow, 14);
  return (
    <div style={{ opacity: ease(f, start, 12) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={X0 - 80} y1={590} x2={X0 + 2 * D + 80} y2={590} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        {[7, 8, 9].map((n, i) => (
          <line key={n} x1={X0 + i * D} y1={572} x2={X0 + i * D} y2={608} stroke={C.ink} strokeWidth={6} />
        ))}
        <circle cx={dotX} cy={590} r={16} fill={C.card} stroke={CB} strokeWidth={8} />
        {a > 0 && (
          <>
            <line x1={dotX + 22} y1={590} x2={dotX + 22 + (X0 + D - dotX - 40) * a} y2={590} stroke={CB} strokeWidth={10} strokeLinecap="round" />
            {a > 0.95 && <polygon points={`${X0 + D - 10},590 ${X0 + D - 40},572 ${X0 + D - 40},608`} fill={CB} />}
          </>
        )}
      </svg>
      {[7, 8, 9].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: X0 + i * D - 40, width: 80, top: 616, textAlign: 'center', fontSize: 60, fontWeight: 900 }}>{n}</div>
      ))}
      <div style={{ position: 'absolute', left: dotX - 80, width: 160, top: 470, textAlign: 'center' }}>
        <Tex tex={'7\\tfrac{2}{3}'} size={56} color={CB} />
      </div>
      <Pill x={X0 + D} y={715} start={box} color={CB} size={64}>
        <Tex tex={'k \\ge 8'} size={64} color={CB} />
      </Pill>
    </div>
  );
};

const SolBound: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Pill x={880} y={108} start={2} color={CA} size={48} textColor={GREEN_TXT}>best: {MINUS}1</Pill>
      <Pill x={1180} y={108} start={4} color={CB} size={48}>best: +2</Pill>
      <Rel x={160} y={190} start={at(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 800 }}>
        <span style={{ color: CB, fontWeight: 900 }}>k</span> ballots: <span style={{ color: CB }}>B</span> above <span style={{ color: CA }}>A</span>
      </Rel>
      <Rel x={160} y={265} start={at(scene, 0, 0.5)} style={{ fontSize: 54, fontWeight: 800 }}>
        30 {MINUS} <span style={{ color: CB, fontWeight: 900 }}>k</span> ballots: <span style={{ color: CA }}>A</span> above <span style={{ color: CB }}>B</span>
      </Rel>
      <Rel x={950} y={190} start={at(scene, 1, 0.25)} style={{ fontSize: 54, fontWeight: 900, color: CB }}>+2 each</Rel>
      <Rel x={950} y={265} start={at(scene, 1, 0.6)} style={{ fontSize: 54, fontWeight: 900, color: GREEN_TXT }}>{MINUS}1 each</Rel>
      <Ex x={160} y={350} tex={'\\text{gap} \\le 2k - (30 - k) = 3k - 30'} size={60} start={at(scene, 2, 0.15)} />
      <Ex x={160} y={440} tex={'3k - 30 \\ge -7'} size={60} start={at(scene, 3, 0.2)} />
      <Ex x={160} y={525} tex={'3k \\ge 23'} size={60} start={at(scene, 4, 0.05)} />
      <Ex x={160} y={618} tex={'k \\ge \\dfrac{23}{3} = 7\\tfrac{2}{3}'} size={60} start={at(scene, 4, 0.5)} />
      <NumberLine start={at(scene, 5, 0.05)} arrow={at(scene, 5, 0.5)} box={at(scene, 5, 0.7)} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

const RECIPE: [string, string][] = [['BCA', '×8'], ['ABC', '×14'], ['CAB', '×7'], ['ACB', '×1']];
const PX = [300, 650, 1000, 1350];

const SolBuild: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pStart = [at(scene, 1, 0.45), at(scene, 2, 0.05), at(scene, 2, 0.4), at(scene, 2, 0.75)];
  const last = f >= at(scene, 5, 0.05);
  const rowsOut = 1 - ease(f, at(scene, 5, 0.05), 10);
  const mk = (t: string) => `\\textcolor{${CA}}{A}`.replace('A', t);
  void mk;
  return (
    <>
      <ChoiceRow cx={960} y={108} start={() => 0} scale={0.86} green={f >= at(scene, 5, 0.97) ? 2 : -1} />
      {RECIPE.map(([o, n], i) => (
        <Pile key={i} x={PX[i] - 49} y={215} order={o} count={n} start={pStart[i]} glow={i === 0 && f >= at(scene, 1, 0.5) ? CB : undefined} dim={last && i > 0 ? 0.25 : 1} />
      ))}
      <div style={{ opacity: rowsOut }}>
        <Ex x={260} y={528} tex={'8 + 14 + 7 + 1 = 30'} size={54} start={at(scene, 3, 0.05)} />
        <Ex x={260} y={603} tex={`\\textcolor{${CA}}{\\text{A}}: 14 \\times 2 + 7 \\times 1 + 1 \\times 2 = 28 + 7 + 2 = 37`} size={54} start={at(scene, 3, 0.4)} />
        <Ex x={260} y={678} tex={`\\textcolor{${CB}}{\\text{B}}: 8 \\times 2 + 14 \\times 1 = 16 + 14 = 30`} size={54} start={at(scene, 4, 0.05)} />
        <Ex x={260} y={753} tex={`\\textcolor{${CCc}}{\\text{C}}: 8 \\times 1 + 7 \\times 2 + 1 \\times 1 = 8 + 14 + 1 = 23`} size={54} start={at(scene, 4, 0.5)} />
      </div>
      <Pill x={960} y={580} start={at(scene, 5, 0.25)} color={CB} size={72}>
        <span style={{ color: CB }}>B</span> above <span style={{ color: CA }}>A</span>: 8
      </Pill>
      <Answer x={1640} y={640} value="8" start={at(scene, 5, 0.97)} chime={CHIME} />
      <Confetti x={1640} y={640} start={at(scene, 5, 0.97)} seed={5} />
    </>
  );
};

const Arrow: React.FC<{ d: string; start: number; color?: string }> = ({ d, start, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
      <defs>
        <marker id={`ah-${color.replace('#', '')}`} markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0,0 8,4 0,8" fill={color} />
        </marker>
      </defs>
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" markerEnd={`url(#ah-${color.replace('#', '')})`} />
    </svg>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  return (
    <>
      <Ballot x={200} y={180} order="BCA" s={1.4} start={at(scene, 0, 0.05)} glow={CB} />
      <Arrow d="M 392 232 C 470 252 470 322 396 340" start={at(scene, 0, 0.45)} color={C.ink} />
      <Arrow d="M 392 232 C 560 290 560 400 396 440" start={at(scene, 0, 0.65)} color={C.ink} />
      <Rel x={640} y={200} start={at(scene, 1, 0.05)} style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: CB }}>1st</span> beats 2 = <span style={{ color: GREEN_TXT }}>2 pts</span></Rel>
      <Rel x={640} y={305} start={at(scene, 1, 0.4)} style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: CCc }}>2nd</span> beats 1 = <span style={{ color: GREEN_TXT }}>1 pt</span></Rel>
      <Rel x={640} y={410} start={at(scene, 1, 0.72)} style={{ fontSize: 56, fontWeight: 900 }}><span style={{ color: CA }}>3rd</span> beats 0 = <span style={{ color: GREEN_TXT }}>0 pts</span></Rel>
      <Ex x={960} y={620} center tex={`\\text{A's } 37 = (\\text{A over B}) + (\\text{A over C})`} size={64} start={at(scene, 2, 0.3)} />
    </>
  );
};

// ---------- head-to-head boxes ----------

type Side = { text: string; color: string; frac: number };
const Match: React.FC<{ x: number; title: React.ReactNode; left: Side; right: Side; titleStart: number; leftStart: number; rightStart: number; hi?: boolean; hiStart?: number }> = ({ x, title, left, right, titleStart, leftStart, rightStart, hi, hiStart = 0 }) => {
  const f = useCurrentFrame();
  const W = 540;
  const lp = ease(f, leftStart, 14);
  const rp = ease(f, rightStart, 14);
  const fill = (a: number, b: number) => (a > 0 || b > 0);
  void fill;
  const glow = hi ? ease(f, hiStart, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: 210, width: W, boxSizing: 'border-box', background: C.card, border: `5px solid ${glow > 0.5 ? CCc : C.line}`, borderRadius: 28, padding: '16px 20px 20px', boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, titleStart) }}>
      <div style={{ textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{title}</div>
      <div style={{ display: 'flex', height: 56, borderRadius: 14, overflow: 'hidden', background: C.line, marginTop: 8 }}>
        <div style={{ width: `${left.frac * 100 * lp}%`, background: left.color }} />
        <div style={{ width: `${right.frac * 100 * rp}%`, background: right.color }} />
      </div>
      <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, color: left.color, opacity: lp, whiteSpace: 'nowrap', minHeight: 62 }}>{left.text}</div>
      <div style={{ fontSize: 48, fontWeight: 800, color: right.color, opacity: rp, whiteSpace: 'nowrap', minHeight: 62 }}>{right.text}</div>
    </div>
  );
};

const L: React.FC<{ c: string }> = ({ c }) => <span style={{ color: COL[c], fontWeight: 900 }}>{c}</span>;

const SolCounts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r2 = (1 - ease(f, at(scene, 3, 0.02), 8)) * ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Match
        x={90}
        title={<><L c="A" /> vs <L c="B" /></>}
        left={{ text: `B over A = k`, color: CB, frac: 0.3 }}
        right={{ text: `A over B = 30 ${MINUS} k`, color: CA, frac: 0.7 }}
        titleStart={at(scene, 0, 0.02)}
        leftStart={at(scene, 0, 0.2)}
        rightStart={at(scene, 0, 0.55)}
      />
      <Match
        x={690}
        title={<><L c="A" /> vs <L c="C" /></>}
        left={{ text: `A over C = 7 + k`, color: CA, frac: 0.6 }}
        right={{ text: `C over A = 23 ${MINUS} k`, color: CCc, frac: 0.4 }}
        titleStart={at(scene, 0, 0.1)}
        leftStart={at(scene, 1, 0.7)}
        rightStart={at(scene, 2, 0.45)}
      />
      <Match
        x={1290}
        title={<><L c="B" /> vs <L c="C" /></>}
        left={{ text: `B over C = 30 ${MINUS} k`, color: CB, frac: 0.7 }}
        right={{ text: `C over B = k`, color: CCc, frac: 0.3 }}
        titleStart={at(scene, 0, 0.18)}
        leftStart={at(scene, 3, 0.6)}
        rightStart={at(scene, 3, 0.8)}
        hi
        hiStart={at(scene, 3, 0.8)}
      />
      <div style={{ opacity: r2 }}>
        <Ex x={960} y={595} center tex={'(30 - k) + (\\text{A over C}) = 37'} size={60} start={at(scene, 1, 0.1)} />
      </div>
      <Ex x={960} y={595} center tex={'k + (\\text{B over C}) = 30'} size={60} start={at(scene, 3, 0.1)} />
      <Ex x={960} y={690} center tex={'30 - (7 + k) = 23 - k'} size={60} start={at(scene, 2, 0.1)} end={at(scene, 3, 0.02)} />
    </>
  );
};

const SX = [140, 440, 740];
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 2, 0.15), 22);
  const tagsOut = 1 - drop;
  const lerp = (a: number, b: number) => a + (b - a) * drop;
  // targets (top-left of mini ballots, scale 0.5 -> 60x110)
  const T: [number, number][] = [
    [1215 - 30, 360 - 55 - 60], // B>C>A: only in circle 1
    [1410 - 30, 360 - 55], // C>B>A: overlap
    [1565 - 30 + 20, 360 - 55 + 60], // C>A>B: only in circle 2
  ];
  const ORD = ['BCA', 'CBA', 'CAB'];
  const s = lerp(1, 0.5);
  return (
    <>
      <Pill x={1010} y={118} start={at(scene, 0, 0.1)} color={CCc} size={48} textColor="#b45309">C over A = 23 {MINUS} k</Pill>
      {/* circles */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: drop }}>
        <circle cx={1300} cy={360} r={170} fill={`${CB}22`} stroke={CB} strokeWidth={7} />
        <circle cx={1520} cy={360} r={170} fill={`${CCc}22`} stroke={CCc} strokeWidth={7} />
      </svg>
      <div style={{ position: 'absolute', left: 1030, width: 400, top: 545, textAlign: 'center', fontSize: 50, fontWeight: 900, color: CB, opacity: drop }}>B above A (k)</div>
      <div style={{ position: 'absolute', left: 1400, width: 440, top: 545, textAlign: 'center', fontSize: 50, fontWeight: 900, color: '#b45309', opacity: drop }}>C above B (k)</div>
      {ORD.map((o, i) => (
        <Ballot key={o} x={lerp(SX[i], T[i][0])} y={lerp(240, T[i][1])} order={o} s={s} start={at(scene, 0, 0.2 + i * 0.1)} />
      ))}
      {/* tags */}
      <div style={{ opacity: tagsOut * ease(f, at(scene, 1, 0.1), 10) }}>
        <Pill x={SX[0] + 60} y={500} start={at(scene, 1, 0.1)} color={CB} size={40}>B above A</Pill>
        <Pill x={SX[1] + 60} y={500} start={at(scene, 1, 0.5)} color={CB} size={40}>B above A</Pill>
        <Pill x={SX[1] + 60} y={565} start={at(scene, 1, 0.7)} color={CCc} size={40} textColor="#b45309">C above B</Pill>
        <Pill x={SX[2] + 60} y={500} start={at(scene, 1, 0.85)} color={CCc} size={40} textColor="#b45309">C above B</Pill>
      </div>
      <Ex x={110} y={220} tex={'23 - k \\le k + k = 2k'} size={64} start={at(scene, 3, 0.2)} />
      <Ex x={110} y={330} tex={'3k \\ge 23'} size={64} start={at(scene, 3, 0.55)} />
      <Ex x={110} y={430} tex={'k \\ge 8'} size={72} color={GREEN_TXT} start={at(scene, 3, 0.8)} />
      <Rel x={960} y={700} start={at(scene, 4, 0.55)} style={{ transform: 'translateX(-50%)' }}>
        <div style={{ background: C.card, border: `6px solid ${CA}`, borderRadius: 30, padding: '14px 36px', fontSize: 54, fontWeight: 900, textAlign: 'center' }}>
          Points from places <span style={{ color: CA }}>{'→'}</span> head-to-head wins
        </div>
      </Rel>
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ title: string; start: number; end?: number; children: React.ReactNode }> = ({ title, start, end, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const out = end === undefined ? 0 : ease(f, end, 10);
  if (p <= 0 || out >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: 300, top: 205, width: 1560, height: 640, opacity: p * (1 - out), transform: `translateX(${-out * 160}px) translateY(${(1 - p) * 24}px)` }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, border: `6px solid ${C.red}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(239,67,67,0.12)' }} />
      <div style={{ position: 'absolute', left: 40, top: 22, fontSize: 56, fontWeight: 900, color: C.red }}>{title}</div>
      {children}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      <line x1={4} y1={h - 4} x2={w - 4} y2={4} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [at(scene, 0, 0), at(scene, 2, 0), at(scene, 4, 0), at(scene, 7, 0)];
  const red: number[] = [];
  t.forEach((s, i) => {
    if (f >= s + 6) red.push(i < 2 ? i * 1 : i === 2 ? 3 : 4);
  });
  // choices: 0->0, 1->1 (7), 2->3 (12), 3->4 (15)
  const redIdx = [0, 1, 3, 4].filter((_, i) => f >= t[i] + 6);
  void red;
  // sub-positions inside the card (card left = 300, top = 185)
  const gx = 0;
  const gy = 0;
  return (
    <>
      <ChoiceRow cx={960} y={108} start={() => 0} scale={0.86} green={2} red={redIdx} />
      {/* 0 */}
      <TrapCard title="Choice A: 0" start={t[0]} end={t[1]}>
        {[['ABC', 0], ['ACB', 1], ['CAB', 2]].map(([o, i]) => (
          <Ballot key={String(o)} x={gx + 70 + (i as number) * 170} y={gy + 110} order={String(o)} s={0.8} start={at(scene, 0, 0.35 + (i as number) * 0.15)} />
        ))}
        {[['1', 0], ['0', 1], ['0', 2]].map(([v, i]) => (
          <Rel key={i as number} x={gx + 70 + (i as number) * 170} y={gy + 305} start={at(scene, 0, 0.4 + (i as number) * 0.15)} style={{ width: 96, textAlign: 'center', fontSize: 56, fontWeight: 900, color: CB }}>{v}</Rel>
        ))}
        <Rel x={gx + 60} y={gy + 380} start={at(scene, 0, 0.35)} style={{ fontSize: 48, fontWeight: 800, color: CB }}>B's points on each ballot</Rel>
        <Pile x={gx + 750} y={gy + 120} order="ABC" count={'×30'} s={0.8} start={at(scene, 1, 0.2)} />
        <Ex x={gx + 960} y={gy + 130} tex={'\\textcolor{' + CB + '}{B}: 30 \\times 1 = 30'} size={56} start={at(scene, 1, 0.35)} />
        <Rel x={gx + 960} y={gy + 250} start={at(scene, 1, 0.6)} style={{ fontSize: 60, fontWeight: 900, color: C.red }}>
          <span style={{ color: CCc }}>C</span> = 0, not 23
        </Rel>
      </TrapCard>
      {/* 7 */}
      <TrapCard title="Choice B: 7" start={t[1]} end={t[2]}>
        <Ex x={gx + 160} y={gy + 140} tex={'7\\tfrac{2}{3} \\to 7'} size={96} start={at(scene, 2, 0.3)} />
        <Rel x={gx + 640} y={gy + 160} start={at(scene, 2, 0.6)} style={{ fontSize: 56, fontWeight: 900, color: C.red }}>rounded DOWN</Rel>
        <Cross x={gx + 330} y={gy + 135} w={200} h={110} start={at(scene, 2, 0.85)} />
        <Rel x={gx + 160} y={gy + 280} start={at(scene, 2, 0.9)} style={{ fontSize: 54, fontWeight: 800, color: GREEN_TXT }}>students come whole: round UP</Rel>
        <Ex x={gx + 160} y={gy + 400} tex={'37 - 30 = 7 \\text{ points}'} size={72} start={at(scene, 3, 0.1)} />
        <Rel x={gx + 160} y={gy + 520} start={at(scene, 3, 0.55)} style={{ fontSize: 56, fontWeight: 900, color: C.red }}>points, not students</Rel>
      </TrapCard>
      {/* 12 */}
      <TrapCard title="Choice D: 12" start={t[2]} end={t[3]}>
        <Ballot x={gx + 120} y={gy + 120} order="CAB" s={1.5} cross start={at(scene, 4, 0.4)} dim={0.6} />
        <Rel x={gx + 360} y={gy + 190} start={at(scene, 4, 0.55)} style={{ fontSize: 56, fontWeight: 900, color: C.red }}>the forgotten ballot</Rel>
        <Ex x={gx + 360} y={gy + 305} tex={'23 - k \\le k'} size={72} color={C.red} start={at(scene, 5, 0.3)} />
        <Ex x={gx + 360} y={gy + 405} tex={'2k \\ge 23'} size={72} color={C.red} start={at(scene, 6, 0.2)} />
        <Ex x={gx + 360} y={gy + 505} tex={'k \\ge 11\\tfrac{1}{2} \\to 12'} size={72} color={C.red} start={at(scene, 6, 0.5)} />
      </TrapCard>
      {/* 15 */}
      <TrapCard title="Choice E: 15" start={t[3]}>
        <Pill x={gx + 780} y={gy + 100} start={at(scene, 7, 0.1)} color={C.red} size={56} textColor={C.red}>possible, not least</Pill>
        <Pile x={gx + 220} y={gy + 220} order="CAB" count={'×7'} s={0.8} start={at(scene, 7, 0.4)} />
        <Ex x={gx + 400} y={gy + 270} tex={'+'} size={90} start={at(scene, 7, 0.55)} />
        <Pile x={gx + 560} y={gy + 220} order="BCA" count={'×8'} s={0.8} start={at(scene, 7, 0.6)} />
        <Ex x={gx + 740} y={gy + 270} tex={'= 15'} size={96} color={C.red} start={at(scene, 7, 0.8)} />
        <Rel x={gx + 1030} y={gy + 290} start={at(scene, 7, 0.8)} style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>C above A</Rel>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={110} w={900} size={56} weight={900} color={CB} style={fadeUp(f, 0)}>
        Your turn!
      </Text>
      <VariantCard x={110} y={210} w={1100} start={at(scene, 0, 0.2)} />
      <Bars cx={[1420, 1570, 1720]} base={640} maxH={330} maxV={33} vals={[33, 22, 17]} start={at(scene, 0, 0.5)} w={110} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const VP: [string, string][] = [['BCA', '×5'], ['ABC', '×12'], ['CAB', '×5'], ['ACB', '×2']];
  const VX = [1130, 1330, 1530, 1730];
  return (
    <>
      <Ex x={90} y={130} tex={`\\text{gap} = \\textcolor{${CB}}{22} - \\textcolor{${CA}}{33} = -11`} size={60} start={at(scene, 0, 0.15)} />
      <Ex x={90} y={225} tex={'2k - (24 - k) = 3k - 24'} size={60} start={at(scene, 1, 0.55)} />
      <Ex x={90} y={320} tex={'3k - 24 \\ge -11'} size={60} start={at(scene, 2, 0.05)} />
      <Ex x={90} y={405} tex={'3k \\ge 13'} size={60} start={at(scene, 2, 0.3)} />
      <Ex x={90} y={485} tex={'k \\ge 4\\tfrac{1}{3}'} size={60} start={at(scene, 2, 0.55)} />
      <Pill x={560} y={500} start={at(scene, 2, 0.85)} color={C.green} bg="rgba(33,196,93,0.16)" textColor={GREEN_TXT} size={64}>
        {'→'} 5
      </Pill>
      {VP.map(([o, n], i) => (
        <Pile key={i} x={VX[i] - 40} y={150} order={o} count={n} s={0.7} start={at(scene, 3, 0.35 + i * 0.15)} chipSize={52} />
      ))}
      <Ex x={1010} y={400} tex={`\\textcolor{${CA}}{\\text{A}}: 24 + 5 + 4 = 33`} size={56} color={GREEN_TXT} start={at(scene, 4, 0.1)} />
      <Ex x={1010} y={485} tex={`\\textcolor{${CB}}{\\text{B}}: 10 + 12 = 22`} size={56} color={GREEN_TXT} start={at(scene, 4, 0.3)} />
      <Ex x={1010} y={570} tex={`\\textcolor{${CCc}}{\\text{C}}: 5 + 10 + 2 = 17`} size={56} color={GREEN_TXT} start={at(scene, 4, 0.5)} />
      <Pill x={1010} y={680} start={at(scene, 4, 0.84)} color={C.green} bg="rgba(33,196,93,0.16)" textColor={GREEN_TXT} size={84} center={false}>Five!</Pill>
      <Sequence from={at(scene, 4, 0.97)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Confetti x={1700} y={800} start={at(scene, 4, 0.97)} seed={11} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- recap ----------

const Icon: React.FC<{ kind: 'gap' | 'h2h'; color: string }> = ({ kind, color }) => (
  <svg width={120} height={100} viewBox="0 0 120 100">
    {kind === 'gap' ? (
      <>
        <rect x={20} y={20} width={30} height={70} rx={6} fill={CA} />
        <rect x={70} y={50} width={30} height={40} rx={6} fill={CB} />
        <line x1={10} y1={20} x2={110} y2={20} stroke={color} strokeWidth={5} strokeDasharray="8 6" />
      </>
    ) : (
      <>
        <circle cx={30} cy={50} r={22} fill={CB} />
        <circle cx={90} cy={50} r={22} fill={CA} />
        <path d="M 52 50 L 68 50" stroke={color} strokeWidth={8} strokeLinecap="round" />
      </>
    )}
  </svg>
);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const body = 1 - ease(f, at(scene, 2, 0.02), 10);
  return (
    <>
      <div style={{ opacity: body }}>
        <div style={{ position: 'absolute', left: 310, top: 130, width: 1300, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `6px solid ${CA}`, borderRadius: 36, padding: '30px 30px', fontSize: 70, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, at(scene, 0, 0.1)) }}>
          A place point = <span style={{ color: CA }}>a rival beaten</span>
        </div>
        <div style={{ position: 'absolute', left: 300, top: 390, width: 540, textAlign: 'center', background: C.card, border: `6px solid ${CB}`, borderRadius: 30, padding: '16px 0 20px', ...fadeUp(f, at(scene, 0, 0.55)) }}>
          <Icon kind="gap" color={CB} />
          <div style={{ fontSize: 56, fontWeight: 900, color: CB }}>score gap</div>
        </div>
        <div style={{ position: 'absolute', left: 1080, top: 390, width: 540, textAlign: 'center', background: C.card, border: `6px solid ${CA}`, borderRadius: 30, padding: '16px 0 20px', ...fadeUp(f, at(scene, 0, 0.75)) }}>
          <Icon kind="h2h" color={CA} />
          <div style={{ fontSize: 56, fontWeight: 900, color: GREEN_TXT }}>head-to-head</div>
        </div>
        <Pill x={960} y={640} start={at(scene, 1, 0.3)} color={C.green} bg="rgba(33,196,93,0.14)" textColor={GREEN_TXT} size={64}>Build one real example</Pill>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.25)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-gap': SolGap,
  'sol1-table': SolTable,
  'sol1-bound': SolBound,
  'sol1-build': SolBuild,
  'sol2-pairs': SolPairs,
  'sol2-counts': SolCounts,
  'sol2-squeeze': Squeeze,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Who Beat Whom?" + three score bars and two ballots. No answer.
const TB: React.FC<{ cx: number; h: number; col: string; v: number; letter: string; base: number }> = ({ cx, h, col, v, letter, base }) => (
  <>
    <div style={{ position: 'absolute', left: cx - 70, top: base - h, width: 140, height: h, background: col, borderRadius: '18px 18px 0 0', boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>
      <div style={{ textAlign: 'center', color: '#fff', fontSize: 76, fontWeight: 900, marginTop: 10 }}>{v}</div>
    </div>
    <div style={{ position: 'absolute', left: cx - 70, width: 140, top: base + 8, textAlign: 'center', fontSize: 72, fontWeight: 900, color: col }}>{letter}</div>
  </>
);

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Who Beat', <span style={{ color: CB }}>Whom?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 640, marginRight: -20 }}>
      <TB cx={290} h={400} col={CA} v={37} letter="A" base={520} />
      <TB cx={440} h={324} col={CB} v={30} letter="B" base={520} />
      <TB cx={590} h={248} col={CCc} v={23} letter="C" base={520} />
      <div style={{ position: 'absolute', left: 440 - 50, top: 520 - 324 - 120, width: 100, height: 100, borderRadius: '50%', background: CB, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 8px 20px rgba(123,97,255,0.4)' }}>?</div>
      <Ballot x={-20} y={260} order="BCA" s={0.95} rot={-9} start={-20} />
      <Ballot x={70} y={300} order="ABC" s={0.95} rot={7} start={-20} />
    </div>
  </ThumbFrame>
);
