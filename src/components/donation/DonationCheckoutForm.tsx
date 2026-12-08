"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/format";
import { ShieldCheck, Heart, QrCode, Building2, AlertCircle, Loader2 } from "lucide-react";

interface DonationCheckoutFormProps {
  programId: string;
  programTitle: string;
  programSlug: string;
  demoMode?: boolean;
}

interface PresetOption {
  amount: number;
  label?: string;
}

function getPresetOptions(slug: string): PresetOption[] {
  switch (slug) {
    case "qurban-berkah":
      return [
        { amount: 15000000, label: "Qurban Sapi Utuh" },
        { amount: 3000000, label: "Qurban Kambing" },
        { amount: 2300000, label: "Qurban 1/7 Sapi" },
        { amount: 380000, label: "Tabungan Qurban" },
      ];
    case "infaq-jumat-berkah-makanan-bergizi":
      return [
        { amount: 25000, label: "1 Porsi Bergizi" },
        { amount: 50000, label: "2 Porsi Bergizi" },
        { amount: 100000, label: "4 Porsi Bergizi" },
        { amount: 250000, label: "10 Porsi Bergizi" },
      ];
    case "ramadhan-berbagi-buka-puasa":
      return [
        { amount: 35000, label: "1 Paket Ifthar" },
        { amount: 70000, label: "2 Paket Ifthar" },
        { amount: 175000, label: "5 Paket Ifthar" },
        { amount: 350000, label: "10 Paket Ifthar" },
      ];
    case "ramadhan-bingkisan-keluarga-dhuafa":
      return [
        { amount: 350000, label: "1 Paket Bingkisan" },
        { amount: 700000, label: "2 Paket Bingkisan" },
        { amount: 1050000, label: "3 Paket Bingkisan" },
        { amount: 1750000, label: "5 Paket Bingkisan" },
      ];
    case "ramadhan-kado-lebaran-anak-yatim":
      return [
        { amount: 175000, label: "1 Kado Anak Yatim" },
        { amount: 350000, label: "2 Kado Anak Yatim" },
        { amount: 875000, label: "5 Kado Anak Yatim" },
        { amount: 1750000, label: "10 Kado Anak Yatim" },
      ];
    default:
      return [
        { amount: 25000 },
        { amount: 50000 },
        { amount: 100000 },
        { amount: 250000 },
      ];
  }
}

export function DonationCheckoutForm({
  programId,
  programTitle,
  programSlug,
  demoMode = false,
}: DonationCheckoutFormProps) {
  const router = useRouter();
  const presetOptions = getPresetOptions(programSlug);
  const [amount, setAmount] = useState<number>(presetOptions[0]?.amount || 100000);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState<string>("");
  const [donorEmail, setDonorEmail] = useState<string>("");
  const [donorPhone, setDonorPhone] = useState<string>("");
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("mock_qris");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const effectiveAmount = customAmount
    ? parseInt(customAmount.replace(/[^0-9]/g, ""), 10) || 0
    : amount;

  const handleSelectPreset = (val: number) => {
    setAmount(val);
    setCustomAmount("");
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/[^0-9]/g, "");
    setCustomAmount(raw);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (effectiveAmount < 10000) {
      setErrorMessage("Nominal donasi minimal Rp 10.000");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch("/api/donations/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programId,
          amount: effectiveAmount,
          donorName: isAnonymous ? "Hamba Allah" : donorName.trim() || "Hamba Allah",
          donorEmail: donorEmail.trim() || undefined,
          donorPhone: donorPhone.trim() || undefined,
          isAnonymous,
          message: message.trim() || undefined,
          paymentMethod,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat transaksi donasi");
      }

      router.push(`/donasi/status/${data.orderId}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan saat memproses donasi";
      setErrorMessage(msg);
      setIsLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-[30px] border border-border shadow-float p-5 sm:p-8 space-y-6"
    >
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* 1. 2x2 Grid of Large Clean Amount Tiles (Screen 3 Style) */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          {presetOptions.map((opt) => {
            const isSelected = !customAmount && amount === opt.amount;
            return (
              <button
                key={`${opt.amount}-${opt.label || "val"}`}
                type="button"
                onClick={() => handleSelectPreset(opt.amount)}
                className={`py-5 px-3 rounded-2xl border-2 text-center transition-all ${
                  isSelected
                    ? "bg-brand-sky-soft/50 border-brand-sky-dark text-brand-sky-deep shadow-soft"
                    : "bg-white border-border text-text-primary shadow-xs hover:border-brand-sky/60"
                }`}
              >
                {opt.label && (
                  <span className="block text-[11px] font-semibold text-brand-sky-dark mb-1">
                    {opt.label}
                  </span>
                )}
                <span className="text-base sm:text-lg font-extrabold block">
                  {formatRupiah(opt.amount)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Enter Price Manually Pill Input (Screen 3 Style) */}
        <div>
          <input
            type="text"
            inputMode="numeric"
            aria-label="Masukkan nominal lainnya"
            placeholder="Masukkan nominal lainnya (min. Rp 10.000)"
            value={customAmount ? `Rp ${parseInt(customAmount, 10).toLocaleString("id-ID")}` : ""}
            onChange={handleCustomChange}
            className="w-full px-4 py-3.5 rounded-2xl bg-surface-subtle border border-border text-center text-sm font-bold text-text-primary placeholder:text-text-muted placeholder:font-medium focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* 2. Metode Pembayaran (Screen 3 3-Card Row) */}
      <div className="space-y-3 pt-2 border-t border-border/70">
        <label className="block text-sm font-extrabold text-text-primary">
          Metode Pembayaran
        </label>
        <div className="grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setPaymentMethod("mock_qris")}
            className={`p-3 sm:p-3.5 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
              paymentMethod === "mock_qris"
                ? "bg-brand-sky-soft/50 border-brand-sky-dark shadow-soft"
                : "bg-white border-border hover:border-brand-sky/60"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-brand-sky-soft flex items-center justify-center text-brand-sky-dark">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs block text-text-primary">
                QRIS Resmi
              </span>
              <span className="text-[10px] text-text-muted block">
                Semua e-Wallet
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod("bank_bsi")}
            className={`p-3 sm:p-3.5 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
              paymentMethod === "bank_bsi"
                ? "bg-brand-sky-soft/50 border-brand-sky-dark shadow-soft"
                : "bg-white border-border hover:border-brand-sky/60"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs block text-text-primary">
                BSI
              </span>
              <span className="text-[10px] text-text-muted block font-mono">
                7212022211
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod("bank_maybank")}
            className={`p-3 sm:p-3.5 rounded-2xl border-2 text-center flex flex-col items-center justify-center gap-2 transition-all ${
              paymentMethod === "bank_maybank"
                ? "bg-brand-sky-soft/50 border-brand-sky-dark shadow-soft"
                : "bg-white border-border hover:border-brand-sky/60"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-brand-gold-soft flex items-center justify-center text-brand-gold-dark">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xs block text-text-primary">
                Maybank Syariah
              </span>
              <span className="text-[10px] text-text-muted block font-mono">
                2738000148
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* 3. Data Donatur Ringkas */}
      <div className="space-y-3 pt-2 border-t border-border/70">
        <div className="flex justify-between items-center">
          <label className="text-sm font-extrabold text-text-primary">
            Data Donatur
          </label>
          <label className="flex items-center gap-1.5 text-xs text-text-muted cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded text-brand-sky-dark focus:ring-brand-sky"
            />
            <span>Hamba Allah</span>
          </label>
        </div>

        <input
          type="text"
          disabled={isAnonymous}
          placeholder={isAnonymous ? "Hamba Allah" : "Nama lengkap donatur"}
          value={isAnonymous ? "Hamba Allah" : donorName}
          onChange={(e) => setDonorName(e.target.value)}
          className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white disabled:bg-slate-100"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="tel"
            placeholder="No. WhatsApp (opsional)"
            value={donorPhone}
            onChange={(e) => setDonorPhone(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white"
          />
          <input
            type="email"
            placeholder="Email kuitansi (opsional)"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl border border-border bg-surface-subtle/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white"
          />
        </div>

        <textarea
          rows={2}
          placeholder="Doa atau pesan kebaikan (opsional)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full px-4 py-2.5 rounded-2xl border border-border bg-surface-subtle/50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-sky focus:bg-white"
        />
      </div>

      {/* Total & Primary CTA */}
      <div className="space-y-3 pt-2">
        <div className="bg-surface rounded-2xl border border-border px-4 py-3 flex items-center justify-between text-xs sm:text-sm">
          <span className="text-text-muted truncate pr-3">{programTitle}</span>
          <span className="font-extrabold text-brand-sky-dark flex-shrink-0">
            {formatRupiah(effectiveAmount)}
          </span>
        </div>

        <button
          type="submit"
          disabled={isLoading || effectiveAmount < 10000}
          className="w-full py-4 rounded-2xl bg-brand-sky-dark hover:bg-brand-sky-deep text-white font-bold text-sm sm:text-base shadow-float transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Memproses Sesi Pembayaran...</span>
            </>
          ) : (
            <>
              <Heart className="w-5 h-5 text-brand-gold fill-brand-gold" />
              <span>Lanjutkan Pembayaran</span>
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-text-muted text-center">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>
            {demoMode
              ? "Aman & Terenkripsi · Mode Sandbox Simulasi Aktif"
              : "Aman & Terenkripsi · Dikelola Resmi Yayasan Ar-Rahmah Sulawesi"}
          </span>
        </div>
      </div>
    </form>
  );
}
