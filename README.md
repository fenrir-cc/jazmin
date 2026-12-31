# JAZMIN — Siguiente nivel desbloqueado ✨

Experiencia web interactiva (SPA mobile-first) diseñada para celebrar con **Jazmin** el cierre de su carrera académica y su internado de un año en **Obstetricia** (manteniendo la **titulación profesional** como su próximo gran desafío), junto con una felicitación cinematográfica de **Año Nuevo 2027**.

---

## Estructura del proyecto

```text
/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── animations.js    # Partículas, fuegos artificiales, GSAP y motor de audio
│   ├── games.js         # Mini examen interactivo + tarjetas de predicciones 2027
│   └── main.js          # Navegación SPA, progreso, compartir y eventos
├── assets/
│   ├── images/
│   │   ├── obstetricia-illustration.jpg
│   │   └── og-cover.jpg
│   └── audio/
│       └── README.md    # Instrucciones para agregar música MP3 propia
└── README.md
```

## Escenas incluidas

1. **Bienvenida**: Entrada misteriosa con partículas doradas y revelación progresiva.
2. **Expediente Especial**: Ficha profesional de Jazmin con progreso animado e insignia *¡Nivel desbloqueado!* (Etapa 3: Titulación profesional → *Próximo desafío*).
3. **Mini Examen de Jazmin**: Cuestionario recreativo de 5 preguntas (sin consejos médicos) con feedback divertido, puntuación y pantalla de resultado.
4. **Diagnóstico Especial**: Informe ficticio con síntomas, tratamiento recomendado y observación final.
5. **Reconocimiento Personal**: Ilustración minimalista dorada de madre y bebé con carta progresiva.
6. **Predicciones 2027**: Tres tarjetas interactivas con giro 3D.
7. **Gran Final — Año Nuevo 2027**: Fuegos artificiales dorados interactivos en Canvas (tocar el cielo lanza más destellos).
8. **Mensaje Final con Indirecta**: Cierre minimalista con brillo dorado en la posdata, botón de respuesta por WhatsApp, copiar enlace y reinicio.

---

## Cómo probarlo localmente

Al ser un sitio estático puro (HTML, CSS y JS), puedes abrir `index.html` directamente o levantar un servidor local (recomendado):

```bash
# Opción 1: Python
python -m http.server 8080

# Opción 2: Node.js
npx serve .
```

Luego visita `http://localhost:8080`.

---

## Cómo agregar tu propia música MP3

La app incluye una melodía instrumental suave generada con Web Audio API (sin depender de archivos externos y siempre activada solo tras interacción del usuario).  
Si prefieres usar tu propia pista:

1. Guarda tu archivo en `assets/audio/music.mp3`.
2. En `js/animations.js`, cambia `CUSTOM_AUDIO_SRC = null;` por:
   ```js
   const CUSTOM_AUDIO_SRC = "assets/audio/music.mp3";
   ```

---

## Cómo compartir por WhatsApp (vista previa perfecta)

Para que **WhatsApp** muestre la miniatura de portada (`og-cover.jpg`) al enviar el enlace, publica primero la web con HTTPS y luego reemplaza en `index.html` la ruta relativa de `og:image` y `twitter:image` por tu **URL pública completa**:

```html
<meta property="og:image" content="https://TU-USUARIO.github.io/TU-REPO/assets/images/og-cover.jpg" />
<meta property="og:url" content="https://TU-USUARIO.github.io/TU-REPO/" />
<meta name="twitter:image" content="https://TU-USUARIO.github.io/TU-REPO/assets/images/og-cover.jpg" />
```

---

## Número de WhatsApp en el botón final

El botón **"Responder por WhatsApp"** de la escena final ya está configurado en `js/main.js` para abrir tu chat directo. Si algún día quieres cambiar el número o el mensaje, edita `wireShareAndImageFallback()` en `js/main.js`.

---

## Subir a GitHub y publicar

### 1. Subir este repositorio a GitHub
El repositorio local ya está inicializado en la rama `main` con el commit inicial y `.nojekyll` incluido. Solo crea un repositorio vacío en GitHub (por ejemplo `jazmin-2027`) y ejecuta:

```bash
git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
git push -u origin main
```

### 2. Activar GitHub Pages
1. Ve a **Settings → Pages** en tu repositorio.
2. En **Source**, elige la rama `main` y la carpeta `/ (root)`.
3. Guarda y espera unos minutos. Tu enlace quedará disponible en `https://TU-USUARIO.github.io/TU-REPO/`.
4. Para que la vista previa de WhatsApp muestre la portada (`og-cover.jpg`), actualiza `og:image` y `twitter:image` en `index.html` con esa URL completa, haz commit y `git push`.

### Opción alternativa: Render Static Site
1. Crea un nuevo **Static Site** en Render conectado a tu repositorio.
2. Deja **Build Command** vacío.
3. En **Publish Directory**, escribe `.` (la raíz del proyecto).
4. Haz clic en **Create Static Site**.

---

## Tecnologías

- HTML5 & CSS3 (variables CSS, animaciones GPU, diseño mobile-first con `safe-area-inset`)
- JavaScript ES6+
- [GSAP 3](https://gsap.com/)
- Canvas 2D (partículas doradas y fuegos artificiales)
- [Google Fonts](https://fonts.google.com/) (*Cormorant Garamond* y *Montserrat*)
- [Lucide Icons](https://lucide.dev/)
- Web Audio API (música instrumental ambiental + microsonidos UI)
