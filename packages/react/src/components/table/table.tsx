"use client"

import { forwardRef, useMemo } from "react"
import {
  type HTMLIodisProps,
  type SlotRecipeProps,
  type SystemStyleObject,
  type UnstyledProp,
  createSlotRecipeContext,
  iodis,
} from "../../styled-system"
import { cx } from "../../utils"

////////////////////////////////////////////////////////////////////////////////////

const {
  StylesProvider,
  ClassNamesProvider,
  useRecipeResult,
  withContext,
  useStyles: useTableStyles,
  PropsProvider,
} = createSlotRecipeContext({ key: "table" })

export { useTableStyles }

////////////////////////////////////////////////////////////////////////////////////

export interface TableRootBaseProps
  extends SlotRecipeProps<"table">, UnstyledProp {}

export interface TableRootProps extends HTMLIodisProps<
  "table",
  TableRootBaseProps
> {
  /**
   * If `true`, the table will style its descendants with nested selectors
   */
  native?: boolean | undefined
}

export const TableRoot = forwardRef<HTMLTableElement, TableRootProps>(
  function TableRoot({ native, ...props }, ref) {
    const { styles, props: rootProps, classNames } = useRecipeResult(props)

    const rootCss = useMemo((): SystemStyleObject => {
      if (!native) return styles.root
      return {
        ...styles.root,
        "& thead": styles.header,
        "& tbody": styles.body,
        "& tfoot": styles.footer,
        "& thead th": styles.columnHeader,
        "& tr": styles.row,
        "& td": styles.cell,
        "& caption": styles.caption,
      }
    }, [styles, native])

    return (
      <ClassNamesProvider value={classNames}>
        <StylesProvider value={styles}>
          <iodis.table
            ref={ref}
            {...rootProps}
            css={[rootCss, props.css]}
            className={cx(classNames?.["root"], props.className)}
          />
        </StylesProvider>
      </ClassNamesProvider>
    )
  },
)

export const TableRootPropsProvider =
  PropsProvider as React.Provider<TableRootBaseProps>

////////////////////////////////////////////////////////////////////////////////////

export interface TableRowProps extends HTMLIodisProps<"tr">, UnstyledProp {}

export const TableRow = withContext<HTMLTableRowElement, TableRowProps>(
  "tr",
  "row",
)

////////////////////////////////////////////////////////////////////////////////////

export interface TableScrollAreaProps extends HTMLIodisProps<"div"> {}

export const TableScrollArea = iodis("div", {
  base: {
    display: "block",
    whiteSpace: "nowrap",
    WebkitOverflowScrolling: "touch",
    overflow: "auto",
    maxWidth: "100%",
  },
})

////////////////////////////////////////////////////////////////////////////////////

export interface TableHeaderProps
  extends HTMLIodisProps<"thead">, UnstyledProp {}

export const TableHeader = withContext<
  HTMLTableSectionElement,
  TableHeaderProps
>("thead", "header")

////////////////////////////////////////////////////////////////////////////////////

export interface TableFooterProps
  extends HTMLIodisProps<"tfoot">, UnstyledProp {}

export const TableFooter = withContext<
  HTMLTableSectionElement,
  TableFooterProps
>("tfoot", "footer")

////////////////////////////////////////////////////////////////////////////////////

export interface TableColumnHeaderProps
  extends HTMLIodisProps<"th">, UnstyledProp {}

export const TableColumnHeader = withContext<
  HTMLTableCellElement,
  TableColumnHeaderProps
>("th", "columnHeader")

////////////////////////////////////////////////////////////////////////////////////

export interface TableCellProps extends HTMLIodisProps<"td">, UnstyledProp {}

export const TableCell = withContext<HTMLTableCellElement, TableCellProps>(
  "td",
  "cell",
)

////////////////////////////////////////////////////////////////////////////////////

export interface TableCaptionProps
  extends HTMLIodisProps<"caption">, UnstyledProp {}

export const TableCaption = withContext<
  HTMLTableCaptionElement,
  TableCaptionProps
>("caption", "caption", {
  defaultProps: {
    captionSide: "bottom",
  },
})

////////////////////////////////////////////////////////////////////////////////////

export interface TableBodyProps extends HTMLIodisProps<"tbody">, UnstyledProp {}

export const TableBody = withContext<HTMLTableSectionElement, TableBodyProps>(
  "tbody",
  "body",
)

////////////////////////////////////////////////////////////////////////////////////

export interface TableColumnGroupProps
  extends HTMLIodisProps<"colgroup">, UnstyledProp {}

export const TableColumnGroup = withContext<
  HTMLTableColElement,
  TableColumnGroupProps
>("colgroup")

////////////////////////////////////////////////////////////////////////////////////

export interface TableColumnProps extends HTMLIodisProps<"col">, UnstyledProp {}

export const TableColumn = withContext<HTMLTableColElement, TableColumnProps>(
  "col",
)
