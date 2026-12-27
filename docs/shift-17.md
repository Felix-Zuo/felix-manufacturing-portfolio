# Shift 17

## One order, two replies

The first line is a customer asking if an order can ship on Friday. The last business decision is what Felix can responsibly tell that customer. The visitor can get the entire story by scrolling. Switching the 64-piece delivery from April 18 to April 15 in the ERP changes the purchase, the final reply and the last camera angle. The purchase is a suggestion. The promise still depends on final inspection.

Follow the dates in `BuildWeek`. Order C4-017 has a drawing review on Monday 13 April 2026, setup on Tuesday, a trial on Wednesday, assembly on Thursday and a provisional Friday dispatch. Each weekday has a short production note. `PlanningMatch` maps the five watch locations onto these dates. The Thursday bar opens into the ERP date check. Browsing the plan never changes the supplier commitment. The two ERP choices control the customer reply.

The sample line needs 128 seals and has 80. An early delivery leaves 16. A late one leaves a shortage of 48. Two packs of 25 would cover it with two left over. Those counts do not carry over into the independent month-end count. That second, separate example has 54 in stores and 31 at the line.

For the Excel dashboard, compare the public [demand sample](https://github.com/Felix-Zuo/factory-excel-ops-dashboard/blob/main/sample_data/demand_sample.csv) with the [fulfilment sample](https://github.com/Felix-Zuo/factory-excel-ops-dashboard/blob/main/sample_data/fulfillment_sample.csv). There are 135 requested pieces. The 40 booked and the 10 shipped represent different states. A heading summing them as 50 shipped would misrepresent the demo.

- The plant, job numbers, notice and ship are illustrations. The three trial improvements in the case history refer to Felix’s experience. Keep them separate from sample calculations.
- Leave identifying drawings, real part dimensions, internal data and customer records out of the repo. The bearing is a visual study. It has no manufacturing tolerances or engineering approval.
- The visible title is Felix Z in English and 左雅轩 in Chinese. Keep the language selectable, the moving images free of burned-in translations, the text accessible and the record silent until a visitor opts in.

## What informed the design

| Study | Decision in this project |
| --- | --- |
| [Nanfu](https://www.nanfu.global/), [OP-1](https://teenage.engineering/products/op-1), [AirPods Pro](https://www.apple.com/airpods-pro/) | Give the product an entrance at near poster scale. Change the scale of the object to introduce a new idea. Make the small physical parts legible at that scale. |
| [Aether 1](https://tympanus.net/codrops/2025/08/06/building-aether-1-sound-without-boundaries/) and [Duten](https://tympanus.net/codrops/2024/10/17/case-study-dutens-2024-website/) | Use controlled light and edge highlights on metal. Keep the same object and viewing direction across the still, moving image and interactive sequence. |
| [The Spark](https://tympanus.net/codrops/2026/01/09/the-spark-engineering-an-immersive-story-first-web-experience/), [Dondre Green](https://tympanus.net/codrops/2025/01/07/case-study-dondre-green/) and [Stefan Vitasović](https://tympanus.net/codrops/2025/03/05/case-study-stefan-vitasovic-portfolio-2025/) | Carry a physical detail across a boundary and retain a legible resting composition on both sides. Let the same action reveal something about the author. |
| [Impeccable](https://github.com/pbakaus/impeccable), [Taste Skill](https://github.com/leonxlnx/taste-skill), [Emil Kowalski’s design engineering notes](https://github.com/emilkowalski/skills/blob/main/skills/emil-design-eng/SKILL.md?plain=1) | Read the titles without the images, remove unearned claims and vary the page compositions. Test the response to interruption, repeat input and reversal separately from the polished forward journey. |
| [NTN hub units](https://www.ntnglobal.com/en/products/catalog/pdf/4601E.pdf#page=6), [EMAG machine tending](https://www.emag.com/blog/en/video-dual-spindle-turning-center/) and [Damen feeder](https://www.damen.com/vessels/cargo/container-feeders/container-feeder-1100) | Check relative sizes, free space around the rotating flange, high transfers between enclosures and the proportions of a regional container ship. These are visual references. The sequences use independently modelled parts and an invented layout. |
| [Browser animation guidance](https://web.dev/articles/animations-guide), [long animation frames](https://developer.chrome.com/docs/web-platform/long-animation-frames) and [video presentation callbacks](https://developer.mozilla.org/en-US/docs/Web/API/HTMLVideoElement/requestVideoFrameCallback) | Measure both camera motion and navigation. Avoid measuring geometry in the hot path. Track long frames and late visual starts separately. An encoded frame rate alone cannot demonstrate playback quality. |

## What moves

1. The cover and the first transparent Cycles frame share a pose. The bearing opens in flight. The spacing hangs while the lens continues around the races. The shop first appears inside the splines and fills the frame only after the last steel edge has passed.
2. Four following moves each have distinct forward and reverse masters. Camera holds use their own short loops. The control, notice, ERP and drawing use the projective coordinates of their filmed surfaces. The transition from the notice to the office follows the bars printed on the paper.
3. In the reading route the bearing resolves to a drawing, the seal to a dial, and the calibration and timeline marks to other measuring scales. A plan view of a ship becomes its own tracking shot. When the ship settles, the white bridge lines up with the carriage on the overhead rail. If the visitor returns from the machines, use the position along the six-second pick cycle to register the two images. A separate pre-rendered chip turns over the board before its leads line up with test marks. The hand-off follows the scroll direction.
4. The word “shift” opens to the lit band of the tower or the centre pin and brass ring of the inspection dial. The result of the ERP decision resurfaces here. The work timeline continues into the five lighting studies. The record at the end has an independent speed control so changing the audio never resets the angle.

## Reproducing the images

The web build uses the compressed media in Git. It requires neither Blender nor a download of source imagery. Only use the steps below when changing shots. Work from the repository root. Keep the raw plates in a separate folder with room for several GB. Use a fresh shot directory after changing geometry or lighting. The queue resumes complete PNGs by filename and cannot detect an artistic change.

The studio uses Blender 4.5 via the Python module, Cycles, OptiX, FFmpeg through imageio and Sharp installed by npm. Prepare a separate CPython 3.11 environment with the following packages.

```text
bpy==4.5.18
numpy<2
imageio-ffmpeg
pillow
av
scipy
mapbox-earcut
fonttools
brotli
psutil
numba>=0.61,<0.64
opencv-python-headless<4.12
```

The following PowerShell examples use `$r` for an absolute scratch path outside the checkout and `$py` for the interpreter in that environment. Use ordinary subdirectories of one volume. On a machine without NVIDIA, invoke `shoot.py` on individual shots with `--device CPU`. The serial queue checks free GPU memory, system memory and temperature between frames. It can release the renderer while a foreground application needs the machine.

For the sea, save the [4K Industrial Sunset Pure Sky HDR](https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/industrial_sunset_puresky_4k.hdr) under `$r/sky/industrial_sunset_puresky_4k.hdr`. See [the source](https://polyhaven.com/a/industrial_sunset_puresky) and [CC0 terms](https://polyhaven.com/license). The digest in `roads.py` checks the file before loading it. The ship, animated sea surface and port are procedural geometry. The site serves only the finished composites.

```powershell
npm ci
$src = "production/atelier"
$d = Join-Path $r "finals"
& $py "$src/reels.py" $d entry aisle shop bench paper office journal proofs
node "$src/backlight.mjs" $d
& $py "$src/master.py" $d cover in 0 1 2 3
& $py "$src/reels.py" $d rebound shade sheaf gauge gantry late signoff drop adrift balance
& $py "$src/master.py" $d gantry takt bench office journal gauge late signoff drop adrift balance
```

`master.py` writes the forward and return cuts from the lossless plates. Each loop excludes a duplicate endpoint. The gantry, inspector, signal, gauge, freighter and handling line are independent poses per frame. The brief light shifts and animated ink on the stationary camera use composited lighting passes and projections. The entrance has 286 frames. The four camera moves have 191, 175, 196 and 167 frames each direction. Check the cut at the bar code after changing either room.


## Interactive objects

Generate the 91 orbit poses and the 76 explosion poses at the same aspect ratio. The first exploded pose is deliberately copied from the last orbit pose during packing. `drawing.py` caches geometry for the hidden line drawings. Use a new cache folder when updating the mesh.

```powershell
$plates = Join-Path $r "plates"
& $py "$src/shoot.py" orbit --frames 0:90 --w 1440 --h 1152 --samples 48 --alpha --out $plates
& $py "$src/shoot.py" exploded --frames 0:75 --w 1440 --h 1152 --samples 48 --alpha --out $plates
node "$src/plates.mjs" $plates
& $py "$src/drawing.py" $r
& $py "$src/props.py" "$r/props" tray stores lineside dial waterline folio bound hold pocket leads swatches platter
```

The four PCB plates and the chip texture share their origin. Keep the transparent border on every pose. `LeadFrame.ts` draws one 512 × 288 region of the decoded texture instead of downloading an image for each scroll event. A new set of needles for the market clock needs the same three pivot positions as `balance_dial.py`.

For typography, take the variable TTF and OFL.txt from the [Archivo](https://github.com/google/fonts/tree/main/ofl/archivo) and [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) folders. Save the pairs as `archivo.ttf`, `archivo.txt`, `notosanssc.ttf` and `notosanssc.txt` under `$r/fonts`. Rebuild the subsets when adding Chinese copy. The two license files travel with the output.

```powershell
& $py "$src/fonts.py" "$r/fonts"
npm run lint
npm run build
```

## Regression route

- Run `npm start` on the completed build, or set `ORIGIN` to the chosen server. Use a separate Python environment with Playwright installed. Run `python src/tools/verify-folio.py`. `BROWSER_CHANNEL=msedge` selects an installed Edge browser. Test both languages, the local back button, the project dialogs and the same addresses in a fresh tab.
- Run `python src/tools/measure-camera.py --browser msedge --software --reverse` for a fresh visit with a 600 ms pause at each station. Repeat with `--mbps 6 --rest 320` to limit throughput and turn the wheel early. Inspect startup and interruptions separately. A negative request time means the next shot was already in the browser before the gesture. A slow connection should show a single buffer meter before a continuous move. Reverse before the first frame to cancel a cold request, or reverse halfway through a shot to match poses.
- Run `python src/tools/measure-tour.py --browser msedge --origin http://127.0.0.1:3000 --software --output ../tour.json`. Repeat with `--entrance` for a cold language choice. Keep the browser, viewport, decode mode and travel direction fixed for a comparison. Capture timings without a screenshot loop. A screenshot can stall the compositor.
- With a running server, throttle the network, visit a bookmark and try a reversal halfway through a factory move. The button and trackpad paths should both work. Test reading after the media request fails and after turning on reduced motion. On touch, drag the light comparison, leave and return. The split should stay put.
- Pass the actual MP4 paths to `python production/atelier/inspect_cut.py`. It decodes the full files, checks the expected number of frames and rate, and flags a sudden jump followed by a return to the previous image. Inspect flagged frames and the first and last frames of each loop visually. A clean numerical check by itself cannot establish clearance or convincing motion.


## Packaging checks

`python production/atelier/check_delivery.py` decodes both sizes, checks the reverse frames against the forward edit and compares each hold against its landing, loop boundary and still. `--tour` restricts it to the entrance and factory. `--art` only checks the transparent plates. The check compares area-resampled 128 × 72 RGB signatures in units of 1/255. It does not replace looking at the full-resolution frames for visual errors.

`python production/atelier/imprint.py` uses headless Playwright to produce the browser icons and link card from the FZ paths and the same entrance artwork. Use this before the build when changing the identity. Set `BROWSER_CHANNEL` for a locally installed browser.

The optional `STUDIO_YIELD_TO` environment variable accepts a comma-separated list of foreground application executable names. If one is running, the batch renderer waits before importing Blender. If one starts during a long shot, the worker finishes the current frame, drops its GPU context and lets the queue resume from that checkpoint. The setting only belongs to that invocation.
