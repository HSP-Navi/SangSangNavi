import io

import pytest
from openpyxl import Workbook, load_workbook

KINDS = ["courses", "offerings", "programs", "jobs", "rules", "timetable", "notices", "plans"]


def template(client, admin, kind, blank=False):
    r = client.get(f"/api/admin/templates/{kind}.xlsx", headers=admin, params={"blank": blank})
    assert r.status_code == 200
    return r.content


def upload(client, admin, kind, content, **params):
    return client.post(f"/api/admin/uploads/{kind}", headers=admin, params=params, files={"file": ("a.xlsx", content)})


def edited(content, change):
    book = load_workbook(io.BytesIO(content))
    change(book)
    out = io.BytesIO()
    book.save(out)
    return out.getvalue()


@pytest.mark.parametrize("mode", ["merge", "replace"])
@pytest.mark.parametrize("kind", KINDS)
def test_current_file_uploads_back_unchanged(client, admin, kind, mode):
    before = client.get("/api/reference").json()
    r = upload(client, admin, kind, template(client, admin, kind), mode=mode)
    if kind == "plans":  # 아직 올린 것이 없어 빈 파일이다
        assert r.status_code == 400
    else:
        assert r.json()["applied"], r.text
    assert client.get("/api/reference").json() == before


@pytest.mark.parametrize("kind", KINDS)
def test_blank_has_same_columns(client, admin, kind):
    full, blank = (load_workbook(io.BytesIO(template(client, admin, kind, b))) for b in (False, True))
    assert full.sheetnames == blank.sheetnames
    for sheet in blank.sheetnames:
        assert [c.value for c in full[sheet][1]] == [c.value for c in blank[sheet][1]]
    assert upload(client, admin, kind, template(client, admin, kind, True)).status_code == 400


def _column(sheet, name):
    return next(c.column for c in sheet[1] if c.value == name)


def test_edit_add_and_dry_run(client, admin):
    def change(book):
        s = book["과목"]
        s.cell(2, _column(s, "과목명"), "바뀐 이름")
        row = [c.value for c in s[2]]
        row[0], row[1] = "new-course", "새 과목"
        s.append(row)
    content = edited(template(client, admin, "courses"), change)
    before = client.get("/api/reference").json()["courses"]
    preview = upload(client, admin, "courses", content, dry_run=True).json()
    assert not preview["applied"] and preview["counts"]["과목"]["added"] == 1
    assert client.get("/api/reference").json()["courses"] == before
    assert upload(client, admin, "courses", content).json()["applied"]
    after = {c["id"]: c for c in client.get("/api/reference").json()["courses"]}
    assert after["new-course"]["name"] == "새 과목" and after[before[0]["id"]]["name"] == "바뀐 이름"
    assert len(after) == len(before) + 1
    assert client.get("/api/admin/uploads", headers=admin).json()["items"][0]["kind"] == "courses"


@pytest.mark.parametrize(("column", "value"), [("학점", "셋"), ("구분", "없는구분"), ("업무", "nochip:0.5"), ("트랙", "nope"),
                                               ("개설학기", "3"), ("과목명", None), ("선수과목", "ghost")])
def test_one_bad_cell_applies_nothing(client, admin, column, value):
    def change(book):
        s = book["과목"]
        s.cell(2, _column(s, "과목명"), "바뀐 이름")
        s.cell(3, _column(s, column)).value = value
    before = client.get("/api/reference").json()
    r = upload(client, admin, "courses", edited(template(client, admin, "courses"), change))
    assert r.status_code == 200 and not r.json()["applied"], r.text
    assert r.json()["errors"][0]["row"] == 3
    assert client.get("/api/reference").json() == before


def test_replace_keeps_retired_course_for_history(client, admin):
    removed = {}

    def change(book):
        s = book["과목"]
        last = max(c.row for c in s["A"] if c.value)  # 그 아래는 서식만 있는 빈 줄
        removed["id"] = s.cell(last, 1).value
        s.delete_rows(last)
    assert upload(client, admin, "courses", edited(template(client, admin, "courses"), change), mode="replace").json()["applied"]
    ref = client.get("/api/reference").json()
    assert removed["id"] not in {c["id"] for c in ref["courses"]}
    assert removed["id"] in {c["id"] for c in ref["retired"]["courses"]}


def test_offerings_drive_semester_list(client, admin):
    ids = [c["id"] for c in client.get("/api/reference").json()["courses"][:2]]

    def change(book):
        for i, yes in zip(ids, "YN", strict=True):
            book["개설과목"].append([2027, 1, i, None, yes, None])
    assert upload(client, admin, "offerings", edited(template(client, admin, "offerings", True), change)).json()["applied"]
    got = client.get("/api/courses", params={"year": 2027, "semester": 1}).json()
    assert got["source"] == "official" and [(c["id"], c["confirmed"]) for c in got["items"]] == [(ids[0], True), (ids[1], False)]
    assert client.get("/api/courses", params={"year": 2027, "semester": 2}).json()["source"] == "expected"


def test_bad_files(client, admin):
    assert upload(client, admin, "courses", b"not a zip").status_code == 400
    assert upload(client, admin, "courses", b"").status_code == 400
    assert upload(client, admin, "courses", b"0" * (5 * 1024 * 1024 + 1)).status_code == 413
    book, out = Workbook(), io.BytesIO()
    book.save(out)
    assert upload(client, admin, "courses", out.getvalue()).status_code == 400


def test_reference_is_revalidated_after_upload(client, admin):
    first = client.get("/api/reference")
    again = client.get("/api/reference", headers={"If-None-Match": first.headers["etag"]})
    assert again.status_code == 304 and not again.content

    def change(book):
        s = book["비교과"]
        s.cell(2, _column(s, "이름"), "바뀐 프로그램")
    assert upload(client, admin, "programs", edited(template(client, admin, "programs"), change)).json()["applied"]
    after = client.get("/api/reference", headers={"If-None-Match": first.headers["etag"]})
    assert after.status_code == 200 and after.json()["programs"][0]["name"] == "바뀐 프로그램"


def test_all_tracks_column(client, admin, mock):
    course = next(c for c in mock["courses"] if len(c["tracks"]) > 2 and "byTrack" in c)

    def row(book):
        sheet = book["과목"]
        return sheet, next(r for r in range(2, sheet.max_row + 1) if sheet.cell(r, 1).value == course["id"])

    def now():
        return next(c for c in client.get("/api/reference").json()["courses"] if c["id"] == course["id"])

    def old_template(book):
        sheet, _ = row(book)
        for name in ("전체트랙", "설명"):
            sheet.delete_cols(_column(sheet, name))

    def shrink(book):
        sheet, r = row(book)
        sheet.cell(r, _column(sheet, "전체트랙")).value = course["tracks"][0]
        sheet.cell(r, _column(sheet, "공유트랙")).value = None

    def wrong(book):
        sheet, r = row(book)
        sheet.cell(r, _column(sheet, "전체트랙")).value = "없는트랙"

    file = template(client, admin, "courses")
    assert upload(client, admin, "courses", edited(file, old_template)).json()["applied"]
    assert now() == course  # 예전 양식으로 올려도 셋째 트랙과 설명이 남는다
    assert not upload(client, admin, "courses", edited(file, wrong)).json()["applied"]
    assert upload(client, admin, "courses", edited(file, shrink)).json()["applied"]
    assert now()["tracks"] == course["tracks"][:1]
