import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

export const Route = createFileRoute('/_authenticated/')({
  component: Index,
});

function Index() {
  const [count, setCount] = useState(0);
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="bg-card p-8 rounded-xl shadow-sm text-center max-w-md w-full border">
        <h1 className="text-3xl font-bold mb-2">{t('app.title')}</h1>
        <p className="text-muted-foreground mb-8">{t('app.description')}</p>

        <Button onClick={() => setCount((c) => c + 1)}>Count: {count}</Button>

        <p className="mt-8 text-sm text-muted-foreground">
          Les anciens composants Inertia sont situés dans src/Pages et devront
          être adaptés.
        </p>
      </div>
    </div>
  );
}
