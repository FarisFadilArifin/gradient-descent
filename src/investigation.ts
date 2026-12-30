export type Investigation = {
  question: string // a specific "how can...?" paradox or testable research question, also heading
  bridge: string // explicitly connect existing worked chapter to this investigation, give concrete motivation
  design: string // what varies, what is controlled, what's measured, explain any new terms
  axis: string // parameter label, including unit
  series: [string, string] // the two comparable metrics or conditions, on ONE common scale
  unit: string // e.g. '%', 'points', 'loss', 'orders'
  code: string // standalone Python stdlib script. See contract below
  trace: [string, string, string] // short steps matched to each of three code blocks. Explain WHY, include concrete hand calculation
  finding: string // cite exact values or deltas from script and derive the mechanism
  limit: string // competing explanation / scope, next experiment and disconfirming result
  challenge: string // novel quantitative transfer, all givens, one numeric answer
  answer: number // clear units in question
  trap: number // tempting wrong numeric answer
  hint: string // diagnose the trap, don't give answer
  solution: string // checkable reasoning and practical interpretation
  source?: [string, string] // optional trusted source and URL, defaults to chapter's further reading
}
// code must contain exactly THREE blocks separated by blank lines (no other blank lines).
// Use a single for loop in block 3, or a function. No imported packages except Python stdlib
// available in Pyodide. Print ONLY 3–12 rows with three numbers separated by spaces, e.g.
//  for x in [1,2,3,4]:
//      print(x, round(f(x), 5), round(g(x), 5))
// x is a strictly increasing number. Both series finite. At least one series must vary.
// UI will compute results offline from this code, embed interactive charts, allow editing,
// downloading, running and comparing the actual script in Pyodide. Don't hardcode outcomes.
