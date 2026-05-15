// ==================== DATA MANAGEMENT ====================

let devices = JSON.parse(localStorage.getItem('tritech_devices') || 'null') || [
    {
        id: 1, 
        name: "Kwame Asante", 
        phone: "+233 20 123 4567", 
        email: "kwame@tritech.com", 
        ghanaCard: "GHA-123456789-1",
        ghanaCardFront: "",
        ghanaCardBack: "",
        customerPhoto: "",
        model: "iPhone 15 Pro", 
        imei: "354123456789012", 
        mdmId: "MDM001", 
        locked: false, 
        paid: 6500, 
        total: 12000, 
        amountDue: 5500, 
        overdue: false, 
        deviceStatus: "active", 
        purchaseDate: "2024-01-15"
    },
    {
        id: 2, 
        name: "Abena Osei", 
        phone: "+233 24 987 6543", 
        email: "abena@tritech.com", 
        ghanaCard: "GHA-987654321-2",
        ghanaCardFront: "",
        ghanaCardBack: "",
        customerPhoto: "",
        model: "iPhone 14 Pro Max", 
        imei: "354198765432109", 
        mdmId: "MDM002", 
        locked: true, 
        paid: 4000, 
        total: 13000, 
        amountDue: 9000, 
        overdue: true, 
        deviceStatus: "locked", 
        purchaseDate: "2024-01-20"
    },
    {
        id: 3, 
        name: "Kofi Darko", 
        phone: "+233 55 321 7890", 
        email: "kofi@tritech.com", 
        ghanaCard: "GHA-456789123-3",
        ghanaCardFront: "",
        ghanaCardBack: "",
        customerPhoto: "",
        model: "iPhone 14", 
        imei: "354111222333444", 
        mdmId: "MDM003", 
        locked: false, 
        paid: 9500, 
        total: 10500, 
        amountDue: 1000, 
        overdue: false, 
        deviceStatus: "active", 
        purchaseDate: "2024-02-01"
    }
];

let staffMembers = JSON.parse(localStorage.getItem('tritech_staff') || 'null') || [
    {id:101, name:"Alice Mensah", email:"alice@tritech.com", phone:"+233 50 111 2222", role:"Admin", joinDate:"2024-01-01", salary:3500},
    {id:102, name:"Ben Quaye", email:"ben@tritech.com", phone:"+233 55 333 4444", role:"Sales Agent", joinDate:"2024-01-10", salary:2500},
    {id:103, name:"Cecilia Addo", email:"cecilia@tritech.com", phone:"+233 24 555 6666", role:"Technician", joinDate:"2024-01-15", salary:2800}
];

let paymentHistory = JSON.parse(localStorage.getItem('tritech_payments') || '[]');

// ==================== STORAGE ====================

function saveData() { localStorage.setItem('tritech_devices', JSON.stringify(devices)); }
function saveStaff() { localStorage.setItem('tritech_staff', JSON.stringify(staffMembers)); }
function savePayments() { localStorage.setItem('tritech_payments', JSON.stringify(paymentHistory)); }

// ==================== UTILITIES ====================

function fmtGHS(amount) {
    if (!amount && amount !== 0) return '₵0';
    if (amount >= 1000000) return '₵' + (amount / 1000000).toFixed(1) + 'M';
    if (amount >= 1000) return '₵' + (amount / 1000).toFixed(1) + 'K';
    return '₵' + amount.toLocaleString();
}

function initials(name) {
    if (!name) return '?';
    return name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GH');
}

function showToast(message, type = 'success') {
    const existingToast = document.getElementById('toast');
    if (existingToast) existingToast.remove();
    
    const toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.textContent = message;
    if (type === 'error') toast.style.background = '#dc2626';
    else if (type === 'warning') toast.style.background = '#f59e0b';
    else toast.style.background = '#1c1c1e';
    
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 2500);
}

// ==================== AUTH ====================

function logout() {
    localStorage.removeItem('tritech_loggedIn');
    showToast('Logged out');
    window.location.href = 'index.html';
}

// ==================== DASHBOARD ====================

function getDashboardStats() {
    return {
        totalDevices: devices.length,
        lockedDevices: devices.filter(d => d.locked).length,
        overdueDevices: devices.filter(d => d.overdue).length,
        totalRevenue: devices.reduce((sum, d) => sum + d.paid, 0),
        pendingPayments: devices.reduce((sum, d) => sum + d.amountDue, 0)
    };
}

function getRecentDevices(limit = 5) {
    return [...devices].sort((a, b) => b.id - a.id).slice(0, limit);
}

// ==================== DEVICES ====================

function getAllDevices() { return [...devices]; }
function getDeviceById(id) { return devices.find(d => d.id === id); }

function addCustomerWithDevice(data) {
    const newDevice = {
        id: Date.now(),
        name: data.name,
        phone: data.phone,
        email: data.email || '',
        ghanaCard: data.ghanaCard || '—',
        ghanaCardFront: data.ghanaCardFront || '',
        ghanaCardBack: data.ghanaCardBack || '',
        customerPhoto: data.customerPhoto || '',
        model: data.model,
        imei: data.imei || '',
        mdmId: data.mdmId || '',
        locked: false,
        paid: data.paid || 0,
        total: data.total,
        amountDue: data.total - (data.paid || 0),
        overdue: (data.paid || 0) === 0,
        deviceStatus: 'active',
        purchaseDate: new Date().toISOString().split('T')[0]
    };
    devices.push(newDevice);
    saveData();
    showToast(`${data.name} added successfully`);
    return true;
}

function deleteCustomer(customerName) {
    if (confirm(`Delete ${customerName} and all their devices?`)) {
        devices = devices.filter(d => d.name !== customerName);
        paymentHistory = paymentHistory.filter(p => p.customerName !== customerName);
        saveData();
        savePayments();
        showToast(`${customerName} deleted`);
        return true;
    }
    return false;
}

function getAllCustomers() {
    const customerMap = new Map();
    devices.forEach(device => {
        if (!customerMap.has(device.name)) {
            customerMap.set(device.name, {
                name: device.name,
                phone: device.phone,
                email: device.email,
                ghanaCard: device.ghanaCard,
                ghanaCardFront: device.ghanaCardFront || '',
                ghanaCardBack: device.ghanaCardBack || '',
                customerPhoto: device.customerPhoto || '',
                deviceCount: 1,
                totalPaid: device.paid,
                totalRemaining: device.amountDue,
                devices: [device]
            });
        } else {
            const existing = customerMap.get(device.name);
            existing.deviceCount++;
            existing.totalPaid += device.paid;
            existing.totalRemaining += device.amountDue;
            existing.devices.push(device);
        }
    });
    return Array.from(customerMap.values());
}

function getCustomerSummary(customerName) {
    const customerDevices = devices.filter(d => d.name === customerName);
    if (customerDevices.length === 0) return null;
    return {
        name: customerName,
        phone: customerDevices[0].phone,
        email: customerDevices[0].email,
        ghanaCard: customerDevices[0].ghanaCard,
        ghanaCardFront: customerDevices[0].ghanaCardFront || '',
        ghanaCardBack: customerDevices[0].ghanaCardBack || '',
        customerPhoto: customerDevices[0].customerPhoto || '',
        deviceCount: customerDevices.length,
        totalPaid: customerDevices.reduce((sum, d) => sum + d.paid, 0),
        totalRemaining: customerDevices.reduce((sum, d) => sum + d.amountDue, 0),
        devices: customerDevices
    };
}

function recordPayment(deviceId, amount) {
    const device = getDeviceById(deviceId);
    if (!device) return false;
    if (amount > device.amountDue) {
        showToast(`Amount exceeds remaining balance`, 'error');
        return false;
    }
    
    device.paid += amount;
    device.amountDue = device.total - device.paid;
    if (device.paid >= device.total) {
        device.locked = false;
        device.overdue = false;
    } else {
        device.overdue = device.amountDue > 500;
    }
    
    paymentHistory.push({
        id: Date.now(),
        deviceId: deviceId,
        deviceModel: device.model,
        customerName: device.name,
        amount: amount,
        date: Date.now()
    });
    
    saveData();
    savePayments();
    showToast(`Payment of ${fmtGHS(amount)} recorded`);
    return true;
}

function toggleDeviceLock(deviceId) {
    const device = getDeviceById(deviceId);
    if (device) {
        device.locked = !device.locked;
        device.deviceStatus = device.locked ? 'locked' : 'active';
        saveData();
        showToast(`${device.model} ${device.locked ? 'locked' : 'unlocked'}`);
        return device.locked;
    }
    return false;
}

// ==================== STAFF ====================

function getAllStaff() { return [...staffMembers]; }

function addStaffMember(data) {
    const newStaff = {
        id: Date.now(),
        name: data.name,
        email: data.email,
        phone: data.phone || '',
        role: data.role || 'Staff',
        joinDate: new Date().toISOString().split('T')[0]
    };
    staffMembers.push(newStaff);
    saveStaff();
    showToast(`${data.name} added to staff`);
    return newStaff;
}

function deleteStaffMember(id) {
    const index = staffMembers.findIndex(s => s.id === id);
    if (index !== -1) {
        const name = staffMembers[index].name;
        staffMembers.splice(index, 1);
        saveStaff();
        showToast(`${name} removed from staff`);
        return true;
    }
    return false;
}

// ==================== REPORTS ====================

function getPaymentReport() {
    const totalDue = devices.reduce((sum, d) => sum + d.amountDue, 0);
    const totalPaid = devices.reduce((sum, d) => sum + d.paid, 0);
    const totalValue = totalPaid + totalDue;
    const collectionRate = totalValue > 0 ? (totalPaid / totalValue * 100) : 0;
    
    return {
        totalPaid,
        totalDue,
        collectionRate: collectionRate.toFixed(1),
        overdueCount: devices.filter(d => d.overdue).length,
        lockedCount: devices.filter(d => d.locked).length,
        fullyPaidCount: devices.filter(d => d.paid >= d.total).length
    };
}

// ==================== DATA EXPORT/IMPORT ====================

function exportData() {
    const exportData = { devices, staffMembers, paymentHistory, exportDate: new Date().toISOString() };
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tritech_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Data exported successfully');
}

function importData(jsonData) {
    try {
        const data = JSON.parse(jsonData);
        if (data.devices) devices = data.devices;
        if (data.staffMembers) staffMembers = data.staffMembers;
        if (data.paymentHistory) paymentHistory = data.paymentHistory;
        saveData();
        saveStaff();
        savePayments();
        showToast('Data imported successfully');
        return true;
    } catch (error) {
        showToast('Error importing data', 'error');
        return false;
    }
}

function clearAllData() {
    if (confirm('WARNING: This will delete ALL data! This cannot be undone!')) {
        devices = [];
        staffMembers = [];
        paymentHistory = [];
        saveData();
        saveStaff();
        savePayments();
        showToast('All data cleared');
        setTimeout(() => window.location.reload(), 1000);
    }
}
