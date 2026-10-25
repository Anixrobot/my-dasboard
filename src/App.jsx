import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Toast from './components/Toast';
import Modals from './components/Modals';
import MinecraftBookModal from './components/MinecraftBookModal';
import EconomyPage from './pages/EconomyPage';
import StudyPage from './pages/StudyPage';
import { ThemeProvider, useTheme } from './context/ThemeContext';

import {
  INITIAL_WALLET,
  INITIAL_VAULT,
  INITIAL_HISTORY,
  INITIAL_ECONOMY_TARGETS,
  INITIAL_STUDY_STATS,
  INITIAL_STUDY_TARGETS,
  INITIAL_BOOKS,
  INITIAL_CALENDAR_EVENTS,
} from './data/initialData';

function DashboardApp() {
  const { isMidnight } = useTheme();

  // Navigation State
  const [activePage, setActivePage] = useState(() => {
    return localStorage.getItem('aeux_active_page') || 'economy';
  });

  // Economy States with localStorage persistence
  const [wallet, setWallet] = useState(() => {
    const saved = localStorage.getItem('aeux_wallet');
    return saved ? JSON.parse(saved) : INITIAL_WALLET;
  });

  const [vault, setVault] = useState(() => {
    const saved = localStorage.getItem('aeux_vault');
    return saved ? JSON.parse(saved) : INITIAL_VAULT;
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('aeux_history');
    return saved ? JSON.parse(saved) : INITIAL_HISTORY;
  });

  const [economyTargets, setEconomyTargets] = useState(() => {
    const saved = localStorage.getItem('aeux_economy_targets');
    return saved ? JSON.parse(saved) : INITIAL_ECONOMY_TARGETS;
  });

  // Study States with localStorage persistence
  const [studyStats, setStudyStats] = useState(() => {
    const saved = localStorage.getItem('aeux_study_stats');
    return saved ? JSON.parse(saved) : INITIAL_STUDY_STATS;
  });

  const [studyTargets, setStudyTargets] = useState(() => {
    const saved = localStorage.getItem('aeux_study_targets');
    return saved ? JSON.parse(saved) : INITIAL_STUDY_TARGETS;
  });

  const [books, setBooks] = useState(() => {
    const saved = localStorage.getItem('aeux_books');
    return saved ? JSON.parse(saved) : INITIAL_BOOKS;
  });

  const [activeBookId, setActiveBookId] = useState(() => {
    return localStorage.getItem('aeux_active_book_id') || 'b1';
  });

  const [calendarEvents, setCalendarEvents] = useState(() => {
    const saved = localStorage.getItem('aeux_calendar_events');
    return saved ? JSON.parse(saved) : INITIAL_CALENDAR_EVENTS;
  });

  // UI Toast State
  const [toasts, setToasts] = useState([]);

  // Full-Screen Minecraft Book Modal State
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);

  // Global Modals State
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: 'quick_action',
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('aeux_active_page', activePage);
  }, [activePage]);

  useEffect(() => {
    localStorage.setItem('aeux_wallet', JSON.stringify(wallet));
  }, [wallet]);

  useEffect(() => {
    localStorage.setItem('aeux_vault', JSON.stringify(vault));
  }, [vault]);

  useEffect(() => {
    localStorage.setItem('aeux_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('aeux_economy_targets', JSON.stringify(economyTargets));
  }, [economyTargets]);

  useEffect(() => {
    localStorage.setItem('aeux_study_stats', JSON.stringify(studyStats));
  }, [studyStats]);

  useEffect(() => {
    localStorage.setItem('aeux_study_targets', JSON.stringify(studyTargets));
  }, [studyTargets]);

  useEffect(() => {
    localStorage.setItem('aeux_books', JSON.stringify(books));
  }, [books]);

  useEffect(() => {
    localStorage.setItem('aeux_active_book_id', activeBookId);
  }, [activeBookId]);

  useEffect(() => {
    localStorage.setItem('aeux_calendar_events', JSON.stringify(calendarEvents));
  }, [calendarEvents]);

  // Toast Helper
  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ============================================================
  // ECONOMY HANDLERS (GTPS Auto-Compress, Convert, Vault)
  // ============================================================

  const handleAutoCompress = () => {
    let currentDL = wallet.dl || 0;
    let currentBGL = wallet.bgl || 0;
    let currentBLACK = wallet.black || 0;

    let compressed = false;

    if (currentDL >= 100) {
      const extraBGL = Math.floor(currentDL / 100);
      currentDL = currentDL % 100;
      currentBGL += extraBGL;
      compressed = true;
    }

    if (currentBGL >= 100) {
      const extraBLACK = Math.floor(currentBGL / 100);
      currentBGL = currentBGL % 100;
      currentBLACK += extraBLACK;
      compressed = true;
    }

    if (!compressed) {
      addToast('Pecahan kunci DL & BGL sudah rapi dan optimal!', 'warning');
      return;
    }

    setWallet({
      dl: currentDL,
      bgl: currentBGL,
      black: currentBLACK,
    });

    const newHistoryItem = {
      id: 'h_' + Date.now(),
      type: 'convert',
      title: '⚡ Auto-Compress Saldo Dompet',
      lockType: 'BGL/BLACK',
      amount: 1,
      dlEquiv: 0,
      time: 'Baru saja',
      date: 'Hari ini',
      category: 'Compression',
    };
    setHistory((prev) => [newHistoryItem, ...prev]);

    addToast(`⚡ Berhasil Auto-Compress: ${currentBLACK} BLACK • ${currentBGL} BGL • ${currentDL} DL!`);
  };

  const handleConvertCurrency = (amt, fromCur, toCur, result) => {
    if (fromCur === toCur) {
      addToast('Mata uang asal dan tujuan tidak boleh sama!', 'warning');
      return;
    }

    const curKey = fromCur.toLowerCase();
    if ((wallet[curKey] || 0) < amt) {
      addToast(`Saldo ${fromCur} tidak mencukupi (Tersedia: ${wallet[curKey] || 0} ${fromCur})!`, 'error');
      return;
    }

    const targetKey = toCur.toLowerCase();
    setWallet((prev) => ({
      ...prev,
      [curKey]: parseFloat((prev[curKey] - amt).toFixed(2)),
      [targetKey]: parseFloat(((prev[targetKey] || 0) + result).toFixed(2)),
    }));

    let dlEquiv = result;
    if (toCur === 'BGL') dlEquiv = result * 100;
    if (toCur === 'BLACK') dlEquiv = result * 10000;

    const newHistoryItem = {
      id: 'h_' + Date.now(),
      type: 'convert',
      title: `Convert ${amt} ${fromCur} → ${result} ${toCur}`,
      lockType: toCur,
      amount: result,
      dlEquiv,
      time: 'Baru saja',
      date: 'Hari ini',
      category: 'Wallet Convert',
    };
    setHistory((prev) => [newHistoryItem, ...prev]);

    addToast(`Berhasil convert ${amt} ${fromCur} menjadi ${result} ${toCur}!`);
  };

  const handleSellVaultItem = (item) => {
    setVault((prev) => prev.filter((v) => v.id !== item.id));

    const inDL = item.unitValDL * (item.count || 1);
    const addedBGL = inDL / 100;

    setWallet((prev) => ({
      ...prev,
      bgl: prev.bgl + addedBGL,
    }));

    const newHistoryItem = {
      id: 'h_' + Date.now(),
      type: 'jual',
      title: `Jual Aset Vault: ${item.name}`,
      lockType: 'BGL',
      amount: addedBGL,
      dlEquiv: inDL,
      time: 'Baru saja',
      date: 'Hari ini',
      category: 'Vault Sale',
    };
    setHistory((prev) => [newHistoryItem, ...prev]);

    addToast(`Aset "${item.name}" berhasil dicairkan! (+${addedBGL} BGL ke dompet)`);
  };

  const handleCashIn = (payload) => {
    const key = payload.lockType.toLowerCase();
    setWallet((prev) => ({
      ...prev,
      [key]: parseFloat(((prev[key] || 0) + payload.amount).toFixed(2)),
    }));

    const newHistoryItem = {
      id: 'h_' + Date.now(),
      type: 'masuk',
      title: payload.title,
      lockType: payload.lockType,
      amount: payload.amount,
      dlEquiv: payload.dlEquiv,
      time: 'Baru saja',
      date: 'Hari ini',
      category: payload.category,
    };
    setHistory((prev) => [newHistoryItem, ...prev]);

    addToast(`+${payload.amount} ${payload.lockType} berhasil ditambahkan ke dompet!`);
  };

  const handleCashOut = (payload) => {
    const key = payload.lockType.toLowerCase();
    if ((wallet[key] || 0) < payload.amount) {
      addToast(`Saldo ${payload.lockType} di dompet tidak mencukupi!`, 'error');
      return;
    }

    setWallet((prev) => ({
      ...prev,
      [key]: parseFloat((prev[key] - payload.amount).toFixed(2)),
    }));

    const newHistoryItem = {
      id: 'h_' + Date.now(),
      type: 'keluar',
      title: payload.title,
      lockType: payload.lockType,
      amount: payload.amount,
      dlEquiv: payload.dlEquiv,
      time: 'Baru saja',
      date: 'Hari ini',
      category: payload.category,
    };
    setHistory((prev) => [newHistoryItem, ...prev]);

    addToast(`-${payload.amount} ${payload.lockType} berhasil dicatat!`);
  };

  const handleAddVaultItem = (newItem) => {
    setVault((prev) => [newItem, ...prev]);
    addToast(`Aset "${newItem.name}" (${newItem.displayVal}) tersimpan di Vault!`);
  };

  // ============================================================
  // STUDY HANDLERS (Bookshelf, Editor, Calendar, Focus)
  // ============================================================

  const handleCreateBook = (newBook) => {
    setBooks((prev) => [...prev, newBook]);
    setActiveBookId(newBook.id);
    setActivePage('study');
    setIsBookModalOpen(true);
    addToast(`Buku "${newBook.title}" (${newBook.volTitle}) ditambahkan & dibuka!`);
  };

  const handleUpdateBook = (updatedBook) => {
    setBooks((prev) => prev.map((b) => (b.id === updatedBook.id ? updatedBook : b)));
  };

  const handleAddPage = (bookId) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId) return b;
        const newPageNum = (b.pages?.length || 0) + 1;
        const newPage = {
          pageNumber: newPageNum,
          title: `Bab ${newPageNum}: Materi Tambahan`,
          content: `// Catatan studi halaman ${newPageNum}...\n`,
        };
        return {
          ...b,
          pages: [...(b.pages || []), newPage],
        };
      })
    );
    addToast('Halaman baru berhasil ditambahkan ke buku!');
  };

  const handleDeletePage = (bookId, pageIndex) => {
    setBooks((prev) =>
      prev.map((b) => {
        if (b.id !== bookId || b.pages.length <= 1) return b;
        const newPages = b.pages.filter((_, i) => i !== pageIndex);
        return { ...b, pages: newPages };
      })
    );
    addToast('Halaman berhasil dihapus.');
  };

  const handleAddCalendarEvent = (newEvent) => {
    setCalendarEvents((prev) => [...prev, newEvent]);
    addToast(`Jadwal "${newEvent.title}" berhasil ditambahkan!`);
  };

  const handleDeleteCalendarEvent = (eventId) => {
    setCalendarEvents((prev) => prev.filter((e) => e.id !== eventId));
    addToast('Jadwal belajar dihapus.');
  };

  const handleToggleTarget = (page, tab, targetId) => {
    if (page === 'economy') {
      setEconomyTargets((prev) => {
        const list = prev[tab] || [];
        const updated = list.map((t) => (t.id === targetId ? { ...t, done: !t.done } : t));
        return { ...prev, [tab]: updated };
      });
    } else {
      setStudyTargets((prev) => {
        const list = prev[tab] || [];
        const updated = list.map((t) => (t.id === targetId ? { ...t, done: !t.done } : t));
        return { ...prev, [tab]: updated };
      });
    }
  };

  const handleAddTarget = (page, tab, text, tag) => {
    const newItem = {
      id: 'target_' + Date.now(),
      text,
      done: false,
      tag,
    };
    if (page === 'economy') {
      setEconomyTargets((prev) => ({
        ...prev,
        [tab]: [...(prev[tab] || []), newItem],
      }));
    } else {
      setStudyTargets((prev) => ({
        ...prev,
        [tab]: [...(prev[tab] || []), newItem],
      }));
    }
    addToast('Target baru berhasil ditambahkan!');
  };

  const handleLogStudySession = (subject, minutes) => {
    const hrs = parseFloat((minutes / 60).toFixed(1));
    setStudyStats((prev) => ({
      ...prev,
      totalHours: parseFloat((prev.totalHours + hrs).toFixed(1)),
      totalSessions: prev.totalSessions + 1,
    }));
    addToast(`Sesi belajar "${subject}" (${minutes} menit) tercatat!`);
  };

  const handleNavigateSection = (sectionId) => {
    if (sectionId === 'book') {
      setActivePage('study');
      setIsBookModalOpen(true);
      addToast('Membuka Buku VOL. IX (Minecraft GUI)');
    } else if (sectionId === 'chart') {
      setActivePage('economy');
      addToast('Menampilkan 3-Line Comparison Trade Chart');
    } else if (sectionId === 'vault') {
      setActivePage('economy');
      addToast('Menampilkan Convert & Vault Inventory');
    }
  };

  return (
    <div
      className={`min-h-screen w-full p-3 sm:p-4 flex flex-col justify-start transition-colors duration-300 ${
        isMidnight ? 'bg-[#0b112c]' : 'bg-[#0d2e2b]'
      }`}
    >
      {/* FULL DESKTOP APP FRAME */}
      <div className="flex-1 w-full flex flex-col md:flex-row gap-3.5 items-stretch">
        {/* LEFT SIDEBAR (Width: 235px) */}
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          onNavigateSection={handleNavigateSection}
        />

        {/* MAIN CONTENT CANVAS */}
        <main
          className={`flex-1 w-full rounded-[22px] p-4 sm:p-6 shadow-2xl flex flex-col justify-between overflow-x-hidden min-h-[92vh] transition-colors duration-300 ${
            isMidnight ? 'bg-[#f3f4fa]' : 'bg-[#f4f7f5]'
          }`}
        >
          {/* Top Header */}
          <Header
            activePage={activePage}
            setActivePage={setActivePage}
            onOpenQuickModal={() =>
              setModalState({ isOpen: true, type: 'quick_action' })
            }
          />

          {/* Page Content with Smooth Transition */}
          <div className="flex-1 w-full">
            {activePage === 'economy' ? (
              <EconomyPage
                wallet={wallet}
                vault={vault}
                history={history}
                targets={economyTargets}
                onAutoCompress={handleAutoCompress}
                onConvertCurrency={handleConvertCurrency}
                onSellVaultItem={handleSellVaultItem}
                onOpenCashIn={() =>
                  setModalState({ isOpen: true, type: 'cash_in' })
                }
                onOpenCashOut={() =>
                  setModalState({ isOpen: true, type: 'cash_out' })
                }
                onOpenAddVault={() =>
                  setModalState({ isOpen: true, type: 'add_vault' })
                }
                onToggleTarget={handleToggleTarget}
                onAddTarget={handleAddTarget}
              />
            ) : (
              <StudyPage
                studyStats={studyStats}
                studyTargets={studyTargets}
                books={books}
                activeBookId={activeBookId}
                calendarEvents={calendarEvents}
                onSelectBook={(id) => setActiveBookId(id)}
                onOpenBookModal={(id) => {
                  if (id) setActiveBookId(id);
                  setIsBookModalOpen(true);
                }}
                onOpenCreateBook={() =>
                  setModalState({ isOpen: true, type: 'create_book' })
                }
                onAddCalendarEvent={handleAddCalendarEvent}
                onDeleteCalendarEvent={handleDeleteCalendarEvent}
                onToggleTarget={handleToggleTarget}
                onAddTarget={handleAddTarget}
                onLogStudySession={handleLogStudySession}
              />
            )}
          </div>
        </main>
      </div>

      {/* MINECRAFT TWO-PAGE FULLSCREEN BOOK MODAL */}
      <MinecraftBookModal
        isOpen={isBookModalOpen}
        book={books.find((b) => b.id === activeBookId) || books[0]}
        onClose={() => setIsBookModalOpen(false)}
        onUpdateBook={handleUpdateBook}
        onAddPage={handleAddPage}
        onDeletePage={handleDeletePage}
      />

      {/* Global Action Modals */}
      <Modals
        isOpen={modalState.isOpen}
        modalType={modalState.type}
        onClose={() => setModalState({ isOpen: false, type: 'quick_action' })}
        onCashIn={(payload) => {
          if (!payload) {
            setModalState({ isOpen: true, type: 'cash_in' });
          } else {
            handleCashIn(payload);
          }
        }}
        onCashOut={(payload) => {
          if (!payload) {
            setModalState({ isOpen: true, type: 'cash_out' });
          } else {
            handleCashOut(payload);
          }
        }}
        onAddVaultItem={(payload) => {
          if (!payload) {
            setModalState({ isOpen: true, type: 'add_vault' });
          } else {
            handleAddVaultItem(payload);
          }
        }}
        onCreateBook={(payload) => {
          if (!payload) {
            setModalState({ isOpen: true, type: 'create_book' });
          } else {
            handleCreateBook(payload);
          }
        }}
        onAddCalendarEvent={() => {
          setActivePage('study');
          addToast('Gunakan formulir di bawah kalender untuk menambah agenda!');
        }}
      />

      {/* Floating Toast Notifications */}
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <DashboardApp />
    </ThemeProvider>
  );
}
