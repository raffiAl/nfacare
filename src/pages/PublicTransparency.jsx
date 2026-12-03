import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function PublicTransparency() {
  const [summary, setSummary] = useState({
    total_in: 0,
    total_out: 0,
    current_balance: 0,
  });
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPublicData() {
      setLoading(true);
      setError("");

      try {
        const [summaryRes, donationsRes, expensesRes, postsRes] =
          await Promise.all([
            supabase.from("pool_summary").select("*").single(),
            supabase.from("public_donations").select("*").limit(25),
            supabase
              .from("expenses")
              .select("*")
              .order("spent_at", { ascending: false }),
            supabase
              .from("posts")
              .select("*")
              .order("published_at", { ascending: false }),
          ]);

        if (summaryRes.error) throw summaryRes.error;
        if (donationsRes.error) throw donationsRes.error;
        if (expensesRes.error) throw expensesRes.error;
        if (postsRes.error) throw postsRes.error;

        if (summaryRes.data) setSummary(summaryRes.data);
        setDonations(donationsRes.data || []);
        setExpenses(expensesRes.data || []);
        setPosts(postsRes.data || []);
      } catch (err) {
        setError(err.message || "Gagal memuat data transparansi.");
      } finally {
        setLoading(false);
      }
    }

    loadPublicData();
  }, []);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto p-6 text-gray-500">
        Memuat data kas terbuka...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
      {error && (
        <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Ringkasan Saldo Single-Pool */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Laporan Kas Donasi Terbuka</h1>
            <p className="text-sm text-gray-600">
              Seluruh pemasukan terverifikasi dan pengeluaran disertai bukti
              nota publik.
            </p>
          </div>
          <Link
            to="/donasi"
            className="px-4 py-2 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800"
          >
            + Kirim Donasi
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-xl bg-white border shadow-xs">
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Saldo Kas Saat Ini
            </p>
            <p className="text-2xl font-bold mt-1 text-emerald-700">
              {formatRupiah(summary.current_balance)}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border shadow-xs">
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Total Donasi Masuk
            </p>
            <p className="text-2xl font-bold mt-1">
              {formatRupiah(summary.total_in)}
            </p>
          </div>
          <div className="p-5 rounded-xl bg-white border shadow-xs">
            <p className="text-xs uppercase tracking-wide text-gray-500">
              Total Penyaluran
            </p>
            <p className="text-2xl font-bold mt-1 text-amber-700">
              {formatRupiah(summary.total_out)}
            </p>
          </div>
        </div>
      </section>

      {/* Berita & Laporan Penyaluran */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">Berita & Laporan Kegiatan</h2>
        {posts.length === 0 ? (
          <p className="text-sm text-gray-500 bg-white border rounded-xl p-5">
            Belum ada laporan kegiatan yang dipublikasikan.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="bg-white border rounded-xl overflow-hidden flex flex-col"
              >
                {post.cover_image_url && (
                  <img
                    src={post.cover_image_url}
                    alt={post.title}
                    className="w-full h-44 object-cover border-b"
                  />
                )}
                <div className="p-5 space-y-2 flex-1">
                  <p className="text-xs text-gray-500">
                    {formatDate(post.published_at)}
                  </p>
                  <h3 className="font-semibold text-base">{post.title}</h3>
                  <p className="text-sm text-gray-700 whitespace-pre-line">
                    {post.content}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Daftar Donasi Terverifikasi & Riwayat Pengeluaran */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Kolom Donatur */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Donasi Terverifikasi</h2>
          <div className="bg-white border rounded-xl divide-y">
            {donations.length === 0 ? (
              <p className="p-5 text-sm text-gray-500">
                Belum ada donasi terverifikasi.
              </p>
            ) : (
              donations.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{item.donor_name}</p>
                    {item.message && (
                      <p className="text-xs text-gray-600">"{item.message}"</p>
                    )}
                    <p className="text-[11px] text-gray-400">
                      {formatDate(item.donated_at)}
                    </p>
                  </div>
                  <span className="font-semibold text-sm text-emerald-700 whitespace-nowrap">
                    +{formatRupiah(item.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Kolom Pengeluaran */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold">Riwayat Pengeluaran & Nota</h2>
          <div className="bg-white border rounded-xl divide-y">
            {expenses.length === 0 ? (
              <p className="p-5 text-sm text-gray-500">
                Belum ada catatan pengeluaran dana.
              </p>
            ) : (
              expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-sm">{exp.title}</p>
                    {exp.description && (
                      <p className="text-xs text-gray-600">{exp.description}</p>
                    )}
                    <div className="flex items-center gap-3 text-[11px] text-gray-500 pt-1">
                      <span>{formatDate(exp.spent_at)}</span>
                      <a
                        href={exp.receipt_image_url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-blue-600 hover:text-blue-800"
                      >
                        Lihat Bukti Nota
                      </a>
                    </div>
                  </div>
                  <span className="font-semibold text-sm text-amber-700 whitespace-nowrap">
                    -{formatRupiah(exp.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
