import { conferenceMarkup, escapeHtml, markup } from './markup.js';
const notice = document.querySelector('#language-notice');
const copy = document.querySelector('#language-notice-copy');
const action = document.querySelector('#language-action');
const likelyChina = navigator.languages.some((language) => /^zh(?:-|$)/i.test(language))
    || Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Shanghai';
if (likelyChina) {
    try {
        const response = await fetch(new URL('assets/content/site.json', document.baseURI));
        if (!response.ok)
            throw new Error(`Could not load translations: ${response.status}`);
        const { zh } = await response.json();
        const translations = new Map([
            ['role', escapeHtml(zh.role)],
            ['affiliation', escapeHtml(zh.affiliation)],
            ['footer', markup(zh.footer)],
            ...Object.entries(zh.headings).map(([key, text]) => [`heading.${key}`, escapeHtml(text)]),
            ...zh.about.map((text, i) => [`about.${i}`, markup(text)]),
            ...zh.interests.map((text, i) => [`interests.${i}`, markup(text)]),
            ...zh.news.map(({ date, text }, i) => [`news.${i}`, `<time>[${escapeHtml(date)}]</time> ${markup(text)}`]),
            ...zh.publicationVenues.map((text, i) => [`publicationVenue.${i}`, conferenceMarkup(text)]),
        ]);
        const pairs = [...document.querySelectorAll('[data-i18n]')].map((element) => ({
            element,
            en: element.innerHTML,
            zh: translations.get(element.dataset.i18n) ?? element.innerHTML,
        }));
        const prompt = copy.innerHTML;
        action.addEventListener('click', () => {
            const lang = document.documentElement.lang === 'zh' ? 'en' : 'zh';
            document.documentElement.lang = lang;
            for (const pair of pairs)
                pair.element.innerHTML = pair[lang];
            copy.innerHTML = lang === 'en' ? prompt
                : '<span lang="en">Would you like to view this page in English?</span> <span lang="zh">您希望查看到英文页面吗？</span>';
        });
        notice.hidden = false;
    }
    catch (error) {
        console.error(error);
    }
}
