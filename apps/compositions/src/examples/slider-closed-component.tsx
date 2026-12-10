import { HStack, Slider as IodisSlider } from "@iodis-ui/react"
import * as React from "react"

export interface SliderProps extends IodisSlider.RootProps {
  marks?: Array<number | { value: number; label: React.ReactNode }>
  label?: React.ReactNode
  showValue?: boolean
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  function Slider(props, ref) {
    const { label, showValue, marks, ...rest } = props
    return (
      <IodisSlider.Root ref={ref} thumbAlignment="center" {...rest}>
        {label && !showValue && <IodisSlider.Label>{label}</IodisSlider.Label>}
        {label && showValue && (
          <HStack justify="space-between">
            <IodisSlider.Label>{label}</IodisSlider.Label>
            <IodisSlider.ValueText />
          </HStack>
        )}
        <IodisSlider.Control>
          <IodisSlider.Track>
            <IodisSlider.Range />
          </IodisSlider.Track>
          <IodisSlider.Thumbs />
          <IodisSlider.Marks marks={marks} />
        </IodisSlider.Control>
      </IodisSlider.Root>
    )
  },
)
