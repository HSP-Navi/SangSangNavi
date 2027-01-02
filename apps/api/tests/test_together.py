"""2차 시안의 '함께': 게시판과 뽐내기, 별명. 지금 화면에는 없지만 서버에는 남아 있다."""

from app.students import create_student
from people import day, join_app  # noqa: F401


# ---------------------------------------------------------------- 게시판


def test_boards(client, login, join_app, mock):
    h = login("jiwoo")
    board = lambda k, who=h: client.get("/api/posts", headers=who, params={"board": k}).json()["items"]  # noqa: E731
    assert board("new") and board("move") and board("class")[0]["courseId"]
    assert board("track") and all({p["track1"], p["track2"]} & {"kic", "bigdata"} for p in board("track"))
    assert board("color") and len({p["color"] for p in board("color")}) <= 2
    write = lambda **body: client.post("/api/posts", headers=h, json=body)  # noqa: E731
    post = write(board="new", title="동아리 추천해 주세요").json()
    assert post["mine"] and post["author"] == "지도보는나비 · 25학번 재학생" and post["body"] == ""
    mix = write(board="track", title="과제 같이 해요").json()
    assert (mix["track1"], mix["track2"]) == ("kic", "bigdata")
    base = next(s for s in mock["exampleStudents"] if s["id"] == "jiwoo")["profile"]
    near, far = (join_app(n, roadmaps=[], profile=base | {"track1": a, "track2": b}) for n, a, b in (("near", "web", "kic"), ("far", "web", "ux")))
    assert mix["id"] in {p["id"] for p in board("track", near)} and mix["id"] not in {p["id"] for p in board("track", far)}  # 트랙 하나만 같아도 보인다
    assert write(board="color", title="정리하는 사람 모여요").status_code in (201, 422)
    assert write(board="class", title="과목을 안 골랐어요").status_code == 422 and write(board="new", title="  ").status_code == 422
    assert write(board="class", title="복습 방법", courseId="V020010").json()["courseId"] == "V020010"
    other = join_app("a", nickname="가나")
    seen = next(p for p in board("new", other) if p["id"] == post["id"])
    assert not seen["mine"] and "jiwoo" not in str(seen)
    comment = client.post(f"/api/posts/{post['id']}/comments", headers=other, json={"body": "사진 동아리요"}).json()["comments"][0]
    assert comment["mine"] and client.delete(f"/api/posts/{post['id']}/comments/{comment['id']}", headers=h).status_code == 404
    assert client.delete(f"/api/posts/{post['id']}/comments/{comment['id']}", headers=other).status_code == 204
    assert client.delete(f"/api/posts/{post['id']}", headers=other).status_code == 404
    client.post(f"/api/posts/{post['id']}/reports", headers=other, json={"reason": "광고·홍보"})
    assert client.delete(f"/api/posts/{post['id']}", headers=h).status_code == 204
    assert all(p["id"] != post["id"] for p in client.get("/api/shared", headers=h).json()["posts"])


def test_default_nickname_never_shows_who(client, join_app, db, mock):
    h = join_app("a")
    name = client.get("/api/me", headers=h).json()["nickname"]
    assert name and "홍길동" not in name
    assert "nickname" not in client.get("/api/me", headers=h).json()["student"]
    transfer = next(s for s in mock["exampleStudents"] if s["profile"]["admission"] == "편입")
    create_student(db, transfer | {"id": "t1", "persona": None})
    db.commit()


def test_friends_only_scope_cannot_publish(client, join_app):
    h = join_app("a", shareScope="친구만")
    r = client.post("/api/roads", headers=h, json={"roadmapId": "r-main", "title": "내 길"})
    assert r.status_code == 403 and "친구만" in r.json()["detail"]


# ---------------------------------------------------------------- 뽐내기


def test_showcase(client, login, join_app):
    h, other = login("jiwoo"), join_app("a", nickname="가나")
    look = lambda who: client.get("/api/showcase", headers=who).json()["items"]  # noqa: E731
    before = look(h)
    assert before and all(x["example"] and not x["mine"] and x["wing"] for x in before) and "ex-" not in str([{k: v for k, v in x.items() if k != "id"} for x in before])
    assert not any(x["nickname"] == "가나" for x in before)  # 올린 사람만 보인다
    for _ in range(2):
        assert client.put("/api/me/showcase", headers=other).status_code in (200, 204)
    card = next(x for x in look(h) if x["nickname"] == "가나")
    assert not card["mine"] and not card["example"] and card["likes"] == 0 and "홍길동" not in str(card) and set(card["tracks"]) == {"kic", "bigdata"}
    assert next(x for x in look(other) if x["nickname"] == "가나")["mine"]
    for _ in range(2):  # 두 번 눌러도 한 번
        assert client.put(f"/api/showcase/{card['id']}/like", headers=h).status_code in (200, 204)
    assert [(x["likes"], x["liked"]) for x in look(h) if x["id"] == card["id"]] == [(1, True)]
    assert client.put(f"/api/showcase/{card['id']}/like", headers=other).status_code == 422  # 내 카드
    assert client.put("/api/showcase/없는카드/like", headers=h).status_code == 404
    client.delete(f"/api/showcase/{card['id']}/like", headers=h)
    assert [(x["likes"], x["liked"]) for x in look(h) if x["id"] == card["id"]] == [(0, False)]
    client.put(f"/api/showcase/{card['id']}/like", headers=h)
    assert client.delete("/api/me/showcase", headers=other).status_code == 204 and len(look(h)) == len(before)
    client.put("/api/me/showcase", headers=other)
    assert client.delete("/api/me", headers=other).status_code == 204 and len(look(h)) == len(before)  # 탈퇴하면 카드도 사라진다
