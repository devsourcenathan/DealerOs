import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { type SocialChannel, usePublishToSocial } from '@/features/catalog/api/socialPublish';
import { toast } from 'sonner';

const CHANNELS: { key: SocialChannel; label: string }[] = [
  { key: 'facebook', label: 'Facebook' },
  { key: 'instagram', label: 'Instagram' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'telegram', label: 'Telegram' },
];

export function SocialPublishButtons({ productId }: { productId: number }) {
  const { t } = useTranslation();
  const publishMutation = usePublishToSocial();

  const handlePublish = (channel: SocialChannel) => {
    publishMutation.mutate(
      { productId, channel },
      {
        onSuccess: () => {
          toast.success(t('catalog.products.social_publish_success', 'Publié avec succès'));
        },
        onError: (error: any) => {
          if (error.response?.status === 422) {
            toast.error(
              error.response?.data?.message ||
                t('catalog.products.social_not_configured', "Ce canal n'est pas configuré."),
            );
            return;
          }
          toast.error(error.response?.data?.message || t('common.error', 'Erreur'));
        },
      },
    );
  };

  return (
    <div className="space-y-2 rounded-md border border-input p-3">
      <div>
        <Label className="text-sm font-semibold">{t('catalog.products.social_publish_label', 'Publier')}</Label>
        <p className="text-xs text-muted-foreground">
          {t('catalog.products.social_publish_description', 'Diffusez ce produit sur vos réseaux sociaux.')}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {CHANNELS.map((channel) => (
          <Button
            key={channel.key}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handlePublish(channel.key)}
            disabled={publishMutation.isPending}
          >
            {channel.label}
          </Button>
        ))}
      </div>
    </div>
  );
}
