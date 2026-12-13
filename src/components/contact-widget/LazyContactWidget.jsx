"use client";

import dynamic from "next/dynamic";

// İletişim bileşeni ilk 2,5 saniye zaten görünmüyor: ilk yükleme paketine girmesin,
// sayfa çizildikten sonra ayrı bir parça olarak yüklensin (LCP/ilk JS yükü küçülür).
const ContactWidget = dynamic(() => import("./ContactWidget"), { ssr: false });

export default function LazyContactWidget() {
  return <ContactWidget />;
}
