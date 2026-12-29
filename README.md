[![npm version](https://badge.fury.io/js/@pirulug%2Flite-youtube.svg)](https://badge.fury.io/js/@pirulug%2Flite-youtube) ![min+gzip](https://img.shields.io/badge/min%2Bgzip-2.2kb-blue) ![min+br](https://img.shields.io/badge/min%2Bbr-1.7kb-blue) [![](https://data.jsdelivr.com/v1/package/npm/@pirulug/lite-youtube/badge)](https://www.jsdelivr.com/package/npm/@pirulug/lite-youtube)

English | [Español](./README.es.md)

# `<lite-youtube>`

> A lightweight, zero-dependency Shadow DOM Web Component that renders YouTube embeds faster. Built with modern TypeScript and ES2024.

## Features

- Zero runtime dependencies — vanilla Web Component with Shadow DOM encapsulation
- Responsive 16:9 layout with customizable aspect ratio (`--lite-youtube-aspect-ratio`)
- Keyboard accessible with ARIA labels via `videotitle` and `videoplay`
- Locale-ready play label via `videoplay`
- Start playback at a specific timestamp with `videoStartAt`
- Automatic iframe loading via Intersection Observer with `autoload`
- Auto-pause when scrolled out of view with `autopause`
- WebP poster thumbnail with JPEG and 404 (`hqdefault`) fallback
- Privacy-enhanced embeds via `youtube-nocookie.com` (`nocookie`)
- Playlist support (`playlistid`) with automatic oEmbed thumbnail lookup
- Lazy or eager poster loading via `posterloading`
- Experimental YouTube Shorts mobile experience via `short` ([example video](https://www.youtube.com/watch?v=aw7CRQTuRfo))
- CSP 2/3 nonce support via `window.liteYouTubeNonce`
- Named `image` slot for custom poster overrides
- Customizable play button via `::part(playButton)` and optional flat look via `--lite-youtube-frame-shadow-visible`
- Automatic `<noscript>` injection for SEO (disable with `disablenoscript`)
- Automatic listener and observer cleanup on disconnect (`AbortController`)

## Installation

Install with npm:

```sh
npm install @pirulug/lite-youtube
```

Import into your project:

```js
import '@pirulug/lite-youtube';
```

Or import the class and TypeScript types:

```ts
import { LiteYTEmbed, type PosterQuality } from '@pirulug/lite-youtube';
```

### CDN

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@pirulug/lite-youtube@0.0.1/dist/lite-youtube.js"></script>
```

## Basic Usage

```html
<lite-youtube videoid="guJLfqTFfIw"></lite-youtube>
```

### With Fallback Link

A fallback link is displayed before initialization, when JavaScript is disabled, or if Web Components are unsupported:

```html
<lite-youtube videoid="guJLfqTFfIw">
  <a class="lite-youtube-fallback" href="https://www.youtube.com/watch?v=guJLfqTFfIw">
    Watch on YouTube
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

### Playlist Usage

```html
<lite-youtube
  videoid="VLrYOji75Vc"
  playlistid="PL-G5r6j4GptH5JTveoLTVqpp7w2oc27Q9"
></lite-youtube>
```

You can also omit `videoid` to automatically fetch the playlist thumbnail via YouTube's oEmbed API:

```html
<lite-youtube
  playlistid="PL-G5r6j4GptH5JTveoLTVqpp7w2oc27Q9"
  videotitle="My Playlist"
></lite-youtube>
```

### Video Title & Locale

```html
<lite-youtube
  videoplay="Mirar"
  videotitle="Mis hijos se burlan de mi español"
  videoid="guJLfqTFfIw"
></lite-youtube>
```

### Start Time & Poster Quality

```html
<lite-youtube
  videoid="guJLfqTFfIw"
  videoStartAt="5"
  posterquality="maxresdefault"
></lite-youtube>
```

### AutoLoad & AutoPause

```html
<lite-youtube videoid="guJLfqTFfIw" autoload></lite-youtube>
<lite-youtube videoid="VLrYOji75Vc" autopause></lite-youtube>
```

### Custom Poster Image (Slot)

```html
<lite-youtube videoid="guJLfqTFfIw">
  <img slot="image" src="my-poster-override.jpg" alt="Custom poster">
</lite-youtube>
```

### YouTube Shorts (Mobile)

```html
<lite-youtube videoid="vMImN9gghao" short></lite-youtube>
```

### Custom Styling

```css
lite-youtube {
  --lite-youtube-aspect-ratio: 2 / 3;
  --lite-youtube-frame-shadow-visible: no;
}

lite-youtube::part(playButton) {
  /* Custom play button styles */
}
```

### Disable `<noscript>` Injection

```html
<lite-youtube videoid="VLrYOji75Vc" disablenoscript></lite-youtube>
```

### YouTube Query Parameters

Pass any [YouTube Embedded Player Parameters](https://developers.google.com/youtube/player_parameters) via `params`:

> Note: `autoplay` is managed internally by the component; see [this discussion](https://github.com/justinribeiro/lite-youtube/issues/66#issuecomment-1182110925) for details.

```html
<lite-youtube
  videoid="guJLfqTFfIw"
  params="controls=0&enablejsapi=1"
></lite-youtube>
```

## Attributes

| Name | Description | Default |
| --- | --- | --- |
| `videoid` | The YouTube video ID | `""` |
| `playlistid` | The YouTube playlist ID | `""` |
| `videotitle` | Accessible title of the video | `"Video"` |
| `videoplay` | Accessible label for the play button (for localization) | `"Play"` |
| `videoStartAt` | Start playback time in seconds | `"0"` |
| `posterquality` | Thumbnail quality (`maxresdefault`, `sddefault`, `mqdefault`, `hqdefault`) | `"hqdefault"` |
| `posterloading` | Poster `<img>` `loading` attribute (`lazy` or `eager`) | `"lazy"` |
| `nocookie` | Use `youtube-nocookie.com` as the embed host | `false` |
| `autoload` | Load iframe automatically when scrolled into view | `false` |
| `autopause` | Pause video automatically when scrolled out of view | `false` |
| `short` | Enable 9:16 YouTube Shorts mobile interaction | `false` |
| `disablenoscript` | Disable `<noscript>` SEO injection in light DOM | `false` |
| `params` | Additional YouTube embed query parameters | `""` |

## CSS Custom Properties & Parts

| Property / Part | Description | Default |
| --- | --- | --- |
| `--lite-youtube-aspect-ratio` | Aspect ratio of the video container | `16 / 9` |
| `--lite-youtube-aspect-ratio-short` | Aspect ratio on mobile when `short` is set | `9 / 16` |
| `--lite-youtube-frame-shadow-visible` | Set to `no` to remove the top gradient shadow | `yes` |
| `::part(playButton)` | Exposes the play `<button>` element for styling | — |

## Events

| Event Name | Description | Detail |
| --- | --- | --- |
| `liteYoutubeIframeLoaded` | Fired when the YouTube iframe is injected | `{ videoId: string }` |

## Development

```sh
# Install dependencies
npm install

# Compile TypeScript (src/ -> dist/)
npm run build

# Start the demo server with live reload
npm run demo

# Watch TypeScript and demo server simultaneously
npm run start:watch

# Format and lint
npm run format
npm run lint

# Run tests with coverage
npm test
```

## Author & License

Maintained by **pirulug**. Licensed under the MIT License.
