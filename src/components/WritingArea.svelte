<script lang="ts">
  let {
    value,
    onChange,
    label,
    placeholder = '',
    rows = 10,
    hideLabel = false,
    onBlur,
    id = `wa-${Math.random().toString(36).slice(2, 9)}`,
  }: {
    value: string
    onChange: (v: string) => void
    label: string
    placeholder?: string
    rows?: number
    hideLabel?: boolean
    onBlur?: () => void
    id?: string
  } = $props()
</script>

<div class="writing">
  <label for={id} class:visually-hidden={hideLabel}>{label}</label>
  <textarea
    {id}
    {rows}
    {placeholder}
    {value}
    spellcheck="false"
    autocorrect="off"
    autocapitalize="sentences"
    autocomplete="off"
    oninput={(e) => onChange(e.currentTarget.value)}
    onblur={() => onBlur?.()}
  ></textarea>
</div>

<style>
  .writing { display: grid; gap: 0.35rem; }
  label { font-size: 0.9rem; color: var(--muted); }
  textarea {
    width: 100%;
    resize: vertical;
    font-family: var(--font-body);
    font-size: 1.15rem;
    line-height: 1.65;
    padding: 1rem 1.15rem;
    border-radius: 10px;
    border: 1px solid var(--line);
    background: var(--surface);
    color: var(--text);
  }
  textarea:focus { outline: none; border-color: var(--accent); }
</style>
