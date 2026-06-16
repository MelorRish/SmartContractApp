// Модуль для роботи з C# Minimal API ендпоінтами
const ContractAPI = {
    // --- КОНТРАКТИ ---
    async getContracts() {
        try {
            const response = await fetch('/api/contracts');
            if (!response.ok) throw new Error('Помилка завантаження контрактів');
            return await response.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    async saveContract(contractData) {
        try {
            const response = await fetch('/api/contracts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contractData)
            });
            if (!response.ok) throw new Error('Помилка збереження контракту');
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    async deleteContract(id) {
        try {
            const response = await fetch(`/api/contracts/${id}`, {
                method: 'DELETE'
            });
            return response.ok;
        } catch (error) {
            console.error(error);
            return false;
        }
    },

    // --- КОНТРАГЕНТИ ---
    async getContractors() {
        try {
            const response = await fetch('/api/contractors');
            if (!response.ok) throw new Error('Помилка завантаження контрагентів');
            return await response.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    async saveContractor(contractorData) {
        try {
            const response = await fetch('/api/contractors', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(contractorData)
            });
            if (!response.ok) throw new Error('Помилка збереження контрагента');
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    async deleteContractor(id) {
        try {
            const response = await fetch(`/api/contractors/${id}`, {
                method: 'DELETE'
            });
            return response.ok;
        } catch (error) {
            console.error(error);
            return false;
        }
    },

    // --- ЖУРНАЛ АУДИТУ (ЛОГИ) ---
    async getLogs() {
        try {
            const response = await fetch('/api/logs');
            if (!response.ok) throw new Error('Помилка завантаження журналу аудиту');
            return await response.json();
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    async addLog(actionText) {
        try {
            const response = await fetch('/api/logs', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: actionText })
            });
            if (!response.ok) throw new Error('Помилка запису логу');
            return await response.json();
        } catch (error) {
            console.error(error);
            return null;
        }
    },

    async clearLogs() {
        try {
            const response = await fetch('/api/logs/clear', {
                method: 'POST'
            });
            return response.ok;
        } catch (error) {
            console.error(error);
            return false;
        }
    }
};