const siteHeader = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const backToTop = document.getElementById("backToTop");
const filterButtons = document.querySelectorAll(".filter-btn");
const menuCards = document.querySelectorAll(".menu-card");

// Cart Elements
const cartPill = document.getElementById("cartPill");
const cartCount = document.getElementById("cartCount");
const cartOverlay = document.getElementById("cartOverlay");
const cartDrawer = document.getElementById("cartDrawer");
const closeCartBtn = document.getElementById("closeCartBtn");
const cartItemsContainer = document.getElementById("cartItemsContainer");
const cartTotalPrice = document.getElementById("cartTotalPrice");
const whatsappCheckoutBtn = document.getElementById("whatsappCheckoutBtn");

let cart = [];

function showToast(message) {
  let toast = document.querySelector(".toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<span>✅</span><strong>${message}</strong>`;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// Drawer Toggle
function toggleCart(show) {
  if (show) {
    cartOverlay.classList.add("show");
    cartDrawer.classList.add("open");
    document.body.style.overflow = "hidden";
  } else {
    cartOverlay.classList.remove("show");
    cartDrawer.classList.remove("open");
    document.body.style.overflow = "";
  }
}

cartPill.addEventListener("click", () => toggleCart(true));
closeCartBtn.addEventListener("click", () => toggleCart(false));
cartOverlay.addEventListener("click", () => toggleCart(false));

// Cart Logic
function renderCart() {
  cartItemsContainer.innerHTML = "";
  let total = 0;
  let count = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<div class="empty-cart-msg">السلة فارغة حالياً 🛒</div>';
    cartTotalPrice.textContent = "$0.00";
    cartCount.textContent = "0";
    return;
  }

  cart.forEach((item, index) => {
    total += item.price * item.quantity;
    count += item.quantity;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <div class="cart-item-details">
        <h4 class="cart-item-title">${item.name}</h4>
        <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
      </div>
      <div class="cart-item-controls">
        <button class="qty-btn" aria-label="زيادة الكمية" onclick="updateQuantity(${index}, 1)">+</button>
        <span class="item-qty" aria-live="polite">${item.quantity}</span>
        <button class="qty-btn ${item.quantity === 1 ? 'delete' : ''}" aria-label="إنقاص الكمية أو حذفها" onclick="updateQuantity(${index}, -1)">
          ${item.quantity === 1 ? '🗑️' : '-'}
        </button>
      </div>
    `;
    cartItemsContainer.appendChild(div);
  });

  cartTotalPrice.textContent = `$${total.toFixed(2)}`;
  cartCount.textContent = count;
}

window.updateQuantity = (index, change) => {
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
};

document.querySelectorAll(".add-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".menu-card");
    const itemName = card.dataset.name;
    const priceText = card.querySelector(".menu-bottom strong").textContent;
    const price = parseFloat(priceText.replace("$", ""));
    const imgEl = card.querySelector(".menu-thumb img");
    // fallback to emoji or placeholder if no image exists
    const img = imgEl ? imgEl.src : "assets/premium_pizza.png";

    const existingItem = cart.find((i) => i.name === itemName);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name: itemName, price, quantity: 1, img });
    }

    renderCart();
    showToast(`تمت إضافة ${itemName} للسلة`);
    
    // Animate cart pill
    cartPill.style.transition = "transform 0.2s ease";
    cartPill.style.transform = "scale(1.1)";
    setTimeout(() => cartPill.style.transform = "scale(1)", 200);
  });
});

document.querySelectorAll(".offer-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".offer-card");
    const offerName = button.dataset.offer;
    const priceText = card.querySelector("strong").textContent;
    const price = parseFloat(priceText.replace("$", ""));
    const img = "assets/premium_pizza.png"; // Default image for offers

    const existingItem = cart.find((i) => i.name === offerName);
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({ name: offerName, price, quantity: 1, img });
    }

    renderCart();
    showToast(`تم إضافة ${offerName} للسلة`);
  });
});

// WhatsApp Checkout
whatsappCheckoutBtn.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("السلة فارغة!");
    return;
  }

  let text = "مرحباً مطعم بيتزا السلطان، أريد طلب:\n\n";
  let total = 0;

  cart.forEach((item) => {
    text += `- ${item.quantity}x ${item.name} ($${(item.price * item.quantity).toFixed(2)})\n`;
    total += item.price * item.quantity;
  });

  text += `\nالإجمالي: $${total.toFixed(2)}`;
  
  const phone = "967772582463"; // Client's real WhatsApp number
  const encodedText = encodeURIComponent(text);
  window.open(`https://wa.me/${phone}?text=${encodedText}`, "_blank");
});

// UI & Animations
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("show");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("show");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("scrolled", window.scrollY > 60);
  backToTop.classList.toggle("show", window.scrollY > 520);
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((btn) => btn.classList.remove("active"));
    button.classList.add("active");

    menuCards.forEach((card) => {
      const shouldShow = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("hide", !shouldShow);
    });
  });
});

// Auto-stagger menu cards
const menuGrid = document.getElementById("menuGrid");
if (menuGrid) {
  menuGrid.querySelectorAll(".menu-card").forEach((card, i) => {
    card.classList.add("reveal-flip");
    card.classList.add(`delay-${(i % 8) + 1}`);
  });
}

// Unified reveal observer for all animation classes
const ANIM_CLASSES = [".reveal", ".reveal-left", ".reveal-right", ".reveal-scale", ".reveal-flip"];
const allAnimated = document.querySelectorAll(ANIM_CLASSES.join(","));

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });

allAnimated.forEach((el) => revealObserver.observe(el));

const sections = document.querySelectorAll(".observe-section");
const navItems = document.querySelectorAll(".nav-links a");

const activeObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px", threshold: 0.01 });

sections.forEach((section) => activeObserver.observe(section));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    navLinks.classList.remove("show");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    toggleCart(false);
  }
});
