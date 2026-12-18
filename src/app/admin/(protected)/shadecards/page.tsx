"use client";

import { useEffect, useState } from "react";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

interface ShadeCardRow {
  id: number;
  title: string;
  description: string | null;
  image: string | null;
  pdfFile: string;
}

export default function AdminShadeCardsPage() {
  const [rows, setRows] = useState<ShadeCardRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ShadeCardRow | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [pdfFile, setPdfFile] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/shadecards", { cache: "no-store" });
      const json = await res.json();
      if (res.ok) setRows(json.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const upload = async (file: File, kind: "image" | "pdf") => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", kind === "pdf" ? "pdfs" : "shadecards");
    fd.append("kind", kind);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error ?? "Upload failed");
      return;
    }
    if (kind === "pdf") setPdfFile(json.data.url);
    else setImage(json.data.url);
    toast.success(`${kind.toUpperCase()} uploaded`);
  };

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setImage("");
    setPdfFile("");
    setOpen(true);
  };

  const openEdit = (row: ShadeCardRow) => {
    setEditing(row);
    setTitle(row.title);
    setDescription(row.description ?? "");
    setImage(row.image ?? "");
    setPdfFile(row.pdfFile);
    setOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editing
        ? `/api/admin/shadecards/${editing.id}`
        : "/api/admin/shadecards";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          image: image || null,
          pdfFile,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to save shade card");
        return;
      }
      toast.success(editing ? "Shade card updated" : "Shade card created");
      setOpen(false);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this shade card?")) return;
    const res = await fetch(`/api/admin/shadecards/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Failed to delete shade card");
      return;
    }
    toast.success("Shade card deleted");
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Shade Cards</h2>
          <p className="text-sm text-slate-500">Manage downloadable PDF color shade cards.</p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-[#2E3092] hover:bg-[#232578]">
          <Plus className="h-4 w-4" /> New Shade Card
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Shade Cards ({rows.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="py-8 text-center text-sm text-slate-500">Loading...</p>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Shade Card</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>PDF</TableHead>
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
                              className="h-10 w-14 rounded object-cover"
                            />
                          )}
                          <span>{row.title}</span>
                        </TableCell>
                        <TableCell className="max-w-xs truncate text-xs text-slate-600">
                          {row.description ?? "-"}
                        </TableCell>
                        <TableCell>
                          <a
                            href={row.pdfFile}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#2E3092] hover:underline"
                          >
                            <Download className="h-3.5 w-3.5" /> PDF
                          </a>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => openEdit(row)}
                              aria-label="Edit shade card"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(row.id)}
                              aria-label="Delete shade card"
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
                    <p className="font-semibold text-slate-900">{row.title}</p>
                    {row.description && (
                      <p className="mt-1 text-xs text-slate-600">{row.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
                      <a
                        href={row.pdfFile}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-[#2E3092] hover:underline"
                      >
                        View PDF
                      </a>
                      <div className="flex gap-2">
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
            <DialogTitle>{editing ? "Edit Shade Card" : "New Shade Card"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="scTitle">Title</Label>
              <Input
                id="scTitle"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scDesc">Description</Label>
              <Textarea
                id="scDesc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scImg">Cover Image</Label>
              <Input
                id="scImg"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f, "image");
                }}
              />
              <Input
                placeholder="/uploads/shadecards/..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scPdf">Shade Card PDF (max 10MB)</Label>
              <Input
                id="scPdf"
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) upload(f, "pdf");
                }}
              />
              <Input
                required
                placeholder="/uploads/pdfs/..."
                value={pdfFile}
                onChange={(e) => setPdfFile(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="w-full bg-[#2E3092] hover:bg-[#232578]"
            >
              {saving ? "Saving..." : editing ? "Save Changes" : "Create Shade Card"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
