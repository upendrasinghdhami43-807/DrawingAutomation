"""Clean and rebrand all 89 solution manual pages into web previews and one PDF.

Removes third-party logos, QR codes, author/college names, and download watermarks,
replaces them with the Drawing Automation / Powered by Upendra Labs footer, writes
preview JPEGs to ``var/manual-pages/``, and compiles a complete 89-page PDF in
``Drawing notes/Drawing Automation - Basic Engineering Drawing.pdf``.

Both output locations are ignored by git.
Run with: docker compose --profile tools run --rm manual-pages
"""

from pathlib import Path

import pypdfium2 as pdfium
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_DIR = ROOT / "var" / "manual-pages"
PDF_OUTPUT = ROOT / "Drawing notes" / "Drawing Automation - Basic Engineering Drawing.pdf"

RENDER_DPI = 150
RENDER_SCALE = RENDER_DPI / 72.0
PREVIEW_SIZE = (935, 1210)
TARGET_SIZE = (1275, 1650)

BRAND_TITLE = "Drawing Automation"
BRAND_SUBTITLE = "Powered by Upendra Labs"

HEADER_COLOR = "#111827"
DIVIDER_COLOR = "#374151"
SUBTITLE_COLOR = "#4B5563"
BODY_COLOR = "#1F2937"

BOLD_FONT_CANDIDATES = (
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
    Path("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"),
)
REGULAR_FONT_CANDIDATES = (
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
    Path("/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"),
)


def load_font(size: int, *, bold: bool = False) -> tuple[ImageFont.FreeTypeFont, bool]:
    """Load a scalable TrueType font, returning ``(font, needs_fake_bold)``."""
    candidates = BOLD_FONT_CANDIDATES if bold else REGULAR_FONT_CANDIDATES
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size=size), False
    return ImageFont.load_default(size=size), bold


def draw_branded_footer(image: Image.Image, divider_y: int) -> None:
    """Draw a clean divider rule and the Drawing Automation / Upendra Labs footer."""
    width, height = image.size
    left_x = int(0.058 * width)
    right_x = int(0.942 * width)
    line_width = max(2, height // 600)

    draw = ImageDraw.Draw(image)
    draw.line([(left_x, divider_y), (right_x, divider_y)], fill=DIVIDER_COLOR, width=line_width)

    title_font, title_fake_bold = load_font(max(16, int(height * 0.015)), bold=True)
    sub_font, _ = load_font(max(13, int(height * 0.012)), bold=False)

    title_y = divider_y + int(height * 0.010)
    if title_fake_bold:
        draw.text(
            (left_x, title_y),
            BRAND_TITLE,
            fill=HEADER_COLOR,
            font=title_font,
            stroke_width=1,
            stroke_fill=HEADER_COLOR,
        )
    else:
        draw.text((left_x, title_y), BRAND_TITLE, fill=HEADER_COLOR, font=title_font)

    bbox = draw.textbbox((0, 0), BRAND_SUBTITLE, font=sub_font)
    sub_width = bbox[2] - bbox[0]
    sub_x = right_x - sub_width
    sub_y = divider_y + int(height * 0.036)
    draw.text((sub_x, sub_y), BRAND_SUBTITLE, fill=SUBTITLE_COLOR, font=sub_font)


def build_cover_page(size: tuple[int, int]) -> Image.Image:
    """Generate a clean replacement cover page matching the size of pages 2..89."""
    width, height = size
    image = Image.new("RGB", (width, height), (255, 255, 255))
    draw = ImageDraw.Draw(image)

    left_x = int(0.058 * width)
    right_x = int(0.942 * width)
    header_font, header_fake_bold = load_font(max(14, int(height * 0.012)), bold=True)
    header_y = int(0.038 * height)
    if header_fake_bold:
        draw.text(
            (left_x, header_y),
            "BASIC ENGINEERING DRAWING",
            fill=HEADER_COLOR,
            font=header_font,
            stroke_width=1,
            stroke_fill=HEADER_COLOR,
        )
    else:
        draw.text(
            (left_x, header_y),
            "BASIC ENGINEERING DRAWING",
            fill=HEADER_COLOR,
            font=header_font,
        )

    rule_y = int(0.062 * height)
    draw.line(
        [(left_x, rule_y), (right_x, rule_y)], fill=DIVIDER_COLOR, width=max(3, height // 400)
    )

    big_font, big_fake_bold = load_font(max(30, int(height * 0.034)), bold=True)
    mid_font, _ = load_font(max(20, int(height * 0.022)), bold=False)
    small_font, _ = load_font(max(15, int(height * 0.016)), bold=False)

    def draw_centered(
        text: str, y: int, font: ImageFont.FreeTypeFont, color: str, *, bold: bool = False
    ) -> None:
        bbox = draw.textbbox((0, 0), text, font=font)
        text_x = (width - (bbox[2] - bbox[0])) // 2
        if bold:
            draw.text((text_x, y), text, fill=color, font=font, stroke_width=1, stroke_fill=color)
        else:
            draw.text((text_x, y), text, fill=color, font=font)

    draw_centered(
        "DRAWING AUTOMATION", int(0.36 * height), big_font, HEADER_COLOR, bold=big_fake_bold
    )
    accent_y = int(0.415 * height)
    draw.line(
        [(int(0.34 * width), accent_y), (int(0.66 * width), accent_y)],
        fill=DIVIDER_COLOR,
        width=max(2, height // 600),
    )
    draw_centered("Basic Engineering Drawing", int(0.44 * height), mid_font, BODY_COLOR)
    draw_centered("Complete Solution Manual", int(0.485 * height), small_font, SUBTITLE_COLOR)

    draw_branded_footer(image, int(0.916 * height))
    return image


def find_brown_footer_y(image: Image.Image) -> int | None:
    """Detect the top row of the old brown footer rule on content pages."""
    width, height = image.size
    pixels = image.load()
    if pixels is None:
        return None
    y_start = int(0.86 * height)
    y_end = int(0.95 * height)
    x_start = int(0.10 * width)
    x_end = int(0.80 * width)
    for y in range(y_start, y_end):
        brown_hits = 0
        for x in range(x_start, x_end, 4):
            pixel = pixels[x, y]
            r, g, b = pixel[0], pixel[1], pixel[2]
            if r > 70 and g < 60 and b < 60 and (r - g) > 25:
                brown_hits += 1
        if brown_hits > 40:
            return y
    return None


def clean_content_page(image: Image.Image, page_number: int) -> Image.Image:
    """Mask third-party footer/logo/QR details and apply the clean branded footer."""
    cleaned = image.convert("RGB")
    width, height = cleaned.size
    draw = ImageDraw.Draw(cleaned)

    if page_number == 2:
        # Remove author name, Studocu logo, download text, and bottom-right QR code.
        draw.rectangle([0, int(0.70 * height), width, height], fill=(255, 255, 255))
        draw_branded_footer(cleaned, int(0.916 * height))
        return cleaned

    brown_y = find_brown_footer_y(cleaned)
    default_cut = int(0.914 * height)
    cut_y = min(brown_y - 4, default_cut) if brown_y is not None else default_cut

    # Full-width mask over the old footer rule, author/college line, logo, and download text.
    draw.rectangle([0, cut_y, width, height], fill=(255, 255, 255))
    # Extra top guard on the bottom-right QR code border if it rises above the rule.
    qr_guard_y = min(cut_y, int(0.904 * height))
    draw.rectangle([int(0.845 * width), qr_guard_y, width, height], fill=(255, 255, 255))

    draw_branded_footer(cleaned, cut_y + 4)
    return cleaned


def main() -> None:
    matches = sorted((ROOT / "Drawing notes").glob("complete solution manual*.pdf"))
    if not matches:
        raise SystemExit('Put the solution manual PDF in "Drawing notes/" first.')

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    document = pdfium.PdfDocument(matches[0])
    total = len(document)
    pdf_pages: list[Image.Image] = []

    for number, page in enumerate(document, start=1):
        if number == 1:
            cleaned = build_cover_page(TARGET_SIZE)
        else:
            rendered = page.render(scale=RENDER_SCALE).to_pil().convert("RGB")
            cleaned = clean_content_page(rendered, number)

        preview = cleaned.resize(PREVIEW_SIZE, Image.Resampling.LANCZOS)
        preview.save(OUTPUT_DIR / f"{number}.jpg", quality=82, optimize=True)
        pdf_pages.append(cleaned)

        if number == 1 or number % 15 == 0 or number == total:
            print(f"Processed page {number}/{total}")

    pdf_pages[0].save(
        PDF_OUTPUT,
        "PDF",
        resolution=float(RENDER_DPI),
        save_all=True,
        append_images=pdf_pages[1:],
    )
    size_mb = PDF_OUTPUT.stat().st_size / (1024 * 1024)
    print(f"{total} previews written to {OUTPUT_DIR.relative_to(ROOT)}")
    print(f"Compiled PDF written to {PDF_OUTPUT.relative_to(ROOT)} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
