"use client";

import { useCallback, useEffect, useMemo, useRef, type ReactNode } from "react";

import { Icon } from "@/components/gg/Icon";
import { formatError, isShown, normalise, rowsOf, str, strs, type Answers, type Row } from "@/components/gg/onboarding/logic";
import { newId } from "@/components/gg/onboarding/store";
import { PLAN_PAGES, type Field as FieldDef, type Opt, type Step } from "@/components/gg/onboarding/steps";

/**
 * The controls for one step of the V3 onboarding brief: text inputs, choice cards, tick chips,
 * repeatable groups and brand colours. Every control is a real form element (radio, checkbox
 * semantics via aria-pressed, labelled inputs), so the brief works with a keyboard and a screen
 * reader. Styles: ./brief.css.
 */
export type StepContext = {
  a: Answers;
  set: (id: string, value: Answers[string], immediate?: boolean) => void;
  /** Shows a toast, optionally with an Undo action. */
  toast: (message: string, undo?: () => void) => void;
};

type Simple = Extract<FieldDef, { id: string; label: string }>;

/* ------------------------------------------------------------------ pieces */

function Head({ label, hint, as: Tag = "h3", id }: { label: string; hint?: string; as?: "h3" | "legend"; id?: string }) {
  return (
    <div className="ob-ghead">
      <Tag className="ob-ghead__title" id={id}>
        {label}
      </Tag>
      {hint ? <p className="ob-ghead__hint">{hint}</p> : null}
    </div>
  );
}

function Label({ htmlFor, label, required }: { htmlFor: string; label: string; required: boolean }) {
  return (
    <label htmlFor={htmlFor} className="ob-label">
      <span>{label}</span>
      {required ? <span className="ob-req">Required</span> : null}
    </label>
  );
}

function Extra({ id, hint, error }: { id: string; hint?: string; error?: string }) {
  return (
    <>
      {hint ? (
        <p className="ob-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="ob-err" id={`${id}-err`}>
          <Icon name="alert" size={15} stroke={2.2} />
          {error}
        </p>
      ) : null}
    </>
  );
}

const describedBy = (id: string, hint?: string, error?: string) => [hint ? `${id}-hint` : "", error ? `${id}-err` : ""].filter(Boolean).join(" ") || undefined;

export function RadioCards({ id, label, hint, options, value, cols = 2, required, onChange }: { id: string; label: string; hint?: string; options: Opt[]; value: string; cols?: 2 | 3; required?: boolean; onChange: (v: string) => void }) {
  return (
    <fieldset className="ob-group" role="radiogroup" data-field={id} aria-required={required || undefined}>
      <legend className="ob-legend">
        <span>{label}</span>
        {required ? <span className="ob-req">Required</span> : null}
      </legend>
      {hint ? <p className="ob-hint">{hint}</p> : null}
      <div className={`ob-cards ob-cards--${cols}`}>
        {options.map((opt) => (
          <label key={opt.v} className={value === opt.v ? "ob-card is-on" : "ob-card"}>
            <input type="radio" name={id} value={opt.v} checked={value === opt.v} onChange={() => onChange(opt.v)} />
            <span className="ob-card__dot" aria-hidden="true">
              <Icon name="check" size={13} stroke={3} />
            </span>
            <span className="ob-card__text">
              <strong>{opt.title}</strong>
              {opt.desc ? <small>{opt.desc}</small> : null}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckChips({ id, label, hint, options, value, max, required, onChange }: { id: string; label: string; hint?: string; options: string[]; value: string[]; max?: number; required?: boolean; onChange: (v: string[]) => void }) {
  const full = max !== undefined && value.length >= max;
  return (
    <div className="ob-group" role="group" aria-labelledby={`${id}-label`} data-field={id}>
      <p className="ob-legend" id={`${id}-label`}>
        <span>{label}</span>
        {required ? <span className="ob-req">Required</span> : null}
      </p>
      {hint ? <p className="ob-hint">{hint}</p> : null}
      <div className="ob-chips">
        {options.map((opt) => {
          const on = value.includes(opt);
          const locked = full && !on;
          return (
            <button
              key={opt}
              type="button"
              className={on ? "ob-chip is-on" : "ob-chip"}
              aria-pressed={on}
              aria-disabled={locked || undefined}
              onClick={() => {
                if (locked) return;
                onChange(on ? value.filter((v) => v !== opt) : [...value, opt]);
              }}
            >
              <span className="ob-chip__box" aria-hidden="true">
                <Icon name="check" size={12} stroke={3} />
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** One input of any simple kind, controlled by the caller (a top-level answer or a repeat row). */
function Control({ field, id, value, onChange, error, onCheck }: { field: Simple; id: string; value: string; onChange: (v: string, immediate?: boolean) => void; error?: string; onCheck: (v: string) => void }) {
  const required = Boolean("req" in field && field.req);
  const domId = `ob-${id}`;
  const hint = "hint" in field ? field.hint : undefined;
  const ph = "ph" in field ? field.ph : undefined;

  if (field.kind === "radio") {
    return <RadioCards id={domId} label={field.label} hint={hint} options={field.options} value={value} cols={field.cols} required={required} onChange={(v) => onChange(v, true)} />;
  }
  if (field.kind === "textarea") {
    return (
      <div className="ob-f">
        <Label htmlFor={domId} label={field.label} required={required} />
        <textarea
          id={domId}
          name={domId}
          rows={3}
          placeholder={ph}
          value={value}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(domId, hint, error)}
          onChange={(e) => onChange(e.target.value)}
        />
        <Extra id={domId} hint={hint} error={error} />
      </div>
    );
  }
  if (field.kind === "select") {
    return (
      <div className="ob-f">
        <Label htmlFor={domId} label={field.label} required={required} />
        <div className="ob-select">
          <select id={domId} name={domId} value={value} aria-required={required || undefined} aria-describedby={describedBy(domId, hint, error)} onChange={(e) => onChange(e.target.value, true)}>
            <option value="">Choose…</option>
            {field.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <Icon name="down" size={18} stroke={2.2} />
        </div>
        <Extra id={domId} hint={hint} error={error} />
      </div>
    );
  }
  if (field.kind === "text" || field.kind === "email" || field.kind === "tel" || field.kind === "url" || field.kind === "date") {
    const auto = { fullName: "name", email: "email", mobile: "tel", businessName: "organization" }[id];
    return (
      <div className="ob-f">
        <Label htmlFor={domId} label={field.label} required={required} />
        <input
          id={domId}
          name={domId}
          type={field.kind === "url" ? "text" : field.kind}
          inputMode={field.kind === "url" ? "url" : field.kind === "tel" ? "tel" : field.kind === "email" ? "email" : undefined}
          autoComplete={auto ?? "off"}
          spellCheck={field.kind === "text" ? undefined : false}
          placeholder={ph}
          value={value}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(domId, hint, error)}
          onChange={(e) => onChange(e.target.value)}
          onBlur={(e) => onCheck(e.target.value)}
        />
        <Extra id={domId} hint={hint} error={error} />
      </div>
    );
  }
  return null;
}

/* ------------------------------------------------------------- repeat groups */

type Check = (key: string, kind: FieldDef["kind"], value: string, write: (v: string) => void) => void;

function Repeat({ field, ctx, errors, onCheck }: { field: Extract<FieldDef, { kind: "repeat" }>; ctx: StepContext; errors: Record<string, string>; onCheck: Check }) {
  const stored = rowsOf(ctx.a, field.id);
  const rows: Row[] = stored.length ? stored : [{ _id: "r0" } as Row];
  const focusNext = useRef<string | null>(null);

  useEffect(() => {
    if (!focusNext.current) return;
    const row = focusNext.current;
    focusNext.current = null;
    document.getElementById(`ob-${field.id}-${row}-${field.fields[0].id}`)?.focus();
  }, [rows.length, field.id, field.fields]);

  const save = (next: Row[], immediate = false) => ctx.set(field.id, next, immediate);
  const change = (row: Row, fieldId: string, value: string, immediate = false) => {
    const exists = stored.some((r) => r._id === row._id);
    const updated = { ...row, [fieldId]: value } as Row;
    save(exists ? stored.map((r) => (r._id === row._id ? updated : r)) : [...stored, updated], immediate);
  };
  const remove = (row: Row) => {
    const before = stored;
    save(stored.filter((r) => r._id !== row._id), true);
    ctx.toast(`${field.item} removed`, () => save(before, true));
  };

  const atMax = field.max !== undefined && rows.length >= field.max;
  return (
    <div className="ob-group" role="group" aria-labelledby={`ob-${field.id}-title`} data-field={`ob-${field.id}`}>
      <p className="ob-legend" id={`ob-${field.id}-title`}>
        <span>{field.label}</span>
        {field.req ? <span className="ob-req">Required</span> : null}
      </p>
      {field.hint ? <p className="ob-hint">{field.hint}</p> : null}
      <div className="ob-repeats">
        {rows.map((row, index) => (
          <div key={row._id} className="ob-repeat">
            <div className="ob-repeat__head">
              <p>
                {field.item} {index + 1}
              </p>
              {stored.length ? (
                <button type="button" className="ob-repeat__remove" onClick={() => remove(row)}>
                  <Icon name="trash" size={15} stroke={2} />
                  Remove<span className="sr"> {field.item.toLowerCase()} {index + 1}</span>
                </button>
              ) : null}
            </div>
            <div className="ob-rows">
              {packRows(field.fields as FieldDef[]).map((r, i) => (
                <div key={i} className="ob-row">
                  {r.map((f) => {
                    const key = `${field.id}-${row._id}-${f.id}`;
                    const inner = f as Simple;
                    return (
                      <div key={f.id} className={`ob-cell ob-span-${"span" in inner && inner.span ? inner.span : 6}`}>
                        <Control
                          field={inner}
                          id={key}
                          value={row[f.id] ?? ""}
                          error={errors[key]}
                          onChange={(v, immediate) => change(row, f.id, v, immediate)}
                          onCheck={(v) => onCheck(key, inner.kind, v, (n) => change(row, f.id, n))}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {atMax ? null : (
        <button
          type="button"
          className="ob-add"
          onClick={() => {
            const id = newId();
            focusNext.current = id;
            save([...(stored.length ? stored : [{ _id: "r0" } as Row]), { _id: id } as Row], true);
          }}
        >
          <Icon name="plus" size={16} stroke={2.4} />
          {field.add}
        </button>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- colours */

const USES = ["Main colour", "Second colour", "Accent", "Background", "Text", "Other"];

function Colors({ field, ctx }: { field: Extract<FieldDef, { kind: "colors" }>; ctx: StepContext }) {
  const stored = rowsOf(ctx.a, field.id);
  const rows: Row[] = stored.length ? stored : [{ _id: "r0" } as Row];
  const save = (next: Row[], immediate = false) => ctx.set(field.id, next, immediate);
  const change = (row: Row, key: string, value: string, immediate = false) => {
    const exists = stored.some((r) => r._id === row._id);
    const updated = { ...row, [key]: value } as Row;
    save(exists ? stored.map((r) => (r._id === row._id ? updated : r)) : [...stored, updated], immediate);
  };
  return (
    <div className="ob-group" role="group" aria-labelledby="ob-colors-title" data-field="ob-colors">
      <p className="ob-legend" id="ob-colors-title">
        <span>{field.label}</span>
      </p>
      {field.hint ? <p className="ob-hint">{field.hint}</p> : null}
      <div className="ob-colours">
        {rows.map((row, i) => {
          const hex = row.hex ?? "";
          const valid = /^#[0-9a-f]{6}$/i.test(hex);
          return (
            <div key={row._id} className="ob-colour">
              <label className="ob-colour__swatch" style={{ background: valid ? hex : undefined }} data-empty={valid ? undefined : "true"}>
                <span className="sr">Pick colour {i + 1}</span>
                <input type="color" value={valid ? hex : "#000000"} onChange={(e) => change(row, "hex", e.target.value.toUpperCase(), true)} />
              </label>
              <label className="ob-colour__hex">
                <span className="sr">Hex code {i + 1}</span>
                <input
                  type="text"
                  value={hex}
                  placeholder="#0B4F8A"
                  maxLength={7}
                  spellCheck={false}
                  onChange={(e) => change(row, "hex", e.target.value.startsWith("#") || !e.target.value ? e.target.value : `#${e.target.value}`)}
                />
              </label>
              <label className="ob-colour__name">
                <span className="sr">Colour name {i + 1}</span>
                <input type="text" value={row.name ?? ""} placeholder="Name, e.g. Brand blue" onChange={(e) => change(row, "name", e.target.value)} />
              </label>
              <label className="ob-colour__use ob-select">
                <span className="sr">Used for {i + 1}</span>
                <select value={row.use ?? ""} onChange={(e) => change(row, "use", e.target.value, true)}>
                  <option value="">Used for…</option>
                  {USES.map((u) => (
                    <option key={u}>{u}</option>
                  ))}
                </select>
                <Icon name="down" size={18} stroke={2.2} />
              </label>
              {stored.length ? (
                <button
                  type="button"
                  className="ob-colour__x"
                  onClick={() => {
                    const before = stored;
                    save(stored.filter((r) => r._id !== row._id), true);
                    ctx.toast("Colour removed", () => save(before, true));
                  }}
                >
                  <Icon name="trash" size={18} stroke={2} />
                  <span className="sr">Remove colour {i + 1}</span>
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <button type="button" className="ob-add" onClick={() => save([...(stored.length ? stored : [{ _id: "r0" } as Row]), { _id: newId() } as Row], true)}>
        <Icon name="plus" size={16} stroke={2.4} />
        Add a colour
      </button>
    </div>
  );
}

/* ---------------------------------------------------------- the step renderer */

/** Packs consecutive simple inputs into rows whose spans add up to 6 columns. */
function packRows(fields: FieldDef[]): FieldDef[][] {
  const rows: FieldDef[][] = [];
  let current: FieldDef[] = [];
  let used = 0;
  for (const f of fields) {
    const span = "span" in f && f.span ? f.span : 6;
    if (used + span > 6 && current.length) {
      rows.push(current);
      current = [];
      used = 0;
    }
    current.push(f);
    used += span;
    if (used >= 6) {
      rows.push(current);
      current = [];
      used = 0;
    }
  }
  if (current.length) rows.push(current);
  return rows;
}

const FULL_WIDTH: FieldDef["kind"][] = ["radio", "checks", "repeat", "colors", "group", "note"];

export function StepFields({ step, ctx, errors, setError }: { step: Step; ctx: StepContext; errors: Record<string, string>; setError: (key: string, message: string) => void }) {
  const { a, set } = ctx;

  const check = useCallback<Check>(
    (key, kind, value, write) => {
      const normalised = normalise(kind, value);
      if (normalised !== value.trim() && value.trim()) write(normalised);
      setError(key, formatError(kind, normalised));
    },
    [setError],
  );

  const visible = useMemo(() => step.fields.filter((f) => ("show" in f ? isShown(f.show, a) : true)), [step.fields, a]);

  // Fields that share a condition sit together in one indented block under the answer that opened them.
  const sections: { cond: string | null; fields: FieldDef[] }[] = [];
  for (const f of visible) {
    const sig = "show" in f && f.show && f.kind !== "note" && f.kind !== "group" ? JSON.stringify(f.show) : null;
    const prev = sections[sections.length - 1];
    if (prev && prev.cond === sig) prev.fields.push(f);
    else sections.push({ cond: sig, fields: [f] });
  }

  const renderOne = (f: FieldDef): ReactNode => {
    switch (f.kind) {
      case "group":
        return <Head key={f.id} label={f.label} hint={f.hint} />;
      case "note":
        return (
          <p key={f.id} className={`ob-note ob-note--${f.tone}`}>
            <Icon name={f.icon} size={18} stroke={2} />
            <span>{f.text}</span>
          </p>
        );
      case "repeat":
        return <Repeat key={f.id} field={f} ctx={ctx} errors={errors} onCheck={check} />;
      case "colors":
        return <Colors key={f.id} field={f} ctx={ctx} />;
      case "checks": {
        let hint = f.helper;
        if (hint === "__PAGES__") {
          const n = strs(a, f.id).length;
          const allowance = PLAN_PAGES[str(a, "plan")];
          hint = allowance ? `${str(a, "plan")} includes up to ${allowance} pages. ${n} ticked.` : `Tick every page you think you need. ${n} ticked.`;
        }
        return <CheckChips key={f.id} id={`ob-${f.id}`} label={f.label} hint={hint} options={f.options} value={strs(a, f.id)} max={f.max} required={f.req} onChange={(v) => set(f.id, v, true)} />;
      }
      case "radio":
        return <RadioCards key={f.id} id={`ob-${f.id}`} label={f.label} hint={f.hint} options={f.options} value={str(a, f.id)} cols={f.cols} required={f.req} onChange={(v) => set(f.id, v, true)} />;
      default:
        return null;
    }
  };

  const renderRows = (fields: FieldDef[]) => {
    const out: ReactNode[] = [];
    let buffer: FieldDef[] = [];
    const flush = () => {
      if (!buffer.length) return;
      packRows(buffer).forEach((r, i) =>
        out.push(
          <div key={`${r[0].id}-${i}`} className="ob-row">
            {r.map((f) => {
              const inner = f as Simple;
              return (
                <div key={f.id} className={`ob-cell ob-span-${"span" in f && f.span ? f.span : 6}`}>
                  <Control
                    field={inner}
                    id={inner.id}
                    value={str(a, inner.id)}
                    error={errors[inner.id]}
                    onChange={(v, immediate) => set(inner.id, v, immediate)}
                    onCheck={(v) => check(inner.id, inner.kind, v, (n) => set(inner.id, n))}
                  />
                </div>
              );
            })}
          </div>,
        ),
      );
      buffer = [];
    };
    for (const f of fields) {
      if (FULL_WIDTH.includes(f.kind)) {
        flush();
        const node = renderOne(f);
        if (node) out.push(node);
      } else buffer.push(f);
    }
    flush();
    return out;
  };

  return (
    <div className="ob-fields">
      {sections.map((section, i) =>
        section.cond ? (
          <div key={i} className="ob-cond">
            {renderRows(section.fields)}
          </div>
        ) : (
          <div key={i} className="ob-section">
            {renderRows(section.fields)}
          </div>
        ),
      )}
    </div>
  );
}
