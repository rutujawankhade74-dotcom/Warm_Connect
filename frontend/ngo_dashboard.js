
const API_URL = "http://localhost:5000/api/donations";

// Get saved login details
const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

const ngoName = document.getElementById("ngoName");
const donationList = document.getElementById("ngoDonationList");
const logoutBtn = document.getElementById("logoutBtn");

// Check login
if (!token || !userData) {
    window.location.href = "auth.html";
} else {
    const user = JSON.parse(userData);

    if (user.role !== "ngo") {
        alert("Access denied. NGO account required.");
        window.location.href = "auth.html";
    } else {
        ngoName.textContent = `Welcome, ${user.name}!`;
        loadDonations();
    }
}

// ===== LOAD ALL DONATIONS =====

async function loadDonations() {
    try {
        donationList.textContent = "Loading donations...";

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load donations.");
        }

        donationList.innerHTML = "";

        if (!data.donations || data.donations.length === 0) {
            donationList.textContent = "No donations available yet.";
            return;
        }

        data.donations.forEach((donation) => {
            const card = document.createElement("div");
            card.className = "donation-card";

            const title = document.createElement("h3");
            title.textContent = donation.itemName;

            const donor = document.createElement("p");
            donor.textContent =
                `Donor: ${donation.donor?.name || "Unknown"}`;

            const category = document.createElement("p");
            category.textContent = `Category: ${donation.category}`;

            const quantity = document.createElement("p");
            quantity.textContent = `Quantity: ${donation.quantity}`;

            const address = document.createElement("p");
            address.textContent =
                `Pickup Address: ${donation.pickupAddress}`;

            const status = document.createElement("p");
            status.textContent = `Current Status: ${donation.status}`;

            const select = document.createElement("select");

            ["Accepted", "Picked Up", "Delivered", "Rejected"]
                .forEach((value) => {
                    const option = document.createElement("option");
                    option.value = value;
                    option.textContent = value;
                    select.appendChild(option);
                });

            select.value = donation.status === "Pending"
                ? "Accepted"
                : donation.status;

            const updateButton = document.createElement("button");
            updateButton.textContent = "Update Status";
            updateButton.type = "button";

            updateButton.addEventListener("click", () => {
                updateDonationStatus(donation._id, select.value);
            });

            card.append(
                title,
                donor,
                category,
                quantity,
                address,
                status,
                select,
                updateButton
            );

            donationList.appendChild(card);
        });

    } catch (error) {
        donationList.textContent = error.message;
    }
}

// ===== UPDATE DONATION STATUS =====

async function updateDonationStatus(id, newStatus) {
    try {
        const response = await fetch(`${API_URL}/${id}/status`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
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

        loadDonations();

    } catch (error) {
        alert(error.message);
    }
}

// ===== LOGOUT =====

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    //window.location.href = "auth.html";
    window.location.href = "index.html";
});
