"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const timer = setTimeout(() => {
      if (token) {
        router.replace("/home");
      } else {
        router.replace("/login");
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="relative h-40 w-32">
          <Image
            src="/assets/branding/logo-vertical.svg"
            alt="다락"
            fill
            className="object-contain"
            priority
          />
        </div>
        <p className="text-sm text-muted">소중한 관계를 위한 기억 저장소</p>
      </div>
      <div className="mt-12">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    </div>
  );
}
