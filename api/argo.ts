import { ArgoPoi, FetchPoisArgs, ListResponse } from "@/@types/api";

const HOST = process.env.EXPO_PUBLIC_API_URL;
const ENDPOINT = '/api/v1/optimized_lists/navigational_aids/upsert';
const ITEMS_PER_PAGE = 1000;

export async function fetchPois(args: FetchPoisArgs, signal?: AbortSignal) {
  const params = new URLSearchParams();

  Object.entries(args).forEach(([k, v]) => {
    if (v === undefined || v === null) return;
    params.set(k, String(v));
  });

  const url = `${HOST}${ENDPOINT}?${params.toString()}&db_version=latest&page_total=${ITEMS_PER_PAGE}`;
  const res = await fetch(url, { method: "GET", signal });

  if (!res.ok) {
    const text = await res.text().catch(() => "");

    throw new Error(`Argo API ${res.status}: ${text || res.statusText}`);
  }
  
  const data = await res.json() as ListResponse;
  
  const items: ArgoPoi[] = data.data.items || [];

  return { raw: data, items };
}