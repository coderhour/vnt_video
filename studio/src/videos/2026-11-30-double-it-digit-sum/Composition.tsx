import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-double-it-digit-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#d5d9e4';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const isBig = (d: string) => d >= '5' && d <= '9';

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ x, y, tex, start, out, size = 64, color = C.ink }) => (
  <Fade start={start} out={out} style={{ left: x, top: y }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, w, center, children }) => (
  <Fade start={start} out={out} style={{ left: center && w ? x - w / 2 : x, top: y, fontSize: size, fontWeight: 800, color, width: w, textAlign: center ? 'center' : 'left' }}>
    {children}
  </Fade>
);

const bTex = '\\textcolor{#7b61ff}{b}';

/** Digits in a string, big ones (5-9) purple. */
const Dg: React.FC<{ s: string }> = ({ s }) => (
  <>
    {s.split('').map((c, i) => (
      <span key={i} style={{ color: isBig(c) ? VIO : C.ink, fontWeight: 900 }}>{c}</span>
    ))}
  </>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; out?: number }> = ({ x, y, ok, start, size = 64, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GREEN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

type ChipKind = 'plain' | 'ok' | 'bad' | 'violet' | 'grey';
/** Absolutely positioned chip; x is the left edge, or the centre when w is given. */
const Chip: React.FC<{ x: number; y: number; start: number; out?: number; kind?: ChipKind; size?: number; w?: number; flash?: [number, number]; children: React.ReactNode }> = ({ x, y, start, out, kind = 'plain', size = 52, w, flash, children }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'violet' ? VIO : kind === 'grey' ? '#e6e8ef' : C.card;
  const fg = kind === 'plain' || kind === 'grey' ? C.ink : '#fff';
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})` }}>
        {children}
      </div>
    </Fade>
  );
};

// ---------- digit tiles ----------
const TW = 120;
const TH = 140;
const TG = 16;

const Tile: React.FC<{ d: string; x: number; y: number; s?: number; start?: number; out?: number; colored?: boolean; bigAt?: number; dash?: boolean; glow?: [number, number] }> = ({ d, x, y, s = 1, start = -20, out, colored = false, bigAt, dash, glow }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const big = isBig(d);
  const t = !big ? 0 : colored ? 1 : bigAt === undefined ? 0 : ease(f, bigAt, 14);
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20 * s, width: TW * s, height: TH * s, opacity: o, boxSizing: 'border-box', borderRadius: 22 * s, background: C.card, border: `${5 * s}px ${dash ? 'dashed' : 'solid'} ${GREY}`, boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${8 * gl}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88 * s, fontWeight: 900, color: t > 0.5 ? VIO : C.ink }}>
      <div style={{ position: 'absolute', inset: -5 * s, borderRadius: 22 * s, background: C.violetSoft, border: `${5 * s}px solid ${VIO}`, opacity: t }} />
      <span style={{ position: 'relative' }}>{d}</span>
    </div>
  );
};

const pitch = (s: number) => (TW + TG) * s;
const rowW = (n: number, s: number) => n * TW * s + (n - 1) * TG * s;

/** A number as a row of tiles. */
const Tiles: React.FC<{ digits: string; x: number; y: number; s?: number; start?: number; stagger?: number; out?: number; colored?: boolean; bigAt?: number; dash?: boolean; glow?: [number, number] }> = ({ digits, x, y, s = 1, start = -20, stagger = 0, out, colored, bigAt, dash, glow }) => (
  <>
    {digits.split('').map((d, i) => (
      <Tile key={i} d={d} x={x + i * pitch(s)} y={y} s={s} start={start + i * stagger} out={out} colored={colored} bigAt={bigAt} dash={dash} glow={glow} />
    ))}
  </>
);

/** "×2" arrow centred at cx. */
const Times2: React.FC<{ cx: number; y: number; start: number; out?: number; w?: number; size?: number }> = ({ cx, y, start, out, w = 180, size = 76 }) => (
  <Fade start={start} out={out} style={{ left: cx - w / 2, top: y, width: w, textAlign: 'center' }}>
    <div style={{ fontSize: size, fontWeight: 900, color: C.muted, lineHeight: 1 }}>×2</div>
    <svg width={w} height={36} viewBox={`0 0 ${w} 36`}>
      <path d={`M10 18 H${w - 20}`} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
      <path d={`M${w - 38} 4 L${w - 10} 18 L${w - 38} 32`} stroke={C.muted} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Fade>
);

/** A small "1" hops one place left along an arc, then the red -9 chip lands at the top. */
const Hop: React.FC<{ x1: number; x2: number; y: number; start: number; dur?: number; h?: number; chip?: boolean; out?: number }> = ({ x1, x2, y, start, dur = 26, h = 56, chip = true, out }) => {
  const f = useCurrentFrame();
  const a = ease(f, start - 8, 8);
  const o = a * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const y0 = y - 36;
  const tx = x1 + (x2 - x1) * p;
  const ty = y0 - 4 * h * p * (1 - p);
  const mid = (x1 + x2) / 2;
  const chipO = ease(f, start + dur - 4, 8);
  const tokO = 1 - ease(f, start + dur, 6);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }} width={1920} height={1080}>
        <path d={`M${x1} ${y0} Q${mid} ${y0 - 2 * h} ${x2} ${y0}`} stroke={RED} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" opacity={0.7} />
      </svg>
      <div style={{ position: 'absolute', left: tx - 30, top: ty - 36, width: 60, height: 72, opacity: o * tokO, borderRadius: 14, background: C.card, border: `4px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900 }}>1</div>
      {chip && (
        <div style={{ position: 'absolute', left: mid - 52, top: y0 - h - 78, width: 104, textAlign: 'center', opacity: chipO * o, transform: `scale(${0.8 + 0.2 * chipO})`, background: RED, color: '#fff', borderRadius: 16, fontSize: 48, fontWeight: 900, padding: '2px 0' }}>−9</div>
      )}
    </>
  );
};

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; label: string; color?: string; out?: number }> = ({ x1, x2, y, start, label, color = C.muted, out }) => (
  <Fade start={start} out={out} style={{ left: x1, top: y, width: x2 - x1 }}>
    <svg width={x2 - x1} height={24} viewBox={`0 0 ${x2 - x1} 24`} style={{ display: 'block' }}>
      <path d={`M2 2 V16 H${x2 - x1 - 2} V2`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <div style={{ textAlign: 'center', fontSize: 48, fontWeight: 900, color }}>{label}</div>
  </Fade>
);

// ---------- question cards ----------
const QCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number; start?: number }> = ({ scene, x = 100, y = 130, w = 1720, size = 54, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      For how many <Mark on={t(1, 0.55)}>three-digit</Mark> positive integers <Tex tex="N" size={size + 2} /> is <Mark on={t(2, 0.15)}>the sum of the digits of <Tex tex="2N" size={size + 2} /></Mark> equal to <Mark on={t(2, 0.6)}>the sum of the digits of <Tex tex="N" size={size + 2} /></Mark>?
    </div>
  );
};

const VCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 100, y = 190, w = 1720, size = 58 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      For how many three-digit numbers <Tex tex="N" size={size + 2} /> is the digit sum of <Tex tex="2N" size={size + 2} /> exactly <Mark on={scene ? at(scene, 1, 0.55) : 0}>9 MORE</Mark> than the digit sum of <Tex tex="N" size={size + 2} />?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; ok?: number; size?: number }> = ({ x, y, start, ok, size = 60 }) => {
  const f = useCurrentFrame();
  const vals = ['35', '79', '80', '81', '91'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const good = ok !== undefined && i === 2 && ease(f, ok, 10) > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: good ? GREEN : C.card, color: good ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: good ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {good && <Mk x={size * 2.3} y={-30} ok start={ok!} size={56} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scoreboard + pinned rule ----------
const BX = 1450;
const BY = 380;
const Board: React.FC<{ hl?: 1 | 2 | 3; fills?: (number | undefined)[]; rows?: number[]; zero?: boolean }> = ({ hl, fills = [], rows = [-20, -20, -20, -20], zero = true }) => {
  const f = useCurrentFrame();
  const data: [string, string, string][] = [
    ['0', '0', ''],
    ['1', '9', '35'],
    ['2', '18', '44'],
    ['3', '27', '1'],
  ];
  return (
    <>
      <Note x={BX} y={BY - 50} start={rows[0]} size={38} color={C.muted}>scoreboard: numbers N</Note>
      {data.map(([b, s, n], i) => {
        if (i === 0 && !zero) return null;
        const y = BY + 6 + i * 86;
        const sel = hl === i;
        const fill = fills[i];
        const fo = fill === undefined ? 0 : ease(f, fill, 10);
        return (
          <Fade key={i} start={rows[i]} style={{ left: BX, top: y, width: 430, height: 76 }}>
            <div style={{ width: 430, height: 76, boxSizing: 'border-box', background: C.card, border: `5px solid ${sel ? VIO : 'transparent'}`, borderRadius: 18, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: i === 0 ? 0.9 : 1 }}>
              <div style={{ width: 170, paddingLeft: 20, whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>b</span> = {b}</div>
              <div style={{ width: 150, whiteSpace: 'nowrap' }}>s = {s}</div>
              <div style={{ width: 90, textAlign: 'center', fontSize: 52, fontWeight: 900, color: GREEN, opacity: fo, transform: `scale(${0.8 + 0.2 * fo})` }}>{n}</div>
            </div>
            {i === 0 && <Mk x={350} y={8} ok={false} start={rows[0] + 6} size={60} />}
          </Fade>
        );
      })}
    </>
  );
};

const RULE_A = '\\text{sum}(2N)=2\\cdot\\text{sum}(N)';
const RuleCard: React.FC<{ move?: [number, number]; appear?: number; glow?: [number, number] }> = ({ move, appear = -20, glow }) => {
  const f = useCurrentFrame();
  const m = move ? ease(f, move[0], move[1]) : 1;
  const sc = 1.5 - 0.5 * m;
  const left = 405 + (1140 - 405) * m;
  const top = 330 + (105 - 330) * m;
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  const o = ease(f, appear, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left, top, width: 740, transform: `scale(${sc})`, transformOrigin: 'top left', opacity: o }}>
      <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '14px 24px 10px', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, whiteSpace: 'nowrap' }}>
          <Tex tex={RULE_A} size={44} />
          <div style={{ borderRadius: 14, padding: '2px 8px', background: `rgba(123,97,255,${0.12 + 0.35 * gl})`, boxShadow: gl > 0 ? `0 0 ${34 * gl}px ${8 * gl}px rgba(123,97,255,0.55)` : undefined }}>
            <Tex tex={`-9${bTex}`} size={44} />
          </div>
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: C.muted, marginTop: 4 }}>
          <span style={{ color: VIO }}>b</span> = big digits (5–9)
        </div>
      </div>
    </div>
  );
};

// ---------- pause ----------
const makePause = (kind: 'q' | 'v'): SceneComponent => ({ scene }) => (
  <>
    {kind === 'q' ? (
      <>
        <QCard x={100} y={150} w={1200} size={44} />
        <ChoiceRow x={100} y={530} start={() => -20} size={48} />
      </>
    ) : (
      <VCard x={100} y={190} w={1200} size={40} />
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const q = L(1, 0.25);
  return (
    <>
      <Fade start={-20} style={{ left: 410, top: 130, width: 1100, textAlign: 'center', fontSize: 120, fontWeight: 900 }}>
        N <span style={{ color: C.muted, fontSize: 90 }}>vs</span> 2N
      </Fade>
      <Tiles digits="234" x={560 - rowW(3, 1) / 2} y={360} />
      <Times2 cx={960} y={380} start={L(0, 0.3)} />
      <Tiles digits="???" x={1360 - rowW(3, 1) / 2} y={360} start={L(0, 0.5)} stagger={5} dash />
      <Chip x={560} y={560} w={430} start={-20} flash={[q, q + 25]}>digit sum: ?</Chip>
      <Chip x={1360} y={560} w={430} start={L(0, 0.6)} flash={[q + 30, q + 55]}>digit sum: ?</Chip>
      <Fade start={L(1, 0.2)} style={{ left: 760, top: 730, width: 400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 84, fontWeight: 900, transform: `scale(${1 + 0.05 * pulse(f, L(1, 0.5), L(1, 0.8))})` }}>Guess!</div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard scene={scene} x={100} y={140} w={1720} size={54} start={L(0, 0.2)} />
      <ChoiceRow x={140} y={520} start={(i) => L(3, 0.45 + 0.1 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o2 = L(1, 0);
  return (
    <>
      <Chip x={960} y={140} w={620} start={L(0, 0.05)} size={80}>100 … 999</Chip>
      {/* L1: N -> 2N, each with a digit-sum chip */}
      <Fade start={L(0, 0.4)} out={o2} style={{ left: 260, top: 330, display: 'flex', alignItems: 'center', gap: 50 }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>N</div>
        <div style={{ fontSize: 76, fontWeight: 900, color: C.muted }}>→ ×2 →</div>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>2N</div>
      </Fade>
      <Chip x={380} y={540} w={500} start={L(0, 0.6)} out={o2}>digit sum</Chip>
      <Chip x={1220} y={540} w={500} start={L(0, 0.75)} out={o2}>digit sum</Chip>
      {/* L2: worked example */}
      <Tiles digits="135" x={560 - rowW(3, 1) / 2} y={300} start={o2 + 4} stagger={5} />
      <Times2 cx={960} y={320} start={o2 + 14} />
      <Tiles digits="270" x={1360 - rowW(3, 1) / 2} y={300} start={L(1, 0.2)} stagger={5} />
      <Chip x={560} y={500} w={330} start={o2 + 20}>sum 9</Chip>
      <Chip x={1360} y={500} w={330} start={L(1, 0.5)}>sum 9</Chip>
      <Fade start={L(1, 0.75)} style={{ left: 760, top: 630, width: 400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: GREEN, color: '#fff', borderRadius: 999, padding: '8px 50px', fontSize: 80, fontWeight: 900 }}>tie!</div>
      </Fade>
    </>
  );
};

const DigitRow: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const S = 0.65;
  const X0 = 120;
  const Y0 = 250;
  const px = (i: number) => X0 + i * pitch(S);
  const o2 = L(1, 0);
  const o3 = L(2, 0);
  const o4 = L(3, 0);
  return (
    <>
      <Tiles digits="0123456789" x={X0} y={Y0} s={S} start={-20} bigAt={L(1, 0.12)} />
      <Bracket x1={px(0)} x2={px(4) + TW * S} y={Y0 + TH * S + 16} start={L(0, 0.15)} label="small" />
      <Bracket x1={px(5)} x2={px(9) + TW * S} y={Y0 + TH * S + 16} start={L(1, 0.15)} label="big" color={VIO} />
      {/* L1: 4 -> 8 */}
      <Tile d="4" x={1140} y={290} start={L(0, 0.3)} out={o2} />
      <Times2 cx={1390} y={300} start={L(0, 0.45)} out={o2} w={170} />
      <Tile d="8" x={1500} y={290} start={L(0, 0.65)} out={o2} bigAt={L(0, 0.65) + 8} />
      {/* L2: 7 -> 14, the 1 slightly raised */}
      <Tile d="7" x={1140} y={290} start={o2 + 6} out={o3} bigAt={o2 + 6} />
      <Times2 cx={1390} y={300} start={o2 + 14} out={o3} w={170} />
      <Tile d="1" x={1500} y={262} start={L(1, 0.5)} out={o3} />
      <Tile d="4" x={1636} y={290} start={L(1, 0.5)} out={o3} />
      {/* L3: the 1 carries one place left */}
      <Tile d="" x={1330} y={330} dash start={o3} out={o4} />
      <Tile d="1" x={1330} y={330} start={L(2, 0.05) + 30} out={o4} />
      <Tile d="4" x={1480} y={330} start={o3} out={o4} />
      <Hop x1={1540} x2={1390} y={330} start={L(2, 0.05)} dur={30} h={60} chip={false} out={o4} />
      <Eq x={1250} y={560} tex="10 \to 1" size={76} start={L(2, 0.45)} out={o4} />
      <Chip x={1590} y={565} start={L(2, 0.6)} out={o4} kind="bad" size={56}>−9</Chip>
      {/* L4: 8 + 1 = 9 */}
      <Tile d="8" x={1130} y={330} start={o4 + 4} />
      <Fade start={o4 + 12} style={{ left: 1270, top: 340, fontSize: 90, fontWeight: 900, color: C.muted }}>+</Fade>
      <Tile d="1" x={1350} y={350} s={0.75} start={o4 + 12} />
      <Fade start={o4 + 20} style={{ left: 1465, top: 340, fontSize: 90, fontWeight: 900, color: C.muted }}>=</Fade>
      <Tile d="9" x={1550} y={330} start={L(3, 0.4)} bigAt={L(3, 0.4)} />
      <Eq x={1190} y={560} tex="8 + 1 = 9" size={76} start={L(3, 0.55)} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o5 = L(4, 0);
  const X = 120;
  const DY = 440;
  return (
    <>
      {/* L1 */}
      <Tiles digits="345" x={X} y={150} start={-20} colored out={o5} />
      <Chip x={600} y={185} start={L(0, 0.55)} out={o5} size={56}>digit sum 12</Chip>
      {/* L2: the doubles */}
      <Tile d="6" x={X} y={DY} s={0.8} start={L(1, 0.15)} out={o5} colored />
      <Tile d="8" x={X + pitch(1)} y={DY} s={0.8} start={L(1, 0.3)} out={o5} colored />
      <Tile d="1" x={X + 2 * pitch(1)} y={DY} s={0.8} start={L(1, 0.45)} out={o5} colored />
      <Tile d="0" x={X + 2 * pitch(1) + pitch(0.8)} y={DY} s={0.8} start={L(1, 0.45)} out={o5} colored />
      <Eq x={X} y={580} tex="6 + 8 + 10 = 24 = 2 \times 12" size={60} start={L(1, 0.65)} out={o5} />
      {/* L3: the carry */}
      <Hop x1={X + 2 * pitch(1) + 48} x2={X + pitch(1) + 48} y={DY} start={L(2, 0.05)} dur={30} h={44} chip={false} out={o5} />
      <Eq x={X} y={690} tex="24 - 9 = 15" size={72} start={L(2, 0.5)} out={o5} />
      <Chip x={X + 520} y={700} start={L(2, 0.55)} out={o5} kind="bad" size={56}>−9</Chip>
      {/* L4: the check */}
      <Note x={900} y={290} start={L(3, 0.05)} out={o5} size={52}>2 × 345 =</Note>
      <Tiles digits="690" x={900} y={360} s={0.8} start={L(3, 0.25)} stagger={4} colored out={o5} />
      <Chip x={900} y={490} start={L(3, 0.55)} out={o5} size={56} kind="plain">
        <Tex tex="6 + 9 + 0 = 15" size={56} />
      </Chip>
      <Mk x={1420} y={496} ok start={L(3, 0.8)} size={64} out={o5} />
      {/* L5/L6: the rule card, then pinned top right */}
      <RuleCard appear={L(4, 0.1)} move={[L(5, 0.72), 28]} glow={[L(5, 0.12), L(5, 0.6)]} />
      <Note x={620} y={560} w={1000} center start={L(5, 0.15)} size={72} color={VIO}>−9 for each big digit</Note>
    </>
  );
};

const Equation: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <RuleCard appear={-20} />
      <Eq x={120} y={170} tex={`2s - 9${bTex} = s`} size={96} start={L(0, 0.15)} />
      <Note x={120} y={310} start={L(0, 0.55)} size={44}>s = digit sum of N</Note>
      <Eq x={120} y={400} tex={`2s - 9${bTex} - s = s - s`} size={64} start={L(1, 0.1)} />
      <Fade start={L(1, 0.6)} style={{ left: 120, top: 520 }}>
        <div style={{ border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 36px', background: C.violetSoft, display: 'inline-block' }}>
          <Tex tex={`s = 9${bTex}`} size={96} />
        </div>
      </Fade>
      <Board rows={[L(2, 0.1), L(2, 0.25), L(2, 0.4), L(2, 0.55)]} />
      <Note x={120} y={700} start={L(2, 0.15)} size={46} color={RED}>b = 0 needs s = 0: no three-digit N</Note>
    </>
  );
};

/** First-digit columns: label row + count row, with optional +1 steps. */
const Columns: React.FC<{ y: number; counts: number[]; start: number; span: number; out?: number; head?: string }> = ({ y, counts, start, span, out, head = 'first digit → ways' }) => (
  <>
    <Note x={120} y={y - 56} start={start} out={out} size={40}>{head}</Note>
    {counts.map((c, i) => {
      const s = start + Math.round((span * i) / counts.length);
      return (
        <Fade key={i} start={s} out={out} style={{ left: 120 + i * 120, top: y, width: 100, textAlign: 'center' }}>
          <div style={{ fontSize: 56, fontWeight: 900 }}><Dg s={String(i + 1)} /></div>
          <div style={{ fontSize: 64, fontWeight: 900, color: GREEN, background: C.card, borderRadius: 16, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', marginTop: 6 }}>{c}</div>
        </Fade>
      );
    })}
  </>
);

/** Rows of 3-tile numbers, mirrored between the all-small and all-big lists. */
const GS = 0.56;
const GBOX = 6;
const GW = rowW(3, GS) + 2 * GBOX;
const GGAP = 6;
const LX = 335;
const NumGroup: React.FC<{ d: string; i: number; y: number; start: number; out?: number }> = ({ d, i, y, start, out }) => (
  <>
    <Fade start={start} out={out} style={{ left: LX + i * (GW + GGAP), top: y - GBOX, width: GW, height: TH * GS + 2 * GBOX, boxSizing: 'border-box', background: C.card, borderRadius: 14, boxShadow: '0 3px 10px rgba(30,40,80,0.08)' }}><div /></Fade>
    <Tiles digits={d} x={LX + i * (GW + GGAP) + GBOX} y={y} s={GS} start={start} stagger={3} colored out={out} />
  </>
);

const ROW_Y = [230, 330, 430, 530];

const OneBig: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o3 = L(2, 0);
  const o4 = L(3, 0);
  const o5 = L(4, 0);
  const small1 = ['144', '414', '441'];
  const small2 = ['234', '243', '324', '342', '423', '432'];
  const ends = ['108', '117', '126', '135', '144', '153', '162', '171', '180'];
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={1} fills={[undefined, L(5, 0.8)]} />
      <Note x={120} y={140} start={L(0, 0.1)} size={52} color={C.ink}>one big digit: s = 9</Note>
      {/* L2: first digit 1 and 2 */}
      <Fade start={L(1, 0.15)} out={o3} style={{ left: 120, top: 300, fontSize: 44, fontWeight: 800, display: 'flex', gap: 16, alignItems: 'center' }}>
        <span>first digit 1:</span>
        {ends.map((e, i) => (
          <span key={i}><Dg s={e} /></span>
        ))}
      </Fade>
      <Fade start={L(1, 0.3)} out={o3} style={{ left: 120, top: 390, fontSize: 52, fontWeight: 800, color: GREEN }}>first digit 1: 9 ways</Fade>
      <Fade start={L(1, 0.6)} out={o3} style={{ left: 120, top: 480, fontSize: 52, fontWeight: 800, color: GREEN }}><span style={{ color: C.ink }}>first digit <Dg s="2" />:</span> 8 ways</Fade>
      {/* L3: counts + total */}
      <Columns y={300} counts={[9, 8, 7, 6, 5, 4, 3, 2, 1]} start={o3} span={L(2, 0.7) - o3} out={o5} />
      <Eq x={120} y={500} tex="9 + 8 + \cdots + 1 = 45" size={72} start={L(2, 0.8)} out={o5} />
      {/* L4: not two big digits */}
      <Fade start={L(3, 0.05)} out={o5} style={{ left: 120, top: 660 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, color: RED }}>
          <span>two big digits: <Tex tex="\ge 10" size={56} color={RED} /> too much</span>
        </div>
      </Fade>
      <Mk x={1180} y={658} ok={false} start={L(3, 0.35)} size={60} out={o5} />
      {/* L5: all-small lists */}
      <Note x={120} y={ROW_Y[0] + 12} start={L(4, 0.1)} size={48}>3 orders</Note>
      {small1.map((d, i) => <NumGroup key={d} d={d} i={i} y={ROW_Y[0]} start={L(4, 0.1 + 0.07 * i)} />)}
      <Note x={120} y={ROW_Y[1] + 12} start={L(4, 0.4)} size={48}>6 orders</Note>
      {small2.map((d, i) => <NumGroup key={d} d={d} i={i % 3} y={ROW_Y[1 + Math.floor(i / 3)]} start={L(4, 0.4 + 0.07 * i)} />)}
      {/* L6: plus 333 */}
      <Note x={120} y={ROW_Y[3] + 12} start={L(5, 0.1)} size={48}>1 order</Note>
      <NumGroup d="333" i={0} y={ROW_Y[3]} start={L(5, 0.1)} />
      <Eq x={120} y={640} tex="3 + 6 + 1 = 10" size={60} start={L(5, 0.3)} />
      <Fade start={L(5, 0.4)} style={{ left: 640, top: 648, fontSize: 48, fontWeight: 800, color: C.muted }}>all-small</Fade>
      <Eq x={120} y={740} tex="45 - 10 = 35" size={84} start={L(5, 0.55)} color={GREEN} />
    </>
  );
};

const TwoBig: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o2 = L(1, 0);
  const o5 = L(4, 0);
  const o6 = L(5, 0);
  const big2 = ['567', '576', '657', '675', '756', '765'];
  const big1 = ['558', '585', '855'];
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={2} fills={[undefined, -20, L(5, 0.8)]} />
      <Note x={120} y={140} start={L(0, 0.05)} size={52} color={C.ink}>two big digits: s = 18</Note>
      {/* L1 */}
      <Fade start={L(0, 0.35)} out={o2} style={{ left: 120, top: 250, fontSize: 56, fontWeight: 800, display: 'flex', gap: 30, alignItems: 'center' }}>
        <span>first digit 1:</span>
        <span><Dg s="189" /></span>
        <span><Dg s="198" /></span>
        <span style={{ color: GREEN }}>→ 2 ways</span>
      </Fade>
      {/* L2/L3 */}
      <Columns y={300} counts={[2, 3, 4, 5, 6, 7, 8, 9, 10]} start={o2} span={L(1, 0.8) - o2} out={o5} head="first digit → ways (one more each step)" />
      <Eq x={120} y={500} tex="2 + 3 + \cdots + 10 = 54" size={72} start={L(2, 0.5)} out={o5} />
      {/* L4 */}
      <Fade start={L(3, 0.05)} out={o5} style={{ left: 120, top: 660 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, color: RED }}>
          <span>one big digit: <Tex tex="9 + 4 + 4 = 17 < 18" size={56} color={RED} /></span>
        </div>
      </Fade>
      <Mk x={1240} y={658} ok={false} start={L(3, 0.4)} size={60} out={o5} />
      <Fade start={L(3, 0.65)} out={o5} style={{ left: 120, top: 750 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, color: RED }}>
          <span>no big digit: <Tex tex="4 + 4 + 4 = 12 < 18" size={56} color={RED} /></span>
        </div>
      </Fade>
      <Mk x={1240} y={748} ok={false} start={L(3, 0.85)} size={60} out={o5} />
      {/* L5: the three all-big sets */}
      <NumGroup d="558" i={0} y={ROW_Y[0]} start={L(4, 0.1)} />
      <NumGroup d="567" i={0} y={ROW_Y[1]} start={L(4, 0.45)} />
      <NumGroup d="666" i={0} y={ROW_Y[3]} start={L(4, 0.75)} />
      {/* L6: all their orders */}
      {big1.slice(1).map((d, i) => <NumGroup key={d} d={d} i={i + 1} y={ROW_Y[0]} start={L(5, 0.05 + 0.05 * i)} />)}
      {big2.slice(1).map((d, i) => <NumGroup key={d} d={d} i={(i + 1) % 3} y={ROW_Y[1 + Math.floor((i + 1) / 3)]} start={L(5, 0.1 + 0.05 * i)} />)}
      <Note x={120} y={ROW_Y[0] + 12} start={o6} size={48}>3 orders</Note>
      <Note x={120} y={ROW_Y[1] + 12} start={o6 + 4} size={48}>6 orders</Note>
      <Note x={120} y={ROW_Y[3] + 12} start={o6 + 8} size={48}>1 order</Note>
      <Eq x={120} y={640} tex="3 + 6 + 1 = 10" size={60} start={L(5, 0.4)} />
      <Eq x={120} y={740} tex="54 - 10 = 44" size={84} start={L(5, 0.55)} color={GREEN} />
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const ans = L(1, 0.8);
  const f = useCurrentFrame();
  return (
    <>
      <RuleCard appear={-20} />
      <Board hl={3} fills={[undefined, -20, -20, L(0, 0.9)]} />
      <Tiles digits="999" x={120} y={190} s={0.8} start={L(0, 0.1)} stagger={4} colored />
      <Times2 cx={560} y={205} start={L(0, 0.3)} w={150} size={64} />
      <Tiles digits="1998" x={680} y={190} s={0.8} start={L(0, 0.4)} stagger={4} colored />
      <Chip x={277} y={330} w={300} start={L(0, 0.55)}>sum 27</Chip>
      <Chip x={892} y={330} w={300} start={L(0, 0.75)}>sum 27</Chip>
      {/* L2 */}
      <Fade start={L(1, 0.05)} style={{ left: 120, top: 470, display: 'flex', alignItems: 'center', gap: 24 }}>
        <Tex tex="35 + 44 + 1 =" size={96} />
        <span style={{ fontSize: 110, fontWeight: 900, color: GREEN, opacity: ease(f, ans, 8), transform: `scale(${0.7 + 0.3 * ease(f, ans, 8)})` }}>80</span>
      </Fade>
      <Answer x={1180} y={560} value="80" start={ans} chime={CHIME} />
      <Confetti x={1180} y={560} start={ans} seed={80} />
      <ChoiceRow x={120} y={690} start={() => ans} ok={ans} />
    </>
  );
};

const BINW = 520;
const BINY = 220;
const BINH = 340;
const binX = (i: number) => 120 + i * (BINW + 40);

const Nines: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o2 = L(1, 0);
  const o3 = L(2, 0);
  const o4 = L(3, 0);
  const o5 = L(4, 0);
  const o9 = L(8, 0);
  const SB = 0.6;
  const bins = ['sum 9', 'sum 18', 'sum 27'];
  const f = useCurrentFrame();
  const hopY = 385;
  return (
    <>
      {/* L1 */}
      <Chip x={400} y={170} w={300} start={L(0, 0.1)} out={o2} size={76}><Tex tex="N" size={76} /></Chip>
      <Chip x={1020} y={170} w={720} start={L(0, 0.25)} out={o2} size={64}>digit sum of N</Chip>
      <Fade start={L(0, 0.55)} out={o2} style={{ left: 400, top: 330, width: 1000, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>same remainder ÷ 9</div>
      </Fade>
      {/* L2 */}
      <Eq x={300} y={180} tex="10 = 9 + 1" size={84} start={L(1, 0.12)} out={o3} />
      <Eq x={300} y={320} tex="100 = 99 + 1" size={84} start={L(1, 0.38)} out={o3} />
      <Eq x={300} y={460} tex="1000 = 999 + 1" size={84} start={L(1, 0.62)} out={o3} />
      {/* L3 */}
      <Eq x={240} y={170} tex="N \text{ and } 2N: \text{ same remainder}" size={68} start={L(2, 0.1)} out={o4} />
      <Eq x={240} y={300} tex="2N - N = N" size={84} start={L(2, 0.4)} out={o4} />
      <Fade start={L(2, 0.65)} out={o4} style={{ left: 240, top: 450 }}>
        <div style={{ border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 36px', background: C.violetSoft, display: 'inline-block' }}>
          <Tex tex="9 \text{ divides } N" size={84} />
        </div>
      </Fade>
      {/* L4 */}
      <Eq x={200} y={190} tex="12 \times 9,\; 13 \times 9,\; \ldots,\; 111 \times 9" size={72} start={L(3, 0.05)} out={o5} />
      <Fade start={L(3, 0.65)} out={o5} style={{ left: 200, top: 360, fontSize: 120, fontWeight: 900, color: C.ink }}>100 <span style={{ fontSize: 80, color: C.muted }}>numbers</span></Fade>
      {/* L5: bins */}
      {bins.map((b, i) => (
        <Fade key={b} start={L(4, 0.1 + 0.25 * i)} out={o9} style={{ left: binX(i), top: BINY, width: BINW, height: BINH }}>
          <div style={{ width: BINW, height: BINH, boxSizing: 'border-box', background: C.card, border: `5px solid ${GREY}`, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.07)', textAlign: 'center', fontSize: 64, fontWeight: 900, paddingTop: 8 }}>{b}</div>
        </Fade>
      ))}
      <Fade start={L(4, 0.6)} out={L(5, 0)} style={{ left: 120, top: BINY + BINH + 20, width: 1640, textAlign: 'center', fontSize: 52, fontWeight: 800, color: C.muted }}>multiple of 9, at most 9 + 9 + 9</Fade>
      {/* L6: 333 -> 666 in the sum-9 bin */}
      <Tiles digits="333" x={binX(0) + 40} y={318} s={SB} start={L(5, 0.1)} stagger={4} out={o9} />
      <Chip x={binX(0) + 370} y={332} start={L(5, 0.2)} out={o9} size={56}>9</Chip>
      <Fade start={L(5, 0.3)} out={o9} style={{ left: binX(0) + 40, top: 395, fontSize: 48, fontWeight: 900, color: C.muted }}>×2</Fade>
      <Tiles digits="666" x={binX(0) + 40} y={445} s={SB} start={L(5, 0.35)} stagger={4} colored out={o9} />
      <Chip x={binX(0) + 370} y={460} start={L(5, 0.45)} out={o9} size={56}>18</Chip>
      <Chip x={binX(0) + BINW / 2} y={BINY + BINH + 14} w={300} start={L(5, 0.55)} out={o9} kind="bad" size={48}>misfit</Chip>
      <Fade start={L(5, 0.6)} out={o9} style={{ left: binX(0), top: BINY + BINH + 98, width: BINW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>10 all-small</Fade>
      {/* L7: 666 with three hops in the sum-18 bin */}
      <Tiles digits="666" x={binX(1) + 90} y={hopY} s={SB} start={L(6, 0.1)} stagger={4} colored out={o9} />
      {[0, 1, 2].map((i) => (
        <Hop key={i} x1={binX(1) + 90 + i * pitch(SB) + (TW * SB) / 2} x2={binX(1) + 90 + (i - 1) * pitch(SB) + (TW * SB) / 2} y={hopY} start={L(6, 0.25 + 0.12 * i)} dur={22} h={28} chip={false} out={o9} />
      ))}
      <Eq x={binX(1) + 130} y={478} tex="36 - 27 = 9" size={60} start={L(6, 0.6)} out={o9} />
      <Chip x={binX(1) + BINW / 2} y={BINY + BINH + 14} w={300} start={L(6, 0.65)} out={o9} kind="bad" size={48}>misfit</Chip>
      <Fade start={L(6, 0.7)} out={o9} style={{ left: binX(1), top: BINY + BINH + 98, width: BINW, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.ink }}>10 more</Fade>
      {/* L8 */}
      <Fade start={L(7, 0.3)} out={o9} style={{ left: 120, top: 735 }}>
        <Tex tex="100 - 20 = 80" size={72} color={GREEN} />
      </Fade>
      {/* L9 */}
      <Fade start={o9 + 6} style={{ left: 260, top: 330, width: 1400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, border: `8px solid ${VIO}`, borderRadius: 36, padding: '30px 56px', fontSize: 76, fontWeight: 900, boxShadow: '0 12px 36px rgba(30,40,80,0.12)', transform: `scale(${1 + 0.02 * pulse(f, o9 + 40, o9 + 70)})` }}>
          Comparing digit sums?<br />
          <span style={{ color: VIO }}>Think 9 first.</span>
        </div>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; letter: string; value: string; why: string; tex?: string; note?: string }> = ({ x, y, start, letter, value, why, tex, note }) => (
  <Fade start={start} style={{ left: x, top: y, width: 840, height: 330 }}>
    <div style={{ width: 840, height: 330, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '14px 32px', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 72, fontWeight: 900, lineHeight: 1.1 }}>
        <span style={{ color: C.muted, fontSize: 52 }}>{letter}</span>
        <span style={{ color: RED }}>{value}</span>
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.ink, marginTop: 4 }}>{why}</div>
      {tex && <div style={{ marginTop: 6 }}><Tex tex={tex} size={58} /></div>}
      {note && <div style={{ fontSize: 42, fontWeight: 800, color: C.muted, marginTop: 4 }}>{note}</div>}
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <TrapCard x={100} y={130} start={L(0, 0.05)} letter="A" value="35" why={`stopped after b = 1`} tex="b = 1: 35" />
      <TrapCard x={980} y={130} start={L(1, 0.05)} letter="B" value="79" why="forgot 999" tex="35 + 44 = 79" />
      <TrapCard x={100} y={490} start={L(2, 0.05)} letter="D" value="81" why="counted 0 too" tex="80 + 1 = 81" note="0 is not three-digit" />
      <TrapCard x={980} y={490} start={L(3, 0.05)} letter="E" value="91" why="first digit could be 0" tex="80 + 11 = 91" note="9, 18, …, 99" />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VCard scene={scene} />;

const VTable: React.FC<{ rows: { b: string; s: string; ok: boolean; start: number }[] }> = ({ rows }) => (
  <>
    <Note x={BX} y={BY - 50} start={rows[0].start} size={38}>the rule says</Note>
    {rows.map((r, i) => (
      <Fade key={i} start={r.start} style={{ left: BX, top: BY + 6 + i * 86, width: 430, height: 76 }}>
        <div style={{ width: 430, height: 76, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <div style={{ width: 150, paddingLeft: 20 }}><span style={{ color: VIO }}>b</span> = {r.b}</div>
          <div style={{ width: 180 }}>s = {r.s}</div>
        </div>
        <Mk x={360} y={8} ok={r.ok} start={r.start + 6} size={60} />
      </Fade>
    ))}
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o4 = L(3, 0);
  const o5 = L(4, 0);
  const o6 = L(5, 0);
  const ans = L(5, 0.78);
  return (
    <>
      <Eq x={120} y={130} tex={`2s - 9${bTex} = s + 9`} size={84} start={L(0, 0.15)} />
      <Eq x={120} y={250} tex={`s = 9${bTex} + 9 = 9(${bTex} + 1)`} size={84} start={L(1, 0.15)} />
      <VTable rows={[
        { b: '0', s: '9', ok: true, start: L(2, 0.1) },
        { b: '1', s: '18', ok: false, start: L(3, 0.1) },
        { b: '2', s: '27', ok: false, start: L(4, 0.1) },
        { b: '3', s: '36', ok: false, start: L(4, 0.7) },
      ]} />
      {/* L3: 144 -> 288 */}
      <Tiles digits="144" x={120} y={400} s={0.8} start={L(2, 0.1)} stagger={4} out={o4} colored />
      <Times2 cx={560} y={415} start={L(2, 0.25)} out={o4} w={150} size={64} />
      <Tiles digits="288" x={680} y={400} s={0.8} start={L(2, 0.35)} stagger={4} out={o4} colored />
      <Chip x={277} y={540} w={300} start={L(2, 0.5)} out={o4}>sum 9</Chip>
      <Chip x={832} y={540} w={300} start={L(2, 0.6)} out={o4} kind="ok">sum 18</Chip>
      <Note x={120} y={660} start={L(2, 0.7)} out={o4} size={48} color={GREEN}>the all-small numbers, like 144</Note>
      {/* L4 */}
      <Eq x={120} y={430} tex="9 + 4 + 4 = 17 < 18" size={80} start={L(3, 0.45)} out={o5} color={RED} />
      {/* L5 */}
      <Eq x={120} y={430} tex="9 + 9 + 4 = 22 < 27" size={80} start={L(4, 0.15)} out={o6} color={RED} />
      <Note x={120} y={560} start={L(4, 0.75)} out={o6} size={56} color={RED}>b = 3 needs 36: too much</Note>
      {/* L6 */}
      <Answer x={760} y={600} value="10" start={ans} chime={CHIME} />
      <Confetti x={760} y={600} start={ans} seed={10} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.05)} style={{ left: 160, top: 170, width: 1600, textAlign: 'center', fontSize: 112, fontWeight: 900 }}>
        Each carry costs <span style={{ color: RED }}>9</span>
      </Fade>
      <Tile d="" x={700} y={440} s={0.8} dash start={L(0, 0.3)} />
      <Tile d="4" x={846} y={440} s={0.8} start={L(0, 0.3)} />
      <Hop x1={894} x2={748} y={440} start={L(0, 0.4)} dur={30} h={50} chip={false} />
      <Tile d="1" x={700} y={440} s={0.8} start={L(0, 0.4) + 30} />
      <Chip x={1040} y={460} start={L(0, 0.5)} kind="bad" size={60}>−9</Chip>
      <Eq x={560} y={640} tex={`\\text{sum}(2N) = 2\\cdot\\text{sum}(N) - 9${bTex}`} size={64} start={L(0, 0.55)} />
      <SignOff start={L(1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q'),
  'sol1-digit': DigitRow,
  'sol1-rule': Rule,
  'sol1-equation': Equation,
  'sol1-one-big': OneBig,
  'sol1-two-big': TwoBig,
  'sol1-total': Total,
  sol2: Nines,
  traps: Traps,
  variant: Variant,
  try2: makePause('v'),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: N vs 2N hook + the 345 -> 690 tile strips. No answer, no check.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['N vs 2N:', <span key="t" style={{ color: RED }}>Tie?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      {[
        { d: '345', y: 20, chip: '12' },
        { d: '690', y: 400, chip: '?' },
      ].map(({ d, y, chip }) => (
        <div key={d} style={{ position: 'absolute', left: 0, top: y, display: 'flex', alignItems: 'center', gap: 14 }}>
          {d.split('').map((c, i) => (
            <div key={i} style={{ width: 130, height: 156, boxSizing: 'border-box', borderRadius: 24, background: isBig(c) ? C.violetSoft : C.card, border: `6px solid ${isBig(c) ? VIO : GREY}`, color: isBig(c) ? VIO : C.ink, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.10)' }}>{c}</div>
          ))}
          <div style={{ marginLeft: 18, background: C.card, border: `6px solid ${chip === '?' ? GOLD : GREY}`, borderRadius: 26, padding: '2px 26px', fontSize: 96, fontWeight: 900, minWidth: 110, textAlign: 'center' }}>{chip}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 0, top: 215, width: 420, textAlign: 'center', fontSize: 110, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>×2 ↓</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
