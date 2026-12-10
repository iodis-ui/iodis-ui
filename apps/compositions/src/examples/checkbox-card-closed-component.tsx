import { CheckboxCard as IodisCheckboxCard } from "@iodis-ui/react"
import * as React from "react"

export interface CheckboxCardProps extends IodisCheckboxCard.RootProps {
  icon?: React.ReactElement
  label?: React.ReactNode
  description?: React.ReactNode
  addon?: React.ReactNode
  indicator?: React.ReactNode | null
  indicatorPlacement?: "start" | "end" | "inside"
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
}

export const CheckboxCard = React.forwardRef<
  HTMLInputElement,
  CheckboxCardProps
>(function CheckboxCard(props, ref) {
  const {
    inputProps,
    label,
    description,
    icon,
    addon,
    indicator = <IodisCheckboxCard.Indicator />,
    indicatorPlacement = "end",
    ...rest
  } = props

  const hasContent = label || description || icon
  const ContentWrapper = indicator ? IodisCheckboxCard.Content : React.Fragment

  return (
    <IodisCheckboxCard.Root {...rest}>
      <IodisCheckboxCard.HiddenInput ref={ref} {...inputProps} />
      <IodisCheckboxCard.Control>
        {indicatorPlacement === "start" && indicator}
        {hasContent && (
          <ContentWrapper>
            {icon}
            {label && (
              <IodisCheckboxCard.Label>{label}</IodisCheckboxCard.Label>
            )}
            {description && (
              <IodisCheckboxCard.Description>
                {description}
              </IodisCheckboxCard.Description>
            )}
            {indicatorPlacement === "inside" && indicator}
          </ContentWrapper>
        )}
        {indicatorPlacement === "end" && indicator}
      </IodisCheckboxCard.Control>
      {addon && <IodisCheckboxCard.Addon>{addon}</IodisCheckboxCard.Addon>}
    </IodisCheckboxCard.Root>
  )
})

export const CheckboxCardIndicator = IodisCheckboxCard.Indicator
