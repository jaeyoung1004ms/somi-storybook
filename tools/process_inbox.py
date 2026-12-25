#!/usr/bin/env python3
"""피클이 pickle-inbox 브랜치의 inbox/에 올린 책을 책장에 등록한다.

usage: python3 tools/process_inbox.py <inbox 폴더> [저장소 폴더=.]

inbox/영어-이름.pdf + inbox/영어-이름.json 한 쌍이 책 한 권.
- 새 책: books/영어-이름.pdf 로 압축 저장, 표지 생성, books.json에 "hidden": true로 추가
- 이미 있는 id: 수정본으로 보고 새 버전 파일(-v2, -v3 …)로 교체, 기존 hidden 값 유지
하나라도 문제가 있으면 아무것도 바꾸지 않고 종료 코드 1로 끝난다.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

CATEGORIES = ["솜솜미온느 시리즈", "과학책 시리즈"]
MAX_PDF_MB = 50
KST = timezone(timedelta(hours=9))


def fail(msg: str) -> None:
    print(f"::error::{msg}")
    sys.exit(1)


def summary(lines: list[str]) -> None:
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    text = "\n".join(lines) + "\n"
    print(text)
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write(text)


def clean_text(v, limit: int) -> str:
    return re.sub(r"[\x00-\x1f\x7f]", "", str(v)).strip()[:limit]


def build_entry(book_id: str, meta: dict) -> dict:
    title = clean_text(meta.get("title", ""), 120)
    if not title:
        fail(f"{book_id}.json에 title이 없습니다.")
    category = meta.get("category")
    if category not in CATEGORIES:
        category = CATEGORIES[0] if "솜솜미온느" in title else CATEGORIES[1]
    entry = {"id": book_id, "title": title,
             "author": clean_text(meta.get("author") or "소미 아빠", 40),
             "category": category}
    if meta.get("series"):
        entry["series"] = clean_text(meta["series"], 60)
        if isinstance(meta.get("volume"), int) and 0 < meta["volume"] < 1000:
            entry["volume"] = meta["volume"]
        if meta.get("volumeUnit") in ("화", "권"):
            entry["volumeUnit"] = meta["volumeUnit"]
    tags = meta.get("tags") if isinstance(meta.get("tags"), list) else []
    entry["tags"] = [clean_text(t, 20) for t in tags if clean_text(t, 20)][:12]
    return entry


def next_version_name(old_pdf: str, book_id: str, repo: Path) -> str:
    m = re.search(r"-v(\d+)\.pdf$", old_pdf)
    n = int(m.group(1)) + 1 if m else 2
    while (repo / "books" / f"{book_id}-v{n}.pdf").exists():
        n += 1
    return f"{book_id}-v{n}"


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        fail(f"명령 실패: {' '.join(cmd[:3])} … {(r.stderr or r.stdout)[-300:]}")


def main() -> None:
    if len(sys.argv) < 2:
        fail("usage: process_inbox.py <inbox 폴더> [저장소 폴더]")
    inbox = Path(sys.argv[1])
    repo = Path(sys.argv[2] if len(sys.argv) > 2 else ".").resolve()
    books_path = repo / "books.json"
    books = json.loads(books_path.read_text(encoding="utf-8"))
    by_id = {b["id"]: b for b in books}

    pdfs = sorted(inbox.glob("*.pdf"))
    if not pdfs:
        summary(["inbox에 PDF가 없어서 할 일이 없습니다."])
        return

    # 1) 먼저 전부 검사 (하나라도 틀리면 아무것도 안 바꿈)
    jobs = []
    for pdf in pdfs:
        stem = pdf.stem
        if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", stem):
            fail(f"파일 이름은 영어 소문자·숫자·하이픈만 가능합니다: {pdf.name}")
        meta_path = inbox / f"{stem}.json"
        if not meta_path.exists():
            fail(f"{stem}.json이 없습니다. PDF와 같은 이름의 JSON을 함께 올려 주세요.")
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as e:
            fail(f"{meta_path.name} JSON 형식 오류: {e}")
        if not isinstance(meta, dict):
            fail(f"{meta_path.name}은 JSON 객체여야 합니다.")
        with open(pdf, "rb") as f:
            if f.read(5) != b"%PDF-":
                fail(f"PDF 파일이 아닙니다: {pdf.name}")
        if pdf.stat().st_size > MAX_PDF_MB * 1e6:
            fail(f"{pdf.name}이 {MAX_PDF_MB}MB를 넘습니다.")
        book_id = re.sub(r"-v\d+$", "", stem)
        jobs.append((pdf, book_id, build_entry(book_id, meta)))

    # 2) 처리
    today = datetime.now(KST).strftime("%Y-%m-%d")
    lines = ["## 피클 inbox 처리 결과", ""]
    for pdf, book_id, entry in jobs:
        old = by_id.get(book_id)
        if old:
            name = next_version_name(old["pdf"], book_id, repo)
        else:
            name = book_id
        out_pdf = repo / "books" / f"{name}.pdf"
        out_cover_stem = repo / "books" / "covers" / name
        out_cover_stem.parent.mkdir(parents=True, exist_ok=True)
        run([sys.executable, str(repo / "tools" / "optimize_pdf.py"), str(pdf), str(out_pdf), "85", "1600"])
        run(["pdftoppm", "-f", "1", "-l", "1", "-jpeg", "-jpegopt", "quality=85",
             "-scale-to-x", "480", "-scale-to-y", "-1", "-singlefile", str(out_pdf), str(out_cover_stem)])
        entry["pdf"] = f"./books/{name}.pdf"
        entry["cover"] = f"./books/covers/{name}.jpg"
        size_mb = out_pdf.stat().st_size / 1e6
        if old:
            for key in ("pdf", "cover"):  # 옛 파일 정리 (서비스 워커가 기기에서도 지움)
                p = repo / old[key].lstrip("./")
                if p.exists() and p.name not in (out_pdf.name, out_cover_stem.name + ".jpg"):
                    subprocess.run(["git", "-C", str(repo), "rm", "-q", "--", str(p)], check=False)
            keep = {k: old[k] for k in ("added", "hidden", "short") if k in old}
            old.clear()
            old.update({**entry, **keep})
            lines.append(f"- 수정본 교체: **{entry['title']}** → `{name}.pdf` ({size_mb:.1f}MB, 공개 상태 유지)")
        else:
            entry["added"] = today
            entry["hidden"] = True
            books.append(entry)
            by_id[book_id] = entry
            lines.append(f"- 새 책(숨김): **{entry['title']}** → `{name}.pdf` ({size_mb:.1f}MB)")
        if size_mb > 5:
            lines.append(f"  - ⚠️ 압축 후에도 {size_mb:.1f}MB입니다. 그림 형식을 확인해 주세요.")

    books_path.write_text(json.dumps(books, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    json.loads(books_path.read_text(encoding="utf-8"))  # 문법 검사
    lines += ["", "새 책은 admin.html에서 스위치를 켜면 공개됩니다."]
    summary(lines)


if __name__ == "__main__":
    main()
