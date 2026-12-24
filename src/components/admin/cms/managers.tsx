"use client";

import { ResourceManager } from "@/components/admin/cms/resource-manager";
import { MediaManager } from "@/components/admin/cms/media-manager";

type Permissions = { canPublish: boolean; canDelete: boolean };

export function BlogManager({ canPublish, canDelete }: Permissions) {
  return (
    <ResourceManager
      resource="blog"
      singular="Article"
      title="Blog articles"
      description="Create, edit, publish and unpublish articles."
      canPublish={canPublish}
      canDelete={canDelete}
      previewPath={(row) => `/blog/${row.slug}?preview=1`}
      publish={{
        isPublished: (row) => row.status === "PUBLISHED",
        on: { status: "PUBLISHED" },
        off: { status: "DRAFT" },
      }}
      defaults={{ status: "DRAFT" }}
      columns={[
        { key: "title", label: "Title" },
        { key: "category", label: "Category" },
        { key: "authorName", label: "Author" },
        { key: "status", label: "Status", format: "badge" },
        { key: "publishedAt", label: "Published", format: "date" },
      ]}
      fields={[
        { name: "title", label: "Title", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, hint: "lowercase-with-hyphens" },
        { name: "authorName", label: "Author name", type: "text", required: true },
        { name: "category", label: "Category", type: "text" },
        { name: "tags", label: "Tags", type: "text", hint: "Comma separated" },
        { name: "featuredImageUrl", label: "Featured image URL", type: "image", hint: "Use /api/v1/media/ID" },
        { name: "excerpt", label: "Excerpt", type: "textarea", rows: 2, full: true },
        { name: "content", label: "Content", type: "textarea", rows: 14, full: true, required: true, hint: "Plain text. Separate paragraphs with a blank line." },
        { name: "seoTitle", label: "SEO title", type: "text" },
        { name: "seoDescription", label: "SEO description", type: "text" },
      ]}
    />
  );
}

export function JobsManager({ canPublish, canDelete }: Permissions) {
  return (
    <ResourceManager
      resource="jobs"
      singular="Job"
      title="Job openings"
      description="Draft, open and close job listings."
      canPublish={canPublish}
      canDelete={canDelete}
      previewPath={(row) => `/careers/${row.slug}?preview=1`}
      publish={{
        isPublished: (row) => row.status === "OPEN",
        on: { status: "OPEN" },
        off: { status: "CLOSED" },
        label: "open",
      }}
      defaults={{ employmentType: "FULL_TIME" }}
      columns={[
        { key: "title", label: "Title" },
        { key: "department", label: "Department" },
        { key: "location", label: "Location" },
        { key: "applicationCount", label: "Applications" },
        { key: "status", label: "Status", format: "badge" },
        { key: "applicationDeadline", label: "Deadline", format: "date" },
      ]}
      fields={[
        { name: "title", label: "Job title", type: "text", required: true },
        { name: "slug", label: "Slug", type: "text", required: true, hint: "lowercase-with-hyphens" },
        { name: "department", label: "Department", type: "text", required: true },
        { name: "location", label: "Location", type: "text", required: true },
        {
          name: "employmentType",
          label: "Employment type",
          type: "select",
          options: [
            { value: "FULL_TIME", label: "Full time" },
            { value: "PART_TIME", label: "Part time" },
            { value: "CONTRACT", label: "Contract" },
            { value: "INTERNSHIP", label: "Internship" },
          ],
        },
        { name: "applicationDeadline", label: "Application deadline", type: "date" },
        { name: "description", label: "Job description", type: "textarea", rows: 5, full: true, required: true },
        { name: "qualifications", label: "Qualifications", type: "textarea", rows: 4, full: true },
        { name: "skills", label: "Skills and experience", type: "textarea", rows: 4, full: true },
      ]}
    />
  );
}

export function ApplicationsManager({ canDelete }: { canDelete: boolean }) {
  return (
    <ResourceManager
      resource="applications"
      singular="Application"
      title="Job applications"
      description="Review applications and track their status. Resume files are private."
      canPublish={false}
      canDelete={canDelete}
      readOnly
      hideCreate
      previewPath={(row) =>
        row.hasResume ? `/api/v1/admin/cms/resume/${row.id}` : "/admin/cms/careers"
      }
      defaults={{ status: "NEW" }}
      columns={[
        { key: "fullName", label: "Applicant" },
        { key: "email", label: "Email" },
        { key: "jobTitle", label: "Role" },
        { key: "status", label: "Status", format: "badge" },
        { key: "createdAt", label: "Applied", format: "date" },
      ]}
      fields={[
        {
          name: "status",
          label: "Application status",
          type: "select",
          options: [
            { value: "NEW", label: "New" },
            { value: "REVIEWING", label: "Reviewing" },
            { value: "SHORTLISTED", label: "Shortlisted" },
            { value: "REJECTED", label: "Rejected" },
            { value: "HIRED", label: "Hired" },
          ],
        },
      ]}
    />
  );
}

export function EnquiriesManager({ canDelete }: { canDelete: boolean }) {
  return (
    <ResourceManager
      resource="enquiries"
      singular="Enquiry"
      title="Contact enquiries"
      description="Messages sent through the public contact form."
      canPublish={false}
      canDelete={canDelete}
      readOnly
      hideCreate
      defaults={{ status: "NEW" }}
      columns={[
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Phone" },
        { key: "subject", label: "Subject" },
        { key: "message", label: "Message" },
        { key: "status", label: "Status", format: "badge" },
        { key: "createdAt", label: "Received", format: "date" },
      ]}
      fields={[
        { name: "status", label: "Enquiry status", type: "select", options: [
          { value: "NEW", label: "New" },
          { value: "IN_PROGRESS", label: "In progress" },
          { value: "RESOLVED", label: "Resolved" },
          { value: "ARCHIVED", label: "Archived" },
        ] },
        
      ]}
    />
  );
}

export function ClientsManager({ canDelete }: { canDelete: boolean }) {
  return (
    <ResourceManager
      resource="clients"
      singular="Client or partner"
      title="Clients and partners"
      description="Logos, descriptions, categories and display order. Use the arrows to reorder."
      canPublish={false}
      canDelete={canDelete}
      reorderKey="sortOrder"
      defaults={{ type: "CLIENT", isActive: true, sortOrder: "0" }}
      columns={[
        { key: "logoUrl", label: "Logo", format: "image" },
        { key: "name", label: "Name" },
        { key: "type", label: "Type", format: "badge" },
        { key: "category", label: "Category" },
        { key: "sortOrder", label: "Order" },
        { key: "isActive", label: "Active", format: "bool" },
      ]}
      fields={[
        { name: "name", label: "Company name", type: "text", required: true },
        {
          name: "type",
          label: "Type",
          type: "select",
          options: [
            { value: "CLIENT", label: "Client" },
            { value: "PARTNER", label: "Partner" },
          ],
        },
        { name: "category", label: "Category", type: "text" },
        { name: "logoUrl", label: "Logo URL", type: "image", hint: "Use /api/v1/media/ID" },
        { name: "websiteUrl", label: "Website URL", type: "text", hint: "https://..." },
        { name: "sortOrder", label: "Display order", type: "number" },
        { name: "description", label: "Description", type: "textarea", rows: 3, full: true },
        { name: "partnershipDetails", label: "Partnership details", type: "textarea", rows: 3, full: true },
        { name: "isActive", label: "Show on the public website", type: "checkbox", full: true },
      ]}
    />
  );
}

export function TestimonialsManager({ canPublish, canDelete }: Permissions) {
  return (
    <ResourceManager
      resource="testimonials"
      singular="Testimonial"
      title="Testimonials and reviews"
      description="Reviews stay private until a Super Admin approves and publishes them."
      canPublish={canPublish}
      canDelete={canDelete}
      publish={{
        isPublished: (row) => row.status === "APPROVED" && row.isPublished === true,
        on: { status: "APPROVED", isPublished: true },
        off: { status: "PENDING", isPublished: false },
      }}
      defaults={{ rating: "5", status: "PENDING" }}
      columns={[
        { key: "customerName", label: "Customer" },
        { key: "rating", label: "Rating", format: "rating" },
        { key: "relatedTo", label: "Related to" },
        { key: "isFeatured", label: "Featured", format: "bool" },
        { key: "status", label: "Approval", format: "badge" },
        { key: "isPublished", label: "Published", format: "bool" },
      ]}
      fields={[
        { name: "customerName", label: "Customer name", type: "text", required: true },
        { name: "customerRole", label: "Customer role or company", type: "text" },
        { name: "avatarUrl", label: "Photo or avatar URL", type: "image" },
        { name: "rating", label: "Rating (1 to 5)", type: "rating", required: true },
        { name: "relatedTo", label: "Related product or service", type: "text" },
        { name: "reviewDate", label: "Review date", type: "date" },
        { name: "content", label: "Review content", type: "textarea", rows: 4, full: true, required: true },
        {
          name: "status",
          label: "Approval status",
          type: "select",
          options: [
            { value: "PENDING", label: "Pending" },
            { value: "APPROVED", label: "Approved" },
            { value: "REJECTED", label: "Rejected" },
          ],
        },
        { name: "isFeatured", label: "Feature on the homepage", type: "checkbox" },
      ]}
    />
  );
}

export function FaqsManager({ canPublish, canDelete }: Permissions) {
  return (
    <ResourceManager
      resource="faqs"
      singular="FAQ"
      title="FAQs"
      description="Questions, answers, categories and display order. Use the arrows to reorder."
      canPublish={canPublish}
      canDelete={canDelete}
      reorderKey="sortOrder"
      publish={{
        isPublished: (row) => row.isPublished === true,
        on: { isPublished: true },
        off: { isPublished: false },
      }}
      defaults={{ sortOrder: "0" }}
      columns={[
        { key: "question", label: "Question" },
        { key: "category", label: "Category" },
        { key: "sortOrder", label: "Order" },
        { key: "isPublished", label: "Published", format: "bool" },
      ]}
      fields={[
        { name: "question", label: "Question", type: "text", required: true, full: true },
        { name: "answer", label: "Answer", type: "textarea", rows: 4, full: true, required: true },
        { name: "category", label: "Category", type: "text", hint: "Groups FAQs on the public page" },
        { name: "sortOrder", label: "Display order", type: "number" },
      ]}
    />
  );
}

export function CmsMediaManager({ canUpload, canDelete }: { canUpload: boolean; canDelete: boolean }) {
  return <MediaManager canUpload={canUpload} canDelete={canDelete} />;
}
