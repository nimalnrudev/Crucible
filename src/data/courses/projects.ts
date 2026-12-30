import type { CapstoneOptionSpec, LearningItem } from '../../types/curriculum.ts';

export const CAPSTONE_OPTIONS: CapstoneOptionSpec[] = [
  {
    id: 'cap-habit',
    title: 'Habit Tracker',
    tagline: 'Log daily habits, track streak counts per habit, and compute a weekly summary.',
    studio: {
      learnSummary:
        'Plan and build a personal Habit Tracker using dictionaries, lists, loops, decisions, and helper functions (only taught basics!).',
      exampleCode: `habits["read"] = habits.get("read", 0) + 1`,
      exampleCaption: 'Count completed days per habit cleanly using dictionaries.',
      objective: 'Implement log_habit, best_habit, and weekly_summary inside habit_tracker.py.',
      instructions: [
        'log_habit(habits, name): trim whitespace cleanly; if non-empty, add 1 day to habits[clean_name] starting at 0.',
        'best_habit(habits): return the habit name with highest logged count (or None if empty).',
        'weekly_summary(habits, goal_days=5): return count of habits reaching >= goal_days.',
      ],
      syntaxReminder: 'Build helpers that guard empty dictionaries cleanly before looping.',
      hints: [
        'What does your program need to store per habit? A dict {habit_name: day_count}!',
        'Guard empty dict cleanly: if not habits: return None inside best_habit.',
      ],
      reflectPrompt: 'What was the hardest bug you caught in your Habit Tracker, and how did testing edge cases find it?',
      files: [
        {
          path: 'habit_tracker.py',
          language: 'python',
          role: 'source',
          content: `def log_habit(habits, name):
    # TODO: strip whitespace cleanly; if non-empty, increment habits[clean] by 1
    return habits

def best_habit(habits):
    # TODO: return habit name with highest streak count, or None if empty
    return None

def weekly_summary(habits, goal_days=5):
    # TODO: return how many habits have count >= goal_days
    return 0
`,
        },
      ],
      visibleTestFilePath: 'test_habits.py',
      visibleTests: `import unittest
from habit_tracker import log_habit, best_habit, weekly_summary

class TestHabits(unittest.TestCase):
    def test_habits(self):
        h = {}
        log_habit(h, "  python ")
        log_habit(h, "python")
        log_habit(h, "walk")
        log_habit(h, "   ")
        self.assertEqual(h, {"python": 2, "walk": 1})
        self.assertEqual(best_habit(h), "python")
        self.assertEqual(weekly_summary({"python": 5, "walk": 2}, 5), 1)
`,
      hiddenTests: `import unittest
from habit_tracker import best_habit, weekly_summary

class TestHabitsHidden(unittest.TestCase):
    def test_empty(self):
        self.assertIsNone(best_habit({}))
        self.assertEqual(weekly_summary({}, 5), 0)
`,
      referencePatch: {
        'habit_tracker.py': `def log_habit(habits, name):
    clean = name.strip()
    if clean:
        habits[clean] = habits.get(clean, 0) + 1
    return habits

def best_habit(habits):
    if not habits:
        return None
    top_name = None
    top_count = -1
    for name, count in habits.items():
        if count > top_count:
            top_count = count
            top_name = name
    return top_name

def weekly_summary(habits, goal_days=5):
    met = 0
    for name, count in habits.items():
        if count >= goal_days:
            met = met + 1
    return met
`,
      },
    },
  },
  {
    id: 'cap-library',
    title: 'Library / Book Manager',
    tagline: 'Add and search books, mark books borrowed or returned, and list what is out.',
    studio: {
      learnSummary:
        'Build a campus Library / Book Manager tracking book titles and checkout status using lists, dicts, and functions.',
      exampleCode: `book = {"title": "Python", "borrowed": False}`,
      exampleCaption: 'Each book entry keeps title and borrowed flag cleanly.',
      objective: 'Implement add_book, borrow_book, and list_borrowed inside library.py.',
      instructions: [
        'add_book(catalog, title): append {"title": title.strip(), "borrowed": False} if non-empty.',
        'borrow_book(catalog, title): find matching book cleanly (case-insensitive); if currently available (not borrowed), mark borrowed = True and return True; else return False.',
        'list_borrowed(catalog): return list of titles currently marked borrowed.',
      ],
      syntaxReminder: 'Check item["title"].lower() == title.strip().lower() cleanly.',
      hints: [
        'Wait: what happens if someone tries borrowing an already-borrowed book? Return False!',
        'Loop through catalog and collect item["title"] whenever item["borrowed"] is True.',
      ],
      reflectPrompt: 'What edge case could break a book search if spacing or capitalization varied?',
      files: [
        {
          path: 'library.py',
          language: 'python',
          role: 'source',
          content: `def add_book(catalog, title):
    # TODO: add {"title": clean_title, "borrowed": False}
    return catalog

def borrow_book(catalog, title):
    # TODO: mark matching available book borrowed=True and return True; else False
    return False

def list_borrowed(catalog):
    # TODO: return list of borrowed book titles
    return []
`,
        },
      ],
      visibleTestFilePath: 'test_library.py',
      visibleTests: `import unittest
from library import add_book, borrow_book, list_borrowed

class TestLibrary(unittest.TestCase):
    def test_library(self):
        cat = []
        add_book(cat, "  Clean Code ")
        add_book(cat, "Python Intro")
        self.assertIs(borrow_book(cat, "clean code"), True)
        self.assertIs(borrow_book(cat, "clean code"), False)
        self.assertEqual(list_borrowed(cat), ["Clean Code"])
`,
      hiddenTests: `import unittest
from library import borrow_book, list_borrowed

class TestLibraryHidden(unittest.TestCase):
    def test_missing_book(self):
        self.assertIs(borrow_book([], "Any"), False)
        self.assertEqual(list_borrowed([]), [])
`,
      referencePatch: {
        'library.py': `def add_book(catalog, title):
    clean = title.strip()
    if clean:
        catalog.append({"title": clean, "borrowed": False})
    return catalog

def borrow_book(catalog, title):
    target = title.strip().lower()
    for book in catalog:
        if book["title"].lower() == target and not book["borrowed"]:
            book["borrowed"] = True
            return True
    return False

def list_borrowed(catalog):
    out = []
    for book in catalog:
        if book["borrowed"]:
            out.append(book["title"])
    return out
`,
      },
    },
  },
  {
    id: 'cap-bank',
    title: 'Mini Banking Simulator',
    tagline: 'Manage student accounts, deposits/withdrawals with balance checks & transaction history.',
    studio: {
      learnSummary:
        'Build a Mini Banking Simulator guarding negative amounts and insufficient funds cleanly using dictionaries, lists, and functions.',
      exampleCode: `if amount > account["balance"]:\n    return False`,
      exampleCaption: 'Always reject overdraft withdrawals cleanly without altering balance.',
      objective: 'Implement deposit, withdraw, and history_total inside bank_sim.py.',
      instructions: [
        'deposit(account, amount): if amount > 0, add to account["balance"], append amount to account["history"], return True; else False.',
        'withdraw(account, amount): if 0 < amount <= account["balance"], subtract from balance, append -amount to history, return True; else False.',
        'history_count(account): return count of transactions recorded in account["history"].',
      ],
      syntaxReminder: 'Validate amount > 0 on both deposit and withdraw before changing balance.',
      hints: [
        'Reject amount <= 0 or overdraft withdrawals early by returning False.',
        'Notice deposits append +amount while withdrawals append -amount.',
      ],
      reflectPrompt: 'How did keeping negative checks upfront protect the account balance from invalid states?',
      files: [
        {
          path: 'bank_sim.py',
          language: 'python',
          role: 'source',
          content: `def deposit(account, amount):
    # TODO: accept amount > 0, update balance & history, return True; else False
    return False

def withdraw(account, amount):
    # TODO: accept 0 < amount <= balance, update balance & append -amount, return True; else False
    return False

def history_count(account):
    # TODO: return number of transactions in account["history"]
    return 0
`,
        },
      ],
      visibleTestFilePath: 'test_bank.py',
      visibleTests: `import unittest
from bank_sim import deposit, withdraw, history_count

class TestBank(unittest.TestCase):
    def test_bank(self):
        acc = {"balance": 100, "history": []}
        self.assertIs(deposit(acc, 50), True)
        self.assertIs(withdraw(acc, 200), False)
        self.assertIs(withdraw(acc, 40), True)
        self.assertEqual(acc["balance"], 110)
        self.assertEqual(history_count(acc), 2)
`,
      hiddenTests: `import unittest
from bank_sim import deposit, withdraw

class TestBankHidden(unittest.TestCase):
    def test_negative_amounts(self):
        acc = {"balance": 50, "history": []}
        self.assertIs(deposit(acc, -10), False)
        self.assertIs(withdraw(acc, 0), False)
        self.assertEqual(acc["balance"], 50)
`,
      referencePatch: {
        'bank_sim.py': `def deposit(account, amount):
    if amount <= 0:
        return False
    account["balance"] = account["balance"] + amount
    account["history"].append(amount)
    return True

def withdraw(account, amount):
    if amount <= 0 or amount > account["balance"]:
        return False
    account["balance"] = account["balance"] - amount
    account["history"].append(-amount)
    return True

def history_count(account):
    return len(account["history"])
`,
      },
    },
  },
  {
    id: 'cap-adventure',
    title: 'Text Adventure Game',
    tagline: 'Model rooms as dictionaries, handle player movement choices, and detect win/lose endings.',
    studio: {
      learnSummary:
        'Build a Text Adventure Game where each room dictionary maps exits ("north", "east") cleanly and returns new game locations.',
      exampleCode: `next_room = room["exits"].get(direction, current_room)`,
      exampleCaption: 'Using .get() keeps invalid move choices safely inside the current room.',
      objective: 'Implement move_player and room_status inside adventure.py.',
      instructions: [
        'move_player(world, current_room, direction): look up current_room exits; normalize direction with .strip().lower(); return the destination room name if valid, else return current_room unchanged.',
        'room_status(world, current_room): return "win" if world[current_room].get("is_exit") is True else "playing".',
      ],
      syntaxReminder: 'Check world.get(current_room, {}) so invalid exits never raise KeyError.',
      hints: [
        'Fetch room = world.get(current_room, {}) and exits = room.get("exits", {}).',
        'Return exits.get(direction.strip().lower(), current_room).',
      ],
      reflectPrompt: 'How did storing rooms as dictionaries let your game add more rooms without changing move_player?',
      files: [
        {
          path: 'adventure.py',
          language: 'python',
          role: 'source',
          content: `def move_player(world, current_room, direction):
    # TODO: follow valid exit direction (case-insensitive) or stay in current_room
    return current_room

def room_status(world, current_room):
    # TODO: return "win" if world[current_room] has "is_exit": True, else "playing"
    return "playing"
`,
        },
      ],
      visibleTestFilePath: 'test_adventure.py',
      visibleTests: `import unittest
from adventure import move_player, room_status

class TestAdventure(unittest.TestCase):
    def test_adventure(self):
        world = {
            "hall": {"exits": {"north": "garden"}, "is_exit": False},
            "garden": {"exits": {"south": "hall"}, "is_exit": True},
        }
        pos = move_player(world, "hall", "  NORTH ")
        self.assertEqual(pos, "garden")
        self.assertEqual(room_status(world, pos), "win")
        self.assertEqual(move_player(world, "hall", "west"), "hall")
`,
      hiddenTests: `import unittest
from adventure import move_player, room_status

class TestAdventureHidden(unittest.TestCase):
    def test_playing_status(self):
        world = {"start": {"exits": {}, "is_exit": False}}
        self.assertEqual(room_status(world, "start"), "playing")
        self.assertEqual(move_player(world, "start", "up"), "start")
`,
      referencePatch: {
        'adventure.py': `def move_player(world, current_room, direction):
    room = world.get(current_room, {})
    exits = room.get("exits", {})
    clean_dir = direction.strip().lower()
    return exits.get(clean_dir, current_room)

def room_status(world, current_room):
    room = world.get(current_room, {})
    if room.get("is_exit") is True:
        return "win"
    return "playing"
`,
      },
    },
  },
];

export const PYTHON_PROJECTS: LearningItem[] = [
  {
    id: 'proj-1',
    kind: 'project',
    unitNumber: 9,
    unitTitle: 'Major Projects',
    itemNumber: 1,
    globalOrder: 49,
    title: 'Project 1: Student Grade Manager',
    subtitle: 'Guided — follow the map with worked average() + grade bands + class summary',
    estimatedMinutes: 60,
    xpReward: 150,
    mode: 'studio',
    guidanceLevel: 'guided',
    contentStatus: 'complete',
    conceptTag: 'project-grade-manager',
    studio: {
      learnSummary:
        'A menu-ready Student Grade Manager combining dictionaries, lists, loops, decisions, and helper functions. One worked function (average) is given as your model — only taught concepts allowed (no try/except needed).',
      exampleCode: `def average(marks):\n    if not marks:\n        return 0\n    return sum(marks) / len(marks)`,
      exampleCaption: 'Notice average(marks) guards an empty list cleanly before dividing.',
      objective:
        'Complete grade_for(avg), student_report(students), and class_summary(students) in grade_manager.py.',
      instructions: [
        'average(marks) is already worked for you as the reference model.',
        'grade_for(avg): return "A" (>=90), "B" (>=75), "C" (>=40), else "Fail".',
        'student_report(students): given dict {name: [marks]}, return dict {name: {"average": avg, "grade": grade_for(avg)}}.',
        'class_summary(students): return {"passes": count_passed, "topper": top_name_or_None} handling an empty dict cleanly.',
      ],
      syntaxReminder: 'Check grade bands highest first (>= 90 -> "A", >= 75 -> "B", >= 40 -> "C", else "Fail").',
      hints: [
        'Concept: loop through students.items() just like Lesson 6.4!',
        'Fragment: count a student as passed if average(marks) >= 40.',
        'Empty check: if not students: return {"passes": 0, "topper": None}.',
      ],
      reflectPrompt:
        'How did average(marks) and grade_for(avg) each doing one job make class_summary simpler?',
      files: [
        {
          path: 'grade_manager.py',
          language: 'python',
          role: 'source',
          content: `def average(marks):
    # Worked model function (Unit 4, 5, 7)
    if not marks:
        return 0
    return sum(marks) / len(marks)

def grade_for(avg):
    # TODO: return "A" (>=90), "B" (>=75), "C" (>=40), else "Fail"
    return "Fail"

def student_report(students):
    # TODO: students is {"Nimal": [80, 90], ...}
    # Return {"Nimal": {"average": 85.0, "grade": "B"}, ...}
    return {}

def class_summary(students):
    # TODO: return {"passes": int, "topper": top_student_name_or_None}
    # Note: a student passes if average(marks) >= 40
    return {"passes": 0, "topper": None}
`,
        },
      ],
      visibleTestFilePath: 'test_grade_manager.py',
      visibleTests: `import unittest
from grade_manager import average, grade_for, student_report, class_summary

class TestGradeManager(unittest.TestCase):
    def test_average_and_grade(self):
        self.assertEqual(average([80, 90]), 85)
        self.assertEqual(grade_for(90), "A")
        self.assertEqual(grade_for(89), "B")
        self.assertEqual(grade_for(39), "Fail")

    def test_report_and_summary(self):
        data = {"Nimal": [90, 92], "Asha": [35, 39]}
        rep = student_report(data)
        self.assertEqual(rep["Nimal"]["grade"], "A")
        self.assertEqual(rep["Asha"]["grade"], "Fail")
        self.assertEqual(class_summary(data), {"passes": 1, "topper": "Nimal"})
`,
      hiddenTests: `import unittest
from grade_manager import class_summary, student_report

class TestGradeManagerHidden(unittest.TestCase):
    def test_empty_class(self):
        self.assertEqual(student_report({}), {})
        self.assertEqual(class_summary({}), {"passes": 0, "topper": None})
`,
      referencePatch: {
        'grade_manager.py': `def average(marks):
    if not marks:
        return 0
    return sum(marks) / len(marks)

def grade_for(avg):
    if avg >= 90:
        return "A"
    if avg >= 75:
        return "B"
    if avg >= 40:
        return "C"
    return "Fail"

def student_report(students):
    report = {}
    for name, marks in students.items():
        avg = average(marks)
        report[name] = {"average": avg, "grade": grade_for(avg)}
    return report

def class_summary(students):
    if not students:
        return {"passes": 0, "topper": None}
    passes = 0
    topper = None
    best_avg = -1
    for name, marks in students.items():
        avg = average(marks)
        if avg >= 40:
            passes = passes + 1
        if avg > best_avg:
            best_avg = avg
            topper = name
    return {"passes": passes, "topper": topper}
`,
      },
    },
  },
  {
    id: 'proj-2',
    kind: 'project',
    unitNumber: 9,
    unitTitle: 'Major Projects',
    itemNumber: 2,
    globalOrder: 50,
    title: 'Project 2: Quiz Game Engine',
    subtitle: 'Semi-guided — requirements & question shape given; you design the engine & streak',
    estimatedMinutes: 90,
    xpReward: 250,
    mode: 'studio',
    guidanceLevel: 'semi-guided',
    contentStatus: 'complete',
    conceptTag: 'project-quiz-engine',
    studio: {
      learnSummary:
        'Design your own Quiz Game Engine supporting multiple questions, streak tracking, valid choice checks (A–D), and final verdict bands.',
      exampleCode: `sample_question = {\n    "prompt": "What prints output?",\n    "options": ["A) show", "B) print", "C) echo", "D) say"],\n    "answer": "B",\n    "explanation": "print() writes to screen."\n}`,
      exampleCaption: 'One sample question shape — you build the engine functions cleanly.',
      objective:
        'Implement check_choice(choice, expected), score_round(questions, choices), and verdict(score, total) inside quiz_game.py.',
      instructions: [
        'check_choice(choice, expected): ignore leading spaces and uppercase/lowercase differences; return True only when valid choice matches expected.',
        'score_round(questions, choices): track total score AND best_streak across matching answers, returning {"score": int, "total": len(questions), "best_streak": int}.',
        'verdict(score, total): return "No questions" if total == 0, "Mastered" if >= 80%, "Solid" if >= 50%, else "Keep practicing".',
      ],
      syntaxReminder: 'Validate missing/short choices safely and reset current streak to 0 on a wrong answer.',
      hints: [
        'A helper check_choice(choice, expected) that returns True/False keeps score_round super clean!',
        'Track streak = 0 and best_streak = 0: increment streak on True and update best_streak if streak > best_streak; else streak = 0.',
      ],
      reflectPrompt: 'Why was designing check_choice separately better than mixing it inside score_round?',
      files: [
        {
          path: 'quiz_game.py',
          language: 'python',
          role: 'source',
          content: `# Sample shape of a question dictionary:
# {"prompt": "...", "options": ["A) ...", "B) ..."], "answer": "B", "explanation": "..."}

def check_choice(choice, expected):
    # Return True when stripped/uppercased choice equals expected
    return False

def score_round(questions, choices):
    # Return {"score": int, "total": len(questions), "best_streak": int}
    return {"score": 0, "total": len(questions), "best_streak": 0}

def verdict(score, total):
    # "No questions" (total == 0), "Mastered" (>=80%), "Solid" (>=50%), else "Keep practicing"
    return "Keep practicing"
`,
        },
      ],
      visibleTestFilePath: 'test_quiz_game.py',
      visibleTests: `import unittest
from quiz_game import check_choice, score_round, verdict

class TestQuizGame(unittest.TestCase):
    def test_choices_and_round(self):
        self.assertIs(check_choice("  b ", "B"), True)
        self.assertIs(check_choice("E", "B"), False)
        qs = [
            {"prompt": "Q1", "options": [], "answer": "A", "explanation": ""},
            {"prompt": "Q2", "options": [], "answer": "B", "explanation": ""},
            {"prompt": "Q3", "options": [], "answer": "C", "explanation": ""},
            {"prompt": "Q4", "options": [], "answer": "D", "explanation": ""},
        ]
        res = score_round(qs, ["a", "wrong", "C", " d "])
        self.assertEqual(res, {"score": 3, "total": 4, "best_streak": 2})

    def test_verdict(self):
        self.assertEqual(verdict(4, 5), "Mastered")
        self.assertEqual(verdict(3, 5), "Solid")
        self.assertEqual(verdict(0, 0), "No questions")
`,
      hiddenTests: `import unittest
from quiz_game import score_round, verdict

class TestQuizGameHidden(unittest.TestCase):
    def test_missing_inputs(self):
        qs = [{"prompt": "Q1", "options": [], "answer": "A", "explanation": ""}]
        self.assertEqual(score_round(qs, []), {"score": 0, "total": 1, "best_streak": 0})
        self.assertEqual(verdict(1, 5), "Keep practicing")
`,
      referencePatch: {
        'quiz_game.py': `def check_choice(choice, expected):
    return str(choice).strip().upper() == str(expected).strip().upper()

def score_round(questions, choices):
    score = 0
    streak = 0
    best_streak = 0
    for i in range(len(questions)):
        given = choices[i] if i < len(choices) else ""
        if check_choice(given, questions[i]["answer"]):
            score = score + 1
            streak = streak + 1
            if streak > best_streak:
                best_streak = streak
        else:
            streak = 0
    return {"score": score, "total": len(questions), "best_streak": best_streak}

def verdict(score, total):
    if total == 0:
        return "No questions"
    pct = (score / total) * 100
    if pct >= 80:
        return "Mastered"
    if pct >= 50:
        return "Solid"
    return "Keep practicing"
`,
      },
    },
  },
  {
    id: 'proj-3',
    kind: 'project',
    unitNumber: 9,
    unitTitle: 'Major Projects',
    itemNumber: 3,
    globalOrder: 51,
    title: 'Project 3: Independent Capstone',
    subtitle: 'Open Brief — choose 1 of 4 approved themes & build your portfolio program',
    estimatedMinutes: 120,
    xpReward: 400,
    mode: 'studio',
    guidanceLevel: 'choice',
    contentStatus: 'complete',
    conceptTag: 'project-capstone',
    capstoneOptions: CAPSTONE_OPTIONS,
    studio: CAPSTONE_OPTIONS[0].studio,
  },
];
