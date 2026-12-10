"use client"

import { Combobox as IodisCombobox, Portal } from "@iodis-ui/react"
import { CloseButton } from "compositions/ui/close-button"
import * as React from "react"

interface ComboboxControlProps extends IodisCombobox.ControlProps {
  clearable?: boolean
}

export const ComboboxControl = React.forwardRef<
  HTMLDivElement,
  ComboboxControlProps
>(function ComboboxControl(props, ref) {
  const { children, clearable, ...rest } = props
  return (
    <IodisCombobox.Control {...rest} ref={ref}>
      {children}
      <IodisCombobox.IndicatorGroup>
        {clearable && <ComboboxClearTrigger />}
        <IodisCombobox.Trigger />
      </IodisCombobox.IndicatorGroup>
    </IodisCombobox.Control>
  )
})

const ComboboxClearTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisCombobox.ClearTriggerProps
>(function ComboboxClearTrigger(props, ref) {
  return (
    <IodisCombobox.ClearTrigger asChild {...props} ref={ref}>
      <CloseButton
        size="xs"
        variant="plain"
        focusVisibleRing="inside"
        focusRingWidth="2px"
        pointerEvents="auto"
      />
    </IodisCombobox.ClearTrigger>
  )
})

interface ComboboxContentProps extends IodisCombobox.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
}

export const ComboboxContent = React.forwardRef<
  HTMLDivElement,
  ComboboxContentProps
>(function ComboboxContent(props, ref) {
  const { portalled = true, portalRef, ...rest } = props
  return (
    <Portal disabled={!portalled} container={portalRef}>
      <IodisCombobox.Positioner>
        <IodisCombobox.Content {...rest} ref={ref} />
      </IodisCombobox.Positioner>
    </Portal>
  )
})

export const ComboboxItem = React.forwardRef<
  HTMLDivElement,
  IodisCombobox.ItemProps
>(function ComboboxItem(props, ref) {
  const { item, children, ...rest } = props
  return (
    <IodisCombobox.Item key={item.value} item={item} {...rest} ref={ref}>
      {children}
      <IodisCombobox.ItemIndicator />
    </IodisCombobox.Item>
  )
})

export const ComboboxRoot = React.forwardRef<
  HTMLDivElement,
  IodisCombobox.RootProps
>(function ComboboxRoot(props, ref) {
  return (
    <IodisCombobox.Root
      {...props}
      ref={ref}
      positioning={{ sameWidth: true, ...props.positioning }}
    />
  )
}) as IodisCombobox.RootComponent

interface ComboboxItemGroupProps extends IodisCombobox.ItemGroupProps {
  label: React.ReactNode
}

export const ComboboxItemGroup = React.forwardRef<
  HTMLDivElement,
  ComboboxItemGroupProps
>(function ComboboxItemGroup(props, ref) {
  const { children, label, ...rest } = props
  return (
    <IodisCombobox.ItemGroup {...rest} ref={ref}>
      <IodisCombobox.ItemGroupLabel>{label}</IodisCombobox.ItemGroupLabel>
      {children}
    </IodisCombobox.ItemGroup>
  )
})

export const ComboboxLabel = IodisCombobox.Label
export const ComboboxInput = IodisCombobox.Input
export const ComboboxEmpty = IodisCombobox.Empty
export const ComboboxItemText = IodisCombobox.ItemText
