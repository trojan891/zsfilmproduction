import { Link } from 'react-router-dom';
import { useSite } from '../context/SiteContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function PrivacyPolicyPage() {
  const { settings } = useSite();

  useDocumentMeta({
    title: 'Privacy Policy | ZSFilm Production',
    description: 'Privacy Policy and data protection standards for ZSFilm Production in Kolkata.',
  });

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-3">
          LEGAL DOCUMENTATION
        </p>
        <h1 className="font-editorial font-black uppercase text-4xl sm:text-5xl tracking-[-0.02em] mb-8 sm:mb-10">
          PRIVACY POLICY
        </h1>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-12 space-y-8 text-sm text-[var(--text-secondary)] leading-relaxed">
          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              1. Information Collected
            </h2>
            <p>
              When you submit a contact enquiry or model application to {settings.brandName}, we
              collect only the information you explicitly provide, such as your name, email address,
              phone number, city, experience summary, and consent confirmations.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              2. Private Applications &amp; Consent-First Publishing
            </h2>
            <p>
              Model applications and contact enquiries are stored privately and restricted to
              authorized studio administrators. Applicant information is never automatically
              published on the website. Public model profiles are created only after separate
              written consent is confirmed, and private contact details are never publicly exposed.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              3. Applicants Under 18
            </h2>
            <p>
              Applicants under the age of 18 must provide parent or legal guardian details and
              confirmed guardian authorization prior to submission.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              4. Google Maps Integration
            </h2>
            <p>
              Our studio location page integrates Google Maps features to help visitors locate our
              Regent Park, Kolkata address. Use of Google Maps features is subject to the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[var(--text-primary)] font-medium"
              >
                Google Maps/Google Earth Additional Terms of Service
              </a>{' '}
              and the{' '}
              <a
                href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[var(--text-primary)] font-medium"
              >
                Google Privacy Policy
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              5. Data Removal &amp; Studio Contact
            </h2>
            <p>
              To request updates or deletion of your enquiry or application records, please reach
              out through our{' '}
              <Link to="/contact" className="underline text-[var(--text-primary)] font-medium">
                Contact Page
              </Link>{' '}
              or visit {settings.address}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  const { settings } = useSite();

  useDocumentMeta({
    title: 'Terms & Conditions | ZSFilm Production',
    description: 'Terms and Conditions governing use of the ZSFilm Production website.',
  });

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--text-primary)] py-12 sm:py-16 lg:py-24">
      <div className="max-w-[860px] mx-auto px-4 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[var(--accent-kicker)] mb-3">
          LEGAL DOCUMENTATION
        </p>
        <h1 className="font-editorial font-black uppercase text-4xl sm:text-5xl tracking-[-0.02em] mb-8 sm:mb-10">
          TERMS &amp; CONDITIONS
        </h1>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 sm:p-12 space-y-8 text-sm text-[var(--text-secondary)] leading-relaxed">
          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              1. Studio Services &amp; Representations
            </h2>
            <p>
              {settings.brandName} operates as a modelling agency and portfolio studio located at{' '}
              {settings.address}. Submitting an application or booking a modelling portfolio does
              not constitute a guarantee of agency signing, casting selection, employment, or
              earnings.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              2. Demonstration Content Notice
            </h2>
            <p>
              Where marked as demonstration visuals or demonstration profiles, sample imagery is
              used strictly to illustrate editorial presentation until replaced with verified,
              consent-approved studio photography.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              3. Submitted Photography Rights
            </h2>
            <p>
              Applicants confirm that any photographs attached to a modelling application are
              submitted with full legal permission for internal agency review.
            </p>
          </section>

          <section>
            <h2 className="font-editorial text-lg font-bold uppercase text-[var(--text-primary)] mb-3">
              4. Third-Party Map Terms
            </h2>
            <p>
              Interactive maps displayed on this site are powered by Google Maps Platform and are
              governed by the{' '}
              <a
                href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-[var(--text-primary)] font-medium"
              >
                Google Maps End User Additional Terms of Service
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
