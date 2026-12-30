import { releaseHistory } from './releases.mjs';

const files = import.meta.glob('../content/releases/*.json', {eager: true, import: 'default'});
export const releases = releaseHistory(Object.values(files));
