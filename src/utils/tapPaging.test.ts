import { describe, it, expect } from "vitest";
import { isTapTarget, pageStep, tapZone } from "./tapPaging";

describe("листание нажатием", () => {
    it("делит экран на трети", () => {
        expect(tapZone(10, 360)).toBe("prev");
        expect(tapZone(119, 360)).toBe("prev");
        expect(tapZone(180, 360)).toBe("center");
        expect(tapZone(241, 360)).toBe("next");
        expect(tapZone(5, 0)).toBe("center");
    });

    it("оставляет две строки перекрытия", () => {
        expect(pageStep(700, 30)).toBe(640);
        expect(pageStep(700, NaN)).toBe(644);
        expect(pageStep(80, 30)).toBe(40);
    });

    it("не срабатывает на ссылках, кнопках и картинках", () => {
        document.body.innerHTML = '<p id="p">text <a href="#"><b id="link">x</b></a><button id="b"></button><img id="i"></p>';
        const el = (id: string) => document.getElementById(id);
        expect(isTapTarget(el("p"))).toBe(true);
        for (const id of ["link", "b", "i"]) expect(isTapTarget(el(id))).toBe(false);
        expect(isTapTarget(null)).toBe(false);
    });
});
