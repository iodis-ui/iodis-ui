import { Button, Clipboard } from "@iodis-ui/react"

export const ClipboardWithTimeout = () => {
  return (
    <Clipboard.Root value="https://example.com" timeout={1000}>
      <Clipboard.Trigger asChild>
        <Button variant="surface" size="sm">
          <Clipboard.Indicator />
          <Clipboard.CopyText />
        </Button>
      </Clipboard.Trigger>
    </Clipboard.Root>
  )
}
