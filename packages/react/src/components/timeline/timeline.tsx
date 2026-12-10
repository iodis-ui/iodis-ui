"use client"

import {
  type HTMLIodisProps,
  type SlotRecipeProps,
  type UnstyledProp,
  createSlotRecipeContext,
} from "../../styled-system"

////////////////////////////////////////////////////////////////////////////////////

const {
  withProvider,
  withContext,
  useStyles: useTimelineStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "timeline" })

export { useTimelineStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineRootBaseProps
  extends SlotRecipeProps<"timeline">, UnstyledProp {}

export interface TimelineRootProps extends HTMLIodisProps<
  "div",
  TimelineRootBaseProps
> {}

export const TimelineRoot = withProvider<HTMLDivElement, TimelineRootProps>(
  "div",
  "root",
  { defaultProps: { role: "list" } },
)

export const TimelineRootPropsProvider =
  PropsProvider as React.Provider<TimelineRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineItemProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineItem = withContext<HTMLDivElement, TimelineItemProps>(
  "div",
  "item",
  { defaultProps: { role: "listitem" } },
)

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineSeparatorProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineSeparator = withContext<
  HTMLDivElement,
  TimelineSeparatorProps
>("div", "separator")

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineIndicatorProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineIndicator = withContext<
  HTMLDivElement,
  TimelineIndicatorProps
>("div", "indicator")

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineContentProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineContent = withContext<
  HTMLDivElement,
  TimelineContentProps
>("div", "content")

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineTitleProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineTitle = withContext<HTMLDivElement, TimelineTitleProps>(
  "div",
  "title",
)

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineDescriptionProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineDescription = withContext<
  HTMLDivElement,
  TimelineDescriptionProps
>("div", "description")

////////////////////////////////////////////////////////////////////////////////////

export interface TimelineConnectorProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const TimelineConnector = withContext<
  HTMLDivElement,
  TimelineConnectorProps
>("div", "connector")
