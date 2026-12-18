// One interest request as returned by the API (JSON names follow API-CONTRACT.md section 3).

namespace MatrimonyAPI.DTOs.Interests;

public class InterestResponseDto
{
    public int InterestId { get; set; }

    public int SenderUserId { get; set; }
    public string SenderName { get; set; } = "";
    public int? SenderProfileId { get; set; }
    public string? SenderPhotoUrl { get; set; }

    public int ReceiverUserId { get; set; }
    public string ReceiverName { get; set; } = "";
    public int? ReceiverProfileId { get; set; }
    public string? ReceiverPhotoUrl { get; set; }

    public string Status { get; set; } = "";
    public string? Message { get; set; }
    public DateTime SentAt { get; set; }
    public DateTime? RespondedAt { get; set; }
}
