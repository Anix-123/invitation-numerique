"use client";

import { useCallback, useRef, useState } from "react";
import type { PointerEventHandler, ReactNode, Ref } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type Step = "envelope" | "question" | "plan" | "done";

const invitation = {
  recipient: "Chloé",
  title: "Ça te dit un date avec moi ?",
  hint: "(dire non ne sert à rien, mais tu peux essayer)",
  planTitle: "Voilà le plan",
  planSubtitle: "Un dîner sous les lumières de Paris",
  planDetail: "Un restaurant sur les quais, face à la tour Eiffel illuminée",
  dateLine:
    "Mercredi 9 décembre — je serai sûrement un peu nerveux, sois indulgente 🙈",
  slots: ["19:30", "20:00", "20:30"],
  noteLabel: "Un mot pour moi (facultatif)",
  confirm: "Confirmer",
  doneLabel: "C'est noté",
  datePrefix: "Mercredi 9 décembre à",
  doneLine:
    "Un dîner sous les lumières de Paris · Un restaurant sur les quais, face à la tour Eiffel illuminée",
  quote:
    "« Ça fait un moment que j'ose pas te le demander. Je suis pas très doué pour ces choses-là... alors je me lance avant de changer d'avis : tu veux bien dîner avec moi ? »",
  closing: "J'ai déjà hâte.",
  calendar: "Ajouter à mon calendrier",
  footer: "Créer la mienne sur Dis Oui",
};

const labelCls =
  "text-[10px] sm:text-[11px] uppercase tracking-[0.34em] text-text-muted";

const ENVELOPE_TITLE = "Touche la lettre";

export default function InvitationFlow() {
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState<Step>("envelope");
  const [opening, setOpening] = useState(false);
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState("");

  // --- Bouton "Non" qui fuit le pointeur ---
  const frameRef = useRef<HTMLDivElement>(null);
  const nonAnchorRef = useRef<HTMLSpanElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const [nonOffset, setNonOffset] = useState({ x: 0, y: 0 });
  const FLEE_RADIUS = 110;

  const applyOffset = (o: { x: number; y: number }) => {
    offsetRef.current = o;
    setNonOffset(o);
  };

  const dodge = useCallback((px: number, py: number, force = false) => {
    const anchor = nonAnchorRef.current;
    const frame = frameRef.current;
    if (!anchor || !frame) return;

    // L'ancre ne bouge jamais : elle donne le centre de base du bouton.
    const a = anchor.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    const off = offsetRef.current;

    const baseCx = a.left + a.width / 2;
    const baseCy = a.top + a.height / 2;
    const cx = baseCx + off.x;
    const cy = baseCy + off.y;
    const dx = cx - px;
    const dy = cy - py;
    const dist = Math.hypot(dx, dy);
    if (!force && dist > FLEE_RADIUS) return;

    let ux = dist >= 4 ? dx / dist : 0;
    let uy = dist >= 4 ? dy / dist : 0;
    if (dist < 4) {
      const angle = Math.random() * Math.PI * 2;
      ux = Math.cos(angle);
      uy = Math.sin(angle);
    }

    const margin = 14;
    const minX = f.left + margin + a.width / 2 - baseCx;
    const maxX = f.right - margin - a.width / 2 - baseCx;
    const minY = f.top + margin + a.height / 2 - baseCy;
    const maxY = f.bottom - margin - a.height / 2 - baseCy;

    const reach = FLEE_RADIUS + 45;
    const nx = px + ux * reach - baseCx;
    const ny = py + uy * reach - baseCy;

    applyOffset({
      x: Math.max(minX, Math.min(maxX, nx)),
      y: Math.max(minY, Math.min(maxY, ny)),
    });
  }, []);

  const handleFrameMove: PointerEventHandler<HTMLDivElement> = (e) => {
    if (e.pointerType === "touch") return;
    dodge(e.clientX, e.clientY);
  };

  const openLetter = () => {
    if (opening) return;
    setOpening(true);
    window.setTimeout(() => setStep("question"), reduce ? 50 : 1000);
  };

  const accept = () => {
    applyOffset({ x: 0, y: 0 });
    setStep("plan");
  };

  const chosenTime = slot ?? "20:00";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:py-16">
      <div className="relative w-full max-w-[580px]">
        <AnimatePresence mode="wait">
          {step === "envelope" && (
            <motion.div
              key="envelope"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: reduce ? 0 : 0.3 } }}
              transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
            >
              <Envelope open={opening} reduce={reduce} onOpen={openLetter} />
            </motion.div>
          )}

          {step === "question" && (
            <motion.div
              key="question"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
            >
              <Frame frameRef={frameRef} onPointerMove={handleFrameMove}>
                <div className="flex flex-col items-center text-center">
                  <p className={labelCls}>Pour toi, {invitation.recipient}</p>
                  <h1 className="mt-6 max-w-[440px] font-display text-[2rem] italic leading-[1.2] text-accent sm:text-[2.75rem]">
                    {invitation.title}
                  </h1>
                  <p className="mt-5 font-serif text-sm italic text-text-muted sm:text-base">
                    {invitation.hint}
                  </p>
                  <div className="mt-10 flex items-center justify-center gap-4 sm:gap-5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: reduce ? 0 : 0.2 }}
                      onClick={accept}
                      className="w-[130px] bg-accent py-3.5 font-serif text-base tracking-wide text-card shadow-[0_6px_16px_rgba(100,29,43,0.25)] transition-colors hover:bg-accent-hover sm:w-[150px]"
                    >
                      Oui
                    </motion.button>
                    <span
                      ref={nonAnchorRef}
                      className="inline-block w-[130px] sm:w-[150px]"
                    >
                      <motion.button
                        type="button"
                        aria-label="Non"
                        animate={{ x: nonOffset.x, y: nonOffset.y }}
                        transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          dodge(e.clientX, e.clientY, true);
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          dodge(e.clientX, e.clientY, true);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            dodge(0, 0, true);
                          }
                        }}
                        className="w-full cursor-pointer border border-line bg-card py-3.5 font-serif text-base tracking-wide text-text hover:bg-card"
                      >
                        Non
                      </motion.button>
                    </span>
                  </div>
                </div>
              </Frame>
            </motion.div>
          )}

          {step === "plan" && (
            <motion.div
              key="plan"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
            >
              <Frame>
                <div className="flex flex-col items-center text-center">
                  <p className={labelCls}>Parfait</p>
                  <h2 className="mt-5 font-display text-3xl italic text-accent sm:text-4xl">
                    {invitation.planTitle}
                  </h2>
                  <p className="mt-4 font-serif text-lg text-text sm:text-xl">
                    {invitation.planSubtitle}
                  </p>
                  <p className="mt-2 font-serif text-sm text-text-muted sm:text-base">
                    {invitation.planDetail}
                  </p>
                  <p className="mt-6 max-w-[430px] text-[10px] uppercase leading-[1.9] tracking-[0.22em] text-text-muted sm:text-[11px]">
                    {invitation.dateLine}
                  </p>

                  <div className="mt-7 flex flex-wrap justify-center gap-3">
                    {invitation.slots.map((s) => (
                      <motion.button
                        key={s}
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        transition={{ duration: reduce ? 0 : 0.2 }}
                        onClick={() => setSlot(s)}
                        className={`min-w-[86px] border px-4 py-2.5 font-serif text-sm transition-colors duration-200 ${
                          slot === s
                            ? "border-accent bg-accent text-card"
                            : "border-line bg-transparent text-text hover:bg-card"
                        }`}
                      >
                        {s}
                      </motion.button>
                    ))}
                  </div>

                  <label
                    htmlFor="note"
                    className="mt-9 block text-[10px] uppercase tracking-[0.22em] text-text-muted sm:text-[11px]"
                  >
                    {invitation.noteLabel}
                  </label>
                  <textarea
                    id="note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="..."
                    className="mt-3 w-full max-w-[430px] resize-none border-b border-line bg-transparent pb-2 text-center font-serif text-base text-text placeholder:text-text-muted/70 focus:border-accent/60 focus:outline-none"
                  />

                  <motion.button
                    type="button"
                    disabled={!slot}
                    whileTap={slot ? { scale: 0.985 } : undefined}
                    transition={{ duration: reduce ? 0 : 0.2 }}
                    onClick={() => slot && setStep("done")}
                    className={`mt-8 w-full py-4 font-serif text-sm uppercase tracking-[0.3em] text-card transition-colors duration-200 ${
                      slot
                        ? "bg-accent hover:bg-accent-hover"
                        : "cursor-not-allowed bg-rose opacity-90"
                    }`}
                  >
                    {invitation.confirm}
                  </motion.button>
                </div>
              </Frame>
            </motion.div>
          )}

          {step === "done" && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
              className="flex flex-col items-center"
            >
              <Frame>
                <div className="flex flex-col items-center text-center">
                  <motion.div
                    initial={{ scale: 0.3, opacity: 0, y: -8 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{
                      duration: reduce ? 0 : 0.6,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="mb-7"
                  >
                    <Seal size={58} />
                  </motion.div>
                  <p className={labelCls}>{invitation.doneLabel}</p>
                  <h2 className="mt-5 max-w-[440px] font-display text-[1.7rem] italic leading-[1.25] text-accent sm:text-4xl">
                    {invitation.datePrefix} {chosenTime}
                  </h2>
                  <p className="mt-5 font-serif text-sm leading-relaxed text-text sm:text-base">
                    {invitation.doneLine}
                  </p>
                  <p className="mt-7 max-w-[430px] font-serif text-sm italic leading-relaxed text-text/85 sm:text-base">
                    {invitation.quote}
                  </p>
                  {note.trim() && (
                    <p className="mt-6 max-w-[430px] font-serif text-sm italic text-text-muted">
                      « {note.trim()} »
                    </p>
                  )}
                  <p className="mt-7 font-serif text-base italic text-text">
                    {invitation.closing}
                  </p>
                </div>
              </Frame>

              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                transition={{ duration: reduce ? 0 : 0.2 }}
                onClick={() => downloadIcs(chosenTime)}
                className="mt-6 inline-flex items-center gap-3 border border-line bg-card px-7 py-3.5 font-serif text-sm text-accent shadow-[0_4px_14px_rgba(84,62,46,0.08)] transition-colors hover:bg-[#f4ebdd]"
              >
                <CalendarIcon />
                {invitation.calendar}
              </motion.button>

              <a
                href="https://disoui.co"
                target="_blank"
                rel="noreferrer"
                className="mt-7 text-[10px] uppercase tracking-[0.3em] text-text-muted transition-colors hover:text-accent"
              >
                {invitation.footer}
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

function Envelope({
  open,
  reduce,
  onOpen,
}: {
  open: boolean;
  reduce: boolean;
  onOpen: () => void;
}) {
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onOpen}
        disabled={open}
        aria-label="Ouvrir la lettre"
        className="group relative block w-[320px] cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-accent/40 sm:w-[380px]"
      >
        <div
          className="relative aspect-[380/250] w-full"
          style={{ perspective: "1200px" }}
        >
          {/* corps de l'enveloppe */}
          <div className="absolute inset-0 border border-[#E2D2BC] bg-gradient-to-br from-[#F8F0E3] via-[#F3E8D8] to-[#EDE0CE] shadow-[0_24px_48px_rgba(84,62,46,0.16)]" />
          {/* plis */}
          <div
            className="absolute inset-0"
            style={{
              clipPath: "polygon(0 100%, 50% 46%, 100% 100%)",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(226,210,188,0.28))",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              clipPath: "polygon(0 0, 50% 46%, 0 100%)",
              background: "rgba(190,168,140,0.10)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              clipPath: "polygon(100% 0, 50% 46%, 100% 100%)",
              background: "rgba(190,168,140,0.10)",
            }}
          />

          {/* lettre qui sort */}
          <motion.div
            className="absolute inset-x-[8%] top-[12%] bottom-[10%] flex flex-col items-center bg-card pt-4 shadow-[0_6px_18px_rgba(84,62,46,0.18)]"
            initial={false}
            animate={{ y: open ? "-40%" : "8%", opacity: open ? 1 : 0 }}
            transition={{
              duration: reduce ? 0 : 0.5,
              delay: open ? 0.25 : 0,
              ease: "easeOut",
            }}
          >
            <span className="text-[8px] uppercase tracking-[0.35em] text-text-muted">
              Pour toi, {invitation.recipient}
            </span>
          </motion.div>

          {/* rabat */}
          <motion.div
            className="absolute inset-x-0 top-0 h-[58%] origin-top"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              background:
                "linear-gradient(180deg, #FAF3E7 0%, #F4E9DA 70%, #EFE2D0 100%)",
              backfaceVisibility: "hidden",
            }}
            initial={false}
            animate={{ rotateX: open ? -180 : 0, opacity: open ? 0 : 1 }}
            transition={{ duration: reduce ? 0 : 0.55, ease: [0.4, 0, 0.2, 1] }}
          />

          {/* cachet de cire */}
          <div className="absolute left-1/2 top-[47%] -translate-x-1/2 -translate-y-1/2">
            <motion.div
              initial={false}
              animate={{
                scale: open ? 0.3 : 1,
                opacity: open ? 0 : 1,
                y: open ? 26 : 0,
              }}
              transition={{ duration: reduce ? 0 : 0.35, ease: "easeIn" }}
            >
              <Seal size={58} />
            </motion.div>
          </div>
        </div>
      </button>

      <motion.div
        className="mt-10 flex flex-col items-center gap-3"
        initial={false}
        animate={{ opacity: open ? 0 : 1 }}
        transition={{ duration: reduce ? 0 : 0.3 }}
      >
        <motion.span
          aria-hidden="true"
          className="text-base text-text-muted"
          animate={reduce ? undefined : { y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
        >
          ↑
        </motion.span>
        <span className="text-[11px] uppercase tracking-[0.32em] text-text-muted">
          {ENVELOPE_TITLE}
        </span>
      </motion.div>
    </div>
  );
}

function Frame({
  children,
  frameRef,
  onPointerMove,
}: {
  children: ReactNode;
  frameRef?: Ref<HTMLDivElement>;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
}) {
  return (
    <div
      ref={frameRef}
      onPointerMove={onPointerMove}
      className="relative w-full border border-line bg-card p-[8px] shadow-[0_20px_60px_rgba(84,62,46,0.12)]"
    >
      <div className="border border-line/60 px-6 py-11 sm:px-12 sm:py-14">
        {children}
      </div>
    </div>
  );
}

function Seal({ size = 58 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background:
          "radial-gradient(circle at 34% 30%, #a03a4b 0%, #7a2334 45%, #5c1423 100%)",
        boxShadow:
          "0 6px 14px rgba(80,20,35,0.35), inset 0 2px 3px rgba(255,255,255,0.18), inset 0 -3px 6px rgba(40,5,15,0.45)",
      }}
    >
      <svg
        viewBox="0 0 24 24"
        width={size * 0.36}
        height={size * 0.36}
        fill="#FBF6EC"
      >
        <path d="M12 21s-7.2-4.35-9.6-8.55C.65 9.05 2.3 5.5 5.7 5.5c2 0 3.3 1.05 4.3 2.55 1-1.5 2.3-2.55 4.3-2.55 3.4 0 5.05 3.55 3.3 6.95C19.2 16.65 12 21 12 21z" />
      </svg>
    </span>
  );
}

function CalendarIcon() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="5" width="18" height="16" rx="1.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function downloadIcs(time: string) {
  const [h, m] = time.split(":").map(Number);
  const endHour = (h + 2) % 24;
  const pad = (n: number) => String(n).padStart(2, "0");
  const dtStart = `20261209T${pad(h)}${pad(m)}00`;
  const dtEnd = `20261209T${pad(endHour)}${pad(m)}00`;
  const esc = (s: string) => s.replace(/,/g, "\\,").replace(/;/g, "\\;");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitation//FR",
    "BEGIN:VEVENT",
    "UID:invitation-20261209@dis-oui",
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${esc(invitation.planSubtitle)}`,
    `DESCRIPTION:${esc(invitation.quote)}`,
    `LOCATION:${esc(invitation.planDetail)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\\r\\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "invitation.ics";
  a.click();
  URL.revokeObjectURL(url);
}
