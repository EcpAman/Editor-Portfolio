import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Abhinaw — Video Editor & Visual Storyteller" },
      { name: "description", content: "Abhinaw — Video editor crafting frames that feel real. Cinematic edits, color grading, motion graphics, and short-form storytelling." },
      { property: "og:title", content: "Abhinaw — Video Editor" },
      { property: "og:description", content: "Frames that feel real." },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/site/index.html");
  }, []);
  return (
    <div style={{ minHeight: "100vh", background: "#0c0c0c", color: "#888", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      Loading portfolio…
    </div>
  );
}
