"use client";

import { useEffect, useState } from "react";

export default function AdminPage() {
  const [date, setDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/date")
      .then((r) => r.json())
      .then((d) => {
        setDate(d.date);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fdf2f0]">
      <div className="bg-white/80 backdrop-blur rounded-2xl shadow-lg p-10 text-center">
        <h1 className="text-2xl font-semibold text-[#b5636a] mb-4">
          Выбранная дата свидания
        </h1>
        {loading ? (
          <p className="text-[#c4868a]">Загрузка...</p>
        ) : date ? (
          <p className="text-xl text-[#8b4550] font-medium">{date}</p>
        ) : (
          <p className="text-[#c4868a]">Дата ещё не выбрана</p>
        )}
      </div>
    </div>
  );
}
