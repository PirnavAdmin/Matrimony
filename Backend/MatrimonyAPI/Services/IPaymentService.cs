using MatrimonyAPI.DTOs.Payments;
using MatrimonyAPI.DTOs.Search;
using MatrimonyAPI.Helpers;

namespace MatrimonyAPI.Services;

public interface IPaymentService
{
    Task<ServiceResult<PaymentDto>> CheckoutAsync(int userId, CheckoutRequestDto dto);
    Task<ServiceResult<List<PaymentDto>>> GetMineAsync(int userId);
    Task<ServiceResult<PagedResultDto<StaffPaymentDto>>> GetStaffListAsync(StaffPaymentFilterDto filter);
    Task<ServiceResult<StaffPaymentDto>> ResolveAsync(int staffUserId, int paymentId, ResolvePaymentDto dto);
    Task<ServiceResult<StaffPaymentDto>> RefundAsync(int adminUserId, int paymentId, RefundPaymentDto dto);
}
