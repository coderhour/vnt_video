import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { C } from '../../lib/theme';
import { Chip, Hl, Lbl, NEVER, Svg, TexRow, lerp, win } from '../2026-12-22-candies-empty-hands/parts';

export { Chip, Hl, Lbl, NEVER, Svg, TexRow, lerp, win };
export const SLUG = '2026-12-25-candies-and-lollipops';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const KC = ['#0cc281', '#7b61ff', '#2f8fe0'];
export const NM = ['Mia', 'Leo', 'Sam'];
export const PINK = '#f06ba8';
export const AMBER = '#f59e0b';
export const RED = C.red;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tA = (s: string) => `{\\color{#f59e0b}${s}}`;
export const tP = (s: string) => `{\\color{#f06ba8}${s}}`;

// ------------------------------------------------------------ items
export const CandyI: React.FC<{ x: number; y: number; s?: number; op?: number; rot?: number }> = ({ x, y, s = 1, op = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
    <path d="M-12 0 L-24 -11 L-24 11 Z M12 0 L24 -11 L24 11 Z" fill={PINK} stroke="#c2417f" strokeWidth={2.5} strokeLinejoin="round" />
    <ellipse rx={15} ry={13} fill={PINK} stroke="#c2417f" strokeWidth={2.5} />
    <path d="M-7 -4 Q0 -9 7 -4" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);
export const LolliI: React.FC<{ x: number; y: number; s?: number; op?: number }> = ({ x, y, s = 1, op = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
    <path d="M0 8 L0 30" stroke="#b97f00" strokeWidth={5} strokeLinecap="round" />
    <circle r={20} cy={-4} fill={AMBER} stroke="#b45309" strokeWidth={2.5} />
    <path d="M-9 -4 A9 9 0 0 1 4 -12 M-3 -4 A3 3 0 0 1 3 -4" stroke="#fff" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);

// ------------------------------------------------------------ the kids' table
export const KX = [520, 960, 1400];
const slotPos = (kid: number, j: number): [number, number] => [KX[kid] - 120 + (j % 5) * 60, 447 + Math.floor(j / 5) * 52];
const cPile = (k: number): [number, number] => [660 + (k % 3) * 85 + Math.floor(k / 3) * 34, 170 + Math.floor(k / 3) * 58];
const lPile = (k: number): [number, number] => [1130 + 90 * k, 205 + (k % 2) * 10];
export type Plan = ['c' | 'l', number, number][]; // kind, kid, start frame (negative = already there)
const FLY = 16;
const hop = (a: [number, number], b: [number, number], p: number): [number, number] => [lerp(a[0], b[0], p), lerp(a[1], b[1], p) - 90 * Math.sin(p * Math.PI)];

export type TableP = {
  plan?: Plan; pc?: number; pl?: number; s?: number; cx?: number; cy?: number; names?: number | number[];
  dash?: number[]; tick?: number[]; glow?: number[]; dimC?: boolean; dimL?: boolean; kids?: boolean; pile?: boolean; op?: number;
  pulse?: { c?: number[]; l?: number[]; k?: number[] }; swap?: number[]; wiggle?: number; nameSize?: number;
};
const NV3 = [NEVER, NEVER, NEVER];
export const Table: React.FC<TableP> = ({ plan = [], pc = 6, pl = 3, s = 1, cx = 960, cy = 620, names = NEVER, dash = NV3, tick = NV3, glow = NV3, dimC, dimL, kids = true, pile = true, op = 1, pulse = {}, swap, wiggle = NEVER, nameSize = 44 }) => {
  const f = useCurrentFrame();
  const nm = Array.isArray(names) ? names : [names, names, names];
  const counts = [0, 0, 0], ci = { c: 0, l: 0 };
  const ent = plan.map(([kind, kid, t0]) => ({ kind, kid, t0, idx: ci[kind]++, slot: counts[kid]++ }));
  const pu = (w?: number[]) => (w ? 1 + 0.35 * Math.sin(Math.min(1, Math.max(0, (f - w[0]) / (w[1] - w[0]))) * Math.PI) : 1);
  const swp = swap ? ease(f, swap[0], swap[1] - swap[0]) : 0;
  const wg = Math.sin(Math.min(1, Math.max(0, (f - wiggle) / 40)) * Math.PI * 4);
  return (
    <Svg>
      <g transform={`translate(${cx} ${cy}) scale(${s}) translate(-960 -620)`} opacity={op}>
        {pile && range(pc).map((k) => {
          if (ent.some((e) => e.kind === 'c' && e.idx === k && f >= e.t0)) return null;
          let p = cPile(k);
          if (swap && (k === 0 || k === 1)) p = hop(cPile(k), cPile(1 - k), swp);
          if (swap && (k === 0 || k === 1)) p = [p[0], p[1] - 0];
          return <CandyI key={k} x={p[0]} y={p[1]} s={1.15 * pu(pulse.c)} op={dimC ? 0.3 : 1} rot={wg * 14} />;
        })}
        {pile && range(pl).map((k) => (ent.some((e) => e.kind === 'l' && e.idx === k && f >= e.t0) ? null : <LolliI key={k} x={lPile(k)[0]} y={lPile(k)[1]} s={1.15 * pu(pulse.l)} op={dimL ? 0.3 : 1} />))}
        {kids && range(3).map((i) => {
          const dsh = f >= dash[i], gl = Math.sin(Math.min(1, Math.max(0, (f - glow[i]) / 50)) * Math.PI);
          const pk = pu(pulse.k);
          const tk = pop(f, tick[i], 30);
          return (
            <g key={i}>
              <rect x={KX[i] - 170} y={410} width={340} height={128} rx={22} fill={dsh ? 'rgba(239,67,67,0.08)' : '#fff'} stroke={dsh || gl > 0 ? RED : C.line} strokeWidth={dsh || gl > 0 ? 6 : 4} strokeDasharray={dsh ? '16 11' : undefined} />
              {gl > 0 && <rect x={KX[i] - 178} y={402} width={356} height={144} rx={26} fill="none" stroke={RED} strokeWidth={8} opacity={gl} />}
              <g transform={`translate(${KX[i]} 620) scale(${pk}) translate(${-KX[i]} -620)`}>
                <circle cx={KX[i]} cy={620} r={70} fill={KC[i]} stroke="#fff" strokeWidth={5} />
                <circle cx={KX[i] - 23} cy={606} r={8} fill="#fff" /><circle cx={KX[i] + 23} cy={606} r={8} fill="#fff" />
                <path d={`M ${KX[i] - 26} 632 Q ${KX[i]} 662 ${KX[i] + 26} 632`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
              </g>
              {ease(f, nm[i], 10) > 0 && <text x={KX[i]} y={710 + nameSize * 0.75} textAnchor="middle" fontSize={nameSize} fontWeight={900} fill={KC[i]} opacity={ease(f, nm[i], 10)}>{NM[i]}</text>}
              {tk > 0.01 && (
                <g transform={`translate(${KX[i] + 120} 560) scale(${tk})`}>
                  <circle r={30} fill={C.green} /><path d="M-14 1 L-5 11 L15 -11" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              )}
            </g>
          );
        })}
        {kids && ent.map((e, k) => {
          const to = slotPos(e.kid, e.slot);
          const from = e.kind === 'c' ? cPile(e.idx) : lPile(e.idx);
          if (f < e.t0) return null;
          const p = f >= e.t0 + FLY ? 1 : ease(f, e.t0, FLY);
          const [x, y] = p >= 1 ? to : hop(from, to, p);
          return e.kind === 'c' ? <CandyI key={k} x={x} y={y} s={0.95} /> : <LolliI key={k} x={x} y={y - 4} s={0.85} />;
        })}
      </g>
    </Svg>
  );
};

// ------------------------------------------------------------ question card + choices
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; ghost?: boolean; variant?: boolean }> = ({ x, y, w, size, hl = [], variant }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {variant ? (
      <>Five <Hl on={hl[0] ?? NEVER}>identical candies</Hl> and two <Hl on={hl[1] ?? NEVER}>identical lollipops</Hl> are given to three different kids so that <Hl on={hl[2] ?? NEVER}>every kid gets at least one item</Hl>. In how many ways can this be done?</>
    ) : (
      <><Hl on={hl[0] ?? NEVER}>Six identical candies</Hl> and <Hl on={hl[1] ?? NEVER}>three identical lollipops</Hl> are given to <Hl on={hl[2] ?? NEVER}>three different kids</Hl> so that <Hl on={hl[3] ?? NEVER}>every kid gets at least one item</Hl>. <Hl on={hl[4] ?? NEVER}>In how many ways</Hl> can this be done?</>
    )}
  </div>
);
export const CHOICES = ['10', '193', '196', '199', '280'];
export const Choices: React.FC<{ x: number; y: number; start?: number; size?: number; pulse?: number; strike?: number; green?: number; greenT?: number }> = ({ x, y, start = 0, size = 54, pulse = NEVER, strike, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const pl = Math.sin(Math.min(1, Math.max(0, (f - pulse) / 30)) * Math.PI);
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o, transform: `scale(${1 + 0.04 * pl})`, transformOrigin: 'left center' }}>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 20, padding: '6px 24px', display: 'flex', gap: 14, alignItems: 'baseline', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, opacity: strike !== undefined && i === strike && f >= strike ? 1 : 1 }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------ circle map (inclusion-exclusion)
export const CM = [[790, 330], [1130, 330], [960, 610]];
export const SPOTS: [number, number, number][] = [[960, 285, 2], [1055, 476, 0], [865, 476, 1]]; // x, y, kid who gets all
export const CircleMap: React.FC<{ s?: number; tx?: number; ty?: number; t?: number[]; labels?: boolean; ways?: boolean; dots?: number[]; pulse?: number[]; xAt?: number; op?: number; dotR?: number }> = ({ s = 1, tx = 0, ty = 0, t = [0, 0, 0], labels = true, ways, dots = [NEVER, NEVER, NEVER], pulse = [NEVER, NEVER], xAt = NEVER, op = 1, dotR = 18 }) => {
  const f = useCurrentFrame();
  const lab = [[60, 300], [1370, 300], [1150, 785]];
  return (
    <Svg>
      <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={op}>
        {CM.map(([x, y], i) => {
          const p = ease(f, t[i], 14);
          const pl = i < 2 ? Math.sin(Math.min(1, Math.max(0, (f - pulse[i]) / 30)) * Math.PI) : 0;
          return p > 0 ? <circle key={i} cx={x} cy={y} r={230 * p} fill={`${KC[i]}${pl > 0 ? '40' : '26'}`} stroke={KC[i]} strokeWidth={6 + 6 * pl} /> : null;
        })}
        {labels && CM.map((_, i) => ease(f, t[i] + 6, 10) > 0 && (
          <text key={i} x={lab[i][0]} y={lab[i][1] + 40} fontSize={42} fontWeight={900} fill={KC[i]} opacity={ease(f, t[i] + 6, 10)}>{`${NM[i]}: nothing${ways ? ', 28 ways' : ''}`}</text>
        ))}
        {SPOTS.map(([x, y, k], i) => {
          const p = pop(f, dots[i], 30);
          return p > 0.01 ? <circle key={i} cx={x} cy={y} r={dotR * p} fill={KC[k]} stroke="#fff" strokeWidth={3} /> : null;
        })}
        {ease(f, xAt, 10) > 0 && (
          <g opacity={ease(f, xAt, 10)}><circle cx={960} cy={415} r={26} fill={RED} /><path d="M948 403 L972 427 M972 403 L948 427" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>
        )}
      </g>
    </Svg>
  );
};

// ------------------------------------------------------------ case cards (solution 2)
const CARD_Y = [120, 300, 480];
const PAT = ['1 1 1', '2 1 0', '3 0 0'];
const PATC = [KC[0], KC[1], KC[2]];
export const Cards: React.FC<{ t: number[]; res: (string | undefined)[]; rt: number[]; tri?: number; active?: number; x?: number }> = ({ t, res, rt, tri = NEVER, active, x = 1150 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PAT.map((p, i) => {
        const o = ease(f, t[i], 12);
        if (o <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: CARD_Y[i], width: 730, height: 150, boxSizing: 'border-box', background: C.card, borderRadius: 24, border: `5px solid ${active === i ? C.violet : C.line}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
            <div style={{ position: 'absolute', left: 24, top: 8, fontSize: 32, fontWeight: 800, color: C.muted }}>Case {i + 1}</div>
            <div style={{ position: 'absolute', left: 24, top: 46, fontSize: 64, fontWeight: 900, letterSpacing: 6, color: PATC[i], whiteSpace: 'nowrap' }}>
              {p.split(' ').map((d, j) => <span key={j} style={{ color: KC[j], marginRight: 22 }}>{d}</span>)}
            </div>
          </div>
        );
      })}
      {res.map((r, i) => r && <TexRow key={i} x={x + 335} y={CARD_Y[i] + 46} tex={r} size={52} start={rt[i]} />)}
      <Svg>
        {tri < NEVER && range(7).flatMap((m) => range(7 - m).map((l) => {
          const p = pop(f, tri + m * 3, 30);
          return p > 0.01 ? <circle key={`${m}-${l}`} cx={x + 228 + 14 * l} cy={CARD_Y[0] + 34 + 16 * m} r={4.5 * p} fill={PINK} /> : null;
        }))}
      </Svg>
    </>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
export const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  return (
    <>
      <Chime at={start} />
      {s > 0 && <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 40, padding: '6px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{text}</div>}
    </>
  );
};
