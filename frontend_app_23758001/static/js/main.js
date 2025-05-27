// Global Variables
let accessToken = '';
let currentUser = null;
let isAdmin = false;

// Fake data for registration
const fakeNames = [
    'Andi Pratama', 'Sari Dewi', 'Budi Santoso', 'Maya Putri', 'Rizki Fauzi',
    'Indah Sari', 'Arief Rahman', 'Dewi Lestari', 'Fajar Nugraha', 'Sinta Maharani',
    'Doni Hermawan', 'Lina Sari', 'Eko Prasetyo', 'Nina Anjani', 'Rudi Hartono'
];

const graduationYears = [2018, 2019, 2020, 2021, 2022, 2023, 2024];

const majors = [
    'Teknik Informatika', 'Sistem Informasi', 'Teknik Komputer', 
    'Teknik Elektro', 'Manajemen Informatika', 'Teknik Industri'
];

const jobPositions = [
    'Software Engineer', 'Frontend Developer', 'Backend Developer', 
    'Full Stack Developer', 'UI/UX Designer', 'Data Analyst', 
    'Project Manager', 'System Analyst', 'DevOps Engineer', 
    'Quality Assurance', 'Business Analyst', 'Technical Lead'
];

// DOM Elements
const loginSection = document.getElementById('login-section');
const registerSection = document.getElementById('register-section');
const dashboardSection = document.getElementById('dashboard-section');
const adminDashboard = document.getElementById('admin-dashboard');
const userDashboard = document.getElementById('user-dashboard');
const navUserInfo = document.getElementById('nav-user-info');
const userGreeting = document.getElementById('user-greeting');
const alertContainer = document.getElementById('alert-container');

// Forms
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const alumniForm = document.getElementById('alumni-form');
const profileForm = document.getElementById('profile-form');

// Buttons
const logoutBtn = document.getElementById('logout-btn');
const showRegisterBtn = document.getElementById('show-register-btn');
const showLoginBtn = document.getElementById('show-login-btn');
const generateNameBtn = document.getElementById('generate-name-btn');
const addAlumniBtn = document.getElementById('add-alumni-btn');
const editProfileBtn = document.getElementById('edit-profile-btn');
const saveAlumniBtn = document.getElementById('save-alumni-btn');
const saveProfileBtn = document.getElementById('save-profile-btn');

// Modals
const alumniModal = new bootstrap.Modal(document.getElementById('alumniModal'));
const profileModal = new bootstrap.Modal(document.getElementById('profileModal'));

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    populateSelectOptions();
});

// Initialize Application
function initializeApp() {
    // Check if user is already logged in
    const token = localStorage.getItem('access_token');
    if (token) {
        accessToken = token;
        verifyToken();
    } else {
        showLoginSection();
    }
}

// Setup Event Listeners
function setupEventListeners() {
    // Login Form
    loginForm.addEventListener('submit', handleLogin);
    
    // Register Form
    registerForm.addEventListener('submit', handleRegister);
    
    // Navigation
    showRegisterBtn.addEventListener('click', showRegisterSection);
    showLoginBtn.addEventListener('click', showLoginSection);
    logoutBtn.addEventListener('click', handleLogout);
    
    // Alumni Management
    addAlumniBtn.addEventListener('click', showAddAlumniModal);
    saveAlumniBtn.addEventListener('click', handleSaveAlumni);
    
    // Profile Management
    editProfileBtn.addEventListener('click', showEditProfileModal);
    saveProfileBtn.addEventListener('click', handleSaveProfile);
    
    // Generate fake data
    generateNameBtn.addEventListener('click', generateFakeData);
    
    // Search and Filter
    const searchInput = document.getElementById('search-alumni');
    const filterYear = document.getElementById('filter-year');
    const filterMajor = document.getElementById('filter-major');
    
    if (searchInput) searchInput.addEventListener('input', filterAlumni);
    if (filterYear) filterYear.addEventListener('change', filterAlumni);
    if (filterMajor) filterMajor.addEventListener('change', filterAlumni);
}

// Populate Select Options
function populateSelectOptions() {
    // Graduation Years
    const yearSelects = document.querySelectorAll('#reg-graduation-year, #alumni-graduation-year, #filter-year');
    yearSelects.forEach(select => {
        graduationYears.forEach(year => {
            const option = new Option(year, year);
            select.appendChild(option);
        });
    });
    
    // Majors
    const majorSelects = document.querySelectorAll('#reg-major, #alumni-major, #filter-major');
    majorSelects.forEach(select => {
        majors.forEach(major => {
            const option = new Option(major, major);
            select.appendChild(option);
        });
    });
    
    // Job Positions
    const jobSelect = document.getElementById('reg-job-position');
    if (jobSelect) {
        jobPositions.forEach(job => {
            const option = new Option(job, job);
            jobSelect.appendChild(option);
        });
    }
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    
    try {
        showLoading('Sedang masuk...');
        
        const response = await fetch('/api/token/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify({ username, password })
        });
        
        if (response.ok) {
            const data = await response.json();
            accessToken = data.access;
            localStorage.setItem('access_token', accessToken);
            
            await getCurrentUser();
            showDashboard();
            showAlert('Login berhasil!', 'success');
        } else {
            const errorData = await response.json();
            showAlert('Login gagal. Periksa username dan password.', 'danger');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert('Terjadi kesalahan saat login.', 'danger');
    } finally {
        hideLoading();
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const formData = {
        username: document.getElementById('reg-username').value,
        email: document.getElementById('reg-email').value,
        password: document.getElementById('reg-password').value,
        password2: document.getElementById('reg-password2').value,
        name: document.getElementById('reg-name').value,
        graduation_year: document.getElementById('reg-graduation-year').value,
        major: document.getElementById('reg-major').value,
        job_position: document.getElementById('reg-job-position').value,
        company: document.getElementById('reg-company').value
    };
    
    // Validate passwords match
    if (formData.password !== formData.password2) {
        showAlert('Password tidak cocok!', 'danger');
        return;
    }
    
    try {
        showLoading('Sedang mendaftar...');
        
        const response = await fetch('/api/register/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(formData)
        });
        
        if (response.ok) {
            showAlert('Registrasi berhasil! Silakan login.', 'success');
            registerForm.reset();
            showLoginSection();
        } else {
            const errorData = await response.json();
            const errorMessage = Object.values(errorData).flat().join(' ');
            showAlert(`Registrasi gagal: ${errorMessage}`, 'danger');
        }
    } catch (error) {
        console.error('Register error:', error);
        showAlert('Terjadi kesalahan saat registrasi.', 'danger');
    } finally {
        hideLoading();
    }
}

async function verifyToken() {
    try {
        await getCurrentUser();
        showDashboard();
    } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('access_token');
        accessToken = '';
        showLoginSection();
    }
}

async function getCurrentUser() {
    const response = await fetch('/current_user/', {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
        }
    });
    
    if (response.ok) {
        currentUser = await response.json();
        isAdmin = currentUser.is_staff || currentUser.is_superuser;
        updateNavigation();
    } else {
        throw new Error('Failed to get current user');
    }
}

function handleLogout() {
    accessToken = '';
    currentUser = null;
    isAdmin = false;
    localStorage.removeItem('access_token');
    
    loginForm.reset();
    showLoginSection();
    showAlert('Logout berhasil!', 'success');
}

// UI Navigation Functions
function showLoginSection() {
    hideAllSections();
    loginSection.style.display = 'block';
    navUserInfo.style.display = 'none';
}

function showRegisterSection() {
    hideAllSections();
    registerSection.style.display = 'block';
    navUserInfo.style.display = 'none';
}

function showDashboard() {
    hideAllSections();
    dashboardSection.style.display = 'block';
    navUserInfo.style.display = 'flex';
    
    if (isAdmin) {
        adminDashboard.style.display = 'block';
        userDashboard.style.display = 'none';
        loadAlumniList();
    } else {
        adminDashboard.style.display = 'none';
        userDashboard.style.display = 'block';
        loadUserProfile();
    }
}

function hideAllSections() {
    loginSection.style.display = 'none';
    registerSection.style.display = 'none';
    dashboardSection.style.display = 'none';
}

function updateNavigation() {
    if (currentUser) {
        userGreeting.textContent = `Halo, ${currentUser.username}${isAdmin ? ' (Admin)' : ''}`;
    }
}

// Alumni Management Functions (Admin Only)
async function loadAlumniList() {
    try {
        const response = await fetch('/api/alumni/', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const alumni = await response.json();
            displayAlumniList(alumni);
        } else {
            showAlert('Gagal memuat data alumni.', 'danger');
        }
    } catch (error) {
        console.error('Error loading alumni:', error);
        showAlert('Terjadi kesalahan saat memuat data alumni.', 'danger');
    }
}

function displayAlumniList(alumni) {
    const alumniList = document.getElementById('alumni-list');
    
    if (alumni.length === 0) {
        alumniList.innerHTML = '<div class="alert alert-info">Belum ada data alumni.</div>';
        return;
    }
    
    const alumniHTML = alumni.map(alum => `
        <div class="card alumni-card mb-3" data-alumni-id="${alum.id}">
            <div class="card-body">
                <div class="row">
                    <div class="col-md-8">
                        <h5 class="card-title text-gradient">${alum.name}</h5>
                        <div class="alumni-info">
                            <p class="mb-1"><i class="fas fa-envelope me-2"></i>${alum.email}</p>
                            <p class="mb-1"><i class="fas fa-graduation-cap me-2"></i>${alum.major} (${alum.graduation_year})</p>
                            <p class="mb-1"><i class="fas fa-briefcase me-2"></i>${alum.job_position}</p>
                            <p class="mb-0"><i class="fas fa-building me-2"></i>${alum.company}</p>
                        </div>
                    </div>
                    <div class="col-md-4">
                        <div class="alumni-actions">
                            <button class="btn btn-primary btn-sm" onclick="editAlumni(${alum.id})">
                                <i class="fas fa-edit me-1"></i>Edit
                            </button>
                            <button class="btn btn-danger btn-sm" onclick="deleteAlumni(${alum.id})">
                                <i class="fas fa-trash me-1"></i>Hapus
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    alumniList.innerHTML = alumniHTML;
}

function showAddAlumniModal() {
    document.getElementById('alumniModalTitle').textContent = 'Tambah Alumni';
    document.getElementById('alumni-id').value = '';
    alumniForm.reset();
    alumniModal.show();
}

async function editAlumni(id) {
    try {
        const response = await fetch(`/api/alumni/${id}/`, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const alumni = await response.json();
            
            document.getElementById('alumniModalTitle').textContent = 'Edit Alumni';
            document.getElementById('alumni-id').value = alumni.id;
            document.getElementById('alumni-name').value = alumni.name;
            document.getElementById('alumni-email').value = alumni.email;
            document.getElementById('alumni-graduation-year').value = alumni.graduation_year;
            document.getElementById('alumni-major').value = alumni.major;
            document.getElementById('alumni-job-position').value = alumni.job_position;
            document.getElementById('alumni-company').value = alumni.company;
            
            alumniModal.show();
        } else {
            showAlert('Gagal memuat data alumni.', 'danger');
        }
    } catch (error) {
        console.error('Error loading alumni:', error);
        showAlert('Terjadi kesalahan saat memuat data alumni.', 'danger');
    }
}

async function handleSaveAlumni() {
    const alumniId = document.getElementById('alumni-id').value;
    const isEdit = !!alumniId;
    
    const alumniData = {
        name: document.getElementById('alumni-name').value,
        email: document.getElementById('alumni-email').value,
        graduation_year: document.getElementById('alumni-graduation-year').value,
        major: document.getElementById('alumni-major').value,
        job_position: document.getElementById('alumni-job-position').value,
        company: document.getElementById('alumni-company').value
    };
    
    try {
        const url = isEdit ? `/api/alumni/${alumniId}/` : '/api/alumni/';
        const method = isEdit ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(alumniData)
        });
        
        if (response.ok) {
            alumniModal.hide();
            loadAlumniList();
            showAlert(`Alumni berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}!`, 'success');
        } else {
            const errorData = await response.json();
            const errorMessage = Object.values(errorData).flat().join(' ');
            showAlert(`Gagal menyimpan alumni: ${errorMessage}`, 'danger');
        }
    } catch (error) {
        console.error('Error saving alumni:', error);
        showAlert('Terjadi kesalahan saat menyimpan data alumni.', 'danger');
    }
}

async function deleteAlumni(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus alumni ini?')) {
        return;
    }
    
    try {
        const response = await fetch(`/api/alumni/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'X-CSRFToken': getCSRFToken()
            }
        });
        
        if (response.ok) {
            loadAlumniList();
            showAlert('Alumni berhasil dihapus!', 'success');
        } else {
            showAlert('Gagal menghapus alumni.', 'danger');
        }
    } catch (error) {
        console.error('Error deleting alumni:', error);
        showAlert('Terjadi kesalahan saat menghapus alumni.', 'danger');
    }
}

// User Profile Functions
async function loadUserProfile() {
    try {
        const response = await fetch('/api/alumni/my-profile/', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.ok) {
            const profile = await response.json();
            displayUserProfile(profile);
        } else {
            showAlert('Gagal memuat profil pengguna.', 'danger');
        }
    } catch (error) {
        console.error('Error loading profile:', error);
        showAlert('Terjadi kesalahan saat memuat profil.', 'danger');
    }
}

function displayUserProfile(profile) {
    const userProfile = document.getElementById('user-profile');
    
    const profileHTML = `
        <div class="card profile-card">
            <div class="card-body">
                <h5 class="card-title text-gradient mb-4">${profile.name}</h5>
                <div class="profile-info">
                    <div class="info-item">
                        <div class="info-label">Email</div>
                        <div class="info-value">${profile.email}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Tahun Lulus</div>
                        <div class="info-value">${profile.graduation_year}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Jurusan</div>
                        <div class="info-value">${profile.major}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Posisi Kerja</div>
                        <div class="info-value">${profile.job_position}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Perusahaan</div>
                        <div class="info-value">${profile.company}</div>
                    </div>
                    <div class="info-item">
                        <div class="info-label">Terdaftar Sejak</div>
                        <div class="info-value">${new Date(profile.created_at).toLocaleDateString('id-ID')}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    userProfile.innerHTML = profileHTML;
}

function showEditProfileModal() {
    // Load current profile data into modal
    loadUserProfile().then(() => {
        const response = fetch('/api/alumni/my-profile/', {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            }
        }).then(res => res.json()).then(profile => {
            document.getElementById('profile-name').value = profile.name;
            document.getElementById('profile-email').value = profile.email;
            document.getElementById('profile-company').value = profile.company;
            document.getElementById('profile-job-position').value = profile.job_position;
            
            profileModal.show();
        });
    });
}

async function handleSaveProfile() {
    const profileData = {
        name: document.getElementById('profile-name').value,
        email: document.getElementById('profile-email').value,
        company: document.getElementById('profile-company').value,
        job_position: document.getElementById('profile-job-position').value
    };
    
    try {
        const response = await fetch('/api/alumni/my-profile/', {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(profileData)
        });
        
        if (response.ok) {
            profileModal.hide();
            loadUserProfile();
            showAlert('Profil berhasil diperbarui!', 'success');
        } else {
            const errorData = await response.json();
            const errorMessage = Object.values(errorData).flat().join(' ');
            showAlert(`Gagal memperbarui profil: ${errorMessage}`, 'danger');
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showAlert('Terjadi kesalahan saat memperbarui profil.', 'danger');
    }
}

// Utility Functions
function generateFakeData() {
    const randomName = fakeNames[Math.floor(Math.random() * fakeNames.length)];
    const randomYear = graduationYears[Math.floor(Math.random() * graduationYears.length)];
    const randomMajor = majors[Math.floor(Math.random() * majors.length)];
    const randomJob = jobPositions[Math.floor(Math.random() * jobPositions.length)];
    
    document.getElementById('reg-name').value = randomName;
    document.getElementById('reg-graduation-year').value = randomYear;
    document.getElementById('reg-major').value = randomMajor;
    document.getElementById('reg-job-position').value = randomJob;
}

function filterAlumni() {
    const searchTerm = document.getElementById('search-alumni').value.toLowerCase();
    const filterYear = document.getElementById('filter-year').value;
    const filterMajor = document.getElementById('filter-major').value;
    
    const alumniCards = document.querySelectorAll('.alumni-card');
    
    alumniCards.forEach(card => {
        const name = card.querySelector('.card-title').textContent.toLowerCase();
        const year = card.querySelector('.alumni-info').textContent;
        const major = card.querySelector('.alumni-info').textContent;
        
        const matchesSearch = name.includes(searchTerm);
        const matchesYear = !filterYear || year.includes(filterYear);
        const matchesMajor = !filterMajor || major.includes(filterMajor);
        
        if (matchesSearch && matchesYear && matchesMajor) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

function showAlert(message, type) {
    const alertHTML = `
        <div class="alert alert-${type} alert-dismissible fade show" role="alert">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-circle' : 'info-circle'} me-2"></i>
            ${message}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    alertContainer.innerHTML = alertHTML;
    
    // Auto dismiss after 5 seconds
    setTimeout(() => {
        const alert = alertContainer.querySelector('.alert');
        if (alert) {
            const bsAlert = new bootstrap.Alert(alert);
            bsAlert.close();
        }
    }, 5000);
}

function showLoading(message = 'Loading...') {
    const loadingHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <span>${message}</span>
        </div>
    `;
    
    // You can customize where to show loading based on context
    // For now, we'll use alert container
    alertContainer.innerHTML = loadingHTML;
}

function hideLoading() {
    alertContainer.innerHTML = '';
}

function getCSRFToken() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'csrftoken') {
            return value;
        }
    }
    return '';
}