// Portal de Citas Médicas - Funciones JavaScript
// ================================================

// Variables globales
let currentUser = null;
let users = [];
let appointments = [];

// Configuración de especialidades
const specialties = {
    'cardiologia': { name: 'Cardiología', price: 120, icon: 'fas fa-heartbeat' },
    'dermatologia': { name: 'Dermatología', price: 100, icon: 'fas fa-hand-dots' },
    'neurologia': { name: 'Neurología', price: 150, icon: 'fas fa-brain' },
    'pediatria': { name: 'Pediatría', price: 80, icon: 'fas fa-baby' },
    'ginecologia': { name: 'Ginecología', price: 90, icon: 'fas fa-venus' },
    'traumatologia': { name: 'Traumatología', price: 110, icon: 'fas fa-bone' },
    'oftalmologia': { name: 'Oftalmología', price: 85, icon: 'fas fa-eye' },
    'medicina-general': { name: 'Medicina General', price: 60, icon: 'fas fa-stethoscope' }
};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// ============================================
// FUNCIONES DE INICIALIZACIÓN
// ============================================

function initializeApp() {
    loadDataFromStorage();
    updateUI();
    setupEventListeners();
    
    // Configurar fecha mínima en formularios de citas
    const today = new Date().toISOString().split('T')[0];
    const dateInputs = document.querySelectorAll('input[type="date"]');
    dateInputs.forEach(input => {
        input.setAttribute('min', today);
    });
}

function loadDataFromStorage() {
    currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
    users = JSON.parse(localStorage.getItem('users')) || [];
    appointments = JSON.parse(localStorage.getItem('appointments')) || [];
}

function setupEventListeners() {
    // Event listeners para modales
    setupModalListeners();
    
    // Event listeners para formularios
    setupFormListeners();
    
    // Event listeners para navegación
    setupNavigationListeners();
}

// ============================================
// FUNCIONES DE AUTENTICACIÓN
// ============================================

function register(formData) {
    const { name, email, phone, password } = formData;
    
    // Verificar si el usuario ya existe
    if (users.find(user => user.email === email)) {
        showNotification('El correo electrónico ya está registrado', 'error');
        return false;
    }
    
    // Crear nuevo usuario
    const newUser = {
        id: Date.now(),
        name: name,
        email: email,
        phone: phone,
        password: password,
        registrationDate: new Date().toISOString(),
        appointments: [],
        // Campos adicionales para perfil
        birthDate: '',
        gender: '',
        bloodType: '',
        address: '',
        emergencyContact: '',
        // Historia médica
        allergies: '',
        medications: '',
        conditions: '',
        surgeries: '',
        // Preferencias de notificaciones
        appointmentReminders: true,
        emailNotifications: true,
        smsNotifications: false,
        promotionalNotifications: false
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Iniciar sesión automáticamente
    login({ email, password });
    
    showNotification('¡Cuenta creada exitosamente!', 'success');
    return true;
}

function login(credentials) {
    const { email, password } = credentials;
    
    // Buscar usuario
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = { ...user };
        delete currentUser.password; // No almacenar la contraseña en la sesión
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        updateUI();
        showNotification('¡Bienvenido de nuevo!', 'success');
        return true;
    } else {
        showNotification('Credenciales incorrectas', 'error');
        return false;
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    updateUI();
    showNotification('Sesión cerrada correctamente', 'success');
    
    // Redirigir a la página principal si no está ahí
    if (!window.location.pathname.includes('index.html') && window.location.pathname !== '/') {
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

// ============================================
// FUNCIONES DE INTERFAZ DE USUARIO
// ============================================

function updateUI() {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const heroSection = document.getElementById('heroSection');
    const userDashboard = document.getElementById('userDashboard');
    const featuresSection = document.getElementById('featuresSection');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        // Usuario autenticado
        if (authButtons) authButtons.style.display = 'none';
        if (userMenu) userMenu.style.display = 'flex';
        if (userName) userName.textContent = `Hola, ${currentUser.name}`;
        
        // En la página principal
        if (heroSection && userDashboard && featuresSection) {
            heroSection.style.display = 'none';
            userDashboard.style.display = 'block';
            featuresSection.style.display = 'none';
            updateCurrentDate();
        }
    } else {
        // Usuario no autenticado
        if (authButtons) authButtons.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
        
        // En la página principal
        if (heroSection && userDashboard && featuresSection) {
            heroSection.style.display = 'block';
            userDashboard.style.display = 'none';
            featuresSection.style.display = 'block';
        }
    }
}

function updateCurrentDate() {
    const currentDateElement = document.getElementById('currentDate');
    if (currentDateElement) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        currentDateElement.textContent = now.toLocaleDateString('es-ES', options);
    }
}

// ============================================
// FUNCIONES DE MODALES
// ============================================

function setupModalListeners() {
    // Cerrar modal al hacer click fuera de él
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });
    
    // Cerrar modal con la tecla Escape
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });
}

function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Prevenir scroll
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Restaurar scroll
    }
}

function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

// ============================================
// FUNCIONES DE FORMULARIOS
// ============================================

function setupFormListeners() {
    // Formulario de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleRegisterForm(this);
        });
    }
    
    // Formulario de login
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleLoginForm(this);
        });
    }
    
    // Formulario de cita
    const appointmentForm = document.getElementById('appointmentForm');
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleAppointmentForm(this);
        });
    }
}

function handleRegisterForm(form) {
    const formData = {
        name: form.querySelector('#registerName').value,
        email: form.querySelector('#registerEmail').value,
        phone: form.querySelector('#registerPhone').value,
        password: form.querySelector('#registerPassword').value
    };
    
    if (register(formData)) {
        form.reset();
        closeModal('registerModal');
    }
}

function handleLoginForm(form) {
    const credentials = {
        email: form.querySelector('#loginEmail').value,
        password: form.querySelector('#loginPassword').value
    };
    
    if (login(credentials)) {
        form.reset();
        closeModal('loginModal');
    }
}

// ============================================
// FUNCIONES DE CITAS MÉDICAS
// ============================================

function handleAppointmentForm(form) {
    if (!currentUser) {
        showNotification('Debes iniciar sesión para agendar una cita', 'error');
        return;
    }
    
    const selectedSpecialty = getSelectedSpecialty();
    const selectedTime = getSelectedTime();
    const appointmentDate = form.querySelector('#appointmentDate').value;
    
    if (!selectedSpecialty || !selectedTime || !appointmentDate) {
        showNotification('Por favor completa todos los campos requeridos', 'error');
        return;
    }
    
    const appointmentData = {
        id: Date.now(),
        patientId: currentUser.id,
        specialty: selectedSpecialty,
        specialtyName: specialties[selectedSpecialty].name,
        date: appointmentDate,
        time: selectedTime,
        symptoms: form.querySelector('#symptoms').value || '',
        insurance: form.querySelector('#insurance').value || '',
        price: specialties[selectedSpecialty].price,
        status: 'programada',
        createdAt: new Date().toISOString()
    };
    
    if (createAppointment(appointmentData)) {
        showNotification('¡Cita agendada exitosamente!', 'success');
        
        // Simular notificación por email
        setTimeout(() => {
            showNotification('Se ha enviado un recordatorio por email', 'info');
        }, 1500);
        
        // Redirigir a mis citas
        setTimeout(() => {
            window.location.href = 'citas.html';
        }, 3000);
    }
}

function createAppointment(appointmentData) {
    try {
        // Agregar cita a la lista global
        appointments.push(appointmentData);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        // Actualizar usuario actual
        if (!currentUser.appointments) {
            currentUser.appointments = [];
        }
        currentUser.appointments.push(appointmentData.id);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Actualizar lista de usuarios
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            users[userIndex] = { ...currentUser, password: users[userIndex].password };
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        return true;
    } catch (error) {
        console.error('Error al crear la cita:', error);
        showNotification('Error al agendar la cita', 'error');
        return false;
    }
}

function getSelectedSpecialty() {
    const selectedCard = document.querySelector('.specialty-card.selected');
    return selectedCard ? selectedCard.dataset.specialty : null;
}

function getSelectedTime() {
    const selectedSlot = document.querySelector('.time-slot.selected');
    return selectedSlot ? selectedSlot.textContent : null;
}

function generateTimeSlots() {
    const timeSlots = document.getElementById('timeSlots');
    const selectedDate = document.getElementById('appointmentDate').value;
    
    if (!timeSlots || !selectedDate) return;
    
    // Generar horarios de 8:00 AM a 6:00 PM
    const slots = [];
    for (let hour = 8; hour < 18; hour++) {
        for (let minute of [0, 30]) {
            const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
            const isAvailable = Math.random() > 0.3; // Simular disponibilidad
            slots.push({ time: timeString, available: isAvailable });
        }
    }
    
    timeSlots.innerHTML = '';
    slots.forEach(slot => {
        const slotElement = document.createElement('div');
        slotElement.className = `time-slot ${slot.available ? '' : 'unavailable'}`;
        slotElement.textContent = slot.time;
        
        if (slot.available) {
            slotElement.addEventListener('click', function() {
                selectTimeSlot(this, slot.time);
            });
        }
        
        timeSlots.appendChild(slotElement);
    });
}

function selectTimeSlot(element, time) {
    // Remover selección anterior
    document.querySelectorAll('.time-slot').forEach(slot => slot.classList.remove('selected'));
    
    // Seleccionar nuevo horario
    element.classList.add('selected');
    updateAppointmentSummary();
}

function selectSpecialty(element, specialty) {
    // Remover selección anterior
    document.querySelectorAll('.specialty-card').forEach(card => card.classList.remove('selected'));
    
    // Seleccionar especialidad
    element.classList.add('selected');
    updateAppointmentSummary();
}

function updateAppointmentSummary() {
    const summarySection = document.getElementById('appointmentSummary');
    const selectedSpecialty = getSelectedSpecialty();
    const selectedTime = getSelectedTime();
    
    if (!summarySection) return;
    
    if (selectedSpecialty && selectedTime) {
        const specialty = specialties[selectedSpecialty];
        const date = document.getElementById('appointmentDate').value;
        
        if (date) {
            document.getElementById('summarySpecialty').textContent = specialty.name;
            document.getElementById('summaryDate').textContent = new Date(date + 'T00:00:00').toLocaleDateString('es-ES');
            document.getElementById('summaryTime').textContent = selectedTime;
            document.getElementById('summaryPrice').textContent = `S/ ${specialty.price.toFixed(2)}`;
            
            summarySection.style.display = 'block';
        }
    } else {
        summarySection.style.display = 'none';
    }
}

// ============================================
// FUNCIONES DE GESTIÓN DE CITAS
// ============================================

function getUserAppointments() {
    if (!currentUser) return [];
    return appointments.filter(apt => apt.patientId === currentUser.id);
}

function cancelAppointment(appointmentId) {
    const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);
    
    if (appointmentIndex !== -1) {
        appointments[appointmentIndex].status = 'cancelada';
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        showNotification('Cita cancelada exitosamente', 'success');
        
        // Simular notificación de cancelación
        setTimeout(() => {
            showNotification('Se ha enviado confirmación de cancelación por email', 'info');
        }, 1500);
        
        return true;
    }
    
    return false;
}

function getAppointmentById(appointmentId) {
    return appointments.find(apt => apt.id === appointmentId);
}

function updateAppointmentStatus(appointmentId, newStatus) {
    const appointmentIndex = appointments.findIndex(apt => apt.id === appointmentId);
    
    if (appointmentIndex !== -1) {
        appointments[appointmentIndex].status = newStatus;
        localStorage.setItem('appointments', JSON.stringify(appointments));
        return true;
    }
    
    return false;
}

// ============================================
// FUNCIONES DE PERFIL DE USUARIO
// ============================================

function updateUserProfile(profileData) {
    if (!currentUser) return false;
    
    try {
        // Actualizar usuario actual
        Object.assign(currentUser, profileData);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Actualizar en la lista de usuarios
        const userIndex = users.findIndex(u => u.id === currentUser.id);
        if (userIndex !== -1) {
            Object.assign(users[userIndex], profileData);
            localStorage.setItem('users', JSON.stringify(users));
        }
        
        updateUI();
        showNotification('Perfil actualizado correctamente', 'success');
        return true;
    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        showNotification('Error al actualizar el perfil', 'error');
        return false;
    }
}

function changeUserPassword(currentPassword, newPassword) {
    if (!currentUser) return false;
    
    // Verificar contraseña actual
    const user = users.find(u => u.id === currentUser.id);
    if (!user || user.password !== currentPassword) {
        showNotification('La contraseña actual es incorrecta', 'error');
        return false;
    }
    
    // Actualizar contraseña
    user.password = newPassword;
    localStorage.setItem('users', JSON.stringify(users));
    
    showNotification('Contraseña cambiada exitosamente', 'success');
    return true;
}

// ============================================
// FUNCIONES DE ESTADÍSTICAS
// ============================================

function getUserStatistics() {
    if (!currentUser) return null;
    
    const userAppointments = getUserAppointments();
    const currentYear = new Date().getFullYear();
    
    return {
        totalAppointments: userAppointments.length,
        thisYear: userAppointments.filter(apt => new Date(apt.date).getFullYear() === currentYear).length,
        completed: userAppointments.filter(apt => apt.status === 'completada').length,
        cancelled: userAppointments.filter(apt => apt.status === 'cancelada').length,
        pending: userAppointments.filter(apt => ['programada', 'confirmada'].includes(apt.status)).length,
        specialties: [...new Set(userAppointments.map(apt => apt.specialty))].length
    };
}

function getSpecialtyDistribution() {
    if (!currentUser) return {};
    
    const userAppointments = getUserAppointments();
    const distribution = {};
    
    userAppointments.forEach(apt => {
        distribution[apt.specialtyName] = (distribution[apt.specialtyName] || 0) + 1;
    });
    
    return distribution;
}

// ============================================
// FUNCIONES DE NAVEGACIÓN
// ============================================

function setupNavigationListeners() {
    // Verificar autenticación en páginas protegidas
    if (isProtectedPage() && !currentUser) {
        showNotification('Debes iniciar sesión para acceder a esta página', 'error');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    }
    
    // Configurar enlaces de navegación
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        if (link.href === window.location.href) {
            link.classList.add('active');
        }
    });
}

function isProtectedPage() {
    const protectedPages = ['citas.html', 'agendar.html', 'perfil.html'];
    const currentPage = window.location.pathname.split('/').pop();
    return protectedPages.includes(currentPage);
}

// ============================================
// FUNCIONES DE NOTIFICACIONES
// ============================================

function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) {
        createNotificationElement();
        return showNotification(message, type);
    }
    
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.className = 'notification';
    }, 3000);
}

function createNotificationElement() {
    const notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = 'notification';
    document.body.appendChild(notification);
}

// Simular envío de notificaciones por email/SMS
function sendNotification(type, appointmentData) {
    const user = currentUser;
    if (!user) return;
    
    // Simular delay de envío
    setTimeout(() => {
        let message = '';
        
        switch (type) {
            case 'appointment_created':
                message = 'Confirmación de cita enviada por email';
                break;
            case 'appointment_reminder':
                message = 'Recordatorio de cita enviado';
                break;
            case 'appointment_cancelled':
                message = 'Confirmación de cancelación enviada';
                break;
            default:
                message = 'Notificación enviada';
        }
        
        showNotification(message, 'info');
    }, 1000);
}

// ============================================
// FUNCIONES DE UTILIDAD
// ============================================

function formatDate(dateString) {
    const date = new Date(dateString + 'T00:00:00');
    return date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function formatTime(timeString) {
    return timeString;
}

function formatPrice(price) {
    return `S/ ${price.toFixed(2)}`;
}

function getStatusText(status) {
    const statusMap = {
        'programada': 'Programada',
        'confirmada': 'Confirmada',
        'completada': 'Completada',
        'cancelada': 'Cancelada'
    };
    return statusMap[status] || status;
}

function getInsuranceText(insurance) {
    const insuranceMap = {
        'essalud': 'EsSalud',
        'private': 'Seguro Privado',
        'particular': 'Particular'
    };
    return insuranceMap[insurance] || insurance;
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[\d\s\-\+\(\)]{8,}$/;
    return re.test(phone);
}

function validatePassword(password) {
    return password && password.length >= 6;
}

// ============================================
// FUNCIONES DE DESARROLLO/DEBUG
// ============================================

function generateSampleData() {
    // Generar usuarios de prueba
    const sampleUsers = [
        {
            id: 1,
            name: 'María González',
            email: 'maria@example.com',
            phone: '999123456',
            password: '123456',
            registrationDate: new Date('2024-01-15').toISOString()
        },
        {
            id: 2,
            name: 'Carlos Rodríguez',
            email: 'carlos@example.com',
            phone: '999654321',
            password: '123456',
            registrationDate: new Date('2024-02-20').toISOString()
        }
    ];
    
    // Generar citas de prueba
    const sampleAppointments = [
        {
            id: 1001,
            patientId: 1,
            specialty: 'cardiologia',
            specialtyName: 'Cardiología',
            date: '2024-12-20',
            time: '10:00',
            symptoms: 'Dolor en el pecho',
            insurance: 'essalud',
            price: 120,
            status: 'programada',
            createdAt: new Date().toISOString()
        },
        {
            id: 1002,
            patientId: 1,
            specialty: 'dermatologia',
            specialtyName: 'Dermatología',
            date: '2024-11-15',
            time: '14:30',
            symptoms: 'Consulta de rutina',
            insurance: 'particular',
            price: 100,
            status: 'completada',
            createdAt: new Date('2024-11-01').toISOString()
        }
    ];
    
    // Solo agregar si no existen datos
    if (users.length === 0) {
        users.push(...sampleUsers);
        localStorage.setItem('users', JSON.stringify(users));
    }
    
    if (appointments.length === 0) {
        appointments.push(...sampleAppointments);
        localStorage.setItem('appointments', JSON.stringify(appointments));
    }
    
    console.log('Datos de ejemplo generados');
}

// Función para limpiar datos de desarrollo
function clearAllData() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los datos?')) {
        localStorage.clear();
        location.reload();
    }
}

// ============================================
// INICIALIZACIÓN GLOBAL
// ============================================

// Exponer funciones globalmente para uso en HTML inline
window.MediCare = {
    // Funciones de autenticación
    login,
    logout,
    register,
    
    // Funciones de modales
    openModal,
    closeModal,
    
    // Funciones de citas
    generateTimeSlots,
    selectTimeSlot,
    selectSpecialty,
    cancelAppointment,
    
    // Funciones de perfil
    updateUserProfile,
    changeUserPassword,
    
    // Funciones de utilidad
    showNotification,
    formatDate,
    formatTime,
    formatPrice,
    
    // Funciones de desarrollo
    generateSampleData,
    clearAllData
};

// Funciones directamente accesibles (compatibilidad con HTML inline)
window.openModal = openModal;
window.closeModal = closeModal;
window.logout = logout;
window.showNotification = showNotification;
window.generateTimeSlots = generateTimeSlots;

// ============================================
// CONFIGURACIÓN DE EVENTOS GLOBALES
// ============================================

// Manejar especialidades
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('specialty-card')) {
        selectSpecialty(e.target, e.target.dataset.specialty);
    }
});

// Manejar horarios
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('time-slot') && !e.target.classList.contains('unavailable')) {
        selectTimeSlot(e.target, e.target.textContent);
    }
});

// Detectar cambios en la fecha para regenerar horarios
document.addEventListener('change', function(e) {
    if (e.target.type === 'date' && e.target.id === 'appointmentDate') {
        generateTimeSlots();
    }
});

// ============================================
// MANEJO DE ERRORES GLOBALES
// ============================================

window.addEventListener('error', function(e) {
    console.error('Error global:', e.error);
    showNotification('Ha ocurrido un error inesperado', 'error');
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Promesa rechazada:', e.reason);
    showNotification('Error en la aplicación', 'error');
});

// ============================================
// CONFIGURACIÓN DE LA APLICACIÓN
// ============================================

// Configuración de la aplicación
const APP_CONFIG = {
    name: 'MediCare',
    version: '1.0.0',
    apiUrl: '', // Para futuras integraciones
    supportEmail: 'soporte@medicare.com',
    supportPhone: '+51 999 123 456'
};

// Hacer configuración accesible globalmente
window.APP_CONFIG = APP_CONFIG;

console.log(`${APP_CONFIG.name} v${APP_CONFIG.version} - Sistema de Citas Médicas`);

// Verificar compatibilidad del navegador
if (!localStorage) {
    alert('Tu navegador no soporta localStorage. La aplicación podría no funcionar correctamente.');
}

// Inicialización final
console.log('Sistema de citas médicas inicializado correctamente');