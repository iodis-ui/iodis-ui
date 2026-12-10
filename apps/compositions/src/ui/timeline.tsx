import { Timeline as IodisTimeline } from "@iodis-ui/react"
import * as React from "react"

export const TimelineConnector = React.forwardRef<
  HTMLDivElement,
  IodisTimeline.IndicatorProps
>(function TimelineConnector(props, ref) {
  return (
    <IodisTimeline.Connector ref={ref}>
      <IodisTimeline.Separator />
      <IodisTimeline.Indicator {...props} />
    </IodisTimeline.Connector>
  )
})

export const TimelineRoot = IodisTimeline.Root
export const TimelineContent = IodisTimeline.Content
export const TimelineItem = IodisTimeline.Item
export const TimelineIndicator = IodisTimeline.Indicator
export const TimelineTitle = IodisTimeline.Title
export const TimelineDescription = IodisTimeline.Description
