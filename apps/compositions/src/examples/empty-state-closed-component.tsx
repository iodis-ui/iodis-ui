import { EmptyState as IodisEmptyState, VStack } from "@iodis-ui/react"
import * as React from "react"

export interface EmptyStateProps extends IodisEmptyState.RootProps {
  title: string
  description?: string
  icon?: React.ReactNode
}

export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(props, ref) {
    const { title, description, icon, children, ...rest } = props
    return (
      <IodisEmptyState.Root ref={ref} {...rest}>
        <IodisEmptyState.Content>
          {icon && (
            <IodisEmptyState.Indicator>{icon}</IodisEmptyState.Indicator>
          )}
          {description ? (
            <VStack textAlign="center">
              <IodisEmptyState.Title>{title}</IodisEmptyState.Title>
              <IodisEmptyState.Description>
                {description}
              </IodisEmptyState.Description>
            </VStack>
          ) : (
            <IodisEmptyState.Title>{title}</IodisEmptyState.Title>
          )}
          {children}
        </IodisEmptyState.Content>
      </IodisEmptyState.Root>
    )
  },
)
