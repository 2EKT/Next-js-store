"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Star, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/domain/pricing";

interface ProductDetailProps {
  product: {
    id: number;
    title: string;
    slug: string;
    categoryTitle: string;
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
    paintType: string;
    reviews: {
      id: number;
      name: string;
      comment: string;
      star: number;
      createdAt: string;
    }[];
  };
}

export function ProductDetailClient({ product }: ProductDetailProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);

  // Review form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [star, setStar] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const addToCart = async (goCheckout: boolean) => {
    setBusy(true);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to add to cart");
        return;
      }
      toast.success("Added to cart");
      router.refresh();
      if (goCheckout) {
        router.push("/checkout");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          name,
          email,
          star,
          comment,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Failed to submit review");
        return;
      }
      toast.success("Thank you! Your review has been posted.");
      setName("");
      setEmail("");
      setComment("");
      setStar(5);
      router.refresh();
    } catch {
      toast.error("Network error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex items-center justify-center rounded-2xl border bg-slate-50 p-8">
          <img
            src={product.image}
            alt={product.title}
            className="max-h-[380px] w-full object-contain"
          />
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-[#2E3092] text-white">{product.categoryTitle}</Badge>
            <Badge variant="outline">{product.paintType}</Badge>
            {product.inStock ? (
              <Badge variant="secondary" className="bg-emerald-50 text-emerald-700">
                In Stock ({product.quantities} left)
              </Badge>
            ) : (
              <Badge variant="destructive">Out of Stock</Badge>
            )}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            {product.title}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#2E3092]">
              {formatCurrency(product.salePrice)}
            </span>
            {product.salePrice < product.ogPrice && (
              <span className="text-lg text-slate-400 line-through">
                {formatCurrency(product.ogPrice)}
              </span>
            )}
          </div>

          <p className="text-slate-600">{product.shortDescription}</p>

          <div className="grid grid-cols-2 gap-3 rounded-xl border bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">Color Code</p>
              <p className="font-medium text-slate-900">
                {product.colorNumber ?? "Standard"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Coverage</p>
              <p className="font-medium text-slate-900">
                {product.coverageArea ? `${product.coverageArea} sq.ft/L` : "N/A"}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pack Size</p>
              <p className="font-medium text-slate-900">
                {product.qualityPack ? `${product.qualityPack} L` : "Standard"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center rounded-md border">
              <button
                type="button"
                className="px-3 py-2 text-lg font-medium hover:bg-slate-100"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                className="px-3 py-2 text-lg font-medium hover:bg-slate-100"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.quantities), q + 1))
                }
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            <Button
              size="lg"
              disabled={!product.inStock || busy}
              onClick={() => addToCart(false)}
              className="flex-1 gap-2 bg-[#2E3092] hover:bg-[#232578]"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </Button>

            <Button
              size="lg"
              variant="secondary"
              disabled={!product.inStock || busy}
              onClick={() => addToCart(true)}
              className="gap-2 bg-[#9C2A10] text-white hover:bg-[#7d210c]"
            >
              <Zap className="h-4 w-4" />
              Buy Now
            </Button>
          </div>

          <div className="border-t pt-4">
            <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-slate-500">
              Product Details
            </h2>
            <p className="leading-relaxed text-slate-700">{product.longDescription}</p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 gap-8 border-t pt-10 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900">
            Customer Reviews ({product.reviews.length})
          </h2>
          {product.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reviews yet. Be the first to review this paint!
            </p>
          ) : (
            <div className="space-y-3">
              {product.reviews.map((rev) => (
                <Card key={rev.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-slate-900">{rev.name}</p>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < rev.star ? "fill-amber-400" : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{rev.comment}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Write a Review</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="revName">Your Name</Label>
                  <Input
                    id="revName"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ayesha Khan"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="revEmail">Email</Label>
                  <Input
                    id="revEmail"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ayesha@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Rating</Label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setStar(value)}
                      className="p-1"
                      aria-label={`Rate ${value} stars`}
                    >
                      <Star
                        className={`h-6 w-6 ${
                          value <= star
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="revComment">Your Review</Label>
                <Textarea
                  id="revComment"
                  required
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with coverage, finish, and color accuracy..."
                />
              </div>

              <Button
                type="submit"
                disabled={submittingReview}
                className="w-full bg-[#2E3092] hover:bg-[#232578]"
              >
                {submittingReview ? "Posting..." : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
