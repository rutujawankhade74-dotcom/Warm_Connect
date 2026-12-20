
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("token");
const userData = localStorage.getItem("user");

// Check login
if (!token || !userData) {
    alert("Please login first.");
    window.location.href = "auth.html";
} else {

    const user = JSON.parse(userData);

    // Check donor role
    if (user.role !== "donor") {
        alert("Access denied. Donors only.");
        window.location.href = "auth.html";
    } else {
        document.getElementById("donorName").textContent =
            "Welcome, " + user.name;

        loadDonations();
    }
}

// Fetch donor donations
async function loadDonations() {

    const donationList = document.getElementById("donationList");

    try {

        const response = await fetch(`${API_URL}/donations/my`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load donations");
        }

        donationList.innerHTML = "";

        if (!data.donations || data.donations.length === 0) {

            donationList.innerHTML =
                "<p>You have not submitted any donations yet.</p>";

            return;
        }

        data.donations.forEach((donation) => {

            const card = document.createElement("div");

            card.className = "donation-card";

            const item = document.createElement("h3");
            item.textContent = donation.itemName;

            const category = document.createElement("p");
            category.textContent = "Category: " + donation.category;

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + donation.quantity;

            const address = document.createElement("p");
            address.textContent = "Pickup Address: " + donation.pickupAddress;

            const status = document.createElement("p");
            status.textContent = "Status: " + donation.status;

            card.append(item, category, quantity, address, status);

            donationList.appendChild(card);

        });

    } catch (error) {

        donationList.textContent = error.message;

    }
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "index.html";

});
