'use client';

import { useEffect, useState } from 'react';

/** ページの一番上へ戻る「ぽちお」ボタン。少し下がると出る */
export default function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const update = () => setShown(window.scrollY > window.innerHeight);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  if (!shown) return null;
  return (
    // 動きの速さは html の scroll-behavior に従う（動きを減らす設定の人には一瞬で戻る）
    <button type="button" className="rv-top" onClick={() => window.scrollTo({ top: 0 })}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/assets/futurecraft/robot-2612/top-pochio.webp" alt="" width={68} height={68} />
      <span>トップへ</span>
    </button>
  );
}
