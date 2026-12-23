/** テスト用の作品を出しているあいだだけ表示する */
export default function TestNotice() {
  return (
    <div className="rv-test craft-paper craft-paper--warm">
      <p className="rv-test-title">ただいまテスト中です！</p>
      <p>
        ここにあるのは、本物の作品ではありません。マスコットの「センサーズ」5人が、本番の前にこっそりリハーサルをしています。見つけてしまった人は、そっと笑ってあげてください。
      </p>
      <p>投票もコメントも試せます。本番の結果には入りません。本番の投票は <strong>1/1（金）</strong>からです。</p>
    </div>
  );
}
