import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { useCategories } from '@/features/catalog/api/categories';
import { useCreateProduct, useProducts } from '@/features/catalog/api/products';
import { useOrganizationCurrency } from '@/hooks/useOrganizationCurrency';
import { toMinorUnits } from '@/lib/money';
import { downloadCsv, parseCsvRecords, toCsv } from '@/lib/csv';

const TEMPLATE_HEADERS = [
  'sku',
  'nom',
  'categorie',
  'marque',
  'prix_achat',
  'prix_vente',
  'description',
];
const TEMPLATE_SAMPLE_ROW = [
  'A-3001',
  'Cable USB-C 1m',
  'Telephonie',
  '',
  '2500',
  '4500',
  '',
];

type RowStatus =
  | 'valid'
  | 'missing_name'
  | 'missing_sku'
  | 'missing_category'
  | 'missing_price'
  | 'duplicate_sku';

interface ParsedRow {
  sku: string;
  name: string;
  categoryName: string;
  brand: string;
  purchasePrice: string;
  sellingPrice: string;
  description: string;
  status: RowStatus;
  categoryId?: number;
}

const ROW_STATUS_LABEL: Record<
  RowStatus,
  { defaultLabel: string; variant: BadgeProps['variant'] }
> = {
  valid: { defaultLabel: 'Valide', variant: 'success' },
  missing_name: { defaultLabel: 'Nom manquant', variant: 'danger' },
  missing_sku: { defaultLabel: 'Référence manquante', variant: 'danger' },
  missing_category: { defaultLabel: 'Catégorie manquante', variant: 'warning' },
  missing_price: { defaultLabel: 'Prix manquant', variant: 'warning' },
  duplicate_sku: { defaultLabel: 'SKU en double', variant: 'danger' },
};

export function ProductImportDialog() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: categories } = useCategories();
  const { data: existingProducts } = useProducts();
  const currency = useOrganizationCurrency();
  const createMutation = useCreateProduct();

  const categoryByName = useMemo(() => {
    const map = new Map<string, number>();
    categories?.forEach((category) =>
      map.set(category.name.trim().toLowerCase(), category.id),
    );
    return map;
  }, [categories]);

  const existingSkus = useMemo(
    () =>
      new Set(
        existingProducts?.map((product) => product.sku.trim().toLowerCase()),
      ),
    [existingProducts],
  );

  const validRows = rows.filter((row) => row.status === 'valid');

  const resetState = () => {
    setRows([]);
    setFileName('');
  };

  const handleFile = async (file: File) => {
    const text = await file.text();
    const records = parseCsvRecords(text);
    const seenInFile = new Set<string>();

    const parsed: ParsedRow[] = records.map((record) => {
      const sku = record['sku'] || '';
      const name = record['nom'] || record['name'] || '';
      const categoryName = record['categorie'] || record['category'] || '';
      const brand = record['marque'] || record['brand'] || '';
      const purchasePrice = record['prix_achat'] || '';
      const sellingPrice = record['prix_vente'] || '';
      const description = record['description'] || '';

      const skuKey = sku.trim().toLowerCase();
      const isDuplicate =
        !!skuKey && (existingSkus.has(skuKey) || seenInFile.has(skuKey));
      if (skuKey) {
        seenInFile.add(skuKey);
      }
      const categoryId = categoryByName.get(categoryName.trim().toLowerCase());

      let status: RowStatus;
      if (!name) status = 'missing_name';
      else if (!sku) status = 'missing_sku';
      else if (!categoryId) status = 'missing_category';
      else if (!sellingPrice || Number.isNaN(Number(sellingPrice)))
        status = 'missing_price';
      else if (isDuplicate) status = 'duplicate_sku';
      else status = 'valid';

      return {
        sku,
        name,
        categoryName,
        brand,
        purchasePrice,
        sellingPrice,
        description,
        status,
        categoryId,
      };
    });

    setRows(parsed);
    setFileName(file.name);
  };

  const handleTemplateDownload = () => {
    downloadCsv(
      'modele_import_produits.csv',
      toCsv(TEMPLATE_HEADERS, [TEMPLATE_SAMPLE_ROW]),
    );
  };

  const handleImport = async () => {
    setIsImporting(true);
    let successCount = 0;
    let failCount = 0;

    for (const row of validRows) {
      if (!row.categoryId) continue;
      try {
        await createMutation.mutateAsync({
          name: row.name,
          sku: row.sku,
          brand: row.brand || undefined,
          description: row.description || undefined,
          category_id: row.categoryId,
          purchase_price_minor: row.purchasePrice
            ? toMinorUnits(Number(row.purchasePrice), currency.decimal_places)
            : undefined,
          selling_price_minor: toMinorUnits(
            Number(row.sellingPrice),
            currency.decimal_places,
          ),
        });
        successCount += 1;
      } catch {
        failCount += 1;
      }
    }

    setIsImporting(false);

    if (successCount > 0) {
      toast.success(
        t(
          'catalog.products.import_success',
          '{{count}} produit(s) importé(s)',
          { count: successCount },
        ),
      );
    }
    if (failCount > 0) {
      toast.error(
        t(
          'catalog.products.import_partial_error',
          "{{count}} produit(s) n'ont pas pu être importés",
          { count: failCount },
        ),
      );
    }
    if (failCount === 0) {
      setOpen(false);
      resetState();
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) resetState();
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          {t('catalog.products.import_button', 'Importer un fichier')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t('catalog.products.import_title', 'Importer des produits')}
          </DialogTitle>
          <DialogDescription>
            {t(
              'catalog.products.import_description',
              'Ajoutez plusieurs produits au catalogue depuis un fichier CSV.',
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            className="flex flex-col items-center gap-2 rounded-md border-2 border-dashed border-input p-9 text-center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
          >
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            <p className="font-serif text-base font-semibold text-foreground">
              {t(
                'catalog.products.import_dropzone_title',
                'Glissez votre fichier CSV ici',
              )}
            </p>
            <p className="text-xs text-muted-foreground">
              {t(
                'catalog.products.import_dropzone_subtitle',
                'ou parcourez vos fichiers - modèle disponible ci-dessous - 10 Mo max',
              )}
            </p>
            <div className="mt-1 flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleTemplateDownload}
              >
                {t(
                  'catalog.products.import_download_template',
                  'Télécharger le modèle',
                )}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                {t('catalog.products.import_browse', 'Parcourir les fichiers')}
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                e.target.value = '';
              }}
            />
          </div>

          {rows.length > 0 && (
            <div className="space-y-3 rounded-md border border-border bg-card p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-serif text-sm font-semibold text-foreground">
                    {fileName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(
                      'catalog.products.import_row_summary',
                      '{{total}} ligne(s) détectée(s) - {{valid}} valide(s), {{invalid}} à corriger',
                      {
                        total: rows.length,
                        valid: validRows.length,
                        invalid: rows.length - validRows.length,
                      },
                    )}
                  </p>
                </div>
                <Badge
                  variant={
                    rows.length - validRows.length > 0 ? 'warning' : 'success'
                  }
                >
                  {rows.length - validRows.length > 0
                    ? t(
                        'catalog.products.import_errors_count',
                        '{{count}} erreur(s)',
                        {
                          count: rows.length - validRows.length,
                        },
                      )
                    : t('catalog.products.import_all_valid', 'Tout est valide')}
                </Badge>
              </div>

              <div className="max-h-64 overflow-y-auto rounded-md border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>
                        {t('catalog.products.table.sku', 'SKU')}
                      </TableHead>
                      <TableHead>
                        {t('catalog.products.table.name', 'Produit')}
                      </TableHead>
                      <TableHead>
                        {t('catalog.products.table.category', 'Catégorie')}
                      </TableHead>
                      <TableHead className="text-right">
                        {t('catalog.products.table.selling_price', 'Prix')}
                      </TableHead>
                      <TableHead className="text-right">
                        {t('catalog.products.table.status', 'Statut')}
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((row, idx) => (
                      <TableRow key={`${row.sku}-${idx}`}>
                        <TableCell className="font-mono text-xs">
                          {row.sku || '—'}
                        </TableCell>
                        <TableCell>{row.name || '—'}</TableCell>
                        <TableCell>{row.categoryName || '—'}</TableCell>
                        <TableCell className="text-right">
                          {row.sellingPrice || '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={ROW_STATUS_LABEL[row.status].variant}>
                            {t(
                              `catalog.products.import_row_status.${row.status}`,
                              ROW_STATUS_LABEL[row.status].defaultLabel,
                            )}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isImporting}
          >
            {t('common.cancel', 'Annuler')}
          </Button>
          <Button
            type="button"
            onClick={handleImport}
            disabled={validRows.length === 0 || isImporting}
          >
            {isImporting
              ? t('common.submitting', 'En cours...')
              : t(
                  'catalog.products.import_submit',
                  'Importer {{count}} produits',
                  { count: validRows.length },
                )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
