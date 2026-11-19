import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, AMB, BLU, Card, Chime, Chip, Eq, F, GRN, GridG, INK, MUT, Mark, PartTag, RED, Show, SvgText, VIO, Walker, cellX, cellY, rc, tA, tB, tG, tV, win } from './parts';

// ===================================================================================== proof-rt
export const ProofRt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const qLabel = g(0, 0.72);
  // row 2 tokens
  const k = (t: number) => ({ opacity: g(1, t), transform: `translateY(${(1 - g(1, t)) * 18}px)`, display: 'inline-block' as const });
  const L4 = (t: number) => g(3, t);
  const flip = (t: number) => L4(t);
  const X: React.FC<{ t: number }> = ({ t }) => (
    <span style={{ display: 'inline-grid' }}>
      <span style={{ gridArea: '1/1', opacity: 1 - flip(t) }}><Tex tex="x" size={64} /></span>
      <span style={{ gridArea: '1/1', opacity: flip(t) }}><Tex tex={tA('a')} size={64} /></span>
    </span>
  );
  const collapse = L4(0.45);
  const strike = L4(0.54);
  const row3On = L4(0.0);
  const zeroPop = pop(f, A(scene, 3, 0.45));
  return (
    <>
      <PartTag n={1} />
      {/* row 1 */}
      <Show x={140} y={215} a={A(scene, 0, 0.3)}>
        <Tex tex={`P(x)\\div(x-${tA('a')})=${'{\\color{#8a91a0}Q(x)}'}\\ \\text{remainder } ${tG('R')}`} size={60} />
      </Show>
      <Show x={745} y={283} a={A(scene, 0, 0.72)}><span style={{ fontSize: 40, fontWeight: 800, color: MUT, opacity: qLabel }}>quotient</span></Show>
      {/* row 2 key identity */}
      <Show x={130} y={335} a={A(scene, 1, 0.02)}>
        <div style={{ border: `5px solid ${GRN}`, borderRadius: 24, padding: '8px 30px', background: C.card, opacity: 1, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={k(0.05)}><Tex tex="P(x)=" size={72} /></span>
          <span style={k(0.3)}><Tex tex={`(x-${tA('a')})`} size={72} /></span>
          <span style={k(0.52)}><Tex tex={`\\cdot{\\color{#8a91a0}Q(x)}`} size={72} /></span>
          <span style={k(0.75)}><Tex tex={`+${tG('R')}`} size={72} /></span>
        </div>
      </Show>
      {/* L3 degree note */}
      <Show x={140} y={470} a={A(scene, 2, 0.05)}>
        <Tex tex={`\\deg R<\\deg(x-a)=${g(2, 0.55) > 0.5 ? '\\colorbox{#fdecc4}{$1$}' : '1'}\\ \\Rightarrow\\ R\\text{ is a number}`} size={52} />
      </Show>
      {/* row 3 */}
      <Show x={140} y={555} a={A(scene, 3, 0.0)} b={undefined}>
        <div style={{ display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex="P(" size={64} /><X t={0.03} /><Tex tex=")=" size={64} />
          <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', margin: '0 4px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 1 - collapse, transform: `scale(${1 - collapse * 0.4})` }}>
              <Tex tex="(" size={64} /><X t={0.1} /><Tex tex={`-${tA('a')})`} size={64} />
            </span>
            <span style={{ position: 'absolute', left: 0, right: 0, top: -6, textAlign: 'center', fontSize: 84, fontWeight: 900, color: AMB, transform: `scale(${zeroPop})`, opacity: Math.min(1, collapse * 3) }}>0</span>
          </span>
          <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', opacity: 1 - 0.65 * strike }}>
            <Tex tex="\cdot Q(" size={64} /><X t={0.17} /><Tex tex=")" size={64} />
            <span style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 6, background: MUT, borderRadius: 3, transform: `scaleX(${strike})`, transformOrigin: 'left' }} />
          </span>
          <Tex tex={`+${tG('R')}`} size={64} />
        </div>
      </Show>
      {/* row 4 */}
      <Show x={140} y={665} a={A(scene, 3, 0.6)}>
        <div style={{ border: `6px solid ${GRN}`, borderRadius: 22, padding: '6px 34px', background: C.primarySoft }}>
          <Tex tex={`${tG('P(')}${tA('a')}${tG(')')}=${tG('R')}`} size={76} />
        </div>
      </Show>
      {/* right: zero pop + hook stamp */}
      {zeroPop > 0.02 && g(3, 0.72) < 0.9 && (
        <div style={{ position: 'absolute', left: 1420, top: 340, width: 220, height: 220, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 150, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${zeroPop})`, opacity: 1 - g(3, 0.7), boxShadow: '0 14px 34px rgba(245,159,10,0.4)' }}>0</div>
      )}
      <Show x={1230 + (1 - g(3, 0.72, 16)) * 400} y={650} a={A(scene, 3, 0.72)} up={false}>
        <div style={{ background: C.card, border: `5px solid ${AMB}`, borderRadius: 22, padding: '8px 26px', boxShadow: '0 8px 26px rgba(30,40,80,0.1)' }}>
          <Tex tex={`x=${tA('1')}:\\ 1^{100}+1=${tG('2')}`} size={46} />
        </div>
      </Show>
    </>
  );
};

// ===================================================================================== proof-crt
const NUMS = range(15);

/** Frame each number n is placed, for the proof-crt scene. */
export const crtTimes = (scene: Parameters<SceneComponent>[0]['scene']) => {
  const t: number[] = [];
  t[0] = A(scene, 1, 0.55);
  t[1] = A(scene, 1, 0.64);
  t[2] = A(scene, 1, 0.76);
  t[3] = A(scene, 2, 0.05);
  const s4 = A(scene, 2, 0.72);
  const e = A(scene, 3, 0.18);
  const step = Math.max(4, Math.min(8, Math.floor((e - s4) / 11)));
  for (let n = 4; n < 15; n++) t[n] = s4 + (n - 4) * step;
  return t;
};

export const ProofCrt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const times = crtTimes(scene);
  const L8 = ease(f, A(scene, 8, 0), 18);
  const s = 1 - 0.4 * L8;
  const tx = 952 * L8;
  const ty = 202 * L8;
  const panelO = 1 - ease(f, A(scene, 8, 0), 8);
  const panelR = 1 - ease(f, A(scene, 7, 0), 8);
  const sweep = ease(f, A(scene, 3, 0.3), 26);
  const sweepO = 1 - ease(f, A(scene, 3, 0.62), 10);
  const ghost = g(3, 0.6, 6) * (1 - g(6, 0.8, 6));
  const shake = Math.sin(f * 1.3) * 8 * ghost;
  const glow = g(7, 0.62);
  const eightPulse = 1 + 0.35 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - A(scene, 7, 0.9)) / 16)) * Math.PI));
  const tagV = win(f, A(scene, 2, 0.2), A(scene, 2, 0.5));
  const tagB = win(f, A(scene, 2, 0.4), A(scene, 2, 0.7));
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 124, fontSize: 34, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>Shortcut 2: Chinese Remainder Theorem</div>
      <GridG
        s={s}
        tx={tx}
        ty={ty}
        numAt={(n) => times[n]}
        lines={g(0, 0.04, 22)}
        rowHdr={A(scene, 0, 0.5)}
        colHdr={A(scene, 0, 0.82)}
        hdrLit={{ row: 2, col: 3, a: A(scene, 7, 0.62) }}
        hl={[{ r: 2, c: 3, color: GRN, a: A(scene, 7, 0.62), w: 9 }]}
        inSvg={
          <>
            <g opacity={1 - F(f, A(scene, 3, 0.35), 10)}><Walker times={times} first={A(scene, 1, 0.45)} /></g>
            <rect x={513} y={268} width={744} height={384} rx={18} fill="none" stroke={GRN} strokeWidth={10} strokeDasharray={2300} strokeDashoffset={2300 * (1 - sweep)} opacity={sweepO} />
            {ghost > 0.01 && (
              <g opacity={ghost} transform={`translate(${shake} 0)`}>
                <rect x={cellX(3) + 14} y={cellY(2) + 6} width={58} height={50} rx={10} fill={C.card} stroke={RED} strokeWidth={4} strokeDasharray="8 6" />
                <SvgText x={cellX(3) + 43} y={cellY(2) + 32} t="?" size={44} color={RED} />
              </g>
            )}
          </>
        }
        extras={
          <>
            {tagV > 0.01 && <div style={{ position: 'absolute', left: 60, top: 305, opacity: tagV, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>3 ÷ 3 → 0</div>}
            {tagB > 0.01 && <div style={{ position: 'absolute', left: 1035, top: 60, opacity: tagB, background: BLU, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap', transform: 'translateX(-50%)' }}>3 ÷ 5 → 3</div>}
            <Mark x={cellX(3) + 18} y={cellY(2) + 7} a={A(scene, 6, 0.82)} b={A(scene, 7, 0.0)} ok={false} s={50} />
            {/* pulse for 8 */}
            {glow > 0.01 && <div style={{ position: 'absolute', left: cellX(3) - 40, top: cellY(2) - 40, width: 80, height: 80, borderRadius: 40, background: GRN, color: '#fff', fontSize: 56 * eightPulse, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, A(scene, 7, 0.9), 6) }}>8</div>}
          </>
        }
      />
      {/* L5 panel */}
      <div style={{ opacity: panelR }}>
        <Show x={1350} y={265} a={A(scene, 4, 0.05)}><span style={{ fontSize: 44, fontWeight: 800 }}><Tex tex="A,\ B" size={52} /> in one cell</span></Show>
        <Show x={1350} y={345} a={A(scene, 4, 0.55)}><span style={{ fontSize: 44, fontWeight: 800 }}><Tex tex="A-B" size={52} />: multiple of <span style={{ color: VIO, fontSize: 56, fontWeight: 900 }}>3</span></span></Show>
        <Show x={1350} y={420} a={A(scene, 4, 0.88)}><span style={{ fontSize: 44, fontWeight: 800 }}>and a multiple of <span style={{ color: BLU, fontSize: 56, fontWeight: 900 }}>5</span></span></Show>
        <Show x={1350} y={500} a={A(scene, 5, 0.1)}>
          <span style={{ background: C.card, borderRadius: 999, padding: '6px 24px', fontSize: 40, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}><span style={{ color: VIO }}>3</span>, <span style={{ color: BLU }}>5</span> share no factor</span>
        </Show>
        <Show x={1350} y={575} a={A(scene, 5, 0.7)}><span style={{ fontSize: 44, fontWeight: 900 }}>→ multiple of <span style={{ color: BLU, fontSize: 56 }}>15</span></span></Show>
        {/* L6 number line */}
        <Show x={1330} y={690} a={A(scene, 6, 0.1)}>
          <svg width={560} height={130} viewBox="0 0 560 130">
            <line x1={30} y1={40} x2={510} y2={40} stroke={INK} strokeWidth={5} strokeLinecap="round" />
            {range(15).map((n) => <line key={n} x1={30 + n * (480 / 14)} y1={30} x2={30 + n * (480 / 14)} y2={50} stroke={INK} strokeWidth={3} />)}
            <text x={30} y={90} fontFamily="Nunito" fontWeight={900} fontSize={44} textAnchor="middle" fill={INK}>0</text>
            <text x={510} y={90} fontFamily="Nunito" fontWeight={900} fontSize={44} textAnchor="middle" fill={INK}>14</text>
            <path d={`M 10 70 L 10 80 L 490 80 L 490 70`} fill="none" stroke={MUT} strokeWidth={0} />
          </svg>
        </Show>
        <Show x={1330} y={788} a={A(scene, 6, 0.5)}><span style={{ fontSize: 40, fontWeight: 800, color: MUT }}>differ by 1 to 14</span></Show>
      </div>
      {/* L7 */}
      <div style={{ opacity: panelO }}>
        <Show x={510} y={705} a={A(scene, 7, 0.1)}><span style={{ fontSize: 48, fontWeight: 900 }}>15 numbers → 15 cells → <span style={{ color: GRN }}>one each</span></span></Show>
        <Show x={510} y={775} a={A(scene, 7, 0.86)}>
          <span style={{ background: C.card, borderRadius: 999, padding: '6px 26px', fontSize: 42, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: GRN }}>2</span> by <span style={{ color: VIO }}>3</span>, <span style={{ color: GRN }}>3</span> by <span style={{ color: BLU }}>5</span> → <span style={{ color: GRN }}>8</span>
          </span>
        </Show>
      </div>
      {/* L8 recap */}
      <Show x={140} y={340} a={A(scene, 8, 0.3)}>
        <Tex tex={`(${tA('a')}-${tA('a')})=${'{\\color{#f59f0a}0}'}`} size={86} />
      </Show>
      <Show x={140} y={470} a={A(scene, 8, 0.4)}><span style={{ fontSize: 50, fontWeight: 900, color: AMB }}>one bracket → 0</span></Show>
      <Show x={1040} y={640} a={A(scene, 8, 0.66)}><span style={{ fontSize: 50, fontWeight: 900, color: GRN }}>one grid → filled exactly once</span></Show>
    </>
  );
};
