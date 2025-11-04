import { auth } from './firebase-config.js'; 

import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

// ... (sisanya tidak perlu diubah)

const loginForm = document.getElementById('loginForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const errorMessage = document.getElementById('error-message');

loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = emailInput.value;
    const password = passwordInput.value;
    
    // Clear pesan kesalahan sebelumnya
    errorMessage.textContent = ''; 
    errorMessage.className = 'error-text'; // Atur kembali kelas error

    // Menonaktifkan tombol saat proses berlangsung
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.disabled = true;
    loginBtn.textContent = 'Memproses...';

    signInWithEmailAndPassword(auth, email, password)
        .then((userCredential) => {
            // Berhasil - Lanjutkan ke Dashboard
            console.log("Login Berhasil, mengarahkan ke dashboard...");
            window.location.href = 'dashboard.html'; // REDIRECT BERHASIL
            setTimeout(() => {
                 window.location.href = 'dashboard.html'; // REDIRECT BERHASIL
            }, 500);
        })
        .catch((error) => {
            // Gagal - Tampilkan Notif Username / Password Salah
            console.error("Login Gagal:", error.message);
            
            let userFriendlyMessage = "Username/Password salah. Silakan coba lagi.";
            
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
                userFriendlyMessage = "❌ Email atau Password Admin tidak valid.";
            } else if (error.code === 'auth/too-many-requests') {
                 userFriendlyMessage = "❌ Akun diblokir sementara karena terlalu banyak percobaan gagal.";
            }

            errorMessage.textContent = userFriendlyMessage;
        })
        .finally(() => {
            // Aktifkan kembali tombol
            const loginBtn = document.getElementById('loginBtn');
            loginBtn.disabled = false;
            loginBtn.textContent = 'Login';
        });
});