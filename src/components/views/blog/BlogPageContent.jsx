"use client";

import React, { useState, useRef } from "react";
import Breadcrumb from "@/components/shared/Breadcrumb";
import BlogCard from "@/components/shared/BlogCard";
import RocketIcon from "@/components/icons/RocketIcon";
import WebIcon from "@/components/icons/WebIcon";
import NewIdeaIcon from "@/components/icons/NewIdeaIcon";
import { SearchCheck, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";

// Yazılar sunucuda çekilip prop olarak gelir (bkz. src/lib/blog.js); burada yalnızca filtreleme ve sayfalama yapılır.
export default function BlogPageContent({ posts = [] }) {
  const container = useRef(null);

  // --- STATE YÖNETİMİ ---
  const [selectedCategory, setSelectedCategory] = useState("Tümü");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 9;

  // --- İÇERİK SABİTLERİ ---
  const badgeContent = (
    <p className="text-primaryBlack w-full font-medium">
      <span className="text-primaryColor px-1">Dijital Dünya’daki</span>
      Dostunuz
    </p>
  );

  const titleContent = (
    <>
      Başarı için <br />
      <span className="text-primaryColor px-1">Dijital Pazarlama</span> İpuçları
    </>
  );

  const allCategories = [
    { title: "Tümü", icon: "" },
    { title: "Dijital Pazarlama", icon: <RocketIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "E-Ticaret Web Sitesi", icon: <WebIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "Google Reklam", icon: <NewIdeaIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "Web Hizmetleri", icon: <SearchCheck className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "Sosyal Medya", icon: <RocketIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "Sosyal Medya Reklam", icon: <RocketIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
    { title: "Uncategorized", icon: <WebIcon className="fill-none stroke-primaryColor w-[18px] h-[18px]" /> },
  ];

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (categoryTitle) => {
    setSelectedCategory(categoryTitle);
    setCurrentPage(1);
  };

  const activeCategoryNames = new Set();
  posts.forEach((post) => post.categoryNames.forEach((name) => activeCategoryNames.add(name)));

  const visibleCategories = allCategories.filter((category) => {
    if (category.title === "Tümü") return true;
    return activeCategoryNames.has(category.title);
  });

  const filteredPosts = posts.filter((post) => {
    const matchesCategory = selectedCategory === "Tümü" || post.categoryNames.includes(selectedCategory);
    const matchesSearch = post.title.toLocaleLowerCase("tr").includes(searchTerm.trim().toLocaleLowerCase("tr"));
    return matchesCategory && matchesSearch;
  });

  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);
  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);



  return (
    <div ref={container} data-reveal className="font-inter">
      <Breadcrumb badgeContent={badgeContent} titleContent={titleContent} search={true} searchTerm={searchTerm} onSearchChange={handleSearchChange} />

      <div className="max-w-7xl mx-auto py-5">
        {/* Kategori Butonları */}
        <div className="max-w-7xl p-5 w-full flex justify-between items-center max-sm:flex-col max-sm:gap-5">
          <div className="w-full flex justify-start items-center flex-wrap gap-2">
            {visibleCategories.map((category, index) => (
              <button
                className={`category-btn flex justify-start items-center gap-1 rounded-full w-fit border border-primaryColor py-2 px-4 cursor-pointer transition-colors duration-200 max-sm:w-full max-sm:text-sm ${
                  selectedCategory === category.title ? "bg-primaryColor" : "bg-transparent hover:bg-primaryColor/10"
                }`}
                key={index}
                onClick={() => handleCategoryChange(category.title)}
              >
                {category.icon
                  ? React.cloneElement(category.icon, {
                      className: `fill-none w-[18px] h-[18px] ${selectedCategory === category.title ? "stroke-white" : "stroke-primaryColor"}`,
                    })
                  : null}
                <p className={`${selectedCategory === category.title ? "text-white" : "text-primaryColor"}`}>{category.title}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Blog Kartları Listesi */}
        <div className="flex flex-wrap justify-center items-stretch gap-6 px-1 min-h-[400px]">
          {currentPosts.length > 0 ? (
            currentPosts.map((post) => (
              <div key={post.id} className="blog-card-item h-full">
                <BlogCard {...post} />
              </div>
            ))
          ) : (
            <div className="w-full text-center py-10 text-gray-500">Aradığınız kriterlere uygun yazı bulunamadı.</div>
          )}
        </div>

        {/* Sayfalama */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-10 mb-5">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`p-2 rounded-full border border-primaryColor transition-colors ${currentPage === 1 ? "opacity-50 cursor-not-allowed text-primaryColor" : "hover:bg-primaryColor hover:text-white text-primaryColor"}`}
            >
              <ChevronLeft size={20} />
            </button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                onClick={() => paginate(index + 1)}
                className={`w-10 h-10 rounded-full border border-primaryColor flex justify-center items-center font-medium transition-colors ${
                  currentPage === index + 1 ? "bg-primaryColor text-white" : "bg-transparent text-primaryColor hover:bg-primaryColor/10"
                }`}
              >
                {index + 1}
              </button>
            ))}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`p-2 rounded-full border border-primaryColor transition-colors ${currentPage === totalPages ? "opacity-50 cursor-not-allowed text-primaryColor" : "hover:bg-primaryColor hover:text-white text-primaryColor"}`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
