import type { ButtonProps, InputProps } from "@iodis-ui/react"
import {
  Button,
  IconButton,
  Input,
  Clipboard as IodisClipboard,
} from "@iodis-ui/react"
import * as React from "react"
import { LuCheck, LuClipboard, LuLink } from "react-icons/lu"

const ClipboardIcon = React.forwardRef<
  HTMLDivElement,
  IodisClipboard.IndicatorProps
>(function ClipboardIcon(props, ref) {
  return (
    <IodisClipboard.Indicator copied={<LuCheck />} {...props} ref={ref}>
      <LuClipboard />
    </IodisClipboard.Indicator>
  )
})

const ClipboardCopyText = React.forwardRef<
  HTMLDivElement,
  IodisClipboard.IndicatorProps
>(function ClipboardCopyText(props, ref) {
  return (
    <IodisClipboard.Indicator copied="Copied" {...props} ref={ref}>
      Copy
    </IodisClipboard.Indicator>
  )
})

export const ClipboardLabel = React.forwardRef<
  HTMLLabelElement,
  IodisClipboard.LabelProps
>(function ClipboardLabel(props, ref) {
  return (
    <IodisClipboard.Label
      textStyle="sm"
      fontWeight="medium"
      display="inline-block"
      mb="1"
      {...props}
      ref={ref}
    />
  )
})

export const ClipboardButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function ClipboardButton(props, ref) {
    return (
      <IodisClipboard.Trigger asChild>
        <Button ref={ref} size="sm" variant="surface" {...props}>
          <ClipboardIcon />
          <ClipboardCopyText />
        </Button>
      </IodisClipboard.Trigger>
    )
  },
)

export const ClipboardLink = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function ClipboardLink(props, ref) {
    return (
      <IodisClipboard.Trigger asChild>
        <Button
          unstyled
          variant="plain"
          size="xs"
          display="inline-flex"
          alignItems="center"
          gap="2"
          ref={ref}
          {...props}
        >
          <LuLink />
          <ClipboardCopyText />
        </Button>
      </IodisClipboard.Trigger>
    )
  },
)

export const ClipboardIconButton = React.forwardRef<
  HTMLButtonElement,
  ButtonProps
>(function ClipboardIconButton(props, ref) {
  return (
    <IodisClipboard.Trigger asChild>
      <IconButton ref={ref} size="xs" variant="subtle" {...props}>
        <ClipboardIcon />
        <ClipboardCopyText srOnly />
      </IconButton>
    </IodisClipboard.Trigger>
  )
})

export const ClipboardInput = React.forwardRef<HTMLInputElement, InputProps>(
  function ClipboardInputElement(props, ref) {
    return (
      <IodisClipboard.Input asChild>
        <Input ref={ref} {...props} />
      </IodisClipboard.Input>
    )
  },
)

export const ClipboardRoot = IodisClipboard.Root
