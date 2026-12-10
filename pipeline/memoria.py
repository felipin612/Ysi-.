#!/usr/bin/env python3
"""Memoria persistente de Jarvis (orden de Felipe, correo 10/12/2026 18:00 ART). Arquitectura: memoria/README.md.

Fuente de verdad: memoria/registro.jsonl (una entrada por línea, solo se AGREGAN líneas; los cambios de estado
también son líneas nuevas: la última versión de cada id es la vigente). Vistas generadas: memoria/INDICE.md,
memoria/proyectos/<proyecto>.md, memoria/errores.md (python pipeline/memoria.py indice).

  contexto "<tarea>" [--max N]        recuperación automática: proyectos de la tarea + reglas/preferencias vigentes + lo más parecido + errores
  buscar "<texto>" [--proyecto P] [--tipo T] [--todas] [--max N]
  ver <id>                            entrada completa con su historial
  agregar --tipo T --proyecto P --titulo "..." --contenido "..." --fuente "..." [--clave K] [--etiquetas a,b] [--vence AAAA-MM-DD] [--hipotesis] [--reemplaza M0001]
  error --proyecto P --que "..." --fallo "..." --causa "..." --solucion "..." --leccion "..." --fuente "..."
  usar <id>                           suma un uso (lo aplicado se refuerza)
  estado <id> <vigente|reemplazada|archivada|olvidada> [--por M0002] [--fuente "..."]
  confirmar <id> [--fuente "..."]      una hipótesis pasa a confirmada
  indice | verificar | prueba
Tipos: regla (siempre), preferencia (recurrente), puntual (una tarea), correccion (algo que salió mal y no se repite),
       conocimiento (aprendido en un proyecto), decision, error (experiencia con causa y solución), metodo (algo que funcionó).
"""
import argparse, datetime, json, pathlib, re, shutil, subprocess, sys, tempfile, unicodedata

ROOT = pathlib.Path(__file__).resolve().parents[1]
MEM = ROOT / "memoria"
REG = MEM / "registro.jsonl"
TZ = datetime.timezone(datetime.timedelta(hours=-3))
NOW = lambda: datetime.datetime.now(TZ).isoformat(timespec="seconds")

TIPOS = ["regla", "preferencia", "puntual", "correccion", "conocimiento", "decision", "error", "metodo"]
ESTADOS = ["vigente", "reemplazada", "archivada", "olvidada"]
# Proyectos/categorías (pedido de Felipe: memoria por proyectos, sin mezclar). Palabras que llevan una tarea a su proyecto.
PROYECTOS = {
    "youtube": "youtube largo largos short shorts titulo titulos monetizacion canal windsor upload studio categoria",
    "miniaturas": "miniatura miniaturas portada portadas thumbnail ctr feed",
    "guiones": "guion guiones storyboard gancho ganchos retencion dato datos verificacion fuente fuentes idea ideas banco tema temas curiosos",
    "voces": "voz voces narrador narracion chatterbox elevenlabs nahuel audio zumbido soplido limpieza deepfilternet whisper muletillas",
    "edicion": "render remotion edicion escena escenas transicion whoosh musica ilustraciones stickers animacion blender 3d estilo tema flat stickman noche",
    "tiktok": "tiktok",
    "instagram": "instagram reel reels",
    "publicacion": "buffer programar programacion publicar publicacion calendario horario horarios posts post",
    "estadisticas": "estadisticas stats vistas analista informe metricas retencion ctr windsor snapshot",
    "automatizaciones": "workflow workflows actions github pedido pedidos produce gate script scripts panel integracion",
    "diseno": "diseno visual colores paleta tipografia estilo iconos dibujos",
    "correo": "correo correos mail gmail respuesta senor felipe",
    "jarvis": "jarvis memoria sistema ciclo ciclos tarea tareas programadas arquitectura",
    "productora": "productora reglas costo dinero pago gratis",
}
VACIAS = set(("el la los las un una unos unas de del al a en y o u que por para con sin se su sus tu tus mi mis es son lo le les ya no si "
              "como mas pero este esta estos estas ese esa eso cada todo toda todos todas hay ser fue era muy tambien sobre entre hasta desde cuando "
              "donde quien cual nos me te").split())
# Nunca se guardan credenciales (orden de Felipe y regla 5 del repo).
SECRETO = re.compile(r"(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|sk-[A-Za-z0-9\-_]{20,}|AIza[0-9A-Za-z\-_]{30,}|xox[baprs]-[A-Za-z0-9-]{10,}"
                     r"|-----BEGIN [A-Z ]*PRIVATE KEY|(?i:(password|contrase[nñ]a|api[_ ]?key|token|secret)\s*[:=]\s*\S{6,}))")


def toks(s):
    s = unicodedata.normalize("NFD", str(s).lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    out = []
    for w in re.findall(r"[a-z0-9ñ_]+", s):
        if w in VACIAS or len(w) < 2:
            continue
        w = re.sub(r"(es|s)$", "", w) if len(w) > 4 else w  # plural simple
        out.append(w)
    return out


def leer(path=None):
    """Devuelve {id: entrada vigente (última versión)} y la lista cruda de líneas."""
    path = path or REG
    ult, crudo = {}, []
    if path.exists():
        for line in path.read_text().splitlines():
            if not line.strip():
                continue
            e = json.loads(line)
            crudo.append(e)
            prev = ult.get(e["id"], {})
            ult[e["id"]] = {**prev, **e}
    return ult, crudo


def escribir(e, path=None):
    path = path or REG
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "a") as f:
        f.write(json.dumps(e, ensure_ascii=False) + "\n")


def nuevo_id(ult):
    n = max([int(i[1:]) for i in ult] or [0]) + 1
    return f"M{n:04d}"


def proyectos_de(texto):
    t = set(toks(texto))
    puntos = {p: len(t & set(toks(kw))) for p, kw in PROYECTOS.items()}
    return [p for p, n in sorted(puntos.items(), key=lambda x: -x[1]) if n > 0]


def texto_de(e):
    return " ".join(str(e.get(k, "")) for k in ("titulo", "contenido", "clave", "proyecto", "etiquetas", "que", "fallo", "causa", "solucion", "leccion"))


def parecido(a, b):
    A, B = set(toks(a)), set(toks(b))
    return len(A & B) / max(1, len(A | B))


def puntaje(e, q):
    qt = toks(q)
    if not qt:
        return 0
    et = toks(texto_de(e))
    tit = set(toks(e.get("titulo", "")))
    s = sum(2 if w in tit else 1 for w in set(qt) if w in et)
    s += 0.5 * sum(1 for w in set(qt) for x in set(et) if w != x and len(w) > 4 and (x.startswith(w[:5]) or w.startswith(x[:5])))
    if e.get("tipo") in ("regla", "correccion"):
        s *= 1.3
    return s


def activa(e, hoy=None):
    hoy = hoy or NOW()[:10]
    return e.get("estado", "vigente") == "vigente" and not (e.get("vence") and e["vence"] < hoy)


def fmt(e, largo=False):
    conf = "" if e.get("confirmada", True) else " [HIPÓTESIS]"
    cab = f"{e['id']} · {e['tipo']} · {e['proyecto']}{conf} · {e.get('titulo', '')}"
    src = f"   fuente: {e.get('fuente', '?')} · registrada {str(e.get('registrado', ''))[:16]}" + (f" · usos {e['usos']}" if e.get("usos") else "") + \
          (f" · pedida {e['veces']} veces" if e.get("veces", 1) > 1 else "")
    if e["tipo"] == "error":
        cuerpo = f"   qué: {e.get('que')}\n   falló: {e.get('fallo')}\n   causa: {e.get('causa')}\n   solución: {e.get('solucion')}\n   la próxima: {e.get('leccion')}"
    else:
        c = e.get("contenido", "")
        cuerpo = "   " + (c if largo or len(c) <= 320 else c[:317] + "...")
    return f"{cab}\n{cuerpo}\n{src}"


# ------------------------------------------------------------------ comandos
def cmd_agregar(a, path=None):
    ult, _ = leer(path)
    txt = " ".join(filter(None, [a.titulo, a.contenido, getattr(a, "que", None), getattr(a, "solucion", None), getattr(a, "leccion", None)]))
    if SECRETO.search(txt or ""):
        print("RECHAZADA: parece una contraseña, token o clave. La memoria nunca guarda credenciales.")
        return 3
    if a.tipo not in TIPOS:
        print(f"tipo inválido ({', '.join(TIPOS)})"); return 2
    # 1) ¿Ya está? (pedido repetido): misma clave, o mismo proyecto y texto muy parecido.
    cand = []
    for e in ult.values():
        if e.get("estado", "vigente") != "vigente":
            continue
        if a.clave and e.get("clave") == a.clave:
            cand.append((max(0.56, parecido(texto_de(e), txt)), e))
        elif e["proyecto"] == a.proyecto or e["proyecto"] in (a.proyecto or ""):
            sim = parecido(texto_de(e), txt)
            if sim >= 0.55:
                cand.append((sim, e))
    cand.sort(key=lambda x: -x[0])
    if cand and not a.reemplaza:
        sim, e = cand[0]
        mismo = sim >= 0.8
        if mismo:
            veces = e.get("veces", 1) + 1
            cambio = {"id": e["id"], "veces": veces, "ultima_vez": NOW(), "fuentes_extra": (e.get("fuentes_extra") or []) + [a.fuente]}
            # Una instrucción puntual pedida 2+ veces se vuelve preferencia recurrente (pedido de Felipe, punto 2).
            if e["tipo"] == "puntual" and veces >= 2:
                cambio["tipo"] = "preferencia"
                print(f"REPETIDA: {e['id']} ya existía; pedida {veces} veces → pasa de 'puntual' a 'preferencia' recurrente.")
            else:
                print(f"REPETIDA: {e['id']} ya existía (parecido {sim:.2f}); se suma la fuente y el conteo ({veces}). No se duplica.")
            escribir(cambio, path)
            return 0
        if a.clave and e.get("clave") == a.clave:
            # Misma clave y contenido distinto: la instrucción más reciente reemplaza a la anterior (actualización).
            a.reemplaza = e["id"]
            print(f"ACTUALIZA: misma clave '{a.clave}' que {e['id']} con contenido distinto → {e['id']} queda reemplazada.")
        else:
            print(f"AVISO posible contradicción o variante de {e['id']} (parecido {sim:.2f}): «{e.get('titulo')}». "
                  f"Si es una actualización, repetir con --reemplaza {e['id']} o --clave; si hay duda, consultar a Felipe.")
    nid = nuevo_id(ult)
    e = {"id": nid, "tipo": a.tipo, "proyecto": a.proyecto, "titulo": a.titulo, "contenido": a.contenido or "", "fuente": a.fuente,
         "registrado": NOW(), "estado": "vigente", "confirmada": not a.hipotesis, "veces": 1}
    for k in ("clave", "vence"):
        if getattr(a, k, None):
            e[k] = getattr(a, k)
    if getattr(a, "etiquetas", None):
        e["etiquetas"] = [x.strip() for x in a.etiquetas.split(",") if x.strip()]
    for k in ("que", "fallo", "causa", "solucion", "leccion"):
        if getattr(a, k, None):
            e[k] = getattr(a, k)
    if a.reemplaza:
        e["reemplaza"] = a.reemplaza
        if a.reemplaza in ult:
            escribir({"id": a.reemplaza, "estado": "reemplazada", "reemplazada_por": nid, "cambio": NOW()}, path)
    escribir(e, path)
    print(f"GUARDADA {nid} ({a.tipo}, {a.proyecto}): {a.titulo}")
    return 0


def cmd_buscar(q, proyecto=None, tipo=None, todas=False, n=8, path=None, salida=True):
    ult, _ = leer(path)
    res = []
    for e in ult.values():
        if not todas and not activa(e):
            continue
        if proyecto and e["proyecto"] != proyecto:
            continue
        if tipo and e["tipo"] != tipo:
            continue
        s = puntaje(e, q)
        if s > 0:
            res.append((s, e))
    res.sort(key=lambda x: (-x[0], x[1]["id"]))
    if salida:
        for s, e in res[:n]:
            print(fmt(e)); print()
        if not res:
            print("(sin resultados)")
    return [e for _, e in res[:n]]


def cmd_contexto(tarea, n=8, path=None):
    """Recuperación automática antes de cada tarea (punto 4 del pedido)."""
    ult, _ = leer(path)
    projs = proyectos_de(tarea) or ["productora"]
    base = set(projs[:3]) | {"productora", "jarvis"}
    print(f"# Memoria para: {tarea}\nProyectos detectados: {', '.join(projs[:3])} (+ productora, jarvis)\n")
    reglas = [e for e in ult.values() if activa(e) and e["tipo"] in ("regla", "preferencia", "correccion") and e["proyecto"] in base]
    reglas.sort(key=lambda e: (["regla", "correccion", "preferencia"].index(e["tipo"]), e["proyecto"], e["id"]))
    print("## Reglas, correcciones y preferencias vigentes (aplicar sin preguntar)")
    for e in reglas:
        print(fmt(e))
    vistos = {e["id"] for e in reglas}
    propios = [e for e in ult.values() if activa(e) and e["proyecto"] in projs[:2] and e["tipo"] in ("decision", "conocimiento", "metodo", "puntual")]
    hits = [e for e in cmd_buscar(tarea, n=n * 2, path=path, salida=False) if e["tipo"] != "error"]
    rel = []
    for e in propios + hits:
        if e["id"] not in vistos and e not in rel:
            rel.append(e)
    rel = rel[:n]
    if rel:
        print("\n## Lo más relacionado (decisiones, conocimientos, métodos)")
        for e in rel:
            print(fmt(e))
    errs = [e for e in ult.values() if activa(e) and e["tipo"] == "error" and e["proyecto"] in projs[:2]]
    errs += [e for e in cmd_buscar(tarea, tipo="error", n=4, path=path, salida=False) if e not in errs]
    errs = errs[:max(4, len([e for e in errs if e["proyecto"] in projs[:2]]))]
    if errs:
        print("\n## Errores anteriores parecidos (no repetir)")
        for e in errs:
            print(fmt(e))
    hip = [e for e in ult.values() if activa(e) and not e.get("confirmada", True) and e["proyecto"] in base]
    if hip:
        print("\n## Hipótesis sin confirmar (no decidir nada importante solo con esto)")
        for e in hip:
            print(fmt(e))
    return 0


def cmd_estado(i, est, por=None, fuente=None, path=None):
    ult, _ = leer(path)
    if i not in ult or est not in ESTADOS:
        print("id o estado inválido"); return 2
    c = {"id": i, "estado": est, "cambio": NOW()}
    if por:
        c["reemplazada_por"] = por
    if fuente:
        c["fuente_cambio"] = fuente
    if est == "olvidada":  # Felipe pidió olvidarla: se borra el contenido de la vista, queda solo la constancia.
        c.update({"contenido": "(olvidada por pedido de Felipe)", "titulo": ult[i].get("titulo", "")})
    escribir(c, path)
    print(f"{i} → {est}")
    return 0


def cmd_ver(i, path=None):
    ult, crudo = leer(path)
    if i not in ult:
        print("no existe"); return 1
    print(fmt(ult[i], largo=True))
    print("\nhistorial:")
    for e in crudo:
        if e["id"] == i:
            print("  ", json.dumps({k: v for k, v in e.items() if k not in ("contenido",)}, ensure_ascii=False)[:300])
    return 0


def cmd_indice(path=None, mem=None):
    mem = mem or MEM
    ult, crudo = leer(path)
    act = [e for e in ult.values() if activa(e)]
    (mem / "proyectos").mkdir(parents=True, exist_ok=True)
    cab = "<!-- GENERADO por pipeline/memoria.py indice. No editar a mano: la fuente es memoria/registro.jsonl -->\n"
    # Índice compacto: lo que todo ciclo lee primero (una línea por regla/preferencia/corrección vigente).
    L = [cab, f"# Índice de memoria de Jarvis · {NOW()[:16]}",
         f"{len(act)} entradas vigentes de {len(ult)} (historial completo en registro.jsonl). Detalle: `python pipeline/memoria.py ver <id>`.", ""]
    for p in sorted({e["proyecto"] for e in act}):
        es = sorted([e for e in act if e["proyecto"] == p and e["tipo"] in ("regla", "correccion", "preferencia")],
                    key=lambda e: (["regla", "correccion", "preferencia"].index(e["tipo"]), e["id"]))
        if es:
            L.append(f"## {p}")
            L += [f"- {e['id']} [{e['tipo']}{'' if e.get('confirmada', True) else ', hipótesis'}] {e['titulo']} ({str(e.get('registrado', ''))[:10]})" for e in es]
            L.append("")
    (mem / "INDICE.md").write_text("\n".join(L))
    for p in sorted({e["proyecto"] for e in ult.values()}):
        es = sorted([e for e in ult.values() if e["proyecto"] == p], key=lambda e: (not activa(e), TIPOS.index(e["tipo"]), e["id"]))
        P = [cab, f"# Memoria · {p}", ""]
        for t in TIPOS:
            sel = [e for e in es if e["tipo"] == t and activa(e)]
            if sel:
                P.append(f"## {t}")
                P += [fmt(e, largo=True) for e in sel]
                P.append("")
        arch = [e for e in es if not activa(e)]
        if arch:
            P.append("## Archivo (reemplazadas, archivadas, vencidas)")
            P += [f"- {e['id']} [{e.get('estado')}{' → ' + e['reemplazada_por'] if e.get('reemplazada_por') else ''}] {e.get('titulo', '')}" for e in arch]
        (mem / "proyectos" / f"{p}.md").write_text("\n".join(P) + "\n")
    errs = sorted([e for e in ult.values() if e["tipo"] in ("error", "correccion")], key=lambda e: e["id"], reverse=True)
    (mem / "errores.md").write_text("\n".join([cab, "# Errores y correcciones (lo que salió mal y cómo no repetirlo)", ""] + [fmt(e, largo=True) + "\n" for e in errs]))
    # Copia para el panel web (docs/memoria.html la lee).
    (ROOT / "data").mkdir(exist_ok=True)
    if mem == MEM:
        (ROOT / "data/memoria.json").write_text(json.dumps({"generado": NOW(), "entradas": sorted(ult.values(), key=lambda e: e["id"])}, ensure_ascii=False))
    print(f"índice: {len(act)} vigentes / {len(ult)} total · proyectos: {len({e['proyecto'] for e in ult.values()})}")
    return 0


def cmd_verificar(path=None):
    ult, crudo = leer(path)
    prob = []
    for e in crudo:
        if SECRETO.search(json.dumps(e, ensure_ascii=False)):
            prob.append(f"{e['id']}: posible credencial")
    for i, e in ult.items():
        for k in ("tipo", "proyecto", "fuente", "registrado"):
            if not e.get(k):
                prob.append(f"{i}: falta {k}")
        if e.get("tipo") not in TIPOS:
            prob.append(f"{i}: tipo {e.get('tipo')}")
        if e.get("reemplazada_por") and e["reemplazada_por"] not in ult:
            prob.append(f"{i}: reemplazada_por inexistente")
    # Duplicados vigentes
    act = [e for e in ult.values() if activa(e)]
    for x in range(len(act)):
        for y in range(x + 1, len(act)):
            if act[x]["proyecto"] == act[y]["proyecto"] and parecido(texto_de(act[x]), texto_de(act[y])) >= 0.8:
                prob.append(f"posible duplicado {act[x]['id']} ~ {act[y]['id']}")
    print("\n".join(prob) if prob else f"OK: {len(ult)} entradas, sin credenciales, sin duplicados ni referencias rotas")
    return 1 if prob else 0


def cmd_prueba():
    """Prueba de punta a punta en una copia temporal (no toca la memoria real)."""
    tmp = pathlib.Path(tempfile.mkdtemp())
    reg = tmp / "registro.jsonl"
    A = lambda **k: argparse.Namespace(**{**dict(clave=None, etiquetas=None, vence=None, hipotesis=False, reemplaza=None, que=None, fallo=None,
                                                 causa=None, solucion=None, leccion=None, contenido=""), **k})
    ok = []
    chk = lambda nombre, cond: (ok.append((nombre, bool(cond))), print(("OK  " if cond else "FAIL") + " " + nombre))
    cmd_agregar(A(tipo="preferencia", proyecto="voces", titulo="Narrador Nahuel", contenido="Usar la voz Nahuel como narrador principal",
                  fuente="prueba", clave="voz.narrador"), reg)
    cmd_agregar(A(tipo="preferencia", proyecto="voces", titulo="Narrador Nahuel", contenido="Usar la voz Nahuel como narrador principal",
                  fuente="prueba 2", clave="voz.narrador"), reg)
    u, _ = leer(reg)
    chk("pedido repetido no se duplica y se cuenta", len(u) == 1 and u["M0001"]["veces"] == 2)
    cmd_agregar(A(tipo="preferencia", proyecto="voces", titulo="Narrador Charon", contenido="Usar Charon como narrador", fuente="prueba 3", clave="voz.narrador"), reg)
    u, _ = leer(reg)
    chk("instrucción nueva con la misma clave reemplaza a la anterior", u["M0001"]["estado"] == "reemplazada" and u["M0002"]["estado"] == "vigente")
    cmd_agregar(A(tipo="puntual", proyecto="correo", titulo="Firmar como Jarvis", contenido="Firmar el correo como Jarvis", fuente="p4"), reg)
    cmd_agregar(A(tipo="puntual", proyecto="correo", titulo="Firmar como Jarvis", contenido="Firmar el correo como Jarvis", fuente="p5"), reg)
    u, _ = leer(reg)
    chk("puntual pedida 2 veces pasa a preferencia", u["M0003"]["tipo"] == "preferencia")
    r = cmd_agregar(A(tipo="conocimiento", proyecto="jarvis", titulo="clave", contenido="token: ghp_" + "a" * 30, fuente="p6"), reg)
    chk("rechaza credenciales", r == 3 and len(leer(reg)[0]) == 3)
    cmd_agregar(A(tipo="error", proyecto="voces", titulo="Zumbido 12 kHz", fuente="p7", que="limpiar voz", fallo="pitido",
                  causa="lowpass en Nyquist", solucion="lowpass < 0,45 fs", leccion="controlar a banda completa"), reg)
    import io, contextlib
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        cmd_contexto("grabar la narración de un video nuevo con la voz del narrador", path=reg)
    out = buf.getvalue()
    chk("contexto recupera la preferencia vigente y no la reemplazada", "M0002" in out and "Charon" in out and "M0001 ·" not in out)
    chk("contexto trae el error parecido", "Zumbido" in out)
    cmd_estado("M0003", "archivada", path=reg)
    chk("archivada no aparece en búsquedas", not cmd_buscar("firmar correo Jarvis", path=reg, salida=False))
    cmd_indice(path=reg, mem=tmp)
    chk("genera índice y vistas por proyecto", (tmp / "INDICE.md").exists() and (tmp / "proyectos/voces.md").exists())
    shutil.rmtree(tmp)
    bad = [n for n, c in ok if not c]
    print("PRUEBA OK" if not bad else f"PRUEBA FAIL: {bad}")
    return 1 if bad else 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    c = sp.add_parser("contexto"); c.add_argument("tarea"); c.add_argument("--max", type=int, default=8)
    b = sp.add_parser("buscar"); b.add_argument("texto"); b.add_argument("--proyecto"); b.add_argument("--tipo"); b.add_argument("--todas", action="store_true"); b.add_argument("--max", type=int, default=8)
    v = sp.add_parser("ver"); v.add_argument("id")
    g = sp.add_parser("agregar")
    for k in ("tipo", "proyecto", "titulo", "fuente"):
        g.add_argument("--" + k, required=True)
    for k in ("contenido", "clave", "etiquetas", "vence", "reemplaza"):
        g.add_argument("--" + k)
    g.add_argument("--hipotesis", action="store_true")
    er = sp.add_parser("error")
    for k in ("proyecto", "que", "fallo", "causa", "solucion", "leccion", "fuente"):
        er.add_argument("--" + k, required=True)
    er.add_argument("--titulo"); er.add_argument("--etiquetas")
    u = sp.add_parser("usar"); u.add_argument("id")
    s = sp.add_parser("estado"); s.add_argument("id"); s.add_argument("estado"); s.add_argument("--por"); s.add_argument("--fuente")
    cf = sp.add_parser("confirmar"); cf.add_argument("id"); cf.add_argument("--fuente")
    for k in ("indice", "verificar", "prueba"):
        sp.add_parser(k)
    a = ap.parse_args()
    if a.cmd == "contexto":
        return cmd_contexto(a.tarea, a.max)
    if a.cmd == "buscar":
        cmd_buscar(a.texto, a.proyecto, a.tipo, a.todas, a.max); return 0
    if a.cmd == "ver":
        return cmd_ver(a.id)
    if a.cmd == "agregar":
        return cmd_agregar(a)
    if a.cmd == "error":
        ns = argparse.Namespace(tipo="error", titulo=a.titulo or a.fallo[:80], contenido="", clave=None, vence=None, hipotesis=False, reemplaza=None,
                                etiquetas=a.etiquetas, **{k: getattr(a, k) for k in ("proyecto", "que", "fallo", "causa", "solucion", "leccion", "fuente")})
        return cmd_agregar(ns)
    if a.cmd == "usar":
        ult, _ = leer()
        if a.id not in ult:
            print("no existe"); return 1
        escribir({"id": a.id, "usos": ult[a.id].get("usos", 0) + 1, "ultimo_uso": NOW()}); print("ok"); return 0
    if a.cmd == "estado":
        return cmd_estado(a.id, a.estado, a.por, a.fuente)
    if a.cmd == "confirmar":
        escribir({"id": a.id, "confirmada": True, "confirmada_el": NOW(), **({"fuente_confirmacion": a.fuente} if a.fuente else {})}); print("ok"); return 0
    return {"indice": cmd_indice, "verificar": cmd_verificar, "prueba": cmd_prueba}[a.cmd]()


if __name__ == "__main__":
    sys.exit(main())
