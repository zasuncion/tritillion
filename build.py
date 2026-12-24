import openpyxl, json, re, sys

PROMPTS = {  # tab name (without the checkmark) -> question, in game order
    "Classes": "Name a class at UCSD (for example: MATH 10A)",
    "Food & Drink": "Name a food or drink spot on campus",
    "Public Art": "Name a public art piece on campus",
    "Student Orgs": "Name a UCSD student org",
    "Majors": "Name an undergraduate major",
    "Sun God": "Name a Sun God Festival performer",
    "Lecture Halls": "Name a lecture hall",
}
JUNK = {"the", "inc"}  # leftovers from splitting names like "Trebles, The"

def normalize(text):
    return re.sub(r"[^a-z0-9]", "", str(text).lower())

wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
tabs = {ws.title.replace("✅", "").strip(): ws for ws in wb}
game = []
for tab, question in PROMPTS.items():
    answers, lookup, aliases = [], {}, {}
    for name, also, _tier, points, *_ in tabs[tab].iter_rows(min_row=2, values_only=True):
        if not name:
            continue
        key = normalize(name)
        if key in lookup:  # duplicate row: keep the lower score
            old = answers[lookup[key]]
            old[1] = min(old[1], int(points))
            print(f"duplicate in {tab}: {name}")
            continue
        lookup[key] = len(answers)
        answers.append([str(name), int(points)])
        for alias in re.split(r"[,;|]", str(also or "")):
            a = normalize(alias)
            if a and a not in JUNK:
                aliases.setdefault(a, set()).add(lookup[key])
    for a, ids in aliases.items():
        if a not in lookup and len(ids) == 1:  # skip ambiguous aliases
            lookup[a] = ids.pop()
    game.append({"prompt": question, "answers": answers, "lookup": lookup})
    print(f"{tab}: {len(answers)} answers, {len(lookup)} accepted spellings")

json.dump(game, open("questions.json", "w"), separators=(",", ":"))
