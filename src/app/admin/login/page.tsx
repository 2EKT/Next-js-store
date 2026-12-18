"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Invalid credentials");
        return;
      }

      toast.success("Welcome back!");
      // Guard against open redirects â€” only allow relative /admin/* paths
      const nextParam = searchParams.get("next");
      const safeNext =
        nextParam && nextParam.startsWith("/admin") && !nextParam.startsWith("//")
          ? nextParam
          : "/admin/dashboard";
      router.push(safeNext);
      router.refresh();
    } catch {
      toast.error("Network error while signing in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="space-y-3 text-center">
        <div className="mx-auto flex justify-center">
          <img
            src="/images/logo/paint-store-logo.png"
            alt="Paint Store"
            className="h-12 w-auto object-contain"
          />
        </div>
        <CardTitle className="text-xl">Admin Portal Sign In</CardTitle>
        <CardDescription>
          Sign in to manage products, categories, shade cards, and customer orders.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="adminEmail">Email Address</Label>
            <Input
              id="adminEmail"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@paintstore.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adminPassword">Password</Label>
            <Input
              id="adminPassword"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full gap-2 bg-[#2E3092] hover:bg-[#232578]"
          >
            <Lock className="h-4 w-4" />
            {loading ? "Signing in..." : "Sign In"}
          </Button>
          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              â† Return to Paint Store Storefront
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Suspense fallback={<div className="text-sm text-slate-500">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </main>
  );
}
