import { Field as IodisField } from "@iodis-ui/react"
import * as React from "react"

export const Field = React.forwardRef(function Field(props, ref) {
  const { label, children, helperText, errorText, optionalText, ...rest } =
    props
  return (
    <IodisField.Root ref={ref} {...rest}>
      {label && (
        <IodisField.Label>
          {label}
          <IodisField.RequiredIndicator fallback={optionalText} />
        </IodisField.Label>
      )}
      {children}
      {helperText && (
        <IodisField.HelperText>{helperText}</IodisField.HelperText>
      )}
      {errorText && <IodisField.ErrorText>{errorText}</IodisField.ErrorText>}
    </IodisField.Root>
  )
})
