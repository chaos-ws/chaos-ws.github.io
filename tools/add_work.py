#!/usr/bin/env python3
"""Añade un trabajo al portfolio.

Uso:
  python3 tools/add_work.py IMAGEN --id kaido --title "Kaido" --cat creature \
      --date 2026-10-28 [--game "Grand Piece Online"] [--en "..."] [--es "..."]

Crea assets/works/<id>.webp (grande) y assets/works/<id>-t.webp (miniatura)
y mete la pieza al principio de data/works.json (lo más nuevo primero).
Categorías: character, outfit, creature, weapon (armas, objetos y vehículos), illustration (incluye fanart), icon.
"""
import argparse
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
WORKS = ROOT / "assets" / "works"
DATA = ROOT / "data" / "works.json"
CATS = {"character", "outfit", "creature", "weapon", "illustration", "icon"}


def save(img: Image.Image, path: Path, width: int, quality: int) -> tuple[int, int]:
    im = img.copy()
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(path, "WEBP", quality=quality, method=6)
    return im.size


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("--id", required=True)
    ap.add_argument("--title", required=True)
    ap.add_argument("--cat", required=True, choices=sorted(CATS))
    ap.add_argument("--date", required=True, help="AAAA-MM-DD")
    ap.add_argument("--game", default="")
    ap.add_argument("--en", default="")
    ap.add_argument("--es", default="")
    ap.add_argument("--featured", action="store_true")
    a = ap.parse_args()

    WORKS.mkdir(parents=True, exist_ok=True)
    img = Image.open(a.image).convert("RGB")
    w, h = save(img, WORKS / f"{a.id}.webp", 2000, 86)
    save(img, WORKS / f"{a.id}-t.webp", 720, 80)

    works = json.loads(DATA.read_text("utf-8")) if DATA.exists() else []
    works = [x for x in works if x["id"] != a.id]
    item = {"id": a.id, "title": a.title, "cat": a.cat, "date": a.date, "w": w, "h": h}
    if a.game:
        item["game"] = a.game
    if a.en or a.es:
        item["desc"] = {"en": a.en, "es": a.es or a.en}
    if a.featured:
        item["featured"] = True
    works.append(item)
    works.sort(key=lambda x: x["date"], reverse=True)
    DATA.parent.mkdir(parents=True, exist_ok=True)
    DATA.write_text(json.dumps(works, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"ok: {a.id} ({w}x{h}) · {len(works)} trabajos")


if __name__ == "__main__":
    main()
