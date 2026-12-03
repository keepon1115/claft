import { EXTERNAL_LINKS } from '@/lib/lab/content';

// フィード：Instagram（@keepon.labo）への導線バナー（別タブ）。新着ストーリー風の光る輪＋NEW。
export function LabInstagramBanner() {
  return (
    <a
      className="lab-ig-banner"
      href={EXTERNAL_LINKS.instagram}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="lab-ig-ring" aria-hidden="true">
        <span className="lab-ig-logo"><span /></span>
        <span className="lab-ig-new">NEW</span>
      </span>
      <span className="lab-ig-body">
        <b>授業のようす、更新中！</b>
        <span className="lab-ig-desc">最近スクールの授業の様子などを更新してます。ぜひフォローしてチェックしてみてください！</span>
        <span className="lab-ig-cta">Instagramを見にいく →</span>
      </span>
    </a>
  );
}
