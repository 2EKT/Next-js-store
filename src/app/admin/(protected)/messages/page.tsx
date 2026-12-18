"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ContactRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/contacts", { cache: "no-store" });
      const json = await res.json();
      if (res.ok) setMessages(json.data ?? []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleRead = async (msg: ContactRow) => {
    const res = await fetch(`/api/admin/contacts/${msg.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    if (!res.ok) {
      toast.error("Failed to update message status");
      return;
    }
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Customer Messages
        </h2>
        <p className="text-sm text-slate-500">
          Contact inquiries and commercial bulk paint quote requests.
        </p>
      </div>

      {loading ? (
        <p className="py-8 text-center text-sm text-slate-500">Loading inbox...</p>
      ) : messages.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-sm text-slate-500">
            No messages yet.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {messages.map((msg) => (
            <Card key={msg.id} className={msg.isRead ? "opacity-80" : "border-[#2E3092]/40"}>
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2 pb-2">
                <div>
                  <CardTitle className="text-base">{msg.subject}</CardTitle>
                  <p className="text-xs text-slate-500">
                    From {msg.name} ({msg.email})
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={msg.isRead ? "secondary" : "default"}>
                    {msg.isRead ? "Read" : "Unread"}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toggleRead(msg)}
                  >
                    Mark as {msg.isRead ? "Unread" : "Read"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-relaxed text-slate-700">{msg.message}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
