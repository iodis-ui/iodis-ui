"use client"

import { Button, useClipboard } from "@iodis-ui/react"

export const ClipboardWithStore = () => {
  const clipboard = useClipboard({ value: "https://example.com" })
  return (
    <Button variant="surface" size="sm" onClick={clipboard.copy}>
      {clipboard.copied ? "Copied" : "Copy"}
    </Button>
  )
}
