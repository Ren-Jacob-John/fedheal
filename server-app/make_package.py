"""Builds fedheal-server.zip from git-tracked (or new, non-ignored) files only, so secrets stay out."""
import subprocess, zipfile
from pathlib import Path
root = Path(__file__).resolve().parent.parent
files = subprocess.check_output(["git", "ls-files", "-co", "--exclude-standard", "server", "server-app", "hospital-node"], cwd=root, text=True).split("\n")
with zipfile.ZipFile(root / "fedheal-server.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for f in files:
        if f and (root / f).is_file() and not f.endswith((".db", ".pyc", ".env", "server.env")):
            z.write(root / f, "fedheal-server/" + f)
