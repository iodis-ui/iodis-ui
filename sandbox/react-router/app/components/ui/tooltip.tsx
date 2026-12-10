import { Tooltip as IodisTooltip, Portal } from "@iodis-ui/react"
import * as React from "react"

export interface TooltipProps extends IodisTooltip.RootProps {
  showArrow?: boolean
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
  content: React.ReactNode
  contentProps?: IodisTooltip.ContentProps
  disabled?: boolean
}

export const Tooltip = React.forwardRef<HTMLDivElement, TooltipProps>(
  function Tooltip(props, ref) {
    const {
      showArrow,
      children,
      disabled,
      portalled = true,
      content,
      contentProps,
      portalRef,
      ...rest
    } = props

    if (disabled) return children

    return (
      <IodisTooltip.Root {...rest}>
        <IodisTooltip.Trigger asChild>{children}</IodisTooltip.Trigger>
        <Portal disabled={!portalled} container={portalRef}>
          <IodisTooltip.Positioner>
            <IodisTooltip.Content ref={ref} {...contentProps}>
              {showArrow && (
                <IodisTooltip.Arrow>
                  <IodisTooltip.ArrowTip />
                </IodisTooltip.Arrow>
              )}
              {content}
            </IodisTooltip.Content>
          </IodisTooltip.Positioner>
        </Portal>
      </IodisTooltip.Root>
    )
  },
)
