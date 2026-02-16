"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { useAuthStore } from "@/stores/auth";
import api from "@/lib/api";
import type { Subscription, Product } from "@/types";

export default function SubscriptionPage() {
  const user = useAuthStore((s) => s.user);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [subData, prodData] = await Promise.all([
          api.get("/subscriptions/me").catch(() => null) as Promise<unknown>,
          api.get("/subscriptions/products") as unknown as Promise<Product[]>,
        ]);
        if (subData) setSubscription(subData as Subscription);
        setProducts(prodData || []);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const isPremium = user?.subscriptionTier === "PREMIUM";

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="구독 관리" showBack />

      <div className="px-4 pt-6">
        {/* Current plan */}
        <div className={`rounded-2xl p-6 ${isPremium ? "bg-gradient-to-r from-primary to-secondary text-white" : "border border-border bg-card"}`}>
          <p className="text-xs font-medium opacity-80">현재 플랜</p>
          <h2 className="mt-1 text-xl font-bold">{isPremium ? "Premium" : "Free"}</h2>
          {subscription && (
            <p className="mt-2 text-sm opacity-80">
              {new Date(subscription.endDate).toLocaleDateString("ko-KR")}까지
            </p>
          )}
        </div>

        {/* Products */}
        {!isPremium && (
          <div className="mt-6">
            <h3 className="mb-3 text-sm font-semibold text-foreground">프리미엄 업그레이드</h3>
            {loading ? (
              <div className="flex justify-center py-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" />
              </div>
            ) : (
              <div className="space-y-3">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-xl border border-border p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">{product.name}</p>
                      <p className="text-xs text-muted">{product.durationMonths}개월</p>
                    </div>
                    <button className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                      {product.price.toLocaleString()}원
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
