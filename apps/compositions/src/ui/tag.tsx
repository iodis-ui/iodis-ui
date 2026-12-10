import { Tag as IodisTag } from "@iodis-ui/react"
import * as React from "react"

export interface TagProps extends IodisTag.RootProps {
  startElement?: React.ReactNode
  endElement?: React.ReactNode
  onClose?: VoidFunction
  closable?: boolean
}

export const Tag = React.forwardRef<HTMLSpanElement, TagProps>(
  function Tag(props, ref) {
    const {
      startElement,
      endElement,
      onClose,
      closable = !!onClose,
      children,
      ...rest
    } = props

    return (
      <IodisTag.Root ref={ref} {...rest}>
        {startElement && (
          <IodisTag.StartElement>{startElement}</IodisTag.StartElement>
        )}
        <IodisTag.Label>{children}</IodisTag.Label>
        {endElement && <IodisTag.EndElement>{endElement}</IodisTag.EndElement>}
        {closable && (
          <IodisTag.EndElement>
            <IodisTag.CloseTrigger onClick={onClose} />
          </IodisTag.EndElement>
        )}
      </IodisTag.Root>
    )
  },
)
