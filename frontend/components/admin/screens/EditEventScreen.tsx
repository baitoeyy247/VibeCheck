"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { EventForm } from "@/components/admin/EventForm";
import { adminJson, firstError } from "@/lib/adminApi";
import type { AdminEvent } from "@/lib/adminEvents";

export function EditEventScreen() {
  const params = useParams<{ id: string }>();
  const [event, setEvent] = useState<AdminEvent | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminJson<{ event: AdminEvent }>(`/admin/events/${params.id}`)
      .then((payload) => setEvent(payload.event))
      .catch((err) => setError(firstError(err, "โหลดงานไม่สำเร็จ")));
  }, [params.id]);

  if (error) return <p className="text-sm tracking-normal text-[#B42318]">{error}</p>;
  if (!event) return <p className="text-sm tracking-normal text-[#5E5668]">กำลังโหลดงาน...</p>;
  return <EventForm event={event} onSaved={setEvent} />;
}
