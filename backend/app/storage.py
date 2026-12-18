import json
from pathlib import Path
from datetime import datetime, timezone
from uuid import uuid4
class UserStorage:
    """In-memory хранилище пользователей."""

    def __init__(self):
        self._users: dict[str, dict] = {}

    def get(self, email: str):
        return self._users.get(email)

    def exists(self, email: str) -> bool:
        return email in self._users

    def create(self, email: str, hashed_password: str, name: str = ""):
        self._users[email] = {
            "email": email,
            "name": name,
            "hashed_password": hashed_password,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        return self._users[email]

    def update_profile(self, old_email: str, new_email: str, name: str):
        user = self._users.pop(old_email)

        user["email"] = new_email
        user["name"] = name

        self._users[new_email] = user
        return user

    def update_password(self, email: str, hashed_password: str):
        self._users[email]["hashed_password"] = hashed_password

    def delete(self, email: str):
        return self._users.pop(email, None)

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
class TestResultsStorage:
    """Хранилище результатов прохождения тестов."""

    def __init__(self):
        self._results: dict[str, list[dict]] = {}

    def add(self, email: str, result: dict):
        self._results.setdefault(email, []).append(result)
        return result

    def get_results(self, email: str):
        return list(reversed(self._results.get(email, [])))

    def get_stats(self, email: str):
        results = self._results.get(email, [])

        if not results:
            return {
                "completed_tests": 0,
                "average_percentage": 0,
                "best_percentage": 0
            }

        percentages = [r["percentage"] for r in results]

        return {
            "completed_tests": len(results),
            "average_percentage": round(
                sum(percentages) / len(percentages)
            ),
            "best_percentage": max(percentages)
        }

    def change_email(self, old_email: str, new_email: str):
        results = self._results.pop(old_email, [])
        self._results[new_email] = results

    def delete_user(self, email: str):
        self._results.pop(email, None)
_data_dir = Path(__file__).parent / "data"
users_storage = UserStorage()
rules_storage = RulesStorage(_data_dir / "rules.json")
_data_dir = Path(__file__).parent / "data"
test_results_storage = TestResultsStorage()
tests_storage = TestsStorage(
    _data_dir / "tests.json",
    _data_dir / "test_questions.json"
)