data = open("questions.json").read().replace("</", "<\\/")
page = open("template.html").read()
page = page.replace("__MATCH__", open("match.js").read()).replace("__DATA__", data)
open("index.html", "w").write(page)
