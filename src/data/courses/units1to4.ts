import type { LearningItem } from '../../types/curriculum.ts';
import { SCRIPT_TEST_HELPER, tinyLesson } from './lessonHelpers.ts';

export const UNITS_1_TO_4: LearningItem[] = [
  // =========================================================================
  // UNIT 1: FIRST STEPS (Storing and showing values. No maths, no decisions, no errors.)
  // =========================================================================
  tinyLesson({
    id: 'py-u1-1',
    unit: 1,
    lesson: 1,
    title: 'A labelled box',
    subtitle: 'Pack one value inside a box and write a clear label on it',
    minutes: 3,
    conceptTag: 'labelled-box',
    analogyHeadline: 'Imagine packing a box and writing name on the label',
    analogyBody:
      'Inside the box is a slip of paper that says Nimal. Whenever you point at the label "name", you know right away which box to open.',
    visual: 'box',
    exampleCode: `name = "Nimal"`,
    annotations: [
      'name — the label on the outside of the box',
      '= — means "put this inside" (not math equals)',
      '"Nimal" — the paper inside; quotes mean it is words',
    ],
    exampleCaption: 'You just stored "Nimal" inside the box labelled name.',
    predictPrompt: 'What appears on screen when Python runs this?',
    predictCode: `name = "Nimal"\nprint(name)`,
    predictOptions: ['name', 'Nimal', '"Nimal"'],
    predictCorrectIndex: 1,
    predictExplanation: 'print(name) opens the box labelled name and shows what sits inside: Nimal.',
    predictWrongFeedback: {
      0: 'Notice name has no quotes inside print(name), so Python opens the box instead of printing the label word.',
      2: 'Quotes are just packaging for words in code — Python never prints the quote marks themselves.',
    },
    build: {
      kind: 'fill',
      prompt: 'Put the word "Bengaluru" inside the box labelled city',
      codeTemplate: `city = ___`,
      tokenPool: ['"Bengaluru"', 'Bengaluru', 'city'],
      expectedTokens: ['"Bengaluru"'],
      explanation: 'Quotes around "Bengaluru" tell Python "these are words" rather than another box label.',
    },
    writePrompt: 'Make a box labelled age and put the number 19 inside (numbers do not wear quotes).',
    syntaxReminder: 'age = 19',
    starterCode: `# Make a box labelled age holding 19 below\n`,
    hint: 'Numbers do not wear quotes — write age = 19.',
    referenceCode: `age = 19\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L1(unittest.TestCase):
    def test_age_box(self):
        _, ns = run_script()
        self.assertEqual(ns.get("age"), 19)
`,
    successFeedback: 'You just wrote Python! Programmers call a labelled box a variable — and you already made one.',
    jargonIntroduced: ['variable'],
    commonMistakes: [
      { pattern: '"19"', tip: 'Close! Quotes turned 19 into words. Numbers go into a box bare (age = 19).' },
      { pattern: "'19'", tip: 'Close! Quotes turned 19 into words. Numbers go into a box bare (age = 19).' },
    ],
  }),

  tinyLesson({
    id: 'py-u1-2',
    unit: 1,
    lesson: 2,
    title: 'Say it out loud',
    subtitle: 'Show whatever sits inside your box using print()',
    minutes: 3,
    conceptTag: 'print-command',
    analogyHeadline: 'print() is like shouting out what sits inside a box',
    analogyBody:
      'Storing a value puts it quietly on the shelf. Wrapping words or a box label inside print(...) displays them right on your screen.',
    visual: 'console',
    exampleCode: `city = "Kochi"\nprint(city)`,
    annotations: [
      'city = "Kochi" stores the word quietly',
      'print(city) shows Kochi on screen',
    ],
    exampleCaption: 'Write print(...) whenever you want something visible.',
    predictPrompt: 'What shows up on screen?',
    predictCode: `hostel = "block B"\nprint(hostel)`,
    predictOptions: ['block B', 'hostel', '"block B"'],
    predictCorrectIndex: 0,
    predictExplanation: 'print(hostel) reads inside the hostel box and displays block B.',
    predictWrongFeedback: {
      1: 'hostel has no quotes inside print(hostel), so Python shows its contents rather than the label name.',
      2: 'Quotes are only needed around words in code — they stay hidden in output.',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap pieces in order to show Hi Campus on screen',
      tokenPool: ['print(', '"Hi Campus"', ')', 'show('],
      expectedTokens: ['print(', '"Hi Campus"', ')'],
      explanation: 'Wrap quoted text inside print( ... ).',
    },
    writePrompt: 'Write 1 line showing: Hello, Crucible!',
    syntaxReminder: 'print("Hello, Crucible!")',
    starterCode: `# Show "Hello, Crucible!" on screen below\n`,
    hint: 'Put "Hello, Crucible!" inside print("...").',
    referenceCode: `print("Hello, Crucible!")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L2(unittest.TestCase):
    def test_say_out_loud(self):
        out, _ = run_script()
        self.assertEqual(out, "Hello, Crucible!")
`,
    successFeedback: 'Loud and clear! print() is your window into every Python program.',
  }),

  tinyLesson({
    id: 'py-u1-3',
    unit: 1,
    lesson: 3,
    title: 'Words vs numbers',
    subtitle: 'Spot the difference between quoted words ("5") and real numbers (5)',
    minutes: 3,
    conceptTag: 'strings-vs-ints',
    analogyHeadline: 'A name tag wears quotes; a price tag stands bare',
    analogyBody:
      'Words wear quotes ("Ada", "BTech"). Whole numbers stand bare (18, 2026) so Python knows they represent real quantities.',
    visual: 'box',
    exampleCode: `course = "Python"\nyear = 1\nprint(course)\nprint(year)`,
    annotations: ['"Python" is text (string)', '1 is a bare whole number (integer)'],
    exampleCaption: 'Text stays inside quotes; plain numbers never wear quotes.',
    predictPrompt: 'Which line stores a real number (not words)?',
    predictCode: `a = "42"\nb = 42`,
    predictOptions: ['b = 42', 'a = "42"', 'Both'],
    predictCorrectIndex: 0,
    predictExplanation: '42 without quotes is a real number; "42" in quotes is text.',
    predictWrongFeedback: {
      1: 'Quotes around "42" turn it into text characters instead of a number.',
      2: 'Only the unquoted 42 is a real number — quotes change meaning.',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap the working line that stores bus number 24 as a number',
      tokenPool: ['bus = ', '24', '"24"'],
      expectedTokens: ['bus = ', '24'],
      explanation: 'Plain numbers go bare without quotes.',
    },
    writePrompt: 'Make a text box food = "idli" and a number box plates = 2, then print(plates).',
    syntaxReminder: 'food = "idli"\nplates = 2\nprint(plates)',
    starterCode: `# Set food to "idli", plates to 2, then print(plates)\n`,
    hint: 'Put quotes on "idli" and keep 2 bare.',
    referenceCode: `food = "idli"\nplates = 2\nprint(plates)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L3(unittest.TestCase):
    def test_words_vs_numbers(self):
        out, ns = run_script()
        self.assertEqual(ns.get("food"), "idli")
        self.assertEqual(ns.get("plates"), 2)
        self.assertEqual(out, "2")
`,
    successFeedback: 'You just mastered strings (quoted text) and integers (whole numbers)!',
    jargonIntroduced: ['string', 'integer'],
  }),

  tinyLesson({
    id: 'py-u1-4',
    unit: 1,
    lesson: 4,
    title: 'Changing what is in the box',
    subtitle: 'Swap out what a variable holds while keeping the same label',
    minutes: 3,
    conceptTag: 'reassign-variable',
    analogyHeadline: 'Swap the paper inside the box — the sticker on front stays the same',
    analogyBody:
      'Python runs top to bottom. Writing room = "104" replaces whatever sat inside room earlier, just like changing a sticky note.',
    visual: 'box',
    exampleCode: `room = "102"\nroom = "205"\nprint(room)`,
    annotations: ['Line 1 puts "102" in room', 'Line 2 replaces it with "205"'],
    exampleCaption: 'Only the newest value stays inside when print(room) runs.',
    predictPrompt: 'What prints at the end?',
    predictCode: `points = 10\npoints = 25\nprint(points)`,
    predictOptions: ['25', '10', '10 25'],
    predictCorrectIndex: 0,
    predictExplanation: 'points = 25 replaces 10 inside the points box before print(points).',
    predictWrongFeedback: {
      1: '10 was overwritten on line 2 when Python assigned 25 to points.',
      2: 'A variable box only holds its latest value — not past ones.',
    },
    build: {
      kind: 'fill',
      prompt: 'Update bus_stop to "Gate" before printing it',
      codeTemplate: `bus_stop = "Main"\nbus_stop = ___\nprint(bus_stop)`,
      tokenPool: ['"Gate"', 'Gate', '"Main"'],
      expectedTokens: ['"Gate"'],
      explanation: 'Assigning "Gate" to bus_stop replaces "Main".',
    },
    writePrompt: 'Start level = 1 on line 1, replace level with 2 on line 2, then print(level).',
    syntaxReminder: 'level = 1\nlevel = 2\nprint(level)',
    starterCode: `level = 1\n# Change level to 2 below, then print(level)\n`,
    hint: 'Write level = 2 on line 2 and print(level) on line 3.',
    referenceCode: `level = 1\nlevel = 2\nprint(level)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L4(unittest.TestCase):
    def test_reassign(self):
        out, ns = run_script()
        self.assertEqual(ns.get("level"), 2)
        self.assertEqual(out, "2")
`,
    successFeedback: 'Top-to-bottom variable updates unlocked cleanly!',
  }),

  tinyLesson({
    id: 'py-u1-5',
    unit: 1,
    lesson: 5,
    title: 'Two boxes',
    subtitle: 'Keep name and city in separate labelled boxes and show both cleanly',
    minutes: 4,
    conceptTag: 'multiple-variables',
    analogyHeadline: 'One box for your name, a second box for your city',
    analogyBody:
      'You can create as many boxes as you need! Give each one a simple lowercase name and show both with two print() lines.',
    visual: 'box',
    exampleCode: `student = "Riya"\ncity = "Pune"\nprint(student)\nprint(city)`,
    annotations: ['Each = creates a separate box', 'print(student) shows Riya; print(city) shows Pune'],
    exampleCaption: 'Separate boxes keep each detail crystal clear.',
    predictPrompt: 'What order do these two print lines appear in?',
    predictCode: `item = "Tea"\nprice = 15\nprint(price)\nprint(item)`,
    predictOptions: ['15 then Tea', 'Tea then 15', 'Error'],
    predictCorrectIndex: 0,
    predictExplanation: 'Python runs print(price) before print(item), so 15 prints first.',
    predictWrongFeedback: {
      1: 'Look closely at which box was printed on line 3: price comes first!',
      2: 'Printing two separate boxes on two lines works smoothly.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Put these lines in order to store and show student + branch',
      correctLines: ['student = "Karthik"', 'branch = "ECE"', 'print(student)', 'print(branch)'],
      explanation: 'Pack both boxes before printing them.',
    },
    writePrompt: 'Store your friend’s name in friend = "Ananya" and college = "NIT", then print(friend) and print(college).',
    syntaxReminder: 'friend = "Ananya"\ncollege = "NIT"\nprint(friend)\nprint(college)',
    starterCode: `# Pack friend = "Ananya" and college = "NIT", then print both\n`,
    hint: 'Two assignment lines first, then print(friend) and print(college).',
    referenceCode: `friend = "Ananya"\ncollege = "NIT"\nprint(friend)\nprint(college)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L5(unittest.TestCase):
    def test_two_boxes(self):
        out, ns = run_script()
        self.assertEqual(ns.get("friend"), "Ananya")
        self.assertEqual(ns.get("college"), "NIT")
        self.assertEqual(out.splitlines(), ["Ananya", "NIT"])
`,
    successFeedback: 'Your program neatly juggles multiple variables!',
  }),

  tinyLesson({
    id: 'py-u1-6',
    unit: 1,
    lesson: 6,
    title: 'Project: Profile card',
    subtitle: 'Mini-Project: combine Unit 1 boxes & print() to display a student profile card',
    minutes: 4,
    conceptTag: 'u1-profile-card',
    analogyHeadline: 'Every college ID badge just displays three labelled boxes cleanly',
    analogyBody:
      'Put everything from Unit 1 together! Pack three clear variables — name, city, and semester — then print them out in order.',
    visual: 'console',
    exampleCode: `name = "Nimal"\ncity = "Kochi"\nprint(name)\nprint(city)`,
    exampleCaption: 'Clear labels make a profile card easy to read.',
    predictPrompt: 'How many lines appear on screen for this card?',
    predictCode: `name = "Asha"\nroll = 104\nprint(name)\nprint(roll)`,
    predictOptions: ['2 lines: Asha and 104', '1 line: Asha 104', 'Nothing prints'],
    predictCorrectIndex: 0,
    predictExplanation: 'Each print() starts a crisp new output line.',
    predictWrongFeedback: {
      1: 'Two separate print() calls output two separate lines.',
      2: 'print(name) and print(roll) both write straight to screen.',
    },
    build: {
      kind: 'fill',
      prompt: 'Complete this 3-field profile badge',
      codeTemplate: `name = "Maya"\nsemester = ___\nprint(name)\nprint(___)`,
      tokenPool: ['1', '"1"', 'semester', '"semester"'],
      expectedTokens: ['1', 'semester'],
      explanation: 'semester is a bare number (1), and print(semester) reads that box.',
    },
    writePrompt: 'Build a profile card with name = "Nimal", hostel = "Cauvery", year = 1, printing name, hostel, and year on 3 lines.',
    syntaxReminder: 'name = "Nimal"\nhostel = "Cauvery"\nyear = 1\nprint(name)\nprint(hostel)\nprint(year)',
    starterCode: `name = "Nimal"\nhostel = "Cauvery"\n# Store year = 1, then print name, hostel, and year\n`,
    hint: 'Add year = 1, then write print(name), print(hostel), print(year).',
    referenceCode: `name = "Nimal"\nhostel = "Cauvery"\nyear = 1\nprint(name)\nprint(hostel)\nprint(year)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU1L6(unittest.TestCase):
    def test_profile_card(self):
        out, ns = run_script()
        self.assertEqual(ns.get("year"), 1)
        self.assertEqual(out.splitlines(), ["Nimal", "Cauvery", "1"])
`,
    successFeedback: 'Unit 1 Complete! Profile Card built cleanly — on to Numbers, Text & Input!',
  }),

  // =========================================================================
  // UNIT 2: NUMBERS, TEXT & INPUT (Maths, joining text, f-strings, input(), int(), Age Calculator)
  // =========================================================================
  tinyLesson({
    id: 'py-u2-1',
    unit: 2,
    lesson: 1,
    title: 'Python does maths',
    subtitle: 'Add canteen bills and subtract balances like a calculator',
    minutes: 3,
    conceptTag: 'add-subtract-mul-div',
    analogyHeadline: 'Python is a fast calculator that stores answers inside boxes',
    analogyBody:
      'Use + to add, - to subtract, * to multiply, and / to divide. Parentheses ( ) group steps first, just like school math.',
    visual: 'math',
    exampleCode: `dosa = 45\ntea = 15\nbill = dosa + tea\nprint(bill)`,
    exampleCaption: 'Python calculates 45 + 15 = 60 and stores it in bill.',
    predictPrompt: 'What prints when canteen math runs?',
    predictCode: `samosa = 20\nqty = 3\nprint(samosa * qty)`,
    predictOptions: ['60', '23', '203'],
    predictCorrectIndex: 0,
    predictExplanation: '* multiplies 20 by 3 to give 60.',
    predictWrongFeedback: {
      1: '* means multiply, not add (+).',
      2: '20 and 3 are numbers (no quotes), so Python multiplies them mathematically.',
    },
    build: {
      kind: 'fill',
      prompt: 'Find how much wallet money remains after buying a notebook',
      codeTemplate: `left = 100 ___ 35\nprint(left)`,
      tokenPool: ['-', '+', '*', '/'],
      expectedTokens: ['-'],
      explanation: '- subtracts 35 from 100.',
    },
    writePrompt: 'Set bus_fare = 25 and trips = 2, calculate cost = bus_fare * trips, and print(cost).',
    syntaxReminder: 'cost = bus_fare * trips\nprint(cost)',
    starterCode: `bus_fare = 25\ntrips = 2\n# Compute cost = bus_fare * trips and print(cost)\n`,
    hint: 'Write cost = bus_fare * trips then print(cost).',
    referenceCode: `bus_fare = 25\ntrips = 2\ncost = bus_fare * trips\nprint(cost)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L1(unittest.TestCase):
    def test_maths(self):
        out, ns = run_script()
        self.assertEqual(ns.get("cost"), 50)
        self.assertEqual(out, "50")
`,
    successFeedback: 'Simple maths works effortlessly inside Python!',
  }),

  tinyLesson({
    id: 'py-u2-2',
    unit: 2,
    lesson: 2,
    title: 'Whole division & leftovers',
    subtitle: 'Share bills fairly using // (whole part) and % (remainder)',
    minutes: 4,
    conceptTag: 'floor-mod',
    analogyHeadline: 'Splitting 14 samosas across 4 friends gives 3 each, 2 left over',
    analogyBody:
      '// calculates whole shares without decimals (14 // 4 = 3). % finds the leftover remainder (14 % 4 = 2).',
    visual: 'math',
    exampleCode: `each = 14 // 4\nleft = 14 % 4\nprint(each, left)`,
    exampleCaption: '3 each, 2 left on the plate.',
    predictPrompt: 'What is 10 % 4?',
    predictCode: `print(10 % 4)`,
    predictOptions: ['2', '2.5', '4'],
    predictCorrectIndex: 0,
    predictExplanation: '4 fits twice into 10 (8), leaving 2 over.',
    predictWrongFeedback: {
      1: '10 / 4 is 2.5, whereas % gives the leftover whole remainder (2).',
      2: '4 is the divisor; % asks for what remains after sharing evenly.',
    },
    build: {
      kind: 'fill',
      prompt: 'Split 17 candies evenly across 5 friends and find leftovers',
      codeTemplate: `share = 17 ___ 5\nextra = 17 ___ 5`,
      tokenPool: ['//', '%', '/', '-'],
      expectedTokens: ['//', '%'],
      explanation: '// gets whole candies (3) and % gets the leftover (2).',
    },
    writePrompt: 'Compute per_person = 200 // 3 and remainder = 200 % 3, then print(remainder).',
    syntaxReminder: 'per_person = 200 // 3\nremainder = 200 % 3\nprint(remainder)',
    starterCode: `# Split 200 fairly across 3 people using // and %, then print remainder\n`,
    hint: '200 // 3 is 66; 200 % 3 is 2.',
    referenceCode: `per_person = 200 // 3\nremainder = 200 % 3\nprint(remainder)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L2(unittest.TestCase):
    def test_split_fairly(self):
        out, ns = run_script()
        self.assertEqual(ns.get("per_person"), 66)
        self.assertEqual(ns.get("remainder"), 2)
        self.assertEqual(out, "2")
`,
    successFeedback: 'Clean sharing maths with // and %!',
  }),

  tinyLesson({
    id: 'py-u2-3',
    unit: 2,
    lesson: 3,
    title: 'Sentences with holes (f-strings)',
    subtitle: 'Join variables cleanly inside sentences with f"Hello {name}"',
    minutes: 4,
    conceptTag: 'f-strings',
    analogyHeadline: 'An f-string is a printed form with blank slots ready for your boxes',
    analogyBody:
      'Put f right before the quotes, then wrap any variable in {curly_braces}. Python fills in both words and numbers automatically!',
    visual: 'box',
    exampleCode: `name = "Nimal"\nbus = 24\nprint(f"{name} takes bus {bus}")`,
    exampleCaption: 'Notice f right before the quotes and {variables} inside.',
    predictPrompt: 'What prints here?',
    predictCode: `marks = 18\nprint(f"Quiz: {marks}")`,
    predictOptions: ['Quiz: 18', 'Quiz: {marks}', 'fQuiz: 18'],
    predictCorrectIndex: 0,
    predictExplanation: 'The leading f tells Python to swap {marks} with 18.',
    predictWrongFeedback: {
      1: 'Remember f before the quote makes {marks} look inside the box.',
      2: 'The f before quotes stays invisible in the output.',
    },
    build: {
      kind: 'fill',
      prompt: 'Fill in f so {hostel} gets substituted',
      codeTemplate: `hostel = "Ganga"\nprint(___"Hostel: {hostel}")`,
      tokenPool: ['f', 'p', '$', '"'],
      expectedTokens: ['f'],
      explanation: 'f directly before "Hostel: {hostel}" formats variables cleanly.',
    },
    writePrompt: 'Given name = "Asha" and score = 19, print: Asha scored 19',
    syntaxReminder: 'print(f"{name} scored {score}")',
    starterCode: `name = "Asha"\nscore = 19\n# Print "Asha scored 19" using an f-string\n`,
    hint: 'Write print(f"{name} scored {score}").',
    referenceCode: `name = "Asha"\nscore = 19\nprint(f"{name} scored {score}")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L3(unittest.TestCase):
    def test_fstring_sentence(self):
        out, _ = run_script()
        self.assertEqual(out, "Asha scored 19")
`,
    successFeedback: 'Form-letter f-strings let you write clean human sentences!',
    jargonIntroduced: ['f-string'],
  }),

  tinyLesson({
    id: 'py-u2-4',
    unit: 2,
    lesson: 4,
    title: 'Asking the user (input)',
    subtitle: 'Let your program ask a question and save the typed reply',
    minutes: 4,
    conceptTag: 'user-input',
    analogyHeadline: 'input() asks a question and hands Python whatever the user typed',
    analogyBody:
      'Write city = input("City: ") and Python pauses cleanly to read what the user enters, always returning it as text (quotes around it).',
    visual: 'console',
    exampleCode: `name = input("Your name: ")\nprint(f"Hi {name}!")`,
    exampleCaption: 'Whatever is typed gets stored inside name.',
    predictPrompt: 'When a user types 19 into input("Age: "), what does Python store first?',
    predictCode: `ans = input("Age: ")`,
    predictOptions: ['The text "19"', 'The number 19', 'Nothing'],
    predictCorrectIndex: 0,
    predictExplanation: 'input() always hands back text (a string) first so typing letters never breaks it.',
    predictWrongFeedback: {
      1: 'input() always gives back text quotes around whatever was typed — even digits.',
      2: 'Whatever you type is stored right inside ans.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Ask the user for canteen item and repeat it nicely',
      correctLines: ['item = input("Order: ")', 'print(f"Preparing {item}")'],
      explanation: 'Save input() inside a box first, then print it in line 2.',
    },
    writePrompt: 'Ask for stop = input() and print: Next stop: <stop>',
    syntaxReminder: 'stop = input()\nprint(f"Next stop: {stop}")',
    starterCode: `# Ask with input() into stop and print "Next stop: <stop>"\n`,
    hint: 'Write stop = input() then print(f"Next stop: {stop}").',
    referenceCode: `stop = input()\nprint(f"Next stop: {stop}")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L4(unittest.TestCase):
    def test_input_ask(self):
        out, _ = run_script(["Indiranagar"])
        self.assertEqual(out, "Next stop: Indiranagar")
`,
    successFeedback: 'Your code can now interact with real users!',
  }),

  tinyLesson({
    id: 'py-u2-5',
    unit: 2,
    lesson: 5,
    title: 'Answers that are numbers (int)',
    subtitle: 'Turn typed text like "19" into the real math number 19 using int()',
    minutes: 4,
    conceptTag: 'int-conversion',
    analogyHeadline: 'int("19") unwraps the text quotes off "19" so you can do math',
    analogyBody:
      'Since input() always gives text like "19", wrap it inside int(...) when you need a whole number for calculations.',
    visual: 'math',
    exampleCode: `raw = input("Marks: ")\nmarks = int(raw)\nprint(marks + 5)`,
    exampleCaption: 'int("15") becomes math number 15, so 15 + 5 prints 20.',
    predictPrompt: 'What prints when running "4" + "5" without int()?',
    predictCode: `print("4" + "5")`,
    predictOptions: ['45', '9', '5'],
    predictCorrectIndex: 0,
    predictExplanation: 'Text strings glue end-to-end ("45") unless converted via int().',
    predictWrongFeedback: {
      1: 'Remember quotes! Text glues ("45") instead of adding numerically like 4 + 5.',
      2: 'Both characters stay together when joining text with +.',
    },
    build: {
      kind: 'fill',
      prompt: 'Convert text age_str into a real number and add 1',
      codeTemplate: `age = ___(age_str)\nprint(age + 1)`,
      tokenPool: ['int', 'str', 'print', 'input'],
      expectedTokens: ['int'],
      explanation: 'int(...) converts numeric words into a real number.',
    },
    writePrompt: 'Read num = int(input()), double it into ans = num * 2, and print(ans).',
    syntaxReminder: 'num = int(input())\nans = num * 2\nprint(ans)',
    starterCode: `raw = input()\n# Convert raw with int(), multiply by 2 into ans, and print(ans)\n`,
    hint: 'Write num = int(raw), ans = num * 2, and print(ans).',
    referenceCode: `raw = input()\nnum = int(raw)\nans = num * 2\nprint(ans)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L5(unittest.TestCase):
    def test_int_convert(self):
        out, ns = run_script(["21"])
        self.assertEqual(ns.get("ans"), 42)
        self.assertEqual(out, "42")
`,
    successFeedback: 'int() bridges user input and real math safely!',
  }),

  tinyLesson({
    id: 'py-u2-6',
    unit: 2,
    lesson: 6,
    title: 'Project: Age calculator',
    subtitle: 'Mini-Project: combine Unit 2 — ask birth year and print age in 2026',
    minutes: 5,
    conceptTag: 'u2-age-calculator',
    analogyHeadline: 'Subtracting birth_year from 2026 turns any typed year into real age',
    analogyBody:
      'Combine input(), int(), subtraction, and an f-string in one clean mini-program!',
    visual: 'math',
    exampleCode: `year = int(input("Birth year: "))\nage = 2026 - year\nprint(f"Age: {age}")`,
    exampleCaption: 'Reads a typed birth year and prints your age cleanly.',
    predictPrompt: 'If the user enters 2006, what does 2026 - year give?',
    predictCode: `year = 2006\nage = 2026 - year`,
    predictOptions: ['20', '2006', '2027'],
    predictCorrectIndex: 0,
    predictExplanation: '2026 minus 2006 equals 20.',
    predictWrongFeedback: {
      1: 'year holds 2006; age stores the subtracted difference.',
      2: 'Subtraction gives the difference (20), not the calendar year.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Put the Age Calculator lines in order',
      correctLines: ['birth = int(input())', 'age = 2026 - birth', 'print(f"You turn {age + 1} next year")'],
      explanation: 'Read and convert birth first, subtract from 2026, then display age + 1.',
    },
    writePrompt: 'Read birth_year = int(input()), set age = 2026 - birth_year, and print: Age next year: <age + 1>',
    syntaxReminder: 'birth_year = int(input())\nage = 2026 - birth_year\nprint(f"Age next year: {age + 1}")',
    starterCode: `# Ask birth year with int(input()), calculate age in 2026, and print "Age next year: <age + 1>"\n`,
    hint: 'Write birth_year = int(input()), age = 2026 - birth_year, then print(f"Age next year: {age + 1}").',
    referenceCode: `birth_year = int(input())\nage = 2026 - birth_year\nprint(f"Age next year: {age + 1}")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU2L6(unittest.TestCase):
    def test_age_calc(self):
        out, _ = run_script(["2007"])
        self.assertEqual(out, "Age next year: 20")
`,
    successFeedback: 'Unit 2 Complete! You built a real interactive Age Calculator!',
  }),

  // =========================================================================
  // UNIT 3: DECISIONS (True/False, if, else, elif, and/or, Grade Checker)
  // =========================================================================
  tinyLesson({
    id: 'py-u3-1',
    unit: 3,
    lesson: 1,
    title: 'Yes or no & comparing',
    subtitle: 'Check values with True/False using >, <, >=, and ==',
    minutes: 3,
    conceptTag: 'booleans-compare',
    analogyHeadline: 'A light switch is either on (True) or off (False) — == asks, = stores',
    analogyBody:
      'Use == to ask "Are these equal?" and >, <, >= to compare numbers. Python always answers True or False.',
    visual: 'decision',
    exampleCode: `marks = 72\nprint(marks >= 40)\nprint(marks == 100)`,
    exampleCaption: 'Prints True first, then False.',
    predictPrompt: 'What prints for 15 > 20?',
    predictCode: `print(15 > 20)`,
    predictOptions: ['False', 'True', '20'],
    predictCorrectIndex: 0,
    predictExplanation: '15 is smaller than 20, so 15 > 20 is False.',
    predictWrongFeedback: {
      1: '15 is less than 20, so greater-than (>) returns False.',
      2: 'Comparisons evaluate to True or False, not one of the numbers.',
    },
    build: {
      kind: 'fill',
      prompt: 'Ask Python whether pin matches 1234',
      codeTemplate: `match = pin ___ 1234`,
      tokenPool: ['==', '=', '>', '!='],
      expectedTokens: ['=='],
      explanation: 'Double equals == checks equality; single = assigns.',
    },
    writePrompt: 'Given attendance = 82, save whether attendance >= 75 into eligible and print(eligible).',
    syntaxReminder: 'eligible = attendance >= 75\nprint(eligible)',
    starterCode: `attendance = 82\n# Store attendance >= 75 in eligible and print(eligible)\n`,
    hint: 'Write eligible = attendance >= 75 then print(eligible).',
    referenceCode: `attendance = 82\neligible = attendance >= 75\nprint(eligible)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L1(unittest.TestCase):
    def test_compare(self):
        out, ns = run_script()
        self.assertIs(ns.get("eligible"), True)
        self.assertEqual(out, "True")
`,
    successFeedback: 'True and False comparisons are called booleans!',
    jargonIntroduced: ['boolean'],
  }),

  tinyLesson({
    id: 'py-u3-2',
    unit: 3,
    lesson: 2,
    title: 'If this, then that',
    subtitle: 'Run indented lines only when an if rule is True',
    minutes: 4,
    conceptTag: 'if-branch',
    analogyHeadline: 'Umbrella rule: IF it is raining, carry one inside — otherwise walk right past',
    analogyBody:
      'End the if line with a colon : and indent the next line 4 spaces. Python runs indented lines only when the check is True.',
    visual: 'decision',
    exampleCode: `raining = True\nif raining:\n    print("Take umbrella")`,
    exampleCaption: 'Notice : after the condition and 4 spaces before print.',
    predictPrompt: 'What prints when fare = 12?',
    predictCode: `fare = 12\nif fare > 20:\n    print("Express")\nprint("Board bus")`,
    predictOptions: ['Only Board bus', 'Express then Board bus', 'Nothing prints'],
    predictCorrectIndex: 0,
    predictExplanation: '12 > 20 is False, so indented "Express" is skipped cleanly.',
    predictWrongFeedback: {
      1: '12 is not > 20, so Python skips the indented line.',
      2: 'print("Board bus") is NOT indented, so it always runs.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Order these lines so high scores print "Honors"',
      correctLines: ['marks = 92', 'if marks >= 90:', '    print("Honors")'],
      explanation: 'if line with : goes right above its 4-space indented body.',
    },
    writePrompt: 'Given balance = 250, print("Ticket booked") if balance >= 100.',
    syntaxReminder: 'if balance >= 100:\n    print("Ticket booked")',
    starterCode: `balance = 250\n# Print "Ticket booked" if balance >= 100\n`,
    hint: 'Write if balance >= 100: followed by 4 spaces and print("Ticket booked").',
    referenceCode: `balance = 250\nif balance >= 100:\n    print("Ticket booked")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L2(unittest.TestCase):
    def test_if_only(self):
        out, _ = run_script()
        self.assertEqual(out, "Ticket booked")
`,
    successFeedback: 'You can now write programs that think and choose!',
  }),

  tinyLesson({
    id: 'py-u3-3',
    unit: 3,
    lesson: 3,
    title: 'Otherwise... (else)',
    subtitle: 'Pick between two paths using if and else',
    minutes: 4,
    conceptTag: 'else-branch',
    analogyHeadline: 'Two doors side by side — Python always opens exactly one',
    analogyBody:
      'Add else: lined up cleanly under if: to tell Python what to run whenever the if condition is False.',
    visual: 'decision',
    exampleCode: `marks = 35\nif marks >= 40:\n    print("Pass")\nelse:\n    print("Retake")`,
    exampleCaption: 'Since 35 >= 40 is False, Python runs the else: path.',
    predictPrompt: 'What prints when seats = 0?',
    predictCode: `seats = 0\nif seats > 0:\n    print("Open")\nelse:\n    print("Full")`,
    predictOptions: ['Full', 'Open', 'Both'],
    predictCorrectIndex: 0,
    predictExplanation: '0 > 0 is False, so Python chooses else: and prints Full.',
    predictWrongFeedback: {
      1: '0 is not strictly greater than 0, so seats > 0 is False.',
      2: 'if/else never runs both branches on one pass.',
    },
    build: {
      kind: 'fill',
      prompt: 'Complete the fallback path for odd numbers',
      codeTemplate: `if n % 2 == 0:\n    print("Even")\n___\n    print("Odd")`,
      tokenPool: ['else:', 'elif:', 'if:', 'otherwise:'],
      expectedTokens: ['else:'],
      explanation: 'else: catches every False case.',
    },
    writePrompt: 'For canteen_open = False: if canteen_open print("Serve"), else print("Closed").',
    syntaxReminder: 'if canteen_open:\n    print("Serve")\nelse:\n    print("Closed")',
    starterCode: `canteen_open = False\n# Write if / else printing "Serve" or "Closed"\n`,
    hint: 'Line up else: cleanly under if canteen_open:.',
    referenceCode: `canteen_open = False\nif canteen_open:\n    print("Serve")\nelse:\n    print("Closed")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L3(unittest.TestCase):
    def test_if_else(self):
        out, _ = run_script()
        self.assertEqual(out, "Closed")
`,
    successFeedback: 'Both paths handled clearly!',
  }),

  tinyLesson({
    id: 'py-u3-4',
    unit: 3,
    lesson: 4,
    title: 'Many doors (elif)',
    subtitle: 'Check multiple bands from top to bottom cleanly',
    minutes: 4,
    conceptTag: 'elif-chain',
    analogyHeadline: 'Check highest grade bands first — Python stops at the first matching door',
    analogyBody:
      'Use elif ("else if") between if and else when there are 3 or more outcomes, putting the highest threshold (>= 90) at the top.',
    visual: 'decision',
    exampleCode: `m = 78\nif m >= 90:\n    print("A")\nelif m >= 75:\n    print("B")\nelse:\n    print("C")`,
    exampleCaption: '78 stops at elif m >= 75 and prints B.',
    predictPrompt: 'What prints when m = 95?',
    predictCode: `m = 95\nif m >= 90:\n    print("A")\nelif m >= 75:\n    print("B")`,
    predictOptions: ['Only A', 'A then B', 'Only B'],
    predictCorrectIndex: 0,
    predictExplanation: 'Python stops checking the chain as soon as one door opens.',
    predictWrongFeedback: {
      1: 'After printing A, Python skips every remaining elif in that chain.',
      2: 'm >= 90 comes first and is already True for 95.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Order the bus ticket ladder cleanly',
      correctLines: ['if age < 5:', '    fare = 0', 'elif age < 18:', '    fare = 10', 'else:', '    fare = 20'],
      explanation: 'Check smaller threshold age < 5 before age < 18, ending with else:.',
    },
    writePrompt: 'For temp = 28: if >= 35 print("Hot"), elif >= 20 print("Warm"), else print("Cool").',
    syntaxReminder: 'if temp >= 35: ...\nelif temp >= 20: ...\nelse: ...',
    starterCode: `temp = 28\n# Print Hot / Warm / Cool using if / elif / else\n`,
    hint: 'temp = 28 should match elif temp >= 20 and print "Warm".',
    referenceCode: `temp = 28\nif temp >= 35:\n    print("Hot")\nelif temp >= 20:\n    print("Warm")\nelse:\n    print("Cool")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L4(unittest.TestCase):
    def test_elif(self):
        out, _ = run_script()
        self.assertEqual(out, "Warm")
`,
    successFeedback: 'Multi-way elif chains work smoothly!',
  }),

  tinyLesson({
    id: 'py-u3-5',
    unit: 3,
    lesson: 5,
    title: 'Two conditions (and / or)',
    subtitle: 'Check two rules together like entry needs ticket AND student ID',
    minutes: 4,
    conceptTag: 'and-or',
    analogyHeadline: 'and demands both sides True; or only needs one side True',
    analogyBody:
      'Use and when two requirements must both hold at once, or when either rule is enough.',
    visual: 'decision',
    exampleCode: `has_ticket = True\nhas_id = True\nif has_ticket and has_id:\n    print("Welcome in")`,
    exampleCaption: 'Entry prints only when both are True.',
    predictPrompt: 'What prints when is_sunday = True and is_holiday = False?',
    predictCode: `if is_sunday or is_holiday:\n    print("No class")`,
    predictOptions: ['No class', 'Nothing prints', 'Error'],
    predictCorrectIndex: 0,
    predictExplanation: 'With or, one True condition is enough to open the block.',
    predictWrongFeedback: {
      1: 'Because is_sunday is True, or passes even when is_holiday is False.',
      2: 'Using or between two booleans is completely valid Python.',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap condition requiring BOTH marks >= 40 and attendance >= 75',
      tokenPool: ['if marks >= 40 ', 'and ', 'attendance >= 75:'],
      expectedTokens: ['if marks >= 40 ', 'and ', 'attendance >= 75:'],
      explanation: 'Write full comparisons on both sides of and.',
    },
    writePrompt: 'Given age = 20 and passed = True, print("Eligible") if age >= 18 and passed.',
    syntaxReminder: 'if age >= 18 and passed:\n    print("Eligible")',
    starterCode: `age = 20\npassed = True\n# Print "Eligible" if age >= 18 and passed\n`,
    hint: 'Write if age >= 18 and passed: then print("Eligible").',
    referenceCode: `age = 20\npassed = True\nif age >= 18 and passed:\n    print("Eligible")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L5(unittest.TestCase):
    def test_and_or(self):
        out, _ = run_script()
        self.assertEqual(out, "Eligible")
`,
    successFeedback: 'Combined conditions keep checks tidy!',
  }),

  tinyLesson({
    id: 'py-u3-6',
    unit: 3,
    lesson: 6,
    title: 'Project: Grade checker',
    subtitle: 'Mini-Project: combine Unit 3 — take marks input and print grade band & message',
    minutes: 5,
    conceptTag: 'u3-grade-checker',
    analogyHeadline: 'Turn any numeric mark into an instant report card letter & note',
    analogyBody:
      'Combine int(input()), if/elif/else bands, and print() cleanly.',
    visual: 'decision',
    exampleCode: `marks = int(input())\nif marks >= 80:\n    print("Distinction")`,
    exampleCaption: 'Handles typed marks cleanly from top to bottom.',
    predictPrompt: 'What prints for marks = 72 under >= 90 -> A, >= 70 -> B, else C?',
    predictCode: `marks = 72\nif marks >= 90:\n    print("A")\nelif marks >= 70:\n    print("B")\nelse:\n    print("C")`,
    predictOptions: ['B', 'A', 'C'],
    predictCorrectIndex: 0,
    predictExplanation: '72 misses >= 90, matches >= 70 cleanly, and prints B.',
    predictWrongFeedback: {
      1: '72 is below 90, so Python moves down to the elif check.',
      2: 'Since 72 >= 70 is True, else is skipped.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Put the Grade Checker flow in order',
      correctLines: ['marks = int(input())', 'if marks >= 50:', '    print("Pass")', 'else:', '    print("Retry")'],
      explanation: 'Convert input to int first, then check marks.',
    },
    writePrompt: 'Read marks = int(input()): print "A" if >= 90, "B" if >= 75, "Pass" if >= 40, else "Fail".',
    syntaxReminder: 'marks = int(input())\nif marks >= 90: print("A")...',
    starterCode: `marks = int(input())\n# Print "A" (>=90), "B" (>=75), "Pass" (>=40), else "Fail"\n`,
    hint: 'Use if marks >= 90:, elif marks >= 75:, elif marks >= 40:, else:.',
    referenceCode: `marks = int(input())\nif marks >= 90:\n    print("A")\nelif marks >= 75:\n    print("B")\nelif marks >= 40:\n    print("Pass")\nelse:\n    print("Fail")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU3L6(unittest.TestCase):
    def test_grade_checker(self):
        out, _ = run_script(["82"])
        self.assertEqual(out, "B")
        out2, _ = run_script(["35"])
        self.assertEqual(out2, "Fail")
`,
    successFeedback: 'Unit 3 Complete! Grade Checker passes every boundary.',
  }),

  // =========================================================================
  // UNIT 4: LISTS (exact PDF Page 6 mapping!)
  // =========================================================================
  tinyLesson({
    id: 'py-u4-1',
    unit: 4,
    lesson: 1,
    title: 'A shopping list',
    subtitle: 'Keep many items together in order inside square brackets [ ]',
    minutes: 3,
    conceptTag: 'list-create',
    analogyHeadline: 'One list variable replaces five separate variables',
    analogyBody:
      'Put items inside square brackets [ ] separated by commas: bag = ["pen", "notebook", "water"].',
    visual: 'list',
    exampleCode: `items = ["milk", "bread", "eggs"]\nprint(items)`,
    exampleCaption: 'Keeps all three items in exact shopping order.',
    predictPrompt: 'Which symbol wraps a list in Python?',
    predictCode: `marks = [80, 90, 95]`,
    predictOptions: ['Square brackets [ ]', 'Parentheses ( )', 'Quotes " "'],
    predictCorrectIndex: 0,
    predictExplanation: 'Square brackets [ ] always create a list.',
    predictWrongFeedback: {
      1: 'Parentheses are for calls like print(...); lists use [ ].',
      2: 'Quotes hold one piece of text; [ ] holds multiple items.',
    },
    build: {
      kind: 'fill',
      prompt: 'Create a list holding "chai" and "bun"',
      codeTemplate: `order = ___"chai", "bun"___`,
      tokenPool: ['[', ']', '(', '"'],
      expectedTokens: ['[', ']'],
      explanation: 'Wrap list items in square brackets [ and ].',
    },
    writePrompt: 'Make a list snacks = ["poha", "tea"] and print(snacks).',
    syntaxReminder: 'snacks = ["poha", "tea"]\nprint(snacks)',
    starterCode: `# Create snacks list holding "poha" and "tea", then print it\n`,
    hint: 'Write snacks = ["poha", "tea"] then print(snacks).',
    referenceCode: `snacks = ["poha", "tea"]\nprint(snacks)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L1(unittest.TestCase):
    def test_shopping_list(self):
        out, ns = run_script()
        self.assertEqual(ns.get("snacks"), ["poha", "tea"])
        self.assertEqual(out, "['poha', 'tea']")
`,
    successFeedback: 'Your first Python list is packed!',
    jargonIntroduced: ['list'],
  }),

  tinyLesson({
    id: 'py-u4-2',
    unit: 4,
    lesson: 2,
    title: 'Counting from zero',
    subtitle: 'Pick out a single item from a list using list[0]',
    minutes: 4,
    conceptTag: 'list-indexing',
    analogyHeadline: 'The very first seat on the bus is seat number 0 — computers count oddly',
    analogyBody:
      'Think of list[index] as how many steps from the start: items[0] is first, items[1] is second, and items[-1] grabs from the end.',
    visual: 'list',
    exampleCode: `stops = ["Campus", "Market", "Station"]\nprint(stops[0])\nprint(stops[-1])`,
    exampleCaption: 'stops[0] is "Campus"; stops[-1] is "Station".',
    predictPrompt: 'What prints for menu[1]?',
    predictCode: `menu = ["dosa", "idli", "vada"]\nprint(menu[1])`,
    predictOptions: ['idli', 'dosa', 'vada'],
    predictCorrectIndex: 0,
    predictExplanation: 'Seat 0 is "dosa", so seat 1 is "idli".',
    predictWrongFeedback: {
      1: '"dosa" is at index 0, not index 1.',
      2: '"vada" is at index 2 (third slot).',
    },
    build: {
      kind: 'tap',
      prompt: 'Tap tokens to print the FIRST item in names',
      tokenPool: ['print(', 'names[0]', ')', 'names[1]'],
      expectedTokens: ['print(', 'names[0]', ')'],
      explanation: 'The first slot is always [0].',
    },
    writePrompt: 'Save the first stop of route = ["Hostel", "Gate", "Lab"] in start and print(start).',
    syntaxReminder: 'start = route[0]\nprint(start)',
    starterCode: `route = ["Hostel", "Gate", "Lab"]\n# Save first item in start and print(start)\n`,
    hint: 'Write start = route[0] and print(start).',
    referenceCode: `route = ["Hostel", "Gate", "Lab"]\nstart = route[0]\nprint(start)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L2(unittest.TestCase):
    def test_zero_index(self):
        out, ns = run_script()
        self.assertEqual(ns.get("start"), "Hostel")
        self.assertEqual(out, "Hostel")
`,
    successFeedback: 'Counting from 0 is second nature now!',
    jargonIntroduced: ['index'],
  }),

  tinyLesson({
    id: 'py-u4-3',
    unit: 4,
    lesson: 3,
    title: 'Adding to the list',
    subtitle: 'Clip a new item onto the end of a list using .append()',
    minutes: 4,
    conceptTag: 'list-append',
    analogyHeadline: '.append() writes one more task onto the bottom of your to-do pad',
    analogyBody:
      'Call tasks.append("study") to tack an item right onto the end of an existing list.',
    visual: 'list',
    exampleCode: `tasks = ["notes"]\ntasks.append("lab")\nprint(tasks)`,
    exampleCaption: 'tasks grows cleanly to ["notes", "lab"].',
    predictPrompt: 'What is in cart after .append("pen")?',
    predictCode: `cart = ["book"]\ncart.append("pen")\nprint(cart)`,
    predictOptions: ['["book", "pen"]', '["pen", "book"]', '["pen"]'],
    predictCorrectIndex: 0,
    predictExplanation: '.append() always places the new item at the end.',
    predictWrongFeedback: {
      1: '.append() puts items at the end, never the front.',
      2: '"book" stays in the list while "pen" is added after it.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Add "water" to bag and display it',
      correctLines: ['bag = ["keys"]', 'bag.append("water")', 'print(bag)'],
      explanation: 'Build bag first, append "water", then print.',
    },
    writePrompt: 'Append "Math" to subjects and print(subjects).',
    syntaxReminder: 'subjects.append("Math")\nprint(subjects)',
    starterCode: `subjects = ["CS", "English"]\n# Append "Math" and print(subjects)\n`,
    hint: 'Write subjects.append("Math") then print(subjects).',
    referenceCode: `subjects = ["CS", "English"]\nsubjects.append("Math")\nprint(subjects)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L3(unittest.TestCase):
    def test_append_item(self):
        out, ns = run_script()
        self.assertEqual(ns.get("subjects"), ["CS", "English", "Math"])
        self.assertEqual(out, "['CS', 'English', 'Math']")
`,
    successFeedback: 'Lists grow smoothly as your program collects more items!',
  }),

  tinyLesson({
    id: 'py-u4-4',
    unit: 4,
    lesson: 4,
    title: 'Changing and removing',
    subtitle: 'Replace an item with [i] = new_val and remove one with .remove()',
    minutes: 4,
    conceptTag: 'list-replace-remove',
    analogyHeadline: 'Cross out one entry on your list and swap in a fresh one',
    analogyBody:
      'Write items[0] = "milk" to replace slot 0, or items.remove("bread") to cross out an exact item by name.',
    visual: 'list',
    exampleCode: `todo = ["wash", "read"]\ntodo[0] = "sweep"\ntodo.remove("read")\nprint(todo)`,
    exampleCaption: 'Replaces "wash" with "sweep" and crosses out "read".',
    predictPrompt: 'What stays inside colors after both changes?',
    predictCode: `colors = ["red", "blue", "green"]\ncolors.remove("blue")\nprint(colors)`,
    predictOptions: ['["red", "green"]', '["red", "blue"]', '["blue"]'],
    predictCorrectIndex: 0,
    predictExplanation: '.remove("blue") deletes "blue", leaving "red" and "green".',
    predictWrongFeedback: {
      1: '.remove("blue") removes "blue", not "green".',
      2: '.remove() deletes the matching value, keeping the rest.',
    },
    build: {
      kind: 'fill',
      prompt: 'Cross out "tea" from orders using .remove()',
      codeTemplate: `orders = ["tea", "coffee"]\norders.___("tea")`,
      tokenPool: ['remove', 'append', 'pop', 'del'],
      expectedTokens: ['remove'],
      explanation: '.remove("tea") deletes an item by value cleanly.',
    },
    writePrompt: 'Change nums[1] from 5 to 20, then remove 1 using nums.remove(1), and print(nums).',
    syntaxReminder: 'nums[1] = 20\nnums.remove(1)',
    starterCode: `nums = [1, 5, 9]\n# Change index 1 to 20, remove 1, then print(nums)\n`,
    hint: 'Write nums[1] = 20, nums.remove(1), and print(nums).',
    referenceCode: `nums = [1, 5, 9]\nnums[1] = 20\nnums.remove(1)\nprint(nums)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L4(unittest.TestCase):
    def test_replace_remove(self):
        out, ns = run_script()
        self.assertEqual(ns.get("nums"), [20, 9])
        self.assertEqual(out, "[20, 9]")
`,
    successFeedback: 'Editing lists in place is clean and readable!',
  }),

  tinyLesson({
    id: 'py-u4-5',
    unit: 4,
    lesson: 5,
    title: 'How many? Is it there?',
    subtitle: 'Count items with len() and check membership with in',
    minutes: 3,
    conceptTag: 'list-len-in',
    analogyHeadline: 'Count your bags before leaving the hostel, and check if your ID is inside',
    analogyBody:
      'len(items) tells you how many items sit in the list. "ID" in bag gives True if present or False if missing.',
    visual: 'list',
    exampleCode: `bag = ["laptop", "charger"]\nprint(len(bag))\nprint("keys" in bag)`,
    exampleCaption: 'len(bag) is 2; "keys" in bag is False.',
    predictPrompt: 'What does print(len(["A", "B", "C"])) show?',
    predictCode: `print(len(["A", "B", "C"]))`,
    predictOptions: ['3', '2', 'A'],
    predictCorrectIndex: 0,
    predictExplanation: 'len() counts all 3 items inside the list.',
    predictWrongFeedback: {
      1: 'Indexes stop at 2, but there are 3 total items inside the list!',
      2: 'len() always returns a count number, not text.',
    },
    build: {
      kind: 'fill',
      prompt: 'Check how many tasks remain in todo',
      codeTemplate: `left = ___(todo)\nprint("exam" ___ todo)`,
      tokenPool: ['len', 'in', 'count', 'has'],
      expectedTokens: ['len', 'in'],
      explanation: 'len() measures size; in checks membership.',
    },
    writePrompt: 'Save count = len(roster) and has_maya = "Maya" in roster, then print(has_maya).',
    syntaxReminder: 'count = len(roster)\nhas_maya = "Maya" in roster',
    starterCode: `roster = ["Nimal", "Maya", "Zoe"]\n# Save count and has_maya, then print(has_maya)\n`,
    hint: 'Write count = len(roster) and has_maya = "Maya" in roster.',
    referenceCode: `roster = ["Nimal", "Maya", "Zoe"]\ncount = len(roster)\nhas_maya = "Maya" in roster\nprint(has_maya)\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L5(unittest.TestCase):
    def test_len_in(self):
        out, ns = run_script()
        self.assertEqual(ns.get("count"), 3)
        self.assertIs(ns.get("has_maya"), True)
        self.assertEqual(out, "True")
`,
    successFeedback: 'Checking list size and presence prevents surprises!',
  }),

  tinyLesson({
    id: 'py-u4-6',
    unit: 4,
    lesson: 6,
    title: 'Project: To-do list',
    subtitle: 'Mini-Project: combine Unit 4 — add a task, cross one off, and print count left',
    minutes: 5,
    conceptTag: 'u4-todo-list',
    analogyHeadline: 'A working daily checklist adds tasks, crosses finished ones out, and counts what stays',
    analogyBody:
      'Put append(), remove(), and len() together to manage a real college to-do list!',
    visual: 'list',
    exampleCode: `todo = ["read"]\ntodo.append("code")\ntodo.remove("read")\nprint(len(todo))`,
    exampleCaption: 'Only "code" stays -> len is 1.',
    predictPrompt: 'How many tasks stay at the end?',
    predictCode: `tasks = ["a", "b"]\ntasks.append("c")\ntasks.remove("a")\nprint(len(tasks))`,
    predictOptions: ['2', '3', '1'],
    predictCorrectIndex: 0,
    predictExplanation: 'Started with 2, added 1 (3), removed 1 -> 2 remain.',
    predictWrongFeedback: {
      1: '"a" was removed after appending "c", dropping count back to 2.',
      2: 'Both "b" and "c" stayed inside the list.',
    },
    build: {
      kind: 'reorder',
      prompt: 'Add "laundry", remove "nap", and show tasks remaining',
      correctLines: ['todo = ["nap", "study"]', 'todo.append("laundry")', 'todo.remove("nap")', 'print(len(todo))'],
      explanation: 'Manage tasks first, then check len(todo).',
    },
    writePrompt: 'Starting from todo = ["lunch", "hw"], append "quiz", remove "lunch", and print(f"{len(todo)} left").',
    syntaxReminder: 'todo.append("quiz")\ntodo.remove("lunch")\nprint(f"{len(todo)} left")',
    starterCode: `todo = ["lunch", "hw"]\n# Append "quiz", remove "lunch", and print "<N> left"\n`,
    hint: 'After append and remove, len(todo) is 2 so print "2 left".',
    referenceCode: `todo = ["lunch", "hw"]\ntodo.append("quiz")\ntodo.remove("lunch")\nprint(f"{len(todo)} left")\n`,
    visibleTests: `${SCRIPT_TEST_HELPER}
class TestU4L6(unittest.TestCase):
    def test_todo_project(self):
        out, ns = run_script()
        self.assertEqual(ns.get("todo"), ["hw", "quiz"])
        self.assertEqual(out, "2 left")
`,
    successFeedback: 'Unit 4 Complete! Your To-Do List tracks tasks smoothly!',
  }),
];
