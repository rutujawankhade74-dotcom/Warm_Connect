
const API_URL = "http://localhost:5000/api/donations";
const USERS_API = "http://localhost:5000/api/users";

// Authentication
const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

// HTML Elements
const adminName = document.getElementById("adminName");
const donationList = document.getElementById("adminDonationList");
const logoutBtn = document.getElementById("logoutBtn");

const searchInput = document.getElementById("searchDonation");
const categoryFilter = document.getElementById("filterCategory");
const statusFilter = document.getElementById("filterStatus");

// Donation Variables
let allDonations = [];
let filteredDonations = [];
let currentDonationPage = 1;
const donationsPerPage = 5;

// User Variables
let allUsers = [];


// ======================================
// ADMIN AUTHENTICATION
// ======================================

if (!token || !userData) {
    window.location.href = "auth.html";
} else {
    try {
        const user = JSON.parse(userData);

        if (user.role !== "admin") {
            alert("Admin access required.");
            window.location.href = "auth.html";
        } else {
            if (adminName) {
                adminName.textContent = `Welcome, ${user.name}!`;
            }

            loadDonations();
            loadUsers();
        }

    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "auth.html";
    }
}


// ======================================
// LOAD ALL DONATIONS
// ======================================

async function loadDonations() {
    try {
        donationList.textContent = "Loading donations...";

        const response = await fetch(API_URL, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load donations.");
        }

        allDonations = data.donations || [];

        updateStatistics(allDonations);
        updateDonationChart(allDonations);
        filterDonations();

    } catch (error) {
        donationList.textContent = error.message;
    }
}


// ======================================
// DASHBOARD STATISTICS
// ======================================

function updateStatistics(donations) {

    document.getElementById("totalDonations").textContent =
        donations.length;

    document.getElementById("pendingDonations").textContent =
        donations.filter(d => d.status === "Pending").length;

    document.getElementById("acceptedDonations").textContent =
        donations.filter(d => d.status === "Accepted").length;

    document.getElementById("deliveredDonations").textContent =
        donations.filter(d => d.status === "Delivered").length;
}


// ======================================
// SEARCH AND FILTER DONATIONS
// ======================================

function filterDonations() {

    const searchText = searchInput.value.toLowerCase().trim();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;

    filteredDonations = allDonations.filter(donation => {

        const matchesSearch =
            (donation.itemName || "")
                .toLowerCase()
                .includes(searchText);

        const matchesCategory =
            !selectedCategory ||
            donation.category === selectedCategory;

        const matchesStatus =
            !selectedStatus ||
            donation.status === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    currentDonationPage = 1;

    displayDonations(filteredDonations);
}


// ======================================
// DISPLAY DONATION CARDS
// ======================================

function displayDonations(donations) {

    donationList.innerHTML = "";

    const totalPages = Math.ceil(
        donations.length / donationsPerPage
    );

    if (donations.length === 0) {
        donationList.textContent = "No matching donations found.";
        updateDonationPagination(0);
        return;
    }

    // Pagination
    const startIndex =
        (currentDonationPage - 1) * donationsPerPage;

    const paginatedDonations = donations.slice(
        startIndex,
        startIndex + donationsPerPage
    );

    paginatedDonations.forEach(donation => {

        const card = document.createElement("div");
        card.className = "donation-card";

        const title = document.createElement("h3");
        title.textContent = donation.itemName;

        const donor = document.createElement("p");
        donor.textContent =
            `Donor: ${donation.donor?.name || "Unknown"}`;

        const email = document.createElement("p");
        email.textContent =
            `Email: ${donation.donor?.email || "Unknown"}`;

        const category = document.createElement("p");
        category.textContent =
            `Category: ${donation.category}`;

        const quantity = document.createElement("p");
        quantity.textContent =
            `Quantity: ${donation.quantity}`;

        const address = document.createElement("p");
        address.textContent =
            `Pickup Address: ${donation.pickupAddress}`;

        const status = document.createElement("p");
        status.textContent =
            `Current Status: ${donation.status}`;

        // Status Dropdown
        const select = document.createElement("select");

        [
            "Pending",
            "Accepted",
            "Picked Up",
            "Delivered",
            "Rejected"
        ].forEach(value => {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = value;

            select.appendChild(option);
        });

        select.value = donation.status;

        // Update Status Button
        const updateButton = document.createElement("button");

        updateButton.textContent = "Update Status";
        updateButton.type = "button";

        updateButton.addEventListener("click", () => {
            updateDonationStatus(donation._id, select.value);
        });

        // View Details Button
        const detailsButton = document.createElement("button");

        detailsButton.textContent = "View Details";
        detailsButton.type = "button";

        detailsButton.addEventListener("click", () => {
            viewDonationDetails(donation);
        });

        // Delete Donation Button
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete Donation";
        deleteButton.type = "button";
        deleteButton.className = "delete-donation-btn";

        deleteButton.addEventListener("click", () => {
            deleteDonation(donation._id);
        });

        card.append(
            title,
            donor,
            email,
            category,
            quantity,
            address,
            status,
            select,
            updateButton,
            detailsButton,
            deleteButton
        );

        donationList.appendChild(card);
    });

    updateDonationPagination(totalPages);
}


// ======================================
// UPDATE DONATION STATUS
// ======================================

async function updateDonationStatus(id, newStatus) {

    try {

        const response = await fetch(`${API_URL}/${id}/status`, {

            method: "PATCH",

            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },

            body: JSON.stringify({
                status: newStatus
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed.");
        }

        alert("Donation status updated successfully!");

        await loadDonations();

    } catch (error) {
        alert(error.message);
    }
}


// ======================================
// DONATION SEARCH EVENT LISTENERS
// ======================================

if (searchInput) {
    searchInput.addEventListener("input", filterDonations);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterDonations);
}

if (statusFilter) {
    statusFilter.addEventListener("change", filterDonations);
}


// ======================================
// ADMIN LOGOUT
// ======================================

if (logoutBtn) {

    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "index.html";
    });
}


// ======================================
// DONATION ANALYTICS CHART
// ======================================

function updateDonationChart(donations) {

    const chart = document.getElementById("donationChart");

    if (!chart) return;

    const statuses = [
        "Pending",
        "Accepted",
        "Picked Up",
        "Delivered",
        "Rejected"
    ];

    const total = donations.length;

    chart.innerHTML = "";

    statuses.forEach(status => {

        const count = donations.filter(
            donation => donation.status === status
        ).length;

        const percentage = total === 0
            ? 0
            : (count / total) * 100;

        const row = document.createElement("div");
        row.className = "chart-row";

        const label = document.createElement("div");
        label.className = "chart-label";

        const statusName = document.createElement("span");
        statusName.textContent = status;

        const countText = document.createElement("span");
        countText.textContent =
            `${count} (${percentage.toFixed(1)}%)`;

        label.append(statusName, countText);

        const track = document.createElement("div");
        track.className = "chart-track";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        bar.style.width = `${percentage}%`;

        track.appendChild(bar);

        row.append(label, track);

        chart.appendChild(row);
    });

    if (total === 0) {
        const message = document.createElement("p");
        message.textContent = "No donations available yet.";
        chart.prepend(message);
    }
}


// ======================================
// VIEW DONATION DETAILS
// ======================================

function viewDonationDetails(donation) {

    const modal = document.getElementById("donationModal");
    const detailsContainer =
        document.getElementById("modalDonationDetails");

    if (!modal || !detailsContainer) return;

    detailsContainer.innerHTML = "";

    // Donation Information
    const details = [
        ["Item Name", donation.itemName],
        ["Description", donation.description || "Not provided"],
        ["Category", donation.category],
        ["Quantity", donation.quantity],
        ["Donor Name", donation.donor?.name || "Unknown"],
        ["Donor Email", donation.donor?.email || "Unknown"],
        ["Pickup Address", donation.pickupAddress],
        ["Current Status", donation.status],
        [
            "Created On",
            donation.createdAt
                ? new Date(donation.createdAt).toLocaleString()
                : "Unavailable"
        ]
    ];

    details.forEach(([label, value]) => {

        const row = document.createElement("div");
        row.className = "modal-detail-row";

        const heading = document.createElement("strong");
        heading.textContent = label + ": ";

        const text = document.createElement("span");
        text.textContent = value ?? "Not provided";

        row.append(heading, text);

        detailsContainer.appendChild(row);
    });

    // Timeline Heading
    const timelineHeading = document.createElement("h3");

    timelineHeading.textContent = "Donation Activity Timeline";
    timelineHeading.className = "timeline-heading";

    detailsContainer.appendChild(timelineHeading);

    // Timeline
    const timeline = document.createElement("div");
    timeline.className = "donation-timeline";

    const history = donation.statusHistory || [];

    if (history.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No activity history available.";

        timeline.appendChild(message);

    } else {

        history.forEach(activity => {

            const item = document.createElement("div");
            item.className = "timeline-item";

            const dot = document.createElement("span");
            dot.className = "timeline-dot";

            const content = document.createElement("div");
            content.className = "timeline-content";

            const status = document.createElement("strong");
            status.textContent = activity.status;

            const date = document.createElement("p");
            date.textContent = activity.updatedAt
                ? new Date(activity.updatedAt).toLocaleString()
                : "Date unavailable";

            content.append(status, date);
            item.append(dot, content);

            timeline.appendChild(item);
        });
    }

    detailsContainer.appendChild(timeline);

    modal.style.display = "flex";
}


// ======================================
// CLOSE DONATION DETAILS MODAL
// ======================================

const donationModal = document.getElementById("donationModal");
const closeModal = document.getElementById("closeModal");

if (closeModal && donationModal) {

    closeModal.addEventListener("click", () => {
        donationModal.style.display = "none";
    });

    donationModal.addEventListener("click", event => {

        if (event.target === donationModal) {
            donationModal.style.display = "none";
        }
    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {
            donationModal.style.display = "none";
        }
    });
}


// ======================================
// DELETE DONATION
// ======================================

async function deleteDonation(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this donation?"
    );

    if (!confirmDelete) return;

    try {

        const response = await fetch(`${API_URL}/${id}`, {

            method: "DELETE",

            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to delete donation."
            );
        }

        alert("Donation deleted successfully!");

        await loadDonations();

    } catch (error) {
        alert(error.message);
    }
}


// ======================================
// USER MANAGEMENT
// ======================================

async function loadUsers() {

    const userList = document.getElementById("userList");

    if (!userList) return;

    try {

        userList.textContent = "Loading users...";

        const response = await fetch(USERS_API, {

            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load users.");
        }

        allUsers = data.users || [];

        const totalUsers = document.getElementById("totalUsers");

        if (totalUsers) {
            totalUsers.textContent = allUsers.length;
        }

        filterUsers();

    } catch (error) {
        userList.textContent = error.message;
    }
}


// ======================================
// FILTER USERS
// ======================================

function filterUsers() {

    const searchElement = document.getElementById("searchUser");
    const roleElement = document.getElementById("filterUserRole");

    if (!searchElement || !roleElement) return;

    const searchText = searchElement.value.toLowerCase().trim();
    const selectedRole = roleElement.value;

    const filteredUsers = allUsers.filter(user => {

        const matchesSearch =
            (user.name || "").toLowerCase().includes(searchText) ||
            (user.email || "").toLowerCase().includes(searchText);

        const matchesRole =
            !selectedRole || user.role === selectedRole;

        return matchesSearch && matchesRole;
    });

    displayUsers(filteredUsers);
}


// ======================================
// DISPLAY USERS
// ======================================

function displayUsers(users) {

    const userList = document.getElementById("userList");

    if (!userList) return;

    userList.innerHTML = "";

    if (users.length === 0) {
        userList.textContent = "No matching users found.";
        return;
    }

    users.forEach(user => {

        const card = document.createElement("div");
        card.className = "user-card";

        const name = document.createElement("h3");
        name.textContent = user.name;

        const email = document.createElement("p");
        email.textContent = `Email: ${user.email}`;

        const role = document.createElement("span");
        role.className = "user-role";
        role.textContent = user.role.toUpperCase();

        const date = document.createElement("p");

        date.textContent = user.createdAt
            ? `Registered: ${new Date(user.createdAt).toLocaleDateString()}`
            : "Registration date unavailable";

        card.append(name, email, role, date);

        userList.appendChild(card);
    });
}


// ======================================
// USER SEARCH AND ROLE FILTERS
// ======================================

const searchUser = document.getElementById("searchUser");
const filterUserRole = document.getElementById("filterUserRole");

if (searchUser) {
    searchUser.addEventListener("input", filterUsers);
}

if (filterUserRole) {
    filterUserRole.addEventListener("change", filterUsers);
}


// ======================================
// EXPORT USERS TO CSV
// ======================================

function exportUsersToCSV() {

    if (allUsers.length === 0) {
        alert("No users available to export.");
        return;
    }

    const headers = [
        "Name",
        "Email",
        "Role",
        "Registration Date"
    ];

    function escapeCSV(value) {

        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    const rows = allUsers.map(user => [

        user.name,
        user.email,
        user.role,

        user.createdAt
            ? new Date(user.createdAt).toLocaleDateString()
            : "Unavailable"

    ]);

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    downloadCSV(csvContent, "WarmConnect_Users.csv");
}


// ======================================
// EXPORT DONATIONS TO CSV
// ======================================

function exportDonationsToCSV() {

    if (allDonations.length === 0) {
        alert("No donations available to export.");
        return;
    }

    const headers = [
        "Item Name",
        "Description",
        "Donor Name",
        "Donor Email",
        "Category",
        "Quantity",
        "Pickup Address",
        "Status",
        "Created Date"
    ];

    function escapeCSV(value) {

        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    }

    const rows = allDonations.map(donation => [

        donation.itemName,
        donation.description || "",
        donation.donor?.name || "Unknown",
        donation.donor?.email || "Unknown",
        donation.category,
        donation.quantity,
        donation.pickupAddress,
        donation.status,

        donation.createdAt
            ? new Date(donation.createdAt).toLocaleDateString()
            : "Unavailable"

    ]);

    const csvContent = [
        headers,
        ...rows
    ].map(row => row.map(escapeCSV).join(",")).join("\n");

    downloadCSV(csvContent, "WarmConnect_Donations.csv");
}


// ======================================
// COMMON CSV DOWNLOAD FUNCTION
// ======================================

function downloadCSV(csvContent, filename) {

    const blob = new Blob(
        ["\uFEFF" + csvContent],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}


// ======================================
// EXPORT BUTTON EVENT LISTENERS
// ======================================

const exportUsersBtn = document.getElementById("exportUsersBtn");
const exportDonationsBtn = document.getElementById("exportDonationsBtn");

if (exportUsersBtn) {
    exportUsersBtn.addEventListener("click", exportUsersToCSV);
}

if (exportDonationsBtn) {
    exportDonationsBtn.addEventListener("click", exportDonationsToCSV);
}


// ======================================
// DONATION PAGINATION
// ======================================

function updateDonationPagination(totalPages) {

    const previousButton = document.getElementById("previousPage");
    const nextButton = document.getElementById("nextPage");
    const pageInfo = document.getElementById("pageInfo");

    if (!previousButton || !nextButton || !pageInfo) return;

    pageInfo.textContent = totalPages === 0
        ? "Page 0 of 0"
        : `Page ${currentDonationPage} of ${totalPages}`;

    previousButton.disabled = currentDonationPage <= 1;

    nextButton.disabled =
        totalPages === 0 ||
        currentDonationPage >= totalPages;
}


// Previous Page
const previousButton = document.getElementById("previousPage");

if (previousButton) {

    previousButton.addEventListener("click", () => {

        if (currentDonationPage > 1) {

            currentDonationPage--;

            displayDonations(filteredDonations);
        }
    });
}


// Next Page
const nextButton = document.getElementById("nextPage");

if (nextButton) {

    nextButton.addEventListener("click", () => {

        const totalPages = Math.ceil(
            filteredDonations.length / donationsPerPage
        );

        if (currentDonationPage < totalPages) {

            currentDonationPage++;

            displayDonations(filteredDonations);
        }
    });
}
