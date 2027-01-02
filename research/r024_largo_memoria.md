# r024 · Largo L011 «¿Por qué tu memoria te miente?» (I009, cat. C) · fuentes y escaleta

Para el jueves 07/01 18:00 (orden C008). Pedido antes del 05/01 18:00. Tope 10:00; apuntar a 9:00 (unas 72 escenas, ~7.400 caracteres con Luca). Motor 2D en 16:9, estilo cine, un tema por capítulo.
Por qué esta idea: es explicativa, le pasa a todo el mundo y se puede probar mientras se mira. L010 es D; C no tiene largo desde L007 (G) y L008.

## Datos (páginas abiertas el 01/01/2027)
| Dato | Fuente | Límite que hay que decir |
|---|---|---|
| Lista caramelo, ácido, azúcar, amargo, rico, sabor, diente → muchos «recuerdan» *dulce*, que no estaba; hasta ~80 % de reconocimiento falso | Schacter y otros 2011, PMC3183109 (cita a Roediger y McDermott) | es el tope reportado en laboratorio, no siempre |
| Choque en video: «se estrellaron» 40,8 mph contra «se tocaron» 31,8 (≈ 66 y 51 km/h); N = 45 | Simply Psychology, Loftus y Palmer 1974 | estudiantes mirando videos |
| Una semana después vieron vidrios rotos que no había: 32 % contra 14 % (50 por grupo) | ídem | el grupo sin pregunta: 12 % |
| Perdido en el shopping: 25 % de 24 (1995); réplica 35 % de 123 (2023) | University College Cork / Memory 31(6) | OBLIGATORIO: reanálisis de UCL 2025: ninguno fue un recuerdo enteramente falso y cerca de la mitad se había perdido de verdad |
| Challenger: 11 de 40 cambiaron TODAS las respuestas; seguían muy seguros | The MIT Press Reader (Neisser y Harsch, 1992) | grupo chico |
| 11-S: consistencia 63 % al año; después casi no cambia en 10 años; la confianza sigue alta; los errores se repiten más de lo que se corrigen | Hirst y otros 2009 (PMC2925254) y 2015 | muestra no representativa |
| Efecto Mandela visual: 7 de 40 imágenes; réplica con 389 personas, mismas 7 + 1 | Prasad y Bainbridge 2022 vía UChicago; Clearer Thinking 2024 | nadie sabe todavía la causa |
| 55 % cree que un logo de ropa tiene un cuerno que nunca tuvo (YouGov 2022) | MIT Technology Review, 30/10/2025 | NO dibujar ni nombrar la marca ni personajes (regla 7) |
| 375 condenas anuladas por ADN en EE. UU. (1989–2020): 69 % con error de testigo | Innocence Project | no es el 69 % de todas las condenas |
| Reconsolidación: recordar vuelve frágil el recuerdo por un rato | Nader 2015, PMC4588064 | demostrado en RATAS (2000); en personas la evidencia es limitada |
| Para qué sirve: la misma maquinaria arma el futuro | Schacter 2011 | es una hipótesis; no se sabe si es adaptación o efecto secundario |

## Escaleta (segundo 1 sin introducción)
0. **Prueba en vivo (0:00–0:35):** siete palabras en pantalla. «Guardalas. Al final te pregunto por una». Gancho: «En los próximos segundos te voy a hacer recordar algo que no pasó».
1. **Un verbo choca autos (0:35–1:50):** Loftus y Palmer, los vidrios que no existían.
2. **El día que nadie olvida (1:50–3:10):** Challenger: 11 de 40. 11-S: 63 %. Seguridad ≠ exactitud.
3. **Perdido en el shopping (3:10–4:30):** 25 %, 35 % y el giro: la crítica de 2025. Interrupción de expectativa: el experimento famoso también se recordó mal.
4. **Todos se equivocan igual (4:30–5:30):** 7 de 40 imágenes, 389 personas. Ejemplos genéricos dibujados por nosotros.
5. **Cuando cuesta años (5:30–6:30):** 375 casos, 69 %. Tono serio, sin chistes.
6. **¿Por qué está hecha así? (6:30–8:00):** no es un video, es una receta que se cocina de nuevo; ratas de 2000; el futuro.
7. **Resultado de la prueba (8:00–8:50):** ¿estaba «dulce»? No.
8. **Qué hacer (8:50–9:20):** escribirlo el mismo día; preguntar sin sugerir. Cierre: «¿Qué recuerdo de familia nadie cuenta igual?».

Ganchos candidatos: (a) «Vas a recordar algo que nunca pasó, y va a ser en este video.» (b) «Once de cuarenta cambiaron toda su historia y juraban que era verdad.» (c) «Un solo verbo puede romper un vidrio en tu memoria.» (d) «Tu recuerdo más seguro puede ser falso.»

## Estado (01/01)
Borrador completo en `media/L011/storyboard.json`: 78 escenas, unos 6.200 caracteres, 7:10 estimados. Falta: `meta.json` (ganchos evaluados, descripción con fuentes y capítulos), `GUION OK`, dibujos propios que pide el storyboard (`cabeza_recuerdo, vidrio_roto, choque_autos, choque_suave, tele_cohete, hoja_escribe, disco_repite, pez_crece, nene_perdido, rompecabezas, tres_cuadros, olla_recuerdo, rata_recuerdo, cemento_huella`, van en `motor2d/web/animados_c.js`), portada, voz de Luca (unos 4.500 créditos según la relación de L010) y pedido el 04/01.
Otra fuente abierta: Loftus 1997, https://web-archive.southampton.ac.uk/cogprints.org/597/1/199802007.html (3 historias verdaderas y 1 falsa; 24 personas; 25 % al final).


## Estado (02/01)
Guion cerrado (GUION OK), `meta.json` con MINIATURA OK, 14 dibujos en `motor2d/web/animados_d.js`, 78 tomas de Luca en `voz_el` (423 s; unos 7:30 montado). Corregido: los vidrios rotos son de un segundo grupo de estudiantes, no de los mismos 45. FALTA el 03/01: 2 imágenes de portada (16:9 y 9:16, `portadas/L011`; idea: foto instantánea que cambia), mirarlas, subir el pedido, y reemplazar la línea CAPITULOS de la descripción con los tiempos reales antes de subirlo a YouTube.
