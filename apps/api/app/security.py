"""토큰 인증. 학교 로그인(SSO)이 정해지면 `issue_token`을 부르는 곳만 바꾸면 된다."""
import base64
import hashlib
import hmac
import json
import time

from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session, lazyload

from .config import settings
from .db import get_db
from .models import Student


def _sign(body: str) -> str:
    return hmac.new(settings.secret_key.encode(), body.encode(), hashlib.sha256).hexdigest()


def issue_token(role: str, subject: str, ttl: int | None = None) -> str:
    payload = {"r": role, "s": subject, "e": int(time.time()) + (ttl or settings.token_days * 86400)}
    body = base64.urlsafe_b64encode(json.dumps(payload).encode()).decode().rstrip("=")
    return f"{body}.{_sign(body)}"


def read_token(authorization: str | None, role: str) -> str:
    unauthorized = HTTPException(401, "로그인이 필요합니다")
    if not authorization or not authorization.startswith("Bearer "):
        raise unauthorized
    body, _, sig = authorization[7:].partition(".")
    if not hmac.compare_digest(sig.encode(), _sign(body).encode()):
        raise unauthorized
    payload = json.loads(base64.urlsafe_b64decode(body + "=" * (-len(body) % 4)))
    if payload["e"] < time.time():
        raise unauthorized
    if payload["r"] != role:
        raise HTTPException(403, "권한이 없습니다")
    return payload["s"]


def current_student(authorization: str | None = Header(None), db: Session = Depends(get_db)) -> Student:
    student = db.get(Student, read_token(authorization, "student"))
    if student is None:
        raise HTTPException(401, "학생 정보를 찾을 수 없습니다")
    return student


def light_student(authorization: str | None = Header(None), db: Session = Depends(get_db)) -> Student:
    """과목 기록과 계획은 쓸 때만 읽는다. 몇 초마다 부르는 주소(대화, 멘토링)에 쓴다."""
    student = db.get(Student, read_token(authorization, "student"), options=[lazyload("*")])
    if student is None:
        raise HTTPException(401, "학생 정보를 찾을 수 없습니다")
    return student


def require_admin(authorization: str | None = Header(None)) -> None:
    read_token(authorization, "admin")
