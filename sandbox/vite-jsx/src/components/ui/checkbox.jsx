import { Checkbox as IodisCheckbox } from "@iodis-ui/react"
import * as React from "react"

export const Checkbox = React.forwardRef(function Checkbox(props, ref) {
  const { icon, children, inputProps, rootRef, ...rest } = props
  return (
    <IodisCheckbox.Root ref={rootRef} {...rest}>
      <IodisCheckbox.HiddenInput ref={ref} {...inputProps} />
      <IodisCheckbox.Control>
        {icon || <IodisCheckbox.Indicator />}
      </IodisCheckbox.Control>
      {children != null && (
        <IodisCheckbox.Label>{children}</IodisCheckbox.Label>
      )}
    </IodisCheckbox.Root>
  )
})
