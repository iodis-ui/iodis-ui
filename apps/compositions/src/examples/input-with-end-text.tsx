import { Input, InputGroup } from "@iodis-ui/react"

export const InputWithEndText = () => {
  return (
    <InputGroup endElement=".com">
      <Input placeholder="yoursite" />
    </InputGroup>
  )
}
