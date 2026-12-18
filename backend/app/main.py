from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from uuid import uuid4
from .auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from .models import (
    Token,
    UserLogin,
    UserOut,
    UserRegister,
    UserProfileUpdate,
    PasswordChange,
    AccountDelete,
    TestResultCreate,
)
from .storage import rules_storage, users_storage, tests_storage, test_results_storage
from datetime import datetime, timezone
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
    user = users_storage.get(email)

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    return UserOut(
        email=user["email"],
        name=user.get("name", ""),
        created_at=user.get("created_at")
    )

@app.put("/auth/me")
def update_me(
    data: UserProfileUpdate,
    email: str = Depends(get_current_user)
):
    user = users_storage.get(email)

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    new_email = data.email.strip() if data.email is not None else email
    new_name = data.name.strip() if data.name is not None else user.get("name", "")

    if not new_email or "@" not in new_email:
        raise HTTPException(status_code=400, detail="Некорректный email")

    if new_email != email and users_storage.exists(new_email):
        raise HTTPException(status_code=400, detail="Этот email уже используется")

    updated_user = users_storage.update_profile(
        email,
        new_email,
        new_name
    )

    if new_email != email:
        test_results_storage.change_email(email, new_email)

    return {
        "user": UserOut(
            email=updated_user["email"],
            name=updated_user["name"],
            created_at=updated_user["created_at"]
        ),
        "access_token": create_access_token(new_email)
    }
@app.put("/auth/me/password")
def change_password(
    data: PasswordChange,
    email: str = Depends(get_current_user)
):
    user = users_storage.get(email)

    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    if not verify_password(
        data.current_password,
        user["hashed_password"]
    ):
        raise HTTPException(status_code=400, detail="Неверный текущий пароль")

    if len(data.new_password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Новый пароль должен содержать минимум 8 символов"
        )

    users_storage.update_password(
        email,
        hash_password(data.new_password)
    )

    @app.delete("/auth/me")
    def delete_account(
        data: AccountDelete,
        email: str = Depends(get_current_user)
    ):
        user = users_storage.get(email)

        if not user:
            raise HTTPException(status_code=404, detail="Пользователь не найден")

        if not verify_password(data.password, user["hashed_password"]):
            raise HTTPException(status_code=400, detail="Неверный пароль")

        users_storage.delete(email)
        test_results_storage.delete_user(email)

        return {"message": "Аккаунт удалён"}

    return {"message": "Пароль успешно изменён"}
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

# ----------  Stats ----------
@app.get("/auth/me/stats")
def get_my_stats(email: str = Depends(get_current_user)):
    return test_results_storage.get_stats(email)

@app.get("/auth/me/results")
def get_my_results(email: str = Depends(get_current_user)):
    return test_results_storage.get_results(email)

@app.post("/tests/{test_id}/results")
def save_test_result(
    test_id: str,
    data: TestResultCreate,
    email: str = Depends(get_current_user)
):
    test_data = tests_storage.get_test(test_id)

    if not test_data:
        raise HTTPException(status_code=404, detail="Тест не найден")

    questions = test_data["questions"]
    test = test_data["test"]

    if not questions:
        raise HTTPException(status_code=400, detail="В тесте нет вопросов")

    question_ids = {q["id"] for q in questions}

    if set(data.answers.keys()) != question_ids:
        raise HTTPException(
            status_code=400,
            detail="Нужно ответить на все вопросы теста"
        )

    correct_count = 0

    for question in questions:
        selected = data.answers[question["id"]]

        if selected < 0 or selected >= len(question["options"]):
            raise HTTPException(
                status_code=400,
                detail="Некорректный вариант ответа"
            )

        if selected == question["correctAnswer"]:
            correct_count += 1

    total = len(questions)
    percentage = round(correct_count / total * 100)

    result = {
        "id": str(uuid4()),
        "test_id": test_id,
        "test_title": test["title"],
        "correct_answers": correct_count,
        "total_questions": total,
        "percentage": percentage,
        "created_at": datetime.now(timezone.utc).isoformat()
    }

    test_results_storage.add(email, result)

    return result