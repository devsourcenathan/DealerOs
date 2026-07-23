import React from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

export interface FormSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  trigger?: React.ReactNode;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  children: React.ReactNode;
}

export function FormSheet({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  onSubmit,
  isSubmitting = false,
  submitLabel,
  cancelLabel,
  children,
}: FormSheetProps) {
  const { t } = useTranslation();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      {trigger && <SheetTrigger asChild>{trigger}</SheetTrigger>}
      <SheetContent side="right" className="sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description && <SheetDescription>{description}</SheetDescription>}
        </SheetHeader>
        <form onSubmit={onSubmit} className="space-y-6 pt-6 flex flex-col h-full">
          <div className="flex-1">
            {children}
          </div>
          <SheetFooter className="mt-auto border-t pt-4">
            <SheetClose asChild>
              <Button type="button" variant="outline" disabled={isSubmitting}>
                {cancelLabel || t('common.cancel', 'Annuler')}
              </Button>
            </SheetClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? t('common.submitting', 'En cours...') : (submitLabel || t('common.save', 'Enregistrer'))}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
