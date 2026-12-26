const videos = document.querySelectorAll('.home-concepts video[data-src]');

function prepareVideo(video) {
    if (video.hasAttribute('src')) return;
    const pixels = video.clientWidth * window.devicePixelRatio;
    const { compact, medium, src } = video.dataset;
    video.preload = 'auto';
    if (compact && pixels <= 640) video.src = compact;
    else if (medium && pixels <= 960) video.src = medium;
    else video.src = src;
}

if (videos.length && 'IntersectionObserver' in window) {
    const nearby = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (!isIntersecting) continue;
            prepareVideo(target);
            nearby.unobserve(target);
        }
    }, { rootMargin: '400px 0px' });

    const visible = new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (isIntersecting) {
                prepareVideo(target);
                target.play().catch(() => {}); // Keep the poster if autoplay is blocked.
            } else {
                target.pause();
            }
        }
    });

    videos.forEach(video => {
        nearby.observe(video);
        visible.observe(video);
    });
} else {
    videos.forEach(video => {
        video.autoplay = true;
        prepareVideo(video);
    });
}

const galleries = document.querySelectorAll('[data-inline-gallery]');

galleries.forEach((gallery) => {
    const images = Array.from(gallery.querySelectorAll(':scope > img'));
    if (!images.length) return;

    let activeIndex = Math.max(0, images.findIndex(image => image.hasAttribute('data-cover')));
    let pendingClientX = null;
    let animationFrame = null;
    let isReady = false;

    const decodeImage = (image) => {
        if (typeof image.decode === 'function') {
            return image.decode().catch(() => undefined);
        }

        if (image.complete) return Promise.resolve();

        return new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
        });
    };

    const render = () => {
        animationFrame = null;
        if (!isReady || pendingClientX === null) return;

        const rect = gallery.getBoundingClientRect();
        const x = Math.min(Math.max(pendingClientX - rect.left, 0), rect.width);
        const progress = rect.width ? x / rect.width : 0;
        const nextIndex = Math.min(images.length - 1, Math.floor(progress * images.length));

        if (nextIndex !== activeIndex) {
            images[activeIndex].style.visibility = 'hidden';
            images[nextIndex].style.visibility = 'visible';
            activeIndex = nextIndex;
        }
    };

    const queueRender = (clientX) => {
        pendingClientX = clientX;
        if (!isReady || animationFrame !== null) return;

        animationFrame = window.requestAnimationFrame(render);
    };

    // Inline galleries are small after image optimization. Decode every frame up front
    // so the first pointer movement never triggers a visible load/decode hitch.
    Promise.all(images.map(decodeImage)).then(() => {
        isReady = true;
        if (pendingClientX !== null && animationFrame === null) {
            animationFrame = window.requestAnimationFrame(render);
        }
    });

    gallery.addEventListener('pointermove', (event) => {
        queueRender(event.clientX);
    }, { passive: true });

    gallery.addEventListener('touchmove', (event) => {
        const touch = event.touches[0];
        if (touch) queueRender(touch.clientX);
    }, { passive: true });
});
