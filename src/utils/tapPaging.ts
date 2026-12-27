/** Листание страниц нажатием в режиме чтения (телефон). */

export type TapZone = "prev" | "center" | "next";

/** Экран по ширине делится на трети: назад, центр, вперёд. */
export function tapZone(x: number, width: number): TapZone {
    if (width <= 0) return "center";
    if (x < width / 3) return "prev";
    return x > (width * 2) / 3 ? "next" : "center";
}

/** Шаг листания: высота экрана минус две строки, чтобы не терять место. */
export function pageStep(height: number, lineHeight: number): number {
    const line = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 28;
    return Math.max(height / 2, height - line * 2);
}

// Всё, что само отвечает на нажатие: ссылки, кнопки, картинки, диаграммы и т.п.
const INTERACTIVE =
    "a, button, input, textarea, select, label, summary, img, video, audio, svg, canvas, [role='button'], [role='img'], [contenteditable='true'], [data-wikilink], .md-tag, .reader-edit-toolbar";

/** Нажатие попало в обычный текст или пустое место, а не в активный элемент. */
export function isTapTarget(target: EventTarget | null): boolean {
    return target instanceof Element && !target.closest(INTERACTIVE);
}
