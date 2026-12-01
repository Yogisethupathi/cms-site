import { gooeyToast } from "goey-toast";

/**
 * Toast helper powered by goey-toast
 * Used for Super Admin panel and dashboard site actions.
 */
export function showToast(message, optionsOrUndo = null, type = "default") {
  if (!message) return;

  const content = typeof message === "string" ? message : (message?.message || message?.text || String(message));
  let options = {};

  if (typeof optionsOrUndo === "function") {
    options.action = {
      label: "Undo",
      onClick: optionsOrUndo,
    };
  } else if (typeof optionsOrUndo === "string") {
    type = optionsOrUndo;
  } else if (optionsOrUndo && typeof optionsOrUndo === "object") {
    if (typeof optionsOrUndo.onUndo === "function") {
      options.action = {
        label: "Undo",
        onClick: optionsOrUndo.onUndo,
      };
    }
    options = { ...options, ...optionsOrUndo };
  }

  if (typeof message === "object" && message !== null) {
    if (message.type && type === "default") {
      type = message.type;
    }
    if (typeof message.onUndo === "function" && !options.action) {
      options.action = {
        label: "Undo",
        onClick: message.onUndo,
      };
    }
  }

  switch (type) {
    case "success":
      return gooeyToast.success(content, options);
    case "error":
      return gooeyToast.error(content, options);
    case "warning":
      return gooeyToast.warning(content, options);
    case "info":
      return gooeyToast.info(content, options);
    default:
      return gooeyToast(content, options);
  }
}

export const toast = Object.assign(
  (msg, opts) => showToast(msg, opts),
  {
    success: (msg, opts) => showToast(msg, opts, "success"),
    error: (msg, opts) => showToast(msg, opts, "error"),
    warning: (msg, opts) => showToast(msg, opts, "warning"),
    info: (msg, opts) => showToast(msg, opts, "info"),
    promise: gooeyToast.promise,
    dismiss: gooeyToast.dismiss,
    update: gooeyToast.update,
  }
);

export { gooeyToast };
export default toast;
