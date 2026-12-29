export type PosterQuality =
  'maxresdefault' | 'sddefault' | 'mqdefault' | 'hqdefault' | (string & {});

export type ImageLoading = HTMLImageElement['loading'];

export interface LiteYouTubeIframeLoadedDetail {
  videoId: string;
}

export interface YouTubeOEmbedResponse {
  thumbnail_url?: string;
}

interface DomRefImg {
  fallback: HTMLImageElement;
  webp: HTMLSourceElement;
  jpeg: HTMLSourceElement;
}

const LITE_YOUTUBE_STYLES = /* css */ `
  :host {
    --aspect-ratio: var(--lite-youtube-aspect-ratio, 16 / 9);
    --aspect-ratio-short: var(--lite-youtube-aspect-ratio-short, 9 / 16);
    --frame-shadow-visible: var(--lite-youtube-frame-shadow-visible, yes);
    contain: content;
    display: block;
    position: relative;
    width: 100%;
    aspect-ratio: var(--aspect-ratio);
  }

  @media (max-width: 40em) {
    :host([short]) {
      aspect-ratio: var(--aspect-ratio-short);
    }
  }

  #frame,
  #fallbackPlaceholder,
  iframe {
    position: absolute;
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
  }

  #frame {
    cursor: pointer;
  }

  #fallbackPlaceholder,
  slot[name='image']::slotted(*) {
    object-fit: cover;
    width: 100%;
    height: 100%;
  }

  @container style(--frame-shadow-visible: yes) {
    #frame::before {
      content: '';
      display: block;
      position: absolute;
      top: 0;
      background-image: linear-gradient(180deg, #111 -20%, transparent 90%);
      height: 60px;
      width: 100%;
      z-index: 1;
    }
  }

  #playButton {
    width: 68px;
    height: 48px;
    background-color: transparent;
    background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 68 48"><path d="M66.52 7.74c-.78-2.93-2.49-5.41-5.42-6.19C55.79.13 34 0 34 0S12.21.13 6.9 1.55c-2.93.78-4.63 3.26-5.42 6.19C.06 13.05 0 24 0 24s.06 10.95 1.48 16.26c.78 2.93 2.49 5.41 5.42 6.19C12.21 47.87 34 48 34 48s21.79-.13 27.1-1.55c2.93-.78 4.64-3.26 5.42-6.19C67.94 34.95 68 24 68 24s-.06-10.95-1.48-16.26z" fill="red"/><path d="M45 24 27 14v20" fill="white"/></svg>');
    z-index: 1;
    border: 0;
    border-radius: inherit;
  }

  #playButton::before {
    content: '';
    border-style: solid;
    border-width: 11px 0 11px 19px;
    border-color: transparent transparent transparent #fff;
  }

  #playButton,
  #playButton::before {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate3d(-50%, -50%, 0);
    cursor: inherit;
  }

  /* Post-click styles */
  .activated {
    cursor: unset;
  }

  #frame.activated::before,
  #frame.activated > #playButton {
    display: none;
  }
`;

/**
 * The Shadow DOM / Intersection Observer version of Paul Irish's concept:
 * https://github.com/paulirish/lite-youtube-embed
 *
 * A lightweight YouTube embed. Still feels the same to the user, just
 * MUCH faster to initialize and paint.
 */
export class LiteYTEmbed extends HTMLElement {
  declare shadowRoot: ShadowRoot;

  private domRefFrame!: HTMLDivElement;

  private domRefImg!: DomRefImg;

  private domRefPlayButton!: HTMLButtonElement;

  private static isPreconnected = false;

  private isIframeLoaded = false;

  private isPlaylistThumbnailLoaded = false;

  private abortController?: AbortController;

  private loadObserver?: IntersectionObserver;

  private pauseObserver?: IntersectionObserver;

  static readonly observedAttributes = [
    'videoid',
    'playlistid',
    'videoplay',
    'videotitle',
  ] as const;

  constructor() {
    super();
    this.setupDom();
  }

  connectedCallback(): void {
    this.abortController?.abort();
    this.abortController = new AbortController();
    const { signal } = this.abortController;

    this.addEventListener(
      'pointerover',
      () => LiteYTEmbed.warmConnections(this),
      { once: true, signal },
    );

    this.addEventListener('click', () => this.addIframe(), { signal });
  }

  disconnectedCallback(): void {
    this.abortController?.abort();
    this.loadObserver?.disconnect();
    this.pauseObserver?.disconnect();
  }

  get videoId(): string {
    return encodeURIComponent(this.getAttribute('videoid') ?? '');
  }

  set videoId(id: string) {
    this.setAttribute('videoid', id);
  }

  get playlistId(): string {
    return encodeURIComponent(this.getAttribute('playlistid') ?? '');
  }

  set playlistId(id: string) {
    this.setAttribute('playlistid', id);
  }

  get videoTitle(): string {
    return this.getAttribute('videotitle') ?? 'Video';
  }

  set videoTitle(title: string) {
    this.setAttribute('videotitle', title);
  }

  get videoPlay(): string {
    return this.getAttribute('videoplay') ?? 'Play';
  }

  set videoPlay(name: string) {
    this.setAttribute('videoplay', name);
  }

  get videoStartAt(): string {
    return this.getAttribute('videoStartAt') ?? '0';
  }

  get autoLoad(): boolean {
    return this.hasAttribute('autoload');
  }

  get autoPause(): boolean {
    return this.hasAttribute('autopause');
  }

  get noCookie(): boolean {
    return this.hasAttribute('nocookie');
  }

  get posterQuality(): PosterQuality {
    return this.getAttribute('posterquality') ?? 'hqdefault';
  }

  set posterQuality(opts: PosterQuality) {
    this.setAttribute('posterquality', opts);
  }

  get posterLoading(): ImageLoading {
    return (this.getAttribute('posterloading') as ImageLoading) || 'lazy';
  }

  get params(): string {
    const customParams = this.getAttribute('params');
    return customParams
      ? `start=${this.videoStartAt}&${customParams}`
      : `start=${this.videoStartAt}`;
  }

  set params(opts: string) {
    this.setAttribute('params', opts);
  }

  get disableNoscript(): boolean {
    return this.hasAttribute('disablenoscript');
  }

  /**
   * Define our Shadow DOM for the component
   */
  private setupDom(): void {
    const shadowDom = this.attachShadow({ mode: 'open' });
    const nonce = window.liteYouTubeNonce
      ? `nonce="${window.liteYouTubeNonce}"`
      : '';

    shadowDom.innerHTML = `
      <style ${nonce}>${LITE_YOUTUBE_STYLES}</style>
      <div id="frame">
        <picture>
          <slot name="image">
            <source id="webpPlaceholder" type="image/webp">
            <source id="jpegPlaceholder" type="image/jpeg">
            <img id="fallbackPlaceholder" referrerpolicy="origin" loading="lazy">
          </slot>
        </picture>
        <button id="playButton" part="playButton"></button>
      </div>
    `;

    this.domRefFrame = shadowDom.querySelector<HTMLDivElement>('#frame')!;
    this.domRefImg = {
      fallback: shadowDom.querySelector<HTMLImageElement>(
        '#fallbackPlaceholder',
      )!,
      webp: shadowDom.querySelector<HTMLSourceElement>('#webpPlaceholder')!,
      jpeg: shadowDom.querySelector<HTMLSourceElement>('#jpegPlaceholder')!,
    };
    this.domRefPlayButton =
      shadowDom.querySelector<HTMLButtonElement>('#playButton')!;
  }

  /**
   * Parse our attributes and fire up placeholders
   */
  private setupComponent(): void {
    // If the named slot is not empty, save network requests and skip placeholder
    const imgSlot =
      this.shadowRoot.querySelector<HTMLSlotElement>('slot[name="image"]');
    if (!imgSlot || imgSlot.assignedNodes().length === 0) {
      this.initImagePlaceholder();
    }

    const label = `${this.videoPlay}: ${this.videoTitle}`;
    this.domRefPlayButton.setAttribute('aria-label', label);
    this.setAttribute('title', label);

    if (this.autoLoad || this.isYouTubeShort() || this.autoPause) {
      this.initIntersectionObserver();
    }

    if (!this.disableNoscript) {
      this.injectSearchNoScript();
    }
  }

  /**
   * Lifecycle method that listens for attribute changes
   */
  attributeChangedCallback(
    name: string,
    oldVal: string | null,
    newVal: string | null,
  ): void {
    if (oldVal !== newVal) {
      // Reset playlist thumbnail flag if playlistid changes to a different non-null value
      if (name === 'playlistid' && oldVal !== null) {
        this.isPlaylistThumbnailLoaded = false;
      }

      this.setupComponent();

      // If we have a previous iframe, remove it and reset the activated class
      if (this.domRefFrame.classList.contains('activated')) {
        this.domRefFrame.classList.remove('activated');
        this.shadowRoot.querySelector('iframe')?.remove();
        this.isIframeLoaded = false;
      }
    }
  }

  /**
   * Inject a <noscript> iframe into the light DOM for search indexing
   */
  private injectSearchNoScript(): void {
    const eleNoScript = document.createElement('noscript');
    this.prepend(eleNoScript);
    eleNoScript.innerHTML = this.generateIframe();
  }

  private generateIframe(isIntersectionObserver = false): string {
    let autoplay = isIntersectionObserver ? 0 : 1;
    // autopause needs postMessage() in the iframe, so enablejsapi must be on
    const autoPause = this.autoPause ? '&enablejsapi=1' : '';
    const wantsNoCookie = this.noCookie ? '-nocookie' : '';
    const embedTarget = this.playlistId
      ? `?listType=playlist&list=${this.playlistId}&`
      : `${this.videoId}?`;

    if (this.isYouTubeShort()) {
      this.params = `loop=1&mute=1&modestbranding=1&playsinline=1&rel=0&enablejsapi=1&playlist=${this.videoId}`;
      autoplay = 1;
    }

    return `
<iframe credentialless frameborder="0" title="${this.videoTitle}"
  referrerpolicy="strict-origin-when-cross-origin"
  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen
  src="https://www.youtube${wantsNoCookie}.com/embed/${embedTarget}autoplay=${autoplay}${autoPause}&${this.params}"
></iframe>`;
  }

  /**
   * Inject the iframe into the component body
   */
  private addIframe(isIntersectionObserver = false): void {
    if (this.isIframeLoaded) {
      return;
    }

    const iframeHTML = this.generateIframe(isIntersectionObserver);
    this.domRefFrame.insertAdjacentHTML('beforeend', iframeHTML);
    this.domRefFrame.classList.add('activated');
    this.isIframeLoaded = true;
    this.attemptShortAutoPlay();

    this.dispatchEvent(
      new CustomEvent<LiteYouTubeIframeLoadedDetail>(
        'liteYoutubeIframeLoaded',
        {
          detail: {
            videoId: this.videoId,
          },
          bubbles: true,
          cancelable: true,
        },
      ),
    );
  }

  /**
   * Setup the placeholder image for the component
   */
  private initImagePlaceholder(): void {
    if (this.playlistId && !this.videoId) {
      void this.loadPlaylistThumbnail();
    } else {
      this.testPosterImage();
    }

    const label = `${this.videoPlay}: ${this.videoTitle}`;
    this.domRefImg.fallback.setAttribute('aria-label', label);
    this.domRefImg.fallback.setAttribute('alt', label);
  }

  /**
   * Load playlist thumbnail using YouTube oEmbed API
   */
  private async loadPlaylistThumbnail(): Promise<void> {
    if (this.isPlaylistThumbnailLoaded) {
      return;
    }
    this.isPlaylistThumbnailLoaded = true;

    try {
      const oEmbedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/playlist?list=${this.playlistId}&format=json`;
      const response = await fetch(oEmbedUrl);

      if (!response.ok) {
        throw new Error(
          `Failed to fetch playlist thumbnail: ${response.status}`,
        );
      }

      const data = (await response.json()) as YouTubeOEmbedResponse;

      if (data.thumbnail_url) {
        const videoIdMatch = data.thumbnail_url.match(/\/vi\/([^/]+)\//);
        const extractedVideoId = videoIdMatch?.[1];

        if (extractedVideoId) {
          this.loadThumbnailImages(extractedVideoId);
        } else {
          this.domRefImg.fallback.src = data.thumbnail_url;
          this.domRefImg.fallback.loading = this.posterLoading;
        }
      }
    } catch (error) {
      console.warn('Failed to load playlist thumbnail:', error);
    }
  }

  /**
   * Load thumbnail images for a given video ID
   */
  private loadThumbnailImages(videoId: string): void {
    const posterUrlWebp = `https://i.ytimg.com/vi_webp/${videoId}/${this.posterQuality}.webp`;
    this.domRefImg.webp.srcset = posterUrlWebp;

    const posterUrlJpeg = `https://i.ytimg.com/vi/${videoId}/${this.posterQuality}.jpg`;
    this.domRefImg.jpeg.srcset = posterUrlJpeg;
    this.domRefImg.fallback.src = posterUrlJpeg;
    this.domRefImg.fallback.loading = this.posterLoading;
  }

  /**
   * Check whether the requested poster exists, falling back to hqdefault on 404
   */
  private testPosterImage(): void {
    setTimeout(() => {
      const webpUrl = `https://i.ytimg.com/vi_webp/${this.videoId}/${this.posterQuality}.webp`;
      const img = new Image();
      img.fetchPriority = 'low';
      img.referrerPolicy = 'origin';
      img.src = webpUrl;
      img.onload = event => {
        const target = event.target as HTMLImageElement | null;
        // YouTube returns a 120x90 placeholder image when a thumbnail is missing (404)
        const noPoster =
          target?.naturalHeight === 90 && target?.naturalWidth === 120;

        if (noPoster) {
          this.posterQuality = 'hqdefault';
        }

        this.loadThumbnailImages(this.videoId);
      };
    }, 100);
  }

  /**
   * Setup Intersection Observer to autoload/autopause when scrolled in/out of view
   */
  private initIntersectionObserver(): void {
    this.loadObserver?.disconnect();
    this.loadObserver = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !this.isIframeLoaded) {
            LiteYTEmbed.warmConnections(this);
            this.addIframe(true);
            observer.unobserve(this);
          }
        }
      },
      {
        root: null,
        rootMargin: '0px',
        threshold: 0,
      },
    );

    this.loadObserver.observe(this);

    if (this.autoPause) {
      this.pauseObserver?.disconnect();
      this.pauseObserver = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.intersectionRatio !== 1) {
              this.postYouTubeCommand('pauseVideo');
            }
          }
        },
        { threshold: 1 },
      );
      this.pauseObserver.observe(this);
    }
  }

  private postYouTubeCommand(func: 'playVideo' | 'pauseVideo'): void {
    this.shadowRoot
      .querySelector('iframe')
      ?.contentWindow?.postMessage(
        JSON.stringify({ event: 'command', func, args: '' }),
        '*',
      );
  }

  /**
   * Attempt to autoplay YouTube Shorts on mobile viewports
   */
  private attemptShortAutoPlay(): void {
    if (this.isYouTubeShort()) {
      setTimeout(() => {
        this.postYouTubeCommand('playVideo');
      }, 2000);
    }
  }

  /**
   * Check whether the component is configured as a YouTube Short on a mobile viewport
   */
  private isYouTubeShort(): boolean {
    return (
      this.getAttribute('short') === '' &&
      window.matchMedia('(max-width: 40em)').matches
    );
  }

  /**
   * Add a <link rel="preconnect"> to the document head
   */
  private static addPrefetch(kind: string, url: string): void {
    const linkElem = document.createElement('link');
    linkElem.rel = kind;
    linkElem.href = url;
    linkElem.crossOrigin = 'anonymous';
    document.head.append(linkElem);
  }

  /**
   * Warm connections to critical YouTube origins before iframe injection
   */
  private static warmConnections(context: LiteYTEmbed): void {
    if (LiteYTEmbed.isPreconnected || window.liteYouTubeIsPreconnected) {
      return;
    }

    LiteYTEmbed.addPrefetch('preconnect', 'https://i.ytimg.com/');
    LiteYTEmbed.addPrefetch('preconnect', 'https://s.ytimg.com');

    if (!context.noCookie) {
      LiteYTEmbed.addPrefetch('preconnect', 'https://www.youtube.com');
      LiteYTEmbed.addPrefetch('preconnect', 'https://www.google.com');
      LiteYTEmbed.addPrefetch(
        'preconnect',
        'https://googleads.g.doubleclick.net',
      );
      LiteYTEmbed.addPrefetch('preconnect', 'https://static.doubleclick.net');
    } else {
      LiteYTEmbed.addPrefetch('preconnect', 'https://www.youtube-nocookie.com');
    }

    LiteYTEmbed.isPreconnected = true;
    window.liteYouTubeIsPreconnected = true;
  }
}

// Register custom element safely
if (!customElements.get('lite-youtube')) {
  customElements.define('lite-youtube', LiteYTEmbed);
}

declare global {
  interface HTMLElementTagNameMap {
    'lite-youtube': LiteYTEmbed;
  }
  interface Window {
    liteYouTubeNonce?: string;
    liteYouTubeIsPreconnected?: boolean;
  }
}
