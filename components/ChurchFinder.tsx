"use client";
import { useState } from "react";

type Church = Record<string, string | null>;

export default function ChurchFinder({ churches }: { churches: Church[] }) {
  const [search, setSearch] = useState("");
  const [area, setArea] = useState("");
  const areas = [...new Set(churches.map((c) => c.archdeaconry).filter(Boolean))] as string[];
  const found = churches.filter((c) =>
    (!area || c.archdeaconry === area) &&
    `${c.name} ${c.town} ${c.address} ${c.archdeaconry}`.toLowerCase().includes(search.toLowerCase()));
  const box = "w-full rounded border border-gray-400 p-3";
  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <input type="search" aria-label="Search churches" placeholder="Search by church or town" value={search} onChange={(e) => setSearch(e.target.value)} className={box} />
        <select aria-label="Archdeaconry" value={area} onChange={(e) => setArea(e.target.value)} className={box}>
          <option value="">All archdeaconries</option>
          {areas.sort().map((a) => <option key={a}>{a}</option>)}
        </select>
      </div>
      <p aria-live="polite" className="mt-3 text-sm">{found.length} found</p>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {found.map((c) => (
          <li key={c.id} className="border-b border-gray-200 py-4">
            <h2 className="text-xl">{c.name}</h2>
            <p className="text-sm text-gray-600">{[c.kind === "cathedral" ? "Cathedral" : "Parish", c.archdeaconry].filter(Boolean).join(", ")}</p>
            <p>{[c.address, c.town].filter(Boolean).join(", ")}</p>
            {c.priest && <p>Priest in charge: {c.priest}</p>}
            {c.service_times && <p className="whitespace-pre-line">Services: {c.service_times}</p>}
            {c.phone && <a href={`tel:${c.phone}`} className="text-primary underline">{c.phone}</a>}
          </li>
        ))}
      </ul>
    </>
  );
}
