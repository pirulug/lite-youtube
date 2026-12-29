[![npm version](https://badge.fury.io/js/@pirulug%2Flite-youtube.svg)](https://badge.fury.io/js/@pirulug%2Flite-youtube) ![min+gzip](https://img.shields.io/badge/min%2Bgzip-2.2kb-blue) ![min+br](https://img.shields.io/badge/min%2Bbr-1.7kb-blue) [![](https://data.jsdelivr.com/v1/package/npm/@pirulug/lite-youtube/badge)](https://www.jsdelivr.com/package/npm/@pirulug/lite-youtube)

[English](./README.md) | Español

# `<lite-youtube>`

> Un Web Component ligero, sin dependencias y encapsulado con Shadow DOM para cargar videos embebidos de YouTube mucho más rápido. Escrito en TypeScript moderno y ES2024.

## Características

- Sin dependencias en tiempo de ejecución — Web Component nativo con Shadow DOM
- Diseño responsive 16:9 con relación de aspecto personalizable (`--lite-youtube-aspect-ratio`)
- Accesible por teclado y lectores de pantalla mediante `videotitle` y `videoplay`
- Etiqueta de reproducción traducible con `videoplay`
- Inicio en un segundo específico con `videoStartAt`
- Carga automática del iframe al entrar en pantalla mediante Intersection Observer (`autoload`)
- Pausa automática al salir de pantalla (`autopause`)
- Miniatura en WebP con respaldo automático a JPEG y `hqdefault` ante errores 404
- Modo de privacidad mejorada con `youtube-nocookie.com` (`nocookie`)
- Soporte para listas de reproducción (`playlistid`) con carga automática de miniatura vía oEmbed
- Control de carga diferida o inmediata del póster con `posterloading`
- Modo experimental para YouTube Shorts en móviles con `short` ([video de ejemplo](https://www.youtube.com/watch?v=aw7CRQTuRfo))
- Soporte para `nonce` de CSP 2/3 mediante `window.liteYouTubeNonce`
- Slot nombrado `image` para usar una imagen de portada personalizada
- Botón de reproducción personalizable con `::part(playButton)` y opción sin sombra (`--lite-youtube-frame-shadow-visible`)
- Inyección automática de `<noscript>` para SEO (desactivable con `disablenoscript`)
- Limpieza automática de eventos y observers al desmontar el elemento (`AbortController`)

## Instalación

Instala el paquete con npm:

```sh
npm install @pirulug/lite-youtube
```

Impórtalo en tu proyecto:

```js
import '@pirulug/lite-youtube';
```

O importa la clase y los tipos de TypeScript:

```ts
import { LiteYTEmbed, type PosterQuality } from '@pirulug/lite-youtube';
```

### CDN

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@pirulug/lite-youtube@0.0.1/dist/lite-youtube.js"></script>
```

## Uso básico

```html
<lite-youtube videoid="guJLfqTFfIw"></lite-youtube>
```

### Con enlace de respaldo (fallback)

El enlace alternativo se muestra antes de inicializar el componente, si JavaScript está deshabilitado o si el navegador no soporta Web Components:

```html
<lite-youtube videoid="guJLfqTFfIw">
  <a class="lite-youtube-fallback" href="https://www.youtube.com/watch?v=guJLfqTFfIw">
    Ver en YouTube
  </a>
</lite-youtube>
```

```css
.lite-youtube-fallback {
  aspect-ratio: 16 / 9;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 1em;
  padding: 1em;
  background-color: #000;
  color: #fff;
  text-decoration: none;
}

.lite-youtube-fallback::before {
  display: block;
  content: '';
  border: solid transparent;
  border-width: 2em 0 2em 3em;
  border-left-color: red;
}

.lite-youtube-fallback:hover::before {
  border-left-color: #fff;
}

.lite-youtube-fallback:focus {
  outline: 2px solid red;
}
```

### Listas de reproducción (Playlist)

```html
<lite-youtube
  videoid="VLrYOji75Vc"
  playlistid="PL-G5r6j4GptH5JTveoLTVqpp7w2oc27Q9"
></lite-youtube>
```

También puedes omitir `videoid` para obtener la miniatura de la lista automáticamente usando la API oEmbed de YouTube:

```html
<lite-youtube
  playlistid="PL-G5r6j4GptH5JTveoLTVqpp7w2oc27Q9"
  videotitle="Mi lista de reproducción"
></lite-youtube>
```

### Título e idioma

```html
<lite-youtube
  videoplay="Reproducir"
  videotitle="Título de mi video"
  videoid="guJLfqTFfIw"
></lite-youtube>
```

### Tiempo de inicio y calidad de miniatura

```html
<lite-youtube
  videoid="guJLfqTFfIw"
  videoStartAt="5"
  posterquality="maxresdefault"
></lite-youtube>
```

### Carga automática y pausa automática

```html
<lite-youtube videoid="guJLfqTFfIw" autoload></lite-youtube>
<lite-youtube videoid="VLrYOji75Vc" autopause></lite-youtube>
```

### Imagen de portada personalizada (Slot)

```html
<lite-youtube videoid="guJLfqTFfIw">
  <img slot="image" src="mi-portada.jpg" alt="Portada personalizada">
</lite-youtube>
```

### YouTube Shorts (Móvil)

```html
<lite-youtube videoid="vMImN9gghao" short></lite-youtube>
```

### Estilos personalizados

```css
lite-youtube {
  --lite-youtube-aspect-ratio: 2 / 3;
  --lite-youtube-frame-shadow-visible: no;
}

lite-youtube::part(playButton) {
  /* Estilos personalizados para el botón de play */
}
```

### Desactivar inyección `<noscript>`

```html
<lite-youtube videoid="VLrYOji75Vc" disablenoscript></lite-youtube>
```

### Parámetros del reproductor de YouTube

Puedes pasar cualquier parámetro de [YouTube Embedded Player Parameters](https://developers.google.com/youtube/player_parameters) usando `params`:

> Nota: `autoplay` es gestionado internamente por el componente; consulta [esta referencia](https://github.com/justinribeiro/lite-youtube/issues/66#issuecomment-1182110925) para más detalles.

```html
<lite-youtube
  videoid="guJLfqTFfIw"
  params="controls=0&enablejsapi=1"
></lite-youtube>
```

## Atributos

| Nombre | Descripción | Valor por defecto |
| --- | --- | --- |
| `videoid` | ID del video de YouTube | `""` |
| `playlistid` | ID de la lista de reproducción de YouTube | `""` |
| `videotitle` | Título accesible del video | `"Video"` |
| `videoplay` | Etiqueta accesible del botón de reproducir (para traducción) | `"Play"` |
| `videoStartAt` | Segundo en el que inicia el video | `"0"` |
| `posterquality` | Calidad de la miniatura (`maxresdefault`, `sddefault`, `mqdefault`, `hqdefault`) | `"hqdefault"` |
| `posterloading` | Atributo `loading` de la imagen (`lazy` o `eager`) | `"lazy"` |
| `nocookie` | Usa `youtube-nocookie.com` para el iframe | `false` |
| `autoload` | Carga el iframe automáticamente al entrar en pantalla | `false` |
| `autopause` | Pausa el video automáticamente al salir de pantalla | `false` |
| `short` | Activa la experiencia 9:16 para YouTube Shorts en móviles | `false` |
| `disablenoscript` | Desactiva la inyección de `<noscript>` para SEO | `false` |
| `params` | Parámetros adicionales de la URL del reproductor de YouTube | `""` |

## Variables CSS y Parts

| Propiedad / Part | Descripción | Valor por defecto |
| --- | --- | --- |
| `--lite-youtube-aspect-ratio` | Relación de aspecto del contenedor | `16 / 9` |
| `--lite-youtube-aspect-ratio-short` | Relación de aspecto en móvil con `short` | `9 / 16` |
| `--lite-youtube-frame-shadow-visible` | Usa `no` para quitar la sombra superior | `yes` |
| `::part(playButton)` | Expone el elemento `<button>` de play para estilizarlo | — |

## Eventos

| Evento | Descripción | Detalle |
| --- | --- | --- |
| `liteYoutubeIframeLoaded` | Se dispara cuando se inyecta el iframe de YouTube | `{ videoId: string }` |

## Desarrollo

```sh
# Instalar dependencias
npm install

# Compilar TypeScript (src/ -> dist/)
npm run build

# Levantar el servidor de demos con recarga automática
npm run demo

# Compilar en modo watch y levantar demos al mismo tiempo
npm run start:watch

# Formatear y revisar código
npm run format
npm run lint

# Ejecutar pruebas con cobertura
npm test
```

## Autoría y licencia

Mantenido por **pirulug**. Licencia MIT.
