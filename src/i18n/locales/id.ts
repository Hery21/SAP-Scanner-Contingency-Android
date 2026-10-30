import type { Messages } from '../messages'

export const idMessages: Messages = {
  language: {
    label: 'Bahasa',
  },
  display: {
    label: 'Bahasa dan tema',
  },
  theme: {
    label: 'Tema',
    system: 'Sistem',
    light: 'Terang',
    dark: 'Gelap',
  },
  home: {
    signedInAs: 'Masuk sebagai {name}',
    notSignedIn: 'Belum masuk',
    devWrite: 'Uji kirim data (hanya untuk pengembangan)',
    devSignOut: 'Keluar (hanya untuk pengembangan)',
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
    close: 'Tutup',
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
    INTERNAL_ERROR: 'Terjadi kesalahan di server. Coba lagi nanti.',
    API_NOT_CONFIGURED: 'Alamat server belum diatur di aplikasi.',
    NETWORK_ERROR: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
    TIMEOUT: 'Server terlalu lama merespons. Coba lagi.',
    UNEXPECTED_RESPONSE: 'Jawaban server tidak dikenali. Coba lagi atau hubungi administrator.',
  },
}
