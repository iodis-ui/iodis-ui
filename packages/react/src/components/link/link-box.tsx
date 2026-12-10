"use client"

import { forwardRef } from "react"
import { type HTMLIodisProps, iodis } from "../../styled-system"
import { cx } from "../../utils"

export interface LinkOverlayProps extends HTMLIodisProps<"a"> {}

export const LinkOverlay = forwardRef<HTMLAnchorElement, LinkOverlayProps>(
  function LinkOverlay(props, ref) {
    const { className, ...rest } = props
    return (
      <iodis.a
        {...rest}
        ref={ref}
        className={cx("io-linkbox__overlay", className)}
        css={[
          {
            position: "static",
            "&::before": {
              content: "''",
              cursor: "inherit",
              display: "block",
              position: "absolute",
              top: 0,
              left: 0,
              zIndex: 0,
              width: "100%",
              height: "100%",
            },
          },
          props.css,
        ]}
      />
    )
  },
)

export interface LinkBoxProps extends HTMLIodisProps<"div"> {}

/**
 * `LinkBox` is used to wrap content areas within a link while ensuring semantic html
 *
 * @see Docs /docs/components/link-overlay
 */
export const LinkBox = forwardRef<HTMLDivElement, LinkBoxProps>(
  function LinkBox(props, ref) {
    const { className, ...rest } = props

    return (
      <iodis.div
        ref={ref}
        position="relative"
        {...rest}
        className={cx("io-linkbox", className)}
        css={[
          {
            /* Elevate the links and abbreviations up */
            "& a[href]:not(.io-linkbox__overlay), abbr[title]": {
              position: "relative",
              zIndex: 1,
            },
          },
          props.css,
        ]}
      />
    )
  },
)
