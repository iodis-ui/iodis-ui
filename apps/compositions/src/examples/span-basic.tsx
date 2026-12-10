import { Span, Text } from "@iodis-ui/react"

export const SpanBasic = () => {
  return (
    <Text>
      Your order ships in{" "}
      <Span fontWeight="medium" color="fg.success">
        2 business days
      </Span>{" "}
      from our warehouse.
    </Text>
  )
}
