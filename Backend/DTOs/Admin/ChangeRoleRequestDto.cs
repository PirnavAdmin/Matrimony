using System.ComponentModel.DataAnnotations;

namespace MatrimonyAPI.DTOs.Admin;

// JSON for PUT /api/admin/users/{userId}/role
public class ChangeRoleRequestDto
{
	[Required(ErrorMessage = "Role is required.")]
	public string Role { get; set; } = "";
}
