# Task Manager

Минималистичный, теплый по палитре таск-менеджер на **React 18 + TypeScript + Vite + Tailwind CSS**.

## Возможности

- Задачи с проектами, датами, описанием, файлами и цветной разметкой карточек
- Тёмная / светлая тема + автоопределение системной + ручной override (сохраняется)
- Управление списком проектов (rename, delete, add) с автообновлением задач
- **Голосовой ввод** (Web Speech API) с распознаванием «сегодня / завтра» и имени проекта
- Поиск по названию / описанию / проекту
- Архив выполненных задач
- Глобальные горячие клавиши:
  - <kbd>N</kbd> — новая задача
  - <kbd>/</kbd> — поиск
  - <kbd>T</kbd> — переключить тему
  - <kbd>V</kbd> — голосовой ввод
  - <kbd>Esc</kbd> — закрыть модалку / детальный вид
- Undo при удалении задачи (snackbar-toast 6 секунд)
- **Persistence** в `localStorage` со схема-валидацией и версионированием (`v1`)
- Accessibility: focus-trap в модалках, ARIA-роли, навигация с клавиатуры, фокус-кольца, `prefers-color-scheme`

## Стек

| Слой | Технология |
|------|-----------|
| Bundler | Vite 5 |
| UI | React 18 |
| Язык | TypeScript 5 (strict, `noUncheckedIndexedAccess`) |
| Стили | Tailwind CSS 3 + CSS-переменные для тем |
| State | `useReducer` + Context (action-объекты с типобезопасным `switch`) |
| Persistence | `localStorage` с runtime-валидацией |
| Качество | ESLint + Prettier |

## Архитектура

```
src/
├── main.tsx                # Точка входа, провайдеры, ErrorBoundary
├── App.tsx                 # Корневой компонент, оркестрирует состояние/представления
├── index.css               # Tailwind + дизайн-токены через CSS-переменные
├── types.ts                # Доменные типы (Task, TaskFile, ThemePreference, ...)
├── constants.ts            # Палитры карточек, дефолтные проекты, ключи storage, хоткеи
│
├── lib/                    # Чистые утилиты без React
│   ├── cn.ts               # Объединение className
│   ├── date.ts             # Даты, форматирование, isOverdue
│   ├── id.ts               # crypto.randomUUID() с фолбэком
│   └── storage.ts          # Версионированный typed-storage
│
├── hooks/                  # Переиспользуемая логика
│   ├── useTheme.ts         # Тема + системная + persistence
│   ├── useSpeechRecognition.ts
│   ├── useFocusTrap.ts     # Focus-trap для модалок
│   ├── useLockBodyScroll.ts
│   └── useHotkeys.ts       # Глобальные хоткеи (игнорят инпуты)
│
├── state/
│   ├── tasksReducer.ts     # Чистый reducer + типобезопасные actions
│   ├── TasksContext.tsx    # Provider + автосохранение + хелперы (addTask, deleteTask с undo)
│   └── ToastContext.tsx    # Notification system
│
└── components/             # UI
    ├── Header.tsx
    ├── StatsBar.tsx
    ├── ProjectChips.tsx
    ├── FilterTabs.tsx
    ├── SearchBar.tsx
    ├── TaskCard.tsx        # memo-компонент
    ├── TaskDetail.tsx      # Полный экран редактирования
    ├── AddTaskModal.tsx
    ├── EditProjectsModal.tsx
    ├── ColorPicker.tsx
    ├── DatePicker.tsx
    ├── Chip.tsx
    ├── Modal.tsx           # Portal + focus-trap + lock-scroll + Esc
    ├── FloatingActions.tsx # FAB-кнопки
    ├── Toaster.tsx         # Снэкбары с undo
    ├── EmptyState.tsx
    ├── ErrorBoundary.tsx
    └── Icon.tsx            # SVG-иконки (без иконочных шрифтов)
```

## Запуск

Требуется **Node 18+**.

```bash
npm install
npm run dev          # запустить дев-сервер на http://localhost:5173
npm run build        # type-check + production-сборка
npm run preview      # запустить production-превью
npm run lint
npm run format
npm run typecheck
```

## Ключевые архитектурные решения

1. **Reducer вместо рассыпанных `setState`.** Все мутации списка задач — типобезопасные actions с
   exhaustive switch, что даёт чёткий audit trail и упрощает добавление middleware (история, undo/redo).
2. **Тема через CSS-переменные.** Tailwind ссылается на токены `--color-*`, что позволяет
   менять палитру через `html.dark` без перерендера React-компонентов.
3. **Schema-валидация при загрузке.** `loadState` проверяет shape сохранённого state и игнорирует
   повреждённые данные — пользователь не потеряет приложение из-за битого localStorage.
4. **Debounced persist** (150ms) предотвращает блокирующие writes на каждом keystroke.
5. **Focus-trap + restore focus** в модалках — обязательное a11y-требование для overlay-компонентов.
6. **`useHotkeys` игнорирует поля ввода** — пользователь не получит «N» вместо буквы в названии задачи.
7. **Undo через snapshot** в reducer-actions: `deleteTask` возвращает `{ undo }`, который вставляет
   задачу обратно по сохранённому индексу.

## Android APK

Проект обёрнут в Capacitor — собирается в нативный `.apk`.

- **Без локальной установки** Android SDK: GitHub Actions workflow `.github/workflows/android-apk.yml` собирает APK при каждом пуше. Артефакт скачивается из вкладки **Actions**.
- **Локально** (нужен Java JDK 21 + Android Studio): `npm run cap:sync && cd android && ./gradlew assembleDebug`.

Подробности и release-подпись: [BUILD_APK.md](./BUILD_APK.md).

## Дальнейшие улучшения

- Нативные `@capacitor/local-notifications` для напоминаний в APK
- Sync через бэкенд (CRDT / WebSocket)
- Unit-тесты reducer'а (Vitest)
- Импорт / экспорт JSON
- iOS-сборка (`npx cap add ios`)
