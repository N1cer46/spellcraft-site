import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check } from "lucide-react";
import { toast } from "sonner";
import {
  atelierOrders,
  ORDERS_STORAGE_KEY,
  readCompletedOrders,
  solvesOrder,
  type AtelierOrder,
  type OrderSceneId,
} from "@/data/atelier-orders";
import {
  byId,
  spellRecipes,
  symbolImage,
  type SpellRecipe,
} from "@/data/spellbook";
import type { DrawingPreferences } from "@/lib/mastery-rewards";
import SpellCanvas from "./SpellCanvas";
import OrderIllustration from "./OrderIllustration";

const ignoreReadings = () => {};

function initialProgress() {
  try {
    return { ids: readCompletedOrders(window.localStorage), warning: "" };
  } catch {
    return {
      ids: [],
      warning: "Не удалось прочитать список выполненных поручений.",
    };
  }
}

export default function AtelierOrders({
  drawingPreferences,
}: {
  drawingPreferences?: DrawingPreferences;
}) {
  const [progress, setProgress] = useState(initialProgress);
  const [order, setOrder] = useState<AtelierOrder | null>(null);
  const [resultState, setResultState] = useState<
    "drawing" | "revealing" | "complete"
  >("drawing");
  const solved = resultState !== "drawing";
  const [attempt, setAttempt] = useState(0);
  const [recipe, setRecipe] = useState<SpellRecipe | null>(null);
  const [feedback, setFeedback] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const lastOrder = useRef<OrderSceneId | null>(null);
  const selectedId = order?.id;

  useEffect(() => {
    if (selectedId) {
      heading.current?.focus();
    } else if (lastOrder.current) {
      document.getElementById(`order-${lastOrder.current}`)?.focus();
    }
  }, [selectedId]);

  function open(next: AtelierOrder) {
    lastOrder.current = next.id;
    setOrder(next);
    setResultState(progress.ids.includes(next.id) ? "complete" : "drawing");
    setRecipe(null);
    setFeedback("");
    setAttempt(0);
  }

  function retry() {
    setResultState("drawing");
    setRecipe(null);
    setFeedback("");
    setAttempt(value => value + 1);
    requestAnimationFrame(() =>
      desk.current
        ?.querySelector<HTMLCanvasElement>("canvas.drawing-canvas")
        ?.focus()
    );
  }

  function applySpell(current: AtelierOrder, spell: SpellRecipe) {
    if (!solvesOrder(current, spell.id)) {
      const message = `«${spell.name}» активировано, но поручение ещё не выполнено.`;
      setFeedback(message);
      toast(message);
      return;
    }
    const ids = Array.from(new Set([...progress.ids, current.id]));
    try {
      const stored = readCompletedOrders(window.localStorage);
      const all = Array.from(new Set([...stored, ...ids]));
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(all));
      setProgress({ ids: all, warning: "" });
    } catch {
      setProgress({
        ids,
        warning:
          "Поручение засчитано в этой сессии. Сохранить результат в браузере не удалось.",
      });
    }
    setFeedback("");
    setResultState("revealing");
    requestAnimationFrame(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
  }

  if (!order) {
    return (
      <main className="orders-page" aria-labelledby="orders-title">
        <header className="orders-heading">
          <div>
            <h1 id="orders-title" ref={heading} tabIndex={-1}>
              Поручения ателье
            </h1>
            <p>
              Примените заклинания из гримуара и посмотрите, как они меняют
              сцену.
            </p>
          </div>
          <div className="orders-progress">
            <label htmlFor="orders-progress">
              Выполнено {progress.ids.length} из {atelierOrders.length}
            </label>
            <progress
              id="orders-progress"
              value={progress.ids.length}
              max={atelierOrders.length}
            />
          </div>
        </header>
        {progress.warning && (
          <p className="order-warning" role="status">
            {progress.warning}
          </p>
        )}
        <ul className="orders-index">
          {atelierOrders.map(item => {
            const formula = spellRecipes.find(
              spell => spell.id === item.solutions[0]
            );
            const glyph = byId(formula?.sigilId);
            const complete = progress.ids.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="order-index-entry"
                  id={`order-${item.id}`}
                  onClick={() => open(item)}
                >
                  {glyph && (
                    <span className="order-seal">
                      <img src={symbolImage(glyph)} alt="" />
                    </span>
                  )}
                  <span className="order-index-copy">
                    <strong>{item.title}</strong>
                    <span>{item.brief}</span>
                  </span>
                  {complete ? (
                    <span className="order-index-done">
                      <Check size={18} aria-hidden="true" />
                      <span className="sr-only">Выполнено</span>
                    </span>
                  ) : (
                    <ArrowRight size={18} aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </main>
    );
  }

  const next = atelierOrders.find(item => !progress.ids.includes(item.id));
  const suggested = spellRecipes.find(spell => spell.id === order.solutions[0]);
  const alternatives = order.solutions
    .slice(1)
    .map(id => spellRecipes.find(spell => spell.id === id)?.name)
    .filter(Boolean);

  return (
    <main className="orders-page" aria-labelledby="order-title">
      <button
        type="button"
        className="order-back"
        onClick={() => setOrder(null)}
      >
        <ArrowLeft size={16} aria-hidden="true" /> Все поручения
      </button>
      <header className="orders-heading orders-heading-detail">
        <div>
          <h1 id="order-title" ref={heading} tabIndex={-1}>
            {order.title}
          </h1>
          <p>{order.brief}</p>
        </div>
      </header>
      <div className="order-workspace">
        <div className="order-notes">
          {!solved && (
            <figure className="order-scene">
              <OrderIllustration
                scene={order.id}
                solved={false}
                label={order.before}
              />
              <figcaption>{order.before}</figcaption>
            </figure>
          )}
          {!solved && (
            <p className="order-instructions">
              Нарисуйте глиф, разместите указатели по четырём сторонам и
              замкните круг.
            </p>
          )}
          <details className="order-hint">
            <summary>
              <BookOpen size={17} aria-hidden="true" /> Подсказка из гримуара
            </summary>
            <p>{order.hint}</p>
            {suggested && (
              <>
                <p>
                  Подходящая формула — <strong>«{suggested.name}»</strong>.
                </p>
                {alternatives.length > 0 && (
                  <p>Также подойдёт «{alternatives.join("», «")}».</p>
                )}
                {!solved && (
                  <button
                    type="button"
                    className="order-button"
                    aria-pressed={Boolean(recipe)}
                    onClick={() => setRecipe(recipe ? null : suggested)}
                  >
                    {recipe ? "Скрыть шаблон" : "Показать шаблон на листе"}
                  </button>
                )}
              </>
            )}
          </details>
        </div>
        {solved ? (
          <section className="order-result">
            <h2 ref={result} tabIndex={-1}>
              <Check size={22} aria-hidden="true" /> Поручение выполнено
            </h2>
            <figure className="order-scene">
              <OrderIllustration
                scene={order.id}
                solved
                animate={resultState === "revealing"}
                label={order.after}
              />
              <figcaption>{order.after}</figcaption>
            </figure>
            {progress.warning && (
              <p className="order-warning" role="status">
                {progress.warning}
              </p>
            )}
            <div className="order-actions">
              {next && (
                <button
                  type="button"
                  className="order-button order-primary"
                  onClick={() => open(next)}
                >
                  Следующее поручение{" "}
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
              <button type="button" className="order-button" onClick={retry}>
                Повторить поручение
              </button>
            </div>
          </section>
        ) : (
          <div className="order-drawing" ref={desk}>
            {feedback && (
              <p className="order-feedback">
                {feedback} Сверьтесь с подсказкой или попробуйте другой сигил.
              </p>
            )}
            <SpellCanvas
              key={`${order.id}:${attempt}`}
              selectedRecipe={recipe}
              drawingPreferences={drawingPreferences}
              onRecognitionChange={ignoreReadings}
              onSpellCast={spell => applySpell(order, spell)}
            />
          </div>
        )}
      </div>
    </main>
  );
}
