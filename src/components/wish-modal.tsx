"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { IconLoader } from "@tabler/icons-react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usersApi } from "@/lib/api";
import type { AdminWish, CreateWishPayload } from "@/models/wish";

interface WishModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** When set, the modal edits this wish; otherwise it creates a new one. */
  editingWish: AdminWish | null;
  onSubmit: (data: CreateWishPayload) => Promise<void>;
}

export function WishModal({
  isOpen,
  onOpenChange,
  editingWish,
  onSubmit,
}: WishModalProps) {
  const isEditing = !!editingWish;
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const [userId, setUserId] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [price, setPrice] = React.useState("0");
  const [saved, setSaved] = React.useState("0");
  const [imageUrl, setImageUrl] = React.useState("");
  const [urls, setUrls] = React.useState<string[]>([]);

  // Only needed to pick an owner when creating a wish.
  const { data: users = [] } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: usersApi.list,
    enabled: isOpen && !isEditing,
  });

  React.useEffect(() => {
    if (!isOpen) return;
    if (editingWish) {
      setUserId(editingWish.userId);
      setTitle(editingWish.title);
      setCategory(editingWish.category);
      setPrice(String(editingWish.price ?? 0));
      setSaved(String(editingWish.saved ?? 0));
      setImageUrl(editingWish.imageUrl ?? "");
      setUrls(editingWish.urls ?? []);
    } else {
      setUserId("");
      setTitle("");
      setCategory("");
      setPrice("0");
      setSaved("0");
      setImageUrl("");
      setUrls([]);
    }
  }, [isOpen, editingWish]);

  const setUrlAt = (i: number, value: string) =>
    setUrls((prev) => prev.map((u, idx) => (idx === i ? value : u)));
  const addUrl = () => setUrls((prev) => [...prev, ""]);
  const removeUrl = (i: number) =>
    setUrls((prev) => prev.filter((_, idx) => idx !== i));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isEditing && !userId) {
      toast.error("Select a user for the wish.");
      return;
    }
    if (!title.trim()) {
      toast.error("Title is required.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({
        userId,
        title: title.trim(),
        category: category.trim(),
        price: Number.isFinite(Number(price)) ? Number(price) : 0,
        saved: Number.isFinite(Number(saved)) ? Number(saved) : 0,
        imageUrl: imageUrl.trim(),
        urls: urls.map((u) => u.trim()).filter(Boolean),
      });
      toast.success(isEditing ? "Wish updated" : "Wish created");
      onOpenChange(false);
    } catch (error) {
      const message =
        (error as { response?: { data?: { message?: string } } })?.response
          ?.data?.message || "Failed to save wish";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Wish" : "Add Wish"}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the wish and its reference links."
              : "Create a wish and add its reference links."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isEditing ? (
            <div className="space-y-2">
              <Label>Owner</Label>
              <Input
                value={
                  editingWish?.user
                    ? `${editingWish.user.name} (${editingWish.user.email})`
                    : (editingWish?.userId ?? "")
                }
                disabled
              />
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="user">User</Label>
              <Select value={userId} onValueChange={setUserId}>
                <SelectTrigger id="user">
                  <SelectValue placeholder="Select a user" />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="MacBook Pro"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Tech & Gadgets"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price</Label>
              <Input
                id="price"
                type="number"
                step="any"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="saved">Saved</Label>
              <Input
                id="saved"
                type="number"
                step="any"
                value={saved}
                onChange={(e) => setSaved(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Image URL</Label>
            <Input
              id="imageUrl"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://…"
            />
          </div>

          {/* Reference links (urls) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Reference links</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addUrl}
                className="gap-1"
              >
                <Plus className="size-4" />
                Add URL
              </Button>
            </div>
            {urls.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No links yet. Click “Add URL” to add one.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {urls.map((url, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <Input
                      value={url}
                      onChange={(e) => setUrlAt(i, e.target.value)}
                      placeholder="https://store.example/item"
                      type="url"
                    />
                    <button
                      type="button"
                      onClick={() => removeUrl(i)}
                      className="flex size-9 shrink-0 items-center justify-center rounded-md text-error-600 transition-colors hover:bg-error-100/80"
                      aria-label="Remove URL"
                    >
                      <X className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <IconLoader className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? "Updating..." : "Adding..."}
                </>
              ) : isEditing ? (
                "Update Wish"
              ) : (
                "Add Wish"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default WishModal;
