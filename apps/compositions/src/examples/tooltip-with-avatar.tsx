import { Avatar } from "@iodis-ui/react"
import { Tooltip } from "compositions/ui/tooltip"
import { useId } from "react"

export const TooltipWithAvatar = () => {
  const id = useId()
  return (
    <Tooltip ids={{ trigger: id }} content="Mira Halden is online">
      <Avatar.Root ids={{ root: id }}>
        <Avatar.Image src="/avatars/avatar-1.svg" />
        <Avatar.Fallback name="Mira Halden" />
      </Avatar.Root>
    </Tooltip>
  )
}
