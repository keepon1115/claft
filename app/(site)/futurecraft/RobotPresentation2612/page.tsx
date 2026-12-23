import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import RobotWorks2612Content from './RobotWorks2612Content';
import { defaultOpenGraph } from '@/lib/seo';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

export const dynamic = 'force-dynamic';

const description =
  '2026年12月開催「ロボット発表会」の作品一覧・投票ページです。テーマは自由。動画を見て、5つの部門に投票できます。';

export const metadata: Metadata = {
  title: '12月の作品一覧・投票 | ロボット発表会',
  description,
  openGraph: {
    ...defaultOpenGraph,
    title: '12月の作品一覧・投票 | ロボット発表会 | CLAFT',
    description,
    type: 'website',
  },
};

export default async function Page() {
  const saved = (await cookies()).get('rv_order')?.value;
  const seed = saved && /^\d{1,10}$/.test(saved) ? saved : String(Math.floor(Math.random() * 1e9));
  return (
    <>
      <BreadcrumbJsonLd trail={[['ミライクラフト', '/futurecraft'], ['ロボット発表会', '/futurecraft/RobotPresentation'], ['12月の作品一覧・投票', '/futurecraft/RobotPresentation2612']]} />
      <RobotWorks2612Content seed={seed} />
    </>
  );
}
