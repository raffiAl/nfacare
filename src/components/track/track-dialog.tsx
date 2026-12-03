"use client";

import { FileSearch } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TrackForm } from "./track-form";

interface TrackDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefill?: { amount: number; code: number } | null;
}

export function TrackDialog({ open, onOpenChange, prefill }: TrackDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-extrabold">
            <FileSearch className="h-5 w-5 text-primary" />
            Lacak Donasi
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-relaxed">
            Masukkan <b>nominal pokok</b> dan <b>kode unik</b> yang kamu terima
            saat mengisi form donasi (pencocokan 7 hari terakhir).
          </DialogDescription>
        </DialogHeader>
        <TrackForm key={open ? "open" : "closed"} prefill={prefill} />
      </DialogContent>
    </Dialog>
  );
}
