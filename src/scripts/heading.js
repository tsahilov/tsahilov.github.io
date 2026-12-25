for (const heading of document.querySelectorAll('.page-heading')) {
    const title = heading.querySelector('.content-title');
    const range = document.createRange();

    function updateDivider() {
        range.selectNodeContents(title);
        const width = range.getBoundingClientRect().width;
        heading.style.setProperty('--title-width', width + 'px');
    }

    new ResizeObserver(updateDivider).observe(title);
    document.fonts.ready.then(updateDivider);
}
