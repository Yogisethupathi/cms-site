import { TrashIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { HoldToConfirmButton } from "@/components/HoldToConfirmButton";
import { UndoNotice } from "@/components/UndoNotice";

export function DeleteAction({
  className,
  buttonClassName,
  undoClassName,
  duration = 1600,
  undoDuration = 5000,
  message = "Project deleted",
  buttonText = "Hold to delete",
  children,
  onConfirm,
  onDelete,
  onUndo,
  onExpire,
  disabled = false,
  ...props
}) {
  const [stage, setStage] = useState("idle");

  if (stage === "closed") {
    return null;
  }

  if (stage === "undo") {
    return (
      <UndoNotice
        className={undoClassName || className}
        duration={undoDuration}
        message={message}
        onExpire={() => {
          setStage("closed");
          onExpire?.();
        }}
        onUndo={(input) => {
          setStage("idle");
          onUndo?.(input);
        }}
      />
    );
  }

  return (
    <HoldToConfirmButton
      className={buttonClassName || className}
      disabled={disabled}
      duration={duration}
      onConfirm={(input) => {
        setStage("undo");
        onConfirm?.(input);
        onDelete?.(input);
      }}
      resetAfter={0}
      {...props}
    >
      {children || (
        <>
          <TrashIcon aria-hidden="true" size={15} weight="bold" />
          {buttonText}
        </>
      )}
    </HoldToConfirmButton>
  );
}
