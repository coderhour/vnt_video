import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-four-hats-in-a-box';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const GREY_HAT = '#b8bfd0';
const HC = ['#7b61ff', '#0cc281', '#f59f0a', '#3c83f6']; // hat k / kid k (k = 1..4) = HC[k - 1]

const W = (t: string) => <span>{t}</span>;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** Red bar over the text it wraps; use inside a Chip. */
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative' }}>
      {children}
      {f >= start && <div style={{ position: 'absolute', left: 0, top: '50%', width: `${100 * ease(f, start, 12)}%`, height: 10, marginTop: -5, borderRadius: 5, background: RED }} />}
    </span>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const BigCircle: React.FC<{ x: number; y: number; start: number; d?: number; children: React.ReactNode }> = ({ x, y, start, d = 300, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{children}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- hats and kids (pure drawing) ----------
const HS = 1.5;
/** A hat sitting on base line `base`, centred on cx. `num` writes the hat's number on the crown. */
const Hat: React.FC<{ cx: number; base: number; color: string; num?: number | '?'; s?: number; scale?: number; opacity?: number }> = ({ cx, base, color, num, s = HS, scale = 1, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: cx - 44 * s, top: base - 50 * s, width: 88 * s, height: 50 * s, transform: `scale(${scale})`, transformOrigin: '50% 100%', opacity }}>
    <div style={{ position: 'absolute', left: 16 * s, top: 0, width: 56 * s, height: 36 * s, borderRadius: `${18 * s}px ${18 * s}px 4px 4px`, background: color, border: '3px solid rgba(0,0,0,0.18)', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 40 * (s / 1.5) + 8, fontWeight: 900, textShadow: '0 2px 4px rgba(0,0,0,0.35)' }}>{num}</div>
    <div style={{ position: 'absolute', left: 0, top: 32 * s, width: 88 * s, height: 16 * s, borderRadius: 8 * s, background: color, border: '3px solid rgba(0,0,0,0.18)', boxSizing: 'border-box' }} />
  </div>
);
const Slot: React.FC<{ cx: number; base: number; s?: number; q?: boolean }> = ({ cx, base, s = HS, q = true }) => (
  <div style={{ position: 'absolute', left: cx - 44 * s, top: base - 50 * s, width: 88 * s, height: 50 * s, boxSizing: 'border-box', border: `5px dashed ${MET}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: MET, opacity: 0.8 }}>{q ? '?' : ''}</div>
);
const KR = 48;
const Kid: React.FC<{ x: number; y: number; k: number; num?: boolean; ring?: number; dim?: number }> = ({ x, y, k, num = false, ring = INF, dim = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: dim }}>
      {f >= ring && <div style={{ position: 'absolute', left: x - KR - 16, top: y - KR - 16, width: 2 * KR + 32, height: 2 * KR + 32, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${OK}`, transform: `scale(${Math.min(1.08, pop(f, ring))})`, boxShadow: `0 0 18px 4px rgba(33,196,93,0.35)` }} />}
      <div style={{ position: 'absolute', left: x - KR, top: y - KR, width: 2 * KR, height: 2 * KR, boxSizing: 'border-box', borderRadius: '50%', background: NEU, border: `9px solid ${HC[k]}`, boxShadow: '0 3px 10px rgba(30,40,80,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: C.ink }}>
        {num ? k + 1 : null}
      </div>
    </div>
  );
};
/** Four kids in a row with a hat (number 1..4, or null = empty slot) above each. */
const Row4: React.FC<{ cx: number; dx: number; ky: number; hats?: (number | null)[]; hatT?: number[]; nums?: number; rings?: number[]; slots?: number; q?: boolean; numHats?: boolean }> = ({
  cx, dx, ky, hats = [null, null, null, null], hatT = [0, 0, 0, 0], nums = INF, rings = [INF, INF, INF, INF], slots = INF, q = true, numHats = true,
}) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1, 2, 3].map((k) => {
        const x = cx + (k - 1.5) * dx;
        const h = hats[k];
        return (
          <div key={k}>
            <Kid x={x} y={ky} k={k} num={f >= nums} ring={rings[k]} />
            {h !== null ? <Hat cx={x} base={ky - KR + 6} color={HC[h - 1]} num={numHats ? h : undefined} scale={Math.min(1.1, pop(f, hatT[k]))} /> : f >= slots ? <Slot cx={x} base={ky - KR + 6} q={q} /> : null}
          </div>
        );
      })}
    </>
  );
};
const Digits: React.FC<{ x: number; y: number; ds: number[]; start: number; size?: number }> = ({ x, y, ds, start, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {ds.map((d, i) => (
        <div key={i} style={{ width: size, height: size, borderRadius: 18, background: HC[d - 1], color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.15)' }}>{d}</div>
      ))}
    </div>
  );
};
const Box: React.FC<{ hats?: { o: number; x: number; y: number; q: boolean; s: number }[]; opacity?: number }> = ({ hats = [], opacity = 1 }) => (
  <div style={{ position: 'absolute', inset: 0, opacity }}>
    <div style={{ position: 'absolute', left: 700, top: 470, width: 520, height: 34, background: '#b98a4e', borderRadius: '10px 10px 0 0' }} />
    {hats.map((h, i) => <Hat key={i} cx={h.x} base={h.y} color={h.q ? GREY_HAT : HC[h.o]} num={h.q ? '?' : undefined} scale={h.s} />)}
    <div style={{ position: 'absolute', left: 700, top: 500, width: 520, height: 130, background: '#d9a566', border: '5px solid #b98a4e', boxSizing: 'border-box', borderRadius: '0 0 22px 22px', boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }} />
  </div>
);
const BOX_X = [830, 930, 1030, 1130];
const BOX_ORDER = [2, 0, 3, 1];
const KX = (k: number) => 960 + (k - 1.5) * 280;
const KY = 760;

// ---------- question card and the choice row ----------
const FT = [T`\dfrac{1}{4}`, T`\dfrac{7}{24}`, T`\dfrac{1}{3}`, T`\dfrac{3}{8}`, T`\dfrac{5}{8}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {FT.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 14, fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <Hl on={m1}>Four kids put their hats in a box.</Hl> Each kid then takes one hat <Hl on={m2}>at random</Hl>, and no two kids take the same hat. What is the probability that <Hl on={m3} color={VT}>no kid gets their own hat</Hl>?
    </div>
  );
};

// ---------- intro and question: kids, hats, box ----------
const Stage: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => (
  <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 0px', transform: `translateY(${330 * k}px) scale(${1 - 0.38 * k})` }}>{children}</div>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = at(scene, 0, 0.55);
  return (
    <Stage k={0}>
      <Box />
      {[0, 1, 2, 3].map((k) => <Kid key={k} x={KX(k)} y={KY} k={k} />)}
      {[0, 1, 2, 3].map((k) => <Hat key={k} cx={KX(k)} base={KY - KR + 6} color={HC[k]} scale={Math.min(1.1, pop(f, 6 + 5 * k))} />)}
      <Chip x={960} y={300} center start={t} color={VIO} size={60}>Can every kid grab the wrong one?</Chip>
    </Stage>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const k = ease(f, 0, 20);
  const pulses = [0, 1, 2, 3, 4].map((i) => at(scene, 3, 0.55 + 0.07 * i));
  const hatPos = (o: number) => {
    const kx = KX(o), bx = BOX_X[BOX_ORDER.indexOf(o)];
    const p = ease(f, L1 + o * 10, 22);
    return { x: kx + (bx - kx) * p, y: KY - KR + 6 + (515 - (KY - KR + 6)) * p - 90 * Math.sin(Math.PI * p), inBox: p >= 1 };
  };
  const gray = f >= L2;
  return (
    <>
      <Stage k={k}>
        <Box />
        {/* hats first, so the box front covers the hats inside it */}
        {[0, 1, 2, 3].map((o) => {
          const p = hatPos(o);
          return p.inBox || f < L1 ? null : <Hat key={o} cx={p.x} base={p.y} color={HC[o]} />;
        })}
        {f < L1 && [0, 1, 2, 3].map((o) => <Hat key={o} cx={KX(o)} base={KY - KR + 6} color={HC[o]} />)}
        <Box hats={f >= L1 ? [0, 1, 2, 3].filter((o) => hatPos(o).inBox).map((o) => ({ o, x: BOX_X[BOX_ORDER.indexOf(o)], y: 515, q: gray, s: 1 })) : []} />
        {[0, 1, 2, 3].map((j) => <Kid key={j} x={KX(j)} y={KY} k={j} />)}
        {gray && [0, 1, 2, 3].map((j) => {
          const s0 = L2 + 6 * j + 4;
          const x1 = KX(j), y1 = KY - KR - 6, x2 = BOX_X[j], y2 = 560;
          return (
            <svg key={j} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, s0, 10), overflow: 'visible' }}>
              <path d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 - 60} ${x2} ${y2}`} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 12" strokeLinecap="round" />
              <circle cx={x2} cy={y2} r={11} fill={VIO} />
            </svg>
          );
        })}
      </Stage>
      <QCard x={60} y={130} w={1800} sz={48} m1={L1} m2={at(scene, 2, 0.35)} m3={at(scene, 3, 0.2)} />
      <ChoiceRow x={100} y={390} pulses={pulses} start={L3} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  return (
    <>
      <Row4 cx={960} dx={300} ky={560} hats={[1, 2, 3, 4]} hatT={[0, 1, 2, 3].map((k) => at(scene, 0, 0.55 + 0.1 * k))} nums={at(scene, 0, 0.3)} />
      <Chip x={960} y={180} center start={L1} color={VIO} size={64}>Goal: 0 kids right</Chip>
      <div style={{ position: 'absolute', left: 560, top: 740, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, at(scene, 1, 0.45), 10), whiteSpace: 'nowrap' }}>
        <div style={{ width: 80, height: 80, boxSizing: 'border-box', borderRadius: '50%', border: `9px solid ${OK}`, background: NEU }} />
        <span style={{ fontSize: 48, fontWeight: 800 }}>green ring = kid has own hat</span>
      </div>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={630} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1All: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const f = useCurrentFrame();
  const cnt = [4, 3, 2, 1];
  return (
    <>
      <Row4 cx={960} dx={300} ky={600} nums={0} slots={at(scene, 0, 0.1)} q={false} />
      {cnt.map((c, k) => {
        const s0 = at(scene, 1, 0.3 + 0.18 * k);
        return f < s0 ? null : (
          <div key={k} style={{ position: 'absolute', left: 960 + (k - 1.5) * 300 - 50, top: 300, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, s0))})` }}>{c}</div>
        );
      })}
      <Label x={960} y={190} start={L1} size={52} color={VIO}>hats to choose from</Label>
      <EqSplit x={960} y={720} center size={80} parts={[[T`4`, L2], [T`\times3`, at(scene, 2, 0.2)], [T`\times2`, at(scene, 2, 0.35)], [T`\times1`, at(scene, 2, 0.5)], [T`=24`, at(scene, 2, 0.75)]]} lastColor={VIO} />
    </>
  );
};

type Ev = [number, number, number | null];
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const evs: Ev[] = [
    [L(0, 0.72), 0, 2],
    [L(1, 0.3), 1, 1], [L(1, 0.75), 2, 4], [L(1, 0.78), 3, 3],
    [L(2, 0.02), 1, null], [L(2, 0.02), 2, null], [L(2, 0.02), 3, null],
    [L(2, 0.1), 1, 3], [L(2, 0.65), 3, 1], [L(3, 0.3), 2, 4],
    [L(4, 0.02), 1, null], [L(4, 0.02), 2, null], [L(4, 0.02), 3, null],
    [L(4, 0.2), 1, 4], [L(5, 0.35), 2, 1], [L(5, 0.8), 3, 3],
  ];
  const hats: (number | null)[] = [null, null, null, null];
  const hatT = [0, 0, 0, 0];
  evs.forEach(([s0, k, h]) => { if (f >= s0) { hats[k] = h; hatT[k] = s0; } });
  return (
    <>
      <Row4 cx={500} dx={260} ky={600} hats={hats} hatT={hatT} nums={0} slots={0} q={false} />
      <Label x={1200} y={200} center={false} size={52} color={VIO} start={L(0, 0.2)}>Everybody wrong:</Label>
      <Digits x={1200} y={300} ds={[2, 1, 4, 3]} start={L(1, 0.9)} />
      <Digits x={1200} y={410} ds={[2, 3, 4, 1]} start={L(3, 0.75)} />
      <Digits x={1200} y={520} ds={[2, 4, 1, 3]} start={L(5, 0.9)} />
      {f >= L(6, 0.1) && (
        <div style={{ opacity: ease(f, L(6, 0.1), 10) }}>
          <div style={{ position: 'absolute', left: 1580, top: 300, width: 30, height: 296, boxSizing: 'border-box', border: `8px solid ${VIO}`, borderLeft: 'none', borderRadius: '0 24px 24px 0' }} />
          <div style={{ position: 'absolute', left: 1630, top: 420, fontSize: 64, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>3 ways</div>
        </div>
      )}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const starts = [0, L(0, 0.35), L(0, 0.6)];
  const end = L(3, 0.9);
  return (
    <>
      {[2, 3, 4].map((h, j) => (
        <div key={h}>
          <Card x={60 + j * 620} y={130} w={580} h={280} color={j === 0 ? VIO : MET} start={starts[j]} />
          <Label x={100 + j * 620} y={150} center={false} size={48} start={starts[j]}>Kid 1 takes</Label>
          <Chip x={260 + j * 620} y={310} start={starts[j]} color={VIO} soft size={48}>3 ways</Chip>
        </div>
      ))}
      {[2, 3, 4].map((h, j) => <Hold key={h} start={starts[j]}><Hat cx={170 + j * 620} base={385} color={HC[h - 1]} num={h} /></Hold>)}
      <EqSplit x={100} y={440} size={72} parts={[[T`3\times3`, L(1, 0.1)], [T`=9`, L(1, 0.5)], [T`\text{ of } 24`, L(1, 0.8)]]} />
      <EqSplit x={100} y={545} size={64} parts={[[T`\dfrac{9}{24}`, L(2, 0.1)], [T`=\dfrac{9\div3}{24\div3}`, L(2, 0.5)]]} />
      <BigCircle x={1640} y={590} start={L(3, 0.45)}><Tex tex={T`\dfrac{3}{8}`} size={84} color="#fff" /></BigCircle>
      <Confetti x={1640} y={590} start={L(3, 0.45)} seed={4} />
      <div style={{ position: 'absolute', left: 240, top: 745 }}><ChoiceRow x={0} y={0} greenAt={L(4, 0.1)} start={L(4, 0.0)} /></div>
      <Chime start={end} />
    </>
  );
};
const Hold: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return f < start ? null : <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) }}>{children}</div>;
};

// ---------- solution 2: take away and add back ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rings = [INF, INF, INF, INF];
  const hats: (number | null)[] = [null, null, null, null];
  const hatT = [0, 0, 0, 0];
  const give = (k: number, s0: number) => { if (f >= s0) { rings[k] = s0; hats[k] = k + 1; hatT[k] = s0; } };
  // line 1: kid 1 right, then the same for each kid in turn
  give(0, L(1, 0.02));
  if (f >= L(1, 0.5)) { hats[0] = null; rings[0] = INF; }
  const flashK = f >= L(1, 0.5) && f < L(2) ? Math.min(3, Math.floor((f - L(1, 0.5)) / (L(2) - L(1, 0.5)) * 4)) : -1;
  if (flashK >= 0) { rings[flashK] = L(1, 0.5); hats[flashK] = flashK + 1; hatT[flashK] = L(1, 0.5) + flashK * 10; }
  if (f >= L(3)) { [0, 1, 2, 3].forEach((k) => { rings[k] = INF; hats[k] = null; }); give(0, L(3, 0.1)); give(1, L(3, 0.35)); }
  if (f >= L(5)) { [0, 1, 2, 3].forEach((k) => { rings[k] = INF; hats[k] = null; }); give(0, L(5, 0.02)); give(1, L(5, 0.1)); give(2, L(5, 0.22)); give(3, L(5, 0.7)); }
  const y0 = 150, dy = 82, X = 1150;
  return (
    <>
      <Row4 cx={560} dx={260} ky={620} hats={hats} hatT={hatT} rings={rings} slots={0} nums={0} />
      <Chip x={100} y={300} start={L(1, 0.5)} end={L(3)} color={OK} soft size={48}>kid right</Chip>
      <Chip x={100} y={300} start={L(3, 0.4)} end={L(5)} color={RED} soft size={48}>taken out twice</Chip>
      <Chip x={100} y={300} start={L(5, 0.75)} end={L(6)} color={VIO} soft size={48}>1 way</Chip>
      <Chip x={100} y={300} start={L(6, 0.05)} end={L(7, 0.45)} color={VIO} soft size={48}>taken out 4, added back 6</Chip>
      <EqSplit x={X} y={y0} size={56} parts={[[W('All ways'), L(0, 0.1)], [T`24`, L(0, 0.55)]]} />
      <EqSplit x={X} y={y0 + dy} size={56} parts={[[W('Kid 1 right'), L(1, 0.1)], [T`3\times2\times1=6`, L(1, 0.3)]]} />
      <EqSplit x={X} y={y0 + 2 * dy} size={56} parts={[[T`24-4\times6`, L(2, 0.0)], [T`=0`, L(2, 0.3)]]} lastColor={RED} />
      <Label x={X} y={y0 + 3 * dy - 8} center={false} size={48} color={RED} start={L(2, 0.65)}>too much taken away!</Label>
      <EqSplit x={X} y={y0 + 4 * dy} size={56} parts={[[W('6 pairs'), L(4, 0.1)], [T`+\,6\times2=12`, L(4, 0.45)]]} />
      <EqSplit x={X} y={y0 + 5 * dy} size={56} parts={[[T`0+12=12`, L(4, 0.75)]]} />
      <EqSplit x={X} y={y0 + 6 * dy} size={56} parts={[[T`1-4+6=3`, L(7, 0.15)], [T`\to-3`, L(7, 0.75)]]} lastColor={RED} />
      <Chip x={100} y={300} start={L(7, 0.45)} color={RED} soft size={48}>should count 0 times</Chip>
      {f >= L(8, 0.4) && (
        <div style={{ position: 'absolute', left: X - 30, top: 740, width: 700, height: 100, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${OK}`, background: '#fff', opacity: ease(f, L(8, 0.4), 8), display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', whiteSpace: 'nowrap' }}>
          <Tex tex={T`0+12-3=9`} size={64} color={C.ink} />
          <span style={{ fontSize: 64, fontWeight: 900, color: OK, opacity: ease(f, L(8, 0.75), 8) }}>✓</span>
        </div>
      )}
    </>
  );
};

// ---------- traps ----------
const TC = [{ x: 40, y: 118 }, { x: 980, y: 118 }, { x: 40, y: 458 }, { x: 980, y: 458 }];
const TW = 880, TH = 330;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const starts = [L(0), L(1), L(3), L(4)]; // A, C, E, B
  const cur = f >= starts[3] ? 3 : f >= starts[2] ? 2 : f >= starts[1] ? 1 : 0;
  const op = (k: number) => (cur === k ? 1 : 0.45);
  const hdr = (k: number, letter: string, frac: string, s0: number, strikeAt: number) => (
    <Chip x={TC[k].x + 610} y={TC[k].y + 24} start={s0} color={RED} soft size={48}>{letter} <Strike start={strikeAt}>{frac}</Strike></Chip>
  );
  const xo = (k: number) => TC[k].x + 36;
  const yo = (k: number) => TC[k].y;
  const grp = ['123', '124', '134', '234'];
  return (
    <>
      {/* A: 1/4 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[0] ? op(0) : 0 }}>
        <Card x={TC[0].x} y={TC[0].y} w={TW} h={TH} start={starts[0]} />
        {hdr(0, 'A', '1/4', L(0, 0.05), L(0, 0.85))}
        <Kid x={xo(0) + 70} y={yo(0) + 215} k={0} num ring={L(0, 0.3)} />
        <Hold start={L(0, 0.3)}><Hat cx={xo(0) + 70} base={yo(0) + 173} color={HC[0]} num={1} /></Hold>
        <EqSplit x={xo(0) + 230} y={yo(0) + 130} size={64} parts={[[T`\dfrac{1}{4}`, L(0, 0.3)]]} />
        <Label x={xo(0) + 340} y={yo(0) + 150} center={false} size={48} start={L(0, 0.45)}>kid 1 is right</Label>
      </div>
      {/* C: 1/3 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[1] ? op(1) : 0 }}>
        <Card x={TC[1].x} y={TC[1].y} w={TW} h={TH} start={starts[1]} />
        {hdr(1, 'C', '1/3', L(1, 0.05), L(2, 0.9))}
        <EqSplit x={xo(1)} y={yo(1) + 20} size={56} parts={[[T`0+12-4`, L(1, 0.45)], [T`=8`, L(1, 0.8)]]} />
        <EqSplit x={xo(1)} y={yo(1) + 100} size={56} parts={[[T`8/24`, L(2, 0.05)], [T`=1/3`, L(2, 0.15)]]} />
        <div style={{ position: 'absolute', left: xo(1), top: yo(1) + 235, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900 }}>
          {grp.map((g, i) => (
            <span key={g} style={{ opacity: ease(f, L(2, 0.45 + 0.05 * i), 8), border: `4px solid ${VIO}`, color: VIO, borderRadius: 14, padding: '0 12px', background: '#fff' }}>{g}</span>
          ))}
          <span style={{ opacity: ease(f, L(2, 0.7), 8) }}>→</span>
          <span style={{ opacity: ease(f, L(2, 0.7), 8), border: `4px solid ${OK}`, color: OK, borderRadius: 14, padding: '0 12px', background: '#fff' }}>1234</span>
        </div>
      </div>
      {/* E: 5/8 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[2] ? op(2) : 0 }}>
        <Card x={TC[2].x} y={TC[2].y} w={TW} h={TH} start={starts[2]} />
        {hdr(2, 'E', '5/8', L(3, 0.05), L(3, 0.9))}
        <EqSplit x={xo(2)} y={yo(2) + 30} size={56} parts={[[T`5/8`, L(3, 0.1)], [W('= at least 1 right'), L(3, 0.25)]]} />
        <EqSplit x={xo(2)} y={yo(2) + 150} size={56} parts={[[T`3/8+5/8=1`, L(3, 0.65)], [W('opposite'), L(3, 0.8)]]} />
      </div>
      {/* B: 7/24 */}
      <div style={{ position: 'absolute', inset: 0, opacity: f >= starts[3] ? op(3) : 0 }}>
        <Card x={TC[3].x} y={TC[3].y} w={TW} h={TH} start={starts[3]} />
        {hdr(3, 'B', '7/24', L(4, 0.05), L(5, 0.9))}
        <EqSplit x={xo(3)} y={yo(3) + 30} size={56} parts={[[T`7/24`, L(4, 0.25)], [W('= 7 ways'), L(4, 0.6)]]} />
        <EqSplit x={xo(3)} y={yo(3) + 130} size={56} parts={[[T`n+n+n=3n`, L(5, 0.3)]]} />
        <EqSplit x={xo(3)} y={yo(3) + 225} size={56} parts={[[T`7\neq3n`, L(5, 0.75)], [W("✗"), L(5, 0.85)]]} lastColor={RED} />
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={150} center start={0} color={GRN} size={56}>Your turn!</Chip>
    <Row4 cx={960} dx={300} ky={600} hats={[1, 2, 3, 4]} hatT={[0, 0, 0, 0]} nums={0} />
    <Label x={960} y={260} start={at(scene, 0, 0.5)} size={64} weight={900} color={VIO}>exactly 1 kid right</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={165} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 290, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
      4 kids, 4 hats. What is the probability that exactly 1 kid gets their own hat?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = L(3, 0.9);
  const a = L(0, 0.15), b = L(0, 0.9);
  const j = f < L(1) ? Math.min(3, Math.max(0, Math.floor(((f - a) / (b - a)) * 4))) : 0;
  const cycHats: (number | null)[] = [null, null, null, null];
  const rings = [INF, INF, INF, INF];
  if (f >= a) { cycHats[j] = j + 1; rings[j] = a + j * 10; }
  const p1: (number | null)[] = f >= L(1, 0.3) ? [1, 3, 4, 2] : [1, null, null, null];
  const r1 = [L(0), INF, INF, INF];
  return (
    <>
      {f < L(1) ? (
        <Row4 cx={600} dx={250} ky={330} hats={cycHats} hatT={[0, 1, 2, 3].map((k) => a + k * 10)} rings={rings} slots={0} nums={0} />
      ) : (
        <>
          <Row4 cx={600} dx={250} ky={330} hats={p1} hatT={[0, L(1, 0.3), L(1, 0.3), L(1, 0.3)]} rings={r1} slots={0} nums={0} />
          <Hold start={L(1, 0.6)}><Row4 cx={600} dx={250} ky={640} hats={[1, 4, 2, 3]} hatT={[0, 0, 0, 0].map(() => L(1, 0.6))} rings={[L(1, 0.6), INF, INF, INF]} slots={0} nums={0} /></Hold>
        </>
      )}
      <Chip x={1150} y={290} start={a} color={VIO} size={64}>{`× ${f < L(1) ? j + 1 : 4}`}</Chip>
      <Chip x={1150} y={440} start={L(1, 0.35)} color={MET} soft size={48}>pass one way</Chip>
      <Chip x={1150} y={600} start={L(1, 0.65)} color={MET} soft size={48}>or the other way</Chip>
      <EqSplit x={1130} y={730} size={56} parts={[[T`4\times2=8`, L(2, 0.2)], [T`\text{ of } 24`, L(2, 0.65)]]} />
      <BigCircle x={1730} y={570} d={200} start={L(3, 0.4)}><Tex tex={T`\dfrac{1}{3}`} size={68} color="#fff" /></BigCircle>
      <Confetti x={1730} y={570} start={L(3, 0.4)} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={960} y={200} center start={L(0, 0.15)} color={GRN} size={62}>Fix one choice</Chip>
      <Chip x={960} y={330} center start={L(0, 0.4)} color={VIO} size={62}>Count what can follow</Chip>
      <Chip x={960} y={460} center start={L(0, 0.65)} color={OK} size={62}>Matching cases save work</Chip>
      <Chip x={960} y={640} center start={L(1, 0.02)} color={RED} soft size={56}>taken out twice? Add it back</Chip>
      <SignOff start={L(1, 0.5)} text="Hold on to your hat!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-list': Sol1List,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a box of four numbered hats, four kids, nobody wearing one. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['All Mixed', <span key="u" style={{ color: RED }}>Up?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 110, top: 262, width: 440, height: 18, background: '#b98a4e', borderRadius: '9px 9px 0 0' }} />
      {[0, 1, 2, 3].map((k) => <Hat key={k} cx={170 + [1, 3, 0, 2][k] * 107} base={305} color={HC[k]} num={k + 1} s={1.4} />)}
      <div style={{ position: 'absolute', left: 110, top: 290, width: 440, height: 120, background: '#d9a566', border: '5px solid #b98a4e', boxSizing: 'border-box', borderRadius: '0 0 22px 22px' }} />
      {[0, 1, 2, 3].map((k) => <Kid key={k} x={85 + k * 163} y={490} k={k} />)}
    </div>
  </ThumbFrame>
);

export type { Scene };
void VT;
