import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-tear-off-last-digit';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // stub (M)
const P = C.violet; // last digit (d)
const R = C.red;
const OK = C.green;
const GREY = '#eceef3';
const GREYTXT = '#a0a7b6';
const col = (h: string, s: string) => `{\\color{${h}}${s}}`;
const g = (s: string) => col(G, s);
const p = (s: string) => col(P, s);

// ---------- small building blocks ----------
/** Fades a group in (and out again at `b`); everything inside is positioned on the 1920x1080 frame. */
const Sh: React.FC<{ a: number; b?: number; up?: boolean; children: React.ReactNode }> = ({ a, b, up = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, transform: up ? `translateY(${(1 - ease(f, a, 12)) * 18}px)` : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  );
};

const T: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, weight = 800, w, style, children }) => (
  <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : 'left', fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', lineHeight: 1.2, ...style }}>{children}</div>
);

const TX: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; w?: number }> = ({ x, y, tex, size = 56, color = C.ink, w }) => (
  <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, textAlign: w ? 'center' : 'left', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Box: React.FC<{ x: number; y: number; w: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, border, size = 46, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined }}>
    {children}
  </div>
);

const Chip: React.FC<{ x: number; y: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, color, size = 46, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10 }}>{children}</div>
);

const Ok: React.FC<{ x: number; y: number; s?: number; label?: string; size?: number }> = ({ x, y, s = 54, label, size = 44 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', color: OK }}>
    <svg width={s} height={s} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    {label}
  </div>
);
const No: React.FC<{ x: number; y: number; s?: number; label?: string; size?: number }> = ({ x, y, s = 54, label, size = 44 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', color: R }}>
    <svg width={s} height={s} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={R} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
    {label}
  </div>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const VALS = ['990', '1008', '1022', '1030', '1080'];
/** Choice chips; C turns green from frame `hl`. */
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number; size?: number; w?: number }> = ({ x, y, start, hl, size = 46, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: 18, width: w }}>
      {VALS.map((v, i) => {
        const on = hl !== undefined && i === 2 && f >= hl;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {on ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the Ticket (brief: 560 x 240, tear line at x = 380, digits 130 px) ----------
const EDGE = (a: number, n = 12) => range(n + 1).map((i) => [380 + (i % 2 ? -a : a), (i * 240) / n] as const);
/** M = stub (green), d = last digit (purple). `t` 0..1 tears the right part off (70 px right, 8 deg). d undefined = one whole "N". */
const Ticket: React.FC<{ x: number; y: number; s?: number; m: string; d?: string; t?: number; ring?: string; o?: number; jag?: boolean; tilt?: number; fs?: number }> = ({ x, y, s = 1, m, d, t = 0, ring, o = 1, jag = false, tilt = 0, fs = 130 }) => {
  const sw = Math.max(4, 3 / s);
  const e = EDGE(jag ? 9 : 0);
  const stroke = ring ?? '#c9cedb';
  const left = `M28 0 ${e.map(([ex, ey]) => `L${ex} ${ey}`).join(' ')} L28 240 Q0 240 0 212 L0 28 Q0 0 28 0 Z`;
  const right = `M${e[0][0]} 0 L532 0 Q560 0 560 28 L560 212 Q560 240 532 240 ${[...e].reverse().map(([ex, ey]) => `L${ex} ${ey}`).join(' ')} Z`;
  const whole = d === undefined;
  return (
    <svg width={560 * s} height={240 * s} viewBox="0 0 560 240" style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: o, filter: 'drop-shadow(0 6px 10px rgba(30,40,80,0.12))', transform: tilt ? `rotate(${tilt}deg)` : undefined }}>
      {whole ? (
        <>
          <rect x={0} y={0} width={560} height={240} rx={28} fill="#fff" stroke={stroke} strokeWidth={sw} />
          <text x={280} y={124} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={130} fill={P}>{m}</text>
        </>
      ) : (
        <>
          <path d={left} fill="#fff" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
          <text x={360} y={124} textAnchor="end" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={G}>{m}</text>
          <line x1={380} y1={14} x2={380} y2={226} stroke="#aab0c0" strokeWidth={sw} strokeDasharray="14 12" opacity={1 - t} />
          <g transform={`translate(${70 * t} 0) rotate(${8 * t} 380 240)`}>
            <path d={right} fill="#fff" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
            <text x={400} y={124} textAnchor="start" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={fs} fill={P}>{d}</text>
          </g>
        </>
      )}
    </svg>
  );
};
const SM = 0.36; // small ticket (about 200 x 86)
const SMW = 560 * SM;

// ---------- List9 (brief: rows 1-9, row pitch 72, first row centre y 200; cells x = 250 + 78k) ----------
const WINS = (m: number) => range(10).filter((d) => d % m === 0);
const ListGrid: React.FC<{ ox: number; oy: number; s: number; gridA: number; rowA: (m: number) => number; cntA: (m: number) => number; hdr?: boolean; ring?: { m: number; d: number; a: number; b: number } }> = ({ ox, oy, s, gridA, rowA, cntA, hdr, ring }) => {
  const f = useCurrentFrame();
  const X = (x: number) => ox + s * (x - 130);
  const Y = (y: number) => oy + s * (y - 200);
  const ga = ease(f, gridA, 12);
  return (
    <>
      <Stage>
        {range(9).map((i) => {
          const m = i + 1;
          const y = 200 + 72 * i;
          const wins = WINS(m);
          return (
            <g key={m} opacity={ga}>
              <text x={X(130)} y={Y(y)} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={56 * s} fill={G}>{m}</text>
              {range(10).map((k) => {
                const win = wins.includes(k);
                const w = win ? ease(f, rowA(m) + k * 2, 8) : 0;
                const cx = X(250 + 78 * k);
                const cy = Y(y);
                const sz = 66 * s;
                return (
                  <g key={k}>
                    <rect x={cx - sz / 2} y={cy - sz / 2} width={sz} height={sz} rx={12 * s} fill={GREY} />
                    <rect x={cx - sz / 2} y={cy - sz / 2} width={sz} height={sz} rx={12 * s} fill={G} opacity={w} />
                    <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={48 * s} fill={w > 0.5 ? '#fff' : GREYTXT}>{k}</text>
                  </g>
                );
              })}
            </g>
          );
        })}
        {ring && ease(f, ring.a, 8) * (1 - ease(f, ring.b, 8)) > 0 && (
          <rect x={X(250 + 78 * ring.d) - 42 * s} y={Y(200 + 72 * (ring.m - 1)) - 42 * s} width={84 * s} height={84 * s} rx={16 * s} fill="none" stroke={P} strokeWidth={8} opacity={ease(f, ring.a, 8) * (1 - ease(f, ring.b, 8))} />
        )}
      </Stage>
      {range(9).map((i) => {
        const m = i + 1;
        const a = ease(f, cntA(m), 8);
        return a <= 0 ? null : (
          <div key={m} style={{ position: 'absolute', left: X(1070) - 60, top: Y(200 + 72 * i) - 34 * s, width: 120, textAlign: 'center', fontSize: 56 * s, fontWeight: 900, color: G, opacity: a }}>
            {WINS(m).length}
          </div>
        );
      })}
      {hdr && (
        <>
          <T x={X(130)} y={Y(200) - 78} size={40} color={G} w={200}>stub</T>
          <T x={X(250 + 78 * 4.5)} y={Y(200) - 78} size={40} color={P} w={500}>last digit →</T>
          <div style={{ position: 'absolute', left: X(1070) - 100, top: Y(200) - 78, width: 200, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ga }}>winners</div>
        </>
      )}
    </>
  );
};

// ---------- DivTable (brief: digits 1-9 at x = 180 + 195(k-1), divisors from y 300 pitch 80, count y 660) ----------
const DIV = [[1], [1, 2], [1, 3], [1, 2, 4], [1, 5], [1, 2, 3, 6], [1, 7], [1, 2, 4, 8], [1, 3, 9]];
const DivTable: React.FC<{ s?: number; ox?: number; oy?: number; heads?: boolean; headA?: number; pulse?: (k: number) => number; colA: (k: number) => number; cntA: (k: number) => number; enl?: number }> = ({ s = 1, ox = 180, oy = 200, heads = true, headA = 0, pulse, colA, cntA, enl = 0 }) => {
  const f = useCurrentFrame();
  const X = (k: number) => ox + s * 195 * (k - 1);
  return (
    <>
      {range(9).map((i) => {
        const k = i + 1;
        const pl = pulse ? pulse(k) : 0;
        const big = k === 6 ? enl : 0;
        return (
          <div key={k}>
            {heads && (
              <div style={{ position: 'absolute', left: X(k) - 60, top: oy - 40 * s, width: 120, textAlign: 'center', fontSize: 64 * s * (1 + 0.35 * pl), fontWeight: 900, color: P, opacity: ease(f, headA, 10), lineHeight: 1.2 }}>{k}</div>
            )}
            {DIV[i].map((dv, j) => {
              const a = ease(f, colA(k) + j * 7, 8);
              return a <= 0 ? null : (
                <div key={j} style={{ position: 'absolute', left: X(k) - 60, top: oy + s * (100 + 80 * j) - 30 * s * (1 + 0.35 * big), width: 120, textAlign: 'center', fontSize: (48 + 16 * big) * Math.max(s, 1), fontWeight: 900, color: G, opacity: a, lineHeight: 1.2 }}>{dv}</div>
              );
            })}
            <div style={{ position: 'absolute', left: X(k) - 60, top: oy + s * 440, width: 120, textAlign: 'center', fontSize: 56 * Math.max(s, 1), fontWeight: 900, color: C.ink, opacity: ease(f, cntA(k), 8), lineHeight: 1.2 }}>{DIV[i].length}</div>
          </div>
        );
      })}
    </>
  );
};

const win = (f: number, a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tear = ease(f, c(0, 0.35), 14);
  return (
    <>
      <Ticket x={640} y={190} s={1} m="36" d="5" t={tear} />
      <Sh a={c(1, 0.1)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center', fontSize: 96, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ color: G }}>36</span> divides 365<span style={{ color: P }}>?</span>
        </div>
      </Sh>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const tear = ease(f, c(1, 0.35), 14);
  return (
    <>
      <Box x={120} y={110} w={1680} size={50}>
        For how many integers N <Mark on={c(0, 0.3)}>from 10 to 9999</Mark> is N <Mark on={c(2, 0.3)}>divisible by the number formed</Mark> by <Mark on={c(1, 0.3)}>deleting its units digit</Mark>? (Deleting the units digit of 365 gives 36.)
      </Box>
      <Ticket x={150} y={430} s={0.5} m="36" d="5" t={tear} />
      <Sh a={c(1, 0.5)}>
        <TX x={520} y={430} tex={`365\\;\\to\\;${g('36')}`} size={72} />
      </Sh>
      <ChoiceRow x={120} y={700} size={52} start={(i) => (i < 3 ? c(3, 0.15 + 0.3 * i) : c(4, 0.15 + 0.3 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sh a={4}>
        <Ticket x={130} y={150} s={0.7} m="36" d="5" t={ease(f, c(0, 0.15), 14)} />
        <TX x={130} y={360} tex={`365=10\\times${g('36')}+${p('5')}`} size={60} />
      </Sh>
      <Sh a={c(0, 0.6)}>
        <No x={130} y={470} label="5 left over" size={50} />
      </Sh>
      <Sh a={c(1, 0.0)}>
        <Ticket x={1010} y={150} s={0.7} m="4" d="8" t={ease(f, c(1, 0.12), 14)} />
        <TX x={1010} y={360} tex={`${g('4')}\\times12=48`} size={60} />
      </Sh>
      <Sh a={c(1, 0.7)}>
        <Ok x={1010} y={470} label="winner" size={50} />
      </Sh>
      <Sh a={c(2, 0.1)}>
        <Chip x={360} y={640} color={P} size={54}>Count ALL the winners from 10 to 9999</Chip>
      </Sh>
    </>
  );
};

const QCard: React.FC<{ y: number; text: React.ReactNode; size?: number }> = ({ y, text, size = 50 }) => (
  <div style={{ position: 'absolute', left: 120, top: y, width: 1680, textAlign: 'center', fontSize: size, fontWeight: 800 }}>{text}</div>
);

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ ...fadeUp(f, 4) }}>
        <QCard y={125} size={48} text="For how many integers N from 10 to 9999 is N divisible by the number formed by deleting its units digit?" />
      </div>
      <ChoiceRow x={180} y={265} size={50} start={(i) => 10 + 3 * i} />
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
    </>
  );
};

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const BX = 300; // bar x0
  return (
    <>
      <Sh a={4} b={c(2, 0.05)}>
        <Ticket x={200} y={250} s={1} m="36" d="5" />
        <div style={{ position: 'absolute', left: 220, top: 510, width: 340, height: 14, borderBottom: `8px solid ${G}`, borderLeft: `8px solid ${G}`, borderRight: `8px solid ${G}`, borderRadius: '0 0 12px 12px', opacity: ease(f, c(0, 0.2), 10) }} />
        <T x={390} y={540} size={52} color={G} w={340} style={{ opacity: ease(f, c(0, 0.25), 10) }}>tens</T>
        <div style={{ position: 'absolute', left: 600, top: 510, width: 140, height: 14, borderBottom: `8px solid ${P}`, borderLeft: `8px solid ${P}`, borderRight: `8px solid ${P}`, borderRadius: '0 0 12px 12px', opacity: ease(f, c(0, 0.5), 10) }} />
        <T x={670} y={540} size={52} color={P} w={300} style={{ opacity: ease(f, c(0, 0.55), 10) }}>last digit</T>
        <TX x={900} y={300} tex={`365=${g('36')}\\text{ tens}+${p('5')}`} size={64} />
        <Sh a={c(1, 0.62)}>
          <Chip x={290} y={170} color={G} size={44}>stub</Chip>
        </Sh>
      </Sh>
      {/* ten blocks of 36 */}
      <Sh a={c(2, 0.0)} b={c(4, 0.0)}>
        {range(10).map((i) => (
          <div key={i} style={{ position: 'absolute', left: BX + 100 * i + 160, top: 300, width: 96, height: 80, boxSizing: 'border-box', borderRadius: 14, background: G, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c(2, 0.04 * i), 8) }}>36</div>
        ))}
        <Sh a={c(2, 0.45)}>
          <div style={{ position: 'absolute', left: BX + 160, top: 400, width: 996, height: 22, borderLeft: `8px solid ${G}`, borderRight: `8px solid ${G}`, borderBottom: `8px solid ${G}`, borderRadius: '0 0 14px 14px', boxSizing: 'border-box' }} />
          <TX x={BX + 160 + 500} y={440} tex={`10\\times${g('36')}=360`} size={64} w={900} />
        </Sh>
        <Sh a={c(2, 0.7)} b={c(3, 0.0)}>
          <Ok x={BX + 160 + 500 - 270} y={560} label="36 divides 360" size={52} />
        </Sh>
        {/* the purple 5 at the end of the bar (c3 keeps the green bar faded back) */}
      </Sh>
      <Sh a={c(3, 0.0)} b={c(4, 0.0)}>
        <div style={{ position: 'absolute', left: BX + 160 + 1000, top: 300, width: 70, height: 80, borderRadius: 14, background: P, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>5</div>
      </Sh>
      <Sh a={c(3, 0.0)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg, opacity: 0.0 }} />
      </Sh>
      <Sh a={c(3, 0.12)} b={c(4, 0.0)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={`N=10\\times${g('\\text{stub}')}+`} size={60} />
          <span style={{ borderRadius: 20, padding: '0 14px', marginLeft: 8, boxShadow: `0 0 ${24 + 16 * Math.sin(f / 5)}px ${P}` }}><Tex tex={p('\\text{last digit}')} size={60} /></span>
        </div>
      </Sh>
      <Sh a={c(3, 0.35)}>
        <Box x={330} y={130} w={1260} border={G} size={50}>
          <b style={{ color: OK }}>WIN</b> = the <span style={{ color: G }}>stub</span> divides the <span style={{ color: P }}>last digit</span>
        </Box>
      </Sh>
      <Sh a={c(4, 0.1)}>
        <Ticket x={240} y={380} s={0.8} m="36" d="0" />
        <TX x={960} y={420} tex={`${p('0')}=0\\times${g('36')}`} size={72} />
        <Ok x={960} y={540} label="wins: nothing is left over" size={50} />
      </Sh>
    </>
  );
};

const STRIP0 = 160, STRIP1 = 1760;
const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const slots: { m: string; d: string; x: number }[] = [
    { m: '10', d: '0', x: 120 }, { m: '11', d: '0', x: 365 }, { m: '12', d: '0', x: 610 }, { m: '36', d: '0', x: 1100 }, { m: '999', d: '0', x: 1590 },
  ];
  const stubs = ['100', '110', '120', '360', '9990'];
  return (
    <>
      <Sh a={4} b={c(2, 0.0)}>
        <div style={{ position: 'absolute', left: STRIP0, top: 240, width: STRIP1 - STRIP0, height: 20, borderRadius: 10, background: C.line }} />
        <T x={STRIP0} y={170} size={48} w={200}>100</T>
        <T x={STRIP1} y={170} size={48} w={200}>9999</T>
        <T x={960} y={175} size={40} color={C.muted} w={600}>big tickets</T>
        <Ticket x={240} y={320} s={SM} m="10" d="0" />
        <Ticket x={860} y={320} s={SM} m="36" d="5" />
        <Ticket x={1440} y={320} s={SM} m="999" d="9" />
        <Sh a={c(0, 0.45)}>
          <Chip x={330} y={500} color={G} size={52}>stub ≥ 10</Chip>
        </Sh>
        <Sh a={c(1, 0.1)}>
          <Chip x={960} y={500} color={P} size={52}>last digit ≤ 9</Chip>
        </Sh>
      </Sh>
      {/* L2: true scale, 10 px per unit */}
      <Sh a={c(2, 0.0)} b={c(3, 0.0)}>
        <div style={{ position: 'absolute', left: 300, top: 220, width: 360, height: 90, borderRadius: 16, background: G, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>36</div>
        <div style={{ position: 'absolute', left: 740, top: 220, width: 90, height: 90, boxSizing: 'border-box', borderRadius: 16, border: `6px dashed ${P}` }} />
        <div style={{ position: 'absolute', left: 740, top: 220, width: 50, height: 90, borderRadius: '16px 0 0 16px', background: P, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c(2, 0.15), 8) }}>5</div>
        <T x={785} y={330} size={40} color={P} w={300}>room for 9 at most</T>
        <Sh a={c(2, 0.4)}>
          <No x={930} y={235} label="the stub does not fit" size={48} />
        </Sh>
        {range(10).map((k) => (
          <Sh key={k} a={c(2, 0.55 + 0.03 * k)}>
            <div style={{ position: 'absolute', left: 260 + 130 * k, top: 450, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 18, background: k === 0 ? OK : C.card, border: `6px solid ${k === 0 ? OK : R}`, color: k === 0 ? '#fff' : R, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
            <div style={{ position: 'absolute', left: 260 + 130 * k + 20, top: 565, fontSize: 52, fontWeight: 900, color: k === 0 ? OK : R, width: 60, textAlign: 'center' }}>{k === 0 ? '✓' : '✗'}</div>
          </Sh>
        ))}
        <Sh a={c(2, 0.9)}>
          <T x={960} y={680} size={48} color={C.muted} w={1500}>only a last digit of 0 can work</T>
        </Sh>
      </Sh>
      {/* L3: one ticket per stub */}
      <Sh a={c(3, 0.0)} b={c(4, 0.0)}>
        {slots.map((s, i) => (
          <Sh key={i} a={c(3, 0.06 + 0.13 * i)}>
            <Ticket x={s.x} y={200} s={0.4} m={s.m} d={s.d} />
            <Ok x={s.x + 224 * 0.5 - 27} y={310} s={54} />
            <T x={s.x + 112} y={375} size={44} color={C.ink} w={240}>{stubs[i]}</T>
          </Sh>
        ))}
        <Sh a={c(3, 0.12)}><T x={950} y={228} size={72} color={C.muted} w={120}>…</T></Sh>
        <Sh a={c(3, 0.45)}><T x={1440} y={228} size={72} color={C.muted} w={120}>…</T></Sh>
        <Sh a={c(3, 0.6)}>
          <TX x={960} y={480} tex={`\\text{stubs: }${g('10,\\ 11,\\ 12,\\ \\dots,\\ 36,\\ \\dots,\\ 999')}`} size={56} w={1500} />
        </Sh>
        <Sh a={c(3, 0.8)}>
          <Chip x={560} y={620} color={OK} size={52}>one winner for each stub</Chip>
        </Sh>
      </Sh>
      {/* L4/L5: 999 - 9 = 990 */}
      <Sh a={c(4, 0.0)}>
        <T x={STRIP0} y={150} size={44} color={C.muted}>stubs 1 to 999</T>
        <div style={{ position: 'absolute', left: STRIP0, top: 230, width: STRIP1 - STRIP0, height: 100, borderRadius: 18, background: G, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>10 … 999</div>
        <div style={{ position: 'absolute', left: STRIP0 - 20, top: 210, width: 110, height: 140, borderRadius: 18, background: R, opacity: ease(f, c(4, 0.3), 10) }} />
        <div style={{ position: 'absolute', left: STRIP0 - 20, top: 210, width: 110, height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900, opacity: ease(f, c(4, 0.3), 10) }}>1–9</div>
        <T x={STRIP0 + 35} y={360} size={44} color={R} w={300} style={{ opacity: ease(f, c(4, 0.35), 10) }}>out ✗</T>
        <div style={{ position: 'absolute', left: 560, top: 500, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, c(4, 0.5), 10) }}>
          <Tex tex={`${g('999')}-${col(R, '9')}`} size={110} />
          <div style={{ opacity: ease(f, c(5, 0.15), 10) }}><Tex tex={'\\;=\\;990'} size={110} /></div>
        </div>
        <Sh a={c(5, 0.35)}>
          <Chip x={700} y={700} color={G} size={56}>990 big winners</Chip>
        </Sh>
      </Sh>
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const rowStart = (m: number) => {
    if (m === 1) return c(1, 0.1);
    if (m === 2) return c(2, 0.15);
    if (m === 3) return c(3, 0.0);
    if (m === 4) return c(3, 0.55);
    return c(4, 0.05 + 0.18 * (m - 5));
  };
  const cntStart = (m: number) => rowStart(m) + (m <= 4 ? 40 : 30);
  return (
    <>
      <ListGrid ox={130} oy={225} s={0.96} gridA={4} rowA={rowStart} cntA={cntStart} hdr ring={{ m: 4, d: 8, a: c(0, 0.6), b: c(1, 0.0) }} />
      <Sh a={c(0, 0.45)} b={c(1, 0.0)}>
        <Ticket x={1250} y={300} s={0.6} m="4" d="8" />
        <T x={1250} y={460} size={48} color={C.ink}>row 4, cell 8 is ticket 48</T>
      </Sh>
      <Sh a={c(5, 0.3)}>
        <TX x={1190} y={230} tex={'10+5+4+3+5\\times2'} size={48} />
        <TX x={1190} y={320} tex={'=\\ 32'} size={72} />
      </Sh>
      <Sh a={c(6, 0.0)}>
        <TX x={1190} y={460} tex={`${g('990')}+32\\phantom{=1022}`} size={72} />
        <Sh a={c(6, 0.4)} up={false}>
          <TX x={1190} y={460} tex={'\\phantom{990+32}=1022'} size={72} />
        </Sh>
        <ChoiceRow x={1200} y={600} size={40} w={680} start={() => c(6, 0.0)} hl={c(6, 0.85)} />
      </Sh>
      <Chime start={c(6, 1.0)} />
      <Confetti x={1500} y={400} start={c(6, 1.0)} seed={7} />
    </>
  );
};

const Bin: React.FC<{ x: number; k: number; hl?: boolean; size?: number; o?: number }> = ({ x, k, hl, size = 80, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 70, top: 140, width: 140, height: 120, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `${hl ? 8 : 5}px solid ${hl ? P : C.line}`, color: P, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>{k}</div>
);

const SolZero: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const items = [{ m: '1', d: '0', x: 100 }, { m: '2', d: '0', x: 400 }, { m: '3', d: '0', x: 700 }, { m: '999', d: '0', x: 1300 }];
  return (
    <>
      {range(10).map((k) => (
        <div key={k} style={fadeUp(f, c(0, 0.1 + 0.07 * k), 10)}>
          <Bin x={150 + 170 * k} k={k} hl={k === 0 && f >= c(1, 0.0)} />
        </div>
      ))}
      <Sh a={c(1, 0.1)}>
        {items.map((it, i) => (
          <Sh key={i} a={c(1, 0.12 + 0.1 * i)}>
            <Ticket x={it.x} y={400} s={SM} m={it.m} d={it.d} />
            <Ok x={it.x + SMW / 2 - 27} y={500} />
          </Sh>
        ))}
        <T x={1000} y={400} size={72} color={C.muted} w={120}>…</T>
        <Sh a={c(1, 0.55)}>
          <TX x={960} y={620} tex={`\\text{stubs: }${g('1,\\ 2,\\ 3,\\ \\dots,\\ 999')}`} size={60} w={1500} />
        </Sh>
      </Sh>
      <Sh a={c(2, 0.2)}>
        <Chip x={80} y={275} color={OK} size={56}>999</Chip>
      </Sh>
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const e = ease(f, c(0, 0.3), 24);
  const hx = (k: number) => 150 + 170 * k + (180 + 195 * (k - 1) - (150 + 170 * k)) * e;
  const enl = win(f, c(1, 0.4), c(5, 0.0));
  const pulseFn = (k: number) => {
    const s0 = c(3, 0.05 + 0.09 * (k - 1));
    return ease(f, s0, 8) * (1 - ease(f, s0 + 10, 10));
  };
  const colA = (k: number) => (k === 6 ? c(1, 0.55) : k === 1 ? c(4, 0.1) : k <= 3 ? c(4, 0.3) : k === 4 ? c(4, 0.55) : k === 5 ? c(4, 0.8) : k === 7 ? c(5, 0.3) : k === 8 ? c(5, 0.5) : c(5, 0.7));
  const cntA = (k: number) => (k <= 5 ? colA(k) + 22 : k === 6 ? c(5, 0.08) : colA(k) + 22);
  const tickets = [{ m: '1', t: '6=1\\times6', x: 200 }, { m: '2', t: '6=2\\times3', x: 530 }, { m: '3', t: '6=3\\times2', x: 860 }, { m: '6', t: '6=6\\times1', x: 1190 }];
  return (
    <>
      {/* bins -> digit heads */}
      <div style={{ opacity: 1 - ease(f, c(0, 0.0), 10) * 0 }}>
        {range(9).map((i) => {
          const k = i + 1;
          const sz = 80 - 16 * e;
          return (
            <div key={k} style={{ position: 'absolute', left: hx(k) - 70, top: 140, width: 140, height: 120, boxSizing: 'border-box', borderRadius: 24, background: `rgba(255,255,255,${1 - e})`, border: `5px solid rgba(227,230,238,${1 - e})`, color: P, fontSize: sz * (1 + 0.35 * pulseFn(k)), fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
          );
        })}
      </div>
      <Bin x={150} k={0} o={1 - ease(f, c(0, 0.0), 14)} />
      <Sh a={c(0, 0.3)} b={c(1, 0.0)}>
        <Chip x={420} y={720} color={G} size={52}>stub = a divisor of the last digit</Chip>
      </Sh>
      <DivTable heads={false} colA={colA} cntA={cntA} enl={enl} />
      <Sh a={c(2, 0.0)} b={c(3, 0.0)}>
        {tickets.map((t, i) => (
          <Sh key={i} a={c(2, 0.1 + 0.2 * i)}>
            <Ticket x={t.x} y={600} s={SM} m={`${t.m}`} d="6" />
            <TX x={t.x + SMW / 2} y={700} tex={t.t.replace(/^6=(\d)\\times(\d)$/, (_, a, b) => `6=${col(G, a)}\\times${b}`)} size={48} w={300} />
            <Ok x={t.x + SMW / 2 - 27} y={785} />
          </Sh>
        ))}
      </Sh>
      <Sh a={c(5, 0.85)} b={c(6, 0.0)}>
        <TX x={960} y={745} tex={'1+2+2+3+2+4+2+4+3=23'} size={60} w={1400} />
      </Sh>
      {/* L6: the answer */}
      <Sh a={c(6, 0.0)}>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <TX x={960} y={180} tex={`999+23=${g('1022')}`} size={120} w={1700} />
        <Box x={170} y={400} w={1580} size={44}>same tickets: 990 + 9 = 999 end in 0, 32 − 9 = 23 don’t</Box>
      </Sh>
      <Chime start={c(6, 0.9)} />
      <Sh a={c(7, 0.1)}>
        <Box x={170} y={600} w={760} border={G} size={46}><b style={{ color: G }}>1:</b> size rules out most cases</Box>
      </Sh>
      <Sh a={c(7, 0.5)}>
        <Box x={990} y={600} w={760} border={P} size={46}><b style={{ color: P }}>2:</b> list the divisors</Box>
      </Sh>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; tex: string; note?: string; y?: number }> = ({ letter, tex, note, y = 110 }) => (
  <div style={{ position: 'absolute', left: 120, top: y, width: 1680, height: 120, boxSizing: 'border-box', background: C.card, border: `7px solid ${R}`, borderRadius: 28, display: 'flex', alignItems: 'center', gap: 36, padding: '0 36px' }}>
    <div style={{ width: 76, height: 76, borderRadius: '50%', background: R, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <Tex tex={tex} size={64} />
    {note && <div style={{ fontSize: 46, fontWeight: 800, color: R, whiteSpace: 'nowrap' }}>{note}</div>}
  </div>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const row1 = ['10', '20', '30', '40', '50', '60', '70', '80', '90'];
  const row2 = ['11', '22', '33', '44', '55', '66', '77', '88', '99'];
  const stubOf = (n: string) => ({ m: n.slice(0, 1), d: n.slice(1) });
  const SMS = 0.3;
  const PX = (i: number) => 120 + 185 * i;
  return (
    <>
      <Sh a={4} b={c(1, 0.0)}>
        <TrapCard letter="A" tex={`${g('990')}+0`} note="small tickets skipped" />
      </Sh>
      <Sh a={c(1, 0.0)} b={c(3, 0.0)}>
        <TrapCard letter="B" tex={`990+18=1008`} />
        {row1.map((n, i) => (
          <Sh key={n} a={c(1, 0.25 + 0.04 * i)}>
            <Ticket x={PX(i)} y={290} s={SMS} fs={160} m={stubOf(n).m} d={stubOf(n).d} ring={n === '40' ? OK : undefined} />
            {n === '40' && <Ok x={PX(i) + 56 * 1.5 - 20} y={372} s={40} />}
          </Sh>
        ))}
        {row2.map((n, i) => (
          <Sh key={n} a={c(1, 0.55 + 0.04 * i)}>
            <Ticket x={PX(i)} y={450} s={SMS} fs={160} m={stubOf(n).m} d={stubOf(n).d} ring={n === '44' ? OK : undefined} />
            {n === '44' && <Ok x={PX(i) + 56 * 1.5 - 20} y={532} s={40} />}
          </Sh>
        ))}
        <Sh a={c(2, 0.0)}>
          <TX x={960} y={600} tex={'9+9=18'} size={64} w={600} />
        </Sh>
        {['12', '24', '48'].map((n, i) => (
          <Sh key={n} a={c(2, 0.35 + 0.18 * i)}>
            <Ticket x={PX(i + 3) } y={700} s={SMS} fs={160} m={stubOf(n).m} d={stubOf(n).d} ring={OK} />
            <Ok x={PX(i + 3) + 56 * 1.5 - 20} y={782} s={40} />
          </Sh>
        ))}
        <Sh a={c(2, 0.35)}>
          <T x={PX(0)} y={716} size={44} color={C.muted}>also win:</T>
        </Sh>
      </Sh>
      <Sh a={c(3, 0.0)} b={c(4, 0.0)}>
        <TrapCard letter="D" tex={`990+40=1030`} />
        <ListGrid ox={170} oy={265} s={0.92} gridA={c(3, 0.0)} rowA={() => c(3, 0.0)} cntA={() => c(3, 0.0)} />
        <Sh a={c(3, 0.45)}>
          <T x={1150} y={360} size={64} color={R}>32, not 40</T>
        </Sh>
      </Sh>
      <Sh a={c(4, 0.0)} b={c(5, 0.0)}>
        <TrapCard letter="E" tex={`990+90=1080`} note="all 90 two-digit tickets" />
        {['10', '11', '12', '13'].map((n, i) => (
          <Ticket key={n} x={200 + 300 * i} y={330} s={SM} m={stubOf(n).m} d={stubOf(n).d} />
        ))}
        <T x={1340} y={330} size={64} color={C.muted}>… 99</T>
        <T x={960} y={470} size={48} w={1400} color={R}>90 tickets, but not every one wins</T>
      </Sh>
      <Sh a={c(5, 0.0)}>
        <div style={{ position: 'absolute', left: 0, top: 0, right: 0 }}>
          <Ticket x={200} y={200} s={0.8} m="2" d="3" t={ease(f, c(5, 0.1), 14)} />
        </div>
        <TX x={800} y={210} tex={`${g('2')}\\times11=22`} size={72} />
        <No x={800} y={330} label="1 left over" size={52} />
        <TX x={800} y={450} tex={`${g('2')}\\nmid${p('3')}`} size={72} />
        <T x={800} y={560} size={48} color={C.ink}>2 does not divide 3</T>
      </Sh>
    </>
  );
};

const VCard: React.FC<{ f?: number; mk?: number[] }> = ({ mk = [-1, -1] }) => (
  <Box x={120} y={110} w={1680} size={50}>
    For how many integers N <Mark on={mk[0]}>from 10 to 2026</Mark> is N divisible by the number formed by <Mark on={mk[1]}>deleting its units digit</Mark>?
  </Box>
);

const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard mk={[c(0, 0.3), c(1, 0.2)]} />
      <Ticket x={680} y={420} s={1} m="N" />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard mk={[-1, -1]} />
    <Countdown scene={scene} seconds={5} x={960} y={650} tick={TICK} />
  </>
);

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vcol = (k: number) => c(2, 0.02 + 0.03 * k);
  return (
    <>
      <Sh a={4} b={c(2, 0.0)}>
        {[{ m: '1', d: '0', x: 120 }, { m: '2', d: '0', x: 420 }, { m: '3', d: '0', x: 720 }].map((t, i) => (
          <Sh key={i} a={c(0, 0.1 + 0.08 * i)}>
            <Ticket x={t.x} y={150} s={SM} m={t.m} d={t.d} />
          </Sh>
        ))}
        <T x={1040} y={150} size={72} color={C.muted} w={120}>…</T>
        <Sh a={c(0, 0.4)}>
          <Ticket x={1200} y={150} s={SM * 1.3} m="202" d="0" t={ease(f, c(0, 0.45), 14)} ring={G} />
          <T x={1260} y={270} size={44} color={G} w={300}>stub 202</T>
        </Sh>
        <Sh a={c(0, 0.6)}>
          <T x={960} y={340} size={44} color={C.muted} w={1700}>2021 to 2026: stub 202 is too big for digits 1 to 6</T>
        </Sh>
        <Sh a={c(1, 0.0)}>
          <TX x={960} y={470} tex={`${g('1,\\ 2,\\ 3,\\ \\dots,\\ 202')}`} size={72} w={1500} />
        </Sh>
        <Sh a={c(1, 0.55)}>
          <Chip x={700} y={640} color={OK} size={64}>202 winners</Chip>
        </Sh>
      </Sh>
      <Sh a={c(2, 0.0)} b={c(3, 0.0)}>
        <DivTable s={0.8} ox={260} oy={200} headA={c(2, 0.0)} colA={vcol} cntA={(k) => vcol(k) + 14} />
        <Sh a={c(2, 0.6)}>
          <TX x={1700} y={420} tex={`${g('23')}`} size={110} w={300} />
        </Sh>
        <Sh a={c(2, 0.7)}>
          <T x={960} y={690} size={46} color={C.muted} w={1700}>all of them are under 100</T>
        </Sh>
      </Sh>
      <Sh a={c(3, 0.0)}>
        <TX x={960} y={300} tex={`${g('202')}+23\\phantom{=225}`} size={150} w={1700} />
        <Sh a={c(3, 0.5)} up={false}>
          <TX x={960} y={300} tex={`\\phantom{202+23}=${p('225')}`} size={150} w={1700} />
        </Sh>
      </Sh>
      <Chime start={c(3, 0.92)} />
      <Confetti x={960} y={380} start={c(3, 0.92)} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sh a={4} b={c(1, 0.0)}>
        <Ticket x={200} y={350} s={1} m="36" d="5" />
        <div style={{ position: 'absolute', left: 200, top: 190, display: 'flex', gap: 6, opacity: ease(f, c(0, 0.15), 10) }}>
          {range(10).map((i) => (
            <div key={i} style={{ width: 80, height: 72, borderRadius: 12, background: G, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>36</div>
          ))}
        </div>
        <Chip x={1120} y={195} color={OK} size={44}>10 stubs: always OK ✓</Chip>
        <Sh a={c(0, 0.5)}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d="M 380 620 Q 530 720 680 620" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" />
            <path d="M 664 640 L 682 618 L 654 610" fill="none" stroke={G} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <T x={530} y={720} size={48} color={C.ink} w={500}>must divide</T>
        </Sh>
      </Sh>
      <Sh a={c(1, 0.0)}>
        <Chip x={420} y={250} color={P} size={60}>stub ≥ 10 → last digit 0</Chip>
        <Ticket x={680} y={420} s={0.8} m="36" d="0" />
        <Ok x={780} y={640} label="wins" size={52} />
      </Sh>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': SolSplit,
  'sol1-big': SolBig,
  'sol1-small': SolSmall,
  'sol2-zero': SolZero,
  'sol2-rest': SolRest,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Lucky Ticket?", the big 365 ticket with the 5 torn off. No answer, no check or cross.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Lucky', <span key="t">Ticket<span style={{ color: C.red }}>?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 420, transform: 'rotate(-5deg)' }}>
      <Ticket x={10} y={90} s={1.02} m="36" d="5" t={1} jag />
    </div>
  </ThumbFrame>
);

export type { Scene };

