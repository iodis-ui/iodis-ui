"use client"

import { type Assign, dataAttr } from "@ark-ui/react"
import { Switch as ArkSwitch, useSwitchContext } from "@ark-ui/react/switch"
import { forwardRef } from "react"
import {
  type HTMLIodisProps,
  type SlotRecipeProps,
  type UnstyledProp,
  createSlotRecipeContext,
  iodis,
} from "../../styled-system"

////////////////////////////////////////////////////////////////////////////////////

const {
  withProvider,
  withContext,
  useStyles: useSwitchStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "switch" })

export { useSwitchStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchRootProviderBaseProps
  extends
    Assign<ArkSwitch.RootProviderBaseProps, SlotRecipeProps<"switch">>,
    UnstyledProp {}

export interface SwitchRootProviderProps extends HTMLIodisProps<
  "label",
  SwitchRootProviderBaseProps
> {}

export const SwitchRootProvider = withProvider<
  HTMLLabelElement,
  SwitchRootProviderProps
>(ArkSwitch.RootProvider, "root", { forwardAsChild: true })

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchRootBaseProps
  extends
    Assign<ArkSwitch.RootBaseProps, SlotRecipeProps<"switch">>,
    UnstyledProp {}

export interface SwitchRootProps extends HTMLIodisProps<
  "label",
  SwitchRootBaseProps
> {}

export const SwitchRoot = withProvider<HTMLLabelElement, SwitchRootProps>(
  ArkSwitch.Root,
  "root",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export const SwitchPropsProvider =
  PropsProvider as React.Provider<SwitchRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchLabelProps
  extends HTMLIodisProps<"span", ArkSwitch.LabelBaseProps>, UnstyledProp {}

export const SwitchLabel = withContext<HTMLSpanElement, SwitchLabelProps>(
  ArkSwitch.Label,
  "label",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchThumbProps
  extends HTMLIodisProps<"span", ArkSwitch.ThumbBaseProps>, UnstyledProp {}

export const SwitchThumb = withContext<HTMLSpanElement, SwitchThumbProps>(
  ArkSwitch.Thumb,
  "thumb",
  { forwardAsChild: true },
)

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchControlProps
  extends HTMLIodisProps<"span", ArkSwitch.ControlBaseProps>, UnstyledProp {}

export const SwitchControl = withContext<HTMLSpanElement, SwitchControlProps>(
  ArkSwitch.Control,
  "control",
  {
    forwardAsChild: true,
    defaultProps: { children: <SwitchThumb /> },
  },
)

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchIndicatorProps
  extends HTMLIodisProps<"span">, UnstyledProp {
  fallback?: React.ReactNode | undefined
}

export const SwitchIndicator = forwardRef<
  HTMLSpanElement,
  SwitchIndicatorProps
>(function SwitchIndicator(props, ref) {
  const api = useSwitchContext()
  const styles = useSwitchStyles()
  const { fallback, children, unstyled, ...rest } = props
  return (
    <iodis.span
      ref={ref}
      data-checked={dataAttr(api.checked)}
      {...rest}
      css={[!unstyled ? styles.indicator : undefined, props.css]}
    >
      {api.checked ? children : fallback}
    </iodis.span>
  )
})

////////////////////////////////////////////////////////////////////////////////////

export interface SwitchThumbIndicatorProps extends HTMLIodisProps<"span"> {
  fallback?: React.ReactNode | undefined
}

export const SwitchThumbIndicator = forwardRef<
  HTMLSpanElement,
  SwitchThumbIndicatorProps
>(function SwitchThumbIndicator(props, ref) {
  const api = useSwitchContext()
  const { fallback, children, ...rest } = props
  return (
    <iodis.span ref={ref} data-checked={dataAttr(api.checked)} {...rest}>
      {api.checked ? children : fallback}
    </iodis.span>
  )
})

////////////////////////////////////////////////////////////////////////////////////

export const SwitchContext = ArkSwitch.Context
export const SwitchHiddenInput = ArkSwitch.HiddenInput

export interface SwitchCheckedChangeDetails
  extends ArkSwitch.CheckedChangeDetails {}
