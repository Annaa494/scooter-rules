import json
from pathlib import Path


class UserStorage:
    """In-memory хранилище пользователей.
    Позже заменим на класс с SQLAlchemy, интерфейс (get/exists/create) сохранится."""

    def __init__(self):
        self._users: dict[str, dict] = {}

    def get(self, email: str):
        return self._users.get(email)

    def exists(self, email: str) -> bool:
        return email in self._users

    def create(self, email: str, hashed_password: str):
        self._users[email] = {"email": email, "hashed_password": hashed_password}
        return self._users[email]


class RulesStorage:
    """Правила из JSON. Позже SELECT из topics/rules."""

    def __init__(self, path: Path):
        with open(path, encoding="utf-8") as f:
            self._topics = json.load(f)

    def get_topics(self):
        return [
            {"id": t["id"], "title": t["title"], "description": t.get("description", "")}
            for t in self._topics
        ]

    def get_topic(self, topic_id: str):
        for t in self._topics:
            if t["id"] == topic_id:
                return t
        return None

class TestsStorage:
    """Тесты и вопросы из JSON."""

    def __init__(self, tests_path: Path, questions_path: Path):
        with open(tests_path, encoding="utf-8") as f:
            self._tests = json.load(f)

        with open(questions_path, encoding="utf-8") as f:
            self._questions = json.load(f)

    def get_tests(self):
        return self._tests

    def get_test(self, test_id: str):
        test = next(
            (t for t in self._tests if t["id"] == test_id),
            None
        )

        if not test:
            return None

        return {
            "test": test,
            "questions": self._questions.get(test_id, [])
        }

_data_dir = Path(__file__).parent / "data"
users_storage = UserStorage()
rules_storage = RulesStorage(_data_dir / "rules.json")
_data_dir = Path(__file__).parent / "data"



tests_storage = TestsStorage(
    _data_dir / "tests.json",
    _data_dir / "test_questions.json"
)