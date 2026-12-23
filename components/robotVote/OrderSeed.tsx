'use client';

import { useEffect } from 'react';
import { WORKS_PATH } from '@/lib/robotVote/config';

/** 最初に決まった並び順を端末に覚えさせる（開くたびに順番が変わると作品を探しにくいため） */
export default function OrderSeed({ seed }: { seed: string }) {
  useEffect(() => {
    document.cookie = `rv_order=${seed}; path=${WORKS_PATH}; max-age=${60 * 60 * 24 * 60}; samesite=lax`;
  }, [seed]);
  return null;
}
