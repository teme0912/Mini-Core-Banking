# little custmer regstration (Beginner Demo)

This demo gives you:
- Main database for core customer records
- Non-individual database for common/shared contact summary
- Individual database per customer (`cust_1234` style)
- MySQL function + stored procedures
- Primary keys in all tables
- 4-digit account number as customer ID
- Age validation: customer must be 18+

## 1. Project Structure

- `sql/01_setup_little_custmer_regstration.sql`
- `backend/` (Node.js + Express + MySQL)
- `frontend/` (HTML/CSS/JS dashboard)

## 2. Step-by-Step Setup

### Step 1: Run SQL script in MySQL

Open MySQL Workbench or VS Code SQL tool and run:

```sql
SOURCE path_to_project/sql/01_setup_little_custmer_regstration.sql;
```

If `SOURCE` is not supported in your tool, just open the SQL file and execute all statements.

What this creates:
1. `cr` database
2. `little_custmer_regstration_non_individual` database
3. Main table with primary key: `customers.account_number`
4. Function: `fn_calculate_age(...)`
5. Procedure: `sp_register_customer(...)`
6. Procedure: `sp_get_dashboard_data()`

### Step 2: Configure backend environment

Inside `backend/`, copy `.env.example` to `.env` and set your MySQL password:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_real_password
DB_NAME=cr
```

### Step 3: Install backend packages

From terminal:

```powershell
cd "c:\Users\dell\New folder (2)\little-custmer-regstration\backend"
npm install
```

### Step 4: Start backend

```powershell
npm start
```

You should see:

```text
Backend running on http://localhost:5000
```

### Step 5: Open frontend dashboard

Open this file in browser:

- `frontend/index.html`

Tip: use VS Code Live Server extension for easy open/reload.

### Step 6: Register customer

Fill form and submit.

Expected behavior:
1. Age must be 18 or above
2. Unique 4-digit account number generated (for example `4821`)
3. Record added in main DB + non-individual DB
4. Individual DB created like `cust_4821`

## 3. Test Stored Procedure Manually

```sql
CALL cr.sp_register_customer(
  'Arun Kumar',
  'arun@example.com',
  '9876543210',
  '1998-07-01',
  'Chennai'
);
```

Get dashboard data:

```sql
CALL cr.sp_get_dashboard_data();
```

## 4. How Age Rule Works

- Frontend checks age before API call
- Backend checks age again
- Procedure also checks age using MySQL function

This 3-level validation is good practice.

## 5. Important Beginner Notes

1. Primary key used: `account_number CHAR(4)`
2. `email` and `phone` are unique
3. Keep account number as string because it can include leading zero (for example `0123`)
4. If 4-digit space gets full in real-world app, move to longer IDs (6-8 digits)

## 6. API Endpoints

- `GET /health`
- `POST /api/customers/register`
- `GET /api/customers/dashboard`

### Sample Register JSON

```json
{
  "fullName": "Arun Kumar",
  "email": "arun@example.com",
  "phone": "9876543210",
  "dateOfBirth": "1998-07-01",
  "addressLine": "Chennai"
}
```

## 7. Next Upgrade Ideas

1. Add login + JWT authentication
2. Add pagination and search in dashboard
3. Add update/delete customer features
4. Add transaction handling and audit logs
