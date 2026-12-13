import Image from "next/image";
import fontAuthorLogo from "@/assets/images/font_mini_logo.png";

// Tarih her ortamda aynı günü göstersin diye saat dilimi sabit (sunucu/tarayıcı uyuşmazlığı olmaz)
const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value?.slice?.(0, 10) || "";
  return date.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });
};

const PostMetaData = ({ authorName, publishDate, readingTime }) => {
  return (
    <div className="flex justify-start items-center gap-2 font-inter">
      <div className="flex justify-center items-center">
        <Image className="w-10 h-10" src={fontAuthorLogo} alt="" />
      </div>

      <div className="flex flex-col text-left">
        <p className="font-medium text-primaryBlack">{authorName}</p>
        <div className="flex justify-start items-center gap-1">
          <time dateTime={publishDate} className="text-sm text-[#697586]">
            {formatDate(publishDate)}
          </time>
          <div className="w-1 h-1 bg-[#697586] rounded-full"></div>
          <p className="text-sm text-[#697586]">{readingTime}</p>
        </div>
      </div>
    </div>
  );
};

export default PostMetaData;
