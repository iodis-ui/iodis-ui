import { Avatar, For, HStack } from "@iodis-ui/react"

export const AvatarWithVariants = () => {
  return (
    <HStack gap="3">
      <For each={["solid", "outline", "subtle"]}>
        {(variant) => (
          <Avatar.Root key={variant} variant={variant}>
            <Avatar.Fallback name="Mira Halden" />
          </Avatar.Root>
        )}
      </For>
    </HStack>
  )
}
