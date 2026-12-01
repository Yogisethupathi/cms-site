import { useState, useRef, useEffect, useCallback, isValidElement, cloneElement, Fragment } from "react";
import { Move, Maximize2, Lock } from "lucide-react";

// ── Per-Letter Highlight Helper ──
// Walks whatever was passed as `children` (a plain string, an array of
// strings/elements, or nested elements like <span>Compassionate</span>) and
// wraps every occurrence of `letter` (case-insensitive, original casing
// preserved) in a <span style={{ color }}>. Everything else is left exactly
// as-is — this only ever touches matching characters inside text nodes, so
// existing markup/structure inside children is untouched.
function highlightLetterInNode(node, letter, color) {
  if (!letter) return node;

  if (typeof node === "string") {
    const target = letter.toLowerCase();
    return node.split("").map((char, i) =>
      char.toLowerCase() === target ? (
        <span key={`hl-${i}`} style={{ color }}>
          {char}
        </span>
      ) : (
        char
      )
    );
  }

  if (Array.isArray(node)) {
    return node.map((child, i) => (
      <Fragment key={`hl-frag-${i}`}>{highlightLetterInNode(child, letter, color)}</Fragment>
    ));
  }

  if (isValidElement(node)) {
    return cloneElement(node, {
      children: highlightLetterInNode(node.props.children, letter, color),
    });
  }

  // numbers, null, booleans, etc. — nothing to highlight
  return node;
}

// ── Shared Sibling Registry ──
// Every mounted DraggableBox registers itself here, keyed by the DOM node of
// the `containerRef` it was given (the same container is shared by every
// element in one section — e.g. title/subtitle/badge/buttons all share the
// hero's containerRef). Plain DOM queries can find sibling elements, but
// only this registry lets one box, once dropped, actually reach out and
// move a sibling — because it also stores that sibling's own
// onPositionChange setter, not just its DOM node.
const containerRegistry = new Map(); // containerEl -> Set<{ el, onPositionChange }>

// ── Snapshot Sibling Starting Positions ──
// Captured once, the instant a drag actually begins (not on every tick).
// This is the "home" each sibling glides back to once the dragged box is no
// longer overlapping it — without this, a sibling nudged out of the way
// during a near-miss would stay displaced forever instead of settling back.
function captureSiblingOriginalPositions(container, selfEl) {
  const originals = new Map(); // entry -> { x, y }
  if (!container) return originals;
  const siblingEntries = containerRegistry.get(container);
  if (!siblingEntries) return originals;

  const containerRect = container.getBoundingClientRect();
  siblingEntries.forEach((entry) => {
    if (!entry.el || entry.el === selfEl) return;
    const r = entry.el.getBoundingClientRect();
    originals.set(entry, {
      x: Math.round(r.left - containerRect.left),
      y: Math.round(r.top - containerRect.top),
    });
  });
  return originals;
}

// ── Live Push-Out-Of-The-Way / Glide-Back Overlap Avoidance ──
// Called continuously while a box is being dragged (every pointermove), not
// just once on drop — so surrounding content visibly moves out of the way
// in real time as the box passes over it. Finds every OTHER DraggableBox
// registered against the same container and, for any whose current spot
// overlaps where this box currently is, pushes THAT sibling straight up or
// down — whichever side it's already on — just far enough to clear it (plus
// a small gap). The dragged box itself is never moved by this. Any sibling
// that was previously pushed but is no longer overlapped glides back to the
// exact spot it started the drag at (its captured "original" position),
// so content only ever moves while it's actually in the way. Each pushed
// sibling keeps its own horizontal (x) position — only its vertical (y)
// changes.
function resolveSiblingOverlap(targetPos, boxWidth, boxHeight, container, selfEl, originalPositions) {
  if (!container || !selfEl || !targetPos) return;
  const siblingEntries = containerRegistry.get(container);
  if (!siblingEntries || siblingEntries.size === 0) return;

  const GAP = 8; // breathing room left between boxes once pushed clear
  const containerRect = container.getBoundingClientRect();
  const boxLeft = targetPos.x;
  const boxRight = targetPos.x + boxWidth;
  const boxTop = targetPos.y;
  const boxBottom = targetPos.y + boxHeight;
  const boxCenterY = (boxTop + boxBottom) / 2;

  siblingEntries.forEach((entry) => {
    if (!entry.el || entry.el === selfEl || !entry.onPositionChange) return;

    const r = entry.el.getBoundingClientRect();
    const sibLeft = r.left - containerRect.left;
    const sibTop = r.top - containerRect.top;
    const sibRight = sibLeft + r.width;
    const sibBottom = sibTop + r.height;

    const overlapsX = boxLeft < sibRight && boxRight > sibLeft;
    const overlapsY = boxTop < sibBottom && boxBottom > sibTop;
    const original = originalPositions?.get(entry);

    if (overlapsX && overlapsY) {
      // Push the sibling to whichever side of the dragged box it's already
      // closer to, so content above moves further up and content below
      // moves further down (rather than everything shoving the same way).
      const sibCenterY = (sibTop + sibBottom) / 2;
      const nextY =
        sibCenterY < boxCenterY
          ? Math.max(0, Math.round(boxTop - r.height - GAP)) // sits above -> push up
          : Math.round(boxBottom + GAP); // sits below (or level) -> push down

      entry.onPositionChange({ x: Math.round(sibLeft), y: nextY });
    } else if (original && Math.round(sibTop) !== original.y) {
      // No longer in the way — glide back to where it started this drag.
      entry.onPositionChange({ x: original.x, y: original.y });
    }
  });
}


/**
 * Reusable DraggableBox Component
 *
 * Visual Editor Drag & Drop & Resize Features:
 * - "Grab Anywhere" Move: the whole box is draggable — no dedicated handle
 *   required. Hovering/selecting a box shows a four-arrow "move" cursor.
 * - Interactive Touch Resize Handles: 4 corner handles (NW, NE, SE, SW) & side handles (E, W).
 * - Touch-Friendly Hit Targets: 28px hit areas with touch-action: none for reliable mobile gestures.
 * - Live Resize HUD: floating pill displaying live scale percentage (e.g. "Resize: 125%").
 * - Live Drag Preview: floats with cursor at elevated z-index while dragging.
 * - Ghost Anchor: original element stays visible at starting position (opacity-35).
 * - Outlined Drop Placeholder: semi-transparent dashed blueprint at exact target location.
 * - Snap-on-Drop: snaps cleanly into snapped target coordinates on pointer release.
 * - Intelligent Snapping: snaps to horizontal center and 4px/8px grid.
 */
export default function DraggableBox({
  id,
  isSelected = false,
  onSelect,
  position = null, // { x: number, y: number } | null
  onPositionChange,
  scale = 1,
  onScaleChange,
  size = null,
  onSizeChange,
  allowResize = true,
  minScale = 0.5,
  maxScale = 2.5,
  containerRef,
  disabled = false,
  isLocked = false,
  className = "",
  style = {},
  align = "left", // default alignment fallback when position is null: "left" | "center" | "right"
  // Contextual action toolbar attached to this selected element. Either a
  // plain node, or a render-prop function: ({ startDrag, isDragging }) => node.
  // Use the render-prop form so YOUR toolbar's own move icon (the marked
  // handle) can be wired to `onPointerDown={startDrag}` — that becomes the
  // ONLY thing that starts a drag; clicking anywhere else on the box just
  // selects it / lets you edit its text normally.
  toolbar = null,
  // ── Per-letter highlight ──
  // When set, every occurrence of this single character inside `children`
  // (case-insensitive) is rendered in `highlightColor`. Leave null/undefined
  // to render children exactly as passed in, unchanged.
  highlightLetter = null,
  highlightColor = "#f97316",
  children,
}) {
  const boxRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [liveResizeScale, setLiveResizeScale] = useState(null);

  // Drag coordinates & geometry tracking
  const [dragPreviewPos, setDragPreviewPos] = useState(null); // { x, y } current cursor-aligned preview position
  const [targetSnapPos, setTargetSnapPos] = useState(null); // { x, y } snapped target drop placeholder position
  const [boxDimensions, setBoxDimensions] = useState({ width: 120, height: 40 });
  const [isSnappedCenter, setIsSnappedCenter] = useState(false);

  // ── Local "live" mirrors of size / position ──
  // These are the actual source of truth for what's rendered. They update instantly
  // during a drag/resize, and — critically — they are NOT reset to null/props the
  // moment the pointer is released. If we did that, there'd be a visible flash back
  // to the *old* prop value for the one render where our local state has cleared but
  // the parent's onSizeChange/onPositionChange state update hasn't
  // flowed back down as a new prop yet (that's a separate, later render). Instead we
  // just keep showing the last-dragged value, and quietly drop the local override via
  // a useEffect once the incoming prop actually catches up to match it.
  const [liveSize, setLiveSize] = useState(size);
  const [livePos, setLivePos] = useState(position);

  useEffect(() => {
    // Deliberately NOT depending on `isResizing` here. If we did, this effect would
    // re-fire the instant a resize ends (isResizing: true -> false) — but at that exact
    // moment the parent hasn't re-rendered with the new `size` prop yet, so it would
    // read the *stale* prop and snap liveSize straight back to the old value, undoing
    // the resize we just committed. By depending only on the prop's own values, this
    // only runs once the parent's state has actually caught up.
    if (!isResizing) setLiveSize(size);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size?.width, size?.height]);

  useEffect(() => {
    // Same reasoning as above, applied to position — must not depend on isDragging/isResizing.
    if (!isResizing && !isDragging) setLivePos(position);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [position?.x, position?.y]);

  const dragStartRef = useRef(null);
  const resizeStartRef = useRef(null);
  const isDraggingRef = useRef(false);
  const isResizingRef = useRef(false);
  const hasMovedRef = useRef(false);
  // Snapshot of every sibling's position at the moment the CURRENT drag
  // began — read continuously during the drag to decide who needs to be
  // pushed out of the way, and who can glide back home. Reset each drag.
  const siblingOriginalPositionsRef = useRef(new Map());

  // Always-current onPositionChange, read by OTHER boxes via the registry
  // below when they need to push this box out of their way. Kept in a ref
  // (rather than read straight from props) so the registered entry object
  // never needs to be swapped out — it can just be mutated in place.
  const onPositionChangeRef = useRef(onPositionChange);
  useEffect(() => {
    onPositionChangeRef.current = onPositionChange;
  }, [onPositionChange]);

  // Register this box with the shared sibling registry for as long as it's
  // mounted, selectable, and attached to a shared container — so other
  // boxes dropped on top of it can push it out of the way, and this box
  // can do the same to them.
  useEffect(() => {
    const container = containerRef?.current;
    if (!container || disabled || isLocked) return undefined;

    let entries = containerRegistry.get(container);
    if (!entries) {
      entries = new Set();
      containerRegistry.set(container, entries);
    }

    const entry = {
      el: boxRef.current,
      onPositionChange: (nextPos) => onPositionChangeRef.current?.(nextPos),
    };
    entries.add(entry);

    return () => {
      entries.delete(entry);
      if (entries.size === 0) containerRegistry.delete(container);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerRef, disabled]);

  // Effective scale (uses live scale during resize gesture, otherwise prop scale)
  const currentScale = isResizing && liveResizeScale !== null ? liveResizeScale : (scale || 1);

  // Position fallback
  const currentCoords = livePos;
  const isPositioned = currentCoords !== null && currentCoords !== undefined;

  // Compute alignment classes when position is not absolute
  let alignmentClasses = "self-start text-left";
  if (!isPositioned) {
    if (align === "center") alignmentClasses = "self-center text-center mx-auto";
    else if (align === "right") alignmentClasses = "self-end text-right ml-auto";
  }

  // ── 1. DRAG INTERACTION ──
  // Attached directly to the box body (see JSX below), so grabbing ANYWHERE
  // on the box starts this — not just a dedicated handle. Movement < 3px is
  // treated as a plain click (selects only); anything past that threshold
  // becomes a real drag.
  const startDragInteraction = useCallback(
    (e) => {
      if (disabled || isLocked || isResizingRef.current) return;
      if (e.button !== undefined && e.button !== 0) return; // only left click / touch

      const box = boxRef.current;
      const container = containerRef?.current;
      if (!box) return;

      // The positioning parent determines the CSS coordinate origin for position: absolute
      const positioningParent = container || box.offsetParent || document.body;
      const parentRect = positioningParent.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();

      // Current offset of the element relative to positioning parent
      const currentX = isPositioned ? currentCoords.x : boxRect.left - parentRect.left;
      const currentY = isPositioned ? currentCoords.y : boxRect.top - parentRect.top;

      // Pointer offset relative to the element's top-left corner
      const grabOffsetX = e.clientX - boxRect.left;
      const grabOffsetY = e.clientY - boxRect.top;

      setBoxDimensions({
        width: boxRect.width,
        height: boxRect.height,
      });

      dragStartRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        currentX,
        currentY,
        grabOffsetX,
        grabOffsetY,
        positioningParent,
        boxWidth: boxRect.width,
        boxHeight: boxRect.height,
      };

      hasMovedRef.current = false;
      isDraggingRef.current = false;

      const handlePointerMove = (moveEvent) => {
        if (!dragStartRef.current) return;
        if (moveEvent.pointerId !== dragStartRef.current.pointerId) return;

        const {
          startX,
          startY,
          grabOffsetX,
          grabOffsetY,
          positioningParent: parentEl,
          boxWidth,
          boxHeight,
        } = dragStartRef.current;

        const distance = Math.hypot(moveEvent.clientX - startX, moveEvent.clientY - startY);

        // Movement threshold (3px) to distinguish click from drag
        if (!isDraggingRef.current && distance > 3) {
          isDraggingRef.current = true;
          hasMovedRef.current = true;
          setIsDragging(true);

          // Snapshot where every sibling sits right now, before this drag
          // moves anything — this is the "home" position they'll glide
          // back to once the dragged box is no longer overlapping them.
          siblingOriginalPositionsRef.current = captureSiblingOriginalPositions(
            dragStartRef.current?.positioningParent,
            box
          );

          window.getSelection()?.removeAllRanges();
          try {
            box.setPointerCapture(moveEvent.pointerId);
          } catch {}
        }

        if (isDraggingRef.current) {
          moveEvent.preventDefault();

          const currentParentRect = parentEl.getBoundingClientRect();
          const padding = 2;
          const maxX = Math.max(padding, currentParentRect.width - boxWidth - padding);
          const maxY = Math.max(padding, currentParentRect.height - boxHeight - padding);

          // Raw position matching cursor grab offset relative to positioning parent (No Jump!)
          const rawX = moveEvent.clientX - currentParentRect.left - grabOffsetX;
          const rawY = moveEvent.clientY - currentParentRect.top - grabOffsetY;

          // Clamped preview position strictly inside parent / canvas bounds
          const clampedPreviewX = Math.round(Math.min(Math.max(rawX, padding), maxX));
          const clampedPreviewY = Math.round(Math.min(Math.max(rawY, padding), maxY));

          // Compute Intelligent Snapping for the target placeholder
          const centerX = (currentParentRect.width - boxWidth) / 2;
          let snapX = clampedPreviewX;
          let snappedCenter = false;

          if (Math.abs(clampedPreviewX - centerX) < 10) {
            snapX = Math.round(centerX);
            snappedCenter = true;
          } else {
            snapX = Math.round(clampedPreviewX / 4) * 4;
          }

          let snapY = Math.round(clampedPreviewY / 4) * 4;
          snapX = Math.min(Math.max(snapX, padding), maxX);
          snapY = Math.min(Math.max(snapY, padding), maxY);

          setIsSnappedCenter(snappedCenter);
          setDragPreviewPos({ x: clampedPreviewX, y: clampedPreviewY });
          setTargetSnapPos({ x: snapX, y: snapY });

          // Live reflow: push whatever the floating preview is currently
          // covering out of the way (or glide it back home if it's clear
          // again) on every single move tick — not just once on drop.
          resolveSiblingOverlap(
            { x: clampedPreviewX, y: clampedPreviewY },
            boxWidth,
            boxHeight,
            parentEl,
            box,
            siblingOriginalPositionsRef.current
          );
        }
      };

      const handlePointerUp = (upEvent) => {
        if (!dragStartRef.current) return;
        if (upEvent.pointerId !== dragStartRef.current.pointerId) return;

        const wasDragging = isDraggingRef.current;
        const pointerId = dragStartRef.current.pointerId;

        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("pointercancel", handlePointerUp);

        try {
          if (box.hasPointerCapture(pointerId)) {
            box.releasePointerCapture(pointerId);
          }
        } catch {}

        if (wasDragging) {
          setIsDragging(false);
          isDraggingRef.current = false;

          // Snap to the target placeholder position smoothly! Update the local mirror
          // immediately so the anchor never flashes back to the old position for a
          // render before the parent's onPositionChange state update flows back down.
          setTargetSnapPos((target) => {
            if (target) {
              setLivePos(target);
              if (onPositionChange) onPositionChange(target);

              // This box stays exactly where it was dropped. If that spot
              // overlaps another element, push THAT element out of the
              // way (up or down) instead of moving this one; anything
              // that's clear glides back to where it started this drag.
              resolveSiblingOverlap(
                target,
                dragStartRef.current?.boxWidth ?? boxDimensions.width,
                dragStartRef.current?.boxHeight ?? boxDimensions.height,
                dragStartRef.current?.positioningParent,
                box,
                siblingOriginalPositionsRef.current
              );
              siblingOriginalPositionsRef.current = new Map();
            }
            return null;
          });
          setDragPreviewPos(null);
          setIsSnappedCenter(false);
        } else {
          // Plain click (no meaningful movement) -> trigger onSelect
          onSelect?.();
        }

        dragStartRef.current = null;
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: false });
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", handlePointerUp);
    },
    [disabled, isPositioned, currentCoords, onPositionChange, onSelect, containerRef, boxDimensions]
  );

  // ── 2. INTERACTIVE TOUCH & MOUSE RESIZE INTERACTION ──
  const startResizeInteraction = useCallback(
    (e, handleDir) => {
      if (disabled || !allowResize) return;
      if (e.button !== undefined && e.button !== 0) return; // left click only
      e.stopPropagation();
      e.preventDefault();

      const box = boxRef.current;
      if (!box) return;

      const boxRect = box.getBoundingClientRect();
      const initialScale = scale || 1;
      const baseWidth = Math.max(40, boxRect.width / initialScale);
      const baseHeight = Math.max(30, boxRect.height / initialScale);

      resizeStartRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        initialScale,
        baseWidth,
        baseHeight,
        boxRect,
        handleDir,
      };

      isResizingRef.current = true;
      setIsResizing(true);
      setLiveResizeScale(initialScale);

      try {
        e.target.setPointerCapture(e.pointerId);
      } catch {}

      const handlePointerMove = (moveEvent) => {
        if (!resizeStartRef.current) return;
        if (moveEvent.pointerId !== resizeStartRef.current.pointerId) return;

        moveEvent.preventDefault();
        const { startX, startY, initialScale: origScale, baseWidth: origBaseWidth, handleDir: dir } = resizeStartRef.current;

        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;

        let effectiveDelta = 0;
        if (dir === "se") effectiveDelta = (dx + dy) / 2;
        else if (dir === "sw") effectiveDelta = (-dx + dy) / 2;
        else if (dir === "ne") effectiveDelta = (dx - dy) / 2;
        else if (dir === "nw") effectiveDelta = (-dx - dy) / 2;
        else if (dir === "e") effectiveDelta = dx;
        else if (dir === "w") effectiveDelta = -dx;
        else if (dir === "s") effectiveDelta = dy;
        else if (dir === "n") effectiveDelta = -dy;

        const initialPixelWidth = origBaseWidth * origScale;
        const targetPixelWidth = Math.max(40, initialPixelWidth + effectiveDelta);
        const rawScale = targetPixelWidth / origBaseWidth;
        const clampedScale = Math.min(maxScale, Math.max(minScale, Math.round(rawScale * 100) / 100));

        setLiveResizeScale(clampedScale);
      };

      const handlePointerUp = (upEvent) => {
        if (!resizeStartRef.current) return;
        if (upEvent.pointerId !== resizeStartRef.current.pointerId) return;

        const pointerId = resizeStartRef.current.pointerId;
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", handlePointerUp);
        window.removeEventListener("pointercancel", handlePointerUp);

        try {
          if (upEvent.target.hasPointerCapture(pointerId)) {
            upEvent.target.releasePointerCapture(pointerId);
          }
        } catch {}

        setIsResizing(false);
        isResizingRef.current = false;

        setLiveResizeScale((finalScale) => {
          const applied = finalScale ?? scale ?? 1;
          if (onScaleChange) onScaleChange(applied);
          if (onSizeChange) onSizeChange({ scale: applied });
          return null;
        });

        resizeStartRef.current = null;
      };

      window.addEventListener("pointermove", handlePointerMove, { passive: false });
      window.addEventListener("pointerup", handlePointerUp);
      window.addEventListener("pointercancel", handlePointerUp);
    },
    [disabled, allowResize, scale, minScale, maxScale, onScaleChange, onSizeChange]
  );

  // Compute transform origin based on alignment
  const transformOrigin = isPositioned
    ? "top left"
    : align === "center"
    ? "top center"
    : align === "right"
    ? "top right"
    : "top left";

  const positioningStyles = isPositioned
    ? {
        position: "absolute",
        left: `${Math.max(8, currentCoords.x)}px`,
        top: `${Math.max(8, currentCoords.y)}px`,
        maxWidth: "calc(100% - 16px)",
        zIndex: 15,
      }
    : {};

  const sizeStyles = liveSize
    ? {
        width: `${liveSize.width}px`,
        height: `${liveSize.height}px`,
      }
    : {};

  return (
    <>
      {/* ── 1. ORIGINAL / ANCHOR ELEMENT (Interactive with drag & resize) ── */}
      <div
        ref={boxRef}
        id={id ? `draggable-${id}` : undefined}
        // NOTE: no onPointerDown here anymore — the box body itself never
        // starts a drag. Dragging is ONLY initiated from the move handle
        // inside `toolbar` (wired to the `startDrag` render-prop below) or
        // from the floating center move-handle rendered just below, so
        // clicking/selecting text inside the box behaves normally.
        onClick={(e) => {
          if (hasMovedRef.current) {
            e.stopPropagation();
            hasMovedRef.current = false;
            return;
          }
          if (!disabled) onSelect?.();
        }}
        data-dragbox="true"
        className={`relative group/dragbox transition-shadow duration-150 select-none max-w-full ${
          isPositioned ? "" : alignmentClasses
        } ${
          disabled
            ? ""
            : isDragging
            ? "opacity-35 ring-2 ring-dashed ring-blue-400/80 rounded-xl pointer-events-none"
            : isSelected
            ? "ring-2 ring-blue-500 rounded-xl bg-blue-500/5 shadow-md shadow-blue-500/10 cursor-pointer"
            : "hover:ring-1 hover:ring-blue-400/70 rounded-xl cursor-pointer"
        } ${className}`}
        style={{
          touchAction: disabled ? "auto" : "none",
          transform: `scale(${currentScale})`,
          transformOrigin,
          ...positioningStyles,
          ...sizeStyles,
          ...style,
        }}
      >
        {/* Contextual Action Toolbar (Attached directly to selected element — stays visible during move) */}
        {!disabled && isSelected && toolbar && (
          <div
            // Only stop propagation for plain clicks/other pointerdowns inside
            // the toolbar in general. We deliberately do NOT blanket-stopPropagation
            // here anymore — the toolbar's own move-icon button calls
            // `startDrag` directly (see below), and everything else in the
            // toolbar (align buttons, resize, delete, etc.) should keep
            // working exactly as it already does in your toolbar component.
            className={`absolute left-1/2 -translate-x-1/2 z-40 ${isDragging ? "pointer-events-none opacity-90" : "pointer-events-auto"} ${
              isPositioned && currentCoords.y < 44
                ? "top-full mt-2.5"
                : "bottom-full mb-2.5"
            }`}
            style={{
              transform: `translateX(-50%) scale(${1 / Math.max(0.6, currentScale)})`,
              transformOrigin: "bottom center",
            }}
          >
            {typeof toolbar === "function"
              ? toolbar({ startDrag: startDragInteraction, isDragging })
              : toolbar}
          </div>
        )}

        {/* ── FLOATING CENTER MOVE HANDLE ──
            A dedicated circular "grab anywhere" handle that appears in the
            middle of the element whenever it's selected. This is the only
            other place (besides the toolbar's move icon) that starts a
            drag directly — separate from clicking/editing the text inside
            the box, and separate from the resize handles at the corners. */}
        {!disabled && !isLocked && isSelected && !isDragging && !isResizing && (
          <div
            onPointerDown={startDragInteraction}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 ring-2 ring-white cursor-move z-40 touch-none select-none transition-transform hover:scale-110 hover:bg-blue-700 active:scale-95"
            style={{
              transform: `translate(-50%, -50%) scale(${1 / Math.max(0.6, currentScale)})`,
            }}
            title="Drag to move"
          >
            <Move className="w-4 h-4 pointer-events-none" />
          </div>
        )}

        {/* ── LIVE RESIZE HUD PILL (Displays live scale during resize gesture) ── */}
        {isResizing && (
          <div
            style={{
              transform: `translateX(-50%) scale(${1 / Math.max(0.6, currentScale)})`,
              transformOrigin: "bottom center",
            }}
            className="absolute -top-9 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-xl flex items-center gap-1.5 z-50 pointer-events-none whitespace-nowrap animate-in fade-in zoom-in-95 duration-75"
          >
            <Maximize2 className="w-3 h-3 animate-pulse" />
            <span>Resize: {Math.round(currentScale * 100)}%</span>
          </div>
        )}

        {/* ── LOCKED IN PLACE INDICATOR BADGE ── */}
        {!disabled && isLocked && isSelected && (
          <div
            className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-md z-40 border border-white pointer-events-none"
            title="Locked in place"
          >
            <Lock className="w-2.5 h-2.5" />
          </div>
        )}

        {/* ── INTERACTIVE TOUCH RESIZE CORNER & EDGE HANDLES ── */}
        {!disabled && !isLocked && isSelected && !isDragging && allowResize && (
          <>
            {/* Top-Left Corner Handle (NW) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "nw")}
              className="absolute -top-2.5 -left-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/corner"
              title="Drag to resize element"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white shadow-md transition-transform group-hover/corner:scale-125 group-hover/corner:bg-blue-600 active:scale-110 pointer-events-none" />
            </div>

            {/* Top-Right Corner Handle (NE) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "ne")}
              className="absolute -top-2.5 -right-2.5 w-7 h-7 flex items-center justify-center cursor-nesw-resize z-40 touch-none select-none group/corner"
              title="Drag to resize element"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white shadow-md transition-transform group-hover/corner:scale-125 group-hover/corner:bg-blue-600 active:scale-110 pointer-events-none" />
            </div>

            {/* Bottom-Right Corner Handle (SE) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "se")}
              className="absolute -bottom-2.5 -right-2.5 w-7 h-7 flex items-center justify-center cursor-nwse-resize z-40 touch-none select-none group/corner"
              title="Drag to resize element"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white shadow-md transition-transform group-hover/corner:scale-125 group-hover/corner:bg-blue-600 active:scale-110 pointer-events-none" />
            </div>

            {/* Bottom-Left Corner Handle (SW) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "sw")}
              className="absolute -bottom-2.5 -left-2.5 w-7 h-7 flex items-center justify-center cursor-nesw-resize z-40 touch-none select-none group/corner"
              title="Drag to resize element"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 border-2 border-white shadow-md transition-transform group-hover/corner:scale-125 group-hover/corner:bg-blue-600 active:scale-110 pointer-events-none" />
            </div>

            {/* Left Edge Handle (W) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "w")}
              className="absolute top-1/2 -left-2.5 -translate-y-1/2 w-6 h-7 flex items-center justify-center cursor-ew-resize z-40 touch-none select-none group/edge"
              title="Drag to adjust width"
            >
              <span className="w-2 h-4 rounded-full bg-blue-500 border-2 border-white shadow-xs transition-transform group-hover/edge:scale-110 group-hover/edge:bg-blue-600 pointer-events-none" />
            </div>

            {/* Right Edge Handle (E) */}
            <div
              onPointerDown={(e) => startResizeInteraction(e, "e")}
              className="absolute top-1/2 -right-2.5 -translate-y-1/2 w-6 h-7 flex items-center justify-center cursor-ew-resize z-40 touch-none select-none group/edge"
              title="Drag to adjust width"
            >
              <span className="w-2 h-4 rounded-full bg-blue-500 border-2 border-white shadow-xs transition-transform group-hover/edge:scale-110 group-hover/edge:bg-blue-600 pointer-events-none" />
            </div>
          </>
        )}

        {/* Render children (with optional per-letter highlight applied) */}
        <div className="relative pointer-events-auto">
          {typeof children === "function"
            ? highlightLetterInNode(
                children({ isDragging, isResizing, isSelected, isPositioned, scale: currentScale }),
                highlightLetter,
                highlightColor
              )
            : highlightLetterInNode(children, highlightLetter, highlightColor)}
        </div>
      </div>

      {/* ── 2. OUTLINED TARGET PLACEHOLDER (Blueprint footprint at target snap position) ── */}
      {isDragging && targetSnapPos && (
        <div
          className="absolute pointer-events-none z-30 border-2 border-dashed border-blue-500 bg-blue-500/15 backdrop-blur-2xs rounded-xl transition-all duration-75 flex items-center justify-center shadow-xs"
          style={{
            left: `${targetSnapPos.x}px`,
            top: `${targetSnapPos.y}px`,
            width: `${boxDimensions.width}px`,
            height: `${boxDimensions.height}px`,
          }}
        >
          {/* Target Snap Coordinate Badge */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1">
            <span>{isSnappedCenter ? "✨ Centered" : `X: ${targetSnapPos.x}px  Y: ${targetSnapPos.y}px`}</span>
          </div>
        </div>
      )}

      {/* ── 3. LIVE PREVIEW ELEMENT (Follows cursor smoothly without jumping) ── */}
      {isDragging && dragPreviewPos && (
        <div
          className="absolute pointer-events-none z-50 rounded-xl shadow-2xl ring-2 ring-blue-500 bg-white/95 backdrop-blur-md opacity-95 scale-[1.02] transition-transform duration-75 select-none"
          style={{
            left: `${dragPreviewPos.x}px`,
            top: `${dragPreviewPos.y}px`,
            width: `${boxDimensions.width}px`,
            minHeight: `${boxDimensions.height}px`,
            transform: `scale(${currentScale})`,
            transformOrigin: "top left",
          }}
        >
          {/* Live Dragging Handle indicator */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 bg-blue-700 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-lg">
            <Move className="w-2.5 h-2.5 animate-pulse" />
            <span>Moving...</span>
          </div>

          <div className="p-1">
            {typeof children === "function"
              ? highlightLetterInNode(
                  children({ isDragging: true, isResizing: false, isSelected: true, isPositioned: true, scale: currentScale }),
                  highlightLetter,
                  highlightColor
                )
              : highlightLetterInNode(children, highlightLetter, highlightColor)}
          </div>
        </div>
      )}
    </>
  );
}