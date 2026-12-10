"use client"

import { isWeekend } from "@internationalized/date"
import { DatePicker } from "@iodis-ui/react"

export const DatePickerCalendarUnavailable = () => {
  return (
    <DatePicker.Root isDateUnavailable={isWeekend} inline width="fit-content">
      <DatePicker.Content unstyled>
        <DatePicker.View view="day">
          <DatePicker.Header />
          <DatePicker.DayTable />
        </DatePicker.View>
        <DatePicker.View view="month">
          <DatePicker.Header />
          <DatePicker.MonthTable />
        </DatePicker.View>
        <DatePicker.View view="year">
          <DatePicker.Header />
          <DatePicker.YearTable />
        </DatePicker.View>
      </DatePicker.Content>
    </DatePicker.Root>
  )
}
