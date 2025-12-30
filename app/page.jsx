"use client";

import { useState } from "react";

export default function HomePage() {
  const [content, setContent] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error("Failed to create paste");

      const data = await res.json();
      setResult(data);
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-full m-10" >
      <h1 className="text-3xl">Pastebin Lite</h1>

      <form onSubmit={handleSubmit}>
        <textarea
          rows={4}
          placeholder="Enter your paste..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full border-2 rounded-2xl p-4 my-5"
        />
        <br />
        <button className="text-black px-4 py-2 rounded-2xl bg-green-600 cursor-pointer" disabled={loading || !content.trim()}>
          {loading ? "Creating..." : "Create Paste"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {result && (
        <div className="mt-10">
          <p className="text-3xl text-green-800"><strong>Paste Created Succesfully !</strong></p>
          <p className="my-5 text-green-400"><span className="text-white">ID:</span> {result.id}</p>
          <a className="text-blue-600" href={result.url} target="_blank">
           <span className="text-white">URL: </span>{result.url}
          </a>
        </div>
      )}
    </main>
  );
}
