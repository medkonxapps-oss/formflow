"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const formId = searchParams.get("formId");
  const sessionId = searchParams.get("session_id");
  const paymentId = searchParams.get("paymentId");
  const orderId = searchParams.get("orderId");

  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!formId) {
      setStatus("error");
      setErrorMsg("Missing form info.");
      return;
    }

    if (!sessionId && !paymentId) {
      // It was a regular form submission without payment or payment wasn't passed back
      setStatus("success");
      return;
    }

    // Verify payment
    const verifyPayment = async () => {
      try {
        const res = await fetch("/api/submit/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            formId,
            sessionId,
            paymentId: paymentId || undefined,
            orderId: orderId || undefined,
          }),
        });

        const data = await res.json();
        if (data.success) {
          setStatus("success");
        } else {
          setStatus("error");
          setErrorMsg(data.error || "Payment verification failed.");
        }
      } catch (err: any) {
        setStatus("error");
        setErrorMsg(err.message || "An error occurred.");
      }
    };

    verifyPayment();
  }, [formId, sessionId, paymentId]);

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        <p className="text-gray-500 font-medium">Verifying your payment...</p>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 text-center">
        <XCircle className="w-16 h-16 text-red-500" />
        <h1 className="text-2xl font-bold text-gray-800">Something went wrong</h1>
        <p className="text-gray-500">{errorMsg}</p>
        <button
          onClick={() => window.history.back()}
          className="mt-4 px-6 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-4 text-center">
      <CheckCircle className="w-16 h-16 text-green-500" />
      <h1 className="text-3xl font-bold text-gray-800">Thank You!</h1>
      <p className="text-gray-600 text-lg">Your submission has been received successfully.</p>
      <div className="mt-8">
        <button
          onClick={() => window.close()}
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700"
        >
          Close Window
        </button>
      </div>
    </div>
  );
}

export default function SubmitSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 md:p-12 rounded-2xl shadow-xl max-w-md w-full border border-gray-100">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            <p className="text-gray-500 font-medium">Loading...</p>
          </div>
        }>
          <SuccessContent />
        </Suspense>
      </div>
    </div>
  );
}
