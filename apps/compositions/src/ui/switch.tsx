import { Switch as IodisSwitch } from "@iodis-ui/react"
import * as React from "react"

export interface SwitchProps extends IodisSwitch.RootProps {
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
  rootRef?: React.RefObject<HTMLLabelElement | null>
  trackLabel?: { on: React.ReactNode; off: React.ReactNode }
  thumbLabel?: { on: React.ReactNode; off: React.ReactNode }
}

export const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  function Switch(props, ref) {
    const { inputProps, children, rootRef, trackLabel, thumbLabel, ...rest } =
      props

    return (
      <IodisSwitch.Root ref={rootRef} {...rest}>
        <IodisSwitch.HiddenInput ref={ref} {...inputProps} />
        <IodisSwitch.Control>
          <IodisSwitch.Thumb>
            {thumbLabel && (
              <IodisSwitch.ThumbIndicator fallback={thumbLabel?.off}>
                {thumbLabel?.on}
              </IodisSwitch.ThumbIndicator>
            )}
          </IodisSwitch.Thumb>
          {trackLabel && (
            <IodisSwitch.Indicator fallback={trackLabel.off}>
              {trackLabel.on}
            </IodisSwitch.Indicator>
          )}
        </IodisSwitch.Control>
        {children != null && <IodisSwitch.Label>{children}</IodisSwitch.Label>}
      </IodisSwitch.Root>
    )
  },
)
