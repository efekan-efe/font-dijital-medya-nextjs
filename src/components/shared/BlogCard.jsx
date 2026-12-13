"use client";

import { useState } from "react";
import Image from "next/image";
import PostCategoryBadge from "../ui/PostCategoryBadge";
import PostMetaData from "../ui/PostMetaData";
import Link from "next/link";

const BlogCard = ({ slug, image, categories, title, description, authorImg, authorName, readingTime, publishDate }) => {
  // Görsel inene kadar çerçevede yükleme parıltısı, inince yumuşak geçiş
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Link href={`/${slug}`} className="group w-full max-w-[23.25rem] h-full flex flex-col justify-start gap-2 p-1 rounded-2xl border border-[#E9E9E9] font-inter hover:shadow-lg transition-shadow duration-300 bg-white">
      <div className={`w-full rounded-t-xl overflow-hidden relative aspect-[3/2] ${imageLoaded ? "bg-softPink/40" : "skeleton-shimmer"}`}>
        <Image fill sizes="(min-width: 1024px) 372px, 90vw" onLoad={() => setImageLoaded(true)}
          className={`object-cover transition-[opacity,transform] duration-500 group-hover:scale-[1.03] ${imageLoaded ? "opacity-100" : "opacity-0"}`} src={image || "/placeholder-image.jpg"} alt="" />
      </div>

      <div className="p-3 pt-2 flex flex-col gap-3">
        <div className="flex justify-start items-center gap-2">
          <PostCategoryBadge category={categories} />
        </div>

        <div className="flex flex-col gap-2 text-primaryBlack">
          <h3 className="text-lg font-bold">{title}</h3>
          <p className="leading-[25px] line-clamp-3">{description}</p>
        </div>
      </div>
      <div className="p-3 pt-2 mt-auto">
        <PostMetaData authorImg={authorImg} authorName={authorName} readingTime={readingTime} publishDate={publishDate} />
      </div>
    </Link>
  );
};

export default BlogCard;
