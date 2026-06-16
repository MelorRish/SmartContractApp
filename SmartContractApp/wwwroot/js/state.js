// Глобальний клієнтський стан програми (сховище даних у пам'яті браузера)
let state = {
    contractors: [],
    contracts: [],
    logs: []
};

// Менеджер стану та бізнес-обчислень фронтенду
const AppState = {

    // Оновлення локального стану даними з сервера бекенду
    async refreshData() {
        state.contractors = await ContractAPI.getContractors();
        state.contracts = await ContractAPI.getContracts();
        state.logs = await ContractAPI.getLogs();
    },

    // Розрахунок аналітичних показників для карток статистики Дашборду
    getDashboardMetrics() {
        const total = state.contracts.length;
        const active = state.contracts.filter(c => c.status === 'Активний').length;
        const pending = state.contracts.filter(c => c.status === 'Очікує підпису').length;

        // Підраховуємо загальну фінансову вартість усіх угод
        const totalSum = state.contracts.reduce((sum, c) => sum + c.amount, 0);
        const contractorsCount = state.contractors.length;

        return { total, active, pending, totalSum, contractorsCount };
    },

    // Пошук та обчислення контрактів, термін дії яких спливає (найближчі 30 днів від 15 червня 2026)
    getExpiringContracts() {
        const currentDate = new Date('2026-06-15');
        const targetDate = new Date('2026-06-15');
        targetDate.setDate(targetDate.getDate() + 30); // Додаємо 30 днів для ліміту попередження

        return state.contracts
            .filter(c => {
                if (c.status !== 'Активний') return false;
                const endDate = new Date(c.endDate);
                return endDate >= currentDate && endDate <= targetDate;
            })
            .map(c => {
                // Обчислюємо точну кількість днів, що залишилися до дедлайну
                const diffTime = new Date(c.endDate) - currentDate;
                const daysLeft = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return { ...c, daysLeft };
            });
    },

    // Комплексна фільтрація реєстру контрактів за трьома параметрами одночасно
    getFilteredContracts(searchQuery, contractorFilter, statusFilter) {
        const search = searchQuery.toLowerCase().trim();

        return state.contracts.filter(c => {
            const contractor = state.contractors.find(x => x.id === c.contractorId);
            const contractorName = contractor ? contractor.name.toLowerCase() : '';

            // Перевірка відповідності рядку пошуку (номер, назва або ім'я компанії)
            const matchesSearch = c.number.toLowerCase().includes(search) ||
                c.title.toLowerCase().includes(search) ||
                contractorName.includes(search);

            // Перевірка вибірки за конкретним контрагентом
            const matchesContractor = contractorFilter === 'all' || c.contractorId == contractorFilter;

            // Перевірка вибірки за бізнес-статусом
            const matchesStatus = statusFilter === 'all' || c.status === statusFilter;

            return matchesSearch && matchesContractor && matchesStatus;
        });
    }
};