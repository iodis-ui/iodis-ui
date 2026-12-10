import {
  Breadcrumb as IodisBreadcrumb,
  Show,
  type SystemStyleObject,
} from "@iodis-ui/react"
import * as React from "react"

export interface BreadcrumbProps extends IodisBreadcrumb.RootProps {
  separator?: React.ReactNode
  separatorGap?: SystemStyleObject["gap"]
  items: Array<{ title: React.ReactNode; url?: string }>
}

export const Breadcrumb = React.forwardRef<HTMLDivElement, BreadcrumbProps>(
  function BreadcrumbRoot(props, ref) {
    const { separator, separatorGap, items, ...rest } = props

    return (
      <IodisBreadcrumb.Root ref={ref} {...rest}>
        <IodisBreadcrumb.List gap={separatorGap}>
          {items.map((item, index) => {
            const last = index === items.length - 1
            return (
              <React.Fragment key={index}>
                <IodisBreadcrumb.Item>
                  <IodisBreadcrumb.Link href={item.url}>
                    {item.title}
                  </IodisBreadcrumb.Link>
                </IodisBreadcrumb.Item>
                <Show
                  when={last}
                  fallback={
                    <IodisBreadcrumb.Separator>
                      {separator}
                    </IodisBreadcrumb.Separator>
                  }
                >
                  <IodisBreadcrumb.Item>
                    <IodisBreadcrumb.CurrentLink>
                      {item.title}
                    </IodisBreadcrumb.CurrentLink>
                  </IodisBreadcrumb.Item>
                </Show>
              </React.Fragment>
            )
          })}
        </IodisBreadcrumb.List>
      </IodisBreadcrumb.Root>
    )
  },
)
