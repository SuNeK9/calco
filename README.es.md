<p align="right"><a href="README.md">English</a></p>

# Calco

**Calca la guitarra de cualquier canción.** Busca una canción y Calco separa la guitarra, busca el ampli, la caja y los ajustes que más se acercan y te deja tocar con ellos, todo en el navegador.

### [Abrir Calco](https://leofdezzz.github.io/calco/)

![Calco con la canción de demostración, alternando entre el disco y el equipo](docs/demo.gif)

## Qué hace

1. **Acepta cualquier canción.** Búscala por nombre, ábrela en YouTube y Calco escucha esa pestaña 30 segundos (en Chrome o Edge). También puedes usar un archivo tuyo.
2. **Separa la guitarra.** Encuadras entre 8 y 45 segundos y [Demucs](https://github.com/facebookresearch/demucs) la extrae en tu propio ordenador.
3. **Busca el equipo.** La compara con 22 amplis reales, capturados por [TONE3000](https://www.tone3000.com) y [VoLum](https://github.com/guitarlum/VoLum) con [Neural Amp Modeler](https://www.neuralampmodeler.com/) A2, a siete ganancias y con cuatro cajas. Si el disco lleva un delay, encuentra su tiempo y su nivel.
4. **Apunta los ajustes.** Ganancia, cinco bandas de EQ y caja, marcados a rotulador como en una hoja de estudio. Puedes copiarlos como texto o descargar la captura y un IR con el EQ dentro, listos para el plugin de NAM.
5. **Te deja tocarlo.** Conecta la guitarra o usa uno de los seis riffs, y alterna entre el disco y tu equipo al mismo volumen.

**Compártelo.** Copia un enlace que abre tu sonido listo para tocar, o añádelo a la biblioteca de la portada. El enlace lleva el título y los mandos, nunca audio.

También puedes añadir cualquier archivo `.nam` y Calco lo comparará con los demás. No hay servidor ni cuentas: el audio no sale de tu ordenador; solo se envía al buscador de Apple el texto que escribes.

## ¿Cuánto se acerca?

Con riffs que el sistema no había visto, tocados por amplis conocidos con ganancia, caja y EQ al azar:

| | Acierta el ampli a la primera | Entre los tres primeros | Por azar |
| --- | --- | --- | --- |
| Guitarra sola (592 casos) | 28 % | 54 % | 5 % / 14 % |
| Guitarra extraída de una mezcla (51 casos) | 24 % | 41 % | 5 % / 14 % |

En esas mezclas, el equipo sugerido quedó a 3,3 dB del espectro original; un ampli fijo para todo, a 5,7 dB. Son mezclas hechas para la prueba: nadie lo ha comparado aún de oído con canciones reales.

Es un punto de partida, no una identificación exacta: prueba los tres amplis y ajusta la ganancia de oído, porque se desvía 7 dB de media. El delay es el único efecto que detecta, y dos guitarras a la vez cuentan como una.

## Atajos de teclado

<kbd>Espacio</kbd> inicia o detiene la reproducción y <kbd>X</kbd> alterna entre el disco y tu equipo. Para devolver un mando a su marca roja, haz doble clic en él o pulsa <kbd>Supr</kbd> (<kbd>Delete</kbd>) cuando tenga el foco.

## Ejecutarlo

Necesita Node 24 o posterior.

```sh
git clone https://github.com/leofdezzz/calco
cd calco
npm install
npm run dev
```

El [README en inglés](README.md) explica el funcionamiento interno, la clave opcional de TONE3000 y cómo colaborar. Licencia MIT; créditos en [THIRD_PARTY.md](THIRD_PARTY.md).
