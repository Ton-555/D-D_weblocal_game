"use client";

import { useEffect, useRef, useState } from "react";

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
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const selectedIndex = Math.max(models.indexOf(value), 0);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    menuRef.current?.focus();

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function openMenu() {
    if (disabled || models.length === 0) {
      return;
    }

    setActiveIndex(selectedIndex);
    setIsOpen(true);
  }

  function selectModel(model: string) {
    onChange(model);
    setIsOpen(false);
  }

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openMenu();
    }
  }

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (models.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % models.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + models.length) % models.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      selectModel(models[activeIndex]);
    }
  }

  return (
    <div className="model-selector" ref={rootRef}>
      <span className="model-selector-label">โมเดล Ollama</span>
      <button
        className="model-trigger"
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="ollama-model-options"
        disabled={disabled || models.length === 0}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
      >
        <span>{value || "กำลังโหลด model..."}</span>
        <span className={`model-chevron ${isOpen ? "is-open" : ""}`}>⌄</span>
      </button>

      {isOpen ? (
        <div
          className="model-menu"
          id="ollama-model-options"
          ref={menuRef}
          role="listbox"
          tabIndex={0}
          aria-label="เลือกโมเดล Ollama"
          onKeyDown={handleMenuKeyDown}
        >
          {models.map((model, index) => (
            <button
              className={`model-option ${
                model === value ? "is-selected" : ""
              } ${index === activeIndex ? "is-active" : ""}`}
              key={model}
              type="button"
              role="option"
              aria-selected={model === value}
              onClick={() => selectModel(model)}
            >
              <span>{model}</span>
              {model === value ? <span aria-hidden="true">✓</span> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
