"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { formatCurrency } from "@/lib/domain/pricing";

interface ProductRow {
  id: number;
  title: string;
  categoryId: number;
  category?: { id: number; title: string };
  shortDescription: string;
  longDescription: string;
  image: string;
  ogPrice: number;
  salePrice: number;
  inStock: boolean;
  quantities: number;
  colorNumber: string | null;
  coverageArea: number | null;
  qualityPack: number | null;
  paintType: "INTERIOR" | "EXTERIOR" | "BOTH";
  status: "ACTIVE" | "INACTIVE";
}

interface CategoryOption {
  id: number;
  title: string;
}

const EMPTY_FORM = {
  title: "",
  categoryId: "",
  shortDescription: "",
  longDescription: "",
  image: "/uploads/products/1738935448.png",
  ogPrice: "4500",
  salePrice: "4100",
  inStock: true,
  quantities: "50",
  colorNumber: "",
  coverageArea: "130",
  qualityPack: "3.64",
  paintType: "INTERIOR" as "INTERIOR" | "EXTERIOR" | "BOTH",
  status: "ACTIVE" as "ACTIVE" | "INACTIVE",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      const [pJson, cJson] = await Promise.all([pRes.json(), cRes.json()]);
      if (pRes.ok) setProducts(pJson.data ?? []);
      if (cRes.ok) setCategories(cJson.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      categoryId: categories[0] ? String(categories[0].id) : "",
    });
    setOpen(true);
  };

  const openEdit = (p: ProductRow) => {
    setEditing(p);
    setForm({
      title: p.title,
      categoryId: String(p.categoryId),
      shortDescription: p.shortDescription,
      longDescription: p.longDescription,
      image: p.image,
      ogPrice: String(p.ogPrice),
      salePrice: String(p.salePrice),
      inStock: p.inStock,
      quantities: String(p.quantities),
      colorNumber: p.colorNumber ?? "",
      coverageArea: p.coverageArea ? String(p.coverageArea) : "",
      qualityPack: p.qualityPack ? String(p.qualityPack) : "",
      paintType: p.paintType,
      status: p.status,
    });
    setOpen(true);
  };

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", "products");
    fd.append("kind", "image");
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Upload failed");
      return;
    }
    setForm((f) => ({ ...f, image: json.data.url }));
    toast.success("Product image uploaded");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/products/${editing.id}`
        : "/api/admin/products";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          categoryId: Number(form.categoryId),
          ogPrice: Number(form.ogPrice),
          salePrice: Number(form.salePrice),
          quantities: Number(form.quantities),
          coverageArea: form.coverageArea ? Number(form.coverageArea) : null,
          qualityPack: form.qualityPack ? Number(form.qualityPack) : null,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to save product");
        return;
      }
      toast.success(editing ? "Product updated" : "Product created");
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Could not delete product");
      return;
    }
    toast.success("Product deleted");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Products</h2>
          <p className="text-sm text-slate-500">
            Manage paint inventory, pricing, coverage specs, and stock status.
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-[#2E3092] hover:bg-[#232578]">
          <Plus className="h-4 w-4" /> New Product
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Paint Catalog ({products.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading products...</p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="flex items-center gap-3 font-medium">
                          <img
                            src={p.image}
                            alt={p.title}
                            className="h-10 w-10 rounded bg-slate-100 object-contain p-1"
                          />
                          <div>
                            <div className="font-semibold">{p.title}</div>
                            <div className="text-xs text-slate-500">
                              {p.paintType} · {p.colorNumber ?? "Standard"}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{p.category?.title ?? "-"}</TableCell>
                        <TableCell>
                          <div className="font-semibold">{formatCurrency(p.salePrice)}</div>
                          <div className="text-xs text-slate-400 line-through">
                            {formatCurrency(p.ogPrice)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={p.inStock ? "secondary" : "destructive"}>
                            {p.inStock ? `${p.quantities} units` : "Out"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={p.status === "ACTIVE" ? "bg-emerald-600" : ""}
                            variant={p.status === "ACTIVE" ? "default" : "secondary"}
                          >
                            {p.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEdit(p)}
                              aria-label="Edit product"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(p.id)}
                              aria-label="Delete product"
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
                {products.map((p) => (
                  <div key={p.id} className="rounded-lg border p-3.5">
                    <div className="flex items-start gap-3">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-12 w-12 shrink-0 rounded bg-slate-100 object-contain p-1"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-slate-900">{p.title}</p>
                        <p className="text-xs text-slate-500">
                          {p.category?.title} · {p.paintType}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <span className="text-sm font-bold text-[#2E3092]">
                            {formatCurrency(p.salePrice)}
                          </span>
                          <Badge variant={p.inStock ? "secondary" : "destructive"}>
                            {p.inStock ? `${p.quantities} in stock` : "Out"}
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end gap-2 border-t pt-2.5">
                      <Button variant="outline" size="sm" onClick={() => openEdit(p)}>
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(p.id)}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Product" : "Add Paint Product"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pTitle">Product Title</Label>
                <Input
                  id="pTitle"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pCat">Category</Label>
                <select
                  id="pCat"
                  required
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pOg">Original Price</Label>
                <Input
                  id="pOg"
                  type="number"
                  required
                  value={form.ogPrice}
                  onChange={(e) => setForm({ ...form, ogPrice: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pSale">Sale Price</Label>
                <Input
                  id="pSale"
                  type="number"
                  required
                  value={form.salePrice}
                  onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pQty">Stock Qty</Label>
                <Input
                  id="pQty"
                  type="number"
                  required
                  value={form.quantities}
                  onChange={(e) => setForm({ ...form, quantities: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="pType">Surface Type</Label>
                <select
                  id="pType"
                  value={form.paintType}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      paintType: e.target.value as "INTERIOR" | "EXTERIOR" | "BOTH",
                    })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="INTERIOR">Interior</option>
                  <option value="EXTERIOR">Exterior</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pCov">Coverage (sq.ft/L)</Label>
                <Input
                  id="pCov"
                  type="number"
                  step="0.01"
                  value={form.coverageArea}
                  onChange={(e) => setForm({ ...form, coverageArea: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pPack">Pack Size (L)</Label>
                <Input
                  id="pPack"
                  type="number"
                  step="0.01"
                  value={form.qualityPack}
                  onChange={(e) => setForm({ ...form, qualityPack: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pColor">Color Code</Label>
                <Input
                  id="pColor"
                  value={form.colorNumber}
                  onChange={(e) => setForm({ ...form, colorNumber: e.target.value })}
                  placeholder="SS-101 Ivory Pearl"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pStatus">Status</Label>
                <select
                  id="pStatus"
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as "ACTIVE" | "INACTIVE" })
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pShort">Short Description</Label>
              <Input
                id="pShort"
                required
                value={form.shortDescription}
                onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pLong">Long Description</Label>
              <Textarea
                id="pLong"
                required
                rows={3}
                value={form.longDescription}
                onChange={(e) => setForm({ ...form, longDescription: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pFile">Product Image</Label>
              <Input
                id="pFile"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
              <Input
                required
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
              />
            </div>

            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-[#2E3092] hover:bg-[#232578]"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Product"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
