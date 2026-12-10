import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Mail, MessageCircle, Phone, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { buildMailtoUrl, buildTelUrl, buildWhatsAppUrl } from '../data/siteSettings';

export function FloatingContactWidget() {
  const { settings } = useSite();
  const [open, setOpen] = useState(false);

  if (!settings.showFloatingContactWidget) return null;

  const whatsappHref = buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage);
  const telHref = buildTelUrl(settings.phoneNumber);
  const mailtoHref = buildMailtoUrl(
    settings.email,
    `Enquiry — ${settings.brandName}`
  );

  if (!whatsappHref && !telHref && !mailtoHref) return null;

  return (
    <div className="relative flex flex-col items-end">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="menu"
            aria-label="Quick studio contact options"
            className="mb-2.5 w-60 bg-[#080808] text-white border border-white/20 shadow-xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-white/15 flex items-center justify-between">
              <div>
                <p className="font-editorial text-[11px] font-bold uppercase tracking-[0.2em]">
                  DIRECT CONTACT
                </p>
                <p className="text-[10px] text-white/60 mt-0.5 truncate">
                  {settings.brandName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close contact menu"
                className="w-7 h-7 flex items-center justify-center text-white/70 hover:text-white transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-white/10">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3.5 text-xs hover:bg-white/10 transition-colors"
                >
                  <span className="w-8 h-8 bg-[#25D366] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold uppercase tracking-[0.14em] text-[11px]">
                      WhatsApp
                    </p>
                    <p className="text-[10px] text-white/65 truncate">
                      {settings.whatsappNumber}
                    </p>
                  </div>
                </a>
              )}

              {telHref && (
                <a
                  href={telHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3.5 text-xs hover:bg-white/10 transition-colors"
                >
                  <span className="w-8 h-8 bg-white text-[#080808] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold uppercase tracking-[0.14em] text-[11px]">
                      Call Now
                    </p>
                    <p className="text-[10px] text-white/65 truncate">
                      {settings.phoneNumber}
                    </p>
                  </div>
                </a>
              )}

              {mailtoHref && (
                <a
                  href={mailtoHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-4 py-3.5 text-xs hover:bg-white/10 transition-colors"
                >
                  <span className="w-8 h-8 border border-white/30 text-white flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold uppercase tracking-[0.14em] text-[11px]">
                      Email Us
                    </p>
                    <p className="text-[10px] text-white/65 truncate">
                      {settings.email}
                    </p>
                  </div>
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Open direct contact options (WhatsApp, Call, Email)"
        className="group min-h-[48px] pl-3.5 pr-4 py-2.5 bg-[#080808] text-white border border-white/25 shadow-lg hover:bg-[#202020] transition-colors inline-flex items-center gap-2.5"
      >
        <span className="w-7 h-7 bg-[#25D366] text-white flex items-center justify-center shrink-0">
          {open ? <X className="w-4 h-4 bg-[#080808]" /> : <MessageCircle className="w-4 h-4" />}
        </span>
        <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] whitespace-nowrap">
          {open ? 'Close' : 'Contact Us'}
        </span>
      </button>
    </div>
  );
}
