import {
  IconButton,
  type IconButtonProps,
  Popover as IodisPopover,
  Portal,
} from "@iodis-ui/react"
import * as React from "react"
import { HiOutlineInformationCircle } from "react-icons/hi"

export interface ToggleTipProps extends IodisPopover.RootProps {
  showArrow?: boolean
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
  content?: React.ReactNode
  contentProps?: IodisPopover.ContentProps
}

export const ToggleTip = React.forwardRef<HTMLDivElement, ToggleTipProps>(
  function ToggleTip(props, ref) {
    const {
      showArrow,
      children,
      portalled = true,
      content,
      contentProps,
      portalRef,
      ...rest
    } = props

    return (
      <IodisPopover.Root
        {...rest}
        positioning={{
          ...rest.positioning,
          gutter: rest.positioning?.gutter ?? 4,
        }}
      >
        <IodisPopover.Trigger asChild>{children}</IodisPopover.Trigger>
        <Portal disabled={!portalled} container={portalRef}>
          <IodisPopover.Positioner>
            <IodisPopover.Content
              width="auto"
              px="2"
              py="1"
              textStyle="xs"
              rounded="sm"
              ref={ref}
              {...contentProps}
            >
              {showArrow && (
                <IodisPopover.Arrow>
                  <IodisPopover.ArrowTip />
                </IodisPopover.Arrow>
              )}
              {content}
            </IodisPopover.Content>
          </IodisPopover.Positioner>
        </Portal>
      </IodisPopover.Root>
    )
  },
)

export interface InfoTipProps extends Partial<ToggleTipProps> {
  buttonProps?: IconButtonProps | undefined
}

export const InfoTip = React.forwardRef<HTMLDivElement, InfoTipProps>(
  function InfoTip(props, ref) {
    const { children, buttonProps, ...rest } = props
    return (
      <ToggleTip content={children} {...rest} ref={ref}>
        <IconButton
          variant="ghost"
          aria-label="info"
          size="2xs"
          colorPalette="gray"
          {...buttonProps}
        >
          <HiOutlineInformationCircle />
        </IconButton>
      </ToggleTip>
    )
  },
)
