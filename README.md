# Campus Trace · Independent QA

[![Screening contract](https://github.com/DirkLackut/campus-trace-qa/actions/workflows/qa.yml/badge.svg)](https://github.com/DirkLackut/campus-trace-qa/actions/workflows/qa.yml)

The independent test contract and regression suite for **[Campus Trace / Traza Campus](https://github.com/DirkLackut/campus-trace)**, an internship-screening demonstration built with UiPath Maestro Automate.

This repository checks that every fictional candidate keeps one result, that source quotes support the recorded evidence, and that PDF review, recovery and the contextual assistant follow the specified rules. It has its own Git history and reference data; it is a separate repository, not a product submodule.

**Recorded integrated result: 23 passed, 0 failed, 0 skipped with the product present.** The application and QA delivery are integrated into `main` in their respective repositories.

[Product README and demos](https://github.com/DirkLackut/campus-trace#readme) · [Product setup guide](https://github.com/DirkLackut/campus-trace/blob/main/docs/getting-started.md) · [Verification record](VERIFICACION.md)

## Choose what to run

| Mode | Requirements | What it establishes |
|---|---|---|
| **Independent contract** | This repository and Node.js 22+. No npm dependencies. | Identifier integrity, supported states and literal source-quote validation. |
| **Integrated suite** | Product checkout, its npm dependencies, and QA nested inside it. Node.js 22.13+ for the product's PDF dependency. | Product scripts, sample navigation logic, PDF extraction, HTTP/Excel and controlled-provider assistant behavior. |
| **Browser checks** | Integrated layout plus Chrome/Chromium; recorded checks used Windows. | Actual browser rendering and interaction using a controlled provider. |
| **Saved output or trace checks** | An output JSON, or a trace plus the product Flow. | The documented evidence contract; this does not start a Cloud run. |

## Run the full integrated suite

Start from the directory where you want to keep the product:

```powershell
git clone https://github.com/DirkLackut/campus-trace.git
cd campus-trace
npm ci
git clone https://github.com/DirkLackut/campus-trace-qa.git campus-trace-qa
npm test --prefix campus-trace-qa
```

Expected layout:

```text
campus-trace/
├── package.json
├── node_modules/              Product dependencies installed with npm ci
├── servidor.cjs
├── diseno/
├── PreseleccionSolution/
└── campus-trace-qa/           This repository
    ├── contrato.cjs
    ├── referencia.json
    ├── test/
    └── package.json
```

You do not need to start `npm start` or sign in to UiPath for `npm test`: the HTTP tests start temporary local servers, and agent responses are controlled fixtures. They do not spend UiPath quota.

If the product is already cloned, run the last two commands from its root. If QA is already present, do not clone it again; run the test command. A Download ZIP copy works when extracted into the same layout, with the QA directory named `campus-trace-qa`.

Installing only QA is not enough for the integrated checks. When product files are absent, the affected tests explicitly report **skipped**. When the product exists but its dependencies are missing, install them in the product with `npm ci`; a broken installation must not be mistaken for independent-contract coverage.

A fresh isolated-copy check reported **6 passed, 0 failed, 17 skipped**; the same suite with the product present reported **23 passed, 0 failed, 0 skipped**. The distinction is recorded in [VERIFICACION.md](VERIFICACION.md).

## Run only the independent contract

```powershell
git clone https://github.com/DirkLackut/campus-trace-qa.git
cd campus-trace-qa
node --test test/contrato.test.cjs
```

This is also the command run by [GitHub Actions](.github/workflows/qa.yml) on push and pull request, using Node.js 24. A green **contrato** check covers these independent tests, not all 23 integrated tests, browser behavior or a real UiPath execution.

## What the integrated suite covers

| Requirements | Checks |
|---|---|
| RF-01 / RF-06 | Duplicate or missing input IDs; unexpected or repeated output IDs; one outcome per candidate. |
| RF-03 / RF-04 / RF-05 | Literal quotes, SQL evidence, academic precedence, threshold cases and retained reasons. |
| RF-07 | Preserve valid results, retry only missing IDs, save idempotently, block incomplete closure and associate retried trace entries by candidate ID. |
| RF-08 / RF-09 / RF-11 | Sample navigation, record follow-up, error recovery and consistent Spanish/English fictional résumés. |
| RF-12 / RF-13 / RF-14 | PDF text and academic fields, source-backed confirmation, stale revisions, document rejection and Excel export. |
| RF-15 | Required contextual-scope signal, controlled out-of-scope response, verified sources and document-history isolation. |

The complete acceptance criteria live in the [product specification](https://github.com/DirkLackut/campus-trace/blob/main/specs/001-preseleccion/spec.md). Spanish test titles retain their RF identifiers to match that specification.

## Check a saved screening result

From this QA directory, with the product in the layout above:

```powershell
npm run verificar -- ../docs/evidencia/lote-video-real.json
```

The input format is an object containing `entrada` and `salida` arrays. The validator rejects missing, duplicate or unexpected IDs, unsupported outcomes and shortlisted evidence that is absent from the source summary. Decision expectations are checked separately against `referencia.json`.

The saved real batch has ten IDs and the expected **6 shortlisted / 2 for review / 2 outside criteria** balance. The validator does not prove the semantic relevance of a quote or accuracy on arbitrary résumés.

For a trace exported from the supported sequential sample Flow:

```powershell
npm run verificar:traza -- path/to/trace.json
```

`adaptar-traza.cjs` associates agent output with the candidate ID from its input, reconstructs outcomes using the product's Flow scripts and compares them with the reference. It is not a direct export of ScriptTask outputs. The original traces can contain execution/account identifiers and remain outside the public repository.

## Optional browser checks and watch mode

From the product root:

```powershell
node campus-trace-qa/navegador.cjs
```

The browser script starts a temporary headless Chrome profile. Its default path is `C:/Program Files/Google/Chrome/Application/chrome.exe`; use `CAMPUS_BROWSER` for another Chromium executable. Recorded checks cover English/Spanish, keyboard interaction and 390/1280 px widths. Browser checks use a controlled provider and do not call UiPath.

From QA, `npm run vigilar` watches the product's `../diseno` directory, tests, contract and reference file during development. `CAMPUS_DISENO` can require a specific design directory for the sample-navigation tests; it does not relocate every product-dependent import.

## Evidence boundaries

Real UiPath runs, full PDF analyses, manual review and demonstration videos are recorded in the [product evidence](https://github.com/DirkLackut/campus-trace/blob/main/docs/evidencia-maestro.md) and [PDF/assistant report](https://github.com/DirkLackut/campus-trace/blob/main/docs/pdf-asistente.md). Local automated tests and the independent CI contract complement that evidence. They do not establish unlimited quota, arbitrary-document accuracy, persistence across canceled instances or production readiness.

Project development: [Dirk Donley Martinez Lackut](https://github.com/DirkLackut). The project overview, design studies and participation record remain in the [product repository](https://github.com/DirkLackut/campus-trace#development-and-participation).
