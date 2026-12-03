// AMC 8 公式陷阱短片：袜子（抽屉原理），China cut of 2026-12-03-amc8-trap-socks. Short-only entry; scenes shared in
// ../../2026-12-03-amc8-trap-socks/short/socks.tsx.
import type { Timeline } from '../../../lib/Explainer';
import { SocksShort } from '../../2026-12-03-amc8-trap-socks/short/socks';

export const SLUG = '2026-12-03-amc8-trap-socks-zh';

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => <SocksShort timeline={timeline} lang="zh" />;
