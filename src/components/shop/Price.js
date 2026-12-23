import { formatMoney } from '@/lib/formatters';

export default function Price({ product, large = false }) {
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 tabular-nums">
      <span className={`font-extrabold tracking-tight text-primary ${large ? 'text-4xl' : 'text-xl'}`}>
        {formatMoney(product.price)}
      </span>
      {product.oldPrice > product.price && (
        <s className={`text-muted-foreground ${large ? 'text-lg' : 'text-sm'}`}>{formatMoney(product.oldPrice)}</s>
      )}
    </p>
  );
}
