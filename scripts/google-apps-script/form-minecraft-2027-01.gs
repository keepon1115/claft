/**
 * マイクラ体験イベント（2027/1/23・1/30）の申込フォームを作ります。
 *
 * 使い方
 *   1. 下の「決まったら書きかえる」を直す（【 】が残っていると、フォームは作られません）
 *   2. https://script.google.com で「新しいプロジェクト」を開き、中身を全部これに置きかえる
 *   3. 関数名が createMinecraftForm になっているのを確認して「実行」を押す
 *   4. 「実行ログ」に出る回答用URLをコピーする
 *
 * もう一度実行すると、フォームがもう1つできます。実行は1回だけにしてください。
 */

// ---- 決まったら書きかえる ----
const FORM_NO = '【Yo番号】';
const TARGET = '【対象学年】';
const CAPACITY = '各回【人数】名';
const DEADLINE = '【1/20(水)】';
const PLACE = '【会場】';
const BRING = '【持ち物】';
const ESCORT = '【保護者の付き添い】';
// ------------------------------

function createMinecraftForm() {
  const undecided = [FORM_NO, TARGET, CAPACITY, DEADLINE, PLACE, BRING, ESCORT].filter(function (v) {
    return v.indexOf('【') >= 0;
  });
  if (undecided.length > 0) throw new Error('まだ決まっていない所があります：' + undecided.join('、'));

  const title = 'マイクラ体験イベント 参加申込（' + FORM_NO + '）';
  const form = FormApp.create(title);
  form
    .setTitle(title)
    .setDescription(
      [
        '2月から始まるマイクラコースの前に、無料の体験イベントを2回開きます。',
        '片方だけでも、両方でも申し込めます。',
        '',
        '■ 1/23(土) 宇宙船からの脱出',
        '相棒ロボットに指示を出して、宇宙船から脱出しよう！',
        '',
        '■ 1/30(土) 困った街の作り替え',
        '困りごとのある街を、自分流に作り替えよう！',
        '',
        '【時間】どちらも 13:30〜15:00',
        '【参加費】無料',
        '【場所】' + PLACE,
        '【対象】' + TARGET,
        '【定員】' + CAPACITY,
        '【持ち物】' + BRING,
        '【保護者の付き添い】' + ESCORT,
        '【申込期限】' + DEADLINE,
        '',
        '兄弟姉妹で参加するときは、1人ずつ申し込んでください。',
      ].join('\n')
    )
    .setConfirmationMessage('お申し込みありがとうございました！\n参加できるかどうかは、LINEでご連絡します。')
    .setCollectEmail(false);
  if (form.supportsAdvancedResponderPermissions()) form.setPublished(true);

  form.addTextItem().setTitle('参加する人のお名前').setRequired(true);
  form.addTextItem().setTitle('学年').setHelpText('例：小学3年生').setRequired(true);
  form
    .addCheckboxItem()
    .setTitle('参加したい日')
    .setHelpText('両方えらんでもOKです。')
    .setChoiceValues(['1/23(土) 宇宙船からの脱出', '1/30(土) 困った街の作り替え'])
    .setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('マイクラで遊んだことはありますか？')
    .setHelpText('はじめてでも大丈夫です。')
    .setChoiceValues(['よく遊ぶ', '少しある', 'はじめて'])
    .setRequired(true);
  form
    .addMultipleChoiceItem()
    .setTitle('パソコンのキーボードとマウスで、マイクラを動かしたことはありますか？')
    .setChoiceValues(['ある', 'ない', 'わからない'])
    .setRequired(true);
  form
    .addParagraphTextItem()
    .setTitle('楽しみなことや、心配なこと、聞きたいこと')
    .setHelpText('なければ、書かなくてもOKです。');

  Logger.log('回答用URL：' + form.getPublishedUrl() + '\n編集用URL：' + form.getEditUrl());
}
