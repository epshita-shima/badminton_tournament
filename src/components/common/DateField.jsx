import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fromDateOnlyValue, toDateOnlyValue } from '../../utils/dates.js'

export function DateField({
  id,
  value,
  onChange,
  placeholder = 'Select date',
  disabled = false,
  invalid = false,
  min,
  max,
  clearable = false,
}) {
  return (
    <DatePicker
      id={id}
      selected={fromDateOnlyValue(value)}
      onChange={(date) => onChange(toDateOnlyValue(date))}
      minDate={fromDateOnlyValue(min) || undefined}
      maxDate={fromDateOnlyValue(max) || undefined}
      dateFormat="dd MMM yyyy"
      placeholderText={placeholder}
      className="ui-input"
      aria-invalid={invalid || undefined}
      calendarClassName="ui-datepicker"
      popperClassName="ui-datepicker-popper"
      wrapperClassName="ui-datepicker-wrapper"
      disabled={disabled}
      isClearable={clearable}
      showPopperArrow={false}
      portalId="datepicker-portal"
      popperPlacement="bottom-start"
      autoComplete="off"
    />
  )
}
