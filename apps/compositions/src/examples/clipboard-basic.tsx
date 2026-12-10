import { Clipboard, IconButton } from "@iodis-ui/react"

export const ClipboardBasic = () => {
  return (
    <Clipboard.Root value="https://example.com">
      <Clipboard.Trigger asChild>
        <IconButton variant="surface" size="xs">
          <Clipboard.Indicator />
        </IconButton>
      </Clipboard.Trigger>
    </Clipboard.Root>
  )
}
