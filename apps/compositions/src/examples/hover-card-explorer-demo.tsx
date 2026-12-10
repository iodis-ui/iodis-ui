import {
  Avatar,
  HStack,
  HoverCard,
  Icon,
  Link,
  Stack,
  Text,
} from "@iodis-ui/react"
import { LuChartLine } from "react-icons/lu"

export const HoverCardExplorerDemo = () => {
  return (
    <HoverCard.Root size="sm" open>
      <HoverCard.Trigger asChild>
        <Link href="#">@iodis_ui</Link>
      </HoverCard.Trigger>

      <HoverCard.Positioner>
        <HoverCard.Content>
          <HoverCard.Arrow />
          <Stack gap="4" direction="row">
            <Avatar.Root>
              <Avatar.Fallback name="IodisUI" />
            </Avatar.Root>
            <Stack gap="3">
              <Stack gap="1">
                <Text textStyle="sm" fontWeight="semibold">
                  IodisUI
                </Text>
                <Text textStyle="sm" color="fg.muted">
                  The most powerful toolkit for building modern web
                  applications.
                </Text>
              </Stack>
              <HStack color="fg.subtle">
                <Icon size="sm">
                  <LuChartLine />
                </Icon>
                <Text textStyle="xs">2.5M Downloads</Text>
              </HStack>
            </Stack>
          </Stack>
        </HoverCard.Content>
      </HoverCard.Positioner>
    </HoverCard.Root>
  )
}
