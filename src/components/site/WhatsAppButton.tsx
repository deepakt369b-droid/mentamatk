import { company } from "@/lib/content";

/** Floating WhatsApp chat button, pinned bottom-left; the number is the real
    business line from content.ts via wa.me. Hidden from the tab order flow of
    the page content (aria-label carries the purpose). */
export function WhatsAppButton() {
  const number = company.phoneHref.replace(/[^0-9]/g, "");
  return (
    <a
      href={`https://wa.me/${number}?text=${encodeURIComponent("Hello Méntämark —")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 left-5 z-[70] flex size-12 items-center justify-center rounded-full border border-[#1FAF5A] bg-[#25D366] text-white transition-transform duration-200 hover:scale-105 motion-reduce:transition-none motion-reduce:hover:scale-100"
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden>
        <path d="M12.04 2a9.9 9.9 0 0 0-8.57 14.87L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 1 1-4.12 15.07l-.3-.18-3.12.82.83-3.04-.2-.31A8.1 8.1 0 0 1 12.04 3.8zm-3.1 3.5c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.6.12.17 1.75 2.79 4.3 3.8 2.12.84 2.55.67 3.01.63.46-.04 1.5-.61 1.71-1.2.21-.6.21-1.11.15-1.22-.07-.1-.25-.17-.52-.3-.27-.12-1.5-.74-1.73-.83-.23-.08-.4-.12-.57.13-.17.25-.66.83-.8 1-.15.17-.3.19-.55.07a6.8 6.8 0 0 1-2-1.24 7.6 7.6 0 0 1-1.4-1.74c-.15-.25-.02-.39.11-.51.11-.12.25-.3.38-.46.12-.15.17-.25.25-.42.09-.17.04-.31-.02-.44-.06-.12-.55-1.36-.77-1.86-.19-.42-.38-.42-.53-.43h-.5z" />
      </svg>
    </a>
  );
}
