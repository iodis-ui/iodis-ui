import type { ColorPalette } from "@iodis-ui/react"
import { Status as IodisStatus } from "@iodis-ui/react"
import * as React from "react"

type StatusValue = "success" | "error" | "warning" | "info"

export interface StatusProps extends IodisStatus.RootProps {
  value?: StatusValue
}

const statusMap: Record<StatusValue, ColorPalette> = {
  success: "green",
  error: "red",
  warning: "orange",
  info: "blue",
}

export const Status = React.forwardRef<HTMLDivElement, StatusProps>(
  function Status(props, ref) {
    const { children, value = "info", ...rest } = props
    const colorPalette = rest.colorPalette ?? statusMap[value]
    return (
      <IodisStatus.Root ref={ref} {...rest} colorPalette={colorPalette}>
        <IodisStatus.Indicator />
        {children}
      </IodisStatus.Root>
    )
  },
)
