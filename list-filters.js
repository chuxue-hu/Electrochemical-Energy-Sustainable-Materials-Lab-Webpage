// Both archives use the same year controls, search and loading states.
function initializeList(type, renderCard, localizeCards) {
    const list = document.getElementById(`${type}-list`);
    const filters = document.querySelector('.list-tools [role="group"]');
    const buttons = filters.querySelectorAll('[data-year]');
    const search = document.querySelector('.list-search input');
    const englishLabel = search.placeholder;
    const status = document.querySelector('.list-feedback [role="status"]');
    const action = document.querySelector('.list-feedback button');
    let year = 'all';
    let state = 'loading';
    let cards = [];

    // Accept typed or pasted chemical subscripts, superscripts and dash variants.
    const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[‐‑–—−]/g, '-');

    function update() {
        const zh = document.documentElement.lang.startsWith('zh');
        buttons.forEach(button => {
            const active = button.dataset.year === year;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        if (state !== 'ready') {
            const loading = state === 'loading';
            status.textContent = loading
                ? (zh ? '正在加载…' : 'Loading…')
                : (zh ? '加载失败，请重试。' : 'Unable to load results.');
            action.hidden = loading;
            action.textContent = zh ? '重试' : 'Retry';
            return;
        }

        const query = normalize(search.value).trim();
        const words = query.split(/\s+/).filter(Boolean);
        let count = 0;
        for (const { element, text } of cards) {
            const matchesYear = year === 'all' || element.dataset.year === year;
            element.hidden = !matchesYear || !words.every(word => text.includes(word));
            if (!element.hidden) count++;
        }
        status.textContent = count
            ? (zh ? `共 ${count} 条结果` : `${count} ${count === 1 ? 'result' : 'results'}`)
            : (zh ? '没有匹配的结果' : 'No results found');
        action.hidden = year === 'all' && !query;
        action.textContent = zh ? '清除筛选' : 'Clear filters';
    }

    function refreshLanguage() {
        const zh = document.documentElement.lang.startsWith('zh');
        filters.setAttribute('aria-label', zh ? '按年份筛选' : 'Filter by year');
        search.placeholder = zh ? search.dataset.zh : englishLabel;
        search.setAttribute('aria-label', search.placeholder);
        localizeCards?.(list, zh);
        // Include translated headlines without losing matches on the English titles.
        if (zh) {
            for (const card of cards) {
                const fields = Array.from(card.element.querySelectorAll('h2, p'), field => field.textContent);
                card.text = card.original + ' ' + normalize(fields.join(' '));
            }
        }
        update();
    }

    async function load() {
        state = 'loading';
        list.setAttribute('aria-busy', 'true');
        refreshLanguage();
        try {
            const response = await fetch(`${type}.json`);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const items = (await response.json())[type];
            items.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || b.date.localeCompare(a.date));
            list.innerHTML = items.map(renderCard).join('');
            cards = Array.from(list.children, (element, index) => {
                const fields = Array.from(element.querySelectorAll('h2, p'), field => field.textContent);
                const original = normalize([...fields, items[index].doi, items[index].date].join(' '));
                return { element, original, text: original };
            });
            state = 'ready';
        } catch (error) {
            console.error(`Error loading ${type}:`, error);
            state = 'error';
        }
        list.setAttribute('aria-busy', 'false');
        if (state === 'ready') window.applySiteLanguage?.(list);
        refreshLanguage();
    }

    buttons.forEach(button => button.addEventListener('click', () => {
        year = button.dataset.year;
        update();
    }));
    search.addEventListener('input', update);
    action.addEventListener('click', () => {
        search.focus();
        if (state === 'error') return load();
        year = 'all';
        search.value = '';
        update();
    });
    window.addEventListener('siteLanguageChanged', refreshLanguage);
    load();
}
