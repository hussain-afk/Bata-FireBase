import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    sendEmailVerification,
    sendSignInLinkToEmail,
    isSignInWithEmailLink,
    signInWithEmailLink
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

/* ===============================
   1️⃣ FIREBASE CONFIGURATION
================================ */
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB5xCZyGe48NtvQWTztk6P4RWBqvSL8Hno",
  authDomain: "bata-website-project.firebaseapp.com",
  projectId: "bata-website-project",
  storageBucket: "bata-website-project.firebasestorage.app",
  messagingSenderId: "681169287793",
  appId: "1:681169287793:web:e4f3ff15bfbf5cfca9f9d0",
  measurementId: "G-DDQQP48KTJ"
};

/* ===============================
   2️⃣ INITIALIZE FIREBASE
================================ */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

/* ===============================
   3️⃣ ACTION CODE SETTINGS
================================ */
const actionCodeSettings = {
    url: window.location.origin + "/bataWeb/home.html",
    handleCodeInApp: true
};

/* ===============================
   4️⃣ TOAST SYSTEM
================================ */
function showToast(message, type = "success") {
    let container = document.getElementById("toast-container");

    if (!container) {
        container = document.createElement("div");
        container.id = "toast-container";
        document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = `beast-toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
        <div class="toast-progress"></div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

/* ===============================
   5️⃣ MAIN LOGIC
================================ */
document.addEventListener("DOMContentLoaded", async () => {

    /* ===== MAGIC LINK AUTO LOGIN ===== */
    if (isSignInWithEmailLink(auth, window.location.href)) {
        let email = localStorage.getItem("emailForSignIn");

        if (!email) {
            email = prompt("Please confirm your email:");
        }

        try {
            await signInWithEmailLink(auth, email, window.location.href);
            localStorage.removeItem("emailForSignIn");

            showToast("Login Successful!", "success");
            setTimeout(() => {
                window.location.replace("./bataWeb/home.html");
            }, 1500);

        } catch (error) {
            showToast("Invalid or expired link.", "error");
        }
    }

    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const googleBtn = document.getElementById("googleBtn");
    const resendBtn = document.getElementById("resendVerificationBtn");
    const magicLinkBtn = document.getElementById("magicLinkBtn");

    /* ===============================
       MAGIC LINK LOGIN
    ================================ */
    let magicCooldown = false;

    if (magicLinkBtn) {
        magicLinkBtn.addEventListener("click", async () => {

            if (magicCooldown) {
                showToast("Please wait before trying again.", "error");
                return;
            }

            const email = document.getElementById("loginEmail").value;

            if (!email) {
                showToast("Enter your email first.", "error");
                return;
            }

            magicCooldown = true;
            magicLinkBtn.innerText = "SENDING...";
            magicLinkBtn.disabled = true;

            setTimeout(() => magicCooldown = false, 60000);

            try {
                await sendSignInLinkToEmail(auth, email, actionCodeSettings);
                localStorage.setItem("emailForSignIn", email);

                showToast("Magic link sent! Check your email.", "success");

            } catch (error) {
                handleFirebaseError(error);
            }

            magicLinkBtn.innerText = "Login with Magic Link";
            magicLinkBtn.disabled = false;
        });
    }

    /* ===============================
       RESEND VERIFICATION
    ================================ */
    if (resendBtn) {
        resendBtn.addEventListener("click", async () => {
            const user = auth.currentUser;

            if (!user) {
                showToast("Login first to resend verification.", "error");
                return;
            }

            try {
                await sendEmailVerification(user, actionCodeSettings);
                showToast("Verification email sent!", "success");

            } catch (error) {
                handleFirebaseError(error);
            }
        });
    }

    /* ===============================
       GOOGLE LOGIN
    ================================ */
    if (googleBtn) {
        googleBtn.addEventListener("click", async () => {
            try {
                const result = await signInWithPopup(auth, provider);

                showToast(`Welcome ${result.user.displayName}`, "success");

                setTimeout(() => {
                    window.location.replace("./bataWeb/home.html");
                }, 1500);

            } catch (error) {
                handleFirebaseError(error);
            }
        });
    }

    /* ===============================
       SIGNUP
    ================================ */
    if (signupForm) {
        signupForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("signupEmail").value;
            const password = document.getElementById("signupPassword").value;

            try {
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);

                await sendEmailVerification(userCredential.user, actionCodeSettings);

                showToast("Verification email sent!", "success");
                signupForm.reset();

            } catch (error) {
                handleFirebaseError(error);
            }
        });
    }

    /* ===============================
       LOGIN
    ================================ */
    if (loginForm) {
        loginForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            const email = document.getElementById("loginEmail").value;
            const password = document.getElementById("loginPassword").value;

            try {
                const userCredential = await signInWithEmailAndPassword(auth, email, password);

                if (!userCredential.user.emailVerified) {
                    showToast("Please verify your email first.", "error");
                    return;
                }

                showToast("Login successful!", "success");

                setTimeout(() => {
                    window.location.replace("./bataWeb/home.html");
                }, 1000);

            } catch (error) {
                handleFirebaseError(error);
            }
        });
    }

});

/* ===============================
   6️⃣ ERROR HANDLER
================================ */
function handleFirebaseError(error) {

    if (error.code === "auth/too-many-requests") {
        showToast("Too many attempts. Wait 15 minutes.", "error");

    } else if (error.code === "auth/quota-exceeded") {
        showToast("Daily email quota exceeded. Try later.", "error");

    } else if (error.code === "auth/email-already-in-use") {
        showToast("Email already registered.", "error");

    } else if (error.code === "auth/invalid-email") {
        showToast("Invalid email format.", "error");

    } else if (error.code === "auth/weak-password") {
        showToast("Password should be at least 6 characters.", "error");

    } else if (error.code === "auth/invalid-credential") {
        showToast("Invalid login credentials.", "error");

    } else if (error.code === "auth/unauthorized-continue-uri") {
        showToast("Domain not authorized in Firebase Console.", "error");

    } else {
        showToast(error.message, "error");
    }

    console.error("Firebase Error:", error.code, error.message);
}