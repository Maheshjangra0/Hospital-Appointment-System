# Admin Login Credentials Management

## Default Admin Credentials

When you first run the application, the default admin credentials are:

- **Username:** `admin`
- **Password:** `admin123`

## Changing Admin Credentials

### Step 1: Login as Admin
1. Click on "🔑 Admin" in the navigation menu
2. Enter the default username and password
3. Click "Login"

### Step 2: Access Settings
1. Once logged in, you'll see the admin navigation menu
2. Click on "⚙️ Settings" button
3. This will take you to the Admin Settings page

### Step 3: Update Your Credentials
On the Admin Settings page, you can:

1. **Change Display Name** - Update how your name appears in the system
2. **Change Username** - Update your admin login username (minimum 3 characters)
3. **Change Password** - Optionally update your password (minimum 6 characters)

### Important Notes

⚠️ **Security Warnings:**
- You will be automatically logged out after updating credentials
- You must login again with your new credentials
- **IMPORTANT:** There is no password recovery system - remember your new credentials!
- Keep your credentials secure and don't share them

### How to Update

1. Enter your **current password** (required for verification)
2. Update your **display name** (optional)
3. Update your **username** (required, minimum 3 characters)
4. If you want to change password:
   - Check the "Change Password" checkbox
   - Enter new password (minimum 6 characters)
   - Confirm the new password
5. Click "💾 Save Changes"
6. You will be logged out automatically
7. Login with your new credentials

### Password Requirements

- Minimum 6 characters
- Passwords must match (when confirming)
- Current password must be correct to make any changes

### Troubleshooting

**Q: I forgot my admin password, what do I do?**
A: You'll need to clear your browser's localStorage and restart with default credentials:
1. Open browser Developer Tools (F12)
2. Go to "Application" or "Storage" tab
3. Find "Local Storage" → your site URL
4. Delete the key `hospital_admin_credentials`
5. Refresh the page
6. Default credentials will be restored

**Q: Can I have multiple admin accounts?**
A: Currently, the system supports one admin account. This is a single-admin system.

**Q: Where are the credentials stored?**
A: Admin credentials are stored securely in the browser's localStorage. They are not stored on any server since this is a client-side application.

### Best Practices

✅ **DO:**
- Change the default password immediately after first login
- Use a strong password with mixed characters
- Remember your credentials (write them down securely)
- Update your credentials periodically

❌ **DON'T:**
- Share your admin credentials with others
- Use simple or common passwords
- Forget to save your new credentials before logging out
- Use the default credentials in production

---

## Technical Details

### Storage Location
Admin credentials are stored in localStorage under the key: `hospital_admin_credentials`

### Data Structure
```javascript
{
  username: "admin",
  password: "admin123",
  name: "Administrator",
  role: "admin"
}
```

### Functions Available
Located in `src/utils/auth.js`:
- `getAdminCredentials()` - Retrieve current admin credentials
- `updateAdminCredentials(updates)` - Update admin credentials
- `verifyAdminPassword(password)` - Verify admin password
- `loginAdmin(username, password)` - Admin login function

---

**Last Updated:** February 2026
**System Version:** 1.0
