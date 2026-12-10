import type { SystemStyleObject } from "@iodis-ui/react"
import {
  AbsoluteCenter,
  ProgressCircle as IodisProgressCircle,
} from "@iodis-ui/react"
import * as React from "react"

interface ProgressCircleProps extends IodisProgressCircle.RootProps {
  showValueText?: boolean
  valueText?: React.ReactNode
  trackColor?: SystemStyleObject["stroke"]
  cap?: SystemStyleObject["strokeLinecap"]
  thickness?: SystemStyleObject["strokeWidth"]
}

export const ProgressCircle = React.forwardRef<
  HTMLDivElement,
  ProgressCircleProps
>(function ProgressCircle(props, ref) {
  const {
    showValueText,
    valueText,
    trackColor,
    color,
    cap,
    thickness,
    ...rest
  } = props

  return (
    <IodisProgressCircle.Root {...rest} ref={ref}>
      <IodisProgressCircle.Circle css={{ "--thickness": thickness }}>
        <IodisProgressCircle.Track stroke={trackColor} />
        <IodisProgressCircle.Range stroke={color} strokeLinecap={cap} />
      </IodisProgressCircle.Circle>
      {showValueText && (
        <AbsoluteCenter>
          <IodisProgressCircle.ValueText>
            {valueText}
          </IodisProgressCircle.ValueText>
        </AbsoluteCenter>
      )}
    </IodisProgressCircle.Root>
  )
})
