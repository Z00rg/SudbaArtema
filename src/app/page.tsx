"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const AVAILABLE_DATES = [
  { day: 25, label: "25 июня" },
  { day: 26, label: "26 июня" },
  { day: 28, label: "28 июня" },
  { day: 29, label: "29 июня" },
  { day: 30, label: "30 июня" },
];

function Fireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    type Particle = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
    };

    const colors = [
      "#f9a8d4",
      "#fbbf24",
      "#f472b6",
      "#fb923c",
      "#a78bfa",
      "#f87171",
      "#34d399",
      "#60a5fa",
    ];

    let particles: Particle[] = [];
    let bursts = 0;
    const maxBursts = 6;

    function burst() {
      const cx = Math.random() * canvas.width * 0.6 + canvas.width * 0.2;
      const cy = Math.random() * canvas.height * 0.4 + canvas.height * 0.1;
      for (let i = 0; i < 60; i++) {
        const angle = (Math.PI * 2 * i) / 60;
        const speed = 2 + Math.random() * 4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 2 + Math.random() * 3,
        });
      }
      bursts++;
    }

    burst();
    const burstInterval = setInterval(() => {
      if (bursts < maxBursts) burst();
      else clearInterval(burstInterval);
    }, 600);

    let raf: number;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.alpha > 0.01);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.05;
        p.alpha -= 0.008;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(burstInterval);
    };
  }, []);

  return (
    <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-50" />
  );
}

type Stage = "button" | "text" | "calendar" | "fireworks" | "final";

export default function Home() {
  const [stage, setStage] = useState<Stage>("button");
  const [chosenDate, setChosenDate] = useState("");
  const [noPos, setNoPos] = useState<{ top: number; left: number } | null>(null);
  const noRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [audioStarted, setAudioStarted] = useState(false);

  const startAudio = useCallback(() => {
    if (!audioStarted && audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
      setAudioStarted(true);
    }
  }, [audioStarted]);

  const handleStart = () => {
    startAudio();
    setStage("text");
  };

  const handleYes = () => {
    setStage("calendar");
  };

  const moveNo = () => {
    const card = cardRef.current;
    const btn = noRef.current;
    if (!card || !btn) return;

    const maxX = card.offsetWidth - btn.offsetWidth;
    const maxY = card.offsetHeight - btn.offsetHeight;

    setNoPos({
      left: Math.random() * maxX,
      top: Math.random() * maxY,
    });
  };

  const handleDatePick = async (day: number, label: string) => {
    setChosenDate(label);
    await fetch("/api/date", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: label }),
    });
    setStage("fireworks");
    setTimeout(() => {
      setStage("final");
    }, 4000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#fdf2f0] via-[#fce4ec] to-[#f8d7da] relative overflow-hidden">
      <audio ref={audioRef} src="/music.mp3" loop />

      {stage === "fireworks" && <Fireworks />}

      {stage === "button" && (
        <button
          onClick={handleStart}
          className="animate-pulse bg-gradient-to-r from-[#e8a0b4] to-[#d4788e] text-white text-2xl font-semibold px-10 py-5 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          Нажми меня!
        </button>
      )}

      {stage === "text" && (
        <div ref={cardRef} className="relative bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-10 max-w-md mx-4 text-center animate-[fadeIn_0.8s_ease-out]">
          <div className="text-[#8b4550] text-lg leading-relaxed mb-8 space-y-4">
            <p>Привет! 🌸</p>
            <p>
              Милая Даша, в ближайшее время должно случиться очень важное событие в моей жизни, которое я ждал целый месяц.
              Не хочу узнавать о нём ни в социальных сетях, ни по телефону.
              Только лично и только после свидания.
              Думаю, одно свидание я заслужил :)
            </p>
            <p>
              Я уже всё придумал, от тебя требуется только выбрать удобный день.
            </p>
            <p>Надеюсь, тебе понравится 💕</p>
          </div>

          <p className="text-[#b5636a] text-xl font-semibold mb-6">
            Ты пойдёшь со мной на свидание?
          </p>

          <div className="flex justify-center gap-6">
            <button
              onClick={handleYes}
              className="bg-gradient-to-r from-[#e8a0b4] to-[#d4788e] text-white text-lg font-semibold px-8 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              Да 💖
            </button>
            {!noPos && (
              <button
                ref={noRef}
                onMouseEnter={moveNo}
                onTouchStart={moveNo}
                className="bg-gray-300 text-gray-600 text-lg font-semibold px-8 py-3 rounded-full shadow-lg transition-all duration-150 cursor-pointer"
              >
                Нет
              </button>
            )}
          </div>

          {noPos && (
            <button
              ref={noRef}
              onMouseEnter={moveNo}
              onTouchStart={moveNo}
              style={{ position: "absolute", top: noPos.top, left: noPos.left }}
              className="bg-gray-300 text-gray-600 text-lg font-semibold px-8 py-3 rounded-full shadow-lg transition-all duration-150 cursor-pointer z-10"
            >
              Нет
            </button>
          )}
        </div>
      )}

      {stage === "calendar" && (
        <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-10 max-w-sm mx-4 text-center animate-[fadeIn_0.8s_ease-out]">
          <p className="text-[#b5636a] text-xl font-semibold mb-6">
            Выбери день 🗓️
          </p>
          <div className="grid grid-cols-1 gap-3">
            {AVAILABLE_DATES.map((d) => (
              <button
                key={d.day}
                onClick={() => handleDatePick(d.day, d.label)}
                className="bg-gradient-to-r from-[#fce4ec] to-[#f8d7da] text-[#8b4550] text-lg font-medium px-6 py-3 rounded-2xl shadow hover:shadow-lg hover:from-[#e8a0b4] hover:to-[#d4788e] hover:text-white transition-all duration-300 cursor-pointer"
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {stage === "final" && (
        <div className="bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-10 max-w-md mx-4 text-center animate-[fadeIn_0.8s_ease-out]">
          <img
            src="/photo.jpg"
            alt="Фото"
            className="w-48 h-48 object-cover rounded-full mx-auto mb-6 shadow-lg border-4 border-[#e8a0b4]"
          />
          <p className="text-[#8b4550] text-2xl font-semibold">
            Мы идём на свидание
          </p>
          <p className="text-[#b5636a] text-3xl font-bold mt-2">
            {chosenDate} 💕
          </p>
        </div>
      )}

      <style jsx global>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
