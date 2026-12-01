import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-01-roots-squared-minus-three';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // minus brackets
const VIO = '#7b61ff'; // plus brackets
const ORG = '#f59e0b'; // root-three terms
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const PNK = '#d6336c';
const GREYB = '#cfd5e3';

const gr = (s: string) => `\\textcolor{${GRN}}{${s}}`;
const vi = (s: string) => `\\textcolor{${VIO}}{${s}}`;
const or = (s: string) => `\\textcolor{${ORG}}{${s}}`;
const rd = (s: string) => `\\textcolor{${RED}}{${s}}`;
const gy = (s: string) => `\\textcolor{#b4bac8}{${s}}`;
const S3 = or('\\sqrt3');
const minusB = (i: number) => gr(`(r_${i} - ${S3})`);
const plusB = (i: number) => vi(`(r_${i} + ${S3})`);

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

// ---------- primitives ----------
/** Fading, centred item at (x, y), visible from frame s to e. */
const Fd: React.FC<{ x: number; y: number; s?: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s = -99, e = 1e9, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  const rise = (1 - ease(f, s, 10)) * 16;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, calc(-50% + ${rise}px))`, opacity: p, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

const G: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return <AbsoluteFill style={{ opacity: p }}>{children}</AbsoluteFill>;
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 64, color }) => <Tex tex={tex} size={size} color={color} />;

const Txt: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 52, color = C.ink, weight = 800, children }) => (
  <div style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</div>
);

const Pill: React.FC<{ bg: string; color?: string; size?: number; children: React.ReactNode; outline?: boolean; style?: React.CSSProperties }> = ({ bg, color = '#fff', size = 50, children, outline, style }) => (
  <div style={{ background: outline ? 'transparent' : bg, color: outline ? bg : color, border: outline ? `5px solid ${bg}` : undefined, borderRadius: 999, padding: '8px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...style }}>{children}</div>
);

const Ck: React.FC<{ size?: number; color?: string }> = ({ size = 70, color = OK }) => (
  <svg width={size} height={size} viewBox="0 0 54 54">
    <circle cx={27} cy={27} r={27} fill={color} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Strike: React.FC<{ s: number; children: React.ReactNode; color?: string }> = ({ s, children, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <div style={{ position: 'absolute', left: -6, top: '56%', height: 9, width: `calc(${p * 100}% + 12px)`, background: color, borderRadius: 5, transform: 'translateY(-50%) rotate(-2deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; color: string; bg?: string; s?: number; e?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, bg, s = -99, e = 1e9, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${color}`, background: bg ?? 'transparent', borderRadius: 28, opacity: p }}>{children}</div>
  );
};

// ---------- number line with four hidden roots ----------
const X = (v: number) => 260 + (v + 3) * 175;
const ROOT_PX = [466, 740, 865, 1595];
type NLProps = {
  tx: number; ty: number; s: number; fs: number;
  dots?: number[]; // frame each root dot pops (default: all visible)
  hs?: number[]; // card heights above the line (inner px)
  wobble?: [number, number];
  sq?: number; msq?: number; // frames the ±√3 ticks appear
  flash?: number[];
  from?: number; e?: number;
};
const NumLine: React.FC<NLProps> = ({ tx, ty, s, fs, dots = [-99, -99, -99, -99], hs = [-110, -110, -195, -110], wobble, sq = 1e9, msq = 1e9, flash = [], from = -99, e = 1e9 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, e, 10));
  if (o < 0.003) return null;
  const lab = Math.min(fs, 1.25);
  const t2 = 36 + 56 * lab;
  const tickMark = (px: number, label: string, st: number) => {
    const p = ease(f, st, 12);
    if (p < 0.003) return null;
    return (
      <div style={{ opacity: p }}>
        <div style={{ position: 'absolute', left: px - 3, top: -34 * fs, width: 6, height: (34 * fs + t2 - 8) * p, background: ORG, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: px, top: t2 + 4, transform: 'translateX(-50%)', fontSize: 44 * fs, fontWeight: 900, color: ORG, whiteSpace: 'nowrap' }}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: tx, top: ty, width: 0, height: 0, transform: `scale(${s})`, transformOrigin: '0 0', opacity: o }}>
      <div style={{ position: 'absolute', left: 260, top: -3, width: 1400, height: 6, background: C.ink, borderRadius: 3 }} />
      {range(9).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: X(k - 3) - 2, top: -12, width: 4, height: 24, background: C.ink }} />
          <div style={{ position: 'absolute', left: X(k - 3), top: 16, transform: 'translateX(-50%)', fontSize: 42 * lab, fontWeight: 800, color: C.ink }}>{k - 3 < 0 ? `−${3 - k}` : k - 3}</div>
        </div>
      ))}
      {tickMark(1088, '√3', sq)}
      {tickMark(482, '−√3', msq)}
      {ROOT_PX.map((px, i) => {
        const st = dots[i];
        const dp = pop(f, st);
        if (dp < 0.003) return null;
        const cp = ease(f, st + 5, 10);
        const wob = wobble ? Math.sin((f - wobble[0]) / 2.6 + i * 1.7) * 7 * ease(f, wobble[0], 6) * (1 - ease(f, wobble[1], 8)) : 0;
        const fl = flash[i] !== undefined ? ease(f, flash[i], 14) * (1 - ease(f, flash[i] + 14, 14)) : 0;
        const R = 15 * fs;
        const h = hs[i] * fs;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px - 1.5, top: h + 30 * fs, width: 3, height: -h - 30 * fs - R, background: BLU, opacity: cp * 0.7 }} />
            <div style={{ position: 'absolute', left: px - R, top: -R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: BLU, border: '3px solid #fff', boxSizing: 'border-box', transform: `scale(${dp})` }} />
            {fl > 0.01 && <div style={{ position: 'absolute', left: px - R * 2.6, top: -R * 2.6, width: R * 5.2, height: R * 5.2, borderRadius: '50%', border: `${5 * fs}px solid ${BLU}`, opacity: fl, boxSizing: 'border-box' }} />}
            <div style={{ position: 'absolute', left: px, top: h, transform: `translate(-50%, -50%) rotate(${wob}deg)`, opacity: cp, background: C.card, border: `${4 * fs}px solid ${BLU}`, borderRadius: 16 * fs, padding: `${2 * fs}px ${14 * fs}px`, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <T tex={`r_${i + 1} = \\,?`} size={42 * fs} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
const NL_INTRO = { tx: 0, ty: 420, s: 1, fs: 1 };
const NL_Q = { tx: -119.6, ty: 430, s: 0.614, fs: 1.5 };
const NL_ASK = { tx: 92, ty: 290, s: 0.8, fs: 1.2 };
const NL_KEY = { tx: -56, ty: 296, s: 0.6, fs: 1.5, hs: [-100, -100, -165, -100] };
const DOT_X_ASK = ROOT_PX.map((p) => NL_ASK.tx + NL_ASK.s * p);

const Calc: React.FC<{ s?: number; x: number; y: number; k?: number }> = ({ s = -99, x, y, k = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const sl = ease(f, s + 14, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x - 80 * k, top: y - 90 * k, width: 160 * k, height: 180 * k, opacity: p }}>
      <svg width={160 * k} height={180 * k} viewBox="0 0 160 180">
        <rect x={20} y={10} width={120} height={160} rx={16} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <rect x={34} y={24} width={92} height={36} rx={6} fill="#dfe6f3" />
        {range(9).map((i) => <circle key={i} cx={46 + (i % 3) * 34} cy={84 + Math.floor(i / 3) * 28} r={8} fill={C.ink} />)}
        <circle cx={80} cy={90} r={74} fill="none" stroke={RED} strokeWidth={10} opacity={sl} />
        <line x1={28} y1={150} x2={28 + 104 * sl} y2={150 - 120 * sl} stroke={RED} strokeWidth={11} strokeLinecap="round" />
      </svg>
    </div>
  );
};

// ---------- choices ----------
const CHOICES = ['−49', '49', '147', '196', '343'];
const Chips: React.FC<{ x0: number; y: number; w?: number; gap?: number; starts: number[]; hl?: number[]; lit?: number; litAt?: number; size?: number }> = ({ x0, y, w = 170, gap = 14, starts, hl = [], lit, litAt = 0, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const p = ease(f, starts[i] ?? -99, 10);
        if (p < 0.003) return null;
        const l = lit === i ? ease(f, litAt, 12) : 0;
        const h = hl[i] !== undefined && f >= hl[i] && f < hl[i] + 40;
        return (
          <div key={c} style={{ position: 'absolute', left: x0 + i * (w + gap), top: y, width: w, height: 92, opacity: p, transform: `translateY(${(1 - p) * 16}px)`, boxSizing: 'border-box', background: l > 0.4 ? 'rgba(33,196,93,0.16)' : h ? 'rgba(60,131,246,0.14)' : C.card, borderRadius: 22, border: `${l > 0.4 ? 8 : 5}px solid ${l > 0.4 ? OK : h ? BLU : GREYB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ fontSize: 30, fontWeight: 800, color: C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 900, color: C.ink }}>{c}</span>
            {l > 0.01 && <div style={{ position: 'absolute', right: -18, top: -26, opacity: l, transform: `scale(${0.6 + 0.4 * l})` }}><Ck size={58} /></div>}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const EQ = 'x^4 - 3x^3 - 8x^2 + 2x + 1 = 0';
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={900} y={142}><T tex={EQ} size={72} /></Fd>
      <Calc x={1770} y={225} s={l(1, 0.15)} />
      <NumLine {...NL_INTRO} dots={[l(0, 0.15), l(0, 0.3), l(0, 0.45), l(0, 0.6)]} />
      <Fd x={960} y={800} s={l(0, 0.3)}><Strike s={l(0, 0.75)}><Txt size={100} color={RED}>196</Txt></Strike></Fd>
      <Fd x={960} y={610} s={l(1, 0.08)}><T tex={'(\\ ?\\ )(\\ ?\\ )(\\ ?\\ )(\\ ?\\ )'} size={110} /></Fd>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const act = (i: number) => f >= l(i, 0) && f < l(i + 1, 0);
  const part = (i: number): React.CSSProperties => ({ background: act(i) ? 'rgba(60,131,246,0.13)' : 'transparent', borderRadius: 16, padding: '4px 14px', margin: '4px 0' });
  return (
    <AbsoluteFill>
      <NumLine {...NL_Q} />
      <div style={{ position: 'absolute', left: 960, top: 140, width: 920, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', padding: '22px 28px', textAlign: 'center', fontSize: 40, fontWeight: 600, lineHeight: 1.35 }}>
        <div style={part(0)}>Let <T tex={'r_1,\\ r_2,\\ r_3,\\ r_4'} size={48} /> be the four real roots of</div>
        <div style={part(1)}><T tex={'x^4 - 3x^3 - 8x^2 + 2x + 1 = 0'} size={54} /></div>
        <div style={part(2)}>What is<br /><T tex={'(r_1^2 - 3)(r_2^2 - 3)(r_3^2 - 3)(r_4^2 - 3)'} size={48} /> ?</div>
      </div>
      <Chips x0={960} y={570} starts={[0.02, 0.03, 0.04, 0.05, 0.06].map((t) => l(0, t))} hl={[0.12, 0.28, 0.45, 0.62, 0.8].map((t) => l(3, t))} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const BX_ASK = [480, 780, 1080, 1380];
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const single = f < l(0, 0.3) ? 'r' : f < l(0, 0.5) ? 'r^2' : 'r^2 - 3';
  return (
    <AbsoluteFill>
      <NumLine {...NL_ASK} wobble={[l(1, 0.1), l(1, 0.9)]} />
      <Fd x={960} y={560} s={l(0, 0.04)} e={l(0, 0.7)}><T tex={single} size={130} /></Fd>
      {BX_ASK.map((x, i) => (
        <Fd key={i} x={x} y={560} s={l(0, 0.72 + i * 0.05)}><T tex={`(r_${i + 1}^2 - 3)`} size={72} /></Fd>
      ))}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {BX_ASK.map((x, i) => {
          const p = ease(f, l(0, 0.88) + i * 3, 12);
          const x1 = DOT_X_ASK[i], y1 = NL_ASK.ty + 24, x2 = x, y2 = 508;
          return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={BLU} strokeWidth={4} strokeDasharray="10 8" opacity={0.8} />;
        })}
      </svg>
      <Fd x={960} y={730} s={l(2, 0.25)}><Pill bg={C.primary} size={54}>product, no roots needed</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const BX_TRY = [250, 530, 810, 1090];
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <NumLine {...NL_ASK} />
    {BX_TRY.map((x, i) => (
      <Fd key={i} x={x} y={560}><T tex={`(r_${i + 1}^2 - 3)`} size={62} /></Fd>
    ))}
    <Fd x={680} y={700}><Txt size={48} color={C.muted}>product = ?</Txt></Fd>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.9)', transformOrigin: '1560px 600px' }}>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </div>
  </AbsoluteFill>
);

// ---------- sol1-split ----------
const BK_X = [380, 710, 1040, 1370];
const GY = 430;
const PY = 572;
const BH = 110;
const Brackets: React.FC<{ start: number[]; sg?: number; sp?: number; glabel?: [number, string]; plabel?: [number, string]; size?: number; e?: number }> = ({ start, sg, sp, glabel, plabel, size = 56, e = 1e9 }) => {
  const f = useCurrentFrame();
  const lab = (st: number, tex: string, col: string) => (
    <Fd x={1700} y={0} s={st} e={e} style={{ display: 'none' }}>
      <T tex={tex} size={size} color={col} />
    </Fd>
  );
  void lab;
  const gl = glabel ? ease(f, glabel[0], 12) : 0;
  const pl = plabel ? ease(f, plabel[0], 12) : 0;
  return (
    <G e={e}>
      <Box x={100} y={GY} w={1780} h={BH} color={GRN} bg="rgba(12,194,129,0.07)" s={sg ?? start[0] - 4} />
      <Box x={100} y={PY} w={1780} h={BH} color={VIO} bg="rgba(123,97,255,0.07)" s={sp ?? start[4] - 4} />
      <Fd x={290} y={GY} s={sg ?? start[0] - 4}><Pill bg={GRN} size={34} style={{ padding: '2px 22px' }}>minus brackets</Pill></Fd>
      <Fd x={290} y={PY} s={sp ?? start[4] - 4}><Pill bg={VIO} size={34} style={{ padding: '2px 22px' }}>plus brackets</Pill></Fd>
      {BK_X.map((x, i) => (
        <Fd key={`g${i}`} x={x} y={GY + BH / 2 + 8} s={start[i]}><T tex={minusB(i + 1)} size={size} /></Fd>
      ))}
      {BK_X.map((x, i) => (
        <Fd key={`p${i}`} x={x} y={PY + BH / 2 + 8} s={start[4 + i]}><T tex={plusB(i + 1)} size={size} /></Fd>
      ))}
      {glabel && <div style={{ position: 'absolute', left: 1700, top: GY + BH / 2 + 8, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * gl})`, opacity: gl, whiteSpace: 'nowrap' }}><T tex={glabel[1]} size={size - 4} color={GRN} /></div>}
      {plabel && <div style={{ position: 'absolute', left: 1700, top: PY + BH / 2 + 8, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * pl})`, opacity: pl, whiteSpace: 'nowrap' }}><T tex={plabel[1]} size={size - 4} color={VIO} /></div>}
    </G>
  );
};

const Sol1Split: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={760} y={200} s={l(0, 0.3)} e={l(3, 0)}><T tex={`3 = (${S3})^2`} size={96} /></Fd>
      <Fd x={760} y={380} s={l(1, 0.2)} e={l(3, 0)}><T tex={`r^2 - 3 = r^2 - (${S3})^2`} size={84} /></Fd>
      <Fd x={1540} y={380} s={l(1, 0.55)} e={l(3, 0)}><Pill bg={BLU} size={40} outline>difference of squares</Pill></Fd>
      <Fd x={800} y={560} s={l(2, 0.3)} e={l(3, 0)}><T tex={`r^2 - 3 = ${gr(`(r - ${S3})`)}${vi(`(r + ${S3})`)}`} size={84} /></Fd>
      <Brackets start={[0.1, 0.18, 0.26, 0.34, 0.46, 0.54, 0.62, 0.7].map((t) => l(3, t))} />
    </AbsoluteFill>
  );
};

// ---------- sol1-key ----------
const TOK_W = 250;
const TOK_LAB = 240;
const TOK_GAP = 12;
const TOK0 = 960 - (TOK_LAB + 4 * TOK_W + 4 * TOK_GAP) / 2;
const TOKX = (k: number) => TOK0 + TOK_LAB + TOK_GAP + TOK_W / 2 + k * (TOK_W + TOK_GAP);
const TokRow: React.FC<{ y: number; label: string; toks: string[]; size?: number; hl?: (string | undefined)[]; s?: number; e?: number }> = ({ y, label, toks, size = 56, hl = [], s = -99, e = 1e9 }) => (
  <Fd x={960} y={y} s={s} e={e}>
    <div style={{ display: 'flex', gap: TOK_GAP, alignItems: 'center' }}>
      <div style={{ width: TOK_LAB, textAlign: 'right', paddingRight: 8 }}><T tex={label} size={size} /></div>
      {toks.map((t, i) => (
        <div key={i} style={{ width: TOK_W, textAlign: 'center', borderRadius: 18, background: hl[i] ?? 'transparent', padding: '4px 0' }}><T tex={t} size={size} /></div>
      ))}
    </div>
  </Fd>
);

const Sol1Key: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const fl = [0.28, 0.42, 0.56, 0.7].map((t) => l(1, t));
  const hl1 = fl.map((s) => (f >= s && f < s + 22 ? 'rgba(60,131,246,0.25)' : undefined));
  const hlFirst = f >= l(3, 0.1) && f < l(4, 0) ? 'rgba(245,158,11,0.28)' : f >= l(4, 0) && f < l(4, 0.4) ? 'rgba(245,158,11,0.14)' : undefined;
  const hlP = f >= l(5, 0.1) && f < l(5, 0.8) ? 'rgba(12,194,129,0.22)' : undefined;
  const signs = range(4).map((k) => {
    const s0 = l(4, 0.35 + 0.05 * k);
    const m = ease(f, l(4, 0.55) + 3 * k, 16);
    const x = TOKX(k) + (1180 + 110 * k - TOKX(k)) * m;
    const y = 768 + 38 * m;
    return { s0, x, y };
  });
  return (
    <AbsoluteFill>
      <NumLine {...NL_KEY} flash={fl} sq={l(2, 0.3)} msq={l(6, 0.1)} />
      <Fd x={1440} y={205} s={l(0, 0.1)}><T tex={'\\underbrace{x^4 - 3x^3 - 8x^2 + 2x + 1}_{P(x)} = 0'} size={50} /></Fd>
      <Brackets start={range(8).map(() => -99)} sg={-99} sp={-99} glabel={[l(5, 0.3), '= P(\\sqrt3)']} plabel={[l(6, 0.3), '= P(-\\sqrt3)']} />
      <TokRow y={730} label={'P(x) ='} toks={range(4).map((i) => `(x - r_${i + 1})`)} hl={hl1} s={l(1, 0.05)} e={l(2, 0.3)} />
      <TokRow y={730} size={50} label={`P(${S3}) =`} toks={range(4).map((i) => `(${S3} - r_${i + 1})`)} hl={[hlFirst, undefined, undefined, hlP ? hlP : undefined]} s={l(2, 0.3)} e={l(6, 0.5)} />
      <Fd x={640} y={806} s={l(4, 0.05)} e={l(6, 0.5)}><T tex={`${S3} - r_1 = -(r_1 - ${S3})`} size={56} /></Fd>
      {signs.map((sg, k) => (
        <Fd key={k} x={sg.x} y={sg.y} s={sg.s0} e={l(6, 0.5)} style={{ transform: 'translate(-50%,-50%)' }}><T tex={'(-)'} size={56} color={RED} /></Fd>
      ))}
      <Fd x={1700} y={806} s={l(4, 0.88)} e={l(6, 0.5)}><T tex={'=\\ +'} size={64} /></Fd>
      <Fd x={960} y={775} s={l(6, 0.58)}><T tex={`\\text{product} = P(${S3}) \\times P(-${S3})`} size={72} /></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-plug ----------
const ROWS = [
  { term: 'x^4', v1: '9', v2: '9', odd: false },
  { term: '-3x^3', v1: `-9${S3}`, v2: `+9${S3}`, odd: true },
  { term: '-8x^2', v1: '-24', v2: '-24', odd: false },
  { term: '+2x', v1: `+2${S3}`, v2: `-2${S3}`, odd: true },
  { term: '+1', v1: '+1', v2: '+1', odd: false },
];
const RY = (k: number) => 280 + k * 100;
const Sol1Plug: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const starts = [l(0, 0.15), l(1, 0.15), l(2, 0.1), l(2, 0.4), l(2, 0.65)];
  const plainHl = f >= l(3, 0.1) && f < l(4, 0);
  const rootHl = f >= l(4, 0.1) && f < l(5, 0);
  const flipHl = f >= l(6, 0.25) && f < l(6, 0.8);
  return (
    <AbsoluteFill>
      <Fd x={250} y={175} s={l(0, 0)}><Txt size={44} color={C.muted}>term</Txt></Fd>
      <Fd x={640} y={175} s={l(0, 0)}><T tex={`x = ${S3}`} size={56} /></Fd>
      <Fd x={1000} y={175} s={l(6, 0.1)}><T tex={`x = -${S3}`} size={56} /></Fd>
      {ROWS.map((r, k) => (
        <G key={k} s={starts[k]}>
          <Fd x={250} y={RY(k)}><T tex={r.term} size={64} /></Fd>
          <Fd x={440} y={RY(k)}><Txt size={56} color={C.muted}>→</Txt></Fd>
          <Fd x={640} y={RY(k)} style={{ background: (plainHl && !r.odd) ? 'rgba(12,194,129,0.2)' : (rootHl && r.odd) ? 'rgba(245,158,11,0.22)' : 'transparent', borderRadius: 16, padding: '2px 18px' }}>
            <T tex={r.v1} size={64} color={r.odd ? undefined : undefined} />
          </Fd>
          <Fd x={1000} y={RY(k)} s={l(6, 0.15)} style={{ background: flipHl && r.odd ? 'rgba(123,97,255,0.2)' : 'transparent', borderRadius: 16, padding: '2px 18px' }}>
            <T tex={r.v2} size={64} />
          </Fd>
        </G>
      ))}
      <Fd x={1480} y={285} s={l(3, 0.25)}><T tex={'9 - 24 + 1 = -14'} size={58} /></Fd>
      <Fd x={1480} y={405} s={l(4, 0.25)}><T tex={`-9${S3} + 2${S3} = -7${S3}`} size={56} /></Fd>
      <Fd x={1480} y={565} s={l(5, 0.25)}>
        <div style={{ border: `6px solid ${GRN}`, borderRadius: 24, padding: '8px 28px', background: 'rgba(12,194,129,0.08)' }}><T tex={`P(${S3}) = -14 - 7${S3}`} size={56} /></div>
      </Fd>
      <Fd x={1480} y={715} s={l(6, 0.55)}>
        <div style={{ border: `6px solid ${VIO}`, borderRadius: 24, padding: '8px 28px', background: 'rgba(123,97,255,0.08)', display: 'flex', alignItems: 'center' }}>
          <T tex={`P(-${S3}) = -14`} size={56} />
          <span style={{ background: f >= l(6, 0.7) ? 'rgba(255,226,122,0.9)' : 'transparent', borderRadius: 10, margin: '0 4px' }}><T tex={'+'} size={60} /></span>
          <T tex={`7${S3}`} size={56} />
        </div>
      </Fd>
      <Fd x={820} y={790} s={l(6, 0.3)}><Pill bg={VIO} size={38} outline>odd powers flip sign</Pill></Fd>
    </AbsoluteFill>
  );
};

// ---------- sol1-finish ----------
const AB: React.FC<{ t: string; lab?: string; col?: string; s: number }> = ({ t, lab, col, s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 10);
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <T tex={t} size={84} />
      {lab && <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', fontSize: 56, fontWeight: 900, color: col, opacity: p, fontStyle: 'italic' }}>{lab}</div>}
    </div>
  );
};
const Sol1Finish: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const ls = l(0, 0.35);
  return (
    <AbsoluteFill>
      <Fd x={880} y={170} s={l(0, 0.02)}>
        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
          <AB t="(" s={ls} />
          <AB t={'-14'} lab="a" col={BLU} s={ls} />
          <AB t={'\\ -\\ '} s={ls} />
          <AB t={`7${S3}`} lab="b" col={ORG} s={ls + 6} />
          <AB t=")(" s={ls} />
          <AB t={'-14'} lab="a" col={BLU} s={ls} />
          <AB t={'\\ +\\ '} s={ls} />
          <AB t={`7${S3}`} lab="b" col={ORG} s={ls + 6} />
          <AB t=")" s={ls} />
        </div>
      </Fd>
      <Fd x={1660} y={150} s={l(0, 0.4)}><T tex={`\\textcolor{${BLU}}{a} = -14`} size={56} /></Fd>
      <Fd x={1660} y={230} s={l(0, 0.5)}><T tex={`\\textcolor{${ORG}}{b} = 7${S3}`} size={56} /></Fd>
      <Fd x={960} y={345} s={l(0, 0.72)}><T tex={`(a - b)(a + b) = a^2 - b^2`} size={80} /></Fd>
      <Fd x={520} y={475} s={l(1, 0.15)}><T tex={'(-14)^2 = 196'} size={76} /></Fd>
      <Fd x={1380} y={475} s={l(1, 0.5)}><T tex={`(7${S3})^2 = 147`} size={76} /></Fd>
      <Fd x={960} y={600} s={l(2, 0.1)}><T tex={'196 - 147 = 49'} size={104} /></Fd>
      <Chips x0={960 - (5 * 200 + 4 * 16) / 2} y={715} w={200} gap={16} starts={range(5).map(() => l(2, 0.05))} lit={1} litAt={l(2, 1.0)} size={52} />
      <Sequence from={l(2, 1.0)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={580} start={l(2, 1.0)} seed={4} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Y_ROW = '(y^2 - 8y + 1)^2 = y(3y - 2)^2';
type Tk = { a: string; b: string; ax: number; bx: number; odd: boolean; w?: number };
const TOKS: Tk[] = [
  { a: 'x^4', b: 'x^4', ax: 505, bx: 560, odd: false },
  { a: '-3x^3', b: '3x^3', ax: 670, bx: 1160, odd: true },
  { a: '-8x^2', b: '-8x^2', ax: 880, bx: 725, odd: false },
  { a: '+2x', b: '-2x', ax: 1080, bx: 1330, odd: true },
  { a: '+1', b: '+1', ax: 1250, bx: 905, odd: false },
];
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const mv = ease(f, l(1, 0.3), 36);
  const swap = mv > 0.5;
  const yRowY = 780 - 300 * ease(f, l(5, 0), 18) - 250 * ease(f, l(6, 0), 18);
  return (
    <AbsoluteFill>
      <Fd x={960} y={175} s={l(0, 0.1)} e={l(1, 0.3)}><div style={{ display: 'flex', alignItems: 'center', gap: 24 }}><Txt size={56}>roots of the new equation:</Txt><T tex={'r_1^2,\\ r_2^2,\\ r_3^2,\\ r_4^2'} size={64} /></div></Fd>
      <G s={l(0, 0.2)} e={l(5, 0)}>
        {TOKS.map((t, i) => {
          const x = t.ax + (t.bx - t.ax) * mv;
          const y = 330 - (t.odd ? 70 * Math.sin(Math.PI * mv) : 0);
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: f >= l(2, 0.0) ? 0 : 1 }}>
              <T tex={swap ? t.b : t.a} size={72} color={t.odd ? PNK : BLU} />
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1400, top: 330, transform: 'translate(-50%,-50%)', opacity: (1 - ease(f, l(1, 0.35), 10)) * (f >= l(2, 0) ? 0 : 1) }}><T tex={'= 0'} size={72} /></div>
        <div style={{ position: 'absolute', left: 1030, top: 330, transform: 'translate(-50%,-50%)', opacity: ease(f, l(1, 0.7), 10) * (f >= l(2, 0) ? 0 : 1) }}><T tex={'='} size={72} /></div>
        <Fd x={960} y={330} s={l(2, 0.0)}><T tex={'x^4 - 8x^2 + 1 = 3x^3 - 2x'} size={72} /></Fd>
      </G>
      <Fd x={960} y={480} s={l(2, 0.35)} e={l(5, 0)}><T tex={'x^4 - 8x^2 + 1 = x(3x^2 - 2)'} size={72} /></Fd>
      <Fd x={960} y={630} s={l(3, 0.2)} e={l(5, 0)}>
        <T tex={`(\\textcolor{${ORG}}{(x^2)}^2 - 8\\textcolor{${ORG}}{x^2} + 1)^2 = \\textcolor{${ORG}}{x^2}(3\\textcolor{${ORG}}{x^2} - 2)^2`} size={64} />
      </Fd>
      <Fd x={1560} y={720} s={l(3, 0.55)} e={l(4, 0.1)}><Pill bg={ORG} size={44}>x² = y</Pill></Fd>
      <G e={l(11, 0)}>
      <Fd x={960} y={620} s={l(5, 0.3)} e={l(6, 0)}><T tex={'Q(y) = (y^2 - 8y + 1)^2 - y(3y - 2)^2 = 0'} size={58} /></Fd>
      <Fd x={960} y={yRowY} s={l(4, 0.2)}><T tex={Y_ROW} size={72} /></Fd>
      {/* roots box */}
      <Box x={200} y={330} w={1520} h={190} color={BLU} bg="rgba(60,131,246,0.06)" s={l(6, 0.1)} e={l(8, 0)} />
      <Fd x={520} y={330} s={l(6, 0.1)} e={l(8, 0)}><Pill bg={BLU} size={34} style={{ padding: '2px 22px' }}>roots of the new equation</Pill></Fd>
      {range(4).map((k) => {
        const st = l(6, 0.2 + 0.12 * k);
        const p = ease(f, st, 14);
        return (
          <Fd key={k} x={480 + 260 * k} y={440 - (1 - p) * 120} s={st} e={l(8, 0)}>
            <div style={{ background: C.card, border: `5px solid ${BLU}`, borderRadius: 20, padding: '4px 22px' }}><T tex={`r_${k + 1}^2`} size={64} /></div>
          </Fd>
        );
      })}
      <Fd x={1570} y={440} s={l(6, 0.75)} e={l(8, 0)}><Pill bg={BLU} size={44}>degree 4</Pill></Fd>
      <Fd x={640} y={620} s={l(7, 0.15)} e={l(8, 0)}><Pill bg={VIO} size={50} outline><T tex={'\\text{starts with } y^4'} size={50} /></Pill></Fd>
      <Fd x={1330} y={620} s={l(7, 0.6)} e={l(8, 0)}><Pill bg={GRN} size={50} outline><T tex={'\\text{plug in } y = 3'} size={50} /></Pill></Fd>
      {/* the two parts */}
      <Fd x={520} y={350} s={l(8, 0.05)}><T tex={'(y^2 - 8y + 1)^2'} size={54} /></Fd>
      <Fd x={1400} y={350} s={l(8, 0.05)}><T tex={'y(3y - 2)^2'} size={54} /></Fd>
      <Fd x={520} y={460} s={l(8, 0.2)}><T tex={'9 - 24 + 1 = -14'} size={62} /></Fd>
      <Fd x={520} y={570} s={l(8, 0.6)}><T tex={'(-14)^2 = 196'} size={66} /></Fd>
      <Fd x={1400} y={460} s={l(9, 0.1)}><T tex={`${or('3')}(${or('3')} \\times ${or('3')} - 2)^2`} size={62} /></Fd>
      <Fd x={1400} y={560} s={l(9, 0.4)}><T tex={'= 3 \\times 7^2'} size={62} /></Fd>
      <Fd x={1400} y={660} s={l(9, 0.65)}><T tex={'= 3 \\times 49 = 147'} size={62} /></Fd>
      <Fd x={960} y={780} s={l(10, 0.2)} e={l(11, 0)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <T tex={'Q(3) = 196 - 147 = 49'} size={88} />
          <Ck size={84} />
        </div>
      </Fd>
      </G>
      <Fd x={520} y={470} s={l(11, 0.05)}>
        <div style={{ width: 800, height: 440, boxSizing: 'border-box', background: C.card, border: `6px solid ${GRN}`, borderRadius: 32, padding: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Txt size={56} color={GRN} weight={900}>Solution 1</Txt>
          <div style={{ marginTop: 20 }}><T tex={`\\text{plug in } \\pm${S3}`} size={72} /></div>
          <div style={{ marginTop: 20 }}><Txt size={44} color={C.muted}>two plug-ins, then a² − b²</Txt></div>
        </div>
      </Fd>
      <Fd x={1400} y={470} s={l(11, 0.3)}>
        <div style={{ width: 800, height: 440, boxSizing: 'border-box', background: C.card, border: `6px solid ${VIO}`, borderRadius: 32, padding: 30, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <Txt size={56} color={VIO} weight={900}>Solution 2</Txt>
          <div style={{ marginTop: 20 }}><T tex={'\\text{plug in } y = 3'} size={72} /></div>
          <div style={{ marginTop: 20 }}><Txt size={44} color={C.muted}>no √ signs at all</Txt></div>
        </div>
      </Fd>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; s: number; letter: string; val: string; children: React.ReactNode }> = ({ x, y, s, letter, val, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  if (p < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - p) * 20, width: 880, height: 330, boxSizing: 'border-box', background: C.card, border: `5px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p }}>
      <div style={{ position: 'absolute', left: 26, top: 18 }}><Pill bg={RED} size={42} style={{ padding: '4px 28px' }}>{letter}  {val}</Pill></div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const sA = l(0, 0.02), sD = l(2, 0.02), sC = l(3, 0.02), sE = l(4, 0.02);
  return (
    <AbsoluteFill>
      <TrapCard x={60} y={130} s={sA} letter="A" val="−49">
        <Fd x={440} y={140} s={sA + 8}><T tex={`${rd('-')}(196 - 147) = -49`} size={62} /></Fd>
        <Fd x={440} y={203} s={l(0, 0.6)}><Txt size={38} color={RED}>one wrong minus sign</Txt></Fd>
        <Fd x={440} y={275} s={l(1, 0.05)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <T tex={'(-)(-)(-)(-)'} size={52} />
            <span style={{ opacity: ease(f, l(1, 0.4), 10) }}><T tex={'= (+)(+)'} size={52} /></span>
            <span style={{ opacity: ease(f, l(1, 0.65), 10) }}><T tex={'= +'} size={52} color={OK} /></span>
          </div>
        </Fd>
      </TrapCard>
      <TrapCard x={980} y={130} s={sD} letter="D" val="196">
        <Fd x={440} y={150} s={sD + 8}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <T tex={'14^2'} size={62} />
            <Strike s={l(2, 0.5)}><T tex={gy(`-(7${S3})^2`)} size={62} /></Strike>
            <T tex={'= 196'} size={62} />
          </div>
        </Fd>
        <Fd x={440} y={240} s={l(2, 0.6)}><div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 38, fontWeight: 800, color: RED }}>forgets the <T tex={'\\sqrt3'} size={44} color={RED} /> part</div></Fd>
      </TrapCard>
      <TrapCard x={60} y={490} s={sC} letter="C" val="147">
        <Fd x={440} y={150} s={sC + 8}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <Strike s={l(3, 0.5)}><T tex={gy('14^2 -')} size={62} /></Strike>
            <T tex={`(7${S3})^2`} size={62} />
            <T tex={'= 147'} size={62} />
          </div>
        </Fd>
        <Fd x={440} y={240} s={l(3, 0.6)}><div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 38, fontWeight: 800, color: RED }}>keeps only the <T tex={'\\sqrt3'} size={44} color={RED} /> part</div></Fd>
      </TrapCard>
      <TrapCard x={980} y={490} s={sE} letter="E" val="343">
        <Fd x={440} y={150} s={sE + 8}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <T tex={'196'} size={62} />
            <span style={{ border: `7px solid ${RED}`, borderRadius: '50%', padding: '0 14px', opacity: ease(f, l(4, 0.5), 10) > 0.5 ? 1 : 0.4 }}><T tex={'+'} size={62} color={RED} /></span>
            <T tex={'147 = 343'} size={62} />
          </div>
        </Fd>
        <Fd x={440} y={225} s={l(4, 0.6)}><Txt size={38} color={RED}>adds instead of subtracts</Txt></Fd>
        <Fd x={440} y={285} s={l(5, 0.15)}><T tex={`(a - b)(a + b) = a^2 \\,\\textcolor{${OK}}{\\mathbf{-}}\\, b^2`} size={54} /></Fd>
      </TrapCard>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VEQ = 'x^4 - 2x^3 - 6x^2 + x + 1 = 0';
const VGOAL = '(r_1^2 - 2)(r_2^2 - 2)(r_3^2 - 2)(r_4^2 - 2) = {?}';
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={960} y={190} s={l(0, 0.2)}><Pill bg={C.primary} size={60}>Your turn!</Pill></Fd>
      <Fd x={960} y={360} s={l(1, 0.05)}><T tex={VEQ} size={84} /></Fd>
      <Fd x={960} y={560} s={l(2, 0.05)}><T tex={VGOAL} size={68} /></Fd>
    </AbsoluteFill>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Fd x={680} y={330}><T tex={VEQ} size={64} /></Fd>
    <Fd x={680} y={480}><T tex={VGOAL} size={52} /></Fd>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.9)', transformOrigin: '1560px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1560} y={640} tick={TICK} />
    </div>
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const S2 = or('\\sqrt2');
  return (
    <AbsoluteFill>
      <Fd x={960} y={180} s={l(0, 0.2)}><T tex={`P(${S2}) \\times P(-${S2})`} size={84} /></Fd>
      <Fd x={480} y={310} s={l(1, 0.05)}><T tex={'x^4 \\to 4'} size={60} /></Fd>
      <Fd x={480} y={390} s={l(1, 0.3)}><T tex={'-6x^2 \\to -12'} size={60} /></Fd>
      <Fd x={480} y={470} s={l(1, 0.5)}><T tex={'+1 \\to +1'} size={60} /></Fd>
      <Fd x={480} y={580} s={l(1, 0.72)}><T tex={'4 - 12 + 1 = -7'} size={64} /></Fd>
      <Fd x={1400} y={310} s={l(2, 0.1)}><T tex={`-2 \\times 2${S2} = -4${S2}`} size={58} /></Fd>
      <Fd x={1400} y={390} s={l(2, 0.38)}><T tex={`+x \\to +${S2}`} size={58} /></Fd>
      <Fd x={1400} y={500} s={l(2, 0.62)}><T tex={`-4${S2} + ${S2} = -3${S2}`} size={62} /></Fd>
      <Fd x={960} y={740} s={l(3, 0.1)}>
        <div style={{ border: `6px solid ${OK}`, borderRadius: 26, padding: '10px 36px', background: 'rgba(33,196,93,0.08)' }}>
          <T tex={`(-7)^2 - (3${S2})^2 = 49 - 18 = 31`} size={72} />
        </div>
      </Fd>
      <Sequence from={l(3, 1.0)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={960} y={640} start={l(3, 1.0)} seed={9} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <AbsoluteFill>
      <Fd x={960} y={280} s={l(0, 0.15)}><T tex={'r^2 - a^2 = (r - a)(r + a)'} size={100} /></Fd>
      <Fd x={960} y={470} s={l(1, 0.08)}><T tex={'P(x) = x^4 + \\cdots'} size={72} /></Fd>
      <Fd x={960} y={620} s={l(1, 0.3)}><T tex={'(r_1 - a)(r_2 - a)(r_3 - a)(r_4 - a) = P(a)'} size={72} /></Fd>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </AbsoluteFill>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It&apos;s</span>, <span key="c" style={{ color: RED }}>196?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 330, top: 120, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap' }}><T tex={'(r_1^2 - 3)(r_2^2 - 3)'} size={80} /></div>
      <div style={{ position: 'absolute', left: 330, top: 250, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap' }}><T tex={'(r_3^2 - 3)(r_4^2 - 3)'} size={80} /></div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: 'scale(0.44)', transformOrigin: '0 0' }}>
        <div style={{ position: 'absolute', left: 30, top: 1030 }}>
          <div style={{ position: 'absolute', left: 0, top: -4, width: 1400, height: 8, background: C.ink, borderRadius: 4 }} />
          {ROOT_PX.map((px, i) => (
            <div key={i}>
              <div style={{ position: 'absolute', left: px - 260 - 24, top: -24, width: 48, height: 48, borderRadius: '50%', background: BLU, border: '5px solid #fff', boxSizing: 'border-box' }} />
              <div style={{ position: 'absolute', left: px - 260, top: i === 2 ? -170 : -100, transform: 'translate(-50%,-50%)', fontSize: 100, fontWeight: 900, color: BLU }}>?</div>
            </div>
          ))}
        </div>
      </div>
      <Calc x={330} y={560} k={0.6} />
    </div>
  </ThumbFrame>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-split': Sol1Split, 'sol1-key': Sol1Key, 'sol1-plug': Sol1Plug,
  'sol1-finish': Sol1Finish, sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;
