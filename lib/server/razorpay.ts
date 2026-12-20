import "server-only";
import Razorpay from "razorpay";
import { paymentConfig } from "./config";

export function razorpay() {
  const { keyId, keySecret } = paymentConfig();
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}
