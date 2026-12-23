import { fetchExhibitionBySlug } from '@/lib/exhibition/queries';
import type { Exhibition } from '@/lib/exhibition/types';
import { TEST_SLUG, VOTE_SLUG, votePhase, type VotePhase } from './config';

export interface ActiveVote {
  exhibition: Exhibition;
  isTest: boolean;
  phase: VotePhase;
}

/**
 * いまページに出す発表会。
 * 本番を /admin/exhibitions で公開したら必ず本番。それまでの間（投票開始前だけ）はテスト用を出し、投票も試せる。
 * 入れ物が別なので、テストの票が本番に混ざることはない。
 */
export async function fetchActiveVote(): Promise<ActiveVote | null> {
  const real = await fetchExhibitionBySlug(VOTE_SLUG);
  if (real) return { exhibition: real, isTest: false, phase: votePhase() };
  if (votePhase() !== 'before') return null;
  const test = await fetchExhibitionBySlug(TEST_SLUG);
  return test?.status === 'open' ? { exhibition: test, isTest: true, phase: 'open' } : null;
}
