import React, { useState, useEffect } from 'react';
import ArchGauge from '../components/ArchGauge';
import CircularRing from '../components/CircularRing';
import BookShelf from '../components/BookShelf';
import StudyCalendar from '../components/StudyCalendar';
import MiniTrendChart from '../components/MiniTrendChart';
import { useTheme } from '../context/ThemeContext';

export default function StudyPage({
  studyStats,
  studyTargets,
  books,
  activeBookId,
  calendarEvents,
  onSelectBook,
  onOpenBookModal,
  onOpenCreateBook,
  onAddCalendarEvent,
  onDeleteCalendarEvent,
  onToggleTarget,
  onAddTarget,
  onLogStudySession,
}) {
  const { isMidnight } = useTheme();
  const [activeTargetTab, setActiveTargetTab] = useState('day');

  // Focus Timer state for Left Top Card
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // Quick Study Log state for Left Bottom Card
  const [logSubject, setLogSubject] = useState('Algoritma');
  const [logMinutes, setLogMinutes] = useState('45');

  // Active book
  const activeBook = books.find((b) => b.id === activeBookId) || books[0];

  // Target items for active tab
  const currentTargets = studyTargets[activeTargetTab] || [];
  const completedTargetsCount = currentTargets.filter((t) => t.done).length;
  const targetPercentage =
    currentTargets.length > 0
      ? Math.round((completedTargetsCount / currentTargets.length) * 100)
      : 0;

  // Total pages across all books
  const totalPagesAll = books.reduce((acc, b) => acc + (b.pages?.length || 1), 0);

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && isTimerRunning) {
      setIsTimerRunning(false);
      onLogStudySession?.('Focus Timer Selesai', 25);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, onLogStudySession]);

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setTimerSeconds(25 * 60);
  };

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleQuickLog = (e) => {
    e.preventDefault();
    const mins = parseInt(logMinutes) || 30;
    onLogStudySession?.(logSubject, mins);
  };

  return (
    <div className="space-y-5 animate-fade-in w-full">
      {/* ======================================================== */}
      {/* ROW 1: TOP 3-COLUMN METRICS BANNER WITH MINI TREND CHARTS */}
      {/* ======================================================== */}
      <div className="bg-white rounded-2xl shadow-bento border border-[#e2ece9] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e2ece9] overflow-hidden">
        {/* Metric 1: Total Jam & Sesi Belajar */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase block mb-1">
              TOTAL JAM &amp; SESI BELAJAR
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2926] tracking-tight">
                {studyStats.totalHours || 38.5}
              </span>
              <span
                className={`text-xs font-bold font-sans ${
                  isMidnight ? 'text-purple-600' : 'text-emerald-600'
                }`}
              >
                Jam
              </span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1 font-medium">
              {studyStats.totalSessions || 26} Sesi belajar tercatat di kalender
            </div>
            <div
              className={`flex items-center gap-1 text-[11px] font-semibold mt-1.5 ${
                isMidnight ? 'text-purple-600' : 'text-emerald-600'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">local_fire_department</span>
              <span>Streak: {studyStats.streakDays || 8} Hari Konsisten</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[18, 22, 28, 31, 35, 38.5]}
              color={isMidnight ? '#a855f7' : '#22c55e'}
              width={95}
              height={44}
              isPositive={true}
            />
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isMidnight
                  ? 'bg-purple-50 text-purple-700'
                  : 'bg-emerald-50 text-emerald-600'
              }`}
            >
              +4.2 Jam ↗
            </span>
          </div>
        </div>

        {/* Metric 2: Progress Target Studi */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase block mb-1">
              PROGRESS TARGET STUDI
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2926] tracking-tight">
                {targetPercentage}%
              </span>
              <span
                className={`text-xs font-bold font-sans ${
                  isMidnight ? 'text-indigo-600' : 'text-emerald-600'
                }`}
              >
                Selesai
              </span>
            </div>
            <div className="text-[11px] text-slate-600 font-mono mt-1 font-medium">
              {completedTargetsCount} dari {currentTargets.length} tugas terselesaikan
            </div>
            <div
              className={`flex items-center gap-1 text-[11px] font-semibold mt-1.5 ${
                isMidnight ? 'text-indigo-600' : 'text-emerald-600'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">task_alt</span>
              <span>Target Harian &amp; Mingguan Aktif</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[30, 45, 60, 50, 65, targetPercentage || 75]}
              color={isMidnight ? '#38bdf8' : '#0ea5e9'}
              width={95}
              height={44}
              isPositive={true}
            />
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                isMidnight
                  ? 'bg-sky-50 text-sky-700'
                  : 'bg-sky-50 text-sky-600'
              }`}
            >
              Progress: Naik ↗
            </span>
          </div>
        </div>

        {/* Metric 3: Koleksi Buku & Halaman */}
        <div className="p-5 flex items-center justify-between group hover:bg-[#fafdfb] transition-colors">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase block mb-1">
              KOLEKSI BUKU &amp; HALAMAN
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-[#0f2926] tracking-tight">
                {books.length}
              </span>
              <span className="text-xs font-bold text-amber-700 font-sans">Grimoire</span>
              <span className="text-slate-400 font-normal text-lg">/</span>
              <span className="text-2xl font-bold text-slate-700 font-mono">
                {totalPagesAll}
              </span>
              <span className="text-xs font-bold text-slate-500 font-sans">Hal</span>
            </div>
            <div className="text-[11px] text-slate-600 mt-1 font-medium">
              Format Sampul Emas VOL. IX Klasik
            </div>
            <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 mt-1.5">
              <span className="material-symbols-outlined text-[14px]">auto_stories</span>
              <span>Full Minecraft GUI Ready</span>
            </div>
          </div>

          {/* Mini Trend Area Chart */}
          <div className="flex flex-col items-end gap-1 shrink-0 pl-3">
            <MiniTrendChart
              data={[1, 2, 2, 3, 3, books.length]}
              color="#f59e0b"
              width={95}
              height={44}
              isPositive={true}
            />
            <span className="text-[9px] font-mono text-amber-700 font-bold bg-amber-50 px-1.5 py-0.5 rounded">
              {totalPagesAll} Halaman
            </span>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* ROW 2: MAIN 3-COLUMN BENTO GRID (1fr : 1fr : 1.85fr)     */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr_1.85fr] gap-5 items-stretch">
        {/* Col 1: Semi-Circle Green Arch Gauge (Study Target Plan) */}
        <div>
          <ArchGauge
            title="TARGET & PLAN STUDI"
            percentage={targetPercentage}
            subtitle={`${completedTargetsCount} dari ${currentTargets.length} Target Selesai`}
            activeTab={activeTargetTab}
            onTabChange={setActiveTargetTab}
            items={currentTargets}
            onToggleItem={(id) => onToggleTarget?.('study', activeTargetTab, id)}
            onAddItem={(text, tag) => onAddTarget?.('study', activeTargetTab, text, tag)}
          />
        </div>

        {/* Col 2: Kalender Studi Interaktif (Interactive Calendar) */}
        <div>
          <StudyCalendar
            events={calendarEvents}
            onAddEvent={onAddCalendarEvent}
            onDeleteEvent={onDeleteCalendarEvent}
          />
        </div>

        {/* Col 3: ARCANE STUDY DESK & ACTIVE BOOK OVERVIEW (Wide 1.85fr) */}
        <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full transition-all duration-300 hover:shadow-bento-hover">
          <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-[#5c3317]">
                  menu_book
                </span>
                <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                  ACTIVE GRIMOIRE &amp; STUDY DESK
                </span>
              </div>
              <span className="font-pixel text-[9px] px-2.5 py-1 rounded bg-[#f4ece0] text-[#745612] font-semibold border border-[#ebd178]">
                {activeBook?.volTitle || 'VOL. IX'}
              </span>
            </div>

            {/* Active Book Showcase Preview */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-[#fdfaf5] via-[#f7f0e1] to-[#ede2c8] border border-[#e5d4ad] flex flex-col sm:flex-row items-center gap-5 shadow-inner">
              {/* Mini 3D Book Preview */}
              <div
                onClick={() => onOpenBookModal?.(activeBook?.id)}
                className="book-cover-3d relative w-24 h-32 rounded-r-md rounded-l-sm p-2 flex flex-col justify-between select-none cursor-pointer shrink-0 shadow-lg"
                style={{
                  background:
                    'linear-gradient(135deg, #745612 0%, #4d3808 55%, #2f2204 100%)',
                  border: '1.5px solid #9a7b2c',
                }}
                title="Klik untuk membuka buku layar penuh (Minecraft GUI)"
              >
                <div className="w-full h-1 bg-[#ebd178] border-t border-b border-[#9a7b2c]"></div>
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-b from-[#f9e7a8] to-[#c69a3b] p-0.5 border border-[#865d1d] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[15px] text-[#3d2703]">
                      stars
                    </span>
                  </div>
                  <span className="font-pixel text-[8px] font-bold text-[#fce8aa] mt-1">
                    {activeBook?.volTitle || 'VOL. IX'}
                  </span>
                </div>
                <div className="w-full h-1 bg-[#ebd178] border-t border-b border-[#9a7b2c]"></div>
              </div>

              {/* Book Details & Reading Snippet */}
              <div className="min-w-0 flex-1">
                <div className="text-sm sm:text-base font-extrabold text-[#3a220d] leading-snug">
                  {activeBook?.title || 'Untitled Grimoire'}
                </div>
                <div className="text-xs font-semibold text-[#8a5b28] mt-0.5">
                  Subjek: {activeBook?.subject || 'Ilmu Komputer'}
                </div>
                <div className="text-[11px] text-[#6b4724] font-mono mt-1 flex items-center gap-2">
                  <span>📄 {activeBook?.pages?.length || 1} Halaman</span>
                  <span>•</span>
                  <span>Bab Terakhir: {activeBook?.pages?.[0]?.title || 'Bab 1'}</span>
                </div>

                <p className="mt-2 text-xs text-[#52371c] line-clamp-2 italic font-mono bg-[#fdf5e6]/70 p-2 rounded border border-[#dfc9a0]">
                  "{activeBook?.pages?.[0]?.content?.slice(0, 110) || 'Belum ada catatan...'}..."
                </p>
              </div>
            </div>
          </div>

          {/* Primary Action Button: Open Minecraft GUI Book Modal */}
          <div className="pt-4 border-t border-[#edf3f0] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isMidnight ? 'text-purple-600' : 'text-emerald-600'
                }`}
              >
                fullscreen
              </span>
              <span>Mode Pembaca Buku Layar Penuh</span>
            </span>

            <button
              onClick={() => onOpenBookModal?.(activeBook?.id)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#5c3317] hover:bg-[#3d200c] text-[#f7efd8] font-pixel text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 border border-[#3d200c]"
            >
              <span>📖 BUKA BUKU (MINECRAFT GUI)</span>
            </button>
          </div>
        </div>
      </div>

      {/* ======================================================== */}
      {/* ROW 3: BOTTOM ASYMMETRIC SPLIT GRID (1fr : 1.25fr)       */}
      {/* ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-5 items-stretch">
        {/* Left Side: 2 Stacked Horizontal Cards */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Top Card: Focus Timer */}
          <div
            className={`text-white rounded-2xl p-4 sm:p-5 shadow-bento flex items-center gap-4 transition-all duration-300 hover:shadow-bento-hover border ${
              isMidnight
                ? 'bg-[#0e1538] border-indigo-800/50'
                : 'bg-[#0a2321] border-emerald-800/40'
            }`}
          >
            {/* Circular Ring Gauge */}
            <div className="shrink-0">
              <CircularRing
                size={76}
                strokeWidth={7}
                percentage={studyStats.focusScore || 92}
                displayText={`${studyStats.focusScore || 92}%`}
                subLabel="FOCUS"
                ringType="dual"
              />
            </div>

            {/* Pomodoro Focus Timer Controls */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h4
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isMidnight ? 'text-purple-300' : 'text-emerald-300'
                  }`}
                >
                  FOCUS SESSION TIMER
                </h4>
                <span className="text-[10px] text-amber-300 font-bold flex items-center gap-0.5">
                  🔥 {studyStats.streakDays || 8} Hari
                </span>
              </div>

              {/* Timer Display */}
              <div className="flex items-center gap-3 my-1.5">
                <span className="font-mono text-2xl font-extrabold text-white tracking-wider">
                  {formatTimer(timerSeconds)}
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                    isMidnight
                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                      : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  }`}
                >
                  {isTimerRunning ? 'Sesi Aktif' : 'Ready'}
                </span>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleTimer}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1 ${
                    isTimerRunning
                      ? 'bg-amber-500 hover:bg-amber-600 text-[#0d2e2b]'
                      : isMidnight
                      ? 'bg-purple-500 hover:bg-purple-600 text-white'
                      : 'bg-emerald-500 hover:bg-emerald-600 text-[#0d2e2b]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {isTimerRunning ? 'pause' : 'play_arrow'}
                  </span>
                  <span>{isTimerRunning ? 'Pause' : 'Start Focus'}</span>
                </button>
                <button
                  onClick={resetTimer}
                  className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Card: Quick Study Log */}
          <div
            className={`rounded-2xl p-4 sm:p-5 shadow-bento flex items-center gap-4 transition-all duration-300 hover:shadow-bento-hover border ${
              isMidnight
                ? 'bg-[#e8ecfa] border-indigo-200/90'
                : 'bg-[#e6f4ed] border-emerald-200/80'
            }`}
          >
            {/* Circular Ring Gauge */}
            <div className="shrink-0">
              <CircularRing
                size={76}
                strokeWidth={7}
                percentage={80}
                displayText="57m"
                subLabel="TODAY"
                ringType="emerald"
              />
            </div>

            {/* Quick Study Log Form */}
            <div className="flex-1 min-w-0">
              <div className="mb-2">
                <h4
                  className={`text-xs font-bold uppercase tracking-wider ${
                    isMidnight ? 'text-[#1e1b4b]' : 'text-[#0d2e2b]'
                  }`}
                >
                  LOG SESI BELAJAR CEPAT
                </h4>
                <p className="text-[10px] text-slate-600">
                  Tambah jam &amp; materi belajar ke histori
                </p>
              </div>

              <form onSubmit={handleQuickLog} className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Materi..."
                  value={logSubject}
                  onChange={(e) => setLogSubject(e.target.value)}
                  className={`w-1/2 text-xs px-2.5 py-1.5 rounded-xl border focus:outline-none bg-white ${
                    isMidnight
                      ? 'border-indigo-300 focus:border-indigo-600'
                      : 'border-emerald-300 focus:border-emerald-600'
                  }`}
                />
                <input
                  type="number"
                  placeholder="Menit"
                  value={logMinutes}
                  onChange={(e) => setLogMinutes(e.target.value)}
                  className={`w-1/4 text-xs font-mono px-2 py-1.5 rounded-xl border focus:outline-none bg-white ${
                    isMidnight
                      ? 'border-indigo-300 focus:border-indigo-600'
                      : 'border-emerald-300 focus:border-emerald-600'
                  }`}
                />
                <button
                  type="submit"
                  className={`w-1/4 py-1.5 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center justify-center ${
                    isMidnight
                      ? 'bg-[#1e1b4b] hover:bg-[#312e81]'
                      : 'bg-[#0d2e2b] hover:bg-[#134e48]'
                  }`}
                >
                  + Log
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Right Side: Deep Royal Violet / Botanical Deep Green Card containing Bookshelf */}
        <div
          className="rounded-2xl p-5 shadow-bento border relative overflow-hidden flex flex-col justify-between"
          style={{
            background: isMidnight
              ? 'linear-gradient(135deg, #1e1b4b 0%, #311042 50%, #1e1035 100%)'
              : 'linear-gradient(135deg, #0f3f3a 0%, #165b4c 100%)',
            borderColor: isMidnight ? 'rgba(168, 85, 247, 0.4)' : 'rgba(19, 78, 72, 0.6)',
          }}
        >
          {/* Silhouettes in background */}
          <div className="absolute right-0 bottom-0 pointer-events-none opacity-10">
            <svg width="220" height="220" viewBox="0 0 200 200" fill="white">
              <path d="M100 0 C120 40 180 80 200 100 C180 120 120 160 100 200 C80 160 20 120 0 100 C20 80 80 40 100 0 Z" />
            </svg>
          </div>

          {/* Bookshelf Component */}
          <BookShelf
            books={books}
            activeBookId={activeBook?.id}
            onSelectBook={(id) => {
              onSelectBook?.(id);
              onOpenBookModal?.(id);
            }}
            onOpenCreateModal={onOpenCreateBook}
          />
        </div>
      </div>
    </div>
  );
}
