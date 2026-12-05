"""Recreate Figure 4 from the saved paired decoder experiment."""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter


report_dir = Path(__file__).resolve().parent
run = json.loads((report_dir / "evaluation/paired-experiment.json").read_text())[
    "primary_run"
]

fig, ax = plt.subplots(figsize=(7.4, 3.9), layout="constrained")
for label, points, color, marker, offset in [
    ("Exact CSS", run["points"], "#1e5a78", "o", -0.0011),
    ("BP+OSD", run["comparison"]["points"], "#b05b1e", "s", 0.0011),
]:
    x = [point["probability"] + offset for point in points]
    y = [point["logical_error_rate"] for point in points]
    low = [point["logical_error_rate"] - point["confidence_interval"][0] for point in points]
    high = [point["confidence_interval"][1] - point["logical_error_rate"] for point in points]
    ax.errorbar(
        x, y, yerr=[low, high], label=label, color=color, marker=marker,
        markersize=5, linewidth=1.8, capsize=3, capthick=1.3,
    )

ax.set(xlabel="Physical error probability", ylabel="Logical-error rate", xlim=(0, 0.16), ylim=(0, 0.32))
ax.set_xticks([0.01, 0.03, 0.05, 0.10, 0.15])
ax.yaxis.set_major_formatter(PercentFormatter(1, decimals=0))
ax.grid(axis="y", color="#dce3e8", linewidth=0.8)
ax.set_axisbelow(True)
ax.legend(frameon=False, loc="upper left")
ax.spines[["top", "right"]].set_visible(False)
fig.savefig(report_dir / "figures/decoder-results-plot.png", dpi=220)
plt.close(fig)
