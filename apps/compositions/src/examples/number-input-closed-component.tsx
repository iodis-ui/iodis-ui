import { NumberInput as IodisNumberInput } from "@iodis-ui/react"
import * as React from "react"

export interface NumberInputProps extends IodisNumberInput.RootProps {}

export const NumberInputRoot = React.forwardRef<
  HTMLDivElement,
  NumberInputProps
>(function NumberInput(props, ref) {
  const { children, ...rest } = props
  return (
    <IodisNumberInput.Root ref={ref} variant="outline" {...rest}>
      {children}
      <IodisNumberInput.Control>
        <IodisNumberInput.IncrementTrigger />
        <IodisNumberInput.DecrementTrigger />
      </IodisNumberInput.Control>
    </IodisNumberInput.Root>
  )
})

export const NumberInputField = IodisNumberInput.Input
export const NumberInputScrubber = IodisNumberInput.Scrubber
export const NumberInputLabel = IodisNumberInput.Label
