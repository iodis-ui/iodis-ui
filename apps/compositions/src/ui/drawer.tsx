import { Drawer as IodisDrawer, Portal } from "@iodis-ui/react"
import { CloseButton } from "compositions/ui/close-button"
import * as React from "react"

interface DrawerContentProps extends IodisDrawer.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
  offset?: IodisDrawer.ContentProps["padding"]
  backdrop?: boolean
}

export const DrawerContent = React.forwardRef<
  HTMLDivElement,
  DrawerContentProps
>(function DrawerContent(props, ref) {
  const {
    children,
    portalled = true,
    portalRef,
    offset,
    backdrop = true,
    ...rest
  } = props
  return (
    <Portal disabled={!portalled} container={portalRef}>
      {backdrop && <IodisDrawer.Backdrop />}
      <IodisDrawer.Positioner padding={offset}>
        <IodisDrawer.Content ref={ref} {...rest} asChild={false}>
          {children}
        </IodisDrawer.Content>
      </IodisDrawer.Positioner>
    </Portal>
  )
})

export const DrawerCloseTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisDrawer.CloseTriggerProps
>(function DrawerCloseTrigger(props, ref) {
  return (
    <IodisDrawer.CloseTrigger
      position="absolute"
      top="2"
      insetEnd="2"
      {...props}
      asChild
    >
      <CloseButton size="sm" ref={ref} />
    </IodisDrawer.CloseTrigger>
  )
})

export const DrawerTrigger = IodisDrawer.Trigger
export const DrawerRoot = IodisDrawer.Root
export const DrawerFooter = IodisDrawer.Footer
export const DrawerHeader = IodisDrawer.Header
export const DrawerBody = IodisDrawer.Body
export const DrawerBackdrop = IodisDrawer.Backdrop
export const DrawerDescription = IodisDrawer.Description
export const DrawerTitle = IodisDrawer.Title
export const DrawerActionTrigger = IodisDrawer.ActionTrigger
