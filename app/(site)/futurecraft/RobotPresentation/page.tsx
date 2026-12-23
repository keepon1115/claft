import type { Metadata } from "next";
import RobotPresentationContent from "./RobotPresentationContent";
import { defaultOpenGraph } from '@/lib/seo';
import { BreadcrumbJsonLd } from '@/components/JsonLd';

export const metadata: Metadata = {
  title: "ロボット発表会",
  description:
    "CLAFTの「ロボット発表会」は、スクール内で年3回開催。その都度変わるテーマに沿ってオリジナルロボットを作り、完成までのプロセスを通してやりきる大変さと達成感を経験します。2026年12月のテーマは『自分だけのロボットを作ろう！』。",
  openGraph: {
    ...defaultOpenGraph,
    title: "ロボット発表会 | CLAFT",
    description:
      "年3回開催、テーマに沿ってオリジナルロボットをつくる発表会。2026年12月のテーマは『自分だけのロボットを作ろう！』。",
    type: "website",
  },
};

export default function Page() {
  return (
    <>
      <BreadcrumbJsonLd trail={[['ミライクラフト', '/futurecraft'], ['ロボット発表会', '/futurecraft/RobotPresentation']]} />
      <RobotPresentationContent />
    </>
  );
}
