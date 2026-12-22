import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Mark, Text, Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-three-gates-360';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const HI = '#fff0a8';
const VD = '#5b3fe0';
const GATE_COL = [C.primary, C.violet, C.primary];
const EXPR = 'n^3+n^2-n-1';
const FACT = '(n-1)(n+1)^2';

// ---------- small UI ----------
const win = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const TX: React.FC<{ x: number; y: number; at: number; tex: string; size?: number; color?: string; center?: boolean; w?: number; style?: React.CSSProperties }> = ({ x, y, at: a, tex, size = 56, color, center, w = 1200, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: center ? 'center' : undefined, whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const LB: React.FC<{ x: number; y: number; at: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, at: a, size = 44, color = C.muted, w = 800, align = 'left', weight = 800, style, children }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={weight} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, a, 12), ...style }}>{children}</Text>;
};
const Pill: React.FC<{ x: number; y: number; w: number; h?: number; at: number; bg?: string; color?: string; border?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h = 80, at: a, bg = C.violet, color = '#fff', border, size = 44, children, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const s = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: bg, color, borderRadius: 28, fontSize: size, fontWeight: 900, border: border ? `5px solid ${border}` : undefined, boxSizing: 'border-box', transform: `scale(${Math.min(1.06, s)})`, whiteSpace: 'nowrap', ...style }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Token: React.FC<{ x: number; y: number; at: number; label?: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, at: a, label = '2', size = 84, color = C.violet, style }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', fontSize: size * 0.64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.08, pop(f, a))})`, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', ...style }}>
      {label}
    </div>
  );
};

const CH = ['8', '12', '16', '24', '32'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; hlAt?: number; mark?: (i: number) => number }> = ({ x, y, start, hl, hlAt = 0, mark }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const on = hl === i && f >= hlAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 12, background: on ? C.green : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: on ? 'scale(1.1)' : undefined }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {c}
            {mark && <div style={{ position: 'absolute', left: 0, bottom: 0, height: 10, width: `${100 * ease(f, mark(i), 12)}%`, background: C.primary }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the gate machine ----------
type Slot = { v: string; at: number; color?: string; ghost?: boolean; miss?: number; ok?: number; glow?: boolean };
/** A row of remainder chips centred on cx. `ghost` draws a dashed empty slot until it fills; `miss` (frame) turns a slot into a red crossed-out one. */
const ChipRow: React.FC<{ cx?: number; x0?: number; y: number; slots: Slot[]; size?: number; gap?: number }> = ({ cx, x0, y, slots, size = 76, gap = 12 }) => {
  const f = useCurrentFrame();
  const total = slots.length * size + (slots.length - 1) * gap;
  const left = x0 ?? (cx ?? 960) - total / 2;
  return (
    <>
      {slots.map((s, i) => {
        const x = left + i * (size + gap);
        const filled = f >= s.at;
        const missing = s.miss !== undefined && f >= s.miss && !(s.ok !== undefined && f >= s.ok);
        const okNow = s.ok !== undefined && f >= s.ok;
        const base: React.CSSProperties = { position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.28, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 };
        if (missing) {
          return (
            <div key={i} style={{ ...base, border: `5px dashed ${C.red}`, color: C.red, background: 'rgba(239,67,67,0.08)', transform: `scale(${Math.min(1.06, pop(f, s.miss!))})` }}>
              <span style={{ textDecoration: 'line-through', textDecorationThickness: 5 }}>{s.v}</span>
            </div>
          );
        }
        if (!filled && !okNow) {
          return s.ghost ? <div key={i} style={{ ...base, border: `4px dashed ${C.line}` }} /> : null;
        }
        const a = okNow ? s.ok! : s.at;
        const sc = Math.min(s.glow ? 1.25 : 1.08, pop(f, a));
        const col = okNow ? C.green : s.color ?? C.green;
        return (
          <div key={i} style={{ ...base, background: col, color: '#fff', transform: `scale(${sc})`, boxShadow: s.glow ? `0 0 0 ${10 + 8 * Math.sin((f - a) / 5)}px ${C.violetSoft}, 0 6px 14px rgba(30,40,80,0.2)` : '0 5px 12px rgba(30,40,80,0.16)' }}>
            {s.v}
          </div>
        );
      })}
    </>
  );
};
const GateBox: React.FC<{ cx: number; cy: number; w: number; h: number; label: string; color: string; at: number; dim?: number; size?: number }> = ({ cx, cy, w, h, label, color, at: a, dim = 1, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, borderRadius: 34, border: `10px solid ${color}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, a, 8) * dim, transform: `scale(${Math.min(1.05, pop(f, a))})`, boxShadow: '0 8px 22px rgba(30,40,80,0.12)' }}>
      {label}
    </div>
  );
};
const GX = [560, 960, 1360];
const Machine: React.FC<{
  cy?: number; gw?: number; gh?: number; labels?: string[]; at: number; exprTex?: string; exprAt?: number; exprY?: number; exprSize?: number;
  chips?: Slot[][]; andAt?: number; dim?: number[]; chipDy?: number; lines?: boolean; opacity?: number;
}> = ({ cy = 470, gw = 220, gh = 180, labels = ['8', '9', '5'], at: a, exprTex, exprAt, exprY = 250, exprSize = 80, chips, andAt, dim = [1, 1, 1], chipDy, lines = true, opacity = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity }}>
      {exprTex && <TX x={960} y={exprY} center at={exprAt ?? a} tex={exprTex} size={exprSize} />}
      {exprTex && lines && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {GX.map((x, i) => (
            <line key={i} x1={960} y1={exprY + exprSize * 1.35} x2={x} y2={cy - gh / 2 - 10} stroke={C.line} strokeWidth={8} strokeLinecap="round" opacity={ease(f, a, 12) * dim[i]} />
          ))}
        </svg>
      )}
      {GX.map((x, i) => (
        <GateBox key={i} cx={x} cy={cy} w={gw} h={gh} label={labels[i]} color={GATE_COL[i]} at={a + i * 5} dim={dim[i]} size={gh * 0.6} />
      ))}
      {andAt !== undefined && [760, 1160].map((x, i) => (
        <LB key={i} x={x} y={cy - 32} w={180} align="center" at={andAt + i * 4} size={52} color={C.ink} weight={900}>AND</LB>
      ))}
      {chips && chips.map((row, i) => <ChipRow key={i} cx={GX[i]} y={cy + gh / 2 + (chipDy ?? 28)} slots={row} />)}
    </div>
  );
};
/** Small gate strip across the top of the zoomed scenes: one gate lit. */
const MiniGates: React.FC<{ active: number; at: number }> = ({ active, at: a }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['8', '9', '5'].map((l, i) => {
        const on = i === active;
        return (
          <div key={i} style={{ position: 'absolute', left: 960 + (i - 1) * 190 - 70, top: 128, width: 140, height: 84, borderRadius: 22, border: `8px solid ${GATE_COL[i]}`, background: on ? GATE_COL[i] : C.card, color: on ? '#fff' : GATE_COL[i], opacity: ease(f, a, 10) * (on ? 1 : 0.45), boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>
          {l}
          </div>
        );
      })}
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const st = pop(f, L(0, 0.55));
  const wob = Math.sin(f / 4) * 5;
  return (
    <>
      <div style={{ position: 'absolute', left: 360, top: 150, width: 1200, height: 250, background: C.card, borderRadius: 36, boxShadow: '0 10px 30px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={EXPR} size={110} />
      </div>
      <LB x={960} y={420} w={1200} align="center" at={2} size={60} color={C.ink}>divisible by 360?</LB>
      <div style={{ position: 'absolute', left: 780, top: 530, width: 360, height: 230, borderRadius: 34, border: `10px solid ${C.red}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, color: C.red, opacity: ease(f, 0, 6) }}>
        24
        {f >= L(0, 0.55) && <div style={{ position: 'absolute', inset: -30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 220, fontWeight: 900, color: C.red, opacity: 0.75, transform: `scale(${0.6 + 0.4 * st}) rotate(-8deg)` }}>✗</div>}
      </div>
      {f >= L(1, 0.15) && (
        <div style={{ position: 'absolute', left: 1220, top: 600, fontSize: 56, fontWeight: 900, color: C.violet, background: C.violetSoft, border: `5px solid ${C.violet}`, borderRadius: 999, padding: '8px 30px', opacity: ease(f, L(1, 0.15), 10), transform: `rotate(${wob}deg)` }}>remainder ?</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const row: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' };
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, height: 330, background: C.card, borderRadius: 28, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', boxSizing: 'border-box', padding: '40px 60px', display: 'flex', flexDirection: 'column', gap: 28, fontSize: 54, fontWeight: 700, opacity: ease(f, 4, 10) }}>
        <div style={row}>For how many integers <Mark on={L(0, 0.15)}><Tex tex="n" size={56} /></Mark> with <Mark on={L(0, 0.45)}><Tex tex="1\le n\le 360" size={56} /></Mark>,</div>
        <div style={row}>is <Mark on={L(1, 0.05)}><Tex tex={EXPR} size={60} /></Mark> <Mark on={L(1, 0.6)}>divisible by 360?</Mark></div>
      </div>
      <ChoiceRow x={380} y={540} start={(i) => 6 + i * 3} mark={(i) => L(2, 0.35 + i * 0.12)} />

    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const sh = 1 - 0.45 * ease(f, L(1, 0.0), 16);
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 130, display: 'flex', alignItems: 'center', gap: 20, fontSize: 54, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, 4) }}>
        <span>every</span><Mark on={L(0, 0.3)}><Tex tex="n" size={56} /></Mark><span>from</span><Mark on={L(0, 0.3)}><Tex tex="1\le n\le 360" size={56} /></Mark>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 230, fontSize: 54, fontWeight: 700, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.45)) }}>
        count the <Mark on={L(0, 0.7)}>multiples of 360</Mark>
      </div>
      <div style={{ position: 'absolute', left: 150, top: 360, width: 24 * 29, transformOrigin: '0 0', transform: `scale(${sh})`, display: 'grid', gridTemplateColumns: 'repeat(24, 26px)', gap: 3 }}>
        {range(360).map((i) => (
          <div key={i} style={{ width: 26, height: 26, borderRadius: 6, background: '#d6dae6', opacity: ease(f, 6 + i * 0.12, 8) }} />
        ))}
      </div>
      <LB x={760} y={380} at={L(1, 0.15)} size={56} color={C.violet}>a smarter way</LB>
      <LB x={600} y={470} at={L(1, 0.25)} size={90} color={C.muted}>→</LB>
      <TX x={720} y={470} at={L(1, 0.3)} tex={EXPR} size={84} />
    </>
  );
};

const makePause = (rows: React.ReactNode[], showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: 120, top: 140 + i * 130, display: 'flex', alignItems: 'center', gap: 18, fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, 6 + i * 8) }}>{p}</div>
      ))}
      {showChoices && <ChoiceRow x={90} y={600} start={() => 24} />}
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const SolFactor: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const rowY = [150, 290, 410, 520, 650];
  const dimmed = (i: number) => 1 - 0.55 * ease(f, L(i + 1, 0.0), 10) * (i < 3 ? 1 : 0);
  return (
    <>
      <TX x={160} y={rowY[0]} at={L(0, 0.05)} size={70} tex={String.raw`\underbrace{\textcolor{#0cc281}{n^3+n^2}}\;\underbrace{\textcolor{#7b61ff}{-n-1}}`} style={{ opacity: dimmed(0) * ease(f, L(0, 0.05), 12) }} />
      <TX x={160} y={rowY[1]} at={L(1, 0.05)} size={70} tex={String.raw`n^2\colorbox{#fff0a8}{$(n+1)$}-1\colorbox{#fff0a8}{$(n+1)$}`} style={{ opacity: dimmed(1) * ease(f, L(1, 0.05), 12) }} />
      <TX x={160} y={rowY[2]} at={L(2, 0.1)} size={70} tex={String.raw`(n+1)(n^2-1)`} style={{ opacity: dimmed(2) * ease(f, L(2, 0.1), 12) }} />
      <TX x={160} y={rowY[3]} at={L(3, 0.1)} size={70} tex={String.raw`(n+1)(n-1)(n+1)`} style={{ opacity: dimmed(3) * ease(f, L(3, 0.1), 12) }} />
      {f >= L(4, 0.05) && (
        <div style={{ position: 'absolute', left: 140, top: rowY[4] - 14, padding: '10px 30px', border: `8px solid ${C.green}`, borderRadius: 26, background: C.card, transform: `scale(${Math.min(1.05, pop(f, L(4, 0.05)))})`, transformOrigin: '0 50%' }}>
          <Tex tex={FACT} size={80} />
        </div>
      )}
      {f >= L(5, 0.0) && (
        <div style={{ position: 'absolute', left: 1050, top: 150, width: 830, height: 400, background: C.card, borderRadius: 32, boxShadow: '0 8px 26px rgba(30,40,80,0.1)', ...fadeUp(f, L(5, 0.0)) }}>
          <div style={{ padding: '24px 0 0', textAlign: 'center', fontSize: 50, fontWeight: 900 }}>Check <Tex tex="n=2" size={52} /></div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 50, marginTop: 30, whiteSpace: 'nowrap' }}>
            <div style={{ textAlign: 'center', ...fadeUp(f, L(5, 0.3)) }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginBottom: 14 }}>original</div>
              <Tex tex="8+4-2-1=9" size={50} />
            </div>
            <div style={{ textAlign: 'center', ...fadeUp(f, L(5, 0.55)) }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginBottom: 14 }}>factored</div>
              <Tex tex={String.raw`1\times3^2=9`} size={50} />
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 34, display: 'flex', justifyContent: 'center', opacity: ease(f, L(5, 0.8), 8), transform: `scale(${pop(f, L(5, 0.8))})` }}>
            <svg width={84} height={84} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        </div>
      )}
    </>
  );
};

const SolSplit: SceneComponent = ({ scene: s }) => {
  const L = (i: number, t = 0) => at(s, i, t);
  return (
    <>
      <TX x={960} y={125} center at={L(0, 0.1)} tex={String.raw`360=8\times9\times5`} size={90} />
      <Machine cy={520} at={L(1, 0.2)} exprTex={FACT} exprAt={L(1, 0.05)} exprY={260} exprSize={80} andAt={L(1, 0.7)} />
    </>
  );
};

const SolEight: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const card = (x: number, title: string, color: string, a: number) => (
    <div style={{ position: 'absolute', left: x, top: 250, width: 800, height: 580, borderRadius: 32, background: C.card, border: `6px solid ${color}`, boxSizing: 'border-box', boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(f, a, 10) }}>
      <div style={{ padding: '18px 0', textAlign: 'center', fontSize: 52, fontWeight: 900, color }}>{title}</div>
    </div>
  );
  // tokens: (n+1)^2 holds two 2s, (n-1) one: they fly into the product
  const fly = ease(f, L(2, 0.1), 22);
  const tok = (sx: number, sy: number, tx: number, ty: number, a: number, key: number) => (
    <Token key={key} x={sx + (tx - sx) * fly} y={sy + (ty - sy) * fly} at={a} style={{ opacity: 1 - ease(f, L(2, 0.5), 8) }} />
  );
  return (
    <>
      <MiniGates active={0} at={2} />
      {card(90, 'n even', C.red, 6)}
      {card(1030, 'n odd', C.green, 6)}
      {/* even */}
      <TX x={490} y={340} center at={L(0, 0.2)} tex={FACT} size={64} w={700} />
      <LB x={490} y={460} w={720} align="center" at={L(0, 0.45)} size={48} color={C.ink}>n − 1 and n + 1 are both odd</LB>
      <LB x={490} y={540} w={720} align="center" at={L(0, 0.65)} size={52} color={C.ink}>odd × odd × odd = odd</LB>
      <Pill x={340} y={650} w={300} h={90} at={L(0, 0.85)} bg={C.red} size={52}>✗ FAIL</Pill>
      {/* odd */}
      <TX x={1070} y={320} at={L(1, 0.1)} tex="(n-1)" size={64} />
      <TX x={1370} y={320} at={L(1, 0.1)} tex="(n+1)^2" size={64} />
      {tok(1130, 450, 1230, 665, L(1, 0.7), 0)}
      {tok(1450, 450, 1360, 665, L(1, 0.3), 1)}
      {tok(1560, 450, 1490, 665, L(1, 0.45), 2)}
      <LB x={1070} y={500} w={800} at={L(1, 0.5)} size={44} color={C.violet}>each odd-case factor holds a 2</LB>
      <TX x={1430} y={615} center at={L(2, 0.5)} tex={String.raw`2\times2\times2=8`} size={80} w={700} />
      <div style={{ position: 'absolute', left: 1060, top: 625, opacity: ease(f, L(2, 0.5), 8) }}>
        <svg width={84} height={84} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <Pill x={1230} y={750} w={400} h={72} at={L(2, 0.7)} bg={C.green} size={44}>gate 8: n is odd</Pill>
    </>
  );
};

const SolFive: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const n1 = [1, 6], n2 = [4, 9];
  const tile = (d: number) => {
    const a1 = n1.includes(d), a2 = n2.includes(d);
    const lit = (a1 && f >= L(1, 0.35)) || (a2 && f >= L(1, 0.65));
    const dead = f >= L(2, 0.25) && (d === 6 || d === 4);
    const good = f >= L(2, 0.25) && (d === 1 || d === 9);
    const col = good ? C.green : dead ? '#d6dae6' : lit ? (a1 ? C.primary : C.amber) : '#e9ecf4';
    return { col, dead, good, lit };
  };
  return (
    <>
      <MiniGates active={2} at={2} />
      <div style={{ position: 'absolute', left: 130, top: 260, display: 'flex', alignItems: 'center', gap: 20, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, L(0, 0.15)) }}>
        5 is prime, so <Tex tex={String.raw`5\mid(n-1)`} size={56} color={C.primary} /> or <Tex tex={String.raw`5\mid(n+1)`} size={56} color={C.amber} />
      </div>
      <LB x={130} y={350} at={L(1, 0.1)} size={44} color={C.muted} w={1200}>last digit of n</LB>
      {range(10).map((d) => {
        const t = tile(d);
        return (
          <div key={d} style={{ position: 'absolute', left: 180 + d * 160, top: 420, width: 124, height: 124, borderRadius: 26, background: t.col, color: t.lit || t.good ? '#fff' : t.dead ? '#fff' : C.ink, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(1, 0.05 + d * 0.015), 8), opacity: ease(f, L(1, 0.05 + d * 0.015), 8) * (t.dead ? 0.55 : 1), transform: t.good ? `scale(${1 + 0.1 * Math.min(1, pop(f, L(2, 0.25)))})` : undefined }}>
            {d}
          </div>
        );
      })}
      <LB x={130} y={580} at={L(1, 0.4)} size={44} color={C.primary} w={800}>n − 1 ends in 0 or 5</LB>
      <LB x={900} y={580} at={L(1, 0.7)} size={44} color={C.amber} w={900}>n + 1 ends in 0 or 5</LB>
      <LB x={900} y={350} at={L(2, 0.05)} size={44} color={C.red} w={900}>gate 8 keeps only odd n: 4 and 6 are out</LB>
      <LB x={180} y={650} at={L(2, 0.1)} size={48} color={C.ink} w={900}>gate 8 + gate 5:</LB>
      <Pill x={720} y={640} w={620} h={96} at={L(2, 0.45)} bg={C.green} size={56}>ends in 1 or 9</Pill>
    </>
  );
};

const SolNine: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const labels = ['n-1', 'n', 'n+1'];
  const stops = [
    { t: L(1, 0.12), i: 0 }, { t: L(1, 0.42), i: 1 }, { t: L(1, 0.72), i: 2 }, { t: L(4, 0.0), i: 1 }, { t: L(5, 0.0), i: 0 },
  ];
  let cur = stops[0], prev = stops[0];
  for (let k = 1; k < stops.length; k++) if (f >= stops[k].t) { prev = stops[k - 1]; cur = stops[k]; }
  const p = cur === stops[0] ? 1 : ease(f, cur.t, 12);
  const bx = GX[prev.i] + (GX[cur.i] - GX[prev.i]) * p;
  const hop = -Math.sin(Math.PI * p) * 40;
  const caseA = win(f, L(2, 0.1), L(4, 0.0));
  const caseB = win(f, L(4, 0.1), L(5, 0.0));
  const caseC = ease(f, L(5, 0.1), 10);
  return (
    <>
      <MiniGates active={1} at={2} />
      <LB x={960} y={232} w={800} align="center" at={L(0, 0.2)} size={58} color={VD} weight={900}>need 3 × 3</LB>
      {GX.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 140, top: 420, width: 280, height: 130, borderRadius: 30, background: C.card, border: `8px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 18px rgba(30,40,80,0.1)', ...fadeUp(f, L(0, 0.3 + i * 0.12)) }}>
          <Tex tex={labels[i]} size={76} />
        </div>
      ))}
      {f >= stops[0].t && <Token x={bx} y={350 + hop} at={stops[0].t} label="×3" size={96} />}
      {/* case A: n+1 */}
      <div style={{ opacity: caseA }}>
        <Token x={1310} y={620} at={L(2, 0.15)} label="3" size={80} />
        <Token x={1410} y={620} at={L(2, 0.3)} label="3" size={80} />
        <Pill x={1240} y={685} w={240} h={70} at={L(2, 0.6)} bg={C.green} size={46}>✓ PASS</Pill>
      </div>
      {/* case B: n */}
      <div style={{ opacity: caseB }}>
        <LB x={780} y={595} w={360} align="center" at={L(4, 0.15)} size={50} color={C.muted}>no 3 at all</LB>
        <Pill x={840} y={685} w={240} h={70} at={L(4, 0.45)} bg={C.red} size={46}>✗ FAIL</Pill>
      </div>
      {/* case C: n-1 */}
      <div style={{ opacity: caseC }}>
        <Token x={560} y={620} at={L(5, 0.15)} label="3" size={80} />
        <Token x={660} y={620} at={L(5, 0.35)} label="?" size={80} color="#c9cedb" />
        {f < L(5, 0.55) ? (
          <Pill x={420} y={685} w={280} h={70} at={L(5, 0.3)} bg={C.amber} size={44}>only one 3</Pill>
        ) : (
          <TX x={460} y={668} center at={L(5, 0.55)} tex={String.raw`9\mid n-1`} size={60} w={420} color={VD} />
        )}
      </div>
      <LB x={260} y={788} at={L(3, 0.1)} size={40} color={C.ink} w={360}>remainder ÷ 9</LB>
      <ChipRow x0={620} y={770} slots={[
        { v: '1', at: L(6, 0.12), color: C.violet, ghost: true, glow: true },
        { v: '2', at: L(3, 0.25), ghost: true },
        { v: '5', at: L(3, 0.45), ghost: true },
        { v: '8', at: L(3, 0.65), ghost: true },
      ]} />
      <LB x={1110} y={788} at={L(6, 0.55)} size={48} color={C.green} weight={900} w={700}>4 remainders pass</LB>
    </>
  );
};

const SolCount: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const A = range(9).map((i) => 1 + 10 * i);
  const B = range(9).map((i) => 9 + 10 * i);
  const rA = A.map((n) => n % 9), rB = B.map((n) => n % 9);
  const okA = [1, 2, 5, 8], okB = [1, 2, 5, 8];
  const rowY = (i: number) => 165 + i * 73;
  const cell = (x: number, y: number, w: number, a: number, txt: string, ok?: number, strong?: boolean) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 62, borderRadius: 14, background: ok !== undefined && f >= ok ? C.green : strong ? C.card : '#eef0f6', color: ok !== undefined && f >= ok ? '#fff' : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: strong ? '0 3px 10px rgba(30,40,80,0.1)' : undefined, opacity: ease(f, a, 8), transform: ok !== undefined && f >= ok ? `scale(${Math.min(1.08, pop(f, ok))})` : undefined }}>
      {txt}
    </div>
  );
  const rightA = 1 - ease(f, L(4, 0.0), 12);
  const blocks = ['1–90', '91–180', '181–270', '271–360'];
  const bxy = [[900, 170], [1440, 170], [900, 330], [1440, 330]];
  const bAt = [L(4, 0.15), L(4, 0.4), L(5, 0.15), L(5, 0.3)];
  return (
    <>
      <LB x={130} y={116} at={L(0, 0.02)} size={32} color={C.muted} w={420}>ends in 1 · remainder ÷ 9</LB>
      <LB x={590} y={116} at={L(3, 0.02)} size={32} color={C.muted} w={420}>ends in 9 · remainder ÷ 9</LB>
      {A.map((n, i) => (
        <div key={`a${i}`}>
          {cell(130, rowY(i), 130, L(0, 0.05 + i * 0.09), String(n), undefined, true)}
          {cell(280, rowY(i), 100, L(1, 0.12 + i * 0.09), String(rA[i]), okA.includes(rA[i]) ? L(2, 0.25 + 0.12 * okA.indexOf(rA[i])) : undefined)}
        </div>
      ))}
      {B.map((n, i) => (
        <div key={`b${i}`}>
          {cell(590, rowY(i), 130, L(3, 0.03 + i * 0.03), String(n), undefined, true)}
          {cell(740, rowY(i), 100, L(3, 0.3 + i * 0.03), String(rB[i]), okB.includes(rB[i]) ? L(3, 0.6 + 0.05 * okB.indexOf(rB[i])) : undefined)}
        </div>
      ))}
      <div style={{ opacity: rightA }}>
        <TX x={900} y={180} at={L(1, 0.15)} tex={String.raw`+10\;\Rightarrow\;+1`} size={64} color={VD} />
        <LB x={900} y={270} at={L(1, 0.4)} size={40} color={C.muted} w={900}>each step adds 10: one more than 9</LB>
        <Pill x={900} y={360} w={260} h={84} at={L(2, 0.55)} bg={C.green} size={52}>4 pass</Pill>
        <TX x={900} y={500} at={L(3, 0.85)} tex={String.raw`4+4=8`} size={84} />
        <LB x={1360} y={525} at={L(3, 0.88)} size={52} color={C.ink} w={500}>in every 90</LB>
      </div>
      {blocks.map((b, i) => (
        f >= bAt[i] ? (
          <div key={i} style={{ position: 'absolute', left: bxy[i][0], top: bxy[i][1], width: 400, height: 130, borderRadius: 28, background: C.card, border: `6px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 30px', fontSize: 50, fontWeight: 900, transform: `scale(${Math.min(1.05, pop(f, bAt[i]))})` }}>
            <span>{b}</span>
            <span style={{ background: C.green, color: '#fff', borderRadius: 18, padding: '2px 22px', fontSize: 56 }}>8</span>
          </div>
        ) : null
      ))}
      <LB x={1370} y={205} w={140} align="center" at={L(4, 0.35)} size={44} color={VD} weight={900}>+90</LB>
      <LB x={900} y={485} at={L(4, 0.65)} size={42} color={C.ink} w={950} style={{ opacity: ease(f, L(4, 0.65), 12) * (1 - ease(f, L(5, 0.0), 10)) }}>same last digit, same remainder ÷ 9</LB>
      <TX x={900} y={520} at={L(5, 0.72)} tex={String.raw`4\times8=32`} size={110} color={C.green} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const a = L(0, 0.9);
  return (
    <>
      <ChoiceRow x={380} y={260} start={() => 2} hl={4} hlAt={a} />
      <Pill x={620} y={460} w={680} h={190} at={a} bg={C.green} size={120}>32 · E</Pill>
      <Chime at={a} />
      <Confetti x={960} y={520} start={a} seed={7} />
    </>
  );
};

const SolPrints: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const mach = 1 - ease(f, L(1, 0.0), 10);
  const fp = win(f, L(1, 0.05), L(2, 0.0));
  const two = win(f, L(2, 0.05), L(3, 0.0));
  const fin = ease(f, L(3, 0.05), 10);
  const box = (x: number, y: number, v: string, a: number, size = 150, col = C.violet) => (
    <div style={{ position: 'absolute', left: x - size / 2, top: y, width: size, height: size, borderRadius: 30, border: `8px solid ${col}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: col, opacity: ease(f, a, 8), transform: `scale(${Math.min(1.06, pop(f, a))})` }}>{v}</div>
  );
  const trip = ['3', '1', '4'];
  return (
    <>
      <Machine opacity={mach} cy={470} at={2} exprTex={FACT} exprAt={2} exprY={200} chips={[
        [1, 3, 5, 7].map((v, i) => ({ v: String(v), at: L(0, 0.2 + i * 0.1) })),
        [1, 2, 5, 8].map((v, i) => ({ v: String(v), at: L(0, 0.4 + i * 0.1) })),
        [1, 4].map((v, i) => ({ v: String(v), at: L(0, 0.7 + i * 0.1) })),
      ]} />
      <div style={{ opacity: fp }}>
        <LB x={960} y={140} w={600} align="center" at={L(1, 0.1)} size={54} color={VD} weight={900}>a fingerprint</LB>
        <TX x={130} y={345} at={L(1, 0.3)} tex={String.raw`19\to`} size={92} />
        {GX.map((x, i) => (
          <div key={i}>
            <TX x={x} y={265} center w={300} at={L(1, 0.35 + i * 0.12)} tex={String.raw`\div ${['8', '9', '5'][i]}`} size={56} color={C.muted} />
            {box(x, 340, trip[i], L(1, 0.45 + i * 0.12))}
            <TX x={x} y={535} center w={420} at={L(1, 0.6 + i * 0.1)} tex={['19=2\\cdot 8+3', '19=2\\cdot 9+1', '19=3\\cdot 5+4'][i]} size={50} />
          </div>
        ))}
      </div>
      <div style={{ opacity: two }}>
        {['a', 'b'].map((l, r) => (
          <div key={l}>
            <TX x={330} y={190 + r * 140} center w={120} at={L(2, 0.1 + r * 0.15)} tex={l} size={80} />
            {GX.map((x, i) => box(x, 170 + r * 140, trip[i], L(2, 0.12 + r * 0.15 + i * 0.05), 110))}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 260, top: 470, display: 'flex', alignItems: 'center', gap: 16, fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, L(2, 0.45)) }}>
          <Tex tex="b-a" size={56} /> is a multiple of 8, 9 and 5, so of 360
        </div>
        <TX x={260} y={580} at={L(2, 0.65)} tex={String.raw`0<b-a<360`} size={68} />
        <Pill x={920} y={585} w={800} h={84} at={L(2, 0.8)} bg={C.red} size={46}>✗ too small to be a multiple of 360</Pill>
      </div>
      <div style={{ opacity: fin }}>
        <TX x={960} y={160} center at={L(3, 0.1)} tex={String.raw`8\times9\times5=360`} size={104} w={1400} />
        <LB x={960} y={340} w={1600} align="center" at={L(3, 0.3)} size={60} color={C.ink}>360 fingerprints for 360 numbers</LB>
        <Pill x={560} y={470} w={800} h={100} at={L(3, 0.55)} bg={C.green} size={56}>each shows up exactly once</Pill>
      </div>
    </>
  );
};

const SolMultiply: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const counts = ['4', '4', '2'];
  const rows = [[1, 3, 5, 7], [1, 2, 5, 8], [1, 4]];
  const pick = [1, 0, 1]; // (3, 1, 4) = the fingerprint of 19
  const CS = 76, CG = 12, CY = 300;
  return (
    <>
      <Machine cy={210} gw={200} gh={140} at={2} chipDy={20} chips={rows.map((r, g) => r.map((v, i) => ({ v: String(v), at: L(0, 0.12 + g * 0.25 + i * 0.04) })))} />
      {GX.map((x, i) => (
        <TX key={i} x={x} y={395} center w={240} at={L(0, 0.2 + i * 0.25)} tex={counts[i]} size={96} color={GATE_COL[i]} />
      ))}
      {rows.map((r, g) => {
        const a = L(1, 0.12 + g * 0.1);
        if (f < a) return null;
        const total = r.length * CS + (r.length - 1) * CG;
        const x = GX[g] - total / 2 + pick[g] * (CS + CG);
        return <div key={g} style={{ position: 'absolute', left: x - 10, top: CY - 10, width: CS + 20, height: CS + 20, borderRadius: 30, border: `7px solid ${VD}`, boxSizing: 'border-box', transform: `scale(${Math.min(1.08, pop(f, a))})`, opacity: 1 - 0.6 * ease(f, L(2, 0), 10) }} />;
      })}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, fontSize: 52, fontWeight: 900, color: VD, whiteSpace: 'nowrap', ...fadeUp(f, L(1, 0.45)), opacity: ease(f, L(1, 0.45), 12) * (1 - ease(f, L(2, 0), 10)) }}>
        one pick from each gate <Tex tex={String.raw`(3,\,1,\,4)\;\to\;n=19`} size={60} color={VD} />
      </div>
      <TX x={960} y={520} center w={1200} at={L(2, 0.2)} tex={String.raw`4\times4\times2=32`} size={110} />
      <Pill x={740} y={660} w={440} h={70} at={L(2, 0.75)} bg={C.green} size={44}>✓ same answer</Pill>
      <div style={{ position: 'absolute', left: 280, top: 750, width: 1360, height: 84, borderRadius: 28, background: C.violetSoft, border: `5px solid ${C.violet}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900, color: VD, ...fadeUp(f, L(3, 0.3)) }}>
        pick it when each gate is quick to count
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y: number; at: number; tex: string; children: React.ReactNode }> = ({ y, at: a, tex, children }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: y, width: 1760, height: 160, borderRadius: 30, border: `6px solid ${C.red}`, background: C.card, boxSizing: 'border-box', boxShadow: '0 8px 22px rgba(30,40,80,0.1)', opacity: ease(f, a, 10) }} />
      <div style={{ position: 'absolute', left: 110, top: y + 10, opacity: ease(f, a, 10) }}><Tex tex={tex} size={62} /></div>
      {children}
    </>
  );
};
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const X = 80;
  const Y = [130, 300, 470, 640];
  const lab = (x: number, y: number, t: string, a: number) => <LB x={x} y={y} at={a} size={48} color={C.ink} weight={900} w={90}>{t}</LB>;
  const cy = 22; // chip row offset inside a card
  const r2 = 90; // second text row offset
  return (
    <>
      <TrapCard y={Y[0]} at={L(0, 0.0)} tex={String.raw`\textcolor{#ef4343}{24}=4\times3\times2`}>
        {lab(X + 600, Y[0] + cy + 6, '9:', L(0, 0.4))}
        <ChipRow x0={X + 680} y={Y[0] + cy} slots={[
          { v: '1', at: 1e9, miss: L(0, 0.55) }, { v: '2', at: L(0, 0.3) }, { v: '5', at: L(0, 0.38) }, { v: '8', at: L(0, 0.46) },
        ]} size={70} />
        <TX x={X + 30} y={Y[0] + r2} at={L(1, 0.2)} tex={String.raw`n=19:\;18\times20^2=7200=20\times360`} size={50} />
        {f >= L(1, 0.7) && <div style={{ position: 'absolute', left: X + 1080, top: Y[0] + r2, fontSize: 56, color: C.green, fontWeight: 900 }}>✓ works</div>}
      </TrapCard>
      <TrapCard y={Y[1]} at={L(2, 0.0)} tex={String.raw`\textcolor{#ef4343}{12}=4\times3\times1`}>
        {lab(X + 600, Y[1] + cy + 6, '9:', L(2, 0.3))}
        <ChipRow x0={X + 680} y={Y[1] + cy} slots={[
          { v: '1', at: 1e9, miss: L(2, 0.45), ok: L(3, 0.5) }, { v: '2', at: L(2, 0.3) }, { v: '5', at: L(2, 0.3) }, { v: '8', at: L(2, 0.3) },
        ]} size={70} />
        {lab(X + 1060, Y[1] + cy + 6, '5:', L(2, 0.5))}
        <ChipRow x0={X + 1140} y={Y[1] + cy} slots={[
          { v: '1', at: L(2, 0.5) }, { v: '4', at: 1e9, miss: L(2, 0.65), ok: L(3, 0.7) },
        ]} size={70} />
        <TX x={X + 30} y={Y[1] + r2} at={L(3, 0.15)} tex={String.raw`19\div 9\to\text{remainder }1`} size={50} />
        <TX x={X + 800} y={Y[1] + r2} at={L(3, 0.4)} tex={String.raw`19\div 5\to\text{remainder }4`} size={50} />
      </TrapCard>
      <TrapCard y={Y[2]} at={L(4, 0.0)} tex={String.raw`\textcolor{#ef4343}{16}=2\times4\times2`}>
        {lab(X + 600, Y[2] + cy + 6, '8:', L(4, 0.3))}
        <ChipRow x0={X + 680} y={Y[2] + cy} slots={[
          { v: '1', at: L(4, 0.35) }, { v: '3', at: 1e9, miss: L(4, 0.5), ok: L(5, 0.45) }, { v: '5', at: 1e9, miss: L(4, 0.55) }, { v: '7', at: L(4, 0.4) },
        ]} size={70} />
        <TX x={X + 30} y={Y[2] + r2} at={L(5, 0.15)} tex={String.raw`11\div 8\to\text{remainder }3`} size={50} />
        <TX x={X + 760} y={Y[2] + r2} at={L(5, 0.5)} tex={String.raw`n=11:\;10\times12^2=1440=4\times360`} size={50} />
      </TrapCard>
      <TrapCard y={Y[3]} at={L(6, 0.0)} tex={String.raw`\textcolor{#ef4343}{8}=2\times2\times2`}>
        <TX x={X + 30} y={Y[3] + r2} at={L(6, 0.4)} tex={String.raw`\text{only }\pm1\text{ at each gate}`} size={50} />
        {lab(X + 600, Y[3] + cy + 6, '8:', L(7, 0.05))}
        <ChipRow x0={X + 680} y={Y[3] + cy} slots={[{ v: '1', at: L(7, 0.08) }, { v: '7', at: L(7, 0.14) }]} size={70} />
        {lab(X + 900, Y[3] + cy + 6, '9:', L(7, 0.22))}
        <ChipRow x0={X + 980} y={Y[3] + cy} slots={[{ v: '1', at: L(7, 0.25) }, { v: '8', at: L(7, 0.31) }]} size={70} />
        {lab(X + 1220, Y[3] + cy + 6, '5:', L(7, 0.4))}
        <ChipRow x0={X + 1300} y={Y[3] + cy} slots={[{ v: '1', at: L(7, 0.43) }, { v: '4', at: L(7, 0.5) }]} size={70} />
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const flash = f >= L(0, 0.45);
  const pulse = flash ? 1 + 0.06 * Math.max(0, Math.sin((f - L(0, 0.45)) / 3)) * (1 - ease(f, L(0, 0.45), 40)) : 1;
  return (
    <>
      <LB x={960} y={140} w={900} align="center" at={4} size={44} color={C.muted}>was <span style={{ whiteSpace: 'nowrap' }}>n³ + n² − n − 1</span></LB>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 240, display: 'flex', justifyContent: 'center', transform: `scale(${pulse})`, ...fadeUp(f, L(0, 0.05)) }}>
        <Tex tex={flash ? String.raw`n^3\textcolor{#ef4343}{-n^2}-n\textcolor{#ef4343}{+1}` : 'n^3-n^2-n+1'} size={120} />
      </div>
      <TX x={960} y={470} center w={1400} at={L(1, 0.1)} tex={String.raw`1\le n\le 180`} size={80} />
      <LB x={960} y={620} w={1600} align="center" at={L(1, 0.45)} size={64} color={C.ink}>is it divisible by 180?</LB>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const end = L(3, 0.9);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, display: 'flex', justifyContent: 'center', ...fadeUp(f, 4) }}>
        <Tex tex={String.raw`\colorbox{#fff0a8}{$(n-1)^2$}(n+1)`} size={96} />
      </div>
      <TX x={960} y={328} center w={1200} at={L(1, 0.05)} tex={String.raw`180=4\times9\times5`} size={64} />
      <Machine cy={570} gw={200} gh={100} labels={['4', '9', '5']} at={L(1, 0.2)} lines={false} chips={[
        [{ v: '1', at: L(1, 0.5) }, { v: '3', at: L(1, 0.65) }],
        [{ v: '1', at: L(2, 0.3) }, { v: '4', at: L(2, 0.45) }, { v: '7', at: L(2, 0.6) }, { v: '8', at: L(2, 0.82), color: C.amber }],
        [{ v: '1', at: L(3, 0.15) }, { v: '4', at: L(3, 0.3) }],
      ]} chipDy={22} />
      <TX x={960} y={416} center w={1400} at={L(2, 0.1)} tex={String.raw`\text{gate 9: }\;3\mid n-1\;\text{ or }\;9\mid n+1`} size={54} color={C.ink} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 728, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, opacity: ease(f, L(3, 0.55), 10) }}>
        <Tex tex={String.raw`2\times4\times2=`} size={84} />
        <span style={{ display: 'inline-block', opacity: ease(f, end, 6), transform: `scale(${Math.min(1.12, pop(f, end))})` }}><Tex tex="16" size={100} color={C.green} /></span>
      </div>
      <Chime at={end} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(s, i, t);
  const steps = ['Factor', 'Split into gates', 'See where the square lands'];
  const cols = [C.primary, C.violet, C.amber];
  return (
    <>
      {steps.map((t, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 110 + i * 610, top: 300, width: 520, height: 300, borderRadius: 36, background: C.card, border: `8px solid ${cols[i]}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, textAlign: 'center', padding: 24, ...fadeUp(f, L(0, 0.1 + i * 0.25)) }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: cols[i], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.15 }}>{t}</div>
          </div>
          {i < 2 && <LB x={675 + i * 610} y={400} w={90} align="center" at={L(0, 0.2 + i * 0.25)} size={72} color={C.muted}>→</LB>}
        </div>
      ))}
      <SignOff start={at(s, 1, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 360</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>is <Tex tex={EXPR} size={64} /> divisible by 360?</span>,
  ], true),
  'sol1-factor': SolFactor,
  'sol1-split': SolSplit,
  'sol1-eight': SolEight,
  'sol1-five': SolFive,
  'sol1-nine': SolNine,
  'sol1-count': SolCount,
  'sol1-answer': SolAnswer,
  'sol2-prints': SolPrints,
  'sol2-multiply': SolMultiply,
  traps: Traps,
  variant: Variant,
  try2: makePause([
    <span key="a">For how many <Tex tex="n" size={56} /> from 1 to 180</span>,
    <span key="b" style={{ display: 'flex', alignItems: 'center', gap: 18 }}><Tex tex="n^3-n^2-n+1" size={72} /></span>,
    <span key="c">is it divisible by 180?</span>,
  ], false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big expression over a "÷ 360" badge and three empty gates. No pass lists, no factored form, no 32.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="r" style={{ color: C.red }}>24?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26 }}>
      <div style={{ background: C.card, borderRadius: 30, padding: '12px 34px', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>
        <Tex tex={EXPR} size={70} />
      </div>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 80, fontWeight: 900 }}>÷ 360</div>
      <div style={{ display: 'flex', gap: 22 }}>
        {['8', '9', '5'].map((l, i) => (
          <div key={l} style={{ width: 170, height: 150, borderRadius: 30, border: `10px solid ${GATE_COL[i]}`, background: C.card, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, color: GATE_COL[i] }}>{l}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
