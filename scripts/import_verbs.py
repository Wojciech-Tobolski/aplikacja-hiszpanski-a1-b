"""Dołącza czasowniki z plików data-src/*.txt do src/data/verbs.json.

Format linii (pola rozdzielone '|'):
  bezokolicznik|tłumaczenie|poziom|kategoria|nieregularności|przykład ES|przykład PL
Nieregularności (oddzielone przecinkami): e>ie, o>ue, e>i, u>ue, i>ie, stress, noImp,
  like:wzór, part:x, yo:x, pretStem:x, fut:x, impTu:x, ger:x, subjStem:x,
  pres:a/b/c/d/e/f, pret:..., subj:..., imperf:...
Linie zaczynające się od # są pomijane. Istniejące czasowniki nie są nadpisywane.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
target = ROOT / "src" / "data" / "verbs.json"
verbs = json.loads(target.read_text(encoding="utf-8"))
have = {v["inf"] for v in verbs}
ARR = {"pres", "pret", "subj", "imperf"}
added, skipped, errors = 0, [], []

for f in sorted((ROOT / "data-src").glob("*.txt")):
    for n, line in enumerate(f.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) != 7:
            errors.append(f"{f.name}:{n}: {len(parts)} pól zamiast 7: {line}")
            continue
        inf, pl, lvl, cat, irr_s, es, pl_ex = parts
        if any(not x for x in (inf, pl, lvl, cat, es, pl_ex)) or "—" in line or not inf.isalpha():
            errors.append(f"{f.name}:{n}: puste pole lub niepoprawny bezokolicznik: {line}")
            continue
        if inf in have:
            skipped.append(inf)
            continue
        v = {"inf": inf, "pl": pl, "lvl": lvl, "cat": cat}
        irr = {}
        for tok in filter(None, (t.strip() for t in irr_s.split(","))):
            if tok in ("e>ie", "o>ue", "e>i", "u>ue", "i>ie"):
                irr["stem"] = tok
            elif tok in ("stress", "noImp"):
                irr[tok] = True
            elif ":" in tok:
                k, val = tok.split(":", 1)
                if k == "like":
                    v["like"] = val
                elif k in ARR:
                    irr[k] = val.split("/")
                else:
                    irr[k] = val
            else:
                errors.append(f"{f.name}:{n}: nieznany kod '{tok}'")
        if irr:
            v["irr"] = irr
        v["ex"] = [[es, pl_ex]]
        verbs.append(v)
        have.add(inf)
        added += 1

if errors:
    print("\n".join(errors))
    sys.exit(1)
target.write_text("[\n" + ",\n".join(json.dumps(v, ensure_ascii=False) for v in verbs) + "\n]\n", encoding="utf-8")
print(f"Dodano {added}, pominięto duplikaty: {len(skipped)} {skipped[:20]}, razem: {len(verbs)}")
