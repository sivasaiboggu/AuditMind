# AuditMind workspace redesign

## Scope and starting point

Base: `7af18ca196a01acb9a44a6af94215b13c4dae082` on live `main`. The prior local working tree stayed untouched.

- `/dashboard` contains the review queue, filters, workspace totals, risk distribution and monthly trend. It has loading, empty, filtered-empty, initial error with retry and cached refresh error states.
- `/contract/:id` contains Finding, Document, Chat and Comparison. It has loading, error with retry, no clauses, no matches, no selection, pending analysis and failed analysis states. Chat also has an empty transcript, an offline state, reconnect and response feedback.
- Report export is a Markdown download from contract detail. The contract list and trends belong to the dashboard. No standalone report, trend or list route exists.
- Public and supporting routes are `/`, `/login`, `/upload`, `/privacy`, `/terms` and the catchall. They retain their existing functions. Shared theme tokens and navigation styles also reach supporting routes.

The starting UI used a 12-step cool slate ramp, light and dark cobalt accents, four semantic risk colors, 4 and 8 px radii, system UI text, Source Serif 4 document text, IBM Plex Mono metadata and Lucide icons. The historical `docs/DESIGN_SYSTEM.md` describes an older palette and font. The current workspace reference is [the design system master](../../../design-system/MASTER.md).

## References and plan

| Source | Pattern used |
| --- | --- |
| [Stripe dashboard, Mobbin](https://mobbin.com/explore/screens/37e72894-2a2b-47f3-b85c-4c29270716a6) | Align comparative figures and keep their labels close. |
| [Linear project dashboard, Mobbin](https://mobbin.com/explore/screens/f3f67643-02a7-49c9-a337-66eaf46c896b) | Let the active work surface lead the hierarchy. |
| [Linear empty inbox, Mobbin](https://mobbin.com/explore/screens/db497da7-0b3c-4f6b-bf78-f355b2147dec) | Keep the empty message short and give it room. |
| [Dropbox Dash file flow, Mobbin](https://mobbin.com/explore/screens/083141d6-16d2-4277-92c5-d482c47fd312) | Put the file identity first. Keep secondary information close to it. |
| [DocuSign upload and sign flow, Page Flows](https://pageflows.com/desktop/docusign/) | Keep the operation that completes the step separate from the document body. |

Counsel’s ledger is a software workspace for reading agreements and recording risk decisions. Source Serif 4 carries the workspace typography. Cool slate groups surfaces, and cobalt identifies actions, selection and evidence. The single strong pairing is clause wording alongside its rationale. The first sketch put four totals across the top. The revision put the register first and moved those totals into the trend column so the first screen shows actual work.

```text
Contracts                                Upload contract
Review queue and filters     | Workspace totals
Contract / Status / Score    | Risk distribution
Contract / Status / Score    | Risk over time

Contract name                            Export report
Clause index  | Finding / Document / Chat / Comparison
              | Clause title                   Score
              | Original wording | Rationale and decision
```

On phones, the register precedes the trend column and the reading panes stack. The report action remains associated with the contract name.

## Review and rules

The review used the original better-interface and Impeccable sources from the archive. The review covered accessibility, layout, writing, typography, color, controls and motion. The code review also covered the existing React and Tailwind conventions.

| Priority | Surface | Finding and change |
| --- | --- | --- |
| P2 | Finding, `apps/web/src/index.css` | Impeccable identified the bordered source inset as a nested card. The reading surface now uses a flat tint. |
| P2 | Contract detail, `apps/web/src/pages/contract-view.tsx` | Comparison status could squeeze the risk filter. The filter now keeps a minimum width and wraps. |
| P2 | Contract detail, `apps/web/src/pages/contract-view.tsx` | The phone shortcut to the reading pane sat below the index. It now follows the index heading. |
| P2 | Dashboard, `apps/web/src/index.css` | The phone queue count competed with Refresh. It now sits below the queue heading. |
| P2 | Findings and register | Capitalization styled the whole risk phrase as a title. Risk phrases now use sentence case. |
| P3 | Dashboard trend | Phones place trends below the contract queue. That keeps the same reading order and preserves the primary task. |

| Skill | Application and exceptions |
| --- | --- |
| Uizze | One cobalt accent, one cool slate family, Lucide, corner scale 0/8/16 px. Removed a nested card and kept empty, error and retry states actionable. Risk colors encode stored severity. |
| Hallmark | Tokenized theme and typography, source stamp, viewport clipping, centered max width, balance and wrap on display headings, keyboard focus, reduced motion, flat action color and regular sentence-case labels. The React application relies on scripting for authenticated data and supplies a visible no-script message. Existing user contracts can exceed the approximate 80-word guideline. |
| Anthropic and boraoztunc frontend design | Used the contract and its finding as real material, limited the palette and documented the layout before editing. Kept depth functional. Removed decorative treatment from the reading pane and left the workspace still. |
| Original better skills and Emil | Reused native controls and existing buttons, exposed names for icon controls, kept press scale at 0.97 and motion short, preserved tabular figures and reduced motion, and reviewed each workspace view. No new popovers or motion sequences. |
| Vercel and stop-slop | Kept semantic controls, meaningful focus, labeled search and filters, URL-driven selection, existing Intl output and stable action labels. Used short sentence-case UI copy with no new em dashes. |
| UI UX Pro Max | Stored a product-specific master and dashboard and review overrides. The supplied archive contained the workflow text without the Python generator, so the master and overrides were composed from the brief and repository. |
| Taste | Checked the software workspace in Chromium at 390, 768, 1024 and 1440 px. Marketing-specific hero heights, stock imagery, and looping or scroll-driven effects do not serve this workspace. |
| Impeccable | Critiqued hierarchy and audited responsive, theme, accessibility and control integrity by view. Ran the original detector against built assets and the authenticated browser surfaces. Final polish followed the review. |
| UI Skills | Requested `baseline-ui` from the registry. The CLI reported a fetch failure, so the canonical copy from the supplied archive guided controls, focus, motion and empty states. |
| Interface Design | Stored the system in `.interface-design/system.md`. Applied the design-review and design-deslop guidance to the workspace and diff. |
| Excluded | ThinkUI and Stitch are unconfigured. Archify and diagram-design have no diagram scope. Frontend slides, website cloning and Scroll World are outside this round. Unslop was unavailable. |

Uizze count order is accent hues, off-scale radii, emoji icons, gradients, action label variants, glass surfaces and mixed grey families.

| View | Count |
| --- | --- |
| Dashboard and contract register | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Risk distribution and trend | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Finding | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Document | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Comparison | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Chat | 1 / 0 / 0 / 0 / 0 / 0 / 0 |
| Report export control | 1 / 0 / 0 / 0 / 0 / 0 / 0 |

No scoring, risk thresholds, review logic, analytics, authentication or report generation changed. The screenshots use the existing browser sample fixtures. They contain no customer data.

## Verification

| Command | Result |
| --- | --- |
| `npm test --workspace=apps/web` | 51 passed. The score test still verifies bounded scores and missing invalid values. |
| `VITE_SUPABASE_URL=https://dummy.supabase.co VITE_SUPABASE_ANON_KEY=synthetic-anon VITE_API_URL=http://127.0.0.1:9462 VITE_WS_URL=ws://127.0.0.1:9462/ws npm run build --workspace=apps/web` | Passed. These values connect only to the browser fixture harness. |
| `npm run build:api && npm run test:security` | Passed. 188 tests passed. |
| `.venv/bin/python -m pytest tests -q` in `apps/ml-service` | 27 tests and 63 subtests passed. Starlette emitted a test-client deprecation warning. |
| `npm run test:scripts` | 3 passed. |
| `npm run shots -- before apps/web/dist /workspace/work/auditmind-before` | Captured the baseline. A temporary copy added Document and the missing tablet and mobile view captures. |
| `npm run shots -- after apps/web/dist /workspace/work/auditmind-after` | The harness checks axe, viewport overflow, keyboard clause navigation, filter state, comparison, chat, upload and Markdown export. The release run reused the same workspace harness with CDP detection added in a temporary copy. |
| `IMPECCABLE_HOME=/workspace/work/impeccable sh /workspace/design-skills-2026-11-29/sources/impeccable/scripts/impeccable detect apps/web/dist` | No findings in the built assets. |
| `node scripts/.ledger-detect.mjs after apps/web/dist /workspace/work/auditmind-after` | The temporary harness ran the original detector with `detect --cdp 9781 --json` against the authenticated Dashboard, Finding, Document, Comparison and Chat. Each returned zero findings. |
| `CHROME_PATH=/workspace/work/chromium-hallmark HALLMARK_PUPPETEER=/workspace/work/hallmark-deps node /workspace/design-skills-2026-11-29/sources/hallmark/scripts/sloplint.mjs apps/web/dist --render` | Chromium policy blocked the `file:` URL. The compiled CSS passed the static floor. |
| `CHROME_PATH=/workspace/work/chromium-hallmark HALLMARK_PUPPETEER=/workspace/work/hallmark-deps node /workspace/design-skills-2026-11-29/sources/hallmark/scripts/sloplint.mjs apps/web/dist/assets/index-*.css --render --scope app --url http://127.0.0.1:4179/login` | HTTP render succeeded with zero FAIL and zero REFLEX. One existing warning identifies a border and shadow on the public landing sample. The authenticated Playwright and CDP checks supply the workspace evidence because Hallmark starts its own browser. |

The original browser test selected an action named “Clear.” The selector now uses “Clear filters” to match the updated copy. The original web score test needed no change. The screenshot server now reads each asset before writing response headers, so an asset-read failure can return an error without attempting to set headers twice.

[Before and after screenshots](screenshots/) include the dashboard, Finding, Document, Comparison and Chat at 1440, 768 and 390 px. The dashboard captures the register and trends together. Finding includes the report export control. Separate after captures show the dashboard and review loading, empty and error states. Retry behavior runs in the harness.

The release fixture run passed 38 axe and viewport checks. It also captured the 375 and 1024 px layouts for responsive review. The reports and screenshots describe fixture behavior. They do not assert a production account test.

## Screen critique and audit

| View | Hierarchy and integrity | Evidence |
| --- | --- | --- |
| Dashboard and contract list | The register opens the workspace. File name, status, score and next action remain together. Empty and error cases explain what the reviewer can do. | Desktop and phone captures, axe, filter search and retry |
| Trend and distribution | Monthly scores share a fixed 0–100 axis. Bucket text and counts carry the meaning of the bars. The monthly disclosure provides the values independently of the chart. | Dashboard captures, axe, source review |
| Finding | The original clause and its marked terms lead. Rationale and review decisions share the desktop reading pane. The phone shortcut skips the index when the reader wants the finding. | Three widths, dark capture, axe, decision validation and retry |
| Document | Clause order remains intact. The selected clause keeps a visible marker, and the anchor and finding controls preserve the path back. | Three widths, axe, anchor and return to Finding |
| Comparison | Two actual clauses fill the columns. They stack when the reading width is constrained. Each retains its number, source and risk explanation. | Three widths, axe, two-clause selection |
| Chat | Author labels distinguish transcript entries. Connection feedback and Reconnect stay beside the message form. | Three widths, axe, fixture send and response |
| Report export | The control keeps the same name and announces completion beside it. The review must have clause results before export becomes available. | Download event, Markdown contents, review captures |

The better-interface review found and resolved the ranked layout, writing and control issues above. It reused the existing inline deletion confirmation rather than adding a new dialog workflow. Interface Design’s diff review found no remaining token drift in the changed workspace controls. The asset scanner does not perform layout checks on minified JavaScript, so the authenticated Chrome scans provide that evidence. No customer or production data was used.
