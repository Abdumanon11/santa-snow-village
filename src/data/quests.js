import { HOUSES, DELIVERY, doorPos, BIG_TREE } from './world'

export const GIFTS = [
  // обычные подарки
  [3, -5], [-10, -5], [11, -23], [-31, 3], [31, -3], [-19, -20], [19, 17], [-13, 20],
  [44, -30], [-45, -30], [6, 40], [40, 40], [-24, -46], [53, 3], [-53, -3], [24, 19],
].map(([x, z], i) => ({ id: 'g' + i, x, z }))
  .concat([
    { id: 's0', x: -52, z: -50, secret: true, place: 'Тайная роща' },
    { id: 's1', x: -52, z: 50, secret: true, place: 'Иглу за рекой' },
    { id: 's2', x: 48, z: 48, secret: true, place: 'Заснеженная беседка' },
    { id: 's3', x: 52, z: -50, secret: true, place: 'Старый сарай' },
  ])

export const BELLS = [[-42, 3.5], [43, -24], [20, -45], [-19, 44], [40, 31]].map(([x, z], i) => ({ id: 'b' + i, x, z }))
export const SWITCHES = [[-27.8, 4.8], [27.8, -25.6], [-4.6, -26], [4.8, 37]].map(([x, z], i) => ({ id: 'w' + i, x, z }))
export const RINGS = [[12, 0], [24, -15], [12, -30], [-12, -30], [-24, -15], [-40, 0], [-12, 0], [0, 17]].map(([x, z], i) => ({ id: 'r' + i, x, z }))
export const CAR_START = { x: 9, z: 2, yaw: Math.PI / 2 }

export const NPCS = {
  elf: { name: 'Эльф Искорка', x: -4.5, z: -9.5, yaw: 0.4 },
  granny: { name: 'Бабушка Марфа', x: -15, z: 4.8, yaw: Math.PI },
  boy: { name: 'Мальчик Тимур', x: 20, z: -25.4, yaw: 0 },
  mechanic: { name: 'Механик Болт', x: 14, z: 4.8, yaw: Math.PI },
  snowman: { name: 'Снеговик Пломбир', x: 5, z: 7, yaw: Math.PI },
}

export const QUESTS = [
  {
    id: 'collect', npc: 'elf', title: 'Пропавшие подарки', goal: 8,
    offer: ['Санта, беда! Метель разметала подарки по всей деревне.', 'Найди хотя бы 8 коробок. Они светятся, так что не пропустишь!'],
    task: 'Соберите подарки по деревне',
    progress: (s) => s.gifts.filter((g) => g[0] === 'g' || g[0] === 's').length,
    reward: { sparks: 100, perk: 'boots', text: 'Быстрые валенки: бег стал быстрее' },
    targets: (s) => GIFTS.filter((g) => !g.secret && !s.gifts.includes(g.id)),
  },
  {
    id: 'deliver', npc: 'granny', title: 'Подарки по домам', goal: DELIVERY.length,
    offer: ['Ох, Сантушка, дети уже в окошки смотрят.', 'Отнеси подарки в пять домов. У нужных дверей горят зелёные огоньки.'],
    task: 'Доставьте подарки к дверям (E)',
    progress: (s) => s.delivered.length,
    reward: { sparks: 150, perk: 'magnet', text: 'Волшебный мешок: подарки притягиваются издалека' },
    targets: (s) => HOUSES.filter((h) => DELIVERY.includes(h.id) && !s.delivered.includes(h.id)).map((h) => doorPos(h)),
  },
  {
    id: 'bells', npc: 'boy', title: 'Потерянные бубенцы', goal: BELLS.length,
    offer: ['Дедушка Мороз… ой, Санта! Я растерял бубенцы от оленьей упряжки.', 'Их пять. Кажется, один укатился на маленький мостик!'],
    task: 'Найдите золотые бубенцы',
    progress: (s) => s.bells.length,
    reward: { sparks: 150, perk: 'spring', text: 'Пружинки в ботинках: прыжок стал выше' },
    targets: (s) => BELLS.filter((b) => !s.bells.includes(b.id)),
  },
  {
    id: 'drive', npc: 'mechanic', title: 'Праздничный заезд', goal: RINGS.length,
    offer: ['Моя красная машинка застоялась! Прокати подарки по городу.', 'Садись (E) и проезжай сквозь светящиеся кольца по порядку.'],
    task: 'Проедьте на машине сквозь кольца',
    progress: (s) => s.rings,
    reward: { sparks: 200, perk: 'turbo', text: 'Золотая краска и турбо для машины (Shift)' },
    targets: (s) => [RINGS[s.rings]].filter(Boolean),
  },
  {
    id: 'lights', npc: 'snowman', title: 'Зажечь гирлянды', goal: SWITCHES.length,
    offer: ['Бр-р… то есть ура! Без огней Новый год не найдёт дорогу.', 'Включи четыре рубильника, и гирлянды вспыхнут над улицами.'],
    task: 'Включите рубильники гирлянд (E)',
    progress: (s) => s.switches.length,
    reward: { sparks: 150, perk: 'crown', text: 'Звёздное кольцо под ногами' },
    targets: (s) => SWITCHES.filter((w) => !s.switches.includes(w.id)),
  },
  {
    id: 'final', npc: 'elf', title: 'Финал: Главная ёлка', goal: 1,
    offer: ['Всё готово, Санта! Осталось самое главное.', 'Подойди к большой ёлке на площади и зажги её. Часы вот-вот пробьют двенадцать!'],
    task: 'Зажгите главную ёлку на площади (E)',
    progress: (s) => (s.finished ? 1 : 0),
    reward: { sparks: 500, text: 'Звание «Хранитель Нового года»' },
    targets: () => [{ x: BIG_TREE.x, z: BIG_TREE.z + 4 }],
  },
]
