using System.Collections.Concurrent;
using SmartContractApp.Models;

namespace SmartContractApp.Data
{
    public class InMemoryStorage : IStorageService
    {
        private readonly ConcurrentDictionary<int, Contractor> _contractors = new();
        private readonly ConcurrentDictionary<int, Contract> _contracts = new();
        private readonly List<AuditLog> _logs = new();

        private int _nextContractorId = 1;
        private int _nextContractId = 1;
        private int _nextLogId = 1;
        private readonly object _lock = new();

        public InMemoryStorage()
        {
            SeedInitialData();
        }

        private void SeedInitialData()
        {
            var c1 = SaveContractorAsync(new Contractor { Name = "ТОВ «Техно-Груп Україна»", Person = "Васильченко Ігор Петрович", TaxId = "40291384", Email = "info@technogroup.com.ua", Phone = "+38 (044) 332-90-11", Address = "м. Київ, вул. Польова, 21" }).Result;
            var c2 = SaveContractorAsync(new Contractor { Name = "ТОВ «Маркетинг Онлайн»", Person = "Короленко Тетяна Андріївна", TaxId = "39485123", Email = "tatiana@m-online.com", Phone = "+38 (067) 505-12-34", Address = "м. Львів, пр-т Свободи, 15" }).Result;
            var c3 = SaveContractorAsync(new Contractor { Name = "ФОП Кудренко Олександр Миколайович", Person = "Кудренко О. М.", TaxId = "2849102834", Email = "kudrenko_alex@gmail.com", Phone = "+38 (050) 111-22-33", Address = "м. Одеса, вул. Дерибасівська, 4" }).Result;

            // Додано файли у початкові дані (стовпчик Files на кінці)
            SaveContractAsync(new Contract { Number = "№122/АД-2025", Title = "Постачання серверного обладнання", ContractorId = c1.Id, Amount = 325000.00m, StartDate = "2025-10-15", EndDate = "2026-10-15", Status = "Активний", Description = "Контракт на поставку серверів HP Enterprise.", Files = "специфікація_обладнання.pdf,акт_приймання.docx" }).Wait();
            SaveContractAsync(new Contract { Number = "№М-09/2026", Title = "Рекламні послуги (таргетинг / SEO)", ContractorId = c2.Id, Amount = 45000.00m, StartDate = "2026-03-01", EndDate = "2026-07-01", Status = "Активний", Description = "Послуги супроводу корпоративного сайту.", Files = "медіаплан_2026.pdf" }).Wait();
            SaveContractAsync(new Contract { Number = "№ФОП-5", Title = "Розробка дизайну інтерфейсу мобільного банку", ContractorId = c3.Id, Amount = 120000.00m, StartDate = "2026-06-12", EndDate = "2026-12-31", Status = "Чернетка", Description = "Дизайн UX/UI мобільного додатку для платформи iOS.", Files = "" }).Wait();

            AddLogAsync("Систему успішно запущено. Базу даних ініціалізовано в оперативній пам'яті (InMemory RAM).").Wait();
        }

        public Task<List<Contractor>> GetContractorsAsync() => Task.FromResult(_contractors.Values.OrderBy(c => c.Name).ToList());
        public Task<Contractor> SaveContractorAsync(Contractor contractor) { if (contractor.Id == 0) contractor.Id = Interlocked.Increment(ref _nextContractorId); _contractors[contractor.Id] = contractor; return Task.FromResult(contractor); }
        public Task<bool> DeleteContractorAsync(int id) => Task.FromResult(_contractors.TryRemove(id, out _));
        public Task<List<Contract>> GetContractsAsync() => Task.FromResult(_contracts.Values.OrderByDescending(c => c.Id).ToList());
        public Task<Contract> SaveContractAsync(Contract contract) { if (contract.Id == 0) contract.Id = Interlocked.Increment(ref _nextContractId); _contracts[contract.Id] = contract; return Task.FromResult(contract); }
        public Task<bool> DeleteContractAsync(int id) => Task.FromResult(_contracts.TryRemove(id, out _));
        public Task<List<AuditLog>> GetLogsAsync() { lock (_lock) { return Task.FromResult(_logs.OrderByDescending(l => l.Id).ToList()); } }
        public Task<AuditLog> AddLogAsync(string actionText) { var log = new AuditLog { Id = Interlocked.Increment(ref _nextLogId), Timestamp = DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss"), Action = actionText }; lock (_lock) { _logs.Add(log); } return Task.FromResult(log); }
        public Task ClearLogsAsync() { lock (_lock) { _logs.Clear(); } return AddLogAsync("Журнал аудиту було повністю очищено користувачем."); }
    }
}