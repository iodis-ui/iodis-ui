import { Field as IodisField } from "@iodis-ui/react"
import * as React from "react"

export interface FieldProps extends Omit<IodisField.RootProps, "label"> {
  label?: React.ReactNode
  helperText?: React.ReactNode
  errorText?: React.ReactNode
  optionalText?: React.ReactNode
}

export const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  function Field(props, ref) {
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
  },
)
