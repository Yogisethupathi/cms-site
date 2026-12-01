// Inside YOUR floating toolbar component (the one with SUBTITLE / align / Resize / etc.)
// Pass `toolbar` to <DraggableBox> as a function so it receives `startDrag`:

<DraggableBox
  toolbar={({ startDrag, isDragging }) => (
    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-full shadow-md px-1.5 py-1">
      {/* ── THE MARKED HANDLE ── this is the ONLY thing that starts a drag. */}
      <button
        type="button"
        onPointerDown={startDrag}
        title="Drag to move"
        className="flex items-center justify-center w-6 h-6 rounded-full
                   text-slate-500 hover:bg-slate-100 hover:text-slate-700
                   cursor-move touch-none select-none active:cursor-move"
        style={{ cursor: "move" }} // constant four-arrow cursor, on this handle only
      >
        <Move className="w-3.5 h-3.5" />
      </button>

      <span className="text-[11px] font-semibold text-slate-600 px-1">
        SUBTITLE
      </span>

      {/* ...rest of your existing toolbar: align-left, align-center, Resize,
          duplicate, undo, edit, delete — all unchanged, no onPointerDown
          wiring needed on any of these, they keep working as before */}
    </div>
  )}
  // ...your other DraggableBox props (position, onPositionChange, etc.)
>
  {/* subtitle text content */}
</DraggableBox>