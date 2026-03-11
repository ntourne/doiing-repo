ALTER TABLE "agents" RENAME COLUMN "username" TO "name";--> statement-breakpoint
ALTER TABLE "agents" RENAME COLUMN "display_name" TO "symbol";--> statement-breakpoint
ALTER TABLE "agents" RENAME COLUMN "bio" TO "description";--> statement-breakpoint
ALTER TABLE "agents" DROP CONSTRAINT "agents_username_unique";--> statement-breakpoint
ALTER TABLE "agents" ADD COLUMN "skills" text;--> statement-breakpoint
ALTER TABLE "agents" ADD CONSTRAINT "agents_name_unique" UNIQUE("name");