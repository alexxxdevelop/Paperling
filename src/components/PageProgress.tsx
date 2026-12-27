import { memo, useEffect, useState, type RefObject } from "react";
import { useI18n } from "../i18n";
import { measurePages, pageAt, pageCount } from "../utils/tapPaging";

interface PageProgressProps {
    /** Прокручиваемая область чтения. */
    scrollerRef: RefObject<HTMLElement | null>;
    /** Весь ли файл отрисован: до этого число страниц ещё неизвестно. */
    complete: boolean;
}

/**
 * Тонкая полоса прогресса и «страница / всего» под текстом.
 * Страница здесь — один шаг листания (нажатием или PageDown). Полоса стоит в потоке, а не
 * поверх текста, и сама следит за прокруткой, чтобы не перерисовывать файл.
 */
export const PageProgress = memo(function PageProgress({ scrollerRef, complete }: PageProgressProps) {
    const { t } = useI18n();
    const [state, setState] = useState({ page: 1, total: 1, fraction: 0 });

    useEffect(() => {
        const el = scrollerRef.current;
        if (!el) return;
        let metrics = measurePages(el, complete);
        let frame = 0;
        const update = () => {
            frame = 0;
            // Нулевая высота: область скрыта (режим правки), мерить нечего.
            if (el.clientHeight === 0) return;
            const page = pageAt(el.scrollTop, metrics);
            const total = pageCount(metrics);
            const fraction = page === total ? 1 : Math.min(1, el.scrollTop / (metrics.max - metrics.tail));
            setState((prev) => (prev.page === page && prev.total === total && prev.fraction === fraction ? prev : { page, total, fraction }));
        };
        const onScroll = () => { frame ||= requestAnimationFrame(update); };
        // Размер меняют поворот экрана, шрифт, догрузка картинок и правка.
        const onResize = () => { metrics = measurePages(el, complete); update(); };
        update();
        el.addEventListener("scroll", onScroll, { passive: true });
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(onResize);
        observer?.observe(el);
        const column = el.querySelector(".preview-column");
        if (column) observer?.observe(column);
        return () => {
            el.removeEventListener("scroll", onScroll);
            observer?.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [scrollerRef, complete]);

    const { page, total, fraction } = state;
    const count = `${page} / ${Number.isFinite(total) ? total : "…"}`;
    return (
        <div
            role="progressbar"
            aria-label={t("preview.readingProgress")}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(fraction * 100)}
            aria-valuetext={count}
            className="page-progress no-select"
        >
            <span className="page-progress-track">
                <span className="page-progress-fill" style={{ transform: `scaleX(${fraction})` }} />
            </span>
            <span>{count}</span>
        </div>
    );
});
