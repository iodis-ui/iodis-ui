import { Avatar } from "@iodis-ui/react"

export const AvatarBasic = () => {
  return (
    <Avatar.Root>
      <Avatar.Fallback name="Mira Halden" />
      <Avatar.Image src="/avatars/avatar-1.svg" />
    </Avatar.Root>
  )
}
