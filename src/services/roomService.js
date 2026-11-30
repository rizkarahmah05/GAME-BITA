export function validateRoomCode(raw) {
  const code = raw.replace(/\s/g, '');
  if (!code) return { ok: false, message: 'Kode room belum diisi.' };
  if (!/^\d{6}$/.test(code)) return { ok: false, message: 'Kode room harus 6 digit.' };
  return { ok: true, code };
}
