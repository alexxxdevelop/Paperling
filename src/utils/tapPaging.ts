/** Счёт страниц в режиме чтения и листание: нажатием на телефоне, клавишами в Windows. */

export type TapZone = "prev" | "center" | "next";

/** Экран по ширине делится на трети: назад, центр, вперёд. */
export function tapZone(x: number, width: number): TapZone {
    if (width <= 0) return "center";
    if (x < width / 3) return "prev";
    return x > (width * 2) / 3 ? "next" : "center";
}

/** Шаг листания: высота экрана минус одна строка, чтобы не терять место. */
export function pageStep(height: number, lineHeight: number): number {
    const line = Number.isFinite(lineHeight) && lineHeight > 0 ? lineHeight : 28;
    return Math.max(height / 2, height - line);
}

export interface PageMetrics {
    /** Шаг листания в пикселях. */
    step: number;
    /** Самая нижняя прокрутка. Infinity, пока длинный файл отрисован не весь. */
    max: number;
    /** Пустой отступ под текстом: ради него отдельная страница не нужна. */
    tail: number;
}

// Прокрутка округляется до пикселя экрана, поэтому граница страницы неточная.
const SNAP_PX = 2;

/** Сколько всего страниц. Infinity, пока это неизвестно. */
export function pageCount({ step, max, tail }: PageMetrics): number {
    return step > 0 ? Math.max(0, Math.ceil((max - tail - SNAP_PX) / step)) + 1 : 1;
}

/** Номер страницы (с единицы) при прокрутке `top`. */
export function pageAt(top: number, metrics: PageMetrics): number {
    const total = pageCount(metrics);
    if (total === 1 || top >= metrics.max - metrics.tail - SNAP_PX) return total;
    return Math.min(total, Math.floor((top + SNAP_PX) / metrics.step) + 1);
}

/** Куда прокрутить при листании: не дальше чем на шаг, чтобы не пропустить текст. */
export function pageTarget(top: number, direction: 1 | -1, metrics: PageMetrics): number {
    const { step } = metrics;
    const total = pageCount(metrics);
    // Последняя страница обычно неполная: назад возвращаемся на границу
    // предыдущей, чтобы увидеть её такой же, как при чтении вперёд. Из пустого
    // отступа внизу до неё может быть больше шага, тогда только на шаг.
    if (direction < 0 && pageAt(top, metrics) === total) return Math.max(0, (total - 2) * step, top - step);
    // У границы страницы считаем от неё самой, иначе округление накапливается.
    const edge = Math.round(top / step) * step;
    return Math.max(0, (Math.abs(top - edge) <= SNAP_PX ? edge : top) + direction * step);
}

/** Размеры страниц по настоящей разметке. `complete`: отрисован весь файл. */
export function measurePages(el: HTMLElement, complete: boolean): PageMetrics {
    const column = el.querySelector(".preview-column");
    const lineHeight = parseFloat(getComputedStyle(el.querySelector(".markdown-body") ?? el).lineHeight);
    return {
        step: pageStep(el.clientHeight, lineHeight),
        max: complete ? Math.max(0, el.scrollHeight - el.clientHeight) : Infinity,
        tail: column ? parseFloat(getComputedStyle(column).paddingBottom) || 0 : 0,
    };
}

/** Направление листания для клавиши (PageDown, PageUp, пробел) или 0. */
export function pageKey(event: { key: string; shiftKey: boolean; ctrlKey: boolean; altKey: boolean; metaKey: boolean }): 1 | -1 | 0 {
    if (event.ctrlKey || event.altKey || event.metaKey) return 0;
    if (event.key === " ") return event.shiftKey ? -1 : 1;
    if (event.shiftKey) return 0;
    return event.key === "PageDown" ? 1 : event.key === "PageUp" ? -1 : 0;
}

// Всё, что само отвечает на нажатие: ссылки, кнопки, картинки, диаграммы и т.п.
const INTERACTIVE =
    "a, button, input, textarea, select, label, summary, img, video, audio, svg, canvas, [role='button'], [role='img'], [contenteditable='true'], [data-wikilink], .md-tag, .reader-edit-toolbar";

/** Нажатие попало в обычный текст или пустое место, а не в активный элемент. */
export function isTapTarget(target: EventTarget | null): boolean {
    return target instanceof Element && !target.closest(INTERACTIVE);
}
