# Plan Backend TERATUR (Express + TypeScript + PostgreSQL)

> Dokumen rancangan backend REST API yang dipakai bersama oleh **Website Owner** dan **App POS (Kasir)** sebagai repositori terpisah. Berbasis TypeScript, Express, PostgreSQL (Prisma/TypeORM), dengan contract-driven API (OpenAPI).

---

## 1. Tujuan & Cakupan

Satu backend tunggal yang melayani dua klien yang dipisah-pisah:

| Klien | Platform | Role utama | Cakupan akses |
|---|---|---|---|
| Website Owner | Web (React) | `OWNER`, `ADMIN` | Semua outlet, master data, laporan, statistik, pengaturan |
| App POS | Mobile/Desktop kasir | `KASIR` | Outlet tempatnya bertugas: buat/lihat transaksi, cek stok |

**Prinsip:**

1. **Satu API, multi-role** — perbedaan akses diatur via RBAC di middleware, bukan API terpisah.
2. **Multi-tenant (per outlet)** — semua query transaksi/stok di-scope otomatis ke outlet pengguna.
3. **Contract-driven** — OpenAPI spec sebagai sumber kebenaran yang diturunkan jadi shared types / SDK untuk kedua klien.
4. **Type-Safe** — TypeScript ketat, hindari `any`.
5. Versioning API (`/api/v1`).

---

## 2. Stack & Alat

| Bagian | Teknologi |
|---|---|
| Bahasa | TypeScript (strict) |
| HTTP Framework | Express 5 |
| ORM | Prisma ORM (postgresql provider) |
| Database | PostgreSQL 15+ |
| Migrasi | Prisma Migrate (SQLmigration files) |
| Validasi & Schema | Zod (runtime) + `zod-to-openapi` untuk generate OpenAPI spec otomatis |
| Auth | JWT (`access_token` 15 mnt) + `refresh_token` (rotasi, di DB) |
| Password | `bcrypt`/`argon2` |
| Password reset | SMTP/OAuth opsional (belum fase 1) |
| Receipt / Printer | Struktur payload transaksi + template di klien (backend tak pegang printer) |
| Logging | Pino |
| Testing | Vitest + Supertest (integration) |
| Real-time (opsional) | Socket.io untuk push `transaction.completed` ke dashboard owner |
| Deployment | Docker + PostgreSQL (dev), production disesuaikan |

---

## 3. Arsitektur Modul (Modular Monolith)

Kode diorganisir per modul bisnis (bukan per-HttpRoute), siap dipisah ke microservice bila perlu:

```text
apps/backend/
├── prisma/
│   ├── schema.prisma        # Model + relasi
│   └── migrations/
├── src/
│   ├── config/              # env, database, constant
│   ├── core/                # error handler, logger, response envelope, guard
│   ├── modules/
│   │   ├── auth/            # login, token, RBAC
│   │   ├── users/
│   │   ├── outlets/         # cabang/toko (tenant)
│   │   ├── categories/
│   │   ├── products/        # barang + varian + harga jual per outlet
│   │   ├── inventory/       # stok, mutasi, stock-in/out
│   │   ├── transactions/    # POS: create, list, detail, void/refund
│   │   ├── payments/        # cash, QRIS, transfer, kartu
│   │   ├── customers/       # pelanggan
│   │   ├── expenses/        # pengeluaran operasional
│   │   ├── reports/         # rekap harian/bulanan, laba (OWNER only)
│   │   ├── dashboard/       # statistik widget
│   │   └── export/          # export CSV/Excel
│   │       └── [modul]/
│   │           ├── controller.ts / routes.ts
│   │           ├── service.ts        # logika bisnis
│   │           ├── repository.ts     # akses DB (Prisma)
│   │           ├── dto.ts            # schema Zod input
│   │           ├── types.ts
│   │           └── middleware.ts      # guard khusus modul
│   ├── shared/               # utils, error, response envelope, helpers
│   ├── lib/gen/openapi.ts    # build spec dari Zod
│   └── app.ts                # root express app
```

Alur request: **Route → Middleware (Auth + RBAC + tenant scope) → Controller → Service (business) → Repository (DB)**

---

## 4. ERD (Database)

```mermaid
erDiagram
    User {
        uuid id PK
        string email UK
        string password_hash
        string full_name
        string role "OWNER | ADMIN | KASIR"
        datetime created_at
        datetime updated_at
    }

    Outlet {
        uuid id PK
        string name
        string address
        string phone
        string tax_id
        boolean is_active
        datetime created_at
    }

    UserOutlet {
        uuid user_id FK
        uuid outlet_id FK
        string role "OWNER | STAFF | KASIR"
    }

    Category {
        uuid id PK
        string name
        uuid outlet_id FK
    }

    Product {
        uuid id PK
        uuid category_id FK
        uuid outlet_id FK
        string sku
        string name
        decimal price
        decimal cost
        string image_url
        boolean is_active
        integer low_stock_threshold
    }

    Inventory {
        uuid id PK
        uuid outlet_id FK
        uuid product_id FK
        integer quantity
        integer reserved_quantity
        datetime updated_at
    }

    StockMutation {
        uuid id PK
        uuid product_id FK
        uuid outlet_id FK
        string type "IN | OUT | ADJUST"
        integer qty
        string reason
        uuid created_by FK
        datetime created_at
    }

    Customer {
        uuid id PK
        uuid outlet_id FK
        string name
        string phone
        string email
        int total_spent
    }

    Transaction {
        uuid id PK
        string invoice_number UK
        uuid outlet_id FK
        uuid user_id FK "kasir/operator"
        uuid customer_id FK
        integer subtotal
        integer discount
        integer total
        string status ["PENDING | PAID | VOID | REFUNDED"]
        datetime created_at
    }

    TransactionItem {
        uuid id PK
        uuid transaction_id FK
        uuid product_id FK
        integer quantity
        integer unit_price
        integer line_total
    }

    Payment {
        uuid id PK
        uuid transaction_id FK
        string method ["CASH | QRIS | TRANSFER | CARD"]
        integer amount
        datetime paid_at
    }

    Expense {
        uuid id PK
        uuid outlet_id FK
        uuid category_expense_id FK
        string description
        integer amount
        datetime occurred_at
    }

    ExpenseCategory {
        uuid id PK
        uuid outlet_id FK
        string name
    }

    User ||--o{ UserOutlet : "has"
    Outlet ||--o{ UserOutlet : "has"
    Outlet ||--o{ Product : "owns"
    Outlet ||--o{ Category : "owns"
    Category ||--o{ Product : "groups"
    Outlet ||--o{ Inventory : has
    Product ||--o{ Inventory : "stocked"
    Inventory ||--o{ StockMutation
    Outlet ||--o{ Customer
    Transaction ||--o{ TransactionItem : "contains"
    Product ||--o{ TransactionItem
    Transaction ||--o{ Payment
    Transaction }o--o| Customer
    Outlet ||--o{ Transaction
    Outlet ||--o{ Expense
    ExpenseCategory ||--o{ Expense

```

**Catatan skema:**
- `Inventory` per `(outlet_id, product_id)` unik — tiap cabang punya stok sendiri.
- `Transaction.status` untuk lifecycle POS (PENDING → PAID, atau VOID/REFUND).
- Harga produk bisa beda per outlet → simpan `price` per Product-outlet atau inser di Product dengan override di `OutletProductPrice`.

---

## 5. Peta Endpoint (v1)

> Setiap route di guard middleware: `authMiddleware` (JWT) → `roleGuard(...)` → `tenantScope` (suntik outletId).

### Auth
| Method | Path | Akses | Deskripsi |
|---|---|---|---|
| POST | `/api/v1/auth/login` | public | Login, return `access_token` + `refresh_token` |
| POST | `/api/v1/auth/refresh` | public | Refresh access token |
| POST | `/api/v1/auth/logout` | auth | Revoke refresh token |
| GET | `/api/v1/auth/me` | auth | Profil + daftar outlet yang dimiliki |

### Master Data (Owner)
| Method | Path | Akses | Deskripsi |
|---|---|---|---|
| CRUD | `/api/v1/outlets` | OWNER | Kelola cabang |
| CRUD | `/api/v1/users` | OWNER | Buat akun kasir/staff, assign outlet-role |
| CRUD | `/api/v1/categories` | OWNER/STAFF | Kategori produk |
| CRUD | `/api/v1/products` | OWNER/STAFF | Produk, SKU, harga, varian |
| GET/POST/PATCH | `/api/v1/inventory` | OWNER/STAFF/KASIR | Stok per outlet, adjust |
| CRUD | `/api/v1/expenses` | OWNER/STAFF | Pengeluaran operasional |

### POS (App Kasir)
| Method | Path | Akses | Deskripsi |
|---|---|---|---|
| POST | `/api/v1/transactions` | KASIR/STAFF | Buat transaksi (multi-item) |
| GET | `/api/v1/transactions` | KASIR/STAFF/OWNER | List transaksi (scope outlet) |
| GET | `/api/v1/transactions/:id` | KASIR/STAFF/OWNER | Detail + item + payments |
| POST | `/api/v1/transactions/:id/pay` | KASIR/STAFF | Set PAID + simpan payment |
| POST | `/api/v1/transactions/:id/void` | OWNER | Void/refund (alasan wajib) |
| GET | `/api/v1/products` | KASIR | List produk + stok saat checkout (haidoutlet) |
| GET | `/api/v1/inventory/:outletId/sync` | KASIR | Snapshot stok untuk lookup cepat |

### Pelanggan
| Method | Path | Akses | Deskripsi |
|---|---|---|---|
| CRUD | `/api/v1/customers` | KASIR/STAFF/OWNER | Pelanggan, riwayat transaksi |

### Dashboard & Reports (Owner)
| Method | Path | Akses | Deskripsi |
|---|---|---|---|
| GET | `/api/v1/dashboard` | OWNER | Widget: omset hari ini, transaksi, produk terlaris, stok rendah |
| GET | `/api/v1/reports/overview?from&to&outletId` | OWNER | Rekap laba, omset, expense |
| GET | `/api/v1/reports/products` | OWNER | Laporan per produk (Qty, margin) |
| GET | `/api/v1/reports/cashiers` | OWNER | Kinerja per kasir |
| GET | `/api/v1/reports/sales-by-day` | OWNER | Grafik penjualan per hari/bulan |
| GET | `/api/v1/reports/export` | OWNER | Export CSV/XLS |

---

## 6. Spesifikasi Response & Error

**Envelope standar (konsisten untuk kedua klien):**
```json
{
  "success": true,
  "message": "Transaction created",
  "data": { ... },
  "meta": { "page": 1, "per_page": 20, "total": 134 }
}
```

**Error envelope:**
```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Stok mencapai kuantitas diminta",
    "details": [{ "field": "quantity", "issue": "Max 5" }]
  }
}
```

Kode error ternormalisasi: `VALIDATION`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `INSUFFICIENT_STOCK`, `INVALID_CREDENTIALS`, `TENANT_MISMATCH`, `INVALID_STATUS_TRANSITION`.

---

## 7. Flowchart Auth & RBAC

```mermaid
flowchart TD
    A[Klien: Website / POS App] -->|Login input| B[POST /auth/login]
    B --> C{Validasi kredensial?}
    C -- No --> E[401 - INVALID_CREDENTIALS]
    C -- Yes --> F[Generate JWT access_token + refresh_token]
    F --> G[Susun payload token: sub, role, scope outlets]
    G --> H[Kirim token + data outlet ke pengguna]
    H --> I[Penyimpanan token di klien aman]
    I --> J[Request API v1 dengan Bearer token]
    J --> K{authMiddleware verifikasi JWT}
    K -- Invalid/expired --> L[401 - UNAUTHORIZED]
    K -- Valid --> M{roleGuard izinkan role}
    M -- Denied --> N[403 - FORBIDDEN]
    M -- Allowed --> O{tenantScope outletId valid?}
    N --> Z[Return error envelope]
    O --> P[Controller tangani]
    P --> Q[Service/bisnis]
    Q --> R[Repository + DB]
    R --> S[Response envelope sukses]
```

---

## 8. Flow Transaksi POS (Kasir)

```mermaid
sequenceDiagram
    participant POS as App Kasir
    participant API as Backend (Express)
    participant DB as PostgreSQL

    POS->>API: GET /products?search= (token KASIR)
    API->>DB: query product join inventory (outletId scope)
    DB-->>API: list produk + stok
    API-->>POS: data produk

    Note over POS,DB: Kasir input keranjang
    POS->>API: POST /transactions {items, customer?, discount}
    API->>DB: Lock stok (UPDATE inventory SET qty=qty-N)
    DB-->>API: stok terkurangi (reserved)
    API-->>POS: 201 {transaction_id, status:PENDING}

    POS->>API: POST /transactions/:id/pay {method, amount_received}
    API->>API: Hitung kembalian, validasi stok reserved
    API->>DB: UPDATE status=PAID + insert payment + decrease qty
    DB-->>API: ok
    API-->>POS: {status:PAID, change, invoice_number}
    API-->>Owner Dashboard: (real-time) transaction.completed
```

---

## 9. Flow Void/Refund

```mermaid
flowchart LR
    A[POST /transactions/:id/void - OWNER] --> B{Check status}
    B -->|PAID| C[Masukkan return alasan Wajib]
    B -->|Bukan PAID| E[Error INVALID_TRANSITION]
    C --> D[Restore stok ke inventory]
    D --> F[Set status VOIDED + catat alasan]
    F --> G[Emit event void - update laporan]
```

---

## 10. Flow Penyimpanan Stok (Dekrementasi)

Dipakai untuk keputusan "kurang dulu di pending vs langsung" — rekomendasi **reserve di PENDING, commit di PAID** agar tidak ganda jual.

```mermaid
flowchart TD
    A[Transaction PENDING dibuat] --> B[Reserve: reserved_quantity += N]
    C[User click PAY] --> D{validasi?}
    D --> E[commit: quantity -= N, reserved -= N]
    D -->|batal/limit waktu| F[Void pending: reserved -= N, no commit]
    D -->|timeout| H[Auto-void setelah TTL]
```

---

## 11. Implementasi Terstruktur (Roadmap)

| Fase | Isi | Deliverable |
|---|---|---|
| 1 | Scaffold monorepo `apps/server`, Prisma schema, migrasi, OpenAPI spec | DB schema + spec v1 |
| 2 | Auth + RBAC + tenant scope + user/outlet master | Frontend owner bisa login & kelola user/outlet |
| 3 | Master data: categories, products, inventory CRUD + seeding | Website owner (React) lanjut integrate |
| 4 | Transaction engine POS + stock reserve/commit + payments | POS code-basio buat terhubung |
| 5 | Customer, expenses, export | Transaksi + laporan dasar |
| 6 | Reports: overview, sales-by-day, cashier performance, export | Dashboard statistik |
| 7 | WebSocket push transaksi ke dashboard + auto-void TTL | Real-time bagus |
| 8 | Testing integration end-to-end, log/pemetaan, deployment | Stabil |

---

## 12. Non-Fungsional & Keamanan

- **DB index**: `transactions(outlet_id, created_at)`, `transaction_items(transaction_id)`, `inventory(outlet_id, product_id)` unique, `products(outlet_id, sku)`.
- **Rate limiting** di `/auth/login` & `/auth/refresh`.
- **JWT secret di vault** (env), password di-hash argon2/bcrypt, `token_blacklist` untuk refresh revoked.
- **Idempotency** untuk `POST /transactions` (field `idempotency_key` header) agar kasir tidak ganda di network retry.
- **Paginated** semua list endpoint (cursor/offset).
- **Soft delete** untuk master data (produk/kategori) agar laporan historis konsisten.

---

## 13. Catatan Integrasi dengan Website / POS

- **OpenAPI spec** (dari Zod) di-commit ke repo ini lalu diturunkan jadi TS types untuk masing-masing klien.
- Akses token dibatasi scope: app kasir tidak bisa memanggil `/reports` — dipaksa oleh `roleGuard`.
- Setiap modul bebas berkembang; repositori dump bisa dipecah bila traffic menjalarnya.

---

## 14. Panduan UI Kasir (Selaras dengan Backend)

Dokumen ini memandu desain aplikasi **App Kasir** agar selalu selaras dengan kontrak API backend. Prinsip utama: **UI hanyalah view dari state API; setiap aksi transaksi harus merepresentasikan status yang dikelola backend.**

### 14.1 Pemetaan Layar → Endpoint

| Layar / Flow UI | Endpoint dikonsumsi |
|---|---|
| Splash / Login | `POST /auth/login`, `GET /auth/me` |
| Pilih Outlet (bila user multi-outlet) | `GET /auth/me` → daftar dari `scope.outlets` |
| Daftar produk & stok | `GET /products?search=`, `GET /inventory/:outletId/sync` |
| Keranjang (cart) | **local state** — belum kena API |
| Checkout | `POST /transactions` (bawa `idempotency_key`) |
| Modal Pembayaran | `POST /transactions/:id/pay` |
| Struk / Receipt | data dari respons `POST .../pay` (dirender lokal) |
| History transaksi | `GET /transactions?page=&status=` |
| Detail transaksi | `GET /transactions/:id` |

### 14.2 Alur Checkout (Ikuti Lifecycle Transaksi)

```mermaid
flowchart TD
    A[Kasir pilih produk] --> B[Keranjang lokal]
    B --> C[Kasir klik Bayar]
    C --> D[POST /transactions]
    D --> E{Server terima?}
    E -- No --> F[Error envelope - tampilkan kode]
    E -- Yes --> G[status PENDING, stok RESERVED]
    G --> H[Kasir pilih metode bayar + nominal]
    H --> I[POST /transactions/id/pay]
    I --> J{Pay sukses?}
    J -- No --> K[Error: kembalikan ke modal bayar]
    J -- Yes --> L[status PAID, stok ter-commit, inv# diterbitkan]
    L --> M[Tampilkan struk & kembalian]
```

**Aturan wajib:**

1. **Backend itu "source of truth" total.** UI menghitung subtotal hanya untuk preview; angka final selalu & dihitung ulang server. Jangan hardcode angka total di UI.
2. **Jangan tandai sukses sebelum respons `PAID`.** Bila server gagal, jangan tampilkan struk sukses — kembalikan ke state modal pembayaran.
3. **Wajib kirim `idempotency_key`** (UUID) pada `POST /transactions` (dan `pay`) agar auto-retry dari kasir tak membuat transaksi ganda.
4. **Kasir tak punya menu** laporan, laba, master data — hanya POS + history + logout.
5. **Tidak ada fitur Bills/tagihan tertunda.** Pembayaran adalah prasyarat pesanan diproses: setiap `POST /transactions` harus langsung diikuti `POST /transactions/:id/pay` dalam satu sesi checkout. UI tidak menyediakan "simpan sebagai bill" (parkir order belum dibayar), halaman Bills, maupun alur bayar-nanti.

### 14.3 Auth & RBAC di UI

- Simpan `access_token` + `refresh_token` di secure storage (Keychain/Keystore), bukan AsyncStorage biasa.
- Tentukan menu berdasarkan role dari `GET /auth/me`: role `KASIR` → menu POS saja & scope outlet miliknya; `OWNER` → bisa pilih outlet + akses penuh.
- Interceptor HTTP: bila `401`, panggil `POST /auth/refresh` → retry request 1x → bila gagal logout.
- Tampilkan **label outlet aktif** di header, karena setiap request transaksi mengikuti `outletId` milik token.

### 14.4 Mapping Error → Aksi UI

| `error.code` | Aksi UI |
|---|---|
| `401 UNAUTHORIZED` | Refresh token otomatis → retry 1x → logout |
| `403 FORBIDDEN` | Sembunyikan menu/aksi, toast peringatan |
| `404 NOT_FOUND` | Data terhapus/open outlet tidak aktif; refresh list |
| `VALIDATION` | Bind error ke field form terkait (via Zod-shared types) |
| `INSUFFICIENT_STOCK` | Tampilkan sisa stok, blokir add-to-cart item tsb |
| `CONFLICT` | Informasi duplikat (SKU) |
| `INVALID_STATUS_TRANSITION` | Peringatan "transaksi tidak dapat diproses lagi" |

### 14.5 State Machine UI untuk Transaksi POS

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Choosing : buka POS
    Choosing --> Cart : tambah item
    Cart --> Pending : POST /transactions
    Pending --> Paying : user pilih bayar
    Paying --> Paid : POST /transactions/id/pay
    Paid --> Printed : tampilkan struk
    Printed --> Idle
    Pending --> Cart : auto-void (TTL) / batal
```

> Server adalah penerbit status: `PENDING`, `PAID`, `VOIDED`, `REFUNDED`. UI **tidak boleh** menebak status; hanya refleksi dari respons.

### 14.6 Konvensi Data untuk UI

- **Harga/uang**: integer sen (`total: 15000`). UI konversi ke `Rp15.000` via formatter — jangan `float`.
- **Waktu**: ISO-8601 UTC dari API; render lokal via library date-fns/timezone — jangan split string.
- **Pagination**: baca `meta.page`, `meta.total`; infinite scroll memakai `?cursor`.
- **Diskon**: nilai disimpan utuh; server menentukan biaya akhir; UI beri input, jangan potong sendiri.
- **Struktur cart**: setiap item `{ product_id, variant_id?, qty, unit_price }` sesuai DTO — jangan kirim field tak dikenal.

### 14.7 Acceptance Criteria (kasir)

1. Login & pilih outlet → masuk POS dengan benar (scope sesuai outlet).
2. Checkout: total sesuai (client preview), kirim ke server benar.
3. Bayar sukses → status jadi PAID → struk final dengan kembalian benar.
4. Outlet A tidak menampilkan data outlet B (tenant scope).
5. Retry `POST /transactions` dengan idempotency_key sama → **tidak ganda**.
6. Kasir tidak melihat menu laporan/master.
7. Offline/network gagal: UI menampilkan error envelope ramah, tidak crash.
