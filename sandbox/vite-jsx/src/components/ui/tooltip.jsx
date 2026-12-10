import { Tooltip as IodisTooltip, Portal } from "@iodis-ui/react"
import * as React from "react"

export const Tooltip = React.forwardRef(function Tooltip(props, ref) {
  const {
    showArrow,
    children,
    disabled,
    portalled,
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
})
