"use client";

import { Search } from "lucide-react";
import { CustomButton } from "@/components/ui/CustomButton";
import { goToAnalysisForm } from "@/components/layout/SmoothScroll";

// "Ücretsiz Analiz Al" butonu: ana sayfadaysa forma kaydırır, değilse /#analysisForm'a gider.
// Ayrı küçük istemci bileşeni: kullanıldığı bölümler sunucu bileşeni olarak kalabilsin.
export default function AnalysisFormButton({ className = "", size = "md", variant = "filledButton", children = "Ücretsiz Analiz Al" }) {
  return (
    <CustomButton href="/#analysisForm" onClick={goToAnalysisForm} variant={variant} size={size} iconLeft={Search} className={className}>
      {children}
    </CustomButton>
  );
}
