import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-times-eleven-no-carry';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.green;
const RED = C.red;
const GOLD = '#f2a900';
const GREY = '#d5d9e4';
// letter colours, used everywhere
const CA = '#7b61ff'; // a
const CB = '#0cc281'; // b
const CC = '#f59e0b'; // c
const aT = '\\textcolor{#7b61ff}{a}';
const bT = '\\textcolor{#0cc281}{b}';
const cT = '\\textcolor{#f59e0b}{c}';
const SN = 'S(n)';

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- helpers ----------
const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ start, out, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', whiteSpace: 'nowrap', ...style, ...s, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, out, size = 64, color = C.ink, w }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, width: w, textAlign: w ? 'center' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Note: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color = C.muted, size = 48, w, center, children }) => (
  <Fade start={start} out={out} style={{ left: x, top: y, fontSize: size, fontWeight: 800, color, width: w, textAlign: center ? 'center' : 'left' }}>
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

type ChipKind = 'plain' | 'ok' | 'bad' | 'violet' | 'grey' | 'amber';
const Chip: React.FC<{ x: number; y: number; start: number; out?: number; kind?: ChipKind; size?: number; w?: number; flash?: [number, number]; children: React.ReactNode }> = ({ x, y, start, out, kind = 'plain', size = 52, w, flash, children }) => {
  const f = useCurrentFrame();
  const bg = kind === 'ok' ? GREEN : kind === 'bad' ? RED : kind === 'violet' ? CA : kind === 'grey' ? '#e6e8ef' : kind === 'amber' ? '#fff6dc' : C.card;
  const fg = kind === 'plain' || kind === 'grey' || kind === 'amber' ? C.ink : '#fff';
  const pl = flash ? pulse(f, flash[0], flash[1]) : 0;
  return (
    <Fade start={start} out={out} style={{ left: w ? x - w / 2 : x, top: y, width: w }}>
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: bg, color: fg, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: kind === 'amber' ? `6px solid ${GOLD}` : undefined, outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})` }}>
        {children}
      </div>
    </Fade>
  );
};

// ---------- digit tiles ----------
const TW = 120;
const TH = 140;
const TG = 16;
const pitch = (s: number) => (TW + TG) * s;

const T: React.FC<{ x: number; y: number; s?: number; start?: number; out?: number; col?: string; grey?: boolean; dash?: boolean; ring?: string; glow?: [number, number]; fs?: number; children?: React.ReactNode }> = ({ x, y, s = 1, start = -20, out, col, grey, dash, ring, glow, fs, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const gl = glow ? pulse(f, glow[0], glow[1]) : 0;
  const border = ring ?? (col ? col : GREY);
  const bg = grey ? '#eef0f5' : col ? `${col}22` : C.card;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20 * s, width: TW * s, height: TH * s, opacity: o, boxSizing: 'border-box', borderRadius: 22 * s, background: bg, border: `${5 * s}px ${dash ? 'dashed' : 'solid'} ${border}`, boxShadow: gl > 0 ? `0 0 ${30 * gl}px ${8 * gl}px ${GOLD}` : '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? 88 * s, fontWeight: 900, color: grey ? '#aab0be' : col ?? C.ink, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

type Cell = { t: React.ReactNode; col?: string; grey?: boolean; start: number; out?: number; glow?: [number, number]; ring?: string; fs?: number };

/** y positions of a column addition whose first row starts at oy. */
const geo = (oy: number, s: number) => {
  const y1 = oy;
  const y2 = oy + TH * s + 24;
  const rule = y2 + TH * s + 14;
  const rawY = rule + 8;
  const resY = rawY + 54;
  const chkY = resY + TH * s + 8;
  return { y1, y2, rule, rawY, resY, chkY };
};
const colX = (ox: number, s: number, k: number) => ox - k * pitch(s);

/** Right-aligned column addition: cells are indexed by column k (0 = ones). */
const ColAdd: React.FC<{
  ox: number; oy: number; s: number; ncol: number; start: number; out?: number;
  top?: (Cell | null)[]; bot?: (Cell | null)[]; res?: (Cell | null)[];
  raw?: { k: number; t: React.ReactNode; start: number; out?: number; color?: string; size?: number }[];
  checks?: { k: number; start: number; ok?: boolean }[];
  labels?: [React.ReactNode, React.ReactNode];
  heads?: boolean;
}> = ({ ox, oy, s, ncol, start, out, top = [], bot = [], res = [], raw = [], checks = [], labels, heads }) => {
  const g = geo(oy, s);
  const left = colX(ox, s, ncol - 1);
  const right = ox + TW * s;
  const rows: [(Cell | null)[], number][] = [[top, g.y1], [bot, g.y2], [res, g.resY]];
  return (
    <>
      {rows.map(([cells, y], r) =>
        cells.map((c, k) => (c ? <T key={`${r}-${k}`} x={colX(ox, s, k)} y={y} s={s} start={c.start} out={c.out ?? out} col={c.col} grey={c.grey} glow={c.glow} ring={c.ring} fs={c.fs}>{c.t}</T> : null)),
      )}
      <Fade start={start} out={out} style={{ left: left - 100, top: g.y2 + TH * s * 0.15, fontSize: 84 * s, fontWeight: 900, color: C.muted }}>+</Fade>
      <Fade start={start} out={out} style={{ left: left - 12, top: g.rule - 4 }}>
        <div style={{ width: right - left + 24, height: 8, borderRadius: 4, background: C.ink, opacity: 0.55 }} />
      </Fade>
      {labels && (
        <>
          <Fade start={start} out={out} style={{ left: left - 330, top: g.y1 + TH * s * 0.2, width: 200, textAlign: 'right', fontWeight: 900 }}>{labels[0]}</Fade>
          <Fade start={start} out={out} style={{ left: left - 330, top: g.y2 + TH * s * 0.2, width: 200, textAlign: 'right', fontWeight: 900 }}>{labels[1]}</Fade>
        </>
      )}
      {raw.map((r, i) => (
        <Fade key={i} start={r.start} out={r.out ?? out} style={{ left: colX(ox, s, r.k), top: g.rawY, width: TW * s, textAlign: 'center', fontSize: r.size ?? 44, fontWeight: 900, color: r.color ?? C.muted, lineHeight: '50px' }}>{r.t}</Fade>
      ))}
      {checks.map((c, i) => (
        <Mk key={i} x={colX(ox, s, c.k) + (TW * s) / 2 - 24} y={g.chkY} ok={c.ok ?? true} start={c.start} size={48} out={out} />
      ))}
      {heads &&
        range(ncol).map((k) => (
          <Fade key={k} start={start} out={out} style={{ left: colX(ox, s, k) - 10, top: g.chkY + 58, width: TW * s + 20, textAlign: 'center', fontSize: 28, fontWeight: 800, color: '#b3b8c6' }}>
            {['ones', 'tens', '100s', '1000s', '10000s'][k]}
          </Fade>
        ))}
    </>
  );
};

/** A red "1" flies from (x1, y1) to (x2, y2) on an arc and stays at the end. */
const Carry: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; dur?: number; h?: number; out?: number }> = ({ x1, y1, x2, y2, start, dur = 24, h = 50, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start - 6, 6) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const p = ease(f, start, dur);
  const tx = x1 + (x2 - x1) * p;
  const ty = y1 + (y2 - y1) * p - 4 * h * p * (1 - p);
  return (
    <div style={{ position: 'absolute', left: tx - 30, top: ty - 36, width: 60, height: 72, opacity: o, borderRadius: 14, background: C.card, border: `4px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED, boxShadow: '0 4px 14px rgba(239,67,67,0.25)' }}>1</div>
  );
};

const Minus9: React.FC<{ x: number; y: number; start: number; out?: number; size?: number }> = ({ x, y, start, out, size = 56 }) => (
  <Chip x={x} y={y} start={start} out={out} kind="bad" size={size}>−9</Chip>
);

// ---------- rule card: a b c with "≤ 9" arcs ----------
const RuleCard: React.FC<{ appear?: number; move?: [number, number]; glowB?: [number, number]; out?: number }> = ({ appear = -20, move, glowB, out }) => {
  const f = useCurrentFrame();
  const m = move ? ease(f, move[0], move[1]) : 1;
  const sc = 1.25 + (0.7 - 1.25) * m;
  const left = 600 + (1440 - 600) * m;
  const top = 270 + (125 - 270) * m;
  const o = ease(f, appear, 14) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  const gl = glowB ? pulse(f, glowB[0], glowB[1]) : 0;
  if (o <= 0) return null;
  const tile = (x: number, ch: string, col: string, g = 0) => (
    <div style={{ position: 'absolute', left: x, top: 118, width: 120, height: 120, boxSizing: 'border-box', borderRadius: 22, background: `${col}22`, border: `6px solid ${col}`, color: col, fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g > 0 ? `0 0 ${34 * g}px ${10 * g}px ${GOLD}` : undefined }}>{ch}</div>
  );
  const arc = (x1: number, x2: number) => (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={600} height={120}>
        <path d={`M${x1} 112 Q${(x1 + x2) / 2} 28 ${x2} 112`} stroke={C.ink} strokeOpacity={0.7} strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 60, top: 22, width: 120, textAlign: 'center', fontSize: 56, fontWeight: 900, background: C.card, borderRadius: 12 }}>≤ 9</div>
    </>
  );
  return (
    <div style={{ position: 'absolute', left, top, width: 600, height: 262, transform: `scale(${sc})`, transformOrigin: 'top left', opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, background: C.card, border: `6px solid ${CA}`, borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }} />
      {tile(60, 'a', CA)}
      {tile(240, 'b', CB, gl)}
      {tile(420, 'c', CC)}
      {arc(120, 300)}
      {arc(300, 480)}
    </div>
  );
};

// ---------- tally (right side) ----------
const Tally: React.FC<{ x?: number; y?: number; r1?: number; r2?: number; r3?: number; amber?: number; show?: number; out?: number }> = ({ x = 1400, y = 370, r1, r2, r3, amber, show = -20, out }) => {
  const f = useCurrentFrame();
  const rows: [string, string, number | undefined][] = [['1 digit', '9', r1], ['2 digits', '45', r2], ['3 digits', '330', r3]];
  const am = amber === undefined ? 0 : ease(f, amber, 10);
  return (
    <>
      {rows.map(([label, v, st], i) => (
        <Fade key={i} start={show} out={out} style={{ left: x, top: y + i * 84 }}>
          <div style={{ width: 470, height: 70, boxSizing: 'border-box', background: C.card, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: i === 2 && am > 0 ? `${6 * am}px solid ${GOLD}` : '6px solid transparent' }}>
            <span>{label}</span>
            <span style={{ color: i === 2 && am > 0 ? '#c98a00' : GREEN, fontWeight: 900, fontSize: 52, opacity: st === undefined ? 0 : ease(f, st, 10) }}>{v}</span>
          </div>
        </Fade>
      ))}
    </>
  );
};

// ---------- question cards ----------
const QCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number; start?: number }> = ({ scene, x = 100, y = 150, w = 1720, size = 54, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: number) => (scene ? at(scene, i, p) : 99999);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div style={{ color: C.muted }}>
        <Tex tex={SN} size={size + 4} /> = the sum of the digits of <Tex tex="n" size={size + 4} />
      </div>
      <div>
        For how many positive whole numbers <Mark on={t(2, 0.2)}><Tex tex="n < 1000" size={size + 4} /></Mark> is
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <Mark on={t(3, 0.1)}><Tex tex="S(11n) = 2 \cdot S(n)\,?" size={size + 4} /></Mark>
      </div>
    </div>
  );
};

const VALS = ['285', '330', '384', '385', '550'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

const VCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = 160, y = 300, w = 1600, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: size, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <div>For how many positive <Tex tex="n < 1000" size={size + 4} /> is</div>
      <div style={{ whiteSpace: 'nowrap' }}><Mark on={scene ? at(scene, 1, 0.5) : 0}><Tex tex="S(101n) = 2 \cdot S(n)\,?" size={size + 4} /></Mark></div>
    </div>
  );
};

const makePause = (kind: 'q' | 'v'): SceneComponent => ({ scene }) => (
  <>
    {kind === 'q' ? (
      <>
        <QCard x={100} y={130} w={1230} size={48} />
        <ChoiceRow x={100} y={520} start={() => -20} size={48} />
      </>
    ) : (
      <VCard x={100} y={220} w={1230} size={48} />
    )}
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const strike = ease(f, L(0, 0.52), 14);
  return (
    <>
      <Eq x={160} y={150} w={1600} tex="S(11n) = 2 \cdot S(n)" size={120} start={-20} />
      <Fade start={-20} style={{ left: 160, top: 320, width: 1600, textAlign: 'center', fontSize: 70, fontWeight: 900, color: C.muted }}>
        <Tex tex="n < 1000" size={74} />, how many <Tex tex="n" size={74} />?
      </Fade>
      <Fade start={L(0, 0.2)} style={{ left: 700, top: 500 }}>
        <div style={{ position: 'relative', width: 520, height: 240, background: C.card, border: `8px solid ${RED}`, borderRadius: 36, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: RED, boxShadow: '0 10px 30px rgba(239,67,67,0.2)' }}>
          330?
          <div style={{ position: 'absolute', left: 20, top: 112, width: 480 * strike, height: 16, borderRadius: 8, background: RED, transform: 'rotate(-6deg)', transformOrigin: 'left center' }} />
        </div>
      </Fade>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <QCard scene={scene} x={100} y={140} w={1720} size={54} start={L(0, 0.4)} />
      <ChoiceRow x={140} y={520} start={(i) => L(3, 0.4 + 0.1 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const card = (x: number, kind: 'ok' | 'bad') => (
    <Fade start={-20} style={{ left: x, top: 150 }}>
      <div style={{ width: 800, height: 620, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `6px solid ${kind === 'ok' ? GREEN : RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
    </Fade>
  );
  return (
    <>
      {card(100, 'ok')}
      {card(1020, 'bad')}
      {/* left: 11 x 23 */}
      <Eq x={160} y={190} tex="11 \times 23 = 253" size={72} start={L(0, 0.3)} />
      <Eq x={160} y={340} tex="S(253) = 2 + 5 + 3 = 10" size={52} start={L(1, 0.15)} />
      <Eq x={160} y={440} tex="S(23) = 2 + 3 = 5" size={52} start={L(1, 0.45)} />
      <Eq x={160} y={540} tex="2 \times 5 = 10" size={60} start={L(1, 0.7)} color={GREEN} />
      <Mk x={640} y={530} ok start={L(1, 0.88)} size={72} />
      {/* right: 11 x 57 */}
      <Eq x={1080} y={190} tex="11 \times 57 = 627" size={72} start={L(2, 0.3)} />
      <Eq x={1080} y={340} tex="S(627) = 15" size={60} start={L(2, 0.75)} />
      <Eq x={1080} y={440} tex="S(57) = 12" size={52} start={L(3, 0.15)} />
      <Eq x={1080} y={540} tex="2 \times 12 = 24" size={60} start={L(3, 0.45)} />
      <Eq x={1080} y={640} tex="15 \ne 24" size={64} start={L(3, 0.75)} color={RED} />
      <Mk x={1560} y={640} ok={false} start={L(3, 0.85)} size={72} />
    </>
  );
};

// ---------- solution 1: carries ----------
const OX1 = 640;
const OY1 = 190;
const S1 = 0.85;
const G1 = geo(OY1, S1);
const cxm = (k: number) => colX(OX1, S1, k) + (TW * S1) / 2; // column centre x

const Carries: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o1 = L(1, 0);
  const o2 = L(2, 0);
  const o3 = L(3, 0);
  const o4 = L(4, 0);
  const o5 = L(5, 0);
  const o6 = L(6, 0);
  const o7 = L(7, 0);
  const rx = 1090;
  const dash = (t: number): Cell => ({ t: '', start: t });
  // 230 + 23
  const A_top: Cell[] = [{ t: '0', grey: true, start: o1 + 4 }, { t: '3', start: o1 + 4 }, { t: '2', start: o1 + 4 }];
  const A_bot: Cell[] = [{ t: '3', start: o1 + 10 }, { t: '2', start: o1 + 10 }];
  // 570 + 57
  const B_top: Cell[] = [{ t: '0', grey: true, start: o4 + 4 }, { t: '7', start: o4 + 4 }, { t: '5', start: o4 + 4 }];
  const B_bot: Cell[] = [{ t: '7', start: o4 + 10 }, { t: '5', start: o4 + 10 }];
  return (
    <>
      {/* L0: 11n = 10n + n, then the empty skeleton */}
      <Eq x={1060} y={200} tex="11n = 10n + n" size={88} start={L(0, 0.05)} out={o4} />
      <ColAdd ox={OX1} oy={OY1} s={S1} ncol={3} start={L(0, 0.45)} out={o1}
        top={[dash(L(0, 0.45)), dash(L(0, 0.45)), dash(L(0, 0.45))].map((c) => ({ ...c, grey: true }))}
        bot={[dash(L(0, 0.55)), dash(L(0, 0.55))].map((c) => ({ ...c, grey: true }))}
        res={[dash(L(0, 0.65)), dash(L(0, 0.65)), dash(L(0, 0.65))].map((c) => ({ ...c, grey: true }))}
        labels={[<Tex key="a" tex="10n" size={64} />, <Tex key="b" tex="n" size={64} />]} />
      {/* L1: 230 and 23 */}
      <ColAdd ox={OX1} oy={OY1} s={S1} ncol={3} start={o1} out={o4} top={A_top} bot={A_bot}
        labels={[<Tex key="a" tex="10n" size={64} />, <Tex key="b" tex="n" size={64} />]}
        res={[null, null, null]} />
      <Eq x={rx} y={380} tex="S(10n) = S(n)" size={80} start={L(1, 0.3)} out={o2} />
      <Eq x={rx} y={520} tex="S(230) = 5 = S(23)" size={60} start={L(1, 0.6)} out={o2} color={C.muted} />
      {/* L2: the rule */}
      <Eq x={rx} y={380} tex="\text{no carries} \Rightarrow" size={64} start={L(2, 0.05)} out={o3} />
      <Eq x={rx} y={480} tex="S(11n) = S(10n) + S(n)" size={64} start={L(2, 0.35)} out={o3} />
      <Eq x={rx} y={580} tex="= 2 \cdot S(n)" size={72} start={L(2, 0.7)} out={o3} />
      {/* L3: 230 + 23, nothing carries */}
      <ColAdd ox={OX1} oy={OY1} s={S1} ncol={3} start={o3} out={o4} heads
        res={[{ t: '3', start: L(3, 0.2) }, { t: '5', start: L(3, 0.45) }, { t: '2', start: L(3, 0.68) }]}
        raw={[{ k: 0, t: '3', start: L(3, 0.1), out: o4 }, { k: 1, t: '5', start: L(3, 0.35), out: o4 }, { k: 2, t: '2', start: L(3, 0.6), out: o4 }]}
        checks={[{ k: 0, start: L(3, 0.25) }, { k: 1, start: L(3, 0.5) }, { k: 2, start: L(3, 0.73) }]} />
      <Note x={rx} y={420} start={L(3, 0.8)} out={o4} size={68} color={GREEN}>no carry!</Note>
      {/* L4: 570 + 57, the tens column carries */}
      <ColAdd ox={OX1} oy={OY1} s={S1} ncol={3} start={o4} out={o7} heads top={B_top} bot={B_bot}
        labels={[<Tex key="a" tex="10n" size={64} />, <Tex key="b" tex="n" size={64} />]}
        res={[
          { t: '7', start: L(4, 0.28) },
          { t: '2', start: L(4, 0.75), ring: RED, col: RED },
          { t: '6', start: L(4, 0.92), glow: undefined },
        ]}
        raw={[
          { k: 0, t: '7', start: L(4, 0.18) },
          { k: 1, t: '12', start: L(4, 0.42), color: RED, size: 54 },
          { k: 2, t: '5', start: L(4, 0.68) },
        ]}
        checks={[{ k: 0, start: L(4, 0.33) }]} />
      <Carry x1={cxm(1)} y1={G1.rawY + 18} x2={cxm(2)} y2={150} start={L(4, 0.55)} dur={24} h={46} out={o7} />
      <Eq x={rx} y={380} tex="5 + 7 = 12 \text{ in the tens}" size={60} start={L(4, 0.45)} out={o5} color={RED} />
      {/* L5: 10 in the tens -> 1 in the hundreds */}
      <Chip x={rx + 130} y={310} start={L(5, 0.1)} out={o6} size={52}>10 in the tens column</Chip>
      <Fade start={L(5, 0.3)} out={o6} style={{ left: rx + 330, top: 400, fontSize: 90, fontWeight: 900, color: C.muted }}>↓</Fade>
      <Chip x={rx + 90} y={520} start={L(5, 0.4)} out={o6} size={52}>1 in the hundreds column</Chip>
      <Minus9 x={rx + 360} y={640} start={L(5, 0.65)} out={o6} size={72} />
      {/* L6: 7 + 12 + 5 = 24, 24 - 9 = 15 */}
      <Eq x={rx} y={280} tex="7 + 12 + 5 = 24" size={76} start={L(6, 0.1)} out={o7} />
      <Eq x={rx} y={440} tex="24 - 9 = 15" size={90} start={L(6, 0.55)} out={o7} />
      <Eq x={rx} y={600} tex="15 = S(627)" size={72} start={L(6, 0.8)} out={o7} color={GREEN} />
      {/* L7: the rule card */}
      <Fade start={L(7, 0.1)} style={{ left: 260, top: 250, width: 1400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, border: `8px solid ${CA}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 90, fontWeight: 900 }}>each carry: <span style={{ color: RED }}>digit sum − 9</span></div>
          <div style={{ fontSize: 84, fontWeight: 900, marginTop: 30 }}>we need <span style={{ color: RED, textDecoration: 'underline' }}>NO</span> carries</div>
        </div>
      </Fade>
    </>
  );
};

// ---------- solution 1: rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o2 = L(2, 0.0);
  const OX = 760;
  const OY = 200;
  const S = 0.85;
  const lt = (ch: string, col: string) => <span style={{ color: col }}>{ch}</span>;
  const sum = (p: string, pc: string, q: string, qc: string) => (
    <span style={{ fontSize: 48 }}>{lt(p, pc)}+{lt(q, qc)}</span>
  );
  const tcell = (ch: string, col: string, st: number): Cell => ({ t: ch, col, start: st });
  return (
    <>
      <ColAdd ox={OX} oy={OY} s={S} ncol={4} start={L(0, 0.05)} out={o2} heads
        labels={[<span key="a" style={{ fontSize: 56 }}>abc0</span>, <span key="b" style={{ fontSize: 56 }}>0abc</span>]}
        top={[{ t: '0', grey: true, start: L(0, 0.1) }, tcell('c', CC, L(0, 0.1)), tcell('b', CB, L(0, 0.1)), tcell('a', CA, L(0, 0.1))]}
        bot={[tcell('c', CC, L(0, 0.2)), tcell('b', CB, L(0, 0.2)), tcell('a', CA, L(0, 0.2)), { t: '0', grey: true, start: L(0, 0.2) }]}
        res={[
          { t: 'c', col: CC, start: L(0, 0.4) },
          { t: sum('b', CB, 'c', CC), start: L(0, 0.55), glow: [L(0, 0.6), L(0, 1)], fs: 48 },
          { t: sum('a', CA, 'b', CB), start: L(0, 0.72), glow: [L(0, 0.77), L(0, 1)], fs: 48 },
          { t: 'a', col: CA, start: L(0, 0.88) },
        ]} />
      <Chip x={1380} y={250} start={L(1, 0.25)} out={o2} size={64}><Tex tex={`${aT} + ${bT} \\le 9`} size={64} /></Chip>
      <Chip x={1380} y={400} start={L(1, 0.6)} out={o2} size={64}><Tex tex={`${bT} + ${cT} \\le 9`} size={64} /></Chip>
      <Note x={1260} y={560} start={L(1, 0.85)} out={o2} size={50} color={C.muted}>no carries</Note>
      {/* L2: the card, then pinned top right */}
      <RuleCard appear={L(2, 0.05)} move={[L(2, 0.62), 28]} />
      <Note x={500} y={640} w={920} center start={L(2, 0.25)} out={L(2, 0.62)} size={60} color={C.ink}>neighbouring digits add to 9 or less</Note>
    </>
  );
};

// ---------- solution 1: small cases ----------
const Small: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o2 = L(2, 0);
  const o3 = L(3, 0);
  const o4 = L(4, 0);
  return (
    <>
      <RuleCard />
      <Tally show={L(0, 0.2)} r1={L(1, 0.75)} r2={L(4, 0.75)} />
      {/* L1: one digit */}
      <Eq x={330} y={220} tex="11 \times 7 = 77" size={110} start={L(1, 0.2)} out={o2} />
      {range(9).map((i) => (
        <T key={i} x={330 + i * pitch(0.55)} y={470} s={0.55} start={L(1, 0.55 + 0.03 * i)} out={o2}>{i + 1}</T>
      ))}
      <Note x={330} y={650} start={L(1, 0.8)} out={o2} size={52} color={GREEN}>9 numbers work</Note>
      {/* L2: ab */}
      <Eq x={330} y={170} tex={`${aT}${bT}:\\quad ${aT} + ${bT} \\le 9, \\quad ${aT} \\ne 0`} size={72} start={L(2, 0.25)} out={o4} />
      {/* L3: bars */}
      {range(9).map((i) => {
        const a = i + 1;
        const n = 10 - a;
        const st = i === 0 ? L(3, 0.2) : i === 1 ? L(3, 0.52) : L(3, 0.66 + 0.035 * i);
        return (
          <Fade key={i} start={st} out={o4} style={{ left: 330, top: 290 + i * 60 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 52 }}>
              <div style={{ width: 150 }}><Tex tex={`${aT} = ${a}`} size={48} /></div>
              <div style={{ display: 'flex', gap: 6 }}>
                {range(n).map((j) => (
                  <div key={j} style={{ width: 62, height: 46, borderRadius: 10, background: `${CB}33`, border: `4px solid ${CB}` }} />
                ))}
              </div>
              <div style={{ fontSize: 48, fontWeight: 900, marginLeft: 8 }}>{n}</div>
            </div>
          </Fade>
        );
      })}
      {/* L4: the sum */}
      <Eq x={330} y={330} tex="9 + 8 + 7 + \dots + 1 = 45" size={66} start={L(4, 0.25)} />
      <Note x={330} y={500} start={L(4, 0.55)} size={56} color={GREEN}>45 two-digit numbers work</Note>
    </>
  );
};

// ---------- solution 1: three digits ----------
const ROWS = range(10).map((b) => {
  const na = 9 - b;
  const nc = 10 - b;
  return { b, a: na === 0 ? 'none' : na === 1 ? '1' : `1–${na}`, na, c: nc === 1 ? '0' : `0–${nc - 1}`, nc, p: na * nc };
});

const Three: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const f = useCurrentFrame();
  const ans = L(5, 0.72);
  const rowStart = (b: number) => (b === 0 ? L(1, 0.35) : b === 1 ? L(2, 0.35) : L(3, 0.42 + 0.075 * (b - 2)));
  const sumAm = ease(f, L(4, 0.5), 10);
  return (
    <>
      <RuleCard glowB={[L(0, 0.2), L(0, 0.8)]} />
      <Tally show={-20} r1={-20} r2={-20} r3={L(4, 0.5)} amber={L(4, 0.5)} />
      {/* table */}
      <Fade start={L(0, 0.4)} out={L(5, 0.02)} style={{ left: 300, top: 130, display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted, height: 58, alignItems: 'center' }}>
        <div style={{ width: 190 }}><Tex tex={bT} size={52} /></div>
        <div style={{ width: 260 }}>first <Tex tex={aT} size={52} /></div>
        <div style={{ width: 270 }}>last <Tex tex={cT} size={52} /></div>
        <div style={{ width: 360 }}>count</div>
      </Fade>
      {ROWS.map((r) => (
        <Fade key={r.b} start={rowStart(r.b)} out={L(5, 0.02)} style={{ left: 300, top: 192 + r.b * 62 }}>
          <div style={{ display: 'flex', alignItems: 'center', height: 58, width: 1080, boxSizing: 'border-box', background: C.card, borderRadius: 14, fontSize: 48, fontWeight: 800, boxShadow: '0 3px 10px rgba(30,40,80,0.07)', outline: sumAm > 0 ? `${4 * sumAm}px solid ${GOLD}` : undefined }}>
            <div style={{ width: 190, paddingLeft: 24, color: CB, fontWeight: 900 }}>b = {r.b}</div>
            <div style={{ width: 260 }}><span style={{ color: CA }}>a</span>: {r.a} ({r.na})</div>
            <div style={{ width: 270 }}><span style={{ color: CC }}>c</span>: {r.c} ({r.nc})</div>
            <div style={{ width: 360, fontWeight: 900 }}>{r.na} × {r.nc} = {r.p}</div>
          </div>
        </Fade>
      ))}
      {/* answer */}
      <Eq x={300} y={230} tex="9 + 45 + 330" size={110} start={L(5, 0.12)} />
      <Answer x={560} y={560} value="384" start={ans} chime={CHIME} />
      <Confetti x={560} y={560} start={ans} seed={384} />
      <Chip x={960} y={525} w={300} start={ans} kind="ok" size={60}>Choice C</Chip>
    </>
  );
};

// ---------- solution 2: zeros in front ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o1 = L(1, 0);
  const o2 = L(2, 0);
  const o3 = L(3, 0);
  const o4 = L(4, 0);
  const o5 = L(5, 0);
  const o6 = L(6, 0);
  const o8 = L(8, 0);
  const o9 = L(9, 0);
  const S = 0.7;
  const OX = 880;
  const sqSizes = range(10).map((b) => 10 - b);
  const D = 14;
  const sqX = (b: number) => 330 + sqSizes.slice(0, b).reduce((acc, n) => acc + n * D + 26, 0);
  const sqStart = (b: number) => (b === 0 ? L(6, 0.3) : b === 1 ? L(6, 0.45) : L(6, 0.52 + 0.04 * b));
  const tile = (ch: string, x: number, y: number, st: number, out: number | undefined, grey = false, s = 0.7) => (
    <T key={`${x}-${y}`} x={x} y={y} s={s} start={st} out={out} grey={grey}>{ch}</T>
  );
  return (
    <>
      <Note x={330} y={160} start={L(0, 0.3)} out={o1} size={64} color={C.ink}>every n: three digits, zeros in front</Note>
      {/* L1: 7 -> 007, 45 -> 045 */}
      {tile('7', 330, 300, L(1, 0.05), o2)}
      <Fade start={L(1, 0.15)} out={o2} style={{ left: 450, top: 300, lineHeight: '98px', fontSize: 80, fontWeight: 900, color: C.muted }}>→</Fade>
      {tile('0', 640, 300, L(1, 0.25), o2, true)}
      {tile('0', 640 + pitch(0.7), 300, L(1, 0.3), o2, true)}
      {tile('7', 640 + 2 * pitch(0.7), 300, L(1, 0.35), o2)}
      {tile('4', 330, 470, L(1, 0.55), o2)}
      {tile('5', 330 + pitch(0.7), 470, L(1, 0.55), o2)}
      <Fade start={L(1, 0.6)} out={o2} style={{ left: 330 + 2 * pitch(0.7) + 24, top: 470, lineHeight: '98px', fontSize: 80, fontWeight: 900, color: C.muted }}>→</Fade>
      {tile('0', 640, 470, L(1, 0.7), o2, true)}
      {tile('4', 640 + pitch(0.7), 470, L(1, 0.75), o2)}
      {tile('5', 640 + 2 * pitch(0.7), 470, L(1, 0.8), o2)}
      {/* L2: 0450 + 0045 = 0495 */}
      <ColAdd ox={OX} oy={190} s={S} ncol={4} start={L(2, 0.05)} out={o3} heads
        top={[{ t: '0', grey: true, start: L(2, 0.05) }, { t: '5', start: L(2, 0.05) }, { t: '4', start: L(2, 0.05) }, { t: '0', grey: true, start: L(2, 0.05) }]}
        bot={[{ t: '5', start: L(2, 0.12) }, { t: '4', start: L(2, 0.12) }, { t: '0', grey: true, start: L(2, 0.12) }, { t: '0', grey: true, start: L(2, 0.12) }]}
        res={[{ t: '5', start: L(2, 0.3) }, { t: '9', start: L(2, 0.42) }, { t: '4', start: L(2, 0.54) }, { t: '0', grey: true, start: L(2, 0.66) }]}
        checks={[{ k: 0, start: L(2, 0.36) }, { k: 1, start: L(2, 0.48) }, { k: 2, start: L(2, 0.6) }, { k: 3, start: L(2, 0.72) }]} />
      <Note x={1010} y={300} start={L(2, 0.7)} out={o3} size={52} color={GREEN}>same columns, same carries</Note>
      {/* L3: a b c, each 0-9 */}
      {[['a', CA, 0], ['b', CB, 1], ['c', CC, 2]].map(([ch, col, i]) => (
        <T key={ch as string} x={600 + (i as number) * 220} y={230} s={1} start={L(3, 0.1 + 0.1 * (i as number))} out={o4} col={col as string} glow={i === 1 ? [L(3, 0.7), L(3, 1)] : undefined}>{ch}</T>
      ))}
      {[0, 1, 2].map((i) => (
        <Note key={i} x={600 + i * 220 - 20} y={400} w={160} center start={L(3, 0.3 + 0.1 * i)} out={o4} size={52} color={C.muted}>0 – 9</Note>
      ))}
      {/* L4/L5: choices */}
      {[['a', CA, 0], ['b', CB, 1], ['c', CC, 2]].map(([ch, col, i]) => (
        <T key={ch as string} x={150 + (i as number) * 130} y={160} s={0.6} start={o4} out={o6} col={col as string} glow={i === 1 ? [L(4, 0.1), L(4, 0.5)] : undefined}>{ch}</T>
      ))}
      <Eq x={640} y={170} tex={`${aT} + ${bT} \\le 9`} size={72} start={L(4, 0.1)} out={o6} />
      <Eq x={640} y={290} tex={`${aT} = 0, 1, \\dots, 9 - ${bT}`} size={72} start={L(4, 0.4)} out={o6} />
      <Eq x={640} y={410} tex={`10 - ${bT} \\text{ choices for } ${aT}`} size={72} start={L(4, 0.7)} out={o6} />
      <Eq x={640} y={530} tex={`${cT}: \\; 10 - ${bT} \\text{ choices}`} size={72} start={L(5, 0.15)} out={o6} />
      <Eq x={640} y={650} tex={`(10 - ${bT})^2`} size={92} start={L(5, 0.6)} out={o6} />
      {/* L6: squares of dots */}
      <Eq x={330} y={150} tex={`(10 - ${bT})^2`} size={64} start={o6} out={o8} />
      {range(10).map((b) => {
        const n = sqSizes[b];
        return (
          <Fade key={b} start={sqStart(b)} out={o8} style={{ left: sqX(b), top: 270 }}>
            <svg width={n * D} height={140} style={{ display: 'block', overflow: 'visible' }}>
              {range(n * n).map((i) => (
                <circle key={i} cx={(i % n) * D + D / 2} cy={Math.floor(i / n) * D + D / 2} r={D * 0.36} fill={CB} />
              ))}
            </svg>
            <div style={{ position: 'absolute', left: -8, top: 150, width: n * D + 16, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>{n * n}</div>
          </Fade>
        );
      })}
      <Note x={330} y={460} start={L(6, 0.3)} out={o8} size={48} color={CB}>b = 0, 1, 2, …, 9</Note>
      {/* L7 */}
      <Eq x={330} y={560} tex="1 + 4 + 9 + \dots + 100 = 385" size={84} start={L(7, 0.3)} out={o8} />
      {/* L8 */}
      <Fade start={L(8, 0.05)} out={o9} style={{ left: 330, top: 190 }}>
        <div style={{ display: 'flex', gap: 16 }}>
          {['0', '0', '0'].map((c, i) => (
            <div key={i} style={{ width: 90, height: 104, boxSizing: 'border-box', borderRadius: 18, background: '#fdeaea', border: `5px solid ${RED}`, color: RED, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>
          ))}
        </div>
      </Fade>
      <Eq x={720} y={205} tex="n = 0 \text{ is not positive}" size={64} start={L(8, 0.2)} out={o9} color={RED} />
      <Mk x={1450} y={200} ok={false} start={L(8, 0.35)} size={72} out={o9} />
      <Eq x={330} y={400} tex="385 - 1 = 384" size={110} start={L(8, 0.55)} out={o9} color={GREEN} />
      {/* L9: the tip */}
      <Fade start={L(9, 0.15)} style={{ left: 260, top: 300, width: 1400, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, border: `8px solid ${CB}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 80, fontWeight: 900 }}>zeros in front</div>
          <div style={{ fontSize: 80, fontWeight: 900, color: CB, marginTop: 10 }}>⇒ every digit runs free</div>
        </div>
      </Fade>
    </>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ x: number; y: number; start: number; title: string; kind?: 'bad' | 'ok'; children?: React.ReactNode }> = ({ x, y, start, title, children }) => (
  <>
    <Fade start={start} style={{ left: x, top: y }}>
      <div style={{ width: 800, height: 350, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }} />
    </Fade>
    <Chip x={x + 24} y={y + 18} start={start} kind="bad" size={48}>{title}</Chip>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const X1 = 100;
  const X2 = 1020;
  const Y1 = 125;
  const Y2 = 490;
  return (
    <>
      <TCard x={X1} y={Y1} start={L(0, 0.35)} title="B  330" />
      <Eq x={X1 + 30} y={Y1 + 105} tex="330 = \text{3-digit numbers only}" size={50} start={L(0, 0.6)} />
      <Eq x={X1 + 30} y={Y1 + 185} tex="9 + 45 = 54 \text{ below } 100" size={48} start={L(1, 0.2)} color={RED} />
      <Eq x={X1 + 30} y={Y1 + 255} tex="330 + 54 = 384" size={56} start={L(1, 0.65)} color={GREEN} />
      <TCard x={X2} y={Y1} start={L(2, 0.2)} title="D  385" />
      <Eq x={X2 + 30} y={Y1 + 115} tex="385 = \text{kept } 000" size={56} start={L(2, 0.5)} />
      <Eq x={X2 + 30} y={Y1 + 215} tex="000: \; n = 0 \text{ (not positive)}" size={48} start={L(2, 0.75)} color={RED} />
      <TCard x={X1} y={Y2} start={L(3, 0.2)} title="A  285" />
      <Eq x={X1 + 30} y={Y2 + 105} tex={`285 = 81 + 64 + \\dots + 0`} size={52} start={L(3, 0.5)} />
      <Eq x={X1 + 30} y={Y2 + 175} tex={`${aT}, ${cT} \\text{ both } \\ge 1 \\;\\Rightarrow\\; (9 - ${bT})^2`} size={48} start={L(3, 0.75)} color={RED} />
      <Eq x={X1 + 30} y={Y2 + 265} tex="120 \to 1320: \; S = 6 = 2 \times 3" size={48} start={L(4, 0.55)} color={GREEN} />
      <Mk x={X1 + 742} y={Y2 + 266} ok start={L(4, 0.8)} size={44} />
      <TCard x={X2} y={Y2} start={L(5, 0.2)} title="E  550" />
      <Eq x={X2 + 30} y={Y2 + 98} tex={`550 = 10 \\times 55: \\; \\text{only } ${bT} + ${cT}`} size={48} start={L(5, 0.6)} />
      <Eq x={X2 + 30} y={Y2 + 160} tex="11 \times 910 = 10010" size={48} start={L(6, 0.15)} />
      <Eq x={X2 + 30} y={Y2 + 222} tex="S = 2 \ne 2 \times 10 = 20" size={48} start={L(6, 0.4)} color={RED} />
      <Eq x={X2 + 30} y={Y2 + 284} tex="\text{hundreds: } 9 + 1 = 10" size={48} start={L(6, 0.65)} color={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  return (
    <>
      <Eq x={160} y={150} w={1600} tex="\times\, 11 \;\to\; \times\, 101" size={96} start={L(0, 0.25)} />
      <VCard scene={scene} x={160} y={380} w={1600} size={64} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o1 = L(1, 0);
  const o3 = L(3, 0);
  const o4 = L(4, 0);
  const OX = 940;
  const S = 0.85;
  const lt = (ch: string, col: string) => <span style={{ color: col }}>{ch}</span>;
  const plus = (<span style={{ fontSize: 48 }}>{lt('a', CA)}+{lt('c', CC)}</span>);
  const ans = L(4, 0.92);
  const tc = (ch: string, col: string, st: number): Cell => ({ t: ch, col, start: st });
  return (
    <>
      <Eq x={160} y={150} w={1600} tex="101n = 100n + n" size={92} start={L(0, 0.15)} out={o1} />
      <Note x={160} y={330} w={1600} center start={L(0, 0.6)} out={o1} size={56} color={C.muted}>this time the shift is two places</Note>
      <ColAdd ox={OX} oy={180} s={S} ncol={5} start={L(1, 0.05)} out={o3} heads
        labels={[<span key="a" style={{ fontSize: 50 }}>abc00</span>, <span key="b" style={{ fontSize: 50 }}>abc</span>]}
        top={[{ t: '0', grey: true, start: L(1, 0.1) }, { t: '0', grey: true, start: L(1, 0.1) }, tc('c', CC, L(1, 0.1)), tc('b', CB, L(1, 0.1)), tc('a', CA, L(1, 0.1))]}
        bot={[tc('c', CC, L(1, 0.2)), tc('b', CB, L(1, 0.2)), tc('a', CA, L(1, 0.2))]}
        res={[
          { t: 'c', col: CC, start: L(1, 0.38) },
          { t: 'b', col: CB, start: L(1, 0.5) },
          { t: plus, start: L(1, 0.62), glow: [L(1, 0.66), L(2, 0.8)], fs: 48 },
          { t: 'b', col: CB, start: L(1, 0.78) },
          { t: 'a', col: CA, start: L(1, 0.88) },
        ]} />
      <Chip x={1330} y={220} start={L(2, 0.3)} out={o3} size={60}><Tex tex={`${aT} + ${cT} \\le 9`} size={60} /></Chip>
      <Chip x={1330} y={360} start={L(2, 0.7)} out={o3} size={60}><Tex tex={`${bT}: \\text{ any of } 10`} size={60} /></Chip>
      {/* L3 */}
      <Eq x={300} y={190} tex={`${aT} = 0: \\; 10 \\text{ choices for } ${cT}`} size={64} start={L(3, 0.1)} out={o4} />
      <Eq x={300} y={290} tex={`${aT} = 1: \\; 9`} size={64} start={L(3, 0.35)} out={o4} />
      <Eq x={300} y={390} tex={`\\dots \\quad ${aT} = 9: \\; 1`} size={64} start={L(3, 0.55)} out={o4} />
      <Eq x={300} y={520} tex="10 + 9 + \dots + 1 = 55 \text{ pairs}" size={84} start={L(3, 0.7)} out={o4} />
      {/* L4 */}
      <Eq x={300} y={190} tex="55 \times 10 = 550" size={96} start={L(4, 0.15)} />
      <Eq x={300} y={350} tex="550 - 1 = " size={96} start={L(4, 0.5)} />
      <Note x={1290} y={380} start={L(4, 0.5)} size={48} color={C.muted}>(minus 000)</Note>
      <Answer x={1110} y={440} value="549" start={ans} chime={CHIME} />
      <Confetti x={1110} y={440} start={ans} seed={549} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, p = 0) => at(scene, i, p);
  const o1 = L(1, 0);
  return (
    <>
      <Fade start={L(0, 0.1)} out={o1} style={{ left: 160, top: 260, width: 1600, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, border: `8px solid ${CA}`, borderRadius: 36, padding: '40px 70px', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }}>
          <div style={{ fontSize: 96, fontWeight: 900 }}>each carry:</div>
          <div style={{ fontSize: 110, fontWeight: 900, color: RED, marginTop: 10 }}>digit sum − 9</div>
        </div>
      </Fade>
      <Fade start={L(1, 0.1)} style={{ left: 160, top: 300, width: 1600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40 }}>
        <div style={{ background: C.card, borderRadius: 24, padding: '14px 40px', fontSize: 64, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>digit sums add up exactly</div>
        <div style={{ fontSize: 100, fontWeight: 900, color: C.muted }}>⇒</div>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 24, padding: '14px 40px', fontSize: 64, fontWeight: 900 }}>no carries</div>
      </Fade>
      <Fade start={L(1, 0.7)} style={{ left: 160, top: 520, width: 1600, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: C.card, borderRadius: 24, padding: '14px 50px', fontSize: 72, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>⇒ count the digits that fit</div>
      </Fade>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q'),
  'sol1-carry': Carries,
  'sol1-rule': Rule,
  'sol1-small': Small,
  'sol1-three': Three,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('v'),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the 230 + 23 column addition with the middle 5 glowing, plus the question. No answer.
export const Thumb: React.FC = () => {
  const tile = (d: string, x: number, y: number, o: { grey?: boolean; glow?: boolean } = {}) => (
    <div key={`${x}-${y}`} style={{ position: 'absolute', left: x, top: y, width: 128, height: 152, boxSizing: 'border-box', borderRadius: 24, background: o.glow ? 'rgba(33,196,93,0.18)' : o.grey ? '#eef0f5' : C.card, border: `7px solid ${o.glow ? GREEN : GREY}`, color: o.grey ? '#aab0be' : C.ink, fontSize: 104, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: o.glow ? `0 0 44px 14px ${GREEN}88` : '0 6px 18px rgba(30,40,80,0.10)' }}>{d}</div>
  );
  const X = [60, 214, 368];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="t" style={{ color: RED }}>330?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 650 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 640, textAlign: 'center' }}>
          <Tex tex="S(11n) = 2 \cdot S(n)\,?" size={60} />
        </div>
        {tile('2', X[0], 90)}
        {tile('3', X[1], 90)}
        {tile('0', X[2], 90, { grey: true })}
        {tile('2', X[1], 260)}
        {tile('3', X[2], 260)}
        <div style={{ position: 'absolute', left: -10, top: 268, fontSize: 110, fontWeight: 900, color: C.muted }}>+</div>
        <div style={{ position: 'absolute', left: 30, top: 432, width: 500, height: 10, borderRadius: 5, background: C.ink, opacity: 0.55 }} />
        {tile('2', X[0], 460)}
        {tile('5', X[1], 460, { glow: true })}
        {tile('3', X[2], 460)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
