import { Blockquote as IodisBlockquote } from "@iodis-ui/react"
import * as React from "react"

export interface BlockquoteProps extends IodisBlockquote.RootProps {
  cite?: React.ReactNode
  citeUrl?: string
  icon?: React.ReactNode
  showDash?: boolean
}

export const Blockquote = React.forwardRef<HTMLDivElement, BlockquoteProps>(
  function Blockquote(props, ref) {
    const { children, cite, citeUrl, showDash, icon, ...rest } = props

    return (
      <IodisBlockquote.Root ref={ref} {...rest}>
        {icon}
        <IodisBlockquote.Content cite={citeUrl}>
          {children}
        </IodisBlockquote.Content>
        {cite && (
          <IodisBlockquote.Caption>
            {showDash ? <>&mdash;</> : null} <cite>{cite}</cite>
          </IodisBlockquote.Caption>
        )}
      </IodisBlockquote.Root>
    )
  },
)

export const BlockquoteIcon = IodisBlockquote.Icon
