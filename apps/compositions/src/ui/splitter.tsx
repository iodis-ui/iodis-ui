import { Splitter as IodisSplitter } from "@iodis-ui/react"
import * as React from "react"

export interface SplitterProps extends IodisSplitter.RootProps {
  orientation?: "horizontal" | "vertical"
}

export const Splitter = React.forwardRef<HTMLDivElement, SplitterProps>(
  function Splitter(props, ref) {
    const { orientation = "horizontal", children, ...rest } = props
    return (
      <IodisSplitter.Root ref={ref} orientation={orientation} {...rest}>
        {children}
      </IodisSplitter.Root>
    )
  },
)

export const SplitterPanel = React.forwardRef<
  HTMLDivElement,
  IodisSplitter.PanelProps
>(function SplitterPanel(props, ref) {
  return <IodisSplitter.Panel {...props} ref={ref} />
})

export const SplitterResizeTrigger = React.forwardRef<
  HTMLButtonElement,
  IodisSplitter.ResizeTriggerProps
>(function SplitterResizeTrigger(props, ref) {
  return <IodisSplitter.ResizeTrigger {...props} ref={ref} />
})

export const SplitterRoot = IodisSplitter.Root
export const SplitterRootProvider = IodisSplitter.RootProvider
export const SplitterPropsProvider = IodisSplitter.PropsProvider
export const SplitterContext = IodisSplitter.Context
