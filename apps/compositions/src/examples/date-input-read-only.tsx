"use client"

import { parseDate } from "@internationalized/date"
import { DateInput } from "@iodis-ui/react"

export const DateInputReadOnly = () => {
  return (
    <DateInput.Root readOnly defaultValue={[parseDate("2026-01-26")]} maxW="sm">
      <DateInput.Label>Date of birth</DateInput.Label>
      <DateInput.Control>
        <DateInput.Segments />
      </DateInput.Control>
      <DateInput.HiddenInput />
    </DateInput.Root>
  )
}
