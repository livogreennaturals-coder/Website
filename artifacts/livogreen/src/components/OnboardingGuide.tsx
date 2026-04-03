/**
 * components/OnboardingGuide.tsx — First-Time User Onboarding Tooltips
 *
 * Shows a series of floating tooltips to guide new visitors through the website.
 * The guide only appears ONCE — after the user clicks through all steps,
 * a flag is saved in localStorage so it never shows again.
 *
 * Tooltip 1: Points to the Cart icon — explains the shopping cart.
 * Tooltip 2: Points to the "All Products" nav link — guides to the catalog.
 *
 * Style: Livogreen green and white theme with smooth fade-in animation.
 * Buttons: "Next" (advances to next step), "Got it" (closes the guide).
 */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const STORAGE_KEY = "livogreen_onboarding_done";

interface TooltipStep {
  targetId: string;
  title: string;
  message: string;
  placement: "bottom-left" | "bottom-right" | "bottom-center";
}

const STEPS: TooltipStep[] = [
  {
    targetId: "cart-icon-button",
    title: "🛒 Shopping Cart",
    message: "Yaha aapka shopping cart hai. Jo bhi aap select karenge, wo yaha dikhega.",
    placement: "bottom-left",
  },
  {
    targetId: "nav-all-products",
    title: "🌿 All Products",
    message: "Yaha click karke aap hamare saare Moringa aur Healthy snacks dekh sakte hain.",
    placement: "bottom-right",
  },
];

function getTargetRect(id: string): DOMRect | null {
  const el = document.getElementById(id);
  return el ? el.getBoundingClientRect() : null;
}

export function OnboardingGuide() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  const isLastStep = step === STEPS.length - 1;
  const currentStep = STEPS[step];

  useEffect(() => {
    const done = localStorage.getItem(STORAGE_KEY);
    if (!done) {
      // Small delay so DOM is ready and navbar is rendered
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    return () => window.removeEventListener("resize", updatePosition);
  }, [visible, step]);

  function updatePosition() {
    const rect = getTargetRect(STEPS[step].targetId);
    if (!rect) return;

    const placement = STEPS[step].placement;
    const top = rect.bottom + 12;
    let left = 0;

    if (placement === "bottom-right") {
      left = rect.left;
    } else if (placement === "bottom-left") {
      left = rect.right - 320;
    } else {
      left = rect.left + rect.width / 2 - 160;
    }

    // Clamp to viewport
    left = Math.max(12, Math.min(left, window.innerWidth - 332));
    setPosition({ top, left });
  }

  function handleNext() {
    if (isLastStep) {
      handleClose();
    } else {
      setStep((s) => s + 1);
    }
  }

  function handleClose() {
    setVisible(false);
    localStorage.setItem(STORAGE_KEY, "true");
  }

  if (!visible) return null;

  const rect = getTargetRect(currentStep.targetId);
  const arrowLeft =
    rect
      ? Math.min(
          Math.max(rect.left + rect.width / 2 - position.left - 8, 12),
          296
        )
      : 140;

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Dim overlay */}
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] bg-black/20 pointer-events-none"
          />

          {/* Highlight ring around target */}
          {rect && (
            <motion.div
              key={`ring-${step}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed",
                top: rect.top - 6,
                left: rect.left - 6,
                width: rect.width + 12,
                height: rect.height + 12,
                zIndex: 9999,
                borderRadius: "12px",
                border: "3px solid #2E7D32",
                boxShadow: "0 0 0 4px rgba(46,125,50,0.25)",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Tooltip card */}
          <motion.div
            key={`tooltip-${step}`}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              width: 320,
              zIndex: 10000,
            }}
            className="rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Arrow */}
            <div
              style={{
                position: "absolute",
                top: -8,
                left: arrowLeft,
                width: 16,
                height: 16,
                background: "#2E7D32",
                transform: "rotate(45deg)",
                borderRadius: "2px",
              }}
            />

            {/* Header */}
            <div className="bg-[#2E7D32] px-4 pt-4 pb-3 flex items-start justify-between gap-2">
              <div>
                <p className="text-white font-bold text-base leading-tight">{currentStep.title}</p>
                <p className="text-[10px] text-green-200 mt-0.5 font-medium">
                  Step {step + 1} of {STEPS.length}
                </p>
              </div>
              <button
                onClick={handleClose}
                className="text-green-200 hover:text-white mt-0.5 flex-shrink-0 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="bg-white px-4 py-4">
              <p className="text-gray-700 text-sm leading-relaxed">{currentStep.message}</p>

              {/* Progress dots */}
              <div className="flex items-center gap-1.5 mt-3 mb-4">
                {STEPS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === step ? "w-5 bg-[#2E7D32]" : "w-1.5 bg-gray-200"
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-3">
                <button
                  onClick={handleClose}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Skip tour
                </button>
                <button
                  onClick={handleNext}
                  className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white text-sm font-semibold px-5 py-2 rounded-full transition-colors shadow-sm"
                >
                  {isLastStep ? "Got it ✓" : "Next →"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
