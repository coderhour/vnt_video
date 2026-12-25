import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Badge, Card, Chime, Fx, NEVER, Pl, RED, Row, SLATE, SLUG, Say, TICK } from './parts';

export { SLUG };

const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const PUR = C.violet;
const GRN = C.primary;
const OK = C.green;
const INK = C.ink;
const tc = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const box = (hex: string, s: string) => `\\fcolorbox{${hex}}{#f6f7fb}{$${s}$}`;

// ---------- machine row ----------
const BX = [560, 960, 1360];
const SX = [300, 760, 1160, 1620];
type SV = [string, number, string?][]; // [tex, from, colour]
const Slot: React.FC<{ cx: number; y: number; vals: SV; w?: number; size?: number }> = ({ cx, y, vals, w = 170, size = 64 }) => {
  const f = useCurrentFrame();
  const cur = [...vals].reverse().find((v) => v[1] <= f);
  if (!cur) return null;
  const isQ = cur[0] === '?';
  const o = ease(f, cur[1], 8);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y - 50, width: w, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `5px ${isQ ? 'dashed' : 'solid'} ${isQ ? '#c5c9d6' : C.line}`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={cur[0]} size={size} color={cur[2] ?? INK} />
    </div>
  );
};
const FBox: React.FC<{ cx: number; y: number; litAt?: number; w?: number; h?: number; size?: number; children?: React.ReactNode }> = ({ cx, y, litAt = NEVER, w = 180, h = 140, size = 84, children }) => {
  const f = useCurrentFrame();
  const l = ease(f, litAt, 10);
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 28, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, boxShadow: l > 0 ? `0 0 0 ${10 * l}px rgba(12,194,129,0.28), 0 10px 26px rgba(12,194,129,0.35)` : '0 8px 20px rgba(12,194,129,0.25)', transform: `scale(${1 + 0.06 * l})` }}>
      {children ?? 'f'}
    </div>
  );
};
const Pipe: React.FC<{ y: number; color?: string; x0?: number; x1?: number }> = ({ y, color = '#cfd3df', x0 = 200, x1 = 1740 }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
    <line x1={x0} y1={y} x2={x1} y2={y} stroke={color} strokeWidth={10} strokeLinecap="round" />
    <path d={`M${x1 - 26} ${y - 22} L${x1 + 4} ${y} L${x1 - 26} ${y + 22}`} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const MRow: React.FC<{ y?: number; sc?: number; dy?: number; start?: number; out?: number; slots: SV[]; lit?: (i: number) => number; showBoxes?: boolean }> = ({ y = 430, sc = 1, dy = 0, start = -100, out, slots, lit = () => NEVER }) => (
  <Fx start={start} out={out}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${dy}px) scale(${sc})`, transformOrigin: `960px ${y}px` }}>
      <Pipe y={y} />
      {BX.map((x, i) => <FBox key={i} cx={x} y={y} litAt={lit(i)} />)}
      {SX.map((x, i) => <Slot key={i} cx={x} y={y} vals={slots[i]} />)}
    </div>
  </Fx>
);
const Q: SV = [['?', -100, C.muted]];
const Ring: React.FC<{ cx: number; cy: number; w: number; h: number; color?: string; start: number; out?: number }> = ({ cx, cy, w, h, color = PUR, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0.01) return null;
  const pulse = 1 + 0.04 * Math.sin((f - start) / 3);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 30, border: `7px solid ${color}`, boxSizing: 'border-box', opacity: o, transform: `scale(${pulse})` }} />;
};
const hlStyle = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '0 8px' });
const HlTex: React.FC<{ tex: string; at: number; size?: number }> = ({ tex, at: a, size = 60 }) => {
  const f = useCurrentFrame();
  return <span style={hlStyle(ease(f, a, 18))}><Tex tex={tex} size={size} /></span>;
};
const HlText: React.FC<{ at: number; children: React.ReactNode }> = ({ at: a, children }) => {
  const f = useCurrentFrame();
  return <span style={{ ...hlStyle(ease(f, a, 18)), fontWeight: 900 }}>{children}</span>;
};
const CHS = ['-8', '-4', '-2', '0', '2'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28 }}>
      {CHS.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: 290, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: 60, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <span style={{ color: C.muted, fontSize: 38 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={60} />
        </div>
      ))}
    </div>
  );
};
const Arrow: React.FC<{ x0: number; x1: number; y: number; color: string; start: number; out?: number }> = ({ x0, x1, y, color, start, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  if (p <= 0 || o <= 0.01) return null;
  const e = x0 + (x1 - x0) * p;
  const d = Math.sign(x1 - x0);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <line x1={x0} y1={y} x2={e} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
      <path d={`M${e - d * 26} ${y - 22} L${e} ${y} L${e - d * 26} ${y + 22}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- question card (try pauses, variant) ----------
const QCard: React.FC<{ fn: string; rhs: string; n: number; start?: number }> = ({ fn, rhs, n, start = 2 }) => (
  <Card x={110} y={120} w={1040} h={560} start={start}>
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <Tex tex={`${fn}(x)=${rhs}`} size={64} />
      <Tex tex={`${fn}(${fn}(${fn}(x)))=${n}`} size={64} />
      <div style={{ fontSize: 52, fontWeight: 800, color: SLATE }}>sum of all real x = ?</div>
    </div>
  </Card>
);

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <MRow slots={[[['x', -100, PUR]], Q, Q, [['254', -100]]]} />
      <Row x={960} y={190} center tex="f(x)=x^2+4x+2" size={64} />
      <Pl cx={300} y={525} start={t(0, 0.12)} color={RED} size={56}>0?</Pl>
      <Badge cx={420} cy={565} start={t(0, 0.62)} color={RED} text="✗" d={76} />
      <Say x={300} y={620} w={500} start={t(0, 0.62)} size={44} color={RED} align="center">wrong</Say>
      <div style={{ position: 'absolute', left: 520, top: 520, opacity: ease(useCurrentFrame(), t(1, 0.2), 10), transform: `translateX(${(1 - ease(useCurrentFrame(), t(1, 0.2), 14)) * -60}px)` }}>
        <div style={{ border: `6px dashed ${PUR}`, color: PUR, borderRadius: 999, padding: '2px 40px', fontSize: 56, fontWeight: 900 }}>?</div>
      </div>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={100} y={125} w={1720} h={430} start={4}>
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: 52, fontWeight: 700 }}>
          <HlTex tex="f(x)=x^2+4x+2" at={t(0, 0.2)} size={64} />
          <div>What is the <HlText at={t(1, 0.15)}>sum of all real numbers x</HlText> with</div>
          <HlTex tex="f(f(f(x)))=254" at={t(1, 0.6)} size={64} />
        </div>
      </Card>
      <Chips x={150} y={600} start={(i) => t(2, 0.05 + i * 0.16)} />
      <Say x={960} y={750} w={1000} start={t(3, 0.1)} size={64} weight={900} color={C.blue} align="center">Hi, I'm Vantee.</Say>
    </>
  );
};

// ============================== asked ==============================
const Lit: React.FC<{ cx: number; y: number; tex: string; on: number }> = ({ cx, y, tex, on }) => {
  const f = useCurrentFrame();
  const l = ease(f, on, 10);
  return (
    <div style={{ position: 'absolute', left: cx - 130, top: y, width: 260, height: 110, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', background: l > 0.5 ? GRN : '#e6e8ee', color: l > 0.5 ? '#fff' : '#9aa0ad', transform: `scale(${1 + 0.08 * Math.sin(l * Math.PI)})` }}>
      <Tex tex={tex} size={64} />
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const p = ease(f, t(1, 0.2), t(1, 0.9) - t(1, 0.2));
  return (
    <>
      <Fx start={-100} out={t(1, 0)}>
        <FBox cx={960} y={330} w={440} h={250} size={150} litAt={t(0, 0.15)}>f</FBox>
        <Lit cx={640} y={560} tex="x^2" on={t(0, 0.35)} />
        <Lit cx={960} y={560} tex="+4x" on={t(0, 0.55)} />
        <Lit cx={1280} y={560} tex="+2" on={t(0, 0.78)} />
      </Fx>
      <MRow start={t(1, 0.02)} slots={[[['x', -100, PUR]], Q, Q, [['254', -100]]]} />
      {f >= t(1, 0.2) && <div style={{ position: 'absolute', left: 300 + p * 1180 - 24, top: 430 - 24, width: 48, height: 48, borderRadius: '50%', background: PUR, opacity: ease(f, t(1, 0.2), 6) * (1 - ease(f, t(1, 0.93), 6)) }} />}
      <Ring cx={300} cy={430} w={230} h={140} start={t(2, 0.1)} />
      <Pl cx={560} y={600} start={t(2, 0.3)} color={PUR} size={52}>find all x</Pl>
      <Pl cx={1060} y={600} start={t(2, 0.6)} color={C.blue} size={52}>then add</Pl>
    </>
  );
};

// ============================== try ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard fn="f" rhs="x^2+4x+2" n={254} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard fn="g" rhs="x^2-6x+12" n={259} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ============================== solution 1 ==============================
const Last: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const R = (i: number, y: number, tex: string, p = 0.1) => <Row key={i} x={960} y={y} center tex={tex} size={56} start={t(i, p)} />;
  return (
    <>
      <MRow y={430} sc={0.6} dy={-260} lit={(i) => (i === 2 ? 0 : NEVER)} slots={[[['x', -100, PUR]], Q, [['?', -100, C.muted], ['t', t(1, 0.05), PUR]], [['254', -100]]]} />
      <Arrow x0={1620} x1={300} y={236} color={SLATE} start={t(0, 0.2)} />
      <Pl cx={960} y={250} start={t(0, 0.4)} color={SLATE} size={44}>backwards</Pl>
      {R(1, 345, 't^2+4t+2=254', 0.35)}
      {R(2, 430, 't^2+4t=252')}
      {R(3, 515, `t^2+4t${tc(PUR, '+4')}=252${tc(PUR, '+4')}`, 0.1)}
      <Row x={960} y={600} center tex="(t+2)^2=256" size={56} start={t(3, 0.55)} />
      <Row x={1480} y={606} center tex="256=16\times16" size={48} start={t(4, 0.45)} color={SLATE} />
      {R(5, 690, `t+2=16\\ \\text{or}\\ ${tc(RED, '-16')}`, 0.35)}
      {R(6, 775, 't=14\\ \\text{or}\\ t=-18', 0.3)}
    </>
  );
};

const TY = 40;
const W = 190;
const H = 108;
type NK = 'n254' | 'n14' | 'm18' | 'n2' | 'm6' | 'n0' | 'm4';
const NODES: Record<NK, [number, number, string, string]> = {
  n254: [1640, 450 + TY, '254', INK],
  n14: [1200, 310 + TY, '14', GRN],
  m18: [1200, 640 + TY, '-18', GRN],
  n2: [760, 230 + TY, '2', GRN],
  m6: [760, 430 + TY, '-6', GRN],
  n0: [320, 150 + TY, '0', OK],
  m4: [320, 330 + TY, '-4', OK],
};
const EDGES: [NK, NK][] = [['n254', 'n14'], ['n254', 'm18'], ['n14', 'n2'], ['n14', 'm6'], ['n2', 'n0'], ['n2', 'm4']];
const Tree: React.FC<{ s: Partial<Record<NK, number>>; hdr: [number, number, number]; stub18?: number; stub6?: number; ring?: Partial<Record<NK, [number, number]>> }> = ({ s, hdr, stub18 = NEVER, stub6 = NEVER, ring = {} }) => {
  const f = useCurrentFrame();
  const stub = (k: NK, at0: number) => {
    const [x, y] = NODES[k];
    const p = ease(f, at0, 12);
    if (p <= 0) return null;
    return (
      <>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <line x1={x - W / 2} y1={y} x2={x - W / 2 - 80 * p} y2={y} stroke={RED} strokeWidth={9} strokeLinecap="round" />
        </svg>
        <Badge cx={x - W / 2 - 112} cy={y} start={at0 + 8} color={RED} text="✗" d={64} />
        <Say x={x - W / 2 - 70} y={y - 112} w={300} start={at0 + 8} size={40} color={RED} align="center">dead end</Say>
      </>
    );
  };
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        {EDGES.map(([p, c]) => {
          const st = s[c];
          if (st === undefined) return null;
          const k = ease(f, st, 14);
          const [px, py] = NODES[p];
          const [cx, cy] = NODES[c];
          const x0 = px - W / 2, y0 = py, x1 = cx + W / 2, y1 = cy;
          return <line key={c} x1={x0} y1={y0} x2={x0 + (x1 - x0) * k} y2={y0 + (y1 - y0) * k} stroke="#b9bfce" strokeWidth={7} strokeLinecap="round" />;
        })}
      </svg>
      {hdr.map((st, i) => (
        <div key={i} style={{ position: 'absolute', left: [1420, 980, 540][i] - 32, top: 156 - 32, width: 64, height: 64, borderRadius: 16, background: GRN, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st, 10) }}>f</div>
      ))}
      {(Object.keys(NODES) as NK[]).map((k) => {
        const st = s[k];
        if (st === undefined) return null;
        const [x, y, text, col] = NODES[k];
        const sc = pop(f, st);
        if (sc <= 0) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x - W / 2, top: y - H / 2, width: W, height: H, boxSizing: 'border-box', borderRadius: 54, background: C.card, border: `7px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc})`, boxShadow: '0 6px 18px rgba(30,40,80,0.08)' }}>
            <Tex tex={text} size={60} />
          </div>
        );
      })}
      {(Object.keys(ring) as NK[]).map((k) => (
        <Ring key={k} cx={NODES[k][0]} cy={NODES[k][1]} w={W + 40} h={H + 36} start={ring[k]![0]} out={ring[k]![1]} />
      ))}
      {stub(  'm18', stub18)}
      {stub('m6', stub6)}
    </>
  );
};
const Strip: React.FC<{ tex: string; start: number; out?: number }> = ({ tex, start, out }) => <Row x={960} y={752} center tex={tex} size={56} start={start} out={out} />;

const Middle: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tree hdr={[-100, t(2, 0.5), NEVER]} s={{ n254: -100, n14: t(0, 0.1), m18: t(0, 0.1), n2: t(2, 0.55), m6: t(2, 0.75) }} ring={{ n14: [t(0, 0.5), t(1, 0)], m18: [t(0, 0.5), t(1, 0)] }} stub18={t(3, 0.6)} />
      <Strip tex="(\text{input}+2)^2=14+2=16" start={t(1, 0.15)} out={t(1, 0.55)} />
      <Strip tex="\text{input}+2=4\ \text{or}\ {-}4" start={t(1, 0.55)} out={t(2, 0.4)} />
      <Strip tex="(\text{input}+2)^2=-18+2=-16<0" start={t(3, 0.3)} />
    </>
  );
};
const First: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Tree hdr={[-100, -100, t(0, 0.1)]} s={{ n254: -100, n14: -100, m18: -100, n2: -100, m6: -100, n0: t(2, 0.35), m4: t(2, 0.6) }} stub18={-100} stub6={t(3, 0.6)} ring={{ n2: [t(0, 0.3), t(1, 0)], m6: [t(0, 0.3), t(1, 0)] }} />
      <Strip tex="(x+2)^2=2+2=4" start={t(1, 0.15)} out={t(1, 0.55)} />
      <Strip tex="x+2=2\ \text{or}\ {-}2" start={t(1, 0.55)} out={t(2, 0.3)} />
      <Pl cx={130} y={150 + TY - 28} start={t(2, 0.45)} color={PUR} size={44}>x</Pl>
      <Pl cx={130} y={330 + TY - 28} start={t(2, 0.7)} color={PUR} size={44}>x</Pl>
      <Strip tex="(x+2)^2=-6+2=-4<0" start={t(3, 0.3)} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const tick = (start: number, out?: number) => (
    <Fx start={start} out={out}>
      <Badge cx={1620} cy={540} start={start} color={OK} text="✓" d={84} />
    </Fx>
  );
  return (
    <>
      <MRow
        y={430}
        slots={[
          [['x', -100, PUR], ['0', t(0, 0.1), PUR], ['-4', t(1, 0.05), PUR]],
          [['?', -100, C.muted], ['2', t(0, 0.4)], ['?', t(1, 0.02), C.muted], ['2', t(1, 0.6)]],
          [['?', -100, C.muted], ['14', t(0, 0.65)], ['?', t(1, 0.02), C.muted], ['14', t(1, 0.75)]],
          [['254', -100]],
        ]}
      />
      {tick(t(0, 0.9), t(1, 0.0))}
      <Row x={960} y={600} center tex="(-4)^2+4(-4)+2=16-16+2=2" size={56} start={t(1, 0.15)} out={t(2, 0)} />
      {tick(t(1, 0.95), t(2, 0))}
      <Row x={960} y={600} center tex="0+(-4)=-4" size={72} start={t(2, 0.1)} />
      <BadgeB x={960} y={790} start={t(2, 0.7)} chimeAt={t(2, 0.97)} />
      <Confetti x={960} y={780} start={t(2, 0.97)} seed={7} />
      {f < 0 && null}
    </>
  );
};
const BadgeB: React.FC<{ x: number; y: number; start: number; chimeAt: number }> = ({ x, y, start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={chimeAt} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 260, top: y - 70, width: 520, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})` }}>
          <div style={{ background: OK, color: '#fff', borderRadius: 70, padding: '6px 54px', display: 'flex', alignItems: 'center', gap: 20, fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
            B · <Tex tex="-4" size={96} color="#fff" />
          </div>
        </div>
      )}
    </>
  );
};

// ============================== solution 2 ==============================
const Track: React.FC<{ y: number; a: string; b: string; start: number; chip: string; color?: string; chipAt: number }> = ({ y, a, b, start, chip, chipAt }) => (
  <>
    <Fx start={start}>
      <Pill cx={470} y={y} tex={a} />
      <Arrow x0={660} x1={770} y={y + 45} color={PUR} start={start} />
      <div style={{ position: 'absolute', left: 780, top: y, width: 240, height: 90, borderRadius: 24, background: GRN, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>square</div>
      <Arrow x0={1040} x1={1130} y={y + 45} color={PUR} start={start + 6} />
      <Pill cx={1320} y={y} tex={b} />
    </Fx>
    <Pl cx={1735} y={y + 12} start={chipAt} color={PUR} size={48}>{chip}</Pl>
  </>
);
const Pill: React.FC<{ cx: number; y: number; tex: string }> = ({ cx, y, tex }) => (
  <div style={{ position: 'absolute', left: cx - 170, top: y, width: 340, height: 90, borderRadius: 45, border: `6px solid ${PUR}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={56} color={PUR} />
  </div>
);
const Shift: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Fx start={t(0, 0.1)}>
        <FBox cx={960} y={215} w={640} h={140} size={64}><Tex tex="x^2+4x+2" size={72} color="#fff" /></FBox>
      </Fx>
      <Row x={960} y={310} center tex="f(x)=x^2+4x+4-2" size={56} start={t(1, 0.15)} />
      <Row x={960} y={395} center tex="f(x)=(x+2)^2-2" size={56} start={t(1, 0.6)} />
      <Row x={960} y={480} center tex="f(x)\,+\,2=(x+2)^2-2+2" size={56} start={t(2, 0.1)} out={t(2, 0.4)} />
      <Row x={960} y={480} center tex="f(x)\,+\,2=(x+2)^2\cancel{-2+2}" size={56} start={t(2, 0.4)} />
      <Row x={960} y={565} center tex="f(x)\,+\,2=(x+2)^2" size={64} start={t(2, 0.75)} color={PUR} />
      <Track y={690} a="x+2" b="f(x)\,+\,2" start={t(3, 0.1)} chip="2 bigger" chipAt={t(3, 0.5)} />
    </>
  );
};

const Lane: React.FC<{ vals: [string, number][]; arrows: number[]; y: number }> = ({ vals, arrows, y }) => (
  <>
    <Fx start={-100}>
      {SX.map((x, i) => (vals[i] ? <Slot key={i} cx={x} y={y} w={270} size={52} vals={[[vals[i][0], vals[i][1], PUR]]} /> : null))}
    </Fx>
    {[0, 1, 2].map((i) => (
      <Fx key={i} start={arrows[i]}>
        <Arrow x0={SX[i] + 150} x1={SX[i + 1] - 150} y={y} color={PUR} start={arrows[i]} />
        <Say x={(SX[i] + SX[i + 1]) / 2} y={y - 100} w={300} size={40} color={PUR} align="center">square</Say>
      </Fx>
    ))}
  </>
);
const Power: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o3 = t(3, 0.02);
  return (
    <>
      <MRow y={400} out={o3} slots={[[['x', -100, PUR]], Q, Q, [['254', -100]]]} />
      <Fx start={-100} out={o3}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, }}>
          <Lane y={610} vals={[['x+2', t(0, 0.1)], ['(x+2)^2', t(0, 0.5)], ['(x+2)^4', t(1, 0.1)], ['(x+2)^8', t(1, 0.55)]]} arrows={[t(0, 0.4), t(1, 0.0), t(1, 0.45)]} />
        </div>
      </Fx>
      <Row x={1620} y={680} center tex="254+2=256" size={52} start={t(2, 0.5)} out={o3} color={PUR} />
      <Row x={960} y={200} center tex="(x+2)^8=256=2^8" size={72} start={t(3, 0.15)} out={t(6, 0)} />
      <Row x={960} y={305} center tex="(-2)^8=256" size={64} start={t(4, 0.25)} out={t(6, 0)} />
      <Row x={960} y={405} center tex="x+2=2\ \text{or}\ {-}2" size={64} start={t(4, 0.65)} out={t(6, 0)} />
      <Row x={960} y={505} center tex="x=0\ \text{or}\ {-}4" size={64} start={t(5, 0.1)} out={t(6, 0)} />
      <Row x={960} y={600} center tex="0+(-4)=-4" size={64} start={t(5, 0.5)} out={t(6, 0)} />
      <Badge cx={1280} cy={640} start={t(5, 0.7)} color={OK} text="✓" d={80} out={t(6, 0)} />
      <Fx start={t(3, 0)} out={t(6, 0)}>
        <></>
      </Fx>
      <Row x={500} y={300} center tex={`(x\\,${box(PUR, '+2')})^2\\,${box(PUR, '-2')}`} size={64} start={t(6, 0.25)} />
      <Pl cx={500} y={420} start={t(6, 0.55)} color={PUR} size={44}>opposites: use the shift</Pl>
      <Row x={1440} y={300} center tex="(x+2)^2+5" size={64} start={t(7, 0.2)} color="#9aa0ad" />
      <Pl cx={1440} y={420} start={t(7, 0.5)} color={SLATE} size={44}>not opposites: work backwards</Pl>
    </>
  );
};

// ============================== traps ==============================
const Letter: React.FC<{ txt: string; start: number; out: number }> = ({ txt, start, out }) => (
  <Pl cx={960} y={150} start={start} out={out} color={RED} size={60}>{txt}</Pl>
);
const NumLine: React.FC<{ start: number }> = ({ start }) => {
  const x = (v: number) => 960 + 130 * (v + 2);
  return (
    <Fx start={start}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
        <line x1={x(-5)} y1={400} x2={x(1)} y2={400} stroke="#9aa0ad" strokeWidth={8} strokeLinecap="round" />
        {[-5, -4, -3, -2, -1, 0, 1].map((v) => <line key={v} x1={x(v)} y1={386} x2={x(v)} y2={414} stroke="#9aa0ad" strokeWidth={6} />)}
        <circle cx={x(-4)} cy={400} r={22} fill={OK} />
        <circle cx={x(0)} cy={400} r={22} fill={OK} />
        <circle cx={x(-2)} cy={400} r={22} fill={RED} />
      </svg>
      {[-5, -4, -3, -2, -1, 0, 1].map((v) => (
        <div key={v} style={{ position: 'absolute', left: x(v) - 60, top: 428, width: 120, textAlign: 'center' }}>
          <Tex tex={String(v)} size={48} color={v === -2 ? RED : INK} />
        </div>
      ))}
    </Fx>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Letter txt="D · 0" start={t(0, 0.05)} out={t(2, 0)} />
      <Row x={960} y={300} center tex="x+2=2\ \Rightarrow\ x=0" size={72} start={t(0, 0.3)} out={t(2, 0)} />
      <Row x={960} y={440} center tex="x+2=-2\ \Rightarrow\ x=-4" size={72} start={t(0, 0.6)} out={t(2, 0)} color="#b9bfce" />
      <Row x={960} y={440} center tex={`x+2=-2\\ \\Rightarrow\\ x=-4`} size={72} start={t(1, 0.15)} out={t(2, 0)} color={OK} />
      <Letter txt="A · −8" start={t(2, 0.05)} out={t(3, 0)} />
      <Row x={560} y={330} center tex="-4+(-4)=-8" size={64} start={t(2, 0.3)} out={t(3, 0)} />
      <Badge cx={560} cy={470} start={t(2, 0.45)} color={RED} text="✗" d={84} out={t(3, 0)} />
      <Row x={1370} y={330} center tex="0+(-4)=-4" size={64} start={t(2, 0.65)} out={t(3, 0)} color={OK} />
      <Badge cx={1370} cy={470} start={t(2, 0.8)} color={OK} text="✓" d={84} out={t(3, 0)} />
      <Letter txt="C · −2" start={t(3, 0.05)} out={t(4, 0)} />
      <div style={{ opacity: 1 }}>
        <NumLineWrap start={t(3, 0.1)} out={t(4, 0)} />
      </div>
      <Row x={960} y={530} center tex="\dfrac{0+(-4)}{2}=-2" size={60} start={t(3, 0.6)} out={t(4, 0)} />
      <Pl cx={960} y={745} start={t(3, 0.75)} out={t(4, 0)} color={RED} size={48}>average, not the sum</Pl>
      <Letter txt="E · 2" start={t(4, 0.05)} out={NEVER} />
      <Row x={960} y={300} center tex={`x+2=${box(RED, '2')}`} size={72} start={t(4, 0.3)} />
      <Row x={960} y={430} center tex="x=2-2=0" size={72} start={t(4, 0.65)} color={OK} />
    </>
  );
};
const NumLineWrap: React.FC<{ start: number; out: number }> = ({ start, out }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, out, 8);
  if (o <= 0.01) return null;
  return <div style={{ opacity: o }}><NumLine start={start} /></div>;
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
    <Card x={310} y={160} w={1300} h={470} start={4}>
      <></>
    </Card>
    <Row x={960} y={225} center tex="g(x)=x^2-6x+12" size={72} start={t(0, 0.2)} />
    <Row x={960} y={355} center tex="g(g(g(x)))=259" size={72} start={t(1, 0.2)} />
    <Say x={960} y={490} w={1000} size={52} color={SLATE} align="center" start={t(1, 0.5)}>sum of all real x = ?</Say>
    </>
  );
};
const VAnswer: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Row x={960} y={125} center tex="g(x)=x^2-6x+9+3=(x-3)^2+3" size={56} start={t(0, 0.2)} out={t(1, 0.1)} />
      <Row x={960} y={125} center tex={`g(x)=x^2-6x+9+3=(x\\,${box(PUR, '-3')})^2\\,${box(PUR, '+3')}`} size={56} start={t(1, 0.1)} />
      <Pl cx={1640} y={230} start={t(1, 0.5)} out={t(2, 0.05)} color={PUR} size={44}>opposites</Pl>
      <Track y={235} a="x-3" b="g(x)\,-\,3" start={t(2, 0.15)} chip="3 smaller" chipAt={t(2, 0.5)} />
      <Row x={960} y={345} center tex="(x-3)^8=259-3=256" size={56} start={t(3, 0.2)} />
      <Row x={960} y={430} center tex="x-3=2\ \text{or}\ {-}2" size={56} start={t(4, 0.2)} />
      <Row x={960} y={515} center tex="x=5\ \text{or}\ 1" size={56} start={t(4, 0.65)} />
      <Row x={760} y={620} center tex="5+1=6" size={80} start={t(5, 0.45)} />
      <BigNum x={1500} y={650} text="6" start={t(5, 0.8)} chimeAt={t(5, 0.97)} />
      <Pl cx={470} y={760} start={t(5, 0.6)} color={SLATE} size={44}>5 → 7 → 19 → 259</Pl>
      <Pl cx={1010} y={760} start={t(5, 0.7)} color={SLATE} size={44}>1 → 7 → 19 → 259</Pl>
    </>
  );
};
const BigNum: React.FC<{ x: number; y: number; text: string; start: number; chimeAt: number }> = ({ x, y, text, start, chimeAt }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={chimeAt} />
      {s > 0 && <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const fl = ease(f, t(0, 0.45), 16);
  const sx = Math.abs(1 - 2 * fl);
  return (
    <>
      <div style={{ position: 'absolute', left: 750, top: 300, width: 420, height: 200, borderRadius: 36, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scaleX(${Math.max(sx, 0.02)})`, boxShadow: '0 10px 26px rgba(12,194,129,0.3)', opacity: ease(f, 2, 10) }}>
        {fl < 0.5 ? <Tex tex="x^2+4x+2" size={64} color="#fff" /> : <span style={{ fontSize: 76, fontWeight: 900 }}>square</span>}
      </div>
      <Arrow x0={330} x1={730} y={400} color={PUR} start={t(0, 0.6)} />
      <Row x={540} y={275} center tex="x+2" size={72} start={t(0, 0.6)} color={PUR} />
      <Arrow x0={1190} x1={1560} y={400} color={PUR} start={t(0, 0.8)} />
      <Row x={1480} y={275} center tex="(x+2)^2" size={64} start={t(0, 0.85)} color={PUR} />
      <Row x={960} y={620} center tex={`u^8=256\\ \\Rightarrow\\ u=${tc(OK, '+2')}\\ \\text{or}\\ ${tc(RED, '-2')}`} size={80} start={t(1, 0.3)} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-last': Last,
  'sol1-middle': Middle,
  'sol1-first': First,
  'sol1-check': Check,
  'sol2-shift': Shift,
  'sol2-power': Power,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const b = (k: number) => (
    <div key={k} style={{ width: 80, height: 80, borderRadius: 20, background: GRN, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>f</div>
  );
  const ar = (k: number) => <span key={`a${k}`} style={{ fontSize: 40, fontWeight: 900, color: '#9aa0ad' }}>→</span>;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Three</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Machines</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, whiteSpace: 'nowrap' }}>
        <Tex tex="f(x)=x^2+4x+2" size={56} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ fontSize: 68, fontWeight: 900, color: PUR }}>?</span>
          {ar(0)}{b(1)}{ar(1)}{b(2)}{ar(2)}{b(3)}{ar(3)}
          <span style={{ fontSize: 64, fontWeight: 900 }}>254</span>
        </div>
      </div>
    </ThumbFrame>
  );
};
void INK;
