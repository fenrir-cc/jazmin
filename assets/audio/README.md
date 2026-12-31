# Audio personalizado (opcional)

Por defecto, la experiencia reproduce una melodía instrumental suave generada con **Web Audio API** (piano cálido y acordes ambientales) — funciona de inmediato, sin descargas ni errores de carga.

Si deseas usar tu propia canción en MP3:

1. Coloca tu archivo aquí con el nombre:
   ```text
   assets/audio/music.mp3
   ```
2. Abre `js/animations.js` y cambia la línea:
   ```js
   const CUSTOM_AUDIO_SRC = null;
   ```
   por:
   ```js
   const CUSTOM_AUDIO_SRC = "assets/audio/music.mp3";
   ```

> Recomendación: utiliza un archivo MP3 instrumental ligero (1–4 MB, 128 kbps) para que cargue rápido desde WhatsApp y datos móviles.
