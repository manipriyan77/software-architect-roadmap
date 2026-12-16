"""Run from the project root with python3 courses/build.py.

Each curriculum file defines tracks (#), mastery projects (!), references (@),
and chapters (##). Lesson lines use ' | ' to separate their fields. A '+'
line attaches a reference to the preceding lesson. Within a lesson, ' > '
separates diagram steps and a literal backslash-n represents a line break.
"""
from html import escape
from itertools import groupby
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "courses"
manifest_text = (ROOT / "assets/manifest.js").read_text(encoding="utf-8")
manifest = json.loads(manifest_text.strip().removeprefix("window.MANIFEST=").rstrip(";"))
topics = [(area, topic) for area in manifest["areas"] for topic in area["topics"]]


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def load_curriculum():
    curriculum = {}
    for area in manifest["areas"]:
        path = SOURCE / (area["id"] + ".txt")
        for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
            if not line.strip():
                continue
            if line.startswith("# "):
                key = line[2:]
                if key in curriculum:
                    raise ValueError(f"Duplicate track {key}")
                track = curriculum[key] = {"refs": [], "chapters": []}
            elif line.startswith("! "):
                task, evidence = line[2:].split(" | ")
                if "mastery" in track:
                    raise ValueError(f"Duplicate mastery exercise in {key}")
                track["mastery"] = (task, evidence)
            elif line.startswith("@ "):
                label, url = line[2:].split(" | ")
                if not url.startswith("https://"):
                    raise ValueError(f"Invalid reference at {path}:{number}")
                track["refs"].append((label, url))
            elif line.startswith("+ "):
                label, url = line[2:].split(" | ")
                if not url.startswith("https://"):
                    raise ValueError(f"Invalid lesson reference at {path}:{number}")
                chapter[1][-1]["refs"].append((label, url))
            elif line.startswith("## "):
                chapter = (line[3:], [])
                track["chapters"].append(chapter)
            else:
                fields = line.split(" | ")
                if len(fields) not in (5, 6, 7) or not all(fields):
                    raise ValueError(f"Invalid lesson fields at {path}:{number}")
                title, explanation, flow, exercise, solution = fields[:5]
                steps = flow.split(" > ")
                if len(steps) < 2:
                    raise ValueError(f"Expected at least two visual steps at {path}:{number}")
                code = fields[5].replace(r"\n", "\n") if len(fields) > 5 and fields[5] != "-" else ""
                example = fields[6].split(r"\n") if len(fields) > 6 else []
                chapter[1].append(dict(title=title, id=slug(title), explanation=explanation,
                                       steps=steps, exercise=exercise, solution=solution,
                                       code=code, example=example, refs=[]))
    if set(curriculum) != {topic["slug"] for _, topic in topics}:
        raise ValueError("Curriculum and roadmap topics differ")
    for key, track in curriculum.items():
        lessons = [lesson for _, chapter in track["chapters"] for lesson in chapter]
        if not track["refs"] or "mastery" not in track or not lessons or len({lesson["id"] for lesson in lessons}) != len(lessons):
            raise ValueError(f"Missing content or duplicate lesson ID in {key}")
        if any(not lessons for _, lessons in track["chapters"]):
            raise ValueError(f"Empty chapter in {key}")
    return curriculum


def link(url, label):
    return f'<a href="{escape(url)}">{escape(label)}</a>'


def page(path, title, content, area="", topic=""):
    prefix = "../" * (len(path.parts) - 1)
    output = ROOT / path
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(f"""<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{escape(title)} · Architect Roadmaps</title>
<script>try{{document.documentElement.dataset.theme=localStorage.getItem('rm4:theme')||'light'}}catch(e){{}}</script>
<link rel="stylesheet" href="{prefix}assets/style.css">
<link rel="stylesheet" href="{prefix}assets/courses.css">
</head>
<body data-root="{prefix}" data-area="{area}" data-slug="{topic}" data-course="1">
<main id="main"><div class="wrap course">{content}</div></main>
<script src="{prefix}assets/manifest.js"></script>
<script src="{prefix}assets/course-index.js"></script>
<script src="{prefix}assets/app.js"></script>
</body>
</html>
""", encoding="utf-8")


def related_reading(references):
    return '<ul class="course-references">' + "".join(
        f"<li>{link(url, label)}</li>" for label, url in references
    ) + "</ul>"


def concept_reading(catalog):
    """Attach reviewed course explanations to matching existing concept headings."""
    matches = {}
    for line in (SOURCE / "concept_matches.txt").read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        topic, lesson, pattern = line.split(" | ", 2)
        re.compile(pattern, re.IGNORECASE)
        entry = catalog[topic, lesson]
        matches.setdefault(topic, []).append({"pattern": pattern, **entry})
    (ROOT / "assets/concept-reading.js").write_text(
        "window.CONCEPT_READING = " + json.dumps(matches, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )


def build():
    curriculum = load_curriculum()
    catalog_parts = ['<h1>Architect courses</h1><p class="course-intro">Study concepts in chapter order, then test your understanding with worked exercises. Use the roadmap checklist to track the foundations and the applied lessons to practise design and diagnosis.</p>']
    search_index = []
    reading_catalog = {}
    for area in manifest["areas"]:
        catalog_parts.append(f'<h2>{escape(area["name"])}</h2><ul class="course-catalog">')
        for index, (topic_area, topic) in enumerate(topics):
            if topic_area != area:
                continue
            key = topic["slug"]
            track = curriculum[key]
            course_path = Path(area["id"]) / "courses" / key
            roadmap = f"../../{key}.html"
            title = topic["title"]
            catalog_parts.append(f'<li>{link("../" + str(course_path / "index.html"), title)}</li>')
            contents = [
                f'<nav aria-label="Breadcrumb">{link("../../../courses/index.html", "Courses")} / {escape(area["name"])}</nav>',
                f"<h1>{escape(title)}</h1>",
                f'<p class="course-intro">{escape(topic["tag"])}</p>',
                f'<div class="course-jump">{link("#reading-path", "Foundations to principal")} {link("#chapters", "Applied chapters")} '
                f'{link("#mastery", "Mastery project")} {link(roadmap, "Roadmap checklist")}</div>',
                '<h2 id="reading-path">Foundations to principal</h2><p>Open each lesson in order within a group. Use the roadmap progress controls to mark what you can explain and apply.</p>',
            ]
            rows = [row for row in manifest["idx"] if row[0] == index]
            for level, items in groupby(rows, key=lambda row: row[4]):
                groups = []
                for group, readings in groupby(items, key=lambda row: row[3]):
                    entries = []
                    for _, n, text, _, _ in readings:
                        reading = f"../../learn/{key}/{n}.html"
                        if not (ROOT / area["id"] / "learn" / key / f"{n}.html").is_file():
                            raise ValueError(f"Missing roadmap reading for {key}[{n}]")
                        entries.append(f'<li>{link(reading, text)}</li>')
                    groups.append(f'<h3>{escape(group)}</h3><ul>{"".join(entries)}</ul>')
                contents.append(f'<details class="course-level"><summary>{escape(level)}</summary>{"".join(groups)}</details>')
            contents.append('<h2 id="chapters">Applied chapters</h2>')
            flattened = [(chapter, lesson) for chapter, lessons in track["chapters"] for lesson in lessons]
            for chapter, lessons in track["chapters"]:
                entries = "".join(f'<li>{link(lesson["id"] + ".html", lesson["title"])}</li>' for lesson in lessons)
                contents.append(f'<section class="course-chapter"><h3>{escape(chapter)}</h3><ol>{entries}</ol></section>')
            task, evidence = track["mastery"]
            contents.append(f'<section class="course-exercise"><h2 id="mastery">Mastery project</h2><p>{escape(task)}</p>'
                            f'<h3>Evidence of mastery</h3><p>{escape(evidence)}</p></section>')
            contents.append('<h2>Further reading</h2>' + related_reading(track["refs"]))
            page(course_path / "index.html", title, "\n".join(contents), area["id"], key)
            for i, (chapter, lesson) in enumerate(flattened):
                filename = lesson["id"] + ".html"
                search_index.append([str(course_path / filename), lesson["title"], title])
                reading_catalog[key, lesson["id"]] = {
                    "href": str(course_path / filename),
                    "title": lesson["title"],
                    "explanation": [lesson["explanation"], *lesson["example"]],
                }
                steps = "".join(f"<li>{escape(step)}</li>" for step in lesson["steps"])
                code = f'<pre><code>{escape(lesson["code"])}</code></pre>' if lesson["code"] else ""
                example = "".join(f"<p>{escape(paragraph)}</p>" for paragraph in lesson["example"])
                if example or code:
                    example = '<section><h2>Worked example</h2>' + example + code + '</section>'
                prev_entry = flattened[i-1][1] if i else None
                next_entry = flattened[i+1][1] if i+1 < len(flattened) else None
                previous = link(prev_entry["id"] + ".html", "← " + prev_entry["title"]) if prev_entry else link("index.html", "← Course contents")
                following = link(next_entry["id"] + ".html", next_entry["title"] + " →") if next_entry else link(roadmap, "Roadmap checklist →")
                body = f'''<nav aria-label="Breadcrumb">{link("../../../courses/index.html", "Courses")} / {link("index.html", title)}</nav>
<p class="course-eyebrow">{escape(chapter)}</p><h1>{escape(lesson["title"])}</h1>
<p class="course-intro">{escape(lesson["explanation"])}</p>
<figure class="course-model"><figcaption>How it works</figcaption><ol>{steps}</ol></figure>
{example}
<section class="course-exercise"><h2>Try it</h2><p>{escape(lesson["exercise"])}</p>
<details><summary>Show worked solution</summary><p>{escape(lesson["solution"])}</p></details></section>
<h2>Further reading</h2>{related_reading(lesson["refs"] or track["refs"])}
<nav class="course-jump" aria-label="Lesson navigation">{previous} {following}</nav>'''
                page(course_path / filename, lesson["title"], body, area["id"], key)
        catalog_parts.append("</ul>")
    page(Path("courses/index.html"), "Architect courses", "\n".join(catalog_parts))
    (ROOT / "assets/course-index.js").write_text(
        "window.COURSE_INDEX = " + json.dumps(search_index, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8"
    )
    concept_reading(reading_catalog)
    print(f"{len(topics)} course syllabuses, {len(manifest['idx'])} existing readings, {len(search_index)} new applied lessons")


if __name__ == "__main__":
    build()
