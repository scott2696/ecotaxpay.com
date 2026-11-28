import { indexCsv } from "@/lib/touristTaxIndex";

export const dynamic = "force-static";
export const GET = () => new Response(indexCsv(), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'inline; filename="tourist-tax-index-2026.csv"' } });
