import { Link, Text } from "@iodis-ui/react"

export const LinkWithinText = () => {
  return (
    <Text>
      Visit the{" "}
      <Link variant="underline" href="https://example.com" colorPalette="teal">
        IodisUI
      </Link>{" "}
      website
    </Text>
  )
}
