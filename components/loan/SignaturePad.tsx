"use client";

import { useRef, useCallback } from "react";
import SignatureCanvas from "react-signature-canvas";
import { FaPencilAlt, FaUndo, FaCheck, FaPen, FaMousePointer } from "react-icons/fa";

export type SignatureType = "draw" | "typed" | "checkbox";

interface SignaturePadProps {
  signatureType: SignatureType;
  onTypeChange: (type: SignatureType) => void;
  typedName: string;
  onTypedNameChange: (val: string) => void;
  onDrawnDataChange: (dataUrl: string | null) => void;
  disabled?: boolean;
}

export default function SignaturePad({
  signatureType,
  onTypeChange,
  typedName,
  onTypedNameChange,
  onDrawnDataChange,
  disabled,
}: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null);

  const handleClear = useCallback(() => {
    sigRef.current?.clear();
    onDrawnDataChange(null);
  }, [onDrawnDataChange]);

  const handleEndStroke = useCallback(() => {
    if (sigRef.current && !sigRef.current.isEmpty()) {
      onDrawnDataChange(sigRef.current.toDataURL());
    } else {
      onDrawnDataChange(null);
    }
  }, [onDrawnDataChange]);

  const options = [
    { value: "draw" as const, label: "Draw", icon: FaPencilAlt, desc: "Use mouse or finger to sign" },
    { value: "typed" as const, label: "Type", icon: FaPen, desc: "Type your full name" },
    { value: "checkbox" as const, label: "Checkbox", icon: FaMousePointer, desc: "Click to confirm agreement" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = signatureType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              disabled={disabled}
              onClick={() => onTypeChange(opt.value)}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                active
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300"
                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
              } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{opt.label}</span>
              <span className="text-[10px] text-center leading-tight opacity-70">{opt.desc}</span>
            </button>
          );
        })}
      </div>

      <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
        {signatureType === "draw" && (
          <div className="relative">
            <SignatureCanvas
              ref={sigRef}
              penColor="#1e293b"
              minWidth={1}
              maxWidth={3}
              dotSize={1}
              canvasProps={{
                className: "w-full h-40 md:h-48 touch-none",
                style: { width: "100%", height: "12rem" },
              }}
              onEnd={handleEndStroke}
              clearOnResize={false}
            />
            <div className="absolute bottom-3 right-3 flex gap-2">
              <button
                type="button"
                onClick={handleClear}
                disabled={disabled}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
              >
                <FaUndo className="h-3 w-3" /> Clear
              </button>
            </div>
            <div className="absolute top-3 left-3 text-xs text-slate-400 pointer-events-none select-none">
              Sign above
            </div>
          </div>
        )}

        {signatureType === "typed" && (
          <div className="p-4">
            <input
              type="text"
              value={typedName}
              onChange={(e) => onTypedNameChange(e.target.value)}
              placeholder="Type your full name as signature"
              disabled={disabled}
              className="w-full px-4 py-3 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-lg font-medium placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              autoComplete="off"
            />
            <p className="text-xs text-slate-400 mt-2">
              Your typed name will be used as your electronic signature.
            </p>
          </div>
        )}

        {signatureType === "checkbox" && (
          <div className="p-8 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center mb-4">
              <FaCheck className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm">
              By selecting this option and clicking Submit, you agree that your
              typed name and electronic acknowledgment serve as your legally
              binding signature.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
