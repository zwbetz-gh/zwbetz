import {
  createFormHook,
  createFormHookContexts,
  useSelector,
} from "@tanstack/react-form";
import { useId, useState, type ComponentPropsWithoutRef } from "react";
import { fieldClass } from "#/components/ui";

const { fieldContext, formContext, useFieldContext } = createFormHookContexts();

function useControl<T>(help?: string): {
  field: ReturnType<typeof useFieldContext<T>>;
  value: T;
  error?: string;
  control: {
    id: string;
    name: string;
    onBlur: () => void;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
  };
} {
  const field = useFieldContext<T>();
  const id = useId();
  const value = useSelector(field.store, (state) => state.value);
  const error = useSelector(field.store, (state) =>
    state.meta.errors.find((message) => typeof message === "string"),
  );

  return {
    field,
    value,
    error,
    control: {
      id,
      name: field.name,
      onBlur: field.handleBlur,
      "aria-invalid": Boolean(error) || undefined,
      "aria-describedby":
        [help ? `${id}-help` : undefined, error ? `${id}-error` : undefined]
          .filter(Boolean)
          .join(" ") || undefined,
    },
  };
}

function FieldDescription({
  id,
  error,
  help,
}: {
  id: string;
  error?: string;
  help?: string;
}): React.JSX.Element {
  return (
    <>
      {help && (
        <small id={`${id}-help`} className="text-muted">
          {help}
        </small>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="text-danger">
          {error}
        </p>
      )}
    </>
  );
}

type FieldLabel = { label: string; help?: string };

type InputProps = FieldLabel &
  Omit<
    ComponentPropsWithoutRef<"input">,
    "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur"
  >;

function TextField({
  label,
  help,
  className = "",
  ...props
}: InputProps): React.JSX.Element {
  const { field, value, error, control } = useControl<string>(help);

  return (
    <div className="grid gap-2">
      <label className="font-semibold" htmlFor={control.id}>
        {label}
      </label>
      <input
        {...props}
        {...control}
        className={`form-input ${fieldClass} ${className}`}
        value={value}
        onChange={(event) => field.handleChange(event.target.value)}
      />
      <FieldDescription id={control.id} error={error} help={help} />
    </div>
  );
}

function ColorField({ label, help }: FieldLabel): React.JSX.Element {
  const { field, value, error, control } = useControl<string>(help);
  const [draft, setDraft] = useState<string | null>(null);
  const hexPattern = /^#?([0-9a-f]{6})$/i;

  return (
    <div className="grid gap-2">
      <label className="font-semibold" htmlFor={control.id}>
        {label}
      </label>
      <div className="flex items-center gap-3">
        <input
          {...control}
          className={`${fieldClass} h-11 w-14! shrink-0 cursor-pointer p-1!`}
          type="color"
          value={value}
          onChange={(event) => field.handleChange(event.target.value)}
        />
        <input
          type="text"
          className={`form-input ${fieldClass} h-11 w-24! px-2! font-mono text-sm uppercase`}
          aria-label={`${label} hex value`}
          aria-invalid={
            (draft !== null && !hexPattern.test(draft)) || undefined
          }
          autoComplete="off"
          spellCheck={false}
          value={draft ?? value.toUpperCase()}
          onChange={(event) => {
            const text = event.target.value;
            const match = hexPattern.exec(text);

            setDraft(text);

            if (match) {
              field.handleChange(`#${match[1].toLowerCase()}`);
            }
          }}
          onBlur={() => {
            setDraft(null);
            field.handleBlur();
          }}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              draft !== null &&
              !hexPattern.test(draft)
            ) {
              event.preventDefault();
            }
          }}
        />
      </div>
      <FieldDescription id={control.id} error={error} help={help} />
    </div>
  );
}

type TextareaProps = FieldLabel &
  Omit<
    ComponentPropsWithoutRef<"textarea">,
    "id" | "name" | "value" | "defaultValue" | "onChange" | "onBlur"
  >;

function TextareaField({
  label,
  help,
  className = "",
  ...props
}: TextareaProps): React.JSX.Element {
  const { field, value, error, control } = useControl<string>(help);

  return (
    <div className="grid gap-2">
      <label className="font-semibold" htmlFor={control.id}>
        {label}
      </label>
      <textarea
        {...props}
        {...control}
        className={`form-textarea ${fieldClass} ${className}`}
        value={value}
        onChange={(event) => field.handleChange(event.target.value)}
      />
      <FieldDescription id={control.id} error={error} help={help} />
    </div>
  );
}

type OptionsFieldProps = FieldLabel & {
  options: readonly { value: string; label: string }[];
};

function SelectField({
  label,
  options,
  help,
}: OptionsFieldProps): React.JSX.Element {
  const { field, value, error, control } = useControl<string>(help);

  return (
    <div className="grid gap-2">
      <label className="font-semibold" htmlFor={control.id}>
        {label}
      </label>
      <select
        {...control}
        className={`form-select ${fieldClass}`}
        value={value}
        onChange={(event) => field.handleChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldDescription id={control.id} error={error} help={help} />
    </div>
  );
}

function CheckboxField({ label, help }: FieldLabel): React.JSX.Element {
  const { field, value, error, control } = useControl<boolean>(help);

  return (
    <div className="grid gap-2">
      <label className="flex items-center gap-3">
        <input
          {...control}
          className="form-checkbox text-link focus:ring-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
          type="checkbox"
          checked={value}
          onChange={(event) => field.handleChange(event.target.checked)}
        />
        {label}
      </label>
      <FieldDescription id={control.id} error={error} help={help} />
    </div>
  );
}

function RadioGroup({
  label,
  options,
  help,
}: OptionsFieldProps): React.JSX.Element {
  const { field, value, error, control } = useControl<string>(help);

  return (
    <fieldset
      className="min-w-0"
      aria-invalid={control["aria-invalid"]}
      aria-describedby={control["aria-describedby"]}
    >
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-center gap-2 pointer-coarse:min-h-11"
          >
            <input
              name={control.name}
              onBlur={control.onBlur}
              aria-describedby={control["aria-describedby"]}
              className="form-radio text-link focus:ring-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-link"
              type="radio"
              value={option.value}
              checked={value === option.value}
              onChange={() => field.handleChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
      <FieldDescription id={control.id} error={error} help={help} />
    </fieldset>
  );
}

export const { useAppForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    ColorField,
    TextareaField,
    SelectField,
    CheckboxField,
    RadioGroup,
  },
  formComponents: {},
});
