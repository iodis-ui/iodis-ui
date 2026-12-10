import { Table as IodisTable } from "@iodis-ui/react"

export const Table = (props: IodisTable.RootProps) => {
  return (
    <IodisTable.Root
      native
      size="sm"
      variant="line"
      {...props}
      css={{
        marginTop: "2em",
        marginBottom: "2em",
      }}
    />
  )
}
