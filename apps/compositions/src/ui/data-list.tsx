import { DataList as IodisDataList } from "@iodis-ui/react"
import { InfoTip } from "compositions/ui/toggle-tip"
import * as React from "react"

export const DataListRoot = IodisDataList.Root

interface ItemProps extends IodisDataList.ItemProps {
  label: React.ReactNode
  value: React.ReactNode
  info?: React.ReactNode
  grow?: boolean
}

export const DataListItem = React.forwardRef<HTMLDivElement, ItemProps>(
  function DataListItem(props, ref) {
    const { label, info, value, children, grow, ...rest } = props
    return (
      <IodisDataList.Item ref={ref} {...rest}>
        <IodisDataList.ItemLabel flex={grow ? "1" : undefined}>
          {label}
          {info && <InfoTip>{info}</InfoTip>}
        </IodisDataList.ItemLabel>
        <IodisDataList.ItemValue flex={grow ? "1" : undefined}>
          {value}
        </IodisDataList.ItemValue>
        {children}
      </IodisDataList.Item>
    )
  },
)
