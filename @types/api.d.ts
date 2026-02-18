export type ArgoPoi = {
  id: string | number;
  latitude: number;
  longitude: number;
  kind: string;
  icon: string;
  title: string;
  name: string;
  main_info: string;
  [k: string]: any;
};

export interface FetchPoisArgs {
  sw_latitude: number;
  sw_longitude: number;
  ne_latitude: number;
  ne_longitude: number;
  from_date?: string; // YYYY-MM-DD
  page?: number;
  page_total?: number;
};

export interface ListResponse {
  status: string;
  data: {
    pagination: {
      total_items: number;
      page_items: number;
      total_pages: number;
      prev_page: number | null;
      next_page: number | null;
    };
    items: ArgoPoi[];
  };
}