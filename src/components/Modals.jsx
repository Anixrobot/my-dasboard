import React, { useState } from 'react';

export default function Modals({
  isOpen,
  modalType,
  onClose,
  onCashIn,
  onCashOut,
  onAddVaultItem,
  onCreateBook,
  onAddCalendarEvent,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#e2ece9] relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-lg"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {modalType === 'cash_in' && (
          <CashFlowModal
            type="masuk"
            title="Tambah Uang Masuk (Profit / Farming)"
            onClose={onClose}
            onSubmit={onCashIn}
          />
        )}

        {modalType === 'cash_out' && (
          <CashFlowModal
            type="keluar"
            title="Catat Uang Keluar (Belanja / Expense)"
            onClose={onClose}
            onSubmit={onCashOut}
          />
        )}

        {modalType === 'add_vault' && (
          <AddVaultModal onClose={onClose} onSubmit={onAddVaultItem} />
        )}

        {modalType === 'create_book' && (
          <CreateBookModal onClose={onClose} onSubmit={onCreateBook} />
        )}

        {modalType === 'quick_action' && (
          <QuickActionModal
            onClose={onClose}
            onSelectAction={(action) => {
              // open specific modal
              if (action === 'cash_in') onCashIn();
              if (action === 'cash_out') onCashOut();
              if (action === 'add_vault') onAddVaultItem();
              if (action === 'create_book') onCreateBook();
              if (action === 'calendar') onAddCalendarEvent();
            }}
          />
        )}
      </div>
    </div>
  );
}

// 1. Cash In & Out Modal
function CashFlowModal({ type, title, onClose, onSubmit }) {
  const [lockType, setLockType] = useState('BGL');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Farming Profit');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (!val || val <= 0) return;

    let dlEquiv = val;
    if (lockType === 'BGL') dlEquiv = val * 100;
    if (lockType === 'BLACK') dlEquiv = val * 10000;

    onSubmit?.({
      type,
      lockType,
      amount: val,
      dlEquiv,
      category: category || 'General',
      title: note.trim() || (type === 'masuk' ? 'Uang Masuk' : 'Uang Keluar'),
    });
    onClose();
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span
          className={`material-symbols-outlined text-[22px] ${
            type === 'masuk' ? 'text-emerald-600' : 'text-rose-600'
          }`}
        >
          {type === 'masuk' ? 'arrow_downward' : 'arrow_upward'}
        </span>
        <h3 className="text-base font-bold text-slate-800">{title}</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Currency Selector */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Pilih Mata Uang GTPS
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'DL', label: 'Diamond Lock (DL)', color: 'text-sky-600' },
              { id: 'BGL', label: 'Blue Gem (BGL)', color: 'text-blue-600' },
              { id: 'BLACK', label: 'Black Gem (BLACK)', color: 'text-slate-800' },
            ].map((cur) => (
              <button
                type="button"
                key={cur.id}
                onClick={() => setLockType(cur.id)}
                className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                  lockType === cur.id
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                    : 'border-[#e2ece9] text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span>{cur.id}</span>
                <span className={`text-[10px] font-normal ${cur.color}`}>{cur.id === 'BLACK' ? '10k DL' : cur.id === 'BGL' ? '100 DL' : '1 DL'}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nominal ({lockType})
          </label>
          <input
            type="number"
            step="any"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Contoh: 5"
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-base font-mono font-bold focus:outline-none focus:border-emerald-600"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Kategori
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-semibold focus:outline-none focus:border-emerald-600 bg-white"
          >
            <option value="Farming Profit">Farming Profit (Panen World)</option>
            <option value="Trading">Trading &amp; Vendo Profit</option>
            <option value="Vault Sale">Penjualan Aset Vault</option>
            <option value="Quest Reward">Daily Quest / Hadiah</option>
            <option value="Belanja World / Seed">Belanja World / Seed</option>
            <option value="Lainnya">Lainnya</option>
          </select>
        </div>

        {/* Note / Description */}
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Catatan / Keterangan
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Keterangan transaksi..."
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs focus:outline-none focus:border-emerald-600"
          />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="submit"
            className={`px-5 py-2 rounded-xl text-xs font-bold text-white shadow-md transition-all ${
              type === 'masuk' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            Simpan Transaksi
          </button>
        </div>
      </form>
    </div>
  );
}

// 2. Add Vault Item Modal
function AddVaultModal({ onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [count, setCount] = useState('1');
  const [lockType, setLockType] = useState('BGL');
  const [valAmount, setValAmount] = useState('');
  const [category, setCategory] = useState('Farming Machine');
  const [icon, setIcon] = useState('inventory_2');

  const handleSubmit = (e) => {
    e.preventDefault();
    const qty = parseInt(count) || 1;
    const price = parseFloat(valAmount) || 1;

    let unitValDL = price;
    if (lockType === 'BGL') unitValDL = price * 100;
    if (lockType === 'BLACK') unitValDL = price * 10000;

    onSubmit?.({
      id: 'v_' + Date.now(),
      name: name.trim() || 'Custom Item',
      count: qty,
      unitValDL,
      lockType,
      displayVal: `${price} ${lockType}${qty > 1 ? ` (${qty}x)` : ''}`,
      icon: icon || 'inventory_2',
      category: category || 'Inventory',
      rarity: lockType === 'BLACK' ? 'Legendary' : 'High Tier',
    });
    onClose();
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-[22px] text-emerald-600">
          shield_lock
        </span>
        <h3 className="text-base font-bold text-slate-800">
          Tambah Aset ke Vault Inventory
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nama Barang GTPS
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Rayman's Fist, Magplant, dll."
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-bold focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Jumlah (Qty)
            </label>
            <input
              type="number"
              min="1"
              required
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-mono font-bold focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Mata Uang Harga
            </label>
            <select
              value={lockType}
              onChange={(e) => setLockType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-bold focus:outline-none focus:border-emerald-600 bg-white"
            >
              <option value="DL">Diamond Lock (DL)</option>
              <option value="BGL">Blue Gem Lock (BGL)</option>
              <option value="BLACK">Black Gem Lock (BLACK)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Nilai Pasar per Item ({lockType})
          </label>
          <input
            type="number"
            step="any"
            required
            value={valAmount}
            onChange={(e) => setValAmount(e.target.value)}
            placeholder="Contoh: 15"
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-mono font-bold focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Kategori Aset
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-semibold focus:outline-none focus:border-emerald-600 bg-white"
          >
            <option value="Farming Machine">Farming Machine (Magplant, Gaia)</option>
            <option value="Super Rare Hand">Super Rare Hand (Rayman, etc)</option>
            <option value="Ancient Relic">Ancient Relic (Sceptre, etc)</option>
            <option value="Cosmetic Relic">Cosmetic Relic (Wings, Aura)</option>
            <option value="World Property">World Property / Vendo</option>
          </select>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#0d2e2b] text-white hover:bg-[#134e48] shadow-md transition-all"
          >
            Simpan ke Vault
          </button>
        </div>
      </form>
    </div>
  );
}

// 3. Create Book Modal (VOL. IX style)
function CreateBookModal({ onClose, onSubmit }) {
  const [volTitle, setVolTitle] = useState('VOL. XI');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [initialNotes, setInitialNotes] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit?.({
      id: 'b_' + Date.now(),
      volTitle: volTitle.trim() || 'VOL. IX',
      title: title.trim() || 'Grimoire Baru',
      subject: subject.trim() || 'Umum',
      accentColor: '#ebd178',
      pages: [
        {
          pageNumber: 1,
          title: 'Bab 1: Pembukaan & Catatan Utama',
          content: initialNotes.trim() || '// Catatan halaman 1...',
        },
      ],
    });
    onClose();
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className="material-symbols-outlined text-[22px] text-amber-600">
          auto_stories
        </span>
        <h3 className="text-base font-bold text-slate-800">
          Buat Buku Catatan Baru (VOL. IX)
        </h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Label Volume
            </label>
            <input
              type="text"
              required
              value={volTitle}
              onChange={(e) => setVolTitle(e.target.value)}
              placeholder="Contoh: VOL. XI"
              className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-pixel font-bold focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
              Mata Kuliah / Subjek
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Contoh: Kecerdasan Buatan"
              className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-semibold focus:outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Judul Buku / Diktat
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Dasar Neural Network & Deep Learning"
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-bold focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
            Catatan Awal Halaman 1
          </label>
          <textarea
            rows="3"
            value={initialNotes}
            onChange={(e) => setInitialNotes(e.target.value)}
            placeholder="Tulis ringkasan atau silabus awal..."
            className="w-full px-3 py-2 rounded-xl border border-[#d6e4df] text-xs font-mono focus:outline-none focus:border-emerald-600"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-bold bg-[#745612] text-[#f7efd8] hover:bg-[#5c3317] shadow-md transition-all"
          >
            + Simpan Buku ke Rak
          </button>
        </div>
      </form>
    </div>
  );
}

// 4. Quick Action Selector
function QuickActionModal({ onClose, onSelectAction }) {
  const actions = [
    {
      id: 'cash_in',
      label: '+ Uang Masuk',
      desc: 'Catat profit farming, trade, atau hadiah',
      icon: 'arrow_downward',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'cash_out',
      label: '- Uang Keluar',
      desc: 'Catat belanja seed, world, atau item',
      icon: 'arrow_upward',
      color: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    {
      id: 'add_vault',
      label: '+ Tambah Aset Vault',
      desc: 'Simpan item berharga baru ke inventory',
      icon: 'inventory_2',
      color: 'bg-sky-50 text-sky-700 border-sky-200',
    },
    {
      id: 'create_book',
      label: '+ Buat Buku Catatan Baru',
      desc: 'Buku bersampul emas VOL. IX untuk Study Hub',
      icon: 'auto_stories',
      color: 'bg-amber-50 text-amber-800 border-amber-200',
    },
  ];

  return (
    <div>
      <h3 className="text-base font-bold text-slate-800 mb-1">
        Menu Pintas Aksi Cepat
      </h3>
      <p className="text-xs text-slate-500 mb-4">
        Pilih transaksi atau pencatatan yang ingin kamu lakukan:
      </p>

      <div className="space-y-2">
        {actions.map((act) => (
          <button
            key={act.id}
            onClick={() => onSelectAction?.(act.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all hover:scale-[1.01] ${act.color}`}
          >
            <span className="material-symbols-outlined text-[22px]">{act.icon}</span>
            <div>
              <div className="text-xs font-bold">{act.label}</div>
              <div className="text-[11px] opacity-80">{act.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

