"use client"

import { TagsInput as IodisTagsInput } from "@iodis-ui/react"
import { CloseButton } from "compositions/ui/close-button"
import * as React from "react"

interface TagsInputControlProps extends IodisTagsInput.ControlProps {
  clearable?: boolean
}

export const TagsInputControl = React.forwardRef<
  HTMLDivElement,
  TagsInputControlProps
>(function TagsInputControl(props, ref) {
  const { children, clearable, ...rest } = props
  return (
    <IodisTagsInput.Control {...rest} ref={ref}>
      {children}
      {clearable && <TagsInputClearTrigger />}
    </IodisTagsInput.Control>
  )
})

const TagsInputClearTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisTagsInput.ClearTriggerProps
>(function TagsInputClearTrigger(props, ref) {
  return (
    <IodisTagsInput.ClearTrigger asChild {...props} ref={ref}>
      <CloseButton
        size="xs"
        variant="plain"
        focusVisibleRing="inside"
        focusRingWidth="2px"
        pointerEvents="auto"
      />
    </IodisTagsInput.ClearTrigger>
  )
})

export const TagsInputItem = React.forwardRef<
  HTMLDivElement,
  IodisTagsInput.ItemProps
>(function TagsInputItem(props, ref) {
  const { children, ...rest } = props
  return (
    <IodisTagsInput.Item {...rest} ref={ref}>
      <IodisTagsInput.ItemText>{children}</IodisTagsInput.ItemText>
      <IodisTagsInput.ItemDeleteTrigger asChild>
        <CloseButton
          size="2xs"
          variant="plain"
          focusVisibleRing="inside"
          focusRingWidth="2px"
          pointerEvents="auto"
        />
      </IodisTagsInput.ItemDeleteTrigger>
    </IodisTagsInput.Item>
  )
})

export const TagsInputRoot = React.forwardRef<
  HTMLDivElement,
  IodisTagsInput.RootProps
>(function TagsInputRoot(props, ref) {
  return <IodisTagsInput.Root {...props} ref={ref} />
}) as IodisTagsInput.RootProps

export const TagsInputItemText = IodisTagsInput.ItemText
export const TagsInputItemPreview = IodisTagsInput.ItemPreview
export const TagsInputItemInput = IodisTagsInput.ItemInput
export const TagsInputItemContext = IodisTagsInput.ItemContext
export const TagsInputRootProvider = IodisTagsInput.RootProvider
export const TagsInputPropsProvider = IodisTagsInput.PropsProvider
export const TagsInputLabel = IodisTagsInput.Label
export const TagsInputInput = IodisTagsInput.Input
export const TagsInputContext = IodisTagsInput.Context
export const TagsInputHiddenInput = IodisTagsInput.HiddenInput
