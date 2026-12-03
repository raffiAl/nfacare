import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function formatDateTime(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // State Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // State Tab & Data
  const [activeTab, setActiveTab] = useState("donations");
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [posts, setPosts] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // State Form Pengeluaran
  const [expTitle, setExpTitle] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expDate, setExpDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [expReceiptFile, setExpReceiptFile] = useState(null);
  const [submittingExp, setSubmittingExp] = useState(false);

  // State Form Berita
  const [postTitle, setPostTitle] = useState("");
  const [postContent, setPostContent] = useState("");
  const [postCoverFile, setPostCoverFile] = useState(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: currentSession } }) => {
      setSession(currentSession);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchAdminData();
    }
  }, [session]);

  async function fetchAdminData() {
    setDataLoading(true);
    setFeedback({ type: "", text: "" });

    try {
      const [donRes, expRes, postRes] = await Promise.all([
        supabase
          .from("donations")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("expenses")
          .select("*")
          .order("spent_at", { ascending: false }),
        supabase
          .from("posts")
          .select("*")
          .order("published_at", { ascending: false }),
      ]);

      if (donRes.error) throw donRes.error;
      if (expRes.error) throw expRes.error;
      if (postRes.error) throw postRes.error;

      setDonations(donRes.data || []);
      setExpenses(expRes.data || []);
      setPosts(postRes.data || []);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.message ||
          "Gagal memuat data admin. Pastikan email akun sesuai fungsi is_admin().",
      });
    } finally {
      setDataLoading(false);
    }
  }

  async function handleLogin(e) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      setLoginError(error.message);
    }
    setLoggingIn(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setDonations([]);
    setExpenses([]);
    setPosts([]);
  }

  async function handleDonationStatus(id, nextStatus) {
    setFeedback({ type: "", text: "" });
    const { error } = await supabase
      .from("donations")
      .update({ status: nextStatus })
      .eq("id", id);

    if (error) {
      setFeedback({
        type: "error",
        text: `Gagal memperbarui status: ${error.message}`,
      });
      return;
    }

    setFeedback({
      type: "success",
      text: `Status donasi diubah menjadi ${nextStatus}.`,
    });
    fetchAdminData();
  }

  async function handleCreateExpense(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    const numericAmount = parseInt(expAmount, 10);
    if (!numericAmount || numericAmount <= 0 || !expReceiptFile) {
      setFeedback({
        type: "error",
        text: "Nominal pengeluaran dan foto nota wajib diisi.",
      });
      return;
    }

    setSubmittingExp(true);
    try {
      const ext = expReceiptFile.name.split(".").pop();
      const filePath = `receipts/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("donation-assets")
        .upload(filePath, expReceiptFile);

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("donation-assets")
        .getPublicUrl(filePath);

      const { error: insertErr } = await supabase.from("expenses").insert({
        title: expTitle.trim(),
        description: expDesc.trim() || null,
        amount: numericAmount,
        receipt_image_url: urlData.publicUrl,
        spent_at: expDate,
      });

      if (insertErr) throw insertErr;

      setExpTitle("");
      setExpDesc("");
      setExpAmount("");
      setExpReceiptFile(null);
      e.target.reset();
      setFeedback({
        type: "success",
        text: "Pengeluaran & bukti nota berhasil dicatat.",
      });
      fetchAdminData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Gagal menyimpan pengeluaran.",
      });
    } finally {
      setSubmittingExp(false);
    }
  }

  async function handleCreatePost(e) {
    e.preventDefault();
    setFeedback({ type: "", text: "" });

    if (!postTitle.trim() || !postContent.trim()) {
      setFeedback({ type: "error", text: "Judul dan isi berita wajib diisi." });
      return;
    }

    setSubmittingPost(true);
    try {
      let coverUrl = null;
      if (postCoverFile) {
        const ext = postCoverFile.name.split(".").pop();
        const filePath = `posts/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: uploadErr } = await supabase.storage
          .from("donation-assets")
          .upload(filePath, postCoverFile);

        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage
          .from("donation-assets")
          .getPublicUrl(filePath);

        coverUrl = urlData.publicUrl;
      }

      const slug = `${postTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString(36)}`;

      const { error: insertErr } = await supabase.from("posts").insert({
        title: postTitle.trim(),
        slug,
        content: postContent.trim(),
        cover_image_url: coverUrl,
      });

      if (insertErr) throw insertErr;

      setPostTitle("");
      setPostContent("");
      setPostCoverFile(null);
      e.target.reset();
      setFeedback({
        type: "success",
        text: "Berita / laporan kegiatan berhasil dipublikasikan.",
      });
      fetchAdminData();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Gagal menerbitkan berita.",
      });
    } finally {
      setSubmittingPost(false);
    }
  }

  async function handleDeleteRow(table, id) {
    if (!window.confirm("Yakin ingin menghapus data ini?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) {
      setFeedback({ type: "error", text: error.message });
      return;
    }
    setFeedback({ type: "success", text: "Data berhasil dihapus." });
    fetchAdminData();
  }

  if (authLoading) {
    return (
      <div className="max-w-5xl mx-auto p-6 text-gray-500">
        Memeriksa sesi admin...
      </div>
    );
  }

  // Form Login jika belum masuk
  if (!session) {
    return (
      <div className="max-w-md mx-auto px-6 py-12">
        <form
          onSubmit={handleLogin}
          className="bg-white border rounded-xl p-6 space-y-4"
        >
          <div>
            <h1 className="text-xl font-bold">Login Admin</h1>
            <p className="text-sm text-gray-600">
              Masuk menggunakan akun admin terdaftar di Supabase.
            </p>
          </div>

          {loginError && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
              {loginError}
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-sm font-medium">Email Admin</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-2.5 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
          >
            {loggingIn ? "Masuk..." : "Masuk ke Dashboard"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Admin</h1>
          <p className="text-xs text-gray-500">
            Login sebagai: {session.user.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchAdminData}
            className="px-3 py-1.5 rounded-lg border text-sm hover:bg-gray-100"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-red-600 text-white text-sm hover:bg-red-700"
          >
            Keluar
          </button>
        </div>
      </div>

      {feedback.text && (
        <div
          className={`p-3 rounded-lg border text-sm ${
            feedback.type === "error"
              ? "bg-red-50 border-red-200 text-red-700"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Navigasi Tab */}
      <div className="flex gap-2 border-b pb-2">
        {[
          { id: "donations", label: `Donasi Masuk (${donations.length})` },
          { id: "expenses", label: `Pengeluaran (${expenses.length})` },
          { id: "posts", label: `Berita & Laporan (${posts.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              activeTab === tab.id
                ? "bg-black text-white"
                : "bg-white border text-gray-700 hover:bg-gray-100"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {dataLoading ? (
        <p className="text-sm text-gray-500">Memuat data...</p>
      ) : (
        <>
          {/* TAB 1: VERIFIKASI DONASI */}
          {activeTab === "donations" && (
            <div className="bg-white border rounded-xl divide-y">
              {donations.length === 0 ? (
                <p className="p-6 text-sm text-gray-500">
                  Belum ada data donasi.
                </p>
              ) : (
                donations.map((d) => (
                  <div
                    key={d.id}
                    className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm">
                          {d.donor_name}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[11px] font-medium rounded-full ${
                            d.status === "VERIFIED"
                              ? "bg-emerald-100 text-emerald-800"
                              : d.status === "REJECTED"
                                ? "bg-red-100 text-red-800"
                                : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <p className="text-sm">
                        Pokok: <b>{formatRupiah(d.amount)}</b> | Kode Unik:{" "}
                        <code className="text-blue-600 font-semibold">
                          +{d.unique_code}
                        </code>{" "}
                        | Total Transfer:{" "}
                        <b className="text-emerald-700">
                          {formatRupiah(d.total_transfer)}
                        </b>
                      </p>
                      {d.message && (
                        <p className="text-xs text-gray-600">
                          Pesan: "{d.message}"
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-xs text-gray-400">
                        <span>Dibuat: {formatDateTime(d.created_at)}</span>
                        {d.proof_url && (
                          <a
                            href={d.proof_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 underline"
                          >
                            Lihat Bukti Transfer
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {d.status !== "VERIFIED" && (
                        <button
                          type="button"
                          onClick={() => handleDonationStatus(d.id, "VERIFIED")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
                        >
                          Approve
                        </button>
                      )}
                      {d.status !== "REJECTED" && (
                        <button
                          type="button"
                          onClick={() => handleDonationStatus(d.id, "REJECTED")}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium hover:bg-amber-700"
                        >
                          Tolak
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteRow("donations", d.id)}
                        className="px-3 py-1.5 rounded-lg border text-xs text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: PENGELUARAN */}
          {activeTab === "expenses" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleCreateExpense}
                className="bg-white border rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-bold text-base">Catat Pengeluaran Baru</h2>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Judul Pengeluaran *
                  </label>
                  <input
                    type="text"
                    required
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    placeholder="Contoh: Pembelian Paket Sembako"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Nominal (Rp) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Tanggal Pengeluaran *
                  </label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Keterangan (Opsional)
                  </label>
                  <textarea
                    rows="2"
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Foto Nota / Kwitansi *
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) =>
                      setExpReceiptFile(e.target.files?.[0] || null)
                    }
                    className="w-full text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingExp}
                  className="w-full py-2 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {submittingExp ? "Menyimpan..." : "Simpan Pengeluaran"}
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border rounded-xl divide-y">
                {expenses.length === 0 ? (
                  <p className="p-6 text-sm text-gray-500">
                    Belum ada pengeluaran tercatat.
                  </p>
                ) : (
                  expenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-sm">{exp.title}</p>
                        <p className="text-sm font-bold text-amber-700">
                          {formatRupiah(exp.amount)}
                        </p>
                        {exp.description && (
                          <p className="text-xs text-gray-600">
                            {exp.description}
                          </p>
                        )}
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span>Tanggal: {exp.spent_at}</span>
                          <a
                            href={exp.receipt_image_url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 underline"
                          >
                            Lihat Nota
                          </a>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRow("expenses", exp.id)}
                        className="px-3 py-1 rounded-lg border text-xs text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: BERITA & LAPORAN */}
          {activeTab === "posts" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <form
                onSubmit={handleCreatePost}
                className="bg-white border rounded-xl p-5 space-y-3 h-fit"
              >
                <h2 className="font-bold text-base">Publikasikan Berita</h2>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Judul Berita *
                  </label>
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder="Contoh: Penyaluran Tahap 1 Selesai"
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Isi Laporan *
                  </label>
                  <textarea
                    rows="5"
                    required
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    className="w-full px-3 py-2 border rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Gambar Sampul (Opsional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      setPostCoverFile(e.target.files?.[0] || null)
                    }
                    className="w-full text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingPost}
                  className="w-full py-2 rounded-lg bg-black text-white text-sm font-medium hover:bg-gray-800 disabled:opacity-50"
                >
                  {submittingPost ? "Menerbitkan..." : "Terbitkan Berita"}
                </button>
              </form>

              <div className="lg:col-span-2 bg-white border rounded-xl divide-y">
                {posts.length === 0 ? (
                  <p className="p-6 text-sm text-gray-500">
                    Belum ada berita dipublikasikan.
                  </p>
                ) : (
                  posts.map((post) => (
                    <div
                      key={post.id}
                      className="p-4 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-sm">{post.title}</p>
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {post.content}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          Terbit: {formatDateTime(post.published_at)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteRow("posts", post.id)}
                        className="px-3 py-1 rounded-lg border text-xs text-red-600 hover:bg-red-50"
                      >
                        Hapus
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
