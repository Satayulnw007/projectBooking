function renderStarsReadOnly(currentStars) {
    const rating = Math.round(currentStars || 0);
    return [1, 2, 3, 4, 5].map(s =>
        `<span class="text-lg ${s <= rating ? 'text-amber-400' : 'text-slate-300 dark:text-slate-600'}">
            ${s <= rating ? '★' : '☆'}
        </span>`
    ).join('');
}