import { supabase } from "../lib/supabase";
import { savePayment } from "../utils/payment";

export async function checkAvailability(date, time, duration) {
  const { data, error } = await supabase.rpc("check_booking_conflict", {
    p_date: date,
    p_time: time,
    p_duration: Number(duration),
  });

  if (error) {
    throw new Error("Gagal memeriksa ketersediaan jadwal.");
  }

  return data;
}

export async function submitPayment(record, proofFile) {
  // 1. Upload foto bukti transfer ke Supabase Storage
  const cleanName = proofFile.name.replace(/\s+/g, "_");
  const filePath = `${record.code}-${Date.now()}-${cleanName}`;

  const { error: uploadError } = await supabase.storage
    .from("payment-proofs")
    .upload(filePath, proofFile);

  if (uploadError) {
    throw new Error("Gagal mengunggah bukti pembayaran: " + uploadError.message);
  }

  // 2. Ambil URL gambar bukti pembayaran
  const { data: urlData } = supabase.storage
    .from("payment-proofs")
    .getPublicUrl(filePath);

  // 3. Simpan data booking & pembayaran ke PostgreSQL Supabase
  const { data, error: rpcError } = await supabase.rpc("create_booking_and_payment", {
    p_code: record.code,
    p_name: record.name,
    p_band: record.band || null,
    p_phone: record.phone,
    p_date: record.date,
    p_time: record.time,
    p_duration: Number(record.duration),
    p_notes: record.notes || null,
    p_total: Number(record.total),
    p_pay_type: record.payType,
    p_method: record.method,
    p_amount: Number(record.amount),
    p_proof_url: urlData.publicUrl,
  });

  if (rpcError) {
    // Hapus file jika simpan database gagal (misal jadwal mendadak bentrok)
    await supabase.storage.from("payment-proofs").remove([filePath]);
    throw new Error(rpcError.message || "Gagal menyimpan transaksi.");
  }

  savePayment({
    ...record,
    proofName: proofFile.name,
    proofUrl: urlData.publicUrl,
    status: "menunggu_verifikasi",
  });

  return data;
}