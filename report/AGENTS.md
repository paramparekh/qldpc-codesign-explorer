# Report editing

- The user requests a matching rendered PDF whenever the LaTeX report is updated. Run `./build.ps1` from this directory after every source revision and inspect the rendered PDF before delivery.
- The PDF is written to `../output/pdf/qldpc_codesign_explorer_report.pdf`. The LaTeX source is the canonical report; do not maintain a separately authored PDF.
- The report is complete: abstract, six numbered sections, AI Usage Statement, Acknowledgements, and References. Preserve the user's revisions unless a requested change requires updating them. Use simple language. Keep the abstract aligned with the verified results.
- The evaluation in `evaluation/paired-experiment.json` was actually run using `run_evaluation.py`: 1,000 paired trials at each of five probabilities, seed 42, plus a separate identical repeat for reproducibility. The repeat is not additional independent data. Do not invent a participant study.
- Use direct academic prose consistent with the user's project write-up. Describe implemented capabilities accurately and do not invent participant studies, learning gains, or evaluation results.
- When the full report is requested, include the course-required AI Usage Statement describing actual assistance and verification.
