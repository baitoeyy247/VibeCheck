"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "@/components/admin/EventForm";

export function NewEventScreen() {
  const router = useRouter();
  return <EventForm onSaved={(event) => router.replace(`/admin/events/${event.id}`)} />;
}
