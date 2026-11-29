-- Financial integrity migration.
-- Safe to re-run: tables, indexes, enum values, columns, and constraints are guarded.
-- Constraint creation intentionally fails if existing data violates a new invariant.

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'loan_officer';
ALTER TYPE loan_status ADD VALUE IF NOT EXISTS 'approved';

ALTER TABLE loan_applications
  ADD COLUMN IF NOT EXISTS application_no VARCHAR(30);

CREATE UNIQUE INDEX IF NOT EXISTS idx_loan_applications_application_no
  ON loan_applications(application_no)
  WHERE application_no IS NOT NULL;

CREATE TABLE IF NOT EXISTS idempotency_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(255) UNIQUE NOT NULL,
  user_id UUID REFERENCES users(id),
  endpoint VARCHAR(200) NOT NULL,
  request_hash VARCHAR(255) NOT NULL,
  response_status INTEGER,
  response_body JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT NOW() + INTERVAL '24 hours'
);

CREATE INDEX IF NOT EXISTS idx_idempotency_keys_key ON idempotency_keys(key);
CREATE INDEX IF NOT EXISTS idx_idempotency_keys_expires_at ON idempotency_keys(expires_at);

DO $migration$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'savings_balance_non_negative' AND conrelid = 'savings_accounts'::regclass) THEN
    ALTER TABLE savings_accounts ADD CONSTRAINT savings_balance_non_negative CHECK (balance >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'savings_txn_amount_positive' AND conrelid = 'savings_transactions'::regclass) THEN
    ALTER TABLE savings_transactions ADD CONSTRAINT savings_txn_amount_positive CHECK (amount > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'savings_txn_type_valid' AND conrelid = 'savings_transactions'::regclass) THEN
    ALTER TABLE savings_transactions ADD CONSTRAINT savings_txn_type_valid CHECK (type IN ('deposit', 'withdrawal', 'interest', 'fee', 'transfer_in', 'transfer_out'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'loans_principal_positive' AND conrelid = 'loans'::regclass) THEN
    ALTER TABLE loans ADD CONSTRAINT loans_principal_positive CHECK (principal > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'loans_interest_rate_non_negative' AND conrelid = 'loans'::regclass) THEN
    ALTER TABLE loans ADD CONSTRAINT loans_interest_rate_non_negative CHECK (interest_rate >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'loans_duration_positive' AND conrelid = 'loans'::regclass) THEN
    ALTER TABLE loans ADD CONSTRAINT loans_duration_positive CHECK (duration_months > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'loan_schedule_amounts_non_negative' AND conrelid = 'loan_schedules'::regclass) THEN
    ALTER TABLE loan_schedules ADD CONSTRAINT loan_schedule_amounts_non_negative CHECK (principal >= 0 AND interest >= 0 AND fees >= 0 AND total_due >= 0 AND paid_amount >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'loan_repayment_amount_positive' AND conrelid = 'loan_repayments'::regclass) THEN
    ALTER TABLE loan_repayments ADD CONSTRAINT loan_repayment_amount_positive CHECK (amount > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'journal_entry_balanced' AND conrelid = 'journal_entries'::regclass) THEN
    ALTER TABLE journal_entries ADD CONSTRAINT journal_entry_balanced CHECK (total_debit = total_credit);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'journal_line_amounts_non_negative' AND conrelid = 'journal_lines'::regclass) THEN
    ALTER TABLE journal_lines ADD CONSTRAINT journal_line_amounts_non_negative CHECK (debit >= 0 AND credit >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'journal_line_single_side' AND conrelid = 'journal_lines'::regclass) THEN
    ALTER TABLE journal_lines ADD CONSTRAINT journal_line_single_side CHECK ((debit > 0 AND credit = 0) OR (debit = 0 AND credit > 0) OR (debit = 0 AND credit = 0));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'contribution_amount_positive' AND conrelid = 'contributions'::regclass) THEN
    ALTER TABLE contributions ADD CONSTRAINT contribution_amount_positive CHECK (amount > 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'share_units_non_negative' AND conrelid = 'shares'::regclass) THEN
    ALTER TABLE shares ADD CONSTRAINT share_units_non_negative CHECK (total_units >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'penalty_amount_non_negative' AND conrelid = 'penalties'::regclass) THEN
    ALTER TABLE penalties ADD CONSTRAINT penalty_amount_non_negative CHECK (amount >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'payment_txn_amount_positive' AND conrelid = 'payment_transactions'::regclass) THEN
    ALTER TABLE payment_transactions ADD CONSTRAINT payment_txn_amount_positive CHECK (amount > 0);
  END IF;
END
$migration$;
