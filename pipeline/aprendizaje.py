#!/usr/bin/env python3
"""Memoria de aprendizaje: qué técnicas funcionan en cada plataforma (orden de Felipe, correo 18/12/2026 00:55 ART).

Cruza las métricas reales de Windsor (último data/stats/<fecha>.json) con las técnicas que usó cada pieza
(media/<ID>/meta.json + storyboard.json) y compara grupos: tipo de gancho, loop, estructura, duración,
tipo de compartibilidad, categoría, guion dinámico (r016) sí/no, estilo visual.

Uso:
  python pipeline/aprendizaje.py [data/stats/AAAA-MM-DD.json]
      Escribe data/aprendizaje/<fecha>.json y data/aprendizaje/<fecha>.md (se agregan, no se sobrescriben
      otras fechas). Lo corre el ciclo de las 19:30 después del snapshot de Windsor.

Regla de mejora continua (CLAUDE.md): una diferencia solo se marca como CONCLUSIÓN si cada grupo comparado
tiene >= 5 publicaciones; con menos queda como PISTA (hipótesis a probar, nunca regla).
Métricas por plataforma (las que Windsor entrega de verdad; no se estiman las que faltan):
  gancho     -> Instagram saltado_3s_pct (menos es mejor), TikTok tiempo_medio_visto_s
  retención  -> YouTube pct_visto_medio, TikTok visto_completo_pct
  repetición -> vistas / alcance (TikTok, Instagram): > 1 indica re-reproducciones (señal del loop)
  compartir  -> compartidos por cada 1000 vistas (TikTok, Instagram); guardados (Instagram)
  alcance    -> vistas
"""
import json, pathlib, sys, glob, statistics, datetime, re

ROOT = pathlib.Path(__file__).resolve().parents[1]
TZ = datetime.timezone(datetime.timedelta(hours=-3))
MIN_N = 5

# (plataforma, métrica, mayor_es_mejor, etiqueta)
METRICAS = [
    ("youtube", "vistas", True, "vistas"),
    ("youtube", "pct_visto_medio", True, "% visto medio"),
    ("tiktok", "vistas", True, "vistas"),
    ("tiktok", "tiempo_medio_visto_s", True, "segundos vistos"),
    ("tiktok", "visto_completo_pct", True, "% que llega al final"),
    ("tiktok", "repeticion", True, "vistas por persona alcanzada"),
    ("tiktok", "compartidos_x1000", True, "compartidos c/1000 vistas"),
    ("tiktok", "comentarios_x1000", True, "comentarios c/1000 vistas"),
    ("instagram", "vistas", True, "vistas"),
    ("instagram", "saltado_3s_pct", False, "% que se va en 3 s"),
    ("instagram", "repeticion", True, "vistas por persona alcanzada"),
    ("instagram", "compartidos_x1000", True, "compartidos c/1000 vistas"),
    ("instagram", "guardados_x1000", True, "guardados c/1000 vistas"),
]


def norm_tipo(t):
    t = (t or "").lower()
    for clave, pats in [("pregunta", ["pregunta", "¿"]), ("contradiccion", ["contradic", "mito", "falso"]),
                        ("dato_imposible", ["dato", "imposible", "increible", "increíble"]),
                        ("cifra", ["cifra", "numero", "número"]), ("promesa_giro", ["promesa", "giro"]),
                        ("situacion", ["situac", "escena", "imagina"])]:
        if any(p in t for p in pats):
            return clave
    return t or "sin_dato"


def tramo_duracion(d):
    if not d:
        return "sin_dato"
    return "<30 s" if d < 30 else "30-45 s" if d < 45 else "45-60 s" if d <= 60 else ">60 s"


def tecnicas(pid):
    mdir = ROOT / "media" / pid
    try:
        meta = json.loads((mdir / "meta.json").read_text())
    except Exception:
        return None
    try:
        sb = json.loads((mdir / "storyboard.json").read_text())
    except Exception:
        sb = {}
    g = meta.get("gancho") or {}
    loop = meta.get("loop")
    ret = meta.get("retencion") or {}
    comp = meta.get("compartible") or {}
    primera = ""
    for e in sb.get("escenas", []):
        if e.get("narracion"):
            primera = e["narracion"].replace("*", "")
            break
    fr1 = re.split(r"(?<=[.!?…])\s+", primera.strip())[0] if primera else ""
    return {
        "gancho_tipo": norm_tipo(g.get("tipo") if isinstance(g, dict) else None),
        "gancho_empieza_con_pregunta": ("sí" if fr1.startswith("¿") else "no") if fr1 else "sin_dato",
        "gancho_palabras": len(fr1.split()) if fr1 else None,
        "loop": ("sí" if loop.get("aplica") else "no") if isinstance(loop, dict) else "sin_dato",
        "estructura": ret.get("estructura") or "sin_dato",
        "compartible": comp.get("tipo") or "sin_dato",
        "guion_dinamico_r016": "sí" if meta.get("guion_vivo") else "no",
        "categoria": meta.get("categoria") or "sin_dato",
        "estilo_visual": sb.get("estilo_visual") or "clasico",
        # sistema viral (r020, orden 21/12): pieza hecha con las 6 fases y tipo de la pregunta elegida
        "sistema_viral": "sí" if meta.get("viral") else "no",
        "pregunta_tipo": ((meta.get("viral") or {}).get("fase1") or {}).get("tipo") or "sin_dato",
    }


def cargar_posts():
    posts = []
    for f in glob.glob(str(ROOT / "data" / "posts" / "S*__*.json")):
        try:
            posts.append(json.loads(pathlib.Path(f).read_text()))
        except Exception:
            pass
    return posts


def parse_t(s):
    if not s:
        return None
    s = s.replace(" ", "T")
    try:
        t = datetime.datetime.fromisoformat(s)
    except ValueError:
        return None
    return t if t.tzinfo else t.replace(tzinfo=TZ)


def emparejar(stats, posts):
    """Devuelve {(ID, plataforma): métricas}."""
    out = {}
    por_plat = {}
    for p in posts:
        por_plat.setdefault(p.get("plataforma"), []).append(p)

    def por_id(plat, vid):
        for p in por_plat.get(plat, []):
            if vid and (vid == p.get("video_id") or (p.get("url") and vid in p["url"])):
                return p
        return None

    def por_hora(plat, t, tol_min):
        if not t:
            return None
        mejor = None
        for p in por_plat.get(plat, []):
            tp = parse_t(p.get("programado"))
            if tp and abs((tp - t).total_seconds()) <= tol_min * 60:
                if not mejor or abs((tp - t).total_seconds()) < abs((parse_t(mejor["programado"]) - t).total_seconds()):
                    mejor = p
        return mejor

    for v in (stats.get("youtube") or {}).get("por_video", []):
        if v.get("tipo") != "short":
            continue
        p = por_id("youtube", v.get("video_id"))
        if p:
            out[(p["id"], "youtube")] = {"vistas": v.get("vistas"), "pct_visto_medio": v.get("pct_visto_medio")}
    for v in (stats.get("tiktok_organic") or {}).get("publicaciones", []):
        p = por_id("tiktok", v.get("video_id")) or por_hora("tiktok", parse_t(v.get("publicado")), 20)
        if not p:
            continue
        vistas = v.get("vistas") or 0
        m = {"vistas": vistas, "tiempo_medio_visto_s": v.get("tiempo_medio_visto_s"),
             "visto_completo_pct": v.get("visto_completo_pct")}
        if vistas:
            if v.get("alcance"):
                m["repeticion"] = round(vistas / v["alcance"], 3)
            for k in ("compartidos", "comentarios"):
                if v.get(k) is not None:
                    m[f"{k}_x1000"] = round(1000 * v[k] / vistas, 2)
        out[(p["id"], "tiktok")] = m
    for v in (stats.get("instagram") or {}).get("publicaciones", []):
        p = por_hora("instagram", parse_t(v.get("publicado_art")), 20)
        if not p:
            continue
        vistas = v.get("vistas") or 0
        m = {"vistas": vistas, "saltado_3s_pct": v.get("saltado_3s_pct")}
        if vistas:
            if v.get("alcance"):
                m["repeticion"] = round(vistas / v["alcance"], 3)
            for k in ("compartidos", "guardados"):
                if v.get(k) is not None:
                    m[f"{k}_x1000"] = round(1000 * v[k] / vistas, 2)
        out[(p["id"], "instagram")] = m
    return out


def main(argv):
    if argv:
        sp = pathlib.Path(argv[0]).resolve()
    else:
        cands = sorted(glob.glob(str(ROOT / "data" / "stats" / "2*.json")))
        if not cands:
            print("sin snapshots en data/stats")
            return 1
        sp = pathlib.Path(cands[-1])
    stats = json.loads(sp.read_text())
    posts = cargar_posts()
    dur = {p["id"]: p.get("duracion") for p in posts}
    datos = emparejar(stats, posts)
    ids = sorted({i for i, _ in datos})
    tec = {i: tecnicas(i) for i in ids}
    for i in ids:
        if tec[i] is not None:
            tec[i]["duracion"] = tramo_duracion(dur.get(i))

    dimensiones = ["gancho_tipo", "gancho_empieza_con_pregunta", "loop", "estructura", "compartible",
                   "duracion", "guion_dinamico_r016", "estilo_visual", "categoria", "sistema_viral", "pregunta_tipo"]
    hallazgos = []
    for dim in dimensiones:
        for plat, met, mejor_alto, etiqueta in METRICAS:
            grupos = {}
            for (i, pl), m in datos.items():
                if pl != plat or tec.get(i) is None or m.get(met) is None:
                    continue
                grupos.setdefault(tec[i][dim], []).append(m[met])
            grupos = {k: v for k, v in grupos.items() if k != "sin_dato"}
            if len(grupos) < 2:
                continue
            todos = [x for v in grupos.values() for x in v]
            base = statistics.median(todos)
            for k, v in grupos.items():
                resto = [x for kk, vv in grupos.items() if kk != k for x in vv]
                med, med_resto = statistics.median(v), statistics.median(resto)
                if med_resto == 0 and med == 0:
                    continue
                if med_resto == 0:
                    dif = 100.0 if med > 0 else -100.0  # resto en cero: se marca ±100 % (no hay base para %)
                else:
                    dif = (med - med_resto) / abs(med_resto) * 100
                if abs(dif) < 15:
                    continue
                mejor = (dif > 0) == mejor_alto
                hallazgos.append({
                    "dimension": dim, "valor": k, "plataforma": plat, "metrica": met, "etiqueta": etiqueta,
                    "mediana": round(med, 2), "mediana_resto": round(med_resto, 2), "dif_pct": round(dif, 1),
                    "n": len(v), "n_resto": len(resto), "mejor": mejor, "mediana_todas": round(base, 2),
                    "nivel": "conclusion" if len(v) >= MIN_N and len(resto) >= MIN_N else "pista"})
    hallazgos.sort(key=lambda h: (h["nivel"] != "conclusion", -abs(h["dif_pct"])))

    fecha = stats.get("fecha") or sp.stem
    salida = {"fecha": fecha, "generado": datetime.datetime.now(TZ).isoformat(timespec="seconds"),
              "snapshot": str(sp.relative_to(ROOT)), "piezas_cruzadas": len(ids),
              "publicaciones_cruzadas": len(datos), "minimo_por_grupo": MIN_N,
              "tecnicas": tec, "metricas": {f"{i}|{p}": m for (i, p), m in datos.items()},
              "hallazgos": hallazgos}
    od = ROOT / "data" / "aprendizaje"
    od.mkdir(parents=True, exist_ok=True)
    (od / f"{fecha}.json").write_text(json.dumps(salida, ensure_ascii=False, indent=1))

    sin_tec = sum(1 for i in ids if tec[i] and tec[i]["loop"] == "sin_dato")
    lin = [f"# Aprendizaje {fecha}", "",
           f"Snapshot: `{salida['snapshot']}` · {len(datos)} publicaciones de {len(ids)} Shorts cruzadas con sus técnicas.",
           f"Conclusión = cada grupo con >= {MIN_N} publicaciones; pista = hipótesis para probar, no regla.",
           f"Piezas sin datos de loop/estructura/compartible (anteriores al 18/12): {sin_tec}.", ""]
    for nivel, titulo in (("conclusion", "## Conclusiones"), ("pista", "## Pistas (pocos datos)")):
        hs = [h for h in hallazgos if h["nivel"] == nivel][:15]
        lin.append(titulo)
        if not hs:
            lin.append("- (ninguna todavía)")
        for h in hs:
            signo = "mejor" if h["mejor"] else "peor"
            lin.append(f"- {h['plataforma']} · {h['dimension']} = **{h['valor']}** → {h['etiqueta']} "
                       f"{h['mediana']} vs {h['mediana_resto']} del resto ({h['dif_pct']:+}%, {signo}; "
                       f"n={h['n']} vs {h['n_resto']})")
        lin.append("")
    (od / f"{fecha}.md").write_text("\n".join(lin))
    print("\n".join(lin[:40]))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
