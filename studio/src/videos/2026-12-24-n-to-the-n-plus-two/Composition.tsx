import { Fragment } from 'react';
import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-24-n-to-the-n-plus-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const AMB = '#f59e0b';
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const GREY = '#8a91a0';
const NEVER = 999999;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const tc = (col: string, s: string) => `{\\color{${col}}${s}}`;

// ------------------------------------------------------------------ small pieces
const At: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; children?: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, start, end, center, children, style }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} start={start} end={end} center={center}><Tex tex={tex} size={size} color={color} /></At>
);
const Note: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center, children }) => (
  <At x={x} y={y} start={start} end={end} center={center} style={{ fontSize: size, fontWeight: 800, color }}>{children}</At>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; dashed?: boolean; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, dashed, strike, children }) => (
  <At x={x} y={y} start={start} end={end}>
    <div style={{ position: 'relative', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 999, padding: '2px 20px', fontSize: size, fontWeight: 900 }}>
      {children}
      {strike && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, background: RED, borderRadius: 3, transform: 'rotate(-12deg)' }} />}
    </div>
  </At>
);
const Badge: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 60 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};
const Tally: React.FC<{ parts: { start: number; end?: number; tex: string }[] }> = ({ parts }) => (
  <>{parts.map((p, i) => <T key={i} x={1380} y={95} tex={p.tex} size={64} start={p.start} end={p.end} color={GRN} />)}</>
);

/** The question; marks sweep the limit, the exponent and "perfect fourth power". */
const QText: React.FC<{ x: number; y: number; w: number; size: number; hi: string; e: string; m1: number; m2: number; m3: number }> = ({ x, y, w, size, hi, e, m1, m2, m3 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 600, lineHeight: 1.35, color: C.ink }}>
    For how many integers <Tex tex="n" size={size} /> with <Mark on={m1}><Tex tex={`1\\le n\\le ${hi}`} size={size} /></Mark> is <Mark on={m2}><Tex tex={`n^{\\,n+${e}}`} size={size} /></Mark> a <Mark on={m3}>perfect fourth power</Mark>?
  </div>
);
const CHOICES = ['32', '35', '50', '52', '100'];
const choiceItems = CHOICES.map((s) => <Tex key={s} tex={s} size={52} />);

// ------------------------------------------------------------------ figure A: four piles
const BX = [300, 740, 1180, 1620];
const Boxes: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      {BX.map((cx, i) => (
        <div key={i} style={{ position: 'absolute', left: cx - 165, top: 400, width: 330, height: 300, borderRadius: 30, background: '#fff', border: `6px dashed ${GREY}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }} />
      ))}
    </>
  );
};
const slotXY = (b: number, j: number): [number, number] => [BX[b] + ((j % 3) - 1) * 92, 480 + Math.floor(j / 3) * 105];
const Tok: React.FC<{ label: string; color: string; from: [number, number]; to?: [number, number]; appear: number; deal?: number; end?: number; after?: string; size?: number }> = ({ label, color, from, to, appear, deal, end, after, size = 72 }) => {
  const f = useCurrentFrame();
  const o = ease(f, appear, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o <= 0) return null;
  const p = to && deal !== undefined ? ease(f, deal, 16) : 0;
  const x = to ? from[0] + (to[0] - from[0]) * p : from[0];
  const y = to ? from[1] + (to[1] - from[1]) * p : from[1];
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: after && p > 0.5 ? after : color, color: '#fff', opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, boxShadow: '0 3px 8px rgba(30,40,80,0.18)' }}>{label}</div>
  );
};

// ------------------------------------------------------------------ figure B: two slots
const FigB: React.FC<{ start: number; end?: number; left: string; right: string; fills: [number, 'L' | 'R'][]; dimLeft?: boolean; y0?: number }> = ({ start, end, left, right, fills, dimLeft, y0 = 270 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 560, top: y0 + 12, width: 220, textAlign: 'right' }}><Tex tex="4=" size={110} /></div>
      <div style={{ position: 'absolute', left: 960, top: y0 + 40, transform: 'translateX(-50%)' }}><Tex tex="\times" size={64} /></div>
      {[860, 1060].map((cx, i) => {
        const fl = fills[i];
        const s = fl ? pop(f, fl[0]) : 0;
        const col = fl && s > 0.01 ? (fl[1] === 'L' ? PUR : GRN) : null;
        return (
          <div key={cx} style={{ position: 'absolute', left: cx - 75, top: y0, width: 150, height: 150, borderRadius: 28, border: `6px dashed ${GREY}`, background: '#fff' }}>
            {col && <div style={{ position: 'absolute', inset: -6, borderRadius: 28, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, transform: `scale(${s})` }}>2</div>}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 560, top: y0 + 215, transform: 'translateX(-50%)', border: `5px solid ${PUR}`, color: PUR, background: '#fff', borderRadius: 22, padding: '4px 30px', opacity: dimLeft ? 0.35 : 1, whiteSpace: 'nowrap' }}><Tex tex={left} size={52} /></div>
      <div style={{ position: 'absolute', left: 1360, top: y0 + 215, transform: 'translateX(-50%)', border: `5px solid ${GRN}`, color: GRN, background: '#fff', borderRadius: 22, padding: '4px 30px', whiteSpace: 'nowrap' }}><Tex tex={right} size={52} /></div>
    </div>
  );
};
const LEFT = 'n+2\\ \\text{brings}';
const RIGHT = 'n\\ \\text{brings}';

// ------------------------------------------------------------------ figure C: number grid
type Cell = { bg?: string; fg?: string; ring?: string } | null;
const Grid: React.FC<{ rows: number; val: (r: number, k: number) => number; appear: (r: number, k: number) => number; end?: number; style: (v: number, r: number, k: number, f: number) => Cell; digit: (v: number, f: number) => boolean }> = ({ rows, val, appear, end, style, digit }) => {
  const f = useCurrentFrame();
  const fade = end === undefined ? 1 : 1 - ease(f, end, 8);
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < 25; k++) {
      const o = ease(f, appear(r, k), 8) * fade;
      if (o <= 0) continue;
      const v = val(r, k);
      const st = style(v, r, k, f);
      cells.push(
        <div key={`${r}-${k}`} style={{ position: 'absolute', left: 300 + 60 * k - 28, top: 330 + 110 * r - 28, width: 56, height: 56, borderRadius: 10, boxSizing: 'border-box', border: `${st?.ring ? 6 : 2}px solid ${st?.ring ?? '#cfd4de'}`, background: st?.bg ?? '#fff', color: st?.fg ?? C.ink, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28, letterSpacing: -0.5, fontWeight: 800, transform: st?.ring ? 'scale(1.1)' : undefined }}>
          {digit(v, f) ? v : ''}
        </div>,
      );
    }
  }
  return <>{cells}</>;
};
const Band: React.FC<{ row: number; start: number; end?: number; color: string }> = ({ row, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 262, top: 330 + 110 * row - 40, width: 1532, height: 80, borderRadius: 18, background: color + '22', border: `3px solid ${color}66`, opacity: o }} />;
};

// ================================================================== scenes
const Intro: SceneComponent = ({ scene }) => {
  const card = (x: number, tex: string, tag: string, ok: boolean, st: number) => (
    <>
      <At x={x} y={250} start={-10} style={{ width: 600, height: 440, background: '#fff', borderRadius: 36, border: `6px solid ${ok ? GRN : RED}33`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', textAlign: 'center' }}>
        <div style={{ marginTop: 70 }}><Tex tex={tex} size={170} /></div>
        <div style={{ marginTop: 20, fontSize: 52, fontWeight: 800, color: GREY }}>{tag}</div>
      </At>
      <Badge x={x + 490} y={210} ok={ok} start={st} size={120} />
    </>
  );
  return (
    <>
      {card(190, '10^{12}', '10: not a square', true, L(scene, 0, 0.3))}
      {card(1130, '9^{11}', '9 = 3²', false, L(scene, 0, 0.85))}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={140} w={1680} size={68} hi="100" e="2" m1={L(scene, 0, 0.6)} m2={L(scene, 1, 0.3)} m3={L(scene, 2, 0.5)} />
    <Choices x={120} y={620} start={(i) => L(scene, 4, 0.12 + i * 0.18)} items={choiceItems} />
  </>
);

const Asked: SceneComponent = ({ scene }) => (
  <>
    <T x={120} y={150} tex={`n=10\\ \\to\\ 10^{12}`} size={90} start={L(scene, 0, 0.1)} color={GRN} />
    <T x={120} y={300} tex={`n=9\\ \\to\\ 9^{11}`} size={90} start={L(scene, 0, 0.55)} color={AMB} />
    <T x={120} y={520} tex="x^4=x\cdot x\cdot x\cdot x" size={90} start={L(scene, 1, 0.1)} />
    <Note x={120} y={670} start={L(scene, 1, 0.5)} color={PUR} size={56}>x is a whole number</Note>
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={140} w={1250} size={56} hi="100" e="2" m1={NEVER} m2={NEVER} m3={NEVER} />
    <Choices x={120} y={620} start={() => 0} items={choiceItems} />
    <Countdown scene={scene} seconds={5} x={1665} y={520} tick={TICK} />
  </>
);

const Piles: SceneComponent = ({ scene }) => {
  const tokens: React.ReactNode[] = [];
  // 10^12: 12 twos + 12 fives
  for (let g = 0; g < 12; g++) {
    const b = g % 4;
    const r = Math.floor(g / 4);
    tokens.push(<Tok key={`a${g}`} label="2" color={GRN} from={[480 + 80 * g, 250]} to={slotXY(b, r)} appear={L(scene, 1, 0.5 + g * 0.02)} deal={L(scene, 2, 0.1 + r * 0.1) + b * 3} end={L(scene, 3, 0)} />);
    tokens.push(<Tok key={`b${g}`} label="5" color={PUR} from={[480 + 80 * g, 330]} to={slotXY(b, 3 + r)} appear={L(scene, 1, 0.5 + g * 0.02)} deal={L(scene, 2, 0.45 + r * 0.1) + b * 3} end={L(scene, 3, 0)} />);
  }
  // 9^11: 22 threes
  for (let k = 0; k < 22; k++) {
    const left = k >= 20;
    const to: [number, number] = left ? [905 + (k - 20) * 110, 790] : slotXY(k % 4, Math.floor(k / 4));
    tokens.push(<Tok key={`c${k}`} label="3" color={AMB} after={left ? RED : undefined} from={[520 + 80 * (k % 11), 250 + 80 * Math.floor(k / 11)]} to={to} appear={L(scene, 3, 0.45 + k * 0.01)} deal={left ? L(scene, 4, 0.7) : L(scene, 4, 0.1 + Math.floor(k / 4) * 0.1) + (k % 4) * 3} />);
  }
  const f = useCurrentFrame();
  const tray = win(f, L(scene, 4, 0.65));
  return (
    <>
      <T x={120} y={128} tex={`x\\cdot x\\cdot x\\cdot x`} size={72} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <Boxes start={L(scene, 0, 0.5)} />
      <T x={120} y={128} tex={`10=${tc(GRN, '2')}\\times${tc(PUR, '5')},\\ \\ 10^{12}=${tc(GRN, '2^{12}')}\\times${tc(PUR, '5^{12}')}`} size={60} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.05)} />
      <T x={120} y={128} tex={`${tc(GRN, '2^3')}\\times${tc(PUR, '5^3')}=1000,\\ \\ 10^{12}=1000^4`} size={60} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} />
      {BX.map((cx, b) => <T key={b} x={cx} y={715} tex="1000" size={56} start={L(scene, 2, 0.85)} end={L(scene, 3, 0)} center color={C.ink} />)}
      <T x={120} y={128} tex={`9=${tc(AMB, '3')}\\times${tc(AMB, '3')},\\ \\ 9^{11}=${tc(AMB, '3^{22}')}`} size={60} start={L(scene, 3, 0.1)} end={L(scene, 5, 0)} />
      <T x={1250} y={134} tex="2\times11=22" size={52} start={L(scene, 3, 0.55)} end={L(scene, 5, 0)} color={GREY} />
      {tokens}
      {tray > 0 && <div style={{ position: 'absolute', left: 800, top: 740, width: 320, height: 100, borderRadius: 24, border: `5px dashed ${RED}`, opacity: tray }} />}
      <Note x={1150} y={764} start={L(scene, 4, 0.75)} color={RED} size={52}>left over</Note>
      <T x={120} y={236} tex="22=4\times5+2" size={56} start={L(scene, 4, 0.6)} color={RED} />
      <Badge x={600} y={238} ok={false} start={L(scene, 4, 0.8)} size={56} />
      <Note x={120} y={128} start={L(scene, 5, 0.1)} color={C.ink} size={58}>Copies of <span style={{ color: PUR }}>EVERY</span> prime: a multiple of 4</Note>
      <T x={900} y={236} tex="12=4\times3" size={56} start={L(scene, 5, 0.45)} color={GRN} />
      <Badge x={1250} y={238} ok start={L(scene, 5, 0.6)} size={56} />
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => (
  <>
    <T x={120} y={190} tex={`9\\ \\text{has two 3s}\\ \\to\\ 2\\times11=22`} size={62} start={L(scene, 0, 0.12)} end={L(scene, 1, 0)} color={AMB} />
    <T x={120} y={320} tex={`10\\ \\text{has one 2 and one 5}\\ \\to\\ 1\\times12=12`} size={62} start={L(scene, 0, 0.35)} end={L(scene, 1, 0)} color={GRN} />
    <T x={120} y={480} tex={`(\\text{copies in }n)\\times${tc(PUR, '(n+2)')}`} size={72} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} />
    <T x={120} y={128} tex={`(\\text{copies in }n)\\times${tc(PUR, '(n+2)')}=\\text{a multiple of }4`} size={54} start={L(scene, 1, 0.05)} />
    <FigB start={L(scene, 1, 0.1)} left={LEFT} right={RIGHT} fills={[]} />
    {[['two or more', 0], ['one', 1], ['none', 2]].map(([w, i]) => (
      <At key={w as string} x={60 + (i as number) * 620} y={640} start={L(scene, 2, 0.4 + (i as number) * 0.18)} style={{ width: 580, height: 176, borderRadius: 24, background: '#fff', border: `5px solid ${[PUR, AMB, GREY][i as number]}`, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        <div style={{ marginTop: 12 }}><Tex tex={LEFT} size={50} /></div>
        <div style={{ fontSize: 52, fontWeight: 900, color: [PUR, AMB, GREY][i as number] }}>{w as string}</div>
      </At>
    ))}
  </>
);

const Both: SceneComponent = ({ scene }) => (
  <>
    <T x={120} y={128} tex="n+2=4,8,12,\ldots" size={64} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} color={PUR} />
    <FigB start={L(scene, 0, 0.05)} end={L(scene, 1, 0)} left={LEFT} right={RIGHT} fills={[[L(scene, 0, 0.55), 'L'], [L(scene, 0, 0.7), 'L']]} />
    <T x={120} y={128} tex="n=2,6,10,\ldots,98" size={64} start={L(scene, 1, 0.05)} color={GRN} />
    <Grid rows={4} val={(r, k) => r * 25 + k + 1} appear={(r, k) => L(scene, 1, 0) + r * 3 + (k % 5)} style={(v, r, k, f) => (v % 4 === 2 && f >= L(scene, 1, 0.25 + (v / 98) * 0.6) ? { bg: GRN, fg: '#fff' } : null)} digit={(v, f) => v % 4 === 2 && f >= L(scene, 1, 0.25 + (v / 98) * 0.6)} />
    <T x={120} y={735} tex="100\div4=25" size={72} start={L(scene, 2, 0.35)} />
    <Tally parts={[{ start: L(scene, 2, 0.8), tex: '25' }]} />
  </>
);

const One: SceneComponent = ({ scene }) => {
  const sq = [4, 16, 36, 64, 100];
  const root = [2, 4, 6, 8, 10];
  return (
    <>
      <T x={120} y={128} tex="n=4,8,12,\ldots\ \to\ n+2=6,10,14,\ldots" size={56} start={L(scene, 0, 0.1)} end={L(scene, 2, 0)} />
      <FigB start={L(scene, 1, 0.05)} end={L(scene, 3, 0)} left={LEFT} right={RIGHT} fills={[[L(scene, 1, 0.45), 'L'], [L(scene, 1, 0.8), 'R']]} />
      <T x={120} y={128} tex={`\\text{every prime: an even number of copies}\\Rightarrow n=(\\ldots)^2`} size={52} start={L(scene, 2, 0.35)} end={L(scene, 3, 0)} color={GRN} />
      <T x={120} y={700} tex="36=2\cdot2\cdot3\cdot3=6^2" size={60} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} />
      {sq.map((v, i) => (
        <Chip key={v} x={110 + i * 350} y={310} start={L(scene, 3, 0.35 + i * 0.1)} color={GRN} size={58} solid>
          <Tex tex={`${v}=${root[i]}^2`} size={58} />
        </Chip>
      ))}
      <Tally parts={[{ start: L(scene, 4, 0.2), tex: '25+5' }]} />
    </>
  );
};

const None: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = ease(f, L(scene, 3, 0.05), 10);
  return (
    <>
      <T x={120} y={128} tex={`n\\text{ odd}\\Rightarrow n+2\\text{ odd}`} size={60} start={L(scene, 0, 0.1)} end={L(scene, 1, 0)} />
      <FigB start={L(scene, 0, 0.05)} end={L(scene, 2, 0)} left={LEFT} right={RIGHT} dimLeft fills={[[L(scene, 1, 0.5), 'R'], [L(scene, 1, 0.7), 'R']]} />
      <T x={120} y={128} tex={`\\text{each prime: copies a multiple of }4\\Rightarrow n=x^4`} size={52} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} color={GRN} />
      {[['1=1^4', 120, 0.2], ['16=2^4', 590, 0.5], ['81=3^4', 1090, 0.8]].map(([t, x, s]) => (
        <Fragment key={t as string}>
          <At x={x as number} y={300} start={L(scene, 2, s as number)} style={{ border: `5px solid ${t === '16=2^4' && dim > 0.5 ? GREY : GRN}`, borderRadius: 999, padding: '2px 26px', opacity: t === '16=2^4' ? 1 - 0.55 * dim : 1 }}>
            <Tex tex={t as string} size={64} color={t === '16=2^4' && dim > 0.5 ? GREY : C.ink} />
          </At>
        </Fragment>
      ))}
      <T x={120} y={450} tex="4^4=256>100" size={56} start={L(scene, 2, 0.85)} color={GREY} />
      <Note x={590} y={400} start={L(scene, 3, 0.1)} color={RED} size={48}>even: already counted</Note>
      <T x={120} y={570} tex="1^3=1=1^4" size={60} start={L(scene, 3, 0.5)} color={GRN} />
      <Tally parts={[{ start: L(scene, 3, 0.75), end: L(scene, 4, 0), tex: '25+5+2' }]} />
      <T x={120} y={690} tex="25+5+2=32" size={110} start={L(scene, 4, 0.3)} color={GRN} />
      <Answer x={1500} y={650} value="A" start={L(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

const Peel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = win(f, L(scene, 2, 0.5), L(scene, 3, 0)) * (0.6 + 0.4 * Math.sin(f / 5));
  const tx = (i: number) => 360 + 120 * i + 50;
  const toks: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) {
    toks.push(<Tok key={i} label="9" color={GRN} from={[tx(i), 200]} to={slotXY(i % 4, Math.floor(i / 4))} appear={-5} deal={L(scene, 2, 0.12 + Math.floor(i / 4) * 0.25) + (i % 4) * 4} end={L(scene, 3, 0)} />);
  }
  return (
    <>
      <T x={120} y={150} tex="9^{11}" size={72} start={L(scene, 0, 0.1)} end={L(scene, 3, 0)} />
      {Array.from({ length: 11 }, (_, i) => {
        const dealt = i < 8 && f >= L(scene, 2, 0.12);
        return (
          <At key={i} x={360 + 120 * i} y={150} start={L(scene, 0, 0.3 + i * 0.04)} end={L(scene, 3, 0)} style={{ width: 100, height: 100, borderRadius: 20, background: '#fff', border: `5px solid ${i >= 8 ? AMB : GRN}`, textAlign: 'center', lineHeight: '84px', fontSize: 64, fontWeight: 900, opacity: dealt ? 0.35 : 1, boxShadow: i >= 8 && glow > 0 ? `0 0 ${24 * glow}px ${AMB}` : undefined }}>9</At>
        );
      })}
      {[[0, 3], [4, 7]].map(([a, b], g) => (
        <At key={g} x={360 + 120 * a} y={262} start={L(scene, 1, 0.1 + g * 0.2)} end={L(scene, 3, 0)} style={{ width: 120 * (b - a) + 100, height: 16, borderRadius: 8, background: GRN }} />
      ))}
      <At x={360 + 120 * 8} y={262} start={L(scene, 1, 0.55)} end={L(scene, 3, 0)} style={{ width: 340, height: 16, borderRadius: 8, background: AMB }} />
      <T x={960} y={300} tex={`9^{11}=(9^2)^4\\times${tc(AMB, '9^3')}`} size={60} start={L(scene, 1, 0.5)} end={L(scene, 3, 0)} center />
      <Boxes start={L(scene, 2, 0.0)} end={L(scene, 3, 0)} />
      {toks}
      <Note x={960} y={735} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} color={GRN} size={48} center>fourth power ÷ fourth power is still a fourth power</Note>
      <T x={960} y={120} tex={`${tc(AMB, '9^3')}=729`} size={104} start={L(scene, 3, 0.15)} center />
      <T x={960} y={280} tex={`5^4=625<729<6^4=1296`} size={68} start={L(scene, 3, 0.5)} center />
      <At x={300} y={520} start={L(scene, 3, 0.6)} style={{ width: 1320, height: 8, background: GREY, borderRadius: 4 }} />
      {[[300, '625', GREY], [505, '729', RED], [1620, '1296', GREY]].map(([x, t, c]) => (
        <Fragment key={t as string}>
          <At x={(x as number) - 14} y={510} start={L(scene, 3, 0.6)} style={{ width: 28, height: 28, borderRadius: '50%', background: c as string }} />
          <Note x={x as number} y={560} start={L(scene, 3, 0.6)} color={c as string} size={52} center>{t as string}</Note>
        </Fragment>
      ))}
      <Badge x={475} y={410} ok={false} start={L(scene, 3, 0.8)} size={64} />
    </>
  );
};

const Rows: SceneComponent = ({ scene }) => {
  const labels = ['n^3', '1', 'n', 'n^2'];
  const chips = [['2', L(scene, 5, 0.6)], ['25', L(scene, 1, 0.6)], ['0', L(scene, 3, 0.9)], ['5', L(scene, 2, 0.85)]];
  const squares = [4, 16, 36, 64, 100];
  const ringAt = (v: number, f: number) => {
    const i = squares.indexOf(v);
    if (i >= 0 && f >= L(scene, 2, 0.55 + i * 0.07)) return true;
    if (v === 1 && f >= L(scene, 5, 0.15)) return true;
    if (v === 81 && f >= L(scene, 5, 0.3)) return true;
    return false;
  };
  const style = (v: number, r: number, _k: number, f: number): Cell => {
    if (r === 1 && f >= L(scene, 1, 0.15)) return { bg: GRN, fg: '#fff' };
    if (ringAt(v, f)) return { ring: PUR, bg: PUR + '33' };
    return null;
  };
  return (
    <>
      <Grid rows={4} end={L(scene, 6, 0)} val={(r, k) => r + 1 + 4 * k} appear={(r, k) => L(scene, 0, 0.05 + r * 0.14) + k} style={style} digit={() => true} />
      <Band row={1} start={L(scene, 1, 0.05)} end={L(scene, 2, 0)} color={GRN} />
      <Band row={3} start={L(scene, 2, 0.05)} end={L(scene, 3, 0)} color={PUR} />
      <Band row={2} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} color={RED} />
      <Band row={0} start={L(scene, 4, 0.05)} end={L(scene, 6, 0)} color={AMB} />
      {labels.map((t, r) => (
        <Fragment key={t}>
          <T x={150} y={330 + 110 * r - 54} tex={t} size={56} start={L(scene, 0, 0.8 + r * 0.04)} end={L(scene, 6, 0)} center color={[AMB, GRN, RED, PUR][r]} />
        </Fragment>
      ))}
      <T x={120} y={140} tex={`n+2=3,7,11,\\ldots\\ \\to\\ \\text{3 left over}\\ \\to\\ ${tc(AMB, 'n^3')}`} size={56} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} />
      <T x={120} y={140} tex={`n^2=x^4\\Rightarrow n=x^2`} size={60} start={L(scene, 2, 0.15)} end={L(scene, 3, 0)} color={PUR} />
      <T x={120} y={140} tex={`${tc(AMB, 'n^3')}\\times n=n^4,\\ \\ n=n^4\\div n^3`} size={60} start={L(scene, 4, 0.3)} end={L(scene, 6, 0)} />
      {chips.map(([t, s], r) => (
        <Chip key={r} x={1795} y={330 + 110 * r - 34} start={s as number} end={L(scene, 6, 0)} color={[AMB, GRN, RED, PUR][r]} size={48} solid>{t as string}</Chip>
      ))}
      {[1, 16, 81].map((v, i) => <Bounce key={v} v={v} start={L(scene, 3, 0.12 + i * 0.2)} />)}
      <T x={120} y={745} tex="2+25+0+5=32" size={76} start={L(scene, 5, 0.45)} end={L(scene, 6, 0)} color={GRN} />
      {[['Piles: shows why', PUR, 0], ['Peeling: quick when the exponent keeps changing', GRN, 1]].map(([t, c, i]) => (
        <At key={t as string} x={100 + (i as number) * 880} y={330} start={L(scene, 6, 0.25 + (i as number) * 0.3)} style={{ width: 840, height: 190, borderRadius: 28, background: '#fff', border: `6px solid ${c as string}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'normal', padding: '28px 36px', boxSizing: 'border-box', fontSize: 56, fontWeight: 900, color: c as string, lineHeight: 1.2 }}>{t as string}</At>
      ))}
      <ChimeAt at={L(scene, 5, 0.9)} />
    </>
  );
};
const ChimeAt: React.FC<{ at: number }> = ({ at: a }) => <Answer x={-999} y={-999} value="" start={a} chime={CHIME} />;
const Bounce: React.FC<{ v: number; start: number }> = ({ v, start }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 44) return null;
  const x = interpolate(f, [start, start + 16, start + 24, start + 44], [2050, 1880, 1880, 2050], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: x - 55, top: 550 - 34, background: '#fff', border: `4px solid ${PUR}`, color: PUR, borderRadius: 999, padding: '2px 20px', fontSize: 48, fontWeight: 900, width: 110, textAlign: 'center', boxSizing: 'border-box' }}>{v}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const head = (letter: string, val: string, i: number, end?: number) => (
    <>
      <At x={120} y={130} start={L(scene, i, 0.05)} end={end}><div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 84, fontWeight: 900 }}>{letter}</div></At>
      <T x={280} y={130} tex={val} size={90} start={L(scene, i, 0.1)} end={end} color={RED} />
    </>
  );
  return (
    <>
      {head('E', '100', 0, L(scene, 1, 0))}
      <T x={120} y={300} tex="9^{11}" size={100} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)} />
      <At x={500} y={285} start={L(scene, 0, 0.55)} end={L(scene, 1, 0)} style={{ width: 300, height: 130, borderRadius: 24, border: `5px dashed ${RED}` }} />
      <Tok label="3" color={RED} from={[580, 350]} appear={L(scene, 0, 0.6)} end={L(scene, 1, 0)} />
      <Tok label="3" color={RED} from={[710, 350]} appear={L(scene, 0, 0.65)} end={L(scene, 1, 0)} />
      <Badge x={850} y={305} ok={false} start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} size={80} />

      {head('D', '52', 1, L(scene, 3, 0))}
      <T x={120} y={280} tex={`25+${tc(RED, '25')}+2=52`} size={84} start={L(scene, 1, 0.35)} end={L(scene, 3, 0)} />
      <Note x={120} y={410} start={L(scene, 1, 0.6)} end={L(scene, 3, 0)} color={RED} size={50}>the middle 25: all multiples of 4, but only 5 are squares</Note>
      <T x={120} y={510} tex="8^{10}=(2^3)^{10}=2^{30}" size={64} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} />
      <T x={120} y={630} tex="30=4\times7+2" size={64} start={L(scene, 2, 0.7)} end={L(scene, 3, 0)} color={RED} />
      <Badge x={640} y={636} ok={false} start={L(scene, 2, 0.9)} end={L(scene, 3, 0)} size={64} />

      {head('C', '50', 3, L(scene, 4, 0))}
      <T x={120} y={280} tex="25+25=50" size={84} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)} />
      <Chip x={120} y={430} start={L(scene, 3, 0.6)} end={L(scene, 4, 0)} color={GREY} dashed strike size={56}>odd n: +2</Chip>

      {head('B', '35', 4)}
      <T x={120} y={280} tex={`25+5+${tc(RED, '5')}=35`} size={84} start={L(scene, 4, 0.3)} />
      {[1, 9, 25, 49, 81].map((v, i) => {
        const bad = v === 9 || v === 25 || v === 49;
        return <Chip key={v} x={120 + i * 190} y={420} start={L(scene, 4, 0.45 + i * 0.05)} color={bad ? RED : GRN} dashed={bad} strike={bad && true} size={56}>{v}</Chip>;
      })}
      <T x={120} y={560} tex="9^{11}" size={90} start={L(scene, 4, 0.8)} color={RED} />
      <Badge x={420} y={575} ok={false} start={L(scene, 4, 0.9)} size={70} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <QText x={120} y={200} w={1680} size={72} hi="50" e="1" m1={L(scene, 0, 0.55)} m2={L(scene, 0, 0.6)} m3={NEVER} />
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QText x={120} y={140} w={1250} size={56} hi="50" e="1" m1={NEVER} m2={NEVER} m3={NEVER} />
    <T x={120} y={420} tex={`n+1\\ \\text{brings:}`} size={56} start={0} />
    {['two', 'one', 'none'].map((w, i) => (
      <At key={w} x={120 + i * 400} y={540} start={5 + i * 4} style={{ width: 360, height: 130, borderRadius: 24, border: `5px dashed ${GREY}`, textAlign: 'center', lineHeight: '120px', fontSize: 56, fontWeight: 800, color: GREY }}>{w}</At>
    ))}
    <Countdown scene={scene} seconds={5} x={1665} y={520} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const lit = (v: number, f: number) => v % 4 === 3 && f >= L(scene, 0, 0.1 + (v / 47) * 0.6);
  return (
    <>
      <T x={120} y={128} tex="n=3,7,11,\ldots,47" size={60} start={L(scene, 0, 0.05)} end={L(scene, 1, 0)} color={GRN} />
      <Grid rows={2} val={(r, k) => r * 25 + k + 1} appear={(r, k) => L(scene, 0, 0) + r * 3 + (k % 5)} end={L(scene, 1, 0)} style={(v, _r, _k, f) => (lit(v, f) ? { bg: GRN, fg: '#fff' } : null)} digit={lit} />
      <Chip x={1500} y={130} start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} color={GRN} solid size={56}>12 values</Chip>

      <T x={120} y={128} tex="n=1,5,9,\ldots\ \to\ n+1=2,6,10,\ldots" size={56} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
      <FigB start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} left="n+1\ \text{brings}" right={RIGHT} fills={[[L(scene, 1, 0.6), 'L'], [L(scene, 1, 0.8), 'R']]} />

      {[1, 9, 25, 49].map((v, i) => (
        <Chip key={v} x={120 + i * 260} y={300} start={L(scene, 2, 0.3 + i * 0.12)} end={L(scene, 3, 0)} color={PUR} solid size={64}>{v}</Chip>
      ))}
      <T x={120} y={128} tex="n=x^2\ \Rightarrow\ n=1^2,3^2,5^2,7^2" size={56} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} color={PUR} />
      <Chip x={1500} y={300} start={L(scene, 2, 0.85)} end={L(scene, 3, 0)} color={PUR} solid size={56}>4 values</Chip>

      <T x={120} y={128} tex="n\text{ even}\Rightarrow n+1\text{ odd}" size={60} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} />
      {[['1', RED, 'odd'], ['16', GRN, ''], ['81', RED, '> 50']].map(([v, c, note], i) => (
        <Fragment key={v}>
          <Chip x={120 + i * 360} y={300} start={L(scene, 3, 0.3 + i * 0.1)} end={L(scene, 4, 0)} color={c as string} solid={c === GRN} strike={c === RED} dashed={c === RED} size={64}>{v}</Chip>
          {note && <Note x={120 + i * 360} y={410} start={L(scene, 3, 0.55 + i * 0.1)} end={L(scene, 4, 0)} color={RED} size={48}>{note}</Note>}
        </Fragment>
      ))}
      <Chip x={1500} y={300} start={L(scene, 3, 0.85)} end={L(scene, 4, 0)} color={GRN} solid size={56}>1 value</Chip>

      <T x={120} y={300} tex="12+4+1=17" size={150} start={L(scene, 4, 0.35)} color={GRN} />
      <Answer x={1500} y={560} value="17" start={L(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    {BX.map((cx, b) => (
      <At key={b} x={cx - 140} y={250} start={L(scene, 0, 0.1 + b * 0.08)} end={L(scene, 1, 0)} style={{ width: 280, height: 210, borderRadius: 26, background: '#fff', border: `6px dashed ${GREY}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        {[0, 1, 2, 3, 4, 5].map((j) => (
          <div key={j} style={{ position: 'absolute', left: 36 + (j % 3) * 76, top: 34 + Math.floor(j / 3) * 84, width: 64, height: 64, borderRadius: '50%', background: j < 3 ? GRN : PUR, color: '#fff', textAlign: 'center', lineHeight: '64px', fontSize: 38, fontWeight: 900 }}>{j < 3 ? '2' : '5'}</div>
        ))}
      </At>
    ))}
    <Note x={960} y={540} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)} color={C.ink} size={56} center>every prime: copies = a multiple of 4</Note>
    <FigB start={L(scene, 1, 0.05)} end={L(scene, 2, 0)} left={`\\text{exponent brings}`} right={`\\text{base brings}`} fills={[[L(scene, 1, 0.45), 'L'], [L(scene, 1, 0.7), 'R']]} />
    <Note x={960} y={110} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} color={C.ink} size={56} center>together: two factors of 2</Note>
    <SignOff start={L(scene, 2, 0.1)} text="Keep that pencil moving!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-piles': Piles,
  'sol1-rule': Rule,
  'sol1-both': Both,
  'sol1-one': One,
  'sol1-none': None,
  'sol2-peel': Peel,
  'sol2-rows': Rows,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: two stacked cards, 10^12 and 9^11, each with a purple "?". No verdict, no answer. */
export const Thumb: React.FC = () => {
  const card = (tex: string, tag: string) => (
    <div style={{ position: 'relative', width: 590, height: 250, background: '#fff', borderRadius: 34, boxShadow: '0 8px 24px rgba(30,40,80,0.14)', border: `5px solid ${GREY}55` }}>
      <div style={{ position: 'absolute', left: 36, top: 14, fontSize: 40, fontWeight: 800, color: GREY, fontFamily: NUNITO }}>{tag}</div>
      <div style={{ position: 'absolute', left: 36, top: 66 }}><Tex tex={tex} size={130} /></div>
      <div style={{ position: 'absolute', right: 30, top: 60, width: 130, height: 130, borderRadius: '50%', background: PUR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, fontFamily: NUNITO }}>?</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Trust</span>, <span key="b">The</span>, <span key="c" style={{ color: RED, whiteSpace: 'nowrap' }}>Square?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
        {card('10^{12}', '10: not a square')}
        {card('9^{11}', '9 = 3²')}
      </div>
    </ThumbFrame>
  );
};
