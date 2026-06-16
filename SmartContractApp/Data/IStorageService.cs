using SmartContractApp.Models;

namespace SmartContractApp.Data
{
    public interface IStorageService
    {
        // Контрагенти
        Task<List<Contractor>> GetContractorsAsync();
        Task<Contractor> SaveContractorAsync(Contractor contractor);
        Task<bool> DeleteContractorAsync(int id);

        // Контракти
        Task<List<Contract>> GetContractsAsync();
        Task<Contract> SaveContractAsync(Contract contract);
        Task<bool> DeleteContractAsync(int id);

        // Журнал аудиту
        Task<List<AuditLog>> GetLogsAsync();
        Task<AuditLog> AddLogAsync(string actionText);
        Task ClearLogsAsync();
    }
}