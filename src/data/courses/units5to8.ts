import type { LearningItem } from '../../types/curriculum.ts';
import { SCRIPT_TEST_HELPER, studioLesson, tinyLesson } from './lessonHelpers.ts';

export const UNITS_5_TO_8: LearningItem[] = [
  // =========================================================================
  // UNIT 5: LOOPS (exact PDF Page 7 mapping!)
  // =========================================================================
  tinyLesson({
    id: 'py-u5-1',
    unit: 5,
    lesson: 1,
    title: 'For every item',
    subtitle: 'Read every list item top to bottom automatically with a for-loop',
    minutes: 4,
    conceptTag: 'for-loop',
    analogyHeadline: 'Reading your hostel shopping list top to bottom, one line at a time',
    analogyBody:
      'Write for item in items: and indent print(item). Python picks the first item, runs your block, then walks to the next until done.',
    visual: 'loop',
    exampleCode: `snacks = ["idli", "poha"]\nfor item in snacks:\n    print(item)`,
    exampleCaption: 'Prints idli then poha without repeating print lines.',
    predictPrompt: 'How many lines appear on screen?',
    predictCode: `days = ["Mon", "Wed", "Fri"]\nfor d in days:\n    print(d)`,
    predictOptions: ['3 lines', '1 line', 'Nothing prints'],
    predictCorrectIndex: 0,
    predictExplanation: 'There are 3 items in days, so the loop runs 3 times.',
    predictWrongFeedback: {
      1: 'for d in days repeats once for every item inside days.',
      2: 'The loop runs automatically across non-empty lists.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Order these lines to print each club name',
      correctLines: ['clubs = ["Chess", "Robotics"]', 'for c in clubs:', '    print(c)'],
      explanation: 'Define list first, start for ... :, then indent print().',
    },
    writePrompt: 'Loop over meals = ["breakfast", "lunch", "dinner"] and print each one.',
    syntaxReminder: 'for m in meals:\n    print(m)',
    starterCode: `meals = ["breakfast", "lunch", "dinner"]\n# Print every meal using a for-loop\n`,
    hint: 'Write for m in meals: then indented print(m).',
    referenceCode: `meals = ["breakfast", "lunch", "dinner"]\nfor m in meals:\n    print(m)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L1(unittest.TestCase):
    def test_for_each(self):
        out, _ = run_script()
        self.assertEqual(out.splitlines(), ["breakfast", "lunch", "dinner"])
`,
    successFeedback: 'Zero copy-pasting needed — Python repeats work for you!',
    jargonIntroduced: ['for loop'],
  }),

  tinyLesson({
    id: 'py-u5-2',
    unit: 5,
    lesson: 2,
    title: 'Counting with range',
    subtitle: 'Repeat N times neatly using range(n)',
    minutes: 4,
    conceptTag: 'range-loop',
    analogyHeadline: 'Counting on fingers: 0, 1, 2, 3, 4 for range(5)',
    analogyBody:
      'for i in range(5): runs 5 times starting at 0 and stopping right before 5. range(1, 4) starts at 1 and stops before 4 (1, 2, 3).',
    visual: 'loop',
    exampleCode: `for n in range(1, 4):\n    print(n)`,
    exampleCaption: 'Prints 1, 2, 3 cleanly.',
    predictPrompt: 'What is the LAST number range(4) gives?',
    predictCode: `for i in range(4):\n    print(i)`,
    predictOptions: ['3', '4', '0'],
    predictCorrectIndex: 0,
    predictExplanation: 'range(4) counts 0, 1, 2, 3 — stopping before 4.',
    predictWrongFeedback: {
      1: 'range(4) stops BEFORE 4, so the last number is 3.',
      2: '0 is the first number, not the last.',
    },
    build: {
      kind: 'fill',
      prompt: 'Print 0, 1, 2 using range(3)',
      codeTemplate: `for i in ___(3):\n    print(i)`,
      tokenPool: ['range', 'list', 'len', 'for'],
      expectedTokens: ['range'],
      explanation: 'range(3) counts 0, 1, 2 automatically.',
    },
    writePrompt: 'Use range(1, 4) to print 1, 2, 3 on three lines.',
    syntaxReminder: 'for n in range(1, 4):\n    print(n)',
    starterCode: `# Print 1, 2, 3 using range(1, 4)\n`,
    hint: 'Write for n in range(1, 4): then indented print(n).',
    referenceCode: `for n in range(1, 4):\n    print(n)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L2(unittest.TestCase):
    def test_range(self):
        out, _ = run_script()
        self.assertEqual(out.splitlines(), ["1", "2", "3"])
`,
    successFeedback: 'Counting loops unlocked cleanly!',
  }),

  tinyLesson({
    id: 'py-u5-3',
    unit: 5,
    lesson: 3,
    title: 'Keeping a total',
    subtitle: 'Set total = 0 outside the loop and add each round like a piggy bank',
    minutes: 4,
    conceptTag: 'accumulator',
    analogyHeadline: 'A piggy bank starts empty at 0 and grows every round',
    analogyBody:
      'Put total = 0 above your for-loop so it resets only once. Inside the loop, total = total + n adds each number onto the piggy bank.',
    visual: 'loop',
    exampleCode: `total = 0\nfor coin in [5, 10, 20]:\n    total = total + coin\nprint(total)`,
    exampleCaption: 'total grows 0 -> 5 -> 15 -> 35.',
    predictPrompt: 'What prints if total = 0 sits INSIDE the loop by mistake?',
    predictCode: `for x in [10, 25]:\n    total = 0\n    total = total + x\nprint(total)`,
    predictOptions: ['25', '35', '0'],
    predictCorrectIndex: 0,
    predictExplanation: 'Emptying total = 0 inside wipes earlier coins, leaving only 25.',
    predictWrongFeedback: {
      1: 'Because total = 0 sits inside the loop, 10 gets erased on lap 2!',
      2: 'total + 25 ran right before print(total), so it shows 25.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Put total = 0 above the loop to add up bus fares',
      correctLines: ['total = 0', 'for f in [15, 25, 15]:', '    total = total + f', 'print(total)'],
      explanation: 'Initialize piggy bank before the loop starts, add inside, print after.',
    },
    writePrompt: 'Sum expenses = [30, 45, 25] into total and print(total).',
    syntaxReminder: 'total = 0\nfor x in expenses:\n    total = total + x',
    starterCode: `expenses = [30, 45, 25]\ntotal = 0\n# Add every expense to total and print(total)\n`,
    hint: 'Loop for x in expenses:, write total = total + x, then print(total) below.',
    referenceCode: `expenses = [30, 45, 25]\ntotal = 0\nfor x in expenses:\n    total = total + x\nprint(total)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L3(unittest.TestCase):
    def test_piggy_bank(self):
        out, ns = run_script()
        self.assertEqual(ns.get("total"), 100)
        self.assertEqual(out, "100")
`,
    successFeedback: 'Accumulators are the heart of counters, sums, and averages!',
    jargonIntroduced: ['accumulator'],
  }),

  tinyLesson({
    id: 'py-u5-4',
    unit: 5,
    lesson: 4,
    title: 'While it is true',
    subtitle: 'Repeat while a check stays True — and update the variable so it stops',
    minutes: 4,
    conceptTag: 'while-loop',
    analogyHeadline: 'Keep stirring the chai while it is cool — and turn off the stove when hot',
    analogyBody:
      'while tries > 0: repeats until tries reaches 0. Always change the variable inside the loop so it finishes safely.',
    visual: 'loop',
    exampleCode: `tries = 3\nwhile tries > 0:\n    print(tries)\n    tries = tries - 1`,
    exampleCaption: 'Counts down 3, 2, 1 and stops cleanly at 0.',
    predictPrompt: 'What happens when step goes 1 -> 2 -> 3 inside while step <= 2:?',
    predictCode: `step = 1\nwhile step <= 2:\n    print(step)\n    step = step + 1`,
    predictOptions: ['Prints 1 then 2', 'Prints 1, 2, 3', 'Runs forever'],
    predictCorrectIndex: 0,
    predictExplanation: 'At step=3, step <= 2 is False so the loop ends.',
    predictWrongFeedback: {
      1: '3 is not <= 2, so the loop stops before printing 3.',
      2: 'step increases by 1 each round so it terminates cleanly.',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap condition for counting down n while n > 0',
      tokenPool: ['while ', 'n > 0:', 'if '],
      expectedTokens: ['while ', 'n > 0:'],
      explanation: 'while repeats as long as n > 0 holds.',
    },
    writePrompt: 'Count up day = 1 while day <= 3: print(day) and update day = day + 1.',
    syntaxReminder: 'day = 1\nwhile day <= 3:\n    print(day)\n    day = day + 1',
    starterCode: `day = 1\n# Write a while-loop printing 1, 2, 3\n`,
    hint: 'Don’t forget day = day + 1 inside the indented block!',
    referenceCode: `day = 1\nwhile day <= 3:\n    print(day)\n    day = day + 1\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L4(unittest.TestCase):
    def test_while_loop(self):
        out, _ = run_script()
        self.assertEqual(out.splitlines(), ["1", "2", "3"])
`,
    successFeedback: 'Clean while-loop with a reliable stopping condition!',
  }),

  tinyLesson({
    id: 'py-u5-5',
    unit: 5,
    lesson: 5,
    title: 'Stopping early',
    subtitle: 'Exit early with break or skip just one turn with continue',
    minutes: 4,
    conceptTag: 'break-continue',
    analogyHeadline: 'Leave the queue the moment your name is called (break)',
    analogyBody:
      'break ends the entire loop right away. continue skips the rest of the current round and moves to the next item.',
    visual: 'loop',
    exampleCode: `for name in ["Ben", "Nimal", "Zoe"]:\n    if name == "Nimal":\n        print("Found!")\n        break`,
    exampleCaption: 'Stops looking right after finding Nimal.',
    predictPrompt: 'What prints when running break on 5?',
    predictCode: `for n in [2, 5, 8]:\n    if n == 5:\n        break\n    print(n)`,
    predictOptions: ['Only 2', '2 and 5', '2 and 8'],
    predictCorrectIndex: 0,
    predictExplanation: 'At 5, break stops the loop immediately before print(n).',
    predictWrongFeedback: {
      1: 'break ran BEFORE print(n), so 5 never printed.',
      2: 'break leaves the whole loop cleanly — it never reaches 8.',
    },
    build: {
      kind: 'fill',
      prompt: 'Skip zero/negative amounts using continue, stop completely on -99 with break',
      codeTemplate: `if x == -99:\n    ___\nif x <= 0:\n    ___`,
      tokenPool: ['break', 'continue', 'pass', 'stop'],
      expectedTokens: ['break', 'continue'],
      explanation: 'break exits completely; continue skips only this lap.',
    },
    writePrompt: 'Loop over marks = [45, -1, 80]: skip marks < 0 with continue and print the valid ones.',
    syntaxReminder: 'if m < 0:\n    continue\nprint(m)',
    starterCode: `marks = [45, -1, 80]\n# Skip negatives with continue and print valid marks\n`,
    hint: 'Loop for m in marks:, if m < 0: continue, else print(m).',
    referenceCode: `marks = [45, -1, 80]\nfor m in marks:\n    if m < 0:\n        continue\n    print(m)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L5(unittest.TestCase):
    def test_continue_break(self):
        out, _ = run_script()
        self.assertEqual(out.splitlines(), ["45", "80"])
`,
    successFeedback: 'Early exits and skips keep loops lean!',
  }),

  tinyLesson({
    id: 'py-u5-6',
    unit: 5,
    lesson: 6,
    title: 'Project: Score averager',
    subtitle: 'Mini-Project: combine Units 4–5 to average a list of test marks',
    minutes: 5,
    conceptTag: 'u5-score-averager',
    analogyHeadline: 'Sum every mark in a list with a loop, then divide by how many marks exist',
    analogyBody:
      'Combine a list of marks, a running total loop, len(marks), and print() cleanly!',
    visual: 'math',
    exampleCode: `marks = [80, 90, 70]\ntotal = 0\nfor m in marks:\n    total = total + m\nprint(total / len(marks))`,
    exampleCaption: 'Sums to 240 and divides by 3 -> 80.0.',
    predictPrompt: 'What is the average of [70, 90]?',
    predictCode: `marks = [70, 90]\ntotal = 0\nfor m in marks:\n    total = total + m\nprint(total / len(marks))`,
    predictOptions: ['80.0', '160', '2'],
    predictCorrectIndex: 0,
    predictExplanation: 'Total 160 divided by 2 marks gives 80.0.',
    predictWrongFeedback: {
      1: '160 is total; dividing by len(marks) gives 80.0.',
      2: '2 is len(marks); total / 2 equals 80.0.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Put the Score Averager in order',
      correctLines: ['total = 0', 'for m in marks:', '    total = total + m', 'avg = total / len(marks)'],
      explanation: 'Sum every mark first, then divide by len(marks).',
    },
    writePrompt: 'Given marks = [75, 85, 95], loop to compute total, set avg = total / len(marks), and print(avg).',
    syntaxReminder: 'total = 0\nfor m in marks: total = total + m\navg = total / len(marks)',
    starterCode: `marks = [75, 85, 95]\ntotal = 0\n# Compute total via for-loop, calculate avg = total / len(marks), and print(avg)\n`,
    hint: 'With [75, 85, 95], total is 255 and avg is 85.0.',
    referenceCode: `marks = [75, 85, 95]\ntotal = 0\nfor m in marks:\n    total = total + m\navg = total / len(marks)\nprint(avg)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU5L6(unittest.TestCase):
    def test_score_averager(self):
        out, ns = run_script()
        self.assertEqual(ns.get("avg"), 85.0)
        self.assertEqual(out, "85.0")
`,
    successFeedback: 'Unit 5 Complete! Your Score Averager handles real marks cleanly!',
  }),

  // =========================================================================
  // UNIT 6: DICTIONARIES (exact PDF Page 7 mapping!)
  // =========================================================================
  tinyLesson({
    id: 'py-u6-1',
    unit: 6,
    lesson: 1,
    title: 'Labelled shelves',
    subtitle: 'Store data with clear names instead of position numbers using {key: value}',
    minutes: 4,
    conceptTag: 'dict-create',
    analogyHeadline: 'Think of a kitchen shelf where every jar has a clear label',
    analogyBody:
      'Lists use positions [0], [1]. Curly braces { } build labelled pairs like costs = {"rent": 5000, "food": 1200} so every piece explains itself.',
    visual: 'dict',
    exampleCode: `budget = {"rent": 5000, "food": 1500}\nprint(budget)`,
    exampleCaption: '"rent" labels 5000 and "food" labels 1500.',
    predictPrompt: 'Which brackets build a dictionary with labelled entries?',
    predictCode: `jar = {"chai": 15}`,
    predictOptions: ['Curly braces { }', 'Square brackets [ ]', 'Parentheses ( )'],
    predictCorrectIndex: 0,
    predictExplanation: 'Curly braces {key: value} always build a dictionary.',
    predictWrongFeedback: {
      1: 'Square brackets [ ] create an unlabelled list.',
      2: 'Parentheses are used for print(...) and math grouping.',
    },
    build: {
      kind: 'fill',
      prompt: 'Label "tea" as 15 inside menu',
      codeTemplate: `menu = ___"tea": 15___`,
      tokenPool: ['{', '}', '[', ']'],
      expectedTokens: ['{', '}'],
      explanation: 'Dictionaries wrap key: value pairs inside curly braces { }.',
    },
    writePrompt: 'Create student = {"name": "Nimal", "year": 1} and print(student["name"]).',
    syntaxReminder: 'student = {"name": "Nimal", "year": 1}\nprint(student["name"])',
    starterCode: `# Create student dictionary with "name": "Nimal" and "year": 1, then print(student["name"])\n`,
    hint: 'Separate pairs by comma inside { } and look up student["name"].',
    referenceCode: `student = {"name": "Nimal", "year": 1}\nprint(student["name"])\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L1(unittest.TestCase):
    def test_dict_shelf(self):
        out, ns = run_script()
        self.assertEqual(ns.get("student"), {"name": "Nimal", "year": 1})
        self.assertEqual(out, "Nimal")
`,
    successFeedback: 'Welcome to dictionaries — labelled data shelves in Python!',
    jargonIntroduced: ['dictionary', 'key'],
  }),

  tinyLesson({
    id: 'py-u6-2',
    unit: 6,
    lesson: 2,
    title: 'Finding by label',
    subtitle: 'Look up a jar by label (d["rent"]) or safely with .get()',
    minutes: 4,
    conceptTag: 'dict-lookup',
    analogyHeadline: 'Grab the jar labelled "rent" straight off the shelf',
    analogyBody:
      'Use costs["rent"] when you know the label exists, or costs.get("wifi", 0) to safely return 0 if "wifi" is missing.',
    visual: 'dict',
    exampleCode: `costs = {"rent": 5000, "food": 1200}\nprint(costs["rent"])\nprint(costs.get("bus", 0))`,
    exampleCaption: '"rent" gives 5000; missing "bus" safely returns 0.',
    predictPrompt: 'What prints for menu.get("coffee", 20)?',
    predictCode: `menu = {"tea": 12}\nprint(menu.get("coffee", 20))`,
    predictOptions: ['20', '12', 'None'],
    predictCorrectIndex: 0,
    predictExplanation: '"coffee" is not in menu, so .get() hands back fallback 20.',
    predictWrongFeedback: {
      1: '12 belongs to "tea", not "coffee".',
      2: 'Because we passed 20 as the fallback, .get() returns 20 instead of None.',
    },
    build: {
      kind: 'tap',
      prompt: 'Look up "mess" inside fees safely with fallback 0',
      tokenPool: ['fees', '.get("mess", 0)', '["mess"]'],
      expectedTokens: ['fees', '.get("mess", 0)'],
      explanation: '.get("mess", 0) returns 0 cleanly when absent.',
    },
    writePrompt: 'Look up fee = costs["hostel"] and wifi = costs.get("wifi", 0), then print(wifi).',
    syntaxReminder: 'fee = costs["hostel"]\nwifi = costs.get("wifi", 0)',
    starterCode: `costs = {"hostel": 4000, "food": 1500}\n# Look up fee = costs["hostel"], wifi = costs.get("wifi", 0), print(wifi)\n`,
    hint: 'Write fee = costs["hostel"], wifi = costs.get("wifi", 0), then print(wifi).',
    referenceCode: `costs = {"hostel": 4000, "food": 1500}\nfee = costs["hostel"]\nwifi = costs.get("wifi", 0)\nprint(wifi)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L2(unittest.TestCase):
    def test_lookup(self):
        out, ns = run_script()
        self.assertEqual(ns.get("fee"), 4000)
        self.assertEqual(ns.get("wifi"), 0)
        self.assertEqual(out, "0")
`,
    successFeedback: 'Safe lookups keep your dictionary code crash-free!',
  }),

  tinyLesson({
    id: 'py-u6-3',
    unit: 6,
    lesson: 3,
    title: 'Adding and changing',
    subtitle: 'Set a key’s value with d[key] = value for new jars or refilled ones',
    minutes: 4,
    conceptTag: 'dict-update',
    analogyHeadline: 'Assigning d["books"] = 300 creates a new jar OR refills an old one',
    analogyBody:
      'One clean line handles both creating and updating dictionary labels! Write stock["pens"] = stock["pens"] + 5 to add more.',
    visual: 'dict',
    exampleCode: `spend = {"tea": 20}\nspend["snacks"] = 40\nspend["tea"] = 35`,
    exampleCaption: '"snacks" is added; "tea" updates cleanly from 20 to 35.',
    predictPrompt: 'What is wallet["bus"] after both lines?',
    predictCode: `wallet = {"bus": 50}\nwallet["bus"] = wallet["bus"] + 20`,
    predictOptions: ['70', '50', '20'],
    predictCorrectIndex: 0,
    predictExplanation: 'Reads 50, adds 20, and stores 70 back under "bus".',
    predictWrongFeedback: {
      1: 'Line 2 saves 50 + 20 back into wallet["bus"].',
      2: 'The + keeps the earlier 50 while adding 20.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Create a marks dictionary, add "Math": 88, and print it',
      correctLines: ['marks = {"CS": 91}', 'marks["Math"] = 88', 'print(marks)'],
      explanation: 'Build dict first, add "Math", then display.',
    },
    writePrompt: 'Given spent = {"food": 50}, update spent["food"] = 80 and add spent["travel"] = 30, then print(spent["travel"]).',
    syntaxReminder: 'spent["food"] = 80\nspent["travel"] = 30',
    starterCode: `spent = {"food": 50}\n# Update "food" to 80, add "travel": 30, print(spent["travel"])\n`,
    hint: 'Write spent["food"] = 80, spent["travel"] = 30, and print(spent["travel"]).',
    referenceCode: `spent = {"food": 50}\nspent["food"] = 80\nspent["travel"] = 30\nprint(spent["travel"])\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L3(unittest.TestCase):
    def test_add_change(self):
        out, ns = run_script()
        self.assertEqual(ns.get("spent"), {"food": 80, "travel": 30})
        self.assertEqual(out, "30")
`,
    successFeedback: 'Your dictionaries can update dynamically!',
  }),

  tinyLesson({
    id: 'py-u6-4',
    unit: 6,
    lesson: 4,
    title: 'Walking the shelves (.items)',
    subtitle: 'Loop over every label and amount cleanly with d.items()',
    minutes: 4,
    conceptTag: 'dict-items',
    analogyHeadline: 'Walk down the shelf reading every jar label and its value together',
    analogyBody:
      'for label, amount in expenses.items(): unpacks both the key (label) and its number (amount) on every round.',
    visual: 'loop',
    exampleCode: `bill = {"tea": 15, "poha": 30}\nfor item, cost in bill.items():\n    print(f"{item}: {cost}")`,
    exampleCaption: 'Displays each item beside its price neatly.',
    predictPrompt: 'Why add .items() in for k, v in d.items():?',
    predictCode: `for item, price in bill.items():\n    print(item, price)`,
    predictOptions: ['Hands back both key and value together', 'Sorts keys alphabetically', 'Deletes keys'],
    predictCorrectIndex: 0,
    predictExplanation: '.items() pairs every key with its value so k, v grabs both cleanly.',
    predictWrongFeedback: {
      1: '.items() does not sort — it simply pairs keys and values.',
      2: '.items() reads cleanly without altering data.',
    },
    build: {
      kind: 'fill',
      prompt: 'Walk through every category and amount in costs',
      codeTemplate: `for cat, amt in costs.___():\n    total = total + amt`,
      tokenPool: ['items', 'values', 'keys', 'get'],
      expectedTokens: ['items'],
      explanation: 'costs.items() yields (cat, amt) on each step.',
    },
    writePrompt: 'Sum all amounts in bill = {"chai": 15, "idli": 40, "auto": 60} using .items() into total and print(total).',
    syntaxReminder: 'total = 0\nfor k, v in bill.items():\n    total = total + v',
    starterCode: `bill = {"chai": 15, "idli": 40, "auto": 60}\ntotal = 0\n# Loop bill.items() adding amounts into total, then print(total)\n`,
    hint: 'Loop for k, v in bill.items(): total = total + v, then print(total).',
    referenceCode: `bill = {"chai": 15, "idli": 40, "auto": 60}\ntotal = 0\nfor k, v in bill.items():\n    total = total + v\nprint(total)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L4(unittest.TestCase):
    def test_walk_shelves(self):
        out, ns = run_script()
        self.assertEqual(ns.get("total"), 115)
        self.assertEqual(out, "115")
`,
    successFeedback: 'Walking dictionaries lets you total expenses in 3 clean lines!',
  }),

  tinyLesson({
    id: 'py-u6-5',
    unit: 6,
    lesson: 5,
    title: 'Counting with a dictionary',
    subtitle: 'Tally votes or expenses by label with counts.get(k, 0) + 1',
    minutes: 4,
    conceptTag: 'dict-tally',
    analogyHeadline: 'Each time you see a category, read its jar (0 if new) and add 1',
    analogyBody:
      'Combine .get(k, 0) + 1 inside a loop to build tallies cleanly without crashing on new keys.',
    visual: 'dict',
    exampleCode: `counts = {}\nfor vote in ["tea", "chai", "tea"]:\n    counts[vote] = counts.get(vote, 0) + 1`,
    exampleCaption: 'Produces {"tea": 2, "chai": 1} automatically.',
    predictPrompt: 'What is counts["A"] after tallying ["A", "B", "A"]?',
    predictCode: `counts = {}\nfor g in ["A", "B", "A"]:\n    counts[g] = counts.get(g, 0) + 1\nprint(counts["A"])`,
    predictOptions: ['2', '1', '0'],
    predictCorrectIndex: 0,
    predictExplanation: '"A" shows up twice so its tally ends at 2.',
    predictWrongFeedback: {
      1: '"A" appears twice in the list — count updates from 1 to 2.',
      2: '0 was only the starting value before + 1 ran.',
    },
    build: {
      kind: 'fill',
      prompt: 'Tally student choices cleanly starting unseen choices at 0',
      codeTemplate: `tally[item] = tally.___(item, ___) + 1`,
      tokenPool: ['get', '0', '1', 'items'],
      expectedTokens: ['get', '0'],
      explanation: 'tally.get(item, 0) prevents KeyError on first sight.',
    },
    writePrompt: 'Count items in orders = ["dosa", "idli", "dosa"] into counts and print(counts["dosa"]).',
    syntaxReminder: 'counts[o] = counts.get(o, 0) + 1',
    starterCode: `orders = ["dosa", "idli", "dosa"]\ncounts = {}\n# Tally orders into counts and print(counts["dosa"])\n`,
    hint: 'Loop for o in orders: counts[o] = counts.get(o, 0) + 1.',
    referenceCode: `orders = ["dosa", "idli", "dosa"]\ncounts = {}\nfor o in orders:\n    counts[o] = counts.get(o, 0) + 1\nprint(counts["dosa"])\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L5(unittest.TestCase):
    def test_tally(self):
        out, ns = run_script()
        self.assertEqual(ns.get("counts"), {"dosa": 2, "idli": 1})
        self.assertEqual(out, "2")
`,
    successFeedback: 'Tallying with dictionaries is clean and super practical!',
  }),

  tinyLesson({
    id: 'py-u6-6',
    unit: 6,
    lesson: 6,
    title: 'Project: Expense tracker v1',
    subtitle: 'Mini-Project: combine Unit 6 — store expenses by category and print neat total',
    minutes: 5,
    conceptTag: 'u6-expense-v1',
    analogyHeadline: 'A real expense tracker totals labelled spending and shows each category neatly',
    analogyBody:
      'Build expenses = {}, update totals, print every category with .items(), and show grand total!',
    visual: 'dict',
    exampleCode: `expenses = {"food": 120, "bus": 40}\nfor cat, amt in expenses.items():\n    print(f"{cat}: {amt}")`,
    exampleCaption: 'Clear category report in 3 lines.',
    predictPrompt: 'What is grand_total for {"food": 100, "bus": 50}?',
    predictCode: `total = 0\nfor cat, amt in {"food": 100, "bus": 50}.items():\n    total = total + amt\nprint(total)`,
    predictOptions: ['150', '100', '50'],
    predictCorrectIndex: 0,
    predictExplanation: 'Adds 100 + 50 across both categories.',
    predictWrongFeedback: {
      1: 'Remember the loop adds every category amount, not just the first.',
      2: 'total keeps building on top of 100.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Order the Expense Tracker steps',
      correctLines: ['expenses = {"tea": 20, "bus": 30}', 'expenses["tea"] = expenses["tea"] + 15', 'total = 0', 'for k, v in expenses.items(): total = total + v'],
      explanation: 'Set initial categories, add extra tea cost, then sum all amounts.',
    },
    writePrompt: 'Start expenses = {"food": 80, "bus": 30}, add expenses["books"] = 120, compute total with .items(), and print(total).',
    syntaxReminder: 'expenses["books"] = 120\ntotal = 0\nfor k, v in expenses.items():\n    total = total + v',
    starterCode: `expenses = {"food": 80, "bus": 30}\n# Add "books": 120, loop .items() into total, and print(total)\n`,
    hint: '80 + 30 + 120 equals 230.',
    referenceCode: `expenses = {"food": 80, "bus": 30}\nexpenses["books"] = 120\ntotal = 0\nfor k, v in expenses.items():\n    total = total + v\nprint(total)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU6L6(unittest.TestCase):
    def test_expense_v1(self):
        out, ns = run_script()
        self.assertEqual(ns.get("expenses"), {"food": 80, "bus": 30, "books": 120})
        self.assertEqual(ns.get("total"), 230)
        self.assertEqual(out, "230")
`,
    successFeedback: 'Unit 6 Complete! Expense Tracker v1 works cleanly — ready for Functions!',
  }),

  // =========================================================================
  // UNIT 7: FUNCTIONS (exact PDF Page 8 mapping!)
  // =========================================================================
  tinyLesson({
    id: 'py-u7-1',
    unit: 7,
    lesson: 1,
    title: 'A recipe (def)',
    subtitle: 'Name a reusable set of steps with def so you can call it anytime',
    minutes: 4,
    conceptTag: 'def-recipe',
    analogyHeadline: 'Write a chai recipe once on an index card; make it whenever you want',
    analogyBody:
      'Write def greet(): with indented steps inside. Defining it saves the recipe; calling greet() runs it.',
    visual: 'function',
    exampleCode: `def welcome():\n    print("Welcome!")\n\nwelcome()`,
    exampleCaption: 'Lines 1–2 write the recipe; line 4 cooks it.',
    predictPrompt: 'What prints if you define def cheers(): print("Yay!") but forget to call cheers()?',
    predictCode: `def cheers():\n    print("Yay!")`,
    predictOptions: ['Nothing prints yet', 'Yay!', 'Error'],
    predictCorrectIndex: 0,
    predictExplanation: 'Writing a recipe does not cook it until you call cheers().',
    predictWrongFeedback: {
      1: 'Remember! def stores steps quietly until you actually write cheers().',
      2: 'Defining a function without calling it is completely valid.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Define banner() and call it once',
      correctLines: ['def banner():', '    print("Crucible")', 'banner()'],
      explanation: 'Define with def banner(): first, then call banner() unindented below.',
    },
    writePrompt: 'Define say_hello() printing "Hello!" and call say_hello() below.',
    syntaxReminder: 'def say_hello():\n    print("Hello!")\n\nsay_hello()',
    starterCode: `# Write def say_hello(): printing "Hello!", then call say_hello()\n`,
    hint: 'Don’t forget () and : on def say_hello():, then call say_hello() unindented.',
    referenceCode: `def say_hello():\n    print("Hello!")\n\nsay_hello()\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU7L1(unittest.TestCase):
    def test_recipe(self):
        out, ns = run_script()
        self.assertTrue(callable(ns.get("say_hello")))
        self.assertEqual(out, "Hello!")
`,
    successFeedback: 'Your first named Python recipe works cleanly!',
    jargonIntroduced: ['function'],
  }),

  tinyLesson({
    id: 'py-u7-2',
    unit: 7,
    lesson: 2,
    title: 'Ingredients (parameters)',
    subtitle: 'Pass data into your recipe with def greet(name):',
    minutes: 4,
    conceptTag: 'parameters',
    analogyHeadline: 'The recipe card says "add ingredient X" — you pick X when cooking',
    analogyBody:
      'Put an ingredient name inside parentheses like def double(num):. Each call passes a different number in.',
    visual: 'function',
    exampleCode: `def shout(word):\n    print(word)\n\nshout("Goal!")`,
    exampleCaption: '"Goal!" fills the word slot when shout("Goal!") runs.',
    predictPrompt: 'What prints when greet("Nimal") runs?',
    predictCode: `def greet(name):\n    print(f"Hi {name}")\n\ngreet("Nimal")`,
    predictOptions: ['Hi Nimal', 'Hi name', 'Nothing'],
    predictCorrectIndex: 0,
    predictExplanation: '"Nimal" enters name, so the f-string displays Hi Nimal.',
    predictWrongFeedback: {
      1: 'Because {name} sits inside an f-string, Python looks up what name holds.',
      2: 'greet("Nimal") is called on line 4 so Hi Nimal prints.',
    },
    build: {
      kind: 'fill',
      prompt: 'Pass bill into show_total(bill)',
      codeTemplate: `def show_total(___):\n    print(f"Bill: {___}")`,
      tokenPool: ['bill', '"bill"', '100', 'def'],
      expectedTokens: ['bill', 'bill'],
      explanation: 'Match parameter name inside ( ) and inside the body.',
    },
    writePrompt: 'Define print_double(n) printing n * 2, then call print_double(8).',
    syntaxReminder: 'def print_double(n):\n    print(n * 2)\n\nprint_double(8)',
    starterCode: `# Define print_double(n) and call print_double(8)\n`,
    hint: 'Write def print_double(n): print(n * 2), then call print_double(8).',
    referenceCode: `def print_double(n):\n    print(n * 2)\n\nprint_double(8)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU7L2(unittest.TestCase):
    def test_param(self):
        out, ns = run_script()
        self.assertTrue(callable(ns.get("print_double")))
        self.assertEqual(out, "16")
`,
    successFeedback: 'Inputs inside ( ) are called parameters — your functions are dynamic now!',
    jargonIntroduced: ['parameter'],
  }),

  tinyLesson({
    id: 'py-u7-3',
    unit: 7,
    lesson: 3,
    title: 'Handing back the dish (return)',
    subtitle: 'Send back an answer with return so the rest of your program can use it',
    minutes: 4,
    conceptTag: 'return-value',
    analogyHeadline: 'Showing food on TV is print(); handing the plate across the table is return',
    analogyBody:
      'Write return ans to hand the result back to your program so variables like total = double(5) capture 10 instead of None.',
    visual: 'function',
    exampleCode: `def triple(n):\n    return n * 3\n\nx = triple(4)\nprint(x)`,
    exampleCaption: 'triple(4) hands back 12 so x stores 12.',
    predictPrompt: 'What prints for total = add_one(5) if add_one forgot return?',
    predictCode: `def add_one(n):\n    ans = n + 1\n\ntotal = add_one(5)\nprint(total)`,
    predictOptions: ['None', '6', '5'],
    predictCorrectIndex: 0,
    predictExplanation: 'A function without return always hands back None.',
    predictWrongFeedback: {
      1: 'ans stayed trapped inside the function without return!',
      2: 'Nothing returns 5 either — Python returns None automatically.',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap tokens so half(n) hands back n / 2',
      tokenPool: ['return ', 'n / 2', 'print('],
      expectedTokens: ['return ', 'n / 2'],
      explanation: 'Use return so callers receive the numeric result.',
    },
    writePrompt: 'Finish square(n) returning n * n.',
    syntaxReminder: 'def square(n):\n    return n * n',
    starterCode: `def square(n):\n    # return n multiplied by n\n    return 0\n`,
    hint: 'Change return 0 to return n * n.',
    referenceCode: `def square(n):\n    return n * n\n`,
    visibleTests: `import unittest
import main

class TestU7L3(unittest.TestCase):
    def test_return(self):
        self.assertEqual(main.square(6), 36)
        self.assertEqual(main.square(0), 0)
`,
    successFeedback: 'return unlocks real building-block functions!',
    jargonIntroduced: ['return value'],
  }),

  tinyLesson({
    id: 'py-u7-4',
    unit: 7,
    lesson: 4,
    title: 'Two ingredients',
    subtitle: 'Pass two inputs separated by comma like total_bill(price, tip)',
    minutes: 4,
    conceptTag: 'multi-params',
    analogyHeadline: 'A recipe can ask for two ingredients: flour AND sugar',
    analogyBody:
      'Separate parameters with a comma inside parentheses: def area(width, height): return width * height. Call it with matching order: area(4, 5).',
    visual: 'function',
    exampleCode: `def add(a, b):\n    return a + b\n\nprint(add(15, 25))`,
    exampleCaption: '15 fills a and 25 fills b cleanly -> 40.',
    predictPrompt: 'What does split_cost(100, 4) return?',
    predictCode: `def split_cost(bill, people):\n    return bill // people\n\nprint(split_cost(100, 4))`,
    predictOptions: ['25', '100', '4'],
    predictCorrectIndex: 0,
    predictExplanation: '100 // 4 returns whole integer 25.',
    predictWrongFeedback: {
      1: '100 is bill; the function returns bill // people.',
      2: '4 is people; 100 // 4 gives 25.',
    },
    build: {
      kind: 'fill',
      prompt: 'Define total_marks(quiz, exam) returning their sum',
      codeTemplate: `def total_marks(quiz, exam):\n    return ___ + ___`,
      tokenPool: ['quiz', 'exam', 'total_marks', '0'],
      expectedTokens: ['quiz', 'exam'],
      explanation: 'Add both input parameters cleanly.',
    },
    writePrompt: 'Write is_passing(marks, min_pass) returning True when marks >= min_pass else False (or simply marks >= min_pass).',
    syntaxReminder: 'def is_passing(marks, min_pass):\n    return marks >= min_pass',
    starterCode: `def is_passing(marks, min_pass):\n    # Return True if marks >= min_pass\n    return False\n`,
    hint: 'Simply write return marks >= min_pass.',
    referenceCode: `def is_passing(marks, min_pass):\n    return marks >= min_pass\n`,
    visibleTests: `import unittest
import main

class TestU7L4(unittest.TestCase):
    def test_two_params(self):
        self.assertIs(main.is_passing(45, 40), True)
        self.assertIs(main.is_passing(39, 40), False)
`,
    successFeedback: 'Multi-input functions work like clean building blocks!',
  }),

  tinyLesson({
    id: 'py-u7-5',
    unit: 7,
    lesson: 5,
    title: 'Reusing helper functions',
    subtitle: 'Call one simple helper function inside another cleanly',
    minutes: 4,
    conceptTag: 'helper-reuse',
    analogyHeadline: 'Prep sauce in a small bowl first, then use it inside your main dish',
    analogyBody:
      'Small functions stay easy to read: write grade_band(avg) once, then call it inside report_line(name, avg)!',
    visual: 'function',
    exampleCode: `def is_pass(score):\n    return score >= 40\n\ndef badge(score):\n    return "Pass" if is_pass(score) else "Retry"`,
    exampleCaption: 'badge() cleanly calls is_pass().',
    predictPrompt: 'What does status_note(72) return here?',
    predictCode: `def passed(m):\n    return m >= 40\n\ndef status_note(m):\n    if passed(m):\n        return "OK"\n    return "Retake"`,
    predictOptions: ['"OK"', '"Retake"', 'None'],
    predictCorrectIndex: 0,
    predictExplanation: 'passed(72) returns True, so status_note returns "OK".',
    predictWrongFeedback: {
      1: '72 >= 40 is True, so passed(72) is True.',
      2: 'Every branch returns text cleanly.',
    },
    build: {
      kind: 'fill',
      prompt: 'Reuse average(nums) inside class_pass(nums)',
      codeTemplate: `def class_pass(nums):\n    return ___(nums) >= 40`,
      tokenPool: ['average', 'nums', 'sum', 'len'],
      expectedTokens: ['average'],
      explanation: 'Call average(nums) cleanly to check passing status.',
    },
    writePrompt: 'Use the provided add_tax(price) inside final_bill(price, fee) returning add_tax(price) + fee.',
    syntaxReminder: 'return add_tax(price) + fee',
    starterCode: `def add_tax(price):\n    return price + 5\n\ndef final_bill(price, fee):\n    # Return add_tax(price) + fee\n    return 0\n`,
    hint: 'Write return add_tax(price) + fee.',
    referenceCode: `def add_tax(price):\n    return price + 5\n\ndef final_bill(price, fee):\n    return add_tax(price) + fee\n`,
    visibleTests: `import unittest
import main

class TestU7L5(unittest.TestCase):
    def test_helper_call(self):
        self.assertEqual(main.final_bill(20, 3), 28)
        self.assertEqual(main.final_bill(0, 10), 15)
`,
    successFeedback: 'Stacking helpers cleanly prepares you directly for Projects 1–3!',
  }),

  studioLesson({
    id: 'py-u7-6',
    unit: 7,
    lesson: 6,
    title: 'Project: Quiz game',
    subtitle: 'Mini-Project: combine Units 3, 4, 7 — ask questions, check answers & count score',
    minutes: 5,
    xpReward: 15,
    conceptTag: 'u7-quiz-game',
    studio: {
      learnSummary:
        'Combine decisions (Unit 3), lists/dicts (Units 4 & 6), and functions (Unit 7) to power a mini Quiz Game.',
      exampleCode: `def is_right(given, answer):\n    return given.strip().lower() == answer.strip().lower()`,
      exampleCaption: 'Strip extra spaces and ignore uppercase/lowercase mismatches.',
      objective: 'Finish is_correct(given, answer) and score_quiz(questions, answers) inside quiz_mini.py.',
      instructions: [
        'is_correct(given, answer): return True if stripped/lowercased text matches, else False.',
        'score_quiz(questions, answers): count how many items match (each question is {"prompt": ..., "answer": ...}).',
      ],
      syntaxReminder: 'Use str(given).strip().lower() == str(answer).strip().lower().',
      hints: [
        'In score_quiz, loop over index i in range(len(questions)).',
        'Call is_correct(answers[i], questions[i]["answer"]) cleanly inside the loop.',
      ],
      reflectPrompt: 'Notice how writing is_correct() once made scoring the whole quiz short and clear!',
      files: [
        {
          path: 'quiz_mini.py',
          language: 'python',
          role: 'source',
          content: `def is_correct(given, answer):
    # TODO: strip spaces and lowercase both before comparing
    return False

def score_quiz(questions, answers):
    # TODO: return how many questions were answered right
    return 0
`,
        },
      ],
      visibleTestFilePath: 'test_quiz_mini.py',
      visibleTests: `import unittest
from quiz_mini import is_correct, score_quiz

class TestQuizMini(unittest.TestCase):
    def test_quiz_mini(self):
        qs = [{"prompt": "1+1?", "answer": "2"}, {"prompt": "Keyword?", "answer": "def"}]
        self.assertIs(is_correct(" DEF ", "def"), True)
        self.assertEqual(score_quiz(qs, ["2", "for"]), 1)
`,
      hiddenTests: `import unittest
from quiz_mini import score_quiz

class TestQuizMiniHidden(unittest.TestCase):
    def test_all_right(self):
        qs = [{"prompt": "A?", "answer": "yes"}]
        self.assertEqual(score_quiz(qs, [" YES "]), 1)
`,
      referencePatch: {
        'quiz_mini.py': `def is_correct(given, answer):
    return str(given).strip().lower() == str(answer).strip().lower()

def score_quiz(questions, answers):
    score = 0
    for i in range(len(questions)):
        given = answers[i] if i < len(answers) else ""
        if is_correct(given, questions[i]["answer"]):
            score = score + 1
    return score
`,
      },
    },
  }),

  // =========================================================================
  // UNIT 8: ERRORS & UNIT PROJECT (Exact PDF Page 8 — ONLY place debugging appears!)
  // =========================================================================
  tinyLesson({
    id: 'py-u8-1',
    unit: 8,
    lesson: 1,
    title: 'Reading the last line',
    subtitle: 'Read any Python error from the bottom line up first',
    minutes: 3,
    conceptTag: 'read-last-line',
    analogyHeadline: 'The bottom line of an error is the headline — always read it first',
    analogyBody:
      'Error messages are not scoldings — they are Python telling you exactly what it got stuck on. Start at the very last line (e.g., NameError: name "totl" is not defined).',
    visual: 'shield',
    exampleCode: `# Traceback (...)\n#   File "main.py", line 2\n# NameError: name 'pric' is not defined`,
    exampleCaption: 'Line 2 shows pric was misspelled!',
    predictPrompt: 'When reading an error message, which line gives the clearest headline clue?',
    predictCode: `File "main.py", line 3\n    print(mesage)\nNameError: name 'mesage' is not defined`,
    predictOptions: ['The last line (NameError...)', 'The very first word Traceback', 'Ignore all lines'],
    predictCorrectIndex: 0,
    predictExplanation: 'The last line names the exact issue (NameError on mesage), and line 3 points right to it!',
    predictWrongFeedback: {
      1: 'Traceback just marks the report header; the bottom line has the answer.',
      2: 'The last line tells you the exact line and variable typo.',
    },
    build: {
      kind: 'fill',
      prompt: 'Match error clues to what happened',
      codeTemplate: `# File line 4 -> print(scor)\n# ___: name 'scor' is not defined`,
      tokenPool: ['NameError', 'SyntaxError', 'TypeError'],
      expectedTokens: ['NameError'],
      explanation: 'Unknown or misspelled variable names raise NameError.',
    },
    writePrompt: 'Spot and fix the spelling mismatch on line 2 so total prints cleanly.',
    syntaxReminder: 'total = 45\nprint(total)',
    starterCode: `total = 45\nprint(totl)\n`,
    hint: 'The last line would say totl is not defined — spell it total.',
    referenceCode: `total = 45\nprint(total)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU8L1(unittest.TestCase):
    def test_read_last_line(self):
        out, _ = run_script()
        self.assertEqual(out, "45")
`,
    successFeedback: 'Calm reading from the bottom line makes debugging simple!',
  }),

  studioLesson({
    id: 'py-u8-2',
    unit: 8,
    lesson: 2,
    title: 'The missing box (NameError)',
    subtitle: 'Fix one tiny NameError where a box was never packed or misspelled',
    minutes: 4,
    conceptTag: 'fix-nameerror',
    studio: {
      learnSummary:
        'NameError simply means you asked for a label Python has never seen (often a spelling slip or missing quotes around text).',
      exampleCode: `hostel = "Ganga"\nprint(hostel)  # not hostl!`,
      exampleCaption: 'Fix the label spelling so Python finds the box.',
      objective: 'Run Checks, read the NameError clue calmly, and fix the spelling mistake in missing_box.py.',
      instructions: [
        'Run Checks first to observe the NameError clue.',
        'Fix the typo in full_label(name, unit_no) inside missing_box.py.',
      ],
      syntaxReminder: 'Check every variable name letter by letter.',
      hints: ['Look at line 3: studnt should be student!'],
      reflectPrompt: 'How quickly did reading the last line pinpoint the spelling slip?',
      debugEnabled: true,
      brokenStarterNote: 'NameError: name "studnt" is not defined',
      files: [
        {
          path: 'missing_box.py',
          language: 'python',
          role: 'source',
          content: `def badge_text(student, batch):
    # BUG: one tiny NameError typo below!
    return f"{studnt} ({batch})"
`,
        },
      ],
      visibleTestFilePath: 'test_missing_box.py',
      visibleTests: `import unittest
from missing_box import badge_text

class TestMissingBox(unittest.TestCase):
    def test_badge(self):
        self.assertEqual(badge_text("Nimal", "B1"), "Nimal (B1)")
`,
      hiddenTests: `import unittest
from missing_box import badge_text

class TestMissingBoxHidden(unittest.TestCase):
    def test_other_name(self):
        self.assertEqual(badge_text("Maya", "A2"), "Maya (A2)")
`,
      referencePatch: {
        'missing_box.py': `def badge_text(student, batch):
    return f"{student} ({batch})"
`,
      },
    },
  }),

  studioLesson({
    id: 'py-u8-3',
    unit: 8,
    lesson: 3,
    title: 'Punctuation matters (SyntaxError)',
    subtitle: 'Fix one missing colon : or unclosed quote without guessing wildly',
    minutes: 4,
    conceptTag: 'fix-syntaxerror',
    studio: {
      learnSummary:
        'SyntaxError is like a missing full stop or missing colon in English — Python points at the line where punctuation is missing.',
      exampleCode: `if marks >= 40:   # colon required!\n    print("Pass")`,
      exampleCaption: 'Every if, elif, else, for, while, and def line ends with a colon :.',
      objective: 'Run Checks, spot the SyntaxError in punct.py, and fix the missing colon.',
      instructions: [
        'Run Checks to see which line needs punctuation.',
        'Add the missing colon : on the if line inside pass_status(marks).',
      ],
      syntaxReminder: 'Check ends of if/for/def lines for : and matching quotes.',
      hints: ['Look at the end of if marks >= 40 inside pass_status.'],
      reflectPrompt: 'What punctuation mark does Python always expect at the end of an if condition?',
      debugEnabled: true,
      brokenStarterNote: "SyntaxError: expected ':'",
      files: [
        {
          path: 'punct.py',
          language: 'python',
          role: 'source',
          content: `def pass_status(marks):
    if marks >= 40
        return "Pass"
    return "Fail"
`,
        },
      ],
      visibleTestFilePath: 'test_punct.py',
      visibleTests: `import unittest
from punct import pass_status

class TestPunct(unittest.TestCase):
    def test_pass_status(self):
        self.assertEqual(pass_status(40), "Pass")
        self.assertEqual(pass_status(35), "Fail")
`,
      hiddenTests: `import unittest
from punct import pass_status

class TestPunctHidden(unittest.TestCase):
    def test_high(self):
        self.assertEqual(pass_status(99), "Pass")
`,
      referencePatch: {
        'punct.py': `def pass_status(marks):
    if marks >= 40:
        return "Pass"
    return "Fail"
`,
      },
    },
  }),

  studioLesson({
    id: 'py-u8-4',
    unit: 8,
    lesson: 4,
    title: 'Words plus numbers (TypeError)',
    subtitle: 'Fix TypeError by converting text input with int() before doing maths',
    minutes: 4,
    conceptTag: 'fix-typeerror',
    studio: {
      learnSummary:
        'You cannot subtract or add a word ("15") and a real number (5). Wrap text in int(...) first so Python can calculate!',
      exampleCode: `total = int("15") + 5   # 20!`,
      exampleCaption: 'int() unwraps quotes cleanly before +.',
      objective: 'Fix total_bus_cost(fare_text, trips) inside types_fix.py so multiplying text works properly.',
      instructions: [
        'Convert fare_text with int(fare_text) before multiplying by trips.',
        'Run Checks to verify TypeError is gone and exact integer total returns.',
      ],
      syntaxReminder: 'int("20") * 2 gives 40, whereas "20" * 2 repeats text into "2020"!',
      hints: ['Replace fare_text * trips with int(fare_text) * trips.'],
      reflectPrompt: 'Notice why "20" * 2 repeated text instead of doing math!',
      debugEnabled: true,
      brokenStarterNote: 'Expected 60 for ("20", 3), got repeated text "202020"',
      files: [
        {
          path: 'types_fix.py',
          language: 'python',
          role: 'source',
          content: `def total_bus_cost(fare_text, trips):
    # BUG: fare_text is still a string! Convert it to int before multiplying.
    return fare_text * trips
`,
        },
      ],
      visibleTestFilePath: 'test_types_fix.py',
      visibleTests: `import unittest
from types_fix import total_bus_cost

class TestTypesFix(unittest.TestCase):
    def test_bus_cost(self):
        self.assertEqual(total_bus_cost("20", 3), 60)
        self.assertEqual(total_bus_cost("15", 2), 30)
`,
      hiddenTests: `import unittest
from types_fix import total_bus_cost

class TestTypesFixHidden(unittest.TestCase):
    def test_zero(self):
        self.assertEqual(total_bus_cost("25", 0), 0)
`,
      referencePatch: {
        'types_fix.py': `def total_bus_cost(fare_text, trips):
    return int(fare_text) * trips
`,
      },
    },
  }),

  studioLesson({
    id: 'py-u8-5',
    unit: 8,
    lesson: 5,
    title: 'A calm debugging routine',
    subtitle: 'Detective work: change one thing at a time to fix an off-by-one bug',
    minutes: 5,
    conceptTag: 'debug-routine',
    studio: {
      learnSummary:
        'A calm routine: 1) Check the test output clue, 2) Compare boundaries (> vs >=, starting total), 3) Fix ONE thing at a time and re-run.',
      exampleCode: `# Boundary bug: > 90 misses exact 90!\nif score >= 90:\n    return "A"`,
      exampleCaption: 'Exact threshold values need >= rather than >.',
      objective: 'Fix the two tiny logic bugs inside detective.py using our calm debugging routine.',
      instructions: [
        'Run Checks to see which boundary fails: discount eligibility (>= 500) and non-empty check.',
        'Fix >= 500 in gets_discount(amount) and reset total = 0 OUTSIDE the loop in sum_positive(nums).',
      ],
      syntaxReminder: 'Check >= vs >, and make sure accumulators start before loops.',
      hints: [
        'In gets_discount, 500 should qualify -> change > to >=.',
        'In sum_positive, move total = 0 ABOVE for n in nums:.',
      ],
      reflectPrompt: 'How did changing one thing at a time help verify each fix cleanly?',
      debugEnabled: true,
      brokenStarterNote: 'gets_discount(500) returned False; sum_positive([10, 20]) returned 20',
      files: [
        {
          path: 'detective.py',
          language: 'python',
          role: 'source',
          content: `def gets_discount(amount):
    # BUG 1: amount of exact 500 should earn a discount!
    return amount > 500

def sum_positive(nums):
    # BUG 2: total resets inside the loop!
    for n in nums:
        total = 0
        if n > 0:
            total = total + n
    return total
`,
        },
      ],
      visibleTestFilePath: 'test_detective.py',
      visibleTests: `import unittest
from detective import gets_discount, sum_positive

class TestDetective(unittest.TestCase):
    def test_discount(self):
        self.assertIs(gets_discount(500), True)
        self.assertIs(gets_discount(499), False)

    def test_sum_pos(self):
        self.assertEqual(sum_positive([10, -5, 20]), 30)
        self.assertEqual(sum_positive([]), 0)
`,
      hiddenTests: `import unittest
from detective import sum_positive

class TestDetectiveHidden(unittest.TestCase):
    def test_all_neg(self):
        self.assertEqual(sum_positive([-2, -8]), 0)
`,
      referencePatch: {
        'detective.py': `def gets_discount(amount):
    return amount >= 500

def sum_positive(nums):
    total = 0
    for n in nums:
        if n > 0:
            total = total + n
    return total
`,
      },
    },
  }),

  studioLesson({
    id: 'py-u8-6',
    unit: 8,
    lesson: 6,
    title: 'Unit project: Expense tracker',
    subtitle: 'Rehearse for Major Projects: add, list, total & summarize expenses safely',
    minutes: 5,
    xpReward: 20,
    conceptTag: 'u8-expense-project',
    studio: {
      learnSummary:
        'Combine Units 1–8 together cleanly: dictionaries, lists, loops, decisions, functions, and boundary checks without any advanced features!',
      exampleCode: `totals[cat] = totals.get(cat, 0) + amt`,
      exampleCaption: 'Safely group and sum amounts per category.',
      objective: 'Complete add_entry, total_spent, and top_category inside tracker.py.',
      instructions: [
        'add_entry(entries, category, amount): skip if amount <= 0; else append {"category": category, "amount": amount}.',
        'total_spent(entries): sum all entry amounts.',
        'top_category(entries): return the category with highest combined spending (or None if entries is empty).',
      ],
      syntaxReminder: 'Build a category_totals dictionary with .get(cat, 0) + amt inside top_category.',
      hints: [
        'Guard empty entries upfront: if not entries: return None.',
        'Walk category_totals.items() tracking best_cat and best_total.',
      ],
      reflectPrompt: 'You finished all 48 lessons! You are ready for the 3 Major Projects.',
      files: [
        {
          path: 'tracker.py',
          language: 'python',
          role: 'source',
          content: `def add_entry(entries, category, amount):
    # TODO: ignore amount <= 0, else append {"category": category, "amount": amount}
    return entries

def total_spent(entries):
    # TODO: sum all amounts across entries
    return 0

def top_category(entries):
    # TODO: return category with highest total spending, or None if empty
    return None
`,
        },
      ],
      visibleTestFilePath: 'test_tracker.py',
      visibleTests: `import unittest
from tracker import add_entry, total_spent, top_category

class TestTracker(unittest.TestCase):
    def test_tracker(self):
        items = []
        add_entry(items, "food", 50)
        add_entry(items, "food", 40)
        add_entry(items, "bus", 60)
        add_entry(items, "bad", -10)
        self.assertEqual(total_spent(items), 150)
        self.assertEqual(top_category(items), "food")
        self.assertIsNone(top_category([]))
`,
      hiddenTests: `import unittest
from tracker import total_spent, top_category

class TestTrackerHidden(unittest.TestCase):
    def test_single(self):
        self.assertEqual(total_spent([]), 0)
        self.assertEqual(top_category([{"category": "tea", "amount": 15}]), "tea")
`,
      referencePatch: {
        'tracker.py': `def add_entry(entries, category, amount):
    if amount <= 0:
        return entries
    entries.append({"category": category, "amount": amount})
    return entries

def total_spent(entries):
    total = 0
    for e in entries:
        total = total + e["amount"]
    return total

def top_category(entries):
    if not entries:
        return None
    totals = {}
    for e in entries:
        cat = e["category"]
        totals[cat] = totals.get(cat, 0) + e["amount"]
    best_cat = None
    best_amt = -1
    for cat, amt in totals.items():
        if amt > best_amt:
            best_amt = amt
            best_cat = cat
    return best_cat
`,
      },
    },
  }),
];
