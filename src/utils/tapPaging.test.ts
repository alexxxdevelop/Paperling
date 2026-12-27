import { describe, it, expect } from "vitest";
import { isTapTarget, pageAt, pageCount, pageKey, pageStep, pageTarget, tapZone } from "./tapPaging";

describe("листание нажатием", () => {
    it("делит экран на трети", () => {
        expect(tapZone(10, 360)).toBe("prev");
        expect(tapZone(119, 360)).toBe("prev");
        expect(tapZone(180, 360)).toBe("center");
        expect(tapZone(241, 360)).toBe("next");
        expect(tapZone(5, 0)).toBe("center");
    });

    it("оставляет одну строку перекрытия", () => {
        expect(pageStep(700, 30)).toBe(670);
        expect(pageStep(700, NaN)).toBe(672);
        expect(pageStep(50, 30)).toBe(25);
    });

    it("считает страницы и доходит до последней", () => {
        const m = { step: 600, max: 1336, tail: 16 }; // 2.2 шага: четыре страницы
        expect(pageCount(m)).toBe(4);
        expect([0, 599, 1200, 1320, 1336].map((top) => pageAt(top, m))).toEqual([1, 2, 3, 4, 4]);
        // Короткий файл и файл, где ниже остался только пустой отступ.
        expect(pageCount({ step: 600, max: 0, tail: 16 })).toBe(1);
        expect(pageAt(0, { step: 600, max: 10, tail: 16 })).toBe(1);
        expect(pageCount({ step: 600, max: 1216, tail: 16 })).toBe(3);
    });

    it("назад показывает те же страницы, что и вперёд", () => {
        const m = { step: 600.4, max: 1336, tail: 16 };
        // Браузер округляет прокрутку до целого пикселя.
        const go = (top: number, d: 1 | -1) => Math.floor(Math.min(m.max, pageTarget(top, d, m)));
        const tops = [0];
        while (tops.length < 10 && pageAt(tops[tops.length - 1], m) < pageCount(m)) tops.push(go(tops[tops.length - 1], 1));
        expect(tops.map((top) => pageAt(top, m))).toEqual([1, 2, 3, 4]);
        const back = [m.max];
        while (back.length < 10 && back[0] > 0) back.unshift(go(back[0], -1));
        expect(back).toEqual(tops);
    });

    it("после ручной прокрутки листает ровно на шаг", () => {
        const m = { step: 600, max: 5000, tail: 16 };
        expect(pageTarget(250, 1, m)).toBe(850);
        expect(pageTarget(850, -1, m)).toBe(250);
        expect(pageTarget(250, -1, m)).toBe(0);
    });

    it("из отступа внизу назад не дальше шага", () => {
        const m = { step: 600, max: 1312, tail: 112 }; // три страницы и отступ
        expect(pageCount(m)).toBe(3);
        expect(pageTarget(1312, -1, m)).toBe(712);
        expect(pageAt(712, m)).toBe(2);
        expect(pageTarget(1200, -1, m)).toBe(600);
    });

    it("листает клавишами PageDown, PageUp и пробелом", () => {
        const key = (name: string, mods = {}) => pageKey({ key: name, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...mods });
        expect([key("PageDown"), key("PageUp"), key(" "), key(" ", { shiftKey: true })]).toEqual([1, -1, 1, -1]);
        // Ctrl+PageDown переключает вкладки.
        expect([key("PageDown", { ctrlKey: true }), key("PageDown", { shiftKey: true }), key("ArrowDown")]).toEqual([0, 0, 0]);
    });

    it("пока файл отрисован не весь, конца не видно", () => {
        const m = { step: 600, max: Infinity, tail: 16 };
        expect(pageCount(m)).toBe(Infinity);
        expect(pageAt(1200, m)).toBe(3);
        expect(pageTarget(1200, -1, m)).toBe(600);
    });

    it("не срабатывает на ссылках, кнопках и картинках", () => {
        document.body.innerHTML = '<p id="p">text <a href="#"><b id="link">x</b></a><button id="b"></button><img id="i"></p>';
        const el = (id: string) => document.getElementById(id);
        expect(isTapTarget(el("p"))).toBe(true);
        for (const id of ["link", "b", "i"]) expect(isTapTarget(el(id))).toBe(false);
        expect(isTapTarget(null)).toBe(false);
    });
});
