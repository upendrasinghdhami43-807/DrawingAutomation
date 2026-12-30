"""Render the solution manual to page images for local viewing.

The manual is third-party material: the output folder is ignored by git.
Run with: docker compose run --rm manual-pages
"""

from pathlib import Path

import pypdfium2 as pdfium

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "var" / "manual-pages"


def main() -> None:
    matches = sorted((ROOT / "Drawing notes").glob("complete solution manual*.pdf"))
    if not matches:
        raise SystemExit('Put the solution manual PDF in "Drawing notes/" first.')
    OUTPUT.mkdir(parents=True, exist_ok=True)
    document = pdfium.PdfDocument(matches[0])
    for number, page in enumerate(document, start=1):
        image = page.render(scale=110 / 72).to_pil().convert("RGB")
        image.save(OUTPUT / f"{number}.jpg", quality=80, optimize=True)
    print(f"{len(document)} pages written to {OUTPUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
