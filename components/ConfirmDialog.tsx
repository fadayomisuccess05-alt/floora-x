"use client";

import { useState, useCallback } from "react";
import { createContext, useContext } from "react";

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
};

type ConfirmState = {
  isOpen: boolean;
  options: ConfirmOptions | null;
  resolve: ((value: boolean) => void) | null;
};

const ConfirmContext = createContext<{
  confirm: (options: ConfirmOptions) => Promise<boolean>;
} | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ConfirmState>({
    isOpen: false,
    options: null,
    resolve: null,
  });

  const confirm = useCallback((options: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({
        isOpen: true,
        options: {
          title: "Confirm",
          confirmLabel: "Confirm",
          cancelLabel: "Cancel",
          variant: "primary",
          ...options,
        },
        resolve,
      });
    });
  }, []);

  const close = useCallback((result: boolean) => {
    setState((s) => {
      s.resolve?.(result);
      return { isOpen: false, options: null, resolve: null };
    });
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {state.isOpen && state.options && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => close(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              id="confirm-title"
              className="text-lg font-bold text-navy"
            >
              {state.options.title}
            </h3>
            <p className="mt-3 text-ink">{state.options.message}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => close(false)}
                className="rounded-xl border border-navy/15 px-4 py-2 text-sm font-semibold text-navy transition hover:bg-mist"
              >
                {state.options.cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => close(true)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  state.options.variant === "danger"
                    ? "bg-navy text-white hover:bg-navy/90"
                    : "bg-amber text-navy hover:bg-amber/90"
                }`}
              >
                {state.options.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within a ConfirmProvider");
  }
  return ctx.confirm;
}
