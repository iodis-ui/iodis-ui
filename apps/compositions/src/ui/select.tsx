"use client"

import type { CollectionItem } from "@iodis-ui/react"
import { Select as IodisSelect, Portal } from "@iodis-ui/react"
import { CloseButton } from "compositions/ui/close-button"
import * as React from "react"

interface SelectTriggerProps extends IodisSelect.ControlProps {
  clearable?: boolean
}

export const SelectTrigger = React.forwardRef<
  HTMLButtonElement,
  SelectTriggerProps
>(function SelectTrigger(props, ref) {
  const { children, clearable, ...rest } = props
  return (
    <IodisSelect.Control {...rest}>
      <IodisSelect.Trigger ref={ref}>{children}</IodisSelect.Trigger>
      <IodisSelect.IndicatorGroup>
        {clearable && <SelectClearTrigger />}
        <IodisSelect.Indicator />
      </IodisSelect.IndicatorGroup>
    </IodisSelect.Control>
  )
})

const SelectClearTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisSelect.ClearTriggerProps
>(function SelectClearTrigger(props, ref) {
  return (
    <IodisSelect.ClearTrigger asChild {...props} ref={ref}>
      <CloseButton
        size="xs"
        variant="plain"
        focusVisibleRing="inside"
        focusRingWidth="2px"
        pointerEvents="auto"
      />
    </IodisSelect.ClearTrigger>
  )
})

interface SelectContentProps extends IodisSelect.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
}

export const SelectContent = React.forwardRef<
  HTMLDivElement,
  SelectContentProps
>(function SelectContent(props, ref) {
  const { portalled = true, portalRef, ...rest } = props
  return (
    <Portal disabled={!portalled} container={portalRef}>
      <IodisSelect.Positioner>
        <IodisSelect.Content {...rest} ref={ref} />
      </IodisSelect.Positioner>
    </Portal>
  )
})

export const SelectItem = React.forwardRef<
  HTMLDivElement,
  IodisSelect.ItemProps
>(function SelectItem(props, ref) {
  const { item, children, ...rest } = props
  return (
    <IodisSelect.Item key={item.value} item={item} {...rest} ref={ref}>
      {children}
      <IodisSelect.ItemIndicator />
    </IodisSelect.Item>
  )
})

interface SelectValueTextProps extends Omit<
  IodisSelect.ValueTextProps,
  "children"
> {
  children?(items: CollectionItem[]): React.ReactNode
}

export const SelectValueText = React.forwardRef<
  HTMLSpanElement,
  SelectValueTextProps
>(function SelectValueText(props, ref) {
  const { children, ...rest } = props
  return (
    <IodisSelect.ValueText {...rest} ref={ref}>
      <IodisSelect.Context>
        {(select) => {
          const items = select.selectedItems
          if (items.length === 0) return props.placeholder
          if (children) return children(items)
          if (items.length === 1)
            return select.collection.stringifyItem(items[0])
          return `${items.length} selected`
        }}
      </IodisSelect.Context>
    </IodisSelect.ValueText>
  )
})

export const SelectRoot = React.forwardRef<
  HTMLDivElement,
  IodisSelect.RootProps
>(function SelectRoot(props, ref) {
  return (
    <IodisSelect.Root
      {...props}
      ref={ref}
      positioning={{ sameWidth: true, ...props.positioning }}
    >
      {props.asChild ? (
        props.children
      ) : (
        <>
          <IodisSelect.HiddenSelect />
          {props.children}
        </>
      )}
    </IodisSelect.Root>
  )
}) as IodisSelect.RootComponent

interface SelectItemGroupProps extends IodisSelect.ItemGroupProps {
  label: React.ReactNode
}

export const SelectItemGroup = React.forwardRef<
  HTMLDivElement,
  SelectItemGroupProps
>(function SelectItemGroup(props, ref) {
  const { children, label, ...rest } = props
  return (
    <IodisSelect.ItemGroup {...rest} ref={ref}>
      <IodisSelect.ItemGroupLabel>{label}</IodisSelect.ItemGroupLabel>
      {children}
    </IodisSelect.ItemGroup>
  )
})

export const SelectLabel = IodisSelect.Label
export const SelectItemText = IodisSelect.ItemText
