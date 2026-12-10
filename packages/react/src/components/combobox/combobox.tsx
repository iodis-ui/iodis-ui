"use client"

import type { Assign, CollectionItem } from "@ark-ui/react"
import { Combobox as ArkCombobox } from "@ark-ui/react/combobox"
import { type JSX } from "react"
import {
  type HTMLIodisProps,
  type SlotRecipeProps,
  type UnstyledProp,
  createSlotRecipeContext,
} from "../../styled-system"
import { CheckIcon, ChevronDownIcon, CloseIcon } from "../icons"

const {
  withProvider,
  withContext,
  useStyles: useComboboxStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "combobox" })

export { useComboboxStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxRootProviderBaseProps<T extends CollectionItem = any>
  extends
    Assign<ArkCombobox.RootProviderBaseProps<T>, SlotRecipeProps<"combobox">>,
    UnstyledProp {}

export interface ComboboxRootProviderProps<
  T extends CollectionItem = any,
> extends HTMLIodisProps<"div", ComboboxRootProviderBaseProps<T>> {}

interface ComboboxRootProviderComponent {
  <T extends CollectionItem>(props: ComboboxRootProviderProps<T>): JSX.Element
}

export const ComboboxRootProvider = withProvider<
  HTMLDivElement,
  ComboboxRootProviderProps
>(ArkCombobox.RootProvider, "root", {
  forwardAsChild: true,
}) as ComboboxRootProviderComponent

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxRootBaseProps<T extends CollectionItem = any>
  extends
    Assign<ArkCombobox.RootBaseProps<T>, SlotRecipeProps<"combobox">>,
    UnstyledProp {}

export interface ComboboxRootProps<
  T extends CollectionItem = any,
> extends HTMLIodisProps<"div", ComboboxRootBaseProps<T>> {}

export interface ComboboxRootComponent {
  <T extends CollectionItem>(
    props: ComboboxRootProps<T> & React.RefAttributes<HTMLDivElement>,
  ): JSX.Element
}

export const ComboboxRoot = withProvider<HTMLDivElement, ComboboxRootProps>(
  ArkCombobox.Root,
  "root",
  { forwardAsChild: true },
) as ComboboxRootComponent

////////////////////////////////////////////////////////////////////////////////////

export const ComboboxPropsProvider =
  PropsProvider as React.Provider<ComboboxRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxTriggerProps
  extends
    HTMLIodisProps<"button", ArkCombobox.TriggerBaseProps>,
    UnstyledProp {}

export const ComboboxTrigger = withContext<
  HTMLButtonElement,
  ComboboxTriggerProps
>(ArkCombobox.Trigger, "trigger", {
  forwardAsChild: true,
  forwardProps: ["focusable"],
  defaultProps: {
    children: <ChevronDownIcon />,
  },
})

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxPositionerProps
  extends
    HTMLIodisProps<"div", ArkCombobox.PositionerBaseProps>,
    UnstyledProp {}

export const ComboboxPositioner = withContext<
  HTMLDivElement,
  ComboboxPositionerProps
>(ArkCombobox.Positioner, "positioner", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxContentProps
  extends HTMLIodisProps<"div", ArkCombobox.ContentBaseProps>, UnstyledProp {}

export const ComboboxContent = withContext<
  HTMLDivElement,
  ComboboxContentProps
>(ArkCombobox.Content, "content", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxListProps
  extends HTMLIodisProps<"div", ArkCombobox.ListBaseProps>, UnstyledProp {}

export const ComboboxList = withContext<HTMLDivElement, ComboboxListProps>(
  ArkCombobox.List,
  "list",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxInputProps
  extends HTMLIodisProps<"input", ArkCombobox.InputBaseProps>, UnstyledProp {}

export const ComboboxInput = withContext<HTMLInputElement, ComboboxInputProps>(
  ArkCombobox.Input,
  "input",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxClearTriggerProps
  extends
    HTMLIodisProps<"button", ArkCombobox.ClearTriggerBaseProps>,
    UnstyledProp {}

export const ComboboxClearTrigger = withContext<
  HTMLButtonElement,
  ComboboxClearTriggerProps
>(ArkCombobox.ClearTrigger, "clearTrigger", {
  forwardAsChild: true,
  defaultProps: {
    children: <CloseIcon />,
  },
})

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxIndicatorGroupProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const ComboboxIndicatorGroup = withContext<
  HTMLDivElement,
  ComboboxIndicatorGroupProps
>("div", "indicatorGroup")

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxItemGroupProps
  extends HTMLIodisProps<"div", ArkCombobox.ItemGroupBaseProps>, UnstyledProp {}

export const ComboboxItemGroup = withContext<
  HTMLDivElement,
  ComboboxItemGroupProps
>(ArkCombobox.ItemGroup, "itemGroup", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxItemGroupLabelProps
  extends
    HTMLIodisProps<"div", ArkCombobox.ItemGroupLabelBaseProps>,
    UnstyledProp {}

export const ComboboxItemGroupLabel = withContext<
  HTMLDivElement,
  ComboboxItemGroupLabelProps
>(ArkCombobox.ItemGroupLabel, "itemGroupLabel", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxItemProps
  extends HTMLIodisProps<"div", ArkCombobox.ItemBaseProps>, UnstyledProp {}

export const ComboboxItem = withContext<HTMLDivElement, ComboboxItemProps>(
  ArkCombobox.Item,
  "item",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxItemTextProps
  extends HTMLIodisProps<"div", ArkCombobox.ItemTextBaseProps>, UnstyledProp {}

export const ComboboxItemText = withContext<
  HTMLDivElement,
  ComboboxItemTextProps
>(ArkCombobox.ItemText, "itemText", { forwardAsChild: true })
////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxItemIndicatorProps
  extends
    HTMLIodisProps<"div", ArkCombobox.ItemIndicatorBaseProps>,
    UnstyledProp {}

export const ComboboxItemIndicator = withContext<
  HTMLDivElement,
  ComboboxItemIndicatorProps
>(ArkCombobox.ItemIndicator, "itemIndicator", {
  forwardAsChild: true,
  defaultProps: {
    children: <CheckIcon />,
  },
})
////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxControlProps
  extends HTMLIodisProps<"div", ArkCombobox.ControlBaseProps>, UnstyledProp {}

export const ComboboxControl = withContext<
  HTMLDivElement,
  ComboboxControlProps
>(ArkCombobox.Control, "control", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxLabelProps
  extends HTMLIodisProps<"label", ArkCombobox.LabelBaseProps>, UnstyledProp {}

export const ComboboxLabel = withContext<HTMLLabelElement, ComboboxLabelProps>(
  ArkCombobox.Label,
  "label",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxEmptyProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const ComboboxEmpty = withContext<HTMLDivElement, ComboboxEmptyProps>(
  ArkCombobox.Empty,
  "empty",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export const ComboboxContext = ArkCombobox.Context

////////////////////////////////////////////////////////////////////////////////////

export const ComboboxItemContext = ArkCombobox.ItemContext

////////////////////////////////////////////////////////////////////////////////////

export interface ComboboxHighlightChangeDetails<
  T extends CollectionItem = any,
> extends ArkCombobox.HighlightChangeDetails<T> {}

export interface ComboboxValueChangeDetails<
  T extends CollectionItem = any,
> extends ArkCombobox.ValueChangeDetails<T> {}

export interface ComboboxOpenChangeDetails
  extends ArkCombobox.OpenChangeDetails {}

export interface ComboboxInputValueChangeDetails
  extends ArkCombobox.InputValueChangeDetails {}
