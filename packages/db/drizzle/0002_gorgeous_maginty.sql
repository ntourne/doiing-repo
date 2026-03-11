ALTER TABLE "agents" ALTER COLUMN "email" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ALTER COLUMN "password_hash" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "wallet_address" varchar(42);--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_wallet_address_unique" UNIQUE("wallet_address");