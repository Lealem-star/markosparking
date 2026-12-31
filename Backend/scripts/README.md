# Setup Scripts

## System Admin Setup

This directory contains scripts to set up the initial system administrator account.

### Creating System Admin

To create the initial system administrator, run:

```bash
npm run seed:admin
```

Or directly:

```bash
node scripts/seedAdmin.js
```

### Default Credentials

The default system admin credentials are:
- **Email:** `admin@enkuparking.com`
- **Password:** `Admin@123`

⚠️ **IMPORTANT:** 
- Change these credentials in `scripts/seedAdmin.js` before running the script
- Change the password immediately after first login
- The script will not create a duplicate system admin if one already exists

### Customizing Credentials

Edit `scripts/seedAdmin.js` and modify the `DEFAULT_ADMIN` object:

```javascript
const DEFAULT_ADMIN = {
    name: 'Your Name',
    email: 'your-email@example.com',
    password: 'YourSecurePassword123!',
    type: 'system_admin'
};
```

**Password Requirements:**
- Minimum 6 characters
- Maximum 20 characters
- Must contain:
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one digit
  - At least one special character

### Troubleshooting

**Error: Email already exists**
- A system admin with this email already exists
- Delete the existing admin from the database or use a different email

**Error: Cannot connect to database**
- Make sure MongoDB is running
- Check your `.env` file has correct `MONODB_URI`
- Ensure the database connection string is correct

**Error: System admin already exists**
- The script detected an existing system admin
- To create a new one, delete the existing admin from the database first

---

## Parking Zone Migration

Imports legacy zone codes (from staff `parkZoneCode` and car `location` fields) into the `ParkZone` collection so they appear in Settings.

```bash
npm run migrate:park-zones
```

Or directly:

```bash
node scripts/migrateParkZones.js
```

Safe to run multiple times — existing zones are skipped. After migration, open **Settings → Pricing** to review names and locations.

---

## Staff Role Migration

Migrates legacy staff role identifiers to the current model:

| Legacy | Current |
|--------|---------|
| `manager` | `director` (Bahir Dar City Administration) |
| `admin` | `finance_officer` |
| `valet` | `parking_officer` |

Also updates `senderType` on chat messages.

```bash
node Backend/scripts/migrateStaffRoles.js
```

Run this once after deploying the Phase 0 role rename if your database still has `valet` users.

