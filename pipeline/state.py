#!/usr/bin/env python3
"""Estado real de los trabajadores (lo lee el panel). Cada cambio queda también en el historial.

  python pipeline/state.py set <trabajador> <estado> "<tarea>" [progreso 0-100] ["error"]
  python pipeline/state.py pend <trabajador> "<tarea pendiente>"      (agrega a pendientes)
  python pipeline/state.py done <trabajador> "<tarea pendiente>"      (la quita de pendientes)
  python pipeline/state.py event <nivel info|aviso|error|critico> <origen> "<mensaje>" ["solucion"]
Estados válidos: trabajando, en_espera, completado, con_errores, necesita_intervencion
"""
import json, pathlib, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parents[1]
STATE = ROOT / "data/state.json"
ESTADOS = {"trabajando", "en_espera", "completado", "con_errores", "necesita_intervencion"}
now = lambda: datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-3))).isoformat(timespec="seconds")


def load():
    if STATE.exists():
        return json.loads(STATE.read_text())
    ws = json.loads((ROOT / "workers/workers.json").read_text())["trabajadores"]
    return {"actualizado": now(), "trabajadores": {w["id"]: {"estado": "en_espera", "tarea": "", "progreso": 0, "ultima_actividad": None,
                                                              "errores": [], "pendientes": []} for w in ws}}


def save(st):
    st["actualizado"] = now()
    STATE.write_text(json.dumps(st, ensure_ascii=False, indent=1))


def history(entry):
    d = ROOT / "data/history"; d.mkdir(parents=True, exist_ok=True)
    with open(d / f"{now()[:10]}.jsonl", "a") as f:
        f.write(json.dumps(entry, ensure_ascii=False) + "\n")


def main(a):
    st = load()
    if a[0] == "event":
        nivel, origen, msg = a[1], a[2], a[3]
        e = {"t": now(), "nivel": nivel, "origen": origen, "mensaje": msg, "solucion": a[4] if len(a) > 4 else ""}
        d = ROOT / "data/events"; d.mkdir(parents=True, exist_ok=True)
        with open(d / f"{now()[:10]}.jsonl", "a") as f:
            f.write(json.dumps(e, ensure_ascii=False) + "\n")
        import subprocess; subprocess.run([sys.executable, str(ROOT / "pipeline/build_index.py")], capture_output=True)
        print("evento", e); return
    w = st["trabajadores"].setdefault(a[1], {"estado": "en_espera", "tarea": "", "progreso": 0, "ultima_actividad": None, "errores": [], "pendientes": []})
    if a[0] == "set":
        estado = a[2]
        assert estado in ESTADOS, f"estado inválido {estado}"
        w.update(estado=estado, tarea=a[3], progreso=int(a[4]) if len(a) > 4 else w.get("progreso", 0), ultima_actividad=now())
        if len(a) > 5 and a[5]:
            w["errores"] = (w.get("errores", []) + [{"t": now(), "error": a[5]}])[-10:]
        if estado == "completado":
            w["progreso"] = 100
    elif a[0] == "pend":
        w["pendientes"] = list(dict.fromkeys(w.get("pendientes", []) + [a[2]]))
    elif a[0] == "done":
        w["pendientes"] = [p for p in w.get("pendientes", []) if p != a[2]]
    save(st)
    try:
        import subprocess; subprocess.run([sys.executable, str(ROOT / "pipeline/build_index.py")], capture_output=True)
    except Exception:
        pass
    history({"t": now(), "trabajador": a[1], "accion": a[0], "datos": a[2:]})
    print(a[1], w["estado"], w["tarea"], w["progreso"])


if __name__ == "__main__":
    main(sys.argv[1:])
