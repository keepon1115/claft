/** 名前の表記ゆれ（空白・全角半角・カタカナ）をそろえる */
export function normalizeName(name: string): string {
  return name
    .normalize('NFKC')
    .replace(/[\u30a1-\u30f6]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, '')
    .toLowerCase();
}

/**
 * 投票者名が作者名と同じ人かもしれないか。チーム名（2人）や「名字だけ・名前だけ」でも拾うため、
 * 片方がもう片方を含めば true にする。漢字とひらがなの違いは拾えない（最後はスタッフが目で確認）。
 */
export function maybeSamePerson(voter: string, author: string): boolean {
  const v = normalizeName(voter);
  return [author, ...author.split(/[\s、,・&＆]+/)].map(normalizeName).some(
    (a) => v.length >= 2 && a.length >= 2 && (a.includes(v) || v.includes(a)),
  );
}
