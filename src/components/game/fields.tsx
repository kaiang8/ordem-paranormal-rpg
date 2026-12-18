import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
/**
 * Campo numérico que deixa apagar e digitar à vontade: enquanto você edita, o texto fica como
 * está (pode ficar vazio); só números válidos são enviados, e ao sair do campo vazio vale 0.
 * Ao entrar no campo, o valor fica selecionado para ser substituído direto.
 */
export function NumberInput({
  value,
  onValueChange,
  onFocus,
  onBlur,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "onChange" | "type"> & {
  value: number | string;
  onValueChange: (text: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Input
      {...props}
      type="number"
      inputMode="numeric"
      value={draft ?? String(value)}
      onFocus={(event) => {
        event.target.select();
        onFocus?.(event);
      }}
      onChange={(event) => {
        const text = event.target.value;
        setDraft(text);
        if (text.trim() !== "" && !Number.isNaN(Number(text))) onValueChange(text);
      }}
      onBlur={(event) => {
        if (draft !== null && draft.trim() === "") onValueChange("0");
        setDraft(null);
        onBlur?.(event);
      }}
    />
  );
}
export function Field({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="field-label">
      {label}
      {type === "number" ? (
        <NumberInput
          aria-label={label}
          value={value}
          disabled={disabled}
          onValueChange={onChange}
        />
      ) : (
        <Input
          aria-label={label}
          value={value}
          type={type}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
/** O Select não aceita item com valor vazio; "" vira este marcador só dentro do componente. */
const emptyValue = "__vazio__";
export function Choice({
  label,
  value,
  onChange,
  options,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <label className="field-label">
      {label}
      <Select
        value={value === "" ? emptyValue : value}
        onValueChange={(next) => onChange(next === emptyValue ? "" : next)}
        disabled={disabled}
      >
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value === "" ? emptyValue : o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </label>
  );
}
