"use client"

import { type Assign, dataAttr } from "@ark-ui/react"
import {
  RadioGroup as ArkRadioGroup,
  type UseRadioGroupContext,
  type UseRadioGroupItemContext,
  useRadioGroupItemContext,
} from "@ark-ui/react/radio-group"
import type { JSX } from "react"
import { forwardRef } from "react"
import {
  type HTMLIodisProps,
  type SlotRecipeProps,
  type UnstyledProp,
  createSlotRecipeContext,
  iodis,
} from "../../styled-system"
import { Radiomark } from "../radiomark"

////////////////////////////////////////////////////////////////////////////////////

const {
  withProvider,
  withContext,
  useStyles: useRadioCardStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "radioCard" })

export { useRadioCardStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardRootProviderBaseProps
  extends
    Assign<ArkRadioGroup.RootProviderBaseProps, SlotRecipeProps<"radioCard">>,
    UnstyledProp {}

export interface RadioCardRootProviderProps extends HTMLIodisProps<
  "div",
  RadioCardRootProviderBaseProps
> {}

export const RadioCardRootProvider = withProvider<
  HTMLDivElement,
  RadioCardRootProviderProps
>(ArkRadioGroup.RootProvider, "root", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardRootBaseProps
  extends
    Assign<ArkRadioGroup.RootBaseProps, SlotRecipeProps<"radioCard">>,
    UnstyledProp {}

export interface RadioCardRootProps extends HTMLIodisProps<
  "div",
  RadioCardRootBaseProps
> {}

export const RadioCardRoot = withProvider<HTMLDivElement, RadioCardRootProps>(
  ArkRadioGroup.Root,
  "root",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export const RadioCardPropsProvider =
  PropsProvider as React.Provider<RadioCardRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardLabelProps
  extends HTMLIodisProps<"div", ArkRadioGroup.LabelBaseProps>, UnstyledProp {}

export const RadioCardLabel = withContext<HTMLDivElement, RadioCardLabelProps>(
  ArkRadioGroup.Label,
  "label",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemProps
  extends HTMLIodisProps<"div", ArkRadioGroup.ItemBaseProps>, UnstyledProp {}

export const RadioCardItem = withContext<HTMLDivElement, RadioCardItemProps>(
  ArkRadioGroup.Item,
  "item",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemTextProps
  extends
    HTMLIodisProps<"span", ArkRadioGroup.ItemTextBaseProps>,
    UnstyledProp {}

export const RadioCardItemText = withContext<
  HTMLSpanElement,
  RadioCardItemTextProps
>(ArkRadioGroup.ItemText, "itemText", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemDescriptionProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const RadioCardItemDescription = withContext<
  HTMLSpanElement,
  RadioCardItemDescriptionProps
>("div", "itemDescription", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemControlProps extends HTMLIodisProps<
  "div",
  ArkRadioGroup.ItemControlBaseProps
> {}

export const RadioCardItemControl = forwardRef<
  HTMLDivElement,
  RadioCardItemControlProps
>(function RadioCardItemControl(props, ref) {
  const api = useRadioGroupItemContext()
  const styles = useRadioCardStyles()
  return (
    <iodis.div
      ref={ref}
      data-focus={dataAttr(api.focused)}
      data-disabled={dataAttr(api.disabled)}
      data-state={api.checked ? "checked" : "unchecked"}
      data-hover={dataAttr(api.hovered)}
      data-active={dataAttr(api.active)}
      data-invalid={dataAttr(api.invalid)}
      {...props}
      css={[styles["itemControl"], props.css]}
    />
  )
})

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemContentProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const RadioCardItemContent = withContext<
  HTMLDivElement,
  RadioCardItemContentProps
>("div", "itemContent")

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemAddonProps
  extends HTMLIodisProps<"div">, UnstyledProp {}

export const RadioCardItemAddon = withContext<
  HTMLElement,
  RadioCardItemAddonProps
>("div", "itemAddon")

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemIndicatorProps extends HTMLIodisProps<"span"> {
  checked?: React.ReactElement | undefined
}

export const RadioCardItemIndicator = forwardRef<
  HTMLSpanElement,
  RadioCardItemIndicatorProps
>(function RadioGroupItemIndicator(props, ref) {
  const { checked, ...rest } = props
  const styles = useRadioCardStyles()
  const itemContext = useRadioGroupItemContext()

  if (checked && itemContext.checked) {
    return (
      <iodis.span
        ref={ref}
        asChild
        {...rest}
        aria-hidden="true"
        css={[styles["itemIndicator"], props.css]}
      >
        {checked}
      </iodis.span>
    )
  }

  return (
    <Radiomark
      ref={ref}
      unstyled
      {...props}
      aria-hidden="true"
      checked={itemContext.checked}
      disabled={itemContext.disabled}
      css={[styles["itemIndicator"], props.css]}
    />
  )
})

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardContextProps {
  children: (context: UseRadioGroupContext) => JSX.Element
}

export const RadioCardContext: React.FC<RadioCardContextProps> =
  ArkRadioGroup.Context

////////////////////////////////////////////////////////////////////////////////////

export interface RadioCardItemContextProps {
  children: (context: UseRadioGroupItemContext) => JSX.Element
}

export const RadioCardItemContext: React.FC<RadioCardItemContextProps> =
  ArkRadioGroup.ItemContext

////////////////////////////////////////////////////////////////////////////////////

export const RadioCardItemHiddenInput = ArkRadioGroup.ItemHiddenInput

export interface RadioCardValueChangeDetails
  extends ArkRadioGroup.ValueChangeDetails {}
