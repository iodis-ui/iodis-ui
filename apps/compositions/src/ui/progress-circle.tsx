import type { SystemStyleObject } from "@iodis-ui/react"
import {
  AbsoluteCenter,
  ProgressCircle as IodisProgressCircle,
} from "@iodis-ui/react"
import * as React from "react"

interface ProgressCircleRingProps extends IodisProgressCircle.CircleProps {
  trackColor?: SystemStyleObject["stroke"]
  cap?: SystemStyleObject["strokeLinecap"]
}

export const ProgressCircleRing = React.forwardRef<
  SVGSVGElement,
  ProgressCircleRingProps
>(function ProgressCircleRing(props, ref) {
  const { trackColor, cap, color, ...rest } = props
  return (
    <IodisProgressCircle.Circle {...rest} ref={ref}>
      <IodisProgressCircle.Track stroke={trackColor} />
      <IodisProgressCircle.Range stroke={color} strokeLinecap={cap} />
    </IodisProgressCircle.Circle>
  )
})

export const ProgressCircleValueText = React.forwardRef<
  HTMLDivElement,
  IodisProgressCircle.ValueTextProps
>(function ProgressCircleValueText(props, ref) {
  return (
    <AbsoluteCenter>
      <IodisProgressCircle.ValueText {...props} ref={ref} />
    </AbsoluteCenter>
  )
})

export const ProgressCircleRoot = IodisProgressCircle.Root
