import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { A, Bar, CHIME, Card, Chip, FAIR, G, GREY, L, Lbl, NEVER, OK, P, Safe, SumRow, THIRDS, TexRow, mix3, tcol, win } from './parts';

const gu = (s: string) => tcol(G, s);
const pv = (s: string) => tcol(P, s);
const aw = (s: string) => tcol(A, s);
const FADE = '#8a91a0';

// ============================================================ shift
export const Shift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowY = [215, 355, 495];
  const left = [
    `\\dfrac{x+8}{x-1}=\\dfrac{{\\color{${FADE}}(x-1)}+${gu('9')}}{x-1}=`,
    `\\dfrac{2y+30}{y-1}=\\dfrac{{\\color{${FADE}}2(y-1)}+${pv('32')}}{y-1}=`,
    `\\dfrac{3z+72}{z-1}=\\dfrac{{\\color{${FADE}}3(z-1)}+${aw('75')}}{z-1}=`,
  ];
  const right = [`${gu('1')}+\\dfrac{${gu('9')}}{${gu('u')}}`, `${pv('2')}+\\dfrac{${pv('32')}}{${pv('v')}}`, `${aw('3')}+\\dfrac{${aw('75')}}{${aw('w')}}`];
  const startL = [L(scene, 2, 0.12), L(scene, 3, 0.12), L(scene, 4, 0.12)];
  const startR = [L(scene, 2, 0.6), L(scene, 3, 0.62), L(scene, 4, 0.62)];
  const fly = L(scene, 5, 0.2);
  const p = ease(f, fly, 30);
  const sx = 992;
  const tx = [1316, 1446, 1580];
  return (
    <>
      <SumRow cx={960} y={330} size={64} hl={[L(scene, 0, 0.55), L(scene, 0, 0.65), L(scene, 0, 0.75)]} start={L(scene, 0, 0.05)} end={L(scene, 1, 0.05)} />
      <TexRow x={110} y={125} tex={`${gu('u')}=x-1,\\ \\ ${pv('v')}=y-1,\\ \\ ${aw('w')}=z-1`} size={52} start={L(scene, 1, 0.2)} />
      <Chip x={1040} y={125} start={L(scene, 1, 0.7)} color={C.ink} size={44}>u, v, w &gt; 0</Chip>
      {rowY.map((y, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: 40, top: y, width: 920, display: 'flex', justifyContent: 'flex-end' }}>
            <TexRowInner tex={left[i]} start={startL[i]} />
          </div>
          <TexRow x={975} y={y} tex={right[i]} size={46} start={startR[i]} />
        </div>
      ))}
      {[0, 1, 2].map((i) => {
        const x = sx + (tx[i] - sx) * p;
        const y = rowY[i] + 56 + (300 - rowY[i] - 56) * p;
        if (f < fly || f > L(scene, 5, 0.75)) return null;
        return <div key={i} style={{ position: 'absolute', left: x - 20, top: y - 36, width: 40, textAlign: 'center', fontSize: 64, fontWeight: 900, color: [G, P, A][i] }}>{i + 1}</div>;
      })}
      <TexRow x={1300} y={262} tex={`${gu('1')}+${pv('2')}+${aw('3')}=6`} size={64} start={L(scene, 5, 0.5)} />
      <TexRow x={110} y={665} tex={`x+2y+3z=(u+1)+2(v+1)+3(w+1)=u+2v+3w+${tcol(G, '6')}`} size={52} start={L(scene, 6, 0.15)} />
      <TexRow x={110} y={765} tex={`u+2v+3w=19-{\\color{${GREY}}6}=13`} size={56} start={L(scene, 7, 0.2)} />
      <Safe start={L(scene, 5, 0.55)} />
    </>
  );
};

const TexRowInner: React.FC<{ tex: string; start: number }> = ({ tex, start }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={46} /></div>;
};

// ============================================================ budget
export const Budget: SceneComponent = ({ scene }) => {
  const labs = [
    [{ n: <Tex tex="a=u" size={52} />, s: L(scene, 0, 0.3) }],
    [{ n: <Tex tex="b=2v" size={52} />, s: L(scene, 0, 0.5) }],
    [{ n: <Tex tex="c=3w" size={52} />, s: L(scene, 0, 0.7) }],
  ];
  return (
    <>
      <TexRow x={960} y={125} w={1200} tex={`${gu('a')}+${pv('b')}+${aw('c')}=13`} size={64} start={L(scene, 1, 0.2)} />
      <TexRow x={140} y={235} tex={`${pv('\\dfrac{32}{v}=\\dfrac{64}{2v}=\\dfrac{64}{b}')}`} size={52} start={L(scene, 2, 0.1)} />
      <TexRow x={1000} y={235} tex={`${aw('\\dfrac{75}{w}=\\dfrac{225}{3w}=\\dfrac{225}{c}')}`} size={52} start={L(scene, 2, 0.5)} />
      <SumRow cx={960} y={370} size={52} fr={['\\dfrac{9}{a}', '\\dfrac{64}{b}', '\\dfrac{225}{c}']} start={L(scene, 3, 0.0)} end={L(scene, 3, 0.45)} />
      <SumRow cx={960} y={370} size={52} fr={['\\dfrac{3^2}{a}', '\\dfrac{8^2}{b}', '\\dfrac{15^2}{c}']} start={L(scene, 3, 0.45)} hl={[L(scene, 3, 0.5), L(scene, 3, 0.65), L(scene, 3, 0.8)]} />
      <Bar w={THIRDS} start={L(scene, 0, 0.05)} labs={labs} />
      <Chip x={1690} y={568} start={L(scene, 1, 0.5)} color={OK} solid size={46}>$13</Chip>
      <Safe start={-999} />
    </>
  );
};

// ============================================================ sol1-rule
export const Rule: SceneComponent = ({ scene }) => (
  <>
    <Lbl x={960} y={330} w={1400} align="center" size={112} weight={900} start={L(scene, 0, 0.1)} end={L(scene, 1, 0.05)} color={C.violet}>Titu's lemma</Lbl>
    <Lbl x={960} y={480} w={1400} align="center" size={54} weight={700} start={L(scene, 0, 0.45)} end={L(scene, 1, 0.05)} color={GREY}>(a form of Cauchy-Schwarz)</Lbl>
    <TexRow x={250} y={140} tex={'\\dfrac{p^2}{a}+\\dfrac{q^2}{b}+\\dfrac{r^2}{c}'} size={56} start={L(scene, 1, 0.15)} end={L(scene, 2, 0.1)} />
    <TexRow x={250} y={140} tex={'\\dfrac{p^2}{a}+\\dfrac{q^2}{b}+\\dfrac{r^2}{c}\\ \\ge\\ \\dfrac{(p+q+r)^2}{a+b+c}'} size={56} start={L(scene, 2, 0.1)} />
    <Lbl x={250} y={290} size={44} weight={700} color={GREY} start={L(scene, 1, 0.6)}>(a, b, c are positive)</Lbl>
    <TexRow x={250} y={365} tex={'\\text{equal when }a:b:c=p:q:r'} size={54} start={L(scene, 3, 0.2)} />
    <Chip x={1180} y={372} start={L(scene, 3, 0.6)} color={OK} solid size={46}>fair share</Chip>
    <TexRow x={250} y={455} tex={'(p,q,r)=(3,8,15),\\quad 3+8+15=26'} size={54} start={L(scene, 4, 0.2)} />
    <TexRow x={250} y={550} tex={`\\dfrac{3^2}{${gu('a')}}+\\dfrac{8^2}{${pv('b')}}+\\dfrac{15^2}{${aw('c')}}\\ \\ge\\ \\dfrac{26^2}{13}`} size={54} start={L(scene, 5, 0.1)} />
    <TexRow x={250} y={715} tex={'=\\dfrac{676}{13}=52'} size={56} start={L(scene, 5, 0.6)} />
    <Lbl x={640} y={740} size={42} weight={800} color={GREY} start={L(scene, 5, 0.75)}>fractions only</Lbl>
    <Safe start={-999} />
  </>
);

// ============================================================ sol1-reach
export const Reach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, L(scene, 0, 0.3), 45);
  const w = mix3(THIRDS, FAIR, p);
  const t = (s: string, c: string) => <span style={{ color: c }}>{s}</span>;
  const labs = [
    [{ n: t('3 parts', G), s: L(scene, 0, 0.6), e: L(scene, 1, 0.35) }, { n: <Tex tex="a=1.5" size={52} />, s: L(scene, 1, 0.4) }],
    [{ n: t('8 parts', P), s: L(scene, 0, 0.7), e: L(scene, 1, 0.35) }, { n: <Tex tex="b=4" size={52} />, s: L(scene, 1, 0.5) }],
    [{ n: t('15 parts', A), s: L(scene, 0, 0.8), e: L(scene, 1, 0.35) }, { n: <Tex tex="c=7.5" size={52} />, s: L(scene, 1, 0.6) }],
  ];
  const slide = L(scene, 4, 0.05);
  return (
    <>
      <Bar w={w} start={-999} labs={labs} />
      <TexRow x={140} y={190} tex={'26\\text{ parts}\\to13,\\quad\\text{each part}=\\dfrac12'} size={58} start={L(scene, 1, 0.1)} end={L(scene, 3, 0.05)} />
      <TexRow x={300} y={735} tex={`${gu('\\dfrac{9}{1.5}=6')}`} size={44} start={L(scene, 2, 0.15)} end={L(scene, 4, 0)} />
      <TexRow x={780} y={735} tex={`${pv('\\dfrac{64}{4}=16')}`} size={44} start={L(scene, 2, 0.4)} end={L(scene, 4, 0)} />
      <TexRow x={1290} y={735} tex={`${aw('\\dfrac{225}{7.5}=30')}`} size={44} start={L(scene, 2, 0.7)} end={L(scene, 4, 0)} />
      <TexRow x={140} y={170} tex={`${gu('6')}+${pv('16')}+${aw('30')}=52`} size={64} start={L(scene, 3, 0.2)} />
      <Chip x={800} y={182} start={L(scene, 3, 0.55)} color={OK} solid size={44}>floor reached!</Chip>
      <Lbl x={140} y={265} size={40} weight={800} color={GREY} start={L(scene, 3, 0.7)}>fractions only</Lbl>
      <TexRow x={140} y={335} tex={`52+{\\color{${OK}}6}=58`} size={64} start={L(scene, 4, 0.4)} />
      <Safe start={-999} slide={slide} tx={228} ty={338} />
      <Answer x={1700} y={400} value="58" start={L(scene, 4, 0.92)} chime={CHIME} />
      <Lbl x={1700} y={215} w={400} align="center" size={46} weight={900} color={OK} start={L(scene, 4, 0.92)}>Choice C</Lbl>
      <TexRow x={140} y={470} tex={`${gu('7')}+${pv('18')}+${aw('33')}=58`} size={56} start={L(scene, 5, 0.55)} />
      <Lbl x={140} y={425} size={36} weight={700} color={GREY} start={L(scene, 5, 0.55)}>the three fractions</Lbl>
      <TexRow x={260} y={735} tex={`${gu('x=2.5')},\\ \\ ${pv('y=3')},\\ \\ ${aw('z=3.5')}`} size={56} start={L(scene, 5, 0.15)} />
      <TexRow x={1060} y={735} tex={'2.5+6+10.5=19'} size={56} start={L(scene, 5, 0.4)} />
    </>
  );
};

void [Card, NEVER, SumRow];
