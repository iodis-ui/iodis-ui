import {
  type BlockquoteRootProps,
  Blockquote as IodisBlockquote,
} from "@iodis-ui/react"

export const Blockquote = (props: BlockquoteRootProps) => {
  return (
    <IodisBlockquote.Root
      {...props}
      css={{
        marginTop: "1.285em",
        marginBottom: "1.285em",
      }}
    />
  )
}
