import { notFound } from "next/navigation";
import { store } from "@/lib/store";
import { rupees, showDate } from "@/lib/core";
import { razorpayKeys } from "@/lib/pay";
import { startPayment } from "../../actions";

export const dynamic = "force-dynamic";

export default async function Pay({ params, searchParams }: {
  params: Promise<{ token: string }>; searchParams: Promise<{ paid?: string; off?: string }>;
}) {
  const { token } = await params;
  const m = await store().get("pay_token", token);
  if (!m) notFound();
  const { paid, off } = await searchParams;
  const demo = !razorpayKeys() && process.env.DEMO_PAYMENTS === "1";
  return (
    <div className="card">
      <p className="mute">{process.env.GYM_NAME || "Your gym"}</p>
      <h1>Hi {m.name}</h1>
      {paid ? (
        <p><b>Payment received.</b> Your membership is valid until {showDate(m.expires_on)}.</p>
      ) : (
        <>
          <p>{m.plan_name}, valid until {showDate(m.expires_on)}</p>
          <p style={{ fontSize: 30 }}><b>{rupees(m.fee)}</b></p>
          <form action={startPayment.bind(null, token)}>
            <button>{demo ? "Simulate payment" : "Pay and renew"}</button>
          </form>
          <p className="mute">{demo ? "Demo mode: no money moves." : "Test mode: no real money moves."}</p>
          {off && <p className="error">Online payment is not set up yet. Please pay at the gym.</p>}
        </>
      )}
    </div>
  );
}
