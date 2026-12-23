"""
Builds the site's videos from the supplied renders only: slow camera push-ins,
soft crossfades and a day-to-night light change. No new objects, no warping —
every frame is the original render, scaled and lit, so the design never changes.

usage: python -I make_videos.py <renders_dir> <out_dir>
"""
import os, subprocess, sys
import cv2
import numpy as np

R, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
FPS = 25


def load(name):
    im = cv2.imread(os.path.join(R, name + ".webp"), cv2.IMREAD_COLOR)
    return cv2.cvtColor(im, cv2.COLOR_BGR2RGB).astype(np.float32)


def ease(t):
    return 0.5 - 0.5 * np.cos(np.pi * t)


def frame(img, W, H, t, focus=(0.5, 0.5), z0=1.0, z1=1.1, pan=(0.0, 0.0)):
    """Camera push-in: cover-fit, then zoom from z0 to z1 toward `focus`, with a slight pan."""
    h, w = img.shape[:2]
    cover = max(W / w, H / h)
    z = cover * (z0 + (z1 - z0) * ease(t))
    fx, fy = focus[0] * w, focus[1] * h
    # keep the focus point drifting toward the frame centre for a natural push
    cx = W / 2 + (0.5 - focus[0]) * W * 0.15 * (1 - t) + pan[0] * W * (t - 0.5)
    cy = H / 2 + (0.5 - focus[1]) * H * 0.15 * (1 - t) + pan[1] * H * (t - 0.5)
    tx, ty = cx - fx * z, cy - fy * z
    # clamp so the image always covers the frame
    tx = min(0, max(W - w * z, tx))
    ty = min(0, max(H - h * z, ty))
    M = np.float32([[z, 0, tx], [0, z, ty]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def sequence(shots, W, H, seg=3.6, xf=0.9, loop=True):
    """shots: list of (name, focus, z0, z1, pan). Yields float frames with crossfades (seamless if loop)."""
    imgs = {s[0]: load(s[0]) for s in shots}
    S, X = int(seg * FPS), int(xf * FPS)
    n = len(shots)
    total = n * (S - X) if loop else n * (S - X) + X
    for f in range(total):
        i, k = divmod(f, S - X)
        a = shots[i % n]
        fa = frame(imgs[a[0]], W, H, k / (S - 1), *a[1:])
        if k >= S - X - X and (loop or i < n - 1):  # overlap with the next shot
            kk = k - (S - X - X)
            b = shots[(i + 1) % n]
            fb = frame(imgs[b[0]], W, H, kk / (S - 1), *b[1:])
            m = ease(kk / X)
            fa = fa * (1 - m) + fb * m
        yield fa


def day_night(name, W, H, secs=4.0, focus=(0.5, 0.4)):
    """Daylight dims, cove and pendant lights glow, then back — a seamless loop."""
    img = load(name)
    lum = img.mean(axis=2, keepdims=True) / 255.0
    warm = np.array([255, 196, 128], np.float32)
    glow_mask = np.clip((lum - 0.62) / 0.3, 0, 1) ** 1.5  # only the brightest bits: lights & coves
    glow_mask = cv2.GaussianBlur(glow_mask[..., 0], (0, 0), 18)[..., None]
    N = int(secs * FPS)
    for f in range(N):
        t = f / N
        night = ease(1 - abs(1 - 2 * t))  # 0 → 1 → 0
        base = frame(img, W, H, 0.5, focus, 1.04, 1.04)
        gm = frame(np.repeat(glow_mask * 255, 3, axis=2), W, H, 0.5, focus, 1.04, 1.04) / 255.0
        dim = base * (1 - 0.55 * night)
        dim = dim * (1 - 0.18 * night) + dim * np.array([1.08, 0.98, 0.86], np.float32) * 0.18 * night  # warmer
        lit = dim + gm * warm * 0.55 * night
        yield np.clip(lit, 0, 255)


def encode(gen_fn, W, H, base, crf264=25, crf_vp9=36, gop=50):
    for ext, args in (
        ("mp4", ["-c:v", "libx264", "-preset", "slow", "-crf", str(crf264), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-profile:v", "high"]),
        ("webm", ["-c:v", "libvpx-vp9", "-crf", str(crf_vp9), "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p"]),
    ):
        path = os.path.join(OUT, f"{base}.{ext}")
        p = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-g", str(gop), *args, path],
            stdin=subprocess.PIPE,
        )
        first = None
        for fr in gen_fn():
            u8 = np.clip(fr, 0, 255).astype(np.uint8)
            if first is None:
                first = u8
            p.stdin.write(u8.tobytes())
        p.stdin.close()
        p.wait()
        if ext == "mp4":
            cv2.imwrite(os.path.join(OUT, f"{base}-poster.webp"), cv2.cvtColor(first, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_WEBP_QUALITY, 80])
        print(f"{base}.{ext}", f"{os.path.getsize(path)/1e6:.2f} MB", flush=True)


# 1 — Hero reel, 16:9 and 9:16, ~14 s seamless loop
hero = [
    ("lounge-onyx-01", (0.5, 0.42), 1.0, 1.1, (0.02, 0)),
    ("bedroom-mural-01", (0.5, 0.45), 1.0, 1.1, (0, 0)),
    ("foyer-arch-01", (0.5, 0.5), 1.0, 1.1, (-0.02, 0)),
    ("bedroom-sage-03", (0.5, 0.5), 1.0, 1.1, (0, 0)),
    ("bedroom-linen-01", (0.5, 0.5), 1.0, 1.1, (0.02, 0)),
]
which = sys.argv[3] if len(sys.argv) > 3 else "all"
if which in ("all", "hero"):
    encode(lambda: sequence(hero, 1280, 720), 1280, 720, "hero-16x9", crf264=26)
    encode(lambda: sequence(hero, 720, 1280), 720, 1280, "hero-9x16", crf264=27)

# 2 — Room walkthroughs, 6 s each (project covers)
walks = {
    "linen-walnut-bedroom": [("bedroom-linen-01", (0.5, 0.55), 1.0, 1.12, (0, 0)), ("bedroom-linen-02", (0.6, 0.5), 1.02, 1.12, (-0.03, 0))],
    "tree-mural-bedroom": [("bedroom-mural-01", (0.5, 0.5), 1.0, 1.12, (0, 0)), ("bedroom-mural-04", (0.4, 0.5), 1.02, 1.12, (0.03, 0))],
    "sage-blush-bedroom": [("bedroom-sage-03", (0.5, 0.5), 1.0, 1.12, (0, 0)), ("bedroom-sage-01", (0.4, 0.5), 1.02, 1.12, (0.03, 0))],
    "onyx-lounge-bar": [("lounge-onyx-01", (0.5, 0.45), 1.0, 1.12, (0, 0)), ("lounge-bar-01", (0.55, 0.5), 1.02, 1.12, (-0.03, 0))],
    "executive-cabin": [("office-cabin-01", (0.5, 0.5), 1.0, 1.14, (0.03, 0)), ("office-cabin-01", (0.6, 0.45), 1.14, 1.0, (-0.03, 0))],
    "arched-foyer": [("foyer-arch-01", (0.5, 0.55), 1.0, 1.16, (0, 0)), ("foyer-arch-01", (0.5, 0.4), 1.16, 1.02, (0, 0))],
}
if which in ("all", "walks"):
    for slug, shots in walks.items():
        encode(lambda s=shots: sequence(s, 1280, 800, seg=3.4, xf=0.8), 1280, 800, f"walk-{slug}", crf264=26)

# 3 — Day to night, 4 s loop
if which in ("all", "night"):
    encode(lambda: day_night("bedroom-linen-01", 1280, 800), 1280, 800, "daynight-linen", crf264=24)
