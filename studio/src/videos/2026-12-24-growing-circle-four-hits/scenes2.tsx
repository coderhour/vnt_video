import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Answer, Check } from '../../lib/ui';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Card, Chip, CHIME, CIR, Dot, Dots, endOf, Fig, HeightGraph, hgX, hgY, L, meet, NEVER, PAR, R, r2, RED, Ring, Say, T, Tag, win, HG } from './parts';

const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const ta = (s: string) => T`{\color{#d98200}${s}}`;
const FIG = { cx: 500, cy: 478, s: 36 };

export const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [hu, hl] = [meet(5).find((p) => p[0] > 0 && p[1] > 0)![1], meet(5).find((p) => p[0] > 0 && p[1] < 0)![1]];
  const L3 = L(scene, 2, 0.1);
  return (
    <>
      <Fig id="m" {...FIG} circles={[{ r: 5 }]}>
        {(m) => (
          <>
            <Dots m={m} r={5} start={-30} />
            <line x1={m.X(0)} y1={m.Y(10.3)} x2={m.X(0)} y2={m.Y(-10.3)} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, L(scene, 0, 0.3), 20)} />
            <Tag x={m.X(0) + 16} y={m.Y(7)} start={L(scene, 0, 0.4)} end={L(scene, 1, 0)} size={42} color={C.muted}>mirror</Tag>
            {[hu, hl].map((h, i) => {
              const x = Math.sqrt(h + 9);
              const k = ease(f, L(scene, 1, 0.1 + i * 0.25), 18);
              return <line key={i} x1={m.X(-x)} y1={m.Y(h)} x2={m.X(-x) + 2 * x * 36 * k} y2={m.Y(h)} stroke={AMB} strokeWidth={6} strokeDasharray="12 8" />;
            })}
            <Ring x={m.X(0)} y={m.Y(-9)} r={26} start={L(scene, 1, 0.62)} />
            <Tag x={m.X(0) + 42} y={m.Y(-9) - 16} start={L(scene, 1, 0.65)} size={42} color={RED}>no twin</Tag>
            {[hu, hl].map((h, i) => (
              <g key={i} opacity={ease(f, L3 + i * 40, 14)}>
                <line x1={m.X(-10.3)} y1={m.Y(h)} x2={m.X(10.3)} y2={m.Y(h)} stroke={AMB} strokeWidth={5} />
              </g>
            ))}
            <Tag x={m.X(-10) + 4} y={m.Y(hu) - 14} start={L3} size={40} color={AMB}>1st height</Tag>
            <Tag x={m.X(-10) + 4} y={m.Y(hl) - 14} start={L3 + 40} size={40} color={AMB}>2nd height</Tag>
          </>
        )}
      </Fig>
      <Say x={980} y={190} start={L(scene, 0, 0.35)} size={56} w={880}>Left and right are mirror images.</Say>
      <Say x={980} y={340} start={L(scene, 1, 0.1)} size={50} w={880}>Twins sit at the <span style={{ color: AMB }}>same height</span>. The bottom has none.</Say>
      <Card x={980} y={540} w={880} h={210} color={C.violet} start={L(scene, 2, 0.15)}>
        <div style={{ padding: '24px 36px', fontSize: 58, fontWeight: 900, lineHeight: 1.3 }}>
          4 points = <span style={{ color: AMB }}>2 heights</span>
          <div style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>both above −9</div>
        </div>
      </Card>
    </>
  );
};

export const Combine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fy = [150, 270, 430, 560, 700];
  const t = L(scene, 1, 0.28);
  const k = ease(f, t, 26);
  const x0 = 1085, y0 = fy[1] + 20, x1 = 775, y1 = fy[2] + 20;
  return (
    <>
      <R x={960} y={fy[0]} tex={tv('y=x^2-9')} start={L(scene, 0, 0.15)} size={84} center />
      <R x={960} y={fy[1]} tex={tv('x^2')+T`=y+9`} start={L(scene, 0, 0.55)} size={84} center />
      <R x={960} y={fy[2]} tex={tv('x^2')+T`+y^2=r^2`} start={L(scene, 1, 0)} end={L(scene, 1, 0.55)} size={84} center />
      <R x={960} y={fy[3]} tex={T`(y+9)+y^2=r^2`} start={L(scene, 1, 0.55)} size={84} center />
      {k > 0 && k < 1 && (
        <div style={{ position: 'absolute', left: x0 + (x1 - x0) * k - 60, top: y0 + (y1 - y0) * k - 40, background: C.violetSoft, border: `4px solid ${C.violet}`, borderRadius: 20, padding: '2px 16px', fontSize: 58, fontWeight: 900, color: C.violet }}>y + 9</div>
      )}
      <R x={960} y={fy[4]} tex={T`r^2=y^2+y+9`} start={L(scene, 1, 0.78)} size={96} center color={C.green} />
      <div style={{ position: 'absolute', left: 520, top: fy[4] - 6, width: 880, height: 150, border: `6px solid ${C.green}`, borderRadius: 26, opacity: ease(f, L(scene, 1, 0.82), 12) }} />
    </>
  );
};

const ROWS: [number, number][] = [[0, -1], [1, -2], [2, -3], [3, -4], [4, -5], [5, -6], [6, -7], [7, -8], [8, -9]];
const WORK = ['0+0+9', '1+1+9', '4+2+9', '', '', '', '', '', '64+8+9'];
const WORK2 = ['1-1+9', '4-2+9', '9-3+9', '', '', '', '', '', '81-9+9'];
const NLY = (h: number) => 250 + (8 - h) * 31;
export const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowStart = [L(scene, 0, 0.12), L(scene, 1, 0.05), L(scene, 1, 0.5), ...[0, 1, 2, 3, 4].map((i) => L(scene, 3, 0.03 + i * 0.07)), L(scene, 3, 0.5)];
  const rowY = (i: number) => 270 + i * 58;
  const nx = 1700;
  return (
    <>
      <R x={130} y={122} tex={T`r^2=y^2+y+9`} start={0} size={62} />
      <div style={{ position: 'absolute', left: 130, top: 218, display: 'flex', fontSize: 32, fontWeight: 800, color: C.muted, ...fadeUp(f, 6) }}>
        <div style={{ width: 240 }}>upper height</div><div style={{ width: 250 }}>lower height</div><div style={{ width: 160 }}>r²</div>
      </div>
      {ROWS.map(([u, l], i) => {
        const s = rowStart[i];
        const last = i === 8;
        const gray = i >= 3 && !last;
        const col = gray ? C.muted : C.ink;
        const wc = '#4a5163';
        const o = ease(f, s, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 130, top: rowY(i), height: 56, display: 'flex', alignItems: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
            <div style={{ width: 240 }}><Tex tex={`${u}`} size={48} color={col} /></div>
            <div style={{ width: 250 }}><Tex tex={`${l < 0 ? '-' : ''}${Math.abs(l)}`} size={48} color={col} /></div>
            <div style={{ width: 160, fontWeight: last ? 900 : 700 }}><Tex tex={`${u * u + u + 9}`} size={last ? 56 : 48} color={last ? C.green : col} /></div>
            {WORK[i] && (
              <div style={{ marginLeft: 30, display: 'flex', gap: 60, opacity: i < 3 ? ease(f, s + 12, 10) : ease(f, s + 8, 10) }}>
                <Tex tex={WORK[i]} size={48} color={wc} />
                <Tex tex={WORK2[i]} size={48} color={wc} />
              </div>
            )}
            {last && <div style={{ marginLeft: 20, fontSize: 40, fontWeight: 900, color: RED }}>bottom</div>}
          </div>
        );
      })}
      {/* number line of heights */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g opacity={ease(f, L(scene, 2, 0), 12)}>
          <line x1={nx} y1={NLY(8) - 14} x2={nx} y2={NLY(-9) + 14} stroke={C.muted} strokeWidth={4} />
          {Array.from({ length: 18 }, (_, i) => 8 - i).map((h) => (
            <circle key={h} cx={nx} cy={NLY(h)} r={7} fill={C.muted} />
          ))}
          {[8, -9].map((h) => (
            <text key={h} x={nx + 22} y={NLY(h) + 12} fontSize={34} fontWeight={800} fill={C.muted}>{h < 0 ? `−${-h}` : h}</text>
          ))}
        </g>
        {Array.from({ length: 9 }, (_, i) => i).map((h) => {
          const a = NLY(h), b = NLY(-1 - h);
          const bulge = 16 + 0.5 * Math.abs(a - b) * 0.55;
          const t = ease(f, L(scene, 2, 0.12 + h * 0.07), 14);
          return <path key={h} d={`M${nx} ${a} C${nx - bulge} ${a} ${nx - bulge} ${b} ${nx} ${b}`} fill="none" stroke={AMB} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} opacity={0.85} />;
        })}
        <g opacity={ease(f, L(scene, 2, 0.75), 12)}>
          <line x1={nx - 34} y1={NLY(-0.5)} x2={nx + 34} y2={NLY(-0.5)} stroke={RED} strokeWidth={6} />
          <text x={nx + 44} y={NLY(-0.5) + 14} fontSize={44} fontWeight={900} fill={RED}>−½</text>
        </g>
      </svg>
    </>
  );
};

export const Small: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const my = -0.5;
  const dropT = ease(f, L(scene, 0, 0.62), 16);
  const tag = L(scene, 1, 0.35);
  return (
    <>
      <HeightGraph start={6} draw={70}>
        <g opacity={dropT}>
          <line x1={hgX(my)} y1={HG.yb} x2={hgX(my)} y2={hgY(r2(my))} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
          <circle cx={hgX(my)} cy={hgY(r2(my))} r={12} fill={C.ink} stroke="#fff" strokeWidth={3} />
          <text x={hgX(my)} y={HG.yb + 92} fontSize={40} fontWeight={900} fill={C.ink} textAnchor="middle">−½</text>
        </g>
        <g opacity={ease(f, tag, 12)}>
          <line x1={HG.x0} y1={hgY(8.75)} x2={hgX(my)} y2={hgY(8.75)} stroke={AMB} strokeWidth={4} strokeDasharray="10 8" />
          <text x={HG.x0 + 20} y={hgY(8.75) - 14} fontSize={46} fontWeight={900} fill={AMB} stroke="#f6f7fb" strokeWidth={8} paintOrder="stroke">8¾</text>
        </g>
        <g opacity={ease(f, L(scene, 2, 0.4), 12) * (1 - ease(f, L(scene, 3, 0.1), 10))}>
          <line x1={HG.x0} y1={hgY(4)} x2={HG.x1} y2={hgY(4)} stroke={RED} strokeWidth={5} strokeDasharray="10 8" />
          <text x={HG.x1 - 6} y={hgY(4) - 12} fontSize={44} fontWeight={900} fill={RED} textAnchor="end">r² = 4</text>
        </g>
        <g opacity={ease(f, L(scene, 3, 0.4), 12)}>
          <line x1={HG.x0} y1={hgY(9)} x2={HG.x1} y2={hgY(9)} stroke={C.green} strokeWidth={5} strokeDasharray="10 8" />
          <text x={HG.x1 - 6} y={hgY(9) - 14} fontSize={44} fontWeight={900} fill={C.green} textAnchor="end">r² = 9</text>
        </g>
      </HeightGraph>
      <R x={990} y={130} tex={T`\dfrac14-\dfrac12+9=8\dfrac34`} start={tag} size={58} />
      <R x={990} y={330} tex={T`y^2+y+9=(y+\tfrac12)^2+8\tfrac34`} start={L(scene, 1, 0.6)} size={50} />
      <Say x={990} y={415} start={L(scene, 1, 0.78)} size={40} w={880} color={C.muted}>and a square is never below 0</Say>
      <R x={990} y={520} tex={T`2^2=4<8\tfrac34`} start={L(scene, 2, 0.35)} size={52} />
      <Say x={990} y={595} start={L(scene, 2, 0.6)} size={46} color={RED} w={400}>misses</Say>
      <R x={990} y={670} tex={T`3^2=9>8\tfrac34`} start={L(scene, 3, 0.35)} size={52} />
      <Check x={990} y={745} start={L(scene, 3, 0.6)}>big enough</Check>
      <Fig id="s" cx={1680} cy={640} s={17} axes={false} sw={5} circles={[{ r: f < L(scene, 3, 0) ? 2 : 3, op: ease(f, L(scene, 2, 0.1), 12) }]} par={ease(f, L(scene, 2, 0.1), 12)} ymin={-10.3} ymax={8} xl={5.5} />
    </>
  );
};

/** The r = 3 lens: x 2.72..3.12, y -1.25..0.25 shown big (scale px per unit). */
export const Lens: React.FC<{ left: number; top: number; scale: number; start: number; end?: number; dots?: [number, number]; sw?: number; id: string }> = ({ left, top, scale, start, end, dots, sw = 5, id }) => {
  const f = useCurrentFrame();
  const [x0, x1, y0, y1] = [2.72, 3.12, -1.25, 0.25];
  const X = (x: number) => left + (x - x0) * scale;
  const Y = (y: number) => top + (y1 - y) * scale;
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 12));
  if (o <= 0) return null;
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const x = x0 - 0.05 + ((x1 - x0 + 0.1) * i) / 60;
    d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(x * x - 9).toFixed(1)}`;
  }
  const w = (x1 - x0) * scale, h = (y1 - y0) * scale;
  const pts: [number, number][] = [[3, 0], [Math.sqrt(8), -1]];
  return (
    <g opacity={o} transform={`translate(0 ${(1 - o) * 20})`}>
      <defs><clipPath id={id}><rect x={left} y={top} width={w} height={h} rx={16} /></clipPath></defs>
      <rect x={left - 6} y={top - 6} width={w + 12} height={h + 12} rx={20} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <g clipPath={`url(#${id})`}>
        <circle cx={X(0)} cy={Y(0)} r={3 * scale} fill="none" stroke={CIR} strokeWidth={sw} />
        <path d={d} fill="none" stroke={PAR} strokeWidth={sw} />
      </g>
      {dots && pts.map((p, i) => <Dot key={i} m={{ X, Y, s: scale }} p={p} start={dots[i]} size={Math.max(7, scale / 40)} />)}
    </g>
  );
};

export const Zoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringT = L(scene, 0, 0.3);
  const lens = L(scene, 0, 0.68);
  const close = L(scene, 2, 0);
  const PX = 1180, PY = 95;
  return (
    <>
      <Fig id="z" {...FIG} circles={[{ r: 3 }]}>
        {(m) => (
          <>
            <Ring x={m.X(3)} y={m.Y(-0.5)} r={34} start={ringT} />
            <Tag x={m.X(3) - 60} y={m.Y(-0.5) + 150} start={ringT + 6} end={L(scene, 2, 0.1)} size={40} color={RED} anchor="end">just a touch?</Tag>
            <Dots m={m} r={3} start={[L(scene, 2, 0.12), L(scene, 2, 0.2), L(scene, 2, 0.28), L(scene, 2, 0.36)].map((v) => v)} />
            <g opacity={ease(f, lens, 12) * (1 - ease(f, close, 12))} stroke={C.muted} strokeWidth={3}>
              <line x1={m.X(3)} y1={m.Y(-0.5) - 34} x2={PX} y2={PY} />
              <line x1={m.X(3)} y1={m.Y(-0.5) + 34} x2={PX} y2={PY + 720} />
            </g>
          </>
        )}
      </Fig>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <Lens id="lz" left={PX} top={PY} scale={480} start={lens} end={close} dots={[L(scene, 1, 0.22), L(scene, 1, 0.62)]} />
        <g opacity={win(f, L(scene, 1, 0.22), close)} stroke={C.muted} strokeWidth={3} strokeDasharray="6 6"><line x1={PX + 146} y1={PY + 120} x2={PX + 218} y2={PY + 120} /></g>
        <g opacity={win(f, L(scene, 1, 0.62), close)} stroke={C.muted} strokeWidth={3} strokeDasharray="6 6"><line x1={PX + 64} y1={PY + 600} x2={PX + 218} y2={PY + 600} /></g>
        <Tag x={PX + 228} y={PY + 120 + 14} start={L(scene, 1, 0.22)} end={close} size={46} color={C.ink}>height 0</Tag>
        <Tag x={PX + 228} y={PY + 600 + 14} start={L(scene, 1, 0.62)} end={close} size={46} color={C.ink}>height −1</Tag>
      </svg>
      <Say x={980} y={300} start={L(scene, 2, 0.35)} size={84} color={C.green} w={880} weight={900}>r = 3: 4 points</Say>
    </>
  );
};

export const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = f >= L(scene, 2, 0) ? 10 : 9;
  const sw = L(scene, 2, 0);
  return (
    <>
      <Fig id="b" {...FIG} circles={[{ r }]}>
        {(m) => (
          <>
            <g opacity={ease(f, L(scene, 0, 0.45), 14)} stroke={AMB} strokeWidth={5} strokeDasharray="12 8">
              <line x1={m.X(-10.3)} y1={m.Y(8)} x2={m.X(10.3)} y2={m.Y(8)} />
              <line x1={m.X(-10.3)} y1={m.Y(-9)} x2={m.X(10.3)} y2={m.Y(-9)} />
            </g>
            <Tag x={m.X(10) - 6} y={m.Y(8) - 14} start={L(scene, 0, 0.5)} size={42} color={AMB} anchor="end">height 8</Tag>
            <Tag x={m.X(-10) + 6} y={m.Y(-9) - 16} start={L(scene, 0, 0.7)} size={42} color={AMB}>height −9</Tag>
            {f < sw && <Dots m={m} r={9} start={[L(scene, 1, 0.12), L(scene, 1, 0.24), L(scene, 1, 0.55)]} />}
            {f >= sw && <Dots m={m} r={10} start={[sw + 4, sw + 10]} />}
          </>
        )}
      </Fig>
      <R x={980} y={180} tex={T`r=9:\ \ y=8\ \text{ or }\ y=-9`} start={L(scene, 0, 0.45)} end={sw} size={56} />
      <R x={980} y={330} tex={tr('2+1=3')+T`\ \text{points}`} start={L(scene, 1, 0.65)} end={sw} size={72} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, L(scene, 1, 0.8), 10) * (1 - ease(f, sw, 8)) }}>
        <path d="M1690 310 L1770 390 M1770 310 L1690 390" stroke={RED} strokeWidth={14} strokeLinecap="round" />
      </svg>
      <R x={980} y={180} tex={T`r=10`} start={sw} size={64} />
      <Say x={980} y={300} start={L(scene, 2, 0.4)} size={46} w={880}>Only the two upper points are left. The lower height would be below −9: <span style={{ color: RED }}>off the curve</span>.</Say>
    </>
  );
};

export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lv = [9, 16, 25, 36, 49, 64];
  const ys = (v: number): [number, number] => {
    const D = Math.sqrt(4 * v - 35);
    return [(-1 + D) / 2, (-1 - D) / 2];
  };
  const band = ease(f, L(scene, 0, 0.5), 16);
  return (
    <>
      <HeightGraph start={-200}>
        <rect x={HG.x0} y={hgY(81)} width={HG.x1 - HG.x0} height={hgY(8.75) - hgY(81)} fill={AMB} opacity={0.18 * band} />
        <g opacity={ease(f, L(scene, 0, 0.35), 12)} strokeWidth={5} strokeDasharray="10 8">
          <line x1={HG.x0} y1={hgY(8.75)} x2={HG.x1} y2={hgY(8.75)} stroke={AMB} />
          <line x1={HG.x0} y1={hgY(81)} x2={HG.x1} y2={hgY(81)} stroke={AMB} />
          <text x={HG.x0 - 12} y={hgY(8.75) + 14} fontSize={40} fontWeight={900} fill={AMB} textAnchor="end" stroke="none">8¾</text>
          <text x={HG.x0 - 12} y={hgY(81) + 14} fontSize={40} fontWeight={900} fill={AMB} textAnchor="end" stroke="none">81</text>
        </g>
        {lv.map((v, i) => {
          const s = L(scene, 1, 0.08 + i * 0.12);
          const e = ease(f, s, 12);
          return (
            <g key={v}>
              <line x1={HG.x0} y1={hgY(v)} x2={HG.x0 + (HG.x1 - HG.x0) * e} y2={hgY(v)} stroke={CIR} strokeWidth={4} strokeDasharray="8 8" />
              {ys(v).map((y, j) => <Dot key={j} m={{ X: hgX, Y: hgY, s: 1 }} p={[y, v]} start={s + 10} size={9} />)}
            </g>
          );
        })}
      </HeightGraph>
      <R x={1000} y={170} tex={T`8\tfrac34<r^2<81`} start={L(scene, 0, 0.5)} size={76} />
      <Say x={1000} y={320} start={L(scene, 1, 0.05)} size={46} w={800}>r can be</Say>
      {[3, 4, 5, 6, 7, 8].map((v, i) => (
        <Chip key={v} x={1000 + i * 120} y={390} start={L(scene, 1, 0.1 + i * 0.12)} size={52}>{v}</Chip>
      ))}
      <Say x={1000} y={540} start={L(scene, 2, 0.15)} size={64} w={380} weight={900}>6 values</Say>
      <Answer x={1620} y={620} value="6" start={endOf(scene, 2)} chime={CHIME} />
      <Say x={1000} y={640} start={endOf(scene, 2)} size={60} color={C.green} w={420} weight={900}>Choice B</Say>
    </>
  );
};
void [pop, Tex, Card, NEVER, tg, tv, ta, Check];
