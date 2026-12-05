"""Fetch the 22 Major Arcana of the Nicolas Conver Tarot de Marseille (BnF scan,
public domain) from Wikimedia Commons and save them as public/cards/NN.webp.

Usage: python scripts/fetch-cards.py   (needs Pillow: pip install pillow)
Writes public/cards/sources.json with per-file source and license.
"""
import io, json, os, time, urllib.parse, urllib.request
from PIL import Image

UA = {"User-Agent": "learn-my-tarot/0.1 (personal study app)"}
API = "https://commons.wikimedia.org/w/api.php?"
PREFIX = ('File:Jeu de tarot à enseignes italiennes de Marseille, dit "tarot Conver"'
          ' - jeu de cartes, estampe - btv1b10520316w ')
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "cards")


def scan_number(card_id: int) -> int:
    # Trumps I..XXI are scans 89..129 (odd); the Fool is scan 131.
    return 131 if card_id == 0 else 87 + 2 * card_id


def api(params):
    url = API + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA)))


def fetch(url):
    for attempt in range(6):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read()
        except Exception:
            time.sleep(5 * (attempt + 1))
    raise RuntimeError(f"failed to fetch {url}")


def main():
    os.makedirs(OUT, exist_ok=True)
    titles = {i: f"{PREFIX}({scan_number(i):03d} of 132).jpg" for i in range(22)}
    pages = api({"action": "query", "titles": "|".join(titles.values()), "prop": "imageinfo",
                 "iiprop": "url|extmetadata", "iiurlheight": 1200, "format": "json"})["query"]["pages"]
    by_title = {p["title"]: p["imageinfo"][0] for p in pages.values()}
    sources = []
    for i, title in titles.items():
        info = by_title[title]
        license_name = info["extmetadata"]["LicenseShortName"]["value"]
        assert license_name == "Public domain", (title, license_name)
        img = Image.open(io.BytesIO(fetch(info["thumburl"]))).convert("RGB")
        img.thumbnail((10_000, 900))
        img.save(os.path.join(OUT, f"{i:02d}.webp"), "WEBP", quality=80)
        sources.append({"card": i, "file": title, "url": info["descriptionurl"], "license": license_name})
        time.sleep(1.5)
    with open(os.path.join(OUT, "sources.json"), "w", encoding="utf-8") as f:
        json.dump(sources, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
