import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import { fromTimeValue, toTimeValue } from '../../utils/dates.js'

export function TimeField({ id, value, onChange, placeholder = 'Select time', disabled = false, invalid = false }) {
  return (
    <DatePicker
      id={id}
      selected={fromTimeValue(value)}
      onChange={(date) => onChange(toTimeValue(date))}
      showTimeSelect
      showTimeSelectOnly
      showTimeInput
      timeIntervals={1}
      timeCaption="Time"
      timeFormat="h:mm aa"
      dateFormat="h:mm aa"
      placeholderText={placeholder}
      className="ui-input"
      aria-invalid={invalid || undefined}
      calendarClassName="ui-datepicker ui-timepicker"
      popperClassName="ui-datepicker-popper"
      wrapperClassName="ui-datepicker-wrapper"
      disabled={disabled}
      showPopperArrow={false}
      portalId="datepicker-portal"
      popperPlacement="bottom-start"
      autoComplete="off"
    />
  )
}
