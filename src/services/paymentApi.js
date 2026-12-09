import { savePayment } from "../utils/payment";

export async function submitPayment(record, proofFile) {
  // simulasi jeda jaringan
  await new Promise(resolve => setTimeout(resolve, 600));
  savePayment({ ...record, proofName: proofFile.name, status: "menunggu_verifikasi" });
  return { ok: true };
}