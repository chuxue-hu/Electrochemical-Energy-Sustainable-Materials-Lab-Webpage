// Shared by the welcome screen and the home page.
function initializeSlideshow(section) {
    const slides = section.querySelectorAll('[data-slide]');
    const indicators = section.querySelectorAll('.indicator');
    const toggle = section.querySelector('.rotation-toggle');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = motion.matches;
    let visible = true;
    let current = 0;
    let pending = 0;
    let timer;

    async function show(index, automatic = false) {
        pending = index;
        const slide = slides[index];
        // Keep the current image visible while the new slide loads.
        if (!slide.getAttribute('src')) slide.src = slide.dataset.slide;
        try {
            await slide.decode();
        } catch {
            console.warn('Could not load slide', slide.src);
            return;
        }
        if (pending !== index || (automatic && (paused || !visible || document.hidden))) return;
        slides[current].classList.remove('active');
        slide.classList.add('active');
        current = index;
        indicators.forEach((button, i) => {
            button.classList.toggle('active', i === index);
            button.setAttribute('aria-current', String(i === index));
        });
    }

    function schedule() {
        clearTimeout(timer);
        const zh = document.documentElement.lang.startsWith('zh');
        toggle.setAttribute('aria-label', paused
            ? (zh ? '播放轮播图' : 'Play slideshow')
            : (zh ? '暂停轮播图' : 'Pause slideshow'));
        toggle.classList.toggle('paused', paused);
        if (paused || !visible || document.hidden) return;
        timer = setTimeout(async () => {
            await show((pending + 1) % slides.length, true);
            schedule();
        }, 5500);
    }

    toggle.addEventListener('click', () => {
        paused = !paused;
        schedule();
    });
    indicators.forEach((button, index) => {
        button.addEventListener('click', () => {
            paused = true;
            show(index);
            schedule();
        });
    });
    motion.addEventListener('change', () => {
        paused = motion.matches;
        schedule();
    });
    // Avoid downloading the remaining campus photos after scrolling past the hero.
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            schedule();
        });
        observer.observe(section);
    }
    document.addEventListener('visibilitychange', schedule);
    window.addEventListener('siteLanguageChanged', schedule);
    schedule();
}

function initializeSlider(container) {
    const prev = container.parentElement.querySelector('.prev');
    const next = container.parentElement.querySelector('.next');

    function move(direction) {
        const first = container.firstElementChild;
        if (!first) return;
        const step = first.getBoundingClientRect().width + parseFloat(getComputedStyle(container).columnGap);
        container.scrollBy({ left: direction * step });
    }

    function updateButtons() {
        const max = container.scrollWidth - container.clientWidth;
        prev.hidden = next.hidden = max <= 1;
        prev.disabled = container.scrollLeft <= 1;
        next.disabled = container.scrollLeft >= max - 1;
    }

    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    container.addEventListener('scroll', updateButtons, { passive: true });
    new ResizeObserver(updateButtons).observe(container);
    updateButtons();
}

function publicationCard(pub, index) {
    return `
        <article class="publication-card">
            <div class="pub-image">
                <img src="${pub.thumbnail || pub.image}" alt="" loading="lazy" decoding="async">
            </div>
            <div class="pub-content">
                <h3 id="paper-${index}" lang="en">${pub.title}</h3>
                <p class="journal">${pub.journal}</p>
                <a href="${pub.doi}" class="read-more" id="doi-${index}"
                   aria-labelledby="doi-${index} paper-${index}">Read More &gt;</a>
            </div>
        </article>`;
}

function newsCard(item, index) {
    return `
        <article class="news-card">
            <h3 id="headline-${index}">${item.title}</h3>
            <time class="date" datetime="${item.date}">${item.date}</time>
            <p class="news-content">${item.summary}</p>
            <a href="${item.link}" class="read-more" id="story-${index}"
               aria-labelledby="story-${index} headline-${index}">Read More &gt;</a>
        </article>`;
}

async function loadHighlights(type, limit, render) {
    const grid = document.getElementById(`home-${type}-grid`);
    grid.setAttribute('aria-busy', 'true');
    try {
        const response = await fetch(`${type}.json`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const items = (await response.json())[type];
        items.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.date.localeCompare(a.date));
        grid.innerHTML = items.slice(0, limit).map(render).join('');
        initializeSlider(grid);
    } catch (error) {
        console.error(`Error loading ${type}:`, error);
        grid.innerHTML = '<p role="status">Unable to load items.</p><button type="button">Try again</button>';
        grid.querySelector('button').onclick = () => loadHighlights(type, limit, render);
    }
    grid.setAttribute('aria-busy', 'false');
    window.applySiteLanguage?.(grid);
}

document.addEventListener('DOMContentLoaded', () => {
    initializeSlideshow(document.querySelector('[data-slideshow]'));
    if (!document.querySelector('.home-page')) return;
    initializeSlider(document.querySelector('.member-slider'));
    loadHighlights('publications', 10, publicationCard);
    loadHighlights('news', 9, newsCard);
});
