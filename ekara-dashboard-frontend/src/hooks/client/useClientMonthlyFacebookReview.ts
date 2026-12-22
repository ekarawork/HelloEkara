"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";

import {
    clientMonthlyFacebookReviewService,
} from "@/src/services/client/clientMonthlyFacebookReview.service";

import {
    GetMonthlyFacebookReviewStatusData,
    SubmitMonthlyFacebookReviewRequest,
    SubmitMonthlyFacebookReviewData,
} from "@/src/types/client/clientMonthlyFacebookReview.types";

/* =========================================================
   RETURN TYPE
========================================================= */

interface UseClientMonthlyFacebookReviewReturn {
    getMonthlyFacebookReviewStatus: () => Promise<GetMonthlyFacebookReviewStatusData | null>;

    submitMonthlyFacebookReview: (
        payload: SubmitMonthlyFacebookReviewRequest
    ) => Promise<SubmitMonthlyFacebookReviewData | null>;

    isLoading: boolean;
    isSubmitting: boolean;
    error: string | null;
    clearError: () => void;
}

/* =========================================================
   ERROR HELPER
========================================================= */

const getErrorMessage = (
    error: unknown,
    fallbackMessage: string
): string => {
    if (
        typeof error === "object" &&
        error !== null &&
        "response" in error
    ) {
        const response = (
            error as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            }
        ).response;

        if (response?.data?.message) {
            return response.data.message;
        }
    }

    if (error instanceof Error && error.message) {
        return error.message;
    }

    return fallbackMessage;
};

/* =========================================================
   HOOK
========================================================= */

const useClientMonthlyFacebookReview =
    (): UseClientMonthlyFacebookReviewReturn => {

        const [isLoading, setIsLoading] =
            useState<boolean>(false);

        const [isSubmitting, setIsSubmitting] =
            useState<boolean>(false);

        const [error, setError] =
            useState<string | null>(null);

        /* =======================================================
           GET MONTHLY FACEBOOK REVIEW STATUS
        ======================================================= */

        const getMonthlyFacebookReviewStatus =
            useCallback(
                async (): Promise<GetMonthlyFacebookReviewStatusData | null> => {
                    try {
                        setIsLoading(true);
                        setError(null);

                        const data =
                            await clientMonthlyFacebookReviewService.getMonthlyFacebookReviewStatus();

                        return data;
                    } catch (error: unknown) {
                        const message = getErrorMessage(
                            error,
                            "Unable to fetch monthly Facebook review status."
                        );

                        setError(message);

                        toast.error(
                            "Failed to load Facebook review status",
                            {
                                description: message,
                            }
                        );

                        return null;
                    } finally {
                        setIsLoading(false);
                    }
                },
                []
            );

        /* =======================================================
           SUBMIT MONTHLY FACEBOOK REVIEW
        ======================================================= */

        const submitMonthlyFacebookReview =
            useCallback(
                async (
                    payload: SubmitMonthlyFacebookReviewRequest
                ): Promise<SubmitMonthlyFacebookReviewData | null> => {
                    try {
                        setIsSubmitting(true);
                        setError(null);

                        const data =
                            await clientMonthlyFacebookReviewService.submitMonthlyFacebookReview(
                                payload
                            );

                        if (data.alreadySubmitted) {
                            toast.info(
                                "Your monthly Facebook review has already been submitted."
                            );
                        } else {
                            toast.success(
                                "Facebook review submitted successfully."
                            );
                        }

                        return data;
                    } catch (error: unknown) {
                        const message = getErrorMessage(
                            error,
                            "Unable to submit monthly Facebook review."
                        );

                        setError(message);

                        toast.error(
                            "Facebook review submission failed",
                            {
                                description: message,
                            }
                        );

                        return null;
                    } finally {
                        setIsSubmitting(false);
                    }
                },
                []
            );

        /* =======================================================
           CLEAR ERROR
        ======================================================= */

        const clearError = useCallback((): void => {
            setError(null);
        }, []);

        /* =======================================================
           RETURN
        ======================================================= */

        return {
            getMonthlyFacebookReviewStatus,
            submitMonthlyFacebookReview,
            isLoading,
            isSubmitting,
            error,
            clearError,
        };
    };

export default useClientMonthlyFacebookReview;