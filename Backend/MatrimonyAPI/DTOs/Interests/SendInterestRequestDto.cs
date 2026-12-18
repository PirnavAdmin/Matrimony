// Body of POST /api/interests. The sender is NOT in the body: it is read from the JWT token.

using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Interests;

public class SendInterestRequestDto
{
    [Range(1, int.MaxValue, ErrorMessage = "ReceiverUserId must be a valid user id.")]
    public int ReceiverUserId { get; set; }

    [StringLength(500, ErrorMessage = "Message can be at most 500 characters.")]
    public string? Message { get; set; }
}
