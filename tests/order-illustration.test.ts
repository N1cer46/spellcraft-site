import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { atelierOrders } from "../client/src/data/atelier-orders";

test("each completed illustration has in-between frames and respects reduced motion", t => {
  const commands: unknown[][] = [];
  const alphas: number[] = [];
  const context = new Proxy(
    {
      globalAlpha: 1,
      createRadialGradient: () => ({ addColorStop() {} }),
      createLinearGradient: () => ({ addColorStop() {} }),
      save() {
        alphas.push(this.globalAlpha);
      },
      restore() {
        this.globalAlpha = alphas.pop()!;
      },
    },
    {
      get(target, key) {
        return (
          Reflect.get(target, key) ??
          ((...args: unknown[]) =>
            commands.push([key, target.globalAlpha, ...args]))
        );
      },
    }
  );
  const canvas = { getContext: () => context };
  let cleanup: (() => void) | undefined;
  const react = {
    useRef: () => ({ current: canvas }),
    useLayoutEffect: (effect: () => void | (() => void)) => {
      cleanup = effect() || undefined;
    },
  };
  const callbacks = new Map<number, FrameRequestCallback>();
  const listeners = new Set<() => void>();
  let nextId = 0;
  let reduced = false;
  const media = {
    get matches() {
      return reduced;
    },
    addEventListener: (_: string, callback: () => void) =>
      listeners.add(callback),
    removeEventListener: (_: string, callback: () => void) =>
      listeners.delete(callback),
  };
  const aWindow = { matchMedia: () => media };
  const source = ts.transpileModule(
    readFileSync("client/src/components/OrderIllustration.tsx", "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
      },
    }
  ).outputText;
  const module = { exports: {} as { default: (props: object) => void } };
  const imports = { react, "react/jsx-runtime": { jsx: () => undefined } };
  new Function(
    "require",
    "module",
    "exports",
    "window",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    source
  )(
    (id: keyof typeof imports) => imports[id],
    module,
    module.exports,
    aWindow,
    (callback: FrameRequestCallback) => {
      callbacks.set(++nextId, callback);
      return nextId;
    },
    (id: number) => callbacks.delete(id)
  );
  t.after(() => cleanup?.());

  function snap() {
    return commands.splice(0);
  }
  function frame(at: number) {
    const [id, callback] = callbacks.entries().next().value!;
    callbacks.delete(id);
    callback(at);
    return snap();
  }
  for (const { id: scene } of atelierOrders) {
    const show = (solved: boolean, animate = false) =>
      module.exports.default({ scene, solved, animate });
    show(false);
    const before = snap();
    show(true);
    const after = snap();
    show(true, true);
    assert.deepEqual(snap(), before, scene);
    assert.deepEqual(frame(0), before, scene);
    const midway = frame(190);
    assert.notDeepEqual(midway, before, scene);
    assert.notDeepEqual(midway, after, scene);
    assert.deepEqual(frame(380), after, scene);
    assert.equal(callbacks.size, 0, scene);
    assert.equal(listeners.size, 0, scene);
    cleanup?.();

    reduced = true;
    show(true, true);
    assert.deepEqual(snap(), after, scene);
    assert.equal(callbacks.size, 0, scene);
    reduced = false;
  }

  module.exports.default({ scene: "campfire", solved: true, animate: true });
  assert.equal(callbacks.size, 1);
  reduced = true;
  for (const listener of listeners) listener();
  assert.equal(callbacks.size, 0);
  assert.equal(listeners.size, 0);

  reduced = false;
  module.exports.default({ scene: "campfire", solved: true, animate: true });
  cleanup?.();
  assert.equal(callbacks.size, 0);
  assert.equal(listeners.size, 0);
});
