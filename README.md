# Limits & Levers

A.A.I. Research Intelligence: every yearly tax and retirement limit on one sheet, and what each one does.

**Live page:** https://devanaire02.github.io/limits-and-levers/

The home page is the year's limits sheet: brackets, deductions, retirement-plan and IRA limits, Medicare,
Social Security, giving and gifts, with a year switch and one married/single switch. Each figure with an arrow
opens a chapter that shows it at work:

| Chapter | What it shows |
|---|---|
| The stack | Deductions, ordinary brackets, gains on top, and the 3.8% tax, in one column of income |
| Medicare IRMAA | The six surcharge steps, Part B and Part D, per person and for two; Form SSA-44 for a life change |
| Mega backdoor Roth | The 401(k)'s two ceilings, and after-tax money converted to Roth |
| AGI & MAGI | One return, measured six ways (Medicare, Social Security tax, Roth IRA, 3.8% tax, senior deduction) |
| Backdoor Roth | The Roth IRA's income limit, the pro-rata rule on Form 8606, and the roll-in that clears it |
| Illinois two-step | A deductible IRA contribution converted to Roth: a wash federally, 4.95% saved in Illinois |
| RMD toolbox | Each year's RMD to 95, and what conversions, slower growers, a QLAC and QCDs take off |
| QCDs | The same gift two ways: by check after the RMD, or straight from the IRA, never in AGI |
| Survivor's squeeze | The same income after a spouse dies, on single brackets and single Medicare steps |

Each chapter has a Present mode (→ / Space / Page Down to go on, ← / Page Up back, F for the full view, Esc to
leave), notes with sources, and a two-page print view.

## Files

- `index.html` is the page: markup, styles and script in one file. Edit it directly.
- `css/fonts.css` holds Newsreader and Archivo, so the page asks no other site for fonts.
- `tools/figures.mjs` moves the yearly figures between the page and `limits.json` (below).
- `tests/`: `node tests/site.mjs [file-or-link] [--block-figures]` opens every chapter at four window sizes, steps
  through every Present step and lists any error and every site the page asked for. `tests/check-ch.mjs` checks one
  chapter's labels for overlaps across the inputs in `tests/cases/`. `tests/print-check.mjs` prints chapters to PDF.

## Yearly figures

The figures are kept by tax year in one block at the top of the script (`const FIG`). Each year has its sources
and the date it was last checked, and the page shows both. The year switch opens on the latest year that has started.

The published copy is [`limits.json`](https://devanaire02.github.io/figures/limits.json) in the shared
[figures repository](https://github.com/devanaire02/figures), whose README explains every field. On opening, the page
reads it. A year there replaces the built-in one only if it was checked more recently, and a new year joins the year
switch. The last good copy is kept in the browser, so the page still opens if the file can't be reached. Anything that
doesn't pass the page's checks is ignored.

Each mid-December a scheduled task adds next year to `limits.json` as a pull request in the figures repository.
Once it's merged, this page picks it up by itself. To refresh the built-in copy afterwards:

```bash
curl -s https://devanaire02.github.io/figures/limits.json -o /tmp/limits.json
node tools/figures.mjs import /tmp/limits.json
```

To publish figures changed here instead: `node tools/figures.mjs export limits.json`, then copy that file into the
figures repository.

Educational illustration · Not tax or investment advice
