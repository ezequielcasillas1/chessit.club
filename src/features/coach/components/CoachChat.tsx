"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

type ChatMessage = {
  role: "user" | "coach";
  text: string;
};

type CoachChatProps = {
  fen: string;
  lessonId: string | null;
};

export function CoachChat({ fen, lessonId }: CoachChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "coach",
      text: "Ask me about pieces, notation, free pieces, forks, or pins. I answer from Chessit Club lessons — no AI cloud required.",
    },
  ]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || pending) return;

    setInput("");
    setError(null);
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setPending(true);

    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, fen, lessonId: lessonId ?? undefined }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Coach request failed.");
      }
      setMessages((prev) => [
        ...prev,
        { role: "coach", text: data.reply ?? "I do not have an answer yet." },
      ]);
    } catch (err) {
      const text = err instanceof Error ? err.message : "Something went wrong.";
      setError(text);
      setMessages((prev) => [
        ...prev,
        { role: "coach", text: "I could not reach the coach API. Try again in a moment." },
      ]);
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="coach-chat" aria-label="Coach chat">
      <header className="coach-header">
        <h2>Coach</h2>
        <p>Lesson-bank answers; opening questions can pull Lichess explorer stats for the board.</p>
      </header>

      <div className="coach-log" role="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={`${m.role}-${i}`} className={`bubble ${m.role}`}>
            <span className="bubble-label">{m.role === "coach" ? "Coach" : "You"}</span>
            <p>{m.text}</p>
          </div>
        ))}
        {pending ? (
          <div className="bubble coach is-pending">
            <span className="bubble-label">Coach</span>
            <p>Thinking through the lesson bank…</p>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      <form className="coach-form" onSubmit={onSubmit}>
        <label htmlFor="coach-input" className="sr-only">
          Message the coach
        </label>
        <input
          id="coach-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. What is castling?"
          maxLength={500}
          autoComplete="off"
          disabled={pending}
        />
        <button type="submit" disabled={pending || !input.trim()}>
          Ask
        </button>
      </form>
      {error ? <p className="coach-error">{error}</p> : null}
    </section>
  );
}
