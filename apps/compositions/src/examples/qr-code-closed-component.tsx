import { QrCode as IodisQrCode } from "@iodis-ui/react"
import * as React from "react"

export interface QrCodeProps extends Omit<
  IodisQrCode.RootProps,
  "fill" | "overlay"
> {
  fill?: string
  overlay?: React.ReactNode
}

export const QrCode = React.forwardRef<HTMLDivElement, QrCodeProps>(
  function QrCode(props, ref) {
    const { children, fill, overlay, ...rest } = props
    return (
      <IodisQrCode.Root ref={ref} {...rest}>
        <IodisQrCode.Frame style={{ fill }}>
          <IodisQrCode.Pattern />
        </IodisQrCode.Frame>
        {overlay}
        {children && <IodisQrCode.Overlay>{children}</IodisQrCode.Overlay>}
      </IodisQrCode.Root>
    )
  },
)
