import Select from 'react-select'

const selectStyles = {
  control: (base, state) => ({
    ...base,
    minHeight: 44,
    backgroundColor: state.isDisabled ? 'var(--disabled-bg)' : 'var(--input-bg)',
    borderColor: state.selectProps['aria-invalid']
      ? 'var(--error)'
      : state.isFocused
        ? 'var(--accent)'
        : 'var(--input-border)',
    boxShadow: state.selectProps['aria-invalid']
      ? '0 0 0 3px var(--error-bg)'
      : state.isFocused
        ? '0 0 0 3px var(--accent-muted)'
        : 'none',
    borderRadius: 11,
    color: 'var(--input-text)',
  }),
  menu: (base) => ({
    ...base,
    backgroundColor: 'var(--card-bg)',
    border: '1px solid var(--border)',
    borderRadius: 11,
    overflow: 'hidden',
    zIndex: 80,
  }),
  menuPortal: (base) => ({
    ...base,
    zIndex: 90,
  }),
  option: (base, state) => ({
    ...base,
    backgroundColor: state.isSelected
      ? 'var(--active-bg)'
      : state.isFocused
        ? 'var(--hover-bg)'
        : 'transparent',
    color: 'var(--text-primary)',
  }),
  singleValue: (base) => ({
    ...base,
    color: 'var(--text-primary)',
  }),
  input: (base) => ({
    ...base,
    color: 'var(--text-primary)',
  }),
  placeholder: (base) => ({
    ...base,
    color: 'var(--input-placeholder)',
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: 'var(--bg-elevated)',
  }),
}

export function SearchSelect({
  inputId,
  options,
  value,
  onChange,
  onInputChange,
  placeholder = 'Search...',
  isClearable = true,
  isLoading = false,
  isDisabled = false,
  invalid = false,
  noOptionsMessage = 'No matches found.',
  formatOptionLabel,
  isOptionDisabled,
  filterOption,
}) {
  return (
    <Select
      inputId={inputId}
      classNamePrefix="ui-select2"
      options={options}
      value={value}
      onChange={onChange}
      onInputChange={onInputChange}
      placeholder={placeholder}
      isClearable={isClearable}
      isSearchable
      isLoading={isLoading}
      isDisabled={isDisabled}
      aria-invalid={invalid || undefined}
      styles={selectStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
      menuPosition="fixed"
      noOptionsMessage={() => noOptionsMessage}
      loadingMessage={() => 'Loading...'}
      formatOptionLabel={formatOptionLabel}
      isOptionDisabled={isOptionDisabled}
      filterOption={filterOption}
    />
  )
}
