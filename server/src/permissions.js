export const rolePermissions = {
  admin: ["dashboard:read", "users:read", "users:manage", "content:read", "content:write"],
  editor: ["dashboard:read", "content:read", "content:write"],
  viewer: ["dashboard:read", "content:read"],
};

export function hasPermission(role, permission) {
  return rolePermissions[role]?.includes(permission) ?? false;
}
