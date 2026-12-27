const instituteLogoUrl = new URL('logo/IAMPE_logo_transparent.webp', document.currentScript.src).href;

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    if (!navbar.querySelector('.institute-link')) {
        const link = document.createElement('a');
        link.className = 'institute-link';
        link.href = 'https://iapme.um.edu.mo/';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.title = 'Institute of Applied Physics and Materials Engineering';
        link.setAttribute('aria-label', 'IAPME homepage');
        const logo = new Image(240, 200);
        logo.src = instituteLogoUrl;
        logo.alt = 'IAPME';
        link.appendChild(logo);
        navbar.appendChild(link);
    }

    const menu = navbar.querySelector('.mobile-menu-btn');
    const links = navbar.querySelector('.nav-links');
    if (!menu || !links) return;
    links.id ||= 'site-nav-links';
    menu.setAttribute('aria-controls', links.id);

    function setOpen(open) {
        links.classList.toggle('active', open);
        menu.setAttribute('aria-expanded', String(open));
    }

    menu.addEventListener('click', () => setOpen(!links.classList.contains('active')));
    links.addEventListener('click', event => {
        if (!event.target.closest('a, button')) return;
        if (links.classList.contains('active')) menu.focus({ preventScroll: true });
        setOpen(false);
    });
    document.addEventListener('click', event => {
        if (!navbar.contains(event.target)) setOpen(false);
    });
    document.addEventListener('focusin', event => {
        if (!navbar.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && links.classList.contains('active')) {
            setOpen(false);
            menu.focus();
        }
    });
    matchMedia('(max-width: 768px)').addEventListener('change', () => setOpen(false));
});
