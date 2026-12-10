import { Progress as IodisProgress } from "@iodis-ui/react"
import { InfoTip } from "compositions/ui/toggle-tip"
import * as React from "react"

interface ProgressProps extends IodisProgress.RootProps {
  showValueText?: boolean
  valueText?: React.ReactNode
  label?: React.ReactNode
  info?: React.ReactNode
}

export const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  function Progress(props, ref) {
    const { showValueText, valueText, label, info, ...rest } = props
    return (
      <IodisProgress.Root {...rest} ref={ref}>
        {label && (
          <IodisProgress.Label>
            {label} {info && <InfoTip>{info}</InfoTip>}
          </IodisProgress.Label>
        )}
        <IodisProgress.Track>
          <IodisProgress.Range />
        </IodisProgress.Track>
        {showValueText && (
          <IodisProgress.ValueText>{valueText}</IodisProgress.ValueText>
        )}
      </IodisProgress.Root>
    )
  },
)
