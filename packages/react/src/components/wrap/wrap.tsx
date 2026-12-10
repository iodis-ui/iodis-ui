"use client"

import type { Assign } from "@ark-ui/react"
import { forwardRef } from "react"
import type { HTMLIodisProps, SystemStyleObject } from "../../styled-system"
import { defineStyle, iodis } from "../../styled-system"
import { cx } from "../../utils"

export interface WrapProps extends Assign<
  HTMLIodisProps<"div">,
  {
    justify?: SystemStyleObject["justifyContent"] | undefined
    align?: SystemStyleObject["alignItems"] | undefined
    direction?: SystemStyleObject["flexDirection"] | undefined
  }
> {}

export const Wrap = forwardRef<HTMLDivElement, WrapProps>(
  function Wrap(props, ref) {
    const { gap = "0.5rem", justify, direction, align, ...rest } = props

    return (
      <iodis.div
        ref={ref}
        display="flex"
        flexWrap="wrap"
        justifyContent={justify}
        alignItems={align}
        flexDirection={direction}
        gap={gap}
        {...rest}
        className={cx("io-wrap", props.className)}
      />
    )
  },
)

Wrap.displayName = "Wrap"

/////////////////////////////////////////////////////////////////////////////////

export interface WrapItemProps extends HTMLIodisProps<"div"> {}

const itemStyle = defineStyle({
  display: "flex",
  alignItems: "flex-start",
})

export const WrapItem = forwardRef<HTMLDivElement, WrapItemProps>(
  function WrapItem(props, ref) {
    const { css, ...rest } = props
    return (
      <iodis.div
        ref={ref}
        css={[itemStyle, css]}
        {...rest}
        className={cx("io-wrap__listitem", props.className)}
      />
    )
  },
)
