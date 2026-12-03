# Nielsen heuristic inspection

Date: December 3, 2026. Scope: local working version of qLDPC CoDesign Explorer.

This is an AI-assisted inspection of the implementation, rendered browser screenshots, and automated task scenarios. It is not an independent expert panel or a participant study. No task completion rates, participant comments, or learning gains were collected. The framework is [Nielsen's ten usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) (accessed December 3, 2026).

The inspection followed Configure, manual injection, check tracing, decoding, paired Results, saved-failure replay, input correction, and interrupted polling. Desktop Results and mobile Observe screenshots were visually inspected. Browser checks cover 1440 x 1000 desktop and 390 x 844 mobile viewports. Source inspection also covered seeded injection and configuration invalidation.

Priority is provisional: 0 = no issue identified in the inspected task, 1 = minor friction, 2 = a potentially substantial obstacle to a beginner. These are inspection judgments, not measured frequency or a validated usability score. An unobserved problem is not evidence of universal compliance.

| Heuristic | Observed evidence | Issue and proposed response | Priority |
| --- | --- | --- | --- |
| 1. Visibility of system status | `WorkflowRail.tsx` exposes stage states and `aria-current`; `ResultsWorkspace.tsx` exposes trial progress, completion, stopping, and retry messages. Browser scenarios verify completion and interrupted polling. | No blocking status issue identified in these scenarios. Timing expectations for long runs still need observation with learners. | 0 |
| 2. Match between system and the real world | Error tools explain X as bit flip and Z as phase flip; Observe connects parity to labelled qubits; Decode distinguishes preserved information from logical failure. | CSS, BP+OSD, stabilizer, and Wilson intervals still require prior knowledge. Add short definitions beside first use and worked examples. | 2 |
| 3. User control and freedom | Back, Change errors, Erase, Clear all, Stop experiment, and Return to saved results offer exits. Cancellation retains complete pairs and exportable results. | Clear all and changing setup have no general undo history. Add undo for destructive edits or a recoverable draft. | 1 |
| 4. Consistency and standards | Stage names, Q1-based qubit labels, X/Y/Z symbols, decoder controls, and text outcome labels are reused across stages. Native buttons and form controls support keyboard activation. | No conflicting naming identified in the inspected path; other browsers and assistive technologies were not assessed. | 0 |
| 5. Error prevention | Saving gates later stages; configuration and injection edits invalidate dependent results. Batch preview rejects invalid lists, including duplicates and descending values. | Invalid lists disable Start but show the generic prompt 'Check probabilities and trial count'. Show the specific reason beside the field before submission. | 2 |
| 6. Recognition rather than recall | The error pattern remains visible, selected checks identify their support, and failures reopen with original settings. | No additional recall barrier identified for the tested manual path. Long-session use has not been observed. | 0 |
| 7. Flexibility and efficiency of use | Manual and seeded errors, decoder switching on the same error, saved runs, and JSON/CSV exports support different workflows. A Tab/Enter scenario traverses the manual path. | No shortcut to ready-made teaching examples; add presets for stabilizer success and silent logical failure. | 1 |
| 8. Aesthetic and minimalist design | Technical details and failure examples can be collapsed; the existing working-tree change shows at most two failures per decoder while exports retain the full saved data. | Results and mobile Observe remain long pages with several panels. Consider a compact overview and optional detailed explanations, then test discoverability. | 2 |
| 9. Help users recognize, diagnose, and recover from errors | Connection loss produces an alert with automatic retry; code/decoder loading provides retry actions; interrupted runs can be stopped and exported. | The generic invalid-list feedback also weakens diagnosis (same issue as heuristic 5; do not double-count). Identify the invalid value or ordering rule. | 2 |
| 10. Help and documentation | Stage introductions, parity explanations, residual explanations, model assumptions, and a developer README provide context. | No searchable learner glossary or guided exercise sequence. Add task-based help for predicting a syndrome and explaining a logical failure. | 2 |

The main follow-ups are terminology help, specific validation feedback, and managing information density. Undo and example presets are lower-priority improvements. These recommendations remain open; the evaluation does not claim they have been implemented or tested with learners.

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
