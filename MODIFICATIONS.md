# Paperling Custom

Неофициальная изменённая сборка [Paperling](https://github.com/Razee4315/Paperling) 1.5.0 (автор Saqlain Abbas, лицензия Apache 2.0). This is an unofficial modified build of Paperling 1.5.0; the files changed on 2026-12-27 are listed below.

## Что скачать

- **Android:** файл `.apk` (arm64). Ставится рядом с официальной версией под именем Paperling Custom.
- **Windows:** `-setup.exe` (установщик) или `-portable.zip` (без установки). Установщик заменяет официальную версию, настройки сохраняются. Файл без подписи, поэтому SmartScreen может показать предупреждение.

## Изменения

- **Листание нажатием (Android):** правая треть экрана листает вперёд, левая назад. Соседние страницы перекрываются на одну строку. Отключается в Settings → Editor.
- **Прогресс чтения (Android и Windows):** под текстом тонкая полоса, номер страницы и сколько всего страниц. В Windows клавиши PageDown, PageUp и пробел листают ровно на страницу.
- **Текст на всю ширину** по умолчанию, поля уменьшены. Прежний вид: Settings → Editor → Reading width → Default.
- **Тёмная тема Slate** с фоном `#1b1f25`, включена при первой установке. Если Paperling уже стоял, тему нужно выбрать в настройках.
- **Исправлено:** при переходе с Full на Custom ширина сбрасывалась на Default.
- **Автообновление отключено**, чтобы официальная версия не заменила эту сборку.

## Изменённые файлы

- `index.html`, `NOTICE`
- `src/App.tsx`, `src/index.css`, `src/context/ThemeContext.tsx`
- `src/components/`: `MarkdownPreview.tsx`, `ModeToggle.tsx`, `SettingsMenu.tsx`, `SettingsModal.tsx`, новый `PageProgress.tsx`
- `src/utils/`: `exportUtils.ts`, `paletteLabels.ts`, `persistence.ts`, новый `tapPaging.ts`
- `src/i18n/`: все файлы языков
- `src-tauri/`: `src/lib.rs`, `tauri.conf.json`, `tauri.android.conf.json`
- тесты: `theme.contrast`, `ThemeContext`, `SettingsModal.readingWidth`, `persistence`, новый `tapPaging`
- `.github/workflows/custom-release.yml` (новый)
