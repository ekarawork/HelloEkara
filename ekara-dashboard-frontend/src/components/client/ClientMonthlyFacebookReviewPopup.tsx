"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    HelpCircle,
    X,
    Send,
} from "lucide-react";
import { Poppins } from "next/font/google";
import useClientMonthlyFacebookReview from "@/src/hooks/client/useClientMonthlyFacebookReview";

const poppins = Poppins({
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
});

/* =========================================================
   PROPS
========================================================= */

interface ClientMonthlyFacebookReviewPopupProps {
    title?: string;
    message?: string;
    onClose: () => void;
    onSuccess?: () => void;
}

/* =========================================================
   OPTIONS
========================================================= */

const ratingOptions = [
    1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
] as const;

const sourceOptions = [
    "Social media",
    "Streaming service ad",
    "Google search",
    "Friends",
] as const;

const emojiOptions = [
    { value: "angry", emoji: "😡" },
    { value: "sad", emoji: "😫" },
    { value: "unhappy", emoji: "😕" },
    { value: "sleepy", emoji: "😴" },
    { value: "neutral", emoji: "😐" },
    { value: "happy", emoji: "🙂" },
    { value: "excited", emoji: "🤩" },
    { value: "love", emoji: "🥳" },
    { value: "fire", emoji: "🔥" },
    { value: "rocket", emoji: "🚀" },
] as const;

/* =========================================================
   COMPONENT
========================================================= */

const ClientMonthlyFacebookReviewPopup = ({
    title = "Feedback Time!",
    message = "We value your opinions, take a little time to evaluate us.",
    onClose,
    onSuccess,
}: ClientMonthlyFacebookReviewPopupProps) => {

    const {
        submitMonthlyFacebookReview,
        isSubmitting,
    } = useClientMonthlyFacebookReview();

    /* =====================================================
       FORM STATES
    ===================================================== */

    const [rating, setRating] = useState<number>(0);

    const [reviewText, setReviewText] =
        useState<string>("");

    const [heardAboutUs, setHeardAboutUs] =
        useState<string>("");

    const [selectedEmoji, setSelectedEmoji] =
        useState<string>("");

    const [formError, setFormError] =
        useState<string | null>(null);

    /* =====================================================
       SUBMIT FEEDBACK
    ===================================================== */

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (isSubmitting) return;

        setFormError(null);

        /* ================================================
           VALIDATE RATING
        ================================================ */

        if (!rating) {
            setFormError(
                "Please select your satisfaction rating."
            );
            return;
        }

        /* ================================================
           VALIDATE REVIEW TEXT
        ================================================ */

        if (reviewText.trim().length < 5) {
            setFormError(
                "Please enter at least 5 characters in your feedback."
            );
            return;
        }

        if (reviewText.trim().length > 5000) {
            setFormError(
                "Your feedback cannot exceed 5000 characters."
            );
            return;
        }

        /* ================================================
           VALIDATE SOURCE
        ================================================ */

        if (!heardAboutUs) {
            setFormError(
                "Please select how you heard about us."
            );
            return;
        }

        /* ================================================
           VALIDATE EMOJI
        ================================================ */

        if (!selectedEmoji) {
            setFormError(
                "Please select an emoji."
            );
            return;
        }

        /* ================================================
           SUBMIT API REQUEST
        ================================================ */

        const result =
            await submitMonthlyFacebookReview({
                rating,

                review_text: reviewText.trim(),

                heard_about_us:
                    heardAboutUs as
                        | "Social media"
                        | "Streaming service ad"
                        | "Google search"
                        | "Friends",

                emoji: selectedEmoji as
                    | "angry"
                    | "sad"
                    | "unhappy"
                    | "sleepy"
                    | "neutral"
                    | "happy"
                    | "excited"
                    | "love"
                    | "fire"
                    | "rocket",
            });

        /* ================================================
           HANDLE RESPONSE
        ================================================ */

        if (!result) return;

        onSuccess?.();

        onClose();
    };

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <AnimatePresence>
            <motion.div
className={`fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm ${poppins.className}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >

                {/* POPUP CARD */}

                <motion.div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="feedback-title"
                    className="relative my-auto w-full max-w-[650px] overflow-hidden rounded-[28px] border border-white/70 bg-white shadow-2xl"
                    initial={{
                        opacity: 0,
                        scale: 0.88,
                        y: 25,
                    }}
                    animate={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                    }}
                    exit={{
                        opacity: 0,
                        scale: 0.92,
                        y: 15,
                    }}
                    transition={{
                        duration: 0.35,
                        ease: "easeOut",
                    }}
                >

                    {/* BACKGROUND DECORATION */}

                    <div className="pointer-events-none absolute inset-0 overflow-hidden">

                        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#DADAFF]/50 blur-3xl" />

                        <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[#E5E5FF]/60 blur-3xl" />

                        <div className="absolute right-10 top-24 h-2 w-2 rounded-full bg-[#2E3192]" />

                        <div className="absolute left-10 top-40 h-2 w-2 rounded-full bg-[#2E3192]" />

                        <div className="absolute right-20 bottom-32 h-1.5 w-1.5 rounded-full bg-[#7779C9]" />

                        <div className="absolute left-20 bottom-20 h-2 w-2 rounded-full bg-[#B5B5E8]" />

                    </div>

                    {/* CLOSE BUTTON */}

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        aria-label="Close feedback popup"
                        className="absolute right-5 top-5 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-gray-500 shadow-sm transition hover:bg-gray-100 hover:text-gray-900 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <X size={18} />
                    </button>

                    {/* CONTENT */}

                    <div className="relative z-10 px-6 py-7 sm:px-10 sm:py-9">

                        {/* HEADER */}

                        <div className="mb-8 flex items-start justify-between gap-4 pr-10">

                            <div>
                                <h2
                                    id="feedback-title"
                                    className="text-xl font-extrabold tracking-tight text-[#2E3192] sm:text-2xl"
                                >
                                    {title}
                                </h2>

                                <p className="mt-1.5 text-xs leading-5 text-gray-500 sm:text-sm">
                                    {message}
                                </p>
                            </div>

                            <button
                                type="button"
                                title="Feedback information"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-[#F0F0FF] hover:text-[#2E3192]"
                            >
                                <HelpCircle size={22} />
                            </button>

                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-7"
                        >

                            {/* SATISFACTION RATING */}

                            <div>

                                <h3 className="mb-4 text-base font-bold text-gray-900">
                                    How satisfied were you when using the website?
                                </h3>

                                <div className="grid grid-cols-10 gap-1.5 sm:gap-3">

                                    {ratingOptions.map((item) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => {
                                                setRating(item);
                                                setFormError(null);
                                            }}
                                            disabled={isSubmitting}
                                            aria-label={`Rating ${item}`}
                                            aria-pressed={rating === item}
                                            className={`flex aspect-square items-center justify-center rounded-full text-sm font-medium transition-all duration-200 ${
                                                rating === item
                                                    ? "scale-105 bg-[#2E3192] text-white shadow-md shadow-[#2E3192]/25"
                                                    : "bg-[#F0F0FF] text-gray-800 hover:bg-[#E5E5FF]"
                                            }`}
                                        >
                                            {item}
                                        </button>
                                    ))}

                                </div>

                                <div className="mt-2 flex justify-between text-xs text-gray-400">
                                    <span>Not satisfied</span>
                                    <span>Very satisfied</span>
                                </div>

                            </div>

                            {/* REVIEW TEXT */}

                            <div>

                                <label
                                    htmlFor="feedback-review"
                                    className="mb-4 block text-base font-bold text-gray-900"
                                >
                                    What are you thinking about us?
                                </label>

                                <textarea
                                    id="feedback-review"
                                    value={reviewText}
                                    onChange={(event) => {
                                        setReviewText(
                                            event.target.value
                                        );
                                        setFormError(null);
                                    }}
                                    placeholder="Tell us now and we will do it as soon as possible."
                                    rows={2}
                                    minLength={5}
                                    maxLength={5000}
                                    required
                                    disabled={isSubmitting}
                                    className="w-full resize-none rounded-xl border border-[#E5E5FF] bg-white/90 px-3 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#2E3192] focus:ring-2 focus:ring-[#2E3192]/10 disabled:bg-gray-50"
                                />

                                <div className="mt-1 text-right text-xs text-gray-400">
                                    {reviewText.length}/5000
                                </div>

                            </div>

                            {/* HOW DID YOU HEAR ABOUT US */}

                            <div>

                                <h3 className="mb-4 text-base font-bold text-gray-900">
                                    How did you hear about us?
                                </h3>

                                <div className="flex flex-wrap gap-2.5">

                                    {sourceOptions.map((source) => (
                                        <button
                                            key={source}
                                            type="button"
                                            onClick={() => {
                                                setHeardAboutUs(source);
                                                setFormError(null);
                                            }}
                                            disabled={isSubmitting}
                                            aria-pressed={heardAboutUs === source}
                                            className={`rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 sm:text-sm ${
                                                heardAboutUs === source
                                                    ? "border-[#2E3192] bg-[#2E3192] text-white shadow-md shadow-[#2E3192]/20"
                                                    : "border-transparent bg-[#F0F0FF] text-gray-700 hover:bg-[#E5E5FF]"
                                            }`}
                                        >
                                            {source}
                                        </button>
                                    ))}

                                </div>

                            </div>

                            {/* EMOJI FEEDBACK */}

                            <div>

                                <h3 className="mb-4 text-base font-bold text-gray-900">
                                    Give us an emoji!
                                </h3>

                                <div className="flex flex-wrap items-center justify-between gap-2">

                                    {emojiOptions.map((item) => (
                                        <button
                                            key={item.value}
                                            type="button"
                                            onClick={() => {
                                                setSelectedEmoji(item.value);
                                                setFormError(null);
                                            }}
                                            disabled={isSubmitting}
                                            aria-label={item.value}
                                            aria-pressed={selectedEmoji === item.value}
                                            className={`flex h-10 w-10 items-center justify-center rounded-full text-xl transition-all duration-200 sm:h-11 sm:w-11 ${
                                                selectedEmoji === item.value
                                                    ? "scale-110 bg-[#E5E5FF] shadow-md shadow-[#2E3192]/15 ring-2 ring-[#2E3192]"
                                                    : "bg-transparent hover:bg-[#F0F0FF]"
                                            }`}
                                        >
                                            {item.emoji}
                                        </button>
                                    ))}

                                </div>

                            </div>

                            {/* ERROR */}

                            {formError && (
                                <p
                                    role="alert"
                                    className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-600"
                                >
                                    {formError}
                                </p>
                            )}

                            {/* FOOTER BUTTONS */}

                            <div className="flex flex-col-reverse items-center justify-end gap-3 pt-1 sm:flex-row">

                                <button
                                    type="button"
                                    onClick={onClose}
                                    disabled={isSubmitting}
                                    className="w-full rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition hover:bg-[#F0F0FF] hover:text-[#2E3192] disabled:opacity-50 sm:w-auto"
                                >
                                    Remind me later
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="flex w-full min-w-[180px] items-center justify-center gap-2 rounded-2xl bg-[#2E3192] px-8 py-3 text-sm font-bold text-white shadow-lg shadow-[#2E3192]/20 transition duration-200 hover:-translate-y-0.5 hover:bg-[#242675] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                                >

                                    {isSubmitting ? (
                                        "Please wait..."
                                    ) : (
                                        <>
                                            Send
                                            <Send size={16} />
                                        </>
                                    )}

                                </button>

                            </div>

                        </form>

                    </div>

                </motion.div>

            </motion.div>
        </AnimatePresence>
    );
};

export default ClientMonthlyFacebookReviewPopup;