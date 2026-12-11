import { useEffect, useState } from "react";
import { CheckCircle, Close } from "@/components/icons/nvidia";
import {
  SERVICES_DOSSIERS,
  type ServiceDossier,
} from "@/components/services/ServicesDossierData";

interface ScopeProposalModalProps {
  service: ServiceDossier | null;
  onClose: () => void;
}

export function ScopeProposalModal({
  service,
  onClose,
}: ScopeProposalModalProps) {
  const [selectedServiceId, setSelectedServiceId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [entityType, setEntityType] = useState("Financial Institution");
  const [jurisdiction, setJurisdiction] = useState("UAE Mainland");
  const [scopeNote, setScopeNote] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (service) {
      setSelectedServiceId(service.id);
      setSubmitted(false);
    }
  }, [service]);

  useEffect(() => {
    if (!service) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [service, onClose]);

  if (!service) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scope-proposal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#070E2E]/70 backdrop-blur-[3px]"
        onClick={onClose}
        aria-hidden
      />

      {/* Modal Card */}
      <div className="relative z-10 max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-[14px] border border-[#CBD5E1] bg-white shadow-[0_24px_60px_-15px_rgba(7,14,46,0.55)] scrollbar-y">
        {/* Royal-Navy Top Header */}
        <div className="relative bg-[#0C1440] px-6 py-5 text-white sm:px-8">
          <span
            style={{
              clipPath:
                "polygon(0 0, 100% 0, calc(100% - 10px) 100%, 0 100%)",
            }}
            className="absolute left-6 top-0 h-[8px] w-[72px] bg-[#F5B335] sm:left-8"
            aria-hidden
          />
          <div className="flex items-start justify-between gap-4 pt-2">
            <div>
              <p className="font-jakarta text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F5B335]">
                SCOPE PROPOSAL REQUEST
              </p>
              <h2
                id="scope-proposal-title"
                className="font-editorial mt-1 text-2xl font-semibold text-white"
              >
                Request a tailored scope
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[#CBD5E1] transition-colors hover:bg-white/10 hover:text-white"
            >
              <Close size={20} />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 sm:p-8">
          {submitted ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B335]/15 text-[#0C1440]">
                <CheckCircle size={26} className="text-[#F5B335]" />
              </div>
              <h3 className="font-editorial mt-4 text-2xl font-semibold text-[#0C1440]">
                Scope request received
              </h3>
              <p className="font-jakarta mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#475569]">
                Thank you, {name || "colleague"}. A senior practitioner will
                review your{" "}
                <span className="font-semibold text-[#0C1440]">
                  {SERVICES_DOSSIERS.find((s) => s.id === selectedServiceId)
                    ?.title ?? service.title}
                </span>{" "}
                request and respond within one business day.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 min-h-[44px] rounded-[4px] bg-[#0C1440] px-6 py-2.5 font-jakarta text-sm font-semibold text-white transition-colors hover:bg-[#1E2A68]"
              >
                Return to services
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="proposal-discipline"
                  className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                >
                  Discipline
                </label>
                <select
                  id="proposal-discipline"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full rounded-[6px] border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                >
                  {SERVICES_DOSSIERS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proposal-name"
                    className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                  >
                    Name
                  </label>
                  <input
                    id="proposal-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proposal-email"
                    className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                  >
                    Work Email
                  </label>
                  <input
                    id="proposal-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@institution.ae"
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="proposal-entity"
                    className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                  >
                    Entity Type
                  </label>
                  <select
                    id="proposal-entity"
                    value={entityType}
                    onChange={(e) => setEntityType(e.target.value)}
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                  >
                    <option value="Financial Institution">
                      Financial Institution
                    </option>
                    <option value="DNFBP">DNFBP</option>
                    <option value="VASP / Fintech">VASP / Fintech</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="proposal-jurisdiction"
                    className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                  >
                    Jurisdiction
                  </label>
                  <select
                    id="proposal-jurisdiction"
                    value={jurisdiction}
                    onChange={(e) => setJurisdiction(e.target.value)}
                    className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                  >
                    <option value="UAE Mainland">UAE Mainland</option>
                    <option value="DIFC">DIFC</option>
                    <option value="ADGM">ADGM</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="proposal-scope"
                  className="font-jakarta mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-[#1E2A68]"
                >
                  Brief Scope Note
                </label>
                <textarea
                  id="proposal-scope"
                  rows={3}
                  value={scopeNote}
                  onChange={(e) => setScopeNote(e.target.value)}
                  placeholder="Share your supervisory authority, timeline, or key objectives..."
                  className="w-full rounded-[6px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 font-jakarta text-sm text-[#0C1440] focus:border-[#1E2A68] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] w-full rounded-[4px] bg-[#F5B335] px-6 py-3 font-jakarta text-sm font-semibold text-[#0C1440] transition-colors hover:bg-[#E5A424]"
              >
                Submit scope request
              </button>
            </form>
          )}

          {/* Direct Contact Strip */}
          <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-center font-jakarta text-xs text-[#64748B]">
            info@mentamark.com · +971 56 181 9482 · SPC, Sharjah, UAE
          </div>
        </div>
      </div>
    </div>
  );
}
