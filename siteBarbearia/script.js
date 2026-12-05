(() => {
  const WHATSAPP_NUMBER = "5522999999999";

  // 1. Scrolled header separation
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // 2. Interactive WhatsApp booking composer
  const serviceInputs = document.querySelectorAll('input[name="service"]');
  const periodInputs = document.querySelectorAll('input[name="period"]');
  const daySelect = document.getElementById("booking-day");
  const summaryService = document.getElementById("summary-service");
  const summaryPrice = document.getElementById("summary-price");
  const summaryPreview = document.getElementById("summary-preview");
  const bookingCta = document.getElementById("booking-cta");

  const updateBooking = () => {
    const selectedService = document.querySelector('input[name="service"]:checked');
    const selectedPeriod = document.querySelector('input[name="period"]:checked');
    if (!selectedService || !selectedPeriod || !daySelect || !bookingCta) return;

    const serviceName = selectedService.value;
    const price = selectedService.dataset.price || "";
    const periodText = selectedPeriod.value;
    const dayText = daySelect.value;

    if (summaryService) summaryService.textContent = serviceName;
    if (summaryPrice) summaryPrice.textContent = `R$ ${price}`;
    if (summaryPreview) {
      summaryPreview.textContent = `Horário para ${dayText}, período da ${periodText}.`;
    }

    const message = `Olá, quero agendar ${serviceName} (R$ ${price}) para ${dayText}, no período da ${periodText}, na Barbearia Corte & Estilo.`;
    bookingCta.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  serviceInputs.forEach((input) => input.addEventListener("change", updateBooking));
  periodInputs.forEach((input) => input.addEventListener("change", updateBooking));
  if (daySelect) daySelect.addEventListener("change", updateBooking);
  updateBooking();

  // 3. Accessible gallery lightbox
  const galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");

  let activeIndex = 0;

  const renderLightbox = (index) => {
    const item = galleryItems[index];
    if (!item || !lightboxImg || !lightboxCaption) return;
    const img = item.querySelector("img");
    const caption = item.querySelector(".gallery-caption");
    if (!img) return;

    activeIndex = index;
    lightboxImg.src = img.getAttribute("src") || "";
    lightboxImg.alt = img.getAttribute("alt") || "";
    lightboxCaption.textContent = caption ? caption.textContent : img.alt;
  };

  const openLightbox = (index) => {
    if (!lightbox || typeof lightbox.showModal !== "function") return;
    renderLightbox(index);
    lightbox.showModal();
  };

  const stepLightbox = (delta) => {
    const nextIndex = (activeIndex + delta + galleryItems.length) % galleryItems.length;
    renderLightbox(nextIndex);
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index));
  });

  if (lightboxClose && lightbox) {
    lightboxClose.addEventListener("click", () => lightbox.close());
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  }

  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => stepLightbox(1));
  }

  if (lightbox) {
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      }
    });
  }

  // 4. Progressive scroll reveal (honors reduced motion)
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealNodes = document.querySelectorAll("[data-reveal]");

  if (!prefersReducedMotion && "IntersectionObserver" in window && revealNodes.length > 0) {
    document.documentElement.classList.add("js-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealNodes.forEach((node) => observer.observe(node));
  }
})();
