'use client';

import { useState } from 'react';

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
      className="inline-flex min-h-10 items-center rounded-full border border-black/20 bg-white px-3 text-xs font-bold hover:border-[var(--brand)]"
    >
      {copied ? 'コピーしました' : label}
    </button>
  );
}

/** 押す前に確認を出す送信ボタン */
export function ConfirmSubmit({ label, confirmText, className }: { label: string; confirmText: string; className?: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
      className={className ?? 'inline-flex min-h-10 items-center rounded-full border border-black/20 bg-white px-3 text-xs font-bold text-[#B03A1E] hover:border-[#B03A1E]'}
    >
      {label}
    </button>
  );
}
