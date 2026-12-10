import { Progress as IodisProgress } from "@iodis-ui/react"
import { InfoTip } from "compositions/ui/toggle-tip"
import * as React from "react"

export const ProgressBar = React.forwardRef<
  HTMLDivElement,
  IodisProgress.TrackProps
>(function ProgressBar(props, ref) {
  return (
    <IodisProgress.Track {...props} ref={ref}>
      <IodisProgress.Range />
    </IodisProgress.Track>
  )
})

export interface ProgressLabelProps extends IodisProgress.LabelProps {
  info?: React.ReactNode
}

export const ProgressLabel = React.forwardRef<
  HTMLDivElement,
  ProgressLabelProps
>(function ProgressLabel(props, ref) {
  const { children, info, ...rest } = props
  return (
    <IodisProgress.Label {...rest} ref={ref}>
      {children}
      {info && <InfoTip>{info}</InfoTip>}
    </IodisProgress.Label>
  )
})

export const ProgressRoot = IodisProgress.Root
export const ProgressValueText = IodisProgress.ValueText
