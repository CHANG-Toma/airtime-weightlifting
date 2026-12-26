"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { dashboardCopy } from "@/components/dashboard/copy";
import { renderJudgeSeatQrDataUrl } from "@/lib/qr/render-qr";

type JudgeSeatUrl = { seat: 1 | 2 | 3; url: string };

function CloseIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 5l10 10M15 5 5 15"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function JudgeSeatQrImage({
  url,
  alt,
  className,
}: {
  url: string;
  alt: string;
  className?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setDataUrl(null);
    setFailed(false);
    void renderJudgeSeatQrDataUrl(url).then(
      (value) => {
        if (!cancelled) setDataUrl(value);
      },
      () => {
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [url]);

  if (failed) {
    return (
      <p className="text-center text-sm text-muted">{dashboardCopy.sessionPage.judgeQrFailed}</p>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`aspect-square w-full animate-pulse rounded-2xl bg-border ${className ?? ""}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-2xl border border-border bg-white p-3 ${className ?? ""}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- data URL généré localement */}
      <img
        src={dataUrl}
        alt={alt}
        width={280}
        height={280}
        className="h-auto w-full max-w-[280px]"
        decoding="async"
      />
    </div>
  );
}

function JudgeSeatQrModal({
  seatUrls,
  onClose,
}: {
  seatUrls: JudgeSeatUrl[];
  onClose: () => void;
}) {
  const copy = dashboardCopy.sessionPage;
  const titleId = useId();
  const [mounted, setMounted] = useState(false);
  const [copiedSeat, setCopiedSeat] = useState<1 | 2 | 3 | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const copyLink = useCallback(async (seat: 1 | 2 | 3, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedSeat(seat);
      window.setTimeout(() => setCopiedSeat(null), 2000);
    } catch {
      setCopiedSeat(null);
    }
  }, []);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={copy.judgeQrModalClose}
        className="absolute inset-0 bg-ink/45"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92dvh,44rem)] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-xl sm:rounded-3xl"
      >
        <header className="shrink-0 px-5 pb-3 pt-4 sm:px-6 sm:pt-5">
          <div className="mb-3 flex justify-center sm:hidden">
            <span
              className="h-1 w-10 rounded-full bg-border"
              aria-hidden="true"
            />
          </div>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="font-display text-xl leading-tight tracking-tight text-ink sm:text-2xl"
              >
                {copy.judgeQrModalTitle}
              </h2>
              <p className="mt-1 text-sm text-muted">{copy.showJudgeQrHint}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.judgeQrModalClose}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border text-ink"
            >
              <CloseIcon />
            </button>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 sm:px-6">
          <ul className="grid gap-4 sm:grid-cols-3">
            {seatUrls.map((item) => (
              <li
                key={item.seat}
                className="flex flex-col items-stretch gap-3 rounded-2xl border border-border bg-background p-4"
              >
                <p className="text-center font-display text-sm uppercase tracking-[0.12em] text-navy">
                  {copy.openJudgeSeat(item.seat)}
                </p>
                <JudgeSeatQrImage
                  url={item.url}
                  alt={copy.judgeQrAlt(item.seat)}
                />
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => void copyLink(item.seat, item.url)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-navy px-3 text-sm font-medium text-navy"
                  >
                    {copiedSeat === item.seat
                      ? copy.copiedJudgeLink
                      : copy.copyJudgeLink}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.open(item.url, "_blank", "noopener,noreferrer");
                    }}
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-navy px-3 text-sm font-medium text-white"
                  >
                    {copy.openJudgeLink}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function JudgeSeatLinksBlock({
  judgeSeatUrls,
  variant = "default",
}: {
  judgeSeatUrls: JudgeSeatUrl[];
  variant?: "default" | "compact";
}) {
  const copy = dashboardCopy.sessionPage;
  const [qrOpen, setQrOpen] = useState(false);

  if (judgeSeatUrls.length === 0) {
    return (
      <button
        type="button"
        disabled
        title={copy.openJudgesHint}
        className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-muted"
      >
        {copy.openJudges}
      </button>
    );
  }

  if (variant === "compact") {
    return (
      <>
        <button
          type="button"
          title={copy.showJudgeQrHint}
          onClick={() => setQrOpen(true)}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-border px-3 text-sm font-medium text-ink"
        >
          {copy.toolsJudges}
        </button>
        {qrOpen ? (
          <JudgeSeatQrModal
            seatUrls={judgeSeatUrls}
            onClose={() => setQrOpen(false)}
          />
        ) : null}
      </>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        title={copy.showJudgeQrHint}
        onClick={() => setQrOpen(true)}
        className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-navy px-3 text-sm font-medium text-navy"
      >
        {copy.showJudgeQr}
      </button>
      <div className="grid grid-cols-3 gap-2">
        {judgeSeatUrls.map((item) => (
          <button
            key={item.seat}
            type="button"
            title={copy.openJudgesHint}
            onClick={() => {
              window.open(item.url, "_blank", "noopener,noreferrer");
            }}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-border px-2 text-sm font-medium text-muted"
          >
            {copy.openJudgeSeat(item.seat)}
          </button>
        ))}
      </div>
      {qrOpen ? (
        <JudgeSeatQrModal
          seatUrls={judgeSeatUrls}
          onClose={() => setQrOpen(false)}
        />
      ) : null}
    </div>
  );
}