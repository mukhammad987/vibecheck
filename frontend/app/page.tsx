"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [vibes, setVibes] = useState<any[]>([]);
  const [text, setText] = useState("");

  const API = "http://127.0.0.1:8000/api/vibes";

  const fetchVibes = async () => {
    const res = await fetch(API);
    const data = await res.json();
    setVibes(data);
  };

  useEffect(() => {
    fetchVibes();
  }, []);

  const createVibe = async () => {
    if (!text) return;

    await fetch(API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ content: text }),
    });

    setText("");
    fetchVibes();
  };

  const likeVibe = async (id: number) => {
  await fetch(`${API}/${id}/like`, {
    method: "PATCH",
  });
  fetchVibes();
};
  return (
    <div style={{ maxWidth: 500, margin: "auto", padding: 20 }}>
      <h1>VibeCheck</h1>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Your vibe..."
      />

      <br />

      <button onClick={createVibe}>Post</button>

      <div style={{ marginTop: 20 }}>
        {vibes.map((vibe) => (
          <div key={vibe.id} style={{ border: "1px solid #ccc", marginBottom: 10, padding: 10 }}>
            <p>{vibe.content}</p>

            <small>
              {new Date(vibe.created_at).toLocaleString()}
            </small>

            <br />

            <button onClick={() => likeVibe(vibe.id)}>
              ❤️ {vibe.likes}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}