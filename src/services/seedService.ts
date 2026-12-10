import { supabase } from '../lib/supabase';
import { formatLocalDateISO, getWeekStartISO } from '../lib/utils';

const SAMPLE_HTML_P1 = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Algoritma P1 — Asymptotic & Big-O Interactive</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #07090E; color: #F1F5F9; margin: 0; padding: 32px; line-height: 1.65; }
    .wrap { max-width: 900px; margin: 0 auto; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(6,182,212,0.15); border: 1px solid rgba(6,182,212,0.4); color: #22D3EE; font-size: 12px; font-weight: 700; }
    h1 { font-size: 2rem; margin: 12px 0; color: #FFFFFF; }
    .card { background: #0F131C; border: 1px solid #262D3E; border-radius: 16px; padding: 20px; margin-top: 20px; }
    input[type=range] { width: 100%; accent-color: #10B981; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-top: 16px; }
    .stat { background: #0B0E16; border: 1px solid #1E2536; border-radius: 12px; padding: 14px; }
    .stat small { color: #94A3B8; display: block; font-size: 11px; }
    .stat strong { font-size: 1.25rem; font-family: monospace; color: #34D399; }
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">PERTEMUAN 1 • INTERACTIVE BIG-O SIMULATOR</span>
    <h1>Asymptotic Complexity &amp; Big-O Notation</h1>
    <p>Geser ukuran input <strong>N</strong> di bawah untuk membandingkan pertumbuhan jumlah operasi antara kompleksitas konstan, logaritmik, linier, dan kuadratik.</p>
    <div class="card">
      <label>Ukuran Input N = <strong id="nVal" style="color:#22D3EE;font-family:monospace;">32</strong></label>
      <input id="nSlider" type="range" min="4" max="256" value="32" />
      <div class="grid">
        <div class="stat"><small>O(1) Konstan</small><strong id="o1">1 ops</strong></div>
        <div class="stat"><small>O(log N) Binary Search</small><strong id="olog">5 ops</strong></div>
        <div class="stat"><small>O(N) Linear Scan</small><strong id="on">32 ops</strong></div>
        <div class="stat"><small>O(N log N) Merge Sort</small><strong id="onlog">160 ops</strong></div>
        <div class="stat"><small>O(N²) Nested Loop</small><strong id="on2" style="color:#FB7185;">1024 ops</strong></div>
      </div>
    </div>
  </div>
  <script>
    const slider = document.getElementById('nSlider');
    const update = () => {
      const n = Number(slider.value);
      document.getElementById('nVal').textContent = n;
      document.getElementById('o1').textContent = '1 ops';
      const l = Math.max(1, Math.round(Math.log2(n)));
      document.getElementById('olog').textContent = l + ' ops';
      document.getElementById('on').textContent = n + ' ops';
      document.getElementById('onlog').textContent = (n * l) + ' ops';
      document.getElementById('on2').textContent = (n * n).toLocaleString() + ' ops';
    };
    slider.addEventListener('input', update);
    update();
  </script>
</body>
</html>`;

const SAMPLE_HTML_P2 = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Algoritma P2 — Graph BFS & DFS Visualizer</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #07090E; color: #F1F5F9; margin: 0; padding: 32px; }
    .wrap { max-width: 860px; margin: 0 auto; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 999px; background: rgba(167,139,250,0.16); border: 1px solid rgba(167,139,250,0.4); color: #C4B5FD; font-size: 12px; font-weight: 700; }
    .card { background: #0F131C; border: 1px solid #262D3E; border-radius: 16px; padding: 20px; margin-top: 16px; }
    button { background: #7C3AED; color: white; border: none; padding: 10px 16px; border-radius: 10px; cursor: pointer; font-weight: 700; margin-right: 8px; }
    button.sec { background: #10B981; color: #052E16; }
    .log { margin-top: 14px; font-family: monospace; background: #0B0E14; padding: 14px; border-radius: 10px; border: 1px solid #1E2536; color: #34D399; }
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">PERTEMUAN 2 • GRAPH BFS &amp; DFS</span>
    <h1>Graph Traversal Simulator</h1>
    <div class="card">
      <p>Adjacency List: <code>A → [B, C]</code>, <code>B → [D, E]</code>, <code>C → [F]</code></p>
      <button onclick="run('BFS')">Jalankan BFS (Queue)</button>
      <button class="sec" onclick="run('DFS')">Jalankan DFS (Stack)</button>
      <div class="log" id="out">Klik salah satu tombol traversal untuk melihat urutan kunjungan node...</div>
    </div>
  </div>
  <script>
    const adj = { A: ['B', 'C'], B: ['D', 'E'], C: ['F'], D: [], E: [], F: [] };
    function run(mode) {
      const visited = [];
      if (mode === 'BFS') {
        const q = ['A'];
        while (q.length) {
          const cur = q.shift();
          visited.push(cur);
          q.push(...adj[cur]);
        }
      } else {
        const st = ['A'];
        while (st.length) {
          const cur = st.pop();
          visited.push(cur);
          for (let i = adj[cur].length - 1; i >= 0; i--) st.push(adj[cur][i]);
        }
      }
      document.getElementById('out').textContent = mode + ' Order: ' + visited.join(' -> ');
    }
  </script>
</body>
</html>`;

/**
 * Inserts real starter study data directly into the user's Supabase tables
 * so empty accounts can verify every dashboard workflow immediately.
 */
export async function seedSampleStudyData(userId: string): Promise<void> {
  const now = new Date();
  const todayStr = formatLocalDateISO(now);
  const weekStartStr = getWeekStartISO(now);

  // 1. Recurring Weekly Schedules
  const schedulesPayload = [
    {
      user_id: userId,
      course_name: 'Algoritma & Struktur Data',
      course_code: 'IF204',
      day_of_week: now.getDay(),
      start_time: '08:00',
      end_time: '10:30',
      room: 'Lab Komputasi 3',
      accent_color: 'emerald',
      is_active: true,
    },
    {
      user_id: userId,
      course_name: 'Sistem Operasi',
      course_code: 'IF301',
      day_of_week: (now.getDay() + 1) % 7,
      start_time: '10:30',
      end_time: '12:30',
      room: 'Ruang R-402',
      accent_color: 'cyan',
      is_active: true,
    },
    {
      user_id: userId,
      course_name: 'Rekayasa Perangkat Lunak',
      course_code: 'IF305',
      day_of_week: (now.getDay() + 2) % 7,
      start_time: '13:30',
      end_time: '15:30',
      room: 'Auditorium B',
      accent_color: 'violet',
      is_active: true,
    },
  ];

  const { error: schedErr } = await supabase
    .from('study_course_schedules')
    .insert(schedulesPayload);
  if (schedErr) throw schedErr;

  // 2. Manual Daily Tasks for Today & Yesterday
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const yesterdayStr = formatLocalDateISO(yesterday);

  const { error: dailyErr } = await supabase.from('study_daily_tasks').insert([
    {
      user_id: userId,
      task_date: todayStr,
      schedule_id: null,
      title: 'Latihan Soal Shortest Path Dijkstra (5 Kasus)',
      course_name: 'Algoritma & Struktur Data',
      time_slot: '19:30 - 20:30',
      source: 'manual',
      is_completed: false,
    },
    {
      user_id: userId,
      task_date: yesterdayStr,
      schedule_id: null,
      title: 'Rangkuman Paging & Virtual Memory',
      course_name: 'Sistem Operasi',
      time_slot: '20:00',
      source: 'manual',
      is_completed: true,
      completed_at: yesterday.toISOString(),
    },
  ]);
  if (dailyErr) throw dailyErr;

  // 3. Weekly Goals
  const dueDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  const { error: goalErr } = await supabase.from('study_weekly_goals').insert([
    {
      user_id: userId,
      week_start: weekStartStr,
      title: 'Tuntaskan Modul Graph & Dynamic Programming',
      course_name: 'Algoritma & Struktur Data',
      due_date: formatLocalDateISO(dueDate),
      is_completed: true,
      completed_at: now.toISOString(),
    },
    {
      user_id: userId,
      week_start: weekStartStr,
      title: 'Submit Proposal Proyek AEUX OS Phase 1',
      course_name: 'Rekayasa Perangkat Lunak',
      due_date: formatLocalDateISO(dueDate),
      is_completed: false,
    },
  ]);
  if (goalErr) throw goalErr;

  // 4. Study Sessions (last 10 days for analytics heatmap, streak & charts)
  const sampleSubjects = [
    'Algoritma & Struktur Data',
    'Sistem Operasi',
    'Web Engineering',
    'Basis Data',
  ];
  const sessionRows = [];
  for (let i = 0; i < 10; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const dStr = formatLocalDateISO(d);
    const subj = sampleSubjects[i % sampleSubjects.length];
    const mins = 35 + ((i * 15) % 60);
    sessionRows.push({
      user_id: userId,
      subject: subj,
      duration_minutes: mins,
      session_date: dStr,
      started_at: new Date(d.getTime() - mins * 60000).toISOString(),
      ended_at: d.toISOString(),
      notes: `Sesi fokus ${subj}`,
    });
  }
  const { error: sessErr } = await supabase.from('study_sessions').insert(sessionRows);
  if (sessErr) throw sessErr;

  // 5. Grimoire Books + Pages
  const booksSpec = [
    {
      volume_label: 'VOL. IX',
      title: 'Algoritma & Struktur Data',
      topic_subtitle: 'Graph Traversal, DP & Red-Black Tree',
      cover_theme: 'emerald',
      chapters: [
        {
          page_number: 1,
          chapter_title: 'Graph Traversal: BFS & DFS',
          content_markdown: `# Graph Traversal: BFS & DFS\n\n> Catatan kuliah inti untuk modul graf dan shortest path.\n\n## 1. Breadth-First Search (BFS)\n- Menggunakan **Queue (FIFO)**\n- Kompleksitas waktu: \`O(V + E)\`\n- Cocok untuk unweighted shortest path\n\n\`\`\`cpp\nvoid bfs(int start, vector<vector<int>>& adj) {\n  queue<int> q;\n  vector<bool> vis(adj.size(), false);\n  q.push(start); vis[start] = true;\n  while (!q.empty()) {\n    int u = q.front(); q.pop();\n    for (int v : adj[u]) {\n      if (!vis[v]) { vis[v] = true; q.push(v); }\n    }\n  }\n}\n\`\`\``,
        },
        {
          page_number: 2,
          chapter_title: 'Dynamic Programming Patterns',
          content_markdown: `# Dynamic Programming Patterns\n\n1. Identifikasi **overlapping subproblems**.\n2. Definisikan **state** & **transition**.\n3. Bandingkan pendekatan *Top-Down Memoization* vs *Bottom-Up Tabulation*.\n\n\`\`\`python\ndef fib(n: int) -> int:\n    dp = [0, 1]\n    for i in range(2, n + 1):\n        dp.append(dp[i - 1] + dp[i - 2])\n    return dp[n]\n\`\`\``,
        },
      ],
    },
    {
      volume_label: 'VOL. IV',
      title: 'Sistem Operasi Kernel',
      topic_subtitle: 'Virtual Memory, Paging & Scheduling',
      cover_theme: 'indigo',
      chapters: [
        {
          page_number: 1,
          chapter_title: 'CPU Scheduling & Deadlock',
          content_markdown: `# CPU Scheduling & Deadlock\n\n| Algoritma | Preemptive | Keunggulan |\n| :--- | :--- | :--- |\n| FCFS | Tidak | Sederhana |\n| SJF | Opsional | Waiting time minimum |\n| Round Robin | Ya | Responsif untuk time-sharing |\n`,
        },
      ],
    },
    {
      volume_label: 'VOL. VII',
      title: 'Basis Data & SQL Lanjut',
      topic_subtitle: 'Indexing, Normalisasi & RLS Security',
      cover_theme: 'bronze',
      chapters: [
        {
          page_number: 1,
          chapter_title: 'Row Level Security (PostgreSQL)',
          content_markdown: `# PostgreSQL RLS\n\n\`\`\`sql\nCREATE POLICY "owner_select"\nON public.grimoire_books\nFOR SELECT USING (auth.uid() = user_id);\n\`\`\`\n`,
        },
      ],
    },
  ];

  for (const spec of booksSpec) {
    const { data: insertedBook, error: bookErr } = await supabase
      .from('grimoire_books')
      .insert({
        user_id: userId,
        volume_label: spec.volume_label,
        title: spec.title,
        topic_subtitle: spec.topic_subtitle,
        cover_theme: spec.cover_theme,
        last_opened_at: now.toISOString(),
      })
      .select()
      .single();
    if (bookErr) throw bookErr;

    if (insertedBook) {
      const { error: pagesErr } = await supabase.from('grimoire_pages').insert(
        spec.chapters.map((ch) => ({
          user_id: userId,
          book_id: insertedBook.id,
          page_number: ch.page_number,
          chapter_title: ch.chapter_title,
          content_markdown: ch.content_markdown,
        }))
      );
      if (pagesErr) throw pagesErr;
    }
  }

  // 6. Hybrid Web Modules
  const { error: modErr } = await supabase.from('study_web_modules').insert([
    {
      user_id: userId,
      course_name: 'Algoritma',
      collection_title: 'Algoritma — Pertemuan 1 s/d 7',
      description: 'Materi interaktif kompleksitas Big-O, Graph BFS/DFS, dan Visualisasi DP.',
      meeting_number: 1,
      meeting_title: 'Pertemuan 1: Big-O Simulator',
      source_type: 'raw_html',
      raw_html: SAMPLE_HTML_P1,
      embed_url: null,
      accent_color: 'cyan',
    },
    {
      user_id: userId,
      course_name: 'Algoritma',
      collection_title: 'Algoritma — Pertemuan 1 s/d 7',
      description: 'Materi interaktif kompleksitas Big-O, Graph BFS/DFS, dan Visualisasi DP.',
      meeting_number: 2,
      meeting_title: 'Pertemuan 2: Graph BFS & DFS',
      source_type: 'raw_html',
      raw_html: SAMPLE_HTML_P2,
      embed_url: null,
      accent_color: 'cyan',
    },
    {
      user_id: userId,
      course_name: 'Web Dev',
      collection_title: 'Fullstack Web — Dokumentasi Referensi',
      description: 'Referensi eksternal resmi & modul deployed via HTTPS embed.',
      meeting_number: 1,
      meeting_title: 'Pertemuan 1: React Architecture Docs',
      source_type: 'embed_url',
      raw_html: null,
      embed_url: 'https://react.dev/learn',
      accent_color: 'violet',
    },
  ]);
  if (modErr) throw modErr;
}
