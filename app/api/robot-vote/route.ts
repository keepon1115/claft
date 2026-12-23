import { after, NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceClient } from '@/lib/exhibition/supabaseServer';
import { moderateComment } from '@/lib/exhibition/moderation';
import { getOrCreateVisitorId, hashVisitorId, setVisitorCookie } from '@/lib/exhibition/visitor';
import { COMMENT_MAX, MAX_PER_DEPARTMENT, NAME_MAX } from '@/lib/robotVote/config';
import { fetchActiveVote } from '@/lib/robotVote/active';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const schema = z
  .object({
    ballotId: z.uuid(),
    name: z.string().trim().min(1).max(NAME_MAX),
    role: z.enum(['student', 'parent', 'staff']),
    items: z
      .array(
        z.object({
          workId: z.uuid(),
          departments: z.array(z.number().int().min(1).max(5)).min(1).max(5),
          comment: z.string().trim().min(1).max(COMMENT_MAX),
        }),
      )
      .min(1)
      .max(5 * MAX_PER_DEPARTMENT),
  })
  .refine(({ items }) => {
    if (new Set(items.map((i) => i.workId)).size !== items.length) return false;
    if (items.some((i) => new Set(i.departments).size !== i.departments.length)) return false;
    return [1, 2, 3, 4, 5].every(
      (d) => items.filter((i) => i.departments.includes(d)).length <= MAX_PER_DEPARTMENT,
    );
  });

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status });
}

/** 投票。1人分の票とコメントをまとめて保存する（途中で失敗したら何も残らない） */
export async function POST(req: NextRequest) {
  let active;
  try {
    active = await fetchActiveVote();
  } catch (error) {
    console.error('[robot vote] 発表会の取得に失敗', error);
    return fail('write_failed', 500);
  }
  if (active?.phase !== 'open') return fail('closed', 403);

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail('invalid_input', 400);
  const { ballotId, name, role, items } = parsed.data;

  const visitor = getOrCreateVisitorId(req);
  const db = getServiceClient();
  const { data, error } = await db.rpc('cast_robot_vote', {
    p_ballot_id: ballotId,
    p_slug: active.exhibition.slug,
    p_name: name,
    p_role: role,
    p_fingerprint: hashVisitorId(visitor.id),
    p_items: items.map((i) => ({ work_id: i.workId, departments: i.departments, comment: i.comment })),
  });
  if (error) {
    if (error.message.includes('vote_closed')) return fail('closed', 403);
    if (error.message.includes('vote_work_not_found')) return fail('work_not_found', 409);
    console.error('[robot vote] 保存に失敗', error);
    return fail('write_failed', 500);
  }

  // コメントのAI確認は、投票した人を待たせないよう返事のあとで行う（通らなければ承認待ちのまま）
  after(async () => {
    await Promise.all(
      ((data ?? []) as { id: string; body: string }[]).map(async ({ id, body }) => {
        const result = await moderateComment({ commentType: 'cheer', body, displayName: null });
        await db
          .from('comments')
          .update(
            result.decision === 'pass'
              ? { status: 'approved', reviewed_at: new Date().toISOString(), ai_flag: result }
              : { ai_flag: result },
          )
          .eq('id', id);
      }),
    );
  });

  const res = NextResponse.json({ ok: true });
  if (visitor.isNew) setVisitorCookie(res, visitor.id);
  return res;
}
