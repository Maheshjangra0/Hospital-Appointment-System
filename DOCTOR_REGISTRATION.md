# Doctor Registration and Login System

## 🔐 Overview

The Hospital Appointment System now implements a secure doctor registration system where **only administrators can register doctors**. Doctors cannot self-register and must contact the admin to create their accounts.

---

## 👨‍💼 For Administrators

### How to Register a New Doctor

1. **Login as Admin**
   - Use admin credentials to login
   - Default: username: `admin`, password: `admin123`

2. **Navigate to "Add Doctor"**
   - Click on "➕ Add Doctor" in the navigation menu

3. **Fill in Doctor Information**
   - **Doctor Name** (Required): Enter full name (e.g., "Dr. John Smith")
   - **Email Address** (Required): Enter a valid email address that the doctor will use to login
   - **Login Password** (Required): Create a secure password (minimum 6 characters) for the doctor
   - **Specialization** (Required): Enter the doctor's specialization (e.g., "Cardiology", "Pediatrics")
   - **Time Slots** (Required): Select available time slots for appointments

4. **Submit Registration**
   - Click "Add Doctor" button
   - The system will create:
     - A doctor profile in the system
     - Login credentials for the doctor
     - Available time slots for appointments

5. **Share Credentials**
   - Provide the registered email and password to the doctor
   - The doctor can now login using these credentials

### Important Notes for Admins

✅ **DO:**
- Set strong, unique passwords for each doctor
- Keep a secure record of doctor credentials
- Verify email addresses are correct before registration
- Inform doctors of their credentials securely

❌ **DON'T:**
- Share the same password across multiple doctors
- Use easily guessable passwords
- Share credentials through insecure channels

---

## 👨‍⚕️ For Doctors

### How to Login

1. **Click on "👨‍⚕️ Doctor Portal"** in the navigation menu

2. **Enter Your Credentials**
   - **Email**: The email address provided by the admin
   - **Password**: The password set by the admin

3. **Access Your Dashboard**
   - After successful login, you'll see your personal doctor dashboard
   - You can view appointments, manage your schedule, and add patient notes

### What Can Doctors Do?

Once logged in, doctors can:
- ✅ View their appointment requests
- ✅ Accept or reject appointments
- ✅ View patient information
- ✅ Add medical notes for patients
- ✅ Manage their available time slots
- ✅ Filter appointments (Today, Pending, Upcoming, Completed)
- ✅ View statistics (Today's appointments, Pending requests, Total patients)

### What Doctors CANNOT Do

For security and privacy reasons, doctors have restricted access:
- ❌ View other doctors' appointments
- ❌ Access admin dashboard
- ❌ Add or remove other doctors
- ❌ Modify system settings
- ❌ Self-register new accounts

### If You Don't Have Login Credentials

**Contact your hospital administrator** to register your account. You cannot create a doctor account on your own.

---

## 🔄 How It Works

### Registration Flow

```
Admin → Add Doctor Page → Enter Details → System Creates:
  1. Doctor Profile (in doctors database)
  2. Login Credentials (in authentication system)
  3. Available Time Slots
```

### Login Flow

```
Doctor → Doctor Login Page → Enter Email & Password → System Validates:
  1. Check if email exists in registered doctors
  2. Verify password matches
  3. Grant access to doctor dashboard
```

### Security Features

1. **Admin-Only Registration**: Only administrators can create doctor accounts
2. **Email Validation**: Each email must be unique
3. **Password Requirements**: Minimum 6 characters
4. **Role-Based Access**: Doctors only see their own dashboard and appointments
5. **Secure Authentication**: Passwords verified on login
6. **Verified Visibility**: Only doctors registered by admin appear in patient's doctor list and booking system — unregistered doctors are hidden from patients

---

## 🆚 Changes from Previous System

### Before (Self-Registration)
- ❌ Doctors could register themselves
- ❌ No admin oversight
- ❌ Potential for unauthorized access
- ❌ No credential management

### Now (Admin-Controlled)
- ✅ Only admins can register doctors
- ✅ Full admin oversight and control
- ✅ Verified doctor accounts only
- ✅ Centralized credential management
- ✅ Enhanced security and accountability

---

## 📋 Demo Credentials

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`

### Sample Doctor Accounts
These are pre-registered for testing:

1. **Dr. Sarah Johnson**
   - Email: `sarah.johnson@hospital.com`
   - Password: `doctor123`
   - Specialization: Cardiology

2. **Dr. Michael Chen**
   - Email: `michael.chen@hospital.com`
   - Password: `doctor123`
   - Specialization: Pediatrics

---

## 🔧 Technical Details

### Files Modified

1. **AddDoctor.js** (`src/components/Admin/AddDoctor.js`)
   - Added password field for doctor registration
   - Integrated with authentication system
   - Enhanced validation

2. **DoctorLogin.js** (`src/components/Auth/DoctorLogin.js`)
   - Removed self-registration form
   - Login-only interface
   - Added information notice for doctors

3. **auth.js** (`src/utils/auth.js`)
   - Added `registerDoctorByAdmin()` function
   - Deprecated `registerDoctor()` (self-registration)
   - Email uniqueness validation

4. **TopNavigation.js** (`src/components/Shared/TopNavigation.js`)
   - Removed admin dashboard access from doctor navigation
   - Restricted doctor menu to dashboard only
   - Enhanced role-based visibility

### Data Storage

**Doctor Credentials** are stored in localStorage under:
```javascript
Key: 'hospital_doctor_credentials'
Structure: [
  {
    id: "doctor_1234567890",
    name: "Dr. John Smith",
    email: "john.smith@hospital.com",
    password: "securepassword",
    specialization: "Cardiology",
    role: "doctor",
    createdAt: "2026-02-20T10:30:00.000Z"
  }
]
```

### API Functions

**For Admins:**
```javascript
registerDoctorByAdmin(name, email, password, specialization)
// Returns: { success: boolean, message: string }
```

**For Doctors:**
```javascript
loginDoctor(email, password)
// Returns: { success: boolean, message: string, user: object }
```

---

## 🐛 Troubleshooting

### Common Issues

**Issue: "Email already registered"**
- **Cause**: Another doctor already has this email
- **Solution**: Use a different email address or check existing doctors

**Issue: "Invalid email or password"**
- **Cause**: Credentials don't match registered account
- **Solution**: Verify email spelling and password, or contact admin

**Issue: "Password must be at least 6 characters"**
- **Cause**: Password too short
- **Solution**: Create a password with 6 or more characters

**Issue: Doctor can't see admin features**
- **Cause**: This is by design for security
- **Solution**: This is correct behavior - doctors should not access admin features

---

## 📞 Support

For issues with:
- **Registration**: Contact the system administrator
- **Login Problems**: Verify credentials with admin
- **Password Reset**: Request new credentials from admin

---

**Last Updated**: February 20, 2026  
**System Version**: 2.0 - Secure Doctor Registration
