import { Drawer as IodisDrawer, Portal } from "@iodis-ui/react"
import * as React from "react"
import { CloseButton } from "./close-button"

export const DrawerContent = React.forwardRef(
  function DrawerContent(props, ref) {
    const { children, portalled = true, portalRef, offset, ...rest } = props
    return (
      <Portal disabled={!portalled} container={portalRef}>
        <IodisDrawer.Positioner padding={offset}>
          <IodisDrawer.Content ref={ref} {...rest} asChild={false}>
            {children}
          </IodisDrawer.Content>
        </IodisDrawer.Positioner>
      </Portal>
    )
  },
)

export const DrawerCloseTrigger = React.forwardRef(
  function DrawerCloseTrigger(props, ref) {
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
  },
)

export const DrawerTrigger = IodisDrawer.Trigger
export const DrawerRoot = IodisDrawer.Root
export const DrawerFooter = IodisDrawer.Footer
export const DrawerHeader = IodisDrawer.Header
export const DrawerBody = IodisDrawer.Body
export const DrawerBackdrop = IodisDrawer.Backdrop
export const DrawerDescription = IodisDrawer.Description
export const DrawerTitle = IodisDrawer.Title
export const DrawerActionTrigger = IodisDrawer.ActionTrigger
