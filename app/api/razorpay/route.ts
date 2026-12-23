import { store } from "@/lib/store";
import { validSignature } from "@/lib/pay";

// Backup for payers who close the page before returning. Event: payment_link.paid
export async function POST(req: Request) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const body = await req.text();
  if (!secret || !validSignature(body, req.headers.get("x-razorpay-signature") ?? "", secret))
    return new Response("Bad signature", { status: 401 });
  const event = JSON.parse(body);
  const ref = event?.payload?.payment_link?.entity?.reference_id;
  if (event.event === "payment_link.paid" && ref) {
    const s = store();
    if (await s.payment(ref)) await s.complete(ref);
  }
  return new Response("ok");
}
