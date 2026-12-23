'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getAdminUser } from '@/lib/exhibition/adminAuth';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { fetchActiveVote } from '@/lib/robotVote/active';
import { VOTE_SLUG, WORKS_PATH } from '@/lib/robotVote/config';

const PAGE = '/admin/robot-vote';

async function requireAdmin() {
  if (!(await getAdminUser())) redirect('/admin/login');
}

function done(error: { message: string } | null, ok: string): never {
  if (error) console.error('[robot vote] 管理画面の操作に失敗', error);
  revalidatePath(PAGE);
  revalidatePath(WORKS_PATH);
  redirect(`${PAGE}?msg=${encodeURIComponent(error ? '保存できませんでした。もう一度お試しください。' : ok)}`);
}

async function exhibitionId(): Promise<string> {
  const slug = (await fetchActiveVote())?.exhibition.slug ?? VOTE_SLUG;
  const { data, error } = await getServiceClient().from('exhibitions').select('id').eq('slug', slug).single();
  if (error) throw error;
  return data.id;
}

/** 二重投票などを集計から外す／戻す（票そのものは消さない） */
export async function setExcluded(ballotId: string, excluded: boolean) {
  await requireAdmin();
  const { error } = await getServiceClient()
    .from('robot_vote_ballots')
    .update({ excluded })
    .eq('id', z.uuid().parse(ballotId));
  done(error, excluded ? '集計から外しました。' : '集計に戻しました。');
}

export async function addAward(formData: FormData) {
  await requireAdmin();
  const parsed = z
    .object({ workId: z.uuid(), award: z.coerce.number().int().min(0).max(5) })
    .safeParse({ workId: formData.get('workId'), award: formData.get('award') });
  if (!parsed.success) done(null, '賞と作品を選んでください。');
  const id = await exhibitionId();
  const db = getServiceClient();
  // すでに公開中なら、追加した賞も公開する
  const { count } = await db
    .from('robot_vote_awards')
    .select('id', { count: 'exact', head: true })
    .eq('exhibition_id', id)
    .eq('published', true);
  const { error } = await db.from('robot_vote_awards').upsert(
    { exhibition_id: id, work_id: parsed.data.workId, award: parsed.data.award, published: (count ?? 0) > 0 },
    { onConflict: 'work_id,award' },
  );
  done(error, '受賞作品に追加しました。');
}

export async function removeAward(awardId: string) {
  await requireAdmin();
  const { error } = await getServiceClient().from('robot_vote_awards').delete().eq('id', z.uuid().parse(awardId));
  done(error, '受賞作品から外しました。');
}

export async function setPublished(published: boolean) {
  await requireAdmin();
  const { error } = await getServiceClient()
    .from('robot_vote_awards')
    .update({ published })
    .eq('exhibition_id', await exhibitionId());
  done(error, published ? '結果をページに公開しました。' : '結果を非公開に戻しました。');
}
