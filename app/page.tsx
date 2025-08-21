"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import clsx from "clsx";

type QRErrorCorrectionLevel = "L" | "M" | "Q" | "H";

export default function HomePage() {
  const [text, setText] = useState("");
  const [size, setSize] = useState(256);
  const [margin, setMargin] = useState(2);
  const [level, setLevel] = useState<QRErrorCorrectionLevel>("M");
  const [fg, setFg] = useState("#111827");
  const [bg, setBg] = useState("#FFFFFF");
  const [suggestion, setSuggestion] = useState("");
  const [loadingSuggest, setLoadingSuggest] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const isDisabled = useMemo(() => text.trim().length === 0, [text]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!text) {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      return;
    }
    QRCode.toCanvas(canvas, text, {
      width: size,
      margin,
      color: { dark: fg, light: bg },
      errorCorrectionLevel: level,
    });
  }, [text, size, margin, fg, bg, level]);

  async function handleSuggest() {
    try {
      setLoadingSuggest(true);
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ intent: text || "" }),
      });
      if (!res.ok) throw new Error("Failed to fetch suggestion");
      const data = await res.json();
      if (data?.suggestion) {
        setSuggestion(data.suggestion);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSuggest(false);
    }
  }

  function downloadPNG() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = "qr.png";
    a.click();
  }

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">AI QR Generator</h1>
        <p className="text-sm text-gray-500">Inspired by @qr_generator</p>
      </header>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <section className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Text or URL</label>
            <input
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-black"
              placeholder="https://example.com or any text"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Size</label>
              <input
                type="range"
                min={128}
                max={640}
                step={32}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full"
              />
              <div className="mt-1 text-xs text-gray-600">{size}px</div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Margin</label>
              <input
                type="range"
                min={0}
                max={16}
                step={1}
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full"
              />
              <div className="mt-1 text-xs text-gray-600">{margin}px</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as QRErrorCorrectionLevel)}
                className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-black"
              >
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Foreground</label>
              <input
                type="color"
                value={fg}
                onChange={(e) => setFg(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-md border border-gray-300 bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Background</label>
              <input
                type="color"
                value={bg}
                onChange={(e) => setBg(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-md border border-gray-300 bg-white"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              className={clsx(
                "rounded-md bg-black px-4 py-2 text-sm font-medium text-white shadow-sm",
                isDisabled && "opacity-50"
              )}
              disabled={isDisabled}
              onClick={downloadPNG}
            >
              Download PNG
            </button>
            <button
              className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:border-black"
              onClick={handleSuggest}
            >
              {loadingSuggest ? "Thinking…" : "AI Suggest"}
            </button>
          </div>

          {suggestion && (
            <div className="rounded-md border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700">
              <div className="mb-2 font-medium">Suggestion</div>
              <p className="whitespace-pre-wrap">{suggestion}</p>
            </div>
          )}
        </section>

        <section className="flex flex-col items-center justify-center">
          <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <canvas
              ref={canvasRef}
              width={size}
              height={size}
              className="h-auto w-full max-w-[min(100%,512px)]"
            />
          </div>
        </section>
      </div>
    </main>
  );
}


