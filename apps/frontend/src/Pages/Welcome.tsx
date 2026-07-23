import ApplicationLogo from '@/Components/ApplicationLogo';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { BrainCircuit, ChevronRight, Package, Send } from 'lucide-react';

const pillars = [
  {
    description:
      'Centralisez fournisseurs, catalogues et fichiers dans une source unique.',
    icon: Package,
    label: 'Acquisition',
    number: '01',
  },
  {
    description:
      'Structurez vos données pour mieux comparer, décider et vendre.',
    icon: BrainCircuit,
    label: 'Intelligence',
    number: '02',
  },
  {
    description: 'Préparez chaque produit pour vos canaux de diffusion.',
    icon: Send,
    label: 'Distribution',
    number: '03',
  },
];

export default function Welcome({ auth }: PageProps) {
  return (
    <>
      <Head title="Plateforme d'opérations revendeur" />
      <div className="min-h-screen bg-paper-50 text-paper-900">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
          <Link className="flex items-center gap-3" href="/">
            <ApplicationLogo className="size-11 text-ink-700" />
            <span>
              <span className="block font-display text-2xl font-bold leading-none text-ink-900">
                DealerOS
              </span>
              <span className="mt-1 block text-[10px] font-medium uppercase tracking-[0.16em] text-ink-600">
                Reseller operations platform
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            {auth.user ? (
              <Link className="button-primary" href={route('dashboard')}>
                Ouvrir l'espace
              </Link>
            ) : (
              <>
                <Link
                  className="hidden text-sm font-medium text-ink-800 hover:text-ink-600 sm:inline-flex"
                  href={route('login')}
                >
                  Se connecter
                </Link>
                <Link className="button-primary" href={route('register')}>
                  Créer mon espace
                </Link>
              </>
            )}
          </nav>
        </header>

        <main>
          <section className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:pb-24 lg:pt-24">
            <div>
              <p className="mb-5 text-xs font-medium uppercase tracking-[0.18em] text-clay-800">
                Le système d'exploitation du revendeur moderne
              </p>
              <h1 className="max-w-3xl font-display text-5xl leading-[1.05] text-ink-900 sm:text-6xl">
                Toute votre activité commerciale, enfin au même endroit.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-ink-700">
                DealerOS structure vos opérations, de l'acquisition fournisseur
                à la diffusion de vos produits, pour vous aider à vendre avec
                précision.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  className="button-primary gap-2"
                  href={auth.user ? route('dashboard') : route('register')}
                >
                  {auth.user
                    ? 'Accéder au tableau de bord'
                    : 'Commencer maintenant'}
                  <ChevronRight
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.5}
                  />
                </Link>
                {!auth.user && (
                  <Link className="button-secondary" href={route('login')}>
                    Se connecter
                  </Link>
                )}
              </div>
            </div>

            <div className="surface-card overflow-hidden p-6 sm:p-8">
              <div className="flex items-start justify-between border-b border-paper-200 pb-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-ink-600">
                    Fondations
                  </p>
                  <h2 className="mt-2 font-display text-3xl text-ink-900">
                    Opérations prêtes à grandir.
                  </h2>
                </div>
                <div className="rounded-brand bg-clay-50 p-3 text-clay-800">
                  <Package
                    aria-hidden="true"
                    className="size-6"
                    strokeWidth={1.5}
                  />
                </div>
              </div>
              <dl className="mt-6 space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sm text-ink-700">Accès et permissions</dt>
                  <dd className="font-mono text-xs text-ink-900">PHASE 0</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sm text-ink-700">Médias R2 et S3</dt>
                  <dd className="rounded-full bg-ink-50 px-2.5 py-1 text-xs font-medium text-ink-700">
                    Préparation
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-sm text-ink-700">
                    Catalogue et fournisseurs
                  </dt>
                  <dd className="rounded-full bg-paper-50 px-2.5 py-1 text-xs font-medium text-ink-600">
                    Phase 1
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="border-y border-paper-200 bg-paper-0">
            <div className="mx-auto grid max-w-6xl divide-y divide-paper-200 px-5 sm:px-8 md:grid-cols-3 md:divide-x md:divide-y-0">
              {pillars.map(({ description, icon: Icon, label, number }) => (
                <article
                  className="py-8 md:px-7 md:first:pl-0 md:last:pr-0"
                  key={number}
                >
                  <div className="flex items-center gap-3 text-ink-700">
                    <Icon
                      aria-hidden="true"
                      className="size-5"
                      strokeWidth={1.5}
                    />
                    <span className="font-mono text-xs">{number}</span>
                  </div>
                  <h2 className="mt-5 font-display text-2xl text-ink-900">
                    {label}
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-ink-700">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
