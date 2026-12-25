
import { useEffect, useState } from "react";

export type Ministry = {
  id: number;
  name: string;
  slug: string;
  kind: "section" | "department";
  about: string;
  meeting_time: string;
  how_to_join: string;
  photo: string | null;
};

export type ChurchEvent = {
  id: number;
  title: string;
  date: string;
  end_date: string | null;
  start_time: string | null;
  show_countdown: boolean;
  description: string;
  flyer: string | null;
};

export type Weekly = {
  id: number;
  name: string;
  day_name: string;
  start_time: string;
  end_time: string | null;
  venue: string;
  description: string;
};

export type Info = Partial<
  Record<
    | "announcement"
    | "verse"
    | "verse_reference"
    | "about"
    | "vision"
    | "mission"
    | "pastor_name"
    | "pastor_message"
    | "pastor_photo"
    | "address"
    | "service_time"
    | "phone"
    | "first_timers"
    | "membership_classes"
    | "counselling"
    | "giving"
    | "youtube"
    | "facebook"
    | "tiktok",
    string
  >
>;

const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export function useApi<T>(path: string, start: T) {
  const [data, setData] = useState<T>(start);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    fetch(`${API_URL}/api/${path}/`)
      .then((r) => {
        if (!r.ok) throw new Error("Failed to fetch data");
        return r.json();
      })
      .then((d) => {
        setData(d);
        setStatus("ok");
      })
      .catch(() => setStatus("error"));
  }, [path]);

  return { data, status };
}
