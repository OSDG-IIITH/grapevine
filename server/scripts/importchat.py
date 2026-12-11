"""print sql that imports parsed chat items (questions, answers, external reviews)

usage: python3 importchat.py items.json external <admin cas_id> | psql ...
items are keyed by course code and faculty slug; rerunning skips what is already imported
"""
import json, sys

items, source, by = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
seasons = {"monsoon": "M", "spring": "S"}


def lit(s):
    return "NULL" if s is None else "'" + s.replace("'", "''") + "'"


def course(code):
    return f"(SELECT id FROM courses WHERE code = {lit(code)})" if code else "NULL"


def faculty(slug):
    return f"(SELECT id FROM faculty WHERE slug = {lit(slug)})" if slug else "NULL"


def offering(code, sem):
    if not code or not sem or " " not in sem:
        return "NULL"
    season, year = sem.split(" ", 1)
    if season not in seasons or not year.isdigit():
        return "NULL"
    return (f"(SELECT o.id FROM offerings o JOIN courses c ON c.id = o.course_id "
            f"WHERE c.code = {lit(code)} AND o.season = '{seasons[season]}' AND o.year = {int(year) % 100} AND o.deleted_at IS NULL)")


def keys(it, kind):
    return [a["key"] for a in it["about"] if a["type"] == kind and a.get("key")]


print("BEGIN;")
for it in items:
    code, slug = (keys(it, "course") or [None])[0], (keys(it, "faculty") or [None])[0]
    if not code and not slug:
        continue
    ref = "chat:" + it["src"][0]
    if it["kind"] == "qa":
        target = f"{course(code)}, NULL" if code else f"NULL, {faculty(slug)}"
        print(f"INSERT INTO questions (id, course_id, faculty_id, anonymous, body, source, source_ref) "
              f"VALUES (gen_random_uuid()::text, {target}, true, {lit(it['question'])}, {lit(source)}, {lit(ref)}) "
              f"ON CONFLICT (source_ref) DO NOTHING;")
        for i, body in enumerate(it["answers"]):
            print(f"INSERT INTO answers (id, question_id, offering_id, anonymous, body, source, source_ref) "
                  f"SELECT gen_random_uuid()::text, id, {offering(code, it.get('semester'))}, true, {lit(body)}, {lit(source)}, {lit(f'{ref}:{i}')} "
                  f"FROM questions WHERE source_ref = {lit(ref)} ON CONFLICT (source_ref) DO NOTHING;")
    elif code:
        print(f"INSERT INTO external_course_reviews (course_id, offering_id, body, source_note, added_by) "
              f"SELECT {course(code)}, {offering(code, it.get('semester'))}, {lit(it['review'])}, {lit(source)}, u.id FROM users u "
              f"WHERE u.cas_id = {lit(by)} AND NOT EXISTS (SELECT 1 FROM external_course_reviews WHERE body = {lit(it['review'])});")
    else:
        print(f"INSERT INTO external_advisor_reviews (faculty_id, body, source_note, added_by) "
              f"SELECT {faculty(slug)}, {lit(it['review'])}, {lit(source)}, u.id FROM users u "
              f"WHERE u.cas_id = {lit(by)} AND NOT EXISTS (SELECT 1 FROM external_advisor_reviews WHERE body = {lit(it['review'])});")
print("COMMIT;")
