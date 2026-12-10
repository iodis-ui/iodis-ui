import { Switch } from "@iodis-ui/react"

export const SwitchWithInvalid = () => {
  return (
    <Switch.Root invalid>
      <Switch.HiddenInput />
      <Switch.Control />
      <Switch.Label>Activate Iodis</Switch.Label>
    </Switch.Root>
  )
}
