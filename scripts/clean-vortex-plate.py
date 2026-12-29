#!/usr/bin/env python3
"""Remove the baked globe from the cinematic warp so a live globe can sit in front."""

from __future__ import annotations

import subprocess
from pathlib import Path

import numpy as np

SOURCE = Path("/workspace/public/video/v2-03-wormhole-warp.mp4")
WORK = Path("/tmp/vortex-clean-v2")
START = 1.15
DURATION = 3.4
FPS = 24
WIDTH = 1920
HEIGHT = 1080


def run(cmd: list[str]) -> None:
    subprocess.check_call(cmd)


def load_png(path: Path) -> np.ndarray:
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    )
    return np.frombuffer(raw, dtype=np.uint8).reshape((HEIGHT, WIDTH, 3)).copy()


def save_png(path: Path, frame: np.ndarray) -> None:
    proc = subprocess.Popen(
        [
            "ffmpeg",
            "-y",
            "-v",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{WIDTH}x{HEIGHT}",
            "-i",
            "-",
            str(path),
        ],
        stdin=subprocess.PIPE,
    )
    assert proc.stdin is not None
    proc.stdin.write(np.ascontiguousarray(frame, dtype=np.uint8).tobytes())
    proc.stdin.close()
    if proc.wait() != 0:
        raise RuntimeError(f"failed to write {path}")


def is_cyan(frame: np.ndarray) -> np.ndarray:
    r = frame[:, :, 0].astype(np.int16)
    g = frame[:, :, 1].astype(np.int16)
    b = frame[:, :, 2].astype(np.int16)
    return (b > 70) & (b > r + 22) & (g > r + 8)


def fit_globe(frame: np.ndarray, previous: tuple[float, float, float] | None) -> tuple[float, float, float]:
    lum = frame.mean(axis=2)
    cyan = is_cyan(frame)
    globe = (lum > 28) & (lum < 245) & ~cyan
    cy0, cx0 = HEIGHT * 0.48, WIDTH * 0.50
    yy, xx = np.ogrid[:HEIGHT, :WIDTH]
    center = ((yy - cy0) ** 2) / (HEIGHT * 0.42) ** 2 + ((xx - cx0) ** 2) / (WIDTH * 0.28) ** 2 < 1
    mask = globe & center
    if mask.sum() < 800:
        if previous is None:
            raise RuntimeError("no globe pixels")
        return previous

    ys, xs = np.nonzero(mask)
    # Keep the dense core so thin cyan rings do not inflate the radius.
    cx = float(np.median(xs))
    cy = float(np.median(ys))
    dist = np.hypot(xs - cx, ys - cy)
    radius = float(np.percentile(dist, 93))
    if previous is not None:
        jump = abs(cx - previous[0]) + abs(cy - previous[1]) + abs(radius - previous[2])
        if jump > 90:
            return previous
    return cx, cy, max(36.0, radius)


def inpaint(frame: np.ndarray, globe: tuple[float, float, float]) -> np.ndarray:
    cx, cy, radius = globe
    pad = 18.0
    feather = 22.0
    yy, xx = np.mgrid[:HEIGHT, :WIDTH]
    dx = xx - cx
    dy = yy - cy
    dist = np.hypot(dx, dy)
    angle = np.arctan2(dy, dx)
    out = frame.astype(np.float32)
    inner = dist <= radius + pad + feather
    ys, xs = np.nonzero(inner)
    if ys.size == 0:
        return frame

    src_r = radius + pad + 10.0
    for y, x in zip(ys.tolist(), xs.tolist()):
        d = dist[y, x]
        a = angle[y, x]
        fill = None
        for step in range(48):
            probe = src_r + step * 3.4
            spin = a + 0.22 + step * 0.018
            sx = cx + np.cos(spin) * probe
            sy = cy + np.sin(spin) * probe * 0.90
            if sx < 1 or sy < 1 or sx >= WIDTH - 2 or sy >= HEIGHT - 2:
                break
            sample = frame[int(round(sy)), int(round(sx))]
            if is_cyan(sample.reshape(1, 1, 3))[0, 0] or sample.mean() < 18:
                fill = sample.astype(np.float32)
                break
            if np.hypot(sx - cx, sy - cy) > radius + pad + 6:
                fill = sample.astype(np.float32)
                break
        if fill is None:
            sx = np.clip(cx + np.cos(a) * (radius + pad + 16), 0, WIDTH - 1)
            sy = np.clip(cy + np.sin(a) * (radius + pad + 16), 0, HEIGHT - 1)
            fill = frame[int(round(sy)), int(round(sx))].astype(np.float32)
        edge = 1.0 if d < radius + pad else 1.0 - (d - radius - pad) / feather
        out[y, x] = out[y, x] * (1.0 - edge) + fill * edge

    # Soften the filled disk so leftover globe edges do not read as a second sphere.
    blur = out.copy()
    core = dist < radius + pad
    kernel = 5
    padded = np.pad(out, ((kernel, kernel), (kernel, kernel), (0, 0)), mode="edge")
    acc = np.zeros_like(out)
    for oy in range(-kernel, kernel + 1):
        for ox in range(-kernel, kernel + 1):
            acc += padded[kernel + oy : kernel + oy + HEIGHT, kernel + ox : kernel + ox + WIDTH]
    acc /= (kernel * 2 + 1) ** 2
    blur[core] = acc[core]
    return np.clip(blur, 0, 255).astype(np.uint8)


def main() -> None:
    src_dir = WORK / "src"
    clean_dir = WORK / "clean"
    src_dir.mkdir(parents=True, exist_ok=True)
    clean_dir.mkdir(parents=True, exist_ok=True)
    run(
        [
            "ffmpeg",
            "-y",
            "-ss",
            str(START),
            "-t",
            str(DURATION),
            "-i",
            str(SOURCE),
            "-vf",
            f"fps={FPS},scale={WIDTH}:{HEIGHT}:flags=lanczos",
            str(src_dir / "f%03d.png"),
        ]
    )
    files = sorted(src_dir.glob("f*.png"))
    previous = None
    for path in files:
        frame = load_png(path)
        fitted = fit_globe(frame, previous)
        previous = fitted
        cleaned = inpaint(frame, fitted)
        save_png(clean_dir / path.name, cleaned)
        print(f"{path.name} cx={fitted[0]:.1f} cy={fitted[1]:.1f} r={fitted[2]:.1f}", flush=True)

    run(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(FPS),
            "-i",
            str(clean_dir / "f%03d.png"),
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-crf",
            "16",
            "-movflags",
            "+faststart",
            "/workspace/public/video/vortex-tunnel.mp4",
        ]
    )
    run(
        [
            "ffmpeg",
            "-y",
            "-framerate",
            str(FPS),
            "-i",
            str(clean_dir / "f%03d.png"),
            "-c:v",
            "libvpx-vp9",
            "-b:v",
            "0",
            "-crf",
            "26",
            "-row-mt",
            "1",
            "/workspace/public/video/vortex-tunnel.webm",
        ]
    )
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(clean_dir / files[0].name),
            "-vf",
            "scale=1600:900",
            "-quality",
            "82",
            "/workspace/public/video/vortex-tunnel-poster.webp",
        ]
    )
    print("encoded", len(files), "frames")


if __name__ == "__main__":
    main()
