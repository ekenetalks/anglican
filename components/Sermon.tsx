"use client";
import { useState } from "react";

// The YouTube player loads only when asked, to save data.
export default function Sermon({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false);
  return play ? (
    <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`} title={title} allow="autoplay; encrypted-media; fullscreen" allowFullScreen className="aspect-video w-full" />
  ) : (
    <button onClick={() => setPlay(true)} className="aspect-video w-full bg-navy font-semibold text-white hover:bg-hover">Play video</button>
  );
}
