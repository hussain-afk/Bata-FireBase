// Import Firebase tools
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Firebase Config
const firebaseConfig = {
    apiKey: "AIzaSyB5xCZyGe48NtvQWTztk6P4RWBqvSL8Hno",
    authDomain: "bata-website-project.firebaseapp.com",
    projectId: "bata-website-project",
    storageBucket: "bata-website-project.firebasestorage.app",
    messagingSenderId: "681169287793",
    appId: "1:681169287793:web:e4f3ff15bfbf5cfca9f9d0"
};

// Initialize
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.addEventListener('DOMContentLoaded', () => {
    const emailDisplay = document.getElementById("userEmailDisplay");
    const profilePic = document.getElementById("userProfilePic");
    const loginBtn = document.getElementById("login"); // Logout trigger
    const mobileLogoutBtn = document.getElementById("loginMobile"); // Second trigger for mobile

    // 1. AUTH LISTENER
    

    // 2. LOGOUT LOGIC
    const logoutHandler = async (e) => {
        if (e) e.preventDefault();
        console.log("Sign-out initiated...");

        try {
            await signOut(auth);

            // Visual feedback
            document.body.style.transition = "all 0.5s ease";
            document.body.style.filter = "grayscale(1) opacity(0)";

            localStorage.clear();
            sessionStorage.clear();

            setTimeout(() => {
                window.location.replace("../index.html");
            }, 500);

        } catch (error) {
            console.error("Logout failed", error);
        }
    };

    // 3. ATTACH EVENTS (The Fix for 'not defined' errors)
    if (loginBtn) {
        loginBtn.addEventListener('click', logoutHandler);
    }

    if (mobileLogoutBtn) {
        mobileLogoutBtn.addEventListener('click', logoutHandler);
    }

    // 1. AUTH LISTENER (Updated for better protection)
onAuthStateChanged(auth, (user) => {
    const isLoginPage = window.location.pathname.includes("index.html") || window.location.pathname === "/";

    if (user) {
        console.log("Elite Access Verified");
        if (emailDisplay) emailDisplay.innerText = user.email;
        if (profilePic) {
            profilePic.src = user.photoURL || `https://ui-avatars.com/api/?name=${user.email.charAt(0)}&background=ff0000&color=fff&bold=true`;
        }
        
        // If user is logged in but tries to go back to index.html, send them home
        if (isLoginPage) {
            window.location.replace("pages/home.html"); // Adjust path if needed
        }
    } else {
        // If NO user and NOT on login page, redirect to index
        if (!isLoginPage) {
            console.log("No session. Redirecting...");
            window.location.replace("../index.html");
        }
    }
});

    // 4. CART COUNT
    const updateCartCount = () => {
        const cartCount = document.getElementById("cartCount");
        const cart = JSON.parse(localStorage.getItem('bata_cart')) || [];
        if (cartCount) cartCount.textContent = cart.length;
    };
    updateCartCount();
});
// Force page refresh on back-button to re-trigger Auth check
window.addEventListener('pageshow', function (event) {
    if (event.persisted) {
        window.location.reload();
    }
});