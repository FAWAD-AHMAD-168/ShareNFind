"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { getApiError } from "@/lib/get-api-error";

const COOLDOWN_SECONDS = 60;

type ResendOtpButtonProps = {
  // Returns false if the code wasn't requested, e.g. the email is invalid
  onResend: () => Promise<boolean>;
};

export function ResendOtpButton({ onResend }: ResendOtpButtonProps) {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (secondsLeft <= 0) return;

    const timer = setTimeout(() => setSecondsLeft((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  async function handleClick() {
    setIsSending(true);

    try {
      const wasSent = await onResend();
      if (wasSent) setSecondsLeft(COOLDOWN_SECONDS);
    } catch (error) {
      const { code, message, errors } = getApiError(error);

      if (code === "OTP_COOLDOWN") {
        setSecondsLeft(errors[0]?.retryAfterSeconds ?? COOLDOWN_SECONDS);
        toast.info(message);
      } else {
        toast.error(message);
      }
    }

    setIsSending(false);
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={secondsLeft > 0}
      isLoading={isSending}
      onClick={handleClick}
    >
      {isSending ? "Sending..." : secondsLeft > 0 ? `Resend code in ${secondsLeft}s` : "Resend code"}
    </Button>
  );
}
