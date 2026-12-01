import { Fragment } from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-split-2025-digit-tie';
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);

const GREEN = C.green;
const VIO = C.violet;
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#d5d9e4';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- layout (base coordinates, 1920x1080) ----------
const COLS4 = [740, 900, 1060, 1220];
const COLS3 = [900, 1060, 1220];
const NAMES4 = ['Th', 'H', 'T', 'O'];
const NAMES3 = ['H', 'T', 'O'];
const Y = { lbl: 140, slot: 198, r1: 300, r2: 440, rule: 525, ans: 600, badge: 745 };
const PX = 1330; // right panel
const PW = 550;

// ---------- generic helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

/** A whole group of absolutely placed things that fades out together. */
const Gp: React.FC<{ out?: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

const Scaled: React.FC<{ s?: number; tx?: number; ty?: number; children: React.ReactNode }> = ({ s = 1, tx = 0, ty = 0, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${s})` }}>{children}</div>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, out, size = 64, color = C.ink, w }) => (
  <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : 'left' }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.ink, size = 48, w, center, weight = 800, children }) => (
  <Fade start={start} out={out} style={{ left: center && w ? x - w / 2 : x, top: y, fontSize: size, fontWeight: weight, color, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'normal', lineHeight: 1.25 }}>
    {children}
  </Fade>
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

type ChipKind = 'plain' | 'ok' | 'bad' | 'violet' | 'grey' | 'okline';
/** Chip: x is the left edge, or the centre when w is given. */
const Chip: React.FC<{ x: number; y: number; start: number; out?: number; kind?: ChipKind; size?: number; w?: number; flash?: [number, number]; children: React.ReactNode }> = ({ x, y, start, out, kind = 'plain', size = 52, w, flash, children }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'violet' ? VIO : kind === 'grey' ? '#e6e8ef' : C.card;
  const fg = kind === 'plain' || kind === 'grey' || kind === 'okline' ? C.ink : '#fff';
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: kind === 'okline' ? `5px solid ${GREEN}` : undefined, outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})` }}>
        {children}
      </div>
    </Fade>
  );
};

const PillBig: React.FC<{ x: number; y: number; w: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, out, color = GREEN, size = 72, children }) => (
  <Fade start={start} out={out} style={{ left: x - w / 2, top: y, width: w, textAlign: 'center' }}>
    <div style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: size, fontWeight: 900 }}>{children}</div>
  </Fade>
);

// ---------- digit tiles ----------
type TK = 'n' | 'faint' | 'q' | 'ans' | 'vio' | 'ok' | 'bad';
const TILE_STYLE: Record<TK, { bg: string; border: string; color: string; dash?: boolean }> = {
  n: { bg: C.card, border: GREY, color: C.ink },
  faint: { bg: 'rgba(255,255,255,0.45)', border: '#e8ebf2', color: '#c3c8d4' },
  q: { bg: C.card, border: GREY, color: C.muted, dash: true },
  ans: { bg: 'rgba(33,196,93,0.10)', border: '#9ad8b4', color: '#4b8f67' },
  vio: { bg: C.violetSoft, border: VIO, color: VIO },
  ok: { bg: 'rgba(33,196,93,0.12)', border: GREEN, color: C.ink },
  bad: { bg: 'rgba(239,67,67,0.10)', border: RED, color: RED },
};

const Tile: React.FC<{ d: string; x: number; y: number; start?: number; out?: number; kind?: TK; glow?: [number, number]; fs?: number }> = ({ d, x, y, start = -20, out, kind = 'n', glow, fs }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const st = TILE_STYLE[kind];
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  return (
    <div style={{ position: 'absolute', left: x - 60, top: y - 65 + (1 - p) * 18, width: 120, height: 130, opacity: o, boxSizing: 'border-box', borderRadius: 22, background: st.bg, border: `5px ${st.dash ? 'dashed' : 'solid'} ${st.border}`, boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${8 * gl}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? (d.length > 1 ? 52 : 84), fontWeight: 900, color: st.color, whiteSpace: 'nowrap' }}>
      {d}
    </div>
  );
};

/** One number as a row of tiles, right-aligned to the columns. Leading zeros are faint. */
const NumRow: React.FC<{ digits: string | string[]; cols: number[]; y: number; start?: number; stagger?: number; out?: number; kinds?: (TK | undefined)[]; glow?: [number, number] }> = ({ digits, cols, y, start = -20, stagger = 4, out, kinds, glow }) => {
  const ds = typeof digits === 'string' ? digits.split('') : digits;
  let lead = true;
  return (
    <>
      {ds.map((d, i) => {
        const isLead = lead && d === '0' && i < ds.length - 1;
        if (d !== '0') lead = false;
        const k: TK = kinds?.[i] ?? (isLead ? 'faint' : d === '?' ? 'q' : 'n');
        return <Tile key={i} d={d} x={cols[i + cols.length - ds.length]} y={y} start={start + i * stagger} out={out} kind={k} glow={glow} />;
      })}
    </>
  );
};

/** Column labels, plus sign, rule line and the fixed answer row. */
const Frame: React.FC<{ cols: number[]; ans: string; start?: number; out?: number; labels?: boolean; rowLabels?: boolean; ansStart?: number; ansGlow?: [number, number] }> = ({ cols, ans, start = -20, out, labels = true, rowLabels = false, ansStart, ansGlow }) => {
  const names = cols.length === 4 ? NAMES4 : NAMES3;
  return (
    <>
      {labels && cols.map((x, i) => (
        <Note key={i} x={x} y={Y.lbl - 24} w={120} center start={start} out={out} size={40} color={C.muted}>{names[i]}</Note>
      ))}
      <Note x={cols[0] - 120} y={Y.r2 - 56} w={80} center start={start} out={out} size={84} color={C.muted} weight={900}>+</Note>
      <Fade start={start} out={out} style={{ left: cols[0] - 90, top: Y.rule - 3, width: cols[cols.length - 1] - cols[0] + 180, height: 6, background: 'rgba(51,51,51,0.35)', borderRadius: 3 }}>{null}</Fade>
      <NumRow digits={ans} cols={cols} y={Y.ans} start={ansStart ?? start + 8} out={out} kinds={ans.split('').map(() => 'ans' as TK)} glow={ansGlow} />
      {rowLabels && (
        <>
          <Note x={90} y={Y.r1 - 40} w={480} start={start} out={out} size={64} weight={900} color={C.ink} center={false} >
            <div style={{ textAlign: 'right' }}>n</div>
          </Note>
          <Note x={90} y={Y.r2 - 58} w={480} start={start} out={out} size={44} weight={800} color={C.ink}>
            <div style={{ textAlign: 'right' }}>partner<br />= 2025 − n</div>
          </Note>
        </>
      )}
    </>
  );
};

/** A purple carry "1" that hops from column `col+1` into the slot above column `col`. */
const Carry: React.FC<{ cols: number[]; col: number; start: number; hop?: boolean; out?: number }> = ({ cols, col, start, hop = true, out }) => {
  const f = useCurrentFrame();
  const x2 = cols[col];
  const x1 = cols[col + 1];
  const o = ease(f, start - 6, 6) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = hop ? ease(f, start, 24) : 1;
  const tx = x1 + (x2 - x1) * p;
  const ty = Y.slot - 4 * 44 * p * (1 - p);
  const trail = hop ? 1 - ease(f, start + 24, 20) * 0.6 : 0;
  return (
    <>
      {hop && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o * trail * 0.7, pointerEvents: 'none' }} width={1920} height={1080}>
          <path d={`M${x1} ${Y.slot} Q${(x1 + x2) / 2} ${Y.slot - 88} ${x2} ${Y.slot}`} stroke={VIO} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" fill="none" />
        </svg>
      )}
      <div style={{ position: 'absolute', left: tx - 30, top: ty - 33, width: 60, height: 66, opacity: o, borderRadius: 14, background: C.violetSoft, border: `4px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: VIO }}>1</div>
    </>
  );
};

/** Column-pair total badge under the answer row. Lines are stacked. */
const Badge: React.FC<{ cols: number[]; col: number; lines: string[]; start: number; out?: number; kind?: 'plain' | 'bad' | 'ok'; size?: number }> = ({ cols, col, lines, start, out, kind = 'plain', size = 52 }) => (
  <Fade start={start} out={out} style={{ left: cols[col] - 78, top: Y.badge - 52, width: 156 }}>
    <div style={{ boxSizing: 'border-box', background: C.card, border: `4px solid ${kind === 'bad' ? RED : kind === 'ok' ? GREEN : GREY}`, borderRadius: 18, padding: '4px 0', textAlign: 'center', fontSize: size, fontWeight: 900, lineHeight: 1.12, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {lines.map((l, i) => <div key={i} style={i > 0 ? { fontSize: Math.max(48, size * 0.92), color: C.muted } : undefined}>{l}</div>)}
    </div>
  </Fade>
);

const ColBand: React.FC<{ cols: number[]; col: number; start: number; out?: number }> = ({ cols, col, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: cols[col] - 76, top: 228, width: 152, height: 442, borderRadius: 28, background: 'rgba(242,169,0,0.14)', border: `4px solid rgba(242,169,0,0.55)`, opacity: o }} />;
};

/** Digit-total card on the right panel. */
const DSum: React.FC<{ x?: number; y: number; start: number; out?: number; expr: string; total: string; flash?: [number, number] }> = ({ x = PX, y, start, out, expr, total, flash }) => {
  const f = useCurrentFrame();
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: x, top: y, width: PW }}>
      <div style={{ boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 24px 8px', boxShadow: '0 6px 20px rgba(30,40,80,0.09)', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>digit total</div>
        <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.2 }}>{expr}</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: GREEN, lineHeight: 1.1 }}>= {total}</div>
      </div>
    </Fade>
  );
};

// ---------- question cards ----------
const CHOICES = ['42', '62', '98', '104', '640'];
const QCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number; start?: number }> = ({ scene, x = 100, y = 140, w = 1720, size = 54, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '28px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Let <Tex tex="S(m)" size={size + 2} /> be the sum of the digits of <Tex tex="m" size={size + 2} />. For how many integers <Tex tex="n" size={size + 2} /> with{' '}
      <Mark on={t(1, 0.5)}><Tex tex="1 \le n \le 2024" size={size + 2} /></Mark> is <Mark on={t(2, 0.25)}><Tex tex="S(n) = S(2025 - n)" size={size + 2} /></Mark>?
    </div>
  );
};

const VCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 100, y = 190, w = 1720, size = 58 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      How many <Tex tex="n" size={size + 2} /> with <Mark on={scene ? at(scene, 0, 0.35) : 0}><Tex tex="1 \le n \le 224" size={size + 2} /></Mark> have digit sum of <Tex tex="n" size={size + 2} /> equal to digit sum of <Mark on={scene ? at(scene, 0, 0.6) : 0}><Tex tex="225 - n" size={size + 2} /></Mark>?
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; ok?: number; size?: number }> = ({ x, y, start, ok, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const good = ok !== undefined && i === 3 && ease(f, ok, 10) > 0;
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

// ---------- the two hook boards ----------
const TwoBoards: React.FC<{ p: number; scene: Scene; chips?: boolean }> = ({ p, scene, chips = true }) => {
  const f = useCurrentFrame();
  const s = 0.7 - 0.28 * p;
  const top = 220 + (650 - 220) * p;
  const ty = top - 235 * s;
  const L = (i: number, q = 0) => at(scene, i, q);
  const boards: [number, string, string, number][] = [
    [520, '1000', '1025', 0],
    [1400, '0999', '1026', 1],
  ];
  return (
    <>
      {boards.map(([cx, a, b, k]) => (
        <Scaled key={k} s={s} tx={cx - 980 * s} ty={ty}>
          <Frame cols={COLS4} ans="2025" labels={false} start={-20} ansStart={-20} ansGlow={p === 0 ? [L(0, 0.35), L(0, 0.6)] : undefined} />
          <NumRow digits={a} cols={COLS4} y={Y.r1} start={-20 + k * 4} stagger={3} />
          <NumRow digits={b} cols={COLS4} y={Y.r2} start={-12 + k * 4} stagger={3} />
          {chips && (
            <div style={{ position: 'absolute', left: 620, top: 750, width: 720, display: 'flex', justifyContent: 'center', opacity: 1 - p, transform: `scale(${1 + 0.07 * pulse(f, L(1, 0.3 + 0.3 * k), L(1, 0.5 + 0.3 * k))})` }}>
              <div style={{ background: C.card, borderRadius: 24, padding: '8px 36px', fontSize: 78, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', outline: `${6 * pulse(f, L(1, 0.3 + 0.3 * k), L(1, 0.5 + 0.3 * k))}px solid ${GOLD}` }}>
                digits add to <span style={{ color: GOLD }}>?</span>
              </div>
            </div>
          )}
        </Scaled>
      ))}
    </>
  );
};

// ---------- pause ----------
const makePause = (kind: 'q' | 'v'): SceneComponent => ({ scene }) => (
  <>
    {kind === 'q' ? (
      <>
        <QCard x={100} y={150} w={1250} size={48} />
        <ChoiceRow x={100} y={560} start={() => -20} size={48} />
      </>
    ) : (
      <VCard x={100} y={190} w={1250} size={48} />
    )}
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  return (
    <>
      <Fade start={-20} style={{ left: 460, top: 100, width: 1000, textAlign: 'center', fontSize: 54, fontWeight: 900 }}>Which pair&apos;s digits add up to more?</Fade>
      <TwoBoards p={0} scene={scene} />
      <Fade start={L(1, 0.15)} style={{ left: 760, top: 720, width: 400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.primary, color: '#fff', borderRadius: 999, padding: '6px 54px', fontSize: 80, fontWeight: 900, transform: `scale(${1 + 0.05 * pulse(f, L(1, 0.5), L(1, 0.8))})` }}>Guess!</div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const p = ease(f, L(0, 0.05), 24);
  return (
    <>
      <TwoBoards p={p} scene={scene} chips />
      <QCard scene={scene} x={100} y={130} w={1720} size={54} start={L(0, 0.35)} />
      <ChoiceRow x={160} y={470} start={(i) => L(3, 0.2 + 0.14 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Frame cols={COLS4} ans="2025" rowLabels start={-20} />
      <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} out={L(1, 0)} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} out={L(1, 0)} />
      <NumRow digits="0009" cols={COLS4} y={Y.r1} start={L(1, 0.02)} stagger={4} />
      <NumRow digits="2016" cols={COLS4} y={Y.r2} start={L(1, 0.15)} stagger={4} />
      <Chip x={PX - 20} y={Y.r1 - 40} start={L(1, 0.35)} size={52}>digit sum 9</Chip>
      <Chip x={PX - 20} y={Y.r2 - 40} start={L(1, 0.5)} size={52}>2+0+1+6 = 9</Chip>
      <PillBig x={PX + 240} y={Y.rule + 20} w={400} start={L(1, 0.7)} size={72}>tie!</PillBig>
      <Chip x={980} y={745} w={1300} start={L(0, 0.55)} size={50}>want: digit sum of n = digit sum of partner</Chip>
    </>
  );
};

// ----- Solution 1: count the carries -----
const SolCarry: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o1 = L(1, 0);
  const hop3 = L(4, 0.04);
  const hop2 = L(4, 0.2);
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      <NumRow digits="1000" cols={COLS4} y={Y.r1} start={-16} stagger={3} out={o1} />
      <NumRow digits="1025" cols={COLS4} y={Y.r2} start={-12} stagger={3} out={o1} />
      <NumRow digits="0999" cols={COLS4} y={Y.r1} start={o1 + 2} stagger={3} />
      <NumRow digits="1026" cols={COLS4} y={Y.r2} start={o1 + 6} stagger={3} />
      <DSum y={250} start={L(0, 0.35)} out={o1} expr="1+0+0+0 + 1+0+2+5" total="9" />
      <DSum y={250} start={L(1, 0.4)} expr="9+9+9 + 1+0+2+6" total="36" />
      {/* L3: the ones column */}
      <ColBand cols={COLS4} col={3} start={L(2, 0.35)} out={L(3, 0.2)} />
      <Chip x={COLS4[3]} y={Y.badge - 40} w={300} start={L(2, 0.4)} out={L(3, 0)} size={56}>9 + 6 = 15</Chip>
      <Carry cols={COLS4} col={2} start={L(2, 0.75)} />
      {/* L4: it costs nine */}
      <Eq x={980} y={Y.badge - 50} w={1300} tex="15 \to 5 + \text{carried } 1:\; 1 + 5 = 6,\; 15 - 6 = 9" size={56} start={L(3, 0.1)} out={L(4, 0)} />
      <Chip x={PX} y={510} start={L(3, 0.35)} kind="bad" size={60}>−9</Chip>
      <Note x={PX} y={620} w={PW} start={L(3, 0.55)} size={60} color={RED} weight={900}>Every carry costs 9</Note>
      {/* L5: three carries */}
      <Carry cols={COLS4} col={1} start={hop2} />
      <Carry cols={COLS4} col={0} start={hop3} />
      <Chip x={PX + 130} y={510} start={hop2 + 20} kind="bad" size={60}>−9</Chip>
      <Chip x={PX + 260} y={510} start={hop3 + 20} kind="bad" size={60}>−9</Chip>
      <Eq x={980} y={Y.badge - 60} w={1400} tex="\underbrace{9}_{\text{digits of 2025}} + \underbrace{3 \times 9}_{\text{3 carries}} = 36" size={66} start={L(4, 0.55)} />
    </>
  );
};

const SolOdd: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rows: [string, string, boolean][] = [
    ['0 carries', '9', false],
    ['1 carry', '18', true],
    ['2 carries', '27', false],
    ['3 carries', '36', true],
  ];
  const f = useCurrentFrame();
  const ruleLines = ['digit sum(n)', '+ digit sum(partner)', '= 9 + 9 × carries'];
  return (
    <>
      {/* L1: big rule card */}
      <Fade start={L(0, 0.05)} out={L(1, 0)} style={{ left: 360, top: 250, width: 1200 }}>
        <div style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: '30px 40px', textAlign: 'center', fontSize: 84, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
          {ruleLines.map((l, i) => <div key={i} style={i === 2 ? { color: VIO } : undefined}>{l}</div>)}
        </div>
      </Fade>
      {/* L2..: board + small rule card */}
      <Gp>
        <Frame cols={COLS4} ans="2025" start={L(1, 0.02)} labels />
        <NumRow digits="0999" cols={COLS4} y={Y.r1} start={L(1, 0.02)} stagger={0} />
        <NumRow digits="1026" cols={COLS4} y={Y.r2} start={L(1, 0.02)} stagger={0} />
        <Carry cols={COLS4} col={2} start={L(1, 0.02)} hop={false} />
        <Carry cols={COLS4} col={1} start={L(1, 0.02)} hop={false} />
        <Carry cols={COLS4} col={0} start={L(1, 0.02)} hop={false} />
        <Fade start={L(1, 0.05)} style={{ left: PX, top: 130, width: PW }}>
          <div style={{ boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 24, padding: '10px 22px', fontSize: 46, fontWeight: 900, lineHeight: 1.3 }}>
            {ruleLines.map((l, i) => <div key={i} style={i === 2 ? { color: VIO } : undefined}>{l}</div>)}
          </div>
        </Fade>
        {/* L2: no carry out of the thousands */}
        <Tile d="1" x={COLS4[0] - 160} y={Y.ans} start={L(1, 0.5)} kind="q" />
        <Mk x={COLS4[0] - 160 - 32} y={Y.ans - 32} ok={false} start={L(1, 0.7)} size={64} />
        <Mk x={COLS4[0] - 160 - 28} y={Y.slot - 30} ok={false} start={L(1, 0.7)} size={56} />
        <Note x={COLS4[0] - 160} y={Y.ans + 76} w={420} center start={L(1, 0.75)} size={44} color={RED}>no carry out here</Note>
        <Chip x={1010} y={Y.badge - 20} w={440} start={L(1, 0.8)} out={L(3, 0)} size={52}>carries: 0 to 3</Chip>
        {/* L3: the table */}
        {rows.map(([lab, tot, even], i) => {
          const g = even ? 0 : ease(f, L(3, 0.45), 10);
          return (
            <Fade key={i} start={L(2, 0.28 + 0.15 * i)} style={{ left: PX, top: 380 + i * 92, width: PW, height: 78 }}>
              <div style={{ boxSizing: 'border-box', width: PW, height: 78, background: even ? C.card : `rgb(${255 - 20 * g}, ${255 - 20 * g}, ${255 - 18 * g})`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: 1 - 0.62 * g, border: even && ease(f, L(3, 0.45), 10) > 0 ? `5px solid ${GREEN}` : '5px solid transparent' }}>
                <span>{lab}</span>
                <span style={{ fontWeight: 900 }}>{tot}</span>
              </div>
            </Fade>
          );
        })}
        {/* L4: results */}
        <Chip x={420} y={760} w={540} start={L(3, 0.35)} kind="okline" size={48}>1 carry → 9 and 9</Chip>
        <Chip x={1020} y={760} w={600} start={L(3, 0.65)} kind="okline" size={48}>3 carries → 18 and 18</Chip>
      </Gp>
    </>
  );
};

const SolColumns: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} ansGlow={undefined} />
      <NumRow digits="????" cols={COLS4} y={Y.r1} start={-16} stagger={3} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
      {range(4).map((i) => (
        <Tile key={i} d={'2025'[i]} x={COLS4[i]} y={Y.ans} start={-20} kind="ans" glow={[L(0, 0.35 + 0.14 * i), L(0, 0.5 + 0.14 * i)]} />
      ))}
      <Badge cols={COLS4} col={3} lines={['5', 'or 15']} start={L(1, 0.35)} />
      <Badge cols={COLS4} col={2} lines={['2', 'or 12']} start={L(1, 0.7)} />
      <Badge cols={COLS4} col={1} lines={['0', 'or 10']} start={L(2, 0.15)} out={L(3, 0.45)} />
      <Badge cols={COLS4} col={0} lines={['2', 'only']} start={L(2, 0.6)} />
      {/* L4: tens-only carry is impossible */}
      <Carry cols={COLS4} col={1} start={L(3, 0.15)} />
      <Badge cols={COLS4} col={1} lines={['≥ 1', 'so 10']} start={L(3, 0.45)} kind="bad" />
      <Note x={PX} y={250} w={PW} start={L(3, 0.35)} size={50}>carry into the hundreds → hundreds must make 10 → <span style={{ color: VIO }}>carries again</span></Note>
      <Mk x={PX} y={500} ok={false} start={L(3, 0.7)} size={84} />
      <Note x={PX + 110} y={505} w={440} start={L(3, 0.72)} size={72} color={RED} weight={900}>impossible</Note>
    </>
  );
};

const SolCase1: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const list = ['9', '18', '1008', '1017', '2007', '2016'];
  const times = [0.45, 0.62, 0.77, 0.9];
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      {range(4).map((i) => (
        <Fragment key={i}>
          <Tile d="?" x={COLS4[i]} y={Y.r1} start={-16 + 3 * i} out={L(2, [0.55, 0.4, 0.28, 0.12][i])} kind="q" />
          <Tile d={['0–2', '0', '0–1', '6–9'][i]} x={COLS4[i]} y={Y.r1} start={L(2, [0.55, 0.4, 0.28, 0.12][i])} kind="ok" />
        </Fragment>
      ))}
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
      <Carry cols={COLS4} col={2} start={L(0, 0.5)} />
      {[3, 2, 1, 0].map((c, k) => (
        <Badge key={c} cols={COLS4} col={c} lines={[['15', '1', '0', '2'][k]]} start={L(1, times[k])} />
      ))}
      <Eq x={PX} y={300} tex="15+1+0+2 = 18" size={56} start={L(1, 0.9)} out={L(2, 0)} />
      <Eq x={PX} y={400} tex="= 9 + 9" size={56} start={L(1, 0.95)} out={L(2, 0)} />
      {list.map((v, i) => {
        const hot = v === '9' || v === '2016';
        const st = i < 4 ? L(3, 0.15 + 0.08 * i) : L(3, 0.5 + 0.1 * (i - 4));
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <Chip key={v} x={PX + 125 + col * 280} y={170 + row * 100} w={250} start={st} size={56} kind={hot ? 'okline' : 'plain'}>{v}</Chip>
        );
      })}
      <Chip x={PX + 265} y={500} w={420} start={L(3, 0.8)} kind="ok" size={64}>6 numbers</Chip>
    </>
  );
};

const SolCase2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const rng: [string, TK, number][] = [['0–1', 'ok', 0.45], ['?', 'vio', 0], ['0–2', 'ok', 0.65], ['0–5', 'ok', 0.85]];
  const bt = [0.62, 0.72, 0.82, 0.92];
  return (
    <>
      <Frame cols={COLS4} ans="2025" start={-20} />
      <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
      {range(4).map((i) => {
        const sw = i === 1 ? L(1, 0.05) : L(1, rng[i][2]);
        return (
          <Fragment key={i}>
            <Tile d="?" x={COLS4[i]} y={Y.r1} start={-16 + 3 * i} out={sw} kind="q" />
            <Tile d={rng[i][0]} x={COLS4[i]} y={Y.r1} start={sw} kind={rng[i][1]} />
          </Fragment>
        );
      })}
      <Carry cols={COLS4} col={0} start={L(0, 0.3)} />
      {[3, 2, 1, 0].map((c, k) => (
        <Badge key={c} cols={COLS4} col={c} lines={[['5', '2', '10', '1'][k]]} start={L(0, bt[k])} />
      ))}
      <Eq x={PX} y={200} tex="2 \times 3 \times 6 = 36" size={64} start={L(2, 0.5)} />
      <Note x={PX} y={340} w={PW} start={L(3, 0.35)} size={50}><span style={{ color: VIO }}>H</span> = 9 − (others)</Note>
      <Note x={PX} y={470} w={PW} start={L(4, 0.1)} size={48}>others add to 0…8, so <span style={{ color: VIO }}>H</span> is 1…9</Note>
      <Mk x={PX} y={620} ok start={L(4, 0.45)} size={64} />
      <PillBig x={PX + 330} y={620} w={300} start={L(4, 0.5)} size={64}>36</PillBig>
    </>
  );
};

const SolCase3: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const o3 = L(3, 0);
  const bt = [0.45, 0.6, 0.75, 0.88];
  const rg: [string, number, TK][] = [['0–1', 0.95, 'n'], ['0–9', 0.9, 'n'], ['2–9', 0.8, 'n'], ['6–9', 0.62, 'n']];
  // table
  const cx = (j: number) => 530 + j * 210;
  const ry = (r: number) => 340 + r * 150;
  const targets = [[12, 11, 10, 9], [11, 10, 9, 8]];
  const ways = [[7, 8, 8, 8], [8, 8, 8, 7]];
  const reveal: number[][] = [
    [L(3, 0.7), L(4, 0.5), L(4, 0.65), L(4, 0.8)],
    [L(4, 0.55), L(4, 0.7), L(4, 0.85), L(6, 0.2)],
  ];
  const hl: number[][][] = [
    [[L(3, 0.55), L(3, 0.95)], [], [], []],
    [[], [], [], [L(6, 0.05), L(6, 0.4)]],
  ];
  return (
    <>
      <Gp out={o3}>
        <Frame cols={COLS4} ans="2025" start={-20} />
        <NumRow digits="????" cols={COLS4} y={Y.r2} start={-12} stagger={3} />
        {range(4).map((i) => {
          const ok = i === 0 || i === 3; // Th and O fixed (L3)
          const sw = L(1, rg[i][1]);
          return (
            <Fragment key={i}>
              <Tile d="?" x={COLS4[i]} y={Y.r1} start={-16 + 3 * i} out={sw} kind="q" />
              <Tile d={rg[i][0]} x={COLS4[i]} y={Y.r1} start={sw} kind={f >= L(2, 0.3) ? (ok ? 'ok' : 'vio') : 'n'} />
            </Fragment>
          );
        })}
        <Carry cols={COLS4} col={2} start={L(0, 0.3)} />
        <Carry cols={COLS4} col={1} start={L(0, 0.5)} />
        <Carry cols={COLS4} col={0} start={L(0, 0.7)} />
        {[3, 2, 1, 0].map((c, k) => (
          <Badge key={c} cols={COLS4} col={c} lines={[['15', '11', '9', '1'][k]]} start={L(1, bt[k])} />
        ))}
        <Chip x={PX} y={250} start={L(0, 0.75)} size={52}>each digit sum = 18</Chip>
        <Fade start={L(2, 0.5)} style={{ left: PX, top: 380, width: PW }}>
          <div style={{ boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 22, padding: '10px 22px', fontSize: 48, fontWeight: 900, lineHeight: 1.3 }}>
            <span style={{ color: VIO }}>H + T</span> = 18 − Th − O
          </div>
        </Fade>
      </Gp>
      {/* the 2x4 table */}
      <Note x={430} y={110} w={900} start={o3 + 6} size={44} color={C.muted}>target for H + T → ways to choose T</Note>
      {[6, 7, 8, 9].map((o, j) => (
        <Chip key={o} x={cx(j)} y={205} w={200} start={o3 + 6} kind="grey" size={52}>O = {o}</Chip>
      ))}
      {[0, 1].map((r) => (
        <Chip key={r} x={260} y={ry(r) - 40} w={300} start={o3 + 6} kind="grey" size={52}>Th = {r}</Chip>
      ))}
      {[0, 1].map((r) =>
        [0, 1, 2, 3].map((j) => {
          const showT = L(3, 0.15 + 0.1 * j + 0.25 * r);
          const g = hl[r][j].length ? pulse(f, hl[r][j][0], hl[r][j][1]) : 0;
          const rv = reveal[r][j];
          const shown = ease(f, rv, 10);
          return (
            <Fade key={`${r}${j}`} start={showT} style={{ left: cx(j) - 100, top: ry(r) - 62, width: 200, height: 124 }}>
              <div style={{ boxSizing: 'border-box', width: 200, height: 124, background: C.card, borderRadius: 22, border: `5px solid ${shown > 0.5 ? GREEN : GREY}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: g > 0 ? `0 0 ${28 * g}px ${8 * g}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', fontWeight: 900 }}>
                <span style={{ fontSize: 50, color: C.muted }}>{targets[r][j]}</span>
                <span style={{ fontSize: 40, color: C.muted, opacity: shown }}>→</span>
                <span style={{ fontSize: 76, color: GREEN, opacity: shown, minWidth: 40 }}>{ways[r][j]}</span>
              </div>
            </Fade>
          );
        }),
      )}
      <Note x={1300} y={ry(0) - 38} w={580} start={L(3, 0.75)} out={L(4, 0)} size={48}>T = 3…9 → 7 ways</Note>
      <Note x={1300} y={ry(0) - 38} w={580} start={L(4, 0.3)} out={L(5, 0)} size={48}>T = 2…9 → 8 ways each</Note>
      <Eq x={1300} y={ry(0) - 40} tex="7+8+8+8 = 31" size={54} start={L(5, 0.35)} />
      <Note x={1300} y={ry(1) - 38} w={580} start={L(6, 0.05)} out={L(6, 0.45)} size={48}>T = 2…8 → 7 ways</Note>
      <Eq x={1300} y={ry(1) - 40} tex="8+8+8+7 = 31" size={54} start={L(6, 0.5)} />
      <Eq x={980} y={650} w={1000} tex="31 + 31 = 62" size={100} start={L(6, 0.8)} color={GREEN} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const end = L(0, 0.97);
  return (
    <>
      <Eq x={960} y={150} w={1500} tex="6 + 36 + 62 = 104" size={110} start={L(0, 0.05)} />
      <ChoiceRow x={160} y={440} start={(i) => L(0, 0.0 + 0.04 * i)} ok={end} />
      <Answer x={960} y={725} value="104" start={end} chime={CHIME} />
      <Confetti x={960} y={725} start={end} seed={7} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const pairs: [string, string][] = [['999', '1026'], ['1899', '126'], ['1989', '36'], ['1998', '27']];
  const g1 = L(1, 0);
  const g2 = L(2, 0);
  const g3 = L(4, 0);
  return (
    <>
      <PillBig x={960} y={110} w={900} start={L(0, 0.55)} out={g2} color={VIO} size={52}>same remainder when ÷ 9</PillBig>
      {/* L1 */}
      <Gp out={g1}>
        <Eq x={260} y={230} tex="1026 = 9 \times 114 \;\to\; \text{remainder } 0" size={64} start={L(0, 0.1)} />
        <Eq x={260} y={350} tex="1+0+2+6 = 9 \;\to\; \text{remainder } 0" size={64} start={L(0, 0.4)} />
      </Gp>
      {/* L2 */}
      <Gp out={g2}>
        <Chip x={560} y={260} w={500} start={g1 + 4} size={60}>n → remainder r</Chip>
        <Chip x={1330} y={260} w={640} start={L(1, 0.3)} size={60}>partner → remainder r</Chip>
        <PillBig x={960} y={440} w={500} start={L(1, 0.6)} size={64}>digit sums tie</PillBig>
      </Gp>
      {/* L3-L4 */}
      <Gp out={g3}>
        <Eq x={260} y={170} tex="r + r = 0 \text{ or } 9" size={72} start={g2 + 4} />
        <Eq x={260} y={290} tex="2025 = 9 \times 225" size={72} start={L(2, 0.45)} />
        <Eq x={260} y={410} tex="r \le 8 \;\Rightarrow\; r + r \le 16" size={64} start={L(2, 0.7)} />
        <Eq x={260} y={540} tex="9 \text{ is odd} \;\Rightarrow\; r = 0" size={72} start={L(3, 0.3)} color={VIO} />
        <Chip x={260} y={680} start={L(3, 0.65)} size={56} kind="okline">digit sums: 9, 18 or 27</Chip>
      </Gp>
      {/* L5 */}
      {pairs.map(([a, b], i) => (
        <Fade key={i} start={L(4, 0.2 + 0.2 * i)} style={{ left: 200, top: 130 + i * 100 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <div style={{ width: 460 }}><Tex tex={`${a} \\leftrightarrow ${b}`} size={66} /></div>
            <div style={{ background: C.card, borderRadius: 18, padding: '4px 22px', fontSize: 50, fontWeight: 900, width: 540, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>digit sums 27 vs 9</div>
            <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
          </div>
        </Fade>
      ))}
      {/* L6 */}
      <Chip x={960} y={575} w={700} start={L(5, 0.15)} size={64} kind="okline">9 and 18 left</Chip>
      <PillBig x={960} y={705} w={1500} start={L(5, 0.55)} color={VIO} size={56}>Digit sums must match? Check ÷ 9 first</PillBig>
    </>
  );
};

// ----- traps -----
const TrapCard: React.FC<{ x: number; y: number; letter: string; tex: string; start: number; out?: number; children?: React.ReactNode }> = ({ x, y, letter, tex, start, out, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, width: 850 }}>
    <div style={{ boxSizing: 'border-box', width: 850, background: C.card, borderRadius: 26, border: `5px solid ${RED}`, padding: '12px 28px', boxShadow: '0 6px 20px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: RED, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <Tex tex={tex} size={62} />
      </div>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, marginTop: 6, whiteSpace: 'normal', lineHeight: 1.2 }}>{children}</div>
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const gOut = L(4, 0);
  return (
    <>
      <Gp out={gOut}>
        <TrapCard x={70} y={130} letter="A" tex="6 + 36 = 42" start={L(0, 0.35)}>one-carry cases only</TrapCard>
        <TrapCard x={990} y={130} letter="B" tex="31 + 31 = 62" start={L(1, 0.3)}>three-carry cases only</TrapCard>
        <TrapCard x={70} y={400} letter="C" tex="104 - 6 = 98" start={L(2, 0.3)}>
          misses case 1: <span style={{ background: C.primarySoft, borderRadius: 8, padding: '0 8px', color: C.ink }}>9</span> and <span style={{ background: C.primarySoft, borderRadius: 8, padding: '0 8px', color: C.ink }}>2016</span>
        </TrapCard>
        <TrapCard x={990} y={400} letter="E" tex="2 \times 10 \times 8 \times 4 = 640" start={L(3, 0.4)}>every 3-carry n: Th 2, H 10, T 8, O 4</TrapCard>
      </Gp>
      {/* L5-6: the counter-example */}
      <Scaled s={0.78} tx={-60} ty={110 - 0.78 * 100}>
        <Frame cols={COLS4} ans="2025" start={L(4, 0.05)} />
        <NumRow digits="1999" cols={COLS4} y={Y.r1} start={L(4, 0.05)} stagger={3} />
        <NumRow digits="0026" cols={COLS4} y={Y.r2} start={L(4, 0.1)} stagger={3} />
        <Carry cols={COLS4} col={2} start={L(4, 0.35)} />
        <Carry cols={COLS4} col={1} start={L(4, 0.45)} />
        <Carry cols={COLS4} col={0} start={L(4, 0.55)} />
      </Scaled>
      <Chip x={1000} y={270} start={L(4, 0.6)} size={54}>1+9+9+9 = 28</Chip>
      <Chip x={1000} y={400} start={L(5, 0.1)} size={54}>2+6 = 8</Chip>
      <Chip x={1000} y={540} start={L(5, 0.55)} kind="bad" size={70}>28 ≠ 8</Chip>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard scene={scene} x={160} y={250} w={1600} size={64} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const s1 = L(1, 0);
  const s2 = L(2, 0);
  const s3 = L(3, 0);
  const list = ['9', '18', '108', '117', '207', '216'];
  const end = L(3, 0.85);
  void f;
  return (
    <>
      <Gp out={s3}>
        <Frame cols={COLS3} ans="225" start={-20} />
        <NumRow digits="???" cols={COLS3} y={Y.r1} start={-16} stagger={3} out={s2} />
        <NumRow digits="???" cols={COLS3} y={Y.r2} start={-12} stagger={3} />
      </Gp>
      {/* L1 */}
      <Gp out={s3}>
      <Tile d="1" x={COLS3[0] - 160} y={Y.ans} start={L(0, 0.3)} kind="q" />
      <Mk x={COLS3[0] - 160 - 32} y={Y.ans - 32} ok={false} start={L(0, 0.45)} size={64} />
      <Mk x={COLS3[0] - 160 - 28} y={Y.slot - 30} ok={false} start={L(0, 0.45)} size={56} />
      <Note x={COLS3[0] - 160} y={Y.ans + 76} w={420} center start={L(0, 0.5)} out={s1} size={44} color={RED}>no carry out here</Note>
      </Gp>
      <Note x={PX} y={150} w={PW} start={L(0, 0.55)} out={s1} size={50}>carries: 0, 1 or 2 → odd means exactly 1</Note>
      <Chip x={PX} y={430} start={L(0, 0.85)} out={s1} size={52}>digit sums 9 and 9</Chip>
      {/* L2: ones carry */}
      <Gp out={s2}>
        <Carry cols={COLS3} col={1} start={L(1, 0.2)} />
        {[2, 1, 0].map((c, k) => (
          <Badge key={c} cols={COLS3} col={c} lines={[['15', '1', '2'][k]]} start={L(1, [0.45, 0.6, 0.75][k])} />
        ))}
        {list.map((v, i) => (
          <Chip key={v} x={PX + 125 + (i % 2) * 280} y={150 + Math.floor(i / 2) * 96} w={250} start={L(1, 0.5 + 0.07 * i)} size={54}>{v}</Chip>
        ))}
        <Chip x={PX + 265} y={460} w={420} start={L(1, 0.85)} kind="ok" size={60}>6 numbers</Chip>
      </Gp>
      {/* L3: tens carry */}
      <Gp out={s3}>
        <Tile d="0–1" x={COLS3[0]} y={Y.r1} start={s2 + 2} kind="ok" />
        <Tile d="?" x={COLS3[1]} y={Y.r1} start={s2 + 2} kind="vio" />
        <Tile d="0–5" x={COLS3[2]} y={Y.r1} start={s2 + 2} kind="ok" />
        <Carry cols={COLS3} col={0} start={L(2, 0.15)} />
        {[2, 1, 0].map((c, k) => (
          <Badge key={c} cols={COLS3} col={c} lines={[['5', '12', '1'][k]]} start={L(2, [0.3, 0.42, 0.55][k])} />
        ))}
        <Note x={PX} y={160} w={PW} start={L(2, 0.45)} size={48}><span style={{ color: VIO }}>T</span> = 9 − H − O, always 3…9 ✓</Note>
        <Eq x={PX} y={340} tex="2 \times 6 = 12" size={72} start={L(2, 0.8)} color={GREEN} />
      </Gp>
      {/* L4 */}
      <Eq x={PX} y={200} tex="6 + 12 = 18" size={80} start={L(3, 0.1)} />
      <Answer x={PX + 275} y={540} value="18" start={end} chime={CHIME} />
      <Confetti x={PX + 275} y={540} start={end} seed={11} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Fade start={L(0, 0.05)} style={{ left: 160, top: 170, width: 1600, textAlign: 'center', fontSize: 112, fontWeight: 900 }}>
        Each carry costs <span style={{ color: RED }}>9</span>
      </Fade>
      <Fade start={L(0, 0.35)} style={{ left: 600, top: 320, display: 'flex', alignItems: 'center', gap: 36 }}>
        <div style={{ background: C.violetSoft, border: `5px solid ${VIO}`, borderRadius: 22, width: 130, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: VIO }}>1</div>
        <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 30px', fontSize: 80, fontWeight: 900 }}>−9</div>
      </Fade>
      <Fade start={L(1, 0.2)} style={{ left: 160, top: 560, width: 1600, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>
        tied digit sums ⇒ <span style={{ color: VIO }}>odd</span> number of carries
      </Fade>
      <SignOff start={L(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q'),
  'sol1-carry': SolCarry,
  'sol1-odd': SolOdd,
  'sol1-columns': SolColumns,
  'sol1-case1': SolCase1,
  'sol1-case2': SolCase2,
  'sol1-case3': SolCase3,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('v'),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the two column boards with "?" digit totals. No answer, no 9 / 36 / 104.
const TBoard: React.FC<{ a: string; b: string }> = ({ a, b }) => {
  const tile = (c: string, faint: boolean) => (
    <div style={{ width: 84, height: 96, boxSizing: 'border-box', borderRadius: 18, background: faint ? 'rgba(255,255,255,0.5)' : C.card, border: `5px solid ${faint ? '#e8ebf2' : GREY}`, color: faint ? '#c3c8d4' : C.ink, fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 5px 14px rgba(30,40,80,0.10)' }}>{c}</div>
  );
  const row = (s: string) => {
    let lead = true;
    return (
      <div style={{ display: 'flex', gap: 10 }}>
        {s.split('').map((c, i) => {
          const faint = lead && c === '0' && i < s.length - 1;
          if (c !== '0') lead = false;
          return <span key={i}>{tile(c, faint)}</span>;
        })}
      </div>
    );
  };
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{row(a)}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{ fontSize: 70, fontWeight: 900, color: C.muted, width: 50, textAlign: 'center' }}>+</span>
          {row(b)}
        </div>
        <div style={{ width: '100%', height: 6, background: 'rgba(51,51,51,0.35)', borderRadius: 3 }} />
        <div style={{ display: 'flex', gap: 10 }}>
          {'2025'.split('').map((c, i) => (
            <div key={i} style={{ width: 84, textAlign: 'center', fontSize: 70, fontWeight: 900, color: '#4b8f67' }}>{c}</div>
          ))}
        </div>
      </div>
      <div style={{ background: C.card, border: `7px solid ${GOLD}`, borderRadius: 30, width: 130, height: 170, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: GOLD, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>?</div>
    </div>
  );
};

export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Pair', <span key="w" style={{ color: RED }}>Wins?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <TBoard a="1000" b="1025" />
      <TBoard a="0999" b="1026" />
    </div>
  </ThumbFrame>
);

export type { Scene };
