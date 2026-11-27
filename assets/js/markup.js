/** Escape data before interpreting the registry's limited inline markup. */
export function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
}
export function safeUrl(value) {
    if (/^(https?:\/\/|mailto:)/i.test(value))
        return escapeHtml(value);
    if (/^[a-z0-9][a-z0-9_./-]*$/i.test(value) && !value.split('/').includes('..')) {
        return escapeHtml(value);
    }
    throw new Error(`Unsupported website URL: ${value}`);
}
function plain(value) {
    return escapeHtml(value)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\^([^\^]+)\^/g, '<sup>$1</sup>');
}
export function markup(value) {
    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    let output = '';
    let position = 0;
    for (const match of value.matchAll(pattern)) {
        const label = match[1];
        const url = match[2];
        output += plain(value.slice(position, match.index));
        output += `<a href="${safeUrl(url)}">${plain(label)}</a>`;
        position = match.index + match[0].length;
    }
    return output + plain(value.slice(position));
}
export function conferenceMarkup(value) {
    return markup(value).replace('NeurIPS 2026', '<strong class="conference">NeurIPS 2026</strong>');
}
