import { Button, Clipboard } from "@iodis-ui/react"

export const ClipboardWithButton = () => {
  return (
    <Clipboard.Root value="https://example.com">
      <Clipboard.Trigger asChild>
        <Button variant="surface" size="sm">
          <Clipboard.Indicator />
          <Clipboard.CopyText />
        </Button>
      </Clipboard.Trigger>
    </Clipboard.Root>
  )
}
