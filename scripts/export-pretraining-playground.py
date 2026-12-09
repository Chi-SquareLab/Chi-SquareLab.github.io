"""Export chart data from saved function-prior predictions; never run inference."""

import argparse
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
ASSETS = SITE / "public/playground/pretraining"


def write_json(path, value):
    path.write_text(json.dumps(value, separators=(",", ":"), allow_nan=False) + "\n")


def rounded(array):
    return np.round(array, 5).tolist()


def export(project):
    ASSETS.mkdir(parents=True, exist_ok=True)
    examples = []
    with np.load(project / "results/figure_data.npz", allow_pickle=False) as data:
        for key in data["datasets"].tolist():
            if not re.fullmatch(r"[a-z0-9_]+", key):
                raise ValueError(f"Invalid example ID: {key!r}")
            title = data[f"{key}_title"].item()
            grid = data[f"{key}_grid"]
            if grid.shape[1] == 2:
                with Image.open(project / "figures" / f"{key}.png") as figure:
                    figure.thumbnail((1600, 1900), Image.Resampling.LANCZOS)
                    figure.save(ASSETS / f"{key}.webp", quality=90)
                continue
            observed = data[f"{key}_y"][:2]  # clean, then the first paired Gaussian draw if present
            truth = data[f"{key}_truth"]
            predictions = data[f"{key}_pred"][:len(observed)]
            if predictions.shape != (len(observed), len(data["models"]), len(data["sizes"]), len(grid)):
                raise ValueError(f"Unexpected prediction shape for {key}")
            shown = np.linspace(0, len(grid) - 1, min(1601, len(grid)), dtype=int)
            write_json(ASSETS / f"{key}.json", {
                "grid": rounded(grid[shown, 0]),
                "truth": rounded(truth[shown]),
                "x": rounded(data[f"{key}_x"][:, 0]),
                "observed": rounded(observed),
                "predictions": rounded(predictions[..., shown]),
                "mae": np.round(np.abs(predictions - truth).mean(axis=-1), 8).tolist(),
                "yDomain": rounded(np.array([min(truth.min(), predictions.min(), observed.min()),
                                              max(truth.max(), predictions.max(), observed.max())])),
            })
            examples.append({"id": key, "title": title, "hasNoise": len(observed) > 1})
        write_json(SITE / "src/data/pretraining-examples.json", {
            "examples": examples,
            "models": data["models"].tolist(),
            "sizes": data["sizes"].tolist(),
            "noiseSigma": data["sigma"].item(),
        })


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", type=Path, help="path to prior/function_prior")
    export(parser.parse_args().project)
