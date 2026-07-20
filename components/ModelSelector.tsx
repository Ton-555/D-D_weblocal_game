type ModelSelectorProps = {
  models: string[];
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
};

export function ModelSelector({
  models,
  value,
  onChange,
  disabled,
}: ModelSelectorProps) {
  return (
    <div className="model-selector">
      <label htmlFor="model">โมเดล Ollama</label>
      <select
        id="model"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled || models.length === 0}
      >
        {models.length === 0 ? (
          <option value="">กำลังโหลด model...</option>
        ) : (
          models.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))
        )}
      </select>
    </div>
  );
}
