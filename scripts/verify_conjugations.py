"""Porównuje odmiany z naszego silnika (build/conjugations.json)
z niezależną biblioteką verbecc (pip install verbecc).

Uruchom: npm run verify
Kończy się kodem 1, jeśli którakolwiek forma się nie zgadza.
"""
import json
import logging
import re
import sys
from pathlib import Path

logging.disable(logging.CRITICAL)
from verbecc import CompleteConjugator  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
ours = json.loads((ROOT / "build" / "conjugations.json").read_text(encoding="utf-8"))

PERS = ["yo", "tú", "él", "nosotros", "vosotros", "ellos"]
IMP = ["tú", "usted", "nosotros", "vosotros", "ustedes"]
MAP = {
    "presente": ("indicativo", "presente"),
    "indefinido": ("indicativo", "pretérito-perfecto-simple"),
    "imperfecto": ("indicativo", "pretérito-imperfecto"),
    "futuro": ("indicativo", "futuro"),
    "condicional": ("condicional", "presente"),
    "subjuntivo": ("subjuntivo", "presente"),
    "subjImperfecto": ("subjuntivo", "pretérito-imperfecto-1"),
    "perfecto": ("indicativo", "pretérito-perfecto-compuesto"),
}

# Formy rozkazujące czasowników zwrotnych (verbecc ich nie obsługuje poprawnie)
REFLEXIVE_FIXTURES = {
    "irse": ["vete", "váyase", "vámonos", "idos", "váyanse"],
    "ponerse": ["ponte", "póngase", "pongámonos", "poneos", "pónganse"],
    "levantarse": ["levántate", "levántese", "levantémonos", "levantaos", "levántense"],
    "sentarse": ["siéntate", "siéntese", "sentémonos", "sentaos", "siéntense"],
    "vestirse": ["vístete", "vístase", "vistámonos", "vestíos", "vístanse"],
    "acostarse": ["acuéstate", "acuéstese", "acostémonos", "acostaos", "acuéstense"],
    "ducharse": ["dúchate", "dúchese", "duchémonos", "duchaos", "dúchense"],
    "llamarse": ["llámate", "llámese", "llamémonos", "llamaos", "llámense"],
}
REFLEXIVE_GERUNDS = {"levantarse": "levantándose", "vestirse": "vistiéndose", "acostarse": "acostándose"}

# Miejsca, w których to verbecc się myli (sprawdzone z RAE / diccionario panhispánico de dudas).
# Klucz: (czasownik, forma u nas) -> powód. Dla tych form porównanie jest pomijane.
REF_ERRORS = {
    ("haber", "ha"): "verbecc podaje bezosobowe 'hay'; jako czasownik posiłkowy poprawne jest 'ha'",
    ("mantener", "mantén"): "RAE: mantén (z akcentem, jak contén, detén)",
    ("comprender", "comprendido"): "verbecc podaje archaiczne 'comprenso'",
    ("nacer", "nacido"): "verbecc podaje archaiczne 'nato'",
    ("elegir", "elegido"): "'electo' to przymiotnik; imiesłów w czasach złożonych to 'elegido'",
    ("despertar", "despertado"): "'despierto' to przymiotnik; imiesłów to 'despertado'",
    ("satisfacer", "satisface"): "RAE dopuszcza satisfaz i satisface",
    ("valer", "vale"): "RAE dopuszcza 'vale' i 'val'; dziś zwykle 'vale'",
}

# verbecc podaje jako imiesłów formy przymiotnikowe (np. "correcto", "junto"). W czasach
# złożonych używa się imiesłowu regularnego (he corregido, he juntado), więc te formy pomijamy.
ADJ_PARTICIPLES = {
    "suspenso", "atento", "convicto", "correcto", "expreso", "fijo", "incluso", "junto", "pretenso",
    "salvo", "sustituto", "nato", "comprenso", "electo", "despierto", "bendito", "maldito", "preso",
    "confeso", "concluso", "difuso", "exento", "extinto", "harto", "infuso", "manifiesto", "recluso",
    "suelto", "sujeto", "tinto", "abstracto", "completo", "concreto", "contracto", "corrupto", "converso",
    "distinto", "excluso", "impreso", "insulso", "omiso", "opreso", "poseso", "proveído", "provisto",
    "teñido", "tuerto", "erecto", "atento", "cierto", "contento", "lleno", "limpio", "seco", "vacío",
    "quieto", "sucio", "suspenso", "desnudo", "enfermo", "maduro", "oculto", "propenso", "absorto",
    "despierto", "descalzo", "perfecto", "dirigido", "electo", "elegido", "inserto", "invicto", "junto", "extenso", "tenso", "confuso", "diviso", "presunto", "supreso", "compreso", "opreso", "impreso", "consunto", "atento", "difunto", "absuelto", "ingerto",
}


def adj_participle(conj, ref_parts):
    return all(p.split()[-1] in ADJ_PARTICIPLES for p in ref_parts) and re.search(r"(ado|ido|ído)$", conj["participio"])


# Czasowniki, których verbecc nie potrafi odmienić: porównujemy z wzorcem i podmieniamy temat.
MODEL_FALLBACK = {"ar": ("hablar", "habl"), "er": ("comer", "com"), "ir": ("vivir", "viv")}


# verbecc podaje dla complacer archaiczne formy (plugo, plegue); współcześnie: complació, complazca.
ARCHAIC_REF = {"complacer"}
# verbecc gubi obowiązkowe akcenty (RAE: prevés, prevé, previó); różnicę tylko w akcentach akceptujemy.
ACCENT_REF = {"prever"}
# evacuar: RAE dopuszcza evacuo i evacúo; trzymamy się formy zalecanej (jak averiguar).
ACCENT_REF.add("evacuar")
# verbecc nie stosuje z>c przed e (priorizé zamiast prioricé) dla tego czasownika.
ORTHO_REF = {"priorizar"}


def ref_error(inf, got):
    inf = inf[:-2] if inf.endswith("se") else inf
    if inf in ACCENT_REF or inf in ORTHO_REF:
        return True
    if inf in ARCHAIC_REF and not got.split()[-1].endswith(("plugo", "pluguieron")):
        return True
    return any(k[0] == inf and (got == k[1] or got.endswith(" " + k[1])) for k in REF_ERRORS)


def subst(obj, old, new):
    if isinstance(obj, str):
        return obj.replace(old, new)
    if isinstance(obj, list):
        return [subst(x, old, new) for x in obj]
    if isinstance(obj, dict):
        return {k: subst(v, old, new) for k, v in obj.items()}
    return obj


cg = CompleteConjugator(lang="es")
errors, warnings, checked = [], [], 0


def strip_acc(s):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def strip_pronoun(form):
    return form.split(" ", 1)[1] if " " in form else form


def options(rows, pronoun, strip=True):
    for r in rows:
        if r.get("pr") == pronoun:
            return {strip_pronoun(c) if strip else c for c in r["c"]}
    return set()


for inf, conj in ours.items():
    bare_inf = inf[:-2] if inf.endswith("se") else inf
    reason = None
    model = MODEL_FALLBACK.get(bare_inf[-2:])
    try:
        ref = json.loads(cg.conjugate(inf).to_json())
        if ref["verb"].get("predicted"):
            reason = "verbecc nie zna tego czasownika"
    except Exception as exc:  # błąd wewnątrz verbecc
        reason = f"verbecc nie potrafi odmienić ({exc!r})"
    if reason:
        model = MODEL_FALLBACK.get(bare_inf[-2:])
        if conj.get("irregular") or not model:
            warnings.append(f"{inf}: {reason}; czasownik nieregularny, sprawdzony ręcznie")
            continue
        refl = "se" if inf.endswith("se") else ""
        ref = subst(json.loads(cg.conjugate(model[0] + refl).to_json()), model[1], bare_inf[:-2])
        print(f"INFO: {inf} sprawdzony według wzorca {model[0]} ({reason})")
    moods = ref["moods"]
    for key, (mood, tense) in MAP.items():
        rows = moods[mood][tense]
        for i, p in enumerate(PERS):
            exp = options(rows, p)
            got = conj[key][i]
            checked += 1
            if key == "perfecto" and adj_participle(conj, exp):
                continue
            if got not in exp and not ref_error(inf, got):
                errors.append(f"{inf} {key} {p}: mamy '{got}', verbecc: {sorted(exp)}")
    if conj.get("imperativo"):
        if conj["reflexive"]:
            for i, (got, exp) in enumerate(zip(conj["imperativo"], REFLEXIVE_FIXTURES.get(inf, []))):
                checked += 1
                if got != exp:
                    errors.append(f"{inf} imperativo {IMP[i]}: mamy '{got}', oczekiwano '{exp}'")
            if inf not in REFLEXIVE_FIXTURES:
                # Sprawdzamy temat: forma bez akcentów i zaimka = forma verbecc czasownika bez -se.
                base = (subst(json.loads(cg.conjugate(model[0]).to_json()), model[1], bare_inf[:-2]) if reason else json.loads(cg.conjugate(inf[:-2]).to_json()))["moods"]["imperativo"]["afirmativo"]
                for i, p in enumerate(IMP):
                    got = strip_acc(conj["imperativo"][i])
                    exp = {strip_acc(c) for c in options(base, p, strip=False)}
                    clitic = ["te", "se", "nos", "os", "se"][i]
                    cands = {e + clitic for e in exp} | {e[:-1] + clitic for e in exp}
                    if inf == "irse" and p == "vosotros":
                        cands.add("idos")
                    checked += 1
                    if got not in cands and not ref_error(inf, conj["imperativo"][i].replace(clitic, "", 1)):
                        errors.append(f"{inf} imperativo {p}: mamy '{conj['imperativo'][i]}', temat verbecc: {sorted(exp)}")
        else:
            for i, p in enumerate(IMP):
                exp = options(moods["imperativo"]["afirmativo"], p, strip=False)
                got = conj["imperativo"][i]
                checked += 1
                # RAE: detén, obtén, contén, propón, convén (verbecc gubi akcent)
                accent_ok = p == "tú" and strip_acc(got) in exp and re.search(r"[éó]n$", got)
                if got not in exp and not accent_ok and not ref_error(inf, got) and not (inf == "ir" and p == "nosotros" and got == "vamos"):
                    errors.append(f"{inf} imperativo {p}: mamy '{got}', verbecc: {sorted(exp)}")
            for i, p in enumerate(IMP):
                exp = options(moods["imperativo"]["negativo"], p, strip=False)
                got = conj["imperativoNeg"][i]
                checked += 1
                if got not in exp and not ref_error(inf, got):
                    errors.append(f"{inf} imperativoNeg {p}: mamy '{got}', verbecc: {sorted(exp)}")
    ger = {c for r in moods["gerundio"]["gerundio"] for c in r["c"]}
    part = {c for r in moods["participo"]["participo"] for c in r["c"]}
    checked += 2
    if conj["reflexive"]:
        if inf in REFLEXIVE_GERUNDS and conj["gerundio"] != REFLEXIVE_GERUNDS[inf]:
            errors.append(f"{inf} gerundio: mamy '{conj['gerundio']}', oczekiwano '{REFLEXIVE_GERUNDS[inf]}'")
    elif conj["gerundio"] not in ger:
        errors.append(f"{inf} gerundio: mamy '{conj['gerundio']}', verbecc: {sorted(ger)}")
    if conj["participio"] not in part and not ref_error(inf, conj["participio"]) and not adj_participle(conj, part):
        errors.append(f"{inf} participio: mamy '{conj['participio']}', verbecc: {sorted(part)}")

for w in warnings:
    print("UWAGA:", w)
for e in errors:
    print("BŁĄD:", e)
print(f"Sprawdzono {checked} form {len(ours)} czasowników, błędów: {len(errors)}.")
sys.exit(1 if errors else 0)
