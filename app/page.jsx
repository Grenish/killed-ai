import records from './catalog.json';
import Archive from './Archive';

export const dynamic = 'force-static';

export default function Home() {
  return <Archive records={records}/>;
}
