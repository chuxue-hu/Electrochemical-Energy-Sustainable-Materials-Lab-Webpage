document.addEventListener('DOMContentLoaded', () => {
    function renderNews(item, index) {
        return `
            <article class="news-item" data-year="${item.year}" data-date="${item.date}">
                <h2 id="news-title-${index}">${item.title}</h2>
                <time class="date" datetime="${item.date}">${item.date}</time>
                <div class="news-content"><p>${item.summary}</p></div>
                <a href="${item.link}" class="news-link" id="news-link-${index}"
                   aria-labelledby="news-link-${index} news-title-${index}">Read More &gt;</a>
            </article>
        `;
    }

    initializeList('news', renderNews);
});
