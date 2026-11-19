/**
 * Sinh mật khẩu ngẫu nhiên an toàn gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.
 * @param length Độ dài chuỗi mật khẩu (mặc định 16 ký tự)
 */
export function generateRandomPassword(length = 16): string {
  const chars =
    "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*";
  let pass = "";
  for (let i = 0; i < length; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pass;
}
