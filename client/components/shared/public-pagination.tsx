import { getPageItems } from '@/lib/helpers/get-page-items';

import { Field, FieldLabel } from '@/components/ui/field';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

type Props = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  noun?: string;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
};

export function PublicPagination({
  page,
  limit,
  total,
  totalPages,
  noun = 'items',
  onPageChange,
  onLimitChange,
}: Props) {
  if (total === 0) return null;

  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const goTo = (target: number) => {
    if (target < 1 || target > totalPages) return;

    onPageChange(target);
  };

  return (
    <div className='flex flex-col md:flex-row items-center justify-between gap-4'>
      <div className='flex items-center gap-x-2'>
        <Field
          orientation={'horizontal'}
          className='w-fit'
        >
          <FieldLabel htmlFor='select-rows-per-page'>Rows per page</FieldLabel>

          <Select
            value={String(limit)}
            onValueChange={(value) => {
              if (value) onLimitChange(Number(value));
            }}
          >
            <SelectTrigger
              id='select-rows-per-page'
              className='w-20 bg-background'
            >
              <SelectValue />
            </SelectTrigger>

            <SelectContent align='start'>
              <SelectGroup>
                <SelectItem value='10'>10</SelectItem>
                <SelectItem value='25'>25</SelectItem>
                <SelectItem value='50'>50</SelectItem>
                <SelectItem value='100'>100</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>

        <p className='text-xs font-medium text-muted-foreground'>
          Showing {from}–{to} of {total} {noun}
        </p>
      </div>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href='#'
              onClick={(e) => {
                e.preventDefault();
                goTo(page - 1);
              }}
              aria-disabled={page <= 1}
              className={
                page <= 1 ? 'pointer-events-none opacity-50' : undefined
              }
            />
          </PaginationItem>

          {getPageItems(page, totalPages).map((item, index) => (
            <PaginationItem key={`${item}-${index}`}>
              {item === 'ellipsis' ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink
                  href='#'
                  isActive={item === page}
                  onClick={(e) => {
                    e.preventDefault();
                    goTo(item);
                  }}
                >
                  {item}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}

          <PaginationItem>
            <PaginationNext
              href='#'
              onClick={(e) => {
                e.preventDefault();
                goTo(page + 1);
              }}
              aria-disabled={page >= totalPages}
              className={
                page >= totalPages
                  ? 'pointer-events-none opacity-50'
                  : undefined
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
