import React, { useEffect, useRef } from "react";

// Singleton container for active tooltip DOM element
let activeTooltipEl = null;
let currentTargetEl = null;
let hideTimeout = null;
let showTimeout = null;
let rafId = null;

/**
 * Normalizes Bootstrap 5.3 placement strings
 */
function normalizePlacement(rawPlacement) {
  if (!rawPlacement) return "top";
  const p = rawPlacement.toLowerCase().trim();
  if (p === "left") return "start";
  if (p === "right") return "end";
  if (["top", "bottom", "start", "end"].includes(p)) return p;
  return "top";
}

/**
 * Calculates optimal position with boundary auto-flipping and arrow centering
 */
function calculatePosition(targetRect, tooltipWidth, tooltipHeight, preferredPlacement) {
  const margin = 8; // distance from target
  const padding = 8; // min viewport boundary padding
  const vWidth = window.innerWidth;
  const vHeight = window.innerHeight;

  let placement = preferredPlacement;

  // Auto-flip logic
  if (placement === "top" && targetRect.top - tooltipHeight - margin < padding) {
    if (vHeight - targetRect.bottom - margin >= tooltipHeight + padding) {
      placement = "bottom";
    }
  } else if (placement === "bottom" && targetRect.bottom + margin + tooltipHeight > vHeight - padding) {
    if (targetRect.top - margin >= tooltipHeight + padding) {
      placement = "top";
    }
  } else if (placement === "start" && targetRect.left - tooltipWidth - margin < padding) {
    if (vWidth - targetRect.right - margin >= tooltipWidth + padding) {
      placement = "end";
    }
  } else if (placement === "end" && targetRect.right + margin + tooltipWidth > vWidth - padding) {
    if (targetRect.left - margin >= tooltipWidth + padding) {
      placement = "start";
    }
  }

  let top = 0;
  let left = 0;
  let arrowOffset = null;

  if (placement === "top" || placement === "bottom") {
    if (placement === "top") {
      top = targetRect.top - tooltipHeight - margin;
    } else {
      top = targetRect.bottom + margin;
    }

    // Horizontal alignment (center aligned to target)
    const targetCenterX = targetRect.left + targetRect.width / 2;
    left = targetCenterX - tooltipWidth / 2;

    // Viewport clamping
    const clampedLeft = Math.max(padding, Math.min(left, vWidth - tooltipWidth - padding));
    arrowOffset = targetCenterX - clampedLeft;
    // Keep arrow inside tooltip border radius
    arrowOffset = Math.max(14, Math.min(arrowOffset, tooltipWidth - 14));
    left = clampedLeft;
  } else {
    // placement is "start" or "end"
    if (placement === "start") {
      left = targetRect.left - tooltipWidth - margin;
    } else {
      left = targetRect.right + margin;
    }

    // Vertical alignment (center aligned to target)
    const targetCenterY = targetRect.top + targetRect.height / 2;
    top = targetCenterY - tooltipHeight / 2;

    // Viewport clamping
    const clampedTop = Math.max(padding, Math.min(top, vHeight - tooltipHeight - padding));
    arrowOffset = targetCenterY - clampedTop;
    arrowOffset = Math.max(12, Math.min(arrowOffset, tooltipHeight - 12));
    top = clampedTop;
  }

  return { top, left, placement, arrowOffset };
}

/**
 * Creates and shows the Bootstrap 5.3 Tooltip DOM node
 */
function showTooltip(el, text, placement = "top", customClass = "") {
  if (!text || typeof document === "undefined") return;

  clearTimeout(hideTimeout);
  clearTimeout(showTimeout);
  if (rafId) cancelAnimationFrame(rafId);

  // Remove existing tooltip immediately if targeting another element
  if (activeTooltipEl && currentTargetEl !== el) {
    activeTooltipEl.remove();
    activeTooltipEl = null;
  }

  currentTargetEl = el;

  const resolvedPlacement = normalizePlacement(
    placement || el.getAttribute("data-bs-placement") || el.getAttribute("data-placement") || "top"
  );
  const userCustomClass = customClass || el.getAttribute("data-bs-custom-class") || "";

  // Create tooltip DOM tree according to Bootstrap 5.3 specification
  const tooltip = document.createElement("div");
  tooltip.className = `tooltip bs-tooltip-${resolvedPlacement} fade ${userCustomClass}`.trim();
  tooltip.setAttribute("role", "tooltip");

  const arrow = document.createElement("div");
  arrow.className = "tooltip-arrow";
  tooltip.appendChild(arrow);

  const inner = document.createElement("div");
  inner.className = "tooltip-inner";

  // Check if HTML rendering is explicitly enabled
  const allowHtml = el.getAttribute("data-bs-html") === "true";
  if (allowHtml) {
    inner.innerHTML = text;
  } else {
    inner.textContent = text;
  }
  tooltip.appendChild(inner);

  // Measure initial size offscreen
  tooltip.style.position = "fixed";
  tooltip.style.top = "-9999px";
  tooltip.style.left = "-9999px";
  tooltip.style.visibility = "hidden";
  tooltip.style.opacity = "0";
  document.body.appendChild(tooltip);

  rafId = requestAnimationFrame(() => {
    if (!tooltip.isConnected || currentTargetEl !== el) {
      tooltip.remove();
      return;
    }

    const targetRect = el.getBoundingClientRect();

    // If target element is hidden/collapsed, abort
    if (targetRect.width === 0 && targetRect.height === 0) {
      tooltip.remove();
      return;
    }

    const tooltipWidth = tooltip.offsetWidth;
    const tooltipHeight = tooltip.offsetHeight;

    const pos = calculatePosition(targetRect, tooltipWidth, tooltipHeight, resolvedPlacement);

    // Update class name if placement flipped
    tooltip.className = `tooltip bs-tooltip-${pos.placement} fade ${userCustomClass}`.trim();
    tooltip.style.top = `${Math.round(pos.top)}px`;
    tooltip.style.left = `${Math.round(pos.left)}px`;
    tooltip.style.visibility = "visible";

    // Adjust arrow offset if calculated
    if (pos.arrowOffset !== null) {
      if (pos.placement === "top" || pos.placement === "bottom") {
        arrow.style.left = `${Math.round(pos.arrowOffset)}px`;
        arrow.style.transform = "translateX(-50%)";
        arrow.style.top = "";
      } else {
        arrow.style.top = `${Math.round(pos.arrowOffset)}px`;
        arrow.style.transform = "translateY(-50%)";
        arrow.style.left = "";
      }
    }

    activeTooltipEl = tooltip;

    // Trigger Bootstrap fade-in
    rafId = requestAnimationFrame(() => {
      if (tooltip.isConnected) {
        tooltip.style.opacity = "";
        tooltip.classList.add("show");
      }
    });
  });
}

/**
 * Hides and removes the active tooltip DOM element
 */
function hideTooltip(immediate = false) {
  clearTimeout(showTimeout);
  if (rafId) cancelAnimationFrame(rafId);

  const tooltipToHide = activeTooltipEl;
  if (!tooltipToHide) {
    currentTargetEl = null;
    return;
  }

  if (immediate) {
    clearTimeout(hideTimeout);
    tooltipToHide.remove();
    if (activeTooltipEl === tooltipToHide) activeTooltipEl = null;
    currentTargetEl = null;
    return;
  }

  tooltipToHide.classList.remove("show");
  clearTimeout(hideTimeout);
  hideTimeout = setTimeout(() => {
    tooltipToHide.remove();
    if (activeTooltipEl === tooltipToHide) {
      activeTooltipEl = null;
      currentTargetEl = null;
    }
  }, 150); // Matches Bootstrap .fade transition (150ms)
}

function findTooltipTarget(target) {
  if (!target || !(target instanceof Element)) return null;

  // Ignore native iframes or tooltip elements themselves
  if (target.tagName.toLowerCase() === "iframe" || target.closest(".tooltip")) return null;

  // Opt-in only: an element must explicitly request the custom tooltip via
  // data-bs-toggle="tooltip" (or data-tooltip / data-bs-title). A bare
  // title="..." attribute on its own no longer triggers this tooltip — it's
  // left alone as a native browser tooltip (or no tooltip, if the browser
  // suppresses it) so the rest of the app isn't affected.
  return target.closest(
    '[data-bs-toggle="tooltip"], [data-tooltip], [data-bs-title]'
  );
}
/**
 * Global Event Delegation Engine
 * Intercepts title attributes and renders authentic Bootstrap 5.3 tooltips for everything
 */
export function initBootstrapTooltips() {
  if (typeof window === "undefined" || window.__bootstrap_tooltips_initialized) {
    return;
  }
  window.__bootstrap_tooltips_initialized = true;

  const handlePointerOver = (e) => {
    const el = findTooltipTarget(e.target);
    if (!el) return;

    if (currentTargetEl === el && (activeTooltipEl || showTimeout)) {
      return; // Already tracking or showing for this target
    }

    // Stash and suppress native title attribute so ugly OS tooltip never shows
    let text = el.getAttribute("data-bs-title") || el.getAttribute("data-tooltip");
    const nativeTitle = el.getAttribute("title");

    if (nativeTitle && nativeTitle.trim() !== "") {
      text = nativeTitle.trim();
      el.setAttribute("data-bs-original-title", text);
      el.removeAttribute("title");
    } else if (!text) {
      text = el.getAttribute("data-bs-original-title");
    }

    if (!text || text.trim() === "") return;

    // Fast show with small buffer to prevent flicker during fast traversal
    clearTimeout(showTimeout);
    showTimeout = setTimeout(() => {
      if (el.matches(":hover") || el === document.activeElement) {
        showTooltip(el, text);
      }
    }, 60);
  };

  const handlePointerOut = (e) => {
    const el = findTooltipTarget(e.target);
    if (!el) return;

    // If mouse only moved to a child element inside this same target, do not hide
    if (e.relatedTarget && el.contains(e.relatedTarget)) {
      return;
    }

    // Restore title attribute when pointer leaves
    const origTitle = el.getAttribute("data-bs-original-title");
    if (origTitle && !el.hasAttribute("title")) {
      el.setAttribute("title", origTitle);
    }

    hideTooltip(false);
  };

  const handleClickOrPointerDown = () => {
    hideTooltip(true);
  };

  const handleScroll = () => {
    if (activeTooltipEl) {
      hideTooltip(true);
    }
  };

  // Passive event listeners for maximum UI performance
  document.addEventListener("pointerover", handlePointerOver, { passive: true });
  document.addEventListener("pointerout", handlePointerOut, { passive: true });
  document.addEventListener("focusin", handlePointerOver, { passive: true });
  document.addEventListener("focusout", handlePointerOut, { passive: true });
  document.addEventListener("pointerdown", handleClickOrPointerDown, { passive: true });
  window.addEventListener("scroll", handleScroll, { passive: true, capture: true });

  // Cleanup on element mutations if target removed from DOM
  const observer = new MutationObserver(() => {
    if (currentTargetEl && !currentTargetEl.isConnected) {
      hideTooltip(true);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });

  return () => {
    document.removeEventListener("pointerover", handlePointerOver);
    document.removeEventListener("pointerout", handlePointerOut);
    document.removeEventListener("focusin", handlePointerOver);
    document.removeEventListener("focusout", handlePointerOut);
    document.removeEventListener("pointerdown", handleClickOrPointerDown);
    window.removeEventListener("scroll", handleScroll, { capture: true });
    observer.disconnect();
    window.__bootstrap_tooltips_initialized = false;
  };
}

/**
 * Reusable Declarative React Bootstrap Tooltip Component
 * Usage:
 * <BootstrapTooltip title="Settings" placement="bottom">
 *   <button>Settings</button>
 * </BootstrapTooltip>
 */
export default function BootstrapTooltip({
  title,
  placement = "top",
  customClass = "",
  html = false,
  children,
}) {
  const childRef = useRef(null);

  if (!title || !React.isValidElement(children)) {
    return children;
  }

  const handleMouseEnter = (e) => {
    if (childRef.current) {
      showTooltip(childRef.current, title, placement, customClass);
    }
    if (children.props.onMouseEnter) {
      children.props.onMouseEnter(e);
    }
  };

  const handleMouseLeave = (e) => {
    hideTooltip(false);
    if (children.props.onMouseLeave) {
      children.props.onMouseLeave(e);
    }
  };

  const handleClick = (e) => {
    hideTooltip(true);
    if (children.props.onClick) {
      children.props.onClick(e);
    }
  };

  return React.cloneElement(children, {
    ref: (node) => {
      childRef.current = node;
      const { ref } = children;
      if (typeof ref === "function") ref(node);
      else if (ref && typeof ref === "object") ref.current = node;
    },
    "data-bs-toggle": "tooltip",
    "data-bs-placement": placement,
    "data-bs-title": typeof title === "string" ? title : undefined,
    "data-bs-custom-class": customClass || undefined,
    "data-bs-html": html ? "true" : undefined,
    onMouseEnter: handleMouseEnter,
    onMouseLeave: handleMouseLeave,
    onClick: handleClick,
  });
}
