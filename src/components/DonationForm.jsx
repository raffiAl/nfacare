import { useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function DonationForm() {
  const [donorName, setDonorName] = useState("");
  const [amount, setAmount] = useState("");
  const [message, setMessage] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const numericAmount = parseInt(amount, 10);
    if (!numericAmount || numericAmount <= 0) {
      setError("Masukkan nominal donasi yang valid.");
      return;
    }

    setLoading(true);
    try {
      // 1. Minta kode unik (1-999) dari RPC Supabase
      const { data: uniqueCode, error: rpcError } = await supabase.rpc(
        "generate_unique_code",
        {
          p_amount: numericAmount,
        },
      );

      if (rpcError) throw rpcError;

      // 2. Upload bukti transfer ke bucket donation-assets/proofs (jika ada)
      let proofUrl = null;
      if (proofFile) {
        const fileExt = proofFile.name.split(".").pop();
        const fileName = `proofs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("donation-assets")
          .upload(fileName, proofFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("donation-assets")
          .getPublicUrl(fileName);

        proofUrl = publicUrlData.publicUrl;
      }

      // 3. Simpan donasi dengan status awal PENDING
      const finalDonorName = donorName.trim() || "Hamba Allah";
      const { error: insertError } = await supabase.from("donations").insert({
        donor_name: finalDonorName,
        amount: numericAmount,
        unique_code: uniqueCode,
        message: message.trim() || null,
        proof_url: proofUrl,
        status: "PENDING",
      });

      if (insertError) throw insertError;

      setReceipt({
        donorName: finalDonorName,
        amount: numericAmount,
        uniqueCode,
        totalTransfer: numericAmount + uniqueCode,
      });
    } catch (err) {
      setError(err.message || "Terjadi kesalahan saat mengirim donasi.");
    } finally {
      setLoading(false);
    }
  }

  if (receipt) {
    return (
      <div className="max-w-lg mx-auto px-6 py-10">
        <div className="bg-white border rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <span className="inline-block px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
              Menunggu Verifikasi (PENDING)
            </span>
            <h1 className="text-xl font-bold pt-1">
              Instruksi Transfer Donasi
            </h1>
            <p className="text-sm text-gray-600">
              Transfer tepat hingga 3 digit terakhir agar mutasi mudah
              diverifikasi admin.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-gray-50 border space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Nama Donatur</span>
              <span className="font-medium">{receipt.donorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Nominal Pokok</span>
              <span>{formatRupiah(receipt.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Kode Unik</span>
              <span className="font-mono font-semibold text-blue-600">
                +{receipt.uniqueCode}
              </span>
            </div>
            <div className="border-t pt-2 flex justify-between items-center text-base font-bold">
              <span>Total Transfer</span>
              <span className="text-emerald-700">
                {formatRupiah(receipt.totalTransfer)}
              </span>
            </div>
          </div>

          <div className="p-4 rounded-lg border border-dashed text-xs text-gray-600 space-y-1">
            <p className="font-semibold text-gray-800">
              Rekening Tujuan Donasi:
            </p>
            <p>Bank BRI / QRIS — 0000-01-000000-50-0 a.n. Kas NFACARE</p>
            <p className="text-gray-400 pt-1">
              *Silakan sesuaikan nomor rekening ini di komponen
              DonationForm.jsx.
            </p>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Link
              to="/"
              className="flex-1 text-center py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800"
            >
              Kembali ke Halaman Transparansi
            </Link>
            <button
              type="button"
              onClick={() => {
                setReceipt(null);
                setAmount("");
                setMessage("");
                setProofFile(null);
              }}
              className="px-4 py-2.5 rounded-lg border text-sm hover:bg-gray-50"
            >
              Donasi Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-6 py-10">
      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 space-y-4"
      >
        <div>
          <h1 className="text-xl font-bold">Kirim Donasi</h1>
          <p className="text-sm text-gray-600">
            Sistem akan menambahkan kode unik 3 digit otomatis untuk memudahkan
            verifikasi.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label className="block text-sm font-medium">
            Nama Donatur (Opsional)
          </label>
          <input
            type="text"
            placeholder="Kosongkan untuk tampil sebagai Hamba Allah"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">
            Nominal Donasi (Rp) *
          </label>
          <input
            type="number"
            min="1000"
            step="1000"
            required
            placeholder="Contoh: 50000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">
            Pesan / Doa (Opsional)
          </label>
          <textarea
            rows="3"
            placeholder="Tulis doa atau dukungan..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-sm font-medium">
            Bukti Transfer (Opsional)
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setProofFile(e.target.files?.[0] || null)}
            className="w-full text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
        >
          {loading ? "Memproses..." : "Lanjutkan Donasi"}
        </button>
      </form>
    </div>
  );
}
