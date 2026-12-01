import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PaymentSimulator } from "@/components/donation/PaymentSimulator";

export const revalidate = 0;

interface DonationStatusPageProps {
  params: Promise<{ orderId: string }>;
}

export default async function DonationStatusPage({ params }: DonationStatusPageProps) {
  const { orderId } = await params;

  const [donation, setting] = await Promise.all([
    db.donation.findUnique({
      where: { orderId },
      include: {
        program: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
    }),
    db.organizationSetting.findUnique({
      where: { id: "default" },
      select: {
        demoMode: true,
        qrisImageUrl: true,
        verifiedBankName: true,
        verifiedAccountNo: true,
        verifiedAccountName: true,
        whatsapp: true,
      },
    }),
  ]);

  if (!donation) {
    notFound();
  }

  const paymentConfig = {
    demoMode: setting?.demoMode ?? false,
    qrisImageUrl: setting?.qrisImageUrl || "/brand/qris-ar-rahmah-care.jpg",
    verifiedBankName: setting?.verifiedBankName || "Bank Syariah Indonesia (BSI)",
    verifiedAccountNo: setting?.verifiedAccountNo || "7192-8831-22",
    verifiedAccountName: setting?.verifiedAccountName || "Ar-Rahmah Care - Yayasan Ar-Rahmah Sulawesi",
    whatsapp: setting?.whatsapp || "",
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <PaymentSimulator donation={donation} paymentConfig={paymentConfig} />
      </div>
    </div>
  );
}
