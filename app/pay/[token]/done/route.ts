import { NextResponse, type NextRequest } from "next/server";
import { store } from "@/lib/store";
import { razorpayKeys, validSignature } from "@/lib/pay";

// Razorpay sends the payer back here. Trust nothing without a valid signature.
export async function GET(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const q = req.nextUrl.searchParams;
  const v = (k: string) => q.get("razorpay_" + k) ?? "";
  const k = razorpayKeys();
  const back = new URL(`/pay/${token}`, req.url);
  const payload = [v("payment_link_id"), v("payment_link_reference_id"), v("payment_link_status"), v("payment_id")].join("|");
  if (k && v("payment_link_status") === "paid" && validSignature(payload, v("signature"), k.secret)) {
    const s = store();
    const m = await s.get("pay_token", token);
    const p = await s.payment(v("payment_link_reference_id"));
    if (m && p && p.member_id === m.id) {
      await s.complete(p.id);
      back.searchParams.set("paid", "1");
    }
  }
  return NextResponse.redirect(back);
}
