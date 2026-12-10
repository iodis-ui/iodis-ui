"use client"

import { parseDate } from "@internationalized/date"
import { DateInput } from "@iodis-ui/react"

export const DateInputLeadingZeros = () => {
  return (
    <DateInput.Root
      shouldForceLeadingZeros
      defaultValue={[parseDate("2026-01-05")]}
      maxW="sm"
    >
      <DateInput.Label>Date of birth</DateInput.Label>
      <DateInput.Control>
        <DateInput.Segments />
      </DateInput.Control>
      <DateInput.HiddenInput />
    </DateInput.Root>
  )
}
