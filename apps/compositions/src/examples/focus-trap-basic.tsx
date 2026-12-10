"use client"

import { Button, FocusTrap, HStack, Input, Stack } from "@iodis-ui/react"
import { useState } from "react"

export const FocusTrapBasic = () => {
  const [trapped, setTrapped] = useState(false)
  return (
    <Stack gap="4" align="flex-start">
      <Button size="sm" variant="outline" onClick={() => setTrapped(true)}>
        {trapped ? "Focus is trapped" : "Trap focus"}
      </Button>
      <FocusTrap
        disabled={!trapped}
        onDeactivate={() => setTrapped(false)}
        p="4"
        borderWidth="1px"
        rounded="l2"
        width="full"
        maxW="sm"
      >
        <Stack gap="3">
          <Input placeholder="Name" />
          <Input placeholder="Email" />
          <HStack>
            <Button size="sm" onClick={() => setTrapped(false)}>
              Release focus
            </Button>
          </HStack>
        </Stack>
      </FocusTrap>
    </Stack>
  )
}
