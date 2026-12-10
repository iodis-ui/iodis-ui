import type {
  CircleProps,
  SkeletonProps as IodisSkeletonProps,
} from "@iodis-ui/react"
import { Circle, Skeleton as IodisSkeleton, Stack } from "@iodis-ui/react"
import * as React from "react"

export interface SkeletonCircleProps extends IodisSkeletonProps {
  size?: CircleProps["size"]
}

export const SkeletonCircle = React.forwardRef<
  HTMLDivElement,
  SkeletonCircleProps
>(function SkeletonCircle(props, ref) {
  const { size, ...rest } = props
  return (
    <Circle size={size} asChild ref={ref}>
      <IodisSkeleton {...rest} />
    </Circle>
  )
})

export interface SkeletonTextProps extends IodisSkeletonProps {
  noOfLines?: number
}

export const SkeletonText = React.forwardRef<HTMLDivElement, SkeletonTextProps>(
  function SkeletonText(props, ref) {
    const { noOfLines = 3, gap, ...rest } = props
    return (
      <Stack gap={gap} width="full" ref={ref}>
        {Array.from({ length: noOfLines }).map((_, index) => (
          <IodisSkeleton
            height="4"
            key={index}
            {...props}
            _last={{ maxW: "80%" }}
            {...rest}
          />
        ))}
      </Stack>
    )
  },
)

export const Skeleton = IodisSkeleton
