import React, { useEffect, useRef, useState } from "react";

export const Carousel = ({ images = [], path = "", title = "Project" }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    const viewport = carouselRef.current;
    if (!viewport || images.length <= 1) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-index"));
            if (!Number.isNaN(idx)) setCurrentSlide(idx);
          }
        });
      },
      {
        root: viewport,
        rootMargin: "0px",
        threshold: 0.6,
      }
    );

    Array.from(viewport.children).forEach((child) => observer.observe(child));

    return () => observer.disconnect();
  }, [images.length]);

  const goToSlide = (targetIndex) => {
    if (!carouselRef.current || !containerRef.current || images.length <= 1) return;
    const bounded = (targetIndex + images.length) % images.length;
    const containerWidth = containerRef.current.clientWidth;
    carouselRef.current.scrollTo({
      left: bounded * containerWidth,
      behavior: "smooth",
    });
    setCurrentSlide(bounded);
  };

  const hasMultiple = images.length > 1;

  return (
    <div
      className="relative flex justify-center items-center w-full bg-[#090a0d] overflow-hidden"
      ref={containerRef}
    >
      <ul
        className="carousel-viewport flex w-full h-full scroll-smooth snap-x snap-mandatory overflow-x-auto overflow-y-hidden"
        ref={carouselRef}
      >
        {images.map((image, index) => (
          <li
            className="flex-shrink-0 flex-grow-0 snap-start snap-always w-full flex items-center justify-center"
            key={image}
            data-index={index}
          >
            <img
              className="w-full h-full aspect-video object-contain bg-[#090a0d]"
              src={`/projects/${path}/${image}`}
              alt={`${title} screenshot ${index + 1}`}
              loading="lazy"
            />
          </li>
        ))}
      </ul>

      {hasMultiple && (
        <>
          <button
            type="button"
            aria-label="Previous screenshot"
            className="absolute left-3 inline-flex justify-center items-center h-9 w-9 rounded-full text-white bg-black/60 hover:bg-black/80 transition-colors"
            onClick={() => goToSlide(currentSlide - 1)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              stroke="currentColor"
              height="16"
              width="16"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 19.5L8.25 12l7.5-7.5"
              />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Next screenshot"
            className="absolute right-3 inline-flex justify-center items-center h-9 w-9 rounded-full text-white bg-black/60 hover:bg-black/80 transition-colors"
            onClick={() => goToSlide(currentSlide + 1)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2.2"
              stroke="currentColor"
              height="16"
              width="16"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M8.25 4.5l7.5 7.5-7.5 7.5"
              />
            </svg>
          </button>

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/60">
            {images.map((img, idx) => (
              <button
                key={img}
                type="button"
                aria-label={`View screenshot ${idx + 1}`}
                aria-current={idx === currentSlide ? "true" : "false"}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === currentSlide
                    ? "w-5 bg-white"
                    : "w-1.5 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>

          <span className="tabular-nums absolute right-3 bottom-3 py-1 px-2.5 bg-black/60 rounded-full text-white text-xs font-semibold">
            {currentSlide + 1} / {images.length}
          </span>
        </>
      )}
    </div>
  );
};
