# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2026-12-29

### Added

- Initial release of `@pirulug/lite-youtube` Web Component (`<lite-youtube>`).
- Zero-dependency Shadow DOM component written in modern TypeScript and ES2024.
- Support for `videoid`, `playlistid` (with automatic YouTube oEmbed thumbnail lookup), `videotitle`, `videoplay`, `videoStartAt`, `posterquality`, `posterloading`, `nocookie`, `autoload`, `autopause`, `short`, `disablenoscript`, and `params`.
- Custom styling support via CSS custom properties (`--lite-youtube-aspect-ratio`, `--lite-youtube-aspect-ratio-short`, `--lite-youtube-frame-shadow-visible`), `::part(playButton)`, and named `image` slot.
- `liteYoutubeIframeLoaded` custom event and exported TypeScript types (`LiteYTEmbed`, `PosterQuality`, `ImageLoading`, `LiteYouTubeIframeLoadedDetail`).
- Automatic cleanup of event listeners and `IntersectionObserver` instances via `AbortController` and `disconnectedCallback()`.
- Clean `dist/` build output (`dist/lite-youtube.js` and `dist/lite-youtube.d.ts`), demo server script (`npm run demo`), and bilingual documentation (`README.md` and `README.es.md`).

[0.0.1]: https://github.com/pirulug/lite-youtube/releases/tag/v0.0.1
