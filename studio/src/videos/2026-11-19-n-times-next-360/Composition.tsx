import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-19-n-times-next-360';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary;
const PU = C.violet; // twos
const BL = C.blue; // the 8
const AM = C.amber; // the 9
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const MUT = C.muted;
const T = String.raw;

const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, t: number) => 1 + 0.2 * Math.max(0, 1 - Math.abs(f - t - 8) / 10);
/** fraction of the way through line i where `w` starts (by character position). */
const wp = (s: Scene, i: number, w: string, off = 0) => {
  const t = s.lines[i].text;
  const k = t.toLowerCase().indexOf(w.toLowerCase());
  if (k < 0) throw new Error(`"${w}" not in line ${i}: ${t}`);
  return Math.min(0.97, k / Math.max(1, t.length) + off);
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- html pieces ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = PU, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: center ? 0 : undefined, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', flex: 'none' }}>{children}</div>
    </div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 48, color = INK, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; center?: boolean; w?: number; still?: boolean }> = ({ x, y, tex, start, end, size = 64, color = INK, box, center, w = 1000, still }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ display: 'inline-block', whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: still ? undefined : `translateY(${(1 - o) * 16}px)` }}>
      {inner}
    </div>
  );
};
const Ring: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number; dashed?: boolean; r?: number }> = ({ x, y, w, h, color, start, end, dashed, r = 16 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: r, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, opacity: o, transform: `scale(${1.15 - 0.15 * o})` }} />;
};
const Badge: React.FC<{ x: number; y: number; w?: number; h?: number; fs?: number; text: React.ReactNode; start: number; end?: number }> = ({ x, y, w = 240, h = 240, fs = 120, text, start, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: h / 2, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: fs, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {text}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const XMk: React.FC<{ x: number; y: number; start: number; end?: number; s?: number; color?: string }> = ({ x, y, start, end, s = 48, color = RED }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 70 70" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <path d="M10 10 L60 60 M60 10 L10 60" stroke={color} strokeWidth={13} strokeLinecap="round" />
    </svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end, s = 48 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** A purple "twos" dot row, centered on cx. */
const Dots: React.FC<{ cx: number; y: number; n: number; start: number; end?: number; r?: number; color?: string }> = ({ cx, y, n, start, end, r = 11, color = PU }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const o = vis(f, start + i * 5, end);
        if (o <= 0.01) return null;
        return <div key={i} style={{ position: 'absolute', left: cx - (n * (2 * r + 8) - 8) / 2 + i * (2 * r + 8), top: y, width: 2 * r, height: 2 * r, borderRadius: r, background: color, border: '2px solid #fff', boxSizing: 'content-box', opacity: o, transform: `scale(${0.5 + 0.5 * o})` }} />;
      })}
    </>
  );
};

/** A piece chip (8 / 9 / 5, or any glued number). */
const Chip: React.FC<{ cx: number; y: number; n: string; color: string; start: number; end?: number; w?: number; h?: number; fs?: number; dots?: number; dotStart?: number; dotColor?: string }> = ({ cx, y, n, color, start, end, w = 150, h = 120, fs = 84, dots = 0, dotStart = 0, dotColor = '#fff' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, borderRadius: 28, background: color, color: '#fff', fontSize: fs, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.8 + 0.2 * o})`, boxShadow: '0 8px 20px rgba(30,40,80,0.15)' }}>
        <span style={{ marginTop: dots ? -14 : 0 }}>{n}</span>
      </div>
      {dots > 0 && <Dots cx={cx} y={y + h - 26} n={dots} start={dotStart} end={end} r={9} color={dotColor} />}
    </>
  );
};

/** A number cell: plain / mid (the glued number) / ok / bad. */
type CellKind = 'plain' | 'mid' | 'ok' | 'bad' | 'ghost';
const Cell: React.FC<{ x: number; y: number; n: string; kind?: CellKind; start: number; end?: number; w?: number; h?: number; fs?: number; mark?: number }> = ({ x, y, n, kind = 'plain', start, end, w = 150, h = 84, fs = 54, mark }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0.01) return null;
  const bc = kind === 'ok' ? OK : kind === 'bad' ? RED : kind === 'mid' ? G : C.line;
  const dim = kind === 'ghost' ? 0.45 : 1;
  const mk = mark ?? start + 10;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, background: kind === 'mid' ? C.primarySoft : C.card, border: `5px solid ${bc}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: kind === 'bad' ? MUT : INK, opacity: o * dim, transform: `translateY(${(1 - o) * 14}px)` }}>
        {n}
      </div>
      {kind === 'bad' && <XMk x={x + w - 30} y={y - 22} start={mk} end={end} s={44} />}
      {kind === 'ok' && <Tick x={x + w - 30} y={y - 22} start={mk} end={end} s={44} />}
    </>
  );
};

/** The two neighbor boxes. */
const BX = [560, 1360]; // box centers
const BW = 380, BH = 150;
const Neighbors: React.FC<{ compact?: boolean; y: number; start: number; end?: number; labels?: [string, string]; tags?: [string, string]; tagStart?: number; link?: boolean; linkStart?: number }> = ({ y, start, end, labels = ['n', 'n + 1'], tags, tagStart = 0, link = true, linkStart, compact }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[0, 1].map((i) => (
        <Card key={i} x={BX[i] - BW / 2} y={y} w={BW} h={compact ? 210 : BH} start={start + i * 4} end={end} color={i ? PU : G} style={{ display: 'flex', alignItems: compact ? 'flex-start' : 'center', justifyContent: compact ? 'flex-start' : 'center', padding: compact ? '4px 20px' : 0 }}>
          <Tex tex={labels[i]} size={compact ? 46 : 84} />
        </Card>
      ))}
      {link && <Txt x={960} y={y + 32} w={360} size={42} align="center" color={MUT} start={linkStart ?? start + 8} end={end}>next door</Txt>}
      {tags && tags.map((t, i) => <Tag key={i} x={BX[i]} y={y - 62} center start={tagStart} end={end} color={i ? PU : MUT} size={40}>{t}</Tag>)}
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// ---------- question card ----------
const NTEX = T`n \times (n + 1)`;
const QCard: React.FC<{ scene: Scene; x: number; y: number; w: number; size: number; marks?: boolean }> = ({ scene, x, y, w, size, marks = true }) => {
  const M = (on: number, node: React.ReactNode) => (marks ? <Mark on={on}>{node}</Mark> : <>{node}</>);
  const tx = (s: string) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size * 1.1} /></span>;
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.6, padding: '16px 30px 26px' }}>
      <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: Math.min(32, size * 0.7), fontWeight: 800, marginBottom: 8 }}>AMC 8-style</div>
      <div>
        What is the {M(at(scene, 0, 0.3), 'smallest')} positive whole number {tx('n')} such that {M(at(scene, 0, 0.55), tx(NTEX))} is divisible by {M(at(scene, 0, 0.85), tx('360'))}?
      </div>
    </Card>
  );
};
const CH = ['44', '63', '72', '80', '135'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start: number | ((i: number) => number); pulseAt?: (i: number) => number }> = ({ x, y, size, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const s = pulseAt ? pulse(f, pulseAt(i)) : 1;
        const st = typeof start === 'number' ? start + i * 2 : start(i);
        const fu = fadeUp(f, st, 10);
        return (
          <div key={i} style={{ ...fu, background: C.card, borderRadius: 18, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 12, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `${fu.transform} scale(${s})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <TexAt x={960} y={190} center w={1700} tex={T`135 \times 136`} start={a(0, 0.02)} size={170} />
      <Txt x={960} y={450} w={1700} size={64} align="center" color={OK} start={a(0, wp(scene, 0, 'really works'))}>a multiple of 360</Txt>
      <Tick x={610} y={450} start={a(0, wp(scene, 0, 'really works'))} s={72} />
      <Tag x={960} y={600} center start={a(0, wp(scene, 0, 'wrong answer'))} color={RED} size={72}>wrong answer?</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  return (
    <Bg>
      <QCard scene={scene} x={60} y={160} w={1800} size={56} />
      <ChoiceRow x={60} y={560} size={72} start={0} pulseAt={(i) => w(1, ['forty-four', 'sixty-three', 'seventy-two', 'eighty', 'one hundred thirty-five'][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <QCard scene={scene} x={60} y={150} w={1800} size={38} marks={false} />
      <ChoiceRow x={60} y={330} size={42} start={0} />
      <Neighbors y={520} start={a(1, 0.03)} tags={['one number', 'the next number']} tagStart={a(1, 0.03)} />
      <TexAt x={960} y={700} center w={1500} tex={T`n \times (n + 1) \div 360`} start={a(1, wp(scene, 1, 'Multiply'))} size={64} />
      <Tag x={1450} y={707} start={a(1, wp(scene, 1, 'go in evenly'))} color={OK} size={44}>whole number</Tag>
      <Tag x={190} y={725} start={a(2, wp(scene, 2, 'We want'))} color={G} size={52}>SMALLEST n</Tag>
      <svg width={160} height={110} viewBox="0 0 160 110" style={{ position: 'absolute', left: 300, top: 600, opacity: vis(useCurrentFrame(), a(2, wp(scene, 2, 'We want'))) }}>
        <path d="M40 100 Q60 30 130 30" stroke={G} strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M110 8 L134 30 L108 52" stroke={G} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} x={60} y={160} w={1180} size={42} marks={false} />
    <ChoiceRow x={60} y={640} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-pieces ----------
const PX = [560, 960, 1360]; // chip centers (top row)
const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const rowY = 175;
  const t1 = a(1, 0.02);
  const e2 = a(3, 0.0);
  const eBoxes1 = a(4, 0);
  const tBoxes2 = a(5, 0);
  // number line
  const NX = (k: number) => 300 + k * 110;
  const NY = 620;
  return (
    <Bg>
      {/* L0 big 360 */}
      <Txt x={960} y={290} w={900} size={240} align="center" color={INK} start={a(0, wp(scene, 0, 'break'))} end={t1 + 4}>360</Txt>
      {/* top row: 360 = 8 x 9 x 5 */}
      <div style={{ position: 'absolute', left: 150, top: rowY + 4, opacity: vis(f, t1), fontSize: 100, fontWeight: 900, color: INK }}>360 =</div>
      <Chip cx={PX[0]} y={rowY} n="8" color={BL} start={w(1, 'eight')} dots={3} dotStart={w(2, 'Eight')} dotColor={PU} />
      <Txt x={760} y={rowY + 5} w={80} size={90} align="center" color={MUT} start={w(1, 'times nine')}>×</Txt>
      <Chip cx={PX[1]} y={rowY} n="9" color={AM} start={w(1, 'nine')} dots={2} dotStart={w(2, 'Nine')} dotColor="#fff" />
      <Txt x={1160} y={rowY + 5} w={80} size={90} align="center" color={MUT} start={w(1, 'times five')}>×</Txt>
      <Chip cx={PX[2]} y={rowY} n="5" color={G} start={w(1, 'five')} />
      {/* L2 prime pieces */}
      <TexAt x={PX[0]} y={325} center w={420} tex={T`8 = \color{${PU}}{2 \times 2 \times 2}`} start={w(2, 'Eight')} end={e2} size={52} />
      <TexAt x={PX[1]} y={325} center w={420} tex={T`9 = 3 \times 3`} start={w(2, 'Nine')} end={e2} size={52} />
      <TexAt x={PX[2]} y={325} center w={420} tex={T`5 = 5`} start={w(2, 'five')} end={e2} size={52} />
      {/* L3 neighbors + rule */}
      <Neighbors y={440} start={a(3, 0.02)} end={eBoxes1} />
      <Card x={310} y={650} w={1300} start={w(3, 'next-door')} end={eBoxes1} color={G} style={{ textAlign: 'center', fontSize: 52, fontWeight: 800, padding: '16px 24px' }}>
        Neighbors share no factor bigger than <span style={{ color: G }}>1</span>
      </Card>
      {/* L4 number line */}
      <div style={{ position: 'absolute', left: NX(0) - 20, top: NY, width: NX(12) - NX(0) + 40, height: 8, borderRadius: 4, background: '#c9cfdd', opacity: vis(f, a(4, 0.02), tBoxes2) }} />
      {range(13).map((k) => {
        const mult = k > 0 && k % 3 === 0;
        const o = vis(f, a(4, 0.02) + k, tBoxes2);
        const pair = k === 6 || k === 7;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: NX(k) - (mult ? 17 : 8), top: NY + 4 - (mult ? 17 : 8), width: mult ? 34 : 16, height: mult ? 34 : 16, borderRadius: 20, background: mult ? G : '#c9cfdd', opacity: o * (mult ? vis(f, w(4, 'multiples')) + 0.0 : 1), border: pair && f >= w(4, 'Neighbors') ? `0px` : undefined }} />
            {mult && <Txt x={NX(k) - 40} y={NY + 30} w={80} size={48} align="center" color={G} start={w(4, 'multiples') + (k / 3) * 3} end={tBoxes2}>{k}</Txt>}
          </div>
        );
      })}
      {[3, 6, 9].map((k, i) => (
        <div key={k}>
          <svg width={NX(k + 3) - NX(k)} height={50} viewBox={`0 0 ${NX(k + 3) - NX(k)} 50`} style={{ position: 'absolute', left: NX(k), top: NY - 70, opacity: vis(f, w(4, 'three apart') + i * 4, tBoxes2) }}>
            <path d={`M2 44 Q${(NX(k + 3) - NX(k)) / 2} -10 ${NX(k + 3) - NX(k) - 2} 44`} stroke={G} strokeWidth={6} fill="none" strokeLinecap="round" />
          </svg>
        </div>
      ))}
      <Tag x={(NX(3) + NX(6)) / 2} y={NY - 150} center start={w(4, 'three apart')} end={tBoxes2} color={G} size={44}>3 apart</Tag>
      {[6, 7].map((k) => (
        <div key={k} style={{ position: 'absolute', left: NX(k) - 15, top: NY - 11, width: 30, height: 30, borderRadius: 15, background: RED, opacity: vis(f, w(4, 'Neighbors'), tBoxes2) }} />
      ))}
      <svg width={NX(7) - NX(6)} height={40} viewBox={`0 0 ${NX(7) - NX(6)} 40`} style={{ position: 'absolute', left: NX(6), top: NY + 80, opacity: vis(f, w(4, 'only one'), tBoxes2) }}>
        <path d={`M2 2 Q${(NX(7) - NX(6)) / 2} 50 ${NX(7) - NX(6) - 2} 2`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <Tag x={(NX(6) + NX(7)) / 2} y={NY + 130} center start={w(4, 'only one')} end={tBoxes2} color={RED} size={44}>1 apart</Tag>
      {/* L5-L6 boxes with pieces */}
      <Neighbors y={450} compact start={tBoxes2} tags={['odd', 'even']} tagStart={w(5, 'always odd')} link={false} />
      <Dropped scene={scene} i={5} word="So the even" cx={BX[1] - 80} y={525} n="8" color={BL} dots={3} dotColor={PU} fromCx={PX[0]} fromY={rowY} dur={22} />
      <Dots cx={BX[0]} y={560} n={1} start={w(5, 'all three twos') + 10} end={a(6, 0)} r={20} />
      <XMk x={BX[0] - 40} y={520} start={w(5, 'all three twos') + 22} end={a(6, 0)} s={80} />
      <Dropped scene={scene} i={6} word="Same for the nine" cx={BX[0]} y={525} n="9" color={AM} dots={2} dotColor="#fff" fromCx={PX[1]} fromY={rowY} dur={22} />
      <Dropped scene={scene} i={6} word="the five sits" cx={BX[1] + 80} y={525} n="5" color={G} fromCx={PX[2]} fromY={rowY} dur={22} />
    </Bg>
  );
};

/** A chip that flies from the top row into a box at the word. */
const Dropped: React.FC<{ scene: Scene; i: number; word: string; cx: number; y: number; n: string; color: string; fromCx: number; fromY: number; dur: number; dots?: number; dotColor?: string }> = ({ scene, i, word, cx, y, n, color, fromCx, fromY, dur, dots = 0, dotColor }) => {
  const f = useCurrentFrame();
  const st = at(scene, i, wp(scene, i, word));
  const p = ease(f, st, dur);
  if (f < st) return null;
  return <Chip cx={lerp(fromCx, cx, p)} y={lerp(fromY, y, p)} n={n} color={color} start={st - 100} w={lerp(150, 130, p)} h={lerp(120, 110, p)} fs={lerp(84, 76, p)} dots={dots} dotStart={st - 100} dotColor={dotColor} />;
};

// ---------- sol1-cases ----------
const CARDS = [
  { x: 60, y: 150 },
  { x: 980, y: 150 },
  { x: 60, y: 500 },
  { x: 980, y: 500 },
];
const CW = 880, CHT = 330;
const NEU = '#eef0f7';
const col = (n: string, c: string) => T`\color{${c}}{${n}}`;
const T8 = col('8', BL), T9 = col('9', AM), T5 = col('5', G);

const CaseCard: React.FC<{ k: number; start: number; end?: number; tex: string; result?: { text: string; start: number } }> = ({ k, start, end, tex, result }) => {
  const f = useCurrentFrame();
  const { x, y } = CARDS[k];
  return (
    <>
      <Card x={x} y={y} w={CW} h={CHT} start={start} end={end} color={PU} style={{ padding: 0 }} />
      <TexAt x={x + 34} y={y + 14} tex={tex} start={start + 4} end={end} size={58} />
      {result && (
        <div style={{ position: 'absolute', left: x + CW - 30 - 250, top: y + 118, width: 250, height: 84, boxSizing: 'border-box', borderRadius: 42, background: NEU, border: `5px solid ${MUT}`, color: INK, fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', opacity: vis(f, result.start, end), transform: `scale(${0.8 + 0.2 * pop(f, result.start)})` }}>
          n = {result.text}
        </div>
      )}
    </>
  );
};
type RC = { n: string; kind?: CellKind; t: number };
const CellRow: React.FC<{ k: number; cells: RC[]; end?: number; markT?: number[] }> = ({ k, cells, end, markT }) => {
  const { x, y } = CARDS[k];
  return (
    <>
      {cells.map((c, i) => (
        <Cell key={i} x={x + 34 + i * 180} y={y + 120} n={c.n} kind={c.kind} start={c.t} end={end} mark={markT?.[i]} />
      ))}
    </>
  );
};
const CNote: React.FC<{ k: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ k, start, end, color = RED, children }) => (
  <Txt x={CARDS[k].x + 34} y={CARDS[k].y + 236} w={800} size={44} color={color} start={start} end={end}>{children}</Txt>
);

const Cases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const cardsEnd = a(8, 0);
  // L0
  const tGlue = w(0, "Let's glue");
  const gp = ease(f, tGlue, 20);
  const l0end = a(1, 0);
  // L6 split
  const t6B = w(6, 'Then one');
  // L8 reveal (after the short pause)
  const tRev = a(8, 0) + 270;
  const rp = ease(f, tRev, 14);
  const chips = [['144', 360], ['80', 760], ['135', 1160], ['359', 1560]] as const;
  const wd = ['One hundred forty-four', 'eighty,', 'one hundred thirty-five', 'three hundred fifty-nine'];
  return (
    <Bg>
      {/* L0 */}
      <Txt x={960} y={150} w={1700} size={84} align="center" color={INK} start={w(0, 'Three pieces')} end={l0end}>
        <span style={{ color: G }}>3</span> pieces, <span style={{ color: PU }}>2</span> numbers
      </Txt>
      <Chip cx={lerp(PX[0], 835, gp)} y={330} n="8" color={BL} start={a(0, 0.02)} end={l0end} />
      <Chip cx={lerp(PX[1], 985, gp)} y={330} n="9" color={AM} start={a(0, 0.02)} end={l0end} />
      <Chip cx={lerp(PX[2], 1360, gp)} y={330} n="5" color={G} start={a(0, 0.02)} end={l0end} />
      <Ring x={lerp(PX[0] - 90, 835 - 90, gp)} y={316} w={lerp(PX[1] - PX[0] + 180, 330, gp)} h={148} color={PU} start={tGlue} end={l0end} r={34} />
      <Neighbors y={585} start={w(0, 'two numbers')} end={l0end} link={false} />
      <Txt x={960} y={500} w={1700} size={52} align="center" color={PU} start={w(0, 'So two')} end={l0end}>two pieces share a number</Txt>
      {/* Card 1 */}
      <CaseCard k={0} start={w(1, 'glue')} end={cardsEnd} tex={T`${T8} \times ${T9} = 72`} result={{ text: '144', start: w(2, 'So n') }} />
      <CellRow k={0} end={a(2, 0)} cells={[{ n: '71', kind: 'bad', t: w(1, 'seventy-one') }, { n: '72', kind: 'mid', t: w(1, 'seventy-two') }, { n: '73', kind: 'bad', t: w(1, 'seventy-three') }]} markT={[w(1, "aren't"), 0, w(1, "aren't") + 4]} />
      <CNote k={0} start={w(1, "aren't")} end={a(2, 0)}>not multiples of 5</CNote>
      <CellRow k={0} end={cardsEnd} cells={[{ n: '144', kind: 'mid', t: w(2, 'Next') }, { n: '145', kind: 'ok', t: w(2, 'Its neighbor') }]} markT={[0, w(2, 'ends in')]} />
      <CNote k={0} start={w(2, 'ends in')} end={cardsEnd} color={OK}>ends in 5</CNote>
      {/* Card 2 */}
      <CaseCard k={1} start={w(3, 'Glue')} end={cardsEnd} tex={T`${T8} \times ${T5} = 40`} result={{ text: '80', start: w(4, 'So n') }} />
      <CellRow k={1} end={a(4, 0)} cells={[{ n: '39', kind: 'bad', t: w(3, 'thirty-nine') }, { n: '40', kind: 'mid', t: w(3, 'forty.') }, { n: '41', kind: 'bad', t: w(3, 'forty-one') }]} markT={[w(3, "aren't"), 0, w(3, "aren't") + 4]} />
      <CNote k={1} start={w(3, "aren't")} end={a(4, 0)}>not multiples of 9</CNote>
      <CellRow k={1} end={cardsEnd} cells={[{ n: '80', kind: 'mid', t: w(4, 'Next') }, { n: '81', kind: 'ok', t: w(4, 'Its neighbor') }]} markT={[0, w(4, 'is nine')]} />
      <TexAt x={CARDS[1].x + 34} y={CARDS[1].y + 226} tex={T`81 = ${T9} \times ${T9}`} start={w(4, 'is nine')} end={cardsEnd} size={54} color={OK} />
      {/* Card 3 */}
      <CaseCard k={2} start={w(5, 'Glue')} end={cardsEnd} tex={T`${T9} \times ${T5} = 45`} result={{ text: '135', start: w(6, 'sits next') }} />
      <CellRow k={2} end={a(6, 0)} cells={[{ n: '44', kind: 'bad', t: w(5, 'forty-four') }, { n: '45', kind: 'mid', t: w(5, 'forty-five') }, { n: '46', kind: 'bad', t: w(5, 'forty-six') }]} markT={[w(5, "aren't"), 0, w(5, "aren't") + 4]} />
      <CNote k={2} start={w(5, "aren't")} end={a(6, 0)}>not multiples of 8</CNote>
      <CellRow k={2} end={t6B} cells={[{ n: '89', kind: 'bad', t: w(6, 'eighty-nine') }, { n: '90', kind: 'mid', t: a(6, 0.02) }, { n: '91', kind: 'bad', t: w(6, 'ninety-one') }]} markT={[w(6, 'ninety-one') - 6, 0, w(6, "don't work")]} />
      <CellRow k={2} end={cardsEnd} cells={[{ n: '135', kind: 'mid', t: t6B }, { n: '136', kind: 'ok', t: w(6, 'one hundred thirty-six') }]} markT={[0, w(6, 'eight times')]} />
      <TexAt x={CARDS[2].x + 34} y={CARDS[2].y + 226} tex={T`136 = ${T8} \times 17`} start={w(6, 'eight times')} end={cardsEnd} size={54} color={OK} />
      {/* Card 4 */}
      <CaseCard k={3} start={w(7, 'Or glue')} end={cardsEnd} tex={T`${T8} \times ${T9} \times ${T5} = 360`} result={{ text: '359', start: w(7, 'Then n') }} />
      <CellRow k={3} end={cardsEnd} cells={[{ n: '359', t: w(7, 'Then n') - 8 }, { n: '360', kind: 'mid', t: w(7, 'three hundred sixty itself') }]} />
      {/* L8 result chips */}
      {chips.map(([n, cx], i) => {
        const win = n === '80';
        const o = vis(f, a(8, 0) + [8, 62, 90, 148][i], undefined);
        const hi = win ? rp : 0;
        const dim = win ? 1 : 1 - 0.55 * rp;
        if (o <= 0.01) return null;
        return (
          <div key={n} style={{ position: 'absolute', left: cx - lerp(150, 200, hi), top: 240 - hi * 30, width: lerp(300, 400, hi), height: lerp(130, 170, hi), borderRadius: 40, background: win && rp > 0 ? OK : PU, color: '#fff', fontSize: lerp(86, 120, hi), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * dim, boxShadow: win && rp > 0 ? '0 16px 40px rgba(33,196,93,0.4)' : '0 8px 20px rgba(30,40,80,0.15)', transform: `translateY(${(1 - o) * 20}px)` }}>
            {n}
          </div>
        );
      })}
      <Txt x={760} y={425} w={400} size={54} align="center" color={OK} start={tRev + 6} end={a(9, 0)}>smallest!</Txt>
      <Confetti x={960} y={640} start={a(8, 0) + 293} seed={19} />
      <Badge x={960} y={640} w={560} h={170} fs={92} text="Choice D" start={a(8, 0) + 293} end={a(9, 0)} />
      <Chime at={a(8, 0) + 312} />
      {/* L9 check */}
      <TexAt x={960} y={520} center w={1800} tex={T`80 \times 81 = 6480 = 360 \times 18`} start={a(9, 0.05)} size={92} color={INK} />
    </Bg>
  );
};

// ---------- sol2 ----------
const TX = (i: number) => 115 + 85 + i * 190; // tile centers
const TY = 470;
const TILES = range(9).map((i) => String(9 * (i + 1)));
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const e6 = a(6, 0);
  const tTile = (i: number) =>
    i === 0 ? w(1, 'Nine,') : i === 1 ? w(1, 'eighteen') : i === 2 ? w(1, 'twenty-seven') : i === 8 ? w(1, 'eighty-one') : w(1, 'and so on') + (i - 3) * 4;
  const gone = [1, 2, 6, 7]; // 18, 27, 63, 72
  const tGone = w(2, 'Keep');
  const gf = ease(f, tGone, 14);
  // pairs: [tile index, cells]
  const pairs: { cx: number; y: number; l: string; r: string; li?: number }[] = [
    { cx: TX(0), y: 660, l: '9', r: '10' },
    { cx: TX(3), y: 660, l: '35', r: '36' },
    { cx: TX(4), y: 660, l: '44', r: '45' },
    { cx: TX(4), y: 750, l: '45', r: '46' },
    { cx: TX(5), y: 660, l: '54', r: '55' },
    { cx: TX(8), y: 660, l: '80', r: '81' },
  ];
  const t3 = a(3, 0.45);
  const PW = 84, PH = 64;
  // cells that are bad: which pair, which side holds the twos
  const bad4 = [0, 3, 4]; // 9|10 (one two in 10), 45|46, 54|55 -> by index in pairs: 0, 3, 4
  const bad5 = [1, 2]; // 35|36, 44|45
  const tw: Record<number, { side: 'l' | 'r'; n: number; t: number }> = {
    0: { side: 'r', n: 1, t: w(4, 'Ten') },
    3: { side: 'r', n: 1, t: w(4, 'forty-six') },
    4: { side: 'l', n: 1, t: w(4, 'fifty-four') },
    1: { side: 'r', n: 2, t: w(5, 'Thirty-six') },
    2: { side: 'l', n: 2, t: w(5, 'forty-four') },
    5: { side: 'l', n: 4, t: w(5, 'sixteen') },
  };
  return (
    <Bg>
      <Tag x={60} y={155} start={a(0, 0.02)} end={e6} color={PU} size={54}>walk the nines</Tag>
      <Tag x={60} y={250} start={w(0, 'Every good')} end={e6} color={AM} size={42}>every good pair holds a multiple of 9</Tag>
      <Tag x={960} y={250} start={w(2, 'multiple of five')} end={e6} color={G} size={42}>also needs a multiple of 5</Tag>
      <Tag x={60} y={338} start={w(4, 'eight')} end={e6} color={BL} size={42}>need 8 = three 2s</Tag>
      {/* tiles */}
      {TILES.map((t, i) => {
        const o = vis(f, tTile(i), e6);
        if (o <= 0.01) return null;
        const g = gone.includes(i) ? gf : 0;
        return (
          <div key={t} style={{ position: 'absolute', left: TX(i) - 80, top: TY - 8 * g, width: 160, height: 120 - 30 * g, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `6px solid ${g > 0.5 ? C.line : AM}`, color: g > 0 ? MUT : INK, fontSize: 70 - 14 * g, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * (1 - 0.55 * g), transform: `scale(${0.85 + 0.15 * o})` }}>
            {t}
          </div>
        );
      })}
      {gone.map((i) => <XMk key={i} x={TX(i) - 22} y={TY - 32} start={tGone + 6} end={e6} s={44} />)}
      <Tag x={960} y={610} center start={w(2, 'end in')} end={a(3, 0)} color={G} size={44}>multiples of 5 end in 0 or 5</Tag>
      {/* pairs */}
      {pairs.map((p, k) => {
        const tw_ = tw[k];
        const isBad = bad4.includes(k) || bad5.includes(k);
        const tBad = tw_.t + 22;
        const isWin = k === 5;
        const tStart = t3 + k * 5;
        const kinds = (side: 'l' | 'r'): CellKind => (isWin ? (f >= tBad ? 'ok' : 'plain') : isBad && f >= tBad ? 'bad' : 'plain');
        return (
          <div key={k}>
            <Cell x={p.cx - PW - 4} y={p.y} w={PW} h={PH} fs={40} n={p.l} kind="plain" start={tStart} end={e6} />
            <Cell x={p.cx + 4} y={p.y} w={PW} h={PH} fs={40} n={p.r} kind="plain" start={tStart} end={e6} />
            {isBad && <Ring x={p.cx - PW - 6} y={p.y - 8} w={2 * PW + 12} h={PH + 16} color={RED} start={tBad} end={e6} r={22} />}
            {isBad && <XMk x={p.cx + PW - 22} y={p.y - 32} start={tBad} end={e6} s={42} />}
            {isWin && <Ring x={p.cx - PW - 6} y={p.y - 8} w={2 * PW + 12} h={PH + 16} color={OK} start={tBad} end={e6} r={22} />}
            {isWin && <Tick x={p.cx + PW - 22} y={p.y - 32} start={tBad} end={e6} s={42} />}
            <Dots cx={tw_.side === 'l' ? p.cx - PW / 2 - 4 : p.cx + PW / 2 + 4} y={p.y + PH + 10} n={tw_.n} start={tw_.t} end={e6} r={isWin ? 10 : 10} />
            <span style={{ display: 'none' }}>{kinds('l')}</span>
          </div>
        );
      })}
      <TexAt x={1450} y={770} tex={T`80 = 16 \times 5`} start={w(5, 'sixteen')} end={e6} size={52} color={OK} />
      {/* L6 */}
      <Card x={260} y={430} w={1400} start={a(6, 0.04)} color={PU} style={{ textAlign: 'center', padding: '30px 30px' }}>
        <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 800, marginBottom: 14 }}>When to pick it</div>
        <div style={{ fontSize: 60, fontWeight: 800 }}>
          one big piece (<span style={{ color: AM }}>9</span>) → few multiples → short list
        </div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; num: string; start: number; end?: number }> = ({ letter, num, start, end }) => (
  <Card x={60} y={170} w={580} h={190} start={start} end={end} color={RED} style={{ display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap' }}>
    <div style={{ fontSize: 56, fontWeight: 800, color: MUT }}>Choice {letter}</div>
    <div style={{ fontSize: 110, fontWeight: 900, color: INK }}>{num}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const e1 = a(2, 0), e2 = a(3, 0), e3 = a(4, 0), e4 = a(6, 0);
  const slide = ease(f, w(3, 'But neither'), 18);
  return (
    <Bg>
      {/* E */}
      <TrapCard letter="E" num="135" start={a(0, 0.04)} end={e1} />
      <TexAt x={700} y={200} tex={T`135 \times 136`} start={w(0, 'One hundred thirty-five times')} end={e1} size={110} />
      <Tick x={1470} y={235} start={w(0, 'really IS')} end={e1} s={80} />
      <Txt x={700} y={350} w={1100} size={56} color={OK} start={w(0, 'multiple of')} end={e1}>a multiple of 360</Txt>
      <Tag x={700} y={470} start={w(1, 'not the smallest')} end={e1} color={RED} size={52}>not the smallest</Tag>
      <TexAt x={700} y={560} tex={T`${T9} \times ${T5} = 45`} start={w(1, 'glued nine')} end={e1} size={80} />
      <TexAt x={1230} y={560} tex={T`80 < 135`} start={w(1, 'But eighty')} end={e1} size={80} color={RED} />
      {/* C */}
      <TrapCard letter="C" num="72" start={a(2, 0.04)} end={e2} />
      <TexAt x={700} y={200} tex={T`72 = ${T8} \times ${T9}`} start={w(2, 'is eight')} end={e2} size={100} />
      <Cell x={700} y={400} w={190} h={120} fs={80} n="72" kind="mid" start={w(2, 'But seventy-two')} end={e2} />
      <Cell x={920} y={400} w={190} h={120} fs={80} n="73" start={w(2, 'and seventy-three')} end={e2} />
      <Tag x={1160} y={420} start={w(2, 'no five')} end={e2} color={RED} size={56}>no 5</Tag>
      <XMk x={1060} y={380} start={w(2, 'no five')} end={e2} s={60} />
      {/* B */}
      <TrapCard letter="B" num="63" start={a(3, 0.04)} end={e3} />
      <Cell x={700} y={220} w={190} h={120} fs={80} n="63" kind="mid" start={w(3, 'sixty-three:')} end={e3} />
      <Cell x={920} y={220} w={190} h={120} fs={80} n="64" start={w(3, 'sixty-four')} end={e3} />
      <Chip cx={795} y={370} n="9" color={AM} start={w(3, 'the nine')} end={e3} />
      <Chip cx={1015} y={370} n="8" color={BL} start={w(3, 'holds the eight') - 12} end={e3} />
      <Chip cx={lerp(1500, 1180, Math.min(1, slide * 1.2)) + 0} y={370} n="5" color={G} start={w(3, 'But neither')} end={e3} />
      <XMk x={1230} y={380} start={w(3, 'But neither') + 22} end={e3} s={64} />
      <Tag x={1300} y={390} start={w(3, 'But neither') + 22} end={e3} color={RED} size={50}>no 5</Tag>
      {/* A */}
      <TrapCard letter="A" num="44" start={a(4, 0.04)} end={e4} />
      <TexAt x={700} y={200} tex={T`${T9} \times ${T5} = 45`} start={w(4, 'glued nine')} end={a(5, 0)} size={100} />
      <Cell x={700} y={400} w={190} h={120} fs={80} n="44" kind="plain" start={w(4, 'its neighbor')} end={e4} />
      <Cell x={920} y={400} w={190} h={120} fs={80} n="45" kind="mid" start={w(4, 'glued nine')} end={a(5, 0)} />
      <TexAt x={700} y={200} tex={T`44 = 4 \times 11`} start={a(5, 0.02)} end={e4} size={100} />
      <Dots cx={795} y={535} n={2} start={w(5, 'two twos')} end={e4} r={16} />
      <Tag x={930} y={415} start={w(5, 'eight needs')} end={e4} color={RED} size={48}>8 needs 3 twos</Tag>
      <XMk x={850} y={372} start={w(5, 'eight needs') + 14} end={e4} s={60} />
      {/* habit */}
      <Card x={210} y={270} w={1500} start={a(6, 0.05)} color={PU} style={{ textAlign: 'center', padding: '40px 40px', fontSize: 66, fontWeight: 800, lineHeight: 1.35 }}>
        Check <span style={{ color: PU }}>EVERY</span> way to share out the pieces before you call one the smallest.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} color={PU} style={{ textAlign: 'center', padding: '30px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.6 }}>
    <div style={{ display: 'inline-block', background: PU, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 14 }}>Your turn</div>
    <div>
      What is the smallest <Tex tex="n" size={size * 1.1} /> so that <span style={{ whiteSpace: 'nowrap' }}><Tex tex={NTEX} size={size * 1.1} /></span> is divisible by <Tex tex="280" size={size * 1.1} />?
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={160} y={250} w={1600} size={62} start={0} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={60} y={230} w={1200} size={44} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA = [
  { x: 60, y: 330 },
  { x: 680, y: 330 },
  { x: 1300, y: 330 },
];
const VW = 560, VH = 330;
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const e5 = a(5, 0);
  const T7 = col('7', AM);
  const vcell = (k: number, i: number, n: string, kind: CellKind, t: number, end: number | undefined, mk?: number) => (
    <Cell key={`${k}-${i}`} x={VA[k].x + 25 + i * 175} y={VA[k].y + 120} w={160} n={n} kind={kind} start={t} end={end} mark={mk} />
  );
  const tRev = a(5, 0) + 74;
  return (
    <Bg>
      <TexAt x={960} y={160} center w={1700} tex={T`280 = ${T8} \times ${T5} \times ${col('7', '#e0479e')}`} start={a(0, 0.06)} end={e5} size={96} />
      {/* card 1 */}
      <Card x={VA[0].x} y={VA[0].y} w={VW} h={VH} start={w(1, 'glue')} end={e5} color={PU} />
      <TexAt x={VA[0].x + 30} y={VA[0].y + 14} tex={T`${T8} \times ${col('7', '#e0479e')} = 56`} start={w(1, 'glue') + 4} end={e5} size={54} />
      {vcell(0, 0, '55', 'ok', w(1, 'Its neighbor'), e5, w(1, 'is a multiple'))}
      {vcell(0, 1, '56', 'mid', w(1, 'fifty-six.') , e5)}
      <Txt x={VA[0].x + 30} y={VA[0].y + 236} w={520} size={42} color={OK} start={w(1, 'is a multiple')} end={e5}>multiple of 5</Txt>
      {/* card 2 */}
      <Card x={VA[1].x} y={VA[1].y} w={VW} h={VH} start={w(2, 'Glue')} end={e5} color={PU} />
      <TexAt x={VA[1].x + 30} y={VA[1].y + 14} tex={T`${T5} \times ${col('7', '#e0479e')} = 35`} start={w(2, 'Glue') + 4} end={e5} size={54} />
      {vcell(1, 0, '34', 'bad', w(2, 'Thirty-four'), e5, w(2, "aren't"))}
      {vcell(1, 1, '35', 'mid', w(2, 'thirty-five.'), e5)}
      {vcell(1, 2, '36', 'bad', w(2, 'thirty-six'), e5, w(2, "aren't") + 4)}
      <Txt x={VA[1].x + 30} y={VA[1].y + 236} w={520} size={42} color={RED} start={w(2, "aren't")} end={e5}>not multiples of 8</Txt>
      {/* card 3 */}
      <Card x={VA[2].x} y={VA[2].y} w={VW} h={VH} start={w(3, 'Gluing')} end={e5} color={PU} />
      <TexAt x={VA[2].x + 30} y={VA[2].y + 14} tex={T`${T8} \times ${T5} = 40`} start={w(3, 'Gluing') + 4} end={e5} size={54} />
      {vcell(2, 0, '39', 'bad', w(3, 'Thirty-nine'), e5, w(3, "aren't"))}
      {vcell(2, 1, '40', 'mid', w(3, 'makes forty'), e5)}
      {vcell(2, 2, '41', 'bad', w(3, 'forty-one'), e5, w(3, "aren't") + 4)}
      <Txt x={VA[2].x + 30} y={VA[2].y + 236} w={520} size={42} color={RED} start={w(3, "aren't")} end={e5}>not multiples of 7</Txt>
      {/* L4 later tries */}
      {[['70', 'seventy'], ['80', 'eighty,'], ['280', 'two hundred eighty itself']].map(([n, wd], i) => (
        <div key={n}>
          <Cell x={200 + i * 520} y={720} w={190} h={96} fs={60} n={n} kind="ghost" start={w(4, wd)} end={e5} />
          <Tag x={410 + i * 520} y={735} start={w(4, wd) + 8} end={e5} color={MUT} size={44}>&gt; 56</Tag>
        </div>
      ))}
      {/* L5 */}
      <Confetti x={960} y={380} start={tRev} seed={5} />
      <Badge x={960} y={380} w={300} h={300} fs={150} text="55" start={tRev} />
      <TexAt x={960} y={620} center w={1800} tex={T`55 \times 56 = 280 \times 11`} start={a(5, 0) + 122} size={96} />
      <Chime at={a(5, 0) + 243} />
      <span style={{ display: 'none' }}>{f}{T7}</span>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string) => a(i, wp(scene, i, word));
  const e = a(3, 0.1);
  const mini = [
    { tex: T`${T8} \times ${T9} = 72`, n: '144' },
    { tex: T`${T8} \times ${T5} = 40`, n: '80' },
    { tex: T`${T9} \times ${T5} = 45`, n: '135' },
    { tex: T`${T8} \times ${T9} \times ${T5} = 360`, n: '359' },
  ];
  return (
    <Bg>
      <TexAt x={960} y={170} center w={1700} tex={T`360 = ${T8} \times ${T9} \times ${T5}`} start={a(0, 0.05)} end={e} size={90} />
      <Chip cx={560} y={310} n="8" color={BL} start={w(0, 'eight')} end={a(2, 0)} />
      <Chip cx={960} y={310} n="9" color={AM} start={w(0, 'nine')} end={a(2, 0)} />
      <Chip cx={1360} y={310} n="5" color={G} start={w(0, 'and five')} end={a(2, 0)} />
      {/* L1 */}
      <Neighbors y={480} compact start={a(1, 0.03)} end={a(2, 0)} link={false} />
      <Chip cx={BX[0] - 80} y={565} n="8" color={BL} start={w(1, 'each of')} end={a(2, 0)} w={130} h={100} fs={72} />
      <Chip cx={BX[0] + 80} y={565} n="5" color={G} start={w(1, 'each of') + 16} end={a(2, 0)} w={130} h={100} fs={72} />
      <Chip cx={BX[1]} y={565} n="9" color={AM} start={w(1, 'each of') + 8} end={a(2, 0)} w={130} h={100} fs={72} />
      <Tag x={960} y={725} center start={w(1, 'no factor')} end={a(2, 0)} color={G} size={52}>share no factor bigger than 1</Tag>
      {/* L2 */}
      {mini.map((m, i) => {
        const win = m.n === '80';
        const st = a(2, 0.05 + i * 0.1);
        return (
          <div key={i}>
            <Card x={60 + i * 455} y={330} w={430} h={250} start={st} end={e} color={win ? OK : PU} style={{ padding: 0 }} />
            <TexAt x={60 + i * 455 + 16} y={350} tex={m.tex} start={st + 4} end={e} size={42} />
            <Txt x={60 + i * 455 + 215} y={470} w={430} size={70} align="center" color={win ? OK : INK} start={st + 8} end={e}>n = {m.n}</Txt>
          </div>
        );
      })}
      <Ring x={60 + 455 - 16} y={314} w={462} h={282} color={OK} start={w(2, 'keep the smallest')} end={e} r={36} />
      <SignOff start={e} text="Glue some pieces!" />
      <span style={{ display: 'none' }}>{f}</span>
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pieces': Pieces,
  'sol1-cases': Cases,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 135 works, still wrong ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: RED }}>135</span>, 'Works.', 'Still', 'wrong?']}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <rect x={10} y={120} width={300} height={230} rx={34} fill="#fff" stroke={G} strokeWidth={12} />
      <rect x={390} y={120} width={300} height={230} rx={34} fill="#fff" stroke={PU} strokeWidth={12} />
      <text x={160} y={275} fontSize={170} fontWeight={900} fill={RED} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
      <text x={540} y={265} fontSize={104} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">n + 1</text>
      <text x={350} y={80} fontSize={54} fontWeight={800} fill={MUT} textAnchor="middle" fontFamily="Nunito, sans-serif">next door</text>
      <text x={350} y={480} fontSize={118} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">n × (n + 1)</text>
      <text x={350} y={600} fontSize={118} fontWeight={900} fill={INK} textAnchor="middle" fontFamily="Nunito, sans-serif">÷ 360</text>
    </svg>
  </ThumbFrame>
);
