import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-fibonacci-zeros-every-fourth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
/** First digits of the real F_1000 (checked by verify.py). */
const DIGITS = '4346655768693745643568852767504062580256';
const FADE = 'linear-gradient(90deg, #000 80%, transparent 98%)';
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#f59e0b';
const GREY = '#c4cad8';
const WORK = '#6b7280';

// ---------- timing ----------
const tf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length))) + off;
};
/** Start frames of each punctuation-separated chunk of line i. */
const seq = (s: Scene, i: number): number[] => {
  const l = s.lines[i];
  const toks = l.text.split(/(?<=[,.!?:])\s+/);
  let off = 0;
  return toks.map((t) => {
    const idx = l.text.indexOf(t, off);
    off = idx + t.length;
    return l.from + Math.round(l.frames * Math.min(0.95, 0.04 + 0.86 * (idx / l.text.length)));
  });
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;
const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 8, 8));

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: vis(f, start, end) }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = GRN, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)`, fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>
      {children}
    </div>
  );
};
const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: vis(f, start, end), transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      {[['vio', VIO], ['grn', OK], ['red', RED], ['org', ORG], ['gry', WORK]].map(([k, c]) => (
        <marker key={k} id={`ah-${k}`} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 z" fill={c} /></marker>
      ))}
    </defs>
    {children}
  </svg>
);
const Path: React.FC<{ d: string; start: number; end?: number; color: string; w?: number; arrow?: string; dash?: string; len?: number }> = ({ d, start, end = INF, color, w = 8, arrow, dash, len = 2400 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ?? `${len}`} strokeDashoffset={dash ? 0 : len * (1 - p)} opacity={vis(f, start, end) * (dash ? p : 1)} markerEnd={arrow ? `url(#ah-${arrow})` : undefined} />;
};
const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color: string; up?: boolean }> = ({ x1, x2, y, start, end = INF, color, up = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? 1 : -1;
  return <path d={`M ${x1} ${y + 26 * s} V ${y} H ${x2} V ${y + 26 * s}`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={vis(f, start, end)} />;
};
const Hl: React.FC<{ on: number; off?: number; color?: string; children: React.ReactNode }> = ({ on, off = INF, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 16) * (1 - ease(f, off, 10));
  return (
    <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 8px', margin: '0 -8px' }}>{children}</span>
  );
};

/** Real Fibonacci value: square-cornered white tile with dark text (never confused with a remainder cell or a place tag). */
const VTile: React.FC<{ cx: number; cy: number; start: number; end?: number; text: string; w?: number; h?: number; fs?: number; border?: string; label?: React.ReactNode; from?: [number, number] }> = ({ cx, cy, start, end = INF, text, w = 130, h = 110, fs = 64, border = C.ink, label, from }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const x = from ? from[0] + (cx - from[0]) * p : cx;
  const y = from ? from[1] + (cy - from[1]) * p : cy;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), transform: `scale(${pop(f, start)})` }}>
      <div style={{ width: w, height: h, boxSizing: 'border-box', background: '#fff', color: C.ink, border: `5px solid ${border}`, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{text}</div>
      {label && <div style={{ position: 'absolute', left: 0, right: 0, top: h + 2, textAlign: 'center', fontSize: 34, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{label}</div>}
    </div>
  );
};
/** Small round grey place tag. */
const PTag: React.FC<{ x: number; y: number; text: string; op?: number }> = ({ x, y, text, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y - 26, transform: 'translateX(-50%)', minWidth: 100, padding: '0 12px', boxSizing: 'border-box', height: 52, borderRadius: 26, background: '#e6e9f2', color: C.muted, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op }}>{text}</div>
);

// ---------- the loop row ----------
const X0 = 270;
const PITCH = 125;
const CX = (k: number) => X0 + PITCH * k;
type CS = { v: string; at: number; c?: string; cAt?: number; mark?: '✓' | '✗'; markAt?: number };
type RingT = { k: number; color: string; start: number; end?: number };
const cs = (v: string | number, at: number, c?: string, cAt?: number, mark?: '✓' | '✗', markAt?: number): CS => ({ v: String(v), at, c, cAt, mark, markAt });
const Cells: React.FC<{ y: number; n: number; place0?: number; cells: (CS | undefined)[]; x0?: number; pitch?: number; w?: number; h?: number; fs?: number; start?: number; end?: number; rings?: RingT[]; tagText?: (k: number) => string }> = ({
  y, n, place0 = 1, cells, x0 = X0, pitch = PITCH, w = 120, h = 100, fs = 64, start = -999, end = INF, rings = [], tagText,
}) => {
  const f = useCurrentFrame();
  const cx = (k: number) => x0 + pitch * k;
  return (
    <div style={{ opacity: vis(f, start, end) }}>
      {range(n).map((k) => {
        const c = cells[k];
        const shown = !!c && f >= c.at;
        const lit = shown && c!.c && f >= (c!.cAt ?? c!.at);
        return (
          <Fragment key={k}>
            <PTag x={cx(k)} y={y - h / 2 - 32} text={tagText ? tagText(k) : String(place0 + k)} />
            <div style={{ position: 'absolute', left: cx(k) - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `5px ${shown ? 'solid' : 'dashed'} ${lit ? c!.c : shown ? '#a99dff' : '#d5d9e4'}`, background: lit ? c!.c : shown ? 'rgba(123,97,255,0.10)' : '#fff', color: lit ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${shown ? pop(f, c!.at) : 1})` }}>
              {shown ? c!.v : ''}
            </div>
            {shown && c!.mark && f >= (c!.markAt ?? c!.at) && (
              <div style={{ position: 'absolute', left: cx(k) - 40, top: y + h / 2 + 2, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 900, color: c!.mark === '✓' ? OK : RED, transform: `scale(${pop(f, c!.markAt ?? c!.at)})` }}>{c!.mark}</div>
            )}
          </Fragment>
        );
      })}
      {rings.map((r, i) => (f >= r.start && f < (r.end ?? INF) ? (
        <div key={i} style={{ position: 'absolute', left: cx(r.k) - w / 2 - 10, top: y - h / 2 - 10, width: w + 20, height: h + 20, boxSizing: 'border-box', border: `8px solid ${r.color}`, borderRadius: 32, opacity: vis(f, r.start, r.end ?? INF) }} />
      ) : null))}
    </div>
  );
};
/** Working under a cell. Hard cut at `end`: the spoken numbers are only ~0.5 s apart, too short for a fade-out. */
const Work: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number }> = ({ x, y, start, end = INF, tex, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 4), transform: 'translateX(-50%)' }}><Tex tex={tex} size={size} color={WORK} /></div>;
};

const R9a = [1, 1, 2, 3, 5, 8, 4, 3, 7, 1, 8, 0];
const R9b = [8, 8, 7, 6, 4, 1, 5, 6, 2, 8, 1, 0];
const R3 = [1, 1, 2, 0, 2, 2, 1, 0, 1, 1];

// ---------- the question card ----------
type HlWin = [number, number];
const CHOICES = ['83', '125', '166', '167', '250'];
const QCard: React.FC<{ start: number; hl?: { a?: HlWin; b?: HlWin }; choices?: number[]; end?: number }> = ({ start, hl = {}, choices, end = INF }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  const W = (k: 'a' | 'b'): HlWin => hl[k] ?? [INF, INF];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1380, height: 330, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
        <div style={{ height: 96, display: 'flex', alignItems: 'center' }}>
          <Tex tex={T`F_1 = F_2 = 1,\;\; F_{n+2} = F_{n+1} + F_n`} size={62} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.45, marginTop: 10 }}>
          For how many <Tex tex="n" size={52} />, <Tex tex={T`1 \le n \le 1000`} size={52} />, is <Tex tex="F_n" size={52} /> <Hl on={W('a')[0]} off={W('a')[1]} color="rgba(12,194,129,0.28)">divisible by 3</Hl> <Hl on={W('b')[0]} off={W('b')[1]} color="rgba(245,158,11,0.32)">but not by 9</Hl>?
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 480, display: 'flex', gap: 22, opacity: o }}>
        {CHOICES.map((c, i) => {
          const s = choices ? choices[i] : -999;
          return (
            <div key={i} style={{ opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 10)) * 24}px)`, background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          );
        })}
      </div>
    </>
  );
};
const FIB6 = [1, 1, 2, 3, 5, 8];

// ---------- nested boxes (multiples of 3 / of 9) ----------
const Nested: React.FC<{ x: number; y: number; start: number; end?: number; outAt?: number; orangeOnly?: number; label3?: boolean }> = ({ x, y, start, end = INF, outAt = INF, orangeOnly = INF, label3 = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = 640, H = 350, w = 340, h = 230;
  const slide = ease(f, outAt, 20);
  const ox = x + 280 + slide * 380, oy = y + 100;
  const greenP = ease(f, outAt + 14, 16);
  const hideBig = ease(f, orangeOnly, 12);
  return (
    <div style={{ opacity: vis(f, start, end) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, boxSizing: 'border-box', borderRadius: 28, border: `6px solid ${greenP > 0.5 ? OK : VIO}`, background: greenP > 0 ? `rgba(33,196,93,${0.22 * greenP})` : 'rgba(123,97,255,0.10)', opacity: 1 - hideBig }}>
        {label3 && <div style={{ position: 'absolute', left: 24, top: 14, fontSize: 48, fontWeight: 900, color: greenP > 0.5 ? OK : VIO }}>{greenP > 0.5 ? 'counted' : 'multiples of 3: 250'}</div>}
      </div>
      <div style={{ position: 'absolute', left: ox, top: oy, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${ORG}`, background: 'rgba(245,158,11,0.22)', color: ORG, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 1.15 }}>
        <span>multiples<br />of 9: 83</span>
      </div>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t209 = tf(scene, 0, 'two hundred nine');
  const tSmall = tf(scene, 1, 'remainders');
  const tNine = tf(scene, 1, 'nine divides');
  return (
    <>
      <PTag x={190} y={206} text="place 1000" />
      <div style={{ position: 'absolute', left: 60, top: 250, width: 1400, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 30, overflow: 'hidden', boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${pop(f, 0)})` }}>
        <div style={{ fontSize: 76, fontWeight: 900, color: C.ink, WebkitMaskImage: FADE, width: 1340, overflow: 'hidden', whiteSpace: 'nowrap', letterSpacing: 4 }}>{DIGITS}</div>
      </div>
      <Chip x={1500} y={285} start={tNine} color={ORG} size={72}>÷ 9 ?</Chip>
      <Chip x={370} y={158} start={t209} color={VIO} size={56}>209 digits</Chip>
      {range(9).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 520 + 130 * k - 50, top: 520, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 26, border: '5px solid #a99dff', background: 'rgba(123,97,255,0.10)', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, tSmall + k * 5, 8), transform: `scale(${pop(f, tSmall + k * 5)})` }}>{k}</div>
      ))}
      <Label x={260} y={535} start={tSmall} size={44} color={C.muted}>remainders</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hl = { a: [tf(scene, 2, 'divided by three'), INF] as HlWin, b: [tf(scene, 2, 'but not by nine'), INF] as HlWin };
  const ch = [0, 1, 2, 3, 4].map((i) => L(2, 0.55 + i * 0.07));
  const arrows = [2, 3, 4, 5];
  return (
    <>
      <QCard start={-999} hl={hl} choices={ch} />
      <Svg>
        {arrows.map((k) => (
          <Fragment key={k}>
            <Path d={`M ${CX(k - 2)} 728 Q ${CX(k - 1)} 640 ${CX(k) - 12} 722`} start={L(1, 0.35) + (k - 2) * 9} end={INF} color={VIO} w={3} arrow="vio" len={600} />
            <Path d={`M ${CX(k - 1)} 728 Q ${CX(k - 0.5)} 670 ${CX(k) + 12} 722`} start={L(1, 0.35) + (k - 2) * 9 + 4} end={INF} color={VIO} w={3} arrow="vio" len={600} />
          </Fragment>
        ))}
      </Svg>
      {FIB6.map((v, k) => (
        <VTile key={k} cx={CX(k)} cy={790} w={110} h={100} fs={58} start={L(1, 0.18) + k * 9} text={String(v)} label={undefined} />
      ))}
      {f < 0 && null}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {/* card 1: 3 */}
      <VTile cx={330} cy={240} w={150} h={130} fs={84} start={4} text="3" />
      <Label x={330} y={320} start={4} size={34} color={C.muted}>Fibonacci value</Label>
      <TexAt x={540} y={170} start={L(0, 0.4)} tex={T`3 \div 3 = 1`} size={60} />
      <Label x={880} y={178} start={L(0, 0.4)} size={60} color={OK} weight={900}>✓</Label>
      <TexAt x={540} y={270} start={L(0, 0.65)} tex={T`3 \div 9`} size={60} />
      <Label x={800} y={278} start={L(0, 0.65)} size={60} color={RED} weight={900}>✗</Label>
      <Chip x={1000} y={210} start={L(0, 0.85)} end={L(1, 0)} color={OK} size={56}>counts</Chip>
      {/* card 2: 144 */}
      <VTile cx={330} cy={480} w={190} h={130} fs={84} start={L(1, 0.02)} text="144" />
      <TexAt x={540} y={440} start={L(1, 0.15)} tex={T`144 = 9 \times 16`} size={60} />
      <Chip x={1100} y={450} start={L(1, 0.7)} color={ORG} size={56}>out</Chip>
      {/* number line of places */}
      <Svg>
        <line x1={160} y1={720} x2={1760} y2={720} stroke={WORK} strokeWidth={6} strokeLinecap="round" opacity={ease(useCurrentFrame(), L(2, 0.05), 14)} />
      </Svg>
      {[['1', 160], ['2', 360], ['3', 560], ['…', 1000]].map(([t, x]) => (
        <Fragment key={String(t)}>
          <PTag x={Number(x)} y={670} text={String(t)} op={ease(useCurrentFrame(), L(2, 0.1), 10)} />
        </Fragment>
      ))}
      <PTag x={1760} y={670} text="1000" op={ease(useCurrentFrame(), L(2, 0.5), 10)} />
      <Label x={960} y={750} start={L(2, 0.2)} size={48} color={C.muted}>count the places</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-999} choices={[-999, -999, -999, -999, -999]} />
    <Countdown scene={scene} seconds={5} x={1685} y={470} tick={TICK} />
  </>
);

const SolIdea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [13, 21, 34, 55];
  const rem = [1, 0, 1, 1];
  const s0 = seq(scene, 0);
  const tShrink = tf(scene, 0, 'remainders');
  const tDots = L(3, 0.1);
  return (
    <>
      {vals.map((v, k) => (
        <Fragment key={v}>
          <VTile cx={500 + 240 * k} cy={260} w={140} h={110} start={4 + k * 8} text={String(v)} end={INF} />
          {f >= tShrink + k * 8 && (
            <div style={{ position: 'absolute', left: 500 + 240 * k - 50, top: 440, width: 100, height: 90, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${rem[k] === 0 ? VIO : '#a99dff'}`, background: rem[k] === 0 ? VIO : 'rgba(123,97,255,0.10)', color: rem[k] === 0 ? '#fff' : C.ink, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, tShrink + k * 8)})` }}>{rem[k]}</div>
          )}
        </Fragment>
      ))}
      <Label x={250} y={462} start={tShrink} size={40} color={C.muted}>remainder ÷ 3</Label>
      <Label x={250} y={278} start={4} size={40} color={C.muted}>real value</Label>
      <TexAt x={560} y={590} start={L(1, 0.1)} end={L(2, 0)} tex={T`21 = 3 \times 7`} size={64} />
      <Chip x={1130} y={592} start={L(1, 0.5)} end={L(2, 0)} color={VIO} size={48}>remainder 0 = multiple of 3</Chip>
      <Chip x={460} y={600} start={L(2, 0.1)} color={VIO} size={52}>add the last two</Chip>
      <Chip x={460} y={690} start={tf(scene, 2, 'If you reach')} color={RED} size={52}>3 or more → − 3</Chip>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1250 + 110 * k, top: 640, width: 80, height: 80, borderRadius: '50%', background: k < 3 ? VIO : OK, opacity: ease(f, tDots + k * 5, 8) * (1 - ease(f, L(3, 0.7), 10) * (k < 3 ? 0.65 : 0)), transform: `translateX(${k < 3 ? ease(f, L(3, 0.4), 18) * 40 : 0}px) translateY(${k < 3 ? -ease(f, L(3, 0.4), 18) * 90 : 0}px)` }} />
      ))}
      <TexAt x={1250} y={740} start={L(3, 0.45)} tex={T`4 - 3 = 1`} size={56} color={OK} />
      {s0.length < 0 && null}
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const y = 380;
  const s0 = seq(scene, 0);
  const s2 = seq(scene, 2);
  const t4 = tf(scene, 1, 'zero');
  const t = [s0[0], s0[0] + 14, tf(scene, 0, 'is two'), t4, s2[0], s2[1], s2[2], s2[3], s2[4], tf(scene, 2, 'one again')];
  const cells: (CS | undefined)[] = R3.map((v, k) => cs(v, t[k], v === 0 ? VIO : undefined));
  const works = [['2+0=2', 4], ['0+2=2', 5], ['2+2=4 \\to 1', 6], ['2+1=3 \\to 0', 7], ['1+0=1', 8], ['0+1=1', 9]] as const;
  const wStart = [s2[0], s2[1], s2[2], s2[3], s2[4], tf(scene, 2, 'one again')];
  const tLoop = L(3, 0.45);
  return (
    <>
      <Label x={60} y={445} start={4} size={44} color={C.muted} center={false} weight={800}>remainder ÷ 3</Label>
      <Cells y={y} n={10} cells={cells} rings={[
        { k: 3, color: OK, start: tf(scene, 4, 'places four'), end: INF }, { k: 7, color: OK, start: tf(scene, 4, 'and eight'), end: INF },
      ]} />
      <Work x={CX(2)} y={y + 130} start={tf(scene, 0, 'is two')} end={L(1, 0)} tex={T`1 + 1 = 2`} size={52} />
      <TexAt x={CX(3) - 190} y={y + 130} start={tf(scene, 1, 'One plus two')} end={L(2, 0)} tex={T`1 + 2 = 3,\; 3 - 3 = 0`} size={52} />
      <VTile cx={CX(3)} cy={190} w={110} h={100} fs={60} start={tf(scene, 1, 'three')} end={L(2, 0)} text="3" label={undefined} />
      <Label x={CX(3) + 200} y={165} start={tf(scene, 1, 'three')} end={L(2, 0)} size={34} color={C.muted}>real value</Label>
      {works.map(([tx], i) => (
        <Work key={i} x={CX(works[i][1])} y={y + 70} start={wStart[i]} end={wStart[i + 1] ?? L(3, 0)} tex={tx} />
      ))}
      <Svg>
        <Bracket x1={CX(0) - 62} x2={CX(1) + 62} y={228} start={L(3, 0.1)} end={INF} color={VIO} />
        <Bracket x1={CX(8) - 62} x2={CX(9) + 62} y={228} start={tLoop} end={INF} color={VIO} />
        <Path d={`M ${CX(0)} 225 Q ${(CX(0) + CX(8)) / 2} 155 ${CX(8)} 225`} start={tLoop + 6} color={VIO} w={7} arrow="vio" len={1300} />
      </Svg>
      <Label x={(CX(0) + CX(8)) / 2} y={118} start={tLoop + 10} size={52} color={VIO} weight={900}>8 places</Label>
      <Chip x={60} y={720} start={tf(scene, 4, 'every fourth')} color={OK} size={50}>every 4th number</Chip>
      {[4, 8, 12, 16].map((p, i) => (
        <Chip key={p} x={640 + 150 * i} y={720} center start={tf(scene, 4, 'places four') + i * 10} color={OK} size={52} soft>{p}</Chip>
      ))}
      <Label x={640 + 150 * 4 + 20} y={722} start={tf(scene, 4, 'places four') + 40} size={56} color={C.muted}>…</Label>
    </>
  );
};

const SolNine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const y1 = 380, y2 = 620, y3 = 800;
  const s1 = seq(scene, 1);
  const s2 = seq(scene, 2);
  const s4 = seq(scene, 4);
  const t13 = s1[6];
  const t4 = s1[7];
  const c1: (CS | undefined)[] = R9a.map((v, k) => {
    if (k < 6) return cs(v, s1[k]);
    if (k === 6) return cs(v, t4);
    return cs(v, s2[k - 7], k === 11 ? ORG : undefined, s2[4]);
  });
  const c2: (CS | undefined)[] = R9b.map((v, k) => cs(v, s4[k], k === 11 ? ORG : undefined));
  const tRow3 = tf(scene, 5, 'one and one');
  const c3: (CS | undefined)[] = [cs(1, tRow3), cs(1, tRow3 + 12)];
  const w2 = [['8+4=12 \\to 3', 7], ['4+3=7', 8], ['3+7=10 \\to 1', 9], ['7+1=8', 10], ['1+8=9 \\to 0', 11]] as const;
  const tLoop = tf(scene, 5, 'twenty-four places');
  return (
    <>
      <Chip x={960} y={110} center start={4} end={L(0, 0.35)} color={VIO} size={46}>add the last two</Chip>
      <Chip x={960} y={110} center start={L(0, 0.35)} color={ORG} size={46}>9 or more → − 9</Chip>
      <Label x={60} y={200} start={L(0, 0.5)} size={42} color={C.muted} center={false}>remainder ÷ 9</Label>
      <Cells y={y1} n={12} cells={c1} start={L(0, 0.4)} rings={[
        { k: 11, color: ORG, start: s2[5], end: L(3, 0) },
        { k: 11, color: ORG, start: tLoop + 20 },
      ]} />
      <Work x={CX(6) - 40} y={y1 + 80} start={t13} end={L(2, 0)} tex={T`5+8=13 \to 4`} size={48} />
      {w2.map(([tx, k], i) => (
        <Work key={i} x={CX(k)} y={y1 + 70} start={s2[i]} end={i < 4 ? s2[i + 1] : L(3, 0)} tex={tx} />
      ))}
      <VTile cx={CX(11)} cy={200} w={150} h={100} fs={58} start={s2[5]} end={L(3, 0)} text="144" />
      <Label x={CX(11) - 215} y={175} start={s2[5]} end={L(3, 0)} size={34} color={C.muted}>real value</Label>
      <Chip x={960} y={480} center start={L(3, 0.05)} end={L(4, 0)} color={ORG} size={52} soft>every 12th place ?</Chip>
      <Label x={1560} y={450} start={L(4, 0.02)} size={42} color={C.muted}>remainder ÷ 9, places 13 to 24</Label>
      <Cells y={y2} n={12} place0={13} cells={c2} start={L(4, 0)} rings={[{ k: 11, color: ORG, start: tLoop + 20 }]} />
      <Cells y={y3} n={2} cells={c3} x0={CX(0)} w={100} h={80} fs={52} start={tRow3 - 6} tagText={(k) => String(25 + k)} rings={[]} />
      <Svg>
        <Path d={`M ${CX(0) - 90} ${y1 - 30} Q ${CX(0) - 190} ${(y1 + y3) / 2} ${CX(0) - 70} ${y3}`} start={tLoop} color={VIO} w={7} arrow="vio" len={900} />
      </Svg>
      <Label x={CX(1) + 90} y={y3 - 22} start={tLoop + 8} size={50} color={VIO} weight={900} center={false}>24 places</Label>
      <Chip x={1200} y={750} center start={L(6, 0.05)} color={OK} size={56}>every 12th number</Chip>
      {f < 0 && null}
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tOut = tf(scene, 3, 'Take them out');
  const tEnd = lineEnd(scene, 3);
  return (
    <>
      <TexAt x={80} y={200} start={L(0, 0.3)} tex={T`1000 \div 4 = 250`} size={72} color={VIO} />
      <TexAt x={80} y={330} start={L(1, 0.3)} tex={T`1000 \div 12 = 83 \text{ r } 4`} size={72} color={ORG} />
      <Nested x={880} y={170} start={L(2, 0.05)} outAt={tOut} />
      <TexAt x={80} y={470} start={tf(scene, 3, 'Two hundred fifty minus')} tex={f >= tf(scene, 3, 'one hundred sixty-seven') ? T`250 - 83 = 167` : T`250 - 83 = \phantom{167}`} size={80} color={OK} />
      <Answer x={560} y={730} value="167" start={tEnd} chime={CHIME} />
      <Chip x={720} y={705} start={tEnd} color={OK} size={64}>Choice D</Chip>
    </>
  );
};

const BarCells: React.FC<{ y: number; start: number; end?: number; vals?: boolean; x0?: number; pitch?: number; w?: number; h?: number; marks?: boolean; markAt?: number; ringAt?: number; tags?: boolean; label?: string }> = ({ y, start, end = INF, vals = false, x0 = 250, pitch = 125, w = 108, h = 90, marks = false, markAt = -999, ringAt = INF, tags = true, label }) => {
  const f = useCurrentFrame();
  const rem: Record<number, string> = { 3: '3', 7: '3', 11: '0' };
  return (
    <div style={{ opacity: vis(f, start, end) }}>
      {range(12).map((k) => {
        const g = k === 3 || k === 7, o = k === 11;
        const col = g ? OK : o ? ORG : '#a99dff';
        const on = (g || o) && marks && f >= markAt;
        return (
          <Fragment key={k}>
            {tags && <PTag x={x0 + pitch * k} y={y - h / 2 - 32} text={String(k + 1)} />}
            <div style={{ position: 'absolute', left: x0 + pitch * k - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${on ? col : '#cfc8ff'}`, background: on ? col : 'rgba(123,97,255,0.07)', color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {vals && on ? rem[k] : ''}
            </div>
            {on && <div style={{ position: 'absolute', left: x0 + pitch * k - 40, top: y + h / 2, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: o ? RED : OK }}>{o ? '✗' : '✓'}</div>}
            {(g || o) && f >= ringAt && f < markAt && <div style={{ position: 'absolute', left: x0 + pitch * k - w / 2 - 10, top: y - h / 2 - 10, width: w + 20, height: h + 20, boxSizing: 'border-box', border: `8px solid ${OK}`, borderRadius: 30 }} />}
          </Fragment>
        );
      })}
      {label && <div style={{ position: 'absolute', left: 30, top: y - 28, fontSize: 40, fontWeight: 900, color: C.muted, width: 150, lineHeight: 1.1 }}>{label}</div>}
    </div>
  );
};

const SolCopy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const y1 = 300, y2 = 580;
  const tPair = tf(scene, 1, 'eight and eight');
  const s2 = seq(scene, 2);
  const tAll = L(2, 0.04);
  const c1: (CS | undefined)[] = R9a.map((v, k) => cs(v, -999, k === 11 ? ORG : undefined));
  const c2: (CS | undefined)[] = R9b.map((v, k) => {
    const at2 = k === 0 ? tPair : k === 1 ? tPair + 14 : tAll + 12 + (k - 2) * 8;
    const col = k === 3 || k === 7 ? OK : k === 11 ? ORG : undefined;
    return cs(v, at2, col, L(3, 0.1));
  });
  const c1g: (CS | undefined)[] = R9a.map((v, k) => cs(v, -999, k === 3 || k === 7 ? OK : k === 11 ? ORG : undefined, L(3, 0.1)));
  const tSq = L(4, 0.05);
  const blocks = [0, 1, 2];
  return (
    <>
      <Label x={60} y={130} start={4} end={tSq} size={40} color={C.muted} center={false}>remainder ÷ 9, block 1 (places 1 to 12)</Label>
      <Cells y={y1} n={12} cells={f < L(3, 0.1) ? c1 : c1g} end={tSq} rings={[{ k: 11, color: ORG, start: L(0, 0.2), end: L(1, 0) }]} />
      <Label x={60} y={650} start={tf(scene, 1, 'eight and eight')} end={tSq} size={40} color={C.muted} center={false}>remainder ÷ 9, block 2 (places 13 to 24)</Label>
      <Cells y={y2} n={12} place0={13} cells={c2} end={tSq} />
      <Svg>
        {range(12).map((k) => {
          const st = k < 2 ? tPair + (k === 1 ? 14 : 0) - 8 : tAll + 6 + (k - 2) * 8;
          return <Path key={k} d={`M ${CX(k)} 360 V 455`} start={st} end={tSq} color={VIO} w={6} arrow="vio" len={90} />;
        })}
      </Svg>
      {range(12).map((k) => (
        <Label key={k} x={CX(k) + 16} y={378} start={k < 2 ? tPair + k * 14 - 6 : tAll + 6 + (k - 2) * 8} end={tSq} size={48} color={VIO} weight={900} center={false}>×8</Label>
      ))}
      <TexAt x={CX(1)} y={700} center start={s2[1] + 30} end={tSq} tex={T`8 \times 2 = 16 \to 7`} size={52} color={WORK} />
      <TexAt x={CX(5)} y={700} center start={s2[1] + 70} end={tSq} tex={T`8 \times 3 = 24 \to 6`} size={52} color={WORK} />
      <Chip x={1450} y={695} center start={L(3, 0.35)} end={tSq} color={VIO} size={50}>8 = 2·2·2,  9 = 3·3</Chip>
      {blocks.map((b) => (
        <BarCells key={b} y={280 + 190 * b} start={tSq + b * 8} marks markAt={-999} tags={b === 0} x0={310} pitch={115} w={100} h={84} />
      ))}
      {blocks.map((b) => (
        <Label key={b} x={30} y={254 + 190 * b} start={tSq + b * 8} size={40} color={C.muted} center={false}>{`block ${b + 1}`}</Label>
      ))}
      <Label x={1000} y={780} start={tSq + 24} size={52} color={VIO} center>block 1, 2, 3, …</Label>
    </>
  );
};

const SolBlock: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const yb = 320;
  const s1 = seq(scene, 1);
  const t3 = L(3, 0);
  const tEnd6 = lineEnd(scene, 6);
  const tGiant = L(5, 0.05);
  const sx = 120, sw = 1180;
  const ly = 600;
  const loose = [997, 998, 999, 1000];
  const ord = ['1st', '2nd', '3rd', '4th'];
  const tLoose = L(4, 0.05);
  return (
    <>
      {/* bar of block 1 */}
      <Label x={60} y={130} start={4} end={t3} size={44} color={C.muted} center={false}>block 1, places 1 to 12</Label>
      <Label x={60} y={185} start={L(1, 0.05)} end={t3} size={40} color={C.muted} center={false}>remainder ÷ 9 at places 4, 8, 12</Label>
      <BarCells y={yb + 40} start={2} end={t3} vals marks markAt={L(1, 0.1)} ringAt={L(0, 0.1)} />
      <Chip x={60} y={490} start={L(2, 0.05)} end={t3} color={VIO} size={48}>2 per block</Chip>
      <TexAt x={460} y={480} start={tf(scene, 2, 'Eighty-three')} end={t3} tex={T`83 \times 2 = 166`} size={64} color={VIO} />
      {/* repeated bars (checks and crosses only) */}
      <BarCells y={610} start={L(2, 0.05)} end={t3} marks markAt={L(2, 0.1)} tags={false} x0={250} pitch={125} w={108} h={60} label="block 2" />
      <BarCells y={730} start={L(2, 0.12)} end={t3} marks markAt={L(2, 0.2)} tags={false} x0={250} pitch={125} w={108} h={60} label="block 3" />
      {/* long strip */}
      <StripBlocks y={ly} start={t3} sx={sx} sw={sw} />
      <Label x={sx + sw / 2} y={ly - 130} start={t3 + 6} size={52} color={VIO} weight={900}>83 blocks</Label>
      <PTag x={sx + sw - 30} y={ly - 80} text="996" op={ease(useCurrentFrame(), t3 + 14, 10)} />
      {loose.map((p, k) => {
        const lit = k === 3 && true;
        return <LooseCell key={p} x={1390 + 125 * k} y={ly} place={p} ord={ord[k]} start={t3 + 24 + k * 4} litAt={k === 3 ? tf(scene, 4, 'so it counts') : INF} tagAt={tLoose + k * 6} />;
      })}
      <TexAt x={160} y={ly + 130} start={t3 + 10} end={tf(scene, 5, 'giant') - 0} tex={T`83 \times 12 = 996`} size={64} />
      {/* giant tile returns */}
      <PTag x={190} y={150} text="place 1000" op={ease(useCurrentFrame(), tGiant, 10)} />
      <GiantTile start={tGiant} />
      <Chip x={1480} y={210} start={tf(scene, 5, 'Three divides')} color={OK} size={56}>÷ 3 ✓</Chip>
      <Chip x={1480} y={300} start={tf(scene, 5, "nine doesn't")} color={RED} size={56}>÷ 9 ✗</Chip>
      <TexAt x={620} y={ly + 130} start={L(6, 0.04)} tex={f >= tf(scene, 6, 'one hundred sixty-seven') ? T`166 + 1 = 167` : T`166 + 1 = \phantom{167}`} size={72} color={OK} />
      <Label x={1215} y={ly + 135} start={tf(scene, 6, 'It matches')} size={64} color={OK} weight={900}>✓</Label>
      <Chime start={tEnd6} />
      <Chip x={1310} y={ly + 135} start={L(7, 0.05)} color={VIO} size={48}>Check the leftovers!</Chip>
    </>
  );
};
const GiantTile: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 60, top: 185, width: 1300, height: 120, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.ink}`, borderRadius: 8, display: 'flex', alignItems: 'center', paddingLeft: 30, overflow: 'hidden', opacity: ease(f, start, 10), transform: `scale(${pop(f, start)})` }}>
      <div style={{ fontSize: 64, fontWeight: 900, WebkitMaskImage: FADE, width: 1240, overflow: 'hidden', whiteSpace: 'nowrap', letterSpacing: 4 }}>{DIGITS}</div>
    </div>
  );
};
const StripBlocks: React.FC<{ y: number; start: number; sx: number; sw: number }> = ({ y, start, sx, sw }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = 14;
  const bw = sw / n;
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: sx + k * bw + 2, top: y - 45, width: bw - 4, height: 90, boxSizing: 'border-box', borderRadius: 14, border: `4px solid ${k === 12 ? '#a99dff' : '#a99dff'}`, background: k === 7 ? 'rgba(123,97,255,0.0)' : 'rgba(123,97,255,0.12)', opacity: k === 7 ? 0 : 1, transform: `scaleX(${ease(f, start + k * 2, 8)})` }} />
      ))}
      <div style={{ position: 'absolute', left: sx + 7 * bw + 4, top: y - 20, width: bw - 8, fontSize: 56, fontWeight: 900, color: C.muted, textAlign: 'center', opacity: ease(f, start + 20, 8) }}>…</div>
    </div>
  );
};
const LooseCell: React.FC<{ x: number; y: number; place: number; ord: string; start: number; litAt: number; tagAt: number }> = ({ x, y, place, ord, start, litAt, tagAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const lit = f >= litAt;
  return (
    <>
      <PTag x={x} y={y - 80} text={String(place)} op={ease(f, start, 8)} />
      <div style={{ position: 'absolute', left: x - 54, top: y - 45, width: 108, height: 90, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${lit ? OK : '#a99dff'}`, background: lit ? OK : 'rgba(123,97,255,0.10)', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{lit ? '✓' : ''}</div>
      {f >= tagAt && <div style={{ position: 'absolute', left: x - 54, top: y + 50, width: 108, textAlign: 'center', fontSize: 40, fontWeight: 800, color: lit ? OK : C.muted, opacity: ease(f, tagAt, 8) }}>{ord}</div>}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cur = f < L(1, 0) ? 4 : f < L(2, 0) ? 0 : f < L(3, 0) ? 2 : 1;
  const order = [4, 0, 2, 1];
  const shown = order.filter((c) => (c === 4 ? f >= 4 : c === 0 ? f >= L(1, 0) : c === 2 ? f >= L(2, 0) : f >= L(3, 0)));
  const ly = 700;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 135, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => {
          const isCur = i === cur;
          const seen = shown.includes(i);
          return (
            <div key={i} style={{ background: isCur ? RED : C.card, color: isCur ? '#fff' : seen ? C.muted : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 3 ? 0.5 : 1 }}>
              <span style={{ fontSize: 34, marginRight: 12, opacity: 0.8 }}>{'ABCDE'[i]}</span>{c}
            </div>
          );
        })}
      </div>
      {/* E */}
      <TexAt x={60} y={260} start={4} end={L(1, 0)} tex={T`250`} size={96} color={RED} />
      <Nested x={640} y={260} start={L(0, 0.2)} end={L(1, 0)} />
      {/* A */}
      <TexAt x={60} y={260} start={L(1, 0.02)} end={L(2, 0)} tex={T`83`} size={96} color={RED} />
      <OnlyOrange start={L(1, 0.15)} end={L(2, 0)} />
      {/* C */}
      <TexAt x={60} y={260} start={L(2, 0.02)} end={L(3, 0)} tex={T`83 \times 2 = 166`} size={72} color={RED} />
      {[997, 998, 999, 1000].map((p, k) => (
        <Fragment key={p}>
          <PTag x={560 + 150 * k} y={ly - 80} text={String(p)} op={vis(f, L(2, 0.2), L(3, 0))} />
          <div style={{ position: 'absolute', left: 560 + 150 * k - 54, top: ly - 45, width: 108, height: 90, boxSizing: 'border-box', borderRadius: 24, border: '5px solid #a99dff', background: 'rgba(123,97,255,0.10)', opacity: vis(f, L(2, 0.2), L(3, 0)) }} />
        </Fragment>
      ))}
      <div style={{ position: 'absolute', left: 560 + 450 - 66, top: ly - 57, width: 132, height: 114, boxSizing: 'border-box', border: `8px solid ${RED}`, borderRadius: 30, opacity: vis(f, tf(scene, 2, 'leaves out'), L(3, 0)) }} />
      <Label x={560 + 450} y={ly + 70} start={tf(scene, 2, 'leaves out')} end={L(3, 0)} size={48} color={RED}>left out!</Label>
      {/* B */}
      <TexAt x={60} y={260} start={L(3, 0.02)} end={L(4, 0)} tex={T`125`} size={96} color={RED} />
      <TexAt x={560} y={270} start={L(3, 0.35)} end={L(4, 0)} tex={T`1000 \div 8 = 125`} size={72} />
      <TexAt x={560} y={400} start={tf(scene, 3, 'took out')} end={L(4, 0)} tex={T`250 - 125 = 125`} size={72} />
      {/* place eight */}
      <PTag x={430} y={290} text="place 8" op={vis(f, L(4, 0.1))} />
      <VTile cx={430} cy={380} w={150} h={120} fs={70} start={L(4, 0.1)} text="21" />
      <TexAt x={640} y={340} start={tf(scene, 4, 'twenty-one, and')} tex={T`21 = 9 \times 2 + 3`} size={72} />
      <Chip x={640} y={480} start={tf(scene, 4, 'So place eight')} color={OK} size={56}>stays in</Chip>
    </>
  );
};
const OnlyOrange: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 740, top: 270, width: 340, height: 230, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${ORG}`, background: 'rgba(245,158,11,0.22)', color: ORG, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: vis(f, start, end), transform: `scale(${pop(f, start)})` }}><span>multiples<br />of 9: 83</span></div>
  );
};

const VariantCard: React.FC<{ start: number; tilesAt?: number }> = ({ start }) => (
  <>
    <Box x={60} y={130} w={1380} start={start} color={VIO}>
      <div style={{ padding: '6px 10px', fontSize: 52, fontWeight: 700, lineHeight: 1.5 }}>
        First 100 Fibonacci numbers: how many are multiples of <span style={{ color: VIO, fontWeight: 900 }}>2</span>, but not of <span style={{ color: VIO, fontWeight: 900 }}>4</span>?
      </div>
    </Box>
    {FIB6.map((v, k) => (
      <VTile key={k} cx={CX(k)} cy={470} w={110} h={100} fs={58} start={start + 10 + k * 5} text={String(v)} />
    ))}
    <Label x={CX(6) + 40} y={445} start={start + 40} size={56} color={C.muted} center={false}>…</Label>
  </>
);
const Variant: SceneComponent = () => <VariantCard start={4} />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard start={-999} />
    <Countdown scene={scene} seconds={5} x={1685} y={470} tick={TICK} />
  </>
);

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s0 = seq(scene, 0);
  const s1 = seq(scene, 1);
  const tEnd = lineEnd(scene, 4);
  const R2 = [1, 1, 0, 1, 1];
  const R4 = [1, 1, 2, 3, 1, 0, 1, 1];
  const c2: (CS | undefined)[] = R2.map((v, k) => cs(v, s0[k], k === 2 ? OK : undefined));
  const c4: (CS | undefined)[] = R4.map((v, k) => cs(v, s1[k], k === 5 ? OK : undefined));
  return (
    <>
      <Label x={60} y={208} start={4} color={C.muted} center={false}>remainder ÷ 2</Label>
      <Cells y={240} n={5} cells={c2} x0={460} pitch={115} w={108} />
      <Chip x={1010} y={200} start={s0[5]} color={OK} size={52}>every 3rd number</Chip>
      <Label x={60} y={408} start={L(1, 0.02)} color={C.muted} center={false}>remainder ÷ 4</Label>
      <Cells y={440} n={8} cells={c4} start={L(1, 0.02)} x0={460} pitch={115} w={108} />
      <Chip x={1355} y={400} start={L(2, 0.1)} color={OK} size={52}>every 6th number</Chip>
      <Label x={60} y={525} start={tf(scene, 3, 'thirty-three')} color={C.muted} center={false}>even numbers</Label>
      <TexAt x={60} y={590} start={tf(scene, 3, 'thirty-three')} tex={T`100 \div 3 = 33 \text{ r } 1`} size={56} />
      <Label x={760} y={525} start={tf(scene, 3, 'sixteen')} color={C.muted} center={false}>multiples of 4</Label>
      <TexAt x={760} y={590} start={tf(scene, 3, 'sixteen')} tex={T`100 \div 6 = 16 \text{ r } 4`} size={56} />
      <TexAt x={60} y={705} start={L(4, 0.05)} tex={f >= tf(scene, 4, 'seventeen') ? T`33 - 16 = 17` : T`33 - 16 = \phantom{17}`} size={72} color={OK} />
      <Answer x={1540} y={720} value="17" start={tEnd} chime={CHIME} />
    </>
  );
};

const RING = [...R9a, ...R9b];
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cxr = 960, cyr = 400, R = 270;
  const pulse = (f - L(1, 0.05)) / 24;
  return (
    <>
      {RING.map((v, k) => {
        const a = (k / 24) * Math.PI * 2 - Math.PI / 2;
        const zero = v === 0;
        const s = zero && f >= L(1, 0.05) ? 1 + 0.25 * Math.max(0, Math.sin(Math.min(1, Math.max(0, pulse)) * Math.PI * 2)) : 1;
        return (
          <div key={k} style={{ position: 'absolute', left: cxr + R * Math.cos(a) - 34, top: cyr + R * Math.sin(a) - 34, width: 68, height: 68, boxSizing: 'border-box', borderRadius: 20, border: `4px solid ${zero ? ORG : '#a99dff'}`, background: zero ? ORG : 'rgba(123,97,255,0.10)', color: zero ? '#fff' : C.ink, fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, 4 + k * 3, 8), transform: `scale(${s})` }}>{v}</div>
        );
      })}
      <Label x={cxr} y={cyr - 60} start={L(0, 0.2)} size={52} color={VIO} weight={900}>remainder ÷ 9</Label>
      <Label x={cxr} y={cyr + 6} start={L(0, 0.3)} size={40} color={C.muted}>24-place loop</Label>
      <TexAt x={cxr} y={735} center start={L(1, 0.5)} tex={T`250 - 83`} size={64} color={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-idea': SolIdea,
  'sol1-three': SolThree,
  'sol1-nine': SolNine,
  'sol1-count': SolCount,
  'sol2-copy': SolCopy,
  'sol2-block': SolBlock,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): value tiles 1, 1, 2, 3, 5, 8 (the 3 big and green), then "÷ 3 ✓" and "÷ 9 ✗". No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (v: number, i: number) => {
    const big = v === 3;
    return (
      <div key={i} style={{ width: big ? 120 : 84, height: big ? 150 : 110, boxSizing: 'border-box', background: big ? OK : '#fff', color: big ? '#fff' : C.ink, border: `6px solid ${big ? OK : C.ink}`, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: big ? 96 : 64, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{v}</div>
    );
  };
  const chip = (t: string, ok: boolean) => (
    <div style={{ background: '#fff', border: `6px solid ${ok ? OK : RED}`, color: ok ? OK : RED, borderRadius: 999, padding: '8px 30px', fontSize: 62, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>{t}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="p" style={{ color: RED }}>Pass?</span>]}>
      <div style={{ width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>{FIB6.map(tile)}</div>
        <div style={{ display: 'flex', gap: 28 }}>{chip('÷ 3 ✓', true)}{chip('÷ 9 ✗', false)}</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
