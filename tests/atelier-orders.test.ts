import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import * as orders from "../client/src/data/atelier-orders";
import * as spellbook from "../client/src/data/spellbook";

test("every order has a distinct scene and at least one usable grimoire formula", () => {
  const { atelierOrders } = orders;
  assert.equal(atelierOrders.length, 10);
  assert.equal(new Set(atelierOrders.map(order => order.id)).size, 10);
  const templates = JSON.parse(
    readFileSync("client/public/reference-templates.json", "utf8")
  );
  for (const order of atelierOrders) {
    assert.notEqual(order.before, order.after);
    for (const id of order.solutions) {
      const recipe = spellbook.spellRecipes.find(item => item.id === id);
      assert.ok(recipe, id);
      assert.ok(
        [recipe.sigilId, ...recipe.requiredMarkIds].every(
          symbol => templates[symbol]?.length
        ),
        id
      );
      assert.ok(orders.solvesOrder(order, id));
    }
    assert.equal(orders.solvesOrder(order, "custom:unrelated"), false);
  }
  assert.equal(orders.solvesOrder(atelierOrders[0], "water-orb"), false);
});

test("campfire changes only after a correct cast; completion persists and can be replayed", t => {
  const values = new Map<string, string>([
    [orders.ORDERS_STORAGE_KEY, '["unknown","basin","basin"]'],
  ]);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  };
  const beforeWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  const beforeFrame = Object.getOwnPropertyDescriptor(
    globalThis,
    "requestAnimationFrame"
  );
  Object.defineProperty(globalThis, "window", {
    value: { localStorage: storage },
    configurable: true,
  });
  Object.defineProperty(globalThis, "requestAnimationFrame", {
    value: () => 1,
    configurable: true,
  });
  t.after(() => {
    if (beforeWindow) Object.defineProperty(globalThis, "window", beforeWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (beforeFrame)
      Object.defineProperty(globalThis, "requestAnimationFrame", beforeFrame);
    else Reflect.deleteProperty(globalThis, "requestAnimationFrame");
  });

  const hooks: unknown[] = [];
  let cursor = 0;
  const react = {
    useEffect: () => {},
    useState(initial: unknown) {
      const index = cursor++;
      if (!(index in hooks))
        hooks[index] = typeof initial === "function" ? initial() : initial;
      return [
        hooks[index],
        (value: unknown) => {
          hooks[index] =
            typeof value === "function" ? value(hooks[index]) : value;
        },
      ];
    },
    useRef(initial: unknown) {
      const index = cursor++;
      return (hooks[index] ??= { current: initial });
    },
  };
  type Node = { type: unknown; props: Record<string, any> };
  const jsx = (type: unknown, props: Node["props"]): Node => ({ type, props });
  const canvas = () => null;
  const illustration = () => null;
  const modules: Record<string, unknown> = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx },
    "lucide-react": {},
    sonner: { toast: () => {} },
    "@/data/atelier-orders": orders,
    "@/data/spellbook": { ...spellbook, symbolImage: () => "/symbol.png" },
    "./SpellCanvas": { default: canvas },
    "./OrderIllustration": { default: illustration },
  };
  const source = ts.transpileModule(
    readFileSync("client/src/components/AtelierOrders.tsx", "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
      },
    }
  ).outputText;
  const module = { exports: {} as { default: (props: object) => Node } };
  new Function("require", "module", "exports", source)(
    (id: string) => modules[id],
    module,
    module.exports
  );

  const render = () => {
    cursor = 0;
    return module.exports.default({});
  };
  function find(
    tree: unknown,
    predicate: (node: Node) => boolean
  ): Node | undefined {
    if (!tree || typeof tree !== "object" || !("props" in tree)) return;
    const node = tree as Node;
    if (predicate(node)) return node;
    return [node.props.children]
      .flat(Infinity)
      .map(child => find(child, predicate))
      .find(Boolean);
  }
  const get = (tree: Node, type: unknown) =>
    find(tree, node => node.type === type)!;
  const click = (tree: Node, text: string) =>
    find(
      tree,
      node =>
        node.type === "button" &&
        [node.props.children].flat(Infinity).includes(text)
    )!.props.onClick();
  const recipe = (id: string) =>
    spellbook.spellRecipes.find(item => item.id === id)!;

  assert.deepEqual(orders.readCompletedOrders(storage), ["basin"]);
  find(render(), node => node.props.id === "order-campfire")!.props.onClick();
  let view = render();
  assert.equal(get(view, illustration).props.solved, false);
  assert.equal(get(view, canvas).props.selectedRecipe, null);
  click(view, "Показать шаблон на листе");
  view = render();
  assert.equal(get(view, canvas).props.selectedRecipe.id, "fire-lance");
  get(view, canvas).props.onSpellCast(recipe("water-orb"));
  view = render();
  assert.equal(get(view, illustration).props.solved, false);
  assert.deepEqual(orders.readCompletedOrders(storage), ["basin"]);
  get(view, canvas).props.onSpellCast(recipe("fire-column"));
  view = render();
  assert.equal(get(view, illustration).props.solved, true);
  assert.equal(get(view, illustration).props.animate, true);
  assert.equal(get(view, canvas), undefined);
  assert.deepEqual(orders.readCompletedOrders(storage), ["campfire", "basin"]);
  click(view, "Повторить поручение");
  view = render();
  assert.equal(get(view, illustration).props.solved, false);
  assert.deepEqual(orders.readCompletedOrders(storage), ["campfire", "basin"]);
  hooks.length = 0;
  find(render(), node => node.props.id === "order-campfire")!.props.onClick();
  view = render();
  assert.equal(get(view, illustration).props.solved, true);
  assert.equal(get(view, illustration).props.animate, false);
});
