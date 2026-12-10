import { HStack, Span, Text } from "@iodis-ui/react"

export const SpanWithStyleProps = () => {
  return (
    <HStack gap="4">
      <Text textStyle="sm">
        Status:{" "}
        <Span
          px="1.5"
          py="0.5"
          rounded="l1"
          bg="green.subtle"
          color="green.fg"
          fontWeight="medium"
        >
          Active
        </Span>
      </Text>
      <Text textStyle="sm">
        Plan: <Span textTransform="uppercase">Pro</Span>
      </Text>
    </HStack>
  )
}
