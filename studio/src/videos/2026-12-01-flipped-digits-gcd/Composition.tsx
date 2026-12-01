import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-flipped-digits-gcd';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const VIO = C.violet;
const YEL = '#f59f0a';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const gOf = (b: number) => gcd(b - 1, 10);

const A_EQ = 'A=b^3+2b^2+3b+4';
const B_EQ = 'B=4b^3+3b^2+2b+1';
const BRACKET = String.raw`\fcolorbox{#f59f0a}{#fff3c4}{$b^2+2b+3$}`;

// ---------- pieces ----------

const PITCH = 125;
const TS = 120;

const Tile: React.FC<{ d: number | string; x: number; y: number; color: string; o?: number; size?: number }> = ({ d, x, y, color, o = 1, size = TS }) =>
  o <= 0 ? null : (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', border: `${Math.max(5, size / 15)}px solid ${color}`, borderRadius: size / 5,
        background: C.card, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, opacity: o,
        boxShadow: '0 6px 18px rgba(30,40,80,0.08)',
      }}
    >
      {d}
    </div>
  );

const Sub: React.FC<{ x: number; y: number; color: string; o?: number; size?: number }> = ({ x, y, color, o = 1, size = TS }) => (
  <div style={{ position: 'absolute', left: x, top: y + size * 0.62, fontSize: size * 0.5, fontWeight: 900, color, opacity: o }}>b</div>
);

/** A row of digit tiles, fading in one after another from `start`. */
const TileRow: React.FC<{ digits: number[]; x: number; y: number; color: string; start?: number; size?: number; o?: number }> = ({ digits, x, y, color, start = 0, size = TS, o = 1 }) => {
  const f = useCurrentFrame();
  const pitch = (size * PITCH) / TS;
  return (
    <>
      {digits.map((d, i) => (
        <Tile key={i} d={d} x={x + i * pitch} y={y + (1 - ease(f, start + i * 4, 10)) * 20} color={color} o={ease(f, start + i * 4, 10) * o} size={size} />
      ))}
      <Sub x={x + (digits.length - 1) * pitch + size + 4} y={y} color={color} o={ease(f, start + 16, 10) * o} size={size} />
    </>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; tex2?: string; swap?: number }> = ({
  y, tex, start, x = 1000, size = 50, color = C.ink, out, tex2, swap,
}) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  const t = tex2 && swap !== undefined && f >= swap ? tex2 : tex;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={t} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; start: number; out?: number; children: React.ReactNode; bg?: string }> = ({ x, y, w, h, border, start, out, children, bg = C.card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '22px 34px', border: border ? `6px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const ABRows: React.FC<{ x?: number; y?: number; row?: boolean; start?: number }> = ({ x = 60, y = 140, row, start = 0 }) => (
  <>
    <Eq x={x} y={y} start={start} size={46} tex={cl(GREEN, A_EQ)} />
    <Eq x={row ? x + 640 : x} y={row ? y : y + 75} start={start + 4} size={46} tex={cl(VIO, B_EQ)} />
  </>
);

type Ev = { n: number; kind: 'spot' | 'dim' | 'x' | 'ok'; at: number; until?: number };
const DIVS = [1, 2, 4, 5, 10, 20];
const Divs: React.FC<{ x: number; y: number; start: number; ev?: Ev[]; size?: number }> = ({ x, y, start, ev = [], size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {DIVS.map((n, i) => {
        let spot = 0, dim = 0, xx = 0, ok = 0;
        for (const e of ev) {
          if (e.n !== n) continue;
          const v = ease(f, e.at, 10) * (e.until === undefined ? 1 : 1 - ease(f, e.until, 10));
          if (e.kind === 'spot') spot = Math.max(spot, v);
          if (e.kind === 'dim') dim = Math.max(dim, v);
          if (e.kind === 'x') xx = Math.max(xx, v);
          if (e.kind === 'ok') ok = Math.max(ok, v);
        }
        const bg = xx > 0.5 ? C.red : ok > 0.5 ? C.green : C.card;
        const fg = xx > 0.5 || ok > 0.5 ? '#fff' : C.ink;
        return (
          <div key={n} style={{ ...fadeUp(f, start + i * 4, 10), opacity: ease(f, start + i * 4, 10) * (1 - 0.7 * dim), background: bg, color: fg, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 900, border: `5px solid ${spot > 0.5 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {xx > 0.5 ? '✗ ' : ''}{n}
          </div>
        );
      })}
    </div>
  );
};

const CH = ['60', '92', '108', '144', '148'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const ErrMark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.red} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const OkMark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={C.primary} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- scenes ----------

const RX = 380; // row x in intro / asked
const YA = 270;
const YB = 430;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = at(scene, 0, 0.5);
  const tag = at(scene, 1, 0.15);
  return (
    <>
      <TileRow digits={[1, 2, 3, 4]} x={RX} y={YA} color={GREEN} start={0} />
      {[4, 3, 2, 1].map((d, j) => {
        const i = 3 - j; // this digit sat at position i in row A
        const p = ease(f, flip + j * 5, 34);
        const x0 = RX + i * PITCH;
        const x1 = RX + j * PITCH;
        const dir = j % 2 === 0 ? -1 : 1;
        const y = YA + (YB - YA) * p + Math.sin(Math.PI * p) * 40 * dir;
        return <Tile key={d} d={d} x={x0 + (x1 - x0) * p} y={y} color={VIO} o={ease(f, flip + j * 5, 4)} />;
      })}
      <Sub x={RX + 3 * PITCH + TS + 4} y={YB} color={VIO} o={ease(f, flip + 40, 10)} />
      <div style={{ position: 'absolute', left: 1050, top: 330, background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '20px 44px', fontSize: 84, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, tag) }}>
        <Tex tex={String.raw`\gcd = \,?`} size={92} color={C.red} />
      </div>
      <Pill x={1050} y={520} color={VIO} style={{ ...fadeUp(f, tag + 10), fontSize: 48 }}>
        base b
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const LX = 90;
  return (
    <>
      <TileRow digits={[1, 2, 3, 4]} x={LX} y={230} color={GREEN} start={4} />
      <TileRow digits={[4, 3, 2, 1]} x={LX} y={390} color={VIO} start={10} />
      <Card x={850} y={140} w={1030} start={0}>
        <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.7 }}>
          <Mark on={at(scene, 0, 0.5)}>
            Base <Tex tex="b\ge 5" size={52} />
          </Mark>
          <div>
            Let <Tex tex={String.raw`g(b)=\gcd(1234_b,\,4321_b)`} size={54} />
          </div>
          <div style={{ opacity: ease(f, 6, 10) }}>
            Find <Tex tex={String.raw`g(5)+g(6)+\cdots+g(44)`} size={54} />
          </div>
          <div style={{ opacity: ease(f, 12, 10) }}>
            <Tex tex={String.raw`=\sum_{b=5}^{44} g(b)`} size={58} />
          </div>
        </div>
      </Card>
      <ChoiceRow x={90} y={660} start={(i) => (i < 3 ? at(scene, 3, 0.15 + i * 0.3) : at(scene, 4, 0.15 + (i - 3) * 0.4))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['b^3', 'b^2', 'b', '1'];
  const a1 = at(scene, 0, 0.1);
  return (
    <>
      <TileRow digits={[1, 2, 3, 4]} x={RX} y={YA} color={GREEN} start={0} />
      <TileRow digits={[4, 3, 2, 1]} x={RX} y={YB} color={VIO} start={0} />
      {labels.map((l, i) => (
        <div key={l} style={{ position: 'absolute', left: RX + i * PITCH, top: YA - 78, width: TS, textAlign: 'center', opacity: ease(f, a1 + i * 6, 10), transform: `scale(${0.7 + 0.3 * ease(f, a1 + i * 6, 10)})`, color: C.muted }}>
          <Tex tex={l} size={52} color={C.muted} />
        </div>
      ))}
      <svg width={1920} height={400} viewBox="0 0 1920 400" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {[0, 1, 2].map((i) => {
          const xr = RX + (i + 1) * PITCH + TS / 2 - 20;
          const xl = RX + i * PITCH + TS / 2 + 20;
          const o = ease(f, at(scene, 0, 0.35) + i * 14, 10);
          return (
            <g key={i} opacity={o}>
              <path d={`M ${xr} ${YA - 90} Q ${(xr + xl) / 2} ${YA - 150} ${xl + 6} ${YA - 94}`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M ${xl + 24} ${YA - 118} L ${xl + 4} ${YA - 92} L ${xl + 32} ${YA - 84}`} stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={(xr + xl) / 2 + 3} y={YA - 160} fill={C.amber} fontSize={44} fontWeight={900} textAnchor="middle" fontFamily="inherit">×b</text>
            </g>
          );
        })}
      </svg>
      <Eq x={1040} y={YA + 20} start={at(scene, 1, 0.55)} size={54} tex={cl(GREEN, A_EQ)} />
      <Eq x={1040} y={YB + 20} start={at(scene, 2, 0.55)} size={54} tex={cl(VIO, B_EQ)} />
    </>
  );
};

const makePause = (seconds: number, left: React.ReactNode, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {left}
      <Text x={90} y={120} w={1000} size={46} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1450} y={470} tick={TICK} />
    </>
  );
};

const PauseLeft1 = (
  <>
    <Eq x={90} y={200} start={0} size={56} tex={String.raw`\gcd(1234_b,\,4321_b)`} />
    <Eq x={90} y={290} start={4} size={56} tex={String.raw`g(5)+g(6)+\cdots+g(44)`} />
    <Eq x={90} y={400} start={8} size={50} tex={cl(GREEN, A_EQ)} />
    <Eq x={90} y={480} start={12} size={50} tex={cl(VIO, B_EQ)} />
    <ChoiceRow x={90} y={640} start={() => 14} />
  </>
);

const Shrink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cancelAt = L(2, 0.35);
  const yarr = 565;
  const arrow = ease(f, L(6, 0.05), 14);
  return (
    <>
      <ABRows start={0} />
      <Eq y={130} start={L(0, 0.1)} tex={String.raw`g\mid A\ \text{and}\ g\mid B\ \Rightarrow\ g\mid 4A-B`} size={46} />
      <Eq y={300} start={L(2, 0.05)} tex={String.raw`-B=-4b^3-3b^2-2b-1`} tex2={String.raw`-B=\cancel{-4b^3}-3b^2-2b-1`} swap={cancelAt} />
      {/* second line of L3: the 4b^3 in 4A is struck at the same moment */}
      <Eq y={215} start={L(1, 0.35)} tex={String.raw`4A=4b^3+8b^2+12b+16`} tex2={String.raw`4A=\cancel{4b^3}+8b^2+12b+16`} swap={cancelAt} />
      <Eq y={385} start={L(2, 0.6)} tex={String.raw`4A-B=5b^2+10b+15`} />
      <Eq y={470} start={L(3, 0.35)} tex={String.raw`=5(${BRACKET})`} />
      <Eq y={555} start={L(4, 0.4)} tex={String.raw`A=b(${BRACKET})+4`} />
      <Eq y={640} start={L(5, 0.5)} tex={String.raw`5A=b\cdot5(${BRACKET})+20`} />
      {/* L7: arrow from the 5A row back to the 4A-B row */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M 1790 668 C 1900 650 1900 500 1730 494`} stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round" opacity={arrow} strokeDasharray={1} />
        <path d="M 1758 470 L 1726 494 L 1762 514" stroke={C.red} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={arrow} />
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 400, ...fadeUp(f, L(6, 0.45)) }}>
        <div style={{ display: 'inline-block', background: C.card, border: `7px solid ${C.green}`, borderRadius: 32, padding: '4px 44px', boxShadow: '0 10px 30px rgba(33,196,93,0.18)' }}>
          <Tex tex={String.raw`g\mid 20`} size={140} color={C.green} />
        </div>
      </div>
      <Divs x={60} y={680} start={L(7, 0.2)} />
    </>
  );
};

const TermRow: React.FC<{ x: number; y: number; terms: string[]; labels: string[]; color: string; start: number; labelStart: (i: number) => number; slot?: number; out?: number }> = ({ x, y, terms, labels, color, start, labelStart, slot = 215, out }) => {
  const f = useCurrentFrame();
  return (
    <>
      {terms.map((t, i) => {
        const odd = labels[i] === 'odd';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * slot, top: y, width: slot - 15, textAlign: 'center', ...fadeUp(f, start + i * 3), opacity: ease(f, start + i * 3, 14) * (out === undefined ? 1 : 1 - ease(f, out, 8)) }}>
            <Tex tex={t} size={54} color={color} />
            <div style={{ marginTop: 8, fontSize: 46, fontWeight: 900, color: odd ? C.red : C.green, opacity: ease(f, labelStart(i), 10) }}>{labels[i]}</div>
          </div>
        );
      })}
    </>
  );
};

const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ev: Ev[] = [
    { n: 2, kind: 'spot', at: L(0, 0.5), until: L(1, 0.1) },
    { n: 4, kind: 'spot', at: L(0, 0.5), until: L(1, 0.1) },
    ...[2, 4, 10, 20].map((n): Ev => ({ n, kind: 'dim', at: L(1, 0.5), until: L(2, 0.1) })),
    { n: 2, kind: 'ok', at: L(2, 0.8) },
    { n: 4, kind: 'spot', at: L(3, 0.1), until: L(5, 0.3) },
    { n: 4, kind: 'x', at: L(5, 0.5) },
    { n: 20, kind: 'x', at: L(5, 0.6) },
  ];
  const tag = (txt: string, a: number, b: number, y: number, col: string) => (
    <div style={{ position: 'absolute', left: 60, top: y, opacity: ease(f, a, 10) * (1 - ease(f, b, 10)) }}>
      <div style={{ display: 'inline-block', background: col, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: 58, fontWeight: 900 }}>{txt}</div>
    </div>
  );
  const note = (txt: React.ReactNode, a: number, b: number, y: number) => (
    <div style={{ position: 'absolute', left: 60, top: y, width: 900, fontSize: 48, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, a, 10) * (1 - ease(f, b, 10)) }}>{txt}</div>
  );
  return (
    <>
      <Divs x={60} y={700} start={0} ev={ev} />
      {tag('b even', L(1, 0.05), L(2, 0.05), 150, VIO)}
      {note(<>Only the last term is odd, so B is odd and g is odd.</>, L(1, 0.5), L(2, 0.05), 260)}
      {tag('b odd', L(2, 0.05), L(3, 0.05), 150, GREEN)}
      {note(<>A and B are both even, so 2 divides g.</>, L(2, 0.7), L(3, 0.05), 260)}
      {tag('b mod 4', L(3, 0.05), L(6), 150, VIO)}
      {note(<>A mod 4 only depends on b mod 4. Plug in the remainder!</>, L(3, 0.4), L(6), 260)}
      {/* right panel */}
      <TermRow x={1000} y={160} terms={['4b^3', '+3b^2', '+2b', '+1']} labels={['even', 'even', 'even', 'odd']} color={VIO} start={L(1, 0.05)} labelStart={(i) => L(1, 0.2 + i * 0.15)} slot={215} out={L(2, 0)} />
      <TermRow x={1000} y={160} terms={['b^3', '+2b^2', '+3b', '+4']} labels={['odd', 'even', 'odd', 'even']} color={GREEN} start={L(2, 0.05)} labelStart={(i) => L(2, 0.25 + i * 0.1)} slot={215} out={L(3, 0)} />
      <TermRow x={1000} y={400} terms={['4b^3', '+3b^2', '+2b', '+1']} labels={['even', 'odd', 'even', 'odd']} color={VIO} start={L(2, 0.55)} labelStart={(i) => L(2, 0.7 + i * 0.07)} slot={215} out={L(3, 0)} />
      <Eq x={1000} y={300} start={L(4, 0.05)} tex={String.raw`b\to1:\ A(1)=10`} size={54} />
      <Eq x={1000} y={400} start={L(4, 0.5)} tex={String.raw`b\to3:\ A(3)=58`} size={54} />
      <Eq x={1000} y={500} start={L(5, 0.2)} tex={String.raw`10=4\cdot2+{\color{#ef4343}2}`} size={54} />
      <Eq x={1000} y={590} start={L(5, 0.3)} tex={String.raw`58=4\cdot14+{\color{#ef4343}2}`} size={54} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [4, 10, 26, 58, 112];
  const fr = [0.2, 0.37, 0.53, 0.7, 0.87];
  const X0 = 330;
  const W = 190;
  const glow = ease(f, L(2, 0.1), 12);
  return (
    <>
      <ABRows x={60} y={125} row start={0} />
      <div style={{ position: 'absolute', left: 60, top: 270, fontSize: 52, fontWeight: 900, color: C.muted, ...fadeUp(f, 0) }}>remainder r</div>
      <div style={{ position: 'absolute', left: 60, top: 370, ...fadeUp(f, 4) }}>
        <Tex tex="A(r)" size={56} color={C.muted} />
      </div>
      {vals.map((v, i) => {
        const hOn = ease(f, L(0, 0.35 + i * 0.11), 8);
        const vOn = ease(f, L(1, fr[i]), 8);
        const hl = i === 1 ? glow : 0;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: X0 + i * W, top: 250, width: W - 20, height: 230, borderRadius: 24, background: hl > 0 ? `rgba(12,194,129,${0.22 * hl})` : 'transparent', border: `6px solid ${hl > 0 ? C.primary : 'transparent'}`, boxSizing: 'border-box' }} />
            <div style={{ position: 'absolute', left: X0 + i * W, top: 262, width: W - 20, textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO, opacity: hOn }}>{i}</div>
            <div style={{ position: 'absolute', left: X0 + i * W, top: 372, width: W - 20, textAlign: 'center', fontSize: 70, fontWeight: 900, color: hl > 0 ? C.primary : C.ink, opacity: vOn, transform: `scale(${0.7 + 0.3 * vOn})` }}>{v}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 1360, top: 262, fontSize: 44, fontWeight: 800, color: C.muted, width: 500, opacity: ease(f, L(2, 0.1), 10) }}>
        a multiple of 5
      </div>
      <Eq x={90} y={535} start={L(2, 0.6)} size={54} tex={String.raw`B(1)=4+3+2+1=10`} />
      <OkMark x={900} y={535} start={L(2, 0.8)} />
      <Eq x={90} y={640} start={L(2, 0.5)} size={52} tex={String.raw`5\mid g\iff b=6,\ 11,\ 16,\ 21,\ \dots`} />
    </>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X0 = 150;
  const CW = 172;
  const Y0 = 115;
  const RH = 148;
  const rows = [0, 1, 2, 3];
  const ans = L(5, 0.75);
  const dimGrid = 1 - 0.8 * ease(f, L(5, 0.0), 12);
  return (
    <>
      <div style={{ opacity: dimGrid }}>
        {rows.map((r) =>
          Array.from({ length: 10 }, (_, c) => {
            const b = 5 + r * 10 + c;
            const g = gOf(b);
            const e = b % 10;
            const five = e === 1 || e === 6;
            const odd = b % 2 === 1;
            const m5 = ease(f, L(0, 0.12 + (five ? 0 : 0) + 0.015 * (r * 10 + c)), 8);
            const m2 = ease(f, L(0, 0.55 + 0.01 * (r * 10 + c)), 8);
            let fillAt: number;
            if (e === 1) fillAt = L(1, 0.2);
            else if (e === 6) fillAt = L(1, 0.7);
            else fillAt = L(2, 0.05 + (r * 0.22) + c * 0.01);
            const fill = ease(f, fillAt, 8);
            const col = g === 10 ? C.green : g === 5 ? C.amber : g === 2 ? VIO : C.muted;
            const x = X0 + c * CW;
            const y = Y0 + r * RH;
            return (
              <div key={b} style={{ position: 'absolute', left: x, top: y, width: CW - 12, height: RH - 12, boxSizing: 'border-box', background: C.card, borderRadius: 16, border: `4px solid ${five ? (g === 10 && fill > 0 ? C.green : C.line) : C.line}`, boxShadow: '0 3px 10px rgba(30,40,80,0.05)' }}>
                <div style={{ position: 'absolute', left: 10, top: 2, fontSize: 44, fontWeight: 800, color: C.muted }}>{b}</div>
                <div style={{ position: 'absolute', right: 8, top: 4, fontSize: 42, fontWeight: 900, color: YEL, opacity: five ? m5 : 0 }}>×5</div>
                <div style={{ position: 'absolute', right: 8, bottom: 4, fontSize: 42, fontWeight: 900, color: VIO, opacity: odd ? m2 * (1 - 0.0) : 0 }}>×2</div>
                <div style={{ position: 'absolute', left: 8, bottom: 0, fontSize: g === 10 ? 66 : 58, fontWeight: 900, color: col, opacity: fill, transform: `scale(${0.6 + 0.4 * fill})`, transformOrigin: 'left bottom' }}>{g}</div>
              </div>
            );
          }),
        )}
        <div style={{ position: 'absolute', left: X0 - 14, top: Y0 - 10, width: 10 * CW + 4, height: RH + 8, border: `7px solid ${C.green}`, borderRadius: 22, boxSizing: 'border-box', opacity: ease(f, L(3, 0.1), 10) }} />
      </div>
      <Eq x={150} y={715} start={L(3, 0.2)} size={52} tex={String.raw`10+5+4\times2+4\times1=27`} />
      <Eq x={1000} y={715} start={L(4, 0.5)} size={56} tex={String.raw`4\times27=108`} />
      {f >= ans && (
        <>
          <Sequence from={L(5, 0.9)} durationInFrames={60} layout="none">
            <Audio src={CHIME} volume={0.3} />
          </Sequence>
          <div style={{ position: 'absolute', left: 960 - 330, top: 250, width: 660, height: 300, borderRadius: 48, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 36, fontSize: 170, fontWeight: 900, transform: `scale(${pop(f, ans)})`, boxShadow: '0 18px 50px rgba(33,196,93,0.4)' }}>
            <span style={{ opacity: 0.75, fontSize: 130 }}>C</span>
            108
          </div>
          <Confetti x={960} y={400} start={ans + 4} seed={7} />
        </>
      )}
    </>
  );
};

const Digits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = L(3, 0.0);
  const fo = 1 - ease(f, out, 10);
  return (
    <>
      <Eq x={1000} y={150} start={L(0, 0.4)} out={out} size={54} tex={String.raw`1234\to1+2+3+4=10`} />
      <Eq x={1000} y={250} start={L(1, 0.05)} out={out} size={54} tex={String.raw`1234=9\times137+1`} />
      <Eq x={1000} y={340} start={L(1, 0.45)} out={out} size={54} tex={String.raw`10=9\times1+1`} />
      <div style={{ position: 'absolute', left: 1000, top: 430, fontSize: 50, fontWeight: 900, color: C.green, opacity: ease(f, L(1, 0.65), 10) * fo }}>both leave remainder 1</div>
      <Eq x={1000} y={540} start={L(2, 0.15)} out={out} size={54} tex={String.raw`10=9+1`} />
      <Eq x={1000} y={630} start={L(2, 0.55)} out={out} size={54} tex={String.raw`b=(b-1)+1`} />
      <div style={{ position: 'absolute', left: 90, top: 150, width: 800, fontSize: 52, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, L(0, 0.1), 10) * fo }}>The nines test in base ten</div>
      <div style={{ position: 'absolute', left: 90, top: 280, width: 800, fontSize: 52, fontWeight: 800, lineHeight: 1.3, color: VIO, opacity: ease(f, L(2, 0.5), 10) * fo }}>In base b: any divisor of b−1 works</div>
      <TileRow digits={[1, 2, 3, 4]} x={90} y={260} color={GREEN} start={L(3, 0.0)} />
      <TileRow digits={[4, 3, 2, 1]} x={90} y={430} color={VIO} start={L(3, 0.1)} />
      <Eq x={1000} y={290} start={L(3, 0.35)} size={56} tex={String.raw`A\equiv1+2+3+4=10`} />
      <Eq x={1000} y={460} start={L(3, 0.55)} size={56} tex={String.raw`B\equiv4+3+2+1=10`} />
      <div style={{ position: 'absolute', left: 1000, top: 590, fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, L(3, 0.7), 10) }}>(when d divides b−1)</div>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={100} y={130} start={L(0, 0.2)} size={52} tex={String.raw`b-1\ \text{even}\ \Rightarrow\ 2\mid A,\ 2\mid B`} />
      <Eq x={100} y={215} start={L(0, 0.6)} size={52} tex={String.raw`5\mid b-1\ \Rightarrow\ 5\mid A,\ 5\mid B`} />
      <Eq x={100} y={315} start={L(1, 0.25)} size={56} tex={String.raw`\gcd(b-1,10)\mid g(b)`} />
      <div style={{ position: 'absolute', left: 100, top: 415, border: `7px solid ${C.green}`, borderRadius: 26, padding: '4px 36px', opacity: ease(f, L(2, 0.5), 10), transform: `translateY(${(1 - ease(f, L(2, 0.5), 10)) * 20}px)` }}>
        <Tex tex={String.raw`g(b)=\gcd(b-1,10)`} size={66} color={C.green} />
      </div>
      <div style={{ position: 'absolute', left: 100, top: 548, fontSize: 40, fontWeight: 800, color: C.muted, width: 1700, opacity: ease(f, L(2, 0.7), 10) }}>
        Solution 1: 2 only for odd b, never 4, 5 only when b ends in 1 or 6
      </div>
      <Card x={100} y={615} w={800} start={L(3, 0.15)} border={C.line}>
        <Tex tex={String.raw`b=11:\ \gcd(10,10)=10`} size={50} />
      </Card>
      <Card x={960} y={615} w={800} start={L(3, 0.6)} border={C.line}>
        <Tex tex={String.raw`b=6:\ \gcd(5,10)=5`} size={50} />
      </Card>
      <Card x={100} y={752} w={1660} start={L(4, 0.2)} bg={C.violetSoft}>
        <div style={{ fontSize: 44, fontWeight: 800, color: VIO }}>Tip: base b digits + divisibility → digit sum. Pair it with a ceiling.</div>
      </Card>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; head: string; start: number; l1: string; l1at: number; l2: string; l2at: number; note?: string; noteAt?: number; xAt?: number }> = ({ x, y, head, start, l1, l1at, l2, l2at, note, noteAt = 0, xAt }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={870} h={350} border={C.red} start={start}>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.red, marginBottom: 10 }}>{head}</div>
      <div style={{ opacity: ease(f, l1at, 10), minHeight: 62 }}>
        <Tex tex={l1} size={48} />
      </div>
      <div style={{ opacity: ease(f, l2at, 10), minHeight: 62, marginTop: 8 }}>
        <Tex tex={l2} size={48} />
      </div>
      {note && (
        <div style={{ opacity: ease(f, noteAt, 10), marginTop: 8 }}>
          <Tex tex={note} size={48} color={C.red} />
        </div>
      )}
      {xAt !== undefined && <ErrMark x={790} y={18} start={xAt} />}
    </Card>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={50} y={120} head="A · 60" start={L(0, 0.05)} l1={String.raw`\text{odd}\to2,\ \text{even}\to1`} l1at={L(0, 0.4)} l2={String.raw`20\times(2+1)=60`} l2at={L(1, 0.4)} xAt={L(1, 0.9)} />
      <TrapCard x={1000} y={120} head="B · 92" start={L(2, 0.05)} l1={String.raw`\text{ends in }6\to1,\ \text{not }5`} l1at={L(2, 0.5)} l2={String.raw`108-4\cdot4=108-16=92`} l2at={L(3, 0.3)} xAt={L(3, 0.9)} />
      <TrapCard x={50} y={480} head="D · 144" start={L(4, 0.05)} l1={String.raw`\text{extra: }5+1+1+1+1=9`} l1at={L(4, 0.55)} l2={String.raw`108+4\times9=108+36=144`} l2at={L(5, 0.4)} xAt={L(5, 0.9)} />
      <TrapCard x={1000} y={480} head="E · 148" start={L(6, 0.05)} l1={String.raw`\text{ends in }1\to20,\ \text{not }10`} l1at={L(6, 0.55)} l2={String.raw`108+4\times10=148`} l2at={L(7, 0.2)} note={String.raw`A(1),\,A(3)\equiv2\pmod 4`} noteAt={L(7, 0.6)} xAt={L(7, 0.95)} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <TileRow digits={[1, 2, 3]} x={140} y={250} color={GREEN} start={0} />
      <TileRow digits={[3, 2, 1]} x={140} y={420} color={VIO} start={8} />
      <Card x={1000} y={260} w={880} start={at(scene, 0, 0.5)}>
        <Tex tex={String.raw`g(4)+g(5)+\cdots+g(15)=\,?`} size={48} />
      </Card>
      <div style={{ position: 'absolute', left: 1000, top: 440, fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, at(scene, 0, 0.6), 10) }}>
        <Tex tex={String.raw`g(b)=\gcd(123_b,\,321_b)`} size={52} color={C.muted} />
      </div>
    </>
  );
};

const PauseLeft2 = (
  <>
    <Eq x={90} y={220} start={0} size={56} tex={String.raw`\gcd(123_b,\,321_b)`} />
    <Eq x={90} y={320} start={4} size={56} tex={String.raw`g(4)+g(5)+\cdots+g(15)`} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vals = [3, 2, 1, 6, 1, 2, 3, 2, 1, 6, 1, 2];
  const CW = 140;
  const X0 = 100;
  const Y0 = 575;
  return (
    <>
      <Eq x={90} y={120} start={L(0, 0.05)} size={50} tex={cl(GREEN, 'A=b^2+2b+3')} />
      <Eq x={760} y={120} start={L(0, 0.12)} size={50} tex={cl(VIO, 'B=3b^2+2b+1')} />
      <Eq x={90} y={200} start={L(0, 0.35)} size={50} tex={String.raw`3A-B=4b+8=4(b+2)`} />
      <Eq x={90} y={285} start={L(0, 0.7)} size={50} tex={String.raw`4A=b\cdot4(b+2)+12\ \Rightarrow\ g\mid12`} />
      <Eq x={90} y={385} start={L(1, 0.1)} size={50} tex={String.raw`\text{digit sum }1+2+3=6`} />
      <Eq x={90} y={470} start={L(1, 0.55)} size={54} tex={String.raw`g(b)=\gcd(b-1,6)`} color={C.green} />
      {vals.map((v, i) => {
        const o = ease(f, L(2, 0.12 + i * 0.03), 8);
        return (
          <div key={i} style={{ position: 'absolute', left: X0 + i * CW + (i >= 6 ? 30 : 0), top: Y0, width: CW - 10, height: 120, boxSizing: 'border-box', background: C.card, borderRadius: 16, border: `4px solid ${C.line}`, opacity: o }}>
            <div style={{ position: 'absolute', left: 10, top: 2, fontSize: 36, fontWeight: 800, color: C.muted }}>{4 + i}</div>
            <div style={{ position: 'absolute', right: 14, bottom: 0, fontSize: 64, fontWeight: 900, color: v === 6 ? C.green : v === 1 ? C.muted : VIO }}>{v}</div>
          </div>
        );
      })}
      {[0, 1].map((h) => (
        <div key={h} style={{ position: 'absolute', left: X0 + h * (6 * CW + 30), top: Y0 + 128, width: 6 * CW - 10, textAlign: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, L(2, 0.5 + h * 0.15), 10) }}>
          <Tex tex={String.raw`=15`} size={54} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1300, top: 360, background: C.green, color: '#fff', borderRadius: 40, padding: '10px 50px', fontSize: 100, fontWeight: 900, opacity: ease(f, L(2, 0.82), 10), transform: `scale(${0.8 + 0.2 * ease(f, L(2, 0.82), 10)})`, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
        30
      </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={160} y={190} w={1600} start={at(scene, 0, 0.15)} border={GREEN}>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>Shrink the GCD to a small ceiling, then test each prime with remainders.</div>
      </Card>
      <Card x={160} y={470} w={1600} start={at(scene, 1, 0.15)} border={VIO}>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.3 }}>Digit sum in base b shows which factors always appear.</div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, PauseLeft1, 'Which choice is the total?'),
  's1-shrink': Shrink,
  's1-two': Two,
  's1-five': Five,
  's1-table': Table,
  's2-digits': Digits,
  's2-rule': Rule,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, PauseLeft2, 'What is the total?'),
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the two flipped tile rows + "gcd = ?", no answer.
export const Thumb: React.FC = () => {
  const P = 124;
  const S = 112;
  const X = 30;
  const row = (digits: number[], y: number, col: string) => (
    <>
      {digits.map((d, i) => (
        <g key={i}>
          <rect x={X + i * P} y={y} width={S} height={S} rx={24} fill="#fff" stroke={col} strokeWidth={9} />
          <text x={X + i * P + S / 2} y={y + S / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={78} fontWeight={900} fill={col} fontFamily="inherit">{d}</text>
        </g>
      ))}
      <text x={X + 4 * P - 6} y={y + S + 4} fontSize={56} fontWeight={900} fill={col} fontFamily="inherit">b</text>
    </>
  );
  const arc = (x1: number, x2: number) => (
    <g stroke={C.amber} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={`M ${x1} 190 C ${x1} 245 ${x2} 245 ${x2} 296`} />
      <path d={`M ${x2 - 20} 270 L ${x2} 298 L ${x2 + 20} 270`} />
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', 'Digits,', <span key="f" style={{ color: C.red }}>Flipped!</span>]}>
      <svg viewBox="0 0 560 660" style={{ width: '100%', height: '100%' }}>
        {row([1, 2, 3, 4], 60, GREEN)}
        {arc(X + S / 2, X + 3 * P + S / 2)}
        {arc(X + 3 * P + S / 2, X + S / 2)}
        {row([4, 3, 2, 1], 310, VIO)}
        <rect x={80} y={500} width={400} height={130} rx={40} fill="#fff" stroke={C.red} strokeWidth={10} />
        <text x={280} y={567} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill={C.red} fontFamily="inherit">gcd = ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
