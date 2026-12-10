"use client"

import { forwardRef } from "react"
import {
  type HTMLIodisProps,
  type SystemStyleObject,
  iodis,
} from "../../styled-system"
import { cx } from "../../utils"

interface ImageOptions {
  /**
   * How the image to fit within its bounds.
   * It maps to css `object-fit` property.
   * @type SystemStyleObject["objectFit"]
   */
  fit?: SystemStyleObject["objectFit"] | undefined
  /**
   * How to align the image within its bounds.
   * It maps to css `object-position` property.
   * @type SystemStyleObject["objectPosition"]
   */
  align?: SystemStyleObject["objectPosition"] | undefined
}

export interface ImageProps extends HTMLIodisProps<"img", ImageOptions> {}

/**
 * React component that renders an image
 *
 * @see Docs /docs/components/image
 */
export const Image = forwardRef<HTMLImageElement, ImageProps>(
  function Image(props, ref) {
    const { align, fit = "cover", ...rest } = props
    return (
      <iodis.img
        ref={ref}
        objectFit={fit}
        objectPosition={align}
        {...rest}
        className={cx("io-image", props.className)}
      />
    )
  },
)

Image.displayName = "Image"
