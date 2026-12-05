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
      { root: viewport, threshold: 0.6 }
    );

    Array.from(viewport.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [images.length]);

  const goToSlide = (targetIndex) => {
    if (!carouselRef.current || !containerRef.current || images.length <= 1) {
      return;
    }
    const bounded = (targetIndex + images.length) % images.length;
    const width = containerRef.current.clientWidth;
    carouselRef.current.scrollTo({ left: bounded * width, behavior: "smooth" });
    setCurrentSlide(bounded);
  };

  return (
    <div ref={containerRef} style={{ width: "100%", position: "relative" }}>
      <ul className="carousel-viewport" ref={carouselRef}>
        {images.map((image, index) => (
          <li className="carousel-slide" key={image} data-index={index}>
            <img
              src={`/projects/${path}/${image}`}
              alt={`${title} screen ${index + 1}`}
              width="1280"
              height="720"
              loading="lazy"
            />
          </li>
        ))}
      </ul>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="carousel-ctrl carousel-ctrl--prev"
            aria-label="Previous screenshot"
            onClick={() => goToSlide(currentSlide - 1)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <button
            type="button"
            className="carousel-ctrl carousel-ctrl--next"
            aria-label="Next screenshot"
            onClick={() => goToSlide(currentSlide + 1)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
};
