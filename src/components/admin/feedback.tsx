"use client";

/* The panel's own messages, instead of the browser's alert() and confirm():
   - toast(): a short note in the corner that leaves by itself
   - ask(): a yes/no dialog (native <dialog>: focus stays inside, Esc cancels)
   - unsaved edits: a form reports them with useUnsaved(), and leave() asks
     before the panel moves somewhere else and drops them */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";

type Ask = { title: string; body?: string; ok: string; cancel?: string; danger?: boolean };
type Toast = { id: number; text: string; tone: "ok" | "err" };
type Ctx = {
  toast: (text: string, tone?: Toast["tone"]) => void;
  ask: (q: Ask) => Promise<boolean>;
  setDirty: (on: boolean) => void;
  leave: () => Promise<boolean>;
};

const FeedbackContext = createContext<Ctx | null>(null);

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) throw new Error("useFeedback must be used within <Feedback>");
  return ctx;
}

/** tell the panel this form has edits that aren't saved yet */
export function useUnsaved(on: boolean) {
  const { setDirty } = useFeedback();
  useEffect(() => {
    setDirty(on);
    if (!on) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => {
      removeEventListener("beforeunload", warn);
      setDirty(false);
    };
  }, [on, setDirty]);
}

export default function Feedback({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [q, setQ] = useState<Ask | null>(null);
  const box = useRef<HTMLDialogElement>(null);
  const answer = useRef<((yes: boolean) => void) | null>(null);
  const dirty = useRef(false);
  const nextId = useRef(1);

  const toast = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = nextId.current++;
    setToasts((ts) => [...ts.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), tone === "err" ? 7000 : 3500);
  }, []);

  const ask = useCallback(
    (next: Ask) =>
      new Promise<boolean>((resolve) => {
        answer.current?.(false);
        answer.current = resolve;
        setQ(next);
        box.current?.showModal();
      }),
    [],
  );

  const setDirty = useCallback((on: boolean) => {
    dirty.current = on;
  }, []);

  const leave = useCallback(async () => {
    if (!dirty.current) return true;
    return ask({ title: "تغییرات ذخیره نشده", body: "اگر از این صفحه بروید، چیزهایی که نوشته‌اید از بین می‌رود.", ok: "بدون ذخیره برو", cancel: "ماندن و ادامه", danger: true });
  }, [ask]);

  const ctx = useMemo(() => ({ toast, ask, setDirty, leave }), [toast, ask, setDirty, leave]);

  const close = (yes: boolean) => {
    answer.current?.(yes);
    answer.current = null;
    box.current?.close();
  };

  return (
    <FeedbackContext.Provider value={ctx}>
      {children}

      <dialog ref={box} className="adm-ask" aria-labelledby="adm-ask-title" onCancel={() => close(false)} onClick={(e) => e.target === e.currentTarget && close(false)}>
        {q && (
          <div className="adm-ask__in">
            <span className={`adm-ask__icon${q.danger ? " is-danger" : ""}`}>
              <Icon name="alert" />
            </span>
            <h2 id="adm-ask-title">{q.title}</h2>
            {q.body && <p>{q.body}</p>}
            <div className="adm-ask__tools">
              <button type="button" className={`adm-act${q.danger ? " is-danger" : ""}`} onClick={() => close(true)}>
                {q.ok}
              </button>
              <button type="button" className="adm-mini" onClick={() => close(false)}>
                {q.cancel ?? "انصراف"}
              </button>
            </div>
          </div>
        )}
      </dialog>

      <div className="adm-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className={`adm-toast is-${t.tone}`}>
            <Icon name={t.tone === "ok" ? "check" : "alert"} />
            {t.text}
          </p>
        ))}
      </div>
    </FeedbackContext.Provider>
  );
}
