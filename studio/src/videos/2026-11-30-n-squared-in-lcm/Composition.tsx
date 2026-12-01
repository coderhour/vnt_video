import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-n-squared-in-lcm';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';

// prime-family colours, the same all video
const PC: Record<number, string> = { 2: '#0cc281', 3: '#7b61ff', 5: '#f5a524', 7: '#14b8c4', 11: '#e0569b', 13: '#64748b' };
const pcol = (v: number | string) => {
  const n = Number(v);
  if (!(n > 1)) return '#8a91a0';
  let p = 2;
  while (n % p) p++;
  return PC[p] ?? '#8a91a0';
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** Fades a whole group out at frame `at`. */
const Gate: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, a, 10);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 56, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 42, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color }}>
    {children}
  </Fade>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Pill with maths or text inside, absolutely placed. */
const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; fill?: boolean; size?: number; children: React.ReactNode; pulseAt?: [number, number] }> = ({ x, y, start, out, color = VIO, fill, size = 60, children, pulseAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const pl = pulseAt ? pulse(f, pulseAt[0], pulseAt[1]) : 0;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${(0.92 + 0.08 * o) * (1 + 0.06 * pl)})`, transformOrigin: 'left center', background: fill ? color : C.card, color: fill ? '#fff' : C.ink, border: `6px solid ${color}`, borderRadius: 26, padding: '6px 32px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

// ---------- piece tiles ----------
type Kind = 'solid' | 'ghost' | 'bad';
const tileW = (v: number | string, h: number, fs: number) => Math.max(h, String(v).length * fs * 0.6 + 34);

const TileBox: React.FC<{ v: number | string; kind?: Kind; h?: number; fs?: number; glow?: boolean }> = ({ v, kind = 'solid', h = 84, fs = 56, glow }) => {
  const col = pcol(v);
  const w = tileW(v, h, fs);
  const bg = kind === 'solid' ? col : kind === 'bad' ? RED : C.card;
  const fg = kind === 'ghost' ? col : '#fff';
  return (
    <div style={{ width: w, height: h, borderRadius: h * 0.24, background: bg, color: fg, border: kind === 'ghost' ? `5px solid ${col}` : `5px solid ${kind === 'bad' ? RED : col}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, boxShadow: glow ? `0 0 0 8px ${col}55, 0 0 36px ${col}` : '0 4px 12px rgba(30,40,80,0.12)' }}>
      {v}
    </div>
  );
};

/** A tile centred on (cx, cy); can slide to `to`, switch kind at `bad`, fade on `dimAt`. */
const T: React.FC<{ cx: number; cy: number; v: number | string; start: number; kind?: Kind; badAt?: number; to?: { x: number; y: number; at: number; dur?: number }; dimAt?: number; out?: number; h?: number; fs?: number; glow?: boolean }> = ({ cx, cy, v, start, kind = 'solid', badAt, to, dimAt, out, h = 84, fs = 56, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dimAt === undefined ? 1 : 1 - 0.6 * ease(f, dimAt, 10));
  if (o <= 0) return null;
  const m = to ? ease(f, to.at, to.dur ?? 16) : 0;
  const x = cx + (to ? (to.x - cx) * m : 0);
  const y = cy + (to ? (to.y - cy) * m : 0);
  const k: Kind = badAt !== undefined && f >= badAt ? 'bad' : kind;
  const w = tileW(v, h, fs);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, opacity: o, transform: `scale(${0.8 + 0.2 * p})` }}>
      <TileBox v={v} kind={k} h={h} fs={fs} glow={glow} />
    </div>
  );
};

// ---------- question cards ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; marks?: [number, number, number] }> = ({ x = 100, y = 130, w = 1720, size = 46, marks = [99999, 99999, 99999] }) => {
  const f = useCurrentFrame();
  const s = size + 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For each positive integer <Tex tex="n" size={s} />, let{' '}
      <Mark on={marks[0]}>
        <Tex tex="L_n = \operatorname{lcm}(1,2,\ldots,n)" size={s} />
      </Mark>
      . For how many integers <Tex tex="n" size={s} /> with{' '}
      <Mark on={marks[1]}>
        <Tex tex="1 \le n \le 150" size={s} />
      </Mark>{' '}
      is <Tex tex="L_n" size={s} /> divisible by{' '}
      <Mark on={marks[2]}>
        <Tex tex="n^2" size={s} />
      </Mark>
      ?
    </div>
  );
};

const CHOICES = ['9', '10', '11', '13', '14'];

// ---------- scenes ----------
const NumCard: React.FC<{ x: number; n: number; fac: string; pl: [number, number] }> = ({ x, n, fac, pl }) => {
  const f = useCurrentFrame();
  const p = pulse(f, pl[0], pl[1]);
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', transform: `scale(${1 + 0.04 * p})`, border: `6px solid ${p > 0.3 ? VIO : 'transparent'}`, ...fadeUp(f, -20) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <Tex tex={`${n} =`} size={84} />
        {fac.split('.').map((v) => (
          <TileBox key={v} v={v} />
        ))}
      </div>
      <div style={{ marginTop: 34, whiteSpace: 'nowrap' }}>
        <Tex tex={`${n}^2 \\mid \\operatorname{lcm}(1,\\dots,${n})\\,?`} size={56} />
      </div>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <NumCard x={100} n={30} fac="2.3.5" pl={[L(1, 0.1), L(1, 0.6)]} />
      <NumCard x={1000} n={42} fac="2.3.7" pl={[L(1, 0.1), L(1, 0.6)]} />
      <Tag x={690} y={560} start={L(1, 0.15)} color={GOLD} fill size={64}>Only one works</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard />
      <Choices x={140} y={600} start={(i) => L(0, 0.3 + 0.1 * i)} items={CHOICES.map((v) => <Tex key={v} tex={v} size={56} />)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard marks={[L(0, 0.35), L(1, 0.15), L(1, 0.35)]} />
      <Eq x={140} y={480} tex="L_6 = \operatorname{lcm}(1,2,3,4,5,6) = 60" size={64} start={L(0, 0.6)} />
      <Tag x={140} y={650} start={L(1, 0.5)} color={VIO} fill size={52}>
        <span>count the</span>
        <Tex tex="n" size={54} color="#fff" />
        <span>with</span>
        <Tex tex="n^2 \mid L_n" size={54} color="#fff" />
      </Tag>
    </>
  );
};

const makePause = (which: 1 | 2): SceneComponent => ({ scene }) => (
  <>
    {which === 1 ? (
      <>
        <QCard x={100} y={150} w={1150} size={40} />
        <Choices x={120} y={600} start={() => 0} items={CHOICES.map((v) => <Tex key={v} tex={v} size={52} />)} />
      </>
    ) : (
      <div style={{ position: 'absolute', left: 100, top: 220, width: 1150, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '36px 44px', fontSize: 54, fontWeight: 700, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
        Same <Tex tex="L_n" size={58} />. How many <Tex tex="n" size={58} /> with{' '}
        <span style={{ whiteSpace: 'nowrap' }}>
          <Tex tex="151 \le n \le 200" size={58} />
        </span>{' '}
        have{' '}
        <span style={{ whiteSpace: 'nowrap' }}>
          <Tex tex="n^2 \mid L_n" size={58} />
        </span>
        ?
      </div>
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const Inside: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const shelf: [number, number, number][] = [
    [16, 410, 0.7],
    [27, 525, 0.78],
    [25, 640, 0.86],
    [7, 740, 0.9],
    [11, 840, 0.92],
    [13, 950, 0.94],
    [17, 1060, 0.96],
    [19, 1170, 0.97],
    [23, 1280, 0.98],
    [29, 1390, 0.99],
  ];
  return (
    <>
      <Eq x={120} y={130} tex="L_n = \operatorname{lcm}(1,\dots,n) = 2^{?} \cdot 3^{?} \cdot 5^{?} \cdots" size={60} start={L(0, 0.2)} />
      <Tag x={120} y={196} start={L(1, 0.0)} color={VIO} fill size={52}>n = 30</Tag>
      {/* powers of 2 */}
      <Note x={120} y={262} start={L(1, 0.4)} size={42}>powers of 2</Note>
      {[2, 4, 8, 16].map((v, i) => (
        <T key={v} v={v} cx={520 + i * 120} cy={290} start={L(2, 0.08 + 0.12 * i)} dimAt={L(3, 0.35) } />
      ))}
      <T v={16} cx={880} cy={290} start={L(2, 0.08 + 0.36)} glow />
      <T v={32} cx={1010} cy={290} start={L(2, 0.68)} kind="bad" />
      <Eq x={1085} y={262} tex="> 30" size={56} color={RED} start={L(2, 0.78)} />
      <Fade start={L(3, 0.45)} style={{ left: 1300, top: 250, border: `6px solid ${GREEN}`, borderRadius: 22, padding: '4px 26px', background: 'rgba(33,196,93,0.12)' }}>
        <Tex tex="\text{inside } L_{30}\text{: } 16" size={50} />
      </Fade>
      {/* powers of 3 and 5 */}
      <Note x={120} y={412} start={L(4, 0.0)} size={42}>powers of 3</Note>
      <T v={3} cx={520} cy={440} start={L(4, 0.05)} />
      <T v={9} cx={640} cy={440} start={L(4, 0.15)} />
      <T v={27} cx={770} cy={440} start={L(4, 0.25)} />
      <T v={81} cx={910} cy={440} start={L(4, 0.34)} kind="bad" />
      <Eq x={985} y={412} tex="> 30" size={56} color={RED} start={L(4, 0.38)} />
      <Note x={1250} y={412} start={L(4, 0.5)} size={42}>powers of 5</Note>
      <T v={5} cx={1570} cy={440} start={L(4, 0.55)} />
      <T v={25} cx={1690} cy={440} start={L(4, 0.68)} />
      {/* the shelf */}
      <Eq x={120} y={568} tex="L_{30} =" size={56} start={L(4, 0.7)} />
      {shelf.map(([v, cx, p]) => (
        <T key={v} v={v} cx={cx} cy={600} start={L(4, p)} h={78} fs={52} />
      ))}
      {/* rule */}
      <Fade start={L(5, 0.25)} style={{ left: 120, top: 700, border: `6px solid ${VIO}`, borderRadius: 26, padding: '12px 36px', background: C.card, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex="\text{power of } p \text{ in } L_n = \text{biggest power of } p \text{ that is} \le n" size={46} />
      </Fade>
    </>
  );
};

const Test: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const SX = [560, 780, 1000, 1220]; // slot centres
  const out30 = L(2, 0.0);
  const out42 = L(4, 0.0);
  return (
    <>
      {/* ---- 30 ---- */}
      <Gate at={out30}>
        <Eq x={120} y={160} tex="30^2 =" size={64} start={L(0, 0.1)} />
        <T v={4} cx={SX[0]} cy={200} start={L(0, 0.35)} to={{ x: SX[0], y: 400, at: L(1, 0.12) }} />
        <T v={9} cx={SX[1]} cy={200} start={L(0, 0.55)} to={{ x: SX[1], y: 400, at: L(1, 0.4) }} />
        <T v={25} cx={SX[2]} cy={200} start={L(0, 0.75)} to={{ x: SX[2], y: 400, at: L(1, 0.62) }} />
        <Eq x={120} y={490} tex="L_{30}:" size={56} start={L(1, 0.0)} />
        <T v={16} cx={SX[0]} cy={520} start={L(1, 0.0)} kind="ghost" />
        <T v={27} cx={SX[1]} cy={520} start={L(1, 0.05)} kind="ghost" />
        <T v={25} cx={SX[2]} cy={520} start={L(1, 0.1)} kind="ghost" />
        <Eq x={1130} y={492} tex="7 \cdot 11 \cdots" size={50} start={L(1, 0.15)} color={C.muted} />
        <Mk x={SX[0]} y={620} ok start={L(1, 0.3)} />
        <Mk x={SX[1]} y={620} ok start={L(1, 0.55)} />
        <Mk x={SX[2]} y={620} ok start={L(1, 0.75)} />
        <Tag x={1400} y={150} start={L(1, 0.88)} color={GREEN} fill size={56}>30 works!</Tag>
      </Gate>
      <Chime start={L(1, 0.9)} />
      {/* ---- 42 ---- */}
      <Gate at={out42}>
        <Eq x={120} y={160} tex="42^2 =" size={64} start={L(2, 0.1)} />
        <T v={4} cx={SX[0]} cy={200} start={L(2, 0.4)} to={{ x: SX[0], y: 400, at: L(3, 0.0) }} />
        <T v={9} cx={SX[1]} cy={200} start={L(2, 0.6)} to={{ x: SX[1], y: 400, at: L(3, 0.1) }} />
        <T v={49} cx={SX[3]} cy={200} start={L(2, 0.8)} to={{ x: SX[3], y: 400, at: L(3, 0.35) }} badAt={L(3, 0.5)} />
        <Eq x={120} y={490} tex="L_{42}:" size={56} start={L(2, 0.0)} />
        <T v={32} cx={SX[0]} cy={520} start={L(2, 0.15)} kind="ghost" />
        <T v={27} cx={SX[1]} cy={520} start={L(2, 0.2)} kind="ghost" />
        <T v={25} cx={SX[2]} cy={520} start={L(2, 0.25)} kind="ghost" />
        <T v={7} cx={SX[3]} cy={520} start={L(2, 0.3)} kind="ghost" />
        <Eq x={1300} y={492} tex="\cdots" size={50} start={L(2, 0.35)} color={C.muted} />
        <Mk x={SX[0]} y={620} ok start={L(3, 0.2)} />
        <Mk x={SX[1]} y={620} ok start={L(3, 0.3)} />
        <Mk x={SX[3]} y={620} ok={false} start={L(3, 0.7)} />
        <Eq x={1330} y={372} tex="49 > 42" size={60} color={RED} start={L(3, 0.55)} />
        <Note x={SX[3] - 130} y={668} start={L(3, 0.75)} size={40}>only one 7</Note>
      </Gate>
      {/* ---- result ---- */}
      <Fade start={L(4, 0.15)} style={{ left: 330, top: 300 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: C.card, border: `8px solid ${GREEN}`, borderRadius: 36, padding: '16px 56px', fontSize: 130, fontWeight: 900, boxShadow: '0 12px 36px rgba(33,196,93,0.18)' }}>
          30 <span style={{ color: GREEN }}>✓</span>
        </div>
      </Fade>
      <Fade start={L(4, 0.45)} style={{ left: 1000, top: 300 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: C.card, border: `8px solid ${RED}`, borderRadius: 36, padding: '16px 56px', fontSize: 130, fontWeight: 900, boxShadow: '0 12px 36px rgba(239,67,67,0.18)' }}>
          42 <span style={{ color: RED }}>✗</span>
        </div>
      </Fade>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const chips: [number, number, number][] = [
    [4, 16, 0.4],
    [3, 9, 0.55],
    [5, 25, 0.7],
  ];
  return (
    <>
      <Eq x={120} y={160} tex="60 =" size={72} start={L(0, 0.15)} />
      <T v={4} cx={440} cy={200} start={L(0, 0.4)} />
      <Eq x={505} y={165} tex="\times" size={60} start={L(0, 0.55)} color={C.muted} />
      <T v={3} cx={620} cy={200} start={L(0, 0.6)} />
      <Eq x={685} y={165} tex="\times" size={60} start={L(0, 0.75)} color={C.muted} />
      <T v={5} cx={800} cy={200} start={L(0, 0.8)} />
      <Fade start={L(1, 0.1)} style={{ left: 120, top: 330, border: `6px solid ${VIO}`, borderRadius: 26, padding: '12px 40px', background: C.card, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <Tex tex="n \text{ passes} \iff \text{every piece}^2 \le n" size={64} />
      </Fade>
      {chips.map(([v, sq, p], i) => (
        <Fade key={v} start={L(1, p)} style={{ left: 120 + i * 580, top: 540, display: 'flex', alignItems: 'center', gap: 18, background: C.card, border: `5px solid ${pcol(v)}`, borderRadius: 24, padding: '10px 26px' }}>
          <Tex tex={`${v}^2 = ${sq} \\le 60`} size={54} />
          <svg width={50} height={50} viewBox="0 0 54 54">
            <circle cx={27} cy={27} r={27} fill={GREEN} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Fade>
      ))}
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <T v={8} cx={200} cy={185} start={L(0, 0.3)} />
      <Eq x={290} y={152} tex="8^2 = 64 > 8" size={64} color={RED} start={L(0, 0.6)} />
      <Mk x={820} y={185} ok={false} start={L(0, 0.85)} />
      <Eq x={120} y={310} tex="12 =" size={64} start={L(1, 0.1)} />
      <T v={3} cx={340} cy={345} start={L(1, 0.15)} />
      <Eq x={400} y={312} tex="\times" size={52} start={L(1, 0.2)} color={C.muted} />
      <T v={4} cx={500} cy={345} start={L(1, 0.25)} />
      <Eq x={600} y={312} tex="4 \cdot 4 = 16 > 3 \cdot 4 = 12" size={60} color={RED} start={L(1, 0.55)} />
      <Note x={600} y={392} start={L(1, 0.75)} size={38}>bigger × bigger beats bigger × smaller (= n)</Note>
      <Fade start={L(2, 0.25)} style={{ left: 120, top: 480, background: GREEN, color: '#fff', borderRadius: 26, padding: '12px 40px', fontSize: 60, fontWeight: 900 }}>
        <Tex tex="n > 1" size={60} color="#fff" /> needs 3 different primes
      </Fade>
      <T v={2} cx={170} cy={680} start={L(3, 0.2)} />
      <Eq x={235} y={648} tex="\times" size={48} start={L(3, 0.25)} color={C.muted} />
      <T v={3} cx={330} cy={680} start={L(3, 0.3)} />
      <Eq x={395} y={648} tex="\times" size={48} start={L(3, 0.35)} color={C.muted} />
      <T v={5} cx={490} cy={680} start={L(3, 0.4)} />
      <Eq x={555} y={648} tex="\times" size={48} start={L(3, 0.45)} color={C.muted} />
      <T v={7} cx={650} cy={680} start={L(3, 0.5)} />
      <Eq x={730} y={645} tex="= 210 > 150" size={64} color={RED} start={L(3, 0.65)} />
    </>
  );
};

// ---- the list of 19 ----
const NUMS = [30, 42, 60, 66, 70, 78, 84, 90, 102, 105, 110, 114, 120, 126, 130, 132, 138, 140, 150];
const piecesOf = (n: number) => {
  const out: number[] = [];
  let m = n;
  for (let p = 2; m > 1; p++) {
    if (m % p === 0) {
      let q = 1;
      while (m % p === 0) {
        q *= p;
        m /= p;
      }
      out.push(q);
    }
  }
  return out;
};
const BAD: Record<number, number> = { 42: 7, 66: 11, 78: 13, 102: 17, 110: 11, 114: 19, 130: 13, 138: 23, 150: 25 };

const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const failList = Object.keys(BAD).map(Number);
  const passList = [30, 60, 70, 84, 90, 105, 120, 126, 132, 140];
  const passAt = (n: number) => {
    const k = passList.indexOf(n);
    return k < 6 ? L(3, 0.32 + 0.115 * k) : L(4, 0.05 + 0.25 * (k - 6));
  };
  const passed = passList.filter((n) => f >= passAt(n)).length;
  const ans = L(6, 0.55);
  return (
    <>
      {NUMS.map((n, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 100 + col * 350;
        const y = 130 + row * 150;
        const start = L(0, 0.2 + 0.04 * i);
        const fi = failList.indexOf(n);
        const failAt = fi >= 0 ? L(2, 0.12 + 0.095 * fi) : 1e9;
        const pa = passList.includes(n) ? passAt(n) : 1e9;
        const isFail = f >= failAt;
        const isPass = f >= pa;
        const o = ease(f, start, 10);
        const bc = isFail ? RED : isPass ? GREEN : C.line;
        const bg = isFail ? 'rgba(239,67,67,0.10)' : isPass ? 'rgba(33,196,93,0.14)' : C.card;
        if (o <= 0) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 330, height: 142, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `5px solid ${bc}`, opacity: o, transform: `scale(${0.85 + 0.15 * o})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <div style={{ position: 'absolute', left: 16, top: 4, fontSize: 46, fontWeight: 900, color: isFail ? RED : C.ink }}>{n}</div>
            {isPass && <div style={{ position: 'absolute', right: 14, top: 4, fontSize: 48, fontWeight: 900, color: GREEN }}>✓</div>}
            {isFail && <div style={{ position: 'absolute', right: 14, top: 4, fontSize: 48, fontWeight: 900, color: RED }}>✗</div>}
            <div style={{ position: 'absolute', left: 12, top: 64, display: 'flex', gap: 8 }}>
              {piecesOf(n).map((v) => {
                const big = isFail && v === BAD[n] ? 'bad' : 'solid';
                return (
                  <div key={v} style={{ position: 'relative' }}>
                    <TileBox v={v} h={64} fs={48} kind={big} />
                    {big === 'bad' && <div style={{ position: 'absolute', left: -8, top: -8, right: -8, bottom: -8, borderRadius: 20, border: `5px solid ${RED}` }} />}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {/* counters */}
      <Tag x={100} y={770} start={L(1, 0.15)} color={VIO} size={40}>19 numbers</Tag>
      <Tag x={430} y={770} start={L(2, 0.95)} color={RED} size={40}>9 fail</Tag>
      {passed > 0 && (
        <Tag x={660} y={770} start={passAt(30)} color={GREEN} size={40}>
          {passed} pass
        </Tag>
      )}
      <Fade start={L(5, 0.3)} style={{ left: 940, top: 760, display: 'flex', alignItems: 'center', gap: 16 }}>
        <TileBox v={1} h={70} fs={46} />
        <span style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>n = 1</span>
      </Fade>
      <Eq x={1230} y={760} tex="10 + 1 = 11" size={64} start={L(6, 0.15)} color={GREEN} />
      <Answer x={1760} y={790} value="C" start={ans} chime={CHIME} />
      <Fade start={ans + 8} style={{ left: 1160, top: 850, fontSize: 54, fontWeight: 900, color: GREEN }}>
        Choice C: 11
      </Fade>
    </>
  );
};

// ---- Solution 2 ----
const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const a = (9 * ease(f, L(2, 0.35), 24) * Math.PI) / 180;
  const cx0 = 620;
  const cy0 = 610;
  const half = 400;
  const t = Math.tan(a);
  const yAt = (x: number) => cy0 + (x - cx0) * t;
  const Lx = cx0 - half * Math.cos(a);
  const Ly = cy0 - half * Math.sin(a);
  const Rx = cx0 + half * Math.cos(a);
  const Ry = cy0 + half * Math.sin(a);
  const on = ease(f, L(0, 0.2), 12);
  const lcx = 320;
  const rcx1 = 860;
  const rcx2 = 990;
  return (
    <>
      <Eq x={120} y={140} tex="q^2 \le n \iff q \le \dfrac{n}{q}" size={72} start={L(1, 0.4)} />
      <Note x={920} y={168} start={L(1, 0.6)} size={42}>q = biggest piece, n ÷ q = the rest</Note>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: on, pointerEvents: 'none' }}>
        <path d={`M${cx0} ${cy0 + 8} L${cx0 - 60} ${cy0 + 130} L${cx0 + 60} ${cy0 + 130} Z`} fill="#b8bfce" />
        <line x1={Lx} y1={Ly} x2={Rx} y2={Ry} stroke="#8a91a0" strokeWidth={20} strokeLinecap="round" />
        <circle cx={cx0} cy={cy0} r={16} fill="#5b6275" />
      </svg>
      <T v={5} cx={lcx} cy={yAt(lcx) - 56} start={L(0, 0.35)} />
      <T v={4} cx={rcx1} cy={yAt(rcx1) - 56} start={L(0, 0.55)} />
      <Fade start={L(0, 0.6)} style={{ left: 0, top: 0, width: 1920, height: 0 }}>
        <span style={{ position: 'absolute', left: (rcx1 + rcx2) / 2 - 20, top: yAt((rcx1 + rcx2) / 2) - 100, fontSize: 56, fontWeight: 900, color: C.muted }}>×</span>
      </Fade>
      <T v={3} cx={rcx2} cy={yAt(rcx2) - 56} start={L(0, 0.65)} />
      <Note x={lcx - 135} y={770} start={L(0, 0.4)} size={40}>biggest piece</Note>
      <Note x={rcx1 - 100} y={770} start={L(0, 0.7)} size={40}>the other pieces, multiplied</Note>
      <Eq x={1200} y={330} tex="60 = 4 \times 3 \times 5" size={60} start={L(1, 0.7)} />
      <Eq x={1200} y={470} tex="5 \le 4 \cdot 3 = 12" size={68} start={L(2, 0.5)} color={GREEN} />
      <Mk x={1750} y={500} ok start={L(2, 0.75)} />
      <Note x={1200} y={590} start={L(2, 0.8)} size={42} color={GREEN}>the 12 side is heavier: 60 passes</Note>
    </>
  );
};

const Cell: React.FC<{ x: number; y: number; n: number; sub: string; kind: 'ok' | 'bad' | 'plain'; start: number; w?: number }> = ({ x, y, n, sub, kind, start, w = 250 }) => {
  const bc = kind === 'ok' ? GREEN : kind === 'bad' ? RED : C.line;
  return (
    <Fade start={start} style={{ left: x, top: y }}>
      <div style={{ width: w, height: 112, boxSizing: 'border-box', borderRadius: 22, background: kind === 'ok' ? 'rgba(33,196,93,0.14)' : kind === 'bad' ? 'rgba(239,67,67,0.10)' : C.card, border: `5px solid ${bc}`, textAlign: 'center', paddingTop: 2 }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: kind === 'bad' ? RED : C.ink, lineHeight: 1.05 }}>{n}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: kind === 'bad' ? RED : C.muted, lineHeight: 1.05 }}>{sub}</div>
      </div>
    </Fade>
  );
};

const CountDot: React.FC<{ x: number; y: number; v: number; start: number; out?: number }> = ({ x, y, v, start, out }) => (
  <Fade start={start} out={out} style={{ left: x - 48, top: y - 48 }}>
    <div style={{ width: 96, height: 96, borderRadius: '50%', background: v === 0 ? '#8a91a0' : GREEN, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
  </Fade>
);

const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const gate = L(7, 0.0);
  const r5: [number, string, 'ok' | 'bad', number][] = [
    [30, '5 vs 6', 'ok', 0.05],
    [60, '5 vs 12', 'ok', 0.2],
    [90, '9 vs 10', 'ok', 0.35],
    [120, '8 vs 15', 'ok', 0.5],
    [150, '25 vs 6', 'bad', 0.72],
  ];
  const rests: [number, number | null][] = [
    [6, null],
    [10, 70],
    [12, 84],
    [15, 105],
    [18, 126],
    [20, 140],
  ];
  return (
    <>
      <Gate at={gate}>
        {/* row 5 */}
        <T v={5} cx={150} cy={185} start={L(0, 0.45)} />
        <Note x={260} y={158} start={L(0, 0.6)} out={L(1, 0.0)} size={46}>multiples of 30</Note>
        {r5.map(([n, sub, k, p], i) => (
          <Cell key={n} x={260 + i * 275} y={125} n={n} sub={sub} kind={k} start={L(1, p)} />
        ))}
        <CountDot x={1700} y={185} v={4} start={L(1, 0.92)} />
        {/* row 7 */}
        <T v={7} cx={150} cy={315} start={L(2, 0.05)} />
        <Eq x={260} y={282} tex="7 \le \text{rest} \le 21" size={56} start={L(2, 0.3)} />
        <Eq x={800} y={286} tex="7 \times 21 = 147 \le 150" size={48} start={L(2, 0.65)} color={C.muted} />
        {rests.map(([r, n], i) => (
          <Fade key={r} start={L(3, 0.1 + 0.12 * i)} style={{ left: 260 + i * 160, top: 370 }}>
            <div style={{ position: 'relative', width: 145, height: 128, boxSizing: 'border-box', borderRadius: 22, background: n === null ? (f >= L(3, 0.85) ? 'rgba(239,67,67,0.10)' : C.card) : f >= L(4, 0.05 + 0.15 * (i - 1)) ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${n === null ? (f >= L(3, 0.85) ? RED : C.line) : f >= L(4, 0.05 + 0.15 * (i - 1)) ? GREEN : C.line}`, textAlign: 'center', paddingTop: 4 }}>
              <div style={{ fontSize: 46, fontWeight: 900, color: n === null && f >= L(3, 0.85) ? RED : C.ink, lineHeight: 1.15 }}>{r}</div>
              <div style={{ fontSize: 42, fontWeight: 900, color: GREEN, opacity: n === null ? 0 : ease(f, L(4, 0.05 + 0.15 * (i - 1)), 8) }}>{n === null ? '' : `→ ${n}`}</div>
              {n === null && <div style={{ position: 'absolute', left: 10, top: 28, height: 8, width: `calc(${ease(f, L(3, 0.85), 10) * 100}% - 20px)`, background: RED, borderRadius: 4, transform: 'rotate(-6deg)' }} />}
            </div>
          </Fade>
        ))}
        <Note x={1260} y={395} start={L(3, 0.9)} size={40} color={RED}>6 is too small</Note>
        <Eq x={1240} y={470} tex="126 = 2 \cdot 9 \cdot 7:\; 9 \le 14" size={48} start={L(4, 0.7)} color={GREEN} />
        <CountDot x={1740} y={330} v={5} start={L(4, 0.92)} />
        {/* row 11 */}
        <T v={11} cx={150} cy={610} start={L(5, 0.05)} />
        <Eq x={260} y={560} tex="11 \le \text{rest} \le 13" size={52} start={L(5, 0.2)} />
        <Eq x={260} y={632} tex="11 \times 13 = 143 \le 150" size={48} start={L(5, 0.45)} color={C.muted} />
        <Eq x={260} y={690} tex="11 \times 14 = 154 > 150" size={48} start={L(5, 0.55)} color={C.muted} />
        <Cell x={1330} y={565} n={132} sub="11 vs 12" kind="ok" start={L(5, 0.78)} />
        <CountDot x={1740} y={610} v={1} start={L(5, 0.95)} />
        {/* row 13 */}
        <T v={13} cx={150} cy={800} start={L(6, 0.05)} />
        <Eq x={260} y={768} tex="13 \times 13 = 169 > 150" size={56} start={L(6, 0.3)} color={RED} />
        <CountDot x={1740} y={800} v={0} start={L(6, 0.85)} />
      </Gate>
      <Eq x={420} y={230} tex="4 + 5 + 1 + 1 = 11" size={120} start={L(7, 0.25)} />
      <Note x={420} y={440} start={L(7, 0.5)} size={46}>biggest prime 5, 7, 11 — and n = 1</Note>
      <Fade start={L(8, 0.3)} style={{ left: 330, top: 600, border: `6px solid ${GREEN}`, borderRadius: 28, padding: '16px 44px', background: C.card, fontSize: 58, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        Long list? Sort by the biggest prime.
      </Fade>
    </>
  );
};

// ---- traps ----
const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; head: string; children: React.ReactNode }> = ({ x, y, w, h, start, head, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 8px 30px rgba(239,67,67,0.15)', opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: -26, background: RED, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}>{head}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const RX = 980;
  const RW = 880;
  const RH = 165;
  const ry = (i: number) => 130 + i * 182;
  const sneak: [number, string, string, number][] = [
    [42, '7^2 = 49 < 150', '49 > 42', 0.1],
    [66, '11^2 = 121 < 150', '121 > 66', 0.4],
    [110, '11^2 = 121 < 150', '121 > 110', 0.7],
  ];
  return (
    <>
      <TrapCard x={RX} y={ry(0)} w={RW} h={RH} start={L(0, 0.0)} head="Forgot n = 1">
        <Eq x={36} y={52} tex="11 - 1 = 10" size={58} start={L(0, 0.45)} color={RED} />
        <Fade start={L(0, 0.7)} style={{ left: 640, top: 52, fontSize: 56, fontWeight: 900, color: RED }}>→ B</Fade>
      </TrapCard>
      <TrapCard x={80} y={150} w={860} h={690} start={L(1, 0.0)} head="Tested against 150, not n">
        <Eq x={40} y={60} tex="\text{piece}^2 \le 150\;?" size={60} start={L(1, 0.4)} color={RED} />
        <Note x={40} y={140} start={L(1, 0.65)} size={40} color={GREEN}>should be: piece² ≤ n</Note>
        {sneak.map(([n, a, b, p], i) => (
          <Fade key={n} start={L(2, p)} style={{ left: 40, top: 225 + i * 130, display: 'flex', alignItems: 'center', gap: 26 }}>
            <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 20px', fontSize: 52, fontWeight: 900, minWidth: 130, textAlign: 'center' }}>{n}</div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <Tex tex={a} size={46} />
              <Tex tex={'\\text{but } ' + b} size={46} color={RED} />
            </div>
          </Fade>
        ))}
        <Note x={40} y={615} start={L(2, 0.88)} size={40} color={RED}>so 42, 66 and 110 sneak in</Note>
      </TrapCard>
      <TrapCard x={RX} y={ry(1)} w={RW} h={RH} start={L(3, 0.0)} head="Trap 2 adds 3 extra">
        <Eq x={36} y={52} tex="11 + 3 = 14" size={58} start={L(3, 0.35)} color={RED} />
        <Fade start={L(3, 0.7)} style={{ left: 640, top: 52, fontSize: 56, fontWeight: 900, color: RED }}>→ E</Fade>
      </TrapCard>
      <TrapCard x={RX} y={ry(2)} w={RW} h={RH} start={L(4, 0.0)} head="Both mistakes">
        <Eq x={36} y={52} tex="14 - 1 = 13" size={58} start={L(4, 0.35)} color={RED} />
        <Fade start={L(4, 0.7)} style={{ left: 640, top: 52, fontSize: 56, fontWeight: 900, color: RED }}>→ D</Fade>
      </TrapCard>
      <TrapCard x={RX} y={ry(3)} w={RW} h={RH} start={L(5, 0.0)} head="Dropped n = 1, missed 132">
        <Eq x={36} y={52} tex="11 - 1 - 1 = 9" size={58} start={L(5, 0.4)} color={RED} />
        <Fade start={L(5, 0.7)} style={{ left: 640, top: 52, fontSize: 56, fontWeight: 900, color: RED }}>→ A</Fade>
      </TrapCard>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.15)} style={{ left: 160, top: 220, background: C.card, border: `6px solid ${VIO}`, borderRadius: 36, padding: '40px 60px', boxShadow: '0 12px 36px rgba(30,40,80,0.10)', fontSize: 70, fontWeight: 800, lineHeight: 1.7 }}>
        <div>
          Same <Tex tex="L_n" size={78} />.
        </div>
        <div>
          How many <Tex tex="n" size={78} /> with <Tex tex="151 \le n \le 200" size={78} />?
        </div>
      </Fade>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ans = L(4, 0.62);
  const row = (i: number) => 140 + i * 125;
  const items: [number, string, number, number][] = [
    // [row, tex, line, p]
    [2, '154 = 2 \\cdot 7 \\cdot 11', 2, 0.1],
    [2, '165 = 3 \\cdot 5 \\cdot 11', 2, 0.4],
    [2, '198 = 2 \\cdot 9 \\cdot 11', 2, 0.7],
    [3, '182 = 2 \\cdot 7 \\cdot 13', 3, 0.1],
    [3, '195 = 3 \\cdot 5 \\cdot 13', 3, 0.55],
  ];
  return (
    <>
      <T v={5} cx={150} cy={row(0) + 36} start={L(0, 0.0)} />
      <Cell x={260} y={row(0)} n={180} sub="9 vs 20" kind="ok" start={L(0, 0.3)} />
      <Eq x={540} y={row(0) + 12} tex="180 = 4 \cdot 9 \cdot 5" size={50} start={L(0, 0.5)} />
      <CountDot x={1540} y={row(0) + 50} v={1} start={L(0, 0.9)} />
      <T v={7} cx={150} cy={row(1) + 36} start={L(1, 0.0)} />
      <Cell x={260} y={row(1)} n={168} sub="8 vs 21" kind="ok" start={L(1, 0.35)} />
      <Eq x={540} y={row(1) + 12} tex="168 = 8 \cdot 3 \cdot 7" size={50} start={L(1, 0.55)} />
      <CountDot x={1540} y={row(1) + 50} v={1} start={L(1, 0.92)} />
      <T v={11} cx={150} cy={row(2) + 36} start={L(2, 0.0)} />
      <T v={13} cx={150} cy={row(3) + 36} start={L(3, 0.0)} />
      {items.map(([r, tex, ln, p], i) => (
        <Fade key={i} start={L(ln, p)} style={{ left: 260 + (i < 3 ? i : i - 3) * 400, top: row(r) + 12, background: C.card, border: `5px solid ${GREEN}`, borderRadius: 22, padding: '8px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <Tex tex={tex} size={42} />
        </Fade>
      ))}
      <CountDot x={1540} y={row(2) + 50} v={3} start={L(2, 0.92)} />
      <CountDot x={1540} y={row(3) + 50} v={2} start={L(3, 0.92)} />
      <T v={17} cx={150} cy={row(4) + 36} start={L(4, 0.0)} />
      <Eq x={260} y={row(4) + 8} tex="17 \times 17 = 289 > 200" size={52} start={L(4, 0.15)} color={RED} />
      <CountDot x={1540} y={row(4) + 50} v={0} start={L(4, 0.35)} />
      <Eq x={880} y={row(4) + 4} tex="1 + 1 + 3 + 2 = 7" size={60} start={L(4, 0.5)} color={GREEN} />
      <Answer x={1770} y={330} value="7" start={ans} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.15)} style={{ left: 120, top: 190, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '24px 44px', background: C.card, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <div style={{ fontSize: 50, fontWeight: 800, marginBottom: 10 }}>Square every prime-power piece of n.</div>
        <Tex tex="\text{each piece}^2 \le n \iff n^2 \mid L_n" size={68} />
      </Fade>
      <Fade start={L(0, 0.55)} style={{ left: 380, top: 500, display: 'flex', gap: 80 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `6px solid ${GREEN}`, borderRadius: 28, padding: '10px 40px', fontSize: 90, fontWeight: 900 }}>
          30 <span style={{ color: GREEN }}>✓</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '10px 40px', fontSize: 90, fontWeight: 900 }}>
          42 <span style={{ color: RED }}>✗</span>
        </div>
      </Fade>
      <SignOff start={L(1, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(1),
  'sol1-inside': Inside,
  'sol1-test': Test,
  'sol1-rule': Rule,
  'sol1-three': Three,
  'sol1-list': List,
  'sol2-balance': Balance,
  'sol2-sort': Sort,
  traps: Traps,
  variant: Variant,
  try2: makePause(2),
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: two tile stacks, no answer, no check.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['30 or', '42?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div style={{ display: 'flex', gap: 70, marginTop: 10 }}>
        {[
          { n: 30, ps: [2, 3, 5] },
          { n: 42, ps: [2, 3, 7] },
        ].map(({ n, ps }) => (
          <div key={n} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1 }}>{n}</div>
            {ps.map((p) => (
              <TileBox key={p} v={p} h={104} fs={72}  />
            ))}
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
