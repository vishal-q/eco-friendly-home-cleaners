-- Additive CMS migration. No existing table or row is dropped or reset.

-- Extend existing content models with nullable/defaulted columns only.
ALTER TABLE "content_pages" ADD COLUMN "summary" TEXT;
ALTER TABLE "content_pages" ADD COLUMN "heroImageUrl" TEXT;
ALTER TABLE "content_pages" ADD COLUMN "seoTitle" TEXT;
ALTER TABLE "content_pages" ADD COLUMN "seoDescription" TEXT;
ALTER TABLE "content_pages" ADD COLUMN "content" TEXT;
ALTER TABLE "content_pages" ADD COLUMN "publishedAt" DATETIME;
ALTER TABLE "faqs" ADD COLUMN "category" TEXT;

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "content" TEXT NOT NULL,
    "featuredImageUrl" TEXT,
    "authorName" TEXT NOT NULL,
    "category" TEXT,
    "tags" TEXT,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "publishedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "blog_posts_slug_key" ON "blog_posts"("slug");
CREATE INDEX "blog_posts_status_publishedAt_idx" ON "blog_posts"("status", "publishedAt");

-- CreateTable
CREATE TABLE "job_openings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "qualifications" TEXT,
    "skills" TEXT,
    "employmentType" TEXT NOT NULL DEFAULT 'FULL_TIME',
    "location" TEXT NOT NULL,
    "applicationDeadline" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "job_openings_slug_key" ON "job_openings"("slug");
CREATE INDEX "job_openings_status_createdAt_idx" ON "job_openings"("status", "createdAt");

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "kind" TEXT NOT NULL DEFAULT 'IMAGE',
    "altText" TEXT,
    "data" BLOB NOT NULL,
    "uploadedById" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "media_assets_kind_createdAt_idx" ON "media_assets"("kind", "createdAt");

-- CreateTable
CREATE TABLE "job_applications" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "jobId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "coverLetter" TEXT,
    "resumeId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "job_applications_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "job_openings" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "job_applications_resumeId_fkey" FOREIGN KEY ("resumeId") REFERENCES "media_assets" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE INDEX "job_applications_jobId_status_idx" ON "job_applications"("jobId", "status");
CREATE INDEX "job_applications_status_createdAt_idx" ON "job_applications"("status", "createdAt");

-- CreateTable
CREATE TABLE "contact_enquiries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'NEW',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "contact_enquiries_status_createdAt_idx" ON "contact_enquiries"("status", "createdAt");

-- CreateTable
CREATE TABLE "client_partners" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'CLIENT',
    "category" TEXT,
    "description" TEXT,
    "partnershipDetails" TEXT,
    "logoUrl" TEXT,
    "websiteUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "client_partners_type_isActive_sortOrder_idx" ON "client_partners"("type", "isActive", "sortOrder");

-- CreateTable
CREATE TABLE "testimonials" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerName" TEXT NOT NULL,
    "customerRole" TEXT,
    "avatarUrl" TEXT,
    "rating" INTEGER NOT NULL DEFAULT 5,
    "content" TEXT NOT NULL,
    "relatedTo" TEXT,
    "reviewDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE INDEX "testimonials_status_isPublished_idx" ON "testimonials"("status", "isPublished");

-- CreateTable
CREATE TABLE "legal_documents" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "body" TEXT NOT NULL,
    "seoTitle" TEXT,
    "seoDescription" TEXT,
    "lastUpdated" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
CREATE UNIQUE INDEX "legal_documents_slug_key" ON "legal_documents"("slug");

-- Add the Editor role if it is not present. Existing roles are left untouched.
INSERT OR IGNORE INTO "roles" ("id", "name", "description", "createdAt", "updatedAt")
VALUES ('role_editor_cms', 'EDITOR', 'Website content editor', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

-- Seed default FAQs and legal documents. INSERT OR IGNORE keeps existing rows.
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_1','How do I prepare a refill?','Fill the bottle to the marked line with water, add one pod, and wait for the time printed on the label. Replace the trigger and it is ready. The QR page for your batch repeats the same steps.','Products and preparation','en-GB',1,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_2','What kind of water should I use?','The label for your product will state the water type. Follow the printed instruction when the product ships.','Products and preparation','en-GB',2,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_3','How many times can I reuse the bottle?','The bottle is designed for repeated refills. The care note on the label gives the rinse and replacement guidance.','Products and preparation','en-GB',3,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_4','Which surfaces is each product for?','Each product page lists its intended use. Do not use a product on a surface that is not listed.','Products and preparation','en-GB',4,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_5','Can I get refills on a schedule?','Yes. Subscriptions let you choose a planned refill interval from your account.','Orders, refills and subscriptions','en-GB',5,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_6','Can I pause or skip a delivery?','Yes. Pause, skip and cancel controls are available from your account area.','Orders, refills and subscriptions','en-GB',6,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_7','How long does delivery take?','Delivery times and costs are set by the fulfilment partner and shown before payment.','Orders, refills and subscriptions','en-GB',7,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_8','Where can I find the ingredients?','The full list is published after the formulation and label are approved. See the ingredients and safety page for our disclosure policy.','Safety and support','en-GB',8,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "faqs" ("id","question","answer","category","locale","sortOrder","isPublished","createdAt","updatedAt") VALUES ('faq_seed_9','How do I report a problem with a product?','Contact support with the product name, the batch code from the label and what happened. Safety reports are flagged for the quality team.','Safety and support','en-GB',9,1,CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "legal_documents" ("id","slug","title","summary","body","seoTitle","seoDescription","lastUpdated","status","createdAt","updatedAt") VALUES ('legal_seed_privacy','privacy','Privacy policy','What personal data the service collects, why, and how long it is kept.','## Who controls your data
[Company legal name], [registered address], is the data controller. Contact: [privacy contact email].

## Data we collect
- Account data: name, email address, password hash, phone if given.
- Order data: items, amounts, delivery address, order status.
- Support data: ticket messages and any attachment you upload.
- Technical data: page events with a shortened IP address, only with consent.

## Why we use it
To create and secure your account, take payment, deliver an order, handle support and safety reports, and meet tax and consumer law. Marketing email is sent only with opt-in consent.

## Payment data
Card details are entered on the payment provider''s hosted page. They are not stored by this service.

## How long we keep it
Orders are kept for [retention period] to meet tax law. Support tickets are kept for [retention period]. Analytics events are kept for 13 months. Exact periods are set by the business.

## Your rights
You can request access, correction, export or deletion of your data. Write to [privacy contact email]. Some records must be kept for legal reasons.

## Cookies
Essential cookies keep you signed in and protect forms. Analytics and marketing cookies are off until you accept them in the consent banner.

## Complaints
You may complain to [supervisory authority name]. We ask that you contact us first so we can try to resolve the issue.','Privacy policy','How Renvyora collects, uses and protects personal data.',CURRENT_TIMESTAMP,'PUBLISHED',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
INSERT OR IGNORE INTO "legal_documents" ("id","slug","title","summary","body","seoTitle","seoDescription","lastUpdated","status","createdAt","updatedAt") VALUES ('legal_seed_terms','terms','Terms of service','The rules for buying, paying for and using a Renvyora product.','## Who we are
These terms are between you and [Company legal name], trading as [trading name], registered in [country].

## Website use
You agree to use this website only for lawful purposes and not to interfere with its operation or security.

## Orders
An order is an offer to buy. The contract forms when we confirm the order by email. We may decline an order if an item is unavailable or a price error is obvious.

## Prices and payment
Prices are shown in [currency] and include [tax treatment]. Delivery is charged separately and is shown before payment. Payment is taken on the hosted payment page of our provider.

## Delivery
Delivery times are estimates. Risk passes on delivery. Report a missing or damaged parcel within [number] days.

## Subscriptions
A subscription renews at the chosen interval until you pause, skip or cancel. You can change or cancel from your account before the next charge. No minimum term applies.

## Right to cancel
Consumer cancellation rights and any exclusions, such as opened refill packs, are set by [consumer law]. The approved wording is required before launch.

## Product use
Use each product only as the approved label instructs. Do not mix products. Keep them out of reach of children and pets.

## Liability
Liability is limited as allowed by [applicable law]. Nothing in these terms limits liability that cannot be limited by law.

## Governing law
These terms are governed by the law of [country].','Terms of service','Terms that apply when you use the Renvyora website and shop.',CURRENT_TIMESTAMP,'PUBLISHED',CURRENT_TIMESTAMP,CURRENT_TIMESTAMP);
