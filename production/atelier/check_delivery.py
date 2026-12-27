"""Check the shipping media on disk, independent of the render folder.

Pass --mobile to check one size on a machine with a tight memory budget.
The small RGB signatures are deliberately kept in presentation order.
"""
from pathlib import Path
import argparse
import json

import cv2 as cv
import numpy as np
from PIL import Image

TRAVEL = (191, 175, 196, 167)
HOLD = (360, 300, 375, 300, 450)
AMBIENT = {"indicator": 300, "late": 375, "signoff": 300,
           "drop": 161, "adrift": 450, "balance": 450}


def movie(path, count, mobile):
    capture = cv.VideoCapture(str(path), cv.CAP_FFMPEG, [cv.CAP_PROP_N_THREADS, 2])
    assert capture.isOpened(), str(path)
    dims = tuple(int(capture.get(k)) for k in (cv.CAP_PROP_FRAME_WIDTH, cv.CAP_PROP_FRAME_HEIGHT))
    assert dims == ((1024, 576) if mobile else (1920, 1080)), (path, dims)
    assert abs(capture.get(cv.CAP_PROP_FPS) - 75) < .01, path
    frames = []
    try:
        while True:
            ok, pixels = capture.read()
            if not ok:
                break
            small = cv.resize(pixels, (128, 72), interpolation=cv.INTER_AREA)
            if small.mean() < 2 or small.mean() > 253:
                raise ValueError(f"Near solid frame at {path} {len(frames)}")
            frames.append(small)
    finally:
        capture.release()
    assert len(frames) == count, (str(path), count, len(frames))
    frames = np.array(frames)
    changes = errors(frames[1:], frames[:-1])
    skips = errors(frames[2:], frames[:-2])
    bad = np.where(np.minimum(changes[:-1], changes[1:]) > np.maximum(5, 1.58 * skips))[0] + 1
    assert not bad.size, (str(path), "isolated flashes", bad.tolist())
    return frames


def errors(x, y):
    return np.abs(x.astype(np.int16) - y).mean(axis=(-3, -2, -1))


def check(home, mobile, only_tour=False):
    folder = "mobile" if mobile else "."
    shots = {}
    report = {"frames": 0, "files": 0, "maxErrors": {}}
    tally = report["maxErrors"]

    def read(area, key, n):
        path = home / area / folder / (key+".mp4")
        images = movie(path, n, mobile)
        report["frames"] += n
        report["files"] += 1
        return images

    def join(label, a, b, allowed=6.5):
        delta = float(np.max(errors(a, b)))
        tally[label] = round(delta, 3)
        if delta > allowed:
            raise AssertionError(f"{label} has a mean difference of {delta:.2f}/255")

    def loop(name, n):
        frames = read("at-rest-75", name, n)
        join("loop " + name, frames[-1], frames[0])
        return frames[0].copy()

    films = "factory-film-75"
    last = read("entry-75", "intro-0", 286)[-1].copy()
    for i, n in enumerate(TRAVEL):
        forward = read(films, f"move-{i}", n)
        back = read(films, f"back-{i}", n)
        join(f"turn {i}", forward, back[::-1])
        join(f"arrival {i}", last, forward[0])
        shots[i] = forward[0].copy()
        last = forward[-1].copy()
    shots[4] = last
    for i, n in enumerate(HOLD):
        key = f"move-{i-1}" if i else "intro-0"
        poster = np.array(Image.open(home / films / f"stop-{i}.webp").convert("RGB").resize((128, 72)))
        join(f"poster {i}", shots[i], poster[:, :, ::-1])
        join(f"hold {i}", shots[i], loop(key, n))
    if not only_tour:
        for key, n in AMBIENT.items():
            if key == "drop":
                landing = read("at-rest-75", key, n)[-1].copy()
            else:
                first = loop(key, n)
                if key == "adrift":
                    join("waterline", landing, first)
                if key in ("late", "signoff"):
                    f = home / "chapters-75" / folder / (key+"-end.webp")
                    image = np.array(Image.open(f).convert("RGB").resize((128, 72)))
                    join(key+" poster", first, image[:, :, ::-1])
    return report


def proof(home):
    for seq, count in (("orbit", 91), ("motion", 76)):
        folder = home / ("hub-" + seq)
        for n in range(count):
            src = folder / f"hub-{n:03}.webp"
            with Image.open(src) as image:
                assert image.mode == "RGBA" and image.size == (1240, 992), src
                x, y, r, b = image.getchannel("A").getbbox()
                assert min(x, y, 1240 - r, 992 - b) > 0, (src, x, y, r, b)
    assert (home / "hub-orbit/hub-090.webp").read_bytes() == (home / "hub-motion/hub-000.webp").read_bytes()
    with Image.open(home / "press/leads.webp") as image:
        assert image.mode == "RGBA" and image.size == (4096, 2016)
        alpha = image.getchannel("A")
        for y in range(7):
            for x in range(8):
                tile = alpha.crop((x * 512, y * 288, (x+1) * 512, (y+1) * 288))
                l, t, r, b = tile.getbbox()
                assert min(l, t, 512 - r, 288 - b) > 0, (x, y, "edge bleed")
    print("167 transparent hub frames, common pose and 56 macro views checked.")


if __name__ == "__main__":
    cv.setNumThreads(1)
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--home", type=Path, default=Path("public/portfolio/folio"))
    parser.add_argument("--mobile", action="store_true")
    parser.add_argument("--tour", action="store_true", help="Only check factory cuts and their holds")
    parser.add_argument("--art", action="store_true", help="Check transparent plates only")
    args = parser.parse_args()
    proof(args.home)
    if not args.art:
        for size in ([True] if args.mobile else [True, False]):
            print("mobile" if size else "desktop", json.dumps(check(args.home, size, args.tour)), flush=True)
