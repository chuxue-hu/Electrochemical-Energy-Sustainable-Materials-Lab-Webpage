document.addEventListener('DOMContentLoaded', () => {
    function renderPublication(pub, index) {
        return `
            <article class="pub-item" data-year="${pub.year}" data-date="${pub.date}">
                <div class="pub-content">
                    <h2 id="paper-${index}" lang="en">${pub.title}</h2>
                    <p class="authors">${pub.authors}</p>
                    <p class="journal">${pub.journal}</p>
                    <div class="pub-abstract" lang="en" id="abstract-${index}"><p>${pub.abstract}</p></div>
                    <div class="pub-links">
                        <a href="${pub.doi}" target="_blank" rel="noopener noreferrer" class="pub-link"
                           id="doi-${index}" aria-labelledby="doi-${index} paper-${index}">
                            DOI
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 4H4v16h16v-6M13 4h7v7M20 4 9 15"/></svg>
                        </a>
                        <button type="button" class="abstract-toggle" aria-controls="abstract-${index}" aria-expanded="false" hidden></button>
                    </div>
                </div>
                <a class="pub-image" href="${pub.image}" target="_blank" rel="noopener noreferrer"
                   id="figure-${index}" aria-labelledby="figure-${index} paper-${index}">
                    <img src="${pub.thumbnail || pub.image}" alt="View full figure" loading="lazy" decoding="async">
                </a>
            </article>
        `;
    }

    // A change in width, filter or font can change which abstracts are truncated.
    const observer = window.ResizeObserver && new ResizeObserver(entries => {
        for (const { target } of entries) {
            if (!target.clientHeight || target.classList.contains('expanded')) continue;
            const button = target.parentElement.querySelector('.abstract-toggle');
            button.hidden = target.scrollHeight <= target.clientHeight + 1;
        }
    });

    function setToggleText(button, zh) {
        button.textContent = button.getAttribute('aria-expanded') === 'true'
            ? (zh ? '收起摘要' : 'Collapse abstract')
            : (zh ? '展开摘要' : 'Full abstract');
    }

    function localizePublications(list, zh) {
        list.querySelectorAll('.pub-image img').forEach(image => {
            image.alt = zh ? '查看原图' : 'View full figure';
        });
        list.querySelectorAll('.abstract-toggle').forEach(button => {
            setToggleText(button, zh);
            const abstract = document.getElementById(button.getAttribute('aria-controls'));
            if (!observer) {
                abstract.classList.add('expanded');
                return;
            }
            observer.observe(abstract);
            button.onclick = () => {
                const expanded = abstract.classList.toggle('expanded');
                button.setAttribute('aria-expanded', String(expanded));
                setToggleText(button, zh);
            };
        });
    }

    initializeList('publications', renderPublication, localizePublications);
});
