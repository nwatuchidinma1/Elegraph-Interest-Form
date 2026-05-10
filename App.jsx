import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Plus, Trash2, Upload, Check, FileText, X } from "lucide-react";

// ─────────────────────────────────────────────────────────────
// REPLACE THIS WITH YOUR FORMSPREE ENDPOINT
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mbdwypkp";
// ─────────────────────────────────────────────────────────────

const BRAND = {
  red: "#8B1A2B",
  redDark: "#6E1422",
  redLight: "#A82637",
  cream: "#FAF6F1",
  ink: "#1A1A1A",
  charcoal: "#2C2C2C",
  muted: "#6B6B6B",
  border: "#E8E2D9",
};

// ─── Custom font import via style tag ──────────────────────────
const FontStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700;9..144,900&family=Inter:wght@300;400;500;600;700&display=swap');
    .font-display { font-family: 'Fraunces', serif; font-optical-sizing: auto; }
    .font-body { font-family: 'Inter', sans-serif; }
    .grain::before {
      content: '';
      position: absolute;
      inset: 0;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E");
      opacity: 0.04;
      pointer-events: none;
      mix-blend-mode: multiply;
    }
    input:focus, textarea:focus, select:focus { outline: none; }
    input::placeholder, textarea::placeholder { color: #B8B0A4; }
    .custom-scroll::-webkit-scrollbar { width: 6px; }
    .custom-scroll::-webkit-scrollbar-track { background: transparent; }
    .custom-scroll::-webkit-scrollbar-thumb { background: ${BRAND.red}40; border-radius: 3px; }
  `}</style>
);

// ─── Empty manuscript template ─────────────────────────────────
const emptyManuscript = () => ({
  id: Date.now() + Math.random(),
  title: "",
  summary: "",
  transformation: "",
  genre: "",
  stage: "",
  wordCount: "",
  services: [],
  hasDeadline: "",
  deadline: "",
  files: [],
});

// ─── Reusable input ────────────────────────────────────────────
const TextInput = ({ value, onChange, placeholder, type = "text" }) => (
  <input
    type={type}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className="w-full bg-transparent border-b-2 py-3 text-lg md:text-xl font-body transition-colors duration-200"
    style={{
      borderColor: value ? BRAND.red : BRAND.border,
      color: BRAND.ink,
    }}
    onFocus={(e) => (e.target.style.borderColor = BRAND.red)}
    onBlur={(e) => (e.target.style.borderColor = value ? BRAND.red : BRAND.border)}
  />
);

const TextArea = ({ value, onChange, placeholder, rows = 4 }) => (
  <textarea
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    rows={rows}
    className="w-full bg-transparent border-2 rounded-md p-4 text-base md:text-lg font-body transition-colors duration-200 custom-scroll resize-none"
    style={{
      borderColor: value ? BRAND.red : BRAND.border,
      color: BRAND.ink,
    }}
    onFocus={(e) => (e.target.style.borderColor = BRAND.red)}
    onBlur={(e) => (e.target.style.borderColor = value ? BRAND.red : BRAND.border)}
  />
);

// ─── Single-select chip ───────────────────────────────────────
const SelectChip = ({ option, selected, onSelect }) => (
  <motion.button
    type="button"
    onClick={onSelect}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className="w-full text-left px-5 py-4 rounded-lg border-2 font-body text-base md:text-lg transition-all duration-200"
    style={{
      borderColor: selected ? BRAND.red : BRAND.border,
      backgroundColor: selected ? BRAND.red : "transparent",
      color: selected ? "#fff" : BRAND.ink,
    }}
  >
    <div className="flex items-center justify-between">
      <span>{option}</span>
      {selected && <Check size={18} strokeWidth={3} />}
    </div>
  </motion.button>
);

// ─── Multi-select chip ────────────────────────────────────────
const MultiChip = ({ option, selected, onToggle }) => (
  <motion.button
    type="button"
    onClick={onToggle}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    className="w-full text-left px-5 py-4 rounded-lg border-2 font-body text-base md:text-lg transition-all duration-200"
    style={{
      borderColor: selected ? BRAND.red : BRAND.border,
      backgroundColor: selected ? BRAND.red : "transparent",
      color: selected ? "#fff" : BRAND.ink,
    }}
  >
    <div className="flex items-center justify-between">
      <span>{option}</span>
      <div
        className="w-5 h-5 rounded border-2 flex items-center justify-center"
        style={{
          borderColor: selected ? "#fff" : BRAND.border,
          backgroundColor: selected ? "#fff" : "transparent",
        }}
      >
        {selected && <Check size={14} strokeWidth={3} color={BRAND.red} />}
      </div>
    </div>
  </motion.button>
);

// ─── Question wrapper ─────────────────────────────────────────
const QuestionBlock = ({ label, helper, required, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    className="mb-10"
  >
    <label className="block font-display text-xl md:text-2xl mb-2" style={{ color: BRAND.ink }}>
      {label}
      {required && <span style={{ color: BRAND.red }}> *</span>}
    </label>
    {helper && <p className="font-body text-sm md:text-base mb-4" style={{ color: BRAND.muted }}>{helper}</p>}
    <div className="mt-3">{children}</div>
  </motion.div>
);

// ─── Page header ──────────────────────────────────────────────
const PageHeader = ({ kicker, title }) => (
  <div className="mb-12">
    <motion.p
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="font-body uppercase tracking-[0.25em] text-xs md:text-sm mb-3"
      style={{ color: BRAND.red, fontWeight: 600 }}
    >
      {kicker}
    </motion.p>
    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="font-display font-medium text-4xl md:text-6xl leading-[1.05] tracking-tight"
      style={{ color: BRAND.ink }}
    >
      {title}
    </motion.h2>
  </div>
);

// ─── Progress bar ─────────────────────────────────────────────
const Progress = ({ current, total }) => {
  const pct = (current / total) * 100;
  return (
    <div className="w-full">
      <div className="flex justify-between font-body text-xs md:text-sm mb-2" style={{ color: BRAND.muted }}>
        <span className="uppercase tracking-wider">Step {current} of {total}</span>
        <span>{Math.round(pct)}%</span>
      </div>
      <div className="h-[3px] w-full rounded-full overflow-hidden" style={{ backgroundColor: BRAND.border }}>
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: BRAND.red }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  );
};

// ─── File upload ──────────────────────────────────────────────
const FileUpload = ({ files, onChange }) => {
  const inputRef = useRef(null);

  const handleFiles = (newFiles) => {
    const docxFiles = Array.from(newFiles).filter((f) =>
      f.name.toLowerCase().endsWith(".docx")
    );
    onChange([...files, ...docxFiles]);
  };

  const removeFile = (idx) => {
    onChange(files.filter((_, i) => i !== idx));
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept=".docx"
        multiple
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />
      <motion.button
        type="button"
        onClick={() => inputRef.current?.click()}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full border-2 border-dashed rounded-lg p-8 md:p-10 flex flex-col items-center justify-center transition-colors duration-200"
        style={{ borderColor: BRAND.border, backgroundColor: "#FBF8F3" }}
      >
        <Upload size={32} style={{ color: BRAND.red }} />
        <p className="font-display text-lg md:text-xl mt-3" style={{ color: BRAND.ink }}>
          Click to upload your manuscript
        </p>
        <p className="font-body text-sm mt-1" style={{ color: BRAND.muted }}>
          .docx files only • multiple files allowed
        </p>
      </motion.button>
      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center justify-between px-4 py-3 rounded-md"
              style={{ backgroundColor: BRAND.cream, border: `1px solid ${BRAND.border}` }}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <FileText size={18} style={{ color: BRAND.red }} />
                <span className="font-body text-sm md:text-base truncate" style={{ color: BRAND.ink }}>
                  {file.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(idx)}
                className="ml-3 p-1 rounded hover:bg-red-100 transition-colors"
              >
                <X size={16} style={{ color: BRAND.muted }} />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Manuscript section block ─────────────────────────────────
const ManuscriptBlock = ({ manuscript, index, total, onUpdate, onRemove }) => {
  const update = (field, value) => onUpdate({ ...manuscript, [field]: value });

  const toggleService = (service) => {
    const next = manuscript.services.includes(service)
      ? manuscript.services.filter((s) => s !== service)
      : [...manuscript.services, service];
    update("services", next);
  };

  const services = [
    "Manuscript Diagnostic",
    "Editing",
    "Ghostwriting",
    "Book Cover Design",
    "Interior Layout and Design",
    "Publishing and Distribution",
    "Book Marketing and Launch",
    "Author Branding",
    "I'm not sure yet — I need guidance",
  ];

  const genres = [
    "Career and Leadership",
    "Personal Development",
    "Spirituality and Purpose",
    "Health and Wellness",
    "Financial Independence",
    "Memoir and Autobiography",
    "Fiction",
    "Other",
  ];

  const stages = [
    "Ideas only — I haven't started writing yet",
    "Detailed outline, but writing hasn't begun",
    "Rough draft in progress",
    "Rough draft complete, needs editing",
    "Finished and polished",
  ];

  const wordCounts = [
    "Under 10,000 words",
    "10,000 to 30,000 words",
    "30,000 to 60,000 words",
    "60,000 to 100,000 words",
    "Above 100,000 words",
    "I don't know yet",
  ];

  const deadlineOptions = [
    "Yes, I have a fixed deadline",
    "I have a rough timeline but it's flexible",
    "No deadline, I just want it done well",
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="relative p-6 md:p-8 rounded-2xl mb-8"
      style={{ backgroundColor: BRAND.cream, border: `1px solid ${BRAND.border}` }}
    >
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="font-body uppercase tracking-[0.2em] text-xs" style={{ color: BRAND.red, fontWeight: 600 }}>
            Manuscript {index + 1}
          </p>
          <h3 className="font-display text-2xl md:text-3xl mt-1" style={{ color: BRAND.ink }}>
            {manuscript.title || "Untitled project"}
          </h3>
        </div>
        {total > 1 && (
          <button
            type="button"
            onClick={onRemove}
            className="p-2 rounded-full transition-colors hover:bg-red-50"
            aria-label="Remove manuscript"
          >
            <Trash2 size={18} style={{ color: BRAND.red }} />
          </button>
        )}
      </div>

      <QuestionBlock label="Manuscript title" required helper="If untitled, write 'Untitled' and describe it in the next question.">
        <TextInput value={manuscript.title} onChange={(v) => update("title", v)} placeholder="Your working title" />
      </QuestionBlock>

      <QuestionBlock label="What is your book about?" helper="Summarise it in 3 to 5 sentences." required>
        <TextArea value={manuscript.summary} onChange={(v) => update("summary", v)} placeholder="Take your time here…" rows={5} />
      </QuestionBlock>

      <QuestionBlock label="In one sentence, what does a reader walk away with?" required>
        <TextInput value={manuscript.transformation} onChange={(v) => update("transformation", v)} placeholder="The transformation, the takeaway, the shift." />
      </QuestionBlock>

      <QuestionBlock label="Genre" required>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {genres.map((g) => (
            <SelectChip key={g} option={g} selected={manuscript.genre === g} onSelect={() => update("genre", g)} />
          ))}
        </div>
      </QuestionBlock>

      <QuestionBlock label="What stage is your manuscript currently in?" required>
        <div className="space-y-3">
          {stages.map((s) => (
            <SelectChip key={s} option={s} selected={manuscript.stage === s} onSelect={() => update("stage", s)} />
          ))}
        </div>
      </QuestionBlock>

      <QuestionBlock label="Estimated word count" required>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {wordCounts.map((w) => (
            <SelectChip key={w} option={w} selected={manuscript.wordCount === w} onSelect={() => update("wordCount", w)} />
          ))}
        </div>
      </QuestionBlock>

      <QuestionBlock label="Which services are you interested in?" helper="Select all that apply." required>
        <div className="space-y-3">
          {services.map((s) => (
            <MultiChip
              key={s}
              option={s}
              selected={manuscript.services.includes(s)}
              onToggle={() => toggleService(s)}
            />
          ))}
        </div>
      </QuestionBlock>

      <QuestionBlock label="Do you have a target launch date?" required>
        <div className="space-y-3">
          {deadlineOptions.map((d) => (
            <SelectChip
              key={d}
              option={d}
              selected={manuscript.hasDeadline === d}
              onSelect={() => update("hasDeadline", d)}
            />
          ))}
        </div>
      </QuestionBlock>

      <AnimatePresence>
        {(manuscript.hasDeadline === "Yes, I have a fixed deadline" ||
          manuscript.hasDeadline === "I have a rough timeline but it's flexible") && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.4 }}
            style={{ overflow: "hidden" }}
          >
            <QuestionBlock label="What is your target date?">
              <TextInput value={manuscript.deadline} onChange={(v) => update("deadline", v)} placeholder="e.g. December 2026" />
            </QuestionBlock>
          </motion.div>
        )}
      </AnimatePresence>

      <QuestionBlock label="Upload your manuscript" helper="You can upload more than one file. If your manuscript isn't ready yet, skip this.">
        <FileUpload files={manuscript.files} onChange={(f) => update("files", f)} />
      </QuestionBlock>
    </motion.div>
  );
};

// ─── Main Form ────────────────────────────────────────────────
export default function ElegraphInterestForm() {
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const TOTAL_STEPS = 5;

  const [data, setData] = useState({
    fullName: "",
    email: "",
    whatsapp: "",
    referral: "",
    manuscripts: [emptyManuscript()],
    additional: "",
  });

  const update = (field, value) => setData((d) => ({ ...d, [field]: value }));

  const updateManuscript = (id, manuscript) => {
    setData((d) => ({
      ...d,
      manuscripts: d.manuscripts.map((m) => (m.id === id ? manuscript : m)),
    }));
  };

  const addManuscript = () => {
    setData((d) => ({ ...d, manuscripts: [...d.manuscripts, emptyManuscript()] }));
  };

  const removeManuscript = (id) => {
    setData((d) => ({
      ...d,
      manuscripts: d.manuscripts.filter((m) => m.id !== id),
    }));
  };

  // Step validation
  const canAdvance = () => {
    if (step === 0) return true;
    if (step === 1) return data.fullName && data.email && data.whatsapp && data.referral;
    if (step === 2) {
      return data.manuscripts.every(
        (m) =>
          m.title &&
          m.summary &&
          m.transformation &&
          m.genre &&
          m.stage &&
          m.wordCount &&
          m.services.length > 0 &&
          m.hasDeadline
      );
    }
    if (step === 3) return true; // review
    return true;
  };

  const next = () => {
    if (canAdvance()) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const back = () => {
    setStep((s) => Math.max(0, s - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Submit handler
  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");

    try {
      const formData = new FormData();
      formData.append("Full Name", data.fullName);
      formData.append("Email", data.email);
      formData.append("WhatsApp", data.whatsapp);
      formData.append("How they heard about us", data.referral);
      formData.append("Additional notes", data.additional || "—");

      data.manuscripts.forEach((m, i) => {
        const prefix = `Manuscript ${i + 1}`;
        formData.append(`${prefix} — Title`, m.title);
        formData.append(`${prefix} — Summary`, m.summary);
        formData.append(`${prefix} — One-line transformation`, m.transformation);
        formData.append(`${prefix} — Genre`, m.genre);
        formData.append(`${prefix} — Stage`, m.stage);
        formData.append(`${prefix} — Word count`, m.wordCount);
        formData.append(`${prefix} — Services`, m.services.join(", "));
        formData.append(`${prefix} — Deadline preference`, m.hasDeadline);
        formData.append(`${prefix} — Deadline`, m.deadline || "—");
        m.files.forEach((file, fi) => {
          formData.append(`${prefix} — File ${fi + 1}`, file);
        });
      });

      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        body: formData,
        headers: { Accept: "application/json" },
      });

      if (res.ok) {
        setSubmitted(true);
      } else {
        setSubmitError("Something went wrong. Please try again or email us directly.");
      }
    } catch (err) {
      setSubmitError("Something went wrong. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Submitted state ───────────────────────────────────────
  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-16 grain relative" style={{ backgroundColor: BRAND.cream }}>
        <FontStyles />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-2xl text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-8"
            style={{ backgroundColor: BRAND.red }}
          >
            <Check size={40} color="#fff" strokeWidth={3} />
          </motion.div>
          <p className="font-body uppercase tracking-[0.3em] text-sm mb-4" style={{ color: BRAND.red, fontWeight: 600 }}>
            Received
          </p>
          <h1 className="font-display text-5xl md:text-7xl font-medium leading-tight mb-6" style={{ color: BRAND.ink }}>
            We have it.
          </h1>
          <p className="font-body text-lg md:text-xl leading-relaxed" style={{ color: BRAND.charcoal }}>
            We'll review your submission and get back to you within 2 business days with either a personalised quote or an honest note about fit. Either way, you'll hear from us.
          </p>
          <div className="mt-12 pt-8" style={{ borderTop: `1px solid ${BRAND.border}` }}>
            <p className="font-display italic text-lg" style={{ color: BRAND.muted }}>
              In the meantime, keep writing.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── Form pages ────────────────────────────────────────────
  return (
    <div className="min-h-screen relative grain" style={{ backgroundColor: BRAND.cream }}>
      <FontStyles />

      {/* Top bar */}
      <div className="sticky top-0 z-40 backdrop-blur-md" style={{ backgroundColor: `${BRAND.cream}E6`, borderBottom: `1px solid ${BRAND.border}` }}>
        <div className="max-w-3xl mx-auto px-6 md:px-10 py-4 md:py-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-md flex items-center justify-center font-display font-bold text-lg" style={{ backgroundColor: BRAND.red, color: "#fff" }}>
                E
              </div>
              <span className="font-display text-base md:text-lg" style={{ color: BRAND.ink }}>
                Elegraph Publishing
              </span>
            </div>
            <p className="font-body text-xs uppercase tracking-[0.2em] hidden sm:block" style={{ color: BRAND.muted }}>
              Author Interest
            </p>
          </div>
          {step > 0 && step < 4 && <Progress current={step} total={TOTAL_STEPS - 1} />}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 md:px-10 py-12 md:py-16">
        <AnimatePresence mode="wait">
          {/* ─── Step 0: Welcome ─── */}
          {step === 0 && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6 }}
              className="text-center pt-8 md:pt-16"
            >
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="font-body uppercase tracking-[0.3em] text-sm mb-6"
                style={{ color: BRAND.red, fontWeight: 600 }}
              >
                Author Interest Form
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.7 }}
                className="font-display font-medium text-5xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight mb-8"
                style={{ color: BRAND.ink }}
              >
                Something in you<br />
                <span className="italic" style={{ color: BRAND.red }}>knows</span> this book<br />
                needs to exist.
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="font-body text-lg md:text-xl max-w-xl mx-auto leading-relaxed mb-12"
                style={{ color: BRAND.charcoal }}
              >
                We're glad you reached out. This form takes about 5 minutes. It helps us understand your project so we can tell you honestly whether we're the right fit — and what working together would look like.
              </motion.p>
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={next}
                className="inline-flex items-center gap-3 px-8 md:px-10 py-4 md:py-5 rounded-full font-body font-medium text-base md:text-lg transition-shadow duration-300"
                style={{ backgroundColor: BRAND.red, color: "#fff", boxShadow: `0 10px 30px ${BRAND.red}40` }}
              >
                Begin
                <ArrowRight size={20} />
              </motion.button>
            </motion.div>
          )}

          {/* ─── Step 1: About You ─── */}
          {step === 1 && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <PageHeader kicker="01 / About you" title="Let's start with the basics." />
              <QuestionBlock label="Full name" required>
                <TextInput value={data.fullName} onChange={(v) => update("fullName", v)} placeholder="First and last name" />
              </QuestionBlock>
              <QuestionBlock label="Email address" required>
                <TextInput value={data.email} onChange={(v) => update("email", v)} placeholder="you@example.com" type="email" />
              </QuestionBlock>
              <QuestionBlock label="Active WhatsApp number" required>
                <TextInput value={data.whatsapp} onChange={(v) => update("whatsapp", v)} placeholder="+234…" type="tel" />
              </QuestionBlock>
              <QuestionBlock label="How did you hear about Elegraph?" required>
                <div className="space-y-3">
                  {["Instagram", "Referral from someone I know", "Google Search", "I'm an existing Elegraph author", "Other"].map((opt) => (
                    <SelectChip
                      key={opt}
                      option={opt}
                      selected={data.referral === opt}
                      onSelect={() => update("referral", opt)}
                    />
                  ))}
                </div>
              </QuestionBlock>
            </motion.div>
          )}

          {/* ─── Step 2: Manuscripts ─── */}
          {step === 2 && (
            <motion.div
              key="manuscripts"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <PageHeader kicker="02 / Your work" title="Now, the books." />
              <p className="font-body text-base md:text-lg mb-10" style={{ color: BRAND.charcoal }}>
                If you're bringing more than one project, add as many as you need. Each gets its own attention.
              </p>

              <AnimatePresence>
                {data.manuscripts.map((m, idx) => (
                  <ManuscriptBlock
                    key={m.id}
                    manuscript={m}
                    index={idx}
                    total={data.manuscripts.length}
                    onUpdate={(updated) => updateManuscript(m.id, updated)}
                    onRemove={() => removeManuscript(m.id)}
                  />
                ))}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={addManuscript}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-5 rounded-lg border-2 border-dashed font-body font-medium text-base md:text-lg flex items-center justify-center gap-3 transition-colors"
                style={{ borderColor: BRAND.red, color: BRAND.red, backgroundColor: "transparent" }}
              >
                <Plus size={20} />
                Add another manuscript
              </motion.button>
            </motion.div>
          )}

          {/* ─── Step 3: Closing ─── */}
          {step === 3 && (
            <motion.div
              key="closing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <PageHeader kicker="03 / Anything else" title="One last thing." />
              <QuestionBlock label="Is there anything else you want us to know?" helper="Optional. Context, questions, anything that didn't fit above.">
                <TextArea value={data.additional} onChange={(v) => update("additional", v)} placeholder="The floor is yours." rows={6} />
              </QuestionBlock>
            </motion.div>
          )}

          {/* ─── Step 4: Review ─── */}
          {step === 4 && (
            <motion.div
              key="review"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <PageHeader kicker="04 / Final look" title="Review and submit." />
              <p className="font-body text-base md:text-lg mb-10" style={{ color: BRAND.charcoal }}>
                Take a moment to look this over. Tap Back to change anything.
              </p>

              <div className="space-y-6">
                <div className="p-6 rounded-xl" style={{ backgroundColor: "#fff", border: `1px solid ${BRAND.border}` }}>
                  <h4 className="font-display text-2xl mb-4" style={{ color: BRAND.ink }}>About you</h4>
                  <ReviewRow label="Name" value={data.fullName} />
                  <ReviewRow label="Email" value={data.email} />
                  <ReviewRow label="WhatsApp" value={data.whatsapp} />
                  <ReviewRow label="How you found us" value={data.referral} />
                </div>

                {data.manuscripts.map((m, idx) => (
                  <div key={m.id} className="p-6 rounded-xl" style={{ backgroundColor: "#fff", border: `1px solid ${BRAND.border}` }}>
                    <p className="font-body uppercase tracking-[0.2em] text-xs mb-2" style={{ color: BRAND.red, fontWeight: 600 }}>
                      Manuscript {idx + 1}
                    </p>
                    <h4 className="font-display text-2xl mb-4" style={{ color: BRAND.ink }}>{m.title}</h4>
                    <ReviewRow label="Summary" value={m.summary} />
                    <ReviewRow label="One-line takeaway" value={m.transformation} />
                    <ReviewRow label="Genre" value={m.genre} />
                    <ReviewRow label="Stage" value={m.stage} />
                    <ReviewRow label="Word count" value={m.wordCount} />
                    <ReviewRow label="Services" value={m.services.join(", ")} />
                    <ReviewRow label="Timeline" value={m.hasDeadline} />
                    {m.deadline && <ReviewRow label="Target date" value={m.deadline} />}
                    {m.files.length > 0 && (
                      <ReviewRow label="Files" value={m.files.map((f) => f.name).join(", ")} />
                    )}
                  </div>
                ))}

                {data.additional && (
                  <div className="p-6 rounded-xl" style={{ backgroundColor: "#fff", border: `1px solid ${BRAND.border}` }}>
                    <h4 className="font-display text-2xl mb-4" style={{ color: BRAND.ink }}>Additional notes</h4>
                    <p className="font-body" style={{ color: BRAND.charcoal }}>{data.additional}</p>
                  </div>
                )}
              </div>

              {submitError && (
                <p className="mt-6 font-body text-sm" style={{ color: BRAND.red }}>
                  {submitError}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation */}
        {step > 0 && (
          <div className="mt-12 flex flex-col-reverse sm:flex-row gap-4 sm:justify-between sm:items-center">
            <button
              type="button"
              onClick={back}
              className="inline-flex items-center gap-2 font-body text-base transition-colors"
              style={{ color: BRAND.muted }}
            >
              <ArrowLeft size={18} />
              Back
            </button>
            {step < 4 ? (
              <motion.button
                type="button"
                onClick={next}
                disabled={!canAdvance()}
                whileHover={canAdvance() ? { scale: 1.03 } : {}}
                whileTap={canAdvance() ? { scale: 0.97 } : {}}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-body font-medium text-base md:text-lg disabled:opacity-40"
                style={{ backgroundColor: BRAND.red, color: "#fff" }}
              >
                Continue
                <ArrowRight size={18} />
              </motion.button>
            ) : (
              <motion.button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                whileHover={!submitting ? { scale: 1.03 } : {}}
                whileTap={!submitting ? { scale: 0.97 } : {}}
                className="inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-body font-medium text-base md:text-lg disabled:opacity-50"
                style={{ backgroundColor: BRAND.red, color: "#fff" }}
              >
                {submitting ? "Sending…" : "Submit"}
                {!submitting && <ArrowRight size={18} />}
              </motion.button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Review row ───────────────────────────────────────────────
const ReviewRow = ({ label, value }) => (
  <div className="py-2 grid grid-cols-3 gap-4 border-b last:border-0" style={{ borderColor: BRAND.border }}>
    <p className="font-body text-sm uppercase tracking-wider col-span-1" style={{ color: BRAND.muted }}>
      {label}
    </p>
    <p className="font-body text-base col-span-2" style={{ color: BRAND.ink }}>
      {value || "—"}
    </p>
  </div>
);
