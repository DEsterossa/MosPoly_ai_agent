import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type SelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
  disabledLabel?: string;
};

export function SelectField({ label, icon, placeholder, options, value, onChange, disabled }: {
  label: string;
  icon: ReactNode;
  placeholder?: string;
  options: readonly SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const search = useRef({ text: "", time: 0 });
  const [open, setOpen] = useState(false);
  const [above, setAbove] = useState(false);
  const [activeValue, setActiveValue] = useState<string>();
  const enabled = options.filter(option => !option.disabled);
  const selected = enabled.find(option => option.value === value);
  const activeIndex = enabled.findIndex(option => option.value === activeValue);
  const expanded = open && !disabled;
  const optionId = (optionValue: string) => `${id}-option-${encodeURIComponent(optionValue)}`;
  const activeOptionId = activeIndex >= 0 ? optionId(enabled[activeIndex].value) : undefined;

  useEffect(() => {
    if (!expanded) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [expanded]);

  useEffect(() => {
    if (expanded && activeOptionId) {
      document.getElementById(activeOptionId)?.scrollIntoView({ block: "nearest" });
    }
  }, [expanded, activeOptionId]);

  function show(option = selected ?? enabled[0]) {
    const rect = trigger.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setAbove(spaceBelow < 240 && rect.top > spaceBelow);
    }
    search.current = { text: "", time: 0 };
    setActiveValue(option?.value);
    setOpen(true);
  }

  function choose(option?: SelectOption) {
    if (!option || option.disabled) return;
    if (option.value !== selected?.value) onChange(option.value);
    setOpen(false);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const first = enabled[0];
    const last = enabled[enabled.length - 1];
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (!expanded) {
          show(selected ?? (down ? first : last));
          return;
        }
        const nextIndex = activeIndex < 0
          ? (down ? 0 : enabled.length - 1)
          : Math.min(enabled.length - 1, Math.max(0, activeIndex + (down ? 1 : -1)));
        setActiveValue(enabled[nextIndex]?.value);
        return;
      }
      case "Home":
      case "End": {
        event.preventDefault();
        const option = event.key === "Home" ? first : last;
        if (expanded) setActiveValue(option?.value);
        else show(option);
        return;
      }
      case "Enter":
      case " ":
        event.preventDefault();
        if (expanded) choose(enabled[activeIndex]);
        else show();
        return;
      case "Escape":
        if (expanded) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
        }
        return;
      case "Tab":
        setOpen(false);
        return;
    }
    if (event.key.length !== 1 || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
    const now = Date.now();
    const letter = event.key.toLocaleLowerCase("ru");
    const prefix = now - search.current.time < 650 ? search.current.text + letter : letter;
    const repeated = [...prefix].every(character => character === letter);
    const candidates = repeated && expanded
      ? [...enabled.slice(activeIndex + 1), ...enabled.slice(0, activeIndex + 1)]
      : enabled;
    const match = candidates.find(option => option.label.toLocaleLowerCase("ru").startsWith(repeated ? letter : prefix));
    if (!expanded) show(match);
    else if (match) setActiveValue(match.value);
    search.current = { text: prefix, time: now };
  }

  return <div ref={root} className="select-field" onBlur={event => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }}>
    <label id={`${id}-label`} htmlFor={id}>{label}</label>
    <div className="select-field-control">
      <button ref={trigger} id={id} type="button" className="select-field-trigger" role="combobox"
        aria-labelledby={`${id}-label`} aria-describedby={`${id}-value`}
        aria-expanded={expanded} aria-controls={`${id}-list`}
        aria-activedescendant={expanded ? activeOptionId : undefined}
        disabled={disabled} onKeyDown={onKeyDown} onClick={event => {
          event.currentTarget.focus();
          if (expanded) setOpen(false);
          else show();
        }}>
        <span className="select-field-icon">{icon}</span>
        <span id={`${id}-value`} className={selected ? undefined : "muted"}>
          {selected?.label ?? placeholder}
        </span>
        <span className="select-field-chevron" aria-hidden="true" />
      </button>
      <ul id={`${id}-list`} role="listbox" aria-labelledby={`${id}-label`} hidden={!expanded}
        className="select-field-list" data-above={above}>
        {options.map(option => <li key={option.value} id={optionId(option.value)} role="option"
          className="select-field-option" aria-selected={option.value === selected?.value}
          aria-disabled={option.disabled || undefined} data-active={option.value === activeValue}
          onMouseDown={event => event.preventDefault()} onClick={() => choose(option)}>
          <span>{option.label}</span>
          {option.disabled && option.disabledLabel &&
            <span className="select-field-status">{option.disabledLabel}</span>}
          {option.value === selected?.value && <span className="select-field-check" aria-hidden="true" />}
        </li>)}
      </ul>
    </div>
  </div>;
}
