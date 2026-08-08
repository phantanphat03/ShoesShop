namespace ShoesShop.Api.DTOs;

public class ServiceResult<T>
{
    public bool IsSuccess { get; set; }
    public string MessageCode { get; set; } = string.Empty;
    public T? Data { get; set; }
    public ErrorType ErrorType { get; set; } = ErrorType.None;

    public static ServiceResult<T> Success(string messageCode, T? data = default) 
        => new() { IsSuccess = true, MessageCode = messageCode, Data = data, ErrorType = ErrorType.None };

    public static ServiceResult<T> Failure(string messageCode, ErrorType errorType = ErrorType.Validation) 
        => new() { IsSuccess = false, MessageCode = messageCode, ErrorType = errorType };

    public ServiceResult<TOut> Map<TOut>(Func<T, TOut> mapper)
    {
        return new ServiceResult<TOut>
        {
            IsSuccess = IsSuccess,
            MessageCode = MessageCode,
            ErrorType = ErrorType,
            Data = Data != null ? mapper(Data) : default
        };
    }
}
