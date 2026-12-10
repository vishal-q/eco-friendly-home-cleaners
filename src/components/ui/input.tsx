import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const controlBase =
  "w-full rounded-lg border bg-white px-3.5 text-[0.95rem] text-ink-900 placeholder:text-ink-400 " +
  "transition-colors duration-[var(--duration-fast)] " +
  "focus:border-forest-600 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-forest-600/40 " +
  "disabled:cursor-not-allowed disabled:bg-sand-100 disabled:text-ink-400";

const ringFor = (invalid?: boolean) =>
  invalid ? "border-danger-600" : "border-sand-300";

type FieldProps = {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  children: ReactNode;
  className?: string;
};

export function Field({
  label,
  htmlFor,
  hint,
  error,
  optional,
  children,
  className,
}: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-baseline gap-2 text-sm font-medium text-ink-800"
      >
        {label}
        {optional ? (
          <span className="text-xs font-normal text-ink-400">Optional</span>
        ) : null}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${htmlFor}-hint`} className="text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${htmlFor}-error`} message={error} />
    </div>
  );
}

export function FieldError({
  id,
  message,
}: {
  id?: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="flex items-start gap-1.5 text-xs font-medium text-danger-700"
    >
      <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
      {message}
    </p>
  );
}

function describedBy(id: string, hint?: string, error?: string) {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(
    Boolean,
  );
  return ids.length ? ids.join(" ") : undefined;
}

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
};

export function Input({
  label,
  hint,
  error,
  optional,
  id,
  name,
  className,
  ...rest
}: InputProps) {
  const fieldId = id ?? name ?? "input";
  const control = (
    <input
      id={fieldId}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(fieldId, hint, error)}
      className={cn(controlBase, "h-11", ringFor(Boolean(error)), className)}
      {...rest}
    />
  );
  if (!label) return control;
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      optional={optional}
    >
      {control}
    </Field>
  );
}

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
};

export function Textarea({
  label,
  hint,
  error,
  optional,
  id,
  name,
  rows = 5,
  className,
  ...rest
}: TextareaProps) {
  const fieldId = id ?? name ?? "textarea";
  const control = (
    <textarea
      id={fieldId}
      name={name}
      rows={rows}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(fieldId, hint, error)}
      className={cn(controlBase, "py-2.5", ringFor(Boolean(error)), className)}
      {...rest}
    />
  );
  if (!label) return control;
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      optional={optional}
    >
      {control}
    </Field>
  );
}

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
};

export function Select({
  label,
  hint,
  error,
  optional,
  id,
  name,
  className,
  children,
  ...rest
}: SelectProps) {
  const fieldId = id ?? name ?? "select";
  const control = (
    <select
      id={fieldId}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(fieldId, hint, error)}
      className={cn(
        controlBase,
        "h-11 cursor-pointer appearance-none bg-[length:1rem] bg-[right_0.85rem_center] bg-no-repeat pr-10",
        "bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 fill=%22none%22 viewBox=%220 0 24 24%22 stroke=%22%235b6e62%22 stroke-width=%222%22><path d=%22M6 9l6 6 6-6%22/></svg>')]",
        ringFor(Boolean(error)),
        className,
      )}
      {...rest}
    >
      {children}
    </select>
  );
  if (!label) return control;
  return (
    <Field
      label={label}
      htmlFor={fieldId}
      hint={hint}
      error={error}
      optional={optional}
    >
      {control}
    </Field>
  );
}

export function Checkbox({
  label,
  id,
  hint,
  error,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
}) {
  const fieldId = id ?? rest.name ?? "checkbox";
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-start gap-2.5">
        <input
          id={fieldId}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className="mt-0.5 size-4.5 shrink-0 cursor-pointer rounded-xs border-sand-400 accent-forest-700"
          {...rest}
        />
        <label htmlFor={fieldId} className="text-sm text-ink-700">
          {label}
        </label>
      </div>
      {hint && !error ? (
        <p id={`${fieldId}-hint`} className="pl-7 text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
      <div className="pl-7">
        <FieldError id={`${fieldId}-error`} message={error} />
      </div>
    </div>
  );
}

export function Radio({
  label,
  id,
  hint,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  const fieldId = id ?? rest.name ?? "radio";
  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      <input
        id={fieldId}
        type="radio"
        aria-describedby={hint ? `${fieldId}-hint` : undefined}
        className="mt-0.5 size-4.5 shrink-0 cursor-pointer accent-forest-700"
        {...rest}
      />
      <div>
        <label htmlFor={fieldId} className="text-sm text-ink-700">
          {label}
        </label>
        {hint ? (
          <p id={`${fieldId}-hint`} className="text-xs text-ink-500">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}
