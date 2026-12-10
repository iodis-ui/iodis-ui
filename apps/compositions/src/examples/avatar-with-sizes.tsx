import { Avatar, For, HStack } from "@iodis-ui/react"

export const AvatarWithSizes = () => {
  return (
    <HStack gap="3">
      <For each={["xs", "sm", "md", "lg", "xl", "2xl"]}>
        {(size) => (
          <Avatar.Root size={size} key={size}>
            <Avatar.Fallback name="Mira Halden" />
            <Avatar.Image src="/avatars/avatar-1.svg" />
          </Avatar.Root>
        )}
      </For>
    </HStack>
  )
}
