import type { IconButtonProps, StackProps } from "@iodis-ui/react"
import {
  For,
  IconButton,
  ColorPicker as IodisColorPicker,
  Portal,
  Span,
  Stack,
  Text,
  VStack,
} from "@iodis-ui/react"
import * as React from "react"
import { LuCheck, LuPipette } from "react-icons/lu"

export const ColorPickerTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisColorPicker.TriggerProps & { fitContent?: boolean }
>(function ColorPickerTrigger(props, ref) {
  const { fitContent, ...rest } = props
  return (
    <IodisColorPicker.Trigger
      data-fit-content={fitContent || undefined}
      ref={ref}
      {...rest}
    >
      {props.children || <IodisColorPicker.ValueSwatch />}
    </IodisColorPicker.Trigger>
  )
})

export const ColorPickerInput = React.forwardRef<
  HTMLInputElement,
  Omit<IodisColorPicker.ChannelInputProps, "channel">
>(function ColorHexInput(props, ref) {
  return <IodisColorPicker.ChannelInput channel="hex" ref={ref} {...props} />
})

interface ColorPickerContentProps extends IodisColorPicker.ContentProps {
  portalled?: boolean
  portalRef?: React.RefObject<HTMLElement | null>
}

export const ColorPickerContent = React.forwardRef<
  HTMLDivElement,
  ColorPickerContentProps
>(function ColorPickerContent(props, ref) {
  const { portalled = true, portalRef, ...rest } = props
  return (
    <Portal disabled={!portalled} container={portalRef}>
      <IodisColorPicker.Positioner>
        <IodisColorPicker.Content ref={ref} {...rest} />
      </IodisColorPicker.Positioner>
    </Portal>
  )
})

export const ColorPickerInlineContent = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.ContentProps
>(function ColorPickerInlineContent(props, ref) {
  return (
    <IodisColorPicker.Content
      animation="none"
      shadow="none"
      padding="0"
      ref={ref}
      {...props}
    />
  )
})

export const ColorPickerSliders = React.forwardRef<HTMLDivElement, StackProps>(
  function ColorPickerSliders(props, ref) {
    return (
      <Stack gap="1" flex="1" px="1" ref={ref} {...props}>
        <ColorPickerChannelSlider channel="hue" />
        <ColorPickerChannelSlider channel="alpha" />
      </Stack>
    )
  },
)

export const ColorPickerArea = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.AreaProps
>(function ColorPickerArea(props, ref) {
  return (
    <IodisColorPicker.Area ref={ref} {...props}>
      <IodisColorPicker.AreaBackground />
      <IodisColorPicker.AreaThumb />
    </IodisColorPicker.Area>
  )
})

export const ColorPickerEyeDropper = React.forwardRef<
  HTMLButtonElement,
  IconButtonProps
>(function ColorPickerEyeDropper(props, ref) {
  return (
    <IodisColorPicker.EyeDropperTrigger asChild>
      <IconButton size="xs" variant="outline" ref={ref} {...props}>
        <LuPipette />
      </IconButton>
    </IodisColorPicker.EyeDropperTrigger>
  )
})

export const ColorPickerChannelSlider = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.ChannelSliderProps
>(function ColorPickerSlider(props, ref) {
  return (
    <IodisColorPicker.ChannelSlider ref={ref} {...props}>
      <IodisColorPicker.TransparencyGrid size="0.6rem" />
      <IodisColorPicker.ChannelSliderTrack />
      <IodisColorPicker.ChannelSliderThumb />
    </IodisColorPicker.ChannelSlider>
  )
})

export const ColorPickerSwatchTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisColorPicker.SwatchTriggerProps & {
    swatchSize?: IodisColorPicker.SwatchTriggerProps["boxSize"]
  }
>(function ColorPickerSwatchTrigger(props, ref) {
  const { swatchSize, children, ...rest } = props
  return (
    <IodisColorPicker.SwatchTrigger
      ref={ref}
      style={{ ["--color" as string]: props.value }}
      {...rest}
    >
      {children || (
        <IodisColorPicker.Swatch boxSize={swatchSize} value={props.value}>
          <IodisColorPicker.SwatchIndicator>
            <LuCheck />
          </IodisColorPicker.SwatchIndicator>
        </IodisColorPicker.Swatch>
      )}
    </IodisColorPicker.SwatchTrigger>
  )
})

export const ColorPickerRoot = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.RootProps
>(function ColorPickerRoot(props, ref) {
  return (
    <IodisColorPicker.Root ref={ref} {...props}>
      {props.children}
      <IodisColorPicker.HiddenInput tabIndex={-1} />
    </IodisColorPicker.Root>
  )
})

const formatMap = {
  rgba: ["red", "green", "blue", "alpha"],
  hsla: ["hue", "saturation", "lightness", "alpha"],
  hsba: ["hue", "saturation", "brightness", "alpha"],
  hexa: ["hex", "alpha"],
} as const

export const ColorPickerChannelInputs = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.ViewProps
>(function ColorPickerChannelInputs(props, ref) {
  const channels = formatMap[props.format]
  return (
    <IodisColorPicker.View flexDirection="row" ref={ref} {...props}>
      {channels.map((channel) => (
        <VStack gap="1" key={channel} flex="1">
          <ColorPickerChannelInput
            channel={channel}
            px="0"
            height="7"
            textStyle="xs"
            textAlign="center"
          />
          <Text textStyle="xs" color="fg.muted" fontWeight="medium">
            {channel.charAt(0).toUpperCase()}
          </Text>
        </VStack>
      ))}
    </IodisColorPicker.View>
  )
})

export const ColorPickerChannelSliders = React.forwardRef<
  HTMLDivElement,
  IodisColorPicker.ViewProps
>(function ColorPickerChannelSliders(props, ref) {
  const channels = formatMap[props.format]
  return (
    <IodisColorPicker.View {...props} ref={ref}>
      <For each={channels}>
        {(channel) => (
          <Stack gap="1" key={channel}>
            <Span
              textStyle="xs"
              minW="5ch"
              textTransform="capitalize"
              fontWeight="medium"
            >
              {channel}
            </Span>
            <ColorPickerChannelSlider channel={channel} />
          </Stack>
        )}
      </For>
    </IodisColorPicker.View>
  )
})

export const ColorPickerLabel = IodisColorPicker.Label
export const ColorPickerControl = IodisColorPicker.Control
export const ColorPickerValueText = IodisColorPicker.ValueText
export const ColorPickerValueSwatch = IodisColorPicker.ValueSwatch
export const ColorPickerChannelInput = IodisColorPicker.ChannelInput
export const ColorPickerSwatchGroup = IodisColorPicker.SwatchGroup
