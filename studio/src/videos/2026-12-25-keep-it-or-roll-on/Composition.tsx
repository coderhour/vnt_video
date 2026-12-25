import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-keep-it-or-roll-on';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#21c45d';
const GREEN_T = '#119c47';
const VIO = '#7b61ff';
const VIO_T = '#5b3fe0';
const RED = '#ef4343';
const RED_T = '#d12d2d';
const GREY = '#b5bac6';
const NOW = -100; // "already there" start frame

const vis = (f: number, a: number, out?: number, dur = 10) => ease(f, a, dur) * (out === undefined ? 1 : 1 - ease(f, out, 10));

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tx: React.FC<{ x: number; y: number; a: number; out?: number; size?: number; weight?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, a, out, size = 44, weight = 800, color = C.ink, w = 700, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - ease(f, a, 10)) * 18}px)` }}>
      {children}
    </div>
  );
};

/** KaTeX that fades up at `a` (and out at `out`). `cx`: x is the centre. */
const Fx: React.FC<{ x: number; y: number; a: number; out?: number; tex: string; size?: number; color?: string; cx?: boolean }> = ({ x, y, a, out, tex, size = 52, color = C.ink, cx }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, whiteSpace: 'nowrap', transform: `${cx ? 'translateX(-50%) ' : ''}translateY(${(1 - ease(f, a, 10)) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Rounded label, centred on x. */
const Tag: React.FC<{ x: number; y: number; a: number; out?: number; color: string; fill?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, a, out, color, fill = true, size = 34, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${Math.min(1.08, pop(f, a))})`, opacity: o, background: fill ? color : C.card, color: fill ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 22px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

/** Neutral (or coloured) button chip, centred on x, y. */
const Btn: React.FC<{ x: number; y: number; a: number; out?: number; label: string; color?: string; litAt?: number; w?: number; h?: number; size?: number; sc?: number }> = ({ x, y, a, out, label, color, litAt, w = 200, h = 80, size = 44, sc = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  const col = litAt !== undefined && f >= litAt ? VIO : color ?? GREY;
  const on = col !== GREY;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: o, transform: `scale(${sc})`, background: on ? VIO : C.card, border: `5px solid ${col}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: on ? '#fff' : '#6b7280', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

/** Rounded panel chip. */
const Chip: React.FC<{ x: number; y: number; w: number; h: number; a: number; out?: number; color: string; dashed?: boolean; children: React.ReactNode }> = ({ x, y, w, h, a, out, color, dashed, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `scale(${Math.min(1.05, pop(f, a))})`, background: C.card, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 40, fontWeight: 900, color: C.ink, boxShadow: '0 6px 18px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

// ---------- dice ----------
const PIPS: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** A pip die centred on (x, y); v = '?' draws an empty dashed slot. */
const Die: React.FC<{ x: number; y: number; s: number; v: number | '?'; border?: string; a?: number; out?: number; ghost?: number; pulse?: number; ring?: string }> = ({ x, y, s, v, border = '#9aa3b5', a = NOW, out, ghost = 1, pulse, ring }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out) * ghost;
  if (o <= 0) return null;
  const pad = s * 0.2;
  const cell = (s - 2 * pad) / 2;
  const bw = Math.max(3, s * 0.05);
  const sc = Math.min(1.08, pop(f, a)) * (1 + (pulse !== undefined ? 0.07 * Math.max(0, Math.sin((f - pulse) * 0.4)) * (f >= pulse ? 1 : 0) : 0));
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: o, transform: `scale(${sc})` }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', background: v === '?' ? 'rgba(255,255,255,0.5)' : '#fff', border: `${bw}px ${v === '?' ? 'dashed' : 'solid'} ${border}`, borderRadius: s * 0.2, boxShadow: v === '?' ? 'none' : ring ? `0 0 0 ${bw + 3}px ${ring}, 0 4px 10px rgba(30,40,80,0.15)` : '0 4px 10px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.6, fontWeight: 900, color: GREY }}>
        {v === '?' ? '?' : PIPS[v].map((k) => (
          <div key={k} style={{ position: 'absolute', width: s * 0.17, height: s * 0.17, borderRadius: '50%', background: C.ink, left: pad + (k % 3) * cell - s * 0.085 - bw, top: pad + Math.floor(k / 3) * cell - s * 0.085 - bw }} />
        ))}
      </div>
    </div>
  );
};

// ---------- the question card ----------
const CHOICES = ['\\dfrac{17}{4}', '\\dfrac{9}{2}', '\\dfrac{37}{8}', '\\dfrac{14}{3}', '\\dfrac{19}{4}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number | undefined }> = ({ x, y, start, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const o = vis(f, start(i));
        const p = pulse?.(i);
        const sc = p !== undefined && f >= p ? 1 + 0.08 * Math.max(0, Math.sin((f - p) * 0.35)) * (1 - ease(f, p + 18, 6)) : 1;
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - ease(f, start(i), 10)) * 18}px) scale(${sc})`, background: C.card, borderRadius: 18, padding: '8px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

/** Text with a highlight sweep that lights at `a`. */
const Hl: React.FC<{ a: number; children: React.ReactNode }> = ({ a, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 10);
  return <span style={{ background: `rgba(123,97,255,${0.22 * p})`, borderRadius: 8, padding: '0 6px', color: p > 0.5 ? VIO_T : 'inherit' }}>{children}</span>;
};

// ---------- the stage strip ----------
const CHIPX = [460, 960, 1460];
const Strip: React.FC<{ y?: number; labels?: string[]; draw?: number; out?: number; lit: [number, number, number]; vals: ({ tex: string; at: number } | null)[]; flyFrom?: number; flat?: boolean }> = ({ y = 165, labels = ['roll 1', 'roll 2', 'roll 3'], draw = NOW, out, lit, vals, flyFrom = 400, flat }) => {
  const f = useCurrentFrame();
  const o = ease(f, draw, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const latest = Math.max(...lit.filter((l) => f >= l));
  return (
    <>
      {[0, 1].map((k) => (
        <svg key={k} style={{ position: 'absolute', left: 0, top: 0, opacity: o * 0.6 }} width={1920} height={1080}>
          <path d={`M${k === 0 ? 800 : 1300} ${y} H${k === 0 ? 622 : 1122} M${k === 0 ? 645 : 1145} ${y - 18} L${k === 0 ? 620 : 1120} ${y} L${k === 0 ? 645 : 1145} ${y + 18}`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      {CHIPX.map((cx, i) => {
        const reached = f >= lit[i];
        const cur = reached && lit[i] === latest;
        return (
          <div key={i} style={{ position: 'absolute', left: cx - 120, top: y - 34, width: 240, height: 68, boxSizing: 'border-box', opacity: o * (reached ? 1 : 0.4), background: cur ? VIO : C.card, color: cur ? '#fff' : C.ink, border: `5px solid ${reached ? VIO : GREY}`, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, boxShadow: cur ? '0 6px 18px rgba(123,97,255,0.35)' : 'none' }}>
            {labels[i]}
          </div>
        );
      })}
      {vals.map((v, i) => {
        if (!v) return null;
        const p = ease(f, v.at, 18);
        if (p <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: CHIPX[i], top: y + 40 + (1 - p) * flyFrom, opacity: Math.min(1, p * 3), transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
            <Tex tex={flat ? v.tex.replace(/\\dfrac\{?(\d+)\}?\{?(\d+)\}?/, '$1/$2') : v.tex} size={48} color={GREEN_T} />
          </div>
        );
      })}
    </>
  );
};

// ---------- boxes ----------
type BS = { at: number; kind: 'keep' | 'roll' | 'tie'; num?: number; tex?: string; tag?: string; warn?: boolean };
const Boxes: React.FC<{ n: number; x0: number; step?: number; cy?: number; bw?: number; bh?: number; boxAt: number; diceAt?: number; dieS?: number; states: BS[][]; out?: number }> = ({ n, x0, step = 250, cy = 400, bw = 210, bh = 190, boxAt, diceAt, dieS = 70, states, out }) => {
  const f = useCurrentFrame();
  const o0 = vis(f, boxAt, out);
  if (o0 <= 0) return null;
  return (
    <>
      {range(n).map((i) => {
        const cx = x0 + step * i;
        const list = states[i] ?? [];
        let st: BS | undefined;
        list.forEach((s) => { if (f >= s.at) st = s; });
        const col = st ? (st.kind === 'keep' ? GREEN : st.kind === 'roll' ? VIO : GREY) : GREY;
        const txt = st ? (st.kind === 'keep' ? GREEN_T : st.kind === 'roll' ? VIO_T : C.ink) : C.ink;
        const bg = st ? (st.kind === 'keep' ? 'rgba(33,196,93,0.16)' : st.kind === 'roll' ? 'rgba(123,97,255,0.14)' : `linear-gradient(90deg, rgba(33,196,93,0.2) 50%, rgba(123,97,255,0.16) 50%)`) : 'transparent';
        const sc = st ? Math.min(1.06, pop(f, st.at)) : 1;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, boxSizing: 'border-box', opacity: o0, borderRadius: 24, border: st ? `6px solid ${st.kind === 'tie' ? VIO : col}` : `4px dashed ${GREY}`, background: bg, outline: st?.warn ? `6px solid ${RED}` : undefined, outlineOffset: 5, transform: `scale(${st ? 0.97 + 0.03 * Math.min(1, sc) : 1})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
              {st && (st.num !== undefined ? <div style={{ fontSize: 92, fontWeight: 900, color: txt, lineHeight: 1, opacity: Math.min(1, sc) }}>{st.num}</div> : <div style={{ opacity: Math.min(1, sc) }}><Tex tex={st.tex ?? ''} size={60} color={txt} /></div>)}
              {st?.tag && <div style={{ fontSize: 30, fontWeight: 900, color: st.warn ? RED_T : txt, whiteSpace: 'nowrap', position: 'absolute', top: '100%', marginTop: st.warn ? 16 : 6 }}>{st.tag}</div>}
            </div>
            {diceAt !== undefined && <Die x={cx} y={cy - bh / 2 - 55} s={dieS} v={(i + 1) as number} a={diceAt + i * 2} out={out} />}
          </div>
        );
      })}
    </>
  );
};

/** The number line 1..6 with a purple mark. */
const NumLine: React.FC<{ markAt: number; mark: number; label: string; keepAt: number; rollAt: number; out?: number; y?: number }> = ({ markAt, mark, label, keepAt, rollAt, out, y = 620 }) => {
  const f = useCurrentFrame();
  const o = vis(f, markAt - 12, out);
  if (o <= 0) return null;
  const mx = 460 + 200 * (mark - 1);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <line x1={400} y1={y} x2={1520} y2={y} stroke="#d4d8e4" strokeWidth={8} strokeLinecap="round" />
        <line x1={mx} y1={y - 70} x2={mx} y2={y + 70} stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={ease(f, markAt, 10)} />
      </svg>
      {range(6).map((i) => {
        const k = i + 1;
        const keep = k > mark;
        const lit = f >= (keep ? keepAt : rollAt);
        const col = lit ? (keep ? GREEN : VIO) : GREY;
        return (
          <div key={k} style={{ position: 'absolute', left: 460 + 200 * i - 38, top: y - 38, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', background: lit ? col : C.card, border: `5px solid ${col}`, color: lit ? '#fff' : C.ink, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>
            {k}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: mx, top: y - 125, transform: 'translateX(-50%)', opacity: o * ease(f, markAt, 10), whiteSpace: 'nowrap' }}>
        <Tex tex={label} size={58} color={VIO_T} />
      </div>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 230, width: 1400, height: 520, borderRadius: 48, background: 'rgba(12,194,129,0.13)', border: '6px solid rgba(12,194,129,0.35)' }} />
      <Die x={560} y={470} s={250} v={4} border={VIO} pulse={L(1, 0.35)} ring="rgba(123,97,255,0.25)" />
      <Die x={960} y={470} s={200} v="?" />
      <Die x={1300} y={470} s={200} v="?" />
      <Tag x={960} y={110} a={L(0, 0.55)} color={VIO} size={46}>keep just one</Tag>
      <Btn x={440} y={690} a={L(1, 0.35)} label="Stop" w={180} />
      <Btn x={680} y={690} a={L(1, 0.35)} label="Roll again" w={250} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const A = NOW;
  return (
    <>
      <Tx x={160} y={150} a={A} w={1600} size={50}>Kim rolls a fair six-sided die <Hl a={L(0, 0.55)}>up to three times</Hl>.</Tx>
      <Tx x={160} y={230} a={A} w={1640} size={50}>After the first or second roll she <Hl a={L(1, 0.5)}>may stop and keep</Hl> that number;</Tx>
      <Tx x={160} y={310} a={A} w={1640} size={50}>otherwise she <Hl a={L(2, 0.4)}>keeps her last roll</Hl>.</Tx>
      <Tx x={160} y={390} a={A} w={1640} size={50}>She plays to make her <Hl a={L(3, 0.4)}>expected score as large as possible</Hl>.</Tx>
      <Tx x={160} y={470} a={A} w={1600} size={50} weight={900} color={VIO_T}>What is her expected score?</Tx>
      <ChoiceRow x={330} y={600} start={() => A} pulse={(i) => (i < 3 ? L(4, 0.5 + i * 0.22) : L(5, 0.15 + (i - 3) * 0.4))} />
      {range(3).map((i) => <Die key={i} x={820 + i * 140} y={795} s={70} v="?" a={A} />)}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const fade = ease(f, L(1, 0.5), 14);
  return (
    <>
      <Tx x={960} y={110} a={L(0, 0.1)} w={1700} align="center" size={56} weight={900} color={VIO_T}>expected score = average over many games</Tx>
      {[6, 2, 5, 4].map((v, i) => (
        <Chip key={i} x={700 + i * 170} y={300} w={120} h={90} a={L(0, 0.45 + i * 0.12)} color={GREY}>{v}</Chip>
      ))}
      <Tx x={1400} y={270} a={L(0, 0.9)} w={300} size={60} weight={900} color={C.muted}>...</Tx>
      <Die x={640} y={540} s={190} v={4} border={VIO} a={NOW} ghost={1 - 0.75 * fade} />
      <Tag x={640} y={655} a={L(1, 0.55)} color={RED} size={40}>gone</Tag>
      <Die x={1020} y={540} s={190} v="?" a={L(1, 0.5)} />
      <Btn x={640} y={780} a={L(2, 0.35)} label="keep this number" w={470} />
      <Btn x={1160} y={780} a={L(2, 0.5)} label="roll on" w={260} />
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Tx x={140} y={135} a={6} w={1200} size={52}>A fair die, up to three rolls.</Tx>
    <Tx x={140} y={210} a={14} w={1200} size={52}>After roll 1 or 2: stop and keep, or roll on.</Tx>
    <Tx x={140} y={285} a={22} w={1200} size={52}>Roll 3 must be kept.</Tx>
    <Tx x={140} y={370} a={30} w={1200} size={58} weight={900} color={VIO_T}>Best expected score?</Tx>
    <Die x={230} y={560} s={150} v={4} border={VIO} a={14} />
    <Btn x={480} y={560} a={20} label="Stop" w={170} h={70} size={40} />
    <Btn x={720} y={560} a={20} label="Roll again" w={240} h={70} size={40} />
    <ChoiceRow x={120} y={690} start={() => 24} />
    <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const Rx = 480; // x of the working rows

const SolLast: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Strip flat draw={L(0, 0.05)} lit={[NOW + 1e9, NOW + 1e9, L(0, 0.35)]} vals={[null, null, { tex: '\\dfrac72', at: L(2, 0.8) }]} />
      <Boxes n={6} x0={335} boxAt={L(1, 0.05)} diceAt={L(1, 0.05)} states={range(6).map((i) => [{ at: L(1, 0.25 + i * 0.09), kind: 'keep', num: i + 1, tag: 'keep' }])} />
      <Fx x={Rx} y={580} a={L(1, 0.7)} tex="1+2+3+4+5+6=21" size={56} />
      <Fx x={Rx} y={680} a={L(2, 0.1)} tex="\dfrac{21}{6}=\dfrac72=3\tfrac12" size={56} />
    </>
  );
};

const SolSecond: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const keepBox = (i: number, a: number): BS => ({ at: a, kind: 'keep', num: i + 1, tag: 'keep' });
  const rollBox = (a: number): BS => ({ at: a, kind: 'roll', tex: '\\dfrac72', tag: 'roll on' });
  return (
    <>
      <Strip flat lit={[NOW + 1e9, L(0, 0.1), NOW]} vals={[null, { tex: '\\dfrac{17}{4}', at: L(6, 0.75) }, { tex: '\\dfrac72', at: NOW }]} />
      <Boxes n={6} x0={335} boxAt={NOW} diceAt={NOW}
        states={[0, 1, 2, 3, 4, 5].map((i) => (i >= 3 ? [keepBox(i, L(2, 0.3 + (i - 3) * 0.15))] : [rollBox(L(3, 0.2 + i * 0.15))]))} />
      {/* L0: a scale, keep vs 3 1/2 */}
      <Chip x={720} y={650} w={330} h={90} a={L(0, 0.55)} out={L(1, 0.08)} color={GREEN}>keep this roll</Chip>
      <Tx x={960} y={625} a={L(0, 0.55)} out={L(1, 0.08)} w={140} size={46} align="center" color={C.muted}>vs</Tx>
      <Chip x={1200} y={650} w={330} h={90} a={L(0, 0.75)} out={L(1, 0.08)} color={VIO}>roll on: <Tex tex="3\tfrac12" size={50} color={VIO_T} /></Chip>
      <NumLine mark={3.5} label="3\tfrac12" markAt={L(1, 0.15)} keepAt={L(1, 0.45)} rollAt={L(1, 0.7)} out={L(2, 0.1)} />
      <Fx x={Rx} y={570} a={L(4, 0.15)} out={L(5, 0.1)} tex="4+5+6=15" />
      <Fx x={Rx} y={690} a={L(4, 0.55)} out={L(5, 0.1)} tex="3\times\dfrac72=\dfrac{21}{2}" />
      <Fx x={Rx} y={580} a={L(5, 0.12)} out={L(6, 0.15)} tex="\dfrac{30}{2}+\dfrac{21}{2}=\dfrac{51}{2}" />
      <Fx x={1180} y={580} a={L(5, 0.55)} out={L(6, 0.2)} tex="\dfrac{51}{2}\div6=\dfrac{51}{12}" />
      <Fx x={Rx} y={640} a={L(6, 0.3)} tex="\dfrac{51}{12}=\dfrac{17}{4}=4\tfrac14" color={GREEN_T} />
    </>
  );
};

const SolFirst: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  const stackOut = L(3, 0.05);
  return (
    <>
      <Strip flat lit={[L(0, 0.1), NOW, NOW]} vals={[{ tex: '\\dfrac{14}{3}', at: L(6, 0.62) }, { tex: '\\dfrac{17}{4}', at: NOW }, { tex: '\\dfrac72', at: NOW }]} />
      <Die x={170} y={450} s={130} v={4} border={VIO} a={L(0, 0.15)} out={stackOut} ring="rgba(123,97,255,0.25)" />
      <Btn x={170} y={570} a={L(0, 0.4)} out={stackOut} label="Stop" w={190} h={70} size={40} />
      <Btn x={190} y={660} a={L(0, 0.4)} out={stackOut} label="Roll again" w={250} h={70} size={40} litAt={L(2, 0.3)} />
      <Chip x={800} y={430} w={520} h={110} a={L(1, 0.3)} out={L(2, 0.05)} color={GREEN}>1 roll left: <Tex tex="3\tfrac12" size={60} color={GREEN_T} /></Chip>
      <Tag x={800} y={512} a={L(1, 0.45)} out={L(2, 0.05)} color={GREEN} size={32}>a 4 beats it</Tag>
      <Chip x={1380} y={430} w={560} h={110} a={L(1, 0.7)} out={L(2, 0.05)} color={VIO}>2 rolls left: <Tex tex="4\tfrac14" size={60} color={VIO_T} /></Chip>
      <Tag x={1380} y={512} a={L(1, 0.85)} out={L(2, 0.05)} color={VIO} size={32}>beats a 4</Tag>
      <NumLine mark={4.25} label="4\tfrac14" markAt={L(2, 0.4)} keepAt={L(2, 0.75)} rollAt={L(2, 0.55)} out={L(3, 0.05)} />
      <Fx x={760} y={730} a={L(2, 0.25)} out={L(3, 0.05)} tex="4<4\tfrac14" size={64} color={VIO_T} />
      <Boxes n={6} x0={335} boxAt={L(3, 0.05)} diceAt={L(3, 0.05)}
        states={[0, 1, 2, 3, 4, 5].map((i) => (i >= 4 ? [{ at: L(3, 0.3 + (i - 4) * 0.2), kind: 'keep', num: i + 1, tag: 'keep' } as BS] : [{ at: L(4, 0.15 + i * 0.12), kind: 'roll', tex: '\\dfrac{17}{4}', tag: 'roll on' } as BS]))} />
      <Fx x={Rx} y={580} a={L(3, 0.7)} out={L(5, 0.1)} tex="5+6=11" size={56} />
      <Fx x={Rx} y={680} a={L(4, 0.6)} out={L(5, 0.1)} tex="4\times\dfrac{17}{4}=17" size={56} />
      <Fx x={Rx} y={570} a={L(5, 0.15)} tex="11+17=28" size={56} />
      <Fx x={Rx} y={690} a={L(5, 0.6)} out={L(6, 0.6)} tex="\dfrac{28}{6}" size={60} />
      <Fx x={Rx} y={690} a={L(6, 0.6)} tex="\dfrac{28}{6}=\dfrac{14}{3}" size={60} color={GREEN_T} />
      <Tag x={1100} y={600} a={L(6, 0.12)} out={L(6, 0.8)} color={VIO} fill={false} size={34}>divide top and bottom by 2</Tag>
      <Answer x={1720} y={660} value="D" start={L(6, 0.9)} chime={CHIME} />
    </>
  );
};

// ---------- Solution 2 ----------
const RY = [230, 430, 630];
const CELLX = (i: number) => 290 + 170 * i;
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const PX = 1290;
  // row r, cell i (0..5): [dieValue = i+1], state colour by frame
  const cellCol = (r: number, i: number) => {
    const k = i + 1;
    if (r === 0) return f >= L(3, 0.1) ? (k >= 5 ? GREEN : VIO) : f >= L(1, 0.5) ? (k >= 5 ? GREEN : GREY) : GREY;
    if (r === 1) return f >= L(5, 0.1) ? (k >= 4 ? GREEN : VIO) : f >= L(4, 0.1) ? (k >= 4 ? GREEN : GREY) : GREY;
    return GREEN;
  };
  const rows: { a: number; n: number }[] = [{ a: L(0, 0.3), n: 6 }, { a: L(3, 0.45), n: 4 }, { a: L(5, 0.45), n: 2 }];
  return (
    <>
      <Tx x={PX} y={118} a={L(0, 0.1)} w={560} size={60} weight={900} color={VIO_T}>36 games</Tx>
      <Tx x={PX} y={198} a={L(0, 0.55)} out={L(1, 0.05)} w={580} size={34} weight={800} color={C.muted}>fair share = what happens on average</Tx>
      {range(3).map((r) => (
        <div key={r}>
          <Tx x={50} y={RY[r] - 22} a={rows[r].a} w={180} size={38} color={C.muted}>{`roll ${r + 1}`}</Tx>
          {range(6).map((i) => (
            <div key={i} style={{ position: 'absolute', left: CELLX(i) - 75, top: RY[r] - 65, width: 150, height: 130, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${cellCol(r, i)}`, background: cellCol(r, i) === GREEN ? 'rgba(33,196,93,0.14)' : cellCol(r, i) === VIO ? 'rgba(123,97,255,0.12)' : C.card, opacity: vis(f, rows[r].a + i * 2) }}>
              <Die x={75} y={46} s={62} v={i + 1} a={NOW} border={cellCol(r, i)} />
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 4, textAlign: 'center', fontSize: 28, fontWeight: 800, color: C.muted, opacity: vis(f, [L(1, 0.15), L(3, 0.6), L(5, 0.6)][r]) }}>{`${[6, 4, 2][r]} games`}</div>
            </div>
          ))}
        </div>
      ))}
      <Tx x={70} y={317} a={L(3, 0.6)} w={900} size={40} weight={900} color={VIO_T}>36 − 12 = 24 games roll on</Tx>
      <Tx x={70} y={517} a={L(5, 0.6)} w={900} size={40} weight={900} color={VIO_T}>24 − 12 = 12 games roll on</Tx>
      <Fx x={PX} y={225} a={L(2, 0.15)} tex="6\times5=30" size={52} />
      <Fx x={PX} y={295} a={L(2, 0.45)} tex="6\times6=36" size={52} />
      <Tx x={PX} y={355} a={L(2, 0.8)} w={560} size={44} weight={900} color={GREEN_T}>66 points</Tx>
      <Fx x={PX} y={425} a={L(4, 0.6)} tex="4\times(4+5+6)=60" size={52} />
      <Fx x={PX} y={495} a={L(5, 0.7)} tex="2\times21=42" size={52} />
      <Fx x={PX} y={565} a={L(6, 0.3)} tex="66+60+42=168" size={56} color={VIO_T} />
      <Fx x={PX} y={645} a={L(7, 0.25)} tex="\dfrac{168}{36}=\dfrac{14}{3}" size={56} color={GREEN_T} />
      <Tag x={1480} y={795} a={L(7, 0.1)} out={L(8, 0.05)} color={VIO} fill={false} size={34}>divide both by 12</Tag>
      <div style={{ position: 'absolute', left: 1660, top: 660, opacity: vis(f, L(7, 0.85)) }}>
        <svg width={80} height={80} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GREEN} /><path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Chime at={L(7, 0.9)} />
      <Tag x={700} y={745} a={L(8, 0.05)} out={L(8, 0.55)} color={GREEN} size={42}>No fractions until the end</Tag>
      <Tag x={700} y={745} a={L(8, 0.6)} color={VIO} size={42}>backwards first → which rolls to keep</Tag>
    </>
  );
};

// ---------- traps ----------
const TRAPS = [{ k: 'C', v: '37/8' }, { k: 'A', v: '17/4' }, { k: 'B', v: '9/2' }, { k: 'E', v: '19/4' }];
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const starts = [L(0, 0), L(3, 0), L(4, 0), L(5, 0)];
  const ends = [L(3, 0), L(4, 0), L(5, 0), L(7, 0)];
  const RX = 640;
  return (
    <>
      {TRAPS.map((t, k) => {
        const cur = f >= starts[k] && f < ends[k];
        return (
          <div key={k} style={{ position: 'absolute', left: 50, top: 120 + k * 130, width: 280, height: 100, boxSizing: 'border-box', opacity: vis(f, starts[k] + 2) * (cur ? 1 : 0.55), background: cur ? RED : C.card, color: cur ? '#fff' : RED_T, border: `5px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>
            {`${t.k}:  ${t.v}`}
          </div>
        );
      })}
      {/* C */}
      <Boxes n={6} x0={720} step={200} cy={325} bw={180} bh={190} dieS={60} boxAt={L(0, 0.05)} diceAt={L(0, 0.05)} out={L(3, 0)}
        states={[0, 1, 2, 3, 4, 5].map((i) => (i >= 3 ? [{ at: L(0, 0.35 + (i - 3) * 0.12), kind: 'keep', num: i + 1, tag: i === 3 ? 'keep a 4?' : 'keep', warn: i === 3 } as BS] : [{ at: L(0, 0.25), kind: 'roll', tex: '\\dfrac{17}{4}', tag: 'roll on' } as BS]))} />
      <Fx x={RX} y={470} a={L(1, 0.2)} out={L(2, 0.05)} tex="4+5+6=15" size={52} />
      <Fx x={RX} y={560} a={L(1, 0.5)} out={L(2, 0.05)} tex="3\times\dfrac{17}{4}=\dfrac{51}{4}" size={52} />
      <Fx x={RX} y={690} a={L(1, 0.8)} out={L(2, 0.05)} tex="\dfrac{60}{4}+\dfrac{51}{4}=\dfrac{111}{4}" size={52} />
      <Fx x={RX} y={490} a={L(2, 0.15)} out={L(3, 0)} tex="\dfrac{111}{24}=\dfrac{37}{8}" size={56} />
      <Fx x={RX} y={665} a={L(2, 0.6)} out={L(3, 0)} tex="\dfrac{112}{24}-\dfrac{111}{24}=\dfrac1{24}" size={56} />
      <Tag x={1580} y={720} a={L(2, 0.8)} out={L(3, 0)} color={RED} size={40}>too low</Tag>
      {/* A */}
      <Strip y={330} draw={L(3, 0.1)} out={ends[1]} lit={[NOW + 1e9, L(3, 0.5), L(3, 0.35)]} vals={[null, { tex: '\\dfrac{17}{4}', at: L(3, 0.55) }, { tex: '\\dfrac72', at: L(3, 0.45) }]} flyFrom={0} />
      <TrapMask a={starts[1]} b={ends[1]} />
      <Tag x={960} y={520} a={L(3, 0.7)} out={ends[1]} color={RED} size={36}>only 2 rolls counted</Tag>
      {/* B */}
      <Fx x={RX + 120} y={330} a={L(4, 0.15)} out={ends[2]} tex="\textcolor{#ef4343}{\cancel{4\tfrac14}}\to4" size={72} />
      <Fx x={RX + 120} y={470} a={L(4, 0.6)} out={ends[2]} tex="\dfrac{11+4\times4}{6}=\dfrac{27}{6}=\dfrac92" size={58} />
      {/* E */}
      <Fx x={RX + 120} y={330} a={L(5, 0.2)} tex="36\times\dfrac{19}{4}=171" size={64} />
      <Fx x={RX + 120} y={510} a={L(6, 0.25)} tex="171>168" size={72} color={RED_T} />
      <Tag x={RX + 560} y={650} a={L(6, 0.6)} color={RED} size={38}>above the best plan: impossible</Tag>
    </>
  );
};
// Strip chips sit at fixed x; for trap A only the "roll 1" chip is shown as missing (red dashed over it).
const TrapMask: React.FC<{ a: number; b: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const o = vis(f, a + 8, b);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: CHIPX[0] - 120, top: 330 - 34, width: 240, height: 68, boxSizing: 'border-box', opacity: o, border: `5px dashed ${RED}`, borderRadius: 999, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: RED_T }}>roll 1 ?</div>;
};

// ---------- variant ----------
const Spinner: React.FC<{ x: number; y: number; r: number; a: number; out?: number }> = ({ x, y, r, a, out }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, out);
  if (o <= 0) return null;
  const cols = ['#cfeee0', '#e0dafe', '#fde7c4', '#d6e8fb'];
  const pt = (ang: number) => `${r + r * Math.sin(ang)},${r - r * Math.cos(ang)}`;
  return (
    <svg style={{ position: 'absolute', left: x - r, top: y - r - 24, opacity: o }} width={2 * r} height={2 * r + 24} viewBox={`0 -24 ${2 * r} ${2 * r + 24}`}>
      {range(4).map((i) => (
        <path key={i} d={`M${r} ${r} L${pt((i * Math.PI) / 2)} A${r} ${r} 0 0 1 ${pt(((i + 1) * Math.PI) / 2)} Z`} fill={cols[i]} stroke="#fff" strokeWidth={6} />
      ))}
      {range(4).map((i) => {
        const ang = ((i + 0.5) * Math.PI) / 2;
        return <text key={i} x={r + r * 0.55 * Math.sin(ang)} y={r - r * 0.55 * Math.cos(ang)} fontSize={r * 0.42} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">{i + 1}</text>;
      })}
      <circle cx={r} cy={r} r={r * 0.09} fill={C.ink} />
      <polygon points={`${r - 16},-22 ${r + 16},-22 ${r},8`} fill={VIO} />
    </svg>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <Spinner x={480} y={430} r={220} a={NOW} />
      {range(3).map((i) => <Die key={i} x={940 + i * 320} y={400} s={200} v="?" a={L(0, 0.55 + i * 0.1)} />)}
      <Tx x={1260} y={230} a={L(0, 0.5)} w={800} align="center" size={40} color={C.muted}>spin 1, spin 2, spin 3</Tx>
      <Tag x={940} y={530} a={L(1, 0.35)} color={GREEN} size={30}>stop and keep</Tag>
      <Tag x={1260} y={530} a={L(1, 0.45)} color={GREEN} size={30}>stop and keep</Tag>
      <Tag x={1580} y={530} a={L(1, 0.75)} color={VIO} size={30}>3rd spin: must keep</Tag>
      <Tx x={960} y={700} a={L(2, 0.2)} w={1600} align="center" size={62} weight={900} color={VIO_T}>largest expected score?</Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Tx x={140} y={135} a={6} w={1100} size={52}>Spinner: 1, 2, 3, 4, all equally likely.</Tx>
    <Tx x={140} y={205} a={14} w={1100} size={52}>Up to three spins.</Tx>
    <Tx x={140} y={275} a={22} w={1100} size={52}>Stop after any spin and keep it.</Tx>
    <Tx x={140} y={345} a={30} w={1100} size={52}>Spin 3 must be kept.</Tx>
    <Tx x={140} y={420} a={38} w={1100} size={58} weight={900} color={VIO_T}>Largest expected score?</Tx>
    <Spinner x={320} y={700} r={130} a={20} />
    <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const keep = (i: number, a: number): BS => ({ at: a, kind: 'keep', num: i + 1, tag: 'keep' });
  const roll = (a: number, tex: string): BS => ({ at: a, kind: 'roll', tex, tag: 'spin on' });
  const states: BS[][] = [
    [keep(0, L(0, 0.35)), roll(L(1, 0.3), '2\\tfrac12'), roll(L(3, 0.15), '3')],
    [keep(1, L(0, 0.45)), roll(L(1, 0.4), '2\\tfrac12'), roll(L(3, 0.2), '3')],
    [keep(2, L(0, 0.55)), keep(2, L(1, 0.5)), { at: L(3, 0.45), kind: 'tie', num: 3, tag: 'tie: 3 = 3' }],
    [keep(3, L(0, 0.65)), keep(3, L(1, 0.6)), keep(3, L(3, 0.1))],
  ];
  return (
    <>
      <Strip flat labels={['spin 1', 'spin 2', 'spin 3']} lit={[L(3, 0.0), L(1, 0.0), L(0, 0.05)]} draw={L(0, 0.0)} flyFrom={380}
        vals={[{ tex: '\\dfrac{13}{4}', at: L(5, 0.62) }, { tex: '3', at: L(2, 0.85) }, { tex: '2\\tfrac12', at: L(0, 0.75) }]} />
      <Boxes n={4} x0={585} boxAt={NOW} states={states} />
      {range(4).map((i) => <Chip key={i} x={585 + 250 * i} y={250} w={80} h={64} a={NOW} color={GREY}>{i + 1}</Chip>)}
      <Fx x={Rx} y={580} a={L(0, 0.2)} out={L(1, 0.05)} tex="1+2+3+4=10" size={56} />
      <Fx x={Rx} y={690} a={L(0, 0.6)} out={L(1, 0.05)} tex="\dfrac{10}{4}=2\tfrac12" size={56} />
      <Fx x={Rx} y={570} a={L(2, 0.1)} out={L(3, 0.05)} tex="2\tfrac12+2\tfrac12=5" size={52} />
      <Fx x={Rx} y={660} a={L(2, 0.45)} out={L(3, 0.05)} tex="3+4+5=12" size={52} />
      <Fx x={Rx} y={750} a={L(2, 0.75)} out={L(3, 0.05)} tex="12\div4=3" size={52} />
      <Fx x={Rx} y={600} a={L(4, 0.35)} tex="3+3+3+4=13" size={56} />
      <Fx x={Rx} y={720} a={L(5, 0.55)} tex="\dfrac{13}{4}" size={72} color={GREEN_T} />
      <div style={{ position: 'absolute', left: 800, top: 724, opacity: vis(f, L(5, 0.8)) }}>
        <svg width={80} height={80} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GREEN} /><path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Chime at={L(5, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const notes = ['keep 5, 6', 'keep 4, 5, 6', 'keep all']; // by chip: roll 1, roll 2, roll 3
  return (
    <>
      <Strip y={300} draw={L(0, 0.02)} lit={[L(0, 0.55), L(0, 0.35), L(0, 0.1)]} flyFrom={120}
        vals={[{ tex: '\\dfrac{14}{3}', at: L(0, 0.7) }, { tex: '\\dfrac{17}{4}', at: L(0, 0.45) }, { tex: '\\dfrac72', at: L(0, 0.2) }]} />
      {[2, 1, 0].map((k, j) => ( // roll 3 first
        <div key={k} style={{ position: 'absolute', left: CHIPX[k] - 190, top: 520, width: 380, opacity: vis(f, L(1, 0.15 + j * 0.2)), transform: `translateY(${(1 - ease(f, L(1, 0.15 + j * 0.2), 12)) * 20}px)`, background: C.card, border: `5px solid ${GREEN}`, borderRadius: 24, padding: '14px 10px', textAlign: 'center', fontSize: 50, fontWeight: 900, color: GREEN_T, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
          ✓ {notes[k]}
        </div>
      ))}
      <SignOff start={at(s, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-last': SolLast,
  'sol1-second': SolSecond,
  'sol1-first': SolFirst,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): one big die showing 4 in front of two faded "?" dice. No answer, no verdict.
const BigDie: React.FC<{ x: number; y: number; s: number; v: number | '?'; rot: number; o?: number }> = ({ x, y, s, v, rot, o = 1 }) => (
  <g transform={`rotate(${rot} ${x + s / 2} ${y + s / 2})`} opacity={o}>
    <rect x={x} y={y} width={s} height={s} rx={s * 0.2} fill="#fff" stroke={v === '?' ? GREY : VIO} strokeWidth={s * 0.04} />
    {v === '?' ? (
      <text x={x + s / 2} y={y + s / 2 + 6} fontSize={s * 0.6} fontWeight={900} fill={GREY} textAnchor="middle" dominantBaseline="central" fontFamily="Nunito">?</text>
    ) : (
      PIPS[v].map((k) => <circle key={k} cx={x + s * 0.28 + (k % 3) * s * 0.22} cy={y + s * 0.28 + Math.floor(k / 3) * s * 0.22} r={s * 0.085} fill={C.ink} />)
    )}
  </g>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Happy', <span key="h">with <span style={{ color: C.red }}>4?</span></span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <BigDie x={420} y={40} s={190} v="?" rot={14} o={0.55} />
      <BigDie x={380} y={400} s={170} v="?" rot={-10} o={0.55} />
      <BigDie x={60} y={150} s={330} v={4} rot={8} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
