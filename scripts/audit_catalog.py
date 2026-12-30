"""Run the catalog's runtime integrity audit."""
import pathlib
import subprocess
import sys

root = pathlib.Path(__file__).resolve().parent.parent
sys.exit(subprocess.call(["node", "scripts/audit-catalog.cjs"], cwd=root))
