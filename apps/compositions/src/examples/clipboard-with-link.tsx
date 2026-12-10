import { Clipboard, Link } from "@iodis-ui/react"

export const ClipboardWithLink = () => {
  return (
    <Clipboard.Root value="https://example.com">
      <Clipboard.Trigger asChild>
        <Link as="span" color="blue.fg" textStyle="sm">
          <Clipboard.Indicator />
          <Clipboard.ValueText />
        </Link>
      </Clipboard.Trigger>
    </Clipboard.Root>
  )
}
