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
  useStyles: useStatusStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "status" })

export { useStatusStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface StatusRootBaseProps
  extends SlotRecipeProps<"status">, UnstyledProp {}

export interface StatusRootProps extends HTMLIodisProps<
  "div",
  StatusRootBaseProps
> {}

export const StatusRoot = withProvider<HTMLDivElement, StatusRootProps>(
  "div",
  "root",
)

////////////////////////////////////////////////////////////////////////////////////

export const StatusPropsProvider =
  PropsProvider as React.Provider<StatusRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface StatusIndicatorProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const StatusIndicator = withContext<
  HTMLDivElement,
  StatusIndicatorProps
>("div", "indicator")
