"""One-time art preparation, never runs in production.
Requires MediaPipe; pass a local face_landmarker.task file as argv[1].
Uses the fictional portrait only. No user photos are processed by the landing page.
"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image
import mediapipe as mp
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.core.base_options import BaseOptions

ROOT = Path(__file__).resolve().parents[1]
W, H = 960, 1440
image = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.asarray(Image.open(ROOT / 'assets/portrait-player.webp').convert('RGB')))
options = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=sys.argv[1]), num_faces=1)
with vision.FaceLandmarker.create_from_options(options) as detector:
    result = detector.detect(image)
assert len(result.face_landmarks) == 1, 'Exactly one face required'
points = result.face_landmarks[0]
connections = vision.FaceLandmarksConnections
svg = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 1440" fill="none"><!-- Offline landmarks from the fictional illustrative portrait. No face model runs on the landing page. -->']
svg.append('<g stroke="#00f0ff" stroke-width=".8" opacity=".23">')
seen = set()
for connection in connections.FACE_LANDMARKS_TESSELATION:
    edge = tuple(sorted((connection.start, connection.end)))
    if edge in seen:
        continue
    seen.add(edge)
    a, b = points[connection.start], points[connection.end]
    svg.append(f'<path d="M{a.x*W:.2f} {a.y*H:.2f}L{b.x*W:.2f} {b.y*H:.2f}"/>')
svg.append('</g><g stroke="#92faff" stroke-width="1.5" opacity=".85">')
markers = set()
for key in ['FACE_LANDMARKS_FACE_OVAL', 'FACE_LANDMARKS_LIPS', 'FACE_LANDMARKS_LEFT_EYE', 'FACE_LANDMARKS_RIGHT_EYE', 'FACE_LANDMARKS_LEFT_EYEBROW', 'FACE_LANDMARKS_RIGHT_EYEBROW']:
    for connection in getattr(connections, key):
        a, b = points[connection.start], points[connection.end]
        markers.add(connection.start)
        svg.append(f'<path d="M{a.x*W:.2f} {a.y*H:.2f}L{b.x*W:.2f} {b.y*H:.2f}"/>')
svg.append('</g><g fill="#00f0ff">')
for key in sorted(markers):
    a = points[key]
    svg.append(f'<circle cx="{a.x*W:.2f}" cy="{a.y*H:.2f}" r="1.8"/>')
svg.append('</g><g fill="#b026ff">')
for key in [1, 4, 6, 168, 152, 234, 454, 127, 356]:
    a = points[key]
    svg.append(f'<circle cx="{a.x*W:.2f}" cy="{a.y*H:.2f}" r="3"/>')
svg.append('</g></svg>')
output = ROOT / 'assets/portrait-landmarks.svg'
output.write_text(''.join(svg))
print(f'{len(points)} landmarks, {len(seen)} unique edges, {output.stat().st_size} bytes')
