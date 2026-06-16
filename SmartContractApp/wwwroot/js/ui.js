// Головний модуль керування інтерфейсом додатку
window.onload = async function () {
    await UI.initApplication();

    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('form-contract-start-date');
    if (dateInput) dateInput.value = today;
};

// Тимчасовий масив підвантажених назв файлів у поточній сесії форми
let currentSelectedFiles = [];

const UI = {
    async initApplication() {
        try {
            await AppState.refreshData();

            UI.updateDashboardUI();
            UI.renderContractsTable();
            UI.renderContractorsTable();
            UI.renderLogsTimeline();
            UI.populateContractorDropdowns();
        } catch (error) {
            UI.showToast("Помилка при ініціалізації даних", "error");
        }
    },

    updateDashboardUI() {
        const metrics = AppState.getDashboardMetrics();

        document.getElementById('stat-total-contracts').innerText = metrics.total;
        document.getElementById('stat-active-contracts').innerText = metrics.active;
        document.getElementById('stat-pending-contracts').innerText = metrics.pending;
        document.getElementById('stat-total-amount').innerText = UI.formatCurrency(metrics.totalSum);
        document.getElementById('quick-action-contractors-count').innerText = metrics.contractorsCount;

        UI.renderDashboardAlerts();
    },

    // ПОВЕРНЕННЯ СТИЛІЗОВАНИХBadge ДЛЯ СТАТУСІВ ЗА КОЛЬОРАМИ
    getStatusBadgeStyle(status) {
        switch (status) {
            case 'Чернетка': return 'bg-slate-100 text-slate-700 border-slate-300';
            case 'Очікує підпису': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
            case 'Активний': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
            case 'Завершений': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Розірваний': return 'bg-rose-100 text-rose-700 border-rose-200';
            default: return 'bg-slate-50 text-slate-600 border-slate-200';
        }
    },

    renderDashboardAlerts() {
        const container = document.getElementById('dashboard-alerts-container');
        container.innerHTML = '';

        const expiring = AppState.getExpiringContracts();

        if (expiring.length === 0) {
            container.innerHTML = `<p class="text-sm text-slate-500 text-center py-4">Немає угод з терміном закінчення у найближчі 30 днів.</p>`;
            return;
        }

        expiring.forEach(c => {
            const contractor = state.contractors.find(cnt => cnt.id === c.contractorId);
            container.innerHTML += `
                <div class="p-4 bg-rose-50 border border-rose-100 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-3 sm:space-y-0 transition hover:shadow-sm">
                    <div>
                        <p class="font-bold text-slate-800">${c.number} <span class="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold ml-2">Залишилось ${c.daysLeft} дн.</span></p>
                        <p class="text-sm font-semibold text-slate-700 mt-1">${c.title}</p>
                        <p class="text-xs text-slate-400 mt-0.5">Контрагент: ${contractor ? contractor.name : 'Невказано'}</p>
                    </div>
                    <div class="flex space-x-2 w-full sm:w-auto justify-end">
                        <button onclick="editContract(${c.id})" class="text-xs bg-white border border-slate-300 rounded-lg py-2 px-3 hover:bg-slate-100 font-semibold shadow-sm text-center">Пролонгувати</button>
                        <button onclick="openPreviewModal(${c.id})" class="text-xs bg-primary-600 text-white rounded-lg py-2 px-3 hover:bg-primary-700 font-semibold shadow-sm text-center">Перегляд</button>
                    </div>
                </div>`;
        });
    },

    renderContractsTable() {
        const body = document.getElementById('contracts-table-body');
        const search = document.getElementById('search-input').value;
        const filterCnt = document.getElementById('filter-contractor').value || 'all';
        const filterSt = document.getElementById('filter-status').value || 'all';

        body.innerHTML = '';

        const filtered = AppState.getFilteredContracts(search, filterCnt, filterSt);

        if (filtered.length === 0) {
            document.getElementById('no-contracts-fallback').classList.remove('hidden');
            return;
        }
        document.getElementById('no-contracts-fallback').classList.add('hidden');

        filtered.forEach(c => {
            const cnt = state.contractors.find(x => x.id === c.contractorId);
            const badgeStyle = UI.getStatusBadgeStyle(c.status); // Виклик кольорового стилю

            let signButton = '';
            if (c.status === 'Очікує підпису') {
                signButton = `<button onclick="signContract(${c.id}, '${c.number}')" class="text-emerald-600 font-bold px-2 hover:underline">Підписати</button>`;
            }

            body.innerHTML += `
                <tr class="hover:bg-slate-50 border-b border-slate-100 transition">
                    <td class="p-4 pl-6 font-bold text-slate-900">${c.number}<br><span class="text-xs text-slate-500 font-normal">${c.title}</span></td>
                    <td class="p-4 font-semibold text-slate-700">${cnt ? cnt.name : 'Видалено'}</td>
                    <td class="p-4 font-bold text-slate-800">${UI.formatCurrency(c.amount)}</td>
                    <td class="p-4 text-xs text-slate-500">З: ${c.startDate}<br>До: ${c.endDate}</td>
                    <td class="p-4"><span class="px-2.5 py-1 text-xs font-bold rounded-full border ${badgeStyle}">${c.status}</span></td>
                    <td class="p-4 pr-6 text-right">
                        ${signButton}
                        <button onclick="openPreviewModal(${c.id})" class="text-primary-600 font-semibold px-2 hover:underline">Перегляд</button>
                        <button onclick="editContract(${c.id})" class="text-amber-500 font-semibold px-2 hover:underline">Редагувати</button>
                        <button onclick="deleteContract(${c.id})" class="text-rose-600 font-semibold px-2 hover:underline">Видалити</button>
                    </td>
                </tr>`;
        });
    },

    renderContractorsTable() {
        const body = document.getElementById('contractors-table-body');
        body.innerHTML = '';

        state.contractors.forEach(c => {
            body.innerHTML += `
                <tr class="border-b hover:bg-slate-50 transition">
                    <td class="p-4 pl-6 font-bold text-slate-800">${c.name}</td>
                    <td class="p-4 font-semibold text-slate-600">${c.person}</td>
                    <td class="p-4 font-semibold text-slate-500">${c.taxId}</td>
                    <td class="p-4 text-xs text-slate-600">${c.email}<br>${c.phone}</td>
                    <td class="p-4 pr-6 text-right">
                        <button onclick="deleteContractor(${c.id})" class="text-rose-600 font-semibold hover:underline px-2">Видалити</button>
                    </td>
                </tr>`;
        });
    },

    renderLogsTimeline() {
        const container = document.getElementById('logs-timeline-container');
        container.innerHTML = '';
        state.logs.forEach(l => {
            container.innerHTML += `
                <div class="relative pl-6">
                    <div class="absolute -left-[31px] top-1.5 bg-primary-600 border-4 border-white rounded-full w-4 h-4 shadow-sm"></div>
                    <p class="text-xs text-slate-400 font-semibold">${l.timestamp}</p>
                    <p class="text-sm text-slate-800 font-medium mt-0.5">${l.action}</p>
                </div>`;
        });
    },

    populateContractorDropdowns() {
        const formSelect = document.getElementById('form-contract-contractor');
        const filterSelect = document.getElementById('filter-contractor');

        if (!formSelect || !filterSelect) return;

        formSelect.innerHTML = '';
        filterSelect.innerHTML = '<option value="all">Всі контрагенти</option>';

        state.contractors.forEach(c => {
            formSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
            filterSelect.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });
    },

    formatCurrency(amount) {
        return new Intl.NumberFormat('uk-UA', { style: 'currency', currency: 'UAH', minimumFractionDigits: 0 }).format(amount);
    },

    showToast(message, type = "success") {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        const bgClass = type === "success" ? "bg-emerald-600" : type === "info" ? "bg-primary-600" : "bg-rose-600";

        toast.className = `${bgClass} text-white px-5 py-3 rounded-xl shadow-lg flex items-center justify-between space-x-4 max-w-sm pointer-events-auto transition opacity-0 translate-y-4 duration-300`;
        toast.innerHTML = `<span class="text-xs font-semibold">${message}</span><button onclick="this.parentElement.remove()">✕</button>`;

        container.appendChild(toast);
        setTimeout(() => toast.classList.remove('opacity-0', 'translate-y-4'), 10);
        setTimeout(() => {
            toast.classList.add('opacity-0', 'translate-y-4');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
};

// =================================================================
// КЕРУВАННЯ ФАЙЛАМИ КОНТРАКТУ
// =================================================================
function handleFileSelected(event) {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
        currentSelectedFiles.push(files[i].name);
    }
    renderSelectedFilesList();
}

function removeSelectedFile(index) {
    currentSelectedFiles.splice(index, 1);
    renderSelectedFilesList();
}

function renderSelectedFilesList() {
    const listContainer = document.getElementById('selected-files-list');
    listContainer.innerHTML = '';
    currentSelectedFiles.forEach((name, index) => {
        listContainer.innerHTML += `
            <div class="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                <span class="font-medium text-slate-700 truncate max-w-[280px]">${name}</span>
                <button type="button" onclick="removeSelectedFile(${index})" class="text-rose-600 font-bold hover:underline">Видалити</button>
            </div>`;
    });
}

// СИМУЛЯЦІЯ СКАЧУВАННЯ ФАЙЛУ З ОПЕРАТИВНОЇ ПАМ'ЯТІ (СТУДЕНТСЬКИЙ ЛАЙФХАК)
function downloadMockFile(filename) {
    const blob = new Blob(["Вміст автоматично згенерованого бланку для файлу: " + filename], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    UI.showToast(`Файл ${filename} успішно завантажено!`, "success");
}

// =================================================================
// КНОПКИ ТА НАВІГАЦІЯ
// =================================================================

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(b => b.className = "nav-btn w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition");

    document.getElementById(`tab-${tabId}`).classList.remove('hidden');
    const btn = document.getElementById(`nav-${tabId}`);
    if (btn) btn.className = "nav-btn w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium bg-primary-600 text-white";

    document.getElementById('page-title').innerText = tabId === 'dashboard' ? 'Панель управління' : tabId === 'contracts' ? 'Реєстр контрактів' : tabId === 'contractors' ? 'Реєстр контрагентів' : 'Журнал аудиту';
}

function toggleMobileSidebar() {
    document.querySelector('aside').classList.toggle('hidden');
}

function filterContracts() {
    UI.renderContractsTable();
}

function resetFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('filter-contractor').value = 'all';
    document.getElementById('filter-status').value = 'all';
    UI.renderContractsTable();
}

function viewPendingContracts() {
    switchTab('contracts');
    const selectFilter = document.getElementById('filter-status');
    if (selectFilter) {
        selectFilter.value = 'Очікує підпису';
        UI.renderContractsTable();
    }
}

defineModalActions('contract');
defineModalActions('contractor');

function defineModalActions(prefix) {
    window[`openNew${prefix.charAt(0).toUpperCase() + prefix.slice(1)}Modal`] = () => {
        document.getElementById(`${prefix}-form`).reset();
        document.getElementById(`form-${prefix}-id`).value = '';
        if (prefix === 'contract') {
            currentSelectedFiles = [];
            renderSelectedFilesList();
        }
        document.getElementById(`${prefix}-modal`).classList.remove('hidden');
    };
    window[`close${prefix.charAt(0).toUpperCase() + prefix.slice(1)}Modal`] = () => {
        document.getElementById(`${prefix}-modal`).classList.add('hidden');
    };
}

// ПЕРЕГЛЯД БЛАНКУ З ПРИКРІПЛЕНИМИ ФАЙЛАМИ
function openPreviewModal(id) {
    const c = state.contracts.find(x => x.id == id);
    if (!c) return;

    const cnt = state.contractors.find(x => x.id === c.contractorId);
    const printArea = document.getElementById('print-area');

    // Перевірка прикріплених файлів у базі даних
    let filesHtml = `<p class="text-xs text-slate-400 italic">Супровідних файлів не прикріплено.</p>`;
    if (c.files && c.files.trim() !== "") {
        filesHtml = `<div class="space-y-1.5">`;
        c.files.split(',').forEach(filename => {
            filesHtml += `
                <div class="flex items-center space-x-2 bg-slate-50 p-2 border border-slate-100 rounded-lg max-w-sm">
                    <svg class="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    <span onclick="downloadMockFile('${filename}')" class="text-xs font-semibold text-primary-600 underline cursor-pointer hover:text-primary-700 truncate">${filename}</span>
                </div>`;
        });
        filesHtml += `</div>`;
    }

    printArea.innerHTML = `
        <div class="flex items-start justify-between border-b pb-6">
            <div>
                <h2 class="text-2xl font-bold text-slate-900">КОНТРАКТ ${c.number}</h2>
                <p class="text-slate-500 font-semibold mt-1">Тема: ${c.title}</p>
            </div>
            <div class="text-right">
                <span class="px-3 py-1 rounded-full text-xs font-bold text-slate-900 border uppercase bg-slate-100 tracking-wide">${c.status}</span>
                <p class="text-[10px] text-slate-400 mt-2">Електронний облік SmartContract</p>
            </div>
        </div>

        <div class="grid grid-cols-2 gap-8 pt-4">
            <div>
                <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">ЗАМОВНИК</p>
                <p class="font-bold text-slate-900 mt-1">ТОВ «SmartContract Solutions»</p>
                <p class="text-xs text-slate-600 mt-1">Код ЄДРПОУ: 11223344</p>
                <p class="text-xs text-slate-600">Адреса: м. Київ, вул. Велика Васильківська, 4</p>
            </div>
            <div>
                <p class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">ВИКОНАВЕЦЬ (КОНТРАГЕНТ)</p>
                <p class="font-bold text-slate-900 mt-1">${cnt ? cnt.name : 'Невказано'}</p>
                <p class="text-xs text-slate-600 mt-1">ЄДРПОУ/ІПН: ${cnt ? cnt.taxId : 'Невказано'}</p>
                <p class="text-xs text-slate-600">Контактна особа: ${cnt ? cnt.person : 'Невказано'}</p>
            </div>
        </div>

        <div class="p-4 bg-slate-50 rounded-xl flex items-center justify-between mt-4">
            <div>
                <p class="text-xs text-slate-500 font-semibold">Фінансова сума угоди</p>
                <h4 class="text-2xl font-bold text-slate-950">${UI.formatCurrency(c.amount)}</h4>
            </div>
            <div class="text-right">
                <p class="text-xs text-slate-500 font-semibold">Термін дії зобов'язань</p>
                <p class="text-sm font-semibold text-slate-800">З ${c.startDate} до ${c.endDate}</p>
            </div>
        </div>

        <div class="space-y-2 mt-4">
            <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Опис предмету та умов договору</p>
            <p class="text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                ${c.description || 'Умови та опис предмету договору затверджені сторонами.'}
            </p>
        </div>

        <div class="space-y-2 mt-4 no-print">
            <p class="text-xs font-bold text-slate-400 uppercase tracking-wider">Завантажити прикріплені оригінали документів</p>
            ${filesHtml}
        </div>

        <div class="grid grid-cols-2 gap-8 pt-12">
            <div class="border-t border-slate-300 pt-4 text-center">
                <p class="text-xs text-slate-400 font-semibold">Від імені Замовника</p>
                <div class="h-8 flex items-center justify-center text-xs font-bold text-slate-700">
                    ${c.status === 'Активний' || c.status === 'Завершений' ? 'ПІДПИСАНО ЕЦП/КЕП' : '(Очікує на підпис)'}
                </div>
            </div>
            <div class="border-t border-slate-300 pt-4 text-center">
                <p class="text-xs text-slate-400 font-semibold">Від імені Виконавця</p>
                <div class="h-8 flex items-center justify-center text-xs font-bold text-slate-700">
                    ${c.status === 'Активний' || c.status === 'Завершений' ? 'ПІДПИСАНО ЕЦП/КЕП' : '(Очікує на підпис)'}
                </div>
            </div>
        </div>`;

    document.getElementById('print-modal').classList.remove('hidden');
}

function closePrintModal() {
    document.getElementById('print-modal').classList.add('hidden');
}

function triggerPdfDownload() {
    UI.showToast("Формування файлу PDF... Оберіть 'Зберегти як PDF' у вікні друку.", "info");
    setTimeout(() => { window.print(); }, 400);
}

// Збереження контракту з масивом файлів
async function saveContract(event) {
    event.preventDefault();
    const id = document.getElementById('form-contract-id').value;
    const contractData = {
        id: id ? parseInt(id) : 0,
        number: document.getElementById('form-contract-number').value,
        amount: parseFloat(document.getElementById('form-contract-amount').value),
        title: document.getElementById('form-contract-title').value,
        contractorId: parseInt(document.getElementById('form-contract-contractor').value),
        status: document.getElementById('form-contract-status').value,
        startDate: document.getElementById('form-contract-start-date').value,
        endDate: document.getElementById('form-contract-end-date').value,
        description: document.getElementById('form-contract-description').value,
        files: currentSelectedFiles.join(',') // Передача файлів рядком через кому
    };

    const saved = await ContractAPI.saveContract(contractData);
    if (saved) {
        const textLog = id ? `Оновлено дані контракту ${contractData.number}` : `Створено новий контракт ${contractData.number}`;
        await ContractAPI.addLog(textLog);
        UI.showToast("Контракт успішно збережено в БД!", "success");
        closeContractModal();
        await UI.initApplication();
    }
}

// Редагування контракту (наповнення файлів у форму)
function editContract(id) {
    const c = state.contracts.find(x => x.id == id);
    if (!c) return;
    switchTab('contracts');
    document.getElementById('form-contract-id').value = c.id;
    document.getElementById('form-contract-number').value = c.number;
    document.getElementById('form-contract-amount').value = c.amount;
    document.getElementById('form-contract-title').value = c.title;
    document.getElementById('form-contract-contractor').value = c.contractorId;
    document.getElementById('form-contract-status').value = c.status;
    document.getElementById('form-contract-start-date').value = c.startDate;
    document.getElementById('form-contract-end-date').value = c.endDate;
    document.getElementById('form-contract-description').value = c.description;

    // Відновлення масиву файлів у формі редагування
    currentSelectedFiles = c.files && c.files.trim() !== "" ? c.files.split(',') : [];
    renderSelectedFilesList();

    document.getElementById('contract-modal-title').innerText = 'Редагувати контракт';
    document.getElementById('contract-modal').classList.remove('hidden');
}

async function saveContractor(event) {
    event.preventDefault();
    const name = document.getElementById('form-contractor-name').value;
    const contractorData = {
        id: 0,
        name: name,
        person: document.getElementById('form-contractor-person').value,
        taxId: document.getElementById('form-contractor-taxid').value,
        phone: document.getElementById('form-contractor-phone').value,
        email: document.getElementById('form-contractor-email').value,
        address: document.getElementById('form-contractor-address').value
    };

    const saved = await ContractAPI.saveContractor(contractorData);
    if (saved) {
        await ContractAPI.addLog(`Додано нового контрагента: ${name}`);
        UI.showToast("Контрагента успішно внесено до реєстру!", "success");
        closeContractorModal();
        await UI.initApplication();
    }
}

async function deleteContract(id) {
    if (confirm("Видалити цей контракт з бази даних?")) {
        const ok = await ContractAPI.deleteContract(id);
        if (ok) {
            await ContractAPI.addLog(`Видалено контракт з системним ID: ${id}`);
            UI.showToast("Контракт видалено!", "info");
            await UI.initApplication();
        }
    }
}

async function signContract(id, number) {
    const contract = state.contracts.find(x => x.id == id);
    if (!contract) return;

    contract.status = 'Активний';
    const saved = await ContractAPI.saveContract(contract);
    if (saved) {
        await ContractAPI.addLog(`Договір ${number} успішно підписано за допомогою КЕП/ЕЦП.`);
        UI.showToast(`Контракт ${number} успішно підписано!`, "success");
        await UI.initApplication();
    }
}

async function deleteContractor(id) {
    const activeRefs = state.contracts.filter(c => c.contractorId === id);
    if (activeRefs.length > 0) {
        alert(`Не вдалося видалити! З цим контрагентом пов'язано ${activeRefs.length} діючих договорів.`);
        return;
    }

    if (confirm("Видалити цього контрагента з реєстру?")) {
        const ok = await ContractAPI.deleteContractor(id);
        if (ok) {
            await ContractAPI.addLog(`Видалено контрагента з реєстру.`);
            UI.showToast("Контрагента видалено", "info");
            await UI.initApplication();
        }
    }
}

async function clearLogs() {
    if (confirm("Очистити всю історію подій системи?")) {
        await ContractAPI.clearLogs();
        await UI.initApplication();
    }
}