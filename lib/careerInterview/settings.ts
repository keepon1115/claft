// キャリア面談の設定（事前の質問・選択肢・LINEテンプレ）の初期値と差し込み

export type TemplateKey = 'invite' | 'confirm' | 'reminder' | 'cancel';

export const TEMPLATE_LABELS: Record<TemplateKey, string> = {
  invite: '予約ページのご案内',
  confirm: '日程確定とZoomのご案内',
  reminder: '前日のリマインド',
  cancel: 'キャンセルの受付',
};

export const TEMPLATE_KEYS = Object.keys(TEMPLATE_LABELS) as TemplateKey[];

export const DEFAULT_QUESTION = '面談で話してみたいことはありますか？';
export const DEFAULT_CHOICES = ['進路や受験のこと', '好きなこと・気になっていること', 'CLAFTでやってみたいこと', 'まだ決まっていない'];

export const DEFAULT_TEMPLATES: Record<TemplateKey, string> = {
  invite: `キャリア面談のご案内です。
下のページから、ご都合のよい日時をお選びください。

{予約ページURL}

・面談は30分、Zoomで行います
・ご予約は前日まで受け付けています
・保護者さまのスマホで、お子さまが操作していただいても大丈夫です

日時が決まりましたら、このLINEでZoomのリンクをお送りします。`,
  confirm: `{名前}さんのキャリア面談、{日時}で承りました。

当日は、こちらのZoomからご参加ください。
{ZoomURL}

話すことが決まっていなくても大丈夫です。
ご都合が変わったときは、このLINEでお知らせください。`,
  reminder: `明日は、{名前}さんのキャリア面談です。
{日時}

Zoom：{ZoomURL}

気になっていることを、そのまま持ってきてください。お話しできるのを楽しみにしています。`,
  cancel: `{名前}さんのキャリア面談（{日時}）のキャンセルを承りました。
ご連絡ありがとうございます。

別の日時をご希望のときは、こちらからもう一度お選びください。
{予約ページURL}`,
};

export type CareerSettings = {
  question: string;
  choices: string[];
  zoomUrl: string;
  templates: Record<TemplateKey, string>;
};

export type CareerSettingsRow = {
  question: string | null;
  choices: unknown;
  zoom_url: string | null;
  templates: Record<string, unknown> | null;
};

export function resolveSettings(row: CareerSettingsRow | null): CareerSettings {
  const choices = Array.isArray(row?.choices)
    ? row!.choices.filter((c): c is string => typeof c === 'string' && c.trim() !== '')
    : DEFAULT_CHOICES;
  const templates = { ...DEFAULT_TEMPLATES };
  for (const key of TEMPLATE_KEYS) {
    const v = row?.templates?.[key];
    if (typeof v === 'string' && v.trim()) templates[key] = v;
  }
  return {
    question: row?.question?.trim() || DEFAULT_QUESTION,
    choices,
    zoomUrl: row?.zoom_url?.trim() || '',
    templates,
  };
}

export function bookingPageUrl(): string {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || 'https://claft.keeponlearning.fun').replace(/\/$/, '');
  return `${base}/career-mendan`;
}

/** {名前} {日時} {ZoomURL} {予約ページURL} を差し込む。未設定のZoomは【ZoomのURL】のまま残す */
export function fillTemplate(body: string, vars: { name?: string; when?: string; zoomUrl?: string }): string {
  return body
    .replaceAll('{名前}', vars.name ?? '〇〇')
    .replaceAll('{日時}', vars.when ?? '〇月〇日')
    .replaceAll('{ZoomURL}', vars.zoomUrl || '【ZoomのURL】')
    .replaceAll('{予約ページURL}', bookingPageUrl());
}
