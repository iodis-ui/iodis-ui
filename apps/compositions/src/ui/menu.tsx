"use client"

import { AbsoluteCenter, Menu as IodisMenu, Portal } from "@iodis-ui/react"
import * as React from "react"
import { LuCheck, LuChevronRight } from "react-icons/lu"

interface MenuContentProps extends IodisMenu.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
}

export const MenuContent = React.forwardRef<HTMLDivElement, MenuContentProps>(
  function MenuContent(props, ref) {
    const { portalled = true, portalRef, ...rest } = props
    return (
      <Portal disabled={!portalled} container={portalRef}>
        <IodisMenu.Positioner>
          <IodisMenu.Content ref={ref} {...rest} />
        </IodisMenu.Positioner>
      </Portal>
    )
  },
)

export const MenuArrow = React.forwardRef<HTMLDivElement, IodisMenu.ArrowProps>(
  function MenuArrow(props, ref) {
    return (
      <IodisMenu.Arrow ref={ref} {...props}>
        <IodisMenu.ArrowTip />
      </IodisMenu.Arrow>
    )
  },
)

export const MenuCheckboxItem = React.forwardRef<
  HTMLDivElement,
  IodisMenu.CheckboxItemProps
>(function MenuCheckboxItem(props, ref) {
  return (
    <IodisMenu.CheckboxItem ps="8" ref={ref} {...props}>
      <AbsoluteCenter axis="horizontal" insetStart="4" asChild>
        <IodisMenu.ItemIndicator>
          <LuCheck />
        </IodisMenu.ItemIndicator>
      </AbsoluteCenter>
      {props.children}
    </IodisMenu.CheckboxItem>
  )
})

export const MenuRadioItem = React.forwardRef<
  HTMLDivElement,
  IodisMenu.RadioItemProps
>(function MenuRadioItem(props, ref) {
  const { children, ...rest } = props
  return (
    <IodisMenu.RadioItem ps="8" ref={ref} {...rest}>
      <AbsoluteCenter axis="horizontal" insetStart="4" asChild>
        <IodisMenu.ItemIndicator>
          <LuCheck />
        </IodisMenu.ItemIndicator>
      </AbsoluteCenter>
      <IodisMenu.ItemText>{children}</IodisMenu.ItemText>
    </IodisMenu.RadioItem>
  )
})

export const MenuItemGroup = React.forwardRef<
  HTMLDivElement,
  IodisMenu.ItemGroupProps
>(function MenuItemGroup(props, ref) {
  const { title, children, ...rest } = props
  return (
    <IodisMenu.ItemGroup ref={ref} {...rest}>
      {title && (
        <IodisMenu.ItemGroupLabel userSelect="none">
          {title}
        </IodisMenu.ItemGroupLabel>
      )}
      {children}
    </IodisMenu.ItemGroup>
  )
})

export interface MenuTriggerItemProps extends IodisMenu.ItemProps {
  startIcon?: React.ReactNode
}

export const MenuTriggerItem = React.forwardRef<
  HTMLDivElement,
  MenuTriggerItemProps
>(function MenuTriggerItem(props, ref) {
  const { startIcon, children, ...rest } = props
  return (
    <IodisMenu.TriggerItem ref={ref} {...rest}>
      {startIcon}
      {children}
      <LuChevronRight />
    </IodisMenu.TriggerItem>
  )
})

export const MenuRadioItemGroup = IodisMenu.RadioItemGroup
export const MenuContextTrigger = IodisMenu.ContextTrigger
export const MenuRoot = IodisMenu.Root
export const MenuSeparator = IodisMenu.Separator

export const MenuItem = IodisMenu.Item
export const MenuItemText = IodisMenu.ItemText
export const MenuItemCommand = IodisMenu.ItemCommand
export const MenuTrigger = IodisMenu.Trigger
