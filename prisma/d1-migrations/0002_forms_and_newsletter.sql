CREATE TABLE "FormSubmission" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "kind" TEXT NOT NULL,
  "topic" TEXT,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "message" TEXT NOT NULL,
  "consentAt" DATETIME NOT NULL,
  "ipHash" TEXT NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" TEXT NOT NULL DEFAULT 'NEW'
);

CREATE INDEX "FormSubmission_kind_createdAt_idx" ON "FormSubmission"("kind", "createdAt");
CREATE INDEX "FormSubmission_ipHash_createdAt_idx" ON "FormSubmission"("ipHash", "createdAt");

CREATE TABLE "NewsletterSubscriber" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL,
  "consentAt" DATETIME NOT NULL,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "unsubscribedAt" DATETIME,
  "ipHash" TEXT NOT NULL
);

CREATE UNIQUE INDEX "NewsletterSubscriber_email_key" ON "NewsletterSubscriber"("email");
CREATE INDEX "NewsletterSubscriber_createdAt_idx" ON "NewsletterSubscriber"("createdAt");
CREATE INDEX "NewsletterSubscriber_ipHash_createdAt_idx" ON "NewsletterSubscriber"("ipHash", "createdAt");
