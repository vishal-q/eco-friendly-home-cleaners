import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal-page";

export const metadata: Metadata = {
  title: "Accessibility statement",
  description: "How this service aims to meet WCAG 2.2 AA.",
};

export default function AccessibilityPage() {
  return (
    <LegalPage
      title="Accessibility statement"
      summary="The accessibility target for this service and how to report a barrier."
      updated="Draft, December 2026"
      sections={[
        {
          heading: "Our target",
          body: (
            <p>
              This site aims to meet WCAG 2.2 level AA. The public pages, the
              preparation pages and the account area are the first priority,
              because they are used in the kitchen and on a phone.
            </p>
          ),
        },
        {
          heading: "What is in place",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Semantic landmarks, one main heading per page and ordered headings.</li>
              <li>Visible keyboard focus, a skip link and full keyboard operation.</li>
              <li>Labels on every form control and error messages announced to screen readers.</li>
              <li>Text contrast checked against 4.5:1, with larger type on the preparation page.</li>
              <li>Motion reduced when the operating system asks for it.</li>
            </ul>
          ),
        },
        {
          heading: "Known limits in this build",
          body: (
            <p>
              The interface has not yet had an independent audit, and no assistive
              technology testing with real users has been done. Both are planned
              before launch. Where content is missing, an empty state is shown
              instead of a disabled control.
            </p>
          ),
        },
        {
          heading: "Report a barrier",
          body: (
            <p>
              Tell us the page and what stopped you at [accessibility contact
              email]. We will reply within [number] working days once the mailbox
              is live.
            </p>
          ),
        },
      ]}
    />
  );
}
