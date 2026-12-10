import { Popover as IodisPopover, Portal } from "@iodis-ui/react"
import { CloseButton } from "compositions/ui/close-button"
import * as React from "react"

interface PopoverContentProps extends IodisPopover.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
}

export const PopoverContent = React.forwardRef<
  HTMLDivElement,
  PopoverContentProps
>(function PopoverContent(props, ref) {
  const { portalled = true, portalRef, ...rest } = props
  return (
    <Portal disabled={!portalled} container={portalRef}>
      <IodisPopover.Positioner>
        <IodisPopover.Content ref={ref} {...rest} />
      </IodisPopover.Positioner>
    </Portal>
  )
})

export const PopoverArrow = React.forwardRef<
  HTMLDivElement,
  IodisPopover.ArrowProps
>(function PopoverArrow(props, ref) {
  return (
    <IodisPopover.Arrow {...props} ref={ref}>
      <IodisPopover.ArrowTip />
    </IodisPopover.Arrow>
  )
})

export const PopoverCloseTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisPopover.CloseTriggerProps
>(function PopoverCloseTrigger(props, ref) {
  return (
    <IodisPopover.CloseTrigger
      position="absolute"
      top="1"
      insetEnd="1"
      {...props}
      asChild
      ref={ref}
    >
      <CloseButton size="sm" />
    </IodisPopover.CloseTrigger>
  )
})

export const PopoverTitle = IodisPopover.Title
export const PopoverDescription = IodisPopover.Description
export const PopoverFooter = IodisPopover.Footer
export const PopoverHeader = IodisPopover.Header
export const PopoverRoot = IodisPopover.Root
export const PopoverBody = IodisPopover.Body
export const PopoverTrigger = IodisPopover.Trigger
