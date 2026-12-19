import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/input";
import { Eye, EyeOff } from "lucide-react";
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
      ) : type === "password" ? (
        <PasswordInput
          label={label}
          value={String(value)}
          disabled={disabled}
          onChange={onChange}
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
/** Campo de senha com o "olhinho" para mostrar ou esconder o que foi digitado. */
function PasswordInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span className="password-field">
      <Input
        aria-label={label}
        value={value}
        type={visible ? "text" : "password"}
        autoComplete={/nova/i.test(label) ? "new-password" : "current-password"}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        className="password-eye"
        aria-label={visible ? "Esconder senha" : "Mostrar senha"}
        aria-pressed={visible}
        title={visible ? "Esconder senha" : "Mostrar senha"}
        disabled={disabled}
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </span>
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
