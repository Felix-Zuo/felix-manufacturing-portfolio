"""Render or package a selection of the reading route's still-life props.

Use a scratch directory beside sky/. Run twice for the same path with
--pack to use the existing images, e.g. after changing a crop.
"""
from pathlib import Path
from PIL import Image
import subprocess as sp
import argparse
import sys

from typecase import pocket, leads, paper
from balance_dial import split

# Pixel dimensions, samples per pixel, pose list and output names.
SHOTS = {
    "tray": (1640, 1480, 52, "0", ["trays"]),
    "stores": (1024, 446, 33, "0", ["stores"]),
    "lineside": (1024, 446, 33, "0", ["lineside"]),
    "dial": (1740, 1740, 41, "0,1", []),
    "waterline": (1120, 374, 48, "0", ["fern"]),
    "folio": (1760, 1488, 48, "0", []),
    "bound": (1760, 1340, 42, "0", []),
    "hold": (1088, 1600, 54, "0", ["hold"]),
    "pocket": (1552, 1456, 54, "1,2,3,4", []),
    "leads": (880, 495, 33, "0:55", []),
    "swatches": (576, 1024, 43, "0", ["swatches"]),
    "platter": (1680, 1456, 44, "1,2", ["turntable", "arm"]),
}


def package(root, kind):
    if kind == "pocket":
        return pocket(root)
    if kind == "leads":
        return leads(root)
    if kind == "dial":
        return split(root)
    if kind in ("folio", "bound"):
        return paper(root, kind)
    dest = Path("public/portfolio/folio/press")
    w, h, _, _, names = SHOTS[kind]
    for i, name in enumerate(names):
        with Image.open(root / f"{kind}-{i:04}.png") as im:
            assert im.size == (w, h), (kind, im.size)
            frame = im.convert("RGB" if kind == "swatches" else "RGBA")
            frame.save(dest / (name+".webp"), quality=94, method=5)


def render(root, kind, device):
    w, h, sampling, poses, _ = SHOTS[kind]
    command = [
        sys.executable, str(Path(__file__).with_name("shoot.py")), kind,
        "--w", str(w), "--h", str(h), "--samples", str(sampling),
        "--frames", poses, "--out", str(root), "--skip", "--device", device,
    ]
    if kind != "swatches":
        command.append("--alpha")
    sp.run(command, check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("path", type=Path)
    parser.add_argument("names", nargs="+", choices=tuple(SHOTS))
    parser.add_argument("--pack", action="store_true")
    parser.add_argument("--device", default="OPTIX")
    args = parser.parse_args()
    for name in args.names:
        if not args.pack:
            render(args.path, name, args.device)
        package(args.path, name)
