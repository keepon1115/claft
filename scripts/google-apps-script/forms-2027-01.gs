/**
 * 2027年1月のスクール配信で使うGoogleフォームを2つ作ります。
 *   Yo135：2027年を漢字1字であらわすと？
 *   Yo136：春のスクールフェスタ イベントアイデア募集
 *
 * 使い方
 *   1. https://script.google.com で「新しいプロジェクト」を開く
 *   2. 最初から入っているコードを全部消して、このファイルの中身を貼り付ける
 *   3. 上の関数名が createForms になっているのを確認して「実行」を押す
 *   4. 下の「実行ログ」に出る回答用URLをコピーする
 *
 * もう一度実行すると、フォームがもう1組できます。実行は1回だけにしてください。
 */
function createForms() {
  const results = [createYo135_(), createYo136_()];
  results.forEach(function (r) {
    Logger.log(
      r.name + '\n回答用URL：' + r.form.getPublishedUrl() + '\n編集用URL：' + r.form.getEditUrl()
    );
  });
}

function newForm_(title, description, confirmation) {
  const form = FormApp.create(title);
  form
    .setTitle(title)
    .setDescription(description)
    .setConfirmationMessage(confirmation)
    .setCollectEmail(false);
  // 作った時点で回答を受け付ける状態にする
  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);
  return form;
}

function addCommonQuestions_(form) {
  form.addTextItem().setTitle('お名前').setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('あなたは？')
    .setChoiceValues(['スクール生', '保護者', 'スタッフ'])
    .showOtherOption(true)
    .setRequired(true);
}

function createYo135_() {
  const form = newForm_(
    '2027年を漢字1字であらわすと？（Yo135）',
    [
      'あなたの2027年を漢字1字であらわすと、何ですか？',
      '',
      '「こんな1年にしたい」「これに挑戦したい」。',
      'そんな気持ちを、漢字1字にこめてみてください。',
      '正解はありません。好きな漢字を選んで、その理由も教えてください。',
      '',
      'スクール生も、保護者の方も、スタッフも、だれでも参加できます。',
    ].join('\n'),
    'ありがとうございました！\nリレー動画に「参加する」を選んだ方には、個別にLINEでご連絡します。'
  );
  addCommonQuestions_(form);
  form.addTextItem().setTitle('あなたの2027年の漢字は何ですか？（1字）').setRequired(true);
  form
    .addParagraphTextItem()
    .setTitle('その漢字を選んだ理由は？')
    .setHelpText('短くてもだいじょうぶです。')
    .setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('リレー動画に参加しますか？')
    .setHelpText(
      '選んだ漢字と意気込みを話す、1〜2分以内の動画です。撮って送ってもらった動画を、Weekly KEEPONで配信していきます。参加する方には、個別にLINEでご連絡します。スクール生は、おうちの人と相談してから選んでください。'
    )
    .setChoiceValues(['参加する', '今回は参加しない'])
    .setRequired(true);
  return { name: 'Yo135（漢字1字）', form: form };
}

function createYo136_() {
  const form = newForm_(
    '3/28(日)春のスクールフェスタ｜イベントアイデア募集！（Yo136）',
    [
      'PLAY CLAFT ー「遊ぶ人」から「遊びをつくる人」へ。ー',
      '',
      '私たちは普段、誰かがつくったゲームやサービスを「楽しむ側」でいることが多いですよね。',
      'でも今回は、「ルールを創る側」＝つくる人になってみるチャレンジです。',
      '',
      '「どうすればもっと面白くなるだろう？」',
      '「遊ぶ人はどんな気持ちになるかな？」',
      '――そんな問いを考える経験は、学校の勉強だけでは学べない大切な力です。',
      '',
      'いきなり完璧な企画を考えなくてOK！',
      'まずは「ベースになる遊び」を一個決めて、そこに「ワクワク要素」と「ビックリ要素」を足してみてください。',
      '',
      'スクール生も、スタッフも、保護者の方も、だれでも応募できます。',
      '',
      '【スケジュール】',
      '・1/17(日)まで：アイデア募集',
      '・1/18(月)〜1/31(日)：投票',
      '・2/5(金)：スクール配信で企画発表',
      '・3/28(日)：春のスクールフェスタ',
      '',
      '▼企画の考えかた（前回・秋のフェスタの動画）',
      'https://youtu.be/t2GhtPZcsis',
    ].join('\n'),
    'アイデアをありがとうございました！\n1/18(月)から投票が始まります。企画の発表は、2/5(金)のスクール配信です。'
  );
  addCommonQuestions_(form);
  form.addTextItem().setTitle('イベントの名前').setHelpText('仮の名前でOKです。').setRequired(true);
  form
    .addTextItem()
    .setTitle('ベースになる遊びは？')
    .setHelpText('例：トランプ、UNO、スーパーボールすくい、くじ引き')
    .setRequired(true);
  form.addParagraphTextItem().setTitle('ワクワク要素は？').setHelpText('遊ぶ人が「やってみたい！」と思うところ').setRequired(true);
  form.addParagraphTextItem().setTitle('ビックリ要素は？').setHelpText('遊ぶ人が「えっ！」とおどろくところ').setRequired(true);
  form.addParagraphTextItem().setTitle('必要なものや、手伝ってほしいこと').setHelpText('まだ決まっていなければ、書かなくてもOKです。');
  return { name: 'Yo136（フェスタのアイデア募集）', form: form };
}
