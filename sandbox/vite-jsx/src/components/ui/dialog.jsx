import { Dialog as IodisDialog, Portal } from "@iodis-ui/react"
import * as React from "react"
import { CloseButton } from "./close-button"

export const DialogContent = React.forwardRef(
  function DialogContent(props, ref) {
    const {
      children,
      portalled = true,
      portalRef,
      backdrop = true,
      ...rest
    } = props

    return (
      <Portal disabled={!portalled} container={portalRef}>
        {backdrop && <IodisDialog.Backdrop />}
        <IodisDialog.Positioner>
          <IodisDialog.Content ref={ref} {...rest} asChild={false}>
            {children}
          </IodisDialog.Content>
        </IodisDialog.Positioner>
      </Portal>
    )
  },
)

export const DialogCloseTrigger = React.forwardRef(
  function DialogCloseTrigger(props, ref) {
    return (
      <IodisDialog.CloseTrigger
        position="absolute"
        top="2"
        insetEnd="2"
        {...props}
        asChild
      >
        <CloseButton size="sm" ref={ref}>
          {props.children}
        </CloseButton>
      </IodisDialog.CloseTrigger>
    )
  },
)

export const DialogRoot = IodisDialog.Root
export const DialogFooter = IodisDialog.Footer
export const DialogHeader = IodisDialog.Header
export const DialogBody = IodisDialog.Body
export const DialogBackdrop = IodisDialog.Backdrop
export const DialogTitle = IodisDialog.Title
export const DialogDescription = IodisDialog.Description
export const DialogTrigger = IodisDialog.Trigger
export const DialogActionTrigger = IodisDialog.ActionTrigger
