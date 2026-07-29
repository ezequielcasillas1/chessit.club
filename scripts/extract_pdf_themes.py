"""Read-only theme/structure skim from inspiration PDFs. Do not copy prose."""
from __future__ import annotations

import os
import re
from pathlib import Path

from pypdf import PdfReader

PDFS = [
    Path(r"c:\Users\ezeki\Downloads\How_To_Write_Chess_Moves_v1.0.pdf"),
    Path(r"c:\Users\ezeki\Downloads\Everyone's firswt chess workbook.pdf"),
    Path(r"c:\Users\ezeki\Downloads\Learn-to-Read-Write-Chess-by-Jeanne-Cairns-Sinquefield.pdf"),
]

HEADING_RE = re.compile(
    r"^(lesson|chapter|unit|part|section|\d+[\.\)]|[A-Z][A-Z \-]{4,}|[A-Z][a-z]+(?: [A-Z][a-z]+){0,5})$"
)


def walk_outline(items, depth=0):
    for it in items:
        if isinstance(it, list):
            walk_outline(it, depth + 1)
        else:
            title = getattr(it, "title", str(it))
            print("  " * depth + "- " + str(title)[:120])


def main() -> None:
    out_dir = Path(__file__).resolve().parent / "_pdf_skim"
    out_dir.mkdir(exist_ok=True)
    for path in PDFS:
        print("=" * 60)
        print(path.name)
        if not path.exists():
            print("MISSING")
            continue
        reader = PdfReader(str(path))
        print("pages", len(reader.pages))
        try:
            walk_outline(reader.outline)
        except Exception as exc:  # noqa: BLE001
            print("outline err", exc)

        themes: list[str] = []
        for i in range(min(12, len(reader.pages))):
            text = reader.pages[i].extract_text() or ""
            for ln in text.splitlines():
                s = ln.strip()
                if 4 <= len(s) <= 80 and HEADING_RE.match(s):
                    themes.append(s)

        # also grab short unique keywords from first pages
        blob = " ".join((reader.pages[i].extract_text() or "") for i in range(min(6, len(reader.pages))))
        keywords = sorted(
            {
                w.lower()
                for w in re.findall(
                    r"\b(rook|bishop|knight|queen|king|pawn|castle|castling|check|checkmate|file|rank|square|algebraic|notation|capture|en\s*passant|promotion|fork|pin|skewer|defense|attack)\b",
                    blob,
                    flags=re.I,
                )
            }
        )
        print("keywords:", ", ".join(keywords))
        uniq = []
        seen = set()
        for t in themes:
            key = t.lower()
            if key not in seen:
                seen.add(key)
                uniq.append(t)
        print("heading-like:", "; ".join(uniq[:40]))
        (out_dir / (path.stem[:40] + ".themes.txt")).write_text(
            "\n".join(["KEYWORDS: " + ", ".join(keywords), "", *uniq[:80]]),
            encoding="utf-8",
        )


if __name__ == "__main__":
    main()
