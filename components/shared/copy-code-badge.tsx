'use client'

import { useState } from 'react'
import { Check, Copy, KeyRound } from 'lucide-react'

export function CopyCodeBadge({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy class code to share with students"
      className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-medium text-foreground shadow-sm hover:bg-muted"
    >
      <KeyRound className="size-4 text-primary" aria-hidden="true" />
      <span className="text-xs text-muted-foreground">Code:</span>
      <span className="font-mono font-semibold tracking-wider">{code}</span>
      {copied ? (
        <Check className="size-4 text-success" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
      )}
    </button>
  )
}
