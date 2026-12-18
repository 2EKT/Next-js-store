"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CategoryRow {
  id: number;
  title: string;
  slug: string;
  image: string | null;
  status: "ACTIVE" | "INACTIVE";
  _count?: { products: number };
}

export default function AdminCategoriesPage() {
  const [rows, setRows] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">("ACTIVE");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/categories", { cache: "no-store" });
      const json = await res.json();
      if (res.ok) setRows(json.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setStatus("ACTIVE");
    setImage("");
    setOpen(true);
  };

  const openEdit = (row: CategoryRow) => {
    setEditing(row);
    setTitle(row.title);
    setStatus(row.status);
    setImage(row.image ?? "");
    setOpen(true);
  };

  const handleFileUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "categories");
    fd.append("kind", "image");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Upload failed");
      return;
    }
    setImage(json.data.url);
    toast.success("Image uploaded");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/categories/${editing.id}`
        : "/api/admin/categories";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, status, image: image || null }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to save category");
        return;
      }
      toast.success(editing ? "Category updated" : "Category created");
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this category? Categories with linked products cannot be deleted.")) {
      return;
    }
    const res = await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not delete category");
      return;
    }
    toast.success("Category deleted");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h2>
          <p className="text-sm text-slate-500">Organize paint collections across the storefront.</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-[#2E3092] hover:bg-[#232578]">
          <Plus className="h-4 w-4" /> New Category
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Categories ({rows.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading categories...</p>
          ) : rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No categories yet.</p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Category</TableHead>
                      <TableHead>Slug</TableHead>
                      <TableHead>Products</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="flex items-center gap-3 font-medium">
                          {row.image && (
                            <img
                              src={row.image}
                              alt={row.title}
                              className="h-10 w-10 rounded object-cover"
                            />
                          )}
                          <span>{row.title}</span>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-slate-500">
                          {row.slug}
                        </TableCell>
                        <TableCell>{row._count?.products ?? 0}</TableCell>
                        <TableCell>
                          <Badge
                            variant={row.status === "ACTIVE" ? "default" : "secondary"}
                            className={row.status === "ACTIVE" ? "bg-emerald-600" : ""}
                          >
                            {row.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEdit(row)}
                              aria-label="Edit category"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(row.id)}
                              aria-label="Delete category"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="grid gap-3 md:hidden">
                {rows.map((row) => (
                  <div key={row.id} className="rounded-lg border p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        {row.image && (
                          <img
                            src={row.image}
                            alt={row.title}
                            className="h-10 w-10 rounded object-cover"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{row.title}</p>
                          <p className="text-xs text-slate-500">
                            {row._count?.products ?? 0} products
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant={row.status === "ACTIVE" ? "default" : "secondary"}
                        className={row.status === "ACTIVE" ? "bg-emerald-600" : ""}
                      >
                        {row.status}
                      </Badge>
                    </div>
                    <div className="mt-3 flex justify-end gap-2 border-t pt-2.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(row.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Category" : "Create Category"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="catTitle">Title</Label>
              <Input
                id="catTitle"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="catStatus">Status</Label>
              <select
                id="catStatus"
                value={status}
                onChange={(e) => setStatus(e.target.value as "ACTIVE" | "INACTIVE")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="catFile">Upload Image (JPEG/PNG/WEBP, max 2MB)</Label>
              <Input
                id="catFile"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f);
                }}
              />
              <Input
                placeholder="Or image URL (e.g. /uploads/categories/...)"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-[#2E3092] hover:bg-[#232578]"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Category"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
