"""Cache Spanish product queries for review, one every seven seconds."""

import json
import subprocess
import sys
import time
from pathlib import Path

terms = json.loads(Path("data/selection.json").read_text())
Path(sys.argv[1]).mkdir(exist_ok=True, parents=True)
if __name__ == "__main__":
    for term in terms:
        if term.startswith("world-"):
            continue
        path = Path(sys.argv[1]) / (term + ".json")
        if path.exists():
            continue
        subprocess.run(
            [
                "curl",
                "-fsSG",
                "--max-time",
                "20",
                "-A",
                "MiDieta/2.0 (github.com/FranOO1/misApps)",
                "https://search.openfoodfacts.org/search",
                "--data-urlencode",
                f'q=countries:"en:spain" AND ({term})',
                "--data",
                "langs=es&page_size=30&fields=code,product_name,product_name_es,brands,nutriments,image_front_small_url,quantity",
                "-o",
                str(path),
            ],
            check=True,
        )
        time.sleep(7)
        # Broader search for terms with insufficient Spanish-market metadata.
if __name__ == "__main__":
    for term in ["sumac", "zaatar", "chorizo curado", "yogur griego"]:
        path = Path(sys.argv[1]) / ("world-" + term + ".json")
        if not path.exists():
            subprocess.run(
                [
                    "curl",
                    "-fsSG",
                    "-A",
                    "MiDieta/2.0 (github.com/FranOO1/misApps)",
                    "https://search.openfoodfacts.org/search",
                    "--data-urlencode",
                    f"q={term}",
                    "--data",
                    "langs=es&page_size=40&fields=code,product_name,product_name_es,brands,nutriments,image_front_small_url,quantity",
                    "-o",
                    str(path),
                ],
                check=True,
            )
            time.sleep(7)
