// Canvaの共有リンク（ログインなしで見られるもの）から、スライドを1枚ずつ 1600×900 で保存する。
// 手順は docs/MONTHLY_BROADCAST_RULES.md を参照。
// 使い方: node scripts/capture-canva-slides.cjs <Canvaの /view URL> <保存先> <ページ数> [動画ページ番号,…]
//   playwright-core は依存に入れていない。作業用フォルダで npm i playwright-core@1.49.0 し、
//   NODE_PATH=<作業用フォルダ>/node_modules を付けて実行する。
const { chromium } = require('playwright-core');

(async () => {
  const [url, out, pages, videoPages = ''] = process.argv.slice(2);
  if (!url || !out || !pages) throw new Error('引数: <URL> <保存先> <ページ数> [動画ページ]');
  const slow = videoPages.split(',').map(Number);
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  // 縦を長くして、下のCookie案内がスライドに重ならないようにする
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1700 },
    locale: 'ja-JP',
  });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(10000);
  await page.mouse.click(1905, 600);
  for (let i = 1; i <= Number(pages); i++) {
    if (i > 1) await page.keyboard.press('PageDown');
    // 動画を埋め込んだページは、サムネイルが出るまで長めに待つ（短いと黒く写る）
    await page.waitForTimeout(slow.includes(i) ? 12000 : 3500);
    await page.screenshot({
      path: `${out}/p${String(i).padStart(2, '0')}.png`,
      clip: { x: 24, y: 284, width: 1872, height: 1053 },
    });
  }
  await browser.close();
})();
