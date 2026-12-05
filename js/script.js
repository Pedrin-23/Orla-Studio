const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll(".nav-links a");
const revealElements = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main section[id]");
const form = document.querySelector("#contact-form");
const feedback = document.querySelector(".form-feedback");

// Controls the mobile menu and keeps accessibility attributes in sync.
function setMenuState(isOpen) {
  menuToggle.classList.toggle("is-active", isOpen);
  navPanel.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
}

menuToggle.addEventListener("click", () => {
  const isOpen = !navPanel.classList.contains("is-open");
  setMenuState(isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuState(false);
  }
});

// Adds header shadow after the first scroll.
function updateHeaderState() {
  header.classList.toggle("scrolled", window.scrollY > 12);
}

updateHeaderState();
window.addEventListener("scroll", updateHeaderState, { passive: true });

// Reveals content as it enters the viewport.
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => revealObserver.observe(element));

// Marks the active menu link based on the visible section.
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  {
    rootMargin: "-35% 0px -55% 0px",
    threshold: 0
  }
);

sections.forEach((section) => sectionObserver.observe(section));

// Formats the WhatsApp input as (XX) XXXXX-XXXX while typing.
const whatsappInput = document.querySelector("#whatsapp");
const submitButton = document.querySelector("#contact-submit");
const whatsappFollowup = document.querySelector("#form-whatsapp-followup");
const whatsappFollowupLink = document.querySelector("#form-whatsapp-link");
const ORLA_WHATSAPP_NUMBER = "55229XXXXXXXX";

function formatBrazilianPhone(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 2) {
    return digits.length ? `(${digits}` : "";
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

if (whatsappInput) {
  whatsappInput.addEventListener("input", (event) => {
    event.target.value = formatBrazilianPhone(event.target.value);
  });
}

function buildWhatsAppLeadUrl({ name, whatsapp, project, message }) {
  const text = [
    `Olá! Acabei de enviar um pedido de orçamento pelo site da Orla Studio.`,
    `Nome: ${name}`,
    `WhatsApp: ${whatsapp}`,
    `Interesse: ${project}`,
    `Mensagem: ${message}`
  ].join("\n");

  return `https://wa.me/${ORLA_WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

// Submits the quote form via fetch/POST to Formspree and offers immediate WhatsApp handoff.
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const formData = new FormData(form);
  const leadData = {
    name: String(formData.get("name") || "").trim(),
    whatsapp: String(formData.get("whatsapp") || "").trim(),
    project: String(formData.get("project") || "").trim(),
    message: String(formData.get("message") || "").trim()
  };
  const whatsappUrl = buildWhatsAppLeadUrl(leadData);

  feedback.classList.remove("is-success", "is-error");
  feedback.textContent = "Enviando sua solicitação...";
  if (whatsappFollowup) whatsappFollowup.hidden = true;
  if (submitButton) submitButton.disabled = true;

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
      headers: {
        Accept: "application/json"
      }
    });

    if (!response.ok) {
      throw new Error("Form submission failed");
    }

    feedback.classList.add("is-success");
    feedback.textContent = "Solicitação enviada! Clique abaixo para continuar no WhatsApp com seus dados já preenchidos.";

    if (whatsappFollowupLink && whatsappFollowup) {
      whatsappFollowupLink.href = whatsappUrl;
      whatsappFollowup.hidden = false;
    }

    form.reset();
  } catch (error) {
    feedback.classList.add("is-error");
    feedback.textContent = "Não foi possível enviar pelo formulário agora. Você pode mandar seus dados direto no WhatsApp abaixo:";

    if (whatsappFollowupLink && whatsappFollowup) {
      whatsappFollowupLink.href = whatsappUrl;
      whatsappFollowup.hidden = false;
    }
  } finally {
    if (submitButton) submitButton.disabled = false;
  }
});

// Keeps only one FAQ accordion item open at a time.
const faqItems = document.querySelectorAll(".faq-item");
faqItems.forEach((item) => {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    faqItems.forEach((other) => {
      if (other !== item && other.open) {
        other.open = false;
      }
    });
  });
});

// Accessible tab switching for the Dupla Trilha pricing section.
const pricingTabs = Array.from(document.querySelectorAll(".pricing-tab"));
const pricingPanels = Array.from(document.querySelectorAll(".pricing-panel"));

function activatePricingTab(selectedTab) {
  const targetPanelId = selectedTab.getAttribute("aria-controls");

  pricingTabs.forEach((tab) => {
    const isSelected = tab === selectedTab;
    tab.classList.toggle("is-active", isSelected);
    tab.setAttribute("aria-selected", String(isSelected));
    tab.setAttribute("tabindex", isSelected ? "0" : "-1");
  });

  pricingPanels.forEach((panel) => {
    panel.hidden = panel.id !== targetPanelId;
  });
}

pricingTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activatePricingTab(tab));

  tab.addEventListener("keydown", (event) => {
    let nextIndex = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % pricingTabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + pricingTabs.length) % pricingTabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = pricingTabs.length - 1;
    }

    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = pricingTabs[nextIndex];
    activatePricingTab(nextTab);
    nextTab.focus();
  });
});
