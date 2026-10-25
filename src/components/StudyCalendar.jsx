import React, { useState } from 'react';

export default function StudyCalendar({
  events = [],
  onAddEvent,
  onDeleteEvent,
}) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('14:00 - 15:30');
  const [newSubject, setNewSubject] = useState('');

  // Month navigation
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Calendar calculations (Mon-Sun)
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 is Sun, 1 is Mon
  const startingDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1; // convert to 0 = Mon
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Create calendar cells
  const daysArray = [];
  for (let i = 0; i < startingDay; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    daysArray.push({
      dayNum: d,
      dateStr: dStr,
    });
  }

  // Events for selected date
  const selectedEvents = events.filter((e) => e.date === selectedDateStr);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddEvent?.({
      id: 'ce_' + Date.now(),
      date: selectedDateStr,
      title: newTitle.trim(),
      time: newTime.trim() || 'Fleksibel',
      subject: newSubject.trim() || 'Studi',
      tagColor: 'bg-emerald-500',
    });
    setNewTitle('');
    setNewSubject('');
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-bento border border-[#e2ece9] flex flex-col justify-between h-full transition-all duration-300 hover:shadow-bento-hover">
      {/* Calendar Header */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[18px] text-emerald-600">
              calendar_month
            </span>
            <span className="text-xs font-bold tracking-wider text-slate-800 uppercase">
              KALENDER STUDI INTERAKTIF
            </span>
          </div>

          <div className="flex items-center gap-1 bg-[#f0f5f3] rounded-lg p-0.5 border border-[#e2ece9]">
            <button
              onClick={prevMonth}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">chevron_left</span>
            </button>
            <span className="text-xs font-bold text-slate-800 px-1">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={nextMonth}
              className="p-1 text-slate-600 hover:text-slate-900 rounded hover:bg-white transition-colors"
            >
              <span className="material-symbols-outlined text-[15px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Days of Week (Mon-Sun) */}
        <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-400 mb-1">
          <span>Min</span>
          <span>Sen</span>
          <span>Sel</span>
          <span>Rab</span>
          <span>Kam</span>
          <span>Jum</span>
          <span>Sab</span>
        </div>

        {/* Date Grid */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {daysArray.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="h-7"></div>;
            }
            const isSelected = cell.dateStr === selectedDateStr;
            const hasEvent = events.some((e) => e.date === cell.dateStr);
            const isToday =
              new Date().toISOString().split('T')[0] === cell.dateStr;

            return (
              <button
                key={cell.dateStr}
                onClick={() => setSelectedDateStr(cell.dateStr)}
                className={`h-7 rounded-lg text-xs font-semibold flex flex-col items-center justify-center relative transition-all ${
                  isSelected
                    ? 'bg-[#0d2e2b] text-white shadow-sm'
                    : isToday
                    ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                    : 'text-slate-700 hover:bg-[#f0f5f3]'
                }`}
              >
                <span>{cell.dayNum}</span>
                {hasEvent && (
                  <span
                    className={`w-1 h-1 rounded-full absolute bottom-0.5 ${
                      isSelected ? 'bg-emerald-300' : 'bg-emerald-500'
                    }`}
                  ></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Agenda Details */}
      <div className="mt-3 pt-3 border-t border-[#edf3f0] flex-1 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-bold text-slate-600">
            Agenda: {selectedDateStr}
          </span>
          <span className="text-[10px] text-slate-400">
            {selectedEvents.length} Jadwal
          </span>
        </div>

        {/* Agenda List */}
        <div className="space-y-1.5 max-h-[85px] overflow-y-auto pr-1">
          {selectedEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex items-center justify-between p-1.5 bg-[#f8faf9] rounded-lg border border-[#e8f0ec] text-xs"
            >
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-800 truncate">{ev.title}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                  <span>{ev.time}</span>
                  {ev.subject && <span>• {ev.subject}</span>}
                </div>
              </div>
              <button
                onClick={() => onDeleteEvent?.(ev.id)}
                className="text-slate-400 hover:text-rose-500 p-1"
                title="Hapus Agenda"
              >
                <span className="material-symbols-outlined text-[13px]">delete</span>
              </button>
            </div>
          ))}
          {selectedEvents.length === 0 && (
            <div className="text-center py-2 text-[11px] text-slate-400 italic">
              Tidak ada agenda pada tanggal ini.
            </div>
          )}
        </div>

        {/* Quick Add Form */}
        <form onSubmit={handleAdd} className="mt-2 flex gap-1">
          <input
            type="text"
            placeholder="Tambah agenda/kelas..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="flex-1 text-xs px-2 py-1 rounded-lg border border-[#d6e4df] focus:outline-none focus:border-emerald-500 bg-[#fafcfb]"
          />
          <button
            type="submit"
            className="px-2 py-1 bg-[#0d2e2b] text-white text-xs font-semibold rounded-lg hover:bg-[#134e48] transition-colors"
          >
            +
          </button>
        </form>
      </div>
    </div>
  );
}

