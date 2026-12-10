import { Avatar, HStack } from "@iodis-ui/react"

export const AvatarExplorerDemo = () => {
  return (
    <HStack gap={2}>
      <Avatar.Root>
        <Avatar.Fallback name="Mira Halden" />
        <Avatar.Image src="/avatars/avatar-1.svg" />
      </Avatar.Root>
      <Avatar.Root>
        <Avatar.Fallback name="Mira Halden" />
        <Avatar.Image src="https://bit.ly/broken-link" />
      </Avatar.Root>
    </HStack>
  )
}
