using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShoesShop.Api.DTOs;

namespace ShoesShop.Api.Controllers;

[ApiController]
public class BaseApiController : ControllerBase
{
    protected IActionResult HandleResult<T>(ServiceResult<T> result, int successStatusCode = StatusCodes.Status200OK)
    {
        var response = new
        {
            isSuccess = result.IsSuccess,
            messageCode = result.MessageCode,
            data = result.Data
        };

        if (result.IsSuccess)
        {
            return StatusCode(successStatusCode, response);
        }

        return result.ErrorType switch
        {
            ErrorType.Validation => BadRequest(response),          // 400
            ErrorType.Unauthorized => Unauthorized(response),      // 401
            ErrorType.Forbidden => StatusCode(StatusCodes.Status403Forbidden, response), // 403
            ErrorType.NotFound => NotFound(response),              // 404
            ErrorType.Conflict => Conflict(response),              // 409
            ErrorType.InternalServerError => StatusCode(StatusCodes.Status500InternalServerError, response), // 500
            _ => BadRequest(response)                              // Default to 400
        };
    }
}
