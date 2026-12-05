# qLDPC CoDesign Explorer

[Open the deployed prototype](https://qldpc-codesign-explorer.vercel.app)

qLDPC CoDesign Explorer is an interactive prototype for learning how a quantum error-correcting code detects errors and how different decoders correct them. It guides the learner through five stages: **Configure → Inject → Observe → Decode → Results**.

In Configure, the learner reviews the available code and sets an error probability. In Inject, they choose an error pattern or generate one with a seed. Observe shows which checks detect that error. Decode shows the proposed correction and whether the logical information is preserved. Results compares two decoders on the same sampled errors and lets the learner reopen interesting cases.

## Run the prototype

You need Python 3.11 or newer, Node.js 22 or newer, and npm 10 or newer. On Windows, open PowerShell in the repository root and run:

```powershell
.\start.ps1 -Install
```

This installs the dependencies and starts the frontend and backend. Open **http://127.0.0.1:5173** if the browser does not open automatically. On later runs, use `.\start.ps1`. The backend runs at **http://127.0.0.1:8000**. If PowerShell blocks scripts, run `powershell -NoProfile -ExecutionPolicy Bypass -File .\start.ps1 -Install` instead.

To try the complete workflow, configure the code, inject an error, inspect its syndrome in Observe, inspect a correction in Decode, and run a small comparison in Results. The same saved error can be inspected with either decoder.

## Code structure

| Path | What it contains |
| --- | --- |
| [`frontend/src/components/`](frontend/src/components/) | Screens and interface components for the five stages. |
| [`frontend/src/state/`](frontend/src/state/) | Saved configuration and workflow state. |
| [`frontend/src/api/`](frontend/src/api/) | Calls from the interface to the backend. |
| [`frontend/src/App.tsx`](frontend/src/App.tsx) | Main application and stage navigation. |
| [`backend/app/api/`](backend/app/api/) | FastAPI routes used by the interface. |
| [`backend/app/codes/`](backend/app/codes/) | Code construction and registry. |
| [`backend/app/core/`](backend/app/core/) | Error injection, syndrome calculation, correction checks, and binary arithmetic. |
| [`backend/app/decoders/`](backend/app/decoders/) | Exact minimum-weight CSS and BP+OSD decoders. |
| [`backend/app/experiments/`](backend/app/experiments/) | Repeated trials, saved runs, statistics, and exports. |
| [`backend/tests/`](backend/tests/) and [`frontend/e2e/`](frontend/e2e/) | Backend and browser workflow tests. |
| [`report/`](report/) | Research report, figures, and evaluation evidence. |
| [`docs/`](docs/) | Design, implementation, and deployment notes. |

The frontend uses React and TypeScript. The backend uses Python and FastAPI. The backend entry point is [`backend/app/main.py`](backend/app/main.py). The Windows launcher is [`start.ps1`](start.ps1).

## Checks

Run the backend tests from the repository root:

```powershell
cd backend
.\.venv\Scripts\python -m pytest
```

Run the frontend checks from the repository root in a separate terminal:

```powershell
cd frontend
npm run check
npm test
```

For browser workflow tests, run `npx playwright install chromium` and then `npm run test:e2e` from `frontend/`.

## Report and project scope

The [report PDF](output/pdf/qldpc_codesign_explorer_report.pdf), [LaTeX source](report/qldpc_codesign_explorer_report.tex), and [evaluation evidence](report/evaluation/) are included in this repository. The report describes the design, software checks, decoder comparison, and Nielsen heuristic evaluation.

The current prototype uses one small hypergraph-product code, `[[13,1,3]]`, with independent depolarizing errors and perfect syndrome measurements. It compares exact minimum-weight CSS decoding with BP+OSD. The decoder results describe this prototype and are not a claim about larger codes or hardware performance.

To rebuild the report PDF, run `powershell -NoProfile -ExecutionPolicy Bypass -File report/build.ps1` from the repository root. Add `-Watch` to rebuild it after each saved LaTeX change.
