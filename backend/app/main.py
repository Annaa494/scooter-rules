from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from .auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from .models import Token, UserLogin, UserOut, UserRegister
from .storage import rules_storage, users_storage, tests_storage

app = FastAPI(title="E-Scooter Rules API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok"}


# ---------- Auth ----------

@app.post("/auth/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(data: UserRegister):
    if users_storage.exists(data.email):
        raise HTTPException(status_code=400, detail="Email уже зарегистрирован")
    users_storage.create(data.email, hash_password(data.password))
    return Token(access_token=create_access_token(data.email))


@app.post("/auth/login", response_model=Token)
def login(data: UserLogin):
    user = users_storage.get(data.email)
    if not user or not verify_password(data.password, user["hashed_password"]):
        raise HTTPException(status_code=401, detail="Неверный email или пароль")
    return Token(access_token=create_access_token(data.email))


@app.get("/auth/me", response_model=UserOut)
def me(email: str = Depends(get_current_user)):
    return UserOut(email=email)


# ---------- Rules ----------

@app.get("/topics")
def list_topics():
    return rules_storage.get_topics()


@app.get("/topics/{topic_id}")
def get_topic(topic_id: str):
    topic = rules_storage.get_topic(topic_id)
    if not topic:
        raise HTTPException(status_code=404, detail="Тема не найдена")
    return topic

# ---------- Tests ----------

@app.get("/tests")
def list_tests():
    return tests_storage.get_tests()


@app.get("/tests/{test_id}")
def get_test(test_id: str):
    test = tests_storage.get_test(test_id)

    if not test:
        raise HTTPException(
            status_code=404,
            detail="Тест не найден"
        )

    return test