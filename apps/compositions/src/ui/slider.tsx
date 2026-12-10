import { For, HStack, Slider as IodisSlider } from "@iodis-ui/react"
import * as React from "react"

export interface SliderProps extends IodisSlider.RootProps {
  marks?: Array<number | { value: number; label: React.ReactNode }>
  label?: React.ReactNode
  showValue?: boolean
}

export const Slider = React.forwardRef<HTMLDivElement, SliderProps>(
  function Slider(props, ref) {
    const { marks: marksProp, label, showValue, ...rest } = props
    const value = props.defaultValue ?? props.value

    const marks = marksProp?.map((mark) => {
      if (typeof mark === "number") return { value: mark, label: undefined }
      return mark
    })

    const hasMarkLabel = !!marks?.some((mark) => mark.label)

    return (
      <IodisSlider.Root ref={ref} thumbAlignment="center" {...rest}>
        {label && !showValue && <IodisSlider.Label>{label}</IodisSlider.Label>}
        {label && showValue && (
          <HStack justify="space-between">
            <IodisSlider.Label>{label}</IodisSlider.Label>
            <IodisSlider.ValueText />
          </HStack>
        )}
        <IodisSlider.Control data-has-mark-label={hasMarkLabel || undefined}>
          <IodisSlider.Track>
            <IodisSlider.Range />
          </IodisSlider.Track>
          <SliderThumbs value={value} />
          <SliderMarks marks={marks} />
        </IodisSlider.Control>
      </IodisSlider.Root>
    )
  },
)

function SliderThumbs(props: { value?: number[] }) {
  const { value } = props
  return (
    <For each={value}>
      {(_, index) => (
        <IodisSlider.Thumb key={index} index={index}>
          <IodisSlider.HiddenInput />
        </IodisSlider.Thumb>
      )}
    </For>
  )
}

interface SliderMarksProps {
  marks?: Array<number | { value: number; label: React.ReactNode }>
}

const SliderMarks = React.forwardRef<HTMLDivElement, SliderMarksProps>(
  function SliderMarks(props, ref) {
    const { marks } = props
    if (!marks?.length) return null

    return (
      <IodisSlider.MarkerGroup ref={ref}>
        {marks.map((mark, index) => {
          const value = typeof mark === "number" ? mark : mark.value
          const label = typeof mark === "number" ? undefined : mark.label
          return (
            <IodisSlider.Marker key={index} value={value}>
              <IodisSlider.MarkerIndicator />
              {label}
            </IodisSlider.Marker>
          )
        })}
      </IodisSlider.MarkerGroup>
    )
  },
)
