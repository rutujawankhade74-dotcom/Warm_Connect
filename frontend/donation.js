
const DONATION_API = "http://localhost:5000/api/donations";

const donationForm = document.getElementById("donationForm");
const donationMessage = document.getElementById("donationMessage");

// Check donor login when the donation form is submitted
donationForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");

    if (!token || !userData) {
        alert("Please login using your Donor account first.");
        window.location.href = "auth.html";
        return;
    }

    let user;

    try {
        user = JSON.parse(userData);
    } catch (error) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        alert("Please login again.");
        window.location.href = "auth.html";
        return;
    }

    if (user.role !== "donor") {
        alert("Only Donors can submit donations. Please login with a Donor account.");
        return;
    }

    const donationData = {
        itemName: document.getElementById("itemName").value.trim(),
        description: document.getElementById("description").value.trim(),
        category: document.getElementById("category").value,
        quantity: Number(document.getElementById("quantity").value),
        pickupAddress: document.getElementById("pickupAddress").value.trim()
    };

    try {
        donationMessage.textContent = "Submitting donation...";

        const response = await fetch(DONATION_API, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify(donationData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Donation submission failed.");
        }

        donationMessage.textContent = "Donation submitted successfully!";

        donationForm.reset();

        setTimeout(() => {
            window.location.href = "donor-dashboard.html";
        }, 1500);

    } catch (error) {
        donationMessage.textContent = error.message;
    }
});
