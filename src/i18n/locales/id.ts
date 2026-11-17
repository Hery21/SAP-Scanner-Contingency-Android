import type { Messages } from '../messages'

export const idMessages: Messages = {
  language: {
    label: 'Bahasa',
  },
  theme: {
    label: 'Tema',
    system: 'Sistem',
    light: 'Terang',
    dark: 'Gelap',
  },
  tabs: {
    data: 'Data',
    scan: 'Pindai',
    settings: 'Pengaturan',
  },
  scan: {
    inputLabel: 'Kode hasil pindai',
    ready: 'Siap memindai. Tekan tombol pindai pada perangkat.',
    notReady: 'Belum siap. Ketuk di sini untuk memindai.',
    lastScan: 'Pindaian terakhir',
    nothingYet: 'Belum ada yang dipindai.',
    recent: 'Pindaian sebelumnya',
    duplicateTitle: 'Sudah dipindai',
    duplicateBody: 'Kode ini sudah dipindai pada {time}. Pindaian ini tetap ditambahkan.',
    duplicateDismiss: 'Mengerti',
  },
  data: {
    scansTitle: 'Pindaian di sesi ini',
    scansEmpty: 'Belum ada pindaian. Pindai barcode dan hasilnya muncul di sini.',
    scansNote: 'Daftar ini hilang saat aplikasi ditutup.',
  },
  home: {
    signedInAs: 'Masuk sebagai {name}',
    notSignedIn: 'Belum masuk',
    devBadge: 'Khusus dev',
    devTitle: 'Alat pengembangan',
    devWrite: 'Uji kirim data',
    devSignOut: 'Keluar',
    devApiMock: 'API tiruan, tanpa backend',
    devApiLive: 'API langsung (EXPO_PUBLIC_API_URL)',
  },
  signIn: {
    title: 'Masuk',
    reason: 'Masuk diperlukan untuk mengirim data ke server.',
    userName: 'Nama pengguna',
    password: 'Kata sandi',
    showPassword: 'Tampilkan kata sandi',
    hidePassword: 'Sembunyikan kata sandi',
    submit: 'Masuk',
    submitting: 'Sedang masuk…',
    retrying: 'Mencoba lagi ({attempt} dari {maxAttempts})…',
    back: 'Kembali',
  },
  errors: {
    VALIDATION_ERROR: 'Data yang dikirim tidak lengkap atau tidak valid.',
    INVALID_CREDENTIALS: 'Nama pengguna atau kata sandi salah.',
    ACCOUNT_LOCKED: 'Akun Anda terkunci. Hubungi administrator.',
    ACCOUNT_INACTIVE: 'Akun Anda sudah tidak aktif.',
    ACCOUNT_DEACTIVATED:
      'Akun Anda dinonaktifkan karena tidak digunakan selama 30 hari. Hubungi administrator.',
    PASSWORD_SETUP_REQUIRED:
      'Kata sandi Anda belum dibuat. Email untuk membuatnya sudah dikirim. Periksa kotak masuk Anda.',
    DEVICE_NOT_ALLOWED: 'Akun ini tidak dapat digunakan di aplikasi seluler.',
    TOKEN_INVALID: 'Sesi tidak valid. Silakan masuk lagi.',
    TOKEN_EXPIRED: 'Sesi Anda sudah berakhir. Silakan masuk lagi.',
    FORBIDDEN: 'Anda tidak memiliki izin untuk melakukan ini.',
    AUTH_PROVIDER_UNAVAILABLE:
      'Layanan pemeriksaan kata sandi perusahaan tidak merespons. Coba lagi sebentar lagi.',
    BATCH_CONFLICT: 'Beberapa batch tidak dapat dimuat lagi. Pindai batch lain.',
    IDEMPOTENCY_KEY_REUSED: 'Penyimpanan ini sudah pernah dikirim dengan data lain. Coba lagi.',
    INTERNAL_ERROR: 'Terjadi kesalahan di server. Coba lagi nanti.',
    API_NOT_CONFIGURED: 'Alamat server belum diatur di aplikasi.',
    NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
    TIMEOUT: 'Server terlalu lama merespons. Coba lagi.',
    UNEXPECTED_RESPONSE: 'Jawaban server tidak dikenali. Coba lagi atau hubungi administrator.',
  },
}
