"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";

import { HeaderActionButton } from "@/components/header-action-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Body copy under the title */
  description: string;
  title?: string;
  /** Called when the user confirms. Dialog closes after this resolves; stays open if it rejects. */
  onConfirm: () => void | Promise<void>;
  /** Optional; defaults to closing the dialog without calling `onConfirm`. */
  onCancel?: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  showCloseButton?: boolean;
  className?: string;
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title = "Are you sure?",
  description,
  onConfirm,
  onCancel,
  confirmLabel = "Yes",
  cancelLabel = "Go Back",
  showCloseButton = false,
  className,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) setPending(false);
  }, [open]);

  function handleCancel() {
    if (pending) return;
    onCancel?.();
    onOpenChange(false);
  }

  async function handleConfirm() {
    if (pending) return;
    setPending(true);
    try {
      await Promise.resolve(onConfirm());
      onOpenChange(false);
    } catch {
      return;
    } finally {
      setPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          "grid grid-cols-1 content-start justify-items-center gap-4 p-0 px-[40px] py-[32px] font-satoshi sm:max-w-lg",
          className
        )}
        showCloseButton={showCloseButton}
      >
        <div
          className="flex size-12 items-center justify-center rounded-full bg-warning-100"
          aria-hidden
        >
          <AlertTriangle
            className="size-6 text-warning-500"
            strokeWidth={2.3}
          />
        </div>
        <DialogHeader className="w-full  text-center sm:text-center">
          <DialogTitle className="font-satoshi text-xl font-bold text-foreground  ">
            {title}
          </DialogTitle>
          <DialogDescription className="font-satoshi text-base  not-first: leading-relaxed text-gray-500">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="grid w-full max-w-full grid-cols-2 gap-3 p-0 sm:grid-cols-2">
          <HeaderActionButton
            type="button"
            variant="neutral"
            disabled={pending}
            className="w-full min-h-11"
            onClick={handleCancel}
          >
            {cancelLabel}
          </HeaderActionButton>
          <HeaderActionButton
            type="button"
            variant="primary"
            disabled={pending}
            className="w-full min-h-11"
            onClick={() => void handleConfirm()}
          >
            {pending ? (
              <Loader2 className="mx-auto size-5 animate-spin" aria-hidden />
            ) : (
              confirmLabel
            )}
          </HeaderActionButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
