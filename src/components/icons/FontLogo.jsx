import Image from "next/image";

// Font Dijital Medya logosu. Satır içi SVG yerine tek bir statik dosya (public/font-logo.svg):
// sayfada 3 kez kullanıldığı için HTML'i ve RSC verisini ~40 KB şişiriyordu; dosya bir kez indirilip önbellekte kalır.
// Not: logo genelde aria-label'lı bir linkin içinde olduğundan alt boş bırakılır.
const FontLogo = ({ className, alt = "" }) => {
  return <Image src="/font-logo.svg" alt={alt} width={2601} height={881} unoptimized className={className} />;
};

export default FontLogo;
