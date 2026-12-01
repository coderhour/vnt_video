import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-five-in-a-row-lcm';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const PRIM = C.primary;
const GOLD = '#f59e0b';
const GREY = '#9ca3af';

const chipCol = (v: number | string) => (v === 2 ? VIO : v === 3 ? PRIM : GREY);

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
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

const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; fill?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, out, color = VIO, fill, size = 56, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: fill ? color : C.card, color: fill ? '#fff' : C.ink, border: `6px solid ${color}`, borderRadius: 26, padding: '4px 28px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Answer badge without its own chime (the chime is placed at the end of the line). */
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- tiles, chips, slots ----------
const TX = (i: number) => 560 + 200 * i;
const TY = 380;

const Tile: React.FC<{ cx: number; cy: number; label: string | number; start: number; out?: number; w?: number; h?: number; fs?: number; fill?: string; color?: string; border?: string; glow?: boolean }> = ({ cx, cy, label, start, out, w = 160, h = 130, fs = 64, fill = C.card, color = C.ink, border = C.ink, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `scale(${0.85 + 0.15 * p})`, background: fill, color, border: `4px solid ${border}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, boxShadow: glow ? `0 0 0 8px ${border}44, 0 0 30px ${border}` : '0 4px 12px rgba(30,40,80,0.12)', whiteSpace: 'nowrap' }}>
      {label}
    </div>
  );
};

const GEN = ['n', 'n+1', 'n+2', 'n+3', 'n+4'];

const Chip: React.FC<{ cx: number; cy: number; v: number | string; start: number; r?: number; ringAt?: number; dashAt?: number; to?: { x: number; y: number; at: number; dur?: number }; out?: number }> = ({ cx, cy, v, start, r = 37, ringAt, dashAt, to, out }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const m = to ? ease(f, to.at, to.dur ?? 18) : 0;
  const x = cx + (to ? (to.x - cx) * m : 0);
  const y = cy + (to ? (to.y - cy) * m : 0);
  const ring = ringAt !== undefined ? ease(f, ringAt, 8) : 0;
  const dash = dashAt !== undefined && ringAt === undefined ? ease(f, dashAt, 8) : 0;
  const col = chipCol(v);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, opacity: o, transform: `scale(${0.4 + 0.6 * p})` }}>
      <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 1.3, fontWeight: 900, boxSizing: 'border-box' }}>{v}</div>
      {ring > 0 && <div style={{ position: 'absolute', left: -7, top: -7, right: -7, bottom: -7, borderRadius: '50%', border: `5px solid ${GOLD}`, opacity: ring }} />}
      {dash > 0 && <div style={{ position: 'absolute', left: -7, top: -7, right: -7, bottom: -7, borderRadius: '50%', border: `4px dashed ${C.ink}`, opacity: dash }} />}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o }}>
      <path d="M8 8 L46 46 M46 8 L8 46" stroke={RED} strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
};

/** A small slot for the five-in-a-row diagrams. */
const Slot: React.FC<{ cx: number; cy: number; start: number; label?: string; w?: number; h?: number; kind?: 'plain' | 'even' | 'three' | 'bad' | 'good'; text?: string; out?: number; fs?: number; kindAt?: number; kind2?: 'plain' | 'even' | 'three' | 'bad' | 'good' }> = ({ cx, cy, start, label, w = 140, h = 100, kind = 'plain', text, out, fs = 44, kindAt, kind2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const k = kindAt !== undefined && f >= kindAt && kind2 ? kind2 : kind;
  const bg = k === 'three' ? PRIM : k === 'even' ? C.violetSoft : k === 'bad' ? 'rgba(239,67,67,0.14)' : k === 'good' ? 'rgba(33,196,93,0.2)' : C.card;
  const bd = k === 'three' ? PRIM : k === 'even' ? VIO : k === 'bad' ? RED : k === 'good' ? GREEN : C.ink;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', opacity: o, background: bg, border: `4px solid ${bd}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: k === 'three' ? '#fff' : C.ink }}>
      {text}
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: 4, textAlign: 'center', fontSize: 48, fontWeight: 800, color: k === 'three' ? '#fff' : C.muted }}>{label}</div>}
    </div>
  );
};

const Dash: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; color?: string; dashed?: boolean }> = ({ x, y, w, h, start, out, color = C.muted, dashed = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, opacity: o }} />;
};

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number }> = ({ x = 100, y = 130, w = 1720, size = 46 }) => {
  const f = useCurrentFrame();
  const s = size + 2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many integers <Tex tex="n" size={s} /> with <Tex tex="1 \le n \le 100" size={s} /> is{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="n(n+1)(n+2)(n+3)(n+4)" size={s} />
      </span>{' '}
      equal to 24 times{' '}
      <span style={{ whiteSpace: 'nowrap' }}>
        <Tex tex="\operatorname{lcm}(n,n+1,n+2,n+3,n+4)" size={s} />
      </span>
      ?
    </div>
  );
};

const CHOICES = ['8', '16', '17', '25', '33'];

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; glowAt?: number; size?: number }> = ({ x, y, start, glowAt, size = 52 }) => {
  const f = useCurrentFrame();
  const g = glowAt === undefined ? 0 : ease(f, glowAt, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const hit = i === 1 ? g : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: hit > 0.5 ? 'rgba(33,196,93,0.22)' : C.card, border: `5px solid ${hit > 0.5 ? GREEN : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: hit > 0 ? `0 0 0 ${8 * hit}px rgba(33,196,93,0.3)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const centre: React.CSSProperties = { left: 0, width: 1920, textAlign: 'center' };
  return (
    <>
      {[8, 9, 10, 11, 12].map((v, i) => (
        <Tile key={v} cx={TX(i)} cy={TY} label={v} start={-20} />
      ))}
      {GEN.map((g, i) => (
        <Note key={g} x={TX(i) - 60} y={252} start={L(1, 0.1)} size={48} color={C.muted}>
          <span style={{ display: 'inline-block', width: 120, textAlign: 'center' }}>{g}</span>
        </Note>
      ))}
      <Fade start={L(0, 0.15)} style={{ ...centre, top: 510 }}>
        <Tex tex="8 \cdot 9 \cdot 10 \cdot 11 \cdot 12 = 95040" size={64} />
      </Fade>
      <Fade start={L(0, 0.55)} style={{ ...centre, top: 610 }}>
        <Tex tex="= 24 \times 3960" size={72} color={GREEN} />
      </Fade>
      <Note x={760} y={720} start={L(0, 0.7)} size={44}>
        <Tex tex="\operatorname{lcm}(8,9,10,11,12) = 3960" size={44} color={C.muted} />
      </Note>
      <Fade start={L(1, 0.3)} style={{ left: 1560, top: 300, fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 1 }}>?</Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard />
      <ChoiceRow x={140} y={600} start={(i) => L(0, 0.3 + 0.1 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      {GEN.map((g, i) => (
        <Tile key={g} cx={TX(i)} cy={330} label={g} start={L(0, 0.05 + 0.08 * i)} fs={52} h={120} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Note key={i} x={TX(i) + 88} y={300} start={L(0, 0.2 + 0.08 * i)} size={50} color={VIO}>×</Note>
      ))}
      <Note x={960 - 90} y={420} start={L(0, 0.55)} size={48} color={VIO}>product</Note>
      <Eq x={560} y={500} tex="\operatorname{lcm}(n, n+1, n+2, n+3, n+4)" size={54} start={L(0, 0.7)} />
      <Fade start={L(1, 0.1)} style={{ left: 0, width: 1920, textAlign: 'center', top: 620, fontSize: 70, fontWeight: 900 }}>
        <span>product = </span>
        <Mark on={L(1, 0.35)}>
          <span style={{ color: VIO }}>24</span>
        </Mark>
        <span> × lcm</span>
      </Fade>
      <Tag x={560} y={150} start={L(1, 0.55)} size={50}>
        <Tex tex="n = 1 \ldots 100" size={52} />
        <span>: how many?</span>
      </Tag>
    </>
  );
};

const makePause = (which: 1 | 2): SceneComponent => ({ scene }) => (
  <>
    {which === 1 ? (
      <>
        <QCard x={100} y={150} w={1150} size={40} />
        <ChoiceRow x={120} y={640} start={() => 0} size={44} />
      </>
    ) : (
      <VariantCard />
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VariantCard: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 100, top: 200, width: 1150, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '34px 44px', fontSize: 56, fontWeight: 800, lineHeight: 1.7, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For <Tex tex="n = 1 \ldots 150" size={60} />, how many <Tex tex="n" size={60} /> make
      <div>
        <Tex tex="n(n+1)\cdots(n+4) = 12 \times \operatorname{lcm}" size={60} />?
      </div>
    </div>
  );
};

// ---------- solution 1 ----------
const TRAY = { x0: 1470, y0: 290, w: 420, h: 490 };

const Idea: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const cy = (k: number) => 515 + 90 * k;
  const rows: [number, string][] = [
    [220, 'LCM keeps the biggest power of each prime'],
    [290, 'The product keeps every copy'],
    [360, 'ratio = the extra copies'],
  ];
  const t4 = L(4, 0.35);
  const t5 = L(5, 0.5);
  return (
    <>
      <Note x={140} y={150} start={L(0, 0.2)} out={L(3, 0)} size={48} color={VIO}>What does the LCM throw away?</Note>
      {rows.map(([y, t], i) => (
        <Note key={t} x={140} y={y + 20} start={L(1 + i, 0.15)} out={L(3, 0)} size={48} color={C.ink}>{t}</Note>
      ))}
      {[8, 9, 10, 11, 12].map((v, i) => (
        <Tile key={v} cx={TX(i)} cy={TY} label={v} start={L(3, 0)} />
      ))}
      {/* 8: 2 2 2 */}
      {[0, 1, 2].map((k) => (
        <Chip key={`8${k}`} cx={TX(0)} cy={cy(k)} v={2} start={L(3, 0.2 + 0.1 * k)} ringAt={L(4, 0.1)} />
      ))}
      {/* 9: 3 3 */}
      {[0, 1].map((k) => (
        <Chip key={`9${k}`} cx={TX(1)} cy={cy(k)} v={3} start={L(5, 0.08 + 0.1 * k)} ringAt={L(5, 0.3)} />
      ))}
      {/* 10: 2, 5 */}
      <Chip cx={TX(2)} cy={cy(0)} v={2} start={L(3, 0.55)} dashAt={L(4, 0.1)} to={{ x: 1535, y: 440, at: t4 }} />
      <Chip cx={TX(2)} cy={cy(1)} v={5} start={L(6, 0.1)} ringAt={L(6, 0.3)} />
      {/* 11 */}
      <Chip cx={TX(3)} cy={cy(0)} v={11} start={L(6, 0.15)} ringAt={L(6, 0.3)} />
      {/* 12: 2, 2, 3 */}
      <Chip cx={TX(4)} cy={cy(0)} v={2} start={L(3, 0.75)} dashAt={L(4, 0.1)} to={{ x: 1615, y: 440, at: t4 }} />
      <Chip cx={TX(4)} cy={cy(1)} v={2} start={L(3, 0.85)} dashAt={L(4, 0.1)} to={{ x: 1695, y: 440, at: t4 }} />
      <Chip cx={TX(4)} cy={cy(2)} v={3} start={L(5, 0.2)} dashAt={L(5, 0.35)} to={{ x: 1825, y: 440, at: t5 }} />
      <Note x={200} y={540} start={L(4, 0.15)} size={48} color={GOLD}>LCM keeps</Note>
      {/* tray */}
      <Dash x={TRAY.x0} y={TRAY.y0} w={TRAY.w} h={TRAY.h} start={L(4, 0.05)} color={C.muted} />
      <Note x={1610} y={300} start={L(4, 0.05)} size={40} color={C.muted}>Extras</Note>
      <Note x={1745} y={405} start={L(5, 0.55)} size={50} color={C.ink}>×</Note>
      <Eq x={1520} y={510} tex="2 \cdot 2 \cdot 2 = 8" size={52} start={L(4, 0.75)} />
      <Eq x={1560} y={600} tex="8 \times 3" size={56} start={L(5, 0.8)} />
      <Eq x={1560} y={678} tex="= 24" size={64} start={L(6, 0.6)} color={GREEN} />
      <Chime start={L(6, 0.97)} />
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const t0 = L(1, 0.1);
  const t1 = L(1, 0.9);
  const s = f < t0 ? 0 : Math.min(4, Math.floor(((f - t0) / (t1 - t0)) * 5));
  const ticks: number[] = [];
  for (let j = -6; j <= 10; j++) if (((j - s) % 5 + 5) % 5 === 0) ticks.push(j);
  return (
    <>
      <Dash x={TX(0) - 110} y={225} w={TX(4) - TX(0) + 220} h={210} start={L(0, 0.4)} color={GREEN} />
      {GEN.map((g, i) => (
        <Tile key={g} cx={TX(i)} cy={320} label={g} start={L(0, 0.05 + 0.06 * i)} fs={50} h={110} />
      ))}
      <Tag x={1520} y={290} start={L(0, 0.25)} size={46}>
        <span>prime</span>
        <Tex tex="p \ge 5" size={48} />
      </Tag>
      <Note x={TX(0) + 200} y={445} start={L(0, 0.5)} size={44} color={GREEN}>span 4</Note>
      {/* ruler */}
      <Fade start={L(1, 0)} style={{ left: 100, top: 538, width: 1720, height: 6, background: C.line, borderRadius: 3 }}>{null}</Fade>
      {f >= L(1, 0) &&
        ticks.map((j) => {
          const x = TX(0) + 200 * j;
          if (x < 100 || x > 1820) return null;
          const inside = j >= 0 && j <= 4;
          return (
            <div key={j} style={{ position: 'absolute', left: x - 8, top: 500, width: 16, height: 80, borderRadius: 8, background: inside ? GOLD : '#c9ced9', boxShadow: inside ? `0 0 18px ${GOLD}` : 'none' }} />
          );
        })}
      <Note x={140} y={600} start={L(1, 0.05)} size={44} color={C.muted}>multiples of p</Note>
      <Note x={140} y={655} start={L(1, 0.5)} size={44} color={GOLD}>at most one inside</Note>
      {/* L3 */}
      {[5, 7, 11, 13].map((v, i) => (
        <Chip key={v} cx={300 + i * 100} cy={790} v={v} start={L(2, 0.1 + 0.08 * i)} />
      ))}
      {[5, 7, 11, 13].map((v, i) => (
        <Cross key={v} x={300 + i * 100} y={790} start={L(2, 0.35 + 0.08 * i)} size={70} />
      ))}
      <Tag x={760} y={745} start={L(2, 0.6)} color={VIO} fill size={50}>
        <span>only</span>
        <Chip2 v={2} />
        <span>and</span>
        <Chip2 v={3} />
        <span>matter</span>
      </Tag>
    </>
  );
};

const Chip2: React.FC<{ v: number }> = ({ v }) => (
  <span style={{ display: 'inline-flex', width: 64, height: 64, borderRadius: '50%', background: '#fff', color: chipCol(v), alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{v}</span>
);

const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X = (i: number) => 520 + 160 * i;
  const rowsY = [330, 500, 670];
  const marks: number[][] = [[0, 3], [1, 4], [2]];
  const names = ['n and n+3', 'n+1 and n+4', 'n+2 only'];
  return (
    <>
      {GEN.map((g, i) => (
        <Note key={g} x={X(i) - 70} y={195} start={L(0, 0.05)} size={48}>
          <span style={{ display: 'inline-block', width: 140, textAlign: 'center' }}>{g}</span>
        </Note>
      ))}
      {rowsY.map((y, r) => (
        <div key={r}>
          <Note x={30} y={y - 32} start={L(0, 0.15 + 0.15 * r)} size={48} color={r === 2 ? RED : GREEN}>{names[r]}</Note>
          {GEN.map((g, i) => (
            <Slot key={g} cx={X(i)} cy={y} start={L(0, 0.1 + 0.15 * r)} kind={marks[r].includes(i) ? 'three' : 'plain'} text={marks[r].includes(i) ? '×3' : ''} fs={50} />
          ))}
        </div>
      ))}
      {/* example: 9 and 12 */}
      <Fade start={L(1, 0.3)} out={L(3, 0)} style={{ left: 1290, top: 225, fontSize: 44, fontWeight: 800, color: C.muted }}>for example</Fade>
      <Tile cx={1340} cy={340} label={9} start={L(1, 0.35)} out={L(3, 0)} w={100} h={90} fs={52} />
      <Chip cx={1440} cy={340} v={3} start={L(1, 0.5)} out={L(3, 0)} ringAt={L(2, 0.2)} />
      <Chip cx={1520} cy={340} v={3} start={L(1, 0.55)} out={L(3, 0)} ringAt={L(2, 0.2)} />
      <Tile cx={1650} cy={340} label={12} start={L(1, 0.6)} out={L(3, 0)} w={110} h={90} fs={52} />
      <Chip cx={1755} cy={340} v={3} start={L(1, 0.7)} out={L(3, 0)} dashAt={L(2, 0.3)} />
      <Eq x={1290} y={415} tex="9 \nmid \text{both}" size={48} start={L(1, 0.8)} out={L(3, 0)} color={VIO} />
      <Eq x={1290} y={500} tex="\text{extra} = 3" size={54} start={L(2, 0.5)} out={L(3, 0)} color={GREEN} />
      <Dash x={X(2) - 85} y={670 - 65} w={170} h={130} start={L(3, 0.2)} color={RED} dashed={false} />
      <Eq x={1290} y={640} tex="\text{extra} = 1" size={56} start={L(3, 0.4)} color={RED} />
      <Eq x={1290} y={300} tex="\text{extra} = 3" size={56} start={L(4, 0.3)} color={GREEN} />
      <Eq x={1290} y={470} tex="\text{extra} = 3" size={56} start={L(4, 0.5)} color={GREEN} />
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ys = [255, 500, 745];
  const SH = 160;
  const X0 = 400;
  const GAP = 14;
  // slot widths follow how many 2-chips the slot holds
  const widths = (cnt: number[]) => cnt.map((c) => (c === 0 ? 110 : Math.max(110, 80 * c + 30)));
  const centers = (w: number[]) => {
    let x = X0;
    return w.map((wi) => {
      const c = x + wi / 2;
      x += wi + GAP;
      return c;
    });
  };
  const panel = (r: number, evens: number[], cnt: number[], start: number) => {
    const w = widths(cnt);
    const c = centers(w);
    return GEN.map((g, i) => <Slot key={`${r}${g}`} cx={c[i]} cy={ys[r]} w={w[i]} h={SH} start={start} label={g} kind={evens.includes(i) ? 'even' : 'plain'} />);
  };
  const twos = (r: number, cnt: number[], i: number, start: number, opts: { dash?: number; ring?: number } = {}) => {
    const n = cnt[i];
    const cx = centers(widths(cnt))[i];
    return Array.from({ length: n }, (_, k) => (
      <Chip key={`${r}-${i}-${k}`} cx={cx + (k - (n - 1) / 2) * 80} cy={ys[r] + 28} v={2} start={start} dashAt={opts.dash} ringAt={opts.ring} />
    ));
  };
  const c1 = [0, 1, 0, 2, 0];
  const c2 = [2, 0, 1, 0, 3];
  const c3 = [1, 0, 2, 0, 1];
  const cx2 = centers(widths(c2));
  return (
    <>
      <Fade start={L(0, 0.2)} out={L(1, 0)} style={{ left: 0, width: 1920, textAlign: 'center', top: 360 }}>
        <Tex tex="\text{extra 2s must give } 2 \cdot 2 \cdot 2 = 8" size={64} />
      </Fade>
      {/* panel 1: n odd */}
      <Eq x={60} y={ys[0] - 32} tex="n \text{ odd}" size={52} start={L(1, 0.1)} />
      {panel(0, [1, 3], c1, L(1, 0.1))}
      {twos(0, c1, 1, L(2, 0.0), { dash: L(2, 0.5) })}
      {twos(0, c1, 3, L(2, 0.1), { ring: L(2, 0.4) })}
      <Eq x={1260} y={ys[0] - 32} tex="\text{extra} = 2" size={54} start={L(2, 0.6)} color={RED} />
      <Note x={1620} y={ys[0] - 22} start={L(2, 0.75)} size={48} color={RED}>too small</Note>
      {/* panel 2: 4 | n */}
      <Eq x={60} y={ys[1] - 62} tex="4 \mid n" size={54} start={L(3, 0.1)} />
      <Note x={40} y={ys[1] + 4} start={L(4, 0.8)} size={48} color={C.muted}>(or swapped)</Note>
      {panel(1, [0, 2, 4], c2, L(3, 0.1))}
      {twos(1, c2, 2, L(3, 0.5), { dash: L(5, 0.1) })}
      {twos(1, c2, 0, L(4, 0.35), { dash: L(5, 0.1) })}
      {twos(1, c2, 4, L(4, 0.5), { ring: L(5, 0.1) })}
      <Note x={cx2[0] - 90} y={ys[1] + 88} start={L(4, 0.6)} size={48} color={VIO}>4, not 8</Note>
      <Note x={cx2[4] - 105} y={ys[1] + 88} start={L(4, 0.7)} size={48} color={GOLD}>≥ three 2s</Note>
      <Eq x={1260} y={ys[1] - 32} tex="8 \nmid \text{both}" size={54} start={L(4, 0.3)} out={L(5, 0.4)} color={VIO} />
      <Eq x={1260} y={ys[1] - 32} tex="4 \times 2 = 8" size={56} start={L(5, 0.55)} color={GREEN} />
      <Note x={1640} y={ys[1] - 22} start={L(5, 0.7)} size={48} color={GREEN}>enough!</Note>
      {/* panel 3: n even, 4 does not divide n */}
      <Eq x={30} y={ys[2] - 62} tex="\begin{matrix} n \text{ even} \\ 4 \nmid n \end{matrix}" size={48} start={L(6, 0.1)} />
      {panel(2, [0, 2, 4], c3, L(6, 0.1))}
      {twos(2, c3, 0, L(6, 0.4), { dash: L(7, 0.1) })}
      {twos(2, c3, 4, L(6, 0.5), { dash: L(7, 0.1) })}
      {twos(2, c3, 2, L(6, 0.6), { ring: L(7, 0.1) })}
      <Eq x={1260} y={ys[2] - 32} tex="2 \times 2 = 4" size={54} start={L(7, 0.55)} color={RED} />
      <Note x={1620} y={ys[2] - 22} start={L(7, 0.7)} size={48} color={RED}>too small</Note>
    </>
  );
};

const MULT4 = Array.from({ length: 25 }, (_, i) => 4 * (i + 1));
const OUT = new Set(MULT4.filter((n) => (n - 4) % 12 === 0));

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, p = 0) => at(scene, i, p);
  const pos = (i: number) => (i < 13 ? { x: 140 + 126 * i, y: 290 } : { x: 140 + 126 * (i - 13), y: 385 });
  return (
    <>
      <Tag x={330} y={130} start={L(0, 0.2)} color={VIO} size={56}>
        <Tex tex="4 \mid n" size={58} />
      </Tag>
      <Tag x={760} y={130} start={L(0, 0.55)} color={VIO} size={56}>
        <Tex tex="3 \nmid (n+2)" size={58} />
      </Tag>
      {MULT4.map((n, i) => {
        const { x, y } = pos(i);
        const outAt = L(2, 0.1 + 0.07 * [...OUT].indexOf(n));
        const struck = OUT.has(n) && f >= outAt;
        const p = ease(f, L(1, 0.05 + 0.03 * i), 8);
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: 112, height: 72, boxSizing: 'border-box', opacity: p, background: struck ? 'rgba(239,67,67,0.14)' : C.card, border: `4px solid ${struck ? RED : C.line}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: struck ? RED : C.ink, textDecoration: struck ? 'line-through' : 'none', textDecorationThickness: 5 }}>
            {n}
          </div>
        );
      })}
      <Eq x={1480} y={515} tex="\text{25 multiples}" size={46} start={L(1, 0.85)} out={L(3, 0.5)} color={VIO} />
      <Eq x={1480} y={515} tex="\text{remove 9}" size={46} start={L(3, 0.55)} color={RED} />
      <Eq x={560} y={530} tex="25 - 9 = 16" size={92} start={L(4, 0.05)} color={GREEN} />
      <ChoiceRow x={300} y={720} start={() => 0} glowAt={L(4, 0.6)} />
      <Chime start={L(4, 0.97)} />
    </>
  );
};

// ---------- solution 2: grid ----------
const GX = (k: number) => 170 + 112 * k;

const Cell: React.FC<{ x: number; y: number; n: number; start: number; greenAt?: number; redAt?: number; redOff?: number }> = ({ x, y, n, start, greenAt, redAt, redOff }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  const green = greenAt !== undefined && f >= greenAt;
  const red = redAt !== undefined && f >= redAt && (redOff === undefined || f < redOff);
  return (
    <div style={{ position: 'absolute', left: x - 52, top: y - 31, width: 104, height: 62, boxSizing: 'border-box', opacity: o, background: green ? GREEN : red ? 'rgba(239,67,67,0.2)' : C.card, border: `4px solid ${green ? GREEN : red ? RED : C.line}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: green ? '#fff' : red ? RED : C.ink, transform: red ? 'scale(1.1)' : undefined }}>
      {n}
    </div>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const cells: React.ReactElement[] = [];
  for (let r = 0; r < 9; r++) {
    for (let k = 0; k < 12; k++) {
      const n = r * 12 + k + 1;
      if (n > 100) continue;
      const win = k === 7 || k === 11;
      let greenAt: number | undefined;
      if (win && r === 0) greenAt = L(2, k === 7 ? 0.35 : 0.65);
      if (win && r >= 1 && r <= 7) greenAt = L(4, 0.05 + 0.1 * (r - 1));
      cells.push(<Cell key={n} x={GX(k)} y={270 + 66 * r} n={n} start={L(1, 0.05 + 0.09 * r)} greenAt={greenAt} redAt={n === 4 ? L(3, 0.3) : undefined} redOff={n === 4 ? L(4, 0.5) : undefined} />);
    }
  }
  return (
    <>
      <Tag x={330} y={300} start={L(0, 0.2)} out={L(1, 0)} color={VIO} size={60}>
        <Tex tex="4 \mid n" size={62} />
      </Tag>
      <Tag x={760} y={300} start={L(0, 0.5)} out={L(1, 0)} color={VIO} size={60}>
        <Tex tex="3 \nmid (n+2)" size={62} />
      </Tag>
      <Note x={330} y={440} start={L(0, 0.3)} out={L(1, 0)} size={48} color={C.ink}>Only remainders mod 4 and mod 3 matter.</Note>
      {Array.from({ length: 12 }, (_, k) => (
        <Note key={k} x={GX(k) - 40} y={160} start={L(1, 0.02)} size={48} color={C.muted}>
          <span style={{ display: 'inline-block', width: 80, textAlign: 'center' }}>{k + 1}</span>
        </Note>
      ))}
      {cells}
      <Eq x={1500} y={225} tex="4 + 2 = 6" size={56} start={L(3, 0.35)} out={L(4, 0.5)} color={RED} />
      <Eq x={1500} y={330} tex="2 \text{ per row}" size={50} start={L(4, 0.3)} color={GREEN} />
      <Eq x={1500} y={420} tex="8 \times 2 = 16" size={56} start={L(5, 0.5)} color={GREEN} />
      <Dash x={GX(0) - 62} y={270 + 66 * 8 - 42} w={4 * 112 + 12} h={80} start={L(6, 0.1)} color={GOLD} dashed={false} />
      <Note x={660} y={772} start={L(6, 0.4)} size={48} color={C.muted}>97 to 100: no winners</Note>
      <Badge x={1690} y={640} value="16" start={L(7, 0.1)} />
      <Chime start={L(7, 0.88)} />
    </>
  );
};

// ---------- traps ----------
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

const NumBox: React.FC<{ x: number; y: number; n: number; color: string; fill?: boolean; start: number; strike?: boolean }> = ({ x, y, n, color, fill, start, strike }) => (
  <Fade start={start} style={{ left: x, top: y, background: fill ? color : C.card, color: fill ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 16, padding: '2px 18px', fontSize: 48, fontWeight: 900, textDecoration: strike ? 'line-through' : 'none' }}>
    {n}
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const RX = 140;
  const RW = 1640;
  const RH = 150;
  const ry = (i: number) => 150 + i * 165;
  return (
    <>
      <TrapCard x={RX} y={ry(0)} w={RW} h={RH} start={L(0, 0)} head="Trap 1: only multiples of 12">
        <Eq x={40} y={44} tex="12, 24, \ldots, 96" size={56} start={L(0, 0.55)} color={RED} />
        <Note x={680} y={44} start={L(1, 0.1)} size={46} color={C.muted}>missed:</Note>
        <NumBox x={850} y={42} n={8} color={GREEN} fill start={L(1, 0.15)} />
        <NumBox x={950} y={42} n={20} color={GREEN} fill start={L(1, 0.25)} />
        <NumBox x={1070} y={42} n={32} color={GREEN} fill start={L(1, 0.35)} />
        <Note x={1190} y={42} start={L(1, 0.4)} size={52} color={C.muted}>…</Note>
        <Eq x={1290} y={40} tex="= 8 \to \text{A}" size={58} start={L(1, 0.7)} color={RED} />
      </TrapCard>
      <TrapCard x={RX} y={ry(1)} w={RW} h={RH} start={L(2, 0)} head="Trap 2: n+1 instead of n+2">
        <Eq x={40} y={42} tex="3 \nmid (n+1)" size={56} start={L(2, 0.55)} color={RED} />
        <Note x={345} y={44} start={L(3, 0.1)} size={42} color={RED}>sneak in:</Note>
        <NumBox x={545} y={42} n={4} color={RED} fill start={L(3, 0.12)} />
        <NumBox x={630} y={42} n={16} color={RED} fill start={L(3, 0.2)} />
        <Note x={750} y={44} start={L(3, 0.3)} size={42} color={C.muted}>drop out:</Note>
        <NumBox x={930} y={42} n={8} color={C.muted} start={L(3, 0.32)} strike />
        <NumBox x={1010} y={42} n={20} color={C.muted} start={L(3, 0.4)} strike />
        <Eq x={1150} y={40} tex="8+9=17 \to \text{C}" size={50} start={L(4, 0.35)} color={RED} />
      </TrapCard>
      <TrapCard x={RX} y={ry(2)} w={RW} h={RH} start={L(5, 0)} head="Trap 3: forgot the 3s">
        <Eq x={40} y={42} tex="4, 8, 12, \ldots, 100" size={56} start={L(5, 0.3)} color={RED} />
        <Eq x={800} y={40} tex="= 25 \to \text{D}" size={58} start={L(5, 0.65)} color={RED} />
      </TrapCard>
      <TrapCard x={RX} y={ry(3)} w={RW} h={RH} start={L(6, 0)} head="Only multiples of 3">
        <Note x={40} y={44} start={L(6, 0.2)} size={42} color={C.muted}>what you&apos;d get by counting them:</Note>
        <Eq x={880} y={40} tex="100 \div 3 \to 33 \to \text{E}" size={56} start={L(6, 0.55)} color={RED} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <Fade start={L(0, 0.15)} style={{ left: 160, top: 220, background: C.card, border: `6px solid ${VIO}`, borderRadius: 36, padding: '40px 60px', boxShadow: '0 12px 36px rgba(30,40,80,0.10)', fontSize: 66, fontWeight: 800, lineHeight: 1.7 }}>
      <div>
        Same five numbers, <Tex tex="n = 1 \ldots 150" size={70} />
      </div>
      <div>
        <Tex tex="\text{product} = 12 \times \operatorname{lcm}" size={74} />
      </div>
      <div>How many n?</div>
    </Fade>
  );
};

// ---------- variant solution ----------
const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const Y = { head: 290, r1: 385, r2: 451, dots: 517, r12: 583, r13: 649 };
  const rowsSpec: [string, number, number][] = [
    ['r1', 0, 12],
    ['r2', 12, 12],
    ['r12', 132, 12],
    ['r13', 144, 6],
  ];
  const cells: React.ReactElement[] = [];
  rowsSpec.forEach(([key, base, cnt]) => {
    const y = (Y as Record<string, number>)[key];
    for (let k = 0; k < cnt; k++) {
      const n = base + k + 1;
      const win = k === 1 || k === 5;
      let greenAt: number | undefined;
      if (win && key === 'r1') greenAt = L(2, k === 1 ? 0.2 : 0.4);
      if (win && (key === 'r2' || key === 'r12')) greenAt = L(3, key === 'r2' ? 0.1 : 0.3);
      if (win && key === 'r13') greenAt = L(5, k === 1 ? 0.15 : 0.35);
      const start = key === 'r13' ? L(4, 0.05) : key === 'r1' ? L(1, 0.4) : L(1, 0.6);
      cells.push(<Cell key={n} x={GX(k)} y={y} n={n} start={start} greenAt={greenAt} redAt={n === 10 ? L(2, 0.65) : undefined} />);
    }
  });
  return (
    <>
      <Tag x={100} y={140} start={L(0, 0.15)} color={VIO} size={52}>
        <Tex tex="12 = 4 \times 3" size={56} />
      </Tag>
      <Tag x={520} y={140} start={L(0, 0.55)} color={VIO} size={52}>
        <Tex tex="3 \nmid (n+2)" size={56} />
      </Tag>
      <Tag x={950} y={140} start={L(1, 0.15)} color={VIO} size={52}>
        <Tex tex="n \text{ even}, 4 \nmid n" size={56} />
      </Tag>
      {Array.from({ length: 12 }, (_, k) => (
        <Note key={k} x={GX(k) - 40} y={Y.head - 30} start={L(1, 0.3)} size={48} color={C.muted}>
          <span style={{ display: 'inline-block', width: 80, textAlign: 'center' }}>{k + 1}</span>
        </Note>
      ))}
      {cells}
      <Note x={GX(5) - 20} y={Y.dots - 40} start={L(1, 0.6)} size={56} color={C.muted}>⋮</Note>
      <Eq x={1500} y={Y.r1 - 30} tex="10 + 2 = 12" size={50} start={L(2, 0.7)} color={RED} />
      <Eq x={1500} y={Y.r2 - 10} tex="12 \times 2 = 24" size={54} start={L(3, 0.5)} color={GREEN} />
      <Dash x={GX(0) - 62} y={Y.r13 - 40} w={6 * 112 + 12} h={80} start={L(4, 0.2)} color={GOLD} dashed={false} />
      <Eq x={1500} y={Y.r13 - 100} tex="24 + 2 = 26" size={54} start={L(5, 0.8)} color={GREEN} />
      <Badge x={1690} y={Y.r13 + 86} value="26" start={L(5, 0.85)} />
      <Chime start={L(5, 0.97)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.15)} style={{ left: 200, top: 190, border: `6px solid ${GREEN}`, borderRadius: 30, padding: '28px 48px', background: C.card, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
        <div style={{ fontSize: 56, fontWeight: 900, marginBottom: 12 }}>The extra prime copies</div>
        <Tex tex="\text{product} \div \operatorname{lcm} = \text{the extra prime copies}" size={64} />
      </Fade>
      <Fade start={L(0, 0.6)} style={{ left: 480, top: 500, background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '12px 44px' }}>
        <Tex tex="2 \cdot 2 \cdot 2 \times 3 = 24" size={80} />
      </Fade>
      <SignOff start={L(1, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(1),
  'sol1-idea': Idea,
  'sol1-big': Big,
  'sol1-three': Three,
  'sol1-two': Two,
  'sol1-count': Count,
  'sol2-rows': Rows,
  traps: Traps,
  variant: Variant,
  try2: makePause(2),
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: five generic tiles with ×, "= 24 × LCM" below, a few 2/3 chips. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which n', 'Work?']}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {GEN.map((g, i) => (
          <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 98, height: 100, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>{g}</div>
            {i < 4 && <div style={{ fontSize: 40, fontWeight: 900, color: VIO }}>×</div>}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, height: 54 }}>
        {[2, 3, 2, 2, 3, 2].map((v, i) => (
          <div key={i} style={{ width: 50, height: 50, borderRadius: '50%', background: chipCol(v), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 900 }}>{v}</div>
        ))}
      </div>
      <div style={{ fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap' }}>
        = <span style={{ color: VIO }}>24</span> × LCM
      </div>
    </div>
  </ThumbFrame>
);
