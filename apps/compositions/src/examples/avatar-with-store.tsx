"use client"

import { Avatar, Code, Stack, useAvatar } from "@iodis-ui/react"

export const AvatarWithStore = () => {
  const avatar = useAvatar()
  return (
    <Stack align="flex-start">
      <Avatar.RootProvider value={avatar}>
        <Avatar.Image src="/avatars/avatar-1.svg" />
        <Avatar.Fallback name="Mira Halden" />
      </Avatar.RootProvider>
      <Code>{avatar.loaded ? "loaded" : "not loaded"}</Code>
    </Stack>
  )
}
