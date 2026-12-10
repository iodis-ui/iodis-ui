import { RadioGroup as IodisRadioGroup } from "@iodis-ui/react"
import * as React from "react"

export interface RadioProps extends IodisRadioGroup.ItemProps {
  rootRef?: React.RefObject<HTMLDivElement | null>
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  function Radio(props, ref) {
    const { children, inputProps, rootRef, ...rest } = props
    return (
      <IodisRadioGroup.Item ref={rootRef} {...rest}>
        <IodisRadioGroup.ItemHiddenInput ref={ref} {...inputProps} />
        <IodisRadioGroup.ItemIndicator />
        {children && (
          <IodisRadioGroup.ItemText>{children}</IodisRadioGroup.ItemText>
        )}
      </IodisRadioGroup.Item>
    )
  },
)

export const RadioGroup = IodisRadioGroup.Root
