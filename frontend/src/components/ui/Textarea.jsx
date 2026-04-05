import './Textarea.css';

export default function Textarea({
  label,
  id,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  rows = 4,
  className = '',
  ...props
}) {
  return (
    <div className={`textarea-group ${error ? 'textarea-group--error' : ''} ${className}`}>
      {label && (
        <label htmlFor={id} className="textarea-group__label">
          {label}
          {required && <span className="textarea-group__required">*</span>}
        </label>
      )}
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className="textarea-group__input"
        {...props}
      />
      {error && <p className="textarea-group__error">{error}</p>}
    </div>
  );
}
