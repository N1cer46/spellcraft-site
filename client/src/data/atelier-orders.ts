export type OrderSceneId =
  | "campfire"
  | "basin"
  | "garden"
  | "window"
  | "crossing"
  | "feather"
  | "shield"
  | "flower"
  | "beacon"
  | "prism";

export type AtelierOrder = {
  id: OrderSceneId;
  title: string;
  brief: string;
  before: string;
  after: string;
  hint: string;
  solutions: readonly [string, ...string[]];
};

export const atelierOrders: readonly AtelierOrder[] = [
  {
    id: "campfire",
    title: "Разжечь костёр",
    brief:
      "На лесной стоянке скоро стемнеет. Зажги сложенные поленья заклинанием.",
    before: "Поленья лежат в холодном очаге.",
    after: "Поленья загорелись. У костра стало светло и тепло.",
    hint: "Подойдёт направленное или устойчивое пламя.",
    solutions: ["fire-lance", "fire-column"],
  },
  {
    id: "basin",
    title: "Наполнить чашу",
    brief:
      "В мастерской кончилась вода для кистей. Собери чистую воду над пустой чашей.",
    before: "Пустая чаша стоит на каменном столе.",
    after: "Чаша наполнилась чистой водой.",
    hint: "Собери воду в устойчивую парящую сферу над чашей.",
    solutions: ["water-orb"],
  },
  {
    id: "garden",
    title: "Полить грядку",
    brief: "Молодые ростки поникли. Вызови дождь над всей грядкой.",
    before: "Ростки склонились над сухой землёй.",
    after: "Дождь увлажнил почву, и ростки расправились.",
    hint: "Ищи формулу, которая распределяет воду в пределах области.",
    solutions: ["rainfield"],
  },
  {
    id: "window",
    title: "Заглянуть в тёмную нишу",
    brief: "В глубине ниши лежит потерянный ключ. Сделай его видимым.",
    before: "Ниша погружена в темноту.",
    after: "В световом окне показался потерянный ключ.",
    hint: "Нужно устойчивое световое окно, открывающее скрытые предметы.",
    solutions: ["light-window"],
  },
  {
    id: "crossing",
    title: "Перешагнуть ручей",
    brief: "Камни скрылись под водой. Создай воздушную опору над ручьём.",
    before: "Между берегами остался широкий просвет.",
    after: "Над водой появилась опора для шага.",
    hint: "Подними воздух снизу и удержи его в вихре под ногами.",
    solutions: ["wind-step"],
  },
  {
    id: "feather",
    title: "Сдуть пыль с карты",
    brief:
      "На старой карте ничего не разобрать. Очисти её лёгким потоком воздуха.",
    before: "Пыль закрывает линии на карте.",
    after: "Пыль ушла, и на карте снова видно тропу.",
    hint: "Подойдёт мягкий бриз или поток, направленный вдоль карты.",
    solutions: ["clear-breeze", "wind-channel"],
  },
  {
    id: "shield",
    title: "Укрыть рукопись",
    brief:
      "С открытого окна летят капли. Укрой раскрытую рукопись защитным куполом.",
    before: "Капли падают на раскрытые страницы.",
    after: "Купол отвёл капли в стороны. Страницы остались сухими.",
    hint: "Нужен закреплённый барьер вокруг небольшой области.",
    solutions: ["sealed-barrier"],
  },
  {
    id: "flower",
    title: "Раскрыть бутон",
    brief:
      "В оранжерее ждут первого цветка. Помоги закрытому бутону раскрыться.",
    before: "На стебле держится закрытый бутон.",
    after: "Бутон раскрылся, и над горшком появился цветок.",
    hint: "Используй глиф цветка и формулу радиального роста.",
    solutions: ["bloom"],
  },
  {
    id: "beacon",
    title: "Подать сигнал с башни",
    brief: "Возвращающимся ученикам нужен ориентир. Подними свет над башней.",
    before: "Вершина башни теряется в сумерках.",
    after: "Над башней зажёгся световой столб, видимый издалека.",
    hint: "Подойдёт световая формула с высоким повторяющимся импульсом.",
    solutions: ["light-beacon"],
  },
  {
    id: "prism",
    title: "Проявить звезду на стене",
    brief:
      "На стене есть скрытая отметка. Направь на неё отражённый свет через призму.",
    before: "На стене виден только слабый контур.",
    after: "Призма направила свет на стену, и отметка засветилась.",
    hint: "Собери чистый свет в гранёную зеркальную форму.",
    solutions: ["prism-mirror"],
  },
];

export const ORDERS_STORAGE_KEY = "spellcraft.orders.v1";

export function solvesOrder(order: AtelierOrder, recipeId: string): boolean {
  return order.solutions.includes(recipeId);
}

export function readCompletedOrders(
  storage: Pick<Storage, "getItem">
): OrderSceneId[] {
  const raw = storage.getItem(ORDERS_STORAGE_KEY);
  if (!raw) return [];
  const data: unknown = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("Повреждён список поручений.");
  return atelierOrders
    .filter(order => data.includes(order.id))
    .map(order => order.id);
}
