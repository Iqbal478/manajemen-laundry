// js/dashboard.js
import { auth, db } from './firebase-config.js';
import { signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

// --- REFERENSI DOM DASHBOARD LAMA ---
const logoutBtn = document.getElementById('logoutBtn');
const customerForm = document.getElementById('customerForm');
const customerTableBody = document.querySelector('#customerTable tbody');
const customerMessage = document.getElementById('customer-message');
const serviceForm = document.getElementById('serviceForm');
const serviceTableBody = document.querySelector('#serviceTable tbody');
const serviceMessage = document.getElementById('service-message');

// --- REFERENSI DOM TRANSAKSI BARU ---
const selectCustomer = document.getElementById('selectCustomer');
const selectService = document.getElementById('selectService');
const weightInput = document.getElementById('weight');
const paymentMethod = document.getElementById('paymentMethod');
const estimatedPickupDisplay = document.getElementById('estimatedPickupDate');
const totalCostDisplay = document.getElementById('totalCostDisplay');
const totalCostInput = document.getElementById('totalCost');
const transactionForm = document.getElementById('transactionForm');
const transactionMessage = document.getElementById('transaction-message');
const transactionTableBody = document.querySelector('#transactionTable tbody');

// --- REFERENSI DOM LAPORAN BARU ---
const totalTransaksiDisplay = document.getElementById('totalTransaksiDisplay');
const totalPendapatanDisplay = document.getElementById('totalPendapatanDisplay');
const belumDiambilDisplay = document.getElementById('belumDiambilDisplay');
const reportTableBody = document.querySelector('#reportTable tbody');

let customersData = []; // Cache data pelanggan
let servicesData = []; // Cache data layanan


// --- FUNGSI PEMBANTU ---

function createActionButton(text, className, onClick) {
    const btn = document.createElement('button');
    btn.textContent = text;
    btn.className = `action-btn ${className}`; 
    btn.onclick = onClick;
    return btn;
}

function getStatusTag(status) {
    let className = '';
    switch (status) {
        case 'Diterima': className = 'status-diterima'; break;
        case 'Diproses': className = 'status-diproses'; break;
        case 'Selesai': className = 'status-selesai'; break;
        case 'Diambil': className = 'status-diambil'; break;
        default: className = 'status-default';
    }
    return `<span class="status-tag ${className}">${status}</span>`;
}


// --- FUNGSI CRUD CUSTOMER ---

// 2. READ (Membaca Daftar Pelanggan)
async function loadCustomers() {
    customerTableBody.innerHTML = ''; 
    const querySnapshot = await getDocs(collection(db, "customers"));
    
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const row = customerTableBody.insertRow();
        
        row.insertCell().textContent = data.name;
        row.cells[0].setAttribute('data-label', 'Nama'); // Responsif
        row.insertCell().textContent = data.phone;
        row.cells[1].setAttribute('data-label', 'No. Telepon'); // Responsif
        row.insertCell().textContent = data.address;
        row.cells[2].setAttribute('data-label', 'Alamat'); // Responsif

        const actionCell = row.insertCell();
        const editBtn = createActionButton('Edit', 'edit-btn', () => editCustomer(doc.id, data));
        const deleteBtn = createActionButton('Hapus', 'delete-btn', () => deleteCustomer(doc.id, data.name));

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);
    });
}

// 3. UPDATE (Memperbarui Data Pelanggan - Simplified)
function editCustomer(id, currentData) { 
    const newName = prompt(`Edit Nama untuk ${currentData.name}:`, currentData.name);
    if (newName === null) return; 
    const newPhone = prompt(`Edit No. Telepon untuk ${newName}:`, currentData.phone);
    if (newPhone === null) return; 
    const newAddress = prompt(`Edit Alamat untuk ${newName}:`, currentData.address);
    if (newAddress === null) return; 
    
    const customerRef = doc(db, "customers", id);
    updateDoc(customerRef, { name: newName, phone: newPhone, address: newAddress })
    .then(() => {
        alert(`Data pelanggan ${newName} berhasil diperbarui.`);
        loadCustomers();
        fillCustomerDropdown();
    });
}
// 4. DELETE (Menghapus Data Pelanggan)
function deleteCustomer(id, name) { 
    if (confirm(`Yakin ingin menghapus data pelanggan: ${name}?`)) {
        deleteDoc(doc(db, "customers", id))
            .then(() => {
                alert(`Pelanggan ${name} berhasil dihapus.`);
                loadCustomers();
                fillCustomerDropdown();
            });
    }
}


// --- FUNGSI CRUD LAYANAN ---

// 2. READ (Membaca Daftar Layanan)
async function loadServices() {
    serviceTableBody.innerHTML = ''; 
    const querySnapshot = await getDocs(collection(db, "services"));
    
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const row = serviceTableBody.insertRow();
        
        row.insertCell().textContent = data.name;
        row.cells[0].setAttribute('data-label', 'Nama Layanan'); // Responsif
        row.insertCell().textContent = 'Rp ' + data.price.toLocaleString('id-ID'); 
        row.cells[1].setAttribute('data-label', 'Harga'); // Responsif
        row.insertCell().textContent = `${data.duration} Jam`;
        row.cells[2].setAttribute('data-label', 'Durasi'); // Responsif

        const actionCell = row.insertCell();
        const editBtn = createActionButton('Edit', 'edit-btn', () => editService(doc.id, data));
        const deleteBtn = createActionButton('Hapus', 'delete-btn', () => deleteService(doc.id, data.name));

        actionCell.appendChild(editBtn);
        actionCell.appendChild(deleteBtn);
    });
}
// 3. UPDATE (Memperbarui Data Layanan)
function editService(id, currentData) { 
    const newName = prompt(`Edit Nama Layanan (${currentData.name}):`, currentData.name);
    if (newName === null) return;
    const newPriceStr = prompt(`Edit Harga (Rp) untuk ${newName}:`, currentData.price);
    if (newPriceStr === null) return;
    const newDurationStr = prompt(`Edit Durasi (Jam) untuk ${newName}:`, currentData.duration);
    if (newDurationStr === null) return;
    
    const newPrice = parseInt(newPriceStr);
    const newDuration = parseInt(newDurationStr);

    if (isNaN(newPrice) || isNaN(newDuration)) {
        alert("Harga dan Durasi harus berupa angka.");
        return;
    }

    const serviceRef = doc(db, "services", id);
    updateDoc(serviceRef, { name: newName, price: newPrice, duration: newDuration })
    .then(() => {
        alert(`Layanan ${newName} berhasil diperbarui.`);
        loadServices();
        fillServiceDropdown();
    });
}
// 4. DELETE (Menghapus Data Layanan)
function deleteService(id, name) { 
    if (confirm(`Yakin ingin menghapus layanan: ${name}?`)) {
        deleteDoc(doc(db, "services", id))
            .then(() => {
                alert(`Layanan ${name} berhasil dihapus.`);
                loadServices();
                fillServiceDropdown();
            });
    }
}


// --- FUNGSI BARU UNTUK TRANSAKSI (LND-004 & LND-005) ---

// Mengisi dropdown Pelanggan
async function fillCustomerDropdown() {
    const q = query(collection(db, "customers"), orderBy("name"));
    const querySnapshot = await getDocs(q);
    customersData = []; 
    selectCustomer.innerHTML = '<option value="">-- Cari atau Pilih Pelanggan --</option>';

    querySnapshot.forEach((doc) => {
        const data = doc.data();
        customersData.push({ id: doc.id, ...data });
        const option = document.createElement('option');
        option.value = doc.id;
        option.textContent = `${data.name} (${data.phone})`;
        selectCustomer.appendChild(option);
    });
}

// Mengisi dropdown Layanan
async function fillServiceDropdown() {
    const q = query(collection(db, "services"), orderBy("name"));
    const querySnapshot = await getDocs(q);
    servicesData = []; 
    selectService.innerHTML = '<option value="">-- Pilih Jenis Layanan --</option>';

    querySnapshot.forEach((doc) => {
        const data = doc.data();
        servicesData.push({ id: doc.id, ...data });
        const option = document.createElement('option');
        option.value = doc.id;
        option.textContent = `${data.name} (Rp ${data.price.toLocaleString('id-ID')}/${data.duration} Jam)`;
        selectService.appendChild(option);
    });
}

// Kalkulasi Biaya dan Estimasi Waktu (Real-time)
function updateCalculation() {
    const selectedServiceId = selectService.value;
    const weight = parseFloat(weightInput.value) > 0 ? parseFloat(weightInput.value) : 0; 
    
    let totalCost = 0;
    let estimatedDuration = 0;
    
    const selectedService = servicesData.find(s => s.id === selectedServiceId);
    
    if (selectedService) {
        totalCost = weight * selectedService.price;
        estimatedDuration = selectedService.duration;
    } else {
        estimatedPickupDisplay.textContent = '-- Pilih Layanan --';
    }

    totalCostDisplay.textContent = `Rp ${totalCost.toLocaleString('id-ID')}`;
    totalCostInput.value = totalCost;

    // Estimasi Pengambilan (LND-005)
    if (estimatedDuration > 0) {
        const pickupTime = new Date();
        pickupTime.setHours(pickupTime.getHours() + estimatedDuration);
        
        const options = { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        estimatedPickupDisplay.textContent = `${pickupTime.toLocaleDateString('id-ID', options)} (${estimatedDuration} Jam)`;
    }
}

// FUNGSI UTAMA CETAK STRUK (LND-004)
function printStruk(id, data, customer, service) {
    const pickupDate = new Date(data.estimatedPickup.seconds * 1000).toLocaleString('id-ID');

    const strukContent = `
        =================================
        |  STRUK TRANSAKSI LAUNDRY KITA  |
        =================================
        No. Transaksi: ${id.substring(0, 8).toUpperCase()}
        Tanggal Masuk: ${new Date(data.transactionDate.seconds * 1000).toLocaleString('id-ID')}
        
        --- DETAIL PELANGGAN ---
        Nama: ${customer.name}
        Telp: ${customer.phone || '-'}

        --- RINCIAN PESANAN ---
        Layanan: ${service.name} (${service.duration} Jam)
        Berat/Qty: ${data.weight} Kg
        Harga/Kg: Rp ${service.price.toLocaleString('id-ID')}
        
        --- TOTAL & PEMBAYARAN ---
        TOTAL BIAYA: Rp ${data.totalCost.toLocaleString('id-ID')}
        Pembayaran: ${data.paymentMethod}
        Status: ${data.status}

        --- PENGAMBILAN ---
        ESTIMASI SELESAI: ${pickupDate}
        
        =================================
        TERIMA KASIH TELAH MENGGUNAKAN JASA KAMI
    `;
    
    console.log(strukContent); 
    alert(`Transaksi ${id.substring(0, 8)} berhasil dicatat. Struk siap dicetak (Lihat Console Browser untuk simulasi).`);
}


// Muat Riwayat Transaksi
async function loadTransactions() {
    transactionTableBody.innerHTML = ''; 
    const q = query(collection(db, "transactions"), orderBy("transactionDate", "desc"));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const customer = customersData.find(c => c.id === data.customerId) || { name: 'N/A' };
        const service = servicesData.find(s => s.id === data.serviceId) || { name: 'N/A' };
        
        const row = transactionTableBody.insertRow();
        row.insertCell().textContent = doc.id.substring(0, 6).toUpperCase(); 
        row.cells[0].setAttribute('data-label', 'No. Transaksi');
        row.insertCell().textContent = customer.name;
        row.cells[1].setAttribute('data-label', 'Pelanggan');
        row.insertCell().textContent = service.name;
        row.cells[2].setAttribute('data-label', 'Layanan');
        row.insertCell().textContent = `Rp ${data.totalCost.toLocaleString('id-ID')}`;
        row.cells[3].setAttribute('data-label', 'Total Biaya');
        
        const estimatedPickupTime = new Date(data.estimatedPickup.seconds * 1000);
        row.insertCell().textContent = estimatedPickupTime.toLocaleDateString('id-ID', {day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'});
        row.cells[4].setAttribute('data-label', 'Estimasi Ambil');
        
        row.insertCell().innerHTML = getStatusTag(data.status);
        row.cells[5].setAttribute('data-label', 'Status');

        const actionCell = row.insertCell();
        row.cells[6].setAttribute('data-label', 'Aksi');
        const struckBtn = createActionButton('Struk', 'edit-btn', () => printStruk(doc.id, data, customer, service));
        const statusBtn = createActionButton('Ubah Status', 'primary-btn', () => updateStatus(doc.id, data.status, customer.name));
        
        actionCell.appendChild(struckBtn);
        actionCell.appendChild(statusBtn);
    });
}

async function updateStatus(id, currentStatus, customerName) {
    const newStatus = prompt(`Ubah status transaksi ${id.substring(0, 6)} milik ${customerName}. Status saat ini: ${currentStatus}.\n\nMasukkan status baru (Diterima, Diproses, Selesai, Diambil):`);
    
    if (newStatus && ['Diterima', 'Diproses', 'Selesai', 'Diambil'].includes(newStatus)) {
        const transactionRef = doc(db, "transactions", id);
        
        await updateDoc(transactionRef, { status: newStatus })
            .then(() => {
                alert(`Status transaksi berhasil diperbarui menjadi: ${newStatus}.`);
                loadTransactions();
                loadReport();
            })
            .catch(error => console.error("Gagal memperbarui status: ", error));
    } else if (newStatus !== null) {
        alert("Input status tidak valid. Status harus salah satu dari: Diterima, Diproses, Selesai, Diambil.");
    }
}


// --- FUNGSI LAPORAN KEUANGAN ---

async function loadReport() {
    reportTableBody.innerHTML = '';
    const q = query(collection(db, "transactions"));
    const querySnapshot = await getDocs(q);

    let totalTransactions = 0;
    let totalRevenue = 0;
    let pendingPickupCount = 0;

    querySnapshot.forEach((doc) => {
        const data = doc.data();
        const customer = customersData.find(c => c.id === data.customerId) || { name: 'N/A' };
        
        totalTransactions++; // Hitung semua transaksi

        // Aggregasi data
        if (data.status !== 'Diambil') {
            pendingPickupCount++; // Hitung yang statusnya belum Diambil
        }
        
        if (data.status === 'Selesai' || data.status === 'Diambil') {
            totalRevenue += data.totalCost;
            
            // Tampilkan detail transaksi yang Selesai/Diambil di tabel laporan
            const row = reportTableBody.insertRow();
            row.insertCell().textContent = new Date(data.transactionDate.seconds * 1000).toLocaleDateString('id-ID');
            row.cells[0].setAttribute('data-label', 'Tanggal Masuk'); // Responsif
            row.insertCell().textContent = doc.id.substring(0, 6).toUpperCase();
            row.cells[1].setAttribute('data-label', 'No. Transaksi'); // Responsif
            row.insertCell().textContent = customer.name;
            row.cells[2].setAttribute('data-label', 'Pelanggan'); // Responsif
            row.insertCell().textContent = `Rp ${data.totalCost.toLocaleString('id-ID')}`;
            row.cells[3].setAttribute('data-label', 'Biaya'); // Responsif
            row.insertCell().textContent = data.paymentMethod;
            row.cells[4].setAttribute('data-label', 'Metode Bayar'); // Responsif
        }
    });

    // Update kotak statistik
    totalTransaksiDisplay.textContent = totalTransactions;
    totalPendapatanDisplay.textContent = `Rp ${totalRevenue.toLocaleString('id-ID')}`;
    belumDiambilDisplay.textContent = pendingPickupCount;
}


// --- OTENTIKASI DAN INISIALISASI ---

// FIX: Pengecekan Autentikasi HARUS memanggil fungsi yang sudah didefinisikan di atas
onAuthStateChanged(auth, async (user) => { 
    if (!user) {
        window.location.href = 'index.html'; 
    } else {
        // Muat data untuk Dropdown Transaksi dan Table Customer/Service
        await fillCustomerDropdown();
        await fillServiceDropdown();
        
        // Muat semua table
        loadCustomers();
        loadServices();
        loadTransactions(); // Muat Riwayat Transaksi
        loadReport(); // Muat Laporan Keuangan
    }
});

// Listener Logout
logoutBtn.addEventListener('click', () => {
    signOut(auth).then(() => {
        window.location.href = 'index.html';
    }).catch((error) => {
        console.error("Gagal Logout:", error);
    });
});


// MODIFIKASI LISTENER FORM CREATE CUSTOMER
customerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;
    const address = document.getElementById('customerAddress').value;

    // 🚨 IMPLEMENTASI PENCEGAHAN DATA GANDA (Efficiency: Space)
    const phoneExists = customersData.some(customer => customer.phone === phone);

    if (phoneExists) {
        customerMessage.textContent = '❌ Error: Nomor telepon ini sudah terdaftar. Silakan gunakan data yang sudah ada.';
        return;
    }
    
    try {
        await addDoc(collection(db, "customers"), {
            name: name,
            phone: phone,
            address: address,
            createdAt: new Date()
        });
        
        customerForm.reset();
        customerMessage.textContent = '✅ Data pelanggan berhasil disimpan!';
        loadCustomers(); 
        fillCustomerDropdown(); // Update dropdown transaksi

    } catch (error) {
        console.error("Error menambahkan dokumen: ", error);
        customerMessage.textContent = `❌ Gagal menyimpan data: ${error.message}`;
    }
});


// --- LISTENER FORM CREATE LAYANAN ---
serviceForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('serviceName').value;
    const price = parseInt(document.getElementById('servicePrice').value);
    const duration = parseInt(document.getElementById('serviceDuration').value);
    
    if (isNaN(price) || isNaN(duration)) {
        serviceMessage.textContent = '❌ Harga dan Durasi harus berupa angka yang valid.';
        return;
    }

    try {
        await addDoc(collection(db, "services"), {
            name: name,
            price: price, 
            duration: duration 
        });
        
        serviceForm.reset();
        serviceMessage.textContent = '✅ Layanan baru berhasil ditambahkan!';
        loadServices(); 
        fillServiceDropdown(); // Update dropdown transaksi

    } catch (error) {
        console.error("Error menambahkan layanan: ", error);
        serviceMessage.textContent = `❌ Gagal menyimpan data: ${error.message}`;
    }
});


// --- LISTENER PERUBAHAN KALKULASI (Real-time) ---
selectService.addEventListener('change', updateCalculation);
weightInput.addEventListener('input', updateCalculation);


// --- LISTENER FORM CREATE TRANSAKSI (LND-004) ---
transactionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customerId = selectCustomer.value;
    const serviceId = selectService.value;
    const weight = parseFloat(weightInput.value);
    const payment = paymentMethod.value;
    const totalCost = parseFloat(totalCostInput.value);
    
    if (!customerId || !serviceId || weight <= 0 || !payment || totalCost <= 0) {
        transactionMessage.textContent = '❌ Mohon lengkapi semua data transaksi.';
        return;
    }

    const selectedService = servicesData.find(s => s.id === serviceId);
    const estimatedDuration = selectedService ? selectedService.duration : 0;

    const estimatedPickup = new Date();
    estimatedPickup.setHours(estimatedPickup.getHours() + estimatedDuration);
    
    try {
        const docRef = await addDoc(collection(db, "transactions"), {
            customerId: customerId,
            serviceId: serviceId,
            weight: weight,
            totalCost: totalCost,
            paymentMethod: payment, 
            estimatedPickup: estimatedPickup, 
            status: 'Diterima', // Status awal
            transactionDate: new Date()
        });
        
        transactionMessage.textContent = `✅ Transaksi berhasil dicatat! No. ${docRef.id.substring(0, 6)}`;
        
        const customer = customersData.find(c => c.id === customerId);
        
        printStruk(docRef.id, { 
            customerId, serviceId, weight, totalCost, paymentMethod: payment, 
            estimatedPickup: {seconds: estimatedPickup.getTime() / 1000}, status: 'Diterima',
            transactionDate: {seconds: new Date().getTime() / 1000}
        }, customer, selectedService);

        transactionForm.reset();
        updateCalculation(); // Reset display
        loadTransactions(); // Muat ulang riwayat
        loadReport(); // Muat ulang laporan

    } catch (error) {
        console.error("Error mencatat transaksi: ", error);
        transactionMessage.textContent = `❌ Gagal mencatat transaksi: ${error.message}`;
    }
});


// --- FUNGSI NAVIGASI DASHBOARD (USABILITY) ---

const navItems = document.querySelectorAll('.sidebar .nav-item');
const sections = document.querySelectorAll('.content .card');

function showSection(targetId) {
    sections.forEach(section => {
        section.classList.toggle('active-section', section.id === targetId);
        section.classList.toggle('hidden-section', section.id !== targetId);
    });
}

// Inisialisasi: Pastikan hanya section Transaksi yang terlihat di awal
document.addEventListener('DOMContentLoaded', () => {
    const initialActiveLink = document.querySelector('.sidebar .nav-item[href="#input-transaksi"]');
    if (initialActiveLink) {
        initialActiveLink.classList.add('active');
        showSection('input-transaksi');
    }
});

// Listener untuk navigasi
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        
        navItems.forEach(nav => nav.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        const targetId = e.currentTarget.getAttribute('href').substring(1);
        showSection(targetId);
    });
});