document.addEventListener('DOMContentLoaded', () => {
    const filters = document.querySelectorAll('.gallery-filters .filter-btn');
    const timeline = document.querySelector('.timeline');
    const items = Array.from(timeline.querySelectorAll('.timeline-item'));

    // ISO dates sort chronologically. Keep undated group photos at the end.
    items.sort((a, b) => (b.dataset.date || '').localeCompare(a.dataset.date || ''));
    timeline.append(...items);

    filters.forEach(button => {
        button.addEventListener('click', () => {
            filters.forEach(filter => {
                filter.classList.toggle('active', filter === button);
                filter.setAttribute('aria-pressed', String(filter === button));
            });
            const category = button.dataset.filter;
            items.forEach(item => {
                item.hidden = category !== 'all' && item.dataset.category !== category;
            });
        });
    });

    const dialog = document.querySelector('.gallery-lightbox');
    const photo = dialog.querySelector('.lightbox-photo');
    const caption = dialog.querySelector('.lightbox-caption');
    const title = dialog.querySelector('#photo-title');
    const description = dialog.querySelector('#photo-description');
    const counter = dialog.querySelector('.lightbox-counter');
    const close = dialog.querySelector('.lightbox-close');
    const prev = dialog.querySelector('.lightbox-prev');
    const next = dialog.querySelector('.lightbox-next');
    let photos = [];
    let current = 0;

    function showPhoto(index) {
        current = (index + photos.length) % photos.length;
        const image = photos[current];
        const item = image.closest('.timeline-item');
        const heading = item.querySelector('.image-overlay h3')?.textContent || image.alt;
        const date = item.querySelector('.date-tag')?.textContent;
        title.textContent = date ? `${date} · ${heading}` : heading;
        description.textContent = item.querySelector('.image-overlay p')?.textContent || '';
        caption.scrollTop = 0;
        photo.alt = image.alt;
        photo.src = image.dataset.full || image.src;
        counter.textContent = `${current + 1} / ${photos.length}`;
    }

    items.forEach((item, index) => {
        const card = item.querySelector('.gallery-card, .gallery-image-stack');
        const image = card?.querySelector('img');
        if (!image) return;

        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'gallery-open';
        button.setAttribute('aria-haspopup', 'dialog');
        const label = item.querySelector('.image-overlay h3') || image;
        if (!label.id) label.id = `gallery-label-${index}`;
        button.setAttribute('aria-labelledby', label.id);
        card.appendChild(button);

        button.addEventListener('click', () => {
            if (!dialog.showModal) {
                window.location.href = image.dataset.full || image.src;
                return;
            }

            // Include stacked photos, but only within the current category.
            photos = Array.from(timeline.querySelectorAll('.timeline-item:not([hidden]) img'));
            prev.hidden = next.hidden = photos.length < 2;
            const chinese = document.documentElement.lang.startsWith('zh');
            close.setAttribute('aria-label', chinese ? '关闭' : 'Close');
            prev.setAttribute('aria-label', chinese ? '上一张照片' : 'Previous photo');
            next.setAttribute('aria-label', chinese ? '下一张照片' : 'Next photo');
            showPhoto(photos.indexOf(image));
            dialog.showModal();
        });
    });

    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
    prev.addEventListener('click', () => showPhoto(current - 1));
    next.addEventListener('click', () => showPhoto(current + 1));
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') showPhoto(current - 1);
        if (event.key === 'ArrowRight') showPhoto(current + 1);
    });

    // Ignore vertical scrolling and multi-touch zoom.
    let start;
    photo.addEventListener('touchstart', event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
    }, { passive: true });
    photo.addEventListener('touchend', event => {
        if (!start) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.clientX;
        const dy = end.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            showPhoto(current + (dx < 0 ? 1 : -1));
        }
    });
});
