# Nielsen heuristic inspection and improvements

## Current status: December 5, 2026

The interface changes below are implemented. Verification used the current local app, the real API, frontend tests, and browser screenshots. This is an AI-assisted inspection and implementation check, not a participant study or independent expert panel. The earlier inspection is retained below as a historical record; its open recommendations are superseded by this status table.

| Heuristic | Current behavior and verification |
| --- | --- |
| 1. Visibility of system status | Existing stage, save, progress, completion, and connection messages retained. Keyboard workflow and connection-recovery scenarios passed. |
| 2. Match with the real world | CSS is defined beside code checks. CSS and BP+OSD are explained beside decoder selection. Searchable terms include syndrome, parity, residual, stabilizer, and Wilson interval. |
| 3. User control and freedom | Undo error edit restores up to 50 manual edits in the current editing session, including Clear all and preset replacement. Undo setup changes restores the last saved setup and saved workflow before saving a replacement. Browser checks restored a cleared pattern and a saved setup; saving a new setup correctly cleared stale outcomes. Undo is not a persistent cross-session history. |
| 4. Consistency and standards | New controls reuse button styles and native inputs/disclosures. The Tab/Enter workflow passed after the changes. |
| 5. Error prevention | Batch probabilities, trial count, and seed have specific inline messages and aria-invalid state. Invalid fields disable Start. Browser checks cover eight invalid probability cases, an empty seed, an invalid trial count, and recovery. |
| 6. Recognition rather than recall | Check tracing, visible saved errors, and saved-failure replay remain. Searchable help and examples are available in every stage. Existing replay scenarios passed. |
| 7. Flexibility and efficiency | Single error, Stabilizer success, and Logical failure presets select the exact decoder and the intended X-error patterns. All three outcomes were verified in the browser. |
| 8. Aesthetic and minimalist design | Observe summary and Continue now precede detailed checks in DOM order. Only signal checks are shown initially; either group can reveal quiet checks. Results values and comparisons use collapsed disclosures. Narrow viewport checks passed; mobile Observe and desktop Results screenshots were visually inspected. |
| 9. Error diagnosis and recovery | Specific field messages replace generic validation feedback. Correcting fields enables a completed run. Connection retry, stop, and export checks passed. This is the same input issue as heuristic 5, not an extra independent defect. |
| 10. Help and documentation | A collapsed help panel provides 13 searchable terms and three guided prediction/explanation tasks. Matching and empty searches, preset loading, and outcomes were checked. Learner comprehension has not been measured. |

### Verification and limits

- `npm run build`: passed (TypeScript and production build).
- `npm test`: 15 frontend tests passed.
- Browser suite: eight scenarios now exist. Seven passed in the first full run. The new learner-help scenario initially failed because an em dash in its expected text had been encoded as a question mark. The test string was corrected using a Unicode escape; the targeted rerun passed. A subsequent full run reached all eight scenarios without reporting a failure, then stalled during cleanup. The app behavior was unchanged by the test correction.
- The browser invocations remained running during teardown and were interrupted with Ctrl+C. These are passed scenario results, not clean full-run process exits. No test time or usability performance claim is drawn from the runner.
- Screenshots and source hashes are retained in `heuristic-2026-12-05/`. The opening-page report figure was refreshed from the current app.
- The 50 backend tests and dependency check remain the December 3 evidence. Backend/scientific code was not changed or retested here. The 5,000-pair research experiment was not rerun or expanded.
- Implementation checks do not demonstrate that learners can find every control or understand every explanation. User testing, other browsers, screen readers, and a full accessibility audit remain separate work.

## Historical inspection: December 3-4, 2026

Initial inspection: December 3, 2026. Repeated inspection: December 4, 2026. Scope: local working version of qLDPC CoDesign Explorer.

This is an AI-assisted inspection of the implementation, rendered browser screenshots, and automated task scenarios. It is not an independent expert panel or a participant study. No task completion rates, participant comments, or learning gains were collected. The framework is [Nielsen's ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (checked again December 4, 2026).

The inspection followed Configure, manual injection, check tracing, decoding, paired Results, saved-failure replay, input correction, and interrupted polling. On December 4, desktop Decode and Results and mobile Observe screenshots were visually inspected after rerunning all six browser scenarios. All six passed. These are repeated checks, not six additional unique tests. Browser checks cover 1440 x 1000 desktop and 390 x 844 mobile viewports. Source inspection also covered seeded injection and configuration invalidation.

Priority is provisional: 0 = no issue identified in the inspected task, 1 = minor friction, 2 = a potentially substantial obstacle to a beginner. This is a project-specific priority scale, not Nielsen's severity scale. These are inspection judgments, not measured frequency or a validated usability score. An unobserved problem is not evidence of universal compliance.

| Heuristic | Observed evidence | Issue and proposed response | Priority |
| --- | --- | --- | --- |
| 1. Visibility of system status | `WorkflowRail.tsx` exposes stage states and `aria-current`; `ResultsWorkspace.tsx` exposes trial progress, completion, stopping, and retry messages. Browser scenarios verify completion and interrupted polling. | No blocking status issue identified in these scenarios. Timing expectations for long runs still need observation with learners. | 0 |
| 2. Match between system and the real world | Error tools explain X as bit flip and Z as phase flip; Observe connects parity to labelled qubits; Decode distinguishes preserved information from logical failure. | CSS is not defined in plain language at its first use. BP+OSD and stabilizers are explained in Decode, and Wilson intervals are described as uncertainty in Results; the previous finding overstated the absence of help. Put definitions beside first use and provide a worked example. | 2 |
| 3. User control and freedom | Back, Change errors, Erase, Clear all, Stop experiment, and Return to saved results offer exits. Cancellation retains complete pairs and exportable results. | Clear all and changing setup have no general undo history. Add undo for destructive edits or a recoverable draft. | 1 |
| 4. Consistency and standards | Stage names, Q1-based qubit labels, X/Y/Z symbols, decoder controls, and text outcome labels are reused across stages. Native buttons and form controls support keyboard activation. | No conflicting naming identified in the inspected path; other browsers and assistive technologies were not assessed. | 0 |
| 5. Error prevention | Saving gates later stages; configuration and injection edits invalidate dependent results. Batch preview rejects invalid lists, including duplicates and descending values. | Invalid lists disable Start but show the generic prompt 'Check probabilities and trial count'. Show the specific reason beside the field before submission. | 2 |
| 6. Recognition rather than recall | The error pattern remains visible, selected checks identify their support, and failures reopen with original settings. | No additional recall barrier identified for the tested manual path. Long-session use has not been observed. | 0 |
| 7. Flexibility and efficiency of use | Manual and seeded errors, decoder switching on the same error, saved runs, and JSON/CSV exports support different workflows. A Tab/Enter scenario traverses the manual path. | No shortcut to ready-made teaching examples; add presets for stabilizer success and silent logical failure. | 1 |
| 8. Aesthetic and minimalist design | Technical details and failure examples can be collapsed; the interface shows at most two failures per decoder while exports retain the full saved data. | Mobile Observe places its summary and Continue button after twelve check cards. Desktop Results stacks a chart, tables, disagreements, and failures. Move the summary closer to the top and make check detail optional; test discoverability before claiming an improvement. | 2 |
| 9. Help users recognize, diagnose, and recover from errors | Connection loss produces an alert with automatic retry; code/decoder loading provides retry actions; interrupted runs can be stopped and exported. | The generic invalid-list feedback also weakens diagnosis (same issue as heuristic 5; do not double-count). Identify the invalid value or ordering rule. | 2 |
| 10. Help and documentation | Stage introductions, parity explanations, residual explanations, model assumptions, and a developer README provide context. | No searchable learner glossary or guided exercise sequence was found in the inspected workflow. Add task-based help for predicting a syndrome and explaining a logical failure. Terminology help overlaps heuristic 2 and is not a separate independent defect. | 2 |

The main follow-ups are terminology help, specific validation feedback, and managing information density. Undo and example presets are lower-priority improvements. These recommendations remain open; the evaluation does not claim they have been implemented or tested with learners.

## December 4 inspection record

All ten rows above were reconsidered against the current implementation and the new browser evidence. Application code was not changed during this evaluation. The report was corrected to describe completed evaluation, existing explanations, and unresolved recommendations accurately. The original test counts and decoder experiment remain historical results.

All six scenarios reported `ok`. The runner then remained active without a final summary and was interrupted after several minutes (exit code 1). The scenario results below passed, but this rerun did not obtain a clean runner exit.

Browser scenarios rerun with Chrome:

1. Tab/Enter navigation through setup, manual injection, check tracing, Decode, and Results: passed.
2. Seven invalid probability-list cases blocked submission; a corrected input completed a one-trial run: passed. The generic validation message remains an issue.
3. All five stages fit a 390 by 844 viewport; changing an error cleared stale results: passed. Width checks do not establish easy navigation or low scrolling effort.
4. Decoder switching, a 180-pair comparison, JSON/CSV downloads, saved-failure replay, and saved-run reopening: passed. This small run supports workflow checking, not a new scientific comparison.
5. Stabilizer-equivalent success and logical failure with zero residual signals: passed.
6. Interrupted polling, retry feedback, stopping, and exporting equal completed pairs: passed.

Evidence retained in `heuristic-2026-12-04/`: `verification.json` records the command, viewports, scenario count, and SHA-256 hashes of relevant source files. `decode-desktop.png`, `results-desktop.png`, and `observe-mobile.png` preserve the screenshots used for visual judgment. The automated scenarios are in `frontend/e2e/workflow.spec.ts`.

The source review covered stage status (`WorkflowRail.tsx`), clearing and seeded injection (`InjectWorkspace.tsx`), reset behavior (`state/configuration.tsx`), outcome explanations (`DecodeWorkspace.tsx`), validation, chart help, saved examples, and recovery (`ResultsWorkspace.tsx`), and code/decoder loading retry controls. Source evidence and browser observations are distinguished in the table: seeded generation and loading-failure retry controls were inspected in source, not separately exercised in this rerun.

No independent expert raters or students took part. Priorities were assigned during this AI-assisted inspection. No frequency, task-time, satisfaction, or learning measurements were collected. The same input-feedback issue appears under heuristics 5 and 9 and should not be counted twice. A priority of zero means no issue was identified within the inspected scope, not that the interface fully satisfies the heuristic.

## Other evaluation coverage and remaining work

| Area | Evidence available | Boundary or next evaluation |
| --- | --- | --- |
| Scientific correctness | Backend suite: HGP parameters, GF(2), all 39 single-qubit Pauli errors, all component syndromes, stabilizer/logical classification. Existing paired experiment includes a deterministic repeat and source hashes. | Not exhaustive over all 13-qubit Pauli patterns; one small code, perfect measurements. Larger codes and circuit noise need separate experiments. |
| Persistence and deployed execution model | `test_serverless_experiments.py` checks resumed batches against uninterrupted simulation, cancellation races, checkpoint-write failure recovery, read-only polling, and exports. Other backend tests check SQLite persistence and paired cancellation. | Local tests do not establish live Vercel Blob durability, permissions, multi-client behavior, or service availability. |
| Interaction and recovery | Frontend tests plus six browser scenarios cover the main workflow, saved runs, exports, disagreements, network recovery, keyboard navigation, invalid-list prevention, mobile layout, and clearing stale outcomes after editing. | Chrome only; no Safari/Firefox matrix, real touch-device study, refresh recovery of unsaved drafts, or multi-tab study. |
| Accessibility | Native controls, text outcome labels, a skip link, and a keyboard-only manual workflow; narrow layout assertions across all stages and completed Results. | This is not a WCAG audit. Screen-reader announcements, contrast, magnification, and accessibility of every control still need assessment. |
| Educational value | No participants enrolled. Heuristic inspection identifies plausible barriers. | Recruit intended learners: predict parity, explain stabilizer success, identify an unfamiliar logical failure; record accuracy before/after, task completion, help requests, and feedback. Obtain any required study approval first. |
| Performance and statistics | Existing experiment records runtime and Wilson intervals, with matched inputs for both decoders. | No load/capacity benchmark, general speed ranking, threshold claim, or inferential paired comparison. Independent seeds are needed for broader scientific claims. |

## Reproduction

From `backend`, run `./.venv/Scripts/python -m pytest` and `./.venv/Scripts/python -m pip check`. From `frontend`, run `npm run build`, `npm test`, and `npm run test:e2e` (set `PLAYWRIGHT_CHANNEL=chrome` on this Windows environment). Browser checks use isolated services and a separate database. Screenshots and traces are generated under ignored `frontend/test-results/`.

The original `software-checks.json` and paired experiment remain historical evidence from November 27. `software-checks-2026-12-03.json` records the new verification separately. The paired experiment was not rerun or counted as new independent data during this inspection.
