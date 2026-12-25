// Weekly KEEPON のバックナンバー。新しい号を追加する際はここに追加してください（新しい順推奨）。
// 各号の canvaUrl に Canva 公開ページの URL を設定してください。

export interface WeeklyIssue {
  id: string;
  date: string;       // 配信日 YYYY-MM-DD
  title: string;
  canvaUrl: string;   // Canva 公開ページ URL
  thumbnail?: string; // サムネ画像パス（任意。無ければカラープレースホルダーを表示）
}

export const weeklyIssues: WeeklyIssue[] = [
  { id: 'w-173', date: '2026-12-25', title: 'Weekly KEEPON 第173号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon12-25' },
  { id: 'w-172', date: '2026-12-18', title: 'Weekly KEEPON 第172号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon12-18' },
  { id: 'w-171', date: '2026-12-11', title: 'Weekly KEEPON 第171号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon12-11' },
  { id: 'w-170', date: '2026-12-04', title: 'Weekly KEEPON 第170号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon12-4' },
  { id: 'w-169', date: '2026-11-27', title: 'Weekly KEEPON 第169号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon11-27' },
  { id: 'w-168', date: '2026-11-20', title: 'Weekly KEEPON 第168号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon11-20' },
  { id: 'w-166', date: '2026-11-13', title: 'Weekly KEEPON 第167号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon11-13' },
  { id: 'w-165', date: '2026-11-06', title: 'Weekly KEEPON 第166号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon11-6' },
  { id: 'w-164', date: '2026-10-30', title: 'Weekly KEEPON 第165号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon10-30' },
  { id: 'w-163', date: '2026-10-23', title: 'Weekly KEEPON 第164号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon10-23' },
  { id: 'w-162', date: '2026-10-16', title: 'Weekly KEEPON 第163号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon10-16' },
  { id: 'w-162', date: '2026-10-09', title: 'Weekly KEEPON 第162号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon10-9' },
  { id: 'w-161', date: '2026-10-02', title: 'Weekly KEEPON 第161号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon10-2' },
  { id: 'w-160', date: '2026-09-25', title: 'Weekly KEEPON 第160号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon9-25' },
  { id: 'w-159', date: '2026-09-18', title: 'Weekly KEEPON 第159号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon9-18' },
  { id: 'w-158', date: '2026-09-11', title: 'Weekly KEEPON 第158号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon9-11' },
  { id: 'w-157', date: '2026-09-04', title: 'Weekly KEEPON 第157号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon9-4' },
  { id: 'w-156', date: '2026-08-28', title: 'Weekly KEEPON 第156号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon8-28' },
  { id: 'w-155', date: '2026-08-21', title: 'Weekly KEEPON 第155号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon8-21' },
  { id: 'w-154', date: '2026-08-14', title: 'Weekly KEEPON 第154号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon8-14' },
  { id: 'w-153', date: '2026-08-07', title: 'Weekly KEEPON 第153号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon8-7' },
  { id: 'w-152', date: '2026-07-31', title: 'Weekly KEEPON 第152号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon7-31' },
  { id: 'w-151', date: '2026-07-24', title: 'Weekly KEEPON 第151号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon7-24' },
  { id: 'w-150', date: '2026-07-17', title: 'Weekly KEEPON 第150号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon7-17' },
  { id: 'w-149', date: '2026-07-10', title: 'Weekly KEEPON 第149号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon7-10' },
  { id: 'w-148', date: '2026-07-03', title: 'Weekly KEEPON 第148号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon7-3' },
  { id: 'w-147', date: '2026-06-26', title: 'Weekly KEEPON 第147号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon6-26' },
  { id: 'w-146', date: '2026-06-19', title: 'Weekly KEEPON 第146号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon6-19' },
  { id: 'w-145', date: '2026-06-12', title: 'Weekly KEEPON 第145号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon6-12' },
  { id: 'w-144', date: '2026-06-05', title: 'Weekly KEEPON 第144号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon6-5' },
  { id: 'w-143', date: '2026-05-29', title: 'Weekly KEEPON 第143号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon5-29' },
  { id: 'w-142', date: '2026-05-22', title: 'Weekly KEEPON 第142号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon5-22' },
  { id: 'w-141', date: '2026-05-15', title: 'Weekly KEEPON 第141号', canvaUrl: 'https://keepon.my.canva.site/weekly-keepon5-15' },
];
