import { Group, PinInput as IodisPinInput } from "@iodis-ui/react"
import * as React from "react"

export interface PinInputProps extends IodisPinInput.RootProps {
  rootRef?: React.RefObject<HTMLDivElement | null>
  count?: number
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>
  attached?: boolean
}

export const PinInput = React.forwardRef<HTMLInputElement, PinInputProps>(
  function PinInput(props, ref) {
    const { count = 4, inputProps, rootRef, attached, ...rest } = props
    return (
      <IodisPinInput.Root ref={rootRef} {...rest}>
        <IodisPinInput.HiddenInput ref={ref} {...inputProps} />
        <IodisPinInput.Control>
          <Group attached={attached}>
            {Array.from({ length: count }).map((_, index) => (
              <IodisPinInput.Input key={index} index={index} />
            ))}
          </Group>
        </IodisPinInput.Control>
      </IodisPinInput.Root>
    )
  },
)
