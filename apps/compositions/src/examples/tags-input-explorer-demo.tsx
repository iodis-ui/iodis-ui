"use client"

import { Stack, TagsInput } from "@iodis-ui/react"

export const TagsInputExplorerDemo = () => {
  return (
    <Stack gap="4" maxW="400px" p="4">
      <TagsInput.Root defaultValue={["React", "Iodis"]}>
        <TagsInput.Label>Add Tags</TagsInput.Label>

        <TagsInput.Control>
          <TagsInput.Items />

          <TagsInput.Input placeholder="Add tag..." />
          <TagsInput.ClearTrigger />
        </TagsInput.Control>

        <TagsInput.HiddenInput />
      </TagsInput.Root>
    </Stack>
  )
}
