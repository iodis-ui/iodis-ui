import { Alert as IodisAlert } from "@iodis-ui/react"
import * as React from "react"

export interface AlertProps extends Omit<IodisAlert.RootProps, "title"> {
  startElement?: React.ReactNode
  endElement?: React.ReactNode
  title?: React.ReactNode
  icon?: React.ReactElement
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  function Alert(props, ref) {
    const { title, children, icon, startElement, endElement, ...rest } = props
    return (
      <IodisAlert.Root ref={ref} {...rest}>
        {startElement || <IodisAlert.Indicator>{icon}</IodisAlert.Indicator>}
        {children ? (
          <IodisAlert.Content>
            <IodisAlert.Title>{title}</IodisAlert.Title>
            <IodisAlert.Description>{children}</IodisAlert.Description>
          </IodisAlert.Content>
        ) : (
          <IodisAlert.Title flex="1">{title}</IodisAlert.Title>
        )}
        {endElement}
      </IodisAlert.Root>
    )
  },
)
