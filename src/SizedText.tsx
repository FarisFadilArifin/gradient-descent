// Let the longest wrapping label size the control in the current font and
// viewport. Only the selected label is exposed to assistive technology.
export function SizedText({ options, active }: { options: readonly string[]; active: number }) {
  return (
    <span className="sizedText">
      {options.map((option, i) => (
        <span key={i} aria-hidden={i !== active}>
          {option}
        </span>
      ))}
    </span>
  )
}
