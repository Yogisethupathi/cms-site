import React, { useRef, useEffect } from "react";
import DraggableBox from "./DraggableBox.jsx";
import HeroElementToolbar from "./HeroElementToolbar.jsx";

/**
 * ToolkitText
 * Wraps any text element with the full visual toolkit:
 * - Floating pill toolbar (Label, Left/Center/Right alignment, Resize popover with presets & slider,
 *   Color picker button with indicator dot, Edit pencil, Delete trash)
 * - Blue bounding box with corner resize handles & center grab-to-move handle
 * - In-place contentEditable typing with auto-save on blur / Enter
 * - Auto-deselection when clicking outside
 * - Clean presentation in preview mode without editor chrome
 */
export default function ToolkitText({
  id,
  label = "Text",
  value,
  text,
  children,
  onChange,
  onUpdate,
  onDelete,
  align = "left",
  onAlignChange,
  color,
  onColorChange,
  scale = 1,
  onScaleChange,
  position = null,
  onPositionChange,
  previewMode = false,
  isSelected,
  selectedId,
  setSelectedId,
  onSelect,
  tag = "p",
  as,
  className = "",
  wrapperClassName = "",
  style = {},
  singleLine = false,
  containerRef = null,
  siblings = [],
  isLocked = false,
  onLockChange,
}) {
  const [localLocked, setLocalLocked] = React.useState(isLocked ?? false);
  const reactGeneratedId = React.useId();
  const effectiveId = id || reactGeneratedId;
  const [internalSelected, setInternalSelected] = React.useState(false);

  React.useEffect(() => {
    if (isLocked !== undefined) {
      setLocalLocked(isLocked);
    }
  }, [isLocked]);

  const handleToggleLock = (newLockState) => {
    setLocalLocked(newLockState);
    onLockChange?.(newLockState);
  };

  const actualValue =
    value !== undefined
      ? value
      : text !== undefined
      ? text
      : typeof children === "string"
      ? children
      : "";
  const Tag = as || tag || "p";
  const actualIsSelected =
    isSelected !== undefined
      ? isSelected
      : selectedId !== undefined
      ? selectedId === effectiveId
      : internalSelected;
  const actualOnSelect = (elemId) => {
    onSelect?.(elemId);
    setSelectedId?.(elemId);
    if (isSelected === undefined && selectedId === undefined) {
      setInternalSelected(!!elemId);
    }
  };

  const actualOnChange = (newVal) => {
    if (onChange) {
      if (typeof onChange === "function") {
        if (onChange.length >= 2) {
          onChange(effectiveId, newVal);
        } else {
          onChange(newVal);
        }
      }
    }
    if (onUpdate) {
      if (typeof onUpdate === "function") {
        if (onUpdate.length >= 2) {
          onUpdate(effectiveId, newVal);
        } else {
          onUpdate(newVal);
        }
      }
    }
  };

  const [localAlign, setLocalAlign] = React.useState(align || "left");
  const [localColor, setLocalColor] = React.useState(color || style?.color || null);
  const [localScale, setLocalScale] = React.useState(scale || 1);
  const [localPosition, setLocalPosition] = React.useState(position || null);

  React.useEffect(() => {
    if (align !== undefined) setLocalAlign(align);
  }, [align]);
  React.useEffect(() => {
    if (color !== undefined) setLocalColor(color);
  }, [color]);
  React.useEffect(() => {
    if (scale !== undefined) setLocalScale(scale);
  }, [scale]);
  React.useEffect(() => {
    if (position !== undefined) setLocalPosition(position);
  }, [position]);

  const handleAlignChange = (newAlign) => {
    setLocalAlign(newAlign);
    onAlignChange?.(newAlign);
  };

  const handleColorChange = (newColor) => {
    setLocalColor(newColor);
    if (textRef.current) {
      textRef.current.style.color = newColor;
      textRef.current.style.setProperty("--custom-text-color", newColor);
    }
    if (onColorChange) {
      onColorChange(newColor);
    } else if (onUpdate) {
      if (onUpdate.length >= 3) {
        onUpdate(effectiveId, actualValue, newColor);
      } else if (onUpdate.length === 2) {
        onUpdate(effectiveId, actualValue);
      }
    }
  };

  const handleScaleChange = (newScale) => {
    setLocalScale(newScale);
    onScaleChange?.(newScale);
  };

  const handlePositionChange = (newPos) => {
    setLocalPosition(newPos);
    onPositionChange?.(newPos);
  };

  const effectiveAlign = align || localAlign || "left";
  const effectiveColor = localColor || color || style?.color;
  const effectiveScale = scale !== undefined ? scale : (localScale || 1);
  const effectivePosition = position !== undefined ? position : localPosition;

  const textRef = useRef(null);
  const wrapperRef = useRef(null);

  // Sync DOM text if prop value updates while not focused
  useEffect(() => {
    if (textRef.current && document.activeElement !== textRef.current) {
      if (textRef.current.textContent !== actualValue) {
        textRef.current.textContent = actualValue;
      }
    }
  }, [actualValue]);

  // Auto-deselect when clicking outside the active element and its toolbar
  useEffect(() => {
    if (!actualIsSelected || previewMode) return;
    const handlePointerDown = (e) => {
      if (wrapperRef.current && wrapperRef.current.contains(e.target)) return;
      if (
        e.target.closest &&
        (e.target.closest('[data-element-toolbar="true"]') ||
          e.target.closest('[data-modal="true"]') ||
          e.target.closest('[data-dragbox="true"]') ||
          e.target.tagName === "INPUT")
      ) {
        return;
      }
      actualOnSelect?.(null);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [actualIsSelected, previewMode]);

  // In preview mode: render clean native markup without editor controls
  if (previewMode) {
    const isExplicitWhite =
      className?.includes("text-white") ||
      className?.includes("text-stone-100") ||
      className?.includes("text-stone-200") ||
      className?.includes("text-slate-100") ||
      className?.includes("text-slate-200") ||
      className?.includes("text-emerald-300");
    const resolvedColor =
      effectiveColor ||
      style?.color ||
      (isExplicitWhite
        ? className.includes("text-emerald-300")
          ? "#6ee7b7"
          : className.includes("text-stone-200")
          ? "#e7e5e4"
          : "#ffffff"
        : undefined);

    return (
      <Tag
        className={className}
        data-custom-color={resolvedColor ? "true" : undefined}
        data-no-white-override="true"
        style={{
          ...style,
          color: resolvedColor,
          textAlign: effectiveAlign,
          ...(resolvedColor ? { "--custom-text-color": resolvedColor } : {}),
          transform: effectiveScale && effectiveScale !== 1 ? `scale(${effectiveScale})` : undefined,
          transformOrigin:
            effectiveAlign === "center"
              ? "top center"
              : effectiveAlign === "right"
              ? "top right"
              : "top left",
        }}
      >
        {actualValue}
      </Tag>
    );
  }

  const handleEdit = () => {
    if (textRef.current) {
      textRef.current.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(textRef.current);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      } catch {}
    }
  };

  const handleKeyDown = (e) => {
    if (singleLine && e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  const handleBlur = (e) => {
    const textVal = e.currentTarget.textContent;
    actualOnChange(textVal);
  };

  const toolbar = (
    <HeroElementToolbar
      elemId={effectiveId}
      label={label}
      align={effectiveAlign}
      onAlignChange={handleAlignChange}
      color={effectiveColor}
      onColorChange={handleColorChange}
      scale={effectiveScale || 1}
      onUpdateScale={handleScaleChange}
      onResetScale={() => handleScaleChange(1)}
      onEdit={handleEdit}
      onDelete={onDelete || (() => actualOnChange(""))}
      isMoved={!!effectivePosition}
      onResetPos={() => handlePositionChange(null)}
      isLocked={localLocked}
      onToggleLock={handleToggleLock}
    />
  );

  const containerClass = wrapperClassName || "inline-block max-w-full";

  return (
    <div ref={wrapperRef} className={containerClass}>
      <DraggableBox
        id={effectiveId}
        isSelected={actualIsSelected}
        onSelect={() => actualOnSelect(effectiveId)}
        position={effectivePosition}
        onPositionChange={handlePositionChange}
        scale={effectiveScale || 1}
        onScaleChange={handleScaleChange}
        align={effectiveAlign}
        toolbar={toolbar}
        disabled={previewMode}
        isLocked={localLocked}
        containerRef={containerRef}
        siblings={siblings}
        className={containerClass}
      >
        {({ isDragging }) => (
          <Tag
            ref={textRef}
            contentEditable
            suppressContentEditableWarning
            data-custom-color="true"
            data-no-white-override="true"
            onClick={(e) => {
              e.stopPropagation();
              actualOnSelect(effectiveId);
            }}
            onFocus={() => actualOnSelect(effectiveId)}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            className={`${className} outline-none cursor-text transition-colors ${
              isDragging ? "select-none pointer-events-none" : ""
            }`}
            style={{
              ...style,
              color: effectiveColor || style.color,
              textAlign: effectiveAlign,
              "--custom-text-color": effectiveColor || style.color,
            }}
          >
            {actualValue}
          </Tag>
        )}
      </DraggableBox>
    </div>
  );
}
