"""Ilustraciones temáticas automáticas (orden de Felipe, 07/12/2026).

Felipe pidió dibujos, íconos y stickers que acompañen la narración según el tema (mates y parrillas si se habla de
Argentina, billetes y bancos en economía, mapas antiguos y castillos en historia, átomos y planetas en ciencia...),
sin repetir siempre los mismos y sin saturar la pantalla.

Este script recorre el storyboard y, en cada escena sin `stickers` propios, busca en la narración palabras que tengan
una ilustración y agrega `stickers: [{"n": <ilustración>, "en": <palabra>}]`. El render (render/src/Ilustraciones.jsx)
hace aparecer cada sticker en el momento en que la voz dice esa palabra, con una animación de entrada que rota
(pop, cae, gira, desliza, sello) y el estilo del tema del video (flat=sticker, stickman=doodle, noche=brillo).

Reglas: máx. 2 stickers por escena en 16:9 y 1 en 9:16; ninguna ilustración se repite en 4 escenas seguidas ni más de
3 veces por largo (1 por Short); no se agregan en escenas que ya llenan la pantalla (barras, líneas, listas, línea de
tiempo, comparaciones, citas, 3D) ni en la escena 1 (portada limpia), ni en escenas con 2 o más íconos propios;
nunca tres escenas seguidas con stickers automáticos. Lo que escriba el Guionista en `stickers` se respeta
(`"stickers": []` apaga la escena; `"ilustraciones": false` en el storyboard apaga todo el video).

Uso: python pipeline/ilustraciones.py media/<ID>/storyboard.json [--seco]
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

# ilustración -> palabras (normalizadas, sin tildes). "x*" = prefijo; si no, palabra exacta.
DICC = {
    # Argentina
    "mate": ["mate", "mates", "matear", "cebar", "ceba", "cebador*", "bombilla"],
    "termo": ["termo", "termos"],
    "yerba": ["yerba", "yerbas", "yerbatero*"],
    "parrilla": ["parrilla*", "asado", "asados", "asador*", "brasa*", "carbon"],
    "bife": ["carne", "carnes", "bife", "bifes", "vaca", "vacas", "vacuno*", "ganado", "ganaderia", "novillo*"],
    "chorizo": ["chorizo*", "choripan*", "embutido*"],
    "empanada": ["empanada*"],
    "alfajor": ["alfajor*"],
    "bandera_arg": ["argentina", "argentinos", "argentino", "argentinas", "patria"],
    "mapa_arg": ["provincia*", "patagonia", "pampa*", "territorio*"],
    "sol_mayo": ["mayo", "independencia", "revolucion*"],
    "pelota": ["futbol*", "pelota*", "gol", "goles", "hincha*"],
    # Economía
    "billetes": ["billete*", "pesos", "dolar*", "salario*", "sueldo*", "plata", "efectivo"],
    "bolsa_dinero": ["fortuna*", "millonario*", "riqueza*", "ganancia*", "aguinaldo*", "tesoro*"],
    "banco": ["banco", "bancos", "bancario*", "deposito*", "prestamo*", "credito*"],
    "calculadora": ["calcul*", "matematic*", "suma", "porcentaje*", "multiplic*"],
    "alcancia": ["ahorr*", "alcancia*"],
    "tarjeta": ["tarjeta*", "cuotas", "deuda*"],
    "precio": ["precio*", "inflacion*", "caro", "barato*", "costo*", "cuesta", "cuestan", "vale"],
    # Historia
    "pergamino": ["ley", "leyes", "tratado*", "documento*", "decreto*", "constitucion*", "carta", "cartas", "escribio"],
    "mapa_antiguo": ["mapa*", "conquist*", "explorador*", "expedicion*", "ruta", "rutas", "continente*", "colonia*", "virreinato*"],
    "columna": ["templo*", "roma", "romano*", "romanos", "grecia", "griego*", "monumento*", "imperio*", "senado"],
    "espada": ["espada*", "guerra*", "batalla*", "soldado*", "ejercito*", "guerrero*", "armas", "arma", "lucha*"],
    "casco": ["legion*", "gladiador*", "centurion*", "caballero*", "armadura*"],
    "corona": ["rey", "reyes", "reina*", "emperador*", "monarca*", "corona", "trono", "principe*", "princesa*"],
    "barco": ["barco*", "nave", "naves", "navio*", "carabela*", "buque*", "flota*", "puerto*", "navega*", "mar", "oceano*"],
    "castillo": ["castillo*", "fortaleza*", "medieval*", "feudal*"],
    "piramide": ["piramide*", "egipto*", "egipci*", "faraon*", "azteca*", "maya", "mayas", "tenochtitlan"],
    "canon": ["canon", "canones", "polvora", "artilleria*", "disparo*", "bala", "balas"],
    # Ciencia
    "atomo": ["atomo*", "atomic*", "nuclear*", "particula*", "electron*", "fisica*"],
    "molecula": ["molecula*", "quimic*", "oxigeno", "hidrogeno", "carbono", "sustancia*"],
    "adn": ["adn", "gen", "genes", "genetic*", "celula*", "evolucion*", "herencia"],
    "telescopio": ["telescopio*", "astronom*", "galaxia*", "universo*", "estrellas", "cosmos"],
    "microscopio": ["microscopi*", "cientific*", "investigador*", "laboratorio*", "experimento*", "estudio", "estudios"],
    "iman": ["iman", "imanes", "magnet*", "atrae", "atraccion"],
    "dinosaurio": ["dinosaurio*", "fosil*", "jurasic*", "extincion*", "extint*", "prehistori*"],
    "cebolla": ["cebolla*"], "ascensor": ["ascensor*"], "plato": ["banquete*", "plato", "platos"], "olor": ["olor", "olores", "huele", "huelen", "apesta*"],
    "bacteria": ["bacteria*", "virus", "microbio*", "germen*", "infeccion*", "enfermedad*"],
    "pildora": ["medicamento*", "remedio*", "pastilla*", "vacuna*", "medico*", "medicina*", "hospital*"],
    "termometro": ["temperatura*", "grados", "calor", "fiebre", "caliente"],
    "hielo": ["frio", "hielo*", "congel*", "nieve", "glaciar*", "antartida"],
    "nube": ["lluvia*", "nube*", "clima", "tormenta*"],
    "volcan": ["volcan*", "erupcion*", "lava", "terremoto*"],
    # Curiosidades, animales y cosas
    "pulpo": ["pulpo*"],
    "tiburon": ["tiburon*"],
    "medusa": ["medusa*"],
    "langosta": ["langosta*"],
    "cangrejo": ["cangrejo*", "centolla*"],
    "caracol": ["caracol*", "concha*"],
    "almeja": ["almeja*", "molusco*"],
    "rata_topo": ["rata*", "roedor*"],
    "reloj_arena": ["envejec*", "vejez", "longevidad", "edad"],
    "vela": ["cumpleano*"],
    "pez": ["pez", "peces", "pesca*", "delfin*", "ballena*"],
    "gato": ["gato", "gatos", "felino*"],
    "perro": ["perro", "perros", "cachorro*", "mascota*"],
    "pajaro": ["pajaro*", "ave", "aves", "vuela", "volar", "alas"],
    "flamenco": ["flamenco*"],
    "huella": ["huella*", "animal", "animales", "especie*"],
    "cama": ["dormir", "duerme*", "dormia*", "dormido*", "sueno", "cama", "insomnio"],
    "zzz": ["cansancio", "cansado*", "despierto*", "vigilia", "bostez*"],
    "cafe": ["cafe", "cafeina", "desayuno*"],
    "mosquito": ["mosquito*"],
    "chicle": ["chicle*"],
    "uvas": ["uva*", "racimo*"], "ventilador": ["ventilador*"],
    "bombon": ["chocolate*", "bombon*"], "examen": ["examen*"], "gallina": ["gallina*", "gallinero*"], "ojotas": ["ojota*", "playa*"],
    "disco": ["disco", "discos", "melodia*"],
    "nota_musical": ["musica*", "cancion*", "tango*", "canta*", "sonido*", "ritmo"],
    "camara": ["foto", "fotos", "fotografi*", "camara*", "pelicula*", "cine"],
    "regalo": ["regalo*", "navidad*", "sorpresa*"],
    "dado": ["azar", "suerte", "probabilidad*", "juego", "juegos", "apuesta*"],
    "diamante": ["diamante*", "oro", "joya*", "valioso*", "piedra*"],
    "zapatilla": ["correr", "corre", "camina*", "pasos", "maraton*", "deporte*"],
    "avion": ["avion*", "vuelo*", "viaj*", "aeropuerto*"],
    "pulgar": ["exito*", "logro*"],
    "exclamacion": ["increible*", "imposible", "peligro*", "cuidado"],
    # Íconos de base de Iconos.jsx (también se pueden usar como stickers)
    "cerebro": ["cerebro*", "mente", "mentes", "neurona*", "pensar", "piensa*", "memoria*", "psicolog*"],
    "reloj": ["hora", "horas", "minuto", "minutos", "segundos", "tiempo", "reloj*"],
    "cohete": ["cohete*", "nasa", "astronauta*", "espacio"],
    "planeta": ["planeta*", "marte", "jupiter", "saturno"],
    "luna": ["luna", "noche", "noches", "nocturn*"],
    "sol": ["sol", "solar", "verano"],
    "libro": ["libro*", "leer", "lectura*", "escuela*", "estudiar", "alumno*"],
    "telefono": ["celular*", "telefono*", "internet", "redes", "app", "apps"],
    "corazon": ["corazon*", "amor", "sangre"],
    "fuego": ["fuego*", "incendio*", "llamas", "quema*"],
    "gota": ["agua", "gota*", "rio", "rios"],
    "arbol": ["arbol*", "bosque*", "selva*", "planta*"],
    "auto": ["auto", "autos", "coche*", "tren*", "transito"],
    "casa": ["casa", "casas", "hogar*", "vivienda*", "alquiler*"],
    "fabrica": ["fabrica*", "industria*", "produccion"],
    "pan": ["pan", "comida*", "comer", "comemos", "alimento*", "hambre"],
    "trofeo": ["record", "records", "campeon*", "premio*", "gano", "ganar", "ganador*"],
    "ojo": ["ojos", "vista", "mirar", "mirada"],
    "personas": ["gente", "personas", "poblacion*", "habitantes", "familia*"],
    "balanza": ["justicia", "juicio*", "juez*", "equilibrio"],
    "rayo": ["electricidad", "electric*", "rayo*", "luz"],
    "lupa": ["descubr*", "investigacion*", "pista*", "secreto*", "misterio*"],
}

OCUPADAS = {"barras", "linea", "iconos", "comparacion", "linea_tiempo", "lista", "cita", "escena3d", "cierre"}


def norm(w):
    w = unicodedata.normalize("NFD", str(w).lower())
    w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9ñ]", "", w)


def _indice():
    exactas, prefijos = {}, []
    for ilu, pals in DICC.items():
        for p in pals:
            if p.endswith("*"):
                prefijos.append((norm(p[:-1]), ilu))
            else:
                exactas.setdefault(norm(p), ilu)
    prefijos.sort(key=lambda x: -len(x[0]))
    return exactas, prefijos


EXACTAS, PREFIJOS = _indice()


def ilustracion_de(palabra):
    w = norm(palabra)
    if len(w) < 2:
        return None
    if w in EXACTAS:
        return EXACTAS[w]
    for pre, ilu in PREFIJOS:
        if len(pre) >= 3 and w.startswith(pre):
            return ilu
    return None


def asignar(sb):
    if sb.get("ilustraciones") is False:
        return 0
    vertical = sb.get("formato") == "9:16"
    por_escena = 1 if vertical else 2
    max_usos = 1 if vertical else 3
    usos, recientes, seguidas, puestas = {}, [], 0, 0
    for i, s in enumerate(sb.get("escenas", [])):
        if s.get("stickers_auto"):
            s.pop("stickers", None)
            s.pop("stickers_auto", None)
        nuevos = []
        if "stickers" in s:  # elegidos por el Guionista: se respetan
            nuevos = [x if isinstance(x, str) else x.get("n") for x in s["stickers"]]
            seguidas = 0
        elif i > 0 and s.get("tipo") not in OCUPADAS and len(s.get("iconos") or []) < 2 and seguidas < 2:
            propios = set((s.get("iconos") or []) + [s.get("objeto"), s.get("objeto_grande")])
            elegidos = []
            toks = re.sub(r"[*]", "", s.get("narracion", "")).split()
            for j, pal in enumerate(toks):
                # Nombres propios de varias palabras ("Banco Mundial", "Organización Mundial") no son el concepto.
                if pal[:1].isupper() and j > 0 and not toks[j - 1].endswith((".", "?", "!", ":")) and (
                        toks[j - 1][:1].isupper() or (j + 1 < len(toks) and toks[j + 1][:1].isupper())):
                    continue
                ilu = ilustracion_de(pal)
                if not ilu or ilu in propios or ilu in [e["n"] for e in elegidos]:
                    continue
                if ilu in sum(recientes[-4:], []) or usos.get(ilu, 0) >= max_usos:
                    continue
                elegidos.append({"n": ilu, "en": pal.strip(".,;:¿?¡!\"'()")})
                if len(elegidos) >= por_escena:
                    break
            if elegidos:
                s["stickers"], s["stickers_auto"] = elegidos, True
                nuevos = [e["n"] for e in elegidos]
                puestas += len(elegidos)
                seguidas += 1
            else:
                seguidas = 0
        else:
            seguidas = 0
        for n in nuevos:
            usos[n] = usos.get(n, 0) + 1
        recientes.append(nuevos)
    return puestas


def main():
    p = Path(sys.argv[1])
    sb = json.loads(p.read_text())
    n = asignar(sb)
    con = sum(1 for s in sb["escenas"] if s.get("stickers"))
    distintas = {x if isinstance(x, str) else x.get("n") for s in sb["escenas"] for x in s.get("stickers", [])}
    print(f"ilustraciones {sb.get('id')}: {n} automáticas, {con}/{len(sb['escenas'])} escenas con stickers, {len(distintas)} dibujos distintos")
    if "--seco" not in sys.argv:
        p.write_text(json.dumps(sb, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
