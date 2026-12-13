import Image from "next/image";
import { ADDRESS, EMAIL, EMAIL_URL, MAPS_URL, PHONE_DISPLAY, PHONE_URL } from "@/lib/site";
import ContactItem from "@/components/ui/ContactItem";
import Facebook from "@/assets/headerIcons/facebook.svg";
import Linkedin from "@/assets/headerIcons/linkedin.webp";
import Instagram from "@/assets/headerIcons/instagram.svg";
import Youtube from "@/assets/headerIcons/youtube.svg";
import { Mail, Phone, MapPin } from "lucide-react";

const UpperHeader = () => {
  const socialLinks = [
    { href: "https://www.facebook.com/people/Font-Dijital-Medya-Hizmetleri/61573947961660/", icon: Facebook, label: "Facebook'ta Font Dijital Medya" },
    { href: "https://www.linkedin.com/company/font-dijital-medya", icon: Linkedin, label: "LinkedIn'de Font Dijital Medya" },
    { href: "https://www.instagram.com/fontdijitalmedya/", icon: Instagram, label: "Instagram'da Font Dijital Medya" },
    { href: "https://www.youtube.com/@fontdijitalmedya", icon: Youtube, label: "YouTube'da Font Dijital Medya" },
  ];

  return (
    <div className="focus-light bg-secondaryColor text-white py-2 font-inter">
      <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
        {/* Sol Taraf: İletişim Bilgileri */}
        <div className="flex items-center gap-x-6 max-md:hidden">
          <ContactItem icon={Mail} fill="#fff">
            <a href={EMAIL_URL}>{EMAIL}</a>
          </ContactItem>
          <ContactItem icon={Phone}>
            <a href={PHONE_URL}>{PHONE_DISPLAY}</a>
          </ContactItem>
          <ContactItem icon={MapPin}>
            <a href={MAPS_URL} target="_blank" rel="noopener noreferrer">
              {ADDRESS}
            </a>
          </ContactItem>
        </div>

        {/* Sağ Taraf: Sosyal Medya İkonları */}
        <ul className="flex items-center gap-x-2.5">
          {socialLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="w-8 h-8 flex justify-center items-center text-white border border-white p-2 rounded-full hover:opacity-80 transition-opacity"
              >
                <Image className="w-auto h-auto" src={link.icon} alt="" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default UpperHeader;
