# Санта и Снежная деревня

3D-игра на React + Vite + Three.js (React Three Fiber).

## 🚀 Live Demo

👉 [Играть в браузере](https://abdumanon11.github.io/santa-snow-village/play.html)

## Запуск
Нужен Node.js 20.19+ или 22.12+.

    npm install
    npm run dev           # разработка: http://localhost:5173
    npm run build         # сборка в dist/
    npm run build:single  # вся игра одним файлом: dist-single/index.html

Готовый файл `play.html` открывается двойным щелчком, без установки.

## Новое
C: вид от 1-го и 3-го лица. F: бросить снежок.

G: полёт на санях (Space вверх, Shift вниз). Снежный тролль отнимает 200 очков каждые 30 секунд, если его не сбить снежком (+500). Над главной ёлкой отсчёт до Нового года по часам устройства.

## Управление
WASD / стрелки: движение. Shift: бег. Space: прыжок. E: взаимодействие.
Мышь с зажатой кнопкой: камера, колесо: приближение, V: вид сверху, Esc/P: пауза.
На телефоне: джойстик и кнопки на экране.

## Задания
1. Эльф Искорка: найти 8 подарков.
2. Бабушка Марфа: доставить подарки в 5 домов.
3. Мальчик Тимур: найти 5 бубенцов.
4. Механик Болт: проехать 8 колец на машине.
5. Снеговик Пломбир: включить 4 рубильника гирлянд.
6. Финал: зажечь главную ёлку.
Бонус: 4 секретных золотых подарка.

## Структура src/
- components/ — GameScene, World, Buildings, Trees, SnowSystem, Sky, Player, SantaModel,
  PlayerController, CameraController, Vehicle, NPC, Collectibles, Missions, Footprints, Fireworks, Effects
- styles/ — base.css, menu.css, hud.css
- ui/ — GameUI, MainMenu, Settings, Minimap, TouchControls
- audio/AudioManager.js — звуки и музыка, синтезируются в браузере
- data/ — карта деревни и тексты заданий
- state/ — состояние игры и сохранение в localStorage

## Ассеты и лицензии
Все модели построены кодом, звуки и мелодия синтезированы. Внешних файлов нет,
кроме шрифтов Nunito и Comfortaa (SIL Open Font License, пакеты @fontsource).

## Проверки
    npx esbuild scripts/reach.mjs --bundle --platform=node --format=esm --outfile=reach.mjs && node reach.mjs
    npm run build:single && python3 scripts/play.py   # нужен Python + Playwright
