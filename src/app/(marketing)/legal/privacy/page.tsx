import type { Metadata } from "next";
import { LegalPage } from "@/components/sections/legal-page";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "Draft privacy policy for layout review.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      summary="What personal data the service will collect, why, and how long it is kept."
      sections={[
        {
          heading: "Who controls your data",
          body: (
            <p>
              [Company legal name], [registered address], is the data controller.
              Contact: [privacy contact email].
            </p>
          ),
        },
        {
          heading: "Data we collect",
          body: (
            <ul className="list-disc space-y-1.5 pl-5">
              <li>Account data: name, email address, password hash, phone if given.</li>
              <li>Order data: items, amounts, delivery address, order status.</li>
              <li>Support data: ticket messages and any attachment you upload.</li>
              <li>Technical data: page events with a shortened IP address, only with consent.</li>
            </ul>
          ),
        },
        {
          heading: "Why we use it",
          body: (
            <p>
              To create and secure your account, take payment, deliver an order,
              handle support and safety reports, and meet tax and consumer law.
              Marketing email is sent only with opt-in consent.
            </p>
          ),
        },
        {
          heading: "Payment data",
          body: (
            <p>
              Card details are entered on the payment provider&apos;s hosted page.
              They are not stored by this service.
            </p>
          ),
        },
        {
          heading: "How long we keep it",
          body: (
            <p>
              Orders are kept for [retention period] to meet tax law. Support
              tickets are kept for [retention period]. Analytics events are kept
              for 13 months. Exact periods are set by the business.
            </p>
          ),
        },
        {
          heading: "Your rights",
          body: (
            <p>
              You can request access, correction, export or deletion of your data.
              Write to [privacy contact email]. Some records must be kept for legal
              reasons.
            </p>
          ),
        },
        {
          heading: "Cookies",
          body: (
            <p>
              Essential cookies keep you signed in and protect forms. Analytics and
              marketing cookies are off until you accept them in the consent
              banner.
            </p>
          ),
        },
        {
          heading: "Complaints",
          body: (
            <p>
              You may complain to [supervisory authority name]. We ask that you
              contact us first so we can try to resolve the issue.
            </p>
          ),
        },
      ]}
    />
  );
}
