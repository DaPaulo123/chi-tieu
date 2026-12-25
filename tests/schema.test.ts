import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/categories";

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const TX = "10000000-0000-4000-8000-000000000001";
const schema = readFileSync(new URL("../supabase/schema.sql", import.meta.url), "utf8");

let db: PGlite;

/** Chạy một câu lệnh dưới danh nghĩa một người dùng, giống cách Supabase làm. */
async function as(user: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return tx.query<Record<string, unknown>>(sql, params);
  });
}

beforeAll(async () => {
  db = new PGlite();
  // Phần tối thiểu mà Supabase có sẵn.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${A}'), ('${B}');
  `);
  await db.exec(schema);
  await as(A, `insert into transactions (id, type, amount, category, note, occurred_on) values
    ('${TX}', 'expense', 45000, 'food', 'Ăn phở', '2026-12-25'),
    (gen_random_uuid(), 'expense', 30000, 'food', 'Cà phê', '2026-12-25'),
    (gen_random_uuid(), 'income', 15000000, 'salary', '', '2026-12-25')`);
  await as(A, "insert into budgets (month, amount) values ('2026-12-01', 5000000)");
  await db.exec(schema); // chạy lại lần hai: không lỗi, không mất dữ liệu
});

describe("schema.sql", () => {
  it("tự gán chủ sở hữu và cộng tổng theo ngày", async () => {
    const { rows } = await as(A, "select type, category, total from daily_totals order by type");
    expect(rows).toEqual([
      { type: "expense", category: "food", total: 75_000 },
      { type: "income", category: "salary", total: 15_000_000 },
    ]);
  });

  it("nhận mọi danh mục khai báo trong app", async () => {
    for (const [type, list] of Object.entries(CATEGORIES)) {
      for (const { id } of list) {
        await as(B, "insert into transactions (type, amount, category, occurred_on) values ($1, 1, $2, '2026-01-01')", [type, id]);
      }
    }
  });

  it.each([
    ["số tiền bằng 0", "'expense', 0, 'food'"],
    ["danh mục không hợp loại", "'income', 1000, 'food'"],
    ["loại lạ", "'transfer', 1000, 'other'"],
  ])("từ chối %s", async (_, values) => {
    await expect(
      as(A, `insert into transactions (type, amount, category, occurred_on) values (${values}, '2026-12-25')`),
    ).rejects.toThrow(/check constraint/);
  });
});

describe("RLS", () => {
  it("B không đọc được dữ liệu của A, kể cả qua view", async () => {
    expect((await as(B, "select * from transactions where note = 'Ăn phở'")).rows).toEqual([]);
    expect((await as(B, "select * from daily_totals where occurred_on = '2026-12-25'")).rows).toEqual([]);
    expect((await as(B, "select * from budgets")).rows).toEqual([]);
  });
  it("B không sửa, xóa, ghi đè hay tạo thay A", async () => {
    expect((await as(B, `update transactions set amount = 1 where id = '${TX}'`)).affectedRows).toBe(0);
    expect((await as(B, `delete from transactions where id = '${TX}'`)).affectedRows).toBe(0);
    await expect(
      as(B, `insert into transactions (id, type, amount, category, occurred_on)
             values ('${TX}', 'expense', 1, 'food', '2026-12-25')
             on conflict (id) do update set amount = excluded.amount`),
    ).rejects.toThrow(/row-level security/);
    await expect(
      as(B, `insert into transactions (user_id, type, amount, category, occurred_on)
             values ('${A}', 'expense', 1, 'food', '2026-12-25')`),
    ).rejects.toThrow(/row-level security/);
    expect((await as(A, `select amount from transactions where id = '${TX}'`)).rows).toEqual([{ amount: 45_000 }]);
  });
  it("chưa đăng nhập thì không chạm được bảng nào", async () => {
    for (const table of ["transactions", "budgets", "daily_totals"]) {
      await expect(as(null, `select * from ${table}`)).rejects.toThrow(/permission denied/);
    }
  });
});
