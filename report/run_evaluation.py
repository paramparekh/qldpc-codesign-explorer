"""Run the report's small paired experiment using the application's backend.

From the project root:
  backend/.venv/Scripts/python report/run_evaluation.py
The output is kept separate from the application's experiment database.
"""
import csv
import hashlib
import json
import platform
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backend'))

from app.codes.registry import HGP_REP3
from app.decoders import get_decoder
from app.experiments.runner import SimulationConfig, run_simulation

OUT = ROOT / 'report' / 'evaluation'
OUT.mkdir(parents=True, exist_ok=True)
config = SimulationConfig((0.01, 0.03, 0.05, 0.10, 0.15), 1000, 42)
primary = get_decoder('exact-css-min-weight-v1')
comparison = get_decoder('bp-osd-css-v1')

def progress(done, total, probability, point_done):
    if point_done == config.trials_per_probability:
        print(f'p={probability}: {done}/{total} shared trials', flush=True)

first = run_simulation(HGP_REP3, primary, config,
                       comparison_decoder=comparison, on_progress=progress)
repeat = run_simulation(HGP_REP3, primary, config,
                        comparison_decoder=comparison)

def deterministic(value):
    if isinstance(value, dict):
        return {k: deterministic(v) for k, v in value.items()
                if k not in ('runtime_seconds', 'average_decode_time_ms')}
    if isinstance(value, (list, tuple)):
        return [deterministic(v) for v in value]
    return value

assert deterministic(first.as_dict()) == deterministic(repeat.as_dict())

def safe_seeds(value):
    if isinstance(value, dict):
        return {k: str(v) if k in ('batch_seed', 'trial_seed') else safe_seeds(v)
                for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [safe_seeds(v) for v in value]
    return value

metadata = {
    'evaluation_date': '2026-11-27',
    'python_version': platform.python_version(),
    'platform': platform.platform(),
    'base_commit': subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=ROOT, text=True).strip(),
    'note': 'Local working tree; backend hashes identify the evaluated scientific implementation.',
    'backend_sha256': {
        str(p.relative_to(ROOT)).replace('\\', '/'): hashlib.sha256(p.read_bytes()).hexdigest()
        for p in sorted((ROOT / 'backend' / 'app').rglob('*.py'))
    },
    'repeat_matches_excluding_timing': True,
    'primary_run': safe_seeds(first.as_dict()),
    'repeat_run': safe_seeds(repeat.as_dict()),
}
(OUT / 'paired-experiment.json').write_text(json.dumps(metadata, indent=2), encoding='utf-8')
with (OUT / 'paired-summary.csv').open('w', newline='', encoding='utf-8') as handle:
    writer = csv.writer(handle)
    writer.writerow(['p', 'trials', 'exact_failures', 'exact_rate', 'exact_ci_low', 'exact_ci_high',
                     'bposd_failures', 'bposd_rate', 'bposd_ci_low', 'bposd_ci_high',
                     'both_succeed', 'exact_only_succeeds', 'bposd_only_succeeds', 'both_fail'])
    for a, b, paired in zip(first.points, first.comparison.points, first.paired_outcomes):
        row = [a.probability, a.trials_completed, a.logical_failures, a.logical_error_rate,
               *a.confidence_interval, b.logical_failures, b.logical_error_rate, *b.confidence_interval,
               paired.both_succeed, paired.primary_only_succeeds,
               paired.comparison_only_succeeds, paired.both_fail]
        writer.writerow(row)
        print(row, flush=True)
print('Repeat matched all non-timing results. Outputs:', OUT, flush=True)
