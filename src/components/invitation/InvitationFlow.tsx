"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const invitation = {
  recipient: "Marie",
  title: "Veux-tu passer une soirée avec moi ?",
  secondary: "Une invitation rien que pour toi",
  activity: "Dîner au restaurant Le Petit Prince",
  description:
    "Un moment convivial autour d'un bon repas, pour partager rires et souvenirs.",
  location: "Le Petit Prince, 12 rue de la Paix, Paris",
  date: "Samedi 20 décembre 2026",
  slots: ["19:00", "20:00", "21:00"],
  message: "J'espère que tu seras des nôtres pour cette belle soirée.",
  deadline: "18 décembre 2026",
};

const cardVariants = {
  initial: { opacity: 0, y: 24, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -16, scale: 0.98 },
};

export default function InvitationFlow() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(1);
  const [answer, setAnswer] = useState<"yes" | "no" | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const next = () => setStep((s) => Math.min(5, s + 1));
  const prev = () => setStep((s) => Math.max(1, s - 1));

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="s1"
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: reduce ? 0 : 0.5, ease: "easeOut" }}
            >
              <Card>
                <p className="text-sm uppercase tracking-[0.25em] text-text-muted mb-6">
                  Invitation
                </p>
                <h1 className="font-display text-3xl sm:text-4xl text-text leading-tight mb-2">
                  {invitation.title}
                </h1>
                <p className="font-serif italic text-lg text-text-muted mb-8">
                  {invitation.secondary}
                </p>
                <p className="text-sm text-text-muted mb-8">
                  Pour <span className="text-text font-medium">{invitation.recipient}</span>
                </p>
                <div className="flex gap-3 justify-center">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: reduce ? 0 : 0.2 }}
                    onClick={() => { setAnswer("yes"); next(); }}
                    className="flex-1 rounded-full bg-accent text-card px-6 py-3 text-sm font-medium tracking-wide hover:bg-accent-hover transition-colors"
                  >
                    Oui
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: reduce ? 0 : 0.2 }}
                    onClick={() => { setAnswer("no"); next(); }}
                    className="flex-1 rounded-full border border-border text-text px-6 py-3 text-sm font-medium tracking-wide hover:bg-card transition-colors"
                  >
                    Non
                  </motion.button>
                </div>
              </Card>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="s2"
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
            >
              <Card>
                <p className="text-xs uppercase tracking-[0.25em] text-text-muted mb-4">
                  Le programme
                </p>
                <h2 className="font-display text-2xl text-text mb-6">
                  {invitation.activity}
                </h2>
                <div className="space-y-4 text-sm text-text mb-8">
                  <Row label="Date" value={invitation.date} />
                  <Row label="Lieu" value={invitation.location} />
                  <p className="text-text-muted leading-relaxed">
                    {invitation.description}
                  </p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  onClick={next}
                  className="w-full rounded-full bg-accent text-card px-6 py-3 text-sm font-medium tracking-wide hover:bg-accent-hover transition-colors"
                >
                  Choisir un créneau
                </motion.button>
                <button
                  onClick={prev}
                  className="w-full mt-3 text-sm text-text-muted hover:text-text transition-colors"
                >
                  Retour
                </button>
              </Card>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="s3"
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
            >
              <Card>
                <p className="text-xs uppercase tracking-[0.25em] text-text-muted mb-4">
                  Créneau
                </p>
                <h2 className="font-display text-2xl text-text mb-6">
                  Choisis ton horaire
                </h2>
                <div className="space-y-3 mb-8">
                  {invitation.slots.map((s) => (
                    <motion.button
                      key={s}
                      whileTap={{ scale: 0.97 }}
                      transition={{ duration: reduce ? 0 : 0.2 }}
                      onClick={() => setSlot(s)}
                      className={`w-full rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                        slot === s
                          ? "bg-accent text-card border-accent"
                          : "border-border text-text hover:bg-card"
                      }`}
                    >
                      {s}
                    </motion.button>
                  ))}
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  onClick={() => slot && next()}
                  disabled={!slot}
                  className="w-full rounded-full bg-accent text-card px-6 py-3 text-sm font-medium tracking-wide hover:bg-accent-hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Continuer
                </motion.button>
                <button
                  onClick={prev}
                  className="w-full mt-3 text-sm text-text-muted hover:text-text transition-colors"
                >
                  Retour
                </button>
              </Card>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="s4"
              variants={cardVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
            >
              <Card>
                <p className="text-xs uppercase tracking-[0.25em] text-text-muted mb-4">
                  Confirmation
                </p>
                <h2 className="font-display text-2xl text-text mb-6">
                  Un petit mot ?
                </h2>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Message facultatif…"
                  rows={4}
                  className="w-full rounded-xl border border-border bg-card/50 px-4 py-3 text-sm text-text placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent/30 mb-8 resize-none"
                />
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  onClick={next}
                  className="w-full rounded-full bg-accent text-card px-6 py-3 text-sm font-medium tracking-wide hover:bg-accent-hover transition-colors"
                >
                  Confirmer ma réponse
                </motion.button>
                <button
                  onClick={prev}
                  className="w-full mt-3 text-sm text-text-muted hover:text-text transition-colors"
                >
                  Retour
                </button>
              </Card>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="s5"
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: reduce ? 0 : 0.6, ease: "easeOut" }}
            >
              <Card>
                <p className="text-xs uppercase tracking-[0.25em] text-text-muted mb-4">
                  Merci
                </p>
                <h2 className="font-display text-2xl text-text mb-6">
                  Réponse enregistrée
                </h2>
                <div className="space-y-3 text-sm text-text mb-8">
                  <Row label="Réponse" value={answer === "yes" ? "Oui, avec plaisir" : "Non, malheureusement"} />
                  <Row label="Créneau" value={slot ?? "—"} />
                  {note && <Row label="Message" value={note} />}
                </div>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  transition={{ duration: reduce ? 0 : 0.2 }}
                  onClick={() => {
                    const ics = buildIcs();
                    const blob = new Blob([ics], { type: "text/calendar" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "invitation.ics";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="w-full rounded-full bg-accent text-card px-6 py-3 text-sm font-medium tracking-wide hover:bg-accent-hover transition-colors mb-3"
                >
                  Ajouter au calendrier
                </motion.button>
                <p className="text-xs text-text-muted text-center">
                  {invitation.message}
                </p>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* progress dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === step ? "w-6 bg-accent" : "w-1.5 bg-border"
              }`}
            />
          ))}
        </div>
      </div>
    </main>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card rounded-2xl border border-border shadow-[0_8px_30px_rgba(81,68,59,0.08)] px-6 py-8 sm:px-8 sm:py-10">
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-text-muted w-20 shrink-0">{label}</span>
      <span className="text-text">{value}</span>
    </div>
  );
}

function buildIcs() {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Invitation//FR",
    `SUMMARY:${invitation.activity}`,
    `DESCRIPTION:${invitation.description}`,
    `LOCATION:${invitation.location}`,
    "DTSTART:20261220T190000",
    "DTEND:20261220T210000",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
