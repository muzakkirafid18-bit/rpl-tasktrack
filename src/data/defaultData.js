export const SUBJECT_COLORS = {
  terracotta: {
    label: 'Lampu Kabin',
    hex: '#F0B878',
    dot: 'bg-[#F0B878]',
    badge: 'bg-[#F0B878]/12 text-[#F5CBA0] border-[#F0B878]/35',
  },
  emerald: {
    label: 'Aurora Hijau',
    hex: '#7DD3B0',
    dot: 'bg-[#7DD3B0]',
    badge: 'bg-[#7DD3B0]/12 text-[#9CE5C6] border-[#7DD3B0]/35',
  },
  sky: {
    label: 'Es Fjord',
    hex: '#86C5F0',
    dot: 'bg-[#86C5F0]',
    badge: 'bg-[#86C5F0]/12 text-[#AED7F5] border-[#86C5F0]/35',
  },
  amber: {
    label: 'Kuning Hangat',
    hex: '#E8C56E',
    dot: 'bg-[#E8C56E]',
    badge: 'bg-[#E8C56E]/12 text-[#F2D99B] border-[#E8C56E]/35',
  },
  rose: {
    label: 'Mawar Dingin',
    hex: '#F28B82',
    dot: 'bg-[#F28B82]',
    badge: 'bg-[#F28B82]/12 text-[#F7B2AC] border-[#F28B82]/35',
  },
  teal: {
    label: 'Toska Arktik',
    hex: '#6ED3CF',
    dot: 'bg-[#6ED3CF]',
    badge: 'bg-[#6ED3CF]/12 text-[#9FE4E1] border-[#6ED3CF]/35',
  },
  slate: {
    label: 'Kabut Netral',
    hex: '#C8D2DC',
    dot: 'bg-[#C8D2DC]',
    badge: 'bg-[#F4F1EA]/10 text-[#E6E2D8] border-[#F4F1EA]/24',
  },
}

export const DEFAULT_SUBJECTS = [
  { id: 'pemweb', name: 'Pemrograman Web', color: 'terracotta' },
  { id: 'pbo', name: 'PBO (OOP)', color: 'sky' },
  { id: 'basdat', name: 'Basis Data', color: 'emerald' },
  { id: 'mobile', name: 'Pemrograman Mobile', color: 'teal' },
  { id: 'pkk', name: 'PKK / Produk Kreatif', color: 'amber' },
  { id: 'umum', name: 'Mapel Umum', color: 'slate' },
]

export const STATUS_OPTIONS = [
  {
    value: 'todo',
    num: '01',
    label: 'Todo',
    shortLabel: 'Todo',
    description: 'Belum mulai dikerjakan',
    dot: 'bg-[#F4F1EA]/55',
    pill: 'bg-[#F4F1EA]/8 text-[#F4F1EA]/85 border-[#F4F1EA]/25',
  },
  {
    value: 'in_progress',
    num: '02',
    label: 'Proses',
    shortLabel: 'Proses',
    description: 'Sedang dikerjakan',
    dot: 'bg-[#F0B878]',
    pill: 'bg-[#F0B878]/12 text-[#F5CBA0] border-[#F0B878]/35',
  },
  {
    value: 'done',
    num: '03',
    label: 'Selesai',
    shortLabel: 'Selesai',
    description: 'Sudah tuntas dikumpulkan',
    dot: 'bg-[#7DD3B0]',
    pill: 'bg-[#7DD3B0]/12 text-[#9CE5C6] border-[#7DD3B0]/35',
  },
]

export const PRIORITY_OPTIONS = [
  {
    value: 'high',
    label: 'Tinggi',
    weight: 3,
    badge: 'bg-[#F28B82]/12 text-[#F7B2AC] border-[#F28B82]/35',
  },
  {
    value: 'medium',
    label: 'Sedang',
    weight: 2,
    badge: 'bg-[#F0B878]/12 text-[#F5CBA0] border-[#F0B878]/35',
  },
  {
    value: 'low',
    label: 'Rendah',
    weight: 1,
    badge: 'bg-[#F4F1EA]/8 text-[#F4F1EA]/75 border-[#F4F1EA]/22',
  },
]

function offsetDateISO(daysFromToday) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + daysFromToday)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function createSeedTasks() {
  const now = new Date().toISOString()
  return [
    {
      id: 'seed-1',
      title: 'Buat ERD & relasi tabel sistem perpustakaan sekolah',
      subjectId: 'basdat',
      deadline: offsetDateISO(1),
      priority: 'high',
      status: 'in_progress',
      notes: 'Export diagram ke PDF + sertakan file dump .sql untuk dikumpulkan di Google Classroom.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-2',
      title: 'Slicing halaman profil responsif dengan Flexbox & Grid',
      subjectId: 'pemweb',
      deadline: offsetDateISO(3),
      priority: 'medium',
      status: 'todo',
      notes: 'Pastikan tampilan di layar HP 390px tidak ada horizontal scroll.',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-3',
      title: 'Implementasi konsep Inheritance & Polymorphism di Java',
      subjectId: 'pbo',
      deadline: offsetDateISO(0),
      priority: 'high',
      status: 'todo',
      notes: 'Studi kasus kendaraan (Mobil, Motor) beserta method override hitungPajak().',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'seed-4',
      title: 'Rancang wireframe Figma untuk aplikasi kasir kantin',
      subjectId: 'pkk',
      deadline: offsetDateISO(-1),
      priority: 'low',
      status: 'done',
      notes: 'Sudah dipresentasikan ke guru pembimbing.',
      createdAt: now,
      updatedAt: now,
    },
  ]
}
