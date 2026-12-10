"use client"

import {
  Button,
  Code,
  EnvironmentProvider,
  Stack,
  Text,
  useEnvironmentContext,
} from "@iodis-ui/react"
import { useState } from "react"

export const EnvironmentBasic = () => {
  // Without `value`, the provider uses the root node it is rendered in.
  // In an iframe or a shadow root, pass it: `value={() => shadowRoot}`.
  return (
    <EnvironmentProvider>
      <RootNodeInfo />
    </EnvironmentProvider>
  )
}

const RootNodeInfo = () => {
  const env = useEnvironmentContext()
  const [rootNode, setRootNode] = useState<string | null>(null)
  return (
    <Stack gap="3" align="flex-start">
      <Button
        size="sm"
        variant="outline"
        onClick={() => setRootNode(env.getRootNode().nodeName)}
      >
        Read the root node
      </Button>
      <Text>
        Root node: <Code>{rootNode ?? "not read yet"}</Code>
      </Text>
    </Stack>
  )
}
