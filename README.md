# Tritillion

**Krillion, but for UC San Diego.**

You get 7 prompts and 25 seconds for each. The less obvious your answer, the more points you earn.

🎮  **[Play Tritillion](https://zasuncion.github.io/tritillion/)**

---

## Prompts

1. Name a class at UCSD
2. Name a food or drink spot on campus
3. Name a public art piece on campus
4. Name a UCSD student org
5. Name an undergraduate major
6. Name a Sun God Festival performer
7. Name a lecture hall

## Scoring Tiers

| Tier | Points |
|:---|---:|
| ☀️ Sun God | 100 |
| 👑 King Triton | 85 |
| ⭐ Fallen Star | 60 |
| 📚 Geisel | 30 |
| 🦝 Raccoon | 10 |

## Features

- **Smart answer matching:** Forgives small typos and asks before correcting them.
- **Light and Dark Mode:** Switch between themes.
- **Customizable settings:** Configure answer corrections and clear refused entries.
- **Detailed end screen:** See every answer organized by tier, alongside a score curve (simulated, not real player data).
- **Responsive design:** Play on phones and laptops.

> Sound and the leaderboard are not implemented yet.

## How It Works

Tritillion is a static web application hosted on GitHub Pages. There is no backend server; answers are checked directly in your browser.

### Project Structure

| File | Description |
|:---|:---|
| `template.html` | Page layout, styles, and game logic |
| `match.js` | Answer matching and typo handling |
| `questions.json` | Prompts, answers, and point values |
| `fonts.css` | Embedded pixel fonts |
| `build.py` | Converts the answer spreadsheet into `questions.json` |
| `bundle.py` | Combines everything into `index.html` |

**Note:** `index.html` is generated automatically and should not be edited by hand.

## Running Locally

Simply open `index.html` in your browser. No server or additional setup required.

### After Changing the Design or Matching Logic

Run:

```bash
python bundle.py
```

### After Changing Answers

First, download the answer spreadsheet as an `.xlsx` file. Then run:

```bash
pip install openpyxl
python build.py "answers.xlsx"
python bundle.py
```

## Missing an Answer?

Found an answer that should be accepted but isn't?

[Open an issue](https://github.com/zasuncion/tritillion/issues) with the prompt and exactly what you typed.

## Credits

- **[Zed](https://www.linkedin.com/in/zinadine-asuncion/):** Concept, answer lists, tiers, and design
- **[Chris](https://www.linkedin.com/in/christopher-zhen-78617530a/):** Sound design
- **Claude:** Development assistance
- **Inspired by:** Krillion
- **Fonts:** VT323 and Press Start 2P, licensed under the SIL Open Font License (see `FONT-LICENSE.txt`)

---

*Tritillion is a student project and is not affiliated with or endorsed by UC San Diego.*
