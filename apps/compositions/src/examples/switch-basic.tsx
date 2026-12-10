import { Switch } from "@iodis-ui/react"

export const SwitchBasic = () => {
  return (
    <Switch.Root>
      <Switch.HiddenInput />
      <Switch.Control />
      <Switch.Label>Activate Iodis</Switch.Label>
    </Switch.Root>
  )
}
