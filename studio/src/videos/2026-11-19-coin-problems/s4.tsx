import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { SFX, Sfx } from '../../lib/Short';
import { AMB, BLU, Built, Cell, Chime, Chip, Coin, Head, Tag, Txt, VIO, cue, tA, tB, tG, tR } from './kit';
import { CountCard } from './s1';

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  const T1 = scene.lines[1].from;
  const t2 = scene.lines[2].from;
  const cx = (n: number) => 100 + 88 * (n - 1);
  const evenAt = t(1, 'only even');
  const oddAt = t(1, 'Every odd');
  return (
    <>
      <Tag x={100} y={130} start={0} color={C.red} size={46}>Trap 1: a common factor</Tag>
      <Coin x={1120} y={165} r={46} color={BLU} label="4¢" start={0} size={36} />
      <Coin x={1240} y={165} r={46} color={VIO} label="6¢" start={6} size={36} />
      {range(20).map((i) => {
        const n = i + 1;
        const even = n % 2 === 0;
        return (
          <Cell
            key={n}
            x={cx(n)}
            y={290}
            w={82}
            h={82}
            n={n}
            size={48}
            show={T1 + i * 2}
           
            g={even && n >= 4 ? evenAt + i * 2 : undefined}
            a={n === 2 ? evenAt : undefined}
            grey={!even && f >= oddAt}
            slash={!even ? oddAt + i : undefined}
            ring={n === 14 ? [t(2, 'But fourteen'), 1e6, C.primary] : undefined}
          />
        );
      })}
      <Tag x={100} y={400} start={t(1, "There's no")} color={C.red} light size={40}>odd: never → no largest gap</Tag>
      <Built x={100} y={500} anchor="l" size={64} parts={[`${tA('4')}\\cdot${tB('6')} - ${tA('4')} - ${tB('6')}`, `= ${tR('14')}`, `${tR('\\times')}`]} starts={[t2, t(2, 'fourteen'), t(2, 'fourteen') + 14]} />
      <Built x={100} y={610} anchor="l" size={64} parts={[`14 = ${tA('4')} + ${tA('4')} + ${tB('6')}`, `\\checkmark`]} starts={[t(2, 'But fourteen'), t(2, 'But fourteen') + 40]} />
      <Sfx at={t(2, 'fourteen') + 14} src={SFX.buzz} volume={0.2} />
    </>
  );
};

// ---------------------------------------------------------------------------------- Pro tip
const MX = (c: number) => 110 + 108 * c;
const MY = (r: number) => 200 + 72 * r;
const OPEN_M: Record<number, number> = { 0: 0, 3: 9, 2: 20, 5: 29, 4: 40, 1: 49 };

export const ProTip: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean; shift?: number } = {}) => cue(scene, i, p, o);
  const figAt = t(0, 'Nugget') + 10;
  const order = [0, 9, 20, 29, 40, 49];
  const base = t(0, 'six, nine');
  const openT = (m: number) => base + 6 + order.indexOf(m) * 9;
  const gap = (n: number) => n < OPEN_M[n % 6];
  const green = (n: number) => {
    const m = OPEN_M[n % 6];
    return n >= m ? openT(m) + 6 + 3 * ((n - m) / 6) : undefined;
  };
  const tBig = t(0, "you can't buy");
  const t3 = tBig - 10;
  return (
    <>
      <Tag x={880} y={190} start={figAt} color={C.violet} size={42}>3 sizes: no simple formula</Tag>
      <Coin x={960} y={330} r={52} color={BLU} label="6" start={t(0, 'six', { shift: -10 })} size={46} />
      <Coin x={1100} y={330} r={52} color={VIO} label="9" start={t(0, 'nine')} size={46} />
      <Coin x={1240} y={330} r={52} color={C.ink} label="20" start={t(0, 'twenty')} size={42} hollow />
      {range(6).map((c) => (
        <Head key={c} cx={MX(c) + 50} y={150} label={`rem ${c}`} start={figAt} size={36} />
      ))}
      {range(54).map((n) => {
        const m = OPEN_M[n % 6];
        return (
          <Cell
            key={n}
            x={MX(n % 6)}
            y={MY(Math.floor(n / 6))}
            w={100}
            h={64}
            n={n}
            size={48}
            show={figAt + Math.floor(n / 6) * 3 + (n % 6)}
            g={green(n)}
            a={gap(n) ? t3 : undefined}
            open={n === m && n > 0 ? openT(m) : undefined}
            ring={n === 49 ? [openT(49), t3, VIO] : undefined}
            big={n === 43 ? tBig : undefined}
          />
        );
      })}
      <Tag x={880} y={440} start={openT(49) + 10} color={VIO} light size={44}>last column opens at 49</Tag>
      <Built x={880} y={560} anchor="l" size={64} parts={[`49 - 6 = ${tG('43')}`]} starts={[tBig]} />
      <Tag x={880} y={670} start={t(0, 'Chicken')} color={AMB} size={44}>the McNugget number</Tag>
      <Chime at={t(0, 'theorem', { end: true })} />
    </>
  );
};

// ---------------------------------------------------------------------------------- Summary
export const Summary: SceneComponent = ({ scene }) => {
  const t = (i: number, p: string, o: { end?: boolean; last?: boolean } = {}) => cue(scene, i, p, o);
  return (
    <>
      <Built x={960} y={130} size={96} card parts={[`\\text{largest gap} =`, `${tA('a')}${tB('b')}`, `-\\,${tA('a')}`, `-\\,${tB('b')}`]} starts={[0, t(0, 'a times b'), t(0, 'minus a'), t(0, 'minus b')]} />
      <Tag x={960} y={318} anchor="c" start={t(0, 'sharing no factor')} color={C.green} size={40}>a and b share no factor &gt; 1</Tag>
      <CountCard x={960} y={400} starts={[scene.lines[1].from, t(1, 'a minus one'), t(1, 'times b'), t(1, 'divided by two')]} size={72} />
      <Chip x={300} y={660} anchor="c" start={t(2, 'sixty-nine eggs')} color={AMB} size={48}>Eggs 8 &amp; 11: 69</Chip>
      <Chip x={900} y={660} anchor="c" start={t(2, 'sixty cents')} color={VIO} size={48}>One of each, 5¢ &amp; 12¢: 60</Chip>
      <Chip x={1540} y={660} anchor="c" start={t(2, 'one hundred nineteen')} color={BLU} size={48}>From the count: 119</Chip>
      <SignOff start={scene.lines[3].from + Math.round(scene.lines[3].frames * 0.5)} text="Happy coin counting!" />
    </>
  );
};
void [ease];
