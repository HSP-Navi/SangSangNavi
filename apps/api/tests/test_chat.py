"""꿀수다, 친구, 1:1 대화, 멘토링, 둘러보기."""
import datetime as dt
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import pytest

from app import chat, demo
from app.config import settings
from app.db import SessionLocal, engine
from app.models import Alumni, Friendship, MentorThread, Room, RoomMember, RoomMessage, Student
from app.routers import friends as friends_api
from people import day, join_app  # noqa: F401

ALGO = "c:V020010"  # 알고리즘. 김지우가 지금 듣는다
PAIR = "p:bigdata+kic"


@pytest.fixture(autouse=True)
def quiet(monkeypatch):
    """예시 나비의 자동 대답은 따로 시험한다."""
    monkeypatch.setattr(demo, "answer", lambda *_: None)


def say(client, who, key, body="안녕하세요", **more):
    return client.post(f"/api/rooms/{key}/messages", headers=who, json={"body": body} | more)


def join(client, who, key, anon=True):
    r = client.put(f"/api/rooms/{key}/me", headers=who, json={"anon": anon})
    assert r.status_code == 200, r.text
    return r.json()


def read(client, who, key, **params):
    return client.get(f"/api/rooms/{key}", headers=who, params=params).json()


def friends(client, who):
    return client.get("/api/friends", headers=who).json()


def befriend(client, a, b) -> int:
    """a가 코드로 신청하고 b가 받는다."""
    code = friends(client, b)["code"]
    ident = client.post("/api/friends/requests", headers=a, json={"code": code}).json()["id"]
    assert client.post(f"/api/friends/requests/{ident}/accept", headers=b).status_code == 204
    return ident


# ---------------------------------------------------------------- 방


def test_read_without_joining_and_join_with_a_nickname(client, join_app, day):
    a, b = join_app("a"), join_app("b")
    r = read(client, a, ALGO)
    assert r["title"] == "알고리즘" and r["people"] == 6 and r["me"] is None and r["canInform"] and "ex-" not in str(r)
    assert say(client, a, ALGO).status_code == 403  # 읽을 수는 있어도 쓰려면 참여해야 한다
    mine = join(client, a, ALGO)
    assert mine["me"]["nick"] == r["suggest"] and mine["people"] == 7 and "홍길동" not in str(mine)
    assert join(client, b, ALGO)["me"]["nick"] != mine["me"]["nick"]
    assert client.delete(f"/api/rooms/{ALGO}/me", headers=a).status_code == 204 and read(client, b, ALGO)["people"] == 7
    assert say(client, a, ALGO).status_code == 403
    assert join(client, a, ALGO)["me"]["nick"] == mine["me"]["nick"]  # 나갔다 와도 같은 별명
    shown = join(client, a, ALGO, anon=False)
    assert shown["people"] == 8 and say(client, a, ALGO).json()["author"] == "홍길동"


def test_who_can_enter_which_room(client, join_app, day, mock):
    a = join_app("a")
    first = join_app("first", profile={"currentTerm": 2, "track1": None, "track2": None})
    other = join_app("other", profile={"track1": "web", "track2": "ux"})
    moved = join_app("moved", profile={"admission": "편입", "currentTerm": 6})
    status = lambda who, key: client.get(f"/api/rooms/{key}", headers=who).status_code  # noqa: E731
    assert [status(a, k) for k in (PAIR, "f", "m", "c:없는과목", "x", "d:1", "d:abc", "p:kic")] == [200, 200, 403, 404, 404, 404, 404, 403]
    assert status(first, PAIR) == 403 and status(other, PAIR) == 403 and status(moved, "m") == 200 and status(other, "p:ux+web") == 200
    assert client.get("/api/rooms", headers=a).json()["trackRoom"] == PAIR and client.get("/api/rooms", headers=first).json()["trackRoom"] is None
    assert PAIR not in client.get("/api/rooms", headers=other).json()["people"]
    assert client.get(f"/api/rooms/{PAIR}").status_code == 401


def test_only_changes_are_sent(client, join_app, day):
    a, b = join_app("a"), join_app("b")
    for who in (a, b):
        join(client, who, ALGO)
    rev = read(client, a, ALGO)["rev"]
    still = read(client, a, ALGO, rev=rev)
    assert still["changed"] is False and "messages" not in still and still["here"] == 2
    said = say(client, b, ALGO, " 저도 할래요 ").json()
    assert said["body"] == "저도 할래요" and said["mine"] and said["at"].endswith("+09:00")
    new = read(client, a, ALGO, rev=rev)
    assert new["changed"] and new["messages"][-1]["id"] == said["id"] and not new["messages"][-1]["mine"]
    client.post(f"/api/rooms/{ALGO}/typing", headers=b)
    assert read(client, a, ALGO, rev=new["rev"])["typing"] == [said["author"]] and read(client, b, ALGO, rev=new["rev"])["typing"] == []


def test_server_writes_the_introduction(client, login, join_app, day):
    a = join_app("a")
    join(client, a, ALGO)
    tags = say(client, a, ALGO).json()
    assert tags["term"] == "" and tags["tags"][0].endswith("분반") and len(tags["tags"]) == 2 and "OO 교수님" in tags["tags"][1]
    past = read(client, a, "c:P010075")  # 정보학의 이해: 지난 학기에 들었다
    assert past["myTerm"] == "26년 1학기" and past["canInform"]
    planned = next(x["refId"] for x in client.get("/api/me", headers=a).json()["student"]["roadmaps"][0]["leaves"] if x["kind"] == "교과")
    assert read(client, a, f"c:{planned}")["myTerm"].endswith("예정") and read(client, a, "c:GEN0386")["myTerm"] == "관심 있어요"
    join(client, a, PAIR)
    assert say(client, a, PAIR).json()["tags"] == ["2학년", "1트랙 지식정보문화 · 2트랙 빅데이터"]


def test_kinds_of_messages(client, join_app, day):
    a = join_app("a")
    for key in (ALGO, PAIR, "c:GEN0386"):
        join(client, a, key)
    assert say(client, a, ALGO, kind="info").status_code == 422  # 갈래를 골라야 한다
    assert say(client, a, ALGO, kind="info", category="시험").json()["category"] == "시험"
    assert say(client, a, "c:GEN0386", kind="info", category="시험").status_code == 403  # 안 들은 수업
    assert say(client, a, ALGO, kind="crew").status_code == 422 and say(client, a, PAIR, kind="crew").status_code == 201
    plan = say(client, a, PAIR, kind="plan", plan={"name": "3학년 1학기", "items": ["P017019", "custom-몰래", "없는것"]}).json()["plan"]
    assert plan == {"name": "3학년 1학기", "items": [{"refId": "P017019", "name": "지식문화경영"}]}
    reply = say(client, a, PAIR, "좋아요", replyTo=(first := read(client, a, PAIR)["messages"][0]["id"])).json()
    assert reply["replyTo"] == first and say(client, a, ALGO, replyTo=first).status_code == 404  # 다른 방의 말에는 답할 수 없다
    for bad in ("", "   ", "가" * 501, "연락 주세요 010-1234-5678", "open.kakao.com/o/abc", "a@b.co"):
        assert say(client, a, ALGO, bad).status_code == 422


def test_like_and_delete(client, join_app, day):
    a, b = join_app("a"), join_app("b")
    for who in (a, b):
        join(client, who, ALGO)
    said = say(client, a, ALGO).json()["id"]
    path = f"/api/rooms/{ALGO}/messages/{said}"
    answer = say(client, b, ALGO, "네", replyTo=said).json()["id"]
    for _ in range(2):  # 두 번 눌러도 한 번
        assert client.put(f"{path}/like", headers=b).status_code == 204
    seen = lambda who: {m["id"]: m for m in read(client, who, ALGO)["messages"]}  # noqa: E731
    assert (seen(b)[said]["likes"], seen(b)[said]["liked"], seen(a)[said]["liked"]) == (1, True, False)
    assert client.put(f"{path}/like", headers=a).status_code == 422
    client.delete(f"{path}/like", headers=b)
    assert seen(a)[said]["likes"] == 0
    client.put(f"{path}/like", headers=b)
    assert client.delete(path, headers=b).status_code == 403 and client.delete(path, headers=a).status_code == 204
    assert said not in seen(b) and seen(b)[answer]["replyTo"] is None


def test_report_hides_for_me_and_reaches_admin(client, admin, join_app, day):
    a, b = join_app("a"), join_app("b")
    first, second = (m["id"] for m in read(client, a, ALGO)["messages"][:2])
    seen = lambda who: [m["id"] for m in read(client, who, ALGO)["messages"]]  # noqa: E731
    path = f"/api/rooms/{ALGO}/messages/{first}/reports"
    assert client.get("/api/admin/moderation", headers=admin).json()["messages"] == []  # 신고 전에는 관리자도 대화를 못 본다
    for _ in range(2):
        assert client.post(path, headers=a, json={"reason": "광고·홍보"}).status_code == 204
    assert first not in seen(a) and first in seen(b)
    found = client.get("/api/admin/moderation", headers=admin).json()["messages"]
    assert len(found) == 1 and found[0]["reasons"] == ["광고·홍보"] and found[0]["room"] == "알고리즘" and found[0]["student"].startswith("학생-")
    rev = read(client, b, ALGO)["rev"]
    client.patch("/api/admin/moderation", headers=admin, json={"hiddenMessages": [first, second]})
    assert read(client, b, ALGO, rev=rev)["changed"] and first not in seen(b) and second in seen(b)  # 신고 안 된 말은 가려지지 않는다
    client.delete(f"/api/admin/message-reports/{first}", headers=admin)
    assert first in seen(a) and first in seen(b)
    join(client, a, ALGO)
    mine = say(client, a, ALGO).json()["id"]
    assert client.post(f"/api/rooms/{ALGO}/messages/{mine}/reports", headers=a).status_code == 422


def test_unread_and_last(client, join_app, day):
    a, b = join_app("a"), join_app("b")
    for who in (a, b):
        join(client, who, ALGO)
    mine = lambda who: client.get("/api/rooms", headers=who).json()["mine"][0]  # noqa: E731
    assert mine(a)["unread"] == 0  # 들어오기 전의 말은 새 말이 아니다
    say(client, b, ALGO, "하나")
    say(client, b, ALGO, "둘")
    assert mine(a)["unread"] == 2 and mine(a)["last"]["body"] == "둘" and mine(b)["unread"] == 0 and mine(b)["last"]["mine"]
    read(client, a, ALGO)
    assert mine(a)["unread"] == 0


def test_message_limit(client, join_app, day, monkeypatch):
    monkeypatch.setattr(chat, "PER_MINUTE", 2)
    a = join_app("a")
    for key in (ALGO, PAIR):
        join(client, a, key)
    assert [say(client, a, k).status_code for k in (ALGO, PAIR, ALGO)] == [201, 201, 429]  # 방을 옮겨 다녀도 함께 센다


# ---------------------------------------------------------------- 친구


def test_example_friends(client, login):
    h = login("jiwoo")
    r = friends(client, h)
    assert r["code"] == "NABI-1206" and [f["name"] for f in r["received"]] == ["보리"] and r["sent"] == []
    by = {f["name"]: f for f in r["friends"]}
    assert by["모카"]["plan"]["destination"]["name"] == "사서" and by["모카"]["plan"]["same"] == 4 and by["구름"]["plan"] is None  # 공개 범위가 비공개
    assert "ex-" not in str(r) and "NABI-2048" not in str(r)
    assert [m["body"] for m in read(client, h, f"d:{by['모카']['id']}")["messages"]] == ["오늘 서지정보 과제 했어요?", "저는 아직이에요. 내일 같이 할래요?"]
    assert client.post(f"/api/friends/requests/{r['received'][0]['id']}/accept", headers=h).status_code == 204
    r = friends(client, h)
    assert len(r["friends"]) == 3 and not r["received"]
    assert client.post("/api/demo/login", json={"studentId": "ex-moka"}).status_code == 404


def test_direct_messages(client, join_app, day):
    a, b, c = join_app("a", nickname="가나"), join_app("b", nickname="다라"), join_app("c")
    key = f"d:{befriend(client, a, b)}"
    assert say(client, a, key, "안녕").json()["author"] == "가나" and say(client, a, key, kind="ask").status_code == 422
    assert friends(client, b)["friends"][0]["unread"] == 1 and friends(client, b)["friends"][0]["last"]["body"] == "안녕"
    assert read(client, b, key)["messages"][0]["author"] == "가나" and friends(client, b)["friends"][0]["unread"] == 0
    assert client.get(f"/api/rooms/{key}", headers=c).status_code == 404 and say(client, c, key).status_code == 404
    assert all(not m["key"].startswith("d:") for m in client.get("/api/rooms", headers=a).json()["mine"])
    assert client.put(f"/api/rooms/{key}/me", headers=a, json={"anon": True}).status_code == 422
    assert client.delete(f"/api/friends/{key[2:]}", headers=c).status_code == 404
    assert client.delete(f"/api/friends/{key[2:]}", headers=b).status_code == 204  # 끊으면 대화도 사라진다
    assert friends(client, a)["friends"] == [] and client.get(f"/api/rooms/{key}", headers=a).status_code == 404


def test_friend_from_an_anonymous_message(client, join_app, day, db):
    a, b = join_app("a"), join_app("b")
    for who in (a, b):
        join(client, who, ALGO)
        join(client, who, PAIR)
    first, second = say(client, b, ALGO).json(), say(client, b, PAIR).json()
    r = client.post("/api/friends/requests", headers=a, json={"messageId": first["id"]}).json()
    assert r["status"] == "pending" and r["name"] == first["author"] and r["anon"] and r["about"].startswith("알고리즘 · ")
    got = friends(client, b)["received"][0]
    assert got["name"] == read(client, a, ALGO)["me"]["nick"] and "홍길동" not in str(got)
    seen = lambda key: read(client, a, key)["messages"][-1]  # noqa: E731
    assert seen(ALGO)["asked"] and not seen(PAIR)["asked"]  # 다른 방의 별명이 같은 사람이라고 말해 주지 않는다
    again = client.post("/api/friends/requests", headers=a, json={"messageId": second["id"]})
    assert again.status_code == 201 and again.json()["id"] is None and db.query(Friendship).filter(Friendship.asked_by == "a").count() == 1
    assert client.post("/api/friends/requests", headers=a, json={"messageId": first["id"]}).status_code == 409
    client.post(f"/api/friends/requests/{got['id']}/accept", headers=b)
    assert seen(ALGO)["friend"] == got["id"] and seen(PAIR)["friend"] is None
    assert friends(client, a)["friends"][0]["name"] == first["author"]
    mine = say(client, a, ALGO).json()["id"]
    assert client.post("/api/friends/requests", headers=a, json={"messageId": mine}).status_code == 422
    for bad in ({}, {"messageId": mine, "code": "NABI-1206"}):
        assert client.post("/api/friends/requests", headers=a, json=bad).status_code == 422


def test_friend_plan_hides_private_parts(client, join_app):
    a, b = join_app("a", shareScope="친구만", nickname="가나"), join_app("b", nickname="다라")
    ident = befriend(client, a, b)
    friend = lambda h: friends(client, h)["friends"][0]  # noqa: E731
    assert friend(b)["plan"] is None  # 보여 주기를 켜야 보인다
    assert client.patch(f"/api/friends/{ident}", headers=a, json={"shows": True}).status_code == 204
    assert friend(a)["visible"] and friend(b)["plan"]["items"]
    text = str(friend(b)["plan"])
    for secret in ("홍길동", "A+", "A0", "GEN0925", "사고와 표현", "'a'"):  # 이름, 성적, 지난 과목, 학생 id
        assert secret not in text
    client.patch(f"/api/friends/{ident}", headers=b, json={"shows": True})  # 내가 켜도 공개 범위가 '나만'이면 안 보인다
    assert friend(b)["shows"] and not friend(b)["visible"] and friend(a)["plan"] is None


def test_refused_friend_cannot_tell(client, join_app):
    a, b = join_app("a"), join_app("b")
    code_a, code_b = friends(client, a)["code"], friends(client, b)["code"]
    ask = lambda h, code: client.post("/api/friends/requests", headers=h, json={"code": code})  # noqa: E731
    sent, received = (lambda: friends(client, a)["sent"]), (lambda: friends(client, b)["received"])
    ident = ask(a, code_b.lower()).json()["id"]
    assert client.delete(f"/api/friends/requests/{ident}", headers=b).status_code == 204
    assert [x["id"] for x in sent()] == [ident] and ask(a, code_b).status_code == 409 and received() == []
    assert client.delete(f"/api/friends/requests/{ident}", headers=a).status_code == 204 and sent() == []
    again = ask(a, code_b)
    assert again.status_code == 201 and again.json()["status"] == "pending" and sent() and received() == []
    client.delete(f"/api/friends/requests/{ident}", headers=a)
    assert ask(b, code_a).json()["status"] == "pending"  # 취소한 신청을 받아 준 것으로 치지 않는다
    assert client.post(f"/api/friends/requests/{ident}/accept", headers=a).status_code == 204


def test_friend_request_errors(client, join_app, monkeypatch):
    a, b = join_app("a"), join_app("b")
    code = friends(client, a)["code"]
    ask = lambda code: client.post("/api/friends/requests", headers=a, json={"code": code})  # noqa: E731
    assert ask(code).status_code == 422 and ask("NABI-12").status_code == 422
    with SessionLocal() as s:
        used = {s_.friend_code for s_ in s.query(Student)}
    assert ask(next(c for c in (f"NABI-{n:04d}" for n in range(40)) if c not in used)).status_code == 404
    monkeypatch.setattr(friends_api, "MAX_SENT", 1)
    first = ask("NABI-2048")
    assert first.status_code == 201 and ask("NABI-7731").status_code == 429
    ident = first.json()["id"]
    assert client.post(f"/api/friends/requests/{ident}/accept", headers=b).status_code == 404  # 남의 신청
    assert client.post(f"/api/friends/requests/{ident}/accept", headers=a).status_code == 404  # 내가 보낸 것은 내가 못 받는다
    assert client.patch(f"/api/friends/{ident}", headers=a, json={"shows": True}).status_code == 404


def test_both_ask_each_other(client, join_app):
    a, b = join_app("a"), join_app("b")
    codes = friends(client, a)["code"], friends(client, b)["code"]
    client.post("/api/friends/requests", headers=a, json={"code": codes[1]})
    r = client.post("/api/friends/requests", headers=b, json={"code": codes[0]}).json()
    assert r["status"] == "accepted" and say(client, a, f"d:{r['id']}").status_code == 201


# ---------------------------------------------------------------- 둘러보기


def test_each_guest_gets_an_own_copy(client, db, mock):
    start = lambda: client.post("/api/demo/start")  # noqa: E731
    one, two = start().json(), start().json()
    h, h2 = ({"Authorization": f"Bearer {x['token']}"} for x in (one, two))
    assert one["student"]["id"] != two["student"]["id"] and one["example"] and one["student"]["profile"]["name"] == "김지우"
    assert [f["name"] for f in friends(client, h)["friends"]] == ["모카", "구름"] and friends(client, h)["friends"][0]["unread"] == 0
    assert friends(client, h)["code"] != friends(client, h2)["code"]
    client.put("/api/me", headers=h, json={"student": one["student"] | {"history": []}, "version": one["version"]})
    join(client, h, ALGO)
    said = say(client, h, ALGO).json()["id"]
    client.delete(f"/api/friends/{friends(client, h)['friends'][0]['id']}", headers=h)
    assert client.get("/api/me", headers=h2).json()["student"]["history"] and len(friends(client, h2)["friends"]) == 2
    after = client.post("/api/me/reset", headers=h).json()
    assert after["student"] == one["student"] and len(friends(client, h)["friends"]) == 2 and client.get("/api/rooms", headers=h).json()["mine"] == []
    assert said not in [m["id"] for m in read(client, h2, ALGO)["messages"]]
    assert {s["id"] for s in client.get("/api/demo/students").json()["items"]} == {s["id"] for s in mock["exampleStudents"]}  # 사본은 목록에 없다
    db.query(Student).filter(Student.id == one["student"]["id"]).update({"updated_at": chat.now() - dt.timedelta(days=4)})
    db.commit()
    start()
    assert client.get("/api/me", headers=h).status_code == 401 and client.get("/api/me", headers=h2).status_code == 200  # 오래된 것만 지운다


def test_guest_can_leave(client):
    h = {"Authorization": f"Bearer {client.post('/api/demo/start').json()['token']}"}
    assert client.delete("/api/me", headers=h).status_code == 204 and client.get("/api/me", headers=h).status_code == 401


def test_no_demo_helpers_in_real_use(client, join_app, monkeypatch):
    a = join_app("a")
    monkeypatch.setattr(settings, "demo_mode", False)
    assert client.post("/api/demo/start").status_code == 404
    client.post("/api/friends/requests", headers=a, json={"code": "NABI-2048"})
    with SessionLocal() as s:
        s.query(Friendship).filter(Friendship.asked_by == "a").update({"created_at": chat.now() - dt.timedelta(minutes=5)})
        s.commit()
    assert friends(client, a)["friends"] == []  # 예시 나비가 저절로 받아 주지 않는다


def test_reset_example_student(client, login, join_app):
    h = login("jiwoo")
    first = client.get("/api/me", headers=h).json()
    client.put("/api/me", headers=h, json={"student": first["student"] | {"history": [], "roadmaps": []}, "version": first["version"], "settings": {"screen": {"pi": 1}}})
    after = client.post("/api/me/reset", headers=h).json()
    assert after["student"] == first["student"] == client.get("/api/me", headers=h).json()["student"]
    assert client.post("/api/me/reset", headers=join_app("a")).status_code == 403  # 진짜 학생의 기록은 되돌리기로 못 지운다


def test_three_reports_hide_a_message(client, join_app, admin):
    who = [join_app(x) for x in "abcd"]
    for h in who:
        join(client, h, ALGO)
    bad = say(client, who[0], ALGO, "광고예요").json()["id"]
    sees = lambda h: bad in [m["id"] for m in read(client, h, ALGO)["messages"]]  # noqa: E731
    for n, h in enumerate(who[1:], 1):
        for _ in range(2):  # 한 사람이 두 번 눌러도 한 번이다
            client.post(f"/api/rooms/{ALGO}/messages/{bad}/reports", headers=h, json={"reason": "광고·홍보"})
        assert sees(who[0]) == (n < 3)
    assert client.delete(f"/api/admin/message-reports/{bad}", headers=admin).status_code == 204 and sees(who[1])  # 관리자가 보고 괜찮으면 다시 보인다


def test_example_butterflies_answer(client, join_app, day, monkeypatch, db):
    monkeypatch.undo()  # 자동 대답을 켠다
    a = join_app("a")
    join(client, a, ALGO)
    said = say(client, a, ALGO, "시험 범위가 어디까지예요?", kind="ask").json()
    later = lambda s: db.query(RoomMessage).filter_by(id=said["id"]).update({"created_at": chat.now() - dt.timedelta(seconds=s)}) and db.commit()  # noqa: E731
    later(2)
    assert read(client, a, ALGO)["typing"] and read(client, a, ALGO)["messages"][-1]["id"] == said["id"]
    later(5)
    for _ in range(3):  # 여러 번 읽어도 한 번만 답한다
        r = read(client, a, ALGO)
    assert [m["replyTo"] for m in r["messages"]].count(said["id"]) == 1 and r["messages"][-1]["body"] in demo.ROOM_LINES["ask"]
    b = join_app("b")
    join(client, b, ALGO)
    say(client, b, ALGO, "저는 3장까지로 들었어요")
    again = say(client, a, ALGO, "고마워요").json()
    db.query(RoomMessage).filter_by(id=again["id"]).update({"created_at": chat.now() - dt.timedelta(seconds=5)})
    db.commit()
    r = read(client, a, ALGO)
    assert r["messages"][-1]["id"] == again["id"] and not r["typing"]  # 사람끼리 이야기하는 중에는 끼어들지 않는다
    assert client.get("/api/rooms", headers=a).json()["exampleAnswers"] is True
    ident = client.post("/api/friends/requests", headers=a, json={"code": "NABI-4462"}).json()["id"]
    db.query(Friendship).filter_by(id=ident).update({"created_at": chat.now() - dt.timedelta(seconds=6)})
    db.commit()
    friend = friends(client, a)["friends"][0]
    assert friend["id"] == ident and friend["unread"] == 1 and friend["last"]["body"] == demo.GREETING


# ---------------------------------------------------------------- 멘토링


def test_mentoring(client, join_app):
    a, b = join_app("a"), join_app("b")
    ask = lambda who, alumni="s3", **more: client.post(f"/api/mentoring/{alumni}/messages", headers=who, json={"body": "수업은 어떤 순서로 들었어요?"} | more)  # noqa: E731
    first = ask(a, topic="수업 듣는 순서", showsPlan=True, question="order").json()
    assert first["waiting"] and first["topic"] == "수업 듣는 순서" and first["messages"][0]["question"] == "order" and first["example"]
    assert ask(a).status_code == 409 and ask(b, "r1").status_code == 404 and ask(b, "없는선배").status_code == 404
    assert ask(b, body="제 번호는 010-1234-5678").status_code == 422
    answer = lambda who, *lines: client.post("/api/mentoring/s3/answers", headers=who, json={"messages": list(lines)})  # noqa: E731
    assert answer(b, {"body": "안녕하세요"}).status_code == 404
    done = answer(a, {"body": "안녕하세요", "greeting": True}, {"body": "자료구조부터 들었어요", "question": "order", "items": ["V020010"]}).json()
    assert not done["waiting"] and [m["mine"] for m in done["messages"]] == [False if n else True for n in range(3)] and done["messages"][2]["items"] == ["V020010"]
    assert len(answer(a, {"body": "또 답하기"}).json()["messages"]) == 3  # 기다리는 질문이 없으면 답이 늘지 않는다
    ids = [m["id"] for m in done["messages"]]
    assert client.patch("/api/mentoring/s3", headers=a, json={"kept": [ids[2], ids[0], 999]}).json()["kept"] == [ids[2]]  # 선배의 말만 남길 수 있다
    meet = ask(a, body="화상으로 만날 수 있을까요?", appointment={"way": "화상 20분", "when": "화요일 저녁"}).json()
    assert meet["appointment"]["when"] == "화요일 저녁"
    assert client.get("/api/mentoring", headers=b).json()["items"] == [] and len(client.get("/api/mentoring", headers=a).json()["items"]) == 1
    assert client.delete("/api/mentoring/s3", headers=a).status_code == 204 and client.get("/api/mentoring", headers=a).json()["items"] == []


def test_real_alumni_are_answered_by_the_center(client, join_app, admin, db):
    db.add(Alumni(id="real-1", is_example=False, data=db.get(Alumni, "s3").data | {"name": "정OO", "org": "어느 회사"}))
    db.commit()
    a = join_app("a")
    client.post("/api/mentoring/real-1/messages", headers=a, json={"body": "취업 준비는 언제부터 했어요?"})
    client.post("/api/mentoring/s3/messages", headers=a, json={"body": "취업 준비는 언제부터 했어요?"})
    assert client.post("/api/mentoring/real-1/answers", headers=a, json={"messages": [{"body": "꾸며 낸 답"}]}).status_code == 403
    waiting = client.get("/api/admin/mentoring", headers=admin).json()["items"]
    assert len(waiting) == 1 and waiting[0]["alumni"]["org"] == "어느 회사" and waiting[0]["student"].startswith("학생-") and "홍길동" not in str(waiting)
    assert client.post(f"/api/admin/mentoring/{waiting[0]['id']}/answers", headers=admin, json={"messages": [{"body": "3학년 겨울부터요"}]}).status_code == 204
    assert client.get("/api/admin/mentoring", headers=admin).json()["items"] == []
    real = next(t for t in client.get("/api/mentoring", headers=a).json()["items"] if t["alumniId"] == "real-1")
    assert not real["waiting"] and real["messages"][-1]["body"] == "3학년 겨울부터요" and not real["example"]


# ---------------------------------------------------------------- 탈퇴와 동시에 쓰기


def test_leaving_the_service_cleans_up(client, join_app, day, db):
    a, b = join_app("a"), join_app("b")
    ident = befriend(client, a, b)
    for who in (a, b):
        join(client, who, ALGO)
    said = say(client, b, ALGO, "먼저 갈게요").json()
    say(client, b, f"d:{ident}", "안녕")
    client.post("/api/mentoring/s3/messages", headers=b, json={"body": "수업 순서가 궁금해요"})
    assert client.delete("/api/me", headers=b).status_code == 204
    assert friends(client, a)["friends"] == [] and db.get(Room, f"d:{ident}") is None and db.query(MentorThread).filter_by(student_id="b").count() == 0
    left = read(client, a, ALGO)
    assert left["people"] == 7 and left["messages"][-1]["body"] == "먼저 갈게요" and left["messages"][-1]["author"] == said["author"] and not left["messages"][-1]["mine"]
    assert db.get(Student, "b") is None
    assert client.post("/api/friends/requests", headers=a, json={"messageId": said["id"]}).status_code == 404


@pytest.mark.skipif(not str(engine.url).startswith("postgresql"), reason="줄 잠금은 Postgres에서만 된다")
def test_many_people_at_once(client, day, join_app, db, monkeypatch):
    """열두 명이 한꺼번에 들어와 말해도 별명이 겹치지 않고, 바뀐 횟수를 잃지 않고, 예시 나비는 한 번만 답한다."""
    people, key = [join_app(f"s{n}") for n in range(12)], "c:P010155"
    with ThreadPoolExecutor(12) as pool:
        got = list(pool.map(lambda h: client.put(f"/api/rooms/{key}/me", headers=h, json={"anon": True}).status_code, people))
        assert got == [200] * 12
        said = list(pool.map(lambda h: say(client, h, key).status_code, people))
        assert said == [201] * 12
    nicks = Counter(db.scalars(RoomMember.__table__.select().with_only_columns(RoomMember.nick).where(RoomMember.room_key == key)))
    assert len(nicks) == 12 and read(client, people[0], key)["rev"] == 24 and len(read(client, people[0], key)["messages"]) == 12
    a, b = people[:2]
    codes = {0: friends(client, b)["code"], 1: friends(client, a)["code"]}
    with ThreadPoolExecutor(2) as pool:
        both = list(pool.map(lambda n: client.post("/api/friends/requests", headers=(a, b)[n], json={"code": codes[n]}).status_code, (0, 1)))
    assert set(both) <= {201, 409} and 201 in both and db.query(Friendship).filter(Friendship.a_id == "s0", Friendship.b_id == "s1").count() == 1
    monkeypatch.undo()
    join(client, a, ALGO)
    last = say(client, a, ALGO).json()["id"]
    db.query(RoomMessage).filter_by(id=last).update({"created_at": chat.now() - dt.timedelta(seconds=5)})
    db.commit()
    with ThreadPoolExecutor(8) as pool:
        list(pool.map(lambda _: read(client, a, ALGO), range(16)))
    assert [m["replyTo"] for m in read(client, a, ALGO)["messages"]].count(last) == 1
