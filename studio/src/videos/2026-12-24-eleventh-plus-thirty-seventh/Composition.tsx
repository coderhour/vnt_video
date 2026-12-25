import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eleventh-plus-thirty-seventh';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = '#f59f0a';
const AMB_SOFT = 'rgba(245, 159, 10, 0.28)';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

/** Frame (scene-relative) a fraction t into line i. */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
/** End of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;
/** n frames spread evenly from a to b. */
const lin = (a: number, b: number, n: number) => (i: number) => Math.round(a + ((b - a) * i) / Math.max(1, n - 1));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end = INF, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Vertical meeting line. */
const VLine: React.FC<{ x: number; y: number; h: number; start: number; color?: string }> = ({ x, y, h, start, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 3, top: y, width: 6, height: h * ease(f, start, 14), borderRadius: 3, background: color }} />;
};

const Brk: React.FC<{ x: number; y: number; w: number; start: number; label?: string; color?: string }> = ({ x, y, w, start, label, color = MET }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <>
      <svg width={w} height={24} style={{ position: 'absolute', left: x, top: y, opacity: p, overflow: 'visible' }}>
        <path d={`M2 2 V18 H${w - 2} V2`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      {label && <div style={{ position: 'absolute', left: x, top: y + 28, width: w, textAlign: 'center', fontSize: 48, fontWeight: 800, color, opacity: p, whiteSpace: 'nowrap' }}>{label}</div>}
    </>
  );
};

// ---------- digit tiles ----------
const TS = 72, G = 6, PITCH = TS + G;
type Tone = 'n' | 'g' | 'v' | 'ok' | 'red';
const TONE: Record<Tone, [string, string]> = { n: [NEU, '#cfd4e2'], g: ['rgba(12,194,129,0.16)', GRN], v: ['rgba(123,97,255,0.16)', VIO], ok: [OK, OK], red: ['rgba(239,67,67,0.14)', RED] };
type TI = { t: string; at: number; tone?: Tone; dash?: boolean; amber?: number; red?: number; redEnd?: number };
const tiles = (s: string, from: (i: number) => number, tone: Tone = 'n'): TI[] => s.split(' ').map((t, i) => ({ t, at: from(i), tone }));

const TileRow: React.FC<{ x: number; y: number; items: TI[]; step?: number }> = ({ x, y, items, step = PITCH }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const p = ease(f, it.at, 8);
        const amber = it.amber !== undefined && f >= it.amber;
        const red = it.red !== undefined && f >= it.red && f < (it.redEnd ?? INF);
        const tone = red ? 'red' : it.tone ?? 'n';
        const [bg, bd] = TONE[tone];
        const white = tone === 'ok';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * step, top: y, width: TS, height: TS, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: white ? '#fff' : C.ink, opacity: p,
            transform: `scale(${(0.85 + 0.15 * p) * (amber ? Math.max(1, Math.min(1.12, pop(f, it.amber ?? 0))) : 1)})`,
            background: amber && !white ? AMB_SOFT : it.dash && !red ? '#fff' : bg,
            border: `${amber || red ? 6 : 4}px ${it.dash && !amber && !red ? 'dashed' : 'solid'} ${amber ? AMB : it.dash && !red ? '#b9bfd0' : bd}`,
            boxShadow: amber ? '0 0 16px rgba(245,159,10,0.65)' : 'none' }}>
            {it.t}
          </div>
        );
      })}
    </>
  );
};

/** Plain digit in a column cell. */
const Cell: React.FC<{ x: number; y: number; t: string; start: number; end?: number; color?: string; size?: number; box?: string; w?: number }> = ({ x, y, t, start, end = INF, color = C.ink, size = 76, box, w = 100 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.25, boxSizing: 'border-box', borderRadius: 16, textAlign: 'center', lineHeight: `${size * 1.25 - (box ? 12 : 0)}px`, fontSize: size, fontWeight: 900, color,
      border: box ? `6px solid ${box}` : 'none', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px) scale(${box ? Math.min(1.08, pop(f, start)) : 1})` }}>{t}</div>
  );
};

// ---------- question parts ----------
const FR = T`\dfrac{1}{11} + \dfrac{1}{37}`;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      What is the {m >= INF ? <Tex tex="50" size={sz} /> : <Mark on={m}><Tex tex="50" size={sz} />th digit</Mark>}{m >= INF && 'th digit'} after the decimal point in <Tex tex={FR} size={sz} />?
    </div>
  );
};
const CHOICES = ['1', '3', '6', '7', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const FracCard: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; w?: number }> = ({ x, y, start, tex, size = 110, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 32, padding: '30px 44px 22px', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s1 = at(scene, 0, 0.45);
  return (
    <>
      <FracCard x={560} y={150} start={0} tex={FR} size={130} w={800} />
      <TileRow x={420} y={590} items={[{ t: '0.', at: s1 }, ...Array.from({ length: 5 }, (_, i) => ({ t: '', at: s1 + 6 + i * 4, dash: true })), { t: '…', at: s1 + 30 }, { t: '', at: s1 + 36, dash: true, amber: s1 + 46 }]} />
      <Chip x={420 + 7 * PITCH + TS / 2} y={685} center start={s1 + 46} color={AMB} soft size={56}>50th</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.27, 0.43, 0.6, 0.78].map((t) => L(scene, 3, t));
  return (
    <>
      <QCard y={200} w={1800} sz={50} m={L(scene, 2, 0.7)} />
      <ChoiceRow x={60} y={480} size={54} pulses={pulses} start={L(scene, 1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = L(scene, 0, 0.2);
  const places = [1, 2, 3, 4, 5];
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <TileRow x={160} y={470} items={[{ t: '0.', at: a }, ...places.map((p, i) => ({ t: '', at: L(scene, 0, 0.35 + i * 0.08), dash: true })), { t: '…', at: L(scene, 1, 0.1) }, { t: '', at: L(scene, 1, 0.3), dash: true, amber: L(scene, 1, 0.4) }]} />
      {places.map((p, i) => (
        <Label key={p} x={160 + (i + 1) * PITCH + TS / 2} y={555} start={L(scene, 0, 0.35 + i * 0.08)} color={C.muted} size={48}>{String(p)}</Label>
      ))}
      <Label x={160 + 7 * PITCH + TS / 2} y={555} start={L(scene, 1, 0.3)} color={AMB} size={56} weight={900}>50</Label>
      <Chip x={160 + 7 * PITCH + TS / 2 + 70} y={462} start={L(scene, 1, 0.5)} color={VIO} soft size={56}>?</Chip>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the blocks ----------
const Decimals: SceneComponent = ({ scene }) => {
  const X = 400;
  const a1 = lin(L(scene, 1, 0.75), L(scene, 1, 0.95), 2);
  const a2 = lin(L(scene, 2, 0.3), L(scene, 2, 0.8), 4);
  const b1 = lin(L(scene, 4, 0.55), L(scene, 4, 0.8), 3);
  const b2 = lin(L(scene, 4, 0.85), L(scene, 4, 0.99), 3);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 170 }}><Tex tex={T`\dfrac{1}{11} =`} size={84} color={GRN} /></div>
      <TileRow x={X} y={190} items={[{ t: '0.', at: L(scene, 0, 0.7) }, ...tiles('0 9', a1, 'g'), ...tiles('0 9 0 9', a2, 'g'), { t: '…', at: a2(3) + 8 }]} />
      <Eq x={X} y={300} tex={T`100 \div 11 = 9\ R\,1`} start={L(scene, 1, 0.3)} size={60} />
      <Label x={X + 880} y={296} center={false} start={L(scene, 2)} color={GRN} size={52}>R 1: same start!</Label>
      <div style={{ position: 'absolute', left: 60, top: 470 }}><Tex tex={T`\dfrac{1}{37} =`} size={84} color={VIO} /></div>
      <TileRow x={X} y={490} items={[{ t: '0.', at: L(scene, 3, 0.2) }, ...tiles('0 2 7', b1, 'v'), ...tiles('0 2 7', b2, 'v'), { t: '…', at: b2(2) + 8 }]} />
      <Eq x={X} y={600} tex={T`37 \times 27 = 999`} start={L(scene, 3, 0.45)} size={60} />
      <Eq x={X + 640} y={600} tex={T`1000 \div 37 = 27\ R\,1`} start={L(scene, 3, 0.8)} size={60} />
    </>
  );
};

// ---------- solution 1: add the blocks ----------
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 330;
  const col = (i: number) => 330 + i * 62;
  const L1 = L(scene, 1);
  const top = '090909', low = '027027';
  const sum = '117936';
  const t1 = lin(L(scene, 1, 0.2), L(scene, 1, 0.6), 6);
  const t2 = lin(L(scene, 1, 0.5), L(scene, 1, 0.9), 6);
  const wr = (i: number) => Math.round(L(scene, 2, 0.4) + (5 - i) * 14); // right to left
  return (
    <>
      <Win to={L1}>
        <TileRow x={X0} y={200} items={[{ t: '0.', at: 4 }, ...tiles('0 9 0 9 0 9 0 9 0 9 0 9', lin(6, 30, 12), 'g')].slice(0, 13)} />
        {[0, 1, 2, 3, 4, 5].map((k) => <Brk key={k} x={X0 + PITCH * (1 + 2 * k)} y={280} w={2 * TS + G} start={L(scene, 0, 0.1 + k * 0.1)} color={GRN} />)}
        <div style={{ position: 'absolute', left: 60, top: 168 }}><Tex tex={T`\dfrac{1}{11}`} size={60} color={GRN} /></div>
        <TileRow x={X0} y={400} items={[{ t: '0.', at: 8 }, ...tiles('0 2 7 0 2 7 0 2 7 0 2 7', lin(10, 34, 12), 'v')]} />
        {[0, 1, 2, 3].map((k) => <Brk key={k} x={X0 + PITCH * (1 + 3 * k)} y={480} w={3 * TS + 2 * G} start={L(scene, 0, 0.3 + k * 0.1)} color={VIO} />)}
        <div style={{ position: 'absolute', left: 60, top: 368 }}><Tex tex={T`\dfrac{1}{37}`} size={60} color={VIO} /></div>
        <VLine x={X0 + PITCH * 7 - G / 2} y={170} h={380} start={L(scene, 0, 0.7)} />
        <Label x={X0 + PITCH * 7 - G / 2} y={575} start={L(scene, 0, 0.75)} color={AMB} size={56} weight={900}>meet at 6</Label>
      </Win>
      {/* column addition */}
      <Label x={90} y={255} start={L1} color={GRN} size={60}>1/11</Label>
      <Label x={90} y={355} start={L1} color={VIO} size={60}>1/37</Label>
      {top.split('').map((c, i) => <Cell key={'a' + i} x={col(i) - 20} y={230} w={62} t={c} start={t1(i)} color={GRN} />)}
      {low.split('').map((c, i) => <Cell key={'b' + i} x={col(i) - 20} y={330} w={62} t={c} start={t2(i)} color={VIO} />)}
      <Label x={250} y={330} start={L(scene, 2)} color={C.ink} size={76} weight={900}>+</Label>
      <div style={{ position: 'absolute', left: 300, top: 435, width: 400, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, L(scene, 2), 10) }} />
      {sum.split('').map((c, i) => <Cell key={'s' + i} x={col(i) - 20} y={450} w={62} t={c} start={wr(i)} color={C.ink} />)}
      <Cell x={col(4) - 14} y={170} w={40} size={48} t="1" start={wr(5) + 6} color={AMB} />
      <Cell x={col(0) - 14} y={170} w={40} size={48} t="1" start={wr(1) + 6} color={AMB} />
      <Label x={820} y={460} center={false} start={L(scene, 3)} color={OK} size={52}>No 7th digit → no carry out</Label>
      <Brk x={col(0) - 20} y={560} w={6 * 62} start={L(scene, 3, 0.3)} label="our block" color={OK} />
    </>
  );
};

// ---------- solution 1: land on place 50 ----------
const Land: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 200, K = 28, PW = 6 * K;
  const g = lin(L(scene, 0, 0.15), L(scene, 0, 0.6), 8);
  const count = [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => f >= g(k)).length;
  const t2 = L(scene, 1, 0.15);
  const t3 = L(scene, 2, 0.1);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Eq x={330} y={160} tex={T`6 \times 8 = 48`} start={L(scene, 0, 0.62)} size={72} />
      {Array.from({ length: 8 }, (_, k) => {
        const p = ease(f, g(k), 12);
        return f >= g(k) ? (
          <div key={k} style={{ position: 'absolute', left: X0 + k * PW - (1 - p) * 90, top: 330, width: PW - 6, height: 70, boxSizing: 'border-box', borderRadius: 18, background: k % 2 ? 'rgba(123,97,255,0.18)' : 'rgba(12,194,129,0.20)', border: `4px solid ${k % 2 ? VIO : GRN}`, opacity: p, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900, color: C.muted }} />
        ) : null;
      })}
      <Chip x={840} y={150} start={g(7) + 8} color={GRN} size={56}>×{count}</Chip>
      <div style={{ position: 'absolute', left: X0, top: 440, width: 8 * PW, height: 6, background: MET, borderRadius: 3, opacity: ease(f, L(scene, 0, 0.1), 10) }} />
      <Label x={X0 + 8 * PW} y={455} start={L(scene, 0, 0.7)} color={C.ink} size={56} weight={900}>48</Label>
      <Label x={X0} y={455} start={L(scene, 0, 0.1)} color={C.muted} size={48}>0</Label>
      <TileRow x={1100} y={150} items={tiles(BLOCK, () => t2).map((t, i) => (i === 1 ? { ...t, amber: t3 } : t))} />
      <Label x={1100 + 3 * PITCH - G / 2} y={232} start={t2} color={OK} size={52}>our block</Label>
      {/* ninth block */}
      <Win from={t2}>
        <div style={{ position: 'absolute', left: X0 + 8 * PW, top: 330, width: PW - 6, height: 70, boxSizing: 'border-box', borderRadius: 18, border: `4px dashed ${MET}`, background: '#fff' }} />
        <TileRow x={X0 + 8 * PW - 20} y={560} items={[{ t: '', at: t2 + 4, dash: true }, { t: f >= t3 ? '1' : '', at: t2 + 8, dash: f < t3, amber: t2 + 14, tone: f >= t3 ? 'ok' : 'n' }]} />
        <Label x={X0 + 8 * PW - 20 + TS / 2} y={640} start={t2 + 4} color={C.muted} size={48}>49</Label>
        <Label x={X0 + 8 * PW - 20 + PITCH + TS / 2} y={640} start={t2 + 8} color={AMB} size={48} weight={900}>50</Label>
        <Label x={330} y={560} center={false} start={t2 + 10} color={VIO} size={52}>9th block: its 2nd digit</Label>
      </Win>
      <ChoiceRow x={60} y={730} size={48} greenAt={end} start={t3} />
      <Confetti x={200} y={760} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one column ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const XA = 700, XB = 950, Y1 = 290, Y2 = 390, Y3 = 520;
  const sum50 = L(scene, 4, 0.55);
  const fly = ease(f, sum50 + 4, 24);
  return (
    <>
      <Label x={XA + 50} y={170} start={L(scene, 0)} color={AMB} size={48} weight={900}>place 50</Label>
      <Label x={XB + 50} y={170} start={L(scene, 0, 0.3)} color={VIO} size={48} weight={900}>place 51</Label>
      <div style={{ position: 'absolute', left: XA - 20, top: 245, width: 140, height: 380, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${AMB}`, background: AMB_SOFT, opacity: ease(f, L(scene, 0), 10) }} />
      <Label x={60} y={Y1 + 10} center={false} start={L(scene, 0)} color={GRN} size={56}>1/11</Label>
      <Label x={60} y={Y2 + 10} center={false} start={L(scene, 0)} color={VIO} size={56}>1/37</Label>
      <div style={{ position: 'absolute', left: 240, top: Y3 - 18, width: 830, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, L(scene, 0), 10) }} />
      <Label x={60} y={Y3 + 10} center={false} start={L(scene, 0)} color={C.ink} size={56}>sum</Label>
      <Cell x={XA} y={Y1} t="9" start={L(scene, 1, 0.55)} color={GRN} />
      <Label x={1130} y={Y1 + 10} center={false} start={L(scene, 1, 0.3)} end={L(scene, 2)} color={GRN} size={52}>even place → 9</Label>
      <Eq x={1130} y={Y2 + 10} tex={T`3 \times 16 = 48`} start={L(scene, 2, 0.5)} end={L(scene, 3)} size={60} />
      <TileRow x={1130} y={Y2 + 4} items={[...tiles('0 2 7', lin(L(scene, 3, 0.35), L(scene, 3, 0.7), 3), 'v')].map((t, i) => (i === 1 ? { ...t, amber: L(scene, 3, 0.7) } : t))} />
      <Cell x={XA} y={Y2} t="2" start={L(scene, 3, 0.85)} color={VIO} />
      <Eq x={1130} y={Y3 + 6} tex={T`9 + 2 = 11`} start={L(scene, 4, 0.1)} end={L(scene, 5)} size={64} />
      <Cell x={XA} y={Y3} t="1" start={sum50} color={OK} box={OK} />
      {f >= sum50 + 4 && f < sum50 + 40 && (
        <div style={{ position: 'absolute', left: XA - 20 - fly * 150, top: Y3 - 10 - fly * 40, fontSize: 56, fontWeight: 900, color: AMB, opacity: 1 - ease(f, sum50 + 28, 12) }}>1</div>
      )}
      <Label x={330} y={Y3 + 6} center={false} start={sum50 + 20} end={L(scene, 5)} color={AMB} size={48}>← carry 1</Label>
      <Cell x={XB} y={Y3} t="?" start={L(scene, 5, 0.3)} color={VIO} box={VIO} />
      <Cell x={XB} y={Y1} t="0" start={L(scene, 6, 0.1)} color={GRN} />
      <Cell x={XB} y={Y2} t="7" start={L(scene, 6, 0.2)} color={VIO} />
      <Eq x={1130} y={Y3 + 6} tex={T`0 + 7\ (+\,1) \le 8`} start={L(scene, 6, 0.35)} size={60} />
      <Chip x={1130} y={Y3 + 100} start={L(scene, 6, 0.75)} color={OK} size={52}>no carry</Chip>
      <Chip x={330} y={745} start={L(scene, 7, 0.1)} color={VIO} soft size={52}>one digit? Add one column. Check the carry.</Chip>
    </>
  );
};

// ---------- traps ----------
const BLOCK = '1 1 7 9 3 6';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X0 = 330;
  const s = [L(scene, 0, 0.35), L(scene, 1, 0.35), L(scene, 2, 0.35)];
  const digs = '1 1 7 9 3 6 1 1 7'.split(' ');
  const Y = 230;
  const L3 = L(scene, 3), cut = L(scene, 4, 0.5);
  return (
    <>
      <Win to={L3}>
        <TileRow x={X0} y={Y} items={digs.map((t, i) => ({ t, at: 6 + i * 3, red: i === 5 ? s[0] : i === 8 ? s[1] : undefined, redEnd: i === 5 ? s[1] : i === 8 ? s[2] : undefined }))} />
        {digs.map((_, i) => <Label key={i} x={X0 + i * PITCH + TS / 2} y={Y + 80} start={6 + i * 3} color={C.muted} size={48}>{String(43 + i)}</Label>)}
        <Label x={60} y={Y + 10} center={false} start={4} color={C.ink} size={52}>sum</Label>
        <Chip x={1100} y={Y - 5} start={s[0]} end={s[1]} color={RED} size={56}>C: 6 (place 48)</Chip>
        <Chip x={1100} y={Y - 5} start={s[1]} end={s[2]} color={RED} size={56}>D: 7 (place 51)</Chip>
        <TileRow x={X0} y={430} items={'0 9 0 9 0 9 0 9 0'.split(' ').map((t, i) => ({ t, at: s[2] + i * 2, tone: 'g' as Tone, red: i === 7 ? s[2] + 20 : undefined }))} />
        <Label x={60} y={440} center={false} start={s[2]} color={GRN} size={52}>1/11</Label>
        <Chip x={1100} y={Y - 5} start={s[2]} color={RED} size={56}>E: 9 (1/11 alone)</Chip>
      </Win>
      <Win from={L3}>
        <TileRow x={X0} y={Y} items={BLOCK.split(' ').map((t, i) => ({ t, at: L3 + 4 + i * 2, red: i === 4 ? L(scene, 4, 0.2) : undefined }))} />
        {f < cut && <Brk x={X0} y={Y + 80} w={5 * PITCH - G} start={L(scene, 3, 0.5)} color={RED} label="5 digits?" />}
        <Eq x={X0} y={470} tex={T`2 + 3 = 5`} start={L(scene, 3, 0.6)} size={64} />
        <Eq x={X0 + 560} y={470} tex={T`5 \times 10 = 50`} start={L(scene, 4, 0.1)} size={64} />
        <Chip x={X0 + 1060} y={Y - 5} start={L(scene, 4, 0.2)} color={RED} size={52}>B: 3</Chip>
        <VLine x={X0 + 6 * PITCH - G / 2} y={Y - 30} h={150} start={cut} />
        <Label x={X0 + 3 * PITCH} y={600} start={cut + 6} color={AMB} size={52} weight={900}>2s and 3s meet at 6</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={L(scene, 0)} color={GRN} size={50}>Your turn!</Chip>
    <FracCard x={360} y={250} start={L(scene, 0, 0.5)} tex={T`\dfrac{1}{11} + \dfrac{1}{27}`} size={130} w={1200} />
    <div style={{ position: 'absolute', left: 960, top: 660, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 60, fontWeight: 800, opacity: ease(useCurrentFrame(), L(scene, 1), 10) }}>
      <Mark on={L(scene, 1, 0.6)}><Tex tex="35" size={60} />th digit</Mark> after the decimal point?
    </div>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <FracCard x={60} y={250} start={0} tex={T`\dfrac{1}{11} + \dfrac{1}{27}`} size={110} w={1180} />
    <div style={{ position: 'absolute', left: 60, top: 610, width: 1180, fontSize: 56, fontWeight: 800, lineHeight: 1.3 }}>
      The <Tex tex="35" size={56} />th digit after the decimal point?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end3 = lineEnd(scene, 3);
  const V4 = L(scene, 4) + 45; // hold the 4 before the column view
  const X0 = 330;
  const c0 = L(scene, 0, 0.3);
  const g = lin(L(scene, 2, 0.1), L(scene, 2, 0.45), 5);
  const t35 = L(scene, 2, 0.6);
  const four = L(scene, 3, 0.1);
  return (
    <>
      <Win to={V4}>
        <div style={{ position: 'absolute', left: 60, top: 135 }}><Tex tex={T`\dfrac{1}{27} =`} size={60} color={VIO} /></div>
        <TileRow x={X0 + 40} y={160} items={[{ t: '0.', at: c0 }, ...tiles('0 3 7 0 3 7', lin(L(scene, 0, 0.75), L(scene, 0, 0.95), 6), 'v'), { t: '…', at: L(scene, 0, 0.98) }]} />
        <Eq x={X0 + 40} y={255} tex={T`27 \times 37 = 999`} start={L(scene, 0, 0.3)} size={56} />
        <Eq x={X0 + 40} y={350} tex={T`090909 + 037037 =`} start={L(scene, 1, 0.3)} size={60} />
        <TileRow x={X0 + 664} y={352} items={tiles('1 2 7 9 4 6', lin(L(scene, 1, 0.7), L(scene, 1, 0.95), 6)).map((t, i) => (i === 4 ? { ...t, amber: four } : t))} />
        {Array.from({ length: 5 }, (_, k) => {
          const PW = 6 * 28;
          return <PillBox key={k} x={200 + k * PW} y={520} w={PW - 6} start={g(k)} k={k} />;
        })}
        <Chip x={200 + 5 * 168 + 30} y={505} start={g(4) + 10} color={GRN} size={56}>30</Chip>
        <TileRow x={1250} y={610} items={[...[31, 32, 33, 34].map((_, i) => ({ t: '', at: t35 - 8 + i, dash: true })), { t: f >= four ? '4' : '', at: t35, dash: f < four, amber: f < four ? t35 + 6 : undefined, tone: (f >= four ? 'ok' : 'n') as Tone }]} />
        {[31, 32, 33, 34, 35].map((p, i) => <Label key={p} x={1250 + i * PITCH + TS / 2} y={690} start={t35} color={p === 35 ? AMB : C.muted} size={48}>{String(p)}</Label>)}
        <Confetti x={1760} y={560} start={end3} seed={9} />
      </Win>
      <Win from={V4}>
        <Label x={XA2} y={170} start={V4} color={AMB} size={48} weight={900}>place 35</Label>
        <Label x={XB2} y={170} start={V4 + 6} color={VIO} size={48} weight={900}>place 36</Label>
        <Label x={60} y={300} center={false} start={V4} color={GRN} size={56}>1/11</Label>
        <Label x={60} y={400} center={false} start={V4} color={VIO} size={56}>1/27</Label>
        <Label x={60} y={520} center={false} start={V4} color={C.ink} size={56}>sum</Label>
        <Cell x={XA2} y={290} t="0" start={L(scene, 4, 0.22)} color={GRN} />
        <Cell x={XA2} y={390} t="3" start={L(scene, 4, 0.22)} color={VIO} />
        <Cell x={XB2} y={290} t="9" start={L(scene, 4, 0.4)} color={GRN} />
        <Cell x={XB2} y={390} t="7" start={L(scene, 4, 0.4)} color={VIO} />
        <div style={{ position: 'absolute', left: 240, top: 505, width: 700, height: 6, borderRadius: 3, background: C.ink }} />
        <Cell x={XB2} y={520} t="6" start={L(scene, 4, 0.55)} color={C.ink} />
        <Cell x={XA2} y={520} t="4" start={L(scene, 4, 0.8)} color={OK} box={OK} />
        <Eq x={1100} y={300} tex={T`0 + 3 = 3`} start={L(scene, 4, 0.22)} size={60} />
        <Eq x={1100} y={400} tex={T`9 + 7 = 16`} start={L(scene, 4, 0.4)} size={60} />
        <Eq x={1100} y={520} tex={T`3 + 1 = 4`} start={L(scene, 4, 0.75)} size={60} color={OK} />
      </Win>
      <Chime start={end3} />
    </>
  );
};
const XA2 = 500, XB2 = 760;
const PillBox: React.FC<{ x: number; y: number; w: number; start: number; k: number }> = ({ x, y, w, start, k }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return <div style={{ position: 'absolute', left: x - (1 - p) * 90, top: y, width: w, height: 64, boxSizing: 'border-box', borderRadius: 18, background: k % 2 ? 'rgba(123,97,255,0.18)' : 'rgba(12,194,129,0.20)', border: `4px solid ${k % 2 ? VIO : GRN}`, opacity: p }} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 2), L1 = L(scene, 1);
  return (
    <>
      <Win to={L2}>
        <TileRow x={150} y={200} items={tiles('0 9 0 9 0 9', lin(L(scene, 0, 0.2), L(scene, 0, 0.4), 6), 'g')} />
        <Label x={650} y={196} start={L(scene, 0, 0.45)} size={64} weight={900}>+</Label>
        <TileRow x={690} y={200} items={tiles('0 2 7 0 2 7', lin(L(scene, 0, 0.45), L(scene, 0, 0.6), 6), 'v')} />
        <Label x={1190} y={196} start={L(scene, 0, 0.6)} size={64} weight={900}>=</Label>
        <TileRow x={1230} y={200} items={tiles(BLOCK, lin(L(scene, 0, 0.65), L(scene, 0, 0.9), 6), 'n')} />
        <Chip x={150} y={400} start={L1 + 6} color={VIO} soft size={52}>place ÷ block length</Chip>
        <Label x={820} y={405} start={L1 + 20} color={C.muted} size={60}>→</Label>
        <Chip x={900} y={400} start={L1 + 30} color={GRN} soft size={52}>remainder</Chip>
        <Label x={1330} y={405} start={L1 + 50} color={C.muted} size={60}>→</Label>
        <Chip x={1410} y={400} start={L1 + 60} color={OK} soft size={52}>digit</Chip>
      </Win>
      <Label x={960} y={300} start={L2 + 10} size={72} weight={900} color={RED}>remainder 0 → last digit</Label>
      <SignOff start={at(scene, 2, 0.45)} text="Happy counting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-decimals': Decimals,
  'sol1-add': Add,
  'sol1-land': Land,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum over blank digit tiles, the last one glowing. No digits, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Way Out', <span key="u" style={{ color: RED }}>There?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ background: '#fff', borderRadius: 32, padding: '30px 44px 22px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={FR} size={100} />
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {['0.', '?', '?', '?', '…', '?'].map((t, i) => (
          <div key={i} style={{ width: 86, height: 100, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, background: i === 5 ? AMB_SOFT : i === 0 ? NEU : 'rgba(123,97,255,0.14)', color: i === 0 ? C.ink : VIO, border: `5px solid ${i === 5 ? AMB : i === 0 ? '#cfd4e2' : VIO}`, boxShadow: i === 5 ? '0 0 26px rgba(245,159,10,0.8)' : 'none' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
