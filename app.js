/**
 * ExploreWorld Travel Agency - Interactive CRUD Engine
 * State management, LocalStorage synchronization, and DOM UI rendering.
 */

// Currency configuration
const CURRENCY_SYMBOL = '₹';
const DATA_VERSION = 'v2_inr'; // bump this to force re-seed

// 1. Initial State & Defaults — Prices in INR (1 USD = ₹84)
const DEFAULT_PACKAGES = [
    {
        id: "pkg_1",
        title: "Bali Paradise Escape",
        duration: "5 Days",
        rating: 4.8,
        price: 109116,
        badge: "Best Seller",
        image: "https://images.unsplash.com/photo-1537953773345-d172ccf13cf4?auto=format&fit=crop&w=800&q=80",
        description: "Lush private villa stays, private temple excursions, and premium seaside dining experiences."
    },
    {
        id: "pkg_2",
        title: "Swiss Alps Explorer",
        duration: "7 Days",
        rating: 4.9,
        price: 209916,
        badge: "Scenic",
        image: "https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&w=800&q=80",
        description: "First-class glacier rail tickets, chalet accommodations, and private sky resort packages."
    },
    {
        id: "pkg_3",
        title: "Maldives Royal Getaway",
        duration: "6 Days",
        rating: 5.0,
        price: 327516,
        badge: "Romantic",
        image: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80",
        description: "Overwater villa, private pool, spa access, candlelit beachside dining, and ocean excursions."
    },
    {
        id: "pkg_4",
        title: "Tokyo & Kyoto Heritage",
        duration: "8 Days",
        rating: 4.7,
        price: 167916,
        badge: "Cultural",
        image: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80",
        description: "High-speed bullet train passes, five-star hotel lodging, tea ceremonies, and culinary tours."
    }
];

let packages = [];
let bookings = [];
let currentEditPackageId = null;
let currentBookingPackageId = null;

// 2. Storage Initialization
function initLocalStorage() {
    // Force re-seed when data version changes (e.g. currency switch)
    if (localStorage.getItem("exploreworld_version") !== DATA_VERSION) {
        localStorage.removeItem("exploreworld_packages");
        localStorage.removeItem("exploreworld_bookings");
        localStorage.setItem("exploreworld_version", DATA_VERSION);
    }

    if (!localStorage.getItem("exploreworld_packages")) {
        localStorage.setItem("exploreworld_packages", JSON.stringify(DEFAULT_PACKAGES));
    }
    if (!localStorage.getItem("exploreworld_bookings")) {
        localStorage.setItem("exploreworld_bookings", JSON.stringify([]));
    }

    packages = JSON.parse(localStorage.getItem("exploreworld_packages"));
    bookings = JSON.parse(localStorage.getItem("exploreworld_bookings"));
}

function savePackages() {
    localStorage.setItem("exploreworld_packages", JSON.stringify(packages));
}

function saveBookings() {
    localStorage.setItem("exploreworld_bookings", JSON.stringify(bookings));
}

// 3. UI Helpers & Modals
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add("active");
        document.body.style.overflow = "hidden"; // Prevent scrolling behind modal
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove("active");
        document.body.style.overflow = ""; // Restore scrolling
        
        // Reset specific forms on close
        if (modalId === "package-modal") {
            document.getElementById("package-form").reset();
            currentEditPackageId = null;
            document.getElementById("package-modal-title").innerText = "Add New Travel Package";
        } else if (modalId === "booking-modal") {
            document.getElementById("booking-form").reset();
            currentBookingPackageId = null;
        }
    }
}

function showToast(message, type = "success") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "fa-circle-check";
    if (type === "warning") icon = "fa-triangle-exclamation";
    if (type === "error") icon = "fa-circle-xmark";

    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon"></i>
        <span class="toast-message">${message}</span>
        <button class="toast-close-btn">&times;</button>
    `;

    container.appendChild(toast);

    // Click to close
    toast.querySelector(".toast-close-btn").addEventListener("click", () => {
        toast.classList.add("toast-leaving");
        toast.addEventListener("animationend", () => toast.remove());
    });

    // Auto-remove after 4 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.classList.add("toast-leaving");
            toast.addEventListener("animationend", () => toast.remove());
        }
    }, 4000);
}

// 4. Dynamic Homepage Rendering
function renderHomepagePackages() {
    const grid = document.getElementById("packages-grid");
    if (!grid) return;

    grid.innerHTML = "";

    if (packages.length === 0) {
        grid.innerHTML = `
            <div class="no-packages-msg">
                <i class="fa-solid fa-compass-drafting"></i>
                <p>No travel packages are currently available. Check back soon!</p>
            </div>
        `;
        grid.style.gridTemplateColumns = "1fr";
        return;
    } else {
        grid.style.gridTemplateColumns = ""; // resets CSS grid
    }

    packages.forEach(pkg => {
        const card = document.createElement("div");
        card.className = "package-card";
        
        const badgeHTML = pkg.badge ? `<span class="package-badge">${pkg.badge}</span>` : "";
        const formattedPrice = typeof pkg.price === 'number'
            ? CURRENCY_SYMBOL + pkg.price.toLocaleString('en-IN')
            : pkg.price;

        card.innerHTML = `
            <div class="package-img-container">
                <img src="${pkg.image || 'https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80'}" alt="${pkg.title}" class="package-img" onerror="this.src='https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80';">
                ${badgeHTML}
            </div>
            <div class="package-content">
                <div class="package-meta">
                    <span class="package-duration"><i class="fa-regular fa-clock"></i> ${pkg.duration || 'Flexible'}</span>
                    <span class="package-rating"><i class="fa-solid fa-star"></i> ${pkg.rating || '5.0'}</span>
                </div>
                <h3 class="package-title">${pkg.title}</h3>
                <p class="package-text">${pkg.description}</p>
                <div class="package-footer">
                    <div class="package-price">
                        <span class="price-label">Total Price</span>
                        <span class="price-value">${formattedPrice}</span>
                    </div>
                    <button onclick="openBookingModal('${pkg.id}')" class="btn btn-primary">Book Now</button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// 5. Package CRUD Functions
function renderAdminPackages() {
    const tableBody = document.getElementById("admin-packages-table-body");
    if (!tableBody) return;

    const query = document.getElementById("package-search").value.toLowerCase();
    const filtered = packages.filter(pkg => 
        pkg.title.toLowerCase().includes(query) || 
        (pkg.badge && pkg.badge.toLowerCase().includes(query))
    );

    tableBody.innerHTML = "";

    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">No packages found.</td>
            </tr>
        `;
        return;
    }

    filtered.forEach(pkg => {
        const row = document.createElement("tr");
        const formattedPrice = typeof pkg.price === 'number'
            ? CURRENCY_SYMBOL + pkg.price.toLocaleString('en-IN')
            : pkg.price;

        row.innerHTML = `
            <td>
                <div class="table-img-cell">
                    <img src="${pkg.image}" alt="${pkg.title}" onerror="this.src='https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80';">
                    <span>${pkg.title}</span>
                </div>
            </td>
            <td>${pkg.duration}</td>
            <td><strong>${formattedPrice}</strong></td>
            <td><span class="badge-pill pill-accent">${pkg.badge || 'None'}</span></td>
            <td><i class="fa-solid fa-star text-gold"></i> ${pkg.rating}</td>
            <td>
                <div class="table-actions">
                    <button class="action-btn edit-btn" onclick="editPackage('${pkg.id}')" title="Edit Package">
                        <i class="fa-solid fa-pencil"></i>
                    </button>
                    <button class="action-btn delete-btn" onclick="deletePackage('${pkg.id}')" title="Delete Package">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function handlePackageFormSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("pkg-title").value.trim();
    const duration = document.getElementById("pkg-duration").value.trim();
    const priceStr = document.getElementById("pkg-price").value.toString().replace(/[^0-9]/g, "");
    const price = parseInt(priceStr, 10);
    const rating = parseFloat(document.getElementById("pkg-rating").value);
    const badge = document.getElementById("pkg-badge").value.trim();
    const image = document.getElementById("pkg-image").value.trim() || "https://images.unsplash.com/photo-1506929562872-bb421503ef21?auto=format&fit=crop&w=800&q=80";
    const description = document.getElementById("pkg-desc").value.trim();

    if (!title || !duration || isNaN(price) || isNaN(rating) || !description) {
        showToast("Please fill all required fields correctly.", "error");
        return;
    }

    if (currentEditPackageId) {
        // UPDATE (U)
        const idx = packages.findIndex(p => p.id === currentEditPackageId);
        if (idx !== -1) {
            packages[idx] = {
                ...packages[idx],
                title,
                duration,
                price,
                rating,
                badge,
                image,
                description
            };
            savePackages();
            showToast(`Package "${title}" successfully updated!`, "success");
        }
    } else {
        // CREATE (C)
        const newPkg = {
            id: "pkg_" + Date.now(),
            title,
            duration,
            price,
            rating,
            badge,
            image,
            description
        };
        packages.push(newPkg);
        savePackages();
        showToast(`Package "${title}" successfully added!`, "success");
    }

    // Refresh views and close modal
    renderHomepagePackages();
    renderAdminPackages();
    closeModal("package-modal");
}

function editPackage(id) {
    const pkg = packages.find(p => p.id === id);
    if (!pkg) return;

    currentEditPackageId = id;
    
    // Fill in the form fields
    document.getElementById("pkg-title").value = pkg.title;
    document.getElementById("pkg-duration").value = pkg.duration;
    document.getElementById("pkg-price").value = pkg.price;
    document.getElementById("pkg-rating").value = pkg.rating;
    document.getElementById("pkg-badge").value = pkg.badge || "";
    document.getElementById("pkg-image").value = pkg.image;
    document.getElementById("pkg-desc").value = pkg.description;

    document.getElementById("package-modal-title").innerText = "Modify Travel Package";
    
    openModal("package-modal");
}

function deletePackage(id) {
    const pkg = packages.find(p => p.id === id);
    if (!pkg) return;

    if (confirm(`Are you sure you want to permanently delete "${pkg.title}"?`)) {
        packages = packages.filter(p => p.id !== id);
        savePackages();
        showToast(`Deleted "${pkg.title}".`, "warning");
        renderHomepagePackages();
        renderAdminPackages();
    }
}

// 6. Guest Booking CRUD Functions
function openBookingModal(packageId) {
    const pkg = packages.find(p => p.id === packageId);
    if (!pkg) return;

    currentBookingPackageId = packageId;
    document.getElementById("booking-package-display").value = pkg.title;
    openModal("booking-modal");
}

function handleBookingFormSubmit(e) {
    e.preventDefault();

    const guestName = document.getElementById("booking-name").value.trim();
    const email = document.getElementById("booking-email").value.trim();
    const phone = document.getElementById("booking-phone").value.trim();
    const date = document.getElementById("booking-date").value;
    const guests = parseInt(document.getElementById("booking-guests").value, 10);

    const pkg = packages.find(p => p.id === currentBookingPackageId);
    if (!pkg) {
        showToast("Error finding selected travel package.", "error");
        return;
    }

    if (!guestName || !email || !phone || !date || isNaN(guests) || guests < 1) {
        showToast("Please provide all booking details correctly.", "error");
        return;
    }

    // CREATE Booking (C)
    const newBooking = {
        id: "bkg_" + Date.now(),
        guestName,
        email,
        phone,
        date,
        guests,
        packageId: pkg.id,
        packageName: pkg.title,
        status: "Pending",
        createdAt: new Date().toISOString()
    };

    bookings.unshift(newBooking); // Put newest bookings at the top
    saveBookings();

    showToast(`Booking request submitted successfully for ${pkg.title}!`, "success");
    closeModal("booking-modal");
    renderAdminBookings();
}

function renderAdminBookings() {
    const tableBody = document.getElementById("admin-bookings-table-body");
    if (!tableBody) return;

    const query = document.getElementById("booking-search").value.toLowerCase();
    const filtered = bookings.filter(bkg => 
        bkg.guestName.toLowerCase().includes(query) || 
        bkg.email.toLowerCase().includes(query) || 
        bkg.packageName.toLowerCase().includes(query) || 
        bkg.status.toLowerCase().includes(query)
    );

    tableBody.innerHTML = "";

    if (filtered.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center">No bookings found.</td>
            </tr>
        `;
        return;
    }

    filtered.forEach(bkg => {
        const row = document.createElement("tr");
        
        let statusClass = "status-pending";
        if (bkg.status === "Confirmed") statusClass = "status-confirmed";
        if (bkg.status === "Cancelled") statusClass = "status-cancelled";

        const formattedDate = new Date(bkg.date).toLocaleDateString(undefined, {
            year: 'numeric', month: 'short', day: 'numeric'
        });

        row.innerHTML = `
            <td><strong>#${bkg.id.split('_')[1].substring(4)}</strong></td>
            <td>
                <div class="guest-info-cell">
                    <strong>${bkg.guestName}</strong>
                    <span>${bkg.email} | ${bkg.phone}</span>
                </div>
            </td>
            <td>${bkg.packageName}</td>
            <td>${formattedDate}</td>
            <td>${bkg.guests} ${bkg.guests === 1 ? 'Guest' : 'Guests'}</td>
            <td>
                <div class="status-dropdown-wrapper">
                    <select onchange="updateBookingStatus('${bkg.id}', this.value)" class="status-select ${statusClass}">
                        <option value="Pending" ${bkg.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Confirmed" ${bkg.status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="Cancelled" ${bkg.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </div>
            </td>
            <td>
                <div class="table-actions">
                    <button class="action-btn delete-btn" onclick="deleteBooking('${bkg.id}')" title="Delete Booking">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

function updateBookingStatus(id, newStatus) {
    const idx = bookings.findIndex(b => b.id === id);
    if (idx !== -1) {
        const oldStatus = bookings[idx].status;
        bookings[idx].status = newStatus;
        saveBookings();
        showToast(`Booking #${id.split('_')[1].substring(4)} status updated to ${newStatus}.`, "success");
        renderAdminBookings();
    }
}

function deleteBooking(id) {
    const bkg = bookings.find(b => b.id === id);
    if (!bkg) return;

    if (confirm(`Are you sure you want to delete this booking for ${bkg.guestName}?`)) {
        bookings = bookings.filter(b => b.id !== id);
        saveBookings();
        showToast("Booking deleted successfully.", "warning");
        renderAdminBookings();
    }
}

// Global exports — expose functions to window so inline HTML onclick handlers work
window.openModal = openModal;
window.closeModal = closeModal;
window.openBookingModal = openBookingModal;
window.editPackage = editPackage;
window.deletePackage = deletePackage;
window.updateBookingStatus = updateBookingStatus;
window.deleteBooking = deleteBooking;

// 7. Tab Toggle Logic
function setupTabs() {
    const tabs = document.querySelectorAll(".admin-tab-btn");
    const contents = document.querySelectorAll(".admin-tab-content");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const target = tab.dataset.tab;

            tabs.forEach(t => t.classList.remove("active"));
            contents.forEach(c => c.classList.remove("active"));

            tab.classList.add("active");
            document.getElementById(`${target}-tab`).classList.add("active");
        });
    });
}

// 8. Event Initializers
document.addEventListener("DOMContentLoaded", () => {
    // A. LocalStorage Data Seed
    initLocalStorage();

    // B. First UI Render
    renderHomepagePackages();

    // C. Setup Modals & Toggles
    const adminBtn = document.getElementById("admin-btn");
    const closeAdminBtn = document.getElementById("close-admin-btn");
    
    if (adminBtn) {
        adminBtn.addEventListener("click", (e) => {
            e.preventDefault();
            // Close mobile menu checkbox if open
            const menuToggle = document.getElementById("menu-toggle");
            if (menuToggle) menuToggle.checked = false;
            
            renderAdminPackages();
            renderAdminBookings();
            openModal("admin-portal");
        });
    }

    if (closeAdminBtn) {
        closeAdminBtn.addEventListener("click", () => {
            closeModal("admin-portal");
        });
    }

    // Modal Close Triggers (clicking background overlay)
    const overlays = document.querySelectorAll(".modal-overlay");
    overlays.forEach(overlay => {
        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) {
                closeModal(overlay.id);
            }
        });
    });

    // Form Event Handlers
    const packageForm = document.getElementById("package-form");
    if (packageForm) {
        packageForm.addEventListener("submit", handlePackageFormSubmit);
    }

    const bookingForm = document.getElementById("booking-form");
    if (bookingForm) {
        bookingForm.addEventListener("submit", handleBookingFormSubmit);
    }

    // Search and Filter Handlers
    const packageSearch = document.getElementById("package-search");
    if (packageSearch) {
        packageSearch.addEventListener("input", renderAdminPackages);
    }

    const bookingSearch = document.getElementById("booking-search");
    if (bookingSearch) {
        bookingSearch.addEventListener("input", renderAdminBookings);
    }

    // Setup Admin Panel tabs switching
    setupTabs();
});
