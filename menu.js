"use strict";

const featureItems = [
    {
        id: "hot-today",
        name: "قهوة اليوم",
        image: "./assets/menu/hot-today.webp",
        description: "قهوة اليوم تُقدّم ساخنة.",
        alt: "قهوة اليوم الساخنة في كوب ورقي أبيض بشعار مَهَل",
    },
    {
        id: "spanish-latte",
        name: "سبانيش لاتيه",
        image: "./assets/spanish-latte-cutout.webp",
        description: "إسبريسو بطبقات من الحليب البارد وحلاوة خفيفة.",
        alt: "سبانيش لاتيه بارد في كوب بلاستيك شفاف بشعار مَهَل",
    },
    {
        id: "flat-white",
        name: "فلات وايت",
        image: "./assets/flat-white-cutout.webp",
        description: "دبل إسبريسو مع حليب مبخّر ورغوة ناعمة.",
        alt: "فلات وايت في كوب ورقي أبيض بشعار مَهَل",
    },
    {
        id: "cold-matcha",
        name: "ماتشا",
        image: "./assets/menu/cold-matcha.webp",
        description: "ماتشا باردة بالحليب والثلج.",
        alt: "ماتشا باردة في كوب بلاستيك شفاف بشعار مَهَل",
    },
];

const menuGroups = [
    {
        id: "menu-hot",
        title: "مشروبات حارة",
        presentation: "cup",
        items: [
            { id: "hot-today", name: "قهوة اليوم", price: 12 },
            { id: "hot-v60", name: "V60 ", price: 17 },
            { id: "hot-latte", name: "لاتيه", price: 18 },
            { id: "hot-chocolate", name: "هوت شوكليت", price: 18 },
            { id: "hot-flat-white", name: "فلات وايت", price: 19 },
            { id: "hot-espresso", name: "قهوة ايطاليه", price: 12 },
        ],
    },
    {
        id: "menu-cold",
        title: "مشروبات باردة",
        presentation: "cup",
        items: [
            { id: "cold-today", name: "قهوة اليوم", price: 14 },
            { id: "cold-v60", name: "V60 ", price: 19 },
            { id: "cold-spanish", name: "سبانيش لاتيه", price: 22 },
            { id: "cold-chocolate", name: "ايس شوكليت", price: 20 },
            { id: "cold-matcha", name: "ماتشا", price: 24 },
            { id: "cold-mojito", name: "موهيتو", price: 20 },
        ],
    },
    {
        id: "menu-desserts",
        title: "حلويات",
        presentation: "plate",
        items: [
            { id: "dessert-matilda", name: "كيكة شوكلاته ", price: 26 },
            { id: "dessert-honey", name: "كيكة عسل", price: 25 },
            { id: "dessert-cheesecake", name: "سان سباستيان", price: 27 },
            {
                id: "dessert-skillet",
                name: "صاج كوكيز",
                price: 29,
                presentation: "skillet",
                description: "كوكيز بصاج أسود مع آيسكريم وصوص شوكولاتة.",
            },
            { id: "dessert-waffle", name: "وافل", price: 24 },
        ],
    },
];

const numbers = new Intl.NumberFormat("ar-SA-u-nu-arab");
const menuImagePath = (item) => `./assets/menu/${item.id}.webp`;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setPrice(element, price) {
    if (price == null) {
        element.textContent = "— ر.س";
        element.setAttribute("aria-label", "السعر يضاف لاحقًا");
    } else {
        element.textContent = `${numbers.format(price)} ر.س`;
        element.removeAttribute("aria-label");
    }
}

function setProductArt(art, item, image, alt = item.alt ?? item.name) {
    const photo = art.querySelector(".product-photo");
    art.dataset.product = item.id;
    art.dataset.presentation = item.presentation ?? "cup";
    photo.src = image;
    photo.alt = alt;
    art.querySelector(".product-mark").hidden = item.presentation === "skillet";
}

// Shape the full Arabic line first, then bend its pixels along the existing
// SVG curve. This avoids WebKit's right-to-left textPath layout bug.
function renderCurvedLabel(svg) {
    const label = svg.querySelector("textPath").textContent.trim();
    const curve = svg.querySelector("path");
    const style = getComputedStyle(svg);
    const color = getComputedStyle(svg.querySelector("text")).fill;
    let fontSize = parseFloat(style.fontSize);
    const fontFamily = style.fontFamily;
    const fontWeight = style.fontWeight;

    // Both the desktop and mobile versions need graphics, even when hidden.
    if (style.display === "none") {
        svg.style.display = "block";
        svg.style.position = "absolute";
        svg.style.visibility = "hidden";
    }
    const length = curve.getTotalLength();
    if (length <= 0) throw new Error("The text curve could not be measured.");

    const source = document.createElement("canvas");
    source.dir = "rtl";
    const sourceContext = source.getContext("2d");
    function setTextStyle() {
        sourceContext.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
        sourceContext.direction = "rtl";
        sourceContext.textAlign = "left";
        sourceContext.textBaseline = "alphabetic";
    }

    setTextStyle();
    let metrics = sourceContext.measureText(label);
    if (metrics.width > length - 6) {
        fontSize *= (length - 6) / metrics.width;
        setTextStyle();
        metrics = sourceContext.measureText(label);
    }

    const resolution = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    const padding = Math.ceil(fontSize * .12);
    const baseline = Math.ceil(Math.max(fontSize, metrics.actualBoundingBoxAscent || 0)) + padding;
    const descent = Math.ceil(Math.max(fontSize * .35, metrics.actualBoundingBoxDescent || 0)) + padding;
    source.width = Math.ceil((metrics.width + 2 * padding) * resolution);
    source.height = Math.ceil((baseline + descent) * resolution);
    sourceContext.scale(resolution, resolution);
    setTextStyle();
    sourceContext.fillStyle = color;
    sourceContext.fillText(label, padding, baseline);

    const canvas = document.createElement("canvas");
    canvas.className = svg.getAttribute("class") || "";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = Math.round(svg.viewBox.baseVal.width * resolution);
    canvas.height = Math.round(svg.viewBox.baseVal.height * resolution);
    const context = canvas.getContext("2d");
    context.scale(resolution, resolution);
    const start = (length - metrics.width) / 2 - padding;
    const stripSize = Math.ceil(2 * resolution);

    for (let x = 0; x < source.width; x += stripSize) {
        const center = (x + Math.min(stripSize, source.width - x) / 2) / resolution;
        const distance = start + center;
        const position = curve.getPointAtLength(distance);
        const before = curve.getPointAtLength(distance - .5);
        const after = curve.getPointAtLength(distance + .5);
        const angle = Math.atan2(after.y - before.y, after.x - before.x);
        // A small overlap keeps adjoining slices continuous on the curve.
        const left = Math.max(0, x - 1);
        const right = Math.min(source.width, x + stripSize + 1);
        context.save();
        context.translate(position.x, position.y);
        context.rotate(angle);
        context.drawImage(source, left, 0, right - left, source.height,
            left / resolution - center, -baseline,
            (right - left) / resolution, source.height / resolution);
        context.restore();
    }

    svg.replaceWith(canvas);
}

function renderCurvedLabels() {
    const headline = document.querySelector("#headline-text").textContent;
    for (const title of document.querySelectorAll(".showcase-arc textPath")) {
        title.textContent = headline;
    }

    for (const svg of document.querySelectorAll(".showcase-arc, .menu-product-title svg")) {
        try {
            renderCurvedLabel(svg);
        } catch {
            // Readable horizontal Arabic is a safe fallback without Canvas.
            const fallback = document.createElement("span");
            fallback.className = svg.getAttribute("class") || "";
            fallback.classList.add("curve-fallback");
            fallback.setAttribute("aria-hidden", "true");
            fallback.textContent = svg.querySelector("textPath").textContent.trim();
            svg.replaceWith(fallback);
        }
    }
}

const feature = {
    copy: document.querySelector("#feature-copy"),
    name: document.querySelector("#feature-name"),
    description: document.querySelector("#feature-description"),
    art: document.querySelector("#feature-art"),
    visual: document.querySelector("#feature-visual"),
};
let featureIndex = 0;
let departingShot;

const dots = featureItems.map((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "feature-dot";
    button.setAttribute("aria-label", item.name);
    button.setAttribute("aria-current", String(index === 0));
    button.addEventListener("click", () => showFeature(index));
    return button;
});

document.querySelector("#feature-dots").append(...dots);

function animateFeature(direction, dragOffset) {
    departingShot?.remove();

    const shot = feature.art.cloneNode(true);
    shot.removeAttribute("id");
    shot.querySelector(".product-photo").removeAttribute("id");
    shot.setAttribute("aria-hidden", "true");

    const cup = feature.art.querySelector(".feature-float");
    const frozenCup = shot.querySelector(".feature-float");
    frozenCup.style.transform = getComputedStyle(cup).transform;
    frozenCup.style.animation = "none";
    frozenCup.style.transition = "none";
    frozenCup.style.translate = "none";

    const currentTransform = getComputedStyle(feature.art).transform;
    const currentOpacity = getComputedStyle(feature.art).opacity;
    const travel = Math.min(feature.visual.clientWidth * .43, 230) * direction;
    feature.art.getAnimations().forEach((animation) => animation.cancel());
    feature.copy.getAnimations().forEach((animation) => animation.cancel());
    feature.visual.prepend(shot);
    departingShot = shot;

    shot.animate([
        {
            transform: `translateX(${dragOffset}px) ${currentTransform === "none" ? "" : currentTransform}`,
            opacity: currentOpacity,
        },
        { transform: `translate3d(${-travel}px, -28px, 0) rotate(${-15 * direction}deg) scale(.88)`, opacity: 0 },
    ], { duration: 365, easing: "cubic-bezier(.36,.1,.72,.42)", fill: "forwards" }).addEventListener("finish", () => {
        shot.remove();
        if (departingShot === shot) departingShot = undefined;
    }, { once: true });

    feature.art.animate([
        { transform: `translate3d(${travel}px, 38px, 0) rotate(${14 * direction}deg) scale(.88)`, opacity: 0 },
        { transform: "translate3d(0, 0, 0) rotate(0) scale(1)", opacity: 1 },
    ], { duration: 625, easing: "cubic-bezier(.18,.84,.3,1)", fill: "backwards" });

    feature.copy.animate([
        { transform: "translateY(16px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
    ], { duration: 420, delay: 85, easing: "ease-out", fill: "backwards" });
}

function showFeature(index, direction = Math.sign(index - featureIndex), dragOffset = 0) {
    const nextIndex = (index + featureItems.length) % featureItems.length;
    if (nextIndex === featureIndex) return;

    if (!reducedMotion.matches) animateFeature(direction, dragOffset);
    featureIndex = nextIndex;
    const item = featureItems[featureIndex];
    feature.name.textContent = item.name;
    feature.description.textContent = item.description;
    feature.visual.dataset.product = item.id;
    setProductArt(feature.art, item, item.image);

    for (const [dotIndex, dot] of dots.entries()) {
        dot.setAttribute("aria-current", String(dotIndex === featureIndex));
    }
}

function playFeatureEntrance() {
    if (reducedMotion.matches) return;
    feature.art.animate([
        { transform: "translateY(70px) rotate(-12deg) scale(.88)", opacity: 0 },
        { transform: "translateY(0) rotate(0) scale(1)", opacity: 1 },
    ], { duration: 850, easing: "cubic-bezier(.23,.86,.28,1)" });
}

const intro = document.querySelector("#site-intro");
if (intro.open) {
    intro.addEventListener("close", playFeatureEntrance, { once: true });
} else {
    playFeatureEntrance();
}

document.querySelector("#feature-previous").addEventListener("click", () => showFeature(featureIndex - 1));
document.querySelector("#feature-next").addEventListener("click", () => showFeature(featureIndex + 1));
document.querySelector(".feature-controls").addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showFeature(featureIndex + (event.key === "ArrowLeft" ? 1 : -1));
    dots[featureIndex].focus();
});

const motionToggle = document.querySelector("#motion-toggle");
motionToggle.addEventListener("click", () => {
    const paused = feature.visual.dataset.motion !== "paused";
    feature.visual.dataset.motion = paused ? "paused" : "playing";
    motionToggle.setAttribute("aria-label", paused ? "تشغيل الحركة التلقائية" : "إيقاف حركة الكوب");
});

let drag;
feature.visual.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, offset: 0 };
    feature.visual.classList.add("is-dragging");
    feature.visual.setPointerCapture(event.pointerId);
});

feature.visual.addEventListener("pointermove", (event) => {
    if (drag?.id !== event.pointerId || reducedMotion.matches) return;
    const distanceX = event.clientX - drag.x;
    const distanceY = event.clientY - drag.y;
    if (Math.abs(distanceX) <= Math.abs(distanceY)) return;
    const limit = feature.visual.clientWidth * .34;
    drag.offset = Math.max(-limit, Math.min(limit, distanceX * .85));
    feature.art.style.setProperty("--drag-x", `${drag.offset}px`);
    feature.art.style.setProperty("--drag-angle", `${drag.offset / 15}deg`);
});

function clearDrag() {
    drag = undefined;
    feature.visual.classList.remove("is-dragging");
    feature.art.style.removeProperty("--drag-x");
    feature.art.style.removeProperty("--drag-angle");
}

feature.visual.addEventListener("pointerup", (event) => {
    if (drag?.id !== event.pointerId) return;
    const distanceX = event.clientX - drag.x;
    const distanceY = event.clientY - drag.y;
    const offset = drag.offset;
    clearDrag();
    if (Math.abs(distanceX) > 44 && Math.abs(distanceX) > Math.abs(distanceY) * 1.4) {
        const direction = distanceX < 0 ? 1 : -1;
        showFeature(featureIndex + direction, direction, offset);
    }
});

feature.visual.addEventListener("pointercancel", clearDrag);
feature.visual.addEventListener("lostpointercapture", clearDrag);

const menu = document.querySelector("#menu");
const menuTabs = document.querySelector("#menu-tabs");
const menuCategories = document.querySelector("#menu-categories");
const dialog = document.querySelector("#item-dialog");
const dialogArt = document.querySelector("#dialog-art");
const dialogContent = {
    title: document.querySelector("#dialog-title"),
    category: document.querySelector("#dialog-category"),
    description: document.querySelector("#dialog-description"),
    price: document.querySelector("#dialog-price"),
};

function openItem(item, category) {
    setProductArt(dialogArt, item, menuImagePath(item));
    dialogContent.title.textContent = item.name;
    dialogContent.category.textContent = category;
    dialogContent.description.textContent = item.description ?? "";
    dialogContent.description.hidden = !item.description;
    setPrice(dialogContent.price, item.price);
    dialog.showModal();
}

document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
});

function makeMenuItem(item, category, index) {
    const article = document.createElement("article");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "menu-product";
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = `
        <span class="menu-product-figure">
            <span class="menu-product-disc" aria-hidden="true"></span>
            <span class="menu-product-title">
                <span class="visually-hidden" data-menu-name></span>
                <svg viewBox="0 0 264 94" aria-hidden="true" focusable="false">
                    <defs><path d="M 16 68 Q 132 13 248 68"></path></defs>
                    <text text-anchor="middle"><textPath startOffset="50%"></textPath></text>
                </svg>
            </span>
            <span class="product-art menu-art">
                <img class="product-photo" alt="" width="420" height="420" loading="lazy" draggable="false">
                <img class="product-mark" src="./brand/mahal-wordmark.webp" alt="" width="384" height="271" loading="lazy">
            </span>
        </span>
        <span class="menu-price"></span>
    `;
    button.querySelector("[data-menu-name]").textContent = item.name;
    const arcId = `arc-${item.id}`;
    button.querySelector("path").id = arcId;
    const curvedName = button.querySelector("textPath");
    curvedName.setAttribute("href", `#${arcId}`);
    curvedName.textContent = item.name;
    if (item.name.length > 18) button.classList.add("menu-product-long");
    const art = button.querySelector(".menu-art");
    art.style.setProperty("--float-delay", `${-index * .37}s`);
    setProductArt(art, item, menuImagePath(item), "");
    setPrice(button.querySelector(".menu-price"), item.price);
    button.addEventListener("click", () => openItem(item, category));
    article.append(button);
    return article;
}

function setupRail(rail, previous, next) {
    function updateArrows() {
        previous.disabled = rail.scrollLeft >= -2;
        next.disabled = -rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
    }

    function moveRail(direction) {
        const step = rail.firstElementChild.offsetWidth + parseFloat(getComputedStyle(rail).columnGap);
        rail.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? "auto" : "smooth" });
    }

    previous.addEventListener("click", () => moveRail(1));
    next.addEventListener("click", () => moveRail(-1));
    rail.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    updateArrows();

    let press;
    let dragged = false;
    rail.addEventListener("pointerdown", (event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        press = { x: event.clientX, left: rail.scrollLeft };
        dragged = false;
    });
    rail.addEventListener("pointermove", (event) => {
        if (!press) return;
        const distance = event.clientX - press.x;
        if (!dragged && Math.abs(distance) < 6) return;
        if (!dragged) {
            dragged = true;
            rail.setPointerCapture(event.pointerId);
            rail.classList.add("is-dragging");
        }
        rail.scrollLeft = press.left - distance;
    });

    function endDrag() {
        press = undefined;
        rail.classList.remove("is-dragging");
    }

    rail.addEventListener("pointerup", endDrag);
    rail.addEventListener("pointercancel", endDrag);
    rail.addEventListener("lostpointercapture", endDrag);
    rail.addEventListener("pointerleave", () => {
        if (!dragged) endDrag();
    });
    rail.addEventListener("click", (event) => {
        if (dragged && event.detail) {
            event.preventDefault();
            event.stopPropagation();
            dragged = false;
        }
    }, true);
}

for (const group of menuGroups) {
    const tab = document.createElement("a");
    tab.className = "menu-tab";
    tab.href = `#${group.id}`;
    tab.textContent = group.title;
    menuTabs.append(tab);

    const section = document.createElement("section");
    section.id = group.id;
    section.className = "menu-category";
    section.setAttribute("aria-labelledby", `${group.id}-title`);
    section.innerHTML = `
        <div class="menu-category-heading">
            <h3></h3>
            <div class="menu-category-controls">
                <button class="circle-button menu-previous" type="button" aria-label="الأصناف السابقة">
                    <span class="arrow arrow-right" aria-hidden="true"></span>
                </button>
                <button class="circle-button menu-next" type="button" aria-label="الأصناف التالية">
                    <span class="arrow arrow-left" aria-hidden="true"></span>
                </button>
            </div>
        </div>
        <div class="menu-rail" role="group" tabindex="0"></div>
    `;
    const title = section.querySelector("h3");
    title.id = `${group.id}-title`;
    title.textContent = group.title;
    const rail = section.querySelector(".menu-rail");
    rail.setAttribute("aria-label", `${group.title}، اسحب لليمين لعرض باقي الأصناف`);
    rail.append(...group.items.map((item, index) => makeMenuItem({
        ...item,
        presentation: item.presentation ?? group.presentation,
    }, group.title, index)));
    menuCategories.append(section);
    setupRail(rail, section.querySelector(".menu-previous"), section.querySelector(".menu-next"));
}

const menuMotion = document.querySelector("#menu-motion");
menuMotion.addEventListener("click", () => {
    const paused = menuMotion.getAttribute("aria-pressed") !== "true";
    menu.dataset.motion = paused ? "paused" : "playing";
    menuMotion.setAttribute("aria-pressed", String(paused));
    document.querySelector("#menu-motion-label").textContent = paused ? "تشغيل الحركة" : "إيقاف الحركة";
});

const menuPanels = [...menuCategories.children];
const tabs = [...menuTabs.children];
const menuTabBar = menuTabs.closest(".menu-tabs-bar");
let pendingTabUpdate = false;

function updateActiveTab() {
    pendingTabUpdate = false;
    const line = menuTabBar.getBoundingClientRect().bottom + 24;
    const reachedBottom = scrollY > 0 && Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight - 1;
    const active = reachedBottom
        ? menuPanels.at(-1)
        : menuPanels.findLast((section) => section.getBoundingClientRect().top <= line) ?? menuPanels[0];
    for (const tab of tabs) {
        tab.setAttribute("aria-current", String(tab.hash === `#${active.id}`));
    }
}

window.addEventListener("scroll", () => {
    if (pendingTabUpdate) return;
    pendingTabUpdate = true;
    requestAnimationFrame(updateActiveTab);
}, { passive: true });
window.addEventListener("resize", updateActiveTab);
updateActiveTab();

const linkedCategory = menuPanels.find((panel) => `#${panel.id}` === location.hash);
if (linkedCategory) {
    window.addEventListener("load", () => {
        linkedCategory.scrollIntoView({ behavior: "instant" });
        updateActiveTab();
    });
}

for (const item of featureItems.slice(1)) {
    const image = new Image();
    image.src = item.image;
}

document.documentElement.classList.add("curves-pending");
document.fonts.ready.then(() => {
    renderCurvedLabels();
    document.documentElement.classList.remove("curves-pending");
});
